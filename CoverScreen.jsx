import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import '../utils/natal_graph';

const CONSENT_KEY = 'grimoire_terms_accepted_v1';

export default function CoverScreen({ onOpen }) {
  const [agreed, setAgreed] = useState(() => localStorage.getItem(CONSENT_KEY) === '1');
  const [modeLabel, setModeLabel] = useState('Транзит');
  const [advice, setAdvice] = useState('Считываю знамение...');
  const [wheelTheme, setWheelTheme] = useState({
    bg: 'radial-gradient(circle, #130f24 0%, #090710 100%)',
    border: 'rgba(167, 139, 250, 0.3)',
    shadow: '0 0 25px rgba(108, 92, 231, 0.15), inset 0 0 20px rgba(0,0,0,0.6)',
  });
  const [highlightConsent, setHighlightConsent] = useState(false);
  const svgContainerRef = useRef(null);

  useEffect(() => {
    fetch('/api/v1/cover-advice')
      .then((res) => res.json())
      .then((result) => {
        if (result && result.status === 'success' && result.advice) {
          setAdvice(result.advice.replace(/[«»]/g, ''));
        } else {
          setAdvice('Слушайте шепот ветра, в нем скрыты ответы.');
        }
      })
      .catch(() => setAdvice('Слушайте шепот ветра, в нем скрыты ответы.'));

    const randomMode = Math.floor(Math.random() * 3) + 1;
    const rYear = Math.floor(Math.random() * (2005 - 1975 + 1)) + 1975;
    const rMonth = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const rDay = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const rHour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const natalDate = `${rYear}-${rMonth}-${rDay}`;
    const natalTime = `${rHour}:00`;
    const todayStr = new Date().toISOString().split('T')[0];

    const renderIntoCover = (renderFn, ...args) => {
      const container = svgContainerRef.current;
      if (!container || typeof renderFn !== 'function') return;
      const origGetById = document.getElementById;
      document.getElementById = function (id) {
        if (id === 'natal-svg-container' || id === 'transit-svg-container' || id === 'synastry-svg-container') {
          return container;
        }
        return origGetById.call(document, id);
      };
      try {
        container.innerHTML = '';
        renderFn(...args);
      } finally {
        document.getElementById = origGetById;
      }
    };

    if (randomMode === 1) {
      setModeLabel('Натальная');
      setWheelTheme({
        bg: 'radial-gradient(circle, #130f24 0%, #090710 100%)',
        border: 'rgba(167, 139, 250, 0.3)',
        shadow: '0 0 25px rgba(108, 92, 231, 0.15), inset 0 0 20px rgba(0,0,0,0.6)',
      });
      fetch('/api/v1/natal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: natalDate, time: natalTime, gender: 'woman', lat: 55.7558, lon: 37.6173 }),
      })
        .then((res) => res.json())
        .then((res) => { if (res?.status === 'success') renderIntoCover(window.renderNatalChart, res.graph_data); })
        .catch(() => {});
    } else if (randomMode === 2) {
      setModeLabel('Транзит');
      setWheelTheme({
        bg: 'radial-gradient(circle, #0e1a14 0%, #090710 100%)',
        border: 'rgba(16, 185, 129, 0.3)',
        shadow: '0 0 25px rgba(16, 185, 129, 0.15), inset 0 0 20px rgba(0,0,0,0.7)',
      });
      fetch('/api/v1/transit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ natal_date: natalDate, natal_time: natalTime, transit_date: todayStr, gender: 'woman', lat: 55.7558, lon: 37.6173 }),
      })
        .then((res) => res.json())
        .then((res) => { if (res?.status === 'success') renderIntoCover(window.renderTransitChart, res.graph_data, todayStr); })
        .catch(() => {});
    } else {
      setModeLabel('Синастрия');
      setWheelTheme({
        bg: 'radial-gradient(circle, #1c0f1e 0%, #090710 100%)',
        border: 'rgba(167, 139, 250, 0.3)',
        shadow: '0 0 25px rgba(244, 114, 182, 0.15), inset 0 0 20px rgba(0,0,0,0.7)',
      });
      const rYear2 = Math.floor(Math.random() * (2005 - 1975 + 1)) + 1975;
      const rMonth2 = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
      const rDay2 = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
      fetch('/api/v1/synastry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          a_date: natalDate, a_time: natalTime, a_lat: 55.7558, a_lon: 37.6173,
          b_date: `${rYear2}-${rMonth2}-${rDay2}`, b_time: '12:00', b_lat: 55.7558, b_lon: 37.6173,
        }),
      })
        .then((res) => res.json())
        .then((res) => { if (res?.status === 'success') renderIntoCover(window.renderSynastryChart, res.graph_data); })
        .catch(() => {});
    }
  }, []);

  const handleToggleConsent = (checked) => {
    setAgreed(checked);
    if (checked) {
      localStorage.setItem(CONSENT_KEY, '1');
      setHighlightConsent(false);
    } else {
      localStorage.removeItem(CONSENT_KEY);
    }
  };

  const handleOpen = () => {
    if (!agreed) {
      setHighlightConsent(true);
      window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('warning');
      return;
    }
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
    onOpen();
  };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: '-100%' }}
      transition={{ duration: 0.55, ease: 'easeInOut' }}
      style={{
        position: 'fixed', inset: 0, zIndex: 40, background: '#121019',
        padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box',
      }}
    >
      <style>{`
        @keyframes spinCoverWheel { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulseTapGlow { from { opacity: 0.65; text-shadow: 0 0 6px rgba(167, 139, 250, 0.3); } to { opacity: 1; text-shadow: 0 0 14px rgba(226, 194, 117, 0.7); } }
      `}</style>
      <div style={{ width: '100%', maxWidth: '410px', height: '100%', maxHeight: '780px', border: '2px solid rgba(226, 194, 117, 0.55)', borderRadius: '20px', padding: '6px', boxSizing: 'border-box', boxShadow: '0 0 30px rgba(0,0,0,0.85), inset 0 0 20px rgba(226, 194, 117, 0.08)' }}>
        <div style={{ width: '100%', height: '100%', border: '1px solid rgba(226, 194, 117, 0.25)', borderRadius: '15px', padding: '28px 16px 22px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'center', background: 'radial-gradient(circle at 50% 45%, #1a152e 0%, #0d0a16 100%)' }}>
          <div style={{ textAlign: 'center', width: '100%' }}>
            <h1 style={{ fontFamily: "'Cinzel Decorative', serif", fontWeight: 700, fontSize: '18px', color: '#ffe066', textShadow: '0 0 12px rgba(234, 179, 8, 0.45)', margin: '0 0 6px 0' }}>
              Книга Теней и Звезд
            </h1>
            <p style={{ margin: '0 0 6px 0', fontSize: '13px', color: '#94a3b8' }}>Твой личный навигатор по звёздам и судьбе</p>
            <div style={{ color: 'rgba(226, 194, 117, 0.45)', fontSize: '12px', letterSpacing: '4px' }}>✦ 🪐 ✦</div>
          </div>

          <div onClick={handleOpen} style={{ width: '285px', height: '285px', borderRadius: '50%', border: `1px solid ${wheelTheme.border}`, background: wheelTheme.bg, boxShadow: wheelTheme.shadow, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden' }}>
            <div ref={svgContainerRef} style={{ position: 'absolute', inset: '6px', zIndex: 1, animation: 'spinCoverWheel 90s linear infinite' }} />
            <div style={{ position: 'relative', zIndex: 2, width: '124px', height: '124px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(13, 10, 22, 0.94) 65%, rgba(13, 10, 22, 0.4) 100%)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '10px', boxSizing: 'border-box' }}>
              <span style={{ color: '#e2c275', fontSize: '8.5px', textTransform: 'uppercase', letterSpacing: '1.2px', marginBottom: '4px', opacity: 0.75 }}>{modeLabel}</span>
              <p style={{ fontFamily: "'Philosopher', serif", fontStyle: 'italic', fontSize: '10.5px', lineHeight: 1.3, color: '#f3e8ff', margin: 0 }}>{advice}</p>
            </div>
          </div>

          <div onClick={handleOpen} style={{ textAlign: 'center', cursor: 'pointer', width: '100%' }}>
            <div style={{ fontFamily: "'Philosopher', sans-serif", fontSize: '13.5px', color: '#a78bfa', animation: 'pulseTapGlow 2s infinite alternate' }}>
              ✧ Коснитесь знамения, чтобы открыть ✧
            </div>
            <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '12px', padding: '8px 12px', borderRadius: '10px', border: highlightConsent ? '1px solid #ffe066' : '1px solid rgba(226, 194, 117, 0.25)', background: 'rgba(13, 10, 20, 0.75)', boxShadow: highlightConsent ? '0 0 14px rgba(255, 224, 102, 0.45)' : 'none', transition: 'all 0.25s ease' }}>
              <input type="checkbox" id="cover-consent-checkbox" checked={agreed} onChange={(e) => handleToggleConsent(e.target.checked)} style={{ width: '16px', height: '16px', accentColor: '#e2c275', cursor: 'pointer', margin: 0 }} />
              <span onClick={() => handleToggleConsent(!agreed)} style={{ color: '#94a3b8', fontSize: '11.5px', cursor: 'pointer', margin: 0 }}>
                Согласен с <span style={{ color: '#e2c275', textDecoration: 'underline' }}>Условиями и Политикой данных</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
