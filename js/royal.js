/* Lyamii Royal: reveal sections and draw the journey emblems */
(function(){
  var root=document.querySelector('.rl');if(!root)return;
  document.documentElement.classList.add('rl-js');
  root.querySelectorAll('.rl-em *').forEach(function(el){
    try{var l=el.getTotalLength?Math.ceil(el.getTotalLength()):0;if(l)el.style.setProperty('--len',l)}catch(e){}
  });
  var items=root.querySelectorAll('[data-rv]');
  if(!('IntersectionObserver' in window)){items.forEach(function(el){el.classList.add('in')});return}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px',threshold:.15});
  items.forEach(function(el){io.observe(el)});
})();
/* Lake palace: sun and moon orbit along the arch, the sky turns from night to day and back */
(function(){
  var fig=document.querySelector('.rl-lake');if(!fig)return;
  var q=function(s){return fig.querySelectorAll(s)};
  var sk=q('.rl-sk'),wt=q('.rl-wt'),sun=fig.querySelector('#rlSunG'),moon=fig.querySelector('#rlMoonG'),
      hill=fig.querySelector('#rlHill'),tint=fig.querySelector('#rlTint'),stars=fig.querySelector('#rlStars');
  if(!sun||!moon||sk.length<4)return;
  function h(c){return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
  var P={ /* night, twilight, day */
    sky:[['#080c22','#141a3c','#232650','#2e2c58'],['#1d2550','#4a3a6a','#d4785a','#f6b15e'],['#3d8fd6','#79bde8','#bfe2f4','#fff0d0']],
    wat:[['#262350','#080d22'],['#3b3060','#0c1128'],['#64b4d6','#1d6a93']],
    hill:['#13142f','#3a2a4e','#5f8a5e'],tint:[.42,.14,0],n:[1,.55,0]
  };
  function mix(a,b,t){var x=h(a),y=h(b);return'rgb('+[0,1,2].map(function(i){return Math.round(x[i]+(y[i]-x[i])*t)}).join(',')+')'}
  function pick(arr,k,t){return typeof arr[0]==='number'?arr[k]+(arr[k+1]-arr[k])*t:mix(arr[k],arr[k+1],t)}
  var cx=300,cy=262,rx=262,ry=232,T=30000;
  function draw(phi){
    var s=Math.sin(phi),k,t;
    if(s<=-.2){k=0;t=0}else if(s<.08){k=0;t=(s+.2)/.28}else if(s<.5){k=1;t=(s-.08)/.42}else{k=1;t=1}
    t=t*t*(3-2*t);
    sun.setAttribute('transform','translate('+(cx-rx*Math.cos(phi)).toFixed(1)+' '+(cy-ry*s).toFixed(1)+')');
    moon.setAttribute('transform','translate('+(cx+rx*Math.cos(phi)).toFixed(1)+' '+(cy+ry*s).toFixed(1)+')');
    for(var i=0;i<4;i++)sk[i].setAttribute('stop-color',mix(P.sky[k][i],P.sky[k+1][i],t));
    for(i=0;i<2&&i<wt.length;i++)wt[i].setAttribute('stop-color',mix(P.wat[k][i],P.wat[k+1][i],t));
    if(hill)hill.setAttribute('fill',pick(P.hill,k,t));
    if(tint)tint.setAttribute('opacity',pick(P.tint,k,t).toFixed(3));
    var n=pick(P.n,k,t);fig.style.setProperty('--n',n.toFixed(3));fig.style.setProperty('--dk',(pick(P.tint,k,t)/.42).toFixed(3));
    if(stars)stars.setAttribute('opacity',(n*n).toFixed(3));
  }
  var start=-.75*Math.PI;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){draw(start);return}
  var vis=false,raf=0,last=0,el=0;
  function loop(ts){if(last)el+=Math.min(ts-last,100);last=ts;draw(start+el/T*2*Math.PI);raf=vis?requestAnimationFrame(loop):0}
  draw(start);
  if(!('IntersectionObserver' in window)){vis=true;raf=requestAnimationFrame(loop);return}
  new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis&&!raf){last=0;raf=requestAnimationFrame(loop)}}).observe(fig);
})();

/* Palace register: filter by region with a soft re-reveal */
(function(){
  var tabs=document.getElementById('rlTabs'),list=document.getElementById('rlLedger');if(!tabs||!list)return;
  var items=[].slice.call(list.children),empty=document.getElementById('rlEmpty');
  tabs.addEventListener('click',function(e){
    var b=e.target.closest('button[data-r]');if(!b)return;
    tabs.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
    var r=b.dataset.r,n=0;
    items.forEach(function(li){
      var show=r==='all'||li.dataset.r===r;li.hidden=!show;
      if(show){li.classList.remove('in');li.style.setProperty('--d',(n%8*.045).toFixed(2)+'s');n++;void li.offsetWidth;li.classList.add('in')}
    });
    if(empty)empty.hidden=n>0;
  });
})();
