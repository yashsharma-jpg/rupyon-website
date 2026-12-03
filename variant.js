/* The switch between the variations, on every page: Original (site.html), Kiwi beats (kiwi.html), Moodboard (moodboard.html), Goals (goals.html), Fund story (fund.html).
   An Others tab, a menu of other modes of website, shows only when OTHERS has pages: Clean and the Others modes are drafts, kept on the drafts branch.
   It shows when the page is on its own, or when the presenting page (index.html) has stepped aside on a phone;
   on a wider screen index.html has the same switch in its bar. The choice is remembered on this device. */
(function () {
  const PAGES = [["site.html", "Original"], ["kiwi.html", "Kiwi beats"], ["moodboard.html", "Moodboard"], ["goals.html", "Goals"], ["fund.html", "Fund story"], ["story.html", "Her name on it"]]; // names in each language: words/<language>.js, "versions"
  const OTHERS = [];
  const ALL = PAGES.concat(OTHERS);
  const file = (ALL.find(([f]) => location.pathname.endsWith(f)) || PAGES[0])[0], inOthers = OTHERS.some(([f]) => f === file);
  const here = PAGES.findIndex(([f]) => f === file);
  const framed = window.parent !== window;
  const css = `
  .variant { position: fixed; z-index: 30; left: 0; right: 0; width: max-content; margin-inline: auto; bottom: calc(env(safe-area-inset-bottom, 0px) + 16px);
    display: inline-grid; grid-template-columns: repeat(${PAGES.length + (OTHERS.length ? 1 : 0)}, auto); padding: 3px; border-radius: 999px; background: rgba(26, 19, 16, .88);
    box-shadow: 0 8px 24px -10px rgba(26, 19, 16, .5); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
    transition: opacity .3s cubic-bezier(0.23, 1, 0.32, 1), transform .3s cubic-bezier(0.23, 1, 0.32, 1); }
  .variant { pointer-events: none; } /* only its buttons catch touches, so the pill never blocks what is behind its gaps */
  .variant button { pointer-events: auto; }
  .variant[hidden], .variant.away { display: inline-grid; opacity: 0; transform: translateY(8px); pointer-events: none; }
  .variant[hidden] button, .variant.away button { pointer-events: none; }
  .variant .vt { position: absolute; top: 3px; bottom: 3px; left: var(--vl, 3px); width: var(--vw, 0); border-radius: 999px; background: #F97316; } /* placed on its button by label(): the names differ in width */
  .variant button { position: relative; height: 32px; padding: 0 14px; border: 0; border-radius: 999px; background: transparent; color: #FDF5E9;
    font: 600 13px Inter, "Noto Sans Devanagari", "Noto Sans Bengali", "Noto Sans Gujarati", "Noto Sans Tamil", "Noto Sans Telugu", "Noto Sans Kannada", system-ui, sans-serif; white-space: nowrap; cursor: pointer; }
  .variant button:focus-visible { outline: 2px solid #F97316; outline-offset: 2px; }
  .variant .vo svg { margin-left: 4px; vertical-align: 1px; transition: transform .15s cubic-bezier(0.23, 1, 0.32, 1); }
  .variant .vo[aria-expanded="true"] svg { transform: rotate(180deg); }
  /* the Others menu opens upwards from the tab, from its bottom-right corner: 150ms, scale .96 and fade */
  .variant .vmenu { position: absolute; right: 0; bottom: calc(100% + 8px); min-width: 176px; padding: 6px; border-radius: 16px; background: rgba(26, 19, 16, .95);
    box-shadow: 0 16px 40px -12px rgba(26, 19, 16, .6); pointer-events: auto; transform-origin: bottom right; opacity: 0; transform: scale(.96);
    transition: opacity .15s cubic-bezier(0.23, 1, 0.32, 1), transform .15s cubic-bezier(0.23, 1, 0.32, 1); }
  .variant .vmenu.on { opacity: 1; transform: none; }
  .variant .vmenu button { display: flex; width: 100%; height: 40px; align-items: center; justify-content: space-between; gap: 12px; padding: 0 12px; border-radius: 10px; font-size: 14px; text-align: left; }
  .variant .vmenu button[aria-checked="true"] { color: #FDBA74; }
  .variant .vmenu button[aria-checked="true"]::after { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #F97316; }
  @media (hover: hover) and (pointer: fine) { .variant .vmenu button:hover { background: rgba(253, 245, 233, .1); } }
  /* a phone: a compact pill, 28px tall with 12px labels, tucked closer to the edge; six labels fit in 390 */
  @media (max-width: 767px) { .variant { padding: 2px; bottom: calc(env(safe-area-inset-bottom, 0px) + 12px); }
    .variant .vt { top: 2px; bottom: 2px; }
    .variant button { height: 24px; padding: 0 7px; font-size: 12px; } .variant .vmenu button { height: 40px; font-size: 14px; }
    /* Indian scripts run wider than English: tighter, so four names still fit in 390 */
    :root:not([lang="en"]) .variant button { padding: 0 4px; font-size: 11px; } :root:not([lang="en"]) .variant .vmenu button { padding: 0 12px; font-size: 14px; } }
  @media (prefers-reduced-motion: reduce) { .variant, .variant .vt, .variant .vmenu, .variant .vo svg { transition: none; } }`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);
  const el = document.createElement("div");
  el.className = "variant"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Version"); 
  let away = false;
  const inert = () => { el.inert = el.hidden || away; };
  const show = on => { el.hidden = !on; inert(); };
  show(!framed);
  document.body.appendChild(el);
  /* the orange pill sits on the current page's button; the names differ in width, so it is measured, again once the fonts are in */
  const place = () => { const b = el.querySelector('[aria-pressed="true"]'); if (!b) return; el.style.setProperty("--vl", b.offsetLeft + "px"); el.style.setProperty("--vw", b.offsetWidth + "px"); };
  const name = (v, f, n) => v[f.replace(".html", "")] || n;
  const CHEV = '<svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5L5 3.5l3 3" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  /* the Others tab reads "Others", or the mode you are on */
  const label = () => { const v = window.RupyonLang ? RupyonLang.words(document.documentElement.lang).versions : {};
    const cur = OTHERS.find(([f]) => f === file);
    el.innerHTML = `<span class="vt" aria-hidden="true"></span>` + PAGES.map(([f, n], i) => `<button type="button" data-page="${f}" aria-pressed="${i === here}">${name(v, f, n)}</button>`).join("")
      + (OTHERS.length ? `<button type="button" class="vo" aria-pressed="${inOthers}" aria-haspopup="menu" aria-expanded="false" aria-controls="vmenu">${cur ? name(v, ...cur) : (v.others || "Others")}${CHEV}</button>`
      + `<div class="vmenu" id="vmenu" role="menu" hidden>${OTHERS.map(([f, n]) => `<button type="button" role="menuitemradio" data-page="${f}" aria-checked="${f === file}">${name(v, f, n)}</button>`).join("")}</div>` : "");
    place(); };
  label();
  if (document.fonts) document.fonts.ready.then(place);
  addEventListener("resize", place);
  new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  try { localStorage.setItem("rupyon-site", file); } catch (e) {}

  /* the pill steps aside while the Start button (or the risk line under it) is within 120px of the bottom of the screen, in the footer,
     and while the page is being read downwards (it comes back on the way up), so it never sits on a page's own buttons for long */
  let queued = false, lastY = scrollY, down = false;
  const check = () => { queued = false; const H = innerHeight, y = scrollY;
    if (Math.abs(y - lastY) > 6) { down = y > lastY && y > 120; lastY = y; }
    const hit = [...document.querySelectorAll("#start .btn, #start .risk")].some(n => { const r = n.getBoundingClientRect(); return r.top < H && r.bottom > H - 120; });
    const f = document.querySelector("footer"), inFooter = !!f && f.getBoundingClientRect().top < H;
    away = (hit || inFooter || down) && !el.querySelector(".vo[aria-expanded=\"true\"]"); el.classList.toggle("away", away); inert(); };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  addEventListener("scroll", queue, { passive: true }); addEventListener("resize", queue); queue();

  const menu = () => el.querySelector(".vmenu"), tab = () => el.querySelector(".vo");
  const openMenu = on => { const m = menu(), t = tab(); if (!m) return; t.setAttribute("aria-expanded", String(on));
    if (on) { m.hidden = false; requestAnimationFrame(() => m.classList.add("on")); (m.querySelector('[aria-checked="true"]') || m.firstElementChild).focus(); }
    else { m.classList.remove("on"); m.hidden = true; } };
  document.addEventListener("pointerdown", e => { if (!el.contains(e.target)) openMenu(false); });
  el.addEventListener("keydown", e => { if (!menu()) return; if (e.key === "Escape" && !menu().hidden) { openMenu(false); tab().focus(); }
    const items = [...menu().children], k = items.indexOf(document.activeElement); if (k < 0) return;
    const n = { ArrowDown: (k + 1) % items.length, ArrowUp: (k - 1 + items.length) % items.length }[e.key]; if (n != null) { e.preventDefault(); items[n].focus(); } });
  el.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("vo")) { openMenu(menu().hidden); return; }
    if (b.dataset.page === file) { openMenu(false); return; }
    try { localStorage.setItem("rupyon-site", b.dataset.page); } catch (err) {}
    if (framed) window.parent.postMessage({ rupyonSite: b.dataset.page }, "*"); // the presenting page swaps the frame
    else location.href = b.dataset.page + location.hash;
  });
  /* the presenting page says when it has stepped aside (a phone) and this page should show its own switch */
  addEventListener("message", e => { const m = e.data && e.data.rupyon; if (m && "showSwitch" in m) show(m.showSwitch); });
})();
