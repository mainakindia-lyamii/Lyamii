/* The team's page for adding and changing guests' trips. Every rule is checked again on the server. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, gate = $("#gate"), desk = $("#desk"), MAIL = "", DATA = null, DAYS = [], dirty = false, OPEN = null, find = "";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function api(a, body) { return fetch("api/team.php?action=" + a, { method: body ? "POST" : "GET", cache: "no-store", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Lyamii-Team": "1" }, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().then(function (j) { j.status = r.status; return j; }); }).catch(function () { return { ok: false, status: 0, error: "We couldn’t reach the server. Check your internet and try again." }; }); }
  function date(s, n) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2] + (n || 0)); }
  function fmt(s, o, n) { return date(s, n).toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" }); }
  function good(s) { return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(date(s)); }
  var ts = 0; function say(t) { $("#say").textContent = t; clearTimeout(ts); ts = setTimeout(function () { $("#say").textContent = ""; }, 4200); }
  function err(f, t) { var m = $(".fm", f); m.textContent = t || ""; m.hidden = !t; if (t) { m.scrollIntoView({ block: "nearest" }); } }
  addEventListener("beforeunload", function (e) { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

  /* ---------- getting in ---------- */
  function door(h, p, form, go) {
    gate.hidden = false; desk.hidden = true; $("#out").hidden = true; gate.innerHTML = "<h1>" + h + '</h1><p class="lead">' + p + "</p><form novalidate>" + form + '<p class="fm" role="alert" hidden></p></form>'; var f = $("form", gate), b = $("[type=submit]", f), i = $("input", f); if (i) { i.focus(); }
    f.onsubmit = function (e) { e.preventDefault(); err(f, ""); b.disabled = true; go(f).then(function (j) { b.disabled = false; if (j && !j.ok) { err(f, j.error); } }); };
  }
  var PW = '<div><label for="gp">Team password</label><input id="gp" type="password" autocomplete="current-password" required></div>', CODE = '<div><label for="gc">Six-digit code</label><input id="gc" class="code" inputmode="numeric" autocomplete="one-time-code" maxlength="7" required></div>';
  function signIn() {
    door("Lyamii team", dirty ? "You were signed out after a quiet spell. Sign in again and your unsaved trip is still here." : "Add and change guests’ trips.", PW + '<button class="b g" type="submit">Sign in</button><button type="button" class="ln">Forgotten the team password?</button>', function (f) { return api("login", { password: $("#gp").value }).then(function (j) { if (j.ok) { if (j.in) { enter(); } else { second(); } } return j; }); });
    $(".ln", gate).onclick = function () { start(true); };
  }
  function second() { door("Check the Lyamii mailbox", "We’ve sent a six-digit code to <b>" + esc(MAIL) + "</b>. It works for 30 minutes.", CODE + '<label class="ck"><input type="checkbox" id="gt">Skip the code on this device for 30 days</label><button class="b g" type="submit">Open the team page</button>', function () { return api("verify", { code: $("#gc").value, trust: $("#gt").checked }).then(function (j) { if (j.ok) { enter(); } else if (j.status === 401) { signIn(); err($("form", gate), j.error); return null; } return j; }); }); }
  function start(again) {
    door(again ? "Choose a new team password" : "Set up the team page", "First we make sure it’s you. We’ll send a code to <b>" + esc(MAIL) + "</b>." + (again ? " Everyone signed in now will be signed out." : ""), '<button class="b g" type="submit">Send the code</button>' + (again ? '<button type="button" class="ln">Back to sign in</button>' : ""), function () { return api("code", {}).then(function (j) { if (j.ok) { choose(); } return j; }); });
    if (again) { $(".ln", gate).onclick = signIn; }
  }
  function choose() { door("Choose the team password", "The code is in <b>" + esc(MAIL) + "</b>. If it hasn’t arrived after a few minutes, open the file <b>private/team-code.txt</b> in Hostinger’s File Manager.", CODE + '<div><label for="gn">New team password</label><input id="gn" type="password" autocomplete="new-password" required><span class="hn">At least 12 characters. A short sentence works well. Share it only with people who manage trips.</span></div><button class="b g" type="submit">Save and open</button>', function () { return api("setup", { code: $("#gc").value, password: $("#gn").value }).then(function (j) { if (j.ok) { enter(); } return j; }); }); }
  function enter() { if (OPEN && desk.innerHTML) { show(); say("Signed in. Your trip is still here."); return Promise.resolve(); } return load(); }
  function show() { gate.hidden = true; gate.innerHTML = ""; desk.hidden = false; $("#out").hidden = false; }
  $("#out").onclick = function () { if (dirty && !confirm("Leave without saving this trip?")) { return; } dirty = false; api("logout", {}).then(function (j) { if (!j.ok) { say(j.error); return; } OPEN = null; DATA = null; desk.innerHTML = ""; signIn(); }); };

  /* ---------- the list ---------- */
  function load(note) { return api("trips", {}).then(function (j) { if (j.status === 401) { signIn(); return; } if (!j.ok) { show(); desk.innerHTML = '<h1>We couldn’t open the trips</h1><p class="lead">' + esc(j.error) + '</p><p><button type="button" class="b g">Try again</button></p>'; $(".b", desk).onclick = function () { load(); }; return; } DATA = j; list(note); }); }
  var SAY = { confirmed: "Guest can see it", unconfirmed: "Guest hasn’t confirmed their email yet", none: "No account with this email yet" };
  function rows() {
    var q = find.trim().toLowerCase(), G = [["live", "Travelling now"], ["upcoming", "Coming up"], ["broken", "Needs fixing"], ["past", "Finished"]], hit = 0;
    var h = G.map(function (g) {
      var L = DATA.trips.filter(function (x) { return (x.good ? x.trip.status : "broken") === g[0] && (!q || (x.email + " " + x.trip.title + " " + x.trip.id).toLowerCase().indexOf(q) > -1); }); L.sort(function (a, b) { return (a.trip.start < b.trip.start ? -1 : 1) * (g[0] === "past" ? -1 : 1); }); hit += L.length; if (!L.length) { return ""; }
      return '<section class="gp"><h2>' + g[1] + '</h2><ul class="ls">' + L.map(function (x) { var t = x.trip, i = DATA.trips.indexOf(x); return "<li><div><b>" + esc(t.title || "Trip without a name") + "</b><small>" + (good(t.start) && good(t.end) ? fmt(t.start) + " to " + fmt(t.end) : "Dates are missing") + ", " + esc(t.id || "no booking number") + '</small></div><div><small>' + esc(x.email || "No email") + '</small><small class="st ' + x.guest + (g[0] === "broken" ? " nf" : "") + '">' + (g[0] === "broken" ? "Guest can’t see it. Open and fill in what’s missing" : SAY[x.guest]) + '</small></div><div class="ac"><button type="button" class="b" data-e="' + i + '" aria-label="Open ' + esc(t.title) + '">Open</button><button type="button" class="b" data-c="' + i + '" aria-label="Copy ' + esc(t.title) + ' for another guest">Copy</button></div></li>'; }).join("") + "</ul></section>";
    }).join("");
    $("#rows").innerHTML = h || '<p class="empty">' + (q ? "No trip matches “" + esc(find) + "”." : "No trips yet. Add the first one, and the guest sees it as soon as they sign in with the same email.") + "</p>";
  }
  function list(note) {
    OPEN = null; dirty = false; show(); find = "";
    desk.innerHTML = '<div class="hd"><h1>Trips</h1><button type="button" class="b g" id="new"' + (DATA.broken ? " disabled" : "") + ">Add a trip</button></div>" + (DATA.broken ? '<p class="warn"><b>The trips file has a typing mistake, so nothing can be changed here.</b><br>Open private/trips.json in Hostinger’s File Manager and fix it, or put back the newest file from private/backups. ' + esc(DATA.broken) + "</p>" : "") + (note || "") + (DATA.trips.length > 6 ? '<div class="find"><label for="q">Find a trip</label><input id="q" type="search" placeholder="Name, email or booking number"></div>' : "") + '<div id="rows"></div>';
    rows(); $("#new").onclick = function () { edit(null); }; if ($("#q")) { $("#q").oninput = function () { find = this.value; rows(); }; }
    $("#rows").onclick = function (e) { var b = e.target.closest("[data-e],[data-c]"); if (!b) { return; } if (b.dataset.e) { edit(DATA.trips[+b.dataset.e]); } else { var x = JSON.parse(JSON.stringify(DATA.trips[+b.dataset.c])); edit({ copy: true, email: "", trip: Object.assign(x.trip, { id: "", payment: "", note: "" }) }); } };
    if (note) { wireDone(); } scrollTo(0, 0);
  }

  /* ---------- the form ---------- */
  function box(id, label, val, o) { o = o || {}; return "<div" + (o.all ? ' class="all"' : "") + '><label for="' + id + '">' + label + "</label>" + (o.area ? '<textarea id="' + id + '" maxlength="' + o.max + '" rows="' + (o.rows || 3) + '">' + esc(val) + "</textarea>" : '<input id="' + id + '" type="' + (o.type || "text") + '" value="' + esc(val) + '"' + (o.max ? ' maxlength="' + o.max + '"' : "") + (o.more || "") + ' autocomplete="off">') + (o.hint ? '<span class="hn">' + o.hint + "</span>" : "") + "</div>"; }
  function edit(x) {
    OPEN = x || { trip: {} }; var t = OPEN.trip, g = t.guide || {}, isNew = !OPEN.key; DAYS = []; (t.days || []).forEach(function (d) { var i = Math.max(1, d.day) - 1, o = DAYS[i], j = function (a, b, s) { return a && b && a !== b ? a + s + b : a || b || ""; }; DAYS[i] = o ? { title: j(o.title, d.title, ", "), place: o.place || d.place || "", plan: j(o.plan, d.plan, " ") } : { title: d.title || "", place: d.place || "", plan: d.plan || "" }; });   /* two entries for one day are joined, not lost */
    if (OPEN.copy) { t.start = t.end = ""; OPEN.len = DAYS.length; }
    var tours = (window.LY_TOURS || []).slice().sort(function (a, b) { return a.t.localeCompare(b.t); }), cur = String(t.tour || "").replace(/\.html$/, ""), known = tours.some(function (y) { return y.id === cur; });
    desk.innerHTML = '<button type="button" class="ln" id="back">All trips</button><h1>' + (isNew ? OPEN.copy ? "Copy for another guest" : "Add a trip" : esc(t.title || "Trip")) + '</h1><form class="tf" novalidate><fieldset><legend>Guest and dates</legend><div class="gd">' +
      box("email", "Guest’s email", OPEN.email, { type: "email", max: 160, hint: "The one they booked with. They see the trip after confirming this address.", more: ' inputmode="email" autocapitalize="off" spellcheck="false"' }) + box("title", "Trip name", t.title, { max: 120, hint: "Guests see this as the title. Example: Golden Triangle and Varanasi" }) +
      box("start", "First day", t.start, { type: "date" }) + box("end", "Last day", t.end, { type: "date" }) + box("travellers", "Travellers", t.travellers || 2, { type: "number", more: ' min="1" max="99" inputmode="numeric"' }) +
      '<div><label for="tour">Tour on our website</label><select id="tour"><option value="">None, made for this guest</option>' + (cur && !known ? '<option value="' + esc(cur) + '" selected>' + esc(cur) + "</option>" : "") + tours.map(function (y) { return '<option value="' + y.id + '"' + (y.id === cur ? " selected" : "") + ">" + esc(y.t) + "</option>"; }).join("") + '</select><span class="hn">Used for the photo and the link.</span></div>' +
      '</div></fieldset><fieldset><legend>Day by day</legend><div id="days"></div></fieldset><fieldset><legend>Route on the map</legend><div class="gd">' + box("route", "Places in order, with commas between", (t.route || []).join(", "), { all: 1, max: 800, hint: '<span id="rh"></span>' }) + "</div></fieldset>" +
      '<fieldset><legend>Useful for the guest</legend><div class="gd">' + box("gn", "Guide’s name", g.name, { max: 80 }) + box("gt", "Guide’s phone", g.phone, { type: "tel", max: 30, hint: "With the country code, like +91 98765 43210" }) + box("payment", "Payment", t.payment, { max: 80, more: ' list="pays"', hint: "Just the stage. Never type card numbers." }) + '<datalist id="pays"><option value="Deposit received"><option value="Balance due 30 days before you travel"><option value="Paid in full"></datalist>' +
      box("id", "Booking number", t.id, { max: 40, more: isNew ? ' placeholder="' + esc(DATA.next) + '"' : " readonly", hint: isNew ? "Leave empty and we’ll use " + esc(DATA.next) + "." : "This can’t change, because the guest’s checklist and notes belong to it." }) + box("note", "Note to the guest", t.note, { all: 1, area: 1, max: 400, hint: "Example: Your driver meets you at arrivals with a Lyamii sign. Please don’t write passport numbers here." }) +
      '</div></fieldset><p class="fm" role="alert" hidden></p></form><datalist id="pls">' + Object.keys(window.LY_PLACES || {}).sort().map(function (p) { return '<option value="' + esc(p) + '">'; }).join("") + '</datalist><div class="bar"><div class="w"><button type="button" class="b g" id="save">Save trip</button><button type="button" class="b" id="can">Cancel</button>' + (isNew ? "" : '<button type="button" class="b r" id="del">Delete</button>') + "</div></div>";
    show(); scrollTo(0, 0); dirty = !!OPEN.copy; var f = $("form", desk), auto = !(t.route || []).length || (t.route || []).join() === fromDays().join();
    function fromDays() { var r = []; DAYS.forEach(function (d) { if (d && d.place && r[r.length - 1] !== d.place) { r.push(d.place); } }); return r; }
    function rt() { return $("#route").value.split(/[,\n]/).map(function (s) { return s.trim(); }).filter(Boolean); }
    function hint() { var r = rt(), no = r.filter(function (p) { return !window.lyPlace(p); }); $("#rh").textContent = no.length ? "Not on our map yet: " + no.join(", ") + ". Check the spelling. If it’s right, the guest still sees it in the plan." : r.length ? "All of these are on the map." : "Filled in from the days above."; }
    function days() {
      var s = $("#start").value, e = $("#end").value, n = good(s) && good(e) ? Math.round((date(e) - date(s)) / 864e5) + 1 : 0;
      if (n < 1 || n > 121) { $("#days").innerHTML = '<p class="hn" style="font-size:16px;margin:0">Choose the first and last day, and a line for each day appears here.' + (OPEN.len ? " The copied plan has " + OPEN.len + " days." : "") + "</p>"; return; }
      var lost = DAYS.slice(n).filter(function (d) { return d && (d.title || d.plan); }).length;
      $("#days").innerHTML = (lost ? '<p class="warn" style="margin:0 0 18px">The trip is now shorter. The last ' + lost + (lost === 1 ? " day" : " days") + " of the plan won’t be saved.</p>" : "") + '<ol class="dy">' + Array.from({ length: n }, function (_, i) { var d = DAYS[i] || {}, w = "Day " + (i + 1) + ", "; return "<li><time>" + fmt(s, { weekday: "short", day: "numeric", month: "short" }, i) + "<small>Day " + (i + 1) + '</small></time><input data-i="' + i + '" data-k="place" list="pls" maxlength="80" aria-label="' + w + 'place" placeholder="Place" value="' + esc(d.place) + '"><input data-i="' + i + '" data-k="title" maxlength="120" aria-label="' + w + 'title" placeholder="Title, like Old and New Delhi" value="' + esc(d.title) + '"><textarea data-i="' + i + '" data-k="plan" maxlength="600" rows="2" aria-label="' + w + 'plan" placeholder="What happens this day">' + esc(d.plan) + "</textarea></li>"; }).join("") + "</ol>";
    }
    days(); hint();
    f.oninput = function (e) {
      dirty = true; var i = e.target, b = i.closest("div,li"), x2 = i.nextElementSibling; i.removeAttribute("aria-invalid"); i.removeAttribute("aria-describedby"); if (x2 && x2.className === "er") { x2.remove(); }
      if (i.dataset.k) { (DAYS[+i.dataset.i] = DAYS[+i.dataset.i] || { title: "", place: "", plan: "" })[i.dataset.k] = i.value; if (i.dataset.k === "place" && auto) { $("#route").value = fromDays().join(", "); hint(); } }
      if (i.id === "route") { auto = !i.value.trim(); hint(); }
    };
    $("#start").onchange = function () { var e = $("#end"); if (good(this.value)) { e.min = this.value; if (OPEN.len && !e.value) { var d = date(this.value, OPEN.len - 1); e.value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); } } days(); }; $("#end").onchange = days;
    $("#tour").onchange = function () { var v = this.value, y = tours.filter(function (z) { return z.id === v; })[0]; if (!y) { return; } if (!$("#title").value.trim()) { $("#title").value = y.t; $("#title").dispatchEvent(new Event("input", { bubbles: true })); } if (!rt().length) { $("#route").value = y.r.join(", "); auto = true; hint(); } };
    function leave() { if (dirty && !confirm("Leave without saving this trip?")) { return; } dirty = false; load(); } $("#back").onclick = $("#can").onclick = leave; f.onsubmit = function (e) { e.preventDefault(); };
    $("#save").onclick = function () {
      var b = this, s = $("#start").value, e = $("#end").value, n = good(s) && good(e) ? Math.round((date(e) - date(s)) / 864e5) + 1 : 0, v = function (i) { return $("#" + i).value.trim(); }; f.querySelectorAll(".er").forEach(function (x3) { x3.remove(); }); f.querySelectorAll("[aria-invalid]").forEach(function (x3) { x3.removeAttribute("aria-invalid"); }); err(f, ""); b.disabled = true; b.textContent = "Saving…";
      var trip = { id: v("id"), email: v("email"), title: v("title"), tour: v("tour"), start: s, end: e, travellers: +v("travellers") || 1, route: rt(), payment: v("payment"), note: v("note"), guide: { name: v("gn"), phone: v("gt") }, days: Array.from({ length: Math.max(0, Math.min(121, n)) }, function (_, i) { return DAYS[i] || {}; }) };
      api("save", { key: OPEN.key || "", trip: trip }).then(function (j) {
        b.disabled = false; b.textContent = "Save trip"; if (j.status === 401) { signIn(); return; }
        if (!j.ok) { var F = j.fields || {}, one = null; Object.keys(F).forEach(function (k) { var i = $("#" + k); if (!i) { return; } i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", "er-" + k); i.insertAdjacentHTML("afterend", '<span class="er" id="er-' + k + '">' + esc(F[k]) + "</span>"); one = one || i; }); if (one) { one.focus(); } err(f, j.error); return; }
        dirty = false; load(saved(trip));
      });
    };
    if ($("#del")) { $("#del").onclick = function () {
      var d = document.createElement("dialog"); d.setAttribute("aria-label", "Delete this trip"); d.innerHTML = "<h2>Delete this trip?</h2><p>" + esc(t.title) + " disappears from the guest’s account straight away. A copy stays in private/backups on Hostinger.</p><div class=\"rw\"><button type=\"button\" class=\"b\">Keep it</button><button type=\"button\" class=\"b r\">Delete trip</button></div>"; document.body.appendChild(d); d.showModal(); d.onclose = function () { d.remove(); }; var k = d.querySelectorAll(".b"); k[0].onclick = function () { d.close(); };
      k[1].onclick = function () { k[1].disabled = true; api("delete", { key: OPEN.key }).then(function (j) { d.close(); if (j.status === 401) { signIn(); return; } if (!j.ok) { err(f, j.error); return; } dirty = false; load(); say("Trip deleted"); }); };
    }; }
  }
  /* a message the team can send to the guest */
  function saved(t) {
    var text = "Hello,\n\nYour trip " + t.title + " (" + fmt(t.start) + " to " + fmt(t.end) + ") is now on your own Lyamii page:\n" + DATA.site.replace(/\/$/, "") + "/my-tour\n\nPlease sign in or create a free account with this email address: " + t.email + "\nWe’ll send you a short code to confirm it’s yours. Then you can see your plan day by day, tick off your checklist and save the plan for offline.\n\nWarm wishes,\nLyamii";
    return '<section class="done"><h2>Saved</h2><p>' + esc(t.title) + " is ready for the guest. You can send them this message.</p><textarea aria-label=\"Message for the guest\" readonly>" + esc(text) + '</textarea><div class="rw"><button type="button" class="b" id="cp">Copy message</button><a class="b" id="em" href="mailto:' + encodeURIComponent(t.email) + "?subject=" + encodeURIComponent("Your trip with Lyamii") + "&amp;body=" + encodeURIComponent(text) + '">Write an email</a></div></section>';
  }
  function wireDone() { var c = $("#cp"); c.onclick = function () { var a = $(".done textarea"); (navigator.clipboard ? navigator.clipboard.writeText(a.value) : Promise.reject()).catch(function () { a.select(); document.execCommand("copy"); }).then(function () { say("Message copied"); }); }; }

  api("state").then(function (j) { if (!j.ok) { gate.innerHTML = '<h1>The team page didn’t open</h1><p class="lead">' + esc(j.error) + '</p><p><button type="button" class="b g" onclick="location.reload()">Try again</button></p>'; return; } MAIL = j.mailbox; if (j.in) { load(); } else if (j.ready) { signIn(); } else { start(false); } });
})();
