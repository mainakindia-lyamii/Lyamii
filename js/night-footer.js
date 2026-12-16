/* Lyamii night footer: a starry sky, a neon-lined sea with glints running along the swells,
   and a glittering humpback whale that glides past, shedding stardust from its tail.
   Stars and the whale flare where the cursor passes. Added to every page's <footer>. */
(function () {
  "use strict";
  var foot = document.querySelector("footer");
  if (!foot || foot.dataset.night) return;
  foot.dataset.night = "1";

  var css = document.createElement("style");
  css.textContent =
    "footer.nf{--nf-sea:240px;position:relative;overflow:hidden;isolation:isolate;background:linear-gradient(180deg,#03050c 0%,#060b1c 45%,#0a1530 78%,#071026 100%)!important;color:#d9e2f2;padding-bottom:calc(var(--nf-sea) + 10px)!important}" +
    "footer.nf>.wrap{position:relative;z-index:2}" +
    "footer.nf canvas.nf-c{position:absolute;inset:0;width:100%;height:100%;z-index:0;display:block;pointer-events:none}" +
    "footer.nf .copy{position:absolute;left:0;right:0;bottom:16px;z-index:2;text-align:center;color:rgba(217,226,242,.72);text-shadow:0 1px 8px #020510}" +
    "footer.nf h5{color:#fff}footer.nf a{color:#cfd9ec}footer.nf a:hover{color:#7ff3ff}" +
    "@media(max-width:700px){footer.nf{--nf-sea:190px}}";
  document.head.appendChild(css);
  foot.classList.add("nf");

  // keep the copyright line inside the sea band, at the very bottom
  var copy = foot.querySelector(".copy");
  if (copy) foot.appendChild(copy);

  var cv = document.createElement("canvas");
  cv.className = "nf-c";
  cv.setAttribute("aria-hidden", "true");
  foot.insertBefore(cv, foot.firstChild);
  var ctx = cv.getContext("2d");
  if (!ctx) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1, SEA = 210, stars = [], dust = [], sparks = [], glints = [], whalePts = [];
  var mouse = { x: -999, y: -999, on: false, t: 0 };
  var running = false, visible = false, raf = 0, t0 = performance.now(), last = t0;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- humpback whale, facing right, in a 0..1 box (length 1) ---------- */
  // body: knobbly head on the right, small dorsal hump, tail stock on the left
  function bodyPath(p) {
    p.moveTo(0.995, 0.525);                                  // rounded snout
    p.bezierCurveTo(0.99, 0.48, 0.95, 0.445, 0.87, 0.43);    // flat, knobbly head
    p.bezierCurveTo(0.74, 0.405, 0.58, 0.40, 0.45, 0.415);
    p.bezierCurveTo(0.41, 0.395, 0.385, 0.385, 0.365, 0.40); // small dorsal hump
    p.bezierCurveTo(0.28, 0.44, 0.20, 0.475, 0.14, 0.495);   // tail stock
    p.lineTo(0.135, 0.515);
    p.bezierCurveTo(0.22, 0.55, 0.34, 0.595, 0.48, 0.615);   // belly
    p.bezierCurveTo(0.66, 0.64, 0.84, 0.615, 0.94, 0.575);   // pleated throat
    p.bezierCurveTo(0.97, 0.56, 0.995, 0.545, 0.995, 0.525);
    p.closePath();
  }
  // long pectoral fin, the humpback's signature
  function finPath(p) {
    p.moveTo(0.70, 0.60);
    p.bezierCurveTo(0.66, 0.70, 0.58, 0.80, 0.50, 0.86);
    p.bezierCurveTo(0.48, 0.875, 0.47, 0.86, 0.49, 0.84);
    p.bezierCurveTo(0.55, 0.77, 0.60, 0.69, 0.63, 0.61);
    p.closePath();
  }
  // fluke, drawn around its own pivot at the tail stock (0,0)
  function flukePath(p) {
    p.moveTo(0.02, 0);
    p.bezierCurveTo(-0.04, -0.03, -0.09, -0.10, -0.12, -0.15);
    p.bezierCurveTo(-0.09, -0.08, -0.07, -0.03, -0.06, 0);
    p.bezierCurveTo(-0.07, 0.03, -0.09, 0.08, -0.12, 0.15);
    p.bezierCurveTo(-0.09, 0.10, -0.04, 0.03, 0.02, 0);
    p.closePath();
  }
  var P_BODY = new Path2D(); bodyPath(P_BODY);
  var P_FIN = new Path2D(); finPath(P_FIN);
  var P_FLUKE = new Path2D(); flukePath(P_FLUKE);
  // throat grooves and eye, as hairlines
  var P_LINES = new Path2D();
  for (var g = 0; g < 4; g++) {
    P_LINES.moveTo(0.95 - g * 0.012, 0.545 + g * 0.012);
    P_LINES.quadraticCurveTo(0.80, 0.60 + g * 0.006, 0.64 - g * 0.02, 0.60 + g * 0.007);
  }

  // glitter points sampled inside the shapes (once, on a scratch canvas)
  (function sample() {
    var s = document.createElement("canvas").getContext("2d");
    var tries = 0;
    while (whalePts.length < 420 && tries < 20000) {
      tries++;
      var x = Math.random(), y = Math.random();
      var part = s.isPointInPath(P_BODY, x, y) ? 0 : s.isPointInPath(P_FIN, x, y) ? 1 : -1;
      if (part < 0) continue;
      whalePts.push({ x: x, y: y, part: part, ph: rnd(0, 6.28), sp: rnd(1.5, 4), r: rnd(0.5, 1.4) });
    }
    tries = 0; var n = 0;
    while (n < 60 && tries < 6000) {
      tries++;
      var fx = rnd(-0.13, 0.03), fy = rnd(-0.16, 0.16);
      if (!s.isPointInPath(P_FLUKE, fx, fy)) continue;
      whalePts.push({ x: fx, y: fy, part: 2, ph: rnd(0, 6.28), sp: rnd(1.5, 4), r: rnd(0.5, 1.3) }); n++;
    }
  })();

  /* ---------- sea ---------- */
  var LAYERS = [
    { amp: 7, k: 0.010, w: 0.55, off: 0.18, c: "56,189,248", a: 0.55, lw: 1.4 },
    { amp: 9, k: 0.0085, w: -0.42, off: 0.34, c: "34,211,238", a: 0.7, lw: 1.6 },
    { amp: 11, k: 0.0068, w: 0.33, off: 0.52, c: "125,249,255", a: 0.9, lw: 1.8 },
    { amp: 13, k: 0.0052, w: -0.26, off: 0.72, c: "59,130,246", a: 0.6, lw: 1.6 }
  ];
  function seaY(L, x, t) {
    var base = H - SEA + SEA * L.off;
    return base + L.amp * Math.sin(x * L.k + t * L.w * 2) + L.amp * 0.45 * Math.sin(x * L.k * 2.3 - t * L.w * 1.3 + 1.7);
  }

  function resize() {
    var r = foot.getBoundingClientRect();
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    SEA = W < 700 ? 190 : 240;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.round(W * (H - SEA * 0.6) / 2600);
    stars = [];
    for (var i = 0; i < n; i++) stars.push({ x: rnd(0, W), y: rnd(0, H - SEA * 0.55), r: rnd(0.3, 1.3), ph: rnd(0, 6.28), sp: rnd(0.6, 2.2), f: 0 });
    glints = [];
    LAYERS.forEach(function (L, li) {
      for (var j = 0; j < (W < 700 ? 3 : 6); j++) glints.push({ li: li, x: rnd(0, W), v: rnd(30, 90) * (Math.random() < 0.5 ? -1 : 1), ph: rnd(0, 6.28) });
    });
  }

  /* ---------- whale motion ---------- */
  var CYCLE = 34; // seconds to cross
  function whaleState(t) {
    var len = Math.min(Math.max(W * 0.2, 170), 300);
    var u = (t % CYCLE) / CYCLE;
    var x = -len * 1.2 + u * (W + len * 2.4);
    var yBase = H - SEA * 0.80;
    var y = yBase + Math.sin(u * Math.PI * 2) * SEA * 0.07 + Math.sin(t * 0.9) * 4;
    var dy = Math.cos(u * Math.PI * 2) * SEA * 0.07 * (Math.PI * 2 / CYCLE) / ((W + len * 2.4) / CYCLE);
    return { x: x, y: y, len: len, rot: Math.atan(dy) * 0.9, flap: Math.sin(t * 2.2) * 0.32 };
  }
  // map a whale-local point to screen
  function toScreen(s, px, py) {
    var lx = (px - 0.5) * s.len, ly = (py - 0.5) * s.len;
    var c = Math.cos(s.rot), sn = Math.sin(s.rot);
    return { x: s.x + lx * c - ly * sn, y: s.y + lx * sn + ly * c };
  }
  var PIV = { x: 0.135, y: 0.505 };
  function flukeToBody(s, fx, fy) {
    var c = Math.cos(s.flap), sn = Math.sin(s.flap);
    return { x: PIV.x + fx * c - fy * sn, y: PIV.y + fx * sn + fy * c };
  }

  /* ---------- drawing ---------- */
  function drawSky(t) {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.45 + 0.55 * Math.sin(t * s.sp + s.ph);
      if (mouse.on) {
        var d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
        if (d < 110) s.f = Math.min(1, s.f + (1 - d / 110) * 0.25);
      }
      s.f *= 0.96;
      var a = Math.min(1, 0.25 + tw * 0.6 + s.f);
      var r = s.r * (1 + s.f * 2.2);
      ctx.fillStyle = "rgba(220,235,255," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 6.283); ctx.fill();
      if (s.f > 0.25) {
        ctx.strokeStyle = "rgba(170,240,255," + (s.f * 0.6).toFixed(3) + ")";
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(s.x - r * 4, s.y); ctx.lineTo(s.x + r * 4, s.y); ctx.moveTo(s.x, s.y - r * 4); ctx.lineTo(s.x, s.y + r * 4); ctx.stroke();
      }
    }
  }

  function drawSea(t, dt) {
    // dark water under the first swell
    var top = H - SEA + SEA * 0.18 - 10;
    var gw = ctx.createLinearGradient(0, top, 0, H);
    gw.addColorStop(0, "rgba(6,20,48,0)"); gw.addColorStop(0.35, "rgba(5,18,44,.75)"); gw.addColorStop(1, "rgba(3,8,22,.95)");
    ctx.fillStyle = gw; ctx.fillRect(0, top, W, H - top);
    var step = W < 700 ? 10 : 8;
    LAYERS.forEach(function (L) {
      ctx.beginPath();
      for (var x = -10; x <= W + 10; x += step) { var y = seaY(L, x, t); x < 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "rgba(" + L.c + "," + (L.a * 0.18).toFixed(3) + ")"; ctx.lineWidth = L.lw * 6; ctx.stroke(); // neon halo
      ctx.strokeStyle = "rgba(" + L.c + "," + (L.a * 0.35).toFixed(3) + ")"; ctx.lineWidth = L.lw * 2.6; ctx.stroke();
      ctx.strokeStyle = "rgba(" + L.c + "," + L.a + ")"; ctx.lineWidth = L.lw; ctx.stroke();
    });
    // glints running along the swells
    for (var i = 0; i < glints.length; i++) {
      var gl = glints[i], L = LAYERS[gl.li];
      gl.x += gl.v * dt; if (gl.x > W + 20) gl.x = -20; if (gl.x < -20) gl.x = W + 20;
      var y = seaY(L, gl.x, t), a = 0.55 + 0.45 * Math.sin(t * 3 + gl.ph);
      var rg = ctx.createRadialGradient(gl.x, y, 0, gl.x, y, 14);
      rg.addColorStop(0, "rgba(235,255,255," + a.toFixed(3) + ")"); rg.addColorStop(0.3, "rgba(125,249,255," + (a * 0.5).toFixed(3) + ")"); rg.addColorStop(1, "rgba(125,249,255,0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(gl.x, y, 14, 0, 6.283); ctx.fill();
      ctx.strokeStyle = "rgba(235,255,255," + (a * 0.8).toFixed(3) + ")"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(gl.x - 9, y); ctx.lineTo(gl.x + 9, y); ctx.stroke();
    }
  }

  function drawWhale(t, dt) {
    var s = whaleState(t);
    if (s.x < -s.len * 1.1 || s.x > W + s.len * 1.1) return s;
    var near = 0;
    if (mouse.on) { var d = Math.hypot(mouse.x - s.x, mouse.y - s.y); near = Math.max(0, 1 - d / (s.len * 0.75)); }
    // soft glow body
    ctx.save();
    ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.scale(s.len, s.len); ctx.translate(-0.5, -0.5);
    var gb = ctx.createLinearGradient(0, 0.35, 0, 0.65);
    gb.addColorStop(0, "rgba(40,90,170," + (0.28 + near * 0.2).toFixed(3) + ")"); gb.addColorStop(1, "rgba(10,30,80," + (0.2 + near * 0.15).toFixed(3) + ")");
    ctx.fillStyle = gb; ctx.fill(P_BODY); ctx.fill(P_FIN);
    ctx.lineWidth = 1.3 / s.len;
    ctx.strokeStyle = "rgba(150,230,255," + (0.55 + near * 0.4).toFixed(3) + ")";
    ctx.stroke(P_BODY); ctx.stroke(P_FIN);
    ctx.strokeStyle = "rgba(150,230,255," + (0.22 + near * 0.3).toFixed(3) + ")"; ctx.lineWidth = 0.8 / s.len; ctx.stroke(P_LINES);
    ctx.fillStyle = "rgba(220,250,255,.9)"; ctx.beginPath(); ctx.arc(0.875, 0.49, 0.006, 0, 6.283); ctx.fill();
    // fluke on its pivot
    ctx.save(); ctx.translate(PIV.x, PIV.y); ctx.rotate(s.flap);
    ctx.fillStyle = gb; ctx.fill(P_FLUKE);
    ctx.lineWidth = 1.3 / s.len; ctx.strokeStyle = "rgba(150,230,255," + (0.55 + near * 0.4).toFixed(3) + ")"; ctx.stroke(P_FLUKE);
    ctx.restore();
    ctx.restore();
    // glitter
    for (var i = 0; i < whalePts.length; i++) {
      var p = whalePts[i];
      var q = p.part === 2 ? flukeToBody(s, p.x, p.y) : p;
      var sc = toScreen(s, q.x, q.y);
      var tw = Math.max(0, Math.sin(t * p.sp + p.ph));
      var flare = 0;
      if (mouse.on) { var dm = Math.hypot(sc.x - mouse.x, sc.y - mouse.y); if (dm < 70) flare = 1 - dm / 70; }
      var a = Math.min(1, 0.15 + tw * tw * 0.85 + flare + near * 0.25);
      var r = p.r * (1 + flare * 1.8 + tw * 0.4);
      ctx.fillStyle = flare > 0.2 ? "rgba(255,244,214," + a.toFixed(3) + ")" : "rgba(200,245,255," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(sc.x, sc.y, r, 0, 6.283); ctx.fill();
      if (flare > 0.5 && Math.random() < 0.05) spark(sc.x, sc.y, 1);
    }
    // stardust from the tail
    if (!reduce) {
      var tip = flukeToBody(s, -0.11, Math.random() < 0.5 ? -0.13 : 0.13), tp = toScreen(s, tip.x, tip.y);
      var mid = flukeToBody(s, -0.06, 0), mp = toScreen(s, mid.x, mid.y);
      for (var k = 0; k < 2; k++) {
        var src = Math.random() < 0.6 ? tp : mp;
        dust.push({ x: src.x + rnd(-3, 3), y: src.y + rnd(-3, 3), vx: rnd(-28, -6), vy: rnd(-6, 14), life: 1, dec: rnd(0.25, 0.5), r: rnd(0.5, 1.6), ph: rnd(0, 6.28) });
      }
    }
    return s;
  }

  function spark(x, y, n) {
    for (var i = 0; i < n; i++) sparks.push({ x: x, y: y, vx: rnd(-40, 40), vy: rnd(-40, 30), life: 1, dec: rnd(1.2, 2.2), r: rnd(0.8, 1.8) });
  }

  function drawParticles(t, dt) {
    var i, p;
    for (i = dust.length - 1; i >= 0; i--) {
      p = dust[i]; p.life -= p.dec * dt;
      if (p.life <= 0) { dust.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 4 * dt;
      var a = p.life * (0.5 + 0.5 * Math.sin(t * 8 + p.ph));
      ctx.fillStyle = "rgba(255,240,200," + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + 0.3, 0, 6.283); ctx.fill();
    }
    if (dust.length > 500) dust.splice(0, dust.length - 500);
    for (i = sparks.length - 1; i >= 0; i--) {
      p = sparks[i]; p.life -= p.dec * dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96;
      ctx.fillStyle = "rgba(170,245,255," + p.life.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + 0.2, 0, 6.283); ctx.fill();
    }
    if (sparks.length > 300) sparks.splice(0, sparks.length - 300);
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    drawSky(t);
    drawSea(t, dt);
    drawWhale(t, dt);
    drawParticles(t, dt);
    if (running) raf = requestAnimationFrame(frame);
  }

  function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  foot.addEventListener("pointermove", function (e) {
    var r = foot.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (mouse.on && Math.random() < 0.35) spark(x, y, 1);
    mouse.x = x; mouse.y = y; mouse.on = true;
  }, { passive: true });
  foot.addEventListener("pointerleave", function () { mouse.on = false; });

  resize();
  if ("ResizeObserver" in window) new ResizeObserver(function () { resize(); if (!running) frame(performance.now()); }).observe(foot);
  else addEventListener("resize", resize);

  if (reduce) {
    // one still frame: whale mid-glide, no motion
    t0 = performance.now() - CYCLE * 0.45 * 1000;
    frame(performance.now());
    return;
  }
  // the whale starts its glide part-way across so it is visible when the footer first appears
  t0 = performance.now() - CYCLE * 0.18 * 1000;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }, { rootMargin: "100px" }).observe(foot);
  } else { visible = true; start(); }
  document.addEventListener("visibilitychange", function () { (document.hidden || !visible) ? stop() : start(); });
})();
