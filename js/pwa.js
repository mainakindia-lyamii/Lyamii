/* Lyamii app (PWA): turns on offline support and offers "Install the Lyamii app" where the device supports it. */
(function () {
  "use strict";
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;

  var secure = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if ("serviceWorker" in navigator && secure) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); });
  }
  if (standalone) { return; }   /* already opened as the app: no install link */

  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isIOSSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV/.test(ua);
  var deferred = null, link = null;

  function track(name) { if (window.lyTrack) { window.lyTrack(name, { page: location.pathname }); } }

  function makeLink() {
    if (link) { return link; }
    var copy = document.querySelector("footer .copy");
    if (!copy) { return null; }
    link = document.createElement("button");
    link.type = "button";
    link.className = "pwa-install";
    link.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3M10 18h4"/></svg><span>Install the Lyamii app</span>';
    link.style.cssText = "position:absolute;z-index:12;left:50%;bottom:calc(100% + 12px);transform:translateX(-50%);display:flex;align-items:center;gap:8px;margin:0;min-height:44px;padding:10px 18px;border-radius:999px;white-space:nowrap;" +
      "border:1px solid rgba(143,209,107,.55);background:rgba(20,35,24,.94);color:#fff;font:600 14px/1.2 inherit;font-family:inherit;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.28)";
    copy.parentNode.style.position = "relative";
    link.addEventListener("click", onClick);
    copy.parentNode.insertBefore(link, copy);
    return link;
  }

  function onClick() {
    track("app_install_click");
    if (deferred) {
      deferred.prompt();
      deferred.userChoice.then(function (c) {
        if (c && c.outcome === "accepted" && link) { link.remove(); }
        deferred = null;
      });
      return;
    }
    if (isIOSSafari) { iosHelp(); }
  }

  function iosHelp() {
    var d = document.createElement("dialog");
    d.setAttribute("aria-label", "Install the Lyamii app");
    d.style.cssText = "max-width:340px;width:calc(100% - 40px);border:0;border-radius:20px;padding:24px;background:#14181a;color:#fff;font:15px/1.55 system-ui,-apple-system,sans-serif";
    d.innerHTML = '<h3 style="font-size:19px;margin:0 0 10px">Add Lyamii to your Home Screen</h3>' +
      '<ol style="margin:0 0 18px 20px;padding:0"><li>Tap the <b>Share</b> button in Safari: the square with an arrow. On newer iPhones it is inside the <b>&bull;&bull;&bull;</b> menu.</li>' +
      '<li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>.</li></ol>' +
      '<button type="button" style="width:100%;min-height:46px;border:0;border-radius:12px;background:#3a7d22;color:#fff;font:600 15px system-ui,sans-serif">Got it</button>';
    d.querySelector("button").addEventListener("click", function () { d.close(); d.remove(); });
    document.body.appendChild(d);
    if (d.showModal) { d.showModal(); } else { d.setAttribute("open", ""); }
  }

  /* Android and desktop Chrome/Edge: the browser says when the site can be installed. */
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    makeLink();
  });
  window.addEventListener("appinstalled", function () {
    track("app_installed");
    if (link) { link.remove(); }
  });

  /* iPhone and iPad Safari never announce it, so show the link with instructions. */
  if (isIOSSafari) {
    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", makeLink); } else { makeLink(); }
  }
})();
