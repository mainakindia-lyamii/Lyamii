/* My profile dashboard: a map of the guest's trips, the live trip, upcoming trips with a checklist,
   past trips as passport stamps, and the guest's details. Data comes from api/profile.php. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var API = "api/profile.php", CSRF = "", WA = "917319234506";
  var D = null, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* places we can pin on the map: [lat, lon] */
  var GEO = {
    "delhi": [28.61, 77.21], "new delhi": [28.61, 77.21], "agra": [27.18, 78.01], "jaipur": [26.91, 75.79], "jodhpur": [26.24, 73.02],
    "udaipur": [24.58, 73.71], "jaisalmer": [26.92, 70.91], "pushkar": [26.49, 74.55], "ajmer": [26.45, 74.64], "ranthambore": [26.02, 76.5],
    "ranakpur": [25.12, 73.47], "bikaner": [28.02, 73.31], "varanasi": [25.32, 82.97], "sarnath": [25.38, 83.02], "bodh gaya": [24.7, 84.99],
    "kolkata": [22.57, 88.36], "darjeeling": [27.04, 88.26], "gangtok": [27.33, 88.61], "sundarbans": [21.95, 88.9], "mumbai": [19.08, 72.88],
    "aurangabad": [19.88, 75.34], "ajanta": [20.55, 75.7], "ellora": [20.03, 75.18], "goa": [15.49, 73.83], "hampi": [15.34, 76.46],
    "mysore": [12.3, 76.64], "mysuru": [12.3, 76.64], "bengaluru": [12.97, 77.59], "bangalore": [12.97, 77.59], "coorg": [12.42, 75.74],
    "chennai": [13.08, 80.27], "mahabalipuram": [12.62, 80.19], "pondicherry": [11.94, 79.81], "puducherry": [11.94, 79.81],
    "madurai": [9.93, 78.12], "thanjavur": [10.79, 79.14], "kanyakumari": [8.08, 77.54], "kochi": [9.93, 76.27], "cochin": [9.93, 76.27],
    "munnar": [10.09, 77.06], "thekkady": [9.6, 77.16], "alleppey": [9.5, 76.34], "alappuzha": [9.5, 76.34], "kumarakom": [9.62, 76.43],
    "kovalam": [8.4, 76.98], "varkala": [8.73, 76.71], "hyderabad": [17.39, 78.49], "leh": [34.15, 77.58], "nubra": [34.6, 77.55],
    "pangong": [33.75, 78.66], "srinagar": [34.08, 74.8], "gulmarg": [34.05, 74.38], "amritsar": [31.63, 74.87], "dharamshala": [32.22, 76.32],
    "mcleod ganj": [32.24, 76.32], "shimla": [31.1, 77.17], "manali": [32.24, 77.19], "spiti": [32.23, 78.07], "kaza": [32.23, 78.07],
    "rishikesh": [30.09, 78.27], "haridwar": [29.95, 78.16], "khajuraho": [24.85, 79.93], "orchha": [25.35, 78.64], "gwalior": [26.22, 78.18],
    "bhopal": [23.26, 77.41], "kanha": [22.33, 80.61], "bandhavgarh": [23.72, 81.02], "puri": [19.81, 85.83], "bhubaneswar": [20.3, 85.82],
    "konark": [19.89, 86.09], "ahmedabad": [23.02, 72.57], "kutch": [23.24, 69.67], "bhuj": [23.24, 69.67], "gir": [21.12, 70.82],
    "guwahati": [26.14, 91.74], "kaziranga": [26.58, 93.17], "shillong": [25.58, 91.89], "port blair": [11.62, 92.73], "havelock": [11.97, 92.99],
    "kathmandu": [27.72, 85.32], "pokhara": [28.21, 83.99], "thimphu": [27.47, 89.64], "paro": [27.43, 89.41], "punakha": [27.59, 89.86],
    "colombo": [6.93, 79.86], "kandy": [7.29, 80.63], "sigiriya": [7.96, 80.76], "galle": [6.03, 80.22]
  };
  var INDIA = "M71 7.9 L78 6.1 L84 5.1 L89.5 6.9 L95.5 10.4 L100.5 14.8 L106 18.6 L112.5 21.7 L118.5 22.3 L121.5 17.5 L127 16.4 L133.5 20.1 L137.5 24.9 L138 31.8 L134.5 38.2 L129.5 44 L128.5 49.8 L126 53.5 L122.5 55.1 L121.5 58.8 L122.5 63.6 L123.5 68.4 L126 70.5 L131 70.5 L136 72.6 L140 75.8 L137.5 80.6 L136 84.3 L137 89.6 L140.5 93.3 L145.5 97 L150 100.7 L158 104.4 L167 108.1 L173 108.6 L180 111.8 L188 114.5 L195 116.4 L203 118.4 L210 118.7 L216.5 117.1 L215.5 114 L215 110.8 L215.5 106.5 L217 103.3 L218.5 102.3 L222.5 100.7 L224.5 103.3 L223.5 107.6 L224 110.2 L224.5 113.4 L230 115.3 L237 114 L244 114.7 L251 114.3 L255.5 113.4 L253 110.8 L251.2 106 L254.5 103.9 L259.5 102.3 L262 100.2 L267 96.5 L275 91.2 L280.5 88 L288 88 L294.5 89.6 L299.5 94.9 L303.5 98.6 L308 99.6 L308.5 102.8 L305.5 106.5 L301 109.2 L295 110.2 L290 113.4 L286.5 117.1 L284.5 121.9 L281.5 127.7 L281 132.5 L277.5 137.8 L276 142 L272.5 146.8 L269.5 150.5 L268 155.3 L265.5 160.6 L263.5 165.4 L258.5 160.6 L257.5 154.2 L254.5 154.8 L249.5 155.3 L246.5 150 L246.5 143.6 L251 142.6 L255.5 139.9 L257.5 135.7 L255 133.6 L250.5 132 L243 132 L236 131.4 L233.5 130.4 L233.5 124.5 L233.5 121.9 L229.5 120.8 L225.5 119.2 L221.5 119.2 L220.5 122.4 L219.5 126.7 L218 130.9 L219.5 134.6 L216.5 138.3 L218.5 142 L222.5 142.6 L222 146.8 L223.5 151 L223 155.3 L222 159.5 L224.5 162.7 L225.5 166.9 L223 169.6 L218 170.1 L215 169.1 L210.5 169.6 L205.5 171.2 L204 175.4 L203.5 179.1 L202 182.8 L198 187.8 L193.5 189.1 L189 191.9 L185.5 194 L181 198.2 L176 204 L170.5 208.3 L167.5 210.9 L162 215.2 L158.5 218.9 L158 222.6 L153 226.3 L147 228.4 L143.5 231.6 L139 233.7 L136 237.4 L136 242.7 L136.5 248.6 L137.5 253.3 L138 259.2 L137 265 L134 271.9 L133.5 277.7 L133.5 283 L133.5 289.4 L129.5 291 L126 294.1 L127 298.9 L129.2 300.8 L124 301.6 L119 304.2 L116 305.8 L112 310.1 L110.6 313.2 L105 310.1 L103 305.3 L100 302.1 L97.5 296.8 L96.7 292 L95 286.7 L92 279.8 L88 272.4 L84.5 266.6 L83 261.8 L81.5 256 L79 249.1 L76 241.7 L74 235.8 L72.5 232.1 L70 225.8 L68 218.4 L66.5 212 L64.5 204.6 L62.8 197.7 L63 191.9 L62.5 185.5 L62.5 179.1 L63 173.8 L61 168 L60 162.7 L57 165.9 L56 171.2 L51 176 L45.5 178.9 L41.2 178.3 L37.8 178.1 L35 173.8 L31 169.1 L27.5 165.4 L25 161.1 L31 160.6 L37 156.9 L36 155 L32 155.6 L28 156.3 L24 154.2 L21.5 152.6 L18.5 148.4 L17 145.8 L21.5 141.5 L28.5 141 L34.5 136.2 L36 128.8 L35.5 121.4 L37 114 L38 106 L44.5 101.2 L52.5 95.9 L60.5 91.7 L68 87.5 L74 81.6 L76.5 75.8 L80.5 70.5 L81 64.1 L84.5 59.9 L85.5 55.6 L82 52.5 L79.5 50.4 L71 49.3 L69 44.5 L69.5 39.8 L66.5 34.4 L64.5 28.6 L63 23.3 L66 19.1 L69.5 14.3 L70.5 10.6Z";
  function proj(ll) { return [(ll[1] - 66.5) * 10, (37.6 - ll[0]) * 10.6]; }
  function geo(name) { return GEO[String(name || "").toLowerCase().trim()] || null; }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function day(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(s, o) { return day(s).toLocaleDateString("en-GB", o || { day: "numeric", month: "short", year: "numeric" }); }
  function range(t) {
    var same = day(t.start).getFullYear() === day(t.end).getFullYear();
    return fmt(t.start, same ? { day: "numeric", month: "short" } : undefined) + " to " + fmt(t.end);
  }
  function plural(n, w) { return n + " " + w + (n === 1 ? "" : "s"); }
  function post(action, body) {
    return fetch(API + "?action=" + action, {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ csrf: CSRF }, body))
    }).then(function (r) { return r.json(); });
  }
  var toastT = 0;
  function toast(msg, bad) {
    var t = $("pfToast");
    t.textContent = msg; t.className = "px-toast show" + (bad ? " err" : "");
    clearTimeout(toastT); toastT = setTimeout(function () { t.className = "px-toast" + (bad ? " err" : ""); }, 2600);
  }
  var CHECK_SVG = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- first trip ideas (new guests) ---------- */
  var IDEAS = [
    { id: "golden-triangle", t: "Golden Triangle", s: "Delhi, Agra and Jaipur in one easy loop", d: 6, k: ["Heritage", "Food", "Photography"], r: ["Delhi", "Agra", "Jaipur"] },
    { id: "kerala", t: "Kerala", s: "Tea hills, spice gardens and a night on a houseboat", d: 8, k: ["Beaches", "Wellness", "Food", "Mountains"], r: ["Kochi", "Munnar", "Thekkady", "Alleppey"] },
    { id: "varanasi", t: "Varanasi", s: "Ganga aarti at dusk and the stupas of Sarnath", d: 6, k: ["Spiritual", "Heritage", "Photography"], r: ["Varanasi", "Sarnath"] },
    { id: "royal-rajasthan", t: "Rajasthan", s: "Forts, a desert camp and the lakes of Udaipur", d: 11, k: ["Heritage", "Festivals", "Crafts", "Photography"], r: ["Jaipur", "Jodhpur", "Jaisalmer", "Udaipur"] },
    { id: "ladakh", t: "Ladakh", s: "Leh, Nubra Valley and Pangong Lake", d: 8, k: ["Mountains", "Photography", "Spiritual"], r: ["Leh", "Nubra", "Pangong"] },
    { id: "rishikesh-yoga-retreat", t: "Rishikesh yoga retreat", s: "Morning yoga by the Ganga in the foothills", d: 7, k: ["Wellness", "Spiritual", "Mountains"], r: ["Haridwar", "Rishikesh"] },
    { id: "central-india-wildlife", t: "Tiger safari", s: "Kanha, Bandhavgarh and the temples of Khajuraho", d: 9, k: ["Wildlife", "Heritage", "Photography"], r: ["Kanha", "Bandhavgarh", "Khajuraho"] },
    { id: "goa", t: "Goa", s: "Old Goa churches, spice farms and quiet beaches", d: 6, k: ["Beaches", "Food", "Festivals"], r: ["Goa"] },
    { id: "odisha-temples-crafts", t: "Odisha", s: "Konark Sun Temple and villages of painters", d: 6, k: ["Crafts", "Heritage", "Spiritual"], r: ["Bhubaneswar", "Konark", "Puri"] },
    { id: "gujarat-kutch-gir", t: "Gujarat", s: "The white Rann of Kutch and the lions of Gir", d: 10, k: ["Crafts", "Wildlife", "Festivals"], r: ["Ahmedabad", "Bhuj", "Gir"] }
  ];
  function andList(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]; }
  function pickIdeas(likes) {
    return IDEAS.map(function (x, i) {
      var hit = x.k.filter(function (k) { return likes.indexOf(k) > -1; });
      return { x: x, hit: hit, score: hit.length * 100 - i };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 3);
  }
  function likesNow() {
    return Array.prototype.map.call($("pfForm").querySelectorAll("[name=interests]:checked"), function (x) { return x.value; });
  }

  /* ---------- hero map ---------- */
  function renderMap(trips, ideas) {
    var out = '<defs><pattern id="pxDots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".9" fill="rgba(184,243,155,.28)"/></pattern></defs>' +
      '<path class="px-land-glow" d="' + INDIA + '"/><path class="px-land" d="' + INDIA + '"/>';
    var pts = "", lbl = "", order = { past: 0, upcoming: 1, live: 2 }, any = false;
    trips.slice().sort(function (a, b) { return order[a.status] - order[b.status]; }).forEach(function (t) {
      var cls = t.status === "upcoming" ? "up" : t.status, xy = [];
      t.route.forEach(function (r) { var g = geo(r); if (g) xy.push({ p: proj(g), n: r }); });
      if (!xy.length) return;
      any = true;
      if (xy.length > 1) {
        var d = "M" + xy[0].p[0].toFixed(1) + " " + xy[0].p[1].toFixed(1);
        for (var i = 1; i < xy.length; i++) {
          var a = xy[i - 1].p, b = xy[i].p, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
          d += " Q" + (mx - dy * 0.18).toFixed(1) + " " + (my + dx * 0.18).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
        }
        out += '<path class="px-rt ' + cls + '" d="' + d + '"/>';
      }
      xy.forEach(function (q) { pts += '<circle class="px-pt ' + cls + '" cx="' + q.p[0].toFixed(1) + '" cy="' + q.p[1].toFixed(1) + '" r="' + (cls === "past" ? 2.6 : 3.2) + '"><title>' + esc(q.n) + "</title></circle>"; });
      if (t.status === "live") {
        var today = t.days.filter(function (x) { return x.day === t.day_now; })[0], g = today && geo(today.place);
        var here = g ? proj(g) : xy[0].p;
        pts += '<circle class="px-here" cx="' + here[0].toFixed(1) + '" cy="' + here[1].toFixed(1) + '" r="4"/><circle class="px-pt live" cx="' + here[0].toFixed(1) + '" cy="' + here[1].toFixed(1) + '" r="4.5"/>';
        lbl += '<text class="px-lbl" x="' + (here[0] + 8).toFixed(1) + '" y="' + (here[1] + 3.5).toFixed(1) + '">' + esc((today && today.place) || xy[0].n) + "</text>";
      }
      if (t.status === "upcoming" && !lbl) {
        lbl += '<text class="px-lbl" x="' + (xy[0].p[0] + 7).toFixed(1) + '" y="' + (xy[0].p[1] + 3.5).toFixed(1) + '">' + esc(xy[0].n) + "</text>";
      }
    });
    if (!any && ideas) {
      ideas.forEach(function (o) {
        var xy = o.x.r.map(geo).filter(Boolean).map(proj);
        if (xy.length > 1) {
          var d = "M" + xy[0][0].toFixed(1) + " " + xy[0][1].toFixed(1);
          for (var i = 1; i < xy.length; i++) {
            var a = xy[i - 1], b = xy[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
            d += " Q" + (mx - (b[1] - a[1]) * 0.18).toFixed(1) + " " + (my + (b[0] - a[0]) * 0.18).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
          }
          out += '<path class="px-rt idea" d="' + d + '"/>';
        }
        xy.forEach(function (q) { pts += '<circle class="px-pt idea" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="2.6"/>'; });
        var e = xy[xy.length - 1];
        lbl += '<text class="px-lbl idea" x="' + (e[0] + 7).toFixed(1) + '" y="' + (e[1] + 3.5).toFixed(1) + '">' + esc(o.x.t) + "</text>";
      });
    }
    $("pfMap").innerHTML = out + pts + lbl;
    $("pfMapTip").hidden = any || !!ideas;
    $("pfLegend").innerHTML = any ? '<span class="l-live">Now</span><span class="l-up">Upcoming</span><span class="l-past">Visited</span>' :
      '<span class="l-idea">Ideas to start with</span><span class="l-note">Your own trips will show here</span>';
    $("pfLegend").hidden = !any && !ideas;
  }

  /* ---------- live trip ---------- */
  function renderLive(t) {
    var total = t.nights + 1, today = null, next = null, tl = "";
    t.days.forEach(function (d) { if (d.day === t.day_now) today = d; if (d.day === t.day_now + 1) next = d; });
    for (var i = 1; i <= total; i++) {
      var d = t.days.filter(function (x) { return x.day === i; })[0];
      tl += '<li class="' + (i < t.day_now ? "done" : i === t.day_now ? "now" : "") + '"' + (i === t.day_now ? ' aria-current="step"' : "") + "><b>Day " + i + "</b><span>" + esc((d && d.place) || "") + "</span></li>";
    }
    var wa = "https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello Lyamii, I'm on my trip now (" + t.id + ").");
    return '<article class="px-live"><div class="px-live-top"><div>' +
      '<span class="px-tag"><i></i>On your trip now</span>' +
      "<h3>" + esc(t.title) + '</h3><p class="meta">' + esc(range(t)) + ", " + plural(t.travellers, "traveller") + "</p></div>" +
      '<div class="px-dayno"><b>' + t.day_now + "</b><span>of " + total + " days</span></div></div>" +
      '<ol class="px-tl" aria-label="Trip days">' + tl + "</ol>" +
      '<div class="px-today"><div class="px-panel"><div class="k">Today' + (today && today.place ? " in " + esc(today.place) : "") + "</div>" +
      (today ? "<h4>" + esc(today.title || "Your day") + "</h4><p>" + esc(today.plan) + "</p>" : "<h4>Enjoy your day</h4><p>Your guide has today’s plan. Message us any time if you need something.</p>") +
      '</div><div class="px-panel next"><div class="k">' + (next ? "Tomorrow" : "Last day") + "</div>" +
      (next ? "<h4>" + esc(next.title) + "</h4><p>" + esc(next.place) + "</p>" : "<h4>Safe travels home</h4><p>We’d love to hear how it went.</p>") + "</div></div>" +
      '<div class="px-btns">' +
      (t.guide.phone ? '<a class="btn green" href="tel:' + esc(t.guide.phone.replace(/\s/g, "")) + '">Call ' + esc(t.guide.name || "your guide") + "</a>" : "") +
      '<a class="btn soft" href="' + wa + '" target="_blank" rel="noopener">Message Lyamii</a>' +
      '<a class="btn sos" href="tel:112">Emergency 112</a></div></article>';
  }

  /* ---------- upcoming ---------- */
  var CHECKS = [
    ["passport", "Passport valid 6 months after your trip", "Check the expiry date and that you have two blank pages."],
    ["visa", "Visa approved", 'Most guests apply online for an e-Visa. <a href="before-you-go.html#visa">How to apply</a>'],
    ["insurance", "Travel insurance bought", "Make sure it covers medical care and cancellations."],
    ["flights", "Flight details sent to us", 'So your driver is waiting when you land. <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">Send on WhatsApp</a>'],
    ["health", "Food and health needs shared", 'Allergies, diet and mobility. <a href="#details">Add them in My details</a>'],
    ["essentials", "Read our Essentials guide", 'Money, SIM cards, scams to avoid. <a href="before-you-go.html">Open Essentials</a>']
  ];
  function readyText(n) {
    return n === CHECKS.length ? "All done. See you soon." : (CHECKS.length - n) + " of " + CHECKS.length + " steps left";
  }
  function renderUp(t) {
    var done = (D.checks && D.checks[t.id]) || [], r = t.route, n = done.length;
    var legs = r.length
      ? '<div class="px-legs"><div class="end"><b>' + esc(r[0]) + "</b><small>" + esc(fmt(t.start, { weekday: "short", day: "numeric", month: "short" })) + '</small></div><div class="mid"><span>' + plural(t.nights, "night") + '</span></div><div class="end r"><b>' + esc(r[r.length - 1]) + "</b><small>" + esc(fmt(t.end, { weekday: "short", day: "numeric", month: "short" })) + "</small></div></div>" +
        (r.length > 2 ? '<p class="px-via">via <b>' + r.slice(1, -1).map(esc).join("</b>, <b>") + "</b></p>" : "")
      : "";
    var plan = t.days.length ? '<details class="px-plan"><summary>Day-by-day plan</summary><ol>' + t.days.map(function (d) {
      return "<li><b>Day " + d.day + "</b><div><strong>" + esc(d.title) + "</strong>" + (d.place ? ", " + esc(d.place) : "") + (d.plan ? "<p>" + esc(d.plan) + "</p>" : "") + "</div></li>";
    }).join("") + "</ol></details>" : "";
    var cd = Math.max(1, t.days_to_go);
    return '<div class="px-up" data-trip="' + esc(t.id) + '">' +
      '<article class="px-pass"><div class="main"><div class="px-ptop"><span>Booking ' + esc(t.id) + "</span>" + (t.payment ? '<span class="paid">' + esc(t.payment) + "</span>" : "") + "</div>" +
      "<h3>" + esc(t.title) + "</h3>" + legs +
      '<div class="px-facts"><div>Dates<b>' + esc(range(t)) + "</b></div><div>Travellers<b>" + t.travellers + "</b></div><div>Length<b>" + plural(t.nights + 1, "day") + "</b></div></div>" +
      (t.note ? '<p class="px-note">' + esc(t.note) + "</p>" : "") + plan +
      '</div><div class="px-stub"><div class="px-cd">' + cd + '</div><div class="px-cdl">' + (cd === 1 ? "day to go" : "days to go") + "</div>" +
      (t.tour ? '<a href="' + esc(t.tour) + '">View tour</a>' : "") + "</div></article>" +
      '<section class="px-card px-ready" aria-label="Ready to travel checklist"><div class="px-ready-h"><div class="px-ring" style="--p:' + Math.round(n / CHECKS.length * 100) + '"><span>' + n + "/" + CHECKS.length + '</span></div><div><h3>Ready to travel?</h3><p class="rt">' + readyText(n) + "</p></div></div>" +
      '<ul class="px-checks">' + CHECKS.map(function (c) {
        return '<li><label><input type="checkbox" data-item="' + c[0] + '"' + (done.indexOf(c[0]) > -1 ? " checked" : "") + '><span class="px-box">' + CHECK_SVG + "</span><span><b>" + c[1] + "</b><small>" + c[2] + "</small></span></label></li>";
      }).join("") + "</ul></section></div>";
  }

  /* ---------- past ---------- */
  var INKS = ["#2f6fb0", "#b0442f", "#2f8a5b", "#7a3fb0", "#a8651f"];
  function renderStamp(t, i) {
    var when = fmt(t.start, { month: "long", year: "numeric" }), place = t.route[0] || t.title;
    var rv = "reviews.html?trip=" + encodeURIComponent(t.title) + "&when=" + encodeURIComponent(when) + "#share";
    return '<article class="px-stamp"><div class="px-ink" style="--c:' + INKS[i % INKS.length] + ";--r:" + [-9, 6, -4, 10, -12][i % 5] + 'deg"><div><b>' + esc(place.toUpperCase()) + "</b><small>" +
      esc(fmt(t.start, { month: "short", year: "numeric" }).toUpperCase()) + "</small></div></div>" +
      "<h3>" + esc(t.title) + "</h3><p>" + esc(range(t)) + "</p>" +
      '<div class="px-btns"><a class="btn green" href="' + rv + '">Write a review</a><a class="btn soft" href="' + esc(t.tour || "plan-my-trip.html") + '">Go again</a></div></article>';
  }

  /* ---------- new guest: getting started ---------- */
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function renderStart() {
    var p = D.profile, u = D.user;
    var steps = [
      { done: true, t: "Create your account", s: $("pfVia").textContent ? $("pfVia").textContent + "." : "You’re signed in." },
      { done: !!(p.phone && p.country), t: "Add your contact details", s: "Your phone or WhatsApp and the country you live in, so your trip planner can reach you.", a: '<a class="btn soft sm" href="#details" data-go="pf-phone">Add details</a>' },
      { done: (p.interests || []).length > 0, t: "Pick what you love", s: "Choose a few interests and we’ll suggest trips that suit you.", a: '<a class="btn soft sm" href="#details" data-go="pfInt">Choose interests</a>' },
      { done: false, t: "Plan your first trip", s: "Tell us your dates and ideas. We reply within 24 hours.", a: '<a class="btn green sm" href="plan-my-trip.html">Plan my trip</a>' }
    ];
    var n = steps.filter(function (x) { return x.done; }).length, next = -1;
    steps.forEach(function (x, i) { if (!x.done && next < 0) next = i; });
    return '<div class="px-start"><div class="px-start-top"><h3>' + (n === 1 ? "Your account is ready" : n === 3 ? "One step to go" : "Nicely done") + "</h3>" +
      '<div class="px-meter"><i><b style="width:' + (n / 4 * 100) + '%"></b></i><span>' + n + " of 4 done</span></div></div>" +
      '<ol class="px-steps">' + steps.map(function (x, i) {
        return '<li class="' + (x.done ? "done" : i === next ? "next" : "") + '"><span class="px-sn">' + (x.done ? TICK : i + 1) + "</span><b>" + x.t + "</b><p>" + esc(x.s) + "</p>" +
          (x.done ? '<span class="px-did">Done</span>' : x.a) + "</li>";
      }).join("") + "</ol></div>";
  }
  function renderIdeas() {
    var likes = likesNow(), picks = pickIdeas(likes);
    var any = picks.some(function (o) { return o.hit.length; });
    $("ideaSub").textContent = any ? "Picked for what you love: " + andList(likes) + "." :
      "Where most of our guests start. Pick what you love in My details and these will change to suit you.";
    $("ideaBox").innerHTML = '<div class="px-ideas">' + picks.map(function (o) {
      var x = o.x;
      return '<a class="px-idea" href="' + x.id + '.html"><figure><img src="images/tours/card/' + x.id + '.webp" alt="" width="640" height="480" loading="lazy"><span>' + x.d + " days</span></figure>" +
        "<div><h3>" + esc(x.t) + "</h3><p>" + esc(x.s) + "</p>" + (o.hit.length ? "<em>Matches " + esc(andList(o.hit)) + "</em>" : "<em>View tour</em>") + "</div></a>";
    }).join("") + "</div>";
    renderMap([], picks);
  }
  function ghostPassport() {
    return '<div class="px-passport px-blank"><article class="px-stamp"><div class="px-ink ghost" style="--r:-6deg"><div><b>YOUR FIRST TRIP</b><small>STAMP</small></div></div></article>' +
      '<article class="px-stamp" aria-hidden="true"><div class="px-ink ghost" style="--r:8deg"></div></article><article class="px-stamp" aria-hidden="true"><div class="px-ink ghost" style="--r:-3deg"></div></article>' +
      '<p class="px-blank-note"><strong>Your passport is still empty</strong>Every trip you finish with Lyamii adds a stamp here, with a quick way to review it or book it again.</p></div>';
  }

  /* ---------- counting numbers ---------- */
  function countUp(el, to) {
    if (reduce || to < 2) { el.textContent = to; return; }
    var t0 = performance.now(), dur = 900;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * k);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- page ---------- */
  function render() {
    var u = D.user, trips = D.trips || [];
    var live = trips.filter(function (t) { return t.status === "live"; });
    var up = trips.filter(function (t) { return t.status === "upcoming"; });
    var past = trips.filter(function (t) { return t.status === "past"; }).reverse();
    var first = (u.name || "").split(" ")[0] || "traveller";
    $("pfAv").textContent = first.charAt(0).toUpperCase();
    var isNew = !trips.length;
    document.body.classList.toggle("px-new", isNew);
    $("pfHello").textContent = "Namaste, " + first;
    var joinedToday = u.since && day(u.since).toDateString() === new Date().toDateString();
    $("pfSub").textContent = isNew ? (joinedToday ? "Joined Lyamii today" : u.since ? "Joined Lyamii in " + fmt(u.since, { month: "long", year: "numeric" }) : "Welcome to Lyamii") :
      u.since ? "Travelling with Lyamii since " + fmt(u.since, { month: "long", year: "numeric" }) : "Welcome back";
    $("pfCta").hidden = !isNew;

    var st = $("pfStatus"), sp = st.querySelector("span");
    st.hidden = false;
    if (live.length) {
      var L = live[0], td = L.days.filter(function (d) { return d.day === L.day_now; })[0];
      st.className = "pf-status"; sp.textContent = "Day " + L.day_now + " of " + (L.nights + 1) + (td && td.place ? ". You’re in " + td.place + " today" : " of your trip");
    } else if (up.length) {
      var n = up[0].days_to_go;
      st.className = "pf-status"; sp.textContent = up[0].title + (n <= 1 ? " starts tomorrow" : " starts in " + n + " days");
    } else {
      st.className = "pf-status calm"; sp.textContent = "Your account is ready";
    }

    // numbers: trips, places, days on the road (finished days only)
    var places = {}, daysOn = 0;
    past.concat(live).forEach(function (t) { t.route.forEach(function (r) { places[r.toLowerCase()] = 1; }); });
    past.forEach(function (t) { daysOn += t.nights + 1; });
    live.forEach(function (t) { daysOn += t.day_now; });
    $("pfStats").hidden = !trips.length;
    countUp($("sTrips"), trips.length); countUp($("sPlaces"), Object.keys(places).length); countUp($("sDays"), daysOn);

    fillForm();
    if (!isNew) renderMap(trips);
    $("liveBox").innerHTML = live.map(renderLive).join("");
    $("upHead").hidden = !up.length && live.length > 0;
    $("upHead").querySelector("h2").textContent = isNew ? "Get started" : "Upcoming trips";
    $("upHead").querySelector("p").textContent = isNew ? "Four quick steps, and we can plan a trip that fits you." : "Your booked trips, and what to sort out before you fly.";
    $("upBox").innerHTML = up.length ? up.map(renderUp).join("") : isNew ? renderStart() : (live.length ? "" :
      '<div class="px-empty"><p><strong>No upcoming trips</strong>Once you book with us, your dates, route and a checklist to get ready appear here.</p><div class="px-btns"><a class="btn green" href="plan-my-trip.html">Plan my trip</a><a class="btn soft" href="tours.html">Browse tours</a></div></div>');
    $("ideaHead").hidden = $("ideaBox").hidden = !isNew;
    if (isNew) renderIdeas();
    $("nUp").textContent = live.length + up.length; $("nUp").hidden = !(live.length + up.length);
    $("nPast").textContent = past.length; $("nPast").hidden = !past.length;
    $("pastBox").innerHTML = past.length ? '<div class="px-passport">' + past.map(renderStamp).join("") + "</div>" : ghostPassport();
    $("detSub").textContent = isNew ? "Fill these in once. We use them for every trip you plan with us." : "We use these to plan your trips, so you don’t have to repeat yourself.";
    $("pfState").hidden = true; $("pf").hidden = false; $("pfTabs").hidden = false;
    tabs();
  }

  /* ---------- details form ---------- */
  var saved = "";
  function snapshot() {
    var f = $("pfForm");
    return JSON.stringify({
      name: f.name.value, phone: f.phone.value, country: f.country.value, diet: f.diet.value, notes: f.notes.value,
      pace: (f.querySelector("[name=pace]:checked") || {}).value || "", room: (f.querySelector("[name=room]:checked") || {}).value || "",
      interests: Array.prototype.map.call(f.querySelectorAll("[name=interests]:checked"), function (x) { return x.value; })
    });
  }
  function setRadio(name, v) {
    var r = $("pfForm").querySelector("[name=" + name + '][value="' + (v || "") + '"]');
    if (r) r.checked = true;
  }
  function fillForm() {
    var f = $("pfForm"), p = D.profile, u = D.user;
    f.name.value = u.name || ""; f.email.value = u.email || ("Signed in with " + (u.provider || "your account"));
    f.phone.value = p.phone || ""; f.country.value = p.country || ""; f.diet.value = p.diet || ""; f.notes.value = p.notes || "";
    setRadio("pace", p.pace); setRadio("room", p.room);
    $("pfInt").innerHTML = (D.options.interests || []).map(function (i) {
      return '<label><input type="checkbox" name="interests" value="' + esc(i) + '"' + (p.interests.indexOf(i) > -1 ? " checked" : "") + "><span>" + esc(i) + "</span></label>";
    }).join("");
    $("pfSince").textContent = u.since ? "Member since " + fmt(u.since) : "";
    $("pfVia").textContent = u.provider === "password" ? "Signed in with email and password" : "Signed in with " + (u.provider === "google" ? "Google" : u.provider === "instagram" ? "Instagram" : "your account");
    saved = snapshot(); dirty();
  }
  function dirty() { $("pfSave").classList.toggle("show", snapshot() !== saved); }

  /* ---------- tabs ---------- */
  var tabsOn = false;
  function tabs() {
    var bar = $("pfTabbar"), ind = bar.querySelector(".px-ind"), links = bar.querySelectorAll("a");
    function move(a) {
      if (!a) return;
      links.forEach(function (x) { x.classList.toggle("on", x === a); if (x === a) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
      ind.style.left = a.offsetLeft + "px"; ind.style.width = a.offsetWidth + "px";
    }
    move(links[0]);
    if (tabsOn) return;
    tabsOn = true;
    addEventListener("resize", function () { move(bar.querySelector("a.on") || links[0]); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) move(bar.querySelector('a[href="#' + e.target.id + '"]')); });
      }, { rootMargin: "-35% 0px -55% 0px" });
      document.querySelectorAll(".px-sec").forEach(function (s) { io.observe(s); });
    }
  }

  /* ---------- events ---------- */
  document.addEventListener("change", function (e) {
    var cb = e.target;
    if (cb.closest && cb.closest("#pfForm")) { dirty(); return; }
    if (!cb.matches || !cb.matches(".px-checks input")) return;
    var box = cb.closest(".px-up"), id = box.dataset.trip, item = cb.dataset.item;
    var list = D.checks[id] = (D.checks[id] || []).filter(function (x) { return x !== item; });
    if (cb.checked) list.push(item);
    function paint() {
      var n = D.checks[id].length;
      box.querySelector(".px-ring").style.setProperty("--p", Math.round(n / CHECKS.length * 100));
      box.querySelector(".px-ring span").textContent = n + "/" + CHECKS.length;
      box.querySelector(".px-ready-h .rt").textContent = readyText(n);
    }
    paint();
    post("check", { trip: id, item: item, done: cb.checked }).then(function (j) {
      if (!j.ok) throw 0;
      if (cb.checked) toast(D.checks[id].length === CHECKS.length ? "All set. You’re ready to travel." : "Saved");
    }).catch(function () {
      cb.checked = !cb.checked;
      D.checks[id] = D.checks[id].filter(function (x) { return x !== item; });
      if (cb.checked) D.checks[id].push(item);
      paint();
      toast("We couldn’t save that. Please try again.", true);
    });
  });
  $("pfForm").addEventListener("input", dirty);
  $("pfDiscard").addEventListener("click", function () { fillForm(); if (document.body.classList.contains("px-new")) renderIdeas(); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-go]");
    if (!a) return;
    e.preventDefault();
    var el = $(a.getAttribute("data-go")), box = el.closest(".px-card") || el;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    box.classList.remove("px-flash"); void box.offsetWidth; box.classList.add("px-flash");
    setTimeout(function () { (el.matches("input") ? el : el.querySelector("input")).focus({ preventScroll: true }); }, reduce ? 0 : 600);
  });
  $("pfForm").addEventListener("change", function (e) {
    if (e.target.name === "interests" && document.body.classList.contains("px-new")) renderIdeas();
  });

  $("pfForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var body = JSON.parse(snapshot()), btn = $("pfSaveBtn");
    if (body.name.trim().length < 2) { toast("Please enter your name.", true); $("pfForm").name.focus(); return; }
    btn.disabled = true; btn.textContent = "Saving…";
    post("save", body).then(function (j) {
      if (!j.ok) { toast(j.error || "We couldn’t save your details.", true); return; }
      D.user.name = body.name; D.profile = Object.assign(D.profile, body);
      saved = snapshot(); dirty();
      var first = body.name.split(" ")[0];
      $("pfHello").textContent = "Namaste, " + first; $("pfAv").textContent = first.charAt(0).toUpperCase();
      if (document.body.classList.contains("px-new")) { $("upBox").innerHTML = renderStart(); renderIdeas(); }
      toast("Your details are saved");
    }).catch(function () {
      toast("We couldn’t reach the server. Please try again.", true);
    }).then(function () { btn.disabled = false; btn.textContent = "Save changes"; });
  });

  $("pfOut").addEventListener("click", function () {
    fetch("api/auth.php?action=logout", {
      method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ csrf: CSRF })
    }).then(function () { location.href = "login.html"; }, function () { location.href = "login.html"; });
  });
  addEventListener("beforeunload", function (e) { if (D && snapshot() !== saved) { e.preventDefault(); e.returnValue = ""; } });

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
    $("pfState").className = "";
    $("pfState").innerHTML = '<div class="px-err"><p>We couldn’t load your profile just now. Please refresh the page, or email <a href="mailto:support@lyamii.in">support@lyamii.in</a> if it keeps happening.</p><a class="btn green" href="login.html">Go to sign in</a></div>';
  });
})();
