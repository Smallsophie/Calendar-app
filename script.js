// Views
const monthView = document.getElementById("monthView");
const dayView = document.getElementById("dayView");
const weekView = document.getElementById("weekView");

// Nav
const backBtn = document.getElementById("backBtn");
const monthBtn = document.getElementById("monthBtn");
const weekBtn = document.getElementById("weekBtn");
const titleMain = document.getElementById("titleMain");
const titleSub = document.getElementById("titleSub");

// Month UI
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const monthLabel = document.getElementById("monthLabel");
const monthGrid = document.getElementById("monthGrid");

// Day UI
const dayDate = document.getElementById("dayDate");
const timeline = document.getElementById("timeline");
const addEventBtn = document.getElementById("addEventBtn");

// Week UI
const weekRange = document.getElementById("weekRange");
const weekGrid = document.getElementById("weekGrid");

// Sheet modal
const sheetBackdrop = document.getElementById("sheetBackdrop");
const closeSheet = document.getElementById("closeSheet");
const eventTitle = document.getElementById("eventTitle");
const eventTime = document.getElementById("eventTime");
const eventColor = document.getElementById("eventColor");
const reminderTime = document.getElementById("reminderTime");
const saveEvent = document.getElementById("saveEvent");

// State
let currentDate = new Date();
let selectedDate = new Date(); // default: today
let currentView = "month"; // month | day | week

// Storage format:
// events[dateKey][hour] = { title, color, reminder, timeString }
let events = JSON.parse(localStorage.getItem("events_ios_like")) || {};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const weekdayShort = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toDateString();
}

function saveEvents() {
  localStorage.setItem("events_ios_like", JSON.stringify(events));
}

function setActivePill() {
  monthBtn.classList.toggle(
    "active",
    currentView === "month" || currentView === "day",
  );
  weekBtn.classList.toggle("active", currentView === "week");
}

function showView(view) {
  currentView = view;
  setActivePill();

  monthView.style.display = view === "month" ? "block" : "none";
  dayView.style.display = view === "day" ? "block" : "none";
  weekView.style.display = view === "week" ? "block" : "none";

  // Back button visible for day/week
  backBtn.style.visibility =
    view === "day" || view === "week" ? "visible" : "hidden";

  // Titles
  titleMain.textContent = "Calendar";
  if (view === "month") {
    titleSub.textContent = "Month";
  } else if (view === "day") {
    titleSub.textContent = selectedDate.toDateString();
  } else {
    titleSub.textContent = "Week";
  }

  if (view === "month") renderMonth();
  if (view === "day") renderDay();
  if (view === "week") renderWeek();
}

function renderMonth() {
  const y = currentDate.getFullYear();
  const m = currentDate.getMonth();

  monthLabel.textContent = `${monthNames[m]} ${y}`;
  monthGrid.innerHTML = "";

  const firstDayIndex = new Date(y, m, 1).getDay(); // 0..6
  const daysInMonth = new Date(y, m + 1, 0).getDate(); // last day number

  // Empty leading cells
  for (let i = 0; i < firstDayIndex; i++) {
    const cell = document.createElement("div");
    cell.className = "day-cell empty";
    monthGrid.appendChild(cell);
  }

  // Days
  const today = new Date();
  for (let d = 1; d <= daysInMonth; d++) {
    const cell = document.CreateElement
      ? document.CreateElement("div")
      : document.createElement("div");
    cell.className = "day-cell";

    const span = document.createElement("span");
    span.textContent = d;
    cell.appendChild(span);

    const thisDate = new Date(y, m, d);

    // Today highlight
    if (
      thisDate.getFullYear() === today.getFullYear() &&
      thisDate.getMonth() === today.getMonth() &&
      thisDate.getDate() === today.getDate()
    ) {
      cell.classList.add("today");
    }

    // Event dot
    const key = dateKey(thisDate);
    if (events[key] && Object.keys(events[key]).length > 0) {
      cell.classList.add("hasEvent");
    }

    cell.addEventListener("click", () => {
      selectedDate = thisDate;
      showView("day");
    });

    monthGrid.appendChild(cell);
  }
}

function hourLabel24(h) {
  return `${String(h).padStart(2, "0")}:00`;
}

function reminderText(mins) {
  const n = Number(mins);
  if (!n) return "";
  if (n === 60) return "Remind: 1h before";
  return `Remind: ${n}m before`;
}

function renderDay() {
  dayDate.textContent = selectedDate.toDateString();
  timeline.innerHTML = "";

  const key = dateKey(selectedDate);
  const dayEvents = events[key] || {};

  for (let h = 0; h < 24; h++) {
    const row = document.createElement("div");
    row.className = "hour-row";
    row.dataset.hour = String(h);

    const label = document.createElement("div");
    label.className = "hour-label";
    label.textContent = hourLabel24(h);

    const body = document.createElement("div");
    body.className = "hour-body";

    if (dayEvents[h]) {
      const ev = dayEvents[h];

      const chip = document.createElement("div");
      chip.className = "event-chip";
      chip.style.background = ev.color || "#a855f7";

      const hasReminder = Number(ev.reminder) > 0;
      if (hasReminder) {
        const bell = document.createElement("span");
        bell.className = "bell";
        bell.textContent = "🔔";
        chip.appendChild(bell);
      }

      const text = document.createElement("span");
      text.textContent = ev.title;
      chip.appendChild(text);

      body.appendChild(chip);

      const meta = document.createElement("div");
      meta.className = "event-meta";
      meta.textContent = `${ev.timeString || hourLabel24(h)}${hasReminder ? " • " + reminderText(ev.reminder) : ""}`;
      body.appendChild(meta);

      // Tap event to edit/delete later
      chip.addEventListener("click", (e) => {
        e.stopPropagation();

        openSheet(h, ev);
      });
    }

    row.appendChild(label);
    row.appendChild(body);

    row.addEventListener("click", () => {
      openSheet(h, null);
    });

    timeline.appendChild(row);
  }

  // Auto-scroll near current hour if viewing today
  const now = new Date();
  if (key === dateKey(now)) {
    const near = now.getHours();
    const el = timeline.querySelector(`.hour-row[data-hour="${near}"]`);
    if (el) el.scrollIntoView({ block: "center" });
  }
}

function weekStart(date) {
  const d = new Date(date);
  const day = d.getDay(); // Sunday start
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

function fmtShort(d) {
  return `${weekdayShort[d.getDay()]} ${d.getDate()}`;
}

function renderWeek() {
  const start = weekStart(selectedDate);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);

  weekRange.textContent = `${monthNames[start.getMonth()]} ${start.getDate()} – ${monthNames[end.getMonth()]} ${end.getDate()}`;
  weekGrid.innerHTML = "";

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = dateKey(d);

    const col = document.createElement("div");
    col.className = "week-col";

    const t = document.createElement("div");
    t.className = "week-col-title";
    t.textContent = fmtShort(d);
    col.appendChild(t);

    const dayEvents = events[key] || {};
    const hours = Object.keys(dayEvents)
      .map(Number)
      .sort((a, b) => a - b);

    // show up to 6 events (compact)
    hours.slice(0, 6).forEach((h) => {
      const ev = dayEvents[h];
      const div = document.createElement("div");
      div.className = "week-event";
      div.style.background = ev.color || "#a855f7";

      const time = document.createElement("span");
      time.className = "t";
      time.textContent = `${String(h).padStart(2, "0")}`;

      const name = document.createElement("span");
      name.textContent = ev.title;

      div.appendChild(time);
      div.appendChild(name);

      div.addEventListener("click", () => {
        selectedDate = d;
        showView("day");
      });

      col.appendChild(div);
    });

    // Tap column to open day
    col.addEventListener("click", () => {
      selectedDate = d;
      showView("day");
    });

    weekGrid.appendChild(col);
  }
}

/* Sheet Modal */
let sheetHour = null;

function openSheet(hour, existing) {
  sheetHour = hour;

  // Prefill
  eventTitle.value = existing?.title || "";
  eventColor.value = existing?.color || "#a855f7";
  reminderTime.value = existing?.reminder ?? "0";

  // Set time input: hour:00
  const hh = String(hour).padStart(2, "0");
  eventTime.value = existing?.timeString ? existing.timeString : `${hh}:00`;

  sheetBackdrop.style.display = "flex";
  sheetBackdrop.setAttribute("aria-hidden", "false");

  setTimeout(() => eventTitle.focus(), 50);
}

function closeSheetModal() {
  sheetBackdrop.style.display = "none";
  sheetBackdrop.setAttribute("aria-hidden", "true");
  sheetHour = null;
}

sheetBackdrop.addEventListener("click", (e) => {
  if (e.target === sheetBackdrop) closeSheetModal();
});
closeSheet.addEventListener("click", closeSheetModal);

saveEvent.addEventListener("click", () => {
  const titleText = eventTitle.value.trim();
  if (!titleText || sheetHour === null) return;

  const key = dateKey(selectedDate);
  if (!events[key]) events[key] = {};

  events[key][sheetHour] = {
    title: titleText,
    color: eventColor.value || "#a855f7",
    reminder: reminderTime.value || "0",
    timeString: eventTime.value || hourLabel24(sheetHour),
  };

  saveEvents();
  closeSheetModal();

  // Refresh
  if (currentView === "day") renderDay();
  if (currentView === "week") renderWeek();
  renderMonth(); // update dots
});

/* Controls */
prevMonth.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  renderMonth();
});
nextMonth.addEventListener("click", () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  renderMonth();
});

addEventBtn.addEventListener("click", () => {
  // Add at nearest hour
  const h = new Date().getHours();
  openSheet(h, null);
});

backBtn.addEventListener("click", () => {
  showView("month");
});

monthBtn.addEventListener("click", () => showView("month"));
weekBtn.addEventListener("click", () => showView("week"));

// Init
showView("month");
