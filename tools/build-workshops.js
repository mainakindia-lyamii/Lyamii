/* Writes one page per workshop into /workshops from data/workshops.js and data/experience-details.js.
   Run "node tools/build-workshops.js" after editing either file. Also refreshes the workshop list in experiences.html. */
const fs=require("fs"),path=require("path");process.chdir(path.join(__dirname,".."));
global.window={};require("../data/workshops.js");require("../data/experience-details.js");
const slug=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const W=window.LYAMII_WORKSHOPS,D=window.LYAMII_DETAILS,esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const T=fs.readFileSync("tools/workshop-template.html","utf8");
/* tours that pass through the workshop's city, from Mayu's tour list */
const TOURS=[...fs.readFileSync("js/guide.js","utf8").matchAll(/\["([^"]+)", "([a-z-]+)", (\d+), \d+, "[a-z]+", "([^"]+)"/g)].map(m=>({n:m[1],u:m[2],d:+m[3],r:m[4].split(", ")}));
function body(w,d,id){
/* category: label, two colours, particle shape, who it suits, etiquette */
const C={
art:["Art & Craft","#7c2d52","#1d0a14","petal",["Art lovers","Families","Slow travellers"],["Ask before photographing the artist at work.","Let paint and tools rest where your host puts them.","Buying a piece supports the maker directly."]],
clay:["Pottery & Clay","#9a4a1f","#22100a","dot",["Hands-on learners","Families","Photographers"],["Wear clothes that can get muddy.","Remove rings before working with clay.","Handle drying pieces only when invited."]],
textile:["Textile Craft","#6d1f6a","#170a22","thread",["Design lovers","Couples","Solo travellers"],["Wash hands before touching fine fabric.","Ask before photographing weavers and families.","Buy direct if you like a piece; no pressure."]],
food:["Food & Cooking","#9c3b12","#240c05","leaf",["Food lovers","Families","Small groups"],["Wash your hands and tie back long hair.","Share allergies and diet needs in advance.","Accept food with the right hand where you can."]],
nature:["Nature & Living","#1f6b47","#06180f","leaf",["Nature lovers","Families","Slow travellers"],["Stay on paths and follow your host.","Ask before picking or touching.","Carry water and take litter back."]],
music:["Music","#b25a12","#1b0f2e","spark",["Music lovers","Couples","Families"],["Ask before recording the performers.","A tip for the musicians is appreciated.","Keep phones on silent during songs."]],
dance:["Dance & Performance","#8c1d2c","#1b0508","spark",["Performance lovers","Families with older children","Photographers"],["Be on time; preparation is part of the show.","Ask before close-up photos.","Respect the artists' space and costumes."]],
metal:["Metal Craft","#8a5a12","#140d03","spark",["Craft collectors","Curious travellers","Photographers"],["Keep clear of hot and sharp tools.","Closed shoes are a good idea.","Ask before handling finished pieces."]],
stone:["Stone Craft","#8b6a45","#1d140b","dot",["History lovers","Hands-on learners","Photographers"],["Wear closed shoes.","Follow tool and eye safety advice.","Never chip or mark old monuments."]],
wellness:["Wellbeing","#1f5d6e","#07161c","ring",["Solo travellers","Couples","Anyone needing a pause"],["Wear loose, modest clothing.","Arrive a few minutes early and keep quiet.","Remove shoes where asked."]]
}[d.cat];
const topic=esc("Workshop: "+w.city+", "+w.title),wa="https://wa.me/917319234506?text="+encodeURIComponent("Hello Lyamii! I'd like to know about "+w.title+" in "+w.city+".");
const PIN='<svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const steps=[["Meet your host","Say hello, hear their story and see the space."]].concat(d.steps);
const i=W.indexOf(w),rel=W.filter(a=>a!==w&&D[a.title]&&D[a.title].cat===d.cat);
for(let k=1;rel.length<4&&k<W.length;k++){const a=W[(i+k)%W.length];if(a!==w&&!rel.includes(a))rel.push(a)}
const li=a=>a.map(x=>"<li>"+esc(x)+"</li>").join("");
let out=
'<header class="ex-hero"><canvas id="fx" aria-hidden="true"></canvas><div class="wrap"><div>'+
'<nav class="crumb" aria-label="Breadcrumb"><a href="experiences">&larr; All experiences</a></nav><span class="ex-cat">'+C[0]+'</span><h1>'+esc(w.title)+'</h1><div class="ex-loc">'+esc(w.city+(w.city===d.state||w.city.includes(d.state)?"":", "+d.state))+'</div><p>'+esc(d.intro)+'</p>'+
'<div class="ex-chips"><span>&#9201; '+esc(d.dur)+'</span><span>&#8962; '+esc(d.setting)+'</span><span>&#10003; '+esc(d.level)+'</span></div>'+
'<div class="ex-btns"><a class="btn ex-gold" href="#" data-tour="'+topic+'">Enquire now</a><a class="btn ghost" href="'+wa+'" target="_blank" rel="noopener">Chat on WhatsApp</a></div></div>'+
'<div class="tilt-box"><div class="tilt" id="tilt"><img src="'+esc(w.img||"images/x-hero.jpg")+'" alt="'+esc(w.title+" in "+w.city)+'" draggable="false"><div class="glare"></div><div class="frame"></div><div class="medal">'+w.icon+'</div><div class="xtag">'+esc(w.city)+'</div></div></div></div></header>'+
'';
const INC={food:"Ingredients, cooking and a shared meal or tasting",nature:"A guided visit, with tastings where offered",music:"A private or small-group session with the musicians",dance:"The class or performance with your host",wellness:"The session with your teacher and any materials"}[d.cat]||"Materials and tools for your piece, which you take home when it’s ready";
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
out+=(
'<div class="wrap exd"><div class="exd-main">'+
'<section class="exd-sec rv"><h2>About this experience</h2><p class="exd-lead">'+esc(d.intro)+'</p><p>'+esc(d.story)+'</p>'+(d.about||[]).map(t=>'<p>'+esc(t)+'</p>').join("")+'</section>'+
'<section class="exd-sec rv"><h2>What you’ll do</h2><ol class="exd-steps">'+steps.map((s,n)=>'<li><i>'+(n+1)+'</i><div><h3>'+esc(s[0])+'</h3><p>'+esc(cap(s[1]))+'</p></div></li>').join("")+'</ol></section>'+
'<section class="exd-sec rv"><h2>Did you know?</h2><div class="exd-facts">'+d.facts.map(f=>'<div><h3>'+esc(f[0])+'</h3><p>'+esc(f[1])+'</p></div>').join("")+'</div></section>'+
'<section class="exd-sec rv"><h2>Good to know</h2><div class="exd-two"><div class="exd-panel"><h3>Local etiquette</h3><ul>'+li(C[5])+'</ul></div><div class="exd-panel exd-note"><h3>Before you go</h3><p>'+esc(d.note)+'</p><p class="exd-best"><b>Best time:</b> '+esc(d.best)+'</p></div></div></section>'+
'<section class="exd-sec rv"><h2>What’s included</h2><div class="exd-two"><div class="exd-panel"><h3>Usually included</h3><ul class="exd-y"><li>A local host or master maker</li><li>'+esc(INC)+'</li><li>Booking and timing arranged by Lyamii</li><li>24/7 trip support</li></ul></div><div class="exd-panel"><h3>Not included</h3><ul class="exd-n"><li>Transport to the venue, unless it’s part of your tour</li><li>Pieces you choose to buy</li><li>Tips for your host</li></ul></div></div><p class="exd-small">We confirm the exact inclusions, timing and price when you enquire.</p></section>'+
'</div><aside class="exd-book"><small>Price</small><div class="exd-pr">On request</div><dl><div><dt>Time</dt><dd>'+esc(d.dur)+'</dd></div><div><dt>Setting</dt><dd>'+esc(d.setting)+'</dd></div><div><dt>Level</dt><dd>'+esc(d.level)+'</dd></div><div><dt>Best time</dt><dd>'+esc(d.best)+'</dd></div><div><dt>Great for</dt><dd>'+esc(C[4].join(", "))+'</dd></div></dl>'+
'<a class="btn green" href="#" data-tour="'+topic+'">Enquire about this workshop</a><a class="btn wa2" href="'+wa+'" target="_blank" rel="noopener">✆ Chat on WhatsApp</a><p>Book it on its own or add it to any Lyamii tour. Free to enquire, no payment now.</p></aside></div>'+
'<div class="wrap"><section class="ex-sec rv"><h2>You may also like</h2><p class="ex-sub">More hands-on experiences</p><div class="rel">'+rel.slice(0,4).map(a=>'<a class="wc2" href="workshops/'+slug(a.city+" "+a.title)+'" style="background-image:url('+esc((/^images\/([^\/?]+)\.(jpe?g|png|webp)(\?.*)?$/i.exec(a.img||"")?"images/thumb/"+RegExp.$1+".webp":a.img)||"")+')"><span class="pin">'+PIN+esc(a.city)+'</span><b>'+esc(a.title)+'</b><span class="go3">&rarr;</span></a>').join("")+'</div></section></div>'+
'<div class="ex-bar"><a class="btn ex-gold" href="#" data-tour="'+topic+'">Enquire now</a><a class="btn wa2" href="'+wa+'" target="_blank" rel="noopener">WhatsApp</a></div>');


return{out,C};
}
fs.mkdirSync("workshops",{recursive:true});
W.forEach(w=>{
 const d=D[w.title];if(!d)return;
 const id=slug(w.city+" "+w.title),url="https://lyamii.in/workshops/"+id,city=w.city.split(",")[0],r=body(w,d,id);
 const tours=TOURS.filter(t=>t.r.includes(city)).slice(0,4);
 let main=r.out.replace('<div class="wrap"><section class="ex-sec rv"><h2>You may also like',(tours.length?'<div class="wrap"><section class="ex-sec ws-tours"><h2>Tours that visit '+esc(city)+'</h2><p class="ex-sub">Add this workshop to any of these private trips</p><ul>'+tours.map(t=>'<li><a href="'+t.u+'"><b>'+esc(t.n)+'</b><span>'+t.d+' days</span></a></li>').join("")+'</ul></section></div>':"")+'<div class="wrap"><section class="ex-sec rv"><h2>You may also like');
 const name=w.title+(new RegExp(city+"|"+d.state,"i").test(w.title)?"":" in "+city);
 let title=w.title+" Workshop in "+city+" | Lyamii";
 if(/class|session|studio|experience|trail|visit|walk|meditation|yoga|cooking|makers|coffee|masterclass|tasting/i.test(w.title))title=w.title+" in "+city+", "+d.state+" | Lyamii";
 if(city===d.state)title=title.replace(", "+d.state,"");
 let desc=d.intro+" "+d.dur+", "+d.level.toLowerCase()+". Private or small group, arranged by Lyamii.";
 if(desc.length>165)desc=d.intro;
 const img="https://lyamii.in/"+(w.img||"images/og-image.jpg").replace(/\?.*/,"");
 const ld={"@context":"https://schema.org","@graph":[
  {"@type":"Service",name:w.title+" in "+city,serviceType:"Hands-on workshop",description:d.intro,url,image:img,areaServed:{"@type":"City",name:city},provider:{"@type":"TravelAgency","@id":"https://lyamii.in/#organization",name:"Lyamii",url:"https://lyamii.in/"}},
  {"@type":"BreadcrumbList",itemListElement:[["Home","https://lyamii.in/"],["Experiences","https://lyamii.in/experiences"],[w.title+", "+city,url]].map((x,i)=>({"@type":"ListItem",position:i+1,name:x[0],item:x[1]}))}]};
 let h=T.replace(/<title>.*?<\/title>/,()=>"<title>"+esc(title)+"</title>")
  .replace(/(<meta name="description" content=")[^"]*/,(m,a)=>a+esc(desc))
  .replace(/(<link rel="canonical" href=")[^"]*/,(m,a)=>a+url)
  .replace(/(property="og:title" content=")[^"]*/,(m,a)=>a+esc(title.replace(" | Lyamii","")))
  .replace(/(property="og:description" content=")[^"]*/,(m,a)=>a+esc(desc))
  .replace(/(property="og:url" content=")[^"]*/,(m,a)=>a+url)
  .replace(/(property="og:image" content=")[^"]*/,(m,a)=>a+img)
  .replace("</head>",()=>'<style>.ws-tours ul{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px}.ws-tours a{display:flex;flex-direction:column;gap:4px;padding:16px 18px;border:1px solid var(--line);border-radius:14px;color:var(--ink);text-decoration:none}.ws-tours a:hover{border-color:var(--green)}.ws-tours span{font-size:13px;color:var(--muted)}</style>\n<script type="application/ld+json">'+JSON.stringify(ld).replace(/</g,"\\u003c")+"</script>\n</head>")
  .replace(/<main class="ex" id="ex">[\s\S]*?<\/main>/,()=>'<main class="ex" id="ex" data-shape="'+r.C[3]+'" style="--c1:'+r.C[1]+';--c2:'+r.C[2]+'">'+main+"</main>")
  .replace('<a href="experiences">Experiences</a><a href="india-map">','<a class="here" aria-current="true" href="experiences">Experiences</a><a href="india-map">')
  .replace(/<script src="data\/(workshops|experience-details)\.js[^>]*><\/script>\n?/g,"");
 /* these pages sit one folder down, so every link starts from the site root */
 h=h.replace(/(\s(?:href|src)=["'])(?![a-z]+:|\/|#|["'])/g,"$1/").replace(/url\((?=images\/)/g,"url(/");
 fs.writeFileSync("workshops/"+id+".html",h);
});
/* plain list of every workshop, so all of them can be reached without scripts */
const by={};W.forEach(w=>{const d=D[w.title];if(d)(by[d.state]=by[d.state]||[]).push(w)});
const list='<!--ws-list--><section class="wrap allws" aria-labelledby="allws-h"><h2 id="allws-h">Every workshop, by state</h2><div class="aw-g">'+Object.keys(by).sort().map(s=>'<div><h3>'+esc(s)+'</h3><ul>'+by[s].map(w=>'<li><a href="workshops/'+slug(w.city+" "+w.title)+'">'+esc(w.title)+", "+esc(w.city.split(",")[0])+"</a></li>").join("")+"</ul></div>").join("")+"</div></section><!--/ws-list-->";
let e=fs.readFileSync("experiences.html","utf8");
e=e.includes("<!--ws-list-->")?e.replace(/<!--ws-list-->[\s\S]*?<!--\/ws-list-->/,()=>list):e.replace("</main>",()=>list+"</main>");
fs.writeFileSync("experiences.html",e);
console.log(fs.readdirSync("workshops").length+" workshop pages");
