export const THEMES = {
  neon: {
    id: 'neon',
    name: 'Неоновый Астрал',
    icon: 'crystal',
    accent: '#c084fc',
    secondary: '#38bdf8',
  },
  gold: {
    id: 'gold',
    name: 'Золотой Гримуар',
    icon: 'crown',
    accent: '#fbbf24',
    secondary: '#a855f7',
  },
};

export function getAppTheme() {
  try {
    const saved = localStorage.getItem('app_theme');
    return saved === 'gold' ? 'gold' : 'neon';
  } catch {
    return 'neon';
  }
}

export function setAppTheme(themeId) {
  const valid = themeId === 'gold' ? 'gold' : 'neon';
  try {
    localStorage.setItem('app_theme', valid);
  } catch {}
  document.body.classList.remove('theme-neon', 'theme-gold');
  document.body.classList.add(`theme-${valid}`);
  window.dispatchEvent(new CustomEvent('app_theme_changed', { detail: { theme: valid } }));
  return valid;
}

export function initAppTheme() {
  return setAppTheme(getAppTheme());
}

export function getThemeIcon(iconName, themeOverride) {
  const folder = themeOverride || getAppTheme();
  return `/icons/${folder}/${iconName}.png`;
}
