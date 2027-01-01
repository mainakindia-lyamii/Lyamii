/* Previous tours, the guest's own part: adding a tour, photos, stories and sharing. Works on the map page in js/journeys.js.
   Photos are made smaller on the guest's device before they travel, and redrawn on the server so hidden data is left out. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, esc = K.esc, own = K.own, M = null, U = {}, busy = 0, MAX = 60;
  var ASK = [["*meal", "What did you eat that you still talk about?", "The dish, and where you had it"], ["*person", "Who would you like to meet again?", "Your guide, a driver, someone on a train"], ["*surprise", "What did nobody warn you about?", "The good and the not so good"], ["*tip", "What would you tell a friend who’s going?", "One thing you wish you’d known"]];
  function $(s, r) { return (r || M.box).querySelector(s); }
  function all(s, r) { return [].slice.call((r || M.box).querySelectorAll(s)); }
  function post(a, b) { return A.send("api/journey.php?action=" + a, b).catch(function () { return { ok: false, status: 0, error: "We can’t reach our server. Check your internet and try again." }; }); }
  function lost(r) { if (r.status === 401) { K.oops(r, "profile#previous"); return true; } return false; }

  /* ---------- under the map: photos, story, sharing ---------- */
  function page(j) {
    var t = j.t, v = M.O.view, n = M.pics(t).length, h = "", st = M.note(t, "*story");
    if (v) {
      if (n) { h += '<section class="jy" id="jyP"><h3>Photos</h3>' + grid(t) + "</section>"; }
      var Q = ASK.filter(function (q) { return M.note(t, q[0]); }); if (st || Q.length) { h += '<section class="jy jy-r"><h3>' + own(M.O.name) + "’s story</h3>" + (st ? '<div class="jy-t" translate="no">' + st.split(/\n+/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" : "") + (Q.length ? '<dl class="jy-qa">' + Q.map(function (q) { return "<div><dt>" + q[1] + '</dt><dd translate="no">' + esc(M.note(t, q[0])) + "</dd></div>"; }).join("") + "</dl>" : "") + "</section>"; } return h;
    }
    return '<section class="jy" id="jyP"><header><div><h3 tabindex="-1">All your photos</h3><p>Only you can see them until you share this tour. We remove hidden details, such as where a photo was taken.</p></div><label class="btn green jm-up">Add photos<input type="file" accept="image/*" multiple data-up=""></label></header><div class="jy-gw">' + grid(t) + "</div></section>" +
      '<section class="jy" id="jyW"><header><div><h3 tabindex="-1">Your story</h3><p>One line or ten pages, it’s yours. We save it while you type.</p></div></header><div class="jy-w">' + M.field(t, "*story", "Tell it the way you’d tell a friend", "The first morning, the longest drive, the day nothing went to plan…", 4000, 9) + "<div>" + ASK.map(function (q) { return M.field(t, q[0], q[1], q[2], 600, 1); }).join("") + "</div></div></section>" +
      '<section class="jy" id="jyS">' + sharing(t) + "</section>";
  }
  function grid(t) {
    var L = M.pics(t), W = U[t.id] || []; if (!L.length && !W.length) { return '<label class="jy-0 jm-up"><b>Nothing here yet</b><span>Pick as many photos as you like, or drop them on this page. There’s room for ' + MAX + '.</span><input type="file" accept="image/*" multiple data-up=""></label>'; }
    return '<div class="jy-g">' + L.map(function (p) { var r = p.w / p.h, c = p.caption || p.place; return '<button type="button" data-ph="' + p.id + '" style="--r:' + r.toFixed(3) + '" aria-label="Open photo' + (c ? ": " + esc(c) : "") + '"><img src="' + M.src(p, 1) + '" alt="" loading="lazy">' + (c ? '<span translate="no">' + esc(c) + "</span>" : "") + "</button>"; }).join("") +
      W.map(function (u, i) { return '<div class="up' + (u.bad ? " bad" : "") + '" style="--r:' + (u.r || 1.3) + '">' + (u.url ? '<img src="' + u.url + '" alt="">' : "") + "<p>" + (u.bad ? esc(u.bad) + '<br><button type="button" class="lk" data-again="' + i + '">' + (u.blob || u.file && !u.dead ? "Try again" : "OK") + "</button>" : "On its way…") + "</p></div>"; }).join("") + "</div>";
  }
  function redraw(t) { var j = M.trip(), g = M.box && $(".jy-gw"); if (j && j.t.id === t.id) { if (g) { g.innerHTML = grid(t); } if (M.asking >= 0) { askDraw(j, M.asking); } } }

  /* ---------- uploading: two at a time, each one shown as it goes ---------- */
  function small(file) {
    function draw(im, w, h) { var k = Math.min(1, 2048 / Math.max(w, h)), c = document.createElement("canvas"), x; c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); return new Promise(function (ok, no) { (function pack(q) { c.toBlob(function (b) { if (!b) { no(); } else if (b.size > 1.8e6 && q > .5) { pack(q - .12); } else { ok({ blob: b, r: +(w / h).toFixed(3) }); } }, "image/jpeg", q); })(.86); }); }
    function tag() { return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(file); i.onload = function () { draw(i, i.naturalWidth, i.naturalHeight).then(ok, no); URL.revokeObjectURL(u); }; i.onerror = function () { URL.revokeObjectURL(u); no(); }; i.src = u; }); }
    return window.createImageBitmap ? createImageBitmap(file, { imageOrientation: "from-image" }).then(function (b) { return draw(b, b.width, b.height).then(function (r) { if (b.close) { b.close(); } return r; }); }).catch(tag) : tag();
  }
  function add(t, place, files, front) {
    var L = [].slice.call(files).filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name); }), room; if (!L.length) { K.toast("Please choose photos (JPG, PNG or WebP).", true); return; }
    U[t.id] = U[t.id] || []; room = MAX - M.pics(t).length - U[t.id].length; if (L.length > room) { K.toast(room > 0 ? "There’s space for " + K.n(room, "more photo") + " in this tour. We’ll add the first " + room + "." : "This tour already has " + MAX + " photos. Remove one to add another.", true); L = L.slice(0, Math.max(0, room)); }
    L.forEach(function (f) { U[t.id].push({ file: f, place: place, t: t, front: !!front }); }); redraw(t); next(t);
  }
  function lead(t, place) { M.pics(t, place).forEach(function (p) { p.front = false; }); }
  function next(t) {
    var Q = U[t.id] || [], u = Q.filter(function (x) { return !x.on && !x.bad; })[0]; if (!u || busy >= 2) { return; } u.on = true; busy++; next(t);
    (u.blob ? Promise.resolve(u) : small(u.file)).then(function (r) {
      u.blob = r.blob; u.r = r.r; u.url = u.url || URL.createObjectURL(r.blob); redraw(t); var f = new FormData(); f.append("csrf", A.csrf()); f.append("trip", t.id); f.append("place", u.place); if (u.front) { f.append("front", "1"); } f.append("photo", r.blob, "photo.jpg");
      return fetch("api/journey.php?action=upload", { method: "POST", credentials: "same-origin", body: f }).then(function (x) { return x.json().then(function (j) { j.status = x.status; return j; }, function () { return { ok: false, error: x.status === 413 ? "Too large for our server." : "It didn’t arrive." }; }); }, function () { return { ok: false, error: "No connection." }; });
    }, function () { u.dead = true; return { ok: false, error: "This browser can’t open that photo. Try a JPG." }; }).then(function (r) {
      busy--; u.on = false; if (r.ok) { Q.splice(Q.indexOf(u), 1); URL.revokeObjectURL(u.url); var D = M.D; if (r.photo.front) { lead(t, r.photo.place); } (D.photos[t.id] = D.photos[t.id] || []).push(r.photo); redraw(t); if (M.asking >= 0) { M.photos(t); } if (!Q.some(function (x) { return !x.bad; })) { M.photos(t); if (M.asking < 0) { K.toast("Saved with this tour"); } } }
      else { lost(r); u.bad = r.error || "It didn’t arrive."; if (r.full) { u.dead = true; u.blob = null; } redraw(t); if (!Q.some(function (x) { return !x.bad; })) { M.photos(t); } } next(t);
    });
  }
  addEventListener("beforeunload", function (e) { if (busy) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- one photo for each stop, asked for one at a time ---------- */
  var HINT = ["It doesn’t have to be your best one. Pick the one you’d show a friend first.", "A street, a meal, a face. Anything that brings it back.", "The blurry one with a good story counts too.", "Is there one with all of you in it?", "Maybe the view from your window, or the walk after dinner.", "Somewhere you stayed longer than you meant to?"];
  function waiting(t, place) { return (U[t.id] || []).filter(function (u) { return u.place === place && u.front; }).pop(); }
  function has(t, place) { var u = waiting(t, place); return M.pics(t, place).length || u && !u.bad; }
  function after(j, i) { for (var k = i + 1; k < j.s.length; k++) { if (!has(j.t, j.s[k].p)) { return k; } } return -1; }   /* skipping never goes round in circles */
  function strip(j, i) { return j.s.map(function (s, k) { var u = waiting(j.t, s.p), p = M.pics(j.t, s.p)[0], im = u && u.url || p && M.src(p, 1); return '<li><button type="button" data-ask="' + k + '"' + (k === i ? ' aria-current="step"' : "") + ' aria-label="' + esc(s.p) + (im ? ", photo added" : ", no photo yet") + '">' + (im ? '<img src="' + im + '" alt="">' : k + 1) + "</button></li>"; }).join(""); }
  function slot(j, i) {
    var t = j.t, s = j.s[i], u = waiting(t, s.p), p = M.pics(t, s.p)[0], im = u ? u.url : p && M.src(p), pick = '<input type="file" accept="image/*" data-front data-up="' + esc(s.p) + '">';
    if (u && u.bad) { return '<div class="ja-0 bad"><b>' + esc(u.bad) + '</b><button type="button" class="btn soft" data-again="' + U[t.id].indexOf(u) + '">' + (u.blob || !u.dead ? "Try again" : "Choose another") + "</button></div>"; }
    if (!im && !u) { return '<label class="ja-0 jm-up">' + M.CAM + "<b>Choose a photo</b>" + pick + "</label>"; }
    return '<figure class="ja-1">' + (im ? '<img src="' + im + '" alt="Your photo of ' + esc(s.p) + '">' : "") + (u ? "<figcaption>On its way…</figcaption>" : '<label class="btn soft jm-up">Swap it' + pick + "</label>") + "</figure>";
  }
  function onward(j, i) { var n = after(j, i), got = has(j.t, j.s[i].p); return '<button type="button" class="btn ' + (got ? "green" : "soft") + '" data-ask="' + n + '">' + (got && n < 0 ? "All done" : got ? "Next: " + esc(j.s[n].p) : "Skip " + esc(j.s[i].p)) + "</button>"; }
  function askPanel(j, i) {
    if (i < 0) {
      var no = M.bare(j).filter(function (s) { return !has(j.t, s.p); }).length, n = j.s.length - no;
      return '<button type="button" class="jm-back" data-cancel><span aria-hidden="true">←</span> Back to the tour</button><h2 tabindex="-1">' + (!no ? "Your whole road, in your own photos" : n ? K.n(n, "stop") + " done, " + no + " to go" : "No photos yet") + '</h2><p class="jm-p">' + (!no ? "Travel it once more and watch them come up at each stop." : "The rest can wait. Empty stops keep a small camera on the map, so you’ll find them again.") + '</p><ol class="ja-f">' + strip(j, -1) + '</ol><p class="jm-b">' + (j.r.length > 1 && n ? '<button type="button" class="btn green" data-play>Travel it again</button>' : "") + (no ? '<button type="button" class="btn ' + (n ? "soft" : "green") + '" data-ask="' + after(j, -1) + '">' + (n ? "Add another" : "Add one") + '</button>' : "") + '<button type="button" class="btn soft" data-to="jyW">Write your story</button></p>';
    }
    var s = j.s[i], got = has(j.t, s.p);
    return '<button type="button" class="jm-back" data-cancel><span aria-hidden="true">←</span> Back to the tour</button><ol class="ja-f" aria-label="Your stops">' + strip(j, i) + '</ol><h2 tabindex="-1">Which photo takes you back to <span translate="no">' + esc(s.p) + '</span>?</h2><p class="jm-p">' + HINT[i % HINT.length] + '</p><div class="ja-s">' + slot(j, i) + '</div><div class="ja-w"' + (got ? "" : " hidden") + ">" + M.field(j.t, s.p, "What was going on here?", "One line is plenty", 600, 2) + '</div><p class="jm-b ja-b">' + onward(j, i) + "</p>";
  }
  /* a photo arrived or was chosen: refresh the picture, not the line the guest may be typing */
  function askDraw(j, i) { var s = $(".ja-s"); if (!s) { return; } s.innerHTML = slot(j, i); $(".ja-f").innerHTML = strip(j, i); $(".ja-b").innerHTML = onward(j, i); var w = $(".ja-w"); if (w.hidden && has(j.t, j.s[i].p)) { w.hidden = false; all("textarea", w).forEach(M.grow); } }

  /* ---------- one photo, large ---------- */
  function look(id, from) {
    var t = M.trip().t, L = M.pics(t), i = L.map(function (p) { return p.id; }).indexOf(id), v = M.O.view, d, dirty = false; if (i < 0) { return; } d = K.dialog('<h2 class="vh">Photo</h2><div class="jq"></div>', from); d.classList.add("jq-d"); var b = d.querySelector(".jq");
    function keep() { if (!dirty || v) { return; } dirty = false; var p = L[i], c = $("#jqC", d).value.trim(), pl = $("#jqP", d).value, was = [p.caption, p.place]; p.caption = c; p.place = pl; if (was[1] !== pl) { p.front = false; } post("photo", { id: p.id, caption: c, place: pl, front: p.front }).then(function (r) { if (!r.ok) { p.caption = was[0]; p.place = was[1]; if (!lost(r)) { K.toast(r.error || "That change didn’t save. Please try again.", true); } } redraw(t); M.photos(t); }); }
    function draw(f) {
      var p = L[i]; b.innerHTML = '<figure><img src="' + M.src(p) + '" width="' + p.w + '" height="' + p.h + '" alt="' + esc(p.caption || p.place) + '"></figure><div class="jq-b">' + (L.length > 1 ? '<div class="jq-n"><button type="button" class="btn soft" data-n="-1" aria-label="Photo before">←</button><span>' + (i + 1) + " of " + L.length + '</span><button type="button" class="btn soft" data-n="1" aria-label="Next photo">→</button></div>' : "") +
        (v ? (p.caption || p.place ? '<p translate="no">' + (p.caption ? "<b>" + esc(p.caption) + "</b> " : "") + esc(p.place) + "</p>" : "") : '<div class="jq-f"><label for="jqC">Caption</label><input id="jqC" maxlength="200" value="' + esc(p.caption) + '" placeholder="What was going on here?" translate="no"><label for="jqP">Where was this?</label><select id="jqP" translate="no"><option value="">No place in particular</option>' + M.trip().s.map(function (s) { return '<option value="' + esc(s.p) + '"' + (s.p === p.place ? " selected" : "") + ">" + esc(s.p) + "</option>"; }).join("") + '</select></div><p class="jq-l">' + (p.place && M.pics(t, p.place)[0] !== p ? '<button type="button" class="lk" data-front>Use on the map</button>' : "") + '<a class="lk" href="' + M.src(p) + '&dl=1" download="lyamii-photo.jpg">Download</a><button type="button" class="lk" data-rm>Delete photo</button></p>') + "</div>"; if (f) { var x = b.querySelector('[data-n="' + f + '"]'); if (x) { x.focus(); } }
    }
    draw(); function step(n) { keep(); i = (i + n + L.length) % L.length; draw(n); }
    d.addEventListener("input", function () { dirty = true; }); d.addEventListener("close", keep); d.addEventListener("keydown", function (e) { if (/INPUT|SELECT/.test(e.target.tagName)) { if (e.key === "Enter" && e.target.id === "jqC") { d.close(); } return; } if (L.length > 1 && e.key === "ArrowLeft") { step(-1); } if (L.length > 1 && e.key === "ArrowRight") { step(1); } });
    d.addEventListener("click", function (e) {
      var x = e.target.closest("button"); if (!x) { return; } if (x.dataset.n) { step(+x.dataset.n); }
      if ("front" in x.dataset) { keep(); var q = L[i]; lead(t, q.place); q.front = true; post("photo", { id: q.id, caption: q.caption, place: q.place, front: true }).then(function (r) { if (!r.ok && !lost(r)) { q.front = false; K.toast(r.error || "That didn’t save. Please try again.", true); } M.photos(t); redraw(t); }); K.toast("This photo is now on the map for " + q.place); draw(); }
      if ("rm" in x.dataset) { if (!x.dataset.sure) { x.dataset.sure = 1; x.textContent = "Sure? It can’t come back"; return; } x.disabled = true; dirty = false; var p = L[i]; post("unphoto", { id: p.id }).then(function (r) { if (!r.ok) { x.disabled = false; if (!lost(r)) { K.toast(r.error || "We couldn’t delete it. Please try again.", true); } return; } M.D.photos[t.id] = L = L.filter(function (q) { return q !== p; }); redraw(t); M.photos(t); if (!L.length) { d.close(); return; } i = i % L.length; draw(); }); }
    });
  }

  /* ---------- sharing ---------- */
  function url(s) { return location.origin + "/journey?t=" + s.token; }
  function sharing(t) {
    var s = M.D.shares[t.id], h = '<header><div><h3 tabindex="-1">Share this tour</h3><p>' + (s ? "Your page is open to anyone who has this link." : "One page with your map, your photos and your story. You decide who gets the link.") + "</p></div></header>";
    if (!M.D.user.verified) { return h + '<p class="jm-w"><a href="#confirm">Confirm your email</a> and you can make a link right away.</p>'; }
    if (!s) { return h + '<p class="jm-b"><button type="button" class="btn green" data-link>Make a link</button><button type="button" class="btn soft" data-pic>Make a picture</button></p><p class="jy-s">People see your first name and the month you travelled. Never your surname, email, exact dates or booking.</p>'; }
    return h + '<div class="jy-l"><input readonly value="' + esc(url(s)) + '" aria-label="Your link" translate="no"><button type="button" class="btn green" data-copy>Copy link</button></div><p class="jm-b"><a class="btn soft" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("My trip with Lyamii: " + url(s)) + '">WhatsApp</a><a class="btn soft" href="mailto:?subject=' + encodeURIComponent("My trip with Lyamii") + "&body=" + encodeURIComponent("Here’s my trip on a map, with photos: " + url(s)) + '">Email</a>' + (navigator.share ? '<button type="button" class="btn soft" data-more>More ways</button>' : "") + '<button type="button" class="btn soft" data-pic>Make a picture</button><a class="btn soft" target="_blank" href="journey?t=' + s.token + '">See the page</a></p>' +
      '<div class="jy-c"><label><input type="checkbox" data-opt="notes"' + (s.notes ? " checked" : "") + '><span><b>Let people read my story</b>Without it they see the map and the photos.</span></label><label><input type="checkbox" data-opt="lyamii"' + (s.lyamii ? " checked" : "") + '><span><b>Lyamii may show this tour too</b>We may use this tour, its photos and my first name on our website and social media. Changed your mind? Untick it and we’ll take them down.</span></label></div><p class="jm-e"><button type="button" class="lk" data-off>Close the page</button></p>';
  }
  function share(t, o, say, b) {
    if (b) { b.disabled = true; } return post("share", Object.assign({ trip: t.id }, o)).then(function (r) { if (b) { b.disabled = false; } if (!r.ok) { if (!lost(r)) { K.toast(r.error || "That didn’t work. Please try again.", true); } var x = $("#jyS"); if (x) { x.innerHTML = sharing(t); } return; }
      if (r.share) { M.D.shares[t.id] = r.share; } else { delete M.D.shares[t.id]; } var e = $("#jyS"), j = M.trip(); if (e && j && j.t.id === t.id) { var k = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.opt : ""; e.innerHTML = sharing(t); var n = k ? $('[data-opt="' + k + '"]', e) : $("button", e); if (n) { n.focus({ preventScroll: true }); } } K.toast(say); });
  }
  function copy(text) { return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject(); }

  /* ---------- the form for a tour done with us earlier ---------- */
  var MON = "January February March April May June July August September October November December".split(" ");
  function blank() { return { id: "", tour: null, made: false, title: "", y: "", m: "", days: "", exact: false, start: "", end: "", route: [], who: 2, guide: "", booking: "", q: "" }; }
  function start(f) { f.j = lines(f); M.form(f); }
  function lines(f) { return M.journey({ id: "new", own: true, title: f.title, tour: f.tour ? f.tour.id : "", route: f.route.slice(), days: [], start: "2020-01-01", end: "2020-01-01", nights: 0, travellers: 1 }, 0); }
  function edit(t) { var f = blank(), x = K.tour(t.tour); Object.assign(f, { id: t.id, tour: x, made: !x, title: t.title, y: t.start.slice(0, 4), m: +t.start.slice(5, 7), days: t.nights + 1, exact: !t.rough, start: t.start, end: t.end, route: t.route.slice(), who: t.travellers, guide: t.guide.name, booking: t.booking || "" }); start(f); }
  function form(f) {
    var y = new Date().getFullYear(), Y = [], i; for (i = y; i >= 2000; i--) { Y.push(i); }
    return '<button type="button" class="jm-back" data-cancel><span aria-hidden="true">←</span> Back</button><h2 tabindex="-1">' + (f.id ? "Change this tour" : "Which trip shall we put on the map?") + '</h2><form class="jf" novalidate><div id="jfT">' + tourPart(f) + '</div><div class="jf-r"' + (f.tour || f.made ? "" : " hidden") + '>' +
      '<fieldset><legend>When did you go?</legend><div class="jf-2" data-w="rough"' + (f.exact ? " hidden" : "") + '><div><label for="jfM">Month</label><select id="jfM"><option value="">Month</option>' + MON.map(function (m, k) { return '<option value="' + (k + 1) + '"' + (+f.m === k + 1 ? " selected" : "") + ">" + m + "</option>"; }).join("") + '</select></div><div><label for="jfY">Year</label><select id="jfY"><option value="">Year</option>' + Y.map(function (k) { return "<option" + (+f.y === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select></div><div class="all"><label for="jfD">How many days?</label><input id="jfD" type="number" inputmode="numeric" min="1" max="120" value="' + esc(f.days) + '"></div></div>' +
      '<div class="jf-2" data-w="exact"' + (f.exact ? "" : " hidden") + '><div><label for="jfS">First day</label><input id="jfS" type="date" value="' + esc(f.start) + '"></div><div><label for="jfE">Last day</label><input id="jfE" type="date" value="' + esc(f.end) + '"></div></div><p class="er" data-e="when" role="alert" hidden></p><button type="button" class="lk" data-exact>' + (f.exact ? "I only remember the month" : "I still know the exact days") + "</button></fieldset>" +
      '<fieldset><legend>Which way did you go?</legend><p class="jf-h">Add, remove or move places until the line on the map is the road you took.</p><ol id="jfL">' + stops(f) + '</ol><div class="jf-a"><input id="jfN" list="jfPl" maxlength="60" placeholder="Add a place" aria-label="Add a place" autocomplete="off"><button type="button" class="btn soft" data-put>Add</button></div><datalist id="jfPl">' + Object.keys(window.LY_PLACES || {}).sort().map(function (p) { return '<option value="' + esc(p) + '">'; }).join("") + '</datalist><p class="jf-h" id="jfW" role="status"></p><p class="er" data-e="route" role="alert" hidden></p></fieldset>' +
      '<fieldset><legend>Who came along?</legend><div class="jf-2"><div><label for="jfG">How many of you?</label><input id="jfG" type="number" inputmode="numeric" min="1" max="99" value="' + esc(f.who) + '"></div><div><label for="jfU">Your guide’s name</label><input id="jfU" maxlength="80" value="' + esc(f.guide) + '" translate="no"></div><div class="all"><label for="jfB">Booking number <small>if you still have it</small></label><input id="jfB" maxlength="40" value="' + esc(f.booking) + '" translate="no" autocapitalize="characters"></div></div></fieldset>' +
      '<p class="er" data-e="form" role="alert" hidden></p><p class="jm-b"><button type="submit" class="btn green">' + (f.id ? "Save changes" : "Save this tour") + "</button></p>" + (f.id ? "" : '<p class="jf-h">Next, we’ll ask you for a photo of each stop. The Lyamii team gets the details above, to match them with our records. Your photos and notes stay private.</p>') + "</div></form>";
  }
  function row(x) { return '<img src="images/tours/card/' + esc(x.id) + '.webp" alt="" width="64" height="48" loading="lazy"><span><b>' + esc(x.t) + "</b><small>" + esc(K.uniq(x.r).slice(0, 4).join(", ")) + "</small></span>"; }
  function tourPart(f) {
    if (f.tour) { return '<div class="jf-t">' + row(f.tour) + '<button type="button" class="lk" data-other>Change</button></div>'; }
    if (f.made) { return '<label for="jfX">What do you call this trip?</label><input id="jfX" maxlength="120" value="' + esc(f.title) + '" placeholder="Our first India trip" translate="no"><p class="er" data-e="title" role="alert" hidden></p><button type="button" class="lk" data-other>Pick one of our tours instead</button>'; }
    return '<label for="jfQ">Where did we take you?</label><input id="jfQ" type="search" placeholder="Type a place, such as Jaipur" autocomplete="off" value="' + esc(f.q) + '"><p class="jf-h">We’ve renamed a few tours since, so try a place rather than a title.</p><ul class="jf-o">' + found(f) + "</ul>";
  }
  function found(f) {
    var q = f.q.toLowerCase().split(/\s+/).filter(Boolean), L = (window.LY_TOURS || []).filter(function (x) { var s = (x.t + " " + x.c + " " + x.r.join(" ")).toLowerCase(); return q.every(function (w) { return s.indexOf(w) > -1; }); });
    return L.slice(0, q.length ? 6 : 4).map(function (x) { return '<li><button type="button" data-tour="' + esc(x.id) + '">' + row(x) + "</button></li>"; }).join("") + (q.length && !L.length ? '<li class="jf-h">We don’t have a tour through there. Choose the line below and add the places yourself.</li>' : "") + '<li><button type="button" data-made><i aria-hidden="true">+</i><span><b>It was made just for us</b><small>Give it a name and add the places</small></span></button></li>';
  }
  function stops(f) { return f.route.map(function (p, i) { return '<li><b translate="no">' + esc(p) + '</b><button type="button" data-mv="' + i + '" data-by="-1" aria-label="Move ' + esc(p) + ' earlier"' + (i ? "" : " disabled") + '>↑</button><button type="button" data-mv="' + i + '" data-by="1" aria-label="Move ' + esc(p) + ' later"' + (i < f.route.length - 1 ? "" : " disabled") + '>↓</button><button type="button" data-cut="' + i + '" aria-label="Remove ' + esc(p) + '">✕</button></li>'; }).join(""); }
  function moved(f) { $("#jfL").innerHTML = stops(f); var no = K.uniq(f.route).filter(function (p) { return !window.lyPlace(p); }); $("#jfW").textContent = no.length ? "" + K.and(no) + " isn’t on our map yet. Check the spelling. If it’s right, leave it in and it stays in your list." : ""; err("route", ""); f.j = lines(f); M.preview(); }
  function err(k, m) { var e = $('[data-e="' + k + '"]'); if (e) { e.textContent = m || ""; e.hidden = !m; } }
  function put() { var f = M.F, i = $("#jfN"), v = i.value.trim().replace(/\s+/g, " "); if (!v) { i.focus(); return; } if (f.route.length >= 40) { err("route", "That’s as many places as we can draw."); return; } var known = Object.keys(window.LY_PLACES || {}).filter(function (p) { return p.toLowerCase() === v.toLowerCase(); })[0]; v.split(/\s*,\s*/).filter(Boolean).forEach(function (x) { f.route.push(known || x.charAt(0).toUpperCase() + x.slice(1)); }); i.value = ""; moved(f); i.focus(); }
  function hold(f) { var v = function (i) { var e = $(i); return e ? e.value.trim() : ""; }; if (!$("#jfM")) { return; } if ($("#jfX")) { f.title = v("#jfX"); } f.m = v("#jfM"); f.y = v("#jfY"); f.days = v("#jfD"); f.start = v("#jfS"); f.end = v("#jfE"); f.who = v("#jfG"); f.guide = v("#jfU"); f.booking = v("#jfB"); }
  function choose(f) { $("#jfT").innerHTML = tourPart(f); $(".jf-r").hidden = !(f.tour || f.made); $("#jfD").value = f.days; moved(f); }
  function submit(e) {
    e.preventDefault(); var f = M.F, b = $(".jf [type=submit]"), bad = {}, d; if (!f || b.disabled) { return; } if ($("#jfN").value.trim()) { put(); } hold(f); if (f.tour) { f.title = f.title || f.tour.t; } ["title", "when", "route", "form"].forEach(function (k) { err(k, ""); });
    if (!f.title) { bad.title = "What shall we call this trip?"; } if (!f.route.length) { bad.route = "Add at least one place you stopped at."; } if (f.exact ? !f.start || !f.end : !f.m || !f.y) { bad.when = f.exact ? "Choose the first and the last day." : "Choose the month and year."; } else if (!f.exact && !(+f.days >= 1 && +f.days <= 120)) { bad.when = "Type how many days, from 1 to 120."; }
    function show(o) { Object.keys(o).forEach(function (k) { err(k, o[k]); }); var x = $(".jf .er:not([hidden])"); if (x) { x.scrollIntoView({ block: "center" }); } } if (Object.keys(bad).length) { show(bad); return; }
    d = { id: f.id, tour: { title: f.title, tour: f.tour ? f.tour.id : "", rough: !f.exact, start: f.exact ? f.start : f.y + "-" + ("0" + f.m).slice(-2), end: f.end, days: +f.days, route: f.route, travellers: +f.who || 1, guide: f.guide, booking: f.booking } }; b.disabled = true; b.textContent = "Saving…";
    post("add", d).then(function (r) {
      if (!r.ok) { b.disabled = false; b.textContent = f.id ? "Save changes" : "Save this tour"; if (lost(r)) { return; } var x = r.fields || {}, w = x.start || x.end || x.days, o = {}; if (x.title) { o.title = x.title; } if (x.route) { o.route = x.route; } if (w) { o.when = w; } if (!Object.keys(o).length) { o.form = r.error || "We couldn’t save it. Please try again."; } show(o); return; }
      var T = M.D.trips, i = T.map(function (t) { return t.id; }).indexOf(r.id); if (i > -1) { T[i] = r.trip; } else { T.push(r.trip); } T.sort(function (a, b_) { return a.start < b_.start ? -1 : 1; }); M.trips(r.id); if (!f.id && M.trip()) { M.ask(0); } K.toast(f.id ? "Saved" : "Your road is on the map");
    });
  }
  function drop(t, from) {
    var n = M.pics(t).length, d = K.dialog('<h2>Take this tour off your map?</h2><p class="dl-p"><b translate="no">' + esc(t.title) + "</b> goes, and so do its notes" + (n ? " and " + K.n(n, "photo") : "") + '. We can’t bring them back.</p><div class="dl-b"><button type="button" class="btn red">Remove it</button><button type="button" class="btn soft">Keep it</button></div>', from), b = d.querySelectorAll(".dl-b button"); b[1].onclick = function () { d.close(); };
    b[0].onclick = function () { b[0].disabled = true; post("remove", { trip: t.id }).then(function (r) { if (!r.ok) { b[0].disabled = false; if (!lost(r)) { K.toast(r.error || "We couldn’t remove it. Please try again.", true); } return; } var D = M.D; D.trips = D.trips.filter(function (x) { return x.id !== t.id; }); delete D.photos[t.id]; delete D.memories[t.id]; delete D.shares[t.id]; d.close(); M.trips(""); K.toast("Removed"); }); };
  }

  window.LyDiary = {
    bind: function (m) { M = m; }, page: page, form: form, ask: askPanel, add: function () { if (M.F && !M.F.id) { return; } start(blank()); },
    click: function (b, x) {
      var j = M.trip(), t = j && j.t, f = M.F; if ("ph" in x) { look(x.ph, b); return; } if (M.O.view) { return; }
      if ("add" in x) { start(blank()); } else if ("cancel" in x) { M.home(); } else if ("edit" in x) { edit(t); } else if ("drop" in x) { drop(t, b); } else if ("link" in x) { share(t, { on: true, notes: true }, "Your link is ready", b); }
      else if ("copy" in x) { copy(url(M.D.shares[t.id])).then(function () { K.toast("Link copied"); }, function () { var i = $(".jy-l input"); i.focus(); i.select(); K.toast("Press and hold the link to copy it."); }); } else if ("more" in x) { navigator.share({ title: t.title, text: "My trip with Lyamii", url: url(M.D.shares[t.id]) }).catch(function () {}); }
      else if ("off" in x) { share(t, { on: false }, "The page is closed. The old link no longer opens.", b); } else if ("pic" in x) { K.share(t, b, M.D.user); }
      else if (x.again) { var Q = U[t.id] || [], u = Q[+x.again]; if (u.blob || u.file && !u.dead) { u.bad = ""; redraw(t); next(t); } else { Q.splice(+x.again, 1); if (u.url) { URL.revokeObjectURL(u.url); } redraw(t); } }
      else if (f) {
        hold(f); if (x.tour) { f.tour = K.tour(x.tour); f.made = false; f.title = f.tour.t; f.route = f.tour.r.slice(); if (!f.days) { f.days = f.tour.d; } choose(f); $("#jfM").focus({ preventScroll: true }); } else if ("made" in x) { f.made = true; f.tour = null; if (!f.id) { f.title = ""; f.route = []; } choose(f); $("#jfX").focus(); } else if ("other" in x) { f.tour = null; f.made = false; choose(f); $("#jfQ").focus(); }
        else if ("exact" in x) { f.exact = !f.exact; all("[data-w]").forEach(function (e) { e.hidden = (e.dataset.w === "exact") !== f.exact; }); b.textContent = f.exact ? "I only remember the month" : "I still know the exact days"; err("when", ""); } else if ("put" in x) { put(); }
        else if (x.mv) { var i = +x.mv, n = i + +x.by, p = f.route.splice(i, 1)[0]; f.route.splice(n, 0, p); moved(f); var g = $('[data-mv="' + n + '"][data-by="' + x.by + '"]:not([disabled])') || $('[data-mv="' + n + '"]:not([disabled])'); if (g) { g.focus({ preventScroll: true }); } } else if (x.cut) { f.route.splice(+x.cut, 1); moved(f); $("#jfN").focus({ preventScroll: true }); }
      }
    },
    wire: function (box) {
      box.addEventListener("submit", function (e) { if (e.target.matches(".jf")) { submit(e); } });
      box.addEventListener("input", function (e) { if (e.target.id === "jfQ") { M.F.q = e.target.value; $(".jf-o").innerHTML = found(M.F); } });
      box.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.id === "jfN") { e.preventDefault(); put(); } else if (e.key === "Enter" && e.target.id === "jfQ") { e.preventDefault(); } });
      box.addEventListener("change", function (e) { var a = e.target, j = M.trip(); if (a.dataset.up !== undefined && a.files) { var L = [].slice.call(a.files); a.value = ""; if (L.length && j) { add(j.t, a.dataset.up, L, "front" in a.dataset); if (a.dataset.up && M.asking < 0) { K.toast("Adding " + K.n(L.length, "photo") + "…"); } } } if (a.dataset.opt && j) { var s = Object.assign({}, M.D.shares[j.t.id]); s[a.dataset.opt] = a.checked; share(j.t, { on: true, notes: s.notes, lyamii: s.lyamii }, a.dataset.opt === "lyamii" ? a.checked ? "Thank you. We’d love to show it." : "Done. We’ll take it down." : "Saved"); } });
      ["dragenter", "dragover"].forEach(function (n) { box.addEventListener(n, function (e) { var p = e.target.closest("#jyP"); if (p && !M.O.view && e.dataTransfer && [].indexOf.call(e.dataTransfer.types, "Files") > -1) { e.preventDefault(); p.classList.add("over"); } }); });
      ["dragleave", "drop"].forEach(function (n) { box.addEventListener(n, function (e) { var p = e.target.closest("#jyP"); if (!p || M.O.view) { return; } if (n === "drop") { e.preventDefault(); add(M.trip().t, "", e.dataTransfer.files); } else if (p.contains(e.relatedTarget)) { return; } p.classList.remove("over"); }); });
    }
  };
})();
