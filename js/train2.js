/* Evenfold: Train summary (v1.30). A calm overview on Train that matches Cardio:
   the day pills become week rings (sets done vs planned), a compact "this week" ring card sits above the workout,
   and Volume / Sets / Best lift / Streak tiles sit under the workout so logging stays first. */
(function(){
const planned=(k,d)=>{const pd=planDay(k);if(!pd)return 0;const ph=phase(weekOf(d));return pd.ex.reduce((s,e)=>s+ph.sets(e.s),0)};
const sessOf=(d,k)=>S.sessions[d+'_'+k]||null;
function dayP(d,k){const s=sessOf(d,k),pl=planned(k,d),dn=s?doneSets(s):0;if(s&&s.fin&&dn)return 1;return pl?Math.min(1,dn/pl):dn?1:0}
function ring(p,size,w,dim){const r=(size-w)/2,c=size/2,L=2*Math.PI*r;return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="${w}" ${dim?'stroke-width="2" opacity=".8"':''}/>
 <circle class="c2rg" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--red)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-Math.min(1,p))}" transform="rotate(-90 ${c} ${c})" ${p<=0?'opacity="0"':''}/></svg>`}
function bars(vals,lbl,now){const mx=Math.max(1,...vals);return `<div class="c2bars">${vals.map((v,i)=>`<i style="--h:${Math.max(3,v/mx*100)}%" class="${i===now?'now':''}"></i>`).join('')}</div><div class="c2bl">${lbl.map(x=>`<span>${x}</span>`).join('')}</div>`}
const shortName=n=>{n=String(n||'');if(n.length<=9)return n;const w=n.split(/\s+/),l=w[w.length-1];return (w.length>1&&l.length<=2?w[0]+' '+l:w[0]).slice(0,10)};
function weekRow(){const mon=monOf(wDate),t=today();
 return `<div class="t2week" role="tablist">${ORDER.map((k,i)=>{const d=addDays(mon,i),pd=planDay(k),fut=d>t,p=fut?0:dayP(d,k),s=sessOf(d,k);
  return `<button class="t2d ${k===wDay?'on':''} ${d===t?'today':''} ${fut?'fut':''} ${pd?'':'rest'}" data-a="wday" data-d="${k}" role="tab" aria-selected="${k===wDay}" aria-label="${esc(DAYNAME[k])} ${parse(d).getDate()}, ${pd?esc(pd.name):'rest day'}${p?', '+Math.round(p*100)+' percent done':''}">
  <span class="t2l">${DAYNAME[k][0]}</span>${ring(p,36,5,!pd&&!(s&&doneSets(s)))}<span class="t2n">${pd?esc(shortName(pd.name)):'Rest'}</span></button>`}).join('')}</div>`}
function weekStats(mon){const t=today();let done=0,plan=0,sets=0,vol=0;
 ORDER.forEach((k,i)=>{const d=addDays(mon,i);if(planDay(k))plan++;const s=sessOf(d,k);if(s&&doneSets(s)){done++;sets+=doneSets(s);vol+=volume(s)}});
 // extra sessions logged on other keys (custom days) still count
 return{done,plan:Math.max(plan,done),sets,vol}}
function moveCard(){const W=weekStats(monOf(today())),p=W.plan?Math.min(1,W.done/W.plan):0;
 return `<button class="card t2move" data-t2go="tiles"><div class="t2ring">${ring(p,110,14)}<div class="c2c"><b>${W.done}<small>/${W.plan}</small></b><span>workouts</span></div></div>
 <div class="c2mv"><span class="mute small">This week</span><b class="t2big">${fmt(W.sets)}<small> sets</small></b><span class="mute small">${W.vol?fmt(Math.round(W.vol))+' '+U()+' lifted':'Finish a set to start your week'}</span></div></button>`}
function bestRecent(){let best=null;const top={};
 Object.values(S.sessions).sort((a,b)=>a.date<b.date?-1:1).forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(x.wu||!num(x.w)||!num(x.r))return;const v=e1rm(num(x.w),num(x.r));
  if(!top[e.n]||v>top[e.n]){const first=!top[e.n];top[e.n]=v;if(!first||!best||s.date>=best.d)best={n:e.n,w:x.w,r:x.r,d:s.date,v,first}}})));return best}
function tiles(){const t=today(),mon=monOf(t);
 const weeks=Array.from({length:6},(_,i)=>addDays(mon,(i-5)*7)),wv=weeks.map(m=>weekStats(m).vol);
 const days=ORDER.map((k,i)=>{const s=sessOf(addDays(mon,i),k);return s?doneSets(s):0}),ti=ORDER.indexOf(DAYKEYS[parse(t).getDay()]);
 const b=bestRecent(),sw=typeof streakWeeks==='function'?streakWeeks():0;
 const B=typeof badgeList==='function'?badgeList():[],got=B.filter(x=>x.got).length;
 return `<div class="t2tiles"><h3 class="c2h">Your training</h3><div class="c2grid">
  <button class="card c2tile" data-t2go="progress"><div class="hd"><h3>Volume</h3>${ic('chev')}</div><b class="c2n">${wv[5]>=10000?r1(wv[5]/1000)+'<small>k</small>':fmt(Math.round(wv[5]))}<small> ${U()}</small></b>${bars(wv,weeks.map((m,i)=>i===5?'Now':parse(m).getDate()),5)}</button>
  <button class="card c2tile" data-t2go="progress"><div class="hd"><h3>Sets</h3>${ic('chev')}</div><b class="c2n">${fmt(days.reduce((a,v)=>a+v,0))}<small> this week</small></b>${bars(days,ORDER.map(k=>DAYNAME[k][0]),ti)}</button>
  <button class="card c2tile" data-t2go="progress"><div class="hd"><h3>Best lift</h3>${ic('chev')}</div>${b?`<span class="c2ic">${ic('trophy')}</span><b class="c2s">${esc(b.n)}</b><b class="c2n sm">${esc(b.w)} ${U()} × ${esc(b.r)}</b><span class="tiny mute">${b.first?'First log':'New best'} · ${esc(nice(b.d))}</span>`:'<span class="mute small">Your best sets show up here as you log.</span>'}</button>
  <button class="card c2tile" data-t2go="progress"><div class="hd"><h3>Streak</h3>${ic('chev')}</div><b class="c2n">${sw}<small> week${sw===1?'':'s'}</small></b><span class="tiny mute">in a row on plan</span><span class="tiny mute" style="margin-top:auto">${sw?'Keep it going this week':'Hit your plan this week to start one'}</span></button>
 </div></div>`}
function hook(){const v=$('v-train');if(!v)return;
 const pills=v.querySelector(':scope > .pills');if(pills)pills.outerHTML=weekRow();
 const live=v.querySelector(':scope > .live');
 if(!live&&!v.querySelector('.t2move')){const wk=v.querySelector('.t2week');wk&&wk.insertAdjacentHTML('afterend',moveCard())}
 if(!v.querySelector('.t2tiles')){const hint=[...v.querySelectorAll(':scope > p.mute.small')].pop();(hint||v.lastElementChild).insertAdjacentHTML(hint?'beforebegin':'afterend',tiles())}}
window.installTrain2=function(){if(installTrain2.done)return;installTrain2.done=1;
 if(typeof ICP!=='undefined'&&!ICP.trophy)ICP.trophy='<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>';
 const o=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{o&&o(...a);try{hook()}catch(e){console.error(e)}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-t2go]');if(!b)return;const g=b.dataset.t2go;
  if(g==='tiles'){const t=document.querySelector('#v-train .t2tiles');t&&t.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(g==='progress'){location.hash='#progress'}})};
window._t2={weekStats,bestRecent,dayP};
})();
