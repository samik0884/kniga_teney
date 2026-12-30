import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ThemeIcon from '../components/ThemeIcon';
import { getAppTheme, resolveOracleImageUrl, getTarotBackUrl } from '../utils/theme';
import MagicSelect from '../components/MagicSelect';



function OracleVisual({ type, active, color = '#ffe066', step = 0 }) {
  if (type === 'ball') {
    return (
      <motion.section animate={active ? { scale: [1, 1.12, 0.96, 1.04, 1], rotate: [0, 8, -8, 0] } : { y: [-4, 4, -4] }} transition={{ duration: active ? 0.55 : 3.6, repeat: active ? 0 : Infinity }} style={{ width: '132px', height: '132px', margin: '8px auto 14px', borderRadius: '50%', position: 'relative', background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.45), rgba(168,85,247,0.42) 45%, rgba(15,10,30,0.95) 85%)', boxShadow: active ? '0 0 42px rgba(255,224,102,0.85), inset 0 0 24px rgba(255,224,102,0.7)' : '0 0 28px rgba(168,85,247,0.55), inset 0 0 22px rgba(192,132,252,0.5)', border: '1.5px solid rgba(255,224,102,0.55)', overflow: 'hidden' }}>
        <motion.section animate={{ rotate: 360 }} transition={{ duration: active ? 1.5 : 14, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', inset: '14px', borderRadius: '50%', border: '1.5px dashed rgba(255,224,102,0.65)' }} />
        <motion.section animate={{ rotate: -360, scale: [0.85, 1.1, 0.85] }} transition={{ duration: 6, repeat: Infinity }} style={{ position: 'absolute', inset: '32px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,224,102,0.75), rgba(192,132,252,0.2) 70%, transparent)' }} />
      </motion.section>
    );
  }
  if (type === 'mantra') {
    const sc = active ? (step <= 1 ? 1.26 : 0.88) : 1;
    return (
      <section style={{ width: '140px', height: '140px', margin: '4px auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {[0, 60, 120].map((deg) => (
          <motion.section key={deg} animate={{ scale: sc, rotate: active ? deg + 45 : deg }} transition={{ duration: 3.6, ease: 'easeInOut' }} style={{ position: 'absolute', width: '92px', height: '92px', borderRadius: '50%', border: '1.5px solid rgba(255,224,102,0.55)', background: 'radial-gradient(circle, rgba(168,85,247,0.16), transparent 70%)', boxShadow: '0 0 18px rgba(255,224,102,0.22)' }} />
        ))}
        <motion.span animate={{ scale: active ? (step <= 1 ? 1.35 : 0.9) : [1, 1.12, 1] }} transition={{ duration: active ? 3.6 : 3, repeat: active ? 0 : Infinity }} style={{ fontSize: '26px', color: color, textShadow: '0 0 18px #ffe066', zIndex: 2 }}>ॐ</motion.span>
      </section>
    );
  }
  if (type === 'candle') {
    return (
      <section style={{ width: '120px', height: '124px', margin: '4px auto 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', position: 'relative' }}>
        <motion.section animate={{ scale: active ? [1, 1.16, 0.95, 1.12, 1] : [1, 1.06, 1], rotate: [-2, 2, -1.5, 1.5, -2] }} transition={{ duration: active ? 0.9 : 1.8, repeat: Infinity }} style={{ width: '26px', height: '42px', borderRadius: '50% 50% 50% 50% / 65% 65% 35% 35%', background: `radial-gradient(circle at 50% 72%, #fff 10%, #fde047 45%, ${color} 90%)`, boxShadow: `0 0 ${active ? '34px' : '18px'} ${color}`, marginBottom: '2px' }} />
        <section style={{ width: '38px', height: '56px', borderRadius: '8px 8px 4px 4px', background: `linear-gradient(180deg, #fef3c7, ${color}88)`, border: `1px solid ${color}` }} />
      </section>
    );
  }
  if (type === 'sand') {
    return (
      <motion.section
        animate={active ? { scale: [1, 1.14, 0.96, 1], rotate: [0, 12, -12, 0] } : { y: [-3, 3, -3] }}
        transition={{ duration: active ? 0.5 : 3.2, repeat: active ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ width: '110px', height: '110px', margin: '4px auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', filter: 'drop-shadow(0 0 16px rgba(255,224,102,0.45))' }}
      >
        <ThemeIcon name="hourglass" size={88} />
      </motion.section>
    );
  }
  
  
  return (
    <section style={{ width: '120px', height: '115px', margin: '2px auto 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', position: 'relative' }}>
      {[0, 1, 2].map((i) => (
        <motion.span key={i} animate={{ y: [0, -24], opacity: [0, active ? 0.85 : 0.45, 0] }} transition={{ duration: 2.4, delay: i * 0.75, repeat: Infinity }} style={{ position: 'absolute', bottom: '52px', left: `${44 + i * 14}px`, width: '4px', height: '18px', borderRadius: '99px', background: 'linear-gradient(180deg, transparent, #6ee7b7)' }} />
      ))}
      <section style={{ width: '74px', height: '38px', borderRadius: '6px 6px 38px 38px', background: 'linear-gradient(180deg, rgba(52,211,153,0.45), rgba(16,185,129,0.18))', border: '1.5px solid #34d399', boxShadow: active ? '0 0 22px rgba(52,211,153,0.55)' : 'none' }} />
    </section>
  );
}


import { API_BASE } from '../config/api';
import { showRewardedAd } from '../utils/adsgram';
import { getGateBadgeText, unlockContentGate } from '../utils/monetization';

import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import ManuscriptModal from '../components/ManuscriptModal';


const CLASSIC_TILES = [
  { id: 'taro', title: 'Таро', sub: 'Расклады Старших Арканов', iconName: 'tarot_v2' },
  { id: 'dream', title: 'Сонник', sub: 'Юнгианский толкователь снов', iconName: 'dream_v2' },
  { id: 'iching', title: 'Ицзин', sub: '6 бросков монет Книги Перемен', iconName: 'yinyang' },
  { id: 'runes', title: 'Руны', sub: 'Скандинавский Старший Футарк', iconName: 'runes' },
  { id: 'ramli', title: 'Рамли', sub: 'Арабская геомантия песка', iconName: 'hourglass' },
  { id: 'stones', title: 'Камни', sub: 'Подбор минералов-талисманов', iconName: 'crystal' },
  { id: 'candles', title: 'Магия свечей', sub: 'Огненный ритуал намерения', iconName: 'candle' },
  { id: 'mantra', title: 'Мантра и Дыхание', sub: 'Сакральная вибрация и ритм 4-4-4-4', iconName: 'lotus' },
  { id: 'ball', title: 'Магический шар', sub: 'Мгновенный ответ на вопрос', iconName: 'ball' },
  { id: 'tea', title: 'Чайный алхимик', sub: 'Рецепт напитка, трав и специй', iconName: 'tea' },
  { id: 'rituals', title: 'Домашние ритуалы', sub: 'Карточки-практики на каждый день', iconName: 'amulet' },

];

const MANTRAS = [
  ['ОМ ГАМ ГАНАПАТАЙЕ НАМАХА', 'Снятие препятствий и ясность пути', 'Изумрудно-золотой • Авантюрин', 'Огонь / Земля'],
  ['ОМ ШРИ МАХАЛАКШМИЕЙ НАМАХА', 'Притяжение изобилия и гармонии', 'Золотисто-янтарный • Цитрин', 'Земля'],
  ['ОМ НАМАХ ШИВАЯ', 'Внутренняя тишина, защита и трансформация', 'Индиго-фиолетовый • Аметист', 'Воздух / Эфир'],
  ['ОМ ТАРЕ ТУТТАРЕ ТУРЕ СВАХА', 'Интуиция, мягкая сила и поддержка Неба', 'Лунно-жемчужный • Лунный камень', 'Вода'],
  ['ОМ ХРИМ СУРЬЯЯ НАМАХА', 'Солнечная воля, лидерство и жизненная сила', 'Рубиново-огненный • Гранат', 'Огонь'],
];

const BREATH_PHASES = ['Вдох (4с)', 'Задержка (4с)', 'Выдох (4с)', 'Пауза (4с)'];

const BALL_ANSWERS = [
  'Бесспорно — звёзды уже выстроились в твою пользу.',
  'Да, но действуй мягко и без лишней спешки.',
  'Весьма вероятно — знаки подтвердят это в ближайшие дни.',
  'Определённо да, доверься первому импульсу.',
  'Пока туманно — переспроси после заката или завтра утром.',
  'Сейчас лучше взять паузу и понаблюдать со стороны.',
  'Спроси снова, когда сформулируешь желание точнее.',
  'Звёзды советуют не торопиться: время ещё не созрело.',
  'Скорее нет — этот путь потребует слишком много сил.',
  'Вселенная бережёт тебя от этого шага — поищи другой вариант.',
  'Нет, но скоро откроется гораздо более щедрая дверь.',
  'Да, если ты готов взять ответственность на себя.',
];
const CANDLE_RECIPES = {
  money: { color: 'Зелёная или золотая свеча', hex: '#10b981', aroma: 'Пачули, бергамот, сладкий апельсин, кедр', herb: 'Базилик, мята, лавровый лист, мускатный орех', time: 'Четверг (Юпитер) или воскресенье на растущей Луне', mantra: '«Денежные потоки свободно находят путь ко мне. Мои идеи и труд приносят достойное изобилие».' },
  love: { color: 'Розовая или алая свеча', hex: '#f43f5e', aroma: 'Роза, иланг-иланг, жасмин или сандал', herb: 'Лепестки розы, гибискус, корица', time: 'Вечер пятницы (Венера) на растущей Луне', mantra: '«Моё сердце открыто для искренней взаимности, тепла и гармонии. Я притягиваю любовь легко и естественно».' },
  protect: { color: 'Белая или чёрная свеча', hex: '#a78bfa', aroma: 'Ладан, можжевельник, розмарин, шалфей', herb: 'Полынь, чертополох, зверобой, морская соль', time: 'Суббота (Сатурн) или вторник на убывающей Луне', mantra: '«Всё чужое и тяжёлое растворяется в пламени. Моё пространство и энергия под надёжной защитой».' },
  calm: { color: 'Голубая или сиреневая свеча', hex: '#38bdf8', aroma: 'Лаванда, ромашка, мелисса, ладан', herb: 'Лаванда, чабрец, липовый цвет, мята', time: 'Понедельник (Луна) перед сном', mantra: '«Тревоги уходят с дымом, ум проясняется, а внутри воцаряется глубокий покой и уверенность».' },
  energy: { color: 'Оранжевая или красная свеча', hex: '#f59e0b', aroma: 'Имбирь, грейпфрут, корица, розмарин', herb: 'Гвоздика, цедра апельсина, крапива, женьшень', time: 'Воскресенье (Солнце) или утро вторника', mantra: '«Я наполняюсь живой силой огня. Моя воля ясна, а каждый шаг ведёт к победе».' },
  study: { color: 'Жёлтая свеча (Свеча Ясности)', hex: '#eab308', aroma: 'Лимон, мята перечная, розмарин или сосна', herb: 'Лист мяты, розмарин, цедра лимона, чабрец', time: 'Утро среды (Меркурий) перед важной работой', mantra: '«Мой разум ясен, память крепка, а нужные слова и решения приходят легко и вовремя».' },
  intuition: { color: 'Фиолетовая свеча (Свеча Озарения)', hex: '#c084fc', aroma: 'Лаванда, шалфей, можжевельник или пихта', herb: 'Шалфей, лаванда, душица, можжевельник', time: 'Вечер понедельника или полнолуние', mantra: '«Я слышу тихий голос своей интуиции. Скрытое становится ясным, а знаки судьбы — понятными».' },
  health: { color: 'Бирюзовая или зелёная свеча', hex: '#2dd4bf', aroma: 'Эвкалипт, пихта, ромашка или чайное дерево', herb: 'Ромашка, зверобой, лист смородины, календула', time: 'Утро воскресенья или убывающая Луна', mantra: '«Каждая клетка моего тела наполняется покоем, свежей силой и природным здоровьем».' },
  career: { color: 'Синяя свеча (Свеча Статуса)', hex: '#3b82f6', aroma: 'Кедр, бергамот, можжевельник или шалфей', herb: 'Лавровый лист, зверобой, дубовая кора, чабрец', time: 'Четверг (Юпитер) перед переговорами', mantra: '«Моё слово имеет вес, мои границы крепки, а двери успеха открываются передо мной по праву».' },
};

const TEA_MOODS = [
  ['luck', '✨ Удача, достаток и успех в делах'], ['focus', '🧠 Ясность ума, фокус и концентрация'],
  ['calm', '🌙 Спокойствие, антистресс и уют'], ['love', '💞 Нежность, романтика и гармония'],
  ['intuition', '🔮 Глубокая интуиция и вещие сны'], ['vitality', '🔥 Тонус, драйв и прилив сил'],
  ['shield', '🛡️ Защита границ и очищение'], ['inspire', '☀️ Творческое вдохновение и радость'],
  ['insight', '⚡ Свежая идея и выход из тупика'], ['ground', '🌿 Заземление, опора и уверенность'],
  ['magnet', '🧲 Личный магнетизм и харизма'], ['detox', '💧 Утреннее обновление и лёгкость'],
];

export default function SignScreen({ onBack, isClassic = false }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
useEffect(() => {
  const t = searchParams.get('tab');
  if (t && CLASSIC_TILES.some((item) => item.id === t)) {
    openOracleTool(t);
    setSearchParams({}, { replace: true });
  }
}, [searchParams]);

  const saved = JSON.parse(localStorage.getItem('user_birth_data') || '{}');
  const todayIso = new Date().toISOString().split('T')[0];

  const [activeTab, setActiveTab] = useState(null);
  const [theme, setTheme] = useState(() => getAppTheme());
useEffect(() => {
  const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
  window.addEventListener('app_theme_changed', onTheme);
  return () => window.removeEventListener('app_theme_changed', onTheme);
}, []);
const isLight = theme === 'gold';
const isDarkGold = theme === 'dark-gold';
const titleColor = isLight ? '#8a5d0b' : isDarkGold ? '#ffe066' : '#7dd3fc';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [modalScroll, setModalScroll] = useState(null);

  const [adSec, setAdSec] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [sealInfo, setSealInfo] = useState(null);
  const [sealModal, setSealModal] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});
  const [gender, setGender] = useState(saved.gender || 'woman');

  const [taroMode, setTaroMode] = useState('single');
  const [runeMode, setRuneMode] = useState('express');
  const [spreadType, setSpreadType] = useState('daily');
  const [dreamText, setDreamText] = useState('');

  const [ichingCasts, setIchingCasts] = useState([]);
  const [coinSpin, setCoinSpin] = useState(false);
  const [ramliClicks, setRamliClicks] = useState([]);
  const [sandBurst, setSandBurst] = useState(false);

  const [stoneLevel, setStoneLevel] = useState(1);
  const [stoneSign, setStoneSign] = useState('aries');
  const [stoneGoal, setStoneGoal] = useState('love');
  const [stoneBirth, setStoneBirth] = useState({ date: saved.date || '1993-04-23', time: saved.time || '12:00', city: saved.city || '', lat: saved.lat || 55.7558, lon: saved.lon || 37.6173 });

  const [candleKey, setCandleKey] = useState('money');
  const [candleSec, setCandleSec] = useState(0);
  const [teaMood, setTeaMood] = useState('luck');
  const [teaRecipe, setTeaRecipe] = useState(null);
  const [teaSec, setTeaSec] = useState(0);
  const [ritualCats, setRitualCats] = useState([]);
  const [activeRitualCat, setActiveRitualCat] = useState(null);
  const [zoomRitualImg, setZoomRitualImg] = useState(null);


  const [ballQ, setBallQ] = useState('');
  const [ballAns, setBallAns] = useState('');
  const [ballSpin, setBallSpin] = useState(false);
  const [mantraIdx, setMantraIdx] = useState(() => new Date().getDate() % MANTRAS.length);
  const [mantraOk, setMantraOk] = useState(false);
  const [breathOn, setBreathOn] = useState(false);
  const [breathStep, setBreathStep] = useState(0);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);

  const getDreamQuota = () => {
    try {
      const q = JSON.parse(localStorage.getItem('grimoire_dream_quota') || '{}');
      if (q.date === todayIso) return { used: Number(q.used) || 0, limit: Number(q.limit) || 10 };
    } catch {}
    return { used: 0, limit: 10 };
  };
  const [dreamQuota, setDreamQuota] = useState(getDreamQuota);

  const saveDreamQuota = (next) => {
    setDreamQuota(next);
    localStorage.setItem('grimoire_dream_quota', JSON.stringify({ date: todayIso, ...next }));
  };

  useEffect(() => {
    if (!breathOn) { setBreathStep(0); return; }
    const t = setInterval(() => setBreathStep((p) => (p + 1) % 4), 4000);
    const s = setTimeout(() => setBreathOn(false), 64000);
    return () => { clearInterval(t); clearTimeout(s); };
  }, [breathOn]);

  useEffect(() => {
    if (candleSec <= 0) return;
    const t = setInterval(() => setCandleSec((s) => (s > 1 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [candleSec]);

  useEffect(() => {
    if (teaSec <= 0) return;
    const t = setInterval(() => setTeaSec((s) => (s > 1 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [teaSec]);

  const unlockWithAd = async (key, afterFn) => {
    if (unlocked[key]) { if (afterFn) afterFn(); return; }
    await showRewardedAd({
      userId: getUserId(),
      adFree: false,
      onProgress: (sec) => setAdSec(sec),
      onComplete: () => { setUnlocked((p) => ({ ...p, [key]: true })); if (afterFn) afterFn(); },
    });
  };

  const fmtSec = (s) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  

  const checkSealNow = async (sealKey, endpoint, payload, title) => {
    const uid = getUserId();
    setSealInfo(null);
    setSealModal(false);
    setResult(null);
    setFlippedCards({});
    if (!sealKey || !uid) return;
    try {
      const chk = await fetch(`${API_BASE}/api/v1/oracle/seal-check`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, spread_key: sealKey }),
      }).then((r) => r.json());
      if (chk?.locked) {
        setSealInfo({ ...chk, sealKey, endpoint, payload, title });
        setSealModal(true);
        if (chk.saved && Object.keys(chk.saved).length > 0) setResult(chk.saved);
      }
    } catch {}
  };


  const askOracle = async (endpoint, payload, title, sealKey = null) => {
    setLoading(true);
    setError('');
    setResult(null);
    setSealInfo(null);
    setFlippedCards({});
    const uid = getUserId();
    try {
      if (sealKey && uid) {
        const chk = await fetch(`${API_BASE}/api/v1/oracle/seal-check`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: uid, spread_key: sealKey }),
        }).then((r) => r.json());
        if (chk?.locked) {
          setSealInfo({ ...chk, sealKey, endpoint, payload, title });
          if (chk.saved && Object.keys(chk.saved).length > 0) setResult(chk.saved);
          setLoading(false);
          return;
        }
      }
      const data = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).then((r) => r.json());
      if (data.detail) throw new Error(data.detail);
      setResult(data);
      const htmlBody = data.interpretation || data.html || data.data || '';
      if (!data.cards?.length && htmlBody) setModalScroll({ title, html: htmlBody });
      if (sealKey && uid) {
        fetch(`${API_BASE}/api/v1/oracle/seal-save`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ user_id: uid, spread_key: sealKey, result_json: JSON.stringify(data) }),
        }).catch(() => {});
      }
    } catch (e) { setError(e.message || 'Связь со сферами временно прервана.'); }
    finally { setLoading(false); }
  };

  const unlockSealForCrystals = async () => {
    if (!sealInfo) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/oracle/seal-unlock`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: getUserId(), spread_key: sealInfo.sealKey }),
      }).then((r) => r.json());
      if (res.status === 'ok') {
        const pld = { ...sealInfo.payload };
        if (sealInfo.sealKey.startsWith('iching_') && !pld.casts?.length) {
          pld.casts = Array.from({ length: 6 }, () => [0, 1, 2].reduce((a) => a + (Math.random() > 0.5 ? 3 : 2), 0));
        }
        if (sealInfo.sealKey.startsWith('ramli_') && !pld.clicks?.length) {
          pld.clicks = Array.from({ length: 16 }, () => Math.floor(Math.random() * 14) + 1);
        }
        await askOracle(sealInfo.endpoint, pld, sealInfo.title, null);

      } else {
        setError(res.message || 'Не удалось снять печать.');
      }
    } catch { setError('Ошибка снятия печати.'); }
    finally { setLoading(false); }
  };

  const handleFlipCard = (idx, total, title) => {
    setFlippedCards((prev) => {
      const next = { ...prev, [idx]: true };
      if (Object.keys(next).length >= total) {
        const htmlBody = result?.interpretation || result?.html || result?.data || '';
        if (htmlBody) setTimeout(() => setModalScroll({ title, html: htmlBody }), 450);
      }
      return next;
    });
  };

  const [lastCoins, setLastCoins] = useState([3, 2, 3]);
  const [coinFly, setCoinFly] = useState([
    { x: 0, y: -50, rx: 900, ry: 900, rz: 120, endRz: 15 },
    { x: 0, y: -55, rx: 1080, ry: 720, rz: 240, endRz: -25 },
    { x: 0, y: -48, rx: 720, ry: 1080, rz: 60, endRz: 40 },
  ]);
  const [ichingFixedBanner, setIchingFixedBanner] = useState(false);

  const castIchingCoin = () => {
    if (ichingCasts.length >= 6 || coinSpin) return;
    const coins = [0, 1, 2].map(() => (Math.random() > 0.5 ? 3 : 2));
    setCoinFly([0, 1, 2].map(() => ({
      x: (Math.random() - 0.5) * 55,
      y: -40 - Math.random() * 35,
      rx: 720 + Math.random() * 720,
      ry: 720 + Math.random() * 720,
      rz: Math.random() * 360,
      endRz: Math.random() * 360,
    })));
    setCoinSpin(true);
    setTimeout(() => {
      setLastCoins(coins);
      const sum = coins.reduce((a, b) => a + b, 0);
      setIchingCasts((prev) => {
        const next = [...prev, sum];
        if (next.length === 6) {
          setIchingFixedBanner(true);
          setTimeout(() => setIchingFixedBanner(false), 1500);
        }
        return next;
      });
      setCoinSpin(false);
    }, 980);
  };

  const touchRamliMother = () => {
    if (ramliClicks.length >= 16) return;
    setSandBurst(true);
    setTimeout(() => setSandBurst(false), 450);
    const batch = Array.from({ length: 4 }, () => Math.floor(Math.random() * 14) + 1);
    setRamliClicks((prev) => [...prev, ...batch].slice(0, 16));
  };

  const loadTeaRecipe = async (moodVal = teaMood, isReroll = false) => {
    setTeaSec(0);
    try {
      const res = await fetch(`${API_BASE}/api/v1/oracle/tea`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: moodVal, element: 'all', reroll: isReroll, exclude_title: teaRecipe?.title || '' }),
      }).then((r) => r.json());
      if (res?.status === 'ok' && res.recipe) setTeaRecipe(res.recipe);
    } catch {}
  };

  const openOracleTool = (id) => {
    setActiveTab(id);
    setResult(null);
    setError('');
    setSealInfo(null);
    setModalScroll(null);
    setFlippedCards({});
    setIchingCasts([]);
    setRamliClicks([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (id === 'tea' && !teaRecipe) loadTeaRecipe('luck', false);
    if (id === 'taro') checkSealNow('taro_single', '/api/v1/taro/draw', { mode: 'single', gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Арканов Таро');

    if (id === 'runes') checkSealNow('runes_express', '/api/v1/runes/draw', { mode: 'express', gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Рун Футарка');

    if (id === 'iching') checkSealNow('iching_daily', '/api/v1/iching/draw', { casts: [], spread_type: 'daily', gender }, '☯️ Манускрипт Книги Перемен');
    if (id === 'ramli') checkSealNow('ramli_daily', '/api/v1/ramli/draw', { clicks: [], spread_type: 'daily', gender }, '⏳ Свиток Песков Рамли');
    if (id === 'rituals') {
      setActiveRitualCat(null);
      setZoomRitualImg(null);
      fetch(`${API_BASE}/api/v1/oracle/rituals`).then((r) => r.json()).then((d) => {
        if (d?.categories) setRitualCats(d.categories);
      }).catch(() => {});
    }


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
  const goldBtn = isLight
    ? { width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(180,125,20,0.52)', background: 'linear-gradient(135deg, rgba(245,196,81,0.35), rgba(192,132,252,0.25))', color: '#784f08', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }
    : isDarkGold
    ? { width: '100%', padding: '12px', borderRadius: '12px', borderTop: '1px solid rgba(255,235,150,0.75)', borderLeft: '1px solid rgba(255,235,150,0.5)', borderRight: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'linear-gradient(135deg, rgba(255,224,102,0.26), rgba(168,85,247,0.32))', color: '#fef08a', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }
    : { width: '100%', padding: '12px', borderRadius: '12px', borderTop: '1px solid rgba(56,189,248,0.75)', borderLeft: '1px solid rgba(232,121,249,0.5)', borderRight: '1px solid rgba(255,255,255,0.1)', borderBottom: '1px solid rgba(255,255,255,0.1)', background: 'linear-gradient(135deg, rgba(56,189,248,0.24), rgba(168,85,247,0.32))', color: '#e0f2fe', fontWeight: 700, fontSize: '14px', cursor: 'pointer' };

const modePill = (isActive) => ({
    padding: '8px 4px', borderRadius: '10px', cursor: 'pointer', fontSize: '11.5px', fontWeight: 700,
    border: isActive ? `1.5px solid ${isLight ? '#b47d14' : isDarkGold ? '#ffe066' : '#38bdf8'}` : '1px solid rgba(255,255,255,0.14)',
    background: isActive ? (isLight ? 'rgba(245,196,81,0.28)' : isDarkGold ? 'rgba(255,224,102,0.2)' : 'rgba(56,189,248,0.2)') : 'rgba(255,255,255,0.04)',
    color: isActive ? titleColor : (isLight ? '#4a3860' : '#cbd5e1'),
  });


  const currentMeta = CLASSIC_TILES.find((t) => t.id === activeTab);
  const mantraPick = MANTRAS[mantraIdx % MANTRAS.length];
  const candleData = CANDLE_RECIPES[candleKey] || CANDLE_RECIPES.money;

  return (
    <section style={{ minHeight: '100vh', padding: '14px 14px 96px', color: '#f3e8ff' }}>
      {adSec > 0 && <section style={{ ...crystalGlass, position: 'fixed', top: '54px', left: '14px', right: '14px', zIndex: 99, textAlign: 'center', borderColor: titleColor, color: '#fef08a', fontWeight: 700 }}>📺 Настройка Потока Знамения: {adSec} сек...</section>}

      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {!isClassic ? <button onClick={() => (onBack ? onBack() : navigate('/'))} style={{ ...crystalGlass, padding: '8px 14px', borderRadius: '99px', color: titleColor, fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>← Назад</button> : <span style={{ width: '50px' }} />}
            <strong style={{ fontSize: '18px', color: titleColor, display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="ball" size={20} /> Оракул Звёзд</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {CLASSIC_TILES.map((t) => (
              <motion.section key={t.id} whileTap={{ scale: 0.96 }} onClick={() => openOracleTool(t.id)} style={{ ...crystalGlass, cursor: 'pointer' }}>
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '3px' }}>
                  <ThemeIcon name={t.iconName} size={20} />
                  <span>{t.title}</span>
                </strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>      
      ) : (
        <section>
          <button onClick={() => { setActiveTab(null); setResult(null); setError(''); setSealInfo(null); }} style={{ ...crystalGlass, width: '100%', padding: '11px', marginBottom: '12px', color: titleColor, fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>← Все инструменты раздела</button>

          {sealInfo && (
            <section onClick={() => setSealModal(true)} style={{ ...crystalGlass, marginBottom: '12px', borderColor: '#f59e0b', textAlign: 'center', cursor: 'pointer' }}>
              <strong style={{ color: '#fde68a', fontSize: '13.5px', display: 'block', marginBottom: '3px' }}>🔒 Печать Хранителя активна ({fmtSec(sealInfo.left_sec)})</strong>
              <span style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
                {sealInfo.can_unlock ? 'Нажми, чтобы снять печать за 2 💎' : `Досрочное снятие откроется через ${fmtSec(sealInfo.unlock_in_sec)}`}
              </span>
            </section>
          )}

          {activeTab === 'dream' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '4px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="dream_v2" size={20} /> Юнгианский Сонник</span></strong>

              <span style={{ fontSize: '11.5px', color: '#a78bfa', display: 'block', marginBottom: '10px' }}>
                ✨ Бесплатных толкований сегодня: {Math.max(0, dreamQuota.limit - dreamQuota.used)} из {dreamQuota.limit}
              </span>
              <textarea rows={3} value={dreamText} onChange={(e) => setDreamText(e.target.value)} placeholder="Опишите образы или сюжет вашего сна..." style={{ ...field, resize: 'none', marginBottom: '10px' }} />
              {dreamQuota.used >= dreamQuota.limit ? (
                <button type="button" onClick={() => unlockContentGate({ userId: getUserId(), key: `dream_${dreamQuota.limit}`, cost: 3, title: 'Дополнительные 10 снов', unlockWithAd, onSuccess: () => saveDreamQuota({ used: dreamQuota.used, limit: dreamQuota.limit + 10 }), onError: (msg) => setError(msg) })} style={goldBtn}>
                  Открыть ещё 10 снов ({getGateBadgeText(3)})
                </button>
              ) : (
                <button type="button" disabled={loading || !dreamText.trim()} onClick={() => {
                  saveDreamQuota({ used: dreamQuota.used + 1, limit: dreamQuota.limit });
                  askOracle('/api/v1/interpret-dream', { text: dreamText, style: localStorage.getItem('oracle_style') || 'practical' }, '🌙 Толкование Сновидения');

                }} style={goldBtn}>{loading ? '✨ Читаю знаки сна...' : '🔮 Расшифровать сон'}</button>
              )}
            </section>
          )}

          {activeTab === 'taro' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '10px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="tarot_v2" size={20} /> Карты Таро</span></strong>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                {[['single', '🔮 Карта дня', true], ['pair', '💞 На пару', false], ['triplet', '⏳ Триплет', false]].map(([m, lbl, isFree]) => {
                  const open = isFree || Boolean(unlocked[`taro_${m}`]);
                  return (
                    <button key={m} type="button" style={modePill(taroMode === m)} onClick={() => {
  const apply = () => { setTaroMode(m); checkSealNow(`taro_${m}`, '/api/v1/taro/draw', { mode: m, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Арканов Таро'); };
  if (open) apply(); else unlockContentGate({ userId: getUserId(), key: `taro_${m}`, cost: 4, title: `Таро (${lbl})`, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`taro_${m}`]: true })); apply(); }, onError: (msg) => setError(msg) });
}}
                    >
                      <span style={{ display: 'block' }}>{lbl}</span>
                      <span style={{ fontSize: '9.5px', color: open ? '#34d399' : '#c084fc' }}>{open ? 'Открыто' : getGateBadgeText(4)}</span>
                    </button>
                  );
                })}
              </section>
              <div style={{ marginBottom: '12px' }}>
                <MagicSelect
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'moon' },
                    { value: 'man', label: 'Мужчина', icon: 'sun' },
                  ]}
                />
              </div>


              <button type="button" disabled={loading} onClick={() => askOracle('/api/v1/taro/draw', { mode: taroMode, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Арканов Таро', `taro_${taroMode}`)} style={goldBtn}>
                {loading ? '✨ Тасую колоду...' : '✧ Перемешать Колоду Арканов ✧'}
              </button>
            </section>
          )}

          {activeTab === 'runes' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '10px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="runes" size={20} /> Скандинавские Руны</span></strong>
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'moon' },
                    { value: 'man', label: 'Мужчина', icon: 'sun' },
                  ]}
                />
              </div>

              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '12px' }}>
                {[['express', 'Экспресс', true], ['single', '1 руна', true], ['double', 'На 2 руны', true], ['triplet', 'Триплет', false], ['cross', 'Крест', false], ['love', 'Любовь', false]].map(([m, lbl, isFree]) => {
                  const open = isFree || Boolean(unlocked[`rune_${m}`]);
                  return (
                    <button key={m} type="button" style={modePill(runeMode === m)} onClick={() => {
  const apply = () => { setRuneMode(m); checkSealNow(`runes_${m}`, '/api/v1/runes/draw', { mode: m, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Рун Футарка'); };

  if (open) apply(); else unlockContentGate({ userId: getUserId(), key: `rune_${m}`, cost: 4, title: `Руны (${lbl})`, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`rune_${m}`]: true })); apply(); }, onError: (msg) => setError(msg) });}}>
                      <span style={{ display: 'block' }}>{lbl}</span>
                      <span style={{ fontSize: '9px', color: open ? '#34d399' : '#c084fc' }}>{open ? 'Открыто' : getGateBadgeText(4)}</span>
                    </button>
                  );
                })}
              </section>
              <button type="button" disabled={loading} onClick={() => askOracle('/api/v1/runes/draw', { mode: runeMode, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '📜 Пророчество Рун Футарка', `runes_${runeMode}`)} style={goldBtn}>

                {loading ? '✨ Черчу руны...' : '✧ Начертить Руны Старшего Футарка ✧'}
              </button>
            </section>
          )}

          {activeTab === 'iching' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '10px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="yinyang" size={20} /> Книга Перемен (Ицзин)</span></strong>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                {[['daily', 'Совет дня', true], ['business', 'Бизнес', false], ['love', 'Любовь', false]].map(([sp, lbl, isFree]) => {
                  const open = isFree || Boolean(unlocked[`iching_${sp}`]);
                  return (
                    <button key={sp} type="button" style={modePill(spreadType === sp)} onClick={() => {
  const apply = () => { setSpreadType(sp); setIchingCasts([]); checkSealNow(`iching_${sp}`, '/api/v1/iching/draw', { casts: [], spread_type: sp, gender }, '☯️ Манускрипт Книги Перемен'); };
  if (open) apply(); else unlockContentGate({ userId: getUserId(), key: `iching_${sp}`, cost: 4, title: `Ицзин (${lbl})`, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`iching_${sp}`]: true })); apply(); }, onError: (msg) => setError(msg) });

}}
>
                      <span style={{ display: 'block' }}>{lbl}</span>
                      <span style={{ fontSize: '9px', color: open ? '#34d399' : '#c084fc' }}>{open ? 'Открыто' : getGateBadgeText(4)}</span>
                    </button>
                  );
                })}
              </section>
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'moon' },
                    { value: 'man', label: 'Мужчина', icon: 'sun' },
                  ]}
                />
              </div>
              
              <section style={{ background: 'radial-gradient(circle, #1a152b 0%, #090710 100%)', border: '1px solid rgba(226, 194, 117, 0.2)', borderRadius: '16px', boxShadow: 'inset 0 0 15px rgba(0,0,0,0.6)', padding: '14px 12px', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'visible' }}>
                <section style={{ display: 'flex', justifyContent: 'center', gap: '20px', height: '60px', alignItems: 'center', perspective: '900px' }}>
                  {lastCoins.map((side, c) => (
                    <motion.section
                      key={c}
                      animate={
                        coinSpin
                          ? { x: coinFly[c].x, y: coinFly[c].y, rotateX: coinFly[c].rx, rotateY: coinFly[c].ry, rotateZ: coinFly[c].rz, scale: 0.9 }
                          : { x: 0, y: 0, rotateX: 0, rotateY: side === 3 ? 0 : 180, rotateZ: coinFly[c].endRz, scale: 1 }
                      }
                      transition={{ duration: 0.95, ease: [0.4, 0, 0.2, 1] }}
                      style={{ width: '48px', height: '48px', position: 'relative', transformStyle: 'preserve-3d', filter: 'drop-shadow(0 0 6px rgba(226,194,117,0.35))' }}
                    >
                      <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: '50%', background: 'linear-gradient(135deg, #e2c275, #9a7a35)', border: '1.5px solid #b3934b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'serif', color: '#0d0a14', fontWeight: 900, fontSize: '9px' }}>
                        <section style={{ width: '11px', height: '11px', background: '#090710', border: '1px solid #b3934b' }} />
                        <span style={{ position: 'absolute', top: '2px' }}>天</span><span style={{ position: 'absolute', bottom: '2px' }}>地</span>
                        <span style={{ position: 'absolute', left: '4px' }}>元</span><span style={{ position: 'absolute', right: '4px' }}>亨</span>
                      </section>
                      <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: '50%', background: 'linear-gradient(135deg, #a78bfa, #4c1d95)', border: '1.5px solid #e2c275', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'serif', color: titleColor, fontWeight: 900, fontSize: '9px' }}>
                        <section style={{ width: '11px', height: '11px', background: '#090710', border: '1px solid #e2c275' }} />
                        <span style={{ position: 'absolute', left: '5px' }}>陰</span><span style={{ position: 'absolute', right: '5px' }}>柔</span>
                      </section>
                    </motion.section>
                  ))}
                </section>
                {ichingCasts.length < 6 ? (
                  <button type="button" onClick={castIchingCoin} style={goldBtn}>🪙 Бросить монеты [{ichingCasts.length} / 6]</button>
                ) : ichingFixedBanner ? (
                  <motion.section initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} style={{ padding: '12px', borderRadius: '12px', border: '1.5px solid #ffe066', background: 'rgba(255,224,102,0.14)', textAlign: 'center', color: '#fef08a', fontWeight: 700, fontSize: '14px', boxShadow: '0 0 22px rgba(255,224,102,0.3)' }}>
                    Знамение Зафиксировано ✨
                  </motion.section>
                ) : (
                  <button type="button" disabled={loading} onClick={() => askOracle('/api/v1/iching/draw', { casts: ichingCasts, spread_type: spreadType, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '☯️ Манускрипт Книги Перемен', `iching_${spreadType}`)} style={goldBtn}>
                    {loading ? '✨ Читаю гексаграмму...' : '✧ Расшифровать Манускрипт Перемен ✧'}
                  </button>
                )}
              </section>
              <section style={{ display: 'flex', flexDirection: 'column-reverse', gap: '5px' }}>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const val = ichingCasts[i];
                  return (
                    <section key={i} style={{ height: '16px', borderRadius: '5px', background: 'rgba(13,10,22,0.75)', border: '1px solid rgba(167,139,250,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14px' }}>
                      {val ? (val % 2 === 1 ? <span style={{ width: '100%', height: '3px', background: '#ffe066', borderRadius: '2px', boxShadow: '0 0 8px #ffe066' }} /> : <span style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}><i style={{ width: '44%', height: '3px', background: '#c084fc' }} /><i style={{ width: '44%', height: '3px', background: '#c084fc' }} /></span>) : null}
                    </section>
                  );
                })}
              </section>
            </section>
          )}

          {activeTab === 'ramli' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '8px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="hourglass" size={20} /> Песочная Книга (Рамли)</span></strong>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                {[['daily', 'Совет дня', true], ['business', 'Бизнес', false], ['love', 'Любовь', false]].map(([sp, lbl, isFree]) => {
                  const open = isFree || Boolean(unlocked[`ramli_${sp}`]);
                  return (
                    <button key={sp} type="button" style={modePill(spreadType === sp)} onClick={() => {
  const apply = () => { setSpreadType(sp); setRamliClicks([]); checkSealNow(`ramli_${sp}`, '/api/v1/ramli/draw', { clicks: [], spread_type: sp, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '⏳ Свиток Песков Рамли'); };
  if (open) apply(); else unlockContentGate({ userId: getUserId(), key: `ramli_${sp}`, cost: 4, title: `Рамли (${lbl})`, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`ramli_${sp}`]: true })); apply(); }, onError: (msg) => setError(msg) });
}}
>
                      <span style={{ display: 'block' }}>{lbl}</span>
                      <span style={{ fontSize: '9px', color: open ? '#34d399' : '#c084fc' }}>{open ? 'Открыто' : getGateBadgeText(4)}</span>
                    </button>

                  );
                })}
              </section>
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'moon' },
                    { value: 'man', label: 'Мужчина', icon: 'sun' },
                  ]}
                />
              </div>
              
              <OracleVisual type="sand" active={sandBurst} />
              {ramliClicks.length < 16 ? (
                <button type="button" onClick={touchRamliMother} style={{ ...goldBtn, marginBottom: '10px' }}>✨ Коснуться песка [{Math.floor(ramliClicks.length / 4)} / 4]</button>
              ) : (
                <button type="button" disabled={loading} onClick={() => askOracle('/api/v1/ramli/draw', { clicks: ramliClicks, spread_type: spreadType, gender, style: localStorage.getItem('oracle_style') || 'practical' }, '⏳ Свиток Песков Рамли', `ramli_${spreadType}`)} style={{ ...goldBtn, marginBottom: '10px' }}>
                  {loading ? '✨ Читаю знаки песка...' : '✧ Расшифровать Свиток Песков ✧'}
                </button>
              )}
              <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {['Мать I', 'Мать II', 'Мать III', 'Мать IV'].map((lbl, mIdx) => {
                  const slice = ramliClicks.slice(mIdx * 4, mIdx * 4 + 4);
                  return (
                    <section key={lbl} style={{ padding: '8px', borderRadius: '12px', background: 'rgba(13,10,22,0.75)', border: slice.length ? '1px solid rgba(255,224,102,0.4)' : '1px solid rgba(167,139,250,0.18)', textAlign: 'center' }}>
                      <span style={{ fontSize: '10.5px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>{lbl}</span>
                      <section style={{ display: 'flex', justifyContent: 'center', gap: '5px', minHeight: '18px' }}>
                        {slice.map((n, j) => <span key={j} style={{ color: titleColor, fontSize: '13px', fontWeight: 700 }}>{n % 2 === 1 ? '•' : '••'}</span>)}
                      </section>
                    </section>
                  );
                })}
              </section>
            </section>
          )}


          {activeTab === 'stones' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '10px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="crystal" size={20} /> Камни и Талисманы</span></strong>
              <section style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginBottom: '10px' }}>
                {[[1, '🌟 По знаку', true], [2, '🪐 По целям', true], [3, '🔮 Алхимия', false]].map(([lvl, lbl, isFree]) => {
                  const open = isFree || Boolean(unlocked.stones_3);
                  return (
                    <button key={lvl} type="button" onClick={() => { if (open) setStoneLevel(lvl); else unlockContentGate({ userId: getUserId(), key: 'stones_3', cost: 4, title: 'Камни (Алхимия)', unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, stones_3: true })); setStoneLevel(lvl); }, onError: (msg) => setError(msg) }); }} style={{ padding: '8px 4px', borderRadius: '10px', cursor: 'pointer', fontSize: '11.5px', fontWeight: 700, border: stoneLevel === lvl ? '1px solid #ffe066' : '1px solid rgba(255,255,255,0.14)', background: stoneLevel === lvl ? 'rgba(255,224,102,0.2)' : 'rgba(255,255,255,0.04)', color: stoneLevel === lvl ? '#ffe066' : '#cbd5e1' }}>
                      <span style={{ display: 'block' }}>{lbl}</span>
                      <span style={{ fontSize: '9px', color: open ? '#34d399' : '#c084fc' }}>{open ? 'Открыто' : getGateBadgeText(4)}</span>
                    </button>
                  );
                })}
              </section>
              <div style={{ marginBottom: '8px' }}>
                <MagicSelect
                  value={gender}
                  onChange={setGender}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'moon' },
                    { value: 'man', label: 'Мужчина', icon: 'sun' },
                  ]}
                />
              </div>

              {stoneLevel !== 3 ? (
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={stoneSign}
                  onChange={setStoneSign}
                  options={[
                    ['aries', 'Овен'], ['taurus', 'Телец'], ['gemini', 'Близнецы'], ['cancer', 'Рак'],
                    ['leo', 'Лев'], ['virgo', 'Дева'], ['libra', 'Весы'], ['scorpio', 'Скорпион'],
                    ['sagittarius', 'Стрелец'], ['capricorn', 'Козерог'], ['aquarius', 'Водолей'], ['pisces', 'Рыбы'],
                  ].map(([v, n]) => ({ value: v, label: n, icon: v }))}
                />
              </div>
              ) : (
                <section style={{ marginBottom: '8px' }}>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: '8px', marginBottom: '8px' }}>
                    <input type="date" value={stoneBirth.date} onChange={(e) => setStoneBirth({ ...stoneBirth, date: e.target.value })} style={field} />
                    <input type="time" value={stoneBirth.time} onChange={(e) => setStoneBirth({ ...stoneBirth, time: e.target.value })} style={field} />
                  </section>
                  <CityAutocompleteInput value={stoneBirth.city} placeholder="Город рождения..." onChange={(v) => setStoneBirth({ ...stoneBirth, city: v })} onSelectCity={({ city, lat, lon }) => setStoneBirth({ ...stoneBirth, city, lat, lon })} />
                </section>
              )}
              {stoneLevel === 2 && (
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={stoneGoal}
                  onChange={setStoneGoal}
                  options={[
                    { value: 'love', label: 'Любовь и Отношения', icon: 'swan' },
                    { value: 'money', label: 'Деньги и Изобилие', icon: 'money_bag' },
                    { value: 'work', label: 'Работа и Карьера', icon: 'crown' },
                  ]}
                />
              </div>
              )}
              <button type="button" disabled={loading} onClick={() => askOracle('/api/v1/astrology/stones', { level: stoneLevel, sign: stoneSign, gender, goal: stoneGoal, date: stoneBirth.date, time: stoneBirth.time, lat: Number(stoneBirth.lat) || 55.7558, lon: Number(stoneBirth.lon) || 37.6173, style: localStorage.getItem('oracle_style') || 'practical' }, '💎 Манускрипт Литотерапии')}
 style={goldBtn}>
                {loading ? '✨ Настраиваю кристаллы...' : '✧ Пробудить Талисман ✧'}
              </button>
            </section>
          )}

          {activeTab === 'candles' && (
            <section style={{ ...crystalGlass, boxShadow: candleSec > 0 ? `0 0 28px ${candleData.hex}66` : crystalGlass.boxShadow, borderColor: candleSec > 0 ? candleData.hex : undefined }}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '8px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="candle" size={20} /> Магия Свечей и Ароматов</span></strong>
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={candleKey}
                  onChange={(val) => { setCandleKey(val); setCandleSec(0); }}
                  options={[
                    { value: 'money', label: 'Привлечение достатка и успеха', icon: 'money_bag' },
                    { value: 'love', label: 'Любовь, нежность и гармония', icon: 'swan' },
                    { value: 'protect', label: 'Очищение дома и защита', icon: 'shield' },
                    { value: 'calm', label: 'Спокойствие и крепкий сон', icon: 'moon' },
                    { value: 'energy', label: 'Прилив сил и смелость', icon: 'fire' },
                    { value: 'study', label: 'Ясность ума и переговоры', icon: 'star' },
                    { value: 'intuition', label: 'Интуиция и вещие сны', icon: 'ball' },
                    { value: 'health', label: 'Восстановление и обновление', icon: 'lotus' },
                    { value: 'career', label: 'Карьера и статус', icon: 'crown' },
                  ]}
                />
              </div>
              <OracleVisual type="candle" active={candleSec > 0} color={candleData.hex} />
              <p style={{ color: candleData.hex, fontWeight: 700, margin: '0 0 6px', fontSize: '14px' }}>🕯️ {candleData.color}</p>
              <p style={{ margin: '0 0 5px', fontSize: '12.5px' }}>💧 <strong>Масла:</strong> {candleData.aroma}</p>
              <p style={{ margin: '0 0 5px', fontSize: '12.5px' }}>🌿 <strong>Травы:</strong> {candleData.herb}</p>
              <p style={{ margin: '0 0 8px', fontSize: '12.5px' }}>⏳ <strong>Время:</strong> {candleData.time}</p>
              <p style={{ margin: '0 0 10px', padding: '8px 10px', borderRadius: '10px', background: 'rgba(13,10,22,0.7)', borderLeft: `3px solid ${candleData.hex}`, fontStyle: 'italic', fontSize: '12.5px', color: titleColor }}>{candleData.mantra}</p>
              <button type="button" onClick={() => setCandleSec((s) => (s > 0 ? 0 : 60))} style={goldBtn}>
                {candleSec > 0 ? `🔥 Свеча горит... (${candleSec} сек.)` : '🔥 Зажечь свечу намерения (60 сек.)'}
              </button>
            </section>
          )}
          {activeTab === 'mantra' && (
            <section style={{ ...crystalGlass, textAlign: 'center' }}>
              <span style={{ fontSize: '11px', color: '#c4b5fd', letterSpacing: '1px', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>✦ Стихия: {mantraPick[3]} ✦</span>
              <OracleVisual type="mantra" active={breathOn} step={breathStep} />
              <strong style={{ fontSize: '15.5px', color: '#fef08a', display: 'block', marginBottom: '4px' }}>«{mantraPick[0]}»</strong>
              <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 10px' }}>{mantraPick[1]}</p>
              <section style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                <button type="button" onClick={() => setMantraOk(true)} style={{ ...goldBtn, flex: 2, background: mantraOk ? 'rgba(52,211,153,0.22)' : goldBtn.background, color: mantraOk ? '#6ee7b7' : '#fef08a' }}>{mantraOk ? '✅ Принято' : '✨ Принять установку'}</button>
                <button type="button" onClick={() => { setMantraIdx((i) => i + 1); setMantraOk(false); }} style={{ ...field, flex: 1, cursor: 'pointer', fontWeight: 700 }}>🔄 Ещё</button>
              </section>
              <button type="button" onClick={() => setBreathOn((v) => !v)} style={{ ...goldBtn, marginBottom: '10px' }}>{breathOn ? `🧘 ${BREATH_PHASES[breathStep]} • Остановить` : '🧘 Запустить ритм дыхания 4-4-4-4'}</button>
              <p style={{ margin: 0, padding: '8px', borderRadius: '10px', background: 'rgba(255,224,102,0.12)', fontSize: '12.5px', color: titleColor }}>💎 Камень и цвет: <strong>{mantraPick[2]}</strong></p>
            </section>
          )}

          {activeTab === 'ball' && (
            <section style={{ ...crystalGlass, textAlign: 'center' }}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '8px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="ball" size={20} /> Магический Шар Судьбы</span></strong>
              <input type="text" value={ballQ} onChange={(e) => setBallQ(e.target.value)} placeholder="Задай вопрос «Да» или «Нет»..." style={{ ...field, marginBottom: '10px' }} />
              <section onClick={() => { setBallSpin(true); setTimeout(() => { setBallAns(BALL_ANSWERS[Math.floor(Math.random() * BALL_ANSWERS.length)]); setBallSpin(false); }, 550); }} style={{ cursor: 'pointer' }}><OracleVisual type="ball" active={ballSpin} /></section>
              {ballAns && <p style={{ padding: '10px', borderRadius: '12px', background: 'rgba(13,10,22,0.78)', border: '1px solid rgba(255,224,102,0.4)', color: titleColor, fontWeight: 700, fontSize: '13.5px', margin: '0 0 10px' }}>{ballAns}</p>}
              <button type="button" onClick={() => { setBallSpin(true); setTimeout(() => { setBallAns(BALL_ANSWERS[Math.floor(Math.random() * BALL_ANSWERS.length)]); setBallSpin(false); }, 500); }} style={goldBtn}>🔮 Спросить Сферу</button>
            </section>
          )}

          {activeTab === 'tea' && (
            <section style={crystalGlass}>
              <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '8px' }}><span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="tea" size={20} /> Чайный Алхимик</span></strong>
              <div style={{ marginBottom: '10px' }}>
                <MagicSelect
                  value={teaMood}
                  onChange={(val) => { setTeaMood(val); loadTeaRecipe(val, false); }}
                  options={[
                    { value: 'luck', label: 'Удача, достаток и успех в делах', icon: 'sun' },
                    { value: 'focus', label: 'Ясность ума, фокус и концентрация', icon: 'star' },
                    { value: 'calm', label: 'Спокойствие, антистресс и уют', icon: 'moon' },
                    { value: 'love', label: 'Нежность, романтика и гармония', icon: 'swan' },
                    { value: 'intuition', label: 'Глубокая интуиция и вещие сны', icon: 'ball' },
                    { value: 'vitality', label: 'Тонус, драйв и прилив сил', icon: 'fire' },
                    { value: 'shield', label: 'Защита границ и очищение', icon: 'shield' },
                    { value: 'inspire', label: 'Творческое вдохновение и радость', icon: 'sun' },
                    { value: 'insight', label: 'Свежая идея и выход из тупика', icon: 'crystal' },
                    { value: 'ground', label: 'Заземление, опора и уверенность', icon: 'tree' },
                    { value: 'magnet', label: 'Личный магнетизм и харизма', icon: 'crown' },
                    { value: 'detox', label: 'Утреннее обновление и лёгкость', icon: 'tea' },
                  ]}
                />
              </div>

              <OracleVisual type="tea" active={teaSec > 0} />
              {teaRecipe && (() => {
                const elBadge = {
                  fire: ['Огонь • Драйв', 'fire'],
                  water: ['Вода • Интуиция', 'moon'],
                  earth: ['Земля • Опора', 'tree'],
                  air: ['Воздух • Ясность', 'star'],
                  all: ['Гармония Стихий', 'lotus'],
                }[teaRecipe.element || 'all'] || ['Гармония Стихий', 'lotus'];

                return (
                  <section>
                    <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ color: '#34d399', fontSize: '15px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <ThemeIcon name="tea" size={18} />
                        <span>{teaRecipe.title}</span>
                      </strong>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: titleColor, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '99px', padding: '3px 9px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <ThemeIcon name={elBadge[1]} size={13} /> {elBadge[0]}
                      </span>
                    </section>

                    <section style={{ padding: '10px 12px', borderRadius: '12px', background: 'rgba(13,10,22,0.58)', border: '1px solid rgba(52,211,153,0.2)', marginBottom: '8px' }}>
                      <p style={{ margin: '0 0 6px', fontSize: '13px', lineHeight: 1.45 }}><strong style={{ color: '#6ee7b7' }}>Основа:</strong> {teaRecipe.base}</p>
                      <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.45 }}><strong style={{ color: '#fde68a' }}>Специи и травы:</strong> {teaRecipe.spice}</p>
                    </section>

                    <section style={{ margin: '0 0 12px', padding: '10px 12px', borderRadius: '12px', background: 'rgba(13,10,22,0.75)', borderLeft: '3px solid #10b981' }}>
                      <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#34d399', display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                        <ThemeIcon name="lotus" size={14} /> Ритуал заваривания
                      </span>
                      <p style={{ margin: 0, fontSize: '12.5px', lineHeight: 1.5, color: '#e2e8f0' }}>{teaRecipe.ritual}</p>
                    </section>

                    <section style={{ display: 'flex', gap: '8px' }}>
                      <button type="button" onClick={() => setTeaSec((s) => (s > 0 ? 0 : 180))} style={{ ...goldBtn, flex: 2, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        <ThemeIcon name="hourglass" size={16} />
                        <span>{teaSec > 0 ? `Завариваем... ${Math.floor(teaSec / 60)}:${String(teaSec % 60).padStart(2, '0')}` : 'Таймер (3 мин.)'}</span>
                      </button>
                      <button type="button" onClick={() => loadTeaRecipe(teaMood, true)} style={{ ...field, flex: 1, cursor: 'pointer', fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
                        <ThemeIcon name="crystal" size={15} />
                        <span>Другой</span>
                      </button>
                    </section>
                  </section>
                );
              })()}
            </section>
          )}


          {activeTab === 'rituals' && (
            <section style={crystalGlass}>
              {!activeRitualCat ? (
                <section>
                  <strong style={{ fontSize: '16px', color: titleColor, display: 'block', marginBottom: '4px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                      <ThemeIcon name="amulet" size={20} /> Домашние Ритуалы
                    </span>
                  </strong>
                  <span style={{ fontSize: '11.5px', color: '#cbd5e1', display: 'block', marginBottom: '12px' }}>
                    Выбери направление — внутри ждут готовые карточки с практиками
                  </span>
                  <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {ritualCats.map((cat) => (
                      <motion.section
                        key={cat.id}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setActiveRitualCat(cat)}
                        style={{
                          padding: '12px 14px', borderRadius: '14px', cursor: 'pointer',
                          background: 'rgba(13,10,22,0.68)', border: '1px solid rgba(255,224,102,0.22)',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 700, color: '#fff' }}>
                          <ThemeIcon name={cat.icon} size={22} />
                          <span>{cat.title}</span>
                        </span>
                        <span style={{ fontSize: '11.5px', fontWeight: 700, color: titleColor, background: 'rgba(255,255,255,0.06)', padding: '3px 9px', borderRadius: '99px' }}>
                          {cat.count} →
                        </span>
                      </motion.section>
                    ))}
                  </section>
                </section>
              ) : (
                <section>
                  <button
                    type="button"
                    onClick={() => setActiveRitualCat(null)}
                    style={{ ...field, marginBottom: '10px', cursor: 'pointer', fontWeight: 700, color: titleColor, textAlign: 'left' }}
                  >
                    ← К списку тем ритуалов
                  </button>
                  <strong style={{ fontSize: '15.5px', color: titleColor, display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px' }}>
                    <ThemeIcon name={activeRitualCat.icon} size={20} />
                    <span>{activeRitualCat.title}</span>
                  </strong>
                  <span style={{ fontSize: '11.5px', color: '#cbd5e1', display: 'block', marginBottom: '12px' }}>
                    Листай карточки свайпом • нажми на карточку, чтобы увеличить
                  </span>

                  {activeRitualCat.items.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '13px', padding: '20px 0' }}>
                      Новые карточки для этой темы скоро появятся ✨
                    </p>
                  ) : (
                    <section
                      style={{
                        display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '10px',
                        scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch',
                      }}
                    >
                      {activeRitualCat.items.map((relUrl, idx) => {
                        const fullUrl = `${API_BASE}${relUrl}`;
                        return (
                          <motion.section
                            key={relUrl}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setZoomRitualImg(fullUrl)}
                            style={{
                              flex: '0 0 76%', maxWidth: '270px', scrollSnapAlign: 'center',
                              borderRadius: '16px', overflow: 'hidden', cursor: 'pointer',
                              border: '1.5px solid rgba(255,224,102,0.45)',
                              boxShadow: '0 10px 24px rgba(0,0,0,0.55)',
                              background: 'rgba(13,10,22,0.8)', position: 'relative',
                            }}
                          >
                            <img src={fullUrl} alt={`Ритуал ${idx + 1}`} style={{ width: '100%', display: 'block', aspectRatio: '9 / 16', objectFit: 'cover' }} />
                            <span style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(10,8,20,0.78)', color: '#ffe066', fontSize: '10.5px', fontWeight: 700, padding: '3px 8px', borderRadius: '99px', border: '1px solid rgba(255,224,102,0.35)' }}>
                              🔍 Открыть
                            </span>
                          </motion.section>
                        );
                      })}
                    </section>
                  )}
                </section>
              )}
            </section>
          )}



          {error && <section style={{ ...crystalGlass, marginTop: '12px', borderColor: '#f87171', color: '#fecaca', textAlign: 'center' }}>{error}</section>}

          {result?.cards?.length > 0 && (
            <section style={{ marginTop: '14px' }}>
              <span style={{ display: 'block', textAlign: 'center', fontSize: '12px', color: '#fde68a', marginBottom: '10px' }}>✨ Коснись каждой карты, чтобы открыть знамение ✨</span>
              <section style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '12px', perspective: '1000px' }}>
                {result.cards.map((c, idx) => {
                  const isOpen = Boolean(flippedCards[idx]);
                  const frontSrc = c.image_url ? resolveOracleImageUrl(c.image_url, API_BASE) : `${API_BASE}/static/images/default_card.webp`;

                  return (
                    <motion.section
                      key={idx}
                      initial={{ opacity: 0, y: 24, scale: 0.85 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.45, delay: idx * 0.64, ease: 'easeOut' }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleFlipCard(idx, result.cards.length, currentMeta?.title || 'Пророчество')}
                      style={{ width: '104px', textAlign: 'center', cursor: 'pointer' }}
                    >
                      <motion.section
                        animate={{ rotateY: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                        style={{ width: '104px', height: '166px', position: 'relative', transformStyle: 'preserve-3d' }}
                      >
                        <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', borderRadius: '12px', overflow: 'hidden', border: '2px solid #a78bfa', boxShadow: '0 0 14px rgba(167,139,250,0.4)' }}>
                          <img src={getTarotBackUrl(API_BASE, activeTab === 'runes')} alt="Рубашка" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />

                        </section>
                        <section style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden', transform: 'rotateY(180deg)', borderRadius: '12px', overflow: 'hidden', border: '2px solid #ffe066', boxShadow: '0 0 20px rgba(255,224,102,0.55)' }}>
                          <img
                            src={frontSrc}
                            alt={c.name}
                            onError={(e) => {
                              const cur = e.currentTarget.src || '';
                              if (activeTab === 'runes' && !e.currentTarget.dataset.retried) {
                                e.currentTarget.dataset.retried = '1';
                                const fixed = cur
                                  .replace(/(_rev|_reversed|-rev|-reversed)(?=\.\w+$)/i, '')
                                  .replace(/\/(kano|kaunan)\.webp/i, '/kenaz.webp')
                                  .replace(/\/(teiwaz|tyr)\.webp/i, '/tiwaz.webp')
                                  .replace(/\/perth\.webp/i, '/perthro.webp');
                                if (fixed !== cur) {
                                  e.currentTarget.src = fixed;
                                  return;
                                }
                              }
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = `${API_BASE}/static/images/default_card.webp`;
                            }}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: c.is_reversed ? 'rotate(180deg)' : 'none' }}
                          />

                        </section>
                      </motion.section>
                      <span style={{ display: 'block', fontSize: '11px', color: isOpen ? '#ffe066' : 'rgba(255,224,102,0.45)', marginTop: '6px', fontWeight: 700 }}>{isOpen ? c.name : '✦'}</span>
                    </motion.section>
                  );
                })}
              </section>
            </section>
          )}

          {(result?.interpretation || result?.html || result?.data) && (!result?.cards?.length || Object.keys(flippedCards).length >= result.cards.length) && (
            <button type="button" onClick={() => setModalScroll({ title: currentMeta?.title || '📜 Манускрипт Оракула', html: result.interpretation || result.html || result.data })} style={{ ...goldBtn, marginTop: '10px' }}>📜 Открыть пророчество в свитке</button>
          )}
        </section>
      )}

      {sealModal && sealInfo && (
        <section onClick={() => setSealModal(false)} style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(6, 5, 14, 0.78)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '18px' }}>
          <motion.section initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()} style={{ ...crystalGlass, width: '100%', maxWidth: '340px', background: 'rgba(22, 18, 38, 0.96)', border: '1.5px solid rgba(255, 224, 102, 0.65)', textAlign: 'center', padding: '22px 18px' }}>
            <strong style={{ fontSize: '15.5px', color: titleColor, letterSpacing: '0.8px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '10px' }}>
              <ThemeIcon name="star" size={16} /> ЗНАМЕНИЕ ХРАНИТЕЛЯ <ThemeIcon name="star" size={16} />
            </strong>
            <p style={{ fontSize: '14px', color: '#fff', fontWeight: 700, margin: '0 0 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <ThemeIcon name="lock" size={18} />
              <span>{activeTab === 'runes' ? 'Руны' : activeTab === 'iching' ? 'Монеты' : activeTab === 'ramli' ? 'Пески' : 'Карты'} не любят суеты.</span>
            </p>
            <p style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.5, margin: '0 0 16px' }}>
              Печать Хранителя держится ещё <strong style={{ color: titleColor }}>{fmtSec(sealInfo.left_sec)}</strong>.<br />
              {sealInfo.can_unlock ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  Вы можете снять её досрочно за 2 <ThemeIcon name="crystal" size={14} />.
                </span>
              ) : (
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px', flexWrap: 'wrap' }}>
                  Досрочное снятие за 2 <ThemeIcon name="crystal" size={14} /> откроется через <strong style={{ color: titleColor }}>{fmtSec(sealInfo.unlock_in_sec)}</strong>.
                </span>
              )}
            </p>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sealInfo.can_unlock && (
                <button type="button" onClick={() => { setSealModal(false); unlockSealForCrystals(); }} style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <ThemeIcon name="crystal" size={16} />
                  <span>Снять печать за 2</span>
                  <ThemeIcon name="crystal" size={16} />
                </button>
              )}
              <button type="button" onClick={() => setSealModal(false)} style={{ ...goldBtn, background: 'rgba(255,224,102,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <ThemeIcon name="star" size={15} /> Принять
              </button>
            </section>
          </motion.section>
        </section>
      )}


      {zoomRitualImg && (
        <section
          onClick={() => setZoomRitualImg(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 130, background: 'rgba(5, 4, 12, 0.92)',
            backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', padding: '16px',
          }}
        >
          <button
            type="button"
            onClick={() => setZoomRitualImg(null)}
            style={{
              position: 'absolute', top: '16px', right: '16px', width: '38px', height: '38px',
              borderRadius: '50%', border: '1.5px solid rgba(255,224,102,0.6)',
              background: 'rgba(20,16,36,0.9)', color: '#ffe066', fontSize: '18px',
              fontWeight: 700, cursor: 'pointer', zIndex: 135,
            }}
          >
            ✕
          </button>

          <motion.section
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '380px', maxHeight: '78vh', borderRadius: '18px', overflow: 'hidden', border: '1.5px solid rgba(255,224,102,0.55)', boxShadow: '0 20px 50px rgba(0,0,0,0.85)' }}
          >
            <img src={zoomRitualImg} alt="Карточка ритуала" style={{ width: '100%', maxHeight: '78vh', objectFit: 'contain', display: 'block', background: '#0b0816' }} />
          </motion.section>

          <button
            type="button"
            onClick={async (e) => {
              e.stopPropagation();
              try {
                const resp = await fetch(zoomRitualImg);
                const blob = await resp.blob();
                const file = new File([blob], 'ritual_card.webp', { type: blob.type || 'image/webp' });
                if (navigator.canShare && navigator.canShare({ files: [file] })) {
                  await navigator.share({ files: [file], title: 'Ритуал • Книга Теней и Звёзд', text: '✨ Сохрани себе этот ритуал из @yznaigoroskop_bot' });
                  return;
                }
              } catch {}
              const shareUrl = 'https://t.me' + '/share/url?url=' + encodeURIComponent(zoomRitualImg) + '&text=' + encodeURIComponent('✨ Делюсь карточкой ритуала из Книги Теней и Звёзд @yznaigoroskop_bot');
              if (window.Telegram?.WebApp?.openTelegramLink) window.Telegram.WebApp.openTelegramLink(shareUrl);
              else window.open(shareUrl, '_blank');
            }}
            style={{ ...goldBtn, maxWidth: '380px', marginTop: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            <ThemeIcon name="star" size={16} />
            <span>Поделиться карточкой</span>
          </button>
        </section>
      )}




      <ManuscriptModal isOpen={Boolean(modalScroll)} title={modalScroll?.title} html={modalScroll?.html} onClose={() => setModalScroll(null)} />
    </section>
  );
}
