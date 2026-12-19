/* Festivals of India page: filters, cards, detail view, seasons. Content comes from data/festivals.js. */
(function () {
  "use strict";
  var F = window.LYAMII_FESTIVALS || [], Art = window.FestArt;
  if (!Art) return;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var REG = { pan: "Across India", north: "North", west: "West", south: "South", east: "East", ne: "Northeast", himalaya: "Himalaya", central: "Central" };
  var TAG = { hindu: "Hindu", muslim: "Muslim", christian: "Christian", sikh: "Sikh", buddhist: "Buddhist", jain: "Jain", parsi: "Parsi", tribal: "Adivasi & tribal", harvest: "Harvest", arts: "Arts & music", fair: "Fairs & pilgrimages", nature: "Nature & seasons", newyear: "New Year", national: "National" };
  var FAITHS = ["hindu", "muslim", "christian", "sikh", "buddhist", "jain", "parsi", "tribal"];
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  F.forEach(function (f, i) { f.tags = f.t.split(" "); f.order = i; f.first = f.m.length ? f.m[0] : 13; });

  function when(f) {
    if (f.wt) return f.wt;
    var m = f.m;
    if (!m.length) return "Dates vary";
    if (m.length === 1) return MONTH[m[0] - 1];
    if (m.length >= 4) return MON[m[0] - 1] + " to " + MON[m[m.length - 1] - 1];
    return MON[m[0] - 1] + " \u2013 " + MON[m[m.length - 1] - 1];
  }
  function shortWhen(f) {
    if (!f.m.length) return "Dates vary";
    return f.m.length === 1 ? MONTH[f.m[0] - 1] : MON[f.m[0] - 1] + " \u2013 " + MON[f.m[f.m.length - 1] - 1];
  }

  /* ---------- hero ---------- */
  var hero = $(".fhero"), heroArt = $(".fhero .art");
  heroArt.innerHTML = Art.hero();
  $("#st-n").textContent = F.length;
  $("#st-f").textContent = FAITHS.filter(function (t) { return F.some(function (f) { return f.tags.indexOf(t) > -1; }); }).length + 1;
  if (!reduce) {
    var lyrs = heroArt.querySelectorAll(".lyr"), raf = 0;
    hero.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var b = hero.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        lyrs.forEach(function (l) { var d = +l.getAttribute("data-depth"); l.style.transform = "translate(" + (-x * d * 1.6).toFixed(1) + "px," + (-y * d * .8).toFixed(1) + "px)"; });
      });
    });
  }
  /* pause / play all animation */
  var sb = $("#still");
  function setStill(on) { document.documentElement.classList.toggle("still", on); sb.textContent = on ? "\u25B6 Play animation" : "\u275A\u275A Pause animation"; sb.setAttribute("aria-pressed", on); try { localStorage.setItem("lyamii-still", on ? "1" : ""); } catch (e) {} }
  try { setStill(localStorage.getItem("lyamii-still") === "1"); } catch (e) { setStill(false); }
  sb.addEventListener("click", function () { setStill(!document.documentElement.classList.contains("still")); });

  /* pictures are drawn when they come near the screen, and animate only while visible */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var el = e.target;
      if (e.isIntersecting) {
        var pic = el.querySelector(".pic[data-f]");
        if (pic && !pic.querySelector("svg")) { var f = byId[pic.getAttribute("data-f")]; pic.insertAdjacentHTML("afterbegin", Art.draw(f, { label: "Illustration of " + f.n })); }
        el.classList.add("live");
      } else el.classList.remove("live");
    });
  }, { rootMargin: "160px 0px" }) : null;
  function watch(el) { if (io) io.observe(el); else { var pic = el.querySelector(".pic[data-f]"); if (pic && !pic.querySelector("svg")) pic.insertAdjacentHTML("afterbegin", Art.draw(byId[pic.getAttribute("data-f")])); el.classList.add("live"); } }
  if (io) io.observe(hero); else hero.classList.add("live");

  var byId = {};
  F.forEach(function (f) { byId[f.id] = f; });

  /* ---------- coming up ---------- */
  var now = new Date(), cm = now.getMonth() + 1, nm = cm % 12 + 1;
  $("#soon-t").textContent = "Coming up in " + MONTH[cm - 1] + " and " + MONTH[nm - 1];
  var soon = F.filter(function (f) { return f.m.indexOf(cm) > -1 || f.m.indexOf(nm) > -1; })
    .sort(function (a, b) { var ka = a.m.indexOf(cm) > -1 ? 0 : 1, kb = b.m.indexOf(cm) > -1 ? 0 : 1; return ka - kb || a.order - b.order; });
  var sw = $("#soon");
  sw.innerHTML = soon.map(function (f) {
    return '<button type="button" class="soon-c" data-open="' + f.id + '"><div class="pic" data-f="' + f.id + '"></div><div class="tx"><b>' + esc(f.n) + "</b><small>" + esc(when(f)) + " \u00B7 " + esc(REG[f.r]) + "</small></div></button>";
  }).join("");
  sw.querySelectorAll(".soon-c").forEach(watch);

  /* ---------- explorer ---------- */
  var S = { r: "", t: "", ms: [], q: "", sort: "cal" };
  function match(f, skipMonth) {
    if (S.r && f.r !== S.r) return false;
    if (S.t && f.tags.indexOf(S.t) < 0) return false;
    if (!skipMonth && S.ms.length && !S.ms.some(function (m) { return f.m.indexOf(m) > -1; })) return false;
    if (S.q) {
      var hay = (f.n + " " + (f.nn || "") + " " + f.w + " " + f.a + " " + f.s + " " + (f.k || "") + " " + REG[f.r] + " " + f.tags.map(function (t) { return TAG[t]; }).join(" ")).toLowerCase();
      if (S.q.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false;
    }
    return true;
  }
  function chips(el, map, key, allLabel) {
    var h = '<button type="button" class="chip" data-k="' + key + '" data-v="" aria-pressed="true">' + allLabel + "</button>";
    Object.keys(map).forEach(function (k) {
      var n = F.filter(function (f) { return key === "r" ? f.r === k : f.tags.indexOf(k) > -1; }).length;
      if (n) h += '<button type="button" class="chip" data-k="' + key + '" data-v="' + k + '" aria-pressed="false">' + esc(map[k]) + "<i>" + n + "</i></button>";
    });
    el.innerHTML = h;
  }
  chips($("#f-r"), REG, "r", "All regions");
  chips($("#f-t"), TAG, "t", "All kinds");

  var rail = $("#mrail");
  rail.innerHTML = '<button type="button" class="mbtn all" data-m="" aria-pressed="true"><span class="bar"></span>All<small>year</small></button>' +
    MON.map(function (m, i) { return '<button type="button" class="mbtn' + (i + 1 === cm ? " now" : "") + '" data-m="' + (i + 1) + '" aria-pressed="false" aria-label="' + MONTH[i] + '"><span class="bar"></span>' + m + "<small>0</small></button>"; }).join("");

  function draw() {
    var list = F.filter(function (f) { return match(f); });
    if (S.sort === "az") list.sort(function (a, b) { return a.n.localeCompare(b.n); });
    else if (S.sort === "region") list.sort(function (a, b) { return Object.keys(REG).indexOf(a.r) - Object.keys(REG).indexOf(b.r) || a.first - b.first; });
    else list.sort(function (a, b) { return a.first - b.first || a.order - b.order; });
    current = list;
    /* month chart reflects the other filters */
    var base = F.filter(function (f) { return match(f, true); }), max = 1, cnt = [];
    for (var m = 1; m <= 12; m++) { cnt[m] = base.filter(function (f) { return f.m.indexOf(m) > -1; }).length; max = Math.max(max, cnt[m]); }
    rail.querySelectorAll(".mbtn").forEach(function (b) {
      var mm = +b.getAttribute("data-m"), on = mm ? S.ms.indexOf(mm) > -1 : !S.ms.length;
      b.setAttribute("aria-pressed", on);
      var n = mm ? cnt[mm] : base.length;
      b.querySelector(".bar").style.height = (mm ? 6 + cnt[mm] / max * 44 : 50) + "px";
      b.querySelector("small").textContent = mm ? n : "year";
      if (mm) b.title = n + " festival" + (n === 1 ? "" : "s") + " in " + MONTH[mm - 1];
    });
    document.querySelectorAll(".chip[data-k]").forEach(function (c) { c.setAttribute("aria-pressed", S[c.getAttribute("data-k")] === c.getAttribute("data-v")); });
    var desc = [];
    if (S.r) desc.push(REG[S.r]); if (S.t) desc.push(TAG[S.t]); if (S.ms.length) desc.push(S.ms.map(function (m) { return MONTH[m - 1]; }).join(" & "));
    $("#fcount").innerHTML = "<b>" + list.length + "</b> festival" + (list.length === 1 ? "" : "s") + (desc.length ? " \u00B7 " + esc(desc.join(" \u00B7 ")) : "");
    $("#fclear").hidden = !(S.r || S.t || S.ms.length || S.q);
    var g = $("#fgrid");
    if (!list.length) { g.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>No festivals match those filters</b>Try another month or region, or clear the filters.</div>'; return; }
    g.innerHTML = list.map(card).join("");
    g.querySelectorAll(".fc").forEach(watch);
  }
  function card(f) {
    return '<article class="fc" data-id="' + f.id + '"><div class="pic" data-f="' + f.id + '"><span class="when">' + esc(shortWhen(f)) + '</span><span class="rg">' + esc(REG[f.r]) + "</span></div>" +
      '<div class="bd"><h3><button type="button" data-open="' + f.id + '">' + esc(f.n) + "</button>" + (f.nn ? '<span class="nn">' + esc(f.nn) + "</span>" : "") + "</h3>" +
      '<p class="wh">' + esc(f.w) + '</p><p class="ab">' + esc(f.a) + '</p><div class="ftags">' + f.tags.slice(0, 3).map(function (t) { return '<span class="ftag">' + esc(TAG[t]) + "</span>"; }).join("") + "</div></div></article>";
  }
  var current = [];

  document.addEventListener("click", function (e) {
    var c = e.target.closest(".chip[data-k]");
    if (c) { S[c.getAttribute("data-k")] = c.getAttribute("data-v"); draw(); return; }
    var mb = e.target.closest(".mbtn");
    if (mb) {
      var m = +mb.getAttribute("data-m");
      if (!m) S.ms = []; else S.ms = (S.ms.length === 1 && S.ms[0] === m) ? [] : [m];
      draw(); return;
    }
    var o = e.target.closest("[data-open]");
    if (o) { open(o.getAttribute("data-open"), o.closest(".soon-c") ? soon : current); return; }
    var sm = e.target.closest("[data-months]");
    if (sm) { S.ms = sm.getAttribute("data-months").split(",").map(Number); S.r = ""; S.t = ""; S.q = ""; $("#fq").value = ""; draw(); $("#calendar").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }
  });
  var qt;
  $("#fq").addEventListener("input", function (e) { clearTimeout(qt); qt = setTimeout(function () { S.q = e.target.value.trim().toLowerCase(); draw(); }, 120); });
  $("#fsort").addEventListener("change", function (e) { S.sort = e.target.value; draw(); });
  $("#fclear").addEventListener("click", function () { S = { r: "", t: "", ms: [], q: "", sort: S.sort }; $("#fq").value = ""; draw(); });

  /* ---------- detail view ---------- */
  var dlg = $("#fd"), list2 = [], at = -1, opener = null;
  function open(id, list) {
    var f = byId[id]; if (!f) return;
    list2 = list && list.indexOf(f) > -1 ? list : F; at = list2.indexOf(f);
    if (!dlg.open) opener = document.activeElement;
    var art = $(".fd-art", dlg);
    art.innerHTML = Art.draw(f, { big: true, label: "Illustration of " + f.n });
    art.classList.add("live");
    $(".fd-tx", dlg).innerHTML =
      "<div><h2 id=\"fd-h\">" + esc(f.n) + "</h2>" + (f.nn ? '<span class="nn">' + esc(f.nn) + "</span>" : "") + "</div>" +
      '<div class="fd-col"><dl class="fd-facts"><dt>When</dt><dd>' + esc(when(f)) + "</dd><dt>Where</dt><dd>" + esc(f.w) + "</dd>" + (f.r === "pan" ? "" : "<dt>Region</dt><dd>" + esc(REG[f.r]) + "</dd>") + "<dt>Kind</dt><dd>" + esc(f.tags.map(function (t) { return TAG[t]; }).join(", ")) + "</dd></dl>" +
      (f.k ? "<h4>Good to know</h4><p>" + esc(f.k) + "</p>" : "") + "</div>" +
      '<div class="fd-col"><h4>The story</h4><p>' + esc(f.a) + "</p><h4>What you will see</h4><p>" + esc(f.s) + "</p></div>" +
      '<div class="fd-nav"><button type="button" data-step="-1">\u2190 ' + esc(list2[(at - 1 + list2.length) % list2.length].n) + '</button><button type="button" data-step="1">' + esc(list2[(at + 1) % list2.length].n) + " \u2192</button></div>";
    if (!dlg.open) dlg.showModal();
    dlg.scrollTop = 0;
    try { history.replaceState(null, "", "#" + f.id); } catch (e) {}
  }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg || e.target.closest(".fd-x")) { dlg.close(); return; }
    var st = e.target.closest("[data-step]");
    if (st) open(list2[(at + +st.getAttribute("data-step") + list2.length) % list2.length].id, list2);
  });
  dlg.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { open(list2[(at + (e.key === "ArrowRight" ? 1 : -1) + list2.length) % list2.length].id, list2); }
  });
  dlg.addEventListener("close", function () {
    $(".fd-art", dlg).innerHTML = "";
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (opener && opener.focus) opener.focus();
  });

  /* ---------- six seasons ---------- */
  var SEAS = [
    { n: "Vasanta", e: "Spring", ms: [3, 4], mo: "flowers", p: "lime", v: "blossom", d: "Mustard fields and mango blossom. India plays with colour and welcomes new years.", eg: "Holi, Ugadi, Gudi Padwa, Baisakhi, Bihu, Vishu" },
    { n: "Grishma", e: "Summer", ms: [5, 6], mo: "sunriver", p: "saffron", d: "Hot days, mountain monasteries in full bloom and the great chariots of Puri.", eg: "Buddha Purnima, Thrissur Pooram, Hemis, Rath Yatra" },
    { n: "Varsha", e: "Monsoon", ms: [7, 8], mo: "swing", p: "jade", d: "Rain turns the land green. Swings go up, boats race and rivers are honoured.", eg: "Teej, Raksha Bandhan, Onam, Nehru Trophy Boat Race" },
    { n: "Sharad", e: "Autumn", ms: [9, 10], mo: "drum", p: "crimson", d: "Clear skies and the brightest moon: the season of the Goddess and nine nights of dance.", eg: "Navratri, Durga Puja, Dussehra, Mysuru Dasara" },
    { n: "Hemanta", e: "Early winter", ms: [11, 12], mo: "diya", p: "marigold", d: "Lamps against the long nights, harvests brought home and fairs on the dunes.", eg: "Diwali, Chhath, Guru Nanak Gurpurab, Hornbill, Christmas" },
    { n: "Shishira", e: "Late winter", ms: [1, 2], mo: "kite", p: "sky", d: "The sun turns north. Bonfires, kites and new rice cooked over open fires.", eg: "Lohri, Makar Sankranti, Pongal, Magh Bihu, Republic Day" }
  ];
  $("#ssns").innerHTML = SEAS.map(function (s, i) {
    var cnt = F.filter(function (f) { return s.ms.some(function (m) { return f.m.indexOf(m) > -1; }); }).length;
    return '<article class="ssn"><div class="pic" data-s="' + i + '"></div><div class="tx"><h3>' + s.n + "<small>" + s.e + " \u00B7 " + MON[s.ms[0] - 1] + "\u2013" + MON[s.ms[1] - 1] + "</small></h3><p>" + s.d + '</p><span class="eg"><b>Look for:</b> ' + s.eg + '</span><button type="button" class="linkb" data-months="' + s.ms.join(",") + '">See all ' + cnt + " festivals \u2192</button></div></article>";
  }).join("");
  document.querySelectorAll(".ssn").forEach(function (el, i) {
    var s = SEAS[i];
    el.querySelector(".pic").innerHTML = Art.draw({ id: "season-" + i, mo: s.mo, p: s.p, v: s.v }, { label: s.e + " illustration" });
    if (io) io.observe(el); else el.classList.add("live");
  });

  draw();
  /* open a festival from the address, e.g. festivals.html#onam */
  var h = decodeURIComponent(location.hash.slice(1));
  if (h && byId[h]) setTimeout(function () { open(h, current); }, 150);
})();
