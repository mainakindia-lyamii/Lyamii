/* Builds one detail page per festival into /festivals/<id>.html.
   Source of truth:
     festivals.html            festival list (FESTIVAL STORIES), 2027 dates (2027 DATES), illustrations (ILLUSTRATIONS),
                               site header, footer and base styles
     tools/festival-pages/details-*.js   the longer write-ups (history, rituals, food, places, tips, FAQ)
   Run from the repository root:  node tools/festival-pages/build.js
   Then upload festivals.html and the whole festivals/ folder. */
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../.."), OUT = path.join(ROOT, "festivals");
const src = fs.readFileSync(path.join(ROOT, "festivals.html"), "utf8");

/* ---------- read data, dates and the illustration engine out of festivals.html ---------- */
function block(label) {
  const m = src.match(new RegExp("<script>\\n/\\* ===== " + label + "[^\\n]*\\n([\\s\\S]*?)</script>"));
  if (!m) throw new Error("Missing script block " + label);
  return m[1];
}
global.window = {};
new Function("window", block("2027 DATES") + block("FESTIVAL STORIES") + block("ILLUSTRATIONS"))(global.window);
const F = window.LYAMII_FESTIVALS, D27 = window.LYAMII_FEST_2027, Art = window.FestArt;
const DET = {};
fs.readdirSync(__dirname).filter((f) => /^details-\d+\.js$/.test(f)).sort().forEach((f) => Object.assign(DET, require(path.join(__dirname, f))));

/* ---------- site chrome: header, footer, base styles, shared script ---------- */
const baseCss = src.match(/<style>\n([\s\S]*?)<\/style>/)[1];
const festCss = src.match(/<style id="festivals-css">\n([\s\S]*?)<\/style>/)[1];
const between = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error("chrome " + a); return src.slice(i, j); };
const rel = (html) => html
  .replace(/(href|src)="(?!https?:|mailto:|tel:|#|data:|\.\.\/)([^"]+)"/g, '$1="../$2"');
const header = rel(between('<div class="top">', '<section class="fhero"'))
  .replace('<a href="../india-map.html">India Map</a>', '<a href="../india-map.html">India Map</a><a href="../festivals.html" aria-current="page">Festivals</a>');
const footer = rel(between('<footer id="contact">', '<script>\nconst WA='));
const siteScript = src.match(/<script>\nconst WA=[\s\S]*?<\/script>/)[0];
const themeBoot = src.match(/<script>try\{document\.documentElement\.dataset\.theme[^<]*<\/script>/)[0];
const tailScripts = src.match(/<script src="site-config\.js[\s\S]*?<\/script>\s*<script src="js\/motion[\s\S]*?<\/script>\s*<script src="js\/site[\s\S]*?<\/script>\s*<script src="js\/translate[\s\S]*?<\/script>/)[0].replace(/src="/g, 'src="../');
const fontLink = src.match(/<link href="https:\/\/fonts\.googleapis[^>]*>/)[0];
const headLinks = src.match(/<link rel="stylesheet" href="css\/header[^>]*>\s*<link rel="stylesheet" href="css\/motion[^>]*>/)[0].replace(/href="/g, 'href="../');

/* ---------- helpers ---------- */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const REG = { pan: "Across India", north: "North India", west: "West India", south: "South India", east: "East India", ne: "Northeast India", himalaya: "The Himalaya", central: "Central India" };
const TAG = { hindu: "Hindu", muslim: "Muslim", christian: "Christian", sikh: "Sikh", buddhist: "Buddhist", jain: "Jain", parsi: "Parsi", tribal: "Adivasi & tribal", harvest: "Harvest", arts: "Arts & music", fair: "Fairs & pilgrimages", nature: "Nature & seasons", newyear: "New Year", national: "National" };
const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pd = (s) => { const a = s.split("-"); return new Date(Date.UTC(+a[0], a[1] - 1, +a[2])); };
const fmt = (d, y) => d.getUTCDate() + " " + MONTH[d.getUTCMonth()] + (y ? " " + d.getUTCFullYear() : "");
const span = (a, b) => +a === +b ? fmt(a, true) : (a.getUTCMonth() === b.getUTCMonth() ? a.getUTCDate() + "–" + fmt(b, true) : fmt(a) + " – " + fmt(b, true));
const nDays = (a, b) => Math.round((b - a) / 864e5) + 1;
function usually(f) {
  if (f.wt) return f.wt;
  const m = f.m; if (!m.length) return "Dates vary";
  if (m.length === 1) return MONTH[m[0] - 1];
  if (m.length >= 4) return MON[m[0] - 1] + " to " + MON[m[m.length - 1] - 1];
  return MONTH[m[0] - 1] + " – " + MONTH[m[m.length - 1] - 1];
}
const PAL = Art.palettes || {};
F.forEach((f, i) => {
  f.tags = f.t.split(" "); f.order = i;
  const x = D27[f.id] || {};
  f.spans = (x.d || []).map((s) => [pd(s[0]), pd(s[1])]);
  f.est = !!x.e; f.dnote = x.n || ""; f.mo27 = x.mo || [];
  f.first = f.spans.length ? f.spans[0][0].getUTCMonth() + 1 + f.spans[0][0].getUTCDate() / 40 : (f.m.length ? f.m[0] + .99 : 13);
});
const byCal = F.slice().sort((a, b) => a.first - b.first || a.order - b.order);

function related(f) {
  const score = (g) => (g.r === f.r && f.r !== "pan" ? 3 : 0) + g.tags.filter((t) => f.tags.indexOf(t) > -1).length * 1.5 + (g.m.some((m) => f.m.indexOf(m) > -1) ? 2 : 0);
  return F.filter((g) => g !== f).map((g) => [score(g) - g.order / 1000, g]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((x) => x[1]);
}
function card(g) {
  const svg = Art.draw(g, { label: "" }).replace('role="img" aria-label=""', 'aria-hidden="true"');
  const d = g.spans.length ? span(g.spans[0][0], g.spans[0][1]).replace(/ 2027$/, "") + (g.est ? " ≈" : "") : g.mo27.length ? MONTH[g.mo27[0] - 1] : usually(g);
  return '<a class="rc" href="' + g.id + '.html"><span class="rc-p">' + svg + '<span class="rc-d">' + esc(d) + '</span></span><span class="rc-t"><b>' + esc(g.n) + "</b><small>" + esc(g.w) + "</small></span></a>";
}

/* ---------- page ---------- */
function page(f) {
  const d = DET[f.id] || {}, p = PAL[f.p] || ["#2d0f52", "#8e1f62", "#fde68a", "#1b1030"];
  const url = "https://lyamii.in/festivals/" + f.id + ".html";
  const kinds = f.tags.map((t) => TAG[t]);
  const dateTxt = f.spans.length ? f.spans.map((s) => span(s[0], s[1])).join(", ") : f.mo27.length ? f.mo27.map((m) => MONTH[m - 1]).join(" or ") + " 2027 (dates announced by the organisers)" : "Not held in 2027";
  const first = f.spans[0];
  const len = first ? nDays(first[0], first[1]) : 0;
  const title = f.n + (first ? " 2027: date, story and how it’s celebrated" : ": story, traditions and how it’s celebrated") + " | Lyamii";
  const desc = (f.n + (first ? " in 2027 falls on " + span(first[0], first[1]) + ". " : ". ") + f.a).slice(0, 300).replace(/\s+\S*$/, "") + "…";
  const idx = byCal.indexOf(f), prev = byCal[(idx - 1 + byCal.length) % byCal.length], next = byCal[(idx + 1) % byCal.length];

  /* structured data for search engines */
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://lyamii.in/" },
    { "@type": "ListItem", position: 2, name: "Festivals of India", item: "https://lyamii.in/festivals.html" },
    { "@type": "ListItem", position: 3, name: f.n, item: url }] }];
  if (first) ld.push({ "@context": "https://schema.org", "@type": "Event", name: f.n + " 2027", startDate: first[0].toISOString().slice(0, 10), endDate: first[1].toISOString().slice(0, 10),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", eventStatus: "https://schema.org/EventScheduled", description: f.a,
    image: ["https://lyamii.in/images/og-image.jpg"], location: { "@type": "Place", name: f.w, address: { "@type": "PostalAddress", addressCountry: "IN", addressRegion: f.w } },
    isAccessibleForFree: true, url: url });
  if (d.faq && d.faq.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: d.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) });

  const sec = (id, h, body) => body ? '<section class="fp-s" id="' + id + '" aria-labelledby="' + id + '-h"><h2 id="' + id + '-h">' + h + "</h2>" + body + "</section>" : "";
  const toc = [];
  const S = [];
  const add = (id, h, body, short) => { if (!body) return; toc.push([id, short || h]); S.push(sec(id, h, body)); };
  add("story", "The story", (d.h || [f.a]).map((x) => "<p>" + esc(x) + "</p>").join(""));
  add("how", "How it is celebrated", d.r ? '<ol class="steps">' + d.r.map((x, i) => '<li><span class="n">' + (i + 1) + "</span><div><h3>" + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div></li>").join("") + "</ol>" : "", "Celebrations");
  add("see", "What you will see", "<p>" + esc(f.s) + "</p>");
  add("food", "Festival food", d.food ? '<ul class="food">' + d.food.map((x) => "<li><h3>" + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></li>").join("") + "</ul>" : "", "Food");
  add("where", "Where to experience it", d.pl ? '<ul class="places">' + d.pl.map((x) => '<li><span class="pin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span><div><h3>' + esc(x[0]) + "</h3><p>" + esc(x[1]) + "</p></div></li>").join("") + "</ul>" : "", "Where");
  const tips = (f.k ? [f.k] : []).concat(d.tips || []);
  add("tips", "Good to know", tips.length ? '<ul class="tipl">' + tips.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>" : "", "Tips");
  add("faq", "Questions people ask", d.faq ? '<div class="faq">' + d.faq.map((q, i) => "<details" + (i ? "" : " open") + "><summary>" + esc(q[0]) + "</summary><p>" + esc(q[1]) + "</p></details>").join("") + "</div>" : "", "FAQ");

  const art = Art.draw(f, { big: true, label: "Illustration of " + f.n });
  const ev = first ? JSON.stringify({ id: f.id, n: f.n, w: f.w, a: f.a, e: f.est ? 1 : 0, d: f.spans.map((s) => [s[0].toISOString().slice(0, 10), s[1].toISOString().slice(0, 10)]) }) : "null";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${fontLink}
${themeBoot}
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" sizes="64x64" href="../images/favicon.png">
<link rel="icon" href="../favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="../images/apple-touch-icon.png">
<meta name="theme-color" content="${p[1]}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Lyamii">
<meta property="og:title" content="${esc(f.n)}${first ? " 2027" : ""} | Festivals of India | Lyamii">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="https://lyamii.in/images/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
${headLinks}
<link rel="stylesheet" href="festival.css?v=${VER}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body class="fpage">
${header}
<main>
<article class="fp" style="--p0:${p[0]};--p1:${p[1]};--p2:${p[2]};--p3:${p[3]}">
 <header class="fp-hero">
  <div class="wrap fp-hin">
   <div class="fp-htx">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">›</span><a href="../festivals.html">Festivals of India</a><span aria-hidden="true">›</span><span aria-current="page">${esc(f.n)}</span></nav>
    <span class="eyebrow">${esc(REG[f.r])} · ${esc(kinds.slice(0, 2).join(" · "))}</span>
    <h1>${esc(f.n)}</h1>
    ${f.nn ? '<p class="nn" lang="und">' + esc(f.nn) + "</p>" : ""}
    <p class="lead">${esc(f.a)}</p>
    <div class="hchips">${first ? '<span class="hc"><b>' + esc(span(first[0], first[1])) + "</b>" + (f.est ? " ≈" : "") + "</span>" : ""}<span class="hc">${esc(f.w)}</span>${len > 1 ? '<span class="hc">' + len + " days</span>" : ""}</div>
   </div>
   <figure class="fp-art live">${art}<button type="button" class="still-b sm" id="still" aria-pressed="false">❚❚ Pause</button></figure>
  </div>
 </header>
 <div class="wrap fp-grid">
  <aside class="fp-side">
   <div class="dcard">
    <div class="dtop"><span class="fd-cal" aria-hidden="true"><small>${first ? MON[first[0].getUTCMonth()] : f.mo27.length ? MON[f.mo27[0] - 1] : "2027"}</small><b>${first ? first[0].getUTCDate() : "—"}</b></span><div><small>In 2027</small><b>${esc(dateTxt)}</b>${f.est ? '<em class="est">≈ estimated date</em>' : ""}</div></div>
    ${f.dnote ? '<p class="dnote">' + esc(f.dnote) + "</p>" : ""}
    <p class="cdown" id="cdown" hidden></p>
    ${first ? '<button type="button" class="ics-b" id="ics">⤓ Add to my calendar</button>' : ""}
   </div>
   <dl class="facts">
    <dt>Usually</dt><dd>${esc(usually(f))}</dd>
    <dt>Where</dt><dd>${esc(f.w)}</dd>
    <dt>Region</dt><dd>${esc(REG[f.r])}</dd>
    <dt>Kind</dt><dd>${esc(kinds.join(", "))}</dd>
   </dl>
   <nav class="toc" aria-label="On this page"><b>On this page</b>${toc.map((t) => '<a href="#' + t[0] + '">' + esc(t[1]) + "</a>").join("")}</nav>
   <div class="share"><button type="button" id="copy">Copy link</button><a href="https://wa.me/?text=${encodeURIComponent(f.n + " – " + url)}" target="_blank" rel="noopener">Share on WhatsApp</a></div>
  </aside>
  <div class="fp-main">
   ${S.join("\n   ")}
   <p class="fp-note">Dates for lunar and moon-sighted festivals move each year. The 2027 date here is worked out carefully, but check a current local calendar before you travel.</p>
  </div>
 </div>
 <div class="toran" aria-hidden="true"></div>
 <section class="wrap fp-rel" aria-labelledby="rel-h">
  <h2 id="rel-h">You might also like</h2>
  <div class="rels">${related(f).map(card).join("")}</div>
  <nav class="pn" aria-label="Festival calendar order"><a href="${prev.id}.html" rel="prev"><small>← Earlier in the year</small><b>${esc(prev.n)}</b></a><a class="all" href="../festivals.html#cal27">All festivals &amp; the 2027 calendar</a><a href="${next.id}.html" rel="next"><small>Later in the year →</small><b>${esc(next.n)}</b></a></nav>
 </section>
</article>
</main>
${footer}${siteScript}
<script>
(function(){
  var EV=${ev};
  var sb=document.getElementById("still"),H=document.documentElement;
  function st(on){H.classList.toggle("still",on);sb.textContent=on?"\\u25B6 Play":"\\u275A\\u275A Pause";sb.setAttribute("aria-pressed",on);try{localStorage.setItem("lyamii-still",on?"1":"")}catch(e){}}
  try{st(localStorage.getItem("lyamii-still")==="1")}catch(e){}
  sb.addEventListener("click",function(){st(!H.classList.contains("still"))});
  var cp=document.getElementById("copy");
  cp.addEventListener("click",function(){var u=location.href.split("#")[0];(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){cp.textContent="Link copied"},function(){prompt("Copy this link",u)})});
  if(!EV)return;
  function pd(s){var a=s.split("-");return new Date(+a[0],a[1]-1,+a[2])}
  var t=new Date();t=new Date(t.getFullYear(),t.getMonth(),t.getDate());
  var s=pd(EV.d[0][0]),e=pd(EV.d[0][1]),n=Math.round((s-t)/864e5),cd=document.getElementById("cdown");
  cd.hidden=false;cd.className="cdown"+(n<=0&&e>=t?" on":"");
  cd.textContent=n>1?"In "+n+" days":n===1?"Tomorrow":e>=t?"Happening now":"This year’s festival has passed";
  document.getElementById("ics").addEventListener("click",function(){
    function f(d){return d.replace(/-/g,"")}
    function nx(s){var d=pd(s);d.setDate(d.getDate()+1);return d.getFullYear()+("0"+(d.getMonth()+1)).slice(-2)+("0"+d.getDate()).slice(-2)}
    function tx(s){return String(s).replace(/\\\\/g,"\\\\\\\\").replace(/;/g,"\\\\;").replace(/,/g,"\\\\,")}
    var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Lyamii//Festivals of India//EN","CALSCALE:GREGORIAN"];
    EV.d.forEach(function(x,k){L.push("BEGIN:VEVENT","UID:"+EV.id+"-2027-"+k+"@lyamii.in","DTSTAMP:"+new Date().toISOString().replace(/[-:]/g,"").slice(0,15)+"Z","DTSTART;VALUE=DATE:"+f(x[0]),"DTEND;VALUE=DATE:"+nx(x[1]),"SUMMARY:"+tx(EV.n+(EV.e?" (date estimated)":"")),"LOCATION:"+tx(EV.w),"DESCRIPTION:"+tx(EV.a+" "+location.href.split("#")[0]),"TRANSP:TRANSPARENT","END:VEVENT")});
    L.push("END:VCALENDAR");
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([L.join("\\r\\n")],{type:"text/calendar"}));a.download=EV.id+"-2027.ics";document.body.appendChild(a);a.click();setTimeout(function(){a.remove()},500);
  });
})();
</script>
${tailScripts}
</body>
</html>
`;
}

/* ---------- page styles ---------- */
const pageCss = `
/* ---------- festival detail pages ---------- */
.fpage main{padding-top:0}
.fp-hero{position:relative;color:#fff;background:radial-gradient(ellipse at 80% 20%,color-mix(in srgb,var(--p1) 55%,transparent),transparent 60%),linear-gradient(160deg,#120a26 0%,color-mix(in srgb,var(--p3) 70%,#120a26) 55%,#0d0818 100%);overflow:hidden}
.fp-hero::after{content:"";position:absolute;inset:auto 0 0;height:40px;background:linear-gradient(0deg,var(--bg),transparent);opacity:.0}
.fp-hin{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:44px;align-items:center;padding-top:118px;padding-bottom:56px}
.crumbs{display:flex;flex-wrap:wrap;gap:8px;font-size:13px;color:#d9ccf3;margin-bottom:18px}
.crumbs a{color:#ffd98a;text-decoration:none}.crumbs a:hover{text-decoration:underline}
.fp-hero .eyebrow{display:inline-block;font-size:12px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#ffd98a;background:rgba(255,255,255,.08);border:1px solid rgba(255,217,138,.35);border-radius:999px;padding:7px 13px}
.fp-hero h1{font-family:"Playfair Display",Georgia,serif;font-size:clamp(40px,5.4vw,72px);line-height:1.02;letter-spacing:-1.2px;margin:16px 0 4px}
.fp-hero .nn{font-size:clamp(18px,2vw,24px);color:#f0dcff;margin:0 0 14px;opacity:.9}
.fp-hero .lead{font-size:clamp(16px,1.5vw,18.5px);line-height:1.6;color:#efe6ff;margin:0 0 22px;max-width:600px}
.hchips{display:flex;flex-wrap:wrap;gap:8px}
.hc{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 13px;font-size:13.5px;backdrop-filter:blur(6px)}
.hc b{color:#ffd98a}
.fp-art{position:relative;margin:0;aspect-ratio:16/10;border-radius:28px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.12);transform:rotate(1.2deg)}
.fp-art .fa{position:absolute;inset:0}
.fp-art .still-b{position:absolute;left:auto;top:auto;bottom:12px;right:12px;padding:6px 11px;font-size:11.5px}
.fp-grid{display:grid;grid-template-columns:300px minmax(0,1fr);gap:48px;align-items:start;padding-top:44px}
.fp-side{position:sticky;top:90px;display:flex;flex-direction:column;gap:14px}
.dcard{background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:16px;box-shadow:0 12px 30px rgba(20,10,40,.07);display:flex;flex-direction:column;gap:10px}
.dtop{display:flex;gap:12px;align-items:center}
.dtop>div small{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.dtop>div b{display:block;font-size:16.5px;line-height:1.3}
.dtop .est{display:block;font-style:normal;font-size:12px;font-weight:700;color:#c2410c;margin-top:2px}
.dnote{margin:0;font-size:13.5px;color:var(--muted);line-height:1.5}
.cdown{margin:0;font-weight:800;font-size:13px;background:var(--chip);border-radius:999px;padding:7px 12px;align-self:flex-start}
.cdown.on{background:#16a34a;color:#fff}
.dcard .ics-b{width:100%}
.facts{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;background:var(--chip);border-radius:16px;padding:14px 16px;margin:0;font-size:14px}
.facts dt{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.07em;color:var(--muted);padding-top:2px}
.facts dd{margin:0}
.toc{display:flex;flex-direction:column;text-align:left;align-items:stretch;gap:2px;border:1px solid var(--line);border-radius:16px;padding:12px 14px;font-size:14px}
.toc b{font-size:11.5px;text-transform:uppercase;letter-spacing:.1em;color:var(--green);margin-bottom:4px}
.toc a{color:var(--ink);text-decoration:none;padding:4px 0;border-left:2px solid transparent;padding-left:10px;margin-left:-2px}
.toc a:hover{border-color:var(--green);color:var(--green)}
.share{display:flex;gap:8px;flex-wrap:wrap}
.share a,.share button{flex:1;text-align:center;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:12px;padding:9px 10px;font:600 13px "Plus Jakarta Sans",sans-serif;cursor:pointer;text-decoration:none}
.share a:hover,.share button:hover{border-color:var(--green)}
.fp-main{min-width:0;max-width:760px}
.fp-s{padding:6px 0 34px;scroll-margin-top:90px}
.fp-s+.fp-s{border-top:1px solid var(--line);padding-top:34px}
.fp-s h2{font-family:"Playfair Display",Georgia,serif;font-size:clamp(26px,3vw,36px);line-height:1.1;margin:0 0 16px;letter-spacing:-.4px}
.fp-s h2::before{content:"";display:block;width:36px;height:4px;border-radius:4px;background:linear-gradient(90deg,var(--p1),var(--p2));margin-bottom:12px}
.fp-s p{font-size:16.5px;line-height:1.75;margin:0 0 14px}
.fp-s h3{font-size:16.5px;margin:0 0 4px}
.fp-s li p{font-size:15px;line-height:1.6;margin:0;color:var(--ink)}
#story p:first-of-type::first-letter{float:left;font:700 58px/.86 "Playfair Display",serif;margin:6px 10px 0 0;color:var(--p1)}
.steps{list-style:none;margin:0;padding:0;position:relative}
.steps::before{content:"";position:absolute;left:17px;top:8px;bottom:8px;width:2px;background:linear-gradient(var(--p1),var(--p2));opacity:.5}
.steps li{display:grid;grid-template-columns:36px 1fr;gap:16px;padding:0 0 20px;position:relative}
.steps .n{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;background:var(--p1);box-shadow:0 0 0 4px var(--bg)}
.food{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.food li{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px 16px;border-top:4px solid var(--p1)}
.places{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.places li{display:grid;grid-template-columns:40px 1fr;gap:12px;align-items:start;background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:14px}
.pin{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--chip)}
.pin svg{width:22px;height:22px;fill:none;stroke:var(--green);stroke-width:2}
.tipl{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}
.tipl li{position:relative;padding:12px 14px 12px 44px;background:var(--chip);border-radius:14px;font-size:15.5px;line-height:1.6}
.tipl li::before{content:"✦";position:absolute;left:16px;top:12px;color:var(--p1);font-size:16px}
.faq details{border:1px solid var(--line);border-radius:14px;background:var(--surface);margin-bottom:10px}
.faq summary{cursor:pointer;padding:14px 16px;font-weight:700;font-size:15.5px;list-style:none;display:flex;justify-content:space-between;gap:12px}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";font-size:20px;line-height:1;color:var(--green)}
.faq details[open] summary::after{content:"–"}
.faq details p{padding:0 16px 14px;margin:0;font-size:15.5px}
.fp-note{font-size:13px!important;color:var(--muted);border-top:1px solid var(--line);padding-top:16px}
.fp-rel{padding:56px 0 64px}
.fp-rel h2{font-family:"Playfair Display",Georgia,serif;font-size:clamp(26px,3vw,36px);margin:0 0 18px}
.rels{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.rc{display:flex;flex-direction:column;border:1px solid var(--line);background:var(--surface);border-radius:18px;overflow:hidden;color:var(--ink);text-decoration:none;transition:translate .35s,box-shadow .35s}
.rc:hover{translate:0 -4px;box-shadow:0 18px 36px rgba(20,10,40,.14)}
.rc-p{position:relative;aspect-ratio:16/10;display:block}
.rc-p .fa{position:absolute;inset:0}
.rc .fa *{animation:none!important}
.rc-d{position:absolute;left:10px;bottom:8px;background:rgba(10,6,18,.7);color:#fff;font-size:12px;font-weight:700;border-radius:999px;padding:4px 9px}
.rc-t{padding:12px 14px 14px;display:flex;flex-direction:column;gap:2px}
.rc-t b{font-size:16px}.rc-t small{font-size:12.5px;color:var(--muted)}
.pn{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:stretch;margin-top:26px}
.pn a{border:1px solid var(--line);border-radius:16px;padding:14px 16px;text-decoration:none;color:var(--ink);background:var(--surface);display:flex;flex-direction:column;gap:2px}
.pn a[rel=next]{text-align:right}
.pn a.all{justify-content:center;font-weight:700;color:var(--green);text-align:center}
.pn small{color:var(--muted);font-size:12.5px}
.pn a:hover{border-color:var(--green)}
@media(max-width:980px){.fp-hin{grid-template-columns:1fr;gap:26px;padding-top:100px}.fp-art{transform:none;order:-1}.fp-grid{grid-template-columns:1fr;gap:20px}.fp-side{position:static}.toc{display:none}.rels{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.fp-hin{padding-bottom:36px}.fp-art{border-radius:20px}.rels{grid-template-columns:1fr 1fr;gap:10px}.rc-t small{display:none}.pn{grid-template-columns:1fr 1fr}.pn a.all{grid-column:1/-1;order:3}.fp-s p{font-size:16px}}
`;

const VER = "20261220a";
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "festival.css"), "/* Shared styles for the festival detail pages. Generated by tools/festival-pages/build.js */\n" + baseCss + "\n" + festCss + "\n" + pageCss);
let n = 0, withDet = 0;
F.forEach((f) => { fs.writeFileSync(path.join(OUT, f.id + ".html"), page(f)); n++; if (DET[f.id]) withDet++; });
const unknown = Object.keys(DET).filter((k) => !F.some((f) => f.id === k));
console.log("Built " + n + " pages (" + withDet + " with full write-ups) into festivals/" + (unknown.length ? "  UNKNOWN ids in details: " + unknown.join(", ") : ""));
