/* Comics hero: shadow-puppet theatre scenes, plus the latest-issue card and category bar built from window.LYAMII_COMICS. */
(function(){
 var C=(window.LYAMII_COMICS||[]).slice();
 function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 C.sort(function(a,b){return (b.date||"").localeCompare(a.date||"")});
 var byId={};C.forEach(function(c){byId[c.id]=c});
 /* latest issue */
 var nw=document.getElementById("cmhNew");
 if(nw&&C.length){var n0=C[0];nw.href=n0.pdf||"#browse";if(n0.pdf){nw.target="_blank";nw.rel="noopener"}
  var im=document.getElementById("cmhNewI");im.src=n0.cover;document.getElementById("cmhNewT").textContent=n0.title;nw.hidden=false}
 /* category bar */
 var fam=document.getElementById("cmhFam");
 if(fam&&C.length){var g={},order=[];C.forEach(function(c){if(!g[c.cat]){g[c.cat]=[];order.push(c.cat)}g[c.cat].push(c.title.split(":")[0])});
  order.sort(function(a,b){return g[b].length-g[a].length});
  fam.innerHTML=order.map(function(k){var t=g[k],n=t.length;
   return '<li><a href="#browse" data-cat="'+esc(k)+'"><b>'+esc(k)+'</b><span>'+n+(n==1?' comic':' comics')+': '+esc(t.slice(0,4).join(", "))+(n>4?' and more':'')+'</span></a></li>'}).join("");
  fam.addEventListener("click",function(e){var a=e.target.closest("a[data-cat]");if(!a)return;var s=document.getElementById("fcat");if(s){s.value=a.dataset.cat;s.dispatchEvent(new Event("input"))}})}
 /* puppet theatre */
 var kt=document.getElementById("kt");if(!kt)return;
 var S=[].slice.call(kt.querySelectorAll(".kt-pup .sc")),n=S.length,cur=0,timer=null,paused=false;
 var $=function(i){return document.getElementById(i)},dots=$("ktDots"),play=$("ktPlay");
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 S.forEach(function(s,i){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Scene "+(i+1)+": "+s.dataset.title);b.addEventListener("click",function(){show(i);hold()});dots.appendChild(b)});
 function cap(i){var s=S[i],c=byId[s.dataset.comic],go=$("ktGo");
  $("ktTag").textContent=s.dataset.tag;$("ktT").textContent=s.dataset.title;$("ktX").textContent=s.dataset.text;
  if(c){go.hidden=false;go.textContent="Read the "+c.title.split(":")[0]+" comic";go.href=c.pdf||"#browse";if(c.pdf){go.target="_blank";go.rel="noopener"}else{go.removeAttribute("target")}}else go.hidden=true;
  [].forEach.call(dots.children,function(d,k){d.classList.toggle("on",k===i);d.setAttribute("aria-current",k===i?"true":"false")})}
 function show(i){i=(i+n)%n;if(i===cur)return;var old=S[cur];old.classList.remove("on");old.classList.add("out");
  setTimeout(function(){old.classList.remove("out")},900);cur=i;S[cur].classList.add("on");cap(cur)}
 function start(){if(reduce||paused||timer)return;timer=setInterval(function(){if(!document.hidden)show(cur+1)},6500)}
 function stop(){clearInterval(timer);timer=null}
 function hold(){stop();start()}
 function setPause(p){paused=p;play.setAttribute("aria-pressed",p);play.setAttribute("aria-label",p?"Play the puppet show":"Pause the puppet show");p?stop():start()}
 $("ktPrev").addEventListener("click",function(){show(cur-1);hold()});
 $("ktNext").addEventListener("click",function(){show(cur+1);hold()});
 play.addEventListener("click",function(){setPause(!paused)});
 if(reduce)setPause(true);
 cap(0);start();
})();
