/* Experiences listing: block-print hero, workshop spotlight, family filters and cards. */
(function () {
  "use strict";
  var W = window.LYAMII_WORKSHOPS || [], D = window.LYAMII_DETAILS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); };
  var slug = function (s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* craft families: id, label, colour, motif */
  var FAM = [
    { id: "textile", label: "Textiles", c: "#a3322a", m: "paisley" },
    { id: "art", label: "Art & clay", c: "#2f4a8a", m: "pot" },
    { id: "food", label: "Kitchens & gardens", c: "#c4861f", m: "leaf" },
    { id: "metal", label: "Metal & stone", c: "#7a5a2e", m: "diya" },
    { id: "calm", label: "Music, dance & calm", c: "#7c3a6e", m: "lotus" }
  ];
  var CAT2FAM = { textile: "textile", art: "art", clay: "art", food: "food", nature: "food", metal: "metal", stone: "metal", music: "calm", dance: "calm", wellness: "calm" };
  var famOf = function (w) { var d = D[w.title]; return FAM.filter(function (f) { return f.id === CAT2FAM[d && d.cat]; })[0] || FAM[0]; };
  W.forEach(function (w) { w._f = famOf(w); w._d = D[w.title] || {}; w._u = "experience.html?x=" + slug(w.city + " " + w.title); });
  var place = function (w) { var s = w._d.state || ""; return w.city + (s && w.city.indexOf(s) < 0 && s !== w.city ? ", " + s : ""); };
  var cap = function (s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); };

  /* ---------- motifs ---------- */
  var MOT = {
    paisley: '<path d="M3-22C19-19 23-4 16 7C9 18-7 22-14 13C-19 5-13-5-6-3C2-2 3-9-1-13C-3-17-1-21 3-22Z"/><circle cx="-2" cy="7" r="3.6" class="ho"/><circle cx="-2" cy="7" r="1.6"/>',
    pot: '<path d="M-9-21H9V-16C17-12 21-5 21 3C21 14 12 20 0 20C-12 20-21 14-21 3C-21-5-17-12-9-16Z"/><path d="M-15-2H15" class="hs"/><path d="M-13 6H13" class="hs"/>',
    leaf: '<path d="M0-23C15-12 17 8 0 23C-17 8-15-12 0-23Z"/><path d="M0-17V19M0-6L-7-12M0-6L7-12M0 4L-8-2M0 4L8-2" class="hs"/>',
    diya: '<path d="M-21 3C-16 18 16 18 21 3Z"/><path d="M0-1C-7-8-3-17 0-24C3-17 7-8 0-1Z"/><path d="M-17 3H17" class="hs"/>',
    lotus: '<path d="M0-22C7-12 7 4 0 14C-7 4-7-12 0-22Z"/><path d="M-4 14C-18 10-21-4-17-12C-9-6-4 4-4 14Z"/><path d="M4 14C18 10 21-4 17-12C9-6 4 4 4 14Z"/><path d="M-20 18H20" class="hs"/>'
  };

  /* ---------- hero: block printing table ---------- */
  function hero() {
    var svg = $("#xbSvg"); if (!svg) return;
    var mode = new URLSearchParams(location.search).get("hero"), alt = mode === "loom" ? window.XH_LOOM : mode === "kolam" ? window.XH_KOLAM : null;
    if (alt) { var box = document.createElement("div"); box.className = "xb-art"; svg.replaceWith(box); alt(box, $("#xbCap")); return; }
    var cap = $("#xbCap"), COLS = 4, ROWS = 4, X0 = 96, Y0 = 70, CW = 96, CH = 84;
    var DYES = [["#a3322a", "Madder red"], ["#2f4a8a", "Indigo"], ["#c4861f", "Turmeric"], ["#3f6b3a", "Leaf green"]];
    var NS = "http://www.w3.org/2000/svg";
    var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
    var prints = $("#xbPrints"), blk = $("#xbBlock"), face = $("#xbFace"), bowls = svg.querySelectorAll(".xb-bowl");
    var cells = [];
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) cells.push({ x: X0 + c * CW + CW / 2, y: Y0 + r * CH + CH / 2, r: r, f: FAM[(r * COLS + c) % FAM.length] });
    var round = 0;
    function stamp(cell, col, show) {
      var g = el("g", { "class": "xb-pr" + (show ? " on" : ""), transform: "translate(" + cell.x + " " + cell.y + ") rotate(" + ((cell.r + cells.indexOf(cell)) % 3 - 1) * 3 + ")", fill: col }, prints);
      g.innerHTML = '<g transform="scale(1.18)">' + MOT[cell.f.m] + '</g><circle r="31" fill="none" stroke="' + col + '" stroke-width="1.4" stroke-dasharray="1.5 5" stroke-linecap="round"/>';
      return g;
    }
    function caption(f, dye) {
      if (!cap) return;
      var n = W.filter(function (w) { return w._f === f; }).length;
      cap.innerHTML = '<i style="background:' + dye[0] + '"></i><span><b>' + esc(f.label) + "</b> · " + n + " workshops</span><small>" + esc(dye[1]) + "</small>";
    }
    if (still) { cells.forEach(function (cl) { stamp(cl, DYES[cl.r][0], true); }); blk.style.display = "none"; caption(FAM[0], DYES[0]); return; }
    var pos = function (x, y, lift) { blk.style.transform = "translate(" + x + "px," + y + "px) scale(" + (lift ? 1.14 : 1) + ")"; blk.classList.toggle("up", !!lift); };
    var vis = true, timer = 0;
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(svg);
    var wait = function (ms) { return new Promise(function (res) { timer = setTimeout(res, ms); }); };
    var until = function () { return vis && !document.hidden ? Promise.resolve() : wait(400).then(until); };
    pos(566, 428, true);
    function run() {
      var i = 0, p = Promise.resolve();
      cells.forEach(function (cl, k) {
        var dye = DYES[(cl.r + round) % DYES.length];
        p = p.then(until).then(function () {
          if (k % COLS === 0) { /* dip into the dye bowl at the start of each row */
            var b = bowls[(cl.r + round) % DYES.length], bx = +b.getAttribute("data-x"), by = +b.getAttribute("data-y");
            pos(bx, by - 6, true); face.setAttribute("fill", dye[0]);
            return wait(520).then(function () { pos(bx, by, false); return wait(260); }).then(function () { pos(bx, by - 6, true); return wait(240); });
          }
        }).then(function () { pos(cl.x, cl.y, true); caption(cl.f, dye); return wait(430); })
          .then(function () { pos(cl.x, cl.y, false); return wait(170); })
          .then(function () { var g = stamp(cl, dye[0]); requestAnimationFrame(function () { g.classList.add("on"); }); pos(cl.x, cl.y, true); return wait(160); });
      });
      p.then(function () { pos(566, 428, true); return wait(2600); })
        .then(function () { prints.classList.add("wash"); return wait(900); })
        .then(function () { prints.innerHTML = ""; prints.classList.remove("wash"); round++; i = 0; run(); });
    }
    wait(700).then(run);
  }

  /* ---------- filters, spotlight, cards ---------- */
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem("lyamii-workshop-wishlist") || "[]"); } catch (e) {}
  var key = function (w) { return (w.city + "-" + w.title).toLowerCase(); };
  var state = { f: "all", q: "", fav: false, page: 1, spot: 0 }, PER = 12;
  var list = function () {
    var q = state.q.trim().toLowerCase();
    return W.filter(function (w) {
      return (state.f === "all" || w._f.id === state.f) && (!state.fav || favs.indexOf(key(w)) >= 0) &&
        (!q || (w.city + " " + w.title + " " + (w._d.state || "") + " " + w._f.label).toLowerCase().indexOf(q) >= 0);
    });
  };

  function chips() {
    var box = $("#xfChips"); if (!box) return;
    box.innerHTML = '<button type="button" data-f="all">All workshops <span>' + W.length + "</span></button>" + FAM.map(function (f) {
      var n = W.filter(function (w) { return w._f === f; }).length;
      return '<button type="button" data-f="' + f.id + '" style="--fc:' + f.c + '"><i></i>' + esc(f.label) + " <span>" + n + "</span></button>";
    }).join("");
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; state.f = b.dataset.f; state.page = 1; state.spot = 0; draw(); });
  }

  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  var CLK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
  var LVL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V13M12 19V8M19 19V4"/></svg>';
  var heart = function (w) { var on = favs.indexOf(key(w)) >= 0; return '<button type="button" class="xw-heart' + (on ? " on" : "") + '" data-wish="' + esc(key(w)) + '" aria-pressed="' + on + '" aria-label="Save ' + esc(w.title) + ' to wishlist">' + (on ? "♥" : "♡") + "</button>"; };

  function spotlight(L) {
    var box = $("#xsBox"); if (!box) return;
    if (!L.length) { box.innerHTML = ""; $("#xs").hidden = true; return; }
    $("#xs").hidden = false;
    state.spot = (state.spot + L.length) % L.length;
    var w = L[state.spot], d = w._d, f = w._f, tp = esc("Workshop: " + w.city + ", " + w.title);
    box.style.setProperty("--fc", f.c);
    box.innerHTML =
      '<figure class="xs-ph"><img src="' + esc(w.img || "") + '" alt="' + esc(w.title + " in " + w.city) + '"><figcaption><span>' + (state.spot + 1 < 10 ? "0" : "") + (state.spot + 1) + "</span> / " + L.length + "</figcaption>" + heart(w) + "</figure>" +
      '<div class="xs-tx"><p class="xs-fam"><i></i>' + esc(f.label) + "</p><h3>" + esc(w.title) + '</h3><p class="xs-loc">' + PIN + esc(place(w)) + "</p>" +
      '<p class="xs-lead">' + esc(d.intro || "") + "</p>" +
      (d.story ? '<p class="xs-story">' + esc(d.story) + "</p>" : "") +
      '<div class="xs-cols"><div><h4>What you’ll do</h4><ol>' + (d.steps || []).map(function (s) { return "<li><b>" + esc(s[0]) + "</b> " + esc(cap(s[1])) + "</li>"; }).join("") + "</ol></div>" +
      '<dl class="xs-meta"><div><dt>Time</dt><dd>' + esc(d.dur || "") + "</dd></div><div><dt>Level</dt><dd>" + esc(d.level || "") + "</dd></div><div><dt>Setting</dt><dd>" + esc(d.setting || "") + "</dd></div><div><dt>Best time</dt><dd>" + esc(d.best || "") + "</dd></div></dl></div>" +
      (d.facts && d.facts[0] ? '<p class="xs-fact"><b>Did you know? ' + esc(d.facts[0][0]) + ".</b> " + esc(d.facts[0][1]) + "</p>" : "") +
      '<div class="xs-btns"><a class="btn green" href="' + w._u + '">See the full experience</a><a class="btn o" href="#" data-tour="' + tp + '">Enquire</a></div></div>';
    var strip = $("#xsStrip");
    strip.innerHTML = L.map(function (a, k) { return '<button type="button" data-s="' + k + '"' + (k === state.spot ? ' class="on" aria-current="true"' : "") + ' aria-label="' + esc(a.title + ", " + a.city) + '"><img src="' + esc(a.img || "") + '" alt="" loading="lazy"></button>'; }).join("");
    var on = strip.querySelector(".on"); if (on) strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2, behavior: still ? "auto" : "smooth" });
  }

  function cards(L) {
    var pages = Math.max(1, Math.ceil(L.length / PER)); state.page = Math.min(state.page, pages);
    $("#xn").textContent = L.length + (L.length === 1 ? " workshop" : " workshops");
    $("#wg").innerHTML = L.slice((state.page - 1) * PER, state.page * PER).map(function (w) {
      var d = w._d;
      return '<article class="xc" style="--fc:' + w._f.c + '"><a class="xc-ph" href="' + w._u + '" tabindex="-1" aria-hidden="true"><img src="' + esc(w.img || "") + '" alt="" loading="lazy"><span class="xc-fam">' + esc(w._f.label) + "</span></a>" + heart(w) +
        '<div class="xc-b"><p class="xc-loc">' + PIN + esc(place(w)) + '</p><h3><a href="' + w._u + '">' + esc(w.title) + "</a></h3><p class=\"xc-in\">" + esc(d.intro || "") + "</p>" +
        '<ul class="xc-m"><li>' + CLK + esc(d.dur || "") + "</li><li>" + LVL + esc(d.level || "") + "</li></ul>" +
        '<a class="xc-go" href="' + w._u + '">See the experience <span aria-hidden="true">→</span></a></div></article>';
    }).join("") || '<p class="none2">No workshops match. Try another craft or clear your search.</p>';
    var pg = $("#pg");
    if (pages < 2) { pg.innerHTML = ""; return; }
    var h = '<button type="button" data-p="' + (state.page - 1) + '"' + (state.page < 2 ? " disabled" : "") + ' aria-label="Previous page">‹</button>';
    for (var i = 1; i <= pages; i++) h += '<button type="button" data-p="' + i + '"' + (i === state.page ? ' class="on" aria-current="page"' : "") + ">" + i + "</button>";
    pg.innerHTML = h + '<button type="button" data-p="' + (state.page + 1) + '"' + (state.page >= pages ? " disabled" : "") + ' aria-label="Next page">›</button>';
  }

  function draw() {
    var L = list();
    document.querySelectorAll("#xfChips [data-f]").forEach(function (b) { var on = b.dataset.f === state.f; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    spotlight(L); cards(L);
  }

  function init() {
    hero(); chips();
    var q = $("#wsq"), fav = $("#wshow");
    q.addEventListener("input", function () { state.q = q.value; state.page = 1; state.spot = 0; draw(); });
    $("#wsc").addEventListener("click", function () { q.value = ""; state.q = ""; state.page = 1; draw(); q.focus(); });
    fav.addEventListener("click", function () { state.fav = !state.fav; fav.setAttribute("aria-pressed", state.fav); fav.textContent = state.fav ? "♥ Wishlist" : "♡ Wishlist"; state.page = 1; state.spot = 0; draw(); });
    $("#pg").addEventListener("click", function (e) { var b = e.target.closest("[data-p]"); if (b && !b.disabled) { state.page = +b.dataset.p; draw(); $("#xgHead").scrollIntoView({ behavior: still ? "auto" : "smooth" }); } });
    $("#xsPrev").addEventListener("click", function () { state.spot--; spotlight(list()); });
    $("#xsNext").addEventListener("click", function () { state.spot++; spotlight(list()); });
    $("#xsStrip").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) { state.spot = +b.dataset.s; spotlight(list()); } });
    $("#xs").addEventListener("keydown", function (e) { if (e.target.closest("input,textarea")) return; if (e.key === "ArrowLeft") { state.spot--; spotlight(list()); } if (e.key === "ArrowRight") { state.spot++; spotlight(list()); } });
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-wish]"); if (!b) return; e.preventDefault(); e.stopPropagation();
      var k = b.dataset.wish, i = favs.indexOf(k); if (i >= 0) favs.splice(i, 1); else favs.push(k);
      try { localStorage.setItem("lyamii-workshop-wishlist", JSON.stringify(favs)); } catch (er) {}
      draw();
    }, true);
    /* start the spotlight on a random workshop so returning visitors see something new */
    state.spot = Math.floor(Math.random() * W.length);
    draw();
    window.__xp = { state: state, draw: draw };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
