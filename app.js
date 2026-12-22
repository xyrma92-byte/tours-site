/* Махнули — анкета-конструктор поездки. Статический сайт, без сервера.
   «ИИ-черновик» собирается в браузере по правилам из ответов (внешний ИИ-API не используется). */
(function () {
'use strict';
const CFG = window.SITE_CONFIG || {};
const CUR = CFG.currency || '$';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => CUR + Math.round(n).toLocaleString('ru-RU');
const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const n1 = n % 10; if (n > 10 && n < 20) return c; if (n1 > 1 && n1 < 5) return b; if (n1 === 1) return a; return c; };
const get = (o, path) => path.split('.').reduce((x, k) => (x || {})[k], o);
// ссылка на чат с готовым текстом: t.me отвечает 404/400 на длинных адресах (проверено: 200 при ~3900 знаков, 400 при ~5900),
// поэтому в ?text= кладём ТОЛЬКО короткое резюме (закодированное ≤ TG_MAX), а полный текст копируем в буфер
const TG_MAX = 2500; // длина закодированного текста в URL
const TG_TAIL = '\n…\n(полный текст заявки — следующим сообщением)';
function tgText(text, tail) {
  tail = tail == null ? TG_TAIL : tail;
  if (encodeURIComponent(text).length <= TG_MAX) return { text, cut: false };
  let lo = 0, hi = text.length;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (encodeURIComponent(text.slice(0, m) + tail).length <= TG_MAX) lo = m; else hi = m - 1; }
  return { text: text.slice(0, lo).replace(/\s+\S*$/, '') + tail, cut: true };
}
function tgLink(text) {
  const base = CFG.telegram || '#';
  if (!text || base === '#' || /t\.me\/\+/.test(base)) return base;
  return base + (base.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(tgText(text).text);
}

/* ---------------- контакты и подстановки из config.js ---------------- */
function fillStatic() {
  $$('[data-brand]').forEach(e => e.textContent = CFG.companyName || e.textContent);
  $$('[data-tagline]').forEach(e => e.textContent = CFG.tagline || '');
  $$('[data-hosts]').forEach(e => e.textContent = CFG.hosts || e.textContent);
  $$('[data-city]').forEach(e => e.textContent = (CFG.hostsCity || 'Нячанге').split(',')[0].replace(/^Нячанг$/, 'Нячанге'));
  $$('[data-hours]').forEach(e => e.textContent = CFG.responseHours || 24);
  $$('[data-phone]').forEach(e => e.textContent = CFG.phone || '');
  $$('[data-phone-link]').forEach(e => e.href = CFG.phoneHref || '#');
  $$('[data-email]').forEach(e => e.textContent = CFG.email || '');
  $$('[data-email-link]').forEach(e => e.href = 'mailto:' + (CFG.email || ''));
  $$('[data-tg]').forEach(e => e.href = tgLink(e.dataset.tg || ''));
  $$('[data-tg-user]').forEach(e => e.textContent = CFG.telegramUser || '');
  $$('[data-tg2]').forEach(e => { if (CFG.telegram2) e.href = CFG.telegram2; else e.hidden = true; });
  $$('[data-tg2-user]').forEach(e => e.textContent = CFG.telegram2User || '');
  $$('[data-insta]').forEach(e => { let u = CFG[e.dataset.insta]; if (u) { e.href = u.replace('://instagram.com', '://www.instagram.com'); } else e.hidden = true; });
  $$('[data-wa]').forEach(e => e.href = (CFG.whatsapp || '#') + (CFG.whatsapp ? '?text=' + encodeURIComponent(e.dataset.wa || '') : ''));
  $$('[data-operator]').forEach(e => e.textContent = [CFG.operator, CFG.operatorIds].filter(Boolean).join(', '));
  $$('[data-site]').forEach(e => e.textContent = CFG.siteUrl || '[адрес сайта — будет указан после выбора домена]');
  const P = CFG.prices || {};
  $$('[data-price]').forEach(e => { const v = get(P, e.dataset.price); if (v != null) e.textContent = money(v); });
  $$('[data-unit]').forEach(e => { const p = P[e.dataset.unit]; if (p) e.textContent = p.unit; });
  $$('[data-pricecell]').forEach(e => { const p = P[e.dataset.pricecell]; if (p) e.textContent = p.unit === 'за день' ? money(p.from) + '/день' : (p.from === p.to ? '' : 'от ') + money(p.from); });
  $$('[data-vipcell]').forEach(e => { if (CFG.vip) e.textContent = 'от ' + money(CFG.vip.from || 0); });
  $$('[data-guidepp]').forEach(e => e.textContent = get(CFG, 'payment.guidePrepayPercent') ?? 100);
  $$('[data-tourpp]').forEach(e => e.textContent = get(CFG, 'payment.tourPrepayPercent') ?? 30);
  $$('[data-guiderev]').forEach(e => e.textContent = CFG.guideRevisionsDays || 14);
  $$('[data-group-note]').forEach(e => e.textContent = `Сопровождение — за группу до ${CFG.groupIncluded || 4} человек, каждый следующий +${money(CFG.extraPersonPerDay || 0)} в день. Транспорт, такси и входные билеты — отдельно.`);
  const al = $('#addonsList');
  $$('[data-cfg-text]').forEach(e => { const v = CFG[e.dataset.cfgText]; if (v) e.textContent = v; });
  const vp = $('#vipPack');
  if (vp) { if (!CFG.vip) vp.remove(); else { const v = CFG.vip; vp.innerHTML = `<span class="ribbon">VIP</span>
    <div class="vip-head"><div class="pack-top"><span class="pack-ico">👑</span><h3>${esc(v.title)}</h3><p class="pack-sub">${esc(v.sub || '')}</p></div>
    <p class="price vip-price"><small>от</small> <b>${money(v.from || 0)}</b> <small>за организацию</small><span class="vip-pn">${esc(v.priceNote || '')}</span></p></div>
    <ul class="ticks vip-ticks">${(v.items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <div class="vip-foot"><p class="pack-note">${esc(v.note || '')}</p><a class="btn primary" href="#plan" data-pick="vip">Обсудить VIP</a></div>`; } }
  if (al) al.innerHTML = (CFG.addons || []).map(a => `<div class="addon"><span class="ti">${ADDON_ICON[a.id] || '➕'}</span><div><b>${esc(a.title)}</b><small>${esc(a.note || '')}</small></div><div class="ap">${addonPrice(a)}<small>${esc(a.unit || '')}</small></div></div>`).join('');
}
const ADDON_ICON = { visa: '🛂', housing: '🏠', car: '🚗', bike: '🛵', transfer: '✈️', cash: '📶', flights: '🎫', hotels: '🏨' };
const addonPrice = a => a.price ? (a.perLeg || a.perCity ? 'от ' : '') + money(a.price) : (a.priceText || 'бесплатно');
const addonCost = a => {
  let v = a.extraPerPerson ? a.price + Math.max(0, people() - (a.baseFor || 2)) * a.extraPerPerson : a.perPerson ? a.price * people() : a.price;
  if (a.perLeg) v *= Math.max(1, S.flightLegs || 2);                  // за каждый перелёт (направление)
  if (a.perCity) v *= Math.max(1, stopsList().length);                // за каждый город
  return v;
};
const addonLabel = a => a.perLeg ? `${a.title}: ${Math.max(1, S.flightLegs || 2)} ${plural(Math.max(1, S.flightLegs || 2), 'перелёт', 'перелёта', 'перелётов')} (билеты оплачиваете сами)` : a.perCity ? `${a.title}: ${Math.max(1, stopsList().length)} ${plural(Math.max(1, stopsList().length), 'город', 'города', 'городов')} (проживание оплачиваете сами)` : a.title;
const isGuideOnly = () => S.pack === 'guide' || S.pack === 'express';
const expressOk = () => days() <= 5;
function syncExpress() { if (S.pack === 'express' && !expressOk()) { S.pack = 'guide'; return true; } return false; }
const vipFrom = () => 'от ' + money((CFG.vip || {}).from || 0);
const VIP = CFG.vip || null;
const isVip = () => S.pack === 'vip';

/* ---------------- справочники ---------------- */
// Концепция отдыха — первый шаг анкеты (визуальные карточки)
const CONCEPTS = [
  { id: 'sea', icon: '🌊', label: 'Море и пляжи', sub: 'тёплая вода, песок, закаты', g: 'linear-gradient(135deg,#1fb5c9,#0c6e8a)' },
  { id: 'islands', icon: '🏝️', label: 'Острова', sub: 'лодки, снорклинг, лагуны', g: 'linear-gradient(135deg,#2bd1b5,#118a8f)' },
  { id: 'chill', icon: '🌴', label: 'Чилл и релакс', sub: 'никуда не спешить', g: 'linear-gradient(135deg,#ffb36b,#ff7a59)' },
  { id: 'seclusion', icon: '🌿', label: 'Уединение', sub: 'тихо, мало людей, природа', g: 'linear-gradient(135deg,#6fbf73,#2f7d5b)' },
  { id: 'party', icon: '🎉', label: 'Тусовки', sub: 'бары, beach-клубы, вечеринки', g: 'linear-gradient(135deg,#ff5fa2,#8a3ffc)' },
  { id: 'mountains', icon: '⛰️', label: 'Горы и прохлада', sub: 'перевалы, водопады, туман', g: 'linear-gradient(135deg,#7d9bb8,#3b5873)' },
  { id: 'sights', icon: '🛕', label: 'Достопри\u00ADмечательности', sub: 'храмы, старые города, история', g: 'linear-gradient(135deg,#e0a458,#a2582a)' },
  { id: 'food', icon: '🍜', label: 'Гастро', sub: 'стритфуд, рынки, кофе', g: 'linear-gradient(135deg,#ff8a3d,#d9480f)' },
  { id: 'active', icon: '🏄', label: 'Активно', sub: 'сёрф, дайвинг, байк, треккинг', g: 'linear-gradient(135deg,#4c8dff,#1f4fd1)' },
  { id: 'spa', icon: '💆', label: 'СПА и wellness', sub: 'массаж, йога, грязи', g: 'linear-gradient(135deg,#c79bf2,#7a4fc9)' },
  { id: 'kids', icon: '🧸', label: 'С детьми', sub: 'спокойное море, парки', g: 'linear-gradient(135deg,#ffd166,#f29e0c)' },
  { id: 'city', icon: '🏙️', label: 'Города и шопинг', sub: 'мегаполисы, рынки, крыши', g: 'linear-gradient(135deg,#8e9aaf,#4a5568)' },
  { id: 'vntrip', icon: '🧭', label: 'Путешествие по Вьетнаму', sub: 'Ханой, Ниньбинь, Сайгон + море в Нячанге', g: 'linear-gradient(135deg,#e2384d,#f2a516)', wide: 1 }
];
const CNAME = Object.fromEntries(CONCEPTS.map(c => [c.id, c]));
const SLIDERS = [
  { id: 'act', l: '🐢 Отдыхать', r: '⚡ Активничать' },
  { id: 'party', l: '🌿 Уединение', r: '🎉 Тусовки' },
  { id: 'city', l: '🏝️ Природа', r: '🛕 Города и места' }
];
const FORMATS = [
  { id: 'vacation', icon: '🏖️', label: 'Отпуск', sub: '1–3 недели отдыха' },
  { id: 'winter', icon: '☀️', label: 'Зимовка', sub: 'месяц и дольше' },
  { id: 'scout', icon: '🔎', label: 'Разведка / переезд', sub: 'посмотреть жизнь, районы, жильё' },
  { id: 'work', icon: '💻', label: 'Удалёнка + отдых', sub: 'нужен интернет и рабочее место' }
];
const HELP = [
  { id: 'flights', label: '🎫 Помощь с авиабилетами', addon: 'flights' }, { id: 'hotels', label: '🏨 Подбор и бронь отелей', addon: 'hotels' }, { id: 'housing', label: '🏠 Жильё на зимовку (все агрегаторы)', addon: 'housing' },
  { id: 'car', label: '🚗 Аренда машины', addon: 'car' }, { id: 'bike', label: '🛵 Аренда байка', addon: 'bike' },
  { id: 'transfer', label: '✈️ Встреча в аэропорту', addon: 'transfer' }, { id: 'cash', label: '📶 SIM и наличные / обмен', addon: 'cash' },
  { id: 'visa', label: '🛂 E-visa', addon: 'visa' }, { id: 'districts', label: '🗺️ Показать районы Нячанга' },
  { id: 'eat', label: '🍽️ Где поесть и купаться' }, { id: 'company', label: '🤝 Просто компания' }
];
const PACKS = [
  { id: 'express', icon: '⚡', label: 'Экспресс-гайд', sub: 'Поездка на 3–5 дней: маршрут по дням и ключевые места, поедете сами' },
  { id: 'guide', icon: '📘', label: 'Соберём тур — гайд', sub: 'Личный план со всеми адресами и маршрутами, поедете сами' },
  { id: 'partial', icon: '📍', label: 'С нами частично', sub: 'Встречаемся в нужных точках: помогаем и подсказываем на месте' },
  { id: 'full', icon: '🧭', label: 'С нами полностью', sub: 'Целые дни вместе, вся логистика на нас' }
];
if (CFG.vip) PACKS.push({ id: 'vip', icon: '👑', label: CFG.vip.title, sub: 'Поможем с авиабилетами, отелями, трансферами и поиском экскурсий, плюс сопровождение' });
// пакет «Освоиться во Вьетнаме» (без гайда) — тексты и цены в config.js → starter
const STARTER = CFG.starter || { tiers: [] };
const STIER = Object.fromEntries((STARTER.tiers || []).map(t => [t.id, t]));
(STARTER.tiers || []).forEach(t => PACKS.push({ id: t.id, icon: t.icon, label: `Освоиться: «${t.title}»`, sub: (t.id === 'start' ? 'виза, SIM, деньги, байк, встреча' : 'всё из «Старт» + банк, жильё, приложения, город, 14 дней чата') + ' — без гайда' }));
const isStarter = () => !!STIER[S.pack];
const starterRange = t => t.from === t.to ? money(t.from) : `≈ ${money(t.from)}–${money(t.to).replace(CUR, '')}`;
function starterChecklist() {
  const t = STIER[S.pack]; if (!t) return [];
  let items = t.items.slice();
  if (t.id === 'startplus') { items = STIER.start.items.concat(items.filter(x => !/^Всё из/.test(x))); if (!S.kids) items = items.filter(x => !/^Для семей/.test(x)); }
  return items;
}
function prepayPct() { const pay = CFG.payment || {}; return isGuideOnly() ? (pay.guidePrepayPercent ?? 100) : isStarter() ? (pay.starterPrepayPercent ?? 50) : (pay.tourPrepayPercent ?? 30); }
const CITIZEN = [{ id: 'ru', label: 'Россия' }, { id: 'by', label: 'Беларусь' }, { id: 'kz', label: 'Казахстан' }, { id: 'other', label: 'Другое' }];
const DREAMS = ['Хотим море без волн и тихий район для детей', 'Ищем квартиру на 2 месяца недалеко от моря', 'Мечтаем встретить рассвет у Ангкор-Вата', 'Хочу прокатиться на байке по горам', 'Первый раз в Азии, немного страшно'];
const COUNTRIES = { vn: '🇻🇳 Вьетнам', th: '🇹🇭 Таиланд', id: '🇮🇩 Бали', kh: '🇰🇭 Камбоджа' };
const FLAG = { vn: '🇻🇳', th: '🇹🇭', id: '🇮🇩', kh: '🇰🇭' };

/* Места: теги концепции 0–3, cost 1–3 (дешево/средне/дорого), хорошие месяцы, идеи с тегами.
   Чтобы добавить место — скопируйте блок. Порядок внутри страны = географический (для маршрута). */
const I = (t, ...tags) => ({ t, tags });
const PLACES = [
  // ---- Вьетнам (с севера на юг) ----
  { id: 'hg', c: 'vn', name: 'Ха Жанг', to: 'в Ха Жанг', cost: 1, good: [3, 4, 5, 9, 10, 11], wet: 'летом ливни и оползни на перевалах', tags: { mountains: 3, active: 3, seclusion: 2, sights: 1 },
    why: 'самая красивая байк-петля страны', eve: 'ужин в гестхаусе с местными',
    ideas: [I('петля Ха Жанг с водителем-изирайдером', 'active', 'mountains'), I('перевал Ма Пи Ленг и река Нхо Куэ', 'mountains', 'seclusion'), I('рынки народностей хмонг', 'sights', 'food'), I('ночёвка в деревне', 'seclusion', 'chill')] },
  { id: 'sapa', c: 'vn', name: 'Сапа', to: 'в Сапу', cost: 1, good: [3, 4, 5, 9, 10, 11], wet: 'зимой холодно и туман, летом дожди', tags: { mountains: 3, active: 2, seclusion: 1, sights: 1, chill: 1 },
    why: 'рисовые террасы и треккинг по деревням', eve: 'горячий котелок и камин',
    ideas: [I('треккинг по рисовым террасам Мыонг Хоа', 'active', 'mountains'), I('канатка на Фансипан — крыша Индокитая', 'mountains', 'sights'), I('травяные ванны красных дао', 'spa', 'chill'), I('ночной рынок Сапы', 'food')] },
  { id: 'hn', c: 'vn', name: 'Ханой и Халонг', to: 'в Ханой', cost: 2, good: [3, 4, 5, 10, 11], wet: 'зимой до +15°, летом жара и ливни', tags: { sights: 3, city: 3, food: 3, islands: 2, party: 1, vntrip: 3 },
    why: 'старый квартал, стритфуд и ночь на корабле в Халонге', eve: 'старый квартал и уличный фо',
    ideas: [I('старый квартал и Храм литературы', 'sights', 'city'), I('ночь на корабле в бухте Халонг', 'islands', 'sea', 'chill'), I('фо, бун ча и кофе с яйцом', 'food'), I('каяки и пещеры Халонга', 'active', 'islands'), I('пивная улица Та Хиен', 'party', 'city'), I('Нинь Бинь: лодки среди карстов', 'sights', 'seclusion')] },
  { id: 'ha', c: 'vn', name: 'Хойан и Хюэ', to: 'в Хойан', cost: 1, good: [2, 3, 4, 5, 6, 7, 8], wet: 'октябрь–ноябрь: ливни и паводки', tags: { sights: 3, food: 3, sea: 2, chill: 1, city: 1, kids: 1, vntrip: 2 },
    why: 'фонари старого Хойана и императорский Хюэ', eve: 'фонари старого Хойана',
    ideas: [I('старый город Хойан на рассвете', 'sights'), I('императорская цитадель Хюэ', 'sights'), I('као лау, бань ми и кулинарный класс', 'food'), I('пляж Ан Банг', 'sea', 'chill'), I('перевал Хайван на байке', 'active', 'mountains'), I('пошив одежды на заказ', 'city'), I('Мраморные горы и Ба На', 'sights', 'kids')] },
  { id: 'nt', c: 'vn', name: 'Нячанг', to: 'в Нячанг', cost: 1, good: [1, 2, 3, 4, 5, 6, 7, 8, 9], wet: 'октябрь–декабрь: дожди и волны', tags: { sea: 3, islands: 2, chill: 2, party: 1, food: 2, kids: 3, spa: 3, active: 2, city: 2, sights: 1, vntrip: 3 },
    why: 'наш дом: море, острова, грязи и всё под рукой', eve: 'прогулка по набережной и ужин с морепродуктами',
    ideas: [I('острова на лодке: снорклинг у островов залива', 'islands', 'active', 'sea'), I('пляж Бай Зай — длинный и пустой', 'sea', 'seclusion', 'chill'), I('грязевые ванны и горячие источники', 'spa', 'chill', 'kids'), I('морепродукты на причале и ночной рынок', 'food'), I('VinWonders: аквапарк и океанариум', 'kids'), I('башни Понагар и пагода Лонг Шон', 'sights'), I('бары на крыше с видом на бухту', 'party', 'city'), I('водопады Ба Хо', 'mountains', 'active'), I('кофейни и рынок Чо Дам', 'food', 'city')] },
  { id: 'nvb', c: 'vn', name: 'Нинь Ван Бэй и Зоклет', to: 'в Нинь Ван Бэй', cost: 2, good: [1, 2, 3, 4, 5, 6, 7, 8, 9], wet: 'октябрь–декабрь: дожди', tags: { seclusion: 3, sea: 3, chill: 3, spa: 2, islands: 2, kids: 1 },
    why: 'тихие бухты в часе от Нячанга, виллы на воде', eve: 'ужин на закате у воды',
    ideas: [I('день на белом пляже Зоклет', 'sea', 'seclusion', 'kids'), I('вилла над водой в бухте Нинь Ван', 'seclusion', 'spa', 'chill'), I('каяк и снорклинг в бухте', 'islands', 'active'), I('спа-день в резорте', 'spa', 'chill')] },
  { id: 'dl', c: 'vn', name: 'Далат', to: 'в Далат', cost: 1, good: [11, 12, 1, 2, 3, 4], wet: 'летом днём ливни, ночью прохладно', tags: { mountains: 3, chill: 2, food: 2, active: 2, sights: 1, kids: 1, seclusion: 1 },
    why: 'прохладные горы в 3,5 часа от Нячанга', eve: 'ночной рынок и горячее соевое молоко',
    ideas: [I('водопады Датанла и Понгур', 'mountains', 'active'), I('кофейные фермы на холмах', 'food', 'chill'), I('сосновые холмы и цветочные фермы', 'seclusion', 'mountains'), I('каньонинг и рафтинг', 'active'), I('клубничные фермы и канатка', 'kids'), I('Безумный дом и старый вокзал', 'sights')] },
  { id: 'mn', c: 'vn', name: 'Муйне', to: 'в Муйне', cost: 1, good: [11, 12, 1, 2, 3, 4], wet: 'летом дожди', tags: { active: 3, sea: 2, chill: 1, seclusion: 1 },
    why: 'кайт-столица Вьетнама и дюны', eve: 'ужин у моря',
    ideas: [I('кайт-урок в сезон ветров', 'active', 'sea'), I('белые дюны на рассвете', 'seclusion', 'sights'), I('Ручей фей и рыбацкая деревня', 'sights'), I('морепродукты у моря', 'food')] },
  { id: 'sg', c: 'vn', name: 'Сайгон и Меконг', to: 'в Сайгон', cost: 2, good: [12, 1, 2, 3, 4], wet: 'май–октябрь: тропические ливни', tags: { city: 3, food: 3, party: 2, sights: 2, vntrip: 3 },
    why: 'энергия мегаполиса, крыши и дельта Меконга', eve: 'крыши первого района',
    ideas: [I('стритфуд-тур по 4-му району', 'food'), I('дворец Независимости и тоннели Кучи', 'sights'), I('дельта Меконга на день', 'sights', 'seclusion'), I('бары и клубы Буй Вьен', 'party'), I('рынок Бен Тхань', 'city')] },
  { id: 'cd', c: 'vn', name: 'Кондао', to: 'на Кондао', cost: 2, good: [3, 4, 5, 6, 7, 8, 9], wet: 'октябрь–февраль: ветер и волны', tags: { seclusion: 3, sea: 3, islands: 2, chill: 2, active: 1 },
    why: 'дикие пляжи и черепахи, почти без туристов', eve: 'тихий ужин в рыбацком порту',
    ideas: [I('пустые пляжи Дам Чау и Ньят', 'sea', 'seclusion'), I('снорклинг и дайвинг на рифах', 'active', 'islands'), I('черепахи на острове Бай Кань (сезон)', 'seclusion', 'kids'), I('байк вдоль побережья', 'active')] },
  { id: 'pq', c: 'vn', name: 'Фукуок', to: 'на Фукуок', cost: 2, good: [11, 12, 1, 2, 3, 4], wet: 'май–октябрь: сезон дождей', tags: { sea: 3, islands: 3, chill: 3, kids: 2, party: 1, active: 1, spa: 1 },
    why: 'белый песок, закаты и южные острова', eve: 'закат и ночной рынок',
    ideas: [I('пляж Сао с белым песком', 'sea', 'chill'), I('южные острова и канатка на Хон Тхом', 'islands', 'kids'), I('снорклинг у Ан Тхой', 'islands', 'active'), I('сафари и аквапарк', 'kids'), I('закат на Санни-Бич', 'party', 'chill'), I('ночной рынок Зыонг Донг', 'food')] },
  // ---- Таиланд ----
  { id: 'cm', c: 'th', name: 'Чиангмай', to: 'в Чиангмай', cost: 1, good: [11, 12, 1, 2], wet: 'март–апрель: дымка от пожаров, летом дожди', tags: { mountains: 2, sights: 2, food: 2, chill: 1, active: 2, spa: 1 },
    why: 'храмы, горы и самая вкусная еда севера', eve: 'ночной базар',
    ideas: [I('храм Дой Сутхеп', 'sights', 'mountains'), I('кулинарный класс и ночной базар', 'food'), I('этичный слоновий заповедник', 'kids', 'seclusion'), I('водопады и треккинг', 'active', 'mountains')] },
  { id: 'bkk', c: 'th', name: 'Бангкок', to: 'в Бангкок', cost: 2, good: [11, 12, 1, 2], wet: 'летом ливни, апрель — жара', tags: { city: 3, sights: 2, food: 3, party: 2 },
    why: 'мегаполис, храмы и стритфуд', eve: 'крыши и ночные рынки',
    ideas: [I('Большой дворец и Ват Арун', 'sights'), I('стритфуд в Чайнатауне', 'food'), I('бары на крышах', 'party', 'city'), I('плавучий рынок', 'sights')] },
  { id: 'phuket', c: 'th', name: 'Пхукет и Краби', to: 'на Пхукет', cost: 2, good: [11, 12, 1, 2, 3, 4], wet: 'май–октябрь: волны на Андаманском море', tags: { sea: 3, islands: 3, party: 2, kids: 2, spa: 2, active: 1, city: 1 },
    why: 'классика: пляжи, Пхи-Пхи и всё для отдыха', eve: 'ужин на ночном рынке',
    ideas: [I('Пхи-Пхи и Пханг Нга на лодке', 'islands', 'sea'), I('пляжи Ката и Карон', 'sea', 'kids'), I('тайский массаж', 'spa', 'chill'), I('Патонг вечером', 'party'), I('скалы Райли в Краби', 'active', 'seclusion'), I('Симиланы в сезон', 'active', 'islands')] },
  { id: 'lanta', c: 'th', name: 'Ко Ланта', to: 'на Ко Ланту', cost: 1, good: [11, 12, 1, 2, 3, 4], wet: 'май–октябрь: многое закрыто', tags: { chill: 3, seclusion: 2, sea: 3, islands: 2, kids: 2 },
    why: 'спокойный остров для чилла и семей', eve: 'закат в баре на пляже',
    ideas: [I('длинные пустые пляжи юга', 'sea', 'seclusion'), I('4 острова на лодке', 'islands'), I('гамак, кокос, ничего не делать', 'chill'), I('национальный парк на юге острова', 'seclusion', 'active')] },
  { id: 'phangan', c: 'th', name: 'Ко Панган', to: 'на Ко Панган', cost: 1, good: [1, 2, 3, 4, 5, 6, 7, 8, 9], wet: 'октябрь–декабрь: дожди в Сиамском заливе', tags: { party: 3, chill: 2, sea: 2, spa: 2, islands: 1, seclusion: 1 },
    why: 'Full Moon, йога-ретриты и тихие бухты на севере', eve: 'вечеринка на пляже',
    ideas: [I('Full Moon / Jungle party', 'party'), I('йога и детокс в Шритану', 'spa', 'chill'), I('тихий пляж Ботл-Бич', 'seclusion', 'sea'), I('лодка на Ко Тао: снорклинг', 'islands', 'active')] },
  // ---- Бали ----
  { id: 'ubud', c: 'id', name: 'Убуд', to: 'в Убуд', cost: 2, good: [4, 5, 6, 7, 8, 9, 10], wet: 'декабрь–февраль: сезон дождей', tags: { spa: 3, chill: 2, sights: 2, mountains: 1, food: 2, seclusion: 1, active: 1 },
    why: 'джунгли, рисовые террасы, йога и храмы', eve: 'ужин в варунге',
    ideas: [I('рисовые террасы Тегаллаланг', 'sights', 'mountains'), I('йога и балийский массаж', 'spa', 'chill'), I('рассвет на вулкане Батур', 'active', 'mountains'), I('храмы Тирта Эмпул и Улун Дану', 'sights'), I('водопады джунглей', 'seclusion', 'active')] },
  { id: 'canggu', c: 'id', name: 'Чангу', to: 'в Чангу', cost: 2, good: [4, 5, 6, 7, 8, 9, 10], wet: 'декабрь–февраль: дожди', tags: { party: 3, active: 2, food: 2, sea: 1, city: 1 },
    why: 'сёрф, кафе и beach-клубы', eve: 'закат в beach-клубе',
    ideas: [I('сёрф-урок на Бату Болонг', 'active', 'sea'), I('beach-клубы на закате', 'party'), I('бранчи и кофейни', 'food'), I('храм Танах Лот на закате', 'sights')] },
  { id: 'nusa', c: 'id', name: 'Нуса Пенида и Лембонган', to: 'на Нусу', cost: 2, good: [4, 5, 6, 7, 8, 9, 10], wet: 'декабрь–февраль: волны на переправе', tags: { islands: 3, sea: 2, seclusion: 2, active: 2 },
    why: 'скалы Келингкинг и манты', eve: 'тихий ужин на Лембонгане',
    ideas: [I('снорклинг с мантами', 'active', 'islands'), I('Келингкинг и Бриллиантовый пляж', 'sea', 'sights'), I('мангровые каналы на каяке', 'seclusion', 'active')] },
  { id: 'bukit', c: 'id', name: 'Букит и Улувату', to: 'на Букит', cost: 2, good: [4, 5, 6, 7, 8, 9, 10], wet: 'декабрь–февраль: дожди', tags: { sea: 3, active: 2, chill: 2, party: 1, spa: 1 },
    why: 'скалы, лучшие пляжи и сёрф Бали', eve: 'кечак-шоу у храма Улувату',
    ideas: [I('пляжи Паданг-Паданг и Мельсати', 'sea', 'chill'), I('сёрф на Улувату', 'active'), I('храм Улувату и кечак на закате', 'sights')] },
  // ---- Камбоджа ----
  { id: 'angkor', c: 'kh', name: 'Ангкор (Сиемреап)', to: 'в Сиемреап', cost: 1, good: [11, 12, 1, 2, 3], wet: 'летом дожди и жара', tags: { sights: 3, food: 1, active: 1 },
    why: 'Ангкор-Ват — главное чудо Индокитая', eve: 'Pub Street и ночной рынок',
    ideas: [I('Ангкор-Ват на рассвете (с местным лицензированным гидом)', 'sights'), I('Та Пром и Байон', 'sights'), I('плавучие деревни Тонлесап', 'seclusion'), I('кхмерская кухня', 'food')] },
  { id: 'krong', c: 'kh', name: 'Кох Ронг', to: 'на Кох Ронг', cost: 1, good: [11, 12, 1, 2, 3, 4], wet: 'летом дожди и волны', tags: { seclusion: 3, islands: 3, sea: 2, chill: 2, party: 1 },
    why: 'дикие пляжи и светящийся планктон', eve: 'светящийся планктон ночью',
    ideas: [I('пляж Long Set — почти пустой', 'seclusion', 'sea'), I('светящийся планктон', 'islands'), I('гамак и ничего не делать', 'chill')] }
];
const P = Object.fromEntries(PLACES.map(p => [p.id, p]));
const MONTHS_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];

/* ---------------- состояние ---------------- */
const KEY = 'tours-draft-v2';
const DEF = { concepts: [], bal: { act: 40, party: 30, city: 35 }, budget: 0, budgetTouched: false, flightLegs: 2, budgetPer: 'total', nights: 10, startDate: '', flexible: false, format: 'vacation',
  adults: 2, kids: 0, kidsAges: '', citizenship: 'ru', places: [], help: [], pack: '', daysWithUs: 3, addons: [], dream: '',
  name: '', messenger: 'telegram', contact: '', email: '', payMethod: '', consent: false };
const clone = o => JSON.parse(JSON.stringify(o));
let S = clone(DEF);
try { const sv = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(S, sv); if (sv.budgetTouched === undefined) S.budgetTouched = !!sv.budget && sv.budget !== 2000; S.bal = Object.assign(clone(DEF.bal), sv.bal || {}); } catch (e) {}
S.consent = false;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
let step = 0;

/* ---------------- концепция → профиль → места ---------------- */
const people = () => S.adults + S.kids;
const days = () => S.nights + 1;
function perPersonDay() { const tot = S.budgetPer === 'person' ? S.budget * people() : S.budget; return tot / people() / days(); }
/* ---------------- реальные цены на месте (config.js → costs) и бюджет по умолчанию ---------------- */
const BUDGET_STEPS = (() => { const a = []; const r = (from, to, st) => { for (let v = from; v <= to; v += st) a.push(v); }; r(100, 2000, 100); r(2250, 5000, 250); r(5500, 10000, 500); r(11000, 20000, 1000); r(22500, 50000, 2500); r(55000, 100000, 5000); return a; })();
const COSTS = CFG.costs || { levels: [] };
const LEVELS = COSTS.levels || [];
const lvlNo = l => l.food + l.transport + l.activities;                 // без жилья, на человека в день
const lvlAll = l => lvlNo(l) + l.lodging.from / 2;                       // с жильём (ночь на двоих ÷ 2)
const lvlNow = l => lvlNo(l) + (l.lodging.from / 2) * S.nights / days(); // то же для текущей длины поездки (ночей на одну меньше, чем дней)
const lvlById = id => LEVELS.find(l => l.id === id) || LEVELS[1] || LEVELS[0] || null;
function snapUp(v) { const i = BUDGET_STEPS.findIndex(x => x >= v); return i < 0 ? BUDGET_STEPS[BUDGET_STEPS.length - 1] : BUDGET_STEPS[i]; }
// бюджет по умолчанию = уровень «Комфорт» × люди × (ночи × жильё/2 + дни × остальное), без перелёта и без наших услуг
function defaultBudget() {
  const l = lvlById(COSTS.defaultLevel); if (!l) return 0;
  const perPerson = S.nights * l.lodging.from / 2 + days() * lvlNo(l);
  return snapUp(S.budgetPer === 'person' ? perPerson : perPerson * people());
}
function tier() { const d = perPersonDay(); let t = LEVELS[0]; LEVELS.forEach(l => { if (d >= lvlNow(l)) t = l; }); return t ? t.id : 'eco'; }
const TIER = Object.fromEntries(LEVELS.map(l => [l.id, l.tier + ' ' + l.name]));
if (!S.budgetTouched || !S.budget) S.budget = defaultBudget();
// пересчёт «Комфорта» при смене людей/ночей, пока человек сам не двигал ползунок
function autoBudget() {
  if (S.budgetTouched) return;
  S.budget = defaultBudget();
  const r = $('[data-budget]'); if (r) r.value = budgetIdx(S.budget);
  const v = $('#budgetVal'); if (v) v.textContent = budgetLabel();
  const bh = $('#budgetHint'); if (bh) bh.innerHTML = budgetHint();
}
const budgetLabel = () => money(S.budget) + (S.budget >= BUDGET_STEPS[BUDGET_STEPS.length - 1] ? '+' : '');
function profile() {
  const w = {}; CONCEPTS.forEach(c => w[c.id] = S.concepts.includes(c.id) ? 1 : 0);
  const b = S.bal, a = b.act / 100, pa = b.party / 100, ci = b.city / 100;
  w.chill += (1 - a) * 0.6; w.active += a * 0.6;
  w.seclusion += (1 - pa) * 0.6; w.party += pa * 0.6;
  w.sea += (1 - ci) * 0.35; w.islands += (1 - ci) * 0.25; w.mountains += (1 - ci) * 0.15; w.sights += ci * 0.6; w.city += ci * 0.4;
  if (S.kids) w.kids += 0.8;
  return w;
}
function scorePlace(p, w, t) {
  let s = 0, max = 0;
  for (const k in w) { s += w[k] * (p.tags[k] || 0); max += w[k] * 3; }
  let sc = max ? s / max : 0;
  if (p.c === 'vn') sc += 0.06;                 // основное направление
  if (p.id === 'nt') sc += 0.04;                // база в Нячанге
  if (t === 'eco' && p.cost === 3) sc -= 0.15;
  if (S.startDate) { const m = new Date(S.startDate).getMonth() + 1; if (m && !p.good.includes(m)) sc -= 0.14; }
  if (S.kids && (p.tags.party || 0) >= 3) sc -= 0.1;
  return sc;
}
function ranked() {
  const w = profile(), t = tier();
  const r = PLACES.map(p => ({ p, s: scorePlace(p, w, t) })).sort((a, b) => b.s - a.s);
  const top = r[0] ? r[0].s : 1;
  r.forEach(x => x.pct = Math.max(35, Math.min(98, Math.round(60 + (x.s / (top || 1)) * 38 - (r.indexOf(x) * 1.5)))));
  return r;
}
function stopsList() {
  const order = PLACES.map(p => p.id), cOrder = ['vn', 'kh', 'th', 'id'];
  let ids;
  if (S.places.length) ids = S.places.slice();
  else if (S.concepts.includes('vntrip')) ids = ['hn', 'nt', 'sg'];
  else {
    const n = days() <= 6 ? 1 : days() <= 12 ? 2 : days() <= 20 ? 3 : days() <= 35 ? 3 : 4;
    const r = ranked(); ids = [];
    const countries = new Set();
    for (const x of r) {
      if (ids.length >= n) break;
      // не больше двух стран на поездку до 3 недель
      if (!countries.has(x.p.c) && countries.size >= (days() <= 21 ? 2 : 3)) continue;
      ids.push(x.p.id); countries.add(x.p.c);
    }
    // наша база — Нячанг: во вьетнамских маршрутах всегда заезжаем к нам (Нинь Ван Бэй — соседняя бухта)
    if (!ids.includes('nt') && days() <= 21) {
      if (ids.length === 1 && ids[0] === 'nvb') ids = ['nt'];
      else if (ids.length >= 2 && ids.some(i => P[i].c === 'vn')) { let k = ids.length - 1; while (k > 0 && P[ids[k]].c !== 'vn') k--; ids[k] = 'nt'; }
    }
  }
  return ids.sort((a, b) => cOrder.indexOf(P[a].c) - cOrder.indexOf(P[b].c) || order.indexOf(a) - order.indexOf(b));
}
function conceptName() {
  const w = profile(), top = Object.entries(w).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0.3).slice(0, 3).map(x => x[0]);
  return top;
}

/* ---------------- разметка шагов ---------------- */
const chip = (group, it, on, extra = '') => `<button type="button" class="chip" data-g="${group}" data-v="${it.id}" aria-pressed="${on}">${esc(it.label)}${extra}</button>`;
const opt = (group, it, on, right = '') => `<button type="button" class="opt" data-g="${group}" data-v="${it.id}" aria-pressed="${on}"><span class="oi">${it.icon || ''}</span><span><b>${esc(it.label)}</b><small>${esc(it.sub || '')}</small></span>${right ? `<span class="op">${right}</span>` : ''}</button>`;
const stepper = (key, min, max) => `<div class="stepper" data-step="${key}" data-min="${min}" data-max="${max}"><button type="button" data-d="-1" aria-label="меньше">−</button><output>${S[key]}</output><button type="button" data-d="1" aria-label="больше">+</button></div>`;
const nightsLabel = n => n >= 90 ? '90+ ночей' : n + ' ' + plural(n, 'ночь', 'ночи', 'ночей');
const budgetIdx = v => { let i = BUDGET_STEPS.findIndex(x => x >= v); return i < 0 ? BUDGET_STEPS.length - 1 : i; };
function budgetHint() {
  const d = perPersonDay(), l = lvlById(COSTS.defaultLevel), t = LEVELS.find(x => x.id === tier());
  const base = `≈ ${money(d)} на человека в день · ${TIER[tier()] || ''}`;
  if (!l) return base;
  return base + (S.budgetTouched ? '' : `<br>Подставили уровень «${esc(l.name)}»: ${people()} ${plural(people(), 'человек', 'человека', 'человек')} × ${nightsLabel(S.nights)} по реальным ценам Нячанга (жильё от ${money(l.lodging.from)} за ночь на двоих, еда от ${money(l.food)} в день, транспорт и развлечения). Подвиньте ползунок, если хотите иначе. <a href="#costs">Все уровни и цены</a>`);
}

const STEPS = [
  { title: 'Какой отдых вам нужен?', hint: 'Выберите всё, что откликается — хоть 1, хоть 5. Из этого ИИ соберёт концепцию поездки.', render: () => `
    <div class="ccards">${CONCEPTS.map(c => `<button type="button" class="ccard" data-g="concepts" data-v="${c.id}" aria-pressed="${S.concepts.includes(c.id)}" style="--cg:${c.g}"${c.wide ? ' data-wide="1"' : ''}><span class="cc-ico">${c.icon}</span><b>${esc(c.label)}</b><small>${esc(c.sub)}</small><i class="cc-check" aria-hidden="true">✓</i></button>`).join('')}</div>
    ${STARTER.tiers && STARTER.tiers.length ? `<button type="button" class="starter-jump" data-starter-jump><span>🧳</span><span><b>Переезжаете или надолго?</b><small>Можно без программы — только помощь устроиться: «${esc(STARTER.title || 'Освоиться')}»</small></span><i>→</i></button>` : ''}
    <p class="err" data-err></p>`,
    valid: () => S.concepts.length || isStarter() ? '' : 'Выберите хотя бы одну карточку — или пакет «Освоиться» ниже' },
  { title: 'Найдём ваш баланс', hint: 'Подвиньте ползунки — где вы между крайностями?', render: () => `
    ${SLIDERS.map(s => `<div class="bal"><div class="bal-l"><span>${s.l}</span><span>${s.r}</span></div><input type="range" min="0" max="100" step="5" data-bal="${s.id}" value="${S.bal[s.id]}" aria-label="${esc(s.l + ' — ' + s.r)}" style="--v:${S.bal[s.id]}%"></div>`).join('')}
    <fieldset class="q" style="margin-top:18px"><legend>Формат</legend><div class="opts two">${FORMATS.map(f => opt('format', f, S.format === f.id)).join('')}</div></fieldset>` },
  { title: 'Бюджет и сколько дней', hint: 'Только траты на месте: жильё, еда, транспорт, развлечения. Без авиабилетов и без стоимости наших услуг.', render: () => `
    <div class="q"><span class="ql">Дней в поездке</span><div class="range-wrap"><input type="range" min="2" max="90" step="1" data-k="nights" value="${S.nights}" aria-label="Ночей"><span class="range-val" id="nightsVal">${nightsLabel(S.nights)} · ${days()} ${plural(days(), 'день', 'дня', 'дней')}</span></div></div>
    ${window.__expressHint ? `<p class="hint-box">⚡ Экспресс-гайд за $79 доступен только для поездок на 3–5 дней. Сейчас у вас ${days()} ${plural(days(), 'день', 'дня', 'дней')} — укажите не больше 5 дней или на шаге формата выберите полный гайд, от $129.</p>` : ''}
    <div class="q"><span class="ql">Бюджет на месте — без перелёта и без наших услуг</span>
      <div class="chips" style="margin-bottom:8px">${[{ id: 'total', label: 'на всех' }, { id: 'person', label: 'на человека' }].map(x => chip('budgetPer', x, S.budgetPer === x.id)).join('')}</div>
      <div class="range-wrap"><input type="range" min="0" max="${BUDGET_STEPS.length - 1}" step="1" data-budget value="${budgetIdx(S.budget)}" aria-label="Бюджет"><span class="range-val" id="budgetVal">${budgetLabel()}</span></div>
      <p class="muted small" id="budgetHint" style="margin:6px 0 0">${budgetHint()}</p></div>
    <div class="row2"><label class="f"><span>Примерная дата начала</span><input type="date" data-k="startDate" value="${esc(S.startDate)}"></label>
    <label class="check" style="align-self:end"><input type="checkbox" data-k="flexible" ${S.flexible ? 'checked' : ''}> Даты гибкие</label></div>` },
  { title: 'Кто едет?', hint: 'От этого зависят жильё, транспорт и темп.', render: () => `
    <div class="row2"><div class="q"><span class="ql">Взрослые</span>${stepper('adults', 1, 12)}</div><div class="q"><span class="ql">Дети</span>${stepper('kids', 0, 8)}</div></div>
    <label class="f" ${S.kids ? '' : 'hidden'} id="kidsAgesF"><span>Возраст детей</span><input type="text" data-k="kidsAges" value="${esc(S.kidsAges)}" placeholder="например: 4 и 9 лет"></label>
    <label class="f"><span>Гражданство (для визы)</span><select data-k="citizenship">${CITIZEN.map(c => `<option value="${c.id}" ${S.citizenship === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>` },
  { title: 'Куда? ИИ уже подобрал', hint: 'Отмечены места с лучшим совпадением с вашей концепцией. Можно оставить как есть, отметить другие или ничего — тогда возьмём рекомендации.', render: renderPlaces },
  { title: 'С чем помочь?', hint: 'Всё, что отметите, возьмём на себя или распишем в гайде.', render: () => `
    <div class="chips">${HELP.map(h => chip('help', h, S.help.includes(h.id))).join('')}</div>` },
  { title: 'Как поедем?', hint: 'Сами по нашему гайду, вместе с нами — или только помощь устроиться.', render: () => {
    const PR = CFG.prices || {};
    syncExpress();
    const packs = PACKS.filter(p => p.id !== 'express' || expressOk());
    return `${!expressOk() ? `<p class="hint-box">⚡ Экспресс-гайд за $79 — только для поездок на 3–5 дней. Для ваших ${days()} ${plural(days(), 'день', 'дня', 'дней')} подойдёт полный гайд, от $129.</p>` : ''}<div class="opts">${packs.map(p => opt('pack', p, S.pack === p.id, STIER[p.id] ? starterRange(STIER[p.id]) : p.id === 'vip' ? vipFrom() : p.id === 'express' ? money(PR.express.from) : PR[p.id] ? (p.id === 'guide' ? 'от ' + money(PR[p.id].from) : money(PR[p.id].from) + '/день') : '')).join('')}</div>
    ${isStarter() ? `<p class="muted small" style="margin:8px 0 0">💡 «${esc(STIER[S.pack].title)}» — ${esc(STARTER.priceLabel || 'ориентировочная цена')} ${starterRange(STIER[S.pack])} ${esc(STIER[S.pack].unit)}. Без гайда и программы по дням.</p>` : ''}<p class="err" data-err></p>
    ${isVip() ? `<p class="muted small" style="margin:8px 0 0">👑 ${esc(VIP.priceLabel)}; ${esc(VIP.priceNote || '')}. Поможем с авиабилетами, отелями, трансферами и поиском экскурсий: всё оформляем на ваше имя, оплата — напрямую поставщикам. Точную стоимость согласуем на созвоне.</p>` : ''}
    <div class="q" id="daysQ" ${S.pack && !isGuideOnly() && !isStarter() && !isVip() ? '' : 'hidden'} style="margin-top:16px"><span class="ql">Сколько дней с нами?</span>${stepper('daysWithUs', 1, 30)}<p class="muted small" id="daysHint"></p></div>
    <fieldset class="q" style="margin-top:12px"><legend>Дополнительно</legend><div class="chips">${(CFG.addons || []).map(a => chip('addons', { id: a.id, label: (ADDON_ICON[a.id] || '') + ' ' + a.title + ' · ' + addonPrice(a) }, S.addons.includes(a.id))).join('')}</div>
      <div class="q" id="legsQ" ${S.addons.includes('flights') ? '' : 'hidden'} style="margin-top:12px"><span class="ql">Сколько перелётов (направлений)?</span>${stepper('flightLegs', 1, 8)}<p class="muted small">Туда и обратно — 2 перелёта. Цена помощи — от $25 за перелёт на 1–2 человека, +$8 за каждого следующего. Билеты вы оплачиваете сами напрямую авиакомпании, мы берём деньги только за подбор.</p></div>
      <p class="muted small" id="hotelsQ" ${S.addons.includes('hotels') ? '' : 'hidden'} style="margin:10px 0 0">🏨 Подбор отелей — от $25 за один город (каждый следующий город тоже от $25), город = каждая остановка вашего маршрута. Проживание вы оплачиваете сами напрямую, мы берём деньги только за подбор.</p></fieldset>`; },
    valid: () => S.pack ? '' : 'Выберите формат поездки' },
  { title: 'Расскажите о поездке мечты', hint: 'Как угодно: что важно, чего боитесь, что точно хотите увидеть.', render: () => `
    <div class="dream-ideas">${DREAMS.map(d => `<button type="button" data-idea="${esc(d)}">+ ${esc(d)}</button>`).join('')}</div>
    <label class="f"><textarea data-k="dream" placeholder="Например: летим вдвоём в феврале, хотим тихий пляж, вкусную еду и пару дней в горах…">${esc(S.dream)}</textarea></label>` },
  { title: 'Контакты и оплата', hint: 'Оставьте контакт: напишем, обсудим детали и пришлём точную программу.', render: renderContact,
    valid: () => {
      if (!S.name.trim()) return 'Как к вам обращаться?';
      if (S.contact.replace(/\D/g, '').length < 7 && !/^@?[a-z0-9_]{4,}$/i.test(S.contact.trim())) return 'Укажите телефон или @username для связи';
      if (S.email && !/^\S+@\S+\.\S+$/.test(S.email)) return 'Проверьте email';
      if (!S.consent) return 'Нужно согласие на обработку персональных данных';
      return '';
    } }
];

function renderPlaces() {
  const r = ranked(), sugg = new Set(stopsListAuto());
  const by = {}; r.forEach(x => (by[x.p.c] = by[x.p.c] || []).push(x));
  return `<div class="places">${['vn', 'th', 'id', 'kh'].map(c => `<div class="pl-group"><span class="ql">${COUNTRIES[c]}</span><div class="chips">${PLACES.filter(p => p.c === c).map(p => {
      const x = r.find(y => y.p.id === p.id), on = S.places.includes(p.id), ai = sugg.has(p.id);
      return `<button type="button" class="chip pl${ai ? ' ai-pick' : ''}" data-g="places" data-v="${p.id}" aria-pressed="${on}" title="${esc(p.why)}">${esc(p.name)} <span class="match">${ai ? '✨ ' : ''}${x.pct}%</span></button>`;
    }).join('')}</div></div>`).join('')}</div>
    <p class="muted small">✨ — рекомендация ИИ для вашей концепции и ${nightsLabel(S.nights)}. ${S.places.length ? `Выбрано: ${S.places.length}. <button type="button" class="linkbtn" data-clear-places>Сбросить и взять рекомендации</button>` : 'Ничего не выбрано — в черновике рекомендации ИИ.'}</p>`;
}
function stopsListAuto() { const keep = S.places; S.places = []; const r = stopsList(); S.places = keep; return r; }

function renderContact() {
  const pay = CFG.payment || {}, est = estimate();
  const pp = prepayPct();
  const methods = (pay.methods || []).filter(m => !(m.id === 'cash' && isGuideOnly()));
  return `
  <label class="f"><span>Ваше имя</span><input type="text" data-k="name" value="${esc(S.name)}" autocomplete="name" placeholder="Анна"></label>
  <fieldset class="q"><legend>Где удобнее связаться</legend><div class="chips">${[{ id: 'telegram', label: '✈️ Telegram' }, { id: 'whatsapp', label: '💬 WhatsApp' }, { id: 'call', label: '📞 Звонок' }].map(m => chip('messenger', m, S.messenger === m.id)).join('')}</div></fieldset>
  <div class="row2"><label class="f"><span>${S.messenger === 'telegram' ? 'Телефон или @username' : 'Телефон'}</span><input type="tel" data-k="contact" value="${esc(S.contact)}" autocomplete="tel" placeholder="${S.messenger === 'telegram' ? '@username или +7…' : '+7 …'}"></label>
  <label class="f"><span>Email <span class="muted small">(необязательно)</span></span><input type="email" data-k="email" value="${esc(S.email)}" autocomplete="email" placeholder="you@mail.ru"></label></div>
  <div class="pay">
    <h4>💳 Оплата: сейчас платить не нужно</h4>
    <p>Сначала мы свяжемся в течение ${CFG.responseHours || 24} ч, согласуем программу и точную цену. ${isGuideOnly() ? `${S.pack === 'express' ? 'Экспресс-гайд' : 'Гайд'} оплачивается после согласования (${pp}%), готовый план пришлём в течение ${S.pack === 'express' ? '1–2' : '2–4'} дней.` : isStarter() ? `«${esc(STIER[S.pack].title)}»: ${pp}% после согласования, остаток — по прилёте.` : isVip() ? `${esc(VIP.title)}: организация ${vipFrom()}, точную сумму и предоплату согласуем на созвоне; билеты, отели и экскурсии оформляем на ваше имя только после вашего подтверждения.` : `Для брони дат — предоплата ${pp}%, остаток на месте.`} Отели, аренда и билеты оплачиваются отдельно, напрямую. <b>${esc((CFG.payment || {}).payNote || 'Реквизиты для перевода пришлём в Telegram после подтверждения.')}</b></p>
    <span class="ql small" style="font-weight:800">Как вам удобнее оплатить?</span>
    <div class="pm">${methods.map(m => `<label><input type="radio" name="pm" data-k="payMethod" value="${m.id}" ${S.payMethod === m.id ? 'checked' : ''}><span>${esc(m.title)}<small>${esc(m.details || 'реквизиты пришлём в Telegram после подтверждения')}</small></span></label>`).join('')}</div>
    <div class="pay-total"><span>Ориентир за наши услуги</span><b>${est.total ? 'от ' + money(est.total) : '—'}</b></div>
    ${est.total && !isVip() ? `<p class="muted small" style="margin:6px 0 0">Предоплата после подтверждения: ≈ ${money(est.total * pp / 100)} (${pp}%). Точную сумму назовём на созвоне.</p>` : ''}
  </div>
  <label class="check"><input type="checkbox" data-k="consent" ${S.consent ? 'checked' : ''}> <span>Даю <a href="consent.html" target="_blank">согласие на обработку персональных данных</a> и принимаю <a href="privacy.html" target="_blank">политику</a> и <a href="terms.html" target="_blank">условия</a></span></label>
  <p class="err" data-err></p>`;
}

/* ---------------- маршрут ---------------- */
function allocate(stops) {
  const total = Math.max(days(), stops.length);
  const w = stops.map(s => s === 'nt' ? 1.4 : s === 'angkor' ? 0.6 : 1);
  const sum = w.reduce((a, b) => a + b, 0);
  const alloc = w.map(x => Math.max(1, Math.floor(total * x / sum)));
  const ai = stops.indexOf('angkor'); if (ai >= 0) alloc[ai] = Math.min(alloc[ai], 3);
  let rest = total - alloc.reduce((a, b) => a + b, 0);
  while (rest > 0) { const k = alloc.indexOf(Math.min(...alloc.map((v, i) => stops[i] === 'angkor' ? 999 : v))); alloc[k]++; rest--; }
  while (rest < 0) { const k = alloc.indexOf(Math.max(...alloc)); alloc[k]--; rest++; }
  return alloc;
}
function pickIdeas(id, n, used) {
  const w = profile();
  const list = P[id].ideas.map((x, i) => ({ x, i, s: x.tags.reduce((a, t) => a + (w[t] || 0), 0) })).filter(o => !used.has(id + o.i)).sort((a, b) => b.s - a.s);
  return list.slice(0, n).map(o => { used.add(id + o.i); return o.x.t; });
}
const FILLERS = ['свободный день: пляж и массаж', 'день в своём ритме: бассейн, кафе, прогулка', 'повторяем то, что понравилось больше всего', 'резервный день на погоду', 'шопинг и сувениры, ужин на закате'];
function arrivalText() {
  const a = [];
  if (S.help.includes('transfer') || S.addons.includes('transfer')) a.push('встречаем в аэропорту');
  a.push('заселение');
  if (S.help.includes('cash') || S.addons.includes('cash')) a.push('SIM и наличные по честному курсу');
  if (S.help.includes('bike') || S.addons.includes('bike')) a.push('подбираем байк');
  if (S.help.includes('car') || S.addons.includes('car')) a.push('машина в аренду');
  return a;
}
function buildPlan() {
  const stops = stopsList(), alloc = allocate(stops), used = new Set(), lines = [];
  const perDay = S.bal.act < 35 ? 1 : S.bal.act < 70 ? 2 : 3;
  const arrival = arrivalText();
  if (S.nights >= 21) {
    const weeks = Math.ceil(days() / 7);
    lines.push({ d: 'Неделя 1', t: `${P[stops[0]].name}: прилёт, ${arrival.join(', ')}${S.help.includes('districts') || S.help.includes('housing') ? '; смотрим районы и квартиры, заселяемся надолго' : ''}` });
    let wk = 2;
    for (const s of stops) { if (wk > weeks) break; lines.push({ d: 'Неделя ' + wk, t: `${P[s].name}: ${pickIdeas(s, 3, used).join(', ')}` }); wk++; }
    if (wk <= weeks) lines.push({ d: 'Дальше', t: 'живём в своём ритме, на выходные — ' + (stops.length > 1 ? stops.slice(1).map(s => P[s].name).join(', ') : 'острова и горы рядом') });
  } else {
    let day = 1, fill = 0;
    stops.forEach((s, si) => {
      for (let k = 0; k < alloc[si]; k++) {
        let t;
        if (day === 1) t = 'прилёт, ' + arrival.join(', ') + (perDay > 1 ? ', вечером ' + P[s].eve : '');
        else if (k === 0) t = `переезд ${P[s].to}, ` + (pickIdeas(s, 1, used)[0] || P[s].eve);
        else t = pickIdeas(s, perDay, used).join(', ') || FILLERS[(fill++) % FILLERS.length];
        lines.push({ d: 'День ' + day, s: FLAG[P[s].c] + ' ' + P[s].name, t });
        day++;
      }
    });
    if (lines.length) lines[lines.length - 1].t += '; сборы и вылет';
  }
  return { stops, alloc, lines };
}
function guidePrice() {
  const g = (CFG.guideByNights || []).find(r => S.nights <= r.upTo) || { price: get(CFG, 'prices.guide.from') || 0 };
  return g.price + Math.max(0, stopsList().length - 1) * (CFG.extraCityGuide || 0);
}
function estimate() {
  const PR = CFG.prices || {}, items = [];
  let total = 0, max = 0;
  if (!S.pack) return { total: 0, items };
  const covered = isStarter() ? ((STARTER.covers || {})[S.pack] || []) : [];
  if (S.pack === 'express' && !expressOk()) { /* длиннее 5 дней — считаем как полный гайд */ const g = guidePrice(); total += g; max += g; items.push(['Персональный гайд (экспресс только до 5 дней)', g]); }
  else if (S.pack === 'express') { const g = (get(CFG, 'prices.express.from') || 79) + Math.max(0, stopsList().length - 1) * (CFG.extraCityGuide || 0); total += g; max += g; items.push(['Экспресс-гайд (3–5 дней)', g]); }
  else if (S.pack === 'guide') { const g = guidePrice(); total += g; max += g; items.push(['Персональный гайд', g]); }
  else if (isStarter()) { const t = STIER[S.pack]; total += t.from; max += t.to; items.push([`${STARTER.title}: «${t.title}» (${STARTER.priceLabel || 'ориентировочно'})`, t.from]); }
  else if (isVip()) { const v = VIP.from || 0; total += v; max += v; items.push([`${VIP.title}: организация (${VIP.priceNote || 'услуги отдельно'})`, v]); }
  else {
    const p = PR[S.pack] || { from: 0, to: 0 }, d = S.daysWithUs;
    const extra = Math.max(0, people() - (CFG.groupIncluded || 4)) * (CFG.extraPersonPerDay || 0);
    total += (p.from + extra) * d; max += (p.to + extra) * d;
    items.push([`${S.pack === 'full' ? 'Полное' : 'Частичное'} сопровождение, ${d} ${plural(d, 'день', 'дня', 'дней')}`, (p.from + extra) * d]);
    items.push(['Гайд по всей поездке (🎁 входит)', 0]);
  }
  (CFG.addons || []).filter(a => S.addons.includes(a.id) && !covered.includes(a.id)).forEach(a => { const v = addonCost(a); total += v; max += v; items.push([addonLabel(a), v]); });
  return { total, max: Math.max(max, total), items };
}
function seasonNotes(stops) {
  if (!S.startDate) return [];
  const m = new Date(S.startDate).getMonth() + 1; if (!m) return [];
  return stops.map(s => P[s].good.includes(m) ? `✅ ${P[s].name}: в ${MONTHS_IN[m - 1]} хороший сезон` : `🌧️ ${P[s].name}: ${P[s].wet}, предложим запасной план`);
}
function visaNotes(stops) {
  const V = CFG.visas || {}, out = [], ru = S.citizenship === 'ru', cs = new Set(stops.map(s => P[s].c));
  if (cs.has('vn')) out.push(ru ? (days() > 45 ? `🇻🇳 Больше 45 дней: нужна e-visa (${V.vietnam?.fee || ''}). Заполним вместе.` : '🇻🇳 Гражданам РФ — до 45 дней без визы.') : `🇻🇳 Проверим правила для вашего гражданства; e-visa: ${V.vietnam?.fee || ''}.`);
  if (cs.has('kh')) out.push(`🇰🇭 E-visa Камбоджи: ${V.cambodia?.fee || ''}.`);
  if (cs.has('id')) out.push(`🇮🇩 Бали: ${V.bali?.fee || ''}.`);
  if (cs.has('th')) out.push(`🇹🇭 Таиланд: ${V.thailand?.ruNote || ''}.`);
  return out;
}
function budgetNotes(stops) {
  const t = tier(), d = perPersonDay(), out = [];
  const dear = stops.filter(s => P[s].cost >= 2), l = LEVELS.find(x => x.id === t);
  if (t === 'eco' && dear.length) out.push(`При ${money(d)} в день на человека ${dear.map(s => P[s].name).join(', ')} — впритык; подскажем, где сэкономить.`);
  if (t === 'eco' && !dear.length) out.push('Реально: хостелы и отели 2–3★, местные кафе, Grab и автобус; на острова денег хватит.');
  if (t === 'comfort') out.push('Хватит на хороший 3★ или апартаменты, кафе и рестораны, Grab.');
  if (t === 'comfortplus') out.push('Хватит на 4★ у моря, рестораны, Grab или байк и платные экскурсии.');
  if (t === 'premium') out.push('Хватит на 5★ в городе, рестораны отелей и частные поездки — добавим «вау»-моменты.');
  if (t === 'luxury') out.push('Бюджет позволяет курорты и виллы с бассейном — добавим «вау»-моменты.');
  if (l) out.push(`Цены на месте для уровня «${l.name}»: жильё от ${money(l.lodging.from)} за ночь на двоих, итого от ${money(Math.round(lvlAll(l)))} на человека в день с жильём (без перелёта и наших услуг).`);
  return out;
}
function title(stops) {
  const names = stops.map(s => P[s].name);
  const who = S.kids ? `семьи с ${S.kids === 1 ? 'ребёнком' : S.kids + ' детьми'}` : S.adults === 1 ? 'одного путешественника' : S.adults === 2 ? 'пары' : `компании из ${S.adults}`;
  const len = S.nights >= 28 ? (Math.round(days() / 30) >= 2 ? Math.round(days() / 30) + ' мес.' : '1 месяц') : `${days()} ${plural(days(), 'день', 'дня', 'дней')}`;
  return `${len}: ${names.join(' → ')} для ${who}`;
}
function planText() {
  if (isStarter() && !S.concepts.length) return [`${STARTER.title}: «${STIER[S.pack].title}» — без гайда и программы по дням`, `Срок: ${nightsLabel(S.nights)}`, '', 'Чек-лист первых дней:', ...starterChecklist().map(x => '☐ ' + x)].join('\n');
  const p = buildPlan(), L = ['Концепция: ' + conceptName().map(k => CNAME[k].label.replace(/\u00AD/g, '')).join(' · '), title(p.stops), ''];
  if (!isStarter() && p.stops.length > 1 && !S.concepts.includes('vntrip')) p.lines.forEach(l => L.push(`${l.d}${l.s ? ' (' + l.s.replace(/^\S+ /, '') + ')' : ''}: ${l.t}`));
  if (isStarter()) L.push('', `Пакет «${STARTER.title}: ${STIER[S.pack].title}» — чек-лист первых дней:`, ...starterChecklist().map(x => '☐ ' + x));
  else L.push('', programText());
  if (isVip()) L.push('', `${VIP.title} — ${VIP.priceLabel}; ${VIP.priceNote || ''}:`, ...VIP.items.map(x => '• ' + x));
  return L.join('\n');
}


/* ---------------- программы по дням (тизеры из programs.js) ---------------- */
const PRG = window.TOUR_PROGRAMS || { themes: {} };
const PTHEMES = Object.keys(PRG.themes || {});
function programThemes() {
  const w = profile();
  let ids = S.concepts.filter(id => PRG.themes[id]);
  if (!ids.length) ids = PTHEMES.slice().sort((a, b) => (w[b] || 0) - (w[a] || 0)).slice(0, 1);
  return ids.map(id => ({ id, w: Math.max(0.2, w[id] || 0) })).sort((a, b) => b.w - a.w);
}
// смешиваем дни выбранных тем пропорционально весам (карточки + ползунки), с учётом бюджета, детей и длины
const TRIP_PLACE = { dalat: 'dl', ninhvan: 'nvb', whale: 'nvb' };
const groupLen = g => Math.max(0, ...PTHEMES.map(id => PRG.themes[id].days.filter(d => d.g === g).length));
function mixDays(n, themes, usedKeys, noTrip) {
  const out = [], used = usedKeys || new Set(), ptr = {}, taken = {}, t = tier();
  let trip = null;
  themes.forEach(x => { ptr[x.id] = 0; taken[x.id] = 0; });
  const ok = (d, left) => !used.has(d.k) && !(S.kids && d.nk) && !(t === 'eco' && d.p3) && d.k !== 'last' &&
    (!d.g || (!noTrip && !trip && n >= 5 && !stopsList().includes(TRIP_PLACE[d.g]) && left >= groupLen(d.g)));
  while (out.length < n) {
    const left = n - out.length;
    let best = null, bestScore = -1, bestDay = null;
    for (const x of themes) {
      const days = PRG.themes[x.id].days;
      while (ptr[x.id] < days.length && !ok(days[ptr[x.id]], left)) ptr[x.id]++;
      if (ptr[x.id] >= days.length) continue;
      const sc = x.w / (taken[x.id] + 1);
      if (sc > bestScore) { bestScore = sc; best = x; bestDay = days[ptr[x.id]]; }
    }
    if (!best) { const f = FILLERS[out.length % FILLERS.length]; out.push({ h: 'Свободный день', x: f, icon: '🌤️' }); continue; }
    const grp = bestDay.g ? PRG.themes[best.id].days.filter(d => d.g === bestDay.g) : [bestDay];
    if (bestDay.g) trip = bestDay.g;
    grp.forEach(d => { used.add(d.k); out.push(Object.assign({ icon: CNAME[best.id].icon, th: best.id }, d)); });
    ptr[best.id] += grp.length; taken[best.id] += grp.length;
  }
  // поездки с ночёвкой — в конец, чтобы не скакать туда-обратно
  const tripDays = out.filter(d => d.g), rest = out.filter(d => !d.g);
  return rest.concat(tripDays);
}
function buildProgram() {
  const themes = programThemes();
  if (S.concepts.includes('vntrip') && PRG.vntrip) {
    const r = PRG.vntrip.routes.find(x => days() <= x.upTo) || PRG.vntrip.routes[PRG.vntrip.routes.length - 1];
    const extra = Math.max(0, Math.min(days(), 30) - r.days.length);
    const ntN = r.days.filter(d => d.nt).length + extra;
    const other = S.concepts.some(id => PRG.themes[id]) ? themes : [];
    const ntDays = other.length ? mixDays(ntN, other, new Set(['arr']), true) : r.days.filter(d => d.nt).concat(Array.from({ length: extra }, () => ({ h: 'Ещё день у моря', x: 'пляж, острова, массаж — в своём ритме' })));
    const list = []; let ins = false;
    r.days.forEach(d => {
      if (!d.nt) list.push(Object.assign({ icon: '🧭' }, d));
      else if (!ins) { ins = true; ntDays.forEach(x => list.push(Object.assign({ icon: '🌊' }, x, { c: 'Нячанг' }))); }
    });
    return { title: PRG.vntrip.title + ' · ' + (extra ? days() + ' ' + plural(days(), 'день', 'дня', 'дней') : r.label), days: list, themes };
  }
  const stops = stopsList(), al = allocate(stops), ni = stops.indexOf('nt');
  const n = Math.min(ni >= 0 ? al[ni] : days(), 30);
  const list = mixDays(n, themes);
  if (list.length) list[list.length - 1] = Object.assign({}, list[list.length - 1], { x: list[list.length - 1].x + (ni === stops.length - 1 || ni < 0 ? ' · вылет' : '') });
  const names = themes.map(x => PRG.themes[x.id].title);
  return { title: (ni >= 0 || stops.length === 1 ? 'Нячанг' : 'Если база — Нячанг') + ': ' + names.slice(0, 2).join(' + '), days: list, themes, part: ni >= 0 && stops.length > 1 };
}
function programText() {
  const p = buildProgram();
  return ['Набросок программы — ' + p.title].concat(p.days.map((d, i) => `День ${i + 1}${d.c ? ' (' + d.c + ')' : ''}: ${d.h} — ${d.x}`)).join('\n');
}

/* ---------------- ИИ-панель ---------------- */
let aiTimer = null, lastTitle = '';
function renderAI(immediate) {
  const panel = $('#aiPanel'), body = $('#aiBody'), status = $('#aiStatus');
  clearTimeout(aiTimer);
  panel.classList.add('thinking'); status.textContent = 'думает…';
  aiTimer = setTimeout(() => {
    panel.classList.remove('thinking');
    if (!S.concepts.length && step === 0 && !isStarter()) { body.innerHTML = '<p class="ai-empty">Выберите, какой отдых вам нужен — море, острова, горы, тусовки или уединение. Я сразу соберу концепцию, подберу места во Вьетнаме, Таиланде, на Бали и в Камбодже и набросаю маршрут.</p>'; status.textContent = 'ждёт ваших ответов'; return; }
    const w = profile(), dims = Object.entries(w).filter(x => x[1] > 0.15).sort((a, b) => b[1] - a[1]).slice(0, 5), mx = dims[0] ? dims[0][1] : 1;
    const r = ranked(), p = buildPlan(), est = estimate(), st = isStarter(), noTrip = st && !S.concepts.length;
    const T = st ? `${STARTER.title}: «${STIER[S.pack].title}» ${S.kids ? 'для семьи' : S.adults === 1 ? 'для одного' : 'для ' + S.adults + ' взрослых'}` : title(p.stops);
    const cn = conceptName();
    const pg = buildProgram(), pgShow = pg.days.slice(0, 10), pgMore = pg.days.length - pgShow.length;
    const show = p.lines.length > 16 ? p.lines.slice(0, 12) : p.lines, more = p.lines.length - show.length;
    const tasks = [];
    HELP.filter(h => S.help.includes(h.id)).forEach(h => tasks.push(h.label));
    (CFG.addons || []).filter(a => S.addons.includes(a.id) && !HELP.some(h => h.addon === a.id && S.help.includes(h.id))).forEach(a => tasks.push((ADDON_ICON[a.id] || '') + ' ' + a.title));
    if (isVip()) tasks.unshift('🎫 Помощь с покупкой авиабилетов', '🏨 Помощь с подбором и бронью отелей', '🚐 Помощь с трансферами', '🎟️ Поиск экскурсий через лицензированных партнёров', '👥 Сопровождение');
    const pack = PACKS.find(x => x.id === S.pack);
    const seas = noTrip ? [] : seasonNotes(p.stops), vis = visaNotes(noTrip ? ['nt'] : p.stops), bud = noTrip ? [] : budgetNotes(p.stops);
    const top3 = r.slice(0, 4);
    const tags = [nightsLabel(S.nights), `${S.adults} взр.${S.kids ? ' + ' + S.kids + ' дет.' : ''}`, noTrip ? '' : money(S.budget) + (S.budgetPer === 'person' ? '/чел.' : ''), noTrip ? '' : TIER[tier()], S.startDate ? new Date(S.startDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) + (S.flexible ? ' ±' : '') : ''].filter(Boolean);
    const withUs = isVip() ? `<p class="small" style="margin:8px 0 0;color:#bfe5e7">👑 Под ключ: помогаем с авиабилетами, отелями, трансферами и поиском экскурсий, сопровождаем. Всё на ваше имя, оплата — напрямую поставщикам.</p>` : S.pack && !isGuideOnly() && !isStarter() ? `<p class="small" style="margin:8px 0 0;color:#bfe5e7">👥 ${S.pack === 'full' ? 'Целые дни вместе' : 'Встречаемся в ключевых точках'}: ${S.daysWithUs} ${plural(S.daysWithUs, 'день', 'дня', 'дней')}. Транспорт и билеты — отдельно.</p>` : '';
    const progHtml = st ? `<div class="ai-sec"><h5>Первые дни: чек-лист · «${esc(STIER[S.pack].title)}»</h5><ul class="ai-check">${starterChecklist().map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="ai-note">🧳 Без гайда и программы по дням: помогаем устроиться — виза, связь, деньги, транспорт${S.pack === 'startplus' ? ', жильё и быт' : ''}. Порядок и даты согласуем после заявки.</p></div>` : `<div class="ai-sec"><h5>Программа-набросок · ${esc(pg.title)}</h5><ul class="ai-days ai-prog">${pgShow.map((d, i) => `<li><b>День ${i + 1}</b>${d.c ? `<span class="muted-l small">${esc(d.c)} · </span>` : ''}${d.icon || ''} ${esc(d.h)}<small>${esc(d.x)}</small></li>`).join('')}${pgMore > 0 ? `<li class="muted-l">…и ещё ${pgMore} ${plural(pgMore, 'день', 'дня', 'дней')} — распишем в гайде</li>` : ''}</ul>${withUs}<p class="ai-note">📘 Это только набросок. После заявки обсудим всё вместе, а после оплаты напишем подробный гайд под вас: по дням, с адресами, таймингом и ценами.</p></div>`;
    body.innerHTML = `
      <div class="ai-concept">${noTrip ? `<span>🧳 ${esc(STARTER.title)}</span>` : cn.map(k => `<span>${CNAME[k].icon} ${esc(CNAME[k].label)}</span>`).join('<i>+</i>')}</div>
      <div class="ai-title" id="aiTitle"></div>
      <div class="ai-tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
      ${noTrip ? '' : `<div class="ai-sec"><h5>Профиль отдыха</h5><div class="ai-bars">${dims.map(([k, v]) => `<div><span>${CNAME[k].icon} ${esc(CNAME[k].label)}</span><i style="--w:${Math.round(v / mx * 100)}%"></i></div>`).join('')}</div></div>
      <div class="ai-sec"><h5>Лучшие совпадения</h5><ul class="ai-match">${top3.map(x => `<li><b>${FLAG[x.p.c]} ${esc(x.p.name)}</b><span class="pct">${x.pct}%</span><small>${esc(x.p.why)}</small></li>`).join('')}</ul></div>`}
      ${!noTrip && p.stops.length > 1 && !S.concepts.includes('vntrip') ? `<div class="ai-sec"><h5>Маршрут${S.places.length ? '' : ' · рекомендация'}</h5><div class="ai-route">${p.stops.map((st, i) => `<span>${FLAG[P[st].c]} ${esc(P[st].name)} <b>${p.alloc[i]} ${plural(p.alloc[i], 'день', 'дня', 'дней')}</b></span>`).join('<i>→</i>')}</div></div>` : ''}
      ${progHtml}
      ${bud.length ? `<div class="ai-sec"><h5>Бюджет</h5><ul class="ai-list">${bud.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${tasks.length ? `<div class="ai-sec"><h5>Берём на себя</h5><ul class="ai-list">${tasks.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${vis.length ? `<div class="ai-sec"><h5>Визы</h5><ul class="ai-list">${vis.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${seas.length ? `<div class="ai-sec"><h5>Сезон</h5><ul class="ai-list">${seas.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
      ${S.dream.trim() ? `<div class="ai-sec"><h5>Ваша мечта</h5><p style="margin:0;font-style:italic">«${esc(S.dream.trim().slice(0, 220))}${S.dream.length > 220 ? '…' : ''}»</p></div>` : ''}
      ${pack ? `<div class="ai-est"><span>${pack.icon} ${esc(pack.label)}<small>${st ? esc(STARTER.priceLabel || 'ориентировочная цена') + ', госпошлины, аренда и такси — отдельно' : isVip() ? 'за организацию; услуги, билеты и отели — отдельно' : 'ориентир за наши услуги, без жилья и билетов'}</small></span><b>${st ? starterRange({ from: est.total, to: est.max }) : 'от ' + money(est.total)}</b></div>` : '<p class="ai-foot">Выберите формат поездки, и я посчитаю ориентир по цене.</p>'}
      <p class="ai-foot">Черновик собран автоматически по вашим ответам. Подробный гайд под вас готовим вручную после обсуждения и оплаты.</p>`;
    const tEl = $('#aiTitle');
    if (T !== lastTitle && !immediate) typeText(tEl, T); else tEl.textContent = T;
    lastTitle = T;
    status.textContent = matchMedia('(min-width:1000px)').matches ? 'обновлён только что' : noTrip ? T : cn.map(k => CNAME[k].label).join(' · ') + ' — ' + T;
  }, immediate ? 0 : 380);
}
function typeText(el, txt) {
  el.textContent = ''; el.classList.add('typing'); let i = 0;
  const tick = () => { if (!el.isConnected) return; el.textContent = txt.slice(0, i += 2); if (i < txt.length) setTimeout(tick, 14); else el.classList.remove('typing'); };
  tick();
}

/* ---------------- навигация мастера ---------------- */
function renderStep() {
  const st = STEPS[step];
  $('#wzSteps').innerHTML = `<div class="wz-step"><h3>${esc(st.title)}</h3><p class="hint">${esc(st.hint)}</p>${st.render()}</div>`;
  $('#wzBar').style.width = ((step + 1) / STEPS.length * 100) + '%';
  $('#wzStepLbl').textContent = `Шаг ${step + 1} из ${STEPS.length}`;
  $('#wzBack').style.visibility = step ? 'visible' : 'hidden';
  $('#wzNext').textContent = step === STEPS.length - 1 ? '✈️ Отправить заявку в Telegram' : 'Далее →';
  updateDaysHint();
}
function updateDaysHint() {
  const h = $('#daysHint'); if (!h) return;
  const PR = (CFG.prices || {})[S.pack]; if (!PR) return;
  h.textContent = `${PR.note}. Обычно хватает ${S.pack === 'full' ? '3–5' : '2–4'} дней из ${days()}: прилёт, районы, аренда, острова.`;
}
function setErr(msg) { const e = $('[data-err]', $('#wzSteps')); if (e) e.textContent = msg; }
function go(d) {
  if (d > 0) { const v = STEPS[step].valid ? STEPS[step].valid() : ''; if (v) { setErr(v); return; } if (step === STEPS.length - 1) return submit({ openTelegram: true }); }
  step = Math.max(0, Math.min(STEPS.length - 1, step + d));
  renderStep(); renderAI();
  const top = $('#plan').getBoundingClientRect().top + scrollY - 70;
  if (Math.abs(scrollY - top) > 200) scrollTo({ top, behavior: 'smooth' });
}
function onClick(e) {
  if (e.target.closest('[data-starter-jump]')) { if (!isStarter()) S.pack = 'start'; save(); step = STEPS.findIndex(x => x.title === 'Как поедем?'); renderStep(); renderAI(); return; }
  if (e.target.closest('[data-clear-places]')) { S.places = []; save(); renderStep(); renderAI(); return; }
  const b = e.target.closest('[data-g]');
  if (b) {
    const g = b.dataset.g, v = b.dataset.v;
    if (Array.isArray(S[g])) {
      const i = S[g].indexOf(v); i >= 0 ? S[g].splice(i, 1) : S[g].push(v);
      if (g === 'help') { const h = HELP.find(x => x.id === v); if (h && h.addon) { const on = S.help.includes(v), ai = S.addons.indexOf(h.addon); if (on && ai < 0) S.addons.push(h.addon); if (!on && ai >= 0) S.addons.splice(ai, 1); } }
    } else S[g] = v;
    if (g === 'budgetPer') autoBudget();
    save();
    if (['messenger', 'pack', 'places', 'budgetPer'].includes(g)) renderStep();
    else $$(`[data-g="${g}"]`).forEach(x => x.setAttribute('aria-pressed', Array.isArray(S[g]) ? S[g].includes(x.dataset.v) : S[g] === x.dataset.v));
    const lq = $('#legsQ'); if (lq) lq.hidden = !S.addons.includes('flights'); const hq = $('#hotelsQ'); if (hq) hq.hidden = !S.addons.includes('hotels');
    setErr(''); renderAI(); return;
  }
  const sb = e.target.closest('[data-step] button');
  if (sb) {
    const wr = sb.parentElement, k = wr.dataset.step;
    S[k] = Math.max(+wr.dataset.min, Math.min(+wr.dataset.max, S[k] + +sb.dataset.d));
    $('output', wr).textContent = S[k];
    if (k === 'kids') $('#kidsAgesF').hidden = !S.kids;
    if (k === 'adults' || k === 'kids') autoBudget();
    save(); updateDaysHint(); renderAI(); return;
  }
  const idea = e.target.closest('[data-idea]');
  if (idea) { S.dream = (S.dream.trim() ? S.dream.trim() + '. ' : '') + idea.dataset.idea; $('[data-k="dream"]').value = S.dream; save(); renderAI(); }
}
function onInput(e) {
  const t = e.target;
  if (t.dataset.bal) { S.bal[t.dataset.bal] = +t.value; t.style.setProperty('--v', t.value + '%'); save(); renderAI(); return; }
  if (t.hasAttribute('data-budget')) { S.budget = BUDGET_STEPS[+t.value]; S.budgetTouched = true; $('#budgetVal').textContent = budgetLabel(); $('#budgetHint').innerHTML = budgetHint(); save(); renderAI(); return; }
  const k = t.dataset.k; if (!k) return;
  S[k] = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.type === 'number' ? +t.value : t.value;
  if (k === 'nights') { $('#nightsVal').textContent = nightsLabel(S.nights) + ' · ' + days() + ' ' + plural(days(), 'день', 'дня', 'дней'); autoBudget(); const bh = $('#budgetHint'); if (bh) bh.innerHTML = budgetHint(); if (syncExpress()) save(); if (window.__expressHint && expressOk()) { window.__expressHint = false; } }
  if (k !== 'consent') save();
  setErr('');
  if (!['name', 'contact', 'email', 'consent', 'payMethod'].includes(k)) renderAI();
}

/* ---------------- отправка ---------------- */
function orderText(o) {
  const L = [`Заявка ${o.id} — ${CFG.companyName || ''}`, ''];
  L.push(`Имя: ${S.name}`, `Связь: ${({ telegram: 'Telegram', whatsapp: 'WhatsApp', call: 'Звонок' })[S.messenger]} ${S.contact}${S.email ? ', ' + S.email : ''}`);
  L.push(`Концепция: ${S.concepts.map(c => CNAME[c].label.replace(/\u00AD/g, '')).join(', ') || (isStarter() ? 'только «' + STARTER.title + '»' : '—')}`);
  L.push(`Баланс: активность ${S.bal.act}%, тусовки ${S.bal.party}%, города/места ${S.bal.city}%`);
  L.push(`Бюджет на месте (без перелёта и без наших услуг): ${money(S.budget)} ${S.budgetPer === 'person' ? 'на человека' : 'на всех'} (≈ ${money(perPersonDay())}/чел./день, ${TIER[tier()]})`);
  L.push(`Даты: ${S.startDate || 'не указаны'}${S.flexible ? ' (гибко)' : ''}, ${nightsLabel(S.nights)}, формат: ${(FORMATS.find(f => f.id === S.format) || {}).label}`);
  L.push(`Кто: ${S.adults} взр.${S.kids ? ', ' + S.kids + ' дет. ' + S.kidsAges : ''}; гражданство: ${(CITIZEN.find(c => c.id === S.citizenship) || {}).label}`);
  L.push(`Места: ${S.places.length ? S.places.map(p => P[p].name).join(', ') : 'рекомендация ИИ — ' + stopsList().map(p => P[p].name).join(', ')}`);
  L.push(`Помощь: ${S.help.map(i => (HELP.find(x => x.id === i) || {}).label).join(', ') || '—'}`);
  L.push(`Пакет: ${(PACKS.find(p => p.id === S.pack) || {}).label}${isStarter() ? ' (без гайда), ' + (STARTER.priceLabel || 'ориентировочно') + ' ' + starterRange(STIER[S.pack]) : isVip() ? ' — ' + VIP.priceLabel + ', ' + (VIP.priceNote || '') : !isGuideOnly() ? ', дней с нами: ' + S.daysWithUs : ''}`);
  L.push(`Доп.: ${(CFG.addons || []).filter(a => S.addons.includes(a.id)).map(a => addonLabel(a)).join(', ') || '—'}`);
  L.push(`Оплата: ${((get(CFG, 'payment.methods') || []).find(m => m.id === S.payMethod) || {}).title || 'обсудим'}; ориентир: от ${money(o.estimate.total)}`);
  if (S.dream.trim()) L.push('', 'Мечта: ' + S.dream.trim());
  L.push('', '— ИИ-черновик —', o.planText);
  return L.join('\n');
}
function orderSummary(o) {
  const cut = (v, n) => { v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); return v.length > n ? v.slice(0, n - 1) + '…' : v; };
  const pk = (PACKS.find(p => p.id === S.pack) || {}).label || '—';
  const interests = (S.concepts.map(c => CNAME[c].label.replace(/\u00AD/g, '')).concat(S.help.map(i => ((HELP.find(x => x.id === i) || {}).label || '').replace(/^\S+\s/, '')).filter(Boolean))).slice(0, 8).join(', ');
  const L = [`Заявка ${o.id}`, `Имя: ${cut(S.name, 40)}`, `Связь: ${({ telegram: 'Telegram', whatsapp: 'WhatsApp', call: 'Звонок' })[S.messenger]} ${cut(S.contact, 40)}`,
    `Пакет: ${cut(pk, 40)}${isStarter() || isVip() || isGuideOnly() ? '' : ', дней с нами: ' + S.daysWithUs}`,
    `Даты: ${S.startDate || 'не указаны'}${S.flexible ? ' (гибко)' : ''}, ${nightsLabel(S.nights)}; формат: ${cut((FORMATS.find(f => f.id === S.format) || {}).label, 30)}`,
    `Людей: ${S.adults} взр.${S.kids ? ' + ' + S.kids + ' дет.' : ''}`,
    `Бюджет на месте (без перелёта и без наших услуг): ${money(S.budget)} ${S.budgetPer === 'person' ? 'на человека' : 'на всех'} (≈ ${money(perPersonDay())}/чел./день, ${TIER[tier()]})`,
    `Интересы: ${cut(interests, 220) || '—'}`,
    `Места: ${cut(S.places.length ? S.places.map(p => P[p].name).join(', ') : stopsList().map(p => P[p].name).join(', '), 120)}`,
    `Ориентир по нашим услугам: от ${money(o.estimate.total)}`];
  const full = L.join('\n') + TG_TAIL;
  if (encodeURIComponent(full).length <= TG_MAX) return full;
  return tgText(L.join('\n')).text;
}
function submit(opts) {
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  const id = 'T' + pad(d.getDate()) + pad(d.getMonth() + 1) + String(d.getFullYear()).slice(2) + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  const est = estimate();
  const o = { id, createdAt: d.toISOString(), answers: Object.assign(clone(S), { stops: stopsList(), tier: tier(), perPersonDay: Math.round(perPersonDay()) }), estimate: est, planText: planText(), page: location.href };
  o.text = orderText(o); o.summary = orderSummary(o);
  try { const h = JSON.parse(localStorage.getItem('tours-orders') || '[]'); h.push({ id, createdAt: o.createdAt, pack: S.pack }); localStorage.setItem('tours-orders', JSON.stringify(h.slice(-20))); } catch (e) {}
  const tg = tgLink(o.summary);
  const wa = (CFG.whatsapp || '') + '?text=' + encodeURIComponent(o.summary);
  const copyFull = () => { let ok = false; try { const ta = document.createElement('textarea'); ta.value = o.text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) {} if (!ok && navigator.clipboard) { navigator.clipboard.writeText(o.text).catch(() => {}); ok = true; } return ok; };
  const toTelegram = btn => {
    const ok = copyFull();
    window.open(tg, '_blank', 'noopener');
    if (btn) btn.textContent = '✈️ Открыть чат ещё раз';
    const st = $('#tgState'); if (st) st.textContent = `Открыли чат с ${CFG.telegramUser || 'нами'}: в поле сообщения — краткая заявка, нажмите «Отправить». ${ok ? 'Полный текст уже скопирован: вставьте его в чат вторым сообщением.' : 'Полный текст скопируйте кнопкой «Скопировать полную заявку» и вставьте в чат вторым сообщением.'}`;
  };
  const done = $('#done');
  done.innerHTML = `<div class="big-ok">🌴</div><h3>Заявка готова — отправьте её нам в Telegram</h3>
    <p>Номер заявки <b>${id}</b>. Нажмите кнопку: откроется чат с ${esc(CFG.telegramUser || 'нами')}, и <b>краткая заявка</b> (номер, пакет, даты, люди, бюджет, интересы, ваш контакт) подставится в сообщение — останется нажать «Отправить». <b>Полный текст</b> (с планом поездки) копируется в буфер: вставьте его в чат <b>вторым сообщением</b>. Если не скопировался, нажмите «📋 Скопировать полную заявку». Ответим в течение ${CFG.responseHours || 24} часов.</p>
    <p class="small" id="tgState" style="font-weight:700"></p>
    <div class="cta-row"><button class="btn tg big" type="button" id="sendTg">✈️ Отправить заявку в Telegram</button><button class="btn ghost" type="button" id="copyFull">📋 Скопировать полную заявку</button><a class="btn ghost" href="${esc(wa)}" target="_blank" rel="noopener">💬 или в WhatsApp</a></div>
    <p class="muted small">Сейчас платить не нужно: сначала согласуем программу и точную сумму. ${esc((CFG.payment || {}).payNote || '')}</p>
    <details><summary class="small" style="cursor:pointer;font-weight:800">Полный текст заявки</summary><pre id="orderPre">${esc(o.text)}</pre></details>
    <p><button class="btn ghost" type="button" id="restart">Заполнить новую анкету</button></p>`;
  $('#wizard').hidden = true; done.hidden = false;
  scrollTo({ top: $('#plan').getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
  $('#sendTg').onclick = () => { trackEvent('tg_lead_click', { order_id: id }); toTelegram($('#sendTg')); };
  $('#copyFull').onclick = () => { trackEvent('copy_lead', { order_id: id }); const ok = copyFull(); const st = $('#tgState'); if (st) st.textContent = ok ? 'Полная заявка скопирована — вставьте её в чат вторым сообщением.' : 'Не удалось скопировать автоматически: откройте «Текст заявки» ниже и скопируйте вручную.'; };
  $('#restart').onclick = () => { S = clone(DEF); save(); step = 0; done.hidden = true; $('#wizard').hidden = false; renderStep(); renderAI(true); };
  if (opts && opts.openTelegram) toTelegram($('#sendTg'));
  window.__lastOrder = o;
}


/* ---------------- hero: параллакс + световые частицы (боке) ---------------- */
function heroFx() {
  const hero = $('#hero'), media = $('#heroMedia'), cv = $('#heroBokeh');
  if (!hero || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let ticking = false;
  addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { const y = Math.min(scrollY, innerHeight); media.style.transform = `translate3d(0,${y * 0.25}px,0)`; ticking = false; }); }, { passive: true });
  if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d'); let W, H, dpr, parts = [], visible = true, raf;
  const N = innerWidth < 700 ? 18 : 34;
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mk(init) { return { x: Math.random() * W, y: init ? Math.random() * H : H + 20, r: 2 + Math.random() * (Math.random() < .15 ? 22 : 7), vy: .15 + Math.random() * .45, vx: (Math.random() - .5) * .2, a: .08 + Math.random() * .28, ph: Math.random() * 6.28, hue: Math.random() < .5 ? '255,236,190' : '190,255,248' }; }
  size(); for (let i = 0; i < N; i++) parts.push(mk(true));
  addEventListener('resize', size);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) loop(); }).observe(hero);
  function loop() {
    if (!visible || document.hidden) { raf = null; return; }
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.vy; p.x += p.vx + Math.sin(p.ph += .01) * .15;
      if (p.y < -30) Object.assign(p, mk(false));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      const a = p.a * (0.6 + 0.4 * Math.sin(p.ph * 2));
      g.addColorStop(0, `rgba(${p.hue},${a})`); g.addColorStop(1, `rgba(${p.hue},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !raf) loop(); });
  loop();
}


/* ---------------- «Примеры программ» на главной (только тизеры) ---------------- */
let pgTheme = 'chill', pgLen = 0;
function renderPrograms() {
  const tabs = $('#pgTabs'), card = $('#pgCard'), flow = $('#pgFlow');
  if (!tabs || !PRG.themes) return;
  if (flow && PRG.flow) flow.innerHTML = PRG.flow.map((f, i) => `<div><span class="fl-i">${f.i}</span><b>${i + 1}. ${esc(f.t)}</b><small>${esc(f.s)}</small></div>`).join('<i class="fl-ar" aria-hidden="true">→</i>');
  const ids = PTHEMES.concat(PRG.vntrip ? ['vntrip'] : []);
  tabs.innerHTML = ids.map(id => `<button type="button" class="chip" role="tab" data-pg="${id}" aria-pressed="${id === pgTheme}">${CNAME[id].icon} ${esc(CNAME[id].label.replace(/\u00AD/g, ''))}</button>`).join('');
  let title, lead, list, lens, cur;
  if (pgTheme === 'vntrip') {
    const R = PRG.vntrip.routes; lens = R.map((r, i) => [i, r.label]); cur = Math.min(pgLen, R.length - 1);
    title = PRG.vntrip.title; lead = PRG.vntrip.lead; list = R[cur].days;
  } else {
    const T = PRG.themes[pgTheme]; lens = [[0, '3 дня'], [1, '5 дней'], [2, '7 дней']]; cur = Math.min(pgLen, 2);
    title = T.title; lead = T.lead; list = T.days.slice(0, [3, 5, 7][cur]);
  }
  card.innerHTML = `<div class="pg-head"><div><h3>${CNAME[pgTheme].icon} ${esc(title)}</h3><p>${esc(lead)}</p></div>
    <div class="pg-len" role="group" aria-label="Длительность">${lens.map(([i, l]) => `<button type="button" data-pglen="${i}" aria-pressed="${i === cur}">${l}</button>`).join('')}</div></div>
    <ol class="pg-days">${list.map((d, i) => `<li><span class="pg-n">${i + 1}</span><div><b>${d.c ? `<em>${esc(d.c)}</em> ` : ''}${esc(d.h)}</b><small>${esc(d.x)}</small></div></li>`).join('')}</ol>
    <div class="pg-foot"><p class="small">Это пример. Детали — адреса, тайминг, цены и что делаем мы — пишем в гайде под вас после обсуждения и оплаты.</p><a class="btn primary shine" href="#plan" data-pg-go="${pgTheme}">✨ Хочу похожий отдых</a></div>`;
}
function initPrograms() {
  const sec = $('#programs'); if (!sec) return;
  sec.addEventListener('click', e => {
    const t = e.target.closest('[data-pg]'), l = e.target.closest('[data-pglen]'), g = e.target.closest('[data-pg-go]');
    if (t) { pgTheme = t.dataset.pg; renderPrograms(); }
    if (l) { pgLen = +l.dataset.pglen; renderPrograms(); }
    if (g) {
      const id = g.dataset.pgGo;
      if (!S.concepts.includes(id)) S.concepts.push(id);
      if (id === 'vntrip' || pgTheme === 'vntrip') S.nights = [6, 9, 13][Math.min(pgLen, 2)];
      else S.nights = [2, 4, 6][Math.min(pgLen, 2)];
      save(); step = 0; renderStep(); renderAI();
    }
  });
  renderPrograms();
}


/* ---------------- «Освоиться во Вьетнаме» на главной ---------------- */
function renderStarter() {
  const box = $('#starterCards'); if (!box || !STARTER.tiers) return;
  $('#starterLead') && ($('#starterLead').textContent = STARTER.lead || '');
  box.innerHTML = STARTER.tiers.map(t => `<article class="pack st-card${t.hot ? ' hot' : ''}">${t.hot ? '<span class="ribbon">Для переезда</span>' : ''}
    <div class="pack-top"><span class="pack-ico">${t.icon}</span><h3>«${esc(t.title)}»</h3><p class="pack-sub">${esc(t.sub || '')}</p></div>
    <p class="price"><b>${starterRange(t)}</b> <small>${esc(t.unit || '')}</small></p>
    <p class="st-label">${esc(STARTER.priceLabel || 'ориентировочная цена')}</p>
    <ul class="ticks">${t.items.map(x => `<li${/^Всё из/.test(x) ? ' class="st-all"' : ''}>${esc(x)}</li>`).join('')}</ul>
    <a class="btn ${t.hot ? 'primary' : 'ghost'}" href="#plan" data-pick="${t.id}">Выбрать «${esc(t.title)}»</a></article>`).join('');
}
/* ---------------- Видео «Нячанг с нами» (слоты из config.js → videos) ---------------- */
function renderVideos() {
  const sec = $('#videos'), grid = $('#videoGrid'); if (!sec || !grid) return;
  const V = (CFG.videos || []).filter(v => v && (v.src || v.url));
  if (!V.length && CFG.videosPlaceholder === false) { sec.hidden = true; return; }
  sec.hidden = false;
  const SLOTS = 3, phCls = ['g-nt', 'g-3', 'g-th'];
  const ph = i => '<div class="vslot ph"><div class="vph ' + phCls[i % 3] + '"><span class="mslot-like" aria-hidden="true"></span><span class="vplay" aria-hidden="true">▶</span><b>Скоро здесь будет новое видео</b><small>Снимаем в поездках — ролик появится здесь</small></div></div>';
  const fill = n => Array.from({ length: Math.max(0, SLOTS - n) }, (_, k) => ph(n + k)).join('');
  if (!V.length) {
    grid.innerHTML = fill(0);
    $('#videoNote') && ($('#videoNote').hidden = false);
    return;
  }
  $('#videoNote') && ($('#videoNote').hidden = true);
  grid.innerHTML = V.map((v, i) => {
    const cap = v.title ? `<figcaption>${esc(v.title)}</figcaption>` : '';
    if (v.type === 'instagram' || /instagram\.com/.test(v.url || '')) {
      const m = String(v.url).match(/instagram\.com\/(?:reel|reels|p)\/([\w-]+)/);
      const src = m ? `https://www.instagram.com/reel/${m[1]}/embed` : '';
      return `<figure class="vslot"><div class="vframe">${src ? `<iframe data-src="${esc(src)}" title="${esc(v.title || 'Видео в Instagram')}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>` : ''}<a class="vlink" href="${esc(v.url)}" target="_blank" rel="noopener">Открыть в Instagram ↗</a></div>${cap}</figure>`;
    }
    return `<figure class="vslot"><div class="vframe"><video data-src="${esc(v.src)}" ${v.poster ? `poster="${esc(v.poster)}"` : ''} preload="none" playsinline muted loop controls></video></div>${cap}</figure>`;
  }).join('') + fill(V.length);
  // ленивая загрузка: src подставляем, когда слот почти на экране
  const load = el => { if (el.dataset.src) { el.src = el.dataset.src; el.removeAttribute('data-src'); } };
  const els = $$('[data-src]', grid);
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { load(x.target); io.unobserve(x.target); } }), { rootMargin: '300px' }); els.forEach(el => io.observe(el)); }
  else els.forEach(load);
}

/* ---------------- init ---------------- */
/* ---------------- блок «Сколько стоит отдых в Нячанге» (config.js → costs) ---------------- */
function renderCosts() {
  const box = $('#costGrid'); if (!box || !LEVELS.length) return;
  const set = (id, t) => { const e = $(id); if (e) e.textContent = t || ''; };
  set('#costsTitle', COSTS.title); set('#costsLead', COSTS.lead); set('#costsCap1', COSTS.captionTop); set('#costsCap2', COSTS.captionSeason);
  const m = n => money(Math.round(n));
  box.innerHTML = LEVELS.map(l => `<article class="cost-card lv-${esc(l.id)}">
    <header><span class="ct">${esc(l.tier)}</span><h3>${esc(l.name)}</h3><p>${esc(l.desc)}</p></header>
    <p class="cost-total"><small>с жильём, на человека в день</small><b>от ${m(lvlAll(l))}</b><span>без жилья — от ${m(lvlNo(l))}</span></p>
    <dl>
      <dt>🏨 Жильё, ночь на двоих</dt><dd><b>от ${money(l.lodging.from)}</b>${l.noLimit ? '<small>без верхнего предела: ' + esc(l.lodging.typical) + '</small>' : '<small>обычно ' + esc(l.lodging.typical) + '</small>'}</dd>
      <dt>🍜 Еда, в день</dt><dd><b>от ${money(l.food)}</b></dd>
      <dt>🛵 Транспорт, в день</dt><dd><b>от ${money(l.transport)}</b></dd>
      <dt>🎟️ Развлечения, в день</dt><dd><b>от ${money(l.activities)}</b></dd>
    </dl>
    <details><summary>Ещё: трансфер, острова, VinWonders, спа, Далат</summary><dl>
      <dt>✈️ Камрань → город</dt><dd>${esc(l.airport)}</dd>
      <dt>🏝️ Острова</dt><dd>${esc(l.island)}</dd>
      <dt>🎡 VinWonders</dt><dd>${esc(l.vinwonders)}</dd>
      <dt>💆 Массаж / спа</dt><dd>${esc(l.spa)}</dd>
      <dt>⛰️ Далат за день</dt><dd>${esc(l.dalat)}</dd>
    </dl></details>
    ${l.noLimit ? '<p class="cost-nolimit">Верхнего предела нет</p>' : ''}
  </article>`).join('');
  set('#costsNote', [COSTS.simNote, 'Развлечения «в среднем» — одна платная активность через день. ' + (COSTS.sourcesNote || '')].filter(Boolean).join(' '));
}

function init() {
  fillStatic(); renderCosts();
  try { heroFx(); } catch (e) { console.warn(e); }
  try { initPrograms(); } catch (e) { console.warn(e); }
  try { renderStarter(); renderVideos(); } catch (e) { console.warn(e); }
  const form = $('#wzForm'); if (!form) return;
  form.addEventListener('click', onClick);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  form.addEventListener('submit', e => { e.preventDefault(); go(1); });
  $('#wzNext').onclick = () => go(1);
  $('#wzBack').onclick = () => go(-1);
  $('#aiToggle').onclick = () => { if (matchMedia('(min-width:1000px)').matches) return; const p = $('#aiPanel'); p.classList.toggle('collapsed'); $('#aiToggle').setAttribute('aria-expanded', !p.classList.contains('collapsed')); };
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => {
    const id = a.dataset.pick;
    if (id === 'express' && !expressOk()) {
      window.__expressHint = true;
      S.pack = '';
      save();
      step = STEPS.findIndex(x => x.title === 'Бюджет и сколько дней');
      renderStep(); renderAI();
      const plan = $('#plan'); if (plan) scrollTo({ top: plan.getBoundingClientRect().top + scrollY - 70, behavior: 'smooth' });
      return;
    }
    window.__expressHint = false;
    S.pack = id; if (!isGuideOnly() && !S.daysWithUs) S.daysWithUs = 3; save(); step = STEPS.findIndex(x => x.title === 'Как поедем?'); renderStep(); renderAI();
  }));
  if (!matchMedia('(min-width:1000px)').matches) { $('#aiPanel').classList.add('collapsed'); $('#aiToggle').setAttribute('aria-expanded', 'false'); }
  renderStep(); renderAI(true);
  initNav();
  revealSwipeHints();
  loadAnalytics();
  try { initAnalyticsGoals(); } catch (e) { console.warn(e); }
  // мобильная панель прячется, когда видна анкета (чтобы не закрывать кнопки)
  const mbar = $('#mbar');
  if (mbar && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(x => {
    mbar.classList.toggle('hide', x.isIntersecting);
    document.body.classList.toggle('mbar-hidden', x.isIntersecting);
  }), { threshold: 0.05 }).observe($('#plan'));
}
function initNav() {
  const btn = $('#navToggle'), menu = $('#mobNav');
  if (!btn || !menu) return;
  const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Открыть меню'); document.body.classList.remove('nav-open'); };
  const open = () => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Закрыть меню'); document.body.classList.add('nav-open'); };
  btn.addEventListener('click', () => { menu.hidden ? open() : close(); });
  menu.addEventListener('click', e => { if (e.target.closest('a')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('hashchange', close);
}
function revealSwipeHints() {
  const mark = (el, hint) => {
    if (!el || !hint) return;
    const show = () => { hint.hidden = el.scrollWidth <= el.clientWidth + 8; };
    show(); addEventListener('resize', show);
  };
  mark($('.compare-wrap'), $('.compare-hint'));
  mark($('#pgTabs'), document.querySelector('#programs .swipe-hint'));
}
function loadAnalytics() {
  const a = CFG.analytics || {};
  const ym = String(a.yandexMetrikaId || '').trim();
  const ga = String(a.googleAnalyticsId || '').trim();
  if (ym && /^\d+$/.test(ym)) {
    window.dataLayer = window.dataLayer || [];
    const st = document.createElement('script');
    st.text = `(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r)return;}k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${ym},'init',{ssr:true,clickmap:true,referrer:document.referrer,accurateTrackBounce:true,trackLinks:true,webvisor:true});`;
    document.head.appendChild(st);
    const nos = document.createElement('noscript');
    nos.innerHTML = '<div><img src="https://mc.yandex.ru/watch/' + ym + '" style="position:absolute;left:-9999px" alt=""></div>';
    document.body.appendChild(nos);
  }
  if (ga && /^(G|GT|UA)-/.test(ga)) {
    const s1 = document.createElement('script'); s1.async = true; s1.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga);
    document.head.appendChild(s1);
    const s2 = document.createElement('script');
    s2.text = "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','" + ga.replace(/[^A-Za-z0-9_-]/g, '') + "');";
    document.head.appendChild(s2);
  }
}

/* ---------- цели аналитики (Яндекс.Метрика + GA4) ---------- */
function trackEvent(name, params) {
  try {
    const a = CFG.analytics || {};
    const ymId = String(a.yandexMetrikaId || '').trim();
    const gaId = String(a.googleAnalyticsId || '').trim();
    const p = params || {};
    if (typeof window.ym === 'function' && ymId && /^\d+$/.test(ymId)) window.ym(Number(ymId), 'reachGoal', name, p);
    if (typeof window.gtag === 'function' && gaId) window.gtag('event', name, p);
  } catch (e) { /* аналитика не должна ломать сайт */ }
}
window.trackEvent = trackEvent;
let quizStartedMem = false;
function markQuizStart(source) {
  try { if (sessionStorage.getItem('mh_quiz_start')) return; sessionStorage.setItem('mh_quiz_start', '1'); }
  catch (e) { if (quizStartedMem) return; quizStartedMem = true; }
  trackEvent('quiz_start', { source: source || 'wizard' });
}
function initAnalyticsGoals() {
  // прямые ссылки на Telegram Никиты и Иры (в т.ч. кнопки data-tg / data-tg2)
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    const href = a.getAttribute('href') || '';
    const m = href.match(/(?:t\.me|telegram\.me)\/(nikstaran|noskovairina1988)(?:[\/?#]|$)/i);
    if (m) trackEvent('tg_contact_click', { contact: m[1].toLowerCase(), place: a.id || a.className || '' });
  }, true);
  // первый выбор в анкете/конструкторе — один раз за сессию
  const form = document.getElementById('wzForm');
  if (form) {
    const onFirst = e => {
      const t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('[data-g], [data-step] button, [data-idea], [data-starter-jump]') || (e.type !== 'click' && t.matches('input, select, textarea'))) markQuizStart('wizard');
    };
    form.addEventListener('click', onFirst, true);
    form.addEventListener('input', onFirst, true);
    form.addEventListener('change', onFirst, true);
  }
  document.querySelectorAll('[data-pick]').forEach(el => el.addEventListener('click', () => markQuizStart('package'), true));
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
window.__tours = { S: () => S, set: o => { S = Object.assign(clone(DEF), o); }, tier, buildPlan, buildProgram, programText, estimate, planText, ranked, stopsList, expressOk, days, submit };
})();


/* =====================================================================
   РЕДИЗАЙН 2026-12: первый экран (Nova), пакеты-полосы (White Desert),
   места под медиа (config.js → media), шапка при прокрутке.
   Отдельный блок: основная логика анкеты выше не менялась.
   ===================================================================== */
(function () {
'use strict';
var CFG = window.SITE_CONFIG || {}, P = CFG.prices || {}, CUR = CFG.currency || '$';
var M = CFG.media || {};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function money(n) { return CUR + Math.round(n).toLocaleString('ru-RU'); }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var mobile = matchMedia('(max-width:959px)');
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- места под медиа ---------- */
var vids = [];
function isVid(u) { return /\.(mp4|webm|mov|m4v)(\?|$)/i.test(u || ''); }
$$('[data-slot]').forEach(function (el) {
  var cap = el.getAttribute('data-cap') || '';
  var m = M[el.getAttribute('data-slot')];
  if (m && typeof m === 'string') m = { src: m };
  if (!m || !m.src) {
    el.classList.add('empty');
    el.innerHTML = '<span class="mslot-cap"><i aria-hidden="true">' + (el.getAttribute('data-kind') === 'video' ? '🎬' : '📷') + '</i>' + esc(cap) + '</span>';
    return;
  }
  var src = (m.mobile && matchMedia('(max-width:719px)').matches) ? m.mobile : m.src;
  el.classList.add('filled');
  if (isVid(src)) {
    var v = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); if (m.poster) v.poster = m.poster; v.setAttribute('data-vsrc', src);
    el.appendChild(v); vids.push(v);
  } else {
    var im = document.createElement('img');
    im.src = src; im.alt = m.alt || ''; im.decoding = 'async';
    if (!el.closest('.nx-hero')) im.loading = 'lazy';
    el.appendChild(im);
  }
});
function playIn(v, on) {
  if (reduce) { if (!v.paused) v.pause(); return; }
  if (on) { if (v.getAttribute('data-vsrc')) { v.src = v.getAttribute('data-vsrc'); v.removeAttribute('data-vsrc'); v.autoplay = true; } var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  else if (!v.paused) v.pause();
}
if (vids.length && 'IntersectionObserver' in window && !reduce) {
  var vio = new IntersectionObserver(function (es) { es.forEach(function (x) { playIn(x.target, x.isIntersecting && !x.target.closest('.nx-layer:not(.on)')); }); }, { threshold: 0.25 });
  vids.forEach(function (v) { vio.observe(v); });
}

/* ---------- полные ролики туров: грузятся только по кнопке ---------- */
(function () {
  var tours = { ski: CFG.skiTour || {}, thailand: CFG.thailandTour || {} };
  var box = document.getElementById('tourLightbox');
  var tv = document.getElementById('tourLightboxVideo');
  var title = document.getElementById('tourLightboxTitle');
  if (!box || !tv) return;
  var lastFocus = null;
  function tourOf(key) { return tours[key] || tours.ski || {}; }
  function openTour(key) {
    var tour = tourOf(key);
    var full = tour.video || '';
    if (!full) return;
    lastFocus = document.activeElement;
    if (title) title.textContent = tour.title || '';
    if (tour.poster) tv.poster = tour.poster; else tv.removeAttribute('poster');
    box.hidden = false;
    document.body.classList.add('nx-lightbox-open');
    if (tv.getAttribute('src') !== full) tv.src = full;
    tv.muted = false;
    var p = tv.play();
    if (p && p.catch) p.catch(function () {});
    if (matchMedia('(max-width:719px)').matches) {
      var go = tv.webkitEnterFullscreen || tv.requestFullscreen;
      if (go) { var r = go.call(tv); if (r && r.catch) r.catch(function () {}); }
    }
    var x = box.querySelector('.nx-lightbox-x');
    if (x) x.focus();
  }
  function closeTour() {
    tv.pause();
    tv.removeAttribute('src');
    tv.load();
    if (document.fullscreenElement && document.exitFullscreen) { var r = document.exitFullscreen(); if (r && r.catch) r.catch(function () {}); }
    box.hidden = true;
    var thBox = document.getElementById('thailandTour');
    var hnBox = document.getElementById('hanoiTour');
    var preBox = document.getElementById('preregModal');
    if ((!thBox || thBox.hidden) && (!hnBox || hnBox.hidden) && (!preBox || preBox.hidden)) document.body.classList.remove('nx-lightbox-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-tour-video]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openTour(b.getAttribute('data-tour-video') || 'ski'); }); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.hasAttribute('data-tour-close') || (e.target.closest && e.target.closest('[data-tour-close]'))) closeTour(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); closeTour(); } });
  tv.addEventListener('webkitendfullscreen', function () { if (!box.hidden) closeTour(); });
})();

/* ---------- программа семейного тура в Таиланд ---------- */
(function () {
  var box = document.getElementById('thailandTour');
  if (!box) return;
  var lastFocus = null;
  function openTh() {
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.classList.add('nx-lightbox-open');
    var x = box.querySelector('.th-tour-x');
    if (x) x.focus();
    var dlg = box.querySelector('.th-tour-scroll');
    if (dlg) dlg.scrollTop = 0;
  }
  function closeTh() {
    box.hidden = true;
    var videoBox = document.getElementById('tourLightbox');
    var hnBox = document.getElementById('hanoiTour');
    var preBox = document.getElementById('preregModal');
    if ((!videoBox || videoBox.hidden) && (!hnBox || hnBox.hidden) && (!preBox || preBox.hidden)) document.body.classList.remove('nx-lightbox-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-th-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openTh(); }); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#thailand-tour"]');
    if (!a) return;
    e.preventDefault();
    openTh();
  });
  var card = document.getElementById('th-tour');
  if (card) card.addEventListener('click', function (e) {
    if (e.target.closest('a,button')) return;
    openTh();
  });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.hasAttribute('data-th-close') || (e.target.closest && e.target.closest('[data-th-close]'))) closeTh(); });
  document.addEventListener('keydown', function (e) {
    var videoBox = document.getElementById('tourLightbox');
    if (e.key === 'Escape' && !box.hidden && (!videoBox || videoBox.hidden)) { e.preventDefault(); closeTh(); }
  });
  function fromHash() { if (location.hash === '#thailand-tour') openTh(); }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();

/* ---------- цены и тексты из config.js ---------- */
var ladder = (CFG.guideByNights || []).map(function (g, i) {
  return g.upTo >= 999 ? 'дольше — ' + money(g.price) : (i === 0 ? 'До ' + g.upTo + ' ночей ' : 'до ' + g.upTo + ' — ') + money(g.price);
}).join(' · ');
$$('[data-guide-ladder]').forEach(function (e) { if (ladder) e.textContent = ladder; });
$$('[data-extra-city]').forEach(function (e) { if (CFG.extraCityGuide != null) e.textContent = money(CFG.extraCityGuide); });
$$('[data-extra-pp]').forEach(function (e) { if (CFG.extraPersonPerDay != null) e.textContent = money(CFG.extraPersonPerDay); });
$$('[data-group-incl]').forEach(function (e) { if (CFG.groupIncluded != null) e.textContent = CFG.groupIncluded; });
var vip = CFG.vip;
if (vip) {
  $$('[data-vip-from]').forEach(function (e) { e.textContent = money(vip.from || 0); });
  $$('[data-vip-sub]').forEach(function (e) { if (vip.sub) e.textContent = vip.sub; });
  $$('[data-vip-items]').forEach(function (e) { e.innerHTML = (vip.items || []).map(function (t) { var g = t.indexOf('🎁') >= 0; return '<li' + (g ? ' class="gift"' : '') + '>' + esc(t) + '</li>'; }).join(''); });
  $$('[data-vip-note]').forEach(function (e) { e.textContent = (vip.priceNote ? vip.priceNote.charAt(0).toUpperCase() + vip.priceNote.slice(1) + '. ' : '') + (vip.note || ''); });
} else { var vs = $('.nx-strip[data-id="vip"]'); if (vs) vs.remove(); }

function skiPrice() { var s = CFG.skiTour; return s && s.price ? Math.round(s.price).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ' + (s.currency || '₽') : ''; }
function skiRecruit() {
  var s = CFG.skiTour;
  if (!s || !s.price) return '';
  var d = String(s.dates || '').replace(/\s+20\d{2}$/, '');
  return d ? 'Сейчас идёт набор в группу на ' + d : 'Сейчас идёт набор в группу';
}
function thailandRecruit() {
  var s = CFG.thailandTour;
  if (!s) return '';
  var d = String(s.dates || '').replace(/\s+20\d{2}$/, '');
  return d ? 'Сейчас идёт набор в группу на ' + d : 'Сейчас идёт набор в группу';
}
$$('[data-ski-price]').forEach(function (e) { var s = skiPrice(); if (s) e.textContent = s; else { var p = e.closest('i,em'); if (p) p.hidden = true; } });
$$('[data-ski-note]').forEach(function (e) { var t = skiRecruit(); if (t) e.textContent = t; else e.hidden = true; });
$$('[data-th-note]').forEach(function (e) { var t = thailandRecruit(); if (t) e.textContent = t; else e.hidden = true; });
$$('[data-offer-note]').forEach(function (e) { if (CFG.offerNote) e.textContent = CFG.offerNote; });

/* ---------- первый экран: направления ---------- */
var hero = $('#hero');
if (hero) {
  var ski = skiPrice(); var skiNote = skiRecruit(); var thNote = thailandRecruit(); var ex = P.express ? money(P.express.from) : '', pa = P.partial ? money(P.partial.from) : '';
  var DST = CFG.destinations || {};
  var packHref = { express: '#pack-express', guide: '#pack-guide', partial: '#pack-partial', full: '#pack-full', vip: '#pack-vip' };
  var pkLabel = function (k, short) {
    if (k === 'vip') { var vf = CFG.vip && CFG.vip.from; return vf ? (short ? 'VIP от ' : 'VIP под ключ от ') + money(vf) : ''; }
    var p = P[k]; if (!p) return '';
    if (k === 'express') return (short ? 'гайд от ' : 'Экспресс-гайд от ') + money(p.from);
    if (k === 'guide') return 'Гайд по маршруту ' + money(p.from) + (p.to && p.to !== p.from ? '–' + money(p.to) : '');
    if (k === 'partial') return 'Сопровождение от ' + money(p.from) + ' в день';
    if (k === 'full') return short ? 'с нами от ' + money(p.from) + '/день' : 'С нами полностью от ' + money(p.from) + ' в день';
    return '';
  };
  var heroPacks = function (key) {
    var d = DST[key]; if (!d || !d.packages) return [];
    var keys = d.packages.slice();
    if ((key === 'bali' || key === 'thailand') && CFG.vip && CFG.vip.from) keys = keys.map(function (k) { return k === 'full' ? 'vip' : k; });
    return keys;
  };
  var chip = function (text, sun, href) { return { text: text, sun: sun ? 1 : 0, href: href || '' }; };
  var destChips = function (key, fallback) {
    var keys = heroPacks(key); if (!keys.length) return fallback;
    var c = keys.map(function (k, i) { var t = pkLabel(k); return t ? chip(t, i === 0, packHref[k]) : null; }).filter(Boolean);
    var d = DST[key];
    if (d && d.help) c.push(chip(d.helpShort || 'Помогаем со всем остальным', 0, '#extras'));
    return c;
  };
  var destLead = function (key, lead) { var d = DST[key]; return d && d.help ? lead + ' ' + d.help : lead; };
  var skiDays = (CFG.skiTour && CFG.skiTour.days) ? CFG.skiTour.days + ' дней' : '7 дней';
  var skiDates = (CFG.skiTour && CFG.skiTour.dates) || '3–10 января 2027';
  var D = [
    { kick: 'Вьетнам · вся страна', name: 'Нячанг', lead: 'Живём в Нячанге — это наша база. Поможем собрать поездку по всему Вьетнаму: жильё, байк, наличные, e-visa — на нас.', chips: [chip('Гайды от ' + ex, 1, '#pack-express'), chip('Сопровождение от ' + pa + ' в день', 0, '#pack-partial'), chip('Говорим по-русски')] },
    { kick: 'Индонезия · Бали', name: 'Бали', lead: destLead('bali', 'Поможем собрать ваш личный тур — или отправимся вместе.'), chips: destChips('bali', [chip('Соберём поездку под вас', 1, '#packages')]) },
    { kick: 'Таиланд · семейный тур', name: 'Таиланд', lead: 'Авторский семейный тур на 6 дней: Бангкок, Паттайя, жирафы, зиплайн и свой закатный катамаран. Всё под ключ, цена — по составу семьи.', recruit: thNote, recruitHref: '#thailand-tour', chips: [chip((CFG.thailandTour && CFG.thailandTour.dates) || '7–12 января 2027', 1, '#thailand-tour'), chip('6 дней · всё под ключ', 0, '#thailand-tour'), chip('Цена по составу семьи', 0, '#thailand-tour')] },
    { kick: 'Россия · Красная Поляна', name: 'Сочи', lead: 'Соберём индивидуальный тур: зимой — горнолыжка, летом покажем, где и как красиво отдохнуть.', recruit: skiNote, recruitHref: '#ski-tour', chips: ski ? [chip(ski + ' с человека', 1, '#ski-tour'), chip(skiDates, 0, '#ski-tour'), chip(skiDays, 0, '#ski-tour')] : [chip(skiDates, 1, '#ski-tour'), chip(skiDays, 0, '#ski-tour'), chip('Роза Хутор', 0, '#ski-tour')] }
  ];
  $$('[data-dest-card]').forEach(function (e) {
    var key = e.getAttribute('data-dest-card');
    var keys = heroPacks(key); if (!keys.length) return;
    var a = keys.indexOf('express') >= 0 ? 'express' : keys[0];
    var b = keys.indexOf('vip') >= 0 ? 'vip' : (keys.indexOf('full') >= 0 ? 'full' : '');
    var bits = [];
    if (a && pkLabel(a, true)) bits.push('<a class="nx-cardlink" href="' + packHref[a] + '">' + esc(pkLabel(a, true)) + '</a>');
    if (b && b !== a && pkLabel(b, true)) bits.push('<a class="nx-cardlink" href="' + packHref[b] + '">' + esc(pkLabel(b, true)) + '</a>');
    e.innerHTML = bits.join(' · ');
  });
  $$('[data-dest-price]').forEach(function (e) {
    var key = e.getAttribute('data-dest-price');
    var keys = heroPacks(key); if (!keys.length) return;
    e.textContent = keys.map(function (k) { return pkLabel(k); }).filter(Boolean).join(' · ');
  });
  function fitPlace() {
    var pl = $('#hPlace'); if (!pl) return;
    var box = pl.parentElement; if (!box) return;
    pl.style.fontSize = '';
    var max = box.clientWidth; if (!max) return;
    var size = parseFloat(getComputedStyle(pl).fontSize) || 40;
    var guard = 0;
    while (pl.scrollWidth > max + 1 && size > 22 && guard < 60) {
      size -= 1;
      pl.style.fontSize = size + 'px';
      guard++;
    }
  }
  var layers = $$('.nx-layer', hero), cards = $$('.nx-dcard', hero), cur = 0, timer = null;
  var go = function (i, user) {
    i = (i + D.length) % D.length; cur = i; var d = D[i];
    layers.forEach(function (l, k) { l.classList.toggle('on', k === i); });
    cards.forEach(function (c, k) { c.classList.toggle('on', k === i); c.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    $('#hKick').textContent = d.kick;
    var pl = $('#hPlace'); pl.style.fontSize = ''; pl.textContent = d.name; pl.classList.toggle('long', d.name.length > 6);
    $('#hLead').textContent = d.lead;
    $('#hMeta').innerHTML = d.chips.map(function (c) {
      var cls = 'nx-chip' + (c.sun ? ' sun' : '');
      return c.href ? '<a class="' + cls + '" href="' + esc(c.href) + '">' + esc(c.text) + '</a>' : '<span class="' + cls + '">' + esc(c.text) + '</span>';
    }).join('');
    var rec = $('#hRecruit');
    if (rec) { rec.hidden = !d.recruit; rec.innerHTML = d.recruit ? '<a href="' + esc(d.recruitHref || '#ski-tour') + '">' + esc(d.recruit) + '</a>' : ''; }
    fitPlace();
    $('#hCount').innerHTML = '0' + (i + 1) + '<small> / 0' + D.length + '</small>';
    $('#hBar').style.transform = 'translateX(' + (i * 100) + '%)';
    var slot = layers[i] && $('.mslot', layers[i]), note = $('#hSlot');
    if (note) { note.textContent = slot && slot.classList.contains('empty') ? '🎬 ' + slot.getAttribute('data-cap') : ''; note.hidden = !note.textContent; }
    layers.forEach(function (l, k) { var v = $('video', l); if (v) playIn(v, k === i); });
    if (mobile.matches && user) { var c = cards[i], wrap = c.parentNode; wrap.scrollTo({ left: c.offsetLeft - 18, behavior: 'smooth' }); }
    if (user && timer) { clearInterval(timer); timer = null; }
  };
  cards.forEach(function (c, k) {
    c.addEventListener('click', function () { go(k, true); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(k, true); } });
  });
  addEventListener('resize', fitPlace);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPlace);
  var pv = $('#hPrev'), nx = $('#hNext');
  if (pv) pv.addEventListener('click', function () { go(cur - 1, true); });
  if (nx) nx.addEventListener('click', function () { go(cur + 1, true); });
  var q = new URLSearchParams(location.search);
  go(parseInt(q.get('d') || '0', 10) || 0);
  if (!reduce && !q.has('still')) timer = setInterval(function () { if (!document.hidden) go(cur + 1); }, 7500);
}

/* ---------- пакеты: где какой формат доступен ---------- */
(function () {
  var DS = CFG.destinations || {}, names = { nhatrang: 'Нячанге', bali: 'на Бали', thailand: 'в Таиланде' }, names2 = { bali: 'на Бали', thailand: 'в Таиланде' };
  var noPartial = Object.keys(DS).filter(function (k) { return DS[k].packages && DS[k].packages.indexOf('partial') < 0; });
  var on = Object.keys(DS).filter(function (k) { return DS[k].packages && DS[k].packages.indexOf('partial') >= 0; });
  var where = noPartial.map(function (k) { return names2[k] || DS[k].name || k; });
  var joinRu = function (a) { return a.length > 1 ? a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1] : a[0] || ''; };
  if (noPartial.length) {
    var only = on.length ? 'Только в ' + joinRu(on.map(function (k) { return names[k] || DS[k].name || k; })).replace('в на ', 'на ').replace('Только в на', 'Только на').replace('Только в в ', 'Только в ') : '';
    $$('[data-only-note]').forEach(function (e) { e.textContent = only + (only ? ' — ' : '') + where.join(' и ') + ' этого формата нет'; e.hidden = false; });
    var list = (DS[noPartial[0]].packages || []).map(function (k) { var p = CFG.packages && CFG.packages[k]; return '«' + ({ express: 'Экспресс-гайд', guide: 'Соберём тур', full: 'С нами полностью' }[k] || k) + '»'; });
    $$('[data-dest-packs]').forEach(function (e) {
      e.textContent = (function (t) { return t.charAt(0).toUpperCase() + t.slice(1); })(joinRu(where)) + ' — ' + joinRu(list) + '. «С нами частично» — только в Нячанге. ' + (DS[noPartial[0]].help || '');
      e.hidden = false;
    });
  }
})();

/* ---------- пакеты: полосы-аккордеон ---------- */
var acc = $('#nxAcc');
if (acc) {
  var strips = $$('.nx-strip', acc);
  var setOpen = function (el) {
    strips.forEach(function (s) { var o = s === el; s.classList.toggle('open', o); $('.nx-head', s).setAttribute('aria-expanded', o ? 'true' : 'false'); });
    if (el && mobile.matches) { var b = $('.nx-body', el); el.style.setProperty('--h', (96 + b.scrollHeight + 10) + 'px'); }
  };
  strips.forEach(function (s) {
    $('.nx-head', s).addEventListener('click', function () { setOpen(s.classList.contains('open') && mobile.matches ? null : s); });
    s.addEventListener('mouseenter', function () { if (!mobile.matches && matchMedia('(hover:hover)').matches) setOpen(s); });
  });
  var q2 = new URLSearchParams(location.search), o = q2.get('open');
  if (o === 'none') setOpen(null); else setOpen(strips[o != null ? parseInt(o, 10) : 2] || strips[0]);
  var re = function () { var x = $('.nx-strip.open', acc); if (x) setOpen(x); };
  addEventListener('resize', re); setTimeout(re, 400);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(re);
  if (q2.has('cmp')) { var cd = $('.nx-compare'); if (cd) cd.open = true; }
  function markTarget(el) {
    if (!el) return;
    $$('.nx-picked').forEach(function (n) { n.classList.remove('nx-picked'); });
    el.classList.add('nx-picked');
    setTimeout(function () { el.classList.remove('nx-picked'); }, 2400);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#pack-"], a[href="#ski-tour"], a[href="#thailand-tour"]');
    if (!a) return;
    var el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    if (el.classList.contains('nx-strip')) setOpen(el);
    markTarget(el);
  });
  if (location.hash) {
    var startEl = document.getElementById(location.hash.slice(1));
    if (startEl && startEl.classList.contains('nx-strip')) setOpen(startEl);
    if (startEl) markTarget(startEl);
  }
}

/* ---------- шапка: прозрачная над первым экраном ---------- */
var bar = $('#topbar');
if (bar) {
  var onS = function () { bar.classList.toggle('scrolled', scrollY > 40); document.body.classList.toggle('at-hero', !!hero && scrollY < innerHeight * 0.55); };
  onS(); addEventListener('scroll', onS, { passive: true });
}
})();
