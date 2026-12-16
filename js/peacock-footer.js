/* Lyamii footer: three Indian peacocks on a moonlit marble terrace.
   They walk, peck, turn, fan their trains towards you and take short heavy flights,
   with soft reflections on the polished floor. Drawn on a canvas under the footer links.
   Runs only while the footer is on screen; shows a still scene for reduced motion. */
(function () {
  "use strict";
  var foot = document.querySelector("footer");
  if (!foot || foot.dataset.pf) return;
  foot.dataset.pf = "1";

  var css = document.createElement("style");
  css.textContent =
    "footer.pf{--pf-stage:300px;position:relative;overflow:hidden;isolation:isolate;padding-bottom:calc(var(--pf-stage) + 40px)!important}" +
    "footer.pf>.wrap{position:relative;z-index:2}" +
    "footer.pf canvas.pf-c{position:absolute;left:0;right:0;bottom:0;width:100%;height:calc(var(--pf-stage) + 90px);z-index:1;display:block;pointer-events:none}" +
    "footer.pf .copy{position:absolute;left:0;right:0;bottom:12px;z-index:3;margin:0;text-align:center;color:rgba(214,222,214,.62);text-shadow:0 1px 6px #000}" +
    "@media(max-width:700px){footer.pf{--pf-stage:230px}}";
  document.head.appendChild(css);
  foot.classList.add("pf");
  var copy = foot.querySelector(".copy");
  if (copy) foot.appendChild(copy);

  var cv = document.createElement("canvas");
  cv.className = "pf-c";
  cv.setAttribute("aria-hidden", "true");
  foot.insertBefore(cv, foot.firstChild);
  var ctx = cv.getContext("2d");
  if (!ctx) return;
  var rcv = document.createElement("canvas"), rctx = rcv.getContext("2d");   // reflections
  var bg = document.createElement("canvas"), bctx = bg.getContext("2d");    // static backdrop

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, DPR = 1, GROUND = 0, UNIT = 1;
  var birds = [], dust = [], sparks = [], lamps = [];
  var mouse = { x: -9999, y: -9999 };
  var running = false, visible = false, raf = 0, last = 0, T = 0;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  /* ---------- feather sprites (pointing up, base at bottom centre) ---------- */
  var SW = 64, SH = 320, EYE_Y = 46; /* drawn once, then scaled */
  function featherSprite(withEye, hue) {
    var c = document.createElement("canvas"); c.width = SW; c.height = SH;
    var g = c.getContext("2d"), cx = SW / 2;
    g.lineCap = "round";
    // loose barbs along the shaft, denser and wider towards the tip
    for (var y = SH - 8; y > (withEye ? EYE_Y + 10 : 10); y -= 2.2) {
      var f = 1 - y / SH, spread = 3 + 20 * Math.pow(f, 1.3) + Math.random() * 3;
      var a = 0.18 + 0.5 * f;
      for (var side = -1; side <= 1; side += 2) {
        var gr = 95 + Math.random() * 60 | 0;
        g.strokeStyle = "rgba(" + (hue ? 150 : 70 + Math.random() * 50 | 0) + "," + gr + "," + (hue ? 50 : 35) + "," + a.toFixed(2) + ")";
        g.lineWidth = 0.7 + Math.random() * 0.5;
        g.beginPath(); g.moveTo(cx, y);
        g.quadraticCurveTo(cx + side * spread * 0.6, y - 3, cx + side * spread, y - 8 - Math.random() * 6);
        g.stroke();
      }
    }
    if (withEye) {
      var ey = EYE_Y;
      // fringe of fine barbs radiating around the eye
      for (var k = 0; k < 70; k++) {
        var ang = -Math.PI / 2 + (k / 69 - 0.5) * Math.PI * 1.7, r0 = 20, r1 = 28 + Math.random() * 6;
        g.strokeStyle = k % 3 ? "rgba(120,150,52,.75)" : "rgba(196,160,70,.7)";
        g.lineWidth = 0.8;
        g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0 * 0.8, ey + Math.sin(ang) * r0);
        g.lineTo(cx + Math.cos(ang) * r1 * 0.85, ey + Math.sin(ang) * r1); g.stroke();
      }
      function ell(rx, ry, dy, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, ey + dy, rx, ry, 0, 0, Math.PI * 2); g.fill(); }
      ell(20, 25, 0, "#a8893a");           // bronze outer ring
      ell(18, 22.5, 0.6, "#c9a64c");       // gold
      ell(15.5, 19.5, 1.2, "#3c8a3c");     // green
      ell(12.6, 16, 1.8, "#2fb3a6");       // turquoise
      ell(10.4, 13.2, 2.4, "#8a6a2e");     // copper rim
      ell(9.2, 11.8, 2.6, "#1d4fc4");      // royal blue
      // dark heart-shaped core with a notch at the base
      g.fillStyle = "#08143f";
      g.beginPath(); g.ellipse(cx, ey + 2, 6.6, 8.4, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#1d4fc4";
      g.beginPath(); g.moveTo(cx - 2.4, ey + 11.5); g.lineTo(cx, ey + 6.5); g.lineTo(cx + 2.4, ey + 11.5); g.closePath(); g.fill();
      var sh = g.createRadialGradient(cx - 2.5, ey - 3, 0, cx - 2.5, ey - 3, 9);
      sh.addColorStop(0, "rgba(160,210,255,.45)"); sh.addColorStop(1, "rgba(160,210,255,0)");
      g.fillStyle = sh; g.beginPath(); g.ellipse(cx, ey + 1, 9, 12, 0, 0, Math.PI * 2); g.fill();
    }
    // shaft
    var sg = g.createLinearGradient(0, SH, 0, 0);
    sg.addColorStop(0, "rgba(214,196,140,.95)"); sg.addColorStop(1, "rgba(180,160,100,.5)");
    g.strokeStyle = sg; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(cx, SH); g.lineTo(cx, withEye ? EYE_Y + 22 : 8); g.stroke();
    return c;
  }
  var SPR = [featherSprite(true, 0), featherSprite(true, 1), featherSprite(false, 0)];

  /* wing coverts: buff with dark wavy bars; lower back: bronze-green scales */
  function makePattern(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return ctx.createPattern(c, "repeat"); }
  var BARS = makePattern(8, 3.2, function (g) {
    g.fillStyle = "#c9b183"; g.fillRect(0, 0, 8, 4);
    g.strokeStyle = "rgba(38,28,18,.85)"; g.lineWidth = 0.9;
    g.beginPath(); g.moveTo(0, 1.6); g.quadraticCurveTo(2, 0.6, 4, 1.6); g.quadraticCurveTo(6, 2.6, 8, 1.6); g.stroke();
  });
  var BLUE = makePattern(5, 4, function (g) {
    g.strokeStyle = "rgba(140,205,255,.28)"; g.lineWidth = 0.6;
    g.beginPath(); g.arc(2.5, 0.2, 2.2, 0.3, Math.PI - 0.3); g.stroke();
    g.beginPath(); g.arc(0, 2.2, 2.2, 0.3, Math.PI - 0.3); g.arc(5, 2.2, 2.2, 0.3, Math.PI - 0.3); g.stroke();
  });
  var SCALES = makePattern(8, 6, function (g) {
    g.fillStyle = "#1f3a22"; g.fillRect(0, 0, 8, 6);
    g.strokeStyle = "#86913c"; g.lineWidth = 1;
    g.beginPath(); g.arc(4, 0, 3.6, 0.2, Math.PI - 0.2); g.stroke();
    g.beginPath(); g.arc(0, 3, 3.6, 0.2, Math.PI - 0.2); g.arc(8, 3, 3.6, 0.2, Math.PI - 0.2); g.stroke();
  });

  /* ---------- a peacock ---------- */
  function Bird(i) {
    this.i = i; this.seed = Math.random() * 100;
    this.dir = Math.random() < 0.5 ? -1 : 1; this.flip = this.dir;
    this.state = "walk"; this.st = 0; this.next = rnd(2, 5);
    this.ph = Math.random() * 6; this.d = 0; this.yaw = 0; this.peck = 0; this.alt = 0; this.pitch = 0; this.flap = 0;
    this.cool = 0; this.pk = 0; this.lift = 0; this.shiver = 0; this.glintNow = -1; this.fanR = 150;
    var tr = [];
    // underlayer of long plain "fishtail" feathers, then five rows of eyed feathers
    for (var k = 0; k < 24; k++) tr.push({ row: 5, u: -1 + 2 * k / 23 + rnd(-.03, .03), len: rnd(1.02, 1.12), spr: 2, j: Math.random() * 6 });
    var counts = [27, 23, 19, 15, 11];
    for (var r = 0; r < 5; r++) {
      for (var n = 0; n < counts[r]; n++) {
        var u = counts[r] === 1 ? 0 : -1 + 2 * n / (counts[r] - 1);
        tr.push({ row: 4 - r, u: u * (0.97 - r * 0.03) + rnd(-.02, .02), len: (1 - r * 0.15) * rnd(0.97, 1.03), spr: Math.random() < 0.5 ? 0 : 1, j: Math.random() * 6 });
      }
    }
    this.train = tr;
  }

  /* screen matrix for the bird; sy<0 draws the reflection */
  function birdMatrix(b, mirror) {
    var s = b.s * UNIT, sx = s * b.flip, sy = mirror ? -s : s;
    var p = b.pitch * (b.flip < 0 ? 1 : -1) * (mirror ? -1 : 1);
    var c = Math.cos(p), sn = Math.sin(p);
    var gy = GROUND - b.lift;
    var by = mirror ? gy + (gy - (gy - b.alt * UNIT)) : gy - b.alt * UNIT;
    return [c * sx * DPR, sn * sx * DPR, -sn * sy * DPR, c * sy * DPR, b.x * DPR, by * DPR];
  }
  function apply(g, M) { g.setTransform(M[0], M[1], M[2], M[3], M[4], M[5]); }
  function pt(M, x, y) { return [M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]]; }

  function seg(g, M, bx, by, a, k, img, sy0, sh) {
    var ca = Math.cos(a), sa = Math.sin(a);
    var vxx = -sa * k, vxy = ca * k, vyx = -ca * k, vyy = -sa * k;
    var e = pt(M, bx, by);
    g.setTransform(M[0] * vxx + M[2] * vxy, M[1] * vxx + M[3] * vxy, M[0] * vyx + M[2] * vyy, M[1] * vyx + M[3] * vyy, e[0], e[1]);
    g.drawImage(img, 0, sy0, SW, sh, -SW / 2, -sh, SW, sh);
  }
  /* a feather is drawn in two pieces: the base at angle a1, the tip half at angle a2, so a train can drape onto the floor */
  var KINK = 0.4;
  function drawFeather(g, M, bx, by, a1, a2, L, spr) {
    var k = L / SH, img = SPR[spr], hb = SH * KINK;
    seg(g, M, bx, by, a1, k, img, SH - hb, hb);
    var lb = L * KINK;
    seg(g, M, bx + Math.cos(a1) * lb, by + Math.sin(a1) * lb, a2, k, img, 0, SH - hb + 1);
  }

  function drawTrain(g, b, M, t, mirror) {
    var stepN = mirror ? (W < 700 ? 3 : 2) : 1;
    var TL = 205, fanR = b.fanR;
    var rump = [-31, -54], fanBase = [0, -58];
    var base = [lerp(rump[0], fanBase[0], b.yaw), lerp(rump[1], fanBase[1], b.yaw)];
    var flying = b.state === "fly" && b.alt > 4;
    var tr = b.train, n = tr.length;
    var tilt = Math.sin(t * 0.7 + b.seed) * 0.05 * b.d;
    var shiver = b.shiver;
    for (var i = 0; i < n; i += stepN) {
      var f = tr[i];
      var L = TL * f.len;
      // trailing behind the bird, the longest feathers resting on the floor
      var layer = (5 - f.row) * 4.2 + 2 + (f.u + 1) * 1.6;           // height where this feather meets the train mass
      var lb = L * KINK, lt = L - lb;
      var a1 = Math.PI - Math.asin(clamp((-base[1] - layer) / lb, 0, 0.97));
      var a2 = Math.PI - Math.asin(clamp((layer - 0.5) / lt, 0, 0.6)) + f.u * 0.012;
      var sway = Math.sin(t * 2.2 + f.len * 3 + b.seed) * 0.015 * (b.state === "walk" ? 1 : 0.3);
      a1 += sway; a2 += sway * 0.5;
      if (flying) { a1 = Math.PI - 0.05 + f.u * 0.05; a2 = a1 + Math.sin(t * 6 - f.len * 3) * 0.06; L *= 0.92; }
      var aT = a1;
      // raised into a fan facing the viewer
      var phi = f.u * (f.row === 5 ? 1.42 : 1.33) + tilt + (shiver ? Math.sin(t * 38 + f.j * 7) * 0.012 * shiver : 0);
      var rF = fanR * (f.row === 5 ? 1.05 : 0.52 + f.row * 0.12);
      var fx = Math.sin(phi) * rF * lerp(0.12, 1, b.yaw), fy = -Math.cos(phi) * rF;
      var aF = Math.atan2(fy, fx), LF = Math.sqrt(fx * fx + fy * fy);
      var dd = ease(b.d);
      function toward(x) { var da = aF - x; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; return x + da * dd; }
      var a = toward(a1), aa2 = toward(a2), len = lerp(L, LF, dd);
      drawFeather(g, M, base[0] + f.u * 2 * b.yaw, base[1] - f.row * 0.8 * dd, a, aa2, len, f.spr);
      if (!mirror && b.d > 0.95 && b.glintNow === i) {
        var k = len / SH, ex = base[0] + Math.cos(a) * (SH - EYE_Y) * k, ey = base[1] + Math.sin(a) * (SH - EYE_Y) * k; /* fan is straight when glinting */
        var sp = pt(M, ex, ey);
        sparks.push({ x: sp[0] / DPR, y: sp[1] / DPR, life: 0, max: rnd(0.6, 1.1), r: rnd(2, 3.6) });
      }
    }
  }

  function legs(g, b, front) {
    g.lineCap = "round"; g.lineJoin = "round";
    if (front) {
      for (var s = -1; s <= 1; s += 2) {
        g.strokeStyle = "#7a7066"; g.lineWidth = 3.4;
        g.beginPath(); g.moveTo(s * 6, -40); g.lineTo(s * 7, -19); g.lineTo(s * 7.5, 0); g.stroke();
        g.lineWidth = 1.6; g.beginPath(); g.moveTo(s * 7.5, 0); g.lineTo(s * 7.5 - 5, 1.5); g.moveTo(s * 7.5, 0); g.lineTo(s * 7.5 + 5, 1.5); g.stroke();
      }
      return;
    }
    if (b.state === "fly" && b.alt > 6) {
      g.strokeStyle = "#6a625a"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-4, -50); g.lineTo(-22, -44); g.lineTo(-38, -48); g.stroke();
      return;
    }
    var moving = b.state === "walk" ? 1 : 0;
    for (var leg = 0; leg < 2; leg++) {
      var ph = b.ph + leg * Math.PI, stride = 11 * moving;
      var fx = 2 + Math.sin(ph) * stride, fy = -Math.max(0, Math.cos(ph)) * 7 * moving;
      var kx = 3 + Math.sin(ph) * stride * 0.5 + 3, ky = -20 + fy * 0.4;
      g.strokeStyle = leg ? "#7d746a" : "#504a43"; g.lineWidth = 3.3;
      g.beginPath(); g.moveTo(1, -42); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke();
      g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + 7, fy + 0.8); g.moveTo(fx, fy); g.lineTo(fx + 4, fy + 2); g.moveTo(fx, fy); g.lineTo(fx - 4, fy + 1); g.stroke();
    }
  }

  function neckPath(g, x0, y0, x1, y1, cx, cy, w0, w1) {
    var L = [], R = [], N = 14;
    for (var i = 0; i <= N; i++) {
      var t = i / N, it = 1 - t;
      var x = it * it * x0 + 2 * it * t * cx + t * t * x1, y = it * it * y0 + 2 * it * t * cy + t * t * y1;
      var dx = 2 * it * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * it * (cy - y0) + 2 * t * (y1 - cy), m = Math.sqrt(dx * dx + dy * dy) || 1;
      var w = lerp(w0, w1, Math.pow(t, 0.8));
      L.push([x - dy / m * w, y + dx / m * w]); R.push([x + dy / m * w, y - dx / m * w]);
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (i = 1; i <= N; i++) g.lineTo(L[i][0], L[i][1]);
    for (i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
  }

  function head(g, hx, hy, t, front, seed) {
    // crest: thin shafts with small blue-green fans
    var n = front ? 15 : 12;
    for (var i = 0; i < n; i++) {
      var a = front ? -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.1 : -Math.PI / 2 - 0.55 + (i / (n - 1)) * 0.75;
      a += Math.sin(t * 3 + i + seed) * 0.03;
      var L = 13 + (i % 3) * 1.2, bx = hx + (front ? 0 : -1), by = hy - 5;
      var tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L;
      g.strokeStyle = "rgba(40,50,60,.9)"; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
      g.fillStyle = i % 2 ? "#2a7fb8" : "#2fa58f";
      g.beginPath(); g.ellipse(tx, ty, 1.5, 2.6, a + Math.PI / 2, 0, Math.PI * 2); g.fill();
    }
    var hg = g.createRadialGradient(hx - 1.5, hy - 2.5, 0.5, hx, hy, 8);
    hg.addColorStop(0, "#3d86ff"); hg.addColorStop(1, "#123fae");
    g.fillStyle = hg;
    g.beginPath(); g.ellipse(hx, hy, front ? 6 : 6.6, front ? 6.8 : 5.8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f4f1e8";
    if (front) {
      for (var s = -1; s <= 1; s += 2) {
        g.beginPath(); g.ellipse(hx + s * 3.6, hy - 2.2, 2.2, 0.8, s * 0.3, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.ellipse(hx + s * 3.8, hy + 1.6, 2, 0.9, -s * 0.2, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#050608"; g.beginPath(); g.arc(hx + s * 3.1, hy - 0.3, 1.1, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f4f1e8";
      }
      g.fillStyle = "#cdbb98";
      g.beginPath(); g.moveTo(hx - 1.8, hy + 2.6); g.lineTo(hx + 1.8, hy + 2.6); g.lineTo(hx, hy + 7.5); g.closePath(); g.fill();
      return;
    }
    g.beginPath(); g.ellipse(hx + 1.6, hy - 2.6, 3.6, 0.9, -0.15, 0, Math.PI * 2); g.fill();     // stripe above the eye
    g.beginPath(); g.ellipse(hx + 1.8, hy + 1.6, 3.2, 1.1, 0.1, 0, Math.PI * 2); g.fill();       // patch below
    g.fillStyle = "#050608"; g.beginPath(); g.arc(hx + 2.6, hy - 0.6, 1.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,.8)"; g.beginPath(); g.arc(hx + 3, hy - 1, 0.4, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#cdbb98";
    g.beginPath(); g.moveTo(hx + 5.4, hy - 1.4); g.quadraticCurveTo(hx + 11, hy - 0.6, hx + 13.5, hy + 1.6); g.lineTo(hx + 5.4, hy + 2.2); g.closePath(); g.fill();
  }

  function neckGrad(g, x0, y0, x1, y1, t, seed) {
    if (!isFinite(x1) || !isFinite(y1)) { x1 = 30; y1 = -104; }
    var ng = g.createLinearGradient(x0, y0, x1, y1);
    var sh = 0.5 + 0.5 * Math.sin(t * 1.1 + seed);
    ng.addColorStop(0, "#0d2a78"); ng.addColorStop(clamp(0.25 + sh * 0.4, 0, 1), "#2a74ff"); ng.addColorStop(1, "#1446c0");
    return ng;
  }

  function sideBody(g, b, t) {
    var fly = b.state === "fly" && b.alt > 4;
    // far wing in flight
    if (fly) wing(g, b, t, true);
    // body: blue breast fading to the bronze-green back
    var bgd = g.createLinearGradient(26, -60, -34, -60);
    bgd.addColorStop(0, "#1c58d2"); bgd.addColorStop(0.45, "#16378e"); bgd.addColorStop(1, "#1d3b24");
    g.fillStyle = bgd;
    g.beginPath(); g.moveTo(27, -60);
    g.bezierCurveTo(28, -74, 6, -78, -12, -72);
    g.bezierCurveTo(-28, -68, -38, -65, -38, -58);
    g.bezierCurveTo(-34, -48, -16, -41, 0, -40);
    g.bezierCurveTo(16, -40, 26, -48, 27, -60); g.closePath(); g.fill();
    g.save(); g.clip();
    g.fillStyle = BLUE; g.fillRect(-2, -80, 32, 42);
    g.fillStyle = SCALES; g.globalAlpha = 0.85; g.fillRect(-40, -72, 26, 30); g.globalAlpha = 1;
    g.restore();
    if (!fly) {
      // folded wing: barred coverts with chestnut primaries at the tip
      g.fillStyle = BARS;
      g.beginPath(); g.moveTo(13, -66);
      g.bezierCurveTo(4, -71, -18, -70, -30, -62);
      g.bezierCurveTo(-26, -55, -10, -51, 6, -54);
      g.bezierCurveTo(12, -56, 15, -61, 13, -66); g.closePath(); g.fill();
      g.fillStyle = "#9a4a22";
      g.beginPath(); g.moveTo(-14, -57); g.bezierCurveTo(-24, -60, -32, -60, -38, -55); g.bezierCurveTo(-30, -53, -20, -52, -12, -54); g.closePath(); g.fill();
      g.strokeStyle = "rgba(40,20,10,.5)"; g.lineWidth = 0.6;
      for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-16 - k * 4, -56.5); g.lineTo(-24 - k * 4, -55); g.stroke(); }
    }
    // neck and head
    var hx, hy, cx, cy;
    if (fly) { hx = 46; hy = -80; cx = 34; cy = -70; }
    else {
      var bob = b.state === "walk" ? Math.sin(b.ph * 2) : 0;
      hx = 30 + bob * 3.5; hy = -104 + Math.abs(bob) * 1.2; cx = 15 + bob; cy = -90;
      if (b.peck > 0) { var p = ease(b.peck); hx = lerp(hx, 44, p); hy = lerp(hy, -9 - b.pk * 7, p); cx = lerp(cx, 40, p); cy = lerp(cy, -52, p); }
    }
    g.fillStyle = neckGrad(g, 16, -62, hx, hy, t, b.seed);
    neckPath(g, 14, -63, hx, hy + 3, cx, cy, 13, 4.8); g.fill();
    g.fillStyle = BLUE; g.fill();
    g.strokeStyle = "rgba(120,210,255," + (0.18 + 0.15 * Math.sin(t * 1.3 + b.seed)).toFixed(2) + ")"; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(24, -60); g.quadraticCurveTo(cx + 6, cy, hx + 4, hy + 3); g.stroke();
    head(g, hx, hy, t, false, b.seed);
    if (fly) wing(g, b, t, false);
  }

  function wing(g, b, t, far) {
    // the wing sweeps from raised (up, slightly back) through back to lowered (down and back)
    var w = Math.sin(b.flap), sw = (1 - w) / 2;
    var al = -1.7 - 2.25 * sw + (far ? 0.12 : 0);
    var L = 64 * (far ? 0.86 : 1), sx = 4 + (far ? 3 : 0), sy = -68 - (far ? 2 : 0);
    var wx = sx + Math.cos(al) * L * 0.38, wy = sy + Math.sin(al) * L * 0.38;
    for (var k = 0; k < 8; k++) {
      var f = k / 7, ang = al - 0.3 + f * 0.95, len = L * (0.7 - f * 0.22);
      g.save(); g.translate(wx, wy); g.rotate(ang);
      g.fillStyle = far ? "#5a2b15" : (k % 2 ? "#a65629" : "#91461f");
      g.beginPath(); g.moveTo(-4, -3.4); g.quadraticCurveTo(len * 0.6, -6 + f, len, 0); g.quadraticCurveTo(len * 0.6, 5 - f, -4, 3.2); g.closePath(); g.fill();
      g.fillStyle = far ? "rgba(15,8,4,.55)" : "rgba(30,14,6,.6)";
      g.beginPath(); g.moveTo(len * 0.72, -2.4); g.quadraticCurveTo(len * 0.9, -2.2, len, 0); g.quadraticCurveTo(len * 0.9, 2.2, len * 0.72, 2.2); g.closePath(); g.fill();
      g.restore();
    }
    // arm with barred coverts
    var nx = -Math.sin(al), ny = Math.cos(al);
    g.fillStyle = far ? "#55493a" : BARS;
    g.beginPath(); g.moveTo(sx + nx * 9, sy + ny * 9);
    g.quadraticCurveTo((sx + wx) / 2 + nx * 10, (sy + wy) / 2 + ny * 10, wx + nx * 6 + Math.cos(al) * 6, wy + ny * 6 + Math.sin(al) * 6);
    g.lineTo(wx - nx * 6, wy - ny * 6);
    g.quadraticCurveTo((sx + wx) / 2 - nx * 8, (sy + wy) / 2 - ny * 8, sx - nx * 8, sy - ny * 8);
    g.closePath(); g.fill();
  }

  function frontBody(g, b, t) {
    // lowered wings show their chestnut primaries at the sides
    for (var s = -1; s <= 1; s += 2) {
      g.fillStyle = "#9a4a22";
      g.beginPath(); g.moveTo(s * 13, -70); g.quadraticCurveTo(s * 26, -60, s * 24, -38); g.quadraticCurveTo(s * 18, -44, s * 12, -54); g.closePath(); g.fill();
      g.fillStyle = BARS;
      g.beginPath(); g.moveTo(s * 12, -72); g.quadraticCurveTo(s * 22, -66, s * 20, -54); g.quadraticCurveTo(s * 15, -58, s * 11, -62); g.closePath(); g.fill();
    }
    var bgd = g.createRadialGradient(-3, -66, 2, 0, -60, 22);
    bgd.addColorStop(0, "#2f74ff"); bgd.addColorStop(0.6, "#1847b8"); bgd.addColorStop(1, "#0c2462");
    g.fillStyle = bgd;
    g.beginPath(); g.ellipse(0, -57, 17.5, 20.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = BLUE; g.fill();
    g.fillStyle = neckGrad(g, 0, -72, 0, -106, t, b.seed);
    g.beginPath(); g.moveTo(-10, -68); g.bezierCurveTo(-7, -84, -6, -96, -4.6, -104); g.lineTo(4.6, -104); g.bezierCurveTo(6, -96, 7, -84, 10, -68); g.closePath(); g.fill();
    g.fillStyle = BLUE; g.fill();
    g.strokeStyle = "rgba(120,210,255," + (0.2 + 0.15 * Math.sin(t * 1.3 + b.seed)).toFixed(2) + ")"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-2.5, -72); g.lineTo(-2, -102); g.stroke();
    head(g, 0, -109, t, true, b.seed);
  }

  function drawBird(g, b, t, mirror) {
    var M = birdMatrix(b, mirror);
    apply(g, M);
    var front = b.yaw > 0.5;
    if (!front) legs(g, b, false);
    drawTrain(g, b, M, t, mirror);
    apply(g, M);
    if (front) { legs(g, b, true); g.transform(1, 0, 0, 1, 0, 6); frontBody(g, b, t); }
    else { g.transform(1, 0, 0, 1, 0, 6); sideBody(g, b, t); }
  }

  /* ---------- behaviour ---------- */
  function choose(b) {
    var r = Math.random(), roomR = W - b.x, roomL = b.x;
    var room = b.dir > 0 ? roomR : roomL;
    if (r < 0.22 && room > W * 0.45) { startFly(b); return; }
    if (r < 0.5) { b.state = "peck"; b.st = 0; b.next = rnd(1.8, 3.2); return; }
    if (r < 0.66 && !birds.some(function (o) { return o !== b && o.state === "display"; })) { b.state = "display"; b.st = 0; b.next = rnd(5, 7.5); return; }
    b.state = "walk"; b.st = 0; b.next = rnd(3, 6);
  }
  function startFly(b) {
    b.state = "fly"; b.st = 0;
    b.fx0 = b.x; b.fx1 = clamp(b.x + b.dir * rnd(W * 0.35, W * 0.6), 60, W - 60);
    b.fdur = Math.abs(b.fx1 - b.fx0) / (150 * UNIT) + 0.6;
    b.fh = rnd(70, 110);
  }

  function step(b, dt) {
    b.st += dt; b.cool -= dt;
    var target = 0;
    if (b.state === "walk") {
      var sp = 26 * UNIT * b.s;
      b.x += b.dir * sp * dt; b.ph += dt * 5.2;
      var edge = 50 + 90 * b.s * UNIT;
      if ((b.dir > 0 && b.x > W - edge) || (b.dir < 0 && b.x < edge)) { b.state = "turn"; b.st = 0; b.from = b.dir; }
      else if (b.st > b.next) choose(b);
      var dx = mouse.x - b.x, dy = mouse.y - (GROUND - 60 * b.s * UNIT);
      if (b.cool <= 0 && dx * dx + dy * dy < Math.pow(120 * UNIT, 2) && !birds.some(function (o) { return o !== b && o.state === "display"; })) { b.state = "display"; b.st = 0; b.next = 6; }
    } else if (b.state === "turn") {
      var p = ease(b.st / 0.7);
      b.flip = b.from * Math.cos(p * Math.PI); if (Math.abs(b.flip) < 0.1) b.flip = b.flip < 0 ? -0.1 : 0.1;
      if (b.st >= 0.7) { b.dir = -b.from; b.flip = b.dir; b.state = "walk"; b.st = 0; b.next = rnd(2, 5); }
    } else if (b.state === "peck") {
      b.peck = Math.min(1, b.peck + dt * 3);
      b.pk = Math.max(0, Math.sin(b.st * 9));
      if (b.st > b.next) { b.state = "walk"; b.st = 0; b.next = rnd(2.5, 5); }
    } else if (b.state === "display") {
      var up = clamp(b.st / 1.5, 0, 1), down = clamp((b.st - b.next) / 1.3, 0, 1);
      b.d = up * (1 - down);
      b.yaw = ease(clamp((b.st - 0.3) / 1.1, 0, 1)) * (1 - ease(clamp((b.st - b.next + 0.2) / 1.0, 0, 1)));
      var hold = b.st > 1.5 && b.st < b.next;
      b.shiver = hold && Math.sin(b.st * 1.7) > 0.55 ? 1 : 0;
      b.glintNow = hold && Math.random() < dt * 3.5 ? (Math.random() * b.train.length) | 0 : -1;
      if (down >= 1) { b.d = 0; b.yaw = 0; b.shiver = 0; b.state = "walk"; b.st = 0; b.next = rnd(3, 6); b.cool = 8; }
    } else if (b.state === "fly") {
      var crouch = 0.35, q = clamp((b.st - crouch) / b.fdur, 0, 1);
      if (b.st < crouch) { b.lift = -2 * Math.sin(b.st / crouch * Math.PI); b.flap = 0; }
      else {
        b.lift = 0;
        b.x = lerp(b.fx0, b.fx1, ease(q) * 0.15 + q * 0.85);
        b.alt = b.fh * Math.pow(Math.sin(Math.PI * q), 0.75);
        var rate = q < 0.3 || q > 0.85 ? 15 : (Math.sin(b.st * 1.3) > 0.3 ? 2 : 11);
        b.flap += dt * rate;
        b.pitch = (q < 0.5 ? 0.22 : -0.08) * Math.sin(Math.PI * q);
      }
      if (q >= 1) { b.alt = 0; b.pitch = 0; b.flap = 0; b.state = "walk"; b.st = 0; b.next = rnd(2, 4); }
    }
    if (b.state !== "peck") b.peck = Math.max(0, b.peck - dt * 3);
    if (b.state !== "display") { b.d = Math.max(0, b.d - dt); b.yaw = Math.max(0, b.yaw - dt * 2); }
    if (b.state !== "fly") { b.lift = 0; }
  }

  /* ---------- scene ---------- */
  function drawBackdrop() {
    bg.width = W * DPR; bg.height = H * DPR;
    var g = bctx; g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var top = getComputedStyle(foot).backgroundColor || "rgb(10,13,11)";
    var sky = g.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, top); sky.addColorStop(0.35, top); sky.addColorStop(1, "#0c1a17");
    g.fillStyle = sky; g.fillRect(0, 0, W, GROUND);
    // moon glow and a warm lamp glow over the far palace
    var m = g.createRadialGradient(W * 0.82, GROUND - 150, 0, W * 0.82, GROUND - 150, Math.min(220, GROUND - 40));
    m.addColorStop(0, "rgba(150,200,190,.16)"); m.addColorStop(1, "rgba(150,200,190,0)");
    g.fillStyle = m; g.fillRect(0, 0, W, GROUND);
    g.fillStyle = "rgba(235,238,225,.85)"; g.beginPath(); g.arc(W * 0.82, GROUND - 150, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#0c1a17"; g.beginPath(); g.arc(W * 0.82 + 5, GROUND - 153, 10, 0, Math.PI * 2); g.fill();
    var w = g.createRadialGradient(W * 0.25, GROUND, 0, W * 0.25, GROUND, 340);
    w.addColorStop(0, "rgba(214,160,80,.10)"); w.addColorStop(1, "rgba(214,160,80,0)");
    g.fillStyle = w; g.fillRect(0, 0, W, GROUND);
    // far palace skyline: domes, chhatris and a long arcade
    g.fillStyle = "#0f211c";
    var y0 = GROUND - 30;
    g.fillRect(0, y0, W, 30);
    lamps = [];
    for (var x = 0; x < W; x += 34) {
      g.fillStyle = "#0f211c";
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 - 8); g.quadraticCurveTo(x + 17, y0 - 22, x + 34, y0 - 8); g.lineTo(x + 34, y0); g.fill();
      g.fillStyle = "#0c1b17";
      g.beginPath(); g.moveTo(x + 9, y0 + 30); g.lineTo(x + 9, y0 + 8); g.quadraticCurveTo(x + 17, y0 - 4, x + 25, y0 + 8); g.lineTo(x + 25, y0 + 30); g.fill();
      if (Math.random() < 0.14) lamps.push({ x: x + 17, y: y0 + 18, p: Math.random() * 6 });
    }
    var domes = [0.12, 0.38, 0.58, 0.9];
    for (var i = 0; i < domes.length; i++) {
      var dx = W * domes[i], r = i % 2 ? 26 : 38, dy = y0 - 18;
      g.fillStyle = "#0f211c";
      g.fillRect(dx - r * 0.9, dy, r * 1.8, 20);
      g.beginPath(); g.moveTo(dx - r, dy); g.bezierCurveTo(dx - r * 1.1, dy - r * 1.2, dx - 4, dy - r * 1.3, dx, dy - r * 1.75);
      g.bezierCurveTo(dx + 4, dy - r * 1.3, dx + r * 1.1, dy - r * 1.2, dx + r, dy); g.fill();
      g.fillRect(dx - 1, dy - r * 1.75 - 9, 2, 9);
      for (var s = -1; s <= 1; s += 2) {
        var cx2 = dx + s * r * 1.5;
        g.fillRect(cx2 - 8, dy - 6, 16, 26);
        g.beginPath(); g.moveTo(cx2 - 10, dy - 6); g.quadraticCurveTo(cx2, dy - 22, cx2 + 10, dy - 6); g.fill();
      }
    }
    // polished marble floor
    var fl = g.createLinearGradient(0, GROUND, 0, H);
    fl.addColorStop(0, "#0b1714"); fl.addColorStop(1, "#040807");
    g.fillStyle = fl; g.fillRect(0, GROUND, W, H - GROUND);
    g.strokeStyle = "rgba(200,220,210,.06)"; g.lineWidth = 1;
    for (var k = 1; k < 6; k++) { var yy = GROUND + Math.pow(k / 6, 1.6) * (H - GROUND); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); }
    var edge = g.createLinearGradient(0, GROUND - 1, 0, GROUND + 2);
    edge.addColorStop(0, "rgba(220,200,150,0)"); edge.addColorStop(0.5, "rgba(220,200,150,.22)"); edge.addColorStop(1, "rgba(220,200,150,0)");
    g.fillStyle = edge; g.fillRect(0, GROUND - 1, W, 3);
  }

  function resize() {
    var r = cv.getBoundingClientRect();
    W = Math.max(320, Math.round(r.width)); H = Math.max(200, Math.round(r.height));
    DPR = Math.min(W < 700 ? 2 : 1.5, window.devicePixelRatio || 1);
    cv.width = W * DPR; cv.height = H * DPR; rcv.width = cv.width; rcv.height = cv.height;
    GROUND = H - Math.round(H * 0.2);
    UNIT = W < 500 ? 0.5 : W < 700 ? 0.6 : W < 1100 ? 0.82 : 1;
    var scales = [0.78, 0.92, 1.06];
    if (!birds.length) for (var i = 0; i < 3; i++) birds.push(new Bird(i));
    birds.forEach(function (b, i) {
      b.s = scales[i]; b.lift = 0;
      b.fanR = Math.min(165, (GROUND - 40) / (UNIT * b.s) - 66);
      if (b.x == null || b.x > W) b.x = W * (0.18 + 0.32 * i) + rnd(-30, 30);
    });
    dust = [];
    for (var k = 0; k < (W < 700 ? 8 : 14); k++) dust.push({ x: Math.random() * W, y: rnd(H * 0.25, GROUND - 6), vx: rnd(-6, 6), vy: rnd(-3, 3), p: Math.random() * 6, r: rnd(0.7, 1.6) });
    drawBackdrop();
  }

  function frame(now) {
    if (!running) return;
    var dt = (now - last) / 1000; last = now; if (!(dt > 0)) dt = 0; if (dt > 0.05) dt = 0.05; T += dt;
    birds.forEach(function (b) { step(b, dt); });
    try { render(T); } catch (e) { /* skip a bad frame rather than stop */ }
    raf = requestAnimationFrame(frame);
  }

  function render(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(bg, 0, 0);
    // lamp flicker in the palace arcade
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    lamps.forEach(function (l) {
      var a = 0.16 + 0.1 * Math.sin(t * 2 + l.p) + 0.06 * Math.sin(t * 9 + l.p * 3);
      var gl = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, 6);
      gl.addColorStop(0, "rgba(255,190,110," + a.toFixed(2) + ")"); gl.addColorStop(1, "rgba(255,190,110,0)");
      ctx.fillStyle = gl; ctx.fillRect(l.x - 9, l.y - 9, 18, 18);
    });
    ctx.globalCompositeOperation = "source-over";

    var order = birds.slice().sort(function (a, b) { return a.s - b.s; });
    // reflections on the polished floor
    rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.clearRect(0, 0, rcv.width, rcv.height);
    order.forEach(function (b) { drawBird(rctx, b, t, true); });
    rctx.setTransform(1, 0, 0, 1, 0, 0);
    rctx.globalCompositeOperation = "destination-in";
    var fade = rctx.createLinearGradient(0, GROUND * DPR, 0, H * DPR);
    fade.addColorStop(0, "rgba(0,0,0,.42)"); fade.addColorStop(0.55, "rgba(0,0,0,.08)"); fade.addColorStop(1, "rgba(0,0,0,0)");
    rctx.fillStyle = fade; rctx.fillRect(0, GROUND * DPR, rcv.width, rcv.height);
    rctx.fillStyle = "rgba(0,0,0,0)"; rctx.clearRect(0, 0, rcv.width, GROUND * DPR);
    rctx.globalCompositeOperation = "source-over";
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(rcv, 0, 0);

    // birds, far to near, with a little night haze over the farther ones
    order.forEach(function (b, i) {
      drawBird(ctx, b, t, false);
      if (i < order.length - 1) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = "rgba(8,16,14," + (i === 0 ? 0.2 : 0.1) + ")";
        ctx.fillRect(0, 0, cv.width, GROUND * DPR + 2);
      }
    });

    // fireflies and glints on the fanned eyes
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    dust.forEach(function (d) {
      if (!reduce) { d.x += d.vx * 0.016; d.y += d.vy * 0.016 + Math.sin(t + d.p) * 0.05; if (d.x < 0) d.x = W; if (d.x > W) d.x = 0; }
      var a = 0.15 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 + d.p), 3);
      var gl = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3.2);
      gl.addColorStop(0, "rgba(255,214,140," + a.toFixed(2) + ")"); gl.addColorStop(1, "rgba(255,214,140,0)");
      ctx.fillStyle = gl; ctx.fillRect(d.x - d.r * 3.2, d.y - d.r * 3.2, d.r * 6.4, d.r * 6.4);
    });
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i]; s.life += 0.016;
      if (s.life > s.max) { sparks.splice(i, 1); continue; }
      var k = Math.sin(Math.PI * s.life / s.max), r = s.r * k;
      ctx.strokeStyle = "rgba(220,250,255," + (0.6 * k).toFixed(2) + ")"; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(s.x - r, s.y); ctx.lineTo(s.x + r, s.y); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x, s.y + r); ctx.stroke();
      var gg = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
      gg.addColorStop(0, "rgba(160,240,255," + (0.6 * k).toFixed(2) + ")"); gg.addColorStop(1, "rgba(160,240,255,0)");
      ctx.fillStyle = gg; ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function start() { if (running || reduce) return; var r = cv.getBoundingClientRect(); if (Math.abs(r.width - W) > 2 || Math.abs(r.height - H) > 2) resize(); running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize();
  if (reduce) try {
    birds[1].state = "display"; birds[1].d = 1; birds[1].yaw = 1;
    birds[0].state = "peck"; birds[0].peck = 1; birds[0].pk = 0.4;
    render(2);
  } catch (e) {} else try { render(0); } catch (e) {}

  var rt;
  addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { resize(); if (!running) render(T); }, 150); });
  foot.addEventListener("pointermove", function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  foot.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(foot);
  } else start();
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (visible) start(); });

  // test hook: window.__pf.set(i, state) lets a preview force a pose
  window.__pf = { birds: birds, set: function (i, st) { var b = birds[i]; if (st === "fly") startFly(b); else { b.state = st; b.st = 0; b.next = st === "display" ? 7 : 3; } }, render: render };
})();
