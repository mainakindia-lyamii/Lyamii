/* Lyamii reviews: renders guest reviews from data/reviews.js.
   Home page: <section id="reviews" hidden> shows up to 6 and stays hidden while there are none.
   Reviews page: #rv-all lists every review with a summary and filter. */
(function () {
  "use strict";
  var real = (window.LYAMII_REVIEWS || []).filter(function (r) { return r && r.name && r.text; });
  run(real, false);
  function run(R, SAMPLE) {
  R = R.filter(function (r) { return r && r.name && r.text; });
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function flag(cc) {
    cc = String(cc || "").toUpperCase(); if (!/^[A-Z]{2}$/.test(cc)) { return ""; }
    return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1));
  }
  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(n * 2) / 2)); var s = "";
    for (var i = 1; i <= 5; i++) { s += '<i class="' + (i <= n ? "on" : (i - 0.5 === n ? "half" : "")) + '" aria-hidden="true">★</i>'; }
    return '<span class="rv-stars" role="img" aria-label="' + n + ' out of 5 stars">' + s + '</span>';
  }
  function initials(name) { return String(name).split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase(); }
  function month(d) {
    var m = /^(\d{4})-(\d{2})/.exec(d || ""); if (!m) { return ""; }
    return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2] - 1] + " " + m[1];
  }
  function card(r) {
    var av = r.photo ? '<img src="' + esc(r.photo) + '" alt="" decoding="async" width="56" height="56">' : '<svg class="av-ph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8.6" r="4.3"/><path d="M3.4 21.2c.5-4.7 4.2-7.2 8.6-7.2s8.1 2.5 8.6 7.2z"/></svg>';
    var trip = r.trip ? (r.tripUrl ? '<a href="' + esc(r.tripUrl) + '">' + esc(r.trip) + '</a>' : esc(r.trip)) : "";
    return '<article class="rv-card">' + (SAMPLE ? '<span class="rv-sample">Sample</span>' : "") + '<header class="rv-who"><div class="rv-av">' + av + '</div><div><b>' + esc(r.name) + '</b>' +
      '<small>' + (flag(r.cc) ? '<span class="rv-flag" aria-hidden="true">' + flag(r.cc) + '</span> ' : "") + esc(r.country || "") + '</small></div></header>' +
      (+r.rating > 0 ? stars(r.rating) : "") + (r.title ? '<h3>' + esc(r.title) + '</h3>' : "") + '<p>' + esc(r.text) + '</p>' +
      ((trip || month(r.date)) ? '<div class="rv-meta">' + trip + (trip && month(r.date) ? ' · ' : "") + esc(month(r.date)) + '</div>' : "") + '</article>';
  }
  function summary() {
    var rated = R.filter(function (r) { return +r.rating > 0; });
    var avg = rated.length ? rated.reduce(function (a, r) { return a + (+r.rating || 0); }, 0) / rated.length : 0;
    var cs = {}; R.forEach(function (r) { if (r.country) { cs[r.country] = 1; } });
    return '<div class="rv-sum">' + (rated.length ? '<b>' + avg.toFixed(1) + '</b>' + stars(avg) : "") + '<span>' + R.length + ' review' + (R.length === 1 ? "" : "s") +
      ' from travellers in ' + Object.keys(cs).length + ' countr' + (Object.keys(cs).length === 1 ? "y" : "ies") + '</span></div>';
  }

  /* side-sliding strip: buttons, progress bar and a gentle auto-advance that stops when the visitor interacts */
  function initSlide(root, track) {
    var prev = root.querySelector(".rv-prev"), next = root.querySelector(".rv-next"), bar = root.querySelector(".rv-prog span");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, paused = false, visible = false, timer = 0, resume = 0;
    function step() { var c = track.querySelector(".rv-card"); return c ? c.getBoundingClientRect().width + 14 : 320; }
    function max() { return track.scrollWidth - track.clientWidth; }
    function sync() {
      var m = max(), x = track.scrollLeft, w = m > 0 ? track.clientWidth / track.scrollWidth : 1;
      if (bar) { bar.style.width = Math.max(w * 100, 12) + "%"; bar.style.transform = "translateX(" + (m > 0 ? (x / m) * (100 / Math.max(w, .12) - 100) : 0) + "%)"; }
      if (prev) { prev.disabled = x < 4; } if (next) { next.disabled = x > m - 4; }
    }
    function go(dir) { var m = max(); if (dir > 0 && track.scrollLeft > m - 6) { track.scrollTo({ left: 0 }); } else { track.scrollBy({ left: dir * step() * (track.clientWidth > 700 ? 2 : 1) }); } }
    function hold() { paused = true; clearTimeout(resume); resume = setTimeout(function () { paused = false; }, 6000); }
    if (prev) { prev.addEventListener("click", function () { hold(); go(-1); }); }
    if (next) { next.addEventListener("click", function () { hold(); go(1); }); }
    track.addEventListener("scroll", function () { requestAnimationFrame(sync); }, { passive: true });
    ["pointerdown", "wheel", "touchstart", "focusin", "mouseenter"].forEach(function (e) { track.addEventListener(e, hold, { passive: true }); });
    track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { hold(); go(1); } else if (e.key === "ArrowLeft") { hold(); go(-1); } });
    window.addEventListener("resize", sync);
    if (!reduce) {
      if ("IntersectionObserver" in window) { new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: .35 }).observe(root); } else { visible = true; }
      timer = setInterval(function () { if (!paused && visible && !document.hidden) { go(1); } }, 3800);
    }
    sync();
  }
  R.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });

  var home = document.getElementById("reviews");
  if (home && R.length) {
    var g = home.querySelector(".rv-slide"), s = home.querySelector(".rv-sumwrap");
    if (s) { s.innerHTML = summary(); }
    if (g) {
      var pick = R.filter(function (r) { return !(+r.rating > 0) || r.rating >= 4; });
      /* photos first so the strip looks lively, then the rest; the strip is short, "All reviews" has the rest */
      pick = pick.filter(function (r) { return r.photo; }).slice(0, 14).concat(pick.filter(function (r) { return !r.photo; }).slice(0, 6));
      g.innerHTML = pick.map(card).join("") + '<div class="rv-card rv-end"><b>' + R.length + ' travellers</b><span>have shared their journey with us.</span><a href="reviews.html">Read all reviews <span aria-hidden="true">→</span></a></div>';
      initSlide(home, g);
    }
    home.hidden = false;
  }

  var all = document.getElementById("rv-all");
  if (all) {
    var sumEl = document.getElementById("rv-summary"), sel = document.getElementById("rv-filter"), empty = document.getElementById("rv-empty");
    if (!R.length) { if (empty) { empty.hidden = false; } if (sel) { sel.parentNode.style.display = "none"; } return; }
    if (sumEl) { sumEl.innerHTML = summary(); }
    if (sel) {
      var trips = []; R.forEach(function (r) { if (r.trip && trips.indexOf(r.trip) < 0) { trips.push(r.trip); } });
      sel.innerHTML = '<option value="">All trips</option>' + trips.sort().map(function (t) { return '<option>' + esc(t) + '</option>'; }).join("");
      sel.addEventListener("change", draw);
    }
    function draw() { var t = sel ? sel.value : ""; all.innerHTML = R.filter(function (r) { return !t || r.trip === t; }).map(card).join(""); }
    draw();
  }
  if (SAMPLE) {
    var note = document.createElement("div"); note.className = "rv-preview-note"; note.setAttribute("role", "status");
    note.textContent = "Preview: these are sample reviews for checking the design. Only visitors using the ?preview=reviews link see them.";
    document.body.appendChild(note);
  }
  }
})();
