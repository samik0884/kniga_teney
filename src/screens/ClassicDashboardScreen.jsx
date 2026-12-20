import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import { useState, useEffect, useRef } from 'react';
import { render3DTalismanCanvas, PLANETS_BY_DAY } from '../utils/sigilRenderer';
import ThemeIcon from '../components/ThemeIcon';
import { initAdsgramScript } from '../utils/adsgram';



const GOOD_BEAUTY_DAYS = new Set([5, 6, 8, 11, 13, 14, 19, 21, 22, 23, 27, 28]);
const BAD_BEAUTY_DAYS = new Set([9, 12, 15, 18, 20, 26, 29]);

function getZodiacMeta(dateStr) {
  const [, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return ['aries', '♈', 'Овен'];
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return ['taurus', '♉', 'Телец'];
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return ['gemini', '♊', 'Близнецы'];
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return ['cancer', '♋', 'Рак'];
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return ['leo', '♌', 'Лев'];
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return ['virgo', '♍', 'Дева'];
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return ['libra', '♎', 'Весы'];
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return ['scorpio', '♏', 'Скорпион'];
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return ['sagittarius', '♐', 'Стрелец'];
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return ['capricorn', '♑', 'Козерог'];
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return ['aquarius', '♒', 'Водолей'];
  return ['pisces', '♓', 'Рыбы'];
}

function getEasternTotem(dateStr) {
  const year = Number((dateStr || '1993-04-23').split('-')[0]) || 1993;
  const animals = [
    ['monkey', '🐒', 'Обезьяна'], ['rooster', '🐓', 'Петух'], ['dog', '🐕', 'Собака'], ['pig', '🐖', 'Кабан'],
    ['rat', '🐀', 'Крыса'], ['ox', '🐂', 'Бык'], ['tiger', '🐅', 'Тигр'], ['rabbit', '🐇', 'Кролик'],
    ['dragon', '🐉', 'Дракон'], ['snake', '🐍', 'Змея'], ['horse', '🐎', 'Лошадь'], ['goat', '🐐', 'Коза'],
  ];
  return animals[year % 12];
}

function getTimeLeftToMidnight() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, Math.floor((end - now) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}
const DAILY_DEALS = [
  { title: 'Полный Натальный Манускрипт', oldPrice: 85, newPrice: 60, path: '/destiny?tool=natal&discount=25' },
  { title: 'Финансовый Код Капитала', oldPrice: 85, newPrice: 60, path: '/destiny?tool=finance&discount=25' },
  { title: 'Книга Совместимости (Синастрия)', oldPrice: 75, newPrice: 50, path: '/relationships?tab=synastry&discount=25' },
  { title: 'Персональный Соляр на год', oldPrice: 70, newPrice: 45, path: '/destiny?tool=solar&discount=25' },
  { title: 'Годовой Астро-Планер (Транзиты)', oldPrice: 70, newPrice: 45, path: '/destiny?tool=transit&discount=25' },
  { title: 'Кармический Паспорт Души', oldPrice: 70, newPrice: 45, path: '/destiny?tool=karma&discount=25' },
  { title: 'Манускрипт Матрицы Судьбы', oldPrice: 55, newPrice: 30, path: '/destiny?tool=matrix&discount=25' },
  { title: 'Детский Астро-Путеводитель', oldPrice: 55, newPrice: 30, path: '/relationships?tab=kids&discount=25' },
];

function getTodayDeal() {
  const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
  const now = new Date();
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const seedStr = `${uid}_${dateKey}`;
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (Math.imul(31, h) + seedStr.charCodeAt(i)) | 0;
  }
  return DAILY_DEALS[Math.abs(h) % DAILY_DEALS.length];
}

export default function ClassicDashboardScreen() {
  const navigate = useNavigate();
  const saved = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
  const hasProfile = Boolean(saved?.date);

  const userName = saved?.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник';
  const userCity = saved?.city || 'Москва';
  const birthDate = saved?.date || '1993-04-23';
  const [zSlug, zIcon, zName] = getZodiacMeta(birthDate);
  const [eSlug, eIcon, eName] = getEasternTotem(birthDate);

  const [bio, setBio] = useState({ physical: 88, emotional: 64, intellectual: 92 });
  const [forecastHtml, setForecastHtml] = useState('');
  const [loadingForecast, setLoadingForecast] = useState(false);
  const [haircutStatus, setHaircutStatus] = useState({ label: 'Благоприятно →', color: '#34d399' });
  const [mercuryStatus, setMercuryStatus] = useState({ label: 'Директный →', color: '#34d399' });
  const [countdown, setCountdown] = useState(getTimeLeftToMidnight);
  const [adFree, setAdFree] = useState(false);
  const miniSigilRef = useRef(null);

  useEffect(() => {
    if (!miniSigilRef.current) return;
    render3DTalismanCanvas(miniSigilRef.current, {
      mode: 'express',
      metal: 'gold',
      finish: 'neon',
      name: userName,
      goal: 'luck',
      style: 'sigil',
      dayInfo: PLANETS_BY_DAY[new Date().getDay()],
    });
  }, [userName]);


  useEffect(() => {
    const t = setInterval(() => setCountdown(getTimeLeftToMidnight()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const clientTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const tzOffset = -now.getTimezoneOffset() / 60;

    fetch(`${API_BASE}/api/v1/lunar/beauty-week`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today, client_time: clientTime }),
    })
      .then((r) => r.json())
      .then((res) => {
        const ld = Number(res?.days?.[0]?.lunar_day);
        if (GOOD_BEAUTY_DAYS.has(ld)) setHaircutStatus({ label: 'Благоприятно →', color: '#34d399' });
        else if (BAD_BEAUTY_DAYS.has(ld)) setHaircutStatus({ label: 'Не рекомендуется →', color: '#f87171' });
        else if (ld) setHaircutStatus({ label: 'Нейтральный день →', color: '#fbbf24' });
      })
      .catch(() => {});

    fetch(`${API_BASE}/api/v1/astro/retro-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today }),
    })
      .then((r) => r.json())
      .then((res) => {
        const merc = (res?.planets || []).find((p) => p.key === 'Mercury');
        if (merc?.retro) setMercuryStatus({ label: 'Ретроградный →', color: '#f87171' });
        else setMercuryStatus({ label: 'Директный →', color: '#34d399' });
      })
      .catch(() => {});

    const uid = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
    if (uid) {
      fetch(`${API_BASE}/api/v1/user/get-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid }),
      })
        .then((r) => r.json())
        .then((d) => { if (d?.ad_free) setAdFree(true); })
        .catch(() => {});
    }

    if (!hasProfile) return;
    setLoadingForecast(true);
    Promise.all([
      fetch(`${API_BASE}/api/v1/astrology/biorhythms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthdate: birthDate, gender: saved.gender || 'woman', target_date: today, tz_offset: tzOffset }),
      }).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/api/v1/horoscope`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sign: zSlug, period: 'daily', gender: saved.gender || 'woman', date: today, client_time: clientTime, tz_offset: tzOffset }),
      }).then((r) => r.json()).catch(() => null),
    ]).then(([bioData, horoData]) => {
      if (bioData && typeof bioData.physical === 'number') {
        setBio({ physical: Math.round(bioData.physical), emotional: Math.round(bioData.emotional), intellectual: Math.round(bioData.intellectual) });
      }
      if (horoData?.data?.forecast) {
        const tmp = document.createElement('div');
        tmp.innerHTML = horoData.data.forecast;
        const blocks = Array.from(tmp.children).filter((el) => {
          const txt = el.textContent || '';
          return txt.includes('БЛАГОПРИЯТЕН') || txt.includes('НЕ СТОИТ');
        });
        setForecastHtml(blocks.map((el) => el.outerHTML).join(''));
      }
      setLoadingForecast(false);
    });
  }, [birthDate, hasProfile, zSlug]);
  const crystalGlass = {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
    backdropFilter: 'blur(5px)',
    WebkitBackdropFilter: 'blur(5px)',
    borderTop: '1px solid rgba(255, 255, 255, 0.52)',
    borderLeft: '1px solid rgba(255, 255, 255, 0.38)',
    borderRight: '1px solid rgba(255, 255, 255, 0.12)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '18px',
    padding: '14px',
    boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
  };

  const goldCrystal = {
    ...crystalGlass,
    background: 'linear-gradient(135deg, rgba(255, 224, 102, 0.13) 0%, rgba(168, 85, 247, 0.05) 100%)',
    borderTop: '1px solid rgba(255, 235, 150, 0.78)',
    borderLeft: '1px solid rgba(255, 235, 150, 0.52)',
    boxShadow: '0 20px 40px -8px rgba(226, 194, 117, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.55)',
  };

  
  return (
    <section style={{ padding: '14px', color: '#fff', paddingBottom: '96px' }}>
      {!hasProfile ? (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ ...goldCrystal, textAlign: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '30px', display: 'block', marginBottom: '6px' }}>🔮</span>
          <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '6px' }}>Персональный компас не настроен</strong>
          <p style={{ color: '#cbd5e1', fontSize: '12.5px', lineHeight: 1.45, margin: '0 0 12px' }}>
            Укажи дату, время и город рождения в Профиле, чтобы Хранитель Книги автоматически рассчитывал твои биоритмы и прогноз дня.
          </p>
          <button
            onClick={() => navigate('/profile')}
            style={{ width: '100%', padding: '11px', borderRadius: '12px', border: '1px solid #ffe066', background: 'linear-gradient(135deg, rgba(255,224,102,0.28), rgba(168,85,247,0.3))', color: '#fef08a', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}
          >
            ✨ Заполнить личные данные →
          </button>
        </motion.section>
      ) : (
        <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ ...crystalGlass, textAlign: 'center', marginBottom: '12px' }}>
          <strong style={{ fontSize: '17px', color: '#ffe066', display: 'block' }}>Приветствую, {userName}! 🔮</strong>
          <span style={{ fontSize: '12px', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', marginTop: '4px' }}>
            <ThemeIcon name={zSlug} size={15} /> {zName} • <ThemeIcon name={eSlug} size={15} /> {eName} • 📍 {userCity}
          </span>
        </motion.section>
      )}

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <section style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day?tab=west')} style={{ ...crystalGlass, textAlign: 'center', cursor: 'pointer' }}>
            <ThemeIcon name={zSlug} size={56} style={{ display: 'block', margin: '0 auto 4px' }} />
            <strong style={{ fontSize: '12.5px', color: '#fef08a', display: 'block' }}>{zName}</strong>
            <span style={{ fontSize: '11px', color: '#cbd5e1' }}>Прогноз суток →</span>
          </motion.section>

          <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day?tab=east')} style={{ ...crystalGlass, textAlign: 'center', cursor: 'pointer' }}>
            <ThemeIcon name={eSlug} size={56} style={{ display: 'block', margin: '0 auto 4px' }} />
            <strong style={{ fontSize: '12.5px', color: '#fef08a', display: 'block' }}>{eName}</strong>
            <span style={{ fontSize: '11px', color: '#cbd5e1' }}>Восточный цикл →</span>
          </motion.section>
        </section>

        <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/artifact-workshop')} style={{ ...goldCrystal, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
          <strong style={{ fontSize: '14px', color: '#fef08a', textAlign: 'center', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ThemeIcon name="amulet" size={18} /> Талисман Дня
          </strong>
          <canvas
            ref={miniSigilRef}
            style={{
              width: '86px',
              height: '152px',
              borderRadius: '12px',
              border: '1px solid rgba(255, 235, 150, 0.65)',
              boxShadow: '0 8px 20px rgba(0, 0, 0, 0.65)',
            }}
          />
          <strong style={{ fontSize: '12px', color: '#ffe066' }}>Создать обои →</strong>
        </motion.section>
      </section>
      {(() => {
        const isLightTheme = typeof document !== 'undefined' && document.body.classList.contains('theme-gold');
        const rings = [
          { key: 'phys', icon: 'fire', label: 'Физика', val: bio.physical, color: isLightTheme ? '#e11d48' : '#f43f5e' },
          { key: 'emot', icon: 'heart', label: 'Эмоции', val: bio.emotional, color: isLightTheme ? '#2563eb' : '#3b82f6' },
          { key: 'intl', icon: 'crystal', label: 'Интеллект', val: bio.intellectual, color: isLightTheme ? '#059669' : '#10b981' },
        ];
        const r = 34;
        const circumference = 2 * Math.PI * r;

        return (
          <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} style={{ ...crystalGlass, marginBottom: '12px', padding: '12px' }}>
            <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <strong style={{ fontSize: '13.5px', color: '#ffe066', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ThemeIcon name="compass" size={16} /> Биологическая Активность
              </strong>
              <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: isLightTheme ? 'rgba(245, 196, 81, 0.28)' : 'rgba(255,224,102,0.14)', border: isLightTheme ? '1px solid rgba(180,125,20,0.35)' : 'none', color: isLightTheme ? '#8a5d0b' : '#fef08a' }}>
                СЕГОДНЯ
              </span>
            </section>

            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '10px' }}>
              {rings.map((item) => {
                const safeVal = Math.max(4, Math.min(100, Number(item.val) || 0));
                const dashOffset = circumference * (1 - safeVal / 100);

                return (
                  <section
                    key={item.key}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      padding: '10px 4px 8px',
                      borderRadius: '16px',
                      background: isLightTheme
                        ? 'radial-gradient(circle at 50% 35%, #ffffff 0%, #f5ecfd 100%)'
                        : 'rgba(10, 8, 22, 0.45)',
                      border: isLightTheme
                        ? '1px solid rgba(180, 125, 20, 0.35)'
                        : `1px solid ${item.color}38`,
                      boxShadow: isLightTheme
                        ? '0 6px 14px rgba(88, 60, 125, 0.10), inset 0 1px 1px #ffffff'
                        : 'none',
                    }}
                  >
                    <section style={{ position: 'relative', width: '80px', height: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <svg viewBox="0 0 84 84" style={{ width: '80px', height: '80px', transform: 'rotate(-90deg)', overflow: 'visible' }}>
                        <defs>
                          <filter id={`ring-glow-${item.key}`} x="-25%" y="-25%" width="150%" height="150%">
                            <feGaussianBlur stdDeviation="2.2" result="blur" />
                            <feMerge>
                              <feMergeNode in="blur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>
                        {/* Внешний золотой ободок в светлой теме */}
                        {isLightTheme && (
                          <circle cx="42" cy="42" r={r + 5} fill="none" stroke="rgba(180, 125, 20, 0.25)" strokeWidth="1" />
                        )}
                        {/* Фоновая дорожка кольца */}
                        <circle
                          cx="42"
                          cy="42"
                          r={r}
                          fill={isLightTheme ? 'rgba(255, 253, 255, 0.85)' : 'none'}
                          stroke={isLightTheme ? 'rgba(124, 58, 237, 0.14)' : 'rgba(255, 255, 255, 0.1)'}
                          strokeWidth="6"
                        />
                        {/* Декоративный пунктирный ободок внутри */}
                        <circle
                          cx="42"
                          cy="42"
                          r={r - 6}
                          fill="none"
                          stroke={isLightTheme ? 'rgba(180, 125, 20, 0.38)' : 'rgba(255, 255, 255, 0.12)'}
                          strokeWidth="1"
                          strokeDasharray="2 3"
                        />
                        {/* Светящаяся дуга прогресса */}
                        <circle
                          cx="42"
                          cy="42"
                          r={r}
                          fill="none"
                          stroke={item.color}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashOffset}
                          filter={isLightTheme ? undefined : `url(#ring-glow-${item.key})`}
                        />
                      </svg>

                      {/* Центр кольца: 3D-иконка + цифра */}
                      <section style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                        <ThemeIcon name={item.icon} size={21} />
                        <strong style={{ fontSize: '13.5px', color: item.color, lineHeight: 1.1, marginTop: '2px', fontWeight: 800 }}>{item.val}%</strong>
                      </section>
                    </section>

                    <span style={{ fontSize: '11.5px', fontWeight: 700, color: isLightTheme ? '#3b2a52' : '#e2e8f0', marginTop: '5px' }}>
                      {item.label}
                    </span>
                  </section>
                );
              })}
            </section>

            <button
              onClick={() => navigate('/my-day?tab=bio')}
              style={{ width: '100%', padding: '9px', borderRadius: '12px', borderTop: '1px solid rgba(255,235,150,0.6)', borderLeft: '1px solid rgba(255,235,150,0.4)', borderRight: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,224,102,0.12)', color: '#fef08a', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' }}
            >
              Посмотреть подробнее →
            </button>
          </motion.section>
        );
      })()}


      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
        <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day?tab=lunar')} style={{ ...crystalGlass, cursor: 'pointer', padding: '12px' }}>
          <strong style={{ fontSize: '13px', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <ThemeIcon name="scissors" size={16} /> Стрижка сегодня
          </strong>
          <strong style={{ fontSize: '12px', color: haircutStatus.color }}>{haircutStatus.label}</strong>
        </motion.section>

        <motion.section whileTap={{ scale: 0.96 }} onClick={() => navigate('/my-day?tab=retro')} style={{ ...crystalGlass, cursor: 'pointer', padding: '12px' }}>
          <strong style={{ fontSize: '13px', color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <ThemeIcon name="mercury" size={16} /> Статус Меркурия
          </strong>
          <strong style={{ fontSize: '12px', color: mercuryStatus.color }}>{mercuryStatus.label}</strong>
        </motion.section>
      </section>

      {(() => {
        const deal = getTodayDeal();
        return (
          <motion.section whileTap={{ scale: 0.98 }} onClick={() => navigate(deal.path)} style={{ ...goldCrystal, marginBottom: '12px', cursor: 'pointer' }}>
            <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <strong style={{ fontSize: '12px', color: '#ffe066', letterSpacing: '0.5px' }}><ThemeIcon name="gift" size={15} /> БЛАГОСЛОВЕНИЕ ЗВЁЗД ДНЯ</strong>
              <span style={{ fontSize: '11.5px', color: '#fef08a', fontWeight: 700, padding: '2px 8px', borderRadius: '8px', background: 'rgba(0,0,0,0.35)' }}>
                ⏳ {countdown}
              </span>
            </section>
            <p style={{ margin: '0 0 8px', fontSize: '12.5px', color: '#f3e8ff', lineHeight: 1.45 }}>
              Сегодня звёзды дарят скидку <strong style={{ color: '#ffe066' }}>-{deal.oldPrice - deal.newPrice} 💎</strong> на «{deal.title}» (<span style={{ textDecoration: 'line-through', opacity: 0.65 }}>{deal.oldPrice} 💎</span> <strong style={{ color: '#34d399' }}>{deal.newPrice} 💎</strong>)
            </p>
            <strong style={{ fontSize: '12.5px', color: '#ffe066', display: 'block', textAlign: 'center' }}>
              ✨ Перейти к свитку со скидкой →
            </strong>
          </motion.section>
        );
      })()}

      {hasProfile && forecastHtml && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '12px', fontSize: '13.5px', lineHeight: 1.55 }}
          dangerouslySetInnerHTML={{ __html: forecastHtml }}
        />
      )}

      {!adFree && (
        <section
          id="myday-bottom-ad-slot"
          ref={(el) => {
            if (!el || el.dataset.adsMounted === '1') return;
            el.dataset.adsMounted = '1';
            initAdsgramScript();
            el.innerHTML = '<adsgram-task data-block-id="task-61930" style="display:block;width:100%;"></adsgram-task>';
            const taskEl = el.querySelector('adsgram-task');
            if (taskEl) {
              taskEl.addEventListener('onError', () => {
                el.style.display = 'none';
              });
            }
          }}
          style={{ width: '100%', minHeight: '60px', borderRadius: '16px', overflow: 'hidden' }}
        />
      )}
    </section>
  );
}
