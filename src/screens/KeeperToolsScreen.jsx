import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import { render3DTalismanCanvas, PLANETS_BY_DAY } from '../utils/sigilRenderer';
import ManuscriptModal from '../components/ManuscriptModal';
import { KeeperGlossaryButton } from '../components/TermHint';
import { getAppTheme, resolveOracleImageUrl, getTarotBackUrl } from '../utils/theme';
import ThemeIcon from '../components/ThemeIcon';
import MagicSelect from '../components/MagicSelect';



function detectSign(dateStr) {
  const [, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ['aries', '♈ Овен'];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ['taurus', '♉ Телец'];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ['gemini', '♊ Близнецы'];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ['cancer', '♋ Рак'];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ['leo', '♌ Лев'];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ['virgo', '♍ Дева'];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ['libra', '♎ Весы'];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ['scorpio', '♏ Скорпион'];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ['sagittarius', '♐ Стрелец'];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return ['capricorn', '♑ Козерог'];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ['aquarius', '♒ Водолей'];
  return ['pisces', '♓ Рыбы'];
}

function reduceArcana(n) {
  let v = Math.abs(Math.round(Number(n) || 0));
  while (v > 22) v = String(v).split('').reduce((a, b) => a + Number(b), 0);
  return v === 0 ? 22 : v;
}

const ARCANA_SHORT = {
  1: 'Маг — сила слова, инициативы и создания новой реальности.',
  2: 'Жрица — глубокая интуиция, тайные знания и тихая мудрость.',
  3: 'Императрица — изобилие, красота, творчество и плодородие.',
  4: 'Император — порядок, структура, опора и лидерство.',
  5: 'Иерофант — наставничество, традиции и духовный авторитет.',
  6: 'Влюблённые — выбор сердцем, притяжение и гармония союза.',
  7: 'Колесница — стремительный прорыв, победа и движение вперёд.',
  8: 'Справедливость — баланс причин и следствий, честность.',
  9: 'Отшельник — глубина, самопознание и внутренний свет.',
  10: 'Колесо Фортуны — счастливый поворот судьбы и удача в потоке.',
  11: 'Сила — мягкое управление энергией, выдержка и харизма.',
  12: 'Повешенный — новый взгляд на привычное и мудрая пауза.',
  13: 'Трансформация — смелое обновление и выход на новый уровень.',
  14: 'Умеренность — алхимия спокойствия, исцеление и мера.',
  15: 'Искушение — магнетизм, страсть и испытание материей.',
  16: 'Башня — освобождение от старого ради настоящего фундамента.',
  17: 'Звезда — вдохновение, путеводный свет и исполнение мечты.',
  18: 'Луна — тонкая чувствительность, сны и сила подсознания.',
  19: 'Солнце — радость, успех, открытость и щедрость души.',
  20: 'Суд — пробуждение, зов рода и важные перемены.',
  21: 'Мир — масштаб, путешествия, гармония и целостность.',
  22: 'Шут — свобода, лёгкость шага и доверие Вселенной.',
};

const BALL_ANSWERS = [
  '✨ Бесспорно, звёзды на твоей стороне.',
  '🌙 Да, но действуй мягко и без суеты.',
  '🔥 Определённо да — время решительного шага.',
  '⏳ Сейчас туманно, спроси после заката.',
  '🛡️ Выжди 3 дня и прислушайся к интуиции.',
  '💎 Вселенная готовит для тебя лучший вариант.',
];

export default function KeeperToolsScreen({ tool, onOpenClassic }) {
  const navigate = useNavigate();
  const saved = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
  const [hasProfile, setHasProfile] = useState(Boolean(saved?.date));
  const [quickDate, setQuickDate] = useState(saved?.date || '1993-04-23');
  const [loading, setLoading] = useState(false);

  const [dayInfo, setDayInfo] = useState(null);
  const [coreInfo, setCoreInfo] = useState(null);
  const [modalScroll, setModalScroll] = useState(null);
  const [loveEnergy, setLoveEnergy] = useState(null);


  const [dateA, setDateA] = useState(saved?.date || '1993-04-23');
  const [dateB, setDateB] = useState('1995-08-20');
  const [unionResult, setUnionResult] = useState(null);

  const [taroResult, setTaroResult] = useState(null);
  const [ballAnswer, setBallAnswer] = useState('');
  const [ballShaking, setBallShaking] = useState(false);

  const [sigilName, setSigilName] = useState(saved?.name || 'Хранитель');
  const [sigilGoal, setSigilGoal] = useState('protect');
  const [sendMsg, setSendMsg] = useState('');
  const canvasRef = useRef(null);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
  const saveQuickDateToServer = async (dateVal) => {
    const updated = {
      name: saved?.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник',
      gender: saved?.gender || 'woman',
      date: dateVal,
      time: saved?.time || '12:00',
      city: saved?.city || 'Москва',
      notify_time: saved?.notify_time || '09:00',
    };
    localStorage.setItem('user_birth_data', JSON.stringify(updated));
    setHasProfile(true);
    try {
      await fetch(`${API_BASE}/api/v1/user/save-profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: getUserId(),
          first_name: updated.name,
          gender: updated.gender,
          birth_date: updated.date,
          birth_time: updated.time,
          birth_city: updated.city,
          notify_time: updated.notify_time,
          tz_offset: -new Date().getTimezoneOffset() / 60,
        }),
      });
    } catch (e) {}
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toTimeString().slice(0, 5);
    const tz = -new Date().getTimezoneOffset() / 60;

    if (tool === 'day') {
      setLoading(true);
      const [zSlug, zTitle] = detectSign(quickDate);
      Promise.all([
        fetch(`${API_BASE}/api/v1/astro/retro-status`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: today }),
        }).then((r) => r.json()).catch(() => null),
        hasProfile
          ? fetch(`${API_BASE}/api/v1/horoscope`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sign: zSlug, period: 'daily', gender: saved?.gender || 'woman', date: today, client_time: nowTime, tz_offset: tz }),
            }).then((r) => r.json()).catch(() => null)
          : Promise.resolve(null),
        hasProfile
          ? fetch(`${API_BASE}/api/v1/transit`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                natal_date: quickDate,
                natal_time: saved?.time || '12:00',
                transit_date: today,
                gender: saved?.gender || 'woman',
                lat: Number(saved?.lat || 55.7558),
                lon: Number(saved?.lon || 37.6173),
                tz_offset: tz,
              }),
            }).then((r) => r.json()).catch(() => null)
          : Promise.resolve(null),
        fetch(`${API_BASE}/api/v1/lunar/beauty-week`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: today, client_time: nowTime }),
        }).then((r) => r.json()).catch(() => null),
      ]).then(([retro, horo, tr, beauty]) => {
        const merc = (retro?.planets || []).find((p) => p.key === 'Mercury');
        let adviceHtml = '';
        if (horo?.data?.forecast) {
          const tmp = document.createElement('div');
          tmp.innerHTML = horo.data.forecast;
          adviceHtml = Array.from(tmp.children)
            .filter((el) => (el.textContent || '').includes('БЛАГОПРИЯТЕН') || (el.textContent || '').includes('НЕ СТОИТ'))
            .map((el) => el.outerHTML).join('');
        }
        
        const manObj = tr?.manuscript && typeof tr.manuscript === 'object' ? tr.manuscript : {};
        const fullTrHtml = tr?.forecast || tr?.html || manObj.aspects || manObj.chapter1 || manObj.houses
          || Object.values(manObj).find((v) => typeof v === 'string' && v.length > 40)
          || Object.values(tr || {}).find((v) => typeof v === 'string' && v.includes('<')) || '';
        const rawList = tr?.transits || tr?.aspects || tr?.items || [];
        const rawFirst = Array.isArray(rawList) ? rawList[0] : null;
        let firstTransit = null;

        if (rawFirst) {
          firstTransit = {
            title: rawFirst.title || rawFirst.aspect || rawFirst.name || 'Главный аспект дня',
            hint: rawFirst.hint || rawFirst.summary || rawFirst.short || (rawFirst.text ? rawFirst.text.replace(/<[^>]+>/g, '').slice(0, 140) + '...' : 'Персональный небесный резонанс на сегодня.'),
            html: rawFirst.html || rawFirst.text || fullTrHtml,
          };
        } else if (fullTrHtml) {
          const tmpT = document.createElement('div');
          tmpT.innerHTML = fullTrHtml;
          const det = tmpT.querySelector('details') || tmpT.firstElementChild;
          const sumTxt = det?.querySelector('summary, strong, h3, h4')?.textContent?.trim() || 'Главный транзит суток';
          const bodyTxt = (det?.textContent || tmpT.textContent || '').replace(sumTxt, '').trim();
          firstTransit = { title: sumTxt, hint: bodyTxt.slice(0, 140) + (bodyTxt.length > 140 ? '...' : ''), html: det ? det.innerHTML : fullTrHtml };
        
        } else if (horo?.data?.forecast) {
          const tmpH = document.createElement('div');
          tmpH.innerHTML = horo.data.forecast;
          const manifestP = Array.from(tmpH.querySelectorAll('p')).find((p) => (p.textContent || '').trim().length > 45);
          if (manifestP) {
            const mTxt = manifestP.textContent.trim();
            firstTransit = {
              title: `Небесный вектор суток (${zTitle})`,
              hint: mTxt.slice(0, 125) + (mTxt.length > 125 ? '...' : ''),
              html: `<p style="line-height:1.6;">${mTxt}</p>`,
            };
          }
        }

        const firstDay = beauty?.days?.[0] || beauty?.week?.[0] || beauty?.data?.[0];
        const hairGood = firstDay ? Boolean(firstDay.is_waxing && ![9, 15, 23, 29].includes(firstDay.lunar_day)) : null;
        setDayInfo({ zTitle, mercRetro: Boolean(merc?.retro), adviceHtml, firstTransit, transitHtml: fullTrHtml, hairGood });
        setLoading(false);
      });
    }

    if (tool === 'destiny' && hasProfile) {
      setLoading(true);
      const [y = 1993, m = 4, d = 23] = quickDate.split('-').map(Number);
      const a = reduceArcana(d), b = reduceArcana(m);
      const c = reduceArcana(String(y).split('').reduce((s, ch) => s + Number(ch), 0));
      const mainArc = reduceArcana(a + b + c + reduceArcana(a + b + c));
      fetch(`${API_BASE}/api/v1/natal`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: quickDate, time: saved?.time || '12:00', gender: saved?.gender || 'woman', lat: Number(saved?.lat || 55.7558), lon: Number(saved?.lon || 37.6173) }),
      })
        .then((r) => r.json())
        .then((res) => setCoreInfo({ mainArc, ch1: res?.manuscript?.chapter1 || '' }))
        .finally(() => setLoading(false));
    }
  }, [tool, hasProfile, quickDate]);

  useEffect(() => {
    if (tool !== 'talisman' || !canvasRef.current) return;
    render3DTalismanCanvas(canvasRef.current, {
      mode: 'express', metal: 'gold', finish: 'neon', name: sigilName,
      goal: sigilGoal, style: 'sigil', dayInfo: PLANETS_BY_DAY[new Date().getDay()],
    });
  }, [tool, sigilName, sigilGoal]);

  const calcUnionCode = () => {
    const sumDate = (ds) => {
      const [y = 1993, m = 4, d = 23] = ds.split('-').map(Number);
      const a = reduceArcana(d), b = reduceArcana(m);
      const c = reduceArcana(String(y).split('').reduce((s, ch) => s + Number(ch), 0));
      return reduceArcana(a + b + c + reduceArcana(a + b + c));
    };
    const arcA = sumDate(dateA);
    const arcB = sumDate(dateB);
    const pairArc = reduceArcana(arcA + arcB);
    setUnionResult({ arcA, arcB, pairArc, desc: ARCANA_SHORT[pairArc] });
  };

  const loadKeeperLoveEnergy = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    try {
      const res = await fetch(`${API_BASE}/api/v1/astrology/love-energy`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthdate: dateA,
          birthtime: saved?.time || '12:00',
          gender: saved?.gender || 'woman',
          partner_date: dateB || '',
          partner_time: '12:00',
          target_date: today,
          lat: Number(saved?.lat || 55.7558),
          lon: Number(saved?.lon || 37.6173),
        }),
      });
      const data = await res.json();
      if (data?.status === 'ok') setLoveEnergy(data);
    } catch (e) {} finally {
      setLoading(false);
    }
  };


  const drawSingleTaro = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/taro/draw`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'single', gender: saved?.gender || 'woman' }),
      });
      setTaroResult(await res.json());
    } catch (e) {} finally {
      setLoading(false);
    }
  };

  const sendTalismanToChat = async () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.92);
    const uid = getUserId();
    if (uid > 0) {
      setSendMsg('⏳ Отправляю обои в чат...');
      try {
        const res = await fetch(`${API_BASE}/api/v1/oracle/send-sigil`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: uid, image_data: dataUrl }),
        });
        const ans = await res.json();
        if (ans?.status === 'ok') { setSendMsg('✅ Обои 1080×1920 отправлены в чат с ботом!'); return; }
      } catch (e) {}
    }
    const a = document.createElement('a');
    a.download = `talisman_${Date.now()}.jpg`;
    a.href = dataUrl;
    a.click();
    setSendMsg('📲 Обои сохранены на устройство!');
  };
  
  const [theme, setTheme] = useState(() => getAppTheme());
  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const isLight = theme === 'gold';
  const isDarkGold = theme === 'dark-gold';

  const titleColor = isLight ? '#8a5d0b' : isDarkGold ? '#ffe066' : '#7dd3fc';
  const subTextColor = isLight ? '#4a3860' : '#cbd5e1';

  const crystalGlass = isLight
    ? {
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 255, 255, 0.22) 100%)',
        borderTop: '1.5px solid rgba(255, 255, 255, 0.95)',
        borderLeft: '1.5px solid rgba(255, 255, 255, 0.85)',
        borderRight: '1px solid rgba(180, 125, 20, 0.25)',
        borderBottom: '1px solid rgba(180, 125, 20, 0.28)',
        borderRadius: '18px',
        padding: '15px',
        color: '#241734',
        boxShadow: '0 16px 32px -8px rgba(72, 44, 110, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.95)',
      }
    : isDarkGold
    ? {
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
        borderTop: '1px solid rgba(255, 235, 150, 0.55)',
        borderLeft: '1px solid rgba(255, 235, 150, 0.38)',
        borderRight: '1px solid rgba(255, 255, 255, 0.12)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '18px',
        padding: '15px',
        color: '#f3e8ff',
        boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
      }
    : {
        background: 'linear-gradient(135deg, rgba(30, 25, 65, 0.72) 0%, rgba(16, 13, 38, 0.82) 100%)',
        borderTop: '1px solid rgba(56, 189, 248, 0.45)',
        borderLeft: '1px solid rgba(168, 85, 247, 0.38)',
        borderRight: '1px solid rgba(255, 255, 255, 0.10)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.10)',
        borderRadius: '18px',
        padding: '15px',
        color: '#f4f1ff',
        boxShadow: '0 16px 34px -8px rgba(0, 0, 0, 0.68), inset 0 1px 1px rgba(56, 189, 248, 0.22)',
      };

  const field = isLight
    ? {
        width: '100%', background: '#ffffff', border: '1px solid rgba(180, 125, 20, 0.42)',
        borderRadius: '10px', padding: '10px', color: '#241734', fontSize: '13.5px', boxSizing: 'border-box',
      }
    : isDarkGold
    ? {
        width: '100%', background: 'rgba(13, 10, 22, 0.78)', border: '1px solid rgba(226, 194, 117, 0.4)',
        borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13.5px', boxSizing: 'border-box',
      }
    : {
        width: '100%', background: 'rgba(13, 10, 28, 0.78)', border: '1px solid rgba(56, 189, 248, 0.4)',
        borderRadius: '10px', padding: '10px', color: '#fff', fontSize: '13.5px', boxSizing: 'border-box',
      };

  const goldBtn = isLight
    ? {
        width: '100%', padding: '12px', borderRadius: '12px',
        border: '1px solid rgba(180, 125, 20, 0.52)',
        background: 'linear-gradient(135deg, rgba(245, 196, 81, 0.35), rgba(192, 132, 252, 0.25))',
        color: '#784f08', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
      }
    : isDarkGold
    ? {
        width: '100%', padding: '12px', borderRadius: '12px',
        borderTop: '1px solid rgba(255, 235, 150, 0.75)', borderLeft: '1px solid rgba(255, 235, 150, 0.5)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'linear-gradient(135deg, rgba(255, 224, 102, 0.24), rgba(168, 85, 247, 0.28))',
        color: titleColor, fontWeight: 700, fontSize: '14px', cursor: 'pointer',
      }
    : {
        width: '100%', padding: '12px', borderRadius: '12px',
        borderTop: '1px solid rgba(56, 189, 248, 0.75)', borderLeft: '1px solid rgba(232, 121, 249, 0.5)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.24), rgba(168, 85, 247, 0.32))',
        color: '#e0f2fe', fontWeight: 700, fontSize: '14px', cursor: 'pointer',
      };

  const renderBookBridge = (text) => (
    <button
      onClick={onOpenClassic}
      style={{ ...crystalGlass, width: '100%', marginTop: '14px', textAlign: 'center', borderColor: isLight ? 'rgba(124, 58, 237, 0.35)' : isDarkGold ? 'rgba(226, 194, 117, 0.4)' : 'rgba(56, 189, 248, 0.4)', color: isLight ? '#6d28d9' : isDarkGold ? '#fef08a' : '#7dd3fc', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
    >
      {text} →
    </button>
  );

  return (
    <section style={{ padding: '14px 14px 40px', color: isLight ? '#241734' : '#fff' }}>
      <button onClick={() => navigate('/')} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '14px', color: titleColor, fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
        ← Вернуться к Хранителю
      </button>


      {tool === 'day' && (
        <section>
          <section style={{ ...crystalGlass, marginBottom: '12px' }}>
            <strong style={{ fontSize: '16px', color: titleColor, display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '8px' }}><ThemeIcon name="sun" size={20} /> Космический Компас Дня</strong>
            {dayInfo && (
             <>
              <p style={{ margin: 0, fontSize: '13px', color: subTextColor, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <ThemeIcon name="mercury" size={16} /> Меркурий сегодня: <strong style={{ color: dayInfo.mercRetro ? '#f87171' : '#34d399' }}>{dayInfo.mercRetro ? 'Ретроградный (будь внимателен)' : 'Директный (путь открыт)'}</strong>
              </p>
            {dayInfo.hairGood !== null && dayInfo.hairGood !== undefined && (
              <p style={{ margin: '6px 0 0', fontSize: '13px', color: subTextColor, display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <ThemeIcon name="scissors" size={16} /> Стрижка сегодня: <strong style={{ color: dayInfo.hairGood ? '#34d399' : '#f87171' }}>{dayInfo.hairGood ? 'Благоприятно (к росту и силе)' : 'Лучше перенести (убывающая Луна)'}</strong>
              </p>             
            )}
          </>
        )}
          </section>

          {!hasProfile ? (
            <section style={{ ...crystalGlass, borderColor: 'rgba(255,224,102,0.5)' }}>
              <strong style={{ fontSize: '14.5px', color: titleColor, display: 'block', marginBottom: '6px' }}>✨ Настроить личный прогноз</strong>
              <p style={{ fontSize: '12.5px', color: subTextColor, margin: '0 0 10px' }}>Укажи только дату рождения — Хранитель сохранит её в Профиль и раскроет твой вектор дня:</p>
              <input type="date" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} style={{ ...field, marginBottom: '10px' }} />
              <button onClick={() => saveQuickDateToServer(quickDate)} style={goldBtn}>🔮 Открыть мой прогноз</button>
            </section>
          ) : loading ? (
            <p style={{ textAlign: 'center', color: titleColor, padding: '20px' }}>✨ Считываю ритмы дня...</p>


          ) : dayInfo && (
            <section>
              {dayInfo.firstTransit && (
                <section style={{ ...crystalGlass, marginBottom: '12px', borderColor: 'rgba(255,224,102,0.5)' }}>
                  <span style={{ fontSize: '11px', color: '#c084fc', fontWeight: 700, letterSpacing: '0.4px' }}>⚡ ГЛАВНЫЙ ТРАНЗИТ СУТОК</span>
                  <strong style={{ fontSize: '14.5px', color: titleColor, display: 'block', margin: '4px 0' }}>{dayInfo.firstTransit.title}</strong>
                  <p style={{ fontSize: '12.5px', color: subTextColor, margin: '0 0 10px', lineHeight: 1.45 }}>
                    {dayInfo.firstTransit.hint || dayInfo.firstTransit.summary || 'Ключевой аспект неба, задающий главный вектор твоих решений сегодня.'}
                  </p>
                  <button type="button" onClick={() => setModalScroll({ title: `⚡ ${dayInfo.firstTransit.title}`, html: dayInfo.firstTransit.html || dayInfo.transitHtml })} style={goldBtn}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><ThemeIcon name="scroll" size={16} /> Читать трактовку транзита</span>
                  </button>
                </section>
              )}
              <strong style={{ fontSize: '14px', color: titleColor, display: 'block', marginBottom: '8px' }}>{dayInfo.zTitle} — фокус суток:</strong>
              <section style={{ fontSize: '13.5px', lineHeight: 1.55 }} dangerouslySetInnerHTML={{ __html: dayInfo.adviceHtml }} />
            </section>
          )}
       
          {renderBookBridge('Хочешь полный гороскоп, биоритмы и календарь стрижек? Открыть Книгу')}
        </section>
      )}

      {tool === 'destiny' && (
        <section>
          {!hasProfile ? (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '15px', color: titleColor, display: 'block', marginBottom: '6px' }}>🧭 Ядро твоей Судьбы</strong>
              <p style={{ fontSize: '12.5px', color: subTextColor, margin: '0 0 10px' }}>Введи дату рождения, чтобы узнать главный Аркан и положение светил:</p>
              <input type="date" value={quickDate} onChange={(e) => setQuickDate(e.target.value)} style={{ ...field, marginBottom: '10px' }} />
              <button onClick={() => saveQuickDateToServer(quickDate)} style={goldBtn}>✨ Раскрыть Ядро Личности</button>
            </section>
          ) : loading ? (
            <p style={{ textAlign: 'center', color: titleColor, padding: '20px' }}>✨ Вычисляю координаты...</p>
          ) : coreInfo && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '15.5px', color: titleColor, display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}><ThemeIcon name="crown" size={19} /> Главный Аркан Судьбы: {coreInfo.mainArc}</strong>
              <p style={{ fontSize: '13px', color: '#e9d5ff', margin: '0 0 12px', lineHeight: 1.5 }}>{ARCANA_SHORT[coreInfo.mainArc]}</p>
              {coreInfo.ch1 && (
                <button type="button" onClick={() => setModalScroll({ title: '🧭 Глава I: Ядро Личности', html: coreInfo.ch1 })} style={goldBtn}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><ThemeIcon name="scroll" size={16} /> Открыть Главу I Натального Манускрипта</span>
                </button>
              )}
            </section>
          )}
          {renderBookBridge('Хочешь полную Натальную карту, Соляр и PDF? Открыть Книгу')}
        </section>
      )}

      {tool === 'love' && (
        <section style={crystalGlass}>
          <strong style={{ fontSize: '16px', color: titleColor, display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '6px' }}><ThemeIcon name="heart" size={20} /> Компас Отношений</strong>
          <p style={{ fontSize: '12.5px', color: subTextColor, margin: '0 0 10px' }}>Укажи две даты рождения для расчёта Аркана Союза и Энергии отношений на сегодня:</p>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <input type="date" value={dateA} onChange={(e) => setDateA(e.target.value)} style={field} />
            <input type="date" value={dateB} onChange={(e) => setDateB(e.target.value)} style={field} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button onClick={calcUnionCode} style={goldBtn}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="crown" size={15} /> Аркан Союза</span></button>
            <button onClick={loadKeeperLoveEnergy} disabled={loading} style={goldBtn}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="heart" size={15} /> {loading ? '...' : 'Энергия сегодня'}</span></button>
          </section>
          {unionResult && (
            <section style={{ marginTop: '12px', padding: '12px', borderRadius: '12px', background: 'rgba(255,224,102,0.1)', border: '1px solid rgba(255,224,102,0.4)' }}>
              <strong style={{ color: titleColor, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}><ThemeIcon name="crown" size={16} /> Аркан пары: {unionResult.pairArc} ({unionResult.arcA} + {unionResult.arcB})</strong>
              <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.5 }}>{unionResult.desc}</p>
            </section>
          )}
          {loveEnergy && (
            <section style={{ marginTop: '12px', padding: '12px', borderRadius: '12px', background: 'rgba(244,114,182,0.1)', border: '1px solid rgba(244,114,182,0.4)' }}>
              <strong style={{ color: '#f9a8d4', fontSize: '14px', display: 'block', marginBottom: '8px' }}>{loveEnergy.title}</strong>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px', textAlign: 'center' }}>
                {[['lotus', 'Романтика', loveEnergy.scores?.romance], ['fire', 'Страсть', loveEnergy.scores?.passion], ['star', 'Диалог', loveEnergy.scores?.dialogue]].map(([ic, lbl, val]) => (
                  <section key={lbl} style={{ padding: '6px', borderRadius: '8px', background: isLight ? 'rgba(255,255,255,0.75)' : 'rgba(13,10,22,0.65)' }}>
                    <span style={{ fontSize: '10.5px', color: subTextColor, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '3px' }}><ThemeIcon name={ic} size={12} /> {lbl}</span>
                    <strong style={{ fontSize: '14px', color: titleColor, display: 'block' }}>{val ?? 75}%</strong>
                  </section>
                ))}
              </section>
              {loveEnergy.tab1 && (
                <button type="button" onClick={() => setModalScroll({ title: `💞 ${loveEnergy.title}`, html: `<p>${loveEnergy.tab1}</p>` })} style={goldBtn}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><ThemeIcon name="scroll" size={16} /> Читать Атмосферу Суток</span>
                </button>
              )}
            </section>
          )}
          {renderBookBridge('Нужна астрологическая Синастрия и Книга Совместимости? Открыть Книгу')}
        </section>
      )}

      {tool === 'sign' && (() => {
        const todayKey = `keeper_taro_daily_${new Date().toISOString().split('T')[0]}`;
        const savedToday = taroResult || (() => { try { return JSON.parse(localStorage.getItem(todayKey) || 'null'); } catch { return null; } })();
        return (
          <section style={crystalGlass}>
            <strong style={{ fontSize: '16px', color: titleColor, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px', marginBottom: '4px' }}><ThemeIcon name="ball" size={20} /> Мгновенный Знак Вселенной</strong>
            <span style={{ fontSize: '12px', color: subTextColor, display: 'block', textAlign: 'center', marginBottom: '14px' }}>
              {savedToday?.card ? `Знак Дня получен: ${savedToday.card.name}` : 'Коснись рубашки карты, чтобы открыть Знак Дня (1 раз в сутки)'}
            </span>

            <section style={{ perspective: '1000px', display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
              <motion.section
                animate={loading ? { y: -10, rotateY: [0, 360], scale: 1.06 } : { y: [0, -5, 0], rotateY: savedToday?.card ? 180 : 0, scale: 1 }}
                transition={loading ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : { y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }, rotateY: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
                onClick={async () => {
                  if (loading) return;
                  if (savedToday?.html) {
                    setModalScroll({ title: '🃏 Карта Дня Таро', html: savedToday.html });
                    return;
                  }
                  setLoading(true);
                  try {
                    const res = await fetch(`${API_BASE}/api/v1/taro/draw`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'single', gender: saved?.gender || 'woman' }) });
                    const data = await res.json();
                    const c = data.cards?.[0] || data.card || {};
                    const imgSrc = resolveOracleImageUrl(c.image_url, API_BASE);

                    const imgTag = imgSrc ? `<img src="${imgSrc}" style="width:130px;border-radius:12px;display:block;margin:0 auto 12px;border:1.5px solid #ffe066;" />` : '';
                    const title = c.name ? `<h3 style="text-align:center;color:#ffe066;margin:0 0 8px;">${c.name}${c.is_reversed ? ' (Перевёрнутая)' : ''}</h3>` : '';
                    const body = data.html || data.interpretation || c.meaning || c.description || '';
                    const fullHtml = `${imgTag}${title}<div>${body}</div>`;
                    const payload = { html: fullHtml, card: { ...c, imgSrc } };
                    localStorage.setItem(todayKey, JSON.stringify(payload));
                    setTaroResult(payload);
                    setTimeout(() => setModalScroll({ title: '🃏 Карта Дня Таро', html: fullHtml }), 780);
                  } catch (e) {} finally { setLoading(false); }
                }}
                style={{ width: '116px', height: '186px', position: 'relative', transformStyle: 'preserve-3d', cursor: 'pointer' }}
              >
                <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: '14px', background: 'radial-gradient(circle at 50% 35%, #3b1d72 0%, #160d2c 68%, #090710 100%)', border: '2px solid #e2c275', boxShadow: '0 10px 26px rgba(0,0,0,0.75), 0 0 22px rgba(168,85,247,0.45), inset 0 0 14px rgba(255,224,102,0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '8px' }}>
                  <section style={{ position: 'absolute', inset: '6px', border: '1px dashed rgba(226,194,117,0.55)', borderRadius: '10px', pointerEvents: 'none' }} />
                  <span style={{ fontSize: '11px', color: '#e2c275', letterSpacing: '3px', marginBottom: '6px' }}>✦ ☾ ✦</span>
                  <ThemeIcon name="ball" size={40} />

                  <span style={{ fontSize: '9.5px', color: titleColor, fontWeight: 700, letterSpacing: '1.2px', textTransform: 'uppercase', marginTop: '8px' }}>ТАРО СУДЬБЫ</span>
                  <span style={{ fontSize: '11px', color: '#e2c275', letterSpacing: '3px', marginTop: '6px' }}>✦ ☼ ✦</span>
                </section>
                <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: '14px', overflow: 'hidden', border: '2px solid #ffe066', background: '#120c24', boxShadow: '0 10px 28px rgba(255,224,102,0.4)' }}>
                  {savedToday?.card?.imgSrc && <img src={savedToday.card.imgSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: savedToday.card.is_reversed ? 'rotate(180deg)' : 'none' }} />}
                </section>
              </motion.section>
            </section>

            {savedToday?.html && (
              <section style={{ marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button type="button" onClick={() => setModalScroll({ title: '🃏 Карта Дня Таро', html: savedToday.html })} style={goldBtn}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><ThemeIcon name="scroll" size={16} /> Читать послание Карты Дня</span>
                </button>
                <section style={{ padding: '10px 12px', borderRadius: '12px', background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)', textAlign: 'center' }}>
                  <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#e9d5ff', lineHeight: 1.4 }}>
                    ✨ Карта Дня на сегодня уже открыта. Другие инструменты помогут ответить на глубинные вопросы:
                  </p>
                  <button type="button" onClick={() => { if (onOpenClassic) onOpenClassic(); navigate('/sign'); }} style={{ ...crystalGlass, width: '100%', padding: '9px', color: titleColor, fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', borderColor: 'rgba(255,224,102,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <ThemeIcon name="ball" size={16} /> Открыть Оракул (Таро 3 карты, Руны, Ицзин) →
                  </button>
                </section>
              </section>
            )}
          <section style={{ textAlign: 'center', paddingTop: '10px', borderTop: '1px dashed rgba(255,255,255,0.15)' }}>
            <span style={{ fontSize: '12px', color: subTextColor, display: 'block', marginBottom: '8px' }}>Задай вопрос про себя и коснись сферы:</span>
            <motion.section
              animate={ballShaking ? { rotate: [-6, 6, -6, 6, 0] } : {}}
              onClick={() => { setBallShaking(true); setTimeout(() => { setBallAnswer(BALL_ANSWERS[Math.floor(Math.random() * BALL_ANSWERS.length)]); setBallShaking(false); }, 550); }}
              style={{ width: '120px', height: '120px', margin: '0 auto', borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #7c3aed, #1e1b4b 65%, #090710)', border: '2px solid #ffe066', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: '10px' }}
            >
              <strong style={{ fontSize: '12px', color: '#fef08a' }}>{ballShaking ? '✨...' : ballAnswer || 'Коснись сферы'}</strong>

            </motion.section>
          </section>
          {renderBookBridge('Хочешь расклады на 3 карты, Руны, Ицзин и Сонник? Открыть Книгу')}
        </section>
      );
    })()}
      {tool === 'talisman' && (
        <section style={crystalGlass}>
          <strong style={{ fontSize: '16px', color: titleColor, display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}><ThemeIcon name="shield" size={20} /> Экспресс-Талисман Дня</strong>
          <canvas ref={canvasRef} style={{ width: '175px', height: '310px', display: 'block', margin: '0 auto 12px', borderRadius: '14px', border: '1.5px solid #ffe066' }} />
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
            <input type="text" value={sigilName} onChange={(e) => setSigilName(e.target.value)} placeholder="Твоё имя" style={field} />
            <MagicSelect
              value={sigilGoal}
              onChange={setSigilGoal}
              options={[
                { value: 'protect', label: 'Защита', icon: 'shield' },
                { value: 'wealth', label: 'Достаток', icon: 'money_bag' },
                { value: 'love', label: 'Любовь', icon: 'swan' },
                { value: 'luck', label: 'Удача', icon: 'clover' },
              ]}
            />
          </section>
          <button onClick={sendTalismanToChat} style={goldBtn}><span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}><ThemeIcon name="phone" size={17} /> Отправить обои себе в чат (1080×1920)</span></button>
          {sendMsg && <p style={{ textAlign: 'center', fontSize: '12.5px', color: '#6ee7b7', margin: '8px 0 0' }}>{sendMsg}</p>}
          {renderBookBridge('Нужна чеканка, Код Судьбы, фоны и камни? Открыть полную Мастерскую')}
        </section>
      )}
      <ManuscriptModal
        isOpen={Boolean(modalScroll)}
        title={modalScroll?.title || ''}
        html={modalScroll?.html || ''}
        onClose={() => setModalScroll(null)}
      />
    </section>
  );
}
