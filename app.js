/* =====================================================================
   HYBRID: fitness, diet and gut health app
   Plain JavaScript, no frameworks. Your data is saved on this phone
   (localStorage). Use Setup > Back up to save a copy to iCloud Drive.
   Recipes, exercises and tips live in data.js.
   ===================================================================== */

/* ---------- small helpers ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const dkey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const fromKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dow = d => (d.getDay() + 6) % 7;                // Monday = 0 ... Sunday = 6
const mondayOf = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -dow(d));
const toMin = t => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + m; };
const fromMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
const t12 = t => { const m = toMin(t), h = Math.floor(m / 60); return (h % 12 || 12) + ":" + pad(m % 60) + (h < 12 ? " am" : " pm"); };
const R = id => RECIPES.find(r => r.id === id);
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const today = () => new Date();

const TYPES = {
  rest:     { label: "Rest",      icon: "○" },
  practice: { label: "Practice",  icon: "◆" },
  home:     { label: "Home game", icon: "★" },
  away:     { label: "Away game", icon: "✈" },
  travel:   { label: "Travel",    icon: "→" }
};
const isGame = type => type === "home" || type === "away";

/* ---------- saved state ---------- */
const STORE_KEY = "hybrid-app-v1";

function defaultState() {
  return {
    version: 1,
    startDate: dkey(today()),
    profile: { age: 21, heightIn: 74, weightLb: 200, fibreStart: 35, fibreGoal: 45 },
    settings: {
      weekTypes: ["practice", "practice", "practice", "practice", "home", "away", "rest"],
      gymDays: [0, 2],
      classDays: [0, 1, 2, 3, 4],
      weekly: [],     // your weekly timetable: { day: 0-6, start, end, name }
      times: {
        wake: "06:45", bed: "23:00", gameBed: "00:30",
        gym: "07:30", classStart: "09:30", classEnd: "14:30",
        practice: "16:30", practiceEnd: "", game: "19:30", depart: "",
        breakfast: "07:30", snack1: "10:30", lunch: "12:30", snack2: "15:00", dinner: "18:30"
      }
    },
    days: {},       // per date: type, gym, classes, t (times), done, whoop, gut, plants
    plans: {},      // per week (Monday date): meal plan
    groc: {},       // per week: checked items and extras
    workouts: JSON.parse(JSON.stringify(DEFAULT_WORKOUTS)),
    logs: {},       // per date: { wo, sets: { exerciseId: [{w, r}] } }
    weights: {},    // per date: body weight in lb
    applied: {},    // schedule updates from data.js already loaded
    ui: { week: 0, progEx: "trapdl", hideChecked: false, planDays: 14, openDay: "" }
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved && saved.version === 1) {
      const base = defaultState();
      return { ...base, ...saved,
        profile: { ...base.profile, ...saved.profile },
        settings: { ...base.settings, ...saved.settings, times: { ...base.settings.times, ...(saved.settings || {}).times } },
        ui: { ...base.ui, ...saved.ui } };
    }
  } catch (e) { /* fall through to defaults */ }
  return defaultState();
}

let S = loadState();
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast("Couldn't save. Storage may be full."); }
}
const day = k => (S.days[k] ||= {});

function setPath(obj, path, value) {
  const parts = path.split(".");
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) o = (o[parts[i]] ||= {});
  o[parts[parts.length - 1]] = value;
}
function getPath(obj, path) { return path.split(".").reduce((o, p) => (o == null ? undefined : o[p]), obj); }

/* ---------- targets ---------- */
// Mifflin-St Jeor estimate x activity for the day type, minus a moderate fat-loss deficit.
const ACTIVITY = { rest: 1.45, practice: 1.7, home: 1.75, away: 1.75, travel: 1.55 };
function targets(type, gym) {
  const p = S.profile;
  const kg = p.weightLb * 0.4536, cm = p.heightIn * 2.54;
  const bmr = 10 * kg + 6.25 * cm - 5 * p.age + 5;
  const kcal = Math.round((bmr * (ACTIVITY[type] || 1.5) + (gym ? 150 : 0) - 450) / 10) * 10;
  const protein = Math.round(p.weightLb * 0.9);
  const fat = Math.round(kcal * 0.25 / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { kcal, p: protein, c: carbs, f: fat, fib: fibreTarget() };
}
function fibreTarget() {
  // Ramps up 4 g a week from the start date so your gut can adjust.
  const weeks = Math.floor((today() - fromKey(S.startDate)) / 6048e5);
  return Math.min(S.profile.fibreGoal, S.profile.fibreStart + Math.max(0, weeks) * 4);
}
const sum = list => list.reduce((t, r) => { if (r) { t.kcal += r.kcal; t.p += r.p; t.c += r.c; t.f += r.f; t.fib += r.fib; } return t; }, { kcal: 0, p: 0, c: 0, f: 0, fib: 0 });

/* ---------- days ---------- */
function dayInfo(d) {
  const k = dkey(d), i = dow(d), st = S.settings, rec = S.days[k] || {};
  const type = rec.type || st.weekTypes[i];
  const gym = rec.gym ?? st.gymDays.includes(i);
  // Classes are off by default on road days.
  const classes = rec.classes ?? (st.classDays.includes(i) && type !== "away" && type !== "travel");
  const t = { ...st.times, ...(isGame(type) ? { bed: st.times.gameBed } : {}), ...(rec.t || {}) };
  return { d, k, i, type, gym, classes, t, rec };
}

function workoutIdFor(d) {
  const info = dayInfo(d);
  if (info.rec.wo) return info.rec.wo;
  if (!info.gym) return null;
  // Alternate Lift A and Lift B through the week.
  const mon = mondayOf(d);
  let n = 0;
  for (let j = 0; j < info.i; j++) if (dayInfo(addDays(mon, j)).gym) n++;
  return n % 2 === 0 ? "A" : "B";
}
const workout = id => S.workouts.find(w => w.id === id);

function recoveryZone(rec) {
  if (rec == null || rec === "") return null;
  rec = Number(rec);
  if (rec >= 67) return { z: "green", label: "Green", tip: "Fully recovered. Push the main lifts and do the finisher." };
  if (rec >= 34) return { z: "yellow", label: "Yellow", tip: "Train, but do one fewer set on each lift and skip the finisher." };
  return { z: "red", label: "Red", tip: "Swap the lift for the mobility flush and 20 min of easy zone 2. Sleep early." };
}

/* ---------- meal plans ---------- */
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function makePlan(mon) {
  const mains = RECIPES.filter(r => r.slot === "main" && r.prep === "sunday").map(r => r.id);
  const prev = S.plans[dkey(addDays(mon, -7))];
  const used = prev ? new Set([...prev.lunch, ...prev.dinner]) : new Set();
  let pick = shuffle(mains.filter(id => !used.has(id)));
  for (const id of shuffle(mains)) if (!pick.includes(id)) pick.push(id);
  const [A, B, C] = pick;
  const weekNo = Math.floor(mon.getTime() / 6048e5);
  const prepBreakfast = weekNo % 2 ? "eggcups" : "oats";
  return {
    // Mon-Thu eat the two Sunday batches, Fri-Sat a third batch (cook it Wednesday night), Sunday is fresh.
    breakfast: [prepBreakfast, prepBreakfast, prepBreakfast, prepBreakfast, "yogbowl", "smoothie", "yogbowl"],
    snack1: ["cottage", "hummus", "applepb", "cottage", "hummus", "trailmix", "applepb"],
    lunch: [A, B, A, B, C, C, "tunawrap"],
    snack2: ["yogberries", "applepb", "yogberries", "trailmix", "yogberries", "cottage", "yogberries"],
    dinner: [B, A, B, A, C, C, "salmon"]
  };
}
function getPlan(mon) {
  const wk = dkey(mon);
  if (!S.plans[wk]) { S.plans[wk] = makePlan(mon); save(); }
  return S.plans[wk];
}
const SLOT_LABEL = { breakfast: "Breakfast", snack1: "Snack", lunch: "Lunch", snack2: "Snack", dinner: "Dinner", pregame: "Pre-game", recovery: "Post-game" };
const SLOT_KIND = { breakfast: "breakfast", snack1: "snack", lunch: "main", snack2: "snack", dinner: "main", pregame: "pregame", recovery: "recovery" };

// The meals for one day, as [slot, recipeId]. Game days add pre-game and post-game food.
function mealsFor(d) {
  const plan = getPlan(mondayOf(d)), i = dow(d), info = dayInfo(d);
  const list = ["breakfast", "snack1", "lunch", "snack2", "dinner"].map(s => [s, plan[s][i]]);
  if (isGame(info.type)) list.push(["pregame", plan.pregame?.[i] || "pregame"], ["recovery", plan.recovery?.[i] || "recovery"]);
  return list;
}

/* ---------- the day's timeline ---------- */
function timeline(d) {
  const info = dayInfo(d), t = info.t, items = [];
  const meals = Object.fromEntries(mealsFor(d));
  const add = (time, id, title, sub, kind, recipe) => items.push({ time, id, title, sub, kind, recipe });
  const mealLine = id => { const r = R(id); return r ? `${r.kcal} kcal · ${r.p}P ${r.c}C ${r.f}F · ${r.fib} g fibre` : ""; };
  // Class and weekly timetable blocks
  const busy = [];
  if (info.classes) {
    const weekly = (S.settings.weekly || []).filter(w => Number(w.day) === info.i).sort((a, b) => toMin(a.start) - toMin(b.start));
    if (weekly.length) weekly.forEach((w, n) => {
      add(w.start, "wk" + n, w.name || "Class", w.end ? "Until " + t12(w.end) : "", "work");
      if (w.end) busy.push([toMin(w.start), toMin(w.end)]);
    });
    else {
      add(t.classStart, "class", "Classes", "Until " + t12(t.classEnd) + ". Pack your snack and water", "work");
      busy.push([toMin(t.classStart), toMin(t.classEnd)]);
    }
  }
  const clash = time => busy.some(([a, b]) => toMin(time) >= a && toMin(time) < b);
  const meal = (time, slot, prefix) => {
    const r = R(meals[slot]);
    if (r) add(time, slot, (prefix || SLOT_LABEL[slot]) + ": " + r.name, (clash(time) ? "Busy then: eat before or pack it. " : "") + mealLine(r.id), "meal", r.id);
  };
  // Your own events for this date
  (info.rec.events || []).forEach((ev, n) => {
    add(ev.time, "ev" + n, ev.label, [ev.end ? "Until " + t12(ev.end) : "", ev.note || ""].filter(Boolean).join(". "), "plan");
    if (ev.end) busy.push([toMin(ev.time), toMin(ev.end)]);
  });

  add(t.wake, "wake", "Wake up", "Big glass of water, daylight, then log Whoop and gut check-in", "life");

  let breakfastTime = t.breakfast;
  if (info.gym) {
    const wo = workout(workoutIdFor(d));
    const lift = toMin(t.gym);
    if (lift <= toMin(t.breakfast) + 30) {   // lifting around breakfast time: small snack before, breakfast after
      add(fromMin(Math.max(lift - 30, toMin(t.wake) + 5)), "prelift", "Pre-lift: banana + water", "Light carbs so you have gas in the tank", "meal");
      breakfastTime = fromMin(lift + 60);
    }
    add(t.gym, "gym", wo ? wo.name : "Gym", wo ? `${wo.items.length} exercises · 30-45 min · log it in Train` : "", "train");
  }
  meal(breakfastTime, "breakfast");
  meal(t.snack1, "snack1");
  meal(t.lunch, "lunch");
  add(fromMin(toMin(t.lunch) + 30), "walk", "10-minute walk", "Helps digestion and bloating", "move");

  let dinnerTime = t.dinner, kitchen = true;
  if (info.type === "practice") {
    meal(t.snack2, "snack2");
    add(t.practice, "practice", "Practice", (t.practiceEnd ? "Until " + t12(t.practiceEnd) + ". " : "") + "Bring a water bottle with electrolytes", "train");
    const after = t.practiceEnd ? toMin(t.practiceEnd) + 60 : toMin(t.practice) + 120;
    if (after > toMin(dinnerTime)) dinnerTime = fromMin(after);
    add(fromMin(after - 15), "mobility", "Mobility flush (10 min)", "Hips, groin and back after skating", "move");
  } else if (isGame(info.type)) {
    const g = toMin(t.game);
    if (info.type === "away" && t.depart) {
      add(fromMin(toMin(t.depart) - 60), "pack", "Pack for the bus", "Pre-game snack, post-game wrap, chocolate milk, water", "life");
      add(t.depart, "depart", "Bus leaves", "Bring water and your pre-game snack", "life");
    } else if (info.type === "away") add(fromMin(g - 300), "pack", "Pack for the bus", "Pre-game snack, post-game wrap, chocolate milk, water", "life");
    meal(fromMin(g - 210), "dinner", "Pre-game meal");
    meal(fromMin(g - 75), "pregame");
    add(t.game, "game", "Game", "Sip water between periods", "train");
    meal(fromMin(g + 150), "recovery");
    add(fromMin(g + 170), "mobility", "Mobility flush (10 min)", "Then a shower and bed", "move");
    kitchen = false;
  } else {
    meal(t.snack2, "snack2");
    if (info.type === "travel") {
      add(t.depart ? fromMin(toMin(t.depart) - 60) : t.snack2, "pack", "Travel day: pack food", "Tuna wraps, trail mix and a full water bottle", "life");
      if (t.depart) add(t.depart, "depart", "Leave", "", "life");
    }
    else add(fromMin(toMin(t.snack2) + 60), "zone2", "Optional: 30 min zone 2", "Easy bike or incline walk builds your engine", "move");
  }
  if (!isGame(info.type)) meal(dinnerTime, "dinner");
  if (kitchen && toMin(t.bed) - 180 > toMin(dinnerTime)) add(fromMin(toMin(t.bed) - 180), "kitchen", "Kitchen closed", "Food done 3 hours before bed helps reflux and sleep", "life");
  add(fromMin(toMin(t.bed) - 45), "wind", "Wind down", "Screens down, stretch or read", "life");
  add(t.bed, "bed", "Lights out", "", "life");

  const w = toMin(t.wake);
  items.sort((a, b) => ((toMin(a.time) - w + 1440) % 1440) - ((toMin(b.time) - w + 1440) % 1440));
  return items;
}

function eatenToday(d) {
  const rec = S.days[dkey(d)] || {};
  return timeline(d).filter(it => it.recipe && rec.done?.[it.id]).map(it => R(it.recipe));
}

/* ---------- rendering ---------- */
let view = "today";
const viewEl = $("#view");

function bar(value, goal, cls = "") {
  const pct = goal ? Math.min(100, Math.round(value / goal * 100)) : 0;
  return `<div class="bar ${cls}"><span style="width:${pct}%"></span></div>`;
}
function macroGrid(have, goal) {
  const rows = [["Calories", "kcal", ""], ["Protein", "p", "g"], ["Carbs", "c", "g"], ["Fat", "f", "g"], ["Fibre", "fib", "g"]];
  return `<div class="macros">${rows.map(([lab, k, u]) => `
    <div class="macro"><div class="mrow"><span>${lab}</span><b>${Math.round(have[k])}<small>/${goal[k]}${u}</small></b></div>${bar(have[k], goal[k], k)}</div>`).join("")}</div>`;
}

function render() {
  document.querySelectorAll(".tabs a").forEach(a => a.classList.toggle("on", a.dataset.view === view));
  const fn = { today: renderToday, plan: renderPlan, meals: renderMeals, groceries: renderGroceries, train: renderTrain, gut: renderGut, setup: renderSetup }[view] || renderToday;
  viewEl.innerHTML = fn();
}

/* ----- TODAY ----- */
function renderToday() {
  const d = today(), info = dayInfo(d), k = info.k, rec = info.rec;
  const items = timeline(d), done = rec.done || {};
  const goal = targets(info.type, info.gym), have = sum(eatenToday(d));
  const zone = recoveryZone(rec.whoop?.rec);
  const nDone = items.filter(it => done[it.id]).length;
  const timeField = (key, label) => `<label>${label}<input type="time" data-bind="days.${k}.t.${key}" value="${esc(info.t[key])}"></label>`;

  return `
  <header class="head">
    <div><h1>${DAYS_LONG[info.i]}</h1><p class="sub">${d.toLocaleDateString(undefined, { month: "long", day: "numeric" })} · ${nDone} of ${items.length} done</p></div>
    ${zone ? `<span class="pill ${zone.z}">${zone.label} ${esc(rec.whoop.rec)}%</span>` : ""}
  </header>

  <div class="chips">${Object.entries(TYPES).map(([id, ty]) =>
    `<button class="chip ${info.type === id ? "on" : ""}" data-act="settype" data-key="${k}" data-type="${id}">${ty.icon} ${ty.label}</button>`).join("")}
    <button class="chip ${info.gym ? "on" : ""}" data-act="toggleday" data-key="${k}" data-field="gym">Gym</button>
    <button class="chip ${info.classes ? "on" : ""}" data-act="toggleday" data-key="${k}" data-field="classes">Classes</button>
  </div>

  <details class="card">
    <summary>Adjust today's times</summary>
    <div class="grid2">
      ${timeField("wake", "Wake")}${timeField("bed", "Bed")}
      ${info.gym ? timeField("gym", "Gym") : ""}
      ${info.classes ? timeField("classStart", "Classes start") + timeField("classEnd", "Classes end") : ""}
      ${info.type === "practice" ? timeField("practice", "Practice") + timeField("practiceEnd", "Practice ends") : ""}
      ${isGame(info.type) ? timeField("game", "Puck drop") : ""}
      ${info.type === "away" || info.type === "travel" ? timeField("depart", "Bus or flight leaves") : ""}
    </div>
  </details>

  <ol class="timeline">${items.map(it => `
    <li class="${it.kind} ${done[it.id] ? "done" : ""}">
      <span class="time">${t12(it.time)}</span>
      <div class="what"><b>${esc(it.title)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</div>
      <button class="tick" data-act="tick" data-key="${k}" data-id="${it.id}" aria-label="Mark done">${done[it.id] ? "✓" : ""}</button>
    </li>`).join("")}
  </ol>

  <section class="card">
    <h2>Eaten so far</h2>
    <p class="sub">Tick meals above to count them. ${TYPES[info.type].label} day target.</p>
    ${macroGrid(have, goal)}
  </section>

  <section class="card">
    <h2>Whoop check-in</h2>
    <div class="grid3">
      <label>Recovery %<input type="number" inputmode="numeric" min="0" max="100" data-bind="days.${k}.whoop.rec" value="${esc(rec.whoop?.rec ?? "")}"></label>
      <label>Sleep (h)<input type="number" inputmode="decimal" step="0.1" data-bind="days.${k}.whoop.sleep" value="${esc(rec.whoop?.sleep ?? "")}"></label>
      <label>Yesterday's strain<input type="number" inputmode="decimal" step="0.1" data-bind="days.${k}.whoop.strain" value="${esc(rec.whoop?.strain ?? "")}"></label>
    </div>
    ${zone ? `<p class="note ${zone.z}">${zone.tip}</p>` : `<p class="sub">Enter your recovery to get today's training advice.</p>`}
  </section>

  <form class="addrow event" data-form="event" data-key="${k}"><input type="time" name="time" required aria-label="Time"><input name="label" placeholder="Add to today (meeting, exam...)" autocomplete="off"><button class="btn">Add</button></form>

  <p class="foot"><a href="#gut">Log gut check-in →</a> · <a href="#plan">Plan ahead →</a> · <a href="#setup">Setup</a></p>`;
}

/* ----- PLAN ----- */
function renderPlan() {
  const start = today(), st = S.settings;
  const rows = Array.from({ length: S.ui.planDays }, (_, n) => {
    const d = addDays(start, n), info = dayInfo(d), k = info.k, t = info.t;
    const evs = info.rec.events || [];
    const key = isGame(info.type) ? "Puck drop " + t12(t.game) : info.type === "practice" ? "Practice " + t12(t.practice) : "";
    const changed = info.rec.type || info.rec.t || evs.length || info.rec.gym != null || info.rec.classes != null;
    const tf = (f, label) => `<label>${label}<input type="time" data-bind="days.${k}.t.${f}" value="${esc(t[f])}"></label>`;
    return `
    <details class="card pday ${n === 0 ? "now" : ""}" data-day="${k}" ${S.ui.openDay === k ? "open" : ""}>
      <summary><span class="pdate"><b>${n === 0 ? "Today" : DAYS[info.i]}</b> ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
        <span class="ptype ${info.type}">${TYPES[info.type].icon} ${TYPES[info.type].label}</span>
        <small>${[key, info.gym ? "Gym" : "", info.classes ? "Classes" : "", evs.length ? evs.length + " event" + (evs.length > 1 ? "s" : "") : "", changed ? "edited" : ""].filter(Boolean).join(" · ")}</small></summary>
      <div class="chips wrap">${Object.entries(TYPES).map(([id, ty]) =>
        `<button class="chip ${info.type === id ? "on" : ""}" data-act="settype" data-key="${k}" data-type="${id}">${ty.icon} ${ty.label}</button>`).join("")}
        <button class="chip ${info.gym ? "on" : ""}" data-act="toggleday" data-key="${k}" data-field="gym">Gym</button>
        <button class="chip ${info.classes ? "on" : ""}" data-act="toggleday" data-key="${k}" data-field="classes">Classes</button></div>
      <div class="grid2">${tf("wake", "Wake")}${tf("bed", "Bed")}
        ${info.gym ? tf("gym", "Gym") : ""}
        ${info.type === "practice" ? tf("practice", "Practice") + tf("practiceEnd", "Practice ends") : ""}
        ${isGame(info.type) ? tf("game", "Puck drop") : ""}
        ${info.type === "away" || info.type === "travel" ? tf("depart", "Bus or flight leaves") : ""}</div>
      ${evs.length ? `<ul class="evlist">${evs.map((ev, i) => `<li><span>${t12(ev.time)}${ev.end ? "–" + t12(ev.end) : ""}</span> ${esc(ev.label)} <button class="link" data-act="delevent" data-key="${k}" data-i="${i}">Remove</button></li>`).join("")}</ul>` : ""}
      <form class="addrow event" data-form="event" data-key="${k}"><input type="time" name="time" required aria-label="Time"><input name="label" placeholder="Add event (exam, team meeting...)" autocomplete="off"><button class="btn">Add</button></form>
      <details class="preview"><summary>Preview this day</summary><ol class="mini">${timeline(d).map(it => `<li><span>${t12(it.time)}</span>${esc(it.title)}</li>`).join("")}</ol></details>
      ${changed ? `<button class="link" data-act="resetday" data-key="${k}">Reset this day to your normal week</button>` : ""}
    </details>`;
  }).join("");

  const weekly = st.weekly.map((w, i) => ({ ...w, i })).sort((a, b) => a.day - b.day || toMin(a.start) - toMin(b.start));
  return `
  <header class="head"><div><h1>Plan</h1><p class="sub">Games, road trips, classes and anything else</p></div><a class="link" href="#setup">⚙ Setup</a></header>

  <section class="card">
    <h2>Add a road trip</h2>
    <p class="sub">Marks each day as an away game or travel day and turns classes off. Then open each day below to set puck drop.</p>
    <form data-form="trip" class="trip">
      <label>Leave<input type="date" name="from" required></label>
      <label>Back<input type="date" name="to"></label>
      <label>Bus leaves<input type="time" name="depart"></label>
      <button class="btn">Add trip</button>
    </form>
  </section>

  ${rows}
  <div class="actions"><button class="btn ghost" data-act="moredays">${S.ui.planDays > 14 ? "Show 2 weeks" : "Show 6 weeks"}</button></div>

  <section class="card">
    <h2>Weekly timetable</h2>
    <p class="sub">Your classes and other weekly things. They show on days with Classes on, and meals that land in a class are marked "pack it".</p>
    ${weekly.map(w => `
      <div class="ttrow">
        <select data-bind="settings.weekly.${w.i}.day" data-num aria-label="Day">${DAYS.map((n, di) => `<option value="${di}" ${Number(w.day) === di ? "selected" : ""}>${n}</option>`).join("")}</select>
        <input data-bind="settings.weekly.${w.i}.name" value="${esc(w.name)}" aria-label="Name">
        <input type="time" data-bind="settings.weekly.${w.i}.start" value="${esc(w.start)}" aria-label="Start">
        <input type="time" data-bind="settings.weekly.${w.i}.end" value="${esc(w.end)}" aria-label="End">
        <button class="link" data-act="delweekly" data-i="${w.i}" aria-label="Remove">✕</button>
      </div>`).join("") || `<p class="sub">Nothing yet. Until you add classes, the app uses one block from Setup (${t12(st.times.classStart)} to ${t12(st.times.classEnd)}).</p>`}
    <button class="btn ghost" data-act="addweekly">Add class or weekly item</button>
  </section>`;
}

/* ----- MEALS ----- */
function weekMonday() { return addDays(mondayOf(today()), 7 * (S.ui.week || 0)); }
function weekSwitch() {
  return `<div class="seg">
    <button class="${!S.ui.week ? "on" : ""}" data-act="week" data-w="0">This week</button>
    <button class="${S.ui.week ? "on" : ""}" data-act="week" data-w="1">Next week</button></div>`;
}

function renderMeals() {
  const mon = weekMonday(), plan = getPlan(mon);
  const plants = new Set(), batch = {};
  let fibre = 0, fermentedDays = 0;
  const dayCards = DAYS.map((name, i) => {
    const d = addDays(mon, i), info = dayInfo(d), meals = mealsFor(d);
    const recs = meals.map(([, id]) => R(id));
    const tot = sum(recs), goal = targets(info.type, info.gym);
    recs.forEach(r => { if (r) { r.plants.forEach(p => plants.add(p)); if (r.prep === "sunday") batch[r.id] = (batch[r.id] || 0) + 1; } });
    fibre += tot.fib;
    if (recs.some(r => r && r.tags.includes("fermented"))) fermentedDays++;
    return `
    <section class="card day">
      <div class="dayhead"><h3>${name} <small>${d.getDate()}</small></h3>
        <select data-act-change="settype" data-key="${info.k}">${Object.entries(TYPES).map(([id, ty]) =>
          `<option value="${id}" ${id === info.type ? "selected" : ""}>${ty.label}</option>`).join("")}</select></div>
      ${meals.map(([slot, id]) => `
        <div class="mealrow"><span class="slot">${SLOT_LABEL[slot]}</span>
          <select data-act-change="swapmeal" data-wk="${dkey(mon)}" data-slot="${slot}" data-i="${i}">
            ${RECIPES.filter(r => r.slot === SLOT_KIND[slot]).map(r => `<option value="${r.id}" ${r.id === id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}
          </select></div>`).join("")}
      <p class="daytot ${Math.abs(tot.kcal - goal.kcal) > 300 ? "off" : ""}">${tot.kcal} / ${goal.kcal} kcal · ${tot.p}/${goal.p} g protein · ${tot.fib} g fibre</p>
    </section>`;
  });

  const prep = Object.keys(batch).map(id => { const r = R(id); return { r, n: Math.ceil(batch[id] / r.serves) }; });

  return `
  <header class="head"><div><h1>Meal plan</h1><p class="sub">Week of ${mon.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</p></div>${weekSwitch()}</header>

  <div class="stats">
    <div><b>${plants.size}</b><small>plants planned (goal 30)</small></div>
    <div><b>${Math.round(fibre / 7)} g</b><small>fibre a day (target ${fibreTarget()})</small></div>
    <div><b>${fermentedDays}/7</b><small>days with live yogurt</small></div>
  </div>

  ${fibre / 7 > fibreTarget() + 8 ? `<p class="note yellow">This plan has more fibre than this week's target. If you're bloated, swap a bean-heavy meal or snack for a lighter one for now, and drink more water. Your gut adapts over a few weeks.</p>` : ""}

  <section class="card prep">
    <h2>Sunday prep</h2>
    <p class="sub">Start the slow cooker first, then do breakfasts and chop snack veg while it runs. Cook the Fri-Sat batch on Wednesday night (or freeze it on Sunday).</p>
    ${prep.map(({ r, n }) => `<details><summary><b>${esc(r.name)}</b> <small>${n} batch${n > 1 ? "es" : ""} · ${r.serves} portions each</small></summary><p>${esc(r.how)}</p></details>`).join("")}
  </section>

  ${dayCards.join("")}

  <div class="actions"><button class="btn ghost" data-act="newplan">Make a new plan for this week</button></div>

  <section class="card">
    <h2>Recipe book</h2>
    ${RECIPES.map(r => `<details><summary><b>${esc(r.name)}</b> <small>${r.kcal} kcal · ${r.p}P · ${r.fib} g fibre${r.tags.includes("fermented") ? " · live cultures" : ""}</small></summary>
      <p class="sub">Makes ${r.serves} portion${r.serves > 1 ? "s" : ""}. Plants: ${r.plants.map(esc).join(", ")}.</p>
      <ul>${r.ing.map(([n, q, u]) => `<li>${esc(q)} ${esc(u)} ${esc(n)}</li>`).join("")}</ul><p>${esc(r.how)}</p></details>`).join("")}
  </section>`;
}

/* ----- GROCERIES ----- */
const LOOSE_UNITS = ["tbsp", "scoops", "slices", "cloves", "stalks"];
function groceryItems(mon) {
  const uses = {};
  for (let i = 0; i < 7; i++) for (const [, id] of mealsFor(addDays(mon, i))) uses[id] = (uses[id] || 0) + 1;
  const items = {};
  for (const id in uses) {
    const r = R(id); if (!r) continue;
    const batches = r.serves > 1 ? Math.ceil(uses[id] / r.serves) : uses[id];
    for (const [n, q, u, a] of r.ing) {
      const key = n + "|" + u;
      items[key] ||= { key, n, u, a, q: 0 };
      items[key].q += q * batches;
    }
  }
  return Object.values(items).sort((x, y) => x.a - y.a || x.n.localeCompare(y.n));
}
function qtyText(it) {
  if (it.u === "g") return it.q >= 1000 ? (it.q / 1000).toFixed(1) + " kg" : Math.round(it.q) + " g";
  if (it.u === "ml") return it.q >= 1000 ? (it.q / 1000).toFixed(1) + " L" : Math.round(it.q) + " ml";
  if (LOOSE_UNITS.includes(it.u)) return "about " + Math.round(it.q * 10) / 10 + " " + it.u;
  if (["jar", "packet"].includes(it.u)) return "1 " + it.u;
  return Math.ceil(it.q) + (it.u ? " " + it.u : "");
}
const storeLink = name => STORE_SEARCH_URL + encodeURIComponent(name.replace(/\(.*?\)/g, "").trim());

function renderGroceries() {
  const mon = weekMonday(), wk = dkey(mon), g = (S.groc[wk] ||= { checked: {}, extra: [] });
  const items = groceryItems(mon);
  const extra = g.extra.map((n, i) => ({ key: "x" + i + "|" + n, n, u: "", a: -1, q: 1, extraIndex: i }));
  const all = [...extra, ...items];
  const left = all.filter(it => !g.checked[it.key]).length;
  const groups = [["Added by you", extra], ...AISLES.map((name, a) => [name, items.filter(it => it.a === a)])];

  return `
  <header class="head"><div><h1>Groceries</h1><p class="sub">${left} of ${all.length} left · from the meal plan</p></div>${weekSwitch()}</header>
  <p class="note">Order on Superstore Saturday for Sunday pickup, so prep day starts with everything. Tap "Find" to search an item on their site.</p>

  <form class="addrow" data-form="extra"><input name="item" placeholder="Add an item (shampoo, Gatorade...)" autocomplete="off"><button class="btn">Add</button></form>

  ${groups.filter(([, list]) => list.length).map(([name, list]) => `
    <section class="card aisle"><h3>${esc(name)}</h3>
      ${list.filter(it => !(S.ui.hideChecked && g.checked[it.key])).map(it => `
        <div class="gitem ${g.checked[it.key] ? "got" : ""}">
          <button class="tick" data-act="gcheck" data-wk="${wk}" data-k="${esc(it.key)}">${g.checked[it.key] ? "✓" : ""}</button>
          <span class="gname">${esc(it.n)}<small>${it.extraIndex == null ? qtyText(it) : ""}</small></span>
          ${it.extraIndex != null ? `<button class="link" data-act="gdel" data-wk="${wk}" data-i="${it.extraIndex}">Remove</button>` : ""}
          <a class="link" href="${storeLink(it.n)}" target="_blank" rel="noopener">Find</a>
        </div>`).join("")}
    </section>`).join("")}

  <div class="actions">
    <button class="btn" data-act="gcopy">Copy list</button>
    <button class="btn ghost" data-act="ghide">${S.ui.hideChecked ? "Show" : "Hide"} ticked</button>
    <button class="btn ghost" data-act="greset" data-wk="${wk}">Untick all</button>
  </div>`;
}

/* ----- TRAIN ----- */
function lastSets(exId, beforeKey) {
  const keys = Object.keys(S.logs).filter(k => k < beforeKey).sort().reverse();
  for (const k of keys) {
    const sets = S.logs[k].sets?.[exId];
    if (sets && sets.some(s => s.w || s.r)) return { k, sets };
  }
  return null;
}
function topSet(sets) {
  let best = null;
  for (const s of sets) if (s.w !== "" && s.w != null && (!best || Number(s.w) > Number(best.w))) best = s;
  return best;
}

function renderTrain() {
  const d = today(), k = dkey(d), info = dayInfo(d);
  const woId = (S.logs[k]?.wo) || workoutIdFor(d);
  const wo = woId ? workout(woId) : null;
  const zone = recoveryZone(info.rec.whoop?.rec);
  const log = S.logs[k] || { sets: {} };

  const session = wo ? `
    <section class="card session">
      <div class="dayhead"><h2>${esc(wo.name)}</h2>
        <select data-act-change="pickwo" data-key="${k}">${S.workouts.map(w => `<option value="${w.id}" ${w.id === wo.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}</select></div>
      ${zone ? `<p class="note ${zone.z}">${zone.label} recovery. ${zone.tip}</p>` : `<p class="sub">Add your Whoop recovery on Today for intensity advice.</p>`}
      ${wo.items.map((it, n) => {
        const ex = EXERCISES[it.ex] || { name: it.ex, cue: "" };
        if (it.finisher && zone && zone.z !== "green") return "";
        const prev = lastSets(it.ex, k);
        const sets = log.sets?.[it.ex] || [];
        return `<div class="ex">
          <div class="exhead"><b>${esc(ex.name)}</b><span>${it.sets} × ${esc(it.reps)}${it.finisher ? " · finisher" : ""}</span></div>
          <small>${esc(ex.cue)}${prev ? ` · Last time: ${prev.sets.filter(s => s.w || s.r).map(s => esc((s.w || "BW") + "×" + (s.r || "?"))).join(", ")}` : ""}</small>
          <div class="sets">${Array.from({ length: it.sets }, (_, s) => `
            <div class="set"><span>${s + 1}</span>
              <input type="number" inputmode="decimal" placeholder="lb" data-set="${k}|${wo.id}|${it.ex}|${s}|w" value="${esc(sets[s]?.w ?? "")}">
              <input type="number" inputmode="numeric" placeholder="reps" data-set="${k}|${wo.id}|${it.ex}|${s}|r" value="${esc(sets[s]?.r ?? "")}">
            </div>`).join("")}</div>
        </div>`;
      }).join("")}
    </section>` : `
    <section class="card"><h2>No lift today</h2><p class="sub">${info.type === "rest" ? "Rest day. An easy 30 min zone 2 and the mobility flush keep your engine and hips happy." : "Hockey is your training today. Do the mobility flush after."}</p>
      <button class="btn ghost" data-act="startwo" data-key="${k}">Log a session anyway</button></section>`;

  // Week overview
  const mon = mondayOf(d);
  const week = DAYS.map((n, i) => {
    const di = dayInfo(addDays(mon, i)), w = workoutIdFor(addDays(mon, i));
    return `<div class="wkday ${i === info.i ? "now" : ""}"><b>${n}</b><span>${TYPES[di.type].icon}</span><small>${w ? esc(workout(w)?.name.split(":")[0] || w) : ""}</small></div>`;
  }).join("");

  // Progress for one exercise
  const ex = S.ui.progEx;
  const hist = Object.keys(S.logs).sort().reverse().map(dk => ({ dk, s: S.logs[dk].sets?.[ex] })).filter(h => h.s && topSet(h.s)).slice(0, 8);

  // Body weight
  const wKeys = Object.keys(S.weights).sort();
  const lastW = wKeys.length ? S.weights[wKeys[wKeys.length - 1]] : null;
  const firstW = wKeys.length ? S.weights[wKeys[0]] : null;

  return `
  <header class="head"><div><h1>Train</h1><p class="sub">Hybrid: strength, power, engine and mobility</p></div></header>
  <div class="week">${week}</div>
  ${session}

  <section class="card">
    <h2>Progress</h2>
    <select data-bind="ui.progEx">${Object.entries(EXERCISES).filter(([, e]) => !["mobility", "cardio"].includes(e.group)).map(([id, e]) => `<option value="${id}" ${id === ex ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>
    ${hist.length ? `<table class="tbl"><thead><tr><th>Date</th><th>Best set</th></tr></thead><tbody>${hist.map(h => { const b = topSet(h.s); return `<tr><td>${fromKey(h.dk).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</td><td class="num">${esc(b.w)} lb × ${esc(b.r || "?")}</td></tr>`; }).join("")}</tbody></table>` : `<p class="sub">Log a session to see progress here.</p>`}
  </section>

  <section class="card">
    <h2>Body weight</h2>
    <form class="addrow" data-form="weight"><input name="lb" type="number" inputmode="decimal" step="0.1" placeholder="Today's weight (lb)"><button class="btn">Save</button></form>
    ${lastW ? `<p class="sub">Latest ${lastW} lb · ${(lastW - firstW >= 0 ? "+" : "") + (lastW - firstW).toFixed(1)} lb since ${fromKey(wKeys[0]).toLocaleDateString(undefined, { month: "short", day: "numeric" })}. Weigh in the morning, aim for about 0.5-1 lb a week down.</p>` : `<p class="sub">Weigh in 2-3 mornings a week, after the bathroom.</p>`}
  </section>

  <section class="card">
    <h2>Edit workouts</h2>
    ${S.workouts.map((w, wi) => `
      <details><summary><b>${esc(w.name)}</b></summary>
        <label>Name<input data-bind="workouts.${wi}.name" value="${esc(w.name)}"></label>
        ${w.items.map((it, ii) => `
          <div class="editrow">
            <select data-bind="workouts.${wi}.items.${ii}.ex">${Object.entries(EXERCISES).map(([id, e]) => `<option value="${id}" ${id === it.ex ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>
            <input type="number" inputmode="numeric" data-bind="workouts.${wi}.items.${ii}.sets" data-num value="${it.sets}" aria-label="Sets">
            <input data-bind="workouts.${wi}.items.${ii}.reps" value="${esc(it.reps)}" aria-label="Reps">
            <button class="link" data-act="delex" data-wi="${wi}" data-ii="${ii}">✕</button>
          </div>`).join("")}
        <button class="btn ghost" data-act="addex" data-wi="${wi}">Add exercise</button>
      </details>`).join("")}
    <button class="btn ghost" data-act="resetwo">Reset workouts to default</button>
  </section>`;
}

/* ----- GUT ----- */
const BRISTOL = ["Hard lumps", "Lumpy log", "Cracked log", "Smooth log", "Soft blobs", "Mushy", "Watery"];
const LEVELS = ["None", "Mild", "Medium", "Bad"];

function renderGut() {
  const d = today(), k = dkey(d), rec = S.days[k] || {}, gut = rec.gut || {};
  const scale = (field, label) => `
    <div class="scale"><span>${label}</span><div class="seg small">${LEVELS.map((l, v) =>
      `<button class="${gut[field] === v ? "on" : ""}" data-act="gut" data-key="${k}" data-f="${field}" data-v="${v}">${l}</button>`).join("")}</div></div>`;

  // Plants eaten this week (from ticked meals) plus extras typed in
  const mon = mondayOf(d), eaten = new Set();
  for (let i = 0; i <= dow(d); i++) {
    const dd = addDays(mon, i), r = S.days[dkey(dd)] || {};
    eatenToday(dd).forEach(x => x && x.plants.forEach(p => eaten.add(p)));
    (r.plants || []).forEach(p => eaten.add(p));
  }
  const fib = sum(eatenToday(d)).fib, fibGoal = fibreTarget();

  // History and patterns
  const keys = Object.keys(S.days).filter(x => S.days[x].gut && x <= k).sort().reverse();
  const score = g => (g.bloat || 0) + (g.gas || 0) + (g.reflux || 0);
  const compare = (name, test, metric = score) => {
    const a = [], b = [];
    keys.forEach(x => { const r = test(x); if (r === true) a.push(metric(S.days[x].gut)); else if (r === false) b.push(metric(S.days[x].gut)); });
    if (a.length < 2 || b.length < 2) return "";
    const av = arr => arr.reduce((s, v) => s + v, 0) / arr.length;
    const diff = av(a) - av(b);
    if (Math.abs(diff) < 0.5) return `<li>${name}: no clear difference yet.</li>`;
    return `<li>${name}: symptoms <b>${diff > 0 ? "worse" : "better"}</b> (${av(a).toFixed(1)} vs ${av(b).toFixed(1)}).</li>`;
  };
  const sleepOf = x => { const s = S.days[x].whoop?.sleep; return s === "" || s == null ? null : Number(s) < 7; };
  const insights = [
    compare("Under 7 h sleep vs 7+ h", sleepOf),
    compare("Red recovery vs green or yellow", x => { const r = S.days[x].whoop?.rec; return r === "" || r == null ? null : Number(r) < 34; }),
    compare("Game days vs other days", x => isGame(dayInfo(fromKey(x)).type)),
    compare("Reflux after eating late vs not", x => S.days[x].gut.late == null ? null : !!S.days[x].gut.late, g => g.reflux || 0)
  ].join("");

  return `
  <header class="head"><div><h1>Gut</h1><p class="sub">Daily check-in · patterns · habits</p></div></header>

  <section class="card">
    <h2>Today's check-in</h2>
    ${scale("bloat", "Bloating")}${scale("gas", "Gas")}${scale("reflux", "Reflux")}
    <div class="scale"><span>Stool (Bristol)</span><div class="bristol">${BRISTOL.map((l, v) =>
      `<button class="${gut.bristol === v + 1 ? "on" : ""} ${v === 2 || v === 3 ? "ideal" : ""}" data-act="gut" data-key="${k}" data-f="bristol" data-v="${v + 1}"><b>${v + 1}</b><small>${l}</small></button>`).join("")}</div>
      <small class="sub">3-4 is the goal. Skip if no bowel movement today.</small></div>
    <div class="scale"><span>Water</span><div class="water">
      <button class="btn ghost" data-act="water" data-key="${k}" data-v="-1">−</button><b>${gut.water || 0} glasses</b>
      <button class="btn ghost" data-act="water" data-key="${k}" data-v="1">+</button></div></div>
    <div class="scale"><span>Ate within 2 h of bed last night</span><div class="seg small">
      <button class="${gut.late === true ? "on" : ""}" data-act="gut" data-key="${k}" data-f="late" data-v="true">Yes</button>
      <button class="${gut.late === false ? "on" : ""}" data-act="gut" data-key="${k}" data-f="late" data-v="false">No</button></div></div>
    <label>Notes (foods, stress, coffee, alcohol...)<textarea data-bind="days.${k}.gut.note" rows="2">${esc(gut.note || "")}</textarea></label>
  </section>

  <section class="card">
    <h2>Plants this week: ${eaten.size} of 30</h2>
    ${bar(eaten.size, 30, "fib")}
    <p class="chipsline">${[...eaten].sort().map(p => `<span class="tag">${esc(p)}</span>`).join("") || `<span class="sub">Tick meals on Today to count plants.</span>`}</p>
    <form class="addrow" data-form="plant"><input name="plant" placeholder="Ate another plant? (e.g. basil)" autocomplete="off"><button class="btn">Add</button></form>
    <p class="sub">Fibre today: ${fib} of ${fibGoal} g. Target rises 4 g a week up to ${S.profile.fibreGoal} g so your gut can adjust.</p>
  </section>

  <section class="card">
    <h2>Patterns</h2>
    ${insights ? `<ul>${insights}</ul><p class="sub">Based on ${keys.length} logged days. Patterns, not proof.</p>` : `<p class="sub">Log about a week of check-ins (plus Whoop sleep) and this will compare your symptoms against sleep, recovery, game days and late eating.</p>`}
  </section>

  <section class="card">
    <h2>Last 14 days</h2>
    <div class="scroll"><table class="tbl"><thead><tr><th>Day</th><th>Bloat</th><th>Gas</th><th>Reflux</th><th>Stool</th><th>Water</th><th>Sleep</th></tr></thead><tbody>
    ${keys.slice(0, 14).map(x => { const g = S.days[x].gut, w = S.days[x].whoop || {}; return `<tr><td>${fromKey(x).toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}</td><td class="num">${g.bloat ?? "–"}</td><td class="num">${g.gas ?? "–"}</td><td class="num">${g.reflux ?? "–"}</td><td class="num">${g.bristol ?? "–"}</td><td class="num">${g.water ?? "–"}</td><td class="num">${esc(w.sleep ?? "–")}</td></tr>`; }).join("") || `<tr><td colspan="7" class="sub">No check-ins yet.</td></tr>`}
    </tbody></table></div>
  </section>

  <section class="card">
    <h2>Habits that help</h2>
    ${GUT_TIPS.map(([h, t]) => `<details><summary><b>${esc(h)}</b></summary><p>${esc(t)}</p></details>`).join("")}
    <p class="note red">${esc(RED_FLAGS)}</p>
  </section>`;
}

/* ----- SETUP ----- */
function renderSetup() {
  const st = S.settings, p = S.profile;
  const tf = (key, label) => `<label>${label}<input type="time" data-bind="settings.times.${key}" value="${esc(st.times[key])}"></label>`;
  return `
  <header class="head"><div><h1>Setup</h1><p class="sub">Your defaults. Change any single day on Today.</p></div></header>

  <section class="card">
    <h2>You</h2>
    <div class="grid3">
      <label>Age<input type="number" inputmode="numeric" data-bind="profile.age" data-num value="${p.age}"></label>
      <label>Height (in)<input type="number" inputmode="numeric" data-bind="profile.heightIn" data-num value="${p.heightIn}"></label>
      <label>Weight (lb)<input type="number" inputmode="decimal" data-bind="profile.weightLb" data-num value="${p.weightLb}"></label>
    </div>
    <p class="sub">Goal: lose fat, then build muscle, with a hybrid athlete focus. Targets aim for about 1 lb a week of fat loss while keeping protein high.</p>
    <table class="tbl"><thead><tr><th>Day type</th><th>kcal</th><th>Protein</th><th>Carbs</th><th>Fat</th></tr></thead><tbody>
      ${Object.entries(TYPES).map(([id, ty]) => { const t = targets(id, false); return `<tr><td>${ty.label}</td><td class="num">${t.kcal}</td><td class="num">${t.p} g</td><td class="num">${t.c} g</td><td class="num">${t.f} g</td></tr>`; }).join("")}
    </tbody></table>
    <p class="sub">Add about 150 kcal on gym days. Fibre: ${fibreTarget()} g now, rising to ${p.fibreGoal} g. These are estimates: if your weight isn't moving after 2-3 weeks, lower calories by about 150.</p>
  </section>

  <section class="card">
    <h2>Normal week</h2>
    ${DAYS.map((n, i) => `<div class="editrow week-row"><b>${n}</b>
      <select data-bind="settings.weekTypes.${i}">${Object.entries(TYPES).map(([id, ty]) => `<option value="${id}" ${st.weekTypes[i] === id ? "selected" : ""}>${ty.label}</option>`).join("")}</select>
      <button class="chip ${st.gymDays.includes(i) ? "on" : ""}" data-act="toggleset" data-list="gymDays" data-i="${i}">Gym</button>
      <button class="chip ${st.classDays.includes(i) ? "on" : ""}" data-act="toggleset" data-list="classDays" data-i="${i}">Class</button></div>`).join("")}
  </section>

  <section class="card">
    <h2>Usual times</h2>
    <div class="grid2">${tf("wake", "Wake")}${tf("bed", "Bed")}${tf("gameBed", "Bed after a game")}${tf("gym", "Gym")}
      ${tf("classStart", "Classes start")}${tf("classEnd", "Classes end")}${tf("practice", "Practice")}${tf("game", "Puck drop")}
      ${tf("breakfast", "Breakfast")}${tf("snack1", "Morning snack")}${tf("lunch", "Lunch")}${tf("snack2", "Afternoon snack")}${tf("dinner", "Dinner")}</div>
  </section>

  <section class="card">
    <h2>Back up your data</h2>
    <p class="sub">Your data lives only on this phone. Back up every week or two: tap Back up, then "Save to Files" and pick iCloud Drive.</p>
    <div class="actions">
      <button class="btn" data-act="export">Back up</button>
      <label class="btn ghost filebtn">Restore from file<input type="file" accept=".json,application/json" id="restoreFile"></label>
    </div>
    <button class="link danger" data-act="wipe">Erase everything and start over</button>
  </section>
  <p class="foot">Hybrid v1 · general guidance, not medical advice.</p>`;
}

/* ---------- events ---------- */
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2200);
}

document.addEventListener("click", async e => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const a = b.dataset.act, ds = b.dataset;
  if (a === "settype") { day(ds.key).type = ds.type; S.ui.openDay = ds.key; }
  else if (a === "toggleday") { const info = dayInfo(fromKey(ds.key)); day(ds.key)[ds.field] = !info[ds.field]; S.ui.openDay = ds.key; }
  else if (a === "tick") { const r = day(ds.key); r.done ||= {}; r.done[ds.id] = !r.done[ds.id]; }
  else if (a === "week") { S.ui.week = Number(ds.w); }
  else if (a === "newplan") { if (!confirm("Replace this week's meal plan?")) return; S.plans[dkey(weekMonday())] = makePlan(weekMonday()); }
  else if (a === "gcheck") { const g = S.groc[ds.wk]; g.checked[ds.k] = !g.checked[ds.k]; }
  else if (a === "gdel") { S.groc[ds.wk].extra.splice(Number(ds.i), 1); }
  else if (a === "ghide") { S.ui.hideChecked = !S.ui.hideChecked; }
  else if (a === "greset") { S.groc[ds.wk].checked = {}; }
  else if (a === "gcopy") { copyList(); return; }
  else if (a === "gut") { const r = day(ds.key); r.gut ||= {}; const v = ds.v === "true" ? true : ds.v === "false" ? false : Number(ds.v); r.gut[ds.f] = r.gut[ds.f] === v ? undefined : v; }
  else if (a === "water") { const r = day(ds.key); r.gut ||= {}; r.gut.water = Math.max(0, (r.gut.water || 0) + Number(ds.v)); }
  else if (a === "startwo") { (S.logs[ds.key] ||= { sets: {} }).wo = "A"; }
  else if (a === "addex") { S.workouts[ds.wi].items.push({ ex: "pallof", sets: 3, reps: "10" }); }
  else if (a === "delex") { S.workouts[ds.wi].items.splice(Number(ds.ii), 1); }
  else if (a === "resetwo") { if (!confirm("Reset all workouts to the starting version? Your logs stay.")) return; S.workouts = JSON.parse(JSON.stringify(DEFAULT_WORKOUTS)); }
  else if (a === "toggleset") { const list = S.settings[ds.list], i = Number(ds.i); const at = list.indexOf(i); if (at >= 0) list.splice(at, 1); else list.push(i); }
  else if (a === "export") { exportData(); return; }
  else if (a === "delevent") { day(ds.key).events.splice(Number(ds.i), 1); S.ui.openDay = ds.key; }
  else if (a === "resetday") { const r = day(ds.key); ["type", "gym", "classes", "t", "events", "wo"].forEach(f => delete r[f]); S.ui.openDay = ds.key; }
  else if (a === "addweekly") { S.settings.weekly.push({ day: Number(ds.day || 0), start: "09:30", end: "10:50", name: "Class" }); }
  else if (a === "delweekly") { S.settings.weekly.splice(Number(ds.i), 1); }
  else if (a === "moredays") { S.ui.planDays = S.ui.planDays > 14 ? 14 : 42; }
  else if (a === "wipe") { if (!confirm("Erase all your data on this phone? Back up first if you want to keep it.")) return; S = defaultState(); }
  else return;
  save(); render();
});

document.addEventListener("change", e => {
  const el = e.target;
  if (el.id === "restoreFile") { importFile(el.files[0]); return; }
  if (el.dataset.set) {                     // workout set inputs: save without re-rendering
    const [k, wo, ex, s, field] = el.dataset.set.split("|");
    const log = (S.logs[k] ||= { sets: {} }); log.wo = wo; log.sets ||= {};
    const sets = (log.sets[ex] ||= []);
    sets[s] ||= { w: "", r: "" }; sets[s][field] = el.value;
    for (let i = 0; i < sets.length; i++) sets[i] ||= { w: "", r: "" };
    save(); return;
  }
  const act = el.dataset.actChange;
  if (act === "settype") day(el.dataset.key).type = el.value;
  else if (act === "swapmeal") S.plans[el.dataset.wk][el.dataset.slot] = Object.assign([], S.plans[el.dataset.wk][el.dataset.slot] || [], { [el.dataset.i]: el.value });
  else if (act === "pickwo") { (S.logs[el.dataset.key] ||= { sets: {} }).wo = el.value; }
  else if (el.dataset.bind) setPath(S, el.dataset.bind, "num" in el.dataset ? Number(el.value) : el.value);
  else return;
  save();
  if (el.tagName !== "TEXTAREA") render();
});

document.addEventListener("submit", e => {
  const f = e.target.closest("form[data-form]");
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form, input = f.querySelector("input"), v = input.value.trim();
  if (kind === "event") {
    const time = f.elements.time.value, label = f.elements.label.value.trim();
    if (!time || !label) return toast("Add a time and a name");
    (day(f.dataset.key).events ||= []).push({ time, label });
    S.ui.openDay = f.dataset.key;
    save(); render(); return;
  }
  if (kind === "trip") {
    const from = f.elements.from.value, to = f.elements.to.value || from, dep = f.elements.depart.value;
    if (!from || to < from) return toast("Pick a start and end date");
    for (let d = fromKey(from); dkey(d) <= to; d = addDays(d, 1)) {
      const k = dkey(d), r = day(k);
      r.type = isGame(S.settings.weekTypes[dow(d)]) ? "away" : "travel";
      r.classes = false;
      if (k === from && dep) (r.t ||= {}).depart = dep;
    }
    S.ui.openDay = from;
    save(); render(); toast("Trip added. Check each day's type and game time below."); return;
  }
  if (!v) return;
  if (kind === "extra") { const wk = dkey(weekMonday()); (S.groc[wk] ||= { checked: {}, extra: [] }).extra.push(v); }
  if (kind === "plant") { const r = day(dkey(today())); (r.plants ||= []).push(v.toLowerCase()); }
  if (kind === "weight") { S.weights[dkey(today())] = Number(v); S.profile.weightLb = Number(v); }
  save(); render();
});

function copyList() {
  const mon = weekMonday(), g = S.groc[dkey(mon)] || { checked: {}, extra: [] };
  const items = groceryItems(mon).filter(it => !g.checked[it.key]);
  let text = "Groceries, week of " + mon.toLocaleDateString() + "\n";
  AISLES.forEach((name, a) => {
    const list = items.filter(it => it.a === a);
    if (list.length) text += "\n" + name + "\n" + list.map(it => "- " + it.n + " (" + qtyText(it) + ")").join("\n") + "\n";
  });
  if (g.extra.length) text += "\nExtras\n" + g.extra.map(n => "- " + n).join("\n");
  navigator.clipboard.writeText(text).then(() => toast("List copied"), () => toast("Couldn't copy"));
}

async function exportData() {
  const json = JSON.stringify(S, null, 1);
  const name = "hybrid-backup-" + dkey(today()) + ".json";
  const file = new File([json], name, { type: "application/json" });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = name; a.click();
}
function importFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (data.version !== 1) throw new Error("bad file");
      if (!confirm("Replace the data on this phone with this backup?")) return;
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      S = loadState(); render(); toast("Backup restored");
    } catch (e) { toast("That file isn't a Hybrid backup"); }
  };
  reader.readAsText(file);
}

/* ---------- schedule updates from data.js ---------- */
// Each update is applied once. After that, your own edits in the app win.
function applyScheduleUpdates() {
  if (typeof SCHEDULE_UPDATES === "undefined") return;
  S.applied ||= {};
  for (const u of SCHEDULE_UPDATES) {
    if (S.applied[u.id]) continue;
    for (const [k, v] of Object.entries(u.days || {})) {
      const r = day(k);
      if (v.type) r.type = v.type;
      if (v.gym != null) r.gym = v.gym;
      if (v.classes != null) r.classes = v.classes;
      if (v.t) r.t = { ...(r.t || {}), ...v.t };
      for (const ev of v.events || []) {
        r.events ||= [];
        if (!r.events.some(e => e.time === ev.time && e.label === ev.label)) r.events.push({ ...ev });
      }
    }
    S.applied[u.id] = true;
    save();
    if (u.note) setTimeout(() => toast(u.note), 600);
  }
}
applyScheduleUpdates();

/* ---------- navigation ---------- */
function route() {
  const h = location.hash.slice(1);
  view = ["today", "plan", "meals", "groceries", "train", "gut", "setup"].includes(h) ? h : "today";
  render(); window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);
document.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.day; if (k && e.target.open) { S.ui.openDay = k; save(); } }, true);
// Re-render when you come back to the app (e.g. the next morning).
document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
route();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
