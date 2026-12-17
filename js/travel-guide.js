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

  /* ---- hero art: option A (suitcase) or B (season compass); ?hero=b previews B ---- */
  var v=/[?&]hero=b/.test(location.search)?'b':'a';
  if(hero){
    hero.querySelectorAll('.hv').forEach(function(h){h.hidden=h.getAttribute('data-v')!==v});
    requestAnimationFrame(function(){hero.classList.add('tg-go')});
  }
  if(hero&&v==='a'){
    var cap=document.getElementById('tgCapA'),its=hero.querySelectorAll('.sc-it'),cs=hero.querySelector('.sc-case'),done=0;
    var landed=function(it){
      cap.innerHTML='Packed: <b>'+it.getAttribute('data-name')+'</b> → '+it.getAttribute('data-topic');
      if(cs&&!reduce){cs.classList.remove('bump');void cs.getBoundingClientRect();cs.classList.add('bump')}
      if(++done===its.length){setTimeout(function(){hero.classList.add('tg-done');cap.innerHTML='All packed: <b>nine topics</b>. Tap any item to read it.'},500)}
    };
    if(reduce){done=its.length;hero.classList.add('tg-done');cap.innerHTML='Nine topics, one suitcase. Tap any item to read it.'}
    else its.forEach(function(it){it.addEventListener('animationend',function(){landed(it)},{once:true})});
    its.forEach(function(it){it.addEventListener('mouseenter',function(){if(done>=its.length)cap.innerHTML='<b>'+it.getAttribute('data-name')+'</b> → '+it.getAttribute('data-topic')})});
  }
  if(hero&&v==='b'){
    if(now)now.hidden=true;
    var svg=hero.querySelector('.cp'),capB=document.getElementById('tgCapB'),ms=svg.querySelectorAll('.cp-m'),rs=svg.querySelectorAll('.cp-r'),timer;
    var show=function(m){
      turn(m);ms.forEach(function(x){x.classList.toggle('on',+x.getAttribute('data-m')===m)});
      var on=[];rs.forEach(function(r){var y=r.getAttribute('data-ms').split(',').indexOf(String(m))>-1;r.classList.toggle('on',y);if(y)on.push(r.querySelector('text').textContent)});
      capB.innerHTML='<b>'+MN[m]+'</b>: '+(on.length?'at its best in '+on.join(', '):'best for travel elsewhere in Asia')+'.';
    };
    var sel=svg.querySelector('.cp-sel'),ang=0,raf2;
    var turn=function(m){var to=m*30,from=ang;if(to-from>180)from+=360;if(from-to>180)from-=360;var t0=performance.now();cancelAnimationFrame(raf2);
      (function st(t){var p=Math.min(1,(t-t0)/(reduce?1:420)),e=1-Math.pow(1-p,3);ang=from+(to-from)*e;sel.setAttribute('transform','rotate('+ang.toFixed(2)+' 260 260)');if(p<1)raf2=requestAnimationFrame(st);else ang=to%360})(t0)};
    var pick=function(m){clearInterval(timer);show(m)};
    ms.forEach(function(x){var m=+x.getAttribute('data-m');x.addEventListener('click',function(){pick(m)});x.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(m)}})});
    if(reduce)show(mon);
    else{var k=0;show(0);timer=setTimeout(function(){timer=setInterval(function(){k++;if(k>11){clearInterval(timer);show(mon);return}show(k)},420)},1600)}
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
