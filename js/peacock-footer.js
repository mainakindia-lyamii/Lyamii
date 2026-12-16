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

  /* ---------- train feather sprites (pointing up, base at bottom centre) ---------- */
  var SW = 64, SH = 320, EYE_Y = 46;
  function featherSprite(withEye, v) {
    var c = document.createElement("canvas"); c.width = SW; c.height = SH;
    var g = c.getContext("2d"), cx = SW / 2;
    g.lineCap = "round";
    var warm = v % 3;                                    // small colour differences between feathers
    // long, loose barbs: sparse and coppery near the base, dense bronze-green towards the eye
    for (var y = SH - 6; y > (withEye ? EYE_Y + 12 : 8); y -= 1.6) {
      var f = 1 - y / SH, spread = 2 + 22 * Math.pow(f, 1.25) + Math.random() * 4;
      for (var side = -1; side <= 1; side += 2) {
        var a = (0.1 + 0.55 * f) * (0.6 + Math.random() * 0.4);
        var r = 62 + warm * 14 + Math.random() * 48 | 0, gg = 86 + Math.random() * 52 | 0, bb = 34 + Math.random() * 26 | 0;
        if (Math.random() < 0.12) { r = 176; gg = 142; bb = 70; }
        else if (f > 0.6 && Math.random() < 0.25) { r = 40; gg = 110 + Math.random() * 40 | 0; bb = 96; }        // golden glints
        g.strokeStyle = "rgba(" + r + "," + gg + "," + bb + "," + a.toFixed(2) + ")";
        g.lineWidth = 0.45 + Math.random() * 0.45;
        var len = spread * (0.8 + Math.random() * 0.4);
        g.beginPath(); g.moveTo(cx, y);
        g.bezierCurveTo(cx + side * len * 0.3, y - 2, cx + side * len * 0.7, y - 5, cx + side * len, y - 9 - Math.random() * 8);
        g.stroke();
      }
    }
    if (withEye) {
      var ey = EYE_Y, sc = 0.94 + Math.random() * 0.12;
      // fringe of fine barbs around the eye
      for (var k = 0; k < 140; k++) {
        var ang = -Math.PI / 2 + (k / 139 - 0.5) * Math.PI * 1.75, r0 = 19 * sc, r1 = (27 + Math.random() * 9) * sc;
        g.strokeStyle = k % 4 === 0 ? "rgba(205,170,80,.75)" : "rgba(" + (80 + warm * 12) + ",128,60,.7)";
        g.lineWidth = 0.6;
        g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0 * 0.82, ey + Math.sin(ang) * r0);
        g.quadraticCurveTo(cx + Math.cos(ang) * (r0 + r1) * 0.43, ey + Math.sin(ang) * (r0 + r1) * 0.5 - 1, cx + Math.cos(ang) * r1 * 0.86, ey + Math.sin(ang) * r1); g.stroke();
      }
      g.filter = "blur(0.35px)";
      function ell(rx, ry, dy, col) { g.fillStyle = col; g.beginPath(); g.ellipse(cx, ey + dy, rx * sc, ry * sc, 0, 0, Math.PI * 2); g.fill(); }
      ell(20.5, 25.5, 0, "#8f7f33");                 // dull bronze-green outer zone
      ell(18.6, 23.2, 0.5, "#c9a650");               // golden ring
      ell(17, 21.3, 0.9, "#6a9a3a");                 // green-bronze
      ell(14.4, 18.2, 1.5, ["#2f9e93", "#36aa98", "#2c9488"][warm]);   // turquoise
      ell(12.4, 15.6, 2.1, "#46c2b1");               // bright teal band
      ell(10.4, 13.2, 2.8, "#7b5a2b");               // thin copper rim
      ell(9.4, 12, 3.1, "#2348b6");                  // royal blue heart
      g.fillStyle = "#0a1550";
      g.beginPath(); g.ellipse(cx, ey + 3.4, 6.4 * sc, 8.4 * sc, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#2348b6";                        // notch at the base of the heart
      g.beginPath(); g.moveTo(cx - 2.6, ey + 12.4); g.lineTo(cx, ey + 7.2); g.lineTo(cx + 2.6, ey + 12.4); g.closePath(); g.fill();
      g.filter = "none";
      // radial barb texture over the rings, so the eye reads as feathers, not paint
      for (k = 0; k < 120; k++) {
        ang = (k / 120) * Math.PI * 2;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        g.strokeStyle = k % 2 ? "rgba(0,0,0,.16)" : "rgba(255,240,200,.12)";
        g.lineWidth = 0.5;
        g.beginPath(); g.moveTo(cx + ca * 7 * sc, ey + 3 + sa * 9 * sc); g.lineTo(cx + ca * 20 * sc, ey + sa * 25 * sc); g.stroke();
      }
      var sh = g.createRadialGradient(cx - 4, ey - 6, 0, cx - 4, ey - 6, 16);
      sh.addColorStop(0, "rgba(190,230,255,.35)"); sh.addColorStop(1, "rgba(190,230,255,0)");
      g.fillStyle = sh; g.beginPath(); g.ellipse(cx, ey + 1, 18 * sc, 23 * sc, 0, 0, Math.PI * 2); g.fill();
    }
    var sg = g.createLinearGradient(0, SH, 0, 0);
    sg.addColorStop(0, "rgba(226,212,170,.95)"); sg.addColorStop(1, "rgba(180,160,100,.45)");
    g.strokeStyle = sg; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(cx, SH); g.lineTo(cx, withEye ? EYE_Y + 22 : 6); g.stroke();
    return c;
  }
  var NEYE = 6, SPR = [];
  for (var sv = 0; sv < NEYE; sv++) SPR.push(featherSprite(true, sv));
  SPR.push(featherSprite(false, 0), featherSprite(false, 1));

  function makePattern(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); return ctx.createPattern(c, "repeat"); }
  var BARS = makePattern(8, 3.2, function (g) {
    g.fillStyle = "#b9a27a"; g.fillRect(0, 0, 8, 4);
    g.strokeStyle = "rgba(38,28,18,.8)"; g.lineWidth = 0.7;
    g.beginPath(); g.moveTo(0, 1.6); g.quadraticCurveTo(2, 0.8, 4, 1.6); g.quadraticCurveTo(6, 2.4, 8, 1.6); g.stroke();
  });
  var BLUE = makePattern(4, 3.4, function (g) {
    g.strokeStyle = "rgba(150,210,255,.3)"; g.lineWidth = 0.5;
    g.beginPath(); g.arc(2, 0.1, 1.8, 0.3, Math.PI - 0.3); g.stroke();
    g.beginPath(); g.arc(0, 1.8, 1.8, 0.3, Math.PI - 0.3); g.arc(4, 1.8, 1.8, 0.3, Math.PI - 0.3); g.stroke();
  });

  /* ---------- painted body parts: drawn once at high resolution, in bird units ---------- */
  var RES = 6;
  function sprite(x0, y0, x1, y1, paint) {
    var c = document.createElement("canvas");
    c.width = Math.ceil((x1 - x0) * RES); c.height = Math.ceil((y1 - y0) * RES);
    var g = c.getContext("2d");
    g.setTransform(RES, 0, 0, RES, -x0 * RES, -y0 * RES);
    g.lineCap = "round"; g.lineJoin = "round";
    paint(g);
    return { c: c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function put(g, s) { g.drawImage(s.c, s.x, s.y, s.w, s.h); }

  /* shingled feathers inside the current clip; colour(x,y) gives [r,g,b]; drawn tail to head so they overlap like real plumage */
  function shingle(g, x0, y0, x1, y1, size, colour, dirX) {
    var rows = [];
    for (var y = y0; y <= y1; y += size * 0.52) rows.push(y);
    var xs = [];
    for (var x = x0; x <= x1; x += size * 0.62) xs.push(x);
    if (dirX > 0) xs.reverse();
    for (var i = 0; i < xs.length; i++) {
      for (var j = 0; j < rows.length; j++) {
        var px = xs[i] + (j % 2 ? size * 0.31 : 0) + (Math.random() - 0.5) * size * 0.15, py = rows[j] + (Math.random() - 0.5) * size * 0.12;
        var c = colour(px, py), r = c[0], gg = c[1], b = c[2];
        var tipX = px - dirX * size * 0.32, tipY = py + size * 0.12;
        var gr = g.createRadialGradient(tipX, tipY, 0, px, py, size * 0.75);
        gr.addColorStop(0, "rgb(" + Math.min(255, r + 55) + "," + Math.min(255, gg + 55) + "," + Math.min(255, b + 55) + ")");
        gr.addColorStop(0.55, "rgb(" + r + "," + gg + "," + b + ")");
        gr.addColorStop(1, "rgb(" + (r * 0.45 | 0) + "," + (gg * 0.45 | 0) + "," + (b * 0.45 | 0) + ")");
        g.fillStyle = gr;
        g.beginPath(); g.ellipse(px, py, size * 0.62, size * 0.46, dirX * 0.35, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = size * 0.06;
        g.beginPath(); g.ellipse(px, py, size * 0.62, size * 0.46, dirX * 0.35, Math.PI * 0.35 * dirX + (dirX > 0 ? 0.3 : 2.4), Math.PI * 0.35 * dirX + (dirX > 0 ? 2.6 : 4.6)); g.stroke();
      }
    }
  }
  function blueAt(x, y, cx, cy) {              // iridescent blue: brighter where the moon catches it
    var l = clamp(0.55 + (cy - y) * 0.012 + (x - cx) * 0.006 + (Math.random() - 0.5) * 0.2, 0.2, 1);
    return [12 + 40 * l | 0, 50 + 90 * l | 0, 140 + 115 * l | 0];
  }
  function shade(g, path, x0, y0, x1, y1, dark) {
    g.save(); path(g); g.clip();
    var sg = g.createLinearGradient(0, y0, 0, y1);
    sg.addColorStop(0, "rgba(190,225,255,.10)"); sg.addColorStop(0.45, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,0," + dark + ")");
    g.fillStyle = sg; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.restore();
    g.save(); path(g); g.clip();
    g.strokeStyle = "rgba(200,230,255,.28)"; g.lineWidth = 0.7;
    g.translate(0, 0.7); path(g); g.stroke();
    g.restore();
  }

  function bodySidePath(g) {
    g.beginPath(); g.moveTo(28, -56);
    g.bezierCurveTo(29, -66, 22, -71, 12, -71);
    g.bezierCurveTo(-2, -71, -24, -68, -40, -59);
    g.bezierCurveTo(-41, -53, -34, -47, -22, -42);
    g.bezierCurveTo(-10, -37, 6, -35, 16, -39);
    g.bezierCurveTo(24, -43, 28, -49, 28, -56); g.closePath();
  }
  function wingFoldPath(g) {
    g.beginPath(); g.moveTo(16, -64);
    g.bezierCurveTo(8, -70, -12, -69, -30, -62);
    g.bezierCurveTo(-36, -59, -40, -55, -41, -51);
    g.bezierCurveTo(-30, -48, -14, -46, 0, -47);
    g.bezierCurveTo(10, -49, 17, -55, 16, -64); g.closePath();
  }
  var BODY_SIDE = sprite(-44, -75, 31, -33, function (g) {
    g.save(); bodySidePath(g); g.clip();
    g.fillStyle = "#13306f"; g.fillRect(-44, -75, 80, 45);
    // blue breast and belly, bronze-green scaled back towards the rump
    shingle(g, -44, -75, 31, -33, 2.4, function (x, y) {
      var t = clamp((x + 4) / 30, 0, 1);
      var bl = blueAt(x, y, 20, -62), gr = [52 + Math.random() * 30 | 0, 92 + Math.random() * 40 | 0, 52];
      if (y > -45 && x < 10) { bl = [20, 40, 80]; }
      return [lerp(gr[0], bl[0], t) | 0, lerp(gr[1], bl[1], t) | 0, lerp(gr[2], bl[2], t) | 0];
    }, 1);
    g.restore();
    // folded wing: barred coverts, dark glossy secondaries, chestnut primaries at the tip
    g.save(); wingFoldPath(g); g.clip();
    g.fillStyle = BARS; g.fillRect(-44, -75, 80, 45);
    g.strokeStyle = "rgba(30,22,14,.55)"; g.lineWidth = 0.35;
    for (var r = 0; r < 6; r++) for (var x = 14 - r * 2; x > -32; x -= 3.4) {
      var yy = -66 + r * 3.2 + (14 - x) * 0.06;
      g.beginPath(); g.arc(x, yy, 1.9, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    }
    var sec = g.createLinearGradient(0, -53, 0, -46);
    sec.addColorStop(0, "rgba(28,34,30,0)"); sec.addColorStop(0.35, "#1b2420"); sec.addColorStop(1, "#0e1512");
    g.fillStyle = sec; g.fillRect(-44, -53, 64, 8);
    g.strokeStyle = "rgba(70,140,120,.35)"; g.lineWidth = 0.4;
    for (x = 8; x > -30; x -= 2.6) { g.beginPath(); g.moveTo(x, -51.5); g.lineTo(x - 4, -47); g.stroke(); }
    var pr = g.createLinearGradient(-26, -58, -42, -52);
    pr.addColorStop(0, "#b56a35"); pr.addColorStop(0.6, "#8e4320"); pr.addColorStop(1, "#4a2412");
    g.fillStyle = pr;
    g.beginPath(); g.moveTo(-20, -58); g.bezierCurveTo(-30, -61, -38, -58, -42, -52); g.bezierCurveTo(-34, -50, -26, -50, -18, -52); g.closePath(); g.fill();
    g.strokeStyle = "rgba(40,18,8,.6)"; g.lineWidth = 0.35;
    for (var k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-21 - k * 3, -57.2 + k * 0.4); g.lineTo(-27 - k * 2.6, -51.4); g.stroke(); }
    g.restore();
    shade(g, wingFoldPath, -44, -71, 18, -45, 0.35);
    shade(g, bodySidePath, -44, -72, 31, -34, 0.6);
  });

  function headSidePath(g) {
    g.beginPath(); g.moveTo(-6.5, 1);
    g.bezierCurveTo(-7, -4, -3, -7, 1, -6.8);
    g.bezierCurveTo(4.5, -6.6, 6.8, -4, 7.2, -1.6);
    g.lineTo(7, 2.2);
    g.bezierCurveTo(4, 4.8, -1, 5.6, -4, 4.6); g.closePath();
  }
  function crest(g, front) {
    var n = front ? 26 : 22;
    for (var i = 0; i < n; i++) {
      var f = i / (n - 1);
      var a = front ? -Math.PI / 2 + (f - 0.5) * 1.15 : -Math.PI / 2 - 0.62 + f * 0.82;
      var L = 14 + Math.sin(f * Math.PI) * 4 + Math.random() * 1.2, bx = front ? 0 : -1, by = -5.5;
      var tx = bx + Math.cos(a) * L, ty = by + Math.sin(a) * L;
      g.strokeStyle = "rgba(70,78,84,.95)"; g.lineWidth = 0.28;
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + Math.cos(a) * L * 0.5 + 0.3, by + Math.sin(a) * L * 0.5, tx, ty); g.stroke();
      // spatula tip made of tiny barbs, teal at the base and royal blue at the edge
      for (var k = 0; k < 9; k++) {
        var aa = a + (k / 8 - 0.5) * 1.3;
        g.strokeStyle = k % 2 ? "rgba(40,160,170,.95)" : "rgba(40,90,200,.95)";
        g.lineWidth = 0.32;
        g.beginPath(); g.moveTo(tx - Math.cos(a) * 1.2, ty - Math.sin(a) * 1.2); g.lineTo(tx + Math.cos(aa) * 2.4, ty + Math.sin(aa) * 2.4); g.stroke();
      }
    }
  }
  var HEAD_SIDE = sprite(-14, -28, 17, 9, function (g) {
    crest(g, false);
    g.save(); headSidePath(g); g.clip();
    g.fillStyle = "#1c4fc0"; g.fillRect(-10, -9, 20, 16);
    shingle(g, -10, -9, 9, 7, 1.15, function (x, y) { return blueAt(x, y, 4, -4); }, 1);
    g.restore();
    // bare white skin: a stripe above the eye and a broad crescent below it
    g.fillStyle = "#efece2";
    g.beginPath(); g.moveTo(-4.6, -3.2); g.quadraticCurveTo(1, -5.2, 6.4, -3.4); g.quadraticCurveTo(1, -4.1, -4.6, -3.2); g.fill();
    g.beginPath(); g.moveTo(-3.6, 1.4); g.quadraticCurveTo(1, -0.2, 6.6, 1.6); g.quadraticCurveTo(2, 3.6, -3.6, 1.4); g.fill();
    g.fillStyle = "rgba(0,0,0,.18)"; g.beginPath(); g.ellipse(1.6, 2.3, 4, 0.6, 0, 0, Math.PI * 2); g.fill();
    // eye
    g.fillStyle = "#3a2414"; g.beginPath(); g.arc(3, -1.1, 1.55, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#050505"; g.beginPath(); g.arc(3.1, -1.1, 1.05, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(3.55, -1.55, 0.36, 0, Math.PI * 2); g.fill();
    // beak: horn coloured, slightly hooked, with a nostril
    var bk = g.createLinearGradient(6, -2, 6, 2);
    bk.addColorStop(0, "#e2d2b0"); bk.addColorStop(1, "#8f7c60");
    g.fillStyle = bk;
    g.beginPath(); g.moveTo(6.4, -2.4); g.bezierCurveTo(9.5, -2.6, 12.6, -1.4, 14.2, 0.9); g.lineTo(13.4, 1.2);
    g.bezierCurveTo(11, 1.4, 8.5, 1.6, 6.6, 2.3); g.closePath(); g.fill();
    g.strokeStyle = "rgba(60,45,30,.7)"; g.lineWidth = 0.3;
    g.beginPath(); g.moveTo(6.8, 0.3); g.quadraticCurveTo(10, 0.3, 13.6, 1); g.stroke();
    g.fillStyle = "rgba(50,35,20,.8)"; g.beginPath(); g.ellipse(9, -1.1, 0.9, 0.35, 0.1, 0, Math.PI * 2); g.fill();
    shade(g, headSidePath, -8, -8, 8, 6, 0.45);
  });

  function headFrontPath(g) { g.beginPath(); g.ellipse(0, 0, 6.2, 7, 0, 0, Math.PI * 2); }
  var HEAD_FRONT = sprite(-14, -28, 14, 10, function (g) {
    crest(g, true);
    g.save(); headFrontPath(g); g.clip();
    g.fillStyle = "#1c4fc0"; g.fillRect(-8, -8, 16, 16);
    shingle(g, -8, -8, 8, 8, 1.1, function (x, y) { return blueAt(x, y, 0, -3); }, 0.01);
    g.restore();
    for (var s = -1; s <= 1; s += 2) {
      g.fillStyle = "#efece2";
      g.beginPath(); g.moveTo(s * 1.2, -3.6); g.quadraticCurveTo(s * 4.5, -5, s * 6.2, -2.6); g.quadraticCurveTo(s * 4, -3.4, s * 1.2, -3.6); g.fill();
      g.beginPath(); g.moveTo(s * 1.6, 1); g.quadraticCurveTo(s * 4.4, -0.4, s * 6.3, 1.6); g.quadraticCurveTo(s * 4, 3.2, s * 1.6, 1); g.fill();
      g.fillStyle = "#3a2414"; g.beginPath(); g.arc(s * 3.4, -1, 1.35, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#050505"; g.beginPath(); g.arc(s * 3.4, -1, 0.9, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(s * 3.4 + 0.4, -1.4, 0.3, 0, Math.PI * 2); g.fill();
    }
    var bk = g.createLinearGradient(-2, 2, 2, 8);
    bk.addColorStop(0, "#e2d2b0"); bk.addColorStop(1, "#8f7c60");
    g.fillStyle = bk;
    g.beginPath(); g.moveTo(-2.1, 1.6); g.quadraticCurveTo(0, 1, 2.1, 1.6); g.quadraticCurveTo(1.2, 5.5, 0, 8.4); g.quadraticCurveTo(-1.2, 5.5, -2.1, 1.6); g.fill();
    shade(g, headFrontPath, -7, -7, 7, 7, 0.4);
  });

  function breastPath(g) { g.beginPath(); g.ellipse(0, -56, 18, 21, 0, 0, Math.PI * 2); }
  var BODY_FRONT = sprite(-30, -80, 30, -30, function (g) {
    // wings held low: barred coverts at the shoulder, chestnut primaries hanging below
    for (var s = -1; s <= 1; s += 2) {
      var pr = g.createLinearGradient(s * 16, -66, s * 24, -36);
      pr.addColorStop(0, "#b8703b"); pr.addColorStop(0.7, "#8c421f"); pr.addColorStop(1, "#3c1d0e");
      g.fillStyle = pr;
      g.beginPath(); g.moveTo(s * 12, -68); g.bezierCurveTo(s * 25, -62, s * 28, -48, s * 24, -33); g.bezierCurveTo(s * 20, -38, s * 16, -46, s * 11, -54); g.closePath(); g.fill();
      g.strokeStyle = "rgba(40,18,8,.55)"; g.lineWidth = 0.35;
      for (var k = 0; k < 6; k++) { g.beginPath(); g.moveTo(s * (14 + k), -62 + k * 2); g.lineTo(s * (19 + k * 0.8), -40 + k); g.stroke(); }
      g.fillStyle = BARS;
      g.beginPath(); g.moveTo(s * 11, -72); g.bezierCurveTo(s * 22, -70, s * 24, -62, s * 22, -55); g.bezierCurveTo(s * 17, -58, s * 13, -60, s * 10, -63); g.closePath(); g.fill();
      g.strokeStyle = "rgba(30,22,14,.5)"; g.lineWidth = 0.3;
      for (k = 0; k < 4; k++) { g.beginPath(); g.arc(s * (14 + k * 2), -68 + k * 3, 2, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke(); }
    }
    g.save(); breastPath(g); g.clip();
    g.fillStyle = "#13306f"; g.fillRect(-20, -78, 40, 44);
    shingle(g, -19, -78, 19, -34, 2.2, function (x, y) { return blueAt(x, y, 4, -66); }, 0.01);
    g.restore();
    shade(g, breastPath, -18, -77, 18, -35, 0.55);
  });

  function drawLeg(g, hx, hy, kx, ky, fx, fy, near, toesUp) {
    var col = near ? ["#9a8f83", "#5b544c"] : ["#6c645b", "#3e3933"];
    function limb(x0, y0, x1, y1, w0, w1) {
      var dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m;
      var lg = g.createLinearGradient(x0 + nx * w0, y0 + ny * w0, x0 - nx * w0, y0 - ny * w0);
      lg.addColorStop(0, col[0]); lg.addColorStop(1, col[1]);
      g.fillStyle = lg;
      g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.lineTo(x1 + nx * w1, y1 + ny * w1); g.lineTo(x1 - nx * w1, y1 - ny * w1); g.lineTo(x0 - nx * w0, y0 - ny * w0); g.closePath(); g.fill();
      g.strokeStyle = "rgba(30,25,20,.35)"; g.lineWidth = 0.25;          // scutes
      for (var t = 0.15; t < 0.95; t += 0.12) { var px = lerp(x0, x1, t), py = lerp(y0, y1, t), w = lerp(w0, w1, t); g.beginPath(); g.moveTo(px + nx * w, py + ny * w); g.lineTo(px - nx * w * 0.2, py - ny * w * 0.2); g.stroke(); }
    }
    limb(hx, hy, kx, ky, 2.3, 1.6);
    g.fillStyle = col[1]; g.beginPath(); g.arc(kx, ky, 1.7, 0, Math.PI * 2); g.fill();
    limb(kx, ky, fx, fy, 1.6, 1.15);
    // spur on the back of the tarsus
    var sx = lerp(kx, fx, 0.7), sy = lerp(ky, fy, 0.7);
    g.strokeStyle = col[1]; g.lineWidth = 0.9; g.beginPath(); g.moveTo(sx - 0.8, sy); g.lineTo(sx - 3, sy + 0.6); g.stroke();
    // toes with claws
    g.strokeStyle = col[1]; g.lineCap = "round";
    var lift = toesUp ? -1.2 : 0;
    [[7.5, 0.4], [6, 1.7], [5.4, -0.6], [-3.6, 0.6]].forEach(function (t, i) {
      g.lineWidth = i === 3 ? 0.9 : 1.1;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + t[0], fy + t[1] + lift); g.stroke();
      g.strokeStyle = "#2a2622"; g.lineWidth = 0.5; g.beginPath(); g.moveTo(fx + t[0], fy + t[1] + lift); g.lineTo(fx + t[0] + Math.sign(t[0]) * 1.2, fy + t[1] + lift + 0.6); g.stroke();
      g.strokeStyle = col[1];
    });
  }


  /* ---------- a peacock ---------- */
  function Bird(i) {
    this.i = i; this.seed = Math.random() * 100;
    this.dir = Math.random() < 0.5 ? -1 : 1; this.flip = this.dir;
    this.state = "walk"; this.st = 0; this.next = rnd(2, 5);
    this.ph = Math.random() * 6; this.d = 0; this.yaw = 0; this.peck = 0; this.alt = 0; this.pitch = 0; this.flap = 0;
    this.cool = 0; this.pk = 0; this.lift = 0; this.shiver = 0; this.glintNow = -1; this.fanR = 150;
    var tr = [];
    // underlayer of long plain "fishtail" feathers, then five rows of eyed feathers
    for (var k = 0; k < 24; k++) tr.push({ row: 5, u: -1 + 2 * k / 23 + rnd(-.03, .03), len: rnd(1.02, 1.12), spr: NEYE + (k % 2), j: Math.random() * 6 });
    var counts = [27, 23, 19, 15, 11];
    for (var r = 0; r < 5; r++) {
      for (var n = 0; n < counts[r]; n++) {
        var u = counts[r] === 1 ? 0 : -1 + 2 * n / (counts[r] - 1);
        tr.push({ row: 4 - r, u: u * (0.97 - r * 0.03) + rnd(-.02, .02), len: (1 - r * 0.15) * rnd(0.97, 1.03), spr: (Math.random() * NEYE) | 0, j: Math.random() * 6 });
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
    var rump = [-38, -55], fanBase = [0, -60];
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
    if (front) { drawLeg(g, -5, -37, -6, -20, -7, 0, false); drawLeg(g, 5, -37, 6, -20, 7, 0, true); return; }
    if (b.state === "fly" && b.alt > 6) {
      g.save(); g.lineCap = "round"; g.strokeStyle = "#5b544c"; g.lineWidth = 2.6;
      g.beginPath(); g.moveTo(-4, -42); g.lineTo(-20, -38); g.lineTo(-34, -43); g.stroke(); g.restore();
      return;
    }
    var moving = b.state === "walk" ? 1 : 0;
    for (var leg = 0; leg < 2; leg++) {
      var ph = b.ph + leg * Math.PI, stride = 11 * moving;
      var fx = 2 + Math.sin(ph) * stride, fy = -Math.max(0, Math.cos(ph)) * 7 * moving;
      var kx = 5 + Math.sin(ph) * stride * 0.45, ky = -21 + fy * 0.4;
      drawLeg(g, 1, -38, kx, ky, fx, fy, leg === 1, fy < -1);
    }
  }

  function neckPath(g, x0, y0, x1, y1, cx, cy, w0, w1) {
    var L = [], R = [], C = [], N = 16;
    for (var i = 0; i <= N; i++) {
      var t = i / N, it = 1 - t;
      var x = it * it * x0 + 2 * it * t * cx + t * t * x1, y = it * it * y0 + 2 * it * t * cy + t * t * y1;
      var dx = 2 * it * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * it * (cy - y0) + 2 * t * (y1 - cy), m = Math.sqrt(dx * dx + dy * dy) || 1;
      var w = lerp(w0, w1, Math.pow(t, 0.7));
      L.push([x - dy / m * w, y + dx / m * w]); R.push([x + dy / m * w, y - dx / m * w]); C.push([x + dy / m * w * 0.3, y - dx / m * w * 0.3, w]);
    }
    g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (i = 1; i <= N; i++) g.lineTo(L[i][0], L[i][1]);
    for (i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
    g.closePath();
    return C;
  }
  function neckGrad(g, x0, y0, x1, y1, t, seed) {
    if (!isFinite(x1) || !isFinite(y1)) { x1 = 30; y1 = -104; }
    var ng = g.createLinearGradient(x0, y0, x1, y1);
    var sh = 0.5 + 0.5 * Math.sin(t * 1.1 + seed);
    ng.addColorStop(0, "#0d2a78"); ng.addColorStop(clamp(0.2 + sh * 0.5, 0, 1), "#2a6ff0"); ng.addColorStop(1, "#1646c4");
    return ng;
  }
  /* a round, feathered neck: base colour, scale texture, a soft highlight down the lit side and a dark back edge */
  function paintNeck(g, x0, y0, x1, y1, cx, cy, w0, w1, t, seed) {
    var C = neckPath(g, x0, y0, x1, y1, cx, cy, w0, w1);
    g.fillStyle = neckGrad(g, x0, y0, x1, y1, t, seed); g.fill();
    g.fillStyle = BLUE; g.fill();
    g.save(); g.clip();
    g.lineCap = "round"; g.lineJoin = "round";
    for (var pass = 0; pass < 2; pass++) {
      g.strokeStyle = pass ? "rgba(170,225,255,.22)" : "rgba(120,190,255,.16)";
      g.beginPath(); g.moveTo(C[0][0], C[0][1]);
      for (var i = 1; i < C.length; i++) g.lineTo(C[i][0], C[i][1]);
      g.lineWidth = pass ? 2.2 : 5; g.stroke();
    }
    g.restore();
    neckPath(g, x0, y0, x1, y1, cx, cy, w0, w1);
    g.strokeStyle = "rgba(5,15,40,.45)"; g.lineWidth = 0.8; g.stroke();
  }

  function sideBody(g, b, t) {
    var fly = b.state === "fly" && b.alt > 4;
    if (fly) wing(g, b, t, true);
    put(g, BODY_SIDE);
    var hx, hy, cx, cy;
    if (fly) { hx = 46; hy = -80; cx = 34; cy = -70; }
    else {
      var bob = b.state === "walk" ? Math.sin(b.ph * 2) : 0;
      hx = 31 + bob * 3.5; hy = -100 + Math.abs(bob) * 1.2; cx = 16 + bob; cy = -86;
      if (b.peck > 0) { var p = ease(b.peck); hx = lerp(hx, 44, p); hy = lerp(hy, -9 - b.pk * 7, p); cx = lerp(cx, 40, p); cy = lerp(cy, -50, p); }
    }
    paintNeck(g, 15, -62, hx - 1, hy + 2.5, cx, cy, 12.5, 4.4, t, b.seed);
    g.save(); g.translate(hx, hy);
    if (b.peck > 0.3 && !fly) g.rotate(0.9 * ease(b.peck));
    put(g, HEAD_SIDE); g.restore();
    if (fly) wing(g, b, t, false);
  }

  function wing(g, b, t, far) {
    // the wing sweeps from raised (up, slightly back) through back to lowered (down and back)
    var w = Math.sin(b.flap), sw = (1 - w) / 2;
    var al = -1.7 - 2.25 * sw + (far ? 0.12 : 0);
    var L = 66 * (far ? 0.86 : 1), sx = 4 + (far ? 3 : 0), sy = -66 - (far ? 2 : 0);
    var wx = sx + Math.cos(al) * L * 0.38, wy = sy + Math.sin(al) * L * 0.38;
    // dark glossy secondaries nearest the body
    for (var k = 0; k < 7; k++) {
      var f = k / 6, ang = al + 0.55 + f * 0.9, len = L * (0.42 - f * 0.08);
      g.save(); g.translate(lerp(sx, wx, 0.6), lerp(sy, wy, 0.6)); g.rotate(ang);
      g.fillStyle = far ? "#141a17" : (k % 2 ? "#1f2a26" : "#18211d");
      g.beginPath(); g.moveTo(-3, -3.6); g.quadraticCurveTo(len * 0.6, -4.6, len, 0); g.quadraticCurveTo(len * 0.6, 4.2, -3, 3.4); g.closePath(); g.fill();
      g.strokeStyle = "rgba(80,150,130,.35)"; g.lineWidth = 0.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.95, 0); g.stroke();
      g.restore();
    }
    // chestnut primaries fanned from the wrist, each with a dark tip and a pale shaft
    for (k = 0; k < 9; k++) {
      f = k / 8; ang = al - 0.3 + f * 0.95; len = L * (0.72 - f * 0.22);
      g.save(); g.translate(wx, wy); g.rotate(ang);
      var pg = g.createLinearGradient(0, -4, 0, 4);
      pg.addColorStop(0, far ? "#4a2412" : "#c27a43"); pg.addColorStop(0.5, far ? "#5e2d16" : "#a0522a"); pg.addColorStop(1, far ? "#2e170b" : "#6e3418");
      g.fillStyle = pg;
      g.beginPath(); g.moveTo(-4, -3.6); g.quadraticCurveTo(len * 0.6, -6 + f, len, 0); g.quadraticCurveTo(len * 0.6, 5 - f, -4, 3.4); g.closePath(); g.fill();
      g.fillStyle = far ? "rgba(15,8,4,.6)" : "rgba(30,14,6,.65)";
      g.beginPath(); g.moveTo(len * 0.7, -2.8); g.quadraticCurveTo(len * 0.9, -2.4, len, 0); g.quadraticCurveTo(len * 0.9, 2.4, len * 0.7, 2.6); g.closePath(); g.fill();
      g.strokeStyle = "rgba(235,210,170,.35)"; g.lineWidth = 0.35; g.beginPath(); g.moveTo(0, 0); g.lineTo(len * 0.92, 0); g.stroke();
      g.restore();
    }
    // arm with barred coverts in rows
    var nx = -Math.sin(al), ny = Math.cos(al);
    g.fillStyle = far ? "#4d4234" : BARS;
    g.beginPath(); g.moveTo(sx + nx * 9, sy + ny * 9);
    g.quadraticCurveTo((sx + wx) / 2 + nx * 11, (sy + wy) / 2 + ny * 11, wx + nx * 6 + Math.cos(al) * 6, wy + ny * 6 + Math.sin(al) * 6);
    g.lineTo(wx - nx * 6, wy - ny * 6);
    g.quadraticCurveTo((sx + wx) / 2 - nx * 8, (sy + wy) / 2 - ny * 8, sx - nx * 8, sy - ny * 8);
    g.closePath(); g.fill();
    if (!far) {
      g.save(); g.clip();
      var sg = g.createLinearGradient(sx - nx * 8, sy - ny * 8, sx + nx * 9, sy + ny * 9);
      sg.addColorStop(0, "rgba(0,0,0,.35)"); sg.addColorStop(1, "rgba(255,240,210,.12)");
      g.fillStyle = sg; g.fillRect(-60, -140, 140, 140);
      g.restore();
    }
  }

  function frontBody(g, b, t) {
    put(g, BODY_FRONT);
    g.save();
    g.beginPath(); g.moveTo(-10.5, -68); g.bezierCurveTo(-7, -84, -6, -95, -4.8, -101); g.lineTo(4.8, -101); g.bezierCurveTo(6, -95, 7, -84, 10.5, -68); g.closePath();
    g.fillStyle = neckGrad(g, 0, -70, 0, -104, t, b.seed); g.fill();
    g.fillStyle = BLUE; g.fill();
    g.clip();
    var hl = g.createLinearGradient(-10, 0, 10, 0);
    hl.addColorStop(0, "rgba(0,0,0,.35)"); hl.addColorStop(0.4, "rgba(170,225,255,.18)"); hl.addColorStop(0.6, "rgba(170,225,255,.1)"); hl.addColorStop(1, "rgba(0,0,0,.4)");
    g.fillStyle = hl; g.fillRect(-12, -104, 24, 40);
    g.restore();
    g.save(); g.translate(0, -105); put(g, HEAD_FRONT); g.restore();
  }

  function drawBird(g, b, t, mirror) {
    var M = birdMatrix(b, mirror);
    apply(g, M);
    var front = b.yaw > 0.5;
    if (!front) legs(g, b, false);
    drawTrain(g, b, M, t, mirror);
    apply(g, M);
    if (front) { legs(g, b, true); frontBody(g, b, t); }
    else sideBody(g, b, t);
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
