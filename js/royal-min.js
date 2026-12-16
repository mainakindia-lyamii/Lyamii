/* Lyamii Royal (minimal edition): reveals, scroll-lit statement, cursor preview and itinerary builder. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var de = document.documentElement;

  /* reveal on scroll */
  if ("IntersectionObserver" in window && !RM) {
    de.classList.add("m-js");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    $$(".m-rv, .m-fig").forEach(function (el, i) { if (el.classList.contains("m-rv")) { el.style.setProperty("--d", (i % 3) * 0.08 + "s"); } io.observe(el); });
  } else { $$(".m-fig").forEach(function (f) { f.classList.add("in"); }); }

  /* statement: words light up as you read */
  var st = $(".m-st");
  if (st) {
    var words = st.textContent.trim().split(/\s+/);
    st.setAttribute("aria-label", words.join(" "));
    st.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + "</span>"; }).join(" ");
    var ws = $$(".w", st);
    if (RM) { ws.forEach(function (w) { w.classList.add("on"); }); }
    else {
      var upd = function () {
        var r = st.getBoundingClientRect(), vh = innerHeight;
        var p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.35), 0, 1), n = Math.round(p * ws.length * 1.08);
        ws.forEach(function (w, i) { w.classList.toggle("on", i < n); });
      };
      addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
    }
  }

  /* hero arch parallax */
  var archImg = $(".m-arch img");
  if (archImg && !RM) {
    var ticking = false;
    addEventListener("scroll", function () {
      if (ticking) { return; } ticking = true;
      requestAnimationFrame(function () { ticking = false; var y = scrollY; if (y < innerHeight * 1.2) { archImg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)"; } });
    }, { passive: true });
  }

  /* cursor-following preview on the journey index */
  var list = $(".m-list");
  if (list && matchMedia("(hover:hover) and (pointer:fine)").matches && !RM) {
    var pv = document.createElement("div"); pv.className = "m-prev"; pv.setAttribute("aria-hidden", "true");
    var im = document.createElement("img"); im.alt = ""; pv.appendChild(im); document.body.appendChild(pv);
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    var loop = function () {
      cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14;
      pv.style.transform = "translate3d(" + (cx + 40).toFixed(1) + "px," + (cy - 190).toFixed(1) + "px,0) rotate(" + ((tx - cx) * 0.04).toFixed(2) + "deg)";
      if (run) { requestAnimationFrame(loop); }
    };
    list.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; });
    list.addEventListener("mouseover", function (e) {
      var r = e.target.closest(".m-tr"); if (!r || !r.dataset.img) { pv.classList.remove("on"); return; }
      if (im.getAttribute("src") !== r.dataset.img) { im.src = r.dataset.img; }
      if (!run) { cx = tx; cy = ty; run = true; requestAnimationFrame(loop); }
      pv.classList.add("on");
    });
    list.addEventListener("mouseleave", function () { pv.classList.remove("on"); run = false; });
  }

  /* itinerary builder */
  var kit = $(".m-kit");
  if (kit) {
    var S = { from: "blank", picks: [], days: 12, pace: "", who: "", stay: "", interests: [] };
    var sum = $(".m-sum"), out = $("#mdays"), range = $("#mrange"), hint = $("#mhint"), pickRow = $("#mpicks"), wa = $("#mwa"), send = $("#msend");
    var JNAME = {};
    $$("#mpicks button").forEach(function (b) { JNAME[b.dataset.v] = b.textContent; });
    var STAY = { hotels: "luxury hotels", palace: "heritage palaces", boutique: "boutique properties", resort: "distinguished resorts", advise: "whatever we advise" };
    var list_ = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; };
    var e = function (t) { return "<em>" + t + "</em>"; };
    var HINT = { blank: "", adapt: "Choose the journey you would like us to reshape.", combine: "Choose two or more and we will weave them into one." };
    function lines() {
      var l = [];
      l.push("Starting point: " + ({ blank: "a blank page", adapt: "adapt a journey", combine: "combine journeys" })[S.from] + (S.picks.length ? " (" + S.picks.map(function (p) { return JNAME[p]; }).join(", ") + ")" : ""));
      l.push("Length: " + S.days + " days");
      if (S.pace) { l.push("Pace: " + S.pace); }
      if (S.who) { l.push("Travelling as: " + S.who); }
      if (S.stay) { l.push("Stay level: " + STAY[S.stay]); }
      if (S.interests.length) { l.push("Interests: " + S.interests.join(", ")); }
      return l;
    }
    function render() {
      var names = S.picks.map(function (p) { return JNAME[p]; });
      var h = "A " + e(S.days + "-day") + (S.pace ? ", " + e(S.pace + "-paced") : "") + " journey" + (S.who ? " for " + e(S.who) : "");
      if (S.from === "blank") { h += ", designed from a " + e("blank page"); }
      else if (names.length) { h += (S.from === "adapt" ? ", adapted from " : ", combining ") + e(list_(names)); }
      else { h += S.from === "adapt" ? ", adapted from " + e("one of our journeys") : ", combining " + e("our journeys"); }
      if (S.interests.length) { h += ", with a focus on " + e(list_(S.interests.map(function (x) { return x.toLowerCase(); }))); }
      if (S.stay) { h += ", staying in " + e(STAY[S.stay]); }
      sum.innerHTML = h + ".";
      out.textContent = S.days;
      pickRow.hidden = S.from === "blank"; hint.textContent = HINT[S.from]; hint.hidden = S.from === "blank";
      if (wa) { wa.href = "https://wa.me/917319234506?text=" + encodeURIComponent("Hello Lyamii, I’d like a custom Royal itinerary.\n" + lines().join("\n")); }
    }
    kit.addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-k]"); if (!b) { return; }
      var k = b.dataset.k, v = b.dataset.v, on = b.getAttribute("aria-pressed") === "true";
      if (k === "from") {
        S.from = v; $$('button[data-k="from"]', kit).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        if (v === "blank") { S.picks = []; $$("#mpicks button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); }
        if (v === "adapt" && S.picks.length > 1) { S.picks = S.picks.slice(0, 1); $$("#mpicks button").forEach(function (x) { x.setAttribute("aria-pressed", S.picks.indexOf(x.dataset.v) > -1 ? "true" : "false"); }); }
      } else if (k === "pick") {
        if (S.from === "adapt") { $$("#mpicks button").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); S.picks = []; }
        b.setAttribute("aria-pressed", on ? "false" : "true");
        S.picks = $$("#mpicks button[aria-pressed='true']").map(function (x) { return x.dataset.v; });
      } else if (k === "interests") {
        b.setAttribute("aria-pressed", on ? "false" : "true");
        S.interests = $$('button[data-k="interests"][aria-pressed="true"]', kit).map(function (x) { return x.dataset.v; });
      } else {
        $$('button[data-k="' + k + '"]', kit).forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        if (!on) { b.setAttribute("aria-pressed", "true"); S[k] = v; } else { S[k] = ""; }
      }
      render();
    });
    range.addEventListener("input", function () { S.days = +range.value; render(); });
    if (send) { send.addEventListener("click", function () { var n = document.getElementById("eno"); if (n) { n.value = lines().join("\n"); } }); }
    var d0 = $('button[data-k="from"][data-v="blank"]', kit); if (d0) { d0.setAttribute("aria-pressed", "true"); }
    render();
  }
})();
