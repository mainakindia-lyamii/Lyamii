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
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
};
var K={"All stories":"all","Travel Stories":"travel","Heritage & History":"heritage","Culture & Traditions":"culture","Festivals":"festival","Nature & Wildlife":"nature","Food & Flavours":"food","People & Conversations":"people"};
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;")}
function icon(k){return '<svg class="jic" viewBox="0 0 24 24" aria-hidden="true">'+I[k]+'</svg>'}
function key(c){return K[c]||"all"}
function url(p){return p.url||"blog-post.html?id="+p.id}
function who(p){return p.by?p.by.split(" · ")[0]:"Lyamii Journal"}
function card(p){var t=icon(key(p.cat))+'<span>'+esc(p.cat)+'</span>';return '<a class="jcard c-'+key(p.cat)+(p.img?' jimg':'')+'" href="'+url(p)+'">'+(p.img?'<span class="jph"><img src="'+esc(p.img)+'" alt="" loading="lazy" width="760" height="500"><span class="jtag">'+t+'</span></span>':'<span class="jtop">'+t+'</span>')+'<span class="jbody"><b>'+esc(p.title)+'</b><span class="jex">'+esc(p.excerpt||"")+'</span><span class="jfoot"><span>'+esc(who(p))+(p.by?' <i>Illustrative</i>':'')+'</span><span>'+p.read+' min</span></span></span></a>'}
window.JN={icon:icon,key:key,url:url,who:who,card:card,esc:esc,I:I,cats:Object.keys(K)};
})();
