/* Homepage hero: hello changes language, and the region where it is spoken rises on a 3D map of India */
(function () {
  var hero = document.querySelector(".jh"), m3 = document.getElementById("jhM3");
  if (!hero || !m3) return;
  var REG = [
    { k: "north", w: "Namaste", lang: "hi", s: "Hello in Hindi, across Delhi and the north", r: "Delhi & the north", c: "#f4b942", c2: "#ff7a3d", a: [106.6, 112], d: "l" },
    { k: "tn", w: "Vanakkam", lang: "ta", s: "Hello in Tamil, in Tamil Nadu", r: "Tamil Nadu", c: "#ffb627", c2: "#ff4f79", a: [122, 318] },
    { k: "raj", w: "Khamma Ghani", lang: "mwr", s: "A royal hello in Marwari, Rajasthan", r: "Rajasthan", c: "#ff6fa5", c2: "#ffb36b", a: [70.7, 130.3], d: "r" },
    { k: "lad", w: "Julley", lang: "lbj", s: "Hello in Ladakhi, high in the Himalaya", r: "Ladakh", c: "#7fd4ff", c2: "#c4b5ff", a: [112, 38], d: "r" },
    { k: "ker", w: "Namaskaram", lang: "ml", s: "Hello in Malayalam, Kerala", r: "Kerala", c: "#6fe0a0", c2: "#e6f06a", a: [96, 318] },
    { k: "wb", w: "Nomoskar", lang: "bn", s: "Hello in Bengali, West Bengal", r: "West Bengal", c: "#ff6b5e", c2: "#ffe3c2", a: [224, 160], d: "r" }
  ];
  var STEP = 4200, NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var hello = $("jhHello"), hw = $("jhW"), hs = $("jhS"), tag = $("jhTag"), tw = $("jhTw"), tr = $("jhTr"), lift = $("jhLift"), liftP = $("jhLiftP"), anc = $("jhAnc"), wrap = $("jhMapW"), chips = $("jhChips");
  var paths = {};
  [].forEach.call(document.querySelectorAll(".jh-rg"), function (p) { paths[p.getAttribute("data-r")] = p; });

  // a small pin on every language region
  var pins = REG.map(function (r) {
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", r.a[0]); c.setAttribute("cy", r.a[1]); c.setAttribute("r", 2.6);
    c.setAttribute("class", "jh-pin"); c.setAttribute("fill", r.c); c.setAttribute("stroke", "#0c0b22"); c.setAttribute("stroke-width", "1");
    $("jhPins").appendChild(c); return c;
  });
  var btns = REG.map(function (r, i) {
    var b = document.createElement("button");
    b.type = "button"; b.style.setProperty("--c", r.c); b.setAttribute("aria-pressed", "false");
    b.innerHTML = "<i></i>"; b.appendChild(document.createTextNode(r.r));
    b.addEventListener("click", function () { show(i); restart(); });
    chips.appendChild(b); return b;
  });

  function placeTag() {
    var a = anc.getBoundingClientRect(), w = wrap.getBoundingClientRect();
    tag.style.left = (a.left + a.width / 2 - w.left) + "px";
    tag.style.top = (a.top + a.height / 2 - w.top) + "px";
  }
  var cur = -1, timer = null, running = false;
  function show(i, first) {
    cur = (i + REG.length) % REG.length;
    var r = REG[cur];
    hero.style.setProperty("--acc", r.c); hero.style.setProperty("--acc2", r.c2);
    REG.forEach(function (q, k) { paths[q.k].classList.toggle("on", k === cur); pins[k].setAttribute("r", k === cur ? 4 : 2.6); btns[k].setAttribute("aria-pressed", k === cur ? "true" : "false"); });
    liftP.setAttribute("d", paths[r.k].getAttribute("d"));
    anc.setAttribute("cx", r.a[0]); anc.setAttribute("cy", r.a[1]);
    if (!reduce) { lift.classList.remove("up"); void lift.offsetWidth; lift.classList.add("up"); }
    function text() { var d = r.d === "l" && innerWidth < 560 ? "r" : r.d; tag.classList.toggle("l", d === "l"); tag.classList.toggle("r", d === "r"); hw.textContent = r.w; hw.lang = r.lang; hs.textContent = r.s; tw.textContent = r.w; tw.lang = r.lang; tr.textContent = r.r; }
    if (first || reduce) { text(); placeTag(); }
    else {
      hello.classList.add("swap"); tag.classList.add("swap");
      setTimeout(function () { text(); placeTag(); hello.classList.remove("swap"); tag.classList.remove("swap"); }, 380);
    }
  }
  function loop() { clearTimeout(timer); if (running && !reduce) timer = setTimeout(function () { show(cur + 1); loop(); }, STEP); }
  function restart() { loop(); }
  function start() { if (running) return; running = true; loop(); }
  function stop() { running = false; clearTimeout(timer); }

  // gentle tilt toward the pointer
  if (!reduce && matchMedia("(hover:hover)").matches) {
    wrap.addEventListener("pointermove", function (e) {
      var b = wrap.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
      m3.style.setProperty("--tz", (x * 8).toFixed(2) + "deg"); m3.style.setProperty("--tx", (-y * 8).toFixed(2) + "deg");
    });
    wrap.addEventListener("pointerleave", function () { m3.style.setProperty("--tz", "0deg"); m3.style.setProperty("--tx", "0deg"); });
    m3.addEventListener("transitionend", placeTag);
    var raf = 0; wrap.addEventListener("pointermove", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; placeTag(); }); });
  }
  m3.addEventListener("animationend", placeTag);
  addEventListener("resize", placeTag);
  addEventListener("load", placeTag);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeTag);

  show(0, true);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { if (e[0].isIntersecting && !document.hidden) start(); else stop(); }).observe(wrap);
  else start();
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  window.__jh = { show: function (i) { stop(); show(i); } };
})();
