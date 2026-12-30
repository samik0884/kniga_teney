import { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import './App.css';
import { API_BASE } from './config/api';
import { setGlobalAdFree } from './utils/adsgram';
import { initAppTheme, getAppTheme } from './utils/theme';
import ThemeIcon from './components/ThemeIcon';


import useTelegramWebApp from './hooks/useTelegramWebApp';
import MagicBackdrop from './components/MagicBackdrop';
import MagicEffectsLayer from './components/MagicEffectsLayer';
import CosmicAmbientBg from './components/CosmicAmbientBg';
import CoverScreen from './components/CoverScreen';

import HelpKeeperScreen from './screens/HelpKeeperScreen';
import ClassicDashboardScreen from './screens/ClassicDashboardScreen';
import MyDayScreen from './screens/MyDayScreen';
import DestinyScreen from './screens/DestinyScreen';
import RelationshipsScreen from './screens/RelationshipsScreen';
import SignScreen from './screens/SignScreen';
import ArtifactWorkshopScreen from './screens/ArtifactWorkshopScreen';
import ProfileScreen from './screens/ProfileScreen';
import BottomNav from './components/shared/BottomNav';
import KeeperToolsScreen from './screens/KeeperToolsScreen';


const CLASSIC_PATHS = ['/classic', '/my-day', '/destiny', '/sign', '/profile', '/relationships', '/artifact-workshop'];

function App() {
  useTelegramWebApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [showCover, setShowCover] = useState(true);
  const [classicMode, setClassicMode] = useState(() => sessionStorage.getItem('app_mode') === 'classic');
  const [adFree, setAdFree] = useState(false);
  const [adsEnabled, setAdsEnabled] = useState(() => localStorage.getItem('ads_enabled') !== '0');
  const [hasKeeperKey, setHasKeeperKey] = useState(() => {
    const u = localStorage.getItem('keeper_key_until');
    return Boolean(u && new Date(u) > new Date());
  });
  const [crystals, setCrystals] = useState(0);
  const [lunarDay, setLunarDay] = useState('4');
  const [appTheme, setAppThemeState] = useState(() => initAppTheme());


  useEffect(() => {
    const applyTgChrome = (theme) => {
      const tg = window.Telegram?.WebApp;
      if (!tg) return;
      try {
        const bg = theme === 'gold' ? '#faf6fe' : '#090616';
        tg.setHeaderColor?.(bg);
        tg.setBackgroundColor?.(bg);
      } catch (e) {}
    };

    applyTgChrome(appTheme);
    const onTheme = (e) => {
      const next = e.detail?.theme || getAppTheme();
      setAppThemeState(next);
      applyTgChrome(next);
    };
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);



  const syncHeaderStatus = () => {
    const today = new Date().toISOString().split('T')[0];
    fetch(`${API_BASE}/api/v1/moon-calendar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date: today }),
    })
      .then((r) => r.json())
      .then((res) => {
        const m = String(res?.data || '').match(/(\d+)-й лунный день/i);
        if (m) setLunarDay(m[1]);
      })
      .catch(() => {});

    const tgUser = window.Telegram?.WebApp?.initDataUnsafe?.user;
    const guestId = Number(localStorage.getItem('grimoire_guest_id') || 0);
    const uid = tgUser?.id || guestId;
    if (uid) {
      fetch(`${API_BASE}/api/v1/user/get-balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: uid, username: tgUser?.username || '', first_name: tgUser?.first_name || '' }),
      })
        .then((r) => r.json())
        .then((d) => {        
          if (d?.status === 'ok') {
            setCrystals(d.crystals || 0);
            setAdFree(Boolean(d.ad_free));
            setGlobalAdFree(Boolean(d.ad_free));
            const adsOn = d.ads_enabled !== false;
            setAdsEnabled(adsOn);
            localStorage.setItem('ads_enabled', adsOn ? '1' : '0');
            if (d.keeper_key_until !== undefined) {
              localStorage.setItem('keeper_key_until', d.keeper_key_until || '');
              setHasKeeperKey(Boolean(d.keeper_key_until && new Date(d.keeper_key_until) > new Date()));
            }
            window.dispatchEvent(new CustomEvent('monetization_mode_changed', { detail: { ads_enabled: adsOn } }));
          }
        })
        .catch(() => {});
    }
  };

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      try {
        tg.ready();
        tg.expand();
      } catch (e) {}
    }
    syncHeaderStatus();
  }, []);
  
  useEffect(() => {
    const onBalanceSync = (e) => {
      if (e.detail?.crystals !== undefined) setCrystals(e.detail.crystals);
      if (e.detail?.ad_free !== undefined) setAdFree(e.detail.ad_free);
      if (e.detail?.ad_free !== undefined) setGlobalAdFree(Boolean(e.detail.ad_free));
      if (e.detail?.keeper_key_until !== undefined) {
        localStorage.setItem('keeper_key_until', e.detail.keeper_key_until || '');
        setHasKeeperKey(Boolean(e.detail.keeper_key_until && new Date(e.detail.keeper_key_until) > new Date()));
      }
    };
    window.addEventListener('user_balance_updated', onBalanceSync);
    return () => window.removeEventListener('user_balance_updated', onBalanceSync);
  }, []);

  useEffect(() => {
    let lastSig = '';
    let lastTs = 0;

    const handleGlobalClick = (e) => {
      const target = e.target?.closest?.('button, a, .bento-card, [role="button"], [data-track]');
      if (!target) return;

      const rawLabel =
        target.getAttribute('data-track') ||
        target.querySelector?.('strong, h3')?.textContent ||
        target.textContent ||
        '';

      const cleanAction = rawLabel
        .replace(/[^\p{L}\p{N}\s:→—–-]/gu, '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 64);

      if (!cleanAction || cleanAction.length < 2) return;

      const now = Date.now();
      const sig = `${window.location.pathname}|${cleanAction}`;
      if (sig === lastSig && now - lastTs < 800) return;
      lastSig = sig;
      lastTs = now;

      const uid =
        window.Telegram?.WebApp?.initDataUnsafe?.user?.id ||
        Number(localStorage.getItem('grimoire_guest_id') || 0);

      const payload = JSON.stringify({
        user_id: uid,
        screen: window.location.pathname || '/',
        action: cleanAction,
        theme: getAppTheme(),
      });

      const url = `${API_BASE}/api/v1/analytics/track`;
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([payload], { type: 'application/json' }));
      } else {
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => document.removeEventListener('click', handleGlobalClick, true);
  }, []);


  const isKeeperRoute = location.pathname === '/' || location.pathname.startsWith('/help-keeper') || location.pathname.startsWith('/keeper-');
  const activeClassic = !isKeeperRoute && (classicMode || CLASSIC_PATHS.includes(location.pathname));

  const toggleMode = (toClassic) => {
    setClassicMode(toClassic);
    sessionStorage.setItem('app_mode', toClassic ? 'classic' : 'keeper');
    navigate(toClassic ? '/classic' : '/');
  };
  
    return (
    <section className="app" style={{ position: 'relative', minHeight: '100vh' }}>
      <MagicBackdrop />
      <MagicEffectsLayer />
      <CosmicAmbientBg />

      <AnimatePresence>
        {showCover && <CoverScreen onOpen={() => setShowCover(false)} />}
      </AnimatePresence>

      {!showCover && (
        <section className="app-sticky-header">
          <button onClick={() => navigate(activeClassic ? '/my-day' : '/keeper-day')} className="top-pill-btn">
            <ThemeIcon name="moon" size={16} /> {lunarDay} л.д.
          </button>
          <button onClick={() => navigate('/profile')} className="top-pill-btn" style={{ overflow: 'visible' }}>
            <span className="crystal-bob" style={{ display: 'inline-flex', lineHeight: 1, margin: '-4px 1px -4px -2px' }}>
              <ThemeIcon name="crystal" size={18} />
            </span> {crystals}
          </button>
          <button onClick={() => navigate('/profile')} className="top-pill-btn">
            {adsEnabled ? (
              adFree ? <><ThemeIcon name="shield" size={16} /> Без рекл.</> : <><ThemeIcon name="megaphone" size={16} /> Реклама</>
            ) : (
              hasKeeperKey ? <><ThemeIcon name="key_v2" size={16} /> Ключ</> : <><ThemeIcon name="crystal" size={16} /> + Пополнить</>
            )}
          </button>
          <button
            onClick={() => toggleMode(!activeClassic)}
            className="top-pill-btn top-pill-mode"
          >
            {activeClassic ? <><ThemeIcon name="ball" size={16} /> Хранитель</> : <><ThemeIcon name="book" size={16} /> Книга</>}
          </button>
        </section>
      )}

      <section className="app-content" style={{ position: 'relative', zIndex: 1 }}>
        <Routes>
          <Route path="/" element={<HelpKeeperScreen onOpenClassic={() => toggleMode(true)} />} />
          <Route path="/help-keeper" element={<HelpKeeperScreen onOpenClassic={() => toggleMode(true)} />} />
          <Route path="/classic" element={<ClassicDashboardScreen />} />
          <Route path="/my-day" element={<MyDayScreen isClassic={activeClassic} />} />
          <Route path="/destiny" element={<DestinyScreen isClassic={activeClassic} />} />
          <Route path="/relationships" element={<RelationshipsScreen onBack={() => navigate(activeClassic ? '/destiny' : '/')} />} />
          <Route path="/sign" element={<SignScreen isClassic={activeClassic} />} />
          <Route path="/artifact-workshop" element={<ArtifactWorkshopScreen onBack={() => navigate(activeClassic ? '/sign' : '/')} />} />
          <Route path="/profile" element={<ProfileScreen onBack={() => navigate(activeClassic ? '/classic' : '/')} />} />
          <Route path="/keeper-day" element={<KeeperToolsScreen tool="day" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-destiny" element={<KeeperToolsScreen tool="destiny" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-love" element={<KeeperToolsScreen tool="love" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-sign" element={<KeeperToolsScreen tool="sign" onOpenClassic={() => toggleMode(true)} />} />
	     <Route path="/keeper-talisman" element={<KeeperToolsScreen tool="talisman" onOpenClassic={() => toggleMode(true)} />} />

        </Routes>

        {activeClassic && <BottomNav />}
      </section>
    </section>
  );
}

export default App;
