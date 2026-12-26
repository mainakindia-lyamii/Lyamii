/* Languages page: station board, phrasebook, listening, show card, practice and the language list.
   The words themselves live in data/languages.js. */
(function () {
  "use strict";
  var G = window.LYAMII_PHRASES, T = window.LYAMII_TONGUES, L = window.LYAMII_LANGLIST;
  var KEY = "lyamii-phrases", calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ALL = []; G.forEach(function (g) { ALL = ALL.concat(g.p); });
  function el(id) { return document.getElementById(id); }
  function h(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
  function nat(t, text, cls) { return '<span class="ntv' + (cls || "") + '" lang="' + t.code + '"' + (t.rtl ? ' dir="rtl"' : "") + ' translate="no">' + h(text) + "</span>"; }
  function find(id) { return T.filter(function (t) { return t.id === id; })[0]; }
  function fromHash() { return find(decodeURIComponent(location.hash.slice(1)).toLowerCase()); }

  var EAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>';
  var CARD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>';

  var saved = null; try { saved = localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  var cur = fromHash() || find(saved) || T[0];

  /* ---- station board ---- */
  var board = el("board"), l1 = board.children[0], l2 = board.children[1], l3 = board.children[2];
  function fit() {
    /* long greetings get smaller letters so the board never overflows */
    var room = board.clientWidth - (innerWidth <= 640 ? 24 : 48);
    [l1, l2, l3].forEach(function (s) {
      s.style.fontSize = "";
      var r = document.createRange(); r.selectNodeContents(s);
      var w = r.getBoundingClientRect().width;
      if (w > room) { s.style.fontSize = Math.floor(parseFloat(getComputedStyle(s).fontSize) * room / w) + "px"; }
    });
  }
  function paint(t, fast) {
    board.classList.remove("flip", "fast");
    l1.lang = t.code; l1.dir = t.rtl ? "rtl" : "ltr"; l1.textContent = t.p.hello[0];
    l2.lang = t.boardLang || "hi"; l2.dir = t.boardLang === "ur" ? "rtl" : "ltr"; l2.textContent = t.board; l2.style.display = t.board ? "" : "none";
    board.classList.toggle("stn-solo", !t.board);
    l3.textContent = t.p.hello[1];
    fit();
    void board.offsetWidth;
    if (!calm) { board.classList.add("flip"); if (fast) { board.classList.add("fast"); } }
  }
  function scene(t) {
    var box = el("scene"), old = box.querySelector(".on");
    if (old && old.dataset.id === t.id) { return; }
    var img = new Image();
    img.onload = function () {
      if (cur !== t) { return; }
      var i = document.createElement("i"); i.dataset.id = t.id; i.style.backgroundImage = 'url("' + t.img + '")';
      box.appendChild(i); void i.offsetWidth; i.classList.add("on");
      setTimeout(function () { while (box.children.length > 1 && box.lastChild === i) { box.removeChild(box.firstChild); } }, 1000);
    };
    img.src = t.img;
  }

  /* ---- listening: uses the voices already on the visitor's device ---- */
  var synth = window.speechSynthesis, voices = [];
  function voice(t) {
    var v = voices.filter(function (x) { return x.lang.toLowerCase().split(/[-_]/)[0] === t.code; });
    return v.filter(function (x) { return /[-_]in/i.test(x.lang); })[0] || v[0];
  }
  function speak(t, text, btn) {
    var u = new SpeechSynthesisUtterance(text.replace("…", ",")), v = voice(t);
    if (!v) { return; }
    synth.cancel(); u.voice = v; u.lang = v.lang; u.rate = 0.8;
    if (btn) { btn.classList.add("on"); u.onend = u.onerror = function () { btn.classList.remove("on"); }; }
    synth.speak(u);
  }
  function note() {
    el("lgnote").textContent = voice(cur)
      ? "Read the bold line aloud. Long vowels are doubled: “aa” is the a in “father”. Tap the speaker to hear a sentence, or the frame to fill your screen with it."
      : "Read the bold line aloud. Long vowels are doubled: “aa” is the a in “father”. Your device has no " + cur.en + " voice, so there’s no audio here. Tap the frame to fill your screen with a sentence and show it to someone.";
  }

  /* ---- phrasebook ---- */
  function book() {
    var t = cur;
    el("lgside").innerHTML = '<img src="' + t.img + '" alt="' + h(t.alt) + '" width="1200" height="900"><div><h2>' + t.en + "</h2>" + nat(t, t.own) +
      "<p><b>You’ll hear it in</b> " + h(t.where) + ".</p><p>" + h(t.tip) + '</p><a class="go2" href="' + t.tour + '">See our ' + h(t.tourName) + " trip</a></div>";
    var can = voice(t);
    el("lgphr").innerHTML = G.map(function (g) {
      return '<section class="lgg" data-nomotion style="padding:0"><h3>' + g.t + "</h3><ul>" + g.p.map(function (p) {
        var x = t.p[p.k];
        return '<li class="lgp"><div><small>' + h(p.en) + '</small><b translate="no">' + h(x[1]) + "</b>" + nat(t, x[0]) + "</div><div>" +
          (can ? '<button type="button" class="icb" data-say="' + p.k + '" aria-label="Listen: ' + h(p.en) + '" title="Listen">' + EAR + "</button>" : "") +
          '<button type="button" class="icb" data-show="' + p.k + '" aria-label="Show full screen: ' + h(p.en) + '" title="Show full screen">' + CARD + "</button></div></li>";
      }).join("") + "</ul></section>";
    }).join("");
    note();
  }

  /* ---- picker ---- */
  var pick = el("lgpick");
  pick.innerHTML = T.map(function (t) {
    return '<li><button type="button" data-id="' + t.id + '"><i class="ntv" lang="' + t.code + '" translate="no" aria-hidden="true">' + t.glyph + "</i>" + t.en + "</button></li>";
  }).join("");
  function mark(center) {
    Array.prototype.forEach.call(pick.querySelectorAll("button"), function (b) {
      var on = b.dataset.id === cur.id; b.setAttribute("aria-pressed", on);
      if (on && center) { pick.scrollTo({ left: b.parentNode.offsetLeft - pick.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? "auto" : "smooth" }); }
    });
  }
  function choose(t, keep) {
    stopIntro(); cur = t;
    paint(t); foot(); scene(t); mark(true); book(); quiz(true);
    if (!keep) {
      try { localStorage.setItem(KEY, t.id); } catch (e) { /* private mode */ }
      history.replaceState(null, "", "#" + t.id);
    }
  }
  function foot() {
    el("bname").textContent = cur.en; el("bnum").textContent = cur.speakers + " native speakers";
    el("learn").textContent = "Learn " + cur.en + " phrases";
  }
  function goBook() { el("phrasebook").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); }
  pick.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { choose(find(b.dataset.id)); } });
  el("learn").addEventListener("click", function (e) { e.preventDefault(); goBook(); });
  addEventListener("hashchange", function () { var t = fromHash(); if (t && t !== cur) { choose(t, true); } });

  /* ---- opening: the board runs through a few greetings, then settles ---- */
  var introT = null;
  function stopIntro() { clearTimeout(introT); introT = null; }
  function intro() {
    var run = ["tamil", "bengali", "punjabi", "malayalam", "gujarati"].map(find).filter(function (t) { return t !== cur; }), i = 0;
    (function next() {
      if (i < run.length) { paint(run[i++], true); introT = setTimeout(next, 420); } else { introT = null; paint(cur); }
    })();
  }

  /* ---- show card ---- */
  var dlg = el("show"), shown = "hello";
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-say],[data-show]"); if (!b) { return; }
    if (b.dataset.say) { speak(cur, cur.p[b.dataset.say][0], b); return; }
    shown = b.dataset.show;
    var p = ALL.filter(function (x) { return x.k === shown; })[0], x = cur.p[shown];
    el("showtext").innerHTML = nat(cur, x[0]) + '<b translate="no">' + h(x[1]) + "</b><small>" + h(p.en) + "</small>";
    el("showsay").style.display = voice(cur) ? "" : "none";
    dlg.showModal();
  });
  el("showsay").addEventListener("click", function () { speak(cur, cur.p[shown][0]); });
  dlg.addEventListener("close", function () { if (synth) { synth.cancel(); } });

  /* ---- practice ---- */
  var q = null, ROUND = 5;
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function quiz(fresh) {
    if (fresh || !q) { q = { set: mix(ALL).slice(0, ROUND), i: 0, ok: 0 }; }
    el("qtitle").textContent = "Test your " + cur.en;
    var box = el("quiz");
    if (q.i >= ROUND) {
      var msg = q.ok === ROUND ? "All five right. You’re ready for the platform." : q.ok >= 3 ? "Good going. One more round will fix the rest." : "Read through the phrases above once more, then try again.";
      box.innerHTML = '<div class="lgq-c"><b>' + q.ok + " out of " + ROUND + "</b><span>" + msg + '</span></div><div class="lgq-f"><span></span><button type="button" class="btn green sm" data-q="again">Practise again</button></div>';
      return;
    }
    var p = q.set[q.i], x = cur.p[p.k];
    var opts = mix([p].concat(mix(ALL.filter(function (o) { return o !== p; })).slice(0, 2)));
    box.innerHTML = '<div class="lgq-c"><b translate="no">' + h(x[1]) + "</b>" + nat(cur, x[0]) + '</div><div class="lgq-o">' +
      opts.map(function (o) { return '<button type="button" data-a="' + o.k + '">' + h(o.en) + "</button>"; }).join("") +
      '</div><div class="lgq-f"><span role="status" id="qsay">Question ' + (q.i + 1) + " of " + ROUND + '</span><button type="button" class="btn green sm" data-q="next" style="visibility:hidden">' + (q.i + 1 === ROUND ? "See my score" : "Next question") + "</button></div>";
  }
  function refocus() { var b = el("quiz").querySelector("button"); if (b) { b.focus({ preventScroll: true }); } }
  el("quiz").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) { return; }
    if (b.dataset.q === "again") { quiz(true); refocus(); return; }
    if (b.dataset.q === "next") { q.i++; quiz(); refocus(); return; }
    var p = q.set[q.i], right = b.dataset.a === p.k;
    Array.prototype.forEach.call(this.querySelectorAll("[data-a]"), function (o) { o.disabled = true; if (o.dataset.a === p.k) { o.classList.add("yes"); } });
    if (right) { q.ok++; } else { b.classList.add("no"); }
    el("qsay").textContent = right ? "Correct" : "It means “" + p.en + "”";
    var n = this.querySelector("[data-q]"); n.style.visibility = ""; n.focus({ preventScroll: true });
    if (voice(cur)) { speak(cur, cur.p[p.k][0]); }
  });

  /* ---- list of languages ---- */
  var REG = [["", "All of India"], ["north", "North"], ["west", "West"], ["central", "Central"], ["south", "South"], ["east", "East"], ["northeast", "Northeast"]], reg = "";
  el("lgreg").innerHTML = REG.map(function (r) { return '<button type="button" data-r="' + r[0] + '" aria-pressed="' + (r[0] === "") + '">' + r[1] + "</button>"; }).join("");
  function rows(a) {
    var s = el("lgsearch").value.trim().toLowerCase();
    return a.filter(function (x) {
      return (!reg || x.r.indexOf(reg) > -1 || x.r[0] === "any") && (!s || (x.en + " " + x.own + " " + x.where).toLowerCase().indexOf(s) > -1);
    }).map(function (x) {
      var say = x.say || (x.book && [find(x.book).p.hello[1], "hello"]), num = /\d/.test(x.n);
      return "<li>" + nat(x, x.own, x.own.length > 11 ? " long" : "") + "<div><h4>" + h(x.en) + "</h4><small>" + h(x.where) + "</small></div><div><p>" + h(x.d) + "</p>" +
        (say ? '<p>Say <b translate="no">' + h(say[0]) + "</b> for " + h(say[1]) + ".</p>" : "") + '</div><div class="n">' + (num ? h(x.n) + "<small>native speakers</small>" : "<small>" + h(x.n) + "</small>") +
        (x.book ? '<button type="button" data-book="' + x.book + '" aria-label="Open ' + h(x.en) + ' phrases">Open phrases</button>' : "") + "</div></li>";
    }).join("");
  }
  function list() {
    var a = rows(L.scheduled), b = rows(L.more);
    el("lg22").innerHTML = a; el("lgmore").innerHTML = b;
    el("lg22").parentNode.hidden = !a; el("lgmore").parentNode.hidden = !b; el("lgnone").hidden = !!(a || b);
  }
  el("lgreg").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) { return; }
    reg = b.dataset.r;
    Array.prototype.forEach.call(this.children, function (x) { x.setAttribute("aria-pressed", x === b); });
    list();
  });
  el("lgsearch").addEventListener("input", list);
  el("languages").addEventListener("click", function (e) { var b = e.target.closest("[data-book]"); if (b) { choose(find(b.dataset.book)); goBook(); } });

  /* ---- start ---- */
  if (synth) {
    var load = function () { var had = !!voice(cur); voices = synth.getVoices() || []; if (!!voice(cur) !== had) { book(); } };
    voices = synth.getVoices() || [];
    if (synth.addEventListener) { synth.addEventListener("voiceschanged", load); }
  }
  list(); foot(); mark(true); book(); quiz(true); paint(cur); scene(cur);
  if (!calm && !location.hash) { introT = setTimeout(intro, 700); }
  addEventListener("resize", fit);
  if (document.fonts) { document.fonts.addEventListener ? document.fonts.addEventListener("loadingdone", fit) : document.fonts.ready.then(fit); }
})();
