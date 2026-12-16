/* Wildlife page: drawn card art and the safari filter. */
(function () {
  "use strict";
  var X = window.LyTX;
  if (X) document.querySelectorAll(".wc-art").forEach(function (el) {
    var t = X.themes[el.getAttribute("data-th")] || X.themes.jun, d = X.shape(el.getAttribute("data-art")),
      W = 400, H = 200, base = 168, k = Math.min(2.6, 118 / d.h), sd = +el.getAttribute("data-seed") || 1, id = "wa" + sd;
    var r = sd * 9301 % 233, st = "";
    for (var i = 0; i < 22; i++) { r = (r * 9301 + 49297) % 233280; var x = r / 233280 * W; r = (r * 9301 + 49297) % 233280; st += '<circle cx="' + x.toFixed(1) + '" cy="' + (r / 233280 * 90).toFixed(1) + '" r=".8" fill="#fff" opacity=".5"/>'; }
    var dcx = 300 - (sd % 3) * 40, dcy = t.moon ? 46 : base - 46;
    var svg = '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="--land:' + t.land + ";--snow:" + t.snow + ";--acc:" + t.acc + ";--rim:" + t.rim + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset=".6" stop-color="' + t.sky[1] + '"/><stop offset="1" stop-color="' + t.sky[2] + '"/></linearGradient>' +
      '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + t.glow + '" stop-opacity=".5"/><stop offset="1" stop-color="' + t.glow + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>' + st +
      '<ellipse cx="' + dcx + '" cy="' + dcy + '" rx="150" ry="90" fill="url(#' + id + 'g)"/><circle cx="' + dcx + '" cy="' + dcy + '" r="' + (t.moon ? 14 : 20) + '" fill="' + t.disc + '"/>' +
      '<path d="' + X.ridge(W, base + 2, t.ridge === "jag" ? 110 : 60, t.ridge, sd, function () { return 1; }) + '" fill="' + t.far + '"/>' +
      '<path d="' + X.ridge(W, base + 2, t.ridge === "jag" ? 60 : 34, t.ridge === "jag" ? "jag" : "soft", sd + 2, function () { return 1; }) + '" fill="' + t.near + '"/>' +
      '<rect y="' + base + '" width="' + W + '" height="' + (H - base) + '" fill="' + (t.water || t.land) + '"/>' +
      '<rect y="' + (base - 0.5) + '" width="' + W + '" height="1" fill="' + t.glow + '" opacity=".4"/>' +
      '<g transform="translate(' + (W / 2) + " " + base + ") scale(" + (sd % 2 ? -k : k).toFixed(3) + " " + k.toFixed(3) + ')">' + d.svg + "</g></svg>";
    el.insertAdjacentHTML("afterbegin", svg);
  });

  /* Hero: binoculars that re-focus on a new animal */
  var svg = document.getElementById("whSvg"), hero = document.querySelector("header.wh");
  if (X && svg && hero) {
    var AN = [
      ["tiger", "dusk", "Bengal tiger", "Ranthambore, Rajasthan"],
      ["fishingcat", "jun", "Fishing cat", "Bagnan, Poschimbongo"],
      ["rhino", "jun", "One-horned rhino", "Kaziranga, Assam"],
      ["dolphin", "sea", "Gangetic dolphin", "Deulti, Poschimbongo"],
      ["redpanda", "alp", "Red panda", "Singalila, Poschimbongo"],
      ["lion", "sac", "Asiatic lion", "Gir, Gujarat"],
      ["turtle", "sea", "Olive ridley turtle", "Rushikulya, Odisha"],
      ["slothbear", "dusk", "Sloth bear", "Daroji, Karnataka"],
      ["snowleopard", "alp", "Snow leopard", "Hemis, Ladakh"],
      ["elephant", "sea", "Asian elephant", "Periyar, Kerala"],
      ["tahr", "jun", "Nilgiri tahr", "Eravikulam, Kerala"],
      ["wildass", "dusk", "Indian wild ass", "Little Rann of Kutch, Gujarat"],
      ["hornbill", "sak", "Great hornbill", "Eaglenest, Arunachal Pradesh"]
    ];
    var LC = [[185, 222], [455, 222]], LR = 116;
    var defs = '<defs><clipPath id="whCL"><circle cx="' + LC[0][0] + '" cy="' + LC[0][1] + '" r="' + LR + '"/></clipPath><clipPath id="whCR"><circle cx="' + LC[1][0] + '" cy="' + LC[1][1] + '" r="' + LR + '"/></clipPath>' +
      '<linearGradient id="whRub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a302c"/><stop offset=".45" stop-color="#121614"/><stop offset="1" stop-color="#050706"/></linearGradient>' +
      '<linearGradient id="whMet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d736f"/><stop offset=".35" stop-color="#2b2f2d"/><stop offset=".7" stop-color="#0d0f0e"/><stop offset="1" stop-color="#3a3f3c"/></linearGradient>' +
      '<radialGradient id="whVg" cx=".5" cy=".5" r=".5"><stop offset=".66" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>' +
      '<pattern id="whTex" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" fill="#fff" opacity=".05"/></pattern>';
    var scenes = "";
    AN.forEach(function (a, i) {
      var t = X.themes[a[1]], d = X.shape(a[0]), id = "whs" + i, W = 260, base = 62, k = Math.min(2.9, 140 / d.h, 2.6), st = "";
      defs += '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset=".6" stop-color="' + t.sky[1] + '"/><stop offset="1" stop-color="' + t.sky[2] + '"/></linearGradient>' +
        '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + t.glow + '" stop-opacity=".55"/><stop offset="1" stop-color="' + t.glow + '" stop-opacity="0"/></radialGradient>';
      for (var j = 0; j < 16; j++) st += '<circle cx="' + ((j * 97 + i * 41) % 260 - 130) + '" cy="' + ((j * 53 + i * 23) % 100 - 118) + '" r="' + (j % 3 ? 0.7 : 1.2) + '" fill="#fff" opacity="' + (j % 4 ? 0.45 : 0.85) + '"/>';
      var dcx = i % 2 ? -62 : 64, dcy = t.moon ? -62 : base - 40;
      var sc = '<rect x="-130" y="-130" width="260" height="260" fill="url(#' + id + ')"/>' + st +
        '<ellipse cx="' + dcx + '" cy="' + dcy + '" rx="120" ry="80" fill="url(#' + id + 'g)"/><circle cx="' + dcx + '" cy="' + dcy + '" r="' + (t.moon ? 15 : 22) + '" fill="' + t.disc + '"/>' +
        '<g transform="translate(-130 0)"><path d="' + X.ridge(W, base + 2, t.ridge === "jag" ? 110 : 56, t.ridge, i + 1, function () { return 1; }) + '" fill="' + t.far + '"/>' +
        '<path d="' + X.ridge(W, base + 2, t.ridge === "jag" ? 56 : 30, t.ridge === "jag" ? "jag" : "soft", i + 4, function () { return 1; }) + '" fill="' + t.near + '"/></g>' +
        '<rect x="-130" y="' + base + '" width="260" height="' + (130 - base) + '" fill="' + (t.water || t.land) + '"/>' +
        '<g class="wc-art" transform="translate(0 ' + base + ") scale(" + k.toFixed(3) + ')">' + d.svg + "</g>";
      var vars = ' style="--land:' + t.land + ";--snow:" + t.snow + ";--acc:" + t.acc + ";--rim:" + t.rim + '"';
      scenes += '<g class="wh-sc' + (i ? "" : " on") + '" data-i="' + i + '"' + vars + '>' +
        '<g clip-path="url(#whCL)"><g transform="translate(' + LC[0][0] + " " + LC[0][1] + ')"><g class="wz">' + sc + "</g></g></g>" +
        '<g clip-path="url(#whCR)"><g transform="translate(' + LC[1][0] + " " + LC[1][1] + ')"><g class="wz">' + sc + "</g></g></g></g>";
    });
    defs += "</defs>";
    var body = '<ellipse cx="320" cy="388" rx="270" ry="12" fill="#000" opacity=".45"/>';
    /* centre bridge, hinge and focus wheel */
    body += '<rect x="262" y="118" width="116" height="132" rx="22" fill="url(#whRub)"/>' +
      '<rect x="276" y="92" width="88" height="40" rx="16" fill="url(#whMet)"/>' +
      '<rect x="294" y="62" width="52" height="38" rx="9" fill="#151917"/>';
    for (var r = 298; r <= 342; r += 4) body += '<rect x="' + r + '" y="64" width="2" height="34" rx="1" fill="#3a403c"/>';
    body += '<rect x="294" y="62" width="52" height="38" rx="9" fill="none" stroke="#000" stroke-opacity=".5"/>' +
      '<text x="320" y="182" text-anchor="middle" font-family="Plus Jakarta Sans,system-ui,sans-serif" font-size="11" font-weight="700" fill="#fff" fill-opacity=".38" letter-spacing="1">10×42</text>' +
      '<circle cx="320" cy="214" r="9" fill="#0b0d0c" stroke="#3a403c" stroke-width="2"/>';
    LC.forEach(function (c, i) {
      var x = c[0], y = c[1];
      body += '<circle cx="' + x + '" cy="' + y + '" r="160" fill="url(#whRub)"/><circle cx="' + x + '" cy="' + y + '" r="160" fill="url(#whTex)"/>' +
        '<path d="M' + (x - 128) + " " + (y - 96) + "A160 160 0 0 1 " + (x + 20) + " " + (y - 159) + '" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="134" fill="url(#whMet)"/><circle cx="' + x + '" cy="' + y + '" r="124" fill="#040505"/>' +
        '<rect x="' + (i ? x + 152 : x - 166) + '" y="' + (y - 40) + '" width="14" height="30" rx="4" fill="url(#whMet)"/>';
    });
    var glass = "";
    LC.forEach(function (c) {
      var x = c[0], y = c[1];
      glass += '<circle cx="' + x + '" cy="' + y + '" r="' + LR + '" fill="url(#whVg)"/>' +
        '<path d="M' + (x - 92) + " " + (y - 40) + "A100 100 0 0 1 " + (x - 30) + " " + (y - 96) + '" fill="none" stroke="#8fd3ff" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M' + (x + 60) + " " + (y + 70) + "A100 100 0 0 1 " + (x + 92) + " " + (y + 24) + '" fill="none" stroke="#c99bff" stroke-opacity=".22" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="' + (x - 52) + '" cy="' + (y - 62) + '" rx="16" ry="7" transform="rotate(-35 ' + (x - 52) + " " + (y - 62) + ')" fill="#fff" opacity=".22"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + LR + '" fill="none" stroke="#000" stroke-width="3" stroke-opacity=".8"/>';
    });
    svg.innerHTML = defs + body + scenes + glass;
    var scs = svg.querySelectorAll(".wh-sc"), nm = document.getElementById("whName"), pk = document.getElementById("whPark");
    var cur = 0, timer = 0, vis = true, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i) {
      cur = (i + scs.length) % scs.length;
      scs.forEach(function (g, j) { g.classList.toggle("on", j === cur); });
      nm.textContent = AN[cur][2]; pk.textContent = AN[cur][3];
    }
    function tick() { clearTimeout(timer); if (reduce || !vis) return; timer = setTimeout(function () { show(cur + 1); tick(); }, 4000); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; tick(); }).observe(hero);
    document.addEventListener("visibilitychange", function () { vis = !document.hidden; tick(); });
    tick();
    window.__wh = { show: show, n: AN.length };

    /* night jungle around the copy: grass, watching eyes and fireflies */
    var bg = hero.querySelector(".wh-bg"), g = "", x = 0, r = 7;
    function rn() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    while (x < 1600) { var h = 30 + rn() * 90, w = 5 + rn() * 9, lean = (rn() - 0.5) * 30; g += "M" + x.toFixed(1) + " 150Q" + (x + lean * 0.4).toFixed(1) + " " + (150 - h * 0.6).toFixed(1) + " " + (x + lean + w / 2).toFixed(1) + " " + (150 - h).toFixed(1) + "Q" + (x + w + lean * 0.3).toFixed(1) + " " + (150 - h * 0.5).toFixed(1) + " " + (x + w).toFixed(1) + " 150Z"; x += w * 0.7; }
    var html = '<svg viewBox="0 0 1600 150" preserveAspectRatio="none"><path d="' + g + '" fill="#030806"/></svg>';
    [[6, 70], [14, 84], [44, 88], [62, 80], [93, 72], [97, 86], [3, 40], [86, 90]].forEach(function (p, i) { html += '<span class="wh-eye" style="left:' + p[0] + "%;top:" + p[1] + "%;animation-delay:" + (i * 1.7).toFixed(1) + "s;transform:scale(" + (0.6 + (i % 3) * 0.2) + ')"></span>'; });
    for (var f = 0; f < 18; f++) html += '<span class="wh-ff" style="left:' + (rn() * 100).toFixed(1) + "%;top:" + (40 + rn() * 55).toFixed(1) + "%;animation-delay:" + (rn() * 9).toFixed(1) + "s;animation-duration:" + (7 + rn() * 6).toFixed(1) + 's"></span>';
    bg.innerHTML = html;
  }

  var btns = document.querySelectorAll(".wf"), cards = document.querySelectorAll(".wc"), n = document.getElementById("wn");
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-f"), c = 0;
      btns.forEach(function (x) { var on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      cards.forEach(function (card) { var show = f === "all" || (" " + card.getAttribute("data-cat") + " ").indexOf(" " + f + " ") >= 0; card.hidden = !show; if (show) c++; });
      if (n) n.textContent = c;
    });
  });
})();
