/* Lyamii sign in: departures board, plane on its arc, tab switch, password eye */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $=function(i){return document.getElementById(i)};

  /* skyline: set stroke lengths so it draws in */
  document.querySelectorAll('.lg-line path').forEach(function(p){try{p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2)}catch(e){}});

  /* India clock */
  var clk=$('lgClock');
  function tick(){if(!clk||!window.Intl)return;clk.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date())}
  tick();setInterval(tick,15000);

  /* split-flap departures board */
  var D=[['JAIPUR','07:40','BOARDING'],['KERALA','09:15','ON TIME'],['LADAKH','10:30','ON TIME'],['VARANASI','11:05','BOARDING'],['GOA','12:20','ON TIME'],
         ['DARJEELING','13:45','DELAYED'],['ANDAMAN','14:10','ON TIME'],['HAMPI','15:35','BOARDING'],['RISHIKESH','16:50','ON TIME'],['KAZIRANGA','18:05','ON TIME'],
         ['UDAIPUR','19:20','BOARDING'],['SIKKIM','20:40','ON TIME']];
  var SC={'BOARDING':'#7fe08a','ON TIME':'#ffffff','DELAYED':'#ff9f7a'};
  var W=[10,5,8],AL='ABCDEFGHIJKLMNOPRSTUVWY0123456789:';
  var rowsEl=$('lgRows'),rows=[];
  function mkRow(){
    var r=document.createElement('div');r.className='lg-row';var cells=[];
    W.forEach(function(w,ci){var c=document.createElement('div');c.className='lg-cell '+['d','t','s'][ci];var chs=[];
      for(var i=0;i<w;i++){var x=document.createElement('span');x.className='lg-ch2';x.textContent=' ';c.appendChild(x);chs.push(x)}
      r.appendChild(c);cells.push(chs)});
    rowsEl.appendChild(r);return {el:r,cells:cells};
  }
  function setRow(row,d,instant){
    row.el.style.setProperty('--sc',SC[d[2]]||'#fff');
    row.cells.forEach(function(chs,ci){
      var txt=(d[ci]+'          ').slice(0,chs.length);
      chs.forEach(function(x,i){
        var target=txt[i];
        if(instant||reduce){x.textContent=target;return}
        if(x.textContent===target)return;
        var n=3+Math.floor(Math.random()*6)+i,k=0;
        (function step(){
          x.classList.remove('f');void x.offsetWidth;x.classList.add('f');
          if(k++>=n){x.textContent=target;return}
          x.textContent=target===' '&&k>n-2?' ':AL[Math.floor(Math.random()*AL.length)];
          setTimeout(step,55);
        })();
      });
    });
  }
  if(rowsEl){
    var N=4,idx=0;
    for(var i=0;i<N;i++){rows.push(mkRow())}
    rows.forEach(function(r,i){setTimeout(function(){setRow(r,D[idx++%D.length])},reduce?0:300+i*350)});
    if(!reduce){var ri=0;setInterval(function(){if(document.hidden)return;setRow(rows[ri%N],D[idx++%D.length]);ri++},3200)}
  }

  /* plane along the dotted arc */
  var arc=document.querySelector('.lg-arc'),pl=document.querySelector('.lg-plane');
  if(arc&&pl){
    var L=arc.getTotalLength(),t0=performance.now(),DUR=14000;
    function fly(now){
      var t=((now-t0)%DUR)/DUR,d=t*L,p=arc.getPointAtLength(d),q=arc.getPointAtLength(Math.min(L,d+1));
      var a=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
      pl.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+') rotate('+a.toFixed(1)+')');
      pl.style.opacity=t<.04?t/.04:t>.94?(1-t)/.06:1;
      if(!reduce)requestAnimationFrame(fly);
    }
    if(reduce){fly(t0+DUR*.55)}else requestAnimationFrame(fly);
  }

  /* tabs: sliding pill, banner title and card heading follow the tab */
  var t1=$('au-t1'),t2=$('au-t2'),tb=document.querySelector('.lg .tb2');
  function mode(n){
    if(tb)tb.classList.toggle('r',n===2);
    document.querySelectorAll('#lgTitle [data-t]').forEach(function(s){s.hidden=+s.dataset.t!==n});
    if($('lgCardT'))$('lgCardT').textContent=n===2?'Create your account':'Sign in';
    var p=document.querySelector('.lg-ch p');if(p)p.textContent=n===2?'It takes less than a minute.':'Pick up where you left off.';
    if($('lgCrumb'))$('lgCrumb').textContent=n===2?'Create account':'Sign in';
    if($('lgJump'))$('lgJump').textContent=n===2?'Create your account':'Sign in or create an account';
  }
  if(t1&&t2){t1.addEventListener('click',function(){mode(1)});t2.addEventListener('click',function(){mode(2)});
    if(/create|register|signup/.test(location.hash)){t2.click()}}

  /* provider not switched on yet: show a small "Soon" tag instead of "(coming soon)" */
  ['au-g','au-i'].forEach(function(id){var a=$(id);if(!a||!window.MutationObserver)return;
    new MutationObserver(function(){var s=a.querySelector('small');if(s&&/coming soon/i.test(s.textContent))s.textContent='Soon'}).observe(a,{childList:true,subtree:true})});

  /* show / hide password */
  document.querySelectorAll('.lg-eye').forEach(function(b){
    b.addEventListener('click',function(){var i=b.previousElementSibling,on=i.type==='password';i.type=on?'text':'password';
      b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Hide password':'Show password')});
  });
})();
