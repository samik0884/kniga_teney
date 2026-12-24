import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ManuscriptModal from './ManuscriptModal';
import ThemeIcon from './ThemeIcon';
import { getAppTheme } from '../utils/theme';

const TOOL_ROUTES = {
  natal: '/destiny',
  matrix: '/destiny',
  solyar: '/destiny',
  transit: '/destiny',
  bazi: '/destiny',
  finance_code: '/destiny',
  karma: '/destiny',
  synastry: '/relationships',
  lunar_beauty: '/my-day?tab=lunar',
  biorhythms: '/my-day?tab=bio',
  astrohours: '/my-day?tab=hours',
  daily_advice: '/my-day?tab=advice',
  retro: '/my-day?tab=retro',
  love_daily: '/my-day?tab=love',
  numerology: '/my-day?tab=numerology',
  tarot: '/sign',
  runes: '/sign',
  iching: '/sign',
  ramli: '/sign',
  jung: '/sign',
  mantra: '/sign',
  magic_ball: '/sign',
  sigil_workshop: '/workshop',
  alchemy_craft: '/sign',
  asc_mc_houses: '/destiny',
  saros: '/profile',
  astral_compass: '/profile',
  shadow_mirror: '/profile',
  fortuna_window: '/profile',
  shadow_twin: '/profile',
  power_window: '/profile',
  star_of_magi: '/profile',
  eclipse_gates: '/profile',
  astro_archetype: '/profile',
};

export const GLOSSARY = {
  natal: {
    cat: 'astro',
    icon: 'star',
    title: 'Натальная карта (Радикс)',

    short: 'Личный звёздный паспорт: снимок неба в минуту и в месте твоего рождения.',
    details: [
      'Показывает расположение Солнца (твоё эго и ядро личности), Луны (эмоции и внутренний комфорт), Асцендента (как тебя видят люди) и остальных планет в домах гороскопа.',
      'В Книге Теней раздел разбит на 3 главы: характер и душа, вектор любви и карьеры, а также глубинный синтез стихий и твоя зона роста.',
    ],
  },
  matrix: {
    cat: 'astro',
    icon: 'crown',
    title: 'Матрица Судьбы и Октаграмма',
    short: 'Расчёт 22 энергий (Старших Арканов) по дате рождения — твой психологический и кармический портрет.',
    details: [
      'Метод соединяет нумерологию и архетипы 22 Старших Арканов Таро. Точки на Октаграмме показывают твою суть, таланты, личную силу, денежный канал и кармические задачи.',
      'Помогает понять, в чём твой естественный ресурс, какие сценарии повторяются в деньгах и отношениях и как перевести энергии из «минуса» в «плюс».',
    ],
  },
  solyar: {
    cat: 'astro',
    icon: 'sun',
    title: 'Соляр и 12 сакральных дней',
    short: 'Персональный прогноз на твой личный год — от дня рождения до следующего дня рождения.',
    details: [
      'Соляр строится на точный миг, когда транзитное Солнце возвращается в градус твоего рождения. Он показывает главные темы и события на ближайшие 12 месяцев.',
      'В третьей части свитков даётся календарь 12 сакральных дней после дня рождения — каждый из них закладывает программу одного из 12 месяцев года.',
    ],
  },
  transit: {
    cat: 'astro',
    icon: 'fire',
    title: 'Личные транзиты и Астро-Планер',
    short: 'Текущая «космическая погода»: как движущиеся сегодня планеты взаимодействуют с твоей картой.',
    details: [
      'Когда транзитная планета образует аспект к твоей натальной планете, включается конкретная сфера жизни — от резких перемен до удачных шансов.',
      'Можно смотреть аспекты на выбранную дату или скачать Годовой Астро-Планер (PDF) с календарем главных периодов года.',
    ],
  },
  bazi: {
    cat: 'astro',
    icon: 'dragon',
    title: 'Ба Цзы (4 Столпа Судьбы) и Тун Шу',
    short: 'Древняя китайская система анализа удачи по пяти стихиям: Дерево, Огонь, Земля, Металл и Вода.',
    details: [
      'Год, месяц, день и час рождения образуют 4 столпа. Главный элемент дня рождения («Господин Дня») определяет твою базовую природу и то, какие стихии приносят деньги и поддержку.',
      'В разделе «На каждый день» Восточный оракул Тун Шу также подсказывает энергию текущих суток и совместимость дня с твоим тотемом.',
    ],
  },
  finance_code: {
    cat: 'astro',
    icon: 'briefcase',
    title: 'Финансовый Код Капитала',
    short: 'Астрологический разбор твоих денежных ключей: Солнца, Венеры и Сатурна в натальной карте.',
    details: [
      'Солнце отвечает за масштаб амбиций, Венера — за притяжение ресурсов и ценность, а Сатурн — за стратегию и сохранение капитала.',
      'Инструмент подсвечивает подходящие финансовые ниши, твой естественный стиль заработка и правила защиты от потерь.',
    ],
  },
  karma: {
    cat: 'astro',
    icon: 'north_node_v2',
    title: 'Кармический паспорт (Раху, Кету, Лилит)',
    short: 'Ось Лунных Узлов и Чёрная Луна: опыт прошлого, главная задача развития и зона скрытых искушений.',
    details: [
      'Кету показывает наработанный фундамент и привычные реакции. Раху указывает вектор роста и новые качества, которые важно освоить в этой жизни.',
      'Чёрная Луна (Лилит) подсвечивает эмоциональные ловушки, страхи и иллюзии, где легко потерять энергию.',
    ],
  },
  synastry: {
    cat: 'astro',
    icon: 'heart',
    title: 'Синастрия и Детский гороскоп',
    short: 'Наложение двух карт для проверки совместимости пары, а также путеводитель по талантам ребёнка.',
    details: [
      'В Синастрии сравниваются Солнце, Луна, Венера, Марс и Меркурий обоих партнёров — видно, где рождается притяжение и где нужны компромиссы.',
      'Детский астро-путеводитель помогает бережно раскрыть таланты ребёнка, подобрать ключ к учёбе и понять, что даёт ему чувство защищённости.',
    ],
  },
  lunar_beauty: {
    cat: 'daily',
    icon: 'moon',
    title: 'Луна и Бьюти-гид',
    short: 'Лунный календарь суток с символом дня и подбор лучших дат для стрижки, окрашивания и ухода.',
    details: [
      'Учитывает номер лунного дня, фазу роста или убывания Луны и знак Зодиака. Растущая Луна ускоряет рост волос и напитывает кожу, убывающая — помогает надолго сохранить форму стрижки.',
      'Отмечает особые «денежные» дни и неблагоприятные лунные сутки (9, 15, 23, 29-й), когда стрижку лучше перенести.',
    ],
  },
  biorhythms: {
    cat: 'daily',
    icon: 'fire',
    title: 'Биоритмы и Энергия',
    short: 'Расчёт трёх природных циклов от даты рождения: физического (23 дня), эмоционального (28) и интеллектуального (33).',
    details: [
      'Помогает планировать нагрузку без выгорания: в дни пика физики легче даётся спорт и сложные дела, на подъёме интеллекта — переговоры и обучение.',
      'Когда кривая проходит через ноль («критический день»), возможны перепады настроения или рассеянность — в такие моменты лучше не перегружать себя.',
    ],
  },
  astrohours: {
    cat: 'daily',
    icon: 'hourglass',
    title: 'Астро-часы суток',
    short: 'Древняя система планетарных часов: каждый час дня и ночи управляется своей планетой.',
    details: [
      'В отличие от обычных 60 минут, планетарный час рассчитывается от точного времени восхода и заката Солнца в твоём городе.',
      'Час Солнца и Юпитера хорош для важных просьб и старта дел, час Венеры — для свиданий и творчества, час Меркурия — для писем и сделок, а час Сатурна — для порядка.',
    ],
  },
  daily_advice: {
    cat: 'daily',
    icon: 'star',
    title: 'Совет дня (3 ключа)',
    short: 'Три разных взгляда на текущие сутки: подсказка Луны, код Числа и вектор Солнца.',
    details: [
      'Ключ Луны настраивает на эмоциональный фон и интуицию дня, Ключ Числа даёт конкретный практический фокус через нумерологию, а Ключ Солнца подсвечивает главную стратегическую задачу.',
    ],
  },
  retro: {
    cat: 'daily',
    icon: 'saturn',
    title: 'Ретро-светофор (Петли планет)',
    short: 'Светофор дел для периодов ретроградности и теневых петель Меркурия, Венеры, Марса, Юпитера и Сатурна.',
    details: [
      'Ретроградность — оптическая иллюзия с Земли, когда планета кажется движущейся назад. В такие периоды замедляются внешние процессы, но отлично идут ревизия и возврат к старым делам.',
      'Светофор сразу показывает, можно ли сегодня покупать технику, подписывать сделки, начинать проекты или выяснять отношения.',
    ],
  },
  love_daily: {
    cat: 'daily',
    icon: 'swan',
    title: 'Энергия отношений на день',
    short: 'Ежедневный компас близости по орбитам Венеры, Марса, Луны и предупреждение о Холостой Луне.',
    details: [
      'Оценивает уровень романтики, страсти и взаимопонимания на конкретную дату — как для личного фона, так и для пары.',
      'Предупреждает о периодах «Холостой Луны» (Луны без курса), когда новые знакомства и серьёзные разговоры часто не получают развития.',
    ],
  },
  numerology: {
    cat: 'daily',
    icon: 'square_magic',
    title: 'Нумерология: Путь, Имя и Союз',
    short: 'Расчёт Числа Жизненного Пути, вибрации имени, энергии дня и совместимости двух дат.',
    details: [
      'Переводит дату рождения и буквы имени в базовые архетипы чисел от 1 до 9 (плюс управляющие числа 11 и 22), раскрывая твой природный стиль действий и совместимость в паре.',
    ],
  },
  tarot: {
    cat: 'oracle',
    icon: 'tarot_v2',
    title: 'Карты Таро (78 Арканов)',
    short: 'Символическая система из 22 Старших и 56 Младших Арканов для глубокого анализа ситуации.',
    details: [
      'Доступны расклады «Карта дня», «На пару» и «Триплет» (Прошлое / Настоящее / Вектор развития) с учётом прямого и перевёрнутого положения карт.',
      'Чтобы сохранить ценность ответа и не превращать гадание в рулетку, после расклада активируется 12-часовая Печать Хранителя.',
    ],
  },
  runes: {
    cat: 'oracle',
    icon: 'runes',
    title: 'Скандинавские Руны (Старший Футарк)',
    short: 'Древний северный оракул из 24 рун для чётких, прямых ответов и оценки вектора силы.',
    details: [
      'Руны работают как прямой советчик в делах, защите и выборе пути. Поддерживают расклад одной руны, рунический крест и расклад на отношения.',
    ],
  },
  iching: {
    cat: 'oracle',
    icon: 'yinyang',
    title: 'Ицзин (Книга Перемен)',
    short: 'Древнекитайский оракул из 64 гексаграмм, раскрывающий скрытую динамику изменений в твоей ситуации.',
    details: [
      'Шесть бросков трёх монет формируют снизу вверх гексаграмму из сплошных (Ян — действие) и прерывистых (Инь — принятие) черт.',
      'Ицзин не даёт фатального приговора, а показывает, в какой фазе находится процесс сейчас и как действовать мудро, чтобы повернуть поток в свою пользу.',
    ],
  },
  ramli: {
    cat: 'oracle',
    icon: 'hourglass',
    title: 'Песочная Книга (Рамли / Геомантия)',
    short: 'Арабский и средневековый оракул 16 сакральных фигур, рождающихся из ритма прикосновений к песку.',
    details: [
      'Четыре серии прикосновений считывают твой бессознательный импульс и складываются в одну из 16 геомантических фигур (Путь, Фортуна, Союз, Радость и др.).',
      'Рамли славится чёткостью и практичностью: он отлично отвечает на конкретные земные вопросы про дела, дорогу, выбор и результат.',
    ],
  },
  mantra: {
    cat: 'oracle',
    icon: 'lotus',
    title: 'Мантра и Дыхание (ритм 4-4-4-4)',
    short: 'Практика квадратного дыхания и звуковой вибрации для быстрого снятия тревоги и фокусировки.',
    details: [
      'Ритм «4 секунды вдох — 4 задержка — 4 выдох — 4 пауза» выравнивает сердечный ритм и переключает нервную систему из стресса в спокойную ясность.',
      'Звуковая мантра помогает остановить внутренний диалог перед важным решением или медитацией.',
    ],
  },
  magic_ball: {
    cat: 'oracle',
    icon: 'ball',
    title: 'Магический Шар Судьбы',
    short: 'Интуитивный оракул быстрого отклика для моментов, когда нужен лаконичный знак «да / нет / выжди».',
    details: [
      'Работает по принципу синхронистичности Юнга: сформулируй чёткий закрытый вопрос про себя и коснись сферы, чтобы поймать подсказку момента.',
    ],
  },
  asc_mc_houses: {
    cat: 'astro',
    icon: 'compass',
    title: 'Асцендент (Asc), MC и 12 Домов',
    short: 'Сетка твоей натальной карты: точка восхода (маска и стиль), зенит (карьера) и 12 сфер жизни.',
    details: [
      'Асцендент (Asc) — знак, восходивший на востоке в минуту твоего рождения: он определяет твоё первое впечатление, внешнюю подачу и то, как ты начинаешь новые дела.',
      'Середина Неба (MC) — высшая точка карты: твоё призвание, статус и главные вершины. Остальные 12 домов делят жизнь на сферы (1 — личность, 2 — деньги, 4 — семья, 7 — партнёрство, 10 — карьера и т.д.).',
    ],
  },
  jung: {
    cat: 'oracle',
    icon: 'dream_v2',
    title: 'Юнгианский сонник',
    short: 'Толкование снов через архетипы подсознания Карла Юнга, эмоции сна и текущую фазу Луны.',
    details: [
      'Вместо устаревших шаблонов инструмент разбирает символы как послания твоего бессознательного (Тень, Анима/Анимус, Самость) с учётом лунных суток.',
    ],
  },
  sigil_workshop: {
    cat: 'craft',
    icon: 'amulet',
    title: 'Мастерская Сигил и Талисманов',
    short: 'Генератор персональных графических оберегов и ювелирных обоев 1080×1920 с отправкой в чат.',
    details: [
      'Сигила строится из букв твоего имени или намерения, планетарного дня недели и сакральной геометрии (Роза и Крест, Квадрат Агриппы, Натальная Звезда, Октаграмма или Древо Сефирот).',
      'Готовый талисман можно оформить в стиле Неон или Чеканка, выбрать металл, фон и отправить себе в Telegram как обои.',
    ],
  },
  alchemy_craft: {
    cat: 'craft',
    icon: 'candle',
    title: 'Камни, Свечи и Чайный алхимик',
    short: 'Прикладные ритуалы гармонии: подбор минералов по натальной карте, цвет свечи и травяные сборы.',
    details: [
      'Камни-талисманы подбираются с учётом знаков твоей карты, свечная магия помогает сфокусировать намерение, а Чайный алхимик составляет рецепт напитка под настроение и стихию.',
    ],
  },
  saros: {
    cat: 'craft',
    icon: 'north_node_v2',
    title: 'Колесо Сароса (цикл 18.6 лет)',
    short: 'Кармическая спираль возвращения и противофазы Лунных Узлов каждые 9 и 18.6 лет.',
    details: [
      'В возрасте ~18.6, ~37.2 и ~55.8 лет Лунные Узлы возвращаются в твоё натальное положение — это годы главных судьбоносных поворотов и проверки вектора жизни.',
      'В промежуточные точки (~9.3, ~27.9, ~46.5 лет) происходит противофаза Узлов, когда жизнь мягко корректирует курс и просит отпустить устаревшие привычки.',
    ],
  },
  astral_compass: {
    cat: 'craft',
    icon: 'compass',
    title: 'Астральный Компас Суток',
    short: 'Персональный расчёт удачных и напряжённых часов дня по прохождению Луны и Солнца через твои дома.',
    details: [
      'Помогает выбирать лучшее окно внутри дня для переговоров, запуска задач или спокойного отдыха, опираясь на твою личную сетку домов.',
    ],
  },
  shadow_mirror: {
    cat: 'craft',
    icon: 'mirror',
    title: 'Зеркало Тени на Сегодня',
    short: 'Радар скрытых уязвимостей суток по напряжённым аспектам Лилит, Хирона и Сатурна.',
    details: [
      'Подсвечивает, где сегодня возможны эмоциональные триггеры, самокритика или иллюзии, чтобы ты мог вовремя заметить ловушку и не слить энергию в конфликт.',
    ],
  },
  fortuna_window: {
    cat: 'craft',
    icon: 'clover',
    title: 'Золотое Окно Фортуны',
    short: 'Расчёт точного 2-часового портала везения в месяце по градусу твоего натального Парса Фортуны.',
    details: [
      'Парс Фортуны (Колесо Счастья) — арабская точка в карте, соединяющая Солнце, Луну и Асцендент. Когда транзитные светила активируют её градус, открывается короткое окно максимальной удачи и синхронистичности.',
    ],
  },
  shadow_twin: {
    cat: 'craft',
    icon: 'moon',
    title: 'Теневой Двойник (Лилит и Плутон)',
    short: 'Глубинный юнгианский психоанализ твоей Тени, скрытой силы Плутона и сценариев Чёрной Луны.',
    details: [
      'Помогает увидеть подавленные желания, страхи и тайный ресурс, который просыпается в кризисные моменты и превращает уязвимость в личную мощь.',
    ],
  },
  power_window: {
    cat: 'craft',
    icon: 'calendar',
    title: 'Окно Силы на 30 дней',
    short: 'Персональный сканер лучших и напряжённых дат ближайшего месяца по транзитам к твоей карте.',
    details: [
      'Выделяет дни максимального резонанса для важных шагов, а также даты, когда лучше сбавить обороты и заняться рутиной.',
    ],
  },
  star_of_magi: {
    cat: 'craft',
    icon: 'star',
    title: 'Звезда Магов (Неподвижные звёзды)',
    short: 'Проверка соединений твоих натальных планет с великими звёздами неба: Сириусом, Регулом, Спикой и Антаресом.',
    details: [
      'В отличие от планет, неподвижные звёзды дают редкие, яркие дары масштаба, славы, таланта или защиты, если стоят в точном соединении с твоим Солнцем, Луной или Асцендентом.',
    ],
  },
  eclipse_gates: {
    cat: 'craft',
    icon: 'fire',
    title: 'Врата Затмений и Порталов',
    short: 'Определение точного дома твоей натальной карты, в котором разворачивается текущий коридор затмений.',
    details: [
      'Показывает, в какой именно сфере жизни (отношения, карьера, финансы, переезд или внутренний мир) затмение закрывает старую главу и открывает новую на ближайшие полгода.',
    ],
  },
  astro_archetype: {
    cat: 'craft',
    icon: 'temple',
    title: 'Астро-Архетип: Древний Бог',
    short: 'Определение твоего мифологического покровителя (Аполлон, Афина, Гермес, Афродита, Арес, Кронос и др.) по силе планет.',
    details: [
      'Вычисляет самую сильную планету в твоей натальной карте и раскрывает её античный архетип: твой стиль побед, природную харизму и главный жизненный миф.',
    ],
  },
};
const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'astro', label: 'Астропроцессор' },
  { id: 'daily', label: 'Каждый день' },
  { id: 'oracle', label: 'Оракулы' },
  { id: 'craft', label: 'Мастерская' },
];

export function KeeperGlossaryButton({ style }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [selectedKey, setSelectedKey] = useState(null);

  const isLight = getAppTheme() === 'gold';
  const entries = Object.entries(GLOSSARY).filter(([, item]) => {
    const matchCat = cat === 'all' || item.cat === cat;
    const q = query.trim().toLowerCase();
    const fullText = `${item.title} ${item.short} ${(item.details || []).join(' ')}`.toLowerCase();
    const matchQ = !q || fullText.includes(q);
    return matchCat && matchQ;
  });

  const activeItem = selectedKey ? GLOSSARY[selectedKey] : null;
  const activeRoute = selectedKey ? TOOL_ROUTES[selectedKey] : null;

  const modalContent = (
    <section style={{ marginTop: '-6px' }}>
      {activeItem ? (
        <section>
          <button
            type="button"
            onClick={() => setSelectedKey(null)}
            style={{
              padding: '7px 12px',
              marginBottom: '12px',
              borderRadius: '10px',
              border: isLight ? '1px solid rgba(180,125,20,0.4)' : '1px solid rgba(255,224,102,0.4)',
              background: isLight ? 'rgba(245,196,81,0.18)' : 'rgba(255,224,102,0.12)',
              color: isLight ? '#8a5d0b' : '#ffe066',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ← Назад ко всем инструментам
          </button>

          <section style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <ThemeIcon name={activeItem.icon} size={32} />
            <strong style={{ fontSize: '16px', color: isLight ? '#8a5d0b' : '#ffe066', lineHeight: 1.3 }}>
              {activeItem.title}
            </strong>
          </section>

          <p
            style={{
              margin: '0 0 12px',
              padding: '10px 12px',
              borderRadius: '12px',
              background: isLight ? 'rgba(138,93,11,0.08)' : 'rgba(255,224,102,0.1)',
              borderLeft: isLight ? '3px solid #8a5d0b' : '3px solid #ffe066',
              fontSize: '13.5px',
              fontWeight: 600,
              lineHeight: 1.45,
            }}
          >
            {activeItem.short}
          </p>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13.5px', lineHeight: 1.6, marginBottom: activeRoute ? '14px' : 0 }}>
            {activeItem.details.map((paragraph, idx) => (
              <p key={idx} style={{ margin: 0 }}>{paragraph}</p>
            ))}
          </section>

          {activeRoute && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate(activeRoute);
              }}
              style={{
                width: '100%',
                padding: '11px 14px',
                borderRadius: '12px',
                border: isLight ? '1px solid rgba(180,125,20,0.55)' : '1px solid rgba(255,224,102,0.65)',
                background: isLight
                  ? 'linear-gradient(135deg, rgba(245,196,81,0.38), rgba(192,132,252,0.28))'
                  : 'linear-gradient(135deg, rgba(255,224,102,0.26), rgba(168,85,247,0.34))',
                color: isLight ? '#784f08' : '#ffe066',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '7px',
              }}
            >
              <ThemeIcon name={activeItem.icon} size={17} />
              <span>Открыть инструмент →</span>
            </button>
          )}
        </section>
      ) : (
        <section>
          <section style={{ position: 'relative', marginBottom: '10px' }}>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по инструментам и терминам..."
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 34px 9px 12px',
                borderRadius: '11px',
                border: isLight ? '1px solid rgba(180,125,20,0.42)' : '1px solid rgba(255,224,102,0.35)',
                background: isLight ? '#ffffff' : 'rgba(13,10,22,0.75)',
                color: isLight ? '#241734' : '#ffffff',
                fontSize: '13px',
              }}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: isLight ? '#6b587c' : '#94a3b8',
                  fontSize: '15px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: '2px 6px',
                }}
              >
                ✕
              </button>
            )}
          </section>

          <section style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '12px' }}>
            {CATEGORIES.map((c) => {
              const active = cat === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCat(c.id)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '99px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active
                      ? (isLight ? '1px solid #8a5d0b' : '1px solid #ffe066')
                      : (isLight ? '1px solid rgba(36,23,52,0.18)' : '1px solid rgba(255,255,255,0.18)'),
                    background: active
                      ? (isLight ? 'rgba(245,196,81,0.32)' : 'rgba(255,224,102,0.22)')
                      : 'transparent',
                    color: active
                      ? (isLight ? '#784f08' : '#ffe066')
                      : (isLight ? '#4a3860' : '#cbd5e1'),
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </section>

          <section style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {entries.length === 0 ? (
              <p style={{ textAlign: 'center', fontSize: '13px', opacity: 0.75, margin: '12px 0' }}>
                Ничего не найдено. Попробуй другое слово.
              </p>
            ) : (
              entries.map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedKey(key)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '10px 12px',
                    borderRadius: '13px',
                    border: isLight ? '1px solid rgba(180,125,20,0.26)' : '1px solid rgba(255,224,102,0.22)',
                    background: isLight ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.04)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  <span style={{ marginTop: '2px', flexShrink: 0 }}>
                    <ThemeIcon name={item.icon} size={22} />
                  </span>
                  <span style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: '13.5px', color: isLight ? '#8a5d0b' : '#ffe066', marginBottom: '3px' }}>
                      {item.title}
                    </strong>
                    <span style={{ display: 'block', fontSize: '12.5px', color: isLight ? '#3b2852' : '#e2e8f0', lineHeight: 1.4 }}>
                      {item.short}
                    </span>
                    <span style={{ display: 'inline-block', marginTop: '5px', fontSize: '11.5px', fontWeight: 700, color: isLight ? '#6d28d9' : '#c084fc' }}>
                      Подробнее →
                    </span>
                  </span>
                </button>
              ))
            )}
          </section>
        </section>
      )}
    </section>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSelectedKey(null);
          setQuery('');
          setCat('all');
          setOpen(true);
        }}
        style={{ ...style, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '7px' }}
      >
        <ThemeIcon name="book_v2" size={18} />
        <span>Словарь инструментов и символов →</span>
      </button>
      <ManuscriptModal
        isOpen={open}
        title={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ThemeIcon name="book_v2" size={20} />
            <span>Словарь Книги Теней</span>
          </span>
        }
        footer={modalContent}
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export default function TermHint({ id }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const item = GLOSSARY[id];
  if (!item) return null;

  const isLight = getAppTheme() === 'gold';
  const targetRoute = TOOL_ROUTES[id];

  return (
    <>
      <span
        onClick={(e) => {
          e.stopPropagation();
          setExpanded(false);
          setOpen(true);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '16px',
          height: '16px',
          marginLeft: '5px',
          borderRadius: '50%',
          fontSize: '10.5px',
          fontWeight: 700,
          color: '#ffe066',
          border: '1px solid rgba(255,224,102,0.6)',
          background: 'rgba(255,224,102,0.12)',
          cursor: 'pointer',
          verticalAlign: 'middle',
        }}
      >
        ?
      </span>
      <ManuscriptModal
        isOpen={open}
        title={
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ThemeIcon name={item.icon || 'star'} size={20} />
            <span>{item.title}</span>
          </span>
        }
        footer={
          <section style={{ marginTop: '-6px' }}>
            <p style={{ fontSize: '14.5px', lineHeight: 1.55, margin: '0 0 12px', fontWeight: 600 }}>{item.short}</p>
            {!expanded ? (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '11px',
                  border: isLight ? '1px solid rgba(180,125,20,0.45)' : '1px solid rgba(255,224,102,0.45)',
                  background: isLight ? 'rgba(245,196,81,0.22)' : 'rgba(255,224,102,0.14)',
                  color: isLight ? '#8a5d0b' : '#ffe066',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Читать подробнее →
              </button>
            ) : (
              <section style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '13.5px', lineHeight: 1.6, paddingTop: '8px', borderTop: '1px solid rgba(255,224,102,0.2)' }}>
                {item.details.map((p, idx) => (
                  <p key={idx} style={{ margin: 0 }}>{p}</p>
                ))}
                {targetRoute && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(targetRoute);
                    }}
                    style={{
                      width: '100%',
                      marginTop: '4px',
                      padding: '10px',
                      borderRadius: '11px',
                      border: isLight ? '1px solid rgba(180,125,20,0.45)' : '1px solid rgba(255,224,102,0.45)',
                      background: isLight ? 'rgba(245,196,81,0.22)' : 'rgba(255,224,102,0.14)',
                      color: isLight ? '#8a5d0b' : '#ffe066',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Открыть инструмент →
                  </button>
                )}
              </section>
            )}
          </section>
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}
