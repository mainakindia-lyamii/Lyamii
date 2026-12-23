/* Lyamii Christmas layer: snowfall, a pine garland, paper star lanterns, Santa's sleigh,
   and a toy train that brings three gifts across a viaduct above the footer.
   It adds decorations on top of the pages and changes none of their content.

   The season switches itself on and off. Edit the two dates below (month, day) to change it.
   Preview at any time of year by adding ?xmas=on to an address, or hide it with ?xmas=off.
   To remove it completely, delete this file and css/christmas.css. */
(function () {
  "use strict";
  var START = [12, 1], END = [1, 6];

  var asked = (location.search.match(/[?&]xmas=(on|off)/) || [])[1];
  var now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate();
  var from = START[0] * 100 + START[1], to = END[0] * 100 + END[1];
  var inSeason = from <= to ? md >= from && md <= to : md >= from || md <= to;
  if (asked === "off" || !inSeason && asked !== "on" || window.LYAMII_XMAS) { return; }
  window.LYAMII_XMAS = 1;

  var de = document.documentElement, KEY = "lyamii-xmas-still";
  var base = (document.currentScript && document.currentScript.src || "").replace(/js\/christmas\.js.*$/, "");
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var paused = false;
  try { paused = localStorage.getItem(KEY) === "1"; } catch (e) {}
  de.classList.add("xmas");
  de.classList.toggle("xm-still", paused);
  function moving() { return !paused && !calm.matches; }

  function add(parent, tag, cls, html) {
    var n = document.createElement(tag); n.className = cls;
    if (html) { n.innerHTML = html; }
    parent.appendChild(n); return n;
  }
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
  /* a lit bulb: its halo and its hot centre */
  function bulb(x, px, py, s, rgb) {
    glow(x, px, py, s * 6, rgb, .75);
    x.fillStyle = "rgb(" + rgb + ")"; x.beginPath(); x.ellipse(px, py, s, s * 1.35, 0, 0, 7); x.fill();
    x.fillStyle = "rgba(255,250,232,.95)"; x.beginPath(); x.arc(px, py - s * .1, s * .5, 0, 7); x.fill();
  }
  function ball(x, px, py, r, a, b) {
    var g = x.createRadialGradient(px - r * .35, py - r * .4, r * .1, px, py, r);
    g.addColorStop(0, "#fff"); g.addColorStop(.18, a); g.addColorStop(1, b);
    x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
    x.fillStyle = "#d9a441"; x.fillRect(px - r * .22, py - r * 1.22, r * .44, r * .32);
  }
  var WARM = "255,206,112", RED = "255,92,70", AMBER = "255,166,64";

  /* ---------- pine garland: thousands of needles, berries, baubles and three sets of bulbs ---------- */
  function garland(box, opt) {
    box.textContent = "";
    var w = Math.round(box.clientWidth), h = opt.h, R = dice(opt.seed || 7), x = canvas(box, "", w, h);
    var n = Math.max(2, Math.round(w / opt.swag)), sw = w / n, th = opt.thick, i, k;
    function at(px) { var t = px / sw % 1; return 2 + th * .35 + 4 * t * (1 - t) * opt.drop; }
    var greens = ["#0f2f20", "#174a2f", "#23653d", "#357f4c", "#5b9c5c"];
    for (k = 0; k < 5; k++) {
      x.strokeStyle = greens[k]; x.lineWidth = k < 2 ? 1.5 : 1; x.beginPath();
      for (i = 0; i < w * opt.dense; i++) {
        var px = R() * w, y = at(px), side = R() < .5 ? -1 : 1, len = th * (.42 + R() * .5) * (1 - k * .09), a = (R() - .5) * 1.1 + side * 1.0;
        var oy = (R() - .5) * th * .3;
        x.moveTo(px, y + oy); x.lineTo(px + Math.cos(a) * len, y + oy + Math.sin(a) * len * .8);
      }
      x.stroke();
    }
    x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 1.2; x.beginPath();
    for (i = 0; i < w * .9; i++) { var sx = R() * w, sy = at(sx) - th * (.12 + R() * .4); x.moveTo(sx, sy); x.lineTo(sx + 1 + R() * 3, sy + (R() - .5) * 2); }
    x.stroke();
    for (i = 0; i < n; i++) {
      var bx = (i + .5) * sw, by = at(bx);
      if (opt.balls) { ball(x, bx, by + th * .62, th * .34, i % 2 ? "#ffd98a" : "#ef5a4c", i % 2 ? "#9a6412" : "#6d0f16"); }
      [[.22, 1], [.76, -1]].forEach(function (b) {
        var qx = (i + b[0]) * sw, qy = at(qx);
        [[-3, 1], [3, 2], [0, -3]].forEach(function (d) { var g = x.createRadialGradient(qx + d[0] - 1, qy + d[1] - 1, .3, qx + d[0], qy + d[1], 3.2); g.addColorStop(0, "#ff9a8a"); g.addColorStop(.4, "#d3222c"); g.addColorStop(1, "#7a0d16"); x.fillStyle = g; x.beginPath(); x.arc(qx + d[0], qy + d[1], 3, 0, 7); x.fill(); });
      });
    }
    var L = [0, 1, 2].map(function (j) { return canvas(box, "xm-tw t" + j, w, h); });
    for (i = 0, k = 9; k < w; k += 21 + R() * 9, i++) { bulb(L[i % 3], k, at(k) + (R() - .3) * th * .45, 2, i % 5 === 3 ? RED : i % 5 === 1 ? AMBER : WARM); }
  }

  /* ---------- paper star lantern ---------- */
  function lantern(id, a, b, c) {
    var o = "", i, q = Math.PI / 5;
    function P(r, t) { return (50 + r * Math.sin(t)).toFixed(1) + " " + (50 - r * Math.cos(t)).toFixed(1); }
    for (i = 0; i < 5; i++) {
      var t = i * 2 * q;
      o += '<path d="M50 50 L' + P(48, t) + " L" + P(20, t + q) + 'z" fill="url(#' + id + 'a)"/><path d="M50 50 L' + P(48, t) + " L" + P(20, t - q) + 'z" fill="url(#' + id + 'b)"/>';
      [16, 23, 30].forEach(function (r, m) { [-1, 1].forEach(function (s) { o += '<circle cx="' + P(r, t + s * (.2 - m * .05)).split(" ").join('" cy="') + '" r="' + (1.7 - m * .3) + '" fill="#fffbe6"/>'; }); });
    }
    return '<svg viewBox="0 0 100 124"><defs><radialGradient id="' + id + 'a" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>' +
      '<radialGradient id="' + id + 'b" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="48"><stop offset="0" stop-color="#ffe59a"/><stop offset=".4" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient></defs>' + o +
      '<path d="M50 89 V96 M46 96 h8 M46 96 l-2 22 M49 96 l-1 26 M51 96 l1 26 M54 96 l2 22" stroke="' + a + '" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
  }
  function hang(box, cls, id, warm) {
    return deco(box, "div", "xm-star " + cls, "<i></i>" + (warm ? lantern(id, "#ffc85a", "#e8902a", "#a8531a") : lantern(id, "#ff7a58", "#cf2f34", "#7c1220")));
  }

  var top = $(".top"), gbox, stars = [];
  if (top) {
    stars = [hang(top, "s1", "xl1", 1), hang(top, "s2", "xl2", 0), hang(top, "s3", "xl3", 1)];
    gbox = deco(top, "div", "xm-gar");
  }
  function trims() {
    if (gbox) { garland(gbox, { h: 58, thick: 21, swag: 210, drop: 15, dense: 1.9, balls: innerWidth > 700, seed: 11 }); }
    document.querySelectorAll(".xm-gar2").forEach(function (b, i) { garland(b, { h: 74, thick: 26, swag: 230, drop: 22, dense: 2.2, balls: true, seed: 31 + i }); });
  }
  var hc = $("#comics .hc"); if (hc) { deco(hc.parentNode, "div", "xm-gar2 on-hc"); }
  function low() { de.classList.toggle("xm-low", scrollY > innerHeight * .7); }
  addEventListener("scroll", low, { passive: true }); low();

  /* ---------- Santa hats ---------- */
  function hat(id) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ef4a4a"/><stop offset=".55" stop-color="#c9202c"/><stop offset="1" stop-color="#7d0f1b"/></linearGradient><radialGradient id="' + id + 'f" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".65" stop-color="#f3f1ee"/><stop offset="1" stop-color="#b9c4d2"/></radialGradient></defs>' +
      '<path d="M8 34 C9 14 25 2 41 7 C53 10 58 20 57 30 C53 24 48 22 45 24 C47 27 47 31 47 34z" fill="url(#' + id + ')"/><path d="M37 11 C43 15 46 20 45 24 M29 12 C36 17 40 24 40 32" stroke="#7d0f1b" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>' +
      '<path d="M5 37 C2 32 6 28 10 30 C13 26 18 27 20 29 C24 26 28 27 30 29 C34 26 39 27 41 29 C46 27 52 31 50 36 C52 41 47 44 43 42 C39 45 34 44 32 42 C28 45 23 44 21 42 C17 45 12 44 10 42 C5 43 3 40 5 37z" fill="url(#' + id + 'f)"/>' +
      '<path d="M57 26 c4 -1 7 2 6 5 c2 3 0 7 -4 7 c-3 2 -7 0 -7 -3 c-3 -3 0 -8 5 -9z" fill="url(#' + id + 'f)"/>';
  }
  var logo = $(".top .logo");
  if (logo) { logo.insertAdjacentHTML("beforeend", '<svg class="xm-hat" viewBox="0 0 66 46" aria-hidden="true">' + hat("xh1") + "</svg>"); }
  function mayu() {
    var g = $("#lg .lm-gaze"), bob = $("#lg .lm-bob"); if (!g || !bob) { return false; }
    if ($(".xm-mhat", g)) { return true; }
    var NS = "http://www.w3.org/2000/svg", n = document.createElementNS(NS, "g"), sc = document.createElementNS(NS, "g");
    n.setAttribute("class", "xm-mhat"); n.setAttribute("transform", "translate(48 6) scale(1.18)"); n.innerHTML = hat("xh2");
    g.insertBefore(n, $(".lg-eyes", g));
    sc.innerHTML = '<path d="M60 91 Q80 103 100 91 L101 98 Q80 111 59 98z" fill="#c9202c"/><path d="M66 94.5 l-1 7 M74 97.5 l-.6 7 M82 98 l.4 7 M90 96 l1.2 7" stroke="#fff3df" stroke-width="2.4"/><path d="M90 100 l9 1 l2 17 l-9 1z" fill="#a81824"/><path d="M91.4 107 l8.6 -.8 M92 113 l8.6 -.8" stroke="#fff3df" stroke-width="2.2"/>';
    bob.insertBefore(sc, $(".lm-head", bob));
    return true;
  }
  if (!mayu()) { var tries = 0, iv = setInterval(function () { if (mayu() || ++tries > 40) { clearInterval(iv); } }, 300); }

  /* ---------- snow that settles on things ---------- */
  var capN = 0;
  /* over: how far the snow stands above the edge; under: how far it hangs below it */
  function drift(w, over, under, seed, taper) {
    var R = dice(seed), top = [], bot = [], px = 0, i, h = over + under + 4;
    while (px < w) { top.push([px, over * (.15 + R() * .75)]); px += 26 + R() * 46; } top.push([w, over * .5]);
    px = 0; while (px < w) { bot.push([px, over + under * (.2 + R() * .8)]); px += 13 + R() * 30; } bot.push([w, over + under * .5]);
    if (taper) { top[0][1] = top[top.length - 1][1] = bot[0][1] = bot[bot.length - 1][1] = over + 1; }
    if (taper) { [top, bot].forEach(function (p) { for (i = p.length - 2; i > 0; i--) { if (p[i][0] > w - 34 || p[i][0] < 34) { p.splice(i, 1); } } }); }
    function line(p) { var d = ""; for (i = 1; i < p.length; i++) { var m = (p[i - 1][0] + p[i][0]) / 2; d += " C" + m.toFixed(1) + " " + p[i - 1][1].toFixed(1) + " " + m.toFixed(1) + " " + p[i][1].toFixed(1) + " " + p[i][0].toFixed(1) + " " + p[i][1].toFixed(1); } return d; }
    var id = "xc" + (++capN), d = "M0 " + top[0][1].toFixed(1) + line(top) + " L" + w + " " + bot[bot.length - 1][1].toFixed(1) + line(bot.slice().reverse()) + "z";
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f7fbff"/><stop offset="1" stop-color="#a9c3df"/></linearGradient></defs><path d="' + d + '" fill="url(#' + id + ')"/></svg>';
  }
  function dress() {
    document.querySelectorAll("a.has-cph>.cph").forEach(function (a, i) {
      if (a.dataset.xm || !a.clientWidth) { return; }
      a.dataset.xm = 1; deco(a, "span", "xm-cap in", drift(a.clientWidth, 0, 17, i * 97 + 5));
    });
    document.querySelectorAll(".jh-pass").forEach(function (a, i) {
      var old = $(".xm-cap", a); if (old && +old.dataset.w === a.clientWidth) { return; } if (old) { old.remove(); }
      var s = deco(a, "span", "xm-cap on", drift(a.clientWidth - 22, 21, 9, 42 + i, true)); s.dataset.w = a.clientWidth;
    });
  }
  dress();
  var dt, main = $("main");
  if (main) { new MutationObserver(function () { clearTimeout(dt); dt = setTimeout(dress, 120); }).observe(main, { childList: true, subtree: true }); }

  /* ---------- drawn people and things ---------- */
  var DEFS = '<svg class="xm-defs" aria-hidden="true"><defs>' +
    [["xRed", "#ee4b47", "#b81c28", "#6d0d18"], ["xGreen", "#2f7a55", "#17503a", "#0a2a20"], ["xGold", "#fff0b8", "#e2ab45", "#8a5716"], ["xBlack", "#66707c", "#262c35", "#0c0f14"], ["xFur", "#ffffff", "#f2f3f5", "#aebccd"], ["xDeer", "#b98253", "#83522d", "#4b2b16"], ["xStone", "#ffffff", "#e8f0f8", "#a5bfda"], ["xSack", "#a9794b", "#77502c", "#402813"], ["xCream", "#fffaf0", "#f0e2c6", "#b89a6a"]].map(function (g) {
      return '<linearGradient id="' + g[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset=".45" stop-color="' + g[2] + '"/><stop offset="1" stop-color="' + g[3] + '"/></linearGradient>';
    }).join("") +
    '<radialGradient id="xSkin" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#ffdcc0"/><stop offset=".6" stop-color="#efb48e"/><stop offset="1" stop-color="#c27a58"/></radialGradient>' +
    '<radialGradient id="xLamp"><stop offset="0" stop-color="#fff8dc"/><stop offset=".25" stop-color="#ffdc86" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="xBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9ae" stop-opacity=".6"/><stop offset="1" stop-color="#ffe9ae" stop-opacity="0"/></linearGradient></defs></svg>';
  document.body.insertAdjacentHTML("beforeend", DEFS);

  /* Santa's head and hat, centred on 0,0, about 60 units tall */
  var SANTA = '<path d="M-15 0 C-24 12 -19 32 -7 34 C-4 40 5 40 8 34 C19 32 24 12 15 0z" fill="url(#xFur)"/><path d="M-13 18 q2 8 7 10 M-3 24 q1 6 4 9 M8 20 q0 7 -3 10 M14 14 q1 5 -1 9" stroke="#9fb0c4" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>' +
    '<path d="M-14 -8 C-15 8 -9 14 0 14 S15 8 14 -8z" fill="url(#xSkin)"/><ellipse cx="-9" cy="6" rx="4" ry="3" fill="#e0675c" opacity=".55"/><ellipse cx="9" cy="6" rx="4" ry="3" fill="#e0675c" opacity=".55"/>' +
    '<path d="M-8.4 .4 q2.8 -3.4 5.6 0 M2.8 .4 q2.8 -3.4 5.6 0" stroke="#33201a" stroke-width="1.9" fill="none" stroke-linecap="round"/><path d="M-11 -4.4 q4 -3.6 8 -.8 M11 -4.4 q-4 -3.6 -8 -.8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<path d="M-4.4 14 Q0 20 4.4 14z" fill="#7d1f22"/><path d="M0 9.4 C-4 7 -8 8 -10 10 C-13 12 -15 12 -17 11 C-14 17 -6 18 0 13.4 C6 18 14 17 17 11 C15 12 13 12 10 10 C8 8 4 7 0 9.4z" fill="url(#xFur)"/><circle cx="0" cy="6" r="3.7" fill="#e58a6e"/><circle cx="-1.2" cy="4.8" r="1.1" fill="#fff" opacity=".7"/>' +
    '<path d="M-15 -8 C-14 -28 4 -38 18 -29 C27 -24 29 -15 28 -8 C24 -15 19 -17 15 -15 L15 -8z" fill="url(#xRed)"/><path d="M4 -28 C11 -25 15 -20 15 -14" stroke="#6d0d18" stroke-width="1.5" fill="none" opacity=".6"/>' +
    '<rect x="-19" y="-14" width="38" height="10" rx="5" fill="url(#xFur)"/><circle cx="28" cy="-6" r="5.4" fill="url(#xFur)"/>';

  function gift(n) {
    var c = [["#e8413f", "#a11622", "#ff8a78", "xGold"], ["#2a8059", "#0f4230", "#6fc39a", "xCream"], ["#fbf1dc", "#cdb68c", "#ffffff", "xRed"]][n], r = "url(#" + c[3] + ")", id = "xg" + n + (capN++);
    return '<svg viewBox="0 0 100 112" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c[2] + '"/><stop offset=".3" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<g class="in"><circle cx="50" cy="42" r="62" fill="url(#xLamp)"/></g>' +
      '<path d="M8 50 H72 V110 H8z" fill="url(#' + id + ')"/><path d="M72 50 L92 44 V102 L72 110z" fill="' + c[1] + '"/><path d="M34 50 h13 V110 h-13z" fill="' + r + '"/><path d="M79 48 l7 -2 V104.500 l-7 2.800z" fill="' + r + '" opacity=".8"/><path d="M8 50 H72 L92 44 V52 L72 59 H8z" fill="#000" opacity=".22"/>' +
      '<g class="lid"><path d="M4 36 H75 V53 H4z" fill="url(#' + id + ')"/><path d="M75 36 L96 30 V46 L75 53z" fill="' + c[1] + '"/><path d="M4 36 L27 28 H96 L75 36z" fill="' + c[2] + '"/><path d="M34 36 h13 v17 h-13z" fill="' + r + '"/><path d="M34 36 L54 28 h12 L47 36z" fill="' + r + '"/>' +
      '<path d="M49 31 C36 8 12 8 17 23 C20 33 38 34 49 31z M49 31 C60 6 86 6 82 21 C79 32 62 34 49 31z" fill="' + r + '"/><path d="M45 29 C36 17 23 15 25 22 C27 28 37 30 45 29z M54 29 C62 16 76 13 74 20 C72 28 62 30 54 29z" fill="#000" opacity=".28"/>' +
      '<path d="M46 32 C40 40 34 42 28 50 L36 49 L38 55 C44 48 49 42 51 34z M53 32 C60 38 64 42 72 47 L64 49 L64 55 C57 49 52 42 50 34z" fill="' + r + '"/><rect x="43" y="25" width="13" height="11" rx="5" fill="' + r + '"/></g></svg>';
  }

  /* reindeer in full gallop, facing right */
  function deer(x, d, nose) {
    return '<g transform="translate(' + x + ' 0)"><g class="xm-deer" style="animation-delay:' + d + 's">' +
      '<path d="M24 66 C14 70 8 74 -2 72 M20 62 C10 64 4 68 -4 64 M58 64 C68 66 74 62 80 68 M54 67 C62 74 70 74 74 80" stroke="#4b2b16" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-2 72 l-4 3 M-4 64 l-4 2 M80 68 l1 5 M74 80 l0 5" stroke="#1b100a" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M14 56 C14 46 26 46 40 48 C50 48 54 42 57 34 C58 28 62 24 67 24 L73 32 C70 44 69 56 62 64 C54 72 32 71 23 70 C16 68 14 62 14 56z" fill="url(#xDeer)"/><path d="M62 40 C66 46 65 56 58 62 C56 54 57 46 62 40z" fill="#e9d6bc" opacity=".85"/><path d="M15 53 q-7 -5 -5 -10 q6 2 8 7z" fill="#f3e4cf"/>' +
      '<path d="M58 30 C58 22 65 18 72 20 C78 22 86 27 88 31 C88 36 82 37 76 36 C70 38 60 38 58 30z" fill="url(#xDeer)"/><path d="M62 22 q-7 -1 -10 -6 q8 -2 13 3z" fill="#6c4123"/><circle cx="72" cy="26" r="1.7" fill="#120a06"/>' +
      (nose ? '<circle cx="88" cy="31" r="14" fill="url(#xNose)"/><circle cx="88" cy="31" r="3.7" fill="#ff3a32"/>' : '<circle cx="87.500" cy="31" r="2.300" fill="#1b100a"/>') +
      '<path d="M66 20 C58 14 54 6 56 -4 M57 5 L49 1 M59.500 11 L51 10 M69 19 C66 10 69 2 76 -4 M68 9 L76 8 M70 4 L68 -4" stroke="#ecd2a4" stroke-width="2.300" fill="none" stroke-linecap="round"/>' +
      '<path d="M57 43 L68 49 M38 48 C41 56 41 64 38 71" stroke="#c9202c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="48" r="2.600" fill="#ffd877"/><circle cx="66" cy="51" r="2.600" fill="#ffd877"/></g></g>';
  }
  var SLEIGH = '<svg viewBox="-6 -10 460 126"><defs><radialGradient id="xNose"><stop offset="0" stop-color="#ff5a48" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a48" stop-opacity="0"/></radialGradient></defs>' +
    '<path d="M124 66 C160 58 200 56 410 50" stroke="#a81824" stroke-width="1.800" fill="none"/>' +
    '<path d="M12 62 C2 36 14 20 30 20 C52 14 66 34 58 64z" fill="url(#xSack)"/><path d="M22 20 q-6 -9 -2 -12 q10 5 20 -1 q4 6 -4 13z" fill="#a9794b"/><path d="M20 20 q9 4 18 0" stroke="#ffd877" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 28 q8 14 4 30 M20 30 q-6 12 -1 26" stroke="#402813" stroke-width="1.600" fill="none" opacity=".6"/>' +
    '<path d="M54 76 C50 52 60 42 75 42 C92 42 98 56 97 76z" fill="url(#xRed)"/><path d="M84 52 C94 62 102 64 111 63" stroke="#b81c28" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M106 57 L109 70" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="63" r="5.600" fill="#20372c"/><g transform="translate(78 28) scale(.84)">' + SANTA + "</g>" +
    '<path d="M0 52 C-2 42 10 40 13 50 C16 62 28 66 50 66 L96 66 C108 66 112 56 112 46 C112 34 128 32 129 45 C130 74 116 92 94 92 L34 92 C12 92 0 76 0 52z" fill="url(#xRed)"/>' +
    '<path d="M5 50 C7 68 26 73 50 73 L96 73 C112 73 119 62 121 46" stroke="url(#xGold)" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M34 84 c0 -9 12 -9 12 -2 c0 5 -7 5 -7 1 M62 82 c-8 -7 -14 1 -8 4 M62 82 c8 -7 14 1 8 4 M90 84 c0 -9 -12 -9 -12 -2 c0 5 7 5 7 1" stroke="#ffd877" stroke-width="1.900" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 92 C34 98 38 102 34 107 M92 92 C94 98 90 102 94 107" stroke="#c98d2e" stroke-width="3.400" fill="none"/><path d="M4 107 H112 C134 107 142 92 130 86 C122 84 120 94 127 95" stroke="url(#xGold)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 105.500 H112" stroke="#fff3c9" stroke-width="1" opacity=".8"/>' +
    deer(146, 0) + deer(248, -.2) + deer(350, -.4, true) + "</svg>";

  /* the toy train: three wagons, then the engine; rails run along y=190 */
  function wheel(cx, r, spokes) {
    var o = "", i; for (i = 0; i < spokes; i++) { var a = i * Math.PI / spokes; o += '<path d="M' + (cx - Math.cos(a) * r * .8).toFixed(1) + " " + (190 - r - Math.sin(a) * r * .8).toFixed(1) + " L" + (cx + Math.cos(a) * r * .8).toFixed(1) + " " + (190 - r + Math.sin(a) * r * .8).toFixed(1) + '" stroke="#c9202c" stroke-width="' + (r > 16 ? 3 : 2.4) + '"/>'; }
    return '<g class="xm-wh"><circle cx="' + cx + '" cy="' + (190 - r) + '" r="' + r + '" fill="#10151b"/><circle cx="' + cx + '" cy="' + (190 - r) + '" r="' + (r - 1.5) + '" fill="none" stroke="#8b97a5" stroke-width="2.400"/>' + o + '<circle cx="' + cx + '" cy="' + (190 - r) + '" r="' + r * .24 + '" fill="#ffd877"/></g>';
  }
  function wagon(x, word) {
    var i, lights = "";
    for (i = 0; i < 7; i++) { var lx = 14 + i * 18, ly = 132 + Math.sin(i / 6 * Math.PI) * 9; lights += '<circle cx="' + lx + '" cy="' + ly + '" r="8" fill="url(#xLamp)"/><circle cx="' + lx + '" cy="' + ly + '" r="2" fill="#fff3c9"/>'; }
    return '<g transform="translate(' + x + ' 0)"><path d="M-12 168 h14 M134 168 h14" stroke="#10151b" stroke-width="5"/><path d="M0 122 H136 L130 164 H6z" fill="url(#xGreen)"/><path d="M4 137 H132 M5.500 151 H130.500" stroke="#0a2a20" stroke-width="1.400"/><path d="M7 128 H129 L124.500 158 H11.500z" fill="none" stroke="#d9a441" stroke-width="1.600"/>' +
      (word ? '<text x="68" y="154" text-anchor="middle" font-family="Playball,cursive" font-size="25" fill="#ffe3a1" translate="no">' + word + "</text>" : '<path d="M68 141 l2.600 5.800 6.300 .6 -4.700 4.200 1.400 6.200 -5.600 -3.300 -5.600 3.300 1.400 -6.200 -4.700 -4.200 6.300 -.6z" fill="#ffe3a1"/>') +
      '<path d="M12 131 Q68 152 124 131" stroke="#0a2a20" stroke-width="1.200" fill="none"/>' + lights +
      '<rect x="2" y="163" width="132" height="7" rx="2" fill="url(#xBlack)"/>' + wheel(30, 13, 3) + wheel(106, 13, 3) +
      '<path d="M-3 125 C-5 117 6 114 14 117 C26 111 40 116 50 115 C64 110 78 117 90 114 C104 111 116 116 124 115 C134 114 141 119 139 125 C132 130 124 124 116 127 C104 132 96 124 84 127 C70 132 62 125 48 127 C34 132 26 125 16 128 C8 131 0 130 -3 125z" fill="url(#xStone)"/></g>';
  }
  var ENGINE = '<g transform="translate(462 0)"><path d="M214 86 L520 50 V170 L214 104z" fill="url(#xBeam)" class="xm-beam"/>' +
    /* cab with Santa at the window */
    '<path d="M6 56 H78 V160 H6z" fill="url(#xRed)"/><path d="M14 66 H70 V108 H14z" fill="#3a1b10"/><path d="M14 66 H70 V108 H14z" fill="url(#xLamp)"/>' +
    '<path d="M22 112 C20 98 28 92 40 92 C54 92 60 100 60 112z" fill="url(#xRed)"/><g transform="translate(40 81) scale(.72)">' + SANTA + '</g>' +
    '<path d="M6 108 H78 V160 H6z" fill="url(#xRed)"/><path d="M11 113 H73 V155 H11z M14 66 H70 V108 H14z" fill="none" stroke="#e2ab45" stroke-width="1.800"/>' +
    '<g class="xm-arm"><path d="M58 106 C68 104 74 96 76 86" stroke="#b81c28" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M70 86 L82 87" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="77" cy="78" r="6.200" fill="#20372c"/><circle cx="71.500" cy="77" r="2.800" fill="#20372c"/></g>' +
    /* wreath on the cab door */
    '<circle cx="42" cy="134" r="12" fill="none" stroke="#174a2f" stroke-width="7.500"/><circle cx="42" cy="134" r="12" fill="none" stroke="#4d9a5c" stroke-width="5" stroke-dasharray="1.500 2.600"/><g fill="#ff5a48"><circle cx="31" cy="129" r="1.900"/><circle cx="51" cy="127" r="1.900"/><circle cx="35" cy="144" r="1.900"/><circle cx="52" cy="141" r="1.900"/></g><path d="M42 146 l-8 -4 v8z M42 146 l8 -4 v8z" fill="#ffd877"/>' +
    /* boiler */
    '<rect x="76" y="82" width="106" height="54" rx="6" fill="url(#xGreen)"/><path d="M80 90 H180" stroke="#8fd0ad" stroke-width="2.600" opacity=".55" stroke-linecap="round"/><path d="M98 82 V136 M130 82 V136 M160 82 V136" stroke="url(#xGold)" stroke-width="3.600"/><rect x="176" y="78" width="28" height="62" rx="5" fill="url(#xBlack)"/><rect x="203" y="86" width="6" height="46" rx="3" fill="url(#xGold)"/>' +
    '<path d="M104 84 C104 60 128 60 128 84z" fill="url(#xGold)"/><path d="M110 76 q2 -8 8 -9" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/><path d="M142 84 V70 h10 V84z" fill="url(#xGold)"/><circle cx="147" cy="67" r="4" fill="url(#xGold)"/>' +
    '<path d="M182 80 L179 50 H201 L198 80z" fill="url(#xBlack)"/><path d="M174 50 C176 38 204 38 206 50z" fill="url(#xBlack)"/><path d="M174 50 H206" stroke="#e2ab45" stroke-width="3.400"/>' +
    '<circle cx="212" cy="92" r="30" fill="url(#xLamp)"/><rect x="204" y="84" width="13" height="16" rx="4" fill="url(#xGold)"/><circle cx="216" cy="92" r="5" fill="#fffbe6"/>' +
    /* frame, cylinder, cowcatcher */
    '<rect x="2" y="136" width="214" height="9" rx="2" fill="url(#xRed)"/><path d="M2 137.500 H216" stroke="#ffd877" stroke-width="1.200"/><rect x="2" y="156" width="196" height="8" fill="url(#xBlack)"/><rect x="168" y="146" width="34" height="19" rx="4" fill="url(#xBlack)"/><path d="M174 146 v19 M196 146 v19" stroke="#e2ab45" stroke-width="2"/><path d="M204 145 H218 L240 186 H204z" fill="url(#xRed)"/><path d="M210 148 V185 M216 148 L222 185 M219 149 L232 185" stroke="#ffd877" stroke-width="1.600"/>' +
    wheel(28, 14, 3) + wheel(84, 23, 5) + wheel(136, 23, 5) + wheel(184, 13, 3) + '<path class="xm-rod" d="M84 176 H136 L176 158" stroke="#c4ced9" stroke-width="4.600" fill="none" stroke-linejoin="round" stroke-linecap="round"/>' +
    /* snow */
    '<path d="M-4 58 C-6 46 8 46 16 44 C34 36 56 38 68 44 C78 46 90 48 88 57 C82 62 78 56 70 59 C58 63 48 57 38 60 C26 63 16 57 8 61 C2 63 -3 62 -4 58z" fill="url(#xStone)"/><path d="M82 84 C82 78 92 78 98 80 L103 82 C100 88 90 86 82 88z M130 83 C134 78 140 80 142 80 V85z M154 84 C156 77 170 78 176 80 L178 82 C170 87 162 84 154 87z" fill="url(#xStone)"/></g>';
  var TRAIN = '<svg viewBox="0 0 700 200" aria-hidden="true">' + wagon(8) + wagon(158, "Lyamii") + wagon(308) + ENGINE + "</svg>";

  /* ---------- painting the hill town ---------- */
  function conifer(x, px, base, h, o) {
    var R = dice(Math.round(px * 13 + h * 7) + 3), tiers = Math.max(5, Math.round(h / (o.tier || 13))), i, j, k, w = h * (o.w || .3);
    x.fillStyle = o.trunk || "#1b130f"; x.fillRect(px - h * .016, base - h * .12, h * .032, h * .14);
    for (i = tiers; i >= 0; i--) {
      var t = i / tiers, y = base - h * .07 - (1 - t) * h * .9, r = w * (.05 + t * .95) * (.86 + R() * .24), n = Math.max(4, Math.round(r * (o.dense || .9)));
      for (k = 0; k < 3; k++) {
        x.strokeStyle = o.c[k]; x.lineWidth = Math.max(.7, h * (.010 - k * .0022)); x.beginPath();
        for (j = 0; j < n; j++) {
          var a = R() * 2 - 1, ex = px + a * r, ey = y + h * .035 + Math.abs(a) * h * .045 + R() * h * .035;
          x.moveTo(px + a * r * .25, y - h * .02 + R() * h * .02 - k * h * .006);
          x.quadraticCurveTo(px + a * r * .7, y - h * .004 - k * h * .006, ex, ey - k * h * .008);
        }
        x.stroke();
      }
      if (o.snow) {
        x.strokeStyle = o.snow; x.lineWidth = Math.max(.9, Math.min(2.6, h * .012)); x.beginPath();
        for (j = 0; j < n * (o.sn || .3); j++) { var b = R() * 2 - 1, qx = px + b * r * .86, qy = y + Math.abs(b) * h * .04 + h * .006; x.moveTo(qx, qy); x.lineTo(qx + (b < 0 ? -1 : 1) * Math.min(9, r * .13), qy + Math.min(3.4, h * .012)); }
        x.stroke();
      }
    }
  }
  function noise(seed) {
    var p = [], R = dice(seed), i; for (i = 0; i < 512; i++) { p[i] = R(); }
    function v(a, b) { return p[a * 57 + b * 131 & 511]; }
    return function (x, y) { var a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (v(a, b) * (1 - f) + v(a + 1, b) * f) * (1 - g) + (v(a, b + 1) * (1 - f) + v(a + 1, b + 1) * f) * g; };
  }
  /* snow peaks lit by the moon: a height map, shaded pixel by pixel at half size */
  function peaks(x, W, H, o) {
    var s = 2, w = Math.ceil(W / s), y0 = Math.floor(o.min / s), h = Math.ceil(o.floor / s) - y0, c = document.createElement("canvas"), q, d, N = noise(o.seed), i, j;
    c.width = w; c.height = h; q = c.getContext("2d"); d = q.createImageData(w, h);
    function rid(a, b, oc) { var f = 1, m = .5, t = 0, k; for (k = 0; k < oc; k++) { t += (1 - Math.abs(2 * N(a * f + k * 9, b * f) - 1)) * m; f *= 2.07; m *= .5; } return t; }
    var off = W / 2;
    for (i = 0; i < w; i++) {
      var X = (i * s - off) / o.scale + 40, top = (o.base - rid(X, .5, 5) * o.amp) / s - y0, prev = 0;
      for (j = Math.max(0, Math.floor(top)); j < h; j++) {
        var Y = j * s / o.scale + 3, wx = X * 1.9 + (N(X * 3.1, Y * 3.1) - .5) * .55, wy = Y * 1.75 + (N(X * 2.7 + 9, Y * 2.7) - .5) * .7, a = rid(wx + wy * .45, wy - wx * .25, 6), b = rid(wx + .012 + (wy + .006) * .45, wy + .006 - (wx + .012) * .25, 6);
        var l = Math.max(0, Math.min(1, .5 + (a - b) * 9)), rock = N(X * 26, Y * 34) * .5 + N(X * 9, Y * 11) * .5; if (l < .5 && rock > .56) { l *= .35; }
        var dep = Math.min(1, (j - top) * s / (o.floor - o.base + o.amp * .7)), e = Math.min(1, j - top + .25), z = (j * w + i) * 4;
        l = l * l * (3 - 2 * l);
        for (var k = 0; k < 3; k++) { d.data[z + k] = (o.dark[k] + (o.lit[k] - o.dark[k]) * l) * (1 - dep) + o.haze[k] * dep; }
        d.data[z + 3] = 255 * e;
      }
    }
    q.putImageData(d, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(c, 0, y0 * s, w * s, h * s);
  }
  function hill(x, W, H, f, fill) { x.fillStyle = fill; x.beginPath(); x.moveTo(0, H); for (var i = 0; i <= W; i += 6) { x.lineTo(i, f(i)); } x.lineTo(W, f(W)); x.lineTo(W, H); x.fill(); }

  function paint(box, W, H) {
    box.textContent = "";
    var x = canvas(box, "", W, H), R = dice(2412), small = W < 760, mid = W / 2, deck = H - (small ? 168 : 150), i, g, tw;
    /* sky, warm where the sun has just gone */
    g = x.createLinearGradient(0, 0, 0, H * .72); g.addColorStop(0, "#050a1c"); g.addColorStop(.4, "#101f47"); g.addColorStop(.72, "#3a4a7e"); g.addColorStop(.9, "#94748f"); g.addColorStop(1, "#d99a80");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (i = 0; i < W / 5; i++) { var sy = R() * R() * H * .5, sr = .4 + R() * R() * 1.3; x.fillStyle = "rgba(255,255,255," + (.25 + R() * .7) * (1 - sy / H * 1.6) + ")"; x.beginPath(); x.arc(R() * W, sy, sr, 0, 7); x.fill(); }
    var mx = small ? W * .85 : mid + Math.min(W * .37, 620), my = small ? 322 : 150, mr = small ? 17 : 30;
    glow(x, mx, my, mr * 8, "214,226,255", .5); x.fillStyle = "#fbf6e6"; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
    x.fillStyle = "rgba(176,182,205,.4)"; [[-.3, -.2, .26], [.25, .15, .2], [-.05, .45, .16], [.35, -.35, .12]].forEach(function (m) { x.beginPath(); x.arc(mx + m[0] * mr, my + m[1] * mr, m[2] * mr, 0, 7); x.fill(); });
    /* two ranges */
    peaks(x, W, H, { seed: 5, base: H * (small ? .66 : .62), amp: H * (small ? .24 : .37), min: H * .2, floor: H * .74, scale: small ? 210 : 330, dark: [72, 88, 138], lit: [236, 226, 234], haze: [160, 134, 160] });
    peaks(x, W, H, { seed: 23, base: H * .72, amp: H * (small ? .2 : .24), min: H * .3, floor: H * .8, scale: small ? 170 : 250, dark: [38, 54, 98], lit: [198, 208, 232], haze: [104, 108, 148] });
    /* forested slopes with the town on them */
    function f1(a) { var u = (a - mid) / 520; return H * .665 - Math.min(1.25, u * u) * H * .1 + Math.sin(a * .011) * 8 + Math.sin(a * .037) * 3; }
    function f2(a) { var u = (a - mid) / 520; return H * .755 - Math.min(1.4, Math.pow(Math.abs(u), 1.6)) * H * .1 + Math.sin(a * .008 + 2) * 9; }
    g = x.createLinearGradient(0, H * .5, 0, H * .85); g.addColorStop(0, "#40568a"); g.addColorStop(1, "#233661"); hill(x, W, H, f1, g);
    for (i = 0; i < W / 4.2; i++) { var cx = R() * W, cd = R(); conifer(x, cx, f1(cx) + 4 + cd * 40, 15 + R() * 13, { c: ["#22335c", "#2b4070", "#354c80"], tier: 5, dense: 1.3, w: .26 }); }
    var lampL = [];
    function house(hx, hy, s) {
      var ww = s * (1 + R() * .6), hh = s * (.75 + R() * .5), c = R();
      x.fillStyle = c < .4 ? "#5a3a3f" : c < .7 ? "#4a4a63" : "#6b5548"; x.fillRect(hx, hy - hh, ww, hh); x.fillStyle = "rgba(10,14,34,.35)"; x.fillRect(hx + ww * .68, hy - hh, ww * .32, hh);
      x.fillStyle = "#dfe8f6"; x.beginPath(); x.moveTo(hx - s * .14, hy - hh + 1); x.lineTo(hx + ww * .22, hy - hh - s * .42); x.lineTo(hx + ww * .78, hy - hh - s * .42); x.lineTo(hx + ww + s * .14, hy - hh + 1); x.fill();
      x.fillStyle = "#9db2d6"; x.fillRect(hx - s * .14, hy - hh, ww + s * .28, Math.max(1, s * .08));
      for (var a = 0; a < 3; a++) { if (R() < .82) { var wx = hx + ww * (.12 + a * .3), wy = hy - hh * .68; glow(x, wx + s * .08, wy + s * .12, s * .75, "255,190,96", .55); x.fillStyle = R() < .25 ? "#ffe9b4" : "#ffc766"; x.fillRect(wx, wy, s * .17, s * .27); } }
      if (R() < .3) { lampL.push([hx + ww * .5, hy - hh - s * .4]); }
    }
    var towns = small ? [[.77, .2, 20], [.12, .16, 11]] : [[mid + 400, 230, 46], [mid - 470, 170, 24]];
    towns.forEach(function (t) {
      var list = []; for (i = 0; i < t[2]; i++) { var c = small ? t[0] * W : t[0], sp = small ? t[1] * W : t[1], hx = c + (R() + R() - 1) * sp, d = R(); list.push([hx, f1(hx) + 8 + d * H * .085, 8 + d * 7]); }
      list.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (l) { house(l[0], l[1], l[2] * (small ? .85 : 1)); if (R() < .4) { conifer(x, l[0] - 5, l[1] + 3, 20 + R() * 12, { c: ["#1b2b50", "#243860", "#2f4771"], tier: 5, dense: 1.3, snow: "rgba(220,232,250,.5)" }); } });
    });
    g = x.createLinearGradient(0, H * .55, 0, H * .9); g.addColorStop(0, "#1f3258"); g.addColorStop(1, "#0f1b38"); hill(x, W, H, f2, g);
    var trees = []; for (i = 0; i < W / 7; i++) { var tx = R() * W; trees.push([tx, f2(tx) + 6 + R() * 46, 30 + R() * 30]); }
    trees.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) { conifer(x, t[0], t[1], t[2], { c: ["#0c1a33", "#142847", "#1e385c"], tier: 7, dense: 1.1, snow: "rgba(200,218,244,.55)", sn: .3 }); });
    glow(x, mid, deck, Math.min(W * .5, 520), "150,150,200", .22);

    /* stone viaduct */
    var pw = small ? 74 : 104, pier = small ? 15 : 20, off = (mid % pw) - pw, foot = H + 4, stone = document.createElement("canvas"), st;
    stone.width = 128; stone.height = 96; st = stone.getContext("2d"); st.fillStyle = "#4a4f6b"; st.fillRect(0, 0, 128, 96);
    for (var ro = 0; ro < 12; ro++) { for (var co = -1; co < 9; co++) { var v = R(); st.fillStyle = "rgb(" + (94 + v * 44 | 0) + "," + (92 + v * 38 | 0) + "," + (112 + v * 34 | 0) + ")"; st.fillRect(co * 16 + (ro % 2) * 8 + .6, ro * 8 + .6, 14.8, 6.8); } }
    x.save(); x.beginPath(); x.rect(0, deck, W, foot - deck);
    for (i = off; i < W + pw; i += pw) { var r = (pw - pier) / 2, c0 = i + pw / 2; x.moveTo(c0 - r, foot); x.lineTo(c0 - r, deck + 24 + r); x.arc(c0, deck + 24 + r, r, Math.PI, 0); x.lineTo(c0 + r, foot); x.closePath(); }
    x.fillStyle = x.createPattern(stone, "repeat"); x.fill("evenodd");
    g = x.createLinearGradient(0, deck, 0, foot); g.addColorStop(0, "rgba(255,214,160,.16)"); g.addColorStop(.3, "rgba(20,24,58,.28)"); g.addColorStop(1, "rgba(8,12,34,.8)"); x.fillStyle = g; x.fill("evenodd"); x.restore();
    x.lineWidth = 6; x.strokeStyle = "rgba(168,166,190,.55)";
    for (i = off; i < W + pw; i += pw) { var r2 = (pw - pier) / 2; x.lineCap = "butt"; x.setLineDash([5, 1.4]); x.beginPath(); x.arc(i + pw / 2, deck + 24 + r2, r2 + 3, Math.PI, 0); x.stroke(); x.setLineDash([]); }
    x.lineCap = "round"; x.fillStyle = "#777892"; x.fillRect(0, deck + 3, W, 7); x.fillStyle = "rgba(8,12,34,.45)"; x.fillRect(0, deck + 10, W, 3);
    x.fillStyle = "#2b2430"; for (i = 0; i < W; i += 11) { x.fillRect(i, deck - 2, 6, 4); } x.fillStyle = "#c3cfe0"; x.fillRect(0, deck - 4, W, 2);
    x.fillStyle = "#eef4fc"; x.beginPath(); x.moveTo(0, deck + 6); for (i = 0; i <= W; i += 12) { x.lineTo(i, deck + 1 + R() * 2.5); } for (i = W; i >= 0; i -= 9) { x.quadraticCurveTo(i + 4, deck + 7 + R() * 7, i, deck + 6); } x.fill();
    for (i = off + pw; i < W; i += pw * 2) { x.fillStyle = "#1a1c28"; x.fillRect(i - 1.2, deck - 34, 2.4, 38); glow(x, i, deck - 38, 38, "255,196,104", .6); bulb(x, i, deck - 38, 3, WARM); }
    /* foreground: drifts, big deodars and the Christmas tree */
    function f3(a) { var u = Math.abs(a - mid) / (small ? 260 : 700); return H - 62 - Math.min(1.1, u * u) * 48 + Math.sin(a * .006) * 9 + Math.sin(a * .019 + 1) * 4; }
    g = x.createLinearGradient(0, H - 120, 0, H); g.addColorStop(0, "#f4f8ff"); g.addColorStop(.35, "#cfdef2"); g.addColorStop(1, "#8fabd2"); hill(x, W, H, f3, g);
    var DK = ["#06140f", "#0c241a", "#163a28"], edge = small ? [[-8, 210], [W + 12, 170]] : [[W * .015, 400], [W * .075, 270], [W * .94, 300], [W * .995, 430], [W * .885, 190]];
    edge.forEach(function (e) { conifer(x, e[0], Math.min(H + 6, f3(e[0]) + 34), e[1], { c: DK, w: .29, dense: 1.5, snow: "rgba(236,243,255,.92)", sn: .34 }); });
    var tx0 = small ? W * .17 : Math.max(W * .15, mid - 560), th = small ? 176 : 300, tb = f3(tx0) + (small ? 26 : 22);
    x.fillStyle = "rgba(60,84,130,.4)"; x.beginPath(); x.ellipse(tx0, tb, th * .3, 8, 0, 0, 7); x.fill(); glow(x, tx0, tb - th * .4, th * .8, "255,190,90", .3); glow(x, tx0, tb, th * .24, "255,190,90", .35);
    conifer(x, tx0, tb, th, { c: ["#0d3222", "#185338", "#2f7a4c"], w: .32, dense: 1.9, snow: "rgba(255,255,255,.75)", sn: .13 });
    tw = [0, 1, 2].map(function (n) { return canvas(box, "xm-tw t" + n, W, H); });
    for (i = 0; i < (small ? 46 : 105); i++) {
      var q = Math.sqrt((i + .5 + R()) / (small ? 47 : 106)), a1 = ((i * .618034 + R() * .5) % 1 * 2 - 1) * .86, by = tb - th * .1 - (1 - q) * th * .8, bx = tx0 + a1 * q * th * .3; by += Math.abs(a1) * th * .05;
      if (i % 5 === 2) { ball(x, bx, by, th * .017 + 1, i % 2 ? "#ffd98a" : "#ef5a4c", i % 2 ? "#9a6412" : "#6d0f16"); } else { bulb(tw[i % 3], bx, by, small ? 1.5 : 2, i % 4 === 1 ? RED : WARM); }
    }
    lampL.forEach(function (l, n) { bulb(tw[n % 3], l[0], l[1], 1.3, n % 3 ? WARM : RED); });
    return { deck: deck, tree: [tx0, tb - th * .985, th] };
  }

  /* ---------- the scene above the footer ---------- */
  var foot = $("footer.ft") || $("footer"), sc, art, train, treeStar;
  /* what is inside each gift */
  var INSIDE = [
    ["himalayan-escape", "Shimla under snow, with houses stacked up the hillside", "A white Christmas in Shimla", "The toy train really does climb to Shimla, through more than a hundred tunnels. In a good winter there is snow at the top.", "See the Himalayan Escape", "himalayan-escape.html"],
    ["kashmir", "Wooden houseboats on Dal Lake below snowy mountains", "A houseboat on Dal Lake", "Spend a winter night on a carved wooden houseboat in Srinagar, then go up to the snow at Gulmarg.", "See the Kashmir tour", "kashmir.html"],
    ["goa", "Palm trees along a beach in Goa", "Christmas by the sea in Goa", "Paper stars hang outside the houses, churches fill for midnight mass, and the beach is warm on Christmas morning.", "See the Goa tour", "goa.html"]
  ];
  function words() {
    var y = now.getFullYear(), d = Math.round((new Date(y, 11, 25) - new Date(y, now.getMonth(), now.getDate())) / 864e5), m = now.getMonth(), r = " There are three gifts on board: tap one to open it.";
    if (m === 0 || m === 11 && d < -1) { return ["Happy New Year from Lyamii", "The Christmas train is still running." + r]; }
    return ["Merry Christmas from Lyamii", (d === 1 ? "Christmas is tomorrow, and Santa has swapped his sleigh for the toy train." : d > 1 && d < 25 ? "Christmas is " + d + " days away, and Santa has swapped his sleigh for the toy train." : "Santa has swapped his sleigh for the toy train.") + r];
  }
  if (foot) { scene(); }
  function scene() {
    var t = words(), i;
    sc = document.createElement("section"); sc.className = "xm-scene"; sc.setAttribute("aria-label", t[0]);
    sc.innerHTML = '<div class="xm-stage"><div class="xm-art" aria-hidden="true"></div><div class="xm-tstar" aria-hidden="true">' + lantern("xl9", "#ffd26a", "#f0a030", "#b8641a") + '</div>' +
      '<div class="xm-msg"><p class="xm-t">' + t[0] + '</p><p class="xm-s">' + t[1] + "</p></div>" +
      '<div class="xm-train"><div class="xm-gifts"></div>' + TRAIN + '<div class="xm-steam" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>' +
      '<div class="xm-card" role="region" aria-live="polite" aria-label="Gift" hidden></div><button type="button" class="xm-off"></button></div><div class="xm-gar2 on-sc" aria-hidden="true"></div><div class="xm-edge" aria-hidden="true"></div>';
    foot.parentNode.insertBefore(sc, foot);
    art = $(".xm-art", sc); train = $(".xm-train", sc); treeStar = $(".xm-tstar", sc);
    var row = $(".xm-gifts", sc), card = $(".xm-card", sc), open = null;
    function shut(back) { if (!open) { return; } open.setAttribute("aria-expanded", "false"); card.hidden = true; sc.classList.remove("xm-open"); if (back) { open.focus(); } open = null; }
    for (i = 0; i < 3; i++) { (function (n) {
      var b = add(row, "button", "xm-gift", gift(n)), I = INSIDE[n];
      b.type = "button"; b.setAttribute("aria-label", "Open gift " + (n + 1)); b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        if (open === b) { shut(); return; }
        shut(); open = b; b.setAttribute("aria-expanded", "true"); sc.classList.add("xm-open");
        card.innerHTML = '<img src="' + base + "images/tours/card/" + I[0] + '.webp" alt="' + I[1] + '" width="400" height="300"><div><h3>' + I[2] + "</h3><p>" + I[3] + '</p><a href="' + base + I[5] + '">' + I[4] + '</a></div><button type="button" class="xm-x" aria-label="Close gift">✕</button>';
        card.hidden = false; $(".xm-x", card).onclick = function () { shut(true); };
        if (moving()) { var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .3); }
      });
    })(i); }
    sc.addEventListener("keydown", function (e) { if (e.key === "Escape") { shut(true); } });

    var off = $(".xm-off", sc);
    function label() { off.textContent = paused ? "Let it snow" : "Pause the snow"; }
    if (calm.matches) { off.hidden = true; }
    off.addEventListener("click", function () {
      paused = !paused; try { localStorage.setItem(KEY, paused ? "1" : ""); } catch (e) {}
      de.classList.toggle("xm-still", paused); label(); run();
    });
    label();
    /* paint shortly before it is needed; bring the train in when it is seen */
    if (!window.IntersectionObserver) { compose(); return; }
    var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); compose(); } }, { rootMargin: "1400px 0px" }); near.observe(sc);
    if (moving() && train.animate) {
      train.classList.add("away");
      var seen = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { seen.disconnect(); arrive(); } }, { threshold: .4 }); seen.observe($(".xm-stage", sc));
    }
    new IntersectionObserver(function (es) { sc.classList.toggle("xm-idle", !es[0].isIntersecting); }).observe(sc);
  }
  function arrive() {
    train.classList.remove("away"); train.classList.add("run");
    var d = innerWidth / 2 + train.offsetWidth / 2 + 40, ms = 5200, o = { duration: ms, easing: "cubic-bezier(.16,.62,.3,1)" };
    train.animate([{ translate: -d + "px 0" }, { translate: "0 0" }], o).onfinish = function () { train.classList.remove("run"); };
    var k = train.offsetWidth / 700; /* each wheel turns exactly as far as the train travels */
    train.querySelectorAll(".xm-wh").forEach(function (w) { var r = +w.firstChild.getAttribute("r") * k; w.animate([{ transform: "rotate(" + -d / r + "rad)" }, { transform: "rotate(0)" }], o); });
  }
  var drawn = 0;
  function compose() {
    var st = $(".xm-stage", sc), W = st.clientWidth, H = st.clientHeight; if (drawn === W) { return; } drawn = W;
    var p = paint(art, W, H); train.style.bottom = H - p.deck + 3 - train.offsetWidth / 70 + "px";
    treeStar.style.cssText = "left:" + p.tree[0] + "px;top:" + p.tree[1] + "px;width:" + p.tree[2] * .15 + "px";
    $(".xm-edge", sc).innerHTML = drift(W, 0, 24, 77).replace(/#f7fbff|#fff(?!f)/g, "#8fabd2").replace("#a9c3df", "#7f9cc6");
  }
  trims();

  /* ---------- falling snow ---------- */
  var cv = deco(document.body, "canvas", "xm-snow"), cx = cv.getContext("2d");
  var W, H, flakes = [], sparks = [], raf = 0, last = 0, dpr = Math.min(innerWidth < 760 ? 1 : 1.5, DPR), wind = 0, lastY = scrollY, rows = [], sampled = 0;
  function sprite(rgb, soft) {
    var c = document.createElement("canvas"), q = c.getContext("2d"), g; c.width = c.height = 64;
    g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(" + rgb + ",1)"); g.addColorStop(soft ? .2 : .5, "rgba(" + rgb + "," + (soft ? .7 : .95) + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)");
    q.fillStyle = g; q.fillRect(0, 0, 64, 64); return c;
  }
  /* white flakes over dark sections, cool blue-grey ones over light sections, so both can be seen */
  var S = { d: [sprite("255,255,255"), sprite("255,255,255", 1)], l: [sprite("150,176,206"), sprite("150,176,206", 1)] };
  function isLight(n) {
    for (; n && n !== document; n = n.parentElement) {
      if (n.classList.contains("xm-scene") || n.tagName === "FOOTER") { return false; }
      var s = getComputedStyle(n), m = s.backgroundColor.match(/[\d.]+/g);
      if (s.backgroundImage !== "none" && /url|gradient/.test(s.backgroundImage) && n.offsetHeight > 200) { return n === document.body && de.dataset.theme !== "dark"; }
      if (m && (m[3] === undefined || +m[3] > .6)) { return +m[0] * .3 + +m[1] * .59 + +m[2] * .11 > 150; }
    }
    return de.dataset.theme !== "dark";
  }
  function sample(t) {
    if (t - sampled < 450) { return; } sampled = t;
    for (var i = 0; i < 10; i++) { rows[i] = isLight(document.elementFromPoint(W * .03, H * (i + .5) / 10)); }
  }
  function size() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    var want = Math.min(190, Math.round(W * H / 8200)); if (W < 760) { want = 60; }
    while (flakes.length < want) {
      var n = flakes.length, z = n % 19 === 7 ? 1.9 : Math.pow(Math.random(), 1.7);
      flakes.push({ x: Math.random() * W, y: Math.random() * H, z: z, r: z > 1.5 ? 9 + Math.random() * 7 : 1.1 + z * 3.1, v: 20 + z * 58, p: Math.random() * 6.3, a: z > 1.5 ? .3 : .5 + z * .45 });
    }
    flakes.length = want;
  }
  function draw(t) {
    raf = 0;
    if (!moving() || document.hidden) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); sparks = []; return; }
    if (t - last < 30) { raf = requestAnimationFrame(draw); return; }   /* about 30 frames a second is plenty for snow and keeps scrolling smooth */
    var d = Math.min(.05, (t - last) / 1000 || 0); last = t; sample(t);
    var dy = scrollY - lastY; lastY = scrollY;
    wind = Math.sin(t / 5300) * 16 + Math.sin(t / 1900) * 7;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    flakes.forEach(function (f) {
      f.p += d * (1.1 - f.z * .3);
      f.y += f.v * d - Math.max(-60, Math.min(60, dy)) * f.z * .28;  /* nearer flakes slide past faster as you scroll */
      f.x += (wind * (.4 + f.z) + Math.sin(f.p) * 13) * d;
      if (f.y > H + 18) { f.y = -16; f.x = Math.random() * W; } else if (f.y < -20) { f.y = H + 10; }
      if (f.x > W + 18) { f.x = -16; } else if (f.x < -18) { f.x = W + 16; }
      var li = rows[Math.max(0, Math.min(9, f.y / H * 10 | 0))], big = f.z > 1.5; cx.globalAlpha = f.a * (li ? .6 : 1);
      cx.drawImage((li ? S.l : S.d)[big ? 1 : 0], f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    });
    sparks = sparks.filter(function (s) {
      s.l -= d; s.vy += s.g * d; s.x += s.vx * d; s.y += s.vy * d; s.a += d * 7; if (s.l <= 0) { return false; }
      cx.globalAlpha = Math.min(1, s.l * 1.5);
      if (s.star) { var r = s.star * (.6 + .4 * Math.sin(s.a * 3)); cx.drawImage(goldS, s.x - r * 2.4, s.y - r * 2.4, r * 4.8, r * 4.8); }
      else { cx.fillStyle = s.c; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a); cx.scale(1, Math.cos(s.a * 1.7)); cx.fillRect(-4, -2.5, 8, 5); cx.restore(); }
      return true;
    });
    cx.globalAlpha = 1; raf = requestAnimationFrame(draw);
  }
  var goldS = sprite("255,214,120", 1);
  function dust(x, y, n, sp) { for (var i = 0; i < n; i++) { sparks.push({ x: x, y: y, vx: (Math.random() - .7) * sp, vy: (Math.random() - .5) * sp, g: 34, a: Math.random() * 6, l: .7 + Math.random() * 1.3, star: 1.4 + Math.random() * 2.8 }); } }
  function burst(x, y) {
    var c = ["#ffd877", "#e8413f", "#2f9a63", "#fff3d6"];
    for (var i = 0; i < 46; i++) { sparks.push({ x: x, y: y, vx: (Math.random() - .5) * 460, vy: -120 - Math.random() * 340, g: 430, a: Math.random() * 6, l: 1 + Math.random() * .8, c: c[i % 4] }); }
    for (i = 0; i < 26; i++) { sparks.push({ x: x, y: y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 260, g: 120, a: Math.random() * 6, l: 1 + Math.random(), star: 2 + Math.random() * 4 }); }
  }
  function run() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  var rz, rw = innerWidth;
  addEventListener("resize", function () {
    size(); if (innerWidth === rw) { return; } rw = innerWidth;   /* phones resize when the address bar hides: nothing to redraw */
    clearTimeout(rz); rz = setTimeout(function () { trims(); dress(); if (drawn) { compose(); } }, 180);
  });
  document.addEventListener("visibilitychange", run);
  if (calm.addEventListener) { calm.addEventListener("change", run); }
  size(); run();

  /* ---------- Santa's sleigh crosses the sky once in a while, trailing gold dust ---------- */
  function fly() {
    if (!moving() || document.hidden || scrollY > innerHeight * .5 || $("dialog[open], .links.open") || !document.body.animate) { return; }
    var e = deco(document.body, "div", "xm-fly", SLEIGH), w = e.offsetWidth, y = W < 760 ? 92 : Math.max(96, H * .13), k = [], i, N = 30;
    for (i = 0; i <= N; i++) { var p = i / N; k.push({ transform: "translate(" + (-w * 1.05 + p * (W + w * 1.2)).toFixed(0) + "px," + (y + Math.sin(p * 7.5) * 16 - p * 14).toFixed(1) + "px) rotate(" + (Math.cos(p * 7.5) * 4 - 2).toFixed(1) + "deg)" }); }
    var a = e.animate(k, { duration: Math.max(6500, Math.min(12000, W * 7.6)), easing: "linear" });
    var tail = setInterval(function () {
      if (!moving() || scrollY > innerHeight) { a.cancel(); return; }
      var r = e.getBoundingClientRect(); dust(r.left + w * .03, r.top + r.height * .86, 2, 40); dust(r.left + w * .16, r.top + r.height * .9, 1, 30);
    }, 45);
    a.onfinish = a.oncancel = function () { clearInterval(tail); e.remove(); };
  }
  setTimeout(fly, 2200);
  setInterval(fly, 75000);
})();
