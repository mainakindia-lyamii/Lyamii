/* Blogs hero: an illustrated journal whose right page "writes" stories from window.LYAMII_BLOGS. No photos. */
(function(){
 var P=(window.LYAMII_BLOGS||[]).filter(function(p){return p.type!=="guide"}),JN=window.JN,q=document.getElementById("jq"),tr=document.getElementById("bpTry");
 if(tr&&q)tr.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;q.value=b.textContent;q.dispatchEvent(new Event("input"));
  var g=document.getElementById("jh");if(g)g.scrollIntoView({behavior:"smooth",block:"start"})});
 var box=document.getElementById("bjC");if(!box||!JN||!P.length){var bj=document.getElementById("bj");if(bj&&!P.length)bj.hidden=true;return}
 var pick=[],seen={};function add(p){if(p&&!seen[p.id]&&pick.length<5){seen[p.id]=1;pick.push(p)}}
 P.filter(function(p){return p.featured||p.id==="my-first-48-hours-in-india"}).forEach(add);P.forEach(add);
 var $=function(i){return document.getElementById(i)},sheet=$("bjSheet"),cur=-1,n=pick.length,timer=null,typer=null;
 var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function fill(i,turn){cur=(i+n)%n;var p=pick[cur],u=JN.url(p);
  $("bjDate").textContent=p.date||"";
  $("bjCat").innerHTML=JN.icon(JN.key(p.cat))+JN.esc(p.cat);
  var T=$("bjT");T.href=u;T.setAttribute("aria-label",p.title);$("bjGo").href=u;$("bjGo").setAttribute("aria-label","Read this story: "+p.title);
  $("bjX").textContent=p.excerpt||"";
  $("bjM").textContent=JN.who(p)+(p.by&&p.by.indexOf("Illustrative")>-1?" · Illustrative story":"")+" · "+p.read+" min read";
  $("bjN").textContent=(cur+1)+" / "+n;
  [].forEach.call(document.querySelectorAll(".bj-svg .lm"),function(g){var on=g.getAttribute("data-lm")===p.sketch;if(g.classList.contains("on")!==on){g.classList.toggle("on",on)}});
  box.classList.remove("write","done");void box.offsetWidth;box.classList.add("write");clearInterval(typer);
  if(reduce){T.textContent=p.title;box.classList.add("done")}
  else{var k=0;T.textContent="";T.classList.add("typing");typer=setInterval(function(){T.textContent=p.title.slice(0,++k);if(k>=p.title.length){clearInterval(typer);T.classList.remove("typing");box.classList.add("done")}},42)}
  if(turn&&!reduce){sheet.classList.remove("go");void sheet.offsetWidth;sheet.classList.add("go")}}
 function go(d){fill(cur+d,true)}
 $("bjPrev").addEventListener("click",function(){stop();go(-1)});
 $("bjNext").addEventListener("click",function(){stop();go(1)});
 if(n<2)$("bjPrev").parentNode.hidden=true;
 function start(){if(reduce||n<2||timer)return;timer=setInterval(function(){if(!document.hidden)go(1)},7000)}
 function stop(){clearInterval(timer);timer=null}
 var bj=$("bj");bj.addEventListener("mouseenter",stop);bj.addEventListener("mouseleave",start);bj.addEventListener("focusin",stop);
 fill(0,false);setTimeout(start,2500);
})();
