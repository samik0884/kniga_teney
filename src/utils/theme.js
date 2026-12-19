export const THEMES = {
  neon: {
    id: 'neon',
    name: 'Неон',
    icon: 'crystal',
    accent: '#38bdf8',
    secondary: '#e879f9',
  },
  'dark-gold': {
    id: 'dark-gold',
    name: 'Золото',
    icon: 'crown',
    accent: '#fbbf24',
    secondary: '#a855f7',
  },
  gold: {
    id: 'gold',
    name: 'Светлая',
    icon: 'sun',
    accent: '#9a6b11',
    secondary: '#7c3aed',
  },
};

export function getAppTheme() {
  try {
    const saved = localStorage.getItem('app_theme');
    if (saved === 'gold' || saved === 'dark-gold') return saved;
    return 'neon';
  } catch {
    return 'neon';
  }
}

export function setAppTheme(themeId) {
  const valid = themeId === 'gold' || themeId === 'dark-gold' ? themeId : 'neon';
  try {
    localStorage.setItem('app_theme', valid);
  } catch {}
  document.body.classList.remove('theme-neon', 'theme-dark-gold', 'theme-gold');
  document.body.classList.add(`theme-${valid}`);
  window.dispatchEvent(new CustomEvent('app_theme_changed', { detail: { theme: valid } }));
  return valid;
}

export function initAppTheme() {
  return setAppTheme(getAppTheme());
}

export function getThemeIcon(iconName, themeOverride) {
  const current = themeOverride || getAppTheme();
  const folder = current === 'neon' ? 'neon' : current === 'dark-gold' ? 'pure-gold' : 'gold';
  return `/icons/${folder}/${iconName}.png`;
}
