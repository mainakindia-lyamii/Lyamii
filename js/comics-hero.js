/* Comics hero: builds the cover rack, the latest-issue card and the category bar from window.LYAMII_COMICS. */
(function(){
 var C=(window.LYAMII_COMICS||[]).slice();if(!C.length)return;
 var ring=document.getElementById("cmhRing"),rin=document.getElementById("cmhRin");if(!ring||!rin)return;
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 C.sort(function(a,b){return (b.date||"").localeCompare(a.date||"")});
 /* latest issue */
 var n0=C[0],nw=document.getElementById("cmhNew");
 if(nw){nw.href=n0.pdf||"#browse";if(n0.pdf){nw.target="_blank";nw.rel="noopener"}
  var im=document.getElementById("cmhNewI");im.src=n0.cover;im.alt="";document.getElementById("cmhNewT").textContent=n0.title;nw.hidden=false}
 /* category bar */
 var fam=document.getElementById("cmhFam");
 if(fam){var g={},order=[];C.forEach(function(c){if(!g[c.cat]){g[c.cat]=[];order.push(c.cat)}g[c.cat].push(c.title.split(":")[0])});
  order.sort(function(a,b){return g[b].length-g[a].length});
  fam.innerHTML=order.map(function(k){var t=g[k],n=t.length;
   return '<li><a href="#browse" data-cat="'+esc(k)+'"><b>'+esc(k)+'</b><span>'+n+(n==1?' comic':' comics')+': '+esc(t.slice(0,4).join(", "))+(n>4?' and more':'')+'</span></a></li>'}).join("");
  fam.addEventListener("click",function(e){var a=e.target.closest("a[data-cat]");if(!a)return;var s=document.getElementById("fcat");if(s){s.value=a.dataset.cat;s.dispatchEvent(new Event("input"))}})}
 /* rack */
 var n=C.length,step=360/n,els=[];
 C.forEach(function(c,i){var a=document.createElement("a");a.className="cmh-cv";a.href=c.pdf||"#browse";a.target="_blank";a.rel="noopener";a.draggable=false;
  a.setAttribute("aria-label",c.title+" ("+c.cat+")");a.innerHTML='<img src="'+esc(c.cover)+'" alt="" loading="'+(i<4?"eager":"lazy")+'" draggable="false">';
  a.addEventListener("click",function(e){if(moved){e.preventDefault();return}if(i!==front()){e.preventDefault();goTo(i)}});
  a.addEventListener("focus",function(){if(i!==front())goTo(i)});
  rin.appendChild(a);els.push(a)});
 var R=0,rot=0,target=null,auto=true,hover=false,moved=false,last=performance.now();
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function size(){var w=rin.offsetWidth;R=Math.round((w/2)/Math.tan(Math.PI/n)+w*.18);
  els.forEach(function(el,i){el.style.transform="rotateY("+(i*step)+"deg) translateZ("+R+"px)"});place()}
 function front(){return ((Math.round(-rot/step)%n)+n)%n}
 var capB=document.querySelector("#cmhCap b"),capS=document.querySelector("#cmhCap small"),cur=-1;
 function place(){rin.style.transform="translateZ("+(-R)+"px) rotateY("+rot+"deg)";var f=front();
  if(f!==cur){if(cur>=0)els[cur].classList.remove("on");els[f].classList.add("on");cur=f;capB.textContent=C[f].title;capS.textContent=C[f].cat+" · "+C[f].pages+" pages"}}
 function goTo(i){var t=-i*step,d=((t-rot)%360+540)%360-180;target=rot+d}
 function tick(now){var dt=Math.min(now-last,50);last=now;
  if(target!==null){rot+=(target-rot)*Math.min(1,dt/140);if(Math.abs(target-rot)<.05){rot=target;target=null}place()}
  else if(auto&&!hover&&!drag&&!reduce&&!document.hidden){rot-=dt*.006;place()}
  requestAnimationFrame(tick)}
 /* drag */
 var drag=false,sx=0,sr=0;
 ring.addEventListener("pointerdown",function(e){if(e.button)return;drag=true;moved=false;sx=e.clientX;sr=rot;target=null;ring.classList.add("drag")});
 window.addEventListener("pointermove",function(e){if(!drag)return;var dx=e.clientX-sx;if(Math.abs(dx)>4){moved=true;if(!ring.hasPointerCapture(e.pointerId))try{ring.setPointerCapture(e.pointerId)}catch(_){}}rot=sr+dx*.35;place()});
 function end(){if(!drag)return;drag=false;ring.classList.remove("drag");if(moved){auto=false;goTo(front());setTimeout(function(){moved=false},0)}}
 window.addEventListener("pointerup",end);window.addEventListener("pointercancel",end);
 ring.addEventListener("mouseenter",function(){hover=true});ring.addEventListener("mouseleave",function(){hover=false});
 ring.tabIndex=0;ring.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();nx(1)}else if(e.key==="ArrowLeft"){e.preventDefault();nx(-1)}});
 function nx(d){auto=false;goTo((front()+d+n)%n)}
 document.getElementById("cmhPrev").addEventListener("click",function(){nx(-1)});
 document.getElementById("cmhNext").addEventListener("click",function(){nx(1)});
 window.addEventListener("resize",size);size();requestAnimationFrame(tick);
})();
