/* Homepage hero: photos travel stop by stop, the plane on the mini map flies the same route */
(function () {
  var ph = document.getElementById("jhPh"), svg = document.getElementById("jhSvg");
  if (!ph || !svg) return;
  var STOPS = [
    { img: "b1", t: "Agra", d: "Sunrise on the Taj Mahal, framed by Mughal arches.", p: [116.9, 123.8], u: "golden-triangle.html", l: "See the Golden Triangle tour" },
    { img: "b2", t: "Jaisalmer", d: "Camels and golden sandstone at the edge of the Thar Desert.", p: [37.9, 127.0], u: "royal-rajasthan.html", l: "See the Royal Rajasthan tour" },
    { img: "b6", t: "Ranthambore", d: "Tiger country: dawn safaris through old forest and ruined forts.", p: [100.1, 137.8], u: "central-india-wildlife.html", l: "See the wildlife safari" },
    { img: "b7", t: "Varanasi", d: "Evening lamps and wooden boats on the ghats of the Ganges.", p: [172.1, 146.2], u: "varanasi.html", l: "See the Varanasi tour" },
    { img: "b4", t: "Sikkim", d: "Prayer flags, mountain monasteries and Kanchenjunga at dawn.", p: [234.9, 122.0], u: "darjeeling-sikkim.html", l: "See the Darjeeling & Sikkim tour" },
    { img: "b8", t: "Andaman Islands", d: "Turquoise water and quiet beaches in the Bay of Bengal.", p: [283.6, 306.4], u: "andaman.html", l: "See the Andaman tour" },
    { img: "b3", t: "Madurai", d: "Towering temple gateways and palm-lined tanks in the deep south.", p: [118.2, 330.8], u: "south-india-temples.html", l: "See the South India temple trail" },
    { img: "b5", t: "Kashmir", d: "A shikara glides across Dal Lake beneath snowy peaks.", p: [81.2, 41.0], u: "kashmir.html", l: "See the Kashmir tour" }
  ];
  var NS = "http://www.w3.org/2000/svg", DUR = 7000, n = STOPS.length;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var now = $("jhNow"), T = $("jhT"), Dd = $("jhD"), N = $("jhN"), L = $("jhL"), bar = $("jhB"), X = $("jhX"), plane = $("jhPlane"), leg = $("jhLeg");

  // photo layers
  var layers = STOPS.map(function (s, i) {
    var el = document.createElement("i");
    if (i === 0) el.style.backgroundImage = "url(images/" + s.img + ".jpg)";
    ph.appendChild(el); return el;
  });
  function load(i) { var el = layers[i]; if (!el.style.backgroundImage) el.style.backgroundImage = "url(images/" + STOPS[i].img + ".jpg)"; }
  addEventListener("load", function () { setTimeout(function () { for (var i = 1; i < n; i++) load(i); }, 1200); });

  // curved legs between stops
  function curve(a, b) {
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = 0.22;
    return [mx - dy * k, my + dx * k];
  }
  var route = "M" + STOPS[0].p.join(" ");
  for (var i = 1; i <= n; i++) { var a = STOPS[i - 1].p, b = STOPS[i % n].p, c = curve(a, b); route += " Q" + c.join(" ") + " " + b.join(" "); }
  $("jhRoute").setAttribute("d", route);
  var dots = STOPS.map(function (s) {
    var g = document.createElementNS(NS, "g");
    var ring = document.createElementNS(NS, "circle"); ring.setAttribute("cx", s.p[0]); ring.setAttribute("cy", s.p[1]); ring.setAttribute("r", 6); ring.setAttribute("class", "pulse"); ring.style.display = "none";
    var d = document.createElementNS(NS, "circle"); d.setAttribute("cx", s.p[0]); d.setAttribute("cy", s.p[1]); d.setAttribute("r", 5); d.setAttribute("class", "dot");
    g.appendChild(ring); g.appendChild(d); $("jhDots").appendChild(g);
    return { ring: ring, dot: d };
  });

  var cur = 0, timer = null, paused = reduce, visible = true, raf = null;
  function placePlane(x, y, ang) { plane.setAttribute("transform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + ang.toFixed(1) + ")"); }
  function fly(from, to) {
    var a = STOPS[from].p, b = STOPS[to].p, c = curve(a, b);
    leg.setAttribute("d", "M" + a.join(" ") + " Q" + c.join(" ") + " " + b.join(" "));
    var len = leg.getTotalLength(); leg.style.strokeDasharray = len; leg.style.strokeDashoffset = len;
    cancelAnimationFrame(raf);
    if (reduce) { leg.style.strokeDashoffset = 0; placePlane(b[0], b[1], 0); return; }
    var t0 = performance.now(), ms = 1700;
    (function step(t) {
      var u = Math.min(1, (t - t0) / ms), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, ie = 1 - e;
      var x = ie * ie * a[0] + 2 * ie * e * c[0] + e * e * b[0], y = ie * ie * a[1] + 2 * ie * e * c[1] + e * e * b[1];
      var tx = 2 * ie * (c[0] - a[0]) + 2 * e * (b[0] - c[0]), ty = 2 * ie * (c[1] - a[1]) + 2 * e * (b[1] - c[1]);
      placePlane(x, y, Math.atan2(ty, tx) * 180 / Math.PI + 90);
      leg.style.strokeDashoffset = len * (1 - e);
      if (u < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  function show(i, first) {
    var prev = cur; cur = (i + n) % n; load(cur); load((cur + 1) % n);
    layers.forEach(function (el, k) { if (k === cur) { el.classList.remove("on"); void el.offsetWidth; el.classList.add("on"); } else el.classList.remove("on"); });
    dots.forEach(function (d, k) { d.dot.classList.toggle("on", k === cur); d.ring.style.display = k === cur ? "" : "none"; });
    var s = STOPS[cur];
    function text() { N.textContent = "Stop " + (cur + 1) + " of " + n; T.textContent = s.t; Dd.textContent = s.d; L.textContent = s.l; L.href = s.u; }
    if (first) { text(); placePlane(s.p[0], s.p[1], 0); leg.setAttribute("d", ""); }
    else { now.classList.add("swap"); setTimeout(function () { text(); now.classList.remove("swap"); }, 380); fly(prev, cur); }
    restartBar();
  }
  function restartBar() {
    bar.classList.remove("run"); void bar.offsetWidth;
    bar.style.setProperty("--d", DUR + "ms");
    if (!paused && visible) bar.classList.add("run");
    clearTimeout(timer);
    if (!paused && visible) timer = setTimeout(function () { show(cur + 1); }, DUR);
  }
  function setPaused(p) {
    paused = p; X.textContent = p ? "▶" : "❚❚"; X.setAttribute("aria-label", p ? "Play the journey" : "Pause the journey");
    ph.querySelectorAll("i").forEach(function (el) { el.style.animationPlayState = p ? "paused" : ""; });
    restartBar();
  }
  $("jhP").addEventListener("click", function () { show(cur - 1); });
  $("jhF").addEventListener("click", function () { show(cur + 1); });
  X.addEventListener("click", function () { setPaused(!paused); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; restartBar(); }).observe(ph);
  document.addEventListener("visibilitychange", function () { visible = !document.hidden; restartBar(); });
  show(0, true);
  if (reduce) setPaused(true);
  window.__jh = { show: show };
})();
