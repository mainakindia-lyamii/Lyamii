/* Lyamii Christmas layer: snow in the hero and the footer, a pine garland, paper star
   lanterns, Santa dropping gifts by parachute, and Shimla celebrating Christmas above the footer.
   It adds decorations on top of the pages and changes none of their content.

   The season switches itself on and off. Edit the two dates below (month, day) to change it.
   Preview at any time of year by adding ?xmas=on to an address, or hide it with ?xmas=off.
   To remove it completely, delete this file and css/christmas.css. */
(function (dress) {
  /* the page comes first: everything here is built once it has loaded and the browser is free */
  var src = document.currentScript && document.currentScript.src || "";
  function free() { window.requestIdleCallback ? requestIdleCallback(function () { dress(src); }, { timeout: 2000 }) : setTimeout(function () { dress(src); }, 300); }
  if (document.readyState === "complete") { free(); } else { addEventListener("load", free, { once: true }); }
})(function (SRC) {
  "use strict";
  var START = [12, 1], END = [1, 6];

  var asked = (location.search.match(/[?&]xmas=(on|off)/) || [])[1];
  var now = new Date(), md = (now.getMonth() + 1) * 100 + now.getDate();
  var from = START[0] * 100 + START[1], to = END[0] * 100 + END[1];
  var inSeason = from <= to ? md >= from && md <= to : md >= from || md <= to;
  if (asked === "off" || !inSeason && asked !== "on" || window.LYAMII_XMAS) { return; }
  window.LYAMII_XMAS = 1;

  var de = document.documentElement, KEY = "lyamii-xmas-still";
  var base = SRC.replace(/js\/christmas\.js.*$/, "");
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
  /* the hero of a page: the full-width block that holds its main heading */
  var hero = (function () {
    var n = $("main h1") || $("h1"), c = n && n.closest("header,section,.ahero"); if (c && c.getBoundingClientRect().width >= innerWidth * .95) { return c; }
    for (; n && n !== document.body && n.tagName !== "MAIN"; n = n.parentElement) { if (n.getBoundingClientRect().width >= innerWidth * .95) { return n; } }
    return null;
  })();
  function heroEnd() { return hero ? Math.min(Math.round(hero.getBoundingClientRect().bottom + scrollY), 1500) : Math.round(innerHeight * .6); }

  function trims() {
    if (gbox) { garland(gbox, { h: 58, thick: 21, swag: 210, drop: 15, dense: 1.9, balls: innerWidth > 700, seed: 11 }); }
    document.querySelectorAll(".xm-gar2").forEach(function (b, i) { garland(b, { h: 74, thick: 26, swag: 230, drop: 22, dense: 2.2, balls: true, seed: 31 + i }); });
  }
  function low() { de.classList.toggle("xm-low", scrollY > heroEnd() - 170); }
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

  /* ---------- snow that settles on the search bar and the footer ---------- */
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
    document.querySelectorAll(".jh-pass").forEach(function (a, i) {
      var old = $(".xm-cap", a); if (old && +old.dataset.w === a.clientWidth) { return; } if (old) { old.remove(); }
      var s = deco(a, "span", "xm-cap on", drift(a.clientWidth - 22, 21, 9, 42 + i, true)); s.dataset.w = a.clientWidth;
    });
  }
  dress();

  /* ---------- drawn people and things ---------- */
  var DEFS = '<svg class="xm-defs" aria-hidden="true"><defs>' +
    [["xRed", "#ee4b47", "#b81c28", "#6d0d18"], ["xGreen", "#2f7a55", "#17503a", "#0a2a20"], ["xGold", "#fff0b8", "#e2ab45", "#8a5716"], ["xBlack", "#66707c", "#262c35", "#0c0f14"], ["xFur", "#ffffff", "#f2f3f5", "#aebccd"], ["xDeer", "#b98253", "#83522d", "#4b2b16"], ["xStone", "#ffffff", "#e8f0f8", "#a5bfda"], ["xSack", "#a9794b", "#77502c", "#402813"], ["xCream", "#fffaf0", "#f0e2c6", "#b89a6a"]].map(function (g) {
      return '<linearGradient id="' + g[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset=".45" stop-color="' + g[2] + '"/><stop offset="1" stop-color="' + g[3] + '"/></linearGradient>';
    }).join("") +
    '<radialGradient id="xSkin" cx=".42" cy=".35" r=".75"><stop offset="0" stop-color="#ffdcc0"/><stop offset=".6" stop-color="#efb48e"/><stop offset="1" stop-color="#c27a58"/></radialGradient>' +
    '<radialGradient id="xLamp"><stop offset="0" stop-color="#fff8dc"/><stop offset=".25" stop-color="#ffdc86" stop-opacity=".75"/><stop offset="1" stop-color="#ffb84a" stop-opacity="0"/></radialGradient>' +
    '</defs></svg>';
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
      '<path d="M8 50 H72 V110 H8z" fill="url(#' + id + ')"/><path d="M72 50 L92 44 V102 L72 110z" fill="' + c[1] + '"/><path d="M34 50 h13 V110 h-13z" fill="' + r + '"/><path d="M79 48 l7 -2 V104.5 l-7 2.8z" fill="' + r + '" opacity=".8"/><path d="M8 50 H72 L92 44 V52 L72 59 H8z" fill="#000" opacity=".22"/>' +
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
      (nose ? '<circle cx="88" cy="31" r="14" fill="url(#xNose)"/><circle cx="88" cy="31" r="3.7" fill="#ff3a32"/>' : '<circle cx="87.5" cy="31" r="2.3" fill="#1b100a"/>') +
      '<path d="M66 20 C58 14 54 6 56 -4 M57 5 L49 1 M59.5 11 L51 10 M69 19 C66 10 69 2 76 -4 M68 9 L76 8 M70 4 L68 -4" stroke="#ecd2a4" stroke-width="2.3" fill="none" stroke-linecap="round"/>' +
      '<path d="M57 43 L68 49 M38 48 C41 56 41 64 38 71" stroke="#c9202c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="60" cy="48" r="2.6" fill="#ffd877"/><circle cx="66" cy="51" r="2.6" fill="#ffd877"/></g></g>';
  }
  var SLEIGH = '<svg viewBox="-6 -10 460 126"><defs><radialGradient id="xNose"><stop offset="0" stop-color="#ff5a48" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a48" stop-opacity="0"/></radialGradient></defs>' +
    '<path d="M124 66 C160 58 200 56 410 50" stroke="#a81824" stroke-width="1.8" fill="none"/>' +
    '<path d="M12 62 C2 36 14 20 30 20 C52 14 66 34 58 64z" fill="url(#xSack)"/><path d="M22 20 q-6 -9 -2 -12 q10 5 20 -1 q4 6 -4 13z" fill="#a9794b"/><path d="M20 20 q9 4 18 0" stroke="#ffd877" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M34 28 q8 14 4 30 M20 30 q-6 12 -1 26" stroke="#402813" stroke-width="1.6" fill="none" opacity=".6"/>' +
    '<path d="M54 76 C50 52 60 42 75 42 C92 42 98 56 97 76z" fill="url(#xRed)"/><path d="M84 52 C94 62 102 64 111 63" stroke="#b81c28" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M106 57 L109 70" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="116" cy="63" r="5.6" fill="#20372c"/><g transform="translate(78 28) scale(.84)">' + SANTA + "</g>" +
    '<path d="M0 52 C-2 42 10 40 13 50 C16 62 28 66 50 66 L96 66 C108 66 112 56 112 46 C112 34 128 32 129 45 C130 74 116 92 94 92 L34 92 C12 92 0 76 0 52z" fill="url(#xRed)"/>' +
    '<path d="M5 50 C7 68 26 73 50 73 L96 73 C112 73 119 62 121 46" stroke="url(#xGold)" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M34 84 c0 -9 12 -9 12 -2 c0 5 -7 5 -7 1 M62 82 c-8 -7 -14 1 -8 4 M62 82 c8 -7 14 1 8 4 M90 84 c0 -9 -12 -9 -12 -2 c0 5 7 5 7 1" stroke="#ffd877" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 92 C34 98 38 102 34 107 M92 92 C94 98 90 102 94 107" stroke="#c98d2e" stroke-width="3.4" fill="none"/><path d="M4 107 H112 C134 107 142 92 130 86 C122 84 120 94 127 95" stroke="url(#xGold)" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M4 105.5 H112" stroke="#fff3c9" stroke-width="1" opacity=".8"/>' +
    deer(146, 0) + deer(248, -.2) + deer(350, -.4, true) + "</svg>";

  /* ---------- painting Shimla: the Ridge, Christ Church, the Mall Road and the houses up the hill ---------- */
  function conifer(x, px, base, h, o) {
    var R = dice(Math.round(px * 13 + h * 7) + 3), tiers = Math.max(5, Math.round(h / (o.tier || 13))), i, j, k, w = h * (o.w || .3);
    x.fillStyle = o.trunk || "#1b130f"; x.fillRect(px - h * .016, base - h * .12, h * .032, h * .14);
    for (i = tiers; i >= 0; i--) {
      var t = i / tiers, y = base - h * .07 - (1 - t) * h * .9, r = w * (.05 + t * .95) * (.86 + R() * .24), n = Math.max(4, Math.round(r * (o.dense || .9)));
      for (k = 0; k < 3; k++) {
        x.strokeStyle = o.c[k]; x.lineWidth = Math.max(.7, h * (.01 - k * .0022)); x.beginPath();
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
    var s = W < 760 ? 1 : 2, w = Math.ceil(W / s), y0 = Math.floor(o.min / s), h = Math.ceil(o.floor / s) - y0, c = document.createElement("canvas"), q, d, N = noise(o.seed), i, j;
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
  /* a soft light, painted once and stamped wherever a window or lamp needs it */
  var HALO = (function () { var c = document.createElement("canvas"); c.width = c.height = 64; glow(c.getContext("2d"), 32, 32, 32, "255,188,92", 1); return c; })();
  function halo(x, px, py, r, a) { x.save(); x.globalAlpha *= a; x.drawImage(HALO, px - r, py - r, r * 2, r * 2); x.restore(); }
  function poly(x, fill, p) { x.fillStyle = fill; x.beginPath(); for (var i = 0; i < p.length; i += 2) { x.lineTo(p[i], p[i + 1]); } x.closePath(); x.fill(); }
  function grad(x, x0, y0, x1, y1, c) { var g = x.createLinearGradient(x0, y0, x1, y1); c.forEach(function (k, i) { g.addColorStop(i / (c.length - 1), k); }); return g; }
  /* snow lying along an edge, with a lumpy underside */
  function lie(x, x0, y0, x1, y1, th, R) {
    var n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 7)), i, t;
    x.fillStyle = grad(x, 0, Math.min(y0, y1) - th, 0, Math.max(y0, y1) + th, ["#ffffff", "#eef4fd", "#b9cbe6"]); x.beginPath(); x.moveTo(x0 - 1, y0);
    for (i = 0; i <= n; i++) { t = i / n; x.lineTo(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - th * (.55 + R() * .3)); }
    for (i = n; i > 0; i--) { t = i / n; var u = (i - .5) / n, d = th * (.15 + R() * .75); x.quadraticCurveTo(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + d, x0 + (x1 - x0) * (i - 1) / n, y0 + (y1 - y0) * (i - 1) / n + 1); }
    x.fill();
  }
  function pane(x, px, py, w, h, bars) {
    halo(x, px + w / 2, py + h / 2, Math.max(w, h) * 1.5, .5);
    x.fillStyle = grad(x, 0, py, 0, py + h, ["#fff0bd", "#ffce73", "#f09b41"]); x.fillRect(px, py, w, h);
    x.strokeStyle = "#4a2c1c"; x.lineWidth = Math.max(1, w * .07); x.strokeRect(px, py, w, h); x.lineWidth *= .7; x.beginPath();
    for (var i = 1; i < (bars || 2); i++) { x.moveTo(px + w * i / (bars || 2), py); x.lineTo(px + w * i / (bars || 2), py + h); }
    x.moveTo(px, py + h * .4); x.lineTo(px + w, py + h * .4); x.stroke();
  }
  function arch(x, cx, by, w, h) { x.beginPath(); x.moveTo(cx - w / 2, by); x.lineTo(cx - w / 2, by - h + w * .8); x.quadraticCurveTo(cx - w / 2, by - h + w * .3, cx, by - h); x.quadraticCurveTo(cx + w / 2, by - h + w * .3, cx + w / 2, by - h + w * .8); x.lineTo(cx + w / 2, by); x.closePath(); }
  /* a pointed church window in coloured glass */
  function glass(x, cx, by, w, h, R) {
    halo(x, cx, by - h * .5, h * .95, .55); x.save(); arch(x, cx, by, w, h); x.fillStyle = "#ffd98a"; x.fill(); x.clip();
    var c = ["#ffcf6a", "#f2873f", "#d8483f", "#ffe9ae", "#5fa6c4", "#f7b24c", "#7bb277"], n = Math.max(2, Math.round(w / 5)), m = Math.round(h / 6), i, j;
    for (i = 0; i < n; i++) { for (j = 0; j < m; j++) { x.globalAlpha = .8; x.fillStyle = c[R() * 7 | 0]; x.fillRect(cx - w / 2 + i * w / n + .4, by - h + j * h / m + .4, w / n - .8, h / m - .8); } }
    x.globalAlpha = 1; x.restore(); arch(x, cx, by, w, h); x.strokeStyle = "#7d5a2f"; x.lineWidth = 2; x.stroke(); x.strokeStyle = "rgba(255,240,205,.55)"; x.lineWidth = .8; arch(x, cx, by, w + 3, h + 2.4); x.stroke();
  }
  function wreath(x, px, py, r) {
    var i, R = dice(px * 7 | 0); x.lineCap = "round";
    ["#123a26", "#2b7146", "#4d9a5c"].forEach(function (c, k) { x.strokeStyle = c; x.lineWidth = 1.2; x.beginPath(); for (i = 0; i < 46; i++) { var a = R() * 6.3, q = r * (.78 + R() * .2), b = a + 1 + R() * .8; x.moveTo(px + Math.cos(a) * q, py + Math.sin(a) * q); x.lineTo(px + Math.cos(a) * q + Math.cos(b) * r * (.5 - k * .08), py + Math.sin(a) * q + Math.sin(b) * r * (.5 - k * .08)); } x.stroke(); });
    for (i = 0; i < 6; i++) { x.fillStyle = "#ff5a48"; x.beginPath(); x.arc(px + Math.cos(i * 1.05 + .4) * r * .85, py + Math.sin(i * 1.05 + .4) * r * .85, r * .13, 0, 7); x.fill(); }
    x.fillStyle = "#d3222c"; x.beginPath(); x.moveTo(px, py + r); x.lineTo(px - r * .5, py + r * .66); x.lineTo(px - r * .42, py + r * 1.4); x.closePath(); x.moveTo(px, py + r); x.lineTo(px + r * .5, py + r * .66); x.lineTo(px + r * .42, py + r * 1.4); x.closePath(); x.fill();
  }
  /* evenly spaced fairy lights along a line; sag makes them hang */
  function fairy(L, x0, y0, x1, y1, sag, gap, s, wire) {
    var n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / gap)), i, t;
    if (wire) { wire.strokeStyle = "rgba(14,18,34,.8)"; wire.lineWidth = 1; wire.beginPath(); wire.moveTo(x0, y0); wire.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + sag * 2, x1, y1); wire.stroke(); }
    for (i = 0; i <= n; i++) { t = i / n; L.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + 4 * t * (1 - t) * sag + (wire ? 2 : 0), s, i % 5 === 3 ? RED : i % 5 === 1 ? AMBER : WARM]); }
  }

  /* one hillside house: painted walls, tin roof, half its roof under snow */
  function house(x, hx, hy, s, R) {
    var w = s * (1.25 + R() * .8), fl = 1 + (R() * 2.6 | 0), fh = s * .62, h = fl * fh, i, j;
    var wall = ["#c9a878", "#8f5b4c", "#5f7f86", "#b98f7e", "#a9a08c", "#7c6f92"][R() * 6 | 0], roof = ["#9c2f2c", "#2c6a50", "#3d5f8e", "#8a4a28", "#a53a2e"][R() * 5 | 0], rh = s * (.42 + R() * .2), e = s * .16;
    x.fillStyle = wall; x.fillRect(hx, hy - h, w, h + s * .5); x.fillStyle = "rgba(14,20,52,.2)"; x.fillRect(hx, hy - h, w, h + s * .5); x.fillStyle = "rgba(8,12,34,.3)"; x.fillRect(hx + w * .72, hy - h, w * .28, h + s * .5);
    for (i = 0; i < fl; i++) {
      x.fillStyle = "rgba(20,14,16,.55)"; x.fillRect(hx, hy - i * fh - s * .06, w, s * .06);
      var n = Math.max(2, Math.round(w / (s * .5)));
      for (j = 0; j < n; j++) { var wx = hx + w * (j + .5) / n - s * .1, wy = hy - (i + 1) * fh + s * .17; if (R() < .74) { halo(x, wx + s * .1, wy + s * .13, s * .62, .5); x.fillStyle = R() < .3 ? "#ffe9b4" : "#ffc766"; } else { x.fillStyle = "#1c2444"; } x.fillRect(wx, wy, s * .2, s * .27); }
    }
    poly(x, roof, [hx - e, hy - h + 1, hx + w * .2, hy - h - rh, hx + w * .8, hy - h - rh, hx + w + e, hy - h + 1]);
    x.strokeStyle = "rgba(0,0,0,.22)"; x.lineWidth = .7; x.beginPath(); for (i = 1; i < 6; i++) { x.moveTo(hx + w * (.2 + i * .1), hy - h - rh); x.lineTo(hx - e + (w + e * 2) * i / 6, hy - h); } x.stroke();
    x.fillStyle = "#e9f0fb"; x.beginPath(); x.moveTo(hx + w * .2 - 1, hy - h - rh - s * .05); x.lineTo(hx + w * .8 + 1, hy - h - rh - s * .05); var q = .45 + R() * .4; x.lineTo(hx + w * .8 + (w * .2 + e) * q, hy - h - rh * (1 - q));
    for (i = 4; i >= 0; i--) { x.lineTo(hx - e * q + w * .2 * (1 - q) + (w * (.6 + .4 * q) + e * 2 * q) * i / 5, hy - h - rh * (1 - q) + (R() - .2) * rh * .3); } x.fill();
    if (R() < .35) { x.fillStyle = "#5a3b34"; x.fillRect(hx + w * .3, hy - h - rh - s * .3, s * .16, s * .36); x.fillStyle = "#eef4fd"; x.fillRect(hx + w * .3 - 1, hy - h - rh - s * .34, s * .16 + 2, s * .08); }
  }

  /* Christ Church. Origin: the foot of the tower's left corner. Returns points for fairy lights. */
  function church(x, L, px, by, s) {
    var R = dice(1857), i, k; x.save(); x.translate(px, by); x.scale(s, s);
    var Y = grad(x, 0, -210, 0, 0, ["#e6c384", "#f0cf8f", "#dba95c"]), YS = grad(x, 0, -210, 0, 0, ["#9c7b52", "#a67f4c", "#8a6236"]), TR = "#fbe9c2";
    /* the long body of the church */
    poly(x, "#46506b", [84, -84, 104, -152, 306, -152, 322, -84]);
    x.strokeStyle = "rgba(14,18,38,.3)"; x.lineWidth = .8; x.beginPath(); for (i = 1; i < 9; i++) { x.moveTo(84, -84 - i * 7.5); x.lineTo(322, -84 - i * 7.5); } x.stroke();
    poly(x, "#e4ecf8", [98, -128, 105, -154, 305, -154, 314, -118, 300, -122, 284, -112, 262, -119, 240, -108, 220, -118, 196, -110, 176, -120, 150, -109, 126, -119, 110, -112]);
    x.fillStyle = Y; x.fillRect(86, -84, 230, 84); x.fillStyle = grad(x, 86, 0, 316, 0, ["rgba(60,30,20,.34)", "rgba(60,30,20,0)", "rgba(40,24,40,.3)"]); x.fillRect(86, -84, 230, 84);
    lie(x, 82, -84, 324, -84, 7, R);
    [106, 142, 258, 294].forEach(function (c) { glass(x, c, -22, 17, 46, R); });
    [88, 124, 160, 240, 276, 311].forEach(function (b) { x.fillStyle = "#e9c583"; x.fillRect(b - 4, -66, 9, 66); x.fillStyle = "rgba(70,40,24,.35)"; x.fillRect(b + 2, -66, 3, 66); poly(x, TR, [b - 5, -66, b, -75, b + 6, -66]); lie(x, b - 5, -67, b + 6, -67, 3.4, R); });
    /* the side gable */
    poly(x, Y, [168, 0, 168, -96, 202, -150, 236, -96, 236, 0]); poly(x, "rgba(70,40,24,.16)", [218, 0, 218, -122, 236, -96, 236, 0]);
    x.strokeStyle = TR; x.lineWidth = 3; x.beginPath(); x.moveTo(164, -93); x.lineTo(202, -152); x.lineTo(240, -93); x.stroke();
    glass(x, 202, -26, 32, 78, R); x.strokeStyle = "#7d5a2f"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(202, -26); x.lineTo(202, -100); x.stroke();
    lie(x, 160, -91, 202, -155, 6, R); lie(x, 202, -155, 244, -91, 6, R);
    x.strokeStyle = "#fff0c8"; x.lineWidth = 2.6; x.beginPath(); x.moveTo(202, -158); x.lineTo(202, -178); x.moveTo(195, -171); x.lineTo(209, -171); x.stroke();
    /* the tower */
    x.fillStyle = YS; x.fillRect(72, -206, 16, 206); x.fillStyle = Y; x.fillRect(0, -206, 72, 206);
    x.fillStyle = "rgba(90,54,30,.1)"; for (i = 0; i < 26; i++) { for (k = 0; k < 6; k++) { if (R() < .3) { x.fillRect(k * 12 + (i % 2) * 6, -206 + i * 8, 11, 7); } } }
    [0, 63].forEach(function (b) { x.fillStyle = "#f1d298"; x.fillRect(b - 2, -190, 12, 190); x.fillStyle = "rgba(80,46,26,.3)"; x.fillRect(b + 7, -190, 3, 190); [-70, -134].forEach(function (y) { poly(x, TR, [b - 5, y, b - 2, y - 9, b + 10, y - 9, b + 13, y]); lie(x, b - 4, y - 7, b + 12, y - 7, 3, R); }); });
    [-138, -204].forEach(function (y) { x.fillStyle = TR; x.fillRect(-4, y, 80, 5); x.fillStyle = "#b4905c"; x.fillRect(76, y, 14, 5); });
    lie(x, -4, -138, 76, -138, 3.6, R);
    halo(x, 36, -30, 46, .8); arch(x, 36, 0, 32, 60); x.fillStyle = "#5a3120"; x.fill(); arch(x, 36, 0, 26, 53); x.fillStyle = grad(x, 0, -53, 0, 0, ["#ffe7a6", "#ffc566", "#e98d3a"]); x.fill(); x.strokeStyle = TR; x.lineWidth = 2; arch(x, 36, 0, 35, 64); x.stroke();
    wreath(x, 36, -78, 8); glass(x, 27, -92, 11, 38, R); glass(x, 45, -92, 11, 38, R);
    x.fillStyle = "#7d5a2f"; x.beginPath(); x.arc(36, -155, 14, 0, 7); x.fill(); halo(x, 36, -155, 34, .6); x.fillStyle = "#fffbea"; x.beginPath(); x.arc(36, -155, 11.6, 0, 7); x.fill();
    x.strokeStyle = "#33241c"; x.lineWidth = 1; x.beginPath(); for (i = 0; i < 12; i++) { x.moveTo(36 + Math.sin(i * .5236) * 9.2, -155 - Math.cos(i * .5236) * 9.2); x.lineTo(36 + Math.sin(i * .5236) * 11, -155 - Math.cos(i * .5236) * 11); } x.stroke();
    x.lineWidth = 1.7; x.beginPath(); x.moveTo(36, -155); x.lineTo(36 - 3, -162); x.moveTo(36, -155); x.lineTo(36, -164); x.stroke();
    [19, 36, 53].forEach(function (c) { arch(x, c, -174, 9, 24); x.fillStyle = "#3b2a2c"; x.fill(); x.strokeStyle = TR; x.lineWidth = 1.2; x.stroke(); });
    for (i = 0; i < 6; i++) { x.fillStyle = i > 4 ? "#a67f4c" : "#efcf92"; x.fillRect(i * 15.4 - 2, -216, 9, 11); lie(x, i * 15.4 - 3, -216, i * 15.4 + 8, -216, 3.6, R); }
    [0, 72, 88].forEach(function (c) { poly(x, "#e6c384", [c - 5, -204, c - 4, -222, c, -246, c + 4, -222, c + 5, -204]); poly(x, "#f4f8ff", [c - 3, -228, c, -248, c + 3, -228]); x.fillStyle = "#ffe7a6"; x.beginPath(); x.arc(c, -248, 2, 0, 7); x.fill(); });
    x.restore();
    function l(a, b, c, d, g) { fairy(L, px + a * s, by + b * s, px + c * s, by + d * s, 0, g || 11, 1.7); }
    l(-3, -10, -3, -198); l(75, -90, 75, -198); l(92, -80, 162, -80); l(242, -80, 320, -80); l(164, -88, 202, -148); l(202, -148, 240, -88);
  }

  /* the half-timbered library beside the church */
  function library(x, L, px, by, s) {
    var R = dice(1910), i, T = "#4a2a1e"; x.save(); x.translate(px, by); x.scale(s, s);
    poly(x, "#2f6b50", [-10, -92, 14, -142, 206, -142, 230, -92]); poly(x, "#e6eefa", [-3, -106, 15, -144, 205, -144, 222, -108, 200, -116, 176, -104, 150, -115, 120, -105, 92, -116, 60, -104, 30, -115]);
    x.fillStyle = "#efdcb4"; x.fillRect(0, -92, 220, 46); x.fillStyle = "rgba(60,34,30,.16)"; x.fillRect(0, -92, 220, 46);
    for (i = 0; i < 9; i++) { for (var c = 0; c < 19; c++) { var v = R() * 26; x.fillStyle = "rgb(" + (112 + v | 0) + "," + (104 + v | 0) + "," + (112 + v | 0) + ")"; x.fillRect(c * 12 - (i % 2) * 6 + (i % 2 && !c ? 6 : 0), -46 + i * 5.2, Math.min(11, 219 - c * 12 + (i % 2) * 6), 4.5); } }
    x.fillStyle = T; x.fillRect(-2, -95, 224, 5); x.fillRect(-2, -49, 224, 5); for (i = 0; i <= 12; i++) { x.fillRect(i * 18 - (i ? 2 : 0), -92, 4, 46); }
    [[38, 0], [148, 1]].forEach(function (g) {
      var a = g[0], w = 66; poly(x, "#f4e3bd", [a - w / 2, -88, a, -150, a + w / 2, -88]); x.strokeStyle = T; x.lineWidth = 3.4; x.beginPath();
      x.moveTo(a - w / 2 - 4, -84); x.lineTo(a, -152); x.lineTo(a + w / 2 + 4, -84); x.moveTo(a - 24, -101); x.lineTo(a + 24, -101); x.moveTo(a - 12, -124); x.lineTo(a + 12, -124); x.moveTo(a, -124); x.lineTo(a, -150); x.moveTo(a - 28, -90); x.lineTo(a - 14, -101); x.moveTo(a + 28, -90); x.lineTo(a + 14, -101); x.stroke();
      pane(x, a - 9, -121, 18, 17, 2); lie(x, a - w / 2 - 7, -84, a, -156, 7, R); lie(x, a, -156, a + w / 2 + 7, -84, 7, R);
      pane(x, a - 20, -84, 40, 28, 4); pane(x, a - 16, -36, 32, 24, 3);
    });
    pane(x, 82, -84, 22, 26, 2); pane(x, 188, -84, 22, 26, 2); pane(x, 186, -36, 24, 24, 2);
    x.fillStyle = "#3b2018"; x.fillRect(80, -38, 26, 38); x.fillStyle = "#8a2b2b"; x.fillRect(82, -36, 22, 36); x.fillStyle = "#e2ab45"; x.beginPath(); x.arc(100, -17, 1.6, 0, 7); x.fill(); wreath(x, 93, -24, 6);
    lie(x, -12, -93, 4, -93, 6, R); lie(x, 74, -93, 112, -93, 6, R); lie(x, 184, -93, 232, -93, 6, R);
    x.fillStyle = "#7c4438"; x.fillRect(100, -164, 14, 26); lie(x, 98, -164, 116, -164, 5, R); x.restore();
    fairy(L, px, by - 47 * s, px + 220 * s, by - 47 * s, 0, 12, 1.7);
  }

  /* three shops on the Mall Road */
  function shops(x, L, px, by, s) {
    var R = dice(77); x.save(); x.translate(px, by); x.scale(s, s);
    [["#2f7377", "#9c2f2c", "BAKERY", "#d3423c", "#fff3df"], ["#c98a4a", "#2f6b50", "WOOLLENS", "#2f7a55", "#fff3df"], ["#a34b45", "#3d5f8e", "BOOKS", "#d99a35", "#fff3df"]].forEach(function (d, n) {
      var a = n * 90, h = [112, 128, 106][n], i; x.fillStyle = grad(x, 0, -h, 0, 0, [d[0], d[0]]); x.fillRect(a, -h, 88, h); x.fillStyle = grad(x, 0, -h, 0, 0, ["rgba(12,16,44,.42)", "rgba(12,16,44,.08)"]); x.fillRect(a, -h, 88, h);
      poly(x, d[1], [a - 6, -h, a + 14, -h - 34, a + 74, -h - 34, a + 94, -h]); poly(x, "#e9f0fb", [a + 2, -h - 14, a + 13, -h - 36, a + 75, -h - 36, a + 87, -h - 12, a + 70, -h - 18, a + 50, -h - 9, a + 30, -h - 18, a + 16, -h - 10]); lie(x, a - 7, -h, a + 95, -h, 5, R);
      for (i = 0; i < 3; i++) { pane(x, a + 11 + i * 24, -h + 13, 17, 24, 2); }
      /* balcony */
      x.fillStyle = "#3e2318"; x.fillRect(a + 2, -h + 53, 84, 3); x.fillRect(a + 2, -h + 41, 84, 2); for (i = 0; i < 15; i++) { x.fillRect(a + 3 + i * 5.8, -h + 42, 1.6, 12); } lie(x, a + 1, -h + 41, a + 87, -h + 41, 3, R);
      pane(x, a + 8, -37, 42, 29, 4); x.fillStyle = "#3a2017"; x.fillRect(a + 57, -40, 22, 40); x.fillStyle = "#ffcf7e"; x.fillRect(a + 60, -37, 16, 20); wreath(x, a + 68, -26, 5.5);
      /* striped awning and sign */
      for (i = 0; i < 8; i++) { poly(x, i % 2 ? d[4] : d[3], [a + 4 + i * 10, -54, a + 14 + i * 10, -54, a + 15.5 + i * 10.4 - 2, -41, a + 5 + i * 10.4 - 2, -41]); } lie(x, a + 3, -54, a + 85, -54, 3.4, R);
      x.fillStyle = "#2a1610"; x.fillRect(a + 14, -h + 59, 60, 12); x.fillStyle = "#ffe3a1"; x.font = "700 8.500px 'Plus Jakarta Sans',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(d[2], a + 44, -h + 65.5);
      fairy(L, px + a * s, by - (h - 40) * s, px + (a + 88) * s, by - (h - 40) * s, 4, 12, 1.6);
    }); x.restore();
  }

  function paint(box, W, H) {
    box.textContent = "";
    var x = canvas(box, "", W, H), R = dice(2412), small = W < 760, mid = W / 2, gy = H - (small ? 190 : 172), k = small ? .5 : 1, L = [], i, g;
    /* a clear winter evening */
    x.fillStyle = grad(x, 0, 0, 0, gy, ["#060b20", "#0f1f49", "#2b3f78", "#6d6596", "#c98f92"]); x.fillRect(0, 0, W, H);
    for (i = 0; i < W / 5; i++) { var sy = R() * R() * gy * .7, sr = .4 + R() * R() * 1.3; x.fillStyle = "rgba(255,255,255," + (.25 + R() * .7) * Math.max(0, 1 - sy / gy * 1.3) + ")"; x.beginPath(); x.arc(R() * W, sy, sr, 0, 7); x.fill(); }
    var mx = small ? W * .87 : mid + Math.min(W * .4, 600), my = small ? 318 : 150, mr = small ? 15 : 28;
    glow(x, mx, my, mr * 8, "214,226,255", .5); x.fillStyle = "#fbf6e6"; x.beginPath(); x.arc(mx, my, mr, 0, 7); x.fill();
    x.fillStyle = "rgba(176,182,205,.4)"; [[-.3, -.2, .26], [.25, .15, .2], [-.05, .45, .16], [.35, -.35, .12]].forEach(function (m) { x.beginPath(); x.arc(mx + m[0] * mr, my + m[1] * mr, m[2] * mr, 0, 7); x.fill(); });
    peaks(x, W, H, { seed: 5, base: gy * .84, amp: gy * (small ? .3 : .42), min: gy * .3, floor: gy, scale: small ? 210 : 330, dark: [72, 88, 138], lit: [240, 228, 234], haze: [168, 138, 160] });

    /* the hill: houses stacked up both shoulders, deodar forest in the middle */
    function bump(a, c, w) { var u = (a - mid - c * k) / (w * k); return Math.exp(-u * u); }
    function town(a) { return Math.max(bump(a, -520, 360), bump(a, 590, 380), .3 * bump(a, 30, 260)); }
    function f1(a) { return gy - 40 - (small ? .85 : 1) * (238 * bump(a, -520, 340) + 212 * bump(a, 600, 350) + 150 * bump(a, 20, 230)) + Math.sin(a * .013) * 7 + Math.sin(a * .041) * 3; }
    hill(x, W, H, f1, grad(x, 0, gy - 220, 0, gy, ["#4a5c92", "#2a3b6c", "#1d2b54"]));
    for (var row = 0; row < 8; row++) {
      var d = row / 7, s = (12 + d * 13) * (small ? .72 : 1);
      if (row) { hill(x, W, H, f1, "rgba(56,72,126,.055)"); }
      for (i = 0; i < W / (24 + d * 12); i++) { var cx = R() * W, cy = f1(cx); if (R() > town(cx) * .72) { conifer(x, cx, cy + 6 + d * (gy - cy) + R() * 10, 18 + d * 22 + R() * 14, { c: ["#13224a", "#1c3158", "#294369"], tier: 6, dense: 1.15, w: .28, snow: "rgba(214,228,250,.55)", sn: .3 }); } }
      for (var hx = -20 + R() * 20; hx < W + 20; hx += s * (1.65 + R() * 1.1)) { if (R() < town(hx) * 1.1 - .06) { house(x, hx, f1(hx) + 15 + d * (gy - f1(hx) - 6) + R() * 5, s, R); } }
    }
    hill(x, W, H, function (a) { return gy - 26 + Math.sin(a * .02) * 4; }, "rgba(17,27,58,.55)");

    /* the Ridge: an open square under snow */
    x.fillStyle = grad(x, 0, gy - 8, 0, H, ["#a9bbdd", "#d3dff2", "#c2d3ec", "#8fabd2"]); x.fillRect(0, gy - 8, W, H - gy + 8);
    var libX = small ? -70 : mid - 600, chX = small ? mid - 62 : mid - 105, chS = small ? .8 : 1.12, shX = small ? W + 20 : mid + 300;
    [[chX + 40 * chS, 130], [chX + 202 * chS, 190], [libX + 110, 170], [shX + 60, 130], [shX + 200, 130]].forEach(function (p) { x.save(); x.translate(p[0], gy + 6); x.scale(1, .3); halo(x, 0, 0, p[1] * (small ? .8 : 1), .75); x.restore(); });
    x.fillStyle = "rgba(38,54,98,.34)"; [[libX - 8, 232 * (small ? .8 : 1.05)], [chX - 6, 330 * chS], [shX - 6, 284]].forEach(function (p) { x.beginPath(); x.ellipse(p[0] + p[1] / 2, gy + 3, p[1] / 2 + 14, 9, 0, 0, 7); x.fill(); });
    library(x, L, libX, gy, small ? .8 : 1.05); if (!small) { shops(x, L, shX, gy, 1.04); } church(x, L, chX, gy, chS);
    /* lights strung over the square, from the tower to the roofs either side */
    var tip = [chX + (small ? 0 : 36 * chS), gy - 204 * chS];
    if (!small) { fairy(L, libX + 190, gy - 150, tip[0] - 38 * chS, tip[1], 26, 15, 2, x); fairy(L, chX + 88 * chS, tip[1], shX + 40, gy - 150, 46, 15, 2, x); fairy(L, shX + 270, gy - 140, mid + Math.max(720, W / 2 + 20), gy - 210, 24, 15, 2, x); fairy(L, mid - Math.max(760, W / 2 + 20), gy - 220, libX + 30, gy - 150, 26, 15, 2, x); }
    else { fairy(L, -10, gy - 190, tip[0], tip[1], 30, 14, 1.7, x); }
    /* lamp posts */
    (small ? [mid + 118] : [mid - 385, mid + 268, mid + 640, mid - 660]).forEach(function (p) { var b = gy + (small ? 22 : 26), h = small ? 84 : 112; x.fillStyle = "rgba(38,54,98,.3)"; x.beginPath(); x.ellipse(p, b, 14, 3, 0, 0, 7); x.fill(); x.fillStyle = "#171b2a"; x.fillRect(p - 1.7, b - h, 3.4, h); x.fillRect(p - 5, b - 7, 10, 7); x.fillRect(p - 3, b - h * .55, 6, 4); x.fillRect(p - 9, b - h + 5, 18, 2); halo(x, p, b - h - 8, 58, .9); poly(x, "#ffe9ae", [p - 5, b - h, p - 7, b - h - 15, p + 7, b - h - 15, p + 5, b - h]); poly(x, "#171b2a", [p - 9, b - h - 15, p, b - h - 24, p + 9, b - h - 15]); lie(x, p - 9, b - h - 17, p + 9, b - h - 17, 6, R); wreath(x, p, b - h + 18, 6); x.save(); x.translate(p, b); x.scale(1, .25); halo(x, 0, 0, 90, .8); x.restore(); });
    /* footprints */
    for (i = 0; i < (small ? 26 : 90); i++) { var fx = (i % 45) / 45 * W + R() * 8, fy = gy + (small ? 60 : 44) + Math.sin(i * .2) * 12 + (i % 2) * 5 + (i > 44 ? 52 : 0); x.fillStyle = "rgba(92,116,166,.32)"; x.beginPath(); x.ellipse(fx, fy, 3.4, 1.5, .2, 0, 7); x.fill(); }

    /* the big deodars at the edges and the Christmas tree on the square */
    var DK = ["#06140f", "#0c241a", "#163a28"];
    (small ? [[W + 16, 190, 26]] : [[W * .01, 430, 20], [W * .065, 250, 34], [W * .945, 280, 34], [W * .998, 450, 20]]).forEach(function (e) { conifer(x, e[0], H - e[2], e[1], { c: DK, w: .29, dense: 1.5, snow: "rgba(236,243,255,.92)", sn: .34 }); });
    var tx0 = small ? 66 : mid - 250, th = small ? 214 : 300, tb = gy + (small ? 46 : 58);
    x.fillStyle = "rgba(60,84,130,.4)"; x.beginPath(); x.ellipse(tx0, tb, th * .3, 8, 0, 0, 7); x.fill(); halo(x, tx0, tb - th * .4, th * .8, .32); x.save(); x.translate(tx0, tb); x.scale(1, .3); halo(x, 0, 0, th * .7, .9); x.restore();
    conifer(x, tx0, tb, th, { c: ["#0d3222", "#185338", "#2f7a4c"], w: .32, dense: 1.9, snow: "rgba(255,255,255,.75)", sn: .13 });
    var tw = [0, 1, 2].map(function (n) { return canvas(box, "xm-tw t" + n, W, H); }), N = small ? 56 : 105;
    L.forEach(function (l, n) { bulb(tw[n % 3], l[0], l[1], l[2] * (small ? .8 : 1), l[3]); });
    for (i = 0; i < N; i++) {
      var q = Math.sqrt((i + .5 + R()) / (N + 1)), a1 = ((i * .618034 + R() * .5) % 1 * 2 - 1) * .86, ty = tb - th * .1 - (1 - q) * th * .8, bx = tx0 + a1 * q * th * .3; ty += Math.abs(a1) * th * .05;
      if (i % 5 === 2) { ball(x, bx, ty, th * .017 + 1, i % 2 ? "#ffd98a" : "#ef5a4c", i % 2 ? "#9a6412" : "#6d0f16"); } else { bulb(tw[i % 3], bx, ty, small ? 1.6 : 2, i % 4 === 1 ? RED : WARM); }
    }
    return { gy: gy, small: small, mid: mid, tree: [tx0, tb - th * .985, th], base: tb };
  }

  /* ---------- the people on the Ridge ---------- */
  /* o: x, s (size), coat, trim, hat (topi, cap, shawl, hair), hc (hat colour), skin, pose (sing, cup, wave, down, hold), flip */
  function person(o) {
    var C = o.coat, sk = o.skin || "#b97a52", d = "#1a1420", a = o.pose || "down", h = "";
    var arms = { sing: "M-11 -54 Q-15 -40 -5 -39 M11 -54 Q15 -40 5 -39", cup: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q17 -44 9 -43", wave: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q21 -60 21 -73", hold: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q18 -46 20 -34", down: "M-11 -54 Q-16 -42 -12 -30 M11 -54 Q16 -42 12 -30" }[a];
    if (o.hat === "topi") { h = '<path d="M-10 -77 L-9 -89 Q0 -92 9 -89 L10 -77 Q0 -80 -10 -77z" fill="#8d8f98"/><path d="M-10.2 -76.5 L-9.6 -84 Q0 -87.5 9.6 -84 L10.2 -76.5 Q0 -79.5 -10.2 -76.5z" fill="' + (o.hc || "#b3202c") + '"/><path d="M-9 -79.5 l2 -2.5 l2 2 l2 -2.5 l2 2 l2 -2 l2 2 l2 -2 l2 2.5 l2 -1.8" stroke="#ffd877" stroke-width="1.1" fill="none"/>'; }
    if (o.hat === "cap") { h = '<path d="M-10 -76 C-11 -92 11 -92 10 -76z" fill="' + (o.hc || "#c9202c") + '"/><path d="M-11 -79 h22 v4.5 h-22z" fill="#fff" rx="2"/><circle cx="0" cy="-90" r="3.6" fill="#fff"/>'; }
    if (o.hat === "hair") { h = '<path d="M-10 -72 C-12 -90 12 -90 10 -72 C8 -80 2 -82 -3 -81 C-7 -80 -9 -77 -10 -72z" fill="#1c1214"/>'; }
    var back = o.hat === "shawl" ? '<path d="M-12 -62 C-16 -92 16 -92 12 -62z" fill="' + (o.hc || "#d9762f") + '"/>' : o.long ? '<path d="M-11 -58 C-13 -88 13 -88 11 -58z" fill="#1c1214"/>' : "";
    if (o.hat === "shawl") { h = '<path d="M-10 -70 C-12 -89 12 -89 10 -70 C8 -80 3 -83 0 -83 C-3 -83 -8 -80 -10 -70z" fill="' + (o.hc || "#d9762f") + '"/>'; }
    return '<g transform="translate(' + o.x + " " + (o.y || 0) + ") scale(" + (o.flip ? -o.s : o.s) + " " + o.s + ')"><ellipse cy="0" rx="17" ry="3" fill="#2f4478" opacity=".35"/><g class="xm-p" style="animation-delay:' + -(o.x % 7) * .37 + 's">' +
      '<path d="M-9 -16 h7 v14 h-8z M2 -16 h7 l1 14 h-8z" fill="#2b2a38"/><path d="M-11 -4 h9.5 v4 h-10z M1.5 -4 h9.5 l.5 4 h-10z" fill="' + d + '"/>' + back +
      '<path d="M-15 -13 C-16 -38 -14 -58 -7 -63 H7 C14 -58 16 -38 15 -13 Q0 -8 -15 -13z" fill="' + C + '"/><path d="M4 -62 C13 -56 16 -38 15 -13 Q9 -10.5 4 -10z" fill="#0b0d22" opacity=".2"/><path d="M-15 -17 Q0 -12 15 -17 L15 -13 Q0 -8 -15 -13z" fill="' + o.trim + '"/>' + (o.shawl ? '<path d="M-13 -56 L12 -30 L8 -22 L-15 -44z" fill="' + o.shawl + '"/><path d="M-14 -49 L10 -26" stroke="#fff3df" stroke-width="1.2" stroke-dasharray="2 2"/>' : '<path d="M0 -60 V-13" stroke="#0b0d22" stroke-width="1" opacity=".35"/>') +
      '<path d="' + arms + '" stroke="' + C + '" stroke-width="7.5" fill="none" stroke-linecap="round"/>' +
      '<circle cy="-72" r="9.6" fill="' + sk + '"/><path d="M4 -80.5 A9.6 9.6 0 0 1 4 -63.5 A13 13 0 0 0 4 -80.5z" fill="#4a2010" opacity=".25"/><path d="M-8 -63 Q0 -57 8 -63 L8.5 -58 Q0 -52 -8.5 -58z" fill="' + (o.scarf || o.trim) + '"/>' +
      '<circle cx="-3.3" cy="-73" r="1.1" fill="' + d + '"/><circle cx="3.3" cy="-73" r="1.1" fill="' + d + '"/>' + (a === "sing" ? '<ellipse class="xm-mo" cy="-67.5" rx="1.9" ry="2.4" fill="#5a1717"/>' : '<path d="M-2.8 -68.6 Q0 -66 2.8 -68.6" stroke="#5a1717" stroke-width="1.1" fill="none" stroke-linecap="round"/>') + '<circle cx="-5.5" cy="-69.5" r="1.6" fill="#e0675c" opacity=".5"/><circle cx="5.5" cy="-69.5" r="1.6" fill="#e0675c" opacity=".5"/>' + h +
      (a === "sing" ? '<path d="M-8.5 -45 L0 -42 L8.5 -45 V-35 L0 -32 L-8.5 -35z" fill="#a81824"/><path d="M-7.5 -45.5 L0 -43 L7.5 -45.5" stroke="#fff" stroke-width="1.6" fill="none"/>' : a === "cup" ? '<path d="M6 -48 h6 l-1 8 h-4z" fill="#e7c38f"/><path d="M6.3 -46 h5.4 l-.7 5.5 h-4z" fill="#a4602f"/>' : a === "wave" ? '<circle cx="21" cy="-76" r="3.6" fill="#20372c"/>' : '<circle cx="-12" cy="-28" r="3.4" fill="#20372c"/><circle cx="' + (a === "hold" ? "20" : "12") + '" cy="' + (a === "hold" ? "-31" : "-28") + '" r="3.4" fill="#20372c"/>') + "</g></g>";
  }
  function svg(w, h, s) { return '<svg viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>"; }
  var FOLK = {
    choir: [190, 84, svg(190, 84, person({ x: 24, y: 72, s: .7, coat: "#7a2f4a", trim: "#e2ab45", hat: "shawl", hc: "#e0a03a", pose: "sing" }) + person({ x: 60, y: 72, s: .74, coat: "#2f5b4a", trim: "#d9c6a0", hat: "topi", skin: "#a9683f", pose: "sing" }) + person({ x: 130, y: 72, s: .74, coat: "#3a4d7c", trim: "#e2ab45", hat: "topi", hc: "#1f7a55", pose: "sing" }) + person({ x: 166, y: 72, s: .7, coat: "#a5392f", trim: "#fff3df", hat: "hair", long: 1, pose: "sing", skin: "#c98d62" }) + person({ x: 82, y: 79, s: .5, coat: "#d99a35", trim: "#fff3df", hat: "cap", pose: "sing", skin: "#c98d62" }) + person({ x: 108, y: 79, s: .48, coat: "#2f7377", trim: "#fff3df", hat: "cap", hc: "#2f7a55", pose: "sing" }))],
    snowman: [170, 96, svg(170, 96, person({ x: 24, y: 88, s: .6, coat: "#c9463f", trim: "#fff3df", hat: "cap", hc: "#2f7a55", pose: "wave", skin: "#c98d62" }) +
      '<ellipse cx="84" cy="89" rx="34" ry="5" fill="#2f4478" opacity=".32"/><circle cx="84" cy="70" r="21" fill="url(#xStone)"/><circle cx="84" cy="42" r="15" fill="url(#xStone)"/><circle cx="84" cy="22" r="11" fill="url(#xStone)"/><path d="M70 44 L50 32 M54 34 l-4 -7 M98 44 L118 30 M113 33 l5 -9" stroke="#4b2b16" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M73 14 L74.5 2 Q84 -2 93.5 2 L95 14 Q84 9 73 14z" fill="#8d8f98"/><path d="M72.5 15 L73.5 6 Q84 2 94.5 6 L95.5 15 Q84 11 72.5 15z" fill="#1f7a55"/><path d="M74 11 l3 -3 l3 2 l3 -3 l3 2.5 l3 -2.5 l3 3 l2.5 -1.5" stroke="#ffd877" stroke-width="1.3" fill="none"/><circle cx="80" cy="20" r="1.5" fill="#141018"/><circle cx="88" cy="20" r="1.5" fill="#141018"/><path d="M84 23 L98 26 L84 27z" fill="#f08a2f"/><path d="M74 30 Q84 36 94 30 L95 35 Q84 41 73 35z" fill="#c9202c"/><path d="M90 35 l5 16 l-6 1 l-3 -15z" fill="#a81824"/><circle cx="84" cy="46" r="1.6" fill="#141018"/><circle cx="84" cy="53" r="1.6" fill="#141018"/>' +
      person({ x: 142, y: 88, s: .66, coat: "#3b6ea5", trim: "#fff3df", hat: "cap", hc: "#e2a02f", pose: "wave", flip: 1 }))],
    family: [190, 104, svg(190, 104, person({ x: 30, y: 96, s: .92, coat: "#5a4636", trim: "#2b2430", shawl: "#b9a88a", hat: "topi", skin: "#a9683f", pose: "hold" }) + person({ x: 62, y: 98, s: .58, coat: "#d9518a", trim: "#fff3df", hat: "cap", hc: "#fff3df", pose: "wave", skin: "#c98d62" }) + person({ x: 98, y: 96, s: .88, coat: "#1f6a6a", trim: "#e2ab45", shawl: "#c9463f", hat: "shawl", hc: "#c9463f", pose: "cup" }) +
      /* a Himalayan sheepdog */
      '<ellipse cx="154" cy="97" rx="24" ry="3.5" fill="#2f4478" opacity=".32"/><path class="xm-tail" d="M133 78 Q122 74 124 62" stroke="#2b1d18" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M132 74 C140 66 156 68 164 70 C172 72 172 86 166 88 L166 97 h-6 l-1 -9 h-15 l-1 9 h-6 C134 92 130 84 132 74z" fill="#2b1d18"/><path d="M162 72 C160 58 172 54 178 60 C181 63 187 66 186 70 C184 75 176 74 172 78z" fill="#3a2820"/><path d="M165 60 l-4 9 l7 0z" fill="#1c1210"/><circle cx="176" cy="64" r="1.3" fill="#ffd9a0"/><circle cx="186" cy="68" r="1.8" fill="#0c0808"/><path d="M160 74 q7 7 13 3" stroke="#c9202c" stroke-width="3.4" fill="none"/><circle cx="168" cy="79" r="2" fill="#ffd877"/><path d="M144 88 q6 4 14 0 l-1 -6 h-12z" fill="#c9a27a"/>')],
    chai: [200, 142, svg(200, 142, '<ellipse cx="104" cy="133" rx="84" ry="6" fill="#2f4478" opacity=".34"/><circle cx="99" cy="70" r="66" fill="url(#xLamp)" opacity=".55"/>' + person({ x: 96, y: 126, s: .92, coat: "#6b4a34", trim: "#2b2430", shawl: "#8d8f98", hat: "topi", hc: "#1f7a55", skin: "#a9683f", pose: "cup" }) +
      '<path d="M40 40 V132 M158 40 V132" stroke="#4a2c1c" stroke-width="5"/>' +
      '<path d="M34 88 H164 V126 H34z" fill="#7d4327"/><path d="M34 100 H164 M34 113 H164" stroke="#4a2412" stroke-width="1.4"/><path d="M30 83 H168 V90 H30z" fill="#a5622f"/><path d="M58 94 H140 V120 H58z" fill="#2a1610"/><text x="99" y="114" text-anchor="middle" font-family="Playball,cursive" font-size="22" fill="#ffe3a1" translate="no">Chai</text>' +
      '<path d="M46 83 C43 70 50 63 58 63 C66 63 73 70 70 83z" fill="url(#xBlack)"/><path d="M69 76 q8 -2 9 -10" stroke="#262c35" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 64 Q58 50 66 64" stroke="#66707c" stroke-width="2.4" fill="none"/><circle cx="58" cy="62" r="2.4" fill="#e2ab45"/>' +
      [122, 134, 146].map(function (c) { return '<path d="M' + c + ' 73 h8 l-1.2 10 h-5.6z" fill="#e7c38f"/><path d="M' + (c + .5) + ' 76 h7 l-.9 6.5 h-5.2z" fill="#a4602f"/>'; }).join("") +
      '<circle cx="52" cy="128" r="11" fill="none" stroke="#2b1a12" stroke-width="4"/><circle cx="146" cy="128" r="11" fill="none" stroke="#2b1a12" stroke-width="4"/>' +
      [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<path d="M' + (38 + i * 17.7) + " 22 h17.7 L" + (28 + (i + 1) * 20.3) + " 46 q-10.15 8 -20.3 0z" + '" fill="' + (i % 2 ? "#fff3df" : "#c9343a") + '"/>'; }).join("") +
      '<path d="M34 24 C32 14 48 16 58 13 C76 8 92 15 108 12 C128 8 146 14 158 14 C170 15 168 26 160 25 C148 30 138 23 124 27 C108 31 96 24 82 27 C66 31 54 24 34 24z" fill="url(#xStone)"/>' + person({ x: 184, y: 136, s: .86, coat: "#32466f", trim: "#e2ab45", hat: "hair", pose: "cup", flip: 1, skin: "#c98d62", scarf: "#c9202c" }))]
  };

  /* ---------- the scene above the footer ---------- */
  var foot = $("footer.ft") || $("footer"), sc, art, treeStar;
  /* what is inside each gift */
  var INSIDE = [
    ["himalayan-escape", "Shimla under snow, with houses stacked up the hillside", "A white Christmas in Shimla", "The toy train really does climb to Shimla, through more than a hundred tunnels. In a good winter there is snow at the top.", "See the Himalayan Foothills: Rishikesh to Shimla", "himalayan-escape"],
    ["kashmir", "Wooden houseboats on Dal Lake below snowy mountains", "A houseboat on Dal Lake", "Spend a winter night on a carved wooden houseboat in Srinagar, then go up to the snow at Gulmarg.", "See the Kashmir tour", "kashmir"],
    ["goa", "Palm trees along a beach in Goa", "Christmas by the sea in Goa", "Paper stars hang outside the houses, churches fill for midnight mass, and the beach is warm on Christmas morning.", "See the Goa tour", "goa"]
  ];
  function words() {
    var y = now.getFullYear(), d = Math.round((new Date(y, 11, 25) - new Date(y, now.getMonth(), now.getDate())) / 864e5), m = now.getMonth(), r = " There are three gifts under the tree: tap one to open it.";
    if (m === 0 || m === 11 && d < -1) { return ["Happy New Year from Lyamii", "Up in Shimla, the lights are still on along the Ridge." + r]; }
    return ["Merry Christmas from Lyamii", (d === 1 ? "Christmas is tomorrow, and Shimla is singing in the snow." : d > 1 && d < 25 ? "Christmas is " + d + " days away, and Shimla is singing in the snow." : "Shimla is singing in the snow, outside Christ Church on the Ridge.") + r];
  }
  if (foot) { scene(); }
  function scene() {
    var t = words(), i;
    sc = document.createElement("section"); sc.className = "xm-scene"; sc.setAttribute("aria-label", t[0]);
    sc.innerHTML = '<div class="xm-stage"><div class="xm-art" aria-hidden="true"></div><div class="xm-tstar" aria-hidden="true">' + lantern("xl9", "#ffd26a", "#f0a030", "#b8641a") + '</div>' +
      '<div class="xm-folk" aria-hidden="true">' + Object.keys(FOLK).map(function (k) { return '<div class="xm-f ' + k + '">' + FOLK[k][2] + (k === "chai" ? '<div class="xm-steam"><i></i><i></i><i></i><i></i></div>' : "") + "</div>"; }).join("") + "</div>" +
      '<div class="xm-msg"><p class="xm-t">' + t[0] + '</p><p class="xm-s">' + t[1] + '</p></div><div class="xm-gifts"></div>' +
      '<div class="xm-card" role="region" aria-live="polite" aria-label="Gift" hidden></div><button type="button" class="xm-off"></button></div><div class="xm-gar2 on-sc" aria-hidden="true"></div><div class="xm-edge" aria-hidden="true"></div>';
    foot.parentNode.insertBefore(sc, foot);
    art = $(".xm-art", sc); treeStar = $(".xm-tstar", sc);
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
    /* paint shortly before it is needed, and rest while it is off screen */
    if (!window.IntersectionObserver) { compose(); return; }
    var near = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near.disconnect(); window.requestIdleCallback ? requestIdleCallback(compose, { timeout: 1200 }) : compose(); } }, { rootMargin: "1400px 0px" }); near.observe(sc);
    new IntersectionObserver(function (es) { sc.classList.toggle("xm-idle", !es[0].isIntersecting); }).observe(sc);
  }
  var drawn = 0;
  function compose() {
    var st = $(".xm-stage", sc), W = st.clientWidth, H = st.clientHeight; if (drawn === W) { return; } drawn = W;
    var p = paint(art, W, H), m = p.mid, sm = p.small, i;
    treeStar.style.cssText = "left:" + p.tree[0] + "px;top:" + p.tree[1] + "px;width:" + p.tree[2] * .15 + "px";
    /* each group: left edge, where its feet stand, size (null: no room for it on a phone) */
    var at = sm ? { choir: [W - 172, 48, .86], snowman: [W - 166, 118, .92], family: null, chai: null } : { choir: [m - 6, 56, 1.12], snowman: [m + 176, 116, 1.06], family: [m - 610, 116, 1.06], chai: [m + 366, 96, 1.08] };
    Object.keys(FOLK).forEach(function (k) {
      var e = $(".xm-f." + k, sc), a = at[k], F = FOLK[k]; e.hidden = !a; if (!a) { return; }
      e.style.cssText = "left:" + a[0] + "px;width:" + F[0] * a[2] + "px;height:" + F[1] * a[2] + "px;top:" + (p.gy + a[1] - F[1] * a[2] + 6) + "px";
    });
    var gs = sm ? [[14, 88, 60], [82, 100, 60], [150, 92, 60]] : [[-128, 42, 74], [-34, 60, 78], [62, 44, 70]];
    sc.querySelectorAll(".xm-gift").forEach(function (b, n) { i = gs[n]; b.style.cssText = "left:" + (sm ? i[0] : p.tree[0] + i[0]) + "px;width:" + i[2] + "px;top:" + (p.base + i[1] - (sm ? 46 : 0) - i[2] * 1.12) + "px"; });
    $(".xm-edge", sc).innerHTML = drift(W, 0, 24, 77).replace(/#f7fbff|#fff(?!f)/g, "#8fabd2").replace("#a9c3df", "#7f9cc6");
  }
  trims();

  /* ---------- falling snow: one canvas inside the hero, one inside the footer, nothing in between ---------- */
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
  var goldS = sprite("255,214,120", 1), fields = [], raf = 0, last = 0;
  var sky = deco(document.body, "div", "xm-sky");
  function field(box, height) {
    var cv = deco(box, "canvas", "xm-snow"), f = { cv: cv, cx: cv.getContext("2d"), box: box, height: height, flakes: [], sparks: [], rows: [], on: !window.IntersectionObserver, checked: 0 };
    if (window.IntersectionObserver) { new IntersectionObserver(function (es) { f.on = es[es.length - 1].isIntersecting; run(); }).observe(cv); }
    fields.push(f); return f;
  }
  var top_ = hero && field(sky, function () { var h = heroEnd(); sky.style.height = h + "px"; return h; });
  var low_ = sc && field(sc, function () { return sc.offsetHeight + foot.offsetHeight; });
  function size() {
    fields.forEach(function (f) {
      var W = f.box.clientWidth, H = f.height(); if (f.W === W && f.H === H || !W || !H) { return; }
      var d = innerWidth < 760 ? 1 : Math.min(1.25, DPR), want = Math.min(innerWidth < 760 ? 80 : 190, Math.round(W * H / 8200));
      f.W = W; f.H = H; f.d = d; f.cv.width = W * d; f.cv.height = H * d; f.cv.style.width = W + "px"; f.cv.style.height = H + "px";
      while (f.flakes.length < want) {
        var n = f.flakes.length, z = n % 19 === 7 ? 1.9 : Math.pow(Math.random(), 1.7);
        f.flakes.push({ x: Math.random() * W, y: Math.random() * H, z: z, r: z > 1.5 ? 9 + Math.random() * 7 : 1.1 + z * 3.1, v: 20 + z * 58, p: Math.random() * 6.3, a: z > 1.5 ? .3 : .5 + z * .45 });
      }
      f.flakes.length = want;
    });
  }
  /* some heroes are pale: look at what lies behind each band of the hero, and use cooler flakes there */
  function sample(f, t) {
    if (f !== top_ || t - f.checked < 900) { return; } f.checked = t;
    for (var i = 0; i < 8; i++) { var y = f.H * (i + .5) / 8 - scrollY; if (y > 0 && y < innerHeight) { f.rows[i] = isLight(document.elementFromPoint(f.W * .03, y)); } }
  }
  function draw(t) {
    raf = 0; var go = moving() && !document.hidden, d = Math.min(.05, (t - last) / 1000 || 0);
    if (go && t - last < 30) { raf = requestAnimationFrame(draw); return; }   /* about 30 frames a second is plenty for snow and keeps scrolling smooth */
    last = t; var any = false, wind = Math.sin(t / 5300) * 16 + Math.sin(t / 1900) * 7;
    fields.forEach(function (f) {
      var cx = f.cx, W = f.W, H = f.H;
      if (!go) { cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, f.cv.width, f.cv.height); f.sparks = []; return; }
      if (!f.on || !W) { return; } any = true; sample(f, t);
      cx.setTransform(f.d, 0, 0, f.d, 0, 0); cx.clearRect(0, 0, W, H);
      f.flakes.forEach(function (k) {
        k.p += d * (1.1 - k.z * .3); k.y += k.v * d; k.x += (wind * (.4 + k.z) + Math.sin(k.p) * 13) * d;
        if (k.y > H + 18) { k.y = -16; k.x = Math.random() * W; }
        if (k.x > W + 18) { k.x = -16; } else if (k.x < -18) { k.x = W + 16; }
        var li = f.rows[Math.max(0, Math.min(7, k.y / H * 8 | 0))]; cx.globalAlpha = k.a * (li ? .6 : 1) * Math.min(1, Math.max(0, (H - k.y) / 50));   /* they melt just before the edge */
        cx.drawImage((li ? S.l : S.d)[k.z > 1.5 ? 1 : 0], k.x - k.r, k.y - k.r, k.r * 2, k.r * 2);
      });
      f.sparks = f.sparks.filter(function (s) {
        s.l -= d; s.vy += s.g * d; s.x += s.vx * d; s.y += s.vy * d; s.a += d * 7; if (s.l <= 0) { return false; }
        cx.globalAlpha = Math.min(1, s.l * 1.5);
        if (s.star) { var r = s.star * (.6 + .4 * Math.sin(s.a * 3)); cx.drawImage(s.w ? S.d[1] : goldS, s.x - r * 2.4, s.y - r * 2.4, r * 4.8, r * 4.8); }
        else { cx.fillStyle = s.c; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a); cx.scale(1, Math.cos(s.a * 1.7)); cx.fillRect(-4, -2.5, 8, 5); cx.restore(); }
        return true;
      });
      cx.globalAlpha = 1;
    });
    if (any) { raf = requestAnimationFrame(draw); }
  }
  function dust(x, y, n, sp, white) { for (var i = 0; i < n; i++) { top_.sparks.push({ x: x, y: y, vx: (Math.random() - (white ? .5 : .7)) * sp, vy: white ? -Math.random() * sp * .5 : (Math.random() - .5) * sp, g: white ? 90 : 34, a: Math.random() * 6, l: white ? .5 + Math.random() * .5 : .7 + Math.random() * 1.3, star: 1.4 + Math.random() * 2.8, w: white }); } }
  function burst(x, y) {
    if (!low_) { return; } var c = ["#ffd877", "#e8413f", "#2f9a63", "#fff3d6"], o = low_.cv.getBoundingClientRect(), i; x -= o.left; y -= o.top;
    for (i = 0; i < 46; i++) { low_.sparks.push({ x: x, y: y, vx: (Math.random() - .5) * 460, vy: -120 - Math.random() * 340, g: 430, a: Math.random() * 6, l: 1 + Math.random() * .8, c: c[i % 4] }); }
    for (i = 0; i < 26; i++) { low_.sparks.push({ x: x, y: y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 260, g: 120, a: Math.random() * 6, l: 1 + Math.random(), star: 2 + Math.random() * 4 }); }
  }
  var ready = false;   /* the page itself loads first; snow starts just after */
  function run() { if (ready && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  var rz, rw = innerWidth;
  addEventListener("resize", function () {
    if (innerWidth === rw) { return; } rw = innerWidth;   /* phones resize when the address bar hides: nothing to redraw */
    clearTimeout(rz); rz = setTimeout(function () { trims(); dress(); if (drawn) { compose(); } size(); run(); }, 180);
  });
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { clearTimeout(ro.t); ro.t = setTimeout(function () { size(); run(); }, 150); }); if (hero) { ro.observe(hero); } if (foot) { ro.observe(foot); } }
  document.addEventListener("visibilitychange", run);
  if (calm.addEventListener) { calm.addEventListener("change", run); }
  size();
  function begin() { setTimeout(function () { ready = true; run(); }, 700); }
  if (document.readyState === "complete") { begin(); } else { addEventListener("load", begin, { once: true }); }

  /* ---------- Santa crosses the hero once in a while and drops gifts on little parachutes ---------- */
  function parachute(n) {
    var c = [["#d3323a", "#fff3df"], ["#2f7a55", "#fff3df"], ["#e2a02f", "#fff3df"]][n];
    return '<svg class="xm-para" viewBox="0 0 60 60" aria-hidden="true"><path d="M4 26 L28 58 M17 26 L29 58 M43 26 L31 58 M56 26 L32 58" stroke="#f3e4cf" stroke-width=".9" fill="none"/><path d="M4 26 C4 -6 56 -6 56 26 Q49.5 20 43 26 Q36.5 20 30 26 Q23.5 20 17 26 Q10.5 20 4 26z" fill="' + c[1] + '"/><path d="M4 26 C4 12 14 3 30 2 C20 6 17 16 17 26 Q10.5 20 4 26z M30 2 C38 6 43 16 43 26 Q36.5 20 30 26z" fill="' + c[0] + '"/><path d="M56 26 C56 12 46 3 30 2 C40 5 47 14 48 22 Q52 21 56 26z" fill="#0b0d22" opacity=".18"/></svg><span class="xm-box">' + gift(n) + "</span>";
  }
  var dropped = 0;
  function drop(x, y) {
    var e = deco(sky, "div", "xm-drop", parachute(dropped++ % 3)), w = e.offsetWidth, h = e.offsetHeight, o = sky.getBoundingClientRect(), land = sky.offsetHeight - 6, pass = $(".jh-pass"), k = [], i, N = 24;
    var side = (Math.random() - .5) * 70; x = Math.max(8, Math.min(sky.clientWidth - w - 8, x - w / 2));
    if (pass) { var r = pass.getBoundingClientRect(); var e0 = x + side; if (e0 + w > r.left && e0 < r.right) { land = r.top - o.top - 2; side += Math.max(r.left + 14, Math.min(r.right - w - 14, e0)) - e0; } }
    var fall = Math.max(60, land - h - y), ms = 900 + fall * 9, open = Math.min(.16, 700 / ms), a;
    for (i = 0; i <= N; i++) { var p = i / N, q = p < open ? p * 1.15 : open * 1.15 + (p - open) * (1 - open * 1.15) / (1 - open); k.push({ transform: "translate(" + (x + side * p + Math.sin(p * 11) * 13 * (1 - p)).toFixed(1) + "px," + (y + fall * q).toFixed(1) + "px) rotate(" + (Math.cos(p * 11) * 9 * (1 - p)).toFixed(1) + "deg)" }); }
    a = e.animate(k, { duration: ms, fill: "forwards" });
    var ch = $(".xm-para", e); ch.animate([{ transform: "scale(.05,.2)", opacity: 0 }, { transform: "scale(.05,.2)", opacity: 0, offset: .35 }, { transform: "scale(1.12,1.06)", opacity: 1, offset: .8 }, { transform: "none", opacity: 1 }], { duration: 1100, fill: "backwards" });
    a.onfinish = function () {
      dust(x + side + w / 2, y + fall + h - 3, 14, 90, true);
      ch.animate([{ transform: "none", opacity: 1 }, { transform: "translate(16px,34px) scale(1.1,.12) rotate(14deg)", opacity: 0 }], { duration: 800, fill: "forwards", easing: "ease-in" });
      e.animate([{ opacity: 1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], { duration: 9000 }).onfinish = function () { e.remove(); };
    };
  }
  function fly() {
    if (!top_ || !top_.H || !moving() || document.hidden || scrollY > heroEnd() * .5 || $("dialog[open], .links.open") || !document.body.animate) { return; }
    var W = top_.W, e = deco(sky, "div", "xm-fly", SLEIGH), w = e.offsetWidth, y = W < 760 ? 92 : Math.max(96, Math.min(150, top_.H * .13)), k = [], i, N = 30, left = W < 760 ? 3 : 6, all = left;
    for (i = 0; i <= N; i++) { var p = i / N; k.push({ transform: "translate(" + (-w * 1.05 + p * (W + w * 1.2)).toFixed(0) + "px," + (y + Math.sin(p * 7.5) * 16 - p * 14).toFixed(1) + "px) rotate(" + (Math.cos(p * 7.5) * 4 - 2).toFixed(1) + "deg)" }); }
    var a = e.animate(k, { duration: Math.max(6500, Math.min(12000, W * 7.6)), easing: "linear" });
    var tail = setInterval(function () {
      if (!moving()) { a.cancel(); return; }
      var r = e.getBoundingClientRect(), o = sky.getBoundingClientRect(), x = r.left - o.left, b = r.top - o.top; if (top_.on) { dust(x + w * .03, b + r.height * .86, 2, 40); dust(x + w * .16, b + r.height * .9, 1, 30); }
      if (left && x + w * .1 > W * ((all - left + .5) / all)) { left--; drop(x + w * .1, b + r.height * .8); }
    }, 45);
    a.onfinish = a.oncancel = function () { clearInterval(tail); e.remove(); };
  }
  setTimeout(fly, 2200);
  setInterval(fly, 60000);
});
