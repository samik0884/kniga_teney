import React, { useState, useMemo } from "react";
export const TOOL_URLS = {
  // На каждый день (/my-day)
  western_horoscope: "/my-day?tab=west",
  eastern_horoscope: "/my-day?tab=east",
  moon_hair: "/my-day?tab=lunar",
  biorhythms: "/my-day?tab=bio",
  astro_hours: "/my-day?tab=hours",
  daily_advice: "/my-day?tab=advice",
  retro_light: "/my-day?tab=retro",
  love_energy: "/my-day?tab=love",
  numerology: "/my-day?tab=numerology",

  // Астропроцессор (/destiny и /relationships)
  natal: "/destiny?tool=natal",
  destiny_matrix: "/destiny?tool=matrix",
  solar: "/destiny?tool=solar",
  transits: "/destiny?tool=transit",
  bazi: "/destiny?tool=bazi",
  finance_code: "/destiny?tool=finance",
  karmic_passport: "/destiny?tool=karma",
  synastry: "/relationships?tab=synastry",
  child_horoscope: "/relationships?tab=kids",

  // Оракул (/sign)
  tarot: "/sign?tab=taro",
  dreambook: "/sign?tab=dream",
  iching: "/sign?tab=iching",
  runes: "/sign?tab=runes",
  ramli: "/sign?tab=ramli",
  stones: "/sign?tab=stones",
  candles: "/sign?tab=candles",
  mantra: "/sign?tab=mantra",
  magic_ball: "/sign?tab=ball",
  tea_alchemist: "/sign?tab=tea",
  home_rituals: "/sign?tab=rituals",

  // Мастерская и Профиль (/artifact-workshop и /profile)
  sigil: "/artifact-workshop?tab=sigil",
  saros: "/profile?tab=saros",
  astral_compass: "/profile?tab=sanctum",
  shadow_mirror: "/profile?tab=sanctum",
  fortune_window: "/profile?tab=sanctum",
  shadow_twin: "/profile?tab=sanctum",
  power_window_30: "/profile?tab=sanctum",
  star_of_magi: "/profile?tab=sanctum",
  eclipse_gates: "/profile?tab=sanctum",
  astro_archetype: "/profile?tab=sanctum",
};


const KEEPER_TOOLS = [
  // === НА КАЖДЫЙ ДЕНЬ ===
  {
    id: "western_horoscope",
    title: "Западный гороскоп",
    tab: "На каждый день",
    icon: "♈",
    short: "Прогноз по твоему знаку Зодиака на сегодня",
    info: "Классический астропрогноз на день по солнечному знаку: общий фон суток, настроение и на что обратить внимание.",
    keywords: ["гороскоп", "зодиак", "сегодня", "прогноз", "знак", "день", "утро"]
  },
  {
    id: "eastern_horoscope",
    title: "Восточный гороскоп",
    tab: "На каждый день",
    icon: "🐉",
    short: "Оракул Ба Цзы и китайский календарь Тун Шу",
    info: "Восточный прогноз дня по году рождения и стихиям: благоприятные и неблагоприятные дела по традиционному календарю.",
    keywords: ["восточн", "китайск", "год", "тун шу", "ба цзы", "животн", "сегодня"]
  },
  {
    id: "moon_hair",
    title: "Луна и Стрижки",
    tab: "На каждый день",
    icon: "🌙",
    short: "Лунный день, фаза Луны и бьюти-гид",
    info: "Подсказывает текущий лунный день, влияние Луны на самочувствие, а также удачные дни для стрижки, окрашивания и ухода за собой.",
    keywords: ["лун", "стрижк", "волос", "красот", "уход", "маникюр", "бьюти", "фаза", "календарь"]
  },
  {
    id: "biorhythms",
    title: "Биоритмы и Энергия",
    tab: "На каждый день",
    icon: "⚡",
    short: "Тонус тела, эмоций и разума на сегодня",
    info: "Расчёт твоих физических, эмоциональных и интеллектуальных циклов от даты рождения. Помогает понять, почему нет сил или когда лучше штурмовать задачи.",
    keywords: ["биоритм", "сил", "устал", "энерг", "выгоран", "здоров", "настроен", "тонус", "ресурс", "упадок"]
  },
  {
    id: "astro_hours",
    title: "Астро-часы суток",
    tab: "На каждый день",
    icon: "🕰️",
    short: "Планетарный управитель каждого часа дня",
    info: "Показывает, какая планета управляет текущим часом: когда лучше просить повышения, идти на свидание, покупать вещи или отдыхать.",
    keywords: ["час", "время", "когда", "управител", "сейчас", "момент", "планетарн"]
  },
  {
    id: "daily_advice",
    title: "Совет дня (3 ключа)",
    tab: "На каждый день",
    icon: "🗝️",
    short: "Синтез Луны, Числа дня и Солнца",
    info: "Короткая персональная формула дня на стыке астрологии и нумерологии: главный фокус, подсказка и предостережение суток.",
    keywords: ["совет", "ключ", "сегодня", "подсказк", "главн", "фокус", "день"]
  },
  {
    id: "retro_light",
    title: "Ретро-светофор",
    tab: "На каждый день",
    icon: "🚦",
    short: "Петли планет и зелёный свет для дел",
    info: "Показывает, какие планеты сейчас ретроградны (Меркурий, Венера, Марс и др.) и можно ли сегодня подписывать договоры, покупать технику или мириться с бывшими.",
    keywords: ["ретро", "меркури", "светофор", "договор", "покупк", "техник", "начинат", "сделк", "опасн"]
  },
  {
    id: "love_energy",
    title: "Энергия отношений",
    tab: "На каждый день",
    icon: "💞",
    short: "Компас близости и общения на сегодня",
    info: "Показывает фон сегодняшнего дня для любви, флирта, свиданий и разговоров по душам — стоит ли идти на сближение или лучше сгладить углы.",
    keywords: ["отношен", "свидан", "близост", "флирт", "любов", "сегодня", "парень", "девушк", "ссор"]
  },
  {
    id: "numerology",
    title: "Нумерология",
    tab: "На каждый день",
    icon: "🔢",
    short: "Путь судьбы, код имени и союза",
    info: "Расчёт главных чисел твоей личности по дате рождения и имени, а также нумерологическая проверка совместимости.",
    keywords: ["нумеролог", "числ", "цифр", "имя", "имени", "судьб", "код", "дата"]
  },

  // === АСТРОПРОЦЕССОР ===
  {
    id: "natal",
    title: "Натальная карта",
    tab: "Астропроцессор",
    icon: "🪐",
    short: "Радикс, планеты, дома, декады и синтез",
    info: "Глубокий разбор твоей карты рождения: характер, таланты, положение планет в знаках и домах. Можно читать в мистическом стиле или строго «по делу».",
    keywords: ["натальн", "карт", "характер", "себя", "кто я", "планет", "дома", "асцендент", "гороскоп"]
  },
  {
    id: "destiny_matrix",
    title: "Матрица Судьбы",
    tab: "Астропроцессор",
    icon: "✨",
    short: "Октаграмма, арканы личности и рода",
    info: "Расчёт персональной Матрицы по дате рождения: твои главные энергии, задачи души, родовые программы и точки баланса.",
    keywords: ["матриц", "аркан", "род", "предназначен", "судьб", "энерг"]
  },
  {
    id: "solar",
    title: "Соляр на год",
    tab: "Астропроцессор",
    icon: "☀️",
    short: "Личный прогноз на год и 12 сакральных дней",
    info: "Твой индивидуальный астрологический год от дня рождения до следующего дня рождения: главные темы года и правила поведения в первые 12 дней.",
    keywords: ["соляр", "год", "день рожден", "будущ", "12 дней", "прогноз на год"]
  },
  {
    id: "transits",
    title: "Личные транзиты",
    tab: "Астропроцессор",
    icon: "🌌",
    short: "Влияние текущих планет на твою карту",
    info: "Показывает, как планеты на небе прямо сейчас взаимодействуют с твоей натальной картой — какие сферы жизни активированы сегодня.",
    keywords: ["транзит", "влиян", "сейчас", "происходит", "период", "этап", "завтра", "день", "сегодня", "ждет"]

  },
  {
    id: "bazi",
    title: "Ба Цзы (Столпы)",
    tab: "Астропроцессор",
    icon: "⛩️",
    short: "Восточный сплав сути и удачи",
    info: "Китайская система Четырёх Столпов Судьбы: твой Господин Дня, баланс пяти стихий (Огонь, Вода, Дерево, Металл, Земля) и такты удачи.",
    keywords: ["ба цзы", "столп", "стихи", "китайск", "удач", "элемент"]
  },
  {
    id: "finance_code",
    title: "Финансовый код",
    tab: "Астропроцессор",
    icon: "💰",
    short: "Стратегия капитала и профориентация",
    info: "Показывает, через какие сферы и действия к тебе приходят деньги, где твои финансовые блоки и какая профессия или ниша принесёт максимум дохода.",
    keywords: ["финанс", "деньг", "денег", "бизнес", "работ", "карьер", "доход", "заработ", "професс", "ниша", "богат"]
  },
  {
    id: "karmic_passport",
    title: "Кармический паспорт",
    tab: "Астропроцессор",
    icon: "🌀",
    short: "Лунные Узлы Раху/Кету и Лилит",
    info: "Разбор твоего эволюционного вектора: опыт прошлого (Кету), куда нужно расти в этой жизни (Раху) и главные искушения Чёрной Луны (Лилит).",
    keywords: ["карм", "раху", "кету", "узл", "лилит", "прошл", "задач", "искушен"]
  },
  {
    id: "synastry",
    title: "Синастрия",
    tab: "Астропроцессор",
    icon: "❤️",
    short: "Глубокая совместимость и сплав судеб",
    info: "Сравнение двух натальных карт: притяжение, понимание, скрытые конфликты и перспективы пары. Потребуются даты рождения обоих людей.",
    keywords: ["синастр", "совместим", "парень", "парн", "девушк", "муж", "жен", "любов", "отношен", "брак", "партнер"]
  },
  {
    id: "child_horoscope",
    title: "Детский гороскоп",
    tab: "Астропроцессор",
    icon: "🧸",
    short: "Таланты, характер и ключи к воспитанию ребёнка",
    info: "Помогает родителям лучше понять темперамент ребёнка, его скрытые способности, способы обучения и подход без давления.",
    keywords: ["детск", "ребен", "ребён", "сын", "доч", "дети", "воспита", "талант"]
  },
  // === ОРАКУЛ ===
  {
    id: "tarot",
    title: "Таро",
    tab: "Оракул",
    icon: "🃏",
    short: "Расклады Старших Арканов и сочетания карт",
    info: "Глубокие расклады на ситуацию, отношения, выбор и будущее с подробной расшифровкой сочетаний карт.",
    keywords: ["таро", "карт", "расклад", "ситуац", "думает", "чувств", "будущ", "выбор", "отношен"]
  },
  {
    id: "dreambook",
    title: "Сонник",
    tab: "Оракул",
    icon: "🛌",
    short: "Юнгианский толкователь снов и символов",
    info: "Расшифровка образов из твоего сна через глубину психологии и символизма: что пытается сказать твоё подсознание.",
    keywords: ["сон", "снил", "присни", "кошмар", "сны", "во сне"]
  },
  {
    id: "iching",
    title: "Ицзин",
    tab: "Оракул",
    icon: "☯️",
    short: "6 бросков монет древней Книги Перемен",
    info: "Классическое гадание по 64 гексаграммам: даёт мудрый стратегический совет, как действовать в меняющейся ситуации.",
    keywords: ["ицзин", "перемен", "гексаграмм", "монет", "стратег", "ситуац"]
  },
  {
    id: "runes",
    title: "Руны",
    tab: "Оракул",
    icon: "🪨",
    short: "Скандинавский Старший Футарк",
    info: "Прямой и чёткий ответ древних скандинавских рун на твой вопрос или совет на текущий отрезок пути.",
    keywords: ["рун", "футарк", "скандинав", "ответ", "совет"]
  },
  {
    id: "ramli",
    title: "Рамли",
    tab: "Оракул",
    icon: "⏳",
    short: "Арабская геомантия песка",
    info: "Редкий восточный оракул на основе 16 геомантических фигур: хорошо отвечает на конкретные земные вопросы о делах, поездках и исходе событий.",
    keywords: ["рамли", "геомант", "песок", "арабск", "исход"]
  },
  {
    id: "stones",
    title: "Камни",
    tab: "Оракул",
    icon: "💎",
    short: "Подбор минералов-талисманов под твою задачу",
    info: "Подбирает натуральные камни и кристаллы под твой знак, состояние или цель (защита, спокойствие, уверенность, притяжение).",
    keywords: ["камн", "минерал", "кристалл", "талисман", "амулет", "украшен"]
  },
  {
    id: "candles",
    title: "Магия свечей",
    tab: "Оракул",
    icon: "🕯️",
    short: "Огненный ритуал намерения и фокусировки",
    info: "Подбор цвета свечи и простой практики настройки на твоё желание, очищение пространства или успокоение ума.",
    keywords: ["свеч", "огон", "ритуал", "намерен", "желан", "очищен"]
  },
  {
    id: "mantra",
    title: "Мантра и Дыхание",
    tab: "Оракул",
    icon: "🧘",
    short: "Сакральная вибрация и дыхательный ритм 4-4-4-4",
    info: "Интерактивный таймер квадратного дыхания и медитативные формулы, чтобы за 2 минуты снять стресс, тревогу и панику.",
    keywords: ["мантр", "дыхан", "стресс", "тревог", "успоко", "паник", "медитац", "нерв"]
  },
  {
    id: "magic_ball",
    title: "Магический шар",
    tab: "Оракул",
    icon: "🔮",
    short: "Мгновенный ответ Да / Нет на любой вопрос",
    info: "Когда нет времени на долгие расклады — задай чёткий вопрос и получи быстрый знак здесь и сейчас.",
    keywords: ["да или нет", "шар", "быстро", "сомнева", "ответ", "знак"]
  },
  {
    id: "tea_alchemist",
    title: "Чайный алхимик",
    tab: "Оракул",
    icon: "🍵",
    short: "Рецепт напитка, трав и специй под настроение",
    info: "Подбирает вкусный и полезный травяной или пряный чай под твоё текущее состояние: для бодрости, сна, фокуса или тепла.",
    keywords: ["чай", "напиток", "трав", "спец", "рецепт", "алхимик", "сон", "бодрост"]
  },
  {
    id: "home_rituals",
    title: "Домашние ритуалы",
    tab: "Оракул",
    icon: "🏡",
    short: "Простые карточки-практики на каждый день",
    info: "Короткие бытовые практики для уюта, перезагрузки головы и создания правильного настроя дома без сложной атрибутики.",
    keywords: ["домашн", "практик", "уют", "ритуал", "перезагрузк"]
  },
  // === ПРОФИЛЬ ===
  {
    id: "sigil",
    title: "Генератор Сигилы Дня",
    tab: "Профиль",
    icon: "🛡️",
    short: "Личный защитный оберег-заставка 1080×1920",
    info: "Создаёт уникальную графическую сигилу-обои под твои данные на экран блокировки телефона для фокуса и защиты.",
    keywords: ["сигил", "обои", "заставк", "оберег", "защит", "телефон", "картинк"]
  },
  {
    id: "saros",
    sanctumOnly: true,
    title: "Колесо Сароса (18.6 лет)",
    tab: "Профиль",
    icon: "🎡",
    short: "Кармическая спираль Узлов каждые 9 и 18 лет",
    info: "Показывает ключевые поворотные точки твоей жизни (18–19, 27–28, 36–37, 45–46 лет) и смысл текущего жизненного цикла.",
    keywords: ["сарос", "колес", "цикл", "возраст", "кризис", "поворот", "18", "37"]
  },
  {
    id: "astral_compass",
    sanctumOnly: true,
    title: "Астральный Компас Суток",
    tab: "Профиль",
    icon: "🧭",
    short: "Удачные и опасные часы дня по твоим домам",
    info: "Персональное расписание суток, рассчитанное именно по сетке твоих натальных домов: когда твой пик удачи, а когда лучше залечь на дно.",
    keywords: ["компас", "удачн", "опасн", "час", "расписан", "когда лучш"]
  },
  {
    id: "shadow_mirror",
    sanctumOnly: true,
    title: "Зеркало Тени на Сегодня",
    tab: "Профиль",
    icon: "🌒",
    short: "Радар скрытых уязвимостей (Лилит, Хирон, Сатурн)",
    info: "Предупреждает, где тебя сегодня могут спровоцировать, обмануть или задеть за живое, и как не попасть в эмоциональную ловушку.",
    keywords: ["зеркал", "тен", "уязвим", "провокац", "обман", "ловушк", "хирон", "сатурн"]
  },
  {
    id: "fortune_window",
    sanctumOnly: true,
    title: "Золотое Окно Фортуны",
    tab: "Профиль",
    icon: "🍀",
    short: "Точный 2-часовой портал месяца по Парсу Фортуны",
    info: "Вычисляет редкое 2-часовое окно в месяце, когда твоя точка удачи (Парс Фортуны) максимально резонирует с небом — идеально для важных шагов и заявок.",
    keywords: ["фортун", "окн", "золот", "удач", "шанс", "везен", "лотере", "важн"]
  },
  {
    id: "shadow_twin",
    sanctumOnly: true,
    title: "Теневой Двойник",
    tab: "Профиль",
    icon: "🎭",
    short: "Глубинный психоанализ Лилит, Плутона и тайной силы",
    info: "Честный разбор твоей теневой стороны: подавленные желания, скрытая сила влияния и то, что ты обычно прячешь от окружающих.",
    keywords: ["двойник", "психоанализ", "плутон", "тень", "скрыт", "тайна", "темн"]
  },
  {
    id: "power_window_30",
    sanctumOnly: true,
    title: "Окно Силы на 30 дней",
    tab: "Профиль",
    icon: "📅",
    short: "Сканер лучших и опасных дней месяца по транзитам",
    info: "Календарь на 30 дней вперёд: подсвечивает даты максимального подъёма и дни, когда лучше не назначать важные встречи и операции.",
    keywords: ["30 дн", "месяц", "сканер", "календар", "дат", "когда", "планирован"]
  },
  {
    id: "star_of_magi",
    sanctumOnly: true,
    title: "Звезда Магов",
    tab: "Профиль",
    icon: "⭐",
    short: "Соединения карты с Сириусом, Регулом и Спикой",
    info: "Проверяет, есть ли в твоей натальной карте редкие соединения планет с неподвижными звёздами королевской величины и какие дары они дают.",
    keywords: ["звезд", "магов", "сириус", "регул", "спик", "неподвижн", "дар"]
  },
  {
    id: "eclipse_gates",
    sanctumOnly: true,
    title: "Врата Затмений и Порталов",
    tab: "Профиль",
    icon: "🌑",
    short: "Точный дом карты, где произойдёт переворот",
    info: "Показывает, по какой именно сфере твоей жизни (деньги, любовь, карьера, переезд) ударит ближайший коридор затмений.",
    keywords: ["затмен", "коридор", "врат", "портал", "переворот", "перемен"]
  },
  {
    id: "astro_archetype",
    sanctumOnly: true,
    title: "Астро-Архетип: Древний Бог",
    tab: "Профиль",
    icon: "🏛️",
    short: "Твой мифологический покровитель по силе планет",
    info: "Определяет, какой архетип античного божества (Афина, Аполлон, Арес, Афродита, Гермес и др.) доминирует в твоей карте и в чём твоя суперсила.",
    keywords: ["архетип", "бог", "миф", "покровител", "афина", "аполлон", "афродита", "кто я"]
  }
];

const QUICK_CHIPS = [
  { label: "☀️ Что ждёт сегодня", query: "сегодня" },
  { label: "❤️ Про отношения", query: "отношения" },
  { label: "💰 Деньги и бизнес", query: "финансы бизнес" },
  { label: "🌙 Сонник", query: "сон" },
  { label: "🪐 Кто я по звёздам", query: "натальная карта" },
  { label: "🔮 Ответ Да/Нет", query: "да или нет" }
];
const S = {
  box: { display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,215,100,0.35)", borderRadius: 14, padding: "11px 14px" },
  input: { flex: 1, background: "transparent", border: "none", outline: "none", color: "inherit", fontSize: 14 },
  clear: { background: "none", border: "none", color: "inherit", opacity: 0.6, cursor: "pointer", fontSize: 16 },
  chips: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 },
  chip: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 20, padding: "6px 11px", color: "inherit", fontSize: 12, cursor: "pointer" },
  card: { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,215,100,0.25)", borderRadius: 14, padding: 12, cursor: "pointer" },
  infoBtn: (open) => ({ width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,215,100,0.45)", background: open ? "rgba(255,215,100,0.32)" : "rgba(255,215,100,0.1)", color: "inherit", fontWeight: 700, fontSize: 13, cursor: "pointer", flexShrink: 0 }),
  drawer: { marginTop: 10, paddingTop: 10, borderTop: "1px dashed rgba(255,255,255,0.15)", fontSize: 12.5, lineHeight: 1.45, opacity: 0.92 },
  goBtn: { marginTop: 9, display: "inline-block", padding: "6px 14px", borderRadius: 10, background: "rgba(255,215,100,0.2)", border: "1px solid rgba(255,215,100,0.55)", color: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer" }
};

export default function KeeperSearch({ onSelectTool }) {
  const [query, setQuery] = useState("");
  const [openInfoId, setOpenInfoId] = useState(null);

  const matches = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];

    const STOP_WORDS = new Set(["про", "как", "какой", "какая", "какие", "что", "мне", "мой", "моя", "мои", "для", "или", "без", "при", "над", "под", "хочу", "узнать", "посмотреть", "подскажи", "скажи"]);

    const tempUntil = localStorage.getItem("temp_sanctum_until") || "";
    const hasTempKey = Boolean(tempUntil && new Date(tempUntil) > new Date());
    const tgId = window.Telegram?.WebApp?.initDataUnsafe?.user?.id || Number(localStorage.getItem("grimoire_guest_id") || 0);
    const canSeeSanctum = Number(tgId) === 7578047295 || hasTempKey;

    const availableTools = KEEPER_TOOLS.filter((tool) => !tool.sanctumOnly || canSeeSanctum);
    const words = q.split(/\s+/).filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
    if (!words.length) return [];

    return availableTools.map((tool) => {
      let score = 0;
      for (const w of words) {
        if (tool.title.toLowerCase().includes(w)) score += 4;
        if (tool.keywords.some((kw) => w.startsWith(kw) || (w.length >= 4 && kw.startsWith(w)))) score += 2;

      }
      return { ...tool, score };
    }).filter((t) => t.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  }, [query]);

  return (
    <div style={{ margin: "14px 0" }}>
      <div style={S.box}>
        <span>🔍</span>
        <input type="text" value={query} onChange={(e) => { setQuery(e.target.value); setOpenInfoId(null); }} placeholder="О чём спросим Книгу? (парень, деньги, сон...)" style={S.input} />
        {query && <button type="button" onClick={() => { setQuery(""); setOpenInfoId(null); }} style={S.clear}>✕</button>}
      </div>

      <div style={S.chips}>
        {QUICK_CHIPS.map((c) => (
          <button key={c.query} type="button" style={S.chip} onClick={() => { setQuery(c.label.replace(/^[^\s]+\s/, "")); setOpenInfoId(null); }}>{c.label}</button>
        ))}
      </div>

      {query.trim() && (
        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
          {matches.length === 0 ? (
            <div style={{ fontSize: 12.5, opacity: 0.85, padding: "8px 4px" }}>Хранитель советует начать с <b>Таро</b> или <b>Магического шара</b> ✨</div>
          ) : (
            matches.map((tool) => {
              const isOpen = openInfoId === tool.id;
              return (
                <div key={tool.id} onClick={() => onSelectTool && onSelectTool(tool)} style={S.card}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ fontSize: 22, flexShrink: 0 }}>{tool.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{tool.title}<span style={{ fontSize: 10, opacity: 0.6, marginLeft: 6, fontWeight: 400 }}>• {tool.tab}</span></div>
                      <div style={{ fontSize: 12, opacity: 0.75, marginTop: 2 }}>{tool.short}</div>
                    </div>
                    <button type="button" title="Что это даёт?" onClick={(e) => { e.stopPropagation(); setOpenInfoId(isOpen ? null : tool.id); }} style={S.infoBtn(isOpen)}>i</button>
                  </div>
                  {isOpen && (
                    <div onClick={(e) => e.stopPropagation()} style={S.drawer}>
                      <div>{tool.info}</div>
                      <button type="button" onClick={() => onSelectTool && onSelectTool(tool)} style={S.goBtn}>Открыть раздел →</button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
