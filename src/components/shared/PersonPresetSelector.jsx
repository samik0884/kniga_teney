import { useState, useEffect } from 'react';
import { getCircleList, syncCircleFromTelegramCloud } from '../../utils/circleStorage';
import MagicSelect from '../MagicSelect';
import ThemeIcon from '../ThemeIcon';
import { getAppTheme } from '../../utils/theme';

export default function PersonPresetSelector({ label = 'Подставить данные:', onSelect }) {
  const [selected, setSelected] = useState('');
  const [theme, setTheme] = useState(() => getAppTheme());

  const myProfile = JSON.parse(localStorage.getItem('user_birth_data') || 'null');
  const [circle, setCircle] = useState(() => getCircleList());

  useEffect(() => {
    const refresh = () => setCircle(getCircleList());
    syncCircleFromTelegramCloud(refresh);
    window.addEventListener('grimoire_circle_updated', refresh);
    const onTheme = (e) => setTheme(e.detail?.theme || getAppTheme());
    window.addEventListener('app_theme_changed', onTheme);
    return () => {
      window.removeEventListener('grimoire_circle_updated', refresh);
      window.removeEventListener('app_theme_changed', onTheme);
    };
  }, []);

  const handleChange = (val) => {
    setSelected(val);
    if (val === 'me' && myProfile) {
      onSelect({
        name: myProfile.name || 'Мой профиль',
        date: myProfile.date || '',
        time: myProfile.time || '12:00',
        city: myProfile.city || 'Москва',
        gender: myProfile.gender || 'woman',
        lat: myProfile.lat || 55.7558,
        lon: myProfile.lon || 37.6173,
      });
    } else if (val.startsWith('circle_')) {
      const idx = Number(val.replace('circle_', ''));
      const person = circle[idx];
      if (person) {
        onSelect({
          name: person.name || '',
          date: person.date || '',
          time: person.time || '12:00',
          city: person.city || 'Москва',
          gender: person.gender || 'woman',
          lat: person.lat || 55.7558,
          lon: person.lon || 37.6173,
        });
      }
    }
  };

  const options = [
    { value: '', label: 'Ввести данные вручную', icon: 'scroll' },
    ...(myProfile?.date
      ? [{ value: 'me', label: `Мой профиль${myProfile.name ? ` (${myProfile.name})` : ''}`, icon: 'crown' }]
      : []),
    ...circle.map((p, idx) => ({
      value: `circle_${idx}`,
      label: `${p.name} (${p.date})`,
      icon: 'swan',
    })),
  ];

  const cleanLabel = String(label || '').replace(/^✨\s*/, '');
  const isLight = theme === 'gold';
  const isDarkGold = theme === 'dark-gold';
  const labelColor = isLight ? '#8a5d0b' : isDarkGold ? '#ffe066' : '#7dd3fc';

  return (
    <section style={{ marginBottom: '10px' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: labelColor, fontWeight: 600, marginBottom: '5px' }}>
        <ThemeIcon name="star" size={14} />
        <span>{cleanLabel}</span>
      </span>
      <MagicSelect value={selected} onChange={handleChange} options={options} />
    </section>
  );
}
