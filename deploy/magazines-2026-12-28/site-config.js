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
