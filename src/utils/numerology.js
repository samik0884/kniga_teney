const PYTHAGORAS = {
  A: 1, J: 1, S: 1, А: 1, И: 1, С: 1, Ъ: 1,
  B: 2, K: 2, T: 2, Б: 2, Й: 2, Т: 2, Ы: 2,
  C: 3, L: 3, U: 3, В: 3, К: 3, У: 3, Ь: 3,
  D: 4, M: 4, V: 4, Г: 4, Л: 4, Ф: 4, Э: 4,
  E: 5, N: 5, W: 5, Д: 5, М: 5, Х: 5, Ю: 5,
  F: 6, O: 6, X: 6, Е: 6, Ё: 6, Н: 6, Ц: 6, Я: 6,
  G: 7, P: 7, Y: 7, Ж: 7, О: 7, Ч: 7,
  H: 8, Q: 8, Z: 8, З: 8, П: 8, Ш: 8,
  I: 9, R: 9, Р: 9, Щ: 9,
};

function reduceNum(n, keepMaster = true) {
  let v = Math.abs(Math.round(Number(n) || 0));
  while (v > 9) {
    if (keepMaster && (v === 11 || v === 22)) return v;
    v = String(v).split('').reduce((acc, d) => acc + Number(d), 0);
  }
  return v || 9;
}

function sumDateDigits(dateStr, keepMaster = true) {
  const digits = (dateStr || '').replace(/\D/g, '');
  if (!digits) return null;
  const total = digits.split('').reduce((acc, d) => acc + Number(d), 0);
  return reduceNum(total, keepMaster);
}

function calcNameNumber(rawName) {
  const clean = (rawName || '').toUpperCase().replace(/[^A-ZА-ЯЁ]/g, '');
  if (!clean) return 7;
  const total = clean.split('').reduce((acc, ch) => acc + (PYTHAGORAS[ch] || 1), 0);
  return reduceNum(total, true);
}

function calcDayNumber(birthDate, targetDate) {
  const [, bm = 4, bd = 23] = (birthDate || '1993-04-23').split('-').map(Number);
  const [ty = 2026, tm = 12, td = 16] = (targetDate || new Date().toISOString().split('T')[0]).split('-').map(Number);
  const yearRoot = reduceNum(String(ty).split('').reduce((a, b) => a + Number(b), 0), false);
  return reduceNum(bd + bm + td + tm + yearRoot, false);
}
export const NUM_MEANINGS = {
  1: { name: 'Импульс Лидера', short: 'Воля, старт и смелость', desc: 'Энергия первопроходца и чистой инициативы. Ваша сила — в умении брать ответственность и прокладывать путь там, где другие сомневаются.' },
  2: { name: 'Алхимия Гармонии', short: 'Интуиция, дипломатия и союз', desc: 'Тонкая чувствительность, умение слышать полутона и соединять людей. Вы достигаете большего через партнёрство и мягкую мудрость.' },
  3: { name: 'Искра Творца', short: 'Вдохновение, слово и радость', desc: 'Лёгкость самовыражения, харизма и живой поток идей. Удача приходит через общение, творчество и открытость миру.' },
  4: { name: 'Опора Порядка', short: 'Система, труд и фундамент', desc: 'Мастерство формы, надёжность и стратегия. Любая большая цель покоряется вам шаг за шагом через ясность и дисциплину.' },
  5: { name: 'Ветер Перемен', short: 'Свобода, движение и риск', desc: 'Жажда нового опыта, путешествий и живых впечатлений. Не держитесь за старое — ваш рост рождается в смелом обновлении.' },
  6: { name: 'Сердце Дома', short: 'Любовь, забота и красота', desc: 'Магнетизм тепла, верности и эстетики. Вы создаёте пространство доверия, в котором расцветают близкие и проекты.' },
  7: { name: 'Зов Мудреца', short: 'Глубина, поиск и интуиция', desc: 'Аналитический ум в союзе с мистическим чутьём. Ответы приходят в тишине, через наблюдение за знаками и знание сути вещей.' },
  8: { name: 'Поток Силы', short: 'Масштаб, статус и изобилие', desc: 'Энергия управления материей, финансами и большими целями. Баланс щедрости и твёрдых границ открывает вам двери успеха.' },
  9: { name: 'Свет Завершения', short: 'Мудрость, миссия и отдача', desc: 'Широта души и умение видеть картину целиком. Освобождая место от отжившего, вы притягиваете события высшего порядка.' },
  11: { name: 'Мастер Озарения', short: 'Высшая интуиция и свет', desc: 'Мастер-число духовного проводника. Ваше слово и пример способны вдохновлять и пробуждать других людей.' },
  22: { name: 'Мастер Архитектор', short: 'Воплощение великих замыслов', desc: 'Мастер-число созидателя. Вы способны превращать смелые мечты в прочную, осязаемую реальность.' },
};

export function calculateNumerology({ name, birthDate, partnerDate, targetDate }) {
  const destiny = sumDateDigits(birthDate, true) || 9;
  const nameCode = calcNameNumber(name);
  const dayCode = calcDayNumber(birthDate, targetDate);
  const partnerDest = partnerDate ? sumDateDigits(partnerDate, true) : null;
  const unionCode = partnerDest ? reduceNum(destiny + partnerDest, true) : null;

  const block = (icon, label, num) => {
    const m = NUM_MEANINGS[num] || NUM_MEANINGS[reduceNum(num, false)];
    return `<p><strong>${icon} ${label}: ${num} — ${m.name}</strong><br/>${m.desc}</p>`;
  };

  let html = block('🧭', 'Путь Судьбы (по дате рождения)', destiny);
  html += block('✨', `Код Имени (${name || 'Путник'})`, nameCode);
  html += block('☀️', `Вибрация Дня (${targetDate})`, dayCode);
  if (unionCode) html += block('💞', 'Число Вашего Союза', unionCode);

  return {
    destiny,
    nameCode,
    dayCode,
    unionCode,
    meta: {
      destiny: NUM_MEANINGS[destiny],
      nameCode: NUM_MEANINGS[nameCode],
      dayCode: NUM_MEANINGS[dayCode],
      unionCode: unionCode ? NUM_MEANINGS[unionCode] : null,
    },
    html,
  };
}
