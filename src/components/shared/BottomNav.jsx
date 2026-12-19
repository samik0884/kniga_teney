import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ThemeIcon from '../ThemeIcon';
import { getAppTheme } from '../../utils/theme';

const navItems = [
  { path: '/classic', label: 'Мой День', iconName: 'star' },
  { path: '/my-day', label: 'На каждый день', iconName: 'sun' },
  { path: '/destiny', label: 'Астропроцессор', iconName: 'saturn' },
  { path: '/sign', label: 'Оракул', iconName: 'ball' },
  { path: '/profile', label: 'Профиль', iconName: 'profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const [theme, setTheme] = useState(() => getAppTheme());

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const isGold = theme === 'gold';

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      background: isGold ? 'rgba(252, 248, 255, 0.94)' : 'rgba(11, 9, 26, 0.92)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderTop: isGold ? '1px solid rgba(180, 125, 20, 0.28)' : '1px solid rgba(56, 189, 248, 0.28)',
      boxShadow: isGold ? '0 -4px 16px rgba(88, 60, 125, 0.08)' : '0 -4px 20px rgba(0, 0, 0, 0.5)',
      padding: '6px 4px 10px',
    }}>
      {navItems.map((item) => {
        const active = location.pathname === item.path;
        return (
          <Link
            key={item.path}
            to={item.path}
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '4px',
              padding: '5px 2px',
              borderRadius: '12px',
              background: active
                ? (isGold ? 'rgba(245, 196, 81, 0.24)' : 'rgba(56, 189, 248, 0.16)')
                : 'transparent',
              border: active
                ? (isGold ? '1px solid rgba(180, 125, 20, 0.45)' : '1px solid rgba(56, 189, 248, 0.48)')
                : '1px solid transparent',
              color: active
                ? (isGold ? '#8a5d0b' : '#38bdf8')
                : (isGold ? '#6e5b85' : '#94a3b8'),
            }}
          >
            <ThemeIcon
              name={item.iconName}
              size={22}
              style={{
                opacity: active ? 1 : (isGold ? 0.82 : 0.72),
                filter: active
                  ? (isGold ? 'drop-shadow(0 1px 4px rgba(180, 125, 20, 0.35))' : 'drop-shadow(0 0 6px rgba(56, 189, 248, 0.5))')
                  : 'none',
              }}
            />
            <span style={{ fontSize: '10px', fontWeight: active ? 700 : 500, textAlign: 'center', lineHeight: 1.1 }}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
