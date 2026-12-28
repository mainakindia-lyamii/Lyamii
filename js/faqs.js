/* FAQs: accordion, live search with suggestions, answer pop-up and a hero chat. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var main = $("#fqm"); if (!main) return;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "https://wa.me/917319234506";
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var norm = function (t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u2018\u2019]/g, "'"); };

  /* ---------- data from the page ---------- */
  var items = $$(".fq", main).map(function (el, i) {
    var sec = el.closest(".fq-sec"), btn = $(".fq-q", el), full = $(".fq-full", el), links = $(".fq-links", el);
    var q = $("span", btn).textContent;
    return { i: i, el: el, slug: el.id.slice(2), btn: btn, qs: $("span", btn), panel: $(".fq-a", el), q: q, short: $(".fq-ai>p", el).textContent,
      full: full.innerHTML, links: links ? links.innerHTML : "", cat: $("h2", sec).textContent, t: el.getAttribute("data-t"),
      hay: norm(q + " " + $(".fq-ai>p", el).textContent + " " + full.textContent) };
  });
  var bySlug = {}; items.forEach(function (it) { bySlug[it.slug] = it; });
  main.classList.add("js-fq");

  /* ---------- accordion ---------- */
  function setOpen(it, on) {
    it.el.classList.toggle("open", on); it.btn.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) it.panel.removeAttribute("inert"); else it.panel.setAttribute("inert", "");
  }
  items.forEach(function (it) {
    setOpen(it, false);
    it.btn.addEventListener("click", function () { setOpen(it, !it.el.classList.contains("open")); });
  });
  main.addEventListener("click", function (e) { var b = e.target.closest(".fq-more"); if (b) openD(bySlug[b.getAttribute("data-q")], b); });

  /* ---------- toast ---------- */
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "fq-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2000);
  }

  /* ---------- pop-up ---------- */
  var D = $("#fqd"), cur = -1, opener = null, list = items;
  var HELP = {}; try { HELP = JSON.parse(localStorage.getItem("lyamii-faq-help") || "{}"); } catch (e) {}
  var helpBox = $("#fqdHelp"), helpHTML = helpBox.innerHTML;
  function fill(it, dir) {
    cur = it.i;
    var vis = visible(), k = vis.indexOf(it);
    list = k < 0 ? items : vis; k = list.indexOf(it);
    $("#fqdTag").textContent = it.cat;
    $("#fqdN").textContent = (k + 1) + " of " + list.length;
    $("#fqdH").textContent = it.q;
    $("#fqdTxt").innerHTML = it.full;
    $("#fqdLinks").innerHTML = it.links;
    $("#fqdWa").href = WA + "?text=" + encodeURIComponent("Hi Lyamii, I have a question about: " + it.q);
    $("#fqdPrev").disabled = k <= 0; $("#fqdNext").disabled = k >= list.length - 1;
    helpBox.innerHTML = HELP[it.slug] != null ? '<span class="thx">Thanks for your feedback.</span>' : helpHTML;
    var body = $("#fqdBody"); body.scrollTop = 0;
    if (dir && !still) { body.style.setProperty("--sx", dir > 0 ? "14px" : "-14px"); body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap"); }
    if (history.replaceState) history.replaceState(null, "", "#q-" + it.slug);
  }
  function openD(it, from) {
    if (!it) return;
    opener = from || document.activeElement;
    fill(it);
    if (!D.open) { D.classList.remove("closing"); D.showModal(); document.body.classList.add("fq-lock"); }
    setTimeout(function () { $("#fqdX").focus(); }, 40);
  }
  function closeD() {
    if (!D.open || D.classList.contains("closing")) return;
    var done = function () { D.classList.remove("closing"); D.close(); document.body.classList.remove("fq-lock"); };
    if (still) done(); else { D.classList.add("closing"); setTimeout(done, 230); }
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    var it = items[cur]; if (it) { setOpen(it, true); }
    if (opener && opener.focus && document.contains(opener)) opener.focus({ preventScroll: true });
  }
  function step(d) { var k = list.indexOf(items[cur]) + d; if (k >= 0 && k < list.length) fill(list[k], d); }
  $("#fqdX").addEventListener("click", closeD);
  $("#fqdPrev").addEventListener("click", function () { step(-1); });
  $("#fqdNext").addEventListener("click", function () { step(1); });
  D.addEventListener("cancel", function (e) { e.preventDefault(); closeD(); });
  D.addEventListener("click", function (e) {
    if (e.target !== D) return; var r = D.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeD();
  });
  D.addEventListener("keydown", function (e) {
    if (e.target.closest("a,input")) return;
    if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1);
  });
  helpBox.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-h]"); if (!b) return;
    var it = items[cur]; HELP[it.slug] = +b.getAttribute("data-h");
    try { localStorage.setItem("lyamii-faq-help", JSON.stringify(HELP)); } catch (x) {}
    helpBox.innerHTML = HELP[it.slug] ? '<span class="thx">Thanks, glad it helped.</span>'
      : '<span class="thx">Thanks. Tell us what\u2019s missing and we\u2019ll answer you directly.</span>';
  });
  $("#fqdCopy").addEventListener("click", function () {
    var url = location.origin + location.pathname + "#q-" + items[cur].slug;
    var ok = function () { toast("Link copied"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { toast(url); });
    else toast(url);
  });

  /* ---------- search ---------- */
  var input = $("#fqQ"), sug = $("#fqSug"), clr = $("#fqClear"), status = $("#fqStatus"), empty = $("#fqEmpty"), selI = -1, sugItems = [];
  function tokens(v) { return norm(v).split(/\s+/).filter(function (w) { return w.length > 1 || /\d/.test(w); }); }
  function mark(text, toks) {
    var out = esc(text); if (!toks.length) return out;
    var re = new RegExp("(" + toks.map(function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
    var n = norm(text), res = "", last = 0, m;
    while ((m = re.exec(n))) { if (!m[0].length) break; res += esc(text.slice(last, m.index)) + "<mark>" + esc(text.slice(m.index, m.index + m[0].length)) + "</mark>"; last = m.index + m[0].length; }
    return res + esc(text.slice(last));
  }
  function visible() { return items.filter(function (it) { return !it.el.hidden; }); }
  function score(it, toks) {
    var s = 0, q = norm(it.q);
    for (var k = 0; k < toks.length; k++) { if (it.hay.indexOf(toks[k]) < 0) return 0; s += q.indexOf(toks[k]) >= 0 ? 5 : 1; }
    return s;
  }
  function apply(v) {
    var toks = tokens(v), n = 0, counts = {};
    items.forEach(function (it) {
      var ok = !toks.length || score(it, toks) > 0;
      it.el.hidden = !ok; if (ok) { n++; counts[it.t] = (counts[it.t] || 0) + 1; }
      it.qs.innerHTML = mark(it.q, toks);
    });
    $$(".fq-sec", main).forEach(function (s) { s.hidden = !$(".fq:not([hidden])", s); });
    $$(".fq-nav a").forEach(function (a) { var c = counts[a.getAttribute("data-t")] || 0; $("span", a).textContent = c; a.classList.toggle("off", !c); });
    empty.hidden = n > 0;
    $("#fqAskW").href = WA + "?text=" + encodeURIComponent("Hi Lyamii, I have a question: " + v);
    status.innerHTML = toks.length ? (n ? n + (n === 1 ? " answer" : " answers") + " for \u201c" + esc(v.trim()) + "\u201d" : "") + '<button type="button" id="fqReset">Show all questions</button>' : "";
    clr.hidden = !v;
    return toks;
  }
  function showSug(v, toks) {
    if (!toks.length) { hideSug(); return; }
    sugItems = items.map(function (it) { return [score(it, toks), it]; }).filter(function (x) { return x[0]; })
      .sort(function (a, b) { return b[0] - a[0]; }).slice(0, 6).map(function (x) { return x[1]; });
    selI = -1;
    sug.innerHTML = sugItems.length ? sugItems.map(function (it, k) {
      return '<button type="button" role="option" id="sg' + k + '" data-q="' + it.slug + '" aria-selected="false">' + mark(it.q, toks) + "<small>" + esc(it.cat) + "</small></button>";
    }).join("") : '<div class="none">No matching questions. Press Enter to ask us instead.</div>';
    sug.hidden = false; input.setAttribute("aria-expanded", "true");
  }
  function hideSug() { sug.hidden = true; input.setAttribute("aria-expanded", "false"); input.removeAttribute("aria-activedescendant"); selI = -1; }
  function hilite(k) {
    var bs = $$("button", sug); if (!bs.length) return;
    selI = (k + bs.length) % bs.length;
    bs.forEach(function (b, j) { b.setAttribute("aria-selected", j === selI ? "true" : "false"); });
    input.setAttribute("aria-activedescendant", bs[selI].id);
  }
  var deb;
  input.addEventListener("input", function () {
    var v = input.value; clearTimeout(deb);
    deb = setTimeout(function () { var t = apply(v); showSug(v, t); }, 90);
  });
  input.addEventListener("focus", function () { if (input.value) showSug(input.value, tokens(input.value)); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); if (sug.hidden) showSug(input.value, tokens(input.value)); hilite(selI + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); hilite(selI - 1); }
    else if (e.key === "Escape") { if (!sug.hidden) { e.preventDefault(); hideSug(); } }
    else if (e.key === "Enter") {
      e.preventDefault();
      if (selI >= 0 && sugItems[selI]) { var pick = sugItems[selI]; hideSug(); openD(pick, input); }
      else { hideSug(); var first = visible()[0]; (first ? first.el.closest(".fq-sec") : empty).scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); }
    }
  });
  $("#fqForm").addEventListener("submit", function (e) { e.preventDefault(); });
  sug.addEventListener("mousedown", function (e) { e.preventDefault(); });
  sug.addEventListener("click", function (e) { var b = e.target.closest("button[data-q]"); if (b) { hideSug(); openD(bySlug[b.getAttribute("data-q")], input); } });
  input.addEventListener("blur", function () { setTimeout(hideSug, 120); });
  function reset() { input.value = ""; apply(""); hideSug(); }
  clr.addEventListener("click", function () { reset(); input.focus(); });
  status.addEventListener("click", function (e) { if (e.target.id === "fqReset") { reset(); main.scrollIntoView({ behavior: still ? "auto" : "smooth" }); } });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !e.target.closest("input,textarea,select,[contenteditable]") && !D.open) { e.preventDefault(); input.focus(); }
  });
  $$(".fh-pop button").forEach(function (b) { b.addEventListener("click", function () { openD(bySlug[b.getAttribute("data-q")], b); }); });

  /* ---------- topic nav ---------- */
  var navA = $$(".fq-nav a");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) navA.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); }); });
    }, { rootMargin: "-30% 0px -60% 0px" });
    $$(".fq-sec", main).forEach(function (s) { io.observe(s); });
  }

  /* ---------- deep links ---------- */
  function fromHash() {
    var h = location.hash; if (h.indexOf("#q-") !== 0) return;
    var it = bySlug[h.slice(3)]; if (!it) return;
    setOpen(it, true); it.el.scrollIntoView({ block: "center" }); it.el.classList.add("flash");
    setTimeout(function () { openD(it, it.btn); }, still ? 0 : 450);
  }
  window.addEventListener("hashchange", fromHash); fromHash();

  /* ---------- hero chat ---------- */
  var log = $("#fpLog"), typ = $("#fpType"), st = $("#fpSt");
  if (!log) return;
  var CHAT = ["need-visa-india", "best-place-see-tigers", "pay-upi-as-visitor", "cater-dietary-needs", "cancellation-charges", "who-meets-me-at-airport", "altitude-problem-ladakh-spiti", "take-home-make"]
    .map(function (s) { return bySlug[s]; }).filter(Boolean);
  function bubble(cls, htmlStr, tag) { var b = document.createElement(tag || "div"); b.className = "fb " + cls; b.innerHTML = htmlStr; log.appendChild(b); while (log.children.length > 9) log.removeChild(log.firstChild); return b; }
  function usBubble(it) {
    var b = bubble("us", esc(it.short) + "<small>Read the full answer \u203a</small>", "button");
    b.type = "button"; b.addEventListener("click", function () { openD(it, b); }); return b;
  }
  if (still) { CHAT.slice(0, 2).forEach(function (it) { bubble("me", esc(it.q)); usBubble(it); }); return; }
  var vis = true, T;
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(log);
  var wait = function (ms) { return new Promise(function (r) { T = setTimeout(r, ms); }); };
  var until = function () { return vis && !document.hidden ? Promise.resolve() : wait(500).then(until); };
  function typeOut(text) {
    typ.classList.add("on"); var k = 0;
    return new Promise(function (res) {
      (function next() { typ.textContent = text.slice(0, ++k); if (k < text.length) T = setTimeout(next, 26 + Math.random() * 30); else res(); })();
    });
  }
  function turn(n) {
    var it = CHAT[n % CHAT.length], dots;
    return until().then(function () { return typeOut(it.q); })
      .then(function () { return wait(350); })
      .then(function () { typ.textContent = "Message"; typ.classList.remove("on"); bubble("me", esc(it.q)); return wait(600); })
      .then(function () { st.textContent = "typing\u2026"; dots = bubble("dots", "<i></i><i></i><i></i>"); return wait(1300); })
      .then(function () { dots.remove(); st.textContent = "online"; usBubble(it); return wait(4200); })
      .then(function () { return turn(n + 1); });
  }
  wait(900).then(function () { turn(0); });
})();
