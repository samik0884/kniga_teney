const SIGNS_RU = {
  Aries: 'Овен ♈', Taurus: 'Телец ♉', Gemini: 'Близнецы ♊', Cancer: 'Рак ♋',
  Leo: 'Лев ♌', Virgo: 'Дева ♍', Libra: 'Весы ♎', Scorpio: 'Скорпион ♏',
  Sagittarius: 'Стрелец ♐', Capricorn: 'Козерог ♑', Aquarius: 'Водолей ♒', Pisces: 'Рыбы ♓',
};

export default function SolarWheelSvg({ year, signs }) {
  const cx = 160;
  const cy = 160;
  const rOuter = 136;
  const rInner = 76;
  const sectors = Array.from({ length: 12 }, (_, i) => i);

  return (
    <section style={{ width: '100%', maxWidth: '330px', margin: '0 auto 12px', textAlign: 'center' }}>
      <svg viewBox="0 0 320 320" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <radialGradient id="solarCore" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#090710" stopOpacity="0.9" />
          </radialGradient>
        </defs>

        <circle cx={cx} cy={cy} r={rOuter} fill="rgba(16, 12, 28, 0.78)" stroke="rgba(255, 224, 102, 0.55)" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={rInner} fill="url(#solarCore)" stroke="rgba(255, 224, 102, 0.65)" strokeWidth="1.5" />

        {sectors.map((i) => {
          const ang = (i * 30 - 90) * (Math.PI / 180);
          const midAng = ((i + 0.5) * 30 - 90) * (Math.PI / 180);
          const x1 = cx + rInner * Math.cos(ang);
          const y1 = cy + rInner * Math.sin(ang);
          const x2 = cx + rOuter * Math.cos(ang);
          const y2 = cy + rOuter * Math.sin(ang);
          const tx = cx + ((rOuter + rInner) / 2) * Math.cos(midAng);
          const ty = cy + ((rOuter + rInner) / 2) * Math.sin(midAng);
          const isKey = [0, 3, 6, 9].includes(i);

          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={isKey ? 'rgba(255, 224, 102, 0.6)' : 'rgba(167, 139, 250, 0.25)'} strokeWidth={isKey ? '1.4' : '1'} />
              <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fill={isKey ? '#ffe066' : '#cbd5e1'} fontSize="11" fontWeight="700">
                {i + 1} дом
              </text>
            </g>
          );
        })}

        <text x={cx} y={cy - 10} textAnchor="middle" fill="#fef08a" fontSize="12" fontWeight="700">☀️ СОЛЯР</text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill="#ffffff" fontSize="19" fontWeight="900">{year}</text>
      </svg>

      {signs && (
        <section style={{ background: 'rgba(16,12,28,0.72)', border: '1px solid rgba(255,224,102,0.3)', borderRadius: '14px', padding: '10px 12px', marginTop: '4px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 14px', fontSize: '12px', fontWeight: 600 }}>
          {(signs.Ascendant || signs.asc) && (
            <span style={{ color: '#ffe066' }}>Asc (Стиль года): {SIGNS_RU[signs.Ascendant || signs.asc] || signs.Ascendant || signs.asc}</span>
          )}
          {(signs.Sun || signs.sun) && (
            <span style={{ color: '#fbbf24' }}>☉ Солнце: {SIGNS_RU[signs.Sun || signs.sun] || signs.Sun || signs.sun}</span>
          )}
          {(signs.Moon || signs.moon) && (
            <span style={{ color: '#a78bfa' }}>☽ Луна (Душа): {SIGNS_RU[signs.Moon || signs.moon] || signs.Moon || signs.moon}</span>
          )}
          {(signs.MC || signs.mc) && (
            <span style={{ color: '#34d399' }}>MC (Цели): {SIGNS_RU[signs.MC || signs.mc] || signs.MC || signs.mc}</span>
          )}
        </section>
      )}
    </section>
  );
}
