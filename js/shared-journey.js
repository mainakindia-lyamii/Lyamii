/* The page behind a guest's share link: their map, photos and story. Everything shown comes from api/journey.php?action=open. */
(function () {
  "use strict";
  var K = window.LyKit, sj = document.getElementById("sj"), t = (new URLSearchParams(location.search).get("t") || "").toLowerCase();
  function sorry(h, p) { sj.innerHTML = '<div class="sj-0"><h1>' + h + "</h1><p>" + p + '</p><p class="at-b"><a class="btn green" href="tours">Browse our tours</a><a class="btn soft" href="/">Lyamii home</a></p></div>'; }
  if (!/^[a-f0-9]{32}$/.test(t)) { sorry("This link isn’t complete", "Please open it again from the message you received, or ask for a new one."); return; }
  fetch("api/journey.php?action=open&t=" + t, { credentials: "omit" }).then(function (r) { return r.json(); }).then(function (j) {
    if (!j.ok) { sorry("This journey isn’t shared any more", K.esc(j.error || "Please ask for a new link.")); return; }
    var x = K.tour(j.trip.tour); document.title = j.trip.title + " | " + j.name + "’s journey with Lyamii";
    sj.innerHTML = '<div id="psBox"></div><section class="sj-e"><div><h2>' + (x ? "This tour could be yours" : "Your own journey could start here") + "</h2><p>" + (x ? K.esc(x.t) + ": " + K.n(x.d, "day") + ", " + K.esc(K.and(K.uniq(x.r).slice(0, 5))) + ". We plan every trip around the people on it." : "Tell us where you’d like to go and we’ll plan it with you.") + '</p></div><p class="at-b">' + (x ? '<a class="btn green" href="' + x.id + '">See this tour</a>' : "") + '<a class="btn ' + (x ? "soft" : "green") + '" href="plan-my-trip">Plan my trip</a><a class="btn soft" href="add-tour">I travelled with Lyamii too</a></p></section>';
    window.LyPast.into(document.getElementById("psBox"), { photos: { shared: j.photos }, memories: { shared: j.notes }, shares: {}, trips: [j.trip], user: { name: j.name } }, { past: [j.trip], view: true, name: j.name, token: t });
    window.LyPast.open();
  }).catch(function () { sorry("We couldn’t open this journey", "Check your internet and try again."); });
})();
