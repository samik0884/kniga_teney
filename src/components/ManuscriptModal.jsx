import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAppTheme } from '../utils/theme';

export default function ManuscriptModal({ isOpen, title, html, text, cards, footer, onClose }) {
  const [theme, setTheme] = useState(() => getAppTheme());

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  const rawContent = html || text || '';
  const isHtmlString = typeof rawContent === 'string' && /<[a-z][\s\S]*>/i.test(rawContent);

  const isLight = theme === 'gold';
  const isNeon = theme === 'neon';

  const modalBoxStyle = isLight
    ? {
        width: '100%',
        maxWidth: '520px',
        margin: '0 auto',
        background: 'radial-gradient(ellipse at center, #fffdf9 0%, #f5ecdc 100%)',
        border: '1.5px solid rgba(180, 125, 20, 0.55)',
        borderRadius: '18px',
        padding: '18px 16px',
        color: '#2b1d0e',
        fontSize: '14.5px',
        lineHeight: 1.65,
        boxShadow: '0 20px 44px rgba(74, 53, 16, 0.24), inset 0 0 22px rgba(212, 175, 55, 0.16)',
      }
    : isNeon
    ? {
        width: '100%',
        maxWidth: '520px',
        margin: '0 auto',
        background: 'linear-gradient(165deg, rgba(22, 19, 52, 0.98) 0%, rgba(10, 8, 26, 0.98) 100%)',
        border: '1.5px solid rgba(56, 189, 248, 0.55)',
        borderRadius: '18px',
        padding: '18px 16px',
        color: '#f4f1ff',
        fontSize: '14.5px',
        lineHeight: 1.65,
        boxShadow: '0 24px 48px rgba(0, 0, 0, 0.85), 0 0 24px rgba(56, 189, 248, 0.22)',
      }
    : {
        width: '100%',
        maxWidth: '520px',
        margin: '0 auto',
        background: 'linear-gradient(165deg, rgba(28, 20, 48, 0.98) 0%, rgba(15, 11, 28, 0.98) 100%)',
        border: '1.5px solid rgba(255, 224, 102, 0.55)',
        borderRadius: '18px',
        padding: '18px 16px',
        color: '#f3e8ff',
        fontSize: '14.5px',
        lineHeight: 1.65,
        boxShadow: '0 24px 48px rgba(0, 0, 0, 0.8), 0 0 24px rgba(168, 85, 247, 0.25)',
      };

  const titleColor = isLight ? '#8a5d0b' : isNeon ? '#7dd3fc' : '#ffe066';
  const textColor = isLight ? '#2b1d0e' : '#f3e8ff';
  const headerBg = isLight ? 'rgba(253, 248, 238, 0.96)' : isNeon ? 'rgba(16, 14, 38, 0.96)' : 'rgba(24, 17, 42, 0.96)';
  const headerBorder = isLight ? 'rgba(180, 125, 20, 0.35)' : isNeon ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 224, 102, 0.35)';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: isLight ? 'rgba(42, 28, 64, 0.45)' : 'rgba(6, 4, 14, 0.88)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            padding: '58px 12px 36px',
            overflowY: 'auto',
          }}
        >
          <motion.section
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.24 }}
            onClick={(e) => e.stopPropagation()}
            className="scroll-manuscript"
            style={modalBoxStyle}
          >
            <section
              style={{
                position: 'sticky',
                top: 0,
                zIndex: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                paddingBottom: '10px',
                marginBottom: '12px',
                borderBottom: `1px dashed ${headerBorder}`,
                background: headerBg,
              }}
            >
              <strong style={{ fontSize: '16px', color: titleColor, lineHeight: 1.3 }}>
                {title || '📜 Свиток Книги Теней'}
              </strong>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть свиток"
                style={{
                  width: '30px',
                  height: '30px',
                  flexShrink: 0,
                  borderRadius: '50%',
                  background: isLight ? 'rgba(180, 125, 20, 0.14)' : 'rgba(255, 224, 102, 0.14)',
                  border: `1px solid ${titleColor}`,
                  color: titleColor,
                  fontSize: '14px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                ✕
              </button>
            </section>

            {Array.isArray(cards) && cards.length > 0 && (
              <section style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                {cards.map((c, i) => (
                  <span
                    key={i}
                    style={{
                      padding: '6px 10px',
                      borderRadius: '10px',
                      background: isLight ? 'rgba(245, 196, 81, 0.25)' : 'rgba(255,224,102,0.15)',
                      border: `1px solid ${headerBorder}`,
                      color: titleColor,
                      fontSize: '13px',
                    }}
                  >
                    {typeof c === 'string' ? c : c.name || c.title} {c.reversed ? '(пер.)' : ''}
                  </span>
                ))}
              </section>
            )}

            {isHtmlString ? (
              <section className="scroll-body-html" style={{ color: textColor }} dangerouslySetInnerHTML={{ __html: rawContent }} />
            ) : (
              <p style={{ whiteSpace: 'pre-wrap', margin: 0, color: textColor }}>{rawContent}</p>
            )}

            {footer && <section style={{ marginTop: '14px' }}>{footer}</section>}
          </motion.section>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
