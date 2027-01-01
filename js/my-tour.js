/* One trip on a relief map of India: before, during and after. The plan is on the page first; the map arrives after it. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, esc = K.esc, own = K.own, Q = new URLSearchParams(location.search), small = innerWidth < 901, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); }, jn = $(".jn"), box = $("#hero"), mn = $("#mn"), svg = $(".jn-stage svg"), pinBox = $(".jn-pins"), sunBox = $(".jn-sun"), cv = $(".jn-stage canvas");
  var D = null, G = null, T = null, ST = "dream", map = null, route = [], drawn = 1e9, upto = 1e9, P = [], IDEA = [], pick = 0, INDIA = [[33.5, 74.5], [9.5, 77], [24, 70.5], [26, 93.5]];
  var WA = "https://wa.me/" + K.WA;
  function wa(text) { return WA + "?text=" + encodeURIComponent(text); }
  function key(p) { return String(p || "").toLowerCase().replace(/[^a-z]+/g, " ").trim(); }
  function day(i, o) { return K.fmt(T.start, o || { weekday: "short", day: "numeric", month: "short" }, i - 1); }

  /* consecutive days in the same place are one stop on the road */
  function stops() {
    var out = [], last = ""; T.days.forEach(function (d) { var p = d.place || last; if (!out.length || key(p) !== key(last)) { out.push({ n: p, d: [] }); } last = p; out[out.length - 1].d.push(d); });
    return out.length ? out : T.route.map(function (p) { return { n: p, d: [] }; });
  }
  function road(from, to) {
    var L = stops(), last = T.nights + 1;
    return '<ol class="jr">' + L.map(function (s) {
      var dd = s.d.filter(function (d) { return d.day >= from && d.day <= to; }); if (s.d.length && !dd.length) { return ""; }
      var k = s.d.length, end = k && s.d[k - 1].day === last; k = end ? k - 1 : k;
      return "<li><h3>" + own(s.n || "On the way") + (k > 0 ? "<small>" + K.n(k, "night") + "</small>" : "") + "</h3>" + dd.map(function (d) { return '<div class="jd"><time datetime="' + iso(d.day) + '">' + day(d.day) + '</time><div translate="no"><b>' + esc(d.title || "Day " + d.day) + "</b>" + (d.plan ? "<p>" + esc(d.plan) + "</p>" : "") + "</div></div>"; }).join("") + "</li>";
    }).join("") + "</ol>";
  }
  function iso(i) { var d = K.date(T.start, i - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }

  /* ---------- the pieces of the page ---------- */
  var CH = [["passport", "Passport valid 6 months after your trip", "Check the date, and that two pages are blank."], ["visa", "Visa approved", 'Most guests apply online. <a href="before-you-go#visa">See how</a>'], ["insurance", "Travel insurance bought", "Medical care and cancellations."], ["flights", "Flight details sent to us", 'So your driver is there when you land. <a href="' + WA + '" target="_blank" rel="noopener">Send them</a>'], ["health", "Food and health needs shared", 'Allergies, diet, mobility. <a href="profile#account">Add them</a>'], ["essentials", "Read our Essentials guide", 'Money, SIM cards, scams to avoid. <a href="before-you-go">Open it</a>']];
  /* packing ticks from the Upcoming tour page are kept in the same list */
  function done() { return (D.checks[T.id] || []).filter(function (x) { return !/^k-/.test(x); }); }
  function count(n) { return n === CH.length ? "All done. See you soon." : n + " of " + CH.length + " done"; }
  function checks() { var d = done(); return '<div class="jk" id="checks"><h3>Before you fly</h3><p aria-live="polite">' + count(d.length) + "</p><ul>" + CH.map(function (c) { return '<li><label><input type="checkbox" value="' + c[0] + '"' + (d.indexOf(c[0]) > -1 ? " checked" : "") + "><span><b>" + c[1] + "</b><small>" + c[2] + "</small></span></label></li>"; }).join("") + "</ul></div>"; }
  function tools(two) {
    var p = A.get(A.keys.pass, null), has = p && p.id === T.id;
    return '<section class="wrap" aria-label="Take your trip with you"><div class="jx' + (two ? ' two">' : '"><button type="button" data-pass>' + K.icon("pass") + "<span><b>" + (has ? "Open trip pass" : "Save trip pass") + "</b><small>" + (has ? "Saved on this device" : "Opens without internet") + "</small></span></button>") + '<a href="api/profile.php?action=ics&amp;trip=' + encodeURIComponent(T.id) + '">' + K.icon("cal") + "<span><b>Add to calendar</b><small>" + (T.days.length ? "All " + K.n(T.nights + 1, "day") + " in one go" : "Your travel dates") + '</small></span></a><button type="button" data-print>' + K.icon("pr") + "<span><b>Print itinerary</b><small>Clean pages, no pictures</small></span></button></div></section>";
  }
  function money() { return (T.payment ? '<p class="jm"><b>' + own(T.payment) + '</b><span>Questions about payment?</span> <a class="ja" href="' + wa("Hello Lyamii, I have a question about payment for " + T.title + ".") + '" target="_blank" rel="noopener">Ask us</a></p>' : "") + (T.note ? '<p class="jm"><b>A note from us</b>' + own(T.note) + "</p>" : ""); }
  function guide() { return T.guide && T.guide.name ? '<p class="jm"><b>Your guide</b>' + own(T.guide.name) + (T.guide.phone ? '<br><a class="ja" translate="no" href="' + tel(T.guide.phone) + '">' + esc(T.guide.phone) + "</a>" : "") + "</p>" : ""; }
  function tel(p) { return "tel:" + String(p).replace(/[^\d+]/g, ""); }
  function head(t, s) { return '<header><div><h2>' + t + "</h2>" + (s ? "<p>" + s + "</p>" : "") + "</div></header>"; }
  function noplan() { if (T.own) { return '<p class="jn-e"><a class="ja" href="profile#previous">Add photos and your story</a></p>'; } return '<p class="jn-e">We’re still writing your day-by-day plan. It appears here as soon as it’s ready. <a class="ja" href="' + wa("Hello Lyamii, I’d like to talk about the plan for " + T.title + ".") + '" target="_blank" rel="noopener">Talk to us about it</a></p>'; }
  function others() {
    var o = D.trips.filter(function (t) { return t !== T; }); if (!o.length) { return ""; }
    return '<section class="js wrap">' + head("Your other trips") + '<div class="ac">' + o.map(function (t) { return '<a href="my-tour?trip=' + encodeURIComponent(t.id) + '"><b translate="no">' + esc(t.title) + "</b><span>" + K.range(t) + (t.status === "past" ? ", travelled" : t.status === "live" ? ", happening now" : "") + "</span></a>"; }).join("") + "</div></section>";
  }
  function next() {
    var id = K.ideas(D, 1)[0], t = K.tour(id); if (!t) { return ""; } var like = K.liked(D, id);
    return '<section class="js wrap"><div class="jv"><figure><img src="images/tours/card/' + id + '.webp" alt="" width="640" height="480" loading="lazy"></figure><div><h2>Where next?</h2><p>' + esc(t.t) + ": " + K.n(t.d, "day") + ", " + esc(K.and(K.uniq(t.r).slice(0, 4))) + (like.length ? ". We thought of it because you love " + esc(K.and(like).toLowerCase()) : "") + '.</p><a class="btn soft" href="' + id + '">See this tour</a></div></div></section>';
  }
  function plan() { return T.days.length || T.route.length ? road(1, 999) + (T.days.length ? "" : noplan()) : noplan(); }

  var BODY = {
    booked: function () { return tools() + '<section class="js wrap" id="plan"><div class="jc"><div>' + head(T.days.length ? "Your " + K.n(T.nights + 1, "day") : "Your route") + plan() + "</div><div>" + checks() + money() + guide() + "</div></div></section>" + others(); },
    live: function () {
      var g = T.guide || {}, p = A.get(A.keys.pass, null), has = p && p.id === T.id, left = T.days.filter(function (d) { return d.day > T.day_now; }).length, gone = T.days.filter(function (d) { return d.day < T.day_now; }).length;
      return '<section class="js wrap" id="help"><div class="jh' + (g.phone ? "" : " three") + '"><div><h2>Need anything?</h2><p>We answer day and night while you travel.</p></div><a href="' + WA + '" target="_blank" rel="noopener">' + K.icon("wa") + "<b>WhatsApp Lyamii</b><span>Usually the fastest</span></a>" + (g.phone ? '<a href="' + tel(g.phone) + '">' + K.icon("tel") + "<b>Call your guide</b><span>" + own(g.name || g.phone) + "</span></a>" : "") + '<a href="tel:112">' + K.icon("sos") + "<b>Emergency 112</b><span>Police, fire, ambulance in India</span></a></div></section>" +
        '<section class="js wrap" id="plan"><div class="jc"><div>' + head(left ? "Tomorrow and after" : T.days.length ? "The days so far" : "Your route") + (left ? road(T.day_now + 1, 999) : T.days.length ? road(1, T.day_now) : plan()) + (left && gone ? '<details class="jg"><summary>The days so far</summary>' + road(1, T.day_now) + "</details>" : "") + '</div><div><div class="jk ps"><h3>Trip pass</h3><p>Your plan, your guide’s number and emergency contacts, even with no signal. It’s wiped from this device when you sign out.</p><button type="button" class="btn green" data-pass>' + (has ? "Open trip pass" : "Save to this device") + "</button></div>" + money() + "</div></div></section>" + tools(true) + others();
    },
    home: function () {
      var pp = K.places(T), m = D.memories[T.id] || {};
      return '<section class="js wrap" id="passport"></section>' + (pp.length ? '<section class="js wrap" id="memories">' + head("Before the details fade", "One line for each place. Only you can see these.") + '<div class="mm">' + pp.map(function (p) { var d = T.days.filter(function (x) { return key(x.place) === key(p); })[0]; return "<label><b>" + own(p) + (d ? "<small>" + day(d.day) + "</small>" : "") + '</b><span><textarea translate="no" rows="2" maxlength="600" data-place="' + esc(p) + '" placeholder="What do you want to remember?">' + esc(m[p] || "") + '</textarea><small class="sv-s" aria-live="polite"></small></span></label>'; }).join("") + "</div></section>" : "") +
        '<section class="js wrap"><div class="jv"><div><h2>How was it, honestly?</h2><p>A few lines help the next traveller decide, and help us get better.</p><a class="btn green" href="reviews">Write a review</a></div><figure><img src="images/tours/card/' + (K.tour(T.tour) || { id: "golden-triangle" }).id + '.webp" alt="" width="640" height="480" loading="lazy"></figure></div></section><section class="js wrap" id="plan">' + head("What you did") + plan() + "</section>" + next() + others();
    },
    dream: function () { var L = D.saved.filter(function (x) { return K.tour(x) && IDEA.indexOf(x) < 0; }), s = L.length > 0; L = (s ? L : K.ideas(D, 6).slice(3)).slice(0, 3); return '<section class="js wrap" id="plan"><header><div><h2>' + (s ? "Tours you’ve saved" : "Three more to dream about") + '</h2></div><a class="ja" href="tours">Browse all tours</a></header><div class="sv">' + L.map(function (x) { var t = K.tour(x); return '<a href="' + x + '"><figure><img src="images/tours/card/' + x + '.webp" alt="" width="640" height="480" loading="lazy"></figure><h3>' + esc(t.t) + "</h3><p>" + K.n(t.d, "day") + ", " + esc(K.uniq(t.r).slice(0, 3).join(", ")) + "</p></a>"; }).join("") + "</div></section>"; }
  };

  /* ---------- the words over the map ---------- */
  function heroText() {
    var n = own(K.first(D.user)), g = "Namaste, " + n, h, s, b = "", c = K.places(T || { route: [], days: [] });
    if (ST === "dream") {
      b = '<ul class="jn-rts">' + IDEA.map(function (x, i) { var t = K.tour(x); return '<li><button type="button" data-idea="' + i + '" aria-pressed="' + (i === pick) + '"><i></i><span><b>' + esc(t.t) + "</b><small>" + esc(K.and(K.uniq(t.r).slice(0, 4))) + "</small></span><em>" + K.n(t.d, "day") + "</em></button></li>"; }).join("") + '</ul><div class="jn-do"><a class="btn green" href="plan-my-trip">Plan my trip</a><a class="btn air" data-see href="' + IDEA[pick] + '">See this tour</a></div>';
      return '<p class="jn-nam">' + g + "</p><h1>Where in India would you like to wake up?</h1>" + b;
    }
    if (ST === "booked") {
      h = (T.days_to_go === 1 ? "Tomorrow" : T.days_to_go + " days") + (c[0] && c[0].length < 14 ? (T.days_to_go === 1 ? ": " : " until ") + own(c[0]) : T.days_to_go === 1 ? " it begins" : " to go");
      s = "<b>" + own(T.title) + "</b><br>" + K.range(T) + (T.travellers ? ", " + K.n(T.travellers, "traveller") : ""); b = '<a class="btn green" href="#plan">See the plan</a><a class="btn air" href="' + wa("Hello Lyamii, this is about my trip " + T.title + ".") + '" target="_blank" rel="noopener">Message Lyamii</a>';
    } else if (ST === "live") {
      var d = T.days.filter(function (x) { return x.day === T.day_now; })[0] || {};
      h = own(d.title || (d.place ? "Today in " + d.place : "Day " + T.day_now + " of your trip")); s = "<b>Today, day " + T.day_now + (d.place ? " in " + own(d.place) : "") + ".</b>" + (d.plan ? " " + own(d.plan) : "");
      b = (T.guide && T.guide.phone ? '<a class="btn green" href="' + tel(T.guide.phone) + '">Call your guide</a>' : "") + '<a class="btn ' + (T.guide && T.guide.phone ? "air" : "green") + '" href="' + WA + '" target="_blank" rel="noopener">WhatsApp Lyamii</a>';
    } else {
      g = own(T.title); h = "Welcome home, " + n; s = K.range(T) + (c.length ? ". " + K.n(T.nights + 1, "day") + " through " + own(K.and(c.slice(0, 5)) + (c.length > 5 ? " and more" : "")) : "") + "."; b = '<a class="btn green" href="#passport">See your stamp</a><a class="btn air" href="reviews">Write a review</a>';
    }
    return '<p class="jn-nam">' + g + "</p><h1>" + h + '</h1><p class="jn-sub">' + s + '</p><div class="jn-do">' + b + "</div>";
  }

  /* ---------- printing ---------- */
  function printed() {
    return "<h1>" + esc(T.title) + "</h1><p>" + K.range(T) + (T.travellers ? ", " + K.n(T.travellers, "traveller") : "") + "</p>" + (T.note ? "<p>" + esc(T.note) + "</p>" : "") +
      "<table><tbody>" + T.days.map(function (d) { return "<tr><th>" + day(d.day) + "</th><td><b>" + esc([d.place, d.title].filter(Boolean).join(": ")) + "</b>" + (d.plan ? "<br>" + esc(d.plan) : "") + "</td></tr>"; }).join("") + "</tbody></table>" +
      "<h2>If you need help</h2><p>" + (T.guide && T.guide.name ? "Your guide: " + esc(T.guide.name) + (T.guide.phone ? ", " + esc(T.guide.phone) : "") + "<br>" : "") + "Lyamii, day and night: +91 73192 34506 (phone and WhatsApp), support@lyamii.in<br>Emergency in India: 112</p>";
  }

  /* ---------- the map ---------- */
  function setRoute(r, animate) {
    route = K.onMap(r); P = []; pinBox.innerHTML = ""; var seen = {}, now = ST === "live" ? key((T.days.filter(function (d) { return d.day === T.day_now; })[0] || {}).place) : "";
    upto = 1e9; if (now) { var nth = 0, was = ""; T.days.forEach(function (d) { var k = key(d.place) || was; if (d.day <= T.day_now && k === now && was !== now) { nth++; } if (d.day <= T.day_now) { was = k; } }); route.forEach(function (p, i) { if (key(p.n) === now && nth > 0) { upto = i; nth--; } }); }   /* a round trip visits a city twice: today is the visit the plan has reached */
    route.forEach(function (p, i) {
      var k = key(p.n); if (seen[k]) { return; } seen[k] = 1; var e = document.createElement(T ? "button" : "span"), here = k === now, nt = T && ST === "booked" && !small && route.length < 7 ? T.days.filter(function (d) { return key(d.place) === k && d.day <= T.nights; }).length : 0;
      if (T) { e.type = "button"; e.setAttribute("aria-label", p.n + (here ? ", you’re here" : "") + ". Open the plan"); e.onclick = function () { open(p.n, e); }; }
      e.className = "jn-pin" + (here ? " here" : ""); e.setAttribute("translate", "no"); e.innerHTML = "<span>" + esc(p.n) + (here ? '<small translate="yes">You’re here</small>' : nt ? '<small translate="yes">' + K.n(nt, "night") + "</small>" : "") + "</span>"; pinBox.appendChild(e); P.push({ g: p.g, el: e, i: i });
    });
    if (!map) { return; } frameIt(); drawn = still || !animate ? 1e9 : 0; if (drawn === 0) { run(); } map.draw();
  }
  var anim = 0; function run() { cancelAnimationFrame(anim); var t0 = performance.now(), legs = Math.min(upto, route.length - 1); (function f() { var k = (performance.now() - t0 - 350) / Math.max(520, Math.min(900, 3600 / Math.max(1, legs))); drawn = Math.max(0, k); over(); if (k < legs) { anim = requestAnimationFrame(f); } else { drawn = 1e9; over(); } })(); }
  function ease(k) { return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function over() {
    if (!map) { return; } var sh = "", ln = "", i;
    for (i = 1; i < route.length; i++) {
      var a = route[i - 1].g, b = route[i].g, go = i > upto, part = go ? 1 : ease(Math.max(0, Math.min(1, drawn - i + 1))); if (part <= 0) { continue; } var d = K.leg(map, a, b, 1, part), c = go ? " ahead" : "";
      sh += '<path class="rt-sh" d="' + K.leg(map, a, b, 0, part) + '"/>'; ln += '<path class="rt-e' + c + '" d="' + d + '"/><path class="rt' + c + '" d="' + d + '"/>';
    }
    svg.innerHTML = sh + ln; P.forEach(function (p) { var q = map.point(p.g[0], p.g[1], .003); p.el.style.transform = "translate(" + q[0].toFixed(1) + "px," + q[1].toFixed(1) + "px)"; p.el.classList.toggle("in", p.i > upto || drawn >= p.i - .1); });
  }
  /* choose a side for each label so that names do not sit on each other */
  function labels() {
    var B = map.box(), got = P.map(function (p) { var q = map.point(p.g[0], p.g[1], .003); p.q = q; return [q[0] - 11, q[1] - 11, q[0] + 11, q[1] + 11]; }), line = [];
    route.forEach(function (p, i) { if (i) { K.leg(map, route[i - 1].g, p.g, 1, 1).slice(1).split("L").forEach(function (z) { line.push(z.split(" ").map(Number)); }); } });
    P.forEach(function (p) {
      var s = p.el.querySelector("span"), w = s.offsetWidth, h = s.offsetHeight, x = p.q[0], y = p.q[1], best = 1e12, side = "r";
      [["r", x + 13, y - h / 2], ["l", x - 13 - w, y - h / 2], ["t", x - w / 2, y - 14 - h], ["b", x - w / 2, y + 14]].forEach(function (o, k) {
        var r = [o[1] - 3, o[2] - 3, o[1] + w + 3, o[2] + h + 3], c = k * .5; got.forEach(function (g) { c += Math.max(0, Math.min(r[2], g[2]) - Math.max(r[0], g[0])) * Math.max(0, Math.min(r[3], g[3]) - Math.max(r[1], g[1])); });
        line.forEach(function (z) { if (z[0] > r[0] && z[0] < r[2] && z[1] > r[1] && z[1] < r[3]) { c += 45; } }); c += Math.max(0, 8 - r[0]) * 400 + Math.max(0, r[2] - B[0] + 8) * 400; if (c < best) { best = c; side = o[0]; p.r = r; }
      });
      got.push(p.r); p.el.classList.remove("r", "l", "t", "b"); p.el.classList.add(side);
    });
  }
  /* the free part of the picture: beside the words on a computer, under them on a phone */
  function frameIt() {
    var b = map.box(), r = jn.getBoundingClientRect(), W = b[0], H = b[1], X = function (px) { return px / W * 2 - 1; }, Y = function (px) { return 1 - px / H * 2; }, f, t = box.getBoundingClientRect(), top, bot;
    if (small) { top = t.bottom - r.top + 34; bot = H - 128; if (ST === "dream") { top = $("h1", box).getBoundingClientRect().bottom - r.top + 18; bot = $(".jn-rts", box).getBoundingClientRect().top - r.top - 22; } if (bot - top < 170) { top = bot - 170; } f = [X(46), X(W - 62), Y(bot), Y(top)]; }
    else { f = [X(Math.min(W * .56, t.right - r.left + 90)), X(W - 110), Y(H - 170), Y(110)]; }
    var pts = ST === "dream" ? INDIA : route.map(function (p) { return p.g; }), one = pts.length < 2; if (!pts.length) { pts = INDIA; } else if (one) { pts = [[pts[0][0] - 3, pts[0][1] - 3], [pts[0][0] + 3, pts[0][1] + 3]]; }
    K.fit(map, pts, f, { pitch: small ? 48 : 48, yaw: small ? 0 : -7, near: ST === "live" ? (small ? .9 : 1.12) : small ? 1.12 : 1.42, far: 2.6 }); labels();
  }
  function open(name, from) {
    close(); var L = T.days.filter(function (d) { return key(d.place) === key(name); }), a = document.createElement("aside"), n; a.className = "jn-day"; a.setAttribute("role", "dialog"); a.setAttribute("aria-label", name);
    n = L.length ? day(L[0].day, { day: "numeric", month: "long" }) + (L.length > 1 ? " to " + day(L[L.length - 1].day, { day: "numeric", month: "long" }) : "") : "";
    a.innerHTML = '<button type="button" class="jn-x" aria-label="Close">✕</button><h2 tabindex="-1" translate="no">' + esc(name) + "</h2>" + (n ? "<p>" + n + "</p>" : "") + (L.length ? '<ol translate="no">' + L.map(function (d) { return "<li><b>" + day(d.day, { weekday: "long" }) + ": " + esc(d.title || "Day " + d.day) + "</b>" + esc(d.plan || "") + "</li>"; }).join("") + "</ol>" : "<ol><li>The plan for this stop is on its way.</li></ol>");
    $(".jn-in").appendChild(a); from.classList.add("on"); a._from = from; $(".jn-x", a).onclick = close; a.onkeydown = function (e) { if (e.key === "Escape") { close(); } }; $("h2", a).focus({ preventScroll: true });
  }
  function close() { var a = $(".jn-day"); if (!a) { return; } a._from.classList.remove("on"); var had = a.contains(document.activeElement); a.remove(); if (had && a._from.isConnected) { a._from.focus({ preventScroll: true }); } }

  /* ---------- daylight in India, now or wherever the sun is dragged ---------- */
  var sunT = 0;
  function light() {
    var E = window.LyamiiRelief, now = Date.now(), base = Math.floor((now + 198e5) / 864e5) * 864e5 - 198e5, mins = (now - base) / 6e4, moved = false, F = T && ST === "live" && upto < 1e9 ? route[upto] : route[0], g = F ? F.g : [28.61, 77.21], nm = F ? F.n : "Delhi";
    var rng = $("input", sunBox), sb = $("b", sunBox), ss = $("span", sunBox), nb = $("button", sunBox), sv = $("svg", sunBox), els = [], rise = 0, dusk = 0, m, SW; sunBox.hidden = false; SW = Math.round(sv.getBoundingClientRect().width) || 292; sv.setAttribute("viewBox", small ? "0 8 " + SW + " 46" : "0 0 " + SW + " 66");
    for (m = 0; m <= 1440; m += 5) { els.push(E.sunAt(base + m * 6e4, g[0], g[1]).el); var z = els.length - 1; if (m && els[z - 1] < -.8 && els[z] >= -.8) { rise = m - 3; } if (m && els[z - 1] >= -.8 && els[z] < -.8) { dusk = m - 3; } }
    function clock(v) { v = Math.round(v); var h = v / 60 | 0; return (h % 12 || 12) + ":" + String(v % 60).padStart(2, "0") + (h < 12 ? " am" : " pm"); }
    function y(e) { return 34 - 19 * Math.tanh(e / 34); }
    function set(v) {
      var t = base + v * 6e4, s = E.sunAt(t, g[0], g[1]), e = s.el, sky = e > 8 ? "day" : e < -7 ? "night" : s.am ? "dawn" : "dusk"; jn.dataset.sky = sky; jn.classList.toggle("lit", sky === "night" || sky === "dusk");
      var q = Math.max(0, Math.min(1, (e + 7) / 17)), w = Math.exp(-Math.pow((e - 1) / 7, 2)), dark = document.documentElement.dataset.theme === "dark" ? .5 : 1;
      function mx(a, b, c) { return a.map(function (x, i) { var u = x + (b[i] * dark - x) * q; return c ? u + (c[i] - u) * w * (s.am ? .9 : .6) : u; }); }
      map.sun(t, { deep: mx([.045, .075, .17], [.40, .62, .69], s.am ? [.58, .57, .68] : [.16, .13, .30]), shal: mx([.08, .13, .27], [.66, .82, .83], s.am ? [.82, .72, .74] : [.42, .25, .38]), near: mx([.08, .11, .20], [.76, .82, .79], s.am ? [.86, .76, .73] : [.36, .23, .34]), sd: [(s.am ? -.018 : .018), -.012], sk: .5, wa: mx([.03, .04, .09], [.34, .25, .18]), wb: mx([.13, .17, .32], [.70, .56, .42]), rim: mx([.42, .55, .9], [1, .97, .88]) });
      sv.innerHTML = '<path class="hz" d="M0 ' + y(-.8) + "H" + SW + '"/><path class="cv" d="' + els.map(function (u, i) { return (i ? "L" : "M") + (i / 288 * SW).toFixed(1) + " " + y(u).toFixed(1); }).join("") + '"/><circle cx="' + v / 1440 * SW + '" cy="' + y(e) + '" r="9" fill="' + (e > -.8 ? "#ffb22e" : "#dfe7ff") + '" stroke="' + (e > -.8 ? "#d98600" : "#8fa3d8") + '" stroke-width="2"/>';
      sb.innerHTML = clock(v) + " in " + own(nm); ss.textContent = v < rise || v > dusk ? "Sunrise " + clock(rise) : "Sunset " + clock(dusk); rng.setAttribute("aria-valuetext", clock(v) + " in " + nm + ", " + sky); nb.hidden = ss.hidden = false; nb.hidden = !moved; ss.hidden = moved;
    }
    rng.value = mins; rng.oninput = function () { moved = true; set(+rng.value); }; nb.onclick = function () { moved = false; mins = (Date.now() - base) / 6e4 % 1440; rng.value = mins; set(mins); rng.focus(); };
    set(mins); clearInterval(sunT); sunT = setInterval(function () { if (!moved && !document.hidden) { mins = (Date.now() - base) / 6e4 % 1440; rng.value = mins; set(mins); } }, 60000);
    new MutationObserver(function () { set(+rng.value); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
  /* until the map arrives the sky already follows India's clock */
  (function () { var h = ((Date.now() / 36e5 + 5.5) % 24 + 24) % 24, s = h < 5.6 || h > 19 ? "night" : h < 7.2 ? "dawn" : h > 17.4 ? "dusk" : "day"; jn.dataset.sky = s; jn.classList.toggle("lit", s === "night" || s === "dusk"); })();

  function mapStart(r) {
    K.relief().then(function (E) {
      function make(flat) { map = flat ? null : E.make(cv, { base: "", small: small }); if (!map) { map = E.flat(cv, { base: "" }); jn.classList.add("flat"); } map.size(); map.onframe = over; setRoute(r, false); drawn = still ? 1e9 : 0; light(); return map.load(); }
      function swap() { var c = cv.cloneNode(); cv.replaceWith(c); cv = c; return make(true); }
      cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); swap().then(function () { map.now(); }); });
      return make(Q.has("flat") || K.soft() || navigator.connection && navigator.connection.saveData).catch(swap).then(function () { map.now(); jn.classList.add("on"); if (still) { over(); } else { run(); } });
    }).catch(function () { map = null; pinBox.innerHTML = ""; sunBox.hidden = true; });
    var w0 = innerWidth; addEventListener("resize", function () { if (!map) { return; } small = innerWidth < 901; map.size(); if (innerWidth !== w0) { w0 = innerWidth; frameIt(); } map.draw(); });
  }

  /* ---------- actions ---------- */
  function wire() {
    mn.addEventListener("click", function (e) {
      var p = e.target.closest("[data-pass]"), r = e.target.closest("[data-print]");
      if (r) { print(); }
      if (p) { var s = A.get(A.keys.pass, null); if (s && s.id === T.id) { location.href = "trip-pass"; } else { K.askPass(T, D, p, function () { draw(); var b = $("[data-pass]", mn); if (b) { b.focus({ preventScroll: true }); } }); } }
    });
    mn.addEventListener("change", function (e) {
      var c = e.target; if (c.type !== "checkbox" || !c.closest("#checks")) { return; } var L = D.checks[T.id] = done().filter(function (x) { return x !== c.value; }); if (c.checked) { L.push(c.value); } $("#checks>p").textContent = count(L.length);
      function no(j) { c.checked = !c.checked; D.checks[T.id] = L.filter(function (x) { return x !== c.value; }).concat(c.checked ? [c.value] : []); $("#checks>p").textContent = count(done().length); K.oops(j, here()); }
      A.post("check", { trip: T.id, item: c.value, done: c.checked }).then(function (j) { if (!j.ok) { no(j); } }, function () { no(); });
    });
    mn.addEventListener("input", function (e) { var a = e.target; if (!a.dataset.place) { return; } grow(a); a.nextElementSibling.textContent = ""; clearTimeout(a._t); a._t = setTimeout(function () { keep(a); }, 1100); });
    mn.addEventListener("focusout", function (e) { if (e.target._t) { keep(e.target); } });
    addEventListener("pagehide", function () { mn.querySelectorAll("textarea").forEach(function (a) { if (a._t) { keep(a); } }); });
    box.addEventListener("click", function (e) { var b = e.target.closest("[data-idea]"); if (!b) { return; } pick = +b.dataset.idea; box.querySelectorAll("[data-idea]").forEach(function (x, i) { x.setAttribute("aria-pressed", i === pick); }); $("[data-see]", box).href = IDEA[pick]; setRoute(K.tour(IDEA[pick]).r, true); });
    jn.addEventListener("keydown", function (e) { if (e.key === "Escape") { close(); } });
    $("#jtOut").onclick = function () { var b = this; b.disabled = true; A.signOut().then(function (ok) { if (!ok) { b.disabled = false; K.toast("We couldn’t sign you out. Check your internet and try again.", true); } }); };
  }
  function grow(a) { a.style.height = "auto"; a.style.height = a.scrollHeight + "px"; }
  function keep(a) { clearTimeout(a._t); a._t = 0; var s = a.nextElementSibling; A.post("memory", { trip: T.id, place: a.dataset.place, note: a.value }).then(function (j) { if (j.ok) { s.textContent = a.value.trim() ? "Saved" : ""; } else { s.textContent = "Not saved yet"; K.oops(j, here()); } }, function () { s.textContent = "Not saved yet. Check your internet, then type again."; }); }
  function here() { return "my-tour" + (T && Q.get("trip") ? "?trip=" + encodeURIComponent(T.id) : ""); }

  function draw() {
    mn.innerHTML = BODY[ST](); if (ST === "home") { K.passport($("#passport"), D, { trip: T, title: T === G.past[0] ? "Your passport has a new stamp" : "Your travel passport" }); mn.querySelectorAll("textarea").forEach(grow); }
    if (T) { $("#print").innerHTML = printed(); }
  }
  function message(h, s, b) { box.innerHTML = "<h1>" + h + '</h1><p class="jn-sub">' + s + '</p><div class="jn-do">' + b + "</div>"; jn.classList.add("msg", "on"); mn.textContent = " "; }

  A.load().then(function (j) {
    if (!j) { location.replace("login?next=" + encodeURIComponent("my-tour" + (Q.get("trip") ? "?trip=" + Q.get("trip") : ""))); return; }
    D = j; G = K.trips(D); K.syncPass(D); $(".jt").classList.remove("wait"); wire();
    if (!D.user.verified) { message("Confirm your email to see your tour", "Your trip holds your dates, your route and your guide’s number, so we show it only to the person who owns the address you booked with. It takes a minute.", '<a class="btn green" href="profile#confirm">Confirm my email</a>'); return; }
    var id = Q.get("trip"); if (id) { T = D.trips.filter(function (t) { return t.id === id; })[0] || null; if (!T) { message("We can’t find that trip", "It may have a new link, or belong to another account. Your own trips are on your profile.", '<a class="btn green" href="profile">Go to my profile</a><a class="btn air" href="' + WA + '" target="_blank" rel="noopener">Ask Lyamii</a>'); return; } } else { T = G.main; }
    ST = !T ? "dream" : { live: "live", upcoming: "booked", past: "home" }[T.status]; jn.dataset.stage = ST; if (T) { document.title = T.title + " | Lyamii"; } else { IDEA = K.ideas(D, 3); }
    box.innerHTML = heroText(); draw(); var nav = { booked: [["plan", "Plan"], ["checks", "Before you fly"]], live: [["help", "Help"], ["plan", "Plan"]], home: [["passport", "Passport"], ["memories", "Memories"], ["plan", "What you did"]], dream: [["plan", "More ideas"]] }[ST];
    $(".jt .wrap").insertAdjacentHTML("afterbegin", nav.map(function (n) { return '<a href="#' + n[0] + '">' + n[1] + "</a>"; }).join(""));
    var r = T ? (T.route.length ? T.route : K.places(T)) : K.tour(IDEA[0]).r, k = K.tour(T && T.tour), abroad = T && (k ? !/^India/.test(k.c) : K.onMap(r).length && !K.onMap(r).some(K.inIndia));
    if (abroad || !K.onMap(r).length) { jn.classList.add("photo", "on"); if (k) { var i = new Image(); i.alt = ""; i.src = "images/tours/card/" + k.id + ".webp"; cv.replaceWith(i); jn.classList.add("lit"); } else { cv.remove(); } return; }
    var go = function () { mapStart(r); }; if (document.readyState === "complete") { setTimeout(go, 60); } else { addEventListener("load", function () { setTimeout(go, 60); }); }
  }, function () { message("We couldn’t open your tour", "Nothing is lost. Check your internet and try again. If you saved your trip pass, it opens without internet.", '<button type="button" class="btn green" onclick="location.reload()">Try again</button>' + (A.get(A.keys.pass, null) ? '<a class="btn air" href="trip-pass">Open trip pass</a>' : "")); });
})();
