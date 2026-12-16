/* Lyamii website translation: 100 languages, chosen from a button in the footer (and the header menu).
   Two ways to translate, chosen automatically:
     1. If api/translate.php has a DeepL or Google Cloud key, text is translated and cached on our server.
     2. Otherwise the free Google Translate website widget is used (no key, no account needed).
   Add or remove a language in LIST below and in $LANGS in api/translate.php. Format: code, name in its own script, English name, [rtl]. */
(function () {
  "use strict";
  var LIST = [
    ["en","English","English"],["zh","中文（简体）","Chinese (Simplified)"],["zh-TW","中文（繁體）","Chinese (Traditional)"],["hi","हिन्दी","Hindi"],
    ["es","Español","Spanish"],["fr","Français","French"],["ar","العربية","Arabic",1],["bn","বাংলা","Bengali"],["pt","Português","Portuguese"],
    ["ru","Русский","Russian"],["ur","اردو","Urdu",1],["id","Bahasa Indonesia","Indonesian"],["de","Deutsch","German"],["ja","日本語","Japanese"],
    ["pa","ਪੰਜਾਬੀ","Punjabi"],["mr","मराठी","Marathi"],["te","తెలుగు","Telugu"],["tr","Türkçe","Turkish"],["ta","தமிழ்","Tamil"],
    ["vi","Tiếng Việt","Vietnamese"],["ko","한국어","Korean"],["it","Italiano","Italian"],["th","ไทย","Thai"],["gu","ગુજરાતી","Gujarati"],
    ["fa","فارسی","Persian",1],["pl","Polski","Polish"],["uk","Українська","Ukrainian"],["kn","ಕನ್ನಡ","Kannada"],["ml","മലയാളം","Malayalam"],
    ["or","ଓଡ଼ିଆ","Odia"],["my","မြန်မာ","Burmese"],["nl","Nederlands","Dutch"],["ro","Română","Romanian"],["el","Ελληνικά","Greek"],
    ["hu","Magyar","Hungarian"],["cs","Čeština","Czech"],["sv","Svenska","Swedish"],["he","עברית","Hebrew",1],["sw","Kiswahili","Swahili"],
    ["ne","नेपाली","Nepali"],["si","සිංහල","Sinhala"],["km","ខ្មែរ","Khmer"],["ms","Bahasa Melayu","Malay"],["fil","Filipino","Filipino"],
    ["af","Afrikaans","Afrikaans"],["am","አማርኛ","Amharic"],["az","Azərbaycan","Azerbaijani"],["be","Беларуская","Belarusian"],["bg","Български","Bulgarian"],
    ["bs","Bosanski","Bosnian"],["ca","Català","Catalan"],["ceb","Cebuano","Cebuano"],["cy","Cymraeg","Welsh"],["da","Dansk","Danish"],
    ["eo","Esperanto","Esperanto"],["et","Eesti","Estonian"],["eu","Euskara","Basque"],["fi","Suomi","Finnish"],["fy","Frysk","Frisian"],
    ["ga","Gaeilge","Irish"],["gd","Gàidhlig","Scottish Gaelic"],["gl","Galego","Galician"],["ha","Hausa","Hausa"],["hr","Hrvatski","Croatian"],
    ["ht","Kreyòl ayisyen","Haitian Creole"],["hy","Հայերեն","Armenian"],["ig","Igbo","Igbo"],["is","Íslenska","Icelandic"],["jv","Basa Jawa","Javanese"],
    ["ka","ქართული","Georgian"],["kk","Қазақ тілі","Kazakh"],["ku","Kurdî","Kurdish"],["ky","Кыргызча","Kyrgyz"],["lb","Lëtzebuergesch","Luxembourgish"],
    ["lo","ລາວ","Lao"],["lt","Lietuvių","Lithuanian"],["lv","Latviešu","Latvian"],["mg","Malagasy","Malagasy"],["mi","Māori","Maori"],
    ["mk","Македонски","Macedonian"],["mn","Монгол","Mongolian"],["mt","Malti","Maltese"],["ny","Chichewa","Chichewa"],["ps","پښتو","Pashto",1],
    ["sd","سنڌي","Sindhi",1],["sk","Slovenčina","Slovak"],["sl","Slovenščina","Slovenian"],["sn","chiShona","Shona"],["so","Soomaali","Somali"],
    ["sq","Shqip","Albanian"],["sr","Српски","Serbian"],["st","Sesotho","Sesotho"],["su","Basa Sunda","Sundanese"],["tg","Тоҷикӣ","Tajik"],
    ["tk","Türkmen","Turkmen"],["uz","Oʻzbek","Uzbek"],["xh","isiXhosa","Xhosa"],["yi","ייִדיש","Yiddish",1],["yo","Yorùbá","Yoruba"],["zu","isiZulu","Zulu"]
  ];
  var LANGS = {}, RTL = {}, HL = { zh: "zh-CN", "zh-TW": "zh-TW" };
  LIST.forEach(function (x) { LANGS[x[0]] = x[1]; if (x[3]) { RTL[x[0]] = 1; } });
  var KEY = "lyamii-lang", API = "api/translate.php";
  var MSG = {
    translating: "Translating\u2026", auto: "Translated automatically. Some wording may differ.",
    off: "Translation isn\u2019t switched on yet. Showing English.", google: "Translated automatically by Google. Some wording may differ.",
    gfail: "The translator couldn\u2019t load (an ad blocker may be stopping it). Showing English.", fail: "We couldn\u2019t translate this page right now. Showing English."
  };

  function store(k, v) { try { if (v === undefined) { return localStorage.getItem(k); } localStorage.setItem(k, v); } catch (e) { return null; } }
  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && LANGS[q]) { store(KEY, q); return q; }
    var s = store(KEY); return (s && LANGS[s]) ? s : "en";
  }
  var lang = pickLang();

  /* ---- choosing a language ---- */
  function choose(l) {
    if (!LANGS[l] || l === lang) { return; }
    store(KEY, l);
    if (window.history && history.replaceState) { var u = new URL(location.href); u.searchParams.delete("lang"); history.replaceState(null, "", u.toString()); }
    location.reload();
  }

  /* Header menu (the nine most requested languages) plus a "More languages" entry. */
  var ll = document.getElementById("ll"), lm = document.getElementById("lm");
  if (ll) { ll.textContent = lang.toUpperCase(); }
  if (lm) {
    lm.classList.add("notranslate");
    var more = document.createElement("button");
    more.type = "button"; more.className = "lmore"; more.setAttribute("data-more", "1"); more.textContent = "🌐 100 languages…";
    lm.appendChild(more);
  }
  Array.prototype.forEach.call(document.querySelectorAll("#lm [data-lang]"), function (b) { b.classList.toggle("on", b.getAttribute("data-lang") === lang); });

  /* ---- footer button and the 100-language picker ---- */
  var css = document.createElement("style");
  css.textContent =
    ".lang-foot{display:inline-flex;align-items:center;gap:8px;margin:0 0 14px;padding:9px 18px;border:1px solid rgba(255,255,255,.35);border-radius:999px;background:rgba(255,255,255,.06);color:#fff;font-weight:600;font-size:13px;line-height:1;font-family:inherit;cursor:pointer;transition:background .2s,border-color .2s}" +
    ".lang-foot:hover,.lang-foot:focus-visible{background:rgba(255,255,255,.16);border-color:#fff}.lang-foot b{font-weight:600;opacity:.75}" +
    ".footlang{text-align:center;margin-top:22px}.footlang+.copy{margin-top:0}" +
    "#langdlg{border:0;border-radius:18px;padding:0;width:min(760px,94vw);max-height:86vh;color:var(--text,#16201b);background:var(--card,#fff);box-shadow:0 24px 70px rgba(0,0,0,.4)}" +
    "#langdlg::backdrop{background:rgba(8,14,11,.6)}#langdlg[open]{display:flex;flex-direction:column}" +
    "#langdlg .lh{display:flex;align-items:center;gap:12px;padding:18px 20px 12px}#langdlg .lh h3{margin:0;font-size:18px;flex:1}" +
    "#langdlg .lx{border:0;background:none;font-size:20px;cursor:pointer;color:inherit;padding:4px 8px}" +
    "#langdlg .ls{box-sizing:border-box;width:calc(100% - 40px);margin:0 20px 12px;padding:11px 14px;border:1px solid rgba(128,128,128,.4);border-radius:10px;font:inherit;font-size:15px;background:transparent;color:inherit}" +
    "#langdlg .lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:6px;padding:0 20px 18px;overflow:auto;margin:0;list-style:none}" +
    "#langdlg .lg button{width:100%;text-align:left;display:flex;flex-direction:column;gap:1px;padding:9px 12px;border:1px solid rgba(128,128,128,.25);border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer}" +
    "#langdlg .lg button:hover,#langdlg .lg button:focus-visible{border-color:var(--green,#1f7a4d);background:rgba(31,122,77,.08)}" +
    "#langdlg .lg button.on{border-color:var(--green,#1f7a4d);box-shadow:inset 0 0 0 1px var(--green,#1f7a4d)}" +
    "#langdlg .lg strong{font-size:15px;font-weight:600}#langdlg .lg small{font-size:12px;opacity:.65}" +
    "#langdlg .lnone{padding:0 20px 20px;margin:0;opacity:.7;display:none}" +
    "#langdlg .lnote{padding:10px 20px 14px;margin:0;font-size:12px;opacity:.65;border-top:1px solid rgba(128,128,128,.2)}" +
    ".lmenu .lmore{border-top:1px solid rgba(128,128,128,.25);font-weight:600}";
  document.head.appendChild(css);

  var dlg = null, search = null, items = [];
  function buildDialog() {
    if (dlg) { return dlg; }
    dlg = document.createElement("dialog"); dlg.id = "langdlg"; dlg.setAttribute("translate", "no"); dlg.className = "notranslate"; dlg.setAttribute("aria-labelledby", "langdlg-t");
    dlg.innerHTML = '<div class="lh"><h3 id="langdlg-t">Choose your language · ' + LIST.length + ' languages</h3><button type="button" class="lx" aria-label="Close">✕</button></div>' +
      '<input class="ls" type="search" placeholder="Search your language…" aria-label="Search languages" autocomplete="off">' +
      '<ul class="lg"></ul><p class="lnone">No language found. Try another spelling.</p>' +
      '<p class="lnote">Pages are translated automatically as you browse. Some wording may differ from the English original.</p>';
    var ul = dlg.querySelector(".lg");
    LIST.forEach(function (x) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.setAttribute("data-pick", x[0]); b.setAttribute("lang", x[0]);
      if (x[0] === lang) { b.className = "on"; b.setAttribute("aria-current", "true"); }
      b.innerHTML = "<strong></strong><small></small>";
      b.firstChild.textContent = x[1]; b.lastChild.textContent = x[2];
      li.appendChild(b); ul.appendChild(li);
      items.push({ li: li, q: (x[1] + " " + x[2] + " " + x[0]).toLowerCase() });
    });
    search = dlg.querySelector(".ls");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase(), n = 0;
      items.forEach(function (it) { var ok = !q || it.q.indexOf(q) > -1; it.li.hidden = !ok; if (ok) { n++; } });
      dlg.querySelector(".lnone").style.display = n ? "none" : "block";
    });
    dlg.addEventListener("click", function (e) {
      if (e.target === dlg || e.target.closest(".lx")) { dlg.close(); return; }
      var b = e.target.closest("[data-pick]"); if (b) { dlg.close(); choose(b.getAttribute("data-pick")); }
    });
    document.body.appendChild(dlg);
    return dlg;
  }
  function openPicker() {
    var d = buildDialog(), m = document.getElementById("lm"); if (m) { m.hidden = true; }
    if (!d.open) { d.showModal(); }
    search.value = ""; search.dispatchEvent(new Event("input"));
    var cur = d.querySelector(".lg .on"); if (cur && cur.scrollIntoView) { cur.scrollIntoView({ block: "center" }); }
    search.focus({ preventScroll: true });
  }
  function addFooterButton() {
    var copy = document.querySelector("footer .copy"); if (!copy || document.getElementById("lang-foot")) { return; }
    var wrap = document.createElement("div"); wrap.className = "footlang notranslate"; wrap.setAttribute("translate", "no");
    wrap.innerHTML = '<button type="button" id="lang-foot" class="lang-foot" aria-haspopup="dialog"><span aria-hidden="true">🌐</span> <span class="lf-name"></span> <b>· ' + LIST.length + ' languages</b></button>';
    wrap.querySelector(".lf-name").textContent = LANGS[lang];
    copy.parentNode.insertBefore(wrap, copy);
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", addFooterButton); } else { addFooterButton(); }

  document.addEventListener("click", function (e) {
    var t = e.target; if (!t || !t.closest) { return; }
    if (t.closest("#lang-foot") || t.closest("#lm [data-more]")) { e.preventDefault(); e.stopImmediatePropagation(); openPicker(); return; }
    var b = t.closest("#lm [data-lang]");
    if (!b) { return; }
    e.preventDefault(); e.stopImmediatePropagation();
    var m = document.getElementById("lm"); if (m) { m.hidden = true; }
    choose(b.getAttribute("data-lang"));
  }, true);

  /* ---- which translator to use ---- */
  /* Google widget codes that differ from ours. */
  var GT = { zh: "zh-CN", "zh-TW": "zh-TW", he: "iw", jv: "jw", fil: "tl" };
  function setGT(v) {
    /* The widget reads (and sometimes writes) a "googtrans" cookie on the host and on the parent domain. */
    var h = location.hostname, bare = h.replace(/^www\./, ""), doms = ["", h, "." + bare], exp = v ? "" : ";expires=Thu, 01 Jan 1970 00:00:00 GMT";
    doms.forEach(function (d) { document.cookie = "googtrans=" + (v || "") + ";path=/" + (d && d.indexOf(".") > -1 ? ";domain=" + d : "") + exp; });
  }
  var mode = fetch(API).then(function (r) { return r.json(); })
    .then(function (j) { return (j && j.configured) ? "api" : "widget"; })
    .catch(function () { return "widget"; });
  document.documentElement.classList.add("tr-on");

  if (lang === "en") { setGT(""); return; }
  document.documentElement.lang = HL[lang] || lang;
  if (RTL[lang]) { document.documentElement.dir = "rtl"; }

  /* ---- toast ---- */
  var toast = document.createElement("div"); toast.id = "tr-toast"; toast.setAttribute("role", "status"); toast.setAttribute("translate", "no"); toast.className = "notranslate";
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

  /* ---- free Google Translate widget (used when the server has no key) ---- */
  function startWidget() {
    var st = document.createElement("style");
    st.textContent = "#gt-el,.goog-te-banner-frame,iframe.skiptranslate,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame,.goog-tooltip,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,.VIpgJd-yAWNEb-L7lbkb{display:none!important}" +
      "body{top:0!important;position:static!important}.goog-text-highlight,font[style]{background:none!important;box-shadow:none!important}";
    document.head.appendChild(st);
    var el = document.createElement("div"); el.id = "gt-el"; document.body.appendChild(el);
    setGT("/en/" + (GT[lang] || lang));
    var failT = setTimeout(fail, 15000);
    function fail() {
      clearTimeout(failT); setGT(""); store(KEY, "en");
      document.documentElement.lang = "en"; document.documentElement.removeAttribute("dir");
      say(MSG.gfail, 7000);
    }
    window.lyamiiGTInit = function () {
      try {
        new window.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "gt-el");
        clearTimeout(failT); say(MSG.google, 4500);
      } catch (e) { fail(); }
    };
    var sc = document.createElement("script");
    sc.src = "https://translate.google.com/translate_a/element.js?cb=lyamiiGTInit"; sc.async = true; sc.onerror = fail;
    document.head.appendChild(sc);
  }

  function begin() {
    mode.then(function (m) { if (m === "api") { start(); } else { startWidget(); } });
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", begin); } else { begin(); }
  window.LYAMII_TRANSLATE = { lang: lang, run: run, mode: mode };
})();
