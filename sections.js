/* Rupyon sections: the words, moments, calculator, protection carousel, reveals, nav state and smooth anchors shared by every version of the site.
   A page calls RupyonSections.init({ fan, moments }) once (moments: "goals" swaps the story cards for the goal cards, goals.html; moments: "stats" swaps them for the stats tiles, story.html), then RupyonSections.setLang(l) whenever it changes language, and RupyonSections.goTo(hash) for hash jumps. */
window.RupyonSections = (() => {
let lang = "en";
/* ---------- words: every word is in words/<language>.js (lang.js loads and switches them); here are only the figures ---------- */
const T = () => RupyonLang.words(lang);
const MOMENTS = [
  { who: "maa", art: "need-school-bag", amt: 3000, per: 100, unit: "day", n: 30 },
  { who: "maa", art: "need-gas-cylinder", amt: 900, per: 300, unit: "week", n: 3 },
  { who: "bahu", art: "need-medicine", amt: 1500, per: 500, unit: "month", n: 3 },
  { who: "maa", art: "need-festive-clothes", amt: 2400, per: 100, unit: "day", n: 24 },
  { who: "maa", art: "need-bicycle", amt: 4800, per: 800, unit: "month", n: 6 },
  { who: "self", art: "need-sewing-machine", amt: 6000, per: 1000, unit: "month", n: 6 },
];
/* the goals, as the app has them (Rupyon-UI src/mocks/explore.ts: price today and years), planned by its goal maths (src/app/goals/plan/goal-maths.ts):
   prices rise 6% a year, then the cost later is divided over the days left, plain saving with no returns. Planned from Nov 2026.
   Smallest to biggest, so the row of cards climbs. Their words, and every other word on goals.html, are in words/goals.js */
const GOALS = [
  { id: "emergency", wash: "#CEE1FD", ink: "#175CD3", amt: 64000, day: 180, years: 1, by: "2027-11" },
  { id: "bike", wash: "#D3F9E4", ink: "#087443", amt: 102000, day: 145, years: 2, by: "2028-11" },
  { id: "education", wash: "#D6DDFD", ink: "#3538CD", amt: 201000, day: 115, years: 5, by: "2031-11" },
  { id: "wedding", wash: "#FCE2EF", ink: "#C11574", amt: 358000, day: 335, years: 3, by: "2029-11" },
  { id: "home", wash: "#D5F0FE", ink: "#026AA2", amt: 670000, day: 375, years: 5, by: "2031-11" },
];
/* the everyday state: the story's needs, minus the cycle (a planned buy, not a surprise); school fees match the hero's ₹1,500 exactly */
const EVERYDAY = [
  { art: "need-school-bag", amt: 1500, per: 100, unit: "day", n: 15 },
  { art: "need-gas-cylinder", amt: 900, per: 300, unit: "week", n: 3 },
  { art: "need-medicine", amt: 1500, per: 500, unit: "month", n: 3 },
  { art: "need-festive-clothes", amt: 2400, per: 100, unit: "day", n: 24 },
  { art: "need-sewing-machine", amt: 6000, per: 1000, unit: "month", n: 6 },
];
/* goals.html's words are T().goals: whole sentences with {placeholders}, plurals and dates from lang.js, so no sentence is built from pieces here */
const { fill, count, month, percent } = RupyonLang;
const RATE = 0.06; // prices rise 6% a year, as goal-maths.ts has it
/* on goals.html the #moments heading is the goals section's own */
const GKEY = { mLabel: "label", mTitle: "title", mSub: "sub" };
const nameOf = (m, i) => goalsMode ? (m.id ? T().goals.goals[m.id] : T().goals.needs[m.art]).label : T().sections.moments[i].title;
const rupee = n => "₹" + n.toLocaleString("en-IN");
const buildText = m => count(T().sections.build[m.unit], m.n, { amount: rupee(m.per) });
const ART = "assets/dabba/";
const BANK_ICON = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 7l7-4 7 4M3.5 7.5v5M7 7.5v5M11 7.5v5M14.5 7.5v5M2 15h14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
let fan = false, started = false, LIST = MOMENTS, goalsMode = false, statsMode = false;

/* ---------- reveals: one system. Heads, cards and the calculator enter with opacity 0 and 24px down, once, 12% inside the screen,
   staggered 60ms and capped at four items. Under reduced motion nothing is hidden at all. ---------- */
let momentsShown = false;
const rvIO = reduce.matches || !("IntersectionObserver" in window) ? null : new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, p = el.parentElement;
  /* a row you swipe (the moments, the protection cards) shows all its cards together, so none fades in mid-swipe */
  const grp = p && p.scrollWidth > p.clientWidth + 1 && !el.matches(".sec-head > *") ? [...p.children] : [el];
  grp.forEach(x => { x.classList.add("in"); rvIO.unobserve(x); });
  if (el.matches(".moment, .moments, .lane")) momentsShown = true;
}), { rootMargin: "0px 0px -12% 0px" });
function rv(els, done) {
  if (!rvIO) return;
  [...els].forEach((el, i) => { el.classList.add("rv"); el.style.setProperty("--i", Math.min(i, 3)); if (done) el.classList.add("in"); else rvIO.observe(el); });
}

/* ---------- moments: a snap row on a phone and a grid on desktop; kiwi.html asks for the fan ---------- */
function momentCard(m, i, attrs) {
  const w = T().sections, mw = w.moments[i], b = buildText(m);
  return `<article class="moment"${attrs || ""} data-i="${i}"><div class="art"><span class="who ${m.who === "maa" ? "" : m.who}">${w.who[m.who]}</span><span class="due">${mw.due}</span><img src="${ART}${m.art}.png" alt="" loading="lazy" width="512" height="512"></div>
    <div class="mbody"><h3 class="mtitle">${mw.title}</h3><p class="mline">${mw.line}</p>
    <div class="mamt"><span class="amt">${rupee(m.amt)}</span><span class="rdy">${w.ready}</span></div>
    <div class="bar" role="img" aria-label="${b}">${Array.from({ length: m.n }, (_, j) => `<i style="--j:${j}"></i>`).join("")}</div><p class="build">${b}</p></div>
    <p class="bank">${BANK_ICON}${w.bank}</p></article>`;
}
/* a goal card, moment first: the app's arch-tile scene on the goal's own wash, a moment from her life as the headline, then the goal's
   name, what it costs then and by when, how long it takes (on a five-year scale, so the cards compare at a glance) and what it takes a
   day. Its parts are the card's direct children, so the row lines them up across cards (sections.css); the row drifts sideways on its
   own (goalLanes below) */
const HORIZON = 5;
function goalCard(g, i, attrs = "") {
  const w = T().goals, t = w.tpl, gw = w.goals[g.id], yrs = count(t.years, g.years);
  return `<article class="moment goal"${attrs || ""} data-i="${i}" style="--wash:${g.wash};--goal:${g.ink}"><div class="art"><img src="assets/goals/goal-${g.id}.webp" alt="" loading="lazy" width="456" height="600"></div>
    <h3 class="mtitle">${gw.moment}</h3><p class="mline">${gw.label}</p>
    <p class="mamt"><span class="amt">${rupee(g.amt)}</span><span class="rdy">${fill(t.by, { date: month(g.by) })}</span></p>
    <div class="hz"><span class="hzbar" role="img" aria-label="${yrs}">${Array.from({ length: HORIZON }, (_, j) => `<i class="${j < g.years ? "on" : ""}" style="--j:${j}"></i>`).join("")}</span><span class="hzt">${yrs}</span></div>
    <p class="put">${fill(t.per.day, { amount: rupee(g.day) })}</p></article>`;
}
/* the goal row: a carousel that runs edge to edge, the card being shown in the middle, lifted and in its goal's colour (sections.css),
   the rest resting a step back. Every 3.6s it glides to the next card (smooth scroll, snapped to card centres). It holds three copies
   of the set, the outer two hidden from screen readers; when it comes to rest on a copy it jumps, unseen, to the same card in the middle
   set, so it runs on without an end either way. It waits while it is hovered, touched or focused, off screen or in a hidden tab, and for
   6s after someone moves it by hand (a swipe, the wheel, the arrow keys). Under reduced motion nothing moves on its own */
const GLIDE_EVERY = 3600, GLIDE_REST = 6000;
let glideK = 0, gliding = false, lastHand = 0, laneOff = true, laneHeld = false, glideTimer = 0;
function goalLanes() {
  const set = a => LIST.map((g, i) => card(g, i, a)).join(""), hid = ' aria-hidden="true" inert';
  return `<div class="lane"><div class="track">${set(hid)}${set("")}${set(hid)}</div></div>`;
}
const laneOf = () => $("moment-list").querySelector(".lane"), laneCards = () => [...$("moment-list").querySelectorAll(".track > .moment")];
const centreOf = (c, l) => c.offsetLeft + c.offsetWidth / 2 - l.clientWidth / 2;
function markGlide(k) { glideK = k; laneCards().forEach((c, i) => c.classList.toggle("on", i === k)); }
function nearestGlide() {
  const l = laneOf(), mid = l.scrollLeft + l.clientWidth / 2; let k = 0, d = Infinity;
  laneCards().forEach((c, i) => { const x = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (x < d) { d = x; k = i; } });
  return k;
}
function glideTo(k, smooth) {
  const l = laneOf(), c = laneCards()[k]; if (!l || !c) return;
  markGlide(k); gliding = smooth && !reduce.matches;
  l.scrollTo({ left: centreOf(c, l), behavior: gliding ? "smooth" : "instant" });
}
/* where the row has come to rest: the card nearest the middle, moved into the middle set */
function settleGlide() {
  const l = laneOf(), cs = laneCards(), n = LIST.length; if (!l || !cs.length) return;
  let k = nearestGlide();
  if (k < n || k >= 2 * n) { const j = k < n ? k + n : k - n; l.scrollLeft += cs[j].offsetLeft - cs[k].offsetLeft; k = j; }
  gliding = false; markGlide(k);
}
const placeGlide = () => glideTo(LIST.length + (glideK % LIST.length), false);
const fine = matchMedia("(hover: hover) and (pointer: fine)");
function glideTick() {
  clearTimeout(glideTimer); glideTimer = setTimeout(glideTick, GLIDE_EVERY);
  const list = $("moment-list"); if (!list || !laneOf()) return;
  const wait = reduce.matches || laneOff || laneHeld || document.hidden || Date.now() - lastHand < GLIDE_REST || list.classList.contains("swap")
    || list.matches(":focus-within") || (fine.matches && list.matches(":hover"));
  if (!wait) glideTo(glideK + 1, true);
}
/* an everyday card on goals.html: the goal card's anatomy, so the two states are one family, in the brand's orange (goals wear their own
   colours): the need's art, the moment, its name, the amount and when it is due, one mark per payment it took, and the ask */
function everydayCard(m, i, attrs = "") {
  const w = T().goals, t = w.tpl, nw = w.needs[m.art], took = count(t.times[m.unit], m.n);
  return `<article class="moment goal everyday"${attrs} data-i="${i}" style="--wash:var(--brand-100);--goal:var(--brand-700)"><div class="art"><img src="${ART}${m.art}.png" alt="" loading="lazy" width="512" height="512"></div>
    <h3 class="mtitle">${nw.moment}</h3><p class="mline">${nw.label}</p>
    <p class="mamt"><span class="amt">${rupee(m.amt)}</span><span class="rdy">${nw.when}</span></p>
    <div class="hz"><span class="hzbar" role="img" aria-label="${took}">${Array.from({ length: m.n }, () => '<i class="on"></i>').join("")}</span><span class="hzt">${took}</span></div>
    <p class="put">${fill(t.per[m.unit], { amount: rupee(m.per) })}</p></article>`;
}
let gTab = "everyday"; // everyday needs first, then the bigger goals: the page climbs
const card = (m, i, attrs) => !goalsMode ? momentCard(m, i, attrs) : gTab === "goals" ? goalCard(m, i, attrs) : everydayCard(m, i, attrs);
let active = 0, auto = 0, wired = false;
const cardsOf = () => [...$("moment-list").children];
function markDots() { [...$("mdots").children].forEach((b, i) => { if (i === active) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
function layoutFan() {
  const n = LIST.length;
  cardsOf().forEach((c, i) => {
    let k = i - active; if (k > n / 2) k -= n; if (k < -n / 2) k += n;
    c.style.setProperty("--k", k); c.style.setProperty("--ak", Math.abs(k)); c.style.zIndex = 10 - Math.abs(k);
    c.setAttribute("aria-current", String(k === 0));
  });
  markDots();
}
function nearestCard() {
  const list = $("moment-list"), lr = list.getBoundingClientRect(), mid = lr.left + lr.width / 2; let best = 0, d = 1e9;
  /* a row showing several cards: its start is the first card and its end the last, whichever sits mid-screen */
  if (list.scrollLeft < 2) return 0;
  if (list.scrollLeft > list.scrollWidth - list.clientWidth - 2) return cardsOf().length - 1;
  cardsOf().forEach((c, i) => { const r = c.getBoundingClientRect(), x = Math.abs(r.left + r.width / 2 - mid); if (x < d) { d = x; best = i; } });
  return best;
}
function pick(i) {
  active = i;
  if (fan) { layoutFan(); restart(); return; }
  const list = $("moment-list"), c = cardsOf()[i], lr = list.getBoundingClientRect(), r = c.getBoundingClientRect();
  list.scrollTo({ left: list.scrollLeft + r.left - lr.left - (lr.width - r.width) / 2, behavior: reduce.matches ? "auto" : "smooth" });
}
function restart() { clearInterval(auto); if (fan && !reduce.matches && $("moment-list").classList.contains("open")) auto = setInterval(() => { active = (active + 1) % LIST.length; layoutFan(); }, 3200); }
/* ---------- trust (story.html, init({ moments: "stats" })): what stands behind every mutual fund in India, in three bands ----------
   Built the way Stable Money's DICGC section was, one job per band: the rules (the rule book, her question, one strong line), the scale (one giant
   figure on a dark ground, two smaller ones) and three things true for her ₹100. Each band reveals once as it comes into view; figures count up once.
   The numbers live here, the words in words/<language>.js "stats". Source names are proper nouns, kept in English. Never a return, never a guarantee.
   Tick each figure against its primary report before launch: AMFI's monthly note (aum, accounts: October 2026, read on a page quoting it; refresh
   about the 10th of each month) and the AMFI-Crisil Factbook 2026 (people). */
const TRUST = {
  aum: { to: 83.4, d: 1, pfx: "₹", name: "AMFI monthly data" },
  people: { to: 6.14, d: 2, name: "AMFI-Crisil Factbook 2026" },
  accounts: { to: 10, d: 0, name: "AMFI monthly data" },
};
const TRUST_ART = "assets/story/";
/* the sparks over the scale band: x %, y %, delay s (fixed, so every visit looks the same) */
/* kept in the gutters and the empty ends of the band, so none sits on a line of copy */
const SPARKS = [[5, 22, 0], [11, 60, .9], [8, 40, 2.9], [94, 18, 1.4], [91, 66, .2], [95, 44, .8], [27, 92, 1.7], [44, 95, 2.2], [58, 91, 1.1], [72, 88, 2.6], [36, 90, .4], [18, 96, 1.9], [52, 3, .6], [31, 4, 2.4]];
const FLOWER = `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><g fill="currentColor"><circle cx="11" cy="5" r="4"/><circle cx="11" cy="17" r="4"/><circle cx="5" cy="11" r="4"/><circle cx="17" cy="11" r="4"/></g><circle cx="11" cy="11" r="2.4" fill="#1A1310"/></svg>`;
let trustDone = false;
const fmtStat = (v, d) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
/* room for the finished figure while it counts: a digit is 1ch in tabular numerals, but a "." or "," is far narrower and "%" a little narrower */
const figWidth = t => [...t].reduce((n, c) => n + (/[0-9]/.test(c) ? 1 : c === "%" ? 0.85 : c === "₹" ? 0.75 : 0.3), 0).toFixed(2) + "ch";
const countNum = (k, cls) => { const s = TRUST[k], pfx = s.pfx || "", fin = pfx + fmtStat(s.to, s.d);
  return `<b class="${cls}" aria-hidden="true" data-to="${s.to}" data-d="${s.d}" data-pfx="${pfx}" style="min-inline-size:${figWidth(fin)}">${fin}</b>`; };
function trustHTML() {
  const w = T().stats, it = w.items, src = k => fill(w.tpl.source, { name: TRUST[k].name, asof: it[k].asof });
  const mini = (k, i, n) => `<div class="tr-mini tr-r" style="--d:${.4 + i * .1}s" role="group" aria-label="${it[k].aria}"><span class="tr-mpre">${it[k].pre || ""}</span>`
    + `<span class="tr-mrow">${countNum(k, "tr-mnum")}<span class="tr-munit">${it[k].unit}</span></span><p>${it[k].line}<sup>${n}</sup></p></div>`;
  const three = [["held", "story-locker-keeper", "₹0", it.held.unit, it.held.line, 3], ["name", "story-id-card", it.name.fig, "", it.name.line, 0], ["nav", "story-register", it.nav.fig, "", it.nav.line, 4]];
  return `<div class="tr-rules">
    <div class="tr-emblem tr-r" aria-hidden="true"><i class="tr-glow"></i><img src="${TRUST_ART}story-rule-book.webp" alt="" width="168" height="168"></div>
    <p class="tr-ask tr-r" style="--d:.08s">${w.sec.title}</p>
    <h2 class="tr-head tr-r" id="trust-h" style="--d:.14s">${w.head}</h2>
    <p class="tr-sub tr-r" style="--d:.22s">${w.headSub}</p>
    <p class="tr-chip tr-r" style="--d:.3s">${it.rules.src}</p>
  </div>
  <div class="tr-scale">
    <div class="tr-floor" aria-hidden="true"></div>
    <div class="tr-spark" aria-hidden="true">${SPARKS.map(([x, y, t]) => `<i style="--x:${x}%;--y:${y}%;--t:${t}s"></i>`).join("")}</div>
    <div class="tr-orn tr-r" aria-hidden="true"><i></i>${FLOWER}<i></i></div>
    <p class="tr-q tr-r" style="--d:.06s">${it.aum.lead}</p>
    <div class="tr-big pend tr-r" style="--d:.12s" role="group" aria-label="${it.aum.aria}"><span class="tr-pre">${it.aum.pre}</span><span class="tr-row">${countNum("aum", "tr-num")}<span class="tr-unit">${it.aum.unit}</span></span></div>
    <p class="tr-line tr-r" style="--d:.3s">${it.aum.line}<sup>1</sup></p>
    <div class="tr-pair">${mini("people", 0, 2)}${mini("accounts", 1, 1)}</div>
  </div>
  <div class="tr-three">
    <h3 class="tr-3h tr-r">${w.three}</h3>
    <ol class="tr-cols">${three.map(([k, art, fig, unit, line, n], i) => `<li class="tr-r" style="--d:${.08 + i * .1}s"><img src="${TRUST_ART}${art}.webp" alt="" width="160" height="160" loading="lazy">`
      + `<b class="tr-fig${k === "held" ? "" : " tr-fig--word"}">${fig}</b>${unit ? `<span class="tr-fu">${unit}</span>` : ""}<p>${line}${n ? `<sup>${n}</sup>` : ""}</p></li>`).join("")}</ol>
    <ol class="tr-src">${[src("aum"), src("people"), it.held.src, it.nav.src].map(t => `<li>${t}</li>`).join("")}</ol>
  </div>`;
}
/* count once, ease-out with a long soft landing (no overshoot: never past the real figure); the figure lands rather than stops, and the glow behind it swells once.
   Under reduced motion, or once counted, the final figure is written at render */
function countUp(el, delay, ms) {
  const to = +el.dataset.to, d = +el.dataset.d, pfx = el.dataset.pfx || "", e = (countUp.e = countUp.e || bezier(.3, .55, .2, 1)), big = el.closest(".tr-big");
  const land = () => { if (big) { big.classList.remove("pend"); big.classList.add("landed"); } };
  if (reduce.matches) { el.textContent = pfx + fmtStat(to, d); land(); return; }
  const t0 = performance.now() + delay;
  (function tick(now) { const p = Math.min(1, Math.max(0, (now - t0) / ms)); el.textContent = pfx + fmtStat(to * e(p), d); if (p < 1) requestAnimationFrame(tick); else land(); })(performance.now());
}
/* each element shows (.in) once it is properly in view, so the highlight draws as the headline arrives and the small counters count where she sees them;
   those arriving together stagger by 70ms. The float and the sparks run only while their band is near the screen (.live) */
function wireTrust(root) {
  const items = [...root.querySelectorAll(".tr-r")], bands = [...root.querySelectorAll(".tr-rules, .tr-scale")], hasIO = "IntersectionObserver" in window;
  const all = () => { items.forEach(n => n.classList.add("in")); root.querySelectorAll(".tr-big").forEach(n => { n.classList.remove("pend"); n.classList.add("landed"); }); };
  if (hasIO) { const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)), { rootMargin: "100px 0px" }); bands.forEach(b => live.observe(b)); }
  if (trustDone || reduce.matches || !hasIO) { all(); bands.forEach(b => b.classList.add("live")); return; }
  root.querySelectorAll("[data-to]").forEach(n => { n.textContent = (n.dataset.pfx || "") + fmtStat(0, +n.dataset.d); });
  const io = new IntersectionObserver(es => { let i = 0;
    es.forEach(e => { if (!e.isIntersecting) return; const n = e.target; io.unobserve(n); n.style.transitionDelay = Math.min(i++ * 70, 280) + "ms"; n.classList.add("in");
      n.querySelectorAll("[data-to]").forEach(c => c.classList.contains("tr-num") ? countUp(c, 350, 1900) : countUp(c, 250, 1400)); });
    if (items.every(x => x.classList.contains("in"))) trustDone = true; }, { threshold: .2, rootMargin: "0px 0px -12% 0px" });
  items.forEach(n => io.observe(n));
}
function renderMoments() {
  const list = $("moment-list"), dots = $("mdots"); if (!list) return;
  if (statsMode) { list.innerHTML = trustHTML(); wireTrust(list); return; }
  list.innerHTML = goalsMode ? goalLanes() : LIST.map((m, i) => card(m, i, fan ? ' tabindex="0"' : "")).join("");
  dots.innerHTML = LIST.map((m, i) => `<button type="button" data-i="${i}" aria-label="${nameOf(m, i)}"${fan ? "" : ' tabindex="-1"'}><i></i></button>`).join("");
  dots.toggleAttribute("aria-hidden", !fan); if (!fan) dots.setAttribute("aria-hidden", "true");
  if (fan) layoutFan();
  else { active = nearestCard(); markDots(); }
  if (goalsMode) { placeGlide(); rv(list.querySelectorAll(".lane"), momentsShown); labelToggle(); }
  else if (!fan) rv(list.children, momentsShown);
}
/* the toggle's words and state (it is built in wireMoments); t is the state being shown, which leads gTab by a beat while the row swaps */
function labelToggle(t = gTab) {
  const box = document.querySelector(".mtoggle"); if (!box) return; const w = T().goals.sec;
  box.querySelector(".mtabs").setAttribute("aria-label", w.tabAria); box.dataset.on = t;
  box.querySelectorAll("[role=tab]").forEach(b => { const on = b.dataset.tab === t; b.textContent = w.tabs[b.dataset.tab]; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
  $("mbridge").textContent = fill(w.bridge[t], { rate: percent(RATE) }); $("moment-list").setAttribute("aria-labelledby", "mtab-" + t);
}
function wireMoments() {
  const list = $("moment-list"), dots = $("mdots"); if (!list || wired) return; wired = true;
  if (statsMode) return;
  if (goalsMode) {
    /* the row is the tab panel: it takes focus (which holds it still) and its arrow keys step through the cards */
    list.tabIndex = 0;
    list.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d || e.target !== list) return;
      e.preventDefault(); lastHand = Date.now(); glideTo(glideK + d, true); });
    /* a hand on the row: it waits; the highlight follows the card nearest the middle as it moves, and it settles 140ms after it stops */
    const hand = () => { lastHand = Date.now(); };
    list.addEventListener("pointerdown", hand); list.addEventListener("wheel", hand, { passive: true });
    list.addEventListener("touchstart", () => { laneHeld = true; hand(); }, { passive: true });
    for (const t of ["touchend", "touchcancel"]) list.addEventListener(t, () => { laneHeld = false; hand(); });
    let settleT = 0, markF = 0;
    list.addEventListener("scroll", () => {
      clearTimeout(settleT); settleT = setTimeout(settleGlide, 140);
      if (!gliding && !markF) markF = requestAnimationFrame(() => { markF = 0; if (laneOf()) markGlide(nearestGlide()); });
    }, true);
    if ("IntersectionObserver" in window) new IntersectionObserver(es => { laneOff = !es[es.length - 1].isIntersecting; }, { threshold: .35 }).observe(list);
    else laneOff = false;
    glideTimer = setTimeout(glideTick, GLIDE_EVERY);
    /* the row runs to the section's edges: how far its column sits from each edge (the section's padding is not even), for sections.css */
    const sec = $("moments"), bleed = () => { const a = sec.getBoundingClientRect(), b = list.parentElement.getBoundingClientRect();
      list.style.setProperty("--bl", Math.round(b.left - a.left) + "px"); list.style.setProperty("--br", Math.round(a.right - b.right) + "px"); if (laneOf()) placeGlide(); };
    bleed(); if ("ResizeObserver" in window) new ResizeObserver(bleed).observe(sec);
    /* the toggle, Everyday needs | Life goals, between the heading and the row: a tablist whose panel is the row. Arrows, Home and End move and
       switch at once. A switch fades the row out (160ms), swaps the cards, and fades the new set in from its first card (300ms); only the
       latest of quick switches lands. Under reduced motion it swaps at once */
    const box = document.createElement("div"); box.className = "mtoggle";
    box.innerHTML = `<div class="mtabs" role="tablist"><span class="mthumb" aria-hidden="true"></span>${["everyday", "goals"].map(t => `<button type="button" role="tab" id="mtab-${t}" data-tab="${t}" aria-controls="moment-list"></button>`).join("")}</div><p class="mbridge" id="mbridge"></p>`;
    list.before(box);
    list.setAttribute("role", "tabpanel");
    const tabs = [...box.querySelectorAll("[role=tab]")]; let token = 0;
    const show = t => { if (t === gTab) return; const my = ++token;
      const swap = () => { if (my !== token) return; gTab = t; LIST = t === "goals" ? GOALS : EVERYDAY; glideK = 0; renderMoments(); void list.offsetWidth; list.classList.remove("swap"); };
      labelToggle(t); if (reduce.matches) { swap(); return; } list.classList.add("swap"); setTimeout(swap, 160); };
    tabs.forEach(b => b.addEventListener("click", () => show(b.dataset.tab)));
    box.querySelector(".mtabs").addEventListener("keydown", e => { const k = tabs.indexOf(document.activeElement), n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (k < 0 || n === undefined) return; e.preventDefault(); const b = tabs[(n + tabs.length) % tabs.length]; b.focus(); show(b.dataset.tab); });
    return;
  }
  if (fan) {
    list.classList.add("moments--fan"); list.removeAttribute("tabindex"); list.removeAttribute("role");
    list.addEventListener("click", e => { const c = e.target.closest(".moment"); if (c) pick(+c.dataset.i); });
    list.addEventListener("keydown", e => { const c = e.target.closest(".moment"), n = LIST.length; if (!c) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(+c.dataset.i); } else if (e.key === "ArrowRight") pick((active + 1) % n); else if (e.key === "ArrowLeft") pick((active + n - 1) % n); });
    list.addEventListener("pointerenter", () => clearInterval(auto)); list.addEventListener("pointerleave", restart);
    list.addEventListener("focusin", () => clearInterval(auto)); list.addEventListener("focusout", restart);
    let sx = null, moved = false;
    list.addEventListener("pointerdown", e => { sx = e.clientX; moved = false; });
    list.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { moved = true; pick((active + (dx < 0 ? 1 : LIST.length - 1)) % LIST.length); } });
    list.addEventListener("click", e => { if (moved) { e.stopPropagation(); moved = false; } }, true);
    /* the fan opens when it arrives and shuffles every few seconds; it folds shut when you scroll back above it */
    if ("IntersectionObserver" in window && !reduce.matches) new IntersectionObserver(es => { const e = es[es.length - 1];
      if (e.isIntersecting) { list.classList.add("open"); restart(); } else if (e.boundingClientRect.top > 0) { list.classList.remove("open"); clearInterval(auto); } }, { rootMargin: "0px 0px -25% 0px" }).observe(list);
    else list.classList.add("open");
    if (rvIO) { rv([list]); }
  } else {
    let t = 0; list.addEventListener("scroll", () => { cancelAnimationFrame(t); t = requestAnimationFrame(() => { active = nearestCard(); markDots(); }); }, { passive: true });
  }
  dots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) pick(+b.dataset.i); });
}

/* ---------- protection cards: a snap carousel under 900px (autoplay every 4s, paused on touch, hover, focus and off-screen), a grid above ---------- */
function initProt() {
  const root = $("prot"), track = $("prot-track"); if (!root || !track) return;
  const cards = [...track.children], dots = [...root.querySelectorAll(".prot-dots button")];
  const wide = matchMedia("(min-width: 900px)"), calm = reduce;
  let idx = 0, timer = 0, lock = 0, held = false, shown = false;
  const running = () => !wide.matches && !calm.matches && !held && shown && !document.hidden;
  const mark = () => dots.forEach((d, i) => { d.classList.toggle("cur", i === idx); d.classList.toggle("done", i < idx); d.classList.toggle("run", i === idx && running()); if (i === idx) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current"); });
  const plan = () => { clearTimeout(timer); mark(); if (running()) timer = setTimeout(() => go((idx + 1) % cards.length), 4000); };
  const go = i => { idx = i; lock = Date.now() + 800; track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: calm.matches ? "auto" : "smooth" }); plan(); };
  const nearest = () => { let best = 0, d = 1e9; cards.forEach((c, i) => { const x = Math.abs(c.offsetLeft - cards[0].offsetLeft - track.scrollLeft); if (x < d) { d = x; best = i; } }); return best; };
  track.addEventListener("scroll", () => { if (Date.now() < lock) return; const n = nearest(); if (n !== idx) { idx = n; plan(); } }, { passive: true });
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  track.addEventListener("keydown", e => { const k = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: cards.length - 1 }[e.key]; if (k === undefined || wide.matches) return; e.preventDefault(); go(Math.max(0, Math.min(cards.length - 1, k))); });
  const hold = v => () => { held = v; plan(); };
  root.addEventListener("touchstart", hold(true), { passive: true }); root.addEventListener("touchend", hold(false)); root.addEventListener("touchcancel", hold(false));
  root.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold(true)(); }); root.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hold(false)(); });
  root.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) hold(true)(); }); root.addEventListener("focusout", e => { if (!root.contains(e.relatedTarget)) hold(false)(); });
  new IntersectionObserver(es => { shown = es[es.length - 1].isIntersecting; plan(); }, { threshold: .4 }).observe(root);
  document.addEventListener("visibilitychange", plan);
  const fit = () => { track.tabIndex = wide.matches ? -1 : 0; plan(); }; wide.addEventListener("change", fit); calm.addEventListener("change", plan); fit();
  rv(cards);
}

/* ---------- savings calculator: only what she puts in, never returns ---------- */
const RANGE = { daily: [100, 1000, 50], weekly: [100, 5000, 100], monthly: [100, 20000, 100] };
let freq = "daily";
const inr = n => "₹" + n.toLocaleString("en-IN");
function durText(m) {
  const y = Math.floor(m / 12), r = m % 12, out = [];
  const w = T().sections, ys = y && count(w.years, y), ms = r && count(w.months, r);
  return ys && ms ? fill(w.yearsMonths, { years: ys, months: ms }) : ys || ms;
}
function updateCalc() {
  const amt = $("c-amt"), dur = $("c-dur"); if (!amt) return;
  const [mn, mx, st] = RANGE[freq]; amt.min = mn; amt.max = mx; amt.step = st;
  const a = +amt.value, m = +dur.value;
  const n = freq === "daily" ? Math.round(m * 365 / 12) : freq === "weekly" ? Math.round(m * 52 / 12) : m;
  $("c-amt-v").textContent = inr(a);
  $("c-dur-v").textContent = durText(m);
  $("c-total").textContent = inr(n * a);
  $("c-sub").textContent = count(T().sections.payments, n, { n: n.toLocaleString("en-IN"), amount: inr(a) });
}
function initCalc() {
  const segs = document.querySelectorAll(".seg button");
  segs.forEach(b => b.addEventListener("click", () => { freq = b.dataset.f; segs.forEach(x => x.setAttribute("aria-pressed", String(x === b))); updateCalc(); }));
  $("c-amt").addEventListener("input", updateCalc); $("c-dur").addEventListener("input", updateCalc);
  rv([$("calc")]);
}

/* ---------- the nav: transparent over the hero, a frosted cream bar once #moments reaches it ---------- */
let navIO = null;
function watchNav() {
  const nav = document.querySelector(".nav, .masthead"), moments = $("moments"); if (!nav || !moments || !("IntersectionObserver" in window)) return;
  if (navIO) navIO.disconnect();
  const h = Math.round(nav.getBoundingClientRect().height);
  /* the viewport shrunk to a 1px band just under the nav: #moments is "in" while its top has reached the nav, and "past" once it has left above */
  navIO = new IntersectionObserver(es => { const e = es[es.length - 1]; nav.classList.toggle("is-solid", e.isIntersecting || e.boundingClientRect.top < 0); },
    { rootMargin: `-${h}px 0px -${Math.max(0, innerHeight - h - 1)}px 0px` });
  navIO.observe(moments);
}

/* ---------- anchors: every a[href^="#"] glides to its section (900 to 1200ms, longer for longer trips), instant under reduced motion ---------- */
const bezier = (x1, y1, x2, y2) => t => { let lo = 0, hi = 1, s = t; for (let i = 0; i < 28; i++) { const x = 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s; if (x < t) lo = s; else hi = s; s = (lo + hi) / 2; } return 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s; };
const glide = bezier(.77, 0, .175, 1);
let tween = 0;
function stopGlide() { cancelAnimationFrame(tween); tween = 0; }
function scrollToY(y, instant) {
  stopGlide();
  const from = scrollY, max = document.documentElement.scrollHeight - innerHeight; y = Math.max(0, Math.min(y, max));
  const dist = Math.abs(y - from); if (!dist) return;
  if (instant || reduce.matches) { scrollTo(0, y); return; }
  const ms = 900 + 300 * Math.min(1, dist / (8 * innerHeight)), t0 = performance.now();
  const step = now => { const p = Math.min(1, (now - t0) / ms); scrollTo(0, from + (y - from) * glide(p)); tween = p < 1 ? requestAnimationFrame(step) : 0; };
  tween = requestAnimationFrame(step);
}
const navHeight = () => { const n = document.querySelector(".nav, .masthead"); return n ? Math.round(n.getBoundingClientRect().height) : 0; };
/* has(hash): is it a place on this page that is not one of the hero's own jumps (#beat-N, a moodboard chapter)? */
function has(hash) { const id = String(hash || "").replace(/^#/, ""); return id === "top" || !!($(id) && $(id).closest("main > .sec, footer")); }
function goTo(hash, o = {}) {
  const id = String(hash || "").replace(/^#/, ""); if (!has(hash)) return false;
  const el = id === "top" ? null : $(id);
  scrollToY(el ? el.getBoundingClientRect().top + scrollY - navHeight() : 0, o.instant);
  if (o.push !== false && location.hash !== "#" + id) { try { history.pushState(null, "", "#" + id); } catch (e) {} }
  if (el) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  return true;
}
function initAnchors() {
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("data-chapter") || a.closest(".controls")) return;
    if (goTo(a.getAttribute("href"))) e.preventDefault();
  });
  for (const t of ["wheel", "touchstart", "keydown", "mousedown"]) addEventListener(t, stopGlide, { passive: true });
}

/* ---------- the API each page calls ---------- */
function setLang(l) {
  lang = RupyonLang.has(l) ? l : "en";
  const w = T().sections, g = goalsMode ? T().goals.sec : statsMode ? T().stats.sec : null;
  document.querySelectorAll("[data-t]").forEach(el => { const k = el.dataset.t, t = g && GKEY[k] ? g[GKEY[k]] : w[k]; if (t != null) el.textContent = t; });
  renderMoments(); updateCalc();
}
function init(opts = {}) {
  if (started) return; started = true;
  fan = !!opts.fan;
  if (opts.moments === "goals") { goalsMode = true; fan = false; LIST = EVERYDAY;
    const list = $("moment-list"); if (list) { list.classList.add("moments--goals"); list.setAttribute("aria-label", "Everyday needs and big goals"); } }
  /* stats: the section becomes the trust bands (it brings its own heading, so the shared one steps aside) */
  if (opts.moments === "stats") { statsMode = true; fan = false;
    const sec = $("moments"), list = $("moment-list");
    if (sec) { sec.classList.add("sec--trust"); sec.setAttribute("aria-labelledby", "trust-h"); }
    if (list) { list.className = "trust"; list.removeAttribute("tabindex"); list.removeAttribute("role"); list.removeAttribute("aria-label"); } }
  lang = RupyonLang.code;
  document.querySelectorAll(".sec-head").forEach(h => rv(h.children));
  rv(document.querySelectorAll("#language .lang"));
  rv(document.querySelectorAll("#start .sec-in > *:not(.sec-head)"));
  wireMoments(); initProt(); initCalc(); initAnchors();
  setLang(lang);
  watchNav(); addEventListener("resize", watchNav);
}
return { init, setLang, goTo, has, goals: GOALS, words: { fill, count, month }, get lang() { return lang; } };
})();
