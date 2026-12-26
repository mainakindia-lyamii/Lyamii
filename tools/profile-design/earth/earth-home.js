/* My profile, design prototype: Earth asks where home is, flies there, and the page takes the flag's colours. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search), small = innerWidth < 901, ST = "booked", R = Math.PI / 180, BASE = window.EARTH_BASE || "earth/", NAME = "Anna";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches || Q.has("still"), $ = function (s, r) { return (r || document).querySelector(s); };
  var GEO = { Delhi: [28.61, 77.21], Agra: [27.18, 78.01], Jaipur: [26.91, 75.79], Varanasi: [25.32, 82.97], Kochi: [9.93, 76.27], Munnar: [10.09, 77.06], Thekkady: [9.6, 77.16], Alleppey: [9.5, 76.34], Leh: [34.15, 77.58], Nubra: [34.6, 77.55], Pangong: [33.75, 78.66] };
  var R1 = ["Delhi", "Agra", "Jaipur", "Varanasi"], KER = ["Kochi", "Munnar", "Thekkady", "Alleppey"];
  function guil(seed) {
    var o = "", k, t, a = 3 + seed % 4, b = 7 + seed * 2 % 5;
    for (k = 0; k < 7; k++) { var p = ""; for (t = 0; t <= 360; t += 2) { var r = t * Math.PI / 180, q = 92 + k * 9 + 34 * Math.sin(a * 2 * r + k * .22) + 12 * Math.cos(b * 2 * r - k * .3); p += (t ? "L" : "M") + (300 + q * 1.25 * Math.cos(r)).toFixed(1) + " " + (220 + q * Math.sin(r)).toFixed(1); } o += '<path d="' + p + 'Z"/>'; }
    for (k = 0; k < 26; k++) { var w = ""; for (t = -10; t <= 610; t += 10) { w += (t > -10 ? "L" : "M") + t + " " + (k * 18 + 7 * Math.sin(t / 34 + k * .5 + seed) + 4 * Math.sin(t / 13 + k)).toFixed(1); } o += '<path d="' + w + '" opacity=".42"/>'; }
    return '<svg class="gl" viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" stroke-width=".8">' + o + "</svg>";
  }
  var MOT = {
    taj: '<path d="M-26 20h52M-20 20V4h40v16M-6 20V11a6 7 0 0 1 12 0v9M-11 4c-3-9 3-14 11-22 8 8 14 13 11 22M0-18v-6M-16 4v-3a4 5 0 0 1 8 0M16 4v-3a4 5 0 0 0-8 0M-26 20V-6M26 20V-6M-28-6h4M24-6h4"/>',
    boat: '<path d="M-28 8c8 12 48 12 56 0M-20 8c0-14 10-19 20-19s20 5 20 19M-10 8V-7M0 8v-19M10 8V-7M-28 21c6-4 10 4 16 0s10 4 16 0 10 4 16 0 5 2 8 0M18-12c0-8 3-13 6-15M24-27c-6-3-10 0-11 4M24-27c5-2 9 1 10 5M24-27c1-5-2-8-6-9"/>'
  };
  function stamp(c, shape, top, bot, m, rot, sz, pos) {
    var s = shape === "round" ? '<circle r="92"/><circle r="86" stroke-width="1.4"/><circle r="58" stroke-width="1.6"/>' : '<rect x="-104" y="-66" width="208" height="132" rx="16"/><rect x="-97" y="-59" width="194" height="118" rx="11" stroke-width="1.4"/>';
    var id = "s" + Math.random().toString(36).slice(2, 7);
    var tx = shape === "round" ? '<path id="' + id + 'a" d="M-67 0A67 67 0 0 1 67 0" stroke="none"/><path id="' + id + 'b" d="M-78 0A78 78 0 0 0 78 0" stroke="none"/><text font-size="19" letter-spacing="2.4" text-anchor="middle"><textPath href="#' + id + 'a" startOffset="50%">' + top + '</textPath></text><text font-size="15" letter-spacing="2" text-anchor="middle"><textPath href="#' + id + 'b" startOffset="50%">' + bot + '</textPath></text>' : '<text y="-34" font-size="20" letter-spacing="3" text-anchor="middle">' + top + '</text><text y="50" font-size="14.5" letter-spacing="2" text-anchor="middle">' + bot + "</text>";
    return '<svg class="st" viewBox="-112 -112 224 224" width="' + sz + '" style="' + pos + ";transform:rotate(" + rot + 'deg)" role="img" aria-label="Stamp: ' + top + ", " + bot + '"><defs><filter id="' + id + 'f" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="4" seed="' + sz + '" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -3.4 -2 0 4.35" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="i"/><feDisplacementMap in="i" in2="n" scale="2.4"/></filter></defs><g filter="url(#' + id + 'f)" fill="none" stroke="' + c + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + s + '<g fill="' + c + '" stroke="none">' + tx.replace(/stroke="none"/g, 'fill="none" stroke="none"') + '</g><g stroke-width="2.6" transform="translate(0 ' + (shape === "round" ? 2 : 6) + ') scale(' + (shape === "round" ? 1.25 : 1) + ')">' + MOT[m] + "</g></g></svg>";
  }
  function mini(route) {
    var P = route.map(function (n) { var g = GEO[n]; return [(g[1] - 67) * 8, (37.6 - g[0]) * 8.6]; });
    return '<svg class="mini" viewBox="0 0 250 270" aria-hidden="true"><path d="' + window.OUT + '"/><path d="M' + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L") + '" stroke="#d98600" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function page(t, d, p, l, n, r) { return '<article class="pg">' + guil(n) + "<h3>" + t + "</h3><dl><dt>Dates</dt><dd>" + d + "</dd><dt>Length</dt><dd>" + l + "</dd><dt>Places</dt><dd>" + p + "</dd></dl>" + mini(r) + '<span class="no" style="left:36px">' + n + "</span></article>"; }
  function shelf(t, s, ids, rd) { return '<section class="js wrap" id="comics"><header><div><h2>' + t + "</h2><p>" + s + '</p></div><a class="ja" href="comics">All 24 comics</a></header><div class="sf">' + ids.map(function (c, i) { return '<a href="comics"' + (i < rd ? ' class="rd"' : "") + '><img src="images/comic-' + c + '.jpg" alt="' + c.replace(/-/g, " ") + (i < rd ? ", finished" : "") + '"></a>'; }).join("") + '</div><p class="sf-t">' + (rd ? rd + " of 24 read. A ribbon marks the ones you’ve finished." : "All free. A ribbon will mark the ones you’ve finished.") + "</p></section>"; }
  function savedT(h, s) { return '<section class="js wrap" id="saved"><header><div><h2>' + h + "</h2><p>" + s + '</p></div><a class="ja" href="tours">Browse all tours</a></header><div class="sv">' + [["kerala", "Kerala Country Tour", "8 days, Kochi to Alleppey"], ["ladakh", "Ladakh", "8 days, Leh and Pangong Lake"], ["hampi-goa", "Hampi and Goa", "Ruined capital, then the coast"]].map(function (x) { return '<a href="' + x[0] + '"><figure><img src="images/tours/' + x[0] + '.jpg" alt=""></figure><h3>' + x[1] + "</h3><p>" + x[2] + "</p></a>"; }).join("") + "</div></section>"; }
  /* "Hello" in the language most people speak in each country; the browser itself knows which language that is */
  var HI = { de: "Hallo", nl: "Hallo", fr: "Bonjour", es: "Hola", pt: "Olá", it: "Ciao", ja: "Konnichiwa", ko: "Annyeong", zh: "Nǐ hǎo", yue: "Néih hóu", hi: "Namaste", ne: "Namaste", ar: "Marhaba", arz: "Marhaba", he: "Shalom", tr: "Merhaba", ru: "Privet", uk: "Pryvit", be: "Pryvitannie", pl: "Cześć", cs: "Ahoj", sk: "Ahoj", hu: "Szia", ro: "Bună", bg: "Zdravey", el: "Yassou", sv: "Hej", da: "Hej", nb: "Hei", no: "Hei", fi: "Hei", is: "Halló", et: "Tere", lv: "Sveiki", lt: "Labas", hr: "Bok", sr: "Zdravo", bs: "Zdravo", sl: "Živjo", mk: "Zdravo", sq: "Përshëndetje", th: "Sawasdee", vi: "Xin chào", id: "Halo", ms: "Hai", fil: "Kumusta", si: "Ayubowan", bn: "Nomoshkar", ur: "Salaam", fa: "Salaam", sw: "Jambo", ka: "Gamarjoba", hy: "Barev", az: "Salam", kk: "Sälem", uz: "Salom", mn: "Sain uu", km: "Suostei", lo: "Sabaidee", my: "Mingalaba", am: "Selam", mt: "Bonġu", lb: "Moien", dz: "Kuzuzangpo", ca: "Hola", ht: "Bonjou", mi: "Kia ora", sm: "Talofa", to: "Mālō e lelei", fj: "Bula", fo: "Hey", gl: "Hola" }, HC = { NZ: "Kia ora", IE: "Dia dhuit", FJ: "Bula", CH: "Grüezi", AT: "Servus", KE: "Jambo", TZ: "Jambo", BD: "Nomoshkar" };
  function lang(c) { try { return new Intl.Locale("und-" + c).maximize().language; } catch (e) { return "en"; } }
  function hello(c) { return HC[c] || HI[lang(c)] || "Hello"; }
  var ALSO = { US: "USA America States", GB: "UK England Scotland Wales Britain", NL: "Holland", AE: "UAE Dubai Emirates", CZ: "Czech Republic", KR: "Korea", CI: "Ivory Coast", TR: "Turkey", MM: "Burma", CD: "DRC Congo", SZ: "Swaziland", VA: "Vatican" };
  function clean(s) { return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function km(a, b) { return Math.acos(Math.max(-1, Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R)))) * 6371; }
  var DEL = [28.61, 77.21], T0 = Q.has("h") ? Date.UTC(2026, 11, 26, 0, Q.get("h") * 60) : 0, real = Date.now; function when() { return T0 || real(); }
  function clock(tz, o) { try { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }, o)).format(when()); } catch (e) { return ""; } }
  function offset(tz) { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(when()).forEach(function (x) { p[x.type] = +x.value; }); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - when()) / 6e4); }
  function hm(m) { m = (Math.round(m) % 1440 + 1440) % 1440; var h = m / 60 | 0, n = m % 60; return (h % 12 || 12) + (n ? ":" + String(n).padStart(2, "0") : "") + (h < 12 ? " am" : " pm"); }

  $("#jroot").innerHTML = '<header class="eh" data-at="ask"><div class="eh-st"><canvas aria-hidden="true"></canvas><svg aria-hidden="true"></svg><span class="pn" id="pA"></span><span class="pn" id="pB">Delhi</span></div><div class="wrap"><div class="eh-c">' +
    '<div class="eh-a"><h1>Where in the world is home?</h1><p class="eh-s">Choose your country and this page takes on the colours of its flag.</p><div class="cx"><label for="cxi">Your home country</label><input id="cxi" type="text" role="combobox" aria-expanded="false" aria-controls="cxl" aria-autocomplete="list" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Type your country"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><ul id="cxl" role="listbox" aria-label="Countries" hidden></ul></div><p class="eh-or"><span>Or turn the Earth and tap it.</span><button class="lk" id="no">Not now</button></p></div>' +
    '<div class="eh-h" inert><h1></h1><p class="eh-s"></p><dl class="ck"></dl><a class="tk" href="design?s=booked"><span><small>Your upcoming tour</small><b>Golden Triangle &amp; Varanasi</b><small>4 to 12 March 2027</small><u>Open my tour</u></span><em><b>68</b>days to go</em></a><p class="eh-l"><button class="lk" id="way">See my way to India</button><button class="lk" id="chg">Change country</button></p></div>' +
    '</div></div><p class="sr" role="status" aria-live="polite" style="position:absolute;left:-999px"></p></header><div class="rb" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<nav class="jt" aria-label="My profile"><div class="wrap">' + [["day", "Today"], ["passport", "Passport"], ["saved", "Saved"], ["comics", "Comics"], ["account", "Account"]].map(function (t, i) { return '<a href="#' + t[0] + '"' + (i ? "" : ' class="on" aria-current="true"') + ">" + t[1] + "</a>"; }).join("") + '<button class="hm" hidden></button><button>Sign out</button></div></nav><main class="jp" id="mn"></main>';
  var eh = $(".eh"), cv = $("canvas", eh), svg = $("svg", eh), ask = $(".eh-a"), hom = $(".eh-h"), inp = $("#cxi"), ul = $("#cxl"), say = $(".sr"), pA = $("#pA"), pB = $("#pB"), W = [], ids, me = null;
  var E = LyamiiEarth.make(cv, { base: BASE, small: small, shape: window.EARTH_SHAPE, flag: window.EARTH_FLAG, near: window.EARTH_NEAR, max: +Q.get("max") || 0, flat: Q.has("flat") });

  /* ---------- the page under the Earth ---------- */
  function days(w) {
    var a = 330, b = offset(w.h[3]), N = 96, now = ((when() / 6e4 + b) % 1440 + 1440) % 1440, d0 = when() - now * 6e4, both = [];
    function bar(g, off) { var o = ""; for (var i = 0; i < N; i++) { var s = LyamiiEarth.sun(d0 + (i + .5) * 9e5), v = LyamiiEarth.vec(g[0], g[1]), e = Math.asin(s[0] * v[0] + s[1] * v[1] + s[2] * v[2]) / R, k = Math.max(0, Math.min(1, (e + 9) / 20)), m = Math.exp(-Math.pow((e + 1) / 6, 2)), C = [[22, 30, 58], [134, 190, 224], [240, 150, 92]], c = [0, 1, 2].map(function (j) { var x = C[0][j] + (C[1][j] - C[0][j]) * k; return Math.round(x + (C[2][j] - x) * m * .8); }); o += '<rect x="' + i + '" width="1.06" height="10" fill="rgb(' + c + ')"/>'; } return '<div class="bar"><svg viewBox="0 0 96 10" preserveAspectRatio="none">' + o + "</svg></div>"; }
    for (var m = 0; m < 1440; m += 15) { var i = (m - b + a + 2880) % 1440; if (m >= 480 && m <= 1320 && i >= 540 && i <= 1260) { both.push(m); } }
    var dif = a - b, dt = Math.abs(dif), txt = dif === 0 ? "Your clock and India’s are the same." : "India is " + (dt / 60 | 0 ? (dt / 60 | 0) + (dt % 60 ? dt % 60 === 30 ? "½" : "" : "") : "") + (dt / 60 | 0 ? (dt === 60 ? " hour" : " hours") : "") + (dt % 60 && dt % 60 !== 30 ? " " + dt % 60 + " minutes" : dt < 60 ? dt + " minutes" : "") + (dif > 0 ? " ahead of you." : " behind you.");
    var run = both.length ? both[0] : null, end = both.length ? both[both.length - 1] : 0; for (var z = 1; z < both.length; z++) { if (both[z] - both[z - 1] > 15) { end = both[z - 1]; break; } }
    return '<section class="js wrap" id="day"><header><div><h2>Your day and India’s day</h2></div></header><div class="dyw"><div class="dy"><b>' + esc(w.n) + "<small>" + clock(w.h[3]) + "</small></b>" + bar([w.h[1], w.h[2]], b) + '<b>India<small>' + clock("Asia/Kolkata") + "</small></b>" + bar(DEL, a) + '<div class="hr">' + [0, 6, 12, 18, 24].map(function (h) { return '<span style="left:' + h / .24 + '%">' + (h % 24 ? hm(h * 60) : "midnight") + "</span>"; }).join("") + '</div></div><i class="dyn" data-t="Now"></i></div><p class="dy-t">' + txt + (run !== null ? " A good time to talk to us is <b>" + hm(run) + " to " + hm(end) + "</b>, your time." : " Send us a message any time and we’ll answer in our morning.") + "</p></section>";
  }
  function main() {
    var p = page("Golden Triangle &amp; Varanasi", "4 to 12 March 2027", "Delhi, Agra, Jaipur, Varanasi", "9 days", 2, R1), w = small ? 236 : 300;
    var ghost = '<article class="pg">' + guil(3) + '<svg class="st" viewBox="-112 -112 224 224" width="' + w + '" style="left:50%;top:50%;margin:-' + w / 2 + "px 0 0 -" + w / 2 + 'px" aria-hidden="true"><circle r="92" fill="none" stroke="var(--acc)" stroke-width="2.4" stroke-dasharray="3 9" stroke-linecap="round"/><g text-anchor="middle" font-size="17" fill="var(--paper-ink)"><text y="-2">Stamp</text><text y="21">goes here</text></g></svg><span class="no" style="right:36px">3</span></article>';
    $("#mn").innerHTML = (me && me.c !== "IN" ? days(me) : "") + '<section class="js wrap fl" id="passport"><header><div><h2>Your travel passport</h2><p>Your first page is ready. The stamp arrives when you’re home.</p></div></header><div class="pp">' + p + ghost + "</div></section>" + savedT("Tours you’ve saved", "They stay with your account, on every device.") + shelf("Stories to read on the way", "Short illustrated stories from India’s past, free to read.", ["chanakya", "hanuman", "birds-of-india", "shivaji", "rani-lakshmibai", "life-of-buddha", "wild-kingdom"], 2) +
      '<section class="js wrap" id="account"><header><div><h2>Your account</h2></div></header><div class="ac"><button id="chg2"><b>Home country</b><span>' + (me ? '<img src="' + E.flag(me.c) + '" alt="">' + esc(me.n) : "Not chosen yet") + '</span></button><a href="#account"><b>Name and phone</b><span>Anna (sample guest)</span></a><a href="#account"><b>How you like to travel</b><span>Balanced pace, twin room, vegetarian</span></a><a href="#account"><b>Email</b><span>Confirmed</span></a><a href="#account"><b>Password</b><span>Change</span></a><a href="#account"><b>Download my data</b><span>One file, ready straight away</span></a><a href="#account" class="dg"><b>Delete my account</b><span></span></a></div></section>';
    $("#chg2").onclick = change; place();
  }
  function place() { var n = $(".dyn"), b = $(".dy .bar"), w = $(".dyw"); if (!n) { return; } var m = ((when() / 6e4 + offset(me.h[3])) % 1440 + 1440) % 1440; n.style.left = b.getBoundingClientRect().left - w.getBoundingClientRect().left + b.offsetWidth * m / 1440 + "px"; }
  function theme(w) {
    var r = document.documentElement, s = r.style; r.classList.toggle("themed", !still); if (!w) { ["--al", "--ad", "--bl", "--btl", "--dl", "--f1", "--f2", "--f3"].forEach(function (k) { s.removeProperty(k); }); return; }
    var o = w.o.length > 2 ? w.o : w.o.length > 1 ? [w.o[0], w.o[1], w.o[0]] : [w.o[0], w.o[0], w.o[0]]; [["al", w.a], ["ad", w.k], ["bl", w.b], ["btl", w.t], ["dl", w.d], ["f1", o[0]], ["f2", o[1]], ["f3", o[2]]].forEach(function (x) { s.setProperty("--" + x[0], x[1]); });
  }

  /* ---------- the camera ---------- */
  var mode = "spin", cam = E.cam, S = E.s, t0 = 0, dur = 1, A0, A1, last = 0, idle = 0, drag = null, wayK = 0, wayT = 0, raf = 0, vis = true, flagT = 0, slow = 0;
  function nowMs() { return window.__clock !== undefined ? window.__clock : performance.now(); }
  function E3(k) { return k < 0 ? 0 : k > 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10); }
  var SPIN = small ? { lat: 14, d: 4.5, tilt: 0, ox: 0, oy: -.47 } : { lat: 16, d: 3.95, tilt: 0, ox: .42, oy: -.03 };
  function homeCam(w) {
    var la = w.v[0], lo = w.v[1], ext = w.v[2]; if ((E.isles || E.off) && E.box) { var b = E.box; la = (b[2] + b[3]) / 2; lo = (b[0] + b[1]) / 2; ext = Math.max(b[3] - b[2], (b[1] - b[0]) * Math.cos(la * R)) * .9; }
    var x = Math.max(ext * R, .012), d = Math.max(.095, Math.min(3.2, x / ((small ? innerWidth / eh.offsetHeight * .66 : .37) * .5359 * 1.0))), tl = d < .9 ? 42 : d < 1.6 ? 32 : 14;
    return { lat: la, lon: lo, d: d, tilt: tl, ox: small ? 0 : .36, oy: small ? -.05 : -.09 };
  }
  function wayCam(w) {
    var a = LyamiiEarth.vec(w.h[1], w.h[2]), b = LyamiiEarth.vec(DEL[0], DEL[1]), m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(m[0], m[1], m[2]) || 1, th = km([w.h[1], w.h[2]], DEL) / 6371;
    return { lat: Math.asin(m[2] / l) / R * .8, lon: Math.atan2(m[1], m[0]) / R, d: Math.max(small ? 3.1 : 1.9, Math.min(small ? 6.2 : 3.9, (small ? 2.95 : 1.5) + th * 1.5)), tilt: 0, ox: small ? 0 : .36, oy: small ? -.12 : -.02 };
  }
  function go(to, ms, m, f1) { A0 = { lat: cam.lat, lon: cam.lon, d: cam.d, tilt: cam.tilt, ox: cam.ox, oy: cam.oy, flag: S.flag, hd: S.hd, theme: S.theme, cl: S.cl }; A1 = Object.assign({}, to, f1); var dl = ((A1.lon - A0.lon) % 360 + 540) % 360 - 180; if (mode === "spin" && dl > 30) { dl -= 360; } A1.lon = A0.lon + dl; A1.far = Math.min(1.1, Math.abs(dl) / 160) * (A0.d < 2.5 ? 1.6 : .5); mode = m; t0 = nowMs(); dur = still ? 1 : ms; kick(); }
  function mixv(a, b, k) { return a + (b - a) * k; }
  function tick() {
    var n = nowMs(), dt = Math.min(60, n - last) / 1e3; last = n; S.t = when(); var busy = true, p;
    if (mode === "spin") { if (!drag) { cam.lon += (idle || -7) * dt; idle *= Math.pow(.2, dt); if (Math.abs(idle) < 7) { idle = 0; } } S.T += dt; if (still) { busy = !!drag; } }
    else if (mode === "fly") {
      p = Math.min(1, (n - t0) / dur); var k = E3(p), kl = 1 - Math.pow(1 - p, 3.2), z = E3((p - .12) / .88), u = E3((p - .45) / .55); cam.lat = mixv(A0.lat, A1.lat, k); cam.lon = mixv(A0.lon, A1.lon, A0.d > 2.5 ? mixv(kl, k, .35) : k); cam.d = Math.exp(mixv(Math.log(A0.d), Math.log(A1.d), z)) + Math.sin(Math.PI * Math.min(1, p * 1.25)) * A1.far * (p < .8 ? 1 : 0); cam.tilt = mixv(A0.tilt, A1.tilt, u); cam.ox = mixv(A0.ox, A1.ox, k); cam.oy = mixv(A0.oy, A1.oy, k);
      S.hd = mixv(A0.hd, A1.hd, E3((p - .5) / .4)); S.cl = mixv(A0.cl, A1.cl, z); S.T += dt; var q = still ? 1 : (n - t0 - dur * .78) / 1700; S.flag = mixv(A0.flag, A1.flag, Math.max(0, Math.min(1, q))); S.theme = mixv(A0.theme, A1.theme, E3((n - t0 - dur * .62) / 1500 + (still ? 2 : 0))); S.lift = 1;
      if (p >= 1 && (q >= 1 || still)) { mode = "rest"; flagT = n; wayT = n; }
    } else { S.T += dt; var r = (n - flagT) / 1e3; S.lift = still ? .25 : Math.max(.25, 1 - Math.max(0, r - 2.5) / 3); if (still || r > 5.6 && !(eh.dataset.at === "way")) { busy = false; } }
    E.draw(); line(n); pins(); if (busy && vis && window.__clock === undefined) { raf = requestAnimationFrame(tick); } else { raf = 0; }
    { slow = dt > .034 && !still ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && window.__clock === undefined && E.lower) { slow = -60; E.lower(); } }
  }
  function kick() { if (!raf && vis && window.__clock === undefined) { last = nowMs(); raf = requestAnimationFrame(tick); } }
  if (window.__clock !== undefined) { window.__tick = tick; window.__mode = function () { return mode; }; }
  /* the way to India: a ribbon in the flag's colours, rising off the ground and over the horizon */
  function line(n) {
    if (!me || me.c === "IN" || S.flag < .99 || E.flat) { svg.innerHTML = ""; return; }
    var a = LyamiiEarth.vec(me.h[1], me.h[2]), b = LyamiiEarth.vec(DEL[0], DEL[1]), th = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), sn = Math.sin(th), N = 90, up = Math.min(.24, .05 + th * .09), seg = [], g = still ? 1 : Math.min(1, (n - wayT) / 2200 + .02), c = [me.o[0], me.o[1] || me.o[0], me.o[2] || me.o[0]], o = "", h = "", pts = [];
    for (var i = 0; i <= N * g; i++) { var k = i / N, x = Math.sin((1 - k) * th) / sn, y = Math.sin(k * th) / sn, q = E.point([a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y], .0006 + Math.sin(k * Math.PI) * up); pts.push(q); }
    var cur = [], run = []; pts.forEach(function (p) { if (p[2] && isFinite(p[0])) { cur.push(p); } else if (cur.length) { run.push(cur); cur = []; } }); if (cur.length) { run.push(cur); }
    run.forEach(function (r) { if (r.length < 2) { return; } var d = "M" + r.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); h += '<path d="' + d + '" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="11" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="8.6" stroke-linecap="round"/>';
      [-2.35, 0, 2.35].forEach(function (f, j) { var e = "M" + r.map(function (p, i) { var A = r[Math.max(0, i - 1)], B = r[Math.min(r.length - 1, i + 1)], X = B[0] - A[0], Y = B[1] - A[1], L = Math.hypot(X, Y) || 1; return (p[0] - Y / L * f).toFixed(1) + " " + (p[1] + X / L * f).toFixed(1); }).join("L"); o += '<path d="' + e + '" fill="none" stroke="' + c[j] + '" stroke-width="2.5"/>'; }); });
    svg.innerHTML = h + o;
  }
  function put(el, g, on, dx, dy) { var q = E.point(LyamiiEarth.vec(g[0], g[1]), .0008), s = on && q[2]; el.classList.toggle("on", !!s); if (s) { var w = el.offsetWidth, l = small && q[0] + dx + w > innerWidth - 10; el.style.setProperty("--px", l ? w + 9 + "px" : "-24px"); el.style.transform = "translate(" + (l ? q[0] - w - 17 : q[0] + dx).toFixed(1) + "px," + (q[1] - 15).toFixed(1) + "px)"; } }
  function pins() { if (E.flat) { return; } var on = me && S.flag > .95; put(pA, me ? [me.h[1], me.h[2]] : [0, 0], on, 16, 0); put(pB, DEL, on && eh.dataset.at === "way", 16, 0); }

  /* ---------- choosing ---------- */
  function flat() {
    if (!E.world || me && !E.cloth) { return; }
    var c = cv.getContext("2d"), d = Math.min(2, devicePixelRatio || 1), w = cv.width = cv.offsetWidth * d, h = cv.height = cv.offsetHeight * d; c.fillStyle = "#061226"; c.fillRect(0, 0, w, h);
    if (!me) { var q = Math.max(w / 2, h) / 1024 * (small ? .62 : 1), iw = 2048 * q; c.globalAlpha = .9; c.drawImage(E.world, (w - iw) * (small ? .6 : .5), small ? h - iw / 2 : (h - iw / 2) / 2, iw, iw / 2); return; }
    var b = E.box, k = Math.max(.2, Math.cos(me.v[0] * R)), side = (small ? w * .66 : h * .62) / Math.max(me.v[2] * 1.1, .1), cx = small ? w / 2 : w * .69, cy = small ? h * .5 : h * .52, X = function (l) { return cx + (((l - me.v[1]) % 360 + 540) % 360 - 180) * k * side; }, Y = function (l) { return cy - (l - me.v[0]) * side; };
    c.imageSmoothingQuality = "high"; c.filter = "brightness(1.45) saturate(1.05)"; [-1, 0, 1].forEach(function (z) { var x0 = cx + (-180 + z * 360 - me.v[1]) * k * side; c.drawImage(E.world, x0, Y(90), 360 * k * side, 180 * side); });
    if (E.near && me.r) { c.drawImage(E.near, X(me.v[1]) - (me.r[1] - me.r[0]) / 2 * k * side, Y(me.r[3]), (me.r[1] - me.r[0]) * k * side, (me.r[3] - me.r[2]) * side); } c.filter = "none";
    var bx = (b[1] - b[0]) * k * side; c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 40 * d; c.shadowOffsetY = 12 * d; c.drawImage(E.cloth, cx + (b[0] - me.v[1]) * k * side, Y(b[3]), bx, (b[3] - b[2]) * side);
  }
  function show(a) { eh.dataset.at = a; ask.inert = a !== "ask"; hom.inert = a === "ask"; hom.classList.toggle("way", a === "way"); $("#way").textContent = a === "way" ? "Back home" : "See my way to India"; }
  function pick(w, quiet) {
    close(); inp.blur(); say.textContent = "Flying to " + w.n; svg.innerHTML = ""; var had = me; me = null; S.flag = had ? 0 : S.flag; ask.inert = true;
    return E.dress(w.c, w).then(function () {
      me = w; pA.textContent = w.h[0]; hom.querySelector("h1").textContent = hello(w.c) + ", " + NAME;
      $(".eh-s", hom).textContent = w.c === "IN" ? "Home is India, and so is your next trip." : w.h[0] + " to Delhi is " + Math.round(km([w.h[1], w.h[2]], DEL)).toLocaleString("en-GB") + " km, as the crow flies.";
      $(".ck").innerHTML = '<div><dt><img src="' + E.flag(w.c) + '" alt="">' + esc(w.h[0]) + "</dt><dd>" + clock(w.h[3]) + "</dd></div>" + (w.c === "IN" ? "" : '<div><dt><img src="' + E.flag("IN") + '" alt="">India</dt><dd>' + clock("Asia/Kolkata") + "</dd></div>");
      $("#way").hidden = w.c === "IN" || E.flat; var hb = $(".hm"); hb.hidden = false; hb.innerHTML = '<img src="' + E.flag(w.c) + '" alt=""><span>' + esc(w.n) + "</span>"; hb.setAttribute("aria-label", "Home country: " + w.n + ". Change"); hb.onclick = change;
      var end = function () { theme(w); show("home"); main(); say.textContent = "Home is set to " + w.n; if (!quiet) { hom.querySelector("h1").tabIndex = -1; hom.querySelector("h1").focus({ preventScroll: true }); } };
      if (E.flat) { end(); flat(); return; }
      var c = homeCam(w); go(c, 4300, "fly", { flag: 1, hd: 1, theme: 1, cl: c.d < .16 ? 0 : c.d < .25 ? .12 : c.d < .5 ? .6 : .85 }); if (still) { end(); } else if (window.__clock !== undefined) { window.__end = [nowMs() + 2700, end]; } else { setTimeout(end, 2700); }
    }).catch(function () { me = had; ask.inert = false; say.textContent = "That didn’t load. Please try again."; $(".eh-or span").textContent = "That didn’t load. Please try again."; });
  }
  function change() { scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); me = null; svg.innerHTML = ""; show("ask"); inp.value = ""; if (E.flat) { flat(); } else { go(Object.assign({ lon: cam.lon }, SPIN), 2200, "fly", { flag: 0, hd: 0, theme: 0, cl: 1 }); back(); } setTimeout(function () { inp.focus({ preventScroll: true }); }, 500); }
  function back() { var c = function () { if (mode === "rest" && eh.dataset.at === "ask") { mode = "spin"; kick(); } else if (eh.dataset.at === "ask") { setTimeout(c, 120); } }; setTimeout(c, 400); }
  function way() { var w = eh.dataset.at !== "way"; show(w ? "way" : "home"); if (w) { wayT = nowMs(); } go(w ? wayCam(me) : homeCam(me), 3200, "fly", { flag: 1, hd: w ? 0 : 1, theme: 1, cl: w ? .8 : homeCam(me).d < .25 ? .12 : .7 }); }
  $("#chg").onclick = change; $("#way").onclick = way; $("#no").onclick = function () { $("#mn").scrollIntoView({ behavior: still ? "auto" : "smooth" }); };
  var hits = [], at = -1;
  function close() { ul.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); at = -1; }
  function list() {
    var q = clean(inp.value.trim()); hits = W.filter(function (w) { return !q || w.k.some(function (x) { return x.indexOf(q) === 0; }); }).concat(q ? W.filter(function (w) { return !w.k.some(function (x) { return x.indexOf(q) === 0; }) && w.k.some(function (x) { return x.indexOf(" " + q) > 0; }); }) : []).slice(0, q ? 8 : 300); at = q && hits.length ? 0 : -1;
    ul.innerHTML = hits.length ? hits.map(function (w, i) { return '<li role="option" id="o' + i + '" aria-selected="' + (i === at) + '"><img loading="lazy" src="' + E.flag(w.c) + '" alt="">' + esc(w.n) + (w.own && w.own !== w.n ? "<small>" + esc(w.own) + "</small>" : "<small></small>") + "</li>"; }).join("") : '<li class="no">No country found. Check the spelling, or turn the Earth and tap it.</li>'; ul.hidden = false; inp.setAttribute("aria-expanded", "true"); mark();
  }
  function mark() { [].forEach.call(ul.children, function (l, i) { l.setAttribute("aria-selected", i === at); }); if (at >= 0) { inp.setAttribute("aria-activedescendant", "o" + at); ul.children[at].scrollIntoView({ block: "nearest" }); } else { inp.removeAttribute("aria-activedescendant"); } }
  inp.addEventListener("input", list); inp.addEventListener("click", function () { if (ul.hidden) { list(); } });
  inp.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (ul.hidden) { list(); } at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; mark(); } else if (e.key === "Enter" && hits[at]) { e.preventDefault(); pick(hits[at]); } else if (e.key === "Escape") { close(); } });
  ul.addEventListener("pointerdown", function (e) { e.preventDefault(); }); ul.addEventListener("click", function (e) { var l = e.target.closest("li[id]"); if (l) { pick(hits[+l.id.slice(1)]); } }); inp.addEventListener("blur", function () { setTimeout(close, 120); });
  /* turn it by hand; a tap picks the country under the finger */
  cv.addEventListener("pointerdown", function (e) { if (mode !== "spin" || E.flat) { return; } drag = { x: e.clientX, y: e.clientY, lon: cam.lon, lat: cam.lat, m: 0, t: e.timeStamp, lx: e.clientX, v: 0 }; cv.setPointerCapture(e.pointerId); kick(); });
  cv.addEventListener("pointermove", function (e) { if (!drag) { return; } var k = 100 / eh.offsetHeight * cam.d / 3; drag.v = (drag.lx - e.clientX) * k / Math.max(8, e.timeStamp - drag.t) * 1e3; drag.t = e.timeStamp; drag.lx = e.clientX; drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); cam.lon = drag.lon - (e.clientX - drag.x) * k; cam.lat = Math.max(-55, Math.min(65, drag.lat + (e.clientY - drag.y) * k)); });
  cv.addEventListener("pointerup", function (e) { var d = drag; drag = null; if (!d) { return; } if (d.m > 7) { idle = Math.max(-160, Math.min(160, d.v)); return; } var b = cv.getBoundingClientRect(), g = E.pick(e.clientX - b.left, e.clientY - b.top), w = g && find(g); if (w) { pick(w); } }); cv.addEventListener("pointercancel", function () { drag = null; });
  function find(g) { if (!ids) { return null; } var x = Math.floor((g[1] + 180) / 360 * 2048), y = Math.floor((90 - g[0]) / 180 * 1024), r, i; for (r = 0; r < 7; r++) { for (var a = 0; a < (r ? 16 : 1); a++) { i = ids.data[(Math.max(0, Math.min(1023, Math.round(y + r * Math.sin(a * .3927)))) * 2048 + (Math.round(x + r * Math.cos(a * .3927)) + 2048) % 2048) * 4]; if (i) { return W.byId[i - 1]; } } } return null; }

  Promise.all([fetch(BASE + "world.json").then(function (r) { return r.json(); }), E.load()]).then(function (r) {
    var B = r[0]; W = B.slice().sort(function (a, b) { return a.n.localeCompare(b.n); }); W.byId = B;
    W.forEach(function (w) { w.g = [w.f[0], w.f[1], w.s]; try { w.own = new Intl.DisplayNames([lang(w.c)], { type: "region" }).of(w.c); } catch (e) { } w.k = [w.n, w.own || "", w.c === "US" ? "usa" : ""].concat((ALSO[w.c] || "").split(" ")).filter(Boolean).map(clean); });
    fetch("data/india-outline.json").then(function (r) { return r.json(); }).then(function (o) { window.OUT = o.slice().sort(function (a, b) { return b.length - a.length; })[0].filter(function (p, i) { return i % 3 === 0; }).map(function (p, i) { return (i ? "L" : "M") + ((p[0] - 67) * 8).toFixed(1) + " " + ((37.6 - p[1]) * 8.6).toFixed(1); }).join("") + "Z"; main(); }).then(function () {
      var c = Q.get("c"), w = c && B.find(function (x) { return x.c === c; }); Object.assign(cam, SPIN, { lon: Q.has("lon") ? +Q.get("lon") : 40 }); last = nowMs();
      if (E.flat) { flat(); if (w) { pick(w, 1); } } else { E.size(); tick(); if (w) { pick(w, 1).then(function () { if (Q.has("way")) { way(); } }); } }
      if (Q.has("open")) { inp.value = Q.get("open"); list(); } setTimeout(function () { document.body.dataset.ready = 1; }, still ? 300 : 0);
    });
    var i = new Image(); i.onload = function () { var c = document.createElement("canvas"); c.width = 2048; c.height = 1024; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); ids = x.getImageData(0, 0, 2048, 1024); }; i.src = BASE + "ids.png";
  }).catch(function (e) { console.error(e); $(".eh-or span").textContent = "The Earth didn’t load, but you can still type your country."; document.body.dataset.ready = 1; });
  addEventListener("resize", function () { small = innerWidth < 901; if (E.flat) { flat(); } else { E.size(); kick(); } place(); });
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) { kick(); } }).observe(eh);
})();
