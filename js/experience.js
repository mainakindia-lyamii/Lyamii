/* Effects for the workshop pages in /workshops: fade-in sections, tilting photo and floating shapes.
   The text itself is in the pages, so search engines and slow phones get it straight away. */
(function(){
const root=document.getElementById("ex"),kind=root.dataset.shape;
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* reveal on scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}}),{threshold:.08});
root.querySelectorAll(".rv").forEach(e=>io.observe(e));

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
  g.globalAlpha=.18+p.z*.45;g.fillStyle=g.strokeStyle=p.c;shape(kind,7*k);g.restore()}
}
new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);requestAnimationFrame(frame);
})();
