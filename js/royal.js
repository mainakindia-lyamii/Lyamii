/* Lyamii Royal page: scroll-driven journey, hero effects, season picker and trip personaliser.
   Progressive enhancement: with no script the page still reads top to bottom. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var de = document.documentElement;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- reveal on scroll ---------- */
  if (!RM && "IntersectionObserver" in window) {
    de.classList.add("r-ok");
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    $$(".r-rev").forEach(function (el, i) { el.style.setProperty("--d", (i % 4) * 0.08 + "s"); rio.observe(el); });
    setTimeout(function () { $$(".r-rev:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) { el.classList.add("in"); } }); }, 1200);
  }

  /* ---------- hero: parallax, pointer drift, gold dust ---------- */
  var hero = $(".rhero");
  if (hero && !RM) {
    var bg = $(".rh-bg"), inner = $(".rh-in"), px = 0, py = 0, hv = true;
    hero.addEventListener("pointermove", function (e) {
      px = (e.clientX / innerWidth - 0.5); py = (e.clientY / innerHeight - 0.5);
    }, { passive: true });
    var cv = $(".rh-dust"), ctx = cv && cv.getContext("2d"), P = [], W = 0, Hh = 0, dpr = Math.min(devicePixelRatio || 1, 2);
    function size() { if (!cv) { return; } W = cv.clientWidth; Hh = cv.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    function seed() { P = []; var n = W < 700 ? 26 : 56; for (var i = 0; i < n; i++) { P.push({ x: Math.random() * W, y: Math.random() * Hh, r: Math.random() * 1.8 + 0.4, v: Math.random() * 0.25 + 0.06, s: Math.random() * 6.28, a: Math.random() * 0.6 + 0.25 }); } }
    if (cv) { size(); seed(); addEventListener("resize", function () { size(); seed(); }); }
    new IntersectionObserver(function (es) { hv = es[0].isIntersecting; }).observe(hero);
    var t0 = 0;
    (function tick(t) {
      requestAnimationFrame(tick);
      if (!hv || document.hidden) { return; }
      var y = scrollY;
      if (bg) { bg.style.transform = "translate3d(" + (px * -18).toFixed(1) + "px," + (y * 0.28 + py * -12).toFixed(1) + "px,0)"; }
      if (inner) { inner.style.translate = "0 " + (y * 0.12).toFixed(1) + "px"; inner.style.opacity = clamp(1 - y / (innerHeight * 0.85), 0, 1).toFixed(3); }
      if (ctx) {
        ctx.clearRect(0, 0, W, Hh);
        for (var i = 0; i < P.length; i++) {
          var p = P[i]; p.y -= p.v; p.x += Math.sin(t / 1800 + p.s) * 0.18; p.s += 0.001;
          if (p.y < -6) { p.y = Hh + 6; p.x = Math.random() * W; }
          var tw = 0.55 + 0.45 * Math.sin(t / 700 + p.s * 9);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
          ctx.fillStyle = "rgba(246,221,150," + (p.a * tw).toFixed(3) + ")"; ctx.shadowColor = "rgba(246,200,90,.9)"; ctx.shadowBlur = 8; ctx.fill();
        }
      }
    })(0);
  }

  /* ---------- counters ---------- */
  $$("[data-count]").forEach(function (el) {
    var end = +el.dataset.count;
    if (RM || !("IntersectionObserver" in window)) { el.textContent = end; return; }
    el.textContent = "0";
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) { return; }
      io.disconnect();
      var s = performance.now();
      (function step(n) { var k = clamp((n - s) / 1600, 0, 1), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(end * e); if (k < 1) { requestAnimationFrame(step); } })(s);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* ---------- the journey ---------- */
  var rj = $(".rj"), chs = $$(".rc");
  if (rj && chs.length) {
    var CITY = [
      { n: "Jaipur", lon: 75.82, lat: 26.92, dx: 0, dy: -20, a: "middle" },
      { n: "Pushkar", lon: 74.55, lat: 26.49, dx: 0, dy: 34, a: "middle" },
      { n: "Jodhpur", lon: 73.02, lat: 26.29, dx: 0, dy: -20, a: "middle" },
      { n: "Jaisalmer", lon: 70.91, lat: 26.91, dx: 0, dy: -20, a: "middle" },
      { n: "Udaipur", lon: 73.68, lat: 24.58, dx: 0, dy: 36, a: "middle" }
    ];
    var VW = 600, VH = 330, minLon = 70.4, maxLat = 27.4, K = 0.9, sc = Math.min((VW - 110) / ((76.3 - 70.4) * K), (VH - 80) / (27.4 - 24.1));
    var ox = (VW - (76.3 - 70.4) * K * sc) / 2, oy = (VH - (27.4 - 24.1) * sc) / 2 + 4;
    CITY.forEach(function (c) { c.x = ox + (c.lon - minLon) * K * sc; c.y = oy + (maxLat - c.lat) * sc; });
    var NS = "http://www.w3.org/2000/svg";
    function seg(i) { /* smooth cubic between city i and i+1 (Catmull-Rom) */
      var p0 = CITY[Math.max(0, i - 1)], p1 = CITY[i], p2 = CITY[i + 1], p3 = CITY[Math.min(CITY.length - 1, i + 2)];
      var t = 0.18;
      return "C" + (p1.x + (p2.x - p0.x) * t).toFixed(1) + " " + (p1.y + (p2.y - p0.y) * t).toFixed(1) + "," + (p2.x - (p3.x - p1.x) * t).toFixed(1) + " " + (p2.y - (p3.y - p1.y) * t).toFixed(1) + "," + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
    }
    var d = "M" + CITY[0].x.toFixed(1) + " " + CITY[0].y.toFixed(1);
    for (var i = 0; i < CITY.length - 1; i++) {
      var s = seg(i); d += s;
    }
    var map = $(".rs-map");
    var base, prog, me, nodes = [];
    if (map) {
      map.setAttribute("viewBox", "0 0 " + VW + " " + VH);
      var mk = function (n, a, parent) { var e = document.createElementNS(NS, n); for (var k in a) { e.setAttribute(k, a[k]); } (parent || map).appendChild(e); return e; };
      var th = mk("text", { x: ox + 14, y: oy + 150, "class": "thar" }); th.textContent = "THAR DESERT";
      base = mk("path", { d: d, "class": "base" });
      prog = mk("path", { d: d, "class": "prog" });
      CITY.forEach(function (c) {
        var g = mk("g", { "class": "city" });
        mk("circle", { cx: c.x, cy: c.y, r: 8 }, g);
        var tx = mk("text", { x: c.x + c.dx, y: c.y + c.dy, "text-anchor": c.a }, g); tx.textContent = c.n;
        nodes.push(g);
      });
      me = mk("g", { "class": "me" });
      mk("circle", { r: 12, "class": "ring" }, me); mk("circle", { r: 7, "class": "core" }, me);
    }
    var total = base ? base.getTotalLength() : 0;
    if (prog) { prog.style.strokeDasharray = total; prog.style.strokeDashoffset = total; }
    /* cumulative city lengths measured on the real path */
    var tmp = document.createElementNS(NS, "path"), cl = [0];
    for (var j = 1; j < CITY.length; j++) {
      var dd = "M" + CITY[0].x.toFixed(1) + " " + CITY[0].y.toFixed(1); for (var q = 0; q < j; q++) { dd += seg(q); }
      tmp.setAttribute("d", dd); cl.push(tmp.getTotalLength());
    }
    var scenes = $$(".rs-sc"), ghosts = $$(".rs-ghost"), pips = $$(".rj-pips li"), pipsOl = $(".rj-pips ol"), days = $$(".rday"), ticks = $$(".rs-ticks i"), dayNum = $(".rs-day b");
    var anchors = [], dayTops = [], ticking = false, lastActive = -1, lastDay = -1;
    var ACC = ["#f1b0bb", "#ffb35c", "#8fb8ff", "#f2c46a", "#7fdcd8"], TINT = ["#5b1830", "#5a2a0c", "#0f2a52", "#5a3f0e", "#0b3a43"];
    function measure() {
      anchors = chs.map(function (c) { return c.getBoundingClientRect().top + scrollY + 90; });
      dayTops = days.map(function (c) { return c.getBoundingClientRect().top + scrollY; });
    }
    function setActive(i) {
      if (i === lastActive) { return; } lastActive = i;
      rj.style.setProperty("--tint", TINT[i]); rj.style.setProperty("--acc", ACC[i]);
      chs.forEach(function (c, k) { c.classList.toggle("on", k === i); });
      scenes.forEach(function (c, k) { c.classList.toggle("on", k === i); });
      ghosts.forEach(function (c, k) { c.classList.toggle("on", k === i); });
      pips.forEach(function (c, k) { c.classList.toggle("now", k === i); });
    }
    function frame() {
      ticking = false;
      var ref = scrollY + innerHeight * 0.45, u = 0, n = anchors.length;
      if (ref <= anchors[0]) { u = 0; } else if (ref >= anchors[n - 1]) { u = n - 1; }
      else { for (var i = 0; i < n - 1; i++) { if (ref < anchors[i + 1]) { u = i + (ref - anchors[i]) / (anchors[i + 1] - anchors[i]); break; } } }
      var f = Math.floor(u), fr = u - f, L = f >= n - 1 ? cl[n - 1] : lerp(cl[f], cl[f + 1], fr);
      if (prog) {
        prog.style.strokeDashoffset = (total - L).toFixed(1);
        var pt = base.getPointAtLength(L); me.setAttribute("transform", "translate(" + pt.x.toFixed(1) + "," + pt.y.toFixed(1) + ")");
        nodes.forEach(function (g, k) { g.classList.toggle("seen", u >= k - 0.02); g.classList.toggle("now", Math.round(u) === k); });
      }
      var act = 0; for (var k = 0; k < n; k++) { if (ref >= anchors[k] - 140) { act = k; } }
      setActive(act);
      if (pipsOl) { pipsOl.style.setProperty("--u", (u / (n - 1)).toFixed(3)); pips.forEach(function (c, k) { c.classList.toggle("seen", u >= k - 0.02); }); }
      var dn = 0; for (var m = 0; m < dayTops.length; m++) { if (ref >= dayTops[m]) { dn = m + 1; } }
      dn = clamp(dn, 1, ticks.length || 11);
      if (dn !== lastDay) { lastDay = dn; if (dayNum) { dayNum.textContent = (dn < 10 ? "0" : "") + dn; } ticks.forEach(function (t, k) { t.classList.toggle("on", k < dn); }); }
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
    measure(); frame();
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", function () { measure(); req(); });
    addEventListener("load", function () { measure(); req(); });
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function () { measure(); req(); }); }
  }

  /* ---------- season picker ---------- */
  var mBox = $(".rmonths");
  if (mBox) {
    var MN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var S = function (m) { return m >= 9 || m <= 2 ? "best" : m <= 5 ? "hot" : "rain"; };
    var out = $(".rmonth-out");
    MN.forEach(function (n, m) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.s = S(m); b.dataset.m = m; b.setAttribute("aria-pressed", "false");
      b.innerHTML = n.slice(0, 3) + "<i></i>"; b.setAttribute("aria-label", n + ": " + ({ best: "best season", hot: "hot season", rain: "monsoon season" })[S(m)]);
      mBox.appendChild(b);
    });
    function pick(m) {
      $$("button", mBox).forEach(function (b) { b.setAttribute("aria-pressed", +b.dataset.m === m ? "true" : "false"); });
      var s = S(m), T = {
        best: ["Best season", "Clear skies and comfortable days: the most pleasant time for forts, dunes and lake sunsets. This is when we are busiest, so early enquiries get the pick of the stays."],
        hot: ["Hot season", "Days run hot across the Thar. The route still works, and we adapt the pace with early starts, long midday breaks and more time by the water. Tell us your dates and we will advise."],
        rain: ["Monsoon season", "A quieter, greener Rajasthan with fewer visitors. Weather can reshape the plans, so we build in flexibility. Tell us your dates and we will advise."]
      }[s];
      out.innerHTML = '<div class="v">' + MN[m].slice(0, 3) + "</div><h3>" + T[0] + "</h3><p>" + T[1] + "</p>" +
        (m === 10 ? '<span class="rbadge">Pushkar Camel Fair is held in November</span>' : "");
      window.RMONTH = MN[m];
      document.dispatchEvent(new CustomEvent("royal:month"));
    }
    mBox.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { pick(+b.dataset.m); } });
    pick(new Date().getMonth());
    window.RMONTH = null;
  }

  /* ---------- personaliser -> enquiry ---------- */
  var kit = $(".rkit");
  if (kit) {
    var ORDER = [["who", "Travelling as"], ["when", "Travel window"], ["month", "Planned month"], ["dest", "Interested in"], ["interests", "Experiences"], ["style", "Style"], ["tier", "Stay level"], ["budget", "Investment per person, excluding flights"], ["leg", "Jaisalmer to Udaipur"], ["extras", "Extras"]];
    var st = {}, sum = $(".rsum"), wa = $("#rwa"), send = $("#rsend"), intro = wa && wa.dataset.intro || "Hello Lyamii, I\u2019d like to plan a journey.";
    var text = function () {
      var l = [];
      ORDER.forEach(function (o) {
        var v = o[0] === "month" ? (window.RMONTH_SET ? window.RMONTH : "") : st[o[0]];
        if (v && v.length) { l.push(o[1] + ": " + (Array.isArray(v) ? v.join(", ") : v)); }
      });
      return l;
    };
    var render = function () {
      var l = text();
      sum.textContent = l.length ? l.join("  \u00b7  ") : "Choose what suits you. Every choice is optional, and we tailor the rest with you.";
      if (wa) { wa.href = "https://wa.me/917319234506?text=" + encodeURIComponent(intro + (l.length ? "\n" + l.join("\n") : "")); }
    };
    mBox && mBox.addEventListener("click", function () { window.RMONTH_SET = true; render(); });
    kit.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-k]"); if (!b) { return; }
      var k = b.dataset.k, on = b.getAttribute("aria-pressed") === "true", multi = b.dataset.m === "1" || k === "extras";
      if (multi) {
        b.setAttribute("aria-pressed", on ? "false" : "true");
        st[k] = $$('button[data-k="' + k + '"][aria-pressed="true"]', kit).map(function (x) { return x.dataset.v; });
      } else {
        $$('button[data-k="' + k + '"]', kit).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        if (!on) { b.setAttribute("aria-pressed", "true"); st[k] = b.dataset.v; } else { st[k] = ""; }
      }
      render();
    });
    if (send) { send.addEventListener("click", function () { var n = document.getElementById("eno"); if (n) { n.value = text().join("\n"); } }); }
    render();
  }

  /* ---------- journey filter ---------- */
  var flt = $(".rflt");
  if (flt) {
    flt.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-f]"); if (!b) { return; }
      $$("button", flt).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$(".rcard").forEach(function (c) { c.hidden = b.dataset.f !== "all" && c.dataset.cat.split(" ").indexOf(b.dataset.f) < 0; });
    });
  }

  /* ---------- sticky mobile bar ---------- */
  var bar = $(".rbar");
  if (bar && "IntersectionObserver" in window) {
    var flags = { hero: true, fin: false, foot: false };
    function upd() { var on = !flags.hero && !flags.fin && !flags.foot; bar.classList.toggle("on", on); document.body.classList.toggle("r-bar", on); }
    [[".rhero", "hero"], [".rfinal", "fin"], ["footer", "foot"]].forEach(function (p) {
      var el = $(p[0]); if (!el) { return; }
      new IntersectionObserver(function (es) { flags[p[1]] = es[0].isIntersecting; upd(); }).observe(el);
    });
  }
})();
