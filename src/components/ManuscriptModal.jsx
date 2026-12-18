import { motion, AnimatePresence } from 'framer-motion';

export default function ManuscriptModal({ isOpen, title, html, text, cards, footer, onClose }) {
  const rawContent = html || text || '';
  const isHtmlString = typeof rawContent === 'string' && /<[a-z][\s\S]*>/i.test(rawContent);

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
            background: 'rgba(6, 4, 14, 0.88)',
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
            style={{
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
            }}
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
                borderBottom: '1px dashed rgba(255, 224, 102, 0.35)',
                background: 'rgba(24, 17, 42, 0.96)',
              }}
            >
              <strong style={{ fontSize: '16px', color: '#ffe066', lineHeight: 1.3 }}>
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
                  background: 'rgba(255, 224, 102, 0.14)',
                  border: '1px solid rgba(255, 224, 102, 0.55)',
                  color: '#ffe066',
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
                      background: 'rgba(255,224,102,0.15)',
                      border: '1px solid rgba(255,224,102,0.45)',
                      color: '#fef08a',
                      fontSize: '13px',
                    }}
                  >
                    {typeof c === 'string' ? c : c.name || c.title} {c.reversed ? '(пер.)' : ''}
                  </span>
                ))}
              </section>
            )}

            {isHtmlString ? (
              <section style={{ color: '#f3e8ff' }} dangerouslySetInnerHTML={{ __html: rawContent }} />
            ) : (
              <p style={{ whiteSpace: 'pre-wrap', margin: 0, color: '#f3e8ff' }}>{rawContent}</p>
            )}

            {footer && <section style={{ marginTop: '14px' }}>{footer}</section>}
          </motion.section>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
