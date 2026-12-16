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
    var AN = [["tiger", "dusk"], ["rhino", "jun"], ["lion", "sac"], ["snowleopard", "alp"], ["elephant", "sea"], ["hornbill", "sak"]];
    var tabs = hero.querySelectorAll(".wh-t"), names = [], parks = [];
    var U = "M300 57A165 165 0 1 0 300 303A165 165 0 1 0 300 57Z";
    var o = '<defs><clipPath id="whClip"><path d="' + U + '"/></clipPath>' +
      '<filter id="whBl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter></defs><g clip-path="url(#whClip)">';
    AN.forEach(function (a, i) {
      var t = X.themes[a[1]], d = X.shape(a[0]), base = 300, k = Math.min(4.4, 178 / d.h), id = "whs" + i, st = "";
      for (var j = 0; j < 26; j++) st += '<circle cx="' + ((j * 137 + i * 61) % 600) + '" cy="' + ((j * 71 + i * 29) % 150) + '" r="' + (j % 3 ? 0.8 : 1.3) + '" fill="#fff" opacity="' + (j % 4 ? 0.45 : 0.8) + '"/>';
      var dcx = i % 2 ? 160 : 440, dcy = t.moon ? 90 : base - 60;
      o += '<g class="wh-sc' + (i ? "" : " on") + '" style="--land:' + t.land + ";--snow:" + t.snow + ";--acc:" + t.acc + ";--rim:" + t.rim + '">' +
        '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + t.sky[0] + '"/><stop offset=".6" stop-color="' + t.sky[1] + '"/><stop offset="1" stop-color="' + t.sky[2] + '"/></linearGradient>' +
        '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + t.glow + '" stop-opacity=".55"/><stop offset="1" stop-color="' + t.glow + '" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="600" height="360" fill="url(#' + id + ')"/>' + st +
        '<ellipse cx="' + dcx + '" cy="' + dcy + '" rx="230" ry="140" fill="url(#' + id + 'g)"/><circle cx="' + dcx + '" cy="' + dcy + '" r="' + (t.moon ? 22 : 34) + '" fill="' + t.disc + '"/>' +
        '<path d="' + X.ridge(600, base + 2, t.ridge === "jag" ? 170 : 90, t.ridge, i + 1, function () { return 1; }) + '" fill="' + t.far + '"/>' +
        '<path d="' + X.ridge(600, base + 2, t.ridge === "jag" ? 90 : 50, t.ridge === "jag" ? "jag" : "soft", i + 4, function () { return 1; }) + '" fill="' + t.near + '"/>' +
        '<rect y="' + base + '" width="600" height="' + (360 - base) + '" fill="' + (t.water || t.land) + '"/>' +
        '<g class="wc-art" transform="translate(300 ' + base + ") scale(" + k.toFixed(3) + ')">' + d.svg + "</g></g>";
    });
    o += '<path d="' + U + '" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="70" filter="url(#whBl)"/>' +
      '<path d="M290 180h20M300 170v20" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>' +
      '<path d="M260 300h80" stroke="#fff" stroke-opacity=".25" stroke-dasharray="1 9" stroke-width="5"/></g>' +
      '<path d="' + U + '" fill="none" stroke="#020403" stroke-width="16"/><path d="' + U + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.2" transform="translate(300 180) scale(.955) translate(-300 -180)"/>' +
      '<path d="M86 96A150 150 0 0 1 170 40" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="3" stroke-linecap="round"/><path d="M306 96A150 150 0 0 1 390 40" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="3" stroke-linecap="round"/>';
    svg.innerHTML = o;
    var scs = svg.querySelectorAll(".wh-sc"), nm = document.getElementById("whName"), pk = document.getElementById("whPark");
    var DATA = [["Bengal tiger", "Ranthambore, Rajasthan"], ["One-horned rhino", "Kaziranga, Assam"], ["Asiatic lion", "Gir, Gujarat"], ["Snow leopard", "Hemis, Ladakh"], ["Asian elephant", "Periyar, Kerala"], ["Great hornbill", "Eaglenest, Arunachal Pradesh"]];
    var cur = 0, timer = 0, vis = true, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i) {
      cur = (i + scs.length) % scs.length;
      scs.forEach(function (g, j) { g.classList.toggle("on", j === cur); });
      tabs.forEach(function (b, j) { b.classList.toggle("on", j === cur); b.setAttribute("aria-pressed", j === cur); });
      nm.textContent = DATA[cur][0]; pk.textContent = DATA[cur][1];
    }
    function tick() { clearTimeout(timer); if (reduce || !vis) return; timer = setTimeout(function () { show(cur + 1); tick(); }, 4200); }
    tabs.forEach(function (b, j) { b.addEventListener("click", function () { show(j); tick(); }); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; tick(); }).observe(hero);
    document.addEventListener("visibilitychange", function () { vis = !document.hidden; tick(); });
    tick();
    window.__wh = { show: show };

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
