/* Evenfold polish pack: program covers, compact headers, focus mode, finish celebration,
   faster food logging, undo, evidence dates and the privacy page.
   Loaded after features.js and before app.js. Only transform and opacity are animated. */
'use strict';
const EVIDENCE_CHECKED='2026-12-13'; // the weekly evidence check updates this date

/* ---------- program covers: original geometric art built on the two-halves mark ---------- */
const COVER_IC={Gym:'lift',Strength:'lift',Hypertrophy:'up2',Home:'look',Calisthenics:'user',
 'Short on time':'clock',Health:'spark',Hybrid:'run'};
function hashStr(s){let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h}
function progCover(p,big){const h=hashStr(p.id),r=(n,m)=>((h>>n)%m),cx=205+r(1,70),cy=58+r(5,40),R=44+r(9,22),rot=r(13,4)*45;
 const lv={Beginner:1,Intermediate:2,Advanced:3}[p.level]||1,days=progPerWeek(p),id='cg'+p.id;
 const bars=Array.from({length:7},(_,i)=>`<rect x="${18+i*11}" y="${big?132:112}" width="7" height="${i<days?14:6}" rx="3.5" class="${i<days?'cvon':'cvoff'}" transform="translate(0 ${i<days?0:8})"/>`).join('');
 return `<svg class="pcover" viewBox="0 0 320 ${big?160:140}" role="img" aria-label="${esc(p.name)} cover">
 <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="cvg1"/><stop offset="1" class="cvg2"/></linearGradient></defs>
 <rect width="320" height="${big?160:140}" fill="url(#${id})"/>
 <g transform="translate(${cx-R*1.14} ${cy-R}) scale(${R/50})" class="cvmark"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" class="cvline" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z" class="cvfill"/></g>
 <circle cx="${cx}" cy="${cy}" r="${R*1.45}" class="cvring" fill="none"/>
 <g transform="translate(18 18)" class="cvic">${ic(COVER_IC[p.cat]||'lift').replace('<svg ','<svg width="26" height="26" ')}</g>
 <g class="cvlv">${[1,2,3].map(i=>`<circle cx="${102+i*11}" cy="${big?139:119}" r="4" class="${i<=lv?'cvon':'cvoff'}"/>`).join('')}</g>
 ${bars}</svg>`}

/* ---------- compact header that appears as the big title scrolls away ---------- */
(function(){let on=false,tk=false;
 function upd(){tk=false;const v=document.querySelector('.view.on');if(!v||$('ob').style.display!=='none'&&!S.profile)return;
  const h=v.querySelector('.top h1');const want=!!h&&scrollY>(h.offsetTop+h.offsetHeight-8);
  let bar=$('cbar');if(!bar){bar=document.createElement('div');bar.id='cbar';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar)}
  if(want&&h)bar.textContent=h.textContent;if(want!==on){on=want;bar.classList.toggle('on',on)}}
 addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd)}},{passive:true});
 addEventListener('hashchange',()=>setTimeout(upd,50))})();

/* ---------- focus mode: one exercise at a time ---------- */
let FX=null; // {i}
function fxStep(){return ST().wstep||(U()==='kg'?1.25:2.5)}
function fxNextSet(e){return e.sets.findIndex(s=>!s.d)}
function fxTotals(){const all=cur.ex.flatMap(e=>e.sets.filter(s=>!s.wu));return{d:all.filter(s=>s.d).length,n:all.length}}
function focusOpen(i){if(!cur||!cur.ex.length)return;if(i==null){i=cur.ex.findIndex(e=>fxNextSet(e)>=0);if(i<0)i=0}
 FX={i};document.body.classList.add('fxon');focusRender(1)}
function focusClose(){FX=null;document.body.classList.remove('fxon');const o=$('fx');o&&o.remove();renderTrain(1)}
function focusRender(enter){if(!FX)return;const e=cur.ex[FX.i];if(!e)return focusClose();
 let o=$('fx');if(!o){o=document.createElement('div');o.id='fx';o.setAttribute('role','dialog');o.setAttribute('aria-label','Workout focus mode');document.body.appendChild(o);fxSwipe(o)}
 const j=fxNextSet(e),nt=nextTarget(e.n,e.t,cur.id),l=lastFor(e.n,cur.id),T=fxTotals(),m=muscleOf(e.n);
 const s=j>=0?e.sets[j]:null;const pv=l&&s?l.sets[j-e.sets.slice(0,j).filter(x=>x.wu).length]:null;
 const lastW=(e.sets.slice(0,j).reverse().find(x=>x.d&&x.w&&!x.wu)||{}).w;const w0=s?(s.w||(s.wu?(s.pw||''):nt?r1(nt.w):pv?pv.w:lastW||'')):'',r0=s?(s.r||(s.wu?(s.pr_||''):nt?nt.r:pv?pv.r:'')):'';
 const allDone=T.n&&T.d===T.n;
 o.innerHTML=`<div class="fxhd"><button class="icon-btn" data-a="fxclose" aria-label="Close focus mode">${ic('x')}</button>
  <div class="fxprog"><i style="transform:scaleX(${T.n?T.d/T.n:0})"></i></div><span class="tiny mute">${T.d}/${T.n} sets</span></div>
 <div class="fxbody ${enter?'fxin':''}">
  <div class="eyebrow">Exercise ${FX.i+1} of ${cur.ex.length} · ${esc(m)}</div>
  <h1 class="fxname" data-a="fxinfo">${esc(e.n)}</h1>
  <div class="mute">${e.sets.filter(x=>!x.wu).length} × ${esc(e.t||'–')}${nt&&nt.why?` · ${esc(nt.why)}`:''}</div>
  <div class="fxsets">${e.sets.map((x,k)=>`<span class="${x.d?'d':''} ${k===j?'cur':''} ${x.wu?'wu':''}">${x.wu?'W':k+1-e.sets.slice(0,k).filter(y=>y.wu).length}</span>`).join('')}</div>
  ${s?`<div class="fxin2">
   <div class="fxf"><span class="tiny mute">${U()}</span><div class="fxstep"><button class="fxb" data-a="fxw" data-d="-1" aria-label="Less weight">−</button><input id="fxW" type="number" inputmode="decimal" placeholder="0" value="${esc(w0)}" aria-label="Weight"><button class="fxb" data-a="fxw" data-d="1" aria-label="More weight">+</button></div></div>
   <div class="fxf"><span class="tiny mute">Reps</span><div class="fxstep"><button class="fxb" data-a="fxr" data-d="-1" aria-label="Fewer reps">−</button><input id="fxR" type="number" inputmode="numeric" placeholder="${esc((parseRange(e.t)||[])[1]||0)}" value="${esc(r0)}" aria-label="Reps"><button class="fxb" data-a="fxr" data-d="1" aria-label="More reps">+</button></div></div></div>
   ${pv?`<p class="tiny mute" style="text-align:center;margin:8px 0 0">Last time: ${esc(pv.w)} × ${esc(pv.r)}</p>`:''}
   <button class="btn pri block fxdone" data-a="fxdone">${ic('check',{w:2.6})} Done set ${j+1-e.sets.slice(0,j).filter(y=>y.wu).length}${s.wu?' (warm-up)':''}</button>`
  :`<div class="fxall">${ic('check',{w:2.6})}<b>${esc(e.n)} done</b></div>
   ${allDone?'<button class="btn pri block fxdone" data-a="fxfinish">Finish workout</button>':`<button class="btn pri block fxdone" data-a="fxnext">Next exercise</button>`}
   <button class="btn block quiet" data-a="fxadd" style="margin-top:8px">+ Add a set</button>`}
 </div>
 <div class="fxnav"><button class="btn" data-a="fxprev" ${FX.i?'':'disabled'}>‹ Previous</button><span class="tiny mute">Swipe to move</span><button class="btn" data-a="fxnext" ${FX.i<cur.ex.length-1?'':'disabled'}>Next ›</button></div>`}
function fxSwipe(o){let x0=null,y0=0;o.addEventListener('touchstart',e=>{if(e.target.closest('input,button'))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 o.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)fxGo(dx<0?1:-1)},{passive:true})}
function fxGo(d){if(!FX)return;const n=FX.i+d;if(n<0||n>=cur.ex.length)return;FX.i=n;focusRender(1);const b=document.querySelector('#fx .fxbody');b&&b.classList.add(d>0?'fxl':'fxr')}
function fxDone(){const e=cur.ex[FX.i],j=fxNextSet(e);if(j<0)return;const w=$('fxW').value||$('fxW').placeholder.replace(/^0$/,''),r=$('fxR').value||$('fxR').placeholder;
 if(!num(r)){toast('Enter your reps first');return}
 e.sets[j].w=w;e.sets[j].r=r;persist();renderTrain(1);
 const ck=document.querySelector(`#v-train [data-a=done][data-i="${FX.i}"][data-j="${j}"]`);ck&&ck.click();
 if(fxNextSet(cur.ex[FX.i])<0){const nx=cur.ex.findIndex((x,k)=>k>FX.i&&fxNextSet(x)>=0);setTimeout(()=>{if(!FX)return;if(nx>=0){FX.i=nx;focusRender(1)}else focusRender(0)},fxTotals().d===fxTotals().n?0:900)}
 focusRender(0)}
function fxNum(id,d,st){const el=$(id);const v=Math.max(0,num(el.value)+d*st);el.value=+v.toFixed(2)}

/* ---------- finish celebration ---------- */
function celebrateHTML(){return `<div class="celeb" aria-hidden="true"><svg viewBox="0 0 114 100"><g class="clL"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/></g><g class="clR"><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/></g></svg>${Array.from({length:10},(_,i)=>`<i style="--a:${i*36}deg;--d:${i%2?46:62}px"></i>`).join('')}</div>`}

/* ---------- food: suggestions by time of day and repeat a meal ---------- */
function mealSuggest(meal){const cnt={},since=addDays(today(),-30);
 for(const [d,rec] of Object.entries(S.days)){if(d<since||d===fDate)continue;(rec.items||[]).forEach(x=>{if(x.m!==meal||!x.n)return;const k=x.n+'|'+(x.q||'');cnt[k]=cnt[k]||{x,n:0};cnt[k].n++})}
 const have=new Set(dayRec(fDate).items.filter(x=>x.m===meal).map(x=>x.n));
 return Object.values(cnt).filter(o=>!have.has(o.x.n)).sort((a,b)=>b.n-a.n).slice(0,5).map(o=>o.x)}
function lastMeal(meal){for(let i=1;i<=7;i++){const d=addDays(fDate,-i),its=dayRec(d).items.filter(x=>x.m===meal);if(its.length)return{d,its}}return null}

/* ---------- undo instead of confirm ---------- */
let UNDO=null;
function undoToast(msg,fn){UNDO=fn;toast(`${esc(msg)} <button class="tundo" data-a="undo">Undo</button>`,5000)}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;
 const stop=()=>{ev.stopImmediatePropagation();ev.preventDefault()};
 if(a==='delfood'){stop();const d=fDate,item=JSON.parse(JSON.stringify(dayRec(d).items[i]));setDay(d,r=>r.items.splice(i,1));renderFood();
  undoToast('Removed '+item.n,()=>{setDay(d,r=>r.items.splice(i,0,item));renderFood()})}
 else if(a==='delweigh'){stop();const id=b.dataset.id,w=S.weighs[id];delete S.weighs[id];save();renderProgress();undoToast('Weigh-in removed',()=>{S.weighs[id]=w;save();renderProgress()})}
 else if(a==='delrun'){stop();const id=b.dataset.id,r=S.runs[id];delete S.runs[id];save();closeSheet();render();undoToast('Activity deleted',()=>{S.runs[id]=r;save();render()})}
 else if(a==='rmex'&&b.closest('#sheet')){stop();const e=cur.ex.splice(i,1)[0];persist();closeSheet();renderTrain(1);undoToast('Removed '+e.n,()=>{cur.ex.splice(i,0,e);persist();renderTrain(1)})}
},true);

/* ---------- actions ---------- */
function XL(b){return{
 focus:()=>focusOpen(),fxclose:focusClose,fxdone:fxDone,fxnext:()=>{if(FX.i<cur.ex.length-1)fxGo(1)},fxprev:()=>fxGo(-1),
 fxw:()=>fxNum('fxW',+b.dataset.d,fxStep()),fxr:()=>fxNum('fxR',+b.dataset.d,1),
 fxinfo:()=>exInfoSheet(cur.ex[FX.i].n),
 fxadd:()=>{const e=cur.ex[FX.i],l=e.sets[e.sets.length-1];e.sets.push({w:l?l.w:'',r:'',d:0});persist();renderTrain(1);focusRender(0)},
 fxfinish:()=>{focusClose();const f=document.querySelector('#v-train [data-a=finish]');f&&f.click()},
 undo:()=>{const f=UNDO;UNDO=null;$('toast').classList.remove('on');f&&f()},
 sugadd:()=>{const x=JSON.parse(b.dataset.x);setDay(fDate,r=>r.items.push({...x,m:b.dataset.m}));renderFood();toast('Added to '+esc(b.dataset.m))},
 mealrep:()=>{const L=lastMeal(b.dataset.m);if(!L)return;const n=L.its.length;setDay(fDate,r=>r.items.push(...JSON.parse(JSON.stringify(L.its))));renderFood();
  undoToast(`Added ${n} item${n===1?'':'s'} to ${b.dataset.m}`,()=>{setDay(fDate,r=>{r.items.splice(r.items.length-n,n)});renderFood()})}}}

/* ---------- hooks into screens ---------- */
(function(){
 const oT=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{oT&&oT(...a);const v=$('v-train');if(!v||!cur||!cur.ex.length||cur.fin)return;
  const first=v.querySelector('.ex');if(first&&!v.querySelector('[data-a=focus]')){const T=fxTotals();
   first.insertAdjacentHTML('beforebegin',`<button class="btn pri block fxstart" data-a="focus">${ic('play')} ${T.d?'Continue in focus mode':'Start workout'}</button>`)}
  if(FX)focusRender(0)};
 const oF=AFTER.renderFood;AFTER.renderFood=(...a)=>{oF&&oF(...a);
  document.querySelectorAll('#v-food .meal').forEach(mEl=>{const m=mEl.querySelector('[data-a=addfood]')?.dataset.m;if(!m)return;
   const has=dayRec(fDate).items.some(x=>x.m===m);let h='';
   if(!has){const L=lastMeal(m);if(L)h+=`<button class="chip sm rep" data-a="mealrep" data-m="${esc(m)}">${ic('copy')} Same as ${L.d===addDays(fDate,-1)?'yesterday':nice(L.d)}</button>`}
   if(m===nowMeal()||!has){const sg=mealSuggest(m).slice(0,has?3:4);h+=sg.map(x=>`<button class="chip sm" data-a="sugadd" data-m="${esc(m)}" data-x="${esc(JSON.stringify({n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f}))}">+ ${esc(x.n.length>22?x.n.slice(0,21)+'…':x.n)}</button>`).join('')}
   if(h)mEl.querySelector('.hd').insertAdjacentHTML('afterend',`<div class="sbnames msug">${h}</div>`)})};
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const v=$('v-more');if(!v||v.querySelector('.privacy'))return;
  const data=[...v.querySelectorAll(':scope > .card')].find(c=>c.querySelector('h3')?.textContent.trim()==='Backup and data');if(!data)return;
  data.insertAdjacentHTML('afterend',`<div class="card privacy" data-msec="data" ${moreSec==='data'?'':'hidden'}><div class="hd"><h3>Privacy</h3></div>
  <ul class="plist2">
   <li><b>What is stored.</b> Your profile, targets, workouts, food, weigh-ins, measurements and settings. Progress photos are kept in the browser's photo storage on this device.</li>
   <li><b>Where.</b> Only on this phone. There is no account, no server, no analytics and no ads.</li>
   <li><b>What leaves the phone.</b> Barcode lookups go to Open Food Facts. If you turn on AI food logging, your description or photo goes to Anthropic using your own key. The barcode scanner and AI tools download their code from a public code library (esm.sh) the first time you use them. Nothing about you is sent with it.</li>
   <li><b>Your control.</b> Export a backup or a spreadsheet any time above. Erase everything at the bottom of this page.</li></ul>
  <p class="tiny mute" style="margin:8px 0 0">Removing the app from your home screen deletes its data on iPhone, so back up first.</p></div>`)};
})();
/* program cards get covers; explainers show when the evidence was last checked */
function installPolish(){if(installPolish.done)return;installPolish.done=1;const ps=window.progSheet;if(ps){window.progSheet=function(){ps();document.querySelectorAll('.pcard').forEach(c=>{const p=PROGRAMS.find(x=>x.id===c.dataset.k);const a=c.querySelector('.part');if(p&&a){a.className='pcov';a.innerHTML=progCover(p)}})}}
 const pd=window.progDetail;if(pd){window.progDetail=function(id){pd(id);const p=PROGRAMS.find(x=>x.id===id),a=document.querySelector('#sheetBody .pdart');
  if(p&&a){a.insertAdjacentHTML('beforebegin',`<div class="pdcov">${progCover(p,1)}</div>`);a.insertAdjacentHTML('beforebegin','<h3 style="margin-top:12px">Muscles worked</h3>')}evStamp()}}
 const gl=window.gloss;if(gl){window.gloss=function(k){gl(k);evStamp()}}
 const ss=window.sessSummary;if(ss){window.sessSummary=function(id,fresh){ss(id,fresh);if(fresh){const sh=document.querySelector('#sheetBody .sh');sh&&sh.insertAdjacentHTML('afterend',celebrateHTML())}}}}
function evStamp(){const s=document.querySelector('#sheetBody .srcs');if(s&&!document.querySelector('#sheetBody .evchk'))s.insertAdjacentHTML('afterend',`<p class="evchk">${ic('check',{w:2.6})} Evidence last checked ${parse(EVIDENCE_CHECKED).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})}</p>`)}

/* glass tab bar: the highlight slides to the open tab */
function tabGlass(){const t=$('tabbar');if(!t)return;const inn=t.querySelector('.in');if(!inn.querySelector('.tglass'))inn.insertAdjacentHTML('afterbegin','<span class="tglass" aria-hidden="true"></span>');
 const i=[...t.querySelectorAll('a')].findIndex(a=>a.classList.contains('on'));t.style.setProperty('--ti',Math.max(0,i));t.classList.toggle('noind',i<0)}
addEventListener('hashchange',()=>setTimeout(tabGlass,0));addEventListener('load',()=>setTimeout(tabGlass,0));document.addEventListener('DOMContentLoaded',()=>setTimeout(tabGlass,0));
