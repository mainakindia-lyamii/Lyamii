/* The travel file on My profile: seven papers the guest fills in once. Each one draws itself while they type.
   Everything is saved to the account by itself, encrypted on the server, and shown to nobody else. */
(function () {
  "use strict";
  var K = window.LyKit, A = window.LyAccount, esc = K.esc, still = matchMedia("(prefers-reduced-motion: reduce)").matches, SITE = "https://indianvisaonline.gov.in/earrival/";
  var root = null, V = null, D = null, C = {}, cur = "about", state = "", dirty = {}, timer = 0, chain = Promise.resolve(), was = {}, show = false;

  var PART = [["about", "About you"], ["passport", "Passport"], ["visa", "Visa"], ["flights", "Flights"], ["arrival", "Arrival card"], ["health", "Health"], ["help", "Emergency contact"]];
  var KIND = { evisa: "e-Visa", sticker: "Visa in passport", oci: "OCI card", none: "Not needed", later: "Not applied yet" };
  function $(s, r) { return (r || root).querySelector(s); }
  function all(s, r) { return [].slice.call((r || root).querySelectorAll(s)); }
  function has(p) { return Object.keys(V[p] || {}).length > 0; }

  /* ---------- dates: everything about landing is in India time ---------- */
  function day(s, o) { return s ? K.fmt(s, o || { day: "numeric", month: "short", year: "numeric" }) : ""; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function today() { return new Date(Date.now() + 198e5).toISOString().slice(0, 10); }
  function plusMonths(s, n) { var p = s.split("-"), d = new Date(+p[0], +p[1] - 1 + n, 1), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(+p[2], last)); return iso(d); }
  function next() { var t = C.trip; return t && t.status !== "past" && K.inIndiaTrip(t) ? t : null; }
  function lands() { var f = V.flights; return f.in_date || (next() ? next().start : ""); }
  function leaves() { var f = V.flights; return f.out_date || (next() && !f.in_date ? next().end : ""); }
  function indian() { return /^\s*(india|indian|bharat)\s*$/i.test(V.passport.country || V.about.nationality || ""); }
  function hm(t) { var h = +t.slice(0, 2); return (h % 12 || 12) + ":" + t.slice(3) + (h < 12 ? " am" : " pm"); }
  function gap(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function long(n) { return n < 60 ? K.n(n, "day") : n < 730 ? K.n(Math.floor(n / 30.44), "month") : K.n(Math.floor(n / 365.25), "year"); }

  /* The e-Arrival card can be filled in from 72 hours before landing. */
  function win() {
    var d = lands(), t = V.flights.in_time || ""; if (!d) { return null; }
    var at = Date.parse(d + "T" + (t || "00:00") + ":00Z") - 198e5, op = at - 72 * 36e5, now = Date.now(), o = new Date(op + 198e5).toISOString();
    return { at: at, open: op, now: now, st: now < op ? "soon" : now < at + (t ? 0 : 864e5) ? "open" : "past", from: K.fmt(o.slice(0, 10), { weekday: "long", day: "numeric", month: "long" }) + (t ? ", " + hm(o.slice(11, 16)) + " India time" : "") };
  }

  /* ---------- what is ready, and what needs a look ---------- */
  function check(p) {
    var v = V[p], arr = lands(), go = leaves(), T = [], st = has(p) ? "part" : "empty";
    function ok(t) { T.push(["ok", t]); } function warn(t) { T.push(["warn", t]); } function info(t) { T.push(["info", t]); }
    if (p === "about") {
      if (v.full_name && v.born && v.nationality) { st = "ready"; }
      info("Write your name exactly as it stands in your passport. Flights, trains and hotels all check it.");
    }
    if (p === "passport") {
      if (v.number && v.expires) { st = "ready"; }
      if (v.expires) {
        var base = arr && arr >= today() ? arr : today(), need = plusMonths(base, 6);
        if (v.expires < today()) { st = "warn"; warn("This passport has run out. You’ll need a new one before you travel."); }
        else if (indian()) { ok("Valid for another " + long(gap(today(), v.expires)) + "."); }
        else if (v.expires < need) { st = "warn"; warn((arr && arr >= today() ? "It runs out less than six months after you land." : "It has less than six months left.") + " India asks for at least six, so please renew it first."); }
        else { ok(arr && arr >= today() ? "Good for " + long(gap(arr, v.expires)) + " after you land. India asks for six months." : "Valid for another " + long(gap(today(), v.expires)) + ". India asks for six months."); }
      } else { info("India asks for a passport with at least six months left when you land."); }
      if (v.issued && v.expires && v.issued >= v.expires) { st = "warn"; warn("The issue date is later than the expiry date. Is one of them mixed up?"); }
      if (!indian()) { if (v.blank) { ok("Two blank pages for the stamps."); } else { info("Check for two blank pages. The officer needs them for stamps."); } }
    }
    if (p === "visa") {
      if (indian()) { ok("With an Indian passport you don’t need a visa for India."); if (!has(p)) { st = "ready"; } }
      else if (!v.kind) { info("Most visitors need a visa before they fly to India. Ask us if you’re not sure."); }
      if (v.kind === "none") { st = "ready"; }
      if (v.kind === "later") { info("Apply only on the government site, <a href=\"https://indianvisaonline.gov.in/evisa/\" target=\"_blank\" rel=\"noopener\">indianvisaonline.gov.in</a>."); }
      if (/evisa|sticker|oci/.test(v.kind || "")) {
        if (v.number && (v.until || v.kind === "oci")) { st = "ready"; }
        if (v.until && v.until < today()) { st = "warn"; warn("This visa has run out."); }
        else if (v.until && go && v.until < go) { st = "warn"; warn("It ends on " + day(v.until) + ", before you leave on " + day(go) + "."); }
        else if (v.from && arr && arr >= today() && v.from > arr) { st = "warn"; warn("It starts on " + day(v.from) + ", after you land on " + day(arr) + "."); }
        else if (v.until && go) { ok("It covers your whole trip."); }
        if (v.kind === "evisa") { info("Carry a printed copy, and the passport you applied with."); }
      }
    }
    if (p === "flights") {
      if (v.in_no && v.in_date) { st = "ready"; }
      if (v.in_date && v.out_date && v.out_date < v.in_date) { st = "warn"; warn("Your flight home is before your flight in. Is one of the dates mixed up?"); }
      if (next() && v.in_date && v.in_date > next().start) { st = "warn"; warn("You land after your trip starts on " + day(next().start) + ". Please tell us, so we can move your pickup."); }
      if (st === "ready" && v.in_time) { ok("You land on " + day(v.in_date, { weekday: "long", day: "numeric", month: "long" }) + " at " + hm(v.in_time) + ", India time."); } else if (st === "ready") { info("Add the landing time and we’ll work out when your arrival card opens."); } else if (!has(p)) { info("Your landing date sets the checks on your passport, visa and arrival card."); }
    }
    if (p === "arrival") {
      var w = win();
      if (indian()) { ok("Indian passport holders don’t need one."); if (!v.done) { st = "ready"; } }
      else if (v.done) { st = "ready"; ok("Done. Keep the confirmation on your phone, and a printed copy too."); }
      else if (!w) { info("Foreign visitors fill this in online before landing. Add your flight and we’ll tell you when."); }
      else if (w.st === "open") { st = "warn"; warn("It’s open now. Fill it in before you land."); }
      else if (w.st === "soon") { info("It opens 72 hours before you land. Come back then and everything it asks for is ready to copy."); }
      if (V.visa.kind === "oci" && !v.done) { info("Have an OCI card? The rules have changed lately, so check the official site."); }
    }
    if (p === "health") {
      if (v.agree && v.blood) { st = "ready"; }
      if (v.agree && (v.medicines || []).length) { if (v.letter) { ok("Prescription packed."); } else { info("Bring medicines in their own boxes, with the prescription or a letter from your doctor. Some painkillers and calming medicines are restricted in India, so ask your doctor."); } }
      else if (v.agree) { info("Add any medicine you take, even now and then."); }
    }
    if (p === "help") { if (v.name && v.phone) { st = "ready"; } if (v.phone && !/^\s*(\+|00)/.test(v.phone)) { info("Start the number with + and the country code, so it works from India."); } else if (!has(p)) { info("Somebody who isn’t travelling with you is best."); } if (v.insurer && !v.insurer_phone) { info("Add your insurer’s 24-hour number. It’s on the policy."); } }
    return { st: st, tips: T };
  }
  function line(p) {
    var v = V[p], s = check(p).st, w;
    if (p === "about") { return v.full_name || ""; }
    if (p === "passport") { return v.expires ? (v.expires < today() ? "Ran out " : "Valid to ") + day(v.expires, { month: "short", year: "numeric" }) : ""; }
    if (p === "visa") { return v.kind ? KIND[v.kind] : indian() ? "Not needed" : ""; }
    if (p === "flights") { return v.in_date ? "Landing " + day(v.in_date, { day: "numeric", month: "short" }) : ""; }
    if (p === "arrival") { if (v.done) { return "Done"; } if (indian()) { return "Not needed"; } w = win(); return !w || w.st === "past" ? "" : w.st === "open" ? "Open now" : "Opens " + day(new Date(w.open + 198e5).toISOString().slice(0, 10), { day: "numeric", month: "short" }); }
    if (p === "health") { return v.blood && v.blood !== "unknown" ? "Blood group " + v.blood.replace("-", "−") : s === "ready" ? "Filled in" : ""; }
    return v.name || "";
  }

  /* ---------- the form ---------- */
  function f(k, label, o) {
    o = o || {}; var id = "tf-" + k, a = ' id="' + id + '" data-k="' + k + '"' + (o.hint ? ' aria-describedby="' + id + '-h"' : "") + (o.max ? ' maxlength="' + o.max + '"' : "") + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + (o.auto ? ' autocomplete="' + o.auto + '"' : ' autocomplete="off"') + (o.more || "");
    var h = o.opts ? "<select" + a + '><option value=""></option>' + o.opts.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("") + "</select>" : o.rows ? '<textarea rows="' + o.rows + '"' + a + "></textarea>" : '<input type="' + (o.type || "text") + '"' + a + ">";
    return '<div class="tf-i' + (o.half ? " half" : "") + '"><label for="' + id + '">' + label + "</label>" + h + (o.hint ? '<small id="' + id + '-h">' + o.hint + "</small>" : "") + "</div>";
  }
  function pick(k, label, L, cls) { return '<fieldset class="tf-i ' + (cls || "") + '"><legend>' + label + '</legend><div class="tf-p">' + L.map(function (x) { return '<label><input type="radio" name="tf-' + k + '" data-k="' + k + '" value="' + x[0] + '"><span>' + x[1] + "</span></label>"; }).join("") + "</div></fieldset>"; }
  function tick(k, t, s) { return '<label class="tf-t"><input type="checkbox" data-k="' + k + '"><span><b>' + t + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</span></label>"; }
  var FORM = {
    about: function () { return f("full_name", "Full name, as in your passport", { max: 120, auto: "name" }) + f("born", "Date of birth", { type: "date", auto: "bday", half: 1, more: ' max="' + today() + '"' }) + f("gender", "Gender in your passport", { half: 1, opts: [["female", "Female"], ["male", "Male"], ["other", "Other"]] }) + f("nationality", "Nationality", { max: 60, half: 1, ph: C.home ? C.home.n : "", more: ' list="tf-c"' }) + f("work", "What do you do for a living?", { max: 80, half: 1, ph: "Teacher", hint: "Visa forms ask for it." }) + f("languages", "Which languages do you speak?", { max: 120, ph: "German, English, a little Hindi" }) + f("address", "Home address", { max: 240, rows: 2, auto: "street-address" }); },
    passport: function () { return f("number", "Passport number", { max: 20, half: 1, more: ' spellcheck="false" autocapitalize="characters"' }) + f("country", "Issued by", { max: 60, half: 1, ph: C.home ? C.home.n : "", more: ' list="tf-c"' }) + f("issued", "Issue date", { type: "date", half: 1 }) + f("expires", "Expiry date", { type: "date", half: 1 }) + f("place", "Place of issue", { max: 80, hint: "It’s on the page with your photo. The arrival card asks for it." }) + tick("blank", "It has two blank pages left", "Next to each other is best."); },
    visa: function () { return pick("kind", "Which visa do you have?", [["evisa", "e-Visa"], ["sticker", "Visa in my passport"], ["oci", "OCI card"], ["later", "Not applied yet"], ["none", "I don’t need one"]]) + '<div class="tf-w" data-if="visa">' + f("vnum", "Visa or card number", { max: 40, more: ' spellcheck="false"' }) + f("from", "Valid from", { type: "date", half: 1 }) + f("until", "Valid until", { type: "date", half: 1 }) + pick("entries", "How many times can you enter?", [["single", "Once"], ["double", "Twice"], ["multiple", "Many times"]]) + "</div>"; },
    flights: function () { return "<h4>Coming to India</h4>" + f("in_from", "Flying from", { max: 60, half: 1, ph: "Frankfurt" }) + f("in_to", "Landing in", { max: 60, half: 1, ph: "Delhi" }) + f("in_no", "Flight number", { max: 12, ph: "LH760", more: ' spellcheck="false" autocapitalize="characters"' }) + f("in_date", "Landing date", { type: "date", half: 1 }) + f("in_time", "Landing time, in India", { type: "time", half: 1 }) + "<h4>Going home</h4>" + f("out_from", "Flying from", { max: 60, half: 1, ph: "Kochi" }) + f("out_no", "Flight number", { max: 12, half: 1, more: ' spellcheck="false" autocapitalize="characters"' }) + f("out_date", "Date", { type: "date", half: 1 }) + f("out_time", "Take-off time", { type: "time", half: 1 }); },
    arrival: function () { return '<p class="tf-s">The e-Arrival card is India’s online version of the paper card you used to fill in on the plane. It asks for these, ready to copy.</p><ul class="tf-c"></ul>' + f("stay", "Address of your first night in India", { max: 240, rows: 2, hint: next() ? "It’s in your booking papers. Ask us if you can’t find it." : "The hotel’s name and city will do." }) + '<p><a class="btn soft" href="' + SITE + '" target="_blank" rel="noopener">Open the official e-Arrival site</a></p>' + tick("done", "I’ve filled it in") + '<div class="tf-w" data-if="done">' + f("ref", "Confirmation number", { max: 40, more: ' spellcheck="false"' }) + "</div>"; },
    health: function () { return tick("agree", "Keep my health details in my account", "They’re yours alone. Untick this any time and we erase them.") + '<div class="tf-w" data-if="agree">' + pick("blood", "Blood group", [["A+", "A+"], ["A-", "A−"], ["B+", "B+"], ["B-", "B−"], ["AB+", "AB+"], ["AB-", "AB−"], ["O+", "O+"], ["O-", "O−"], ["unknown", "I don’t know"]], "bl") + '<div class="tf-i"><b class="tf-l">Which medicines do you take?</b><div class="tf-m"></div><button type="button" class="tf-a" data-add>Add a medicine</button></div>' + tick("letter", "I’ve packed the prescription") + f("allergies", "Allergies", { max: 300, ph: "Penicillin, peanuts, bee stings" }) + f("conditions", "What else should a doctor know?", { max: 500, rows: 2, ph: "Asthma, diabetes, a pacemaker" }) + f("vaccines", "Vaccinations", { max: 300, ph: "Hepatitis A, typhoid, tetanus 2024" }) + f("doctor", "Your doctor at home", { max: 160, ph: "Name and phone number" }) + "</div>"; },
    help: function () { return f("name", "Who should be called if you need help?", { max: 80, half: 1 }) + f("relation", "Who are they to you?", { max: 40, half: 1, ph: "Sister" }) + f("phone", "Their phone number", { type: "tel", max: 30, ph: "+49 151 2345 6789" }) + f("name2", "And if they don’t pick up?", { max: 80, half: 1 }) + f("phone2", "Their phone number", { type: "tel", max: 30, half: 1 }) + "<h4>Travel insurance</h4>" + f("insurer", "Company", { max: 80, half: 1 }) + f("policy", "Policy number", { max: 60, half: 1, more: ' spellcheck="false"' }) + f("insurer_phone", "Their 24-hour number", { type: "tel", max: 30 }); }
  };
  function key(k) { return k === "vnum" ? "number" : k; }                 /* two papers have a number; ids must differ */
  function med(m) { return '<div class="tf-r"><input aria-label="Medicine" placeholder="Medicine" data-m="name" maxlength="80" autocomplete="off" value="' + esc(m.name) + '"><input aria-label="Dose" placeholder="Dose" data-m="dose" maxlength="60" autocomplete="off" value="' + esc(m.dose) + '"><input aria-label="When you take it" placeholder="When" data-m="when" maxlength="80" autocomplete="off" value="' + esc(m.when) + '"><button type="button" data-del aria-label="Remove this medicine"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'; }
  function fill(p) {
    var b = $(".tf-b"), v = V[p]; b.innerHTML = '<h3 tabindex="-1">' + PART.filter(function (x) { return x[0] === p; })[0][1] + "</h3>" + FORM[p]();
    all("[data-k]", b).forEach(function (i) { var x = v[key(i.dataset.k)]; if (i.type === "checkbox") { i.checked = !!x; } else if (i.type === "radio") { i.checked = x === i.value; } else { i.value = x || ""; } });
    if (p === "health") { $(".tf-m").innerHTML = ((v.medicines || []).length ? v.medicines : [{}]).map(med).join(""); }
    if (p === "arrival") { copies(); } folds(true); foot();
  }
  function read(p) {
    var v = {}; all(".tf-b [data-k]").forEach(function (i) { var k = key(i.dataset.k); if (i.type === "checkbox") { if (i.checked) { v[k] = true; } } else if (i.type === "radio") { if (i.checked) { v[k] = i.value; } } else if (i.value.trim()) { v[k] = i.value.trim(); } });
    if (p === "health") { v.medicines = all(".tf-r").map(function (r) { var m = {}; all("[data-m]", r).forEach(function (i) { m[i.dataset.m] = i.value.trim(); }); return m; }).filter(function (m) { return m.name || m.dose || m.when; }); if (!v.medicines.length) { delete v.medicines; } if (!v.agree) { v = {}; } }
    if (p === "passport" && v.number) { v.number = v.number.toUpperCase().replace(/[^A-Z0-9]/g, ""); }
    return v;
  }
  function folds(now) {
    all(".tf-w").forEach(function (w) { var v = V[cur], on = w.dataset.if === "visa" ? /evisa|sticker|oci/.test(v.kind || "") : !!v[w.dataset.if]; if (now) { w.classList.add("cut"); } w.classList.toggle("on", on); w.inert = !on; if (now) { w.offsetHeight; w.classList.remove("cut"); } });
  }
  function copies() {
    var a = V.about, p = V.passport, v = V.visa, fl = V.flights, L = [["Passport number", p.number, "passport"], ["Passport expiry", day(p.expires, { day: "numeric", month: "long", year: "numeric" }), "passport"], ["Nationality", a.nationality, "about"], ["Visa number", v.kind === "none" ? "Not needed" : v.number, "visa"], ["Flight number", fl.in_no, "flights"], ["Landing date", day(fl.in_date, { day: "numeric", month: "long", year: "numeric" }), "flights"]];
    $(".tf-c").innerHTML = L.map(function (x) { return "<li><span>" + x[0] + '</span><b translate="no">' + esc(x[1] || "") + "</b>" + (x[1] ? '<button type="button" data-copy="' + esc(x[1]) + '" aria-label="Copy ' + x[0].toLowerCase() + '">Copy</button>' : '<button type="button" data-go="' + x[2] + '" aria-label="Add ' + x[0].toLowerCase() + '">Add it</button>') + "</li>"; }).join("");
  }
  function foot() {
    var i = PART.map(function (x) { return x[0]; }).indexOf(cur), n = PART[i + 1]; $(".tf-e").innerHTML = (n ? '<button type="button" class="btn green" data-go="' + n[0] + '" data-next>Next: ' + n[1].toLowerCase() + "</button>" : '<button type="button" class="btn green" data-print>Print a page to carry</button>') + '<button type="button" class="lk" data-erase' + (has(cur) ? "" : " hidden") + ">Erase this page</button>";
  }

  /* ---------- the papers themselves ---------- */
  function b(k, cls) { return '<span data-b="' + k + '" translate="no"' + (cls ? ' class="' + cls + '"' : "") + "></span>"; }
  function row(t, k) { return "<div><dt>" + t + "</dt><dd>" + b(k) + "</dd></div>"; }
  var DOC = {
    about: function () { return '<i class="rb"><i></i><i></i><i></i></i><small>Lyamii guest</small>' + b("name", "nm") + "<dl>" + row("Born", "born") + row("Nationality", "nat") + row("Speaks", "lang") + "</dl>"; },
    passport: function () { return K.guil(4) + '<div class="ph"><svg viewBox="0 0 80 100" aria-hidden="true"><path d="M40 16c12 0 19 9 19 21 0 15-8 26-19 26S21 52 21 37c0-12 7-21 19-21ZM6 100c0-20 15-29 34-29s34 9 34 29Z"/></svg></div><dl>' + row("Passport", "ctry") + row("Number", "num") + row("Name", "name") + row("Expires", "exp") + '</dl><p class="mz" aria-hidden="true"></p>'; },
    visa: function () { return K.guil(2) + "<small>India</small>" + b("kind", "nm") + "<dl>" + row("Number", "num") + row("Entries", "ent") + '</dl><div class="vb"><i class="v"></i><i class="t"></i><span class="a"></span><span class="z"></span></div>'; },
    flights: function () { return '<div class="bp"><div class="ct"><div>' + b("from", "nm") + "</div><div>" + b("to", "nm") + '</div><svg viewBox="0 0 240 40" aria-hidden="true"><path d="M4 34Q120-14 232 34"/><g><path d="M-9 0h5l-4-8h3l7 8h5q3 1.500 0 3H2l-7 8h-3l4-8h-5l-3 3h-2l1.500-4.500L-14-3h2z"/></g></svg></div><dl>' + row("Flight", "no") + row("Date", "date") + row("Lands", "time") + '</dl></div><div class="sb"><small>Home</small>' + b("home") + b("homed") + "</div>"; },
    arrival: function () { return "<small>e-Arrival card</small>" + b("big", "nm") + b("sub", "su") + '<div class="tr"><i class="w"></i><i class="n"></i><span>72 hours</span><span>You land</span></div>'; },
    health: function () { return '<div class="dr"><svg viewBox="0 0 100 124" aria-hidden="true"><path d="M50 4C66 30 92 52 92 78a42 42 0 0 1-84 0C8 52 34 30 50 4Z"/></svg>' + b("blood") + '</div><div class="bs"></div>' + b("al", "su"); },
    help: function () { return '<i class="ho"></i><small>If I need help, please call</small>' + b("name", "nm") + b("rel", "su") + b("tel", "te") + b("ins", "in"); }
  };
  var INK = { about: "Filled in", passport: "Valid", visa: "Valid", flights: "Booked", arrival: "Done", health: "Noted", help: "Ready" };
  function stamp() { return '<svg class="tf-k" viewBox="-60 -60 120 120" aria-hidden="true"><circle r="54"/><circle r="47" class="d"/><text text-anchor="middle" y="6"></text><path d="M-22-20h44M-22 20h44"/></svg>'; }
  function mask(n) { return !n ? "" : show ? n : "•".repeat(Math.max(3, Math.min(6, n.length - 3))) + " " + n.slice(-3); }
  function set(d, k, t) { var e = $('[data-b="' + k + '"]', d); if (e && e.textContent !== t) { e.textContent = t; } return e; }
  function size(e, max, min) { if (e) { var n = Math.max.apply(null, e.textContent.split(/\s+/).map(function (w) { return w.length; }).concat(e.textContent.length / 2.2)); e.style.setProperty("--fs", Math.max(min, Math.min(max, max * 9 / Math.max(9, n))).toFixed(2) + "cqw"); } }
  function paper(p) {
    var d = $(".d-" + p), v = V[p], c = check(p), a = V.about, nm = a.full_name || D.user.name || "", w, i;
    if (p === "about") { size(set(d, "name", nm), 12, 6.4); set(d, "born", day(v.born, { day: "numeric", month: "long", year: "numeric" })); set(d, "nat", v.nationality || ""); set(d, "lang", v.languages || ""); }
    if (p === "passport") { set(d, "ctry", v.country || a.nationality || ""); set(d, "num", mask(v.number)); set(d, "name", nm); set(d, "exp", day(v.expires)); $(".mz", d).textContent = (nm.normalize("NFD").replace(/[^A-Za-z ]/g, "").toUpperCase().split(/\s+/).join("<") + "<".repeat(40)).slice(0, 34); }
    if (p === "visa") {
      set(d, "kind", indian() && !v.kind ? "Not needed" : v.kind ? KIND[v.kind] : "Visa"); set(d, "num", mask(v.number)); set(d, "ent", { single: "Once", "double": "Twice", multiple: "Many times" }[v.entries] || "");
      w = $(".vb", d); var A0 = lands(), Z0 = leaves() || A0, s = v.from || today(), e = v.until; w.classList.toggle("on", !!e && e > s);
      if (e && e > s) { var lo = A0 && A0 < s ? A0 : s, hi = Z0 && Z0 > e ? Z0 : e, X = function (q) { return (gap(lo, q) / Math.max(1, gap(lo, hi)) * 100).toFixed(2); }; w.style.setProperty("--a", X(s) + "%"); w.style.setProperty("--z", X(e) + "%"); w.style.setProperty("--ta", A0 ? X(A0) + "%" : "0%"); w.style.setProperty("--tz", A0 ? X(Z0) + "%" : "0%"); $(".a", w).textContent = day(v.from || today()); $(".z", w).textContent = day(e); }
    }
    if (p === "flights") { size(set(d, "from", v.in_from || "Home"), 7, 3.4); size(set(d, "to", v.in_to || "India"), 7, 3.4); set(d, "no", (v.in_no || "").toUpperCase()); set(d, "date", day(v.in_date, { day: "numeric", month: "short" })); set(d, "time", v.in_time ? hm(v.in_time) : ""); set(d, "home", v.out_from ? "from " + v.out_from : ""); set(d, "homed", day(v.out_date, { day: "numeric", month: "short" }) + (v.out_time ? ", " + hm(v.out_time) : "")); d.classList.toggle("fly", !!(v.in_date && v.in_no)); }
    if (p === "arrival") {
      w = win(); var big = v.done ? "All done" : indian() ? "Not needed" : !w ? "72 hours before you land" : w.st === "past" ? "Welcome to India" : w.st === "open" ? "Open now" : "Opens in " + K.n(Math.max(1, Math.ceil((w.open - w.now) / 864e5)), "day");
      size(set(d, "big", big), 10.5, 6); set(d, "sub", v.done ? (v.ref ? "Confirmation " + v.ref : "Keep the confirmation with you") : indian() ? "" : w && w.st === "soon" ? w.from : w && w.st === "open" ? "Fill it in on the official site" : "");
      d.style.setProperty("--n", (w ? Math.max(0, Math.min(100, (w.now - (w.at - 120 * 36e5)) / (120 * 36e5) * 100)) : 0).toFixed(1) + "%"); d.classList.toggle("dn", !!v.done); $(".tr", d).hidden = indian() || !!w && w.st === "past";
    }
    if (p === "health") {
      set(d, "blood", v.blood ? v.blood === "unknown" ? "?" : v.blood.replace("-", "−") : ""); set(d, "al", v.allergies ? "Allergic to " + v.allergies : ""); var M = v.medicines || [], bs = $(".bs", d), n = Math.max(6, Math.min(10, M.length + M.length % 2));
      if (bs.children.length !== n) { bs.innerHTML = Array(n + 1).join("<i><b translate=\"no\"></b></i>"); } for (i = 0; i < n; i++) { var x = M[i], h = bs.children[i]; h.className = x ? "f c" + i % 4 : ""; h.firstChild.textContent = x ? x.name : ""; }
    }
    if (p === "help") { size(set(d, "name", v.name || ""), 11, 6); set(d, "rel", v.relation || ""); set(d, "tel", v.phone || ""); set(d, "ins", [v.insurer, v.policy].filter(Boolean).join(", ")); }
    d.classList.toggle("has", has(p) || p === "about");
    var k = $(".tf-k", d), on = c.st === "ready" || c.st === "warn"; $("text", k).textContent = c.st === "warn" ? (p === "arrival" ? "Do it now" : "Check") : (p === "visa" || p === "arrival") && line(p) === "Not needed" ? "Not needed" : INK[p]; k.classList.toggle("bad", c.st === "warn"); k.classList.toggle("lng", $("text", k).textContent.length > 7);
    if (on && was[p] !== c.st && was[p] !== undefined && !still) { k.classList.remove("hit"); k.getBoundingClientRect(); k.classList.add("hit"); if (navigator.vibrate && p === cur) { try { navigator.vibrate(12); } catch (z) {} } } k.classList.toggle("on", on); was[p] = c.st;
  }
  function pile(from) {
    var n = PART.length, at = PART.map(function (x) { return x[0]; }).indexOf(cur); PART.forEach(function (x, i) { var d = $(".d-" + x[0]), z = (i - at + n) % n; d.style.setProperty("--d", z); d.classList.toggle("hid", z > 2); d.setAttribute("aria-hidden", z ? "true" : "false"); });
    if (from && from !== cur && !still && $(".d-" + from).animate) { var g = $(".d-" + from); g.classList.add("out"); g.animate([{ transform: "none", zIndex: 20, opacity: 1 }, { transform: "translate(46%,-7%) rotate(11deg)", zIndex: 20, opacity: 1, offset: .46, easing: "cubic-bezier(.5,0,.3,1)" }, { transform: "translate(8%,5%) rotate(3deg) scale(.92)", zIndex: 0, opacity: 0 }], { duration: 620, easing: "cubic-bezier(.3,.1,.3,1)" }).onfinish = function () { g.classList.remove("out"); }; }
  }
  function tips() { var t = check(cur).tips; $(".tf-q").innerHTML = t.map(function (x) { return '<li class="' + x[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + (x[0] === "ok" ? "M5 12.500l4.500 4.500L19 7.500" : x[0] === "warn" ? "M12 6v8M12 18v.2" : "M12 11v7M12 6.500v.2") + '"/></svg><span>' + x[1] + "</span></li>"; }).join(""); var e = $(".tf-y"); e.hidden = !(cur === "passport" && V.passport.number || cur === "visa" && V.visa.number); e.textContent = show ? "Hide the number" : "Show the number"; }
  function rail() {
    var n = 0; PART.forEach(function (x) { var s = check(x[0]).st, t = $('[data-tab="' + x[0] + '"]'), l = line(x[0]); if (s === "ready") { n++; } t.dataset.st = s; if ($("small", t).textContent !== l) { $("small", t).textContent = l; } $(".vh", t).textContent = s === "ready" ? ", ready" : s === "warn" ? ", needs a look" : ""; });
    $(".tf-n").style.setProperty("--p", n / PART.length); $(".tf-g0").innerHTML = "<b>" + n + "</b> of " + PART.length + " ready"; $(".tf-top [data-print]").hidden = !(V.help.name || V.health.agree);
    document.dispatchEvent(new CustomEvent("ly:papers", { detail: { ready: n, of: PART.length } }));
  }
  function every() { PART.forEach(function (x) { paper(x[0]); }); rail(); tips(); }

  /* ---------- turning to another page ---------- */
  function go(p, focus) {
    if (p === cur) { return; } flush(); var from = cur, box = $(".tf-b"), h0 = box.offsetHeight; cur = p; show = false;
    all("[data-tab]").forEach(function (t) { var on = t.dataset.tab === p; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; if (on) { var n = $(".tf-n"); if (n.scrollWidth > n.clientWidth) { n.scrollTo({ left: t.offsetLeft - 20, behavior: still ? "auto" : "smooth" }); } } });
    box.setAttribute("aria-labelledby", "tf-tab-" + p); fill(p); every(); pile(from); say("");
    if (!still && box.animate) { var h1 = box.offsetHeight; box.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 420, easing: "cubic-bezier(.3,.7,.2,1)" }); [].forEach.call(box.children, function (c, i) { c.animate([{ opacity: 0, transform: "translateX(26px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 40 + i * 38, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }); }); }
    if (focus === "form") { var y = root.getBoundingClientRect(); if (innerWidth < 901 || y.top < -200) { $(".tf-n").scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }); } $("h3", root).focus({ preventScroll: true }); }
  }

  /* ---------- saving ---------- */
  function say(t, bad) { var s = $(".tf-v"); s.textContent = t; s.classList.toggle("bad", !!bad); if (bad) { var r = document.createElement("button"); r.type = "button"; r.className = "lk"; r.textContent = "Try again"; r.onclick = flush; s.append(" ", r); } }
  function flush() {
    clearTimeout(timer); Object.keys(dirty).forEach(function (p) {
      delete dirty[p]; var v = V[p]; say("Saving…");
      chain = chain.then(function () { return A.post("papers", { part: p, values: v }); }).then(function (j) { if (j.ok) { if (!Object.keys(dirty).length) { say("Saved"); } return; } if (j.status === 401) { K.oops(j); } dirty[p] = 1; say(j.error || "Not saved.", true); }, function () { dirty[p] = 1; say("Not saved. Check your internet.", true); });
    });
    return chain;
  }
  function changed(now) { V[cur] = read(cur); dirty[cur] = 1; say(""); every(); folds(); var e = $("[data-erase]"); if (e) { e.hidden = !has(cur); } clearTimeout(timer); timer = setTimeout(flush, now ? 0 : 900); }
  function sure(title, text, yes, go2, from) { var d = K.dialog("<h2>" + title + '</h2><p class="dl-p">' + text + '</p><div class="dl-b"><button type="button" class="btn red">' + yes + '</button></div>', from); $(".btn", d).onclick = function () { d.close(); go2(); }; }
  function erase(p) { delete dirty[p]; clearTimeout(timer); V[p] = {}; fill(p); every(); chain = chain.then(function () { return A.post("papers", { part: p, erase: true }); }).then(function (j) { if (j.ok) { K.toast("Erased"); say(""); } else { K.oops(j); } }, function () { K.oops(); }); }

  function print() {
    var o = document.getElementById("print"), h = V.health, e = V.help, a = V.about; if (!o) { return; } function r(k, v) { return v ? "<tr><th>" + esc(k) + "</th><td>" + esc(v) + "</td></tr>" : ""; }
    o.innerHTML = "<h1>" + esc(a.full_name || D.user.name) + "</h1><p>Please help me with this information. I’m travelling with Lyamii, lyamii.in.</p><h2>Please call</h2><table>" + r(e.relation || "Contact", [e.name, e.phone].filter(Boolean).join(", ")) + r("Or", [e.name2, e.phone2].filter(Boolean).join(", ")) + r("Lyamii", "+" + K.WA) + r("Insurance", [e.insurer, e.policy, e.insurer_phone].filter(Boolean).join(", ")) + "</table>" + (h.agree ? "<h2>For a doctor</h2><table>" + r("Blood group", h.blood === "unknown" ? "Not known" : h.blood) + r("Allergies", h.allergies) + r("Conditions", h.conditions) + (h.medicines || []).map(function (m, i) { return r(i ? "" : "Medicines", [m.name, m.dose, m.when].filter(Boolean).join(", ")) }).join("") + r("Vaccinations", h.vaccines) + r("Doctor at home", h.doctor) + "</table>" : "") + "<p>My passport number isn’t on this page, in case I lose it.</p>";
    var end = function () { o.innerHTML = ""; removeEventListener("afterprint", end); }; addEventListener("afterprint", end); window.print();
  }

  /* ---------- putting it on the page ---------- */
  function frame() {
    root.innerHTML = '<header class="tf-top"><div><h2>Your travel file</h2><p>Everything a visa form, an airport desk or a doctor might ask you. Fill it in at home, once. It saves as you type.</p></div><div><p class="tf-g0"></p><button type="button" class="lk" data-print hidden>Print a page to carry</button></div></header>' +
      '<div class="tf-g"><div class="tf-n" role="tablist" aria-label="Pages of your travel file" aria-orientation="horizontal">' + PART.map(function (x) { var on = x[0] === cur; return '<button type="button" role="tab" id="tf-tab-' + x[0] + '" data-tab="' + x[0] + '" aria-controls="tf-b" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path class="y" d="M6 12.500l4 4 8-8.500"/><path class="x" d="M12 6.500v7M12 17.200v.1"/></svg></i><span>' + x[1] + '<small translate="no"></small><span class="vh"></span></span></button>'; }).join("") + "</div>" +
      '<div class="tf-f"><div class="tf-b" id="tf-b" role="tabpanel" aria-labelledby="tf-tab-' + cur + '"></div><p class="tf-v" role="status"></p><div class="tf-e"></div></div>' +
      '<div class="tf-d"><div class="tf-o">' + PART.map(function (x) { return '<div class="dc d-' + x[0] + '">' + DOC[x[0]]() + stamp() + "</div>"; }).join("") + '</div><button type="button" class="lk tf-y" hidden></button><ul class="tf-q"></ul></div></div>' +
      '<p class="tf-z">We scramble these details before we store them, and only you see them, when you’re signed in. We’ll never ask for a scan or photo of your passport. <button type="button" class="lk" data-all>Erase my whole travel file</button></p><datalist id="tf-c"></datalist>';
    fill(cur); every(); pile(); names(); tilt();
  }
  function names() { var l = $("#tf-c"); if (l && C.names && !l.children.length) { l.innerHTML = C.names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join(""); } }
  function tilt() { var d = $(".tf-d"), o = $(".tf-o"); if (still || !matchMedia("(hover:hover) and (pointer:fine)").matches) { return; } d.addEventListener("pointermove", function (e) { var b = d.getBoundingClientRect(); o.style.setProperty("--ry", ((e.clientX - b.left) / b.width - .5) * 9 + "deg"); o.style.setProperty("--rx", (.5 - (e.clientY - b.top) / b.height) * 7 + "deg"); }); d.addEventListener("pointerleave", function () { o.style.setProperty("--ry", "0deg"); o.style.setProperty("--rx", "0deg"); }); }
  function load() {
    state = "wait"; root.innerHTML = '<header><div><h2>Your travel file</h2><p>Opening it for you.</p></div></header><div class="tf-g tf-ld" aria-hidden="true"><div></div><div></div><div></div></div>';
    fetch("api/profile.php?action=papers", { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j.ok) { throw new Error(j.error); } if (j.locked) { locked(); return; } V = {}; PART.forEach(function (x) { V[x[0]] = j.papers[x[0]] || {}; }); was = {}; cur = (PART.filter(function (x) { return check(x[0]).st !== "ready"; })[0] || PART[0])[0]; state = "open"; frame();
    }).catch(function () { state = "bad"; root.innerHTML = '<header><div><h2>Your travel file</h2><p role="alert">We couldn’t open it just now. Nothing is lost.</p></div></header><p><button type="button" class="btn soft">Try again</button></p>'; $(".btn").onclick = load; });
  }
  function locked() { state = "locked"; root.innerHTML = '<header><div><h2>Your travel file</h2><p>A quiet, locked drawer for your passport, visa, flights, medicines and emergency contact. Confirm your email first, so we know it’s really you.</p></div></header><p><a class="btn soft" href="#confirm">Confirm my email</a></p>'; }

  function make() {
    root = document.createElement("div"); root.className = "tf";
    root.addEventListener("input", function (e) { if (e.target.closest(".tf-b") && !/checkbox|radio/.test(e.target.type)) { changed(); } });
    root.addEventListener("change", function (e) {
      var t = e.target; if (!t.closest(".tf-b")) { return; }
      if (t.dataset.k === "agree" && !t.checked && Object.keys(V.health).length > 1) { t.checked = true; sure("Erase your health details?", "Your blood group, medicines and everything else on this page will be removed from your account.", "Erase them", function () { erase("health"); }, t); return; }
      changed(/checkbox|radio|select/.test(t.type));
    });
    root.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) { return; } var x = t.dataset;
      if (x.tab) { go(x.tab); } else if (x.go) { go(x.go, "form"); } else if ("print" in x) { print(); }
      else if ("add" in x) { var m = $(".tf-m"); if (m.children.length > 19) { K.toast("That’s as many as fits here. Add the rest under conditions."); return; } m.insertAdjacentHTML("beforeend", med({})); var r = m.lastChild; if (!still && r.animate) { r.animate([{ opacity: 0, transform: "translateY(-10px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }); } $("input", r).focus(); }
      else if ("del" in x) { var q = t.closest(".tf-r"), n = q.nextElementSibling || q.previousElementSibling; if (n) { q.remove(); $("input", n).focus(); } else { all("input", q).forEach(function (i) { i.value = ""; }); $("input", q).focus(); } changed(true); }
      else if (x.copy) { (navigator.clipboard ? navigator.clipboard.writeText(x.copy) : Promise.reject()).then(function () { t.textContent = "Copied"; setTimeout(function () { t.textContent = "Copy"; }, 1600); }, function () { K.toast("Copying didn’t work. Press and hold the text instead.", true); }); }
      else if ("erase" in x) { sure("Erase this page?", "“" + PART.filter(function (z) { return z[0] === cur; })[0][1] + "” will be empty again. The other pages stay.", "Erase it", function () { erase(cur); }, t); }
      else if ("all" in x) { sure("Erase your whole travel file?", "All seven pages will be removed from your account. It can’t be undone.", "Erase everything", function () { dirty = {}; clearTimeout(timer); chain = chain.then(function () { return A.post("papers", { part: "all", erase: true }); }).then(function (j) { if (j.ok) { PART.forEach(function (z) { V[z[0]] = {}; }); was = {}; cur = "about"; frame(); K.toast("Your travel file is erased"); } else { K.oops(j); } }, function () { K.oops(); }); }, t); }
      else if (t.classList.contains("tf-y")) { show = !show; paper("passport"); paper("visa"); tips(); }
    });
    root.addEventListener("keydown", function (e) { var t = e.target.closest("[data-tab]"); if (!t || !/^(Arrow|Home|End)/.test(e.key)) { return; } e.preventDefault(); var L = all("[data-tab]"), i = L.indexOf(t), n = e.key === "Home" ? 0 : e.key === "End" ? L.length - 1 : (i + (/Down|Right/.test(e.key) ? 1 : -1) + L.length) % L.length; go(L[n].dataset.tab); L[n].focus(); });
    addEventListener("pagehide", flush); document.addEventListener("visibilitychange", function () { if (document.hidden) { flush(); } });
    setInterval(function () { if (state === "open" && !document.hidden) { paper("arrival"); rail(); } }, 6e4);
  }
  window.LyPapers = {
    into: function (host, data, ctx) { D = data; Object.assign(C, ctx); if (!root) { make(); } host.appendChild(root); if (!D.user.verified) { if (state !== "locked") { locked(); } } else if (state === "" || state === "locked") { load(); } else if (state === "open") { names(); every(); } },
    flush: function () { return state === "open" ? flush() : Promise.resolve(); }
  };
})();
