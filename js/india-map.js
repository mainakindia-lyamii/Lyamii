/* Lyamii: interactive 3D relief map of India.
   Self-contained (no libraries). Draws a stylised terrain with a canvas, adds clickable
   landmark pins and a details panel. Landmarks live in data/landmarks.js. */
(function () {
  "use strict";
  var LM = window.LYAMII_LANDMARKS || [], TL = window.LYAMII_TOURLINKS || {};
  var stage = document.getElementById("im-stage");
  if (!stage || !LM.length) { return; }
  var canvas = document.getElementById("im-canvas"), ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) { stage.classList.add("im-nocanvas"); return; }

  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CATS = {
    heritage: { name: "Heritage & Culture", color: "#f2b84b" },
    spiritual: { name: "Spiritual & Pilgrimage", color: "#b58cf0" },
    wildlife: { name: "Wildlife & Nature", color: "#5ed08a" },
    beach: { name: "Beaches & Backwaters", color: "#43c8e6" },
    mountain: { name: "Mountains & Landscapes", color: "#7fa8ff" }
  };

  /* ---------- geometry ---------- */
  var LON0 = 83, LAT0 = 21, COSL = Math.cos(22 * Math.PI / 180), HZ = 2.7, TH = 0.7;
  function wx(lon) { return (lon - LON0) * COSL; }
  function wy(lat) { return lat - LAT0; }

  var OUT = [[73.60,36.85],[74.30,37.02],[74.90,37.12],[75.45,36.95],[76.05,36.62],[76.55,36.20],[77.10,35.85],[77.75,35.55],[78.35,35.50],[78.65,35.95],[79.20,36.05],[79.85,35.70],[80.25,35.25],[80.30,34.60],[79.95,34.00],[79.45,33.45],[79.35,32.90],[79.10,32.55],[78.75,32.40],[78.65,32.05],[78.75,31.60],[78.85,31.15],[79.10,30.95],[79.60,30.95],[80.10,30.75],[80.50,30.45],[80.25,30.00],[80.10,29.65],[80.20,29.15],[80.55,28.80],[81.05,28.45],[81.50,28.10],[82.30,27.75],[83.20,27.40],[83.80,27.35],[84.50,27.05],[85.30,26.80],[86.00,26.62],[86.80,26.43],[87.50,26.40],[88.15,26.55],[88.05,26.85],[88.00,27.15],[88.05,27.55],[88.20,27.85],[88.35,27.95],[88.75,28.10],[88.95,27.85],[88.85,27.45],[88.90,27.20],[88.95,26.90],[89.50,26.72],[90.20,26.85],[90.90,26.78],[91.60,26.82],[92.05,26.90],[91.80,27.15],[91.62,27.60],[91.95,27.80],[92.45,27.95],[92.70,28.15],[93.20,28.50],[94.00,29.00],[94.55,29.30],[95.30,29.30],[95.95,29.15],[96.45,28.65],[96.85,28.30],[97.30,28.20],[97.35,27.90],[97.05,27.55],[96.60,27.30],[96.00,27.20],[95.50,26.90],[95.15,26.55],[94.95,26.10],[94.65,25.55],[94.60,25.10],[94.25,24.60],[94.10,24.20],[93.75,23.75],[93.45,23.40],[93.30,22.95],[93.05,22.45],[92.85,22.00],[92.35,22.45],[92.25,23.05],[91.95,23.00],[91.45,22.95],[91.15,23.45],[91.15,24.05],[91.60,24.15],[92.05,24.40],[92.25,24.80],[92.00,25.00],[91.55,25.15],[90.80,25.15],[90.10,25.20],[89.85,25.30],[89.85,25.85],[89.85,26.10],[89.45,26.20],[89.05,26.35],[88.65,26.35],[88.55,26.05],[88.45,25.65],[88.30,25.25],[88.45,24.90],[88.15,24.55],[88.35,24.20],[88.75,24.15],[88.70,23.75],[88.85,23.35],[88.80,22.95],[88.70,22.55],[88.95,22.25],[89.05,21.85],[88.80,21.60],[88.30,21.55],[88.00,21.65],[87.55,21.60],[87.05,21.45],[86.90,21.05],[86.85,20.70],[86.70,20.35],[86.30,19.88],[85.85,19.76],[85.40,19.50],[85.05,19.30],[84.60,18.90],[84.10,18.35],[83.55,17.95],[83.25,17.70],[82.70,17.30],[82.35,16.95],[82.30,16.60],[81.80,16.25],[81.20,16.05],[80.85,15.75],[80.40,15.55],[80.10,15.20],[80.10,14.70],[80.15,14.15],[80.25,13.70],[80.30,13.15],[80.20,12.60],[79.90,11.95],[79.85,11.40],[79.85,10.90],[79.85,10.30],[79.45,10.15],[79.10,9.85],[79.20,9.40],[79.42,9.22],[78.90,9.15],[78.40,8.90],[78.10,8.75],[77.70,8.35],[77.56,8.05],[77.00,8.35],[76.80,8.80],[76.50,9.10],[76.25,9.60],[76.17,10.05],[76.00,10.55],[75.70,11.20],[75.30,11.90],[74.95,12.45],[74.80,12.90],[74.65,13.45],[74.40,14.10],[74.10,14.80],[73.90,15.35],[73.75,15.70],[73.50,16.30],[73.30,17.00],[73.15,17.60],[72.95,18.30],[72.78,18.95],[72.80,19.50],[72.75,20.10],[72.75,20.70],[72.80,21.20],[72.60,21.75],[72.50,22.25],[72.20,21.95],[72.10,21.45],[71.60,21.00],[71.05,20.72],[70.62,20.78],[70.28,20.80],[70.00,21.20],[69.60,21.65],[69.25,22.00],[69.00,22.40],[69.60,22.45],[70.20,22.80],[70.10,22.98],[69.70,22.92],[69.30,22.85],[68.90,23.05],[68.65,23.20],[68.35,23.60],[68.20,23.85],[68.65,24.25],[69.35,24.30],[69.95,24.75],[70.10,25.45],[70.05,26.15],[70.20,26.85],[70.30,27.60],[70.95,28.05],[71.75,28.55],[72.55,28.95],[73.30,29.35],[73.90,29.90],[74.15,30.45],[74.55,30.95],[74.60,31.55],[74.95,31.95],[75.05,32.35],[74.70,32.65],[74.45,32.85],[73.60,32.95],[73.40,33.40],[73.45,33.85],[73.15,34.35],[72.95,34.90],[72.80,35.40],[73.10,35.80],[73.45,36.25],[73.55,36.60]];
  function ell(lon, lat, a, b, rot, n) {
    var p = [], i, t; n = n || 10;
    for (i = 0; i < n; i++) { t = i / n * 2 * Math.PI; var ex = a * Math.cos(t), ey = b * Math.sin(t); p.push([lon + ex * Math.cos(rot) - ey * Math.sin(rot), lat + ex * Math.sin(rot) + ey * Math.cos(rot)]); }
    return p;
  }
  var ISL = [
    ell(92.95,13.25,0.17,0.42,0.12), ell(92.85,12.55,0.14,0.36,0.1), ell(92.72,11.75,0.15,0.36,0.08), ell(92.55,10.75,0.2,0.27,0),
    ell(92.78,9.15,0.14,0.14,0,8), ell(93.52,8.0,0.14,0.14,0,8), ell(93.85,7.05,0.24,0.38,0.1),
    ell(72.18,10.85,0.09,0.09,0,8), ell(72.64,10.57,0.07,0.12,0,8), ell(73.03,8.28,0.08,0.13,0,8), ell(72.73,11.12,0.07,0.07,0,8)
  ];

  function chaikin(pts, it) {
    var k, i, out, n, a, b;
    for (k = 0; k < it; k++) {
      out = []; n = pts.length;
      for (i = 0; i < n; i++) {
        a = pts[i]; b = pts[(i + 1) % n];
        out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
      }
      pts = out;
    }
    return pts;
  }
  function inside(poly, x, y) {
    var c = false, i, j, n = poly.length;
    for (i = 0, j = n - 1; i < n; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) { c = !c; }
    }
    return c;
  }
  var MAIN = chaikin(OUT, 1);

  /* ---------- stylised terrain ---------- */
  function hash(i, j) { var h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); }
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dseg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, t = ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t)); var cx = ax + t * dx - px, cy = ay + t * dy - py; return Math.sqrt(cx * cx + cy * cy);
  }
  function ridge(lon, lat, pts, sig, h) {
    var m = 1e9, i, d;
    for (i = 0; i < pts.length - 1; i++) { d = dseg(lon, lat, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]); if (d < m) { m = d; } }
    return h * Math.exp(-(m * m) / (2 * sig * sig));
  }
  function blob(lon, lat, cx, cy, sx, sy, h) { var dx = (lon - cx) / sx, dy = (lat - cy) / sy; return h * Math.exp(-(dx * dx + dy * dy) / 2); }
  var HIM = [[73.8,35.6],[75.6,34.6],[77.4,33.4],[78.9,31.6],[80.6,30.2],[83.0,29.0],[85.5,28.3],[88.0,27.9],[90.5,28.1],[93.0,28.5],[95.5,29.0],[97.2,28.2]];
  var HIMF = [[74.6,33.4],[76.4,32.2],[78.0,30.9],[80.0,29.6],[82.5,28.3],[85.0,27.4],[88.0,27.0],[90.5,27.1]];
  var WG = [[73.3,20.0],[73.5,17.5],[74.8,14.5],[75.6,12.2],[76.7,10.2],[77.3,8.6]];
  var EG = [[86.5,21.5],[84.5,19.3],[82.0,17.5],[79.5,14.5],[78.7,12.0]];
  var ARV = [[72.7,24.6],[74.5,26.0],[76.5,27.8]];
  var VIN = [[73.5,22.2],[76.0,22.6],[78.5,22.7],[81.0,22.5]];
  var NEH = [[94.8,26.8],[94.0,25.0],[93.2,23.5],[92.8,22.4]];
  function elev(lon, lat) {
    var e = ridge(lon, lat, HIM, 0.85, 0.96);
    e = Math.max(e, ridge(lon, lat, HIMF, 0.8, 0.3));
    e = Math.max(e, blob(lon, lat, 76.6, 35.4, 2.0, 1.2, 0.92));
    e = Math.max(e, blob(lon, lat, 79.0, 33.9, 2.4, 1.5, 0.6));
    e = Math.max(e, blob(lon, lat, 75.2, 33.7, 1.5, 0.9, 0.68));
    e = Math.max(e, blob(lon, lat, 93.5, 28.1, 2.0, 0.9, 0.8));
    e = Math.max(e, ridge(lon, lat, WG, 0.5, 0.42));
    e = Math.max(e, ridge(lon, lat, EG, 0.6, 0.22));
    e = Math.max(e, ridge(lon, lat, ARV, 0.5, 0.25));
    e = Math.max(e, ridge(lon, lat, VIN, 0.7, 0.27));
    e = Math.max(e, ridge(lon, lat, NEH, 0.7, 0.36));
    e = Math.max(e, blob(lon, lat, 91.5, 25.4, 1.1, 0.5, 0.32));
    e = Math.max(e, blob(lon, lat, 85.3, 23.3, 1.8, 0.9, 0.25));
    e = Math.max(e, blob(lon, lat, 76.7, 11.4, 0.4, 0.35, 0.5));
    e = Math.max(e, blob(lon, lat, 77.1, 9.8, 0.45, 0.35, 0.45));
    e = Math.max(e, blob(lon, lat, 77.5, 16.0, 3.3, 4.0, 0.16));
    e = Math.max(e, blob(lon, lat, 78.0, 23.8, 4.0, 1.2, 0.2));
    e = Math.max(e, blob(lon, lat, 71.0, 21.6, 0.9, 0.7, 0.12));
    e += (vnoise(lon * 1.7, lat * 1.7) - 0.5) * 0.07 * (0.35 + e * 1.4) + (vnoise(lon * 4.1, lat * 4.1) - 0.5) * 0.025 * (e > 0.05 ? 1 : 0.3);
    return Math.max(0, e);
  }

  /* terrain grid */
  var STEP = (stage.clientWidth < 620) ? 0.42 : 0.27, LON_A = 66.6, LON_B = 98.4, LAT_A = 6.4, LAT_B = 37.6;
  var NX = Math.ceil((LON_B - LON_A) / STEP), NY = Math.ceil((LAT_B - LAT_A) / STEP), NV = (NX + 1) * (NY + 1);
  var gH = new Float32Array(NV), gX = new Float32Array(NV), gY = new Float32Array(NV), gIn = new Uint8Array(NV);
  var cells = [], cellKey, order;
  function lerp(a, b, t) { return a + (b - a) * t; }
  var STOPS = [[0,[108,164,96]],[0.07,[146,184,102]],[0.16,[194,190,118]],[0.28,[194,162,106]],[0.44,[164,134,100]],[0.66,[142,122,106]],[0.9,[206,204,204]],[1.08,[250,250,253]]];
  function hyps(e) {
    var i;
    for (i = 1; i < STOPS.length; i++) {
      if (e <= STOPS[i][0]) { var t = (e - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]); var a = STOPS[i - 1][1], b = STOPS[i][1]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
    }
    return STOPS[STOPS.length - 1][1];
  }
  function g(x, s) { return Math.exp(-(x * x) / (2 * s * s)); }
  function tint(c, lon, lat, e) {
    var wd = g(lon - 72.4, 2.2) * g(lat - 26.6, 2.0);
    c = [lerp(c[0], 230, wd * 0.8), lerp(c[1], 203, wd * 0.8), lerp(c[2], 148, wd * 0.8)];
    var wg = Math.max(g(lon - 75.4, 1.3) * g(lat - 11.0, 3.2), g(lon - 92.5, 2.8) * g(lat - 25.6, 2.0) * 0.9, g(lon - 74.0, 0.7) * g(lat - 16.0, 3.0));
    if (e < 0.5) { c = [lerp(c[0], 74, wg * 0.55), lerp(c[1], 142, wg * 0.55), lerp(c[2], 78, wg * 0.55)]; }
    return c;
  }
  var LIGHT = (function () { var l = [-0.5, 0.62, 0.62], m = Math.sqrt(l[0] * l[0] + l[1] * l[1] + l[2] * l[2]); return [l[0] / m, l[1] / m, l[2] / m]; })();

  function buildTerrain() {
    var i, j, v, lon, lat;
    for (j = 0; j <= NY; j++) {
      for (i = 0; i <= NX; i++) {
        v = j * (NX + 1) + i; lon = LON_A + i * STEP; lat = LAT_A + j * STEP;
        gH[v] = elev(lon, lat); gX[v] = wx(lon); gY[v] = wy(lat); gIn[v] = inside(MAIN, lon, lat) ? 1 : 0;
      }
    }
    cells = [];
    for (j = 0; j < NY; j++) {
      for (i = 0; i < NX; i++) {
        var v00 = j * (NX + 1) + i, v10 = v00 + 1, v01 = v00 + (NX + 1), v11 = v01 + 1;
        if (!(gIn[v00] || gIn[v10] || gIn[v01] || gIn[v11])) { continue; }
        var eAvg = (gH[v00] + gH[v10] + gH[v01] + gH[v11]) / 4;
        var gx = ((gH[v10] + gH[v11]) - (gH[v00] + gH[v01])) / 2 * HZ / (STEP * COSL);
        var gy = ((gH[v01] + gH[v11]) - (gH[v00] + gH[v10])) / 2 * HZ / STEP;
        var nl = Math.sqrt(gx * gx + gy * gy + 1), nx = -gx / nl, ny = -gy / nl, nz = 1 / nl;
        var sh = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
        var cl = tint(hyps(eAvg), LON_A + (i + 0.5) * STEP, LAT_A + (j + 0.5) * STEP, eAvg), f = (0.5 + 0.7 * sh) * (1 + (hash(i * 3, j * 7) - 0.5) * 0.07);
        var col = "rgb(" + Math.min(255, Math.round(cl[0] * f)) + "," + Math.min(255, Math.round(cl[1] * f)) + "," + Math.min(255, Math.round(cl[2] * f)) + ")";
        cells.push({ a: v00, b: v10, c: v11, d: v01, col: col });
      }
    }
    cellKey = new Float64Array(cells.length);
    order = new Array(cells.length);
    for (i = 0; i < cells.length; i++) { order[i] = i; }
  }

  /* outline data (projected each frame) */
  var polys = [];   // {pts:[[x,y,z]...], island:bool}
  function buildPolys() {
    var i, p, pts;
    function mk(ll, island) {
      pts = [];
      for (i = 0; i < ll.length; i++) { pts.push([wx(ll[i][0]), wy(ll[i][1]), island ? 0.12 : elev(ll[i][0], ll[i][1]) * HZ]); }
      return { pts: pts, island: island };
    }
    polys.push(mk(MAIN, false));
    for (p = 0; p < ISL.length; p++) { polys.push(mk(ISL[p], true)); }
  }

  /* ---------- camera ---------- */
  var DEF = { yaw: 0, pitch: 52, zoom: 1, cx: wx(82.5), cy: wy(22.2) };
  var cam = { yaw: DEF.yaw, pitch: DEF.pitch, zoom: 1, cx: DEF.cx, cy: DEF.cy };
  var W = 0, H = 0, DPR = 1, scaleBase = 20, FOC = 85;
  var cYaw, sYaw, sP, cP, sc, ox, oy;
  function setCam() {
    var y = cam.yaw * Math.PI / 180, p = cam.pitch * Math.PI / 180;
    cYaw = Math.cos(y); sYaw = Math.sin(y); sP = Math.sin(p); cP = Math.cos(p);
    sc = scaleBase * cam.zoom; ox = W / 2; oy = H * 0.54;
  }
  var pr = { x: 0, y: 0, d: 0 };
  function proj(x, y, z) {
    x -= cam.cx; y -= cam.cy;
    var xr = x * cYaw - y * sYaw, yr = x * sYaw + y * cYaw;
    var up = yr * sP + z * cP, d = yr * cP - z * sP, s = FOC / (FOC + d);
    pr.x = ox + xr * s * sc; pr.y = oy - up * s * sc; pr.d = d; pr.s = s;
  }

  var sx, sy, sd;
  function resize() {
    var r = stage.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, r.width < 620 ? 1.5 : 2);
    W = Math.max(280, Math.round(r.width)); H = Math.max(300, Math.round(r.height));
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    scaleBase = Math.min(W / (W < 620 ? 28 : 34), H / 31);
    dirty = true;
  }

  /* ---------- drawing ---------- */
  function drawPath(pts, z0) {
    var i;
    ctx.beginPath();
    for (i = 0; i < pts.length; i++) { proj(pts[i][0], pts[i][1], z0 === undefined ? pts[i][2] : z0); if (i) { ctx.lineTo(pr.x, pr.y); } else { ctx.moveTo(pr.x, pr.y); } }
    ctx.closePath();
  }
  function render() {
    var i, j, k, c, n;
    setCam();
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    /* graticule on the sea */
    ctx.lineWidth = 1; ctx.strokeStyle = "rgba(160,210,255,.10)";
    for (k = 5; k <= 40; k += 5) {
      ctx.beginPath(); for (i = 60; i <= 105; i += 3) { proj(wx(i), wy(k), 0); if (i === 60) { ctx.moveTo(pr.x, pr.y); } else { ctx.lineTo(pr.x, pr.y); } } ctx.stroke();
    }
    for (k = 60; k <= 105; k += 5) {
      ctx.beginPath(); for (i = 0; i <= 42; i += 3) { proj(wx(k), wy(i), 0); if (i === 0) { ctx.moveTo(pr.x, pr.y); } else { ctx.lineTo(pr.x, pr.y); } } ctx.stroke();
    }
    /* shoreline glow */
    for (j = 0; j < polys.length; j++) {
      drawPath(polys[j].pts, 0);
      ctx.lineJoin = "round"; ctx.lineWidth = 16; ctx.strokeStyle = "rgba(90,190,230,.10)"; ctx.stroke();
      ctx.lineWidth = 8; ctx.strokeStyle = "rgba(120,215,240,.16)"; ctx.stroke();
    }
    /* walls (front-facing only) */
    var walls = [], p, pts, a, b, nx, ny, nyr;
    for (j = 0; j < polys.length; j++) {
      pts = polys[j].pts; n = pts.length;
      for (i = 0; i < n; i++) {
        a = pts[i]; b = pts[(i + 1) % n];
        nx = -(b[1] - a[1]); ny = (b[0] - a[0]);
        nyr = nx * sYaw + ny * cYaw;
        if (nyr >= 0) { continue; }
        proj((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
        walls.push({ a: a, b: b, d: pr.d, f: -nyr / (Math.sqrt(nx * nx + ny * ny) || 1) });
      }
    }
    walls.sort(function (u, v) { return v.d - u.d; });
    for (i = 0; i < walls.length; i++) {
      var w = walls[i], lum = 0.45 + 0.55 * w.f;
      ctx.beginPath();
      proj(w.a[0], w.a[1], w.a[2]); ctx.moveTo(pr.x, pr.y);
      proj(w.b[0], w.b[1], w.b[2]); ctx.lineTo(pr.x, pr.y);
      proj(w.b[0], w.b[1], -TH); ctx.lineTo(pr.x, pr.y);
      proj(w.a[0], w.a[1], -TH); ctx.lineTo(pr.x, pr.y);
      ctx.closePath();
      ctx.fillStyle = "rgb(" + Math.round(98 * lum) + "," + Math.round(78 * lum) + "," + Math.round(58 * lum) + ")";
      ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.7; ctx.stroke();
    }
    /* terrain, clipped to India's outline */
    ctx.save();
    ctx.beginPath();
    for (j = 0; j < polys.length; j++) {
      pts = polys[j].pts;
      for (i = 0; i < pts.length; i++) { proj(pts[i][0], pts[i][1], pts[i][2]); if (i) { ctx.lineTo(pr.x, pr.y); } else { ctx.moveTo(pr.x, pr.y); } }
      ctx.closePath();
    }
    ctx.clip();
    if (!sx || sx.length !== NV) { sx = new Float32Array(NV); sy = new Float32Array(NV); sd = new Float32Array(NV); }
    for (k = 0; k < cells.length; k++) {
      c = cells[k];
      var vs = [c.a, c.b, c.c, c.d], dsum = 0;
      for (i = 0; i < 4; i++) { var v = vs[i]; proj(gX[v], gY[v], gH[v] * HZ); sx[v] = pr.x; sy[v] = pr.y; dsum += pr.d; }
      cellKey[k] = dsum;
    }
    order.sort(function (u, v) { return cellKey[v] - cellKey[u]; });
    ctx.lineWidth = 0.8; ctx.lineJoin = "round";
    for (k = 0; k < order.length; k++) {
      c = cells[order[k]];
      ctx.beginPath(); ctx.moveTo(sx[c.a], sy[c.a]); ctx.lineTo(sx[c.b], sy[c.b]); ctx.lineTo(sx[c.c], sy[c.c]); ctx.lineTo(sx[c.d], sy[c.d]); ctx.closePath();
      ctx.fillStyle = c.col; ctx.fill(); ctx.strokeStyle = c.col; ctx.stroke();
    }
    /* islands (flat tops) */
    ctx.restore();
    for (j = 1; j < polys.length; j++) {
      drawPath(polys[j].pts); ctx.fillStyle = "rgb(120,170,98)"; ctx.fill();
    }
    /* coastline */
    drawPath(polys[0].pts); ctx.lineWidth = 1.6; ctx.strokeStyle = "rgba(255,236,190,.85)"; ctx.stroke();
    for (j = 1; j < polys.length; j++) { drawPath(polys[j].pts); ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(255,236,190,.8)"; ctx.stroke(); }
    positionOverlays();
  }

  /* ---------- pins and labels ---------- */
  var pinsEl = document.getElementById("im-pins"), lblEl = document.getElementById("im-labels");
  var pins = {}, selected = null, filter = "all";
  LM.forEach(function (l) {
    l._x = wx(l.lon); l._y = wy(l.lat); l._z = elev(l.lon, l.lat) * HZ + 0.15;
    var b = document.createElement("button");
    b.type = "button"; b.className = "im-pin"; b.setAttribute("data-id", l.id);
    b.setAttribute("aria-label", l.name + ", " + l.state + ". " + CATS[l.cat].name + ". Show details.");
    b.style.setProperty("--pc", CATS[l.cat].color);
    b.innerHTML = '<i></i><span>' + l.name + '</span>';
    pinsEl.appendChild(b); pins[l.id] = b;
  });
  var FEATS = [
    ["HIMALAYA", 85.5, 29.4, 2.6], ["THAR DESERT", 71.9, 26.7, 0.15], ["GANGA PLAIN", 81.5, 26.0, 0.1], ["DECCAN PLATEAU", 77.5, 17.4, 0.4],
    ["WESTERN GHATS", 74.9, 14.4, 1.2], ["ARABIAN SEA", 69.4, 15.0, 0], ["BAY OF BENGAL", 88.8, 14.5, 0], ["INDIAN OCEAN", 80.5, 4.8, 0], ["ANDAMAN SEA", 95.6, 11.5, 0]
  ];
  FEATS.forEach(function (f) { var s = document.createElement("span"); s.className = "im-feat"; s.textContent = f[0]; f.el = s; lblEl.appendChild(s); });

  function positionOverlays() {
    var id, l, el;
    for (id in pins) {
      el = pins[id];
      l = byId[id];
      if (filter !== "all" && l.cat !== filter) { el.style.display = "none"; continue; }
      proj(l._x, l._y, l._z);
      if (pr.x < -20 || pr.x > W + 20 || pr.y < -20 || pr.y > H + 20) { el.style.display = "none"; continue; }
      el.style.display = "";
      el.style.transform = "translate(" + pr.x.toFixed(1) + "px," + pr.y.toFixed(1) + "px) scale(" + (pr.s * (selected === id ? 1.25 : 1)).toFixed(3) + ")";
      el.style.zIndex = String(Math.round(2000 - pr.d * 20) + (selected === id ? 3000 : 0));
    }
    FEATS.forEach(function (f) {
      proj(wx(f[1]), wy(f[2]), f[3]);
      f.el.style.transform = "translate(" + pr.x.toFixed(1) + "px," + pr.y.toFixed(1) + "px) translate(-50%,-50%) scale(" + pr.s.toFixed(3) + ")";
    });
    compass.style.transform = "rotate(" + (-cam.yaw) + "deg)";
  }

  /* ---------- UI: chips, list, panel ---------- */
  var byId = {}; LM.forEach(function (l) { byId[l.id] = l; });
  var chipsEl = document.getElementById("im-chips"), listEl = document.getElementById("im-list"), panel = document.getElementById("im-panel");
  var compass = document.getElementById("im-compass");
  var ICON = {
    heritage: '<path d="M3 20h18M5 20V10l7-5 7 5v10M9 20v-6h6v6"/>', spiritual: '<path d="M12 3c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8zM6 21h12"/>',
    wildlife: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19c3-5 6-8 10-10"/>', beach: '<path d="M3 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M3 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2M12 3v8M8 7h8"/>',
    mountain: '<path d="M3 20l6-11 4 6 3-4 5 9z"/>'
  };
  function svg(cat) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICON[cat] + '</svg>'; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

  function buildChips() {
    var counts = { all: LM.length }, h = '<button type="button" class="im-chip on" data-c="all">All places <b>' + LM.length + '</b></button>', k;
    LM.forEach(function (l) { counts[l.cat] = (counts[l.cat] || 0) + 1; });
    for (k in CATS) { h += '<button type="button" class="im-chip" data-c="' + k + '" style="--pc:' + CATS[k].color + '"><i></i>' + CATS[k].name + ' <b>' + (counts[k] || 0) + '</b></button>'; }
    chipsEl.innerHTML = h;
  }
  function buildList() {
    listEl.innerHTML = LM.map(function (l) {
      return '<button type="button" class="im-card" data-id="' + l.id + '" data-c="' + l.cat + '" style="--pc:' + CATS[l.cat].color + '"><i>' + svg(l.cat) + '</i><span><b>' + esc(l.name) + '</b><small>' + esc(l.state) + '</small></span></button>';
    }).join("");
  }
  var moreBtn = document.createElement('button'); moreBtn.type = 'button'; moreBtn.className = 'im-more'; moreBtn.setAttribute('aria-expanded', 'false'); moreBtn.textContent = 'Browse all ' + LM.length + ' places';
  listEl.classList.add('collapsed'); listEl.parentNode.insertBefore(moreBtn, listEl.nextSibling);
  moreBtn.addEventListener('click', function () { var c = listEl.classList.toggle('collapsed'); moreBtn.setAttribute('aria-expanded', String(!c)); moreBtn.textContent = c ? 'Browse all ' + LM.length + ' places' : 'Show fewer places'; });
  function visibleList() { return LM.filter(function (l) { return filter === "all" || l.cat === filter; }); }

  function showIntro() {
    panel.innerHTML = '<div class="im-intro"><span class="im-eyebrow">Interactive map</span><h3>Discover India, place by place</h3><p>Drag the map to turn it, scroll or pinch to zoom, and tap a glowing pin to see what makes each place special.</p>' +
      '<ul class="im-legend">' + Object.keys(CATS).map(function (k) { return '<li style="--pc:' + CATS[k].color + '"><i></i>' + CATS[k].name + '</li>'; }).join("") + '</ul>' +
      '<div class="im-actions"><button type="button" class="btn green sm" data-act="tour">▶ Take the guided tour</button><button type="button" class="btn ghost sm im-ghost" data-act="random">Surprise me</button></div>' +
      '<p class="im-picks-h">Start with an icon</p><div class="im-picks">' + LM.filter(function (l) { return l.img; }).slice(0, 6).map(function (l) {
        return '<button type="button" class="im-pick" data-act="go" data-id="' + l.id + '" style="--pc:' + CATS[l.cat].color + '"><span class="im-pick-img" style="background-image:url(' + l.img + ')"></span><b>' + esc(l.name) + '</b></button>';
      }).join("") + '</div></div>';
  }
  function buildStats() {
    var el = document.getElementById("im-stats"); if (!el) { return; }
    var st = {}, tr = {}; LM.forEach(function (l) { st[l.state] = 1; (l.tours || []).forEach(function (t) { tr[t] = 1; }); });
    el.innerHTML = [[LM.length, "places to discover"], [Object.keys(st).length, "states and territories"], [Object.keys(CATS).length, "travel themes"], [Object.keys(tr).length, "Lyamii journeys"]]
      .map(function (x) { return '<li><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join("");
  }
  function showPanel(l) {
    var tours = (l.tours || []).map(function (t) { var x = TL[t]; return x ? '<a class="im-tour" href="' + x[1] + '">' + esc(x[0]) + ' →</a>' : ''; }).join("");
    var art = l.img ? '<div class="im-photo" style="background-image:url(' + l.img + ')"></div>' : '<div class="im-photo im-art" style="--pc:' + CATS[l.cat].color + '">' + svg(l.cat) + '</div>';
    var list = visibleList(), idx = list.indexOf(l), n = list.length;
    panel.innerHTML = art + '<div class="im-body"><span class="im-badge" style="--pc:' + CATS[l.cat].color + '"><i></i>' + CATS[l.cat].name + '</span>' +
      '<h3>' + esc(l.name) + '</h3><p class="im-state">' + esc(l.state) + '</p><p>' + esc(l.text) + '</p>' +
      '<ul class="im-hl">' + l.hl.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul>' +
      '<dl class="im-facts"><div><dt>Best time</dt><dd>' + esc(l.best) + '</dd></div><div><dt>Plan for</dt><dd>' + esc(l.time) + '</dd></div></dl>' +
      (tours ? '<div class="im-tours"><small>Part of our journeys</small>' + tours + '</div>' : '<div class="im-tours"><small>Not on a ready-made tour yet</small></div>') +
      '<div class="im-actions"><a class="btn green sm" href="#" data-tour="Custom trip: ' + esc(l.name) + '">Plan a trip here</a>' +
      '<button type="button" class="btn ghost sm im-ghost" data-act="prev" aria-label="Previous place">‹</button><button type="button" class="btn ghost sm im-ghost" data-act="next" aria-label="Next place">›</button>' +
      '<button type="button" class="btn ghost sm im-ghost" data-act="close">Close</button></div></div>';
    panel.classList.add("has");
  }

  /* ---------- camera animation and selection ---------- */
  var dirty = true, anim = null, userActive = false, tourT = null, visible = false, lastSway = 0, swayOn = !RM;
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flyTo(t, dur) {
    stopSway();
    if (RM) { cam.yaw = t.yaw; cam.pitch = t.pitch; cam.zoom = t.zoom; cam.cx = t.cx; cam.cy = t.cy; dirty = true; return; }
    var from = { yaw: cam.yaw, pitch: cam.pitch, zoom: cam.zoom, cx: cam.cx, cy: cam.cy }, t0 = performance.now(), dy = ((t.yaw - from.yaw + 540) % 360) - 180;
    anim = function (now) {
      var k = Math.min(1, (now - t0) / (dur || 900)), e = ease(k);
      cam.yaw = from.yaw + dy * e; cam.pitch = lerp(from.pitch, t.pitch, e); cam.zoom = lerp(from.zoom, t.zoom, e); cam.cx = lerp(from.cx, t.cx, e); cam.cy = lerp(from.cy, t.cy, e);
      if (k >= 1) { anim = null; }
    };
    dirty = true;
  }
  function select(id, fly) {
    var l = byId[id]; if (!l) { return; }
    if (selected && pins[selected]) { pins[selected].classList.remove("sel"); pins[selected].setAttribute("aria-pressed", "false"); }
    selected = id; pins[id].classList.add("sel"); pins[id].setAttribute("aria-pressed", "true");
    Array.prototype.forEach.call(listEl.children, function (c) { c.classList.toggle("on", c.getAttribute("data-id") === id); });
    showPanel(l);
    if (window.innerWidth <= 900 && fly !== false) { panel.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' }); }
    if (fly !== false) { flyTo({ yaw: 0, pitch: 55, zoom: 2.1, cx: l._x, cy: l._y }, 1000); }
    dirty = true;
  }
  function deselect() {
    if (selected && pins[selected]) { pins[selected].classList.remove("sel"); pins[selected].setAttribute("aria-pressed", "false"); }
    selected = null; panel.classList.remove("has"); showIntro();
    Array.prototype.forEach.call(listEl.children, function (c) { c.classList.remove("on"); });
    flyTo({ yaw: 0, pitch: DEF.pitch, zoom: 1, cx: DEF.cx, cy: DEF.cy }, 900); dirty = true;
  }
  function step(d) {
    var list = visibleList(); if (!list.length) { return; }
    var i = selected ? list.indexOf(byId[selected]) : -1; i = (i + d + list.length) % list.length; select(list[i].id);
  }
  function stopTour() { if (tourT) { clearInterval(tourT); tourT = null; } var b = panel.querySelector('[data-act="tour"]'); if (b) { b.textContent = "▶ Take the guided tour"; } }
  function startTour() {
    var feats = LM.filter(function (l) { return l.feat; }), i = 0;
    function go() { select(feats[i % feats.length].id); i++; }
    go(); tourT = setInterval(go, 7000);
  }
  function stopSway() { swayOn = false; }

  /* ---------- input ---------- */
  var ptrs = {}, lastD = 0, drag = null, moved = 0;
  stage.addEventListener("pointerdown", function (e) {
    if (e.target.closest(".im-pin,.im-ctl,.im-compass")) { return; }
    stage.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; moved = 0; stopSway(); anim = null; stopTour();
    stage.classList.add("drag");
  });
  stage.addEventListener("pointermove", function (e) {
    if (!ptrs[e.pointerId]) { return; }
    var n = Object.keys(ptrs).length;
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (n >= 2) {
      var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastD) { cam.zoom = Math.max(0.8, Math.min(3.4, cam.zoom * d / lastD)); dirty = true; } lastD = d; return;
    }
    if (!drag) { return; }
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
    cam.yaw = drag.yaw - dx * 0.35; cam.pitch = Math.max(26, Math.min(82, drag.pitch + dy * 0.25)); dirty = true;
  });
  function endPtr(e) { delete ptrs[e.pointerId]; lastD = 0; drag = null; stage.classList.remove("drag"); }
  stage.addEventListener("pointerup", endPtr); stage.addEventListener("pointercancel", endPtr);
  stage.addEventListener("wheel", function (e) {
    e.preventDefault(); stopSway(); anim = null;
    cam.zoom = Math.max(0.8, Math.min(3.4, cam.zoom * (e.deltaY < 0 ? 1.12 : 0.89))); dirty = true;
  }, { passive: false });
  stage.addEventListener("keydown", function (e) {
    var k = e.key, h = true; stopSway();
    if (k === "ArrowLeft") { cam.yaw -= 8; } else if (k === "ArrowRight") { cam.yaw += 8; } else if (k === "ArrowUp") { cam.pitch = Math.max(26, cam.pitch - 5); } else if (k === "ArrowDown") { cam.pitch = Math.min(82, cam.pitch + 5); }
    else if (k === "+" || k === "=") { cam.zoom = Math.min(3.4, cam.zoom * 1.15); } else if (k === "-") { cam.zoom = Math.max(0.8, cam.zoom / 1.15); } else if (k === "Escape") { deselect(); } else { h = false; }
    if (h) { e.preventDefault(); dirty = true; }
  });
  pinsEl.addEventListener("click", function (e) { var b = e.target.closest(".im-pin"); if (b) { stopTour(); select(b.getAttribute("data-id")); } });
  document.getElementById("im-ctl").addEventListener("click", function (e) {
    var b = e.target.closest("[data-z]"); if (!b) { return; } stopSway(); anim = null;
    var z = b.getAttribute("data-z");
    if (z === "in") { cam.zoom = Math.min(3.4, cam.zoom * 1.3); } else if (z === "out") { cam.zoom = Math.max(0.8, cam.zoom / 1.3); } else { stopTour(); if (selected) { deselect(); } else { flyTo({ yaw: 0, pitch: DEF.pitch, zoom: 1, cx: DEF.cx, cy: DEF.cy }, 800); } }
    dirty = true;
  });
  compass.addEventListener("click", function () { stopSway(); flyTo({ yaw: 0, pitch: cam.pitch, zoom: cam.zoom, cx: cam.cx, cy: cam.cy }, 600); });
  chipsEl.addEventListener("click", function (e) {
    var b = e.target.closest(".im-chip"); if (!b) { return; }
    filter = b.getAttribute("data-c");
    Array.prototype.forEach.call(chipsEl.children, function (c) { c.classList.toggle("on", c === b); });
    Array.prototype.forEach.call(listEl.children, function (c) { c.style.display = (filter === "all" || c.getAttribute("data-c") === filter) ? "" : "none"; });
    if (selected && filter !== "all" && byId[selected].cat !== filter) { deselect(); }
    dirty = true;
  });
  listEl.addEventListener("click", function (e) { var b = e.target.closest(".im-card"); if (b) { stopTour(); select(b.getAttribute("data-id")); stage.scrollIntoView({ block: "center", behavior: RM ? "auto" : "smooth" }); } });
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) { return; }
    var a = b.getAttribute("data-act");
    if (a === "next") { stopTour(); step(1); } else if (a === "prev") { stopTour(); step(-1); } else if (a === "close") { stopTour(); deselect(); }
    else if (a === "random") { stopTour(); var list = visibleList(); select(list[Math.floor(Math.random() * list.length)].id); }
    else if (a === "go") { stopTour(); select(b.getAttribute("data-id")); }
    else if (a === "tour") { if (tourT) { stopTour(); } else { startTour(); b.textContent = "■ Stop the tour"; } }
  });

  /* ---------- loop ---------- */
  var swayGap = 40, cost = 0, lastScroll = -1e4;
  addEventListener("scroll", function () { lastScroll = performance.now(); }, { passive: true });
  function frame(now) {
    if (visible) {
      if (anim) { anim(now); dirty = true; }
      if (swayOn && now - lastSway > swayGap && now - lastScroll > 220) { cam.yaw = Math.sin(now / 3200) * 9; cam.pitch = DEF.pitch + Math.sin(now / 4300) * 3; lastSway = now; dirty = true; }
      if (dirty) {
        dirty = false; var t0 = performance.now(); render(); cost = cost * 0.7 + (performance.now() - t0) * 0.3;
        /* the idle sway may use about a sixth of the time; on slow devices the map simply holds still */
        swayGap = Math.max(40, cost * 6); if (cost > 45) { swayOn = false; }
      }
    }
    requestAnimationFrame(frame);
  }
  var started = false;
  function start() {
    if (started) { return; } started = true;
    buildTerrain(); buildPolys(); buildChips(); buildList(); buildStats(); showIntro(); resize();
    if (window.ResizeObserver) { new ResizeObserver(resize).observe(stage); } else { window.addEventListener("resize", resize); }
    stage.classList.add("ready"); requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) { start(); dirty = true; } }, { rootMargin: "250px" }).observe(stage);
  } else { visible = true; start(); }
  window.LYAMII_MAP = { bench: function (n) { var t = performance.now(), i; for (i = 0; i < n; i++) { render(); } return (performance.now() - t) / n; }, cells: function () { return cells.length; }, select: select, cam: cam, render: function () { dirty = true; }, ready: function () { return started; } };
})();
