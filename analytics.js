/* Lyamii analytics (Google Analytics 4). Nothing runs until you paste your Measurement ID below.
   1. analytics.google.com > Admin > Create property > Web data stream > copy the "Measurement ID" (looks like G-ABC123XYZ).
   2. Paste it between the quotes below and save. That is all.
   Visitors see a small "Accept / No thanks" notice. Until they accept, no analytics cookies are set. */
(function () {
  var GA4_ID = "";   // <- paste your Measurement ID here, for example "G-ABC123XYZ"

  /* Safe no-op so the rest of the site can always call lyTrack(). */
  window.lyTrack = function () {};
  if (!/^G-[A-Z0-9]{6,}$/i.test(GA4_ID)) { return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var KEY = "lyamii_consent", saved = "";
  try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}

  /* Everything is denied until the visitor says yes (Google Consent Mode v2). */
  gtag("consent", "default", {
    analytics_storage: saved === "yes" ? "granted" : "denied",
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    wait_for_update: 500
  });
  gtag("js", new Date());
  gtag("config", GA4_ID, { anonymize_ip: true, allow_google_signals: false });

  var s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_ID);
  document.head.appendChild(s);

  window.lyTrack = function (name, params) { gtag("event", name, params || {}); };

  /* Count clicks on WhatsApp, email and phone links. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) { return; }
    var h = a.getAttribute("href") || "";
    if (h.indexOf("wa.me") > -1 || h.indexOf("whatsapp.com") > -1) { window.lyTrack("whatsapp_click", { page: location.pathname }); }
    else if (h.indexOf("mailto:") === 0) { window.lyTrack("email_click", { page: location.pathname }); }
    else if (h.indexOf("tel:") === 0) { window.lyTrack("phone_click", { page: location.pathname }); }
  }, true);

  if (saved) { return; }

  /* One-time notice. */
  function show() {
    var d = document.createElement("div");
    d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie notice");
    d.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:9998;max-width:360px;background:#14181a;color:#fff;" +
      "font:14px/1.5 'Plus Jakarta Sans',system-ui,sans-serif;padding:16px 18px;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.35)";
    d.innerHTML = '<div style="margin-bottom:12px">We use privacy-friendly analytics to see which pages help travellers, so we can improve Lyamii. ' +
      '<a href="privacy.html" style="color:#8fd16b;text-decoration:underline">Details</a></div>' +
      '<div style="display:flex;gap:10px"><button type="button" data-v="yes" style="flex:1;min-height:44px;border:0;border-radius:10px;background:#3a7d22;color:#fff;font-family:inherit;font-weight:600;font-size:14px;cursor:pointer">Accept</button>' +
      '<button type="button" data-v="no" style="flex:1;min-height:44px;border:1px solid rgba(255,255,255,.35);border-radius:10px;background:transparent;color:#fff;font-family:inherit;font-weight:600;font-size:14px;cursor:pointer">No thanks</button></div>';
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) { return; }
      try { localStorage.setItem(KEY, v); } catch (x) {}
      if (v === "yes") { gtag("consent", "update", { analytics_storage: "granted" }); }
      d.remove();
    });
    document.body.appendChild(d);
  }
  if (document.body) { show(); } else { document.addEventListener("DOMContentLoaded", show); }
})();
