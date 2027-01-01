/* Lyamii motion kit. Adds scroll animation to every page.
   Only content that starts below the screen is animated, and every effect clears itself afterwards.
   Add ?nomotion to any address to see the page without it. */
(function () {
  if (window.LYAMII_MOTION) { return; }
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]nomotion/.test(location.search)) { return; }
  if (document.querySelector(".soon-cover, .mappage")) { return; }
  var main = document.querySelector("main");
  if (!main) { return; }
  window.LYAMII_MOTION = 1;
  var de = document.documentElement;
  de.classList.add("mo");
  var H = innerHeight;

  /* ---- scroll progress, header, hero parallax ---- */
  var bar = document.createElement("div");
  bar.className = "mo-progress"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var nav = document.querySelector(".top");
  var hero = document.querySelector(".hero, .phero, .ahero, .sthero, .jhero");
  var parts = [];
  if (hero) {
    Array.prototype.forEach.call(hero.children, function (c) {
      if (/^(SCRIPT|STYLE)$/.test(c.tagName) || c.matches(".top") || c.querySelector(".top") || c.querySelector("input,select,textarea,form")) { return; }
      if (/absolute|fixed|sticky/.test(getComputedStyle(c).position)) { return; }
      parts.push(c);
    });
  }
  var lastY = scrollY, ticking = false;
  function frame() {
    ticking = false;
    var y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    if (nav) {
      var menuOpen = nav.querySelector(".links.open") || nav.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
      nav.classList.toggle("mo-hide", !menuOpen && y > lastY + 2 && y > 520);
      if (y < lastY - 2 || y < 120) { nav.classList.remove("mo-hide"); }
    }
    lastY = y;
    if (parts.length && y < H * 1.2) {
      var f = Math.max(0, 1 - y / (H * 0.8));
      parts.forEach(function (p) { p.style.translate = "0 " + (y * 0.16).toFixed(1) + "px"; p.style.opacity = f.toFixed(3); });
    }
  }
  addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  addEventListener("resize", function () { H = innerHeight; });
  frame();

  /* ---- reveal on scroll ---- */
  var seen = new WeakSet(), COL_MAX = 6;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { show(e.target); }
      else if (e.boundingClientRect.top < 0) { io.unobserve(e.target); clear(e.target); } /* already scrolled past */
    });
  }, { rootMargin: "0px 0px -7% 0px", threshold: 0.01 });

  function show(el) {
    io.unobserve(el);
    if (el.dataset.moD) { el.style.transitionDelay = el.dataset.moD + "ms"; }
    el.classList.add("mo-in");
    setTimeout(function () { clear(el); }, 2800);
  }
  function clear(el) {
    el.classList.remove("mo-b", "mo-h", "mo-img", "mo-g", "mo-in");
    el.style.transitionDelay = ""; el.removeAttribute("data-mo-d");
    if (el.__moKids) {
      el.__moKids.forEach(function (k) { k.classList.remove("mo-c"); k.style.transitionDelay = ""; });
      el.__moKids = null;
    }
  }
  function kind(c) {
    if (/^H[1-6]$/.test(c.tagName) || c.classList.contains("eyebrow")) { return "mo-h"; }
    if (/^(IMG|PICTURE|FIGURE)$/.test(c.tagName)) { return "mo-img"; }
    return "mo-b";
  }
  function kids(c) {
    return Array.prototype.filter.call(c.children, function (k) { return k.offsetHeight && !/^(SCRIPT|STYLE)$/.test(k.tagName); });
  }
  function gridLike(c) {
    if (c.tagName === "FORM" || c.tagName === "UL" && c.closest("nav")) { return false; }
    var cs = getComputedStyle(c);
    if (!/grid|flex/.test(cs.display) || cs.flexDirection === "column" || /auto|scroll/.test(cs.overflowX)) { return false; }
    return kids(c).length >= 3;
  }
  function addGrid(c) {
    var ks = kids(c), tall = c.offsetHeight > H * 0.9;
    if (!tall) {
      ks.forEach(function (k, i) { k.classList.add("mo-c"); k.style.transitionDelay = Math.min(i, 9) * 85 + "ms"; });
      c.__moKids = ks; c.classList.add("mo-g"); io.observe(c);
      return;
    }
    /* a long grid: each card reveals when you reach its row */
    var top0 = ks[0].offsetTop, cols = 0;
    ks.forEach(function (k) { if (k.offsetTop === top0) { cols++; } });
    cols = Math.max(1, Math.min(COL_MAX, cols));
    ks.forEach(function (k, i) {
      if (k.getBoundingClientRect().top <= H) { return; }
      /* each card is revealed directly, staggered across its row */
      k.dataset.moD = (i % cols) * 90;
      k.classList.add("mo-b");
      io.observe(k);
    });
  }
  /* sideways galleries and carousels are never animated, so their swiping and snapping stay exactly as built */
  function hasScroller(c, d) {
    var cs = getComputedStyle(c);
    if (/auto|scroll/.test(cs.overflowX) && c.scrollWidth > c.clientWidth + 4 || c.id === "gallery" || c.hasAttribute("data-nomotion")) { return true; }
    if (d >= 3) { return false; }
    return Array.prototype.some.call(c.children, function (k) { return k.offsetHeight && hasScroller(k, d + 1); });
  }
  /* Measuring the whole page at once made long pages stutter while loading. Each part is now looked at only
     when it is about one screen away, just before it can be seen. */
  var level = new WeakMap(), ready = new WeakSet();
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { return; }
      near.unobserve(e.target); ready.add(e.target); step(e.target, level.get(e.target) || 0);
    });
  }, { rootMargin: "0px 0px 900px 0px" });
  function walk(el, depth) {
    Array.prototype.forEach.call(el.children, function (c) {
      if (seen.has(c) || /^(SCRIPT|STYLE|DIALOG|NOSCRIPT|TEMPLATE)$/.test(c.tagName)) { return; }
      if (ready.has(c)) { step(c, depth); return; }
      if (!level.has(c)) { level.set(c, depth); near.observe(c); }
    });
  }
  function step(c, depth) {
    if (seen.has(c) || !c.isConnected || !c.offsetHeight) { return; }
    var cs = getComputedStyle(c);
    if (/fixed|sticky/.test(cs.position)) { return; }
    var top = c.getBoundingClientRect().top;
    if (c.offsetHeight > H * 0.8 && c.children.length && depth < 4 && c.tagName !== "FORM" && c.scrollWidth <= c.clientWidth + 4 && !gridLike(c)) {
      walk(c, depth + 1); return;
    }
    if (top <= H) {
      /* starts on screen: leave it, but its lower children may still start below */
      if (c.offsetHeight > H * 0.4 && c.children.length && depth < 4 && c.tagName !== "FORM") { walk(c, depth + 1); }
      return;
    }
    seen.add(c);
    if (hasScroller(c, 0)) { return; }
    if (gridLike(c)) { addGrid(c); return; }
    var hasGrid = depth < 4 && kids(c).some(function (k) { return gridLike(k); }) && c.tagName !== "FORM";
    if (hasGrid) { seen.delete(c); walk(c, depth + 1); return; }
    c.classList.add(kind(c)); io.observe(c);
  }
  function scan() { walk(main, 0); }
  scan();

  /* content that pages build with script (tour cards, blog lists) is picked up as it appears */
  var t;
  new MutationObserver(function (ms) {
    if (!ms.some(function (m) { return m.addedNodes.length; })) { return; }
    clearTimeout(t); t = setTimeout(scan, 250);
  }).observe(main, { childList: true, subtree: true });

  /* safety nets: printing, keyboard focus, and a fast jump leave nothing hidden */
  addEventListener("beforeprint", function () { document.querySelectorAll(".mo-b,.mo-h,.mo-img,.mo-g,.mo-c").forEach(function (el) { io.unobserve(el); clear(el); }); });
  document.addEventListener("focusin", function (e) {
    var el = e.target.closest(".mo-b,.mo-h,.mo-img,.mo-g,.mo-c"); if (el) { io.unobserve(el); clear(el); }
  });
  var idle;
  addEventListener("scroll", function () {
    clearTimeout(idle);
    idle = setTimeout(function () {
      document.querySelectorAll(".mo-b,.mo-h,.mo-img,.mo-g").forEach(function (el) {
        if (!el.classList.contains("mo-in") && el.getBoundingClientRect().top < innerHeight * 0.95) { show(el); }
      });
    }, 220);
  }, { passive: true });
})();
