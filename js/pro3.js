/* Evenfold pro pack 3: smooth screen changes, swipe to delete, start-here path, offline badge, custom Today, explain this number */

/* ---------- start here: a short path for each goal ---------- */
const PATH_GOAL={lose:'Lose fat',recomp:'Lose fat and build muscle',build:'Build muscle',maintain:'Stay healthy and strong'};
function pathSteps(){const g=(S.profile||{}).goal||'recomp',T=tgt(today());
 const workouts=Object.values(S.sessions).filter(s=>doneSets(s)).length,foodDays=Object.values(S.days).filter(d=>(d.items||[]).length).length,weighs=Object.keys(S.weighs).length;
 const pDays=Object.entries(S.days).filter(([d,r])=>(r.items||[]).reduce((a,x)=>a+num(x.p),0)>=tgt(d).p*.9).length;
 const st=[['Finish your first workout',workouts>=1,'#train','Open Train and tap through your first session. Light weights are fine.'],
  ['Log food on 3 days',foodDays>=3,'#food','Rough logs count. Use Recent and Saved meals to go faster.'],
  ['Weigh in once',weighs>=1,'#progress','Morning, after the bathroom, before food. Daily changes are mostly water.']];
 if(g==='lose'||g==='recomp')st.push(['Weigh in on 5 different days',weighs>=5,'#progress','Your weekly average is what matters. It smooths out water swings.']);
 if(g==='build'||g==='recomp')st.push(['Hit your protein on 3 days',pDays>=3,'#food',`Aim for about ${T.p} g. Spread it over 3 to 5 meals.`]);
 if(g==='maintain')st.push(['Train 6 times',workouts>=6,'#train','Two or three sessions a week keeps you strong.']);
 st.push(['Complete 2 weeks',workouts>=4&&(Date.now()-new Date(ST().start||today()).getTime())>13*864e5,'#progress','After two weeks your targets start to adjust to your real progress.']);
 return st}
function pathCard(){if(ST().pathDone)return '';const st=pathSteps(),n=st.filter(s=>s[1]).length;if(n===st.length)return '';const nx=st.find(s=>!s[1]);
 return `<div class="card pathc" data-sec="path"><div class="hd"><h3>Start here</h3><span class="mute small">${n} of ${st.length}</span></div>
 <div class="mute small" style="margin:-4px 0 10px">Your path: ${esc(PATH_GOAL[(S.profile||{}).goal]||PATH_GOAL.recomp)}</div>
 <div class="pathbar"><i style="transform:scaleX(${n/st.length})"></i></div>
 <div class="pnext"><p class="small" style="margin:0 0 8px"><b>Next: ${esc(nx[0])}.</b> ${esc(nx[3])}</p><div class="row"><a class="btn sm pri grow" href="${nx[2]}">Do it now</a><button class="btn sm quiet" data-a="pathhide">Hide</button></div></div>
 <details class="pathall"><summary>See all steps</summary><ol class="pathl">${st.map(([t,d],i)=>`<li class="${d?'d':''} ${!d&&st[i]===nx?'nx':''}"><span class="pdot">${d?ic('check',{w:2.6}):i+1}</span><span>${esc(t)}</span></li>`).join('')}</ol></details>
</div>`}

/* ---------- custom Today ---------- */
const TSEC=[['checkin','Daily check-in'],['path','Start here'],['quick','Weigh-in and water'],['week','This week'],['coach','Coach check-in'],['tip','Tip of the day'],['feed','Recent activity']];
function todayLayout(){const L=(ST().todayLayout||[]).filter(x=>TSEC.some(s=>s[0]===x.k));TSEC.forEach(([k])=>{if(!L.some(x=>x.k===k))L.push({k,on:true})});return L}
function tagToday(v){const h3=t=>[...v.querySelectorAll(':scope > .card')].find(c=>c.querySelector('h3')?.textContent.trim().startsWith(t));
 const m={checkin:v.querySelector(':scope > .rdyc'),path:v.querySelector(':scope > .pathc'),quick:v.querySelector(':scope > .grid2'),week:h3('This week'),coach:h3('Coach check-in'),tip:v.querySelector(':scope > .tip'),feed:h3('Recent activity')};
 return m}
function applyToday(){const v=$('v-today');if(!v)return;const m=tagToday(v),L=todayLayout();const anchor=document.createElement('div');anchor.className='tsecs';
 const last=[...v.children].filter(c=>Object.values(m).includes(c));if(!last.length)return;last[0].before(anchor);
 L.forEach(({k,on})=>{const el=m[k];if(!el)return;if(on===false){el.remove();return}anchor.appendChild(el)});
 if(!v.querySelector('.tcust'))v.insertAdjacentHTML('beforeend',`<button class="linkbtn tcust" data-a="tcust">Customise Today</button>`)}
function todaySheet(){const L=todayLayout();
 sheet('Customise Today',`<p class="mute small" style="margin-top:0">Show only what helps you. Your main ring and next step always stay at the top.</p>
 <ul class="list tsl">${L.map((x,i)=>`<li><label class="row grow" style="gap:10px"><input type="checkbox" data-tsec="${x.k}" ${x.on!==false?'checked':''}><span class="nm"><b>${esc(TSEC.find(s=>s[0]===x.k)[1])}</b></span></label>
  <button class="btn sm quiet" data-a="tmove" data-i="${i}" data-d="-1" aria-label="Move up" ${i?'':'disabled'}>↑</button><button class="btn sm quiet" data-a="tmove" data-i="${i}" data-d="1" aria-label="Move down" ${i<L.length-1?'':'disabled'}>↓</button></li>`).join('')}</ul>
 <button class="btn block" style="margin-top:10px" data-a="treset">Reset to default</button>`,()=>{document.querySelectorAll('[data-tsec]').forEach(c=>c.onchange=()=>{const L=todayLayout();L.find(x=>x.k===c.dataset.tsec).on=c.checked;ST().todayLayout=L;save();renderToday()})})}

/* ---------- explain this number ---------- */
function explainSheet(kind){const P=S.profile||{},C=calcTargets(P),T=tgt(fDate||today()),tt=totals(fDate||today()),u=P.unit==='kg'?'kg':'lb',auto=ST().auto!==false;
 const goalTxt={lose:'a deficit to lose fat',recomp:'a small deficit for recomposition',build:'a small surplus to build muscle',maintain:'maintenance'}[P.goal]||'your goal';
 const rows=(a)=>`<div class="exrows">${a.map(([l,v,s])=>`<div class="exr"><span>${l}${s?`<small>${s}</small>`:''}</span><b>${v}</b></div>`).join('')}</div>`;
 const B={
  kcal:['Calories',rows([['Your maintenance estimate',fmt(C.maint)+' kcal','From your age, height, weight and activity'],['Your goal',esc({lose:'Lose fat',recomp:'Recomp',build:'Build muscle',maintain:'Maintain'}[P.goal]||'Recomp'),'Adjusted with '+esc(goalTxt)],['Daily target',fmt(T.k)+' kcal',auto?'Updates every week from your weigh-ins':'Set by you'],['Eaten so far',fmt(tt.k)+' kcal',''],['Left today',fmt(Math.round(T.k-tt.k))+' kcal','Target minus eaten']]),
   `Maintenance uses the Mifflin-St Jeor equation, the one dietitians use most. Any formula is an estimate and can be off by about 10%, so ${auto?'the app checks your weekly weight trend and nudges the target up or down.':'check your weekly trend and adjust if weight is not moving the way you want.'}`,'tdee'],
  protein:['Protein',rows([['Lean mass estimate',r1(C.lbm*(u==='kg'?1:2.2046))+' '+u,C.bfEst?'From an estimated body fat of '+C.bf+'%':'From the body fat you entered'],['Daily target',T.p+' g',P.goal==='lose'||P.goal==='recomp'?'About 1.1 g per lb of lean mass':'About 1 g per lb of lean mass'],['Eaten so far',fmt(tt.p)+' g','']]),
   'Basing protein on lean mass keeps the number sensible for every body size. Studies find muscle gain levels off around 1.6 g per kg of body weight a day, and a bit more helps hold muscle while dieting.','protein'],
  carbs:['Carbs',rows([['Daily target',T.c+' g','What is left after protein and fat'],['Eaten so far',fmt(tt.c)+' g','']]),'Carbs fill the rest of your calories once protein and fat are set. They fuel training. Low carb or higher carb both work if calories and protein are on track.','tdee'],
  fat:['Fat',rows([['Daily target',T.f+' g',Math.round((ST().fatPct||.3)*100)+'% of calories'],['Eaten so far',fmt(tt.f)+' g','']]),'Fat is set as a share of calories, with a floor so hormones and vitamin absorption stay healthy. You can change the style in Settings, Profile and goals.','tdee']};
 const b=B[kind];if(!b)return;sheet('How your '+b[0].toLowerCase()+(kind==='kcal'||kind==='carbs'?' are':' is')+' worked out',`${b[1]}<p class="art" style="margin-top:12px">${b[2]}</p><button class="linkbtn" data-a="gloss" data-k="${b[3]}">Sources and details</button>`)}

/* ---------- swipe to delete food ---------- */
function swipeRows(root){root.querySelectorAll('.fitem').forEach(r=>{if(r._sw)return;r._sw=1;const del=r.querySelector('[data-a=delfood]');if(!del)return;let x0=null,y0=0,dx=0,lock=0;
 r.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;lock=0;r.style.transition='none'},{passive:true});
 r.addEventListener('touchmove',e=>{if(x0==null)return;const mx=e.touches[0].clientX-x0,my=e.touches[0].clientY-y0;if(!lock)lock=Math.abs(mx)>8?(Math.abs(mx)>Math.abs(my)?1:2):0;if(lock!==1)return;dx=Math.min(0,mx);r.style.transform=`translateX(${dx}px)`;r.classList.toggle('swdel',dx<-90)},{passive:true});
 r.addEventListener('touchend',()=>{if(x0==null)return;x0=null;r.style.transition='';if(dx<-90){r.style.transform='translateX(-110%)';setTimeout(()=>del.click(),160)}else{r.style.transform='';r.classList.remove('swdel')}})})}

/* ---------- offline badge ---------- */
function netBadge(){let b=$('netb');if(navigator.onLine){if(b){b.classList.remove('on');setTimeout(()=>b&&!b.classList.contains('on')&&b.remove(),400)}return}
 if(!b){document.body.insertAdjacentHTML('beforeend',`<div id="netb" role="status">Offline. Everything you log is saved on this phone.</div>`);b=$('netb');requestAnimationFrame(()=>b.classList.add('on'))}}

/* ---------- actions ---------- */
function XR(b){return{
 pathhide:()=>{ST().pathDone=1;save();renderToday();undoToast('Start here hidden',()=>{delete ST().pathDone;save();renderToday()})},
 tcust:()=>todaySheet(),
 tmove:()=>{const L=todayLayout(),i=+b.dataset.i,j=i+ +b.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];ST().todayLayout=L;save();renderToday();todaySheet()},
 treset:()=>{delete ST().todayLayout;save();renderToday();todaySheet()},
 explain:()=>explainSheet(b.dataset.k),
}}

/* ---------- install ---------- */
function installPro3(){if(installPro3.done)return;installPro3.done=1;
 // smooth screen changes (View Transitions where supported)
 const r0=window.route;if(r0&&document.startViewTransition){window.route=function(...a){const rm=ST().reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!S.profile)return r0.apply(this,a);
  if(document.hidden||route.vt)return r0.apply(this,a);{const O=['today','train','cardio','food','progress','more','profile'],nh=location.hash.slice(1),i0=O.indexOf(view),i1=O.indexOf(nh);document.documentElement.dataset.dir=i0<0||i1<0||i0===i1?'':(i1>i0?'fwd':'back')}document.documentElement.classList.add('vt');let t;try{t=document.startViewTransition(()=>{r0.apply(this,a);document.querySelectorAll('.view.enter').forEach(v=>v.classList.remove('enter'))})}catch(e){return r0.apply(this,a)}route.vt=1;const q=()=>{};t.ready.catch(q);t.updateCallbackDone.then(()=>{window.tabGlass&&tabGlass()},q);t.finished.catch(q).finally(()=>{route.vt=0;window.tabGlass&&tabGlass();document.documentElement.classList.remove('vt');document.documentElement.dataset.dir=''})};
  removeEventListener('hashchange',r0);addEventListener('hashchange',window.route)}
 // Today: start-here path + layout
 const oT=AFTER.renderToday;AFTER.renderToday=(...a)=>{oT&&oT(...a);const v=$('v-today');if(!v)return;if(!v.querySelector('.pathc')){const at=v.querySelector(':scope > .grid2');at&&at.insertAdjacentHTML('beforebegin',pathCard())}applyToday();};
 // Food: explain numbers + swipe to delete
 const oF=AFTER.renderFood;AFTER.renderFood=(...a)=>{oF&&oF(...a);const v=$('v-food');if(!v)return;swipeRows(v);
  const rg=v.querySelector('.ringwrap');if(rg&&!rg.dataset.a){rg.dataset.a='explain';rg.dataset.k='kcal';rg.setAttribute('role','button');rg.setAttribute('aria-label','How calories are worked out');rg.style.cursor='pointer'}
  v.querySelectorAll('.mac').forEach(m=>{const k=(m.querySelector('b')?.textContent||'').toLowerCase();if(!['protein','carbs','fat'].includes(k)||m.dataset.a)return;m.dataset.a='explain';m.dataset.k=k;m.setAttribute('role','button');m.setAttribute('aria-label','How '+k+' is worked out');m.style.cursor='pointer'});
  if(!ST().explHint&&!v.querySelector('.explhint')){const p=v.querySelector('.card p.mute');p&&p.insertAdjacentHTML('afterend',`<p class="tiny mute explhint" style="margin:4px 0 0">Tap any number to see how it is worked out.</p>`)}};
 document.addEventListener('click',e=>{if(e.target.closest('[data-a=explain]')&&!ST().explHint){ST().explHint=1;save()}},true);
 // offline badge
 addEventListener('online',netBadge);addEventListener('offline',netBadge);setTimeout(netBadge,800);
}
