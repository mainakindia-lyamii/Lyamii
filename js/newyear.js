/* Lyamii New Year layer: fireworks and gold dust in the hero, a marigold garland, paper sky lanterns,
   a little plane towing "Happy New Year", and a New Year's night on the lake in Udaipur above the footer.
   It adds decorations on top of the pages and changes none of their content.

   The dates are in site-config.js (LYAMII_NEWYEAR). Outside them this file is not even downloaded.
   Preview at any time of year by adding ?newyear=on to an address, or hide it with ?newyear=off. */
(function (dress) {
  /* the page comes first: everything here is built once it has loaded and the browser is free */
  var src = document.currentScript && document.currentScript.src || "";
  function free() { window.requestIdleCallback ? requestIdleCallback(function () { dress(src); }, { timeout: 2000 }) : setTimeout(function () { dress(src); }, 300); }
  if (document.readyState === "complete") { free(); } else { addEventListener("load", free, { once: true }); }
})(function (SRC) {
  "use strict";
  if (window.LYAMII_NY) { return; }
  window.LYAMII_NY = 1;

  var de = document.documentElement, KEY = "lyamii-newyear-still", now = new Date();
  var YEAR = now.getFullYear() + (now.getMonth() > 5 ? 1 : 0);
  var base = SRC.replace(/js\/newyear\.js.*$/, "");
  var calm = matchMedia("(prefers-reduced-motion: reduce)"), paused = false;
  try { paused = localStorage.getItem(KEY) === "1"; } catch (e) {}
  de.classList.add("newyear");
  de.classList.toggle("ny-still", paused);
  function moving() { return !paused && !calm.matches; }

  function add(parent, tag, cls, html) { var n = document.createElement(tag); n.className = cls; if (html) { n.innerHTML = html; } parent.appendChild(n); return n; }
  function deco(parent, tag, cls, html) { var n = add(parent, tag, cls, html); n.setAttribute("aria-hidden", "true"); return n; }
  function $(q, r) { return (r || document).querySelector(q); }
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  /* the same "random" numbers every time, so a resize never reshuffles the picture */
  function dice(seed) { return function () { seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function canvas(box, cls, w, h) {
    var c = deco(box, "canvas", cls); c.width = w * DPR; c.height = h * DPR; c.style.width = w + "px"; c.style.height = h + "px";
    var x = c.getContext("2d"); x.scale(DPR, DPR); x.lineCap = "round"; return x;
  }
  function glow(x, px, py, r, rgb, a) {
    var g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(.35, "rgba(" + rgb + "," + a * .35 + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  function bulb(x, px, py, s, rgb) {
    glow(x, px, py, s * 6, rgb, .75);
    x.fillStyle = "rgb(" + rgb + ")"; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill();
    x.fillStyle = "rgba(255,250,232,.95)"; x.beginPath(); x.arc(px, py - s * .1, s * .5, 0, 7); x.fill();
  }
  function grad(x, x0, y0, x1, y1, c) { var g = x.createLinearGradient(x0, y0, x1, y1); c.forEach(function (k, i) { g.addColorStop(i / (c.length - 1), k); }); return g; }
  function poly(x, fill, p) { x.fillStyle = fill; x.beginPath(); for (var i = 0; i < p.length; i += 2) { x.lineTo(p[i], p[i + 1]); } x.closePath(); x.fill(); }
  var WARM = "255,206,112", AMBER = "255,166,64", ROSE = "255,112,150";

  /* ---------- marigold garland: flowers on a thread, mango leaves and three sets of bulbs ---------- */
  function marigold(x, px, py, r, deep, R) {
    var c = deep ? ["#9c3a06", "#e2600c", "#ff8a1f", "#ffb04a"] : ["#a86404", "#eda10f", "#ffc42e", "#ffe17a"], k, i;
    for (k = 0; k < 4; k++) {
      var q = r * (1 - k * .24), n = 11 - k * 2, a0 = R() * 6;
      x.fillStyle = c[k]; x.beginPath();
      for (i = 0; i < n; i++) { var a = a0 + i * 6.283 / n, cx = px + Math.cos(a) * q * .7, cy = py + Math.sin(a) * q * .7; x.moveTo(cx + q * .36, cy); x.arc(cx, cy, q * .36, 0, 7); }
      x.fill(); x.beginPath(); x.arc(px, py, q * .72, 0, 7); x.fill();
    }
  }
  function leaf(x, px, py, len, a) {
    x.save(); x.translate(px, py); x.rotate(a);
    x.fillStyle = grad(x, -len * .2, 0, len * .2, 0, ["#3f9a4d", "#1f6b35", "#114a26"]);
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(len * .3, len * .25, len * .2, len * .75, 0, len); x.bezierCurveTo(-len * .2, len * .75, -len * .3, len * .25, 0, 0); x.fill();
    x.strokeStyle = "rgba(190,232,150,.6)"; x.lineWidth = .8; x.beginPath(); x.moveTo(0, 2); x.lineTo(0, len * .86); x.stroke(); x.restore();
  }
  function toran(box, o) {
    box.textContent = "";
    var w = Math.round(box.clientWidth), R = dice(o.seed), x = canvas(box, "", w, o.h), n = Math.max(2, Math.round(w / o.swag)), sw = w / n, r = o.r, i, k;
    function at(px) { var t = px / sw % 1; return r * .5 + 4 * t * (1 - t) * o.drop; }
    if (o.leaf) { for (i = 0, k = 7; k < w; k += r * 2.5, i++) { leaf(x, k, at(k), o.leaf * (.85 + R() * .25), (R() - .5) * .3); } }
    for (i = 0, k = 0; k < w + r; k += r * 1.28, i++) { marigold(x, k, at(k), r * (.94 + R() * .14), i % 6 < 3, R); }
    for (i = 0; i <= n && o.tail; i++) { /* short strings where the swags meet */
      for (k = 1; k <= o.tail; k++) { marigold(x, i * sw, r * .5 + k * r * 1.35, r * (1 - k * .07), k % 2, R); }
      x.fillStyle = "#d9306b"; x.beginPath(); x.arc(i * sw, r * .5 + (o.tail + .85) * r * 1.35, r * .4, 0, 7); x.fill();
    }
    var L = [0, 1, 2].map(function (j) { return canvas(box, "ny-tw t" + j, w, o.h); });
    for (i = 0, k = 12; k < w; k += 23 + R() * 9, i++) { bulb(L[i % 3], k, at(k) + r * .95, 1.7, i % 5 === 3 ? ROSE : WARM); }
  }

  /* ---------- paper sky lantern (akash kandil) ---------- */
  function kandil(id, a, b, c) {
    var o = "", i;
    for (i = 0; i < 7; i++) { var t = 24 + i * 8.7; o += '<path d="M' + t + " 92 q" + (i - 3) * .9 + " 16 " + (i - 3) * .5 + ' 32" stroke="' + (i % 2 ? "#ffd877" : a) + '" stroke-width="3.2" fill="none" stroke-linecap="round"/>'; }
    return '<svg viewBox="0 0 100 130"><defs><radialGradient id="' + id + '" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff6cf"/><stop offset=".4" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient></defs>' + o +
      '<path d="M50 2 L26 20 H74z" fill="' + c + '"/><path d="M24 20 H76 L96 55 L76 92 H24 L4 55z" fill="url(#' + id + ')"/>' +
      '<path d="M38 20 L31 55 L38 92 M62 20 L69 55 L62 92 M4 55 H96" stroke="' + c + '" stroke-width="1.8" fill="none" opacity=".7"/>' +
      '<path d="M50 38 L57 55 L50 73 L43 55z M15 55 L22 45 L27 55 L22 66z M85 55 L78 45 L73 55 L78 66z" fill="#fff6d8" opacity=".92"/>' +
      '<path d="M22 20 H78 M22 92 H78" stroke="#ffd877" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  var COL = [["#ff8fb4", "#d3276a", "#8c1149"], ["#ffc85a", "#ec8a1c", "#a5500c"], ["#6fe0d0", "#149085", "#0a5952"]];
  function hang(box, cls, n) { return deco(box, "div", "ny-lan " + cls, "<i></i>" + kandil("nyl" + cls, COL[n][0], COL[n][1], COL[n][2])); }

  var top = $(".top"), gbox;
  if (top) { hang(top, "s1", 1); hang(top, "s2", 0); hang(top, "s3", 2); gbox = deco(top, "div", "ny-gar"); }

  /* the hero of a page: the full-width block that holds its main heading */
  var hero = (function () {
    var n = $("main h1") || $("h1"), c = n && n.closest("header,section,.ahero");
    if (c && c.getBoundingClientRect().width >= innerWidth * .95) { return c; }
    for (; n && n !== document.body && n.tagName !== "MAIN"; n = n.parentElement) { if (n.getBoundingClientRect().width >= innerWidth * .95) { return n; } }
    return null;
  })();
  function heroEnd() { return hero ? Math.min(Math.round(hero.getBoundingClientRect().bottom + scrollY), 1500) : Math.round(innerHeight * .6); }
  function low() { de.classList.toggle("ny-low", scrollY > heroEnd() - 170); }
  addEventListener("scroll", low, { passive: true }); low();

  function trims() {
    if (gbox) { toran(gbox, { h: 62, r: 7, swag: innerWidth > 700 ? 200 : 130, drop: 15, leaf: 19, tail: 3, seed: 11 }); }
    document.querySelectorAll(".jh-pass").forEach(function (a) {
      var b = $(".ny-cap", a) || deco(a, "span", "ny-cap");
      toran(b, { h: 30, r: 4.6, swag: 96, drop: 9, tail: 1, seed: 42 });
    });
  }

  /* ---------- party hats ---------- */
  function hat(id) {
    return '<defs><linearGradient id="' + id + '" x1="0" x2="1"><stop offset="0" stop-color="#ff5f95"/><stop offset=".5" stop-color="#d3276a"/><stop offset="1" stop-color="#861046"/></linearGradient><clipPath id="' + id + 'c"><path d="M30 6 L50 46 Q30 53 10 46z"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + 'c)"><path d="M0 0 H60 V56 H0z" fill="url(#' + id + ')"/><path d="M4 26 L52 12 M0 38 L60 20 M4 50 L64 31" stroke="#ffd35c" stroke-width="4.4"/><circle cx="27" cy="25" r="1.8" fill="#fff"/><circle cx="34" cy="36" r="2" fill="#fff"/><circle cx="21" cy="40" r="1.8" fill="#fff"/></g>' +
      '<path d="M10 46 Q30 53 50 46" stroke="#ffd35c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 7 L22 1 M30 7 L26 -4 M30 7 L31 -6 M30 7 L36 -3 M30 7 L39 2" stroke="#ffe08a" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="6" r="4" fill="#fff3c4"/>';
  }
  var logo = $(".top .logo");
  if (logo) { logo.insertAdjacentHTML("beforeend", '<svg class="ny-hat" viewBox="0 -8 60 62" aria-hidden="true">' + hat("nh1") + "</svg>"); }
  /* Mayu the peacock dresses up too: a party hat and a marigold garland */
  function mayu() {
    var g = $("#lg .lm-gaze"), bob = $("#lg .lm-bob"), i;
    if (!g || !bob) { return false; }
    if ($(".ny-mhat", g)) { return true; }
    var NS = "http://www.w3.org/2000/svg", n = document.createElementNS(NS, "g"), m = document.createElementNS(NS, "g"), s = "";
    n.setAttribute("class", "ny-mhat"); n.setAttribute("transform", "translate(50.500 -5) scale(.98)"); n.innerHTML = hat("nh2");
    g.insertBefore(n, $(".lg-eyes", g));
    for (i = 0; i <= 10; i++) { var t = i / 10, px = 58 + 44 * t, py = 91 + 4 * t * (1 - t) * 17; s += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4" fill="' + (i % 2 ? "#f39a12" : "#e2600c") + '"/><circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="2.1" fill="' + (i % 2 ? "#ffd454" : "#ff9a3a") + '"/>'; }
    m.innerHTML = s; bob.insertBefore(m, $(".lm-head", bob)); return true;
  }
  if (!mayu()) { var tries = 0, iv = setInterval(function () { if (mayu() || ++tries > 60) { clearInterval(iv); } }, 300); }

  /* ---------- painting Udaipur: the palace on the lake, the hills, the ghat ---------- */
  var HALO = (function () { var c = document.createElement("canvas"); c.width = c.height = 64; glow(c.getContext("2d"), 32, 32, 32, "255,188,92", 1); return c; })();
  function halo(x, px, py, r, a) { x.save(); x.globalAlpha *= a; x.drawImage(HALO, px - r, py - r, r * 2, r * 2); x.restore(); }
  function arch(x, cx, by, w, h) { /* a cusped Rajasthani arch */
    x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h * .6);
    x.quadraticCurveTo(cx - w * .5, by - h * .84, cx - w * .2, by - h * .88); x.quadraticCurveTo(cx - w * .06, by - h * .92, cx, by - h);
    x.quadraticCurveTo(cx + w * .06, by - h * .92, cx + w * .2, by - h * .88); x.quadraticCurveTo(cx + w * .5, by - h * .84, cx + w / 2, by - h * .6); x.lineTo(cx + w / 2, by); x.closePath();
  }
  function lit(x, cx, by, w, h, on) {
    if (on) { halo(x, cx, by - h * .45, h * 1.1, .42); }
    arch(x, cx, by, w * 1.36, h * 1.15); x.fillStyle = "rgba(112,62,34,.5)"; x.fill();
    arch(x, cx, by, w, h); x.fillStyle = on ? grad(x, 0, by - h, 0, by, ["#fff1be", "#ffcf70", "#f0973a"]) : "#3a2440"; x.fill();
  }
  function dome(x, cx, by, w, c) { /* onion dome with its gold finial */
    var h = w * .78; x.fillStyle = grad(x, cx - w / 2, 0, cx + w / 2, 0, c);
    x.beginPath(); x.moveTo(cx - w * .46, by); x.bezierCurveTo(cx - w * .62, by - h * .5, cx - w * .24, by - h * .86, cx, by - h * 1.06); x.bezierCurveTo(cx + w * .24, by - h * .86, cx + w * .62, by - h * .5, cx + w * .46, by); x.closePath(); x.fill();
    x.strokeStyle = "#ffdc86"; x.lineWidth = Math.max(1, w * .05); x.beginPath(); x.moveTo(cx, by - h); x.lineTo(cx, by - h * 1.42); x.stroke();
    x.fillStyle = "#ffe7a6"; x.beginPath(); x.arc(cx, by - h * 1.2, w * .055, 0, 7); x.fill();
  }
  var STONE = ["#fbe3b2", "#f4c98a", "#c98a58"], MARB = ["#fffaf0", "#f1dfc6", "#b9a0a8"];
  function chhatri(x, cx, by, w, c, dark) { /* domed kiosk on four pillars */
    var h = w * .78, i; halo(x, cx, by - h * .5, w * .9, .6);
    x.fillStyle = dark || "rgba(255,190,96,.55)"; x.fillRect(cx - w * .4, by - h, w * .8, h);
    x.fillStyle = c[1]; for (i = 0; i < 4; i++) { x.fillRect(cx - w * .44 + i * w * .27, by - h, w * .075, h); }
    x.fillRect(cx - w * .5, by - h * .16, w, h * .16);
    poly(x, c[2], [cx - w * .66, by - h + 1, cx - w * .5, by - h - w * .14, cx + w * .5, by - h - w * .14, cx + w * .66, by - h + 1]);
    dome(x, cx, by - h - w * .12, w * .84, c);
  }
  function block(x, R, bx, by, w, h, fl, c, L, ox) { /* one wing: floors of arches, eaves and a parapet */
    var fh = h / fl, i, j, n;
    x.fillStyle = grad(x, 0, by - h, 0, by, [c[1], c[0], c[1]]); x.fillRect(bx, by - h, w, h);
    x.fillStyle = grad(x, bx, 0, bx + w, 0, ["rgba(70,26,60,.3)", "rgba(70,26,60,0)", "rgba(50,20,70,.34)"]); x.fillRect(bx, by - h, w, h);
    for (i = 0; i < fl; i++) {
      var y = by - i * fh, ww = Math.min(fh * .36, 13); n = Math.max(1, Math.floor(w / (ww * 2.1)));
      for (j = 0; j < n; j++) { lit(x, bx + w * (j + .5) / n, y - fh * .17, ww, fh * .58, R() < .86); }
      x.fillStyle = c[2]; x.fillRect(bx - 2, y - fh, w + 4, 2.6); x.fillStyle = "rgba(60,24,44,.3)"; x.fillRect(bx, y - fh + 2.6, w, 2.4);
    }
    x.fillStyle = c[0]; for (i = 0; i < w / 6; i++) { x.beginPath(); x.arc(bx + 3 + i * 6, by - h - 1, 2.3, 3.14, 6.29); x.fill(); }
  }
  function palace(x, L, px, by, s) {
    var R = dice(1559), i; x.save(); x.translate(px, by); x.scale(s, s);
    /* the long lake wall */
    x.fillStyle = grad(x, 0, -34, 0, 0, ["#eec083", "#b5744a"]); x.fillRect(-390, -34, 780, 34);
    for (i = 0; i < 39; i++) { arch(x, -380 + i * 20, -3, 11, 21); x.fillStyle = i % 4 ? "rgba(84,38,44,.55)" : "#ffc66a"; x.fill(); }
    x.fillStyle = "#fbe3b2"; x.fillRect(-394, -37, 788, 4);
    [[-372, 96, 66, 3], [-286, 84, 92, 4], [290, 84, 62, 3], [214, 82, 88, 4], [-206, 96, 118, 5], [122, 94, 112, 5], [-114, 86, 138, 6], [34, 90, 142, 6], [-34, 72, 164, 7]].forEach(function (b) { block(x, R, b[0], -36, b[1], b[2], b[3], STONE); });
    /* round towers */
    [[-212, 130], [-118, 156], [120, 150], [212, 122], [-378, 76], [376, 72]].forEach(function (t) { block(x, R, t[0] - 11, -36, 24, t[1], Math.round(t[1] / 24), STONE); chhatri(x, t[0] + 1, -36 - t[1], 30, STONE); });
    [[-338, 66], [-300, 66], [-262, 92], [-226, 92], [-180, 118], [-146, 118], [-88, 138], [-54, 138], [60, 142], [96, 142], [146, 112], [184, 112], [240, 88], [272, 88], [318, 62], [350, 62]].forEach(function (c) { chhatri(x, c[0], -36 - c[1], 19, STONE); });
    chhatri(x, -18, -200, 24, STONE); chhatri(x, 22, -200, 24, STONE); chhatri(x, 2, -200, 40, STONE);
    x.restore();
    [[-372, -102, -286, -102], [-286, -128, -206, -128], [-206, -154, -114, -154], [-114, -174, -34, -174], [-34, -200, 38, -200], [38, -178, 122, -178], [122, -148, 214, -148], [214, -124, 290, -124], [290, -98, 374, -98], [-392, -38, 392, -38]].forEach(function (l) {
      var n = Math.round((l[2] - l[0]) * s / 9), k; for (k = 0; k <= n; k++) { L.push([px + (l[0] + (l[2] - l[0]) * k / n) * s, by + l[1] * s, 1.35, k % 4 === 2 ? AMBER : WARM]); }
    });
  }
  function lakePalace(x, L, px, by, s) { /* the white palace that floats on the water */
    var R = dice(1746); x.save(); x.translate(px, by); x.scale(s, s);
    x.fillStyle = "#8d7480"; x.fillRect(-122, -5, 244, 7);
    block(x, R, -116, -4, 232, 22, 1, MARB); block(x, R, -84, -26, 60, 19, 1, MARB); block(x, R, 22, -26, 64, 19, 1, MARB); block(x, R, -24, -26, 46, 30, 2, MARB);
    [[-108, 26], [108, 26], [-76, 45], [-34, 45], [32, 45], [78, 45]].forEach(function (c) { chhatri(x, c[0], -c[1], 15, MARB); }); chhatri(x, -1, -56, 24, MARB);
    x.restore(); for (var k = 0; k <= 24 * s; k++) { L.push([px + (-116 + k * 232 / (24 * s)) * s, by - 27 * s, 1.2, WARM]); }
  }
  function hills(x, W, y, amp, seed, fill) {
    var R = dice(seed), a = R() * 9, b = R() * 9, i; x.fillStyle = fill; x.beginPath(); x.moveTo(0, y + 2);
    for (i = 0; i <= W + 6; i += 6) { x.lineTo(i, y - amp * (.5 + .3 * Math.sin(i / 190 + a) + .2 * Math.sin(i / 77 + b)) - Math.abs(Math.sin(i / 23 + a)) * 3); }
    x.lineTo(W + 6, y + 2); x.fill();
  }
  function palm(x, px, by, h, lean) {
    var tx = px + lean, ty = by - h, i, k; x.strokeStyle = "#1a0f26"; x.lineWidth = h * .035; x.beginPath(); x.moveTo(px, by); x.quadraticCurveTo(px + lean * .2, by - h * .6, tx, ty); x.stroke();
    for (i = 0; i < 11; i++) { var a = -3.5 + i * .39, r = h * .36, ex = tx + Math.cos(a) * r, ey = ty + Math.sin(a) * r * .6 + r * .34; x.lineWidth = 1.5; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + Math.cos(a) * r * .6, ty + Math.sin(a) * r * .8, ex, ey);
      for (k = 2; k < 9; k++) { var t = k / 9, qx = tx + (ex - tx) * t, qy = ty + (ey - ty) * t - r * .3 * t * (1 - t) * 2; x.moveTo(qx, qy); x.lineTo(qx - 2, qy + r * .2); x.moveTo(qx, qy); x.lineTo(qx + 3, qy + r * .18); } x.stroke(); }
  }
  function diya(x, tw, px, py, s, n) {
    halo(x, px, py - 2 * s, 20 * s, .8); x.fillStyle = "#a3481f"; x.beginPath(); x.ellipse(px, py, 5.4 * s, 2.8 * s, 0, 0, 3.15); x.fill(); x.fillStyle = "#d9773a"; x.beginPath(); x.ellipse(px, py, 5.4 * s, 1.5 * s, 0, 0, 7); x.fill();
    var q = tw[n % 3]; glow(q, px, py - 5 * s, 11 * s, "255,190,90", .8); q.fillStyle = "#fff3c0"; q.beginPath(); q.moveTo(px, py - 9 * s); q.quadraticCurveTo(px + 3 * s, py - 3 * s, px, py - 1 * s); q.quadraticCurveTo(px - 3 * s, py - 3 * s, px, py - 9 * s); q.fill();
  }

  function paint(box, W, H) {
    box.textContent = "";
    var x = canvas(box, "", W, H), R = dice(2027), small = W < 760, mid = W / 2, wy = small ? 470 : 522, fy = H - (small ? 176 : 168), L = [], i, s = small ? Math.max(.5, W / 740) : Math.max(.8, Math.min(.94, W / 1530));
    x.fillStyle = grad(x, 0, 0, 0, wy, ["#07071f", "#15123f", "#3a1f63", "#7c3370", "#d0667a"]); x.fillRect(0, 0, W, H);
    for (i = 0; i < W / 5; i++) { var sy = R() * R() * wy * .7; x.fillStyle = "rgba(255,255,255," + (.2 + R() * .7) * (1 - sy / wy * 1.3) + ")"; x.beginPath(); x.arc(R() * W, sy, .4 + R() * R() * 1.2, 0, 7); x.fill(); }
    hills(x, W, wy, small ? 90 : 150, 3, "#55295f"); hills(x, W, wy, small ? 62 : 104, 8, "#3a1e52"); hills(x, W, wy, small ? 34 : 54, 15, "#271540");
    /* lamps of the old town on the slopes */
    for (i = 0; i < W / 7; i++) { var tx = R() * W, ty = wy - 4 - R() * R() * (small ? 34 : 62); halo(x, tx, ty, 5 + R() * 6, .7); x.fillStyle = "#ffdf9a"; x.fillRect(tx - 1, ty - 1, 2, 2.4); }
    halo(x, mid, wy - 60 * s, 420 * s, .42);
    palace(x, L, small ? mid : mid - 40, wy, s);
    /* the lake: everything above, upside down and broken by ripples */
    var wh = fy - wy, c = x.canvas, y;
    for (y = 0; y < wh; y += 2) { var src = wy - 2 - y * 1.55; x.globalAlpha = .78 - y / wh * .4; x.drawImage(c, 0, Math.max(0, src) * DPR, W * DPR, 2 * DPR, Math.sin(y * .55) * (1 + y * .03) - 3, wy + y, W + 6, 2.4); }
    x.globalAlpha = 1; x.fillStyle = grad(x, 0, wy, 0, fy, ["rgba(38,16,70,.24)", "rgba(16,10,52,.6)"]); x.fillRect(0, wy, W, wh);
    for (i = 0; i < W / 9; i++) { y = R() * wh; x.fillStyle = "rgba(255,205,150," + (.08 + R() * .2) + ")"; x.fillRect(R() * W, wy + y, 8 + R() * 34 * (y / wh + .3), 1); }
    if (!small) { var lx = mid + Math.min(W * .34, 455), ly = wy + 44; x.save(); x.globalAlpha = .28; x.translate(0, ly * 2 + 4); x.scale(1, -1); lakePalace(x, [], lx, ly, .95); x.restore(); lakePalace(x, L, lx, ly, .95); }
    /* the ghat: stone steps down to the water */
    var n = 4, sh = (H - fy) / n;
    for (i = 0; i < n; i++) { y = fy + i * sh; x.fillStyle = grad(x, 0, y, 0, y + sh, ["#d79a72", "#a9646a", "#7c4464"]); x.fillRect(0, y, W, sh + 1); x.fillStyle = "#f2c391"; x.fillRect(0, y, W, 2.2); x.fillStyle = "rgba(44,16,52,.45)"; x.fillRect(0, y + sh - 7, W, 7); }
    x.strokeStyle = "rgba(60,24,58,.28)"; x.lineWidth = 1; x.beginPath(); for (i = 0; i < W / 22; i++) { var r0 = i % n, jx = R() * W; x.moveTo(jx, fy + r0 * sh + 3); x.lineTo(jx - 2, fy + (r0 + 1) * sh - 7); } x.stroke();
    x.fillStyle = grad(x, 0, 0, W, 0, ["rgba(24,8,44,.62)", "rgba(24,8,44,0)", "rgba(24,8,44,0)", "rgba(24,8,44,.62)"]); x.fillRect(0, fy, W, H - fy);
    /* a rangoli on the steps (the pause button sits there on a phone) */
    var rx = mid, ry = H - 34, rs = small ? .72 : 1; if (!small) { x.save(); x.translate(rx, ry); x.scale(rs, rs * .3);
    [[92, "#fff3d6"], [84, "#d3276a"], [66, "#ffc42e"], [48, "#149085"], [30, "#fff3d6"], [20, "#ec6a1c"]].forEach(function (k, j) { x.fillStyle = k[1]; x.beginPath(); for (i = 0; i < 16; i++) { var a = i * .3927; x.moveTo(0, 0); x.arc(Math.cos(a) * k[0] * .82, Math.sin(a) * k[0] * .82, k[0] * .17, 0, 7); } x.fill(); x.beginPath(); x.arc(0, 0, k[0] * .84, 0, 7); x.fill(); }); x.restore(); }
    if (!small) { palm(x, W * .03, fy + 30, 300, 26); palm(x, W * .965, fy + 24, 330, -30); palm(x, W * .925, fy + 20, 220, 22); }
    /* a pavilion at each end of the steps */
    (small ? [] : [[Math.max(70, mid - 640), 118], [Math.min(W - 70, mid + 640), 118]]).forEach(function (p) { chhatri(x, p[0], fy + 62, p[1], ["#f6c795", "#c97f62", "#7d4260"], "rgba(255,176,90,.28)"); });
    var tw = [0, 1, 2].map(function (k) { return canvas(box, "ny-tw t" + k, W, H); });
    L.forEach(function (l, k) { bulb(tw[k % 3], l[0], l[1], l[2] * (small ? .8 : 1), l[3]); });
    for (i = 0; i < (small ? 9 : 26); i++) { var dx = (i + .3 + R() * .5) * W / (small ? 9 : 26); diya(x, tw, dx, fy + (i % 2 ? sh : 0) - 1, small ? .8 : 1, i); }
    for (i = 0; i < (small ? 6 : 16); i++) { diya(x, tw, R() * W, wy + 46 + R() * (wh - 60), .55 + R() * .35, i); }
    for (i = 0; i < (small ? 0 : 9); i++) { var da = i * .698; diya(x, tw, rx + Math.cos(da) * 104 * rs, ry + Math.sin(da) * 30 * rs, .8, i); }
    return { wy: wy, fy: fy, small: small, mid: mid };
  }

  /* ---------- the people on the steps ---------- */
  function person(o) {
    var C = o.coat, sk = o.skin || "#b97a52", d = "#1a1420", a = o.pose || "down", h = "", back = "";
    var arms = { cup: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q17 -44 9 -43", wave: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q21 -60 21 -73", both: "M-11 -54 Q-21 -60 -20 -74 M11 -54 Q21 -60 20 -74", drum: "M-11 -54 Q-20 -46 -16 -36 M11 -54 Q20 -46 16 -36", down: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q16 -42 12 -30" }[a];
    if (o.hat === "pagri") { h = '<path d="M-11 -75 C-15 -90 -4 -95 3 -93 C12 -93 14 -82 11 -75 Q0 -81 -11 -75z" fill="' + o.hc + '"/><path d="M-11 -79 Q0 -90 12 -82 M-9 -85 Q2 -95 11 -87" stroke="#fff" stroke-width="1.4" fill="none" opacity=".55"/><circle cx="2" cy="-87" r="2" fill="#ffd877"/>'; }
    if (o.hat === "party") { h = '<path d="M-10 -72 C-12 -90 12 -90 10 -72 C8 -80 2 -82 -3 -81 C-7 -80 -9 -77 -10 -72z" fill="#1c1214"/><path d="M-7 -81 L1 -101 L8 -81 Q0 -78 -7 -81z" fill="' + o.hc + '"/><path d="M-4 -88 L5 -90 M-6 -83 L7 -85" stroke="#ffd877" stroke-width="2"/><circle cx="1" cy="-101" r="2.6" fill="#fff3c4"/>'; }
    if (o.hat === "hair") { h = '<path d="M-10 -72 C-12 -90 12 -90 10 -72 C8 -80 2 -82 -3 -81 C-7 -80 -9 -77 -10 -72z" fill="' + (o.hc || "#1c1214") + '"/>'; }
    if (o.long) { back = '<path d="M-11 -56 C-13 -88 13 -88 11 -56z" fill="' + (o.hc && o.hat === "hair" ? o.hc : "#1c1214") + '"/>'; }
    if (o.hat === "veil") { back = '<path d="M-13 -58 C-16 -92 16 -92 13 -58z" fill="' + o.hc + '"/>'; h = '<path d="M-10 -70 C-12 -89 12 -89 10 -70 C8 -80 3 -83 0 -83 C-3 -83 -8 -80 -10 -70z" fill="' + o.hc + '"/>'; }
    var body = o.skirt ? '<path d="M-7 -63 H7 C12 -58 11 -48 9 -42 L21 -6 Q0 2 -21 -6 L-9 -42 C-11 -48 -12 -58 -7 -63z" fill="' + C + '"/><path d="M-19.500 -11 Q0 -3 19.500 -11 L21 -6 Q0 2 -21 -6z" fill="' + o.trim + '"/><path d="M-5 -40 L-10 -8 M0 -40 V-6 M5 -40 L10 -8" stroke="#0b0d22" stroke-width="1" opacity=".22"/>'
      : '<path d="M-9 -20 h7 v18 h-8z M2 -20 h7 l1 18 h-8z" fill="' + (o.leg || "#f2e4cc") + '"/><path d="M-11 -4 h9.500 v4 h-10z M1.500 -4 h9.500 l.500 4 h-10z" fill="' + d + '"/><path d="M-14 -17 C-15 -38 -14 -58 -7 -63 H7 C14 -58 15 -38 14 -17 Q0 -12 -14 -17z" fill="' + C + '"/><path d="M-14 -20 Q0 -15 14 -20 L14 -17 Q0 -12 -14 -17z" fill="' + o.trim + '"/><path d="M0 -60 V-36" stroke="' + o.trim + '" stroke-width="1.600"/>';
    return '<g transform="translate(' + o.x + " " + o.y + ") scale(" + (o.flip ? -o.s : o.s) + " " + o.s + ')"><ellipse rx="19" ry="3" fill="#2a0e3a" opacity=".4"/><g class="ny-p" style="animation-delay:' + -(o.x % 7) * .37 + 's">' + back + body +
      (o.shawl ? '<path d="M-12 -58 L12 -36 L8 -27 L-14 -47z" fill="' + o.shawl + '"/>' : "") +
      '<path d="' + arms + '" stroke="' + C + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<circle cy="-72" r="9.600" fill="' + sk + '"/><path d="M4 -80.500 A9.600 9.600 0 0 1 4 -63.500 A13 13 0 0 0 4 -80.500z" fill="#4a2010" opacity=".22"/>' +
      '<circle cx="-3.300" cy="-73" r="1.100" fill="' + d + '"/><circle cx="3.300" cy="-73" r="1.100" fill="' + d + '"/><path d="M-3.200 -69 Q0 -65 3.200 -69" stroke="#5a1717" stroke-width="1.200" fill="none" stroke-linecap="round"/>' + h +
      (a === "cup" ? '<path d="M6 -48 h6 l-1 8 h-4z" fill="#e7c38f"/><path d="M6.300 -46 h5.400 l-.700 5.500 h-4z" fill="#a4602f"/>' : "") +
      (a === "wave" || a === "both" ? '<circle cx="21" cy="-76" r="3.300" fill="' + sk + '"/>' : "") + (a === "both" ? '<circle cx="-21" cy="-76" r="3.300" fill="' + sk + '"/>' : "") +
      (o.spark ? '<path d="M21 -77 L27 -92" stroke="#cfd3da" stroke-width="1.300"/><g class="ny-spk"><circle cx="27" cy="-93" r="17" fill="url(#nLamp)"/><path d="M27 -106 V-80 M14 -93 H40 M18 -102 L36 -84 M36 -102 L18 -84" stroke="#fff0b8" stroke-width="1.500" stroke-linecap="round"/><circle cx="27" cy="-93" r="2.600" fill="#fff"/></g>' : "") +
      (a === "drum" ? '<path d="M-17 -41 H17 C20 -36 20 -28 17 -23 H-17 C-20 -28 -20 -36 -17 -41z" fill="#9c3d1d"/><path d="M-17 -41 C-20 -36 -20 -28 -17 -23 M17 -41 C20 -36 20 -28 17 -23" stroke="#fff3df" stroke-width="4" fill="none"/><path d="M-14 -40 L-7 -24 L0 -40 L7 -24 L14 -40" stroke="#ffd877" stroke-width="1.300" fill="none"/><path d="M-16 -36 L-24 -42 M16 -36 L24 -42" stroke="#f3e4cf" stroke-width="2.200" stroke-linecap="round"/>' : "") +
      "</g></g>";
  }
  function svg(w, h, s) { return '<svg viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>"; }
  var FOLK = {
    /* travellers and friends with sparklers */
    friends: [230, 112, svg(230, 112, person({ x: 30, y: 104, s: .9, coat: "#d3276a", trim: "#ffd877", skirt: 1, hat: "hair", long: 1, pose: "wave", spark: 1, skin: "#a9683f" }) + person({ x: 82, y: 105, s: .94, coat: "#1b6f8c", trim: "#ffd877", leg: "#26304d", hat: "hair", hc: "#b9772f", pose: "both", skin: "#efbf9a" }) + person({ x: 130, y: 107, s: .6, coat: "#ec8a1c", trim: "#fff3df", hat: "party", hc: "#149085", pose: "wave", spark: 1, skin: "#c98d62" }) + person({ x: 178, y: 104, s: .9, coat: "#157a63", trim: "#ffd877", skirt: 1, shawl: "#ffc42e", hat: "hair", hc: "#8a4a22", long: 1, pose: "wave", spark: 1, skin: "#f0c3a0" }))],
    /* a dhol player and two dancers */
    dance: [220, 112, svg(220, 112, person({ x: 36, y: 104, s: .94, coat: "#fff3df", trim: "#d3276a", hat: "pagri", hc: "#e2600c", pose: "drum", skin: "#a9683f" }) + person({ x: 102, y: 106, s: .9, coat: "#7a2fa0", trim: "#ffd877", skirt: 1, hat: "veil", hc: "#ffc42e", pose: "both", skin: "#b97a52" }) + person({ x: 166, y: 105, s: .9, coat: "#e04f2f", trim: "#ffd877", skirt: 1, hat: "veil", hc: "#2fa89a", pose: "both", skin: "#a9683f", flip: 1 }))],
    chai: [200, 142, svg(200, 142, '<ellipse cx="104" cy="133" rx="84" ry="6" fill="#2a0e3a" opacity=".4"/><circle cx="99" cy="70" r="66" fill="url(#nLamp)" opacity=".5"/>' +
      person({ x: 96, y: 126, s: .92, coat: "#f2e4cc", trim: "#8a5716", hat: "pagri", hc: "#d3276a", skin: "#a9683f", pose: "cup" }) +
      '<path d="M40 40 V132 M158 40 V132" stroke="#4a2c1c" stroke-width="5"/><path d="M34 88 H164 V126 H34z" fill="#157a63"/><path d="M30 83 H168 V90 H30z" fill="#e0a03a"/><path d="M58 95 H140 V120 H58z" fill="#0b3f38"/><text x="99" y="114" text-anchor="middle" font-family="Playball,cursive" font-size="22" fill="#ffe3a1" translate="no">Chai</text>' +
      '<path d="M46 83 C43 70 50 63 58 63 C66 63 73 70 70 83z" fill="#8f98a5"/><path d="M69 76 q8 -2 9 -10" stroke="#8f98a5" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 64 Q58 50 66 64" stroke="#dfe4ea" stroke-width="2.400" fill="none"/>' +
      [122, 134, 146].map(function (c) { return '<path d="M' + c + ' 73 h8 l-1.200 10 h-5.600z" fill="#e7c38f"/><path d="M' + (c + .5) + ' 76 h7 l-.900 6.500 h-5.200z" fill="#a4602f"/>'; }).join("") +
      '<circle cx="52" cy="128" r="11" fill="none" stroke="#2b1a12" stroke-width="4"/><circle cx="146" cy="128" r="11" fill="none" stroke="#2b1a12" stroke-width="4"/>' +
      '<path d="M38 20 H162 V25 H38z" fill="#ffd877"/>' + [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path d="M' + (38 + i * 17.7) + " 23 h17.700 L" + (28 + (i + 1) * 20.3) + " 46 q-10.150 8 -20.300 0z" + '" fill="' + (i % 2 ? "#fff3df" : "#d3276a") + '"/>'; }).join("") +
      person({ x: 184, y: 136, s: .86, coat: "#34448c", trim: "#e2ab45", leg: "#2b2430", hat: "hair", pose: "cup", flip: 1, skin: "#c98d62" }))]
  };
  document.body.insertAdjacentHTML("beforeend", '<svg class="ny-defs" aria-hidden="true"><defs><radialGradient id="nLamp"><stop offset="0" stop-color="#fff8dc"/><stop offset=".25" stop-color="#ffdc86" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient></defs></svg>');

  /* ---------- the scene above the footer ---------- */
  var foot = $("footer.ft") || $("footer"), sc, art, geo = null;
  /* photo, its description, heading, words, link words, page */
  var INSIDE = [
    ["varanasi", "Boats along the ghats of Varanasi", "First light on the Ganges", "Start the day in a boat at sunrise, as the ghats of Varanasi wake up around you. In the evening, watch the Ganga aarti.", "See Varanasi: Sunrise on the Ganges"],
    ["royal-rajasthan", "Amber Fort above its lake, near Jaipur", "Forts, desert and a lake", "Climb to Amber Fort, watch the sun set over the desert at Jaisalmer, and finish with a boat ride on Lake Pichola in Udaipur.", "See the Rajasthan tour"],
    ["kerala", "A houseboat on the Kerala backwaters", "A night on a houseboat", "Tea hills around Munnar, a quiet beach at Marari, then a night afloat on the backwaters at Alleppey.", "See the Kerala tour"]
  ];
  function lamp(n) { /* a paper lantern waiting to be lit */
    var c = COL[n], id = "nyg" + n;
    return '<svg viewBox="0 0 100 124" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".5" cy=".85" r=".95"><stop offset="0" stop-color="#fffbe0"/><stop offset=".38" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient></defs><circle class="in" cx="50" cy="66" r="70" fill="url(#nLamp)"/>' +
      '<g class="up"><path d="M14 30 C14 4 86 4 86 30 L76 104 Q50 114 24 104z" fill="url(#' + id + ')"/><path d="M36 11 Q28 50 38 109 M64 11 Q72 50 62 109" stroke="' + c[2] + '" stroke-width="1.600" fill="none" opacity=".45"/><path d="M24 104 Q50 114 76 104 L75 110 Q50 120 25 110z" fill="' + c[2] + '"/>' +
      '<path d="M50 42 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1z" fill="#fff6d8"/></g></svg>';
  }
  if (foot) { scene(); }
  function scene() {
    sc = document.createElement("section"); sc.className = "ny-scene"; sc.setAttribute("aria-label", "Happy New Year from Lyamii");
    sc.innerHTML = '<div class="ny-stage"><div class="ny-art" aria-hidden="true"></div>' +
      '<div class="ny-folk" aria-hidden="true">' + Object.keys(FOLK).map(function (k) { return '<div class="ny-f ' + k + '">' + FOLK[k][2] + "</div>"; }).join("") + "</div>" +
      '<div class="ny-msg"><p class="ny-t">Happy New Year ' + YEAR + '</p><p class="ny-s">From all of us at Lyamii, on the lake in Udaipur. Tap a lantern for a journey to begin the year with.</p></div><div class="ny-gifts"></div>' +
      '<div class="ny-card" role="region" aria-live="polite" aria-label="A journey for the new year" hidden></div><button type="button" class="ny-off"></button></div>';
    foot.parentNode.insertBefore(sc, foot);
    art = $(".ny-art", sc);
    var row = $(".ny-gifts", sc), card = $(".ny-card", sc), open = null;
    function shut(back) { if (!open) { return; } open.setAttribute("aria-expanded", "false"); card.hidden = true; sc.classList.remove("ny-open"); if (back) { open.focus(); } open = null; }
    INSIDE.forEach(function (I, n) {
      var b = add(row, "button", "ny-gift", lamp(n)); b.type = "button"; b.setAttribute("aria-label", "Lantern " + (n + 1) + ": " + I[2]); b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        if (open === b) { shut(); return; }
        shut(); open = b; b.setAttribute("aria-expanded", "true"); sc.classList.add("ny-open");
        card.innerHTML = '<img src="' + base + "images/tours/card/" + I[0] + '.webp" alt="' + I[1] + '" width="400" height="300"><div><h3>' + I[2] + "</h3><p>" + I[3] + '</p><a href="' + base + I[0] + '">' + I[4] + '</a></div><button type="button" class="ny-x" aria-label="Close">\u2715</button>';
        card.hidden = false; $(".ny-x", card).onclick = function () { shut(true); };
        if (moving() && low_ && low_.W) { var r = b.getBoundingClientRect(), o = low_.cv.getBoundingClientRect(); boom(low_, r.left - o.left + r.width / 2, r.top - o.top - 20, .7); confetti(low_, r.left - o.left + r.width / 2, r.top - o.top); }
      });
    });
    sc.addEventListener("keydown", function (e) { if (e.key === "Escape") { shut(true); } });
    var off = $(".ny-off", sc);
    function label() { off.textContent = paused ? "Play the fireworks" : "Pause the fireworks"; }
    if (calm.matches) { off.hidden = true; }
    off.addEventListener("click", function () { paused = !paused; try { localStorage.setItem(KEY, paused ? "1" : ""); } catch (e) {} de.classList.toggle("ny-still", paused); label(); run(); });
    label();
    /* paint shortly before it is needed, and rest while it is off screen */
    if (!window.IntersectionObserver) { compose(); return; }
    var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); window.requestIdleCallback ? requestIdleCallback(compose, { timeout: 1200 }) : compose(); } }, { rootMargin: "1400px 0px" });
    near.observe(sc);
    new IntersectionObserver(function (es) { sc.classList.toggle("ny-idle", !es[0].isIntersecting); }).observe(sc);
  }
  var drawn = 0;
  function compose() {
    var st = $(".ny-stage", sc), W = st.clientWidth, H = st.clientHeight;
    if (drawn === W) { return; } drawn = W;
    var p = geo = paint(art, W, H), m = p.mid, sm = p.small;
    var at = sm ? { friends: [m - 96, H - 78, .84], dance: null, chai: null } : { friends: [m - 500, H - 50, 1.16], dance: [m + 160, H - 56, 1.14], chai: [m + 410, H - 82, .98] };
    Object.keys(FOLK).forEach(function (k) { var e = $(".ny-f." + k, sc), a = at[k], F = FOLK[k]; e.hidden = !a; if (a) { e.style.cssText = "left:" + a[0] + "px;width:" + F[0] * a[2] + "px;height:" + F[1] * a[2] + "px;top:" + (a[1] - F[1] * a[2] + 6) + "px"; } });
    var w = sm ? 58 : 66, gap = sm ? 84 : 92;
    sc.querySelectorAll(".ny-gift").forEach(function (b, n) { b.style.cssText = "left:" + (m + (n - 1) * gap - w / 2) + "px;width:" + w + "px;top:" + (sm ? p.fy - 96 : H - 146) + "px;--d:" + -n * 1.3 + "s"; });
    size(); run();
  }
  trims();

  /* ---------- moving light: one canvas inside the hero, one inside the scene, nothing in between ---------- */
  function sprite(rgb) { var c = document.createElement("canvas"), q = c.getContext("2d"), g; c.width = c.height = 64; g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.16, "rgba(" + rgb + ",.9)"); g.addColorStop(.45, "rgba(" + rgb + ",.22)"); g.addColorStop(1, "rgba(" + rgb + ",0)"); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return c; }
  var FIRE = ["255,206,110", "255,112,160", "104,226,210", "255,148,84", "190,150,255", "255,240,206"], GOLD = sprite("255,206,110"), SPR = FIRE.map(sprite), PAPER = ["#ffc42e", "#d3276a", "#149085", "#ec6a1c", "#fff3d6", "#7a4fc0"];
  function isLight(n) {
    for (; n && n !== document; n = n.parentElement) {
      var s = getComputedStyle(n), m = s.backgroundColor.match(/[\d.]+/g);
      if (s.backgroundImage !== "none" && /url|gradient/.test(s.backgroundImage) && n.offsetHeight > 200) { return n === document.body && de.dataset.theme !== "dark"; }
      if (m && (m[3] === undefined || +m[3] > .6)) { return +m[0] * .3 + +m[1] * .59 + +m[2] * .11 > 150; }
    }
    return de.dataset.theme !== "dark";
  }
  var fields = [], raf = 0, last = 0, ready = false, sky = deco(document.body, "div", "ny-sky");
  function field(box, height, before) {
    var cv = document.createElement("canvas"); cv.className = "ny-air"; cv.setAttribute("aria-hidden", "true"); box.insertBefore(cv, before || null);
    var f = { cv: cv, cx: cv.getContext("2d"), box: box, height: height, dust: [], bursts: [], bits: [], lamps: [], next: 900, on: !window.IntersectionObserver, pale: false, checked: 0 };
    if (window.IntersectionObserver) { new IntersectionObserver(function (es) { f.on = es[es.length - 1].isIntersecting; run(); }).observe(cv); }
    fields.push(f); return f;
  }
  var top_ = hero && field(sky, function () { var h = heroEnd(); sky.style.height = h + "px"; return h; });
  var low_ = sc && field($(".ny-stage", sc), function () { return $(".ny-stage", sc).clientHeight; }, $(".ny-folk", sc));
  function size() {
    fields.forEach(function (f) {
      var W = f.box.clientWidth, H = f.height(); if (f.W === W && f.H === H || !W || !H) { return; }
      var d = innerWidth < 760 ? Math.min(1.5, DPR) : Math.min(1.25, DPR), want = Math.min(innerWidth < 760 ? 26 : 60, Math.round(W * H / 21000));
      f.W = W; f.H = H; f.d = d; f.cv.width = W * d; f.cv.height = H * d; f.cv.style.width = W + "px"; f.cv.style.height = H + "px";
      f.dust = []; while (f.dust.length < want) { f.dust.push({ x: Math.random() * W, y: Math.random() * H, r: 1.6 + Math.random() * 3.4, v: 7 + Math.random() * 15, p: Math.random() * 6.3 }); }
      if (f === low_) { f.lamps = []; var n = W < 760 ? 7 : 15; while (f.lamps.length < n) { f.lamps.push({ x: Math.random() * W, y: Math.random() * 470, z: .3 + Math.pow(Math.random(), 1.6) * .7, p: Math.random() * 6.3 }); } f.lamps.sort(function (a, b) { return a.z - b.z; }); }
    });
  }
  /* one firework: a shell of sparks that opens, hangs and falls */
  function boom(f, x, y, s, still) {
    var k = Math.random() * 3 | 0, n = (f.W < 760 ? 38 : 62) * (k === 2 ? .7 : 1) | 0, c = k === 1 ? 0 : Math.random() * 6 | 0, P = [], i, v = (f.W < 760 ? 120 : 185) * s;
    for (i = 0; i < n; i++) { var a = i / n * 6.283 + Math.random() * .1, q = k === 2 ? 1 : Math.sqrt(Math.random() * .9 + .1); P.push({ x: x, y: y, vx: Math.cos(a) * v * q, vy: Math.sin(a) * v * q, c: k === 0 && q < .55 ? 1 : 0 }); }
    var b = { P: P, x: x, y: y, c: c, c2: (c + 2) % 6, t: 0, life: k === 1 ? 2.7 : 1.9, g: k === 1 ? 46 : 30, drag: k === 1 ? 1.35 : 1.75, r: v * .5 };
    if (still) { for (i = 0; i < 22; i++) { step(b, .033); } } else { f.bursts.push(b); }
    return b;
  }
  function step(b, d) { var e = Math.exp(-b.drag * d); b.t += d; b.P.forEach(function (p) { p.vx *= e; p.vy = p.vy * e + b.g * d; p.x += p.vx * d; p.y += p.vy * d; }); }
  function rocket(f) {
    var W = f.W, sm = W < 760, x, y;
    /* in the hero they stay above and beside the words; in the scene, over the palace and the lake */
    if (f === top_) { x = sm ? W * (.5 + Math.random() * .44) : W * (Math.random() < .2 ? .03 + Math.random() * .06 : .52 + Math.random() * .44); y = sm ? 120 + Math.random() * 90 : 130 + Math.random() * Math.min(230, f.H * .3); }
    else { x = W * (.08 + Math.random() * .84); y = (sm ? 150 : 90) + Math.random() * 170; if (!sm && y < 250 && Math.abs(x - W / 2) < 470) { x = W / 2 + (x < W / 2 ? -1 : 1) * (480 + Math.random() * Math.max(40, W / 2 - 560)); } }
    var from = f === top_ ? Math.min(f.H, y + 330) : geo ? geo.wy - 30 : 460;
    f.bursts.push({ up: 1, t: 0, life: .95, x: x + (Math.random() - .5) * 50, y: from, tx: x, ty: y, s: f === top_ ? .72 + Math.random() * .3 : .9 + Math.random() * .45 });
  }
  function paintBurst(f, b, mirror) {
    var cx = f.cx, a = Math.max(0, 1 - b.t / b.life), k; a = a * a * (3 - 2 * a) * 1; if (mirror) { a *= .34; }
    function Y(y) { return mirror ? mirror * 2 - y : y; }
    if (b.t < .5) { var r = b.r * 1.6; cx.globalAlpha = (1 - b.t / .5) * .24 * (mirror ? .4 : 1); cx.drawImage(SPR[b.c], b.x - r, Y(b.y) - r, r * 2, r * 2); }
    for (k = 0; k < 2; k++) {
      cx.globalAlpha = a; cx.strokeStyle = "rgb(" + (f.pale ? ["190,120,10", "206,34,104", "14,132,120", "214,86,20", "112,70,190", "190,120,10"] : FIRE)[k ? b.c2 : b.c] + ")"; cx.lineWidth = b.life > 2 ? 1.5 : 2; cx.beginPath();
      b.P.forEach(function (p) { if (p.c !== k) { return; } var L = b.life > 2 ? .26 : .17; if (mirror && Y(p.y) < mirror) { return; } cx.moveTo(p.x, Y(p.y)); cx.lineTo(p.x - p.vx * L, Y(p.y - p.vy * L)); }); cx.stroke();
    }
    if (!mirror && !f.pale) { cx.globalAlpha = a; b.P.forEach(function (p, i) { if (i % 2) { var q = 3.4 + Math.sin(b.t * 22 + i) * 1.4; cx.drawImage(SPR[p.c ? b.c2 : b.c], p.x - q, p.y - q, q * 2, q * 2); } }); }
  }
  function lampAt(cx, l, t, W) {
    /* they fade away before they reach the greeting */
    var near = W < 760 ? 1 : Math.max(0, Math.min(1, (W * .3 + 60 - Math.abs(l.x - W / 2)) / 80)), fade = 1 - near * Math.max(0, Math.min(1, (290 - l.y) / 50)); if (fade <= 0) { return; }
    var w = 30 * l.z, h = 38 * l.z, x = l.x + Math.sin(t / 2600 + l.p) * 10, y = l.y; cx.globalAlpha = (.55 + l.z * .45) * fade;
    cx.drawImage(HALO, x - w * 2, y - h * 1.3, w * 4, w * 4);
    var g = cx.createLinearGradient(0, y - h / 2, 0, y + h / 2); g.addColorStop(0, "#d9571f"); g.addColorStop(.6, "#ffac4a"); g.addColorStop(1, "#fff0b4"); cx.fillStyle = g;
    cx.beginPath(); cx.moveTo(x - w * .36, y + h * .5); cx.lineTo(x - w * .5, y - h * .2); cx.quadraticCurveTo(x - w * .46, y - h * .5, x, y - h * .5); cx.quadraticCurveTo(x + w * .46, y - h * .5, x + w * .5, y - h * .2); cx.lineTo(x + w * .36, y + h * .5); cx.closePath(); cx.fill();
  }
  function confetti(f, x, y) { for (var i = 0; i < 46; i++) { f.bits.push({ x: x, y: y, vx: (Math.random() - .5) * 420, vy: -140 - Math.random() * 320, a: Math.random() * 6, l: 1.2 + Math.random() * .9, c: PAPER[i % 6], g: 420 }); } }
  /* held still for visitors who prefer no motion, or who pressed pause: one quiet picture */
  function rest(f) {
    var cx = f.cx; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, f.cv.width, f.cv.height); f.bursts = []; f.bits = [];
    if (f !== low_ || !f.W || !geo) { return; }
    cx.setTransform(f.d, 0, 0, f.d, 0, 0); cx.globalCompositeOperation = "lighter";
    [[.14, 190, .9], [.86, 170, 1], [.27, 300, .6], [.74, 310, .6]].forEach(function (p) { var b = boom(f, f.W * p[0], p[1], p[2], true); b.t = .5; paintBurst(f, b); paintBurst(f, b, geo.wy); });
    cx.globalCompositeOperation = "source-over"; f.lamps.forEach(function (l) { lampAt(cx, l, 0, f.W); }); cx.globalAlpha = 1;
  }
  function draw(t) {
    raf = 0; var go = moving() && !document.hidden, d = Math.min(.05, (t - last) / 1000 || 0);
    if (!go) { if (!document.hidden) { fields.forEach(rest); } return; }
    if (t - last < 30) { raf = requestAnimationFrame(draw); return; } /* about 30 frames a second is plenty and keeps scrolling smooth */
    last = t; var any = false;
    fields.forEach(function (f) {
      var cx = f.cx, W = f.W, H = f.H; if (!f.on || !W) { return; } any = true;
      if (f === top_ && t - f.checked > 900) { f.checked = t; var py = Math.min(innerHeight - 10, Math.max(90, 220 - scrollY)); f.pale = scrollY < H && isLight(document.elementFromPoint(W * .03, py)); }
      cx.setTransform(f.d, 0, 0, f.d, 0, 0); cx.clearRect(0, 0, W, H);
      f.next -= d * 1000; if (f.next < 0 && (f !== low_ || geo)) { rocket(f); f.next = f === top_ ? 2100 + Math.random() * 1900 : 800 + Math.random() * 1200; }
      f.lamps.forEach(function (l) { l.y -= (5 + l.z * 9) * d; if (l.y < -40) { l.y = 440 + Math.random() * 30; l.x = Math.random() * W; } lampAt(cx, l, t, W); });
      if (!f.pale) { cx.globalCompositeOperation = "lighter"; }
      f.dust.forEach(function (k) { k.p += d * 1.5; k.y += k.v * d * (f === low_ ? -.6 : 1); k.x += Math.sin(k.p * .7) * 9 * d; if (k.y > H + 8) { k.y = -8; k.x = Math.random() * W; } if (k.y < -8) { k.y = H; } cx.globalAlpha = (.3 + .6 * Math.pow(Math.abs(Math.sin(k.p)), 3)) * Math.min(1, Math.max(0, (H - k.y) / 60)); var r = k.r * 1.5; cx.drawImage(GOLD, k.x - r, k.y - r, r * 2, r * 2); });
      f.bursts = f.bursts.filter(function (b) {
        if (b.up) {
          b.t += d; var q = Math.min(1, b.t / b.life), e = 1 - (1 - q) * (1 - q), x = b.x + (b.tx - b.x) * e, y = b.y + (b.ty - b.y) * e, l = (b.y - b.ty) * .13 * (1 - q) + 5;
          cx.globalAlpha = .8 * (1 - q * .5); cx.strokeStyle = f.pale ? "#c98a1c" : "#ffdf9a"; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - (b.tx - b.x) * .03, y + l); cx.stroke();
          if (q >= 1) { setTimeout(function () { boom(f, b.tx, b.ty, b.s); }, 0); return false; } return true;
        }
        step(b, d); if (b.t > b.life) { return false; } paintBurst(f, b); if (f === low_ && geo) { paintBurst(f, b, geo.wy); } return true;
      });
      cx.globalCompositeOperation = "source-over";
      f.bits = f.bits.filter(function (s) { s.l -= d; s.vy += s.g * d; s.vx *= .985; s.x += s.vx * d; s.y += Math.min(s.vy, 130) * d; s.a += d * 7; if (s.l <= 0) { return false; } cx.globalAlpha = Math.min(1, s.l * 1.5); cx.fillStyle = s.c; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a); cx.scale(1, Math.cos(s.a * 1.7)); cx.fillRect(-4, -2.5, 8, 5); cx.restore(); return true; });
      cx.globalAlpha = 1;
    });
    if (any) { raf = requestAnimationFrame(draw); }
  }
  function run() { if (ready && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  var rz, rw = innerWidth;
  addEventListener("resize", function () {
    if (innerWidth === rw) { return; } rw = innerWidth; /* phones resize when the address bar hides: nothing to redraw */
    clearTimeout(rz); rz = setTimeout(function () { trims(); if (drawn) { compose(); } size(); run(); }, 180);
  });
  if (window.ResizeObserver && hero) { var ro = new ResizeObserver(function () { clearTimeout(ro.t); ro.t = setTimeout(function () { size(); run(); }, 150); }); ro.observe(hero); }
  document.addEventListener("visibilitychange", run);
  if (calm.addEventListener) { calm.addEventListener("change", run); }
  size(); setTimeout(function () { ready = true; run(); }, 700);

  /* ---------- a little plane crosses the hero once in a while, towing the greeting ---------- */
  var PLANE = '<svg viewBox="0 0 560 70"><defs><linearGradient id="nyb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3dcae"/></linearGradient><linearGradient id="nyp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6d9e"/><stop offset="1" stop-color="#a5164f"/></linearGradient></defs>' +
    '<g class="ny-flag"><path d="M4 18 C90 6 170 30 250 18 S360 14 392 20 V54 C330 44 300 54 250 53 S90 42 4 54 L18 36z" fill="url(#nyb)"/><path d="M12 21 C90 10 170 34 250 22 S360 18 390 23 M12 50 C90 39 170 51 250 49.500 S340 42 390 50" stroke="#d3276a" stroke-width="2" fill="none"/>' +
    '<text font-family="Playball,cursive" font-size="27" fill="#a5164f" translate="no"><textPath href="#nyt" startOffset="50%" text-anchor="middle">Happy New Year ' + YEAR + '</textPath></text></g><path id="nyt" d="M20 44 C90 33 170 51 250 44 S350 38 388 44" fill="none"/>' +
    '<path d="M392 20 L446 36 M392 54 L446 38" stroke="#ffe9b8" stroke-width="1.300"/>' +
    '<path d="M446 30 L438 12 H450 L462 30z" fill="#149085"/><path d="M444 32 C470 24 500 24 528 30 C540 33 540 44 528 47 C500 52 466 46 444 38z" fill="url(#nyp)"/><path d="M490 27 q8 -9 18 0z" fill="#bfe9f2"/><path d="M478 14 H522 q5 3 0 6 H478 q-5 -3 0 -6z M474 44 H518 q5 3 0 6 H474 q-5 -3 0 -6z" fill="#ffc42e"/><path d="M484 20 V44 M514 20 V44" stroke="#fff3d6" stroke-width="2"/><circle cx="500" cy="58" r="5" fill="#2b1a2e"/><path d="M498 50 L500 58 L506 50" stroke="#2b1a2e" stroke-width="2" fill="none"/><circle cx="539" cy="38" r="3.400" fill="#ffd877"/><ellipse class="ny-prop" cx="543" cy="38" rx="2.200" ry="18" fill="#fff" opacity=".7"/></svg>';
  function fly() {
    if (!top_ || !top_.H || !moving() || document.hidden || scrollY > heroEnd() * .5 || $("dialog[open], .links.open") || !document.body.animate) { return; }
    var W = top_.W, e = deco(sky, "div", "ny-fly", PLANE), w = e.offsetWidth, h1 = $("main h1") || $("h1"), y = Math.max(70, Math.min(W < 760 ? 100 : 112, h1 ? h1.getBoundingClientRect().top + scrollY - 64 : 112)), k = [], i, p;
    for (i = 0; i <= 30; i++) { p = i / 30; k.push({ transform: "translate(" + (-w * 1.02 + p * (W + w * 1.08)).toFixed(0) + "px," + (y + Math.sin(p * 7.5) * 7).toFixed(1) + "px) rotate(" + (Math.cos(p * 7.5) * 1.6).toFixed(1) + "deg)" }); }
    var a = e.animate(k, { duration: Math.max(9000, Math.min(15000, W * 9.5)), easing: "linear" });
    var chk = setInterval(function () { if (!moving()) { a.cancel(); } }, 300);
    a.onfinish = a.oncancel = function () { clearInterval(chk); e.remove(); };
  }
  setTimeout(fly, 2200); setInterval(fly, 60000);
});
