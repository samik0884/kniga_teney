import { useState } from 'react';
import ManuscriptModal from './ManuscriptModal';
import ThemeIcon from './ThemeIcon';

export const GLOSSARY = {
  natal: ['Натальная карта (Радикс)', 'Личный звёздный паспорт: снимок неба в минуту и в месте твоего рождения. Показывает характер, таланты, финансы и предназначение.', 'star'],
  matrix: ['Матрица Судьбы и Октаграмма', 'Расчёт 22 энергий (Арканов) по дате рождения. Раскрывает сильные стороны личности, задачи рода и код совместимости пары (Аркан Союза).', 'crown'],
  solyar: ['Соляр и 12 сакральных дней', 'Персональный прогноз на твой личный год — от дня рождения до следующего дня рождения. Первые 12 дней после него закладывают программу каждого месяца.', 'sun'],
  transit: ['Личные транзиты', 'Текущая «космическая погода»: как движущиеся по небу планеты сегодня влияют на твои дела, настроение и важные события.', 'fire'],
  bazi: ['Ба Цзы (4 Столпа Судьбы) и Тун Шу', 'Древняя китайская система анализа удачи по пяти стихиям (Дерево, Огонь, Земля, Металл, Вода) и календарь выбора благоприятных дат.', 'dragon'],
  karma: ['Кармический паспорт (Раху, Кету, Лилит)', 'Лунные Узлы показывают, какой опыт душа уже накопила (Кету) и куда ей нужно расти (Раху). Лилит подсвечивает скрытые искушения и страхи.', 'north_node_v2'],
  synastry: ['Синастрия', 'Наложение натальных карт двух людей друг на друга для глубокой проверки совместимости в любви, дружбе и семье.', 'heart'],
  retro: ['Ретро-светофор (Петли планет)', 'Периоды, когда с Земли кажется, что планета движется назад. Время не для спешки, а для пересмотра планов, проверки документов и возврата к старым делам.', 'saturn'],
  astrohours: ['Астро-часы суток', 'Древняя система планетарных часов: каждый час дня управляется своей планетой (Солнцем, Венерой, Марсом и др.), подсказывая лучшее время для сделок, любви или отдыха.', 'hourglass'],
  tarot: ['Таро, Руны, Ицзин и Рамли', 'Четыре древних оракула для ответов на вопросы: символы Таро, скандинавский Футарк (Руны), 64 гексаграммы Книги Перемен (Ицзин) и арабская геомантия точек (Рамли).', 'tarot_v2'],
  jung: ['Юнгианский сонник', 'Толкование снов не по шаблонам, а через архетипы подсознания Карла Юнга и текущее положение Луны.', 'dream_v2'],
  sanctum: ['Артефакты Святилища (Сигила, Сарос, Парс Фортуны)', 'Сигила — личный графический оберег из букв имени; Колесо Сароса — 18.6-летний цикл затмений; Парс Фортуны — точка наибольшего везения в карте.', 'amulet'],
};

export function KeeperGlossaryButton({ style }) {
  const [open, setOpen] = useState(false);
  const curTheme = localStorage.getItem('app_theme') || 'neon';
  const iconDir = curTheme === 'dark-gold' ? 'pure-gold' : curTheme;
  const fullHtml = Object.values(GLOSSARY)
    .map(([title, desc, icName]) => `<div style="margin-bottom:14px;padding-bottom:10px;border-bottom:1px solid rgba(255,224,102,0.18);"><strong style="color:#ffe066;display:flex;align-items:center;gap:7px;margin-bottom:4px;"><img src="/icons/${iconDir}/${icName}.png" alt="" style="width:18px;height:18px;" /><span>${title}</span></strong><span style="color:#e2e8f0;font-size:13.5px;">${desc}</span></div>`)
    .join('');
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={{ ...style, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}>
        <ThemeIcon name="book_v2" size={18} />
        <span>Словарь символов (простыми словами) →</span>
      </button>
      <ManuscriptModal
        isOpen={open}
        title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}><ThemeIcon name="book_v2" size={20} /><span>Словарь Хранителя</span></span>}
        html={fullHtml}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export default function TermHint({ id }) {
  const [open, setOpen] = useState(false);
  const item = GLOSSARY[id];
  if (!item) return null;
  return (
    <>
      <span
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '16px', height: '16px', marginLeft: '5px', borderRadius: '50%', fontSize: '10.5px', fontWeight: 700, color: '#ffe066', border: '1px solid rgba(255,224,102,0.6)', background: 'rgba(255,224,102,0.12)', cursor: 'pointer', verticalAlign: 'middle' }}
      >?</span>
      <ManuscriptModal
        isOpen={open}
        title={<span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}><ThemeIcon name={item[2] || 'star'} size={20} /><span>{item[0]}</span></span>}
        html={`<p style="font-size:15px;line-height:1.6;">${item[1]}</p>`}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

