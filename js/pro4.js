/* Evenfold pro pack 4: training calendar, Year in Review, shareable milestones, challenge links, plan links, holiday mode */

const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>{try{s=s.replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(s+'==='.slice((s.length+3)%4)))))}catch(e){return null}};
const appURL=()=>location.origin+location.pathname;
async function shareLink(url,title,text){try{if(navigator.share){await navigator.share({title,text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);toast('Link copied')}catch(e){prompt('Copy this link',url)}}

/* ---------- training calendar (heatmap) ---------- */
function dayLoad(d){let sets=0;Object.values(S.sessions).forEach(s=>{if(s.date===d)sets+=doneSets(s)});const run=Object.values(S.runs).some(r=>r.date===d);
 return sets>=26?4:sets>=18?3:sets>=10?2:sets>0?1:run?2:0}
function heatCard(){const end=today(),weeks=20,start=addDays(monOf(end),-(weeks-1)*7);let cols='',active=0;const months=[];
 for(let w=0;w<weeks;w++){const mon=addDays(start,w*7);if(w===0||parse(mon).getDate()<=7)months.push([w,parse(mon).toLocaleDateString(undefined,{month:'short'})]);
  let col='';for(let i=0;i<7;i++){const d=addDays(mon,i);if(d>end){col+='<i class="hf"></i>';continue}const l=dayLoad(d);if(l)active++;col+=`<i class="h${l}${d===end?' ht':''}" title="${esc(nice(d))}"></i>`}cols+=`<div class="hc">${col}</div>`}
 const y=new Date().getFullYear();
 return `<div class="card heatc" data-ptab="strength"><div class="hd"><h3>Training calendar</h3><span class="mute small">${active} active days</span></div>
 <div class="heatw"><div class="heatm">${months.map(([w,l])=>`<span style="grid-column:${w+1}">${esc(l)}</span>`).join('')}</div><div class="heat" role="img" aria-label="${active} active days in the last 20 weeks">${cols}</div></div>
 <div class="row between" style="margin-top:10px"><span class="hmleg tiny mute">Less <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> More</span><button class="btn sm" data-a="yearopen">${ic('spark')} ${y} in review</button></div></div>`}

/* ---------- Year in Review ---------- */
function yearStats(y){const a=y+'-01-01',b=y+'-12-31',M=rangeStats(a,b);const cnt={},mon={};
 Object.values(S.sessions).filter(s=>s.date>=a&&s.date<=b&&doneSets(s)).forEach(s=>{mon[s.date.slice(5,7)]=(mon[s.date.slice(5,7)]||0)+1;s.ex.forEach(e=>{const n=e.sets.filter(x=>x.d&&!x.wu).length;if(n)cnt[e.n]=(cnt[e.n]||0)+n})});
 const top=Object.entries(cnt).sort((x,y)=>y[1]-x[1])[0],bm=Object.entries(mon).sort((x,y)=>y[1]-x[1])[0];
 const active=new Set([...Object.values(S.sessions).filter(s=>s.date>=a&&s.date<=b&&doneSets(s)).map(s=>s.date),...Object.values(S.runs).filter(r=>r.date>=a&&r.date<=b).map(r=>r.date)]).size;
 return{...M,top,bestMonth:bm?[new Date(y,+bm[0]-1,1).toLocaleDateString(undefined,{month:'long'}),bm[1]]:null,active}}
function yearOpen(y){y=y||new Date().getFullYear();const M=yearStats(y),u=U();
 const slides=[
  {k:'Your year',big:String(y),sub:'A look back at everything you put in. Tap to move on.'},
  {k:'Showing up',big:String(M.active),unit:M.active===1?'active day':'active days',sub:M.bestMonth?`Your busiest month was ${M.bestMonth[0]}, with ${M.bestMonth[1]} workout${M.bestMonth[1]===1?'':'s'}.`:'Every workout and walk you log counts here.'},
  {k:'Training',big:String(M.workouts),unit:M.workouts===1?'workout':'workouts',sub:M.sets?`${fmt(M.sets)} hard sets and ${fmt(M.vol)} ${u} lifted${M.prs?`, with ${M.prs} new record${M.prs===1?'':'s'}`:''}.`:'Log a workout and it shows up here.'},
  {k:'Favourite lift',big:M.top?String(M.top[1]):'–',unit:M.top?'sets':'',sub:M.top?`${M.top[0]} was your most trained exercise.`:'Your most trained exercise will show here.'},
  {k:'Cardio',big:String(M.km),unit:'km',sub:M.runs?`Across ${M.runs} walk${M.runs===1?'':'s'}, runs and rides.`:'Walks, runs and rides count here.'},
  {k:'Next year',big:'Keep going',sub:'Same habits, a little more each month. Small, steady weeks add up.',share:1}];
 RC={ym:recapMonth(),i:0,slides,pal:['violet','dusk','ocean','ember','rose','violet'],year:y};recapRender(1)}

/* ---------- challenge links ---------- */
const CH_T={w:['workouts','Workouts',n=>n+' workouts'],km:['km','Cardio distance',n=>n+' km of cardio'],p:['protein','Protein days',n=>'hit protein on '+n+' days'],f:['food','Food logging',n=>'log food on '+n+' days']};
function chProgress(c){const end=addDays(c.s,c.d-1),inR=d=>d>=c.s&&d<=end;
 if(c.t==='w')return Object.values(S.sessions).filter(s=>inR(s.date)&&doneSets(s)).length;
 if(c.t==='km')return r1(Object.values(S.runs).filter(r=>inR(r.date)).reduce((a,r)=>a+num(r.km),0));
 if(c.t==='p')return Object.entries(S.days).filter(([d,r])=>inR(d)&&(r.items||[]).reduce((a,x)=>a+num(x.p),0)>=tgt(d).p*.9).length;
 if(c.t==='f')return Object.entries(S.days).filter(([d,r])=>inR(d)&&(r.items||[]).length).length;return 0}
function chTitle(c){return `${CH_T[c.t][2](c.n)} in ${c.d} days`.replace(/^./,x=>x.toUpperCase())}
function chCard(){const L=(ST().challenges||[]);const t=today();
 return `<div class="card chlink" data-ptab="habits"><div class="hd"><h3>Challenges with friends</h3><button class="btn sm" data-a="chnew">+ New</button></div>
 ${L.length?L.map((c,i)=>{const p=chProgress(c),end=addDays(c.s,c.d-1),done=p>=c.n,left=Math.max(0,Math.round((parse(end)-parse(t))/864e5)+1);
  return `<div class="chrow"><div class="row between"><b>${esc(chTitle(c))}</b><button class="btn sm quiet" data-a="chshare" data-i="${i}" aria-label="Share challenge">${ic('share')}</button></div>
  <div class="pathbar"><i style="transform:scaleX(${Math.min(1,p/c.n)})"></i></div><div class="row between tiny mute"><span>${p} of ${c.n}${done?' · Done':''}</span><span>${t>end?'Ended':t<c.s?'Starts '+short(c.s):left+' day'+(left===1?'':'s')+' left'}${c.from?' · from '+esc(c.from):''}</span></div></div>`}).join(''):'<p class="mute small" style="margin:0">Set a goal, send the link to a friend, and you both track it in your own app. Nothing is uploaded, so each of you sees only your own progress.</p>'}</div>`}
function chNewSheet(){sheet('New challenge',`<label class="f">Goal<select id="chT">${Object.entries(CH_T).map(([k,v])=>`<option value="${k}">${v[1]}</option>`).join('')}</select></label>
 <div class="grid2" style="margin-top:8px"><label class="f">Target<input id="chN" type="number" inputmode="numeric" value="12"></label><label class="f">Days<input id="chD" type="number" inputmode="numeric" value="30"></label>
 <label class="f">Starts<input id="chS" type="date" value="${today()}"></label><label class="f">Your first name (optional)<input id="chF" maxlength="20" placeholder="Shown to friends"></label></div>
 <p class="tiny mute">The link holds only the goal, dates and the name you type. No account and no tracking.</p>
 <button class="btn pri block" data-a="chmake">Create and share</button>`,()=>{const T=$('chT'),N=$('chN');T.onchange=()=>{N.value={w:12,km:50,p:20,f:21}[T.value]}})}
function chJoinSheet(c){sheet('Join a challenge',`<div class="card flat"><b>${esc(chTitle(c))}</b><div class="mute small">${short(c.s)} to ${short(addDays(c.s,c.d-1))}${c.from?' · from '+esc(c.from):''}</div></div>
 <p class="mute small">Your progress is counted from what you log in this app. It stays on your phone.</p><button class="btn pri block" data-a="chjoin">Join challenge</button>`);chJoinSheet.c=c}

/* ---------- plan links ---------- */
function planToLink(){const P=ST().plan||{};if(String(P.tpl||'').startsWith('prog:'))return appURL()+'?plan=prog:'+P.tpl.slice(5);
 const days={};for(const [k,d] of Object.entries(P.days||{}))days[k]={n:d.name,f:d.focus||'',x:(d.ex||[]).map(e=>[e.id,e.s,e.r]).filter(e=>EX[e[0]])};return appURL()+'?plan='+b64e({v:1,days})}
function planPreview(raw){let days,name='A shared plan',pid=null;
 if(raw.startsWith('prog:')){pid=raw.slice(5);const p=PROGRAMS.find(x=>x.id===pid);if(!p)return toast('That plan link is not valid');progDetail(pid);return}
 const o=b64d(raw);if(!o||!o.days)return toast('That plan link is not valid');days=o.days;
 const ks=ORDER.filter(k=>days[k]);if(!ks.length)return toast('That plan link is empty');
 sheet(name,`<p class="mute small" style="margin-top:0">Someone shared their weekly plan with you. ${ks.length} training days.</p>
 ${ks.map(k=>`<div class="pday"><div class="pdh"><b>${DAYNAME[k]} · ${esc(days[k].n||'')}</b></div><ul>${days[k].x.filter(e=>EX[e[0]]).map(([id,s,r])=>`<li><span>${esc(EX[id].n)}</span><span>${esc(s)} × ${esc(r)}</span></li>`).join('')}</ul></div>`).join('')}
 <button class="btn pri block" style="margin-top:12px" data-a="planuse">Use this plan</button><p class="tiny mute" style="text-align:center">Your logged workouts stay. You can change any day later.</p>`);planPreview.days=days}

/* ---------- holiday mode ---------- */
function onHoliday(d){const h=ST().holiday;d=d||today();return !!(h&&d>=h.from&&d<=h.to)}
function holidaySheet(){const h=ST().holiday||{};
 sheet('Holiday mode',`<p class="art" style="margin-top:0">Going away or need a break? Pick the dates. While you are away your streak is kept, calories move to maintenance, and Today suggests light, optional movement.</p>
 <div class="grid2"><label class="f">From<input id="hoF" type="date" value="${h.from||today()}"></label><label class="f">Until<input id="hoT" type="date" value="${h.to||addDays(today(),6)}"></label></div>
 <button class="btn pri block" style="margin-top:10px" data-a="hoset">${h.from?'Update dates':'Turn on holiday mode'}</button>
 ${h.from?'<button class="btn block quiet" style="margin-top:8px" data-a="hooff">End holiday mode</button>':''}
 <p class="tiny mute">A week or two off rarely costs real muscle, and most strength comes back quickly. When you return, your first sessions start a little lighter.</p>`)}
function holidayCard(){const h=ST().holiday;return `<div class="card hol"><div class="hd"><h3>${ic('sun')} On a break</h3><span class="mute small">until ${esc(short(h.to))}</span></div>
 <p class="small" style="margin:0 0 8px">Enjoy it. Your streak is safe and calories are at maintenance. If you feel like moving:</p>
 <ul class="cues"><li>A 30 to 45 minute walk</li><li>20 minutes of bodyweight: squats, push-ups, lunges, plank</li><li>Protein at each meal helps you hold on to muscle</li></ul>
 <button class="btn sm quiet" data-a="hooff">I'm back</button></div>`}

/* ---------- actions ---------- */
function XS(b){return{
 yearopen:()=>yearOpen(),
 rcshare:()=>{const w=RC&&RC.week,ym=RC&&RC.ym,y=RC&&RC.year;recapClose();y?shareOpen('year',String(y)):w?shareOpen('week',w.mon):shareOpen('month',ym)},
 bdshare:()=>{closeSheet();shareOpen('badge',b.dataset.id)},
 chnew:()=>chNewSheet(),
 chmake:()=>{const c={t:$('chT').value,n:Math.max(1,num($('chN').value)),d:Math.min(365,Math.max(1,num($('chD').value)||30)),s:$('chS').value||today()};const f=$('chF').value.trim();
  ST().challenges=[...(ST().challenges||[]),c];save();closeSheet();renderProgress();const url=appURL()+'?ch='+b64e({...c,from:f||undefined});shareLink(url,'Evenfold challenge',`Challenge: ${chTitle(c)}. Join me in Evenfold.`)},
 chshare:()=>{const c=(ST().challenges||[])[+b.dataset.i];if(!c)return;shareLink(appURL()+'?ch='+b64e({t:c.t,n:c.n,d:c.d,s:c.s}),'Evenfold challenge',`Challenge: ${chTitle(c)}. Join me in Evenfold.`)},
 chjoin:()=>{const c=chJoinSheet.c;if(!c)return;ST().challenges=[...(ST().challenges||[]).filter(x=>!(x.t===c.t&&x.s===c.s&&x.n===c.n)),c];save();closeSheet();toast('Challenge joined. Find it in Progress, Habits.')},
 planshare:()=>shareLink(planToLink(),'My Evenfold plan','Here is my training plan in Evenfold.'),
 planuse:()=>{const D=planPreview.days;if(!D)return;if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to replace your plan';return}const days={};
  for(const [k,d] of Object.entries(D))days[k]={name:d.n||DAYNAME[k],focus:d.f||'',fin:'',ex:d.x.filter(e=>EX[e[0]]).map(([id,s,r])=>({id,s,r}))};
  ST().plan={tpl:'shared',equip:(ST().plan||{}).equip||S.profile.equip,fixed:1,days};save();closeSheet();render();toast('Plan added')},
 holiday:()=>holidaySheet(),
 hoset:()=>{const f=$('hoF').value,t=$('hoT').value;if(!f||!t||t<f){toast('Pick an end date after the start');return}ST().holiday={from:f,to:t};save();closeSheet();render();toast('Holiday mode on. Enjoy the break.')},
 hooff:()=>{delete ST().holiday;save();closeSheet();render();toast('Welcome back')},
}}

/* ---------- install ---------- */
function installPro4(){if(installPro4.done)return;installPro4.done=1;
 if(ICP&&!ICP.sun)ICP.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
 // share data for year and badges
 const sd=window.shData;window.shData=function(kind,id){
  if(kind==='year'){const M=yearStats(+id);return{eyebrow:'My year',title:id+' in review',date:today(),dateText:'Year in review',stats:[[String(M.active),'Active days'],[String(M.workouts),'Workouts'],[String(M.km),'km cardio']],rows:[[ 'Lifted',fmt(M.vol)+' '+U()],M.top?['Favourite lift',M.top[0]]:null,M.prs?['New records',String(M.prs)]:null].filter(Boolean)}}
  if(kind==='badge'){const bd=badgeList().find(x=>x.id===id&&x.got);if(!bd)return null;return{eyebrow:'Milestone',title:bd.n,date:today(),dateText:'Earned',stats:[[String(badgeList().filter(x=>x.got).length),'Badges'],[String(Object.values(S.sessions).filter(s=>doneSets(s)).length),'Workouts'],[String(streakWeeks()),'Week streak']],rows:[[bd.d,'']]}}
  return sd(kind,id)};
 const rr=window.recapRender;window.recapRender=function(f){rr(f);if(!RC||!RC.year)return;const o=$('rcp');o&&o.setAttribute('aria-label','Year in review');const b=o&&o.querySelector('.rcshare');b&&(b.innerHTML=ic('share')+' Share my year')};
 // badges: share earned ones
 const bs=window.badgesSheet;if(bs)window.badgesSheet=function(){bs();document.querySelectorAll('#sheetBody .badge.got').forEach(el=>{const L=badgeList().filter(x=>x.got),bd=L.find(x=>x.n===el.getAttribute('title'));if(bd){el.setAttribute('role','button');el.dataset.a='bdshare';el.dataset.id=bd.id;el.setAttribute('aria-label','Share '+bd.n)}});
  const p=document.querySelector('#sheetBody p.mute');p&&(p.textContent+=' Tap an earned medal to see it up close.')};
 // progress: heatmap + challenges
 if(PTABS){PTABS.strength.push('Training calendar');PTABS.habits.push('Challenges with friends')}
 const oP=AFTER.renderProgress;AFTER.renderProgress=(...a)=>{oP&&oP(...a);const v=$('v-progress');if(!v||v.querySelector('.heatc'))return;
  const seg=v.querySelector('.ptabs');if(!seg)return;const soon=v.querySelector(':scope > .card.soon');
  const html=heatCard()+chCard();if(soon)soon.insertAdjacentHTML('beforebegin',html);else v.insertAdjacentHTML('beforeend',html);
  v.querySelectorAll('.heatc,.chlink').forEach(c=>c.hidden=c.dataset.ptab!==ptab);const hm=v.querySelector('.heatw');hm&&(hm.scrollLeft=hm.scrollWidth)};
 // today: holiday card
 const oT=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT&&oT(...a);if(!onHoliday())return;const v=$('v-today');if(!v||v.querySelector('.hol'))return;const h=v.querySelector('.card.hero');h&&h.insertAdjacentHTML('beforebegin',holidayCard())};
 // holiday: maintenance calories, streak kept
 const tg=window.tgt;window.tgt=function(d){const T=tg(d);if(!onHoliday(d))return T;try{const m=calcTargets(S.profile).maint;return macrosFor(Math.max(T.k,m))}catch(e){return T}};
 const sw=window.streakWeeks;window.streakWeeks=function(){const h=ST().holiday;if(!h)return sw();
  const need=Math.max(2,Math.min(Object.keys((ST().plan||{}).days||{}).length,3));let n=0,m=monOf(today());
  const count=mon=>{let c=0,hd=0;for(let i=0;i<7;i++){const d=addDays(mon,i);if(d>=h.from&&d<=h.to)hd++;else if(Object.values(S.sessions).some(s=>s.date===d&&doneSets(s))||Object.values(S.runs).some(r=>r.date===d))c++}return hd>=3?need:c};
  if(count(m)<need)m=addDays(m,-7);while(count(m)>=need&&n<520){n++;m=addDays(m,-7)}return n};
 // settings: holiday + share plan
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const v=$('v-more');if(!v||v.querySelector('[data-a=holiday]'))return;const tr=[...v.querySelectorAll('.card')].find(c=>/^(Your plan|Workouts)$/.test(c.querySelector('h3')?.textContent.trim()));
  tr&&tr.insertAdjacentHTML('beforeend',`<div class="grid2" style="margin-top:10px"><button class="btn" data-a="holiday">${ic('sun')} ${onHoliday()?'On holiday':'Holiday mode'}</button><button class="btn" data-a="planshare">${ic('share')} Share my plan</button></div>`)};
 // program detail: share
 const pd=window.progDetail;if(pd)window.progDetail=function(id){pd(id);const b=document.querySelector('#sheetBody [data-a=progstart]');b&&b.insertAdjacentHTML('afterend',`<button class="btn block quiet" style="margin-top:8px" data-a="planlink" data-k="${esc(id)}">${ic('share')} Share this program</button>`)};
 const XS0=XS;window.XS=b=>({...XS0(b),planlink:()=>{const p=PROGRAMS.find(x=>x.id===b.dataset.k);p&&shareLink(appURL()+'?plan=prog:'+p.id,p.name,`Try the ${p.name} plan in Evenfold. It's free.`)}});
 // incoming links
 setTimeout(()=>{try{const q=new URLSearchParams(location.search);if(!S.profile)return;let hit=0;
  if(q.get('ch')){const c=b64d(q.get('ch'));if(c&&CH_T[c.t]&&num(c.n)&&num(c.d)&&/^\d{4}-\d{2}-\d{2}$/.test(c.s)){chJoinSheet({t:c.t,n:num(c.n),d:Math.min(365,num(c.d)),s:c.s,from:c.from?String(c.from).slice(0,20):undefined});hit=1}}
  else if(q.get('plan')){planPreview(q.get('plan'));hit=1}
  if(hit)history.replaceState(null,'',location.pathname+location.hash)}catch(e){}},1200)}
