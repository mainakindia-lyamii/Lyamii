/* Lyamii tour banner: a photo-free skyline of the tour's own stops.
   Reads the route, the itinerary and the pill from the page, draws each stop
   as its landmark on a horizon, and links them with the journey line. */
(function () {
  "use strict";
  var H = document.querySelector("header.th, header.phero, header.wh");
  if (!H) return;
  var routeEl = H.querySelector(".route"), wrap = H.querySelector(".wrap");
  var ds = H.getAttribute("data-stops");
  if ((!routeEl && !ds) || !wrap) return;
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bandMQ = window.matchMedia ? matchMedia("(max-width: 1099px)") : { matches: false };
  H.classList.add("txh");

  /* ---------- stops ---------- */
  var names = (ds ? ds.split("|") : routeEl.textContent.split("→")).map(function (s) { return s.trim(); }).filter(Boolean);
  var stops = [], ret = -1;
  names.forEach(function (n, i) {
    var j = -1;
    for (var k = 0; k < stops.length; k++) if (stops[k].name.toLowerCase() === n.toLowerCase()) j = k;
    if (j >= 0 && i === names.length - 1) ret = j; else stops.push({ name: n });
  });
  if (stops.length < 2) return;

  var SKIP = /^(old|north|south|great|national|park|island|lake|valley|of|the|new)$/i;
  stops.forEach(function (s) {
    s.full = s.name.toLowerCase();
    var w = s.name.split(/\s+/).filter(function (x) { return !SKIP.test(x) && x.length > 2; });
    s.key = (w[0] || s.name).toLowerCase();
    if (/goa$/i.test(s.name) && /^(north|south|old)/i.test(s.name)) s.key = s.full;
    s.label = s.name.replace(/\s+National Park$/i, "").replace(/^Rann of /i, "Rann of ");
  });

  /* ---------- landmark per stop ---------- */
  var MAP = [
    [/delhi/, "minar"], [/udaipur/, "lakepalace"], [/kumbhalgarh/, "wall"], [/paro|key/, "tigernest"], [/darjeeling/, "toytrain"], [/chilika|dawki|jabalpur|kumarakom/, "boat"], [/nubra/, "dunes"], [/jaipur/, "hawa"], [/jodhpur|gwalior|kumbhalgarh/, "hillfort"], [/jaisalmer/, "camelfort"], [/thanjavur|mahabalipuram/, "vimana"], [/galle|north goa/, "lighthouse"], [/port blair/, "jail"], [/neil/, "arch"], [/old goa/, "palace"], [/agra|aurangabad|bhopal|ahmedabad/, "dome"], [/amritsar/, "golden"], [/mysuru|mysore/, "palace"],
    [/jaipur|jodhpur|jaisalmer|udaipur|kumbhalgarh|gwalior|diu|galle|warangal/, "fort"],
    [/hyderabad/, "charminar"], [/kolkata/, "bridge"],
    [/khajuraho|orchha|bodh gaya|bhubaneswar|puri|konark|ramappa|guwahati/, "shikhara"],
    [/madurai|thanjavur|rameswaram|mahabalipuram|hampi|chennai/, "gopuram"],
    [/sarnath|sanchi|kushinagar|rajgir|nalanda|kathmandu|chiang mai|kandy|bangkok/, "stupa"],
    [/leh|kaza|key|tabo|paro|thimphu|punakha|gangtok|pelling|dharamshala|mcleod/, "monastery"],
    [/pangong|tsomgo|srinagar|pokhara|dawki|chilika|jabalpur/, "lake"],
    [/darjeeling|munnar|coorg|nuwara|bagdogra/, "tea"],
    [/manali|shimla|mussoorie|gulmarg|pahalgam|sonamarg|shillong|cherrapunji/, "peaks"],
    [/nubra|rann|kutch|bhuj|shantiniketan/, "hut"],
    [/varanasi|haridwar|rishikesh|pushkar/, "ghat"],
    [/alleppey|alappuzha|kumarakom/, "houseboat"], [/kochi|cochin/, "net"],
    [/bandhavgarh|ranthambore|sundarbans/, "tiger"], [/kanha|kaziranga|gir|chitwan|thekkady/, "forest"],
    [/ellora|ajanta|badami/, "cave"], [/sigiriya|nusa penida/, "rock"],
    [/old goa|panjim|panaji/, "church"],
    [/goa|palolem|havelock|neil|port blair|gokarna|marari|varkala|phuket|seminyak|pondicherry|busan/, "beach"],
    [/kyoto|osaka|gyeongju/, "pagoda"], [/hakone|fuji/, "fuji"], [/ubud/, "gate"], [/tokyo/, "tower"],
    [/mumbai|bengaluru|bangalore|seoul|colombo/, "city"]
  ];
  var dTypes = (H.getAttribute("data-types") || "").split("|"), dSub = (H.getAttribute("data-sub") || "").split("|");
  stops.forEach(function (s, i) {
    if (dTypes[i]) { s.type = dTypes[i]; return; }
    s.type = "city";
    for (var i = 0; i < MAP.length; i++) if (MAP[i][0].test(s.full)) { s.type = MAP[i][1]; break; }
  });

  /* ---------- days and nights from the itinerary ---------- */
  var days = [];
  document.querySelectorAll("details").forEach(function (d) {
    var sm = d.querySelector("summary"), dn = sm && sm.querySelector(".dn");
    if (!dn) return;
    var t = sm.textContent.replace(dn.textContent, "").trim(), p = d.querySelector("p");
    var pt = p ? p.textContent : "", m = pt.match(/Overnight (?:in|on|at|near|aboard) ([^.]+)/i);
    var dest = / to /i.test(t) ? t.split(/ to /i).pop() : t;
    days.push({ t: t.toLowerCase(), dest: dest.toLowerCase(), ov: m ? m[1].toLowerCase() : "" });
  });
  function hit(txt, s) { return !!txt && (txt.indexOf(s.full) >= 0 || txt.indexOf(s.key) >= 0); }
  var anyOv = days.some(function (d) { return d.ov; });
  var from = 0;
  stops.forEach(function (s, i) {
    s.nights = 0;
    days.forEach(function (d) { if (hit(d.ov, s) || (s.type === "houseboat" && /houseboat/.test(d.ov))) s.nights++; });
    if (i === 0) { s.day = days.length ? 1 : 0; return; }
    for (var pass = 0; pass < 3 && !s.day; pass++) {
      for (var j = from; j < days.length; j++) {
        var d = days[j], ok = pass === 0 ? (hit(d.dest, s) || hit(d.ov, s)) : pass === 1 ? hit(d.t, s) : false;
        if (ok) { s.day = j + 1; from = j; break; }
      }
    }
  });
  if (!anyOv) stops.forEach(function (s) { s.nights = 0; });

  /* ---------- theme ---------- */
  var FAM = { monastery: "alp", peaks: "alp", lake: "alp", tea: "alp", fort: "dusk", dome: "dusk", golden: "dusk", palace: "dusk",
    minar: "dusk", charminar: "dusk", hut: "dusk", city: "dusk", bridge: "dusk", church: "sea", beach: "sea", houseboat: "sea",
    net: "sea", rock: "sea", forest: "jun", tiger: "jun", rhino: "jun", lion: "jun", snowleopard: "alp", flamingo: "sea", croc: "sea", hornbill: "jun", wildass: "dusk", elephant: "jun", leopard: "jun", lakepalace: "dusk", wall: "dusk", tigernest: "alp", toytrain: "alp", boat: "sea", dunes: "alp", hawa: "dusk", hillfort: "dusk", camelfort: "dusk", vimana: "sac", lighthouse: "sea", jail: "sea", arch: "sea", shikhara: "sac", gopuram: "sac", stupa: "sac", ghat: "sac", cave: "sac",
    pagoda: "sak", fuji: "sak", gate: "sak", tower: "sak" };
  var cnt = {};
  stops.forEach(function (s, i) { var f = FAM[s.type] || "dusk"; cnt[f] = (cnt[f] || 0) + (i === 0 && stops.length > 3 ? 0.6 : 1); });
  var pillT = ((H.querySelector(".pill") || {}).textContent || "").toLowerCase();
  if (/wildlife|tiger/.test(pillT)) cnt.jun = (cnt.jun || 0) + 3;
  if (/island|beach/.test(pillT)) cnt.sea = (cnt.sea || 0) + 2;
  if (/mountain|himalaya|adventure/.test(pillT)) cnt.alp = (cnt.alp || 0) + 1.5;
  if (/spiritual|temple|faith|buddh/.test(pillT)) cnt.sac = (cnt.sac || 0) + 1.5;
  var fam = "dusk", best = -1;
  for (var f in cnt) if (cnt[f] > best) { best = cnt[f]; fam = f; }

  var TH = {
    alp: { sky: ["#060a1c", "#16224a", "#41558c"], glow: "#a9bcff", disc: "#f4f0e2", moon: 1, far: "#26346a", near: "#18224a", land: "#0a1030", rim: "#3d4f8f", snow: "#dfe7ff", acc: "#f4c66c", water: 0, ridge: "jag" },
    dusk: { sky: ["#0f0820", "#3a1a46", "#c4613a"], glow: "#ffad57", disc: "#ffd08a", moon: 0, far: "#552846", near: "#331737", land: "#170a1f", rim: "#7a3a4e", snow: "#ffe2b8", acc: "#ffcf70", water: 0, ridge: "dune" },
    sea: { sky: ["#061325", "#163a5e", "#df7658"], glow: "#ff9a6a", disc: "#ffd3a1", moon: 0, far: "#1d4467", near: "#112f4d", land: "#07182a", rim: "#3d5f80", snow: "#ffe3c8", acc: "#ffd27a", water: "#0b2a46", ridge: "soft" },
    jun: { sky: ["#05130e", "#123426", "#a5712c"], glow: "#f0b048", disc: "#ffd68c", moon: 0, far: "#1c3f2c", near: "#11291c", land: "#06120c", rim: "#36573e", snow: "#f6e3b0", acc: "#f5c76a", water: 0, ridge: "soft" },
    sac: { sky: ["#140716", "#421537", "#d0792b"], glow: "#ffae3a", disc: "#ffd07a", moon: 0, far: "#59233f", near: "#35122a", land: "#190712", rim: "#7c3446", snow: "#ffe1b0", acc: "#ffc659", water: "#2a0f26", ridge: "soft" },
    sak: { sky: ["#0a0e25", "#2b2250", "#d27890"], glow: "#ff9fb5", disc: "#ffe4ea", moon: 0, far: "#3a2f5f", near: "#251d44", land: "#110d25", rim: "#57497e", snow: "#fdeef3", acc: "#f6c77a", water: "#141336", ridge: "soft" }
  };
  var thO = H.getAttribute("data-th"); if (thO && TH[thO]) fam = thO;
  var T = TH[fam];
  if (stops.some(function (s) { return s.type === "ghat"; }) && fam === "sac") T.water = "#2a0f26";
  H.setAttribute("data-tx", fam);

  /* ---------- seeded random ---------- */
  var seed = 0, title = (H.querySelector("h1") || {}).textContent || "lyamii";
  for (var c = 0; c < title.length; c++) seed = (seed * 31 + title.charCodeAt(c)) >>> 0;
  function rnd() { seed = (seed + 0x6D2B79F5) >>> 0; var t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

  /* ---------- landmark drawings: base at y=0, about 100 wide ---------- */
  var Tq = 'class="tor"', L = 'class="l"', S = 'class="s"', G = 'class="g"', W = 'class="w"';
  function P(d, c) { return '<path ' + (c || L) + ' d="' + d + '"/>'; }
  function R(x, y, w, h, c) { return '<rect ' + (c || L) + ' x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/>'; }
  function flags(x1, y1, x2, y2, n) {
    var cols = ["#4a7be0", "#f3efe6", "#e0483d", "#46a862", "#f2c230"], o = '<path class="ln" d="M' + x1 + " " + y1 + " Q" + (x1 + x2) / 2 + " " + (Math.max(y1, y2) + 6) + " " + x2 + " " + y2 + '"/>';
    for (var i = 1; i < n; i++) {
      var t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2,
        y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 6) + t * t * y2;
      o += '<path fill="' + cols[i % 5] + '" opacity=".85" d="M' + (x - 1.6) + " " + y + "h3.2l-1.6 4z" + '"/>';
    }
    return o;
  }
  function palm(x, h, lean) {
    var tx = x + lean, ty = -h, o = '<path class="tr" d="M' + x + " 0 Q" + (x + lean * 0.15) + " " + (-h * 0.55) + " " + tx + " " + ty + '"/>';
    [-170, -140, -110, -70, -35, -8].forEach(function (a) {
      var r = a * Math.PI / 180, len = 15 + (a % 3), ex = tx + Math.cos(r) * len, ey = ty + Math.sin(r) * len + 7,
        nx = -Math.sin(r) * 3, ny = Math.cos(r) * 3, mx = (tx + ex) / 2, my = (ty + ey) / 2 - 4;
      o += P("M" + tx + " " + ty + "Q" + (mx + nx) + " " + (my + ny) + " " + ex + " " + ey + "Q" + (mx - nx) + " " + (my - ny) + " " + tx + " " + ty + "Z");
    });
    return o;
  }
  function tree(x, r, h) { return R(x - 1.2, -h, 2.4, h) + '<circle class="l" cx="' + x + '" cy="' + (-h - r * 0.6) + '" r="' + r + '"/><circle class="l" cx="' + (x - r * 0.7) + '" cy="' + (-h - r * 0.1) + '" r="' + r * 0.75 + '"/><circle class="l" cx="' + (x + r * 0.7) + '" cy="' + (-h - r * 0.05) + '" r="' + r * 0.8 + '"/>'; }
  function pine(x, h) { return P("M" + (x - h * 0.28) + " 0L" + x + " " + -h + "L" + (x + h * 0.28) + " 0Z"); }
  function peaks(sc) {
    sc = sc || 1;
    var ax = Math.round((rnd() - 0.5) * 30), ah = 74 + Math.round(rnd() * 16), bx = ax < 0 ? 26 : -24, bh = 44 + Math.round(rnd() * 16), fl = rnd() > 0.5 ? 1 : -1;
    var d = "M-56 0L" + (bx - 14) + " " + (-bh + 10) + "L" + bx + " " + -bh + "L" + (bx + 10) + " " + (-bh + 8) + "L" + ax + " " + -ah + "L" + (ax + 14) + " " + (-ah + 22) + "L" + (ax + 20) + " " + (-ah + 18) + "L56 0Z";
    var cap = "M" + ax + " " + -ah + "L" + (ax - 8) + " " + (-ah + 16) + "L" + (ax - 3) + " " + (-ah + 13) + "L" + (ax + 1) + " " + (-ah + 19) + "L" + (ax + 6) + " " + (-ah + 12) + "L" + (ax + 12) + " " + (-ah + 19) + "L" + (ax + 9) + " " + (-ah + 12) + "Z";
    return '<g transform="scale(' + (sc * fl) + " " + sc + ')">' + P(d) + P(cap, S) + "</g>";
  }
  var SH = {
    minar: function () {
      var o = P("M-9 0L-5.2 -96L5.2 -96L9 0Z");
      [-30, -55, -76].forEach(function (y, i) { o += R(-10 + i * 0.8, y, 20 - i * 1.6, 3); });
      o += P("M-3 -96L0 -103L3 -96Z") + P("M-50 0V-22H-16V0ZM-46 0V-10A4 4 0 0 1 -38 -10V0ZM-34 0V-10A4 4 0 0 1 -26 -10V0Z").replace("<path", '<path fill-rule="evenodd"');
      o += R(18, -20, 26, 20) + P("M19 -20Q31 -40 43 -20Z") + R(30.4, -40, 1.2, 6) + R(22, -14, 4, 6, W) + R(36, -14, 4, 6, W);
      return { h: 103, svg: o };
    },
    dome: function (gold) {
      var c = gold ? G : L, o = R(-50, -6, 100, 6) + P("M-26 -6V-40H26V-6ZM-8 -6V-24A8 9 0 0 1 8 -24V-6Z", c).replace("<path", '<path fill-rule="evenodd"') +
        R(-14, -46, 28, 6, c) + P("M-15 -46C-24 -60 -10 -70 0 -80C10 -70 24 -60 15 -46Z", c) + R(-0.8, -90, 1.6, 10, c) +
        R(-24, -48, 8, 8, c) + P("M-25 -48Q-20 -57 -15 -48Z", c) + R(16, -48, 8, 8, c) + P("M15 -48Q20 -57 25 -48Z", c);
      if (!gold) [-44, 44].forEach(function (x) { o += P("M" + (x - 2.4) + " -6L" + (x - 1.4) + " -64H" + (x + 1.4) + "L" + (x + 2.4) + " -6Z") + P("M" + (x - 3) + " -64Q" + x + " -72 " + (x + 3) + " -64Z") + R(x - 3, -36, 6, 1.6) + R(x - 3, -50, 6, 1.6); });
      else o = R(-56, -2, 112, 2, W) + o;
      return { h: 90, svg: o };
    },
    golden: function () { return SH.dome(true); },
    palace: function () {
      var o = R(-48, -30, 96, 30) + P("M-14 -30C-20 -44 -8 -52 0 -62C8 -52 20 -44 14 -30Z") + R(-0.8, -70, 1.6, 8);
      [-40, 40].forEach(function (x) { o += R(x - 6, -50, 12, 20) + P("M" + (x - 7) + " -50Q" + x + " -62 " + (x + 7) + " -50Z"); });
      for (var x = -40; x <= 40; x += 8) o += R(x - 1.5, -22, 3, 5, W);
      return { h: 70, svg: o };
    },
    fort: function () {
      var d = "M-52 0V-26", x;
      for (x = -52; x < 52; x += 6) d += "H" + (x + 3) + "V-29H" + (x + 6) + "V-26";
      d += "V0Z";
      var o = P(d);
      [-40, 40].forEach(function (cx) { o += R(cx - 8, -40, 16, 40) + P("M" + (cx - 9) + " -40Q" + cx + " -50 " + (cx + 9) + " -40Z"); });
      o += R(-22, -58, 44, 32) + P("M-18 -58Q-12 -68 -6 -58Z") + P("M-6 -58Q0 -72 6 -58Z") + P("M6 -58Q12 -68 18 -58Z") + R(-0.5, -78, 1, 8);
      for (x = -16; x <= 12; x += 7) o += R(x, -50, 3.5, 6, W);
      o += R(-3, -12, 6, 12, W);
      return { h: 78, svg: o };
    },
    charminar: function () {
      var o = P("M-22 0V-42H22V0ZM-12 0V-22A12 13 0 0 1 12 -22V0Z").replace("<path", '<path fill-rule="evenodd"');
      [-24, 24].forEach(function (x) { o += R(x - 3, -80, 6, 80) + R(x - 4.5, -44, 9, 2) + R(x - 4.5, -62, 9, 2) + P("M" + (x - 3.5) + " -80Q" + x + " -92 " + (x + 3.5) + " -80Z"); });
      o += R(-16, -50, 32, 8) + P("M-6 -50Q0 -58 6 -50Z") + R(-9, -36, 18, 4, W);
      return { h: 92, svg: o };
    },
    bridge: function () {
      var o = '<path class="ln2" d="M-56 -14L-34 -58Q0 -18 34 -58L56 -14"/>';
      [-34, 34].forEach(function (x) { o += P("M" + (x - 7) + " 0L" + (x - 3) + " -62H" + (x + 3) + "L" + (x + 7) + " 0Z"); });
      o += R(-58, -16, 116, 3);
      for (var x = -26; x <= 26; x += 6.5) o += R(x - 0.4, -16 - (26 - Math.abs(x)) * 0.25 - 14 + Math.abs(x) * 0.9 * 0.5, 0.8, 30);
      return { h: 62, svg: o };
    },
    shikhara: function () {
      var o = R(-42, -6, 84, 6) + P("M-16 -6V-30C-16 -60 -6 -78 0 -88C6 -78 16 -60 16 -30V-6Z") +
        '<ellipse class="l" cx="0" cy="-89" rx="5" ry="2.6"/>' + P("M-1.6 -91L0 -98L1.6 -91Z") + R(-0.4, -110, 0.8, 14) + P("M0.4 -110L11 -106.5L0.4 -103Z", G) +
        P("M-38 -6V-20C-38 -33 -31 -42 -27 -48C-23 -42 -16 -33 -16 -20V-6Z") + P("M16 -6V-18C16 -30 24 -36 30 -38C36 -36 42 -30 42 -18V-6Z") +
        R(-3, -16, 6, 10, W);
      return { h: 106, svg: o };
    },
    gopuram: function () {
      var o = P("M-32 0V-20H32V0ZM-6 0V-12A6 6 0 0 1 6 -12V0Z").replace("<path", '<path fill-rule="evenodd"'), y = -20, w = 29;
      for (var i = 0; i < 6; i++) { o += P("M" + -w + " " + y + "L" + (-w + 2.2) + " " + (y - 9) + "H" + (w - 2.2) + "L" + w + " " + y + "Z"); y -= 9; w -= 2.4; }
      o += P("M" + (-w - 1) + " " + y + "C" + (-w - 1) + " " + (y - 9) + " " + (w + 1) + " " + (y - 9) + " " + (w + 1) + " " + y + "Z");
      [-w, -w / 3, w / 3, w].forEach(function (x) { o += P("M" + (x - 1.4) + " " + (y - 5) + "L" + x + " " + (y - 11) + "L" + (x + 1.4) + " " + (y - 5) + "Z", G); });
      o += R(-44, -10, 10, 10) + R(34, -10, 10, 10);
      return { h: -y + 11, svg: o };
    },
    stupa: function () {
      var o = R(-40, -8, 80, 8) + R(-31, -14, 62, 6) + P("M-26 -14A26 24 0 0 1 26 -14Z") + R(-6, -44, 12, 6);
      for (var i = 0; i < 7; i++) o += R(-4 + i * 0.5, -48 - i * 4.4, 8 - i, 2.8);
      o += P("M-1.4 -79L0 -88L1.4 -79Z", G) + flags(0, -82, -48, -10, 11) + flags(0, -82, 48, -10, 11);
      return { h: 88, svg: o };
    },
    monastery: function () {
      var o = peaks(0.75).replace("<g ", '<g opacity=".55" ') + P("M-44 0L-40 -38H40L44 0Z") + P("M-48 -38L-38 -45H38L48 -38Z") + P("M-16 -45L-14 -60H14L16 -45Z") + P("M-20 -60L-12 -68H12L20 -60Z") + P("M-2 -68L0 -77L2 -68Z", G);
      for (var x = -32; x <= 30; x += 8) o += R(x, -28, 3, 4, W);
      o += flags(0, -74, -56, -8, 12) + flags(0, -74, 56, -8, 12);
      return { h: 77, svg: o };
    },
    peaks: function () { return { h: 84, svg: peaks() + pine(-40, 16) + pine(-33, 22) + pine(36, 18) + pine(44, 13) }; },
    lake: function () {
      return { h: 76, svg: peaks(0.9) + P("M-40 -2Q-24 4 22 3Q34 2 42 -8Q32 -2 -30 -2Q-38 -3 -44 -9Z") + R(-14, -11, 24, 8) + P("M-17 -11Q-2 -18 13 -11Z") + R(-12, -8, 4, 3, W) + '<path class="ln" d="M24 -2L32 -16"/>' };
    },
    tea: function () {
      var o = P("M-56 0C-42 -38 -12 -54 8 -52C30 -50 46 -30 56 0Z");
      ["M-46 -10C-22 -26 22 -26 48 -10", "M-40 -20C-18 -34 20 -34 42 -20", "M-31 -30C-12 -42 16 -42 34 -30", "M-20 -40C-6 -48 12 -48 24 -40"].forEach(function (d) { o += '<path class="row" d="' + d + '"/>'; });
      o += tree(16, 7, 52) + R(-34, -16, 12, 8) + P("M-36 -16L-28 -22L-20 -16Z") + R(-30, -13, 3, 3, W);
      return { h: 66, svg: o };
    },
    hut: function () {
      var o = "";
      [[-22, 1], [10, 0.8], [34, 0.62]].forEach(function (a) {
        var x = a[0], k = a[1];
        o += R(x - 14 * k, -16 * k, 28 * k, 16 * k) + P("M" + (x - 18 * k) + " " + -16 * k + "L" + x + " " + -36 * k + "L" + (x + 18 * k) + " " + -16 * k + "Z") + R(x - 3 * k, -10 * k, 6 * k, 10 * k, W);
      });
      return { h: 36, svg: o + R(-56, -1.5, 112, 1.5, S) };
    },
    ghat: function () {
      var o = P("M-56 0V-8H-44V-14H-32V-20H-20V-26H56V0Z"), umb = [-46, -26, -8];
      umb.forEach(function (x, i) { var y = [-8, -20, -26][i]; o += R(x - 0.4, y - 14, 0.8, 14) + P("M" + (x - 8) + " " + (y - 13) + "Q" + x + " " + (y - 22) + " " + (x + 8) + " " + (y - 13) + "Z"); });
      o += P("M8 -26V-40C8 -54 16 -64 20 -70C24 -64 32 -54 32 -40V-26Z") + P("M19 -70L20 -78L21 -70Z", G) + P("M34 -26V-36C34 -44 39 -49 42 -52C45 -49 50 -44 50 -36V-26Z");
      for (var x = -52; x <= 50; x += 9) o += '<circle class="w" cx="' + x + '" cy="2.5" r="1.3"/>';
      return { h: 78, svg: o };
    },
    houseboat: function () {
      return { h: 58, svg: palm(40, 54, -10) + P("M-52 -6Q-42 3 0 3Q40 3 52 -12L46 -7Q0 -2 -46 -7Z") + P("M-32 -6V-14Q-32 -27 -16 -27H18Q32 -27 32 -14V-6Z") + R(-24, -16, 5, 5, W) + R(-14, -16, 5, 5, W) + R(-4, -16, 5, 5, W) + R(6, -16, 5, 5, W) };
    },
    net: function () {
      var o = palm(-44, 50, 8) + R(-34, -6, 30, 6) + R(-30, -6, 2, 6) + R(-10, -6, 2, 6) +
        '<path class="ln2" d="M-28 -6L34 -70M-28 -6L50 -44M-22 -22L34 -70M-22 -22L50 -44"/>' +
        '<path class="ln" d="M34 -70Q36 -40 30 -30M50 -44Q46 -30 40 -24M30 -30Q36 -22 40 -24M34 -70L50 -44M38 -62Q40 -40 34 -28M43 -55Q43 -36 37 -26"/>' +
        '<circle class="l" cx="-26" cy="-14" r="2.4"/><circle class="l" cx="-21" cy="-12" r="2"/>';
      return { h: 70, svg: o };
    },
    forest: function () {
      var o = tree(-38, 11, 22) + tree(-16, 14, 30) + tree(14, 12, 24) + tree(38, 10, 18);
      o += P("M10 0V-10C8 -22 16 -28 28 -28C38 -28 42 -26 46 -22C52 -24 56 -18 56 -10C56 -5 58 -1 60 1L57 2C54 -1 52 -5 51 -8L49 -8V0H44V-9H28V0H23V-9H18V0Z");
      o += P("M52 -10Q56 -8 58 -12", S).replace('class="s"', 'class="s" fill="none" stroke-width="1.2"');
      return { h: 54, svg: o };
    },
    tiger: function () {
      var o = tree(-48, 10, 22) + tree(50, 9, 18) + R(-56, -1.5, 112, 1.5);
      o += P("M-22 -20C-20 -26 -8 -27 4 -26C12 -25 18 -27 22 -27L25 -30L27 -33L29 -29C33 -29 37 -26 37 -22L38 -19C36 -16 32 -16 30 -16L27 -14L26 -8L27 0H24L22 -9L19 -12L18 -4L19 0H16L14 -8L13 -12H-8L-11 -6L-10 0H-13L-15 -8L-17 -11L-19 -3L-18 0H-21L-22 -9C-23 -13 -23 -17 -22 -20Z");
      o += '<path class="tr" style="stroke-width:2.2" d="M-21 -19C-29 -18 -33 -10 -31 -3C-30 0 -27 0 -27 -2"/>' + '<path class="stp" d="M-6 -26L-4 -19M1 -26L3 -18M8 -26L9 -19M15 -26L15 -20M-13 -24L-12 -17"/>';
      return { h: 40, svg: o };
    },
    elephant: function () {
      var o = '<ellipse class="l" cx="-4" cy="-26" rx="26" ry="15"/>' + R(-25, -18, 8, 18) + R(-14, -16, 7, 16) + R(4, -18, 8, 18) + R(12, -16, 7, 16);
      o += '<circle class="l" cx="24" cy="-32" r="11"/><circle class="l" cx="22" cy="-38" r="7"/>' + '<path class="tr" style="stroke-width:5" d="M32 -30C38 -22 36 -12 38 -5C39 0 42 0 43 -3"/>';
      o += '<path class="l ear" d="M13 -38C6 -36 6 -21 13 -17C18 -15 22 -21 20 -30Z"/>' + '<path fill="none" stroke="' + T.snow + '" stroke-width="1.6" stroke-linecap="round" d="M30 -24Q35 -20 40 -22"/>' + '<path class="tr" style="stroke-width:1.2" d="M-29 -30Q-34 -22 -32 -13"/>';
      return { h: 43, svg: tree(-48, 9, 16) + tree(50, 8, 12) + R(-56, -1.5, 112, 1.5) + o };
    },
    rhino: function () {
      var o = '<ellipse class="l" cx="-6" cy="-20" rx="26" ry="13"/><circle class="l" cx="8" cy="-24" r="12"/>' + R(-27, -14, 8, 14) + R(-17, -12, 7, 12) + R(3, -14, 8, 14) + R(12, -12, 7, 12);
      o += P("M14 -29C22 -31 30 -24 36 -16L40 -12C40 -8 36 -6 32 -8L22 -12C17 -14 13 -19 14 -24Z") + P("M34 -15L41 -28L38 -13Z") + P("M27 -19L30 -26L32 -18Z") + P("M17 -28L17 -36L21 -29Z");
      o += '<path class="stp" d="M-4 -32Q-7 -20 -3 -8M12 -35Q9 -24 11 -13M-20 -30Q-22 -22 -19 -12"/>' + '<path class="tr" style="stroke-width:1.2" d="M-31 -22Q-35 -16 -33 -10"/>';
      return { h: 37, svg: '<path class="ln" d="M-56 -1H56"/>' + o + '<path class="ln" d="M-50 -4q4 -6 8 0M46 -3q3 -5 6 0"/>' };
    },
    lion: function () {
      var o = '<ellipse class="l" cx="-5" cy="-25" rx="24" ry="9"/>' + R(-25, -21, 5, 21) + R(-17, -19, 5, 19) + R(9, -21, 5, 21) + R(16, -19, 5, 19);
      o += '<circle class="l" cx="13" cy="-27" r="9"/><ellipse class="l" cx="22" cy="-30" rx="10" ry="13"/><circle class="l" cx="25" cy="-36" r="9"/>' + P("M30 -40L39 -36L40 -30L33 -28Z") + '<circle class="l" cx="23" cy="-45" r="2.6"/>';
      o += '<path class="tr" style="stroke-width:1.6" d="M-28 -27Q-39 -23 -37 -10"/><circle class="l" cx="-37" cy="-9" r="2.6"/>';
      return { h: 46, svg: P("M-56 0C-40 -6 -10 -4 0 -2C20 -4 44 -6 56 0Z") + o };
    },
    snowleopard: function () {
      var rock = P("M-56 0C-52 -10 -36 -18 -14 -18C8 -20 30 -16 40 -10C48 -6 54 -2 56 0Z") + P("M-14 -18L-8 -22L0 -18Z", S) + P("M-44 -8L-36 -12L-30 -8Z", S);
      var cat = P("M-18 -12Q-14 -22 -2 -22H18Q24 -26 30 -24L34 -20Q36 -16 32 -14L28 -14L26 -8V0H23V-10H0L-4 -6V0H-7V-10Q-12 -12 -14 -12V0H-17V-12Z") + '<path class="tr" style="stroke-width:5" d="M-17 -16Q-34 -18 -36 -6Q-37 2 -28 1"/>';
      return { h: 58, svg: peaks(0.62).replace("<g ", '<g opacity=".5" ') + rock + '<g transform="translate(0 -17)">' + cat + "</g>" };
    },
    flamingo: function () {
      var o = '<path class="ln" d="M-56 -1H56"/>';
      [[-26, 1], [2, 0.86], [28, 0.95]].forEach(function (b) {
        var g = '<ellipse class="l" cx="0" cy="-30" rx="9" ry="5.5"/>' + '<path class="tr" style="stroke-width:2.2" d="M6 -32Q15 -40 8 -50Q3 -58 10 -61"/>' + '<circle class="l" cx="10.5" cy="-61" r="2.8"/>' + P("M12.5 -62L16 -58L13 -58.5Z") + '<path class="ln2" style="stroke-width:1.2" d="M0 -26V0M2 -26L5 -15L0 -13"/>';
        o += '<g transform="translate(' + b[0] + ' 0) scale(' + (b[1] * (b[0] > 0 ? -1 : 1)) + " " + b[1] + ')">' + g + "</g>";
      });
      return { h: 62, svg: o };
    },
    croc: function () {
      var o = tree(-42, 11, 18) + '<path class="ln2" style="stroke-width:1.4" d="M-48 0L-44 -10M-38 0L-40 -9M-36 0L-32 -10"/>' + tree(38, 12, 22) + '<path class="ln2" style="stroke-width:1.4" d="M32 0L36 -12M44 0L40 -12"/>';
      o += P("M-50 -1Q-38 -7 -18 -8H18Q32 -8 48 -5L52 -3Q36 -2 20 -3L18 0H14L12 -3H-8L-10 0H-14L-16 -3Q-34 -3 -50 -1Z");
      for (var x = -14; x <= 16; x += 5) o += P("M" + x + " -8L" + (x + 1.5) + " -10.5L" + (x + 3) + " -8Z");
      return { h: 34, svg: o };
    },
    hornbill: function () {
      var o = R(-46, -60, 6, 60) + '<circle class="l" cx="-43" cy="-66" r="14"/><circle class="l" cx="-30" cy="-60" r="10"/>' + '<path class="tr" style="stroke-width:3" d="M-42 -34Q0 -38 50 -30"/>';
      o += '<ellipse class="l" cx="4" cy="-44" rx="11" ry="7"/>' + P("M-6 -42L-22 -24L-14 -24L-2 -38Z") + '<circle class="l" cx="14" cy="-52" r="5"/>' + P("M17 -54Q31 -54 33 -45Q24 -49 17 -49Z", G) + P("M15 -56Q24 -60 28 -54Q22 -55 17 -54Z", G) + R(-12, -36, 2, 4, 'class="dk"');
      return { h: 70, svg: o };
    },
    wildass: function () {
      var a = P("M-26 0V-14C-28 -20 -22 -26 -12 -26H10L18 -36Q21 -40 25 -37L30 -30Q32 -26 28 -26L24 -24L18 -18V0H15V-14H-10L-12 0H-15L-16 -14Q-20 -14 -22 -12V0Z") + P("M19 -36L20 -42L22 -37Z") + '<path class="tr" style="stroke-width:1.4" d="M-26 -22Q-32 -16 -30 -8"/>';
      return { h: 42, svg: '<path class="ln" d="M-56 -1H56"/>' + '<g transform="translate(-24 0)">' + a + "</g>" + '<g transform="translate(40 0) scale(.72)">' + a + "</g>" };
    },
    leopard: function () {
      var o = P("M-40 0L-34 -30Q-20 -42 0 -44L44 -46L44 -42L2 -40Q-24 -36 -26 -20L-24 0Z") + '<circle class="l" cx="-36" cy="-48" r="14"/><circle class="l" cx="-22" cy="-54" r="11"/><circle class="l" cx="44" cy="-50" r="9"/>';
      o += P("M-4 -46Q6 -51 22 -49Q30 -54 35 -50L37 -46Q31 -44 26 -44Q10 -42 -4 -44Z") + '<path class="tr" style="stroke-width:2" d="M-4 -45Q-10 -36 -8 -24"/>';
      return { h: 64, svg: o };
    },
    fishingcat: function () {
      var o = P("M-56 0C-40 -4 -24 -6 -6 -6C4 -6 8 -3 10 0Z") + '<path class="ln" d="M10 1H56M16 5H48M24 9H40"/>';
      o += '<ellipse class="l" cx="-18" cy="-16" rx="18" ry="8.5"/>' + R(-31, -12, 4.5, 8) + R(-23, -11, 4.5, 7) + R(-12, -12, 4.5, 8);
      o += '<circle class="l" cx="2" cy="-22" r="7.5"/><circle class="l" cx="-1" cy="-29" r="2.4"/><circle class="l" cx="5.5" cy="-29" r="2.4"/>' + P("M7 -23L12 -19L7 -17Z");
      o += '<path class="tr" style="stroke-width:4" d="M-35 -17Q-42 -15 -43 -8"/><path class="tr" style="stroke-width:3.5" d="M-2 -14Q8 -12 13 -3"/>';
      o += '<path class="stp" style="stroke-width:2;stroke-dasharray:.1 4.5" d="M-30 -18H-8M-28 -13H-10"/>' + '<ellipse cx="14" cy="2" rx="7" ry="1.6" fill="none" stroke="' + T.snow + '" stroke-opacity=".5"/>';
      o += '<path class="tr" style="stroke-width:1.3" d="M-50 0Q-52 -18 -48 -30M-46 0Q-44 -16 -40 -24M-54 0Q-58 -14 -58 -22"/>';
      return { h: 32, svg: o };
    },
    dolphin: function () {
      var o = '<path class="ln" d="M-56 0H56M-40 6H40M-20 11H22"/>';
      o += P("M-34 0C-28 -24 6 -34 26 -20C30 -18 34 -17 46 -16L46 -14C36 -14 30 -13 26 -12C8 -22 -18 -16 -24 0Z") + P("M-6 -26Q-2 -31 2 -27Z") + P("M16 -18L22 -10L13 -14Z");
      o += P("M-44 2L-38 -4L-34 2L-30 -4L-24 2Z");
      [[-40, -12], [-46, -6], [34, -6], [40, -2], [30, -2]].forEach(function (d) { o += '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="1.3" fill="' + T.snow + '" opacity=".75"/>'; });
      o += '<ellipse cx="-29" cy="1" rx="10" ry="1.8" fill="none" stroke="' + T.snow + '" stroke-opacity=".5"/>';
      return { h: 34, svg: o };
    },
    redpanda: function () {
      var o = R(40, -76, 7, 76) + '<circle class="l" cx="44" cy="-82" r="14"/><circle class="l" cx="30" cy="-74" r="10"/>' + '<path class="tr" style="stroke-width:5" d="M-56 -34Q0 -40 44 -30"/>';
      o += '<ellipse class="l" cx="-2" cy="-44" rx="13" ry="8"/><circle class="l" cx="12" cy="-50" r="7"/>' + P("M7 -55L8 -61L12 -56Z") + P("M14 -56L17 -61L18 -55Z") + P("M17 -51L23 -48L17 -46Z");
      o += R(-11, -40, 3.5, 7) + R(5, -41, 3.5, 7);
      o += '<path class="tr" style="stroke-width:7" d="M-14 -42Q-22 -30 -20 -12"/><path class="stp" style="stroke-width:3" d="M-21 -35H-15M-23 -28H-17M-23 -21H-17"/>';
      o += '<path d="M10 -51h3M15 -51h2" stroke="' + T.snow + '" stroke-width="1" stroke-opacity=".7"/>';
      return { h: 92, svg: R(-56, -1.5, 112, 1.5) + pine(-44, 26) + pine(-34, 18) + o };
    },
    slothbear: function () {
      var o = '<circle class="l" cx="-40" cy="-6" r="14"/><circle class="l" cx="-26" cy="-4" r="9"/><circle class="l" cx="44" cy="-8" r="12"/>' + P("M-56 0H56V-1H-56Z");
      o += '<ellipse class="l" cx="-4" cy="-20" rx="22" ry="12"/>' + R(-22, -12, 6, 12) + R(-13, -11, 6, 11) + R(5, -12, 6, 12) + R(13, -11, 6, 11);
      o += P("M-24 -26L-20 -34L-16 -27L-12 -35L-8 -28L-4 -36L0 -28L4 -35L8 -27L12 -33L14 -24Z");
      o += '<circle class="l" cx="20" cy="-22" r="7"/>' + P("M24 -25L34 -19L32 -15L24 -16Z") + '<circle class="l" cx="16" cy="-29" r="2.6"/>';
      o += '<path d="M12 -18Q18 -14 22 -18" fill="none" stroke="' + T.snow + '" stroke-opacity=".6" stroke-width="1.4"/>';
      return { h: 36, svg: o };
    },
    tahr: function () {
      var o = P("M-56 0V-22C-46 -30 -30 -34 -14 -36C2 -38 14 -32 22 -24C34 -16 46 -8 56 0Z") + '<path class="ln" d="M-40 -18L-30 -10M-10 -26L0 -14M20 -16L28 -8"/>';
      var g = '<ellipse class="l" cx="0" cy="-14" rx="14" ry="7"/>' + R(-11, -9, 2.6, 10) + R(-5, -9, 2.6, 10) + R(5, -9, 2.6, 10) + R(10, -9, 2.6, 10);
      g += P("M11 -18L16 -26L22 -24L20 -20L14 -16Z") + '<path class="tr" style="stroke-width:2" d="M16 -26Q12 -32 8 -30"/>' + P("M-14 -16L-17 -12L-13 -13Z");
      return { h: 74, svg: o + '<g transform="translate(-6 -36)">' + g + "</g>" + '<g transform="translate(30 -20) scale(-.75 .75)">' + g + "</g>" };
    },
    turtle: function () {
      var o = '<path class="ln" d="M-56 -2Q-40 -6 -24 -2T8 -2T40 -2T56 -2M-56 4Q-36 1 -16 4T24 4T56 4"/>' + P("M-56 0H56V-1H-56Z");
      o += P("M-24 -10C-22 -26 14 -28 20 -12C20 -9 18 -8 14 -8H-20C-24 -8 -25 -9 -24 -10Z") + P("M18 -14C24 -18 30 -16 31 -12C31 -9 26 -9 20 -10Z");
      o += P("M10 -8L22 -2L16 -2L8 -6Z") + P("M-18 -8L-30 -2L-24 -2L-14 -6Z") + '<path class="stp" d="M-14 -22L-6 -12M0 -24L2 -12M12 -20L8 -11"/>';
      [[34, -2], [42, -3], [48, -2], [-36, -2]].forEach(function (d) { o += '<ellipse class="l" cx="' + d[0] + '" cy="' + d[1] + '" rx="2.4" ry="1.5"/>'; });
      return { h: 30, svg: o };
    },
    cave: function () {
      var o = P("M-56 0V-40C-40 -54 -10 -60 20 -56C40 -54 50 -46 56 -38V0Z");
      [-40, -20, 0, 20, 38].forEach(function (x) { o += P("M" + (x - 5) + " -6V-20A5 5 0 0 1 " + (x + 5) + " -20V-6Z", W).replace('class="w"', 'class="w" opacity=".55"'); });
      o += R(-56, -4, 112, 4);
      return { h: 58, svg: o };
    },
    rock: function () { return { h: 78, svg: P("M-34 0C-37 -20 -30 -66 -20 -72C-6 -79 16 -79 26 -71C34 -60 37 -24 34 0Z") + tree(-42, 9, 10) + tree(44, 10, 12) + tree(-20, 8, 6) }; },
    church: function () {
      var o = palm(-48, 46, 9) + P("M-26 0V-46H-18V-52H18V-46H26V0ZM-6 0V-14A6 6 0 0 1 6 -14V0Z").replace("<path", '<path fill-rule="evenodd"') + P("M-14 -52L0 -66L14 -52Z") + R(-0.6, -76, 1.2, 10) + R(-3.5, -73, 7, 1.2);
      o += R(-30, -58, 10, 58) + R(20, -58, 10, 58) + R(-5, -14, 10, 14, W).replace('class="w"', 'class="w" opacity=".7"') + R(-23, -50, 3, 5, W) + R(22, -50, 3, 5, W);
      return { h: 76, svg: o };
    },
    beach: function () {
      var o = "", n = 2 + Math.floor(rnd() * 2), hx = 0;
      for (var i = 0; i < n; i++) { var x = -40 + i * (80 / n) + rnd() * 14, hh = 40 + rnd() * 18; hx = Math.max(hx, hh); o += palm(x, hh, (rnd() - 0.5) * 30); }
      if (rnd() > 0.5) o += R(18, -12, 18, 12) + P("M15 -12L27 -22L39 -12Z") + R(25, -7, 4, 7, W);
      else o += P("M10 -3Q24 3 42 -3L39 -1Q24 2 12 -1Z") + '<path class="ln" d="M24 -3V-18L34 -5"/>';
      return { h: hx + 8, svg: o };
    },
    hawa: function () {
      var o = "", y = 0;
      for (var i = 0; i < 5; i++) {
        var w = 46 - i * 7.5, hh = i ? 13 : 16;
        o += R(-w, y - hh, w * 2, hh);
        for (var x = -w + 4; x < w - 3; x += 7) o += R(x, y - hh + 4, 3, 5, W).replace('class="w"', 'class="w" opacity="' + (0.35 + ((x * 7 + i * 13) % 10) / 16).toFixed(2) + '"');
        y -= hh;
      }
      for (var c = -12; c <= 12; c += 6) o += P("M" + (c - 3) + " " + y + "Q" + c + " " + (y - 8) + " " + (c + 3) + " " + y + "Z");
      o += R(-0.5, y - 12, 1, 6);
      return { h: -y + 12, svg: o };
    },
    hillfort: function () {
      var o = P("M-56 0C-46 -10 -40 -24 -30 -30L-22 -34L22 -36L34 -28C44 -22 50 -10 56 0Z"), d = "M-28 -34V-56", x;
      for (x = -28; x < 28; x += 5) d += "H" + (x + 2.5) + "V-59H" + (x + 5) + "V-56";
      o += P(d + "V-34Z") + R(-34, -66, 12, 32) + R(22, -64, 12, 30) + P("M-35 -66Q-28 -74 -21 -66Z") + P("M21 -64Q28 -72 35 -64Z");
      for (x = -18; x <= 14; x += 6) o += R(x, -50, 3, 5, W);
      return { h: 74, svg: o };
    },
    camelfort: function () {
      var o = P("M-56 0C-40 -14 -24 -22 0 -24C24 -22 42 -14 56 0Z"), x;
      o += R(-40, -40, 80, 18);
      for (x = -36; x <= 36; x += 12) o += P("M" + (x - 5) + " -40Q" + x + " -48 " + (x + 5) + " -40Z") + R(x - 5, -40, 10, 18);
      o += R(-14, -56, 28, 16) + P("M-10 -56Q-5 -64 0 -56Z") + P("M0 -56Q5 -64 10 -56Z") + R(-0.4, -70, 0.8, 8);
      for (x = -10; x <= 6; x += 6) o += R(x, -50, 3, 4, W);
      o += '<g transform="translate(34 2) scale(.9)">' + P("M-14 -18Q-10 -28 -4 -22Q0 -30 6 -22Q10 -20 12 -24L16 -32Q18 -34 21 -31L18 -27Q14 -16 10 -14L10 0H8L7 -12H-8L-9 0H-11L-12 -12Q-16 -14 -14 -18Z") + "</g>";
      return { h: 70, svg: o };
    },
    vimana: function () {
      var o = R(-32, -14, 64, 14) + R(-36, -4, 72, 4), y = -14, w = 26;
      for (var i = 0; i < 8; i++) { o += R(-w, y - 8, w * 2, 8) + R(-w - 1.5, y - 2, w * 2 + 3, 2); y -= 8; w -= 2.6; }
      o += R(-4, y - 4, 8, 4) + P("M-8 " + (y - 4) + "A8 8 0 0 1 8 " + (y - 4) + "Z") + P("M-1.4 " + (y - 12) + "L0 " + (y - 19) + "L1.4 " + (y - 12) + "Z", G);
      o += R(-3, -12, 6, 10, W);
      return { h: -y + 19, svg: o };
    },
    lighthouse: function () {
      var o = P("M-56 0C-50 -10 -42 -18 -30 -20L10 -22C24 -20 34 -12 40 0Z") + P("M-12 -20L-8 -68H8L12 -20Z") + R(-11, -72, 22, 4) + R(-6, -82, 12, 10, W) + P("M-8 -82Q0 -92 8 -82Z");
      o += '<path fill="' + T.acc + '" opacity=".16" d="M6 -78L58 -96L58 -62Z"/>' + R(-1.6, -50, 3.2, 5, W) + palm(46, 34, -6);
      return { h: 92, svg: o };
    },
    jail: function () {
      var o = R(-50, -26, 100, 26) + R(-8, -62, 16, 36) + P("M-10 -62Q0 -74 10 -62Z") + R(-0.4, -80, 0.8, 8);
      for (var r = 0; r < 3; r++) for (var x = -46; x <= 42; x += 6) if (Math.abs(x) > 10) o += R(x, -22 + r * 7, 2, 3, ((x + r * 5) % 4 === 0) ? W : 'class="dk"');
      return { h: 80, svg: palm(-54, 40, 6) + o };
    },
    arch: function () {
      return { h: 76, svg: P("M-52 0C-50 -22 -36 -36 -14 -38C10 -40 34 -34 46 -18C50 -10 50 -4 50 0H34C32 -12 20 -22 2 -22C-16 -22 -28 -12 -30 0Z") + '<g transform="translate(0 -37)">' + palm(-26, 24, 6) + palm(16, 20, -4) + "</g>" };
    },
    pagoda: function () {
      var o = "", y = 0, w = 30;
      for (var i = 0; i < 5; i++) {
        o += R(-w * 0.55, y - 9, w * 1.1, 9);
        y -= 9;
        o += P("M" + -w + " " + (y + 1) + "Q" + (-w * 0.7) + " " + (y + 3) + " " + (-w * 0.45) + " " + (y - 4) + "H" + (w * 0.45) + "Q" + (w * 0.7) + " " + (y + 3) + " " + w + " " + (y + 1) + "L" + (w * 0.5) + " " + (y + 1) + "H" + (-w * 0.5) + "Z");
        y -= 4; w -= 3.4;
      }
      o += R(-0.8, y - 16, 1.6, 16);
      for (var r = 0; r < 4; r++) o += R(-2.5, y - 4 - r * 3, 5, 1);
      o += R(-30, -5, 4, 5, W) + tree(44, 9, 10) + tree(-46, 8, 8);
      return { h: -y + 16, svg: o };
    },
    fuji: function () {
      return { h: 74, svg: P("M-62 0L-14 -70Q0 -75 14 -70L62 0Z") + P("M-14 -70Q0 -75 14 -70L23 -57L14 -60L8 -53L2 -60L-6 -53L-12 -60L-23 -57Z", S) +
        R(16, -30, 2.4, 30, Tq) + R(36, -30, 2.4, 30, Tq) + P("M10 -33Q27 -35 44 -33L45 -36Q27 -38 9 -36Z", Tq) + R(13, -28, 28, 2, Tq) };
    },
    gate: function () {
      var l = "M-40 0V-16H-37V-26H-34V-36H-31V-46H-28V-56H-25V-64H-6V0Z";
      return { h: 64, svg: P(l) + '<g transform="scale(-1 1)">' + P(l) + "</g>" + R(-6, -2, 12, 2) + palm(50, 40, -6) + palm(-52, 36, 6) };
    },
    tower: function () {
      var o = P("M-24 0L-6 -58L-3 -90L0 -104L3 -90L6 -58L24 0L15 0L3 -52H-3L-15 0Z").replace("<path", '<path fill-rule="evenodd"') + R(-10, -42, 20, 4) + R(-6, -70, 12, 3);
      [[-48, 30], [-38, 44], [32, 36], [42, 26]].forEach(function (b) { o += R(b[0] - 5, -b[1], 10, b[1]) + R(b[0] - 2, -b[1] + 6, 2, 2, W); });
      return { h: 104, svg: o };
    },
    city: function () {
      var o = "", hs = [26, 40, 58, 34, 72, 46, 30, 52, 22];
      hs.forEach(function (h, i) {
        var x = -54 + i * 12;
        o += R(x, -h, 11, h);
        for (var j = 0; j < 3; j++) if (rnd() > 0.45) o += R(x + 2 + (j % 2) * 5, -h + 5 + j * 9, 2, 2.4, W);
      });
      o += R(-6.4, -84, 0.8, 12);
      return { h: 84, svg: o };
    }
  };

  function longest(a) { return a.reduce(function (m, x) { return Math.max(m, x.length); }, 0); }
  /* ---------- ridges ---------- */
  function ridge(w, base, amp, kind, sd, xs) {
    var pts = [], n = Math.ceil(w / 10) + 1, ph1 = sd * 7.1, ph2 = sd * 3.3;
    for (var i = 0; i <= n; i++) {
      var x = i * 10, t = x / w, gate = xs(t), y;
      if (kind === "jag") y = Math.abs(Math.sin(x / 90 + ph1)) * 0.65 + Math.abs(Math.sin(x / 37 + ph2)) * 0.25 + Math.abs(Math.sin(x / 13 + ph1)) * 0.1;
      else if (kind === "dune") y = (Math.sin(x / 120 + ph1) + 1) / 2 * 0.7 + (Math.sin(x / 47 + ph2) + 1) / 2 * 0.3;
      else y = (Math.sin(x / 140 + ph1) + 1) / 2 * 0.65 + (Math.sin(x / 61 + ph2) + 1) / 2 * 0.25 + (Math.sin(x / 23) + 1) / 2 * 0.1;
      pts.push(x.toFixed(1) + " " + (base - y * amp * gate).toFixed(1));
    }
    return "M0 " + (base + 2) + "L" + pts.join("L") + "L" + w + " " + (base + 2) + "Z";
  }

  /* ---------- build ---------- */
  var svg, lastW = 0, lastH = 0, rafId = 0, trav, mainPath, pathLen = 0, visible = true, t0 = 0;

  function render() {
    var w = H.clientWidth, h = H.clientHeight;
    if (!w || !h) return;
    if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 2 && svg) return;
    lastW = w; lastH = h;
    var band = bandMQ.matches;
    H.classList.toggle("tx-band", band); H.classList.toggle("tx-side", !band);
    w = H.clientWidth; h = H.clientHeight;
    var hr = H.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), padL = 20;
    var wl = wr.left - hr.left + padL, wrR = wr.right - hr.left - padL, textR = wl;
    H.querySelectorAll("h1, .route, .facts, .crumb").forEach(function (el) {
      var r = el.getBoundingClientRect(), right = r.left - hr.left;
      var rg = document.createRange(); rg.selectNodeContents(el);
      var rr = rg.getBoundingClientRect();
      textR = Math.max(textR, Math.min(r.right, rr.right) - hr.left, right);
    });
    var N = stops.length, x0, x1, baseY, kmax;
    var stag = band && (wrR - wl) / N < 84;
    if (band) { x0 = wl - 4; x1 = wrR + 4; baseY = h - (stag ? 80 : 66); kmax = 1.25; }
    else { x0 = Math.max(textR + 40, w * 0.48); x1 = Math.min(w - 30, wrR + 60); baseY = h - 86; kmax = 1.75; }
    var span = x1 - x0, sp = span / N;
    var k = Math.min(kmax, (sp * (band ? 0.95 : 1.08) * (H.getAttribute("data-types") ? 1.2 : 1)) / 100);
    if (band) k = Math.min(k, 150 / 104);
    var fs = band ? (sp < 70 ? 10.5 : 11.5) : 12.5;

    var defs = '<defs><linearGradient id="txSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.sky[0] + '"/><stop offset=".55" stop-color="' + T.sky[1] + '"/><stop offset="1" stop-color="' + T.sky[2] + '"/></linearGradient>' +
      '<radialGradient id="txGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="' + T.glow + '" stop-opacity=".55"/><stop offset=".4" stop-color="' + T.glow + '" stop-opacity=".16"/><stop offset="1" stop-color="' + T.glow + '" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="txLg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.rim + '"/><stop offset=".35" stop-color="' + T.land + '"/></linearGradient>' +
      '<linearGradient id="txLeft" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + T.sky[0] + '" stop-opacity=".82"/><stop offset=".55" stop-color="' + T.sky[0] + '" stop-opacity=".35"/><stop offset="1" stop-color="' + T.sky[0] + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="txTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + T.sky[0] + '" stop-opacity=".9"/><stop offset="1" stop-color="' + T.sky[0] + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="txWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + (T.water || T.land) + '"/><stop offset="1" stop-color="' + T.sky[0] + '"/></linearGradient>' +
      '<linearGradient id="txRefl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<mask id="txRM" maskUnits="userSpaceOnUse"><rect x="0" y="' + baseY + '" width="' + w + '" height="' + (h - baseY) + '" fill="url(#txRefl)"/></mask>' +
      '<filter id="txBl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>';

    var o = defs + '<rect width="' + w + '" height="' + h + '" fill="url(#txSky)"/>';
    // stars
    var st = "", nStars = T.moon ? 90 : 55;
    for (var i = 0; i < nStars; i++) {
      var sx = rnd() * w, sy = rnd() * baseY * 0.6, sr = 0.4 + rnd() * 1.1;
      st += '<circle cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="' + sr.toFixed(2) + '" fill="#fff" opacity="' + (0.25 + rnd() * 0.6).toFixed(2) + '"' + (rnd() > 0.6 ? ' class="tx-tw" style="animation-delay:' + (rnd() * 4).toFixed(2) + 's"' : "") + "/>";
    }
    o += '<g class="tx-stars">' + st + "</g>";
    // disc and glow
    var dcx, dcy, dr = band ? 22 : 34;
    if (T.moon) { dcx = x0 + span * 0.62; dcy = Math.max(64, baseY - (band ? 175 : 300)); }
    else { var gi = Math.max(0, Math.min(N - 2, Math.floor(N * 0.6) - (N > 3 ? 1 : 0))); dcx = x0 + sp * (gi + 1); dcy = baseY - (band ? 34 : 62); dr = band ? 26 : 38; }
    o += '<ellipse cx="' + dcx + '" cy="' + (dcy + 10) + '" rx="' + (band ? 260 : 440) + '" ry="' + (band ? 160 : 250) + '" fill="url(#txGlow)"/>';
    if (T.moon) o += '<mask id="txCr"><circle cx="' + dcx + '" cy="' + dcy + '" r="' + dr + '" fill="#fff"/><circle cx="' + (dcx + dr * 0.45) + '" cy="' + (dcy - dr * 0.2) + '" r="' + dr * 0.9 + '" fill="#000"/></mask>';
    o += '<circle cx="' + dcx + '" cy="' + dcy + '" r="' + dr + '" fill="' + T.disc + '" opacity=".95"' + (T.moon ? ' mask="url(#txCr)"' : "") + '/>';
    // ridges
    var gate = band ? function () { return 1; } : function (t) { var a = Math.min(1, Math.max(0, (t - 0.18) / 0.4)); return 0.18 + 0.82 * a * a * (3 - 2 * a); };
    var amp1 = band ? 120 : 210, amp2 = band ? 70 : 120;
    o += '<path d="' + ridge(w, baseY + 2, amp1 * (T.ridge === "jag" ? 1 : 0.6), T.ridge, 1, gate) + '" fill="' + T.far + '" opacity=".9"/>';
    if (T.ridge === "jag") o += '<path d="' + ridge(w, baseY + 2, amp1, "jag", 1, gate).replace(/^M[^L]+L/, "M0 " + baseY + "L") + '" fill="none" stroke="' + T.snow + '" stroke-opacity=".18" stroke-width="1"/>';
    o += '<path d="' + ridge(w, baseY + 2, amp2 * 0.6, T.ridge === "jag" ? "jag" : "soft", 2, gate) + '" fill="' + T.near + '"/>';
    // ground or water
    if (T.water) {
      o += '<rect x="0" y="' + baseY + '" width="' + w + '" height="' + (h - baseY) + '" fill="url(#txWater)"/>';
    } else {
      o += '<rect x="0" y="' + baseY + '" width="' + w + '" height="' + (h - baseY) + '" fill="' + T.land + '"/>';
    }
    o += '<rect x="0" y="' + (baseY - 0.5) + '" width="' + w + '" height="1" fill="' + T.glow + '" opacity=".35"/>';

    // landmarks
    var lm = "", tops = [];
    stops.forEach(function (s, i) {
      var cx = x0 + sp * (i + 0.5), d = SH[s.type] ? SH[s.type]() : SH.city();
      s.x = cx; s.top = baseY - d.h * k;
      var seen = stops.slice(0, i).filter(function (q) { return q.type === s.type; }).length, sx = seen % 2 ? -1 : 1, kk = k * (seen ? 0.86 + (seen % 3) * 0.07 : 1); kk = Math.min(kk, (band ? 100 : 150) / d.h);
      s.top = baseY - d.h * kk;
      lm += '<g class="tx-lm" transform="translate(' + cx.toFixed(1) + " " + baseY + ") scale(" + (kk * sx).toFixed(3) + " " + kk.toFixed(3) + ')">' + d.svg + "</g>";
      tops.push(s.top);
    });
    var lmStyle = '<style>.tx-svg .l{fill:url(#txLg)}.tx-svg .s{fill:' + T.snow + '}.tx-svg .g{fill:' + T.acc + '}.tx-svg .w{fill:#ffd58a}.tx-svg .tr{fill:none;stroke:' + T.land + ';stroke-width:2.6;stroke-linecap:round}.tx-svg .ln{fill:none;stroke:' + T.rim + ';stroke-width:.8}.tx-svg .ln2{fill:none;stroke:' + T.land + ';stroke-width:2.2;stroke-linecap:round}.tx-svg .row{fill:none;stroke:#6f9a63;stroke-width:1.6;stroke-opacity:.55;stroke-linecap:round;stroke-dasharray:1.2 2.6}.tx-svg .tor{fill:#e0583f}.tx-svg .dk{fill:#000;opacity:.35}.tx-svg .ear{stroke:' + T.rim + ';stroke-width:.9}.tx-svg .stp{fill:none;stroke:' + T.rim + ';stroke-width:1.4;stroke-linecap:round;opacity:.8}</style>';
    o += lmStyle + '<g id="txLm">' + lm + "</g>";
    if (T.water) {
      o += '<g mask="url(#txRM)"><g transform="translate(0 ' + 2 * baseY + ') scale(1 -1)" opacity=".5">' + lm + "</g></g>";
      var sh = "";
      for (i = 0; i < 26; i++) {
        var yy = baseY + 6 + rnd() * (h - baseY - 10), xx = x0 - 40 + rnd() * (span + 80), ww = 8 + rnd() * 26;
        sh += '<rect class="tx-sh" x="' + xx.toFixed(1) + '" y="' + yy.toFixed(1) + '" width="' + ww.toFixed(1) + '" height="1" fill="' + T.glow + '" opacity=".35" style="animation-delay:' + (rnd() * 4).toFixed(2) + 's"/>';
      }
      o += sh;
    }
    // legibility veil
    if (!band) o += '<rect width="' + Math.min(w, textR + 120) + '" height="' + h + '" fill="url(#txLeft)"/>';
    else o += '<rect width="' + w + '" height="' + Math.max(0, baseY - 150) + '" fill="url(#txTop)" opacity=".75"/>';

    // journey
    var pts = stops.map(function (s) { return [s.x, s.top - 14 * Math.max(k, 0.7)]; });
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], cyy = Math.min(a[1], b[1]) - (band ? 26 : 40);
      d += "Q" + ((a[0] + b[0]) / 2).toFixed(1) + " " + cyy.toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
    }
    var rd = "";
    if (ret >= 0) {
      var e = pts[pts.length - 1], r0 = pts[ret], topMin = Math.min.apply(null, pts.map(function (p) { return p[1]; }));
      rd = "M" + e[0].toFixed(1) + " " + e[1].toFixed(1) + "Q" + ((e[0] + r0[0]) / 2).toFixed(1) + " " + (topMin - (band ? 64 : 96)).toFixed(1) + " " + r0[0].toFixed(1) + " " + r0[1].toFixed(1);
    }
    o += '<g class="tx-path">';
    if (rd) o += '<path class="tx-ret" d="' + rd + '" fill="none" stroke="' + T.acc + '" stroke-opacity=".55" stroke-width="1.3" stroke-dasharray="2 6" stroke-linecap="round"/>';
    o += '<path d="' + d + '" fill="none" stroke="' + T.acc + '" stroke-opacity=".25" stroke-width="6" filter="url(#txBl)"/>';
    o += '<path id="txMain" class="tx-draw" d="' + d + '" fill="none" stroke="' + T.acc + '" stroke-width="1.8" stroke-dasharray="1 0" stroke-linecap="round"/>';
    o += "</g>";
    // stops + labels
    stops.forEach(function (s, i) {
      var p = pts[i], delay = reduce ? 0 : 0.35 + i * (2.2 / Math.max(1, N - 1));
      var lbl = '<g class="tx-stop" style="animation-delay:' + delay.toFixed(2) + 's">';
      lbl += '<line x1="' + p[0].toFixed(1) + '" y1="' + (p[1] + 5) + '" x2="' + p[0].toFixed(1) + '" y2="' + (s.top - 2).toFixed(1) + '" stroke="' + T.acc + '" stroke-opacity=".45" stroke-width="1" stroke-dasharray="1.5 2.5"/>';
      lbl += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (i === 0 ? 5.5 : 4.5) + '" fill="' + T.sky[0] + '" stroke="' + T.acc + '" stroke-width="1.8"/>';
      if (i === 0) lbl += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2" fill="' + T.acc + '"/>';
      // name, split onto two lines when it would crowd its neighbours
      var words = s.label.split(" "), lines = [s.label];
      if (s.label.length * fs * 0.58 > sp - 8 && words.length > 1) { var hlf = Math.ceil(words.length / 2); lines = [words.slice(0, hlf).join(" "), words.slice(hlf).join(" ")]; }
      var ly = baseY + (band ? 18 : 24) + (stag && i % 2 ? 30 : 0);
      if (stag) lines = [s.label];
      var lx = Math.max(6 + longest(lines) * fs * 0.31, Math.min(w - 6 - longest(lines) * fs * 0.31, p[0]));
      lines.forEach(function (ln, j) { lbl += '<text class="tx-name" x="' + lx.toFixed(1) + '" y="' + (ly + j * (fs + 2)) + '" font-size="' + fs + '">' + ln.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</text>"; });
      var sub = dSub[i] || (s.day ? "Day " + s.day : "");
      var ny = ly + lines.length * (fs + 2) + 1;
      if (sub) lbl += '<text class="tx-day" x="' + lx.toFixed(1) + '" y="' + ny + '" font-size="' + (fs - 1.5) + '">' + sub + "</text>";
      if (s.nights && !stag) {
        var mw = Math.min(s.nights, 5), mx0 = p[0] - (mw - 1) * 4.5;
        for (var m = 0; m < mw; m++) lbl += '<path transform="translate(' + (mx0 + m * 9).toFixed(1) + " " + (ny + (sub ? 8 : -2)) + ')" d="M1.6 -3.4A3.6 3.6 0 1 0 3.2 2.6A3 3 0 1 1 1.6 -3.4Z" fill="' + T.acc + '" opacity=".9"/>';
      }
      lbl += "</g>";
      o += lbl;
    });
    // traveller
    o += '<g id="txTrav" opacity="0"><circle r="9" fill="' + T.acc + '" opacity=".25" filter="url(#txBl)"/><circle r="3.2" fill="#fff"/></g>';

    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "tx-svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      H.insertBefore(svg, H.firstChild);
    }
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.innerHTML = o;
    mainPath = svg.querySelector("#txMain");
    trav = svg.querySelector("#txTrav");
    pathLen = mainPath.getTotalLength();
    if (!reduce && !svg.__drawn) {
      mainPath.style.strokeDasharray = pathLen + " " + pathLen;
      mainPath.style.strokeDashoffset = pathLen;
      mainPath.getBoundingClientRect();
      mainPath.style.transition = "stroke-dashoffset 2.6s cubic-bezier(.45,.05,.3,1) .3s";
      mainPath.style.strokeDashoffset = 0;
      svg.__drawn = true;
      t0 = performance.now() + 3000;
    } else {
      mainPath.style.strokeDasharray = "none";
      svg.querySelectorAll(".tx-stop").forEach(function (g) { g.style.animation = "none"; g.style.opacity = 1; });
    }
    if (!reduce) start();
  }

  function frame(now) {
    rafId = 0;
    if (!visible || !trav) return;
    var el = now - t0;
    if (el > 0 && pathLen) {
      var per = 2600 * Math.max(1, stops.length - 1), u = (el % (per + 1400)) / per;
      if (u <= 1) {
        var e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, pt = mainPath.getPointAtLength(e * pathLen);
        trav.setAttribute("transform", "translate(" + pt.x.toFixed(1) + " " + pt.y.toFixed(1) + ")");
        trav.setAttribute("opacity", Math.min(1, u * 12, (1 - u) * 12).toFixed(2));
      } else trav.setAttribute("opacity", 0);
    }
    rafId = requestAnimationFrame(frame);
  }
  function start() { if (!rafId) rafId = requestAnimationFrame(frame); }

  if (H.classList.contains("wh")) { window.LyTX = { shape: function (t) { return (SH[t] || SH.city)(); }, themes: TH, ridge: ridge }; return; }
  render();
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(render, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { render(); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && !reduce) start(); }).observe(H);
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; if (visible && !reduce) start(); });
  window.LyTX = { shape: function (t) { return (SH[t] || SH.city)(); }, themes: TH, ridge: ridge };
  window.__tx = { stops: stops, fam: fam, render: function () { lastW = 0; render(); } };
})();
