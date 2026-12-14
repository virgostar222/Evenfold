/* Evenfold: three everyday helpers (v1.26).
   1) Close my macros: suggests 1 to 2 foods you already eat to fill what is left today.
   2) Short on time: fits today's workout into 15 to 45 minutes (keeps key lifts, trims sets, pairs the rest).
   3) Something hurts: eases one body area for a few days by flagging and swapping exercises that load it. */
(function(){
const SAFE_SRC='nhs_pain';
/* ---------- 1. Close my macros ---------- */
function eatenOn(d){return (dayRec(d).items||[]).reduce((a,x)=>({k:a.k+num(x.k),p:a.p+num(x.p),c:a.c+num(x.c),f:a.f+num(x.f)}),{k:0,p:0,c:0,f:0})}
function remaining(d){const T=tgt(d),E=eatenOn(d);return{k:T.k-E.k,p:T.p-E.p,c:T.c-E.c,f:T.f-E.f}}
function pool(){const out=[],seen=new Set();const add=(o)=>{const key=o.n.toLowerCase();if(seen.has(key)||!(o.k>0))return;seen.add(key);out.push(o)};
 const favs=ST().favs||[];
 recentFoods().forEach(x=>add({n:x.n,base:x.q||'1 serving',k:num(x.k),p:num(x.p),c:num(x.c),f:num(x.f),fam:2}));
 allFoods().forEach(f=>{if(favs.includes(f.n))add({n:f.n,a:f.a,u:f.u,k:f.k,p:f.p,c:f.c,f:f.f,fam:2})});
 FOODS.forEach(f=>{if(f.src)return;add({n:f.n,a:f.a,u:f.u,k:f.k,p:f.p,c:f.c,f:f.f,fam:0})});
 return out}
const MULTS=[.5,1,1.5,2];
function portionLabel(o,m){if(o.base!=null){return m===1?o.base:(m+'× '+o.base)}const a=r1(o.a*m);return a+' '+o.u}
function score(R,t,items){const tP=Math.max(0,R.p),tK=Math.max(0,R.k),tC=Math.max(0,R.c),tF=Math.max(0,R.f);
 const dp=t.p-tP,dk=t.k-tK;let e=(dp<0?-dp*4*3:dp*4*.4)+(dk>0?dk*2.2:-dk*.7)+Math.abs(t.c-tC)*4*.25+Math.abs(t.f-tF)*9*.25;
 e+=(items-1)*35;return e}
function solve(R){const P=pool();const opts=[];
 for(const o of P)for(const m of MULTS)opts.push({o,m,k:o.k*m,p:o.p*m,c:o.c*m,f:o.f*m,fam:o.fam});
 const res=[];
 for(const a of opts){if(a.k>R.k+120)continue;res.push({it:[a],t:a,s:score(R,a,1)-a.fam*12})}
 const lim=opts.filter(a=>a.k<=R.k+60);
 for(let i=0;i<lim.length;i++){const a=lim[i];for(let j=i+1;j<lim.length;j++){const b=lim[j];if(a.o===b.o)continue;const t={k:a.k+b.k,p:a.p+b.p,c:a.c+b.c,f:a.f+b.f};if(t.k>R.k+120)continue;
  res.push({it:[a,b],t,s:score(R,t,2)-(a.fam+b.fam)*6})}}
 res.sort((x,y)=>x.s-y.s);const pick=[],used=new Set();
 for(const r of res){const names=r.it.map(x=>x.o.n);if(names.some(n=>used.has(n)))continue;pick.push(r);names.forEach(n=>used.add(n));if(pick.length>=3)break}
 return pick}
let cmLast=[];
function mealsLeft(){const L=MEALSL(),m=typeof nowMeal==='function'?nowMeal():L[L.length-1];const i=L.indexOf(m);return Math.max(1,i<0?1:L.length-i)}
function closeMacros(){const d=typeof fDate!=='undefined'?fDate:today();const R=remaining(d);const n=d===today()?mealsLeft():1;
 const G=n>1?{k:Math.max(350,R.k/n),p:Math.max(25,R.p/n),c:Math.max(0,R.c/n),f:Math.max(0,R.f/n)}:R;
 const head=`<div class="cmrem"><div><b>${fmt(Math.max(0,R.k))}</b><span>kcal left</span></div><div><b>${fmt(Math.max(0,R.p))} g</b><span>protein</span></div><div><b>${fmt(Math.max(0,R.c))} g</b><span>carbs</span></div><div><b>${fmt(Math.max(0,R.f))} g</b><span>fat</span></div></div>`;
 if(R.k<120&&R.p<10){sheet('Close my macros',head+`<div class="empty">You are basically there for today. Nice work. If you are still hungry, vegetables, fruit or a protein shake are easy wins.</div>`);return}
 const S3=solve(G);cmLast=S3;
 const meal=typeof nowMeal==='function'?nowMeal():'Snack';
 sheet('Close my macros',head+`<p class="mute small" style="margin:4px 0 10px">${n>1?`You still have ${n} meals today, so these aim for about ${fmt(G.k)} kcal and ${fmt(G.p)} g protein now. `:''}Ideas use foods you log, so they should be easy to make. Tap one to add it to ${esc(meal)}.</p>`+
  (S3.length?S3.map((r,i)=>`<button class="cmopt" data-cm="${i}"><div class="cmit">${r.it.map(x=>`<b>${esc(x.o.n)}</b><span>${esc(portionLabel(x.o,x.m))}</span>`).join('')}</div><div class="cmsum">${fmt(r.t.k)} kcal · P ${fmt(r.t.p)} · C ${fmt(r.t.c)} · F ${fmt(r.t.f)}</div></button>`).join(''):'<div class="empty">Log a few meals first and ideas will show up here.</div>')
  +`<p class="mute tiny" style="text-align:center;margin-top:10px">Close is good enough. Hitting protein and staying near your calories matters most.</p>`)}
function addCombo(i){const r=cmLast[i];if(!r)return;const d=typeof fDate!=='undefined'?fDate:today();const meal=typeof nowMeal==='function'?nowMeal():'Snack';
 setDay(d,rec=>r.it.forEach(x=>rec.items.push({n:x.o.n,q:portionLabel(x.o,x.m),m:meal,k:x.k,p:x.p,c:x.c,f:x.f})));closeSheet();renderFood();toast('Added to '+esc(meal))}
function foodHook(){const v=$('v-food');if(!v||v.querySelector('.cmlink'))return;if(typeof fDate!=='undefined'&&fDate!==today())return;
 const p=[...v.querySelectorAll('p.mute.small')].find(x=>/Eaten|Mangé|Comido/.test(x.textContent));if(!p)return;const R=remaining(today());if(R.k<150&&R.p<15)return;
 p.insertAdjacentHTML('afterend',`<button class="cmlink" data-cmopen="1">${ic('spark')} Close my macros</button>`)}

/* ---------- 2. Short on time ---------- */
const WORK=40;
function restOf(e){const r=ST().rest||{c:150,i:75};return e.c?r.c:r.i}
function estMin(ex){let s=300;for(let i=0;i<ex.length;i++){const e=ex[i],n=e.sets.filter(x=>!x.wu).length;
 if(e.ss&&ex[i+1]){const b=ex[i+1],m=Math.max(n,b.sets.filter(x=>!x.wu).length);s+=m*(WORK*2+Math.max(restOf(e),restOf(b)));i++;continue}
 s+=n*(WORK+restOf(e))}return Math.round(s/60)}
const logged=e=>e.sets.some(s=>s.w||s.r||s.d);
function fitPlan(ex0,mins){const ex=JSON.parse(JSON.stringify(ex0)).map((e,i)=>({...e,_i:i}));const notes={trim:[],pair:[],skip:[]};
 const fits=L=>estMin(L)<=mins;if(fits(ex))return{ex,notes,same:1};
 // a) trim compounds to 3 sets and isolation to 2 (unlogged only)
 ex.forEach(e=>{if(logged(e))return;const w=e.sets.filter(s=>!s.wu),cap=e.c?3:2;if(w.length>cap){e.sets=e.sets.filter(s=>s.wu).concat(w.slice(0,cap));notes.trim.push(e.n)}});
 if(fits(ex))return{ex,notes};
 // b) pair isolation moves (and remaining non-key moves) into supersets
 const iso=ex.filter(e=>!e.c&&!logged(e)&&!e.ss);for(let k=0;k+1<iso.length;k+=2){const a=iso[k],b=iso[k+1];const ia=ex.indexOf(a);ex.splice(ex.indexOf(b),1);ex.splice(ia+1,0,b);a.ss=1;notes.pair.push(a.n+' + '+b.n)}
 if(fits(ex))return{ex,notes};
 // c) compounds down to 2 sets beyond the first two
 ex.forEach((e,i)=>{if(logged(e)||!e.c||i<2)return;const w=e.sets.filter(s=>!s.wu);if(w.length>2){e.sets=e.sets.filter(s=>s.wu).concat(w.slice(0,2));if(!notes.trim.includes(e.n))notes.trim.push(e.n)}});
 // d) drop from the end: isolation first, then compounds, keep at least 2 exercises
 while(!fits(ex)&&ex.length>2){let j=-1;for(let i=ex.length-1;i>=0;i--){if(!ex[i].c&&!logged(ex[i])){j=i;break}}
  if(j<0)for(let i=ex.length-1;i>=2;i--){if(!logged(ex[i])){j=i;break}}if(j<0)break;
  const gone=ex.splice(j,1)[0];notes.skip.push(gone.n);if(ex[j-1]&&ex[j-1].ss&&!ex[j])ex[j-1].ss=0;if(ex[j-1]&&ex[j-1].ss&&ex[j]&&gone.ss===undefined)ex[j-1].ss=0}
 ex.forEach((e,i)=>{if(e.ss&&!ex[i+1])e.ss=0});
 const kept=new Set(ex.map(e=>e.n));notes.trim=notes.trim.filter(n=>kept.has(n));notes.pair=notes.pair.filter(t=>t.split(' + ').every(n=>kept.has(n)));
 return{ex,notes}}
let tbPlan=null;
function timeSheet(sel){const full=cur.full||cur.ex;const now=estMin(cur.ex);const m=sel||25;const plan=fitPlan(full,m);tbPlan=plan;
 const chips=[15,25,35,45].map(x=>`<button class="chip ${x===m?'on':''}" data-tbm="${x}">${x} min</button>`).join('');
 const keep=plan.ex.map(e=>`<li><b>${esc(e.n)}</b><span class="mute"> · ${e.sets.filter(s=>!s.wu).length} sets${e.ss?' · superset with next':''}</span></li>`).join('');
 const L=(t,a)=>a.length?`<p class="small" style="margin:8px 0 2px"><b>${t}</b></p><p class="mute small" style="margin:0">${a.map(esc).join(', ')}</p>`:'';
 sheet('Short on time?',`<p class="mute small" style="margin-top:0">This workout takes about ${now} min as planned${cur.full?' (already shortened)':''}. Pick how long you have.</p><div class="sbnames" style="margin:8px 0 12px">${chips}</div>
 ${plan.same?`<div class="empty">The full workout already fits in ${m} minutes.</div>`:`<div class="card flat"><div class="hd"><h3>About ${estMin(plan.ex)} min</h3></div><ul class="tbl">${keep}</ul>${L('Fewer sets',plan.notes.trim)}${L('Paired up',plan.notes.pair)}${L('Skipped today',plan.notes.skip)}</div>
 <p class="mute tiny">Big lifts stay first. Two hard sets still build muscle when time is short, and a short workout beats a skipped one.</p>
 <button class="btn pri block" data-tbgo="1">Use the ${m} minute version</button>`}
 ${cur.full?`<button class="btn block quiet" style="margin-top:8px" data-tbreset="1">Back to the full workout</button>`:''}`)}
function applyTime(){if(!tbPlan||tbPlan.same)return;if(!cur.full)cur.full=JSON.parse(JSON.stringify(cur.ex));
 cur.ex=tbPlan.ex.map(e=>{const o={...e};delete o._i;return o});persist();closeSheet();renderTrain(1);toast('Workout fitted. Big lifts first.')}
function resetTime(){if(!cur.full)return;const keep=cur.ex;const full=cur.full;
 cur.ex=full.map(e=>{const k=keep.find(x=>x.n===e.n);return k&&logged(k)?{...k,sets:k.sets.length>=e.sets.length?k.sets:k.sets.concat(e.sets.slice(k.sets.length)),ss:e.ss}:e});delete cur.full;persist();closeSheet();renderTrain(1);toast('Back to the full workout')}

/* ---------- 3. Something hurts ---------- */
const AREAS={
 shoulder:{l:'Shoulder',m:['Shoulders','Chest'],re:/press|bench|dip|fly|flye|raise|push-?up|pullover|upright|overhead|snatch|jerk/i},
 elbow:{l:'Elbow',m:['Triceps','Biceps'],re:/curl|extension|skull|dip|close-grip|pushdown|kickback|chin-?up/i},
 wrist:{l:'Wrist',m:[],re:/push-?up|front squat|clean|curl|bench|barbell press|plank/i},
 back:{l:'Lower back',m:[],re:/deadlift|good morning|barbell row|bent-over|back squat|rdl|romanian|stiff-leg|hyperextension|swing/i},
 hip:{l:'Hip',m:['Glutes','Adductors'],re:/squat|lunge|split|deadlift|hip thrust|bridge|step-?up|adductor|abductor/i},
 knee:{l:'Knee',m:['Quads'],re:/squat|lunge|split|leg press|extension|step-?up|jump|hack|sissy/i},
 ankle:{l:'Ankle',m:['Calves'],re:/lunge|jump|calf|step-?up|run|split|skip/i}};
const painOn=()=>{const p=ST().pain;return p&&p.until>=today()?p:null};
function risky(n,p){const A=AREAS[p.area];if(!A)return false;const m=muscleOf(n);return A.re.test(n)||(A.m.includes(m)&&p.level>1)}
const FALLBACK={knee:['Hamstrings','Glutes'],ankle:['Hamstrings','Glutes'],hip:['Hamstrings','Quads'],back:['Quads','Hamstrings','Glutes'],shoulder:['Back','Biceps','Triceps'],elbow:['Back','Shoulders','Chest'],wrist:['Back','Shoulders']};
function safeAlt(e,p){const m=muscleOf(e.n),eq=S.profile.equip,inS=new Set(cur.ex.map(x=>x.n));const ok=x=>x.n!==e.n&&!inS.has(x.n)&&!risky(x.n,p)&&(eq!=='db'||x.eq!=='gym');
 const sort=L=>L.sort((a,b)=>(a.eq==='gym'?0:1)-(b.eq==='gym'?0:1)||(a.t==='I'?0:1)-(b.t==='I'?0:1));
 let L=sort(Object.values(EX).filter(x=>x.m===m&&ok(x)));if(L[0])return L[0];
 for(const fm of FALLBACK[p.area]||[]){L=sort(Object.values(EX).filter(x=>x.m===fm&&ok(x)));if(L[0])return L[0]}return null}
function painSheet(){const p=painOn()||{};const area=p.area||'',lvl=p.level||1,days=p.days||5;
 sheet('Something hurts?',`<p class="mute small" style="margin-top:0">Pick the area. For the next few days, the app flags exercises that load it and offers gentler swaps.</p>
 <div class="pnchips" id="pnA">${Object.entries(AREAS).map(([k,a])=>`<button class="chip ${k===area?'on':''}" data-pna="${k}">${a.l}</button>`).join('')}</div>
 <p class="small" style="margin:12px 0 6px"><b>How does it feel?</b></p><div class="seg" id="pnL"><button class="${lvl===1?'on':''}" data-pnl="1">Mild ache or stiff</button><button class="${lvl===2?'on':''}" data-pnl="2">Sore when I move it</button></div>
 <p class="small" style="margin:12px 0 6px"><b>For how long?</b></p><div class="seg" id="pnD">${[3,5,7].map(d=>`<button class="${d===days?'on':''}" data-pnd="${d}">${d} days</button>`).join('')}</div>
 <div class="card flat pnwarn"><b>See a doctor or physiotherapist</b> if the pain is sharp, came from a fall or a pop, causes swelling, numbness or weakness, wakes you at night, or is not getting better after a few weeks. Stop any exercise that makes it sharply worse.${typeof srcHTML==='function'?srcHTML([SAFE_SRC]):''}</div>
 <button class="btn pri block" data-pngo="1" style="margin-top:10px">Ease this area</button>${p.area?`<button class="btn block quiet" style="margin-top:8px" data-pnclear="1">It feels fine now</button>`:''}`,()=>{const box=$('sheetBody');box._pn={area,lvl,days}})}
function painSet(){const s=$('sheetBody')._pn;if(!s||!s.area){toast('Pick an area first');return}ST().pain={area:s.area,level:s.lvl,days:s.days,until:addDays(today(),s.days-1),since:today()};save();closeSheet();renderTrain(1);toast('Easing your '+AREAS[s.area].l.toLowerCase()+' for '+s.days+' days')}
function painClear(){delete ST().pain;save();closeSheet();renderTrain(1);toast('Glad it feels better')}
function painSwapAll(){const p=painOn();if(!p)return;let n=0;cur.ex.forEach(e=>{if(logged(e)||!risky(e.n,p))return;const a=safeAlt(e,p);if(a){e.alt=e.n;e.n=a.n;e.id=a.id;e.c=a.t==='C'?1:0;n++}});persist();renderTrain(1);toast(n?n+' exercise'+(n>1?'s':'')+' swapped':'No gentler swaps found. Go light or skip them today.')}
function trainHook(){const v=$('v-train');if(!v)return;const wu=v.querySelector(':scope > .wurow');
 if(wu&&!v.querySelector('.tbrow'))wu.insertAdjacentHTML('afterend',`<div class="wurow slim tbrow"><button class="linkbtn" data-tbopen="1">Short on time?</button><span class="mute">·</span><button class="linkbtn" data-pnopen="1">${painOn()?'Easing your '+esc(AREAS[painOn().area].l.toLowerCase()):'Something hurts?'}</button></div>`);
 const p=painOn();if(!p)return;let cnt=0;
 v.querySelectorAll('.ex').forEach(el=>{const e=cur.ex[+el.dataset.i];if(!e||!risky(e.n,p))return;cnt++;const h=el.querySelector('.exh h3');if(h&&!h.querySelector('.pntag'))h.insertAdjacentHTML('beforeend',`<span class="tag pntag">Easy on ${esc(AREAS[p.area].l.toLowerCase())}</span>`)});
 if(cnt&&!v.querySelector('.pnbar')){const anchor=v.querySelector('.tbrow')||wu;anchor&&anchor.insertAdjacentHTML('afterend',`<div class="pnbar"><span>${cnt} exercise${cnt>1?'s':''} ${cnt>1?'load':'loads'} your ${esc(AREAS[p.area].l.toLowerCase())}. Go lighter, or swap ${cnt>1?'them':'it'}.</span><button class="btn sm" data-pnswap="1">Swap</button></div>`)}}


/* ---------- 4. Daily steps on Cardio ---------- */
function cardioHook(){const v=$('v-cardio');if(!v||typeof gps!=='undefined'&&gps)return;if(v.querySelector('.stepsc'))return;
 const man=$('rKm')&&$('rKm').closest('.card');if(!man)return;const rec=dayRec(today());
 const p=man.querySelector('p.mute.small');if(p&&!p.dataset.s){p.dataset.s=1;p.textContent='Treadmill, class, or a walk you timed? Add the distance and time.'}
 man.insertAdjacentHTML('afterend',`<div class="card stepsc"><div class="hd"><h3>Daily steps</h3>${rec.steps?`<span class="mute small">Today ${fmt(num(rec.steps))}</span>`:''}</div><p class="mute small" style="margin-top:0">Walked around all day? Copy the steps and distance from your phone's health or fitness app. Works for past days too. To remove a day's steps, pick the date, clear the boxes and save.</p>
 <div class="grid2"><label class="f">Date<input type="date" id="stDate" value="${today()}" max="${today()}"></label><label class="f">Steps<input type="number" inputmode="numeric" id="stN" value="${esc(rec.steps||'')}" placeholder="7,500"></label>
 <label class="f" style="grid-column:1/-1">Distance km (optional)<input type="number" inputmode="decimal" id="stKm" value="${esc(rec.stepKm||'')}" placeholder="5.4"></label></div>
 <button class="btn block" style="margin-top:10px" data-stsave="1">Save steps</button></div>`);
 $('stDate').addEventListener('change',()=>{const r=dayRec($('stDate').value||today());$('stN').value=r.steps||'';$('stKm').value=r.stepKm||''})}
function saveSteps(){const d=$('stDate').value||today(),n=Math.round(num($('stN').value)),km=num($('stKm').value);const had=dayRec(d);if(!n&&!km&&!had.steps&&!had.stepKm){toast('Add your steps');return}
 setDay(d,r=>{if(n)r.steps=String(n);else delete r.steps;if(km)r.stepKm=km;else delete r.stepKm});renderCardio();toast(!n&&!km?'Steps removed for '+(d===today()?'today':nice(d)):d===today()?'Steps saved for today':'Steps saved for '+nice(d))}

window.installEveryday=function(){if(installEveryday.done)return;installEveryday.done=1;
 if(typeof SRC!=='undefined')SRC[SAFE_SRC]=['NHS: Back pain, when to get medical help','https://www.nhs.uk/conditions/back-pain/'];
 const w=(n,f)=>{const o=AFTER[n];AFTER[n]=(...a)=>{o&&o(...a);try{f()}catch(e){console.error(e)}}};
 w('renderFood',foodHook);w('renderTrain',trainHook);w('renderCardio',cardioHook);
 document.addEventListener('click',e=>{const b=e.target.closest('[data-cmopen],[data-cm],[data-tbopen],[data-tbm],[data-tbgo],[data-tbreset],[data-pnopen],[data-pna],[data-pnl],[data-pnd],[data-pngo],[data-pnclear],[data-pnswap],[data-stsave]');if(!b)return;const d=b.dataset;
  if(d.cmopen)return closeMacros();if(d.cm!=null)return addCombo(+d.cm);
  if(d.tbopen)return timeSheet();if(d.tbm)return timeSheet(+d.tbm);if(d.tbgo)return applyTime();if(d.tbreset)return resetTime();
  if(d.stsave)return saveSteps();if(d.pnopen)return painSheet();if(d.pngo)return painSet();if(d.pnclear)return painClear();if(d.pnswap)return painSwapAll();
  const s=$('sheetBody')._pn;if(!s)return;
  if(d.pna){s.area=d.pna;document.querySelectorAll('[data-pna]').forEach(x=>x.classList.toggle('on',x===b))}
  if(d.pnl){s.lvl=+d.pnl;document.querySelectorAll('[data-pnl]').forEach(x=>x.classList.toggle('on',x===b))}
  if(d.pnd){s.days=+d.pnd;document.querySelectorAll('[data-pnd]').forEach(x=>x.classList.toggle('on',x===b))}})};
window._everyday={solve,remaining,fitPlan,estMin,risky};
})();
