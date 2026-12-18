import { Link, useLocation } from 'react-router-dom';
import ThemeIcon from '../ThemeIcon';

const navItems = [
  { path: '/classic', label: 'Мой День', iconName: 'star' },
  { path: '/my-day', label: 'На каждый день', iconName: 'sun' },
  { path: '/destiny', label: 'Астропроцессор', iconName: 'saturn' },
  { path: '/sign', label: 'Оракул', iconName: 'ball' },
  { path: '/profile', label: 'Профиль', iconName: 'profile' },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      background: 'rgba(13, 10, 24, 0.92)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      borderTop: '1px solid rgba(226, 194, 117, 0.25)',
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
              background: active ? 'rgba(250, 204, 21, 0.14)' : 'transparent',
              border: active ? '1px solid rgba(250, 204, 21, 0.45)' : '1px solid transparent',
              color: active ? '#facc15' : '#94a3b8',
            }}
          >
            <ThemeIcon
              name={item.iconName}
              size={22}
              style={{
                opacity: active ? 1 : 0.72,
                filter: active ? 'drop-shadow(0 0 6px rgba(250, 204, 21, 0.4))' : 'none',
              }}
            />
            <span style={{ fontSize: '10px', fontWeight: active ? 600 : 400, textAlign: 'center', lineHeight: 1.1 }}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
