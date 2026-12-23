/* Lyamii Christmas layer: snow, lights, Santa's sleigh, gifts and a snowy scene above the footer.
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

  /* ---------- artwork ---------- */
  var HAT = '<path d="M9 33 C11 14 27 3 43 8 C53 11 57 20 57 29 C52 23 47 22 45 24 C46 27 46 30 46 33z" fill="#d6323a"/>' +
    '<path d="M36 9 C44 13 47 21 46 33 L39 33 C41 24 40 16 36 9z" fill="#a81f2a"/>' +
    '<circle cx="57" cy="32" r="6" fill="#fffdf8"/><rect x="4" y="30" width="47" height="11" rx="5.5" fill="#fffdf8"/>' +
    '<path d="M9 38.5h36" stroke="#d5e0ea" stroke-width="2" stroke-linecap="round"/>';
  var BOW = '<svg viewBox="0 0 48 48"><path d="M22 24 L12 45 L19 41 L23 46 L26 27z M26 24 L36 45 L29 41 L25 46 L22 27z" fill="#b3222c"/>' +
    '<path d="M24 22 C15 5 2 8 4 19 C5 29 16 29 24 22z M24 22 C33 5 46 8 44 19 C43 29 32 29 24 22z" fill="#d6323a"/>' +
    '<path d="M22 21 C16 13 9 13 9 18 C10 23 16 23 22 21z M26 21 C32 13 39 13 39 18 C38 23 32 23 26 21z" fill="#8f1822"/>' +
    '<rect x="19" y="16" width="10" height="12" rx="4" fill="#ec5058"/></svg>';
  var HOLLY = '<svg viewBox="0 0 50 40" width="100%" height="100%"><path d="M25 27 C20 24 19 28 14 25 C13 20 8 22 3 15 C9 14 9 9 15 10 C18 6 23 11 25 27z" fill="#2f7d3a"/>' +
    '<path d="M25 27 C30 24 31 28 36 25 C37 20 42 22 47 15 C41 14 41 9 35 10 C32 6 27 11 25 27z" fill="#3f9a4a"/>' +
    '<circle cx="20" cy="29" r="5" fill="#d6323a"/><circle cx="30" cy="29" r="5" fill="#d6323a"/><circle cx="25" cy="35" r="5" fill="#b3222c"/><circle cx="18.6" cy="27.4" r="1.4" fill="#fff"/><circle cx="28.6" cy="27.4" r="1.4" fill="#fff"/></svg>';

  function gift(a, b, r) {
    return '<svg viewBox="0 0 80 88" aria-hidden="true"><path class="in" d="M40 30 L14 2 L26 6 L32 -8 L40 2 L48 -8 L54 6 L66 2z" fill="#ffe9a8" opacity=".9"/>' +
      '<rect x="8" y="36" width="64" height="50" rx="4" fill="' + a + '"/><rect x="8" y="36" width="64" height="8" fill="#000" opacity=".16"/><rect x="33" y="36" width="14" height="50" fill="' + r + '"/>' +
      '<g class="lid"><rect x="3" y="24" width="74" height="16" rx="4" fill="' + b + '"/><rect x="33" y="24" width="14" height="16" fill="' + r + '"/>' +
      '<path d="M40 24 C28 4 12 8 17 18 C20 24 32 25 40 24z M40 24 C52 4 68 8 63 18 C60 24 48 25 40 24z" fill="' + r + '"/><path d="M36 22 C29 12 21 12 23 17 C25 21 31 22 36 22z M44 22 C51 12 59 12 57 17 C55 21 49 22 44 22z" fill="#000" opacity=".22"/><circle cx="40" cy="22" r="5" fill="' + r + '"/></g></svg>';
  }
  var GIFTS = [["#d6323a", "#e8525a", "#f3c65b"], ["#2f7d3a", "#3f9a4a", "#fff3d6"], ["#f0e3c8", "#fff6e2", "#d6323a"]];

  /* Santa's head, centred on 0,0; used in the sleigh and in the scene */
  function face() {
    return '<path d="M-17 2 C-20 24 -9 35 0 36 C9 35 20 24 17 2z" fill="#fffdf8"/><path d="M-10 20 Q-6 28 0 31 Q6 28 10 20" stroke="#d9e3ec" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M-14 -7 H14 V5 C14 13 7 16 0 16 S-14 13 -14 5z" fill="#f3c3a0"/>' +
      '<circle cx="-9" cy="6" r="3.6" fill="#ea8f83" opacity=".7"/><circle cx="9" cy="6" r="3.6" fill="#ea8f83" opacity=".7"/>' +
      '<circle cx="-5.6" cy="0" r="1.9" fill="#2a1a16"/><circle cx="5.6" cy="0" r="1.9" fill="#2a1a16"/>' +
      '<path d="M-9 -4.6 q3.4 -2.4 6 -.4 M9 -4.6 q-3.4 -2.4 -6 -.4" stroke="#fffdf8" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M-3.6 13.5 Q0 18.5 3.6 13.5z" fill="#a3383a"/><path d="M0 9 C-5 6.5 -11 9 -13 14 C-8 16 -3 14 0 11.5 C3 14 8 16 13 14 C11 9 5 6.5 0 9z" fill="#fffdf8" stroke="#d9e3ec" stroke-width=".7"/>' +
      '<circle cx="0" cy="6" r="3.4" fill="#e59880"/>';
  }
  function hatOn() { return '<path d="M-15 -8 C-13 -27 3 -36 18 -28 C26 -24 28 -16 28 -9 C24 -15 19 -17 15 -15 L15 -8z" fill="#d6323a"/><circle cx="28" cy="-7" r="5" fill="#fffdf8"/><rect x="-18" y="-13" width="36" height="9" rx="4.5" fill="#fffdf8"/>'; }

  function deer(x, cls, nose) {
    return '<g transform="translate(' + x + ' 0)"><g class="xm-deer ' + cls + '">' +
      '<path d="M22 66 L9 79 L13 91 M30 68 L24 82 L31 92" stroke="#6d4123" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M58 66 L72 74 L70 87 M52 68 L62 80 L56 91" stroke="#6d4123" stroke-width="4.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M15 55 C15 45 30 46 44 47 C53 47 57 40 61 31 L71 35 C70 48 69 59 62 66 C52 73 28 73 20 68 C16 65 15 60 15 55z" fill="#9a6337"/>' +
      '<path d="M24 68 C34 73 52 73 61 67 C52 65 34 63 24 68z" fill="#d6ab7c"/><path d="M16 52 q-7 -3 -6 -9 q6 1 9 6z" fill="#f0dcc0"/>' +
      '<path d="M59 33 C57 23 65 18 73 20 C80 22 88 27 89 31 C89 36 82 37 76 37 C69 39 62 40 59 33z" fill="#9a6337"/><path d="M61 23 q-8 -2 -10 -7 q8 -1 13 4z" fill="#7d4d29"/>' +
      '<circle cx="73" cy="26" r="1.8" fill="#20120a"/><circle cx="88.5" cy="31" r="' + (nose ? 4 : 2.4) + '" fill="' + (nose ? "#ff3b3b" : "#3a2214") + '"/>' + (nose ? '<circle cx="88.5" cy="31" r="9" fill="#ff5a4a" opacity=".3"/>' : "") +
      '<path d="M66 20 C62 12 62 6 66 0 M63.5 11 L56 6 M63.5 7 L70 3 M70 19 C70 12 74 8 80 5 M72 11 L71 4" stroke="#e6c896" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<path d="M57 42 L69 47" stroke="#d6323a" stroke-width="5" stroke-linecap="round"/><path d="M39 47 L39 71" stroke="#d6323a" stroke-width="3.6"/><circle cx="62" cy="49" r="3" fill="#f3c65b"/></g></g>';
  }
  var SLEIGH = '<svg viewBox="0 0 340 118">' +
    '<path d="M112 72 C150 66 190 64 316 56" stroke="#8b1f26" stroke-width="2" fill="none"/>' +
    /* sack and presents behind Santa */
    '<path d="M14 62 C4 34 20 20 36 24 C54 20 62 40 54 64z" fill="#8a5a30"/><path d="M27 25 q9 -10 18 0 q-9 6 -18 0z" fill="#a8713f"/><path d="M26 27 q10 5 20 0" stroke="#f3c65b" stroke-width="3" fill="none"/>' +
    '<rect x="3" y="42" width="18" height="20" rx="2" fill="#2f7d3a"/><path d="M12 42 V62" stroke="#f3c65b" stroke-width="4"/>' +
    /* Santa */
    '<path d="M54 74 C52 50 62 44 73 44 C85 44 94 54 94 74z" fill="#d6323a"/><path d="M83 56 L106 66" stroke="#b3222c" stroke-width="10" stroke-linecap="round"/><circle cx="109" cy="67" r="5.6" fill="#2b3a33"/>' +
    '<g transform="translate(76 32) scale(.8)">' + face() + hatOn() + '</g>' +
    /* sleigh */
    '<path d="M2 58 C2 50 12 50 14 57 C17 66 30 68 54 68 L94 68 C106 68 110 60 111 50 C112 42 124 41 125 50 C126 74 114 94 92 94 L32 94 C12 94 2 78 2 58z" fill="#b3222c"/>' +
    '<path d="M8 60 C12 74 30 75 54 75 L94 75 C108 75 115 67 118 54" stroke="#f3c65b" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M44 85 q8 -8 16 0 q8 -8 16 0" stroke="#f3c65b" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
    '<path d="M36 94 V106 M90 94 V106" stroke="#d99f2f" stroke-width="4"/><path d="M8 106 H112 C128 106 134 97 128 89" stroke="#f3c65b" stroke-width="4.6" fill="none" stroke-linecap="round"/>' +
    deer(134, "", false) + deer(232, "b", true) + '</svg>';

  /* ---------- lights under the header ---------- */
  var top = document.querySelector(".top");
  function lights() {
    if (!top) { return; }
    var box = top.querySelector(".xm-lights") || deco(top, "div", "xm-lights");
    var w = Math.max(320, top.clientWidth), n = Math.max(3, Math.round(w / 190)), s = w / n;
    var cols = ["#ff5a52", "#ffd36b", "#5fd37a", "#ffd36b", "#6fb7ff", "#ffd36b"], wire = "M0 0", out = "", k = 0;
    for (var i = 0; i < n; i++) {
      wire += " Q" + ((i + .5) * s).toFixed(1) + " 26 " + ((i + 1) * s).toFixed(1) + " 0";
      for (var j = 0; j < 5; j++) {
        var t = (j + .5) / 5, x = ((i + t) * s).toFixed(1), y = (2 * t * (1 - t) * 26).toFixed(1), c = cols[k % 6], rot = ((t - .5) * -24).toFixed(0);
        out += '<g class="b" style="--d:-' + ((k * 7 % 10) * .28).toFixed(2) + 's" transform="translate(' + x + " " + y + ") rotate(" + rot + ')"><circle class="g" cy="9" r="10" fill="' + c + '"/>' +
          '<path d="M0 3 C5 6 4.6 13 0 17 C-4.6 13 -5 6 0 3z" fill="' + c + '"/><ellipse cx="-1.3" cy="8" rx=".9" ry="2" fill="#fff" opacity=".8"/></g>' +
          '<rect x="' + (x - 2) + '" y="' + (y - 1) + '" width="4" height="5" rx="1" fill="#1d3a26"/>';
        k++;
      }
    }
    box.innerHTML = '<svg width="' + w + '" height="40"><path d="' + wire + '" fill="none" stroke="#2f6b40" stroke-width="2"/>' + out + "</svg>";
  }
  lights();
  /* near the top of a page only, so they never cover filter bars that stick below the header */
  function low() { de.classList.toggle("xm-low", scrollY > innerHeight * .7); }
  addEventListener("scroll", low, { passive: true }); low();

  var logo = document.querySelector(".top .logo");
  if (logo) {
    logo.insertAdjacentHTML("beforeend", '<svg class="xm-hat" viewBox="0 0 66 44" aria-hidden="true">' + HAT + "</svg>");
  }

  /* ---------- Mayu's Santa hat (the guide is drawn by js/guide.js) ---------- */
  function mayu() {
    var g = document.querySelector("#lg .lm-gaze"); if (!g) { return false; }
    if (g.querySelector(".xm-mhat")) { return true; }
    var n = document.createElementNS("http://www.w3.org/2000/svg", "g");
    n.setAttribute("class", "xm-mhat"); n.setAttribute("transform", "translate(48 7) scale(1.18)"); n.innerHTML = HAT;
    var eyes = g.querySelector(".lg-eyes"); g.insertBefore(n, eyes);
    return true;
  }
  if (!mayu()) {
    var tries = 0, iv = setInterval(function () { if (mayu() || ++tries > 40) { clearInterval(iv); } }, 300);
  }

  /* ---------- bows on tour cards, holly by headings ---------- */
  function dress() {
    document.querySelectorAll("a.has-cph").forEach(function (a, i) {
      if (a.dataset.xm) { return; }
      a.dataset.xm = 1;
      if (i % 3 === 0) { deco(a.querySelector(".cph") || a, "span", "xm-bow", BOW); }
    });
    document.querySelectorAll("main .sh h2").forEach(function (h) {
      if (h.dataset.xm) { return; }
      h.dataset.xm = 1;
      var s = document.createElement("span"); s.className = "xm-holly"; s.setAttribute("aria-hidden", "true"); s.innerHTML = HOLLY;
      h.insertBefore(s, h.firstChild);
    });
  }
  dress();
  var bag = document.querySelector(".sp-fab"); if (bag) { deco(bag, "span", "xm-bow", BOW); }
  var dt, main = document.querySelector("main");
  if (main) { new MutationObserver(function () { clearTimeout(dt); dt = setTimeout(dress, 120); }).observe(main, { childList: true, subtree: true }); }

  /* ---------- the scene above the footer ---------- */
  var foot = document.querySelector("footer.ft") || document.querySelector("footer");
  if (foot) { scene(); }
  function scene() {
    var stars = "", i;
    for (i = 0; i < 46; i++) { stars += '<circle cx="' + (i * 61.8 % 100).toFixed(1) + '%" cy="' + (i * 37.3 % 58).toFixed(1) + '%" r="' + (.7 + i % 3 * .45) + '" fill="#fff" style="--d:-' + (i % 9 * .5) + 's"/>'; }
    function pine(x, y, s) {
      return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M0 -70 L20 -36 H11 L28 -10 H15 L34 16 H-34 L-15 -10 H-28 L-11 -36 H-20z" fill="#1c4636"/><path d="M0 -70 L20 -36 Q10 -44 4 -38 Q-6 -46 -20 -36z M14 -16 L28 -10 Q14 -18 6 -11 Q-8 -20 -28 -10 L-13 -31 Q0 -24 14 -16z" fill="#eaf2fa"/><rect x="-4" y="16" width="8" height="12" fill="#4a3020"/></g>';
    }
    var pines = [[60, 214, 1], [128, 222, .72], [205, 206, .86], [1010, 208, .82], [1085, 220, 1.1], [1150, 212, .74], [290, 214, .56], [930, 214, .6]].map(function (p) { return pine(p[0], p[1], p[2]); }).join("");
    var hills = '<svg class="xm-hills" viewBox="0 0 1200 300" preserveAspectRatio="xMidYMax slice">' +
      '<path d="M-400 210 L-250 110 L-120 180 L40 70 L150 150 L270 40 L390 140 L500 80 L620 160 L760 30 L880 130 L990 60 L1110 150 L1240 80 L1400 160 L1600 100 V300 H-400z" fill="#4a6c95"/>' +
      '<path d="M270 40 L318 80 L296 74 L280 92 L262 72 L236 78z M760 30 L806 68 L784 66 L766 86 L748 64 L716 72z M40 70 L80 99 L60 96 L46 112 L30 92 L2 98z M990 60 L1032 90 L1010 88 L994 104 L978 84 L950 92z M500 80 L536 103 L516 102 L502 116 L488 98 L464 104z M1240 80 L1290 106 L1262 104 L1244 120 L1222 98 L1192 108z M-250 110 L-210 131 L-236 130 L-252 146 L-268 126 L-290 137z" fill="#eaf2fa"/>' +
      '<path d="M-400 230 C-100 180 200 200 420 222 S900 190 1200 212 S1500 200 1600 220 V300 H-400z" fill="#b9cfe4"/>' + pines +
      '<path d="M-400 262 C-150 228 60 226 330 246 S780 252 960 236 S1300 226 1600 250 V300 H-400z" fill="#eaf2fa"/></svg>';

    var bulbs = "", spots = [[80, 62], [62, 84], [94, 90], [76, 104], [48, 122], [84, 128], [112, 124], [64, 146], [98, 152], [36, 166], [72, 176], [122, 168], [106, 184], [52, 188]], bc = ["#ffd36b", "#ff5a52", "#8fd3ff"];
    spots.forEach(function (p, j) { bulbs += '<g class="b" style="--d:-' + (j * .37 % 2.6).toFixed(2) + 's"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="' + bc[j % 3] + '" opacity=".25"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + bc[j % 3] + '"/></g>'; });
    var tree = '<svg class="xm-tree" viewBox="0 0 160 230" aria-hidden="true"><ellipse cx="80" cy="222" rx="66" ry="7" fill="#9db7d0" opacity=".6"/><rect x="70" y="198" width="20" height="24" fill="#5b3b25"/>' +
      '<path d="M80 100 L146 204 Q113 214 80 204 Q47 214 14 204z" fill="#1f5e36"/><path d="M80 62 L130 152 Q105 162 80 152 Q55 162 30 152z" fill="#27713f"/><path d="M80 26 L116 102 Q98 111 80 102 Q62 111 44 102z" fill="#2f8449"/>' +
      '<path d="M52 86 Q84 96 104 78 M38 138 Q86 150 120 126 M24 190 Q90 200 136 178" stroke="#f3c65b" stroke-width="2.4" fill="none" opacity=".85"/>' +
      '<path d="M80 26 L95 58 Q88 52 82 60 Q74 52 65 58z" fill="#fff"/>' + bulbs +
      '<path d="M80 4 L86 19 L102 20 L90 30 L94 46 L80 37 L66 46 L70 30 L58 20 L74 19z" fill="#ffd36b"/></svg>';
    var santa = '<svg class="xm-santa" viewBox="0 0 150 172" aria-hidden="true"><ellipse cx="70" cy="165" rx="62" ry="6" fill="#9db7d0" opacity=".6"/>' +
      '<path d="M8 162 C-6 118 6 88 26 84 C48 82 62 122 54 162z" fill="#8a5a30"/><path d="M14 86 q12 -13 24 -1 q-10 8 -24 1z" fill="#a8713f"/><path d="M15 88 q12 6 24 0" stroke="#f3c65b" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<rect x="54" y="138" width="18" height="20" fill="#b3222c"/><rect x="80" y="138" width="18" height="20" fill="#b3222c"/><path d="M48 166 V158 Q48 152 56 152 H74 V166z M104 166 V158 Q104 152 96 152 H78 V166z" fill="#22302a"/>' +
      '<path d="M44 142 C38 98 52 70 76 70 C100 70 114 98 108 142z" fill="#d6323a"/><rect x="70" y="72" width="12" height="70" fill="#fffdf8"/><rect x="40" y="136" width="72" height="11" rx="5.5" fill="#fffdf8"/>' +
      '<path d="M43 114 H109 V124 H43z" fill="#22302a"/><rect x="67" y="111" width="18" height="16" rx="3" fill="none" stroke="#f3c65b" stroke-width="3.6"/>' +
      '<path d="M54 82 C40 88 34 98 34 106" stroke="#b3222c" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="33" cy="112" r="8.5" fill="#22302a"/><path d="M26 104 L42 107" stroke="#fffdf8" stroke-width="6" stroke-linecap="round"/>' +
      '<g class="xm-wave"><path d="M100 82 C114 78 122 66 124 54" stroke="#d6323a" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M116 55 L132 57" stroke="#fffdf8" stroke-width="7" stroke-linecap="round"/><circle cx="125" cy="44" r="9" fill="#22302a"/><circle cx="117" cy="42" r="4" fill="#22302a"/></g>' +
      '<g transform="translate(76 48) scale(1.18)">' + face() + hatOn() + "</g></svg>";

    var sc = document.createElement("section");
    sc.className = "xm-scene"; sc.setAttribute("aria-label", "Merry Christmas from Lyamii");
    sc.innerHTML = '<div class="xm-stage"><svg class="xm-stars" aria-hidden="true">' + stars + "</svg>" + hills.replace("<svg ", '<svg aria-hidden="true" ') +
      '<button type="button" class="xm-off"></button>' +
      '<div class="xm-msg"><p class="xm-t">Merry Christmas from Lyamii</p><p class="xm-s" aria-live="polite">Three gifts for you, straight from India. Tap one to open it.</p></div>' + tree + santa +
      '<div class="xm-gifts"></div></div><div class="xm-drip" aria-hidden="true"></div>';
    foot.parentNode.insertBefore(sc, foot);

    /* what is inside each gift: [text, link label, page] */
    var INSIDE = [
      ["In Goa, paper stars glow outside homes all through December, and neighbours swap plates of Christmas sweets called kuswar.", "See our Goa tour", "goa.html"],
      ["In Kolkata, Park Street fills with lights for Christmas and people queue for rich fruit cake from the old bakeries.", "See our Kolkata tour", "kolkata-sundarbans.html"],
      ["Midnight mass, star lanterns and carols: Christmas is celebrated in many corners of India.", "Read about Christmas in India", "festivals/christmas.html"]
    ];
    var row = sc.querySelector(".xm-gifts"), say = sc.querySelector(".xm-s");
    GIFTS.forEach(function (g, n) {
      var b = add(row, "button", "xm-gift", gift(g[0], g[1], g[2]));
      b.type = "button"; b.setAttribute("aria-label", "Open gift " + (n + 1)); b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () {
        row.querySelectorAll(".xm-gift").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        say.textContent = INSIDE[n][0] + " ";
        var a = document.createElement("a"); a.href = base + INSIDE[n][2]; a.textContent = INSIDE[n][1]; say.appendChild(a);
        if (moving()) { var r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .3); }
      });
    });

    var off = sc.querySelector(".xm-off");
    function label() { off.textContent = paused ? "Let it snow" : "Pause the snow"; }
    if (calm.matches) { off.hidden = true; }
    off.addEventListener("click", function () {
      paused = !paused;
      try { localStorage.setItem(KEY, paused ? "1" : ""); } catch (e) {}
      de.classList.toggle("xm-still", paused); label(); run();
    });
    label();
  }

  /* ---------- snow ---------- */
  var cv = deco(document.body, "canvas", "xm-snow"), cx = cv.getContext("2d");
  var W, H, flakes = [], sparks = [], raf = 0, last = 0, dpr = Math.min(1.5, window.devicePixelRatio || 1), soft, star;
  /* white flakes with a faint blue rim, so they show on the light pages as well as the dark ones */
  function sprite(draw) { var c = document.createElement("canvas"); c.width = c.height = 48; draw(c.getContext("2d")); return c; }
  soft = sprite(function (c) {
    var g = c.createRadialGradient(24, 24, 0, 24, 24, 23);
    g.addColorStop(0, "#fff"); g.addColorStop(.55, "#fff"); g.addColorStop(.72, "rgba(150,184,214,.75)"); g.addColorStop(1, "rgba(150,184,214,0)");
    c.fillStyle = g; c.fillRect(0, 0, 48, 48);
  });
  star = sprite(function (c) {
    c.translate(24, 24); c.lineCap = "round";
    [["rgba(120,160,198,.7)", 5.4], ["#fff", 2.8]].forEach(function (p) {
      c.strokeStyle = p[0]; c.lineWidth = p[1]; c.beginPath();
      for (var i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.moveTo(0, 0); c.lineTo(0, -19); c.moveTo(0, -11); c.lineTo(5, -16); c.moveTo(0, -11); c.lineTo(-5, -16); }
      c.stroke();
    });
  });
  function size() {
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr;
    var want = W < 760 ? 30 : Math.min(85, Math.round(W / 18));
    while (flakes.length < want) {
      var z = Math.random();
      flakes.push({ x: Math.random(), y: Math.random() * H, r: 2.4 + z * z * 5, v: 22 + z * 40, p: Math.random() * 6.3, w: 8 + Math.random() * 20, s: z > .84 });
    }
    flakes.length = want;
  }
  function draw(t) {
    raf = 0;
    if (!moving() || document.hidden) { cx.clearRect(0, 0, cv.width, cv.height); return; }
    var d = Math.min(.05, (t - last) / 1000 || 0); last = t;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    flakes.forEach(function (f) {
      f.y += f.v * d; f.p += d * .9;
      if (f.y > H + 14) { f.y = -14; f.x = Math.random(); }
      var x = f.x * W + Math.sin(f.p) * f.w, r = f.s ? f.r * 1.5 : f.r;
      cx.globalAlpha = f.s ? .95 : .88;
      if (f.s) { cx.save(); cx.translate(x, f.y); cx.rotate(f.p * .4); cx.drawImage(star, -r, -r, r * 2, r * 2); cx.restore(); }
      else { cx.drawImage(soft, x - r, f.y - r, r * 2, r * 2); }
    });
    sparks = sparks.filter(function (s) {
      s.l -= d; s.vy += 420 * d; s.x += s.vx * d; s.y += s.vy * d; s.a += d * 7;
      cx.globalAlpha = Math.max(0, Math.min(1, s.l * 1.6)); cx.fillStyle = s.c;
      cx.save(); cx.translate(s.x, s.y); cx.rotate(s.a); cx.fillRect(-4, -2.5, 8, 5); cx.restore();
      return s.l > 0;
    });
    cx.globalAlpha = 1; raf = requestAnimationFrame(draw);
  }
  function burst(x, y) {
    var c = ["#ffd36b", "#ff5a52", "#5fd37a", "#fff"];
    for (var i = 0; i < 34; i++) { sparks.push({ x: x, y: y, vx: (Math.random() - .5) * 420, vy: -140 - Math.random() * 300, a: Math.random() * 6, l: 1 + Math.random() * .6, c: c[i % 4] }); }
  }
  function run() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(draw); } }
  var rz;
  addEventListener("resize", function () { size(); clearTimeout(rz); rz = setTimeout(lights, 150); });
  document.addEventListener("visibilitychange", run);
  if (calm.addEventListener) { calm.addEventListener("change", run); }
  size(); run();

  /* ---------- Santa's sleigh crosses the top of the page and drops a few gifts ---------- */
  function drop(x, y, n) {
    var g = GIFTS[n % 3], e = deco(document.body, "div", "xm-drop", gift(g[0], g[1], g[2])), sway = (n % 2 ? 1 : -1) * 26;
    var a = e.animate([
      { transform: "translate(" + x + "px," + y + "px) rotate(0deg)", opacity: 1 },
      { transform: "translate(" + (x + sway) + "px," + (y + H * .28) + "px) rotate(" + sway + "deg)", opacity: 1, offset: .55 },
      { transform: "translate(" + (x - sway * .4) + "px," + (y + H * .55) + "px) rotate(" + -sway + "deg)", opacity: 0 }
    ], { duration: 3600, easing: "ease-in" });
    a.onfinish = a.oncancel = function () { e.remove(); };
  }
  function fly() {
    if (!moving() || document.hidden || scrollY > innerHeight * .6 || document.querySelector("dialog[open]") || !document.body.animate) { return; }
    var e = deco(document.body, "div", "xm-fly", SLEIGH), w = e.offsetWidth, y = Math.max(78, H * .12), k = [], i, N = 24;
    for (i = 0; i <= N; i++) {
      var p = i / N;
      k.push({ transform: "translate(" + (-w + p * (W + w * 1.1)).toFixed(0) + "px," + (y + Math.sin(p * 9) * 13 - p * 10).toFixed(1) + "px) rotate(" + (Math.cos(p * 9) * 3.2).toFixed(1) + "deg)" });
    }
    var dur = Math.max(7000, Math.min(14000, W * 9)), n = 0;
    var a = e.animate(k, { duration: dur, easing: "linear" });
    var iv = setInterval(function () {
      if (!moving() || scrollY > innerHeight) { a.cancel(); return; }
      var r = e.getBoundingClientRect();
      if (r.left > W * (.1 + n * .27) && n < 3) { drop(r.left + w * .06, r.top + r.height * .6, n++); }
    }, 200);
    a.onfinish = a.oncancel = function () { clearInterval(iv); e.remove(); };
  }
  setTimeout(fly, 2500);
  setInterval(fly, 50000);
})();
