{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#{1,4}\s*(.+)$/gm,'<b>$1</b>').replace(/^\s*[-*] /gm,'• ');
const RM=matchMedia('(prefers-reduced-motion: reduce)');
let A=[],BY={},csrf='';
const S={tasks:[],threads:{},brief:'',events:[],cur:'aarav',busy:{},tab:'chat',filter:null,ready:true};

/* ---------- server ---------- */
async function api(a,body){
  let r,j;
  try{r=await fetch('api.php?a='+a,{method:body?'POST':'GET',credentials:'same-origin',headers:body?{'Content-Type':'application/json','X-CSRF':csrf}:{},body:body?JSON.stringify(body):undefined})}
  catch(e){throw new Error('No connection. Check your internet and try again.')}
  try{j=await r.json()}catch(e){throw new Error('The server sent an unexpected reply ('+r.status+').')}
  if(r.status===401&&a!=='login'){showLogin();throw new Error(j.error||'Please sign in.')}
  if(!r.ok)throw new Error(j.error||'Something went wrong.');
  return j;
}
function merge(j){if(j.tasks)S.tasks=j.tasks;if(j.events)S.events=j.events}

/* ---------- avatars ---------- */
const HAIR=['M-30 -14 C-32 -44 32 -44 30 -14 C24 -28 -22 -30 -30 -14Z',
'M-31 -10 C-36 -46 36 -46 31 -10 L33 26 C28 12 30 -8 24 -22 C10 -30 -10 -30 -24 -22 C-30 -8 -28 12 -33 26Z',
'M-30 -12 C-32 -42 32 -42 30 -12 C22 -26 -22 -26 -30 -12Z M-12 -44 a13 12 0 1 0 24 0 a13 12 0 1 0 -24 0',
'M-32 -8 C-40 -48 40 -48 32 -8 C30 -18 26 -26 18 -28 C8 -24 -8 -24 -18 -28 C-26 -26 -30 -18 -32 -8Z',
'M-30 -10 C-34 -44 34 -46 30 -12 C20 -30 0 -26 -14 -32 C-20 -24 -26 -20 -30 -10Z'];
let cid=0;
function face(a){const k='c'+(cid++);return `<defs><clipPath id="${k}"><circle r="48"/></clipPath><radialGradient id="${k}g" cx="35%" cy="30%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<circle r="48" fill="${a.c}"/><g clip-path="url(#${k})">
<path d="M-46 62 C-44 30 -26 22 0 22 C26 22 44 30 46 62Z" fill="${a.sh}"/><path d="M-12 22 L0 36 L12 22" fill="none" stroke="#ffffff66" stroke-width="2"/>
<path d="M-9 10 h18 v16 c-6 5 -12 5 -18 0Z" fill="${a.sk}"/><ellipse cx="0" cy="-8" rx="25" ry="28" fill="${a.sk}"/>
<path d="${HAIR[a.h]}" fill="#1c1410"/>
<circle cx="-9" cy="-6" r="2.7" fill="#1c1410"/><circle cx="9" cy="-6" r="2.7" fill="#1c1410"/>
<circle cx="-15" cy="4" r="4" fill="#ff6b8a" opacity=".25"/><circle cx="15" cy="4" r="4" fill="#ff6b8a" opacity=".25"/>
<path d="M-7 8 q7 6 14 0" stroke="#5a2a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
${a.gl?'<g fill="none" stroke="#1c1410" stroke-width="2"><circle cx="-9" cy="-6" r="7"/><circle cx="9" cy="-6" r="7"/><path d="M-2 -6h4"/></g>':''}
<circle r="48" fill="url(#${k}g)"/></g>`}
const av=(a,s)=>`<svg viewBox="-50 -50 100 100" width="${s}" height="${s}" aria-hidden="true">${face(a)}</svg>`;

/* ---------- levels ---------- */
const doneBy=id=>S.tasks.filter(t=>t.o===id&&t.s==='done').length;
const lvl=id=>{const d=doneBy(id);return{lv:1+Math.floor(d/3),xp:(d%3)/3,d}};

/* ---------- table ---------- */
function lotus(r){return [0,45,90,135,180,225,270,315].map(d=>`<path transform="rotate(${d})" d="M0 0 C${r*.18} ${-r*.3} ${r*.14} ${-r*.68} 0 ${-r} C${-r*.14} ${-r*.68} ${-r*.18} ${-r*.3} 0 0Z" fill="#e8366f" opacity=".9"/>`).join('')+[22,67,112,157,202,247,292,337].map(d=>`<path transform="rotate(${d})" d="M0 0 C${r*.12} ${-r*.22} ${r*.1} ${-r*.5} 0 ${-r*.7} C${-r*.1} ${-r*.5} ${-r*.12} ${-r*.22} 0 0Z" fill="#fff" opacity=".85"/>`).join('')}
function drawTable(){
  const cx=360,cy=335,R=272;
  let s=`<defs><radialGradient id="tg" cx="40%" cy="32%"><stop offset="0" stop-color="#ffd166"/><stop offset=".7" stop-color="#f2a516"/><stop offset="1" stop-color="#c97c00"/></radialGradient></defs>
  <ellipse cx="${cx}" cy="${cy+24}" rx="150" ry="140" fill="#00000038"/>
  <circle cx="${cx}" cy="${cy}" r="142" fill="url(#tg)"/>
  <circle cx="${cx}" cy="${cy}" r="126" fill="none" stroke="#fff8" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
  <circle cx="${cx}" cy="${cy}" r="108" fill="none" stroke="#ffffff40" stroke-width="1.5"/>
  <g transform="translate(${cx} ${cy})">${lotus(92)}<circle r="34" fill="#0b4f56"/><text y="7" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="23" fill="#fff">You</text></g>`;
  A.forEach((a,i)=>{
    const ang=(-90+i*36)*Math.PI/180,x=cx+R*Math.cos(ang),y=cy+R*Math.sin(ang);
    const ox=Math.cos(ang)*10,oy=Math.sin(ang)*10;
    s+=`<g class="seat" data-id="${a.id}" tabindex="0" role="button" aria-label="${esc(a.n)}, ${esc(a.r)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
    <circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="47" fill="#00000033"/>
    <g class="bob"><circle class="halo" r="41"/><circle class="busy" r="46"/>
    <g class="face" transform="scale(.72)">${face(a)}</g>
    <g class="badge" transform="translate(26 -26)"><circle r="12" fill="#fff"/><circle r="10" fill="#0b4f56"/><text class="lvt" y="4.5" text-anchor="middle" font-family="Figtree,sans-serif" font-weight="800" font-size="12" fill="#f2a516">1</text></g>
    <g class="bub" transform="translate(-30 -70)"><rect width="60" height="26" rx="13" fill="#fff"/><circle cx="18" cy="13" r="3.5" fill="#e8366f"/><circle cx="30" cy="13" r="3.5" fill="#e8366f"/><circle cx="42" cy="13" r="3.5" fill="#e8366f"/><path d="M26 25 l4 7 l4 -7z" fill="#fff"/></g></g>
    <text class="nm" y="56" text-anchor="middle">${esc(a.n)}</text><text class="rl" y="73" text-anchor="middle">${esc(a.r)}</text></g>`;
  });
  $('table').innerHTML=s;
}
function seats(){document.querySelectorAll('.seat').forEach(g=>{const id=g.dataset.id;g.classList.toggle('on',id===S.cur);g.classList.toggle('wk',!!S.busy[id]);g.querySelector('.lvt').textContent=lvl(id).lv})}

/* ---------- top ---------- */
function clock(){
  const h=new Date().getHours(),g=h<5?'Working late':h<12?'Good morning':h<17?'Good afternoon':'Good evening';
  const ist=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'}).format(new Date());
  $('greet').textContent=`${g} · ${ist} in India`;
}
function dayKey(ms){const d=new Date(ms);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate()}
function kpis(){
  const t=S.tasks,wk=Date.now()-7*864e5,n=s=>t.filter(x=>x.s===s).length;
  const days=new Set(t.filter(x=>x.done).map(x=>dayKey(x.done)));let st=0,d=new Date();
  if(!days.has(dayKey(+d)))d.setDate(d.getDate()-1);
  while(days.has(dayKey(+d))){st++;d.setDate(d.getDate()-1)}
  const k=[[n('todo'),'To do'],[n('work'),'Working'],[t.filter(x=>x.done&&x.done>wk).length,'Done this week'],[st+(st===1?' day':' days'),'Streak',st>1]];
  $('kpis').innerHTML=k.map(([v,l,h])=>`<div class="kpi${h?' hot':''}"><b>${esc(v)}</b><span>${l}</span></div>`).join('');
}

/* ---------- desk ---------- */
function renderWho(){
  const a=BY[S.cur],L=lvl(a.id);
  $('who').innerHTML=av(a,68)+`<div><h2>${esc(a.n)}</h2><div class="r">${esc(a.r)}</div>
  <div class="lv"><b>Level ${L.lv}</b><span class="xp"><i style="width:${Math.round(L.xp*100)}%"></i></span><span>${L.d} task${L.d===1?'':'s'} done</span></div></div>`;
  $('ci').placeholder=`Ask or brief ${a.n}…`;
  const mine=S.tasks.filter(t=>t.o===a.id&&t.s!=='done').length;$('tWorkN').textContent=mine||'';
}
const tm=ms=>new Date(ms).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
let typingTimer;
function renderLog(){
  const a=BY[S.cur],msgs=S.threads[a.id]||[],L=$('log');
  let h=msgs.map((m,i)=>`<div class="m ${m.r}${m.e?' e':''}"><div class="bb">${m.r==='a'?fmt(m.t):esc(m.t)}</div>
  ${Array.isArray(m.src)&&m.src.length?`<div class="src">${m.src.filter(x=>/^https?:\/\//.test(x.url)).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a>`).join('')}</div>`:''}
  ${m.r==='a'&&!m.e?`<div class="ma"><button type="button" data-cp="${i}">Copy</button><button type="button" data-sv="${i}">Save to board</button><time>${m.ts?tm(m.ts):''}</time></div>`:''}</div>`).join('');
  if(!msgs.length&&!S.busy[a.id])h=`<div class="hello"><h3>${esc(a.n)} here.</h3>${esc(a.bio)}<div class="tags">${a.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div><div class="sug">${a.q.map((q,i)=>`<button type="button" data-q="${i}">${esc(q)}</button>`).join('')}</div></div>`;
  if(S.busy[a.id])h+=`<div class="m a typing"><div class="bb"><span class="dots"><i></i><i></i><i></i></span><span id="tyl">${esc(a.n)} is thinking</span></div></div>`;
  L.innerHTML=h;L.scrollTop=L.scrollHeight;
  clearInterval(typingTimer);
  if(S.busy[a.id]){const w=['is thinking','is checking the brief','is writing','is polishing'];let k=0;typingTimer=setInterval(()=>{const el=$('tyl');if(el)el.textContent=`${a.n} ${w[++k%w.length]}`},2600)}
  $('cs').disabled=!!S.busy[a.id];
}
function renderMine(){
  const a=BY[S.cur],list=S.tasks.filter(t=>t.o===a.id);
  $('mine').innerHTML=list.length?list.map(card).join(''):`<div class="cempty">Nothing assigned to ${esc(a.n)} yet. Ask in chat, or add a task below.</div>`;
}
function setTab(t){S.tab=t;$('tChat').setAttribute('aria-selected',t==='chat');$('tWork').setAttribute('aria-selected',t==='work');$('log').hidden=t!=='chat';$('cmp').hidden=t!=='chat';$('mine').hidden=t!=='work';if(t==='work')renderMine()}
function pick(id,quiet){if(!BY[id])return;S.cur=id;seats();renderWho();renderLog();if(S.tab==='work')renderMine();if(!quiet&&innerWidth<1080)$('desk').scrollIntoView({behavior:RM.matches?'auto':'smooth'})}

async function send(text){
  const id=S.cur,a=BY[id];text=text.trim();
  if(!text||S.busy[id])return;
  (S.threads[id]=S.threads[id]||[]).push({r:'u',t:text,ts:Date.now()});
  S.busy[id]=true;seats();if(S.cur===id)renderLog();
  try{const j=await api('chat',{agent:id,text,web:$('wsx').checked});S.threads[id].push(j.msg);merge(j)}
  catch(e){S.threads[id].push({r:'a',t:e.message,e:1,ts:Date.now()})}
  S.busy[id]=false;refresh();
}

/* ---------- board ---------- */
const NEXT={todo:'work',work:'done',done:'todo'},NL={todo:'Start',work:'Mark done',done:'Reopen'};
function card(t){
  const a=BY[t.o]||A[0],run=S.busy['t'+t.id];
  return `<article class="tk${run?' run':''}" data-id="${esc(t.id)}" draggable="${run?'false':'true'}">
  <div class="t">${av(a,38)}<div><div class="ti" title="Double-click to rename">${t.prio?'<span class="pri">Priority</span>':''}${esc(t.title)}</div><div class="ow">${esc(a.n)} · ${esc(a.r)}</div></div></div>
  ${t.why?`<p class="why">${esc(t.why)}</p>`:''}
  ${t.out?`<details><summary>${esc(a.n)}'s work</summary><div class="out">${fmt(t.out)}</div><div class="bt"><button type="button" data-a="copy">Copy</button></div></details>`:''}
  <div class="bt">${run?`<span class="ow">${esc(a.n)} is on it…</span>`:`${t.s!=='done'?`<button type="button" class="p" data-a="run">${t.out?'Run again':'Run'}</button>`:''}<button type="button" data-a="mv">${NL[t.s]}</button><span class="sec"><button type="button" class="tl" data-a="chat">Discuss</button><button type="button" class="tl" data-a="pri">${t.prio?'Unmark':'Priority'}</button><button type="button" class="tl" data-a="del">Delete</button></span>`}</div></article>`;
}
function renderBoard(){
  const all=S.tasks.filter(t=>!S.filter||t.o===S.filter).slice().sort((a,b)=>(b.prio-a.prio)||(b.ts-a.ts));
  ['todo','work','done'].forEach(c=>{
    const col=document.querySelector(`.col[data-s=${c}]`),list=all.filter(t=>t.s===c);
    col.querySelector('h3 span').textContent=list.length;
    col.querySelector('.list').innerHTML=list.length?list.map(card).join(''):`<div class="cempty">${c==='todo'?'Add a task above, or hold a morning huddle.':c==='work'?'Drag a task here, or press Run.':'Finished work lands here.'}</div>`;
  });
  const n=c=>S.tasks.filter(t=>t.s===c).length;
  $('sum').textContent=S.tasks.length?`${n('todo')} to do, ${n('work')} in progress, ${n('done')} done.`:'Nothing on the board yet.';
  $('fil').innerHTML=`<button type="button" class="all" data-f="" aria-pressed="${!S.filter}">Everyone</button>`+A.map(a=>`<button type="button" data-f="${a.id}" aria-pressed="${S.filter===a.id}">${av(a,30)}${esc(a.n)}</button>`).join('');
}
function renderFeed(){
  const ago=ms=>{const s=(Date.now()-ms)/1e3;return s<60?'just now':s<3600?Math.floor(s/60)+' min ago':s<86400?Math.floor(s/3600)+' h ago':new Date(ms).toLocaleDateString([],{day:'numeric',month:'short'})};
  const ev=S.events.slice().reverse();
  $('feed').innerHTML=ev.length?ev.map(e=>`<li>${BY[e.agent]?av(BY[e.agent],30):`<span class="yo">${e.agent==='you'?'You':'HQ'}</span>`}<div>${esc(e.text)}<time>${ago(e.ts)}</time></div></li>`).join(''):'<li>Nothing yet. Say hello to a teammate.</li>';
}
function refresh(){seats();kpis();renderWho();renderLog();renderBoard();renderFeed();if(S.tab==='work')renderMine()}
const findT=id=>S.tasks.find(t=>t.id===id);
async function setTask(t,patch){
  const before=t.s;Object.assign(t,patch);renderBoard();kpis();
  try{merge(await api('task_set',{id:t.id,...patch}));if(patch.s==='done'&&before!=='done')burst();refresh()}catch(e){toast(e.message)}
}
async function runTask(t){
  const k='t'+t.id,a=BY[t.o];S.busy[k]=S.busy[t.o]=true;t.s='work';refresh();
  try{merge(await api('run',{id:t.id}));toast(`${a.n} finished: ${t.title}`);burst()}catch(e){toast(e.message)}
  S.busy[k]=S.busy[t.o]=false;refresh();
}
function editTitle(el,t){
  if(el.isContentEditable)return;const old=t.title;el.textContent=old;el.contentEditable='true';el.focus();
  const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);
  const done=ok=>{el.contentEditable='false';el.removeEventListener('keydown',kd);el.removeEventListener('blur',bl);const v=el.textContent.trim();if(ok&&v&&v!==old)setTask(t,{title:v});else renderBoard()};
  const kd=e=>{if(e.key==='Enter'){e.preventDefault();done(true)}if(e.key==='Escape'){e.preventDefault();done(false)}};const bl=()=>done(true);
  el.addEventListener('keydown',kd);el.addEventListener('blur',bl);
}
async function onCard(e){
  const b=e.target.closest('button[data-a]');if(!b)return;const el=b.closest('.tk'),t=findT(el.dataset.id);if(!t)return;
  const x=b.dataset.a;
  if(x==='run')runTask(t);
  if(x==='mv')setTask(t,{s:NEXT[t.s]});
  if(x==='pri')setTask(t,{prio:t.prio?0:1});
  if(x==='copy')copy(t.out);
  if(x==='chat'){pick(t.o);setTab('chat');$('ci').value=`About the task “${t.title}”: `;grow();$('ci').focus()}
  if(x==='del'){const keep={...t};S.tasks=S.tasks.filter(y=>y.id!==t.id);refresh();try{merge(await api('task_del',{id:t.id}))}catch(err){toast(err.message)}toast('Task deleted',async()=>{try{merge(await api('task_restore',{task:keep}));refresh()}catch(err){toast(err.message)}})}
}

/* ---------- huddle ---------- */
let hud=[];
async function huddle(){
  $('dHud').showModal();$('hAdd').disabled=true;
  $('hb').innerHTML=`<div class="load"><div class="row">${A.map(a=>av(a,40)).join('')}</div><p>The team is talking it through. This takes about half a minute.</p></div>`;
  [...$('hb').querySelectorAll('.row svg')].forEach((s,i)=>s.style.animationDelay=(i*.1)+'s');
  try{
    hud=(await api('huddle',{})).tasks;
    $('hb').innerHTML=hud.map((x,i)=>`<label class="hd"><input type="checkbox" id="h${i}" checked>${av(BY[x.owner],42)}<div><b>${esc(BY[x.owner].n)}</b>${x.priority?' <span class="pri">Priority</span>':''}<br>${esc(x.title)}<div class="why">${esc(x.why)}</div></div></label>`).join('');
    $('hAdd').disabled=false;
  }catch(e){$('hb').innerHTML=`<p>${esc(e.message)}</p>`}
}
async function addHuddle(){
  $('hAdd').disabled=true;let n=0;
  for(let i=0;i<hud.length;i++){if(!$('h'+i)?.checked)continue;const x=hud[i];try{merge(await api('task_add',{title:x.title,o:x.owner,why:x.why,by:'huddle',prio:x.priority?1:0}));n++}catch(e){toast(e.message);break}}
  $('dHud').close();refresh();if(n){toast(`Added ${n} task${n===1?'':'s'} to the board`);burst()}
  $('board').scrollIntoView({behavior:RM.matches?'auto':'smooth'});
}

/* ---------- command palette ---------- */
let cmdSel=0,cmdItems=[];
function cmdList(q){
  q=q.trim().toLowerCase();
  const items=[...A.map((a,i)=>({k:'a',a,label:`Talk to ${a.n}`,sub:a.r,key:String((i+1)%10),run:()=>{pick(a.id);setTab('chat');$('ci').focus()}})),
  {label:'New task',sub:'Board',ic:'+',run:()=>{$('nt').focus();$('board').scrollIntoView()}},
  {label:'Morning huddle',sub:'Team',ic:'H',run:huddle},
  {label:'Company brief',sub:'Edit',ic:'B',run:openBrief},
  {label:($('wsx').checked?'Turn off':'Turn on')+' web search',sub:'Chat',ic:'W',run:()=>{$('wsx').checked=!$('wsx').checked;toast('Web search '+($('wsx').checked?'on':'off'))}},
  {label:'Sign out',sub:'Account',ic:'×',run:logout}];
  cmdItems=items.filter(x=>!q||(x.label+' '+x.sub).toLowerCase().includes(q));cmdSel=0;drawCmd();
}
function drawCmd(){$('cl').innerHTML=cmdItems.map((x,i)=>`<li role="option" data-i="${i}" aria-selected="${i===cmdSel}">${x.a?av(x.a,30):`<span class="ic">${esc(x.ic)}</span>`}${esc(x.label)}<small>${esc(x.sub)}${x.key?' · '+x.key:''}</small></li>`).join('')||'<li>No match</li>'}
function openCmd(){$('dCmd').showModal();$('cq').value='';cmdList('');$('cq').focus()}
function runCmd(i){const x=cmdItems[i];if(!x)return;$('dCmd').close();x.run()}

/* ---------- small helpers ---------- */
let tTimer,undoFn=null;
function toast(msg,undo){$('tt').textContent=msg;undoFn=undo||null;$('tu').hidden=!undo;$('toast').classList.add('on');clearTimeout(tTimer);tTimer=setTimeout(()=>$('toast').classList.remove('on'),undo?6000:3800)}
async function copy(text){try{await navigator.clipboard.writeText(text);toast('Copied')}catch(e){toast('Copy did not work in this browser')}}
function grow(){const c=$('ci');c.style.height='auto';c.style.height=Math.min(c.scrollHeight+2,180)+'px'}
function burst(){
  if(RM.matches)return;const c=$('fx'),x=c.getContext('2d'),W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;
  const cols=['#f2a516','#e8366f','#ffd166','#2bb3a3','#ffffff'];
  const P=Array.from({length:90},()=>({x:W/2,y:H*.45,vx:(Math.random()-.5)*W*.018,vy:-Math.random()*H*.02-H*.006,r:(4+Math.random()*6)*devicePixelRatio,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[Math.random()*cols.length|0]}));
  let f=0;(function step(){x.clearRect(0,0,W,H);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=H*.0007;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.beginPath();x.ellipse(0,0,p.r,p.r*.45,0,0,7);x.fill();x.restore()});if(++f<90)requestAnimationFrame(step);else x.clearRect(0,0,W,H)})();
}
function openBrief(){$('bt').value=S.brief;$('dBrief').showModal()}
async function logout(){try{await api('logout',{})}catch(e){}S.tasks=[];S.threads={};showLogin()}

/* ---------- login ---------- */
function drawOrbit(){
  const R=240;$('lgOrbit').innerHTML=`<g opacity=".25">${lotus(150)}</g><circle r="${R}" fill="none" stroke="#ffffff26" stroke-width="1.5" stroke-dasharray="3 9"/><g class="ring">${A.map((a,i)=>{const g=(i*36-90)*Math.PI/180;return `<g transform="translate(${(R*Math.cos(g)).toFixed(1)} ${(R*Math.sin(g)).toFixed(1)})"><g transform="scale(.5)">${face(a)}</g></g>`}).join('')}</g>`;
}
function showLogin(){$('app').hidden=true;$('login').hidden=false;drawOrbit();setTimeout(()=>$('lgPw').focus(),50)}
async function enter(){
  const j=await api('state');S.tasks=j.tasks;S.threads=j.threads;S.brief=j.brief;S.events=j.events;S.ready=j.ready;
  $('login').hidden=true;$('app').hidden=false;$('noKey').hidden=j.ready;$('aiName').textContent=j.ai||'AI';
  drawTable();$('no').innerHTML=A.map(a=>`<option value="${a.id}">${esc(a.n)} · ${esc(a.r)}</option>`).join('');
  try{const c=localStorage.getItem('lyteam-cur');if(BY[c])S.cur=c}catch(e){}
  pick(S.cur,1);refresh();clock();
}

/* ---------- events ---------- */
$('lgForm').addEventListener('submit',async e=>{
  e.preventDefault();$('lgErr').textContent='';$('lgBtn').disabled=true;
  try{const j=await api('login',{password:$('lgPw').value});csrf=j.csrf;$('lgPw').value='';await enter()}catch(err){$('lgErr').textContent=err.message}
  $('lgBtn').disabled=false;
});
$('lgEye').addEventListener('click',()=>{const p=$('lgPw'),s=p.type==='password';p.type=s?'text':'password';$('lgEye').textContent=s?'Hide':'Show'});
$('table').addEventListener('click',e=>{const g=e.target.closest('.seat');if(g)pick(g.dataset.id)});
$('table').addEventListener('keydown',e=>{const g=e.target.closest('.seat');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pick(g.dataset.id)}});
$('log').addEventListener('click',async e=>{
  const q=e.target.closest('[data-q]');if(q)return send(BY[S.cur].q[+q.dataset.q]);
  const cp=e.target.closest('[data-cp]');if(cp)return copy(S.threads[S.cur][+cp.dataset.cp].t);
  const sv=e.target.closest('[data-sv]');if(sv){const m=S.threads[S.cur][+sv.dataset.sv],first=m.t.replace(/\*\*/g,'').split(/\n|(?<=[.!?])\s/)[0].slice(0,90);
    const id=[...crypto.getRandomValues(new Uint8Array(6))].map(b=>b.toString(16).padStart(2,'0')).join('');
    try{merge(await api('task_restore',{task:{id,title:first||'Saved answer',o:S.cur,why:'Saved from chat',s:'done',out:m.t,prio:0,by:'you',ts:Date.now(),done:Date.now()}}));refresh();toast('Saved to the board under Done')}catch(err){toast(err.message)}}
});
$('cf').addEventListener('submit',e=>{e.preventDefault();const v=$('ci').value;if(!v.trim())return;$('ci').value='';grow();send(v)});
$('ci').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('cf').requestSubmit()}});
$('ci').addEventListener('input',grow);
$('clr').addEventListener('click',async()=>{const id=S.cur;if(!(S.threads[id]||[]).length)return;try{await api('clear',{agent:id});S.threads[id]=[];renderLog();toast(`Cleared chat with ${BY[id].n}`)}catch(e){toast(e.message)}});
$('tChat').addEventListener('click',()=>setTab('chat'));$('tWork').addEventListener('click',()=>setTab('work'));
$('addf').addEventListener('submit',async e=>{e.preventDefault();const v=$('nt').value.trim();if(!v)return;$('nt').value='';try{merge(await api('task_add',{title:v,o:$('no').value,why:''}));refresh()}catch(err){toast(err.message)}});
$('fil').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){S.filter=b.dataset.f||null;renderBoard()}});
document.querySelector('.cols').addEventListener('click',onCard);$('mine').addEventListener('click',onCard);
document.querySelector('.cols').addEventListener('dblclick',e=>{const ti=e.target.closest('.ti');if(ti){const t=findT(ti.closest('.tk').dataset.id);if(t)editTitle(ti,t)}});
let dragId=null;
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('.tk');if(!k)return;dragId=k.dataset.id;k.classList.add('drag');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragId)});
document.addEventListener('dragend',e=>{e.target.closest?.('.tk')?.classList.remove('drag');document.querySelectorAll('.col.over').forEach(c=>c.classList.remove('over'))});
document.querySelectorAll('.col').forEach(c=>{
  c.addEventListener('dragover',e=>{if(dragId){e.preventDefault();c.classList.add('over')}});
  c.addEventListener('dragleave',e=>{if(!c.contains(e.relatedTarget))c.classList.remove('over')});
  c.addEventListener('drop',e=>{e.preventDefault();c.classList.remove('over');const t=findT(dragId);dragId=null;if(t&&t.s!==c.dataset.s)setTask(t,{s:c.dataset.s})});
});
$('tu').addEventListener('click',()=>{if(undoFn)undoFn();undoFn=null;$('toast').classList.remove('on')});
$('bBrief').addEventListener('click',openBrief);
$('bCancel').addEventListener('click',()=>$('dBrief').close());
$('bSave').addEventListener('click',async()=>{try{await api('brief',{text:$('bt').value});S.brief=$('bt').value;$('dBrief').close();toast('Brief saved. The team uses it from now on.')}catch(e){toast(e.message)}});
$('bHud').addEventListener('click',huddle);$('hClose').addEventListener('click',()=>$('dHud').close());$('hAdd').addEventListener('click',addHuddle);
$('bCmd').addEventListener('click',openCmd);$('bOut').addEventListener('click',logout);
$('cq').addEventListener('input',e=>cmdList(e.target.value));
$('cq').addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cmdSel=(cmdSel+(e.key==='ArrowDown'?1:-1)+cmdItems.length)%Math.max(cmdItems.length,1);drawCmd()}if(e.key==='Enter'){e.preventDefault();runCmd(cmdSel)}});
$('cl').addEventListener('click',e=>{const li=e.target.closest('[data-i]');if(li)runCmd(+li.dataset.i)});
document.addEventListener('keydown',e=>{
  if($('app').hidden)return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('dCmd').open?$('dCmd').close():openCmd();return}
  const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable||document.querySelector('dialog[open]');
  if(!typing&&/^[0-9]$/.test(e.key)&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const i=(+e.key+9)%10;if(A[i]){pick(A[i].id);}}
  if(!typing&&e.key==='/'){e.preventDefault();setTab('chat');$('ci').focus()}
});
addEventListener('beforeunload',()=>{try{localStorage.setItem('lyteam-cur',S.cur)}catch(e){}});
setInterval(()=>{if(!$('app').hidden){clock();renderFeed()}},30000);

/* ---------- boot ---------- */
(async()=>{
  try{
    A=await (await fetch('agents.json',{cache:'no-cache'})).json();BY=Object.fromEntries(A.map(a=>[a.id,a]));
    const me=await api('me');csrf=me.csrf;$('lgSetup').hidden=!me.setup;
    if(me.auth)await enter();else showLogin();
  }catch(e){document.body.insertAdjacentHTML('afterbegin',`<p class="warn band">${esc(e.message)}</p>`);showLogin()}
})();
}
