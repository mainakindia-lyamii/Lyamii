/* Magazines page: the pile and the page-turning reader. Everything is built from mag/issues.js. */
(function () {
  "use strict";
  var M = window.LYAMII_MAGAZINES || [], pile = document.getElementById("pile"); if (!pile || !M.length) { return; }
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  function h(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pic(m, n, s) { return "/mag/pages/" + m.id + "/" + n + (s ? "-s" : "") + ".webp"; }
  function by(id) { return M.filter(function (m) { return m.id === id; })[0]; }
  function named(m, n) { var x = m.inside.filter(function (i) { return i[0] <= n; }).pop(); return n === 1 ? "Cover" : x ? x[1] : ""; }

  /* ---------- the pile ---------- */
  var lean = [0, 16, 6, 22, 10, 26, 4];
  pile.innerHTML = M.map(function (m, i) {
    return '<article class="mz" style="--ink-c:' + m.ink + ";--sh:" + lean[i % 7] + "px;--th:" + (48 + m.pages * .85) + 'px"><h3 style="margin:0;font-size:inherit;font-weight:inherit"><button type="button" class="mz-s" aria-expanded="false" aria-controls="mz' + i + '"><b>' + h(m.title) + (m.kind === "Temples" ? "<em>" + h(m.sub) + "</em>" : "") + "</b><span>" + m.pages + " pages</span><i aria-hidden=\"true\"></i></button></h3>" +
      '<div class="mz-b" id="mz' + i + '"><div><div class="mz-o"><button type="button" class="mz-c" data-read="' + m.id + '" data-n="1" aria-label="Read ' + h(m.title) + '"><img class="un" alt="" width="512" height="724" loading="lazy" decoding="async" src="' + pic(m, 2, 1) + '"><span><img class="ov" alt="" width="512" height="724" loading="lazy" decoding="async" src="' + pic(m, 1, 1) + '"></span></button>' +
      '<div class="mz-t"><p>' + h(m.about) + '</p><div class="mz-a"><a class="btn g" href="#' + m.id + '" data-read="' + m.id + '" data-n="1">Read it now</a><a href="' + m.pdf + '" download>Download PDF</a><a href="' + m.trip[1] + '">' + h(m.trip[0]) + "</a></div>" +
      '<ol class="mz-l' + (m.inside.length > 14 ? " cut" : "") + (m.inside.length > 26 ? " long" : "") + '">' + m.inside.map(function (x) { return '<li><a href="#' + m.id + "/" + x[0] + '" data-read="' + m.id + '" data-n="' + x[0] + '"><b>' + x[0] + "</b>" + h(x[1]) + "</a></li>"; }).join("") + "</ol>" + (m.inside.length > 14 ? '<button type="button" class="mz-m">Show all ' + m.inside.length + " entries</button>" : "") + "</div></div></div></div></article>";
  }).join("");
  var art = [].slice.call(pile.children);
  function open(i, only) { art.forEach(function (a, k) { var on = k === i && (only || !a.classList.contains("on")); a.classList.toggle("on", on); a.querySelector(".mz-s").setAttribute("aria-expanded", on); }); }
  open(0, true);
  pile.addEventListener("click", function (e) {
    var more = e.target.closest(".mz-m"); if (more) { var l = more.previousElementSibling, k = [].filter.call(l.children, function (x) { return x.offsetParent; }).length; l.classList.remove("cut"); more.remove(); l.children[k].firstChild.focus({ preventScroll: true }); return; }
    var b = e.target.closest(".mz-s"); if (!b) { return; }
    /* the one above closes as this one opens, so hold the clicked title still on the screen */
    var y = b.getBoundingClientRect().top, t0 = performance.now(); open(art.indexOf(b.closest(".mz")));
    (function hold() { var d = b.getBoundingClientRect().top - y; if (Math.abs(d) > 1) { scrollBy({ top: d, behavior: "instant" }); } if (performance.now() - t0 < 620) { requestAnimationFrame(hold); } })();
  });
  /* pointing at a line of the contents opens the cover on that page */
  function peek(e) {
    var a = e.target.closest(".mz-l a"), z = e.target.closest(".mz"); if (!z) { return; } var c = z.querySelector(".mz-c"), un = c.querySelector(".un"), m = M[art.indexOf(z)];
    if (a) { un.src = pic(m, +a.dataset.n, 1); c.classList.add("pv"); }
  }
  pile.addEventListener("pointerover", function (e) { if (e.pointerType === "mouse") { peek(e); } }); pile.addEventListener("focusin", peek);
  function shut(e) { var l = e.target.closest && e.target.closest(".mz-l"); if (l && !l.contains(e.relatedTarget)) { l.closest(".mz").querySelector(".mz-c").classList.remove("pv"); } }
  pile.addEventListener("pointerout", shut); pile.addEventListener("focusout", shut);
  document.addEventListener("click", function (e) { var a = e.target.closest("[data-read]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) { return; } e.preventDefault(); read(a.dataset.read, +a.dataset.n || 1); });

  /* ---------- the reader ---------- */
  var I = { p: '<path d="M15 5l-7 7 7 7"/>', n: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', z: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5"/>', d: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>', s: '<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500"/>' };
  function ic(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg>"; }
  var D = document.createElement("dialog"); D.className = "rd"; D.setAttribute("aria-label", "Magazine reader");
  D.innerHTML = '<div class="rd-h"><b></b><button type="button" data-a="share">' + ic("s") + '<span class="tx">Copy link</span></button><button type="button" data-a="zoom" aria-pressed="false" aria-label="Zoom">' + ic("z") + '<span class="tx">Zoom</span></button><a class="rd-dl" download aria-label="Download PDF">' + ic("d") + '<span class="tx">PDF</span></a><button type="button" data-a="close" aria-label="Close the magazine">' + ic("x") + "</button></div>" +
    '<div class="rd-w"><div class="rd-k"><div class="rd-p l"><img alt=""></div><div class="rd-p r"><img alt=""></div></div></div>' +
    '<div class="rd-f"><button type="button" data-a="prev" aria-label="Previous page">' + ic("p") + '</button><div class="rd-n"><span aria-live="polite"></span><input type="range" min="1" step="1" aria-label="Go to page"></div><button type="button" data-a="next" aria-label="Next page">' + ic("n") + "</button></div>";
  document.body.appendChild(D);
  var q = function (s) { return D.querySelector(s); }, wrap = q(".rd-w"), book = q(".rd-k"), PL = q(".rd-p.l"), PR = q(".rd-p.r"), slide = q("input"), m = null, at = 1, one = false, turn = null, back = null;
  /* "at" is the page on the right (or the only page). Two pages: 1 | 2 3 | 4 5 … */
  function norm(n) { n = Math.max(1, Math.min(m.pages, n)); return one || n === 1 ? n : n % 2 ? n : n + 1; }
  function put(box, n) { var ok = n >= 1 && n <= m.pages, im = box.querySelector("img"); box.style.visibility = ok ? "" : "hidden"; if (ok) { var u = pic(m, n); if (im.getAttribute("src") !== u) { im.style.background = "#f1ecdf url(" + pic(m, n, 1) + ") 0 0/100% 100%"; im.src = u; } im.alt = m.title + ", " + (n === 1 ? "cover" : "page " + n + ": " + named(m, n)); } }
  function near() { [at + 1, at + 2, at - 2, at - 3].forEach(function (n) { if (n >= 1 && n <= m.pages) { new Image().src = pic(m, n); } }); }
  function shiftFor(a) { return one ? "" : a === 1 ? "translateX(-25%)" : a > m.pages ? "translateX(25%)" : ""; }
  function text() {
    var a = one ? at : at - 1, t = at === 1 ? "Cover" : one ? named(m, at) : at > m.pages ? named(m, a) : named(m, a) + (named(m, at) === named(m, a) ? "" : " / " + named(m, at));
    q(".rd-n span").textContent = t; slide.max = m.pages; slide.value = Math.min(at, m.pages); slide.setAttribute("aria-valuetext", (at === 1 ? "Cover" : "Page " + Math.min(at, m.pages) + " of " + m.pages));
    q('[data-a=prev]').disabled = at === 1; q('[data-a=next]').disabled = at >= m.pages;
    try { history.replaceState(null, "", "#" + m.id + (at > 1 ? "/" + (one ? at : at - 1) : "")); } catch (e) { /* file preview */ }
  }
  function show() { if (one) { put(PR, at); } else { put(PL, at - 1); put(PR, at); } book.style.transform = shiftFor(at); text(); near(); }
  function fit() {
    if (!m) { return; } var r = wrap.getBoundingClientRect(), was = one; one = r.width < 860 || r.width / r.height < 1.12; D.classList.toggle("one", one);
    var ph = Math.min(r.height - 12, (one ? r.width - 20 : (r.width - 60) / 2) * 1.4143); wrap.style.setProperty("--ph", ph + "px"); wrap.style.setProperty("--pw", ph / 1.4143 + "px");
    if (was !== one) { at = norm(was ? at : Math.max(1, at - (at > 1 ? 1 : 0))); } show();
  }
  function end() { if (turn) { turn.an.cancel(); turn.el.remove(); turn = null; show(); } }
  function go(d) {
    if (zoomed()) { zoom(false); } end(); var to = one ? at + d : at === 1 && d > 0 ? 3 : at + d * 2; if (!one && to < 3 && d < 0) { to = 1; }
    if (to < 1 || (one ? to > m.pages : to - 1 > m.pages)) { return; }
    var el = document.createElement("div"); el.className = "rd-t"; var f = d > 0 ? at : to, b = one ? 0 : f + 1;
    function face(c, n) { return '<div class="' + c + '">' + (n && n <= m.pages ? '<img alt="" src="' + pic(m, n) + '" style="background:#f1ecdf url(' + pic(m, n, 1) + ') 0 0/100% 100%">' : '<img alt="" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" style="background:' + m.ink + '">') + "<i></i></div>"; }
    el.innerHTML = face("fr", f) + face("bk", b); var from = d > 0 ? 0 : -180, till = d > 0 ? -180 : 0; if (one) { from = d > 0 ? 0 : -110; till = d > 0 ? -110 : 0; }
    if (one) { if (d > 0) { put(PR, to); } } else if (d > 0) { put(PR, to); } else { put(PL, to - 1); }
    at = to; book.style.transform = shiftFor(at); text(); if (calm.matches) { show(); return; }
    book.appendChild(el); var o = { duration: one ? 420 : 700, easing: "cubic-bezier(.45,.05,.3,1)", fill: "both" };
    var an = el.animate([{ transform: "rotateY(" + from + "deg)" }, { transform: "rotateY(" + till + "deg)" }], o);
    el.querySelectorAll("i").forEach(function (x) { x.animate([{ opacity: 0 }, { opacity: .3 }, { opacity: 0 }], o); });
    turn = { el: el, an: an }; an.onfinish = function () { if (turn && turn.el === el) { turn = null; show(); requestAnimationFrame(function () { el.remove(); }); } };
  }
  function read(id, n) {
    m = by(id); if (!m) { return; } at = 1; q(".rd-h b").textContent = m.title; q(".rd-dl").href = m.pdf; back = document.activeElement;
    if (!D.open) { D.showModal(); document.documentElement.style.overflow = "hidden"; } if (window.LYAMII_PRESS) { window.LYAMII_PRESS.hold(true); }
    var r = wrap.getBoundingClientRect(); one = r.width < 860 || r.width / r.height < 1.12; at = norm(n || 1); fit(); q("[data-a=next]").focus({ preventScroll: true });
  }
  window.LYAMII_READ = read;
  D.addEventListener("close", function () { end(); zoom(false); document.documentElement.style.overflow = ""; if (window.LYAMII_PRESS) { window.LYAMII_PRESS.hold(false); } try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* file preview */ } if (back && back.focus) { back.focus({ preventScroll: true }); } });

  /* zoom: the same pages, larger, that you can move around */
  function zoomed() { return q(".rd-z"); }
  function zoom(on, x, y) {
    var z = zoomed(); q("[data-a=zoom]").setAttribute("aria-pressed", !!on); if (z) { z.remove(); } if (!on) { return; }
    z = document.createElement("div"); z.className = "rd-z"; z.tabIndex = 0; z.setAttribute("aria-label", "Zoomed page. Use the arrow keys to move around."); var pw = parseFloat(wrap.style.getPropertyValue("--pw")); z.style.setProperty("--zw", Math.round(Math.max(pw * 1.9, Math.min(1000, pw * 2.4))) + "px");
    [one ? 0 : at - 1, at].forEach(function (n) { if (n >= 1 && n <= m.pages) { var i = new Image(); i.alt = m.title + ", " + (n === 1 ? "cover" : "page " + n); i.width = 1300; i.height = 1839; i.draggable = false; i.src = pic(m, n); z.appendChild(i); } });
    wrap.appendChild(z); z.scrollLeft = (z.scrollWidth - z.clientWidth) * (x === undefined ? .5 : x); z.scrollTop = (z.scrollHeight - z.clientHeight) * (y === undefined ? 0 : y); z.focus({ preventScroll: true });
    var g = null; z.addEventListener("pointerdown", function (e) { g = { x: e.clientX, y: e.clientY, l: z.scrollLeft, t: z.scrollTop, m: false }; });
    z.addEventListener("pointermove", function (e) { if (!g) { return; } if (Math.abs(e.clientX - g.x) + Math.abs(e.clientY - g.y) > 6) { g.m = true; } if (e.pointerType === "mouse" && g.m) { z.classList.add("drag"); z.scrollLeft = g.l - (e.clientX - g.x); z.scrollTop = g.t - (e.clientY - g.y); } });
    z.addEventListener("pointercancel", function () { g = null; }); z.addEventListener("click", function (e) { e.stopPropagation(); var t = g; g = null; z.classList.remove("drag"); if (!t || !t.m) { zoom(false); } });
  }
  /* swipe to turn, tap to zoom */
  var sw = null, swiped = false;
  wrap.addEventListener("pointerdown", function (e) { if (!zoomed()) { sw = { x: e.clientX, y: e.clientY }; swiped = false; } });
  wrap.addEventListener("pointerup", function (e) { if (!sw) { return; } var d = e.clientX - sw.x; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - sw.y)) { swiped = true; go(d < 0 ? 1 : -1); } sw = null; });
  wrap.addEventListener("pointercancel", function () { sw = null; });
  wrap.addEventListener("click", function (e) { if (swiped || zoomed() || turn) { swiped = false; return; } var r = book.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right) { go(e.clientX < r.left ? -1 : 1); return; } zoom(true, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  D.addEventListener("click", function (e) {
    var b = e.target.closest("[data-a]"); if (!b) { return; } var a = b.dataset.a;
    if (a === "next") { go(1); } else if (a === "prev") { go(-1); } else if (a === "zoom") { zoom(!zoomed()); } else if (a === "close") { D.close(); }
    else if (a === "share") { var t = b.querySelector(".tx"), u = location.href, ok = function () { t.textContent = "Link copied"; t.style.display = "inline"; setTimeout(function () { t.textContent = "Copy link"; t.style.display = ""; }, 1800); }; if (navigator.share && matchMedia("(pointer:coarse)").matches) { navigator.share({ title: m.title + ", Lyamii", url: u }).catch(function () { }); } else if (navigator.clipboard) { navigator.clipboard.writeText(u).then(ok, function () { }); } }
  });
  D.addEventListener("cancel", function (e) { if (zoomed()) { e.preventDefault(); zoom(false); } });
  D.addEventListener("keydown", function (e) {
    if (e.target === slide || zoomed()) { return; }
    if (e.key === "ArrowRight" || e.key === "PageDown") { go(1); e.preventDefault(); } else if (e.key === "ArrowLeft" || e.key === "PageUp") { go(-1); e.preventDefault(); } else if (e.key === "Home") { end(); at = 1; show(); } else if (e.key === "End") { end(); at = norm(m.pages); show(); }
  });
  slide.addEventListener("input", function () { end(); if (zoomed()) { zoom(false); } at = norm(+slide.value); var v = slide.value; show(); slide.value = v; });
  addEventListener("resize", function () { if (D.open) { end(); zoom(false); fit(); } });
  function fromHash() { var x = location.hash.slice(1).split("/"); if (by(x[0])) { open(M.indexOf(by(x[0])), true); read(x[0], +x[1] || 1); } }
  addEventListener("hashchange", fromHash); fromHash();
})();
