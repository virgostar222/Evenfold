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
  e.preventDefault();if(swiped){swiped=false;return}if(b.dataset.dsw){shift(+b.dataset.dsw);return}
  go(b.dataset.dsd)});
 /* v1.29.4: slide the strip left or right to move between weeks. It follows the finger, then the next week slides in. */
 let x0=null,y0=0,dx=0,lock=0,t0=0,swiped=false,cells=null;
 const E='cubic-bezier(.32,.72,0,1)';
 document.addEventListener('touchstart',e=>{const c=e.target.closest('.dstrip');if(!c||e.touches.length!==1){x0=null;return}cells=c.querySelector('.dscells');x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;lock=0;t0=Date.now();cells.style.transition='none'},{passive:true});
 document.addEventListener('touchmove',e=>{if(x0==null)return;const t=e.touches[0],mx=t.clientX-x0,my=t.clientY-y0;
  if(!lock){if(Math.abs(mx)<7&&Math.abs(my)<7)return;lock=Math.abs(mx)>Math.abs(my)?1:2}
  if(lock!==1){x0=null;return}e.cancelable&&e.preventDefault();
  dx=mx;if(dx<0&&wkOff>=0)dx=dx/3; // no future weeks: rubber band
  cells.style.transform=`translateX(${dx}px)`;cells.style.opacity=String(1-Math.min(.5,Math.abs(dx)/400))},{passive:false});
 const end=()=>{if(x0==null)return;x0=null;if(lock!==1||!cells)return;swiped=true;setTimeout(()=>swiped=false,350);
  const v=dx/Math.max(1,Date.now()-t0),dir=dx>0?-1:1,go2=(Math.abs(dx)>60||Math.abs(v)>.45)&&!(dir>0&&wkOff>=0);
  if(!go2){cells.style.transition=`transform .4s ${E},opacity .3s`;cells.style.transform='';cells.style.opacity='';return}
  const w=cells.offsetWidth;cells.style.transition=`transform .2s ${E},opacity .2s`;cells.style.transform=`translateX(${dir>0?-w:w}px)`;cells.style.opacity='0';
  window.iosHaptic&&iosHaptic();
  setTimeout(()=>{shift(dir);const n=document.querySelector('#v-today .dscells');if(!n)return;n.style.transition='none';n.style.transform=`translateX(${dir>0?w*.6:-w*.6}px)`;n.style.opacity='0';
   requestAnimationFrame(()=>requestAnimationFrame(()=>{n.style.transition=`transform .42s ${E},opacity .3s`;n.style.transform='';n.style.opacity=''}))},190)};
 document.addEventListener('touchend',end);document.addEventListener('touchcancel',end)};
function shift(d){wkOff=Math.min(0,wkOff+d);const mon=addDays(monOf(today()),wkOff*7);viewD=wkOff===0?null:addDays(mon,6);renderToday();
 const v=$('v-today');v&&v.querySelectorAll('.enter').forEach(x=>x.classList.remove('enter'))}
})();
