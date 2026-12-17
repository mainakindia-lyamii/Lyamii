/* Travel Guide: flight-route canvas, passport stamps, season planner and topic bar */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero=document.getElementById('tgh');
  var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var mon;try{mon=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',month:'numeric'}).format(new Date())-1}catch(e){mon=new Date().getMonth()}

  /* ---- season planner: current month column, bars grow in ---- */
  var sp=document.querySelector('.sp'),good=[];
  if(sp){
    sp.querySelectorAll('[data-m="'+mon+'"]').forEach(function(c){c.classList.add('cur')});
    sp.querySelectorAll('.sp-row').forEach(function(r,ri){r.querySelectorAll('i').forEach(function(c,ci){c.style.setProperty('--k',ri+ci)})});
    sp.querySelectorAll('.sp-row:not(.sp-hd)').forEach(function(r){
      var c=r.querySelector('[data-m="'+mon+'"]');
      if(c&&c.classList.contains('on'))good.push(r.querySelector('b').textContent.replace(/\s*\(.*?\)/,'').split(',')[0]);
    });
    if('IntersectionObserver' in window&&!reduce){var so=new IntersectionObserver(function(e){if(e[0].isIntersecting){sp.classList.add('in');so.disconnect()}},{threshold:.15});so.observe(sp)}else sp.classList.add('in');
  }
  /* ---- "right now" line in the hero ---- */
  var now=document.getElementById('tgNow'),nt=document.getElementById('tgNowT');
  if(now&&nt&&good.length){
    var list=good.slice(0,5).join(', ')+(good.length>5?' and '+(good.length-5)+' more':'');
    nt.innerHTML='<b>'+MN[mon]+'</b> is a good time for '+list+'.';now.hidden=false;
  }

  /* ---- hero: season compass ---- */
  if(hero)requestAnimationFrame(function(){hero.classList.add('tg-go')});
  var svg=hero&&hero.querySelector('.cp');
  if(svg){
    var cap=document.getElementById('tgCap'),tip=document.getElementById('cpTip'),art=hero.querySelector('.tgh-art');
    var ms=svg.querySelectorAll('.cp-m'),rs=svg.querySelectorAll('.cp-r'),sel=svg.querySelector('.cp-sel');
    var touch=matchMedia('(hover: none)').matches,ang=0,shown=-1,picked=mon,sweeping=false,raf2;
    var ease=function(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2};
    var setAng=function(a){ang=a;sel.setAttribute('transform','rotate('+a.toFixed(2)+' 260 260)')};
    var apply=function(m){
      if(m===shown)return;shown=m;
      ms.forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-m')===m)});
      var n=0;rs.forEach(function(r){var y=r.getAttribute('data-ms').split(',').indexOf(String(m))>-1;r.classList.toggle('on',y);if(y)n++});
      cap.innerHTML='<b>'+MN[m]+'</b>: '+n+' of '+rs.length+' places at their best. '+(sweeping?'':(touch?'Tap a glowing dot to open its tour, or pick another month.':'Hover a glowing dot for details, or pick another month.'));
    };
    var turn=function(m,dur){
      cancelAnimationFrame(raf2);sweeping=false;
      var to=m*30,from=((ang%360)+360)%360;if(to-from>180)from+=360;if(from-to>180)from-=360;
      var t0=performance.now();dur=reduce?1:(dur||650);apply(m);
      (function st(t){var p=Math.min(1,(t-t0)/dur);setAng(from+(to-from)*ease(p));if(p<1)raf2=requestAnimationFrame(st)})(t0);
    };
    /* opening sweep: January round to this month, one continuous movement */
    var sweep=function(){
      sweeping=true;var end=mon*30;if(end<60)end+=360;var t0=performance.now(),T=Math.max(3200,end/30*520);
      (function st(t){var p=Math.min(1,(t-t0)/T),a=end*ease(p);setAng(a);apply(Math.round(a/30)%12);
        if(p<1)raf2=requestAnimationFrame(st);else{sweeping=false;shown=-1;apply(mon);cap.setAttribute('aria-live','polite')}})(t0);
    };
    if(reduce){setAng(mon*30);apply(mon);cap.setAttribute('aria-live','polite')}
    else{sweeping=true;apply(0);setTimeout(sweep,1100)}
    ms.forEach(function(x){
      var m=+x.getAttribute('data-m');
      x.addEventListener('click',function(){picked=m;turn(m)});
      x.addEventListener('mouseenter',function(){if(!sweeping)turn(m,520)});
      x.addEventListener('keydown',function(e){
        if(e.key==='Enter'||e.key===' '){e.preventDefault();picked=m;turn(m)}
        if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();var n=(m+(e.key==='ArrowRight'?1:11))%12;picked=n;turn(n);ms[n].focus()}
      });
    });
    svg.addEventListener('mouseleave',function(){if(!sweeping&&shown!==picked)turn(picked,520)});
    /* place tooltips */
    var showTip=function(r){
      var d=r.querySelector('.cp-d').getBoundingClientRect(),a=art.getBoundingClientRect();
      tip.querySelector('b').textContent=r.querySelector('text').textContent;
      tip.querySelector('span').textContent='Best: '+r.getAttribute('data-best');
      tip.style.left=(d.left+d.width/2-a.left)+'px';tip.style.top=(d.top-a.top)+'px';
      tip.hidden=false;requestAnimationFrame(function(){tip.classList.add('show')});
    };
    var hideTip=function(){tip.classList.remove('show')};
    rs.forEach(function(r){r.addEventListener('mouseenter',function(){showTip(r)});r.addEventListener('focus',function(){showTip(r)});r.addEventListener('mouseleave',hideTip);r.addEventListener('blur',hideTip)});
  }

  /* ---- topic bar: highlight the section being read ---- */
  var toc=document.getElementById('tgToc');
  if(toc&&'IntersectionObserver' in window){
    var links={};toc.querySelectorAll('a').forEach(function(a){links[a.getAttribute('href').slice(1)]=a});
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var a=links[e.target.id];if(!a)return;toc.querySelectorAll('a.on').forEach(function(x){x.classList.remove('on')});a.classList.add('on');
      var l=a.offsetLeft-toc.clientWidth/2+a.clientWidth/2;toc.scrollTo({left:l,behavior:reduce?'auto':'smooth'})}})},{rootMargin:'-35% 0px -60% 0px'});
    document.querySelectorAll('.tgs').forEach(function(s){io.observe(s)});
  }
})();
