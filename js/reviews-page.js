/* Lyamii reviews page: guest-photo hero and the review wall.
   Reviews come from data/reviews.js. Entries with a name, text and rating are published;
   entries still blank show as empty "coming soon" slots. Add ?preview=reviews to the URL to see the design with sample text. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- hero: "thank you" in our guests' languages ---------- */
  var say = document.getElementById("rwSay"), lang = document.getElementById("rwLang");
  if (say && !reduce) {
    var TY = [["thank you.", "English"], ["danke.", "German"], ["merci.", "French"], ["grazie.", "Italian"], ["gracias.", "Spanish"], ["obrigado.", "Portuguese"], ["dank je.", "Dutch"], ["tack.", "Swedish"], ["dziękuję.", "Polish"], ["धन्यवाद.", "Hindi"], ["ありがとう.", "Japanese"], ["ευχαριστώ.", "Greek"]];
    var w = say.querySelector(".rw-w"), ti = 0;
    setInterval(function () {
      if (document.hidden) { return; }
      w.classList.add("out");
      setTimeout(function () { ti = (ti + 1) % TY.length; w.textContent = TY[ti][0]; if (lang) { lang.textContent = TY[ti][1]; } w.classList.remove("out"); }, 380);
    }, 2600);
  }

  /* ---------- wall ---------- */
  var wall = document.getElementById("rwWall");
  if (!wall) { return; }
  var list = Array.isArray(window.LYAMII_REVIEWS) ? window.LYAMII_REVIEWS.filter(function (r) { return r && typeof r === "object"; }) : [];
  var ok = function (r) { return !!(r.name && r.text); };
  var preview = /[?&]preview=reviews\b/.test(location.search);
  var R = list.filter(ok), blanks = list.length - R.length;
  if (!list.length) { blanks = 6; }
  if (preview) {
    var S = [
      ["Sample guest", "Germany", "DE", "The Desert Kingdoms", "royal.html", 5, "Sample headline", "This is sample text to preview the design. Your guest's own words will replace it once you add their review in data/reviews.js. A longer review wraps over several lines and gets a Read more button when it runs long, so every card stays neat on the wall."],
      ["Sample guest", "France", "FR", "The Imperial Triangle", "royal.html", 5, "", "Sample text to check how a shorter review looks on the wall."],
      ["Sample guest", "Italy", "IT", "Kingdoms of the South", "royal.html", 4, "Sample headline", "Sample text. A medium-length review sits here, so you can see how the cards of different lengths stack together in the wall."]
    ];
    R = R.concat(S.map(function (s, i) { return { name: s[0], country: s[1], cc: s[2], trip: s[3], tripUrl: s[4], rating: s[5], title: s[6], text: s[7], date: "2026-0" + (9 - i), sample: true }; }));
    blanks = Math.max(0, blanks - 3);
  }

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function flag(cc) { cc = String(cc || "").toUpperCase(); return /^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : ""; }
  function stars(n) { n = Math.max(0, Math.min(5, Math.round((+n || 0) * 2) / 2)); var s = ""; for (var i = 1; i <= 5; i++) { s += '<i class="' + (i <= n ? "" : (i - 0.5 === n ? "half" : "off")) + '" aria-hidden="true">★</i>'; } return '<span class="rw-stars" role="img" aria-label="' + n + ' out of 5 stars">' + s + "</span>"; }
  function initials(n) { return String(n).split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase(); }
  function month(d) { var m = /^(\d{4})-(\d{2})/.exec(d || ""); return m ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1] + " " + m[1] : ""; }
  function safeUrl(u) { u = String(u || ""); return /^(https?:\/\/|[a-z0-9][\w\-\/.]*\.(html|jpe?g|png|webp)$)/i.test(u) ? u : ""; }
  function trip(r) { if (!r.trip) { return ""; } var u = safeUrl(r.tripUrl); return u ? '<a class="rw-trip" href="' + esc(u) + '">' + esc(r.trip) + "</a>" : '<span class="rw-trip">' + esc(r.trip) + "</span>"; }
  function avatar(r) { var p = safeUrl(r.photo); return '<span class="rw-av">' + (p ? '<img src="' + esc(p) + '" alt="" decoding="async" width="46" height="46">' : '<svg class="av-ph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8.6" r="4.3"/><path d="M3.4 21.2c.5-4.7 4.2-7.2 8.6-7.2s8.1 2.5 8.6 7.2z"/></svg>') + "</span>"; }
  var QM = '<svg class="rx-wm" viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V22C0 9 7 1.5 19 0l2 5c-7 2-10 6-10.5 12H20v19zm27 0V22C27 9 34 1.5 46 0l2 5c-7 2-10 6-10.5 12H47v19z"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>';
  function card(r) {
    var f = flag(r.cc);
    var src = r.source ? '<span class="rx-src">' + (/whatsapp/i.test(r.source) ? WA : "") + "Shared on " + esc(r.source) + "</span>" : '<span class="rx-src">Lyamii guest</span>';
    return '<article class="rx">' + (r.sample ? '<span class="rw-sample">Sample</span>' : "") + QM +
      '<div class="rx-h"><span class="rx-avw">' + avatar(r) + (f ? '<i class="rx-fl" aria-hidden="true">' + f + "</i>" : "") + "</span>" +
      '<span class="rx-id"><b>' + esc(r.name) + "</b><small>" + esc([r.country, month(r.date)].filter(Boolean).join(" · ")) + "</small></span></div>" +
      (+r.rating > 0 ? stars(r.rating) : "") +
      (r.title ? "<h3>" + esc(r.title) + "</h3>" : "") + '<p class="rw-q">' + esc(r.text) + "</p>" +
      '<button type="button" class="rw-more" hidden>Read more</button>' +
      (trip(r) ? '<div class="rx-f">' + trip(r) + "</div>" : "") + "</article>";
  }
  function blank() {
    return '<article class="rw-card blank" aria-label="Review slot, coming soon"><div class="rw-top">' + stars(0) + '<span class="rw-stamp" aria-hidden="true">Soon</span></div>' +
      '<div class="rw-ln" style="width:92%"></div><div class="rw-ln" style="width:100%"></div><div class="rw-ln" style="width:78%"></div><div class="rw-ln" style="width:60%"></div>' +
      '<p class="rw-blank-t">A guest’s story will appear here.</p><div class="rw-who"><span class="rw-av"></span><div><div class="rw-ln" style="width:110px;margin:4px 0"></div><div class="rw-ln" style="width:70px;margin:6px 0 0"></div></div></div></article>';
  }

  R.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  var spot = document.getElementById("rwSpot"), sum = document.getElementById("rwSum"), chips = document.getElementById("rwChips"), from = document.getElementById("rwFrom");
  var best = null;
  if (sum && R.length) {
    var rated = R.filter(function (r) { return +r.rating > 0; });
    var avg = rated.length ? rated.reduce(function (a, r) { return a + (+r.rating || 0); }, 0) / rated.length : 0;
    var cs = {}; R.forEach(function (r) { if (r.country) { cs[r.country] = r.cc; } });
    var n = Object.keys(cs).length;
    sum.innerHTML = (rated.length ? "<b>" + avg.toFixed(1) + "</b>" : "<b>" + R.length + "</b>") + "<div>" + (rated.length ? stars(avg) : "<strong>guest reviews</strong>") + "<small>" + (rated.length ? R.length + " review" + (R.length === 1 ? "" : "s") + (n ? " · " : "") : "") + (n ? "travellers from " + n + " countr" + (n === 1 ? "y" : "ies") : "") + "</small></div>";
    sum.hidden = false;
    if (from && n) {
      from.innerHTML = Object.keys(cs).sort().map(function (c) { return "<span><i aria-hidden=\"true\">" + flag(cs[c]) + "</i>" + esc(c) + "</span>"; }).join("");
      document.getElementById("rwFromSec").hidden = false;
    }
  }
  var filter = "";
  var trips = []; R.forEach(function (r) { if (r.trip && trips.indexOf(r.trip) < 0) { trips.push(r.trip); } });
  if (chips && trips.length > 1) {
    chips.innerHTML = '<button type="button" data-t="" aria-pressed="true">All trips</button>' + trips.sort().map(function (t) { return '<button type="button" data-t="' + esc(t) + '" aria-pressed="false">' + esc(t) + "</button>"; }).join("");
    chips.hidden = false;
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) { return; }
      filter = b.getAttribute("data-t");
      [].forEach.call(chips.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      draw();
    });
  }
  var lastCols = 0, ROWS = 3;
  var track = document.getElementById("rwTrack"), slide = document.getElementById("rwSlide"), bar = document.getElementById("rwBar");
  var prev = document.getElementById("rwPrev"), next = document.getElementById("rwNext");
  function colCount() { var w = wall.clientWidth || window.innerWidth; return w > 900 ? 3 : (w > 620 ? 2 : 1); }
  var AC = ["#1aa094", "#e23a78", "#e08e0b"];
  function paint(h, k) { return h.replace(/^<article class="(rx|rw-card)/, '<article style="--ac:' + AC[k % 3] + ";animation-delay:" + (-(k * 1.9) % 8).toFixed(1) + 's" class="$1'); }
  function clipCheck(root) {
    [].forEach.call(root.querySelectorAll(".rx"), function (c) {
      c.classList.add("clip");
      var q = c.querySelector(".rw-q"), b = c.querySelector(".rw-more");
      if (q.scrollHeight > q.clientHeight + 4) { b.hidden = false; } else { c.classList.remove("clip"); b.hidden = true; }
    });
  }
  function draw() {
    var shown = R.filter(function (r) { return !filter || r.trip === filter; });
    var items = shown.map(card);
    if (!filter) { for (var i = 0; i < blanks; i++) { items.push(blank()); } }
    items = items.map(paint);
    var n = colCount(); lastCols = n;
    var first = items.slice(0, n * ROWS), rest = items.slice(n * ROWS);
    wall.className = "rx-grid cols-" + n;
    wall.innerHTML = first.join("");
    clipCheck(wall);
    if (track) {
      track.innerHTML = rest.join("");
      slide.hidden = !rest.length;
      document.getElementById("rwSlideN").textContent = rest.length ? rest.length + " more stories" : "";
      clipCheck(track);
      track.scrollLeft = 0; sync();
    }
  }
  function sync() {
    if (!track) { return; }
    var m = track.scrollWidth - track.clientWidth;
    var p = m > 0 ? track.scrollLeft / m : 0;
    if (bar) { bar.style.setProperty("--p", (track.clientWidth / Math.max(track.scrollWidth, 1)) * 100 + "%"); bar.style.setProperty("--x", p * (100 - (track.clientWidth / Math.max(track.scrollWidth, 1)) * 100) + "%"); }
    if (prev) { prev.disabled = track.scrollLeft < 4; }
    if (next) { next.disabled = track.scrollLeft > m - 4; }
  }
  function step(d) { var c = track.querySelector(".rx"); var w = c ? c.getBoundingClientRect().width + 24 : 360; track.scrollBy({ left: d * w * Math.max(1, Math.floor(track.clientWidth / w)), behavior: reduce ? "auto" : "smooth" }); }
  if (track) {
    track.addEventListener("scroll", sync, { passive: true });
    prev.addEventListener("click", function () { step(-1); });
    next.addEventListener("click", function () { step(1); });
    track.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") { e.preventDefault(); step(1); } if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); } });
  }
  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (colCount() !== lastCols) { draw(); } else { sync(); } }, 150); });
  function moreToggle(e) {
    var b = e.target.closest(".rw-more"); if (!b) { return; }
    var c = b.closest(".rx"), open = c.classList.toggle("clip");
    b.textContent = open ? "Read more" : "Show less";
  }
  wall.addEventListener("click", moreToggle);
  if (track) { track.addEventListener("click", moreToggle); }
  draw();
  /* hero bubble: short lines from real reviews */
  var bub = document.getElementById("rwBub");
  if (bub && R.length) {
    var lines = R.map(function (r) {
      var t = String(r.title || "").trim();
      if (!t) { t = String(r.text).split(/(?<=[.!?])\s+/)[0]; }
      if (t.length > 120) { t = t.slice(0, 117).replace(/\s+\S*$/, "") + "…"; }
      return { t: t, w: r.name + (r.country ? ", " + r.country : "") + (r.sample ? " (sample)" : "") };
    });
    var bi = 0, bq = document.getElementById("rwBubQ"), bw = document.getElementById("rwBubW");
    var show = function () { bq.textContent = lines[bi].t; bw.textContent = lines[bi].w; };
    show(); bub.hidden = false;
    if (lines.length > 1 && !reduce) {
      setInterval(function () {
        if (document.hidden) { return; }
        bub.classList.add("out");
        setTimeout(function () { bi = (bi + 1) % lines.length; show(); bub.classList.remove("out"); }, 500);
      }, 5200);
    }
  }
  if (preview) {
    var note = document.createElement("div"); note.className = "rv-preview-note"; note.setAttribute("role", "status");
    note.textContent = "Preview: cards marked Sample are placeholder text for checking the design. Visitors without ?preview=reviews never see them.";
    document.body.appendChild(note);
  }
})();
