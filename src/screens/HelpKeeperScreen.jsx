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

  useEffect(() => {
    const onTheme = (e) => setAppThemeState(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const toggleTheme = (nextTheme) => {
    setAppThemeState(setAppTheme(nextTheme));
  };

  const isGold = appTheme === 'gold';

  const glassStyle = isGold
    ? {
        background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.92) 0%, rgba(248, 242, 255, 0.84) 100%)',
        border: '1px solid rgba(180, 125, 20, 0.30)',
        boxShadow: '0 10px 26px -6px rgba(88, 60, 125, 0.12), inset 0 1px 1px rgba(255, 255, 255, 0.9)',
      }
    : {
        background: 'linear-gradient(135deg, rgba(30, 25, 65, 0.72) 0%, rgba(16, 13, 38, 0.82) 100%)',
        borderTop: '1px solid rgba(56, 189, 248, 0.45)',
        borderLeft: '1px solid rgba(168, 85, 247, 0.38)',
        borderRight: '1px solid rgba(255, 255, 255, 0.10)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.10)',
        boxShadow: '0 16px 34px -8px rgba(0, 0, 0, 0.68), inset 0 1px 1px rgba(56, 189, 248, 0.25)',
      };

  const accentGlassStyle = isGold
    ? {
        ...glassStyle,
        background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.88) 0%, rgba(243, 232, 255, 0.88) 100%)',
        border: '1.5px solid rgba(180, 125, 20, 0.48)',
        boxShadow: '0 12px 28px -6px rgba(180, 125, 20, 0.18), inset 0 1px 1px rgba(255, 255, 255, 0.95)',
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

        <div
          style={{
            display: 'inline-flex',
            gap: '6px',
            padding: '4px',
            borderRadius: '999px',
            background: isGold ? 'rgba(255, 255, 255, 0.88)' : 'rgba(15, 11, 28, 0.78)',
            border: isGold ? '1px solid rgba(180, 125, 20, 0.32)' : '1px solid rgba(56, 189, 248, 0.3)',
            boxShadow: isGold ? '0 4px 12px rgba(88, 60, 125, 0.08)' : 'none',
            marginTop: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => toggleTheme('neon')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              background: !isGold ? 'rgba(56, 189, 248, 0.26)' : 'transparent',
              color: !isGold ? '#e0f2fe' : '#6e5b85',
            }}
          >
            <img src="/icons/neon/crystal.png" alt="" style={{ width: 16, height: 16 }} />
            Неон
          </button>
          <button
            type="button"
            onClick={() => toggleTheme('gold')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '12px',
              fontWeight: 600,
              background: isGold ? 'rgba(245, 196, 81, 0.32)' : 'transparent',
              color: isGold ? '#784f08' : '#94a3b8',
            }}
          >
            <img src="/icons/gold/crown.png" alt="" style={{ width: 16, height: 16 }} />
            Золото
          </button>
        </div>
      </div>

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
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ThemeIcon name={card.iconName} size={22} />
                <span>{card.title}</span>
              </h3>
              <p>{card.desc}</p>
            </div>
            <span className="bento-action">{card.action}</span>
          </motion.div>
        ))}
      </div>

      <motion.button
        className="open-full-book-btn"
        style={accentGlassStyle}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => {
          if (onOpenClassic) onOpenClassic();
          else navigate('/my-day');
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <ThemeIcon name="book" size={18} /> Раскрыть Книгу Теней
        </span>
      </motion.button>

      <KeeperGlossaryButton
        style={{
          ...glassStyle,
          width: '100%',
          marginTop: '10px',
          padding: '12px',
          borderRadius: '14px',
          textAlign: 'center',
          color: isGold ? '#8a5d0b' : '#7dd3fc',
          fontSize: '13.5px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      />
    </div>
  );
}
