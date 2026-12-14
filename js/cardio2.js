/* Evenfold: Cardio summary (v1.29). A calm activity overview at the top of Cardio:
   week rings, a big steps ring, steps / distance / last session / badges cards, quick-start tiles and free guided workouts
   (our own timed sessions with voice cues, run by the interval timer). */
(function(){
const GOAL=()=>num(ST().stepGoal)||8000;
const kmOf=d=>{const r=dayRec(d);const run=Object.values(S.runs).filter(x=>x.date===d).reduce((a,x)=>a+num(x.km),0);const sk=num(r.stepKm)||(num(r.steps)?num(r.steps)*.00075:0);return{km:sk+run,est:!num(r.stepKm)&&!!num(r.steps)}};
const actOf=d=>{const steps=num(dayRec(d).steps),runs=Object.values(S.runs).filter(x=>x.date===d);const min=runs.reduce((a,x)=>a+num(x.sec),0)/60;
 return{steps,min,p:Math.min(1,Math.max(steps/GOAL(),runs.length?Math.min(1,min/30):0))}};
function ring(p,size,w){const r=(size-w)/2,c=size/2,L=2*Math.PI*r;return `<svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="${w}"/>
 <circle class="c2rg" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--red)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-Math.min(1,p))}" transform="rotate(-90 ${c} ${c})" ${p<=0?'opacity="0"':''} style="--L:${L}"/></svg>`}
function bars(vals,lbl){const mx=Math.max(1,...vals);return `<div class="c2bars">${vals.map((v,i)=>`<i style="--h:${Math.max(3,v/mx*100)}%" class="${i===vals.length-1?'now':''}"></i>`).join('')}</div><div class="c2bl">${lbl.map(x=>`<span>${x}</span>`).join('')}</div>`}
/* ---- guided sessions: our own timed workouts ---- */
const mv=(names,work,rest,rounds)=>{const o=[];for(let r=0;r<rounds;r++){o.push([names[r%names.length],work,'work',r+1]);if(rest&&r<rounds-1)o.push(['Rest',rest,'rest',r+1])}return o};
const GUIDED=[
 {id:'hiit10',n:'10 min HIIT',cat:'HIIT',min:10,lv:'All levels',ico:'bolt',c:['#ff3b5c','#ff9a3d','#2a0a14'],steps:()=>[['Warm up: march and arm circles',120,'warm'],...mv(['Jumping jacks or step jacks','Bodyweight squats','Mountain climbers','High knees or fast march','Reverse lunges','Plank shoulder taps'],30,30,8),['Cool down: easy walk',60,'cool']]},
 {id:'blast4',n:'4 min 20/10 blast',cat:'HIIT',min:6,lv:'Fit',ico:'bolt',c:['#ff2d55','#ff7ac6','#2a0a1e'],steps:()=>[['Warm up',90,'warm'],...mv(['Burpees or squat thrusts','Fast squats','Mountain climbers','Skaters'],20,10,8),['Cool down',60,'cool']]},
 {id:'low15',n:'Low impact cardio',cat:'Low impact',min:15,lv:'Beginner',ico:'walk',c:['#a770ef','#ff9ad5','#1e0b3a'],steps:()=>[['Warm up: march in place',120,'warm'],...mv(['Step touch side to side','Marching with arm punches','Heel digs','Knee lifts','Side steps with reach','Boxer shuffle'],45,15,12),['Cool down: slow march',60,'cool']]},
 {id:'core10',n:'Core 10',cat:'Core',min:10,lv:'All levels',ico:'cup',c:['#3d7bff','#7ad7ff','#0a1530'],steps:()=>[['Warm up: cat-cow',60,'warm'],...mv(['Dead bug','Forearm plank','Side plank, left','Side plank, right','Bird dog','Glute bridge','Hollow hold or tuck hold','Bicycle crunch'],40,20,8),['Breathe and relax',60,'cool']]},
 {id:'mob12',n:'Mobility 12',cat:'Mobility',min:12,lv:'All levels',ico:'spark',c:['#2ec5ce','#9b8cff','#0a2030'],steps:()=>[...mv(['Neck rolls','Shoulder circles','Thoracic rotations','Cat-cow','Hip circles','World\'s greatest stretch, left','World\'s greatest stretch, right','Deep squat hold','Hamstring sweeps','Ankle rocks','Child\'s pose','Easy breathing'],50,10,12)]},
 {id:'rw20',n:'Run/walk 20',cat:'Run',min:20,lv:'Beginner',ico:'run',c:['#ff6a3d','#ffd36e','#3a160a'],steps:()=>[['walk',300,'walk'],...Array.from({length:6},(_,i)=>[['Run',60,'run',i+1],['Walk',90,'walk',i+1]]).flat(),['walk',180,'walk']].map(s=>s[0]==='walk'?['Walk',s[1],'walk']:s)},
 {id:'brisk30',n:'Brisk walk 30',cat:'Run',min:30,lv:'Beginner',ico:'walk',c:['#ff8a5c','#ffb347','#3a1a0a'],steps:()=>[['Easy walk',180,'warm'],...Array.from({length:6},(_,i)=>[['Brisk walk',180,'walk',i+1],['Fast pickup',60,'run',i+1]]).flat(),['Easy walk',180,'cool']]},
 {id:'stairs15',n:'Stairs 15',cat:'HIIT',min:15,lv:'Intermediate',ico:'up',c:['#ff5e7e','#ffb36b','#2a0b16'],steps:()=>[['Warm up: easy steps',180,'warm'],...mv(['Climb steady','Climb fast, hold the rail'],60,60,8).map(s=>s[2]==='rest'?['Easy walk down',60,'rest',s[3]]:s),['Cool down',120,'cool']]},
 {id:'bike20',n:'Bike intervals 20',cat:'Ride',min:20,lv:'All levels',ico:'ride',c:['#5b8cff','#b07aff','#0b1030'],steps:()=>[['Easy spin',240,'warm'],...mv(['Hard effort, high cadence'],60,90,6).map(s=>s[2]==='rest'?['Easy spin',90,'rest',s[3]]:s),['Easy spin',180,'cool']]}
];
const CATS=['All','Run','HIIT','Low impact','Core','Mobility','Ride'];
let cat='All';
function cover(g){const id='gc'+g.id,c=g.c;return `<svg class="gcov" viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
 <radialGradient id="${id}a"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[0]}" stop-opacity="0"/></radialGradient>
 <radialGradient id="${id}b"><stop offset="0" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></radialGradient>
 <filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 0"/></filter></defs>
 <rect width="200" height="120" fill="${c[2]}"/><circle class="cvb cvb0" cx="40" cy="30" r="110" fill="url(#${id}a)"/><circle class="cvb cvb1" cx="170" cy="110" r="100" fill="url(#${id}b)"/>
 <rect width="200" height="120" filter="url(#${id}n)" opacity=".55"/></svg><span class="gico">${ic(g.ico)}</span>`}
function guidedHTML(){const L=GUIDED.filter(g=>cat==='All'||g.cat===cat);
 return `<div class="c2sec"><div class="hd"><h3>Guided workouts</h3><span class="mute small">Free · voice cues</span></div>
 <div class="c2chips">${CATS.map(x=>`<button class="chip ${x===cat?'on':''}" data-c2cat="${x}">${x}</button>`).join('')}</div>
 <div class="c2row">${L.map(g=>`<button class="gcard" data-c2g="${g.id}">${cover(g)}<b>${esc(g.n)}</b><span>${g.min} min · ${esc(g.lv)}</span></button>`).join('')}
 <button class="gcard plan" data-c2plan="1"><div class="gcov gplan">${ic('route')}</div><b>Run plans</b><span>Couch to 5K, 5K to 10K</span></button></div></div>`}
function gSheet(id){const g=GUIDED.find(x=>x.id===id);if(!g)return;const st=g.steps(),tot=st.reduce((a,s)=>a+s[1],0);
 const L=[];st.forEach(s=>{if(s[2]==='rest')return;const prev=L[L.length-1];if(prev&&prev[0]===s[0])prev[1]+=s[1];else L.push([s[0],s[1]])});
 sheet(g.n,`<div class="gsh">${cover(g)}</div><p class="mute small">${Math.round(tot/60)} minutes · ${esc(g.lv)} · ${esc(g.cat)}. Spoken cues tell you when to switch. Go at your own pace and swap any move for an easier one.</p>
 <ul class="list">${L.slice(0,14).map(s=>`<li><span class="nm">${esc(s[0])}</span><span class="mute small">${mmss(s[1])}</span></li>`).join('')}</ul>
 <button class="btn pri block" data-c2go="${g.id}" style="margin-top:10px">${ic('play')} Start</button>`)}
function summary(){const t=today(),A=actOf(t),K=kmOf(t),mon=monOf(t);
 const wk=ORDER.map((k,i)=>{const d=addDays(mon,i),fut=d>t,a=fut?{p:0}:actOf(d);return `<div class="c2d ${d===t?'today':''} ${fut?'fut':''}"><span>${DAYNAME[k][0]}</span>${ring(a.p,34,6)}</div>`}).join('');
 const last7=Array.from({length:7},(_,i)=>addDays(t,i-6));
 const runs=Object.values(S.runs).sort((a,b)=>a.id<b.id?1:-1),lr=runs[0];
 const B=typeof badgeList==='function'?badgeList():[],got=B.filter(b=>b.got).length;
 return `<div class="c2top"><div class="eyebrow">${esc(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</div><h1>Activity</h1></div>
 <div class="c2week">${wk}</div>
 <div class="card c2move"><div class="c2ring">${ring(A.p,150,20)}<div class="c2c"><b>${Math.round(A.p*100)}%</b><span>of your goal</span></div></div>
  <div class="c2mv"><span class="mute small">Steps</span><b class="c2big">${fmt(A.steps)}<small>/${fmt(GOAL())}</small></b><span class="mute small">${A.min?Math.round(A.min)+' active min logged':'Log steps or a walk to fill the ring'}</span></div></div>
 <div class="c2grid">
  <button class="card c2tile" data-c2steps="1"><div class="hd"><h3>Steps</h3>${ic('chev')}</div><b class="c2n">${fmt(A.steps)}</b>${bars(last7.map(d=>num(dayRec(d).steps)),last7.map(d=>DAYNAME[DAYKEYS[parse(d).getDay()]][0]))}</button>
  <button class="card c2tile" data-c2steps="1"><div class="hd"><h3>Distance</h3>${ic('chev')}</div><b class="c2n">${r1(K.km).toFixed(1)}<small> km</small></b>${bars(last7.map(d=>kmOf(d).km),last7.map(d=>DAYNAME[DAYKEYS[parse(d).getDay()]][0]))}${K.est?'<span class="tiny mute">Estimated from steps</span>':''}</button>
  <button class="card c2tile" ${lr?`data-a="sumrun" data-id="${esc(lr.id)}"`:'data-c2steps="1"'}><div class="hd"><h3>Sessions</h3>${ic('chev')}</div>${lr?`<span class="c2ic">${actIcon(lr.type)}</span><b class="c2s">${esc(actName(lr.type))}</b><b class="c2n sm">${r1(num(lr.km))} km · ${mmss(lr.sec)}</b><span class="tiny mute">${esc(nice(lr.date))}</span>`:'<span class="mute small">No sessions yet. Start one below.</span>'}</button>
  ${(()=>{const bd=Object.entries(S.days).map(([d,r])=>[d,num(r.steps)]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1])[0],lg=runs.slice().sort((x,y)=>num(y.km)-num(x.km))[0];
   return `<button class="card c2tile" data-c2steps="1"><div class="hd"><h3>Personal bests</h3>${ic('chev')}</div><span class="c2ic">${ic('cup')}</span>${bd?`<b class="c2s">${fmt(bd[1])} steps</b><span class="tiny mute">Best day · ${esc(nice(bd[0]))}</span>`:''}${lg?`<b class="c2s">${r1(num(lg.km))} km</b><span class="tiny mute">Longest ${esc(actName(lg.type).toLowerCase())}</span>`:''}${!bd&&!lg?'<span class="mute small">Your best day and longest session show up here.</span>':''}</button>`})()}
 </div>
 <div class="c2sec"><div class="hd"><h3>Start tracking</h3><span class="mute small">Screen stays on</span></div><div class="c2start">${['run','walk','ride','hike'].map(t=>`<button class="c2st" data-c2track="${t}">${actIcon(t)}<span>${actName(t)}</span></button>`).join('')}</div></div>
 ${guidedHTML()}`}
function hook(){const v=$('v-cardio');if(!v||typeof gps!=='undefined'&&gps||v.querySelector('.c2top'))return;
 const top=v.querySelector(':scope > .top');if(top)top.remove();
 // the old "Screen-on tracking" card is replaced by the start tiles
 [...v.querySelectorAll(':scope > .card')].forEach(c=>{const h=c.querySelector('h3');if(h&&h.textContent==='Screen-on tracking')c.remove()});
 v.insertAdjacentHTML('afterbegin',`<div class="c2wrap">${summary()}</div><div class="c2more"><h3 class="c2h">Log and import</h3></div>`)}
window.installCardio2=function(){if(installCardio2.done)return;installCardio2.done=1;
 const o=AFTER.renderCardio;AFTER.renderCardio=(...a)=>{o&&o(...a);try{hook()}catch(e){console.error(e)}};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-c2cat],[data-c2g],[data-c2go],[data-c2plan],[data-c2steps],[data-c2track]');if(!b)return;const d=b.dataset;
  if(d.c2cat){cat=d.c2cat;const s=document.querySelector('#v-cardio .c2wrap > .c2sec:last-child');if(s){s.outerHTML=guidedHTML()}return}
  if(d.c2g)return gSheet(d.c2g);
  if(d.c2go){const g=GUIDED.find(x=>x.id===d.c2go);if(g)ivStart(g.steps(),g.n,()=>toast('Nice work. That counts.'));return}
  if(d.c2plan){const c=[...document.querySelectorAll('#v-cardio .card h3')].find(h=>/Run plan|Couch to 5K|5K to 10K/.test(h.textContent));c&&c.closest('.card').scrollIntoView({behavior:'smooth',block:'center'});return}
  if(d.c2steps){const c=document.querySelector('#v-cardio .stepsc');c&&c.scrollIntoView({behavior:'smooth',block:'center'});return}
  if(d.c2track){ST().lastType=d.c2track;save();gpsStart();return}})};
window._c2={GUIDED};
})();
