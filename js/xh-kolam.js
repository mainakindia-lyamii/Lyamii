/* Experiences hero, option B: a one-line kolam is drawn around rice-flour dots, then blooms with colour. */
window.XH_KOLAM = function (fig, cap) {
  "use strict";
  var NS = "http://www.w3.org/2000/svg", CX = 310, CY = 236;
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var el = function (n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  /* grid sizes must be coprime so the kolam is one unbroken line */
  var SIZES = [[5, 4], [6, 5], [7, 4], [5, 6]];
  var BLOOM = [["#e0413a", "#f2b234", "#4fae5a"], ["#d0408a", "#f2b234", "#3f8fd2"], ["#f2b234", "#e0413a", "#7c4dc4"], ["#4fae5a", "#e0413a", "#f2b234"]];

  /* trace a mirror curve: the line moves diagonally between dots and reflects off the borders */
  function trace(n, m) {
    var p = [0.5, 0], d = [0.5, 0.5], start = p.slice(), sd = d.slice(), pts = [];
    for (var guard = 0; guard < 4000; guard++) {
      p = [p[0] + d[0], p[1] + d[1]];
      var mirror = false;
      if (p[0] <= -0.5 || p[0] >= n - 0.5) { d[0] = -d[0]; mirror = true; }
      if (p[1] <= -0.5 || p[1] >= m - 0.5) { d[1] = -d[1]; mirror = true; }
      pts.push([p[0], p[1], mirror]);
      if (p[0] === start[0] && p[1] === start[1] && d[0] === sd[0] && d[1] === sd[1]) break;
    }
    return pts;
  }
  /* each diagonal step bends around the dot it passes; at the borders the line loops round the outer dot */
  function pathOf(pts, toXY) {
    var Q = [pts[pts.length - 1]].concat(pts.slice(0, -1)), N = Q.length, f = function (x, y) { var v = toXY(x, y); return v[0].toFixed(1) + " " + v[1].toFixed(1); };
    var s = "M" + f(Q[0][0], Q[0][1]), i = 0;
    while (i < N) {
      var a = Q[i], b = Q[(i + 1) % N];
      if (b[2]) { var c = Q[(i + 2) % N], dx = Math.min(Math.max(Math.round(b[0]), 0), 999), dy = Math.round(b[1]);
        var D = [Math.abs(b[0] % 1) === 0.5 ? (b[0] < 0 ? 0 : b[0] - 0.5) : b[0], Math.abs(b[1] % 1) === 0.5 ? (b[1] < 0 ? 0 : b[1] - 0.5) : b[1]];
        s += "Q" + f(b[0] + (b[0] - D[0]) * 0.7, b[1] + (b[1] - D[1]) * 0.7) + " " + f(c[0], c[1]); i += 2; }
      else { var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ox = Math.round(mx), oy = Math.round(my);
        s += "Q" + f(mx + (mx - ox) * 0.9, my + (my - oy) * 0.9) + " " + f(b[0], b[1]); i += 1; }
    }
    return s + "Z";
  }

  fig.innerHTML = "";
  var svg = el("svg", { viewBox: "0 0 620 480", role: "img", "aria-label": "A kolam drawn in rice flour around a grid of dots" }, fig);
  svg.innerHTML =
    '<defs><radialGradient id="kfG" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#7a3322"/><stop offset=".65" stop-color="#51200f"/><stop offset="1" stop-color="#34140a"/></radialGradient>' +
    '<filter id="kfT"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .8  0 0 0 .08 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>' +
    '<filter id="kfR" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/></filter>' +
    '<filter id="kfS"><feGaussianBlur stdDeviation="8"/></filter>' +
    '<radialGradient id="kfF" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffc23d"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="kfL" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb64a" stop-opacity=".35"/><stop offset="1" stop-color="#ffb64a" stop-opacity="0"/></radialGradient></defs>' +
    '<rect x="44" y="18" width="532" height="444" rx="10" fill="#000" opacity=".45" filter="url(#kfS)" transform="translate(8 12)"/>' +
    '<rect x="40" y="14" width="540" height="444" rx="8" fill="url(#kfG)"/>' +
    '<rect x="40" y="14" width="540" height="444" rx="8" fill="#fff" filter="url(#kfT)"/>' +
    '<path d="M40 430H580" stroke="#000" stroke-opacity=".25" stroke-width="2"/>' +
    '<g id="kfLamps"></g><g id="kfArt" filter="url(#kfR)"><g id="kfBloom"></g><path id="kfLine" fill="none" stroke="#fbf6ea" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g id="kfDots"></g></g>' +
    '<circle id="kfTip" r="7" fill="#fff" opacity="0"/>';
  var art = svg.querySelector("#kfArt"), line = svg.querySelector("#kfLine"), dots = svg.querySelector("#kfDots"), bloom = svg.querySelector("#kfBloom"), tip = svg.querySelector("#kfTip");
  /* brass lamps in the corners, flickering */
  [[86, 412], [534, 412], [86, 70], [534, 70]].forEach(function (q, i) {
    var g = el("g", { transform: "translate(" + q[0] + " " + q[1] + ")" }, svg.querySelector("#kfLamps"));
    g.innerHTML = '<circle r="46" fill="url(#kfL)" class="kf-glow" style="animation-delay:' + (-i * .37) + 's"/><path d="M-17 2C-13 14 13 14 17 2Z" fill="#c9912f"/><path d="M-17 2H17" stroke="#f3cf7a" stroke-width="2"/><path d="M0 0C-6-6-3-15 0-22C3-15 6-6 0 0Z" fill="url(#kfF)" class="kf-flame" style="animation-delay:' + (-i * .53) + 's"/>';
  });
  function caption(t) { if (cap) cap.innerHTML = t; }
  var k = 0, vis = true, T = 0;
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(svg);
  var wait = function (ms) { return new Promise(function (r) { T = setTimeout(r, ms); }); };
  var until = function () { return vis && !document.hidden ? Promise.resolve() : wait(400).then(until); };
  function draw(full) {
    var sz = SIZES[k % SIZES.length], col = BLOOM[k % BLOOM.length], n = sz[0], m = sz[1]; k++;
    var S = Math.min(54, 330 / Math.max(n, m)), c45 = Math.SQRT1_2;
    var toXY = function (x, y) { var u = (x - (n - 1) / 2) * S, v = (y - (m - 1) / 2) * S; return [CX + (u - v) * c45, CY + (u + v) * c45]; };
    dots.innerHTML = ""; bloom.innerHTML = ""; art.style.transition = "none"; art.style.opacity = 1;
    var path = pathOf(trace(n, m), toXY); line.setAttribute("d", path);
    var L = line.getTotalLength(); line.style.strokeDasharray = L; line.style.transition = "none"; line.style.strokeDashoffset = full ? 0 : L;
    var dl = [];
    for (var y = 0; y < m; y++) for (var x = 0; x < n; x++) { var v = toXY(x, y); dl.push(el("circle", { cx: v[0], cy: v[1], r: 4.2, fill: "#fbf6ea", "class": "kf-dot" + (full ? " on" : "") }, dots)); }
    var bl = [];
    dl.forEach(function (d, i) { var x = +d.getAttribute("cx"), yy = +d.getAttribute("cy"), cc = col[(i + Math.floor(i / n)) % 3];
      var g = el("g", { transform: "translate(" + x + " " + yy + ")", "class": "kf-b" + (full ? " on" : "") }, bloom);
      g.innerHTML = [0, 90, 180, 270].map(function (a) { return '<ellipse cx="0" cy="-9" rx="5" ry="8" fill="' + cc + '" transform="rotate(' + (a + 45) + ')"/>'; }).join("") + '<circle r="4" fill="' + col[(i + 1) % 3] + '"/>';
      bl.push(g); });
    caption("<i style=\"background:#fbf6ea\"></i><span><b>Kolam</b> · Kolam Floor Art, Chennai</span>");
    if (full) return Promise.resolve();
    return until().then(function () {
      dl.forEach(function (d, i) { setTimeout(function () { d.classList.add("on"); }, i * 45); });
      return wait(dl.length * 45 + 400);
    }).then(until).then(function () {
      var dur = Math.max(5200, L * 2.4), t0 = performance.now(); tip.setAttribute("opacity", .9);
      return new Promise(function (res) {
        (function step(now) {
          var q = Math.min(1, (now - t0) / dur), off = L * (1 - q); line.style.strokeDashoffset = off;
          var pt = line.getPointAtLength(L * q); tip.setAttribute("cx", pt.x); tip.setAttribute("cy", pt.y);
          if (q < 1) requestAnimationFrame(step); else { tip.setAttribute("opacity", 0); res(); }
        })(t0);
      });
    }).then(function () {
      caption('<i style="background:' + col[0] + '"></i><span><b>38 workshops</b> · 35 cities, all hands-on</span>');
      bl.forEach(function (g, i) { setTimeout(function () { g.classList.add("on"); }, i * 55); });
      return wait(bl.length * 55 + 3200);
    }).then(function () { art.style.transition = "opacity 1s ease"; art.style.opacity = 0; return wait(1100); });
  }
  if (still) { draw(true); return; }
  (function loop() { draw(false).then(loop); })();
};
