import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './HelpKeeperScreen.css';
import { KeeperGlossaryButton } from '../components/TermHint';
import { getAppTheme, setAppTheme } from '../utils/theme';
import ThemeIcon from '../components/ThemeIcon';

const cards = [
  {
    id: 'today',
    iconName: 'sun',
    className: 'wide-top',
    title: 'Что меня ждёт сегодня',
    desc: 'Космический Компас Дня: вектор суток и погода Неба',
    action: 'Открыть →',
    path: '/keeper-day',
  },
  {
    id: 'destiny',
    iconName: 'compass',
    className: 'tall-left',
    title: 'Посмотреть Судьбу',
    desc: 'Ядро Личности, главный Аркан и положение светил',
    action: 'Изучить →',
    path: '/keeper-destiny',
  },
  {
    id: 'love',
    iconName: 'heart',
    className: 'right-top',
    title: 'Отношения',
    desc: 'Экспресс-Код Союза по двум датам рождения',
    action: 'Проверить →',
    path: '/keeper-love',
  },
  {
    id: 'sign',
    iconName: 'ball',
    className: 'right-bottom',
    title: 'Получить знак',
    desc: 'Карта Дня Таро и Магический шар ответов',
    action: 'Спросить →',
    path: '/keeper-sign',
  },
  {
    id: 'talisman',
    iconName: 'metal',
    className: 'accent-bottom',
    title: 'Создать Талисман',
    desc: 'Экспресс-Сигила Дня на обои 1080×1920 в один клик',
    action: 'Создать артефакт →',
    path: '/keeper-talisman',
  },
];

export default function HelpKeeperScreen({ onOpenClassic }) {
  const navigate = useNavigate();
  const [appTheme, setAppThemeState] = useState(() => getAppTheme());
  const [oracleStyle, setOracleStyle] = useState(() => localStorage.getItem('oracle_style') || 'practical');

  useEffect(() => {
    const onTheme = (e) => setAppThemeState(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const toggleTheme = (nextTheme) => {
    setAppThemeState(setAppTheme(nextTheme));
  };

  const isLight = appTheme === 'gold';
  const isDarkGold = appTheme === 'dark-gold';

  const glassStyle = isLight
    ? {
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.52) 0%, rgba(255, 255, 255, 0.18) 100%)',
        borderTop: '1.5px solid rgba(255, 255, 255, 0.95)',
        borderLeft: '1.5px solid rgba(255, 255, 255, 0.85)',
        borderRight: '1px solid rgba(180, 125, 20, 0.25)',
        borderBottom: '1px solid rgba(180, 125, 20, 0.28)',
        boxShadow: '0 16px 32px -8px rgba(72, 44, 110, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.95)',
      }
    : isDarkGold
    ? {
        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.015) 100%)',
        borderTop: '1px solid rgba(255, 255, 255, 0.55)',
        borderLeft: '1px solid rgba(255, 255, 255, 0.4)',
        borderRight: '1px solid rgba(255, 255, 255, 0.12)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(255, 255, 255, 0.45)',
      }
    : {
        background: 'linear-gradient(135deg, rgba(30, 25, 65, 0.72) 0%, rgba(16, 13, 38, 0.82) 100%)',
        borderTop: '1px solid rgba(56, 189, 248, 0.45)',
        borderLeft: '1px solid rgba(168, 85, 247, 0.38)',
        borderRight: '1px solid rgba(255, 255, 255, 0.10)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.10)',
        boxShadow: '0 16px 34px -8px rgba(0, 0, 0, 0.68), inset 0 1px 1px rgba(56, 189, 248, 0.25)',
      };

  const accentGlassStyle = isLight
    ? {
        ...glassStyle,
        background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.65) 0%, rgba(243, 232, 255, 0.45) 100%)',
        border: '1.5px solid rgba(180, 125, 20, 0.45)',
      }
    : isDarkGold
    ? {
        ...glassStyle,
        background: 'linear-gradient(135deg, rgba(255, 224, 102, 0.12) 0%, rgba(168, 85, 247, 0.05) 100%)',
        borderTop: '1px solid rgba(255, 235, 150, 0.8)',
        borderLeft: '1px solid rgba(255, 235, 150, 0.55)',
        boxShadow: '0 20px 40px -8px rgba(226, 194, 117, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.55)',
      }
    : {
        ...glassStyle,
        background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.16) 0%, rgba(168, 85, 247, 0.16) 100%)',
        borderTop: '1px solid rgba(56, 189, 248, 0.72)',
        borderLeft: '1px solid rgba(232, 121, 249, 0.55)',
        boxShadow: '0 18px 36px -8px rgba(56, 189, 248, 0.22), inset 0 1px 2px rgba(255, 255, 255, 0.35)',
      };

  return (
    <div className="help-keeper-container">
      <div className="help-keeper-header" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h1 className="help-keeper-title">Помощь Хранителя Книги Теней</h1>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginTop: '8px', width: '100%' }}>
          <div
            style={{
              display: 'inline-flex',
              gap: '4px',
              padding: '4px',
              borderRadius: '999px',
              background: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(15, 11, 28, 0.78)',
              border: isLight ? '1px solid rgba(180, 125, 20, 0.32)' : '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: isLight ? '0 4px 12px rgba(88, 60, 125, 0.08)' : 'none',
            }}
          >
            <button
              type="button"
              onClick={() => toggleTheme('neon')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: appTheme === 'neon' ? 'rgba(56, 189, 248, 0.26)' : 'transparent',
                color: appTheme === 'neon' ? '#e0f2fe' : isLight ? '#6e5b85' : '#94a3b8',
              }}
            >
              <img src="/icons/neon/crystal.png" alt="" style={{ width: 15, height: 15 }} />
              Неон
            </button>
            <button
              type="button"
              onClick={() => toggleTheme('dark-gold')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: isDarkGold ? 'rgba(251, 191, 36, 0.28)' : 'transparent',
                color: isDarkGold ? '#fef08a' : isLight ? '#6e5b85' : '#94a3b8',
              }}
            >
              <img src="/icons/pure-gold/crown.png" alt="" style={{ width: 15, height: 15 }} />
              Золото
            </button>
            <button
              type="button"
              onClick={() => toggleTheme('gold')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 10px',
                borderRadius: '999px',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: isLight ? 'rgba(245, 196, 81, 0.35)' : 'transparent',
                color: isLight ? '#784f08' : '#94a3b8',
              }}
            >
              <img src="/icons/gold/sun.png" alt="" style={{ width: 15, height: 15 }} />
              Светлая
            </button>
          </div>

          <div
            style={{
              display: 'inline-flex',
              gap: '4px',
              padding: '4px',
              borderRadius: '20px',
              background: isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(15, 11, 28, 0.78)',
              border: isLight ? '1px solid rgba(180, 125, 20, 0.32)' : '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: isLight ? '0 4px 12px rgba(88, 60, 125, 0.08)' : 'none',
            }}
          >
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
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '1px',
                    padding: '5px 12px',
                    borderRadius: '16px',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    background: active
                      ? isLight
                        ? 'rgba(245, 196, 81, 0.35)'
                        : isDarkGold
                        ? 'rgba(251, 191, 36, 0.28)'
                        : 'rgba(56, 189, 248, 0.26)'
                      : 'transparent',
                    color: active
                      ? isLight
                        ? '#784f08'
                        : isDarkGold
                        ? '#fef08a'
                        : '#e0f2fe'
                      : isLight
                      ? '#6e5b85'
                      : '#94a3b8',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11.5px', fontWeight: 700 }}>
                    <ThemeIcon name={ic} size={13} />
                    {lbl}
                  </span>
                  <span style={{ fontSize: '9.5px', fontWeight: 500, opacity: active ? 0.9 : 0.72 }}>
                    {sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <motion.button
        className="open-full-book-btn"
        style={{ ...accentGlassStyle, marginBottom: '10px' }}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          if (onOpenClassic) onOpenClassic();
          else navigate('/my-day');
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <ThemeIcon name="book_v2" size={19} /> Раскрыть Книгу Теней
        </span>
      </motion.button>


      <div className="bento-grid">
        {cards.map((card, index) => (
          <motion.div
            key={card.id}
            className={`bento-card ${card.className}`}
            style={card.id === 'talisman' ? accentGlassStyle : glassStyle}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.07 }}
            whileHover={{ scale: 1.015, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(card.path)}
          >
            <div>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                <ThemeIcon name={card.iconName} size={20} />
                <span>{card.title}</span>
              </h3>
              <p>{card.desc}</p>
            </div>
            <span className="bento-action">{card.action}</span>
          </motion.div>
        ))}
      </div>

      <KeeperGlossaryButton
        style={{
          ...glassStyle,
          width: '100%',
          marginTop: '0px',
          padding: '10px',
          borderRadius: '14px',
          textAlign: 'center',
          color: isLight ? '#8a5d0b' : isDarkGold ? '#fef08a' : '#7dd3fc',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      />
    </div>
  );
}
