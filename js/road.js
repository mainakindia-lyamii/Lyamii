/* The road on the Upcoming tour page: a painted landscape with kilometre stones, on a plain canvas.
   LyRoad(canvas, stones, o) draws it. A stone is {n: name, s: name in the local script, v: number, u: unit, land, look, mood, done, gar}. */
(function () {
  "use strict";
  var CAM = 1.5, NEAR = 5.4, GAP = 44, RW = 2.1, CX = 1.55, SX = 2.95, SH = 2.3, FAR = 250, ART = {};
  function rnd(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(a, b) { var h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
  function hex(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function css(c, a) { return a === undefined ? "rgb(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + ")" : "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + a + ")"; }
  function smooth(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }

  /* ---------- the kinds of country: three ridges, the ground beside the road, how high the hills are, what grows right and left ---------- */
  function L(r, g, amp, right, left, o) { var x = o || {}; x.r = r.map(hex); x.g = g.map(hex); x.amp = amp; x.R = right; x.L = left; return x; }
  var LAND = {
    plains: L(["#b4c9c4", "#98b79f", "#7da673"], ["#cfa972", "#a5ba50", "#e0c04a", "#86a94e"], [.1, .07, .045], "neem neem oak mustard mustard grass shrub neem", "mustard mustard grass shrub far mustard"),
    palm: L(["#a5cbc3", "#79b59b", "#479370"], ["#c58f5a", "#86bd50", "#5faa4c", "#95ca5c"], [.13, .09, .06], "palm palm palm shrub boug grass palm neem", "paddy paddy grass shrub palmfar paddy", { water: 1 }),
    tea: L(["#9cc0ca", "#69a493", "#429060"], ["#b97b4d", "#5ca543", "#43913d", "#7bba4c"], [.5, .34, .2], "oak tea tea tea oak tea shrub oak", "tea tea tea tea grass tea"),
    scrub: L(["#cdbdae", "#c0a588", "#ab9163"], ["#d6a76f", "#c6ab60", "#ada456", "#d2b570"], [.3, .2, .1], "khejri khejri shrub boug rock grass neem", "grass shrub grass rock khejrifar grass"),
    desert: L(["#e2c8a8", "#dfb383", "#dba164"], ["#e0b47c", "#e6bd7e", "#dcab6a", "#ebc98f"], [.13, .1, .08], "khejri shrub grass khejri grass", "grass grass shrub khejrifar", { soft: 1 }),
    pine: L(["#b4c9dc", "#7ba0ae", "#4a7f6f"], ["#ad8f6b", "#72a65b", "#5c9455", "#8dbb69"], [.62, .34, .18], "pine pine pine shrub pine rock grass", "grass shrub rock pinefar grass", { snow: 1 }),
    high: L(["#c0c8da", "#bfa59c", "#b08f77"], ["#bea588", "#bda683", "#ad9674", "#c8b592"], [.62, .4, .2], "poplar poplar rock flags chorten poplar rock", "rock grass rock grass rock", { snow: 1 }),
    jungle: L(["#a8c7b5", "#6aa281", "#437f58"], ["#bd8f5f", "#98aa4a", "#74a045", "#aeb95b"], [.2, .14, .11], "neem oak neem shrub neem oak grass", "grass grass shrub grass far shrub"),
    south: L(["#b3c8c8", "#aea58f", "#969466"], ["#c98f5c", "#95b34d", "#74a84a", "#c2ae60"], [.24, .16, .08], "palm neem rock shrub boug palm rock grass", "paddy grass rock shrub palmfar paddy")
  }, k0;
  for (k0 in LAND) { LAND[k0].R = LAND[k0].R.split(" "); LAND[k0].L = LAND[k0].L.split(" "); }
  /* the light: far from the trip it is a misty early morning, the day you land is a sunrise, the last day a sunset */
  function M(a, b, c, sx, sy, r, sun, tint) { return { t: hex(a), m: hex(b), h: hex(c), x: sx, y: sy, r: r, sun: hex(sun), tint: hex(tint) }; }
  var MOOD = { mist: M("#c6d5dc", "#e2e4df", "#f1e6d8", .6, 1.1, 40, "#fff3dc", "#dfe3ea"), dawn: M("#cfdcdc", "#f0dfc6", "#fad3a4", .6, .97, 56, "#fff0c4", "#f4e8dc"), rise: M("#f7d9ad", "#fbdca2", "#ffd07c", .6, .74, 64, "#fff6d2", "#ffeccb"), day: M("#a4d3df", "#cfe6e2", "#f5efd9", .9, .2, 30, "#fffbe6", "#ffffff"), eve: M("#f3cda9", "#f9c993", "#ffb978", .62, .82, 60, "#fff0c0", "#ffe2c4") };

  /* ---------- plants and things, each painted once and used many times ---------- */
  function dabs(c, r, n, rx, ry, cx, cy, sz, tones) {
    var i, a, q, x, y, t; for (i = 0; i < n; i++) { t = i / n; a = r() * 6.283; q = Math.sqrt(r()); x = cx + Math.cos(a) * q * rx - t * rx * .16; y = cy + Math.sin(a) * q * ry * (1 - t * .1) - t * ry * .24; c.fillStyle = tones[Math.min(tones.length - 1, t * tones.length | 0)]; c.beginPath(); c.ellipse(x, y, sz * (.7 + r() * .7), sz * (.4 + r() * .4), r() * 3, 0, 7); c.fill(); }
  }
  function limb(c, x0, y0, x1, y1, w0, w1, col) { c.strokeStyle = col; c.lineCap = "round"; var i, k; for (i = 0; i < 12; i++) { k = i / 12; c.lineWidth = w0 + (w1 - w0) * k; c.beginPath(); c.moveTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); k += 1 / 11; c.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k); c.stroke(); } }
  var PAINT = {
    palm: [8.6, .95, 420, function (c, h, r) {
      var lean = (r() - .5) * h * .3, top = -h * .7, i, k, x, y, px = 0, py = 0, w, A = [], a, L, n; for (i = 1; i <= 34; i++) { k = i / 34; x = lean * k * k; y = top * k; w = h * (.021 - .008 * k + (i < 4 ? .008 : 0)); limb(c, px, py, x, y, w * 2, w * 2, "#7d634b"); limb(c, px - w * .5, py, x - w * .5, y, w * .7, w * .7, "#b79a78"); c.strokeStyle = "rgba(60,40,25,.35)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + w * .5, x + w, y); c.stroke(); px = x; py = y; }
      for (i = 0; i < 15; i++) { A.push([-3.5 + i / 14 * 3.9 + (r() - .5) * .16, r()]); } A.sort(function (p, q) { return p[1] - q[1]; });
      A.forEach(function (f, i) { a = f[0]; L = h * (.3 + .05 * r()); var C = i < 5 ? ["#2c6540", "#377548"] : i < 11 ? ["#3f8447", "#569a4c"] : ["#5a9e49", "#93c45a"], X = function (t) { return px + Math.cos(a) * L * t; }, Y = function (t) { return py + Math.sin(a) * L * t * .82 + L * .52 * t * t; };
        for (n = 2; n < 26; n++) { var t = n / 26, x0 = X(t), y0 = Y(t), l = h * .085 * (Math.sin(Math.PI * Math.min(1, t * .9 + .12)) * .9 + .2), s; for (s = -1; s < 2; s += 2) { c.strokeStyle = C[n % 2]; c.lineWidth = h * .0056; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + Math.cos(a) * l * .5, y0 + s * l * .3, x0 + Math.cos(a) * l * .7, y0 + (s > 0 ? l : -l * .2)); c.stroke(); } }
        c.strokeStyle = C[1]; c.lineWidth = h * .007; c.beginPath(); c.moveTo(px, py); for (n = 1; n <= 12; n++) { c.lineTo(X(n / 12), Y(n / 12)); } c.stroke(); });
      for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#a77a35" : "#7f9a3a"; c.beginPath(); c.ellipse(px + (r() - .5) * h * .07, py + h * .025 + r() * h * .02, h * .014, h * .017, 0, 0, 7); c.fill(); }
    }],
    neem: [6.8, 1.15, 380, function (c, h, r) {
      limb(c, 0, 0, h * .02, -h * .42, h * .055, h * .034, "#6d5643"); limb(c, -h * .012, 0, 0, -h * .42, h * .016, h * .012, "#a08468"); limb(c, h * .015, -h * .34, -h * .2, -h * .56, h * .026, h * .012, "#6d5643"); limb(c, h * .015, -h * .36, h * .2, -h * .6, h * .024, h * .01, "#6d5643");
      var T = ["#2f6241", "#38704a", "#478352", "#5c9a55", "#7fb35d", "#a5c96c"], i; for (i = 0; i < 9; i++) { dabs(c, r, 260, h * (.15 + r() * .07), h * (.11 + r() * .05), (i % 5 - 2) * h * .155 + (r() - .5) * h * .08, -h * (.55 + (i > 4 ? .2 : 0) + r() * .08), h * .0135, T); }
    }],
    oak: [9, .5, 400, function (c, h, r) {
      limb(c, 0, 0, h * .01, -h * .8, h * .026, h * .009, "#8b7c6c"); limb(c, -h * .006, 0, 0, -h * .8, h * .008, h * .004, "#c3b6a4"); var i, y; for (i = 0; i < 11; i++) { y = .3 + i * .062; limb(c, 0, -h * y, (i % 2 ? 1 : -1) * h * .1 * (1.2 - y), -h * (y + .05), h * .008, h * .003, "#8b7c6c"); dabs(c, r, 110, h * .1 * (1.25 - y), h * .042, (i % 2 ? 1 : -1) * h * .05 * (1.1 - y), -h * (y + .06), h * .0085, ["#5b7f66", "#6d9474", "#8aae82", "#aec99a"]); }
    }],
    pine: [9.6, .56, 420, function (c, h, r) {
      limb(c, 0, 0, 0, -h * .94, h * .034, h * .006, "#5f4d40"); var i, k, y, w, s, n, x, q; for (i = 0; i < 24; i++) { k = i / 23; y = -h * (.1 + .86 * k); w = h * .25 * Math.pow(1 - k, .85) * (.84 + r() * .32) + h * .01; for (s = -1; s < 2; s += 2) {
        c.fillStyle = i % 2 ? "#2d5e49" : "#37705a"; c.beginPath(); c.moveTo(0, y - h * .028 * (1.2 - k)); c.quadraticCurveTo(s * w * .5, y - h * .006, s * w, y + w * .2); for (n = 6; n >= 0; n--) { q = n / 6.5; c.lineTo(s * w * q, y + w * .2 * q * q + h * (.02 + (n % 2) * .02) * (1.1 - k * .7)); } c.fill();
        for (n = 0; n < 12; n++) { x = (n + 1) / 12.5; c.strokeStyle = n % 3 === 1 ? "#7fae86" : "#4f8a6b"; c.lineWidth = h * .0045; c.beginPath(); c.moveTo(s * w * x * .8, y + w * .2 * x * x * .64 - h * .004); c.lineTo(s * w * x, y + w * .2 * x * x + h * .012); c.stroke(); } } }
    }],
    poplar: [8.6, .34, 380, function (c, h, r) { limb(c, 0, 0, 0, -h * .8, h * .026, h * .008, "#9c8c7a"); var i; for (i = 0; i < 9; i++) { dabs(c, r, 130, h * .075 * Math.sin((i + 1.6) / 11.5 * 3.14), h * .07, 0, -h * (.18 + i * .087), h * .009, ["#5a8a4e", "#74a254", "#97bd5c", "#c1d774"]); } }],
    khejri: [3.9, 1.5, 260, function (c, h, r) { limb(c, 0, 0, -h * .05, -h * .4, h * .05, h * .034, "#7a5f48"); limb(c, -h * .05, -h * .38, -h * .34, -h * .68, h * .03, h * .012, "#7a5f48"); limb(c, -h * .05, -h * .38, h * .3, -h * .7, h * .032, h * .012, "#7a5f48"); limb(c, -h * .04, -h * .4, h * .02, -h * .76, h * .026, h * .01, "#7a5f48"); var i; for (i = 0; i < 6; i++) { dabs(c, r, 170, h * .2, h * .075, (i - 2.5) * h * .19, -h * (.72 + (i % 2) * .1), h * .014, ["#5f7741", "#748b49", "#90a356", "#b3bf6e"]); } }],
    shrub: [1.25, 1.9, 150, function (c, h, r) { dabs(c, r, 150, h * .5, h * .3, -h * .25, -h * .3, h * .042, ["#40713f", "#558a47", "#79a653", "#a5c768"]); dabs(c, r, 150, h * .46, h * .38, h * .3, -h * .38, h * .042, ["#40713f", "#558a47", "#79a653", "#a5c768"]); }],
    boug: [2.1, 1.4, 200, function (c, h, r) { dabs(c, r, 170, h * .55, h * .36, 0, -h * .38, h * .034, ["#3e6f40", "#548a49", "#7da655"]); var i; for (i = 0; i < 5; i++) { dabs(c, r, 60, h * .2, h * .17, (i - 2) * h * .21, -h * (.42 + r() * .28), h * .03, ["#b32d68", "#d64a86", "#ee7ba8"]); } }],
    tea: [.98, 2.5, 150, function (c, h, r) { dabs(c, r, 210, h * 1.05, h * .4, 0, -h * .42, h * .055, ["#2c6a34", "#34783a", "#46903f"]); dabs(c, r, 210, h * 1.0, h * .13, 0, -h * .76, h * .045, ["#5fa844", "#83c14d", "#b0d95f"]); }],
    rock: [1.1, 2.2, 150, function (c, h, r) {
      function b(x, w, t) { var P = [[-1, 0], [-.96, -.34], [-.62, -.72], [-.2, -1], [.34, -.9], [.74, -.56], [1, -.2], [1.02, 0]].map(function (p, i) { return [x + p[0] * w * (.94 + r() * .1), p[1] * t * (i && i < 7 ? .86 + r() * .22 : 1)]; }); c.lineJoin = "round"; function f(a, col) { c.fillStyle = col; c.beginPath(); a.forEach(function (p, i) { c[i ? "lineTo" : "moveTo"](p[0], p[1]); }); c.closePath(); c.fill(); }
        f(P, "#9c8773"); f([P[0], P[1], P[2], P[3], [x - w * .1, -t * .56], [x - w * .34, 0]], "#c6b098"); f([P[2], P[3], P[4], [x + w * .12, -t * .66], [x - w * .1, -t * .56]], "#dccab2"); f([[x + w * .3, 0], [x + w * .42, -t * .42], P[5], P[6], P[7]], "#836f5e"); }
      b(h * .5, h * .55, h * .5); b(-h * .3, h * .7, h * .92); b(h * .1, h * .3, h * .26);
    }],
    grass: [.55, 2.2, 90, function (c, h, r) { var i, x; for (i = 0; i < 34; i++) { x = (r() - .5) * h * 1.8; c.strokeStyle = ["#7f9a45", "#a3b553", "#c6c76b"][i % 3]; c.lineWidth = h * .05; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + (r() - .5) * h * .3, -h * .5, x + (r() - .5) * h * .8, -h * (.5 + r() * .45)); c.stroke(); } }],
    mustard: [.95, 2.2, 140, function (c, h, r) { var i, x, y; for (i = 0; i < 44; i++) { x = (r() - .5) * h * 1.9; y = -h * (.5 + r() * .4); c.strokeStyle = i % 2 ? "#6d9140" : "#8bab4c"; c.lineWidth = h * .03; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (r() - .5) * h * .2, y); c.stroke(); c.fillStyle = i % 3 ? "#f2c71f" : "#ffe15a"; c.beginPath(); c.ellipse(x, y, h * .05, h * .07, 0, 0, 7); c.fill(); } }],
    paddy: [.62, 2.4, 100, function (c, h, r) { var i, x; for (i = 0; i < 60; i++) { x = (r() - .5) * h * 2; c.strokeStyle = ["#4f9c3f", "#74b848", "#a3d35c"][i % 3]; c.lineWidth = h * .04; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -h * .6, x + (r() - .5) * h * .5, -h * (.6 + r() * .35)); c.stroke(); } }],
    flags: [3.3, 1.7, 230, function (c, h) { limb(c, -h * .78, 0, -h * .78, -h * .92, h * .02, h * .016, "#7b6149"); limb(c, h * .78, 0, h * .78, -h * .86, h * .02, h * .016, "#7b6149"); var i, k, x, y, C = ["#2f6fb5", "#f4f1e6", "#cf3a35", "#3f9a55", "#f0bd2c"], q; for (q = 0; q < 2; q++) { c.strokeStyle = "#8d7a66"; c.lineWidth = 1; for (i = 0; i < 14; i++) { k = (i + .5) / 14; x = -h * .78 + h * 1.56 * k; y = -h * (.92 - .06 * k - q * .2) + h * .2 * (1 - Math.pow(2 * k - 1, 2)); c.fillStyle = C[(i + q * 2) % 5]; c.fillRect(x - h * .044, y, h * .088, h * .105); } } }],
    chorten: [3.2, .62, 230, function (c, h) { function b(w, y, t, a) { c.fillStyle = "#d8cdbb"; c.fillRect(-w * h, -(y + t) * h, 2 * w * h, t * h); c.fillStyle = a || "#fbf7ec"; c.fillRect(-w * h, -(y + t) * h, 1.35 * w * h, t * h); } b(.28, 0, .16); b(.24, .16, .05, "#e9c25a"); b(.22, .21, .06); b(.18, .27, .05); c.fillStyle = "#d8cdbb"; c.beginPath(); c.ellipse(0, -h * .42, h * .16, h * .13, 0, 0, 7); c.fill(); c.fillStyle = "#fbf7ec"; c.beginPath(); c.ellipse(-h * .025, -h * .425, h * .13, h * .12, 0, 0, 7); c.fill(); b(.05, .54, .06); c.fillStyle = "#d9a02d"; c.beginPath(); c.moveTo(-h * .045, -h * .6); c.lineTo(0, -h * .88); c.lineTo(h * .045, -h * .6); c.fill(); }]
  };
  function art(t, v) {
    var id = t + v, p, c, x, k; if (ART[id]) { return ART[id]; } p = PAINT[t]; k = p[2]; c = document.createElement("canvas"); c.width = Math.ceil(k * p[1] * 1.12) + 8; c.height = Math.ceil(k * 1.06) + 6; x = c.getContext("2d"); x.translate(c.width / 2, c.height - 4); p[3](x, k, rnd(v * 977 + t.length * 31 + t.charCodeAt(0)));
    return (ART[id] = { c: c, h: p[0], k: p[0] / k, w: c.width });
  }

  /* ---------- a famous outline on the horizon ---------- */
  var LOOK = {
    taj: "M-60 0V-9H-34V-34H-22V-40C-31-54-13-66 0-80 13-66 31-54 22-40V-34H34V-9H60V0ZM-1-79h2v-9h-2ZM-31-34C-37-42-28-46-26-50-24-46-15-42-21-34ZM21-34C15-42 24-46 26-50 28-46 37-42 31-34ZM-66 0V-52L-63-60-60-52V0ZM60 0V-52L63-60 66-52V0Z",
    fort: "M-90 0V-22H-78V-34H-74V-38H-60V-34H-56V-26H-34V-46H-30V-52C-30-58-24-60-23-64-22-60-16-58-16-52V-46H-12V-34H14V-58H18V-64C18-71 26-73 27-78 28-73 36-71 36-64V-58H40V-30H60V-40H76V-22H90V0Z",
    gopuram: "M-24.0 0L-24.0 -21.3L-25.6 -21.3L-25.6 -22.9L-21.9 -21.3L-21.9 -30.4L-23.5 -30.4L-23.5 -32.0L-19.7 -30.4L-19.7 -39.5L-21.3 -39.5L-21.3 -41.1L-17.6 -39.5L-17.6 -48.6L-19.2 -48.6L-19.2 -50.2L-15.5 -48.6L-15.5 -57.8L-17.1 -57.8L-17.1 -59.4L-13.4 -57.8L-13.4 -66.9L-15.0 -66.9L-15.0 -68.5L-11.2 -66.9L-11.2 -76.0L-12.8 -76.0L-12.8 -77.6L-8.6 -77.6C-8.6 -86.6 8.6 -86.6 8.6 -77.6L12.8 -77.6L12.8 -76.0L11.2 -76.0L11.2 -66.9L15.0 -68.5L15.0 -66.9L13.4 -66.9L13.4 -57.8L17.1 -59.4L17.1 -57.8L15.5 -57.8L15.5 -48.6L19.2 -50.2L19.2 -48.6L17.6 -48.6L17.6 -39.5L21.3 -41.1L21.3 -39.5L19.7 -39.5L19.7 -30.4L23.5 -32.0L23.5 -30.4L21.9 -30.4L21.9 -21.3L25.6 -22.9L25.6 -21.3L24.0 -21.3L24.0 0.0L24.0 0ZM-5.9 -83.6V-89.6H-4.5V-83.6ZM-2.4 -83.6V-89.6H-1.0V-83.6ZM1.0 -83.6V-89.6H2.4V-83.6ZM4.5 -83.6V-89.6H5.9V-83.6ZM47.0 0L47.0 -14.4L45.4 -14.4L45.4 -16.0L48.9 -14.4L48.9 -21.8L47.3 -21.8L47.3 -23.4L50.7 -21.8L50.7 -29.2L49.1 -29.2L49.1 -30.8L52.6 -29.2L52.6 -36.6L51.0 -36.6L51.0 -38.2L54.4 -36.6L54.4 -44.0L52.8 -44.0L52.8 -45.6L56.6 -45.6C56.6 -54.6 67.4 -54.6 67.4 -45.6L71.2 -45.6L71.2 -44.0L69.6 -44.0L69.6 -36.6L73.0 -38.2L73.0 -36.6L71.4 -36.6L71.4 -29.2L74.9 -30.8L74.9 -29.2L73.3 -29.2L73.3 -21.8L76.7 -23.4L76.7 -21.8L75.1 -21.8L75.1 -14.4L78.6 -16.0L78.6 -14.4L77.0 -14.4L77.0 0.0L77.0 0ZM58.1 -51.6V-57.6H59.5V-51.6ZM60.2 -51.6V-57.6H61.6V-51.6ZM62.4 -51.6V-57.6H63.8V-51.6ZM64.5 -51.6V-57.6H65.9V-51.6ZM-70 0V-13H-24V0ZM24 0V-13H48V0Z",
    shikhara: "M-34 0V-22H-28C-28-40-18-52-14-58H-17V-61H17V-58H14C18-52 28-40 28-22H34V0ZM-10-61C-10-68 10-68 10-61ZM-1-66H1V-78H-1ZM34 0V-18H40C41-28 46-34 50-38 54-34 59-28 60-18H66V0ZM-66 0V-16H-34V0Z",
    church: "M-34 0V-64H-36V-68H-14V-64H-16V-46H-10L0-58 10-46H16V-64H14V-68H36V-64H34V0ZM-1-57H1V-66H-1ZM-3-63H3V-61H-3ZM-34-68L-25-78-16-68ZM16-68L25-78 34-68ZM34 0V-26H64V0Z",
    gompa: "M-60 0V-14H-50V-26H-36V-42H-22V-56H22V-44H34V-28H48V-14H62V0ZM-24-56V-60H24V-56ZM-38-42V-45H-22V-42ZM22-44V-47H36V-44ZM-4-60V-68H4V-60Z",
    boat: "M-70-6C-40 4 40 4 70-12 62 4 52 8 0 8-52 8-64 4-70-6ZM-44-4C-46-30-26-36 0-36 28-36 44-30 42-6ZM46-8C46-22 50-26 56-26V-10Z",
    char: "M-30 0V-46H30V0H12V-14C12-26-12-26-12-14V0ZM-36 0V-70H-28V0ZM28 0V-70H36V0ZM-37-70C-37-78-27-78-27-70ZM27-70C27-78 37-78 37-70ZM-30-46V-52H30V-46Z"
  }, PATH = {};
  function look(k) { return PATH[k] || (PATH[k] = new Path2D(LOOK[k])); }

  /* ---------- a kilometre stone, painted by hand like the ones along Indian roads ---------- */
  var F = '"Anek Latin","Plus Jakarta Sans",system-ui,sans-serif', IND = '"Anek Devanagari","Anek Malayalam","Anek Tamil","Anek Bangla","Anek Telugu","Anek Kannada","Anek Gujarati","Anek Odia","Anek Gurmukhi","Noto Nastaliq Urdu",system-ui,sans-serif';
  function fitText(c, t, w, s, f) { do { c.font = f(s); s -= 2; } while (s > 20 && c.measureText(t).width > w); return s + 2; }
  function stone(q) {
    var W = 470, H = 730, c = document.createElement("canvas"), x = c.getContext("2d"), r = rnd(q.n.length * 71 + String(q.v).length * 13 + 5), i, a, b, L0 = 46, R0 = 452, top = 14, base = 716, rad = (R0 - L0) / 2, cap = 262, g; c.width = W; c.height = H;
    function face(dx, dy) { x.beginPath(); x.moveTo(L0 + dx, base + dy); x.lineTo(L0 + dx, top + rad + dy); x.ellipse(L0 + rad + dx, top + rad + dy, rad, rad * .94, 0, Math.PI, 0); x.lineTo(R0 + dx, base + dy); x.closePath(); }
    var Y = q.done ? ["#2f9150", "#1f6b39", "#fff"] : ["#f6bd1c", "#c48c0c", "#1c1911"];
    for (i = 38; i > 0; i -= 2) { face(-i, i * .1); g = x.createLinearGradient(0, cap - 2, 0, cap); g.addColorStop(0, Y[1]); g.addColorStop(1, i > 30 ? "#b9ae98" : "#cbc1ab"); x.fillStyle = g; x.fill(); }
    x.save(); face(0, 0); x.clip(); x.fillStyle = "#f8f4e8"; x.fillRect(0, 0, W, H); x.fillStyle = Y[0]; x.fillRect(0, 0, W, cap); x.fillStyle = "rgba(30,25,15,.8)"; x.fillRect(0, cap, W, 5);
    g = x.createLinearGradient(L0, 0, R0, 0); g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(.35, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(70,45,10,.16)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (i = 0; i < 300; i++) { x.fillStyle = r() < .5 ? "rgba(90,70,40,.13)" : "rgba(255,255,255,.3)"; x.beginPath(); x.ellipse(r() * W, r() * H, 1 + r() * 2.6, 1 + r() * 2, 0, 0, 7); x.fill(); }
    for (i = 0; i < 90; i++) { b = r(); x.fillStyle = "rgba(160,100,55," + (.05 + .12 * r()) + ")"; x.beginPath(); x.ellipse(r() * W, base - b * b * 120, 6 + r() * 16, 3 + r() * 9, 0, 0, 7); x.fill(); }
    g = x.createLinearGradient(0, base - 110, 0, base); g.addColorStop(0, "rgba(165,105,60,0)"); g.addColorStop(1, "rgba(165,105,60,.45)"); x.fillStyle = g; x.fillRect(0, base - 110, W, 110); x.restore();
    face(0, 0); x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 3; x.stroke();
    var mid = L0 + rad, up = q.n.toUpperCase(), two; x.textAlign = "center"; x.textBaseline = "alphabetic";
    if (q.s) { x.fillStyle = Y[2]; a = fitText(x, q.s, /[\u0600-\u06ff]/.test(q.s) ? 210 : 300, /[\u0600-\u06ff]/.test(q.s) ? 74 : 92, function (s) { return "700 " + s + "px " + IND; }); x.fillText(q.s, mid, cap - 56 + a * .12); } else { x.fillStyle = Y[2]; x.font = "800 66px " + F; x.fillText("LYAMII", mid, cap - 62); }
    x.fillStyle = "#1c1911"; x.font = "800 condensed 84px " + F; two = x.measureText(up).width > 470 && up.indexOf(" ") > 0;
    if (two) { b = up.split(" "); a = b.pop(); b = b.join(" "); i = Math.min(fitText(x, b, 356, 58, nm), fitText(x, a, 356, 58, nm)); x.font = nm(i); x.fillText(b, mid, cap + 62); x.fillText(a, mid, cap + 62 + i * .92); } else { i = fitText(x, up, 356, 84, nm); x.fillText(up, mid, cap + 84 - (84 - i) * .3); }
    function nm(s) { return "800 condensed " + s + "px " + F; }
    a = String(q.v); i = fitText(x, a, 340, two ? 196 : 222, function (s) { return "800 " + s + "px " + F; }); x.fillText(a, mid, base - 128); x.font = "700 62px " + F; x.fillText(q.u, mid, base - 62);
    if (q.done) { x.strokeStyle = "#fff"; x.lineWidth = 13; x.lineCap = x.lineJoin = "round"; x.beginPath(); x.moveTo(mid - 26, 82); x.lineTo(mid - 7, 101); x.lineTo(mid + 28, 60); x.stroke(); }
    /* marigolds, for the day you arrive: over the top and down both sides */
    if (q.gar) { var P = []; for (i = 0; i <= 34; i++) { a = Math.PI * (1 + i / 34); P.push([mid + Math.cos(a) * rad, top + rad + Math.sin(a) * rad * .92 + 2]); } for (i = 1; i < 13; i++) { P.unshift([L0 + 3 - Math.sin(i) * 3, top + rad + i * 19]); P.push([R0 - 3 + Math.sin(i) * 3, top + rad + i * 19]); }
      P.forEach(function (p, i) { var k, n = 16 + r() * 4, T = [["#d95f0c", "#f58a1f", "#ffb552"], ["#dba000", "#f7c51e", "#ffe477"]][i % 2]; for (k = 0; k < 11; k++) { x.fillStyle = T[k / 3.7 | 0]; x.beginPath(); x.arc(p[0] + Math.cos(k * 2.4) * n * .5 * (1 - k / 12), p[1] + Math.sin(k * 2.4) * n * .5 * (1 - k / 12), n * (.7 - k * .05), 0, 7); x.fill(); } }); }
    return c;
  }

  /* ---------- the road's own bends and rises ---------- */
  function X(s) { return 9 * Math.sin(s / 47) + 3.4 * Math.sin(s / 21 + 1.3); } function X1(s) { return 9 / 47 * Math.cos(s / 47) + 3.4 / 21 * Math.cos(s / 21 + 1.3); }
  function Y(s) { return .8 * Math.sin(s / 31 + .6) + .35 * Math.sin(s / 13); } function Y1(s) { return .8 / 31 * Math.cos(s / 31 + .6) + .35 / 13 * Math.cos(s / 13); }
  function noise(x, s) { var i = Math.floor(x), f = x - i, a = hash(i, s), b = hash(i + 1, s); f = f * f * (3 - 2 * f); return a + (b - a) * f; }
  function ridge(x, s, soft) { return soft ? noise(x, s) * .75 + noise(x * 2.1, s + 1) * .25 : noise(x, s) * .54 + noise(x * 2.3, s + 1) * .27 + noise(x * 5.1, s + 2) * .12 + noise(x * 11, s + 3) * .07; }

  window.LyRoad = function (cv, S, o) {
    var c = cv.getContext("2d"), W = 0, H = 0, D = 1, hz = 0, vx = 0, fo = 0, small = false, pos = 0, at = 0, raf = 0, slow = 0, IMG = [], grain = null, DZ = [], z, still = o.still, dead = false, moving = false;
    for (z = FAR; z > 2.6; z *= z > 60 ? .9 : z > 14 ? .93 : .955) { DZ.push(z); } DZ.push(2.6);
    S.forEach(function (q, i) { q.at = i * GAP + 30; }); function rest(i) { return S[i].at - NEAR; } pos = rest(0);
    function where(s) { var i = Math.max(0, Math.min(S.length - 1, Math.floor((s - 30) / GAP))), j = Math.min(S.length - 1, i + 1), k = smooth(((s - 30) / GAP - i - .46) / .46); if (s < 30) { k = 0; } return [i, j, k]; }
    function land(s) { var w = where(s); return hash(Math.floor(s / 3), 9) > w[2] ? LAND[S[w[0]].land] : LAND[S[w[1]].land]; }
    function size() {
      var r = cv.parentNode.getBoundingClientRect(), g = o.ground(), low = o.low ? o.low() : 0; W = r.width; H = r.height; D = Math.min(2, window.devicePixelRatio || 1); if (!W || !H) { return; } cv.width = Math.round(W * D); cv.height = Math.round(H * D); small = W < 640; hz = H - g - low; vx = W * (small ? .41 : .6); fo = small ? Math.min(560, W * 1.36) : Math.max(640, Math.min(780, W * .74));
      CAMP = g * 1.17 / fo; draw();
    }
    var CAMP = .35;
    function side(x) { return small ? 1 : .46 + .94 * smooth((x / W - .34) / .5); }
    function img(i) { return IMG[i] || (IMG[i] = stone(S[i])); }
    function draw() {
      if (!W || dead) { return; } var t0 = performance.now(), q0 = slow > 6 && moving ? Math.min(1, D) : D; if (cv.width !== Math.round(W * q0)) { cv.width = Math.round(W * q0); cv.height = Math.round(H * q0); } c.setTransform(q0, 0, 0, q0, 0, 0); var w = where(pos + NEAR), A = S[w[0]], B = S[w[1]], k = w[2], m0 = MOOD[A.mood], m1 = MOOD[B.mood], la = LAND[A.land], lb = LAND[B.land], g, i, j, x, y, tilt = X1(pos), sky = { t: mix(m0.t, m1.t, k), m: mix(m0.m, m1.m, k), h: mix(m0.h, m1.h, k) }, haze = sky.h, tint = mix(m0.tint, m1.tint, k);
      g = c.createLinearGradient(0, 0, 0, hz + 6); g.addColorStop(0, css(sky.t)); g.addColorStop(.55, css(sky.m)); g.addColorStop(1, css(sky.h)); c.fillStyle = g; c.fillRect(0, 0, W, H);
      /* sun and thin morning clouds */
      var sx = W * (m0.x + (m1.x - m0.x) * k), sy = hz * (m0.y + (m1.y - m0.y) * k), sr = (m0.r + (m1.r - m0.r) * k) * (small ? .7 : 1), sc = mix(m0.sun, m1.sun, k); if (small) { sy = Math.max(sy, hz - 96); sx = Math.min(sx, W * .84); }
      g = c.createRadialGradient(sx, sy, sr * .6, sx, sy, sr * 5); g.addColorStop(0, css(sc, .75)); g.addColorStop(1, css(sc, 0)); c.fillStyle = g; c.fillRect(0, 0, W, hz + 20); c.fillStyle = css(sc); c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.fill();
      c.fillStyle = "rgba(255,255,255,.3)"; for (i = 0; i < 7; i++) { x = ((hash(i, 40) * 1.4 - tilt * .35 + i * .13) % 1.3 + 1.3) % 1.3 * W - W * .12; y = hz * (.52 + hash(i, 41) * .34); c.beginPath(); c.ellipse(x, y, W * (.06 + hash(i, 42) * .11), 3 + hash(i, 43) * 5, 0, 0, 7); c.fill(); }
      /* three ridges; lower on the left, where the words stand */
      for (i = 0; i < 3; i++) {
        var amp = (la.amp[i] + (lb.amp[i] - la.amp[i]) * k) * Math.min(small ? 150 : 420, hz), sf = [.004, .0062, .009][i], sh = pos * [.35, .8, 1.7][i] + tilt * W * [.5, .72, .9][i], col = mix(la.r[i], lb.r[i], k), pts = [], soft = k < .5 ? la.soft : lb.soft; col = mix(col, haze, [.42, .26, .1][i]);
        c.beginPath(); c.moveTo(0, hz + 30); for (x = 0; x <= W + 6; x += 6) { y = hz + 4 - amp * (.18 + ridge((x + sh) * sf, 20 + i * 7, soft)) * side(x); pts.push(y); c.lineTo(x, y); } c.lineTo(W, hz + 30); c.closePath(); g = c.createLinearGradient(0, hz - amp, 0, hz + 8); g.addColorStop(0, css(col)); g.addColorStop(1, css(mix(col, haze, [.6, .42, .25][i]))); c.fillStyle = g; c.fill();
        if (i === 0) { /* snow on the highest tops */ var sn = (la.snow || 0) * (1 - k) + (lb.snow || 0) * k; if (sn > .02) { c.save(); c.clip(); c.globalAlpha = sn; c.fillStyle = "#fdfbf6"; c.beginPath(); c.moveTo(0, 0); for (j = 0; j < pts.length; j++) { x = j * 6; c.lineTo(x, Math.min(hz - amp * .52 * side(x), pts[j] + amp * .3) + (noise((x + sh) * .05, 77) - .5) * amp * .34); } c.lineTo(W + 6, 0); c.fill(); c.restore(); } }
        if (i === 1) { [w[0], w[1]].forEach(function (u, n) { var q = S[u], v = n ? k : 1 - k, sc2, lx; if (!q.look || (n && w[0] === w[1]) || v < .03) { return; } sc2 = small ? .8 : 1.25; lx = (small ? W * .3 : W * .585) - (pos - rest(u)) * 3 + (tilt - X1(rest(u))) * -W * .5; c.save(); c.globalAlpha = smooth(v * 1.4 - .3); c.translate(lx, hz - amp * .18 - 6); c.scale(sc2, sc2); c.fillStyle = css(mix(hex(q.look === "taj" || q.look === "church" ? "#fdf8ee" : "#a07f74"), haze, q.look === "taj" || q.look === "church" ? .12 : .34)); c.fill(look(q.look)); c.restore(); }); }
      }
      g = c.createLinearGradient(0, hz - 60, 0, hz + 26); g.addColorStop(0, css(haze, 0)); g.addColorStop(1, css(haze, .62)); c.fillStyle = g; c.fillRect(0, hz - 60, W, 90);
      ground(haze, sky); things(haze);
      c.globalCompositeOperation = "multiply"; c.fillStyle = css(tint); c.fillRect(0, hz - 10, W, H - hz + 10); if (grain) { c.globalAlpha = .5; c.fillStyle = grain; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } c.globalCompositeOperation = "source-over"; if (moving && performance.now() - t0 > 13) { slow++; }
    }
    /* a point beside the road: u metres from its middle, dz metres ahead */
    function px(u, dz) { var s = pos + dz; return vx + (X(s) - X(pos) - X1(pos) * dz + u - CX) * fo / dz; }
    function py(dz) { var s = pos + dz; return hz - (Y(s) - Y(pos) - .85 * Y1(pos) * dz - CAMP * NEAR * .81) * fo / dz; }
    var EDGE = [[RW, 0], [RW + .9, 1], [6.5, 2], [14, 3], [32, 1], [80, 2], [900, 2]];
    function fog(dz) { return 1 - Math.exp(-dz / 85); }
    function ground(haze, sky) {
      var i, j, a, b, ya, yb, f, s, la, q, w, k, C, x0, x1, x2, x3; c.fillStyle = css(mix(LAND[S[where(pos + FAR)[1]].land].g[2], haze, .8)); c.fillRect(0, hz + 2, W, H);
      for (i = 0; i < DZ.length - 1; i++) {
        a = DZ[i]; b = DZ[i + 1]; ya = py(a); yb = py(b) + 1; if (yb < hz - 40 || ya > H) { continue; } s = pos + (a + b) / 2; f = fog((a + b) / 2) * .9; w = where(s); k = w[2]; la = LAND[S[w[0]].land]; q = LAND[S[w[1]].land]; C = la.g.map(function (z, n) { return mix(mix(z, q.g[n], k), haze, f); }); var wat = (la.water || 0) * (1 - k) + (q.water || 0) * k;
        for (j = EDGE.length - 1; j > 0; j--) { [1, -1].forEach(function (d) { var col = C[EDGE[j - 1][1]]; if (wat > .3 && d < 0 && j === 5) { col = mix(col, mix(sky.m, [120, 180, 190], .35), Math.min(1, wat * 1.3 - .3)); } x0 = px(EDGE[j][0] * d, a); x1 = px(EDGE[j][0] * d, b); x2 = px(EDGE[j - 1][0] * d, b); x3 = px(EDGE[j - 1][0] * d, a); if (Math.max(x0, x1, x2, x3) < 0 || Math.min(x0, x1, x2, x3) > W) { return; } c.fillStyle = css(col); c.beginPath(); c.moveTo(x0, ya); c.lineTo(x1, yb); c.lineTo(x2 + d * -1, yb); c.lineTo(x3 + d * -1, ya); c.fill(); }); }
        c.fillStyle = css(mix(mix([122, 118, 122], sky.m, .12), haze, f)); c.beginPath(); c.moveTo(px(-RW, a), ya); c.lineTo(px(-RW, b), yb); c.lineTo(px(RW, b), yb); c.lineTo(px(RW, a), ya); c.fill();
        /* the painted edge */ if (a < 120) { c.fillStyle = css(mix([246, 241, 228], haze, f), .85); [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(px(d * (RW - .22), a), ya); c.lineTo(px(d * (RW - .22), b), yb); c.lineTo(px(d * (RW - .13), b), yb); c.lineTo(px(d * (RW - .13), a), ya); c.fill(); }); }
      }
      /* the dashed line */
      for (s = Math.ceil((pos + 100) / 5) * 5; s > pos + 1; s -= 5) { a = s + 2.4 - pos; b = Math.max(2.6, s - pos); if (a < 2.8) { continue; } f = fog(a) * .9; c.fillStyle = css(mix([250, 246, 236], haze, f)); c.beginPath(); c.moveTo(px(-.07, a), py(a)); c.lineTo(px(-.07, b), py(b)); c.lineTo(px(.07, b), py(b)); c.lineTo(px(.07, a), py(a)); c.fill(); }
    }
    function put(p, u, dz, m, a) { var h = p.h * (m || 1), q = fo / dz, x = px(u, dz), y = py(dz), w = p.w * p.k * (m || 1) * q, t = p.c.height * p.k * (m || 1) * q; if (x + w / 2 < 0 || x - w / 2 > W) { return; } c.globalAlpha = Math.max(.16, 1 - .82 * fog(dz)) * (a ? Math.max(0, Math.min(1, (dz - 13) / 9)) : Math.min(1, (dz - 2.6) / 1.2)); c.drawImage(p.c, x - w / 2, y - t + 4 * p.k * q, w, t); return h; }
    function things() {
      var st = 1.75, n = Math.floor((pos + 150) / st), e = Math.ceil((pos + 2.7) / st), si = S.length - 1, r, l, t, dz, u, v, q, y, sh; c.save();
      for (; n >= e; n--) {
        dz = n * st - pos; while (si >= 0 && S[si].at - pos > dz) { q = S[si].at - pos; if (q > 2.7 && q < 210) { post(si, q); } si--; }
        l = land(n * st); r = hash(n, 1); if (dz > 3) { t = l.R[hash(n, 2) * l.R.length | 0]; v = hash(n, 3) * 3 | 0; sh = PAINT[t][0] < 2.2; u = sh ? 4.4 + hash(n, 4) * 9 : 6.4 + hash(n, 4) * 16; if (small && !sh) { u += 1.5; } if (r < (l.soft ? .45 : .86)) { put(art(t, v), u, dz, .85 + hash(n, 5) * .35); } if (t === "tea" || hash(n, 6) < .35) { t = t === "tea" ? "tea" : "grass"; put(art(t, v), u + (t === "tea" ? 3.2 : -1.2), dz + .4); } }
        if (dz > 3 && hash(n, 11) < .92) { t = l.L[hash(n, 12) * l.L.length | 0]; v = hash(n, 13) * 3 | 0; u = -(3.6 + hash(n, 14) * 15); if (/far$/.test(t) || t === "far") { t = t === "far" ? "neem" : t.replace("far", ""); if (dz > 12) { put(art(t, v), -34 - hash(n, 14) * 40, dz, .5); } } else { q = !small; put(art(t, v), u, dz, .9 + hash(n, 15) * .3, q); if (t === "tea" || t === "mustard" || t === "paddy") { put(art(t, (v + 1) % 3), u - 3.4, dz, 1, q); put(art(t, (v + 2) % 3), u - 7.2, dz + .3, 1, q); } } }
      }
      while (si >= 0) { q = S[si].at - pos; if (q > 2.7) { post(si, q); } si--; } c.restore(); c.globalAlpha = 1;
    }
    function post(i, dz) {
      var q = fo / dz, h = SH * q, w = h * 470 / 730, x = px(SX, dz), y = py(dz); if (x - w > W || x + w < 0) { return; } c.globalAlpha = .28 * (1 - fog(dz)) * Math.min(1, (dz - 2.7) * 2); c.fillStyle = "#2c2416"; c.beginPath(); c.ellipse(x + w * .42, y - h * .008, w * .72, h * .035, -.05, 0, 7); c.fill();
      c.globalAlpha = Math.max(.35, 1 - .7 * fog(dz)) * Math.min(1, (dz - 2.7) / .9); c.drawImage(img(i), x - w * .53, y - h * .982, w, h); if (dz < 60) { put(art("grass", 0), SX - .72, dz - .05, .62); put(art("grass", 1), SX + .62, dz - .06, .7); }
    }
    function go(i, now, done) {
      cancelAnimationFrame(raf); at = i; var a = pos, b = rest(i), t0 = 0, T; if (now || still || Math.abs(a - b) < .01) { pos = b; moving = false; draw(); if (done) { done(); } return; } T = Math.min(3400, 900 + Math.abs(b - a) * 19); moving = true;
      raf = requestAnimationFrame(function f(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / T), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; pos = a + (b - a) * e; if (k >= 1) { moving = false; } draw(); if (k < 1) { raf = requestAnimationFrame(f); } else if (done) { done(); } });
    }
    /* paper grain */
    (function () { var t = document.createElement("canvas"), x = t.getContext("2d"), d, i, r = rnd(7), v; t.width = t.height = 160; d = x.createImageData(160, 160); for (i = 0; i < d.data.length; i += 4) { v = 232 + r() * 23 | 0; d.data[i] = d.data[i + 1] = v; d.data[i + 2] = v - 3; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); grain = c.createPattern(t, "repeat"); })();
    /* drag along the road */
    var G = null; cv.addEventListener("pointerdown", function (e) { if (e.button) { return; } G = { x: e.clientX, p: pos, m: 0 }; });
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    function mv(e) { if (!G) { return; } var d = G.x - e.clientX; if (!G.m && Math.abs(d) < 6) { return; } if (!G.m) { G.m = 1; moving = true; cancelAnimationFrame(raf); cv.classList.add("drag"); G.p = pos; } pos = Math.max(rest(0) - 3, Math.min(rest(S.length - 1) + 2, G.p + d * (small ? .16 : .1))); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    function up(e) { if (!G) { return; } var g = G, i; G = null; cv.classList.remove("drag"); if (!g.m) { return; } i = Math.round((pos - rest(0)) / GAP); if (i === at && Math.abs(pos - rest(at)) > 5) { i += pos > rest(at) ? 1 : -1; } i = Math.max(0, Math.min(S.length - 1, i)); if (i !== at) { o.pick(i); } else { go(i); } if (e && e.type === "pointercancel") { go(i); } }
    size();
    return { go: go, size: size, draw: draw, paint: function (i) { IMG[i] = null; draw(); }, repaint: function () { IMG = []; draw(); }, from: function (m) { pos = rest(at) - m; }, end: function () { dead = true; cancelAnimationFrame(raf); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); } };
  };
})();
