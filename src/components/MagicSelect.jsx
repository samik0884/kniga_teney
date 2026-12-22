import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeIcon from './ThemeIcon';
import { getAppTheme } from '../utils/theme';

export default function MagicSelect({ value, onChange, options = [], placeholder = 'Выбрать...', style = {} }) {
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [theme, setTheme] = useState(() => getAppTheme());
  const boxRef = useRef(null);

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  const toggleOpen = () => {
    if (!open && boxRef.current) {
      const rect = boxRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUp(spaceBelow < 270);
    }
    setOpen((v) => !v);
  };

  const isLight = theme === 'gold';
  const isDarkGold = theme === 'dark-gold';
  const selected = options.find((o) => String(o.value) === String(value)) || options[0];

  const triggerStyle = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
    padding: '9px 10px',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    boxSizing: 'border-box',
    textAlign: 'left',
    background: isLight ? 'rgba(255, 250, 240, 0.88)' : 'rgba(13, 10, 22, 0.78)',
    border: isLight
      ? '1px solid rgba(138, 93, 11, 0.45)'
      : isDarkGold
      ? '1px solid rgba(255, 224, 102, 0.42)'
      : '1px solid rgba(56, 189, 248, 0.42)',
    color: isLight ? '#241734' : '#ffffff',
    ...style,
  };

  const menuStyle = {
    position: 'absolute',
    ...(openUp ? { bottom: 'calc(100% + 5px)' } : { top: 'calc(100% + 5px)' }),
    left: 0,
    right: 0,
    zIndex: 999,
    maxHeight: '220px',
    overflowY: 'auto',
    borderRadius: '12px',
    padding: '5px',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    background: isLight
      ? 'rgba(253, 248, 240, 0.98)'
      : isDarkGold
      ? 'rgba(18, 12, 26, 0.98)'
      : 'rgba(12, 10, 28, 0.98)',
    border: isLight
      ? '1px solid rgba(138, 93, 11, 0.55)'
      : isDarkGold
      ? '1px solid rgba(255, 224, 102, 0.55)'
      : '1px solid rgba(56, 189, 248, 0.55)',
    boxShadow: '0 14px 34px rgba(0, 0, 0, 0.75)',
  };

  return (
    <div ref={boxRef} style={{ position: 'relative', width: '100%' }}>
      <button type="button" onClick={toggleOpen} style={triggerStyle}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selected?.icon && <ThemeIcon name={selected.icon} size={17} />}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{selected ? selected.label : placeholder}</span>
        </span>
        <span style={{ fontSize: '10px', opacity: 0.75, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.18s', flexShrink: 0 }}>▼</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: openUp ? 6 : -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: openUp ? 6 : -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            style={menuStyle}
          >
            {options.map((opt) => {
              const active = String(opt.value) === String(value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 9px',
                    borderRadius: '8px',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '13px',
                    fontWeight: active ? 700 : 500,
                    background: active
                      ? isLight
                        ? 'rgba(138, 93, 11, 0.16)'
                        : isDarkGold
                        ? 'rgba(255, 224, 102, 0.18)'
                        : 'rgba(56, 189, 248, 0.2)'
                      : 'transparent',
                    color: active
                      ? isLight
                        ? '#8a5d0b'
                        : isDarkGold
                        ? '#ffe066'
                        : '#7dd3fc'
                      : isLight
                      ? '#241734'
                      : '#f1f5f9',
                  }}
                >
                  {opt.icon && <ThemeIcon name={opt.icon} size={17} />}
                  <span style={{ flex: 1 }}>{opt.label}</span>
                  {active && <span style={{ fontSize: '11px' }}>✓</span>}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
