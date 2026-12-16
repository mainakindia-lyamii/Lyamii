/* Homepage hero: a kolam that draws itself (Gerdes mirror-curve method), one per region, while "hello" changes language */
(function () {
  var cv = document.getElementById("jhK"), hero = document.querySelector(".jh");
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext("2d");
  var REG = [
    { w: "Namaste", lang: "hi", s: "Hello in Hindi, across Delhi and the north", r: "Delhi", c: "#f4b942", c2: "#ff7a3d", n: 6, seed: 11 },
    { w: "Vanakkam", lang: "ta", s: "Hello in Tamil, in Tamil Nadu", r: "Tamil Nadu", c: "#ffb627", c2: "#ff4f79", n: 7, seed: 29 },
    { w: "Khamma Ghani", lang: "mwr", s: "A royal hello in Marwari, Rajasthan", r: "Rajasthan", c: "#ff6fa5", c2: "#ffb36b", n: 6, seed: 47 },
    { w: "Julley", lang: "lbj", s: "Hello in Ladakhi, high in the Himalaya", r: "Ladakh", c: "#7fd4ff", c2: "#c4b5ff", n: 5, seed: 5 },
    { w: "Namaskaram", lang: "ml", s: "Hello in Malayalam, Kerala", r: "Kerala", c: "#6fe0a0", c2: "#e6f06a", n: 7, seed: 73 },
    { w: "Nomoskar", lang: "bn", s: "Hello in Bengali, West Bengal", r: "Bengal", c: "#ff6b5e", c2: "#ffe3c2", n: 6, seed: 91 }
  ];
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, DPR = 1, cur = 0, kol = null, prevKol = null, t0 = 0, raf = 0, running = false, visible = true;
  var mouse = { x: -1e4, y: -1e4, a: 0 };
  var DOTS_T = 900, DRAW_T = 5200, HOLD_T = 3600, FADE_T = 900, CYCLE = DOTS_T + DRAW_T + HOLD_T;

  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

  /* mirror curve kolam on an n x n dot grid, mirrors placed with 8-fold symmetry */
  function buildKolam(n, seed) {
    var N = 2 * n, rnd = rng(seed), mir = {};
    function key(x, y) { return x + "," + y; }
    function images(x, y) { return [[x, y], [N - x, y], [x, N - y], [N - x, N - y], [y, x], [N - y, x], [y, N - x], [N - y, N - x]]; }
    var done = {};
    for (var x = 1; x < N; x++) for (var y = 1; y < N; y++) {
      if ((x + y) % 2 === 0) continue;                 // midpoints: exactly one coordinate odd
      if (done[key(x, y)]) continue;
      var on = rnd() < 0.44;
      images(x, y).forEach(function (p) { done[key(p[0], p[1])] = 1; if (on) mir[key(p[0], p[1])] = 1; });
    }
    function wall(x, y) { return x <= 0 || y <= 0 || x >= N || y >= N || mir[key(x, y)]; }
    var used = {}, loops = [];
    function seg(a, b) { return a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? key(a[0], a[1]) + ">" + key(b[0], b[1]) : key(b[0], b[1]) + ">" + key(a[0], a[1]); }
    for (x = 1; x < N; x++) for (y = 0; y <= N; y++) {
      if ((x + y) % 2 === 0) continue;
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (d0) {
        var p = [x, y], q = [x + d0[0], y + d0[1]];
        if (q[0] < 0 || q[1] < 0 || q[0] > N || q[1] > N) return;
        if (used[seg(p, q)]) return;
        var pts = [], dx = d0[0], dy = d0[1], cx = x, cy = y, guard = 0;
        do {
          pts.push([cx, cy]);
          var nx = cx + dx, ny = cy + dy;
          used[seg([cx, cy], [nx, ny])] = 1;
          cx = nx; cy = ny;
          if (wall(cx, cy)) { if (cy % 2 === 0) dy = -dy; else dx = -dx; }
        } while (!(cx === x && cy === y && dx === d0[0] && dy === d0[1]) && ++guard < 4000);
        if (pts.length > 2) loops.push(pts);
      });
    }
    // straight diagonals where the line passes through, smooth loops where it turns back (quadratic corners)
    var paths = loops.map(function (pts) {
      var out = [], L = pts.length;
      for (var i = 0; i < L; i++) {
        var a = pts[i], b = pts[(i + 1) % L], c = pts[(i + 2) % L];
        var m0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m1 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
        var turn = (b[0] - a[0]) !== (c[0] - b[0]) || (b[1] - a[1]) !== (c[1] - b[1]);
        // at a turn, push the control point out so the loop is round, not pointed
        var cx = b[0], cy = b[1];
        if (turn) { var mx = (m0[0] + m1[0]) / 2, my = (m0[1] + m1[1]) / 2; cx = mx + (b[0] - mx) * 1.9; cy = my + (b[1] - my) * 1.9; }
        for (var k = 0; k < 6; k++) {
          var t = k / 6, it = 1 - t;
          out.push([it * it * m0[0] + 2 * it * t * cx + t * t * m1[0], it * it * m0[1] + 2 * it * t * cy + t * t * m1[1]]);
        }
      }
      out.push(out[0]);
      return out;
    });
    var dots = [];
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) dots.push([2 * i + 1, 2 * j + 1]);
    return { n: n, N: N, paths: paths, dots: dots };
  }

  function toPx(k) {           // grid units -> canvas pixels, diamond orientation
    var u = W * 0.8 / k.N, c = W / 2, h = k.N / 2;
    return function (p) { return [c + (p[0] - h) * u, c + (p[1] - h) * u]; };
  }
  function prep(k) {
    var f = toPx(k);
    k.px = k.paths.map(function (pts) { return pts.map(f); });
    k.dpx = k.dots.map(f);
    k.u = W * 0.8 / k.N;
  }

  function resize() {
    var r = cv.getBoundingClientRect(); W = Math.max(200, Math.round(r.width));
    DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = W * DPR; cv.height = W * DPR;
    if (kol) prep(kol); if (prevKol) prep(prevKol);
  }

  function rgba(hex, a) { var v = parseInt(hex.slice(1), 16); return "rgba(" + (v >> 16) + "," + (v >> 8 & 255) + "," + (v & 255) + "," + a + ")"; }

  function drawKolam(k, reg, prog, alpha, t) {
    if (alpha <= 0) return;
    var dp = Math.min(1, prog.dots), lp = prog.line;
    // dots (pulli)
    k.dpx.forEach(function (d, i) {
      var delay = (i % k.n + Math.floor(i / k.n)) / (2 * k.n), a = Math.max(0, Math.min(1, (dp - delay * .6) / .4));
      if (a <= 0) return;
      var dm = Math.hypot(d[0] - mouse.x, d[1] - mouse.y), near = Math.max(0, 1 - dm / 90) * mouse.a;
      var r = (k.u * .12 + near * k.u * .16) * (0.6 + .4 * a);
      ctx.fillStyle = rgba(reg.c2, alpha * a * (.55 + near * .45));
      ctx.beginPath(); ctx.arc(d[0], d[1], r, 0, 6.283); ctx.fill();
      if (near > .05) { ctx.fillStyle = rgba(reg.c, alpha * near * .25); ctx.beginPath(); ctx.arc(d[0], d[1], r * 3, 0, 6.283); ctx.fill(); }
    });
    if (lp <= 0) return;
    var lw = Math.max(1.6, k.u * .06);
    k.px.forEach(function (pts, li) {
      var m = Math.max(2, Math.floor(pts.length * lp));
      // glow + core, drawn as one path each
      for (var pass = 0; pass < 2; pass++) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < m; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        if (pass === 0) { ctx.strokeStyle = rgba(reg.c, alpha * .16); ctx.lineWidth = lw * 4.2; }
        else { ctx.strokeStyle = rgba(li % 3 === 1 ? reg.c2 : reg.c, alpha * .95); ctx.lineWidth = lw; }
        ctx.stroke();
      }
      // pen tip while drawing
      if (lp < 1) {
        var tip = pts[m - 1];
        var g = ctx.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], lw * 6);
        g.addColorStop(0, rgba("#ffffff", alpha * .9)); g.addColorStop(.3, rgba(reg.c, alpha * .6)); g.addColorStop(1, rgba(reg.c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tip[0], tip[1], lw * 6, 0, 6.283); ctx.fill();
      }
      // a light that runs along the finished kolam
      if (lp >= 1 && !reduce) {
        var L = pts.length, s = Math.floor(((t / 2600 + li * .37) % 1) * L), span = Math.floor(L * .08);
        ctx.beginPath();
        for (var j = 0; j < span; j++) { var q = pts[(s + j) % L]; if (j === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]); }
        ctx.strokeStyle = rgba("#fff6e0", alpha * .55); ctx.lineWidth = lw * 1.1; ctx.stroke();
      }
    });
  }

  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }

  function frame(now) {
    raf = 0;
    if (!running) return;
    var t = now - t0;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, W);
    // soft halo at the centre and under the pointer
    var reg = REG[cur];
    var hg = ctx.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W * .5);
    hg.addColorStop(0, rgba(reg.c, .10)); hg.addColorStop(1, rgba(reg.c, 0));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, W);
    mouse.a += ((mouse.x > -1e3 ? 1 : 0) - mouse.a) * .08;
    if (mouse.a > .02) {
      var mg = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 110);
      mg.addColorStop(0, rgba(reg.c, .16 * mouse.a)); mg.addColorStop(1, rgba(reg.c, 0));
      ctx.fillStyle = mg; ctx.fillRect(0, 0, W, W);
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // slow turn of the whole drawing
    var rot = reduce ? 0 : Math.sin(now / 9000) * .035;
    ctx.translate(W / 2, W / 2); ctx.rotate(rot); ctx.translate(-W / 2, -W / 2);
    if (prevKol && t < FADE_T) drawKolam(prevKol, REG[(cur - 1 + REG.length) % REG.length], { dots: 1, line: 1 }, 1 - t / FADE_T, now);
    var dots = reduce ? 1 : t / DOTS_T, line = reduce ? 1 : ease(Math.max(0, Math.min(1, (t - DOTS_T * .7) / DRAW_T)));
    drawKolam(kol, reg, { dots: dots, line: line }, 1, now);
    ctx.globalCompositeOperation = "source-over";
    if (!reduce && t > CYCLE) next();
    if (running) raf = requestAnimationFrame(frame);
  }

  var hello = document.getElementById("jhHello"), hw = document.getElementById("jhW"), hs = document.getElementById("jhS"), hr = document.getElementById("jhR");
  function setRegion(i, instant) {
    var reg = REG[i];
    hero.style.setProperty("--acc", reg.c); hero.style.setProperty("--acc2", reg.c2);
    function text() { hw.textContent = reg.w; hw.lang = reg.lang; hs.textContent = reg.s; hr.textContent = "In the colours of " + reg.r; }
    if (instant) text();
    else { hello.classList.add("swap"); setTimeout(function () { text(); hello.classList.remove("swap"); }, 450); }
  }
  function next() {
    cur = (cur + 1) % REG.length;
    prevKol = kol; kol = buildKolam(REG[cur].n, REG[cur].seed); prep(kol);
    t0 = performance.now(); setRegion(cur);
  }
  function start() { if (running || !visible) return; running = true; t0 = performance.now() - (t0 ? 0 : 0); raf = requestAnimationFrame(frame); }
  function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }

  cv.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) * W / r.width; mouse.y = (e.clientY - r.top) * W / r.height; });
  cv.addEventListener("pointerleave", function () { mouse.x = mouse.y = -1e4; });

  resize();
  kol = buildKolam(REG[0].n, REG[0].seed); prep(kol); setRegion(0, true);
  t0 = performance.now();
  var ro = window.ResizeObserver ? new ResizeObserver(function () { resize(); if (!running) frame(performance.now()); }) : null;
  if (ro) ro.observe(cv); else addEventListener("resize", resize);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); else stop(); }).observe(cv);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else { visible = true; start(); } });
  start();
  window.__jh = { go: function (i) { cur = (i - 1 + REG.length) % REG.length; next(); }, at: function (ms) { t0 = performance.now() - ms; } };
})();
