/* Homepage hero: hello changes language, and the region where it is spoken rises on a 3D map of India */
(function () {
  var hero = document.querySelector(".jh"), m3 = document.getElementById("jhM3");
  if (!hero || !m3) return;
  var REG = [
    { k: "north", w: "Namaste", lang: "hi", s: "Hello in Hindi, across Delhi and the north", r: "Delhi & the north", c: "#f4b942", c2: "#ff7a3d", a: [106.6, 112], d: "l" },
    { k: "pb", w: "Sat Sri Akal", lang: "pa", s: "Hello in Punjabi, Punjab", r: "Punjab", c: "#ffc94d", c2: "#ff8a3d", a: [87.9, 77.2], d: "l" },
    { k: "lad", w: "Julley", lang: "lbj", s: "Hello in Ladakhi, high in the Himalaya", r: "Ladakh", c: "#7fd4ff", c2: "#c4b5ff", a: [118, 40], d: "r" },
    { k: "raj", w: "Khamma Ghani", lang: "mwr", s: "A royal hello in Marwari, Rajasthan", r: "Rajasthan", c: "#ff6fa5", c2: "#ffb36b", a: [70.7, 130.3], d: "r" },
    { k: "guj", w: "Kem cho", lang: "gu", s: "Hello in Gujarati, Gujarat", r: "Gujarat", c: "#ffd166", c2: "#ef476f", a: [43.9, 180.8], d: "l" },
    { k: "mah", w: "Namaskar", lang: "mr", s: "Hello in Marathi, Maharashtra", r: "Maharashtra", c: "#ff9f43", c2: "#ffd29d", a: [102.8, 224], d: "r" },
    { k: "kar", w: "Namaskara", lang: "kn", s: "Hello in Kannada, Karnataka", r: "Karnataka", c: "#ffde59", c2: "#ff5e5e", a: [97.9, 269.5], d: "l" },
    { k: "ker", w: "Namaskaram", lang: "ml", s: "Hello in Malayalam, Kerala", r: "Kerala", c: "#6fe0a0", c2: "#e6f06a", a: [96, 318], d: "l" },
    { k: "tn", w: "Vanakkam", lang: "ta", s: "Hello in Tamil, in Tamil Nadu", r: "Tamil Nadu", c: "#ffb627", c2: "#ff4f79", a: [122, 318], d: "r" },
    { k: "tel", w: "Namaskaram andi", lang: "te", s: "A warm hello in Telugu, Andhra Pradesh and Telangana", r: "Andhra & Telangana", c: "#ff8fab", c2: "#ffe066", a: [147.3, 259.1], d: "r" },
    { k: "bih", w: "Pranam", lang: "bho", s: "A respectful hello in Bhojpuri and Maithili, Bihar", r: "Bihar", c: "#ffb86b", c2: "#ffe7a3", a: [203.8, 139.2], d: "l" },
    { k: "wb", w: "Nomoskar", lang: "bn", s: "Hello in Bengali, West Bengal", r: "West Bengal", c: "#ff6b5e", c2: "#ffe3c2", a: [224, 165], d: "r" },
    { k: "sik", w: "Tashi Delek", lang: "sip", s: "A blessing and hello in Sikkimese, Sikkim", r: "Sikkim", c: "#9be7ff", c2: "#fff3b0", a: [233.5, 118.9], d: "l" },
    { k: "meg", w: "Khublei", lang: "kha", s: "Hello and thanks in Khasi, Meghalaya", r: "Meghalaya", c: "#7ee8c7", c2: "#d4ff8a", a: [265.2, 143.3], d: "l" },
    { k: "man", w: "Khurumjari", lang: "mni", s: "Hello in Meitei, Manipur", r: "Manipur", c: "#c3a6ff", c2: "#ffb3d9", a: [293.6, 153], d: "l" },
    { k: "miz", w: "Chibai", lang: "lus", s: "Hello in Mizo, Mizoram", r: "Mizoram", c: "#8ef0ff", c2: "#b9ffb0", a: [282.3, 171.4], d: "l" }
  ];
  var STEP = 3600, NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var hello = $("jhHello"), hw = $("jhW"), hs = $("jhS"), tag = $("jhTag"), tw = $("jhTw"), tr = $("jhTr"), lift = $("jhLift"), liftP = $("jhLiftP"), anc = $("jhAnc"), wrap = $("jhMapW");
  var paths = {};
  [].forEach.call(document.querySelectorAll(".jh-rg"), function (p) { paths[p.getAttribute("data-r")] = p; });

  // a small pin on every language region
  var pins = REG.map(function (r) {
    var c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", r.a[0]); c.setAttribute("cy", r.a[1]); c.setAttribute("r", 2.2);
    c.setAttribute("class", "jh-pin"); c.setAttribute("fill", r.c); c.setAttribute("stroke", "#0c0b22"); c.setAttribute("stroke-width", "1");
    $("jhPins").appendChild(c); return c;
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
    REG.forEach(function (q, k) { paths[q.k].classList.toggle("on", k === cur); pins[k].setAttribute("r", k === cur ? 3.8 : 2.2); });
    liftP.setAttribute("d", paths[r.k].getAttribute("d"));
    anc.setAttribute("cx", r.a[0]); anc.setAttribute("cy", r.a[1]);
    if (!reduce) { lift.classList.remove("up"); void lift.offsetWidth; lift.classList.add("up"); }
    function text() { var d = r.d === "l" && innerWidth < 560 ? "r" : r.d; tag.classList.toggle("l", d === "l"); tag.classList.toggle("r", d === "r"); if (hw.textContent !== r.w) { hw.textContent = r.w; } hw.lang = r.lang; hs.textContent = r.s; tw.textContent = r.w; tw.lang = r.lang; tr.textContent = r.r; }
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
