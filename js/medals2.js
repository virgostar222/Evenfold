/* Evenfold: medal moments (v1.32). Unlock moment, monthly limited medals, workout finish card,
   trophy case on Profile and tilt shine from the motion sensor. Our own design throughout. */
(function(){
const MONTH_PAL=[['#7d8aa0','#5f6b80','#262c38'],['#9c6878','#7c4d5d','#3a2229'],['#6f8f86','#55716a','#223330'],['#a8895a','#86683e','#3e301c'],
 ['#8a7a9c','#6b5c7e','#2e2838'],['#a87a52','#86583a','#3e2a1a'],['#5f7896','#465d7a','#1f2a3a'],['#9a5a52','#7a4038','#3a1f1c'],
 ['#8a6a4a','#6a4e34','#33251a'],['#a06a5a','#7f4c40','#3c231e'],['#6e6894','#544e78','#262338'],['#5e8592','#456773','#1e2f35']];
const GOAL=()=>{const d=Object.keys((ST().plan||{}).days||{}).length||3;return Math.max(8,Math.min(16,d*4))};
const monthName=(y,m,o)=>new Date(y,m,1).toLocaleDateString(undefined,o||{month:'long'});
function monthCount(y,m){const p=`${y}-${String(m+1).padStart(2,'0')}`;return Object.values(S.sessions).filter(s=>String(s.date).startsWith(p)&&doneSets(s)).length}
/* one medal per month. Earned ones stay forever; a missed month is gone; the current month shows its progress. */
function monthly(){const t=parse(today()),out=[],G=GOAL(),start=parse(ST().start||today());
 const firstSess=Object.values(S.sessions).map(s=>s.date).sort()[0];const from=firstSess&&parse(firstSess)<start?parse(firstSess):start;
 for(let y=from.getFullYear(),m=from.getMonth();y<t.getFullYear()||(y===t.getFullYear()&&m<=t.getMonth());m++,m>11&&(m=0,y++)){
  const n=monthCount(y,m),cur=y===t.getFullYear()&&m===t.getMonth(),got=n>=G,id=`mo${y}${String(m+1).padStart(2,'0')}`;
  if(!got&&!cur)continue;
  const last=new Date(y,m+1,0).getDate();
  out.push({id,n:`${monthName(y,m)} ${y}`,d:got?`${G} workouts in ${monthName(y,m)}. A limited medal.`:`Limited medal. Do ${G} workouts in ${monthName(y,m)}. ${n} so far, ends ${monthName(y,m,{month:'short'})} ${last}.`,
   i:'cal',got,month:{y,m,label:monthName(y,m,{month:'short'}).toUpperCase(),pal:MONTH_PAL[m],n,G},ltd:1})}
 return out}
window._monthly=monthly;
/* ---------- unlock moment ---------- */
const SOUND=c=>{[392,523.25,659.25,783.99].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f;const t=c.currentTime+i*.09;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.05,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+1.2);o.connect(g).connect(c.destination);o.start(t);o.stop(t+1.3)})};
function chime(){try{if(ST().reduceSound||ST().sfxPr===false)return;const c=typeof sfxCtx==='function'&&sfxCtx();c&&SOUND(c)}catch(e){}}
let Q=[],showing=false;
function celebrate(list){if(!list.length)return;const fin=document.getElementById('finv');
 if(fin&&fin.classList.contains('on')){addToFinish(list);return}
 Q.push(...list);if(!showing)next()}
function next(){const fv=document.getElementById('finv');if(fv&&fv.classList.contains('on')&&Q.length){addToFinish(Q.splice(0));showing=false;return}const b=Q.shift();if(!b){showing=false;return}showing=true;
 const t=document.getElementById('timer');if(t&&t.classList.contains('on')){Q.unshift(b);setTimeout(next,1500);return}
 const el=document.createElement('div');el.id='mdrop';el.innerHTML=`<div class="mdin"><div class="mdcoin">${_medal.front(b,'dr'+b.id)}</div>
 <div class="mdeye">${b.ltd?'Limited medal':'Medal earned'}</div><h2>${esc(b.n)}</h2><p>${esc(b.d)}</p>
 <div class="row" style="gap:10px;justify-content:center;margin-top:18px"><button class="btn" data-md="view">View it</button><button class="btn pri" data-md="ok">Nice</button></div></div>`;
 document.body.appendChild(el);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')));
 setTimeout(()=>{chime();window.iosHaptic&&iosHaptic();window.buzz&&buzz([12,40,18])},520);
 const done=v=>{el.classList.remove('on');el.classList.add('out');setTimeout(()=>{el.remove();if(v)medalOpen(b.id);next()},v?120:380)};
 el.addEventListener('click',e=>{const a=e.target.closest('[data-md]');if(a)done(a.dataset.md==='view');else if(e.target===el)done(false)})}
/* ---------- finish card ---------- */
function count(el,to,dur){const t0=performance.now(),f=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(to*e));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function finishCard(id){const s=S.sessions[id];if(!s)return;
 const prs=[];s.ex.forEach(e=>e.sets.forEach(x=>{if(x.pr)prs.push([e.n,x.w,x.r])}));
 const el=document.createElement('div');el.id='finv';
 el.innerHTML=`<div class="fvbg"></div><div class="fvin"><div class="fvtop"><span class="eyebrow">${esc(nice(s.date))}</span><button class="icon-btn" data-fv="close" aria-label="Close">${ic('x')}</button></div>
 <div class="fvhero"><div class="fvmark"><svg viewBox="0 0 114 100" aria-hidden="true"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" pathLength="1"/><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/></svg></div>
 <div class="eyebrow">Workout complete</div><h1>${esc(s.name||'Workout')}</h1></div>
 <div class="fvgrid"><div><b data-c="${sessMin(s)||0}">0</b><span>minutes</span></div><div><b data-c="${doneSets(s)}">0</b><span>sets</span></div><div><b data-c="${Math.round(volume(s))}">0</b><span>${U()} lifted</span></div><div><b data-c="${prs.length}">0</b><span>records</span></div></div>
 ${prs.length?`<div class="fvprs"><div class="eyebrow">New records</div>${prs.slice(0,4).map(p=>`<div class="fvpr">${ic('cup')}<span>${esc(p[0])}</span><b>${esc(p[1])} ${U()} × ${esc(p[2])}</b></div>`).join('')}</div>`:''}
 <div class="fvmed" hidden><div class="eyebrow">Medals earned</div><div class="fvmrow"></div></div>
 <div class="fvbtns"><button class="btn" data-fv="details">Details</button><button class="btn" data-fv="share">${ic('share')} Share</button><button class="btn pri" data-fv="close">Done</button></div></div>`;
 document.body.appendChild(el);document.body.style.overflow='hidden';
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('on');el.querySelectorAll('[data-c]').forEach((b,i)=>setTimeout(()=>count(b,+b.dataset.c,900),250+i*90))}));
 el.addEventListener('click',e=>{const a=e.target.closest('[data-fv],[data-medal]');if(!a||a.dataset.medal)return;const k=a.dataset.fv;
  const shut=()=>{el.classList.remove('on');document.body.style.overflow='';setTimeout(()=>{el.remove();if(Q.length&&!showing)next()},350)};
  if(k==='close')shut();else if(k==='share'){shut();shareOpen('sess',id)}else if(k==='details'){shut();setTimeout(()=>sessSummary(id),360)}});
 setTimeout(()=>{try{const L=freshMedals().concat(Q.splice(0));if(L.length)addToFinish(L)}catch(e){}},700)}
function addToFinish(list){const box=document.querySelector('#finv .fvmed');if(!box)return;box.hidden=false;
 box.querySelector('.fvmrow').insertAdjacentHTML('beforeend',list.map(b=>`<button class="fvm" data-medal="${b.id}" aria-label="${esc(b.n)}">${_medal.front(b,'fv'+b.id)}<span>${esc(b.n)}</span></button>`).join(''));
 chime();window.iosHaptic&&iosHaptic()}
/* medals that unlocked since last check; stamps their date and marks them seen */
function freshMedals(){if(!S.profile)return[];const seen=ST().badgesSeen||(ST().badgesSeen=[]);const first=!ST().badgesInit;
 const L=badgeList().filter(b=>b.got&&!seen.includes(b.id));L.forEach(b=>{seen.push(b.id);_medal.earnedOn(b)});ST().badgesInit=1;save();return first&&L.length>2?[]:L}
/* ---------- trophy case ---------- */
function trophyCase(){const L=badgeList().filter(b=>b.got);if(!L.length)return '';
 const by={};L.forEach(b=>{const y=String(_medal.earnedOn(b)||today()).slice(0,4);(by[y]=by[y]||[]).push(b)});
 return Object.keys(by).sort().reverse().map(y=>`<div class="tcyear"><div class="tchd"><span>${y}</span><span class="mute small">${by[y].length} medal${by[y].length===1?'':'s'}</span></div>
 <div class="tcshelf">${by[y].sort((a,b)=>String(_medal.earnedOn(b)).localeCompare(String(_medal.earnedOn(a)))).map(b=>`<button class="tcm" data-medal="${b.id}" aria-label="${esc(b.n)}">${_medal.front(b,'tc'+b.id)}<span>${esc(b.n)}</span></button>`).join('')}</div></div>`).join('')}
/* ---------- tilt shine ---------- */
let tiltOn=false,tq=0,gx=0,gy=0;
function onTilt(e){const x=Math.max(-1,Math.min(1,(e.gamma||0)/30)),y=Math.max(-1,Math.min(1,((e.beta||0)-45)/30));gx=x;gy=y;if(tq)return;tq=requestAnimationFrame(()=>{tq=0;const r=document.documentElement.style;r.setProperty('--gx',gx.toFixed(3));r.setProperty('--gy',gy.toFixed(3))})}
function startTilt(){if(tiltOn)return;tiltOn=true;addEventListener('deviceorientation',onTilt);document.documentElement.classList.add('tilt')}
async function askTilt(){try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){toast('Motion access was not allowed. You can still drag medals to spin them.');return}}
 ST().tilt=1;save();startTilt();toast('Tilt your phone to catch the light')}catch(e){toast('Tilt shine is not available on this device')}}
window.installMedals2=function(){if(installMedals2.done)return;installMedals2.done=1;
 const bl=window.badgeList;if(bl)window.badgeList=function(){return bl().concat(monthly())};
 // the monthly medal gets its own art: the month engraved inside the logo
 const fr=_medal.front;_medal.front=function(b,id){if(!b.month)return fr(b,id);const svg=fr({...b,i:b.i},id);const c=b.month.pal;
  return svg.replace(/<radialGradient id="([^"]+)f"[\s\S]*?<\/radialGradient>/,`<radialGradient id="$1f" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="${c[0]}"/><stop offset=".7" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`)
   .replace(/<g opacity="[^"]+" style="color:#fff" transform="translate\(0 1.1\)"><svg x="51"[\s\S]*?<\/svg><\/g><g opacity="[^"]+" style="color:#000"><svg x="51"[\s\S]*?<\/svg><\/g>/,
   `<g font-family="Outfit,system-ui,sans-serif" font-weight="800" text-anchor="middle" font-size="23" letter-spacing="1"><text x="77" y="108.6" fill="#fff" fill-opacity=".22">${b.month.label}</text><text x="77" y="107.5" fill="#000" fill-opacity=".55">${b.month.label}</text></g>`)};
 const lk=_medal.locked;_medal.locked=function(b){if(!b.month)return lk(b);const p=Math.min(1,b.month.n/b.month.G),L=2*Math.PI*90;
  const sv=lk({...b,i:'cal'}),k=sv.lastIndexOf('</svg>');return sv.slice(0,k)+`<circle cx="100" cy="100" r="90" fill="none" stroke="var(--red)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-p)}" transform="rotate(-90 100 100)" ${p<=0?'opacity="0"':''}/></svg>`};
 // unlock moment replaces the old toast
 window.checkBadges=function(){try{celebrate(freshMedals())}catch(e){console.error(e)}};
 // finish card
 const ss=window.sessSummary;if(ss)window.sessSummary=function(id,fresh){if(!fresh)return ss(id,fresh);try{typeof sfx==='function'&&sfx('finish');finishCard(id)}catch(e){console.error(e);ss(id,fresh)}};
 // trophy case on Profile
 const rp=window.renderProfile;if(rp)window.renderProfile=function(...a){rp(...a);const v=$('v-profile');if(!v)return;const row=v.querySelector('.bdrow');if(!row)return;const card=row.closest('.card');const tc=trophyCase();
  if(tc){row.outerHTML=`<div class="tcase">${tc}</div>`;const h=card.querySelector('.hd h3');h&&(h.textContent='Trophy case')}};
 // tilt shine
 if(ST().tilt)startTilt();
 document.addEventListener('click',e=>{const t=e.target.closest('[data-tilt]');if(t){t.remove();askTilt()}});
 const mo=window.medalOpen;if(mo)window.medalOpen=function(id){mo(id);const top=document.querySelector('#medalv .mvtop');if(top&&!tiltOn&&typeof DeviceOrientationEvent!=='undefined')top.insertAdjacentHTML('beforeend',`<button class="chip mvtilt" data-tilt="1">Tilt to shine</button>`)}};
window._mm={celebrate,finishCard,freshMedals,trophyCase};
})();
