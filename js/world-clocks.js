/* Lyamii world clocks: six live analogue clocks, time zones from the browser (daylight saving handled by Intl) */
(function () {
  var box = document.getElementById("wcGrid");
  if (!box || !window.Intl) return;
  var CITIES = [
    { city: "New Delhi", country: "India", tz: "Asia/Kolkata", home: true },
    { city: "London", country: "United Kingdom", tz: "Europe/London" },
    { city: "New York", country: "United States", tz: "America/New_York" },
    { city: "Dubai", country: "United Arab Emirates", tz: "Asia/Dubai" },
    { city: "Tokyo", country: "Japan", tz: "Asia/Tokyo" },
    { city: "Sydney", country: "Australia", tz: "Australia/Sydney" }
  ];
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function parts(tz, now) {
    var f = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "numeric", second: "numeric", weekday: "short", day: "numeric", month: "short", hourCycle: "h23" });
    var o = {};
    f.formatToParts(now).forEach(function (p) { o[p.type] = p.value; });
    return { h: +o.hour % 24, m: +o.minute, s: +o.second, wd: o.weekday, d: o.day, mo: o.month };
  }
  function offsetMin(tz, now) {   // minutes ahead of UTC
    var p = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(now), o = {};
    p.forEach(function (x) { o[x.type] = +x.value; });
    var asUTC = Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute);
    return Math.round((asUTC - Math.floor(now.getTime() / 60000) * 60000) / 60000);
  }
  function diffText(mins) {
    if (mins === 0) return "Same time as India";
    var a = Math.abs(mins), h = Math.floor(a / 60), m = a % 60;
    return (h ? h + " h" : "") + (h && m ? " " : "") + (m ? m + " min" : "") + (mins > 0 ? " ahead of India" : " behind India");
  }
  var clocks = CITIES.map(function (c) {
    var art = document.createElement("article");
    art.className = "wc" + (c.home ? " home" : "");
    var svg = el("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", class: "wc-face" });
    el("circle", { cx: 50, cy: 50, r: 47, class: "rim" }, svg);
    el("circle", { cx: 50, cy: 50, r: 43, class: "dial" }, svg);
    for (var i = 0; i < 60; i++) {
      var big = i % 5 === 0, a = i * Math.PI / 30, r1 = big ? 34.5 : 37.5, r2 = 40;
      el("line", { x1: 50 + Math.sin(a) * r1, y1: 50 - Math.cos(a) * r1, x2: 50 + Math.sin(a) * r2, y2: 50 - Math.cos(a) * r2, class: big ? "tk big" : "tk" }, svg);
    }
    [12, 3, 6, 9].forEach(function (n, j) {
      var a = j * Math.PI / 2, t = el("text", { x: 50 + Math.sin(a) * 27.5, y: 50 - Math.cos(a) * 27.5 + 3.6, class: "num" }, svg);
      t.textContent = n;
    });
    var phase = el("text", { x: 50, y: 68, class: "ph" }, svg);
    var hh = el("line", { x1: 50, y1: 55, x2: 50, y2: 28, class: "hh" }, svg);
    var mh = el("line", { x1: 50, y1: 57, x2: 50, y2: 16, class: "mh" }, svg);
    var sh = el("g", { class: "sh" }, svg);
    el("line", { x1: 50, y1: 60, x2: 50, y2: 13 }, sh);
    el("circle", { cx: 50, cy: 50, r: 2.6 }, sh);
    el("circle", { cx: 50, cy: 50, r: 1.1, class: "pin" }, svg);
    art.appendChild(svg);
    var info = document.createElement("div");
    info.className = "wc-info";
    info.innerHTML = '<b class="wc-city"></b><span class="wc-country"></span><span class="wc-time"></span><span class="wc-meta"></span>';
    info.querySelector(".wc-city").textContent = c.city;
    info.querySelector(".wc-country").textContent = c.home ? "Lyamii home base" : c.country;
    art.appendChild(info);
    box.appendChild(art);
    return { c: c, art: art, hh: hh, mh: mh, sh: sh, phase: phase, time: info.querySelector(".wc-time"), meta: info.querySelector(".wc-meta") };
  });
  function tick() {
    var now = new Date(), indOff = offsetMin("Asia/Kolkata", now);
    clocks.forEach(function (k) {
      var p = parts(k.c.tz, now), night = p.h < 6 || p.h >= 19;
      k.hh.setAttribute("transform", "rotate(" + ((p.h % 12) * 30 + p.m * 0.5) + " 50 50)");
      k.mh.setAttribute("transform", "rotate(" + (p.m * 6 + p.s * 0.1) + " 50 50)");
      k.sh.setAttribute("transform", "rotate(" + p.s * 6 + " 50 50)");
      k.art.classList.toggle("night", night);
      k.phase.textContent = night ? "night" : (p.h < 12 ? "morning" : p.h < 17 ? "afternoon" : "evening");
      k.time.textContent = (p.h < 10 ? "0" : "") + p.h + ":" + (p.m < 10 ? "0" : "") + p.m;
      k.meta.textContent = p.wd + " " + p.d + " " + p.mo + " · " + (k.c.home ? "IST, GMT+5:30" : diffText(offsetMin(k.c.tz, now) - indOff));
    });
  }
  tick();
  var timer = null;
  function run() { if (!timer) timer = setInterval(tick, 1000); }
  function stop() { clearInterval(timer); timer = null; }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) { tick(); run(); } else stop(); }).observe(box);
  } else run();
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else { tick(); run(); } });
})();
