/* All-tours page: cute little animations below the hero. Purely decorative; the hero banner is not touched. */
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tlx = document.getElementById("tlx"); if (!tlx) { return; }
  var PLANE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12l19-9-6 18-4-7z"/><path d="M11 14l10-11"/></svg>';

  /* ---- drifting doodles in the side gutters (wide screens only) ---- */
  var D = document.createElement("div"); D.className = "fx-doodles"; D.setAttribute("aria-hidden", "true");
  var DOO = [
    ['cl', 'left:-86px;top:560px;width:64px;--d:13s;--dx:14px;--dy:-10px', '<path d="M18 40a10 10 0 0 1 2-19 14 14 0 0 1 27-3 11 11 0 0 1 3 22z"/>'],
    ['bl', 'right:-82px;top:760px;width:46px;--d:10s;--dy:-26px', '<circle cx="24" cy="20" r="15"/><path d="M13 31l7 8h8l7-8M20 39v6h8v-6M24 5v-2"/>'],
    ['cp', 'left:-80px;top:1500px;width:54px;--d:12s;--dx:6px;--r0:-12deg;--r1:14deg', '<circle cx="24" cy="24" r="18"/><path d="M24 10v4M24 34v4M10 24h4M34 24h4M31 17l-4 10-10 4 4-10z"/>'],
    ['', 'right:-86px;top:1700px;width:56px;--d:9s;--dy:-18px;--dx:-10px', '<path d="M3 30l38-18-10 34-8-14z"/><path d="M23 32L41 12"/>'],
    ['cl', 'right:-84px;top:2600px;width:60px;--d:14s;--dx:-12px', '<path d="M18 40a10 10 0 0 1 2-19 14 14 0 0 1 27-3 11 11 0 0 1 3 22z"/>'],
    ['', 'left:-84px;top:2300px;width:50px;--d:11s;--dy:-20px', '<path d="M24 44V20M24 20c-8-2-14 2-17 8M24 20c8-2 14 2 17 8M24 20c-2-8 2-13 8-15M24 20c2-8-2-13-8-15"/>']
  ];
  DOO.forEach(function (d) { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 52 52"); if (d[0]) { s.setAttribute("class", d[0]); } s.setAttribute("style", d[1]); s.innerHTML = d[2]; D.appendChild(s); });
  tlx.prepend(D);

  /* ---- typewriter placeholder ---- */
  var inp = document.getElementById("fq");
  if (inp && !reduce) {
    var P = ["Try “Kerala backwaters”…", "Looking for tigers? 🐅", "Bali, Japan, Vietnam…", "Search a city, a park, a mood…", "Taj Mahal at sunrise…"], pi = 0, ci = 0, dir = 1, wait = 0;
    setInterval(function () {
      if (document.activeElement === inp || inp.value) { return; }
      if (wait > 0) { wait--; return; }
      ci += dir; inp.placeholder = P[pi].slice(0, ci) + (ci < P[pi].length ? "▍" : "");
      if (dir === 1 && ci >= P[pi].length) { dir = -1; wait = 14; } else if (dir === -1 && ci <= 0) { dir = 1; pi = (pi + 1) % P.length; wait = 3; }
    }, 70);
  }

  /* ---- little plane flying along the sticky bar as you scroll ---- */
  var bar = document.getElementById("fbTop");
  if (bar) {
    var rail = document.createElement("span"); rail.className = "fx-rail"; rail.setAttribute("aria-hidden", "true"); rail.innerHTML = "<i>" + PLANE + "</i>"; bar.appendChild(rail);
    var raf = 0;
    var upd = function () { raf = 0; var r = tlx.getBoundingClientRect(), t = Math.max(0, Math.min(1, (-r.top + innerHeight * .3) / Math.max(1, r.height - innerHeight * .4))); bar.style.setProperty("--fp", t.toFixed(3)); };
    addEventListener("scroll", function () { if (!raf) { raf = requestAnimationFrame(upd); } }, { passive: true }); addEventListener("resize", upd); upd();
  }

  /* ---- suitcase beside the result count ---- */
  var cnt = document.getElementById("cnt");
  if (cnt) { var sc = document.createElement("span"); sc.className = "fx-case"; sc.setAttribute("aria-hidden", "true"); sc.textContent = "🧳"; var cw = document.createElement("span"); cw.className = "fx-cw"; cnt.parentNode.insertBefore(cw, cnt); cw.appendChild(sc); cw.appendChild(cnt); }

  /* ---- sliding pill behind All / India / Asia ---- */
  var seg = document.getElementById("seg");
  if (seg) {
    seg.classList.add("fx");
    var place = function () { var on = seg.querySelector("button.on"); if (!on) { return; } seg.style.setProperty("--sx", on.offsetLeft + "px"); seg.style.setProperty("--sw", on.offsetWidth + "px"); };
    new MutationObserver(place).observe(seg, { subtree: true, attributes: true, attributeFilter: ["class"] }); addEventListener("resize", place); setTimeout(place, 50); place();
  }

  /* ---- sparkle / heart bursts ---- */
  function burst(x, y, chars, n, spread) {
    if (reduce) { return; }
    for (var i = 0; i < n; i++) {
      var b = document.createElement("span"), a = (Math.PI * 2 * i) / n + Math.random() * .6, r = (spread || 46) * (.6 + Math.random() * .6);
      b.className = "fx-b"; b.textContent = chars[i % chars.length];
      b.style.cssText = "left:" + x + "px;top:" + y + "px;--x:" + Math.cos(a) * r + "px;--y:" + (Math.sin(a) * r - 14) + "px;--s:" + (11 + Math.random() * 9) + "px;--rot:" + (Math.random() * 120 - 60) + "deg;--t:" + (.65 + Math.random() * .35) + "s";
      document.body.appendChild(b); setTimeout(function (e) { return function () { e.remove(); }; }(b), 1100);
    }
  }
  document.addEventListener("click", function (e) {
    var h = e.target.closest && e.target.closest(".hrt");
    if (h) { setTimeout(function () { if (h.classList.contains("on")) { var r = h.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, ["♥", "💖", "♥", "✨"], 7, 52); } }, 30); return; }
    var p = e.target.closest && e.target.closest("#styles button, #chips .chip, #seg button");
    if (p && !p.classList.contains("on")) { var r2 = p.getBoundingClientRect(); setTimeout(function () { burst(r2.left + r2.width / 2, r2.top + r2.height / 2, ["✦", "✨", "✦"], 5, 38); }, 20); }
  }, true);

  /* ---- why cards: staggered bob; CTA: waving hand and a paper plane ---- */
  document.querySelectorAll(".tl-why li").forEach(function (li, i) { li.style.setProperty("--k", i); });
  var cta = document.querySelector(".tlx .cta2");
  if (cta) {
    var h3 = cta.querySelector("h3"); if (h3) { var w = document.createElement("span"); w.className = "fx-wave"; w.setAttribute("aria-hidden", "true"); w.textContent = "👋"; h3.appendChild(w); }
    var f = document.createElement("span"); f.className = "fx-flyer"; f.setAttribute("aria-hidden", "true"); f.innerHTML = PLANE; cta.appendChild(f);
  }
})();
