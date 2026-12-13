/* Evenfold moments: sounds, a Today screen that responds to your day, PR banners,
   charts you can scrub, the monthly recap and the plan-building preview after setup. */
'use strict';

/* ---------- sound design (all synthesized, original) ---------- */
let SFX=null;
function sfxCtx(){try{SFX=SFX||new (window.AudioContext||window.webkitAudioContext)();if(SFX.state==='suspended')SFX.resume();return SFX}catch(e){return null}}
function tone(c,f,t,d,v,type){const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type=type||'sine';o.frequency.setValueAtTime(f,c.currentTime+t);
 fl.type='lowpass';fl.frequency.value=2400;g.gain.setValueAtTime(.0001,c.currentTime+t);g.gain.exponentialRampToValueAtTime(v,c.currentTime+t+.012);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+t+d);
 o.connect(fl).connect(g).connect(c.destination);o.start(c.currentTime+t);o.stop(c.currentTime+t+d+.05)}
const SOUNDS={
 set:c=>{tone(c,659.25,0,.16,.07,'triangle');tone(c,987.77,.06,.22,.05,'sine')},
 pr:c=>{[523.25,659.25,783.99,1046.5].forEach((f,i)=>tone(c,f,i*.08,.5,.06,'triangle'));tone(c,2093,.34,.6,.02,'sine')},
 ring:c=>{[392,493.88,587.33,783.99].forEach(f=>tone(c,f,0,1.1,.045,'sine'));tone(c,1174.66,.18,.9,.025,'sine')},
 finish:c=>{[440,554.37,659.25].forEach((f,i)=>tone(c,f,i*.1,.7,.055,'triangle'))}};
const SFX_KEY={set:'sfxSet',pr:'sfxPr',ring:'sfxRing',finish:'sfxFinish'};
function sfx(k){if(ST().reduceSound||ST()[SFX_KEY[k]]===false)return;const c=sfxCtx();if(c&&SOUNDS[k])SOUNDS[k](c)}

/* ---------- PR banner + set sounds (works in list view and focus mode) ---------- */
let doneBefore=null;
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=done]');if(!b||!cur)return;const s=cur.ex[+b.dataset.i]?.sets[+b.dataset.j];doneBefore=s?{i:+b.dataset.i,j:+b.dataset.j,d:s.d}:null;sfxCtx()},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-a=done]');if(!b||!doneBefore||!cur)return;const D=doneBefore;doneBefore=null;
 setTimeout(()=>{const ex=cur.ex[D.i],s=ex&&ex.sets[D.j];if(!s||D.d||!s.d)return;if(s.pr){sfx('pr');prBanner(ex,s)}else sfx('set')},0)});
function prBanner(ex,s){let el=$('prb');if(!el){el=document.createElement('div');el.id='prb';el.setAttribute('role','status');document.body.appendChild(el)}
 const est=Math.round(e1rm(num(s.w),num(s.r)));
 el.innerHTML=`<div class="prin"><span class="prbadge">${ic('cup')}</span><div><div class="tiny">New personal record</div><b>${esc(ex.n)}</b><div class="small">${esc(s.w)} ${U()} × ${esc(s.r)} · estimated 1-rep max ${est} ${U()}</div></div></div>`;
 el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(prBanner.t);prBanner.t=setTimeout(()=>el.classList.remove('on'),4200)}

/* ---------- living Today ---------- */
function todayMood(){const h=new Date().getHours();return h<5?'night':h<11?'morning':h<17?'day':h<21?'evening':'night'}
function coachLine(){const t=today(),h=new Date().getHours(),d=dayRec(t),T=tgt(t),tt=totals(t),k=DAYKEYS[new Date().getDay()],p=planDay(k),s=S.sessions[t+'_'+k],done=s&&doneSets(s);
 const weighed=!!S.weighs[t],protLeft=Math.max(0,Math.round(T.p-tt.p)),kLeft=Math.round(T.k-tt.k),steps=num(d.steps);
 if(h<11&&!weighed)return 'Weigh in before breakfast for the most consistent number.';
 if(p&&!done){let best=null;for(const pe of p.ex||[]){const e=EX[pe.id];if(!e)continue;const L=lastFor(e.n,t+'_'+k);if(L){const top=L.sets.filter(x=>!x.wu&&num(x.r)).sort((a,b)=>e1rm(num(b.w),num(b.r))-e1rm(num(a.w),num(a.r)))[0];if(top){best=[e.n,top];break}}}
  return best?`${p.name} today. Last time: ${best[0]} ${best[1].w} × ${best[1].r}. One more rep or a little more weight beats it.`:`${p.name} today. Start light and stop each set with 2 or 3 reps left.`}
 if(done&&protLeft>20)return `Training half done. ${protLeft} g of protein to go to fill the food half.`;
 if(done&&kLeft>150)return `Training done. About ${kLeft} kcal left for today.`;
 if(!p&&!done)return steps>=8000?`Steps are in. ${protLeft?protLeft+' g of protein left today.':'Protein is in too.'}`:`Aim for ${fmt(8000-steps)} more steps and ${protLeft} g of protein today.`;
 if(h>=21)return 'Winding down. 7 to 8 hours of sleep helps recovery and hunger.';
 return protLeft>0?`${protLeft} g of protein left today.`:'Both halves are close. Nice work today.'}

/* ---------- scrub any chart ---------- */
function attachScrub(svg,pts,opt){if(!svg||!pts.length)return;const W=svg.clientWidth||600,H=svg.clientHeight||200,L=40,R=8,T=12,B=24;
 const xs=pts.map(p=>p.x),ys=pts.flatMap(p=>[p.y,p.y2]).filter(v=>v!=null).concat(opt.goal?[opt.goal]:[]);let x0=Math.min(...xs),x1=Math.max(...xs);if(x1===x0){x0-=864e5*3;x1+=864e5*3}
 let y0=Math.min(...ys),y1=Math.max(...ys);const pY=Math.max(1,(y1-y0)*.12);y0-=pY;y1+=pY;const X=x=>L+(x-x0)/(x1-x0)*(W-L-R),Y=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);
 svg.insertAdjacentHTML('beforeend',`<g class="scrub" style="opacity:0"><line class="scl" y1="${T}" y2="${H-B}"/><circle class="scd" r="5.5"/><g class="sct"><rect rx="8" height="34" y="0"/><text class="sv" y="15"/><text class="sdt" y="28"/></g></g>`);
 const g=svg.querySelector('.scrub'),u=opt.unit||'';svg.style.touchAction='pan-y';
 const show=cx=>{const r=svg.getBoundingClientRect(),vx=(cx-r.left)/r.width*W;let best=pts[0],bd=1e9;for(const p of pts){const d=Math.abs(X(p.x)-vx);if(d<bd){bd=d;best=p}}
  const v=opt.y2&&best.y2!=null?best.y2:best.y,px=X(best.x),py=Y(v);g.style.opacity=1;g.querySelector('.scl').setAttribute('transform',`translate(${px} 0)`);g.querySelector('.scd').setAttribute('transform',`translate(${px} ${py})`);
  const txt=(Math.round(v*10)/10)+(u?' '+u:''),dt=nice(ymd(new Date(best.x))),tw=Math.max(txt.length,dt.length)*6.6+16,tx=clamp(px-tw/2,L,W-R-tw),ty=Math.max(0,py-46);
  const tg=g.querySelector('.sct');tg.setAttribute('transform',`translate(${tx} ${ty})`);tg.querySelector('rect').setAttribute('width',tw);tg.querySelector('.sv').textContent=txt;tg.querySelector('.sdt').textContent=dt;
  tg.querySelector('.sv').setAttribute('x',8);tg.querySelector('.sdt').setAttribute('x',8)};
 let on=false;svg.onpointerdown=e=>{on=true;show(e.clientX)};svg.onpointermove=e=>{if(on||e.pointerType==='mouse')show(e.clientX)};
 const off=()=>{on=false;g.style.opacity=0};svg.onpointerup=svg.onpointerleave=svg.onpointercancel=off}

/* ---------- monthly recap ---------- */
function monthStats(ym){const inM=d=>d&&d.slice(0,7)===ym,ss=Object.values(S.sessions).filter(s=>inM(s.date)&&doneSets(s)),rs=Object.values(S.runs).filter(r=>inM(r.date));
 const sets=ss.reduce((a,s)=>a+doneSets(s),0),vol=ss.reduce((a,s)=>a+volume(s),0),prs=ss.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.pr).length,0),0);
 let top=null;ss.forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(x.wu||!num(x.r)||!num(x.w))return;const v=e1rm(num(x.w),num(x.r));if(!top||v>top.v)top={v,n:e.n,w:x.w,r:x.r}})));
 const km=rs.reduce((a,r)=>a+num(r.km),0),long=rs.reduce((a,r)=>num(r.km)>num(a?.km||0)?r:a,null);
 const days=Object.entries(S.days).filter(([d])=>inM(d)),T=d=>tgt(d).p,pdays=days.filter(([d,r])=>(r.items||[]).reduce((a,x)=>a+num(x.p),0)>=T(d)*.9).length;
 const W=weighList().filter(w=>inM(w.id)),dw=W.length>1?r1(num(W[W.length-1].w)-num(W[0].w)):null;
 return{ym,workouts:ss.length,sets,vol,prs,top,km:r1(km),runs:rs.length,long,pdays,logged:days.filter(([,r])=>(r.items||[]).length).length,weighs:W.length,dw}}
function recapMonth(){const n=new Date();if(n.getDate()<=3){n.setDate(0)}return ymd(n).slice(0,7)}
const monthName=ym=>new Date(+ym.slice(0,4),+ym.slice(5,7)-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'});
let RC=null;
function recapOpen(ym){ym=ym||recapMonth();const M=monthStats(ym),u=U(),name=monthName(ym).split(' ')[0];
 const slides=[
  {k:'Your month',big:name,sub:'Here is what you put in. Tap to move on.'},
  {k:'Training',big:String(M.workouts),unit:M.workouts===1?'workout':'workouts',sub:M.sets?`${M.sets} hard sets in total.`:'Log a workout and it shows up here.'},
  {k:'Lifted',big:fmt(M.vol),unit:u,sub:M.top?`Strongest set: ${M.top.n}, ${M.top.w} × ${M.top.r}.${M.prs?` Plus ${M.prs} new record${M.prs===1?'':'s'}.`:''}`:'Every set adds to this number.'},
  {k:'Cardio',big:String(M.km),unit:'km',sub:M.long?`Longest: ${r1(num(M.long.km))} km on ${nice(M.long.date)}.`:'Walks, runs and rides count here.'},
  {k:'Habits',big:String(M.pdays),unit:M.pdays===1?'day':'days',sub:`Days you hit your protein. You logged food on ${M.logged} day${M.logged===1?'':'s'} and weighed in ${M.weighs} time${M.weighs===1?'':'s'}${M.dw!=null?`, ${M.dw<=0?'down':'up'} ${Math.abs(M.dw)} ${u} this month`:''}.`},
  {k:'Next month',big:'Keep going',sub:'Small, steady weeks add up.',share:1}];
 RC={ym,i:0,slides,pal:['dusk','ocean','violet','ember','rose','dusk']};recapRender(1)}
function recapRender(first){let o=$('rcp');
 if(!o){o=document.createElement('div');o.id='rcp';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',RC.week?'Weekly review':'Monthly recap');
  o.innerHTML=`<div class="shcard rcard" data-a="rcnext"><div class="shbg"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div><div class="shgrain"></div><div class="shshade"></div><div class="shin rcbody"></div></div><div class="rcbars"></div><button class="icon-btn rcx" data-a="rcclose" aria-label="Close">${ic('x')}</button>`;
  document.body.appendChild(o);document.body.classList.add('shron')}
 // the background stays mounted between slides so the gradient keeps moving
 const s=RC.slides[RC.i],c=shColors(RC.pal[RC.i]),card=o.querySelector('.rcard');
 card.style.setProperty('--c1',c[0]);card.style.setProperty('--c2',c[1]);card.style.setProperty('--c3',c[2]);
 o.querySelector('.rcbars').innerHTML=RC.slides.map((x,i)=>`<i class="${i<RC.i?'done':i===RC.i?'now':''}"><b></b></i>`).join('');
 o.querySelector('.rcbody').innerHTML=`<div class="shbrand">${SH_MARK}<b>Evenfold</b></div><div class="shmid rcmid ${first?'':'rcin'}"><div class="sheye">${esc(s.k)}</div><div class="rcbig ${s.big.length>6?'long':''}">${esc(s.big)}${s.unit?`<span>${esc(s.unit)}</span>`:''}</div><p class="rcsub">${esc(s.sub)}</p>
 ${s.share?`<button class="btn block rcshare" data-a="rcshare">${ic('share')} ${RC.week?'Share my week':'Share my month'}</button>`:''}</div>`;
 clearTimeout(RC.t);if(!s.share)RC.t=setTimeout(()=>{if(RC){RC.i++;recapRender()}},5200)}
function recapClose(){const o=$('rcp');o&&o.remove();if(RC)clearTimeout(RC.t);RC=null;if(!$('shr'))document.body.classList.remove('shron')}

/* ---------- plan-building preview after setup ---------- */
function buildPreview(){const P=S.profile,st=ST(),days=Object.keys((st.plan||{}).days||{}).length,eq={gym:'the gym',db:'dumbbells at home'}[P.equip]||'your equipment';
 const steps=[`Working out your energy needs from your height, weight and age`,`Setting your calories to about ${fmt(tgt(today()).k)} a day`,`Setting protein to ${tgt(today()).p} g a day`,`Building your ${days}-day plan for ${eq}`,`Choosing exercises with how-to guides for each one`];
 const o=document.createElement('div');o.id='bld';o.innerHTML=`<div class="bldin"><div class="bldmark">${LOGO}</div><h2>Building your plan</h2><ul>${steps.map((s,i)=>`<li style="--i:${i}"><span class="bck">${ic('check',{w:2.6})}</span>${esc(s)}</li>`).join('')}</ul>
  <div class="bldsum" style="--i:${steps.length}"><div><b>${fmt(tgt(today()).k)}</b><span>kcal a day</span></div><div><b>${tgt(today()).p} g</b><span>protein</span></div><div><b>${days}</b><span>days a week</span></div></div>
  <button class="btn pri block bldgo" style="--i:${steps.length+1}" data-a="bldgo">Let's go</button></div>`;document.body.appendChild(o)}
function bldClose(){const o=$('bld');if(!o)return;o.classList.add('out');setTimeout(()=>{o.remove();if(bldClose.pending){bldClose.pending=0;startTour()}},300)}

/* ---------- actions ---------- */
function XN(b){return{rcclose:recapClose,rcnext:()=>{if(!RC)return;if(RC.i<RC.slides.length-1){RC.i++;recapRender()}},recap:()=>recapOpen(),
 rcshare:()=>{const ym=RC.ym;recapClose();shareOpen('month',ym)},bldgo:bldClose}}

function installMoments(){if(installMoments.done)return;installMoments.done=1;
 // sounds settings
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const c=[...document.querySelectorAll('#v-more .card')].find(x=>x.querySelector('h3')?.textContent==='Sounds and feel');
  if(c&&!c.querySelector('[data-pref=sfxSet]'))c.insertAdjacentHTML('beforeend',`<div class="mute tiny" style="margin:12px 0 4px">App sounds</div>${tog('sfxSet','Set done',ST().sfxSet!==false,'A soft tick when you finish a set.')}${tog('sfxPr','Personal record',ST().sfxPr!==false)}${tog('sfxRing','Both halves full',ST().sfxRing!==false,'A short chord when you fill the day ring.')}${tog('sfxFinish','Workout finished',ST().sfxFinish!==false)}`)};
 // living Today
 const oT=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT&&oT(...a);const v=$('v-today');if(!v)return;v.dataset.mood=todayMood();const top=v.querySelector('.top');
  if(top&&!v.querySelector('.coachline'))top.insertAdjacentHTML('afterend',`<p class="coachline">${esc(coachLine())}</p>`)};
 // ring sound once a day when both halves fill
 const sr=window.splitRing;if(sr){window.splitRing=function(l,r,...x){const h=sr(l,r,...x);try{if(l>=1&&r>=1){const k='recomp.ringd';if(localStorage.getItem(k)!==today()){localStorage.setItem(k,today());setTimeout(()=>sfx('ring'),500)}}}catch(e){}return h.replace('ringwrap split','ringwrap split'+(l>=1&&r>=1?' full':''))}}
 // finish sound
 const ss=window.sessSummary;if(ss){window.sessSummary=function(id,fresh){ss(id,fresh);if(fresh)sfx('finish')}}
 // chart scrub
 const ch=window.chart;if(ch){window.chart=function(svg,pts,opt){ch(svg,pts,opt);try{const unit=svg&&svg.id==='gChart'?U():svg&&/Lift|ex/.test(svg.id)?U():'';attachScrub(svg,pts,{...opt,unit})}catch(e){}}}
 // recap entry on Progress, and on Today in the first days of a month
 const oP=AFTER.renderProgress;AFTER.renderProgress=(...a)=>{oP&&oP(...a);const t=document.querySelector('#v-progress .top [data-a=share]');if(t&&!document.querySelector('#v-progress [data-a=recap]'))t.insertAdjacentHTML('beforebegin',`<button class="icon-btn" data-a="recap" aria-label="Monthly recap" style="margin-left:auto">${ic('spark')}</button>`)};
 const oT2=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT2&&oT2(...a);if(new Date().getDate()>3)return;const ym=recapMonth(),M=monthStats(ym);if(!M.workouts&&!M.runs)return;const v=$('v-today'),cl=v&&v.querySelector('.coachline');
  if(cl&&!v.querySelector('.rcready'))cl.insertAdjacentHTML('afterend',`<button class="card rcready" data-a="recap"><span class="li-ic">${ic('spark')}</span><span><b>Your ${monthName(ym).split(' ')[0]} recap is ready</b><span class="sub mute">${M.workouts} workouts, ${fmt(M.vol)} ${U()} lifted</span></span>${ic('chev')}</button>`)};
 // setup preview, and hold the tour until it closes
 const of=window.obFinish;if(of){window.obFinish=function(...a){const r=of.apply(this,a);try{buildPreview()}catch(e){}return r}}
 const stt=window.startTour;if(stt){window.startTour=function(){if($('bld')){bldClose.pending=1;return}return stt()}}
 // month share card
 const sd=window.shData;if(sd){window.shData=function(kind,id){if(kind!=='month')return sd(kind,id);const M=monthStats(id);
  return{eyebrow:'My month',title:monthName(id).split(' ')[0],date:id+'-01',dateText:monthName(id),stats:[[String(M.workouts),'Workouts'],[fmt(M.vol),U()+' lifted'],[String(M.km),'km cardio']],
   rows:[M.top?['Strongest set',M.top.w+' × '+M.top.r]:null,M.prs?['New records',String(M.prs)]:null,['Protein days',String(M.pdays)]].filter(Boolean)}}}}

/* block pinch and double-tap zoom (iOS ignores user-scalable in Safari tabs) */
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
/* double-tap zoom is off through touch-action: manipulation in the CSS, so fast taps on buttons still work */
