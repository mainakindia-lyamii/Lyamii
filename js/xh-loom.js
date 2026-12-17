/* Experiences hero: a handloom weaves a greeting, in a new language each time. */
window.XH_LOOM = function (fig, cap) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", COLS = 64, ROWS = 48, CS = 6, X0 = 118, YB = 430;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* greetings woven into the cloth; the caption shows the native script */
  var M = [
    { w: "Namaste", n: "\u0928\u092e\u0938\u094d\u0924\u0947", l: "Hindi" },
    { w: "Hola", n: "\u00a1Hola!", l: "Spanish" },
    { w: "Bonjour", n: "Bonjour", l: "French" },
    { w: "Vanakkam", n: "\u0bb5\u0ba3\u0b95\u0bcd\u0b95\u0bae\u0bcd", l: "Tamil" },
    { w: "Ciao", n: "Ciao", l: "Italian" },
    { w: "Konnichiwa", n: "\u3053\u3093\u306b\u3061\u306f", l: "Japanese" },
    { w: "Hallo", n: "Hallo", l: "German" },
    { w: "Marhaba", n: "\u0645\u0631\u062d\u0628\u0627", l: "Arabic" },
    { w: "Ol\u00e1", n: "Ol\u00e1", l: "Portuguese" },
    { w: "Ni hao", n: "\u4f60\u597d", l: "Mandarin" }
  ];
  /* colourways: ground, border A, border B, letters */
  var P = [
    ["#a3322a", "#f0d9a8", "#2f4a8a", "#f6ecd6"],
    ["#22356e", "#e0a33a", "#a3322a", "#f2c568"],
    ["#2f5a36", "#f0d9a8", "#c4861f", "#f6ecd6"],
    ["#6e2a52", "#e0a33a", "#f0d9a8", "#f3c9d9"],
    ["#c4861f", "#a3322a", "#22356e", "#fff3d6"],
    ["#1f4f5a", "#f0d9a8", "#a3322a", "#bfe3dc"]
  ];
  /* rasterise a word into the grid of palette indices (0 ground, 1 border A, 2 border B, 3 letters) */
  function grid(m) {
    var K = 10, cv = document.createElement("canvas"); cv.width = COLS * K; cv.height = ROWS * K;
    var g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, cv.width, cv.height);
    var F = "800 100px 'Arial Black', 'Helvetica Neue', Arial, sans-serif"; g.font = F;
    var mt = g.measureText(m.w), tw = mt.width, th = (mt.actualBoundingBoxAscent || 72) + (mt.actualBoundingBoxDescent || 0);
    var sc = Math.min((COLS - 5) * K / tw, 18 * K / th);
    g.save(); g.translate(cv.width / 2, cv.height / 2); g.scale(sc, sc);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic";
    g.fillText(m.w, 0, ((mt.actualBoundingBoxAscent || 72) - (mt.actualBoundingBoxDescent || 0)) / 2);
    g.restore();
    var d = g.getImageData(0, 0, cv.width, cv.height).data, out = [], mid = (ROWS - 1) / 2;
    for (var r = 0; r < ROWS; r++) { var row = [];
      for (var c = 0; c < COLS; c++) {
        var y = ROWS - 1 - r, on = 0;
        for (var sy = 2; sy < K; sy += 3) for (var sx = 2; sx < K; sx += 3) if (d[((y * K + sy) * cv.width + c * K + sx) * 4] > 128) on++;
        var v = on >= 4 ? 3 : 0, e = Math.min(r, ROWS - 1 - r);
        if (e < 4) v = ((c + e) % 6 < 3) ? 1 : 2;                                   /* zigzag borders */
        else if (e === 5) v = 1;                                                     /* plain stripe */
        else if (e >= 7 && e <= 9) { var q = Math.abs((c % 8) - 3.5) + Math.abs(e - 8); /* diamond chain */
          v = q <= 1.5 ? 2 : 0; }
        row.push(v);
      } out.push(row); }
    return out;
  }
  var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  fig.innerHTML = "";
  var svg = el("svg", { viewBox: "0 0 620 480", role: "img", "aria-label": "A handloom weaving greetings from around the world into cloth" }, fig);
  svg.innerHTML =
    '<defs><linearGradient id="lmW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a4b22"/><stop offset=".5" stop-color="#b07a43"/><stop offset="1" stop-color="#6a3f1a"/></linearGradient>' +
    '<linearGradient id="lmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08a52"/><stop offset="1" stop-color="#6a3f1a"/></linearGradient>' +
    '<pattern id="lmT" width="3" height="6" patternUnits="userSpaceOnUse"><rect width="3" height="6" fill="none"/><path d="M0 0V6" stroke="#000" stroke-opacity=".12"/><path d="M0 5.6H3" stroke="#000" stroke-opacity=".14"/><path d="M1.5 1V5" stroke="#fff" stroke-opacity=".08"/></pattern>' +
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
  function captionSet(m, col) { if (cap) cap.innerHTML = '<i style="background:' + col + '"></i><span><b>' + m.w + '</b> · ' + (m.n !== m.w ? m.n + ", " : "") + m.l + "</span>"; }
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
    for (var pi = 0; pi < ROWS / 2; pi++) (function (r) { var cells = rows[2 * r].concat(rows[2 * r + 1]), PC = 2 * CS;
      p = p.then(until).then(function () {
        var fell = YB - r * PC, y = fell - PC / 2, ltr = r % 2 === 0, x0 = ltr ? 80 : 540, x1 = ltr ? 540 : 80, dur = 400, t0 = performance.now();
        bob.setAttribute("fill", r % 2 ? pal[3] : pal[1]);
        place(reed, 0, y - PC - 10);
        th.setAttribute("stroke", pal[1]);
        return new Promise(function (res) {
          (function step(now) {
            var q = Math.min(1, (now - t0) / dur), e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2, x = x0 + (x1 - x0) * e;
            place(boat, x, y); th.setAttribute("d", "M" + (ltr ? X0 : X0 + COLS * CS) + " " + y + "L" + x + " " + y);
            var lim = ltr ? x - X0 : X0 + COLS * CS - x;
            cells.forEach(function (cel, i) { var c = i % COLS, cx = (ltr ? c : COLS - 1 - c) * CS + CS / 2; if (cx < lim) cel.classList.add("on"); });
            if (q < 1) requestAnimationFrame(step); else res();
          })(t0);
        }).then(function () { th.setAttribute("d", ""); place(reed, 0, fell - PC - 2); return wait(100); })
          .then(function () { place(reed, 0, fell - PC - 18); return wait(50); });
      });
    })(pi);
    return p.then(function () { return wait(2800); })
      .then(function () { cloth.style.transition = "transform 1.1s ease-in, opacity 1.1s ease-in"; cloth.style.transform = "translateY(" + ROWS * CS + "px)"; cloth.style.opacity = .2; return wait(1150); });
  }
  if (still) { weave(true); return; }
  (function loop() { weave(false).then(loop); })();
};
