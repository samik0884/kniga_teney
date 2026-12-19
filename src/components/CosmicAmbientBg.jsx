import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getAppTheme } from '../utils/theme';

const RUNES = [
  ['ᚠ', '12%', '18%', 0], ['ᚢ', '78%', '22%', 1.6], ['ᚦ', '18%', '66%', 3.0],
  ['ᚨ', '80%', '60%', 0.8], ['ᚱ', '48%', '13%', 2.2], ['ᚲ', '11%', '44%', 3.9],
  ['ᚷ', '84%', '40%', 2.7], ['ᚹ', '32%', '80%', 1.2], ['ᛟ', '68%', '76%', 3.5],
  ['ᛊ', '58%', '27%', 4.4],
];

export default function CosmicAmbientBg() {
  const { pathname } = useLocation();
  const [theme, setTheme] = useState(() => getAppTheme());

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const isLight = theme === 'gold';
  const isDarkGold = theme === 'dark-gold';

  const c1 = isLight ? '#9a6b11' : isDarkGold ? '#ffe066' : '#38bdf8';
  const c2 = isLight ? '#7c3aed' : isDarkGold ? '#c084fc' : '#e879f9';
  const cSoft = isLight ? '#b47d14' : isDarkGold ? '#fbbf24' : '#7dd3fc';
  const glow1 = isLight ? 'rgba(180, 125, 20, 0.25)' : isDarkGold ? 'rgba(255, 224, 102, 0.45)' : 'rgba(56, 189, 248, 0.45)';
  const glow2 = isLight ? 'rgba(124, 58, 237, 0.22)' : isDarkGold ? 'rgba(192, 132, 252, 0.4)' : 'rgba(232, 121, 249, 0.42)';

  return (
    <section aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {(pathname.includes('my-day') || pathname.includes('keeper-day')) && (
        <motion.svg viewBox="0 0 400 400" animate={{ rotate: 360 }} transition={{ duration: 75, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', top: '12%', left: '50%', width: '430px', height: '430px', marginLeft: '-215px', opacity: isLight ? 0.24 : 0.38, filter: `drop-shadow(0 0 18px ${glow1})` }}>
          <circle cx="200" cy="200" r="160" fill="none" stroke={c1} strokeWidth="1.8" strokeDasharray="6 6" />
          <circle cx="200" cy="40" r="22" fill={cSoft} />
          <circle cx="200" cy="40" r="34" fill="none" stroke={c1} strokeWidth="1.5" opacity="0.75" />
          <path d="M200 344 A18 18 0 1 0 216 372 A14 14 0 1 1 200 344 Z" fill={c2} />
        </motion.svg>
      )}

      {(pathname.includes('destiny') || pathname.includes('keeper-destiny')) && (
        <motion.svg viewBox="0 0 420 320" animate={{ y: [-10, 10, -10], rotate: [-2, 2, -2] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} style={{ position: 'absolute', top: '13%', right: '-35px', width: '380px', opacity: isLight ? 0.26 : 0.42, filter: `drop-shadow(0 0 22px ${glow2})` }}>
          <defs>
            <radialGradient id="satBody" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor={isLight ? '#f59e0b' : isDarkGold ? '#fef08a' : '#38bdf8'} />
              <stop offset="100%" stopColor={isLight ? '#6d28d9' : '#7c3aed'} />
            </radialGradient>
          </defs>
          <ellipse cx="210" cy="160" rx="190" ry="48" transform="rotate(-22 210 160)" fill="none" stroke={c1} strokeWidth="8" opacity="0.65" />
          <circle cx="210" cy="160" r="72" fill="url(#satBody)" />
          <ellipse cx="210" cy="160" rx="158" ry="36" transform="rotate(-22 210 160)" fill="none" stroke={c2} strokeWidth="3.5" strokeDasharray="12 6" />
        </motion.svg>
      )}

      {(pathname.includes('sign') || pathname.includes('keeper-sign')) && (
        <section style={{ position: 'absolute', inset: 0 }}>
          {RUNES.map(([char, left, top, delay], idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: [0, isLight ? 0.35 : 0.58, 0], scale: [0.9, 1.15, 0.95], y: [0, -16, -28] }}
              transition={{ duration: 6, delay, repeat: Infinity, ease: 'easeInOut' }}
              style={{ position: 'absolute', left, top, fontSize: '42px', fontWeight: 700, color: c1, textShadow: `0 0 20px ${glow1}, 0 0 38px ${glow2}`, fontFamily: 'serif' }}
            >
              {char}
            </motion.span>
          ))}
        </section>
      )}

      {(pathname.includes('relationships') || pathname.includes('keeper-love')) && (
        <motion.svg viewBox="0 0 360 360" animate={{ rotate: -360 }} transition={{ duration: 90, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', top: '17%', left: '50%', width: '380px', marginLeft: '-190px', opacity: isLight ? 0.24 : 0.34, filter: `drop-shadow(0 0 18px ${glow2})` }}>
          <circle cx="150" cy="180" r="110" fill="none" stroke={isLight ? '#db2777' : '#f472b6'} strokeWidth="2.2" />
          <circle cx="210" cy="180" r="110" fill="none" stroke={c1} strokeWidth="2.2" />
        </motion.svg>
      )}

      {(pathname === '/' || pathname.includes('classic') || pathname.includes('profile') || pathname.includes('help-keeper')) && (
        <motion.svg viewBox="0 0 400 400" animate={{ rotate: 360 }} transition={{ duration: 140, repeat: Infinity, ease: 'linear' }} style={{ position: 'absolute', top: '14%', left: '50%', width: '420px', marginLeft: '-210px', opacity: isLight ? 0.22 : 0.3, filter: `drop-shadow(0 0 18px ${glow1})` }}>
          <circle cx="200" cy="200" r="175" fill="none" stroke={c1} strokeWidth="1.6" strokeDasharray="3 7" />
          <circle cx="200" cy="200" r="145" fill="none" stroke={c2} strokeWidth="1.3" />
          <circle cx="200" cy="200" r="95" fill="none" stroke={c1} strokeWidth="1.2" strokeDasharray="8 6" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i * 30 * Math.PI) / 180;
            return <line key={i} x1={200 + Math.cos(a) * 95} y1={200 + Math.sin(a) * 95} x2={200 + Math.cos(a) * 175} y2={200 + Math.sin(a) * 175} stroke={i % 3 === 0 ? c1 : c2} strokeWidth={i % 3 === 0 ? '1.8' : '1'} opacity="0.75" />;
          })}
          <polygon points="200,155 212,200 200,245 188,200" fill="none" stroke={c1} strokeWidth="1.5" />
          <polygon points="155,200 200,188 245,200 200,212" fill="none" stroke={c2} strokeWidth="1.5" />
          <circle cx="200" cy="200" r="8" fill={c1} />
        </motion.svg>
      )}
    </section>
  );
}
