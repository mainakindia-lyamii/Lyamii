/* Lyamii DMC: partner network hero, section reveals, banyan promises, partner form */
(function(){
  var doc=document.documentElement;doc.classList.add('dm-js');
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS='http://www.w3.org/2000/svg';
  function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}

  /* ---------- reveals ---------- */
  document.querySelectorAll('.dm-d').forEach(function(p){try{p.style.setProperty('--len',Math.ceil(p.getTotalLength())+2)}catch(e){}});
  var rv=document.querySelectorAll('.dm [data-rv]');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -10% 0px',threshold:.12});
    rv.forEach(function(x){io.observe(x)});
  }else rv.forEach(function(x){x.classList.add('in')});

  /* ---------- partner network ---------- */
  var svg=document.getElementById('dmNet');
  if(svg){
    var C=280,COL=['#2ec4b6','#f4a523','#ff4f8b'];
    var RINGS=[
      {r:120,v:.055,names:['London','Paris','Milan','Berlin'],label:'Travel agencies'},
      {r:190,v:-.038,names:['New York','Toronto','Madrid','Amsterdam','Zurich','Dubai'],label:'Overseas agents'},
      {r:260,v:.026,names:['Sydney','Singapore','Tokyo','Lisbon','Los Angeles','Seoul','Stockholm','Cape Town'],label:'Travel creators'}];
    var gS=document.getElementById('dmSpokes'),gP=document.getElementById('dmPulses'),gN=document.getElementById('dmNodes');
    var core=svg.querySelector('.dm-core'),cap=document.getElementById('dmCap'),capDef=cap?cap.textContent:'';
    var nodes=[],k=0;
    RINGS.forEach(function(R,ri){
      R.names.forEach(function(n,i){
        var a0=(i/R.names.length)*Math.PI*2+ri*.6;
        var sp=el('line',{'class':'dm-sp','data-ring':ri,stroke:COL[ri],'stroke-opacity':.22},gS);
        var g=el('g',{'class':'dm-nd','data-ring':ri},gN);
        var halo=el('circle',{r:9,fill:COL[ri],opacity:.18},g);
        var dot=el('circle',{'class':'h',r:4.5,fill:COL[ri]},g);
        var tx=el('text',{},g);tx.textContent=n;
        var t=el('title',{},g);t.textContent=n+' · '+R.label;
        if(!reduce){g.classList.add('pop');g.style.animationDelay=(.25+k*.07)+'s';g.style.transformBox='fill-box';g.style.transformOrigin='center'}
        nodes.push({ri:ri,a:a0,r:R.r,v:R.v,sp:sp,halo:halo,dot:dot,tx:tx,x:0,y:0});k++;
      });
    });
    function place(n){
      n.x=C+Math.cos(n.a)*n.r;n.y=C+Math.sin(n.a)*n.r;
      n.sp.setAttribute('x1',C);n.sp.setAttribute('y1',C);n.sp.setAttribute('x2',n.x.toFixed(1));n.sp.setAttribute('y2',n.y.toFixed(1));
      n.halo.setAttribute('cx',n.x.toFixed(1));n.halo.setAttribute('cy',n.y.toFixed(1));
      n.dot.setAttribute('cx',n.x.toFixed(1));n.dot.setAttribute('cy',n.y.toFixed(1));
      var c=Math.cos(n.a),s=Math.sin(n.a);
      n.tx.setAttribute('x',(n.x+c*13).toFixed(1));n.tx.setAttribute('y',(n.y+s*13+4).toFixed(1));
      n.tx.setAttribute('text-anchor',c>.35?'start':c<-.35?'end':'middle');
    }
    nodes.forEach(place);

    var focus=-1,legend=document.querySelectorAll('#dmLeg button');
    function setFocus(r){
      focus=r;svg.classList.remove('f0','f1','f2');if(r>-1)svg.classList.add('f'+r);
      legend.forEach(function(b){b.classList.toggle('on',+b.dataset.ring===r)});
      if(cap)cap.textContent=r>-1?RINGS[r].label+': '+RINGS[r].names.join(', ')+', and growing.':capDef;
    }
    legend.forEach(function(b){
      var r=+b.dataset.ring;
      b.addEventListener('mouseenter',function(){setFocus(r)});
      b.addEventListener('focus',function(){setFocus(r)});
      b.addEventListener('mouseleave',function(){setFocus(-1)});
      b.addEventListener('blur',function(){setFocus(-1)});
      b.addEventListener('click',function(){setFocus(focus===r?-1:r)});
    });

    if(!reduce){
      var pulses=[],last=performance.now(),nextSpawn=0,run=true;
      function spawn(now){
        var pool=focus>-1?nodes.filter(function(n){return n.ri===focus}):nodes;
        var n=pool[Math.floor(Math.random()*pool.length)];
        var c=el('circle',{r:3.2,fill:COL[n.ri]},gP);
        pulses.push({n:n,c:c,t0:now,d:1300+n.r*3,dir:1});
      }
      function frame(now){
        if(!run)return;
        var dt=Math.min(.05,(now-last)/1000);last=now;
        nodes.forEach(function(n){n.a+=n.v*dt;place(n)});
        if(now>nextSpawn){spawn(now);nextSpawn=now+380+Math.random()*320}
        for(var i=pulses.length-1;i>=0;i--){
          var p=pulses[i],t=(now-p.t0)/p.d;
          if(t>=1){
            p.c.remove();pulses.splice(i,1);
            if(p.dir===1){
              core.classList.remove('hit');void core.getBBox();core.classList.add('hit');
              var g=el('circle',{r:2.6,fill:'#ffd36b'},gP);pulses.push({n:p.n,c:g,t0:now,d:1100+p.n.r*3,dir:-1});
              p.n.dot.setAttribute('r',7);setTimeout(function(d){return function(){d.setAttribute('r',4.5)}}(p.n.dot),900+p.n.r*3);
            }
            continue;
          }
          var e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,f=p.dir===1?e:1-e;
          p.c.setAttribute('cx',(p.n.x+(C-p.n.x)*f).toFixed(1));p.c.setAttribute('cy',(p.n.y+(C-p.n.y)*f).toFixed(1));
          p.c.setAttribute('opacity',(Math.sin(t*Math.PI)*.9+.1).toFixed(2));
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(frame)}else if(!v)run=false}).observe(svg);
      }
      document.addEventListener('visibilitychange',function(){if(document.hidden)run=false;else if(!run){run=true;last=performance.now();requestAnimationFrame(frame)}});
    }
  }

  /* ---------- banyan promises ---------- */
  var grow=document.getElementById('grow');
  if(grow){
    var items=[].slice.call(document.querySelectorAll('#dmProm li')),fruits=[].slice.call(grow.querySelectorAll('.dm-fr'));
    var cur=-1,cyc=null,hold=false;
    function setCur(i){cur=i;items.forEach(function(l,j){l.classList.toggle('cur',j===i)});fruits.forEach(function(f,j){f.classList.toggle('cur',j===i)})}
    function start(){
      grow.classList.add('in');
      items.forEach(function(l,i){setTimeout(function(){l.classList.add('on');if(fruits[i])fruits[i].classList.add('on')},reduce?0:2600+i*650)});
      if(!reduce)setTimeout(function(){cyc=setInterval(function(){if(!hold)setCur((cur+1)%items.length)},2600)},2600+items.length*650);
    }
    items.forEach(function(l,i){l.addEventListener('mouseenter',function(){hold=true;setCur(i)});l.addEventListener('mouseleave',function(){hold=false})});
    fruits.forEach(function(f,i){f.addEventListener('mouseenter',function(){hold=true;setCur(i)});f.addEventListener('mouseleave',function(){hold=false})});
    if('IntersectionObserver' in window){
      var go=new IntersectionObserver(function(es){if(es[0].isIntersecting){start();go.disconnect()}},{threshold:.3});go.observe(grow);
    }else start();
  }

  /* ---------- prefill type from audience links ---------- */
  document.querySelectorAll('.dm-al[data-type]').forEach(function(a){a.addEventListener('click',function(){var s=document.getElementById('dmType');if(s)s.value=a.dataset.type})});

  /* ---------- partner form: one Send button, posts to the site's enquiry endpoint ---------- */
  var form=document.getElementById('dmForm');
  if(form){
    var fs=document.getElementById('dmFs'),btn=document.getElementById('dmSend'),lab=btn.querySelector('.dm-sl'),busy=false;
    function say(t,err){fs.className='dm-fs'+(err?' err':'');fs.textContent=t}
    function reset(){btn.classList.remove('is-busy','is-done','is-thanks');lab.textContent='Send';btn.disabled=false;busy=false}
    form.addEventListener('submit',function(e){
      e.preventDefault();if(busy)return;
      var f=form.elements,bad=null;
      [f.name,f.email].forEach(function(x){var v=x.value.trim(),ok=v&&(x.type!=='email'||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v));x.setAttribute('aria-invalid',ok?'false':'true');if(!ok&&!bad)bad=x});
      if(bad){say(bad===f.name?'Please add your name.':'Please add a valid email so we can reply.',true);bad.focus();return}
      busy=true;btn.disabled=true;say('');btn.classList.add('is-busy');
      var payload={type:'partner',page:location.pathname,name:f.name.value.trim(),company:f.company.value.trim(),partner_type:f.partner_type.value,
        country:f.country.value.trim(),email:f.email.value.trim(),contact:f.email.value.trim(),message:f.message.value.trim(),website:f.website.value};
      var t0=Date.now();
      fetch('api/enquiry.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
        .then(function(r){return r.json().then(function(j){return{r:r,j:j}},function(){return{r:r,j:null}})})
        .then(function(x){
          var wait=Math.max(0,900-(Date.now()-t0));
          setTimeout(function(){
            if(x.j&&x.j.ok){
              btn.classList.remove('is-busy');btn.classList.add('is-done');
              if(window.lyTrack)window.lyTrack('generate_lead',{form:'partner'});
              setTimeout(function(){btn.classList.remove('is-done');btn.classList.add('is-thanks');lab.textContent='Sent. Talk soon!';form.reset();
                say('Thank you! Our partnerships team will reply within 24 hours.')},1400);
              setTimeout(reset,7000);
            }else{reset();say((x.j&&x.j.error)||'We couldn\u2019t send that just now. Please try again, or chat with us on WhatsApp.',true)}
          },wait);
        })
        .catch(function(){reset();say('We couldn\u2019t send that just now. Please try again, or chat with us on WhatsApp.',true)});
    });
  }
})();
