/* Lyamii Shop: catalogue, filters, bag and order request (WhatsApp / email / api). */
(function () {
  var P = window.LY_SHOP || [], ART = window.LY_ART || {}, $ = function (s, r) { return (r || document).querySelector(s); };
  var WA = "917319234506", MAIL = "namaste@lyamii.in", KB = "lyamii-bag", KF = "lyamii-shop-saved", FREE = 150;
  var LBL = { attire: "Attire", decor: "Décor", jewel: "Jewellery", antique: "Antiques", gift: "€1 Gifts" };
  var NOTE = {
    antique: "Each vintage piece is one of a kind, under 100 years old and dated by our team, so it can legally leave India.",
    gift: "€1 gifts ride in the same box as the rest of your order. On their own, pick at least 5."
  };
  var byId = {}; P.forEach(function (p) { byId[p.id] = p; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function art(p) { return p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '<svg viewBox="0 0 200 160" aria-hidden="true">' + (ART[p.art] || "") + '</svg>'; }
  function eur(n) { return "€" + (Math.round(n * 100) / 100).toLocaleString("en-IE"); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // fill static art holders
  document.querySelectorAll("[data-art]").forEach(function (el) { el.innerHTML = '<svg viewBox="0 0 200 160" aria-hidden="true">' + (ART[el.getAttribute("data-art")] || "") + "</svg>"; });

  var bag = load(KB), saved = load(KF);
  try { var old = JSON.parse(localStorage.getItem("lyamii-saved")); if (old && !Array.isArray(old) && !localStorage.getItem(KF)) { saved = old; localStorage.setItem(KF, JSON.stringify(old)); localStorage.removeItem("lyamii-saved"); } } catch (e) {} /* the tours page used the same name */
  Object.keys(bag).forEach(function (k) { if (!byId[k] || !(bag[k] > 0)) delete bag[k]; });

  function card(p) {
    var t = p.cat === "antique" ? '<span class="spc-tag ant">' + esc(p.tag || "Vintage") + "</span>" : p.cat === "gift" ? '<span class="spc-tag one">€1 gift</span>' : p.tag ? '<span class="spc-tag">' + esc(p.tag) + "</span>" : "";
    var on = saved[p.id], inb = bag[p.id];
    return '<article class="spc" data-id="' + p.id + '" style="--c:' + p.bg + '">' +
      '<button type="button" class="spc-art" data-q="' + p.id + '" aria-label="Ask about ' + esc(p.name) + '">' + art(p) + "</button>" + t +
      '<button type="button" class="heart2' + (on ? " on" : "") + '" data-h="' + p.id + '" aria-pressed="' + !!on + '" aria-label="Save ' + esc(p.name) + '">' + (on ? "♥" : "♡") + "</button>" +
      '<div class="spc-b"><small>' + esc(p.from) + "</small><h3>" + esc(p.name) + "</h3><p>" + esc(p.note || "") + "</p>" +
      '<div class="spc-f"><b>' + eur(p.price) + '</b><button type="button" class="spc-add' + (inb ? " in" : "") + '" data-add="' + p.id + '">' + (inb ? "In bag" : (p.cat === "antique" ? "Reserve" : "Add to bag")) + "</button></div></div></article>";
  }

  // filters
  var cat = "all", q = "", sort = "f", g = $("#spg");
  function counts() {
    document.querySelectorAll(".sp-tabs button").forEach(function (b) {
      var c = b.dataset.c, n = c === "all" ? P.filter(function (p) { return p.cat !== "gift"; }).length : P.filter(function (p) { return p.cat === c; }).length;
      b.querySelector("span").textContent = n;
    });
  }
  function render() {
    var w = q.toLowerCase().trim(), list = P.filter(function (p) {
      if (cat === "all" ? (p.cat === "gift" && !w) : p.cat !== cat) return false;
      if (!w) return true;
      return (p.name + " " + p.from + " " + (p.note || "") + " " + LBL[p.cat]).toLowerCase().indexOf(w) > -1;
    });
    if (sort === "lo") list.sort(function (a, b) { return a.price - b.price; });
    if (sort === "hi") list.sort(function (a, b) { return b.price - a.price; });
    g.innerHTML = list.map(card).join("");
    $("#spe").hidden = list.length > 0;
    var nt = cat === "all" && !w ? "€1 gifts have their own corner below, or tap the €1 Gifts tab." : NOTE[cat], n = $("#spn"); n.hidden = !nt; n.textContent = nt || "";
  }
  function setCat(c, scroll) {
    cat = c;
    document.querySelectorAll(".sp-tabs button").forEach(function (b) { var o = b.dataset.c === c; b.classList.toggle("on", o); b.setAttribute("aria-pressed", o); });
    render();
    if (scroll) { var l = $(".sp-list"); window.scrollTo({ top: l.getBoundingClientRect().top + scrollY - 90, behavior: "smooth" }); }
  }
  $(".sp-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) setCat(b.dataset.c); });
  document.querySelectorAll("[data-go]").forEach(function (b) { b.addEventListener("click", function () { setCat(b.dataset.go, true); }); });
  var tm; $("#spq").addEventListener("input", function (e) { clearTimeout(tm); tm = setTimeout(function () { q = e.target.value; render(); }, 120); });
  $("#sps").addEventListener("change", function (e) { sort = e.target.value; render(); });

  // €1 row
  var ones = P.filter(function (p) { return p.cat === "gift"; });
  $("#oner").innerHTML = ones.slice(0, 6).map(card).join("");

  // bag
  var fab = $("#bagb"), dlg = $("#bag"), toast = $("#spt"), tt;
  function say(t) { toast.textContent = t; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("on"); }, 2200); }
  function total() { return Object.keys(bag).reduce(function (s, k) { return s + byId[k].price * bag[k]; }, 0); }
  function count() { return Object.keys(bag).reduce(function (s, k) { return s + bag[k]; }, 0); }
  function sync() {
    save(KB, bag);
    $("#bagn").textContent = count();
    document.querySelectorAll("[data-add]").forEach(function (b) {
      var p = byId[b.dataset.add], i = !!bag[p.id]; b.classList.toggle("in", i);
      b.textContent = i ? "In bag" : (p.cat === "antique" ? "Reserve" : "Add to bag");
    });
    var ks = Object.keys(bag), t = total();
    $("#bagl").innerHTML = ks.map(function (k) {
      var p = byId[k], one = p.cat === "antique";
      return '<div class="bi" style="--c:' + p.bg + '"><div class="bi-a">' + art(p) + '</div><div><h4>' + esc(p.name) + "</h4><small>" + esc(p.from) + "</small>" +
        (one ? '<div class="bi-q"><small>One of a kind</small></div>' : '<div class="bi-q"><button type="button" data-m="' + k + '" aria-label="One less">−</button><span>' + bag[k] + '</span><button type="button" data-p="' + k + '" aria-label="One more">+</button></div>') +
        '</div><div class="bi-r"><b>' + eur(p.price * bag[k]) + '</b><button type="button" data-r="' + k + '">Remove</button></div></div>';
    }).join("");
    $("#bage").hidden = ks.length > 0; $("#bagf").hidden = !ks.length;
    $("#bags").textContent = eur(t);
    var onlyGifts = ks.length && ks.every(function (k) { return byId[k].cat === "gift"; }), fr = $("#bagfree");
    if (onlyGifts && count() < 5) fr.textContent = "Add " + (5 - count()) + " more €1 gift" + (5 - count() > 1 ? "s" : "") + " to send gifts on their own.";
    else if (t >= FREE) fr.textContent = "Free delivery to Europe, the UK and the USA.";
    else fr.textContent = eur(FREE - t) + " more for free delivery to Europe, the UK and the USA.";
  }
  function add(id, n) {
    var p = byId[id]; if (!p) return;
    if (p.cat === "antique") { bag[id] = 1; } else { bag[id] = Math.min(20, (bag[id] || 0) + (n || 1)); }
    sync(); fab.classList.remove("bump"); void fab.offsetWidth; fab.classList.add("bump");
    say(p.cat === "antique" ? p.name + " reserved for 48 hours" : p.name + " added to your bag");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add],[data-h],[data-q],[data-m],[data-p],[data-r],[data-ask]"); if (!b) return;
    if (b.dataset.add) { if (bag[b.dataset.add]) { dlg.showModal(); } else add(b.dataset.add); }
    else if (b.dataset.h) { var id = b.dataset.h; if (saved[id]) delete saved[id]; else saved[id] = 1; save(KF, saved); b.classList.toggle("on", !!saved[id]); b.textContent = saved[id] ? "♥" : "♡"; b.setAttribute("aria-pressed", !!saved[id]); if (saved[id]) say("Saved for later"); }
    else if (b.dataset.q) { var p = byId[b.dataset.q]; document.dispatchEvent(new CustomEvent("lyamii:ask", { detail: { q: "Tell me about the " + p.name + " from " + p.from + " (" + eur(p.price) + ") in the Lyamii Shop." } })); }
    else if (b.dataset.m) { bag[b.dataset.m]--; if (bag[b.dataset.m] < 1) delete bag[b.dataset.m]; sync(); }
    else if (b.dataset.p) { bag[b.dataset.p] = Math.min(20, bag[b.dataset.p] + 1); sync(); }
    else if (b.dataset.r) { delete bag[b.dataset.r]; sync(); }
    else if (b.dataset.ask) { e.preventDefault(); document.dispatchEvent(new CustomEvent("lyamii:ask", { detail: { q: b.dataset.ask } })); }
  });
  $("#onemix").addEventListener("click", function () {
    var pick = ones.slice().sort(function () { return Math.random() - .5; }).slice(0, 5);
    pick.forEach(function (p) { bag[p.id] = (bag[p.id] || 0) + 1; }); sync(); fab.classList.add("bump");
    say("5 €1 gifts added: " + pick.map(function (p) { return p.name.toLowerCase(); }).slice(0, 2).join(", ") + " and more");
  });
  fab.addEventListener("click", function () { dlg.showModal(); });

  // order
  $("#bagform").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(e.target), st = $("#bagst"), ks = Object.keys(bag);
    if (f.get("website")) return;
    if (!f.get("name") || !f.get("contact") || !f.get("country")) { st.hidden = false; st.className = "fstat err"; st.textContent = "Please add your name, a way to reach you and your country."; return; }
    var lines = ks.map(function (k) { var p = byId[k]; return "• " + bag[k] + " × " + p.name + " (" + p.from + ") " + eur(p.price * bag[k]); });
    var txt = "Hello Lyamii! I'd like to order from the shop:\n" + lines.join("\n") + "\nItems total: " + eur(total()) +
      "\n\nName: " + f.get("name") + "\nContact: " + f.get("contact") + "\nDeliver to: " + [f.get("city"), f.get("country")].filter(Boolean).join(", ") +
      "\nGift-wrap: " + (f.get("wrap") ? "yes" : "no") + (f.get("note") ? "\nNote: " + f.get("note") : "");
    var body = new URLSearchParams({ type: "order", name: f.get("name"), contact: f.get("contact"), country: f.get("country"), city: f.get("city") || "", items: lines.join("\n"), total: eur(total()), gift_wrap: f.get("wrap") ? "yes" : "no", note: f.get("note") || "", website: "" });
    try { fetch("api/enquiry.php", { method: "POST", body: body, headers: { "Content-Type": "application/x-www-form-urlencoded" } }).catch(function () {}); } catch (x) {}
    if (e.submitter && e.submitter.value === "mail") location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent("Shop order request") + "&body=" + encodeURIComponent(txt);
    else window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(txt), "_blank");
    st.hidden = false; st.className = "fstat"; st.textContent = "Thank you! Your order request is on its way. We'll confirm stock and the full total within 24 hours.";
  });

  counts(); render(); sync();
})();
