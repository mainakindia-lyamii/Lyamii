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

  /* ---- passport stamps ---- */
  var pp=hero&&hero.querySelector('.pp');
  if(hero){
    requestAnimationFrame(function(){hero.classList.add('tg-go')});
    if(pp&&!reduce){hero.querySelectorAll('.st').forEach(function(s,i){setTimeout(function(){pp.classList.remove('thud');void pp.offsetWidth;pp.classList.add('thud')},900+i*420+230)})}
  }

  /* ---- flight routes canvas ---- */
  var cv=hero&&hero.querySelector('.tgh-c');
  if(cv&&cv.getContext){
    var ctx=cv.getContext('2d'),W,H,dpr,t0=performance.now(),run=true,raf;
    var C={Delhi:[77.2,28.6],Jaipur:[75.8,26.9],Leh:[77.6,34.2],Goa:[74,15.4],Kochi:[76.3,10],Kathmandu:[85.3,27.7],Thimphu:[89.6,27.5],Colombo:[79.9,6.9],'Port Blair':[92.7,11.6],Bangkok:[100.5,13.8],Bali:[115.2,-8.4],Seoul:[127,37.6],Tokyo:[139.7,35.7]};
    var R=[['Delhi','Leh'],['Delhi','Jaipur'],['Delhi','Kathmandu'],['Kathmandu','Thimphu'],['Delhi','Goa'],['Goa','Kochi'],['Kochi','Colombo'],['Delhi','Port Blair'],['Delhi','Bangkok'],['Bangkok','Bali'],['Bangkok','Seoul'],['Seoul','Tokyo']];
    function P(k){var c=C[k];var mx=Math.min(W,1500),ox=(W-mx)/2;return [ox+(c[0]-66)/(145-66)*mx, H*.08+(42-c[1])/(42+12)*H*.86]}
    function size(){dpr=Math.min(2,devicePixelRatio||1);var r=hero.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
    function arc(a,b){var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);return [a,[(a[0]+b[0])/2-dy*.18,(a[1]+b[1])/2+dx*.18-d*.12],b]}
    function q(c,t){var u=1-t;return [u*u*c[0][0]+2*u*t*c[1][0]+t*t*c[2][0],u*u*c[0][1]+2*u*t*c[1][1]+t*t*c[2][1]]}
    function draw(now){
      var t=(now-t0)/1000;ctx.clearRect(0,0,W,H);
      // dotted lattice
      ctx.fillStyle='rgba(243,234,214,.07)';for(var x=12;x<W;x+=22)for(var y=12;y<H;y+=22)ctx.fillRect(x,y,1.2,1.2);
      R.forEach(function(r,i){
        var c=arc(P(r[0]),P(r[1])),cyc=7,st=i*.55,p=reduce?1:Math.min(1,Math.max(0,(t-st)/1.8));
        ctx.beginPath();ctx.setLineDash([3,5]);ctx.lineWidth=1.1;ctx.strokeStyle='rgba(255,210,138,.28)';
        var n=40,m=Math.round(n*p);ctx.moveTo(c[0][0],c[0][1]);for(var k=1;k<=m;k++){var pt=q(c,k/n);ctx.lineTo(pt[0],pt[1])}ctx.stroke();ctx.setLineDash([]);
        if(!reduce&&p>=1){var ph=((t-st-1.8)/cyc+i*.13)%1,pt2=q(c,ph),g=ctx.createRadialGradient(pt2[0],pt2[1],0,pt2[0],pt2[1],10);
          g.addColorStop(0,'rgba(255,214,150,.95)');g.addColorStop(1,'rgba(255,214,150,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(pt2[0],pt2[1],10,0,7);ctx.fill()}
      });
      ctx.font='600 10px system-ui,sans-serif';
      Object.keys(C).forEach(function(k,i){var p=P(k),pulse=reduce?0:(Math.sin(t*1.6+i)+1)/2;
        ctx.fillStyle='rgba(255,210,138,'+(.12+.18*pulse)+')';ctx.beginPath();ctx.arc(p[0],p[1],5+3*pulse,0,7);ctx.fill();
        ctx.fillStyle='rgba(255,226,180,.85)';ctx.beginPath();ctx.arc(p[0],p[1],2.2,0,7);ctx.fill();
        ctx.fillStyle='rgba(243,234,214,.42)';ctx.fillText(k,p[0]+7,p[1]-6)});
      if(run&&!reduce)raf=requestAnimationFrame(draw);
    }
    size();addEventListener('resize',function(){size();if(reduce)draw(performance.now())});
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!run){run=true;raf=requestAnimationFrame(draw)}if(!v)run=false}).observe(hero);
    raf=requestAnimationFrame(draw);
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
