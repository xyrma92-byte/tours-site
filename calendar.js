/* Календарь туров и предзапись. Данные — tours-calendar.js, контакты — config.js. */
(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || {};
  var CAL = window.TOUR_CALENDAR || {};
  var root = document.getElementById('tour-calendar');
  if (!root || !CAL.tours) return;

  var MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var WEEK = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  var COMPOSITIONS = ['2 взрослых', '2+1', '2+2', '1 взрослый', 'Другой состав'];

  var toursById = {};
  (CAL.tours || []).forEach(function (t) { toursById[t.id] = t; });

  var state = {
    tour: 'all',
    month: 'all',
    status: 'all',
    view: 'both',
    cursor: firstMonth(),
    selectedDay: null
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function parseISO(s) {
    if (!s) return null;
    var p = String(s).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayISO() { return iso(new Date()); }
  function monthKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function firstMonth() {
    var dated = datedDepartures();
    if (!dated.length) return new Date(2027, 0, 1);
    var d = parseISO(dated[0].start);
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }
  function statusOf(id) { return (CAL.statuses && CAL.statuses[id]) || { id: id, label: id }; }
  function tourOf(dep) { return toursById[dep.tourId] || {}; }
  function datedDepartures() {
    return (CAL.departures || []).filter(function (d) { return d.start && d.end; })
      .sort(function (a, b) { return a.start < b.start ? -1 : 1; });
  }
  function allDepartures() {
    return (CAL.departures || []).slice().sort(function (a, b) {
      if (!a.start && !b.start) return 0;
      if (!a.start) return 1;
      if (!b.start) return -1;
      return a.start < b.start ? -1 : 1;
    });
  }
  function overlapsMonth(dep, year, month) {
    if (!dep.start || !dep.end) return false;
    var s = parseISO(dep.start), e = parseISO(dep.end);
    var ms = new Date(year, month, 1), me = new Date(year, month + 1, 0);
    return s <= me && e >= ms;
  }
  function coversDay(dep, dayISO) {
    return dep.start && dep.end && dep.start <= dayISO && dep.end >= dayISO;
  }
  function matches(dep) {
    if (state.tour !== 'all' && dep.tourId !== state.tour) return false;
    if (state.status !== 'all' && dep.status !== state.status) return false;
    if (state.month !== 'all') {
      if (!dep.start) return state.status === 'flexible';
      var p = state.month.split('-');
      if (!overlapsMonth(dep, +p[0], +p[1] - 1)) return false;
    }
    return true;
  }
  function filtered() { return allDepartures().filter(matches); }
  function monthsAvailable() {
    var keys = {};
    datedDepartures().forEach(function (d) {
      var s = parseISO(d.start), e = parseISO(d.end);
      var cur = new Date(s.getFullYear(), s.getMonth(), 1);
      while (cur <= e) {
        keys[monthKey(cur)] = true;
        cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
      }
    });
    return Object.keys(keys).sort();
  }
  function daysUntil(start) {
    var t = parseISO(todayISO()), s = parseISO(start);
    return Math.round((s - t) / 86400000);
  }
  function nextDeparture() {
    var t = todayISO();
    return datedDepartures().filter(function (d) { return d.end >= t && matches(d); })[0] || datedDepartures()[0];
  }
  function ruDays(n) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return 'дней';
    if (b === 1) return 'день';
    if (b > 1 && b < 5) return 'дня';
    return 'дней';
  }

  function tgLink(text) {
    var base = CFG.telegram || 'https://t.me/nikstaran';
    if (!text) return base;
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + 'text=' + encodeURIComponent(text);
  }
  function waLink(text) {
    var base = CFG.whatsapp || '';
    return base ? base + '?text=' + encodeURIComponent(text) : '#';
  }
  function copyText(text) {
    var ok = false;
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      ok = document.execCommand('copy'); ta.remove();
    } catch (e) {}
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(text).catch(function () {}); ok = true; }
    return ok;
  }

  function renderLive() {
    var el = $('#tcLive');
    if (!el) return;
    var now = new Date();
    var clock = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var next = nextDeparture();
    var bits = ['Сейчас ' + clock];
    if (CAL.updatedAt) {
      var u = parseISO(CAL.updatedAt);
      bits.push('расписание от ' + u.getDate() + ' ' + MONTHS_GEN[u.getMonth()]);
    }
    if (next && next.start) {
      var left = daysUntil(next.start);
      var tour = tourOf(next);
      if (left > 0) bits.push('до «' + tour.short + '» ' + left + ' ' + ruDays(left));
      else if (left === 0) bits.push('сегодня старт «' + tour.short + '»');
      else bits.push('ближайший выезд уже идёт');
    }
    el.innerHTML = '<span class="tc-pulse" aria-hidden="true"></span>' + esc(bits.join(' · '));
  }

  function renderFilters() {
    var tourBox = $('#tcTourFilters');
    var monthBox = $('#tcMonthFilters');
    var statusBox = $('#tcStatusFilters');
    if (tourBox) {
      tourBox.innerHTML = '<button type="button" class="tc-chip' + (state.tour === 'all' ? ' on' : '') + '" data-tour="all">Все туры</button>' +
        (CAL.tours || []).map(function (t) {
          return '<button type="button" class="tc-chip' + (state.tour === t.id ? ' on' : '') + '" data-tour="' + esc(t.id) + '" style="--tc:' + esc(t.color) + '"><i></i>' + esc(t.short) + '</button>';
        }).join('');
    }
    if (monthBox) {
      monthBox.innerHTML = '<button type="button" class="tc-chip' + (state.month === 'all' ? ' on' : '') + '" data-month="all">Все месяцы</button>' +
        monthsAvailable().map(function (k) {
          var p = k.split('-');
          return '<button type="button" class="tc-chip' + (state.month === k ? ' on' : '') + '" data-month="' + k + '">' + MONTHS[+p[1] - 1] + ' ' + p[0] + '</button>';
        }).join('');
    }
    if (statusBox) {
      var st = CAL.statuses || {};
      statusBox.innerHTML = '<button type="button" class="tc-chip' + (state.status === 'all' ? ' on' : '') + '" data-status="all">Любой статус</button>' +
        Object.keys(st).map(function (k) {
          return '<button type="button" class="tc-chip' + (state.status === k ? ' on' : '') + '" data-status="' + k + '">' + esc(st[k].label) + '</button>';
        }).join('');
    }
  }

  function renderLegend() {
    var el = $('#tcLegend');
    if (!el) return;
    el.innerHTML = (CAL.tours || []).map(function (t) {
      return '<span class="tc-leg"><i style="background:' + esc(t.color) + '"></i>' + esc(t.title) + '</span>';
    }).join('');
  }

  function renderMonth() {
    var grid = $('#tcGrid');
    var title = $('#tcMonthTitle');
    if (!grid) return;
    var y = state.cursor.getFullYear(), m = state.cursor.getMonth();
    if (title) title.textContent = MONTHS[m] + ' ' + y;
    var first = new Date(y, m, 1);
    var startWeek = (first.getDay() + 6) % 7;
    var daysIn = new Date(y, m + 1, 0).getDate();
    var today = todayISO();
    var html = WEEK.map(function (w) { return '<div class="tc-dow">' + w + '</div>'; }).join('');
    var i;
    for (i = 0; i < startWeek; i++) html += '<div class="tc-cell empty"></div>';
    for (i = 1; i <= daysIn; i++) {
      var day = y + '-' + pad(m + 1) + '-' + pad(i);
      var hits = datedDepartures().filter(function (d) { return coversDay(d, day) && matches(d); });
      var cls = 'tc-cell' + (hits.length ? ' has' : '') + (day === today ? ' today' : '') + (state.selectedDay === day ? ' picked' : '');
      var pills = hits.map(function (d) {
        var t = tourOf(d);
        var edge = day === d.start ? ' start' : (day === d.end ? ' end' : ' mid');
        var pill = (window.matchMedia && matchMedia('(max-width:859px)').matches && t.pill) ? t.pill : t.short;
        return '<span class="tc-pill' + edge + '" style="--tc:' + esc(t.color) + ';--tcs:' + esc(t.colorSoft) + '" title="' + esc(t.title + ' · ' + d.datesLabel) + '">' + esc(pill) + '</span>';
      }).join('');
      html += '<button type="button" class="' + cls + '" data-day="' + day + '"' + (hits.length ? '' : ' disabled') + '>' +
        '<span class="tc-num">' + i + '</span><span class="tc-pills">' + pills + '</span></button>';
    }
    grid.innerHTML = html;
  }

  function cardHTML(dep) {
    var t = tourOf(dep);
    var st = statusOf(dep.status);
    var spots = dep.spots != null ? '<span class="tc-spots">свободно ' + dep.spots + '</span>' : '';
    return '<article class="tc-card" data-dep="' + esc(dep.id) + '" style="--tc:' + esc(t.color) + '">' +
      '<div class="tc-card-top"><span class="tc-status tc-st-' + esc(dep.status) + '">' + esc(st.label) + '</span>' + spots + '</div>' +
      '<h3>' + esc(t.title) + '</h3>' +
      '<p class="tc-dates">' + esc(dep.datesLabel) + '</p>' +
      '<p class="tc-meta">' + esc(t.duration) + ' · ' + esc(t.format) + '</p>' +
      '<p class="tc-route">' + esc(t.route) + '</p>' +
      (dep.note ? '<p class="tc-note">' + esc(dep.note) + '</p>' : '') +
      (t.priceNote ? '<p class="tc-price">' + esc(t.priceNote) + '</p>' : '') +
      '<div class="tc-card-act">' +
        '<button type="button" class="btn primary" data-prereg="' + esc(dep.id) + '">Записаться предварительно</button>' +
        (t.programHref ? '<a class="tc-more" href="' + esc(t.programHref) + '">Программа</a>' : '') +
      '</div></article>';
  }

  function renderList() {
    var box = $('#tcList');
    if (!box) return;
    var items = filtered();
    if (!items.length) {
      box.innerHTML = '<p class="tc-empty">На эти фильтры пока нет выездов. Снимите фильтр или напишите нам — подберём даты.</p>';
      return;
    }
    box.innerHTML = items.map(cardHTML).join('');
  }

  function renderDayPick() {
    var box = $('#tcDayPick');
    if (!box) return;
    if (!state.selectedDay) { box.hidden = true; box.innerHTML = ''; return; }
    var hits = datedDepartures().filter(function (d) { return coversDay(d, state.selectedDay) && matches(d); });
    if (!hits.length) { box.hidden = true; return; }
    var d = parseISO(state.selectedDay);
    box.hidden = false;
    box.innerHTML = '<p class="tc-daypick-h">' + d.getDate() + ' ' + MONTHS_GEN[d.getMonth()] + ' · туры в этот день</p>' +
      hits.map(function (dep) {
        var t = tourOf(dep);
        return '<button type="button" class="tc-daypick-btn" data-prereg="' + esc(dep.id) + '"><i style="background:' + esc(t.color) + '"></i><span><b>' + esc(t.title) + '</b><small>' + esc(dep.datesLabel) + ' · ' + esc(statusOf(dep.status).label) + '</small></span><em>Записаться предварительно</em></button>';
      }).join('');
  }

  function render() {
    renderLive();
    renderFilters();
    renderLegend();
    renderMonth();
    renderList();
    renderDayPick();
    root.setAttribute('data-view', state.view);
  }

  /* ---------- предзапись ---------- */
  var modal = document.getElementById('preregModal');
  var lastFocus = null;
  var currentDep = null;
  var submittedText = '';

  function depById(id) {
    return (CAL.departures || []).filter(function (d) { return d.id === id; })[0];
  }

  function openPrereg(depId) {
    var dep = depById(depId) || datedDepartures()[0];
    if (!dep || !modal) return;
    currentDep = dep;
    lastFocus = document.activeElement;
    var t = tourOf(dep);
    $('#preregTour').textContent = t.title;
    $('#preregDates').textContent = dep.datesLabel;
    $('#preregMeta').textContent = t.duration + ' · ' + t.format + ' · ' + statusOf(dep.status).label;
    $('#preregForm').hidden = false;
    $('#preregDone').hidden = true;
    $('#preregErr').hidden = true;
    $('#preregName').value = '';
    $('#preregContact').value = '';
    $('#preregCity').value = CAL.defaultCity || 'Нячанг';
    $('#preregComment').value = dep.status === 'flexible' ? '' : '';
    $$('#preregComp .tc-chip').forEach(function (b, i) { b.classList.toggle('on', i === 0); });
    modal.hidden = false;
    document.body.classList.add('nx-lightbox-open');
    setTimeout(function () { $('#preregName').focus(); }, 30);
  }

  function closePrereg() {
    if (!modal) return;
    modal.hidden = true;
    var others = ['tourLightbox', 'thailandTour', 'hanoiTour'].some(function (id) {
      var el = document.getElementById(id);
      return el && !el.hidden;
    });
    if (!others) document.body.classList.remove('nx-lightbox-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function selectedComp() {
    var on = $('#preregComp .tc-chip.on');
    return on ? on.getAttribute('data-comp') : COMPOSITIONS[0];
  }

  function buildSummary() {
    var t = tourOf(currentDep);
    var lines = [
      'Предварительная запись · Махнули',
      'Тур: ' + t.title,
      'Даты: ' + currentDep.datesLabel,
      'Статус: ' + statusOf(currentDep.status).label,
      'Имя: ' + $('#preregName').value.trim(),
      'Связь: ' + $('#preregContact').value.trim(),
      'Состав: ' + selectedComp(),
      'Город вылета: ' + ($('#preregCity').value.trim() || CAL.defaultCity || 'Нячанг')
    ];
    var c = $('#preregComment').value.trim();
    if (c) lines.push('Комментарий: ' + c);
    lines.push('Это предзапись, не оплата. Точную стоимость пришлём после уточнения состава.');
    return lines.join('\n');
  }

  function submitPrereg(e) {
    if (e) e.preventDefault();
    var name = $('#preregName').value.trim();
    var contact = $('#preregContact').value.trim();
    var err = $('#preregErr');
    if (!name) { err.hidden = false; err.textContent = 'Напишите, как к вам обращаться.'; $('#preregName').focus(); return; }
    if (!contact) { err.hidden = false; err.textContent = 'Оставьте Telegram @username или телефон / WhatsApp.'; $('#preregContact').focus(); return; }
    err.hidden = true;
    submittedText = buildSummary();
    copyText(submittedText);
    var tg = tgLink(submittedText);
    window.open(tg, '_blank', 'noopener');
    $('#preregForm').hidden = true;
    $('#preregDone').hidden = false;
    var dlg = modal.querySelector('.prereg-dialog');
    if (dlg) dlg.scrollTop = 0;
    $('#preregSummary').textContent = submittedText;
    $('#preregTg').href = tg;
    $('#preregWa').href = waLink(submittedText);
    $('#preregDoneLead').textContent = 'Открыли чат с ' + (CFG.telegramUser || '@nikstaran') + ': текст уже в сообщении, останется нажать «Отправить». Копия лежит в буфере — если чат не открылся, вставьте её сами.';
  }

  function fillCompChips() {
    var box = $('#preregComp');
    if (!box) return;
    box.innerHTML = COMPOSITIONS.map(function (c, i) {
      return '<button type="button" class="tc-chip' + (i === 0 ? ' on' : '') + '" data-comp="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }

  /* ---------- события ---------- */
  root.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-tour],[data-month],[data-status],[data-view],#tcPrev,#tcNext,[data-day],[data-prereg]');
    if (!chip) return;
    if (chip.hasAttribute('data-tour')) { state.tour = chip.getAttribute('data-tour'); render(); return; }
    if (chip.hasAttribute('data-month')) {
      state.month = chip.getAttribute('data-month');
      if (state.month !== 'all') {
        var p = state.month.split('-');
        state.cursor = new Date(+p[0], +p[1] - 1, 1);
      }
      render(); return;
    }
    if (chip.hasAttribute('data-status')) { state.status = chip.getAttribute('data-status'); render(); return; }
    if (chip.hasAttribute('data-view')) {
      state.view = chip.getAttribute('data-view');
      $$('[data-view]', root).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-view') === state.view); });
      render(); return;
    }
    if (chip.id === 'tcPrev') { state.cursor = new Date(state.cursor.getFullYear(), state.cursor.getMonth() - 1, 1); renderMonth(); return; }
    if (chip.id === 'tcNext') { state.cursor = new Date(state.cursor.getFullYear(), state.cursor.getMonth() + 1, 1); renderMonth(); return; }
    if (chip.hasAttribute('data-day')) {
      state.selectedDay = chip.getAttribute('data-day');
      var hits = datedDepartures().filter(function (d) { return coversDay(d, state.selectedDay) && matches(d); });
      renderMonth();
      renderDayPick();
      if (hits.length === 1) openPrereg(hits[0].id);
      return;
    }
    if (chip.hasAttribute('data-prereg')) { openPrereg(chip.getAttribute('data-prereg')); }
  });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-prereg-open]');
    if (!b) return;
    e.preventDefault();
    openPrereg(b.getAttribute('data-prereg-open'));
  });

  if (modal) {
    fillCompChips();
    modal.addEventListener('click', function (e) {
      if (e.target === modal || e.target.hasAttribute('data-prereg-close') || (e.target.closest && e.target.closest('[data-prereg-close]'))) closePrereg();
      var chip = e.target.closest('#preregComp .tc-chip');
      if (chip) {
        $$('#preregComp .tc-chip').forEach(function (x) { x.classList.remove('on'); });
        chip.classList.add('on');
      }
    });
    $('#preregForm').addEventListener('submit', submitPrereg);
    $('#preregCopy').addEventListener('click', function () {
      var ok = copyText(submittedText);
      $('#preregCopyState').textContent = ok ? 'Текст скопирован — вставьте его в чат, если сообщение не ушло.' : 'Скопируйте текст ниже вручную.';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal && !modal.hidden) { e.preventDefault(); closePrereg(); }
    });
  }

  /* программа нового тура */
  (function () {
    var box = document.getElementById('hanoiTour');
    if (!box) return;
    var focusBack = null;
    function openH() {
      focusBack = document.activeElement;
      box.hidden = false;
      document.body.classList.add('nx-lightbox-open');
      var x = box.querySelector('.th-tour-x');
      if (x) x.focus();
      var sc = box.querySelector('.th-tour-scroll');
      if (sc) sc.scrollTop = 0;
    }
    function closeH() {
      box.hidden = true;
      var others = ['tourLightbox', 'thailandTour', 'preregModal'].some(function (id) {
        var el = document.getElementById(id);
        return el && !el.hidden;
      });
      if (!others) document.body.classList.remove('nx-lightbox-open');
      if (focusBack && focusBack.focus) focusBack.focus();
    }
    $$('[data-hn-open]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openH(); }); });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#hanoi-tour"]');
      if (!a) return;
      e.preventDefault();
      openH();
    });
    var card = document.getElementById('hn-tour');
    if (card) card.addEventListener('click', function (e) {
      if (e.target.closest('a,button')) return;
      openH();
    });
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.hasAttribute('data-hn-close') || (e.target.closest && e.target.closest('[data-hn-close]'))) closeH();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden) {
        var pre = document.getElementById('preregModal');
        if (pre && !pre.hidden) return;
        e.preventDefault(); closeH();
      }
    });
    function fromHash() { if (location.hash === '#hanoi-tour') openH(); }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  })();

  render();
  setInterval(renderLive, 30000);
  addEventListener('resize', function () { renderMonth(); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      document.body.classList.toggle('tc-inview', es.some(function (x) { return x.isIntersecting; }));
    }, { threshold: 0.12 });
    io.observe(root);
  }
  var thSecond = (CAL.departures || []).filter(function (d) { return d.tourId === 'thailand' && d.status === 'prereg' && d.datesLabel; })[0];
  if (thSecond) {
    $$('[data-th-note]').forEach(function (e) {
      if (e.hidden) return;
      e.textContent = (e.textContent || 'Сейчас идёт набор') + ' · второй выезд ' + thSecond.datesLabel.replace(/\s+2027$/, '');
    });
  }
  if (location.hash === '#tour-calendar' || location.hash === '#calendar') {
    setTimeout(function () { root.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
  }
})();
