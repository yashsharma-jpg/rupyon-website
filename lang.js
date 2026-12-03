/* The site's languages: the eight the app speaks, their words (one file each in words/, loaded after this one), the choice (remembered
   on this device) and the language menu in every page's bar. A page mounts the menu with RupyonLang.mount(el), reads its words with
   RupyonLang.words() and redraws on the "rupyon:lang" event. A page with words of its own adds them with RupyonLang.extend(code, {...}). A word missing in a language falls back to English. */
window.RupyonLang = (() => {
  const LANGS = ["en", "hi", "mr", "gu", "ta", "te", "kn", "bn"];
  const PACKS = {};
  const merge = (base, over) => {
    if (over == null) return base;
    if (typeof base !== "object" || Array.isArray(base) || typeof over !== "object") return over;
    const out = { ...base }; for (const k in over) out[k] = merge(base[k], over[k]); return out;
  };
  const cache = {};
  const add = (code, pack) => { PACKS[code] = pack; for (const k in cache) delete cache[k]; };
  /* a page's own words, loaded after the core files (words/others/<page>.<language>.js): merged into that language */
  const extend = (code, part) => { PACKS[code] = merge(PACKS[code] || {}, part); for (const k in cache) delete cache[k]; };
  const has = code => LANGS.includes(code) && !!PACKS[code];
  let code = "en";
  try { const s = localStorage.getItem("rupyon-lang"); if (s && LANGS.includes(s)) code = s; } catch (e) {}
  const words = (c = code) => cache[c] || (cache[c] = c === "en" ? PACKS.en : merge(PACKS.en, PACKS[c]));

  /* whole sentences with {placeholders}; plurals by Intl.PluralRules, dates by Intl.DateTimeFormat, Latin digits everywhere */
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
  const count = (forms, n, vars = {}, w = words()) => fill(forms[new Intl.PluralRules(w.locale).select(n)] || forms.other, { n, ...vars });
  const month = (ym, w = words()) => new Intl.DateTimeFormat(w.locale, { month: w.month, year: "numeric", numberingSystem: "latn", timeZone: "UTC" }).format(new Date(ym + "-15T12:00Z"));
  const percent = (x, w = words()) => new Intl.NumberFormat(w.locale, { style: "percent", numberingSystem: "latn" }).format(x);

  const menus = [];
  function set(c, opts = {}) {
    if (!has(c)) c = "en";
    const changed = c !== code; code = c;
    document.documentElement.lang = c;
    try { localStorage.setItem("rupyon-lang", c); } catch (e) {}
    menus.forEach(m => m.sync());
    if (changed || opts.force) dispatchEvent(new CustomEvent("rupyon:lang", { detail: c }));
  }

  /* the menu: a button with the language's own name, and a list of all eight, each in its own script. It opens below the button
     from its top-right corner (150ms, scale .96 and fade), closes on a pick, Escape, a click outside or focus leaving; arrows,
     Home and End move through the list. A pick on the presenting page (index.html) goes to its frames through onPick */
  const ICON = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 3.5h6M5 2v1.5M3.5 3.5c.4 2.2 1.9 4 3.8 4.9M6.8 3.5C6.4 5.9 4.8 7.9 2.5 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 14l3-7 3 7M9 12h4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CHEV = `<svg class="lp-chev" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2.5 4l2.5 2.5L7.5 4" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const CHECK = `<svg class="lp-check" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.2l2.6 2.6L11 4.4" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let uid = 0;
  function mount(host, opts = {}) {
    if (!host) return;
    const id = "lp-" + (++uid), avail = LANGS.filter(has);
    host.classList.add("lang-pick");
    host.innerHTML = `<button type="button" class="lp-btn" aria-haspopup="menu" aria-expanded="false" aria-controls="${id}">${ICON}<span class="lp-cur"></span>${CHEV}</button>`
      + `<div class="lp-menu" id="${id}" role="menu" hidden>${avail.map(c => `<button type="button" role="menuitemradio" data-lang="${c}" lang="${c}" tabindex="-1"><span>${PACKS[c].name}</span>${CHECK}</button>`).join("")}</div>`;
    const btn = host.querySelector(".lp-btn"), menu = host.querySelector(".lp-menu"), items = [...menu.children];
    let current = opts.value || code;
    const sync = () => { if (!opts.onPick) current = code;
      const cur = host.querySelector(".lp-cur"); cur.textContent = PACKS[current].name; cur.lang = current;
      btn.setAttribute("aria-label", `${words(current).sections.langPick} · ${PACKS[current].name}`);
      items.forEach(b => b.setAttribute("aria-checked", String(b.dataset.lang === current))); };
    const open = () => { menu.hidden = false; btn.setAttribute("aria-expanded", "true"); requestAnimationFrame(() => menu.classList.add("on"));
      (items.find(b => b.dataset.lang === current) || items[0]).focus(); };
    const close = (focus = true) => { if (menu.hidden) return; menu.classList.remove("on"); btn.setAttribute("aria-expanded", "false");
      menu.hidden = true; if (focus) btn.focus(); };
    btn.addEventListener("click", () => menu.hidden ? open() : close());
    btn.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); open(); } });
    menu.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (!b) return; close();
      if (opts.onPick) { current = b.dataset.lang; sync(); opts.onPick(current); } else set(b.dataset.lang); });
    menu.addEventListener("keydown", e => { const k = items.indexOf(document.activeElement);
      const n = { ArrowDown: (k + 1) % items.length, ArrowUp: (k - 1 + items.length) % items.length, Home: 0, End: items.length - 1 }[e.key];
      if (n != null) { e.preventDefault(); items[n].focus(); } else if (e.key === "Escape") { e.preventDefault(); close(); } else if (e.key === "Tab") close(false); });
    document.addEventListener("pointerdown", e => { if (!host.contains(e.target)) close(false); });
    host.addEventListener("focusout", e => { if (!host.contains(e.relatedTarget) && e.relatedTarget) close(false); });
    const m = { sync, close, set value(v) { current = v; sync(); } }; menus.push(m); sync();
    return m;
  }

  return { LANGS, add, extend, has, words, set, mount, fill, count, month, percent, get code() { return code; } };
})();
