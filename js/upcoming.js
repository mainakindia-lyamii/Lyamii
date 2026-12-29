/* My profile, Upcoming tour: the wait is a road. Stones count the days until the guest lands, then the way from stop to stop.
   Below it: a small thing for today, what the weather usually does, and a suitcase to pack. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, R = Math.PI / 180, still = matchMedia("(prefers-reduced-motion: reduce)").matches, esc = K.esc, own = K.own;
  var box = null, D, O, T, S = [], sel = 0, road = null, ready = null, eye = null, unit = "", IN = true, ABROAD = true;
  function $(s, r) { return (r || box).querySelector(s); }
  function all(s, r) { return [].slice.call((r || box).querySelectorAll(s)); }
  function key(p) { return String(p || "").toLowerCase().replace(/[^a-z]+/g, " ").trim(); }
  function wa(t) { return "https://wa.me/" + K.WA + "?text=" + encodeURIComponent(t); }
  function km(a, b) { return 6371 * Math.acos(Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R))); }
  function num(n) { return Math.round(n).toLocaleString("en-GB"); }
  function by(o, p) { var k, s = key(p), t = s.replace(/ (national park|valley|lake|island|airport|city)$/, ""); for (k in o) { if (key(k) === s) { return o[k]; } } for (k in o) { if (key(k) === t) { return o[k]; } } return null; }

  /* ---------- what kind of country lies around a place ---------- */
  var LAND = [["tea", "munnar darjeeling ooty kodaikanal thekkady periyar coorg wayanad chikmagalur kalimpong siliguri bagdogra nuwara eliya kandy majuli"], ["desert", "jaisalmer jodhpur bikaner mandawa bhuj kutch rann of kutch"], ["scrub", "jaipur udaipur pushkar ajmer ranthambore chittorgarh kumbhalgarh ranakpur bundi alwar dungarpur mount abu gir orchha gwalior mandu dwarka"], ["high", "leh nubra pangong pangong lake tso moriri lamayuru kargil kaza key spiti tabo tsomgo lake lachung"], ["pine", "shimla kasauli mussoorie nainital manali dharamshala dharamsala mcleod ganj srinagar gulmarg sonamarg pahalgam gangtok pelling tawang shillong kohima ziro paro thimphu punakha pokhara kathmandu rishikesh"], ["jungle", "kanha bandhavgarh pench tadoba corbett kaziranga sundarbans cherrapunji dawki guwahati kabini chitwan jabalpur imphal athirappilly"], ["palm", "kochi cochin alleppey alappuzha kumarakom marari kovalam varkala trivandrum kannur goa north goa south goa old goa panjim palolem gokarna mumbai port blair havelock neil pondicherry puducherry mahabalipuram puri konark chilika kanyakumari rameswaram visakhapatnam diu colombo galle kolkata somnath"], ["south", "madurai chennai thanjavur trichy kanchipuram chettinad tirupati hampi badami belur halebidu mysuru mysore bengaluru bangalore hyderabad warangal ramappa ellora ajanta aurangabad sigiriya bhubaneswar pune nashik shirdi lonavala"]];
  function land(p) { var k = key(p).replace(/ (national park|valley|island|city)$/, ""), i, g; for (i = 0; i < LAND.length; i++) { if ((" " + LAND[i][1] + " ").indexOf(" " + k + " ") > -1) { return LAND[i][0]; } } g = window.lyPlace(p); return !g ? "plains" : g[0] < 18 ? "south" : g[0] > 30.8 && g[1] > 75.6 ? "pine" : "plains"; }
  var LOOK = [["taj", "agra"], ["fort", "jaipur jodhpur jaisalmer gwalior udaipur delhi new delhi bikaner chittorgarh kumbhalgarh ranthambore orchha mandu"], ["gopuram", "madurai chennai thanjavur trichy kanchipuram rameswaram hampi tirupati mahabalipuram"], ["shikhara", "varanasi khajuraho puri konark bhubaneswar somnath dwarka haridwar rishikesh ujjain bodh gaya ayodhya prayagraj"], ["church", "old goa panjim goa kochi cochin"], ["gompa", "leh key kaza tabo lamayuru spiti nubra"], ["char", "hyderabad"], ["boat", "alleppey alappuzha kumarakom"]];
  function look(p) { var k = key(p).replace(/ (valley|city)$/, ""), i; for (i = 0; i < LOOK.length; i++) { if ((" " + LOOK[i][1] + " ").indexOf(" " + k + " ") > -1) { return LOOK[i][0]; } } return ""; }

  /* ---------- the days before: each has one job, and the same ticks as the trip page ---------- */
  var TICK = { passport: "My passport is valid", visa: "My visa is approved", insurance: "I’ve bought insurance", health: "I’ve shared my food and health needs", flights: "I’ve sent my flights", essentials: "I’ve read the Essentials guide" };
  function jobs() {
    var J = [];
    if (ABROAD) { J.push({ d: 42, h: "Dig out your passport", p: IN ? "India asks for six months left on it after you land, and two blank pages. This is also a good week to ask your doctor about vaccines." : "Many countries ask for six months left on it after you land. This is also a good week to ask your doctor about vaccines.", c: ["passport"], a: '<a class="btn up-2" href="#papers">Add it to your travel file</a>' });
      J.push(IN ? { d: 30, h: "Get your visa moving", p: "Most guests apply online. Use only the government’s own site, because copycat sites charge more.", c: ["visa"], a: '<a class="btn up-2" href="before-you-go#visa">How to apply</a>' } : { d: 30, h: "Do you need a visa?", p: "It depends on your passport. Tell us which one you hold and we’ll point you to the official page.", c: ["visa"], a: '<a class="btn up-2" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, do I need a visa for " + T.title + "? My passport is from ") + '">Ask us</a>' }); }
    J.push({ d: 21, h: "What if something goes wrong?", p: "Get travel insurance that covers medical care. Then tell us about allergies, food you avoid and anything that makes stairs or long walks hard.", c: ["insurance", "health"], a: '<a class="btn up-2" href="#details">Add your food and health needs</a>' });
    J.push({ d: 14, h: "When do you land?", p: "Send us your flights and your driver will know when and where to meet you.", c: ["flights"], a: '<a class="btn up-2" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, here are my flights for " + T.title + ": ") + '">Send them on WhatsApp</a>' });
    J.push({ d: 7, h: "Time to pack", p: "The suitcase below is filled for your places and the weather they usually have.", c: IN ? ["essentials"] : [], a: '<button type="button" class="btn up-2" data-case>Open the suitcase</button>' + (IN ? '<a class="btn up-2" href="before-you-go">Essentials guide</a>' : "") });
    if (IN && ABROAD) { J.push({ d: 3, h: "Fill in your arrival card", p: "The e-Arrival card opens 72 hours before you land. Your travel file has every answer it asks for, ready to copy.", c: [], a: '<a class="btn up-2" href="#papers">Open your travel file</a>' }); }
    J.push({ d: 1, h: "One more night at home", p: "Put your passport, papers and medicines in your hand bag. Save your trip pass too: it opens without a signal.", c: [], a: '<button type="button" class="btn up-2" data-pass>Save your trip pass</button>' });
    return J;
  }
  function done() { return D.checks[T.id] || (D.checks[T.id] = []); }
  function has(i) { return done().indexOf(i) > -1; }
  function ticks(c) { return '<div class="up-c">' + c.map(function (i) { return '<label><input type="checkbox" value="' + i + '"' + (has(i) ? " checked" : "") + "><span>" + TICK[i] + "</span></label>"; }).join("") + "</div>"; }

  /* ---------- the stops, with their dates when the plan has them ---------- */
  function stops() {
    var L = [], last = ""; T.days.slice().sort(function (a, b) { return a.day - b.day; }).forEach(function (d) { var p = d.place || last; if (!p) { return; } if (key(p) !== key(last)) { L.push({ p: p, a: d.day, b: d.day, d: [] }); } last = p; L[L.length - 1].d.push(d); L[L.length - 1].b = d.day; });
    if (!L.length) { T.route.forEach(function (p) { if (!L.length || key(L[L.length - 1].p) !== key(p)) { L.push({ p: p, d: [] }); } }); } return L;
  }
  function air(s) { var a = by(window.LY_AIR || {}, s.p), m, g, k, best = 45, q; if (!a && (g = window.lyPlace(s.p))) { for (k in window.LY_AIR) { q = window.LY_PLACES[k]; if (q && km(g, q) < best) { best = km(g, q); a = window.LY_AIR[k]; } } } if (!a) { return null; } m = month(s); return { hi: a[0][m], lo: a[1][m], wet: a[2][m], m: m }; }
  function month(s) { return K.date(T.start, s && s.a ? s.a - 1 : 0).getMonth(); }
  function mname(s) { return K.fmt(T.start, { month: "long" }, s && s.a ? s.a - 1 : 0); }
  function deg(t) { return unit === "F" ? Math.round(t * 1.8 + 32) : t; }
  function near(p, far) { var g = window.lyPlace(p); if (!g) { return []; } return (window.LYAMII_LANDMARKS || []).map(function (x) { return { x: x, d: km(g, [x.lat, x.lon]) }; }).filter(function (x) { return x.d < far; }).sort(function (a, b) { return a.d - b.d; }); }
  function line1(t) { var m = String(t).match(/^.+?[.!?](?=\s|$)/); return m ? m[0] : t; }
  function warm(s) { var a = air(s); return a ? '<div class="up-f"><p><b>' + deg(a.hi) + "°</b><span>by day</span></p><p><b>" + deg(a.lo) + "°</b><span>at night</span></p><p><b>" + (a.wet < 1 ? "Dry" : a.wet + (a.wet > 1 ? " days" : " day")) + "</b><span>" + (a.wet < 1 ? "in " + mname(s) : "of " + (a.hi < 4 ? "snow" : "rain") + " in " + mname(s)) + "</span></p></div>" : ""; }

  function build() {
    var dtg = Math.max(1, T.days_to_go), P = stops(), f = P[0] ? P[0].p : K.places(T)[0] || (IN ? "India" : K.tour(T.tour) ? K.tour(T.tour).c : "Your trip"), sig = window.LY_SIGN || {}, J = jobs(), late = [], g0, i; S = [];
    J.forEach(function (j) { if (j.d >= dtg) { j.c.forEach(function (c) { if (!has(c)) { late.push(c); } }); } });
    function count(d) { return { n: f, s: by(sig, f), v: d, u: d === 1 ? "day" : "days", land: "plains", look: "", mood: d > 8 ? "mist" : "dawn" }; }
    var who = T.travellers > 1 ? " for " + T.travellers : "", t0 = count(dtg);
    t0.tab = "Today"; t0.nx = "Today"; t0.html = '<p class="up-k">' + (dtg === 1 ? "Tomorrow" : dtg + " days to go") + '</p><h2 tabindex="-1" translate="no">' + esc(T.title) + '</h2><p class="up-p">' + K.range(T) + ", " + K.n(T.nights + 1, "day") + who + '.</p><p class="up-b"><a class="btn up-1" href="my-tour?trip=' + encodeURIComponent(T.id) + '">' + (P.length > 1 ? "See the route in 3D" : "Open your tour") + '</a><a class="btn up-2" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I have a question about " + T.title + ".") + '">Something on your mind?</a></p>' + (late.length ? '<div class="up-l"><b>Worth doing this week</b>' + ticks(late) + "</div>" : ""); t0.late = late; S.push(t0);
    J.filter(function (j) { return j.d < dtg; }).forEach(function (j) {
      var q = count(j.d); q.c = j.c; q.tab = K.fmt(T.start, { day: "numeric", month: "short" }, -j.d); q.nx = j.h; q.html = '<p class="up-k">' + (j.d === 1 ? "The day before" : j.d % 7 ? j.d + " days before" : j.d === 7 ? "One week before" : j.d / 7 + " weeks before") + ", " + K.fmt(T.start, { weekday: "long", day: "numeric", month: "long" }, -j.d) + '</p><h2 tabindex="-1">' + j.h + '</h2><p class="up-p">' + j.p + "</p>" + (j.c.length ? ticks(j.c) : "") + '<p class="up-b">' + j.a + "</p>"; S.push(q);
    });
    P.forEach(function (s, i) {
      var g = window.lyPlace(s.p), w = i && window.lyPlace(P[i - 1].p), d = g && w ? km(g, w) : 0, q = { n: s.p, s: by(sig, s.p), land: land(s.p), look: look(s.p), mood: i ? "day" : "rise", gar: !i }, l, text;
      if (!i) { q.v = 0; q.u = "km"; } else if (d >= 1) { q.v = num(d); q.u = "km"; } else { q.v = i + 1; q.u = "of " + P.length; }
      l = near(s.p, 25)[0]; text = s.d.filter(function (x) { return x.title; }).slice(0, 3); q.tab = s.p; q.own = 1; q.nx = i ? "On to " + s.p : "You land in " + s.p; q.nxo = 1;
      q.html = '<p class="up-k">' + (s.a ? (s.a === s.b ? K.fmt(T.start, { weekday: "long", day: "numeric", month: "long" }, s.a - 1) : K.fmt(T.start, { day: "numeric", month: "long" }, s.a - 1) + " to " + K.fmt(T.start, { day: "numeric", month: "long" }, s.b - 1)) : i ? "Stop " + (i + 1) + " of " + P.length : "You land, " + K.fmt(T.start, { weekday: "long", day: "numeric", month: "long" })) + '</p><h2 tabindex="-1" translate="no">' + esc(s.p) + "</h2>" +
        (text.length ? '<ol class="up-d" translate="no">' + text.map(function (x) { return "<li>" + esc(x.title) + "</li>"; }).join("") + "</ol>" : l ? '<p class="up-p">' + esc(line1(l.x.text)) + "</p>" : "") + warm(s) + (d >= 1 ? '<p class="up-n">' + num(d) + " km from " + own(P[i - 1].p) + " in a straight line.</p>" : ""); S.push(q);
    });
    var L = P.length && window.lyPlace(P[P.length - 1].p), h = O.home && O.home.c !== "IN" ? O.home : null, q = { n: h ? h.n : "Home", s: "", land: "plains", look: "", mood: "eve", tab: "Home", nx: "The way home" };
    if (h && L) { q.v = num(km(L, [h.h[1], h.h[2]])); q.u = "km"; } else { q.v = T.nights + 1; q.u = "days"; }
    q.html = '<p class="up-k">' + K.fmt(T.end, { weekday: "long", day: "numeric", month: "long" }) + '</p><h2 tabindex="-1">Home, with a new stamp</h2><p class="up-p">Your travel passport gets a new page, with every line you wrote on the way.</p><p class="up-b"><a class="btn up-2" href="#passport">See your travel passport</a></p>'; S.push(q); mark();
  }
  function mark() { S.forEach(function (q) { q.done = !!(q.c && q.c.length && q.c.every(has)); }); }

  /* ---------- nothing booked: the same road, with ideas along it ---------- */
  function dream() {
    var L = D.saved.filter(function (x) { return K.tour(x); }), sv = L.length > 0, sig = window.LY_SIGN || {}; K.ideas(D, 6).forEach(function (x) { if (L.length < 6 && L.indexOf(x) < 0) { L.push(x); } }); L = L.slice(0, 7).map(K.tour).filter(Boolean);
    S = [{ n: "Your road", s: "", v: "?", u: "days", land: "plains", look: "", mood: "dawn", tab: "Start", nx: "Start", html: '<p class="up-k">Nothing booked yet</p><h2 tabindex="-1">Where does your road go?</h2><p class="up-p">' + (sv ? "The tours you saved stand along it, and we slipped in a few you may like." : "Every stone is a tour we think you’d enjoy.") + ' Walk along and see.</p><p class="up-b"><a class="btn up-1" href="my-tour">Explore on the map</a><a class="btn up-2" href="tours">Browse all tours</a></p>' }];
    L.forEach(function (t, i) { var p = t.r[0], mid = t.r.filter(function (x) { return look(x) || land(x) !== "plains"; })[0] || p; if (t.id === "golden-triangle") { mid = "Agra"; } S.push({ n: mid, s: by(sig, mid), v: t.d, u: "days", land: land(mid), look: look(mid), mood: ["rise", "day", "day", "eve", "day", "day", "day"][i], tab: mid, own: 1, nx: t.t, nxo: 1, html: '<p class="up-k">' + K.n(t.d, "day") + (D.saved.indexOf(t.id) > -1 ? ", saved by you" : "") + '</p><h2 tabindex="-1" translate="no">' + esc(t.t) + '</h2><p class="up-p" translate="no">' + esc(K.and(K.uniq(t.r).slice(0, 6))) + '</p><p class="up-b"><a class="btn up-1" href="' + esc(t.id) + '">See this tour</a><a class="btn up-2" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I’d like to talk about " + t.t + ".") + '">Plan it with us</a></p>' }); });
  }

  /* ---------- the stage ---------- */
  function panel(q, i) { var n = S[i + 1]; return '<div class="up-t' + (i === sel ? " on" : "") + '" id="upP' + i + '" role="tabpanel" aria-labelledby="upT' + i + '">' + q.html + (n ? '<button type="button" class="up-x" data-go="' + (i + 1) + '"><span>Next</span><b' + (n.nxo ? ' translate="no"' : "") + ">" + esc(n.nx) + "</b></button>" : '<button type="button" class="up-x" data-go="0"><span>Back to</span><b>' + esc(S[0].nx).toLowerCase() + "</b></button>") + "</div>"; }
  function tab(q, i) { return '<button type="button" role="tab" id="upT' + i + '" aria-controls="upP' + i + '" aria-selected="' + (i === sel) + '" tabindex="' + (i === sel ? 0 : -1) + '" data-tab="' + i + '" class="' + (q.done ? "ok" : "") + '"' + (q.nx ? ' aria-label="' + esc(q.tab + ": " + (i ? q.nx : q.v + " " + q.u + " to go") + (q.done ? ", done" : "")) + '"' : "") + '><i aria-hidden="true"><b' + (String(q.v).length > 3 ? ' class="lg"' : "") + '>' + esc(q.v) + "</b></i><span" + (q.own ? ' translate="no"' : "") + ">" + esc(q.tab) + "</span></button>"; }
  function stage() { return '<section class="up-s" aria-label="' + (T ? "Upcoming tour" : "Tour ideas") + '"><canvas aria-hidden="true"></canvas><div class="up-in">' + S.map(panel).join("") + '</div><div class="up-r" role="tablist" aria-label="Stones along the road">' + S.map(tab).join("") + "</div></section>"; }
  function ground() { return innerWidth < 641 || (box && box.clientWidth < 620) ? 212 : 216; }
  function start(intro) {
    if (road) { road.end(); } if (eye) { eye.disconnect(); } var cv = $(".up-s canvas"), w = cv.parentNode; road = window.LyRoad(cv, S, { ground: ground, low: function () { return $(".up-r").offsetHeight; }, still: still, pick: function (i) { choose(i); } });
    if (window.ResizeObserver) { var was = ""; eye = new ResizeObserver(function () { var n = w.clientWidth + "x" + w.clientHeight; if (n !== was) { was = n; if (w.clientWidth) { road.size(); } } }); eye.observe(w); }
    if (intro && !still) { road.from(30); } road.go(sel, !intro);
    if (document.fonts) { Promise.all(['800 60px "Anek Latin"'].concat(S.map(function (q) { return q.s ? '700 60px "Anek Devanagari","Anek Malayalam","Anek Tamil","Anek Bangla","Anek Telugu","Anek Kannada","Anek Gujarati","Anek Odia","Anek Gurmukhi","Noto Nastaliq Urdu"' : ""; })).map(function (f, i) { return f ? document.fonts.load(f, i ? S[i - 1].s : "ABC 0123") : 0; })).then(function () { road.repaint(); }, function () {}); }
  }
  function slideTo(b, now) { var p = b.parentNode; if (p.scrollWidth > p.clientWidth) { p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: still || now ? "instant" : "smooth" }); } }
  function choose(i, focus) {
    if (i === sel || !S[i]) { return; } sel = i; all(".up-t").forEach(function (p, n) { p.classList.toggle("on", n === i); }); all("[data-tab]").forEach(function (b, n) { b.setAttribute("aria-selected", n === i); b.tabIndex = n === i ? 0 : -1; if (n === i) { slideTo(b); if (focus) { b.focus({ preventScroll: true }); } } }); road.go(i);
  }

  /* ---------- a small thing for today: a phrase one day, a sight the next ---------- */
  function today() {
    var L = K.places(T).filter(function (p) { var g = window.lyPlace(p); return g && K.inIndia({ g: g }); }), n = Math.max(1, T.days_to_go), h = "", tg, kk, k, seen = {}, W = []; if (!L.length) { return ""; }
    L.forEach(function (p) { near(p, 90).slice(0, 5).forEach(function (l) { if (!seen[l.x.id]) { seen[l.x.id] = 1; W.push({ x: l.x, p: p, d: l.d }); } }); }); tg = window.LyLive.tongue(window.lyPlace(L[(n >> 1) % L.length]));
    function phrase() { kk = Object.keys(tg.p).filter(function (q) { return tg.p[q][0].indexOf("…") < 0 && tg.p[q][0].length < 26; }); k = kk[(n >> 1) % kk.length]; return '<div class="up-w"><span lang="' + tg.code + '"' + (tg.rtl ? ' dir="rtl"' : "") + ' translate="no">' + esc(tg.p[k][0]) + '</span></div><div><h3>Today’s phrase</h3><p><b translate="no">' + esc(tg.p[k][1]) + "</b> is " + esc(tg.en) + " for “" + esc(en(k)) + '”. You’ll hear it in ' + own(L[(n >> 1) % L.length]) + ".</p>"; }
    function sight() { var l = W[(n >> 1) % W.length], pic = l.x.img; return '<div class="up-w"' + (pic ? ' style="padding:0"><img src="' + esc(pic) + '" alt="" loading="lazy">' : ' data-st><i class="up-m" translate="no"><b>' + esc(l.x.name) + "</b><em>" + (l.d < 1 ? "0" : Math.round(l.d)) + "</em><small>km</small></i>") + '</div><div><h3>Today’s sight</h3><p><b translate="no">' + esc(l.x.name) + "</b>, " + (l.d < 1 ? "right in " : Math.round(l.d) + " km from ") + own(l.p) + ". " + esc(line1(l.x.text)) + "</p>"; }
    if (!tg && !W.length) { return ""; } h = (n % 2 && W.length) || !tg ? sight() : phrase(); return '<section class="up-o" aria-label="Something for today">' + h + (n > 1 ? "<small>Tomorrow: " + ((n - 1) % 2 && W.length ? "a sight on your route" : "a phrase to try") + "</small>" : "") + "</div></section>";
  }
  function en(k) { var o = ""; (window.LYAMII_PHRASES || []).forEach(function (g) { g.p.forEach(function (p) { if (p.k === k) { o = p.en; } }); }); return o; }

  /* ---------- the weather those weeks usually have ---------- */
  function hot(t) { var C = [[-15, 138, 156, 236], [0, 112, 176, 232], [10, 70, 165, 190], [18, 120, 180, 110], [26, 240, 180, 50], [34, 232, 112, 40], [44, 190, 40, 40]], i, k; if (t <= C[0][0]) { t = C[0][0]; } for (i = 1; i < C.length - 1 && t > C[i][0]; i++) { } k = Math.min(1, (t - C[i - 1][0]) / (C[i][0] - C[i - 1][0])); return "rgb(" + [1, 2, 3].map(function (n) { return Math.round(C[i - 1][n] + (C[i][n] - C[i - 1][n]) * k); }).join(",") + ")"; }
  function felt() { var seen = {}; return stops().map(function (s) { return { s: s, a: air(s) }; }).filter(function (x) { var k = key(x.s.p); if (!x.a || seen[k]) { return false; } return (seen[k] = 1); }); }
  function weather() {
    var L = felt(), lo, hi, m; if (!L.length) { return ""; } lo = Math.min.apply(0, L.map(function (x) { return x.a.lo; })) - 2; hi = Math.max.apply(0, L.map(function (x) { return x.a.hi; })) + 2; m = K.uniq(L.map(function (x) { return mname(x.s); }));
    return '<header><div><h3>What ' + K.and(m) + ' feels like</h3><p>Nights to days in a usual year, and how often it rains.</p></div><div class="up-u" role="group" aria-label="Degrees"><button type="button" data-u="C" aria-pressed="' + (unit !== "F") + '">°C</button><button type="button" data-u="F" aria-pressed="' + (unit === "F") + '">°F</button></div></header><ul class="up-a">' + L.map(function (x) {
      var a = x.a, l = (a.lo - lo) / (hi - lo) * 100, w = (a.hi - a.lo) / (hi - lo) * 100; return '<li><b translate="no">' + esc(x.s.p) + '</b><div class="up-g"><i style="left:' + l.toFixed(1) + "%;width:" + w.toFixed(1) + "%;background:linear-gradient(90deg," + [0, .5, 1].map(function (k) { return hot(a.lo + (a.hi - a.lo) * k); }).join(",") + ')"><em>' + deg(a.lo) + "°</em><em>" + deg(a.hi) + "°</em></i></div><span>" + (a.wet < 1 ? "Hardly any " + (a.hi < 4 ? "snow" : "rain") : (a.hi < 4 ? "Snow" : "Rain") + " on " + (a.wet > 24 ? "most days" : a.wet + (a.wet > 1 ? " days" : " day"))) + "</span></li>"; }).join("") + "</ul>";
  }

  /* ---------- the suitcase ---------- */
  var DRAW = {
    cotton: ["#5fa8c9", "M34 18 18 28 9 48 24 55 27 48V87H73V48L76 55 91 48 82 28 66 18C62 27 38 27 34 18Z", "M50 25V87M59 42H67V52H59ZM49 39H51M49 53H51M49 67H51"], jumper: ["#c4552d", "M36 15 20 23 9 73 23 77 29 50V87H71V50L77 77 91 73 80 23 64 15C60 23 40 23 36 15Z", "M29 79H71M29 60H71M29 52 36 57 43 51 50 57 57 51 64 57 71 52M29 68 36 73 43 67 50 73 57 67 64 73 71 68"], down: ["#2f5d8c", "M34 14H66L82 24 93 74 78 78 72 52V88H28V52L22 78 7 74 18 24Z", "M50 14V88M27 30H73M28 44H72M28 58H72M28 72H72"],
    rain: ["#e0a320", "M7 54C9 27 30 14 50 14S91 27 93 54C85 45 76 45 71 54 66 45 56 45 50 54 44 45 34 45 29 54 24 45 15 45 7 54Z", "M50 7V84C50 95 35 95 35 84M50 14C38 24 31 38 29 54M50 14C62 24 69 38 71 54"], scarf: ["#b5316e", "M22 12H62C73 12 77 20 72 30L58 56 66 84H34L28 54 40 32H22C10 32 10 12 22 12Z", "M36 84V94M44 84V94M52 84V94M60 84V94M40 32 62 32M31 64H60M33 74H63"], hat: ["#d9b26a", "M30 56C29 30 38 23 50 26 62 23 71 30 70 56 86 58 95 63 95 68 95 77 72 81 50 81S5 77 5 68C5 63 14 58 30 56Z", "M30 56C40 63 60 63 70 56M30 47C40 54 60 54 70 47"],
    slip: ["#8a5a35", "M9 42C17 50 32 50 40 42L62 57C80 61 93 62 93 75V82H10C5 71 6 53 9 42Z", "M8 74H93M40 42C39 53 30 61 20 62M52 51 46 60M60 56 55 65"], boots: ["#7a5a3e", "M27 12H58V42L84 57C93 62 93 70 93 84H25Z", "M25 75H93M46 24H58M44 34H58M50 45 61 45M58 54 68 50M27 20 58 20"], sun: ["#f0a030", "M30 10H70L65 72H35ZM39 72H61V89H39Z", "M50 32A9 9 0 1 0 50 50 9 9 0 1 0 50 32M50 22V27M50 55V60M31 41H36M64 41H69"],
    bottle: ["#3f9a78", "M41 7H59V18H41ZM40 20H60C60 29 69 31 69 41V85C69 91 65 93 60 93H40C35 93 31 91 31 85V41C31 31 40 29 40 20Z", "M31 52H69M31 74H69M40 62H52"], plug: ["#4d5a66", "M23 24H77V68C77 76 71 80 63 80H37C29 80 23 76 23 68ZM34 8H40V24H34ZM60 8H66V24H60Z", "M50 36A5 5 0 1 0 50 46 5 5 0 1 0 50 36M37 55A4 4 0 1 0 37 63 4 4 0 1 0 37 55M63 55A4 4 0 1 0 63 63 4 4 0 1 0 63 55"], bino: ["#3c4a44", "M17 24H39L44 38H56L61 24H83L95 70C97 83 89 87 78 87S60 83 60 72V57H40V72C40 83 33 87 22 87S3 83 5 70Z", "M22 60A11 11 0 1 0 22 82 11 11 0 1 0 22 60M78 60A11 11 0 1 0 78 82 11 11 0 1 0 78 60M44 47H56"],
    bug: ["#74a13c", "M35 35H65V87C65 91 63 93 59 93H41C37 93 35 91 35 87ZM42 23H58V35H42ZM41 9H67L72 19H41Z", "M50 48C44 57 42 62 42 67A8 8 0 0 0 58 67C58 62 56 57 50 48ZM78 12 88 9M78 17 89 19"], med: ["#c9372f", "M11 30H89V81C89 86 86 89 81 89H19C14 89 11 86 11 81Z", "M50 45V74M35.500 59.500H64.500M35 30C35 12 65 12 65 30"], bank: ["#6a5aa8", "M31 9H69C74 9 78 13 78 18V82C78 87 74 91 69 91H31C26 91 22 87 22 82V18C22 13 26 9 31 9Z", "M55 27 39 53H61L45 75"], swim: ["#1f8fa8", "M17 22H83L91 79H56L50 53 44 79H9Z", "M18 34H82M50 34V53M45 28 42 40M55 28 58 40"]
  };
  function list() {
    var F = felt(), L = [], G = stops(), kind = G.map(function (s) { return land(s.p); }), hi = null, lo = null, wet = null, all_ = K.places(T).join(" ").toLowerCase(); function has_(k) { return kind.indexOf(k) > -1; }
    F.forEach(function (x) { if (!hi || x.a.hi > hi.a.hi) { hi = x; } if (!lo || x.a.lo < lo.a.lo) { lo = x; } if (!wet || x.a.wet > wet.a.wet) { wet = x; } });
    function add(id, n, why) { L.push([id, n, why]); }
    if (!hi || hi.a.hi >= 25) { add("cotton", "Loose cotton clothes", hi ? "Days reach " + deg(hi.a.hi) + "° in " + own(hi.s.p) + "." : "Easy to wash, quick to dry."); }
    if (lo && lo.a.lo < 6) { add("down", "Down jacket", "Nights fall to " + deg(lo.a.lo) + "° in " + own(lo.s.p) + "."); }
    if (lo && lo.a.lo < 18) { add("jumper", "Warm jumper", lo.a.lo < 6 ? "To layer under the jacket." : "Nights cool to " + deg(lo.a.lo) + "° in " + own(lo.s.p) + "."); }
    if (wet && wet.a.wet > 4 && wet.a.hi >= 4) { add("rain", "Umbrella or rain jacket", "It rains on about " + wet.a.wet + " days in " + own(wet.s.p) + "."); }
    if (IN) { add("scarf", "Light scarf", "To cover shoulders and head at temples and shrines."); add("slip", "Slip-on shoes", "Shoes come off at temples, often."); }
    if (has_("tea") || has_("pine") || has_("high") || has_("jungle") || !IN) { add("boots", "Walking shoes with grip", "For paths, steps and wet ground."); }
    if (!hi || hi.a.hi >= 24 || has_("high")) { add("hat", "Sun hat", has_("high") ? "The sun is fierce up high." : "Most sights have little shade."); add("sun", "Sunscreen", "Factor 30 or more."); }
    if (/kochi|cochin|goa|marari|kovalam|varkala|andaman|havelock|neil|port blair|gokarna|palolem|puri|pondi|puduch|mahabal|diu/.test(all_)) { add("swim", "Swimwear", "For the beach and hotel pools."); }
    if (has_("jungle") || /thekkady|periyar|ranthambore|gir\b|bharatpur|kabini/.test(all_)) { add("bino", "Binoculars", "The best sightings are far off."); }
    if (IN && !(lo && lo.a.lo < 4)) { add("bug", "Insect repellent", "For evenings, above all near water."); }
    add("bottle", "Refillable bottle", "Drink only filtered or sealed water."); if (IN && ABROAD) { add("plug", "Plug adapter", "India uses types C, D and M."); }
    add("med", "Your medicines", "In their own boxes, in your hand bag."); add("bank", "Power bank", "Hand luggage only. Airlines insist."); return L;
  }
  function suitcase() {
    var L = list(), n = L.filter(function (x) { return has("k-" + x[0]); }).length, p = K.places(T);
    return '<header><div><h3>What are you taking?</h3><p>' + (p.length ? "Chosen for " + own(p[0]) + (p.length > 1 ? " to " + own(p[p.length - 1]) : "") + " in " + mname() + ". " : "") + 'Tap a thing and it’s packed.</p></div><p class="up-q" role="status">' + tally(n, L.length) + '</p></header><div class="up-v"><ul>' + L.map(function (x) { var d = DRAW[x[0]]; return '<li><button type="button" data-pk="' + x[0] + '" aria-pressed="' + has("k-" + x[0]) + '" style="--c:' + d[0] + '"><svg viewBox="0 0 100 100" aria-hidden="true"><path class="a" d="' + d[1] + '"/><path class="b" d="' + d[2] + '"/></svg><b>' + x[1] + "</b><small>" + x[2] + "</small></button></li>"; }).join("") + "</ul></div>";
  }
  function tally(n, of) { return n === of ? "All packed. Zip it up." : "<b>" + n + "</b> of " + of + " packed"; }

  /* ---------- the booking ---------- */
  function book() {
    var g = T.guide || {}, p = A.get(A.keys.pass, null), hp = p && p.id === T.id, id = encodeURIComponent(T.id), w = String(g.name || "").split(/\s+/).filter(Boolean);
    return '<section class="up-bk" aria-label="Your booking"><div><b>Payment</b><p>' + (T.payment ? own(T.payment) : "We’ll show it here once it’s set.") + '</p><a class="ja" target="_blank" rel="noopener" href="' + wa("Hello Lyamii, I have a question about payment for " + T.title + ".") + '">Ask about payment</a></div><div><b>Your guide</b><p>' + (w.length ? own(g.name) : "You’ll meet them here first, with a name and a number, before you travel.") + "</p>" + (g.phone ? '<a class="ja" translate="no" href="tel:' + esc(String(g.phone).replace(/[^0-9+]/g, "")) + '">' + esc(g.phone) + "</a>" : "") + "</div><div><b>" + (T.note ? "A note from us" : "Day-by-day plan") + "</b><p>" + (T.note ? own(T.note) : T.days.length ? "Ready to read, day by day." : "We’re still writing it. You’ll see it on the road above as soon as it’s ready.") + '</p><a class="ja" href="my-tour?trip=' + id + '#plan">Open the full plan</a></div></section>' +
      '<div class="lv-tk"><button type="button" data-pass>' + K.icon("pass") + "<span><b>" + (hp ? "Open your trip pass" : "Save your trip pass") + "</b><small>" + (hp ? "Saved on this device" : "Opens without internet") + '</small></span></button><a href="api/profile.php?action=ics&amp;trip=' + id + '">' + K.icon("cal") + "<span><b>Add to calendar</b><small>" + (T.days.length ? "Every day in one go" : "Your travel dates") + '</small></span></a><a href="my-tour?trip=' + id + '#checks">' + K.icon("pr") + "<span><b>Print your itinerary</b><small>From the tour page</small></span></a></div>";
  }

  /* ---------- draw and listen ---------- */
  function draw(intro) {
    box.classList.add("up"); sel = 0;
    if (!T) { dream(); box.innerHTML = stage(); start(intro); return; }
    IN = K.inIndiaTrip(T); ABROAD = !(IN && O.home && O.home.c === "IN"); if (!unit) { unit = O.home && /^(US|LR|BS|BZ|KY|PW|FM|MH)$/.test(O.home.c) ? "F" : "C"; } build();
    var w = weather(); box.innerHTML = (O.up.length > 1 ? '<div class="lv-sw" role="group" aria-label="Choose a tour">' + O.up.map(function (t, i) { return '<button type="button" data-trip="' + i + '" aria-pressed="' + (t === T) + '" translate="no">' + esc(t.title) + "</button>"; }).join("") + "</div>" : "") + stage() + today() + (w ? '<section class="up-ws">' + w + "</section>" : "") + '<section class="up-ks" id="upCase">' + suitcase() + "</section>" + book(); start(intro);
  }
  function save(i, on, no) {
    var id = T.id; D.checks[id] = done().filter(function (x) { return x !== i; }).concat(on ? [i] : []); function back() { D.checks[id] = D.checks[id].filter(function (x) { return x !== i; }).concat(on ? [] : [i]); no(); }
    A.post("check", { trip: id, item: i, done: on }).then(function (j) { if (!j.ok) { back(); K.oops(j); } }, function () { back(); K.oops(); });
  }
  function sync() { var was = S.map(function (q) { return q.done; }); all('.up-c input').forEach(function (c) { c.checked = has(c.value); }); mark(); S.forEach(function (q, i) { if (q.done !== was[i]) { road.paint(i); $("#upT" + i).classList.toggle("ok", q.done); } }); }
  function pack(b) { var i = "k-" + b.dataset.pk, on = b.getAttribute("aria-pressed") !== "true"; function show(v) { b.setAttribute("aria-pressed", v); $(".up-q").innerHTML = tally(all('[data-pk][aria-pressed="true"]').length, all("[data-pk]").length); } show(on); save(i, on, function () { show(!on); }); }
  function wire() {
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"), p; if (!b) { return; }
      if (b.dataset.tab) { choose(+b.dataset.tab, true); } else if (b.dataset.go) { p = +b.dataset.go; choose(p); var h = $("#upP" + p + " h2"); if (h) { h.focus({ preventScroll: true }); } }
      else if (b.dataset.trip) { T = O.up[+b.dataset.trip]; draw(true); $('[data-trip="' + b.dataset.trip + '"]').focus({ preventScroll: true }); }
      else if (b.dataset.pk) { pack(b); }
      else if (b.dataset.u) { unit = b.dataset.u; p = sel; $(".up-ws").innerHTML = weather(); $("#upCase").innerHTML = suitcase(); build(); all(".up-t").forEach(function (x, i) { x.outerHTML = panel(S[i], i); }); $('[data-u="' + unit + '"]').focus({ preventScroll: true }); }
      else if (b.hasAttribute("data-case")) { $("#upCase").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); }
      else if (b.hasAttribute("data-pass")) { p = A.get(A.keys.pass, null); if (p && p.id === T.id) { location.href = "trip-pass"; } else { K.askPass(T, D, b, function () { var x = document.createElement("div"); x.innerHTML = book(); $(".lv-tk").replaceWith(x.querySelector(".lv-tk")); }); } }
    });
    box.addEventListener("change", function (e) { var c = e.target; if (c.type !== "checkbox" || !c.closest(".up-c")) { return; } save(c.value, c.checked, sync); sync(); });
    box.addEventListener("keydown", function (e) { if (!e.target.dataset.tab) { return; } var k = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: S.length - 1 }[e.key]; if (k !== undefined) { e.preventDefault(); choose(Math.max(0, Math.min(S.length - 1, k)), true); } });
  }
  function load() {
    return ready || (ready = Promise.all([window.LY_AIR ? 0 : K.script("data/road.js?v=1"), window.LyRoad ? 0 : K.script("js/road.js?v=1"), window.LYAMII_LANDMARKS ? 0 : K.script("data/landmarks.js?v=20261228n"), window.LYAMII_TONGUES ? 0 : K.script("data/languages.js?v=1")]).catch(function () { ready = null; throw 0; }));
  }
  window.LyUp = {
    /* o: up = upcoming trips, home = home country, lock = what to say until the email is confirmed, plain = simple cards if the road can't load */
    into: function (el, data, o) { if (road) { road.end(); road = null; } box = el; D = data; O = o; var id = T && T.id; T = o.up.filter(function (t) { return t.id === id; })[0] || o.up[0] || null; wire(); if (o.lock) { box.innerHTML = o.lock; } },
    open: function () { if (!box || O.lock) { return; } if (box.firstChild) { if (road) { road.size(); slideTo($("#upT" + sel), true); } return; } var b = box; load().then(function () { if (b === box && !box.firstChild) { draw(true); } }, function () { if (!box.firstChild) { box.innerHTML = O.plain; } }); }
  };
})();
