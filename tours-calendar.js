/* =====================================================================
   КАЛЕНДАРЬ ТУРОВ И ПРЕДЗАПИСЬ — правьте только этот файл.
   После правки обновите страницу. Даты пишите как ГГГГ-ММ-ДД.

   Как добавить выезд за 10 секунд:
   1. Скопируйте любую строку в departures.
   2. Поменяйте id, tourId, start, end, datesLabel, status.
   3. Сохраните файл.

   status:
     recruiting — «Идёт набор»
     prereg     — «Открыта предзапись»
     flexible   — «Другие даты / под ваш отпуск» (без жёстких дат на сетке)

   spots: число свободных мест или null, если цифру не показываем.
   ===================================================================== */
window.TOUR_CALENDAR = {
  updatedAt: "2026-12-22",
  defaultCity: "Нячанг",
  disclaimer: "Организатор оставляет за собой право менять отели на равноценные и корректировать программу в случае форс-мажора. Даты и город вылета можно подогнать под ваш отпуск.",

  statuses: {
    recruiting: { id: "recruiting", label: "Идёт набор" },
    prereg:     { id: "prereg",     label: "Открыта предзапись" },
    flexible:   { id: "flexible",   label: "Другие даты" }
  },

  tours: [
    {
      id: "ski",
      title: "Лыжный тур в Красную Поляну",
      short: "Поляна",
      pill: "Пол",
      place: "Красная Поляна",
      route: "Сочи · Роза Хутор и окрестности",
      duration: "7 дней",
      nights: 6,
      format: "мини-группа",
      color: "#5b8aa6",
      colorSoft: "#e7f0f5",
      programHref: "#ski-tour",
      priceNote: "250 000 ₽ с человека"
    },
    {
      id: "thailand",
      title: "Семейный тур в Таиланд",
      short: "Таиланд",
      pill: "Таи",
      place: "Таиланд",
      route: "Бангкок 2 ночи · Паттайя 3 ночи",
      duration: "6 дней",
      nights: 5,
      format: "мини-группа",
      color: "#ff6b4a",
      colorSoft: "#ffe8e1",
      programHref: "#thailand-tour",
      priceNote: "цена по составу семьи"
    },
    {
      id: "hanoi",
      title: "Ханой – Ниньбинь – Халонг",
      short: "Ханой",
      pill: "Хан",
      place: "Северный Вьетнам",
      route: "Ханой 2 ночи · Ниньбинь 2 ночи · Халонг 2 ночи",
      duration: "7 дней / 6 ночей",
      nights: 6,
      format: "мини-группа",
      color: "#1a9b8e",
      colorSoft: "#dcf6f2",
      programHref: "#hanoi-tour",
      priceNote: "цена по составу семьи"
    }
  ],

  departures: [
    {
      id: "ski-2027-01",
      tourId: "ski",
      start: "2027-01-03",
      end: "2027-01-10",
      datesLabel: "3–10 января 2027",
      status: "recruiting",
      spots: null,
      note: "Текущий набор в группу"
    },
    {
      id: "th-2027-01a",
      tourId: "thailand",
      start: "2027-01-07",
      end: "2027-01-12",
      datesLabel: "7–12 января 2027",
      status: "recruiting",
      spots: null,
      note: "Первый выезд — даты как на сайте"
    },
    {
      id: "hn-2027-01",
      tourId: "hanoi",
      start: "2027-01-21",
      end: "2027-01-27",
      datesLabel: "21–27 января 2027",
      status: "prereg",
      spots: null,
      note: "Открытые даты после 20 января"
    },
    {
      id: "th-2027-01b",
      tourId: "thailand",
      start: "2027-01-27",
      end: "2027-02-01",
      datesLabel: "27 января – 1 февраля 2027",
      status: "prereg",
      spots: null,
      note: "Открытые даты с 27 января"
    },
    {
      id: "hn-2027-02",
      tourId: "hanoi",
      start: "2027-02-12",
      end: "2027-02-18",
      datesLabel: "12–18 февраля 2027",
      status: "prereg",
      spots: null,
      note: "Второе окно после праздников Тет"
    },
    {
      id: "hn-flex",
      tourId: "hanoi",
      start: null,
      end: null,
      datesLabel: "Другие даты / под ваш отпуск",
      status: "flexible",
      spots: null,
      note: "Подберём окно под ваши даты и город вылета"
    },
    {
      id: "th-flex",
      tourId: "thailand",
      start: null,
      end: null,
      datesLabel: "Другие даты / под ваш отпуск",
      status: "flexible",
      spots: null,
      note: "Можем пересмотреть даты тура под каникулы"
    }
  ]
};
