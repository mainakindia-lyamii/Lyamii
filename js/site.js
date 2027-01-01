/* Lyamii site scripts: social links, sign-in name, and enquiry forms. */
(function () {
  /* While the page is scrolling, small decorative animations hold still so scrolling stays smooth. */
  var scrT = 0, root = document.documentElement;
  addEventListener("scroll", function () {
    if (!scrT) { root.classList.add("scrolling"); } else { clearTimeout(scrT); }
    scrT = setTimeout(function () { scrT = 0; root.classList.remove("scrolling"); }, 160);
  }, { passive: true });

  var WA = "917319234506", MAIL = "namaste@lyamii.in", API = "api/";

  /* Social links come from site-config.js. Icons with no link are hidden. */
  var S = window.LYAMII_SOCIAL || {};
  document.querySelectorAll("a[data-soc]").forEach(function (a) {
    var u = S[a.getAttribute("data-soc")];
    if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener me"; a.removeAttribute("data-soon"); }
    else { a.style.display = "none"; }
  });
  /* Homepage follow icons always show; they use a link once one is set. */
  document.querySelectorAll("a[data-link]").forEach(function (a) {
    var u = S[a.getAttribute("data-link")];
    if (u) { a.href = u; a.target = "_blank"; a.rel = "noopener me"; a.removeAttribute("data-soon"); }
  });
  /* Highlight the current section in the header. */
  var here = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "");
  var same = { "index": "/", "experience": "experiences", "blog-post": "blogs", "india-wildlife-first-safari-guide": "blogs", "quiet-morning-himalayas-india": "blogs", "attending-indian-wedding-travel-guide": "blogs", "responsible-village-tourism-india": "blogs", "rishikesh-yoga-wellness-travel-guide": "blogs", "gujarat-culture-crafts-travel-guide": "blogs", "kolkata-first-time-travel-guide": "blogs", "tamil-nadu-temple-travel-guide": "blogs", "kerala-coast-responsible-travel": "blogs", "india-festival-travel-guide": "blogs", "my-first-48-hours-in-india": "blogs", "rajasthan-more-than-i-imagined": "blogs", "varanasi-a-city-that-made-me-reflect": "blogs", "an-indian-family-invited-me-for-dinner": "blogs", "india-travel-guide-first-time-visitors": "blogs", "kerala-backwaters-taught-me-to-slow-down": "blogs", "indian-train-journey-became-a-destination": "blogs", "first-holi-in-india-festival-of-colours": "blogs", "indian-street-food-guide-for-foreigners": "blogs" };
  document.querySelectorAll("#nl a").forEach(function (a) {
    if (a.getAttribute("href") === (same[here] || here)) { a.classList.add("here"); a.setAttribute("aria-current", "page"); }
  });
  document.querySelectorAll(".socs").forEach(function (row) {
    var any = Array.prototype.some.call(row.querySelectorAll("a[data-soc]"), function (a) { return a.style.display !== "none"; });
    if (!any && row.querySelector("a[data-soc]")) { row.style.display = "none"; }
  });

  /* Show the first name on the Login button when signed in. */
  function cookie(n) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
    if (!m) { return ""; }
    try { return decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { return ""; }
  }
  var nm = cookie("lyamii_name");
  /* phones hide the header button, so the menu always carries a Sign in / My profile link */
  var upDir = /\/(festivals|workshops)\//.test(location.pathname) ? "../" : ""; /* festival pages sit one folder down */
  var nl = document.getElementById("nl");
  if (nl && !nl.querySelector("a.mlogin")) {
    var ml = document.createElement("a");
    ml.className = "mlogin"; ml.href = upDir + "login"; ml.textContent = "Sign in";
    nl.appendChild(ml);
  }
  var onProfile = /\/profile(\.html)?$/.test(location.pathname);
  if (nm) {
    var initial = nm.charAt(0).toUpperCase();
    document.querySelectorAll(".top nav>a.btn.green").forEach(function (a) {
      a.classList.add("me"); a.href = upDir + "profile"; a.title = "Signed in as " + nm;
      a.innerHTML = '<span class="me-av" aria-hidden="true"></span><span class="me-t">My profile</span>';
      a.firstChild.textContent = initial;
      if (onProfile) a.setAttribute("aria-current", "page");
    });
    document.querySelectorAll("a.mlogin").forEach(function (a) {
      a.href = upDir + "profile"; a.textContent = "My profile (" + nm + ")";
      if (onProfile) { a.setAttribute("aria-current", "page"); a.classList.add("here"); }
    });
  }

  /* Enquiry forms */
  var TYPES = { ef: "enquiry", pf: "plan", nt: "notify", nf: "newsletter", rf: "review" };
  var SUBJ = { ef: "Travel enquiry", pf: "Trip planning request", nt: "Notify me", nf: "Newsletter signup", rf: "Guest review" };

  Object.keys(TYPES).forEach(function (id) {
    var f = document.getElementById(id);
    if (!f || f.querySelector("input[name=website]")) { return; }
    var h = document.createElement("input");
    h.type = "text"; h.name = "website"; h.tabIndex = -1; h.autocomplete = "off";
    h.setAttribute("aria-hidden", "true");
    h.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    f.appendChild(h);
  });

  function collect(form) {
    var o = {};
    new FormData(form).forEach(function (v, k) {
      if (k === "website") { return; }
      if (o[k] !== undefined) { o[k] = [].concat(o[k], v); } else { o[k] = v; }
    });
    return o;
  }
  function list(v) { return Array.isArray(v) ? v.join(", ") : (v || ""); }

  function message(id, o) {
    if (id === "pf") {
      return ["Hello Lyamii! I\u2019d like help planning a trip.", "",
        "Destinations: " + (list(o.dest) || "Not sure yet"),
        "Trip style: " + (list(o.style) || "Open"),
        "Dates: " + (o.dates || "Not sure yet") + (o.flex ? " (flexible)" : ""),
        "Trip length: " + (o.len || ""),
        "Travellers: " + (o.adults || "") + " adult(s), " + (o.kids || "0") + " child(ren)",
        "Budget per person: " + (o.budget || ""),
        "Stay: " + (o.stay || ""),
        "Notes: " + (o.note || "None"), "",
        "Name: " + (o.name || ""),
        "Contact: " + (o.contact || "") + " (prefers " + (o.pref || "WhatsApp") + ")"].join("\n");
    }
    if (id === "nt") {
      return "Hello Lyamii! Please keep me posted about " + document.title.split("|")[0].trim() + ".\nName: " + (o.name || "") + "\nContact: " + (o.contact || "");
    }
    if (id === "nf") { return "Please add me to the Lyamii newsletter: " + (o.contact || ""); }
    if (id === "rf") {
      return ["Hello Lyamii! Here is my review.", "", "Name: " + (o.name || ""), "Country: " + (o.country || ""),
        "Trip: " + (o.trip || ""), "Travelled: " + (o.travelled || ""), "Rating: " + (o.rating || "") + " / 5",
        o.title ? "Headline: " + o.title : "", "", o.review || "", "", "Consent to publish: " + (o.consent || "No"),
        "Contact: " + (o.contact || "")].filter(function (x, i, a) { return x !== "" || a[i - 1] !== ""; }).join("\n");
    }
    return ["Hello Lyamii! I\u2019d like to enquire" + (o.topic ? " about " + o.topic : "") + ".",
      "Name: " + (o.name || ""), "Contact: " + (o.contact || ""),
      o.dates ? "When: " + o.dates : "", o.travellers ? "Travellers: " + o.travellers : "",
      o.country ? "Country: " + o.country : "", o.note || ""].filter(Boolean).join("\n");
  }

  /* An enquiry nobody can answer is lost: check that the contact looks like an email or a phone number. */
  function badContact(v) {
    v = String(v || "").trim();
    if (v.indexOf("@") >= 0) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "That email address looks incomplete. Please check it."; }
    var n = v.replace(/\D/g, "").length;
    return n >= 7 && n <= 16 ? "" : "Please enter an email address, or a phone number with its country code (for example +44 7700 900123).";
  }

  /* Where this visit started, so the team knows which page or site brings enquiries. Kept only until the tab closes. */
  var SRC = {};
  try {
    SRC = JSON.parse(sessionStorage.getItem("ly_src") || "null");
    if (!SRC) {
      var rf = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "", qs = new URLSearchParams(location.search);
      SRC = { first_page: location.pathname, came_from: rf && rf !== location.hostname.replace(/^www\./, "") ? rf : "direct" };
      var cp = ["utm_source", "utm_medium", "utm_campaign"].map(function (k) { return (qs.get(k) || "").slice(0, 60); }).filter(Boolean).join(" / ");
      if (cp) { SRC.campaign = cp; }
      sessionStorage.setItem("ly_src", JSON.stringify(SRC));
    }
  } catch (e) { SRC = SRC || {}; }

  /* After an enquiry: say what happens next, and offer WhatsApp for a faster start. */
  function thanks(form, o, mailed) {
    var old = form.parentNode.querySelector(".ly-ok"); if (old) { old.remove(); }
    var st = form.nextElementSibling; if (st && st.classList.contains("fstat")) { st.remove(); }
    var box = document.createElement("div"), dlg = form.closest("dialog"), first = String(o.name || "").trim().split(/\s+/)[0];
    var about = list(o.topic) || list(o.dest) || "my trip";
    box.className = "ly-ok"; box.tabIndex = -1; box.setAttribute("role", "status");
    box.innerHTML = '<h3></h3><p class="m"></p><ol><li>We read your message and check your dates.</li><li>Within 24 hours you get a day-by-day plan with a price.</li><li>You change what you like. You pay nothing until you are happy and decide to book.</li></ol>' +
      '<div class="ly-ok-b"><a class="btn green" target="_blank" rel="noopener">Continue on WhatsApp</a><button type="button" class="btn">Done</button></div>';
    box.querySelector("h3").textContent = "Thank you" + (first ? ", " + first : "") + ". We have your enquiry.";
    var m = box.querySelector(".m");
    m.textContent = mailed ? "We have sent a confirmation to " + o.contact + ". If you cannot see it, please look in your spam folder." : "We will reply to " + o.contact + ".";
    box.querySelector("a").href = "https://wa.me/" + WA + "?text=" + encodeURIComponent("Hello Lyamii! I have just sent an enquiry about " + about + ". My name is " + (o.name || "") + ".");
    var hide = [form].concat([].filter.call(form.parentNode.children, function (n) { return dlg && n !== form && n.matches("p"); }));
    hide.forEach(function (n) { n.classList.add("ly-hide"); });
    function back() { box.remove(); hide.forEach(function (n) { n.classList.remove("ly-hide"); }); }
    form.parentNode.insertBefore(box, form.nextSibling);
    box.querySelector("button").addEventListener("click", function () { if (dlg && dlg.open) { dlg.close(); } else { back(); } });
    if (dlg) { dlg.addEventListener("close", back, { once: true }); } else { box.style.gridColumn = "1";  box.scrollIntoView({ block: "center" }); }
    box.focus({ preventScroll: true });
  }

  function status(form, text, kind) {
    var el = form.nextElementSibling;
    if (!el || !el.classList.contains("fstat")) {
      el = document.createElement("div"); el.className = "fstat"; el.setAttribute("role", "status");
      form.parentNode.insertBefore(el, form.nextSibling);
    }
    el.className = "fstat " + (kind || ""); el.textContent = text;
  }

  document.addEventListener("submit", function (e) {
    var f = e.target, id = f && f.id;
    if (!id || !TYPES[id]) { return; }
    e.preventDefault(); e.stopImmediatePropagation();
    var mode = (e.submitter && e.submitter.value) || "mail";
    var o = collect(f);
    if (id === "nf") { var em = f.querySelector("input[type=email]"); o.contact = em ? em.value : ""; }

    if ((id === "ef" || id === "pf") && mode !== "wa") {
      var bad = badContact(o.contact);
      if (bad) { status(f, bad, "err"); var ci = f.querySelector("[name=contact]"); if (ci) { ci.focus(); } return; }
    }

    if (mode === "wa") {
      if (window.lyTrack) { window.lyTrack("whatsapp_click", { form: TYPES[id] }); }
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(message(id, o)), "_blank", "noopener");
      status(f, "Opening WhatsApp\u2026"); return;
    }

    var btn = e.submitter; if (btn) { btn.disabled = true; }
    var anim = btn && btn.classList.contains("snd") ? sndStart(btn) : null, t0 = Date.now();
    status(f, anim ? "" : "Sending\u2026");
    var hp = f.querySelector("input[name=website]");
    var payload = Object.assign({ type: TYPES[id], page: location.pathname }, SRC, o, { website: hp ? hp.value : "" });

    fetch(API + "enquiry.php", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); })
      .then(function (x) {
        if (x.j && x.j.ok) {
          if (window.lyTrack) { window.lyTrack("generate_lead", { form: TYPES[id] }); }
          var okMsg = id === "rf" ? "Thank you for your review! We\u2019ll publish it once we\u2019ve read it." : "Thank you! We have your message and will reply soon.";
          if (id === "ef" || id === "pf") {
            setTimeout(function () {
              if (anim) { sndDone(btn); }
              setTimeout(function () { thanks(f, o, !!x.j.confirmed); f.reset(); if (anim) { sndReset(btn); } else if (btn) { btn.disabled = false; } }, anim ? 1100 : 0);
            }, anim ? Math.max(0, 900 - (Date.now() - t0)) : 0);
          } else if (anim) {
            setTimeout(function () {
              sndDone(btn);
              setTimeout(function () { sndThanks(btn); status(f, okMsg, "ok"); f.reset(); }, 1300);
              setTimeout(function () { sndReset(btn); }, 6500);
            }, Math.max(0, 900 - (Date.now() - t0)));
          } else {
            status(f, okMsg, "ok"); f.reset();
          }
        } else if (x.r.status === 422 || x.r.status === 429) {
          if (anim) { sndReset(btn); }
          status(f, (x.j && x.j.error) || "Please check your details and try again.", "err");
        } else { throw new Error("send failed"); }
      })
      .catch(function () {
        if (anim) { sndReset(btn); }
        status(f, "We couldn\u2019t send that directly, so we\u2019re opening your email app instead.", "err");
        location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(SUBJ[id]) + "&body=" + encodeURIComponent(message(id, o));
      })
      .then(function () { if (btn && !anim) { btn.disabled = false; } });
  }, true);

  /* Animated send button for the enquiry and trip-planning forms: shrinks to a circle, the plane flies off,
     then a check and a burst of colour, and a short thank-you before it returns to normal. */
  var SND_COLS = ["#2ec4b6", "#f4a523", "#ff4f8b"];
  function sndSetup(b) {
    if (b.classList.contains("snd")) { return; }
    var label = b.textContent.trim(), burst = "";
    for (var k = 0; k < 12; k++) { burst += '<i style="--a:' + (k * 30) + 'deg;--c:' + SND_COLS[k % 3] + '"></i>'; }
    b.classList.add("snd"); b.dataset.label = label;
    b.innerHTML = '<span class="snd-l">' + label + '</span>' +
      '<svg class="snd-p" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 21 3l-6.5 18-3.2-7.3L3 11.5Z"/><path d="m11.3 13.7 3.4-3.4"/></svg>' +
      '<svg class="snd-s" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg>' +
      '<svg class="snd-k" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>' +
      '<span class="snd-b" aria-hidden="true">' + burst + '</span>';
  }
  function sndStart(b) {
    var w = b.offsetWidth, h = b.offsetHeight;
    b.dataset.w = w; b.style.width = w + "px"; void b.offsetWidth;
    b.classList.add("is-busy"); b.style.width = h + "px"; b.setAttribute("aria-label", "Sending");
    return true;
  }
  function sndDone(b) { b.classList.remove("is-busy"); b.classList.add("is-done"); b.setAttribute("aria-label", "Sent"); }
  function sndThanks(b) {
    b.classList.remove("is-done"); b.classList.add("is-thanks");
    b.querySelector(".snd-l").textContent = "Sent. Thank you!";
    b.style.width = Math.max(+b.dataset.w || 0, 170) + "px";
  }
  function sndReset(b) {
    b.classList.remove("is-busy", "is-done", "is-thanks"); b.removeAttribute("aria-label");
    b.querySelector(".snd-l").textContent = b.dataset.label; b.style.width = ""; b.disabled = false;
  }
  document.querySelectorAll('#ef button[value="mail"], #pf button[value="mail"]').forEach(sndSetup);
})();

/* Tour cards: 4:3 photo slot. Put the photo in images/tours/<page-name>.jpg and it appears by itself. */
(function(){var S="golden-triangle royal-rajasthan kerala himalayan-escape northeast-india varanasi kashmir goa andaman ladakh south-india-temples buddhist-india central-india-wildlife darjeeling-sikkim karnataka nepal bhutan sri-lanka japan thailand south-korea indonesia vietnam philippines kazakhstan uzbekistan mongolia laos uae malaysia-singapore golden-triangle-ranthambore golden-triangle-varanasi mumbai-ajanta-ellora amritsar-dharamshala rishikesh-yoga-retreat kerala-ayurveda-wellness grand-south-india spiti-valley gujarat-kutch-gir madhya-pradesh-heritage odisha-temples-crafts kolkata-sundarbans hampi-goa hyderabad-telangana rajasthan-honeymoon".split(" "),X=["jpg","jpeg","png","webp","JPG"];
function fill(root){[].slice.call(root.querySelectorAll("a.tc,a.dest")).concat(root.matches&&root.matches("a.tc,a.dest")?[root]:[]).forEach(function(a){
 if(a.querySelector(".cph"))return;
 var s=(a.getAttribute("href")||"").split(/[?#]/)[0].replace(/\.html$/,"");if(S.indexOf(s)<0)return;
 var b=document.createElement("span"),m=new Image(),i=-1;b.className="cph";
 m.alt=(a.querySelector("h3,b")||a).textContent+" tour";m.loading="lazy";m.decoding="async";m.onload=function(){m.className="ok"};
 /* Small, fast card photo first (images/tours/card/<page>.webp); the full-size photo is the fallback. */
 m.onerror=function(){if(++i<X.length)m.src="images/tours/"+s+"."+X[i]+"?v=20261218";else m.remove()};
 b.appendChild(m);
 a.classList.remove("ph");a.removeAttribute("style");a.classList.add("has-cph");a.insertBefore(b,a.firstChild);
 /* Set the address only once the photo is on the page, so the browser can wait until it is near the screen. */
 m.src="images/tours/card/"+s+".webp?v=20261226"})}
fill(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.tagName!=="IMG")fill(n)})})}).observe(document.body,{childList:true,subtree:true})})();

/* Content below the screen eases in once as you reach it. Nothing already visible is touched. */
(function () {
  if (window.LYAMII_MOTION || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".soon-cover, .mappage")) { return; }
  var list = [], H = innerHeight;
  function walk(el, depth) {
    Array.prototype.forEach.call(el.children, function (c) {
      if (/^(SCRIPT|STYLE|DIALOG)$/.test(c.tagName) || /fixed|sticky/.test(getComputedStyle(c).position)) { return; }
      if (c.offsetHeight > H * 0.8 && c.children.length && depth < 4 && c.tagName !== "FORM" && c.scrollWidth <= c.clientWidth + 4) { walk(c, depth + 1); }
      else if (c.offsetHeight && c.getBoundingClientRect().top > H) { list.push(c); }
    });
  }
  var main = document.querySelector("main");
  if (!main) { return; }
  walk(main, 0);
  function done(el) { el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }
  var io = new IntersectionObserver(function (es) {
    var n = 0;
    /* anything already scrolled past (a fast jump) is simply shown */
    list.forEach(function (el) { if (el.classList.contains("rv") && !el.classList.contains("in") && el.getBoundingClientRect().bottom < 0) { io.unobserve(el); done(el); } });
    es.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) { return; }
      var el = e.target; io.unobserve(el);
      el.style.transitionDelay = Math.min(n++, 3) * 70 + "ms"; el.classList.add("in");
      setTimeout(function () { done(el); }, 900);
    });
  }, { rootMargin: "0px 0px -6% 0px" });
  list.forEach(function (el) { el.classList.add("rv"); io.observe(el); });
  var t;
  addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(function () {
    list.forEach(function (el) { if (el.classList.contains("rv") && !el.classList.contains("in")) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) { io.unobserve(el); el.classList.add("in"); setTimeout(function () { done(el); }, 900); } } });
  }, 180); }, { passive: true });
  addEventListener("beforeprint", function () { list.forEach(done); });
  document.addEventListener("focusin", function (e) { var el = e.target.closest(".rv"); if (el) { done(el); } });
})();

/* Currency: show euro prices in the visitor's chosen currency (approximate).
   Rates live in site-config.js. The choice is remembered on this device. */
(function () {
  var R = window.LYAMII_RATES; if (!R) { return; }
  var SYM = { EUR: "€", USD: "US$", GBP: "£", AUD: "A$", CAD: "C$", INR: "₹" };
  var KEY = "lyamii-cur", cur = "EUR";
  try { cur = localStorage.getItem(KEY) || "EUR"; } catch (e) {}
  if (!R[cur]) { cur = "EUR"; }
  var RX = /€\s?(\d[\d,]*)/g;

  function fmt(eur) {
    if (cur === "EUR") { return "€" + eur.toLocaleString("en-GB"); }
    var v = eur * R[cur], step = cur === "INR" ? 1000 : 10;
    v = Math.round(v / step) * step;
    return "≈ " + SYM[cur] + v.toLocaleString(cur === "INR" ? "en-IN" : "en-GB");
  }
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, todo = [];
    while ((n = w.nextNode())) {
      if (n.parentNode && (n.parentNode.closest(".cur-pick") || n.parentNode.tagName === "SCRIPT")) { continue; }
      if (n.__eur === undefined && RX.test(n.nodeValue)) { n.__eur = n.nodeValue; }
      RX.lastIndex = 0;
      if (n.__eur !== undefined) { todo.push(n); }
    }
    todo.forEach(function (t) {
      var out = t.__eur.replace(RX, function (_, d) { return fmt(parseInt(d.replace(/,/g, ""), 10)); });
      if (t.nodeValue !== out) { t.nodeValue = out; }
    });
  }
  function picker() {
    var wrap = document.createElement("label"); wrap.className = "cur-pick";
    var s = document.createElement("select"); s.setAttribute("aria-label", "Show prices in");
    Object.keys(R).forEach(function (c) { var o = document.createElement("option"); o.value = c; o.textContent = c; if (c === cur) { o.selected = true; } s.appendChild(o); });
    s.addEventListener("change", function () {
      cur = s.value; try { localStorage.setItem(KEY, cur); } catch (e) {}
      document.querySelectorAll(".cur-pick select").forEach(function (x) { x.value = cur; });
      walk(document.body);
    });
    wrap.appendChild(document.createTextNode("Prices in ")); wrap.appendChild(s);
    return wrap;
  }
  function note() {
    var p = document.createElement("small"); p.className = "cur-note";
    p.textContent = "Other currencies are approximate. We quote and confirm prices in euros.";
    return p;
  }
  var book = document.querySelector(".book .pr");
  if (book) { book.parentNode.insertBefore(picker(), book.nextSibling); }
  var copy = document.querySelector("footer .copy");
  if (copy) { var d = document.createElement("div"); d.className = "cur-foot"; d.appendChild(picker()); d.appendChild(note()); copy.parentNode.insertBefore(d, copy); }
  /* Prices are written in euros, so there is nothing to do until another currency is chosen. After that,
     only newly added content is converted, not the whole page again. */
  if (cur !== "EUR") { walk(document.body); }
  var added = [], busy = false;
  new MutationObserver(function (ms) {
    if (cur === "EUR") { return; }
    ms.forEach(function (m) { m.addedNodes.forEach(function (n) { added.push(n); }); });
    if (busy || !added.length) { return; } busy = true;
    requestAnimationFrame(function () {
      var list = added; added = []; busy = false;
      list.forEach(function (n) {
        if (!n.isConnected) { return; }
        if (n.nodeType === 1) { walk(n); } else if (n.nodeType === 3 && n.parentNode) { walk(n.parentNode); }
      });
    });
  }).observe(document.body, { childList: true, subtree: true });
})();

/* Accessibility: a "skip to content" link for keyboard users. */
(function () {
  var m = document.querySelector("main"); if (!m) { return; }
  if (!m.id) { m.id = "main"; }
  if (!m.hasAttribute("tabindex")) { m.setAttribute("tabindex", "-1"); }
  var a = document.createElement("a"); a.className = "skip"; a.href = "#" + m.id; a.textContent = "Skip to content";
  document.body.insertBefore(a, document.body.firstChild);
})();

/* 3D tour cards: tilt toward the pointer (mouse only), glare and photo parallax follow it. Phones keep the plain card. */
(function(){
 if(!window.matchMedia||!matchMedia("(hover:hover) and (pointer:fine)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 var cur=null,raf=0,ev=null,SEL="a.tc.has-cph,a.dest.has-cph",P=["--rx","--ry","--gx","--gy","--px","--py"];
 function paint(){raf=0;if(!cur||!ev)return;var r=cur.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width,y=(ev.clientY-r.top)/r.height,s=cur.style;
  s.setProperty("--ry",((x-.5)*9).toFixed(2)+"deg");s.setProperty("--rx",((.5-y)*7).toFixed(2)+"deg");
  s.setProperty("--gx",(x*100).toFixed(1)+"%");s.setProperty("--gy",(y*100).toFixed(1)+"%");
  s.setProperty("--px",((x-.5)*2).toFixed(2));s.setProperty("--py",((y-.5)*2).toFixed(2))}
 function release(a){if(!a)return;a.classList.remove("tilt");P.forEach(function(p){a.style.removeProperty(p)})}
 document.addEventListener("pointermove",function(e){
  if(e.pointerType!=="mouse")return;
  var a=e.target.closest?e.target.closest(SEL):null;
  if(a!==cur){release(cur);cur=a;if(a)a.classList.add("tilt")}
  if(cur){ev=e;if(!raf)raf=requestAnimationFrame(paint)}
 },{passive:true});
 document.addEventListener("pointerleave",function(){release(cur);cur=null},true);
 window.addEventListener("scroll",function(){release(cur);cur=null},{passive:true});
})();


/* Footer link to the Festivals of India guide. Added here, in the shared script, so no page has to be edited. */
(function(){
  function add(){
    var foot=document.querySelector("footer");if(!foot||foot.querySelector('a[href$="festivals"]'))return;
    var up=/\/(festivals|workshops)\//.test(location.pathname)?"../":"";
    var hs=[].slice.call(foot.querySelectorAll("h5")),h=hs.filter(function(x){return /^(travel|explore)$/i.test(x.textContent.trim())})[0];
    var ul=h&&h.nextElementSibling;if(!ul||ul.tagName!=="UL")return;
    var li=document.createElement("li"),a=document.createElement("a");a.href=up+"festivals";a.textContent="Festivals";li.appendChild(a);ul.appendChild(li);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",add);else add();
})();

/* Footer link to the Languages page, added to every page. */
(function () {
  var f = document.querySelector('footer .ft-grid a[href$="festivals"]'), ul = f && f.closest("ul");
  if (!ul || ul.querySelector('a[href$="languages"]')) { return; }
  var li = document.createElement("li"), a = document.createElement("a");
  a.href = "/languages"; a.textContent = "Languages of India"; li.appendChild(a); ul.appendChild(li);
})();

/* Faster page changes.
   A page starts downloading when a visitor points at its link, touches it, or rests on its tour card,
   so it is usually ready by the time they tap. Nothing is fetched early on slow or data-saving connections. */
(function () {
  var c = navigator.connection || {}, root = document.documentElement;
  var skip = /^\/(api|private)\/|^\/(login|profile|my-tour|trip-pass|team-desk)(\.html)?$|\.(pdf|jpe?g|png|webp|zip)$/i;
  var asked = {}, cards = 0;

  function target(a) {
    if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download") || a.hasAttribute("data-enq") || a.hasAttribute("data-soon") || a.hasAttribute("data-video")) { return null; }
    var u; try { u = new URL(a.href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin || skip.test(u.pathname) || u.pathname + u.search === location.pathname + location.search) { return null; }
    return u;
  }
  function early(a) {
    var u = target(a), k = u && u.pathname + u.search;
    if (!u || asked[k]) { return; }
    asked[k] = 1;
    try { fetch(k, { credentials: "same-origin", headers: { Accept: "text/html" }, priority: "low" }).catch(function () { delete asked[k]; }); } catch (e) {}
  }

  if (!c.saveData && !/2g/.test(c.effectiveType || "") && window.fetch) {
    var wait = 0;
    document.addEventListener("pointerover", function (e) {
      if (e.pointerType !== "mouse" || !e.target.closest) { return; }
      var a = e.target.closest("a[href]"); clearTimeout(wait);
      if (a) { wait = setTimeout(function () { early(a); }, 70); }
    }, { passive: true });
    document.addEventListener("touchstart", function (e) { early(e.target.closest && e.target.closest("a[href]")); }, { passive: true });
    document.addEventListener("focusin", function (e) { early(e.target.closest && e.target.closest("a[href]")); });

    /* phones have no pointer to follow: a card somebody pauses on is fetched, up to six on a page */
    if (matchMedia("(hover: none)").matches && window.IntersectionObserver) {
      addEventListener("load", function () {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            var a = e.target; clearTimeout(a.__ly);
            if (e.isIntersecting) { a.__ly = setTimeout(function () { io.unobserve(a); if (cards < 6) { cards++; early(a); } }, 900); }
          });
        }, { threshold: 0.75 });
        document.querySelectorAll("a.tc, a.dest, a.cl-c").forEach(function (a) { io.observe(a); });
      });
    }

    /* Chrome and Edge can also draw the next page while the finger is still going down */
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
      var r = document.createElement("script"); r.type = "speculationrules";
      r.textContent = JSON.stringify({ prerender: [{ eagerness: "conservative", where: { and: [
        { href_matches: "/*" },
        { not: { href_matches: ["/api/*", "/private/*", "/login*", "/profile*", "/my-tour*", "/trip-pass*", "/team-desk*", "/magazines*", "/*.pdf"] } },
        { not: { selector_matches: "[target=_blank],[data-enq],[data-soon],[data-video],[download]" } }
      ] } }] });
      document.head.appendChild(r);
    }
  }

  /* If the next page takes a moment, a line at the top shows that the tap was noticed. */
  var bar = 0;
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    if (!target(e.target.closest && e.target.closest("a[href]"))) { return; }
    clearTimeout(bar); bar = setTimeout(function () { root.classList.add("ly-going"); }, 180);
    setTimeout(function () { root.classList.remove("ly-going"); }, 12000);
  });
  addEventListener("pagehide", function () { clearTimeout(bar); root.classList.remove("ly-going"); });
  addEventListener("pageshow", function () { clearTimeout(bar); root.classList.remove("ly-going"); });
})();

/* Extras that must never hold up a page: Mayu the guide and the Christmas decorations.
   They load once the page is ready. After editing one of these files, change its number here. */
(function () {
  var V = { guideJs: "20261228n", guideCss: "20261228n", xmasJs: "20261228n", xmasCss: "20261228n" };
  var src = (document.currentScript && document.currentScript.src) || "", base = src.replace(/js\/site\.js.*$/, "") || "/";
  var here = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  function add(name, vj, vc) {
    var l = document.createElement("link"), done = false;
    l.rel = "stylesheet"; l.href = base + "css/" + name + ".css?v=" + vc;
    function go() { if (done) { return; } done = true; var s = document.createElement("script"); s.src = base + "js/" + name + ".js?v=" + vj; document.body.appendChild(s); }
    l.onload = go; l.onerror = go; document.head.appendChild(l);
  }
  function start() {
    if (["my-tour", "profile", "journey", "add-tour"].indexOf(here) < 0 && !(here === "login" && /profile%23add/.test(location.search))) { add("guide", V.guideJs, V.guideCss); }
    /* christmas.js holds the exact dates. Outside November to January it is not even downloaded. */
    var m = new Date().getMonth();
    if (["my-tour", "profile", "journey", "add-tour"].indexOf(here) < 0 && (m === 10 || m === 11 || m === 0 || /[?&]xmas=on/.test(location.search))) { add("christmas", V.xmasJs, V.xmasCss); }
  }
  function soon() { window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400); }
  if (document.readyState === "complete") { soon(); } else { addEventListener("load", soon, { once: true }); }
})();
