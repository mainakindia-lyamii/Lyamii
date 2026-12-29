/* Pieces shared by My profile, the tour page and the trip pass: dates, stamps, the travel passport, the picture to share. */
(function () {
  "use strict";
  var W = window, REL = null, OUT = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  /* a guest's own words are never sent to the translation service */
  function own(s) { return '<span translate="no">' + esc(s) + "</span>"; }
  function date(s, plus) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2] + (plus || 0)); }
  function fmt(s, o, plus) { return date(s, plus).toLocaleDateString("en-GB", o || { day: "numeric", month: "long", year: "numeric" }); }
  function range(t) {
    if (t.rough) { return fmt(t.start, { month: "long", year: "numeric" }); }   /* a tour the guest added from memory: only the month is known */
    var a = date(t.start), b = date(t.end), y = a.getFullYear() === b.getFullYear(), m = y && a.getMonth() === b.getMonth();
    if (t.start === t.end) { return fmt(t.start); }
    return fmt(t.start, m ? { day: "numeric" } : y ? { day: "numeric", month: "long" } : undefined) + " to " + fmt(t.end);
  }
  function n(k, w) { return k + " " + w + (k === 1 ? "" : "s"); }
  function and(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }
  function places(t) { return uniq(t.route.length ? t.route : t.days.map(function (d) { return d.place; })); }
  function first(u) { return (String(u.name || "").trim().split(/\s+/)[0]) || "traveller"; }
  function trips(D) {
    var by = function (s) { return D.trips.filter(function (t) { return t.status === s; }); };
    var live = by("live"), up = by("upcoming"), past = by("past").reverse();
    return { live: live, up: up, past: past, main: live[0] || up[0] || past[0] || null, stage: live.length ? "live" : up.length ? "booked" : past.length ? "home" : "dream" };
  }
  function tour(id) { id = String(id || "").replace(/\.html$/, ""); return (W.LY_TOURS || []).filter(function (x) { return x.id === id; })[0] || null; }

  var I = {
    wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1z"/><path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1-1.2 2 .8-.6 1.9c-3.5.4-7.8-3.9-7.4-7.4L10.4 7l.8 2z"/>', tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    sos: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4M12 17v.2"/>', pass: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 7v7M9 11.5l3 3 3-3M9.5 18h5"/>', cal: '<rect x="3.5" y="5" width="17" height="15.500" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.5v5M9.5 15h5"/>',
    pr: '<path d="M7 9V3.5h10V9M7 17H4.5V9.5h15V17H17"/><path d="M7 14h10v6.5H7z"/>'
  };
  function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[k] + "</svg>"; }

  /* ---------- the engraved paper, drawn from curves like a real passport page ---------- */
  function guil(seed) {
    var o = "", k, t, a = 3 + seed % 4, b = 7 + seed * 2 % 5;
    for (k = 0; k < 7; k++) { var p = ""; for (t = 0; t <= 360; t += 3) { var r = t * Math.PI / 180, q = 92 + k * 9 + 34 * Math.sin(a * 2 * r + k * .22) + 12 * Math.cos(b * 2 * r - k * .3); p += (t ? "L" : "M") + (300 + q * 1.25 * Math.cos(r)).toFixed(1) + " " + (220 + q * Math.sin(r)).toFixed(1); } o += '<path d="' + p + 'Z"/>'; }
    for (k = 0; k < 26; k++) { var w = ""; for (t = -10; t <= 610; t += 12) { w += (t > -10 ? "L" : "M") + t + " " + (k * 18 + 7 * Math.sin(t / 34 + k * .5 + seed) + 4 * Math.sin(t / 13 + k)).toFixed(1); } o += '<path d="' + w + '" opacity=".42"/>'; }
    return '<svg class="gl" viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke-width=".8">' + o + "</svg>";
  }
  var MOT = {
    taj: '<path d="M-26 20h52M-20 20V4h40v16M-6 20V11a6 7 0 0 1 12 0v9M-11 4c-3-9 3-14 11-22 8 8 14 13 11 22M0-18v-6M-16 4v-3a4 5 0 0 1 8 0M16 4v-3a4 5 0 0 0-8 0M-26 20V-6M26 20V-6M-28-6h4M24-6h4"/>',
    boat: '<path d="M-28 8c8 12 48 12 56 0M-20 8c0-14 10-19 20-19s20 5 20 19M-10 8V-7M0 8v-19M10 8V-7M-28 21c6-4 10 4 16 0s10 4 16 0 10 4 16 0 5 2 8 0M18-12c0-8 3-13 6-15M24-27c-6-3-10 0-11 4M24-27c5-2 9 1 10 5M24-27c1-5-2-8-6-9"/>',
    hills: '<path d="M-32 20L-12-12 0 6 10-20 32 20ZM-19 0l5-4 5 6M4-6l6-5 5 7 5 1M-32 20h64M20-24a4 4 0 1 0 8 0 4 4 0 0 0-8 0"/>',
    fort: '<path d="M-28 20V-4h6v-5h6v5h6V-16h20v12h6v-5h6v5h6v24ZM-6 20V9a6 7 0 0 1 12 0v11M-10-16c0-8 5-10 10-14 5 4 10 6 10 14M-20 6v4M20 6v4M-3-10h6"/>',
    temple: '<path d="M-24 20h48M-20 20V8h40V20M-17 8l3-8h28l3 8M-13 0l3-8h20l3 8M-9-8l3-8H6l3 8M-6-16c0-5 3-6 6-9 3 3 6 4 6 9M-5 20v-7h10v7M-14 8v12M14 8v12"/>',
    palm: '<path d="M2 20C0 6 2-4 8-14M8-14c-8-6-16-4-20 2M8-14c-3-8-11-11-17-9M8-14c4-7 11-8 17-4M8-14c8-1 13 4 13 11M8-14c-6 2-10 7-10 14M-28 20c6-4 10 4 16 0s10 4 16 0 10 4 16 0 5 2 8 0"/>',
    paw: '<path d="M0 0c8 0 15 8 15 14 0 7-8 6-15 6s-15 1-15-6C-15 8-8 0 0 0ZM-19-8a4.500 6 0 1 0 9 0 4.500 6 0 1 0-9 0M-9-18a4.500 6.500 0 1 0 9 0 4.500 6.500 0 1 0-9 0M2-18a4.500 6.500 0 1 0 9 0 4.500 6.500 0 1 0-9 0M11-8a4.500 6 0 1 0 9 0 4.500 6 0 1 0-9 0"/>',
    lotus: '<path d="M0 12C-8 4-8-10 0-20 8-10 8 4 0 12ZM0 12C-13 12-20 2-20-10-11-8-3 0 0 12ZM0 12C13 12 20 2 20-10 11-8 3 0 0 12ZM0 12c-10 6-22 4-29-4 6-2 13-2 18 0M0 12c10 6 22 4 29-4-6-2-13-2-18 0M-14 21h28"/>'
  };
  var RULE = [[/golden triangle|agra|taj/, "taj"], [/safari|tiger|kanha|bandhavgarh|ranthambore|kaziranga|wildlife|corbett|pench/, "paw"], [/kerala|backwater|alleppey|kochi|sundarban|varanasi|ganges|kumarakom/, "boat"], [/ladakh|leh|sikkim|darjeeling|himalay|kashmir|srinagar|manali|shimla|spiti|nepal|bhutan|rishikesh|dharamshala/, "hills"], [/goa|andaman|beach|bali|lanka/, "palm"], [/rajasthan|jaipur|jodhpur|udaipur|jaisalmer|gujarat|bhuj|gwalior/, "fort"], [/temple|madurai|tamil|hampi|konark|puri|khajuraho|thanjavur|odisha|karnataka/, "temple"]];
  function motif(t) { var s = (t.title + " " + t.route.join(" ")).toLowerCase(), i; for (i = 0; i < RULE.length; i++) { if (RULE[i][0].test(s)) { return RULE[i][1]; } } return "lotus"; }
  function short(t) { var s = t.title.split(/\s+(?:&|and|with|[-–])\s+|[:,(]/)[0].trim(); if (!s || s.length > 16) { s = (t.route[0] && t.route[0].length <= 16) ? t.route[0] : "India"; } return s; }
  var INK = ["#0b6571", "#1d5c8f", "#2b7148", "#6a3d9a", "#8a4b12"], TILT = [-11, 7, -6, 10, -8], uid = 0;
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; } return h; }
  function stamp(t, size, style) {
    var h = hash(t.id), c = INK[h % 5], round = (h >> 3) % 3 !== 1, id = "st" + ++uid, top = esc(short(t).toUpperCase()), bot = esc(fmt(t.end, { month: "long", year: "numeric" }).toUpperCase());
    var fs = Math.min(19, 250 / Math.max(10, short(t).length)), f = round ? '<circle r="92"/><circle r="86" stroke-width="1.4"/><circle r="58" stroke-width="1.6"/>' : '<rect x="-104" y="-66" width="208" height="132" rx="16"/><rect x="-97" y="-59" width="194" height="118" rx="11" stroke-width="1.4"/>';
    var tx = round ? '<path id="' + id + 'a" d="M-67 0A67 67 0 0 1 67 0" fill="none"/><path id="' + id + 'b" d="M-78 0A78 78 0 0 0 78 0" fill="none"/><text font-size="' + fs + '" letter-spacing="2.2" text-anchor="middle"><textPath href="#' + id + 'a" startOffset="50%">' + top + '</textPath></text><text font-size="15" letter-spacing="2" text-anchor="middle"><textPath href="#' + id + 'b" startOffset="50%">' + bot + "</textPath></text>"
      : '<text y="-34" font-size="' + Math.min(20, 220 / Math.max(10, short(t).length)) + '" letter-spacing="2.4" text-anchor="middle">' + top + '</text><text y="50" font-size="14.5" letter-spacing="2" text-anchor="middle">' + bot + "</text>";
    return '<svg class="st" translate="no" viewBox="-112 -112 224 224" width="' + size + '" style="' + (style || "") + ";transform:rotate(" + TILT[h % 5] + 'deg)" role="img" aria-label="Stamp: ' + esc(short(t)) + ", " + esc(fmt(t.end, { month: "long", year: "numeric" })) + '"><defs><filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="4" seed="' + h % 90 + '" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.4 -2 0 4.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="i"/><feDisplacementMap in="i" in2="n" scale="2.4"/></filter></defs><g filter="url(#' + id + 'f)" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + f + '<g fill="' + c + '" stroke="none">' + tx + '</g><g stroke-width="2.6" transform="translate(0 ' + (round ? 2 : 6) + ") scale(" + (round ? 1.25 : 1) + ')">' + MOT[motif(t)] + "</g></g></svg>";
  }
  function centred(w) { return "left:50%;top:50%;margin:-" + w / 2 + "px 0 0 -" + w / 2 + "px"; }
  function ghost(w) { return '<svg class="st" viewBox="-112 -112 224 224" width="' + w + '" style="' + centred(w) + '" aria-hidden="true"><circle r="92" fill="none" stroke="var(--guil)" stroke-width="2.4" stroke-dasharray="3 9" stroke-linecap="round"/><g text-anchor="middle" font-size="17" fill="var(--paper-ink)"><text y="-2">Stamp</text><text y="21">goes here</text></g></svg>'; }

  /* India's outline for the small maps */
  function outline() {
    if (OUT) { return Promise.resolve(OUT); }
    return fetch("data/india-outline.json").then(function (r) { return r.json(); }).then(function (o) {
      OUT = o.slice().sort(function (a, b) { return b.length - a.length; })[0].filter(function (p, i) { return i % 3 === 0; }).map(function (p, i) { return (i ? "L" : "M") + ((p[0] - 67) * 8).toFixed(1) + " " + ((37.6 - p[1]) * 8.6).toFixed(1); }).join("") + "Z"; return OUT;
    }).catch(function () { return ""; });
  }
  function onMap(route) { return route.map(function (p) { var g = W.lyPlace(p); return g ? { n: p, g: g } : null; }).filter(Boolean); }
  function mini(route) {
    var P = onMap(route).map(function (p) { return [((p.g[1] - 67) * 8).toFixed(1), ((37.6 - p.g[0]) * 8.6).toFixed(1)]; }); if (!OUT || !P.length) { return ""; }
    return '<svg class="mini" viewBox="0 0 250 270" aria-hidden="true"><path d="' + OUT + '"/>' + (P.length > 1 ? '<path d="M' + P.map(function (p) { return p.join(" "); }).join("L") + '" stroke="var(--acc,#d98600)" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>' : '<circle cx="' + P[0][0] + '" cy="' + P[0][1] + '" r="6" fill="var(--acc,#d98600)" stroke="none"/>') + "</svg>";
  }

  /* ---------- the travel passport: one opening per journey ---------- */
  function passport(box, D, o) {
    var T = D.trips.slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; }), G = trips(D), at = Math.max(0, T.indexOf(o.trip || G.past[0] || G.main)), small = innerWidth < 901, done = G.past;
    var pl = uniq([].concat.apply([], done.map(places)).map(function (p) { return p.toLowerCase(); })).length, dd = done.reduce(function (s, t) { return s + t.nights + 1; }, 0);
    var sub = done.length ? n(done.length, "journey") + ", " + n(pl, "place") + " and " + n(dd, "day") + " with Lyamii so far." : G.live.length ? "This trip’s stamp arrives when you’re home." : G.up.length ? "Your first page is ready. The stamp arrives when you’re home." : "Every journey with us gets a page and a stamp of its own.";
    function draw(move) {
      var w = small ? 236 : 300, t = T[at], L, R;
      if (t) {
        var pp = places(t);
        L = '<article class="pg">' + guil(at * 2 + 2) + '<h3 translate="no">' + esc(t.title) + "</h3><dl><dt>Dates</dt><dd>" + range(t) + "</dd><dt>Length</dt><dd>" + n(t.nights + 1, "day") + "</dd>" + (pp.length ? '<dt>Places</dt><dd translate="no">' + esc(pp.slice(0, 7).join(", ") + (pp.length > 7 ? " and more" : "")) + "</dd>" : "") + "</dl>" + mini(t.route) + '<span class="no" style="left:36px">' + (at * 2 + 2) + "</span></article>";
        R = '<article class="pg">' + guil(at * 2 + 3) + (t.status === "past" ? stamp(t, w, centred(w)) : ghost(w)) + '<span class="no" style="right:36px">' + (at * 2 + 3) + "</span></article>";
      } else {
        L = '<article class="pg">' + guil(2) + "<h3>Your first journey goes here</h3><dl><dt>Traveller</dt><dd>" + own(first(D.user)) + "</dd>" + (D.user.since ? "<dt>Joined</dt><dd>" + fmt(D.user.since, { month: "long", year: "numeric" }) + "</dd>" : "") + '</dl><span class="no" style="left:36px">2</span></article>';
        R = '<article class="pg">' + guil(3) + ghost(w) + '<span class="no" style="right:36px">3</span></article>';
      }
      var nav = T.length > 1 ? '<div><button type="button" class="btn soft" data-pp="-1"' + (at ? "" : " disabled") + '>Back</button><button type="button" class="btn soft" data-pp="1"' + (at < T.length - 1 ? "" : " disabled") + '>Next</button><span class="pp-c">Journey ' + (at + 1) + " of " + T.length + "</span></div>" : "<div></div>";
      var act = t ? "<div>" + (o.link ? '<a class="btn soft" href="my-tour?trip=' + encodeURIComponent(t.id) + '">Open this trip</a>' : "") + (t.status === "past" ? '<button type="button" class="btn green" data-share>Make a picture to share</button>' : "") + "</div>" : "";
      box.innerHTML = '<header><div><h2>' + (o.title || "Your travel passport") + "</h2><p>" + sub + '</p></div></header><div class="pp">' + L + R + "</div>" + (t ? '<div class="pp-n">' + nav + act + "</div>" : "");
      box.querySelectorAll("[data-pp]").forEach(function (b) { b.onclick = function () { var s = +b.dataset.pp; at += s; draw(true); var again = box.querySelector('[data-pp="' + s + '"]:not([disabled])') || box.querySelector("[data-pp]:not([disabled])"); if (again) { again.focus({ preventScroll: true }); } }; });
      var sh = box.querySelector("[data-share]"); if (sh) { sh.onclick = function () { share(t, sh, D.user); }; }
      if (move && !W.matchMedia("(prefers-reduced-motion:reduce)").matches && box.animate) { box.querySelector(".pp").animate([{ opacity: .35 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); }
    }
    outline().then(function () { draw(); }); draw();
  }

  /* ---------- 3D engines, fetched only when needed ---------- */
  function script(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function relief() { return REL || (REL = (W.LyamiiRelief ? Promise.resolve() : script("js/india-relief.js?v=1")).then(function () { return W.LyamiiRelief; })); }

  /* true on computers that would have to draw 3D without a graphics chip: far too slow, so they get the flat map (?3d forces 3D) */
  var SOFT = null;
  function soft() {
    if (SOFT !== null) { return SOFT; } SOFT = true; if (/[?&]3d\b/.test(location.search)) { return (SOFT = false); }
    try { var c = document.createElement("canvas"); c.width = c.height = 1; var g = c.getContext("webgl2"), x = g && g.getExtension("WEBGL_debug_renderer_info"), n = g ? String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : "none"; SOFT = !g || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(n); if (g && g.getExtension("WEBGL_lose_context")) { g.getExtension("WEBGL_lose_context").loseContext(); } } catch (e) {}
    return SOFT;
  }

  /* Slide and zoom the map until these places sit inside the free part of the picture.
     box is left, right, bottom, top in screen units from -1 to 1. */
  function fit(map, pts, box, o) {
    var V = map.view, la = pts.map(function (p) { return p[0]; }), lo = pts.map(function (p) { return p[1]; }), mx = Math.max, mn = Math.min, d, b;
    V.lat = (mx.apply(0, la) + mn.apply(0, la)) / 2; V.lon = (mx.apply(0, lo) + mn.apply(0, lo)) / 2; V.pitch = o.pitch; V.yaw = o.yaw || 0; V.sx = V.sy = 0;
    function bounds() { map.camera(); var s = map.box(), q = pts.map(function (p) { var z = map.point(p[0], p[1], .003); return [z[0] / s[0] * 2 - 1, 1 - z[1] / s[1] * 2]; }), x = q.map(function (z) { return z[0]; }), y = q.map(function (z) { return z[1]; }); return [mn.apply(0, x), mx.apply(0, x), mn.apply(0, y), mx.apply(0, y)]; }
    for (d = o.near; d < o.far; d += .03) { V.dist = d; b = bounds(); if (b[1] - b[0] <= box[1] - box[0] && b[3] - b[2] <= box[3] - box[2]) { break; } }
    V.sx = (box[0] + box[1]) / 2 - (b[0] + b[1]) / 2; V.sy = (box[2] + box[3]) / 2 - (b[2] + b[3]) / 2; map.camera();
  }
  /* the route as arcs that rise from the ground; upto is how many legs are drawn, and may be a fraction */
  function leg(map, a, b, up, part) { var s = "", N = 28, d = Math.hypot(a[0] - b[0], a[1] - b[1]), i; for (i = 0; i <= N * part; i++) { var k = i / N, q = map.point(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, .003 + (up ? Math.sin(k * Math.PI) * Math.min(.06, .012 + d * .0068) : 0)); s += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); } return s; }

  /* ---------- a picture to share: the route and the month, never a name, booking or exact date ---------- */
  var DUSK = { deep: [.13, .12, .30], shal: [.33, .22, .38], near: [.36, .24, .38], sd: [.018, -.012], sk: .5, wa: [.13, .09, .12], wb: [.42, .30, .30], rim: [.95, .75, .6] };
  function img(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function wrap(x, text, w) { var L = [], l = ""; text.split(/\s+/).forEach(function (s) { if (l && x.measureText(l + " " + s).width > w) { L.push(l); l = s; } else { l = l ? l + " " + s : s; } }); L.push(l); return L; }
  function picture(t) {
    var c = document.createElement("canvas"), x = c.getContext("2d"), P = onMap(uniq(t.route)).filter(inIndia), R = onMap(t.route).filter(inIndia), g; c.width = 1080; c.height = 1350;
    g = x.createLinearGradient(0, 0, 0, 1350); g.addColorStop(0, "#191b45"); g.addColorStop(.58, "#4d3363"); g.addColorStop(1, "#9c4f52"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    var map = P.length ? relief().then(function (E) {
      var cv = document.createElement("canvas"), h = document.createElement("div"); h.style.cssText = "position:fixed;left:-3000px;top:0;width:1080px;height:1350px;visibility:hidden"; cv.style.cssText = "width:1080px;height:1350px;display:block"; h.appendChild(cv); document.body.appendChild(h);
      var m = soft() ? null : E.make(cv, { base: "", small: false }); if (!m) { m = E.flat(cv, { base: "" }); }
      m.size(); fit(m, P.length > 1 ? P.map(function (p) { return p.g; }) : [[P[0].g[0] - 5, P[0].g[1] - 5], [P[0].g[0] + 5, P[0].g[1] + 5]], [-.62, .62, -.5, .22], { pitch: 50, near: 1.0, far: 2.2 });
      m.sun(Date.UTC(2026, 11, 26, 11, 35), DUSK);
      return m.load().then(function () {
        m.now(); var f = document.createElement("canvas"); f.width = 1080; f.height = 1350; var y = f.getContext("2d"); y.drawImage(cv, 0, 0, 1080, 1350); y.globalCompositeOperation = "destination-in"; g = y.createLinearGradient(0, 0, 0, 1350); g.addColorStop(.76, "#000"); g.addColorStop(.9, "rgba(0,0,0,0)"); y.fillStyle = g; y.fillRect(0, 0, 1080, 1350); x.drawImage(f, 0, 0);
        x.lineCap = "round"; for (var i = 1; i < R.length; i++) { var p = new Path2D(leg(m, R[i - 1].g, R[i].g, 1, 1)); x.strokeStyle = "rgba(20,14,0,.5)"; x.lineWidth = 14; x.stroke(p); x.strokeStyle = "#ffb22e"; x.lineWidth = 8; x.stroke(p); }
        P.forEach(function (q) { var z = m.point(q.g[0], q.g[1], .003); x.beginPath(); x.arc(z[0], z[1], 13, 0, 7); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = "#d98600"; x.lineWidth = 8; x.stroke(); });
      }).then(function () { h.remove(); }, function (e) { h.remove(); throw e; });
    }).catch(function () {}) : Promise.resolve();
    return Promise.all([map, img("images/logo.png").catch(function () { return null; }), document.fonts ? document.fonts.load('800 100px "Plus Jakarta Sans"').catch(function () {}) : 0]).then(function (r) {
      var F = '"Plus Jakarta Sans",system-ui,sans-serif', s = 104, L; x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
      do { x.font = "800 " + s + "px " + F; if ("letterSpacing" in x) { x.letterSpacing = (-s * .04).toFixed(1) + "px"; } L = wrap(x, t.title, 900); s -= 8; } while (L.length > 3 && s > 56); s += 8;
      L.slice(0, 4).forEach(function (l, i) { x.fillText(l, 72, 72 + s * .86 + i * s * .99); });
      if ("letterSpacing" in x) { x.letterSpacing = "-1px"; } x.font = "800 44px " + F; x.fillText(fmt(t.start, { month: "long", year: "numeric" }), 72, 1222); x.font = "600 32px " + F; if ("letterSpacing" in x) { x.letterSpacing = "0px"; }
      var pn = places(t).length; x.fillText((pn ? n(pn, "place") + ", " : "") + n(t.nights + 1, "day") + (inIndiaTrip(t) ? " in India" : " with Lyamii"), 72, 1268);
      if (r[1]) { x.drawImage(r[1], 1008 - 74 * r[1].width / r[1].height, 1200, 74 * r[1].width / r[1].height, 74); }
      return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
    });
  }
  function inIndia(p) { return p.g[0] > 5.5 && p.g[0] < 37.5 && p.g[1] > 67 && p.g[1] < 98.4; }
  function inIndiaTrip(t) { var x = tour(t.tour); if (x) { return x.c === "India"; } return onMap(t.route).length > 0; }
    /* a trip name can hold the guest's own name; the picture then uses the tour's public name */
  function publicName(t, u) { var x = tour(t.tour), w = String(u.name || "").toLowerCase().split(/[^\p{L}]+/u).filter(function (y) { return y.length > 2; }), s = t.title.toLowerCase(); return w.some(function (y) { return s.indexOf(y) > -1; }) || /@|\d{4,}/.test(s) ? (x ? x.t : "My India journey") : t.title; }
  function share(t, from, u) {
    t = Object.assign({}, t, { title: publicName(t, u) });
    var d = dialog('<h2>A picture to share</h2><p class="dl-p">It shows your route and the month. No name, no booking number and no exact dates.</p><div class="dl-pic" role="status">Drawing your picture…</div><div class="dl-b"></div>', from);
    picture(t).then(function (b) {
      var u = URL.createObjectURL(b), nm = "my-india-journey.png", f = null, box = d.querySelector(".dl-pic"), bt = d.querySelector(".dl-b"); try { f = new File([b], nm, { type: "image/png" }); } catch (e) {}
      box.innerHTML = '<img src="' + u + '" alt="Your route on a map of India, with the trip’s name and month" width="1080" height="1350">';
      var can = f && navigator.canShare && navigator.canShare({ files: [f] });
      bt.innerHTML = (can ? '<button type="button" class="btn green" data-s>Share</button>' : "") + '<a class="btn ' + (can ? "soft" : "green") + '" download="' + nm + '" href="' + u + '">Save picture</a>';
      if (can) { bt.querySelector("[data-s]").onclick = function () { navigator.share({ files: [f] }).catch(function () {}); }; }
      d.addEventListener("close", function () { URL.revokeObjectURL(u); });
    }).catch(function () { d.querySelector(".dl-pic").textContent = "The picture didn’t draw this time. Please close this and try again."; });
  }

  /* trip ideas, those that match what the guest loves first, without places already travelled */
  var IDEA = [["golden-triangle", ["Heritage", "Food", "Photography"]], ["kerala", ["Beaches", "Wellness", "Food", "Mountains"]], ["ladakh", ["Mountains", "Photography", "Spiritual"]], ["varanasi", ["Spiritual", "Heritage", "Photography"]], ["royal-rajasthan", ["Heritage", "Festivals", "Crafts", "Photography"]], ["rishikesh-yoga-retreat", ["Wellness", "Spiritual", "Mountains"]], ["central-india-wildlife", ["Wildlife", "Heritage", "Photography"]], ["goa", ["Beaches", "Food", "Festivals"]], ["odisha-temples-crafts", ["Crafts", "Heritage", "Spiritual"]], ["gujarat-kutch-gir", ["Crafts", "Wildlife", "Festivals"]]];
  function liked(D, id) { var x = IDEA.filter(function (i) { return i[0] === id; })[0]; return x ? x[1].filter(function (y) { return D.profile.interests.indexOf(y) > -1; }) : []; }
  function ideas(D, k) { var been = D.trips.map(function (t) { return t.tour.replace(/\.html$/, ""); }); return IDEA.filter(function (x) { return been.indexOf(x[0]) < 0; }).map(function (x, i) { return [x[0], liked(D, x[0]).length * 100 - i]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, k).map(function (x) { return x[0]; }); }

  /* ---------- trip pass: one trip kept on this device, only if the guest says yes ---------- */
  var A = W.LyAccount;
  function packed(t, D) { return { id: t.id, uid: D.uid, name: first(D.user), title: t.title, start: t.start, end: t.end, nights: t.nights, travellers: t.travellers, note: t.note, guide: t.guide, days: t.days, route: t.route, saved: Date.now() }; }
  /* keeps a saved pass up to date, and removes it when the trip is gone, long over, or somebody else's */
  function syncPass(D) { var p = A.get(A.keys.pass, null); if (!p) { return; } var t = D.trips.filter(function (x) { return x.id === p.id; })[0]; if (!t || p.uid !== D.uid || date(t.end, 30) < new Date()) { A.set(A.keys.pass, null); return; } A.set(A.keys.pass, packed(t, D)); }
  function askPass(t, D, from, ok) {
    var d = dialog('<h2>Save your trip pass on this device?</h2><p class="dl-p">It keeps your daily plan, your guide’s name and number, and emergency contacts here, so they open with no signal.</p><p class="dl-p">Anyone who can unlock this device could read it. It’s wiped when you sign out, and 30 days after your trip. Don’t save it on a shared computer.</p><div class="dl-b"><button type="button" class="btn green">Save on this device</button><button type="button" class="btn soft">Not now</button></div>', from), b = d.querySelectorAll(".dl-b button");
    b[1].onclick = function () { d.close(); };
    b[0].onclick = function () {
      b[0].disabled = true; A.set(A.keys.pass, packed(t, D)); if (!A.get(A.keys.pass, null)) { b[0].disabled = false; toast("This browser doesn’t let us save. Private windows often block it.", true); return; }
      var kept = "caches" in W && "serviceWorker" in navigator ? navigator.serviceWorker.ready.then(function () { return caches.open("lyamii-pass"); }).then(function (c) { return c.add(new Request("/trip-pass", { cache: "reload" })); }).then(function () { return true; }) : Promise.resolve(false);
      Promise.race([kept, new Promise(function (r) { setTimeout(function () { r(false); }, 8000); })]).catch(function () { return false; }).then(function (y) { d.close(); if (ok) { ok(); } toast(y ? "Saved. It’s at lyamii.in/trip-pass, even without internet." : "Saved, but this browser may still need internet to open it.", !y); });
    };
  }

  /* ---------- small things ---------- */
  function dialog(html, from) {
    var d = document.createElement("dialog"); d.className = "dl"; d.innerHTML = '<button type="button" class="dl-x" aria-label="Close">✕</button>' + html; document.body.appendChild(d);
    var h = d.querySelector("h2"); if (h) { h.id = "dl" + ++uid; d.setAttribute("aria-labelledby", h.id); }
    d.querySelector(".dl-x").onclick = function () { d.close(); };
    d.addEventListener("pointerdown", function (e) { d._o = e.target === d; }); d.addEventListener("click", function (e) { if (e.target === d && d._o) { d.close(); } });
    d.addEventListener("close", function () { setTimeout(function () { d.remove(); }, 0); if (from && from.isConnected) { from.focus({ preventScroll: true }); } });
    d.showModal(); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } return d;
  }
  var tt = 0; function toast(m, bad) { var t = document.getElementById("pfToast"); if (!t) { return; } t.textContent = m; t.className = "px-toast show" + (bad ? " err" : ""); clearTimeout(tt); tt = setTimeout(function () { t.className = "px-toast"; }, bad ? 6000 : 3200); }
  /* shows what went wrong, and sends a guest whose session has ended back to sign in */
  function oops(j, where) { if (j && (j.status === 401 || j.error === "signed_out")) { toast("You’ve been signed out. Taking you to sign in…", true); setTimeout(function () { location.href = "login?next=" + encodeURIComponent(where || "profile"); }, 1400); return; } toast((j && j.error) || "We couldn’t reach the server. Check your internet and try again.", true); }

  W.LyKit = { soft: soft, guil: guil, inIndiaTrip: inIndiaTrip, ideas: ideas, liked: liked, askPass: askPass, syncPass: syncPass, esc: esc, own: own, date: date, fmt: fmt, range: range, n: n, and: and, uniq: uniq, places: places, first: first, trips: trips, tour: tour, icon: icon, stamp: stamp, passport: passport, outline: outline, onMap: onMap, inIndia: inIndia, relief: relief, script: script, fit: fit, leg: leg, share: share, picture: picture, dialog: dialog, toast: toast, oops: oops, WA: "917319234506" };
})();
