/* Lyamii tour detail pages: sticky section nav, animated overview (stats, photo, route), numbered highlights,
   scroll-linked itinerary timeline with smooth day panels, richer inclusions, and a phone price bar.
   Pure progressive enhancement: the original markup is kept and re-wrapped, nothing is removed. */
(function () {
  try { init(); } catch (e) { if (window.console) { console.warn("tour-detail", e); } }
  function init() {
    var main = document.querySelector("main.detail"); if (!main) { return; }
    var col = main.firstElementChild; if (!col || col.tagName !== "DIV") { return; }
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var hero = document.querySelector(".phero");
    var routeTxt = (hero && hero.querySelector(".route") ? hero.querySelector(".route").textContent : "") || "";
    var stops = routeTxt.split(/→|->|➝/).map(function (s) { return s.trim(); }).filter(Boolean);
    var dur = ""; if (hero) { var f = hero.querySelector(".facts div"); dur = f ? f.textContent.replace(/^\s*Duration\s*/i, "") : ""; }
    var nights = +(/(\d+)\s*Nights?/i.exec(dur) || [0, 0])[1], days = +(/(\d+)\s*Days?/i.exec(dur) || [0, 0])[1];
    var slug = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
    main.classList.add("td");

    /* header height for the sticky nav */
    function setTop() { var t = document.querySelector(".top"); main.style.setProperty("--td-top", ((t ? t.offsetHeight : 62) + 4) + "px"); }
    setTop(); window.addEventListener("resize", setTop);

    /* ---------- regroup the column into sections ---------- */
    var kids = [].slice.call(col.children), groups = [], cur = null, tail = [];
    kids.forEach(function (k) {
      if (k.classList && k.classList.contains("more")) { tail.push(k); return; }
      if (k.tagName === "H2") { cur = { h: k, els: [] }; groups.push(cur); } else if (cur) { cur.els.push(k); }
    });
    var KEY = [[/overview/i, "overview", "Overview"], [/highlight/i, "highlights", "Highlights"], [/attraction/i, "attractions", "Attractions"], [/itinerar/i, "itinerary", "Itinerary"], [/included/i, "included", "Included"], [/good to know|know/i, "know", "Good to know"]];
    var secs = [];
    groups.forEach(function (g, i) {
      var t = g.h.textContent, k = KEY.filter(function (x) { return x[0].test(t); })[0] || [0, "s" + i, t.length > 24 ? t.slice(0, 22).replace(/\s+\S*$/, "") + "…" : t];
      var s = document.createElement("section"); s.className = "td-sec td-rv"; s.id = "td-" + k[1]; s.dataset.k = k[1];
      g.h.dataset.n = String(i + 1).padStart(2, "0");
      col.insertBefore(s, g.h); s.appendChild(g.h); g.els.forEach(function (e) { s.appendChild(e); });
      secs.push({ el: s, k: k[1], label: k[2], g: g });
    });
    secs.forEach(function (s, i) { s.el.style.setProperty("--i", 0); });

    /* ---------- sticky nav ---------- */
    var nav = document.createElement("nav"); nav.className = "td-nav"; nav.setAttribute("aria-label", "On this page");
    nav.innerHTML = '<div class="td-nav-in">' + secs.map(function (s) { return '<a href="#' + s.el.id + '">' + s.label + "</a>"; }).join("") + '</div><button type="button" class="td-ask" data-enq>Enquire</button><span class="td-bar" aria-hidden="true"></span>';
    main.insertBefore(nav, col);
    var links = [].slice.call(nav.querySelectorAll("a"));
    links.forEach(function (a) { a.addEventListener("click", function (e) { var t = document.querySelector(a.getAttribute("href")); if (t) { e.preventDefault(); t.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); } }); });

    /* ---------- overview: lead, photo, stats, route ---------- */
    var ov = secs.filter(function (s) { return s.k === "overview"; })[0];
    if (ov) {
      var ps = [].slice.call(ov.el.querySelectorAll(":scope>p"));
      var wrap = document.createElement("div"); wrap.className = "td-ov";
      var txt = document.createElement("div"); txt.className = "td-txt";
      ps.forEach(function (p, i) { if (i === 0) { p.classList.add("td-lead"); } txt.appendChild(p); });
      wrap.appendChild(txt);
      if (slug) {
        var fig = document.createElement("figure"); fig.className = "td-ph";
        var im = new Image(); im.alt = (document.querySelector(".phero h1") || { textContent: "" }).textContent + " tour"; im.decoding = "async"; im.loading = "lazy";
        im.onerror = function () {
          /* no small WebP for this tour yet: use the full photo; only then give up on the picture */
          var full = "images/tours/" + slug + ".jpg";
          if (im.getAttribute("src") !== full) { im.src = full; return; }
          fig.remove(); wrap.style.gridTemplateColumns = "1fr";
        };
        im.src = /safari/i.test(ov.el.querySelector("h2").textContent) ? "images/safari/" + slug + "-720.webp" : "images/tours/w/" + slug + ".webp";
        fig.appendChild(im); var cap = document.createElement("figcaption"); cap.innerHTML = "<b>" + esc(routeTxt) + "</b><span>" + esc(dur) + "</span>"; fig.appendChild(cap);
        wrap.appendChild(fig);
        if (!reduce) { window.addEventListener("scroll", function () { var r = fig.getBoundingClientRect(), h = innerHeight; if (r.bottom < 0 || r.top > h) { return; } fig.style.setProperty("--py", (((r.top + r.height / 2) / h - .5) * -26).toFixed(1) + "px"); }, { passive: true }); }
      }
      var stats = [];
      if (nights) { stats.push([nights, "Nights"]); } if (days) { stats.push([days, "Days"]); } if (stops.length > 1) { stats.push([stops.length, "Stops"]); }
      if (stats.length) {
        var st = document.createElement("div"); st.className = "td-stats";
        st.innerHTML = stats.map(function (s) { return '<div class="td-stat"><b data-to="' + s[0] + '">0</b><span>' + s[1] + "</span></div>"; }).join("");
        wrap.appendChild(st);
      }
      if (stops.length > 1) {
        var rt = document.createElement("div"); rt.className = "td-path"; rt.style.setProperty("--rl", 0);
        rt.innerHTML = "<h3>Your route</h3><ol>" + stops.map(function (s, i) { return '<li style="--k:' + i + '"><i></i><span>' + esc(s) + "</span></li>"; }).join("") + '</ol>';
        if (!reduce) { rt.insertAdjacentHTML("beforeend", '<b class="td-trav" aria-hidden="true"></b>'); }
        wrap.appendChild(rt);
      }
      var h2 = ov.el.querySelector("h2"); h2.after(wrap);
    }

    /* ---------- highlights ---------- */
    document.querySelectorAll(".td .hl li").forEach(function (li, i) { li.dataset.n = String(i + 1).padStart(2, "0"); li.classList.add("td-rv"); li.style.setProperty("--i", i); });

    /* ---------- itinerary timeline ---------- */
    var it = secs.filter(function (s) { return s.k === "itinerary"; })[0], days_ = [], tl = null;
    if (it) {
      var ds = [].slice.call(it.el.querySelectorAll(":scope>details"));
      if (ds.length) {
        tl = document.createElement("div"); tl.className = "td-tl";
        var ctl = document.createElement("div"); ctl.className = "td-ctl";
        ctl.innerHTML = "<p>" + ds.length + " days of discovery, one tap each.</p><button type=\"button\">Expand all</button>";
        it.el.querySelector("h2").after(ctl); ctl.after(tl);
        ds.forEach(function (d, i) {
          d.classList.add("td-day");
          var dn = d.querySelector(".dn"), n = dn ? (dn.textContent.match(/\d+/) || [i + 1])[0] : i + 1;
          /* the day marker lives outside the <details> (a closed <details> hides every child but its summary) */
          var w = document.createElement("div"); w.className = "td-dw"; tl.appendChild(w);
          var node = document.createElement("span"); node.className = "td-node"; node.innerHTML = "<small>Day</small>" + n; node.setAttribute("aria-hidden", "true");
          w.appendChild(node); w.appendChild(d); d._w = w;
          wireAcc(d); days_.push(d);
        });
        var btn = ctl.querySelector("button"), allOpen = false;
        btn.addEventListener("click", function () { allOpen = !allOpen; days_.forEach(function (d, i) { setTimeout(function () { toggle(d, allOpen); }, reduce ? 0 : i * 70); }); btn.textContent = allOpen ? "Collapse all" : "Expand all"; });
      }
    }
    function tick() {
      if (!tl) { return; }
      var r = tl.getBoundingClientRect(), vh = innerHeight, y = vh * .55;
      var p = Math.max(0, Math.min(r.height, y - r.top)); tl.style.setProperty("--tp", Math.max(0, p - 20) + "px");
      days_.forEach(function (d) { var t = d._w.getBoundingClientRect().top; d._w.classList.toggle("on", t < y - 10); });
    }

    /* ---------- FAQ + included ---------- */
    var kn = secs.filter(function (s) { return s.k === "know"; })[0];
    if (kn) { kn.el.querySelectorAll(":scope>details").forEach(function (d) { d.classList.add("td-faq"); wireAcc(d); }); }
    document.querySelectorAll(".td .inc").forEach(function (u) { [].forEach.call(u.children, function (li, i) { li.style.setProperty("--i", i); }); });

    /* ---------- smooth accordion ---------- */
    function wireAcc(d) { var s = d.querySelector("summary"); if (s) { s.addEventListener("click", function (e) { e.preventDefault(); toggle(d); }); } }
    function toggle(d, force) {
      var s = d.querySelector("summary"), open = d.open, want = force === undefined ? !open : force;
      if (want === open) { return; }
      if (reduce || !d.animate) { d.open = want; return; }
      if (d._a) { d._a.cancel(); }
      d.style.overflow = "hidden";
      if (want) {
        d.open = true; var h = d.scrollHeight;
        d._a = d.animate([{ height: s.offsetHeight + 2 + "px" }, { height: h + "px" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
        d._a.onfinish = d._a.oncancel = function () { d.style.height = d.style.overflow = ""; d._a = null; };
      } else {
        var h0 = d.offsetHeight;
        d._a = d.animate([{ height: h0 + "px" }, { height: s.offsetHeight + 2 + "px" }], { duration: 320, easing: "cubic-bezier(.4,0,.2,1)" });
        d._a.onfinish = function () { d.open = false; d.style.height = d.style.overflow = ""; d._a = null; };
      }
    }

    /* ---------- reveal, counters, route, spy ---------- */
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var t = e.target; t.classList.add("in"); io.unobserve(t);
        t.querySelectorAll(".td-stat b").forEach(count);
        if (t.classList.contains("td-path")) { t.classList.add("td-go"); t.style.setProperty("--rl", 1); }
        t.querySelectorAll(".td-path").forEach(function (r) { r.classList.add("td-go"); r.style.setProperty("--rl", 1); });
        t.querySelectorAll(".td-rv").forEach(function (x) { x.classList.add("in"); });
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .1 }) : null;
    var obs = [].slice.call(document.querySelectorAll(".td-rv,.td .cols,.td-stats,.td-path"));
    if (io) { obs.forEach(function (x) { io.observe(x); }); } else { obs.forEach(function (x) { x.classList.add("in"); }); document.querySelectorAll(".td-path").forEach(function (r) { r.classList.add("td-go"); r.style.setProperty("--rl", 1); }); document.querySelectorAll(".td-stat b").forEach(count); }
    function count(b) {
      var to = +b.dataset.to, t0 = performance.now(), d = 900;
      if (reduce) { b.textContent = to; return; }
      (function f(n) { var k = Math.min(1, (n - t0) / d), e = 1 - Math.pow(1 - k, 3); b.textContent = Math.round(to * e); if (k < 1) { requestAnimationFrame(f); } })(t0);
    }

    function spy() {
      var y = innerHeight * .32, on = null;
      secs.forEach(function (s, i) { if (s.el.getBoundingClientRect().top < y) { on = i; } });
      links.forEach(function (a, i) { a.classList.toggle("on", i === on); });
      if (on !== null && links[on] && nav.querySelector(".td-nav-in")) { var c = nav.querySelector(".td-nav-in"), l = links[on]; c.scrollTo({ left: l.offsetLeft - 20, behavior: "smooth" }); }
      var mr = main.getBoundingClientRect(), tot = mr.height - innerHeight * .5, prog = Math.max(0, Math.min(1, (-mr.top + innerHeight * .2) / Math.max(1, tot)));
      nav.style.setProperty("--rp", prog.toFixed(3));
      var nr = nav.getBoundingClientRect(); nav.classList.toggle("stuck", nr.top <= (parseFloat(getComputedStyle(main).getPropertyValue("--td-top")) || 64) + 2 && mr.top < 0);
    }
    var raf = 0; function onScroll() { if (raf) { return; } raf = requestAnimationFrame(function () { raf = 0; spy(); tick(); cta(); }); }
    window.addEventListener("scroll", onScroll, { passive: true }); window.addEventListener("resize", onScroll);

    /* ---------- phone: price + enquire bar ---------- */
    var aside = main.querySelector("aside.book"), bar = null;
    if (aside) {
      var pr = aside.querySelector(".pr,.por"), priceTxt = pr ? pr.textContent.replace(/\s*per person\s*/i, "").trim() : "";
      var lab = aside.querySelector(".pr") ? "From, per person" : "Price";
      bar = document.createElement("div"); bar.className = "td-cta"; bar.innerHTML = "<div><small>" + lab + "</small><b>" + esc(priceTxt) + '</b></div><button type="button" data-enq>Enquire now</button>';
      document.body.appendChild(bar); document.body.classList.add("td-has-cta");
    }
    function cta() {
      if (!bar) { return; }
      var ar = aside.getBoundingClientRect(), ft = document.querySelector("footer"), fr = ft ? ft.getBoundingClientRect() : { top: 1e9 };
      var show = scrollY > 520 && !(ar.top < innerHeight * .9 && ar.bottom > 0 && innerWidth > 900) && fr.top > innerHeight - 40;
      bar.classList.toggle("show", show);
    }
    onScroll(); spy(); tick(); cta();
    function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  }
})();
