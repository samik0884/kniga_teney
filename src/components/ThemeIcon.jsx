import { useState, useEffect } from 'react';
import { getAppTheme, getThemeIcon } from '../utils/theme';

export default function ThemeIcon({ name, size = 18, style = {} }) {
  const [theme, setTheme] = useState(() => getAppTheme());

  useEffect(() => {
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => window.removeEventListener('app_theme_changed', onTheme);
  }, []);

  return (
    <img
      src={getThemeIcon(name, theme)}
      alt=""
      style={{
        width: size,
        height: size,
        display: 'inline-block',
        verticalAlign: '-0.2em',
        objectFit: 'contain',
        flexShrink: 0,
        ...style,
      }}
    />
  );
}
