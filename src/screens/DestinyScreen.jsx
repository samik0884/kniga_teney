import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_BASE } from '../config/api';
import PersonPresetSelector from '../components/shared/PersonPresetSelector';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import MatrixOctagramSvg from '../components/MatrixOctagramSvg';
import { showRewardedAd } from '../utils/adsgram';
import { getGateBadgeText, unlockContentGate } from '../utils/monetization';
import ManuscriptModal from '../components/ManuscriptModal';
import SolarWheelSvg from '../components/SolarWheelSvg';
import BaziPillarsCard from '../components/BaziPillarsCard';
import ThemeIcon from '../components/ThemeIcon';
import { FinanceSealSvg, KarmaAxisSvg } from '../components/SacredSealsSvg';
import { getAppTheme } from '../utils/theme';
import MagicSelect from '../components/MagicSelect';





const glassCard = {
  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.015) 100%)',
  backdropFilter: 'blur(5px)',
  WebkitBackdropFilter: 'blur(5px)',
  borderTop: '1px solid rgba(255, 255, 255, 0.52)',
  borderLeft: '1px solid rgba(255, 255, 255, 0.38)',
  borderRight: '1px solid rgba(255, 255, 255, 0.12)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
  borderRadius: '18px',
  padding: '15px',
  boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
};

const inputStyle = {
  background: 'rgba(13, 10, 22, 0.72)',
  border: '1px solid rgba(226, 194, 117, 0.35)',
  borderRadius: '10px',
  padding: '9px 10px',
  color: '#fff',
  fontSize: '13px',
  width: '100%',
  boxSizing: 'border-box',
  outline: 'none',
};

const goldBtn = {
  width: '100%',
  padding: '12px',
  borderRadius: '12px',
  borderTop: '1px solid rgba(255, 235, 150, 0.75)',
  borderLeft: '1px solid rgba(255, 235, 150, 0.5)',
  borderRight: '1px solid rgba(255, 255, 255, 0.1)',
  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
  background: 'linear-gradient(135deg, rgba(255,224,102,0.24), rgba(168,85,247,0.3))',
  color: '#fef08a',
  fontWeight: 700,
  fontSize: '14px',
  cursor: 'pointer',
};

const TABS = [
  { id: 'natal', iconName: 'saturn', title: 'Натальная карта', sub: 'Радикс, планеты, дома и синтез' },
  { id: 'matrix', iconName: 'star', title: 'Матрица Судьбы', sub: 'Октаграмма, арканы личности и рода' },
  { id: 'solar', iconName: 'sun', title: 'Соляр на год', sub: 'Прогноз и 12 сакральных дней' },
  { id: 'transit', iconName: 'fire', title: 'Личные транзиты', sub: 'Влияние планет на сегодня' },
  { id: 'bazi', iconName: 'dragon', title: 'Ба Цзы (Столпы)', sub: 'Восточный сплав сути и удачи' },
  { id: 'finance', iconName: 'coin', title: 'Финансовый код', sub: 'Стратегия капитала и профориентация' },
  { id: 'karma', iconName: 'north_node_v2', title: 'Кармический паспорт', sub: 'Лунные Узлы Раху/Кету и Лилит' },
];

const TRANSIT_HINTS = {
  'Луна': 'Настроение, эмоции и фокус сегодняшнего дня',
  'Солнце': 'Энергия, самореализация и главная тема суток',
  'Меркурий': 'Общение, переговоры, поездки и новости',
  'Венера': 'Чувства, симпатии, красота и денежные потоки',
  'Марс': 'Активность, решительность, напор и конфликты',
  'Юпитер': 'Большие возможности, рост, удача и масштаб',
  'Сатурн': 'Проверка на прочность, порядок и ответственность',
  'Уран': 'Внезапные перемены, инсайты и обновление',
  'Нептун': 'Интуиция, мечты, творчество и иллюзии',
  'Плутон': 'Глубокая трансформация, сила воли и перемены',
};

export default function DestinyScreen({ isClassic = false }) {
  const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
  const [dealDiscount, setDealDiscount] = useState(0);
  const [dealTool, setDealTool] = useState('');

  useEffect(() => {
    const toolParam = searchParams.get('tool');
    const disc = Number(searchParams.get('discount') || 0);
    if (disc > 0 && toolParam) {
      setDealDiscount(disc);
      setDealTool(toolParam);
    }
    if (toolParam && TABS.some((t) => t.id === toolParam)) {
      openTool(toolParam);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const getPdfCost = (toolId, baseCost) => (dealTool === toolId && dealDiscount > 0 ? Math.max(1, baseCost - dealDiscount) : baseCost);
  const renderDealBadge = (toolId) =>
    dealTool === toolId && dealDiscount > 0 ? (
      <span style={{ display: 'inline-block', marginLeft: '8px', background: '#10b981', color: '#090710', padding: '2px 8px', borderRadius: '8px', fontSize: '11px', fontWeight: 800 }}>
        🔥 -{dealDiscount} 💎
      </span>
    ) : null;


  const [formData, setFormData] = useState(() => {
    try {
      const prof = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
      if (prof?.date) {
        return { date: prof.date, time: prof.time || '12:00', gender: prof.gender || 'woman', city: prof.city || '', lat: prof.lat || 55.7558, lon: prof.lon || 37.6173 };
      }
      const saved = JSON.parse(localStorage.getItem('destinyForm') || 'null');
      if (saved) return { city: '', lat: 55.7558, lon: 37.6173, ...saved };
    } catch (e) {}
    return { date: '1993-04-23', time: '12:00', gender: 'woman', city: '', lat: 55.7558, lon: 37.6173 };
  });

  const [activeTab, setActiveTab] = useState(null);
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [adSec, setAdSec] = useState(0);
  const [unlocked, setUnlocked] = useState({});
  const [openChapter, setOpenChapter] = useState(null);
  const [modalScroll, setModalScroll] = useState(null);
  const [openTransitIdx, setOpenTransitIdx] = useState(null);
  const [pdfMsg, setPdfMsg] = useState('');

  const [natalData, setNatalData] = useState(null);
  const [natalGraph, setNatalGraph] = useState(null);
  const [matrixPkg, setMatrixPkg] = useState('base');
  const [matrixHtml, setMatrixHtml] = useState('');
  const [solarData, setSolarData] = useState(null);
  const [solarYear, setSolarYear] = useState(new Date().getFullYear());
  const [solarSigns, setSolarSigns] = useState(null);
  const [transitEvents, setTransitEvents] = useState([]);
  const todayIso = new Date().toISOString().split('T')[0];
  const [transitDate, setTransitDate] = useState(todayIso);
  const [transitPdfYear, setTransitPdfYear] = useState(new Date().getFullYear() + 1);
  const [transitGraph, setTransitGraph] = useState(null);
  const [baziPkg, setBaziPkg] = useState('base');
  const [baziHtml, setBaziHtml] = useState('');
  const [sacredData, setSacredData] = useState(null);
  useEffect(() => {
    localStorage.setItem('destinyForm', JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    if (step !== 'result' || openChapter) return;
    if (activeTab === 'natal' && natalGraph && window.renderNatalChart) {
      window.renderNatalChart(natalGraph);
    }
    if (activeTab === 'transit' && transitGraph && window.renderTransitChart) {
      window.renderTransitChart(transitGraph, transitDate);
    }
  }, [step, activeTab, openChapter, natalGraph, transitGraph, transitDate]);

  const getUserId = () => window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem('grimoire_guest_id') || 0);

  const openTool = (tabId) => {
    setActiveTab(tabId);
    setStep('form');
    setOpenChapter(null);
    setOpenTransitIdx(null);
    setPdfMsg('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const unlockWithAd = async (key, afterFn) => {
    if (unlocked[key]) {
      if (afterFn) afterFn();
      return;
    }
    await showRewardedAd({
      userId: getUserId(),
      adFree: false,
      onProgress: (s) => setAdSec(s),
      onComplete: () => {
        setUnlocked((prev) => ({ ...prev, [key]: true }));
        if (afterFn) afterFn();
      },
    });
  };

  const runCalculation = async (pkgOverride = null) => {
    setLoading(true);
    setStep('result');
    setOpenChapter(null);
    setOpenTransitIdx(null);
    setPdfMsg('');
    const lat = Number(formData.lat) || 55.7558;
    const lon = Number(formData.lon) || 37.6173;

    try {
      if (activeTab === 'natal') {
        const res = await fetch(`${API_BASE}/api/v1/natal`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon, style: localStorage.getItem('oracle_style') || 'practical' }),
        });
        const data = await res.json();
        setNatalData(data?.manuscript || null);
        setNatalGraph(data?.graph_data || null);
      } else if (activeTab === 'matrix') {
        const pkg = pkgOverride || matrixPkg;
        setMatrixPkg(pkg);
        const res = await fetch(`${API_BASE}/api/v1/matrix/${pkg}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, gender: formData.gender, style: localStorage.getItem('oracle_style') || 'practical' }),
        });
        const data = await res.json();
        setMatrixHtml(data?.html || '');
        if (pkgOverride) {
          setModalScroll({
            title: pkg === 'base' ? '⚜️ Матрица: Личность' : pkg === 'material' ? '💰 Матрица: Деньги и Род' : '⏳ Матрица: Прогноз лет',
            html: data?.html || '',
          });
        }


      } else if (activeTab === 'solar') {
        const res = await fetch(`${API_BASE}/api/v1/solar/pro-preview`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon, year: solarYear }),
        });
        const data = await res.json();
        setSolarData(data?.chapters || null);
        setSolarSigns(data?.signs || null);

      
      } else if (activeTab === 'transit') {
        const res = await fetch(`${API_BASE}/api/v1/transit`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ natal_date: formData.date, natal_time: formData.time, transit_date: transitDate, gender: formData.gender, lat, lon, style: localStorage.getItem('oracle_style') || 'practical'
 }),
        });
        const data = await res.json();
        setTransitEvents(data?.top_events || []);
        setTransitGraph(data?.graph_data || null);
        
      } else if (activeTab === 'bazi') {
        const pkg = pkgOverride || baziPkg;
        setBaziPkg(pkg);
        const age = new Date().getFullYear() - (Number((formData.date || '1993').split('-')[0]) || 1993);
        const res = await fetch(`${API_BASE}/api/v1/bazi/${pkg}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ birth_date: formData.date, birth_time: formData.time, gender: formData.gender, current_age: age, style: localStorage.getItem('oracle_style') || 'practical' }),
        });

        const data = await res.json();
        setBaziHtml(data?.html || data?.data || '');
        if (pkgOverride) {
          setModalScroll({
            title: pkg === 'base' ? '🧧 Ба Цзы: Суть' : pkg === 'assets' ? '💼 Ба Цзы: Дела и Карьера' : '⏳ Ба Цзы: Прогноз лет',
            html: data?.html || data?.data || '',
          });
        }

      } else if (activeTab === 'finance' || activeTab === 'karma') {
        const res = await fetch(`${API_BASE}/api/v1/sacred-preview`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: formData.date, time: formData.time, gender: formData.gender, lat, lon }),
        });
        const sacred = await res.json();
        setSacredData(sacred);
        

      }
    } catch (err) {
      console.error('Ошибка расчёта:', err);
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async (endpoint, payload, cost, title) => {
    setLoading(true);
    setPdfMsg('⏳ Сборка и переплёт PDF-манускрипта...');
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, user_id: getUserId(), cost, title, theme: getAppTheme() }),

      });
      const data = await res.json();
      if (!res.ok) {
        setPdfMsg(`⚠️ ${data?.detail || 'Недостаточно кристаллов или ошибка сервера'}`);
        return;
      }
      if (data?.url) {
        setPdfMsg('✅ Манускрипт готов! Открываем файл...');
        const fullUrl = data.url.startsWith('http') ? data.url : `${API_BASE}${data.url}`;
        if (window.Telegram?.WebApp?.openLink) window.Telegram.WebApp.openLink(fullUrl);
        else window.open(fullUrl, '_blank');
      }
    } catch (e) {
      setPdfMsg('⚠️ Ошибка соединения при создании PDF');
    } finally {
      setLoading(false);
    }
  };
  const allTabs = isClassic
    ? [
        ...TABS,
        { id: 'synastry_go', iconName: 'heart', title: 'Синастрия', sub: 'Совместимость и сплав судеб' },
        { id: 'kids_go', iconName: 'star', title: 'Детский гороскоп', sub: 'Таланты и воспитание ребёнка' },
      ]
    : TABS;

  const currentMeta = allTabs.find((t) => t.id === activeTab);
  const needsCity = ['natal', 'solar', 'transit', 'finance', 'karma'].includes(activeTab);
  const needsTime = activeTab !== 'matrix';

  const chaptersMap = {
    ch1: { title: 'Глава I. Ядро Личности и Знаки', html: natalData?.chapter1 },
    ch2: { title: 'Глава II. Любовь, Деньги и Карьера', html: natalData?.chapter2 },
    ch3: { title: 'Глава III. Твоя Суперсила и Зона Роста', html: natalData?.chapter3 },
    s1: { title: 'Часть I. Главный Вектор Года', html: solarData?.ch1 },
    s2: { title: 'Часть II. Дома и События Года', html: solarData?.ch2 },
    s3: { title: 'Часть III. 12 Сакральных Дней', html: solarData?.ch3 },
  };

  const renderChapterButton = (key, iconName, title, sub, isFree) => {
    const isUnlocked = isFree || unlocked[key];
    return (
      <section
        onClick={() => {
          const openIt = () => {
            setOpenChapter(key);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          };
          if (isUnlocked) openIt();
          else unlockContentGate({ userId: getUserId(), key, cost: 3, title, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [key]: true })); openIt(); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) });
        }}
        style={{
          ...glassCard,
          marginBottom: '10px',
          cursor: 'pointer',
          borderColor: isUnlocked ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        <section>
          <strong style={{ color: '#ffe066', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <ThemeIcon name={iconName} size={17} /> {title}
          </strong>
          <span style={{ color: '#cbd5e1', fontSize: '11.5px' }}>{sub}</span>
        </section>

        <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: isUnlocked ? '1px solid #34d399' : '1px solid #a78bfa', color: isUnlocked ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
          {isUnlocked ? 'ОТКРЫТО' : getGateBadgeText(3)}
        </span>
      </section>
    );
  };

  return (
    <section style={{ minHeight: '100vh', padding: '14px 14px 96px', color: '#f3e8ff' }}>
      {adSec > 0 && (
        <section style={{ ...glassCard, position: 'fixed', top: '54px', left: '14px', right: '14px', zIndex: 99, textAlign: 'center', borderColor: '#ffe066', color: '#fef08a', fontWeight: 700 }}>
          📺 Трансляция эфира: осталось {adSec} сек...
        </section>
      )}

      {!activeTab ? (
        <section>
          <section style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            {!isClassic ? (
              <button onClick={() => navigate('/')} style={{ ...glassCard, padding: '8px 14px', borderRadius: '99px', color: '#ffe066', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}>← Назад</button>
            ) : <span style={{ width: '50px' }} />}
            <strong style={{ fontSize: '18px', color: '#ffe066', display: 'inline-flex', alignItems: 'center', gap: '7px' }}><ThemeIcon name="compass" size={20} /> Астропроцессор</strong>
            <span style={{ width: '50px' }} />
          </section>
          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {allTabs.map((t, idx) => (
              <motion.section
                key={t.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => (t.id === 'synastry_go' ? navigate('/relationships?tab=synastry') : t.id === 'kids_go' ? navigate('/relationships?tab=kids') : openTool(t.id))}
                style={{ ...glassCard, gridColumn: idx === 0 || (isClassic && idx === allTabs.length - 1) ? '1 / -1' : 'auto', cursor: 'pointer' }}
              >
                <strong style={{ fontSize: '14.5px', color: '#fff', display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px' }}>
                  <ThemeIcon name={t.iconName} size={20} />
                  <span>{t.title}</span>
                </strong>
                <span style={{ fontSize: '11px', color: 'rgba(243, 232, 255, 0.72)' }}>{t.sub}</span>
              </motion.section>
            ))}
          </section>
        </section>
      ) : openChapter && chaptersMap[openChapter] ? (
        <section>
          <button onClick={() => { setOpenChapter(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} style={{ ...glassCard, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← К натальной карте и главам
          </button>
          <section className="scroll-manuscript">
  <strong style={{ fontSize: '16px', color: '#ffe066', display: 'block', marginBottom: '12px' }}>{chaptersMap[openChapter].title}</strong>
  <section dangerouslySetInnerHTML={{ __html: chaptersMap[openChapter].html || '' }} />
</section>
        </section>
      ) : (
        <section>
          <button onClick={() => setActiveTab(null)} style={{ ...glassCard, width: '100%', padding: '11px', marginBottom: '12px', color: '#ffe066', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer' }}>
            ← Все инструменты раздела
          </button>

          {step === 'form' ? (
            <section style={{ ...glassCard, position: 'relative', zIndex: 20 }}>
              <strong style={{ fontSize: '16px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '10px' }}><ThemeIcon name={currentMeta?.iconName} size={20} /> {currentMeta?.title}</strong>

              <PersonPresetSelector
                label="✨ Выбрать из сохранённых:"
                onSelect={(p) => setFormData({ ...formData, date: p.date, time: p.time, gender: p.gender, city: p.city || '', lat: p.lat, lon: p.lon })}
              />
              <section style={{ display: 'grid', gridTemplateColumns: needsTime ? '1fr 1fr 1fr' : '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} style={inputStyle} />
                {needsTime && <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} style={inputStyle} />}
                <MagicSelect
                  value={formData.gender}
                  onChange={(val) => setFormData({ ...formData, gender: val })}
                  options={[
                    { value: 'woman', label: 'Женщина', icon: 'venus' },
                    { value: 'man', label: 'Мужчина', icon: 'mars' },
                  ]}
                />

              </section>
              {needsCity && (
                <>
                  <section style={{ marginBottom: '8px' }}>
                    <CityAutocompleteInput value={formData.city} onChange={(val) => setFormData({ ...formData, city: val })} onSelectCity={({ city, lat, lon }) => setFormData({ ...formData, city, lat, lon })} />
                  </section>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                    <input type="number" step="0.0001" value={formData.lat} onChange={(e) => setFormData({ ...formData, lat: e.target.value })} placeholder="Широта" style={inputStyle} />
                    <input type="number" step="0.0001" value={formData.lon} onChange={(e) => setFormData({ ...formData, lon: e.target.value })} placeholder="Долгота" style={inputStyle} />
                  </section>
                </>
              )}
              {activeTab === 'transit' && (
                <section style={{ marginBottom: '10px' }}>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#cbd5e1', marginBottom: '4px' }}>Дата транзитного прогноза:</span>
                  <section style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '8px' }}>
                    <input type="date" value={transitDate} onChange={(e) => setTransitDate(e.target.value)} style={inputStyle} />
                    <button type="button" onClick={() => setTransitDate(todayIso)} style={{ ...inputStyle, width: 'auto', padding: '0 14px', borderColor: '#ffe066', color: '#ffe066', fontWeight: 600, cursor: 'pointer' }}>
                      На сегодня
                    </button>
                  </section>
                </section>
              )}

              <button onClick={() => runCalculation()} disabled={loading} style={goldBtn}>
                {loading ? '✨ Считываю сферы...' : '✧ Рассчитать Карту ✧'}
              </button>
            </section>
          ) : (
            <section>
              <section style={{ ...glassCard, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '10px 14px' }}>
                <span style={{ fontSize: '12.5px', color: '#fef08a' }}>
  {activeTab === 'transit' ? `⚡ Транзит на ${transitDate}` : formData.date} {formData.city ? `• ${formData.city}` : ''}
</span>

                <button onClick={() => setStep('form')} style={{ background: 'none', border: '1px solid #ffe066', borderRadius: '8px', color: '#ffe066', padding: '4px 10px', fontSize: '12px', cursor: 'pointer' }}>✎ Изменить</button>
              </section>

              {pdfMsg && <p style={{ textAlign: 'center', fontSize: '13px', color: '#6ee7b7', marginBottom: '10px' }}>{pdfMsg}</p>}

              {loading ? (
                <p style={{ textAlign: 'center', padding: '28px', color: '#ffe066' }}>✨ Астропроцессор вычисляет координаты...</p>
              ) : (
                <section>
                  {activeTab === 'natal' && natalData && (
                    <section>
                      <section id="natal-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 10px' }} />
                      <section
                        style={{
                          ...glassCard,
                          padding: '10px 12px',
                          marginBottom: '12px',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: '8px 14px',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        <span style={{ color: '#ffe066' }}>☉ Планеты — Твои энергии</span>
                        <span style={{ color: '#a78bfa' }}>Asc / MC — Векторы судьбы</span>
                        <span style={{ color: '#ffe066' }}>— Гармония</span>
                        <span style={{ color: '#f87171' }}>- - Вызов</span>
                      </section>

                      {renderChapterButton('ch1', 'sun', 'Глава I. Твоё Ядро (Характер и Душа)', 'Солнце, Луна и первое впечатление (Асцендент)', true)}
                      {renderChapterButton('ch2', 'temple', 'Глава II. Любовь, Деньги и Карьера', 'Венера, Марс, Меркурий и вектор успеха', false)}
                      {renderChapterButton('ch3', 'ball', 'Глава III. Твоя Суперсила и Зона Роста', 'Глубинный синтез стихий и ключи силы', false)}
                      <button onClick={() => downloadPdf('/api/v1/natal/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, getPdfCost('natal', 85), 'Полный Натальный Манускрипт')} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <ThemeIcon name="scroll" size={17} />
                        <span>Натальный Манускрипт (PDF) • {getPdfCost('natal', 85)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('natal')}
                      </button>


                    </section>
                  )}

                  {activeTab === 'matrix' && (
                    <section>
                      <MatrixOctagramSvg dateStr={formData.date} />
                      <section
                        style={{
                          ...glassCard,
                          padding: '10px 12px',
                          marginBottom: '12px',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: '8px 14px',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                    >
                        {[
                          ['#ffe066', 'Центр — Суть'],
                          ['#a78bfa', 'Лево — Личность'],
                          ['#38bdf8', 'Верх — Таланты'],
                          ['#f472b6', 'Право — Деньги и Союз'],
                          ['#f59e0b', 'Низ — Карма'],
                        ].map(([dotColor, lbl]) => (
                          <span key={lbl} style={{ color: dotColor, display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <i style={{ width: 8, height: 8, borderRadius: '50%', background: dotColor, boxShadow: `0 0 6px ${dotColor}`, display: 'inline-block' }} />
                            {lbl}
                          </span>
                        ))}
                    </section>

                      {[
                        ['base', 'crown', 'Часть I. Личность и Потенциал', 'Главный Аркан характера и твой светлый ресурс', true],
                        ['material', 'money_bag', 'Часть II. Деньги, Любовь и Род', 'Финансовый поток, союзы и программы предков', false],
                        ['chronos', 'hourglass', 'Часть III. Предназначение и Прогноз лет', 'Вектор души и энергии текущего года', false],
                      ].map(([id, iconName, title, sub, isFree]) => {
                        const open = isFree || Boolean(unlocked[`m_${id}`]);
                        return (
                          <section
                            key={id}
                          onClick={() => (open ? runCalculation(id) : unlockContentGate({ userId: getUserId(), key: `m_${id}`, cost: 3, title, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`m_${id}`]: true })); runCalculation(id); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) }))}
                          style={{ ...glassCard, marginBottom: '10px', cursor: 'pointer', borderColor: open ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}
                        >
                          <section>
                            <strong style={{ color: '#ffe066', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                              <ThemeIcon name={iconName} size={17} /> {title}
                            </strong>
                            <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{sub}</span>
                          </section>
                          <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: open ? '1px solid #34d399' : '1px solid #a78bfa', color: open ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
                            {open ? 'ОТКРЫТО' : getGateBadgeText(3)}
                          </span>
                          </section>
                        );
                      })}
                      <button onClick={() => downloadPdf('/api/v1/matrix/download-pdf', { date: formData.date, gender: formData.gender, package_id: matrixPkg === 'base' ? 1 : matrixPkg === 'material' ? 2 : 3 }, getPdfCost('matrix', 55), 'Матрица Судьбы (PDF)')} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <ThemeIcon name="scroll" size={17} />
                        <span>Манускрипт Матрицы (PDF) • {getPdfCost('matrix', 55)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('matrix')}
                      </button>


                    </section>
                  )}

                      


                      
                  {activeTab === 'solar' && solarData && (
                    <section>
                      <SolarWheelSvg year={solarYear} signs={solarSigns} />
                      {renderChapterButton('s1', 'sun', 'Часть I. Главный Вектор Года', 'Главная тема года, твоя энергия и главные цели', true)}
                      {renderChapterButton('s2', 'temple', 'Часть II. Любовь, Карьера и Деньги', 'События в отношениях, делах и финансах', false)}
                      {renderChapterButton('s3', 'candle', 'Часть III. 12 Сакральных Дней', 'Календарь 12 дней после дня рождения и гармония души', false)}

                      <button onClick={() => downloadPdf('/api/v1/solar/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3, year: new Date().getFullYear() }, getPdfCost('solar', 70), 'Персональный Соляр на год')} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <ThemeIcon name="sun" size={17} />
                        <span>Солярный Манускрипт (PDF) • {getPdfCost('solar', 70)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('solar')}
                      </button>
                    </section>
                  )}

                  {activeTab === 'transit' && (
                    <section>
                      <section id="transit-svg-container" style={{ width: '100%', maxWidth: '330px', margin: '0 auto 10px' }} />

                      <section
                        style={{
                          ...glassCard,
                          padding: '10px 12px',
                          marginBottom: '12px',
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'center',
                          gap: '8px 14px',
                          fontSize: '12px',
                          fontWeight: 600,
                        }}
                      >
                        <span style={{ color: '#ffe066' }}>☉ Радикс — Твоё Я</span>
                        <span style={{ color: '#34d399' }}>🪐 Транзит — Погода неба</span>
                        <span style={{ color: '#ffe066' }}>— Гармония</span>
                        <span style={{ color: '#f87171' }}>- - Вызов</span>
                      </section>

                      {transitEvents.map((ev, i) => {
                        const trKey = `tr_${transitDate}_${i}`;
                        const isFree = i === 0 || Boolean(unlocked[trKey]);
                        return (
                          <section
                            key={i}
                            onClick={() => {
                              const openTr = () => setModalScroll({ title: `${ev.planet} ➔ ${ev.target || 'Небо'}`, text: ev.text });
                            if (isFree) openTr();
                            else unlockContentGate({ userId: getUserId(), key: trKey, cost: 2, title: `${ev.planet} ➔ ${ev.target || 'Небо'}`, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [trKey]: true })); openTr(); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) });
                            }}
                            style={{
                              ...glassCard,
                              marginBottom: '8px',
                              cursor: 'pointer',
                              borderColor: isFree ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '8px',
                            }}
                          >
                            <section>
                              <strong style={{ color: '#ffe066', fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <ThemeIcon name="fire" size={16} /> {ev.planet} ➔ {ev.target || 'Небо'}
                              </strong>
                              <span style={{ fontSize: '11.5px', color: '#cbd5e1', display: 'block', marginTop: '2px' }}>
                                {TRANSIT_HINTS[ev.planet] || 'Влияние текущей планеты на вашу сферу жизни'}
                              </span>
                            </section>
                            <span
                              style={{
                                padding: '4px 10px',
                                borderRadius: '99px',
                                fontSize: '11px',
                                fontWeight: 700,
                                whiteSpace: 'nowrap',
                                border: isFree ? '1px solid #34d399' : '1px solid #a78bfa',
                                color: isFree ? '#34d399' : '#e9d5ff',
                                background: 'rgba(0,0,0,0.35)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              {isFree ? <><ThemeIcon name="scroll" size={13} /> Читать</> : getGateBadgeText(2)}
                            </span>
                          </section>
                        );
                      })}

                      <section style={{ ...glassCard, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '10px 12px', marginTop: '4px', marginBottom: '10px' }}>
                        <span style={{ fontSize: '12.5px', color: '#cbd5e1', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <ThemeIcon name="calendar" size={16} /> Год PDF-Планера:
                        </span>
                        <div style={{ minWidth: '175px' }}>
                          <MagicSelect
                            value={transitPdfYear}
                            onChange={(val) => setTransitPdfYear(Number(val))}
                            options={[
                              { value: new Date().getFullYear(), label: `${new Date().getFullYear()} год (текущий)`, icon: 'calendar' },
                              { value: new Date().getFullYear() + 1, label: `${new Date().getFullYear() + 1} год (следующий)`, icon: 'star' },
                            ]}
                          />
                        </div>
                      </section>

                      <button
                        onClick={() =>
                          downloadPdf(
                            '/api/v1/transits/download-pdf',
                            { natal_date: formData.date, natal_time: formData.time, target_year: transitPdfYear, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 },
                            getPdfCost('transit', 70),
                            `Годовой Астро-Планер (${transitPdfYear})`
                          )
                        }
                        style={{ ...goldBtn, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}
                      >
                        <ThemeIcon name="calendar" size={17} />
                        <span>Годовой Астро-Планер (PDF) • {getPdfCost('transit', 70)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('transit')}
                      </button>
                    </section>
                  )}

                  {activeTab === 'bazi' && (
                    <section>
                      <BaziPillarsCard dateStr={formData.date} timeStr={formData.time} />
                      {[
                        ['base', 'dragon', 'Часть I. Суть и Элемент Личности', 'Твоя базовая стихия и природный характер', true],
                        ['assets', 'briefcase', 'Часть II. Дела, Карьера и Ресурс', 'Вектор реализации, деньги и сильные качества', false],
                        ['chronos', 'hourglass', 'Часть III. Столпы Удачи и Прогноз лет', 'Смена жизненных тактов и энергии года', false],
                      ].map(([id, iconName, title, sub, isFree]) => {
                        const open = isFree || Boolean(unlocked[`b_${id}`]);
                        return (
                          <section
                            key={id}
                            onClick={() => (open ? runCalculation(id) : unlockContentGate({ userId: getUserId(), key: `b_${id}`, cost: 3, title, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [`b_${id}`]: true })); runCalculation(id); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) }))}
                            style={{ ...glassCard, marginBottom: '10px', cursor: 'pointer', borderColor: open ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}
                          >
                            <section>
                              <strong style={{ color: '#ffe066', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                                <ThemeIcon name={iconName} size={17} /> {title}
                              </strong>
                              <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{sub}</span>
                            </section>

                            <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: open ? '1px solid #34d399' : '1px solid #a78bfa', color: open ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
                              {open ? 'ОТКРЫТО' : getGateBadgeText(3)}
                            </span>
                          </section>
                        );
                      })}
                    </section>
                  )}

                  {activeTab === 'finance' && sacredData && (
                    <section>
                      <FinanceSealSvg signs={sacredData.signs} />
                      {sacredData.signs && (
                        <section style={{ ...glassCard, marginBottom: '12px' }}>
                          <strong style={{ fontSize: '13.5px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <ThemeIcon name="briefcase" size={17} /> Твои денежные ключи в карте:
                          </strong>
                          <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px' }}>
                            <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(255,224,102,0.08)', border: '1px solid rgba(255,224,102,0.25)' }}>
                              <span style={{ color: '#94a3b8', display: 'block', fontSize: '10.5px' }}>☉ Масштаб и успех</span>
                              <strong style={{ color: '#fef08a' }}>Солнце: {sacredData.signs.sun}</strong>
                            </section>
                            <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.25)' }}>
                              <span style={{ color: '#94a3b8', display: 'block', fontSize: '10.5px' }}>♀ Магнит ресурсов</span>
                              <strong style={{ color: '#e9d5ff' }}>Венера: {sacredData.signs.venus}</strong>
                            </section>
                            <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)', gridColumn: '1 / -1' }}>
                              <span style={{ color: '#94a3b8', display: 'block', fontSize: '10.5px' }}>♄ Стратегия и защита капитала</span>
                              <strong style={{ color: '#6ee7b7' }}>Сатурн: {sacredData.signs.saturn}</strong>
                            </section>
                          </section>
                        </section>
                      )}

                      {[
                        ['fin_1', 'money_bag', 'Часть I. Природа Денежного Потока', 'Как именно к тебе приходят деньги и в чём твоя ценность', sacredData.teasers?.finance, true],
                        ['fin_2', 'star', 'Часть II. Денежные Ниши и Рост', 'В каких сферах и ролях раскрывается твой масштаб', sacredData.teasers?.finance_2, false],
                        ['fin_3', 'saturn', 'Часть III. Закон Сатурна и Защита', 'Как избежать финансовых потерь и укрепить капитал', sacredData.teasers?.finance_3, false],
                      ].map(([key, iconName, title, sub, htmlBody, isFree]) => {
                        const open = isFree || Boolean(unlocked[key]);
                        return (
                          <section
                            key={key}
                            onClick={() => {
                              const openIt = () => setModalScroll({ title, html: htmlBody || '' });
                              if (open) openIt();
                              else unlockContentGate({ userId: getUserId(), key, cost: 3, title, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [key]: true })); openIt(); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) });
                            }}
                            style={{ ...glassCard, marginBottom: '10px', cursor: 'pointer', borderColor: open ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}
                          >
                            <section>
                              <strong style={{ color: '#ffe066', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                                <ThemeIcon name={iconName} size={17} /> {title}
                              </strong>
                              <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{sub}</span>
                            </section>
                            <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: open ? '1px solid #34d399' : '1px solid #a78bfa', color: open ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
                              {open ? 'ОТКРЫТО' : getGateBadgeText(3)}
                            </span>
                          </section>
                        );
                      })}

                      <button onClick={() => downloadPdf('/api/v1/finance/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, getPdfCost('finance', 85), 'Финансовый Код Капитала')} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <ThemeIcon name="briefcase" size={17} />
                        <span>Финансовый Код (PDF) • {getPdfCost('finance', 85)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('finance')}
                      </button>
                    </section>
                  )}
                  
                  {activeTab === 'karma' && sacredData && (
                    <section>
                      <KarmaAxisSvg signs={sacredData.signs} />
                      {sacredData.signs && (
                        <section style={{ ...glassCard, marginBottom: '12px' }}>
                          <strong style={{ fontSize: '13.5px', color: '#ffe066', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <ThemeIcon name="north_node_v2" size={17} /> Кармические точки твоей души:
                          </strong>
                          <section style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', fontSize: '12px' }}>
                            <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(255,224,102,0.08)', border: '1px solid rgba(255,224,102,0.28)' }}>
                              <span style={{ color: '#94a3b8', display: 'block', fontSize: '10.5px' }}>☊ Вектор эволюции и главная задача жизни</span>
                              <strong style={{ color: '#fef08a' }}>Северный Узел (Раху): {sacredData.signs.rahu}</strong>
                            </section>
                            <section style={{ padding: '8px 10px', borderRadius: '10px', background: 'rgba(244,114,182,0.08)', border: '1px solid rgba(244,114,182,0.28)' }}>
                              <span style={{ color: '#94a3b8', display: 'block', fontSize: '10.5px' }}>⚸ Зона искушений и скрытых страхов</span>
                              <strong style={{ color: '#f9a8d4' }}>Чёрная Луна (Лилит): {sacredData.signs.lilith}</strong>
                            </section>
                          </section>
                        </section>
                      )}

                      {[
                        ['kar_1', 'compass', 'Часть I. Багаж Прошлого (Кету)', 'Наработанный опыт души и твоя зона привычного комфорта', sacredData.teasers?.karma, true],
                        ['kar_2', 'north_node_v2', 'Часть II. Вектор Будущего (Раху)', 'Главная задача этого воплощения и куда идти для роста', sacredData.teasers?.karma_2, false],
                        ['kar_3', 'moon', 'Часть III. Чёрная Луна (Лилит)', 'Твои скрытые искушения, страхи и как не попасть в ловушку', sacredData.teasers?.karma_3, false],
                      ].map(([key, iconName, title, sub, htmlBody, isFree]) => {
                        const open = isFree || Boolean(unlocked[key]);
                        return (
                          <section
                            key={key}
                            onClick={() => {
                              const openIt = () => setModalScroll({ title, html: htmlBody || '' });
                              if (open) openIt();
                              else unlockContentGate({ userId: getUserId(), key, cost: 3, title, unlockWithAd, onSuccess: () => { setUnlocked((p) => ({ ...p, [key]: true })); openIt(); }, onError: (m) => setPdfMsg(`⚠️ ${m}`) });
                            }}
                            style={{ ...glassCard, marginBottom: '10px', cursor: 'pointer', borderColor: open ? 'rgba(52,211,153,0.4)' : 'rgba(167,139,250,0.35)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}
                          >
                            <section>
                              <strong style={{ color: '#ffe066', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                                <ThemeIcon name={iconName} size={17} /> {title}
                              </strong>
                              <span style={{ color: '#cbd5e1', fontSize: '12px' }}>{sub}</span>
                            </section>
                            <span style={{ padding: '5px 10px', borderRadius: '99px', fontSize: '11px', fontWeight: 700, whiteSpace: 'nowrap', border: open ? '1px solid #34d399' : '1px solid #a78bfa', color: open ? '#34d399' : '#e9d5ff', background: 'rgba(0,0,0,0.35)' }}>
                              {open ? 'ОТКРЫТО' : getGateBadgeText(3)}
                            </span>
                          </section>
                        );
                      })}

                      <button onClick={() => downloadPdf('/api/v1/karma/download-pdf', { date: formData.date, time: formData.time, gender: formData.gender, lat: Number(formData.lat), lon: Number(formData.lon), tz_offset: 3 }, getPdfCost('karma', 70), 'Кармический Паспорт Души')} style={{ ...goldBtn, marginTop: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <ThemeIcon name="north_node_v2" size={17} />
                        <span>Кармический Паспорт (PDF) • {getPdfCost('karma', 70)}</span>
                        <ThemeIcon name="crystal" size={16} />
                        {renderDealBadge('karma')}
                      </button>
                    </section>
                  )}

                  
                </section>
              )}
            </section>
          )}
        </section>
      )}

      <ManuscriptModal
        isOpen={Boolean(openChapter && chaptersMap[openChapter]) || Boolean(modalScroll)}
        title={openChapter ? chaptersMap[openChapter]?.title : modalScroll?.title}
        html={openChapter ? chaptersMap[openChapter]?.html : modalScroll?.html}
        text={modalScroll?.text}
        onClose={() => {
          setOpenChapter(null);
          setModalScroll(null);
        }}
      />
    </section>
  );
}

