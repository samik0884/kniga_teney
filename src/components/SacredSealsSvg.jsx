export function FinanceSealSvg({ signs }) {
  return (
    <section style={{ width: '100%', maxWidth: '330px', margin: '0 auto 10px', textAlign: 'center' }}>
      <svg viewBox="0 0 320 235" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <radialGradient id="finGlow" cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.42" />
            <stop offset="65%" stopColor="#a855f7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#090710" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="122" r="98" fill="url(#finGlow)" stroke="rgba(255, 224, 102, 0.35)" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="160" cy="122" r="74" fill="rgba(16, 12, 28, 0.72)" stroke="rgba(255, 224, 102, 0.5)" strokeWidth="1.5" />

        {/* Золотой треугольник трёх денежных ключей */}
        <polygon
          points="160,48 92,164 228,164"
          fill="rgba(255, 224, 102, 0.08)"
          stroke="#ffe066"
          strokeWidth="1.8"
        />

        {/* Лучи к центру */}
        <line x1="160" y1="48" x2="160" y2="122" stroke="rgba(255,224,102,0.4)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="92" y1="164" x2="160" y2="122" stroke="rgba(167,139,250,0.45)" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="228" y1="164" x2="160" y2="122" stroke="rgba(52,211,153,0.45)" strokeWidth="1" strokeDasharray="3 3" />

        {/* Центральный алмаз капитала */}
        <polygon points="160,104 176,122 160,140 144,122" fill="rgba(255,224,102,0.28)" stroke="#fef08a" strokeWidth="1.6" />
        <text x="160" y="127" textAnchor="middle" fill="#fef08a" fontSize="15" fontWeight="800">◈</text>

        {/* Вершина: Солнце (Масштаб) */}
        <circle cx="160" cy="48" r="18" fill="#18122b" stroke="#ffe066" strokeWidth="1.8" />
        <text x="160" y="53" textAnchor="middle" fill="#ffe066" fontSize="14" fontWeight="800">☉</text>
        <text x="160" y="16" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="700">МАСШТАБ И УСПЕХ</text>
        <text x="160" y="28" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.sun || 'Солнце'}</text>

        {/* Левый угол: Венера (Притяжение) */}
        <circle cx="92" cy="164" r="18" fill="#18122b" stroke="#c084fc" strokeWidth="1.8" />
        <text x="92" y="169" textAnchor="middle" fill="#e9d5ff" fontSize="14" fontWeight="800">♀</text>
        <text x="74" y="196" textAnchor="middle" fill="#e9d5ff" fontSize="10.5" fontWeight="700">ПРИТЯЖЕНИЕ</text>
        <text x="74" y="209" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.venus || 'Венера'}</text>

        {/* Правый угол: Сатурн (Защита) */}
        <circle cx="228" cy="164" r="18" fill="#18122b" stroke="#34d399" strokeWidth="1.8" />
        <text x="228" y="169" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontWeight="800">♄</text>

        <text x="246" y="196" textAnchor="middle" fill="#6ee7b7" fontSize="10.5" fontWeight="700">ЗАЩИТА И РОСТ</text>
        <text x="246" y="209" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.saturn || 'Сатурн'}</text>
      </svg>
    </section>
  );
}

export function KarmaAxisSvg({ signs }) {
  return (
    <section style={{ width: '100%', maxWidth: '330px', margin: '0 auto 10px', textAlign: 'center' }}>
      <svg viewBox="0 0 320 225" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <linearGradient id="karmaGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#ffe066" />
          </linearGradient>
        </defs>

        {/* Орбита судьбы */}
        <ellipse cx="160" cy="112" rx="126" ry="64" fill="rgba(16, 12, 28, 0.72)" stroke="rgba(167, 139, 250, 0.35)" strokeWidth="1.4" />
        <ellipse cx="160" cy="112" rx="92" ry="44" fill="none" stroke="rgba(244, 114, 182, 0.35)" strokeWidth="1.2" strokeDasharray="4 4" />

        {/* Стрела пути души от Кету к Раху */}
        <line x1="56" y1="112" x2="256" y2="112" stroke="url(#karmaGrad)" strokeWidth="2.6" />
        <polygon points="264,112 252,106 252,118" fill="#ffe066" />

        {/* Центр души */}
        <circle cx="160" cy="112" r="20" fill="#1a1330" stroke="#c084fc" strokeWidth="1.6" />
        <text x="160" y="117" textAnchor="middle" fill="#fef08a" fontSize="15" fontWeight="800">✦</text>

        {/* Левая точка: Кету (Опыт прошлого) */}
        <circle cx="48" cy="112" r="18" fill="#18122b" stroke="#94a3b8" strokeWidth="1.8" />
        <text x="48" y="117" textAnchor="middle" fill="#cbd5e1" fontSize="15" fontWeight="800">☋</text>
        <text x="52" y="146" textAnchor="middle" fill="#cbd5e1" fontSize="10.5" fontWeight="700">ПРОШЛЫЙ ОПЫТ</text>
        <text x="52" y="159" textAnchor="middle" fill="#94a3b8" fontSize="9.5">Кету (Фундамент)</text>

        {/* Правая точка: Раху (Цель будущего) */}
        <circle cx="272" cy="112" r="19" fill="#18122b" stroke="#ffe066" strokeWidth="2" />
        <text x="272" y="117" textAnchor="middle" fill="#ffe066" fontSize="15" fontWeight="800">☊</text>
        <text x="264" y="146" textAnchor="middle" fill="#ffe066" fontSize="10.5" fontWeight="700">ЦЕЛЬ БУДУЩЕГО</text>
        <text x="264" y="159" textAnchor="middle" fill="#fef08a" fontSize="9.5">{signs?.rahu || 'Раху'}</text>

        {/* Нижняя точка: Лилит (Зона риска) */}
        <circle cx="160" cy="176" r="15" fill="#18122b" stroke="#f472b6" strokeWidth="1.6" />
        <text x="160" y="181" textAnchor="middle" fill="#f9a8d4" fontSize="13" fontWeight="800">⚸</text>
        <text x="160" y="205" textAnchor="middle" fill="#f9a8d4" fontSize="10.5" fontWeight="700">ЗОНА РИСКА (ЛИЛИТ)</text>
        <text x="160" y="218" textAnchor="middle" fill="#fbcfe8" fontSize="9.5">{signs?.lilith || 'Чёрная Луна'}</text>
      </svg>
    </section>
  );
}
export function KidsStarSvg({ signs, name }) {
  return (
    <section style={{ width: '100%', maxWidth: '330px', margin: '0 auto 10px', textAlign: 'center' }}>
      <svg viewBox="0 0 320 235" style={{ width: '100%', height: 'auto', overflow: 'visible' }}>
        <defs>
          <radialGradient id="kidsGlow" cx="50%" cy="52%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.42" />
            <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#090710" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="160" cy="122" r="98" fill="url(#kidsGlow)" stroke="rgba(125, 211, 252, 0.35)" strokeWidth="1.2" strokeDasharray="4 4" />
        <circle cx="160" cy="122" r="74" fill="rgba(16, 12, 28, 0.72)" stroke="rgba(255, 224, 102, 0.48)" strokeWidth="1.5" />

        {/* Треугольник трёх звёздных даров */}
        <polygon
          points="160,48 92,164 228,164"
          fill="rgba(56, 189, 248, 0.08)"
          stroke="#7dd3fc"
          strokeWidth="1.8"
        />

        {/* Перевёрнутый лучевой треугольник (Звезда гармонии) */}
        <polygon
          points="160,180 104,84 216,84"
          fill="none"
          stroke="rgba(255, 224, 102, 0.26)"
          strokeWidth="1.1"
          strokeDasharray="3 3"
        />

        {/* Центр: Звезда ребёнка */}
        <circle cx="160" cy="122" r="20" fill="#18122b" stroke="#ffe066" strokeWidth="1.6" />
        <text x="160" y="128" textAnchor="middle" fill="#ffe066" fontSize="17" fontWeight="800">✦</text>

        {/* Вершина: Солнце (Таланты) */}
        <circle cx="160" cy="48" r="18" fill="#18122b" stroke="#ffe066" strokeWidth="1.8" />
        <text x="160" y="53" textAnchor="middle" fill="#ffe066" fontSize="14" fontWeight="800">☉</text>
        <text x="160" y="16" textAnchor="middle" fill="#fef08a" fontSize="11" fontWeight="700">ТАЛАНТЫ И ЯРКОСТЬ</text>
        <text x="160" y="28" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.sun || 'Солнце'}</text>

        {/* Левый угол: Луна (Душа и уют) */}
        <circle cx="92" cy="164" r="18" fill="#18122b" stroke="#c084fc" strokeWidth="1.8" />
        <text x="92" y="169" textAnchor="middle" fill="#e9d5ff" fontSize="14" fontWeight="800">☽</text>
        <text x="74" y="196" textAnchor="middle" fill="#e9d5ff" fontSize="10.5" fontWeight="700">ДУША И УЮТ</text>
        <text x="74" y="209" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.moon || 'Луна'}</text>

        {/* Правый угол: Меркурий (Учёба и речь) */}
        <circle cx="228" cy="164" r="18" fill="#18122b" stroke="#38bdf8" strokeWidth="1.8" />
        <text x="228" y="169" textAnchor="middle" fill="#7dd3fc" fontSize="15" fontWeight="800">☿</text>

        <text x="246" y="196" textAnchor="middle" fill="#7dd3fc" fontSize="10.5" fontWeight="700">УЧЁБА И РЕЧЬ</text>
        <text x="246" y="209" textAnchor="middle" fill="#cbd5e1" fontSize="10">{signs?.mercury || 'Меркурий'}</text>
      </svg>
    </section>
  );
}
