/* Lyamii footer: a living circuit board.
   A CPU, a GPU with spinning fans, memory sticks and small parts sit along the bottom.
   Traces grow out of their pins and the footer edges, then pulses of data flow into the
   chips, which glow when they arrive. Faint behind the text, bright along the bottom.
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
  var W, H, dpr, G = 16, cols, rows, occ, traces, parts, pulses, grown, t0, vis = false, raf = 0, last = 0, T = 0;
  var DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var GREEN = "143,209,107", CYAN = "95,214,196", GOLD = "214,170,84", AMBER = "255,154,60";
  var MONO = "600 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fade(y) { var k = y / H; return 0.22 + 0.78 * Math.pow(k, 1.8); }
  function inside(c, r) { return c > 0 && r > 0 && c < cols && r < rows; }
  function free(c, r) { return inside(c, r) && !occ[r * cols + c]; }
  function take(c, r) { if (inside(c, r)) occ[r * cols + c] = 1; }
  function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

  /* ---------- traces ---------- */
  function trace(c, r, d, len, hue, part) {
    var pts = [[c, r]], n = 0, seg = Math.floor(rnd(2, 7));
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
    return { p: P, L: L, len: L[L.length - 1], hue: hue, delay: 0, drawn: 0, part: part };
  }
  function at(t, s) {
    var i = 1; while (i < t.L.length - 1 && t.L[i] < s) i++;
    var a = t.p[i - 1], b = t.p[i], f = (s - t.L[i - 1]) / ((t.L[i] - t.L[i - 1]) || 1);
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }
  function addTrace(c, r, d, min, max, part, wait) {
    if (!free(c, r)) return;
    var t = trace(c, r, d, Math.floor(rnd(min, max)), part && part.hue || (Math.random() < .2 ? CYAN : GREEN), part);
    if (t) { t.delay = wait + rnd(0, 2.6); traces.push(t); }
  }

  /* ---------- parts ---------- */
  function place(kind, c, r, w, h, label, hue) {
    var p = { kind: kind, c: c, r: r, w: w, h: h, x: c * G, y: r * G, pw: w * G, ph: h * G, label: label, hue: hue || GREEN, e: 0, on: 0, spin: rnd(0, 6) };
    for (var yy = r - 1; yy <= r + h; yy++) for (var xx = c - 1; xx <= c + w; xx++) take(xx, yy);
    parts.push(p); return p;
  }
  function pins(p, sides, step) {
    step = step || 1;
    if (sides.indexOf("t") > -1) for (var x = p.c + 1; x < p.c + p.w - 1; x += step) addTrace(x, p.r - 2, 6, 6, 40, p, .2);
    if (sides.indexOf("b") > -1) for (x = p.c + 1; x < p.c + p.w - 1; x += step) addTrace(x, p.r + p.h + 1, 2, 2, 8, p, .2);
    if (sides.indexOf("l") > -1) for (var y = p.r + 1; y < p.r + p.h - 1; y += step) addTrace(p.c - 2, y, 4, 4, 30, p, .2);
    if (sides.indexOf("r") > -1) for (y = p.r + 1; y < p.r + p.h - 1; y += step) addTrace(p.c + p.w + 1, y, 0, 4, 30, p, .2);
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
    traces = []; parts = []; pulses = []; grown = false;
    var small = W < 760, base = rows - 2;   /* parts sit on the bottom strip */
    var at_ = function (f) { return Math.floor(cols * f); };
    if (small) {
      var cpu = place("cpu", at_(.1), base - 5, 5, 5, "CPU");
      var gpu = place("gpu", at_(.52), base - 4, 10, 4, "GPU", CYAN);
      pins(cpu, "trl", 1); pins(gpu, "tl", 2);
      place("cap", at_(.4), base - 1, 1, 1); place("cap", at_(.42), base - 3, 1, 1);
    } else {
      var ram1 = place("ram", at_(.05), base - 5, 9, 2, "DDR5"), ram2 = place("ram", at_(.05), base - 2, 9, 2, "DDR5");
      var cpu2 = place("cpu", at_(.27), base - 7, 7, 7, "CPU");
      var gpu2 = place("gpu", at_(.47), base - 5, 16, 5, "GPU", CYAN);
      var io = place("chip", at_(.8), base - 4, 5, 4, "I/O");
      var npu = place("chip", at_(.9), base - 6, 4, 4, "NPU", CYAN);
      pins(ram1, "tr", 2); pins(ram2, "r", 2); pins(cpu2, "tlr", 1); pins(gpu2, "tlr", 2); pins(io, "tlr", 1); pins(npu, "tl", 1);
      for (var k = 0; k < 10; k++) place("cap", Math.floor(rnd(2, cols - 2)), Math.floor(rnd(rows - 12, rows - 2)), 1, 1);
    }
    /* traces from the side edges and a few from the bottom edge */
    for (var e = 2; e < rows - 2; e += Math.floor(rnd(2, 5))) { addTrace(1, e, Math.random() < .5 ? 0 : 1, 8, 40, null, 0); addTrace(cols - 1, e, Math.random() < .5 ? 4 : 3, 8, 40, null, 0); }
    for (var b = 3; b < cols; b += Math.floor(rnd(5, 10))) addTrace(b, rows - 1, 6, 6, 30, null, .1);
    t0 = performance.now();
  }

  /* ---------- drawing: static ---------- */
  function drawPart(g, p) {
    var x = p.x, y = p.y, w = p.pw, h = p.ph, a = fade(y + h / 2);
    if (p.kind === "cap") {
      g.fillStyle = "rgba(60,48,30,.9)"; rr(g, x + 3, y + 5, 10, 6, 1.5); g.fill();
      g.fillStyle = "rgba(" + GOLD + "," + (.7 * a) + ")"; g.fillRect(x + 3, y + 5, 2.5, 6); g.fillRect(x + 10.5, y + 5, 2.5, 6);
      return;
    }
    /* pins */
    g.fillStyle = "rgba(" + GOLD + "," + (.55 * a) + ")";
    if (p.kind !== "ram") {
      for (var px = x + 8; px < x + w - 6; px += 8) { g.fillRect(px, y - 5, 3, 5); g.fillRect(px, y + h, 3, 5); }
      for (var py = y + 8; py < y + h - 6; py += 8) { g.fillRect(x - 5, py, 5, 3); g.fillRect(x + w, py, 5, 3); }
    }
    /* body */
    var bg = g.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, "#121b16"); bg.addColorStop(1, "#0a100c");
    g.fillStyle = bg; rr(g, x, y, w, h, p.kind === "ram" ? 3 : 6); g.fill();
    g.strokeStyle = "rgba(" + p.hue + "," + (.55 * a) + ")"; g.lineWidth = 1.2; g.stroke();
    if (p.kind === "cpu") {
      g.strokeStyle = "rgba(" + p.hue + "," + (.25 * a) + ")"; g.strokeRect(x + 7, y + 7, w - 14, h - 14);
      g.fillStyle = "rgba(" + p.hue + "," + (.6 * a) + ")"; g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + 14, y + 6); g.lineTo(x + 6, y + 14); g.fill();
    } else if (p.kind === "gpu") {
      /* heat-sink fins along the right */
      g.strokeStyle = "rgba(" + p.hue + "," + (.22 * a) + ")"; g.lineWidth = 1;
      for (var fx = x + w - 34; fx < x + w - 6; fx += 4) { g.beginPath(); g.moveTo(fx, y + 8); g.lineTo(fx, y + h - 8); g.stroke(); }
      /* fan shrouds */
      fans(p).forEach(function (f) { g.strokeStyle = "rgba(" + p.hue + "," + (.4 * a) + ")"; g.beginPath(); g.arc(f[0], f[1], f[2] + 3, 0, 7); g.stroke(); });
    } else if (p.kind === "ram") {
      g.fillStyle = "rgba(" + GOLD + "," + (.6 * a) + ")";
      for (var tx = x + 4; tx < x + w - 4; tx += 4) g.fillRect(tx, y + h - 4, 2, 4);
      g.fillStyle = "#050806";
      for (var cx = x + 8; cx < x + w - 20; cx += 22) { rr(g, cx, y + 5, 16, h - 13, 2); g.fill(); }
    } else {
      g.strokeStyle = "rgba(" + p.hue + "," + (.25 * a) + ")"; g.strokeRect(x + 6, y + 6, w - 12, h - 12);
    }
    if (p.label) {
      g.font = MONO; g.textBaseline = "alphabetic"; g.fillStyle = "rgba(" + p.hue + "," + (.75 * a) + ")";
      var lx = p.kind === "ram" ? x + w - 34 : x + 9, ly = p.kind === "ram" ? y + 13 : y + h - 8;
      if (p.kind === "gpu") { lx = x + 10; ly = y + 16; }
      g.fillText(p.label, lx, ly);
    }
  }
  function fans(p) { var r = Math.min(p.ph / 2 - 9, 26), cy = p.y + p.ph / 2 + 3, out = [], n = p.pw > 200 ? 2 : 1; for (var i = 0; i < n; i++) out.push([p.x + 18 + r + i * (2 * r + 14), cy, r]); return out; }
  function drawSeg(g, t, from, to) {
    if (to <= from) return;
    var a = fade(at(t, (from + to) / 2)[1]);
    g.strokeStyle = "rgba(" + t.hue + "," + (.3 * a) + ")"; g.lineWidth = 1.4; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); var p = at(t, from); g.moveTo(p[0], p[1]);
    for (var i = 1; i < t.L.length; i++) if (t.L[i] > from && t.L[i] < to) g.lineTo(t.p[i][0], t.p[i][1]);
    p = at(t, to); g.lineTo(p[0], p[1]); g.stroke();
  }
  function drawPads(g, t) {
    var e = t.p[t.p.length - 1], a = fade(e[1]);
    g.strokeStyle = "rgba(" + t.hue + "," + (.6 * a) + ")"; g.lineWidth = 1.3;
    g.beginPath(); g.arc(e[0], e[1], 3.2, 0, 7); g.stroke();
    if (!t.part) { var s = t.p[0]; g.fillStyle = "rgba(" + t.hue + "," + (.5 * a) + ")"; g.beginPath(); g.arc(s[0], s[1], 1.8, 0, 7); g.fill(); }
  }

  /* ---------- drawing: live ---------- */
  function glow(p, hue, a, r) {
    r = r || 7; a *= fade(p[1]);
    var g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    g.addColorStop(0, "rgba(" + hue + "," + a + ")"); g.addColorStop(1, "rgba(" + hue + ",0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(235,255,230," + a + ")"; ctx.beginPath(); ctx.arc(p[0], p[1], 1.4, 0, 7); ctx.fill();
  }
  function live(p, dt) {
    if (!p.on) return;
    p.e = Math.max(0, p.e - dt * .9);
    var a = fade(p.y + p.ph / 2), x = p.x, y = p.y, w = p.pw, h = p.ph;
    if (p.kind === "cpu") {
      var k = .35 + .15 * Math.sin(T * 2.2) + p.e * .6, cx = x + w / 2, cy = y + h / 2;
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * .45);
      g.addColorStop(0, "rgba(" + p.hue + "," + (k * a) + ")"); g.addColorStop(1, "rgba(" + p.hue + ",0)");
      ctx.fillStyle = g; ctx.fillRect(x + 8, y + 8, w - 16, h - 16);
      ctx.fillStyle = "rgba(" + p.hue + "," + (.25 + .5 * Math.min(1, k)) * a + ")"; rr(ctx, cx - w * .17, cy - h * .17, w * .34, h * .34, 3); ctx.fill();
      ctx.strokeStyle = "rgba(10,16,12,.7)"; ctx.lineWidth = 1;
      for (var i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - w * .17 + i * w * .085, cy - h * .17); ctx.lineTo(cx - w * .17 + i * w * .085, cy + h * .17); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx - w * .17, cy - h * .17 + i * h * .085); ctx.lineTo(cx + w * .17, cy - h * .17 + i * h * .085); ctx.stroke(); }
    } else if (p.kind === "gpu") {
      p.spin += dt * (3 + p.e * 9);
      fans(p).forEach(function (f, j) {
        var fx = f[0], fy = f[1], fr = f[2], s = p.spin * (j ? -1 : 1);
        var gg = ctx.createRadialGradient(fx, fy, 0, fx, fy, fr);
        gg.addColorStop(0, "rgba(" + p.hue + "," + (.12 + p.e * .3) * a + ")"); gg.addColorStop(1, "rgba(" + p.hue + ",0)");
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 7); ctx.fill();
        ctx.strokeStyle = "rgba(" + p.hue + "," + (.55 + p.e * .4) * a + ")"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
        for (var b = 0; b < 7; b++) { var an = s + b * Math.PI * 2 / 7; ctx.beginPath(); ctx.arc(fx, fy, fr * .78, an, an + .55); ctx.stroke(); ctx.beginPath(); ctx.moveTo(fx + Math.cos(an) * fr * .25, fy + Math.sin(an) * fr * .25); ctx.lineTo(fx + Math.cos(an + .3) * fr * .78, fy + Math.sin(an + .3) * fr * .78); ctx.stroke(); }
        ctx.fillStyle = "rgba(" + p.hue + "," + .8 * a + ")"; ctx.beginPath(); ctx.arc(fx, fy, 3, 0, 7); ctx.fill();
      });
      /* status LEDs */
      for (var l = 0; l < 4; l++) { var on = (Math.sin(T * 3 + l * 1.7) + p.e * 2) > .4; ctx.fillStyle = on ? "rgba(" + AMBER + "," + a + ")" : "rgba(" + AMBER + "," + .15 * a + ")"; ctx.fillRect(x + w - 40 + l * 7, y + h - 9, 4, 3); }
    } else if (p.kind === "ram") {
      for (var m = 0; m < 6; m++) { var lit = Math.sin(T * 5 + m * 2.3 + p.c) > .5 || p.e > .5; ctx.fillStyle = lit ? "rgba(" + GREEN + "," + .9 * a + ")" : "rgba(" + GREEN + "," + .12 * a + ")"; ctx.fillRect(x + 8 + m * 9, y + 2, 4, 2); }
    } else if (p.kind === "chip") {
      var kk = .15 + p.e * .7; ctx.fillStyle = "rgba(" + p.hue + "," + kk * a + ")"; ctx.fillRect(x + 7, y + 7, w - 14, h - 14);
    }
  }

  function frame(now) {
    raf = 0; if (!vis) return;
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    T = (now - t0) / 1000; var speed = 85, done = true;
    if (!grown) {
      if (T > .2) parts.forEach(function (p) { if (!p.on) { drawPart(lc, p); p.on = 1; p.e = 1; } });
      traces.forEach(function (t) {
        var target = Math.max(0, Math.min(t.len, (T - t.delay) * speed));
        if (target > t.drawn) { drawSeg(lc, t, t.drawn, target); t.drawn = target; if (t.drawn >= t.len) drawPads(lc, t); }
        if (t.drawn < t.len) done = false;
      });
      grown = done;
    }
    ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H);
    parts.forEach(function (p) { live(p, dt); });
    if (!grown) traces.forEach(function (t) { if (t.drawn > 0 && t.drawn < t.len) glow(at(t, t.drawn), t.hue, 1); });
    /* data pulses: into the chips along their traces, outward on the free traces */
    if (traces.length && pulses.length < (W < 760 ? 9 : 22) && Math.random() < dt * 9) {
      var tr = traces[Math.floor(Math.random() * traces.length)];
      if (tr.drawn >= tr.len) pulses.push({ t: tr, s: 0, v: rnd(100, 220), back: !!tr.part });
    }
    for (var i = pulses.length - 1; i >= 0; i--) {
      var pu = pulses[i]; pu.s += pu.v * dt;
      if (pu.s >= pu.t.len) { if (pu.back && pu.t.part) pu.t.part.e = Math.min(1.4, pu.t.part.e + .35); pulses.splice(i, 1); continue; }
      for (var k = 5; k >= 0; k--) { var s = pu.s - k * 5; if (s > 0) glow(at(pu.t, pu.back ? pu.t.len - s : s), pu.t.hue, (1 - k / 6) * .85); }
    }
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    parts.forEach(function (p) { drawPart(lc, p); p.on = 1; });
    traces.forEach(function (t) { drawSeg(lc, t, 0, t.len); drawPads(lc, t); t.drawn = t.len; });
    grown = true; T = 1; ctx.clearRect(0, 0, W, H); ctx.drawImage(layer, 0, 0, W, H); parts.forEach(function (p) { live(p, 0); });
  }

  function start() { cancelAnimationFrame(raf); raf = 0; build(); if (still) finish(); else if (vis) { last = 0; raf = requestAnimationFrame(frame); } }
  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (Math.abs(foot.getBoundingClientRect().width - W) > 40) start(); }, 250); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      vis = es[0].isIntersecting;
      if (vis && !still && !raf) { if (!traces) start(); else { last = 0; raf = requestAnimationFrame(frame); } }
    }, { rootMargin: "100px" }).observe(foot);
    /* the lotus opens each time the top of the footer comes into view */
    var top = foot.querySelector(".ft-hi");
    if (top) new IntersectionObserver(function (es) { top.classList.toggle("in", es[0].isIntersecting); }, { threshold: .35 }).observe(top);
  } else { vis = true; var t2 = foot.querySelector(".ft-hi"); if (t2) t2.classList.add("in"); }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (vis && !still && !raf) { last = 0; raf = requestAnimationFrame(frame); } });
  if (still || document.readyState === "complete") start(); else window.addEventListener("load", start);
  /* the currency picker is added after load and changes the height */
  setTimeout(function () { if (Math.abs(foot.scrollHeight - H) > 20) start(); }, 1200);
})();
