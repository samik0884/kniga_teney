import ThemeIcon from './ThemeIcon';

const STEMS = [
  { ch: '甲', ru: 'Цзя (Ян Дерево)', el: 'Дерево', iconName: 'wood', col: '#34d399' },
  { ch: '乙', ru: 'И (Инь Дерево)', el: 'Дерево', iconName: 'wood', col: '#34d399' },
  { ch: '丙', ru: 'Бин (Ян Огонь)', el: 'Огонь', iconName: 'fire', col: '#f87171' },
  { ch: '丁', ru: 'Дин (Инь Огонь)', el: 'Огонь', iconName: 'fire', col: '#f87171' },
  { ch: '戊', ru: 'У (Ян Земля)', el: 'Земля', iconName: 'earth', col: '#fbbf24' },
  { ch: '己', ru: 'Цзи (Инь Земля)', el: 'Земля', iconName: 'earth', col: '#fbbf24' },
  { ch: '庚', ru: 'Гэн (Ян Металл)', el: 'Металл', iconName: 'metal', col: '#e2e8f0' },
  { ch: '辛', ru: 'Синь (Инь Металл)', el: 'Металл', iconName: 'metal', col: '#e2e8f0' },
  { ch: '壬', ru: 'Жэнь (Ян Вода)', el: 'Вода', iconName: 'water', col: '#38bdf8' },
  { ch: '癸', ru: 'Гуй (Инь Вода)', el: 'Вода', iconName: 'water', col: '#38bdf8' },
];

const BRANCHES = [
  { ch: '子', ru: 'Крыса', el: 'Вода', col: '#38bdf8' },
  { ch: '丑', ru: 'Бык', el: 'Земля', col: '#fbbf24' },
  { ch: '寅', ru: 'Тигр', el: 'Дерево', col: '#34d399' },
  { ch: '卯', ru: 'Кролик', el: 'Дерево', col: '#34d399' },
  { ch: '辰', ru: 'Дракон', el: 'Земля', col: '#fbbf24' },
  { ch: '巳', ru: 'Змея', el: 'Огонь', col: '#f87171' },
  { ch: '午', ru: 'Лошадь', el: 'Огонь', col: '#f87171' },
  { ch: '未', ru: 'Коза', el: 'Земля', col: '#fbbf24' },
  { ch: '申', ru: 'Обезьяна', el: 'Металл', col: '#e2e8f0' },
  { ch: '酉', ru: 'Петух', el: 'Металл', col: '#e2e8f0' },
  { ch: '戌', ru: 'Собака', el: 'Земля', col: '#fbbf24' },
  { ch: '亥', ru: 'Свинья', el: 'Вода', col: '#38bdf8' },
];

const YEAR_EL_ADJ = {
  Дерево: 'Деревянная',
  Огонь: 'Огненная',
  Земля: 'Земляная',
  Металл: 'Металлическая',
  Вода: 'Водяная',
};

export default function BaziPillarsCard({ dateStr = '1993-04-23', timeStr = '12:00' }) {
  const [y, m, d] = (dateStr || '1993-04-23').split('-').map(Number);
  const [h] = (timeStr || '12:00').split(':').map(Number);

  const yStem = STEMS[((y || 1993) - 4 + 100) % 10];
  const yBranch = BRANCHES[((y || 1993) - 4 + 120) % 12];

  const mBranch = BRANCHES[((m || 1) + 1) % 12];
  const mStem = STEMS[((y || 1993) * 2 + (m || 1)) % 10];

  const dIdx = ((y || 1993) * 5 + Math.floor((y || 1993) / 4) + (d || 1) + (m || 1) * 3) % 60;
  const dStem = STEMS[dIdx % 10];
  const dBranch = BRANCHES[dIdx % 12];

  const hBranchIdx = Math.floor(((h || 12) + 1) / 2) % 12;
  const hBranch = BRANCHES[hBranchIdx];
  const hStem = STEMS[(dIdx * 2 + hBranchIdx) % 10];

  const pillars = [
    { label: 'ЧАС', sub: 'Скрытые таланты', stem: hStem, branch: hBranch },
    { label: 'ДЕНЬ', sub: 'Твоя суть', stem: dStem, branch: dBranch, main: true },
    { label: 'МЕСЯЦ', sub: 'Карьера и дела', stem: mStem, branch: mBranch },
    { label: 'ГОД', sub: 'Семья и род', stem: yStem, branch: yBranch },
  ];

  const yearFullTitle = `${YEAR_EL_ADJ[yStem.el] || ''} ${yBranch.ru}`.trim();

  return (
    <section style={{ marginBottom: '12px' }}>
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '7px', marginBottom: '8px' }}>
        {pillars.map((p) => (
          <section
            key={p.label}
            style={{
              background: p.main ? 'linear-gradient(180deg, rgba(255,224,102,0.16), rgba(18,13,30,0.88))' : 'rgba(18, 13, 30, 0.78)',
              border: p.main ? '1.5px solid #ffe066' : '1px solid rgba(226, 194, 117, 0.32)',
              borderRadius: '14px',
              padding: '9px 4px',
              textAlign: 'center',
              boxShadow: p.main ? '0 0 16px rgba(255,224,102,0.22)' : 'none',
            }}
          >
            <span style={{ fontSize: '10px', fontWeight: 800, color: p.main ? '#ffe066' : '#a78bfa', display: 'block', letterSpacing: '0.5px' }}>
              {p.label}
            </span>
            <span style={{ fontSize: '9.5px', color: '#cbd5e1', display: 'block', marginBottom: '6px' }}>{p.sub}</span>

            <section style={{ padding: '6px 0', borderTop: '1px dashed rgba(255,255,255,0.1)', borderBottom: '1px dashed rgba(255,255,255,0.1)', marginBottom: '6px' }}>
              <strong style={{ fontSize: '22px', color: p.stem.col, display: 'block', lineHeight: 1.1 }}>{p.stem.ch}</strong>
              <span style={{ fontSize: '9.5px', color: '#e2e8f0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '3px', marginTop: '3px' }}>
                <ThemeIcon name={p.stem.iconName} size={12} /> {p.stem.el}
              </span>
            </section>

            <strong style={{ fontSize: '22px', color: p.branch.col, display: 'block', lineHeight: 1.1 }}>{p.branch.ch}</strong>
            <span style={{ fontSize: '10px', color: '#cbd5e1', display: 'block', marginTop: '2px' }}>{p.branch.ru}</span>
          </section>
        ))}
      </section>

      <section
        style={{
          background: 'rgba(16,12,28,0.72)',
          border: '1px solid rgba(255,224,102,0.28)',
          borderRadius: '12px',
          padding: '9px 12px',
          fontSize: '12px',
          color: '#fef08a',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
        }}
      >
        <ThemeIcon name={dStem.iconName} size={15} />
        <span>Твой элемент: <strong>{dStem.ru}</strong> • Год: <strong>{yearFullTitle}</strong></span>
      </section>
    </section>
  );
}
