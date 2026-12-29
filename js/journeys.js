/* My profile, Previous tours: one map with every finished journey. Pick a tour and the map flies there; pick a stop to
   read its dates and write about it. Guests add older tours, photos and stories here, and can share one tour by a link.
   The same file draws the shared page (journey.html), where nothing can be changed.
   Map: js/india-relief.js. Photos, stories and sharing: js/diary.js. Server: api/journey.php. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, still = matchMedia("(prefers-reduced-motion: reduce)").matches, esc = K.esc, own = K.own;
  var COL = ["#ffb22e", "#7fe0ea", "#cdb2ff", "#fff0b8", "#a6e05a", "#8fc4ff"];
  var box = null, D, O = {}, J = [], at = -1, stop = -1, ask = "", F = null, map = null, cv, svg, pins, P = [], drawn = 1e9, run = 0, fly = 0, play = null, eye = null, born = 0, dim = [0, 0], draft = {}, timers = {};
  function $(s, r) { return (r || box).querySelector(s); }
  function all(s, r) { return [].slice.call((r || box).querySelectorAll(s)); }
  function key(p) { return String(p || "").toLowerCase().replace(/[^a-z]+/g, " ").trim(); }
  function wa(t) { return "https://wa.me/" + K.WA + "?text=" + encodeURIComponent(t); }
  function inMap(p) { return p.g[0] > 6 && p.g[0] < 37 && p.g[1] > 67.5 && p.g[1] < 98; }
  function pics(t, place) { var L = D.photos[t.id] || []; return place === undefined ? L : L.filter(function (p) { return p.place === place; }).sort(function (a, b) { return !!b.front - !!a.front; }); }   /* the one chosen for the map comes first */
  function bare(j) { return j.s.filter(function (s) { return !pics(j.t, s.p).length; }); }
  function src(p, small) { return "api/journey.php?action=photo&id=" + p.id + (small ? "&s=1" : "") + (O.token ? "&t=" + O.token : ""); }
  function note(t, p) { return (D.memories[t.id] || {})[p] || ""; }

  /* ---------- a trip as the map needs it: the full route, each place once with its days, and the road through them ---------- */
  function journey(t, i) {
    var x = K.tour(t.tour), r = t.route.length ? t.route : K.places(t), last = "", S; if (!r.length && x && !t.own) { x.r.forEach(function (p) { r.push(p); }); }
    S = K.uniq(r).map(function (p) { return { p: p, d: [], g: (K.onMap([p])[0] || {}).g }; }); t.days.slice().sort(function (a, b) { return a.day - b.day; }).forEach(function (d) { var k = key(d.place) || last; last = k; S.forEach(function (s) { if (key(s.p) === k) { s.d.push(d); } }); });
    r = K.onMap(r).filter(inMap); S.forEach(function (s) { if (s.g && !inMap(s)) { s.g = null; } }); return { t: t, r: r, s: S, w: road(r), c: COL[i % COL.length], pic: x ? "images/tours/card/" + x.id + ".webp" : "" };
  }
  /* one flowing line on the ground through every stop. Where the trip turns straight back, it swings round, so both ways can be seen. */
  var SEG = 26;
  function road(r) {
    var w = [], n = r.length, i, k, T = r.map(function (p, i) {
      var a = r[Math.max(0, i - 1)].g, b = r[Math.min(n - 1, i + 1)].g, x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y), q = p.g; if (l < .05) { a = r[i ? i - 1 : 0].g; x = -(q[1] - a[1]); y = q[0] - a[0]; l = Math.hypot(x, y) || 1; } return [x / l, y / l];
    });
    for (i = 1; i < n; i++) { var A0 = r[i - 1].g, B0 = r[i].g, L = Math.hypot(A0[0] - B0[0], A0[1] - B0[1]) * .8; for (k = i > 1 ? 1 : 0; k <= SEG; k++) { var t = k / SEG, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2]; w.push([0, 1].map(function (c) { return h[0] * A0[c] + h[1] * L * T[i - 1][c] + h[2] * B0[c] + h[3] * L * T[i][c]; })); } }
    return w;
  }
  function spot(j, d) { var z = Math.max(0, Math.min(j.w.length - 1, d * SEG)), a = j.w[Math.floor(z)], b = j.w[Math.min(j.w.length - 1, Math.floor(z) + 1)], k = z % 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function when(t, s) { var L = s.d, a = L[0], z = L[L.length - 1], m = { day: "numeric", month: "long" }; return !a || t.rough ? "" : a === z ? K.fmt(t.start, { weekday: "long", day: "numeric", month: "long" }, a.day - 1) : z.day - a.day === L.length - 1 ? K.fmt(t.start, K.date(t.start, a.day - 1).getMonth() === K.date(t.start, z.day - 1).getMonth() ? { day: "numeric" } : m, a.day - 1) + " to " + K.fmt(t.start, m, z.day - 1) : K.n(L.length, "day"); }

  /* ---------- the panel ---------- */
  function sum() { var d = 0, p = []; J.forEach(function (j) { d += j.t.nights + 1; j.s.forEach(function (s) { p.push(key(s.p)); }); }); p = K.uniq(p).length; return K.n(J.length, "tour") + (p ? ", " + K.n(p, "place") : "") + " and " + K.n(d, "day") + " with us."; }
  function line(j) { return '<svg class="jm-k" viewBox="0 0 14 44" aria-hidden="true"><path d="M7 7V37" stroke="' + j.c + '" stroke-width="4"/><circle cx="7" cy="7" r="5" fill="#fff" stroke="' + j.c + '" stroke-width="3.500"/><circle cx="7" cy="37" r="5" fill="' + j.c + '"/></svg>'; }
  var CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.500l1.700-2.500h5.600L16.500 8H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.300"/></svg>';
  var WAIT = function () { return O.wait ? '<p class="jm-w">Booked with this email before? <a href="#confirm">Confirm it</a> and those tours come here by themselves.</p>' : ""; };
  function list() {
    return '<h2 tabindex="-1">Previous tours</h2><p class="jm-p">' + sum() + " Which one shall we go back to?</p>" + WAIT() + '<ul class="jm-l">' + J.map(function (j, i) { var n = pics(j.t).length; return '<li><button type="button" data-j="' + i + '">' + line(j) + '<span><b translate="no">' + esc(j.t.title) + "</b><small>" + K.fmt(j.t.start, { month: "long", year: "numeric" }) + ", " + K.n(j.t.nights + 1, "day") + (n ? ", " + K.n(n, "photo") : "") + "</small></span></button></li>"; }).join("") + '</ul><p class="jm-b"><button type="button" class="btn green" data-add>Add another tour</button></p>';
  }
  function PLAY(c) { return '<button type="button" class="btn ' + c + '" data-play>Travel it again</button>'; }
  function one(j) {
    var t = j.t, gap = O.view ? 0 : bare(j).length, none_ = gap === j.s.length, lots = gap && gap * 2 >= j.s.length, mine = pics(t)[0], pic = mine ? src(mine, 1) : j.r.length ? j.pic : "", ed = !O.view; return (J.length > 1 ? '<button type="button" class="jm-back" data-all><span aria-hidden="true">←</span> All previous tours</button>' : "") + (pic ? '<img class="jm-ph" src="' + esc(pic) + '" alt="">' : "") +
      '<h2 tabindex="-1" translate="no">' + esc(t.title) + '</h2><p class="jm-p">' + (O.view ? own(O.name) + " travelled here with Lyamii in " : "") + K.range(t) + ", " + K.n(t.nights + 1, "day") + (t.travellers > 1 ? " for " + t.travellers : "") + "</p>" +
      (gap ? '<p class="jm-p jm-i">' + (none_ ? "Every stop on this map has room for a photo you took there." : K.n(gap, "stop") + (gap > 1 ? " still need" : " still needs") + " a photo of yours.") + "</p>" : "") +
      '<p class="jm-b">' + (j.r.length > 1 && !lots ? PLAY("green") : "") + (gap ? '<button type="button" class="btn ' + (lots ? "green" : "soft") + '" data-ask="">' + (none_ ? "Add a photo for each stop" : "Add the missing " + (gap > 1 ? "photos" : "photo")) + "</button>" : "") + (j.r.length > 1 && lots ? PLAY("soft") : "") + (ed ? '<button type="button" class="btn soft" data-to="jyW">Write your story</button>' : "") + "</p>" +
      (j.s.length ? '<ol class="jm-s" style="--c:' + j.c + '">' + j.s.map(function (s, i) { var L = pics(t, s.p), m = note(t, s.p), w = when(t, s), inn = "<i aria-hidden=\"true\"></i><span><b translate=\"no\">" + esc(s.p) + "</b>" + (w ? "<small>" + w + "</small>" : "") + '<em translate="no">' + esc(m) + "</em></span>" + (L.length ? '<img src="' + src(L[0], 1) + '" alt="" width="46" height="46">' : ""); return "<li" + (i === stop ? ' class="on"' : "") + '><button type="button" data-s="' + i + '" aria-expanded="' + (i === stop) + '">' + inn + "</button>" + (L.length || O.view ? "" : '<button type="button" class="jm-n" data-ask="' + i + '" aria-label="Add your photo of ' + esc(s.p) + '">' + CAM + "</button>") + (i === stop ? inside(t, s) : "") + "</li>"; }).join("") + "</ol>" : '<p class="jm-p">We don’t have the places of this one written down. Tell us and we’ll add them.</p>') +
      (ed ? '<p class="jm-e">' + (t.own ? '<button type="button" class="lk" data-edit>Change details</button><button type="button" class="lk" data-drop>Remove this tour</button>' : '<a class="lk" href="my-tour?trip=' + encodeURIComponent(t.id) + '">Open the full plan</a>') + (J.length > 1 ? "" : '<button type="button" class="lk" data-add>Add another tour</button>') + "</p>" : "");
  }
  function inside(t, s) {
    var L = s.d.filter(function (d) { return d.title; }), Q = pics(t, s.p), h = L.length ? '<ul translate="no">' + L.map(function (d) { return "<li>" + esc(d.title) + "</li>"; }).join("") + "</ul>" : ""; h += Q.length ? '<div class="jm-q">' + Q.map(function (p) { return '<button type="button" data-ph="' + p.id + '" aria-label="Open photo' + (p.caption ? ": " + esc(p.caption) : "") + '"><img src="' + src(p, 1) + '" alt=""></button>'; }).join("") + "</div>" : "";
    if (O.view) { return h ? '<div class="jm-o">' + h + "</div>" : ""; } return '<div class="jm-o">' + h + field(t, s.p, "What comes back when you think of " + own(s.p) + "?", "A smell, a sound, something someone said", 600, 2) + '<label class="btn soft jm-up">More photos of ' + own(s.p) + '<input type="file" accept="image/*" multiple data-up="' + esc(s.p) + '"></label></div>';
  }
  /* a box that saves itself. Its place is a stop on the route, or one of the whole-tour questions ("*story" and so on). */
  function field(t, place, label, hint, max, rows) { var k = t.id + "|" + place, un = k in draft, m = un ? draft[k] : note(t, place), id = "jf" + place.replace(/[^A-Za-z0-9]/g, "_"); return '<div class="jm-f"><label for="' + id + '">' + label + '</label><textarea id="' + id + '" rows="' + rows + '" maxlength="' + max + '" data-trip="' + esc(t.id) + '" data-place="' + esc(place) + '" placeholder="' + hint + '" translate="no">' + esc(m) + '</textarea><p class="jm-ok" role="status">' + (un ? "Not saved yet. Type to try again." : m ? seen(t) : "") + "</p></div>"; }
  function seen(t) { var s = D.shares[t.id]; return s && s.notes ? "People with your link can see it." : "Only you can see it."; }
  function none() {
    var L = O.live, U = O.up; return '<h2 tabindex="-1">Previous tours</h2><p class="jm-p">Been away with us before? Tell us where, and we’ll draw your route on this map with your own photos along the way.</p>' + WAIT() + '<p class="jm-b"><button type="button" class="btn green" data-add>Add a tour you did with us</button></p>' + (L ? '<p class="jm-p"><span translate="no">' + esc(L.title) + "</span> joins this map when you’re home.</p>" : U ? '<p class="jm-p"><span translate="no">' + esc(U.title) + "</span> joins this map after your trip.</p>" : "");
  }
  function panel(focus) { var p = $(".jm-a"); p.innerHTML = F ? window.LyDiary.form(F) : ask ? window.LyDiary.ask(J[at], stop) : !J.length ? none() : at < 0 ? list() : one(J[at]); p.scrollTop = 0; $(".jm").classList.toggle("jm-as", ask === "on"); all("textarea").forEach(grow); if (focus) { $("h2", p).focus({ preventScroll: true }); } }
  function grow(a) { a.style.height = "auto"; a.style.height = Math.min(420, a.scrollHeight + 3) + "px"; }
  function tail() { var j = J[Math.max(0, at)]; return !j || O.view ? "" : '<div class="lv-tk"><a href="reviews"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L9 18z"/><path d="M14.500 6.500l3 3M4 21.500h16"/></svg><span><b>Write a review</b><small>Help someone make up their mind</small></span></a><a href="#passport"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.500" width="14" height="19" rx="2.500"/><circle cx="12" cy="10" r="3.500"/><path d="M9 17.500h6"/></svg><span><b>See your stamps</b><small>There’s one for every tour</small></span></a><a target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’m thinking about my next trip after " + j.t.title + ". ") + '">' + K.icon("wa") + "<span><b>Where to next?</b><small>Tell us and we’ll start planning</small></span></a></div>"; }
  function below() { var o = $(".jm-x"); o.innerHTML = (F || at < 0 ? "" : window.LyDiary.page(J[at])) + (F ? "" : tail()); all("textarea", o).forEach(grow); }

  /* ---------- the map: roads, pins and names ---------- */
  function shown() { return F ? [F.j] : !J.length ? ghost() : at < 0 ? J : [J[at]]; }
  function live() { return !F && J.length > 0; }
  function setPins() {
    pins.innerHTML = ""; P = []; var had = {}; shown().forEach(function (j) { j.s.forEach(function (s, i) {
      if (!s.g || had[key(s.p)]) { return; } had[key(s.p)] = 1; var b = document.createElement(live() ? "button" : "span"), nth = 1e9, im = at >= 0 && !F && pics(j.t, s.p)[0], add = at >= 0 && !F && !O.view && !im; j.r.forEach(function (r, n) { if (key(r.n) === key(s.p)) { nth = Math.min(nth, n); } }); b.className = "jm-pin" + (at >= 0 && !F && i === stop ? " on" : "") + (im ? " pic" : add ? " add" : ""); b.style.setProperty("--c", j.c); b.setAttribute("translate", "no"); b.innerHTML = "<span>" + (im ? '<img src="' + src(im, 1) + '" alt="">' : add ? "<i>" + CAM + "</i>" : "") + esc(s.p) + "</span>";
      if (live()) { b.type = "button"; b.setAttribute("aria-label", add ? "Add your photo of " + s.p : s.p + (at < 0 ? ", on " + j.t.title : "")); b.onclick = function () { if (at < 0) { pick(J.indexOf(j)); } else if (add || ask) { askAt(i); } else { openStop(i); } }; } pins.appendChild(b); P.push({ g: s.g, el: b, i: nth });
    }); });
  }
  function ghost() { var t = O.live || O.up; return t ? [Object.assign(journey(t, 0), { soft: 1 })] : []; }
  function over() {
    if (!map) { return; } var h = ""; shown().forEach(function (j) {
      if (j.w.length < 2) { return; } var q = j.w.map(function (p) { return map.point(p[0], p[1], .002); }), n = j.r.length - 1, cutAt = Math.min(q.length - 1, drawn * SEG), a = Math.floor(cutAt), i, d = "", e = "";
      for (i = 1; i < q.length - 1; i++) { if (i % SEG) { q[i] = [q[i][0], (q[i - 1][1] + q[i][1] * 2 + q[i + 1][1]) / 4]; } }   /* mountains must not make the line shake */
      function at_(p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); } for (i = 0; i <= a; i++) { d += (i ? "L" : "M") + at_(q[i]); }
      var hd = q[a]; if (a < q.length - 1) { var k = cutAt - a; hd = [q[a][0] + (q[a + 1][0] - q[a][0]) * k, q[a][1] + (q[a + 1][1] - q[a][1]) * k]; d += "L" + at_(hd); e = "M" + at_(hd); for (i = a + 1; i < q.length; i++) { e += "L" + at_(q[i]); } }
      if (e && play) { h += '<path class="w" d="' + e + '"/>'; } h += '<path class="e" d="' + d + '"/><path class="r' + (j.soft ? " soft" : "") + '" stroke="' + j.c + '" d="' + d + '"/>'; if (play && drawn < n) { h += '<circle class="g" cx="' + hd[0] + '" cy="' + hd[1] + '" r="17" fill="' + j.c + '"/><circle class="h" cx="' + hd[0] + '" cy="' + hd[1] + '" r="8" stroke="' + j.c + '"/>'; }
    }); svg.innerHTML = h; P.forEach(function (p) { var q = map.point(p.g[0], p.g[1], .002); p.el.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; p.el.classList.toggle("in", drawn >= p.i - .04); });
  }
  /* put each name on the side where it hits the least; names with no room stay hidden until hovered */
  function labels() {
    if (!map) { return; } var B = map.box(), f = free(), way = [], got = P.map(function (p) { p.q = map.point(p.g[0], p.g[1], .002); return [p.q[0] - 10, p.q[1] - 10, p.q[0] + 10, p.q[1] + 10]; });
    shown().forEach(function (j) { j.w.forEach(function (p, i) { if (i % 2) { way.push(map.point(p[0], p[1], .002)); } }); }); all(".jm-z,.jm-cap.on").forEach(function (z) { if (z.offsetWidth) { got.push([z.offsetLeft - 4, z.offsetTop - 4, z.offsetLeft + z.offsetWidth, z.offsetTop + z.offsetHeight]); } });
    P.forEach(function (p) {
      var s = p.el.firstChild, w = s.offsetWidth, h = s.offsetHeight, x = p.q[0], y = p.q[1], best = 1e12, side = "r", hit = 0; [["r", x + 13, y - h / 2], ["l", x - 13 - w, y - h / 2], ["t", x - w / 2, y - 14 - h], ["b", x - w / 2, y + 14]].forEach(function (o, k) {
        var r = [o[1] - 3, o[2] - 2, o[1] + w + 3, o[2] + h + 2], c = k * .5, u = 0; got.forEach(function (g) { u += Math.max(0, Math.min(r[2], g[2]) - Math.max(r[0], g[0])) * Math.max(0, Math.min(r[3], g[3]) - Math.max(r[1], g[1])); }); c += u; way.forEach(function (z) { if (z[0] > r[0] && z[0] < r[2] && z[1] > r[1] && z[1] < r[3]) { c += 40; } }); c += (Math.max(0, f.l + 6 - r[0]) + Math.max(0, r[2] - B[0] + 6) + Math.max(0, 6 - r[1]) + Math.max(0, r[3] - B[1] + 6)) * 400; if (c < best) { best = c; side = o[0]; p.r = r; hit = u; }
      }); var mute = hit > 90; if (!mute) { got.push(p.r); } p.el.classList.remove("r", "l", "t", "b"); p.el.classList.add(side); p.el.classList.toggle("mute", mute);
    });
  }
  function free() { var a = $(".jm-a"), m = $(".jm-m"), w = m.clientWidth, wide = getComputedStyle(a).position === "absolute"; return { w: w, h: m.clientHeight, l: wide ? a.offsetLeft + a.offsetWidth : 0, wide: wide }; }
  function aim(pts, near) {
    var f = free(), X = function (v) { return v / f.w * 2 - 1; }, Y = function (v) { return 1 - v / f.h * 2; }; if (!pts.length) { pts = [[8.1, 77.5], [34, 77], [23.700, 69], [26.500, 93]]; near = 1.2; } if (pts.length === 1) { pts = [[pts[0][0] - 1.6, pts[0][1] - 1.6], [pts[0][0] + 1.6, pts[0][1] + 1.6]]; }
    K.fit(map, pts, f.wide ? [X(f.l + 90), X(f.w - 90), Y(f.h - 80), Y(80)] : [X(52), X(f.w - 84), Y(f.h - 46), Y(50)], { pitch: 50, yaw: f.wide ? -6 : 0, near: near, far: 2.8 });
  }
  function target() { var g = []; if (live() && at >= 0 && stop >= 0 && J[at].s[stop].g) { return [[J[at].s[stop].g], .44]; } shown().forEach(function (j) { j.s.forEach(function (s) { if (s.g) { g.push(s.g); } }); if (at >= 0 || F) { j.w.forEach(function (p, i) { if (i % 6 === 3) { g.push(p); } }); } }); return [g, live() && at >= 0 || F ? .52 : 1.25]; }
  /* glide from the present view to the one that frames the choice: one even movement, no hop */
  function go(quick) {
    cancelAnimationFrame(fly); if (!map) { return; } var V = map.view, a = Object.assign({}, V), t = target(), b, t0, T; aim(t[0], t[1]); b = Object.assign({}, V); if (quick || still) { map.now(); over(); labels(); return; }
    Object.assign(V, a); T = Math.min(1700, 800 + 60 * Math.hypot(a.lat - b.lat, a.lon - b.lon) + 600 * Math.abs(a.dist - b.dist)); t0 = performance.now(); pins.classList.add("fly");
    (function f() { var k = Math.min(1, (performance.now() - t0) / T), e = k * k * k * (k * (k * 6 - 15) + 10), n; for (n in b) { if (typeof b[n] === "number") { V[n] = n === "dist" ? Math.exp(Math.log(a[n]) + (Math.log(b[n]) - Math.log(a[n])) * e) : a[n] + (b[n] - a[n]) * e; } } map.now(); if (k < 1) { fly = requestAnimationFrame(f); } else { pins.classList.remove("fly"); labels(); } })();
  }
  /* the road pours out once, in one go, when a tour opens */
  function trace() { halt(); var n = J[at] ? J[at].r.length - 1 : 0, t0 = performance.now() + 550, T = Math.min(2400, 1100 + n * 160); if (n < 1 || still) { drawn = 1e9; over(); return; } drawn = 0; (function f() { var k = Math.max(0, Math.min(1, (performance.now() - t0) / T)); drawn = k < 1 ? n * (1 - Math.pow(1 - k, 2.2)) : 1e9; over(); run = k < 1 ? requestAnimationFrame(f) : 0; })(); }

  /* ---------- the replay: the map travels along the road and stops where the guest left a photo or a note ---------- */
  function halt() { cancelAnimationFrame(run); run = 0; drawn = 1e9; if (play) { clearTimeout(play.wait); play = null; var c = box && $(".jm-cap"); if (c) { c.classList.remove("on"); } all(".jm-s .now").forEach(function (x) { x.classList.remove("now"); }); var b = $("[data-play]"); if (b) { b.textContent = "Travel it again"; } $(".jm").classList.remove("jm-on"); } }
  function card(j, i) {
    var s = j.s.filter(function (x) { return key(x.p) === key(j.r[i].n); })[0], c = $(".jm-cap"), L = pics(j.t, s.p).slice(0, 3), m = note(j.t, s.p), first = !play.seen[key(s.p)]; play.seen[key(s.p)] = 1;
    all(".jm-s li").forEach(function (li, k) { li.classList.toggle("now", j.s[k] === s); }); if (!first) { L = []; m = ""; }
    if (!L.length && !m && !still) { c.classList.remove("on"); return 0; }
    c.innerHTML = (L.length ? '<div class="jm-fr">' + L.map(function (p, k) { return '<img src="' + src(p, 1) + '" alt="' + esc(p.caption) + '" style="--n:' + k + '"' + (k ? "" : ' class="on"') + ">"; }).join("") + "</div>" : "") + '<p><b translate="no">' + esc(s.p) + "</b>" + (when(j.t, s) ? "<small>" + when(j.t, s) + "</small>" : "") + (m ? '<span translate="no">' + esc(m.length > 150 ? m.slice(0, 147) + "…" : m) + "</span>" : "") + "</p>"; c.classList.add("on");
    all("img", c).forEach(function (im, k, all_) { if (k) { setTimeout(function () { if (im.isConnected) { all_[k - 1].classList.remove("on"); im.classList.add("on"); } }, 2000 * k); } });
    return Math.max(L.length * 2000, m ? 1500 + Math.min(150, m.length) * 28 : 0, still ? 1600 : 1900) + 300;
  }
  function replay() {
    var j = J[at], n = j.r.length - 1, b = $("[data-play]"); if (play) { halt(); over(); go(); return; } halt(); cancelAnimationFrame(fly); pins.classList.remove("fly");
    pics(j.t).forEach(function (p) { if (p.place) { new Image().src = src(p, 1); } }); play = { seen: {} }; b.textContent = "Stop"; $(".jm").classList.add("jm-on"); var me = play;
    function done() { halt(); over(); go(); }
    if (still) { (function step(i) { if (play !== me) { return; } drawn = i >= n ? 1e9 : i; over(); var h = card(j, i); play.wait = setTimeout(function () { if (i < n) { step(i + 1); } else { done(); } }, Math.max(900, h)); })(0); return; }
    var V = map.view, f = free(), keepD = V.dist, G = target(), snap = Object.assign({}, V), wide; aim(G[0], .52); wide = V.dist; Object.assign(V, snap);
    var close = Math.max(.42, Math.min(wide, wide * .74)), room = 0, sx, sy, i = 0, k = 0, hold = 0, was = performance.now(), v0 = 0, v1, ms; drawn = 0; hold = Math.max(700, card(j, 0)); function shows(i) { var p = j.r[i].n; return (pics(j.t, p).length || note(j.t, p)) && !me.seen[key(p)]; } function rich(i) { return i === n || shows(i); }
    function leg() { var a = j.r[i].g, b = j.r[i + 1].g; ms = Math.max(950, Math.min(3200, 700 + 330 * Math.hypot(a[0] - b[0], a[1] - b[1]))); v1 = rich(i + 1) ? 0 : 1; } leg();
    (function tick() {
      if (play !== me) { return; } var now = performance.now(), dt = Math.min(60, now - was), g, e; was = now;
      if (hold > 0) { hold -= dt; if (hold <= 0) { if (drawn >= n) { done(); return; } $(".jm-cap").classList.remove("on"); all(".jm-s .now").forEach(function (x) { x.classList.remove("now"); }); } } else { k = Math.min(1, k + dt / ms); e = k * k * (3 - 2 * k) + v0 * (k * k * k - 2 * k * k + k) + v1 * (k * k * k - k * k); drawn = i + e; if (k >= 1) { i++; k = 0; drawn = i; v0 = v1; hold = card(j, i); if (i >= n) { hold = Math.max(hold, 900); } else { leg(); if (hold) { v0 = 0; labels(); } } } }
      room = hold > 0 ? $(".jm-cap").classList.contains("on") : k > .55 && i < n && shows(i + 1);   /* move aside only while there is a photo or note to show */
      sx = (f.l + (room ? f.wide ? f.w - f.l > 620 ? 210 : 0 : 90 : 0) + f.w) / f.w - 1; sy = !room ? 0 : !f.wide ? .32 : f.w - f.l > 620 ? .06 : .3;
      g = spot(j, Math.min(n, drawn + (hold > 0 ? 0 : .12))); e = 1 - Math.exp(-dt / 520); V.lat += (g[0] - V.lat) * e; V.lon += (g[1] - V.lon) * e; V.dist += (close - V.dist) * e * .7; V.sx += (sx - V.sx) * e; V.sy += (sy - V.sy) * e; V.yaw += ((f.wide ? -6 : 0) - V.yaw) * e; map.now(); run = requestAnimationFrame(tick);
    })();
  }

  function sync() { var j = !F && J[at], ph = $(".jm-far"), away = j && !j.r.length && (pics(j.t)[0] || j.pic); ph.hidden = !away; if (away) { ph.src = away === j.pic ? j.pic : src(away); } $(".jm-z").hidden = !!away; }
  function pick(i) { flush(); F = null; ask = ""; at = i; stop = -1; panel(true); below(); setPins(); sync(); go(); trace(); lift(); }
  /* one stop at a time: "which photo is this place for you?" The map goes there, and the photo lands on it. i = -1 closes the round */
  function askAt(i) { flush(); halt(); F = null; ask = i < 0 ? "done" : "on"; stop = i; panel(true); setPins(); sync(); drawn = 1e9; go(); lift(); }
  function openStop(i) {
    ask = ""; flush(); halt(); stop = stop === i ? -1 : i; var y = $(".jm-a").scrollTop, f = document.activeElement && box.contains(document.activeElement) && document.activeElement.dataset.s; panel(); $(".jm-a").scrollTop = y; setPins(); go(); var b = $('[data-s="' + i + '"]'); if (f !== undefined && b) { b.focus({ preventScroll: true }); }
    if (stop >= 0 && b) { var a = $(".jm-a"), li = b.parentNode; if (free().wide) { var r = li.getBoundingClientRect(), q = a.getBoundingClientRect(); if (r.bottom > q.bottom - 10) { a.scrollTo({ top: a.scrollTop + Math.min(r.bottom - q.bottom + 16, r.top - q.top - 10), behavior: still ? "auto" : "smooth" }); } } else if (f === undefined || f === false) { li.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }); } }
  }
  function home(sel) { flush(); halt(); F = null; if (ask) { ask = ""; } else { at = J.length === 1 ? 0 : -1; } stop = -1; panel(); below(); setPins(); sync(); go(); var b = sel && $(sel) || $(".jm-a h2"); b.focus({ preventScroll: true }); }
  /* on a phone the map is above the words: bring it back into view when something new is drawn on it */
  function lift() { if (!free().wide) { $(".jm").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); } }

  /* ---------- light, drag and zoom ---------- */
  function light() {
    var dark = document.documentElement.dataset.theme === "dark", base = Math.floor((Date.now() + 198e5) / 864e5) * 864e5 - 198e5; map.sun(base + (dark ? 17.200 : 15.700) * 36e5, dark ? { deep: [.10, .13, .24], shal: [.18, .22, .32], near: [.20, .22, .30], sd: [.018, -.012], sk: .5, wa: [.12, .09, .11], wb: [.38, .31, .30], rim: [.75, .72, .8] } : { deep: [.40, .62, .69], shal: [.66, .82, .83], near: [.76, .82, .79], sd: [.018, -.012], sk: .5, wa: [.34, .25, .18], wb: [.70, .56, .42], rim: [1, .97, .88] });
  }
  function clamp() { var V = map.view; V.dist = Math.max(.36, Math.min(2.8, V.dist)); V.lat = Math.max(4, Math.min(38, V.lat)); V.lon = Math.max(62, Math.min(102, V.lon)); }
  function zoom(k) { if (play) { halt(); } cancelAnimationFrame(fly); pins.classList.remove("fly"); var V = map.view, a = V.dist, b = Math.max(.36, Math.min(2.8, a * k)), t0 = performance.now(); (function f() { var q = still ? 1 : Math.min(1, (performance.now() - t0) / 320); V.dist = a + (b - a) * (1 - Math.pow(1 - q, 3)); map.now(); if (q < 1) { fly = requestAnimationFrame(f); } else { labels(); } })(); }
  function drag(el) {
    var on = null; el.addEventListener("pointerdown", function (e) { if (!map || e.button || e.target.closest("button")) { return; } if (play) { halt(); over(); } cancelAnimationFrame(fly); pins.classList.remove("fly"); var c = map.view, a = map.point(c.lat, c.lon, 0), b = map.point(c.lat, c.lon + 1, 0), d = map.point(c.lat + 1, c.lon, 0); on = { x: e.clientX, y: e.clientY, lat: c.lat, lon: c.lon, sx: Math.max(4, Math.abs(b[0] - a[0])), sy: Math.max(4, Math.abs(d[1] - a[1])) }; try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add("drag"); });
    el.addEventListener("pointermove", function (e) { if (!on) { return; } map.view.lon = on.lon - (e.clientX - on.x) / on.sx; map.view.lat = on.lat + (e.clientY - on.y) / on.sy; clamp(); map.draw(); });
    function off() { if (on) { on = null; el.classList.remove("drag"); labels(); } } el.addEventListener("pointerup", off); el.addEventListener("pointercancel", off);
  }
  function mapStart() {
    var me = ++born; K.relief().then(function (E) {
      if (me !== born) { return; } function make(flat) { map = flat ? null : E.make(cv, { base: "", small: innerWidth < 641 }); if (!map) { map = E.flat(cv, { base: "" }); } map.size(); dim = [cv.clientWidth, cv.clientHeight]; map.onframe = over; light(); return map.load(); }
      function swap() { var c = cv.cloneNode(); cv.replaceWith(c); cv = c; return make(true); } cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (me === born) { halt(); swap().then(function () { go(true); }); } });
      make(K.soft() || navigator.connection && navigator.connection.saveData).catch(swap).then(function () { if (me !== born) { return; } go(true); $(".jm-m").classList.add("ok"); if (at >= 0 && !F) { trace(); } });
    }).catch(function () { $(".jm-m").classList.add("off"); });
  }
  function resize() { if (!map || !cv.clientWidth || dim[0] === cv.clientWidth && dim[1] === cv.clientHeight) { return; } if (play) { halt(); } dim = [cv.clientWidth, cv.clientHeight]; map.size(); go(true); }

  /* ---------- the guest's own words, saved as they type ---------- */
  function save(a) {
    var id = a.dataset.trip, p = a.dataset.place, k = id + "|" + p, o = a.nextElementSibling, v = a.value.trim(), M, was, j = J.filter(function (x) { return x.t.id === id; })[0]; clearTimeout(timers[k]); if (!j || O.view) { return Promise.resolve(); } M = D.memories[id] = D.memories[id] || {}; was = M[p] || ""; if (v === was) { delete draft[k]; return Promise.resolve(); }
    M[p] = v; word(j, p, v); function no(t) { if (M[p] !== v) { return; } M[p] = was; draft[k] = v; word(j, p, was); o.textContent = t; if (!a.isConnected) { K.toast("Your note didn’t save. Open it and try once more.", true); } }
    return A.post("memory", { trip: id, place: p, note: v }).then(function (r) { if (r.ok) { delete draft[k]; o.textContent = v ? "Saved. " + seen(j.t) : "Removed."; return; } if (r.status === 401) { K.oops(r, "profile#previous"); } no(r.error || "Not saved. Type something to try again."); }, function () { no("Not saved. Check your internet, then type again."); });
  }
  function word(j, p, v) { if (J[at] !== j) { return; } j.s.forEach(function (s, i) { var e = $('[data-s="' + i + '"] em'); if (s.p === p && e) { e.textContent = v; } }); }
  function flush() { return !box || O.view ? Promise.resolve() : Promise.all(all("textarea[data-place]").map(save)); }

  /* ---------- draw and listen ---------- */
  function fill() { var keep = J[at] && J[at].t.id; J = O.past.map(journey); at = -1; J.forEach(function (j, i) { if (j.t.id === keep) { at = i; } }); if (at < 0 && J.length === 1) { at = 0; } }
  function draw() {
    J = []; at = -1; stop = -1; ask = ""; F = null; fill();
    box.innerHTML = '<section class="jm" aria-label="' + (O.view ? "The journey" : "Previous tours") + '"><div class="jm-m"><canvas aria-hidden="true"></canvas><svg class="jm-v" aria-hidden="true"></svg><div class="jm-ps"></div><img class="jm-far" alt="" hidden><div class="jm-cap" aria-hidden="true"></div><div class="jm-z" role="group" aria-label="Map"><button type="button" data-z=".72" aria-label="Zoom in">+</button><button type="button" data-z="1.39" aria-label="Zoom out">−</button><button type="button" data-fit aria-label="Show the whole route"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div><div class="jm-a"></div></section><div class="jm-x"></div>';
    cv = $("canvas"); svg = $(".jm-v"); pins = $(".jm-ps"); map = null; panel(); below(); setPins(); sync(); drag($(".jm-m")); mapStart();
    if (eye) { eye.disconnect(); } if (window.ResizeObserver) { eye = new ResizeObserver(resize); eye.observe($(".jm-m")); }
  }
  function wire() {
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.closest("dialog")) { return; } var x = b.dataset;
      if (x.j) { pick(+x.j); } else if (x.s) { openStop(+x.s); } else if ("ask" in x) { askAt(x.ask ? +x.ask : J[at].s.indexOf(bare(J[at])[0])); } else if ("all" in x) { var was = at; at = -1; home(); if (J.length > 1) { $('[data-j="' + was + '"]').focus({ preventScroll: true }); } }
      else if ("play" in x) { flush(); if (stop >= 0 || ask) { stop = -1; ask = ""; panel(); setPins(); $("[data-play]").focus({ preventScroll: true }); } if (map) { replay(); if (play) { lift(); } } }
      else if (x.z && map) { zoom(+x.z); } else if ("fit" in x && map) { if (play) { halt(); } if (stop >= 0) { openStop(stop); } else { go(); } }
      else if (x.to) { var o = document.getElementById(x.to); o.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); $("h3", o).focus({ preventScroll: true }); }
      else { window.LyDiary.click(b, x); }
    });
    box.addEventListener("input", function (e) { var a = e.target; if (a.matches("textarea[data-place]")) { grow(a); a.nextElementSibling.textContent = ""; var k = a.dataset.trip + "|" + a.dataset.place; clearTimeout(timers[k]); timers[k] = setTimeout(function () { save(a); }, 1100); } });
    addEventListener("pagehide", flush); document.addEventListener("visibilitychange", function () { if (document.hidden) { flush(); } });   /* closing the page saves the last words too */
    box.addEventListener("focusout", function (e) { if (e.target.matches("textarea[data-place]")) { save(e.target); } });
    window.LyDiary.wire(box);
  }
  /* what js/diary.js may ask of the map */
  window.LyDiary.bind({
    src: src, pics: pics, note: note, field: field, key: key, seen: seen, journey: journey, grow: grow, wa: wa, get D() { return D; }, get O() { return O; }, get F() { return F; }, get box() { return box; }, trip: function () { return J[at] || null; },
    form: function (f) { flush(); halt(); if (f) { stop = -1; ask = ""; } F = f; panel(true); below(); setPins(); sync(); drawn = 1e9; go(); lift(); }, home: home,
    ask: askAt, bare: bare, CAM: CAM, get asking() { return ask === "on" ? stop : -1; },
    preview: function () { setPins(); go(); },
    /* photos changed: refresh what shows them, without touching a box somebody is typing in */
    photos: function (t) { if (!J[at] || J[at].t.id !== t.id || F) { return; } var y = $(".jm-a").scrollTop, busy = document.activeElement; if (!ask && !(busy && busy.matches(".jm-a textarea"))) { flush(); panel(); $(".jm-a").scrollTop = y; } setPins(); sync(); over(); labels(); },
    trips: function (open) { O.past = O.changed(); F = null; ask = ""; at = -1; stop = -1; fill(); J.forEach(function (j, i) { if (j.t.id === open) { at = i; } }); panel(true); below(); setPins(); sync(); go(); if (at >= 0) { trace(); } lift(); }
  });
  new MutationObserver(function () { if (map) { light(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.LyPast = {
    /* o: past = finished trips, newest first; live and up = the trip that is on or next; wait = email not confirmed yet; changed() = the list after a tour was added.
       On the shared page: view = true, name and token. */
    into: function (el, data, o) { born++; draft = {}; map = null; if (box) { cancelAnimationFrame(run); play = null; } cancelAnimationFrame(fly); run = 0; box = el; D = data; O = o; J = []; at = -1; stop = -1; ask = ""; F = null; wire(); },
    open: function () { if (!box) { return; } if (box.firstChild) { resize(); } else { draw(); } },
    add: function () { this.open(); window.LyDiary.add(); },
    rest: function () { if (box && box.firstChild) { if (play) { halt(); over(); } } return flush(); },
    flush: flush
  };
})();
