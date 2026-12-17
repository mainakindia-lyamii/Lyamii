/* Lyamii footer: circuit traces grow out from small chips and the footer edges,
   then pulses of light run along them. Brighter near the bottom, faint behind the text.
   Runs only while the footer is on screen; reduced motion shows the finished board. */
(function () {
  "use strict";
  var foot = document.querySelector("footer");
  if (!foot || foot.dataset.cf) return;
  foot.dataset.cf = "1";
  foot.classList.add("cf");
  var cv = document.createElement("canvas");
  cv.className = "cf-c"; cv.setAttribute("aria-hidden", "true");
  foot.insertBefore(cv, foot.firstChild);
  var ctx = cv.getContext("2d"); if (!ctx) return;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var layer = document.createElement("canvas"), lc = layer.getContext("2d");
  var W, H, dpr, G = 16, cols, rows, occ, traces, chips, pulses, grown, t0, vis = false, raf = 0, last = 0;
  var DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var GREEN = "143,209,107", CYAN = "95,214,196";

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fade(y) { var k = y / H; return 0.28 + 0.72 * Math.pow(k, 1.6); }   /* faint at the top, bright at the bottom */
  function free(c, r) { return c > 0 && r > 0 && c < cols && r < rows && !occ[r * cols + c]; }
  function take(c, r) { occ[r * cols + c] = 1; }

  function trace(c, r, d, len, hue) {
    var pts = [[c, r]], n = 0, seg = Math.floor(rnd(3, 9));
    take(c, r);
    while (n < len) {
      if (seg-- <= 0) { d = (d + (Math.random() < .5 ? 1 : 7)) % 8; seg = Math.floor(rnd(3, 10)); }
      var nc = c + DIRS[d][0], nr = r + DIRS[d][1];
      if (!free(nc, nr)) { d = (d + (Math.random() < .5 ? 1 : 7)) % 8; nc = c + DIRS[d][0]; nr = r + DIRS[d][1]; if (!free(nc, nr)) break; }
      c = nc; r = nr; take(c, r); pts.push([c, r]); n++;
    }
    if (pts.length < 4) return null;
    var P = pts.map(function (p) { return [p[0] * G, p[1] * G]; }), L = [0];
    for (var i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { p: P, L: L, len: L[L.length - 1], hue: hue, delay: 0, drawn: 0 };
  }
  function at(t, s) {
    var i = 1; while (i < t.L.length - 1 && t.L[i] < s) i++;
    var a = t.p[i - 1], b = t.p[i], f = (s - t.L[i - 1]) / ((t.L[i] - t.L[i - 1]) || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }

  function build() {
    var r = foot.getBoundingClientRect();
    W = Math.max(320, Math.round(r.width)); H = Math.max(200, Math.round(foot.scrollHeight));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    [cv, layer].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
    cv.style.height = H + "px";
    lc.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lc.clearRect(0, 0, W, H);
    cols = Math.floor(W / G); rows = Math.floor(H / G); occ = new Uint8Array(cols * rows);
    traces = []; chips = []; pulses = []; grown = false;
    /* chips: a few small processors, mostly in the lower part */
    var nChips = W < 700 ? 2 : 4;
    for (var k = 0; k < nChips; k++) {
      var cw = Math.floor(rnd(4, 7)), ch = Math.floor(rnd(3, 5));
      var cx = Math.floor(((k + .5) / nChips) * cols + rnd(-3, 3)) - (cw >> 1), cy = rows - ch - Math.floor(rnd(2, 4));
      chips.push({ c: cx, r: cy, w: cw, h: ch });
      for (var yy = cy - 1; yy <= cy + ch + 1; yy++) for (var xx = cx - 1; xx <= cx + cw + 1; xx++) if (xx > 0 && yy > 0 && xx < cols && yy < rows) take(xx, yy);
      /* pins leave every side */
      for (var px = cx + 1; px < cx + cw; px += 1) { add(px, cy - 2, 6, 0); add(px, cy + ch + 2, 2, 0); }
      for (var py = cy + 1; py < cy + ch; py += 1) { add(cx - 2, py, 4, 0); add(cx + cw + 2, py, 0, 0); }
    }
    /* traces creeping in from the left and right edges */
    for (var e = 0; e < rows; e += Math.floor(rnd(2, 5))) { add(1, e, Math.random() < .5 ? 0 : 1, 0.15); add(cols - 1, e, Math.random() < .5 ? 4 : 3, 0.15); }
    /* a few loose ones from the bottom edge */
    for (var b = 2; b < cols; b += Math.floor(rnd(4, 9))) add(b, rows - 1, 6, 0.1);
    traces.forEach(function (t) { t.delay = t.delay + rnd(0, 2.8); });
    t0 = performance.now();
    function add(c, r, d, wait) {
      if (!free(c, r)) return;
      var t = trace(c, r, d, Math.floor(rnd(10, 46)), Math.random() < .2 ? CYAN : GREEN);
      if (t) { t.delay = wait * 10; traces.push(t); }
    }
  }

  function drawChip(g, c) {
    var x = c.c * G, y = c.r * G, w = c.w * G, h = c.h * G, a = fade(y + h / 2);
    g.fillStyle = "rgba(10,16,12,.9)"; g.strokeStyle = "rgba(" + GREEN + "," + (.55 * a) + ")"; g.lineWidth = 1.2;
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, 4); else g.rect(x, y, w, h); g.fill(); g.stroke();
    g.strokeStyle = "rgba(" + GREEN + "," + (.25 * a) + ")"; g.strokeRect(x + 5, y + 5, w - 10, h - 10);
    g.fillStyle = "rgba(" + GREEN + "," + (.5 * a) + ")"; g.beginPath(); g.arc(x + 9, y + 9, 2, 0, 7); g.fill();
  }
  function drawSeg(g, t, from, to) {
    if (to <= from) return;
    var a = fade(at(t, (from + to) / 2)[1]);
    g.strokeStyle = "rgba(" + t.hue + "," + (.32 * a) + ")"; g.lineWidth = 1.4; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); var p = at(t, from); g.moveTo(p[0], p[1]);
    for (var i = 1; i < t.L.length; i++) if (t.L[i] > from && t.L[i] < to) g.lineTo(t.p[i][0], t.p[i][1]);
    p = at(t, to); g.lineTo(p[0], p[1]); g.stroke();
  }
  function drawPads(g, t) {
    var s = t.p[0], e = t.p[t.p.length - 1], a = fade(e[1]);
    g.fillStyle = "rgba(" + t.hue + "," + (.55 * a) + ")";
    g.beginPath(); g.arc(s[0], s[1], 1.8, 0, 7); g.fill();
    g.strokeStyle = "rgba(" + t.hue + "," + (.6 * a) + ")"; g.lineWidth = 1.3;
    g.beginPath(); g.arc(e[0], e[1], 3.4, 0, 7); g.stroke();
  }

  function frame(now) {
    raf = 0; if (!vis) return;
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    var T = (now - t0) / 1000, speed = 85, done = true;
    if (!grown) {
      traces.forEach(function (t) {
        var target = Math.max(0, Math.min(t.len, (T - t.delay) * speed));
        if (target > t.drawn) { drawSeg(lc, t, t.drawn, target); t.drawn = target; if (t.drawn >= t.len) drawPads(lc, t); }
        if (t.drawn < t.len) done = false;
      });
      if (T > .3) chips.forEach(function (c) { if (!c.on) { drawChip(lc, c); c.on = 1; } });
      grown = done;
    }
    ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H);
    /* growing tips glow while spreading */
    if (!grown) traces.forEach(function (t) { if (t.drawn > 0 && t.drawn < t.len) glow(at(t, t.drawn), t.hue, 1); });
    /* pulses run along finished traces */
    if (traces.length && pulses.length < (W < 700 ? 7 : 16) && Math.random() < dt * 6) {
      var tr = traces[Math.floor(Math.random() * traces.length)];
      if (tr.drawn >= tr.len) pulses.push({ t: tr, s: 0, v: rnd(90, 200) });
    }
    for (var i = pulses.length - 1; i >= 0; i--) {
      var pu = pulses[i]; pu.s += pu.v * dt;
      if (pu.s >= pu.t.len) { pulses.splice(i, 1); continue; }
      for (var k = 5; k >= 0; k--) { var s = pu.s - k * 5; if (s > 0) glow(at(pu.t, s), pu.t.hue, (1 - k / 6) * .85); }
    }
    raf = requestAnimationFrame(frame);
  }
  function glow(p, hue, a) {
    a *= fade(p[1]);
    var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], 7);
    g.addColorStop(0, "rgba(" + hue + "," + a + ")"); g.addColorStop(1, "rgba(" + hue + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(235,255,225," + a + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], 1.4, 0, 7); ctx.fill();
  }
  function finish() { traces.forEach(function (t) { drawSeg(lc, t, 0, t.len); drawPads(lc, t); t.drawn = t.len; }); chips.forEach(function (c) { drawChip(lc, c); }); grown = true; ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H); }

  function start() { build(); if (still) finish(); else if (vis && !raf) { last = 0; raf = requestAnimationFrame(frame); } }
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(foot.getBoundingClientRect().width - W) > 40) { cancelAnimationFrame(raf); raf = 0; start(); } }, 250); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
      if (vis && !still && !raf) { if (!traces) start(); else { last = 0; raf = requestAnimationFrame(frame); } }
    }, { rootMargin: "100px" }).observe(foot);
  } else vis = true;
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (vis && !still && !raf) { last = 0; raf = requestAnimationFrame(frame); } });
  if (still || document.readyState === "complete") start(); else window.addEventListener("load", start);
  /* the currency picker is added after load and changes the height */
  setTimeout(function () { if (Math.abs(foot.scrollHeight - H) > 20) { cancelAnimationFrame(raf); raf = 0; start(); } }, 1200);
})();
