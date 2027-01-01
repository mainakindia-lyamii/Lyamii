/* Lyamii social links.
   Paste each full web address between the quotes, then save the file.
   Leave a pair of empty quotes ("") to hide that icon. */
window.LYAMII_SOCIAL = {
  instagram: "https://www.instagram.com/lyamii.india",
  facebook: "https://www.facebook.com/share/1DMuNzoWrj/",
  whatsapp: "https://wa.me/917319234506"
};

/* Approximate exchange rates used to show tour prices in other currencies.
   1 EUR = the number below. Update them now and then. Bookings are still quoted in EUR. */
window.LYAMII_RATES = {
  EUR: 1,
  USD: 1.16,
  GBP: 0.87,
  AUD: 1.76,
  CAD: 1.61,
  INR: 102
};

/* Footer: Magazines, Comics and Blogs as three separate links on every page. */
(function () {
  var a = [].filter.call(document.querySelectorAll("footer a"), function (x) { return /^blogs\s*&\s*comics$/i.test(x.textContent.trim()); })[0], li = a && a.closest("li");
  if (!li) { return; }
  [["/magazines", "Magazines"], ["/comics", "Comics"], ["/blogs", "Blogs"]].forEach(function (p) {
    var n = document.createElement("li"), k = document.createElement("a"); k.href = p[0]; k.textContent = p[1]; n.appendChild(k); li.parentNode.insertBefore(n, li);
  });
  li.remove();
})();

/* New Year decorations. They take over from the Christmas ones between these two dates (month, day), every year,
   then switch themselves off. Christmas comes back by itself next December.
   Preview with ?newyear=on at the end of an address, hide with ?newyear=off.
   After editing js/newyear.js or css/newyear.css, change the version number. */
window.LYAMII_NEWYEAR = { from: [12, 27], to: [1, 15], version: "20270101a" };
(function () {
  var N = window.LYAMII_NEWYEAR, d = new Date(), md = (d.getMonth() + 1) * 100 + d.getDate(), q = location.search;
  var asked = (q.match(/[?&]newyear=(on|off)/) || [])[1], on = md >= N.from[0] * 100 + N.from[1] || md <= N.to[0] * 100 + N.to[1];
  if (/[?&]xmas=on/.test(q) || asked !== "on" && !on) { return; }
  window.LYAMII_XMAS = 1; /* tells the Christmas script to stay off */
  var here = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  if (asked === "off" || ["my-tour", "profile", "journey", "add-tour"].indexOf(here) > -1) { return; }
  var base = ((document.currentScript && document.currentScript.src) || "").replace(/site-config\.js.*$/, "") || "/";
  function start() {
    var l = document.createElement("link"), done = false;
    function go() { if (done) { return; } done = true; var s = document.createElement("script"); s.src = base + "js/newyear.js?v=" + N.version; document.body.appendChild(s); }
    l.rel = "stylesheet"; l.href = base + "css/newyear.css?v=" + N.version; l.onload = go; l.onerror = go; document.head.appendChild(l);
  }
  function soon() { window.requestIdleCallback ? requestIdleCallback(start, { timeout: 2500 }) : setTimeout(start, 400); }
  if (document.readyState === "complete") { soon(); } else { addEventListener("load", soon, { once: true }); }
})();
