/* Languages page hero: a map of India made of letters.
   Every region is filled with the script of a language you are likely to hear there.
   Letters gather on load, move away from the pointer, and a tap picks the region's language.
   Outline: same as the 3D map (js/india-map.js). Regions are approximate on purpose. */
(function () {
  "use strict";
  var OUT = [[73.60,36.85],[74.30,37.02],[74.90,37.12],[75.45,36.95],[76.05,36.62],[76.55,36.20],[77.10,35.85],[77.75,35.55],[78.35,35.50],[78.65,35.95],[79.20,36.05],[79.85,35.70],[80.25,35.25],[80.30,34.60],[79.95,34.00],[79.45,33.45],[79.35,32.90],[79.10,32.55],[78.75,32.40],[78.65,32.05],[78.75,31.60],[78.85,31.15],[79.10,30.95],[79.60,30.95],[80.10,30.75],[80.50,30.45],[80.25,30.00],[80.10,29.65],[80.20,29.15],[80.55,28.80],[81.05,28.45],[81.50,28.10],[82.30,27.75],[83.20,27.40],[83.80,27.35],[84.50,27.05],[85.30,26.80],[86.00,26.62],[86.80,26.43],[87.50,26.40],[88.15,26.55],[88.05,26.85],[88.00,27.15],[88.05,27.55],[88.20,27.85],[88.35,27.95],[88.75,28.10],[88.95,27.85],[88.85,27.45],[88.90,27.20],[88.95,26.90],[89.50,26.72],[90.20,26.85],[90.90,26.78],[91.60,26.82],[92.05,26.90],[91.80,27.15],[91.62,27.60],[91.95,27.80],[92.45,27.95],[92.70,28.15],[93.20,28.50],[94.00,29.00],[94.55,29.30],[95.30,29.30],[95.95,29.15],[96.45,28.65],[96.85,28.30],[97.30,28.20],[97.35,27.90],[97.05,27.55],[96.60,27.30],[96.00,27.20],[95.50,26.90],[95.15,26.55],[94.95,26.10],[94.65,25.55],[94.60,25.10],[94.25,24.60],[94.10,24.20],[93.75,23.75],[93.45,23.40],[93.30,22.95],[93.05,22.45],[92.85,22.00],[92.35,22.45],[92.25,23.05],[91.95,23.00],[91.45,22.95],[91.15,23.45],[91.15,24.05],[91.60,24.15],[92.05,24.40],[92.25,24.80],[92.00,25.00],[91.55,25.15],[90.80,25.15],[90.10,25.20],[89.85,25.30],[89.85,25.85],[89.85,26.10],[89.45,26.20],[89.05,26.35],[88.65,26.35],[88.55,26.05],[88.45,25.65],[88.30,25.25],[88.45,24.90],[88.15,24.55],[88.35,24.20],[88.75,24.15],[88.70,23.75],[88.85,23.35],[88.80,22.95],[88.70,22.55],[88.95,22.25],[89.05,21.85],[88.80,21.60],[88.30,21.55],[88.00,21.65],[87.55,21.60],[87.05,21.45],[86.90,21.05],[86.85,20.70],[86.70,20.35],[86.30,19.88],[85.85,19.76],[85.40,19.50],[85.05,19.30],[84.60,18.90],[84.10,18.35],[83.55,17.95],[83.25,17.70],[82.70,17.30],[82.35,16.95],[82.30,16.60],[81.80,16.25],[81.20,16.05],[80.85,15.75],[80.40,15.55],[80.10,15.20],[80.10,14.70],[80.15,14.15],[80.25,13.70],[80.30,13.15],[80.20,12.60],[79.90,11.95],[79.85,11.40],[79.85,10.90],[79.85,10.30],[79.45,10.15],[79.10,9.85],[79.20,9.40],[79.42,9.22],[78.90,9.15],[78.40,8.90],[78.10,8.75],[77.70,8.35],[77.56,8.05],[77.00,8.35],[76.80,8.80],[76.50,9.10],[76.25,9.60],[76.17,10.05],[76.00,10.55],[75.70,11.20],[75.30,11.90],[74.95,12.45],[74.80,12.90],[74.65,13.45],[74.40,14.10],[74.10,14.80],[73.90,15.35],[73.75,15.70],[73.50,16.30],[73.30,17.00],[73.15,17.60],[72.95,18.30],[72.78,18.95],[72.80,19.50],[72.75,20.10],[72.75,20.70],[72.80,21.20],[72.60,21.75],[72.50,22.25],[72.20,21.95],[72.10,21.45],[71.60,21.00],[71.05,20.72],[70.62,20.78],[70.28,20.80],[70.00,21.20],[69.60,21.65],[69.25,22.00],[69.00,22.40],[69.60,22.45],[70.20,22.80],[70.10,22.98],[69.70,22.92],[69.30,22.85],[68.90,23.05],[68.65,23.20],[68.35,23.60],[68.20,23.85],[68.65,24.25],[69.35,24.30],[69.95,24.75],[70.10,25.45],[70.05,26.15],[70.20,26.85],[70.30,27.60],[70.95,28.05],[71.75,28.55],[72.55,28.95],[73.30,29.35],[73.90,29.90],[74.15,30.45],[74.55,30.95],[74.60,31.55],[74.95,31.95],[75.05,32.35],[74.70,32.65],[74.45,32.85],[73.60,32.95],[73.40,33.40],[73.45,33.85],[73.15,34.35],[72.95,34.90],[72.80,35.40],[73.10,35.80],[73.45,36.25],[73.55,36.60]];
  var COSL = Math.cos(22 * Math.PI / 180), W0 = 68.1, E0 = 97.5, S0 = 6.6, N0 = 37.2;

  /* id: [colour, font, letters, places the region is grown from (longitude, latitude)] */
  var DEV = "अआइईउएकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह";
  var R = {
    hindi: ["#b0122e", "Anek Devanagari", DEV, [[77.1,31.9],[76.3,29.1],[77.2,28.6],[79.4,30.2],[75.5,27.2],[73.2,27.4],[71.4,27],[73,25.4],[75,25],[76.6,24],[79,24.3],[76.3,22.5],[78.3,22.6],[80.6,23.3],[81,27],[82.6,25.6],[80,28.7],[84.6,25.1],[82.2,22.4],[81.6,20.2],[83.8,23.7],[84.3,26.6],[93.2,28.1],[95.2,28.7],[96.6,28.1],[91.8,27.6],[93.8,7.2]]],
    urdu: ["#1c2b7a", "Noto Nastaliq Urdu", "ابپتجچدرزسشعغفقکگلمنوہی", [[74.6,34.2],[74.3,36],[73.8,35],[75.4,36.3]]],
    punjabi: ["#4a1f8f", "Anek Gurmukhi", "ੳਅੲਸਹਕਖਗਘਚਛਜਝਟਠਡਢਣਤਥਦਧਨਪਫਬਭਮਯਰਲਵੜ", [[75.2,31.2],[74.9,30.3],[76,30.7]]],
    gujarati: ["#00605f", "Anek Gujarati", "અઆઇઈઉએકખગઘચછજઝટઠડઢણતથદધનપફબભમયરલવશસહ", [[71.2,22.6],[72.6,23.2],[69.5,23.4],[70.6,21.4],[73,21.6]]],
    marathi: ["#5b1a78", "Anek Devanagari", "ळ" + DEV + "ळ", [[73.3,19.5],[75,19.7],[77,20.4],[79,20.8],[74,17.6],[76,18.6],[73.7,16.5]]],
    telugu: ["#0a4f7a", "Anek Telugu", "అఆఇఈఉఎఏఐఒఓకఖగఘచఛజటఠడఢణతథదధనపఫబభమయరలవశషసహళ", [[79,17.5],[78.4,18.7],[79.5,16],[78.4,15.2],[78.6,14.1],[80.6,16.6],[82,17.6],[83.5,18.4],[79.6,14.6],[81,17.9]]],
    tamil: ["#9a2a06", "Anek Tamil", "அஆஇஈஉஊஎஏஐஒஓகஙசஞடணதநபமயரலவழளறன", [[80,12.8],[78.5,11.5],[78,10.1],[79.3,10.8],[77.6,8.7],[78.5,9.5],[77.5,11.3],[79,12.2]]],
    kannada: ["#a30f66", "Anek Kannada", "ಅಆಇಈಉಎಏಐಒಓಕಖಗಘಚಛಜಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳ", [[75.3,15.1],[76.5,14.5],[77,13.1],[75.1,13.3],[76.4,12.3],[76.4,16.8],[77,17.7],[75.7,16.2]]],
    malayalam: ["#0e5a2a", "Anek Malayalam", "അആഇഈഉഎഏഒഓകഖഗഘചഛജഞടഠഡണതഥദധനപഫബഭമയരലവശസഹളഴറ", [[76.4,10],[76.9,8.7],[75.8,11.3],[76.5,9.4],[75.2,12.2]]],
    odia: ["#7a3b00", "Anek Odia", "ଅଆଇଈଉଏଓକଖଗଘଚଛଜଝଟଠଡଢଣତଥଦଧନପଫବଭମଯରଲଶସହଳ", [[84.5,20.5],[86,20.5],[83.5,20],[86,21.7],[84.5,21.8],[85,19.5],[83,19]]],
    bengali: ["#0b5a43", "Anek Bangla", "অআইঈউএঐওঔকখগঘচছজঝটঠডঢণতথদধনপফবভমযরলশষসহ", [[88,23],[88.2,22],[87.4,22.6],[88.2,24.4],[88.6,26.3],[91.6,23.7],[92.9,12.5]]],
    assamese: ["#a5300a", "Anek Bangla", "ৰৱঅআইউএওকখগঘচছজঝটঠডঢণতথদধনপফবভমযলশষসহ", [[90.6,26.3],[91.8,26.4],[93,26.6],[94.4,27.2],[95.3,27.5]]],
    Ladakhi: ["#4b4320", "Noto Serif Tibetan", "ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟཡརལཤསཧ", [[77.4,34.3],[79.2,34.9],[78.3,33],[76.9,35.4]]],
    Dogri: ["#4b4320", "Anek Devanagari", DEV, [[75.1,32.9]]],
    Konkani: ["#4b4320", "Anek Devanagari", DEV, [[73.9,15.3]]],
    Santali: ["#4b4320", "Noto Sans Ol Chiki", "ᱚᱛᱜᱝᱞᱟᱠᱡᱢᱣᱤᱥᱦᱧᱨᱩᱪᱫᱬᱭᱮᱯᱰᱱᱲᱳᱴᱵ", [[86.9,24.2],[86,22.9]]],
    Maithili: ["#4b4320", "Anek Devanagari", DEV, [[86.2,26.1]]],
    Nepali: ["#4b4320", "Anek Devanagari", DEV, [[88.4,27.5]]],
    Khasi: ["#4b4320", "Anek Latin", "ABKDEGHIÏJLMNÑOPRSTUWY", [[91.6,25.5],[90.6,25.5]]],
    Nagamese: ["#4b4320", "Anek Latin", "ABCDEGHIJKLMNOPRSTUWY", [[94.5,26]]],
    "Manipuri (Meitei)": ["#4b4320", "Noto Sans Meetei Mayek", "ꯀꯁꯂꯃꯄꯅꯆꯇꯈꯉꯊꯋꯌꯍꯎꯏꯐꯑ", [[93.9,24.7]]],
    Mizo: ["#4b4320", "Anek Latin", "AWBCDEFGHIJKLMNOPRSTṬUVZ", [[92.8,23.2]]]
  };
  var ISLES = [["bengali", 92.95, 13.25], ["bengali", 92.85, 12.55], ["bengali", 92.72, 11.75], ["bengali", 92.55, 10.75], ["hindi", 92.78, 9.15], ["hindi", 93.52, 8], ["hindi", 93.85, 7.05], ["malayalam", 72.4, 10.8], ["malayalam", 73.03, 8.28]];

  function inside(x, y) {
    var c = false, i, j;
    for (i = 0, j = OUT.length - 1; i < OUT.length; j = i++) {
      var a = OUT[i], b = OUT[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) { c = !c; }
    }
    return c;
  }
  function region(lon, lat) {
    var best = 1e9, id = "";
    Object.keys(R).forEach(function (k) {
      R[k][3].forEach(function (s) { var dx = (s[0] - lon) * COSL, dy = s[1] - lat, d = dx * dx + dy * dy; if (d < best) { best = d; id = k; } });
    });
    return id;
  }

  /* hero: the section, box: the element the map fills, o.name(id): label, o.pick(id): tapped */
  window.LYAMII_LETTERMAP = function (hero, box, o) {
    var cv = hero.querySelector("canvas"), tag = box.querySelector(".lm-tag"), ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) { return { select: function () {} }; }
    var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var L = [], by = {}, W = 0, H = 0, dpr = 1, cell = 12, bx = 0, by0 = 0, raf = 0, t0 = 0, ready = false;
    var hot = "", kept = "", ptr = null, wave = null;

    var sets = {};
    function letters(id) {
      /* very wide letters would have to shrink to fit, so leave them out */
      if (sets[id]) { return sets[id]; }
      ctx.font = "700 100px \"" + R[id][1] + "\"";
      var a = Array.from(R[id][2]), n = a.filter(function (c) { return ctx.measureText(c).width < 92; });
      return (sets[id] = n.length > 9 ? n : a);
    }
    function build(keep) {
      var hr = hero.getBoundingClientRect(), r = box.getBoundingClientRect();
      W = hr.width; H = hr.height; dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      size = where(); bx = r.left - hr.left; by0 = r.top - hr.top;
      var k = Math.min(r.width / ((E0 - W0) * COSL), r.height / (N0 - S0)), ox = bx + (r.width - (E0 - W0) * COSL * k) / 2, oy = by0 + (r.height - (N0 - S0) * k) / 2;
      function X(lon) { return ox + (lon - W0) * COSL * k; }
      function Y(lat) { return oy + (N0 - lat) * k; }
      cell = Math.max(9.4, k * 0.7);
      var old = L, row = 0, x, y; L = []; by = {}; sets = {};
      function add(id, px, py) {
        var ch = letters(id), c = ch[(L.length * 7 + row * 5) % ch.length];
        var p = { id: id, c: c, hx: px, hy: py, x: px, y: py, vx: 0, vy: 0, a: 1, s: 1, z: 0 };
        L.push(p); (by[id] = by[id] || []).push(p);
      }
      for (y = Y(N0); y < Y(S0); y += cell * 0.98, row++) {
        for (x = X(W0) + (row % 2 ? cell / 2 : 0); x < X(E0); x += cell) {
          var lon = W0 + (x - ox) / k / COSL, lat = N0 - (y - oy) / k;
          if (inside(lon, lat)) { add(region(lon, lat), x, y); }
        }
      }
      ISLES.forEach(function (i) { row++; add(i[0], X(i[1]), Y(i[2])); });
      /* same optical size for every script, however wide its letters are */
      Object.keys(by).forEach(function (id) {
        var seen = {}, f = R[id][1]; ctx.font = "700 100px \"" + f + "\"";
        by[id].forEach(function (p) {
          if (!seen[p.c]) { var w = ctx.measureText(p.c).width || 60; seen[p.c] = Math.min(1.2, 92 / w) * (f.indexOf("Nastaliq") > -1 ? 0.82 : 1); }
          p.z = seen[p.c];
        });
      });
      if (!keep && old.length === 0 && !calm) {
        L.forEach(function (p) { p.sx = Math.random() * W; p.sy = Math.random() * H; p.d = 0.55 * (p.hx - bx) / r.width + Math.random() * 0.35; p.a = 0; });
      }
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      Object.keys(by).forEach(function (id) {
        ctx.fillStyle = R[id][0];
        by[id].forEach(function (p) {
          if (p.a < 0.02) { return; }
          ctx.globalAlpha = p.a; ctx.font = "700 " + (cell * p.z * p.s).toFixed(1) + "px \"" + R[id][1] + "\"";
          ctx.fillText(p.c, p.x, p.y);
        });
      });
      ctx.globalAlpha = 1;
    }
    function step(now) {
      raf = 0;
      var on = hot || kept, busy = false, gather = t0 ? (now - t0) / 1000 : 9, RAD = cell * 4.6;
      if (wave) { wave.r += cell * 1.5; if (wave.r > cell * 60) { wave = null; } else { busy = true; } }
      L.forEach(function (p) {
        if (gather < 2.6 && p.sx !== undefined) {
          var t = Math.max(0, Math.min(1, (gather - p.d) / 1.35)), e = 1 - Math.pow(1 - t, 4);
          p.x = p.sx + (p.hx - p.sx) * e; p.y = p.sy + (p.hy - p.sy) * e; p.a = Math.min(1, gather * 1.4) * (0.35 + 0.65 * e);
          busy = true; return;
        }
        var ax = (p.hx - p.x) * 0.075, ay = (p.hy - p.y) * 0.075, dx, dy, d;
        if (ptr) { dx = p.x - ptr.x; dy = p.y - ptr.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (d < RAD) { var f = (1 - d / RAD) * cell * 0.075; ax += dx / d * f; ay += dy / d * f; } }
        if (wave) { dx = p.hx - wave.x; dy = p.hy - wave.y; d = Math.sqrt(dx * dx + dy * dy) || 1; if (Math.abs(d - wave.r) < cell * 1.6) { ax += dx / d * cell * 0.16; ay += dy / d * cell * 0.16; } }
        p.vx = (p.vx + ax) * 0.82; p.vy = (p.vy + ay) * 0.82; p.x += p.vx; p.y += p.vy;
        var ta = !on || on === p.id ? 1 : 0.3, ts = on === p.id ? 1.14 : 1;
        if (ptr) { dx = p.hx - ptr.x; dy = p.hy - ptr.y; d = Math.sqrt(dx * dx + dy * dy); if (d < RAD) { ts += (1 - d / RAD) * 0.45; } }
        p.a += (ta - p.a) * 0.16; p.s += (ts - p.s) * 0.16;
        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.03 || Math.abs(ta - p.a) > 0.01 || Math.abs(ts - p.s) > 0.005) { busy = true; }
      });
      draw();
      if (busy) { run(); }
    }
    function still() { var on = hot || kept; L.forEach(function (p) { p.x = p.hx; p.y = p.hy; p.a = !on || on === p.id ? 1 : 0.3; p.s = on === p.id ? 1.14 : 1; }); draw(); }
    function run() { if (!ready) { return; } if (calm) { still(); return; } if (!raf) { raf = requestAnimationFrame(step); } }

    function mid(id) {
      var a = by[id] || [], x = 0, y = 0, best = null, bd = 1e9;
      a.forEach(function (p) { x += p.hx; y += p.hy; }); x /= a.length || 1; y /= a.length || 1;
      a.forEach(function (p) { var d = Math.abs(p.hx - x) + Math.abs(p.hy - y); if (d < bd) { bd = d; best = p; } });
      return best;
    }
    function label() {
      var on = hot || kept, m = on && mid(on); tag.hidden = !m; if (!m) { return; }
      tag.textContent = o.name(on);
      var top = by[on].reduce(function (m, p) { return Math.min(m, p.hy); }, 1e9) - by0 - cell - 14;
      var half = tag.offsetWidth / 2, x = Math.max(half, Math.min(box.clientWidth - half, m.hx - bx));
      tag.style.left = x + "px"; tag.style.top = Math.max(12, top) + "px";
    }
    function at(e) { var r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function hit(q) {
      var b = null, bd = cell * 2.2; bd *= bd;
      L.forEach(function (p) { var dx = p.hx - q.x, dy = p.hy - q.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = p; } });
      return b ? b.id : "";
    }
    box.addEventListener("pointermove", function (e) {
      ptr = at(e); var id = e.pointerType === "mouse" ? hit(ptr) : hot;
      box.style.cursor = id ? "pointer" : "";
      if (id !== hot) { hot = id; label(); } run();
    });
    function out() { ptr = null; if (hot) { hot = ""; label(); } run(); }
    box.addEventListener("pointerleave", out); box.addEventListener("pointercancel", out);
    box.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") { ptr = null; run(); } });
    box.addEventListener("click", function (e) { var q = at(e), id = hit(q); if (id) { wave = { x: q.x, y: q.y, r: 0 }; o.pick(id); } });

    /* redraw when the layout moves the map or changes its size */
    var rt, size = "";
    function where() { var a = hero.getBoundingClientRect(), b = box.getBoundingClientRect(); return [a.width, a.height, b.left - a.left, b.top - a.top, b.width, b.height].map(Math.round).join(); }
    function moved() { clearTimeout(rt); rt = setTimeout(function () { if (ready && where() !== size) { build(true); still(); label(); } }, 120); }
    addEventListener("resize", moved);
    if (window.ResizeObserver) { var ro = new ResizeObserver(moved); ro.observe(hero); ro.observe(box); ro.observe(hero.querySelector("h1")); }

    /* the letters need their fonts first; start anyway if a font is slow */
    function start() { if (ready) { return; } build(); ready = true; t0 = performance.now(); if (kept) { label(); } run(); }
    var jobs = document.fonts ? Object.keys(R).map(function (k) { return document.fonts.load("700 16px \"" + R[k][1] + "\"", R[k][2]); }) : [];
    var late = setTimeout(start, 3500);
    Promise.all(jobs).catch(function () {}).then(function () { clearTimeout(late); if (ready) { build(true); still(); } else { start(); } });

    return { select: function (id) { kept = R[id] ? id : ""; hot = ""; if (ready) { if (!wave && !calm) { var m = mid(kept); if (m) { wave = { x: m.hx, y: m.hy, r: 0 }; } } label(); run(); } } };
  };
})();
