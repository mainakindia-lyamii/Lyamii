/* Lyamii festival illustrations.
   Every picture on festivals.html is drawn here as SVG, so it stays sharp on any screen and weighs almost nothing.
   FestArt.draw(festival) returns one animated illustration, built from a motif (diya, kite, chariot...),
   a palette and an optional variant. FestArt.hero() returns the large opening scene.
   Animation lives in css/festivals.css (classes a-*); it pauses off-screen and for reduced motion. */
(function () {
  "use strict";

  /* palettes: sky top, sky bottom, light accent, deep accent */
  var PAL = {
    marigold: ["#ffc46b", "#e8590c", "#fff3c4", "#7c2d12"],
    saffron: ["#ffb057", "#c2410c", "#ffe9a8", "#6b230d"],
    night: ["#140f3a", "#4c1d95", "#fde68a", "#f472b6"],
    dusk: ["#2e0b52", "#be185d", "#fcd34d", "#fb923c"],
    rose: ["#ffd1e6", "#db2777", "#fff1f2", "#831843"],
    holi: ["#fff6a8", "#f9a8d4", "#22d3ee", "#7c3aed"],
    jade: ["#bff5dc", "#047857", "#fef9c3", "#053b2d"],
    teal: ["#a7f3eb", "#0f766e", "#fef3c7", "#0b3b37"],
    sky: ["#d6efff", "#3b8fd9", "#fff7ed", "#0c3a63"],
    indigo: ["#1b1d5c", "#2846a8", "#fcd34d", "#93c5fd"],
    crimson: ["#ff9aa8", "#9f1239", "#fde68a", "#3f0516"],
    gold: ["#fff0b3", "#c26a0a", "#fffbeb", "#5c2a07"],
    lime: ["#effcc0", "#5b8f13", "#fef08a", "#2c4a0b"],
    tricolor: ["#ffd29e", "#eaf6ea", "#ff9933", "#138808"],
    sand: ["#ffe7c2", "#d98a2b", "#fffdf5", "#7a3a0c"],
    forest: ["#c9f7d4", "#1f7a3d", "#fef08a", "#0f3d20"],
    ocean: ["#c7f1ff", "#1d5fd1", "#fef3c7", "#0b2a6b"],
    snow: ["#eef6ff", "#8d93e8", "#ffffff", "#2b2a7a"],
    plum: ["#f5c6ff", "#86198f", "#fef9c3", "#3d0442"]
  };
  var BRIGHT = ["#f43f5e", "#f59e0b", "#facc15", "#22c55e", "#06b6d4", "#6366f1", "#d946ef", "#fb7185"];

  /* small helpers */
  var uid = 0;
  function rng(seed) {
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5; var t = h;
      t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  /* animation attributes: class, delay (s), duration (s), extra style */
  function A(cls, d, dur, extra) {
    var s = "";
    if (d != null) s += "animation-delay:" + f1(-Math.abs(d)) + "s;";
    if (dur) s += "animation-duration:" + f1(dur) + "s;";
    if (extra) s += extra;
    return ' class="' + cls + '"' + (s ? ' style="' + s + '"' : "");
  }
  function G(x, y, inner, extra) { return '<g transform="translate(' + f1(x) + " " + f1(y) + ')"' + (extra || "") + ">" + inner + "</g>"; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }

  /* shared pieces */
  function defs(u, p) {
    return "<defs>" +
      '<linearGradient id="g' + u + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient>' +
      '<radialGradient id="r' + u + '"><stop offset="0" stop-color="' + p[2] + '" stop-opacity=".95"/><stop offset=".45" stop-color="' + p[2] + '" stop-opacity=".35"/><stop offset="1" stop-color="' + p[2] + '" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="w' + u + '"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="f' + u + '" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".45" stop-color="#ffb020"/><stop offset="1" stop-color="#fff3a0"/></linearGradient>' +
      '<filter id="b' + u + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      "</defs>";
  }
  function sky(u) { return '<rect width="320" height="200" fill="url(#g' + u + ')"/>'; }
  function glow(u, x, y, r, warm, d) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + (warm ? "w" : "r") + u + ')"' + A("a-pulse", d || 0, 4) + "/>"; }
  function stars(r, n, col, maxY) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var x = f1(r() * 320), y = f1(r() * (maxY || 110)), z = f1(.5 + r() * 1.1);
      s += '<circle cx="' + x + '" cy="' + y + '" r="' + z + '" fill="' + (col || "#fff") + '"' + A("a-twinkle", r() * 4, 2 + r() * 3) + "/>";
    }
    return s;
  }
  function sparkle(x, y, s, col, d) {
    return G(x, y, '<path d="M0 -' + s + " L" + s * .25 + " -" + s * .25 + " L" + s + " 0 L" + s * .25 + " " + s * .25 + " L0 " + s + " L-" + s * .25 + " " + s * .25 + " L-" + s + " 0 L-" + s * .25 + " -" + s * .25 + 'Z" fill="' + col + '"' + A("a-twinkle", d, 2.6) + "/>");
  }
  function sparkles(r, n, col, box) {
    var s = "", b = box || [10, 10, 300, 150];
    for (var i = 0; i < n; i++) s += sparkle(f1(b[0] + r() * b[2]), f1(b[1] + r() * b[3]), f1(2 + r() * 3), col, r() * 3);
    return s;
  }
  function flame(x, y, s, u, d) {
    var p = function (k) { return "M0 0 C" + 7 * k + " -" + 6 * k + " " + 6 * k + " -" + 18 * k + " 0 -" + 30 * k + " C-" + 6 * k + " -" + 18 * k + " -" + 7 * k + " -" + 6 * k + ' 0 0Z'; };
    return G(x, y, '<path d="' + p(s) + '" fill="url(#f' + u + ')"' + A("a-flick ob", d, 0.9) + '/><path d="' + p(s * .5) + '" fill="#fffbe6" opacity=".9"' + A("a-flick ob", d + .3, 0.7) + "/>");
  }
  function rising(r, n, x, y, w, cols, h) {
    var s = "";
    for (var i = 0; i < n; i++) s += '<circle cx="' + f1(x + (r() - .5) * w) + '" cy="' + y + '" r="' + f1(.8 + r() * 1.6) + '" fill="' + pick(r, cols) + '"' + A("a-rise", r() * 4, 3 + r() * 2.5, "--h:" + (h || -70) + "px") + "/>";
    return s;
  }
  function falling(r, n, cols, shape) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var x = f1(r() * 320), c = pick(r, cols), el = shape === "petal" ?
        '<ellipse rx="3.2" ry="1.6" fill="' + c + '"/>' : shape === "snow" ? '<circle r="' + f1(1 + r() * 1.4) + '" fill="#fff"/>' : '<rect x="-1.6" y="-1" width="3.2" height="2" fill="' + c + '"/>';
      s += G(x, -10, "<g" + A("a-fall", r() * 9, 6 + r() * 5, "--dx:" + f1((r() - .5) * 60) + "px") + ">" + el + "</g>");
    }
    return s;
  }
  function birds(r, n, col) {
    var s = "";
    for (var i = 0; i < n; i++) {
      var y = f1(20 + r() * 50), k = f1(.6 + r() * .6);
      s += G(0, y, "<g" + A("a-drift", r() * 20, 18 + r() * 10) + '><path d="M0 0 q' + 4 * k + " -" + 4 * k + " " + 8 * k + " 0 q" + 4 * k + " -" + 4 * k + " " + 8 * k + ' 0" fill="none" stroke="' + col + '" stroke-width="1.3" stroke-linecap="round"' + A("a-flap", r(), .8) + "/></g>");
    }
    return s;
  }
  function hills(col, y, amp, op) {
    return '<path d="M0 ' + y + " C60 " + (y - amp) + " 110 " + (y + amp * .4) + " 170 " + (y - amp * .6) + " S280 " + (y - amp) + " 320 " + (y - amp * .2) + ' V200 H0Z" fill="' + col + '" opacity="' + (op || 1) + '"/>';
  }

  /* ---------------- motifs ---------------- */
  var M = {};

  M.diya = function (p, u, r) {
    var s = sky(u) + stars(r, 10, p[2], 70) + glow(u, 160, 125, 120, true);
    /* string of lights */
    var pts = [], bulbs = "";
    for (var x = 0; x <= 320; x += 8) pts.push(x + "," + f1(16 + 22 * Math.sin(Math.PI * (x % 160) / 160)));
    s += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + p[3] + '" stroke-width="1" opacity=".6"/>';
    for (x = 8; x < 320; x += 16) bulbs += '<circle cx="' + x + '" cy="' + f1(19 + 22 * Math.sin(Math.PI * (x % 160) / 160)) + '" r="2.6" fill="' + BRIGHT[(x / 16) % 8 | 0] + '"' + A("a-twinkle", r() * 3, 1.6 + r() * 1.5) + "/>";
    s += bulbs;
    /* rangoli ground */
    s += '<ellipse cx="160" cy="182" rx="190" ry="34" fill="' + p[3] + '" opacity=".55"/>';
    for (var i = 0; i < 18; i++) { var a = i / 18 * Math.PI * 2; s += '<circle cx="' + f1(160 + Math.cos(a) * 120) + '" cy="' + f1(182 + Math.sin(a) * 16) + '" r="2" fill="' + p[2] + '" opacity=".8"/>'; }
    [[86, 166, .78, .4], [160, 170, 1.12, 0], [234, 166, .78, .8]].forEach(function (d) {
      var x = d[0], y = d[1], k = d[2];
      s += '<circle cx="' + x + '" cy="' + (y - 30 * k) + '" r="' + 34 * k + '" fill="url(#w' + u + ')"' + A("a-pulse", d[3], 2.2) + "/>";
      s += G(x, y,
        '<path d="M' + -32 * k + " " + -8 * k + " Q0 " + 20 * k + " " + 32 * k + " " + -8 * k + " L" + 40 * k + " " + -14 * k + " Q" + 30 * k + " " + -2 * k + " " + 24 * k + " " + -4 * k + ' Z" fill="#a8461a"/>' +
        '<ellipse cx="0" cy="' + -8 * k + '" rx="' + 32 * k + '" ry="' + 6 * k + '" fill="#d9692b"/>' +
        '<ellipse cx="0" cy="' + -8 * k + '" rx="' + 24 * k + '" ry="' + 3.6 * k + '" fill="#7a2c0c"/>' +
        '<path d="M' + -22 * k + " " + 0 + " Q0 " + 9 * k + " " + 22 * k + ' 0" fill="none" stroke="' + p[2] + '" stroke-width="' + 1.6 * k + '" stroke-dasharray="' + 2 * k + " " + 3 * k + '"/>');
      s += flame(x + 14 * k, y - 11 * k, k * 1.05, u, d[3]);
      s += rising(r, 3, x + 14 * k, y - 40 * k, 14, [p[2], "#ffd166"], -60);
    });
    return s;
  };

  M.colors = function (p, u, r) {
    var s = sky(u), cols = ["#ec4899", "#facc15", "#22d3ee", "#8b5cf6", "#22c55e", "#f97316"];
    var spots = [[90, 80, 50], [170, 60, 56], [240, 100, 52], [130, 130, 46], [210, 150, 40], [60, 150, 38]];
    s += '<g filter="url(#b' + u + ')">';
    spots.forEach(function (c, i) { s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="' + cols[i] + '" opacity=".78"' + A("a-bloom", i * .7, 4.2) + "/>"; });
    s += "</g>";
    /* water-gun arcs */
    s += '<path d="M10 170 Q120 40 250 120" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 14"' + A("a-dash", 0, 1.6) + "/>";
    s += '<path d="M310 170 Q200 50 80 110" fill="none" stroke="#f472b6" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 14"' + A("a-dash", .8, 1.6) + "/>";
    for (var i = 0; i < 46; i++) {
      var a = r() * Math.PI * 2, d = 40 + r() * 120;
      s += G(160, 100, '<circle r="' + f1(1.2 + r() * 2.8) + '" fill="' + pick(r, cols) + '"' + A("a-fly", r() * 3, 2.4 + r() * 1.8, "--dx:" + f1(Math.cos(a) * d) + "px;--dy:" + f1(Math.sin(a) * d * .7) + "px") + "/>");
    }
    /* hands throwing colour */
    s += G(160, 200, '<path d="M-30 0 C-28 -24 -18 -34 -6 -36 C4 -37 10 -30 6 -22 L14 -40 C17 -46 25 -43 23 -36 L16 -14 C26 -22 34 -14 26 -6 L14 6Z" fill="' + p[3] + '" opacity=".9"' + A("a-bob", 0, 2.4) + "/>");
    return s + sparkles(r, 8, "#fff", [20, 20, 280, 120]);
  };

  M.kite = function (p, u, r, f) {
    var s = sky(u) + '<circle cx="262" cy="46" r="22" fill="' + p[2] + '"/>' + glow(u, 262, 46, 60);
    s += G(0, 40, "<g" + A("a-drift", 4, 40) + '><ellipse cx="0" cy="0" rx="26" ry="8" fill="#fff" opacity=".8"/><ellipse cx="14" cy="-6" rx="16" ry="8" fill="#fff" opacity=".8"/></g>');
    s += G(0, 90, "<g" + A("a-drift", 22, 50) + '><ellipse cx="0" cy="0" rx="22" ry="6" fill="#fff" opacity=".6"/><ellipse cx="10" cy="-4" rx="12" ry="6" fill="#fff" opacity=".6"/></g>');
    var sets = f.p === "tricolor" ? [["#ff9933", "#ffffff"], ["#138808", "#ffffff"], ["#ff9933", "#138808"]] :
      [[p[3], p[2]], ["#ef4444", "#fde047"], ["#16a34a", "#f97316"], ["#7c3aed", "#f472b6"]];
    [[92, 74, 1], [188, 52, .8], [244, 112, .62], [140, 120, .5]].forEach(function (k, i) {
      var c = sets[i % sets.length], x = k[0], y = k[1], z = k[2];
      s += '<path d="M' + x + " " + (y + 30 * z) + " Q" + (x - 50) + " " + (y + 110) + ' 20 212" fill="none" stroke="#fff" stroke-width=".8" opacity=".75"/>';
      s += G(x, y, "<g" + A("a-sway ob", i * .9, 3 + i * .4) + '><g transform="scale(' + z + ')">' +
        '<polygon points="0,-30 23,0 0,30" fill="' + c[1] + '"/><polygon points="0,-30 -23,0 0,30" fill="' + c[0] + '"/>' +
        '<path d="M0 -30 V30 M-23 0 H23" stroke="' + p[3] + '" stroke-width="1" opacity=".5"/>' +
        '<polygon points="0,30 -6,40 6,40" fill="' + c[0] + '"/>' +
        '<path d="M0 40 q8 10 0 20 q-8 10 0 20" fill="none" stroke="' + c[1] + '" stroke-width="1.6"' + A("a-sway ot", i, 1.6) + "/></g></g>");
    });
    return s + birds(r, 3, p[3]);
  };

  M.fire = function (p, u, r, f) {
    var v = f.v, s = sky(u) + stars(r, 14, "#fff", 80);
    if (v === "star") {
      s += '<path d="M0 200 L0 150 L70 110 L120 130 L190 70 L250 120 L320 100 V200Z" fill="' + p[3] + '"/>';
      s += glow(u, 190, 66, 60, true) + '<circle cx="190" cy="66" r="5" fill="#fffbe6"/>';
      s += G(190, 66, "<g" + A("a-spin", 0, 18) + ">" + [0, 45, 90, 135].map(function (a) { return '<rect x="-0.6" y="-26" width="1.2" height="52" fill="#fff3c4" transform="rotate(' + a + ')"/>'; }).join("") + "</g>");
      for (var i = 0; i < 9; i++) s += flame(30 + i * 34, 196 - (i % 2) * 6, .32, u, i * .3);
      return s + sparkle(250, 30, 5, "#fff", 1);
    }
    s += glow(u, 160, 150, 120, true);
    if (v === "effigy") {
      s += G(160, 160, "<g" + A("a-bob", 0, 5) + '><path d="M-16 0 L-12 -92 L12 -92 L16 0Z" fill="#6d28d9"/>' +
        '<path d="M-12 -70 H12 M-13 -50 H13 M-14 -30 H14 M-15 -10 H15" stroke="#fde047" stroke-width="2"/>' +
        '<rect x="-46" y="-86" width="92" height="7" rx="3" fill="#be185d"/>' +
        '<circle cx="0" cy="-104" r="14" fill="#f59e0b"/><circle cx="-22" cy="-100" r="9" fill="#f59e0b"/><circle cx="22" cy="-100" r="9" fill="#f59e0b"/>' +
        '<circle cx="-5" cy="-106" r="2" fill="#111"/><circle cx="5" cy="-106" r="2" fill="#111"/><path d="M-6 -99 Q0 -95 6 -99" stroke="#111" stroke-width="1.5" fill="none"/>' +
        '<path d="M-14 -116 L-8 -132 L-2 -118 L4 -134 L10 -118 L16 -130 L18 -114Z" fill="#fde047"/></g>');
    }
    if (v === "theyyam") {
      s += G(160, 92, "<g" + A("a-spin", 0, 40) + ">" + (function () {
        var o = "";
        for (var i = 0; i < 28; i++) o += '<path d="M0 -24 L5 -70 L-5 -70Z" fill="' + (i % 2 ? "#fde047" : "#dc2626") + '" transform="rotate(' + i * 360 / 28 + ')"/>';
        return o + '<circle r="66" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="3 5"/><circle r="40" fill="#b91c1c"/><circle r="32" fill="none" stroke="#fde047" stroke-width="3"/>';
      })() + "</g>");
      s += G(160, 96, '<ellipse rx="18" ry="24" fill="#f97316"/><path d="M-12 -4 Q-6 -10 -2 -4 M2 -4 Q6 -10 12 -4" stroke="#111" stroke-width="2.4" fill="none"/><path d="M-8 10 Q0 16 8 10" stroke="#7f1d1d" stroke-width="3" fill="none"/><circle cx="0" cy="-16" r="3" fill="#fde047"/>');
      s += flame(70, 190, 1.8, u, 0) + flame(250, 190, 1.8, u, .5);
      return s + rising(r, 12, 160, 180, 220, ["#fde047", "#fb923c"], -120);
    }
    if (v === "meji") s += '<path d="M120 172 L160 60 L200 172" fill="none" stroke="#a16207" stroke-width="4"/><path d="M132 172 L160 78 L188 172 M144 172 L160 96 L176 172" stroke="#ca8a04" stroke-width="3" fill="none"/>';
    s += '<ellipse cx="160" cy="182" rx="120" ry="14" fill="' + p[3] + '" opacity=".7"/>';
    s += '<rect x="118" y="168" width="84" height="9" rx="4" fill="#5b2a0e" transform="rotate(-14 160 172)"/><rect x="118" y="168" width="84" height="9" rx="4" fill="#7c3a12" transform="rotate(14 160 172)"/>';
    s += G(160, 174, '<path d="M0 0 C22 -14 20 -46 0 -86 C-20 -46 -22 -14 0 0Z" fill="#ef4444"' + A("a-flick ob", 0, 1.1) + "/>");
    s += flame(136, 174, 1.6, u, .4) + flame(184, 174, 1.8, u, .7) + flame(160, 174, 2.2, u, .2);
    return s + rising(r, 16, 160, 120, 90, ["#fde047", "#fb923c", "#fff"], -110);
  };

  M.mandala = function (p, u, r, f) {
    var v = f.v, s = sky(u), C;
    var sets = {
      pookalam: ["#fde047", "#f97316", "#ffffff", "#a21caf", "#dc2626"],
      kolam: ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#fde68a"],
      alpona: ["#ffffff", "#dc2626", "#ffffff", "#dc2626", "#ffffff"],
      rakhi: ["#fde047", "#f43f5e", "#ffffff", "#f59e0b", "#be185d"]
    };
    C = sets[v] || [p[3], "#f59e0b", p[2], BRIGHT[r() * 8 | 0], "#ffffff"];
    var line = v === "kolam";
    if (v === "alpona") s += '<rect width="320" height="200" fill="#9a3412" opacity=".5"/>';
    if (v === "rakhi") s += '<path d="M0 104 C80 92 240 116 320 100" stroke="#f43f5e" stroke-width="6" fill="none"/><path d="M0 104 C80 92 240 116 320 100" stroke="#fde047" stroke-width="2" stroke-dasharray="4 4" fill="none"/>';
    s += glow(u, 160, 100, 110);
    function ring(n, r0, r1, w, col, dir, dur) {
      var o = "";
      for (var i = 0; i < n; i++) o += '<path d="M0 ' + -r0 + " C" + w + " " + -(r0 + r1) / 2 + " " + w * .6 + " " + -r1 + " 0 " + -r1 + " C" + -w * .6 + " " + -r1 + " " + -w + " " + -(r0 + r1) / 2 + " 0 " + -r0 + 'Z" ' + (line ? 'fill="none" stroke="' + col + '" stroke-width="1.6"' : 'fill="' + col + '"') + ' transform="rotate(' + f1(i * 360 / n) + ')"/>';
      return "<g" + A(dir ? "a-spin" : "a-spinr", 0, dur) + ">" + o + "</g>";
    }
    var big = v === "rakhi" ? .55 : 1;
    var inner = ring(24, 70, 92, 7, C[4], 0, 90) + ring(16, 50, 78, 11, C[3], 1, 70) + ring(12, 30, 58, 13, C[1], 0, 50) + ring(8, 10, 34, 13, C[0], 1, 30);
    var dots = "";
    for (var i = 0; i < 32; i++) { var a = i / 32 * Math.PI * 2; dots += '<circle cx="' + f1(Math.cos(a) * 98) + '" cy="' + f1(Math.sin(a) * 98) + '" r="2.4" fill="' + C[2] + '"/>'; }
    s += G(160, 100, '<g transform="scale(' + big + ')">' + "<g" + A("a-spin", 0, 120) + ">" + dots + "</g>" + inner +
      '<circle r="10" fill="' + C[2] + '"/><circle r="5" fill="' + C[1] + '"/></g>');
    /* marigolds */
    [[30, 30], [290, 36], [24, 172], [296, 168], [70, 186], [250, 190]].forEach(function (m, i) {
      s += G(m[0], m[1], "<g" + A("a-spin", i, 14) + ">" + [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return '<ellipse cx="0" cy="-5" rx="3" ry="5" fill="' + (i % 2 ? "#f97316" : "#facc15") + '" transform="rotate(' + k * 45 + ')"/>'; }).join("") + '<circle r="3" fill="#b45309"/></g>');
    });
    return s;
  };

  M.night = function (p, u, r, f) {
    var v = f.v, s = sky(u) + stars(r, 26, "#fff", 120);
    if (v === "moon") s += glow(u, 236, 56, 64) + '<circle cx="236" cy="56" r="24" fill="#fff8dc"/><circle cx="228" cy="50" r="4" fill="#f1e3b5"/><circle cx="244" cy="62" r="3" fill="#f1e3b5"/>';
    else s += glow(u, 238, 50, 56) + '<mask id="m' + u + '"><rect width="320" height="200" fill="#fff"/><circle cx="248" cy="44" r="19" fill="#000"/></mask><circle cx="238" cy="50" r="20" fill="#fff3c4" mask="url(#m' + u + ')"/>' + sparkle(262, 30, 4, "#fff", 0);
    var sil = "#0a0a24", win = "#ffc85a";
    if (p === PAL.gold || p === PAL.sand) sil = "#4a2508";
    if (v === "dome") {
      s += '<path d="M60 200 V150 H100 V200Z M220 200 V150 H260 V200Z" fill="' + sil + '"/>';
      s += '<path d="M112 200 V128 H208 V200Z" fill="' + sil + '"/>';
      s += '<path d="M160 64 C172 80 196 90 196 112 C196 122 186 128 160 128 C134 128 124 122 124 112 C124 90 148 80 160 64Z" fill="' + sil + '"/><path d="M160 64 V50" stroke="' + sil + '" stroke-width="2.4"/>';
      s += '<path d="M156 48 a5 5 0 1 0 8 0 a4 4 0 1 1 -8 0" fill="' + p[2] + '"/>';
      [[96, 70], [224, 70]].forEach(function (m) { s += '<rect x="' + (m[0] - 5) + '" y="' + m[1] + '" width="10" height="130" fill="' + sil + '"/><path d="M' + (m[0] - 7) + " " + m[1] + " Q" + m[0] + " " + (m[1] - 18) + " " + (m[0] + 7) + " " + m[1] + 'Z" fill="' + sil + '"/><rect x="' + (m[0] - 8) + '" y="' + (m[1] + 30) + '" width="16" height="3" fill="' + sil + '"/>'; });
      [132, 150, 170, 188].forEach(function (x, i) { s += '<path d="M' + (x - 4) + " 160 V150 Q" + x + " 144 " + (x + 4) + ' 150 V160Z" fill="' + win + '"' + A("a-twinkle", i, 3) + "/>"; });
    } else if (v === "spire") {
      s += '<path d="M90 200 V150 Q100 128 110 150 V200Z M210 200 V150 Q220 128 230 150 V200Z" fill="' + sil + '"/>';
      s += '<path d="M128 200 V128 C130 100 146 70 160 56 C174 70 190 100 192 128 V200Z" fill="' + sil + '"/>';
      s += '<ellipse cx="160" cy="54" rx="10" ry="4" fill="' + sil + '"/><path d="M160 50 V34" stroke="' + sil + '" stroke-width="2"/>';
      s += G(160, 34, '<path d="M0 0 L16 4 L0 9Z" fill="#f97316"' + A("a-flutter ol", 0, 1.2) + "/>");
      for (var i = 0; i < 5; i++) s += '<path d="M' + (132 + i * 1.5) + " " + (130 - i * 14) + " H" + (188 - i * 1.5) + '" stroke="' + p[2] + '" stroke-width=".6" opacity=".35"/>';
      s += '<path d="M152 200 V176 Q160 166 168 176 V200Z" fill="' + win + '"' + A("a-twinkle", 0, 3) + "/>";
      for (i = 0; i < 12; i++) s += flame(62 + i * 18 + (i > 5 ? 36 : 0), 198, .28, u, i * .2);
    } else {
      s += hills(sil, 170, 26, 1);
      [[60, 168], [110, 172], [210, 172], [262, 166]].forEach(function (h, i) { s += '<path d="M' + (h[0] - 12) + " 200 V" + h[1] + " L" + h[0] + " " + (h[1] - 12) + " L" + (h[0] + 12) + " " + h[1] + ' V200Z" fill="' + sil + '"/><rect x="' + (h[0] - 3) + '" y="' + (h[1] + 4) + '" width="6" height="6" fill="' + win + '"' + A("a-twinkle", i, 3) + "/>"; });
    }
    /* hanging lanterns */
    [[40, 54, 0], [286, 70, 1.1]].forEach(function (l) {
      s += G(l[0], 0, "<g" + A("a-swing ot", l[2], 3.4) + '><line x1="0" y1="0" x2="0" y2="' + l[1] + '" stroke="' + p[2] + '" stroke-width=".8"/>' +
        '<circle cx="0" cy="' + (l[1] + 10) + '" r="16" fill="url(#w' + u + ')"/>' +
        '<path d="M-7 ' + l[1] + " H7 L10 " + (l[1] + 6) + " L8 " + (l[1] + 18) + " H-8 L-10 " + (l[1] + 6) + 'Z" fill="' + p[2] + '" opacity=".95"/>' +
        '<path d="M-4 ' + (l[1] + 4) + " V" + (l[1] + 15) + " M0 " + (l[1] + 3) + " V" + (l[1] + 16) + " M4 " + (l[1] + 4) + " V" + (l[1] + 15) + '" stroke="' + p[3] + '" stroke-width=".8"/></g>');
    });
    return s;
  };

  M.star = function (p, u, r) {
    var s = sky(u) + stars(r, 24, "#fff", 140) + glow(u, 160, 46, 70);
    function star(R, ri) { var o = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? ri : R; o.push(f1(Math.cos(a) * k) + "," + f1(Math.sin(a) * k)); } return o.join(" "); }
    s += G(160, 46, "<g" + A("a-spin", 0, 30) + ">" + [0, 30, 60, 90, 120, 150].map(function (a) { return '<rect x="-.6" y="-38" width="1.2" height="76" fill="#fff8d6" opacity=".6" transform="rotate(' + a + ')"/>'; }).join("") + "</g><g" + A("a-pulse", 0, 2.4) + '><polygon points="' + star(18, 7) + '" fill="#fde68a"/></g>');
    s += '<path d="M0 200 V176 C60 164 120 182 170 172 S280 162 320 172 V200Z" fill="#f8fafc"/>';
    /* tree */
    s += G(160, 0, '<polygon points="0,78 -26,118 26,118" fill="#15803d"/><polygon points="0,98 -36,146 36,146" fill="#166534"/><polygon points="0,122 -46,176 46,176" fill="#14532d"/><rect x="-6" y="176" width="12" height="12" fill="#713f12"/>');
    [[152, 108], [170, 112], [142, 134], [176, 140], [158, 128], [130, 164], [190, 166], [160, 156], [148, 170], [174, 160]].forEach(function (b, i) {
      s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="2.8" fill="' + BRIGHT[i % 8] + '"' + A("a-twinkle", i * .3, 1.8) + "/>";
    });
    /* hanging paper stars */
    [[48, 70, 0, "#f43f5e"], [272, 58, 1, "#facc15"], [100, 40, 2, "#22d3ee"]].forEach(function (l) {
      s += G(l[0], 0, "<g" + A("a-swing ot", l[2], 3) + '><line x1="0" y1="0" x2="0" y2="' + l[1] + '" stroke="#fff" stroke-width=".7" opacity=".7"/>' +
        G(0, l[1] + 14, '<circle r="22" fill="url(#r' + u + ')"/><polygon points="' + star(14, 6) + '" fill="' + l[3] + '"/><path d="M-6 12 L-8 30 M0 13 L0 32 M6 12 L8 30" stroke="' + l[3] + '" stroke-width="1.4"/>') + "</g>");
    });
    return s + falling(r, 22, ["#fff"], "snow");
  };

  M.church = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 80, 120);
    s += hills(p[1], 176, 10, .5);
    /* palms */
    [[34, 1], [290, -1]].forEach(function (pm, i) {
      s += G(pm[0], 200, '<path d="M0 0 C' + 4 * pm[1] + ' -40 ' + -2 * pm[1] + ' -80 ' + 8 * pm[1] + ' -110" stroke="#3f2a14" stroke-width="5" fill="none"/>' +
        G(8 * pm[1], -110, "<g" + A("a-sway", i, 4) + ">" + [-60, -20, 20, 60, 110, 150, 200].map(function (a) { return '<path d="M0 0 Q20 -8 38 6" stroke="#14532d" stroke-width="4" fill="none" transform="rotate(' + a + ')"/>'; }).join("") + "</g>"));
    });
    var W = "#fffaf0", sh = "#e7dccb";
    s += '<rect x="96" y="70" width="28" height="110" fill="' + W + '"/><rect x="196" y="70" width="28" height="110" fill="' + W + '"/>';
    s += '<path d="M93 70 L110 50 L127 70Z M193 70 L210 50 L227 70Z" fill="' + sh + '"/>';
    s += '<path d="M110 50 V38 M106 42 H114 M210 50 V38 M206 42 H214" stroke="' + p[3] + '" stroke-width="2"/>';
    s += '<path d="M124 180 V86 Q160 52 196 86 V180Z" fill="' + W + '"/><path d="M160 54 V36 M154 42 H166" stroke="' + p[3] + '" stroke-width="2.4"/>';
    s += '<path d="M146 180 V146 Q160 128 174 146 V180Z" fill="#5b3a1d"/><circle cx="160" cy="116" r="8" fill="' + p[1] + '" opacity=".6"/>';
    s += '<path d="M102 90 V80 Q110 72 118 80 V90Z M202 90 V80 Q210 72 218 80 V90Z" fill="#334155"/>';
    s += '<path d="M148 92 Q160 74 172 92 Z" fill="#334155"/>';
    s += G(160, 80, "<g" + A("a-swing ot", 0, 1.8) + '><path d="M-6 6 Q-6 -2 0 -2 Q6 -2 6 6 L8 12 H-8Z" fill="#d4a017"/><circle cy="13" r="1.8" fill="#8a6200"/></g>');
    s += '<rect x="80" y="178" width="160" height="6" fill="' + sh + '"/>';
    for (var i = 0; i < 4; i++) s += '<rect x="' + (116 + i * 26) + '" y="186" width="3" height="10" fill="#fff"/>' + flame(117.5 + i * 26, 186, .28, u, i * .3);
    for (i = 0; i < 3; i++) s += G(0, 30 + i * 22, "<g" + A("a-drift", i * 6, 14 + i * 3) + '><path d="M0 0 Q5 -6 9 0 Q13 -6 18 0 Q9 4 0 0Z" fill="#fff"' + A("a-flap", i * .2, .7) + "/></g>");
    return s;
  };

  M.chariot = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 80, 120) + sparkles(r, 6, "#fff", [10, 10, 300, 60]);
    var c1 = p === PAL.forest ? "#b91c1c" : p[3], c2 = p === PAL.forest ? "#fde047" : "#facc15";
    s += '<rect y="176" width="320" height="24" fill="' + p[3] + '" opacity=".55"/>';
    s += '<g><path d="M-20 190 H340" stroke="#fff" stroke-width="2" stroke-dasharray="14 12" opacity=".6"' + A("a-road", 0, 1.2) + "/></g>";
    var body = '<clipPath id="c' + u + '"><path d="M104 118 C112 84 140 46 160 30 C180 46 208 84 216 118Z"/></clipPath><g clip-path="url(#c' + u + ')">';
    for (var i = 0; i < 9; i++) body += '<rect x="100" y="' + (30 + i * 10) + '" width="120" height="10" fill="' + (i % 2 ? c2 : c1) + '"/>';
    body += "</g>";
    body += '<path d="M160 30 V12" stroke="' + p[3] + '" stroke-width="2"/><circle cx="160" cy="28" r="5" fill="#facc15"/>';
    body += G(160, 12, '<path d="M0 0 C10 -3 18 4 28 1 L28 11 C18 14 10 7 0 10Z" fill="#dc2626"' + A("a-flutter ol", 0, 1.1) + "/>");
    body += '<rect x="98" y="118" width="124" height="10" fill="#7c2d12"/><rect x="104" y="128" width="112" height="22" fill="#a16207"/>';
    for (i = 0; i < 6; i++) body += '<rect x="' + (110 + i * 18) + '" y="132" width="10" height="14" fill="' + c2 + '" opacity=".8"/>';
    [118, 160, 202].forEach(function (x, k) {
      var sp = "";
      for (var j = 0; j < 8; j++) sp += '<line x1="0" y1="0" x2="0" y2="-17" stroke="#3b1d0a" stroke-width="2" transform="rotate(' + j * 45 + ')"/>';
      body += G(x, 160, '<circle r="19" fill="#7c2d12"/><circle r="15" fill="' + c2 + '"/><g' + A("a-spin", k, 6) + ">" + sp + '</g><circle r="4" fill="#3b1d0a"/>');
    });
    s += "<g" + A("a-bob", 0, 2) + ">" + body + "</g>";
    s += '<path d="M100 140 C60 150 30 164 -10 166" stroke="#a16207" stroke-width="3" fill="none"/>';
    for (i = 0; i < 9; i++) s += G(12 + i * 10, 166 - i * 1.8, "<g" + A("a-bob", i * .2, .9) + '><circle cy="-6" r="3" fill="#3b1d0a"/><rect x="-3" y="-3" width="6" height="9" rx="2" fill="' + BRIGHT[i % 8] + '"/></g>');
    for (i = 0; i < 16; i++) s += G(140 + i * 11, 196, "<g" + A("a-bob", i * .15, 1) + '><circle cy="-10" r="3.4" fill="#3b1d0a"/><path d="M-5 0 Q0 -10 5 0Z" fill="' + BRIGHT[(i + 3) % 8] + '"/></g>');
    return s;
  };

  M.snakeboat = function (p, u, r) {
    var s = sky(u) + glow(u, 250, 40, 70);
    for (var i = 0; i < 7; i++) {
      var x = 10 + i * 48;
      s += G(x, 118, '<path d="M0 0 C2 -16 -2 -30 4 -44" stroke="#14532d" stroke-width="3" fill="none"/>' + G(4, -44, "<g" + A("a-sway", i, 4) + ">" + [-40, 0, 40, 140, 180, 220].map(function (a) { return '<path d="M0 0 Q12 -4 22 4" stroke="#166534" stroke-width="3" fill="none" transform="rotate(' + a + ')"/>'; }).join("") + "</g>"));
    }
    s += '<rect y="116" width="320" height="84" fill="' + p[1] + '"/>';
    [[124, .5, 0], [150, .35, 1.2], [182, .4, .4]].forEach(function (w) {
      s += '<g><path d="M-40 ' + w[0] + " q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" + '" stroke="#fff" fill="none" opacity="' + w[1] + '"' + A("a-wave", w[2], 2.4) + "/></g>";
    });
    var boat = '<path d="M20 146 L268 146 Q288 144 296 110 L304 104 L300 124 Q292 154 268 158 L32 158 Q18 154 20 146Z" fill="#111827"/><path d="M24 150 H270" stroke="#facc15" stroke-width="1.4"/>';
    for (i = 0; i < 16; i++) {
      x = 40 + i * 14;
      boat += '<circle cx="' + x + '" cy="134" r="3.4" fill="#3b1d0a"/><rect x="' + (x - 3) + '" y="137" width="6" height="9" rx="1.5" fill="#fff"/>';
      boat += G(x, 142, '<line x1="0" y1="0" x2="-10" y2="22" stroke="#7c4a1e" stroke-width="2"' + A("a-row ot", i % 2 ? .4 : 0, 1) + "/>");
    }
    boat += G(286, 92, "<g" + A("a-spin", 0, 6) + '><path d="M-12 0 A12 6 0 0 1 12 0Z" fill="#facc15"/></g><line x1="0" y1="0" x2="0" y2="22" stroke="#7c4a1e" stroke-width="1.4"/>');
    s += "<g" + A("a-bob", 0, 1.6) + ">" + boat + "</g>";
    for (i = 0; i < 12; i++) s += G(34 + i * 20, 166, '<circle r="1.6" fill="#fff"' + A("a-fly", r() * 2, 1.2, "--dx:" + f1(-6 - r() * 8) + "px;--dy:" + f1(-6 - r() * 8) + "px") + "/>");
    return s + birds(r, 2, p[3]);
  };

  function elephant(x, y, k, p, d, dim) {
    var body = dim ? "#475569" : "#5b6472", shade = dim ? "#334155" : "#3f4652";
    var e = '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">';
    e += '<rect x="-32" y="18" width="16" height="40" rx="5" fill="' + shade + '"/><rect x="42" y="16" width="16" height="42" rx="5" fill="' + shade + '"/>';
    e += '<ellipse cx="22" cy="0" rx="62" ry="40" fill="' + body + '"/>';
    e += '<rect x="-14" y="22" width="17" height="38" rx="5" fill="' + body + '"/><rect x="60" y="20" width="17" height="40" rx="5" fill="' + body + '"/>';
    e += '<path d="M82 -6 C92 0 92 14 88 24" stroke="' + shade + '" stroke-width="3" fill="none"/>';
    e += '<circle cx="-40" cy="-12" r="31" fill="' + body + '"/>';
    e += '<path d="M-64 -6 C-80 14 -80 40 -72 58 C-70 64 -61 64 -63 56 C-68 40 -64 20 -48 8Z" fill="' + body + '"/>';
    e += '<path d="M-26 -34 C-2 -38 4 0 -16 14 C-26 10 -30 -10 -26 -34Z" fill="' + shade + '"/>';
    e += '<path d="M-58 8 C-64 16 -76 18 -84 12" stroke="#fffaf0" stroke-width="4.4" stroke-linecap="round" fill="none"/>';
    e += '<circle cx="-50" cy="-16" r="2.4" fill="#111"/>';
    /* caparison (nettipattam) */
    e += '<path d="M-60 -42 L-30 -40 L-36 6 L-48 30 L-60 6Z" fill="#d4a017"/>';
    for (var i = 0; i < 4; i++) e += '<circle cx="' + (-46 - i % 2 * 3) + '" cy="' + (-32 + i * 12) + '" r="2.6" fill="' + p[2] + '"/>';
    e += '<circle cx="-46" cy="-20" r="5" fill="#dc2626"/>';
    e += '<path d="M-10 -34 H54 V-8 H-10Z" fill="#b91c1c"/><path d="M-10 -8 H54" stroke="#facc15" stroke-width="3" stroke-dasharray="4 3"/>';
    for (i = 0; i < 5; i++) e += '<circle cx="' + (-2 + i * 13) + '" cy="-2" r="2.2" fill="#facc15"' + A("a-twinkle", i * .3 + d, 2) + "/>";
    e += '<rect x="4" y="-50" width="36" height="16" rx="3" fill="#facc15"/>';
    e += G(22, -50, '<line x1="0" y1="0" x2="0" y2="-38" stroke="#7c4a1e" stroke-width="2"/>' + G(0, -38, "<g" + A("a-twirl", d, 3) + '><path d="M-26 0 A26 16 0 0 1 26 0Z" fill="' + p[3] + '"/><path d="M-26 0 A26 16 0 0 1 26 0" fill="none" stroke="' + p[2] + '" stroke-width="2"/>' + [-20, -10, 0, 10, 20].map(function (xx) { return '<circle cx="' + xx + '" cy="3" r="2" fill="' + p[2] + '"/>'; }).join("") + "</g>"));
    return e + "</g>";
  }
  M.elephant = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 90, 130) + sparkles(r, 8, "#fff", [10, 10, 300, 70]);
    s += '<rect y="168" width="320" height="32" fill="' + p[3] + '" opacity=".5"/>';
    s += "<g" + A("a-bob", 1, 3.6) + ">" + elephant(236, 110, .62, p, 1, true) + "</g>";
    s += "<g" + A("a-bob", 0, 3.2) + ">" + elephant(140, 118, .86, p, 0) + "</g>";
    for (var i = 0; i < 4; i++) s += flame(40 + i * 80, 196, .3, u, i * .3);
    return s;
  };

  M.dance = function (p, u, r, f) {
    var s = sky(u) + glow(u, 160, 110, 120, true) + stars(r, 10, "#fff", 60);
    s += '<ellipse cx="160" cy="150" rx="130" ry="30" fill="' + p[3] + '" opacity=".45"/>';
    if (f.v === "bihu" || f.v === "drum") {
      s += G(160, 140, '<ellipse cx="0" cy="0" rx="18" ry="20" fill="#7c2d12"/><ellipse cx="-18" cy="0" rx="5" ry="20" fill="#fde68a"/><ellipse cx="18" cy="0" rx="5" ry="20" fill="#fde68a"/><path d="M-14 -8 L14 8 M-14 8 L14 -8" stroke="#dc2626" stroke-width="1.4"/>');
    } else {
      s += G(160, 140, '<circle r="18" fill="#b45309"/>' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<circle cx="' + f1(Math.cos(i) * 10) + '" cy="' + f1(Math.sin(i) * 8 + 2) + '" r="2" fill="#fff3a0"' + A("a-twinkle", i * .2, 1.4) + "/>"; }).join("") + '<rect x="-7" y="-24" width="14" height="7" fill="#92400e"/>') + flame(160, 116, .55, u, 0);
    }
    var ds = [];
    for (var i = 0; i < 7; i++) { var a = i / 7 * Math.PI * 2 + .3; ds.push([160 + Math.cos(a) * 112, 150 + Math.sin(a) * 26, Math.sin(a), i]); }
    ds.sort(function (a, b) { return a[2] - b[2]; });
    ds.forEach(function (d) {
      var k = .8 + d[2] * .15, c = BRIGHT[(d[3] * 3) % 8];
      if (f.v === "bihu") c = d[3] % 2 ? "#b91c1c" : "#d4a017";
      s += G(f1(d[0]), f1(d[1]), '<g transform="scale(' + f1(k) + ')"><g' + A("a-step", d[3] * .3, 1.4) + ">" +
        '<path d="M-14 0 L0 -26 L14 0Z" fill="' + c + '"' + A("a-flare ot", d[3] * .3, .7) + "/>" +
        '<rect x="-3.6" y="-40" width="7.2" height="16" rx="3" fill="' + BRIGHT[(d[3] * 3 + 4) % 8] + '"/>' +
        '<circle cy="-45" r="5" fill="#5b3a1d"/><circle cx="2" cy="-49" r="3" fill="#1f1308"/>' +
        G(-3, -36, '<line x1="0" y1="0" x2="-10" y2="-12" stroke="#5b3a1d" stroke-width="2.2" stroke-linecap="round"/><line x1="-10" y1="-12" x2="-14" y2="-26" stroke="#d4a017" stroke-width="2"' + A("a-swing ob", d[3] * .3, .7) + "/>") +
        G(3, -36, '<line x1="0" y1="0" x2="10" y2="-12" stroke="#5b3a1d" stroke-width="2.2" stroke-linecap="round"/><line x1="10" y1="-12" x2="14" y2="-26" stroke="#d4a017" stroke-width="2"' + A("a-swing ob", d[3] * .3 + .35, .7) + "/>") +
        "</g></g>");
    });
    return s + sparkles(r, 6, "#fff", [10, 10, 300, 70]);
  };

  M.drum = function (p, u, r) {
    var s = sky(u) + glow(u, 170, 100, 120);
    for (var i = 0; i < 3; i++) s += '<circle cx="110" cy="112" r="30" fill="none" stroke="' + p[2] + '" stroke-width="2"' + A("a-ring", i * .9, 2.7) + "/>";
    /* smoke from dhunuchi */
    s += G(60, 150, '<path d="M-10 0 H10 L6 12 H-6Z" fill="#7c2d12"/><path d="M-2 12 V24" stroke="#7c2d12" stroke-width="3"/>' + flame(0, 0, .4, u, 0) +
      [0, 1, 2].map(function (k) { return '<path d="M0 -8 C-10 -24 10 -36 0 -52 C-8 -64 6 -74 0 -86" stroke="#e5e7eb" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"' + A("a-smoke", k * 1.4, 4.2) + "/>"; }).join(""));
    /* the dhak */
    s += G(178, 118, '<g transform="rotate(-10)"><rect x="-52" y="-32" width="104" height="64" rx="14" fill="#7c2d12"/><path d="M-52 -14 H52 M-52 14 H52" stroke="#facc15" stroke-width="3"/><path d="M-40 -32 L-30 32 M-20 -32 L-10 32 M0 -32 L10 32 M20 -32 L30 32" stroke="#fde68a" stroke-width="1.2" opacity=".8"/>' +
      '<ellipse cx="-52" cy="0" rx="9" ry="32" fill="#f5e6c8"/><ellipse cx="52" cy="0" rx="9" ry="32" fill="#efdcb5"/>' +
      G(0, -32, "<g" + A("a-sway ob", 0, 2.6) + ">" + [-50, -30, -12, 6, 24, 44].map(function (a, k) { return '<path d="M0 0 C-6 -20 6 -40 0 -62" stroke="#fff" stroke-width="' + (6 - k % 2) + '" stroke-linecap="round" fill="none" transform="rotate(' + a + ')" opacity=".95"/>'; }).join("") + "</g>") + "</g>");
    s += G(240, 80, '<line x1="0" y1="0" x2="-20" y2="34" stroke="#3b1d0a" stroke-width="3" stroke-linecap="round"' + A("a-hit ot", 0, .5) + "/>");
    s += G(254, 96, '<line x1="0" y1="0" x2="-22" y2="30" stroke="#3b1d0a" stroke-width="3" stroke-linecap="round"' + A("a-hit ot", .25, .5) + "/>");
    /* kash grass */
    for (i = 0; i < 14; i++) {
      var x = 6 + i * 23;
      s += G(x, 200, "<g" + A("a-sway ob", i * .3, 3) + '><path d="M0 0 Q2 -24 -2 -46" stroke="#6b8e23" stroke-width="1.6" fill="none"/><ellipse cx="-2" cy="-52" rx="4" ry="9" fill="#fff" opacity=".9"/></g>');
    }
    return s + falling(r, 10, ["#fff"], "petal");
  };

  M.lotus = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 104, 110) + sparkles(r, 8, "#fff", [10, 10, 300, 80]);
    s += '<rect y="128" width="320" height="72" fill="' + p[3] + '" opacity=".55"/>';
    for (var i = 0; i < 3; i++) s += '<ellipse cx="160" cy="150" rx="40" ry="8" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"' + A("a-ring", i * 1.2, 3.6) + "/>";
    [[60, 162, 22], [254, 156, 18], [96, 184, 14], [226, 186, 16]].forEach(function (l) { s += '<path d="M' + l[0] + " " + l[1] + " m" + -l[2] + " 0 a" + l[2] + " " + l[2] * .4 + " 0 1 0 " + l[2] * 2 + ' 0 L' + l[0] + " " + l[1] + 'Z" fill="#15803d"/>'; });
    function petal(len, w, a, col) { return '<path d="M0 0 C' + w + " " + -len * .3 + " " + w * .8 + " " + -len * .8 + " 0 " + -len + " C" + -w * .8 + " " + -len * .8 + " " + -w + " " + -len * .3 + ' 0 0Z" fill="' + col + '" transform="rotate(' + a + ')"/>'; }
    var back = [-72, -36, 0, 36, 72].map(function (a) { return petal(50, 15, a, "#fbcfe8"); }).join("");
    var front = [-52, -18, 18, 52].map(function (a) { return petal(42, 14, a, "#f472b6"); }).join("");
    s += G(160, 146, "<g" + A("a-breathe ob", 0, 4) + ">" + back + "</g><g" + A("a-breathe ob", 1, 4) + ">" + front + '</g><ellipse cx="0" cy="-8" rx="12" ry="6" fill="#facc15"/>');
    s += G(0, 176, "<g" + A("a-drift", 6, 22) + '><path d="M-8 0 Q0 6 8 0Z" fill="#b45309"/>' + flame(4, -1, .3, u, 0) + "</g>");
    return s + rising(r, 6, 160, 100, 60, [p[2], "#fff"], -80);
  };

  M.sunriver = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 116, 120, true);
    s += G(160, 120, "<g" + A("a-spin", 0, 50) + ">" + (function () { var o = ""; for (var i = 0; i < 18; i++) o += '<path d="M-3 -46 L0 -78 L3 -46Z" fill="' + p[2] + '" opacity=".7" transform="rotate(' + i * 20 + ')"/>'; return o; })() + "</g>");
    s += '<circle cx="160" cy="120" r="38" fill="#ffd166"/><circle cx="160" cy="120" r="30" fill="#ffe8a3"/>';
    s += '<rect y="120" width="320" height="80" fill="' + p[1] + '"/><rect y="120" width="320" height="80" fill="#000" opacity=".22"/>';
    for (var i = 0; i < 8; i++) s += '<rect x="' + (160 - 34 + i * 2.5) + '" y="' + (126 + i * 8) + '" width="' + (68 - i * 5) + '" height="2.4" rx="1.2" fill="#ffe8a3"' + A("a-shimmer", i * .3, 2) + "/>";
    /* ghats and temples, left */
    s += '<path d="M0 120 V92 H18 V80 L26 66 L34 80 V92 H52 V104 H70 V120Z" fill="' + p[3] + '"/>';
    for (i = 0; i < 4; i++) s += '<rect x="0" y="' + (120 + i * 5) + '" width="' + (80 - i * 14) + '" height="5" fill="' + p[3] + '" opacity="' + (.8 - i * .15) + '"/>';
    s += '<path d="M320 120 V100 C310 86 300 92 296 100 C290 84 278 88 276 104 L268 120Z" fill="' + p[3] + '"/>';
    s += G(0, 158, "<g" + A("a-drift", 10, 26) + '><path d="M-20 0 H20 L14 7 H-14Z" fill="' + p[3] + '"/><path d="M-4 0 V-16 M-4 -16 L10 -2" stroke="' + p[3] + '" stroke-width="1.6"/></g>');
    for (i = 0; i < 6; i++) s += G(0, 140 + i * 9, "<g" + A("a-drift", r() * 30, 30 + r() * 12) + ">" + flame(0, 0, .25, u, i * .2) + '<path d="M-4 0 H4 L2 2 H-2Z" fill="#7c2d12"/></g>');
    return s + birds(r, 4, p[3]);
  };

  M.pot = function (p, u, r) {
    var s = sky(u) + '<circle cx="160" cy="70" r="40" fill="' + p[2] + '"/>' + glow(u, 160, 70, 100, true);
    s += '<ellipse cx="160" cy="186" rx="150" ry="18" fill="' + p[3] + '" opacity=".55"/>';
    for (var i = 0; i < 20; i++) { var a = i / 20 * Math.PI * 2; s += '<circle cx="' + f1(160 + Math.cos(a) * 110) + '" cy="' + f1(186 + Math.sin(a) * 12) + '" r="1.8" fill="#fff"/>'; }
    /* sugarcane */
    [[58, -6], [262, 6]].forEach(function (c, k) {
      s += G(c[0], 196, "<g" + A("a-sway ob", k, 4) + '><g transform="rotate(' + c[1] + ')"><rect x="-4" y="-150" width="8" height="150" rx="3" fill="#6d4c41"/>' + [1, 2, 3, 4, 5, 6, 7].map(function (j) { return '<rect x="-5" y="' + -j * 20 + '" width="10" height="2.5" fill="#3e2723"/>'; }).join("") + '<path d="M0 -150 Q-24 -170 -40 -160 M0 -150 Q20 -176 38 -168 M0 -140 Q-20 -150 -34 -136" stroke="#2e7d32" stroke-width="4" fill="none"/></g></g>');
    });
    for (i = 0; i < 3; i++) s += flame(140 + i * 20, 184, .7, u, i * .3);
    s += '<rect x="120" y="176" width="16" height="10" rx="3" fill="#57534e"/><rect x="184" y="176" width="16" height="10" rx="3" fill="#57534e"/>';
    s += '<path d="M124 156 C108 128 122 98 142 96 L178 96 C198 98 212 128 196 156 C190 172 130 172 124 156Z" fill="#b45309"/>';
    s += '<path d="M120 132 H200" stroke="#fff" stroke-width="2.2" stroke-dasharray="1 4" stroke-linecap="round"/><path d="M118 142 Q160 152 202 142" stroke="#dc2626" stroke-width="2" fill="none"/>';
    s += '<rect x="138" y="86" width="44" height="12" rx="3" fill="#92400e"/>';
    s += '<path d="M182 92 Q198 74 206 84 Q196 92 182 92Z M184 96 Q206 92 210 104 Q196 106 184 96Z" fill="#16a34a"/>';
    s += '<path d="M136 88 C140 74 150 78 156 76 C162 70 174 72 178 80 C186 80 188 88 184 90 Z" fill="#fff"/>';
    s += "<g" + A("a-drip ot", 0, 3) + '><path d="M140 88 C140 96 136 100 138 106 C140 110 144 106 143 98Z" fill="#fff"/></g>';
    s += "<g" + A("a-drip ot", 1.4, 3) + '><path d="M176 88 C177 98 182 104 180 110 C177 114 174 108 175 100Z" fill="#fff"/></g>';
    return s + rising(r, 10, 160, 78, 30, ["#fff"], -50);
  };

  M.flags = function (p, u, r, f) {
    var s = sky(u), i;
    if (f.v === "prayer") {
      s += '<circle cx="250" cy="44" r="18" fill="' + p[2] + '"/>' + glow(u, 250, 44, 50);
      s += '<path d="M0 150 L50 90 L80 110 L130 50 L180 112 L220 80 L270 120 L320 96 V200 H0Z" fill="#94a3b8"/>';
      s += '<path d="M110 74 L130 50 L150 74 L140 70 L130 78 L120 70Z M206 96 L220 80 L234 96 L226 93 L218 99Z M36 106 L50 90 L64 106 L56 103 L48 109Z" fill="#fff"/>';
      s += '<path d="M0 170 C80 150 160 160 320 146 V200 H0Z" fill="#64748b"/>';
      s += G(160, 186, '<rect x="-24" y="-10" width="48" height="10" fill="#fff"/><rect x="-18" y="-18" width="36" height="8" fill="#f8fafc"/><path d="M-16 -18 A16 16 0 0 1 16 -18Z" fill="#fff"/><rect x="-5" y="-42" width="10" height="10" fill="#f8fafc"/><path d="M-3 -42 L0 -60 L3 -42Z" fill="#d4a017"/><circle cy="-62" r="2.4" fill="#d4a017"/>');
      var fc = ["#2563eb", "#ffffff", "#dc2626", "#16a34a", "#facc15"];
      [[0, 30, 320, 46, 30], [0, 66, 320, 58, 22]].forEach(function (st, k) {
        s += '<path d="M' + st[0] + " " + st[1] + " Q160 " + (st[1] + st[4]) + " " + st[2] + " " + st[3] + '" stroke="#78350f" stroke-width=".8" fill="none"/>';
        for (i = 0; i < 18; i++) {
          var t = (i + .5) / 18, x = (1 - t) * (1 - t) * st[0] + 2 * (1 - t) * t * 160 + t * t * st[2], y = (1 - t) * (1 - t) * st[1] + 2 * (1 - t) * t * (st[1] + st[4]) + t * t * st[3];
          s += G(f1(x - 5), f1(y), '<rect width="11" height="13" fill="' + fc[i % 5] + '"' + A("a-wind ot", i * .2 + k, 1.6) + "/>");
        }
      });
      return s + falling(r, 6, ["#fff"], "snow");
    }
    s += glow(u, 200, 60, 110) + hills(p[3], 172, 14, .7);
    s += '<path d="M0 22 Q80 50 160 28 Q240 50 320 24" stroke="' + p[3] + '" stroke-width=".8" fill="none"/>';
    for (i = 0; i < 16; i++) {
      var tx = 10 + i * 20, ty = 24 + Math.abs(Math.sin(Math.PI * (tx % 160) / 160)) * 16;
      s += G(tx, f1(ty), '<path d="M-7 0 H7 L0 14Z" fill="' + BRIGHT[i % 8] + '"' + A("a-wind ot", i * .2, 1.6) + "/>");
    }
    s += '<rect x="196" y="40" width="4" height="150" fill="#78350f"/>';
    s += '<path d="M190 44 Q198 30 206 44Z" fill="#b45309"/><circle cx="198" cy="34" r="3" fill="#facc15"/>';
    s += G(200, 50, '<path d="M0 0 C20 -6 34 8 62 2 L40 22 L62 42 C34 48 20 34 0 40Z" fill="' + (p === PAL.indigo ? "#1d4ed8" : "#ff8a00") + '"' + A("a-flutter ol", 0, 1.4) + "/>");
    for (i = 0; i < 12; i++) s += G(20 + i * 14, 196, "<g" + A("a-bob", i * .2, 1.2) + '><circle cy="-12" r="3.6" fill="#3b1d0a"/><path d="M-5 0 Q0 -12 5 0Z" fill="' + (i % 2 ? "#f97316" : "#fde047") + '"/></g>');
    return s + sparkles(r, 5, "#fff", [10, 50, 300, 80]);
  };

  M.plume = function (p, u, r, f) {
    var carn = f.v === "carnival", s = sky(u) + glow(u, 160, 110, 120);
    for (var i = 0; i < 11; i++) {
      var a = -75 + i * 15, c = carn ? BRIGHT[i % 8] : "#fafafa";
      s += G(160, 150, '<g transform="rotate(' + a + ')"><g' + A("a-sway ob", i * .2, 2.8) + '><path d="M0 0 C8 -30 8 -80 0 -110 C-8 -80 -8 -30 0 0Z" fill="' + c + '"/>' +
        (carn ? '<circle cy="-96" r="6" fill="#fff" opacity=".7"/>' : '<path d="M-6 -60 Q0 -64 6 -60 L6 -76 Q0 -80 -6 -76Z" fill="#111"/><path d="M-3 -100 Q0 -112 3 -100Z" fill="#111"/>') + "</g></g>");
    }
    if (carn) {
      s += G(160, 150, '<path d="M-44 -6 C-40 -24 -10 -24 0 -12 C10 -24 40 -24 44 -6 C40 10 14 14 0 4 C-14 14 -40 10 -44 -6Z" fill="#facc15"/><ellipse cx="-20" cy="-6" rx="9" ry="6" fill="#1e1b4b"/><ellipse cx="20" cy="-6" rx="9" ry="6" fill="#1e1b4b"/>');
      return s + falling(r, 30, BRIGHT, "confetti");
    }
    s += G(160, 152, '<ellipse rx="48" ry="12" fill="#b91c1c"/><path d="M-46 0 H46" stroke="#fde047" stroke-width="3" stroke-dasharray="4 4"/><path d="M-40 6 C-46 16 -30 20 -22 14 M40 6 C46 16 30 20 22 14" stroke="#fff" stroke-width="3" fill="none"/>');
    s += '<rect y="172" width="320" height="28" fill="#111"/>';
    for (i = 0; i < 20; i++) s += '<path d="M' + i * 16 + " 186 l8 -8 l8 8 l-8 8Z" + '" fill="' + (i % 2 ? "#dc2626" : "#fafafa") + '"/>';
    s += '<rect y="172" width="320" height="3" fill="#dc2626"/>';
    /* a hornbill crossing the sky */
    s += G(0, 46, "<g" + A("a-drift", 3, 16) + '><ellipse cx="0" cy="0" rx="14" ry="5" fill="#111"/><path d="M12 -2 C20 -6 30 -2 34 2 C28 2 20 2 12 2Z" fill="#facc15"/><path d="M14 -3 C20 -9 28 -6 30 -2Z" fill="#ef4444"/><path d="M-14 0 L-26 -4 L-26 4Z" fill="#fafafa"/><g' + A("a-flap", 0, .6) + '><path d="M-6 -2 C-2 -20 10 -22 8 -2Z" fill="#111"/><path d="M-4 -10 L6 -12" stroke="#fff" stroke-width="2"/></g></g>');
    return s;
  };

  function camel(k) {
    return '<g transform="scale(' + k + ')">' +
      G(-22, 6, '<rect x="-2" y="0" width="4.4" height="34" rx="2" fill="#3b1d0a"' + A("a-leg ot", 0, 1) + "/>") +
      G(-15, 6, '<rect x="-2" y="0" width="4.4" height="34" rx="2" fill="#3b1d0a"' + A("a-leg ot", .5, 1) + "/>") +
      G(13, 6, '<rect x="-2" y="0" width="4.4" height="34" rx="2" fill="#3b1d0a"' + A("a-leg ot", .5, 1) + "/>") +
      G(20, 6, '<rect x="-2" y="0" width="4.4" height="34" rx="2" fill="#3b1d0a"' + A("a-leg ot", 0, 1) + "/>") +
      '<path d="M-32 -2 C-30 -18 -18 -28 -6 -26 C4 -24 8 -12 14 -8 C20 -6 24 -10 28 -18 L32 -27 C34 -31 40 -32 44 -30 L49 -26 C50 -24 48 -22 46 -22 L40 -22 L34 -6 C32 2 26 8 18 9 L-26 9 C-31 8 -33 4 -32 -2Z" fill="#3b1d0a"/>' +
      '<path d="M-32 -2 C-38 4 -38 12 -36 16" stroke="#3b1d0a" stroke-width="2" fill="none"/>' +
      '<path d="M-20 -14 C-14 -26 0 -26 6 -12 L4 2 H-20Z" fill="#dc2626"/><path d="M-20 2 H4" stroke="#facc15" stroke-width="2" stroke-dasharray="2 2"/>' +
      [-17, -10, -3].map(function (x) { return '<line x1="' + x + '" y1="2" x2="' + x + '" y2="9" stroke="#facc15" stroke-width="1.4"/>'; }).join("") + "</g>";
  }
  M.camel = function (p, u, r, f) {
    var moon = f.v === "moon", s = sky(u);
    if (moon) s += stars(r, 24, "#fff", 100) + glow(u, 230, 56, 70) + '<circle cx="230" cy="56" r="26" fill="#fff"/>';
    else s += '<circle cx="216" cy="92" r="40" fill="' + p[2] + '"/>' + glow(u, 216, 92, 110, true);
    s += '<path d="M0 140 C60 118 120 130 180 122 S280 112 320 126 V200 H0Z" fill="' + (moon ? "#c7d2fe" : p[1]) + '" opacity=".8"/>';
    s += '<path d="M0 160 C80 140 160 156 220 146 S300 140 320 150 V200 H0Z" fill="' + (moon ? "#e0e7ff" : p[3]) + '" opacity="' + (moon ? 1 : .55) + '"/>';
    if (moon) for (var i = 0; i < 9; i++) s += '<path d="M' + (i * 40 - 10) + " 200 L" + (i * 40 + 20) + ' 160" stroke="#fff" stroke-width="1" opacity=".7"/>';
    if (!moon) s += G(64, 46, "<g" + A("a-float", 0, 5) + '><path d="M-16 0 C-16 -24 16 -24 16 0 C16 10 6 18 0 22 C-6 18 -16 10 -16 0Z" fill="#dc2626"/><path d="M-6 -18 C-8 0 -4 14 0 22 C4 14 8 0 6 -18" fill="#facc15"/><rect x="-4" y="26" width="8" height="6" fill="#78350f"/><path d="M-4 22 L-3 26 M4 22 L3 26" stroke="#78350f"/></g>');
    else s += [[60, 172], [96, 176]].map(function (t) { return '<path d="M' + (t[0] - 14) + " " + t[1] + " L" + t[0] + " " + (t[1] - 18) + " L" + (t[0] + 14) + " " + t[1] + 'Z" fill="#7c2d12"/><path d="M' + t[0] + " " + t[1] + " L" + t[0] + " " + (t[1] - 10) + '" stroke="#facc15" stroke-width="2"/>'; }).join("");
    s += G(0, 0, "<g" + A("a-walk", 0, 12) + ">" + G(120, 138, "<g" + A("a-bob", 0, 1) + ">" + camel(1) + "</g>") + G(190, 136, "<g" + A("a-bob", .5, 1) + ">" + camel(.9) + "</g>") + G(252, 140, "<g" + A("a-bob", .2, 1) + ">" + camel(.8) + "</g>") + "</g>");
    return s;
  };

  M.music = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 100, 120);
    for (var i = 0; i < 4; i++) s += '<circle cx="110" cy="140" r="30" fill="none" stroke="' + p[2] + '" stroke-width="1.6"' + A("a-ring", i * .8, 3.2) + "/>";
    for (i = 0; i < 24; i++) s += G(8 + i * 13.3, 200, '<rect x="-4" y="-40" width="8" height="40" rx="2" fill="' + (i % 3 ? p[2] : p[3]) + '" opacity=".5"' + A("a-eq ob", r() * 2, .7 + r() * .7) + "/>");
    s += G(110, 142, '<g transform="rotate(-38)"><rect x="-5" y="-150" width="10" height="130" rx="3" fill="#7c3a12"/>' +
      [1, 2, 3, 4, 5, 6, 7, 8].map(function (j) { return '<rect x="-6" y="' + (-30 - j * 13) + '" width="12" height="1.5" fill="#fde68a"/>'; }).join("") +
      '<path d="M-2 -150 V-20 M2 -150 V-20" stroke="#fff" stroke-width=".5"/><ellipse cx="0" cy="-152" rx="7" ry="5" fill="#7c3a12"/><circle cx="0" cy="0" r="30" fill="#a0522d"/><circle cx="0" cy="0" r="22" fill="#c47a3a"/><circle cx="0" cy="0" r="22" fill="none" stroke="#fde68a" stroke-dasharray="2 3"/><ellipse cx="0" cy="-118" rx="9" ry="8" fill="#a0522d"/></g>');
    var notes = ["\u266A", "\u266B", "\u266A", "\u266C", "\u266B", "\u266A"];
    for (i = 0; i < 6; i++) s += '<text x="' + (150 + i * 24) + '" y="150" font-size="' + (16 + (i % 3) * 5) + '" fill="' + (i % 2 ? p[2] : "#fff") + '" font-family="serif"' + A("a-rise", i * .8, 4.4, "--h:-110px") + ">" + notes[i] + "</text>";
    return s + sparkles(r, 6, "#fff", [140, 10, 170, 70]);
  };

  M.chakra = function (p, u, r, f) {
    var s = sky(u), i, sp = "";
    if (f.v === "flag") {
      var band = function (y, col, d) { return '<g><path d="M-80 ' + y + " q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V" + (y + 40) + " q-20 8 -40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0 t-40 0Z" + '" fill="' + col + '"' + A("a-wave2", d, 3) + "/></g>"; };
      s += band(40, "#ff9933", 0) + band(80, "#ffffff", 0) + band(120, "#138808", 0);
      for (i = 0; i < 24; i++) sp += '<line x1="0" y1="0" x2="0" y2="-18" stroke="#000080" stroke-width="1" transform="rotate(' + i * 15 + ')"/>';
      s += G(160, 100, "<g" + A("a-spin", 0, 16) + '><circle r="19" fill="none" stroke="#000080" stroke-width="2.4"/>' + sp + '<circle r="3.4" fill="#000080"/></g>');
      return s + falling(r, 26, ["#ff9933", "#ffffff", "#138808"], "petal");
    }
    s += G(160, 104, "<g" + A("a-spin", 0, 80) + ">" + (function () { var o = ""; for (var j = 0; j < 24; j++) o += '<path d="M-4 -80 L0 -100 L4 -80Z" fill="' + p[2] + '" opacity=".8" transform="rotate(' + j * 15 + ')"/>'; return o; })() + "</g>");
    for (i = 0; i < 16; i++) sp += '<path d="M' + (i % 2 ? "-1.6" : "-4") + " -14 L" + (i % 2 ? "-1" : "-3") + " -58 H" + (i % 2 ? "1" : "3") + " L" + (i % 2 ? "1.6" : "4") + ' -14Z" fill="#8a4b1f" transform="rotate(' + i * 22.5 + ')"/>';
    var beads = "";
    for (i = 0; i < 32; i++) beads += '<circle cx="' + f1(Math.cos(i / 32 * Math.PI * 2) * 64) + '" cy="' + f1(Math.sin(i / 32 * Math.PI * 2) * 64) + '" r="2" fill="#5c2f10"/>';
    s += G(160, 104, "<g" + A("a-spin", 0, 40) + '><circle r="72" fill="none" stroke="#a0582a" stroke-width="12"/><circle r="72" fill="none" stroke="#7a3d14" stroke-width="2" stroke-dasharray="4 3"/>' + beads + sp + '<circle r="16" fill="#a0582a"/><circle r="8" fill="#6b3410"/></g>');
    return s + sparkles(r, 6, "#fff", [10, 10, 300, 60]);
  };

  M.goldendome = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 70, 110) + sparkles(r, 8, "#fff", [10, 10, 300, 50]);
    var gold = '<linearGradient id="d' + u + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b7791f"/><stop offset=".45" stop-color="#ffe08a"/><stop offset="1" stop-color="#b7791f"/></linearGradient>';
    var b = '<g id="h' + u + '"><rect x="96" y="104" width="128" height="34" fill="#fffaf0"/>' +
      [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (104 + i * 20) + " 134 V118 Q" + (110 + i * 20) + " 110 " + (116 + i * 20) + ' 118 V134Z" fill="#7c3a12"/><path d="M' + (107 + i * 20) + " 132 V120 Q" + (110 + i * 20) + " 115 " + (113 + i * 20) + ' 120 V132Z" fill="#ffd27a"' + A("a-twinkle", i * .4, 3) + "/>"; }).join("") +
      '<rect x="112" y="84" width="96" height="20" fill="url(#d' + u + ')"/><path d="M160 30 C168 42 186 50 186 70 C186 80 178 86 160 86 C142 86 134 80 134 70 C134 50 152 42 160 30Z" fill="url(#d' + u + ')"/><path d="M160 30 V18" stroke="#d4a017" stroke-width="2"/><circle cx="160" cy="18" r="2.4" fill="#ffe08a"/>' +
      [[118, 84], [202, 84], [104, 104], [216, 104]].map(function (c) { return '<path d="M' + c[0] + " " + (c[1] - 18) + " C" + (c[0] + 4) + " " + (c[1] - 12) + " " + (c[0] + 8) + " " + (c[1] - 8) + " " + (c[0] + 8) + " " + (c[1] - 3) + " H" + (c[0] - 8) + " C" + (c[0] - 8) + " " + (c[1] - 8) + " " + (c[0] - 4) + " " + (c[1] - 12) + " " + c[0] + " " + (c[1] - 18) + 'Z" fill="url(#d' + u + ')"/><rect x="' + (c[0] - 6) + '" y="' + (c[1] - 3) + '" width="12" height="3" fill="#fffaf0"/>'; }).join("") + "</g>";
    s += "<defs>" + gold + "</defs>" + b;
    s += '<rect y="138" width="320" height="62" fill="' + p[1] + '"/><rect y="138" width="320" height="62" fill="#000" opacity=".25"/>';
    s += "<g" + A("a-ripple", 0, 4) + '><use href="#h' + u + '" transform="matrix(1 0 0 -1 0 276)" opacity=".35"/></g>';
    s += '<rect x="0" y="134" width="96" height="6" fill="#fffaf0"/><rect x="224" y="134" width="96" height="6" fill="#fffaf0"/>';
    s += '<rect x="262" y="48" width="3" height="86" fill="#94a3b8"/>' + G(265, 50, '<path d="M0 0 L34 10 L0 20Z" fill="#ff8a00"' + A("a-flutter ol", 0, 1.2) + "/>");
    for (var i = 0; i < 6; i++) s += G(0, 150 + i * 8, "<g" + A("a-drift", r() * 30, 26 + r() * 10) + ">" + flame(0, 0, .25, u, i * .3) + '<path d="M-4 0 H4 L2 2 H-2Z" fill="#7c2d12"/></g>');
    return s;
  };

  M.swing = function (p, u, r) {
    var s = sky(u) + '<ellipse cx="60" cy="20" rx="80" ry="22" fill="#64748b" opacity=".5"/><ellipse cx="250" cy="14" rx="90" ry="20" fill="#64748b" opacity=".45"/>';
    s += hills(p[1], 170, 16, .9) + '<rect y="186" width="320" height="14" fill="' + p[3] + '" opacity=".6"/>';
    s += '<path d="M-10 30 C60 20 120 34 180 26 C230 20 280 30 330 24" stroke="#5b3a1d" stroke-width="10" fill="none" stroke-linecap="round"/>';
    for (var i = 0; i < 10; i++) s += G(10 + i * 34, 28 + (i % 2) * 4, "<g" + A("a-sway", i * .3, 3) + '><circle r="12" fill="#15803d"/><circle cx="8" cy="4" r="9" fill="#16a34a"/><circle cx="-6" cy="6" r="8" fill="#166534"/></g>');
    var sw = '<line x1="130" y1="28" x2="130" y2="140" stroke="#78350f" stroke-width="1.6"/><line x1="190" y1="28" x2="190" y2="140" stroke="#78350f" stroke-width="1.6"/>';
    for (i = 0; i < 8; i++) sw += '<circle cx="130" cy="' + (40 + i * 13) + '" r="3" fill="' + (i % 2 ? "#f97316" : "#facc15") + '"/><circle cx="190" cy="' + (40 + i * 13) + '" r="3" fill="' + (i % 2 ? "#facc15" : "#f97316") + '"/>';
    sw += '<rect x="124" y="140" width="72" height="7" rx="3" fill="#92400e"/>';
    sw += '<path d="M146 140 L160 112 L176 140Z" fill="' + (p === PAL.plum ? "#facc15" : "#16a34a") + '"/><rect x="155" y="98" width="10" height="18" rx="4" fill="#dc2626"/><circle cx="160" cy="92" r="7" fill="#7c4a1e"/><path d="M153 90 Q160 80 167 90" fill="#1f1308"/><path d="M152 102 L138 92 M168 102 L182 92" stroke="#7c4a1e" stroke-width="3" stroke-linecap="round"/>';
    s += "<g" + A("a-swing ot", 0, 3) + ">" + sw + "</g>";
    for (i = 0; i < 26; i++) s += G(f1(r() * 330), 0, '<line x1="0" y1="0" x2="-4" y2="10" stroke="#e0f2fe" stroke-width="1" opacity=".8"' + A("a-rain", r() * 2, .9 + r() * .6) + "/>");
    return s;
  };

  M.peacock = function (p, u, r) {
    var s = sky(u) + stars(r, 14, "#fff", 120) + glow(u, 160, 90, 120);
    function feather(a, d) {
      var b = "";
      for (var i = 0; i < 18; i++) { var y = -26 - i * 6.4, l = 8 + i * .9; b += '<path d="M0 ' + f1(y) + " q" + f1(l * .6) + " -4 " + f1(l) + ' -10" stroke="#22c55e" stroke-width="1" fill="none" opacity=".8"/><path d="M0 ' + f1(y) + " q" + f1(-l * .6) + " -4 " + f1(-l) + ' -10" stroke="#14b8a6" stroke-width="1" fill="none" opacity=".8"/>'; }
      return G(160, 204, '<g transform="rotate(' + a + ')"><g' + A("a-sway ob", d, 3.4) + '><path d="M0 0 Q5 -80 0 -150" stroke="#d4d4aa" stroke-width="1.6" fill="none"/>' + b +
        G(0, -150, '<ellipse rx="17" ry="22" fill="#65a30d"/><ellipse rx="13" ry="17" fill="#d4a017"/><ellipse rx="10" ry="13" fill="#0d9488"/><ellipse cy="2" rx="6" ry="8" fill="#1e3a8a"/><ellipse cy="3" rx="3" ry="4" fill="#0b1440"/>') + "</g></g>");
    }
    [-46, -23, 0, 23, 46].forEach(function (a, i) { s += feather(a, i * .4); });
    s += G(160, 186, '<g transform="rotate(-8)"><rect x="-90" y="-5" width="180" height="10" rx="5" fill="#a16207"/>' + [-60, -44, -28, -12, 4].map(function (x) { return '<circle cx="' + x + '" cy="0" r="2.4" fill="#3b1d0a"/>'; }).join("") + '<rect x="40" y="-5" width="6" height="10" fill="#dc2626"/><rect x="64" y="-5" width="6" height="10" fill="#dc2626"/></g>');
    for (var i = 0; i < 4; i++) s += '<text x="' + (220 + i * 18) + '" y="170" font-size="15" fill="#fde68a" font-family="serif"' + A("a-rise", i, 4, "--h:-100px") + ">\u266A</text>";
    return s;
  };

  M.boats = function (p, u, r) {
    var s = sky(u) + stars(r, 18, "#fff", 70) + glow(u, 250, 34, 50) + '<circle cx="250" cy="34" r="16" fill="#fff8dc"/>';
    s += '<path d="M0 84 H30 V70 L36 58 L42 70 V84 H90 V74 Q98 62 106 74 V84 H200 V72 L206 60 L212 72 V84 H320 V96 H0Z" fill="' + p[3] + '"/>';
    for (var i = 0; i < 26; i++) s += flame(6 + i * 12.2, 94, .18, u, i * .2);
    s += '<rect y="96" width="320" height="104" fill="' + p[1] + '"/><rect y="96" width="320" height="104" fill="#000" opacity=".35"/>';
    for (i = 0; i < 7; i++) s += '<rect x="' + (234 + i * 2) + '" y="' + (104 + i * 12) + '" width="' + (32 - i * 4) + '" height="2" fill="#fff8dc"' + A("a-shimmer", i * .3, 2) + "/>";
    for (i = 0; i < 9; i++) {
      var y = 112 + i * 9.5, k = .6 + i * .09;
      s += G(0, f1(y), "<g" + A("a-drift", r() * 30, 22 + r() * 16) + '><g transform="scale(' + f1(k) + ')"><ellipse cx="0" cy="4" rx="16" ry="4" fill="#ffb347" opacity=".35"/><path d="M-14 0 L14 0 L9 6 H-9Z" fill="' + BRIGHT[i % 8] + '"/><path d="M0 0 V-16 L10 -2Z" fill="#fff"/>' + flame(-6, 0, .3, u, i * .2) + "</g></g>");
    }
    return s;
  };

  M.flowers = function (p, u, r, f) {
    var v = f.v, s = sky(u), i;
    if (v === "tulip") {
      s += '<path d="M0 100 L60 50 L100 76 L160 30 L220 80 L270 56 L320 90 V200 H0Z" fill="#7c8db5" opacity=".7"/><path d="M146 44 L160 30 L174 44 L166 42 L160 48 L152 42Z" fill="#fff"/>';
      s += hills("#3f7d3a", 130, 10, 1);
      var tc = ["#ef4444", "#facc15", "#ec4899", "#a855f7", "#f97316", "#fff"];
      [[134, .7, 22], [158, .9, 18], [186, 1.1, 15]].forEach(function (row, k) {
        for (var j = 0; j < row[2]; j++) {
          var x = j * (340 / row[2]) - 6 + (k % 2) * 8, c = tc[(j + k * 2) % 6];
          s += G(f1(x), row[0], '<g transform="scale(' + row[1] + ')"><g' + A("a-sway ob", j * .2, 2.6) + '><path d="M0 0 Q1 -12 0 -22" stroke="#166534" stroke-width="2" fill="none"/><path d="M0 -4 Q-8 -10 -6 -18 Q-2 -10 0 -6Z" fill="#22c55e"/><path d="M-6 -22 C-7 -30 -4 -34 -3 -32 L0 -36 L3 -32 C4 -34 7 -30 6 -22 Q0 -18 -6 -22Z" fill="' + c + '"/></g></g>');
        }
      });
      return s + falling(r, 8, tc, "petal");
    }
    if (v === "konna") {
      s += glow(u, 160, 90, 120, true);
      s += '<path d="M-10 18 C80 30 200 8 330 22" stroke="#4a2c0f" stroke-width="7" fill="none"/>';
      for (i = 0; i < 9; i++) {
        var hx = 20 + i * 36, len = 50 + (i % 3) * 18, cl = "";
        for (var j = 0; j < 9; j++) cl += '<circle cx="' + f1(Math.sin(j) * 4) + '" cy="' + (8 + j * len / 9) + '" r="' + f1(4.2 - j * .25) + '" fill="' + (j % 2 ? "#facc15" : "#fde047") + '"/>';
        s += G(hx, 22, "<g" + A("a-swing ot", i * .4, 3) + '><line x1="0" y1="0" x2="0" y2="' + len + '" stroke="#65a30d" stroke-width="1"/>' + cl + "</g>");
      }
      s += G(160, 176, '<ellipse cx="0" cy="0" rx="58" ry="12" fill="#a16207"/><path d="M-58 0 Q0 30 58 0Z" fill="#854d0e"/><circle cx="-26" cy="-6" r="9" fill="#facc15"/><circle cx="-8" cy="-10" r="10" fill="#f97316"/><circle cx="12" cy="-8" r="9" fill="#84cc16"/><circle cx="30" cy="-6" r="8" fill="#dc2626"/>') + '<rect x="214" y="150" width="6" height="26" fill="#a16207"/>' + flame(217, 150, .5, u, 0);
      return s + falling(r, 14, ["#facc15", "#fde047"], "petal");
    }
    /* blossom */
    var pc = p === PAL.rose ? ["#fbcfe8", "#f9a8d4"] : p === PAL.plum ? ["#ffffff", "#fdf4ff"] : p === PAL.forest || p === PAL.lime ? ["#fef9c3", "#ffffff"] : ["#ffffff", p[2]];
    s += glow(u, 200, 80, 110) + hills(p[1], 176, 14, .7);
    s += '<path d="M-10 40 C60 46 110 30 170 50 C210 62 250 58 290 70" stroke="#5b3a1d" stroke-width="6" fill="none"/><path d="M90 40 C110 70 140 76 160 96 M200 58 C210 30 240 20 260 24" stroke="#5b3a1d" stroke-width="3.4" fill="none"/>';
    var spots = [[20, 40], [50, 46], [80, 36], [110, 44], [140, 50], [176, 54], [210, 62], [240, 62], [276, 68], [120, 66], [150, 88], [160, 96], [230, 34], [258, 24], [100, 52]];
    spots.forEach(function (b, k) {
      var pet = "";
      for (var q = 0; q < 5; q++) pet += '<circle cx="' + f1(Math.cos(q * 1.2566) * 5) + '" cy="' + f1(Math.sin(q * 1.2566) * 5) + '" r="4.4" fill="' + pc[q % 2] + '"/>';
      s += G(b[0], b[1], "<g" + A("a-breathe", k * .3, 3) + ">" + pet + '<circle r="2.4" fill="' + p[3] + '"/></g>');
    });
    return s + falling(r, 18, pc, "petal");
  };

  M.paddy = function (p, u, r) {
    var s = sky(u) + '<circle cx="250" cy="48" r="22" fill="' + p[2] + '"/>' + glow(u, 250, 48, 70, true);
    s += hills(p[1], 120, 14, .45);
    function stalks(n, y0, h, col, grain, k, dd) {
      var o = "";
      for (var i = 0; i < n; i++) {
        var x = f1(i * 330 / n + r() * 8 - 8), hh = h * (.85 + r() * .3), g = "";
        for (var j = 0; j < 6; j++) g += '<ellipse cx="' + f1(3 + j * 2.4) + '" cy="' + f1(-hh + 4 + j * 3) + '" rx="1.6" ry="3" fill="' + grain + '" transform="rotate(30 ' + f1(3 + j * 2.4) + " " + f1(-hh + 4 + j * 3) + ')"/>';
        o += G(x, y0, "<g" + A("a-sway ob", r() * 3 + dd, 2.6 + r()) + '><path d="M0 0 Q2 ' + f1(-hh * .6) + " 3 " + f1(-hh) + '" stroke="' + col + '" stroke-width="' + k + '" fill="none"/><path d="M0 -6 Q-10 ' + f1(-hh * .4) + " -14 " + f1(-hh * .55) + '" stroke="' + col + '" stroke-width="' + k + '" fill="none"/>' + g + "</g>");
      }
      return o;
    }
    s += '<rect y="128" width="320" height="72" fill="' + p[3] + '" opacity=".4"/>';
    s += stalks(30, 150, 34, "#65a30d", "#eab308", 1.2, 0);
    s += stalks(24, 176, 48, "#4d7c0f", "#facc15", 1.6, .5);
    s += stalks(18, 204, 64, "#3f6212", "#fbbf24", 2, 1);
    return s + birds(r, 4, p[3]);
  };

  M.fireworks = function (p, u, r) {
    var s = sky(u) + stars(r, 20, "#fff", 120);
    [[70, 56, 30, "#facc15", 0], [168, 40, 36, "#f472b6", 1.1], [252, 66, 30, "#22d3ee", 2], [120, 96, 24, "#a3e635", .6], [220, 108, 22, "#fb923c", 1.6]].forEach(function (b) {
      var o = "";
      for (var i = 0; i < 18; i++) o += '<g transform="rotate(' + i * 20 + ')"><line x1="0" y1="' + -b[2] * .25 + '" x2="0" y2="' + -b[2] + '" stroke="' + b[3] + '" stroke-width="1.6" stroke-linecap="round"/><circle cy="' + (-b[2] - 3) + '" r="1.5" fill="' + b[3] + '"/></g>';
      s += G(b[0], b[1], "<g" + A("a-burst", b[4], 2.6) + ">" + o + "</g>");
      s += G(b[0], 170, '<line x1="0" y1="0" x2="0" y2="10" stroke="' + b[3] + '" stroke-width="1.6"' + A("a-rocket", b[4], 2.6, "--h:" + (b[1] - 170) + "px") + "/>");
    });
    var sky2 = "";
    for (var i = 0; i < 20; i++) { var h = 18 + r() * 34, x = i * 16; sky2 += '<rect x="' + x + '" y="' + f1(200 - h) + '" width="15" height="' + f1(h) + '" fill="' + p[3] + '"/>'; if (r() > .4) sky2 += '<rect x="' + (x + 5) + '" y="' + f1(206 - h) + '" width="4" height="4" fill="#ffd27a"' + A("a-twinkle", r() * 3, 3) + "/>"; }
    return s + sky2;
  };

  M.pages = function (p, u, r) {
    var s = sky(u) + glow(u, 160, 120, 120);
    var letters = ["\u0905", "\u0B95", "\u0985", "\u0A05", "A", "\u0639", "\u0C95", "\u0B13", "\u0A97", "\u0D15", "\u0C06", "\u0628", "\u0915", "\u0B85"];
    for (var i = 0; i < 14; i++) s += '<text x="' + f1(100 + r() * 120) + '" y="150" font-size="' + f1(14 + r() * 10) + '" fill="' + (i % 2 ? "#fff" : p[2]) + '" text-anchor="middle" font-family="serif"' + A("a-rise", r() * 5, 4.5 + r() * 2, "--h:-" + f1(90 + r() * 50) + "px") + ">" + letters[i] + "</text>";
    s += '<ellipse cx="160" cy="182" rx="110" ry="10" fill="#000" opacity=".2"/>';
    s += '<path d="M160 176 C130 168 92 168 62 176 L62 130 C92 122 130 122 160 130Z" fill="#fffaf0"/><path d="M160 176 C190 168 228 168 258 176 L258 130 C228 122 190 122 160 130Z" fill="#fff5e0"/>';
    for (i = 0; i < 5; i++) s += '<path d="M' + 74 + " " + (138 + i * 7) + " Q110 " + (132 + i * 7) + " 150 " + (138 + i * 7) + '" stroke="#cbd5e1" stroke-width="1.2" fill="none"/><path d="M' + 170 + " " + (138 + i * 7) + " Q210 " + (132 + i * 7) + " 246 " + (138 + i * 7) + '" stroke="#cbd5e1" stroke-width="1.2" fill="none"/>';
    s += G(160, 130, "<g" + A("a-flip ol", 0, 4) + '><path d="M0 0 C30 -8 68 -8 98 0 L98 46 C68 38 30 38 0 46Z" fill="#fff" stroke="#e2e8f0"/></g>');
    s += '<path d="M160 130 V176" stroke="#b45309" stroke-width="1.4"/>';
    return s + sparkles(r, 8, "#fff", [20, 10, 280, 90]);
  };

  /* ---------------- public API ---------------- */
  function draw(f, opt) {
    opt = opt || {};
    var p = PAL[f.p] || PAL.marigold, u = "x" + (++uid), fn = M[f.mo] || M.diya;
    var r = rng(f.id + (opt.big ? "*" : ""));
    return '<svg class="fa" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + (opt.label || "Illustration") + '">' + defs(u, p) + fn(p, u, r, f) + "</svg>";
  }

  /* the big opening scene */
  function hero() {
    var u = "hero", r = rng("lyamii-festivals"), W = 1600, H = 820, s = "", i;
    s += "<defs>" +
      '<linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d0828"/><stop offset=".35" stop-color="#2d0f52"/><stop offset=".62" stop-color="#8e1f62"/><stop offset=".8" stop-color="#e2574c"/><stop offset="1" stop-color="#ffb35c"/></linearGradient>' +
      '<radialGradient id="hsun"><stop offset="0" stop-color="#fff4c2"/><stop offset=".25" stop-color="#ffc85a" stop-opacity=".9"/><stop offset=".6" stop-color="#ff7a3d" stop-opacity=".35"/><stop offset="1" stop-color="#ff5a3d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="wh"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffb347" stop-opacity=".5"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="fh" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff5a1f"/><stop offset=".45" stop-color="#ffb020"/><stop offset="1" stop-color="#fff3a0"/></linearGradient>' +
      '<linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1f4f"/><stop offset="1" stop-color="#160a24"/></linearGradient>' +
      '<linearGradient id="lan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff7a1a"/></linearGradient>' +
      "</defs>";
    s += '<rect width="' + W + '" height="' + H + '" fill="url(#hs)"/>';
    for (i = 0; i < 110; i++) s += '<circle cx="' + f1(r() * W) + '" cy="' + f1(r() * 380) + '" r="' + f1(.6 + r() * 1.6) + '" fill="#fff"' + A("a-twinkle", r() * 5, 2 + r() * 4) + "/>";
    /* mandala sun */
    var ring = "";
    for (i = 0; i < 36; i++) ring += '<path d="M0 -150 C14 -180 10 -215 0 -232 C-10 -215 -14 -180 0 -150Z" fill="none" stroke="#ffd98a" stroke-width="2" opacity=".55" transform="rotate(' + i * 10 + ')"/>';
    var ring2 = "";
    for (i = 0; i < 48; i++) ring2 += '<circle cx="0" cy="-258" r="4" fill="#ffd98a" opacity=".5" transform="rotate(' + i * 7.5 + ')"/>';
    s += '<g class="lyr" data-depth="6">' + '<circle cx="800" cy="560" r="420" fill="url(#hsun)"' + A("a-pulse", 0, 6) + "/>" +
      G(800, 560, "<g" + A("a-spin", 0, 120) + ">" + ring + "</g><g" + A("a-spinr", 0, 160) + ">" + ring2 + '</g><circle r="128" fill="#ffd166"/><circle r="110" fill="#ffe7a1"/>') + "</g>";
    /* kites */
    s += '<g class="lyr" data-depth="14">';
    [[1210, 150, 1, "#ef4444", "#fde047"], [1360, 230, .7, "#22c55e", "#f97316"], [290, 170, .8, "#38bdf8", "#f472b6"], [1080, 90, .55, "#a855f7", "#fde047"]].forEach(function (k, n) {
      s += '<path d="M' + k[0] + " " + (k[1] + 34 * k[2]) + " Q" + (k[0] - 120) + " " + (k[1] + 260) + " " + (k[0] - 260) + ' 820" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>';
      s += G(k[0], k[1], "<g" + A("a-sway ob", n, 3.4) + '><g transform="scale(' + k[2] + ')"><polygon points="0,-36 28,0 0,36" fill="' + k[4] + '"/><polygon points="0,-36 -28,0 0,36" fill="' + k[3] + '"/><polygon points="0,36 -8,48 8,48" fill="' + k[3] + '"/><path d="M0 48 q12 14 0 28 q-12 14 0 28" stroke="' + k[4] + '" stroke-width="2" fill="none"/></g></g>');
    });
    s += "</g>";
    /* fireworks */
    s += '<g class="lyr" data-depth="10">';
    [[380, 120, 70, "#facc15", 0], [1150, 300, 60, "#f472b6", 1.3], [560, 260, 50, "#22d3ee", 2.4], [1460, 110, 64, "#a3e635", .7], [920, 120, 56, "#fb923c", 3]].forEach(function (b) {
      var o = "";
      for (var j = 0; j < 22; j++) o += '<g transform="rotate(' + f1(j * 360 / 22) + ')"><line x1="0" y1="' + -b[2] * .2 + '" x2="0" y2="' + -b[2] + '" stroke="' + b[3] + '" stroke-width="2.4" stroke-linecap="round"/><circle cy="' + (-b[2] - 6) + '" r="2.4" fill="' + b[3] + '"/></g>';
      s += G(b[0], b[1], "<g" + A("a-burst", b[4], 3.6) + ">" + o + "</g>");
    });
    s += "</g>";
    /* far hills */
    s += '<g class="lyr" data-depth="4"><path d="M0 560 C200 500 360 540 520 520 S860 470 1040 520 S1380 480 1600 530 V820 H0Z" fill="#4a1a5c" opacity=".75"/></g>';
    /* skyline of many faiths */
    var c = "#1a0b2c", sk = "";
    /* gopuram */
    sk += '<path d="M120 640 V600 H140 V560 H150 V520 H160 V486 H170 V456 H180 V430 H240 V456 H250 V486 H260 V520 H270 V560 H280 V600 H300 V640Z" fill="' + c + '"/><path d="M200 430 V408 M184 430 Q200 412 216 430Z" stroke="' + c + '" stroke-width="5" fill="' + c + '"/>';
    /* taj-like tomb */
    sk += '<rect x="400" y="560" width="230" height="80" fill="' + c + '"/><path d="M515 430 C540 460 585 480 585 520 C585 545 560 560 515 560 C470 560 445 545 445 520 C445 480 490 460 515 430Z" fill="' + c + '"/><path d="M515 430 V398" stroke="' + c + '" stroke-width="4"/>' +
      [[372, 470], [658, 470]].map(function (m) { return '<rect x="' + (m[0] - 8) + '" y="' + m[1] + '" width="16" height="170" fill="' + c + '"/><path d="M' + (m[0] - 12) + " " + m[1] + " Q" + m[0] + " " + (m[1] - 26) + " " + (m[0] + 12) + " " + m[1] + 'Z" fill="' + c + '"/>'; }).join("") +
      '<path d="M432 560 C440 530 470 530 470 560Z M560 560 C560 530 590 530 598 560Z" fill="' + c + '"/>';
    /* houses */
    for (i = 0; i < 9; i++) { var hx = 690 + i * 32, hh = 40 + (i * 37 % 50); sk += '<rect x="' + hx + '" y="' + (640 - hh) + '" width="30" height="' + hh + '" fill="' + c + '"/>'; }
    /* nagara temple */
    sk += '<path d="M990 640 V560 C994 520 1020 470 1040 450 C1060 470 1086 520 1090 560 V640Z" fill="' + c + '"/><ellipse cx="1040" cy="448" rx="14" ry="6" fill="' + c + '"/><path d="M1040 444 V418" stroke="' + c + '" stroke-width="4"/>' + G(1040, 418, '<path d="M0 0 L26 7 L0 15Z" fill="#ff8a00"' + A("a-flutter ol", 0, 1.3) + "/>") +
      '<path d="M950 640 V590 C955 570 965 560 975 556 C985 560 995 570 1000 590 V640Z" fill="' + c + '"/>';
    /* church */
    sk += '<rect x="1140" y="560" width="70" height="80" fill="' + c + '"/><path d="M1130 560 L1175 520 L1220 560Z" fill="' + c + '"/><rect x="1162" y="470" width="26" height="60" fill="' + c + '"/><path d="M1158 470 L1175 420 L1192 470Z" fill="' + c + '"/><path d="M1175 420 V398 M1166 406 H1184" stroke="' + c + '" stroke-width="4"/>';
    /* gurdwara */
    sk += '<rect x="1250" y="580" width="110" height="60" fill="' + c + '"/><path d="M1305 500 C1318 516 1338 526 1338 548 C1338 566 1325 580 1305 580 C1285 580 1272 566 1272 548 C1272 526 1292 516 1305 500Z" fill="' + c + '"/><path d="M1305 500 V482" stroke="' + c + '" stroke-width="4"/>';
    /* stupa */
    sk += '<rect x="1410" y="620" width="140" height="20" fill="' + c + '"/><path d="M1420 620 A60 60 0 0 1 1540 620Z" fill="' + c + '"/><rect x="1466" y="546" width="28" height="18" fill="' + c + '"/><path d="M1472 546 L1480 500 L1488 546Z" fill="' + c + '"/>';
    sk += '<path d="M1480 500 L1390 600 M1480 500 L1570 600" stroke="#ffd98a" stroke-width="1" opacity=".4"/>';
    var fc = ["#2563eb", "#fff", "#dc2626", "#16a34a", "#facc15"];
    for (i = 0; i < 8; i++) { sk += G(1474 - i * 11, 512 + i * 11, '<rect width="9" height="11" fill="' + fc[i % 5] + '"' + A("a-wind ot", i * .2, 1.6) + "/>"); sk += G(1478 + i * 11, 512 + i * 11, '<rect width="9" height="11" fill="' + fc[(i + 2) % 5] + '"' + A("a-wind ot", i * .2 + .5, 1.6) + "/>"); }
    /* mosque on the far left */
    sk += '<rect x="0" y="580" width="100" height="60" fill="' + c + '"/><path d="M50 520 C60 532 80 540 80 560 C80 574 68 580 50 580 C32 580 20 574 20 560 C20 540 40 532 50 520Z" fill="' + c + '"/><rect x="88" y="500" width="10" height="140" fill="' + c + '"/><path d="M85 500 Q93 482 101 500Z" fill="' + c + '"/>';
    /* lit windows */
    var lw = [[205, 600], [195, 540], [215, 500], [515, 590], [470, 600], [560, 600], [1040, 600], [1175, 600], [1305, 610], [60, 610], [700, 610], [764, 596], [828, 612], [892, 600]];
    lw.forEach(function (w, n) { sk += '<rect x="' + (w[0] - 4) + '" y="' + w[1] + '" width="8" height="12" rx="4" fill="#ffc85a"' + A("a-twinkle", n * .4, 3 + n % 3) + "/>"; });
    s += '<g class="lyr" data-depth="8">' + sk + "</g>";
    /* river */
    s += '<g class="lyr" data-depth="3"><rect y="640" width="' + W + '" height="180" fill="url(#hw)"/>';
    for (i = 0; i < 14; i++) s += '<rect x="' + (800 - 120 + i * 8) + '" y="' + (652 + i * 11) + '" width="' + (240 - i * 16) + '" height="3" rx="1.5" fill="#ffd98a" opacity=".7"' + A("a-shimmer", i * .3, 2.2) + "/>";
    for (i = 0; i < 12; i++) {
      var dy = 668 + (i % 6) * 22;
      s += G(0, dy, "<g" + A("a-drift-l", r() * 60, 50 + r() * 30) + ">" + G(0, 0, '<circle r="18" fill="url(#wh)"/><path d="M-9 0 H9 L6 4 H-6Z" fill="#7c2d12"/>' + G(0, 0, '<path d="M0 0 C5 -4 4 -12 0 -20 C-4 -12 -5 -4 0 0Z" fill="url(#fh)"' + A("a-flick ob", i * .2, .9) + "/>")) + "</g>");
    }
    s += "</g>";
    /* sky lanterns rising */
    s += '<g class="lyr" data-depth="18">';
    for (i = 0; i < 18; i++) {
      var lx = f1(60 + r() * 1480), k = f1(.5 + r() * .8);
      s += G(lx, 760, "<g" + A("a-lantern", r() * 24, 18 + r() * 14) + '><g transform="scale(' + k + ')"><circle cy="-6" r="30" fill="url(#wh)"/><path d="M-12 -22 H12 L15 8 H-15Z" fill="url(#lan)"/><path d="M-6 8 H6" stroke="#ffb020" stroke-width="2"/></g></g>');
    }
    s += "</g>";
    /* foreground ghat with diyas */
    s += '<g class="lyr" data-depth="24"><path d="M0 760 H360 V780 H420 V820 H0Z M1600 760 H1240 V780 H1180 V820 H1600Z" fill="#0a0612"/>';
    for (i = 0; i < 14; i++) {
      var gx = i < 7 ? 30 + i * 48 : 1600 - 30 - (i - 7) * 48;
      s += G(gx, 760, '<circle cy="-8" r="22" fill="url(#wh)"' + A("a-pulse", i * .3, 2.4) + '/><path d="M-12 -2 Q0 8 12 -2Z" fill="#c2410c"/>' + G(2, -3, '<path d="M0 0 C5 -4 4 -12 0 -20 C-4 -12 -5 -4 0 0Z" fill="url(#fh)"' + A("a-flick ob", i * .17, .9) + "/>"));
    }
    s += "</g>";
    /* bunting across the top */
    s += '<g class="lyr" data-depth="30">';
    [[0, 0, 26], [0, 0, 60]].forEach(function (b, n) {
      s += '<path d="M-20 ' + (n * 30 - 6) + " Q400 " + (b[2] + n * 30 + 40) + " 800 " + (n * 30 + 4) + " T1620 " + (n * 30 - 6) + '" stroke="#fde68a" stroke-width="1.4" fill="none" opacity=".7"/>';
      for (var j = 0; j < 34; j++) {
        var x = j * 50 + n * 25, t = (x % 800) / 800, y = (n * 30 - 2) + 4 * t * (1 - t) * (b[2] + 40) * .5;
        s += G(x, f1(y), '<path d="M-12 0 H12 L0 26Z" fill="' + BRIGHT[(j + n * 3) % 8] + '"' + A("a-wind ot", j * .15, 2) + "/>");
      }
    });
    s += "</g>";
    /* marigold petals */
    for (i = 0; i < 36; i++) s += G(f1(r() * W), -20, "<g" + A("a-fall-big", r() * 16, 12 + r() * 10, "--dx:" + f1((r() - .5) * 200) + "px") + '><ellipse rx="6" ry="3" fill="' + (i % 3 ? "#f59e0b" : "#fb923c") + '"/></g>');
    return '<svg class="hero-art" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + s + "</svg>";
  }

  window.FestArt = { draw: draw, hero: hero, palettes: PAL };
})();
