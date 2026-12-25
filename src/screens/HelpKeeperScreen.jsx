import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import './HelpKeeperScreen.css';
import { KeeperGlossaryButton } from '../components/TermHint';
import { getAppTheme, setAppTheme } from '../utils/theme';
import ThemeIcon from '../components/ThemeIcon';
import CityAutocompleteInput from '../components/shared/CityAutocompleteInput';
import { API_BASE } from '../config/api';

const ADMIN_TG_ID = 7578047295;
const MASTER_TOOLS = [
  ['natal', 'Натальная карта'],
  ['synastry', 'Синастрия (пара)'],
  ['transits', 'Транзиты на год'],
  ['solar', 'Соляр (прогноз года)'],
  ['matrix', 'Матрица Судьбы'],
  ['karma', 'Карма (Раху и Лилит)'],
];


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

  const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user || {};
  const userId = tgUser.id || Number(localStorage.getItem('grimoire_guest_id') || 0);
  const isAdmin = Number(userId) === ADMIN_TG_ID;
  const savedProfile = JSON.parse(localStorage.getItem('user_birth_data') || '{}');

  const [orderOpen, setOrderOpen] = useState(false);
  const [orderSent, setOrderSent] = useState(false);
  const [orderBusy, setOrderBusy] = useState(false);
  const [myActiveOrder, setMyActiveOrder] = useState(null);
  const [orderError, setOrderError] = useState('');
  const [hasPartner, setHasPartner] = useState(false);

  const openClientOrderModal = async () => {
    setOrderSent(false);
    setOrderError('');
    setOrderOpen(true);
    if (!userId) return;
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-reading/my-active`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId }),
      }).then((r) => r.json());
      setMyActiveOrder(res?.item || null);
    } catch (e) {
      setMyActiveOrder(null);
    }
  };

  const cancelMyOrder = async () => {
    if (!myActiveOrder) return;
    setOrderBusy(true);
    try {
      await fetch(`${API_BASE}/api/v1/custom-reading/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, reading_id: myActiveOrder.id }),
      });
      setMyActiveOrder(null);
    } finally {
      setOrderBusy(false);
    }
  };
  const [orderForm, setOrderForm] = useState({
    name: savedProfile.name || tgUser.first_name || '',
    date: savedProfile.date || '',
    time: savedProfile.time || '12:00',
    city: savedProfile.city || '',
    lat: savedProfile.lat || 55.7558,
    lon: savedProfile.lon || 37.6173,
    partnerName: '',
    partnerDate: '',
    partnerTime: '12:00',
    partnerCity: '',
    partnerLat: 55.7558,
    partnerLon: 37.6173,
    question: '',
  });

  const [masterOpen, setMasterOpen] = useState(false);
  const [readings, setReadings] = useState([]);
  const [activeReq, setActiveReq] = useState(null);
  const [pickedTools, setPickedTools] = useState(['natal', 'transits']);
  const [builtPrompt, setBuiltPrompt] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [starsPrice, setStarsPrice] = useState(150);
  const [masterStatus, setMasterStatus] = useState('');

  const submitCustomOrder = async () => {
    if (!orderForm.question.trim() || !orderForm.date) return;
    setOrderBusy(true);
    setOrderError('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-reading/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          username: tgUser.username || '',
          ...orderForm,
          has_partner: hasPartner,
        }),
      }).then((r) => r.json());
      if (res?.status && res.status !== 'ok') {
        setOrderError(res.message || 'Не удалось отправить заявку');
        return;
      }
      setOrderSent(true);
    } catch (e) {
      setOrderError('Ошибка соединения. Попробуй чуть позже.');
    } finally {
      setOrderBusy(false);
    }
  };

  const openMasterDesk = async () => {
    setMasterOpen(true);
    setActiveReq(null);
    setBuiltPrompt('');
    setMasterStatus('');
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-reading/list`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_id: userId }),
      }).then((r) => r.json());
      setReadings(res?.items || []);
    } catch (e) {
      console.error(e);
    }
  };

  const generateAiPrompt = async () => {
    if (!activeReq) return;
    setMasterStatus('Считаю эфемериды и собираю промпт...');
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-reading/build-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_id: userId, reading_id: activeReq.id, tools: pickedTools }),
      }).then((r) => r.json());
      setBuiltPrompt(res?.prompt || '');
      setMasterStatus('');
    } catch (e) {
      setMasterStatus('Ошибка сборки промпта');
    }
  };

  const sendInvoiceToClient = async () => {
    if (!activeReq || !answerText.trim()) return;
    setMasterStatus('Отправляю счёт клиенту...');
    try {
      const res = await fetch(`${API_BASE}/api/v1/custom-reading/send-invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          admin_id: userId,
          reading_id: activeReq.id,
          answer_text: answerText.trim(),
          stars_price: Number(starsPrice) || 150,
        }),
      }).then((r) => r.json());
      if (res?.status === 'ok') {
        setMasterStatus('✅ Счёт отправлен клиенту в Telegram!');
      } else {
        setMasterStatus(`❌ ${res?.detail || 'Ошибка отправки'}`);
      }
    } catch (e) {
      setMasterStatus('❌ Сбой сети');
    }
  };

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

      <motion.div
        style={{
          ...accentGlassStyle,
          marginTop: '10px',
          padding: '14px 16px',
          borderRadius: '16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
        }}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={openClientOrderModal}
      >
        <div>
          <strong style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '14.5px', color: isLight ? '#784f08' : '#ffe066', marginBottom: '3px' }}>
            <ThemeIcon name="crown" size={19} />
            <span>Индивидуальный разбор от Хранителя</span>
          </strong>
          <span style={{ display: 'block', fontSize: '12px', color: isLight ? '#4a3860' : '#cbd5e1', lineHeight: 1.4 }}>
            Персональный ответ на твой вопрос с ручным анализом карты • до 12–24 ч
          </span>
        </div>
        <span style={{ fontSize: '12.5px', fontWeight: 700, color: isLight ? '#8a5d0b' : '#ffe066', whiteSpace: 'nowrap' }}>
          Заказать →
        </span>
      </motion.div>

      <KeeperGlossaryButton
        style={{
          ...glassStyle,
          width: '100%',
          marginTop: '10px',
          padding: '10px',
          borderRadius: '14px',
          textAlign: 'center',
          color: isLight ? '#8a5d0b' : isDarkGold ? '#fef08a' : '#7dd3fc',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      />

      {isAdmin && (
        <button
          type="button"
          onClick={openMasterDesk}
          style={{
            ...glassStyle,
            width: '100%',
            marginTop: '10px',
            padding: '10px',
            borderRadius: '14px',
            textAlign: 'center',
            color: '#34d399',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
        >
          <ThemeIcon name="key_v2" size={17} />
          <span>Пульт Мастера (Заявки на разбор)</span>
        </button>
      )}

      {orderOpen && (
        <div
          onClick={() => setOrderOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 130, background: 'rgba(6, 4, 14, 0.85)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px', overflowY: 'auto' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '390px', maxHeight: '88vh', overflowY: 'auto', background: isLight ? '#fdf8ff' : '#161224', border: isLight ? '1.5px solid rgba(180,125,20,0.45)' : '1.5px solid rgba(255,224,102,0.45)', borderRadius: '20px', padding: '18px 16px', position: 'relative', color: isLight ? '#241734' : '#f3e8ff' }}
          >
            <button type="button" onClick={() => setOrderOpen(false)} style={{ position: 'absolute', top: '10px', right: '14px', background: 'none', border: 'none', color: '#94a3b8', fontSize: '26px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16.5px', color: isLight ? '#8a5d0b' : '#ffe066', marginBottom: '12px', paddingRight: '24px' }}>
              <ThemeIcon name="crown" size={20} />
              <span>Личный разбор от Хранителя</span>
            </strong>

            {myActiveOrder && !orderSent ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ padding: '12px', borderRadius: '12px', background: isLight ? 'rgba(245,196,81,0.18)' : 'rgba(255,224,102,0.09)', border: '1px solid rgba(226,194,117,0.35)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                    <strong style={{ color: isLight ? '#8a5d0b' : '#ffe066' }}>Активная заявка #{myActiveOrder.id}</strong>
                    <span style={{ color: myActiveOrder.status === 'invoiced' ? '#38bdf8' : '#34d399', fontWeight: 700 }}>
                      {myActiveOrder.status === 'invoiced' ? `Счёт выставлен (${myActiveOrder.stars_price} ⭐)` : 'В работе у Хранителя'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.45 }}>«{myActiveOrder.question}»</p>
                </div>
                <p style={{ margin: 0, fontSize: '12px', opacity: 0.85, lineHeight: 1.45 }}>
                  {myActiveOrder.status === 'invoiced'
                    ? 'Разбор уже готов! Ссылка на оплату отправлена тебе в чат с ботом.'
                    : 'Хранитель уже изучает твою карту. Если вопрос стал неактуален, ты можешь отменить заявку:'}
                </p>
                <button
                  type="button"
                  disabled={orderBusy}
                  onClick={cancelMyOrder}
                  style={{ width: '100%', padding: '10px', borderRadius: '11px', border: '1px solid rgba(248,113,113,0.55)', background: 'rgba(239,68,68,0.14)', color: '#f87171', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}
                >
                  {orderBusy ? 'Отменяю...' : 'Отменить заявку'}
                </button>
              </div>
            ) : orderSent ? (
              <div style={{ textAlign: 'center', padding: '12px 4px' }}>
                <ThemeIcon name="star" size={34} />
                <strong style={{ display: 'block', fontSize: '16px', color: isLight ? '#8a5d0b' : '#ffe066', margin: '8px 0' }}>Заявка передана Хранителю!</strong>
                <p style={{ fontSize: '13px', lineHeight: 1.5, margin: '0 0 14px', opacity: 0.9 }}>
                  Я изучу твою карту и ситуацию. Как только разбор будет готов (обычно в течение 12–24 часов), бот пришлёт уведомление и счёт в этот чат.
                </p>
                <button type="button" onClick={() => setOrderOpen(false)} style={{ width: '100%', padding: '11px', borderRadius: '12px', border: '1px solid #ffe066', background: 'rgba(255,224,102,0.2)', color: isLight ? '#784f08' : '#ffe066', fontWeight: 700, cursor: 'pointer' }}>
                  Понятно
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '9px' }}>
                <input
                  type="text"
                  value={orderForm.name}
                  onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
                  placeholder="Твоё имя"
                  style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '10px', border: '1px solid rgba(226,194,117,0.35)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '13px' }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 105px', gap: '8px' }}>
                  <input
                    type="date"
                    value={orderForm.date}
                    onChange={(e) => setOrderForm({ ...orderForm, date: e.target.value })}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '10px', border: '1px solid rgba(226,194,117,0.35)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '13px' }}
                  />
                  <input
                    type="time"
                    value={orderForm.time}
                    onChange={(e) => setOrderForm({ ...orderForm, time: e.target.value })}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px 10px', borderRadius: '10px', border: '1px solid rgba(226,194,117,0.35)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '13px' }}
                  />
                </div>
                <CityAutocompleteInput
                  value={orderForm.city}
                  placeholder="Город рождения..."
                  onChange={(val) => setOrderForm({ ...orderForm, city: val })}
                  onSelectCity={({ city, lat, lon }) => setOrderForm({ ...orderForm, city, lat, lon })}
                />

                <button
                  type="button"
                  onClick={() => setHasPartner(!hasPartner)}
                  style={{ alignSelf: 'flex-start', background: 'none', border: 'none', color: isLight ? '#6d28d9' : '#c084fc', fontSize: '12px', fontWeight: 700, cursor: 'pointer', padding: '2px 0' }}
                >
                  {hasPartner ? '− Убрать данные второго человека' : '+ Добавить данные партнёра / близкого'}
                </button>

                {hasPartner && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '9px', borderRadius: '11px', background: isLight ? 'rgba(109,40,217,0.06)' : 'rgba(167,139,250,0.08)', border: '1px solid rgba(167,139,250,0.25)' }}>
                    <input
                      type="text"
                      value={orderForm.partnerName}
                      onChange={(e) => setOrderForm({ ...orderForm, partnerName: e.target.value })}
                      placeholder="Имя партнёра / близкого"
                      style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: '9px', border: '1px solid rgba(226,194,117,0.3)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '12.5px' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '8px' }}>
                      <input
                        type="date"
                        value={orderForm.partnerDate}
                        onChange={(e) => setOrderForm({ ...orderForm, partnerDate: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 9px', borderRadius: '9px', border: '1px solid rgba(226,194,117,0.3)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '12.5px' }}
                      />
                      <input
                        type="time"
                        value={orderForm.partnerTime}
                        onChange={(e) => setOrderForm({ ...orderForm, partnerTime: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '8px 9px', borderRadius: '9px', border: '1px solid rgba(226,194,117,0.3)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '12.5px' }}
                      />
                    </div>
                  </div>
                )}

                <textarea
                  rows={4}
                  value={orderForm.question}
                  onChange={(e) => setOrderForm({ ...orderForm, question: e.target.value })}
                  placeholder="Опиши своими словами свой вопрос или ситуацию. Чем понятнее контекст, тем точнее будет разбор..."
                  style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '10px', border: '1px solid rgba(226,194,117,0.35)', background: isLight ? '#fff' : 'rgba(13,10,22,0.8)', color: isLight ? '#241734' : '#fff', fontSize: '13px', resize: 'vertical', fontFamily: 'inherit' }}
                />

                <div style={{ padding: '9px 11px', borderRadius: '10px', background: isLight ? 'rgba(245,196,81,0.18)' : 'rgba(255,224,102,0.09)', border: '1px solid rgba(226,194,117,0.3)', fontSize: '11.5px', lineHeight: 1.45 }}>
                  <strong style={{ color: isLight ? '#8a5d0b' : '#ffe066', display: 'block', marginBottom: '2px' }}>
                    Срок подготовки — до 12–24 часов
                  </strong>
                  <span>Оплата потребуется только после того, как разбор будет полностью готов.</span>
                </div>

                <p style={{ margin: 0, fontSize: '10.5px', lineHeight: 1.4, opacity: 0.72 }}>
                  Разбор носит исключительно информационно-консультативный и развлекательный характер, не является руководством к действию, медицинской, финансовой или юридической рекомендацией. Все решения в своей жизни ты принимаешь самостоятельно. Нажимая «Отправить заявку Хранителю», ты соглашаешься с этими условиями.
                </p>

                {orderError && (
                  <p style={{ margin: 0, padding: '8px 10px', borderRadius: '9px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(248,113,113,0.4)', color: '#f87171', fontSize: '12px', textAlign: 'center' }}>
                    {orderError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={orderBusy || !orderForm.question.trim() || !orderForm.date}
                  onClick={submitCustomOrder}
                  style={{ width: '100%', padding: '11px', borderRadius: '12px', border: '1px solid #ffe066', background: 'linear-gradient(135deg, rgba(255,224,102,0.32), rgba(168,85,247,0.38))', color: isLight ? '#784f08' : '#fef08a', fontWeight: 700, fontSize: '13.5px', cursor: 'pointer', opacity: !orderForm.question.trim() || !orderForm.date ? 0.55 : 1 }}
                >
                  {orderBusy ? 'Отправляю...' : 'Отправить заявку Хранителю'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {masterOpen && isAdmin && (
        <div
          onClick={() => setMasterOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 135, background: 'rgba(6, 4, 14, 0.88)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '14px' }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ width: '100%', maxWidth: '410px', maxHeight: '88vh', overflowY: 'auto', background: '#161224', border: '1.5px solid rgba(52,211,153,0.45)', borderRadius: '20px', padding: '18px 16px', position: 'relative', color: '#f3e8ff' }}
          >
            <button type="button" onClick={() => setMasterOpen(false)} style={{ position: 'absolute', top: '10px', right: '14px', background: 'none', border: 'none', color: '#94a3b8', fontSize: '26px', cursor: 'pointer', lineHeight: 1 }}>×</button>
            <strong style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '16px', color: '#34d399', marginBottom: '12px' }}>
              <ThemeIcon name="key_v2" size={19} />
              <span>Пульт Мастера</span>
            </strong>

            {!activeReq ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {readings.length === 0 ? (
                  <p style={{ fontSize: '13px', color: '#94a3b8', textAlign: 'center', margin: '12px 0' }}>Заявок пока нет.</p>
                ) : (
                  readings.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => {
                        setActiveReq(r);
                        setBuiltPrompt('');
                        setAnswerText(r.answer_text || '');
                        setStarsPrice(r.stars_price || 150);
                        setMasterStatus('');
                      }}
                      style={{ padding: '10px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.14)', cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                        <strong style={{ color: '#ffe066' }}>#{r.id} • {r.name || 'Путник'} ({r.birth_date})</strong>
                        <span style={{ color: ['paid', 'test_paid'].includes(r.status) ? '#34d399' : r.status === 'invoiced' ? '#38bdf8' : ['declined', 'cancelled'].includes(r.status) ? '#f87171' : '#fbbf24', fontWeight: 700 }}>
                          {{ new: 'Новая', invoiced: 'Ждёт оплаты', paid: 'Оплачена', test_paid: 'Тест-выдача', declined: 'Отказ', cancelled: 'Отменена' }[r.status] || r.status}
                        </span>

                      </div>
                      <p style={{ margin: 0, fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.4 }}>{r.question}</p>
                    </div>
                  ))
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button type="button" onClick={() => setActiveReq(null)} style={{ alignSelf: 'flex-start', padding: '5px 10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'transparent', color: '#cbd5e1', fontSize: '12px', cursor: 'pointer' }}>
                  ← Все заявки
                </button>
                <div style={{ padding: '10px', borderRadius: '11px', background: 'rgba(255,255,255,0.04)', fontSize: '12px', lineHeight: 1.45 }}>
                  <strong style={{ color: '#ffe066', display: 'block' }}>{activeReq.name} • {activeReq.birth_date} {activeReq.birth_time} ({activeReq.birth_city})</strong>
                  {activeReq.partner_date && <span style={{ color: '#f9a8d4', display: 'block' }}>Партнёр: {activeReq.partner_name} • {activeReq.partner_date}</span>}
                  <p style={{ margin: '6px 0 0', color: '#fff' }}>{activeReq.question}</p>
                </div>

                <div>
                  <span style={{ display: 'block', fontSize: '11.5px', color: '#94a3b8', marginBottom: '6px' }}>Выбери инструменты для расчёта эфемерид:</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {MASTER_TOOLS.map(([tid, tlbl]) => {
                      const on = pickedTools.includes(tid);
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => setPickedTools(on ? pickedTools.filter((x) => x !== tid) : [...pickedTools, tid])}
                          style={{ padding: '5px 9px', borderRadius: '99px', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer', border: on ? '1px solid #34d399' : '1px solid rgba(255,255,255,0.18)', background: on ? 'rgba(52,211,153,0.2)' : 'transparent', color: on ? '#6ee7b7' : '#cbd5e1' }}
                        >
                          {on ? '✓ ' : ''}{tlbl}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="button" onClick={generateAiPrompt} style={{ padding: '9px', borderRadius: '10px', border: '1px solid #38bdf8', background: 'rgba(56,189,248,0.16)', color: '#7dd3fc', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>
                  Собрать промпт с расчётами для ИИ
                </button>

                {builtPrompt && (
                  <div>
                    <textarea readOnly rows={5} value={builtPrompt} style={{ width: '100%', boxSizing: 'border-box', padding: '8px', borderRadius: '9px', background: '#090710', border: '1px solid rgba(56,189,248,0.35)', color: '#cbd5e1', fontSize: '11.5px' }} />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(builtPrompt);
                        setMasterStatus('📋 Промпт скопирован в буфер!');
                      }}
                      style={{ width: '100%', marginTop: '4px', padding: '7px', borderRadius: '9px', border: '1px solid rgba(255,224,102,0.4)', background: 'rgba(255,224,102,0.12)', color: '#ffe066', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Скопировать промпт для LM Studio
                    </button>
                  </div>
                )}

                <textarea
                  rows={5}
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Вставь сюда готовый разбор от локальной ИИ..."
                  style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '10px', background: '#090710', border: '1px solid rgba(255,224,102,0.35)', color: '#fff', fontSize: '12.5px' }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    value={starsPrice}
                    onChange={(e) => setStarsPrice(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '10px', background: '#090710', border: '1px solid rgba(255,224,102,0.35)', color: '#ffe066', fontWeight: 700, fontSize: '13px' }}
                  />
                  <button type="button" onClick={sendInvoiceToClient} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #ffe066', background: 'linear-gradient(135deg, rgba(255,224,102,0.3), rgba(52,211,153,0.3))', color: '#fef08a', fontWeight: 700, fontSize: '12.5px', cursor: 'pointer' }}>
                    Отправить счёт ({starsPrice} ⭐)
                  </button>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    if (!activeReq || !answerText.trim()) return;
                    setMasterStatus('Тестовая отправка...');
                    await fetch(`${API_BASE}/api/v1/custom-reading/test-deliver`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ admin_id: userId, reading_id: activeReq.id, answer_text: answerText.trim() }),
                    });
                    setMasterStatus('✅ Тестовый разбор отправлен без оплаты!');
                  }}
                  style={{ padding: '8px', borderRadius: '10px', border: '1px dashed rgba(167,139,250,0.5)', background: 'rgba(167,139,250,0.12)', color: '#e9d5ff', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
                >
                  Тест: выдать без оплаты
                </button>

                {masterStatus && <p style={{ margin: 0, fontSize: '12px', color: '#34d399', textAlign: 'center' }}>{masterStatus}</p>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
