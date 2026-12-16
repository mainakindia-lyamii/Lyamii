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
