/* My profile, Live tour: today's stop, what lies around it, who to call, what to say and a line to remember.
   Everything comes from the guest's own plan and from data/landmarks.js and data/languages.js. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, R = Math.PI / 180, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = K.esc, own = K.own, box = null, D, O, T, S, sel = 1, LG = null, ph = "", tick = 0, ready = null, seen = false;
  function $(s, r) { return (r || box).querySelector(s); }
  function wa(t) { return "https://wa.me/" + K.WA + "?text=" + encodeURIComponent(t); }
  function tel(p) { return "tel:" + String(p).replace(/[^0-9+]/g, ""); }
  function key(p) { return String(p || "").toLowerCase().replace(/[^a-z]+/g, " ").trim(); }

  /* ---------- a real photo of a place, only where we have one ---------- */
  var PIC = { agra: "golden-triangle", varanasi: "varanasi", sarnath: "varanasi", jaipur: "royal-rajasthan", udaipur: "rajasthan-honeymoon", amritsar: "amritsar-dharamshala", kochi: "grand-south-india", bhuj: "gujarat-kutch-gir", "rann of kutch": "gujarat-kutch-gir", hampi: "hampi-goa", shimla: "himalayan-escape", hyderabad: "hyderabad-telangana", srinagar: "kashmir", alleppey: "kerala", kumarakom: "kerala", leh: "ladakh", "nubra valley": "ladakh", "pangong lake": "ladakh", khajuraho: "madhya-pradesh-heritage", ellora: "mumbai-ajanta-ellora", aurangabad: "mumbai-ajanta-ellora", cherrapunji: "northeast-india", konark: "odisha-temples-crafts", rishikesh: "rishikesh-yoga-retreat", madurai: "south-india-temples", kaza: "spiti-valley", key: "spiti-valley", "bodh gaya": "buddhist-india", goa: "goa", "south goa": "goa", palolem: "goa", "north goa": "goa", ranthambore: "golden-triangle-ranthambore", "kanha national park": "central-india-wildlife", "bandhavgarh national park": "central-india-wildlife", sundarbans: "kolkata-sundarbans", darjeeling: "darjeeling-sikkim", gangtok: "darjeeling-sikkim", "havelock island": "andaman" };
  function photo(p) { var x = PIC[key(p)]; return x ? "images/tours/card/" + x + ".webp" : ""; }

  /* ---------- the language you hear in a place: the nearest of these towns decides ---------- */
  var SPOKEN = { hindi: [[28.6, 77.2], [26.9, 75.8], [25.3, 83], [26.9, 70.9], [24.6, 73.7], [30.1, 78.3], [31.1, 77.2], [32.2, 77.2], [23.3, 77.4], [24.8, 79.9], [22.3, 80.6], [24.7, 85], [32.2, 78], [26.2, 78.2], [26.7, 83.9]], bengali: [[22.6, 88.4], [26.7, 88.4], [22, 88.9]], marathi: [[19.1, 72.9], [18.5, 73.9], [19.9, 75.3], [21.1, 79.1]], telugu: [[17.4, 78.5], [13.65, 79.4], [17.7, 83.2], [18, 79.6]], tamil: [[13.1, 80.3], [9.9, 78.1], [11.9, 79.8], [10.8, 79.1], [9.3, 79.3], [11.4, 76.7]], gujarati: [[23, 72.6], [23.2, 69.7], [21.1, 70.8], [22.2, 69], [20.7, 71]], urdu: [[34.1, 74.8], [34, 75.3], [34.05, 74.4]], kannada: [[13, 77.6], [12.3, 76.6], [15.3, 76.5], [15.9, 75.7], [14.5, 74.3], [12.4, 75.7]], odia: [[20.3, 85.8], [19.8, 85.8], [19.7, 85.3]], malayalam: [[9.9, 76.3], [10.1, 77.05], [8.7, 76.7], [9.6, 77.1], [11.6, 76.1]], punjabi: [[31.6, 74.9], [30.9, 75.8]], assamese: [[26.1, 91.7], [26.6, 93.4], [27, 94.2]] };
  /* no phrasebook of ours fits these well, and Hindi carries you through */
  var ALSO = [[15.4, 73.9], [15, 74], [11.7, 92.7], [12, 93], [34.2, 77.6], [33.7, 78.5], [25.6, 91.9], [27.3, 88.6], [27, 88.3]];
  function tongue(g) {
    var best = 1e9, id = "hindi", k; if (!g) { return pick("hindi"); }
    function look(a, n) { a.forEach(function (x) { var d = km(g, x); if (d < best) { best = d; id = n; } }); }
    for (k in SPOKEN) { look(SPOKEN[k], k); } look(ALSO, "hindi"); return pick(id);
  }
  function pick(id) { return (window.LYAMII_TONGUES || []).filter(function (t) { return t.id === id; })[0] || null; }

  /* ---------- distance, direction and the sun ---------- */
  function km(a, b) { return 6371 * Math.acos(Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R))); }
  function turn(a, b) { return (Math.atan2(Math.sin((b[1] - a[1]) * R) * Math.cos(b[0] * R), Math.cos(a[0] * R) * Math.sin(b[0] * R) - Math.sin(a[0] * R) * Math.cos(b[0] * R) * Math.cos((b[1] - a[1]) * R)) / R + 360) % 360; }
  function side(d) { return ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"][Math.round(d / 45) % 8]; }
  function sun(t, g) {
    var d = t / 864e5 - 10957.5, m = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, l = (q + 1.915 * Math.sin(m) + .02 * Math.sin(2 * m)) * R, e = 23.439 * R, dec = Math.asin(Math.sin(e) * Math.sin(l)), ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), h = ((18.697374558 + 24.06570982441908 * d) * 15 + g[1]) * R - ra, f = g[0] * R;
    return { el: Math.asin(Math.sin(f) * Math.sin(dec) + Math.cos(f) * Math.cos(dec) * Math.cos(h)) / R, az: (Math.atan2(-Math.sin(h) * Math.cos(dec), Math.sin(dec) * Math.cos(f) - Math.cos(dec) * Math.sin(f) * Math.cos(h)) / R + 360) % 360 };
  }
  /* sunrise and sunset in India on day n of the trip */
  function light(n, g) {
    var p = T.start.split("-"), base = Date.UTC(+p[0], +p[1] - 1, +p[2] + n - 1) - 198e5, o = { base: base }, was = sun(base, g), i, s;
    for (i = 2; i <= 1440; i += 2) { s = sun(base + i * 6e4, g); if (was.el < -.83 && s.el >= -.83) { o.up = i; o.a = s.az; } if (was.el >= -.83 && s.el < -.83) { o.down = i; o.b = s.az; } was = s; } return o;
  }
  function hm(v) { var h = Math.floor(v / 60) % 24; return (h % 12 || 12) + ":" + String(Math.floor(v % 60)).padStart(2, "0") + (h < 12 ? " am" : " pm"); }
  function minutes() { return (O.when() / 6e4 + 330) % 1440; }
  function mix(a, b, k) { return "#" + [1, 3, 5].map(function (i) { return Math.round(parseInt(a.substr(i, 2), 16) + (parseInt(b.substr(i, 2), 16) - parseInt(a.substr(i, 2), 16)) * k).toString(16).padStart(2, "0"); }).join(""); }
  /* every pair keeps white words readable */
  function sky(el, am) { var N = ["#070b1d", "#1c2c57"], G = am ? ["#25305f", "#a34a62"] : ["#2a1c4e", "#a8482a"], Y = ["#0b4478", "#1a6d9c"], k; if (el <= -9) { return N; } if (el < 0) { k = (el + 9) / 9; return [mix(N[0], G[0], k), mix(N[1], G[1], k)]; } k = Math.min(1, el / 14); return [mix(G[0], Y[0], k), mix(G[1], Y[1], k)]; }

  /* ---------- the days ---------- */
  function setup() {
    var last = T.route[0] || "", i, d, by = {}; T.days.forEach(function (x) { (by[x.day] = by[x.day] || []).push(x); }); S = [];
    for (i = 1; i <= T.nights + 1; i++) { d = (by[i] || [])[0] || {}; if (d.place) { last = d.place; } S.push({ n: i, title: d.title || "", plan: (by[i] || []).map(function (x) { return x.plan; }).filter(Boolean).join(" "), place: T.days.length ? last : "", g: T.days.length ? window.lyPlace(last) : null }); }
  }
  function inIndia(g) { return g && K.inIndia({ g: g }); }
  function name(n) { var k = n - T.day_now; return k === 0 ? "Today" : k === 1 ? "Tomorrow" : k === -1 ? "Yesterday" : K.fmt(T.start, { weekday: "long" }, n - 1); }

  /* ---------- the compass: your stop in the middle, everything else where it really lies ---------- */
  function around(s) {
    var L = [], i, n, q; if (!s.g) { return L; }
    (window.LYAMII_LANDMARKS || []).forEach(function (x) { var g = [x.lat, x.lon], d = km(s.g, g); if (d < 130) { L.push({ x: x, t: x.name, d: d, a: d < .8 ? 90 : turn(s.g, g) }); } });
    L.sort(function (a, b) { return a.d - b.d; }); L = L.slice(0, 5);
    for (i = s.n; i < S.length; i++) { if (S[i].g && key(S[i].place) !== key(s.place) && km(s.g, S[i].g) > 1) { n = S[i]; break; } }
    for (i = s.n - 2; i >= 0; i--) { if (S[i].g && key(S[i].place) !== key(s.place) && km(s.g, S[i].g) > 1) { q = S[i]; break; } }
    if (n) { L = L.filter(function (l) { return km(n.g, [l.x.lat, l.x.lon]) > 12; }); L.push({ s: n, next: 1, t: n.place, d: km(s.g, n.g), a: turn(s.g, n.g) }); }
    if (q && !(n && key(q.place) === key(n.place))) { L = L.filter(function (l) { return !l.x || km(q.g, [l.x.lat, l.x.lon]) > 12; }); L.push({ s: q, t: q.place, d: km(s.g, q.g), a: turn(s.g, q.g) }); }
    L.forEach(function (l) { l.r = l.s ? 1 : .56 + .3 * Math.sqrt(l.d / 130); l.w = l.a; });
    /* the dots stay true; only the names around the rim step apart so that every one can be read */
    for (var k = 0; k < 90; k++) { L.forEach(function (a, u) { L.forEach(function (b, v) { if (v <= u) { return; } var z = ((b.w - a.w + 540) % 360) - 180, mid = a.w + z / 2, far = 25 + 15 * Math.pow(Math.cos(mid * R), 2); if (Math.abs(z) < far) { var m = (far - Math.abs(z)) * .25 * (z < 0 ? -1 : 1); a.w -= m; b.w += m; } }); }); }
    return L;
  }
  var Q = 34; /* the ring, in hundredths of the drawing; smaller on phones so that names fit beside it */
  function at(a, r) { return [50 + Math.sin(a * R) * r * Q, 50 - Math.cos(a * R) * r * Q]; }
  function dial(s, li) {
    var p;
    if (!s.g) { p = K.tour(T.tour); return p ? '<img class="lv-ph" src="images/tours/' + esc(p.id) + '.jpg" alt="" width="1200" height="900">' : ""; } Q = box.clientWidth < 600 ? 26 : 29; var L = around(s), t = "", i, a, b; p = photo(s.place);
    for (i = 0; i < 72; i++) { a = at(i * 5, 1); b = at(i * 5, i % 18 ? (i % 6 ? .965 : .94) : .9); t += "M" + a[0].toFixed(2) + " " + a[1].toFixed(2) + "L" + b[0].toFixed(2) + " " + b[1].toFixed(2); }
    if (li && li.up) { var P = at(li.a, 1.06), E = at(li.b, 1.06); }
    return '<div class="lv-c"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="rg" cx="50" cy="50" r="' + Q + '"/><circle class="rn" cx="50" cy="50" r="' + Q * .73 + '"/><path class="tk" d="' + t + '"/>' + (P ? '<path class="dy" pathLength="1" d="M' + P[0].toFixed(2) + " " + P[1].toFixed(2) + "A" + Q * 1.06 + " " + Q * 1.06 + " 0 " + ((li.b - li.a + 360) % 360 > 180 ? 1 : 0) + " 1 " + E[0].toFixed(2) + " " + E[1].toFixed(2) + '"/><g class="sn"></g>' : "") +
      L.map(function (l) { var c = at(l.a, .4), v = at(l.a, l.r), w = at(l.w, 1.11), z = function (q) { return q[0].toFixed(2) + " " + q[1].toFixed(2); }; return (l.s ? '<path class="ln' + (l.next ? " nx" : "") + '" d="M' + z(c) + "L" + z(v) + '"/>' : "") + '<path class="ln ld" d="M' + z(v) + "L" + z(w) + '"/>'; }).join("") + '</svg><span class="lv-n" aria-hidden="true" style="top:' + (50 - Q * .82) + '%">N</span>' +
      '<div class="lv-m' + (p ? "" : " no") + '">' + (p ? '<img src="' + p + '" alt="" width="640" height="480">' : K.guil(3)) + "<b translate=\"no\">" + esc(s.place) + "</b></div><ul>" +
      L.map(function (l, i) { var q = at(l.a, l.r), e = at(l.w, 1.15), sd = Math.abs(e[0] - 50) < 6 ? (e[1] < 50 ? "t" : "b") : e[0] > 50 ? "r" : "l"; return '<li class="' + sd + (l.s ? " sp" : "") + (l.next ? " nx" : "") + '" style="--x:' + q[0].toFixed(2) + ";--y:" + q[1].toFixed(2) + ";--u:" + e[0].toFixed(2) + ";--v:" + e[1].toFixed(2) + ";--i:" + i + '"><button type="button" ' + (l.s ? 'data-day="' + l.s.n + '"' : 'data-see="' + l.x.id + '"') + '><i aria-hidden="true"></i><span><b translate="no">' + esc(l.t) + "</b><small>" + (l.next ? "Next stop<br>" : l.s ? "Came from<br>" : "") + (l.d < 1 ? "right here" : Math.round(l.d) + " km<em> " + side(l.a) + "</em>") + "</small></span></button></li>"; }).join("") + "</ul></div>";
  }
  function see(id, from) {
    var x = window.LYAMII_LANDMARKS.filter(function (l) { return l.id === id; })[0], s = S[sel - 1], d = km(s.g, [x.lat, x.lon]);
    K.dialog('<h2 translate="no">' + esc(x.name) + '</h2><p class="lv-w">' + (d < 1 ? "Right here in " + own(s.place) : Math.round(d) + " km " + side(turn(s.g, [x.lat, x.lon])) + " of " + own(s.place) + ", in a straight line") + ". Allow " + esc(x.time.charAt(0).toLowerCase() + x.time.slice(1)) + '.</p><p class="dl-p">' + esc(x.text) + '</p><ul class="lv-hl">' + x.hl.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + '</ul><div class="dl-b"><a class="btn green" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’m in " + s.place + " on " + T.title + ". Could we fit in " + x.name + "?") + '">Ask us to fit it in</a><a class="btn soft" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=' + x.lat + "," + x.lon + '">Open in Maps</a></div>', from);
  }

  /* ---------- today, or the day you choose ---------- */
  function stage() {
    var s = S[sel - 1], now = sel === T.day_now, g = T.guide || {}, li = s.g && inIndia(s.g) ? light(sel, s.g) : null, nx = S[sel], C = dial(s, li), nm = String(g.name || "").split(" ")[0];
    return '<div class="lv-t"><p class="lv-k">' + (now ? "<i></i>" : "") + name(sel) + ", day " + sel + " of " + S.length + '</p><h2 tabindex="-1" translate="no">' + esc(s.title || (now || !s.place ? T.title : s.place)) + "</h2>" +
      '<p class="lv-p">' + (s.plan ? own(s.plan) : T.days.length ? "Nothing written for this day yet. Wander, rest, or ask us for an idea." : "We’re still writing your days. You’ll see them here as soon as they’re ready.") + "</p>" +
      '<p class="lv-b">' + (g.phone ? '<a class="btn lv-1" href="' + esc(tel(g.phone)) + '">Call ' + (nm ? own(nm) : "your guide") + "</a>" : '<a class="btn lv-1" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’m on " + T.title + " and have a question.") + '">WhatsApp Lyamii</a>') + (now ? "" : '<button type="button" class="btn lv-2" data-day="' + T.day_now + '">Back to today</button>') + (s.g && now ? '<a class="btn lv-2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(s.place + (inIndia(s.g) ? ", India" : "")) + '">Open in Maps</a>' : "") + "</p>" +
      (li ? '<div class="lv-h">' + (now ? '<p><b id="lvNow"></b><span>in ' + own(s.place) + "</span></p>" + (O.home && O.home.c !== "IN" ? '<p><b id="lvHome"></b><span>in ' + esc(O.home.n) + "</span></p>" : "") : "") + "<p><b>" + hm(li.up) + "</b><span>sunrise</span></p><p><b>" + hm(li.down) + "</b><span>sunset</span></p></div>" : "") +
      (now && nx && (nx.title || nx.place) ? '<button type="button" class="lv-x" data-day="' + (sel + 1) + '"><span>Tomorrow</span><b translate="no">' + (nx.title ? esc(nx.title) : key(nx.place) === key(s.place) ? '<span translate="yes">Another day in</span> ' + esc(nx.place) : esc(nx.place)) + "</b></button>" : "") + "</div>" + C;
  }
  function line() {
    return '<div class="lv-d" role="tablist" aria-label="Days of your tour">' + S.map(function (s) { return '<button type="button" role="tab" id="lvT' + s.n + '" aria-controls="lvS" aria-selected="' + (s.n === sel) + '" tabindex="' + (s.n === sel ? 0 : -1) + '" class="' + (s.n < T.day_now ? "past" : s.n === T.day_now ? "now" : "") + '" data-tab="' + s.n + '"><i aria-hidden="true"></i><b>' + (s.n === T.day_now ? "Today" : K.fmt(T.start, { weekday: "short", day: "numeric" }, s.n - 1)) + "</b><span" + (s.place ? ' translate="no">' + esc(s.place) : ">Day " + s.n) + "</span></button>"; }).join("") + "</div>";
  }
  function tint() {
    var s = S[sel - 1], w = $(".lv-s"), now = sel === T.day_now, g = inIndia(s.g) ? s.g : [23, 79], q, c, z; if (!w) { return; }
    q = sun(O.when(), g); c = now && K.inIndiaTrip(T) ? sky(q.el, q.az < 180) : ["#0b4478", "#1a6d9c"]; w.style.setProperty("--a", c[0]); w.style.setProperty("--b", c[1]); w.classList.toggle("ngt", now && K.inIndiaTrip(T) && q.el < -5);
    if (now) { z = $("#lvNow"); if (z) { z.textContent = hm(minutes()); } z = $("#lvHome"); if (z) { q.t = O.clock(O.home.h[3]); if (q.t) { z.textContent = q.t; } else { z.parentNode.remove(); } } }
    z = $(".sn"); if (z) { if (now && q.el > -.83) { q = at(q.az, 1.06); z.innerHTML = '<circle class="hl" cx="' + q[0] + '" cy="' + q[1] + '" r="4"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.300"/>'; } else { z.innerHTML = ""; } }
  }
  function choose(n, focus) {
    if (n === sel || !S[n - 1]) { return; } var was = S[sel - 1].place; sel = n; var w = $("#lvS"); w.setAttribute("aria-labelledby", "lvT" + n); w.innerHTML = stage(); lines(); tint(); spread();
    [].forEach.call(box.querySelectorAll("[data-tab]"), function (b) { var on = +b.dataset.tab === n; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on) { slideTo(b); if (focus) { b.focus({ preventScroll: true }); } } });
    if (key(was) !== key(S[n - 1].place)) { keep(); $("#lvW").innerHTML = words(); $("#lvK").innerHTML = card(); }
  }
  function slideTo(b) { var p = b.parentNode; if (p.scrollWidth > p.clientWidth) { p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: still ? "instant" : "smooth" }); } }
  function spread() { var c = $(".lv-c"); if (!c || still) { return; } c.classList.add("in"); c.offsetWidth; requestAnimationFrame(function () { c.classList.remove("in"); }); }
  /* two names on the same side may still touch: the lower one moves down */
  function lines() { ["l", "r"].forEach(function (k) { var a = [].slice.call(box.querySelectorAll(".lv-c li." + k + " span")).map(function (e) { e.style.translate = ""; return { e: e, r: e.getBoundingClientRect() }; }).sort(function (x, y) { return x.r.top - y.r.top; }), low = -1e9; a.forEach(function (x) { var m = Math.max(0, low + 6 - x.r.top); if (m) { x.e.style.translate = "0 " + m + "px"; } low = x.r.bottom + m; }); }); }

  /* ---------- people ---------- */
  function people() {
    var g = T.guide || {}, I = inIndia((S[T.day_now - 1] || {}).g) || K.inIndiaTrip(T), w = String(g.name || "").split(/\s+/).filter(Boolean);
    return '<section class="lv-g" aria-label="People to call"><div class="lv-gd"><i aria-hidden="true" translate="no">' + esc(w.length ? w[0].charAt(0) + (w[1] ? w[1].charAt(0) : "") : "L") + "</i><p>" + (g.name ? "<b>" + own(g.name) + "</b><span>Your guide" + (g.phone ? ", " + own(g.phone) : "") + "</span>" : "<b>Your guide</b><span>Their name and number are on the way.</span>") + "</p>" + (g.phone ? '<a class="btn green" href="' + esc(tel(g.phone)) + '">Call</a>' : "") + "</div>" +
      '<a class="lv-ga" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’m on " + T.title + " and I need some help.") + '">' + K.icon("wa") + "<p><b>WhatsApp Lyamii</b><span>Somebody is awake, day and night</span></p></a>" + (I ? '<a class="lv-ga sos" href="tel:112">' + K.icon("sos") + "<p><b>Emergency 112</b><span>Police, fire and ambulance</span></p></a>" : "") + "</section>" +
      (T.note ? '<p class="lv-note"><b>A note from us</b>' + own(T.note) + "</p>" : "");
  }

  /* ---------- words to show or say ---------- */
  var SAY = ["thanks", "address", "stop", "water", "veg", "spicy", "good", "price", "toilet", "help"], synth = window.speechSynthesis;
  function voice() { if (!synth || !LG) { return null; } var v = synth.getVoices().filter(function (x) { return x.lang.toLowerCase().split(/[-_]/)[0] === LG.code; }); return v.filter(function (x) { return /[-_]in/i.test(x.lang); })[0] || v[0] || null; }
  function en(k) { var o = ""; (window.LYAMII_PHRASES || []).forEach(function (g) { g.p.forEach(function (p) { if (p.k === k) { o = p.en; } }); }); return o; }
  function native(k) { return '<span class="lv-nt' + (LG.p[k][0].length > 17 ? " lg" : "") + '" lang="' + LG.code + '"' + (LG.rtl ? ' dir="rtl"' : "") + ' translate="no">' + esc(LG.p[k][0]) + "</span>"; }
  function words(place) {
    var s = S && S[sel - 1], p = place || (s && s.place), g = p ? window.lyPlace(p) : null; if (S && !place && !(inIndia(g) || (!g && K.inIndiaTrip(T)))) { return ""; }
    LG = tongue(g); if (!LG) { return ""; } var veg = /veg/i.test(D.profile.diet || ""), L = SAY.filter(function (k) { return LG.p[k]; }); if (veg) { L.splice(L.indexOf("veg"), 1); L.unshift("veg"); } if (L.indexOf(ph) < 0) { ph = veg ? "veg" : "address"; }
    return '<header class="lv-wh"><h3>' + (place ? "Say it like a local " + LG.en : "Say it in " + LG.en) + "</h3><p>" + (p ? "Tap a line, then say it or hold up your screen" + (place ? ". You’ll hear it in " + own(p) + "." : " in " + own(p) + ".") : "Tap a line, then say it or hold up your screen.") + '</p></header><div class="lv-wd"><div class="lv-wl">' + L.map(function (k) { return '<button type="button" data-ph="' + k + '" aria-pressed="' + (k === ph) + '">' + esc(en(k)) + "</button>"; }).join("") + '</div><div class="lv-wc" aria-live="polite">' + phrase() + '</div></div><p class="lv-tip">' + esc(LG.tip) + ' <a class="ja" href="languages#' + LG.id + '">All 24 phrases</a></p>';
  }
  function phrase() { return "<div>" + native(ph) + '<b translate="no">' + esc(LG.p[ph][1]) + "</b><small>" + esc(en(ph)) + '</small></div><p><button type="button" class="btn" data-full>Fill the screen</button>' + (voice() ? '<button type="button" class="btn ln" data-hear>Listen</button>' : "") + "</p>"; }
  function hear() { var v = voice(), u; if (!v) { return; } u = new SpeechSynthesisUtterance(LG.p[ph][0].replace("…", ",")); synth.cancel(); u.voice = v; u.lang = v.lang; u.rate = .8; synth.speak(u); }
  function full(from) { var d = K.dialog("<h2>" + esc(en(ph)) + "</h2>" + native(ph) + '<b translate="no">' + esc(LG.p[ph][1]) + "</b>", from); d.classList.add("lv-full"); }

  /* ---------- a line to remember the place by ---------- */
  var nt = 0;
  function iso(n) { var d = K.date(T.start, n - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function card() {
    var s = S[sel - 1], m = (D.memories[T.id] || {})[s.place] || ""; if (!s.place || s.n > T.day_now && !m) { return s.place ? '<div class="lv-pc shut"><p>You’ll write from ' + own(s.place) + " when you get there.</p></div>" : ""; }
    var f = S.filter(function (x) { return key(x.place) === key(s.place); })[0]; return '<div class="lv-pc"><div><label for="lvM">What will you remember about ' + own(s.place) + '?</label><textarea id="lvM" translate="no" maxlength="600" rows="3" data-place="' + esc(s.place) + '" placeholder="A taste, a sound, something someone said">' + esc(m) + '</textarea><p class="lv-ok" role="status"></p></div><div aria-hidden="true">' + K.stamp({ title: s.place, route: [s.place], start: iso(f.n), end: iso(f.n), id: T.id + s.place }, 150) + "<p>" + own(K.first(D.user)) + "<br>" + K.fmt(T.start, { day: "numeric", month: "long", year: "numeric" }, f.n - 1) + "</p></div></div>";
  }
  function keep() {
    clearTimeout(nt); var a = box && $("#lvM"), o = box && $(".lv-ok"), p, v, M; if (!a) { return Promise.resolve(); } p = a.dataset.place; v = a.value.trim(); M = D.memories[T.id] = D.memories[T.id] || {}; if (v === (M[p] || "")) { return Promise.resolve(); }
    var old = M[p]; M[p] = v; o.className = "lv-ok"; o.textContent = "Saving…"; function no(t) { M[p] = old; o.className = "lv-ok bad"; o.textContent = t; }
    return A.post("memory", { trip: T.id, place: p, note: v }).then(function (j) { if (j.ok) { o.textContent = "Saved. Only you can see it."; return; } if (j.status === 401) { K.oops(j); } no(j.error || "Not saved. Type something to try again."); }, function () { no("Not saved. Check your internet, then type something to try again."); });
  }
  function take() {
    var p = A.get(A.keys.pass, null), has = p && p.id === T.id, id = encodeURIComponent(T.id);
    return '<div class="lv-tk"><button type="button" data-pass>' + K.icon("pass") + "<span><b>" + (has ? "Open your trip pass" : "Save your trip pass") + "</b><small>" + (has ? "Saved on this device" : "Your plan and numbers, with no signal") + '</small></span></button><a href="api/profile.php?action=ics&amp;trip=' + id + '">' + K.icon("cal") + "<span><b>Add to calendar</b><small>" + (T.days.length ? "Every day in one go" : "Your travel dates") + '</small></span></a><a href="my-tour?trip=' + id + '">' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3.500 6.500v13.500L9 17.500l6 2.500 5.500-2.500V4L15 6.500zM9 4v13.500M15 6.500V20"/></svg>' + "<span><b>See the route in 3D</b><small>And print your itinerary</small></span></a></div>";
  }

  /* ---------- draw ---------- */
  function draw() {
    box.classList.add("lv"); setup(); sel = Math.min(Math.max(1, T.day_now), S.length);
    box.innerHTML = (O.live.length > 1 ? '<div class="lv-sw" role="group" aria-label="Choose a tour">' + O.live.map(function (t, i) { return '<button type="button" data-trip="' + i + '" aria-pressed="' + (t === T) + '" translate="no">' + esc(t.title) + "</button>"; }).join("") + "</div>" : "") +
      '<section class="lv-s" aria-label="Live tour"><p class="lv-tt">Live tour: ' + own(T.title) + '</p><div class="lv-in" id="lvS" role="tabpanel" aria-labelledby="lvT' + sel + '">' + stage() + "</div>" + line() + "</section>" + people() + '<section class="lv-ws" id="lvW">' + words() + '</section><section class="lv-ks" id="lvK">' + card() + "</section>" + take();
    tint(); lines(); slideTo($("#lvT" + sel)); clearInterval(tick); tick = setInterval(function () { if (!document.hidden && box.isConnected) { tint(); } }, 20000);
  }
  function idle() {
    var u = O.up; box.classList.add("lv");
    if (!u || !D.user.verified) { box.innerHTML = O.empty; return; } var p = K.places(u).filter(window.lyPlace)[0]; S = null; T = u;
    box.innerHTML = O.empty + (p && inIndia(window.lyPlace(p)) ? '<section class="lv-ws" id="lvW">' + words(p) + "</section>" : "");
  }
  function load() { return ready || (ready = Promise.all([window.LYAMII_LANDMARKS ? 0 : K.script("data/landmarks.js?v=20261228n"), window.LYAMII_TONGUES ? 0 : K.script("data/languages.js?v=1")]).catch(function () { ready = null; })); }
  function paint() { if (O.live.length) { draw(); } else { idle(); } }
  function wire() {
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"), p; if (!b) { return; }
      if (b.dataset.tab || b.dataset.day) { choose(+(b.dataset.tab || b.dataset.day), true); }
      else if (b.dataset.see) { see(b.dataset.see, b); }
      else if (b.dataset.trip) { keep(); T = O.live[+b.dataset.trip]; draw(); }
      else if (b.dataset.ph) { ph = b.dataset.ph; [].forEach.call(box.querySelectorAll("[data-ph]"), function (x) { x.setAttribute("aria-pressed", x === b); }); $(".lv-wc").innerHTML = phrase(); }
      else if (b.hasAttribute("data-full")) { full(b); } else if (b.hasAttribute("data-hear")) { hear(); }
      else if (b.hasAttribute("data-pass")) { p = A.get(A.keys.pass, null); if (p && p.id === T.id) { location.href = "trip-pass"; } else { K.askPass(T, D, b, function () { $(".lv-tk").outerHTML = take(); }); } }
    });
    box.addEventListener("keydown", function (e) { if (!e.target.dataset.tab) { return; } var k = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 1, End: S.length }[e.key]; if (k) { e.preventDefault(); choose(Math.max(1, Math.min(S.length, k)), true); } });
    box.addEventListener("input", function (e) { if (e.target.id === "lvM") { clearTimeout(nt); $(".lv-ok").textContent = ""; nt = setTimeout(keep, 900); } });
    box.addEventListener("focusout", function (e) { if (e.target.id === "lvM") { keep(); } });
  }
  addEventListener("pagehide", function () { if (box) { keep(); } });
  if (synth) { synth.addEventListener && synth.addEventListener("voiceschanged", function () { var c = box && $(".lv-wc"); if (c && LG) { c.innerHTML = phrase(); } }); }

  window.LyLive = {
    /* o: live trips, up = the next trip, home = home country, empty = what to say when nobody is travelling */
    into: function (el, data, o) { box = el; D = data; O = o; T = o.live[0] || null; wire(); if (!T && !o.up) { box.innerHTML = o.empty; } },
    /* called each time the page is opened from the menu */
    open: function () { if (!box || !(O.live.length || O.up)) { return; } if (box.firstChild) { if (S) { lines(); tint(); slideTo($("#lvT" + sel)); } return; } load().then(function () { if (box.firstChild) { return; } paint(); spread(); }); },
    flush: keep,
    tongue: tongue
  };
})();
