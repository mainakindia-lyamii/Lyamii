/* Experiences hero, option A: a handloom weaves a motif row by row. */
window.XH_LOOM = function (fig, cap) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", COLS = 32, ROWS = 24, CS = 12, X0 = 118, YB = 430;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var circ = function (x, y, r) { return "M" + (x - r) + " " + y + "a" + r + " " + r + " 0 1 0 " + 2 * r + " 0a" + r + " " + r + " 0 1 0 " + -2 * r + " 0Z"; };
  /* motifs: shapes in a 48-unit box centred on 0,0; f = main colour, h = cut-out */
  var M = [
    { n: "Kite", w: "Kite Making", c: "Ahmedabad", s: [["f", "M0-23L17-2L0 21L-17-2Z"], ["h", "M0-17V15M-11-2H11"]] },
    { n: "Lotus", w: "Guided Meditation", c: "Bodh Gaya", s: [["f", "M0-22C7-12 7 4 0 14C-7 4-7-12 0-22Z"], ["f", "M-4 14C-18 10-21-4-17-12C-9-6-4 4-4 14Z"], ["f", "M4 14C18 10 21-4 17-12C9-6 4 4 4 14Z"], ["f", "M-21 17H21V21H-21Z"]] },
    { n: "Brass lamp", w: "Brass Aarti Lamp Making", c: "Varanasi", s: [["f", "M-21 3C-16 18 16 18 21 3Z"], ["f", "M0-1C-7-8-3-18 0-24C3-18 7-8 0-1Z"], ["h", "M-15 6H15"]] },
    { n: "Paisley", w: "Banarasi Silk Weaving", c: "Varanasi", s: [["f", "M3-22C19-19 23-4 16 7C9 18-7 22-14 13C-19 5-13-5-6-3C2-2 3-9-1-13C-3-17-1-21 3-22Z"], ["h", circ(-2, 7, 4.5)], ["f", circ(-2, 7, 2)]] },
    { n: "Tea leaf", w: "Tea Picking & Tasting", c: "Darjeeling", s: [["f", "M0-23C15-12 17 8 0 23C-17 8-15-12 0-23Z"], ["h", "M0-16V18"]] },
    { n: "Water pot", w: "Blue Pottery", c: "Jaipur", s: [["f", "M-9-21H9V-16C17-12 21-5 21 3C21 14 12 20 0 20C-12 20-21 14-21 3C-21-5-17-12-9-16Z"], ["h", "M-16-1H16M-14 7H14"]] }
  ];
  /* colourways: ground, border A, border B, motif */
  var P = [
    ["#a3322a", "#f0d9a8", "#2f4a8a", "#f6ecd6"],
    ["#22356e", "#e0a33a", "#a3322a", "#f2c568"],
    ["#2f5a36", "#f0d9a8", "#c4861f", "#f6ecd6"],
    ["#6e2a52", "#e0a33a", "#f0d9a8", "#f3c9d9"],
    ["#c4861f", "#a3322a", "#22356e", "#fff3d6"],
    ["#1f4f5a", "#f0d9a8", "#a3322a", "#bfe3dc"]
  ];
  /* rasterise a motif into a 24 x 18 grid of palette indices (0 ground, 1 border A, 2 border B, 3 motif) */
  function grid(m) {
    var cv = document.createElement("canvas"), K = 10; cv.width = COLS * K; cv.height = ROWS * K;
    var g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
    g.save(); g.translate(cv.width / 2, cv.height / 2); var sc = (15 * K) / 46; g.scale(sc, sc);
    m.s.forEach(function (p) { var path = new Path2D(p[1]);
      if (p[0] === "f") { g.fillStyle = "#fff"; g.fill(path); }
      else { g.strokeStyle = "#000"; g.lineWidth = 3.6; g.lineCap = "round"; g.stroke(path); g.fillStyle = "#000"; if (/a/.test(p[1])) g.fill(path); } });
    g.restore();
    var d = g.getImageData(0, 0, cv.width, cv.height).data, out = [];
    for (var r = 0; r < ROWS; r++) { var row = [];
      for (var c = 0; c < COLS; c++) {
        var y = ROWS - 1 - r, on = 0;
        for (var sy = 2; sy < K; sy += 3) for (var sx = 2; sx < K; sx += 3) if (d[((y * K + sy) * cv.width + c * K + sx) * 4] > 128) on++;
        var v = on >= 5 ? 3 : 0;
        if (r < 3 || r > ROWS - 4) v = ((c + (r < 3 ? r : ROWS - 1 - r)) % 4 < 2) ? 1 : 2;      /* zigzag borders */
        else if (r === 3 || r === ROWS - 4) v = 1;                                              /* plain stripe */
        else if (v === 0) { var dc = Math.min(c, COLS - 1 - c), my = Math.abs(r - (ROWS - 1) / 2); /* side diamonds */
          if (dc >= 1 && dc <= 7 && Math.abs(dc - 4) + my <= 3.5) v = (Math.abs(dc - 4) + my <= 1.5) ? 1 : 2; }
        row.push(v);
      } out.push(row); }
    return out;
  }
  var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  fig.innerHTML = "";
  var svg = el("svg", { viewBox: "0 0 620 480", role: "img", "aria-label": "A handloom weaving a patterned shawl" }, fig);
  svg.innerHTML =
    '<defs><linearGradient id="lmW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4b22"/><stop offset=".5" stop-color="#b07a43"/><stop offset="1" stop-color="#6a3f1a"/></linearGradient>' +
    '<linearGradient id="lmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a52"/><stop offset="1" stop-color="#6a3f1a"/></linearGradient>' +
    '<pattern id="lmT" width="4" height="16" patternUnits="userSpaceOnUse"><rect width="4" height="16" fill="none"/><path d="M0 0V16" stroke="#000" stroke-opacity=".12"/><path d="M0 15.5H4" stroke="#000" stroke-opacity=".18"/><path d="M2 2V13" stroke="#fff" stroke-opacity=".08"/></pattern>' +
    '<clipPath id="lmC"><rect x="' + X0 + '" y="60" width="' + COLS * CS + '" height="' + (YB - 60) + '"/></clipPath>' +
    '<filter id="lmS"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
    '<rect x="66" y="470" width="490" height="8" rx="4" fill="#000" opacity=".35" filter="url(#lmS)"/>' +
    '<rect x="66" y="18" width="22" height="458" rx="6" fill="url(#lmW)"/><rect x="532" y="18" width="22" height="458" rx="6" fill="url(#lmW)"/>' +
    '<rect x="56" y="30" width="508" height="26" rx="13" fill="url(#lmB)"/>' +
    '<g id="lmWarp"></g><g clip-path="url(#lmC)"><g id="lmCloth"></g></g>' +
    '<rect x="' + X0 + '" y="' + (YB - ROWS * CS) + '" width="' + COLS * CS + '" height="' + ROWS * CS + '" fill="url(#lmT)" pointer-events="none"/>' +
    '<g id="lmReed"><rect x="98" y="-7" width="424" height="14" rx="4" fill="url(#lmB)"/><path d="M104 7V13" stroke="#5a3517" stroke-width="2"/></g>' +
    '<rect x="56" y="' + (YB + 4) + '" width="508" height="28" rx="14" fill="url(#lmB)"/>' +
    '<g id="lmShut"><path id="lmTh" d="" fill="none" stroke-width="2"/><g id="lmBoat"><path d="M-38 0C-24-9 24-9 38 0C24 9-24 9-38 0Z" fill="#8a5a2e" stroke="#4a2c12" stroke-width="1.2"/><rect id="lmBob" x="-14" y="-4" width="28" height="8" rx="4"/><path d="M-30-1C-18-5 18-5 30-1" stroke="#fff" stroke-opacity=".3" stroke-width="2" fill="none"/></g></g>';
  var warp = svg.querySelector("#lmWarp"), cloth = svg.querySelector("#lmCloth"), reed = svg.querySelector("#lmReed"), boat = svg.querySelector("#lmBoat"), bob = svg.querySelector("#lmBob"), th = svg.querySelector("#lmTh");
  for (var i = 0; i <= COLS * 2; i++) el("line", { x1: X0 + i * CS / 2, y1: 56, x2: X0 + i * CS / 2, y2: YB, stroke: "#efe6d2", "stroke-opacity": i % 2 ? .35 : .6, "stroke-width": 1 }, warp);
  var teeth = ""; for (var t = 0; t <= 84; t++) teeth += "M" + (104 + t * 5) + " 7V13"; reed.querySelector("path").setAttribute("d", teeth); reed.querySelector("path").setAttribute("stroke-opacity", ".6");
  var place = function (e, x, y) { e.setAttribute("transform", "translate(" + x + " " + y + ")"); };
  function captionSet(m, col) { if (cap) cap.innerHTML = '<i style="background:' + col + '"></i><span><b>' + m.n + "</b> · " + m.w + ", " + m.c + "</span>"; }
  var k = 0, vis = true, T = 0;
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(svg);
  var wait = function (ms) { return new Promise(function (r) { T = setTimeout(r, ms); }); };
  var until = function () { return vis && !document.hidden ? Promise.resolve() : wait(400).then(until); };
  function weave(full) {
    var m = M[k % M.length], pal = P[k % P.length], G = grid(m); k++;
    cloth.innerHTML = ""; cloth.style.transition = "none"; cloth.style.transform = ""; cloth.style.opacity = 1;
    captionSet(m, pal[3]);
    var rows = G.map(function (row, r) { var y = YB - (r + 1) * CS;
      return row.map(function (v, c) { var e = el("rect", { x: X0 + c * CS, y: y, width: CS + .4, height: CS + .4, fill: pal[v], "class": "lm-c" + (full ? " on" : "") }, cloth); return e; }); });
    if (full) { place(reed, 0, YB - ROWS * CS - 16); place(boat, 80, YB - ROWS * CS - 16); th.setAttribute("d", ""); return Promise.resolve(); }
    var p = Promise.resolve();
    rows.forEach(function (cells, r) {
      p = p.then(until).then(function () {
        var fell = YB - r * CS, y = fell - CS / 2, ltr = r % 2 === 0, x0 = ltr ? 80 : 540, x1 = ltr ? 540 : 80, dur = 430, t0 = performance.now();
        bob.setAttribute("fill", pal[G[r][ltr ? 0 : COLS - 1]] === pal[0] ? pal[3] : pal[1]);
        place(reed, 0, y - CS - 10);
        th.setAttribute("stroke", pal[1]);
        return new Promise(function (res) {
          (function step(now) {
            var q = Math.min(1, (now - t0) / dur), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, x = x0 + (x1 - x0) * e;
            place(boat, x, y); th.setAttribute("d", "M" + (ltr ? X0 : X0 + COLS * CS) + " " + y + "L" + x + " " + y);
            var lim = ltr ? x - X0 : X0 + COLS * CS - x;
            cells.forEach(function (cel, c) { var cx = (ltr ? c : COLS - 1 - c) * CS + CS / 2; if (cx < lim) cells[ltr ? c : COLS - 1 - c].classList.add("on"); });
            if (q < 1) requestAnimationFrame(step); else res();
          })(t0);
        }).then(function () { th.setAttribute("d", ""); place(reed, 0, fell - CS - 2); return wait(110); })
          .then(function () { place(reed, 0, fell - CS - 18); return wait(60); });
      });
    });
    return p.then(function () { return wait(2600); })
      .then(function () { cloth.style.transition = "transform 1.1s ease-in, opacity 1.1s ease-in"; cloth.style.transform = "translateY(" + ROWS * CS + "px)"; cloth.style.opacity = .2; return wait(1150); });
  }
  if (still) { weave(true); return; }
  (function loop() { weave(false).then(loop); })();
};
