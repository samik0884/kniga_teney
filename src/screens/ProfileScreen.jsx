import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import { getCircleList, saveCircleList, syncCircleFromTelegramCloud } from '../utils/circleStorage';
import { useState, useEffect } from 'react';
import { API_BASE } from '../config/api';
import { initAdsgramScript, showRewardedAd } from '../utils/adsgram';
import { isMagicFxEnabled, setMagicFxEnabled } from '../components/MagicEffectsLayer';
import { getAppTheme, setAppTheme, getThemeIcon } from '../utils/theme';
import ThemeIcon from '../components/ThemeIcon';
import MagicSelect from '../components/MagicSelect';
import { useSearchParams } from 'react-router-dom';






function getUserId() {
  const tgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id;
  if (tgId) return tgId;
  let guestId = localStorage.getItem('grimoire_guest_id');
  if (!guestId) {
    guestId = String(-Math.floor(100000000 + Math.random() * 899999999));
    localStorage.setItem('grimoire_guest_id', guestId);
  }
  return parseInt(guestId, 10);
}

export default function ProfileScreen({ onBack }) {
  const [tab, setTab] = useState('grid');
  const [searchParams, setSearchParams] = useSearchParams();
useEffect(() => {
  const t = searchParams.get('tab');
  if (t) {
    setTab(t);
    setSearchParams({}, { replace: true });
  }
}, [searchParams]);

  const [crystals, setCrystals] = useState(0);
  const [adFreeDays, setAdFreeDays] = useState(0);
  const [adsEnabled, setAdsEnabled] = useState(() => localStorage.getItem('ads_enabled') !== '0');
  const [keeperKeyUntil, setKeeperKeyUntil] = useState(() => localStorage.getItem('keeper_key_until') || '');

  const [toast, setToast] = useState('');
  const [saving, setSaving] = useState(false);
  const [fxOn, setFxOn] = useState(isMagicFxEnabled);
  const [appTheme, setAppThemeState] = useState(() => getAppTheme());
  const [oracleStyle, setOracleStyle] = useState(() => localStorage.getItem('oracle_style') || 'practical');



  const savedLocal = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const [profile, setProfile] = useState({
    name: savedLocal.name || '',
    gender: savedLocal.gender || 'woman',
    date: savedLocal.date || '1993-04-23',
    time: savedLocal.time || '12:00',
    city: savedLocal.city || 'Москва',
    notify_time: savedLocal.notify_time || '09:00',
  });

  const [orderState, setOrderState] = useState({ streak: 0, last_date: '', ads_today: 0 });
  const [circle, setCircle] = useState(() => getCircleList());
  const [circleSlots, setCircleSlots] = useState(2);
  const [tempSanctumUntil, setTempSanctumUntil] = useState(() => localStorage.getItem('temp_sanctum_until') || '');
  const [refStats, setRefStats] = useState({ active_friends: 0, pending_friends: 0, referrals: [], claimed_milestones: [], double_day: false, friend_bonus: 15, owner_bonus: 10 });


  const [newFam, setNewFam] = useState({ name: '', gender: 'woman', date: '', time: '12:00', city: '' });

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };
  const syncAll = async () => {
    const userId = getUserId();
    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    try {
      const res = await fetch(`${API_BASE}/api/v1/user/get-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, username: tgUser?.username || '', first_name: tgUser?.first_name || '' }),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        setCrystals(data.crystals ?? 0);
        const adsOn = data.ads_enabled !== false;
        setAdsEnabled(adsOn);
        localStorage.setItem('ads_enabled', adsOn ? '1' : '0');
        if (data.keeper_key_until !== undefined) {
          setKeeperKeyUntil(data.keeper_key_until || '');
          localStorage.setItem('keeper_key_until', data.keeper_key_until || '');
        }
        window.dispatchEvent(new CustomEvent('user_balance_updated', { detail: { crystals: data.crystals ?? 0, ad_free: Boolean(data.ad_free), keeper_key_until: data.keeper_key_until } }));
        const serverSlots = Number(data.circle_slots ?? data.profile?.circle_slots ?? 2);
        setCircleSlots(serverSlots);
        setAdFreeDays(data.ad_free ? data.ad_free_days || 1 : 0);

        if (data.profile?.birth_date) {
          const synced = {
            name: data.profile.first_name || profile.name,
            gender: data.profile.gender || profile.gender,
            date: data.profile.birth_date,
            time: data.profile.birth_time || '12:00',
            city: data.profile.birth_city || 'Москва',
            notify_time: data.profile.notify_time || '09:00',
          };
          setProfile(synced);
          localStorage.setItem('user_birth_data', JSON.stringify(synced));
        }
      }
      const ordRes = await fetch(`${API_BASE}/api/v1/user/order-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });
      const ordData = await ordRes.json();
      if (ordData.status === 'ok') setOrderState(ordData);
      const refRes = await fetch(`${API_BASE}/api/v1/user/referral-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      });
      const refData = await refRes.json();
      if (refData.status === 'ok') setRefStats(refData);

    } catch (e) {}
  };

  useEffect(() => {
    initAdsgramScript();
    syncAll();
    syncCircleFromTelegramCloud((cloudList) => setCircle(cloudList));
  }, []);

  const [adCountdown, setAdCountdown] = useState(0);
  const [adCooldown, setAdCooldown] = useState(0);
  const [isGiftMode, setIsGiftMode] = useState(false);

  useEffect(() => {
    if (adCooldown <= 0) return;
    const t = setTimeout(() => setAdCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [adCooldown]);

  const getRankInfo = (s) => {
    if (s >= 30) return { icon: 'crown', title: 'Смотритель Тайной Комнаты' };
    if (s >= 28) return { icon: 'star', title: 'Мастер Судеб' };
    if (s >= 21) return { icon: 'ball', title: 'Хранитель Тайн' };
    if (s >= 14) return { icon: 'scroll', title: 'Читающий Знамения' };
    if (s >= 7) return { icon: 'compass', title: 'Искатель Знаков' };
    return { icon: 'candle', title: 'Новичок Круга (Путь 30 дней)' };
  };

  const handleWatchAdReward = async () => {
    if (adCooldown > 0) return notify(`⏳ Эфир восстанавливается (${adCooldown} сек.)`);
    if ((orderState.ads_today || 0) >= 10) return notify('⏳ Суточный лимит эфиров (10/10) исчерпан. Возвращайся завтра!');
    await showRewardedAd({
      userId: getUserId(),
      adFree: false,
      skipIfAdFree: false,
      onProgress: (sec) => setAdCountdown(sec),
      onComplete: async () => {
        setAdCountdown(0);
        try {
          const res = await fetch(`${API_BASE}/api/v1/user/ad-reward`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: getUserId() }),
          });
          const data = await res.json();
          if (data.status === 'cooldown') {
            setAdCooldown(data.wait_sec || 15);
            notify(`⏳ ${data.message}`);
          } else if (data.status === 'limit') {
            notify(`⏳ ${data.message}`);
          } else if (data.status === 'ok') {
            setAdCooldown(15);
            if (data.rewarded) {
              setCrystals(data.crystals ?? crystals + (data.bonus_gems || 1));
              notify(`💎 Награда: +${data.bonus_gems || 1} 💎! ${data.limit_reached ? 'Суточный лимит (10/10) достигнут!' : ''}`);
            } else {
              notify(`🎬 Эфир ${data.watched}/10 засчитан (${data.progress}/5 до награды)`);
            }
          }
          syncAll();
        } catch (e) {}
      },
    });
  };


  const handleSaveProfile = async () => {
    if (!profile.date || !profile.city) {
      notify('⚠️ Укажите дату и город рождения');
      return;
    }
    setSaving(true);
    localStorage.setItem('user_birth_data', JSON.stringify(profile));
    localStorage.setItem('destinyForm', JSON.stringify({ date: profile.date, time: profile.time, gender: profile.gender }));
    try {
      await fetch(`${API_BASE}/api/v1/user/save-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: getUserId(),
          first_name: profile.name,
          gender: profile.gender,
          birth_date: profile.date,
          birth_time: profile.time,
          birth_city: profile.city,
          notify_time: profile.notify_time,
          tz_offset: -new Date().getTimezoneOffset() / 60,
        }),
      });
      notify('✨ Свиток личных данных запечатан!');
    } catch (e) {
      notify('✅ Сохранено локально на устройстве');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProfile = async () => {
    const ok = window.confirm('Вы уверены, что хотите навсегда удалить ваши личные данные (дату, время, город рождения и Круг Близких) с сервера и с этого устройства?');
    if (!ok) return;
    setSaving(true);
    try {
      await fetch(`${API_BASE}/api/v1/user/delete-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId() }),
      });
    } catch (e) {}
    localStorage.removeItem('user_birth_data');
    localStorage.removeItem('destinyForm');
    saveCircleList([]);
    setCircle([]);
    setProfile({ name: '', gender: 'woman', date: '', time: '12:00', city: '', notify_time: '09:00' });
    setSaving(false);
    notify('🗑️ Ваши личные данные полностью удалены');
  };


  const handleCheckin = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/user/order-checkin`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId() }),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        const syncedToday = data.today || orderState.today || new Date().toISOString().split('T')[0];
        setOrderState((prev) => ({
          ...prev,
          ...data,
          today: syncedToday,
          last_date: syncedToday,
        }));
        notify(data.milestone_msg || `🔥 Огонь дня зажжён! Серия: ${data.streak} дн.`);
      } else {
        notify(`⚠️ ${data.detail || 'Не удалось отметить день'}`);
      }
    } catch (e) {
      notify('⚠️ Нет связи с сервером');
    }
  };


  const handleRestoreStreak = async (method) => {
    const runRestore = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/user/order-restore`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: getUserId(), method }),
        });
        const data = await res.json();
        if (data.restored) { setOrderState(data); syncAll(); }
        if (data.message) notify(data.message);
      } catch (e) {}
    };
    if (method === 'ad') {
      await showRewardedAd({ userId: getUserId(), adFree: false, skipIfAdFree: false, onProgress: (s) => setAdCountdown(s), onComplete: () => { setAdCountdown(0); runRestore(); } });
    } else {
      await runRestore();
    }
  };

  const buyWithStars = async (itemId) => {
    const tg = window.Telegram?.WebApp;
    const tgId = tg?.initDataUnsafe?.user?.id;
    if (!tgId) return notify('📱 Оплата Stars доступна внутри Telegram');
    try {
      const res = await fetch(`${API_BASE}/api/v1/stars/create-invoice`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: tgId, item_id: itemId, is_gift: isGiftMode }),
      });
      const data = await res.json();
      if (data.invoice_url && tg?.openInvoice) {
        tg.openInvoice(data.invoice_url, (status) => { if (status === 'paid') setTimeout(syncAll, 800); });
      }
    } catch (e) {}
  };

  const buyArtifact = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/user/buy-artifact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId(), item_id: itemId }),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        setCrystals(data.crystals);
        window.dispatchEvent(new CustomEvent('user_balance_updated', { detail: { crystals: data.crystals } }));
        if (data.temp_sanctum_until) {
          setTempSanctumUntil(data.temp_sanctum_until);
          localStorage.setItem('temp_sanctum_until', data.temp_sanctum_until);
        }
        if (data.keeper_key_until) {
          setKeeperKeyUntil(data.keeper_key_until);
          localStorage.setItem('keeper_key_until', data.keeper_key_until);
          window.dispatchEvent(new CustomEvent('user_balance_updated', { detail: { keeper_key_until: data.keeper_key_until } }));
        }
        if (data.circle_slots) setCircleSlots(data.circle_slots);
        notify(data.message);
        return true;
      }
      notify(`⚠️ ${data.message || 'Недостаточно кристаллов'}`);
      return false;
    } catch (e) {
      return false;
    }
  };

  const hasTempKey = tempSanctumUntil && new Date(tempSanctumUntil) > new Date();
  const isSanctumUnlocked = getUserId() === 7578047295 || (orderState.streak || 0) >= 30 || hasTempKey;


  const SANCTUM_TOOLS = [
    { id: 'sigil', iconName: 'amulet', title: 'Генератор Сигилы Дня', desc: 'Личный защитный оберег и заставка 1080×1920' },
    { id: 'saros', iconName: 'north_node', title: 'Колесо Сароса (18.6 лет)', desc: 'Кармическая спираль Узлов каждые 9 и 18 лет' },
    { id: 'compass', iconName: 'compass', title: 'Астральный Компас Суток', desc: 'Удачные и опасные часы дня по твоим домам' },
    { id: 'shadow', iconName: 'moon', title: 'Зеркало Тени на Сегодня', desc: 'Радар скрытых уязвимостей (Лилит, Хирон, Сатурн)' },
    { id: 'fortune', iconName: 'clover', title: 'Золотое Окно Фортуны', desc: 'Точный 2-часовой портал месяца по Парсу Фортуны' },
    { id: 'twin', iconName: 'twin_masks', title: 'Теневой Двойник', desc: 'Глубинный психоанализ Лилит, Плутона и тайной силы' },
    { id: 'window30', iconName: 'calendar', title: 'Окно Силы на 30 дней', desc: 'Сканер лучших и опасных дней месяца по транзитам' },
    { id: 'stars', iconName: 'star', title: 'Звезда Магов', desc: 'Соединения карты с Сириусом, Регулом и Спикой' },
    { id: 'eclipse', iconName: 'sun', title: 'Врата Затмений и Порталов', desc: 'Точный дом карты, где произойдёт переворот' },
    { id: 'god', iconName: 'temple', title: 'Астро-Архетип: Древний Бог', desc: 'Твой мифологический покровитель по силе планет' },
  ];

  
  const daysLeft = Math.max(0, 30 - (orderState.streak || 0));

  const getSarosCycles = () => {
    const bDate = new Date(profile.date || '1993-04-23');
    if (isNaN(bDate.getTime())) return [];
    const HALF_SAROS = 3398.9 * 86400000;
    const labels = [
      [1, '9.3 года', 'Первая Противофаза Узлов'],
      [2, '18.6 лет', '1-е Возвращение Узлов (Сарос)'],
      [3, '27.9 лет', 'Вторая Противофаза Узлов'],
      [4, '37.2 лет', '2-е Возвращение Узлов (Сарос)'],
      [5, '46.5 лет', 'Третья Противофаза Узлов'],
      [6, '55.8 лет', '3-е Возвращение Узлов (Сарос)'],
    ];
    return labels.map(([m, age, title]) => ({
      age,
      title,
      dateStr: new Date(bDate.getTime() + m * HALF_SAROS).toLocaleDateString('ru-RU'),
    }));
  };
  const glass = {
    background: 'rgba(18, 22, 38, 0.48)',
    backdropFilter: 'blur(6px)',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    borderRadius: '16px',
    padding: '14px',
  };

  const field = {
    width: '100%',
    background: 'rgba(13, 10, 22, 0.65)',
    border: '1px solid rgba(226, 194, 117, 0.35)',
    borderRadius: '10px',
    padding: '9px 11px',
    color: '#fff',
    fontSize: '13px',
    boxSizing: 'border-box',
  };

  const goldBtn = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid rgba(250, 204, 21, 0.5)',
    background: 'linear-gradient(135deg, rgba(226,194,117,0.35), rgba(168,85,247,0.35))',
    color: '#fef08a',
    fontWeight: 700,
    fontSize: '14px',
    cursor: 'pointer',
  };

  const SHOP_ITEMS = [
    ['crystals_30', '🔹 Горсть Кристаллов (30 шт.)', '100 ⭐'],
    ['crystals_70', '🔮 Мешочек Кристаллов (70 шт.)', '200 ⭐'],
    ['crystals_180', '👑 Большой запас (180 шт.)', '450 ⭐'],
    ['noads_1m', '🛡️ Без рекламы на 1 месяц', '100 ⭐'],
    ['noads_1y', '👑 Без рекламы на 1 год', '300 ⭐'],
  ];

  return (
    <div style={{ padding: '16px', color: '#fff', paddingBottom: '96px' }}>
      {toast && <div style={{ position: 'fixed', bottom: '84px', left: '50%', transform: 'translateX(-50%)', zIndex: 99, background: '#161224', border: '1px solid #facc15', color: '#fef08a', padding: '9px 16px', borderRadius: '12px', fontSize: '13px' }}>{toast}</div>}

      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <span style={{ fontSize: '19px', fontWeight: 700, color: '#facc15', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          {tab === 'sanctum' ? <><ThemeIcon name="ball" size={21} /> Святилище Посвящённых</>
            : tab === 'saros' ? <><ThemeIcon name="north_node" size={21} /> Колесо Сароса</>
            : tab === 'shop' ? <><ThemeIcon name="crystal" size={21} /> Магазин Кристаллов</>
            : tab === 'referrals' ? <><ThemeIcon name="handshake" size={21} /> Круг Посвящённых</>
            : <><ThemeIcon name="profile" size={21} /> Профиль Хранителя</>}
        </span>
        {tab === 'sanctum' && (
          <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#cbd5e1' }}>
            {isSanctumUnlocked
              ? '✨ Врата открыты! Поддерживайте огонь в Алтаре, чтобы сохранить доступ.'
              : `🔒 До открытия врат осталось ${daysLeft} дн. непрерывного пути.`}
          </p>
        )}
      </div>


      {tab !== 'grid' && <button onClick={() => setTab('grid')} style={{ ...glass, width: '100%', marginBottom: '12px', color: '#facc15', fontWeight: 600, cursor: 'pointer' }}>← Все разделы Профиля</button>}

      {tab === 'grid' && (() => {
        const checkedToday = orderState.last_date === orderState.today;
        const claimed = orderState.claimed_milestones || [];
        const adsDone = orderState.ads_today || 0;
        const MILESTONES = adsEnabled
          ? {
              7: [<ThemeIcon name="shield" size={14} />, '7д: без рекл.'],
              14: [<ThemeIcon name="crystal" size={14} />, '14д: +15 кристаллов'],
              21: [<ThemeIcon name="crystal" size={14} />, '21д: +25 кристаллов'],
              28: [<ThemeIcon name="crystal" size={14} />, '28д: +40 кристаллов'],
              30: [<ThemeIcon name="crown" size={14} />, '30д: Комната'],
            }
          : {
              3: [<ThemeIcon name="key_v2" size={14} />, '3д: Ключ 24ч'],
              7: [<ThemeIcon name="key_v2" size={14} />, '7д: Ключ 3д'],
              14: [<ThemeIcon name="crystal" size={14} />, '14д: +15 кристаллов'],
              21: [<ThemeIcon name="crystal" size={14} />, '21д: +25 кристаллов'],
              28: [<ThemeIcon name="crystal" size={14} />, '28д: +40 кристаллов'],
              30: [<ThemeIcon name="crown" size={14} />, '30д: Комната'],
            };

        return (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <button onClick={() => setTab('personal')} style={{ ...glass, textAlign: 'left', cursor: 'pointer' }}><strong style={{ color: '#facc15', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="profile" size={18} /> Личные данные</strong><p style={{ fontSize: '11px', color: '#94a3b8', margin: '3px 0 0' }}>Дата, время и город</p></button>
              <button onClick={() => setTab('family')} style={{ ...glass, textAlign: 'left', cursor: 'pointer' }}><strong style={{ color: '#facc15', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="heart" size={18} /> Близкие люди</strong><p style={{ fontSize: '11px', color: '#94a3b8', margin: '3px 0 0' }}>Круг Звёзд ({circle.length})</p></button>
              <button onClick={() => setTab('shop')} style={{ ...glass, gridColumn: '1 / -1', textAlign: 'left', cursor: 'pointer', borderColor: 'rgba(250,204,21,0.45)' }}><strong style={{ color: '#fef08a', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="crystal" size={18} /> Магазин Кристаллов</strong><p style={{ fontSize: '11px', color: '#cbd5e1', margin: '3px 0 0' }}>Пополнение, подарок другу и VIP ⭐</p></button>
              <button onClick={() => setTab('referrals')} style={{ ...glass, gridColumn: '1 / -1', textAlign: 'left', cursor: 'pointer', borderColor: refStats.double_day ? 'rgba(244,114,182,0.75)' : 'rgba(52,211,153,0.45)', background: refStats.double_day ? 'linear-gradient(135deg, rgba(244,114,182,0.16), rgba(250,204,21,0.12))' : glass.background }}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: '#6ee7b7', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ThemeIcon name="handshake" size={18} /> Дар Хранителя {refStats.double_day && <span style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '6px', background: '#f43f5e', color: '#fff', marginLeft: '4px' }}>x2 СЕГОДНЯ</span>}
                  </strong>
                  <strong style={{ color: '#ffe066', fontSize: '12.5px' }}>Друзей: {refStats.active_friends} →</strong>
                </span>
                <p style={{ fontSize: '11px', color: '#cbd5e1', margin: '3px 0 0' }}>
                  Подари другу {refStats.friend_bonus} 💎 и получи +{refStats.owner_bonus} 💎 + награды Лестницы Круга
                </p>
              </button>


            </section>
            {adCountdown > 0 && <section style={{ ...glass, textAlign: 'center', borderColor: '#ffe066', color: '#fef08a', fontWeight: 700 }}>📺 Эфир Adsgram: осталось {adCountdown} сек...</section>}

            <section style={glass}>
              <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 4px', fontWeight: 700, color: '#facc15' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="brazier_v2" size={18} /> Алтарь Посвящения</span>
                <span>{orderState.streak || 0} / 30 дн.</span>
              </p>
              <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#a78bfa', display: 'flex', alignItems: 'center', gap: '5px' }}>
                Титул: <ThemeIcon name={getRankInfo(orderState.streak || 0).icon} size={15} /> {getRankInfo(orderState.streak || 0).title}
              </p>
              <section style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '10px' }}>
                {Object.entries(MILESTONES).map(([d, [, lbl]]) => (
                  <span key={d} style={{ fontSize: '10px', padding: '2px 6px', borderRadius: '8px', border: '1px solid rgba(226,194,117,0.25)', color: claimed.includes(Number(d)) ? '#6ee7b7' : '#cbd5e1', textDecoration: claimed.includes(Number(d)) ? 'line-through' : 'none' }}>{claimed.includes(Number(d)) ? `✓ ${lbl}` : lbl}</span>
                ))}
              </section>

              {orderState.frozen && (orderState.streak || 0) > 0 ? (
                <section style={{ padding: '10px', borderRadius: '12px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.45)', marginBottom: '10px' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#fca5a5', textAlign: 'center' }}>❄️ Огонь угас вчера! Спаси серию ({orderState.streak} дн.):</p>
                  <section style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleRestoreStreak('ad')} style={{ ...goldBtn, flex: 1, padding: '8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}><ThemeIcon name="megaphone" size={14} /> За 1 рекламу</button>
                    <button onClick={() => handleRestoreStreak('crystals')} style={{ ...goldBtn, flex: 1, padding: '8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}><ThemeIcon name="crystal" size={14} /> За 5</button>
                  </section>
                </section>
              ) : !checkedToday ? (
                <button onClick={handleCheckin} style={goldBtn}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px' }}><ThemeIcon name="fire" size={17} /> Зажечь огонь дня</span>
                  <span style={{ display: 'block', fontSize: '11px', color: '#e2c275', fontWeight: 400, marginTop: '2px' }}>
                    {adsEnabled ? 'Отметка в календаре + доступ к добыче кристаллов за просмотр рекламы' : 'Отметка в календаре + прогресс к Ключам Хранителя и кристаллам'}
                  </span>
                </button>
              ) : !adsEnabled ? (
                <div style={{ padding: '10px 12px', borderRadius: '11px', background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.4)', textAlign: 'center', fontSize: '12.5px', color: '#6ee7b7', fontWeight: 600 }}>
                  ✅ Огонь сегодняшнего дня зажжён! Возвращайся завтра для следующей вехи.
                </div>
              ) : (
                <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(13,10,22,0.65)', border: '1px solid rgba(255,224,102,0.28)' }}>
                    <p style={{ margin: '0 0 6px', fontSize: '11.5px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fef08a' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="megaphone" size={14} /> Эфиры сегодня: <strong>{adsDone} / 10</strong></span>
                      <span style={{ color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        {adsDone >= 10 ? '✨ Добыча завершена' : <>До <ThemeIcon name="crystal" size={13} />: {5 - (adsDone % 5)} эфир(а)</>}
                      </span>
                    </p>
                    <section style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '3px' }}>
                      {Array.from({ length: 10 }, (_, idx) => {
                        const step = idx + 1;
                        const active = step <= adsDone;
                        const isBonus = step === 5 || step === 10;
                        return (
                          <span key={step} style={{ height: '16px', borderRadius: '4px', fontSize: '8.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, background: active ? 'linear-gradient(135deg, #facc15, #38bdf8)' : isBonus ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.06)', color: active ? '#090710' : isBonus ? '#7dd3fc' : '#64748b', border: `1px solid ${active ? '#fef08a' : isBonus ? 'rgba(56,189,248,0.4)' : 'rgba(255,255,255,0.08)'}` }}>
                            {step === 5 ? '+1' : step === 10 ? (isSanctumUnlocked ? '+2' : '+1') : step}
                          </span>
                        );
                      })}
                    </section>
                  </section>

                  <button onClick={handleWatchAdReward} disabled={adCooldown > 0 || adsDone >= 10} style={{ ...goldBtn, opacity: adsDone >= 10 ? 0.65 : 1 }}>
                    {adsDone >= 10 ? '✅ Суточный лимит эфиров (10/10) исчерпан' : adCooldown > 0 ? `⏳ Восстановление эфира: ${adCooldown} сек...` : <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="megaphone" size={17} /> Смотреть эфир ({adsDone}/10)</span>}
                  </button>
                </section>
              )}

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: '4px', marginTop: '10px' }}>
                {Array.from({ length: 30 }, (_, i) => {
                  const d = i + 1;
                  const done = d <= (orderState.streak || 0);
                  const ms = MILESTONES[d];
                  const isClaimed = claimed.includes(d);
                  return (
                    <span key={d} onClick={() => ms && notify(`${ms[1]} ${isClaimed ? '(уже получено)' : '(одноразовая веха)'}`)} style={{ height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: ms && !done ? '9.5px' : '10.5px', cursor: ms ? 'pointer' : 'default', background: done ? 'rgba(250,204,21,0.28)' : ms ? 'rgba(167,139,250,0.14)' : 'rgba(255,255,255,0.05)', border: `1px solid ${done ? '#e2c275' : ms ? 'rgba(226,194,117,0.45)' : 'rgba(255,255,255,0.08)'}`, color: '#fef08a', fontWeight: done || ms ? 700 : 400 }}>
                      {done ? <ThemeIcon name="fire" size={14} /> : ms ? (isClaimed ? '✓' : ms[0]) : d}
                    </span>
                  );
                })}
              </section>
              <button onClick={() => setTab('sanctum')} style={{ width: '100%', marginTop: '12px', padding: '12px', borderRadius: '12px', cursor: 'pointer', background: 'rgba(108,92,231,0.25)', border: '1px solid #facc15', color: '#fef08a', fontWeight: 700, display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left' }}>
                <span>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px' }}><ThemeIcon name="ball" size={18} /> Тайная Комната (10 ритуалов)</strong>
                  <span style={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 400 }}>+ Дар усиления кристаллов (с 30-го дня)</span>
                </span>
                <ThemeIcon name={isSanctumUnlocked ? 'key' : 'lock'} size={20} />
              </button>
            </section>

            <section onClick={() => { const next = !fxOn; setFxOn(next); setMagicFxEnabled(next); notify(next ? '✨ Магия частиц включена' : '🌙 Спокойный экран включён'); }} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <section>
                <strong style={{ fontSize: '13.5px', color: '#fef08a', display: 'flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="star" size={16} /> Магия частиц и звёзд</strong>
                <span style={{ fontSize: '11px', color: '#94a3b8' }}>Дымка, искры тапов и падающие звёзды</span>
              </section>
              <span style={{ padding: '5px 12px', borderRadius: '99px', fontSize: '12px', fontWeight: 700, border: fxOn ? '1px solid #34d399' : '1px solid #64748b', color: fxOn ? '#34d399' : '#94a3b8' }}>{fxOn ? 'ВКЛ' : 'ВЫКЛ'}</span>
            </section>

            <div style={{ ...glass, padding: '12px', borderRadius: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: appTheme === 'gold' ? '#8a5d0b' : '#e9d5ff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ThemeIcon name="palette" size={16} /> Оформление и стиль иконок
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => setAppThemeState(setAppTheme('neon'))}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                    padding: '9px 6px', borderRadius: '12px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                    background: appTheme === 'neon' ? 'rgba(56, 189, 248, 0.24)' : appTheme === 'gold' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(15, 11, 28, 0.6)',
                    border: appTheme === 'neon' ? '1.5px solid #38bdf8' : appTheme === 'gold' ? '1px solid rgba(180, 125, 20, 0.28)' : '1px solid rgba(255,255,255,0.12)',
                    color: appTheme === 'neon' ? '#e0f2fe' : appTheme === 'gold' ? '#4a3860' : '#94a3b8',
                  }}
                >
                  <img src="/icons/neon/crystal.png" alt="" style={{ width: 18, height: 18 }} />
                  Неон
                </button>
                <button
                  type="button"
                  onClick={() => setAppThemeState(setAppTheme('dark-gold'))}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                    padding: '9px 6px', borderRadius: '12px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                    background: appTheme === 'dark-gold' ? 'rgba(251, 191, 36, 0.24)' : appTheme === 'gold' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(15, 11, 28, 0.6)',
                    border: appTheme === 'dark-gold' ? '1.5px solid #fbbf24' : appTheme === 'gold' ? '1px solid rgba(180, 125, 20, 0.28)' : '1px solid rgba(255,255,255,0.12)',
                    color: appTheme === 'dark-gold' ? '#fef08a' : appTheme === 'gold' ? '#4a3860' : '#94a3b8',
                  }}
                >
                  <img src="/icons/pure-gold/crown.png" alt="" style={{ width: 18, height: 18 }} />
                  Золото
                </button>
                <button
                  type="button"
                  onClick={() => setAppThemeState(setAppTheme('gold'))}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                    padding: '9px 6px', borderRadius: '12px', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                    background: appTheme === 'gold' ? 'rgba(245, 196, 81, 0.35)' : 'rgba(15, 11, 28, 0.6)',
                    border: appTheme === 'gold' ? '1.5px solid #b47d14' : '1px solid rgba(255,255,255,0.12)',
                    color: appTheme === 'gold' ? '#784f08' : '#94a3b8',
                  }}
                >
                  <img src="/icons/gold/sun.png" alt="" style={{ width: 18, height: 18 }} />
                  Светлая
                </button>
              </div>
            </div>
            <div style={{ ...glass, padding: '12px', borderRadius: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: appTheme === 'gold' ? '#8a5d0b' : '#e9d5ff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ThemeIcon name="scroll" size={16} /> Слог Оракула (стиль прогнозов)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {[
                  ['practical', 'compass', 'По делу', 'Ясный и практичный'],
                  ['poetic', 'ball', 'Мистический', 'Художественный гримуар'],
                ].map(([val, ic, lbl, sub]) => {
                  const active = oracleStyle === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setOracleStyle(val);
                        localStorage.setItem('oracle_style', val);
                        notify(val === 'practical' ? '🧭 Выбран ясный слог «По делу»' : '🔮 Выбран художественный слог «Мистический»');
                      }}
                      style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px',
                        padding: '9px 10px', borderRadius: '12px', cursor: 'pointer', textAlign: 'left',
                        background: active
                          ? appTheme === 'gold' ? 'rgba(245, 196, 81, 0.35)' : 'rgba(251, 191, 36, 0.22)'
                          : appTheme === 'gold' ? 'rgba(255, 255, 255, 0.65)' : 'rgba(15, 11, 28, 0.6)',
                        border: active
                          ? appTheme === 'gold' ? '1.5px solid #b47d14' : '1.5px solid #fbbf24'
                          : appTheme === 'gold' ? '1px solid rgba(180, 125, 20, 0.28)' : '1px solid rgba(255,255,255,0.12)',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', fontWeight: 700, color: active ? (appTheme === 'gold' ? '#784f08' : '#fef08a') : (appTheme === 'gold' ? '#4a3860' : '#cbd5e1') }}>
                        <ThemeIcon name={ic} size={15} /> {lbl}
                      </span>
                      <span style={{ fontSize: '10px', color: appTheme === 'gold' ? '#6b5344' : '#94a3b8' }}>{sub}</span>
                    </button>
                  );
                })}
              </div>
            </div>

          </section>
        );
      })()}

      {tab === 'personal' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 20 }}>
          <input type="text" placeholder="Ваше имя" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} style={field} />
          <input type="date" value={profile.date} onChange={(e) => setProfile({ ...profile, date: e.target.value })} style={field} />
          <input type="time" value={profile.time} onChange={(e) => setProfile({ ...profile, time: e.target.value })} style={field} />
          <CityAutocompleteInput
            value={profile.city}
            placeholder="Город рождения"
            onChange={(val) => setProfile({ ...profile, city: val })}
            onSelectCity={({ city, lat, lon }) => setProfile({ ...profile, city, lat, lon })}
          />
          {/* Личный профиль */}
          <MagicSelect
            value={profile.gender}
            onChange={(val) => setProfile({ ...profile, gender: val })}
            options={[
              { value: 'woman', label: 'Женщина', icon: 'moon' },
              { value: 'man', label: 'Мужчина', icon: 'sun' },
            ]}
          />
          <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.25)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={profile.notify_time !== 'off'}
                onChange={(e) => setProfile({ ...profile, notify_time: e.target.checked ? '09:00' : 'off' })}
                style={{ width: '16px', height: '16px', accentColor: '#e2c275', cursor: 'pointer' }}
              />
              <span>
                <strong style={{ display: 'block', fontSize: '12.5px', color: '#e2c275' }}>🔔 Утренний Астро-компас</strong>
                <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>Во сколько присылать свиток дня</span>
              </span>
            </label>
            <input
              type="time"
              disabled={profile.notify_time === 'off'}
              value={profile.notify_time === 'off' ? '09:00' : profile.notify_time}
              onChange={(e) => setProfile({ ...profile, notify_time: e.target.value })}
              style={{ ...field, width: 'auto', padding: '6px 8px', color: '#ffe066', fontWeight: 700, opacity: profile.notify_time === 'off' ? 0.4 : 1 }}
            />
          </section>

          <button onClick={handleSaveProfile} disabled={saving} style={goldBtn}>{saving ? '⏳ Сохраняем...' : '💾 Запечатать Свиток Данных'}</button>
          <button
            type="button"
            onClick={handleDeleteProfile}
            disabled={saving}
            style={{
              width: '100%',
              padding: '10px',
              marginTop: '4px',
              borderRadius: '12px',
              border: '1px solid rgba(248, 113, 113, 0.45)',
              background: 'rgba(248, 113, 113, 0.12)',
              color: '#fca5a5',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            🗑️ Удалить мои данные с сервера
          </button>

        </section>
      )}

      {tab === 'family' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 20 }}>
          <input type="text" placeholder="Имя близкого" value={newFam.name} onChange={(e) => setNewFam({ ...newFam, name: e.target.value })} style={field} />
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input type="date" value={newFam.date} onChange={(e) => setNewFam({ ...newFam, date: e.target.value })} style={field} />
            <input type="time" value={newFam.time} onChange={(e) => setNewFam({ ...newFam, time: e.target.value })} style={field} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <CityAutocompleteInput
              value={newFam.city}
              placeholder="Город рождения"
              onChange={(val) => setNewFam({ ...newFam, city: val })}
              onSelectCity={({ city, lat, lon }) => setNewFam({ ...newFam, city, lat, lon })}
            />
            {/* Новый близкий */}
            <MagicSelect
              value={newFam.gender}
              onChange={(val) => setNewFam({ ...newFam, gender: val })}
              options={[
                { value: 'woman', label: 'Женщина', icon: 'moon' },
                { value: 'man', label: 'Мужчина', icon: 'sun' },
              ]}
            />

          </section>
          <button onClick={async () => {
            if (!newFam.name || !newFam.date) return notify('⚠️ Укажите имя и дату');
            if (circle.length >= circleSlots) {
              const ok = await buyArtifact('circle_slot');
              if (!ok) return;
            }
            const upd = [...circle, newFam];
            setCircle(upd);
            saveCircleList(upd);
            setNewFam({ name: '', gender: 'woman', date: '', time: '12:00', city: '' });
            notify('✨ Добавлено в Круг Звёзд!');
          }} style={goldBtn}>
            {circle.length >= circleSlots ? `💎 Открыть ${circle.length + 1}-е место и добавить (3 💎)` : `➕ Добавить в Круг Близких (${circle.length}/${circleSlots})`}
          </button>

          {circle.map((p, idx) => <p key={idx} style={{ display: 'flex', justifyContent: 'space-between', margin: 0, padding: '8px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '12.5px' }}><span>💞 {p.name} ({p.date} • {p.time || '12:00'})</span><button onClick={() => { const upd = circle.filter((_, i) => i !== idx); setCircle(upd); saveCircleList(upd); }} style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer' }}>✕</button></p>)}
         </section>
      
      )}

      {tab === 'shop' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '11px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#cbd5e1', textAlign: 'center', lineHeight: 1.4 }}>
            Кристаллы <ThemeIcon name="crystal" size={14} /> открывают PDF-книги Судьбы, Матрицу, слоты Круга и снимают 12-часовые печати Оракула
          </p>

          <label style={{ ...glass, display: 'flex', alignItems: 'center', gap: '10px', borderColor: isGiftMode ? '#f472b6' : 'rgba(244,114,182,0.35)', background: isGiftMode ? 'rgba(244,114,182,0.16)' : glass.background, cursor: 'pointer' }}>
            <input type="checkbox" checked={isGiftMode} onChange={(e) => setIsGiftMode(e.target.checked)} style={{ width: '18px', height: '18px', accentColor: '#f472b6', cursor: 'pointer' }} />
            <span><strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#f9a8d4' }}><ThemeIcon name="gift" size={16} /> Купить в подарок другу</strong><span style={{ display: 'block', fontSize: '11px', color: '#cbd5e1' }}>Бот пришлёт подарочную ссылку для Stars-пакетов</span></span>
          </label>

          <strong style={{ fontSize: '12px', color: '#34d399', letterSpacing: '0.4px', display: 'flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="fire" size={14} /> СПЕЦПРЕДЛОЖЕНИЯ И АРТЕФАКТЫ</strong>
          <button onClick={() => buyWithStars('starter_pack')} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: 'rgba(52,211,153,0.5)' }}>
            <span>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#6ee7b7' }}>
                <ThemeIcon name="chest" size={18} /> Стартовый Набор Путника <span style={{ fontSize: '10px', padding: '1px 5px', borderRadius: '5px', background: 'rgba(52,211,153,0.2)', whiteSpace: 'nowrap' }}>АКЦИЯ</span>
              </strong>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#cbd5e1' }}>
                25 <ThemeIcon name="crystal" size={13} /> + {adsEnabled ? '3 дня без рекламы' : 'Ключ Хранителя (24ч)'}
              </span>

            </span>
            <strong style={{ color: '#ffe066', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>50 <ThemeIcon name="star" size={15} /></strong>
          </button>
          <button onClick={() => buyArtifact('sanctum_key_24h')} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: 'rgba(250,204,21,0.4)' }}>
            <span>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#fef08a' }}>
                <ThemeIcon name="key_v2" size={18} /> Ключ в Тайную Комнату (24ч)
              </strong>
              <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>Открывает все 10 ритуалов Святилища на сутки</span>
            </span>
            <strong style={{ color: '#38bdf8', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>20 <ThemeIcon name="crystal" size={15} /></strong>
          </button>
          <button onClick={() => buyArtifact('circle_slot')} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer' }}>
            <span>
              <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#f9a8d4' }}>
                <ThemeIcon name="heart" size={18} /> Слот +1 в Круг Близких
              </strong>
              <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>Сейчас доступно мест: {circleSlots}</span>
            </span>
            <strong style={{ color: '#38bdf8', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>3 <ThemeIcon name="crystal" size={15} /></strong>
          </button>

          <strong style={{ fontSize: '12px', color: '#ffe066', letterSpacing: '0.4px', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="crystal" size={14} /> ЗАПАС КРИСТАЛЛОВ</strong>
          {[
            ['crystals_30', 'crystal', '30 Кристаллов', 'Книга по Акции Дня или 15 печатей', '100', null],
            ['crystals_70', 'money_bag', '70 Кристаллов', 'Полная персональная PDF-книга Судьбы', '200', 'ХИТ • +10'],
            ['crystals_180', 'crown', '180 Кристаллов', 'Максимальный запас на книги и расклады', '450', 'ВЫГОДА 25%'],
          ].map(([id, iconName, title, sub, price, badge]) => (
            <button key={id} onClick={() => buyWithStars(id)} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: badge ? 'rgba(250,204,21,0.45)' : 'rgba(255,255,255,0.15)' }}>
              <span>
                <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#fef08a', flexWrap: 'wrap' }}>
                  <ThemeIcon name={iconName} size={18} /> {title}
                  {badge && <span style={{ fontSize: '9.5px', padding: '1px 5px', borderRadius: '5px', background: 'rgba(250,204,21,0.2)', color: '#ffe066', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>{badge} {id === 'crystals_70' && <ThemeIcon name="crystal" size={11} />}</span>}
                </strong>
                <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>{sub}</span>
              </span>
              <strong style={{ color: '#ffe066', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>{price} <ThemeIcon name="star" size={15} /></strong>
            </button>
          ))}

          {adsEnabled ? (
            <>
              <strong style={{ fontSize: '12px', color: '#c084fc', letterSpacing: '0.4px', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="shield" size={14} /> ЗАЩИТА ОТ РЕКЛАМЫ</strong>
              {[
                ['noads_1m', 'shield', 'Без рекламы на 1 месяц', 'Комфортное чтение всех свитков 30 дней', '100', null],
                ['noads_6m', 'star', 'Без рекламы на 6 месяцев', 'Лучший баланс цены и комфорта на полгода', '200', 'ХИТ • -65%'],
                ['noads_1y', 'crown', 'Без рекламы на 1 год', 'Свободный доступ без ожидания на 365 дней', '300', 'МАКСИМУМ'],
              ].map(([id, iconName, title, sub, price, badge]) => (
                <button key={id} onClick={() => buyWithStars(id)} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: badge ? 'rgba(192,132,252,0.5)' : 'rgba(167,139,250,0.25)' }}>
                  <span>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#e9d5ff', flexWrap: 'wrap' }}>
                      <ThemeIcon name={iconName} size={18} /> {title}
                      {badge && <span style={{ fontSize: '9.5px', padding: '1px 5px', borderRadius: '5px', background: 'rgba(192,132,252,0.22)', color: '#e9d5ff', whiteSpace: 'nowrap' }}>{badge}</span>}
                    </strong>
                    <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>{sub}</span>
                  </span>
                  <strong style={{ color: '#ffe066', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>{price} <ThemeIcon name="star" size={15} /></strong>
                </button>
              ))}
            </>
          ) : (
            <>
              <strong style={{ fontSize: '12px', color: '#ffe066', letterSpacing: '0.4px', marginTop: '2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="key_v2" size={14} /> КЛЮЧИ ХРАНИТЕЛЯ</span>
                {keeperKeyUntil && new Date(keeperKeyUntil) > new Date() && (
                  <span style={{ fontSize: '10.5px', color: '#34d399' }}>Активен до {new Date(keeperKeyUntil).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span>
                )}
              </strong>
              {[
                ['keeper_key_1d', 'key_v2', 'Ключ Искателя (24 часа)', 'Все главы и 1 глубокий расклад в каждом оракуле / 12ч', '20', null],
                ['keeper_key_3d', 'star', 'Ключ Посвящённого (3 дня)', 'Свободный доступ к глубоким раскладам и главам на 72ч', '45', 'ВЫГОДА'],
                ['keeper_key_7d', 'crown', 'Ключ Магистра (7 дней)', 'Полный доступ ко всем раскладам и главам на неделю', '85', 'ХИТ'],
              ].map(([id, iconName, title, sub, costGems, badge]) => (
                <button key={id} onClick={() => buyArtifact(id)} style={{ ...glass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', textAlign: 'left', color: '#fff', cursor: 'pointer', borderColor: badge ? 'rgba(250,204,21,0.5)' : 'rgba(167,139,250,0.28)' }}>
                  <span>
                    <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13.5px', color: '#fef08a', flexWrap: 'wrap' }}>
                      <ThemeIcon name={iconName} size={18} /> {title}
                      {badge && <span style={{ fontSize: '9.5px', padding: '1px 5px', borderRadius: '5px', background: 'rgba(250,204,21,0.2)', color: '#ffe066', whiteSpace: 'nowrap' }}>{badge}</span>}
                    </strong>
                    <span style={{ display: 'block', fontSize: '11px', color: '#94a3b8' }}>{sub}</span>
                  </span>
                  <strong style={{ color: '#38bdf8', fontSize: '14px', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>{costGems} <ThemeIcon name="crystal" size={15} /></strong>
                </button>
              ))}
            </>
          )}
          
          
        </section>
      )}

      {tab === 'sanctum' && (
        <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          {SANCTUM_TOOLS.map((item) => (
            <button key={item.id} onClick={() => { if (!isSanctumUnlocked) return notify(`🔒 Осталось ${daysLeft} дн.`); if (item.id === 'saros') setTab('saros'); else if (item.id === 'sigil') window.location.href = '/artifact-workshop'; else notify('✨ Ритуал активирован!'); }} style={{ ...glass, textAlign: 'left', color: '#fff', cursor: 'pointer' }}>
              <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name={item.iconName} size={22} /> <ThemeIcon name={isSanctumUnlocked ? 'star' : 'lock'} size={15} /></p>
              <strong style={{ color: '#facc15', fontSize: '12px', display: 'block', marginTop: '6px' }}>{item.title}</strong>
              <span style={{ color: '#94a3b8', fontSize: '10.5px' }}>{item.desc}</span>
            </button>
          ))}
        </section>
      )}

      {tab === 'saros' && (
        <section style={{ ...glass, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <strong style={{ color: '#fef08a', fontSize: '15px' }}>🌀 Колесо Сароса (18.6 лет)</strong>
          {getSarosCycles().map((c) => <p key={c.age} style={{ margin: 0, padding: '9px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '12px' }}><strong style={{ color: '#facc15' }}>{c.age} • {c.dateStr}</strong><br />{c.title}</p>)}
        </section>
      )}
      {tab === 'referrals' && (() => {
        const uid = getUserId();
        const tgBase = 'https://t.' + 'me';
        const refLink = `${tgBase}/yznaigoroskop_bot?start=ref_${uid}`;
        const shareText = `✨ Дарю тебе ${refStats.friend_bonus} кристаллов 💎 в «Книге Теней и Звёзд»! Открой свою натальную карту, Матрицу Судьбы и Карту Дня Таро:`;
        const shareUrl = `${tgBase}/share/url?url=${encodeURIComponent(refLink)}&text=${encodeURIComponent(shareText)}`;
;
        const LADDER = [
          [3, adsEnabled ? 'shield' : 'key_v2', adsEnabled ? '7 дней без рекламы + 1 место в Круге Близких' : 'Ключ Хранителя (3 дня) + 1 место в Круге Близких'],
          [5, 'key_v2', 'Бесплатный ключ в Тайную Комнату (24 часа)'],
          [10, 'crown', '+85 кристаллов на любую персональную PDF-книгу'],
        ];

        return (
          <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {refStats.double_day && (
              <section style={{ ...glass, borderColor: '#f43f5e', background: 'linear-gradient(135deg, rgba(244,63,94,0.22), rgba(250,204,21,0.15))', textAlign: 'center' }}>
                <strong style={{ color: '#ffe066', fontSize: '13.5px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                  <ThemeIcon name="fire" size={16} /> ПЯТНИЧНАЯ АКЦИЯ «ДВОЙНОЙ УЛОВ» (x2)
                </strong>
                <span style={{ fontSize: '12px', color: '#f3e8ff', display: 'block' }}>
                  До полуночи дары удвоены: другу <strong>+{refStats.friend_bonus}</strong> кристаллов сразу при входе, тебе <strong>+{refStats.owner_bonus}</strong> после заполнения им профиля!
                </span>
              </section>
            )}

            <section style={glass}>
              <strong style={{ color: '#ffe066', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                <ThemeIcon name="gift" size={18} /> Подари другу {refStats.friend_bonus} <ThemeIcon name="crystal" size={15} /> на старт
              </strong>
              <p style={{ margin: '0 0 12px', fontSize: '12.5px', color: '#cbd5e1', lineHeight: 1.45 }}>
                Друг получит <strong style={{ color: '#6ee7b7' }}>+{refStats.friend_bonus}</strong> кристаллов при переходе по твоей ссылке, а тебе начислится <strong style={{ color: '#ffe066' }}>+{refStats.owner_bonus}</strong>, как только он заполнит дату и город рождения.
              </p>
              <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => {
                    if (window.Telegram?.WebApp?.openTelegramLink) window.Telegram.WebApp.openTelegramLink(shareUrl);
                    else window.open(shareUrl, '_blank');
                  }}
                  style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}
                >
                  <ThemeIcon name="gift" size={17} /> Отправить подарок другу в Telegram
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(refLink);
                    notify('📋 Ссылка-приглашение скопирована!');
                  }}
                  style={{ ...glass, width: '100%', padding: '10px', textAlign: 'center', color: '#e9d5ff', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                >
                  <ThemeIcon name="scroll" size={16} /> Скопировать ссылку вручную
                </button>
              </section>
            </section>

            <section style={glass}>
              <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0 0 8px', fontWeight: 700, color: '#facc15', fontSize: '14px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><ThemeIcon name="compass" size={17} /> Лестница Круга</span>
                <span>{refStats.active_friends} / 10 друзей</span>
              </p>
              <section style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {LADDER.map(([cnt, iconName, reward]) => {
                  const reached = refStats.active_friends >= cnt || (refStats.claimed_milestones || []).includes(cnt);
                  return (
                    <section key={cnt} style={{ padding: '8px 10px', borderRadius: '10px', background: reached ? 'rgba(52,211,153,0.14)' : 'rgba(255,255,255,0.04)', border: `1px solid ${reached ? 'rgba(52,211,153,0.45)' : 'rgba(255,255,255,0.1)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                      <span style={{ color: reached ? '#6ee7b7' : '#e2e8f0', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ThemeIcon name={iconName} size={16} />
                        <span>{reward}</span>
                      </span>
                      <strong style={{ color: reached ? '#34d399' : '#ffe066', whiteSpace: 'nowrap' }}>{reached ? '✓ Получено' : `${cnt} друзей`}</strong>
                    </section>
                  );
                })}
              </section>
            </section>

            <section style={glass}>
              <strong style={{ color: '#ffe066', fontSize: '14px', display: 'block', marginBottom: '8px' }}>
                👥 Твои приглашённые ({refStats.referrals?.length || 0})
              </strong>
              {!refStats.referrals || refStats.referrals.length === 0 ? (
                <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', textAlign: 'center', padding: '8px 0' }}>
                  Пока никто не перешёл по твоей ссылке. Отправь первый дар другу!
                </p>
              ) : (
                <section style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {refStats.referrals.map((r, idx) => (
                    <section key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '12.5px' }}>
                      <span style={{ color: '#f3e8ff' }}>{r.rewarded ? '✅' : '⏳'} {r.name}</span>
                      {r.rewarded ? (
                        <strong style={{ color: '#34d399' }}>+{r.earned} 💎</strong>
                      ) : (
                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>ждём заполнения профиля</span>
                      )}
                    </section>
                  ))}
                </section>
              )}
            </section>
          </section>
        );
      })()}

    </div>
  );
}
