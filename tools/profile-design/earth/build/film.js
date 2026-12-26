const {chromium}=require('playwright');const [,,out,name,W,H,D,mx,port]=process.argv;const F=25,N=17*F,WK=4;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([...Array(WK).keys()].map(async w=>{const c=await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:+D,isMobile:W<500,hasTouch:W<500,serviceWorkers:'block'});const p=await c.newPage();p.on('pageerror',e=>console.log(name,'ERR',e.message));
await p.addInitScript(()=>{window.__clock=0});await p.goto(`http://127.0.0.1:${port}/my-profile?h=9.2&max=${mx}&lon=75`);await p.waitForFunction('document.body.dataset.ready',{timeout:90000});await p.waitForTimeout(800);
const a=Math.floor(N*w/WK),z=Math.floor(N*(w+1)/WK);
for(let i=0;i<z;i++){const t=i*1000/F,draw=i>=a;
 await p.evaluate(async({t,draw,i})=>{window.__clock=t;window.__nodraw=!draw;const q=document.querySelector('#cxi'),fire=v=>{q.value=v;q.dispatchEvent(new Event('input'))};
  if(i===62)fire('G');if(i===68)fire('Ge');if(i===74)fire('Ger');if(i===95){q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));for(let k=0;k<400&&window.__mode()!=='fly';k++)await new Promise(r=>setTimeout(r,25))}
  if(i===290)document.querySelector('#way').click();
  window.__tick();if(window.__end&&t>=window.__end[0]){const f=window.__end[1];window.__end=null;f();document.activeElement&&document.activeElement.blur();scrollTo(0,0)}
  document.getAnimations().forEach(x=>{if(x.__s===undefined){x.__s=t;x.pause()}const e=x.effect.getComputedTiming();const u=t-x.__s;if(e.endTime!==Infinity&&u>=e.endTime)x.finish();else x.currentTime=u});
 },{t,draw,i});
 if(draw)await p.screenshot({path:`${out}/${name}-${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:93})}
await c.close()}));await b.close()})()
