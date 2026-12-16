/* My profile dashboard: live trip, upcoming trips with a pre-trip checklist, past trips and the guest's details.
   Data comes from api/profile.php for the signed-in guest. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var API = "api/profile.php", CSRF = "", WA = "917319234506";
  var D = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function day(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(s, o) { return day(s).toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" }); }
  function range(t) {
    var a = day(t.start), b = day(t.end), same = a.getFullYear() === b.getFullYear();
    return fmt(t.start, same ? { day: "numeric", month: "short" } : undefined) + " to " + fmt(t.end);
  }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function post(action, body) {
    return fetch(API + "?action=" + action, {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ csrf: CSRF }, body))
    }).then(function (r) { return r.json(); });
  }
  function state(html) { $("pfState").innerHTML = html; $("pfState").hidden = false; $("pf").hidden = true; }

  /* ---------- live trip ---------- */
  function renderLive(t) {
    var total = t.nights + 1, today = null, next = null;
    t.days.forEach(function (d) { if (d.day === t.day_now) today = d; if (d.day === t.day_now + 1) next = d; });
    var bars = "";
    for (var i = 1; i <= total; i++) bars += '<span class="' + (i < t.day_now ? "done" : i === t.day_now ? "now" : "") + '"></span>';
    var wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello Lyamii, I'm on my trip now (" + t.id + ").");
    return '<article class="pf-live">' +
      '<span class="tag"><i></i>On your trip now</span>' +
      "<h3>" + esc(t.title) + "</h3>" +
      '<p class="meta">' + esc(range(t)) + ", " + plural(t.travellers, "traveller") + "</p>" +
      '<div class="pf-today"><div class="pf-dn">Day<b>' + t.day_now + "</b>of " + total + "</div><div>" +
      (today
        ? (today.place ? '<div class="pl">' + esc(today.place) + "</div>" : "") + "<h4>" + esc(today.title || "Today") + "</h4><p>" + esc(today.plan) + "</p>"
        : "<h4>Enjoy your day</h4><p>Your guide has today’s plan. Message us any time if you need something.</p>") +
      "</div></div>" +
      '<div class="pf-days" aria-hidden="true">' + bars + '</div><div class="pf-dl"><span>' + esc(fmt(t.start, { day: "numeric", month: "short" })) + "</span><span>" + esc(fmt(t.end, { day: "numeric", month: "short" })) + "</span></div>" +
      (next ? '<p class="pf-next">Tomorrow: ' + esc(next.title) + (next.place ? " in " + esc(next.place) : "") + "</p>" : "") +
      '<div class="pf-btns">' +
      (t.guide.phone ? '<a class="btn green" href="tel:' + esc(t.guide.phone.replace(/\s/g, "")) + '">Call ' + esc(t.guide.name || "your guide") + "</a>" : "") +
      '<a class="btn soft" href="' + wa + '" target="_blank" rel="noopener">Message Lyamii</a>' +
      '<a class="btn sos" href="tel:112">Emergency 112</a>' +
      "</div></article>";
  }

  /* ---------- upcoming trips ---------- */
  var CHECKS = [
    ["passport", "Passport valid for 6 months after your trip", "Check the expiry date and that you have two blank pages."],
    ["visa", "Visa approved", 'Most guests apply online for an e-Visa. <a href="before-you-go.html#visa">How to apply</a>'],
    ["insurance", "Travel insurance bought", "Make sure it covers medical care and cancellations."],
    ["flights", "Flight details sent to us", 'So your driver is waiting when you land. <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">Send them on WhatsApp</a>'],
    ["health", "Food and health needs shared", 'Allergies, diet and mobility. <a href="#details">Add them in My details</a>'],
    ["essentials", "Read our Essentials guide", 'Money, SIM cards, scams to avoid. <a href="before-you-go.html">Open Essentials</a>']
  ];
  function ring(done) {
    var n = done.length;
    return '<span class="pf-ring" style="--p:' + Math.round(n / CHECKS.length * 100) + '" data-n="' + n + "/" + CHECKS.length + '"></span>';
  }
  function renderPass(t) {
    var done = (D.checks && D.checks[t.id]) || [];
    var route = t.route.length ? '<div class="pf-route">' + t.route.map(function (r) { return "<span>" + esc(r) + "</span>"; }).join("") + "</div>" : "";
    var plan = t.days.length ? '<details class="pf-plan"><summary>See the day-by-day plan</summary><ol>' + t.days.map(function (d) {
      return "<li><b>Day " + d.day + "</b><div><strong>" + esc(d.title) + "</strong>" + (d.place ? ", " + esc(d.place) : "") + (d.plan ? "<p>" + esc(d.plan) + "</p>" : "") + "</div></li>";
    }).join("") + "</ol></details>" : "";
    var cd = t.days_to_go;
    return '<article class="pf-pass" data-trip="' + esc(t.id) + '"><div class="main">' +
      '<div class="ref">Booking ' + esc(t.id) + "</div><h3>" + esc(t.title) + "</h3>" + route +
      '<div class="pf-facts"><div>Dates<b>' + esc(range(t)) + "</b></div><div>Length<b>" + plural(t.nights, "night") + "</b></div><div>Travellers<b>" + t.travellers + "</b></div>" +
      (t.payment ? "<div>Payment<b>" + esc(t.payment) + "</b></div>" : "") + "</div>" +
      (t.note ? '<p class="pf-lead" style="margin:14px 0 0">' + esc(t.note) + "</p>" : "") +
      '<details class="pf-ready"' + (done.length < CHECKS.length ? " open" : "") + "><summary>" + ring(done) +
      "<span>Ready to travel?<small>" + (done.length === CHECKS.length ? "All done. See you in India." : "Tick each step when it’s done.") + '</small></span></summary>' +
      '<ul class="pf-checks">' + CHECKS.map(function (c) {
        return '<li><label><input type="checkbox" data-item="' + c[0] + '"' + (done.indexOf(c[0]) > -1 ? " checked" : "") + "><span><b>" + c[1] + "</b><small>" + c[2] + "</small></span></label></li>";
      }).join("") + "</ul></details>" + plan +
      '</div><div class="stub"><div class="cd">' + (cd === 0 ? "1" : cd) + '</div><div class="cdl">' + (cd <= 1 ? "day to go" : "days to go") + "</div>" +
      (t.tour ? '<a href="' + esc(t.tour) + '">View tour</a>' : "") + "</div></article>";
  }

  /* ---------- past trips ---------- */
  var INKS = ["#2f6fb0", "#b0442f", "#2f8a5b", "#7a3fb0", "#a8651f"];
  function renderStamp(t, i) {
    var when = fmt(t.start, { month: "long", year: "numeric" });
    var place = t.route[0] || t.title;
    var rv = "reviews.html?trip=" + encodeURIComponent(t.title) + "&when=" + encodeURIComponent(when) + "#share";
    return '<article class="pf-stamp"><div class="ink" style="--c:' + INKS[i % INKS.length] + ";--r:" + ([-9, 6, -4, 10, -12][i % 5]) + 'deg"><div><b>' + esc(place.toUpperCase()) + "</b><small>" +
      esc(fmt(t.start, { month: "short", year: "numeric" }).toUpperCase()) + "</small></div></div>" +
      "<h3>" + esc(t.title) + "</h3><p>" + esc(range(t)) + "</p>" +
      (t.route.length > 1 ? "<p>" + esc(t.route.join(", ")) + "</p>" : "") +
      '<div class="pf-btns"><a class="btn green" href="' + rv + '">Write a review</a><a class="btn soft" href="' + esc(t.tour || "plan-my-trip.html") + '">Go again</a></div></article>';
  }

  /* ---------- page ---------- */
  function render() {
    var u = D.user, trips = D.trips || [];
    var live = trips.filter(function (t) { return t.status === "live"; });
    var up = trips.filter(function (t) { return t.status === "upcoming"; });
    var past = trips.filter(function (t) { return t.status === "past"; }).reverse();
    var first = (u.name || "").split(" ")[0] || "traveller";
    $("pfAv").textContent = first.charAt(0).toUpperCase();
    $("pfHello").textContent = "Namaste, " + first;
    $("pfSub").textContent = u.since ? "Travelling with Lyamii since " + fmt(u.since, { month: "long", year: "numeric" }) : "Your trips and details, in one place.";

    var st = $("pfStatus");
    st.hidden = false;
    if (live.length) {
      var L = live[0], today = L.days.filter(function (d) { return d.day === L.day_now; })[0];
      st.className = "pf-status";
      st.querySelector("span").textContent = "Day " + L.day_now + " of " + (L.nights + 1) + (today && today.place ? ". You’re in " + today.place + " today" : " of your trip");
    } else if (up.length) {
      st.className = "pf-status";
      var n = up[0].days_to_go;
      st.querySelector("span").textContent = up[0].title + (n <= 1 ? " starts tomorrow" : " starts in " + n + " days");
    } else {
      st.className = "pf-status calm";
      st.querySelector("span").textContent = past.length ? "Welcome back. Where to next?" : "No trips booked yet";
    }

    $("live").hidden = !live.length;
    $("navLive").hidden = !live.length;
    $("liveBox").innerHTML = live.map(renderLive).join("");
    $("nU").textContent = up.length; $("nP").textContent = past.length;
    $("upBox").innerHTML = up.length ? up.map(renderPass).join("") :
      '<div class="pf-empty"><p><strong>No upcoming trips</strong>Once you book with us, your dates, route and a checklist to get ready appear here.</p><div class="pf-btns"><a class="btn green" href="plan-my-trip.html">Plan my trip</a><a class="btn soft" href="tours.html">Browse tours</a></div></div>';
    $("pastBox").innerHTML = past.length ? '<div class="pf-stamps">' + past.map(renderStamp).join("") + "</div>" :
      '<div class="pf-empty"><p><strong>Your passport is still empty</strong>Every trip you finish with Lyamii gets a stamp here.</p></div>';
    fillForm();
    $("pfState").hidden = true; $("pf").hidden = false;
    watchNav();
  }

  function fillForm() {
    var f = $("pfForm"), p = D.profile, u = D.user;
    f.name.value = u.name || ""; f.email.value = u.email || ("Signed in with " + (u.provider || "your account"));
    f.phone.value = p.phone || ""; f.country.value = p.country || ""; f.diet.value = p.diet || "";
    f.pace.value = p.pace || ""; f.room.value = p.room || ""; f.notes.value = p.notes || "";
    $("pfInt").innerHTML = (D.options.interests || []).map(function (i) {
      return '<label><input type="checkbox" name="interests" value="' + esc(i) + '"' + (p.interests.indexOf(i) > -1 ? " checked" : "") + "><span>" + esc(i) + "</span></label>";
    }).join("");
    $("pfSince").textContent = u.since ? "Member since " + fmt(u.since) : "";
    $("pfVia").textContent = u.provider === "password" ? "Signed in with email and password" : "Signed in with " + (u.provider === "google" ? "Google" : u.provider === "instagram" ? "Instagram" : "your account");
  }

  var watching = false;
  function watchNav() {
    if (watching || !("IntersectionObserver" in window)) return;
    watching = true;
    var links = document.querySelectorAll(".pf-nav a");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".pf-sec").forEach(function (s) { io.observe(s); });
  }

  /* ---------- events ---------- */
  document.addEventListener("change", function (e) {
    var cb = e.target;
    if (!cb.matches || !cb.matches(".pf-checks input")) return;
    var card = cb.closest(".pf-pass"), id = card.dataset.trip, item = cb.dataset.item;
    var list = D.checks[id] = (D.checks[id] || []).filter(function (x) { return x !== item; });
    if (cb.checked) list.push(item);
    var r = card.querySelector(".pf-ring");
    r.style.setProperty("--p", Math.round(list.length / CHECKS.length * 100));
    r.dataset.n = list.length + "/" + CHECKS.length;
    card.querySelector(".pf-ready summary small").textContent = list.length === CHECKS.length ? "All done. See you in India." : "Tick each step when it’s done.";
    post("check", { trip: id, item: item, done: cb.checked }).then(function (j) { if (!j.ok) throw 0; }).catch(function () {
      cb.checked = !cb.checked;
      alert("We couldn’t save that. Please check your connection and try again.");
    });
  });

  $("pfForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, btn = f.querySelector("button[type=submit]"), msg = $("pfMsg");
    var body = {
      name: f.name.value, phone: f.phone.value, country: f.country.value, diet: f.diet.value,
      pace: f.pace.value, room: f.room.value, notes: f.notes.value,
      interests: Array.prototype.map.call(f.querySelectorAll("[name=interests]:checked"), function (x) { return x.value; })
    };
    btn.disabled = true; msg.className = "pf-msg"; msg.textContent = "Saving…";
    post("save", body).then(function (j) {
      if (!j.ok) { msg.className = "pf-msg err"; msg.textContent = j.error || "We couldn’t save your details."; return; }
      msg.className = "pf-msg ok"; msg.textContent = "Saved. We’ll use these when we plan your trips.";
      D.user.name = body.name; D.profile = Object.assign(D.profile, body);
      var first = body.name.split(" ")[0];
      $("pfHello").textContent = "Namaste, " + first; $("pfAv").textContent = first.charAt(0).toUpperCase();
    }).catch(function () {
      msg.className = "pf-msg err"; msg.textContent = "We couldn’t reach the server. Please try again.";
    }).then(function () { btn.disabled = false; });
  });

  $("pfOut").addEventListener("click", function () {
    fetch("api/auth.php?action=logout", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csrf: CSRF })
    }).then(function () { location.href = "login.html"; }, function () { location.href = "login.html"; });
  });

  /* ---------- load ---------- */
  fetch(API, { credentials: "same-origin" }).then(function (r) {
    if (r.status === 401) { location.replace("login.html?next=profile"); throw "out"; }
    return r.json();
  }).then(function (j) {
    if (!j || !j.ok) throw 0;
    D = j; CSRF = j.csrf; D.checks = D.checks || {};
    render();
  }).catch(function (e) {
    if (e === "out") return;
    state('<p>We couldn’t load your profile just now. Please refresh the page, or email <a href="mailto:support@lyamii.in">support@lyamii.in</a> if it keeps happening.</p><a class="btn green" href="login.html">Go to sign in</a>');
  });
})();
