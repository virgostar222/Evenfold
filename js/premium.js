/* Evenfold premium pack: moving numbers, the Apple Health bridge and the weekly review story. */
'use strict';

/* ---------- numbers that count up ---------- */
const NUMSEL='.ring-c b,.kpi b,.hero .ring-c b,.bldsum b,.shstats b,.fxprog+span';
const numPrev={};
function countUp(root,key){if(ST().reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 root.querySelectorAll('.ring-c b,.kpi b').forEach((el,i)=>{const txt=el.textContent.trim(),m=txt.match(/^([−\-+]?)([\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;
  const to=parseFloat(m[2].replace(/,/g,'')),dec=(m[2].split('.')[1]||'').length,k=key+i,from=numPrev[k]??0;numPrev[k]=to;if(from===to||!isFinite(to))return;
  const t0=performance.now(),D=Math.min(900,350+Math.abs(to-from)*.4),fmtN=v=>m[1]+(dec?v.toFixed(dec):Math.round(v).toLocaleString())+m[3];
  const step=t=>{const p=Math.min(1,(t-t0)/D),e=1-Math.pow(1-p,3);el.textContent=fmtN(from+(to-from)*e);if(p<1)requestAnimationFrame(step);else el.textContent=txt};requestAnimationFrame(step)})}

/* ---------- Apple Health bridge ----------
   An iPhone Shortcut reads Health and either copies a line like
   "EVENFOLD steps=8123 weight=181.4 sleep=7.2 date=2026-12-13" for the app to paste,
   or opens the app's address with ?health=1&steps=..&weight=..&sleep=.. */
function healthParse(txt){const o={};String(txt||'').replace(/(steps|weight|sleep|date|unit|energy)=([^\s&|,;]+)/gi,(_,k,v)=>{o[k.toLowerCase()]=decodeURIComponent(v)});return o}
function healthApply(o,src){const d=/^\d{4}-\d{2}-\d{2}$/.test(o.date||'')?o.date:today(),done=[];
 if(o.steps&&num(o.steps)>0){setDay(d,r=>{r.steps=String(Math.round(num(o.steps)))});done.push(fmt(Math.round(num(o.steps)))+' steps')}
 if(o.sleep&&num(o.sleep)>0){let h=num(o.sleep);if(h>24)h=h/60;setDay(d,r=>{r.sleep=String(r1(h))});done.push(r1(h)+' h sleep')}
 if(o.weight&&num(o.weight)>0){let w=num(o.weight);const u=(o.unit||'').toLowerCase();if(u==='kg'&&U()==='lb')w=w*2.20462;if(u==='lb'&&U()==='kg')w=w/2.20462;
  if(!u&&U()==='lb'&&w<120)w=w*2.20462;w=r1(w);S.weighs[d]={id:d,w,u:Date.now()};save();done.push(w+' '+U())}
 if(done.length){toast('From Health: '+done.join(', '),3500);ST().healthLast=Date.now();save();typeof render==='function'&&render()}else toast(src==='paste'?'No Health data found. Run the Shortcut first, then paste.':'No Health data in that link')
 return done.length}
async function healthPaste(){try{const t=await navigator.clipboard.readText();if(!/EVENFOLD|steps=|weight=|sleep=/i.test(t)){toast('Nothing from Health on the clipboard. Run the Shortcut first.');return}healthApply(healthParse(t),'paste')}catch(e){toast('Allow paste to bring in Health data')}}
function healthFromURL(){const q=location.search;if(!/health=1|steps=|weight=/.test(q))return;if(!S.profile)return;healthApply(healthParse(q.slice(1).replace(/&/g,' ')),'url');history.replaceState(null,'',location.pathname+location.hash)}
function healthGuide(){const url=location.origin+location.pathname;
 sheet('Connect Apple Health',`<p class="mute" style="margin-top:0">Web apps can't read Health directly, so an iPhone Shortcut passes your numbers in. You set it up once, about 3 minutes.</p>
 <ol class="hsteps">
  <li>Open the <b>Shortcuts</b> app and tap <b>+</b> to make a new shortcut. Name it <b>Evenfold Health</b>.</li>
  <li>Add <b>Find Health Samples</b>: type Steps, start date is today, then add <b>Calculate Statistics</b> set to Sum.</li>
  <li>Add another <b>Find Health Samples</b>: type Weight, sorted latest first, limit 1.</li>
  <li>Optional: add <b>Find Health Samples</b> for Sleep Analysis from yesterday, then <b>Calculate Statistics</b> Sum (in hours).</li>
  <li>Add <b>Text</b> and type: <code>EVENFOLD steps=</code>[Steps sum] <code>weight=</code>[Weight] <code>sleep=</code>[Sleep sum], using the blue variables.</li>
  <li>Add <b>Copy to Clipboard</b>, then <b>Open App</b> and pick Safari, or just switch to Evenfold.</li>
  <li>In Evenfold, tap <b>Paste from Health</b> on Today or here.</li></ol>
 <p class="small mute">To run it daily, add a Personal Automation in Shortcuts (for example, Time of Day at 9 PM) that runs Evenfold Health. Your data stays between your phone's Health app and Evenfold. Nothing goes to a server.</p>
 <p class="tiny mute">Using Evenfold in Safari instead of the home screen? The Shortcut can open <code>${esc(url)}?health=1&amp;steps=…&amp;weight=…</code> instead of copying.</p>
 <button class="btn pri block" data-a="hpaste">${ic('copy')} Paste from Health</button>`)}

/* ---------- weekly review story ---------- */
function rangeStats(from,to){const inR=d=>d&&d>=from&&d<=to,ss=Object.values(S.sessions).filter(s=>inR(s.date)&&doneSets(s)),rs=Object.values(S.runs).filter(r=>inR(r.date));
 const prs=ss.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.pr).length,0),0),days=Object.entries(S.days).filter(([d])=>inR(d));
 const pdays=days.filter(([d,r])=>(r.items||[]).reduce((a,x)=>a+num(x.p),0)>=tgt(d).p*.9).length,steps=days.map(([,r])=>num(r.steps)).filter(Boolean);
 const W=weighList().filter(w=>inR(w.id));
 return{workouts:ss.length,sets:ss.reduce((a,s)=>a+doneSets(s),0),vol:ss.reduce((a,s)=>a+volume(s),0),prs,km:r1(rs.reduce((a,r)=>a+num(r.km),0)),runs:rs.length,pdays,
  steps:steps.length?Math.round(steps.reduce((a,b)=>a+b,0)/steps.length):0,avg:W.length?r1(W.reduce((a,w)=>a+num(w.w),0)/W.length):null}}
function weekOpen(){const mon=addDays(monOf(today()),new Date().getDay()===0?0:-7),sun=addDays(mon,6),M=rangeStats(mon,sun),P=rangeStats(addDays(mon,-7),addDays(mon,-1)),u=U();
 const nm=addDays(sun,1),T=tgt(nm),planned=Object.keys((ST().plan||{}).days||{}).length,dW=M.avg!=null&&P.avg!=null?r1(M.avg-P.avg):null;
 const slides=[
  {k:'Your week',big:short(mon)+' – '+short(sun),sub:'A quick look back, then the plan for next week.'},
  {k:'Training',big:String(M.workouts),unit:M.workouts===1?'workout':'workouts',sub:`${M.sets} hard sets, ${fmt(M.vol)} ${u} lifted${M.prs?`, and ${M.prs} new record${M.prs===1?'':'s'}`:''}.${P.workouts?` Last week: ${P.workouts}.`:''}`},
  {k:'Moving',big:fmt(M.steps),unit:'steps a day',sub:M.km?`Plus ${M.km} km of cardio.`:'Walks count. Aim for about 8,000 a day.'},
  {k:'Food and weight',big:String(M.pdays),unit:'of 7 days',sub:`on protein.${M.avg!=null?` Weekly average ${M.avg} ${u}${dW!=null?`, ${dW<=0?'down':'up'} ${Math.abs(dW)} from last week`:''}.`:''}`},
  {k:'Next week',big:fmt(T.k),unit:'kcal a day',sub:`${T.p} g protein and ${planned} training day${planned===1?'':'s'}. ${dW!=null&&dW>0.5?'Weight went up a little; one week means little, so keep going and watch the trend.':M.workouts<planned?'Try to fit in every planned session; shorter is better than skipped.':'Same plan, a little more weight or one more rep where you can.'}`,share:1}];
 RC={ym:recapMonth(),i:0,slides,pal:['ocean','violet','dusk','ember','rose'],week:{mon,sun}};recapRender(1)}

function XO(b){return{hpaste:()=>healthPaste(),rcshare:()=>{const w=RC&&RC.week,ym=RC&&RC.ym;recapClose();w?shareOpen('week',w.mon):shareOpen('month',ym)},hguide:healthGuide,weekrev:weekOpen,
 recapmenu:()=>sheet('Recaps',`<button class="choice" data-a="weekrev"><b>Week in review</b><span>Your last 7 days and the plan for next week.</span></button><button class="choice" data-a="recap"><b>${esc(monthName(recapMonth()))}</b><span>Your month as a story you can share.</span></button>`)}}

function installPremium(){if(installPremium.done)return;installPremium.done=1;
 ['renderToday','renderFood','renderProgress'].forEach(n=>{const o=AFTER[n];AFTER[n]=(...a)=>{o&&o(...a);const v=$('v-'+n.slice(6).toLowerCase());v&&countUp(v,n)}});
 const oT=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT&&oT(...a);const v=$('v-today');if(!v)return;const cl=v.querySelector('.coachline');
  if(cl&&ST().healthOn&&!v.querySelector('[data-a=hpaste]'))cl.insertAdjacentHTML('afterend',`<button class="chip sm hchip" data-a="hpaste">${ic('copy')} Paste from Health</button>`);
  const dw=new Date().getDay();if(cl&&(dw===0||dw===1)&&Object.values(S.sessions).some(s=>doneSets(s))&&!v.querySelector('.wkready'))cl.insertAdjacentHTML('afterend',`<button class="card rcready wkready" data-a="weekrev"><span class="li-ic">${ic('cal')}</span><span><b>Your week in review is ready</b><span class="sub mute">What you did, and next week's plan</span></span>${ic('chev')}</button>`)};
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const h=[...document.querySelectorAll('#v-more .card')].find(c=>c.querySelector('h3')?.textContent==='Help');
  if(h&&!h.querySelector('[data-a=hguide]'))h.insertAdjacentHTML('afterbegin',`<button class="btn block" style="margin-bottom:8px" data-a="hguide">${ic('spark')} Connect Apple Health</button>`)};
 // the Progress recap button now offers week or month
 const oP=AFTER.renderProgress;AFTER.renderProgress=(...a)=>{oP&&oP(...a);const r=document.querySelector('#v-progress [data-a=recap]');r&&(r.dataset.a='recapmenu')};
 const hp=healthPaste;window.healthPaste=async function(){ST().healthOn=1;save();return hp()};
 const sd=window.shData;window.shData=function(kind,id){if(kind!=='week')return sd(kind,id);const M=rangeStats(id,addDays(id,6));
  return{eyebrow:'My week',title:short(id)+' – '+short(addDays(id,6)),date:id,dateText:'Week in review',stats:[[String(M.workouts),'Workouts'],[fmt(M.vol),U()+' lifted'],[fmt(M.steps),'Steps a day']],rows:[['Protein days',M.pdays+' of 7'],M.km?['Cardio',M.km+' km']:null,M.prs?['New records',String(M.prs)]:null].filter(Boolean)}};
 setTimeout(()=>{try{healthFromURL()}catch(e){}},900)}
