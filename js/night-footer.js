/* Lyamii night footer.
   A black night sky over a golden horizon and a sea of thin neon swells. A humpback whale made of
   strands of light hangs above the water, breathing slowly, shedding stardust from its fluke and
   flaring where the cursor passes. A lantern-lit rowing boat drifts on the swells, and glints run
   along the waves. Added to every page's <footer>. */
(function () {
  "use strict";
  var foot = document.querySelector("footer");
  if (!foot || foot.dataset.night) return;
  foot.dataset.night = "1";

  var css = document.createElement("style");
  css.textContent =
    "footer.nf{--nf-sea:230px;--nf-sky:270px;position:relative;overflow:hidden;isolation:isolate;" +
    "background:linear-gradient(180deg,#000 0%,#010208 70%,#030618 100%)!important;color:#d9e2f2;" +
    "padding-bottom:calc(var(--nf-sea) + var(--nf-sky))!important}" +
    "footer.nf>.wrap{position:relative;z-index:2}" +
    "footer.nf canvas.nf-c{position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block;pointer-events:none}" +
    "footer.nf .copy{position:absolute;left:0;right:0;bottom:14px;z-index:2;text-align:center;font-size:13px;letter-spacing:.02em;color:rgba(214,224,245,.66);text-shadow:0 1px 8px #000}" +
    "footer.nf h5{color:#fff}footer.nf a{color:#cfd9ec}footer.nf a:hover{color:#ffd79a}" +
    "@media(max-width:700px){footer.nf{--nf-sea:170px;--nf-sky:150px}}";
  document.head.appendChild(css);
  foot.classList.add("nf");

  var copy = foot.querySelector(".copy");
  if (copy) foot.appendChild(copy);

  var cv = document.createElement("canvas");
  cv.className = "nf-c";
  cv.setAttribute("aria-hidden", "true");
  foot.insertBefore(cv, foot.firstChild);
  var ctx = cv.getContext("2d");
  if (!ctx) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1, SEA = 230, HZ = 0, LEN = 400;
  var stars = [], lines = [], glints = [], dust = [], sparks = [], glit = [];
  var spriteBody = null, spriteFluke = null, dotW = null, dotG = null;
  var mouse = { x: -999, y: -999, on: false };
  var running = false, visible = false, raf = 0, t0 = performance.now() - 4000, last = performance.now();

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  /* ---------- humpback, facing right in local units (length 1); drawn mirrored so it faces left ---------- */
  function bodyPath(p) {
    p.moveTo(1.0, 0.212);                                    // snout
    p.bezierCurveTo(0.97, 0.170, 0.90, 0.140, 0.82, 0.128);  // flat rostrum with tubercles
    p.bezierCurveTo(0.70, 0.106, 0.56, 0.100, 0.47, 0.110);
    p.bezierCurveTo(0.43, 0.090, 0.405, 0.088, 0.39, 0.112); // small dorsal hump
    p.bezierCurveTo(0.32, 0.112, 0.24, 0.096, 0.17, 0.076);  // tail stock, rising
    p.lineTo(0.16, 0.096);
    p.bezierCurveTo(0.23, 0.150, 0.33, 0.250, 0.47, 0.300);  // belly
    p.bezierCurveTo(0.62, 0.338, 0.80, 0.328, 0.93, 0.278);  // pleated throat
    p.bezierCurveTo(0.975, 0.258, 1.0, 0.238, 1.0, 0.212);
    p.closePath();
  }
  function finFwd(p) {   // pectoral reaching forward and down, under the head
    p.moveTo(0.80, 0.300);
    p.bezierCurveTo(0.86, 0.340, 0.92, 0.395, 0.975, 0.445);
    p.bezierCurveTo(0.985, 0.458, 0.972, 0.464, 0.958, 0.454);
    p.bezierCurveTo(0.90, 0.412, 0.82, 0.360, 0.752, 0.318);
    p.closePath();
  }
  function finBack(p) {  // pectoral sweeping back and down to the waterline
    p.moveTo(0.695, 0.318);
    p.bezierCurveTo(0.665, 0.380, 0.615, 0.445, 0.555, 0.500);
    p.bezierCurveTo(0.545, 0.510, 0.535, 0.502, 0.540, 0.490);
    p.bezierCurveTo(0.575, 0.432, 0.610, 0.375, 0.630, 0.318);
    p.closePath();
  }
  // fluke around its pivot at the tail stock: spreads backwards (−x), notch in the middle
  function flukePath(p) {
    p.moveTo(0.02, 0.0);
    p.bezierCurveTo(-0.03, -0.03, -0.08, -0.075, -0.135, -0.105);
    p.bezierCurveTo(-0.12, -0.07, -0.11, -0.035, -0.092, -0.010);
    p.lineTo(-0.100, 0.004);
    p.bezierCurveTo(-0.115, 0.030, -0.125, 0.055, -0.140, 0.080);
    p.bezierCurveTo(-0.09, 0.060, -0.04, 0.030, 0.02, 0.0);
    p.closePath();
  }
  var P_BODY = new Path2D(); bodyPath(P_BODY);
  var P_F1 = new Path2D(); finFwd(P_F1);
  var P_F2 = new Path2D(); finBack(P_F2);
  var P_FLUKE = new Path2D(); flukePath(P_FLUKE);
  var PIV = { x: 0.163, y: 0.086 };
  var ANCH = { x: 0.56, y: 0.30 };     // the local point placed at the whale's screen anchor
  var FIN_TIP = { x: 0.545, y: 0.500 };
  // centreline used to orient the light strands
  var CL = [[0.14, 0.086], [0.25, 0.135], [0.40, 0.195], [0.55, 0.218], [0.70, 0.222], [0.85, 0.218], [1.0, 0.212]];
  function clAngle(x) {
    for (var i = 1; i < CL.length; i++) if (x <= CL[i][0] || i === CL.length - 1)
      return Math.atan2(CL[i][1] - CL[i - 1][1], CL[i][0] - CL[i - 1][0]);
    return 0;
  }

  var HUES = ["#62ecff", "#3fd8c0", "#4f86ff", "#7d5cff", "#b48cff", "#d9f6ff", "#38b6ff"];
  var TC = document.createElement("canvas").getContext("2d");   // for point-in-shape tests

  // strands of light inside a shape, written to an offscreen sprite in local units
  function strands(c, path, n, dirFn, scale, bright) {
    for (var i = 0, k = 0; i < n && k < n * 8; k++) {
      var x = Math.random() * 1.2 - 0.17, y = Math.random() * 0.66 - 0.13;
      if (!TC.isPointInPath(path, x, y)) continue;
      i++;
      var a = dirFn(x, y) + rnd(-0.12, 0.12), l = rnd(0.012, 0.05);
      var dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, bend = rnd(-0.16, 0.16);
      c.strokeStyle = pick(HUES);
      c.globalAlpha = rnd(0.18, 0.62) * bright;
      c.lineWidth = rnd(0.5, 1.25) / scale;
      c.beginPath();
      c.moveTo(x - dx, y - dy);
      c.quadraticCurveTo(x - dy * bend, y + dx * bend, x + dx, y + dy);
      c.stroke();
    }
  }

  function buildWhale() {
    var sc = LEN * DPR, mx = 0.03, my = 0.04;
    // body + fins
    var cw = document.createElement("canvas");
    cw.width = Math.ceil(1.06 * sc); cw.height = Math.ceil(0.58 * sc);
    var c = cw.getContext("2d");
    c.setTransform(sc, 0, 0, sc, mx * sc, my * sc);
    c.fillStyle = "rgba(4,10,30,.82)";
    c.fill(P_BODY); c.fill(P_F1); c.fill(P_F2);
    c.globalCompositeOperation = "lighter";
    strands(c, P_BODY, 3000, function (x) { return clAngle(x); }, sc, 1);
    var a1 = Math.atan2(0.445 - 0.300, 0.975 - 0.80), a2 = Math.atan2(0.500 - 0.318, 0.555 - 0.69);
    strands(c, P_F1, 420, function () { return a1; }, sc, 1.1);
    strands(c, P_F2, 420, function () { return a2; }, sc, 1.1);
    // throat grooves
    c.save(); c.clip(P_BODY);
    c.lineWidth = 0.9 / sc;
    for (var g = 0; g < 11; g++) {
      c.strokeStyle = g % 3 ? "#7fe9ff" : "#c9f3ff";
      c.globalAlpha = 0.38;
      c.beginPath();
      c.moveTo(0.99, 0.222 + g * 0.0075);
      c.bezierCurveTo(0.86, 0.250 + g * 0.0075, 0.70, 0.255 + g * 0.0072, 0.50, 0.232 + g * 0.0072);
      c.stroke();
    }
    c.restore();
    // outline in fine light
    c.globalAlpha = 0.55; c.strokeStyle = "#bff4ff"; c.lineWidth = 0.9 / sc;
    c.stroke(P_BODY); c.stroke(P_F1); c.stroke(P_F2);
    // eye
    c.globalAlpha = 0.9; c.fillStyle = "#e9fbff";
    c.beginPath(); c.arc(0.84, 0.212, 0.005, 0, 7); c.fill();
    spriteBody = { cv: cw, mx: mx, my: my };

    // fluke
    var fw = document.createElement("canvas");
    fw.width = Math.ceil(0.2 * sc); fw.height = Math.ceil(0.22 * sc);
    var f = fw.getContext("2d"), fx = 0.16, fy = 0.115;
    f.setTransform(sc, 0, 0, sc, fx * sc, fy * sc);
    f.fillStyle = "rgba(4,10,30,.82)"; f.fill(P_FLUKE);
    f.globalCompositeOperation = "lighter";
    strands(f, P_FLUKE, 520, function (x, y) { return Math.atan2(y, x) + Math.PI; }, sc, 1.1);
    f.globalAlpha = 0.6; f.strokeStyle = "#bff4ff"; f.lineWidth = 0.9 / sc; f.stroke(P_FLUKE);
    spriteFluke = { cv: fw, mx: fx, my: fy };

    // glitter: points on the edges (they catch the light), tubercles on the head, a few inside
    glit = [];
    var e = 0.006;
    function isEdge(path, x, y) {
      return !TC.isPointInPath(path, x + e, y) || !TC.isPointInPath(path, x - e, y) ||
             !TC.isPointInPath(path, x, y + e) || !TC.isPointInPath(path, x, y - e);
    }
    function edgeOf(path, n) {
      for (var i = 0, k = 0; i < n && k < n * 60; k++) {
        var x = Math.random() * 1.2 - 0.17, y = Math.random() * 0.66 - 0.13;
        if (!TC.isPointInPath(path, x, y)) continue;
        var out = isEdge(path, x, y);
        if (!out && Math.random() > 0.08) continue;
        i++;
        glit.push({ x: x, y: y, part: 0, ph: rnd(0, 7), sp: rnd(1.2, 4), s: out ? rnd(0.6, 1.5) : rnd(0.4, 0.9), heat: 0 });
      }
    }
    edgeOf(P_BODY, 340); edgeOf(P_F1, 90); edgeOf(P_F2, 90);
    for (var u = 0; u < 26; u++) {        // knobbly tubercles along the rostrum and chin
      var tx = rnd(0.83, 0.995), ty = 0.136 + (tx - 0.83) * 0.42 + rnd(-0.004, 0.01);
      glit.push({ x: tx, y: ty, part: 0, ph: rnd(0, 7), sp: rnd(0.6, 1.5), s: rnd(1.3, 2.1), heat: 0 });
    }
    // fluke edge, stored in pivot-local coords
    for (var i = 0, k = 0; i < 70 && k < 6000; k++) {
      var qx = rnd(-0.15, 0.03), qy = rnd(-0.12, 0.09);
      if (!TC.isPointInPath(P_FLUKE, qx, qy) || !isEdge(P_FLUKE, qx, qy)) continue;
      i++;
      glit.push({ x: qx, y: qy, part: 1, ph: rnd(0, 7), sp: rnd(1.2, 4), s: rnd(0.7, 1.6), heat: 0 });
    }
  }

  function dot(color) {
    var c = document.createElement("canvas"); c.width = c.height = 32;
    var g = c.getContext("2d"), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.18, color);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return c;
  }

  /* ---------- layout ---------- */
  function resize() {
    var r = foot.getBoundingClientRect();
    var nw = Math.max(1, Math.round(r.width)), nh = Math.max(1, Math.round(r.height));
    var nd = Math.min(window.devicePixelRatio || 1, 2);
    if (nw === W && nh === H && nd === DPR && spriteBody) return;
    W = nw; H = nh;
    cv.width = W * nd; cv.height = H * nd;
    SEA = W <= 700 ? 170 : 230;
    HZ = H - SEA;
    var nl = W <= 700 ? Math.min(W * 0.64, 300) : Math.min(Math.max(W * 0.34, 230), 450);
    var rebuild = !spriteBody || nd !== DPR || Math.abs(nl - LEN) > 2;
    DPR = nd; LEN = nl;

    stars = [];
    var n = Math.round(W * HZ / 7000);
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * (HZ - 6), r: Math.pow(Math.random(), 3) * 1.25 + 0.25, a: rnd(0.15, 0.75), ph: rnd(0, 7), sp: rnd(0.4, 1.8), heat: 0 });

    // perspective sea: strands bunch up toward the horizon and open out toward the viewer
    lines = []; glints = [];
    var N = W <= 700 ? 34 : 50;
    for (var j = 0; j < N; j++) {
      var d = (j + Math.random() * 0.7) / N, h, l;
      if (Math.random() < 0.08) { h = rnd(318, 335); l = 62; }
      else if (d < 0.28) { h = rnd(158, 178); l = 64; }
      else if (d < 0.55) { h = rnd(188, 212); l = 60; }
      else { h = rnd(222, 248); l = 58; }
      var g = ctx.createLinearGradient(0, 0, W, 0);
      for (var q = 0; q <= 6; q++) {
        var aq = Math.min(1, rnd(0.12, 1) * (0.42 + 0.5 * Math.random()) * (d < 0.3 ? 1.35 : 1));
        g.addColorStop(q / 6, "hsla(" + h.toFixed(0) + ",90%," + l + "%," + aq.toFixed(2) + ")");
      }
      lines.push({
        d: d, y0: HZ + 3 + Math.pow(d, 1.65) * (SEA - 8), amp: 0.8 + d * d * 11,
        k: 0.010 / (0.25 + d), ph: rnd(0, 7), ph2: rnd(0, 7), sp: rnd(0.35, 0.9) * (Math.random() < 0.5 ? 1 : -1),
        w: 0.55 + d * 1.25, grad: g, halo: Math.random() < 0.35
      });
    }
    if (rebuild) buildWhale();
    if (!dotW) { dotW = dot("rgba(150,235,255,.75)"); dotG = dot("rgba(255,196,110,.8)"); }
  }

  function seaY(L, x, t) {
    return L.y0 + L.amp * (0.62 * Math.sin(x * L.k + t * L.sp + L.ph) + 0.38 * Math.sin(x * L.k * 2.3 - t * L.sp * 0.7 + L.ph2));
  }

  /* ---------- whale placement for time t ---------- */
  function whaleState(t) {
    var mob = W <= 700;
    var cx = W * (mob ? 0.5 : 0.47) + Math.sin(t * 0.09) * W * (mob ? 0.02 : 0.05);
    var breath = Math.sin(t * 0.55);
    var cy = HZ - (FIN_TIP.y - ANCH.y) * LEN + 2 + breath * 5;   // trailing fin tip just at the waterline
    return { cx: cx, cy: cy, tilt: breath * 0.025 + Math.sin(t * 0.21) * 0.015, flap: Math.sin(t * 1.1) * 0.16 };
  }
  // local → screen (mirrored so the head points left)
  function toScreen(S, x, y) {
    var lx = -(x - ANCH.x) * LEN, ly = (y - ANCH.y) * LEN;
    var c = Math.cos(S.tilt), s = Math.sin(S.tilt);
    return [S.cx + lx * c - ly * s, S.cy + lx * s + ly * c];
  }
  function flukeLocal(S, qx, qy) {
    var c = Math.cos(S.flap), s = Math.sin(S.flap);
    return [PIV.x + qx * c - qy * s, PIV.y + qx * s + qy * c];
  }

  /* ---------- drawing ---------- */
  function drawSky(t) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, W, HZ);
    var g = ctx.createLinearGradient(0, HZ - 120, 0, HZ);
    g.addColorStop(0, "rgba(10,14,40,0)");
    g.addColorStop(1, "rgba(24,22,48,.55)");
    ctx.fillStyle = g; ctx.fillRect(0, HZ - 120, W, 120);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph);
      if (mouse.on) {
        var dx = s.x - mouse.x, dy = s.y - mouse.y, dd = dx * dx + dy * dy;
        if (dd < 9000) s.heat = Math.min(1, s.heat + 0.12 * (1 - dd / 9000));
      }
      s.heat *= 0.95;
      var a = s.a * tw + s.heat * 0.8, r = s.r * (1 + s.heat * 1.6);
      ctx.globalAlpha = Math.min(1, a);
      ctx.fillStyle = s.heat > 0.2 ? "#ffe6b8" : "#dfe8ff";
      ctx.fillRect(s.x - r / 2, s.y - r / 2, r, r);
      if (s.heat > 0.35) {
        ctx.globalAlpha = s.heat * 0.5;
        ctx.fillRect(s.x - r * 3, s.y - 0.4, r * 6, 0.8);
        ctx.fillRect(s.x - 0.4, s.y - r * 3, 0.8, r * 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawSea(t, dt) {
    var g = ctx.createLinearGradient(0, HZ, 0, H);
    g.addColorStop(0, "#04051a"); g.addColorStop(0.5, "#03051a"); g.addColorStop(1, "#050a2a");
    ctx.fillStyle = g; ctx.fillRect(0, HZ, W, SEA);
    ctx.globalCompositeOperation = "lighter";
    var step = W <= 700 ? 9 : 8;
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i];
      ctx.beginPath();
      for (var x = -10; x <= W + 10; x += step) {
        var y = seaY(L, x, t);
        x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = L.grad;
      if (L.halo) { ctx.globalAlpha = 0.22; ctx.lineWidth = L.w * 4.5; ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.lineWidth = L.w; ctx.stroke();
    }
    // golden horizon
    var hg = ctx.createLinearGradient(0, HZ - 14, 0, HZ + 18);
    hg.addColorStop(0, "rgba(255,190,110,0)");
    hg.addColorStop(0.42, "rgba(255,196,120,.32)");
    hg.addColorStop(0.5, "rgba(255,214,150,.55)");
    hg.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = hg; ctx.fillRect(0, HZ - 14, W, 32);
    var hc = ctx.createLinearGradient(0, 0, W, 0);
    hc.addColorStop(0, "rgba(255,206,140,.55)"); hc.addColorStop(0.5, "rgba(255,226,170,1)"); hc.addColorStop(1, "rgba(255,206,140,.55)");
    ctx.fillStyle = hc; ctx.fillRect(0, HZ - 0.8, W, 1.6);
    // glints running along the swells
    for (var k = glints.length - 1; k >= 0; k--) {
      var G = glints[k]; G.x += G.v * dt; G.life -= dt;
      if (G.life <= 0 || G.x < -20 || G.x > W + 20) { glints.splice(k, 1); continue; }
      var Lg = lines[G.li], gy = seaY(Lg, G.x, t), fade = Math.min(1, G.life, (G.max - G.life) * 3);
      ctx.globalAlpha = fade * 0.9;
      var sz = 9 + Lg.d * 12;
      ctx.drawImage(dotW, G.x - sz / 2, gy - sz / 2, sz, sz);
      ctx.globalAlpha = fade * 0.35;
      ctx.strokeStyle = "#bff6ff"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(G.x, gy);
      ctx.lineTo(G.x - G.v * 0.22, seaY(Lg, G.x - G.v * 0.22, t)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function drawBoat(t) {
    var mob = W <= 700, s = mob ? 0.72 : Math.min(1, Math.max(0.75, W / 1400));
    var x = W * (mob ? 0.8 : 0.79) + Math.sin(t * 0.05) * 14;
    var y = HZ + SEA * (mob ? 0.5 : 0.46) + Math.sin(t * 1.2) * 1.6;
    var rock = Math.sin(t * 1.2 + 0.6) * 0.03;
    // lantern light on the water
    ctx.globalCompositeOperation = "lighter";
    for (var r = 0; r < 9; r++) {
      var ry = y + 6 + r * 4.2 * s, rw = (16 - r) * s * (0.8 + 0.4 * Math.sin(t * 3 + r * 1.7));
      ctx.globalAlpha = 0.34 * (1 - r / 9);
      ctx.fillStyle = "#ffbb66";
      ctx.fillRect(x + 22 * s - rw / 2 + Math.sin(t * 2.3 + r) * 2, ry, rw, 1.3);
    }
    var lg = ctx.createRadialGradient(x + 22 * s, y - 20 * s, 0, x + 22 * s, y - 20 * s, 46 * s);
    lg.addColorStop(0, "rgba(255,200,120,.55)"); lg.addColorStop(1, "rgba(255,160,80,0)");
    ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 7);
    ctx.fillStyle = lg; ctx.fillRect(x - 30 * s, y - 70 * s, 100 * s, 100 * s);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;

    ctx.save(); ctx.translate(x, y); ctx.rotate(rock); ctx.scale(s, s);
    var oar = Math.sin(t * 0.9) * 0.25;
    ctx.strokeStyle = "rgba(20,16,22,.95)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(-4 - 34 * Math.cos(0.5 + oar), 4 + 6 * Math.sin(oar)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-2, -12); ctx.lineTo(-2 + 40 * Math.cos(0.42 - oar), 5 - 5 * Math.sin(oar)); ctx.stroke();
    // hull
    ctx.fillStyle = "#07060a";
    ctx.beginPath();
    ctx.moveTo(-34, -6); ctx.quadraticCurveTo(-30, 6, -12, 7); ctx.lineTo(16, 7);
    ctx.quadraticCurveTo(32, 5, 36, -7); ctx.lineTo(-34, -6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,120,.55)"; ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(-33, -6); ctx.lineTo(35, -7); ctx.stroke();
    // rower
    ctx.fillStyle = "#08070b";
    ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(-7, -21); ctx.quadraticCurveTo(-2, -24, 2, -20); ctx.lineTo(4, -6); ctx.fill();
    ctx.beginPath(); ctx.arc(-2.5, -26, 4.2, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,120,.4)"; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(-2.5, -26, 4.2, -0.6, 1.2); ctx.stroke();
    // lantern pole and lantern
    ctx.strokeStyle = "#0b0a0e"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(22, -6); ctx.lineTo(22, -24); ctx.stroke();
    ctx.fillStyle = "#ffe0a6"; ctx.fillRect(19.5, -24, 5, 6);
    ctx.restore();
  }

  function drawWhale(t, dt) {
    var S = whaleState(t);
    // splash of light where the fin meets the water
    var tip = toScreen(S, FIN_TIP.x, FIN_TIP.y);
    ctx.globalCompositeOperation = "lighter";
    var sg = ctx.createRadialGradient(tip[0], HZ, 0, tip[0], HZ, 70);
    sg.addColorStop(0, "rgba(255,236,200,.75)"); sg.addColorStop(0.25, "rgba(255,200,130,.25)"); sg.addColorStop(1, "rgba(255,170,90,0)");
    ctx.fillStyle = sg; ctx.fillRect(tip[0] - 72, HZ - 72, 144, 144);
    ctx.globalCompositeOperation = "source-over";

    // body sprite (mirrored), then the fluke rotated around its pivot
    ctx.save();
    ctx.translate(S.cx, S.cy); ctx.rotate(S.tilt); ctx.scale(-1, 1);
    ctx.drawImage(spriteBody.cv, (-spriteBody.mx - ANCH.x) * LEN, (-spriteBody.my - ANCH.y) * LEN, spriteBody.cv.width / DPR, spriteBody.cv.height / DPR);
    ctx.translate((PIV.x - ANCH.x) * LEN, (PIV.y - ANCH.y) * LEN);
    ctx.rotate(S.flap);
    ctx.drawImage(spriteFluke.cv, -spriteFluke.mx * LEN, -spriteFluke.my * LEN, spriteFluke.cv.width / DPR, spriteFluke.cv.height / DPR);
    ctx.restore();

    // glitter
    ctx.globalCompositeOperation = "lighter";
    for (var i = 0; i < glit.length; i++) {
      var g = glit[i], p = g.part ? flukeLocal(S, g.x, g.y) : [g.x, g.y], sp = toScreen(S, p[0], p[1]);
      if (mouse.on) {
        var dx = sp[0] - mouse.x, dy = sp[1] - mouse.y, dd = dx * dx + dy * dy;
        if (dd < 8100) {
          g.heat = Math.min(1, g.heat + 0.2 * (1 - dd / 8100));
          if (Math.random() < 0.02) sparks.push({ x: sp[0], y: sp[1], vx: rnd(-30, 30), vy: rnd(-40, 10), life: rnd(0.5, 1), warm: true });
        }
      }
      g.heat *= 0.94;
      var tw = Math.sin(t * g.sp + g.ph); tw = 0.25 + 0.75 * tw * tw;
      var a = Math.min(1, tw * 0.85 + g.heat), sz = g.s * (4.5 + g.heat * 9);
      ctx.globalAlpha = a;
      ctx.drawImage(g.heat > 0.25 ? dotG : dotW, sp[0] - sz / 2, sp[1] - sz / 2, sz, sz);
    }

    // stardust from the fluke tips
    if (!reduce) {
      var tips = [flukeLocal(S, -0.135, -0.105), flukeLocal(S, -0.14, 0.08), flukeLocal(S, -0.1, 0.0)];
      for (var rate = dt * 34; rate > 0; rate -= 1) {
        if (Math.random() >= rate) continue;
        var q = pick(tips), sp2 = toScreen(S, q[0] + rnd(-0.01, 0.01), q[1] + rnd(-0.01, 0.01));
        dust.push({ x: sp2[0], y: sp2[1], vx: rnd(8, 34), vy: rnd(-14, 10), life: rnd(1.6, 3.4), r: rnd(0.5, 1.6), warm: Math.random() < 0.35, ph: rnd(0, 7) });
      }
    }
    for (var k = dust.length - 1; k >= 0; k--) {
      var D = dust[k]; D.life -= dt;
      if (D.life <= 0) { dust.splice(k, 1); continue; }
      D.x += D.vx * dt; D.y += D.vy * dt; D.vy += 4 * dt; D.vx *= 0.995;
      var fa = Math.min(1, D.life / 1.2) * (0.6 + 0.4 * Math.sin(t * 9 + D.ph));
      var z = D.r * 5;
      ctx.globalAlpha = fa;
      ctx.drawImage(D.warm ? dotG : dotW, D.x - z / 2, D.y - z / 2, z, z);
    }
    for (var m = sparks.length - 1; m >= 0; m--) {
      var P = sparks[m]; P.life -= dt;
      if (P.life <= 0) { sparks.splice(m, 1); continue; }
      P.x += P.vx * dt; P.y += P.vy * dt; P.vy += 30 * dt;
      var zz = 3 + P.life * 6;
      ctx.globalAlpha = Math.min(1, P.life * 1.4);
      ctx.drawImage(P.warm ? dotG : dotW, P.x - zz / 2, P.y - zz / 2, zz, zz);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }

  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    var t = (now - t0) / 1000;
    if (Math.random() < dt * (W <= 700 ? 2.5 : 4.5) && lines.length)
      glints.push({ li: (Math.random() * lines.length) | 0, x: rnd(0, W), v: rnd(50, 150) * (Math.random() < 0.5 ? 1 : -1), life: rnd(1.4, 3), max: 3 });
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSky(t);
    drawSea(t, dt);
    drawBoat(t);
    drawWhale(t, dt);
    if (running) raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce || !visible || document.hidden) return;
    running = true; last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  foot.addEventListener("pointermove", function (e) {
    var r = foot.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
    if (Math.random() < 0.35) sparks.push({ x: mouse.x, y: mouse.y, vx: rnd(-20, 20), vy: rnd(-30, 5), life: rnd(0.4, 0.8), warm: Math.random() < 0.5 });
  });
  foot.addEventListener("pointerleave", function () { mouse.on = false; });

  resize();
  frame(performance.now());
  if ("ResizeObserver" in window) new ResizeObserver(function () { resize(); if (!running) frame(performance.now()); }).observe(foot);
  else addEventListener("resize", resize);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }, { rootMargin: "100px" }).observe(foot);
  } else { visible = true; start(); }
  document.addEventListener("visibilitychange", function () { (document.hidden || !visible) ? stop() : start(); });
})();
