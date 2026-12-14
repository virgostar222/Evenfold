/* Evenfold: see the day-done ring for past days (v1.27). A strip of mini rings sits in the Today hero; tap a day to see it. */
(function(){
let viewD=null,wkOff=0;
function dayArgs(t){const k=DAYKEYS[parse(t).getDay()],pd=planDay(k),w=weekOf(t),ph=phase(w),sess=S.sessions[t+'_'+k]||null,sets=sess?doneSets(sess):0;return{t,k,pd,w,ph,sess,sets,T:tgt(t),tt:totals(t)}}
function pct(t){const a=dayArgs(t);const planned=a.pd?a.pd.ex.reduce((s,e)=>s+a.ph.sets(e.s),0):0,steps=num(dayRec(t).steps),run=Object.values(S.runs).some(r=>r.date===t);
 const tr=a.pd?(a.sess&&a.sess.fin?1:planned?Math.min(1,a.sets/planned):0):(run?1:Math.min(1,steps/8000));
 const fd=a.T.k?(Math.min(1,a.tt.k/a.T.k)+Math.min(1,a.T.p?a.tt.p/a.T.p:0))/2:0;return{tr,fd,day:Math.round((tr+fd)/2*100)}}
function mini(tr,fd,dim){const R=15,c=18,L=Math.PI*R*.94;const arc=(s,e)=>{const a=s*Math.PI/180,b=e*Math.PI/180;return `M${c+R*Math.cos(a)} ${c+R*Math.sin(a)} A${R} ${R} 0 0 ${e>s?1:0} ${c+R*Math.cos(b)} ${c+R*Math.sin(b)}`};
 return `<svg viewBox="0 0 36 36" aria-hidden="true"><path d="${arc(96,264)}" fill="none" stroke="var(--card2)" stroke-width="4" stroke-linecap="round"/><path d="${arc(-84,84)}" fill="none" stroke="var(--card2)" stroke-width="4" stroke-linecap="round"/>
 ${dim?'':`<path d="${arc(264,96)}" pathLength="1" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="${1-tr}" ${tr<=0?'opacity="0"':''}/><path d="${arc(-84,84)}" pathLength="1" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round" stroke-dasharray="1" stroke-dashoffset="${1-fd}" ${fd<=0?'opacity="0"':''}/>`}</svg>`}
function strip(){const t=today(),mon=addDays(monOf(t),wkOff*7),sel=viewD||t;
 const cells=ORDER.map((k,i)=>{const d=addDays(mon,i),fut=d>t,p=fut?{tr:0,fd:0,day:0}:pct(d);
  return `<button class="dsc ${d===sel?'on':''} ${d===t?'today':''} ${fut?'fut':''}" ${fut?'disabled':''} data-dsd="${d}" aria-label="${esc(nice(d))}, ${p.day} percent"><span class="dsl">${DAYNAME[k][0]}</span>${mini(p.tr,p.fd,fut)}<span class="dsn">${parse(d).getDate()}</span></button>`}).join('');
 return `<div class="dstrip"><button class="dsar" data-dsw="-1" aria-label="Previous week">${ic('chevl')}</button><div class="dscells">${cells}</div><button class="dsar" data-dsw="1" aria-label="Next week" ${wkOff>=0?'disabled':''}>${ic('chev')}</button></div>`}
function hook(){const v=$('v-today');if(!v)return;let h=v.querySelector('.card.hero');if(!h)return;
 if(viewD&&viewD!==today()){const a=dayArgs(viewD);const tmp=document.createElement('div');tmp.innerHTML=heroHTML(a);const nh=tmp.firstElementChild;if(nh){h.replaceWith(nh);h=nh}
  const lab=h.querySelector('.mute.small');if(lab)lab.textContent=nice(viewD).toUpperCase();
  const btn=h.querySelector('a.btn.pri');if(btn){btn.outerHTML=`<div class="grid2"><a class="btn" href="#food" data-dsfood="${viewD}">Food that day</a><button class="btn pri" data-dsd="${today()}">Back to today</button></div>`}
  h.querySelectorAll('.hlink').forEach(a=>a.dataset.dsfood=viewD)}
 if(!h.querySelector('.dstrip'))h.insertAdjacentHTML('afterbegin',strip())}
function go(d){if(d===today()){viewD=null;wkOff=0}else viewD=d;renderToday()}
window.installDays=function(){if(installDays.done)return;installDays.done=1;
 const o=AFTER.renderToday;AFTER.renderToday=(...a)=>{o&&o(...a);try{hook()}catch(e){console.error(e)}};
 addEventListener('hashchange',()=>{if(location.hash!=='#today'&&location.hash!==''){viewD=null;wkOff=0}});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-dsd],[data-dsw],[data-dsfood]');if(!b)return;
  if(b.dataset.dsfood){fDate=b.dataset.dsfood;return}
  e.preventDefault();if(b.dataset.dsw){wkOff=Math.min(0,wkOff+ +b.dataset.dsw);const mon=addDays(monOf(today()),wkOff*7);viewD=wkOff===0?null:addDays(mon,6);renderToday();return}
  go(b.dataset.dsd)})};
})();
