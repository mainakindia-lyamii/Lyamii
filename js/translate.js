/* Lyamii website translation (English to Italian, French, Spanish, Russian, German,
   Chinese, Japanese and Portuguese). Text is translated through api/translate.php. */
(function () {
  "use strict";
  var LANGS = { en: "English", it: "Italiano", fr: "Français", es: "Español", ru: "Русский", de: "Deutsch", zh: "中文", ja: "日本語", pt: "Português" };
  var HL = { en: "en", it: "it", fr: "fr", es: "es", ru: "ru", de: "de", zh: "zh-CN", ja: "ja", pt: "pt" };
  var KEY = "lyamii-lang", SRC = (document.currentScript || {}).src || "",
      API = (SRC ? SRC.replace(/js\/translate\.js.*$/, "") : "") + "api/translate.php"; /* also right on pages inside /festivals */
  var MSG = {
    translating: "Translating\u2026", auto: "Translated automatically. Some wording may differ.",
    off: "Translation isn\u2019t switched on yet. Showing English.", fail: "We couldn\u2019t translate this page right now. Showing English."
  };

  function store(k, v) { try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { return null; } }
  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS[q]) { store(KEY, q); return q; }
    var s = store(KEY); return (s && LANGS[s]) ? s : "en";
  }
  var lang = pickLang();

  /* ---- language menu (works on every page) ---- */
  var ll = document.getElementById("ll");
  if (ll) { ll.textContent = lang.toUpperCase(); }
  Array.prototype.forEach.call(document.querySelectorAll("#lm [data-lang]"), function (b) { b.classList.toggle("on", b.getAttribute("data-lang") === lang); });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#lm [data-lang]");
    if (!b) { return; }
    e.preventDefault(); e.stopImmediatePropagation();
    var l = b.getAttribute("data-lang"), m = document.getElementById("lm"); if (m) { m.hidden = true; }
    if (l === lang) { return; }
    store(KEY, l);
    if (window.history && history.replaceState) { var u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(null, "", u.toString()); }
    location.reload();
  }, true);

  /* Show the language button only when the server has a translation key. */
  fetch(API).then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.configured) { document.documentElement.classList.add("tr-on"); }
  }).catch(function () {});

  if (lang === "en") { return; }
  document.documentElement.lang = HL[lang];

  /* ---- toast ---- */
  var toast = document.createElement("div"); toast.id = "tr-toast"; toast.setAttribute("role", "status"); toast.setAttribute("translate", "no");
  document.body.appendChild(toast);
  var toastT;
  function say(t, ms) { clearTimeout(toastT); toast.textContent = t; toast.style.display = "block"; if (ms) { toastT = setTimeout(function () { toast.style.display = "none"; }, ms); } }

  /* ---- what to translate ---- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1, PRE: 1, SVG: 1, CANVAS: 1, IFRAME: 1, HEAD: 1, TITLE: 1 };
  var INLINE = { A: 1, B: 1, STRONG: 1, EM: 1, I: 1, SMALL: 1, BR: 1, SPAN: 1, U: 1, MARK: 1, SUB: 1, SUP: 1 };
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  var ALLOW = { A: ["href", "target", "rel", "class", "data-tour", "data-enq", "data-soon"], SPAN: ["class"], B: [], STRONG: [], EM: [], I: [], SMALL: [], BR: [], U: [], MARK: [], SUB: [], SUP: [] };
  function plain(s) {
    var t = s.trim();
    return /[A-Za-z\u00C0-\u024F]{2}/.test(t) && !/^(https?:|www\.)/i.test(t) && !/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(t) && !/^\+?[\d\s()-]+$/.test(t);
  }
  function skipEl(el) { return SKIP[el.tagName.toUpperCase()] || (el.closest && el.closest('[translate="no"],.notranslate,#tr-toast')); }
  function safeInline(el) {
    var all = el.querySelectorAll("*"), i;
    for (i = 0; i < all.length; i++) { if (!INLINE[all[i].tagName.toUpperCase()] || all[i].hasAttribute("id")) { return false; } }
    return true;
  }
  var done = new WeakMap(), attrDone = new WeakMap();
  function collect(root) {
    var units = [];
    (function walk(el) {
      if (skipEl(el)) { return; }
      var c, hasText = false, hasEl = false, i, a;
      for (i = 0; i < ATTRS.length; i++) {
        a = ATTRS[i];
        if (el.hasAttribute(a)) { var v = el.getAttribute(a), d = attrDone.get(el); if (plain(v) && !(d && d[a] === v)) { units.push({ el: el, a: a, t: v.trim() }); } }
      }
      for (c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3 && plain(c.nodeValue)) { hasText = true; } else if (c.nodeType === 1) { hasEl = true; }
      }
      if (hasText && hasEl && el !== document.body && safeInline(el)) {
        var dn = done.get(el);
        if (!(dn && dn.out === el.innerHTML)) { units.push({ el: el, h: true, t: el.innerHTML.trim() }); }
        return;
      }
      for (c = el.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) { var dn2 = done.get(c); if (plain(c.nodeValue) && !(dn2 && dn2.out === c.nodeValue)) { units.push({ n: c, t: c.nodeValue.trim() }); } }
        else if (c.nodeType === 1) { walk(c); }
      }
    })(root);
    return units;
  }
  function sanitize(html) {
    var d = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html");
    (function clean(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) { return; }
        if (c.nodeType !== 1) { n.removeChild(c); return; }
        var al = ALLOW[c.tagName];
        if (!al) { n.replaceChild(document.createTextNode(c.textContent), c); return; }
        Array.prototype.slice.call(c.attributes).forEach(function (at) { if (al.indexOf(at.name) < 0) { c.removeAttribute(at.name); } });
        if (c.tagName === "A" && /^\s*javascript:/i.test(c.getAttribute("href") || "")) { c.removeAttribute("href"); }
        clean(c);
      });
    })(d.body);
    return d.body.innerHTML;
  }

  /* ---- cache and requests ---- */
  var MEMKEY = "lyamii-tr-" + lang, mem = {};
  try { mem = JSON.parse(store(MEMKEY) || "{}") || {}; } catch (e) { mem = {}; }
  function ck(u) { return (u.h ? "h:" : "t:") + u.t; }
  var saveT;
  function saveMem() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { try { var s = JSON.stringify(mem); if (s.length < 1500000) { store(MEMKEY, s); } } catch (e) { /* storage full */ } }, 600);
  }
  function post(items) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target: lang, items: items }) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: "bad_response" }; }); });
  }
  function fetchAll(units) {
    var need = {}, list = [], i;
    for (i = 0; i < units.length; i++) { var k = ck(units[i]); if (mem[k] === undefined && !need[k]) { need[k] = 1; list.push({ k: k, t: units[i].t, h: units[i].h ? 1 : 0 }); } }
    if (!list.length) { return Promise.resolve(true); }
    var batches = [], cur = [], chars = 0;
    list.forEach(function (x) { if (cur.length >= 40 || chars + x.t.length > 7000) { batches.push(cur); cur = []; chars = 0; } cur.push(x); chars += x.t.length; });
    if (cur.length) { batches.push(cur); }
    var idx = 0, failed = null;
    function worker() {
      if (idx >= batches.length || failed) { return Promise.resolve(); }
      var b = batches[idx++];
      return post(b.map(function (x) { return { t: x.t, h: x.h }; })).then(function (j) {
        if (!j || !j.ok) { failed = (j && j.error) || "fail"; return; }
        b.forEach(function (x, n) { if (j.t[n]) { mem[x.k] = j.t[n]; } });
        saveMem();
        say(MSG.translating + " " + Math.min(100, Math.round(idx / batches.length * 100)) + "%");
      }).catch(function () { failed = "network"; }).then(worker);
    }
    return Promise.all([worker(), worker(), worker()]).then(function () { return failed ? failed : true; });
  }
  function apply(units) {
    units.forEach(function (u) {
      var tr = mem[ck(u)]; if (tr === undefined) { return; }
      if (u.n) {
        var m = u.n.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/), v = m[1] + tr + m[2]; done.set(u.n, { out: v }); u.n.nodeValue = v;
      } else if (u.a) {
        var d = attrDone.get(u.el) || {}; d[u.a] = tr; attrDone.set(u.el, d); u.el.setAttribute(u.a, tr);
      } else {
        var h = sanitize(tr); done.set(u.el, { out: h }); u.el.innerHTML = h; done.set(u.el, { out: u.el.innerHTML });
      }
    });
  }
  function prep() {
    Array.prototype.forEach.call(document.querySelectorAll("option:not([value])"), function (o) { o.setAttribute("value", o.textContent.trim()); });
  }

  /* ---- run, and keep up with content that scripts add later ---- */
  var busy = false, again = false, off = false, obs, tm, titleDone = null, titleSrc = document.title;
  function run() {
    if (off) { return; }
    if (busy) { again = true; return; }
    busy = true; prep();
    var units = collect(document.body);
    if (!titleDone || document.title !== titleDone) { titleSrc = document.title; units.push({ title: true, t: titleSrc.trim() }); }
    var needNet = units.some(function (u) { return mem[ck(u)] === undefined; });
    if (needNet) { say(MSG.translating); }
    fetchAll(units).then(function (res) {
      if (res !== true) {
        off = true; if (obs) { obs.disconnect(); }
        store(KEY, "en"); document.documentElement.lang = "en";
        say(res === "not_configured" ? MSG.off : MSG.fail, 6000);
        return;
      }
      var real = units.filter(function (u) { return !u.title; });
      apply(real);
      var tu = units.filter(function (u) { return u.title; })[0];
      if (tu && mem[ck(tu)] !== undefined) { document.title = mem[ck(tu)]; titleDone = document.title; }
      if (needNet) { say(MSG.auto, 4500); } else { toast.style.display = "none"; }
    }).then(function () {
      busy = false; if (obs) { obs.takeRecords(); }
      if (again) { again = false; run(); }
    });
  }
  function start() {
    run();
    obs = new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(run, 220); });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", start); } else { start(); }
  window.LYAMII_TRANSLATE = { lang: lang, run: run };
})();
