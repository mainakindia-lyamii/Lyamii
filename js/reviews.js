/* Lyamii reviews: renders guest reviews from data/reviews.js.
   Home page: <section id="reviews" hidden> shows up to 6 and stays hidden while there are none.
   Reviews page: #rv-all lists every review with a summary and filter. */
(function () {
  "use strict";
  /* Preview: with ?preview=reviews and no real reviews yet, load clearly labelled sample reviews
     (data/reviews-sample.js) so the design can be checked. Normal visitors never see them. */
  var real = (window.LYAMII_REVIEWS || []).filter(function (r) { return r && r.name && r.text && r.rating; });
  if (!real.length && /[?&]preview=reviews\b/.test(location.search) && !window.LYAMII_SAMPLE_REVIEWS) {
    var sc = document.createElement("script"); sc.src = "data/reviews-sample.js?v=20261215a";
    sc.onload = function () { run(window.LYAMII_SAMPLE_REVIEWS || [], true); };
    document.body.appendChild(sc);
  } else { run(real, false); }
  function run(R, SAMPLE) {
  R = R.filter(function (r) { return r && r.name && r.text && r.rating; });
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function flag(cc) {
    cc = String(cc || "").toUpperCase(); if (!/^[A-Z]{2}$/.test(cc)) { return ""; }
    return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1));
  }
  function stars(n) {
    n = Math.max(0, Math.min(5, Math.round(n))); var s = "";
    for (var i = 1; i <= 5; i++) { s += '<i class="' + (i <= n ? "on" : "") + '" aria-hidden="true">★</i>'; }
    return '<span class="rv-stars" role="img" aria-label="' + n + ' out of 5 stars">' + s + '</span>';
  }
  function initials(name) { return String(name).split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase(); }
  function month(d) {
    var m = /^(\d{4})-(\d{2})/.exec(d || ""); if (!m) { return ""; }
    return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m[2] - 1] + " " + m[1];
  }
  function card(r) {
    var av = r.photo ? '<img src="' + esc(r.photo) + '" alt="" loading="lazy" width="56" height="56">' : '<span>' + esc(initials(r.name)) + '</span>';
    var trip = r.trip ? (r.tripUrl ? '<a href="' + esc(r.tripUrl) + '">' + esc(r.trip) + '</a>' : esc(r.trip)) : "";
    return '<article class="rv-card">' + (SAMPLE ? '<span class="rv-sample">Sample</span>' : "") + '<header class="rv-who"><div class="rv-av">' + av + '</div><div><b>' + esc(r.name) + '</b>' +
      '<small>' + (flag(r.cc) ? '<span class="rv-flag" aria-hidden="true">' + flag(r.cc) + '</span> ' : "") + esc(r.country || "") + '</small></div></header>' +
      stars(r.rating) + (r.title ? '<h3>' + esc(r.title) + '</h3>' : "") + '<p>' + esc(r.text) + '</p>' +
      '<div class="rv-meta">' + trip + (trip && month(r.date) ? ' · ' : "") + esc(month(r.date)) + '</div></article>';
  }
  function summary() {
    var avg = R.reduce(function (a, r) { return a + (+r.rating || 0); }, 0) / R.length;
    var cs = {}; R.forEach(function (r) { if (r.country) { cs[r.country] = 1; } });
    return '<div class="rv-sum"><b>' + avg.toFixed(1) + '</b>' + stars(avg) + '<span>' + R.length + ' review' + (R.length === 1 ? "" : "s") +
      ' from travellers in ' + Object.keys(cs).length + ' countr' + (Object.keys(cs).length === 1 ? "y" : "ies") + '</span></div>';
  }
  R.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });

  var home = document.getElementById("reviews");
  if (home && R.length) {
    var g = home.querySelector(".rv-grid"), s = home.querySelector(".rv-sumwrap");
    if (s) { s.innerHTML = summary(); }
    if (g) { g.innerHTML = R.filter(function (r) { return r.rating >= 4; }).slice(0, 6).map(card).join(""); }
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
