/* My profile. The Earth asks where home is, flies there, and the page takes that flag's colours.
   Everything works before the Earth has loaded, and without it. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, esc = K.esc, Q = new URLSearchParams(location.search), small = innerWidth < 901, R = Math.PI / 180, BASE = "earth/", DEL = [28.61, 77.21];
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches, $ = function (s, r) { return (r || document).querySelector(s); };
  var D = null, G = null, E = null, W = [], ids = null, me = null, NAME = "traveller";
  var eh = $(".eh"), cv = $("canvas", eh), svg = $(".eh-st svg"), ask = $(".eh-a"), hom = $(".eh-h"), inp = $("#cxi"), ul = $("#cxl"), say = $("#ehSay"), pA = $("#pA"), pB = $("#pB"), mn = $("#mn");
  function flagOf(c) { return BASE + "f/" + c.toLowerCase() + ".svg"; }

  /* "Hello" in the language most people speak in each country; the browser itself knows which language that is */
  var HI = { de: "Hallo", nl: "Hallo", fr: "Bonjour", es: "Hola", pt: "Olá", it: "Ciao", ja: "Konnichiwa", ko: "Annyeong", zh: "Nǐ hǎo", yue: "Néih hóu", hi: "Namaste", ne: "Namaste", ar: "Marhaba", arz: "Marhaba", he: "Shalom", tr: "Merhaba", ru: "Privet", uk: "Pryvit", be: "Pryvitannie", pl: "Cześć", cs: "Ahoj", sk: "Ahoj", hu: "Szia", ro: "Bună", bg: "Zdravey", el: "Yassou", sv: "Hej", da: "Hej", nb: "Hei", no: "Hei", fi: "Hei", is: "Halló", et: "Tere", lv: "Sveiki", lt: "Labas", hr: "Bok", sr: "Zdravo", bs: "Zdravo", sl: "Živjo", mk: "Zdravo", sq: "Përshëndetje", th: "Sawasdee", vi: "Xin chào", id: "Halo", ms: "Hai", fil: "Kumusta", si: "Ayubowan", bn: "Nomoshkar", ur: "Salaam", fa: "Salaam", sw: "Jambo", ka: "Gamarjoba", hy: "Barev", az: "Salam", kk: "Sälem", uz: "Salom", mn: "Sain uu", km: "Suostei", lo: "Sabaidee", my: "Mingalaba", am: "Selam", mt: "Bonġu", lb: "Moien", dz: "Kuzuzangpo", ca: "Hola", ht: "Bonjou", mi: "Kia ora", sm: "Talofa", to: "Mālō e lelei", fj: "Bula", fo: "Hey", gl: "Hola" }, HC = { NZ: "Kia ora", IE: "Dia dhuit", FJ: "Bula", CH: "Grüezi", AT: "Servus", KE: "Jambo", TZ: "Jambo", BD: "Nomoshkar" };
  function lang(c) { try { return new Intl.Locale("und-" + c).maximize().language; } catch (e) { return "en"; } }
  function hello(c) { return HC[c] || HI[lang(c)] || "Hello"; }
  var ALSO = { US: "USA America States", GB: "UK England Scotland Wales Britain", NL: "Holland", AE: "UAE Dubai Emirates", CZ: "Czech Republic", KR: "Korea", CI: "Ivory Coast", TR: "Turkey", MM: "Burma", CD: "DRC Congo", SZ: "Swaziland", VA: "Vatican" };
  function clean(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
  function km(a, b) { return Math.acos(Math.max(-1, Math.min(1, Math.sin(a[0] * R) * Math.sin(b[0] * R) + Math.cos(a[0] * R) * Math.cos(b[0] * R) * Math.cos((a[1] - b[1]) * R)))) * 6371; }
  function vec(la, lo) { la *= R; lo *= R; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; }
  /* where the sun stands overhead at a moment */
  function sunVec(t) {
    var d = t / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * R, q = 280.459 + .98564736 * d, L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R, dec = Math.asin(Math.sin(e) * Math.sin(L)), lon = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) - (280.46061837 + 360.98564736629 * d) % 360 * R;
    return [Math.cos(dec) * Math.cos(lon), Math.cos(dec) * Math.sin(lon), Math.sin(dec)];
  }
  function when() { return Date.now(); }
  function clock(tz) { try { return new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(when()); } catch (e) { return ""; } }
  function offset(tz) { var p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(when()).forEach(function (x) { p[x.type] = +x.value; }); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(when() / 6e4) * 6e4) / 6e4); }
  function hm(m) { m = (Math.round(m) % 1440 + 1440) % 1440; var h = m / 60 | 0, n = m % 60; return (h % 12 || 12) + (n ? ":" + String(n).padStart(2, "0") : "") + (h < 12 ? " am" : " pm"); }


  /* ---------- the ticket to the tour: it changes with where the guest is in the journey ---------- */
  function ticket() {
    var t = G.main, x, big = "", under = "";
    if (!D.user.verified) { return '<a class="tk one" href="#confirm"><span><small>One step to your trips</small><b>Confirm your email address</b><u>' + (D.code_to ? "Type the code we sent" : "Do it now") + "</u></span></a>"; }
    if (G.stage === "live") { var d = t.days.filter(function (y) { return y.day === t.day_now; })[0]; x = ["You’re in India now", d && d.title ? d.title : t.title, d && d.place ? "Today in " + d.place : K.range(t), "Open today’s plan"]; big = t.day_now; under = "of " + K.n(t.nights + 1, "day"); if (K.tour(t.tour) && K.tour(t.tour).c !== "India") { x[0] = "On your trip now"; } }
    else if (G.stage === "booked") { x = ["Your upcoming tour", t.title, K.range(t), "Open my tour"]; big = Math.max(1, t.days_to_go); under = big === 1 ? "day to go" : "days to go"; }
    else if (G.stage === "home") { x = ["Welcome home", t.title, K.range(t), "Look back at this trip"]; big = t.nights + 1; under = "days together"; }
    else { return '<a class="tk one" href="my-tour"><span><small>Your first journey</small><b>Where in India would you like to wake up?</b><u>Explore on the map</u></span></a>'; }
    return '<a class="tk" href="my-tour?trip=' + encodeURIComponent(t.id) + '"><span><small>' + x[0] + '</small><b translate="no">' + esc(x[1]) + '</b><small translate="no">' + esc(x[2]) + "</small><u>" + x[3] + "</u></span><em><b>" + big + "</b>" + under + "</em></a>";
  }

  /* ---------- the page under the Earth ---------- */
  function days(w) {
    if (!clock(w.h[3])) { return ""; }   /* an older phone that does not know this time zone */
    var a = 330, b = offset(w.h[3]), N = 96, now = ((when() / 6e4 + b) % 1440 + 1440) % 1440, d0 = when() - now * 6e4, both = [];
    function bar(g, off) { var o = ""; for (var i = 0; i < N; i++) { var s = sunVec(d0 + (i + .5) * 9e5), v = vec(g[0], g[1]), e = Math.asin(s[0] * v[0] + s[1] * v[1] + s[2] * v[2]) / R, k = Math.max(0, Math.min(1, (e + 9) / 20)), m = Math.exp(-Math.pow((e + 1) / 6, 2)), C = [[22, 30, 58], [134, 190, 224], [240, 150, 92]], c = [0, 1, 2].map(function (j) { var x = C[0][j] + (C[1][j] - C[0][j]) * k; return Math.round(x + (C[2][j] - x) * m * .8); }); o += '<rect x="' + i + '" width="1.06" height="10" fill="rgb(' + c + ')"/>'; } return '<div class="bar"><svg viewBox="0 0 96 10" preserveAspectRatio="none">' + o + "</svg></div>"; }
    for (var m = 0; m < 1440; m += 15) { var i = (m - b + a + 2880) % 1440; if (m >= 480 && m <= 1320 && i >= 540 && i <= 1260) { both.push(m); } }
    var dif = a - b, dt = Math.abs(dif), txt = dif === 0 ? "Your clock and India’s are the same." : "India is " + (dt / 60 | 0 ? (dt / 60 | 0) + (dt % 60 ? dt % 60 === 30 ? "½" : "" : "") : "") + (dt / 60 | 0 ? (dt === 60 ? " hour" : " hours") : "") + (dt % 60 && dt % 60 !== 30 ? " " + dt % 60 + " minutes" : dt < 60 ? dt + " minutes" : "") + (dif > 0 ? " ahead of you." : " behind you.");
    var run = both.length ? both[0] : null, end = both.length ? both[both.length - 1] : 0; for (var z = 1; z < both.length; z++) { if (both[z] - both[z - 1] > 15) { end = both[z - 1]; break; } }
    return '<section class="js wrap" id="day"><header><div><h2>Your day and India’s day</h2></div></header><div class="dyw"><div class="dy"><b>' + esc(w.n) + "<small>" + clock(w.h[3]) + "</small></b>" + bar([w.h[1], w.h[2]], b) + '<b>India<small>' + clock("Asia/Kolkata") + "</small></b>" + bar(DEL, a) + '<div class="hr">' + [0, 6, 12, 18, 24].map(function (h) { return '<span style="left:' + h / .24 + '%">' + (h % 24 ? hm(h * 60) : "midnight") + "</span>"; }).join("") + '</div></div><i class="dyn" data-t="Now"></i></div><p class="dy-t">' + txt + (run !== null ? " A good time to talk to us is <b>" + hm(run) + " to " + hm(end) + "</b>, your time." : " Send us a message any time and we’ll answer in our morning.") + "</p></section>";
  }

  function confirmBox() {
    if (D.user.verified) { return ""; }
    var to = D.code_to || "", has = D.user.email || "";
    return '<section class="js wrap eml" id="confirm"><div><h2>' + (has || to ? "Confirm your email" : "Add your email") + "</h2><p>Your trips hold your dates, your route and your guide’s number, so we show them only to the person who owns the address you booked with.</p></div>" +
      '<form novalidate>' + (to ? '<p>We’ve sent a six-digit code to <b translate="no">' + esc(to) + '</b>. It can take a minute, and it may land in spam.</p><label for="cfC">Six-digit code</label><div class="cf-r"><input id="cfC" name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="000000" required><button class="btn green" type="submit">Confirm</button></div><p class="cf-l"><button type="button" class="lk" data-again>Send a new code</button><button type="button" class="lk" data-other>Use another email</button></p>'
        : '<label for="cfE">' + (has ? "Your email" : "The email you book your trips with") + '</label><div class="cf-r"><input id="cfE" name="email" type="email" autocomplete="email" value="' + esc(has) + '" required><button class="btn green" type="submit">Send me a code</button></div>') +
      '<p class="fm" role="alert" hidden></p></form></section>';
  }
  function wireConfirm() {
    var f = $("#confirm form"); if (!f) { return; } var b = $("[type=submit]", f), m = $(".fm", f);
    function busy(on) { b.disabled = on; } function bad(j) { busy(false); m.hidden = false; m.textContent = (j && j.error) || "We couldn’t reach the server. Check your internet and try again."; }
    function sendTo(e) { busy(true); m.hidden = true; return A.auth("send_code", { email: e }).then(function (j) { if (!j.ok) { bad(j); return; } if (j.verified) { fresh(); return; } D.code_to = j.email; draw(); $("#cfC").focus(); K.toast("Code sent"); }, bad); }
    f.onsubmit = function (e) {
      e.preventDefault(); if (f.email) { if (!f.email.value.trim()) { bad({ error: "Please type your email address." }); f.email.focus(); return; } sendTo(f.email.value); return; }
      busy(true); m.hidden = true; A.auth("confirm", { code: f.code.value }).then(function (j) { if (!j.ok) { bad(j); f.code.focus(); f.code.select(); return; } K.toast("Thank you. Your email is confirmed."); return fresh().then(function () { var t = $(".tk"); if (t) { scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); } }); }).catch(bad);
    };
    var g = $("[data-again]", f), o = $("[data-other]", f); if (g) { g.onclick = function () { sendTo(D.code_to); }; } if (o) { o.onclick = function () { D.code_to = ""; draw(); $("#cfE").focus(); }; }
  }
  function card(id, kept) {
    var t = K.tour(id), nm = t ? t.t : id.replace(/-/g, " ").replace(/^\w/, function (c) { return c.toUpperCase(); }), pl = t ? (t.d ? K.n(t.d, "day") + ", " : "") + (t.r.length > 2 ? t.r[0] + " to " + t.r[t.r.length - 1] : t.r.join(" and ")) : "";
    return '<div class="sv-c"><a href="' + esc(id) + '"><figure><img src="images/tours/card/' + esc(id) + '.webp" alt="" width="640" height="480" loading="lazy"></figure><h3>' + esc(nm) + "</h3><p>" + esc(pl) + "</p></a>" + '<button type="button" class="ht' + (kept ? " on" : "") + '" data-heart="' + esc(id) + '" aria-pressed="' + kept + '" aria-label="' + (kept ? "Remove " : "Save ") + esc(nm) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10Z"/></svg></button></div>';
  }
  function savedBox() {
    var s = D.saved, ok = s.filter(function (x) { return /^[a-z0-9-]+$/.test(x); }), id = K.ideas(D, 3), has = ok.length > 0;
    return '<section class="js wrap" id="saved"><header><div><h2>' + (has ? "Tours you’ve saved" : "Tours you might like") + "</h2><p>" + (has ? "They stay with your account, on every device." : D.profile.interests.length ? "Picked for what you love: " + esc(K.and(D.profile.interests).toLowerCase()) + ". Tap a heart to keep one." : "Tap a heart to keep one here, on every device.") + '</p></div><a class="ja" href="tours">Browse all tours</a></header><div class="sv">' + (has ? ok : id).map(function (x) { return card(x, has); }).join("") + "</div></section>";
  }
  function comicsBox() {
    var C = (window.LYAMII_COMICS || []).filter(function (c) { return c.pdf; }), rd = D.comics, k = C.filter(function (c) { return rd.indexOf(c.id) > -1; }).length; if (!C.length) { return ""; }
    return '<section class="js wrap" id="comics"><header><div><h2>Your comics shelf</h2><p>Short illustrated stories from India’s past, free to read.</p></div><a class="ja" href="comics">All ' + C.length + ' comics</a></header><div class="sf">' + C.map(function (c) { var r = rd.indexOf(c.id) > -1; return '<a href="' + esc(c.pdf) + '" target="_blank" rel="noopener" data-c="' + esc(c.id) + '"' + (r ? ' class="rd"' : "") + '><img src="images/comic-thumb/' + esc(c.id) + '.webp" data-f="' + esc(c.cover) + '" width="300" height="424" loading="lazy" alt="' + esc(c.title) + (r ? ", opened" : "") + '"></a>'; }).join("") + '</div><p class="sf-t">' + (k ? k + " of " + C.length + " opened. A ribbon marks them." : "A ribbon marks each one you open.") + "</p></section>";
  }
  function accountBox() {
    var u = D.user;
    function row(k, b, s) { return '<button type="button" data-do="' + k + '"><b>' + b + "</b><span>" + s + "</span></button>"; }
    return '<section class="js wrap" id="account"><header><div><h2>Account</h2><p>How you sign in, and what we keep. We never ask for passport scans or card numbers.</p></div></header><div class="ac">' +
      row("password", "Password", u.has_password ? "Change" : u.provider === "google" ? "You sign in with Google" : u.provider === "instagram" ? "You sign in with Instagram" : "Not set") +
      '<a href="api/profile.php?action=export" download><b>Download my data</b><span>One file with everything we keep</span></a>' + row("out", "Sign out", "") + '<button type="button" data-do="delete" class="dg"><b>Delete my account</b><span></span></button></div>' +
      '<p class="hp">Need a person? <a class="ja" href="https://wa.me/' + K.WA + '" target="_blank" rel="noopener">WhatsApp us</a> or write to <a class="ja" href="mailto:support@lyamii.in">support@lyamii.in</a>.</p></section>';
  }

  /* ---------- My details: contact and travel style, changed in place ---------- */
  function contact() {
    var p = D.profile, u = D.user;
    function row(k, t, v, b) { return '<div data-r="' + k + '"><dt>' + t + "</dt><dd>" + v + '</dd><button type="button" class="lk" data-do="' + k + '" aria-label="' + b + " " + t.toLowerCase() + '">' + b + "</button></div>"; }
    return '<section class="pf-c" id="contact-me"><i class="rb" aria-hidden="true"><i></i><i></i><i></i></i><h3>Contact</h3><dl>' + row("name", "Name", K.own(u.name), "Edit") + row("phone", "Phone or WhatsApp", p.phone ? K.own(p.phone) : "<u>So your planner and driver can reach you</u>", p.phone ? "Edit" : "Add") +
      row("email", "Email", (u.email ? K.own(u.email) : "") + (u.verified ? "<small>Confirmed</small>" : "<small class=\"no\">Not confirmed yet</small>"), u.verified ? "Change" : "Confirm") + row("home", "Home country", me ? '<img src="' + flagOf(me.c) + '" alt="" width="28" height="21">' + esc(me.n) : "<u>Not chosen yet</u>", me ? "Change" : "Choose") + "</dl></section>";
  }
  function style() {
    var p = D.profile;
    return '<section class="pf-s" id="style-me"><h3>How you like to travel</h3><p class="pf-ss">Your planner starts from this for every trip. <span class="pf-ok" role="status"></span></p><form class="df" novalidate><fieldset><legend>What you love on a trip</legend><div class="ch">' + D.options.interests.map(function (i) { return '<label><input type="checkbox" name="interests" value="' + esc(i) + '"' + (p.interests.indexOf(i) > -1 ? " checked" : "") + "><span>" + esc(i) + "</span></label>"; }).join("") +
      '</div></fieldset><div class="pf-2"><fieldset><legend>Pace</legend>' + seg("pace", [["", "Any"], ["relaxed", "Relaxed"], ["balanced", "Balanced"], ["full", "Full days"]], p.pace) + "</fieldset><fieldset><legend>Room</legend>" + seg("room", [["", "Any"], ["double", "Double"], ["twin", "Twin"], ["single", "Single"]], p.room) +
      '</fieldset><div><label for="fD">Food and comfort</label><textarea id="fD" name="diet" rows="2" maxlength="200" placeholder="Vegetarian, no spicy food, a room on the ground floor">' + esc(p.diet) + '</textarea></div><div><label for="fT">Anything else we should know</label><textarea id="fT" name="notes" rows="2" maxlength="800" placeholder="Celebrations, who’s coming, things you’d rather skip">' + esc(p.notes) + "</textarea></div></div></form></section>";
  }
  var sTimer = 0, sDirty = false, sChain = Promise.resolve();
  function sSay(t, bad) { var o = $(".pf-ok"); if (o) { o.textContent = t; o.classList.toggle("bad", !!bad); } }
  function styleFlush() {
    clearTimeout(sTimer); var f = $(".pf-s form"); if (!sDirty || !f) { return sChain; } sDirty = false; sSay("Saving…");
    var v = { interests: [].map.call(f.querySelectorAll("[name=interests]:checked"), function (x) { return x.value; }), pace: val(f, "pace"), room: val(f, "room"), diet: f.elements.diet.value.trim(), notes: f.elements.notes.value.trim() }; Object.assign(D.profile, v);
    sChain = sChain.then(function () { return A.post("save", v); }).then(function (j) { if (j.ok) { if (!sDirty) { sSay("Saved"); } if (!D.saved.length) { part("saved", savedBox()); } return; } sDirty = true; if (j.status === 401) { K.oops(j); } sSay(j.error || "Not saved. Change something to try again.", true); }, function () { sDirty = true; sSay("Not saved. Check your internet, then change something to try again.", true); });
    return sChain;
  }
  function styleLater(ms) { sDirty = true; sSay(""); clearTimeout(sTimer); sTimer = setTimeout(styleFlush, ms); }
  mn.addEventListener("input", function (e) { if (e.target.closest(".pf-s form") && e.target.tagName === "TEXTAREA") { styleLater(1000); } });
  mn.addEventListener("change", function (e) { if (e.target.closest(".pf-s form")) { styleLater(400); } });
  mn.addEventListener("submit", function (e) { if (e.target.closest(".pf-s")) { e.preventDefault(); } });
  addEventListener("pagehide", styleFlush); document.addEventListener("visibilitychange", function () { if (document.hidden) { styleFlush(); } });
  /* one line of the contact card turns into its own small form */
  function edit(k, label, attrs, value, put) {
    var row = $('[data-r="' + k + '"]'), id = "ed-" + k; if (!row) { return; }
    row.className = "ed"; row.innerHTML = '<form novalidate><label for="' + id + '">' + label + '</label><div class="cf-r"><input id="' + id + '" ' + attrs + ' value="' + esc(value) + '"><button type="submit" class="btn green">Save</button><button type="button" class="lk">Cancel</button></div><p class="fm" role="alert" hidden></p></form>';
    var f = $("form", row), i = $("input", f), b = $("[type=submit]", f), m = $(".fm", f); i.focus(); i.select();
    function done() { part("contact-me", contact()); var x = $('[data-do="' + k + '"]', mn); if (x) { x.focus({ preventScroll: true }); } }
    function bad(t) { b.disabled = false; m.textContent = t; m.hidden = false; i.focus(); }
    $(".lk", f).onclick = done; f.onkeydown = function (e) { if (e.key === "Escape") { done(); } };
    f.onsubmit = function (e) {
      e.preventDefault(); var v = {}; v[k] = i.value.trim(); if (k === "name" && v.name.length < 2) { bad("Please type your name."); return; } b.disabled = true; m.hidden = true;
      A.post("save", v).then(function (j) { if (!j.ok) { if (j.status === 401) { K.oops(j); } bad(j.error || "We couldn’t save that. Please try again."); return; } put(v[k]); done(); who(); K.toast("Saved"); }, function () { bad("We couldn’t reach the server. Check your internet and try again."); });
    };
  }

  /* ---------- All tours: a first version of the live, upcoming and previous pages ---------- */
  function sight(t) { var x = K.tour(t.tour); return x ? '<figure><img src="images/tours/card/' + esc(x.id) + '.webp" alt="" width="640" height="480" loading="lazy"></figure>' : '<figure class="no" aria-hidden="true">' + K.guil(3) + "</figure>"; }
  function trip(t) {
    var live = t.status === "live", past = t.status === "past", total = t.nights + 1, d = live && t.days.filter(function (y) { return y.day === t.day_now; })[0], P = K.places(t), x = K.tour(t.tour), end, bar = "";
    end = past ? K.stamp(t, 138) : live ? "<b>" + t.day_now + "</b>of " + K.n(total, "day") : "<b>" + Math.max(1, t.days_to_go) + "</b>" + (t.days_to_go > 1 ? "days to go" : "day to go");
    if (live) { for (var i = 1; i <= total; i++) { bar += "<i" + (i < t.day_now ? ' class="d"' : i === t.day_now ? ' class="n"' : "") + "></i>"; } bar = '<div class="tp-b" aria-hidden="true">' + bar + "</div>"; }
    return '<article class="tp ' + t.status + '">' + sight(t) + '<div class="tp-m"><p class="tp-k">' + (live ? (x && x.c !== "India" ? "On your trip now" : "In India now") : K.range(t)) + '</p><h3 translate="no">' + esc(t.title) + "</h3>" +
      (d ? '<p class="tp-d">Today' + (d.place ? ' in <b translate="no">' + esc(d.place) + "</b>" : "") + ': <span translate="no">' + esc(d.title || d.plan) + "</span></p>" : live ? '<p class="tp-d">' + K.range(t) + "</p>" : "") + bar + (P.length ? '<ol class="tp-r" translate="no">' + P.slice(0, 6).map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + (P.length > 6 ? "<li>+" + (P.length - 6) + "</li>" : "") + "</ol>" : "") +
      '<p class="tp-o"><a class="btn ' + (past ? "soft" : "green") + '" href="' + (live && G.live[0] === t ? "#live" : G.up[0] === t ? "#upcoming" : past ? "#previous" : "my-tour?trip=" + encodeURIComponent(t.id)) + '">' + (live ? "Open today’s plan" : past ? "Look back at this tour" : "Open this tour") + "</a>" + (live && t.guide.phone ? '<a class="ja" href="tel:' + esc(t.guide.phone.replace(/[^0-9+]/g, "")) + '">Call ' + (t.guide.name ? K.own(t.guide.name.split(" ")[0]) : "your guide") + "</a>" : "") + "</p></div>" + '<div class="tp-s">' + end + "</div></article>";
  }
  function none(h, p, a) { return '<div class="tp-0"><h3>' + h + "</h3><p>" + p + "</p>" + (a || "") + "</div>"; }
  function head(h, p) { return '<header class="pf-h"><h2 tabindex="-1">' + h + "</h2><p>" + p + "</p></header>"; }
  var LOCK = function () { return none("Your tours are waiting here", "They appear as soon as you confirm your email in the box above."); };
  function empty(k) {
    if (!D.user.verified) { return LOCK(); } var u = G.up[0];
    if (k === "live") { return u ? none("No tour today", '<span translate="no">' + esc(u.title) + "</span> starts " + (u.days_to_go > 1 ? "in " + K.n(u.days_to_go, "day") : "tomorrow") + ". On that day this page turns into your daily plan.", '<a class="btn soft" href="#upcoming">See your upcoming tour</a>') : none("No tour today", "While you’re travelling with us, this page shows the plan for the day and your guide’s number."); }
    if (k === "upcoming") { return none("Nothing booked yet", "Pick a place on the map, or tell us what you have in mind and we’ll plan it with you.", '<a class="btn green" href="my-tour">Explore on the map</a><a class="ja" href="tours">Browse all tours</a>'); }
    return none("Your first stamp goes here", "Every tour you finish with Lyamii is kept on this page.");
  }
  function group(k, L) { return L.length ? '<div class="tp-l">' + L.map(trip).join("") + "</div>" : empty(k); }
  function toursPane() {
    var c = [G.live.length ? G.live.length + " on now" : "", G.up.length ? G.up.length + " coming up" : "", G.past.length ? G.past.length + " behind you" : ""].filter(Boolean), t = K.and(c), h = head("All tours", t ? t + "." : "Every journey with Lyamii, in one place.");
    if (!D.user.verified) { return h + LOCK() + (G.past.length ? '<section class="tp-g"><h3 class="tp-h">Tours you added</h3>' + group("previous", G.past) + "</section>" : ""); } if (!c.length) { return h + empty("upcoming"); }
    return h + [["live", "Live tour", G.live], ["upcoming", G.up.length > 1 ? "Upcoming tours" : "Upcoming tour", G.up], ["previous", "Previous tours", G.past]].map(function (x) { return x[2].length ? '<section class="tp-g"><h3 class="tp-h">' + x[1] + "</h3>" + group(x[0], x[2]) + "</section>" : ""; }).join("");
  }
  function pane(id, html) { return '<div class="pf-p" id="v-' + id + '" data-p="' + id + '"' + (id === view ? "" : " hidden") + ">" + html + "</div>"; }

  /* ---------- the menu on the left ---------- */
  var VIEW = ["details", "tours", "live", "upcoming", "previous", "saved", "passport", "comics", "account"], INSIDE = { papers: "details", day: "details", confirm: "", add: "previous" }, view = "details", rail = $(".pf-r"), shell = $("#pf"), files = null;
  function who() {
    var u = D.user, w = String(u.name || "").trim().split(/\s+/).filter(Boolean); $(".pf-av").textContent = ((w[0] || "L").charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : "")).toUpperCase(); $(".pf-me b").textContent = u.name; $(".pf-me small").textContent = u.since ? "Guest since " + K.fmt(u.since, { month: "long", year: "numeric" }) : "Lyamii guest";
    var l = G.live[0], n = G.up[0]; $("#mLive").textContent = l ? "Day " + l.day_now : ""; $("#mUp").textContent = n ? (n.days_to_go > 1 ? n.days_to_go + " days" : "Tomorrow") : ""; $("#mPast").textContent = G.past.length || ""; $("#mAll").textContent = D.trips.length || "";
    [["live", G.live], ["upcoming", G.up], ["previous", G.past]].forEach(function (x) { $('[data-v="' + x[0] + '"]', rail).classList.toggle("has", x[1].length > 0); }); ready();
  }
  function ready() { var e = $("#mDet"); if (!files || !files.ready || !D.user.verified) { e.textContent = ""; e.removeAttribute("aria-label"); return; } e.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9" pathLength="100" stroke-dasharray="' + files.ready / files.of * 100 + ' 100"/></svg>'; e.setAttribute("role", "img"); e.setAttribute("aria-label", "Travel file: " + files.ready + " of " + files.of + " ready"); e.title = e.getAttribute("aria-label"); }
  document.addEventListener("ly:papers", function (e) { files = e.detail; if (D) { ready(); } });
  function slide() {
    var a = $('[data-v="' + view + '"]', rail), g = $(".pf-g"), n = $(".pf-n"); if (!a) { return; } var A0 = a.getBoundingClientRect(), N = n.getBoundingClientRect(); g.style.cssText = "width:" + A0.width + "px;height:" + A0.height + "px;transform:translate(" + (A0.left - N.left + n.scrollLeft) + "px," + (A0.top - N.top) + "px)";
    if (n.scrollWidth > n.clientWidth) { n.scrollTo({ left: n.scrollLeft + A0.left - N.left - 20, behavior: still ? "auto" : "smooth" }); }
  }
  function show_(v, move) { var cf = document.getElementById("confirm"); if (cf) { if (arguments[0] === "previous") { document.getElementById("v-previous").after(cf); } else { mn.prepend(cf); } }   /* on Previous tours a guest can start at once, so this box waits below */
    var was = view; view = v; [].forEach.call(mn.querySelectorAll(".pf-p"), function (p) { p.hidden = p.dataset.p !== v; });
    [].forEach.call(rail.querySelectorAll("[data-v]"), function (a) { var on = a.dataset.v === v; a.classList.toggle("on", on); if (on) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); } });
    rail.classList.toggle("in-tours", /tours|live|upcoming|previous/.test(v)); slide(); place(); if (v === "live") { window.LyLive.open(); } if (v === "upcoming") { window.LyUp.open(); } if (v === "previous") { window.LyPast.open(); } else { window.LyPast.rest(); } wake(); var p = $("#v-" + v);
    if (move && was !== v && p && !still && p.animate) { p.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" }); }
  }
  /* an address such as profile#upcoming opens that page; #papers and #day are parts of My details */
  function route(jump) {
    var k = location.hash.slice(1), v = VIEW.indexOf(k) > -1 ? k : INSIDE[k] !== undefined ? INSIDE[k] || view : k ? "" : "details"; if (!v) { return; } show_(v, jump); if (k === "add") { history.replaceState(null, "", "#previous"); window.LyPast.add(); }
    var in_ = INSIDE[k] !== undefined && document.getElementById(k); if (in_) { in_.scrollIntoView({ behavior: still || !jump ? "auto" : "smooth", block: k === "confirm" ? "center" : "start" }); if (k === "confirm") { var i = $("input", in_); if (i) { i.focus({ preventScroll: true }); } } return; }
    if (k) { top_(); }
  }
  function top_() { var y = shell.getBoundingClientRect().top; if (Math.abs(y) > 2) { scrollTo({ top: scrollY + y, behavior: still || y < 0 ? "instant" : "smooth" }); } }
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]'), k = a && a.getAttribute("href").slice(1); if (!D || !a || e.metaKey || e.ctrlKey || (VIEW.indexOf(k) < 0 && INSIDE[k] === undefined)) { return; }
    e.preventDefault(); if (location.hash !== "#" + k) { history.pushState(null, "", "#" + k); } route(true); if (!rail.contains(a)) { var h = $("#v-" + view + " h2"); if (h && k !== "confirm") { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
  });
  addEventListener("popstate", function () { if (D) { route(false); } }); addEventListener("resize", function () { if (D) { slide(); } });

  function draw() {
    if (sDirty) { styleFlush(); } /* half-typed answers survive a redraw */
    var at = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.do : "", day = me && me.c !== "IN" && clock(me.h[3]);
    mn.innerHTML = confirmBox() + pane("details", head("My details", "What we use to plan your trips and look after you on the way.") + '<div class="pf-d">' + contact() + style() + '</div><section class="js wrap" id="papers"></section>' + (day ? days(me) : "")) + pane("tours", toursPane()) +
      pane("live", '<div id="lvBox"></div>') + pane("upcoming", '<div id="upBox"></div>') + pane("previous", '<div id="psBox"></div>') +
      pane("saved", savedBox()) + pane("passport", '<section class="js wrap fl" id="passport"></section>') + pane("comics", comicsBox()) + pane("account", accountBox());
    window.LyPapers.into($("#papers"), D, { home: me, trip: G.live[0] || G.up[0] || null, names: W.length ? W.map(function (w) { return w.n; }) : null });
    K.passport($("#passport"), D, { title: "Your travel passport", link: true });
    window.LyLive.into($("#lvBox"), D, { live: G.live, up: G.up[0] || null, home: me, clock: clock, when: when, empty: head("Live tour", "Your companion for every day on the road.") + empty("live") });
    window.LyUp.into($("#upBox"), D, { up: G.up, home: me, lock: D.user.verified ? "" : head("Upcoming tour", "What’s next, and how long to wait.") + LOCK(), plain: head("Upcoming tour", "What’s next, and how long to wait.") + group("upcoming", G.up) });
    window.LyPast.into($("#psBox"), D, { past: G.past, live: G.live[0] || null, up: G.up[0] || null, wait: !D.user.verified, changed: tripsChanged });
    if (me) { $("#tkt").innerHTML = ticket(); } who(); wireConfirm(); show_(view); if (at) { var b = $('[data-do="' + at + '"]', mn); if (b) { b.focus({ preventScroll: true }); } }
  }
  /* a tour was added, changed or removed on the Previous tours page */
  function tripsChanged() { G = K.trips(D); who(); $("#v-tours").innerHTML = toursPane(); K.passport($("#passport"), D, { title: "Your travel passport", link: true }); return G.past; }
  function part(id, html) { var o = document.getElementById(id); if (o) { o.outerHTML = html; wake(); } }
  mn.addEventListener("error", function (e) { var i = e.target; if (i.tagName === "IMG") { if (i.dataset.f) { i.src = i.dataset.f; delete i.dataset.f; } else { i.style.visibility = "hidden"; } } }, true);
  mn.addEventListener("click", function (e) {
    var h = e.target.closest("[data-heart]"), a = e.target.closest("[data-do]");
    if (h) { var id = h.dataset.heart, on = h.getAttribute("aria-pressed") !== "true", nx = $("#saved h2"); D.saved = A.mark("saved", id, on); part("saved", savedBox()); K.toast(on ? "Saved to your account" : "Removed from your saved tours"); nx = $('[data-heart="' + id + '"]') || $("#saved .ja"); nx.focus({ preventScroll: true }); }
    if (a) { DO[a.dataset.do](a); }
  });
  document.addEventListener("ly:comic", function (e) { if (D && D.comics.indexOf(e.detail) < 0) { D.comics.unshift(e.detail); var a = $('.sf [data-c="' + e.detail + '"]'), k; if (a) { a.classList.add("rd"); } k = document.querySelectorAll(".sf .rd").length; $(".sf-t").textContent = k + " of " + document.querySelectorAll(".sf a").length + " opened. A ribbon marks them."; } });

  /* ---------- account windows ---------- */
  function form(title, body, go, from, o) {
    var d = K.dialog("<h2>" + title + '</h2><form class="df" novalidate>' + body + '<p class="fm" role="alert" hidden></p><div class="dl-b"><button type="submit" class="btn ' + (o && o.bad ? "red" : "green") + '">' + (o && o.go || "Save") + "</button></div></form>", from), f = $("form", d), m = $(".fm", f), b = $("[type=submit]", f), txt = b.textContent;
    f.onsubmit = function (e) {
      e.preventDefault(); m.hidden = true; b.disabled = true; b.textContent = "One moment…";
      Promise.resolve(go(f, d)).then(function (j) { if (j && !j.ok) { if (j.status === 401 && j.error === "signed_out") { K.oops(j); return; } m.textContent = j.error || "We couldn’t save that. Please try again."; m.hidden = false; } }, function () { m.textContent = "We couldn’t reach the server. Check your internet and try again."; m.hidden = false; }).then(function () { b.disabled = false; b.textContent = txt; });
    };
    return d;
  }
  function pw(id, name, label, auto) { return '<label for="' + id + '">' + label + '</label><input id="' + id + '" name="' + name + '" type="password" autocomplete="' + auto + '" required>'; }
  function seg(name, L, v) { return '<div class="sg">' + L.map(function (x) { return '<label><input type="radio" name="' + name + '" value="' + x[0] + '"' + ((v || "") === x[0] ? " checked" : "") + "><span>" + x[1] + "</span></label>"; }).join("") + "</div>"; }
  function val(f, n) { var r = f.querySelector('[name="' + n + '"]:checked'); return r ? r.value : ""; }
  var DO = {
    home: function () { change(); },
    out: function (b) { signOut(b); },
    name: function () { edit("name", "Your name", 'name="name" autocomplete="name" maxlength="80"', D.user.name, function (v) { D.user.name = v; NAME = K.first(D.user); if (me) { greet(me); } }); },
    phone: function () { edit("phone", "Phone or WhatsApp, with the country code", 'name="phone" type="tel" autocomplete="tel" maxlength="30" placeholder="+49 151 2345 6789"', D.profile.phone, function (v) { D.profile.phone = v.replace(/[^0-9+() -]/g, ""); }); },
    email: function (b) {
      if (!D.user.verified) { var c = $("#confirm"); c.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" }); $("input", c).focus({ preventScroll: true }); return; }
      K.dialog('<h2>Your email</h2><p class="dl-p"><b translate="no">' + esc(D.user.email) + '</b> is confirmed. Your trips are matched to this address.</p><p class="dl-p">Need to change it? Write to us from this address at <a class="ja" href="mailto:support@lyamii.in">support@lyamii.in</a>, and we’ll move your trips too.</p>', b);
    },
    password: function (b) {
      if (!D.user.has_password) {
        if (!D.user.verified) { K.dialog('<h2>Password</h2><p class="dl-p">Confirm your email first. Then you can choose a password as a second way to sign in.</p>', b); return; }
        form("Choose a password", '<p class="dl-p">You can add a password as a second way in. We’ll email a link to <b translate="no">' + esc(D.user.email) + "</b>. It works once, for one hour.</p>", function (f, d) { return A.auth("forgot", { email: D.user.email }).then(function (j) { if (j.ok) { d.close(); K.toast("Link sent. Please check your email."); } return j; }); }, b, { go: "Email me the link" }); return;
      }
      form("Change your password", pw("fO", "cur", "Current password", "current-password") + pw("fW", "nw", "New password, at least 8 characters", "new-password") + '<p class="hn">Your other devices will be signed out.</p>', function (f, d) { return A.auth("password", { current: f.elements.cur.value, password: f.elements.nw.value }).then(function (j) { if (j.ok) { return A.load(true).then(function () { d.close(); K.toast("Your password is changed"); return j; }); } return j; }); }, b, { go: "Change password" });
    },
    "delete": function (b) {
      form("Delete your account?", '<p class="dl-p">This removes your profile, travel file, checklists, saved tours, tours and photos you added, comics shelf and notes straight away. It can’t be undone. If you’ve booked with us, we still keep the booking records the law asks for.</p><p class="dl-p"><a class="ja" href="api/profile.php?action=export" download>Download my data first</a></p>' + (D.user.has_password ? pw("fX", "p", "Your password", "current-password") : '<label for="fX">Type the word <b>delete</b></label><input id="fX" name="w" autocomplete="off" autocapitalize="off" required>'), function (f) {
        return A.auth("delete", D.user.has_password ? { password: f.elements.p.value } : { word: f.elements.w.value }).then(function (j) { if (j.ok) { A.wipe(); location.href = "login?gone=1"; } return j; });
      }, b, { go: "Delete my account", bad: true });
    }
  };
  function signOut(b) { b.disabled = true; Promise.all([window.LyPapers.flush(), styleFlush(), window.LyLive.flush(), window.LyPast.flush()]).then(A.signOut).then(function (ok) { if (!ok) { b.disabled = false; K.toast("We couldn’t sign you out. Check your internet and try again.", true); } }); }
  $("#jtOut").onclick = function () { signOut(this); };

  function place() { var n = $(".dyn"), b = $(".dy .bar"), w = $(".dyw"); if (!n) { return; } var m = ((when() / 6e4 + offset(me.h[3])) % 1440 + 1440) % 1440; n.style.left = b.getBoundingClientRect().left - w.getBoundingClientRect().left + b.offsetWidth * m / 1440 + "px"; }
  function theme(w) {
    var r = document.documentElement, s = r.style; r.classList.toggle("themed", !still); if (!w) { ["--al", "--ad", "--bl", "--btl", "--dl", "--f1", "--f2", "--f3"].forEach(function (k) { s.removeProperty(k); }); return; }
    var o = w.o.length > 2 ? w.o : w.o.length > 1 ? [w.o[0], w.o[1], w.o[0]] : [w.o[0], w.o[0], w.o[0]]; [["al", w.a], ["ad", w.k], ["bl", w.b], ["btl", w.t], ["dl", w.d], ["f1", o[0]], ["f2", o[1]], ["f3", o[2]]].forEach(function (x) { s.setProperty("--" + x[0], x[1]); });
  }


  /* ---------- the camera ---------- */
  var mode = "spin", cam = null, S = null, t0 = 0, dur = 1, A0, A1, last = 0, idle = 0, drag = null, wayT = 0, raf = 0, vis = true, flagT = 0, slow = 0;
  function nowMs() { return performance.now(); }
  function E3(k) { return k < 0 ? 0 : k > 1 ? 1 : k * k * k * (k * (k * 6 - 15) + 10); }
  function spinCam() { return small ? { lat: 14, d: 4.5, tilt: 0, ox: 0, oy: -.47 } : { lat: 16, d: 3.95, tilt: 0, ox: .42, oy: -.03 }; }
  var SPIN = spinCam();
  function homeCam(w) {
    var la = w.v[0], lo = w.v[1], ext = w.v[2]; if ((E.isles || E.off) && E.box) { var b = E.box; la = (b[2] + b[3]) / 2; lo = (b[0] + b[1]) / 2; ext = Math.max(b[3] - b[2], (b[1] - b[0]) * Math.cos(la * R)) * .9; }
    var x = Math.max(ext * R, .012), d = Math.max(.095, Math.min(3.2, x / ((small ? innerWidth / eh.offsetHeight * .66 : .37) * .5359 * 1.0))), tl = d < .9 ? 42 : d < 1.6 ? 32 : 14;
    return { lat: la, lon: lo, d: d, tilt: tl, ox: small ? 0 : .36, oy: small ? -.05 : -.09 };
  }
  function wayCam(w) {
    var a = vec(w.h[1], w.h[2]), b = vec(DEL[0], DEL[1]), m = [a[0] + b[0], a[1] + b[1], a[2] + b[2]], l = Math.hypot(m[0], m[1], m[2]) || 1, th = km([w.h[1], w.h[2]], DEL) / 6371;
    return { lat: Math.asin(m[2] / l) / R * .8, lon: Math.atan2(m[1], m[0]) / R, d: Math.max(small ? 3.1 : 1.9, Math.min(small ? 6.2 : 3.9, (small ? 2.95 : 1.5) + th * 1.5)), tilt: 0, ox: small ? 0 : .36, oy: small ? -.12 : -.02 };
  }
  function go(to, ms, m, f1) { A0 = { lat: cam.lat, lon: cam.lon, d: cam.d, tilt: cam.tilt, ox: cam.ox, oy: cam.oy, flag: S.flag, hd: S.hd, theme: S.theme, cl: S.cl }; A1 = Object.assign({}, to, f1); var dl = ((A1.lon - A0.lon) % 360 + 540) % 360 - 180; if (mode === "spin" && dl > 30) { dl -= 360; } A1.lon = A0.lon + dl; A1.far = Math.min(1.1, Math.abs(dl) / 160) * (A0.d < 2.5 ? 1.6 : .5); mode = m; t0 = nowMs(); dur = still ? 1 : ms; kick(); }
  function mixv(a, b, k) { return a + (b - a) * k; }
  function tick() {
    raf = 0; if (!E || E.flat) { return; }
    var n = nowMs(), dt = Math.min(60, n - last) / 1e3; last = n; S.t = when(); var busy = true, p;
    if (mode === "spin") { if (!drag) { cam.lon += (still ? 0 : idle || -7) * dt; idle *= Math.pow(.2, dt); if (Math.abs(idle) < 7) { idle = 0; } } S.T += dt; if (still) { busy = !!drag; } }
    else if (mode === "fly") {
      p = Math.min(1, (n - t0) / dur); var k = E3(p), kl = 1 - Math.pow(1 - p, 3.2), z = E3((p - .12) / .88), u = E3((p - .45) / .55); cam.lat = mixv(A0.lat, A1.lat, k); cam.lon = mixv(A0.lon, A1.lon, A0.d > 2.5 ? mixv(kl, k, .35) : k); cam.d = Math.exp(mixv(Math.log(A0.d), Math.log(A1.d), z)) + Math.sin(Math.PI * Math.min(1, p * 1.25)) * A1.far * (p < .8 ? 1 : 0); cam.tilt = mixv(A0.tilt, A1.tilt, u); cam.ox = mixv(A0.ox, A1.ox, k); cam.oy = mixv(A0.oy, A1.oy, k);
      S.hd = mixv(A0.hd, A1.hd, E3((p - .5) / .4)); S.cl = mixv(A0.cl, A1.cl, z); S.T += dt; var q = still ? 1 : (n - t0 - dur * .78) / 1700; S.flag = mixv(A0.flag, A1.flag, Math.max(0, Math.min(1, q))); S.theme = mixv(A0.theme, A1.theme, E3((n - t0 - dur * .62) / 1500 + (still ? 2 : 0))); S.lift = 1;
      if (p >= 1 && (q >= 1 || still)) { mode = "rest"; flagT = n; wayT = n; }
    } else { S.T += dt; var r = (n - flagT) / 1e3; S.lift = still ? .25 : Math.max(.25, 1 - Math.max(0, r - 2.5) / 3); if (still || r > 5.6 && !(eh.dataset.at === "way" && r < 9)) { busy = false; } }
    E.draw(); line(n); pins(); if (busy && vis && !document.hidden) { raf = requestAnimationFrame(tick); }
    slow = dt > .034 && !still ? slow + 1 : Math.max(0, slow - 1); if (slow > 24) { slow = -60; E.lower(); }
  }
  function kick() { if (E && !E.flat && !raf && vis && !document.hidden) { last = nowMs(); raf = requestAnimationFrame(tick); } }
  document.addEventListener("visibilitychange", kick);
  /* the way to India: a ribbon in the flag's colours, rising off the ground and over the horizon */
  function line(n) {
    if (!me || me.c === "IN" || S.flag < .99 || E.flat) { svg.innerHTML = ""; return; }
    var a = vec(me.h[1], me.h[2]), b = vec(DEL[0], DEL[1]), th = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))), sn = Math.sin(th), N = 90, up = Math.min(.24, .05 + th * .09), seg = [], g = still ? 1 : Math.min(1, (n - wayT) / 2200 + .02), c = [me.o[0], me.o[1] || me.o[0], me.o[2] || me.o[0]], o = "", h = "", pts = [];
    for (var i = 0; i <= N * g; i++) { var k = i / N, x = Math.sin((1 - k) * th) / sn, y = Math.sin(k * th) / sn, q = E.point([a[0] * x + b[0] * y, a[1] * x + b[1] * y, a[2] * x + b[2] * y], .0006 + Math.sin(k * Math.PI) * up); pts.push(q); }
    var cur = [], run = []; pts.forEach(function (p) { if (p[2] && isFinite(p[0])) { cur.push(p); } else if (cur.length) { run.push(cur); cur = []; } }); if (cur.length) { run.push(cur); }
    run.forEach(function (r) { if (r.length < 2) { return; } var d = "M" + r.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); h += '<path d="' + d + '" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="11" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="#fff" stroke-width="8.6" stroke-linecap="round"/>';
      [-2.35, 0, 2.35].forEach(function (f, j) { var e = "M" + r.map(function (p, i) { var A = r[Math.max(0, i - 1)], B = r[Math.min(r.length - 1, i + 1)], X = B[0] - A[0], Y = B[1] - A[1], L = Math.hypot(X, Y) || 1; return (p[0] - Y / L * f).toFixed(1) + " " + (p[1] + X / L * f).toFixed(1); }).join("L"); o += '<path d="' + e + '" fill="none" stroke="' + c[j] + '" stroke-width="2.5"/>'; }); });
    svg.innerHTML = h + o;
  }
  function put(el, g, on, dx, dy) { var q = E.point(vec(g[0], g[1]), .0008), s = on && q[2]; el.classList.toggle("on", !!s); if (s) { var w = el.offsetWidth, l = small && q[0] + dx + w > innerWidth - 10; el.style.setProperty("--px", l ? w + 9 + "px" : "-24px"); el.style.transform = "translate(" + (l ? q[0] - w - 17 : q[0] + dx).toFixed(1) + "px," + (q[1] - 15).toFixed(1) + "px)"; } }
  function pins() { if (E.flat) { return; } var on = me && S.flag > .95; put(pA, me ? [me.h[1], me.h[2]] : [0, 0], on, 16, 0); put(pB, DEL, on && eh.dataset.at === "way", 16, 0); }


  /* ---------- choosing ---------- */
  function flat() {
    if (!me) { $(".eh-or span").textContent = ""; }
    if (!E.world || me && !E.cloth) { return; }
    var c = cv.getContext("2d"), d = Math.min(2, devicePixelRatio || 1), w = cv.width = cv.offsetWidth * d, h = cv.height = cv.offsetHeight * d; c.fillStyle = "#061226"; c.fillRect(0, 0, w, h);
    if (!me) { var q = Math.max(w / 2, h) / 1024 * (small ? .62 : 1), iw = 2048 * q; c.globalAlpha = .9; c.drawImage(E.world, (w - iw) * (small ? .6 : .5), small ? h - iw / 2 : (h - iw / 2) / 2, iw, iw / 2); return; }
    var b = E.box, k = Math.max(.2, Math.cos(me.v[0] * R)), side = (small ? w * .66 : h * .62) / Math.max(me.v[2] * 1.1, .1), cx = small ? w / 2 : w * .69, cy = small ? h * .5 : h * .52, X = function (l) { return cx + (((l - me.v[1]) % 360 + 540) % 360 - 180) * k * side; }, Y = function (l) { return cy - (l - me.v[0]) * side; };
    c.imageSmoothingQuality = "high"; c.filter = "brightness(1.45) saturate(1.05)"; [-1, 0, 1].forEach(function (z) { var x0 = cx + (-180 + z * 360 - me.v[1]) * k * side; c.drawImage(E.world, x0, Y(90), 360 * k * side, 180 * side); });
    if (E.near && me.r) { c.drawImage(E.near, X(me.v[1]) - (me.r[1] - me.r[0]) / 2 * k * side, Y(me.r[3]), (me.r[1] - me.r[0]) * k * side, (me.r[3] - me.r[2]) * side); } c.filter = "none";
    var bx = (b[1] - b[0]) * k * side; c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 40 * d; c.shadowOffsetY = 12 * d; c.drawImage(E.cloth, cx + (b[0] - me.v[1]) * k * side, Y(b[3]), bx, (b[3] - b[2]) * side);
  }
  function show(a) { eh.dataset.at = a; ask.inert = a !== "ask"; hom.inert = a === "ask" || a === "load"; hom.classList.toggle("way", a === "way"); $("#way").textContent = a === "way" ? "Back home" : "See my way to India"; }
  function greet(w) {
    hom.querySelector("h1").innerHTML = esc(hello(w.c)) + ", " + K.own(NAME); pA.textContent = w.h[0];
    $(".eh-s", hom).textContent = w.c === "IN" ? "Home is India, the best place to start." : w.h[0] + " to Delhi is " + Math.round(km([w.h[1], w.h[2]], DEL)).toLocaleString("en-GB") + " km, as the crow flies.";
    clocks(); $("#tkt").innerHTML = ticket(); var hb = $(".hm"); hb.hidden = false; hb.innerHTML = '<img src="' + flagOf(w.c) + '" alt="" width="28" height="21"><span>' + esc(w.n) + "</span>"; hb.setAttribute("aria-label", "Home country: " + w.n + ". Change"); hb.onclick = change;
  }
  function clocks() { if (!me) { return; } $(".ck").innerHTML = '<div><dt><img src="' + flagOf(me.c) + '" alt="" width="24" height="18">' + esc(me.h[0]) + "</dt><dd>" + clock(me.h[3]) + "</dd></div>" + (me.c === "IN" ? "" : '<div><dt><img src="' + flagOf("IN") + '" alt="" width="24" height="18">India</dt><dd>' + clock("Asia/Kolkata") + "</dd></div>"); }
  setInterval(function () { clocks(); }, 20000);
  function keep(w) { A.set("lyamii-home", { a: w.a, b: w.b, t: w.t, d: w.d, k: w.k, o: w.o }); }
  function settle(w, quiet) { me = w; theme(w); keep(w); show("home"); greet(w); draw(); say.textContent = quiet ? "" : "Home is set to " + w.n; if (!quiet) { var h = hom.querySelector("h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); } $("#way").hidden = w.c === "IN" || !E || E.flat; }
  function homeLook(c) { return { flag: 1, hd: 1, theme: 1, cl: c.d < .16 ? 0 : c.d < .25 ? .12 : c.d < .5 ? .6 : .85 }; }
  /* the guest picks a country: fly there, then colour the page */
  function pick(w) {
    close(); inp.blur(); say.textContent = "Flying to " + w.n; svg.innerHTML = ""; ask.inert = true; var had = me; me = null; $(".eh-or span").textContent = "Or turn the Earth and tap it.";
    A.post("country", { code: w.c, name: w.n }).then(function (j) { if (!j.ok) { K.oops(j); } else { D.profile.country = w.n; D.profile.country_code = w.c; } }, function () { K.oops(); });
    if (!E) { settle(w); return; }
    S.flag = had ? 0 : S.flag; E.dress(w.c, w).then(function () { if (E.flat) { settle(w); flat(); return; } me = w; pA.textContent = w.h[0]; var c = homeCam(w); go(c, 4300, "fly", homeLook(c)); if (still) { settle(w); } else { setTimeout(function () { settle(w); }, 2700); } }).catch(function () { settle(w); });
  }
  function change() { scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }); me = null; svg.innerHTML = ""; show("ask"); inp.value = ""; if (E && E.flat) { flat(); } else if (E) { go(Object.assign({ lon: cam.lon }, SPIN), 2200, "fly", { flag: 0, hd: 0, theme: 0, cl: 1 }); back(); } $("#no").textContent = "Keep it as it is"; setTimeout(function () { inp.focus({ preventScroll: true }); }, 500); }
  function back() { var c = function () { if (eh.dataset.at !== "ask") { return; } if (mode === "rest") { mode = "spin"; kick(); } else { setTimeout(c, 120); } }; setTimeout(c, 400); }
  function way() { var w = eh.dataset.at !== "way", c = w ? wayCam(me) : homeCam(me); show(w ? "way" : "home"); if (w) { wayT = nowMs(); } go(c, 3200, "fly", w ? { flag: 1, hd: 0, theme: 1, cl: .8 } : homeLook(c)); }
  $("#chg").onclick = change; $("#way").onclick = way;
  $("#no").onclick = function () { var w = known(); if (w && $("#no").textContent !== "Not now") { me = w; land(w, 1200); settle(w); } else { mn.scrollIntoView({ behavior: still ? "auto" : "smooth" }); } };
  function known() { var p = D.profile, q = clean(p.country); return W.filter(function (w) { return p.country_code ? w.c === p.country_code : q && w.z.indexOf(q) > -1; })[0] || null; }
  function land(w, ms) { if (!E) { return; } S.flag = 0; E.dress(w.c, w).then(function () { if (E.flat) { flat(); return; } var c = homeCam(w); if (ms < 3000) { Object.assign(cam, c, { d: Math.min(3.6, c.d * 1.7) }); S.theme = 1; } go(c, ms, "fly", homeLook(c)); }).catch(function () {}); }
  var hits = [], at = -1;
  function close() { ul.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); at = -1; }
  function list() {
    var q = clean(inp.value.trim()); hits = W.filter(function (w) { return !q || w.z.some(function (x) { return x.indexOf(q) === 0; }); }).concat(q ? W.filter(function (w) { return !w.z.some(function (x) { return x.indexOf(q) === 0; }) && w.z.some(function (x) { return x.indexOf(" " + q) > 0; }); }) : []).slice(0, q ? 8 : 300); at = q && hits.length ? 0 : -1;
    ul.innerHTML = hits.length ? hits.map(function (w, i) { return '<li role="option" id="o' + i + '" aria-selected="' + (i === at) + '"><img loading="lazy" src="' + flagOf(w.c) + '" alt="">' + esc(w.n) + (w.own && w.own !== w.n ? "<small>" + esc(w.own) + "</small>" : "<small></small>") + "</li>"; }).join("") : '<li class="no">No country found. Check the spelling, or turn the Earth and tap it.</li>'; ul.hidden = false; inp.setAttribute("aria-expanded", "true"); mark();
  }
  function mark() { [].forEach.call(ul.children, function (l, i) { l.setAttribute("aria-selected", i === at); }); if (at >= 0) { inp.setAttribute("aria-activedescendant", "o" + at); ul.children[at].scrollIntoView({ block: "nearest" }); } else { inp.removeAttribute("aria-activedescendant"); } }
  inp.addEventListener("input", list); inp.addEventListener("click", function () { if (ul.hidden) { list(); } });
  inp.addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (ul.hidden) { list(); } at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; mark(); } else if (e.key === "Enter" && hits[at]) { e.preventDefault(); pick(hits[at]); } else if (e.key === "Escape") { close(); } });
  ul.addEventListener("pointerdown", function (e) { e.preventDefault(); }); ul.addEventListener("click", function (e) { var l = e.target.closest("li[id]"); if (l) { pick(hits[+l.id.slice(1)]); } }); inp.addEventListener("blur", function () { setTimeout(close, 120); });
  /* turn it by hand; a tap picks the country under the finger */
  eh.addEventListener("pointerdown", function (e) { if (!E || e.target !== cv || mode !== "spin" || eh.dataset.at !== "ask" || E.flat) { return; } drag = { x: e.clientX, y: e.clientY, lon: cam.lon, lat: cam.lat, m: 0, t: e.timeStamp, lx: e.clientX, v: 0 }; cv.setPointerCapture(e.pointerId); kick(); });
  eh.addEventListener("pointermove", function (e) { if (!drag) { return; } var k = 100 / eh.offsetHeight * cam.d / 3; drag.v = (drag.lx - e.clientX) * k / Math.max(8, e.timeStamp - drag.t) * 1e3; drag.t = e.timeStamp; drag.lx = e.clientX; drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); cam.lon = drag.lon - (e.clientX - drag.x) * k; cam.lat = Math.max(-55, Math.min(65, drag.lat + (e.clientY - drag.y) * k)); });
  eh.addEventListener("pointerup", function (e) { var d = drag; drag = null; if (!d) { return; } if (d.m > 7) { idle = Math.max(-160, Math.min(160, d.v)); return; } var b = cv.getBoundingClientRect(), g = E.pick(e.clientX - b.left, e.clientY - b.top), w = g && find(g); if (w) { pick(w); } }); eh.addEventListener("pointercancel", function () { drag = null; });
  function find(g) { if (!ids) { return null; } var x = Math.floor((g[1] + 180) / 360 * 2048), y = Math.floor((90 - g[0]) / 180 * 1024), r, i; for (r = 0; r < 7; r++) { for (var a = 0; a < (r ? 16 : 1); a++) { i = ids.data[(Math.max(0, Math.min(1023, Math.round(y + r * Math.sin(a * .3927)))) * 2048 + (Math.round(x + r * Math.cos(a * .3927)) + 2048) % 2048) * 4]; if (i) { return W.byId[i - 1]; } } } return null; }


  /* stamps land, books slide onto the shelf and the day fills in, once, when they come into view */
  var seen = {}, live = null; function wake() {
    if (still || !("IntersectionObserver" in window)) { return; } if (live) { live.disconnect(); }
    live = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seen[e.target.id] = 1; e.target.classList.remove("tf-pre"); e.target.classList.add("tf-go"); live.unobserve(e.target); } }); }, { threshold: .25 });
    ["day", "passport", "comics"].forEach(function (i) { var s = document.getElementById(i); if (s && !seen[i]) { s.classList.add("tf-pre"); live.observe(s); } });
  }

  /* ---------- start: colours first, then the guest's own page, then the Earth ---------- */
  var kept = A.get("lyamii-home", null); if (kept && kept.o && kept.k) { theme(kept); }
  function fail() { mn.textContent = " "; show("load"); var w = $(".eh-w0"); w.innerHTML = "<h1>We couldn’t open your profile</h1><p class=\"eh-s\">Nothing is lost. Check your internet and try again, or write to support@lyamii.in if it keeps happening.</p><p class=\"jn-do\"><button type=\"button\" class=\"btn green\">Try again</button></p>"; $("button", w).onclick = function () { location.reload(); }; w.setAttribute("role", "alert"); }
  function fresh() { return A.load(true).then(function (j) { if (!j) { K.oops({ status: 401 }); return; } D = j; G = K.trips(D); NAME = K.first(D.user); if (me) { greet(me); } draw(); }); }
  var world = fetch(BASE + "world.json").then(function (r) { return r.json(); });
  A.load().then(function (j) {
    if (!j) { var h = location.hash.slice(1); location.replace("login?next=" + encodeURIComponent("profile" + (VIEW.indexOf(h) > -1 || INSIDE[h] !== undefined ? "#" + h : ""))); return; }
    try { var nx = sessionStorage.getItem("lyamii-next"); sessionStorage.removeItem("lyamii-next"); if (nx && !location.hash) { history.replaceState(null, "", "#" + nx); } } catch (e) {}   /* back from Google sign-in */
    D = j; G = K.trips(D); K.syncPass(D); NAME = K.first(D.user); rail.classList.remove("wait"); draw();
    if (D.note === "password_removed") { K.dialog("<h2>Your account is safer now</h2><p class=\"dl-p\">Google has confirmed this is your email. A password was set on this account before anyone had confirmed the address, so we removed it. You can sign in with Google as you just did, or choose a new password under Account.</p>"); }
    return world.then(function (B) {
      W = B.slice().sort(function (a, b) { return a.n.localeCompare(b.n); }); W.byId = B;
      W.forEach(function (w) { w.g = [w.f[0], w.f[1], w.s]; try { w.own = new Intl.DisplayNames([lang(w.c)], { type: "region" }).of(w.c); } catch (e) {} w.z = [w.n, w.own || "", w.c === "US" ? "usa" : ""].concat((ALSO[w.c] || "").split(" ")).filter(Boolean).map(clean); });
      var w = known(); if (w) { if (!D.profile.country_code) { A.post("country", { code: w.c, name: w.n }).catch(function () {}); D.profile.country_code = w.c; } settle(w, true); } else { theme(null); show("ask"); }
    }).catch(function () { show("ask"); $(".eh-or span").textContent = "The list of countries didn’t load. Please refresh to try again."; }).then(function () { if (location.hash.length > 1) { route(false); } later(earth); });
  }, fail);
  function later(f) { var g = function () { if ("requestIdleCallback" in window) { requestIdleCallback(f, { timeout: 2500 }); } else { setTimeout(f, 350); } }; if (document.readyState === "complete") { g(); } else { addEventListener("load", g); } }
  function earth() {
    var data = navigator.connection && navigator.connection.saveData;
    K.script("js/earth.js?v=1").then(function () { return begin(Q.has("flat") || data || K.soft()); }).catch(function () { var c = cv.cloneNode(); cv.replaceWith(c); cv = c; return begin(true); }).catch(function () {
      E = null; $(".eh-or span").textContent = "The Earth didn’t load, but you can still type your country.";
    });
    var i = new Image(); i.onload = function () { var c = document.createElement("canvas"); c.width = 2048; c.height = 1024; var x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); ids = x.getImageData(0, 0, 2048, 1024); }; i.src = BASE + "ids.png";
  }
  function begin(plain) {
    var e = LyamiiEarth.make(cv, { base: BASE, small: small, flat: plain });
    return e.load().then(function () {
      E = e; cam = E.cam; S = E.s; Object.assign(cam, SPIN, { lon: 40 }); cv.classList.add("in"); $("#way").hidden = !me || me.c === "IN" || E.flat;
      if (E.flat) { flat(); if (me) { land(me, 1); } return; }
      cv.addEventListener("webglcontextlost", function (x) { x.preventDefault(); if (raf) { cancelAnimationFrame(raf); } raf = 0; E = null; svg.innerHTML = ""; cv.classList.remove("in"); pA.classList.remove("on"); pB.classList.remove("on"); $("#way").hidden = true; });
      E.size(); last = nowMs(); if (me) { var seen = false; try { seen = sessionStorage.getItem("ly-flew") === me.c; sessionStorage.setItem("ly-flew", me.c); } catch (x) {} land(me, seen ? 1500 : 4300); } kick();
    });
  }
  addEventListener("resize", function () { small = innerWidth < 901; SPIN = spinCam(); if (E && E.flat) { flat(); } else if (E) { E.size(); if (me && mode === "rest") { Object.assign(cam, eh.dataset.at === "way" ? wayCam(me) : homeCam(me)); } flagT = nowMs(); kick(); } place(); });
  if ("IntersectionObserver" in window) { new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) { kick(); } }).observe(eh); }
})();
