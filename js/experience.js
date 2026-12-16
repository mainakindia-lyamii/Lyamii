/* Detail page for one workshop: experience.html?x=slug */
(function(){
const slug=s=>s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const W=window.LYAMII_WORKSHOPS||[],D=window.LYAMII_DETAILS||{},esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
const id=new URLSearchParams(location.search).get("x"),w=W.find(a=>slug(a.city+" "+a.title)===id);
if(!w||!D[w.title]){location.replace("experiences.html");return}
const d=D[w.title],root=document.getElementById("ex");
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
document.title=w.title+", "+w.city+" | Lyamii Experiences";
const set=(q,v)=>{const e=document.querySelector(q);if(e)e.setAttribute(e.tagName==="LINK"?"href":"content",v)};
set('meta[name=description]',d.intro);set('meta[property="og:title"]',w.title+", "+w.city);set('meta[property="og:description"]',d.intro);
set('link[rel=canonical]',"https://lyamii.com/experience.html?x="+id);set('meta[property="og:url"]',"https://lyamii.com/experience.html?x="+id);
if(w.img)set('meta[property="og:image"]',"https://lyamii.com/"+w.img);
const topic=esc("Workshop: "+w.city+", "+w.title),wa="https://wa.me/917319234506?text="+encodeURIComponent("Hello Lyamii! I'd like to know about "+w.title+" in "+w.city+".");
const PIN='<svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 0 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const steps=[["Meet your host","Say hello, hear their story and see the space."]].concat(d.steps);
const i=W.indexOf(w),rel=W.filter(a=>a!==w&&D[a.title]&&D[a.title].cat===d.cat);
for(let k=1;rel.length<4&&k<W.length;k++){const a=W[(i+k)%W.length];if(a!==w&&!rel.includes(a))rel.push(a)}
const li=a=>a.map(x=>"<li>"+esc(x)+"</li>").join("");
root.style.setProperty("--c1",C[1]);root.style.setProperty("--c2",C[2]);
root.innerHTML=
'<header class="ex-hero"><canvas id="fx" aria-hidden="true"></canvas><div class="wrap"><div>'+
'<nav class="crumb" aria-label="Breadcrumb"><a href="experiences.html">&larr; All experiences</a></nav><span class="ex-cat">'+C[0]+'</span><h1>'+esc(w.title)+'</h1><div class="ex-loc">'+esc(w.city+(w.city===d.state||w.city.includes(d.state)?"":", "+d.state))+'</div><p>'+esc(d.intro)+'</p>'+
'<div class="ex-chips"><span>&#9201; '+esc(d.dur)+'</span><span>&#8962; '+esc(d.setting)+'</span><span>&#10003; '+esc(d.level)+'</span></div>'+
'<div class="ex-btns"><a class="btn ex-gold" href="#" data-tour="'+topic+'">Enquire now</a><a class="btn ghost" href="'+wa+'" target="_blank" rel="noopener">Chat on WhatsApp</a></div></div>'+
'<div class="tilt-box"><div class="tilt" id="tilt"><img src="'+esc(w.img||"images/x-hero.jpg")+'" alt="'+esc(w.title+" in "+w.city)+'" draggable="false"><div class="glare"></div><div class="frame"></div><div class="medal">'+w.icon+'</div><div class="xtag">'+esc(w.city)+'</div></div></div></div></header>'+
'<div class="wrap">'+
'<section class="ex-sec"><h2>Your visit, step by step</h2><p class="ex-sub">Swipe, drag or use the arrows</p><div class="ring-stage" id="stage"><div class="ring" id="ring">'+steps.map((s,n)=>'<div class="xstep"><i>'+(n+1)+'</i><h3>'+esc(s[0])+'</h3><p>'+esc(s[1].charAt(0).toUpperCase()+s[1].slice(1))+'</p></div>').join("")+'</div></div><div class="ring-nav"><button type="button" id="pv" aria-label="Previous step">&#8249;</button><span id="sn" aria-live="polite"></span><button type="button" id="nx" aria-label="Next step">&#8250;</button></div></section>'+
'<section class="ex-sec ex-two rv"><div class="panel"><h3>The story</h3><p>'+esc(d.story)+'</p></div><div class="panel xfacts"><h3>Good to know</h3><dl><dt>Typical time</dt><dd>'+esc(d.dur)+'</dd><dt>Setting</dt><dd>'+esc(d.setting)+'</dd><dt>Level</dt><dd>'+esc(d.level)+'</dd><dt>Best time</dt><dd>'+esc(d.best)+'</dd><dt>Suits</dt><dd>'+esc(C[4].join(", "))+'</dd></dl></div></section>'+
'<section class="ex-sec rv"><h2>Did you know?</h2><p class="ex-sub">Tap a card to flip it</p><div class="flips">'+d.facts.map(f=>'<button type="button" class="flip" aria-pressed="false"><span><span class="fa">'+esc(f[0])+'<small>Tap to reveal</small></span><span class="fb">'+esc(f[1])+'</span></span></button>').join("")+'</div></section>'+
'<section class="ex-sec ex-two rv"><div class="panel"><h3>Local etiquette</h3><ul>'+li(C[5])+'</ul></div><div class="panel note"><h3>Before you go</h3><p>'+esc(d.note)+'</p></div></section>'+
'<div class="cta2 rv"><div><h3>Interested in this experience?</h3><p>Send your dates and group size. We’ll confirm availability, timing, what’s included and the price.</p></div><div class="ex-btns"><a class="btn green" href="#" data-tour="'+topic+'">Enquire now</a></div></div>'+
'<section class="ex-sec rv"><h2>You may also like</h2><p class="ex-sub">More hands-on experiences</p><div class="rel">'+rel.slice(0,4).map(a=>'<a class="wc2" href="experience.html?x='+slug(a.city+" "+a.title)+'" style="background-image:url('+esc(a.img||"")+')"><span class="pin">'+PIN+esc(a.city)+'</span><b>'+esc(a.title)+'</b><span class="go3">&rarr;</span></a>').join("")+'</div></section></div>'+
'<div class="ex-bar"><a class="btn ex-gold" href="#" data-tour="'+topic+'">Enquire now</a><a class="btn wa2" href="'+wa+'" target="_blank" rel="noopener">WhatsApp</a></div>';

const still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* flip cards */
root.querySelectorAll(".flip").forEach(b=>b.addEventListener("click",()=>b.setAttribute("aria-pressed",b.getAttribute("aria-pressed")!=="true")));

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}}),{threshold:.08});
root.querySelectorAll(".rv").forEach(e=>io.observe(e));

/* 3D step carousel */
const ring=document.getElementById("ring"),stage=document.getElementById("stage"),cards=[...ring.children],N=cards.length,A=360/N;
let cur=0,off=0,R=0,sx=null,used=false;
function lay(){R=ring.offsetWidth/2/Math.tan(Math.PI/N)+34;cards.forEach((c,n)=>c.style.transform="rotateY("+n*A+"deg) translateZ("+R+"px)");draw()}
function draw(){ring.style.transform="translateZ("+-R+"px) rotateY("+(-cur*A+off)+"deg)";const k=((cur%N)+N)%N;cards.forEach((c,n)=>c.style.opacity=n===k?1:.5);document.getElementById("sn").textContent="Step "+(k+1)+" of "+N}
const go=n=>{used=true;cur+=n;draw()};
document.getElementById("pv").onclick=()=>go(-1);document.getElementById("nx").onclick=()=>go(1);
stage.addEventListener("pointerdown",e=>{sx=e.clientX;used=true;ring.classList.add("drag")});
addEventListener("pointermove",e=>{if(sx!==null){off=(e.clientX-sx)*.3;draw()}});
const up=()=>{if(sx===null)return;sx=null;ring.classList.remove("drag");cur-=Math.round(off/A)||(Math.abs(off)>12?Math.sign(off):0);off=0;draw()};
addEventListener("pointerup",up);addEventListener("pointercancel",up);
addEventListener("resize",lay);lay();
let seen=false;new IntersectionObserver(e=>seen=e[0].isIntersecting).observe(stage);
if(!still)setInterval(()=>{if(seen&&!used){cur++;draw()}},3200);

/* 3D tilt photo + floating particles */
const tilt=document.getElementById("tilt"),hero=root.querySelector(".ex-hero"),cv=document.getElementById("fx"),g=cv.getContext("2d");
let tx=0,ty=0,x=0,y=0,last=-1e9,W2=0,H=0,vis=true;
hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1;last=performance.now()});
function size(){const k=Math.min(devicePixelRatio||1,2);W2=hero.clientWidth;H=hero.clientHeight;cv.width=W2*k;cv.height=H*k;g.setTransform(k,0,0,k,0,0)}
addEventListener("resize",size);size();
const cols=["#ffe08a","#ff8a5c","#ff5c93","#8fe0a0","#ffffff"],P=Array.from({length:innerWidth<700?38:80},()=>({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random(),r:Math.random()*6.3,s:.4+Math.random(),c:cols[Math.random()*cols.length|0]}));
function shape(k,s){g.beginPath();
 if(k==="petal")g.ellipse(0,0,s,s*.5,0,0,6.3);
 else if(k==="leaf"){g.moveTo(-s,0);g.quadraticCurveTo(0,-s*.8,s,0);g.quadraticCurveTo(0,s*.8,-s,0)}
 else if(k==="spark"){for(let n=0;n<8;n++){const q=n&1?s*.3:s,a=n*Math.PI/4;g.lineTo(Math.cos(a)*q,Math.sin(a)*q)}}
 else if(k==="thread"){g.moveTo(-s,0);g.bezierCurveTo(-s/3,-s,s/3,s,s,0);g.lineWidth=Math.max(1,s/5);g.stroke();return}
 else if(k==="ring"){g.arc(0,0,s*.8,0,6.3);g.lineWidth=1.5;g.stroke();return}
 else g.arc(0,0,s*.5,0,6.3);
 g.fill()}
function frame(t){requestAnimationFrame(frame);if(!vis)return;
 if(t-last>2500&&!still){tx=Math.sin(t/1900)*.55;ty=Math.cos(t/2600)*.35}
 x+=(tx-x)*.07;y+=(ty-y)*.07;
 tilt.style.transform="rotateY("+x*13+"deg) rotateX("+-y*10+"deg)";tilt.style.setProperty("--gx",50+x*40+"%");tilt.style.setProperty("--gy",40+y*40+"%");
 g.clearRect(0,0,W2,H);
 for(const p of P){if(!still){p.y+=.0011*p.s;p.r+=.008*p.s;p.z+=.0006;if(p.y>1.15)p.y=-1.15;if(p.z>1)p.z=0}
  const k=.35+p.z*p.z*1.3;g.save();g.translate(W2/2+(p.x-x*.18*p.z)*W2/2*(.7+p.z*.5),H/2+(p.y-y*.14*p.z)*H/2);g.rotate(p.r);g.scale(1,.45+.55*Math.abs(Math.cos(p.r*1.7)));
  g.globalAlpha=.18+p.z*.45;g.fillStyle=g.strokeStyle=p.c;shape(C[3],7*k);g.restore()}
}
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);requestAnimationFrame(frame);
})();
