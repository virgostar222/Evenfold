/* Evenfold feature pack: number wheels, set difficulty, exercise illustrations, journal, badges,
   templates, interval timer, run plans, barcode scan, meal planner, fasting, weekly report.
   Loaded before app.js; everything here runs only when called. No personal data. */
'use strict';

/* ---------- hooks: run extra code after the app's own render functions ---------- */
const AFTER={};
function installFeatures(){
 // the camera is only on while the scanner is open
 {const cs=window.closeSheet;if(cs)window.closeSheet=function(...a){stopScan();return cs.apply(this,a)};const sh=window.sheet;if(sh)window.sheet=function(...a){if(scan)stopScan();return sh.apply(this,a)};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopScan()});
  // move focus into a sheet when it opens and back when it closes; Escape closes
  {const sh2=window.sheet,cs2=window.closeSheet;let back=null;
   window.sheet=function(...a){if(!$('sheet').classList.contains('on'))back=document.activeElement;const r=sh2.apply(this,a);$('sheet').inert=false;setTimeout(()=>{const t=$('sheetTitle');t&&t.focus({preventScroll:true})},60);return r};
   window.closeSheet=function(...a){const r=cs2.apply(this,a);$('sheet').inert=true;if(back&&back.isConnected&&back.focus)try{back.focus({preventScroll:true})}catch(e){}back=null;return r};
   document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('rcp'))recapClose();else if($('sheet').classList.contains('on'))closeSheet()}})}window.addEventListener('pagehide',()=>stopScan())}
 if(typeof foodSheet==='function'&&!foodSheet._h){const fs0=foodSheet;window.foodSheet=function(m){fs0(m);const t=document.querySelector('#fTabs');t&&t.insertAdjacentHTML('beforeend','<button data-a="ftab" data-t="hands">Hands</button>')};window.foodSheet._h=1}
 if(typeof foodResults==='function'&&!foodResults._h){const fr0=foodResults;window.foodResults=function(){if(fTab!=='hands')return fr0();document.querySelectorAll('#fTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==='hands'));const H=handPer();
  $('fRes').innerHTML=`<p class="mute small" style="margin:4px 0 10px">No scale? Tap a hand portion to add it to ${esc(fMeal)}. ${I('hands')}</p><div class="hgrid">${['palm','cup','thumb','fist'].map(k=>`<button class="hbtn" data-a="handf" data-k="${k}"><em class="hword">${HAND_WORD[k]}</em><b>+1</b><span>${esc(H[k].what)}</span></button>`).join('')}</div>
  <ul class="list" style="margin-top:10px">${['palm','cup','thumb','fist'].map(k=>`<li><span class="nm"><b>${esc(H[k].n)}</b><div class="sub">About ${H[k].k} kcal · P ${H[k].p} · C ${H[k].c} · F ${H[k].f}</div></span></li>`).join('')}</ul>`};window.foodResults._h=1}
 if(typeof pickFood==='function'&&!pickFood._m){const op=pickFood;window.pickFood=function(f){op(f);const M=foodMeasures(f);const row=document.querySelector('#fPick [data-a=mult]');
  if(M&&row)row.parentElement.insertAdjacentHTML('beforebegin',`<div class="mute small" style="margin-top:10px">No scale? Pick a size</div><div class="sbnames">${M.map(([l,g])=>`<button class="chip sm" data-a="fmeas" data-g="${g}">${esc(l)}</button>`).join('')}</div>`)};window.pickFood._m=1}
 if(typeof obFinish==='function'&&!obFinish._t){const of=obFinish;window.obFinish=function(...a){const r=of.apply(this,a);if(!localStorage.getItem(TOURK))setTimeout(startTour,700);return r};window.obFinish._t=1}
 ['renderToday','renderTrain','renderCardio','renderFood','renderProgress','renderMore'].forEach(n=>{
  const o=window[n];if(!o||o.__w)return;const f=function(...a){const r=o.apply(this,a);try{AFTER[n]&&AFTER[n](...a)}catch(e){console.error(e);window.logErr&&logErr(e)}return r};f.__w=1;window[n]=f});
 const nt=window.nextTarget;if(nt&&!nt.__w){const f=function(name,range,beforeId){return adjustByEffort(nt(name,range,beforeId),name,range,beforeId)};f.__w=1;window.nextTarget=f}
 S.posts=S.posts||{};S.fasts=S.fasts||{};
 const cs=window.closeSheet;if(cs&&!cs.__w){const f=function(){if(cwS&&!cwS.saved){ST().accent=cwS.orig;cwS=null;applyTheme()}return cs.apply(this,arguments)};f.__w=1;window.closeSheet=f}
 applyPrefs();setTimeout(checkBadges,1500)}
function card(title,body,extra=''){return `<div class="card"${extra}><div class="hd"><h3>${title}</h3></div>${body}</div>`}
function insertAfter(sel,html){const el=document.querySelector(sel);if(el)el.insertAdjacentHTML('afterend',html)}
function insertBefore(sel,html){const el=document.querySelector(sel);if(el)el.insertAdjacentHTML('beforebegin',html)}
function say(t){try{if(ST().voice===false||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}

/* ---------- number wheels for weight and reps ---------- */
let wh=null;
function wheelVals(kind){if(kind==='r')return Array.from({length:61},(_,i)=>i);
 const kg=U()==='kg',st=ST().wstep||(kg?1.25:2.5),max=kg?320:700;return Array.from({length:Math.round(max/st)+1},(_,i)=>+(i*st).toFixed(2))}
function wheelCol(id,vals,v,label){const i=Math.max(0,vals.findIndex(x=>x>=v));
 return `<div class="wcol"><div class="wlab">${label}</div><div class="wheel" id="${id}" data-i="${i}">${vals.map(x=>`<div class="wi">${x}</div>`).join('')}</div></div>`}
function openWheel(i,j){const e=cur.ex[i],s=e.sets[j],row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);const ins=row?row.querySelectorAll('input'):[];
 const w=num(s.w)||num(ins[0]&&ins[0].placeholder),r=num(s.r)||num(ins[1]&&ins[1].placeholder);
 wh={i,j,W:wheelVals('w'),R:wheelVals('r')};
 const n=s.wu?'Warm-up':'Set '+(j+1-e.sets.slice(0,j).filter(x=>x.wu).length);
 sheet(e.n+' · '+n,`<div class="wheels">${wheelCol('whW',wh.W,w,U())}${wheelCol('whR',wh.R,r,'reps')}<div class="wband"></div></div>
 <div class="grid2" style="margin-top:14px"><button class="btn" data-a="whsave">Save</button><button class="btn pri" data-a="whdone">${ic('check')} Save and tick</button></div>
 <p class="mute tiny" style="text-align:center;margin-top:10px">Scroll to pick. Prefer typing? Change it in Settings under Number entry.</p>`,()=>{
  ['whW','whR'].forEach(id=>{const el=$(id);const it=el.querySelector('.wi');const hgt=it?it.offsetHeight:44;el.scrollTop=(+el.dataset.i)*hgt;
   let t;el.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const k=Math.round(el.scrollTop/hgt);el.dataset.i=k;el.querySelectorAll('.wi').forEach((x,q)=>x.classList.toggle('on',q===k));buzz(5)},60)});
   el.querySelectorAll('.wi')[+el.dataset.i]?.classList.add('on');
   el.addEventListener('click',ev=>{const w=ev.target.closest('.wi');if(!w)return;const k=[...el.children].indexOf(w);el.scrollTo({top:k*hgt,behavior:'smooth'})})})})}
function wheelSave(tick){if(!wh)return;const {i,j}=wh,s=cur.ex[i].sets[j];
 const hw=$('whW').querySelector('.wi').offsetHeight;const wi=Math.round($('whW').scrollTop/hw),ri=Math.round($('whR').scrollTop/hw);
 s.w=String(wh.W[clamp(wi,0,wh.W.length-1)]);s.r=String(wh.R[clamp(ri,0,wh.R.length-1)]);persist();closeSheet();
 const row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);if(row){const ins=row.querySelectorAll('input');ins[0].value=s.w;ins[1].value=s.r}
 if(tick&&!s.d){const b=row&&row.querySelector('.ck');if(b)b.click()}}
document.addEventListener('click',ev=>{const t=ev.target;if(t.tagName!=='INPUT'||!t.readOnly||!t.dataset.k)return;const ex=t.closest('#v-train .ex'),set=t.closest('.set');if(!ex||!set)return;openWheel(+ex.dataset.i,+set.dataset.j)});

/* ---------- how hard was that set (reps in reserve) ---------- */
const RIR_OPTS=[[0,'Max effort'],[1,'1 left'],[2,'2 left'],[3,'3+ left']];
function askEffort(i,j){if(ST().askRir===false)return;const row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);if(!row||row.nextElementSibling?.classList.contains('rirq'))return;
 const s=cur.ex[i].sets[j];if(s.wu)return;
 row.insertAdjacentHTML('afterend',`<div class="rirq"><span class="tiny mute">How hard?</span>${RIR_OPTS.map(([v,l])=>`<button class="chip ${s.rir===v?'on':''}" data-a="rir" data-i="${i}" data-j="${j}" data-v="${v}">${l}</button>`).join('')}</div>`)}
function adjustByEffort(t,name,range,beforeId){if(!t)return t;try{const H=histFor(name,beforeId);if(!H.length)return t;
 const ids=Object.keys(S.sessions).filter(k=>!beforeId||k<beforeId).sort().reverse();let last=null;for(const k of ids){const e=S.sessions[k].ex.find(x=>x.n===name);if(e&&e.sets.some(x=>!x.wu&&num(x.r))){last=e;break}}
 if(!last)return t;const rs=last.sets.filter(x=>!x.wu&&x.rir!=null);if(!rs.length)return t;const avg=rs.reduce((a,x)=>a+x.rir,0)/rs.length;const rg=parseRange(range);
 if(t.why&&t.why.startsWith('You hit')&&avg>=3){const lower=LOWER.includes(muscleOf(name));const inc=U()==='kg'?(lower?5:2.5):(lower?10:5);return{...t,w:t.w+inc,why:t.why+' It felt easy (3+ reps left), so the jump is bigger.'}}
 if(t.why&&t.why.startsWith('Same weight, aim')&&avg<=0.25&&rg){return{...t,r:Math.max(rg[0],t.r-1),why:'Last time was max effort. Same weight and reps; own them before adding.'}}
 return t}catch(e){return t}}

/* ---------- exercise muscle maps (original vector figures) ---------- */
function regions(){
 const R=[];const add=(m,d)=>R.push([m,d]);
 for(const ox of [0,110]){const back=ox>0,c=50+ox;
  // head + neck (neutral)
  add('_',`<ellipse cx="${c}" cy="15" rx="8.5" ry="10.5"/>`);
  add(back?'Traps':'_',`<path d="M${c-6} 24 L${c+6} 24 L${c+7} 31 L${c-7} 31Z"/>`);
  for(const s of [-1,1]){const X=v=>c+s*v;
   // shoulders
   add('Shoulders',`<path d="M${X(10)} 31 C${X(19)} 30 ${X(24)} 35 ${X(25)} 44 C${X(22)} 47 ${X(18)} 47 ${X(15)} 45 C${X(13)} 40 ${X(11)} 36 ${X(10)} 31Z"/>`);
   if(!back){
    add('Chest',`<path d="M${X(1.2)} 34 L${X(10)} 32 C${X(15)} 36 ${X(17)} 41 ${X(17)} 46 C${X(13)} 52 ${X(6)} 53 ${X(1.2)} 51Z"/>`);
    add('Biceps',`<path d="M${X(17)} 47 C${X(20)} 47 ${X(24)} 48 ${X(25)} 52 C${X(26)} 59 ${X(25)} 65 ${X(23)} 69 C${X(20)} 69 ${X(18)} 66 ${X(17)} 61Z"/>`);
    add('Abs',`<path d="M${X(1.2)} 54 L${X(8)} 54 C${X(9)} 64 ${X(9)} 76 ${X(8)} 88 L${X(1.2)} 90Z"/>`);
    add('Abs',`<path d="M${X(9.5)} 55 C${X(13)} 58 ${X(15)} 66 ${X(15)} 76 C${X(14)} 82 ${X(12)} 86 ${X(9.5)} 88 C${X(10.5)} 76 ${X(10.5)} 64 ${X(9.5)} 55Z"/>`);
    add('Quads',`<path d="M${X(3)} 98 C${X(8)} 94 ${X(15)} 94 ${X(17)} 98 C${X(19.5)} 112 ${X(17.5)} 128 ${X(13)} 140 C${X(9)} 141 ${X(6)} 139 ${X(5)} 134 C${X(3)} 122 ${X(2.5)} 110 ${X(3)} 98Z"/>`);
    add('Adductors',`<path d="M${X(1.3)} 98 L${X(3)} 99 C${X(3)} 110 ${X(3.5)} 118 ${X(4.5)} 126 C${X(2.5)} 120 ${X(1.3)} 110 ${X(1.3)} 98Z"/>`);
    add('Calves',`<path d="M${X(6)} 146 C${X(10)} 145 ${X(14)} 147 ${X(14)} 155 C${X(14)} 166 ${X(12)} 178 ${X(10)} 186 L${X(7)} 186 C${X(5)} 174 ${X(4.5)} 160 ${X(6)} 146Z"/>`);
   }else{
    add('Back',`<path d="M${X(1.2)} 33 L${X(9)} 32 C${X(13)} 38 ${X(16)} 45 ${X(16)} 52 C${X(14)} 62 ${X(10)} 70 ${X(1.2)} 74Z"/>`);
    add('Triceps',`<path d="M${X(17)} 47 C${X(20)} 47 ${X(24)} 48 ${X(25)} 52 C${X(26)} 59 ${X(25)} 65 ${X(23)} 69 C${X(20)} 69 ${X(18)} 66 ${X(17)} 61Z"/>`);
    add('Lower back',`<path d="M${X(1.2)} 76 C${X(6)} 74 ${X(10)} 72 ${X(13)} 72 C${X(14)} 79 ${X(13)} 85 ${X(12)} 89 L${X(1.2)} 90Z"/>`);
    add('Glutes',`<path d="M${X(1.2)} 92 C${X(6)} 90 ${X(13)} 90 ${X(16)} 95 C${X(18)} 103 ${X(15)} 110 ${X(9)} 112 C${X(5)} 112 ${X(2)} 110 ${X(1.2)} 107Z"/>`);
    add('Hamstrings',`<path d="M${X(3)} 114 C${X(8)} 113 ${X(14)} 113 ${X(16.5)} 115 C${X(17)} 125 ${X(15)} 134 ${X(13)} 140 C${X(9)} 141 ${X(6)} 139 ${X(5)} 135 C${X(3)} 128 ${X(2.5)} 120 ${X(3)} 114Z"/>`);
    add('Calves',`<path d="M${X(5)} 146 C${X(9)} 143 ${X(14)} 145 ${X(15)} 153 C${X(15)} 162 ${X(13)} 170 ${X(11)} 176 C${X(9)} 180 ${X(8)} 184 ${X(7.5)} 186 C${X(6)} 176 ${X(4)} 162 ${X(5)} 146Z"/>`);
   }
   // forearms + hands, knees, feet (neutral)
   add('_',`<path d="M${X(23)} 71 C${X(26)} 72 ${X(28)} 76 ${X(28)} 82 C${X(28)} 89 ${X(27)} 95 ${X(26)} 99 L${X(22)} 99 C${X(21)} 92 ${X(20)} 82 ${X(20)} 74Z"/>`);
   add('_',`<ellipse cx="${X(24.5)}" cy="105" rx="3.6" ry="5"/>`);
   add('_',`<ellipse cx="${X(9)}" cy="143.5" rx="4" ry="2.4"/>`);
   add('_',`<path d="M${X(6.5)} 188 L${X(11)} 188 C${X(13)} 192 ${X(13)} 196 ${X(11)} 197 L${X(6)} 197 C${X(5)} 194 ${X(5.5)} 191 ${X(6.5)} 188Z"/>`);
   if(!back)add('_',`<path d="M${X(1.2)} 91 L${X(14)} 88 C${X(16)} 92 ${X(16.5)} 94 ${X(16)} 96 C${X(10)} 93 ${X(5)} 94 ${X(1.2)} 96Z"/>`);
  }
 }
 return R}
function muscleMap(primary,secondary){const P=new Set(primary),S2=new Set(secondary||[]);
 return `<svg class="mmap" viewBox="0 0 210 202" role="img" aria-label="Works ${[...P].join(', ')}">${regions().map(([m,d])=>d.replace(/^<(\w+)/,`<$1 class="${P.has(m)?'mp':S2.has(m)?'ms':'mn'}"`)).join('')}
 <text x="50" y="201" text-anchor="middle">Front</text><text x="160" y="201" text-anchor="middle">Back</text></svg>`}

const MM_SEC={Chest:['Shoulders','Triceps'],Back:['Biceps','Shoulders'],Shoulders:['Triceps'],Quads:['Glutes','Adductors'],Glutes:['Hamstrings'],Hamstrings:['Glutes','Lower back'],Triceps:['Chest','Shoulders'],Biceps:[],Abs:[],Calves:[],Adductors:[]};
function mmFor(id){const e=EX[id];if(!e)return null;let P=[e.m],S=e.t==='C'?[...(MM_SEC[e.m]||[])]:[];
 if(/shrug|kelso/.test(id)){P=['Traps'];S=['Back']}
 if(/face_pull|rev_pec|db_rear/.test(id)){P=['Shoulders'];S=['Back','Traps']}
 if(/lat|db_lat|machine_lat|cable_lat|leanaway/.test(id)&&e.m==='Shoulders'){S=[]}
 if(/back_ext/.test(id)){P=['Lower back','Glutes'];S=['Hamstrings']}
 if(/abduction|kickback|glute_bridge/.test(id))S=[];
 if(/leg_ext/.test(id))S=[];if(/curl/.test(id)&&e.m==='Hamstrings')S=['Calves'];
 if(/straight_pd|pullover/.test(id))S=['Triceps'];
 if(/sldl|rdl|deadlift/.test(id))S=['Glutes','Lower back','Back'];
 if(/squat|leg_press|lunge|goblet|hack|bss|split/.test(id)){P=e.m==='Glutes'?['Glutes','Quads']:['Quads','Glutes'];S=['Adductors','Hamstrings']}
 if(/hip_thrust/.test(id)){P=['Glutes'];S=['Hamstrings']}
 return{P,S}}
function artFor(nameOrId){const id=EX[nameOrId]?nameOrId:(Object.entries(EX).find(([k,e])=>e.n===nameOrId)||[])[0];const m=mmFor(id);if(!m)return'';
 return `<div class="mmwrap">${muscleMap(m.P,m.S)}<div class="mmleg"><span><i class="mp"></i>Main: ${esc(m.P.join(', '))}</span>${m.S.length?`<span><i class="ms"></i>Also: ${esc(m.S.join(', '))}</span>`:''}</div></div>`}

/* ---------- avatar + journal (profile) ---------- */
function initials(){const n=(S.profile&&S.profile.name||'').trim();return n?n.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase():''}
function avatarHTML(){const i=initials();return i?`<span>${esc(i)}</span>`:ic('user')}
let jDraft=null;
function postsSorted(){return Object.values(S.posts||{}).sort((a,b)=>b.t-a.t)}
function renderProfile(){if(!S.profile){location.hash='#today';return}
 const P=S.profile,sess=Object.values(S.sessions).filter(s=>doneSets(s)),runs=Object.values(S.runs),km=runs.reduce((a,r)=>a+num(r.km),0)+Object.values(S.days).reduce((a,d)=>a+(num(d.stepKm)||num(d.steps)*.00075),0);
 const prs=(()=>{const top={};let n=0;sess.slice().sort((a,b)=>a.date<b.date?-1:1).forEach(s=>s.ex.forEach(e=>{let best=0;e.sets.forEach(x=>{if(!x.wu&&num(x.w)&&num(x.r))best=Math.max(best,e1rm(num(x.w),num(x.r)))});if(!best)return;if(top[e.n]&&best>top[e.n]+.01)n++;top[e.n]=Math.max(top[e.n]||0,best)}));return n})();
 const earned=badgeList().filter(b=>b.got);
 const ps=postsSorted();
 $('v-profile').innerHTML=`<div class="top"><div><div class="eyebrow">Profile</div><h1>${esc(P.name||'You')}</h1></div><a class="icon-btn" href="#today" aria-label="Back">${ic('x')}</a></div>
 <div class="card prof"><div class="avatar big">${avatarHTML()}</div><div class="grow"><b>${esc(({lose:'Losing fat',recomp:'Body recomposition',build:'Building muscle',maintain:'Staying fit'})[P.goal]||'Training')}</b><div class="mute small">Since ${esc(nice(ST().start||today()))}</div></div></div>
 <div class="kpis k3"><div class="kpi"><b>${sess.length}</b><span>workouts</span></div><div class="kpi"><b>${r1(km)}</b><span>km moved</span></div><div class="kpi"><b>${prs}</b><span>records</span></div></div>
 <div class="card"><div class="hd"><h3>Badges</h3><button class="btn sm quiet" data-a="badges">See all ${earned.length}/${badgeList().length}</button></div><div class="bdrow">${earned.slice(-6).reverse().map(b=>badgeArt(b)).join('')||'<p class="mute small" style="margin:0">Finish your first workout to earn your first badge.</p>'}</div></div>
 <button class="btn pri block" data-a="newpost" style="margin:4px 0 14px">${ic('pen')} New journal post</button>
 <div class="card"><div class="hd"><h3>Journal</h3><span class="mute small">${ps.length} post${ps.length===1?'':'s'}</span></div><div id="jFeed">${ps.length?'':'<div class="empty">Your private journal. Write how training went, how you feel, add photos, and look back on how far you have come.</div>'}</div></div>`;
 renderFeed()}
async function renderFeed(){const el=$('jFeed');if(!el)return;const ps=postsSorted();if(!ps.length)return;let photos={};
 try{(await idb.all()).filter(x=>x.kind==='post').forEach(x=>photos[x.id]=x.img)}catch(e){}
 el.innerHTML=ps.map(p=>{const d=new Date(p.t);const att=(p.att||[]).map(a=>`<span class="tag">${ic(a.i)} ${esc(a.l)}</span>`).join(' ');
  const imgs=(p.ph||[]).filter(id=>photos[id]);
  return `<article class="post"><div class="row between"><b>${esc(d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:d.getFullYear()!==new Date().getFullYear()?'numeric':undefined}))}</b><span class="mute tiny">${esc(d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}))}${p.mood?' · '+esc(MOODS[p.mood]):''}</span></div>
  ${p.txt?`<p class="ptxt">${esc(p.txt).replace(/\n/g,'<br>')}</p>`:''}${imgs.length?`<div class="pgrid n${Math.min(imgs.length,4)}">${imgs.map(id=>`<img src="${photos[id]}" alt="Journal photo" data-a="viewimg" data-id="${esc(id)}">`).join('')}</div>`:''}
  ${att?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${att}</div>`:''}
  <div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px"><button class="btn sm quiet" data-a="editpost" data-id="${esc(p.id)}">Edit</button><button class="btn sm quiet" data-a="delpost" data-id="${esc(p.id)}">Delete</button></div></article>`}).join('')}
const MOODS={1:'Rough',2:'Meh',3:'Okay',4:'Good',5:'Great'};
function todayAttachments(){const t=today(),out=[];const s=Object.values(S.sessions).find(x=>x.date===t&&doneSets(x));if(s)out.push({k:'w',i:'lift',l:sessName(s)+' · '+doneSets(s)+' sets'});
 Object.values(S.runs).filter(r=>r.date===t).forEach(r=>out.push({k:'r',i:'run',l:actName(r.type)+' '+r1(num(r.km))+' km'}));
 const w=S.weighs[t];if(w&&num(w.w))out.push({k:'b',i:'scale',l:w.w+' '+U()});
 const d=dayRec(t);const k=(d.items||[]).reduce((a,x)=>a+num(x.k),0);if(k)out.push({k:'f',i:'egg',l:fmt(k)+' kcal'});return out}
function postSheet(id){const p=id?S.posts[id]:null;jDraft={id:p?p.id:uid(),t:p?p.t:Date.now(),txt:p?p.txt:'',mood:p?p.mood:0,ph:p?[...(p.ph||[])]:[],att:p?(p.att||[]):[],newPh:[]};
 const opts=p?[]:todayAttachments();
 sheet(p?'Edit post':'New post',`<textarea id="jTxt" rows="5" placeholder="How did today go? Wins, struggles, how you feel, what you ate, anything you want to remember.">${esc(jDraft.txt)}</textarea>
 <div class="mute small" style="margin:12px 0 6px">How do you feel?</div><div class="seg" id="jMood">${[1,2,3,4,5].map(m=>`<button class="${jDraft.mood===m?'on':''}" data-a="jmood" data-v="${m}">${MOODS[m]}</button>`).join('')}</div>
 ${opts.length?`<div class="mute small" style="margin:12px 0 6px">Attach from today</div><div class="row" style="gap:6px;flex-wrap:wrap">${opts.map((a,i)=>`<button class="chip on" data-a="jatt" data-i="${i}">${ic(a.i)} ${esc(a.l)}</button>`).join('')}</div>`:''}
 <div class="mute small" style="margin:12px 0 6px">Photos (up to 6)</div><div class="jph" id="jPh"></div>
 <label class="btn block" style="margin-top:8px">${ic('cam')} Add photos<input type="file" accept="image/*" multiple id="jFile" hidden></label>
 <button class="btn pri block" style="margin-top:12px" data-a="savepost">${p?'Save changes':'Post to journal'}</button>
 <p class="mute tiny" style="text-align:center;margin-top:8px">Private. Posts and photos stay on this phone and go into your backup file.</p>`,()=>{
  jDraft.attOpts=opts;jDraft.attOn=opts.map(()=>true);drawDraftPhotos();
  $('jFile').onchange=async e=>{for(const f of [...e.target.files].slice(0,6-jDraft.ph.length-jDraft.newPh.length)){try{jDraft.newPh.push({id:'j_'+uid(),img:await shrink(f)})}catch(er){toast('Could not read that photo')}}drawDraftPhotos()}})}
async function drawDraftPhotos(){const el=$('jPh');if(!el)return;let ex={};try{(await idb.all()).forEach(x=>ex[x.id]=x.img)}catch(e){}
 const all=[...jDraft.ph.map(id=>({id,img:ex[id]})).filter(x=>x.img),...jDraft.newPh];
 el.innerHTML=all.map(x=>`<figure><img src="${x.img}" alt=""><button class="icon-btn" data-a="jrmph" data-id="${esc(x.id)}" aria-label="Remove photo">${ic('x')}</button></figure>`).join('')}
async function savePost(){const txt=$('jTxt').value.trim();if(!txt&&!jDraft.ph.length&&!jDraft.newPh.length){toast('Write something or add a photo');return}
 for(const x of jDraft.newPh){try{await idb.put({id:x.id,kind:'post',date:today(),img:x.img})}catch(e){toast('Could not save a photo. Storage may be full.');return}jDraft.ph.push(x.id)}
 const att=jDraft.attOpts?jDraft.attOpts.filter((a,i)=>jDraft.attOn[i]):jDraft.att;
 S.posts[jDraft.id]={id:jDraft.id,t:jDraft.t,txt,mood:jDraft.mood||0,ph:jDraft.ph,att};save();closeSheet();toast('Saved to your journal');renderProfile();checkBadges()}

/* ---------- badges ---------- */
function badgeList(){const sess=Object.values(S.sessions).filter(s=>doneSets(s)),n=sess.length;
 const prs=sess.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.pr).length,0),0);
 const runs=Object.values(S.runs),best=Math.max(0,...runs.map(r=>num(r.km)));const km=runs.reduce((a,r)=>a+num(r.km),0);
 const st=typeof streakWeeks==='function'?streakWeeks():0;const fdays=Object.values(S.days).filter(d=>(d.items||[]).length).length;
 const T=tgt(today());const pdays=Object.values(S.days).filter(d=>(d.items||[]).reduce((a,x)=>a+num(x.p),0)>=T.p*.95).length;
 const wl=weighList();const lost=wl.length>1?(wl[0].w-wl[wl.length-1].w):0;const unit=U();
 const posts=Object.keys(S.posts||{}).length;const fasts=Object.values(S.fasts||{}).filter(f=>f.end&&(f.end-f.start)/36e5>=(f.goal||16)).length;
 const rp=(ST().runplan&&Object.keys(ST().runplan.done||{}).length)||0;
 const B=[['first','First workout','Logged your first workout.','lift',n>=1],['w10','10 workouts','Ten sessions in the book.','lift',n>=10],['w50','50 workouts','Fifty sessions. This is a habit now.','lift',n>=50],['w100','100 workouts','One hundred sessions.','lift',n>=100],
  ['pr1','First record','Beat a personal best.','cup',prs>=1],['pr10','10 records','Ten personal bests.','cup',prs>=10],['pr50','50 records','Fifty personal bests.','cup',prs>=50],
  ['str4','4-week streak','Hit your plan four weeks in a row.','bolt',st>=4],['str12','12-week streak','Twelve weeks in a row.','bolt',st>=12],
  ['run1','First activity','Recorded a walk, run or ride.','run',runs.length>=1],['k5','First 5K','Covered 5 km in one go.','route',best>=5],['k10','First 10K','Covered 10 km in one go.','route',best>=10],['km100','100 km total','A hundred kilometres moved.','route',km>=100],
  ['food7','Food week','Logged food on 7 days.','egg',fdays>=7],['food30','Food month','Logged food on 30 days.','egg',fdays>=30],['pro7','Protein pro','Hit your protein target on 7 days.','egg',pdays>=7],
  ['lose5','Down 5','Lost 5 '+unit+'.','down',lost>=5],['lose10','Down 10','Lost 10 '+unit+'.','down',lost>=10],['lose20','Down 20','Lost 20 '+unit+'.','down',lost>=20],
  ['post1','Dear diary','Wrote your first journal post.','pen',posts>=1],['post30','Storyteller','Thirty journal posts.','pen',posts>=30],
  ['fast1','First fast','Finished a fast at your goal length.','clock',fasts>=1],['plan6','Run plan started','Finished six run plan sessions.','run',rp>=6]];
 return B.map(([id,n,d,i,got])=>({id,n,d,i,got:!!got}))}
const BADGE_PAL={lift:['#ff6a4a','#e8233f'],cup:['#ffd76e','#ff9a3d'],bolt:['#c86bff','#ff4fa3'],run:['#ffa05c','#ff5f7e'],route:['#62c6ff','#5b6bff'],egg:['#ffa6d8','#ff6f91'],down:['#a78bff','#6b4bff'],pen:['#e2b8ff','#9a7bff'],clock:['#7fe3ff','#3d8bff']};
const BADGE_TIER={w10:2,w50:3,w100:4,pr10:2,pr50:3,str12:2,k10:2,km100:3,food30:2,lose10:2,lose20:3,post30:2};
function badgeArt(b,big){const c=BADGE_PAL[b.i]||BADGE_PAL.lift,id='bg'+b.id+(big?'b':''),t=BADGE_TIER[b.id]||1;
 const hex='M32 4.6c1.6-.9 3.5-.9 5.1 0l18.6 10.7c1.6.9 2.6 2.6 2.6 4.4v21.5c0 1.8-1 3.5-2.6 4.4L37.1 56.3c-1.6.9-3.5.9-5.1 0L13.4 45.6c-1.6-.9-2.6-2.6-2.6-4.4V19.7c0-1.8 1-3.5 2.6-4.4z';
 const icon=ic(b.i).replace('<svg class="ic','<svg x="23.5" y="17" width="22" height="22" class="ic');
 const pips=Array.from({length:t},(_,k)=>`<circle cx="${34.5+(k-(t-1)/2)*5}" cy="45.6" r="1.4"/>`).join('');
 return `<div class="badge ${b.got?'got':''} ${big?'big':''}" title="${esc(b.n)}"><svg class="bdsvg" viewBox="6 0 57 61" aria-hidden="true">
 ${b.got?`<defs><linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient>
 <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
 <path d="${hex}" fill="url(#${id}f)"/><path d="${hex}" fill="url(#${id}h)"/>
 <path d="${hex}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" transform="translate(34.55 30.45) scale(.84) translate(-34.55 -30.45)"/>
 <g class="bdic" style="color:#fff">${icon}</g><g fill="#fff" opacity=".9">${pips}</g>`
 :`<path d="${hex}" class="bdl"/><path d="${hex}" fill="none" class="bdl2" transform="translate(34.55 30.45) scale(.84) translate(-34.55 -30.45)"/><g class="bdic lk">${icon}</g><g class="bdpip">${pips}</g>`}
 </svg>${big?`<b>${esc(b.n)}</b><small>${esc(b.d)}</small>`:''}</div>`}
function badgesSheet(){const L=badgeList();sheet('Badges',`<p class="mute small">${L.filter(b=>b.got).length} of ${L.length} earned. They unlock on their own as you train, move, eat and write.</p><div class="bdgrid">${L.map(b=>badgeArt(b,1)).join('')}</div>`)}
function checkBadges(){if(!S.profile)return;const seen=ST().badgesSeen||(ST().badgesSeen=[]);const first=!ST().badgesInit;
 const fresh=badgeList().filter(b=>b.got&&!seen.includes(b.id));if(!fresh.length){if(first){ST().badgesInit=1;save()}return}
 fresh.forEach(b=>seen.push(b.id));ST().badgesInit=1;save();if(!first||fresh.length<=2){const msg=`${ic('cup')} Badge earned: ${esc(fresh[fresh.length-1].n)}`,go=()=>{const t=document.getElementById('timer');if(t&&t.classList.contains('on'))return setTimeout(go,1000);toast(msg,3200)};go()}}

/* ---------- colour wheel accent picker ---------- */
function hsvHex(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return '#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function hexHsv(hex){const [r,g,b]=hexRgb(hex).map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx]}
let cwS=null;
function colorWheel(){const cur0=(ST().accent||'')[0]==='#'?ST().accent:(ACCENTS[ST().accent]&&ST().accent!=='mono'?ACCENTS[ST().accent][0]:'#3d8bff');const [h,s,v]=hexHsv(cur0);cwS={h,s,v:Math.max(.55,v),orig:ST().accent||'mono'};
 const pre=['#ff3b47','#ff7a1a','#ffc400','#32d74b','#14c8b4','#3d8bff','#9b6bff','#ff3d8b'];
 sheet('Pick your colour',`<div class="cw"><div class="cwrap"><canvas id="cwC" width="480" height="480"></canvas><div class="cknob" id="cwK"></div></div>
 <label class="f" style="width:100%">Brightness<input type="range" id="cwV" min="35" max="100" value="${Math.round(cwS.v*100)}"></label>
 <div class="cprev"><i id="cwP"></i><input id="cwHex" maxlength="7" aria-label="Hex colour code"></div>
 <div class="cpre">${pre.map(c=>`<button style="background:${c}" data-a="cwpre" data-c="${c}" aria-label="${c}"></button>`).join('')}</div>
 <div class="grid2" style="width:100%"><button class="btn" data-a="cwcancel">Cancel</button><button class="btn pri" data-a="cwsave">Use this colour</button></div></div>`,()=>{
  drawWheel();cwUpdate();const c=$('cwC');const pick=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;cwS.h=(Math.atan2(y,x)*180/Math.PI+360)%360;cwS.s=Math.min(1,Math.hypot(x,y));cwUpdate()};
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pick(e);c.onpointermove=pick});c.addEventListener('pointerup',()=>c.onpointermove=null);
  $('cwV').oninput=e=>{cwS.v=e.target.value/100;drawWheel();cwUpdate()};
  $('cwHex').onchange=e=>{const v=e.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(v)){const [h,s,vv]=hexHsv(v[0]==='#'?v:'#'+v);Object.assign(cwS,{h,s,v:vv});$('cwV').value=Math.round(vv*100);drawWheel();cwUpdate()}else toast('Use a 6-digit code like #3D8BFF')}})}
function drawWheel(){const c=$('cwC');if(!c)return;const g=c.getContext('2d'),N=c.width,R=N/2,img=g.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x-R,dy=y-R,d=Math.hypot(dx,dy)/R;const i=(y*N+x)*4;if(d>1){img.data[i+3]=0;continue}
  const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360,s=d,v=cwS.v;const k=n=>{const q=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(q,4-q,1))};
  img.data[i]=k(5)*255;img.data[i+1]=k(3)*255;img.data[i+2]=k(1)*255;img.data[i+3]=d>.985?Math.round((1-d)/.015*255):255}
 g.putImageData(img,0,0)}
function cwHexNow(){return hsvHex(cwS.h,cwS.s,cwS.v)}
function cwUpdate(){const hex=cwHexNow(),k=$('cwK');if(k){const a=cwS.h*Math.PI/180;k.style.left=(120+Math.cos(a)*cwS.s*120)+'px';k.style.top=(120+Math.sin(a)*cwS.s*120)+'px';k.style.background=hex}
 if($('cwP'))$('cwP').style.background=hex;if($('cwHex')&&document.activeElement!==$('cwHex'))$('cwHex').value=hex.toUpperCase();
 ST().accent=hex;applyTheme()}

/* ---------- actions for this file (merged into the app's click handler) ---------- */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a="done"]');if(!b||!b.closest('#v-train'))return;const i=+b.dataset.i,j=+b.dataset.j;
 setTimeout(()=>{const s=cur&&cur.ex[i]&&cur.ex[i].sets[j];if(s&&s.d)askEffort(i,j);else{const q=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]+.rirq`);q&&q.remove()}},0)});
function XA(b,e){const i=+b.dataset.i;return{
 whsave:()=>wheelSave(false),whdone:()=>wheelSave(true),
 rir:()=>{const s=cur.ex[i].sets[+b.dataset.j];const v=+b.dataset.v;s.rir=s.rir===v?undefined:v;persist();b.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b&&s.rir===v));setTimeout(()=>{const q=b.closest('.rirq');if(q&&s.rir!=null)q.remove()},450)},
 colorwheel:colorWheel,cwpre:()=>{const [h,s,v]=hexHsv(b.dataset.c);Object.assign(cwS,{h,s,v});$('cwV').value=Math.round(v*100);drawWheel();cwUpdate()},
 cwsave:()=>{cwS.saved=1;save();closeSheet();cwS=null;renderMore();toast('Colour saved')},cwcancel:()=>{closeSheet()},
 newpost:()=>postSheet(),editpost:()=>postSheet(b.dataset.id),savepost:savePost,
 delpost:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='Delete'}},3000);return}
  const p=S.posts[b.dataset.id];(p&&p.ph||[]).forEach(id=>idb.del(id).catch(()=>{}));delete S.posts[b.dataset.id];save();renderProfile()},
 jmood:()=>{jDraft.mood=jDraft.mood===+b.dataset.v?0:+b.dataset.v;$('jMood').querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v===jDraft.mood))},
 jatt:()=>{jDraft.attOn[i]=!jDraft.attOn[i];b.classList.toggle('on',jDraft.attOn[i])},
 jrmph:()=>{const id=b.dataset.id;jDraft.ph=jDraft.ph.filter(x=>x!==id);jDraft.newPh=jDraft.newPh.filter(x=>x.id!==id);if(!id.startsWith('j_')||!jDraft.newPh.length)drawDraftPhotos();else drawDraftPhotos()},
 viewimg:()=>{const src=b.getAttribute('src');sheet('Photo',`<img src="${src}" alt="" style="width:100%;border-radius:14px">`)},
 badges:badgesSheet,
 ...(window.XB?XB(b,e):{})}}

/* ---------- settings: preferences, units, measurements, meals, profile ---------- */
function applyPrefs(){const st=S.settings||{},r=document.documentElement;
 const z=st.textScale||1;const app=document.querySelector('.app');if(app)app.style.zoom=z===1?'':z;
 r.classList.toggle('rm',!!st.reduceMotion);document.body.classList.toggle('hidew',!!st.hideW);document.body.classList.toggle('boldt',!!st.boldText);
 try{localStorage.setItem('recomp.nosplash',(st.splash===false||st.reduceMotion)?'1':'')}catch(e){}}
const sel=(key,opts,val)=>`<select data-pref="${key}">${opts.map(([v,l])=>`<option value="${v}" ${String(val)===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
const tog=(key,label,on,sub='')=>`<label class="prow"><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span><input type="checkbox" class="sw" data-pref="${key}" ${on?'checked':''}></label>`;
const prow=(label,ctl,sub='')=>`<div class="prow"><span><b>${label}</b>${sub?`<small>${sub}</small>`:''}</span>${ctl}</div>`;
function settingsHTML(){const st=ST(),u=U(),kg=u==='kg';
 const bars=(st.bars&&st.bars[u])||(kg?[20,15,10]:[45,35,25,15]),plates=(st.plates&&st.plates[u])||(kg?[25,20,15,10,5,2.5,1.25]:[45,35,25,10,5,2.5]);
 const allPl=kg?[25,20,15,10,5,2.5,2,1.25,1,0.5]:[55,45,35,25,10,5,2.5,1.25];
 return `<div class="card" id="setPrefs"><div class="hd"><h3>Profile</h3></div>
 ${prow('Name',`<input data-pref="name" value="${esc(S.profile.name||'')}" placeholder="Your name" style="max-width:170px">`)}
 <button class="btn block" style="margin-top:8px" data-a="editprofile">Edit body stats and goal</button></div>
 <div class="card"><div class="hd"><h3>Units</h3></div>
 ${prow('Weight',`<div class="seg mini">${['lb','kg'].map(x=>`<button class="${u===x?'on':''}" data-a="setunit" data-t="${x}">${x}</button>`).join('')}</div>`,'Switching converts everything you have logged.')}
 ${prow('Body measurements',sel('len',[['in','inches'],['cm','cm']],LEN()))}
 ${prow('Weight wheel steps',sel('wstep',kg?[['1.25','1.25 kg'],['2.5','2.5 kg'],['0.5','0.5 kg'],['1','1 kg']]:[['2.5','2.5 lb'],['5','5 lb'],['1','1 lb']],st.wstep||(kg?1.25:2.5)))}</div>
 <div class="card"><div class="hd"><h3>Workouts</h3></div>
 ${prow('Number entry',sel('numIn',[['wheel','Scroll wheel'],['keys','Keyboard']],st.numIn||'wheel'))}
 ${prow('Rest after big lifts',sel('restC',[90,120,150,180,240,300].map(x=>[x,mmss(x)]),(st.rest||{}).c||150))}
 ${prow('Rest after isolation',sel('restI',[45,60,75,90,120].map(x=>[x,mmss(x)]),(st.rest||{}).i||75))}
 ${tog('autoRest','Start rest timer automatically',st.autoRest!==false,'When you tick a set.')}
 ${tog('askRir','Ask how hard each set was',st.askRir!==false,'Makes your next targets smarter.')}
 ${tog('awake','Keep screen on during workouts',st.awake!==false)}
 <div class="prow col"><span><b>Bar weights for the plate calculator (${u})</b></span><input data-pref="bars" value="${bars.join(', ')}" inputmode="decimal"></div>
 <div class="prow col"><span><b>Plates your gym has (${u})</b></span><div class="row" style="gap:6px">${allPl.map(x=>`<button class="chip ${plates.includes(x)?'on':''}" data-a="toggleplate" data-v="${x}">${x}</button>`).join('')}</div></div></div>
 <div class="card"><div class="hd"><h3>Body measurements</h3><button class="btn sm quiet" data-a="measreset">Reset</button></div>
 <p class="mute small" style="margin-top:0">Choose what you track at weekly check-ins. Rename, reorder, remove or add your own, like body fat %, resting heart rate or calves.</p>
 <ul class="list" id="measList">${MEASL().map(([k,l],i,a)=>`<li><input data-meas="${i}" value="${esc(l)}" class="grow" style="width:auto;min-height:38px"><button class="icon-btn sm" data-a="measmv" data-i="${i}" data-d="-1" aria-label="Move up" ${i?'':'disabled'}>${ic('up2')}</button><button class="icon-btn sm" data-a="measmv" data-i="${i}" data-d="1" aria-label="Move down" ${i<a.length-1?'':'disabled'}>${ic('down2')}</button><button class="icon-btn sm" data-a="measrm" data-i="${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>
 <div class="row" style="margin-top:8px"><input id="measNew" class="grow" style="width:auto" placeholder="Add a measurement, e.g. Calves"><button class="btn" data-a="measadd">Add</button></div></div>
 <div class="card"><div class="hd"><h3>Food</h3><button class="btn sm quiet" data-a="mealreset">Reset</button></div>
 <div class="mute small" style="margin-bottom:6px">Meals in your food log</div>
 <ul class="list">${MEALSL().map((m,i,a)=>`<li><input data-meal="${i}" value="${esc(m)}" class="grow" style="width:auto;min-height:38px"><button class="icon-btn sm" data-a="mealrm" data-i="${i}" aria-label="Remove" ${a.length>1?'':'disabled'}>${ic('x')}</button></li>`).join('')}</ul>
 <div class="row" style="margin-top:8px"><input id="mealNew" class="grow" style="width:auto" placeholder="Add a meal, e.g. Pre-workout"><button class="btn" data-a="mealadd">Add</button></div>
 ${tog('hands','Track food with hand portions',!!st.hands,'For people who do not weigh food. Shows your day as palms, cupped hands, thumbs and fists.')}
 ${prow('Water glass size',sel('glass',[[200,'200 ml'],[250,'250 ml'],[330,'330 ml'],[500,'500 ml']],st.glass||250))}</div>
 <div class="card"><div class="hd"><h3>Sounds and feel</h3></div>
 ${tog('notify','Rest timer notifications',!!st.notify,'Pings you when rest is over while you are in another app. Needs the app on your Home Screen.')}${tog('sound','Timer sounds',st.sound!==false)}${tog('voice','Voice cues',st.voice!==false,'Spoken counts in the interval timer and run plans.')}${tog('haptics','Vibration',st.haptics!==false)}</div>
 <div class="card"><div class="hd"><h3>Display and accessibility</h3></div>
 ${prow('Text size',sel('textScale',[[0.9,'Small'],[1,'Default'],[1.1,'Large'],[1.2,'Extra large']],st.textScale||1))}
 ${tog('boldText','Bolder text',!!st.boldText)}${tog('reduceMotion','Reduce motion',!!st.reduceMotion,'Turns off animations, including the opening one.')}
 ${tog('splash','Opening animation',st.splash!==false)}
 ${prow('Open the app on',sel('home',[['today','Today'],['train','Train'],['cardio','Cardio'],['food','Food'],['progress','Progress']],st.home||'today'))}
 ${tog('hideW','Hide body weight on Today',!!st.hideW,'Handy when your screen is visible at the gym. Tap the number to peek.')}</div>
 <div class="card"><div class="hd"><h3>Reminders</h3></div>
 ${prow('Backup reminder',sel('backupDays',[[7,'Every week'],[14,'Every 2 weeks'],[30,'Every month'],[0,'Off']],st.backupDays??7))}
 <p class="mute tiny" style="margin:6px 0 0">Push notifications (workout and meal reminders) need the server version of the app. They're on the roadmap.</p></div>`}
AFTER.renderMore=()=>{const ap=[...document.querySelectorAll('#v-more .card')].find(c=>c.querySelector('h3')?.textContent==='Appearance');if(ap)ap.insertAdjacentHTML('afterend',settingsHTML());
 // drop rest/sound inputs now handled here
 ['sRc','sRi'].forEach(id=>{const el=$(id);if(el)el.closest('label').style.display='none'});const so=$('sSound');if(so)so.closest('label').style.display='none'}
function setPref(key,raw,el){const st=ST();let v=raw;
 if(el&&el.type==='checkbox')v=el.checked;
 if(key==='name'){S.profile.name=String(raw).trim().slice(0,40);save();toast('Saved');return}
 if(key==='restC'||key==='restI'){st.rest=st.rest||{c:150,i:75};st.rest[key==='restC'?'c':'i']=+raw;save();toast('Saved');return}
 if(key==='bars'){const xs=String(raw).split(/[ ,]+/).map(num).filter(x=>x>0);if(!xs.length){toast('Enter at least one bar weight');return}st.bars=st.bars||{};st.bars[U()]=xs;save();toast('Saved');return}
 if(['textScale','wstep','glass','backupDays'].includes(key))v=+raw;
 st[key]=v;save();applyPrefs();toast('Saved')}
document.addEventListener('change',ev=>{const t=ev.target;
 if(t.dataset.pref==='notify'){enableNotify(t.checked).then(ok=>{if(!ok)t.checked=false});return}
 if(t.dataset.pref&&t.closest('#v-more'))setPref(t.dataset.pref,t.value,t);
 if(t.dataset.meas!=null){const L=MEASL().map(x=>[...x]);const v=t.value.trim();if(!v){toast('Name cannot be empty');t.value=L[+t.dataset.meas][1];return}L[+t.dataset.meas][1]=v;ST().meas=L;save();toast('Saved')}
 if(t.dataset.meal!=null){const L=[...MEALSL()];const v=t.value.trim();if(!v)return;const old=L[+t.dataset.meal];L[+t.dataset.meal]=v;ST().mealNames=L;renameMeal(old,v);save();toast('Saved')}});
function renameMeal(a,b){Object.values(S.days).forEach(d=>(d.items||[]).forEach(x=>{if(x.m===a)x.m=b}))}
function convertUnits(to){const from=U();if(from===to)return;const f=to==='kg'?1/2.2046:2.2046,rw=x=>{const v=num(x);if(!v)return x;return String(to==='kg'?Math.round(v*f/0.25)*0.25:Math.round(v*f/0.5)*0.5)};
 Object.values(S.weighs).forEach(w=>{if(num(w.w))w.w=+rw(w.w)});Object.values(S.sessions).forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(x.w)x.w=rw(x.w);if(x.pw)x.pw=+rw(x.pw)})));
 if(ST().goal)ST().goal=+rw(ST().goal);if(S.profile.weight)S.profile.weight=+rw(S.profile.weight);if(S.profile.goalW)S.profile.goalW=+rw(S.profile.goalW);
 if(!ST().len)ST().len=from==='kg'?'cm':'in';
 S.profile.unit=to;delete ST().wstep;save()}
function editProfileSheet(){const P=S.profile,u=U();
 sheet('Body stats and goal',`<div class="grid2">
 ${u==='kg'?`<label class="f">Height (cm)<input type="number" inputmode="decimal" min="90" max="245" id="epH" value="${P.heightCm?Math.round(P.heightCm):''}"></label>`:`<div class="grid2" style="gap:8px"><label class="f">Height, ft<input type="number" inputmode="numeric" min="3" max="8" id="pFt" value="${P.heightCm?Math.floor(P.heightCm/2.54/12):''}"></label><label class="f">in<input type="number" inputmode="decimal" min="0" max="11.5" step="0.5" id="pIn" value="${P.heightCm?Math.round((P.heightCm/2.54%12)*2)/2:''}"></label></div>`}<label class="f">Age<input type="number" inputmode="numeric" min="13" max="100" id="epA" value="${esc(P.age||'')}"></label>
 <label class="f" style="grid-column:1/-1">Calorie formula ${I('bodyf')}<select id="epSex"><option value="m" ${P.sex==='m'||!P.sex?'selected':''}>Male</option><option value="f" ${P.sex==='f'?'selected':''}>Female</option><option value="x" ${P.sex==='x'?'selected':''}>In between (average)</option></select></label>
 <label class="f">Body fat % (optional)<input type="number" id="epB" value="${esc(P.bf||'')}"></label><label class="f">Goal weight (${u})<input type="number" id="epG" value="${esc(ST().goal||'')}"></label></div>
 <label class="f" style="margin-top:10px">Goal<select id="epGoal">${[['lose','Lose fat'],['recomp','Lose fat and build muscle'],['build','Build muscle'],['maintain','Stay where I am']].map(([v,l])=>`<option value="${v}" ${P.goal===v?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="f" style="margin-top:10px">Daily activity outside the gym<select id="epAct">${[['sit','Mostly sitting'],['feet','On my feet a lot'],['phys','Physical job']].map(([v,l])=>`<option value="${v}" ${P.activity===v?'selected':''}>${l}</option>`).join('')}</select></label>
 <button class="btn pri block" style="margin-top:14px" data-a="saveprofile">Save and recalculate targets</button>
 <p class="mute tiny" style="text-align:center">Uses your latest weigh-in. Your training plan stays the same.</p>`)}
function saveProfile(){const P=S.profile;const n=id=>num($(id).value);if(U()==='kg'){if(n('epH'))P.heightCm=n('epH')}else{const ft=n('pFt'),i=Math.min(11.5,n('pIn'));if(ft||i)P.heightCm=(ft*12+i)*2.54}if($('epSex'))P.sex=$('epSex').value;if(n('epA'))P.age=n('epA');P.bf=n('epB')||'';P.goal=$('epGoal').value;P.activity=$('epAct').value;ST().goal=n('epG')||ST().goal;
 const lw=weighList().pop();if(lw)P.weight=num(lw.w);
 try{const T=calcTargets(P);Object.assign(ST(),{base:T.k,floor:T.floor,max:T.max,maint:T.maint,p:T.p,fatPct:T.fatPct,k:T.k})}catch(e){}
 save();closeSheet();renderMore();toast('Targets updated')}
function XB(b){const i=+b.dataset.i;return{
 setunit:()=>{const to=b.dataset.t;if(to===U())return;if(!b.dataset.c){b.dataset.c=1;toast('Tap '+to+' again to convert all your data to '+to);setTimeout(()=>{delete b.dataset.c},3500);return}convertUnits(to);renderMore();toast('Switched to '+to)},
 toggleplate:()=>{const u=U(),kg=u==='kg',st=ST();st.plates=st.plates||{};let L=st.plates[u]||(kg?[25,20,15,10,5,2.5,1.25]:[45,35,25,10,5,2.5]);const v=+b.dataset.v;L=L.includes(v)?L.filter(x=>x!==v):[...L,v].sort((a,c)=>c-a);if(!L.length){toast('Keep at least one plate');return}st.plates[u]=L;save();b.classList.toggle('on')},
 measadd:()=>{const v=$('measNew').value.trim();if(!v)return;const L=MEASL().map(x=>[...x]);L.push(['m_'+uid(),v]);ST().meas=L;save();renderMore();toast('Added '+esc(v))},
 measrm:()=>{const L=MEASL().map(x=>[...x]);if(L.length<=1){toast('Keep at least one');return}L.splice(i,1);ST().meas=L;save();renderMore()},
 measmv:()=>{const L=MEASL().map(x=>[...x]),j=i+(+b.dataset.d);if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];ST().meas=L;save();renderMore()},
 measreset:()=>{delete ST().meas;save();renderMore();toast('Measurements reset')},
 mealadd:()=>{const v=$('mealNew').value.trim();if(!v)return;const L=[...MEALSL()];if(L.includes(v)){toast('Already there');return}L.push(v);ST().mealNames=L;save();renderMore()},
 mealrm:()=>{const L=[...MEALSL()];if(L.length<=1)return;const gone=L.splice(i,1)[0];ST().mealNames=L;renameMeal(gone,L[L.length-1]);save();renderMore();toast(esc(gone)+' removed. Its foods moved to '+esc(L[L.length-1]))},
 mealreset:()=>{delete ST().mealNames;save();renderMore()},
 editprofile:editProfileSheet,saveprofile:saveProfile,
 ...(window.XC?XC(b):{}),...(window.XD?XD(b):{}),...(window.XE?XE(b):{}),...(window.XF?XF(b):{}),...(window.XG?XG(b):{}),...(window.XH?XH(b):{}),...(window.XI?XI(b):{}),...(window.XJ?XJ(b):{}),...(window.XK?XK(b):{}),...(window.XL?XL(b):{}),...(window.XM?XM(b):{}),...(window.XN?XN(b):{}),...(window.XO?XO(b):{}),...(window.XP?XP(b):{}),...(window.XQ?XQ(b):{}),...(window.XR?XR(b):{}),...(window.XS?XS(b):{}),...(window.XT?XT(b):{})}}
document.addEventListener('click',ev=>{const w=ev.target.closest('.hidew .wcard .big');if(w)w.classList.toggle('peek')});

/* ---------- barcode scanning (Open Food Facts) ---------- */
let scan=null;
function barcodeSheet(meal){fMeal=meal||fMeal;
 sheet('Scan a barcode',`<div class="scanbox"><video id="bcV" playsinline muted></video><div class="scanline"></div></div>
 <p class="mute small" id="bcMsg" style="text-align:center">Point the camera at the barcode on the package.</p>
 <div class="row"><input id="bcCode" inputmode="numeric" class="grow" style="width:auto" placeholder="Or type the barcode number"><button class="btn" data-a="bclookup">Look up</button></div>
 <div id="bcOut" style="margin-top:12px"></div>
 <p class="mute tiny" style="text-align:center;margin-top:8px">Product data from Open Food Facts, a free, open database built by volunteers. Check the numbers against the package.</p>`,startScan)}
async function startScan(){stopScan();const v=$('bcV');if(!v)return;const msg=t=>{const m=$('bcMsg');if(m)m.textContent=t};
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){msg('Camera not available here. Type the number instead.');return}
 const me=scan={};const alive=()=>scan===me&&$('bcV')&&$('sheet').classList.contains('on');
 // if the scanner was closed while the camera was starting, turn it straight off
 const keep=st=>{if(!alive()){st&&st.getTracks().forEach(t=>t.stop());return false}me.stream=st;return true};
 try{
  if('BarcodeDetector' in window){const det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!keep(st))return;v.srcObject=st;await v.play();
   const loop=async()=>{if(!alive())return stopScan();try{const r=await det.detect(v);if(r.length){gotCode(r[0].rawValue);return}}catch(e){}if(scan===me)me.raf=requestAnimationFrame(loop)};loop()}
  else{msg('Starting camera…');const {BrowserMultiFormatReader}=await import('https://esm.sh/@zxing/browser@0.1.5');if(!alive())return;const rd=new BrowserMultiFormatReader();
   const ctl=await rd.decodeFromConstraints({video:{facingMode:'environment'}},v,(res)=>{if(res&&scan===me){gotCode(res.getText())}});me.ctl=ctl;if(!keep(v.srcObject)){try{ctl.stop()}catch(e){}return}msg('Point the camera at the barcode on the package.')}
 }catch(e){if(scan===me)msg(e&&e.name==='NotAllowedError'?'Camera permission was denied. Allow it in Settings, or type the number.':'Could not start the camera. Type the number instead.')}}
function stopScan(){const s=scan;scan=null;try{s&&s.raf&&cancelAnimationFrame(s.raf)}catch(e){}try{s&&s.ctl&&s.ctl.stop()}catch(e){}
 try{s&&s.stream&&s.stream.getTracks().forEach(t=>t.stop())}catch(e){}
 const v=$('bcV');if(v){try{v.pause();v.srcObject&&v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null}catch(e){}}}
function gotCode(code){buzz(40);stopScan();if($('bcCode'))$('bcCode').value=code;lookupCode(code)}
async function lookupCode(code){code=String(code||'').replace(/\D/g,'');const out=$('bcOut');if(!out)return;if(code.length<8){toast('Barcodes are 8 to 14 digits');return}
 const cache=ST().bcCache||(ST().bcCache={});if(cache[code]){showProduct(cache[code]);return}
 if(!navigator.onLine){out.innerHTML='<div class="empty">You are offline. Connect to look up new products.</div>';return}
 out.innerHTML='<div class="skel" role="status" aria-label="Looking it up"><i></i><i></i><i></i></div>';
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=product_name,brands,nutriments,serving_size,serving_quantity`);const j=await r.json();
  if(!j||j.status!==1||!j.product){out.innerHTML=`<div class="empty">Not found in Open Food Facts. Use Quick add, or create it in the food search.</div>`;return}
  const p=j.product,n=p.nutriments||{};const k100=n['energy-kcal_100g']??(n.energy_100g?n.energy_100g/4.184:null);
  if(k100==null){out.innerHTML='<div class="empty">Found the product but it has no calorie data. Use Quick add.</div>';return}
  const f={code,n:[p.brands&&p.brands.split(',')[0],p.product_name].filter(Boolean).join(' ').trim()||'Scanned product',k:k100,p:n.proteins_100g||0,c:n.carbohydrates_100g||0,f:n.fat_100g||0,sq:num(p.serving_quantity)||0,ss:p.serving_size||''};
  cache[code]=f;const ks=Object.keys(cache);if(ks.length>200)delete cache[ks[0]];save();showProduct(f)}
 catch(e){out.innerHTML='<div class="empty">Could not reach the food database. Try again in a moment.</div>'}}
function showProduct(f){const out=$('bcOut');if(!out)return;const g0=f.sq||100;
 out.innerHTML=`<div class="card flat"><h3 style="margin:0 0 4px">${esc(f.n)}</h3><div class="mute small">Per 100 g: ${fmt(f.k)} kcal · P ${r1(f.p)} · C ${r1(f.c)} · F ${r1(f.f)}${f.ss?' · serving '+esc(f.ss):''}</div>
 <div class="grid2" style="margin-top:10px"><label class="f">Grams eaten<input type="number" id="bcG" value="${g0}" inputmode="decimal"></label><label class="f">Meal<select id="bcM">${MEALSL().map(m=>`<option ${m===fMeal?'selected':''}>${esc(m)}</option>`).join('')}</select></label></div>
 <div id="bcCalc" class="mute small" style="margin:8px 0"></div><button class="btn pri block" data-a="bclog">Add to log</button></div>`;
 const calc=()=>{const g=num($('bcG').value)/100;$('bcCalc').textContent=`${fmt(f.k*g)} kcal · P ${r1(f.p*g)} g · C ${r1(f.c*g)} g · F ${r1(f.f*g)} g`};$('bcG').oninput=calc;calc();scan={prod:f}}
function bcLog(){const f=scan&&scan.prod;if(!f)return;const g=num($('bcG').value),x=g/100,m=$('bcM').value;
 setDay(fDate,d=>d.items.push({n:f.n,q:g+' g',m,k:Math.round(f.k*x),p:r1(f.p*x),c:r1(f.c*x),f:r1(f.f*x)}));closeSheet();renderFood();toast('Added '+esc(f.n))}

/* ---------- workout templates and programs ---------- */
function tplSheet(){const T=ST().tpls||[],P=ST().programs||[];
 sheet('Templates and programs',`<h3>Workout templates</h3><p class="mute small" style="margin-top:0">Save any workout and load it on any day.</p>
 <button class="btn block" data-a="tplsave" ${cur&&cur.ex.length?'':'disabled'}>Save today's workout as a template</button>
 <ul class="list" style="margin-top:8px">${T.map((t,i)=>`<li><span class="nm"><b>${esc(t.name)}</b><div class="sub">${t.ex.length} exercises</div></span><button class="btn sm" data-a="tplload" data-i="${i}">Load</button><button class="btn sm quiet" data-a="tpldel" data-i="${i}" aria-label="Delete">${ic('x')}</button></li>`).join('')||'<li class="mute">No templates yet.</li>'}</ul>
 <h3 style="margin-top:18px">Programs</h3><p class="mute small" style="margin-top:0">A program is your whole week. Save the current one before trying something new, and switch back any time.</p>
 <button class="btn block" data-a="progsave">Save my current week as a program</button>
 <ul class="list" style="margin-top:8px">${P.map((p,i)=>`<li><span class="nm"><b>${esc(p.name)}</b><div class="sub">${Object.keys(p.plan.days).length} training days</div></span><button class="btn sm" data-a="progload" data-i="${i}">Use</button><button class="btn sm quiet" data-a="progdel" data-i="${i}" aria-label="Delete">${ic('x')}</button></li>`).join('')||'<li class="mute">No saved programs yet.</li>'}</ul>
 <p class="mute tiny">To build a program day by day, edit each day under Settings › Your plan.</p>`)}
function promptName(title,def,cb){sheet(title,`<input id="pnIn" value="${esc(def)}" maxlength="40"><button class="btn pri block" style="margin-top:10px" data-a="pnok">Save</button>`,()=>{$('pnIn').focus();$('pnIn').select()});promptName.cb=cb}

/* ---------- interval timer with voice cues ---------- */
const IV_PRESETS=[['Tabata',{warm:120,work:20,rest:10,rounds:8,cool:60}],['HIIT 30/30',{warm:180,work:30,rest:30,rounds:10,cool:120}],['EMOM 10',{warm:0,work:60,rest:0,rounds:10,cool:0}],['Sprint 1/2',{warm:300,work:60,rest:120,rounds:6,cool:180}]];
let iv=null;
function ivSheet(){const c=ST().ivCustom||{warm:120,work:40,rest:20,rounds:8,cool:60};
 sheet('Interval timer',`<div class="sres">${IV_PRESETS.map(([n,p],i)=>`<button class="fr" data-a="ivgo" data-i="${i}"><span><b>${n}</b><div class="sub">${p.rounds} × ${p.work}s on${p.rest?' / '+p.rest+'s off':''}${p.warm?' · '+mmss(p.warm)+' warm-up':''}</div></span>${ic('play')}</button>`).join('')}</div>
 <h3 style="margin-top:16px">Custom</h3><div class="grid2"><label class="f">Warm-up (s)<input type="number" id="ivW" value="${c.warm}"></label><label class="f">Rounds<input type="number" id="ivN" value="${c.rounds}"></label>
 <label class="f">Work (s)<input type="number" id="ivK" value="${c.work}"></label><label class="f">Rest (s)<input type="number" id="ivR" value="${c.rest}"></label><label class="f">Cool-down (s)<input type="number" id="ivC" value="${c.cool}"></label></div>
 <button class="btn pri block" style="margin-top:10px" data-a="ivcustom">${ic('play')} Start custom</button>
 <p class="mute tiny" style="text-align:center;margin-top:8px">Voice cues and beeps guide you. Keep the app open; the screen stays on.</p>`)}
function ivPlan(p){const st=[];if(p.warm)st.push(['Warm up',p.warm,'warm']);for(let r=1;r<=p.rounds;r++){st.push(['Work',p.work,'work',r]);if(p.rest&&r<p.rounds)st.push(['Rest',p.rest,'rest',r])}if(p.cool)st.push(['Cool down',p.cool,'cool']);return st}
function ivStart(steps,title,onDone){closeSheet();unlockAudio();holdWake();iv={steps,i:-1,title,onDone,end:0,paused:0,rounds:steps.filter(s=>s[2]==='work'||s[2]==='run').length};ivNext();
 document.body.insertAdjacentHTML('beforeend',`<div id="ivO" class="ivo"><div class="ivtop"><span id="ivT">${esc(title)}</span><button class="icon-btn" data-a="ivstop" aria-label="Stop">${ic('x')}</button></div>
 <div class="ivmid"><div id="ivPh" class="ivph"></div><div id="ivLeft" class="ivleft"></div><div id="ivSub" class="mute"></div><div class="ivbar"><i id="ivBar"></i></div></div>
 <div class="ivbot"><button class="btn" data-a="ivprev">${ic('chevl')}</button><button class="btn pri" id="ivPP" data-a="ivpause">${ic('pause')} Pause</button><button class="btn" data-a="ivskip">${ic('chev')}</button></div></div>`);
 iv.int=setInterval(ivTick,200);ivTick()}
function ivNext(d=1){iv.i+=d;if(iv.i<0)iv.i=0;if(iv.i>=iv.steps.length){ivFinish();return}const s=iv.steps[iv.i];iv.end=Date.now()+s[1]*1000;iv.said={};
 const word={warm:'Warm up',work:'Go',rest:'Rest',cool:'Cool down',run:'Run',walk:'Walk'}[s[2]]||s[0];say(s[3]&&(s[2]==='work'||s[2]==='run')?`${word}. Round ${s[3]} of ${iv.rounds}`:word);beep();buzz([60,40,60]);if(document.hidden)notify(word,s[3]?`Round ${s[3]} of ${iv.rounds} · ${mmss(s[1])}`:mmss(s[1]),'iv')}
function ivTick(){if(!iv||iv.paused)return;const s=iv.steps[iv.i];if(!s)return;const l=(iv.end-Date.now())/1000,sec=Math.max(0,Math.ceil(l));
 if($('ivLeft')){$('ivLeft').textContent=mmss(sec);$('ivPh').textContent=s[0];$('ivO').dataset.k=s[2];$('ivSub').textContent=s[3]?`Round ${s[3]} of ${iv.rounds}`:`Step ${iv.i+1} of ${iv.steps.length}`;$('ivBar').style.width=(100-l/s[1]*100)+'%'}
 if(sec<=3&&sec>0&&!iv.said[sec]){iv.said[sec]=1;if(s[1]>=8)say(String(sec));beep()}
 if(s[1]>=60&&sec===Math.round(s[1]/2)&&!iv.said.h){iv.said.h=1;say('Halfway')}
 if(l<=0)ivNext()}
function ivFinish(){const d=iv&&iv.onDone;ivStop(true);say('Done. Great work');toast('Finished. Great work');d&&d()}
function ivStop(done){if(!iv)return;clearInterval(iv.int);releaseWake();try{speechSynthesis.cancel()}catch(e){}const o=$('ivO');o&&o.remove();iv=null}

/* ---------- run plans: couch to 5K and 5K to 10K (our own progressive run/walk plans) ---------- */
// Each session: list of [type, seconds]. Built from simple progressions, 3 sessions a week.
function rw(run,walk,reps){const o=[];for(let i=0;i<reps;i++){o.push(['run',run]);if(walk&&i<reps-1)o.push(['walk',walk])}return o}
const RUNPLANS={
 c5k:{name:'Couch to 5K',sub:'9 weeks, 3 runs a week. From walking to running 30 minutes.',weeks:[rw(60,90,8),rw(90,120,6),rw(120,90,6),rw(180,90,5),rw(300,180,3),rw(480,180,2),[['run',1200]],[['run',1500]],[['run',1800]]]},
 c10k:{name:'5K to 10K',sub:'8 weeks, 3 runs a week. For people who can run 30 minutes.',weeks:[[['run',1800]],rw(1200,60,2),rw(1500,60,2),[['run',2400]],rw(1500,60,2).concat([['walk',60],['run',600]]),[['run',2700]],rw(1800,60,2),[['run',3600]]]}};
function rpSession(w){return [['walk',300],...w,['walk',300]]}
function runPlanCard(){const rp=ST().runplan;if(!rp)return `<div class="card"><div class="hd"><h3>Run plans</h3></div><p class="mute small" style="margin-top:0">Guided run/walk plans with voice cues. Start from zero, or step up to 10K.</p><div class="grid2">${Object.entries(RUNPLANS).map(([k,p])=>`<button class="btn" data-a="rpstart" data-t="${k}">${esc(p.name)}</button>`).join('')}</div></div>`;
 const P=RUNPLANS[rp.plan],done=rp.done||{},total=P.weeks.length*3,n=Object.keys(done).length;let next=null;for(let w=0;w<P.weeks.length&&!next;w++)for(let d=0;d<3;d++){if(!done[w+'_'+d]){next=[w,d];break}}
 const desc=s=>{const r=s.filter(x=>x[0]==='run'),t=s.reduce((a,x)=>a+x[1],0);return r.length>1?`${r.length} × ${mmss(r[0][1])} run${s.find(x=>x[0]==='walk')?', '+mmss(s.find(x=>x[0]==='walk')[1])+' walks':''}`:`${mmss(r[0][1])} run`};
 return `<div class="card"><div class="hd"><h3>${esc(P.name)}</h3><span class="mute small">${n}/${total}</span></div><div class="bar"><i style="width:${n/total*100}%"></i></div>
 ${next?`<p style="margin:12px 0 4px"><b>Week ${next[0]+1}, run ${next[1]+1}</b></p><p class="mute small" style="margin:0 0 10px">5 min walk, ${desc(P.weeks[next[0]])}, 5 min walk. About ${Math.round(rpSession(P.weeks[next[0]]).reduce((a,x)=>a+x[1],0)/60)} min.</p>
 <button class="btn pri block" data-a="rpgo" data-w="${next[0]}" data-d="${next[1]}">${ic('play')} Start with voice coach</button>`:'<p>Plan complete. You finished every session.</p>'}
 <div class="row" style="justify-content:space-between;margin-top:8px"><button class="btn sm quiet" data-a="rpdone" ${next?`data-w="${next[0]}" data-d="${next[1]}"`:'disabled'}>Mark done without timer</button><button class="btn sm quiet" data-a="rpquit">End plan</button></div>
 <p class="mute tiny" style="margin:8px 0 0">Repeat a week if it felt too hard. Tip: start GPS tracking too to log distance.</p></div>`}

/* ---------- meal planner + grocery list ---------- */
let mpDay=0;
function mpWeek(){const mp=ST().mealplan||(ST().mealplan={});return mp}
function mealPlanSheet(){const mp=mpWeek(),dn=ORDER[mpDay],items=mp[dn]||[];const tot=items.reduce((a,x)=>({k:a.k+x.k*x.s,p:a.p+x.p*x.s}),{k:0,p:0});const T=tgt(today());
 sheet('Meal planner',`<div class="pills">${ORDER.map((d,i)=>`<button class="pill ${i===mpDay?'on':''}" data-a="mpday" data-i="${i}">${DAYNAME[d]}<small>${(mp[d]||[]).length} items</small></button>`).join('')}</div>
 <div class="mute small" style="margin:6px 0 10px">${fmt(tot.k)} of ${fmt(T.k)} kcal · ${fmt(tot.p)} of ${T.p} g protein planned</div>
 ${MEALSL().map(m=>{const its=items.map((x,i)=>[x,i]).filter(([x])=>x.m===m);return `<div class="mpm"><div class="row between"><b>${esc(m)}</b><button class="btn sm quiet" data-a="mpadd" data-m="${esc(m)}">+ Add</button></div>${its.map(([x,i])=>`<div class="fitem"><div class="nm">${esc(x.n)}<div class="sub">${x.s} × ${esc(x.u)} · ${fmt(x.k*x.s)} kcal</div></div><button class="btn sm quiet" data-a="mprm" data-i="${i}" aria-label="Remove">${ic('x')}</button></div>`).join('')}</div>`}).join('')}
 <div class="grid2" style="margin-top:12px"><button class="btn" data-a="mpcopy">Copy to every day</button><button class="btn" data-a="mplog">Log ${DAYNAME[dn]} to today</button></div>
 <button class="btn pri block" style="margin-top:8px" data-a="grocery">${ic('cart')} Grocery list</button>`)}
function mpPicker(m){sheet('Add to '+m+' · '+DAYNAME[ORDER[mpDay]],`<input id="mpQ" placeholder="Search foods" autocomplete="off"><div id="mpR" class="sres" style="margin-top:8px"></div>`,()=>{const draw=()=>{const q=$('mpQ').value.trim().toLowerCase();const L=allFoods().filter(f=>!q||f.n.toLowerCase().includes(q)).slice(0,40);
  $('mpR').innerHTML=L.map(f=>`<button class="fr" data-a="mppick" data-i="${allFoods().indexOf(f)}" data-m="${esc(m)}"><span><b>${esc(f.n)}</b><div class="sub">${esc(f.a)} ${esc(f.u)} · ${fmt(f.k)} kcal · P ${r1(f.p)}</div></span>${ic('chev')}</button>`).join('')};$('mpQ').oninput=draw;draw()})}
function groceryList(){const mp=mpWeek(),agg={};ORDER.forEach(d=>(mp[d]||[]).forEach(x=>{const k=x.n+'|'+x.u;agg[k]=agg[k]||{n:x.n,u:x.u,a:x.a,s:0};agg[k].s+=x.s}));
 const L=Object.values(agg).sort((a,b)=>a.n.localeCompare(b.n));const got=ST().groceryGot||{};
 const txt=L.map(x=>`- ${x.n}: ${r1(x.s*(num(x.a)||1))} ${x.u}`).join('\n');
 sheet('Grocery list',L.length?`<p class="mute small" style="margin-top:0">Everything in this week's meal plan, added up.</p><ul class="list">${L.map(x=>`<li><label class="row grow" style="gap:10px"><input type="checkbox" data-gro="${esc(x.n+'|'+x.u)}" ${got[x.n+'|'+x.u]?'checked':''}><span class="nm ${got[x.n+'|'+x.u]?'mute':''}"><b>${esc(x.n)}</b><div class="sub">${r1(x.s*(num(x.a)||1))} ${esc(x.u)}</div></span></label></li>`).join('')}</ul>
 <div class="grid2" style="margin-top:10px"><button class="btn" data-a="grocopy">Copy as text</button><button class="btn" data-a="groclear">Uncheck all</button></div>`:'<div class="empty">Your meal plan is empty. Add foods to the planner first.</div>');groceryList.txt=txt}

/* ---------- fasting timer ---------- */
function fastCard(){const f=ST().fast,goal=ST().fastGoal||16;const hist=Object.values(S.fasts||{}).sort((a,b)=>b.start-a.start).slice(0,5);
 if(f){const h=(Date.now()-f.start)/36e5,pct=Math.min(1,h/f.goal);const R=46,C=2*Math.PI*R;
  return `<div class="card" id="fastCard"><div class="hd"><h3>Fasting</h3><span class="tag red">${f.goal} h goal</span></div><div class="row" style="gap:16px;flex-wrap:nowrap">
  <svg viewBox="0 0 110 110" width="110" height="110"><circle cx="55" cy="55" r="${R}" fill="none" style="stroke:var(--card2)" stroke-width="9"/><circle cx="55" cy="55" r="${R}" fill="none" style="stroke:var(--red)" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}" transform="rotate(-90 55 55)"/></svg>
  <div class="grow"><div class="big-num" style="font-size:30px;font-weight:700" id="fastT">${mmss((Date.now()-f.start)/1000)}</div><div class="mute small">${pct>=1?'Goal reached. End whenever you like.':'Ends '+new Date(f.start+f.goal*36e5).toLocaleTimeString(undefined,{weekday:'short',hour:'numeric',minute:'2-digit'})}</div>
  <button class="btn sm pri" style="margin-top:8px" data-a="fastend">End fast</button></div></div></div>`}
 return `<div class="card" id="fastCard"><div class="hd"><h3>Fasting</h3><button class="info" data-a="fastinfo" aria-label="About fasting">?</button></div>
 <div class="row" style="gap:6px">${[12,14,16,18,20].map(h=>`<button class="chip ${goal===h?'on':''}" data-a="fastgoal" data-v="${h}">${h}h</button>`).join('')}</div>
 <button class="btn block" style="margin-top:10px" data-a="faststart">Start a ${goal}-hour fast</button>
 ${hist.length?`<div class="mute tiny" style="margin-top:10px">Recent: ${hist.map(x=>r1((x.end-x.start)/36e5)+'h').join(' · ')}</div>`:''}
 <p class="mute tiny" style="margin:8px 0 0">Optional. Fasting is just a way to time meals; total calories and protein matter most.</p></div>`}

/* ---------- weekly report card ---------- */
function weekReport(mon){const sun=addDays(mon,6),prevMon=addDays(mon,-7),inW=(d,a,b)=>d>=a&&d<=b;
 const sess=Object.values(S.sessions).filter(s=>inW(s.date,mon,sun)&&doneSets(s)),prevS=Object.values(S.sessions).filter(s=>inW(s.date,prevMon,addDays(mon,-1))&&doneSets(s));
 const planned=ORDER.filter(k=>planDay(k)).length||3;const vol=sess.reduce((a,s)=>a+volume(s),0),pvol=prevS.reduce((a,s)=>a+volume(s),0);
 const days=Array.from({length:7},(_,i)=>addDays(mon,i)),logged=days.filter(d=>(dayRec(d).items||[]).length);const T=tgt(mon);
 const kc=logged.map(d=>dayRec(d).items.reduce((a,x)=>a+num(x.k),0)),avgK=kc.length?kc.reduce((a,b)=>a+b,0)/kc.length:0;
 const pHit=logged.filter(d=>dayRec(d).items.reduce((a,x)=>a+num(x.p),0)>=T.p*.9).length;
 const wl=weighList(),a1=avg7(wl,sun),a0=avg7(wl,addDays(mon,-1));const dW=a1&&a0?a1-a0:null;
 const km=Object.values(S.runs).filter(r=>inW(r.date,mon,sun)).reduce((a,r)=>a+num(r.km),0);
 const grade=x=>Math.max(0,Math.min(1,x||0));
 const train=Math.min(1,sess.length/planned),food=logged.length?Math.min(1,logged.length/7*.4+pHit/7*.6):0,cal=avgK&&T.k?Math.max(0,1-Math.abs(avgK-T.k)/T.k*2.5):0;
 const goal=(S.profile||{}).goal;let wScore=.7;if(dW!=null){const u=U()==='kg'?1:2.2046;if(goal==='lose')wScore=dW<0?(dW>-1*u?1:.8):dW<.2*u?.6:.3;else if(goal==='build')wScore=dW>0?(dW<.5*u?1:.7):.5;else wScore=Math.abs(dW)<.5*u?1:dW<0?.9:.6}
 const overall=(train*.4+food*.25+cal*.15+wScore*.2);
 const tips=[];if(train<.75)tips.push(`You trained ${sess.length} of ${planned} planned days. Book your sessions like appointments this week.`);
 if(pHit<4)tips.push(`Protein target hit on ${pHit} days. Add one high-protein snack a day (Greek yogurt, a shake, eggs).`);
 if(logged.length<5)tips.push(`Food logged on ${logged.length} days. Even rough logs keep your weekly targets accurate.`);
 if(cal<.6&&avgK)tips.push(`Average ${fmt(avgK)} kcal vs your ${fmt(T.k)} target. Aim to land within about 10%.`);
 if(!tips.length)tips.push('Good week. Keep the same routine and try to add a rep or a little weight on one lift.');
 return{mon,sun,sess,planned,vol,pvol,logged,avgK,T,pHit,dW,km,g:{overall:grade(overall),train:grade(train),food:grade(food),cal:grade(cal),weight:dW==null?null:grade(wScore)},tips}}
function miniRing(x,txt,cls=''){const r=15,C=2*Math.PI*r;return `<span class="mring ${cls}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="${r}" fill="none" stroke="var(--card3)" stroke-width="4"/>${x==null?'':`<circle cx="18" cy="18" r="${r}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-x)}" transform="rotate(-90 18 18)"/>`}</svg><b>${txt}</b></span>`}
function reportHTML(R){const u=U();return `<div class="rc-top">${miniRing(R.planned?Math.min(1,R.sess.length/R.planned):0,`${R.sess.length}/${R.planned}`,'big rc-grade')}<div><b>Week of ${esc(nice(R.mon))}</b><div class="mute small">Workouts done this week</div></div></div>
 <div class="rc-grid">${[['Training',R.g.train,`${R.sess.length}/${R.planned} workouts · ${fmt(R.vol)} ${u}${R.pvol?` (${R.vol>=R.pvol?'+':''}${Math.round((R.vol-R.pvol)/R.pvol*100)}%)`:''}`],['Food logging',R.g.food,`${R.logged.length}/7 days · protein hit ${R.pHit} days`],['Calories',R.g.cal,R.avgK?`${fmt(R.avgK)} avg vs ${fmt(R.T.k)}`:'No food logged'],['Weight trend',R.g.weight,R.dW==null?'Weigh in more often':`${R.dW>0?'+':''}${r1(R.dW)} ${u} (7-day average)`]].map(([n,g,s])=>`<div class="rc-row">${miniRing(g,g==null?'–':Math.round(g*100)+'')}<span><b>${n}</b><div class="mute small">${s}</div></span></div>`).join('')}</div>
 ${R.km?`<p class="mute small">Also: ${r1(R.km)} km walked, run or ridden.</p>`:''}<h3>For next week</h3><ul class="cues">${R.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`}
function reportSheet(off=1){const mon=addDays(monOf(today()),-7*off);sheet('Weekly report card',reportHTML(weekReport(mon))+`<div class="grid2" style="margin-top:12px"><button class="btn" data-a="rcweek" data-i="${off+1}">Earlier week</button><button class="btn" data-a="rcweek" data-i="${Math.max(0,off-1)}" ${off?'':'disabled'}>${off===1?'This week so far':'Later week'}</button></div>`)}

/* ---------- placing the new cards ---------- */
AFTER.renderTrain=()=>{const add=document.querySelector('#wAddName');if(add){const c=add.closest('.card');c&&c.insertAdjacentHTML('beforebegin',`<div class="grid2" style="margin-bottom:12px"><button class="btn" data-a="tpl">${ic('copy')} Templates</button><button class="btn" data-a="iv">${ic('clock')} Interval timer</button></div>`)}};
AFTER.renderCardio=()=>{if(gps)return;const v=$('v-cardio');const cards=v.querySelectorAll(':scope > .card');const at=cards[1]||cards[0];if(at)at.insertAdjacentHTML('afterend',runPlanCard()+`<button class="btn block" style="margin-bottom:12px" data-a="iv">${ic('clock')} Interval timer</button>`)};
AFTER.renderFood=()=>{const v=$('v-food');const first=[...v.querySelectorAll('.card')].find(c=>/Water/.test(c.querySelector('h3')?.textContent||''));
 const html=`<div class="grid2" style="margin-bottom:12px"><button class="btn" data-a="scan">${ic('barcode')} Scan barcode</button><button class="btn" data-a="mealplan">${ic('cal')} Meal planner</button></div>`+fastCard();
 if(first)first.insertAdjacentHTML('afterend',html);else v.insertAdjacentHTML('beforeend',html);
 clearInterval(AFTER.fi);if(ST().fast)AFTER.fi=setInterval(()=>{const t=$('fastT');if(!t){clearInterval(AFTER.fi);return}t.textContent=mmss((Date.now()-ST().fast.start)/1000)},1000)};
AFTER.renderProgress=()=>{const v=$('v-progress');const k=v.querySelector('.kpis');if(ST().start&&ST().start>addDays(monOf(today()),-1))return;const R=weekReport(addDays(monOf(today()),-7));
 const html=`<div class="card rc-mini" data-a="report">${miniRing(R.planned?Math.min(1,R.sess.length/R.planned):0,`${R.sess.length}/${R.planned}`,'rc-grade')}<div class="grow"><b>Last week's report card</b><div class="mute small">${R.sess.length}/${R.planned} workouts · protein ${R.pHit}/7 days</div></div>${ic('chev')}</div>`;
 if(k)k.insertAdjacentHTML('afterend',html);else v.insertAdjacentHTML('afterbegin',html)};
AFTER.renderToday=()=>{checkBadges()};

function XC(b){const i=+b.dataset.i;return{
 scan:()=>barcodeSheet(),bclookup:()=>lookupCode($('bcCode').value),bclog:bcLog,
 tpl:tplSheet,tplsave:()=>promptName('Name this template',cur.name||'My workout',n=>{const T=ST().tpls||(ST().tpls=[]);T.push({name:n,ex:cur.ex.map(e=>({n:e.n,t:e.t,c:e.c,alt:e.alt,s:e.sets.filter(x=>!x.wu).length}))});save();toast('Template saved');tplSheet()}),
 tplload:()=>{const t=(ST().tpls||[])[i];if(!t)return;if(cur.ex.some(e=>e.sets.some(s=>s.d))&&!b.dataset.c){b.dataset.c=1;b.textContent='Replace?';return}
  cur.name=t.name;cur.ex=t.ex.map(e=>({n:e.n,t:e.t,c:e.c,alt:e.alt,sets:Array.from({length:e.s||3},()=>({w:'',r:'',d:0}))}));persist();closeSheet();renderTrain(1);toast('Loaded '+esc(t.name))},
 tpldel:()=>{ST().tpls.splice(i,1);save();tplSheet()},
 progsave:()=>promptName('Name this program',tplName((ST().plan||{}).tpl),n=>{const P=ST().programs||(ST().programs=[]);P.push({name:n,plan:JSON.parse(JSON.stringify(ST().plan))});save();toast('Program saved');tplSheet()}),
 progload:()=>{const p=(ST().programs||[])[i];if(!p)return;if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap to confirm';return}ST().plan=JSON.parse(JSON.stringify(p.plan));save();closeSheet();renderTrain();toast('Now using '+esc(p.name))},
 progdel:()=>{ST().programs.splice(i,1);save();tplSheet()},
 pnok:()=>{const v=$('pnIn').value.trim();if(!v)return;const cb=promptName.cb;promptName.cb=null;cb&&cb(v)},
 iv:ivSheet,ivgo:()=>{const p=IV_PRESETS[i];ivStart(ivPlan(p[1]),p[0])},
 ivcustom:()=>{const c={warm:num($('ivW').value),work:Math.max(5,num($('ivK').value)),rest:num($('ivR').value),rounds:clamp(Math.round(num($('ivN').value))||1,1,99),cool:num($('ivC').value)};ST().ivCustom=c;save();ivStart(ivPlan(c),'Custom intervals')},
 ivstop:()=>ivStop(),ivskip:()=>ivNext(1),ivprev:()=>ivNext(-1),
 ivpause:()=>{if(!iv)return;if(iv.paused){iv.end+=Date.now()-iv.paused;iv.paused=0;$('ivPP').innerHTML=ic('pause')+' Pause'}else{iv.paused=Date.now();$('ivPP').innerHTML=ic('play')+' Resume';try{speechSynthesis.cancel()}catch(e){}}},
 rpstart:()=>{ST().runplan={plan:b.dataset.t,done:{},start:today()};save();renderCardio();toast(RUNPLANS[b.dataset.t].name+' started')},
 rpgo:()=>{const rp=ST().runplan,P=RUNPLANS[rp.plan],w=+b.dataset.w,d=+b.dataset.d;const steps=rpSession(P.weeks[w]).map(([t,s])=>[t==='run'?'Run':'Walk',s,t]);let r=0;steps.forEach(s=>{if(s[2]==='run')s[3]=++r});
  ivStart(steps,`${P.name} · W${w+1} R${d+1}`,()=>{rp.done[w+'_'+d]=today();save();if(view==='cardio')renderCardio();checkBadges()})},
 rpdone:()=>{const rp=ST().runplan;rp.done[b.dataset.w+'_'+b.dataset.d]=today();save();renderCardio();checkBadges()},
 rpquit:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to end';return}delete ST().runplan;save();renderCardio()},
 mealplan:()=>{mpDay=(new Date().getDay()+6)%7;mealPlanSheet()},mpday:()=>{mpDay=i;mealPlanSheet()},mpadd:()=>mpPicker(b.dataset.m),
 mppick:()=>{const f=allFoods()[i];if(!f)return;const mp=mpWeek(),d=ORDER[mpDay];(mp[d]=mp[d]||[]).push({n:f.n,a:f.a,u:f.u,k:f.k,p:f.p,c:f.c,f:f.f,s:1,m:b.dataset.m});save();mealPlanSheet()},
 mprm:()=>{const mp=mpWeek(),d=ORDER[mpDay];mp[d].splice(i,1);save();mealPlanSheet()},
 mpcopy:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Replace all days?';return}const mp=mpWeek(),src=mp[ORDER[mpDay]]||[];ORDER.forEach(d=>mp[d]=JSON.parse(JSON.stringify(src)));save();mealPlanSheet();toast('Copied to every day')},
 mplog:()=>{const its=mpWeek()[ORDER[mpDay]]||[];if(!its.length){toast('Nothing planned for that day');return}setDay(fDate,d=>its.forEach(x=>d.items.push({n:x.n,q:(x.s!==1?x.s+' × ':'')+x.a+' '+x.u,m:x.m,k:Math.round(x.k*x.s),p:r1(x.p*x.s),c:r1(x.c*x.s),f:r1(x.f*x.s)})));closeSheet();renderFood();toast('Logged '+its.length+' items')},
 grocery:groceryList,grocopy:async()=>{try{await navigator.clipboard.writeText('Grocery list\n'+groceryList.txt);toast('Copied')}catch(e){toast('Could not copy on this device')}},
 groclear:()=>{ST().groceryGot={};save();groceryList()},
 fastgoal:()=>{ST().fastGoal=+b.dataset.v;save();renderFood()},faststart:()=>{ST().fast={start:Date.now(),goal:ST().fastGoal||16};save();renderFood();toast('Fast started')},
 fastend:()=>{const f=ST().fast;if(!f)return;const id=uid();S.fasts[id]={id,start:f.start,end:Date.now(),goal:f.goal};delete ST().fast;save();renderFood();toast('Fast ended: '+r1((Date.now()-f.start)/36e5)+' hours');checkBadges()},
 fastinfo:()=>sheet('About fasting',`<p class="art">Intermittent fasting means eating within a set window, like 8 hours, and not eating for the rest of the day. In trials that compare it with eating at any time, weight loss is about the same once calories are similar. Some people like it because it makes eating simpler. The hours themselves do not burn extra fat.</p><p class="art"><b>Skip fasting</b> if you are pregnant or breastfeeding, have diabetes or take blood sugar medication, have a history of disordered eating, or are under 18, unless your doctor says it is fine.</p>${srcHTML(['lowe','cochraneIF'])}`),
 report:()=>reportSheet(1),rcweek:()=>reportSheet(i)}}
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.gro!=null){const g=ST().groceryGot||(ST().groceryGot={});g[t.dataset.gro]=t.checked;save();t.closest('label').querySelector('.nm').classList.toggle('mute',t.checked)}});

/* ---------- rest timer and interval alerts ---------- */
async function notify(title,body,tag){try{if(!ST().notify||!('Notification' in window)||Notification.permission!=='granted')return false;const reg=await navigator.serviceWorker?.getRegistration();
 const o={body,tag,renotify:true,icon:'icons/icon-192.png',badge:'icons/icon-192.png',vibrate:[200,100,200],silent:false};if(reg)await reg.showNotification(title,o);else new Notification(title,o);return true}catch(e){return false}}
function restDone(){const t=$('timer');if(t){t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}
 if(ST().sound!==false){setTimeout(beep,350);setTimeout(beep,700)}if(ST().voice!==false&&!document.hidden)say('Rest over. Next set');
 if(document.hidden)notify('Rest is over','Time for your next set.','rest')}
let hiddenAt=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden){hiddenAt=Date.now();return}
 // back in the app: if a rest ended while away, say so
 try{if(typeof tEnd!=='undefined'&&tEnd&&Date.now()>tEnd&&tEnd>hiddenAt&&$('timer').classList.contains('on')){const ago=Math.round((Date.now()-tEnd)/1000);toast(`Rest ended ${ago<60?ago+' s':Math.round(ago/60)+' min'} ago. Next set!`,3500);buzz([200,100,200])}}catch(e){}});
async function enableNotify(on){if(!on){ST().notify=false;save();return true}
 if(!('Notification' in window)){toast(navigator.standalone===false||!matchMedia('(display-mode: standalone)').matches?'Add Evenfold to your Home Screen first, then turn this on.':'Notifications are not supported here.',4000);return false}
 const p=Notification.permission==='granted'?'granted':await Notification.requestPermission();if(p!=='granted'){toast('Notifications are blocked. Allow them in your phone settings for Evenfold.',4000);return false}
 ST().notify=true;save();notify('Notifications are on','You will get a ping when your rest is over.','test');return true}

/* ---------- error log and "Report a problem" (stays on device; nothing is sent anywhere) ---------- */
const ERRK='recomp.errors';
function logErr(e,where){try{const L=JSON.parse(localStorage.getItem(ERRK)||'[]');const msg=String(e&&(e.message||e.reason&&e.reason.message||e.reason)||e).slice(0,300);
 const st=String(e&&(e.stack||e.error&&e.error.stack||e.reason&&e.reason.stack)||'').split('\n').slice(0,4).join(' | ').replace(/https?:\/\/[^\s)]+\//g,'').slice(0,400);
 if(L.length&&L[L.length-1].m===msg){L[L.length-1].n=(L[L.length-1].n||1)+1;L[L.length-1].t=Date.now()}else L.push({t:Date.now(),m:msg,s:st,v:typeof VERSION!=='undefined'?VERSION:'',w:where||(typeof view!=='undefined'?view:'')});
 localStorage.setItem(ERRK,JSON.stringify(L.slice(-40)))}catch(x){}}
window.addEventListener('error',e=>{if(e.filename&&!/\/(js\/|index|sw)/.test(e.filename)&&!e.error)return;logErr(e.error||e)});
window.addEventListener('unhandledrejection',e=>logErr(e.reason||e));
function reportText(note){const L=JSON.parse(localStorage.getItem(ERRK)||'[]');
 return `Evenfold problem report\nVersion: ${VERSION}\nDevice: ${navigator.userAgent}\nInstalled: ${matchMedia('(display-mode: standalone)').matches||navigator.standalone?'yes':'no'}\nScreen: ${innerWidth}x${innerHeight}\n\nWhat happened:\n${note||'(not filled in)'}\n\nRecent errors (${L.length}):\n${L.slice(-15).map(x=>`${new Date(x.t).toISOString()} [v${x.v} ${x.w}] ${x.m}${x.n>1?' ×'+x.n:''}\n   ${x.s}`).join('\n')||'none'}\n\n(No workouts, food, weights, photos or names are included.)`}
function reportSheet2(){const L=JSON.parse(localStorage.getItem(ERRK)||'[]');
 sheet('Report a problem',`<p class="mute small" style="margin-top:0">The app keeps a private log of errors on this phone. ${L.length?`It has caught <b>${L.length}</b> recently.`:'It has not caught any errors.'} Your report includes the app version, your device type and that log. It never includes your workouts, food, weight, photos or name.</p>
 <textarea id="rpNote" rows="4" placeholder="What were you doing, and what went wrong?"></textarea>
 <div class="grid2" style="margin-top:10px"><button class="btn" data-a="rpcopy">Copy report</button><button class="btn pri" data-a="rpshare">Share report</button></div>
 <details style="margin-top:12px"><summary class="mute small">See exactly what is shared</summary><pre class="rpre" id="rpPre"></pre></details>
 ${L.length?'<button class="btn sm quiet block" style="margin-top:8px" data-a="rpclear">Clear the error log</button>':''}`,()=>{const up=()=>$('rpPre').textContent=reportText($('rpNote').value.trim());$('rpNote').oninput=up;up()})}
AFTER.renderMore2=()=>{};
(function(){const o=AFTER.renderMore;AFTER.renderMore=(...a)=>{o&&o(...a);const bk=[...document.querySelectorAll('#v-more .card')].find(c=>c.querySelector('h3')?.textContent==='Backup and data');
 if(bk)bk.insertAdjacentHTML('afterend',`<div class="card"><div class="hd"><h3>Help</h3></div><button class="btn block" data-a="report2">${ic('bug')} Report a problem</button><p class="mute tiny" style="margin:8px 0 0">Every tip and number in the app links to its source. Look for "Source" or "Sources" under tips and in Learn.</p></div>`)}})();
function XD(b){return{report2:reportSheet2,
 rpcopy:async()=>{try{await navigator.clipboard.writeText(reportText($('rpNote').value.trim()));toast('Report copied')}catch(e){toast('Could not copy on this device')}},
 rpshare:async()=>{const t=reportText($('rpNote').value.trim());try{if(navigator.share)await navigator.share({title:'Evenfold problem report',text:t});else{await navigator.clipboard.writeText(t);toast('Report copied')}}catch(e){}},
 rpclear:()=>{localStorage.removeItem(ERRK);closeSheet();toast('Error log cleared')}}}

/* ================= split builder ================= */
let SB=null;
const SB_FULL={mon:'Monday',tue:'Tuesday',wed:'Wednesday',thu:'Thursday',fri:'Friday',sat:'Saturday',sun:'Sunday'};
const SB_NAMES=['Push','Pull','Legs','Upper','Lower','Full body','Chest','Back','Shoulders','Arms','Chest and back','Glutes and hamstrings'];
const SB_KEYS=[[/full/i,['Quads','Chest','Back','Hamstrings','Shoulders','Abs']],[/upper/i,['Chest','Back','Shoulders','Back','Biceps','Triceps']],[/lower|leg/i,['Quads','Hamstrings','Glutes','Quads','Calves','Abs']],
 [/push/i,['Chest','Chest','Shoulders','Shoulders','Triceps','Triceps']],[/pull/i,['Back','Back','Back','Shoulders','Biceps','Biceps']],[/chest/i,['Chest','Chest','Chest']],[/back/i,['Back','Back','Back']],
 [/shoulder|delt/i,['Shoulders','Shoulders','Shoulders']],[/arm/i,['Biceps','Triceps','Biceps','Triceps']],[/bicep/i,['Biceps','Biceps']],[/tricep/i,['Triceps','Triceps']],[/glute/i,['Glutes','Glutes']],[/ham/i,['Hamstrings','Hamstrings']],
 [/quad/i,['Quads','Quads']],[/calf|calves/i,['Calves']],[/abs|core/i,['Abs','Abs']]];
const sbEquip=()=>SB&&SB.target==='ob'?ob.p.equip:(S.profile&&S.profile.equip)||'gym';
const sbOK=e=>sbEquip()!=='db'||e.eq!=='gym';
const sbDef=e=>({id:e.id,s:3,r:e.t==='C'?'6–10':'10–15'});
function splitSummary(c){const d=ORDER.filter(k=>c.days&&c.days[k]);return d.length+' days: '+d.map(k=>c.days[k].name).join(', ')}
function openSplit(target){
 const src=target==='ob'?(ob.p.custom&&ob.p.custom.days):(ST().plan&&ST().plan.days);
 SB={target,days:src?JSON.parse(JSON.stringify(src)):{}};
 if(!Object.keys(SB.days).length)['mon','wed','fri'].forEach((k,i)=>SB.days[k]={name:'Day '+(i+1),focus:'',ex:[]});
 renderSplit()}
function sbCollect(){if(!SB)return;document.querySelectorAll('[data-sbn]').forEach(i=>{const d=SB.days[i.dataset.sbn];if(d)d.name=i.value.trim()||d.name});
 document.querySelectorAll('[data-sbs],[data-sbr]').forEach(i=>{const d=SB.days[i.dataset.d],e=d&&d.ex[+i.dataset.i];if(!e)return;if(i.dataset.sbs!=null)e.s=clamp(Math.round(num(i.value))||1,1,10);else e.r=i.value.trim()||e.r})}
function sbVolume(){const v={};for(const d of Object.values(SB.days))for(const e of d.ex){const m=EX[e.id]?EX[e.id].m:muscleOf(e.n||'');v[m]=(v[m]||0)+(+e.s||0)}return v}
function renderSplit(){const D=SB.days,on=ORDER.filter(k=>D[k]),v=sbVolume();
 const exName=e=>EX[e.id]?EX[e.id].n:e.n;
 const vol=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'].map(m=>{const n=v[m]||0;return `<span class="chip ${n>=10&&n<=20?'on':''}" title="${n} sets">${m} <b>${n}</b></span>`}).join('');
 sheet('Build my own split',`<p class="mute small" style="margin-top:0">Choose your training days, name each one, then add exercises. You can change all of it later in Settings.</p>
 <div class="f" style="font-size:13px;color:var(--mute);font-weight:600;margin:6px 0">Training days</div>
 <div class="sbdays">${ORDER.map(k=>`<button class="chip ${D[k]?'on':''}" data-a="sbday" data-d="${k}">${DAYNAME[k].slice(0,3)}</button>`).join('')}</div>
 <p class="mute tiny">${on.length} training day${on.length===1?'':'s'}.${on.length>=7?' Try to keep at least one full rest day a week.':on.length<2?' Two or more days a week works better for most people.':''}</p>
 ${on.map(k=>{const d=D[k];return `<div class="card sbcard"><div class="hd"><h3>${SB_FULL[k]}</h3><span class="mute small">${d.ex.length} exercise${d.ex.length===1?'':'s'}</span></div>
  <input data-sbn="${k}" value="${esc(d.name)}" aria-label="Name for ${DAYNAME[k]}" placeholder="Name this day">
  <div class="sbnames">${SB_NAMES.map(n=>`<button class="chip sm" data-a="sbname" data-d="${k}" data-n="${esc(n)}">${n}</button>`).join('')}</div>
  ${d.ex.length?`<ul class="list sblist">${d.ex.map((e,i)=>`<li><span class="nm">${esc(exName(e))}${!EX[e.id]?' <span class="mute tiny">custom</span>':''}</span>
   <label class="sbn"><input type="number" inputmode="numeric" data-sbs data-d="${k}" data-i="${i}" value="${e.s}" aria-label="Sets"><span>sets</span></label>
   <label class="sbn"><input data-sbr data-d="${k}" data-i="${i}" value="${esc(e.r)}" aria-label="Reps"><span>reps</span></label>
   <button class="btn sm quiet" data-a="sbup" data-d="${k}" data-i="${i}" aria-label="Move up" ${i?'':'disabled'}><span style="display:inline-flex;transform:rotate(-90deg)">${ic('chev')}</span></button>
   <button class="btn sm quiet" data-a="sbrm" data-d="${k}" data-i="${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>`:'<p class="mute small">No exercises yet. Add your own, or tap Suggest to fill this day based on its name.</p>'}
  <div class="grid2" style="margin-top:8px"><button class="btn" data-a="sbadd" data-d="${k}">Add exercise</button><button class="btn" data-a="sbfill" data-d="${k}">Suggest</button></div></div>`}).join('')}
 <div class="card"><div class="hd"><h3>Sets per muscle each week</h3></div><div class="sbvol">${vol}</div>
  <p class="mute small">About 10 to 20 hard sets per muscle a week is a good target for growth. Highlighted muscles are in that range. If you are new, fewer sets still work well.</p>${srcHTML(['schoenfeld17'])}</div>
 <details class="card"><summary><b>Tips for building a split</b></summary><ul class="tips">
  <li>Put the big lifts (squats, presses, rows, deadlift variations) first in the session while you are fresh.</li>
  <li>4 to 7 exercises per session is plenty. More than that and the last ones usually get sloppy.</li>
  <li>Hitting each muscle twice a week makes it easier to get enough weekly sets than once a week.</li>
  <li>Give a muscle about 48 hours before training it hard again.</li>
  <li>Use 6 to 10 reps for big lifts and 10 to 15 for smaller ones. Stop each set with 1 to 3 good reps left.</li></ul>${srcHTML(['freq','freq19','acsm','refalo'])}</details>
 <button class="btn pri block" style="margin-top:4px" data-a="sbsave">Save split</button>`)}
function sbPicker(k,q,m){SB.pick=k;const L=Object.values(EX).filter(sbOK).filter(e=>(!m||e.m===m)&&(!q||e.n.toLowerCase().includes(q.toLowerCase()))).sort((a,b)=>a.m===b.m?(a.t===b.t?0:a.t==='C'?-1:1):a.m<b.m?-1:1);
 const MS=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
 sheet('Add to '+(SB.days[k].name||DAYNAME[k]),`<input id="sbQ" placeholder="Search exercises" value="${esc(q||'')}" autocomplete="off">
 <div class="sbnames" style="margin-top:8px"><button class="chip sm ${!m?'on':''}" data-a="sbpm" data-m="">All</button>${MS.map(x=>`<button class="chip sm ${m===x?'on':''}" data-a="sbpm" data-m="${x}">${x}</button>`).join('')}</div>
 <ul class="list" style="margin-top:8px">${L.map(e=>`<li><span class="nm">${esc(e.n)}<div class="sub">${esc(e.m)} · ${e.t==='C'?'big lift':'isolation'}</div></span><button class="btn sm" data-a="sbpick" data-id="${e.id}">Add</button></li>`).join('')||'<li class="mute">No match.</li>'}</ul>
 <div class="card" style="margin-top:10px"><div class="hd"><h3>Not in the list?</h3></div><div class="row"><input id="sbCus" class="grow" style="width:auto" placeholder="Exercise name"><button class="btn" data-a="sbcus">Add</button></div></div>
 <button class="btn block" style="margin-top:8px" data-a="sbback">Back to my split</button>`,()=>{const i=$('sbQ');let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(()=>{sbPicker(k,i.value,SB.pm);const j=$('sbQ');j.focus();j.setSelectionRange(j.value.length,j.value.length)},250)}});SB.pm=m}
function sbFill(k){const d=SB.days[k],nm=d.name||'';let ms=[];for(const [re,m] of SB_KEYS)if(re.test(nm)){ms=m;break}
 if(!ms.length){toast('Name the day first, for example "Push" or "Chest and back"');return}
 if(/chest/i.test(nm)&&/back/i.test(nm))ms=['Chest','Back','Chest','Back','Chest','Back'];
 const used=new Set(d.ex.map(e=>e.id)),cnt={};
 for(const m of ms){if(d.ex.length>=7)break;const opts=Object.values(EX).filter(e=>e.m===m&&sbOK(e)&&!used.has(e.id)).sort((a,b)=>(a.t==='C'?0:1)-(b.t==='C'?0:1));
  const pick=(cnt[m]?opts.find(e=>e.t!=='C'):null)||opts[0];cnt[m]=(cnt[m]||0)+1;if(pick){d.ex.push(sbDef(pick));used.add(pick.id)}}
 renderSplit()}
function sbSave(){sbCollect();const D={};for(const k of ORDER)if(SB.days[k]&&SB.days[k].ex.length)D[k]={name:SB.days[k].name||DAYNAME[k],focus:SB.days[k].focus||'',fin:SB.days[k].fin||'',ex:SB.days[k].ex};
 if(!Object.keys(D).length){toast('Add at least one exercise to a day');return}
 if(SB.target==='ob'){ob.p.days='custom';ob.p.custom={days:D};SB=null;closeSheet();renderOnboarding();return}
 ST().plan={tpl:'custom',equip:(ST().plan||{}).equip||S.profile.equip,days:D};save();SB=null;closeSheet();renderMore();toast('Split saved')}
function splitPickSheet(){const curT=(ST().plan||{}).tpl;
 sheet('Change split',`<p class="mute small" style="margin-top:0">Pick a ready-made split or build your own. Your logged workouts stay as they are.</p>
 <button class="choice" data-a="progs"><b>Browse all ${PROGRAMS.length} free programs</b><span>Strength, muscle, home, calisthenics, short sessions, healthy aging and more.</span></button>
 ${TPL_ORDER.map(k=>`<button class="choice ${curT==k?'on':''}" data-a="sbpreset" data-k="${k}"><b>${esc(TEMPLATES[k].name)}</b><span>${esc(TEMPLATES[k].why)}</span></button>`).join('')}
 <button class="choice ${curT==='custom'?'on':''}" data-a="sbmine"><b>Build my own split</b><span>${curT==='custom'?'Edit your current split.':'Start from your current plan and change anything.'}</span></button>`)}
function XE(b){const k=b.dataset.d,i=+b.dataset.i;return{
 splitob:()=>{obCollect&&obCollect();openSplit('ob')},splitpick:splitPickSheet,sbmine:()=>openSplit('plan'),
 sbpreset:()=>{const t=isNaN(+b.dataset.k)?b.dataset.k:+b.dataset.k;if(!b.dataset.c){b.dataset.c=1;b.querySelector('b').textContent='Tap again to switch to '+TEMPLATES[t].name;return}
  ST().plan=buildPlan(t,(ST().plan||{}).equip||S.profile.equip);save();closeSheet();renderMore();toast('Split changed')},
 sbday:()=>{sbCollect();if(SB.days[k])delete SB.days[k];else SB.days[k]={name:'',focus:'',ex:[]};renderSplit()},
 sbname:()=>{sbCollect();SB.days[k].name=b.dataset.n;renderSplit()},
 sbrm:()=>{sbCollect();SB.days[k].ex.splice(i,1);renderSplit()},
 sbup:()=>{sbCollect();const a=SB.days[k].ex;if(i>0)[a[i-1],a[i]]=[a[i],a[i-1]];renderSplit()},
 sbadd:()=>{sbCollect();sbPicker(k,'','')},sbfill:()=>{sbCollect();sbFill(k)},
 sbpm:()=>sbPicker(SB.pick,$('sbQ').value,b.dataset.m),
 sbpick:()=>{const e=EX[b.dataset.id];SB.days[SB.pick].ex.push(sbDef(e));toast('Added '+e.n)},
 sbcus:()=>{const n=$('sbCus').value.trim();if(!n)return;SB.days[SB.pick].ex.push({id:null,n,s:3,r:'8–12'});renderSplit()},
 sbback:renderSplit,sbsave:sbSave}}

/* ================= guided tour ================= */
const TOURK='recomp.tour';
const TOUR=[
 {v:'today',t:'Welcome to Evenfold',x:'A quick tour of the five tabs, about two minutes. Skip any time and replay it from Settings › Help and learning.'},
 {v:'today',q:'.ringwrap',t:'Your day, in two halves',x:'The left half fills as you train: sets done out of today\'s plan, or steps on a rest day. The right half fills as you eat: calories and protein against your targets. Fill both and the day is done.'},
 {v:'today',q:'.wcard',t:'Weigh in',x:'Weigh in the morning, after the bathroom, before food. Daily weight swings 1 to 2 kg with water and salt, so the app uses your 7-day average and adjusts your calories once a week, not every day.'},
 {v:'today',q:'.hdact a[href="#more"]',t:'Settings',x:'Units, targets, colours, rest timers, reminders and backups. Your data stays on this phone, so make a backup now and then.'},
 {v:'train',q:'.tabbar a[data-v=train]',t:'Train',x:'Today\'s workout from your plan. Tap the day pills to see other days of the week. Short on time or want something different? Build for me makes a workout from the muscles, time and equipment you pick.'},
 {v:'train',q:'#v-train [data-a=progs]',t:'Free programs',x:'Browse 77 free programs: gym splits, strength, muscle building, home and dumbbell plans, calisthenics, short sessions and healthy aging. Each one says who it suits, how to progress and the research behind it.'},
 {v:'train',q:'[data-a=exinfo]',t:'How to do each exercise',x:'Tap an exercise name for step-by-step cues, the muscles it works and the most common mistake. The three dots let you swap it if a machine is taken.'},
 {v:'train',q:'.set',t:'Log a set',x:'The grey numbers are your target: the weight and reps the app suggests from last time. Enter what you did and tick the set. The rest timer starts on its own.'},
 {v:'train',q:'.note',t:'How hard to push',x:'Most sets should end with 1 to 3 good reps left in the tank. That is enough to grow without wearing you down. Tap the ? to learn more.'},
 {v:'cardio',q:'.tabbar a[data-v=cardio]',t:'Cardio',x:'Record a walk, run or ride with GPS while the screen stays on, import a run from your watch as a GPX file, use the interval timer, or follow a beginner 5K plan.'},
 {v:'food',q:'.tabbar a[data-v=food]',t:'Food',x:'Log meals by search, barcode or a quick calorie entry. No scale? Use hand portions: a palm of protein, a cupped hand of carbs, a thumb of fats, a fist of vegetables. Aim for protein first, then calories.'},
 {v:'progress',q:'.ptabs',t:'Progress',x:'Body shows your weight trend and measurements. Strength shows your lifts, records and sets per muscle. Habits shows food, sleep, steps and challenges. Charts fill in as you log.'},
 {v:'today',q:'.info',t:'The ? buttons',x:'Any time you see a small ?, tap it for a plain explanation, with sources where it matters.'},
 {v:'today',t:'You are set',x:'Start with your next workout and log your food today. Small steps add up. You can replay this tour in Settings › Help and learning.'}];
let tourI=-1;
function startTour(){tourI=0;closeSheet();tourShow()}
function tourEnd(){tourI=-1;localStorage.setItem(TOURK,'done');const o=$('tourO');o&&o.remove()}
function tourShow(){const st=TOUR[tourI];if(!st)return tourEnd();
 if(view!==st.v){location.hash='#'+st.v;route()}
 if(st.v==='train'&&/exinfo|\.set|\.note/.test(st.q||'')&&!document.querySelector('#v-train [data-a=exinfo]')){const k=ORDER.find(d=>planDay(d));if(k){wDate=addDays(monOf(wDate),ORDER.indexOf(k));wDay=k;renderTrain()}}
 setTimeout(()=>{let o=$('tourO');if(!o){o=document.createElement('div');o.id='tourO';o.setAttribute('role','dialog');o.setAttribute('aria-live','polite');document.body.appendChild(o)}
  const el=st.q?[...document.querySelectorAll(st.q)].find(e=>e.offsetParent!==null||e.closest('.tabbar')):null;
  if(el&&!el.closest('.tabbar'))el.scrollIntoView({block:'center'});
  setTimeout(()=>{const r=el?el.getBoundingClientRect():null,pad=6,W=innerWidth,H=innerHeight,bw=Math.min(340,W-32);
   const spot=r?`<div class="tspot" style="top:${r.top-pad}px;left:${r.left-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px"></div>`:'<div class="tspot tnone"></div>';
   let top,left=r?clamp(r.left+r.width/2-bw/2,16,W-bw-16):(W-bw)/2,below=r&&r.bottom+200<H;
   const box=`<div class="tbox" id="tBox" style="width:${bw}px;left:${left}px;${r?(below?`top:${r.bottom+pad+12}px`:`bottom:${H-r.top+pad+12}px`):'top:50%;transform:translateY(-50%)'}">
    <div class="thd"><span class="tiny mute">${tourI+1} of ${TOUR.length}</span><button class="icon-btn" data-a="tourskip" aria-label="Close tour">${ic('x')}</button></div>
    <h3>${esc(st.t)}</h3><p>${esc(st.x)}</p>
    <div class="row"><button class="btn sm quiet" data-a="tourskip">Skip tour</button><span class="grow"></span>${tourI?'<button class="btn sm" data-a="tourback">Back</button>':''}<button class="btn sm pri" data-a="tournext">${tourI===TOUR.length-1?'Done':'Next'}</button></div></div>`;
   o.innerHTML='<div class="tblock"></div>'+spot+box;$('tBox').querySelector('[data-a=tournext]').focus({preventScroll:true})},el&&!el.closest('.tabbar')?120:0)},view!==st.v?250:0)}
function XF(b){return{tournext:()=>{tourI++;tourShow()},tourback:()=>{tourI=Math.max(0,tourI-1);tourShow()},tourskip:tourEnd,tourstart:startTour}}
document.addEventListener('keydown',e=>{if(tourI>=0&&e.key==='Escape')tourEnd()});
addEventListener('resize',()=>{if(tourI>=0)tourShow()});
(function(){const o=AFTER.renderMore;AFTER.renderMore=(...a)=>{o&&o(...a);const h=[...document.querySelectorAll('#v-more .card')].find(c=>c.querySelector('h3')?.textContent==='Help');
 if(h){const bt=h.querySelector('[data-a=report2]');bt&&bt.insertAdjacentHTML('beforebegin',`<button class="btn block" style="margin-bottom:8px" data-a="tourstart">${ic('play')} Replay the app tour</button>`)}}})();

/* ================= progress tabs + hide empty ================= */
let ptab='body';
const PTABS={body:['Weight','Weekly check-in','Estimated calorie burn','Measurements','Progress photos','Recent weigh-ins'],strength:['Training consistency','Sets per muscle this week','Muscle readiness','Strength','Personal records','Rep ranges, last 4 weeks'],habits:['Nutrition trends','Sleep and steps, last 7 days']};
(function(){const o=AFTER.renderProgress;AFTER.renderProgress=(...a)=>{o&&o(...a);const v=$('v-progress');if(!v)return;
 const lifted=Object.values(S.sessions).some(s=>doneSets(s)),hab=Object.values(S.days).some(d=>num(d.steps)||num(d.sleep));
 const cards=[...v.querySelectorAll(':scope > .card, :scope > details.card')];const waiting=[];
 const tabOf=h=>Object.keys(PTABS).find(k=>PTABS[k].includes(h));
 for(const c of cards){const h=c.querySelector('h3')?.textContent.trim();if(c.classList.contains('wpast')){c.dataset.ptab='body';continue}if(c.classList.contains('chal')){c.dataset.ptab='habits';continue}
  const t=h&&tabOf(h);if(!t)continue;c.dataset.ptab=t;
  const empty=c.querySelector('.empty')||(PTABS.strength.includes(h)&&!lifted)||(h==='Sleep and steps, last 7 days'&&!hab);
  if(empty&&h!=='Progress photos'){c.dataset.empty=1;waiting.push([t,h])}}
 const nm={body:'Body',strength:'Strength',habits:'Habits'};
 const seg=`<div class="seg ptabs" role="tablist">${Object.keys(nm).map(k=>`<button role="tab" class="${ptab===k?'on':''}" data-a="ptab" data-t="${k}">${nm[k]}</button>`).join('')}</div>`;
 const kp=v.querySelector('.kpis');if(kp&&!num(ST().goal)){const ks=kp.querySelectorAll('.kpi');[...ks].slice(2).forEach(x=>x.remove());kp.insertAdjacentHTML('beforeend',`<button class="kpi kgoal" data-a="setgoal"><b>${ic('star')} Set a goal weight</b><span>See how far you have to go and when you will get there.</span></button>`)}
 const anchor=v.querySelector('.rc-mini')||v.querySelector('.kpis');anchor.insertAdjacentHTML('afterend',seg);
 const short={'Sets per muscle this week':'Sets per muscle','Rep ranges, last 4 weeks':'Rep ranges','Sleep and steps, last 7 days':'Sleep and steps','Estimated calorie burn':'Calorie burn'};
 const w=waiting.filter(x=>x[0]===ptab);
 v.querySelectorAll('[data-ptab]').forEach(c=>{c.hidden=c.dataset.ptab!==ptab||!!c.dataset.empty});
 const msg={strength:'Log your first workout and these fill in.',habits:'Log steps or sleep on the Food tab and these fill in.',body:'Keep weighing in and logging and these fill in.'};
 if(w.length)v.insertAdjacentHTML('beforeend',`<div class="card soon"><div class="hd"><h3>Coming soon</h3></div><p class="mute small" style="margin-top:0">${msg[ptab]}</p><div class="sbvol">${w.map(x=>`<span class="chip">${esc(short[x[1]]||x[1])}</span>`).join('')}</div></div>`)}})();
function XG(b){return{ptab:()=>{ptab=b.dataset.t;renderProgress()}}}

/* ================= hand portions ================= */
const HAND_WORD={palm:'Palm',cup:'Cupped hand',thumb:'Thumb',fist:'Fist'};
const HAND_IC={
 palm:'<svg viewBox="0 0 32 32" class="hic" fill="currentColor"><rect x="8" y="14" width="16.5" height="14.5" rx="5.5"/><rect x="8" y="5.5" width="3.8" height="13" rx="1.9"/><rect x="12.6" y="3" width="3.8" height="14" rx="1.9"/><rect x="17.2" y="4" width="3.8" height="13" rx="1.9"/><rect x="21.6" y="7" width="3.4" height="11" rx="1.7"/><rect x="2" y="16" width="10" height="3.6" rx="1.8" transform="rotate(-38 7 17.8)"/></svg>',
 cup:'<svg viewBox="0 0 32 32" class="hic"><path d="M4 14h24c0 7-5 12-12 12S4 21 4 14z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 11c1.2-1.6 3.2-2.5 6-2.5s4.8.9 6 2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
 thumb:'<svg viewBox="0 0 32 32" class="hic" fill="currentColor" fill-rule="evenodd"><path d="M16 3a4 4 0 0 1 4 4v20a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V7a4 4 0 0 1 4-4zm-1.6 4.2a1.6 1.6 0 0 1 3.2 0v2.6a1 1 0 0 1-1 1h-1.2a1 1 0 0 1-1-1z"/></svg>',
 fist:'<svg viewBox="0 0 32 32" class="hic" fill="currentColor" fill-rule="evenodd"><path d="M12 7h8a7 7 0 0 1 7 7v6a7 7 0 0 1-7 7h-8a7 7 0 0 1-7-7v-6a7 7 0 0 1 7-7zm-.9 2.5v5.5h1.8V9.5zm4 0v5.5h1.8V9.5zm4 0v5.5h1.8V9.5zM8 17.2v1.8h6v-1.8z"/></svg>'};
function handPer(){const sx=S.profile&&S.profile.sex,f=sx==='f',x=sx==='x',h=(a,b)=>x?(a+b)/2:f?a:b;return{
 palm:{n:'Palm of protein',lbl:'palms',what:'protein',k:h(130,145),p:h(22,24),c:2,f:h(4,4.5)},
 cup:{n:'Cupped hand of carbs',lbl:'cupped hands',what:'carbs',k:h(110,120),p:3,c:h(22,25),f:1},
 thumb:{n:'Thumb of fats',lbl:'thumbs',what:'fats',k:h(90,100),p:2,c:2,f:h(8,9)},
 fist:{n:'Fist of vegetables',lbl:'fists',what:'veggies',k:25,p:1.5,c:5,f:0}}}
function handTargets(T){const H=handPer(),palm=Math.max(2,Math.round(T.p/H.palm.p)),cup=Math.max(0,Math.round((T.c-palm*2)/H.cup.c)),thumb=Math.max(1,Math.round((T.f-palm*H.palm.f-cup)/H.thumb.f));return{palm,cup,thumb,fist:Math.max(4,palm)}}
function handEaten(items){const H=handPer(),t={p:0,c:0,f:0},fist=items.filter(x=>x.n===H.fist.n).length;items.forEach(x=>{t.p+=num(x.p);t.c+=num(x.c);t.f+=num(x.f)});
 return{palm:t.p/H.palm.p,cup:t.c/H.cup.c,thumb:t.f/H.thumb.f,fist}}
function handCardHTML(){const T=tgt(fDate),H=handPer(),items=dayRec(fDate).items||[],tg=handTargets(T),e=handEaten(items),on=!!ST().hands;
 return `<div class="card hands"><div class="hd"><h3>${on?'Your day in hand portions':'No scale? Use your hand'}</h3>${I('hands')}</div>
 ${on?'':`<p class="mute small" style="margin-top:0">Tap to log one portion to ${esc(nowMeal())}. Your hand grows with your body, so portions scale to you.</p>`}
 <div class="hgrid">${['palm','cup','thumb','fist'].map(k=>`<button class="hbtn" data-a="hand" data-k="${k}"><em class="hword">${HAND_WORD[k]}</em><b>${on?`${r1(e[k])} / ${tg[k]}`:'+1'}</b><span>${on?esc(H[k].lbl):esc(H[k].what)}</span></button>`).join('')}</div>
 ${on?`<p class="mute small" style="margin:10px 0 0">Daily target from your plan: ${tg.palm} palms of protein, ${tg.cup} cupped hands of carbs, ${tg.thumb} thumbs of fats, ${tg.fist}+ fists of vegetables. Tap a hand to log one portion to ${esc(nowMeal())}.</p>`:''}</div>`}
(function(){const o=AFTER.renderFood;AFTER.renderFood=(...a)=>{o&&o(...a);const v=$('v-food');if(!v)return;const top=v.querySelector('.card');if(!top)return;
 if(ST().hands){top.insertAdjacentHTML('beforebegin',handCardHTML())}else{const meals=v.querySelectorAll('.meal');const last=meals[meals.length-1];(last||top).insertAdjacentHTML('afterend',handCardHTML())}}})();
function XH(b){return{
 handf:()=>{const H=handPer()[b.dataset.k];setDay(fDate,rec=>rec.items.push({n:H.n,q:'1 '+H.lbl.replace(/s$/,''),m:fMeal,k:H.k,p:H.p,c:H.c,f:H.f}));renderFood();toast('Added to '+fMeal)},
 setgoal:()=>sheet('Set a goal weight',`<p class="mute small" style="margin-top:0">Pick a weight you would be happy at. You can change it any time in Settings.</p><label class="f">Goal weight (${U()})<input type="number" inputmode="decimal" id="sgW" value="${esc(ST().goal||'')}"></label><button class="btn pri block" style="margin-top:10px" data-a="sgsave">Save goal</button>`),
 sgsave:()=>{const v=num($('sgW').value);if(!v||v<30||v>700){toast('Enter a weight');return}ST().goal=v;save();closeSheet();renderProgress();toast('Goal saved')},
 hand:()=>{const H=handPer()[b.dataset.k],m=nowMeal();setDay(fDate,rec=>rec.items.push({n:H.n,q:'1 '+H.lbl.replace(/s$/,'').replace(/es$/,'e'),m,k:H.k,p:H.p,c:H.c,f:H.f}));renderFood();toast('Added to '+m)},
 fmeas:()=>{$('fAmt').value=b.dataset.g;$('fAmt').oninput()}}}

/* ================= GPX import ================= */
function parseGPX(txt){const doc=new DOMParser().parseFromString(txt,'application/xml');if(doc.querySelector('parsererror'))throw new Error('This file could not be read.');
 const pts=[...doc.querySelectorAll('trkpt,rtept')].map(n=>{const t=n.querySelector('time'),e=n.querySelector('ele');return[+n.getAttribute('lat'),+n.getAttribute('lon'),t?Date.parse(t.textContent):NaN,e?+e.textContent:null]}).filter(p=>isFinite(p[0])&&isFinite(p[1]));
 if(pts.length<2)throw new Error('No route points found in this file.');
 const timed=pts.every(p=>isFinite(p[2]));const ty=(doc.querySelector('trk > type')?.textContent||'').toLowerCase();
 let dist=0,splits=[],climb=0;const t0=timed?pts[0][2]:0;
 for(let i=1;i<pts.length;i++){const d=hav(pts[i-1],pts[i]);const before=dist;dist+=d;
  if(timed&&Math.floor(dist)>Math.floor(before)){const sec=(pts[i][2]-t0)/1000;splits.push(Math.round(sec-splits.reduce((a,b)=>a+b,0)))}
  if(pts[i][3]!=null&&pts[i-1][3]!=null&&pts[i][3]>pts[i-1][3])climb+=pts[i][3]-pts[i-1][3]}
 const type=/run/.test(ty)?'run':/ride|bik|cycl/.test(ty)?'ride':/hik/.test(ty)?'hike':/walk/.test(ty)?'walk':(ST().lastType||'run');
 const sec=timed?Math.round((pts[pts.length-1][2]-t0)/1000):0,date=timed?new Date(t0).toISOString().slice(0,10):today();
 const name=doc.querySelector('trk > name')?.textContent||'';
 return{date,type,km:Math.round(dist*100)/100,sec,start:timed?t0:null,splits,pts:simplify(pts.map(p=>[p[0],p[1],isFinite(p[2])?p[2]:0])),best:timed?bestEfforts(pts):{},climb:Math.round(climb)||undefined,name,src:'gpx'}}
document.addEventListener('change',async ev=>{if(ev.target.id!=='gpxFile')return;const f=ev.target.files[0];ev.target.value='';if(!f)return;
 try{const r=parseGPX(await f.text());if(r.km<0.05){toast('That route is too short to save');return}
  const dup=Object.values(S.runs).find(x=>x.start&&r.start&&Math.abs(x.start-r.start)<60000);if(dup){toast('You already imported this activity');return}
  const id=r.date+'_'+uid();S.runs[id]={id,...r,u:Date.now()};if(!r.sec)toast('Imported. The file had no times, so add your time in the summary.');save();renderCardio();runSummary(id,true)}
 catch(e){toast(esc(e.message||'Could not import this file'))}});

/* ================= settings menu ================= */
let moreSec=null;
addEventListener('hashchange',()=>{moreSec=null});
const MORE_GROUPS=[
 ['look','Appearance','Theme, colour, text size and motion',['Appearance','Display and accessibility'],'look'],
 ['me','Profile and goals','Name, body stats, targets and units',['Profile','Daily targets','Units','Body measurements'],'user'],
 ['train','Training','Your split, rest times and workout options',['Your plan','Workouts'],'lift'],
 ['food','Food','Meals, water, hand portions and AI logging',['Food','AI food logging (optional)'],'food'],
 ['alerts','Sounds and reminders','Timer sounds, haptics and reminders',['Sounds and feel','Reminders'],'bell'],
 ['data','Backup and data','Save, restore and export your data',['Backup and data'],'tray'],
 ['help','Help and learning','Install, tour, problem reports and guides',['Install on your home screen','Help','Learn'],'book']];
function moreOpen(k){moreSec=k;renderMore();scrollTo(0,0)}
(function(){const o=AFTER.renderMore;AFTER.renderMore=(...a)=>{o&&o(...a);const v=$('v-more');if(!v)return;
 const cards=[...v.querySelectorAll(':scope > .card')],secOf=h=>MORE_GROUPS.find(g=>g[3].includes(h));
 cards.forEach(c=>{const g=secOf(c.querySelector('h3')?.textContent.trim());c.dataset.msec=g?g[0]:'help';c.hidden=moreSec!==c.dataset.msec});
 const top=v.querySelector('.top'),foot=v.querySelector(':scope > p.tiny');
 if(!moreSec){top.insertAdjacentHTML('afterend',`<div class="card mmenu"><ul class="list">${MORE_GROUPS.map(([k,n,sub,,icn])=>`<li><button class="mrow" data-a="msec" data-k="${k}"><span class="li-ic">${ic(icn)}</span><span class="nm"><b>${n}</b><div class="sub">${sub}</div></span>${ic('chev')}</button></li>`).join('')}</ul></div>`)}
 else{const g=MORE_GROUPS.find(x=>x[0]===moreSec);let at=top;g[3].forEach(h=>{const c=cards.find(c=>c.querySelector('h3')?.textContent.trim()===h);if(c){at.after(c);at=c}});top.querySelector('h1').textContent=g[1];top.insertAdjacentHTML('afterbegin',`<button class="icon-btn mback" data-a="msec" data-k="" aria-label="Back to settings"><span style="display:inline-flex;transform:rotate(180deg)">${ic('chev')}</span></button>`);foot&&(foot.hidden=true)}}})();
function XI(b){return{msec:()=>moreOpen(b.dataset.k||null)}}

/* ================= motion =================
   Everything moves with transform and opacity only, so the phone's compositor
   runs it at the screen's own refresh rate (60, 90, 120 Hz) without JS timers. */
// set-done pop: the list re-renders on tap, so mark the fresh button afterwards
document.addEventListener('click',ev=>{const b=ev.target.closest('#v-train [data-a="done"]');if(!b)return;const i=b.dataset.i,j=b.dataset.j;
 setTimeout(()=>{const n=document.querySelector(`#v-train .ck[data-i="${i}"][data-j="${j}"]`);const row=n&&n.closest('.set');if(row&&row.classList.contains('done')){n.classList.add('pop');row.classList.add('flash')}},0)});
// swipe a sheet down to close it
(function sw(){const sh=document.getElementById('sheet'),sc=document.getElementById('scrim');if(!sh){return addEventListener('DOMContentLoaded',sw)}let y0=0,y=0,t0=0,drag=false;
 sh.addEventListener('touchstart',e=>{if(!sh.classList.contains('on'))return;const top=e.target.closest('.grab,.sh');if(!top&&sh.scrollTop>0)return;
  drag=true;y0=e.touches[0].clientY;y=0;t0=performance.now()},{passive:true});
 sh.addEventListener('touchmove',e=>{if(!drag)return;y=Math.max(0,e.touches[0].clientY-y0);if(y>0&&sh.scrollTop<=0){sh.style.transition='none';sc.style.transition='none';sh.style.transform=`translateY(${y}px)`;sc.style.opacity=String(Math.max(0,1-y/420))}},{passive:true});
 sh.addEventListener('touchend',()=>{if(!drag)return;drag=false;const v=y/Math.max(1,performance.now()-t0);sh.style.transition='';sc.style.transition='';
  if(y>120||(y>30&&v>.6)){sh.style.transform='';sc.style.opacity='';closeSheet()}else{sh.style.transform='';sc.style.opacity=''}});})();

/* keep inches between 0 and 11.5: 12 or more rolls over into feet */
document.addEventListener('change',e=>{const t=e.target;if(!t||!/^(obIn|pIn)$/.test(t.id))return;const ftEl=document.getElementById(t.id==='obIn'?'obFt':'pFt');let i=parseFloat(t.value);if(isNaN(i))return;
 if(i<0)i=0;if(i>=12&&ftEl){ftEl.value=(parseInt(ftEl.value)||0)+Math.floor(i/12);i=i%12}t.value=Math.round(Math.min(i,11.5)*2)/2});
document.addEventListener('change',e=>{const t=e.target;if(!t||!/^(obFt|pFt)$/.test(t.id))return;const f=parseInt(t.value);if(isNaN(f))return;t.value=Math.max(3,Math.min(8,f))});

/* ================= free program library ================= */
let PF={cat:'All',where:'any'};
const PWHERE=[['any','Anywhere'],['gym','Gym'],['home','Home with weights'],['none','No equipment']];
const pWhere=p=>p.equip==='gym'?'gym':p.equip==='bw'||p.equip==='bar'?'none':'home';
const curProg=()=>{const t=String((ST().plan||{}).tpl||'');return t.startsWith('prog:')?t.slice(5):(PROGRAMS.find(p=>p.tpl!=null&&String(p.tpl)===t&&!p.dbVariant)||{}).id};
function progMeta(p){return `${progPerWeek(p)} days a week · ${p.min} min · ${esc(p.level)} · ${esc(EQ_LABEL[p.equip])}`}
function progSheet(){const cp=curProg();
 const LA=PROGRAMS.filter(p=>(PF.cat==='All'||p.cat===PF.cat)&&(PF.where==='any'||pWhere(p)===PF.where)),L=LA.slice(0,PF.n||10);
 sheet('Programs',`<p class="mute small" style="margin-top:0">${PROGRAMS.length} programs, all free. Tap one to see who it suits, the weekly plan and how to progress. ${I('progs')}</p>
 <div class="sbnames pcats">${PROG_CATS.map(c=>`<button class="chip sm ${PF.cat===c?'on':''}" data-a="pfcat" data-k="${c}">${c}</button>`).join('')}</div>
 <div class="seg pwhere" style="margin:8px 0 12px">${PWHERE.map(([k,n])=>`<button class="${PF.where===k?'on':''}" data-a="pfwhere" data-k="${k}">${n}</button>`).join('')}</div>
 <div class="plist">${L.map(p=>`<button class="pcard ${cp===p.id?'on':''}" data-a="progopen" data-k="${p.id}">
  <span class="part">${muscleMap(p.mus)}</span>
  <span class="pbody"><span class="prow"><b>${esc(p.name)}</b><span class="tag">${cp===p.id?'Current':'Free'}</span></span>
  <span class="sub">${progMeta(p)}</span>
  <span class="pfoc">${p.focus.map(f=>`<em>${esc(f)}</em>`).join('')}</span>
  <span class="sub">Targets ${esc(p.mus.join(', '))}</span></span></button>`).join('')||'<p class="mute">No programs match. Try another filter.</p>'}</div>${LA.length>L.length?`<button class="btn block quiet pmore" data-a="pmore">Show more programs (${LA.length-L.length})</button>`:''}
 <p class="mute tiny" style="margin-top:12px">Names describe the training style. They are not affiliated with any coach or brand.</p>`)}
function progKeep(){const c=document.querySelector('#sheetBody .pcats'),x=c?c.scrollLeft:0;progSheet();const n=document.querySelector('#sheetBody .pcats');if(n){n.scrollLeft=x;const on=n.querySelector('.chip.on');on&&on.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'})}}
function progDetail(id){const p=PROGRAMS.find(x=>x.id===id);if(!p)return;const D=progDays(p),cp=curProg()===p.id;
 const days=ORDER.filter(k=>D[k]).map(k=>{const d=D[k];return `<div class="pday"><div class="pdh"><b>${DAYNAME[k]} · ${esc(d.name)}</b><span class="mute small">${esc(d.focus||'')}</span></div>
  <ul>${d.ex.map(([eid,s,r])=>`<li><button class="linkbtn" data-a="progex" data-k="${eid}">${esc(EX[eid].n)}</button><span>${s} × ${esc(r)}</span></li>`).join('')}</ul>${d.fin?`<p class="tiny mute" style="margin:6px 0 0">${esc(d.fin)}</p>`:''}</div>`}).join('');
 sheet(p.name,`<div class="pdart">${muscleMap(p.mus)}</div>
 <div class="row" style="flex-wrap:wrap;gap:6px;margin:8px 0"><span class="tag">${esc(p.level)}</span><span class="tag">${progPerWeek(p)} days a week</span><span class="tag">About ${p.min} min</span><span class="tag">${esc(EQ_LABEL[p.equip])}</span></div>
 <h3>Who it's for</h3><p class="mute" style="margin-top:4px">${esc(p.who)}</p>
 <h3>How to progress</h3><p class="mute" style="margin-top:4px">${esc(p.how)}</p>
 <h3>Your week</h3><p class="tiny mute" style="margin:2px 0 8px">Sets × reps. A number with "s" is seconds to hold. Tap an exercise for how to do it.</p>${days}
 <p class="small mute">Weeks 1 and 2 start easier if you are new or coming back, and every 9th week is a lighter week. ${I('deload')}</p>
 ${srcHTML(p.src)}
 <button class="btn ${cp?'':'pri'} block" style="margin-top:12px" data-a="progstart" data-k="${p.id}">${cp?'This is your current program':'Start this program'}</button>
 <p class="tiny mute" style="text-align:center;margin-top:8px">Your logged workouts stay. You can change any day later in Settings › Training.</p>`)}
function progStart(b){const p=PROGRAMS.find(x=>x.id===b.dataset.k);if(!p||curProg()===p.id)return;
 if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to start '+p.name;return}
 const D=progDays(p),days={};for(const [k,d] of Object.entries(D))days[k]={name:d.name,focus:d.focus,fin:d.fin||'',ex:d.ex.map(([id,s,r])=>({id,s,r}))};
 const equip=p.equip==='gym'?'gym':'db';S.profile.equip=equip;
 ST().plan={tpl:'prog:'+p.id,equip,fixed:p.days?1:0,days};save();closeSheet();
 if(view==='train')renderTrain();else if(view==='more')renderMore();toast(p.name+' started')}
function XJ(b){return{progs:()=>{PF.n=10;progSheet()},pfcat:()=>{PF.cat=b.dataset.k;PF.n=10;progKeep()},pfwhere:()=>{PF.where=b.dataset.k;PF.n=10;progKeep()},pmore:()=>{PF.n=(PF.n||10)+10;const sh=$('sheet'),y=sh.scrollTop;progKeep();sh.scrollTop=y},
 progopen:()=>progDetail(b.dataset.k),progstart:()=>progStart(b),progex:()=>{const e=EX[b.dataset.k];e&&exInfoSheet(e.n)}}}
/* entry points: Train header, Settings › Training, Change split sheet */
(function(){const o=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{o&&o(...a);const t=document.querySelector('#v-train .top');
 if(t&&!t.querySelector('[data-a=progs]'))t.lastElementChild.insertAdjacentHTML('beforebegin',`<button class="hpill" data-a="progs">${ic('book')}<span>Programs</span></button>`);
 const rest=[...document.querySelectorAll('#v-train .card')].find(c=>/Rest day\./.test(c.textContent));
 if(rest&&!Object.keys((ST().plan||{}).days||{}).length)rest.insertAdjacentHTML('beforeend','<button class="btn block pri" style="margin-top:10px" data-a="progs">Pick a program</button>')}})();
(function(){const o=AFTER.renderMore;AFTER.renderMore=(...a)=>{o&&o(...a);const bt=document.querySelector('#v-more [data-a=splitpick]');
 if(bt&&!document.querySelector('#v-more [data-a=progs]'))bt.insertAdjacentHTML('beforebegin','<button class="btn pri block" style="margin-top:8px" data-a="progs">Browse free programs</button>')}})();

/* ================= what's new (shown once after each update) ================= */
const NOTES=[
 {v:'1.33.3',d:'December 29, 2026',items:['Weekly check of every tip and source. The fasting guide now also cites a 2026 Cochrane review, which agrees with what it already said.']},
 {v:'1.33.2',d:'December 29, 2026',items:['Muscle maps on every exercise and program now use the same dotted style as Build for me.','The moving figure on exercise guides is gone.']},
 {v:'1.33.1',d:'December 28, 2026',items:['AI food logging can now use a free Google Gemini key. Snap a photo of a meal or drink and get calories and macros. Set it up in Settings › Food. The free tier has daily limits, and Google may use what you send to improve its products.']},
 {v:'1.33.0',d:'December 28, 2026',items:['Build for me: pick muscles, how long you have and your equipment, and get a workout you can change before you start.','Find exercise: browse by muscle, then narrow to an area like upper chest or rear shoulders.','Tap + Add set to choose a working set or a warm-up set. Tap a set number to switch it.','Pick a target rep range from an exercise\'s menu, and choose reps left (RIR) or RPE for the effort question in Settings.','Open a finished workout and tap Muscle activity to see sets for each muscle.','If your plan has cardio, it now shows in your split: the finisher at the end of the day and a long walk on Sunday, each with a check-off.']},
 {v:'1.32.3',d:'December 28, 2026',items:['The weight box now says what to enter: per arm for single-arm moves, per dumbbell, total with the bar for barbells, or the stack weight for cables and machines. Your logged numbers stay the same.']},
 {v:'1.32.2',d:'December 22, 2026',items:['Weekly check of every tip and source. Nothing needed to change this week.']},
 {v:'1.32.1',d:'December 15, 2026',items:['The walking tip now uses a 2025 review of 57 studies: most of the health benefit shows up by about 7,000 steps a day, and more still helps a little.','Weekly check of every tip and source.']},
 {v:'1.32.0',d:'December 14, 2026',items:['Earn a medal and it drops in, spins and settles, with a soft chime.','Monthly limited medals: hit the month\'s workout goal to keep that month\'s medal. Miss it and it is gone.','A new finish screen after every workout with your time, sets, weight lifted, records and any medals you earned.','Your Profile has a trophy case with your medals on a shelf, by year.','Tilt to shine: allow motion access in the medal viewer and medals catch the light as you tilt your phone.']},
 {v:'1.31.3',d:'December 14, 2026',items:['Medals look more like metal: a steel rim, a fine turned finish and a shine that sweeps across as you spin them. The icon now sits inside the logo instead of over it.']},
 {v:'1.31.2',d:'December 14, 2026',items:['Bigger, bolder medals: larger engraved icons and logo, thicker medals, and bigger lettering on the back.']},
 {v:'1.31.1',d:'December 14, 2026',items:['Medals have a matte finish in softer colours. The icon and the Two halves logo are engraved into the face.']},
 {v:'1.31.0',d:'December 14, 2026',items:['Badges are now metal medals. Tap an earned one to see it full screen and spin it with your finger. The back is engraved with your name and the day you earned it.','Programs loads 10 at a time and more as you scroll, so it stays smooth on iPhone.','The tab bar is slimmer and takes up less of the screen.']},
 {v:'1.30.2',d:'December 14, 2026',items:['New badge art: each kind of badge has its own colour, with dots that show its level. Locked badges show as quiet outlines.','Badges now live on your Profile. Cardio shows your personal bests in that spot instead.']},
 {v:'1.30.1',d:'December 14, 2026',items:['The help for the daily check-in and heart rate zones opened empty. Fixed.','Profile now counts steps in km moved and counts every lift record.','Big numbers on Cardio and Train fit on small phones.']},
 {v:'1.30.0',d:'December 14, 2026',items:['Train has a new look: week rings show how much of each day you trained, a This week card counts workouts, sets and weight lifted, and Volume, Sets, Best lift and Streak cards sit under your workout.','Programs opens smoothly on iPhone again. Covers are drawn as you scroll, so the list no longer goes blank or jumps back to Train.','Saving a meal now uses the app\'s own naming box.']},
 {v:'1.29.6',d:'December 14, 2026',items:['Picking a filter in Programs no longer blanks the sheet. The list fades in place and the filter row keeps your spot.']},
 {v:'1.29.5',d:'December 14, 2026',items:['A calmer pull to refresh: the logo holds still while a soft light glides along its outline.']},
 {v:'1.29.4',d:'December 14, 2026',items:['Slide the week strip on Today left or right to move between weeks.']},
 {v:'1.29.3',d:'December 14, 2026',items:['New pull to refresh animation: the two halves of the logo fold over each other and back while the app checks for updates.']},
 {v:'1.29.2',d:'December 14, 2026',items:['Holding a card or text no longer selects words or shows the blue handles.','You can now remove steps from a day: pick the date in Daily steps, clear the boxes and save.','Program and workout covers dim slightly when pressed, so no faint lines show up on the art.']},
 {v:'1.29.1',d:'December 14, 2026',items:['The tab pill glides faster and lighter, and sticks closer to your finger when you drag it.']},
 {v:'1.29.0',d:'December 14, 2026',items:['Cardio has a new Activity summary: a ring for each day of the week, a big steps ring, cards for steps, distance, your last session and badges, and one-tap tracking.','Free guided workouts with voice cues: HIIT, low impact, core, mobility, run/walk, stairs and bike intervals.','Dragging the tab pill now turns it into a glass lens with a soft rainbow edge that magnifies the tab under it.']},
 {v:'1.28.1',d:'December 14, 2026',items:['Pull down at the top of any screen to refresh. The Two halves logo fills as you pull and spins while it checks for updates.']},
 {v:'1.28.0',d:'December 14, 2026',items:['The glass pill in the tab bar now moves like liquid: it stretches as it slides, settles with a soft bounce and follows your finger when you drag it.','Switching tabs now slides the page in the same direction, with a soft crossfade.','A light tap when you switch tabs. On iPhone this needs iOS 18 or newer. You can turn it off in Settings, Sounds and reminders.']},
 {v:'1.27.0',d:'December 14, 2026',items:['Today now has a row of small rings for each day of the week. Tap a past day to see how that day went, or use the arrows to look at earlier weeks.']},
 {v:'1.26.1',d:'December 14, 2026',items:['The opening animation now waits until the app has loaded, so you see the whole logo and name instead of the tail end.']},
 {v:'1.26.0',d:'December 14, 2026',items:[
  'Close my macros: on the Food screen, get two or three easy meal ideas from foods you already eat to fill what is left today.',
  'Short on time? On a training day, pick 15 to 45 minutes and the workout shrinks to fit. Big lifts stay, the rest gets trimmed or paired.',
  'Something hurts? Tell the app which area is sore and for a few days it flags exercises that load it and offers gentler swaps.',
  'Daily steps on the Cardio screen: copy your steps and distance from your phone, for today or any past day.'
 ]},
 {v:'1.25.0',d:'December 14, 2026',items:['You can now drag the glass pill across the tab bar. It follows your finger and lands on the tab where you let go.']},
 {v:'1.24.1',d:'December 14, 2026',items:['Fixed screens playing their opening animation twice when you switch tabs, for example after tapping Log a walk.']},
 {v:'1.24.0',d:'December 14, 2026',items:[
  'A much bigger food list: about 9,000 foods. Over 600 dishes from around the world, with a big Filipino section: ulam, silog breakfasts, street food, snacks, kakanin and desserts.',
  'Frozen meals and grocery staples are in too, plus 8,400 foods from the USDA database that work offline once loaded.',
  'Cannot find a packaged food? Tap Search packaged foods online to look it up in Open Food Facts.',
  'Water glasses now fill up with a little wave when you add one.'
 ]},
 {v:'1.23.0',d:'December 14, 2026',items:[
  'Calmer screens. Today now shows your ring, one next step, weigh-in and water. Everything else sits under More for today.',
  'Food keeps search and your meals up front. Barcode, meal planner and fasting live under More food tools.',
  'Train has a slimmer warm-up row, and Progress puts its tabs right at the top.'
 ]},
 {v:'1.22.0',d:'December 14, 2026',items:[
  'Evenfold now speaks French and Spanish (beta). Pick a language on the welcome screen or in Settings, Appearance.',
  'Menus, buttons and the main screens are translated. Exercise guides and program write-ups stay in English for now.',
  'Eating out portion sizes are now Small, Regular and Big.']},
 {v:'1.21.0',d:'December 14, 2026',items:[
  'Guided warm-up and cool-down on Train, with a timer and voice cues. The warm-up matches the muscles you train today.',
  'Fit this week around work (Settings, Training): tap the days you can train and your workouts move onto them for this week only.',
  'Add your planned workouts to Apple Calendar, Google Calendar or Outlook, with a reminder 30 minutes before.',
  'Progress photos: compare two photos with a slider, and take new ones with your last photo shown faintly as a guide. The camera turns off as soon as you close it.',
  'App lock: an optional 4-digit passcode when the app opens (Settings, Backup and data).',
  'Light haptic taps on Android phones. iPhone web apps cannot vibrate.']},
 {v:'1.20.0',d:'December 14, 2026',items:[
  'Training calendar in Progress, Strength: every active day of the last 20 weeks at a glance.',
  'Year in Review: a full screen story of your year, ready to share.',
  'Challenges with friends: set a goal, send the link, and each of you tracks it in your own app. Nothing is uploaded.',
  'Share your plan or any program with a link. Opening it shows the plan with a button to use it.',
  'Holiday mode (Settings, Training): keeps your streak, moves calories to maintenance and suggests light, optional movement.',
  'Tap an earned badge to share it as a card.',
  'Fixed: the tab bar highlight could stay on the previous tab after switching screens.']},
 {v:'1.19.0',d:'December 14, 2026',items:[
  'Start here: a short path for your goal on Today, one step at a time, that disappears when you are done.',
  'Customise Today: hide or reorder the cards from the link at the bottom of Today.',
  'Tap any number on the Food screen to see how it is worked out from your own stats.',
  'Smoother movement between screens.',
  'Swipe a food to the left to remove it, with Undo.',
  'A small badge tells you when you are offline. Everything still saves on your phone.',
  'Loading states now show a soft shimmer instead of plain text.']},
 {v:'1.18.0',d:'December 14, 2026',items:[
  'Say what you ate: tap the microphone when adding food, for example "two eggs and a banana".',
  'In focus mode you can say your set, like "100 for 8", instead of typing.',
  'Build a recipe: add the ingredients and servings once, then log a serving in one tap.',
  'Eating out: rough numbers for common restaurant dishes in light, regular or big portions, plus ordering tips.',
  'Meal prep plan: the meal planner now shows what to cook in one batch and how to split it by day.',
  'Supersets and circuits in focus mode move to the next exercise on their own, with rest only after each round.',
  'Heart rate zones on the Cardio screen, based on your age or your known max, with a simple talk test for each zone.']},
 {v:'1.17.0',d:'December 14, 2026',items:[
  'Daily check-in on Today: tap Low, OK or Great, or rate sleep, energy and soreness. On a low day your targets go a little lighter.',
  'Coming back after a break? Your first sessions start lighter and build back up.',
  'Plateau coach: when a lift stalls, tap the chip for three simple ways to get it moving again.',
  'Exercise pages now show your best set, estimated max, total lifted and when you last did it.',
  'A new plate picture shows exactly what goes on each side of the bar.',
  'Swaps list the best matches first, and rest times can adjust to the lift and how hard the set was (Settings, Sounds and feel).',
  'Create your own exercises from Train or Settings.',
  'New cover art for every program, and cleaner program cards.']},
 {v:'1.16.1',d:'December 13, 2026',items:[
  'Easier to read: grey text is a little brighter in dark mode and a little darker in light mode, so it meets contrast guidelines.',
  'Works better with VoiceOver: panels are announced by their title, focus moves into a panel when it opens and back when it closes, and hidden panels stay out of the way.',
  'Escape closes panels and recaps when you use a keyboard.']},
 {v:'1.16.0',d:'December 13, 2026',items:[
  'The program library grows from 33 to 77 free plans. New ones include a linear 3×5 strength plan, four-week wave strength, tiered heavy, medium and light training, a 10×10 volume block, classic bodybuilding, arm, shoulder, back and chest focus plans, and a plan for keeping muscle while dieting.',
  'More home and bodyweight plans: dumbbells only, kettlebell swing and press, bands only, a quiet no-jumping workout, first dips, handstand basics, single-leg strength and a park workout.',
  'New health plans for bone strength, low back care, desk workers, balance for adults 65 and over, and sore knees, plus plans for a first 5K, field sports, combat sports, hiking and climbing.',
  'Each plan is based on a well-known training style, written in our own words, with sources. No trademarked names are used.']},
 {v:'1.15.1',d:'December 13, 2026',items:[
  'New program covers: a soft gradient for each type of program, with its own drawing, like plates, rings, a clock or a route.',
  'Program cards no longer have a dark edge around the cover, and their corners are smooth.',
  'The barcode scanner now turns the camera off as soon as you close it, switch apps or open something else.',
  'Updated install steps for the latest iPhone Safari.']},
 {v:'1.15.0',d:'December 13, 2026',items:[
  'Exercise guides now show a moving demo with the timing for each rep.',
  'Connect Apple Health with a Shortcut and paste your steps, sleep and weight in one tap.',
  'A weekly review story on Sundays and Mondays, next to the monthly recap.',
  'Numbers count up when a screen opens, and digits line up so they no longer jump.',
  'The recap now fills the whole screen with no dark edges, and its gradient keeps moving between slides.',
  'Share cards have smoother corners on iPhone.']},
 {v:'1.14.1',d:'December 13, 2026',items:[
  'Tidier headers: Progress keeps its title on one line, and Train says "Practice week" before your plan starts.',
  'On rest days, the line under the greeting now shows the steps and protein you have left.']},
 {v:'1.14.0',d:'December 13, 2026',items:[
  'Soft new sounds for finishing a set, setting a record, filling both halves of the ring and finishing a workout. Each one has its own switch in Settings › Sounds and reminders.',
  'Today now talks to you. A short line under the greeting changes with the time of day, your plan and what you have done, and the top of the screen shifts colour from morning to night.',
  'Personal records get a banner the moment you hit them, and stay marked in your history.',
  'Drag your finger across the weight and strength charts to see the exact value for any day.',
  'A monthly recap. Open it from Recap on Progress, or from Today in the first days of a month, then share it as a card.',
  'After setup, you can watch your plan being built step by step before you start.',
  'The app no longer zooms when you pinch, double-tap or tap a text box, so the layout stays fixed.']},
 {v:'1.13.0',d:'December 13, 2026',items:[
  'New share cards. Tap Share after a workout, on a run, or at the top of Progress to get a card with a moving, grainy gradient background.',
  'Pick a colour and a Story or Post size, then share it, save the image, copy the text, or send it to another app.',
  'Tap the card to hide the controls if you would rather take a screenshot.',
  'The tab bar is now a floating glass bar, with a highlight that slides to the tab you open.',
  'The finish celebration and program covers now use the exact Evenfold logo.']},
 {v:'1.12.0',d:'December 13, 2026',items:[
  'Focus mode for workouts. Tap Start workout on Train to see one exercise at a time, with big buttons to set weight and reps, the rest timer up front, and a swipe to move between exercises.',
  'Finishing a workout now has a small celebration before your summary.',
  'Every program has its own cover art, and the Programs button on Train now has a label.',
  'Food logging is faster. Each meal offers "Same as yesterday" and your usual foods for that time of day.',
  'Deleted something by mistake? Tap Undo on the message at the bottom.',
  'Big titles shrink into a slim header as you scroll.',
  'Explainers with sources show the date the evidence was last checked.',
  'A new Privacy section in Settings › Backup and data lists what is stored and what leaves your phone.']},
 {v:'1.11.0',d:'December 13, 2026',items:[
  'A free program library with 33 plans. Gym splits, strength, muscle building, home and dumbbell plans, calisthenics, short sessions, healthy aging and running plus lifting. Open it from the book button on Train or in Settings › Training.',
  'Each program says who it suits, how to progress, and which studies back it up.',
  'About 40 new exercises with how-to steps, including bodyweight, kettlebell and band moves.',
  'A new app tour that explains each screen in more detail. Replay it any time in Settings › Help and learning.',
  'Scrollbars are hidden for a cleaner look. Scrolling works the same.',
  'Update notes like these now show once after each update.']}];
const SEENK='recomp.seenv';
function notesHTML(list){return list.map(n=>`<div class="card"><div class="hd"><h3>Version ${esc(n.v)}</h3><span class="mute small">${esc(n.d)}</span></div><ul class="notes">${n.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
function whatsNew(all){const list=all?NOTES:NOTES.filter(n=>n.v===VERSION);if(!list.length)return;
 sheet(all?'Update notes':'What\'s new',`<p class="mute small" style="margin-top:0">${all?'Every change, newest first.':'Here is what changed since you last opened the app.'}</p>${notesHTML(list)}<button class="btn pri block" data-a="close">${all?'Close':'Got it'}</button>`)}
function checkNotes(){const seen=localStorage.getItem(SEENK);if(seen===VERSION)return;
 if(!S.profile){localStorage.setItem(SEENK,VERSION);return}
 if(typeof tourI!=='undefined'&&tourI>=0)return;
 if($('sheet')&&$('sheet').classList.contains('on'))return setTimeout(checkNotes,4000);
 localStorage.setItem(SEENK,VERSION);if(NOTES.some(n=>n.v===VERSION))whatsNew(false)}
setTimeout(()=>{try{checkNotes()}catch(e){}},1600);
function XK(b){return{notes:()=>whatsNew(true)}}
(function(){const o=AFTER.renderMore;AFTER.renderMore=(...a)=>{o&&o(...a);const t=document.querySelector('#v-more [data-a=tourstart]');
 if(t&&!document.querySelector('#v-more [data-a=notes]'))t.insertAdjacentHTML('afterend',`<button class="btn block" style="margin-bottom:8px" data-a="notes">${ic('spark')} Update notes</button>`)}})();
