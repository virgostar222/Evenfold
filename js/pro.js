/* Evenfold pro pack, batch 1 (training): daily readiness check, comeback mode, plateau coach,
   exercise history stats, plate picture, better busy-gym swaps, smart rest, custom exercises. */

/* ---------- custom exercises ---------- */
const MUSCLES=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
function loadMyEx(){(ST().myEx||[]).forEach(x=>{const e={id:x.id,n:x.n,m:x.m,t:x.t,eq:x.eq,cues:x.cues&&x.cues.length?x.cues:['Move with control through a comfortable range.'],bad:x.bad||'Rushing the reps.',alt:null,b:null,mine:1};EX[x.id]=e;EX_BY_NAME[x.n]=e})}
function myExSheet(prefill){const eqs=Object.entries(EQ_LABEL);
 sheet('Create an exercise',`<label class="f">Name<input id="mxN" value="${esc(prefill||'')}" placeholder="For example: Landmine press"></label>
 <label class="f">Main muscle<select id="mxM">${MUSCLES.map(m=>`<option>${m}</option>`).join('')}</select></label>
 <div class="mute small" style="margin:10px 0 6px">Type</div><div class="seg" id="mxT"><button class="on" data-a="mxt" data-v="C">Compound (several joints)</button><button data-a="mxt" data-v="I">Isolation (one joint)</button></div>
 <label class="f" style="margin-top:10px">Equipment<select id="mxE">${eqs.map(([k,v])=>`<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
 <label class="f">How to do it (one tip per line, optional)<textarea id="mxC" rows="3" placeholder="Feet shoulder-width apart&#10;Lower slowly"></textarea></label>
 <button class="btn pri block" data-a="mxsave" style="margin-top:12px">Save exercise</button>
 <p class="mute tiny">Your exercises are saved on this phone, show up in search and swaps, and get history, records and next-session targets like any other.</p>`)}
function myExSave(){const n=$('mxN').value.trim();if(!n){toast('Give it a name');return}if(EX_BY_NAME[n]&&!EX_BY_NAME[n].mine){toast('That name is already in the library');return}
 const t=document.querySelector('#mxT .on')?.dataset.v||'C',x={id:'my_'+uid(),n,m:$('mxM').value,t,eq:$('mxE').value,cues:$('mxC').value.split('\n').map(s=>s.trim()).filter(Boolean)};
 const st=ST();st.myEx=(st.myEx||[]).filter(e=>e.n!==n);st.myEx.push(x);save();loadMyEx();closeSheet();toast('Saved '+esc(n));
 if($('wAddName')){$('wAddName').value=n}if(location.hash==='#more')renderMore()}
function myExList(){const L=ST().myEx||[];
 sheet('My exercises',`${L.length?`<div class="sres">${L.map(x=>`<div class="fr"><span><b>${esc(x.n)}</b><div class="sub">${esc(x.m)} · ${x.t==='C'?'Compound':'Isolation'} · ${esc(EQ_LABEL[x.eq]||'')}</div></span><button class="icon-btn" data-a="mxdel" data-id="${x.id}" aria-label="Delete ${esc(x.n)}">${ic('x')}</button></div>`).join('')}</div>`:'<p class="mute">No custom exercises yet.</p>'}
 <button class="btn pri block" data-a="mxnew" style="margin-top:12px">Create an exercise</button>`)}

/* ---------- daily readiness check ---------- */
const RDY_Q=[['sleep','Sleep last night',['Awful','Poor','OK','Good','Great']],['energy','Energy',['Drained','Low','OK','Good','Great']],['sore','Soreness',['None','Light','Some','Sore','Very sore']]];
function rdyScore(d){const r=(dayRec(d||today()).rdy)||null;if(!r||!r.sleep||!r.energy||!r.sore)return null;return (r.sleep+r.energy+(6-r.sore))/3}
function rdyLabel(sc){return sc==null?'':sc<=2.3?'Take it easier today':sc>=4?'Good to go':'Normal day'}
const RDY_ONE=[['Low',{sleep:2,energy:2,sore:4}],['OK',{sleep:3,energy:3,sore:3}],['Great',{sleep:4,energy:5,sore:1}]];
function rdyCard(){const r=dayRec(today()).rdy||{},sc=rdyScore();
 if(sc!=null&&!rdyCard.open)return `<button class="card rdyc done" data-a="rdyedit"><span class="rdydot ${sc<=2.3?'lo':sc>=4?'hi':''}"></span><span class="grow"><b>${rdyLabel(sc)}</b><span class="sub mute">${sc<=2.3?'Targets are 5% lighter today. Stop with 3 reps left.':sc>=4?'Targets as planned. Push the last set.':'Targets as planned.'}</span></span><span class="mute small">Change</span></button>`;
 const det=rdyCard.detail;
 return `<div class="card rdyc"><div class="rdyhd"><b>How do you feel today?</b>${I('readyck')}</div>
 ${det?RDY_Q.map(([k,l,o])=>`<div class="rdyq"><span class="small mute">${l}</span><div class="rdyo">${o.map((t,i)=>`<button class="chip sm ${r[k]===i+1?'on':''}" data-a="rdy" data-k="${k}" data-v="${i+1}">${t}</button>`).join('')}</div></div>`).join(''):
 `<div class="seg rdyseg">${RDY_ONE.map(([l],i)=>`<button data-a="rdyone" data-v="${i}">${l}</button>`).join('')}</div><button class="linkbtn" data-a="rdydet">Rate sleep, energy and soreness instead</button>`}</div>`}

/* ---------- comeback mode ---------- */
function daysSinceLast(before){const ids=Object.keys(S.sessions).filter(k=>k<before&&doneSets(S.sessions[k])).sort();if(!ids.length)return null;return Math.round((parse(before.slice(0,10))-parse(S.sessions[ids[ids.length-1]].date))/864e5)}

/* ---------- plateau coach ---------- */
function plateauSheet(i){const e=cur.ex[i],rg=parseRange(e.t)||[8,12],alt=rg[1]<=8?'10–15':rg[0]>=10?'5–8':'5–8';
 sheet('Plateau coach',`<p><b>${esc(e.n)}</b> has not gone up for three sessions. That is normal, and it usually means you need a change, not more effort.</p>
 <h3>Pick one</h3><div class="stack">
 <div class="card flat"><b>1. Reset and build back (already set)</b><p class="mute small" style="margin:4px 0 0">Today's target is 10% lighter with more reps and an extra set. Most lifters pass their old best within 2 to 3 weeks.</p></div>
 <button class="btn block" data-a="platrange" data-i="${i}" data-v="${alt}">2. Change the rep range to ${alt} for a few weeks</button>
 <button class="btn block" data-a="swapany" data-i="${i}">3. Swap for a similar exercise</button></div>
 <h3 style="margin-top:12px">Also check</h3><ul class="cues"><li>Sleep: under 7 hours slows progress.</li><li>Food: a big calorie deficit makes it hard to gain strength.</li><li>Protein: aim for your daily target.</li></ul>`)}

/* ---------- plate picture ---------- */
function plateSVG(side,bar){const kg=U()==='kg',max=kg?25:45,sizes=[...new Set(side)].sort((a,b)=>b-a),cols=['#f5f5f7','#c7c7cc','#9c9ca1','#7c7c80','#5c5c60','#48484a','#3a3a3c'];
 const W=360,cx=W/2,y=68;let parts='',lab='';const plate=(v,x,dir)=>{const h=34+62*(v/max),w=v>=max*.5?14:v>=max*.2?10:7,c=cols[Math.min(sizes.indexOf(v),cols.length-1)],X=dir>0?x:x-w;
   parts+=`<rect x="${X}" y="${y-h/2}" width="${w}" height="${h}" rx="3.5" fill="${c}"/>`;return w};
 let xr=cx+46,xl=cx-46;const lbl=[];side.forEach(v=>{const w=plate(v,xr,1);lbl.push([xr+w/2,v]);xr+=w+3;plate(v,xl,-1);xl-=w+3});
 return `<svg viewBox="0 0 ${W} 150" class="platesvg" role="img" aria-label="Each side: ${side.join(', ')} ${U()}"><defs><linearGradient id="pbar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aeaeb2"/><stop offset="1" stop-color="#636366"/></linearGradient></defs>
 <rect x="${cx-46}" y="${y-4}" width="92" height="8" rx="4" fill="url(#pbar)"/><rect x="${Math.min(xl-8,cx-60)}" y="${y-6}" width="${Math.max(xr+8,cx+60)-Math.min(xl-8,cx-60)}" height="12" rx="6" fill="url(#pbar)" opacity=".9"/>
 <rect x="${cx-50}" y="${y-12}" width="6" height="24" rx="2" fill="#8e8e93"/><rect x="${cx+44}" y="${y-12}" width="6" height="24" rx="2" fill="#8e8e93"/>${parts}
 <text x="${cx}" y="142" text-anchor="middle" fill="currentColor" font-size="12" opacity=".65">${side.join(' + ')} each side · ${bar} ${U()} bar</text></svg>`}

/* ---------- smart rest ---------- */
let SR_LAST=null;
function smartRest(base){if(ST().smartRest===false||!SR_LAST)return base;const {i,j}=SR_LAST,e=cur&&cur.ex[i];if(!e)return base;const s=e.sets[j];if(!s||s.wu)return base;
 const m=muscleOf(e.n),lower=LOWER.includes(m),rs=ST().rest||{c:150,i:75};let sec=e.c?(lower?Math.max(rs.c,180):rs.c):rs.i;if(s.rir===0)sec+=30;else if(s.rir>=3)sec=Math.max(45,sec-20);return sec}

/* ---------- actions ---------- */
function XP(b){const i=+b.dataset.i;return{
 mxnew:()=>myExSheet($('wAddName')?$('wAddName').value.trim():''),mxsave:myExSave,mxlist:myExList,
 mxt:()=>{b.parentElement.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))},
 mxdel:()=>{const st=ST(),x=(st.myEx||[]).find(e=>e.id===b.dataset.id);if(!x)return;st.myEx=st.myEx.filter(e=>e!==x);delete EX[x.id];delete EX_BY_NAME[x.n];save();myExList();toast('Deleted '+esc(x.n))},
 rdy:()=>{setDay(today(),r=>{r.rdy=r.rdy||{};r.rdy[b.dataset.k]=+b.dataset.v});rdyCard.open=rdyScore()==null;renderToday()},
 rdyedit:()=>{rdyCard.open=1;renderToday()},
 rdyone:()=>{const v=RDY_ONE[+b.dataset.v][1];setDay(today(),r=>{r.rdy={...v}});rdyCard.open=0;renderToday();toast('Thanks. Today\'s targets are set.')},
 rdydet:()=>{rdyCard.detail=1;renderToday()},
 plateau:()=>plateauSheet(i),
 platrange:()=>{cur.ex[i].t=b.dataset.v;persist();closeSheet();renderTrain(1);toast('Rep range changed for this exercise')}}}

function installPro(){if(installPro.done)return;installPro.done=1;
 loadMyEx();
 // readiness + comeback adjust the next target
 const nt0=window.nextTarget;if(nt0)window.nextTarget=function(name,range,beforeId){let t=nt0(name,range,beforeId);if(!t)return t;
  try{const d=beforeId?beforeId.slice(0,10):today();const gap=beforeId?daysSinceLast(beforeId):null;
   if(gap!=null&&gap>=14){const f=gap>=28?.8:.9;t={...t,w:roundW(t.w*f),dSets:0,why:`Welcome back. It has been ${gap} days, so start at ${Math.round(f*100)}% and build up over 2 weeks.`}}
   else if(d===today()){const sc=rdyScore();if(sc!=null&&sc<=2.3)t={...t,w:roundW(t.w*.95),why:'Readiness is low today, so this is 5% lighter. '+t.why}}}catch(e){}return t};
 // Today: check-in card and welcome back
 const oT=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT&&oT(...a);const v=$('v-today');if(!v||v.querySelector('.rdyc'))return;const anchor=v.querySelector('.card.hero')||v.querySelector('.coachline')||v.querySelector('.top');if(!anchor)return;
  let html='';const gap=daysSinceLast(today()+'_~');if(gap!=null&&gap>=14)html+=`<div class="card comeback"><b>Welcome back.</b> <span class="mute">It has been ${gap} days. Weights start a little lighter this week so you can ease in. No catching up needed.</span></div>`;
  if(planDay(DAYKEYS[new Date().getDay()])||rdyScore()!=null||rdyCard.open)html+=rdyCard();anchor.insertAdjacentHTML('afterend',html)};
 // Train: readiness note, plateau chips, create-exercise link
 const oTr=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{oTr&&oTr(...a);const v=$('v-train');if(!v||!cur)return;
  cur.ex.forEach((e,i)=>{const t=nextTarget(e.n,e.t,cur.id),box=v.querySelector(`.ex[data-i="${i}"] .exh .t`);if(t&&/Stalled/.test(t.why)&&box&&!box.querySelector('.platc'))box.insertAdjacentHTML('beforeend',`<button class="chip sm platc" data-a="plateau" data-i="${i}">Plateau coach</button>`)});
  const sc=rdyScore();if(wDate===today()&&sc!=null&&sc<=2.3&&!v.querySelector('.rdynote')){const n=v.querySelector('.note');n&&n.insertAdjacentHTML('afterend',`<div class="note rdynote">Readiness is low today. Targets are 5% lighter. Keep 3 reps in reserve, and it is fine to stop early.</div>`)}
  const add=v.querySelector('[data-a=addex]');if(add&&!v.querySelector('[data-a=mxnew]'))add.parentElement.insertAdjacentHTML('afterend',`<button class="btn sm quiet" data-a="mxnew" style="margin-top:8px">Not in the list? Create an exercise</button>`)};
 // exercise history stats
 const eis=window.exInfoSheet;if(eis)window.exInfoSheet=function(name){eis(name);try{const H=histFor(name);if(!H.length)return;let bw=0,br=0;let vol=0;H.forEach(h=>h.sets.forEach(s=>{const w=num(s.w),r=num(s.r);vol+=w*r;if(w>bw||(w===bw&&r>br)){bw=w;br=r}}));
  const best=Math.max(...H.map(h=>h.best)),hh=[...document.querySelectorAll('#sheetBody h3')].find(x=>x.textContent==='Your history');
  hh&&hh.insertAdjacentHTML('afterend',`<div class="exstats"><div><b>${r1(bw)} × ${br}</b><span>Best set</span></div><div><b>${Math.round(best)}</b><span>Est. 1-rep max (${U()})</span></div><div><b>${H.length}</b><span>Sessions</span></div><div><b>${fmt(vol)}</b><span>Total ${U()} lifted</span></div><div><b>${nice(H[H.length-1].date)}</b><span>Last done</span></div></div>`)}catch(e){}};
 // plate picture
 const ps=window.platesSheet;if(ps)window.platesSheet=function(target){ps(target);const kg=U()==='kg',plates=(ST().plates&&ST().plates[U()])||(kg?[25,20,15,10,5,2.5,1.25]:[45,35,25,10,5,2.5]);
  const draw=()=>{const o=$('plOut');if(!o)return;const t=num($('plT').value),bar=num($('plB').value);let side=(t-bar)/2;const out=[];if(side>0)for(const p of plates){while(side>=p-1e-9){out.push(p);side-=p}}
   const old=o.querySelector('.platesvg');old&&old.remove();if(out.length)o.insertAdjacentHTML('afterbegin',plateSVG(out,bar))};
  $('plT')&&$('plT').addEventListener('input',draw);$('plB')&&$('plB').addEventListener('change',draw);draw()};
 // smarter swaps: best matches first
 const sa=window.swapAny;if(sa)window.swapAny=function(i){sa(i);try{const e=cur.ex[i],cx=exInfo(e.n),box=document.querySelector('#sheetBody .sres');if(!box)return;
  const done=new Set();Object.values(S.sessions).forEach(s=>(s.ex||[]).forEach(x=>done.add(x.n)));
  const score=n=>{const x=EX_BY_NAME[n];if(!x)return 0;return (cx&&x.t===cx.t?2:0)+(done.has(n)?1:0)+(cx&&x.eq===cx.eq?.5:0)};
  const items=[...box.querySelectorAll('.fr')].sort((a,c)=>score(c.querySelector('b').textContent)-score(a.querySelector('b').textContent));items.forEach(x=>box.appendChild(x));
  if(items[0]&&!box.querySelector('.bestm'))items[0].querySelector('.sub').insertAdjacentHTML('afterbegin','<span class="tag red bestm" style="margin-right:6px">Best match</span>');
  box.insertAdjacentHTML('beforebegin','<p class="mute small" style="margin-top:0">Same muscle. Exercises with the same movement type and ones you have done before come first.</p>')}catch(e){}};
 // smart rest
 document.addEventListener('click',ev=>{const b=ev.target.closest('#v-train [data-a=done],#fx [data-a=fxdone]');if(!b)return;if(b.dataset.i!=null)SR_LAST={i:+b.dataset.i,j:+b.dataset.j};else if(window.FX&&cur)SR_LAST={i:FX.i,j:(cur.ex[FX.i]?.sets||[]).findIndex(s=>!s.d)}},true);
 const stT=window.startTimer;if(stT)window.startTimer=function(sec){return stT(smartRest(sec))};
 document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a=rir]');if(!b||ST().smartRest===false)return;try{if(tEnd>Date.now()){const v=+b.dataset.v;const d=v===0?30:v>=3?-20:0;if(d){tEnd+=d*1000;tTot+=d;toast(d>0?'Max effort, so 30 seconds more rest':'Felt easy, so 20 seconds less rest')}}}catch(e){}});
 // settings
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const c=[...document.querySelectorAll('#v-more .card')].find(x=>x.querySelector('h3')?.textContent==='Sounds and feel');
  if(c&&!c.querySelector('[data-pref=smartRest]'))c.insertAdjacentHTML('beforeend',tog('smartRest','Smart rest timer',ST().smartRest!==false,'Longer rest after heavy leg sets and max-effort sets, shorter after easy ones.'));
  const tr=[...document.querySelectorAll('#v-more .card')].find(x=>/Training/.test(x.querySelector('h3')?.textContent||''));if(tr&&!tr.querySelector('[data-a=mxlist]'))tr.insertAdjacentHTML('beforeend',`<button class="btn block" data-a="mxlist" style="margin-top:10px">My exercises (${(ST().myEx||[]).length})</button>`)};
 GLOSS.readyck={t:'Daily check-in',b:'Sleep, energy and soreness each change how much you can lift on a given day. When your check-in is low, today\'s targets drop 5% and you are told to keep 3 reps in reserve. This is a simple rule of thumb based on how lifters adjust training to how they feel day to day. It is not a medical test.'};
 if(window.GLOSS_SRC)GLOSS_SRC.readyck=['refalo','watson'];
}
