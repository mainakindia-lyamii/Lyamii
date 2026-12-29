/* My profile, Previous tours: one map with every finished journey on it. Pick a tour and the map flies there;
   pick a stop to read its dates and write a line about it. Uses the same relief map as the tour page (js/india-relief.js). */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, still = matchMedia("(prefers-reduced-motion: reduce)").matches, esc = K.esc, own = K.own;
  var COL = ["#ffb22e", "#ff7a66", "#5fd6c4", "#c3a2ff", "#a6e05a", "#ff9ad1"];
  var box = null, D, O, J = [], at = -1, stop = -1, map = null, cv, svg, pins, P = [], drawn = 1e9, run = 0, fly = 0, eye = null, nt = 0, born = 0, dim = [0, 0], draft = {};
  function $(s, r) { return (r || box).querySelector(s); }
  function all(s, r) { return [].slice.call((r || box).querySelectorAll(s)); }
  function key(p) { return String(p || "").toLowerCase().replace(/[^a-z]+/g, " ").trim(); }
  function wa(t) { return "https://wa.me/" + K.WA + "?text=" + encodeURIComponent(t); }
  function inMap(p) { return p.g[0] > 6 && p.g[0] < 37 && p.g[1] > 67.5 && p.g[1] < 98; }

  /* ---------- a trip as the map needs it: the full route, and each place once with its days ---------- */
  function journey(t, i) {
    var x = K.tour(t.tour), r = t.route.length ? t.route : K.places(t), last = "", S; if (!r.length && x) { r = x.r; }
    S = K.uniq(r).map(function (p) { return { p: p, d: [], g: (K.onMap([p])[0] || {}).g }; }); t.days.slice().sort(function (a, b) { return a.day - b.day; }).forEach(function (d) { var k = key(d.place) || last; last = k; S.forEach(function (s) { if (key(s.p) === k) { s.d.push(d); } }); });
    r = K.onMap(r).filter(inMap); S.forEach(function (s) { if (s.g && !inMap(s)) { s.g = null; } }); return { t: t, r: r, s: S, c: COL[i % COL.length], pic: x ? "images/tours/card/" + x.id + ".webp" : "" };
  }
  function when(t, s) { var L = s.d, a = L[0], z = L[L.length - 1], m = { day: "numeric", month: "long" }; return !a ? "" : a === z ? K.fmt(t.start, { weekday: "long", day: "numeric", month: "long" }, a.day - 1) : z.day - a.day === L.length - 1 ? K.fmt(t.start, K.date(t.start, a.day - 1).getMonth() === K.date(t.start, z.day - 1).getMonth() ? { day: "numeric" } : m, a.day - 1) + " to " + K.fmt(t.start, m, z.day - 1) : K.n(L.length, "day"); }
  function note(t, p) { return (D.memories[t.id] || {})[p] || ""; }

  /* ---------- the panel ---------- */
  function sum() { var d = 0, p = []; J.forEach(function (j) { d += j.t.nights + 1; j.s.forEach(function (s) { p.push(key(s.p)); }); }); p = K.uniq(p).length; return K.n(J.length, "tour") + (p ? ", " + K.n(p, "place") : "") + " and " + K.n(d, "day") + " with us."; }
  function line(j) { return '<svg class="jm-k" viewBox="0 0 14 44" aria-hidden="true"><path d="M7 7V37" stroke="' + j.c + '" stroke-width="4"/><circle cx="7" cy="7" r="5" fill="#fff" stroke="' + j.c + '" stroke-width="3.500"/><circle cx="7" cy="37" r="5" fill="' + j.c + '"/></svg>'; }
  function list() {
    return '<h2 tabindex="-1">Previous tours</h2><p class="jm-p">' + sum() + ' Pick one to see where it went.</p><ul class="jm-l">' + J.map(function (j, i) { return '<li><button type="button" data-j="' + i + '">' + line(j) + '<span><b translate="no">' + esc(j.t.title) + "</b><small>" + K.fmt(j.t.start, { month: "long", year: "numeric" }) + ", " + K.n(j.t.nights + 1, "day") + "</small></span></button></li>"; }).join("") + "</ul>";
  }
  function one(j) {
    var t = j.t; return (J.length > 1 ? '<button type="button" class="jm-back" data-all><span aria-hidden="true">←</span> All previous tours</button>' : "") + (j.pic && j.r.length ? '<img class="jm-ph" src="' + esc(j.pic) + '" alt="" width="640" height="480">' : "") +
      '<h2 tabindex="-1" translate="no">' + esc(t.title) + '</h2><p class="jm-p">' + K.range(t) + ", " + K.n(t.nights + 1, "day") + (t.travellers > 1 ? " for " + t.travellers : "") + "</p>" +
      '<p class="jm-b">' + (j.r.length > 1 ? '<button type="button" class="btn green" data-play>Replay the journey</button>' : "") + '<a class="btn soft" href="my-tour?trip=' + encodeURIComponent(t.id) + '">Tour page</a></p>' +
      (j.s.length ? '<ol class="jm-s" style="--c:' + j.c + '">' + j.s.map(function (s, i) { return "<li" + (i === stop ? ' class="on"' : "") + '><button type="button" data-s="' + i + '" aria-expanded="' + (i === stop) + '"><i aria-hidden="true"></i><span><b translate="no">' + esc(s.p) + "</b>" + (when(t, s) ? "<small>" + when(t, s) + "</small>" : "") + '<em translate="no">' + esc(note(t, s.p)) + "</em></span></button>" + (i === stop ? inside(t, s) : "") + "</li>"; }).join("") + "</ol>" : '<p class="jm-p">We don’t have the places of this tour on file. Ask us and we’ll add them.</p>');
  }
  function inside(t, s) {
    var L = s.d.filter(function (d) { return d.title; }), k = t.id + "|" + s.p, un = k in draft, m = un ? draft[k] : note(t, s.p); return '<div class="jm-o">' + (L.length ? '<ul translate="no">' + L.map(function (d) { return "<li>" + esc(d.title) + "</li>"; }).join("") + "</ul>" : "") + '<label for="jmN">What do you remember from ' + own(s.p) + '?</label><textarea id="jmN" rows="2" maxlength="600" data-place="' + esc(s.p) + '" placeholder="One line is enough" translate="no">' + esc(m) + '</textarea><p class="jm-ok" role="status">' + (un ? "Not saved yet. Press Enter or type to try again." : m ? "Only you can see it." : "") + "</p></div>";
  }
  function none() {
    var L = O.live, U = O.up; return '<h2 tabindex="-1">Previous tours</h2>' + (L ? '<p class="jm-p">You’re on your first tour with us now. When you’re home, <span translate="no">' + esc(L.title) + '</span> stays on this map with your notes.</p><p class="jm-b"><a class="btn green" href="#live">Open today’s plan</a></p>'
      : U ? '<p class="jm-p">Your first line on this map will be <span translate="no">' + esc(U.title) + "</span>, starting " + K.fmt(U.start, { day: "numeric", month: "long" }) + '.</p><p class="jm-b"><a class="btn green" href="#upcoming">See your upcoming tour</a></p>'
      : '<p class="jm-p">Every tour you finish is drawn on this map, with its stops, dates and your own notes.</p><p class="jm-b"><a class="btn green" href="my-tour">Plan your first one</a><a class="btn soft" href="tours">Browse tours</a></p>');
  }
  function panel(focus) { var p = $(".jm-a"); p.innerHTML = !J.length ? none() : at < 0 ? list() : one(J[at]); p.scrollTop = 0; grow(); if (focus) { $("h2", p).focus({ preventScroll: true }); } }
  function grow() { var a = $("#jmN"); if (a) { a.style.height = "auto"; a.style.height = Math.min(170, a.scrollHeight + 2) + "px"; } }
  function tail() { var j = J[Math.max(0, at)]; return !j ? "" : '<div class="lv-tk"><a href="reviews"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L9 18z"/><path d="M14.500 6.500l3 3M4 21.500h16"/></svg><span><b>Write a review</b><small>It helps the next traveller decide</small></span></a><a href="#passport"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.500" width="14" height="19" rx="2.500"/><circle cx="12" cy="10" r="3.500"/><path d="M9 17.500h6"/></svg><span><b>See your stamps</b><small>In your travel passport</small></span></a><a target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’m back from " + j.t.title + " and thinking about the next one. ") + '">' + K.icon("wa") + "<span><b>Plan the next one</b><small>Tell us where you’d like to go</small></span></a></div>"; }

  /* ---------- the map: routes, pins and names ---------- */
  function shown() { return at < 0 ? J : [J[at]]; }
  function setPins() {
    pins.innerHTML = ""; P = []; var seen = {}, L = J.length ? shown() : ghost(); L.forEach(function (j) { j.s.forEach(function (s, i) {
      if (!s.g || seen[key(s.p)]) { return; } seen[key(s.p)] = 1; var b = document.createElement(J.length ? "button" : "span"), nth = 1e9; j.r.forEach(function (r, n) { if (key(r.n) === key(s.p)) { nth = Math.min(nth, n); } }); b.className = "jm-pin" + (at >= 0 && i === stop ? " on" : ""); b.style.setProperty("--c", j.c); b.setAttribute("translate", "no"); b.innerHTML = "<span>" + esc(s.p) + "</span>";
      if (J.length) { b.type = "button"; b.setAttribute("aria-label", s.p + (at < 0 ? ", on " + j.t.title : "")); b.onclick = function () { if (at < 0) { pick(J.indexOf(j)); } else { openStop(i); } }; } pins.appendChild(b); P.push({ g: s.g, el: b, i: nth });
    }); });
  }
  function ghost() { var t = O.live || O.up; return t ? [Object.assign(journey(t, 0), { soft: 1 })] : []; }
  function over() {
    if (!map) { return; } var sh = "", ln = "", L = J.length ? shown() : ghost(), k; L.forEach(function (j) { var r = j.r, i; for (i = 1; i < r.length; i++) {
      k = at < 0 ? 1 : Math.max(0, Math.min(1, drawn - i + 1)); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; if (k <= 0) { continue; } var d = K.leg(map, r[i - 1].g, r[i].g, 1, k); sh += '<path class="s" d="' + K.leg(map, r[i - 1].g, r[i].g, 0, k) + '"/>'; ln += '<path class="e" d="' + d + '"/><path class="r' + (j.soft ? " soft" : "") + '" stroke="' + j.c + '" d="' + d + '"/>';
      if (run && k < 1) { var q = d.slice(d.lastIndexOf("L") + 1).split(" "); ln += '<circle class="h" cx="' + q[0] + '" cy="' + q[1] + '" r="8" stroke="' + j.c + '"/>'; }
    } }); svg.innerHTML = sh + ln; P.forEach(function (p) { var q = map.point(p.g[0], p.g[1], .003); p.el.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; p.el.classList.toggle("in", drawn >= p.i - .08); });
  }
  /* put each name on the side where it hits the least; on the big picture, names with no room stay hidden until hovered */
  function labels() {
    if (!map) { return; } var B = map.box(), f = free(), L = J.length ? shown() : ghost(), way = [], got = P.map(function (p) { p.q = map.point(p.g[0], p.g[1], .003); return [p.q[0] - 10, p.q[1] - 10, p.q[0] + 10, p.q[1] + 10]; });
    L.forEach(function (j) { j.r.forEach(function (p, i) { if (i) { K.leg(map, j.r[i - 1].g, p.g, 1, 1).slice(1).split("L").forEach(function (z) { way.push(z.split(" ").map(Number)); }); } }); });
    var z = $(".jm-z"); if (z.offsetWidth) { got.push([z.offsetLeft - 4, z.offsetTop - 4, z.offsetLeft + z.offsetWidth, z.offsetTop + z.offsetHeight]); }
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
  function target() { var L = J.length ? shown() : ghost(), g = []; if (at >= 0 && stop >= 0 && J[at].s[stop].g) { return [[J[at].s[stop].g], .44]; } L.forEach(function (j) { j.s.forEach(function (s) { if (s.g) { g.push(s.g); } }); }); return [g, at < 0 ? 1.25 : .52]; }
  /* fly from the present view to the one that frames the choice */
  function go(quick) {
    cancelAnimationFrame(fly); if (!map) { return; } var V = map.view, a = Object.assign({}, V), t = target(), b, t0, T; aim(t[0], t[1]); b = Object.assign({}, V); if (quick || still) { map.now(); over(); labels(); return; }
    Object.assign(V, a); T = Math.min(1500, 700 + 260 * Math.hypot(a.lat - b.lat, a.lon - b.lon) / 6 + 500 * Math.abs(a.dist - b.dist)); t0 = performance.now(); pins.classList.add("fly");
    (function f() { var k = Math.min(1, (performance.now() - t0) / T), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, n; for (n in b) { if (typeof b[n] === "number") { V[n] = a[n] + (b[n] - a[n]) * e; } } V.dist += Math.sin(e * Math.PI) * Math.min(.35, Math.hypot(a.lat - b.lat, a.lon - b.lon) * .025); map.now(); if (k < 1) { fly = requestAnimationFrame(f); } else { pins.classList.remove("fly"); labels(); } })();
  }
  function trace(ms) { cancelAnimationFrame(run); run = 0; var n = at < 0 ? 0 : J[at].r.length - 1, t0; if (n < 1 || still) { drawn = 1e9; over(); return; } drawn = 0; t0 = performance.now() + (ms ? 500 : 750); ms = ms || Math.max(380, Math.min(800, 2600 / n)); (function f() { drawn = Math.max(0, (performance.now() - t0) / ms); var i = Math.floor(drawn + .05); all(".jm-s li").forEach(function (li, k) { var s = J[at] && J[at].s[k]; if (s) { li.classList.toggle("now", ms > 850 && drawn <= n && J[at].r[Math.min(n, i)] && key(J[at].r[Math.min(n, i)].n) === key(s.p)); } }); if (drawn < n) { run = requestAnimationFrame(f); over(); } else { run = 0; drawn = 1e9; over(); setTimeout(function () { all(".jm-s .now").forEach(function (x) { x.classList.remove("now"); }); }, 900); } })(); }
  function sync() { var j = J[at], ph = $(".jm-far"), away = j && !j.r.length && j.pic; ph.hidden = !away; if (away) { ph.src = j.pic; } $(".jm-z").hidden = !!away; var t = $(".lv-tk"); if (t) { t.outerHTML = tail(); } }
  function pick(i) { keep(); at = i; stop = -1; panel(true); setPins(); sync(); go(); trace(); lift(); }
  function openStop(i, quiet) {
    keep(); stop = stop === i ? -1 : i; var y = $(".jm-a").scrollTop, f = document.activeElement && box.contains(document.activeElement) && document.activeElement.dataset.s; panel(); $(".jm-a").scrollTop = y; cancelAnimationFrame(run); run = 0; drawn = 1e9; setPins(); go(); var b = $('[data-s="' + i + '"]'); if (f !== undefined && b) { b.focus({ preventScroll: true }); }
    if (stop >= 0 && b) { var a = $(".jm-a"), li = b.parentNode; if (free().wide) { var r = li.getBoundingClientRect(), q = a.getBoundingClientRect(); if (r.bottom > q.bottom - 10) { a.scrollTo({ top: a.scrollTop + Math.min(r.bottom - q.bottom + 16, r.top - q.top - 10), behavior: still ? "auto" : "smooth" }); } } else if (!quiet && f === undefined) { li.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "nearest" }); } }
  }
  /* on a phone the map is above the words: bring it back into view when something new is drawn on it */
  function lift() { if (!free().wide) { $(".jm").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); } }

  /* ---------- light, drag and zoom ---------- */
  function light() {
    var dark = document.documentElement.dataset.theme === "dark", base = Math.floor((Date.now() + 198e5) / 864e5) * 864e5 - 198e5; map.sun(base + (dark ? 17.200 : 15.700) * 36e5, dark ? { deep: [.10, .13, .24], shal: [.18, .22, .32], near: [.20, .22, .30], sd: [.018, -.012], sk: .5, wa: [.12, .09, .11], wb: [.38, .31, .30], rim: [.75, .72, .8] } : { deep: [.40, .62, .69], shal: [.66, .82, .83], near: [.76, .82, .79], sd: [.018, -.012], sk: .5, wa: [.34, .25, .18], wb: [.70, .56, .42], rim: [1, .97, .88] });
  }
  function clamp() { var V = map.view; V.dist = Math.max(.36, Math.min(2.8, V.dist)); V.lat = Math.max(4, Math.min(38, V.lat)); V.lon = Math.max(62, Math.min(102, V.lon)); }
  function zoom(k) { cancelAnimationFrame(fly); pins.classList.remove("fly"); var V = map.view, a = V.dist, b = Math.max(.36, Math.min(2.8, a * k)), t0 = performance.now(); (function f() { var q = still ? 1 : Math.min(1, (performance.now() - t0) / 320); V.dist = a + (b - a) * (1 - Math.pow(1 - q, 3)); map.now(); if (q < 1) { fly = requestAnimationFrame(f); } else { labels(); } })(); }
  function drag(el) {
    var on = null; el.addEventListener("pointerdown", function (e) { if (!map || e.button || e.target.closest("button")) { return; } cancelAnimationFrame(fly); pins.classList.remove("fly"); var c = map.view, a = map.point(c.lat, c.lon, 0), b = map.point(c.lat, c.lon + 1, 0), d = map.point(c.lat + 1, c.lon, 0); on = { x: e.clientX, y: e.clientY, lat: c.lat, lon: c.lon, sx: Math.max(4, Math.abs(b[0] - a[0])), sy: Math.max(4, Math.abs(d[1] - a[1])) }; try { el.setPointerCapture(e.pointerId); } catch (x) {} el.classList.add("drag"); });
    el.addEventListener("pointermove", function (e) { if (!on) { return; } map.view.lon = on.lon - (e.clientX - on.x) / on.sx; map.view.lat = on.lat + (e.clientY - on.y) / on.sy; clamp(); map.draw(); });
    function off() { if (on) { on = null; el.classList.remove("drag"); labels(); } } el.addEventListener("pointerup", off); el.addEventListener("pointercancel", off);
  }
  function mapStart() {
    var me = ++born; K.relief().then(function (E) {
      if (me !== born) { return; } function make(flat) { map = flat ? null : E.make(cv, { base: "", small: innerWidth < 641 }); if (!map) { map = E.flat(cv, { base: "" }); } map.size(); dim = [cv.clientWidth, cv.clientHeight]; map.onframe = over; light(); return map.load(); }
      function swap() { var c = cv.cloneNode(); cv.replaceWith(c); cv = c; return make(true); } cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); if (me === born) { swap().then(function () { go(true); }); } });
      make(K.soft() || navigator.connection && navigator.connection.saveData).catch(swap).then(function () { if (me !== born) { return; } go(true); $(".jm-m").classList.add("ok"); if (at >= 0) { trace(); } });
    }).catch(function () { $(".jm-m").classList.add("off"); });
  }
  function resize() { if (!map || !cv.clientWidth || dim[0] === cv.clientWidth && dim[1] === cv.clientHeight) { return; } dim = [cv.clientWidth, cv.clientHeight]; map.size(); go(true); }

  /* ---------- the guest's own line, saved as they type ---------- */
  function keep() {
    clearTimeout(nt); nt = 0; var a = box && $("#jmN"), o = box && $(".jm-ok"), j = J[at], p, v, M, was, k; if (!a || !j) { return Promise.resolve(); } p = a.dataset.place; v = a.value.trim(); k = j.t.id + "|" + p; M = D.memories[j.t.id] = D.memories[j.t.id] || {}; was = M[p] || ""; if (v === was) { delete draft[k]; return Promise.resolve(); }
    M[p] = v; var em = $("em", a.closest("li")); em.textContent = v; function no(t) {
      if (M[p] !== v) { return; } M[p] = was; draft[k] = v; o.textContent = t; if (J[at] !== j) { K.toast("Your note about " + p + " wasn’t saved. Open it to try again."); return; }
      j.s.forEach(function (s, i) { var e = $('[data-s="' + i + '"] em'); if (s.p === p && e) { e.textContent = was; } }); if (!o.isConnected) { K.toast("Your note about " + p + " wasn’t saved. Open it to try again."); }
    }
    return A.post("memory", { trip: j.t.id, place: p, note: v }).then(function (r) { if (r.ok) { delete draft[k]; o.textContent = v ? "Saved. Only you can see it." : "Removed."; return; } if (r.status === 401) { K.oops(r); } no(r.error || "Not saved. Type something to try again."); }, function () { no("Not saved. Check your internet, then type again."); });
  }

  /* ---------- draw and listen ---------- */
  function draw() {
    J = O.past.map(journey); at = J.length === 1 ? 0 : -1; stop = -1;
    box.innerHTML = '<section class="jm" aria-label="Previous tours"><div class="jm-m"><canvas aria-hidden="true"></canvas><svg class="jm-v" aria-hidden="true"></svg><div class="jm-ps"></div><img class="jm-far" alt="" hidden><div class="jm-z" role="group" aria-label="Map"><button type="button" data-z=".72" aria-label="Zoom in">+</button><button type="button" data-z="1.39" aria-label="Zoom out">−</button><button type="button" data-fit aria-label="Show the whole route"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div><div class="jm-a"></div></section>' + tail();
    cv = $("canvas"); svg = $(".jm-v"); pins = $(".jm-ps"); map = null; panel(); setPins(); sync(); drag($(".jm-m")); mapStart();
    if (eye) { eye.disconnect(); } if (window.ResizeObserver) { eye = new ResizeObserver(resize); eye.observe($(".jm-m")); }
  }
  function wire() {
    box.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) { return; } var x = b.dataset; if (x.j) { pick(+x.j); } else if (x.s) { openStop(+x.s); } else if ("all" in x) { keep(); var was = at; at = -1; stop = -1; drawn = 1e9; cancelAnimationFrame(run); run = 0; panel(); setPins(); sync(); go(); $('[data-j="' + was + '"]').focus({ preventScroll: true }); } else if ("play" in x) { keep(); if (stop >= 0) { stop = -1; panel(); setPins(); $("[data-play]").focus({ preventScroll: true }); } go(); trace(1300); lift(); } else if (x.z && map) { zoom(+x.z); } else if ("fit" in x && map) { if (stop >= 0) { openStop(stop); } else { go(); } } });
    box.addEventListener("input", function (e) { if (e.target.id === "jmN") { grow(); $(".jm-ok").textContent = ""; clearTimeout(nt); nt = setTimeout(keep, 1100); } });
    box.addEventListener("keydown", function (e) { if (e.target.id === "jmN" && e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); keep(); } });
    box.addEventListener("focusout", function (e) { if (e.target.id === "jmN") { keep(); } });
  }
  new MutationObserver(function () { if (map) { light(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  window.LyPast = {
    /* o: past = finished trips, newest first; live and up = the trip that is on or next; lock = what to say until the email is confirmed */
    into: function (el, data, o) { born++; draft = {}; map = null; cancelAnimationFrame(run); cancelAnimationFrame(fly); run = 0; box = el; D = data; O = o; J = []; at = -1; stop = -1; wire(); if (o.lock) { box.innerHTML = o.lock; } },
    open: function () { if (!box || O.lock) { return; } if (box.firstChild) { resize(); } else { draw(); } },
    flush: keep
  };
})();
