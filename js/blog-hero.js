/* Blogs hero: a stack of story "covers" built from window.LYAMII_BLOGS, plus quick search topics. */
(function(){
 var P=window.LYAMII_BLOGS||[],JN=window.JN,st=document.getElementById("bpStack");
 var q=document.getElementById("jq");
 var tr=document.getElementById("bpTry");
 if(tr&&q)tr.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;q.value=b.textContent;q.dispatchEvent(new Event("input"));
  var g=document.getElementById("jh");if(g)g.scrollIntoView({behavior:"smooth",block:"start"})});
 if(!st||!JN||!P.length)return;
 /* featured posts first, then the newest, max 4, photos only */
 var pick=[],seen={};
 function add(p){if(p&&p.img&&!seen[p.id]&&pick.length<4){seen[p.id]=1;pick.push(p)}}
 P.filter(function(p){return p.featured||p.id==="my-first-48-hours-in-india"}).forEach(add);
 P.forEach(add);
 if(!pick.length){st.hidden=true;return}
 var e=JN.esc,dots=document.getElementById("bpDots"),cards=[];
 pick.forEach(function(p,i){var a=document.createElement("a");a.className="bcv";a.href=JN.url(p);
  a.setAttribute("aria-label",p.title+", "+p.read+" min read");
  a.innerHTML='<img src="'+e(p.img)+'" alt="" '+(i?'loading="lazy"':'fetchpriority="high"')+' width="760" height="500">'+
   '<span class="bcv-top"><span class="bcv-mast">Lyamii<small>Stories from India</small></span><span class="bcv-date">'+e(p.date||"")+'</span></span>'+
   '<span class="bcv-bot"><span class="bcv-cat">'+JN.icon(JN.key(p.cat))+e(p.cat)+'</span><span class="bcv-t">'+e(p.title)+'</span>'+
   '<span class="bcv-m">'+e(JN.who(p))+(p.by&&p.by.indexOf("Illustrative")>-1?' · Illustrative story':'')+' · '+p.read+' min read</span><span class="bcv-go">Read the story</span></span>';
  a.addEventListener("click",function(ev){if(+a.dataset.pos!==0){ev.preventDefault();show(i)}});
  st.insertBefore(a,dots);cards.push(a);
  var d=document.createElement("button");d.type="button";d.setAttribute("aria-label","Show story "+(i+1)+": "+p.title);d.addEventListener("click",function(){stop();show(i)});dots.appendChild(d)});
 if(cards.length<2)dots.hidden=true;
 var cur=0,n=cards.length,timer=null;
 function lay(){cards.forEach(function(c,i){var pos=(i-cur+n)%n;c.dataset.pos=pos>3?3:pos;c.tabIndex=pos===0?0:-1;c.setAttribute("aria-hidden",pos===0?"false":"true")});
  [].forEach.call(dots.children,function(d,i){d.classList.toggle("on",i===cur)})}
 function show(i){if(i===cur)return;var old=cards[cur];cur=i;lay();
  if(old.dataset.pos!=="0"){old.dataset.pos="leave";setTimeout(function(){lay()},650)}}
 function next(){show((cur+1)%n)}
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function start(){if(reduce||n<2||timer)return;timer=setInterval(function(){if(!document.hidden)next()},6000)}
 function stop(){clearInterval(timer);timer=null}
 st.addEventListener("mouseenter",stop);st.addEventListener("mouseleave",start);
 st.addEventListener("focusin",stop);
 lay();start();
})();
