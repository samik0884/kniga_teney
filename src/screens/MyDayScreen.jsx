import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import { showRewardedAd } from '../utils/adsgram';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import BeautyGuideSection from '../components/BeautyGuideSection';
import RetroTrafficSection from '../components/RetroTrafficSection';
import ManuscriptModal from '../components/ManuscriptModal';
import { calculateNumerology } from '../utils/numerology';
import ThemeIcon from '../components/ThemeIcon';
import MagicSelect from '../components/MagicSelect';



const ZODIACS = [
  ['aries', '♈', 'Овен'], ['taurus', '♉', 'Телец'], ['gemini', '♊', 'Близнецы'],
  ['cancer', '♋', 'Рак'], ['leo', '♌', 'Лев'], ['virgo', '♍', 'Дева'],
  ['libra', '♎', 'Весы'], ['scorpio', '♏', 'Скорпион'], ['sagittarius', '♐', 'Стрелец'],
  ['capricorn', '♑', 'Козерог'], ['aquarius', '♒', 'Водолей'], ['pisces', '♓', 'Рыбы'],
];

const TOTEMS = [
  ['крыса', 'rat', '🐀', 'Крыса'],
  ['бык', 'ox', '🐂', 'Бык'],
  ['тигр', 'tiger', '🐅', 'Тигр'],
  ['кролик', 'rabbit', '🐇', 'Кролик'],
  ['дракон', 'dragon', '🐉', 'Дракон'],
  ['змея', 'snake', '🐍', 'Змея'],
  ['лошадь', 'horse', '🐎', 'Лошадь'],
  ['коза', 'goat', '🐐', 'Коза'],
  ['обезьяна', 'monkey', '🐒', 'Обезьяна'],
  ['петух', 'rooster', '🐓', 'Петух'],
  ['собака', 'dog', '🐕', 'Собака'],
  ['свинья', 'pig', '🐖', 'Кабан'],
];


const TABS = [
  { id: 'west', icon: <ThemeIcon name="aries" size={18} />, title: 'Западный гороскоп', sub: 'Прогноз по знаку Зодиака' },
  { id: 'east', icon: <ThemeIcon name="dragon" size={18} />, title: 'Восточный гороскоп', sub: 'Оракул Ба Цзы и Тун Шу' },
  { id: 'lunar', icon: <ThemeIcon name="moon" size={18} />, title: 'Луна и Стрижки', sub: 'Лунный день и Бьюти-гид' },
  { id: 'bio', icon: <ThemeIcon name="fire" size={18} />, title: 'Биоритмы и Энергия', sub: 'Тонус тела и разума' },
  { id: 'hours', icon: <ThemeIcon name="compass" size={18} />, title: 'Астро-часы суток', sub: 'Планетарный управитель' },
  { id: 'advice', icon: <ThemeIcon name="star" size={18} />, title: 'Совет дня (3 ключа)', sub: 'Луна, Число и Солнце' },
  { id: 'retro', icon: <ThemeIcon name="saturn" size={18} />, title: 'Ретро-светофор', sub: 'Петли планет и дела' },
  { id: 'love', icon: <ThemeIcon name="heart" size={18} />, title: 'Энергия отношений', sub: 'Компас близости на сегодня' },
  { id: 'numerology', icon: <ThemeIcon name="crystal" size={18} />, title: 'Нумерология', sub: 'Путь судьбы, код имени и союз' },
];

const BREATH_PHASES = ['Вдох (4с)', 'Задержка (4с)', 'Выдох (4с)', 'Пауза (4с)'];

function detectTotem(dateStr) {
  const y = Number((dateStr || '1993-04-23').split('-')[0]) || 1993;
  const order = ['обезьяна', 'петух', 'собака', 'свинья', 'крыса', 'бык', 'тигр', 'кролик', 'дракон', 'змея', 'лошадь', 'коза'];
  return order[y % 12];
}

function getYearElement(y) {
  const map = ['Металл', 'Металл', 'Вода', 'Вода', 'Дерево', 'Дерево', 'Огонь', 'Огонь', 'Земля', 'Земля'];
  return map[Number(y) % 10] || 'Земля';
}

function getYearsForTotem(totemSlug) {
  const idx = TOTEMS.findIndex((t) => t[0] === totemSlug);
  const years = [];
  for (let y = 1948; y <= 2026; y++) {
    if ((y - 4) % 12 === idx) years.push(y);
  }
  return years.reverse();
}

function LoveResonanceSvg({ data }) {
  const cx = 130, cy = 130;
  const pt = (deg, r) => {
    const rad = ((180 - Number(deg || 0)) * Math.PI) / 180;
    return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
  };
  const [vx, vy] = pt(data?.venus_deg, 88);
  const [mx, my] = pt(data?.mars_deg, 88);
  const [lx, ly] = pt(data?.moon_deg, 64);
  const signs = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

  return (
    <svg viewBox="0 0 260 260" style={{ width: '100%', maxWidth: '245px', display: 'block', margin: '0 auto 10px' }}>
      <defs>
        <radialGradient id="loveCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r="118" fill="url(#loveCore)" stroke="rgba(226,194,117,0.35)" strokeWidth="1.5" />
      <circle cx={cx} cy={cy} r="88" fill="none" stroke="rgba(244,114,182,0.3)" strokeWidth="1" strokeDasharray="3 3" />
      <circle cx={cx} cy={cy} r="64" fill="none" stroke="rgba(167,139,250,0.28)" strokeWidth="1" />
      {signs.map((s, i) => {
        const [sx, sy] = pt(i * 30 + 15, 104);
        return <text key={i} x={sx} y={sy} fill="rgba(254,240,138,0.65)" fontSize="11" textAnchor="middle" dominantBaseline="central">{s}</text>;
      })}
      <line x1={vx} y1={vy} x2={mx} y2={my} stroke="#34d399" strokeWidth="2" strokeDasharray="4 3" />
      <line x1={vx} y1={vy} x2={lx} y2={ly} stroke="rgba(244,114,182,0.55)" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r="32" fill="#130f24" stroke="#ffe066" strokeWidth="1.5" />
      <text x={cx} y={cy - 4} fill="#ffe066" fontSize="13" fontWeight="700" textAnchor="middle">{Math.round(data?.vm_angle || 0)}°</text>
      <text x={cx} y={cy + 11} fill="#cbd5e1" fontSize="8.5" textAnchor="middle">Венера • Марс</text>
      <circle cx={vx} cy={vy} r="13" fill="#2e1035" stroke="#f472b6" strokeWidth="2" />
      <text x={vx} y={vy} fill="#fbcfe8" fontSize="12" fontWeight="700" textAnchor="middle" dominantBaseline="central">♀</text>
      <circle cx={mx} cy={my} r="13" fill="#3b0d18" stroke="#f87171" strokeWidth="2" />
      <text x={mx} y={my} fill="#fecaca" fontSize="12" fontWeight="700" textAnchor="middle" dominantBaseline="central">♂</text>
      <circle cx={lx} cy={ly} r="11" fill="#1e1b4b" stroke="#c084fc" strokeWidth="1.8" />
      <text x={lx} y={ly} fill="#e9d5ff" fontSize="11" fontWeight="700" textAnchor="middle" dominantBaseline="central">☽</text>
    </svg>
  );
}

export default function MyDayScreen({ isClassic = false }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (!tabParam) return;
    setActiveTab(tabParam);
    setModalScroll(null);
    setSetupModal(null);
    if (tabParam === 'west') {
      const m = Number((person.date || '1993-04-23').split('-')[1]);
      const d = Number((person.date || '1993-04-23').split('-')[2]);
      const slug = (m === 3 && d >= 21) || (m === 4 && d <= 19) ? 'aries' : (m === 4 && d >= 20) || (m === 5 && d <= 20) ? 'taurus' : (m === 5 && d >= 21) || (m === 6 && d <= 20) ? 'gemini' : (m === 6 && d >= 21) || (m === 7 && d <= 22) ? 'cancer' : (m === 7 && d >= 23) || (m === 8 && d <= 22) ? 'leo' : (m === 8 && d >= 23) || (m === 9 && d <= 22) ? 'virgo' : (m === 9 && d >= 23) || (m === 10 && d <= 22) ? 'libra' : (m === 10 && d >= 23) || (m === 11 && d <= 21) ? 'scorpio' : (m === 11 && d >= 22) || (m === 12 && d <= 21) ? 'sagittarius' : (m === 12 && d >= 22) || (m === 1 && d <= 19) ? 'capricorn' : (m === 1 && d >= 20) || (m === 2 && d <= 18) ? 'aquarius' : 'pisces';
      openZodiacCard(slug);
    } else if (tabParam === 'east') {
      openTotemCard(detectTotem(person.date));
    

    } else if (tabParam === 'retro') {
      setStep('result');
    } else if (tabParam === 'bio' || tabParam === 'lunar') {
      runToolCalculation(tabParam);
    }
    setSearchParams({}, { replace: true });
  }, [searchParams]);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const todayIso = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState(null);
  const [step, setStep] = useState('form');
  const [adviceMode, setAdviceMode] = useState('luna');
  const [loading, setLoading] = useState(false);

  const [adSec, setAdSec] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [modalScroll, setModalScroll] = useState(null);
  const [setupModal, setSetupModal] = useState(null);
  const [brokenIcons, setBrokenIcons] = useState({});

  const [targetDate, setTargetDate] = useState(todayIso);
  const [targetTime, setTargetTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [person, setPerson] = useState({
    date: saved.date || '1993-04-23',
    time: saved.time || '12:00',
    gender: saved.gender || 'woman',
    city: saved.city || '',
    lat: saved.lat || 55.7558,
    lon: saved.lon || 37.6173,
  });

  const [sign, setSign] = useState('aries');
  const [totem, setTotem] = useState('дракон');
  const [birthYear, setBirthYear] = useState(1988);
  const [selectedPresetIdx, setSelectedPresetIdx] = useState('manual');

  const [moonHtml, setMoonHtml] = useState('');
  const [moonIcon, setMoonIcon] = useState('moon');
  const [moonSymbolTitle, setMoonSymbolTitle] = useState('');
  const [moonReport, setMoonReport] = useState(null);

  const buildLunarModalPayload = (dateStr, rep, fallbackHtml) => {
    const ic = rep?.lunar_icon || 'moon';
    const titleNode = (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
        <ThemeIcon name={ic} size={38} />
        <span>Лунный день на {dateStr}</span>
      </span>
    );
    if (!rep?.description) return { title: titleNode, html: fallbackHtml };
    return {
      title: titleNode,
      footer: (
        <section style={{ marginTop: '-10px' }}>
          <strong style={{ display: 'block', marginBottom: '12px', fontSize: '15px' }}>
            Лунный календарь на {dateStr}:
          </strong>
          <section style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ThemeIcon name="calendar" size={18} />
              <span><strong>День:</strong> {rep.lunar_day}-й лунный день («{rep.lunar_symbol}»)</span>
            </p>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ThemeIcon name={rep.moon_sign_slug || 'moon'} size={18} />
              <span><strong>Положение:</strong> {rep.position_str}</span>
            </p>
            <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ThemeIcon name="moon" size={18} />
              <span><strong>Освещённость:</strong> {rep.illumination}</span>
            </p>
          </section>
          <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
            <span style={{ marginTop: '2px', flexShrink: 0 }}><ThemeIcon name="fire" size={18} /></span>
            <span><strong>Энергетика дня:</strong> {rep.description}</span>
          </p>
        </section>
      ),
    };
  };


  const [bioData, setBioData] = useState(null);
  const [hoursData, setHoursData] = useState(null);
  const [adviceData, setAdviceData] = useState(null);
  const [loveData, setLoveData] = useState(null);
  const [loveModeB, setLoveModeB] = useState('manual');
  const [partnerB, setPartnerB] = useState({ date: '', time: '12:00', city: '', lat: 55.7558, lon: 37.6173 });
  const [numName, setNumName] = useState(saved.name || window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name || 'Путник');
  const [numPartnerDate, setNumPartnerDate] = useState('');
  const [numResult, setNumResult] = useState(null);



  

  const tzOffset = -new Date().getTimezoneOffset() / 60;
  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);

  const getAllProfiles = () => {
    const list = [];
    if (saved?.date) list.push({ label: saved.name || 'Мой профиль', ...saved });
    try {
      const rawCircle = localStorage.getItem('g_circle') || localStorage.getItem('grimoire_circle_profiles') || '[]';
      const circle = JSON.parse(rawCircle);
      if (Array.isArray(circle)) circle.forEach((p, idx) => { if (p?.date) list.push({ label: p.name || `Близкий #${idx + 1}`, ...p }); });
    } catch {}
    return list;
  };

  
  const unlockWithAd = async (key, afterFn) => {
    if (unlocked[key]) { if (afterFn) afterFn(); return; }
    await showRewardedAd({
      userId: getUserId(),
      adFree: false,
      onProgress: (s) => setAdSec(s),
      onComplete: () => { setUnlocked((prev) => ({ ...prev, [key]: true })); if (afterFn) afterFn(); },
    });
  };
  const openZodiacCard = (slug) => {
    setSign(slug);
    setTargetDate(todayIso);
    setSetupModal('west');
  };

  const openTotemCard = (slug) => {
    setTotem(slug);
    setTargetDate(todayIso);
    const matching = getAllProfiles().filter((p) => detectTotem(p.date) === slug);
    if (matching.length > 0) {
      const first = matching[0];
      setSelectedPresetIdx('0');
      setBirthYear(Number(first.date.split('-')[0]) || getYearsForTotem(slug)[0]);
      setPerson((prev) => ({ ...prev, gender: first.gender || prev.gender }));
    } else {
      setSelectedPresetIdx('manual');
      setBirthYear(getYearsForTotem(slug)[0] || 1988);
    }
    setSetupModal('east');
  };

  const runHoroscopeModal = async (mode) => {
    setLoading(true);
    const lat = Number(person.lat) || 55.7558;
    const lon = Number(person.lon) || 37.6173;
    try {
      if (mode === 'west') {
        const res = await fetch(`${API_BASE}/api/v1/horoscope`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sign, period: 'daily', gender: person.gender, date: targetDate, client_time: targetTime, tz_offset: tzOffset, lat, lon, style: localStorage.getItem('oracle_style') || 'practical' }),

        }).then((r) => r.json());
        const zObj = ZODIACS.find((z) => z[0] === sign);
        const curTheme = localStorage.getItem('app_theme') || 'neon';
        const iconDir = curTheme === 'dark-gold' ? 'pure-gold' : curTheme;
        let cleanForecast = res?.data?.forecast || 'Прогноз сонастраивается...';
        ZODIACS.forEach(([zSlug, zEmoji]) => {
          cleanForecast = cleanForecast.replaceAll(
            zEmoji,
            `<img src="/icons/${iconDir}/${zSlug}.png" alt="" style="width:30px;height:30px;vertical-align:middle;display:inline-block;" />`
          );
        });
        cleanForecast = cleanForecast
          .replaceAll('🟢', '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#10b981;box-shadow:0 0 6px #10b981;margin-right:6px;vertical-align:middle;"></span>')
          .replaceAll('🔴', '<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#ef4444;box-shadow:0 0 6px #ef4444;margin-right:6px;vertical-align:middle;"></span>');
        setSetupModal(null);
        setModalScroll({
          title: (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ThemeIcon name={sign} size={22} />
              <span>Гороскоп: {zObj?.[2] || ''}</span>
            </span>
          ),
          html: cleanForecast,
        });
      } else {
        const res = await fetch(`${API_BASE}/api/v1/horoscope/eastern_daily`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_birth_year: Number(birthYear), gender: person.gender, target_date: targetDate, style: localStorage.getItem('oracle_style') || 'practical' }),
        }).then((r) => r.json());
        const tObj = TOTEMS.find((t) => t[0] === totem);
        const curTheme = localStorage.getItem('app_theme') || 'neon';
        const iconDir = curTheme === 'dark-gold' ? 'pure-gold' : curTheme;
        const imgTag = (ic, sz = 20) =>
          `<img src="/icons/${iconDir}/${ic}.png" alt="" style="width:${sz}px;height:${sz}px;vertical-align:middle;display:inline-block;" />`;
        let cleanEastHtml = res?.html || 'Свиток сонастраивается...';
        TOTEMS.forEach(([, imgSlug, tEmoji]) => {
          cleanEastHtml = cleanEastHtml.replaceAll(tEmoji, imgTag(imgSlug, 22));
        });
        cleanEastHtml = cleanEastHtml
          .replaceAll('✨', imgTag('star', 24))
          .replaceAll('🔮', imgTag('ball', 19))
          .replaceAll('🧧', imgTag('fire', 19))
          .replaceAll('👑', imgTag('crown', 18))
          .replaceAll('❤️', imgTag('heart', 16))
          .replaceAll('♥', imgTag('heart', 16))
          .replaceAll(')):', '):');
        setSetupModal(null);
        setModalScroll({
          title: (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <ThemeIcon name={tObj?.[1] || 'dragon'} size={22} />
              <span>Восточный Манускрипт Суток</span>
            </span>
          ),
          html: cleanEastHtml,
        });
      }


      
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const runToolCalculation = async (tabId) => {
    setLoading(true);
    setStep('result');
    const lat = Number(person.lat) || 55.7558;
    const lon = Number(person.lon) || 37.6173;
    try {
      if (tabId === 'lunar') {
        const moon = await fetch(`${API_BASE}/api/v1/moon-calendar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: targetDate }) }).then((r) => r.json());
        const mHtml = moon?.data || 'Лунный календарь недоступен.';
        setMoonHtml(mHtml);
        setMoonIcon(moon?.lunar_icon || 'moon');
        setMoonSymbolTitle(moon?.lunar_symbol || '');
        setMoonReport(moon);
        setModalScroll(buildLunarModalPayload(targetDate, moon, mHtml));
      }
 else if (tabId === 'bio') {
        const res = await fetch(`${API_BASE}/api/v1/astrology/biorhythms`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ birthdate: person.date, gender: person.gender, target_date: targetDate, tz_offset: tzOffset, style: localStorage.getItem('oracle_style') || 'practical' }) }).then((r) => r.json());
        setBioData(res);
        
      } else if (tabId === 'hours') {
        const res = await fetch(`${API_BASE}/api/v1/astrology/hours`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date: targetDate, time: targetTime, lat, lon, style: localStorage.getItem('oracle_style') || 'practical' }) }).then((r) => r.json());

        const planetToIcon = (pName = '') => {
          const low = String(pName).toLowerCase();
          if (low.includes('солн')) return 'sun';
          if (low.includes('лун')) return 'moon';
          if (low.includes('меркур')) return 'mercury';
          if (low.includes('венер')) return 'venus';
          if (low.includes('марс')) return 'mars';
          if (low.includes('юпитер')) return 'jupiter';
          if (low.includes('сатурн')) return 'saturn';
          return 'compass';
        };
        const curIc = planetToIcon(res?.current_hour_planet);
        const nextIc = planetToIcon(res?.next_hour);
        const curTheme = localStorage.getItem('app_theme') || 'neon';
        const iconDir = curTheme === 'dark-gold' ? 'pure-gold' : curTheme;
        const imgTag = (ic, sz = 18) =>
          `<img src="/icons/${iconDir}/${ic}.png" alt="" style="width:${sz}px;height:${sz}px;vertical-align:middle;display:inline-block;" />`;
        const cleanInfluence = String(res?.influence || '')
          .replaceAll('✨', imgTag('star', 18))
          .replaceAll('⚠️', imgTag('fire', 17));
        const enrichedHours = { ...res, curIc, nextIc, cleanInfluence };
        setHoursData(enrichedHours);
        if (res?.current_hour_planet) {
          setModalScroll({
            title: (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <ThemeIcon name={curIc} size={22} />
                <span>Планетарный час: {res.current_hour_planet}</span>
              </span>
            ),
            html: `<p>${cleanInfluence}</p><p><strong>Следующий час:</strong> ${imgTag(nextIc, 18)} ${res.next_hour || ''}</p>`,
          });
        }
      } else if (tabId === 'advice') {
      
        const res = await fetch(`${API_BASE}/api/v1/astrology/daily-advice`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: adviceMode, gender: person.gender, zodiac: sign, birthdate: person.date, birthtime: person.time, lat, lon, style: localStorage.getItem('oracle_style') || 'practical' }) }).then((r) => r.json());
        setAdviceData(res);
        setModalScroll({ title: `✨ ${res?.title_addon || 'Совет Дня'}`, html: res?.data || 'Послание оракула формируется...' });
      } else if (tabId === 'numerology') {
        const res = calculateNumerology({
          name: numName,
          birthDate: person.date,
          partnerDate: numPartnerDate,
          targetDate,
        });
        setNumResult(res);       
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };
   const loadLoveEnergy = async (dateOverride = targetDate) => {
    setLoading(true);
    setStep('result');
    try {
      const res = await fetch(`${API_BASE}/api/v1/astrology/love-energy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          birthdate: person.date,
          birthtime: person.time,
          gender: person.gender,
          partner_date: loveModeB === 'solo' ? '' : partnerB.date,
          partner_time: partnerB.time || '12:00',
          target_date: dateOverride,
          lat: Number(person.lat) || 55.7558,
          lon: Number(person.lon) || 37.6173,
          style: localStorage.getItem('oracle_style') || 'practical',        }),
      }).then((r) => r.json());
      if (res?.status === 'ok') setLoveData(res);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const openTool = (id) => {
    setActiveTab(id);
    setModalScroll(null);
    setSetupModal(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStep(id === 'retro' ? 'result' : 'form');
  };

  

  const crystalGlass = {
    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
    backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)',
    borderTop: '1px solid rgba(255, 255, 255, 0.52)', borderLeft: '1px solid rgba(255, 255, 255, 0.38)',
    borderRight: '1px solid rgba(255, 255, 255, 0.12)', borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
    borderRadius: '18px', padding: '15px',
    boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
  };

  const field = { background: 'rgba(13, 10, 22, 0.85)', border: '1px solid rgba(226, 194, 117, 0.32)', borderRadius: '12px', padding: '10px 12px', color: '#fff', fontSize: '13.5px', width: '100%', boxSizing: 'border-box' };
  const goldBtn = { width: '100%', padding: '12px', borderRadius: '12px', borderTop: '1px solid rgba(255, 235, 150, 0.75)', borderLeft: '1px solid rgba(255, 235, 150, 0.5)', borderRight: '1px solid rgba(255, 255, 255, 0.1)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', background: 'linear-gradient(135deg, rgba(255,224,102,0.28), rgba(168,85,247,0.34))', color: '#fef08a', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };
  const tileCard = { aspectRatio: '1 / 1', borderRadius: '18px', background: 'linear-gradient(155deg, rgba(46, 32, 74, 0.72), rgba(18, 13, 32, 0.88))', border: '1px solid rgba(167, 139, 250, 0.22)', boxShadow: '0 8px 20px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '4px', padding: '6px', cursor: 'pointer' };

  const currentMeta = TABS.find((t) => t.id === activeTab);
  
  const matchingTotemProfiles = getAllProfiles().filter((p) => detectTotem(p.date) === totem);

  return (
    <section style={{ minHeight: '100vh', padding: '14px 14px 96px', color: '#f3e8ff' }}>
      {adSec > 0 && <section style={{ ...crystalGlass, position: 'fixed', top: '54px', left: '14px', right: '14px', zIndex: 99, textAlign: 'center', borderColor: '#ffe066', color: '#fef08a', fontWeight: 700 }}>📺 Трансляция эфира: осталось {adSec} сек...</section>}

      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {!isClassic ? <button onClick={() => navigate('/')} style={{ ...crystalGlass, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>← Назад</button> : <span style={{ width: '50px' }} />}
            <strong style={{ fontSize: '18px', color: '#ffe066', display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="sun" size={20} /> На каждый день</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {TABS.map((t) => (
              <motion.section key={t.id} whileTap={{ scale: 0.96 }} onClick={() => openTool(t.id)} style={{ ...crystalGlass, cursor: 'pointer' }}>
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>{t.icon} {t.title}</strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>
      ) : (
        <section>
          <button onClick={() => { setActiveTab(null); setModalScroll(null); setSetupModal(null); }} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>← Все инструменты раздела</button>

          {activeTab === 'west' && (
            <section>
              <section style={{ ...crystalGlass, marginBottom: '12px', borderLeft: '3px solid #ffe066', padding: '12px 14px', fontSize: '13px', color: '#e2e8f0' }}>
                <strong style={{ color: '#ffe066', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="star" size={16} /> Западный Гороскоп</strong> — Выбери свой знак зодиака для просмотра актуального прогноза на сегодня
              </section>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {ZODIACS.map(([slug, ic, nm]) => (
                  <motion.button key={slug} type="button" whileTap={{ scale: 0.93 }} onClick={() => openZodiacCard(slug)} style={tileCard}>
                    <ThemeIcon name={slug} size={58} />
                    <span style={{ fontSize: '12px', color: '#f3e8ff', fontWeight: 600, marginTop: '2px' }}>{nm}</span>
                  </motion.button>
                ))}
              </section>
            </section>
          )}

          {activeTab === 'east' && (
            <section>
              <section style={{ ...crystalGlass, marginBottom: '12px', borderLeft: '3px solid #ffe066', padding: '12px 14px', fontSize: '13px', color: '#e2e8f0' }}>
                <strong style={{ color: '#ffe066', display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name="dragon" size={16} /> Восточный Оракул Суток</strong> — Нажми на тотем своего года рождения для расчёта по системе Ба Цзы и Тун Шу
              </section>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {TOTEMS.map(([slug, imgSlug, ic, nm]) => (
                  <motion.button key={slug} type="button" whileTap={{ scale: 0.93 }} onClick={() => openTotemCard(slug)} style={tileCard}>
                    <ThemeIcon name={imgSlug} size={58} />
                    <span style={{ fontSize: '12px', color: '#f3e8ff', fontWeight: 600, marginTop: '2px' }}>{nm}</span>
                  </motion.button>
                ))}
              </section>
            </section>
          )}
          {!['west', 'east'].includes(activeTab) && (step === 'form' ? (
            activeTab === 'numerology' ? (
              <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
                <strong style={{ fontSize: '16px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}><ThemeIcon name="square_magic" size={19} /> Код Судьбы, Имени и Союза</strong>
                {getAllProfiles().length > 0 && (
                  <section style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
                    {getAllProfiles().map((pr, idx) => (
                      <button key={idx} type="button" onClick={() => { setNumName(pr.label); setPerson((p) => ({ ...p, date: pr.date })); }} style={{ padding: '5px 10px', borderRadius: '99px', border: '1px solid rgba(255,224,102,0.45)', background: 'rgba(255,224,102,0.12)', color: '#fef08a', fontSize: '11.5px', cursor: 'pointer' }}>
                        ✨ {pr.label}
                      </button>
                    ))}
                  </section>
                )}
                <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <input type="text" value={numName} onChange={(e) => setNumName(e.target.value)} placeholder="Ваше имя" style={field} />
                  <input type="date" value={person.date} onChange={(e) => setPerson({ ...person, date: e.target.value })} style={field} />
                </section>
                <span style={{ display: 'block', fontSize: '11.5px', color: '#f9a8d4', marginBottom: '4px' }}>💞 Дата близкого (опционально, для Числа Союза):</span>
                {getAllProfiles().length > 1 && (
                  <section style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '6px' }}>
                    {getAllProfiles().slice(1).map((pr, idx) => (
                      <button key={idx} type="button" onClick={() => setNumPartnerDate(pr.date)} style={{ padding: '4px 9px', borderRadius: '99px', border: '1px solid rgba(244,114,182,0.45)', background: 'rgba(244,114,182,0.12)', color: '#fbcfe8', fontSize: '11px', cursor: 'pointer' }}>
                        💞 {pr.label}
                      </button>
                    ))}
                  </section>
                )}
                <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px', marginBottom: '12px' }}>
                  <input type="date" value={numPartnerDate} onChange={(e) => setNumPartnerDate(e.target.value)} style={field} />
                  {numPartnerDate && <button type="button" onClick={() => setNumPartnerDate('')} style={{ ...field, width: 'auto', padding: '0 12px', color: '#fca5a5', cursor: 'pointer' }}>✕</button>}
                </section>
                <button type="button" onClick={() => runToolCalculation('numerology')} style={goldBtn}>🔢 Рассчитать Числа Судьбы</button>
              </section>
            ) : activeTab === 'love' ? (

              <section style={{ position: 'relative', zIndex: 20 }}>
                <section style={{ ...crystalGlass, marginBottom: '12px', position: 'relative', zIndex: 30 }}>
                  <strong style={{ fontSize: '15px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>☉ Партнёр А</strong>
                  <span style={{ display: 'block', fontSize: '12px', color: '#a78bfa', marginBottom: '4px' }}>✨ Подставить для Партнёра А:</span>
                  {/* Партнёр А */}
                  <div style={{ marginBottom: '10px' }}>
                    <MagicSelect
                      value=""
                      onChange={(val) => {
                        const pr = getAllProfiles()[Number(val)];
                        if (pr) setPerson((p) => ({ ...p, date: pr.date, time: pr.time || '12:00', city: pr.city || '', lat: pr.lat || 55.7558, lon: pr.lon || 37.6173 }));
                      }}
                      options={[
                        { value: '', label: 'Ввести данные вручную', icon: 'scroll' },
                        ...getAllProfiles().map((pr, i) => ({ value: String(i), label: `${pr.label} (${pr.date})`, icon: 'crown' })),
                      ]}
                    />
                  </div>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: '8px', marginBottom: '8px' }}>
                    <section><span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Дата рождения:</span><input type="date" value={person.date} onChange={(e) => setPerson({ ...person, date: e.target.value })} style={field} /></section>
                    <section><span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Время:</span><input type="time" value={person.time} onChange={(e) => setPerson({ ...person, time: e.target.value })} style={field} /></section>
                  </section>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Город рождения А:</span>
                  <CityAutocompleteInput value={person.city} placeholder="Начните вводить город..." onChange={(val) => setPerson({ ...person, city: val })} onSelectCity={({ city, lat, lon }) => setPerson({ ...person, city, lat, lon })} />
                </section>

                <section style={{ ...crystalGlass, marginBottom: '12px', position: 'relative', zIndex: 20 }}>
                  <strong style={{ fontSize: '15px', color: '#f472b6', display: 'block', marginBottom: '10px' }}>🔮 Партнёр Б</strong>
                  <span style={{ display: 'block', fontSize: '12px', color: '#a78bfa', marginBottom: '4px' }}>✨ Подставить для Партнёра Б:</span>
                  {/* Партнёр Б */}
                  <div style={{ marginBottom: '10px' }}>
                    <MagicSelect
                      value={loveModeB}
                      onChange={(val) => {
                        setLoveModeB(val);
                        if (val !== 'manual' && val !== 'solo') {
                          const pr = getAllProfiles()[Number(val)];
                          if (pr) setPartnerB({ date: pr.date, time: pr.time || '12:00', city: pr.city || '', lat: pr.lat || 55.7558, lon: pr.lon || 37.6173 });
                        }
                      }}
                      options={[
                        { value: 'manual', label: 'Ввести данные вручную', icon: 'scroll' },
                        { value: 'solo', label: 'Без второго партнёра (личный фон)', icon: 'moon' },
                        ...getAllProfiles().map((pr, i) => ({ value: String(i), label: `${pr.label} (${pr.date})`, icon: 'swan' })),
                      ]}
                    />
                  </div>
                        {loveModeB !== 'solo' && (
                    <section>
                      <section style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: '8px', marginBottom: '8px' }}>
                        <section><span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Дата рождения:</span><input type="date" value={partnerB.date} onChange={(e) => setPartnerB({ ...partnerB, date: e.target.value })} style={field} /></section>
                        <section><span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Время:</span><input type="time" value={partnerB.time} onChange={(e) => setPartnerB({ ...partnerB, time: e.target.value })} style={field} /></section>
                      </section>
                      <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '3px' }}>Город рождения Б:</span>
                      <CityAutocompleteInput value={partnerB.city} placeholder="Начните вводить город..." onChange={(val) => setPartnerB({ ...partnerB, city: val })} onSelectCity={({ city, lat, lon }) => setPartnerB({ ...partnerB, city, lat, lon })} />
                    </section>
                  )}
                </section>

                <section style={{ ...crystalGlass, marginBottom: '12px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>📅 Целевая дата прогноза:</span>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                    <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
                    <button type="button" onClick={() => setTargetDate(todayIso)} style={{ ...field, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>Сегодня</button>
                  </section>
                </section>

                <button type="button" onClick={() => loadLoveEnergy(targetDate)} disabled={loading} style={goldBtn}>
                  {loading ? '✨ Вычисляю орбиты...' : '💞 Рассчитать Энергию Отношений'}
                </button>
              </section>
            ) : (
              <section style={{ ...crystalGlass, position: 'relative', zIndex: 20 }}>
                <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '10px' }}>{currentMeta?.icon} {currentMeta?.title}</strong>


              {activeTab === 'advice' && (
                <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '12px' }}>
                  {[['luna', 'moon', 'Луна', true], ['numeric', 'square_magic', 'Число', false], ['sun', 'sun', 'Солнце', false]].map(([m, icName, lbl, isFree]) => {
                    const adKey = `advice_${m}`;
                    const open = isFree || Boolean(unlocked[adKey]);
                    const active = adviceMode === m;
                    return (
                      <button key={m} type="button" onClick={() => { if (open) setAdviceMode(m); else unlockWithAd(adKey, () => setAdviceMode(m)); }} style={{ padding: '9px 6px', borderRadius: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '12px', border: active ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.15)', background: active ? 'rgba(255,224,102,0.2)' : 'rgba(255,255,255,0.04)', color: active ? '#ffe066' : '#cbd5e1' }}>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}><ThemeIcon name={icName} size={15} /> {lbl}</span>
                        <span style={{ fontSize: '10px', color: open ? '#34d399' : '#c084fc', fontWeight: 600 }}>{open ? 'Открыто' : '🎬 Реклама'}</span>
                      </button>
                    );
                  })}
                </section>
              )}

              {activeTab === 'bio' && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Дата рождения:</span>
                  <input type="date" value={person.date} onChange={(e) => setPerson({ ...person, date: e.target.value })} style={field} />
                </section>
              )}

              <section style={{ marginBottom: '8px' }}>
                <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Выберите целевую дату:</span>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
                  <button type="button" onClick={() => setTargetDate(todayIso)} style={{ ...field, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>Сегодня</button>
                </section>
              </section>

              <section style={{ marginBottom: '8px' }}>
                <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Выбери целевую дату:</span>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
                  <button type="button" onClick={() => setTargetDate(todayIso)} style={{ ...field, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>Сегодня</button>
                </section>
              </section>

              {activeTab === 'hours' && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Время расчёта:</span>
                  <input type="time" value={targetTime} onChange={(e) => setTargetTime(e.target.value)} style={field} />
                </section>
              )}

              {['bio', 'advice'].includes(activeTab) && (
                <section style={{ marginBottom: '8px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Укажи свой пол:</span>
                  <MagicSelect
                    value={person.gender}
                    onChange={(val) => setPerson({ ...person, gender: val })}
                    options={[
                      { value: 'woman', label: 'Женщина', icon: 'moon' },
                      { value: 'man', label: 'Мужчина', icon: 'sun' },
                    ]}
                  />
                </section>
              )}

              {['hours', 'advice'].includes(activeTab) && (
                <section style={{ marginBottom: '12px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Город (необязательно):</span>
                  <CityAutocompleteInput value={person.city} placeholder="Начни вводить город..." onChange={(val) => setPerson({ ...person, city: val })} onSelectCity={({ city, lat, lon }) => setPerson({ ...person, city, lat, lon })} />
                </section>
              )}

              <button onClick={() => runToolCalculation(activeTab)} disabled={loading} style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                {loading ? '✨ Считываю звёздные потоки...' : <><ThemeIcon name="ball" size={17} /> Активировать Расчёт</>}
              </button>
            </section>
          )) : (
            <section>
              {!['retro'].includes(activeTab) && (
                <section style={{ ...crystalGlass, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                  <span style={{ fontSize: '12.5px', color: '#fef08a', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <ThemeIcon name="calendar" size={16} />
                    <span>{targetDate} {person.city ? `• ${person.city}` : ''}</span>
                  </span>
                  <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
                </section>
              )}

              {activeTab === 'lunar' && (
                <section>
                  <section
                    onClick={() => setModalScroll(buildLunarModalPayload(targetDate, moonReport, moonHtml))}
                    style={{ ...crystalGlass, marginBottom: '12px', cursor: 'pointer', borderColor: 'rgba(52,211,153,0.45)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}
                  >

                    <section style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <ThemeIcon name={moonIcon} size={38} />
                      <section>
                        <strong style={{ color: '#ffe066', fontSize: '14px', display: 'block', marginBottom: '2px' }}>Характеристика Лунного дня</strong>
                        <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{moonSymbolTitle ? `Символ: ${moonSymbolTitle}` : 'Символ суток, энергия Луны и рекомендации'}</span>
                      </section>
                    </section>
                    <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, border: '1px solid #34d399', color: '#34d399', background: 'rgba(0,0,0,0.35)', whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <ThemeIcon name="scroll" size={14} /> Свиток
                    </span>
                  </section>
                  <BeautyGuideSection initialDate={targetDate} />
                </section>
              )}

              {activeTab === 'bio' && bioData && (
                <section style={crystalGlass}>
                  <strong style={{ fontSize: '15px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}><ThemeIcon name="fire" size={18} /> Кривые Биологической Активности</strong>
                  {[['fire', 'Физический тонус', bioData.physical, '#34d399'], ['heart', 'Эмоциональный баланс', bioData.emotional, '#f472b6'], ['star', 'Интеллектуальный поток', bioData.intellectual, '#60a5fa']].map(([icName, lbl, val, col]) => (
                    <section key={lbl} style={{ marginBottom: '12px' }}>
                      <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', margin: '0 0 4px' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name={icName} size={15} /> {lbl}</span>
                        <strong style={{ color: col }}>{val}%</strong>
                      </p>
                      <section style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                        <section style={{ width: `${Math.max(0, Math.min(100, Number(val) || 0))}%`, height: '100%', background: col, borderRadius: '99px' }} />
                      </section>
                    </section>
                  ))}
                  {bioData.advice && (
                    <button onClick={() => setModalScroll({ title: 'Совет Оракула по Биоритмам', html: bioData.advice })} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <ThemeIcon name="scroll" size={17} /> Раскрыть тайный совет оракула
                    </button>
                  )}
                </section>
              )}

              {activeTab === 'hours' && hoursData && (
                <section style={crystalGlass}>
                  <strong style={{ fontSize: '16px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                    <ThemeIcon name={hoursData.curIc || 'compass'} size={19} /> Планетарный час: {hoursData.current_hour_planet}
                  </strong>
                  <p style={{ margin: '0 0 12px', padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', fontSize: '13px', color: '#c4b5fd', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Следующий час:</span>
                    <ThemeIcon name={hoursData.nextIc || 'moon'} size={17} />
                    <span>{hoursData.next_hour}</span>
                  </p>
                  <button
                    onClick={() => {
                      const curTheme = localStorage.getItem('app_theme') || 'neon';
                      const iconDir = curTheme === 'dark-gold' ? 'pure-gold' : curTheme;
                      const nextImg = `<img src="/icons/${iconDir}/${hoursData.nextIc || 'moon'}.png" alt="" style="width:18px;height:18px;vertical-align:middle;display:inline-block;" />`;
                      setModalScroll({
                        title: (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                            <ThemeIcon name={hoursData.curIc || 'compass'} size={22} />
                            <span>Планетарный час: {hoursData.current_hour_planet}</span>
                          </span>
                        ),
                        html: `<p>${hoursData.cleanInfluence || hoursData.influence || ''}</p><p><strong>Следующий час:</strong> ${nextImg} ${hoursData.next_hour || ''}</p>`,
                      });
                    }}
                    style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <ThemeIcon name="scroll" size={17} /> Открыть трактовку часа в свитке
                  </button>
                </section>
              )}

              {activeTab === 'advice' && adviceData && (
                <section style={crystalGlass}>
                  <strong style={{ fontSize: '15px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <ThemeIcon name="star" size={18} /> {adviceData.title_addon || 'Совет Дня'}
                  </strong>
                  <button onClick={() => setModalScroll({ title: `✨ ${adviceData.title_addon || 'Совет Дня'}`, html: adviceData.data })} style={goldBtn}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <ThemeIcon name="scroll" size={17} /> Читать Совет Дня в свитке
                    </span>
                  </button>
                </section>
              )}

              {activeTab === 'numerology' && numResult && (
                <section style={crystalGlass}>
                  <strong style={{ fontSize: '15.5px', color: '#ffe066', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '10px' }}>
                    <ThemeIcon name="square_magic" size={18} /> Нумерологический Код • {numName}
                  </strong>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                    {[
                      ['compass', 'Путь Судьбы', numResult.destiny, numResult.meta.destiny, '#ffe066'],
                      ['star', 'Код Имени', numResult.nameCode, numResult.meta.nameCode, '#c084fc'],
                      ['sun', 'Число Дня', numResult.dayCode, numResult.meta.dayCode, '#38bdf8'],
                      ...(numResult.unionCode ? [['heart', 'Число Союза', numResult.unionCode, numResult.meta.unionCode, '#f472b6']] : []),
                    ].map(([icName, lbl, val, m, col]) => (
                      <section key={lbl} style={{ padding: '10px', borderRadius: '14px', background: 'rgba(13,10,22,0.78)', border: `1px solid ${col}66`, textAlign: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}><ThemeIcon name={icName} size={14} /> {lbl}</span>
                        <strong style={{ fontSize: '26px', color: col, display: 'block', lineHeight: 1.2, margin: '3px 0' }}>{val}</strong>
                        <span style={{ fontSize: '11px', color: '#fef08a', fontWeight: 600 }}>{m?.name}</span>
                      </section>
                    ))}
                  </section>
                  <button type="button" onClick={() => setModalScroll({ title: `🔢 Нумерология: ${numName}`, html: numResult.html })} style={goldBtn}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <ThemeIcon name="scroll" size={17} /> Открыть полную расшифровку
                    </span>
                  </button>
                </section>
              )}


              {activeTab === 'retro' && <RetroTrafficSection initialDate={targetDate} />}


          
              {activeTab === 'love' && (
                <section>
                  {loading && !loveData ? (
                    <section style={crystalGlass}>
                      <p style={{ textAlign: 'center', padding: '20px', color: '#ffe066', margin: 0 }}>✨ Вычисляю орбиты Венеры, Марса и Луны...</p>
                    </section>
                  ) : loveData && (
                    <section>
                      <section style={{ ...crystalGlass, marginBottom: '12px' }}>
                        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                        </section>

                        <LoveResonanceSvg data={loveData} />

                        <section style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 12px', fontSize: '11.5px', color: '#e2e8f0', marginBottom: '10px' }}>
                          <span style={{ color: '#fbcfe8' }}>♀ Венера: <strong>{loveData.venus_sign}</strong></span>
                          <span style={{ color: '#fecaca' }}>♂ Марс: <strong>{loveData.mars_sign}</strong></span>
                          <span style={{ color: '#e9d5ff' }}>☽ Луна: <strong>{loveData.moon_sign}</strong></span>
                        </section>

                        {loveData.is_void && (
                          <p style={{ margin: '0 0 10px', padding: '8px 10px', borderRadius: '10px', background: 'rgba(251,191,36,0.14)', border: '1px solid rgba(251,191,36,0.4)', color: '#fde68a', fontSize: '12px', textAlign: 'center' }}>
                            ⚠️ <strong>Холостая Луна:</strong> новые знакомства и резкие разговоры сегодня лучше поставить на паузу.
                          </p>
                        )}

                        {[
                          ['heart', 'Романтика и нежность', loveData.scores?.romance, '#f472b6'],
                          ['fire', 'Страсть и инициатива', loveData.scores?.passion, '#f87171'],
                          ['mercury', 'Взаимопонимание и диалог', loveData.scores?.dialogue, '#34d399'],
                        ].map(([icName, lbl, val, col]) => (
                          <section key={lbl} style={{ marginBottom: '8px' }}>
                            <p style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12.5px', margin: '0 0 3px' }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}><ThemeIcon name={icName} size={15} /> {lbl}</span>
                              <strong style={{ color: col }}>{val}%</strong>
                            </p>
                            <section style={{ height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '99px', overflow: 'hidden' }}>
                              <section style={{ width: `${val || 0}%`, height: '100%', background: col, borderRadius: '99px' }} />
                            </section>
                          </section>
                        ))}
                      </section>

                      {[
                        ['love_t1', 'heart', 'Часть I: Атмосфера и Магнит Суток', loveData.title, loveData.tab1, true],
                        ['love_t2', 'fire', 'Часть II: Личный Резонанс и Сценарий', 'Идеальный ход для свидания и инициативы', loveData.tab2, false],
                        ['love_t3', 'shield', 'Часть III: Теневые Ловушки и Ключ', 'Триггеры ревности и защита гармонии пары', loveData.tab3, false],
                      ].map(([k, icName, title, sub, body, isFree]) => {
                        const open = isFree || Boolean(unlocked[k]);
                        return (
                          <section
                            key={k}
                            onClick={() => {
                              const openFn = () => setModalScroll({ title, text: body });
                              if (open) openFn();
                              else unlockWithAd(k, openFn);
                            }}
                            style={{ ...crystalGlass, marginBottom: '8px', cursor: 'pointer', borderColor: open ? 'rgba(52,211,153,0.42)' : 'rgba(167,139,250,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}
                          >
                            <section>
                              <strong style={{ color: '#ffe066', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <ThemeIcon name={icName} size={16} /> {title}
                              </strong>
                              <span style={{ color: '#cbd5e1', fontSize: '11.5px', display: 'block', marginTop: '2px' }}>{sub}</span>
                            </section>
                            <span style={{ padding: '4px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: open ? '1px solid #34d399' : '1px solid #a78bfa', color: open ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
                              {open ? 'ОТКРЫТО' : '🎬 За рекламу'}
                            </span>
                          </section>
                        );
                      })}
                    </section>
                  )}
                </section>
              )}
            </section>
          ))}
        </section>
      )}
      {setupModal && (
        <section onClick={() => setSetupModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(6, 4, 14, 0.86)', backdropFilter: 'blur(6px)', zIndex: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <section onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '370px', background: '#161224', border: '1.5px solid rgba(226, 194, 117, 0.38)', borderRadius: '22px', padding: '22px 18px', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.85)' }}>
            <button type="button" onClick={() => setSetupModal(null)} style={{ position: 'absolute', top: '12px', right: '14px', background: 'none', border: 'none', color: '#94a3b8', fontSize: '26px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            <strong style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#ffe066', fontSize: '19px', marginBottom: '16px' }}>
              {setupModal === 'west' ? (
                <>
                  <ThemeIcon name={sign} size={22} />
                  <span>Гороскоп: {ZODIACS.find((z) => z[0] === sign)?.[2] || ''}</span>
                </>
              ) : (
                <>
                  <ThemeIcon name={TOTEMS.find((t) => t[0] === totem)?.[1] || 'dragon'} size={22} />
                  <span>Оракул: {TOTEMS.find((t) => t[0] === totem)?.[3] || ''}</span>
                </>
              )}
            </strong>

            {setupModal === 'east' && (
              <section style={{ marginBottom: '12px' }}>
                <span style={{ display: 'block', fontSize: '12px', color: '#a78bfa', marginBottom: '4px' }}>✨ Выбрать из сохранённых:</span>
                {/* Выбор профиля */}
                <MagicSelect
                  value={selectedPresetIdx}
                  onChange={(val) => {
                    setSelectedPresetIdx(val);
                    if (val !== 'manual' && matchingTotemProfiles[Number(val)]) {
                      const pr = matchingTotemProfiles[Number(val)];
                      setBirthYear(Number(pr.date.split('-')[0]) || birthYear);
                      setPerson((prev) => ({ ...prev, gender: pr.gender || prev.gender }));
                    }
                  }}
                  options={[
                    ...matchingTotemProfiles.map((pr, idx) => ({ value: String(idx), label: `${pr.label} (${pr.date})`, icon: 'crown' })),
                    { value: 'manual', label: 'Ввести данные вручную', icon: 'scroll' },
                  ]}
                />                
                  {matchingTotemProfiles.length === 0 && (
                  <span style={{ display: 'block', textAlign: 'center', fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                    Нет профилей для тотема «{TOTEMS.find((t) => t[0] === totem)?.[3] || ''}»
                  </span>
                )}
              </section>
            )}
            {setupModal === 'east' && (
              <section style={{ marginBottom: '12px' }}>
                <span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Год твоего рождения:</span>
                {/* Выбор года рождения */}
                <MagicSelect
                  value={birthYear}
                  onChange={(val) => setBirthYear(Number(val))}
                  options={getYearsForTotem(totem).map((y) => ({
                    value: y,
                    label: `${y} — стихия ${getYearElement(y)}`,
                    icon: TOTEMS.find((t) => t[0] === totem)?.[1] || 'dragon',
                  }))}
                />              
                </section>
            )}

            {setupModal === 'west' && (
              <section style={{ marginBottom: '12px' }}>
                <span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Выбери целевую дату:</span>
                <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                  <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
                  <button type="button" onClick={() => setTargetDate(todayIso)} style={{ ...field, width: 'auto', padding: '0 12px', borderColor: 'rgba(167,139,250,0.35)', color: '#cbd5e1', cursor: 'pointer' }}>На сегодня</button>
                </section>
              </section>
            )}

            <section style={{ marginBottom: '12px' }}>
              <span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Укажи свой пол:</span>
              <MagicSelect
                value={person.gender}
                onChange={(val) => setPerson({ ...person, gender: val })}
                options={[
                  { value: 'woman', label: 'Женщина', icon: 'moon' },
                  { value: 'man', label: 'Мужчина', icon: 'sun' },
                ]}
              />

            </section>

            {setupModal === 'east' ? (
              <section style={{ marginBottom: '16px' }}>
                <span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Целевая дата прогноза:</span>
                <input type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} style={field} />
              </section>
            ) : (
              <section style={{ marginBottom: '16px' }}>
                <span style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Город (необязательно):</span>
                <CityAutocompleteInput value={person.city} placeholder="Начни вводить город..." onChange={(val) => setPerson({ ...person, city: val })} onSelectCity={({ city, lat, lon }) => setPerson({ ...person, city, lat, lon })} />
              </section>
            )}

            <button type="button" disabled={loading} onClick={() => runHoroscopeModal(setupModal)} style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              {loading ? '✨ Считываю звёздные потоки...' : setupModal === 'west' ? <><ThemeIcon name="ball" size={17} /> Активировать Расчёт</> : <><ThemeIcon name="dragon" size={17} /> Активировать Восточный Оракул</>}
            </button>
          </section>
        </section>
      )}

      <ManuscriptModal isOpen={Boolean(modalScroll)} title={modalScroll?.title} html={modalScroll?.html} text={modalScroll?.text} cards={modalScroll?.cards} footer={modalScroll?.footer} onClose={() => setModalScroll(null)} />


    </section>
  );
}


