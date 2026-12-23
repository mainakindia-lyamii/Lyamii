/* Shared text-only story cards for blogs.html and blog-post.html */
(function(){
var I={
 all:'<path d="M12 6.5C10 5 7 4.5 3 5v13c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5V5c-4-.5-7 0-9 1.5zM12 6.5v13"/>',
 travel:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.500-2 5-5 2 2-5z"/>',
 heritage:'<path d="M3 21h18M5 21V10M19 21V10M9.500 21V10M14.500 21V10M3 10l9-6 9 6z"/>',
 culture:'<path d="M12 3c2 3 2 5 0 7-2-2-2-4 0-7zM4 13h16c-1 5-4 7-8 7s-7-2-8-7z"/>',
 festival:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500 18 18M6 18l2.500-2.500M15.500 8.500 18 6"/>',
 nature:'<path d="M5 19C5 10 11 5 20 4c0 9-5 15-13 14M5 19l8-8"/>',
 food:'<path d="M3 12h18a9 9 0 0 1-18 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4"/>',
 people:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 guide:'<path d="M5 4h10l4 4v12H5z"/><path d="M15 4v4h4M8 12h8M8 16h5"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
};
var D={
 travel:'<path d="M20 40H70V60H20ZM70 32H92V60H70M30 40V30H38V40M26 45H38V53H26ZM46 45H58V53H46ZM76 38H86V46H76ZM6 72H114M41 26a5 5 0 1 1 7-5a6 6 0 1 1 10-3M25 64a5 5 0 1 0 10 0a5 5 0 1 0-10 0M50 64a5 5 0 1 0 10 0a5 5 0 1 0-10 0M77 64a5 5 0 1 0 10 0a5 5 0 1 0-10 0"/>',
 heritage:'<path d="M18 74H102M25 74V68H95V74M39 68V46H81V68M54 68V57Q60 50 66 57V68M46 46Q46 28 60 20Q74 28 74 46M60 20V12M40 46Q43 39 46 46M74 46Q77 39 80 46M23 68V30M20 30H26M22 30Q23 25 24 30M97 68V30M94 30H100M96 30Q97 25 98 30"/>',
 festival:'<path d="M60 6L80 32L60 60L40 32ZM60 6V60M40 32H80M60 60q-6 7 0 13t0 13M55 70l10 4M55 76l10-4M14 20l4 4M18 20l-4 4M100 50l4 4M104 50l-4 4M22 60l3 3M25 60l-3 3"/>',
 food:'<path d="M30 30H62L58 70H34ZM32 44H60M40 24q-4-6 0-12t0-12M52 24q-4-6 0-12t0-12M24 74H68M76 48Q90 64 104 48ZM76 48H104M84 44a4 4 0 1 0 .1 0M94 42a4 4 0 1 0 .1 0"/>',
 nature:'<path d="M6 72L38 32L54 52L74 24L114 72ZM62 40l12-16 10 14M92 16a8 8 0 1 0 .1 0M18 20q4-4 8 0q4-4 8 0M30 30q3-3 6 0q3-3 6 0"/>',
 culture:'<path d="M30 50Q60 74 90 50ZM30 50H90M60 44c-7-8-3-16 0-24c3 8 7 16 0 24ZM14 72H106M20 30l4 4M24 30l-4 4M96 30l4 4M100 30l-4 4M60 10v4M58 12h4"/>',
 people:'<path d="M14 12H62V40H30L20 50V40H14ZM58 34H106V62H100V72L90 62H58ZM22 22H54M22 30H44M66 44H98M66 52H88"/>',
 guide:'<path d="M30 10H78L90 22V72H30ZM78 10V22H90M40 30H80M40 40H80M40 50H66M44 60l4 4 8-8M96 30l10-6M100 42h12M96 54l10 6"/>',
 all:'<path d="M60 22C50 14 36 12 16 14V66C36 64 50 66 60 74C70 66 84 64 104 66V14C84 12 70 14 60 22ZM60 22V74M26 26H50M26 34H48M70 26H94M70 34H92"/>'
};
var K={"All stories":"all","Travel Guides":"guide","Travel Stories":"travel","Heritage & History":"heritage","Culture & Traditions":"culture","Festivals":"festival","Nature & Wildlife":"nature","Food & Flavours":"food","People & Conversations":"people"};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function icon(k){return '<svg class="jic" viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
function key(c){return K[c]||"all"}
function url(p){return p.url||"blog-post.html?id="+p.id}
function who(p){return p.by?p.by.split(" · ")[0]:"Lyamii Journal"}
function art(p){var S=window.LYAMII_SKETCHES||{};return S[p.sketch]||D[key(p.cat)].replace('<path ','<path pathLength="1" ')}
function card(p){var k=key(p.cat);return '<a class="jcard c-'+k+(p.type==="guide"?' is-guide':'')+'" href="'+url(p)+'"><span class="jart" aria-hidden="true">'+(p.type==="guide"?'<em class="jbadge">Field guide</em>':'')+'<svg class="jart-i" viewBox="0 0 120 80">'+art(p)+'</svg></span><span class="jbody"><span class="jcat">'+icon(k)+'<span>'+esc(p.cat)+'</span></span><b>'+esc(p.title)+'</b><span class="jex">'+esc(p.excerpt||"")+'</span><span class="jfoot"><span>'+esc(who(p))+(/Illustrative/.test(p.by||'')?' <i>Illustrative</i>':'')+'</span><span>'+(p.date?'<time>'+esc(p.date.replace(/ \d{4}$/,''))+'</time> · ':'')+p.read+' min</span></span></span></a>'}
window.JN={icon:icon,key:key,url:url,who:who,card:card,esc:esc,I:I,D:D,art:art,cats:Object.keys(K)};
})();
