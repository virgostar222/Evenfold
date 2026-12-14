/* Evenfold pro pack 5: guided warm-ups, photo compare slider and guide camera, app lock, haptics, calendar export, shift-friendly week */

/* ---------- guided warm-up and cool-down ---------- */
const WU={
 gen:[['March in place',40],['Arm circles',30],['Hip circles',30],['Cat-cow',40]],
 lower:[['Leg swings, front to back',40],['Leg swings, side to side',40],['Bodyweight squats',40],['Glute bridges',40],['Walking lunges',40]],
 upper:[['Band pull-aparts or wall slides',40],['Shoulder taps or incline push-ups',40],['Thoracic rotations',40],['Scapula push-ups',30]],
 cool:[['Easy breathing, walk around',45],['Hamstring stretch',40],['Hip flexor stretch, each side',60],['Chest doorway stretch',40],['Child\'s pose',45]]};
function dayMuscles(){const c=(typeof cur!=='undefined'&&cur&&cur.ex&&cur.ex.length)?cur:null,k=DAYKEYS[new Date().getDay()],pd=c?{ex:c.ex.map(e=>({id:(EX_BY_NAME[e.n]||{}).id||e.id}))}:planDay(k);
 const ms=(pd&&pd.ex||[]).map(e=>((EX[e.id]||{}).m||'').toLowerCase());const lower=ms.some(m=>/quad|glute|hamstring|calf|adductor/.test(m)),upper=ms.some(m=>/chest|back|lat|shoulder|bicep|tricep|arm/.test(m));return{lower,upper:upper||!lower}}
function warmSteps(kind){if(kind==='cool')return WU.cool.map(([n,s])=>[n,s,'move']);const m=dayMuscles();
 const L=[...WU.gen,...(m.lower?WU.lower:[]),...(m.upper?WU.upper:[])];return L.slice(0,m.lower&&m.upper?9:7).map(([n,s])=>[n,s,'move'])}
function warmSheet(kind){const st=warmSteps(kind),tot=st.reduce((a,s)=>a+s[1],0);
 sheet(kind==='cool'?'Cool-down stretch':'Guided warm-up',`<p class="mute small" style="margin-top:0">${kind==='cool'?'Optional. Easy stretches to finish. Breathe slowly and never stretch into pain.':'Gets your joints moving and your body warm for the lifts you have today. Then do one or two light sets of your first exercise.'} About ${Math.round(tot/60)} minutes, with voice cues.</p>
 <ol class="cues">${st.map(([n,s])=>`<li>${esc(n)} <span class="mute">· ${s} s</span></li>`).join('')}</ol>
 <button class="btn pri block" data-a="wugo" data-k="${kind}">${ic('play')} Start</button><button class="linkbtn" style="margin-top:8px" data-a="gloss" data-k="warm">Why warm up?</button>`)}

/* ---------- photo compare: slider + guide camera ---------- */
let CMP=null,GCAM=null;
async function photoCompare(){let ps=[];try{ps=(await idb.all()).sort((a,b)=>a.date<b.date?-1:1)}catch(e){}
 const pose=CMP&&CMP.pose||'Front',L=ps.filter(p=>p.pose===pose);if(L.length<2){toast('Add two photos of the same pose to compare');return}
 CMP={pose,L,a:0,b:L.length-1};cmpRender(true)}
function cmpRender(first){const {L,a,b,pose}=CMP;
 const body=`<div class="seg" style="margin-bottom:10px">${['Front','Side','Back'].map(p=>`<button class="${p===pose?'on':''}" data-a="cmppose" data-p="${p}">${p}</button>`).join('')}</div>
 <div class="cmps" id="cmpS"><img src="${L[a].img}" alt="Earlier photo"><div class="cmpb" id="cmpB"><img src="${L[b].img}" alt="Later photo"></div><div class="cmph" id="cmpH"><i></i></div>
 <span class="cmpt l">${esc(short(L[a].date))}</span><span class="cmpt r">${esc(short(L[b].date))}</span></div>
 <p class="tiny mute" style="text-align:center;margin:8px 0">Drag across the photo to compare</p>
 <div class="grid2"><label class="f">Before<select id="cmpA">${L.map((p,i)=>`<option value="${i}" ${i===a?'selected':''}>${esc(nice(p.date))}</option>`).join('')}</select></label><label class="f">After<select id="cmpZ">${L.map((p,i)=>`<option value="${i}" ${i===b?'selected':''}>${esc(nice(p.date))}</option>`).join('')}</select></label></div>`;
 const wire=()=>{const s=$('cmpS'),set=x=>{const r=s.getBoundingClientRect(),p=Math.max(0,Math.min(1,(x-r.left)/r.width));$('cmpB').style.clipPath=`inset(0 0 0 ${p*100}%)`;$('cmpH').style.left=p*100+'%'};
  s.addEventListener('pointerdown',e=>{s.setPointerCapture(e.pointerId);set(e.clientX)});s.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')set(e.clientX)});
  $('cmpA').onchange=()=>{CMP.a=+$('cmpA').value;cmpRender()};$('cmpZ').onchange=()=>{CMP.b=+$('cmpZ').value;cmpRender()};const r=s.getBoundingClientRect();set(r.left+r.width/2)};
 if(first||!$('cmpS'))sheet('Compare photos',body,wire);else{$('sheetBody').querySelector('.seg').parentNode;const sb=$('sheetBody');[...sb.children].slice(2).forEach(c=>c.remove());sb.insertAdjacentHTML('beforeend',body);wire()}}
async function guideCam(){let last=null;const pose=$('pPose')?$('pPose').value:'Front';try{last=(await idb.all()).filter(p=>p.pose===pose).sort((a,b)=>a.date<b.date?1:-1)[0]}catch(e){}
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$('pFile')&&$('pFile').click();return}
 document.body.insertAdjacentHTML('beforeend',`<div id="gcam" role="dialog" aria-modal="true" aria-label="Photo with guide"><video id="gcV" playsinline muted autoplay></video>${last?`<img id="gcG" src="${last.img}" alt="">`:''}
 <div class="gctop"><button class="icon-btn" data-a="gcclose" aria-label="Close">${ic('x')}</button><span>${esc(pose)}${last?' · line up with your last photo':''}</span><button class="icon-btn" data-a="gcflip" aria-label="Switch camera">${ic('swap')}</button></div>
 <div class="gcbot"><button class="chip" data-a="gctimer">${ic('clock')} <span id="gcTl">Timer off</span></button><button class="gcshut" data-a="gcsnap" aria-label="Take photo"></button>${last?'<button class="chip" data-a="gcghost">Guide on</button>':'<span style="width:88px"></span>'}</div><div id="gcN" class="gcn"></div></div>`);
 GCAM={pose,facing:'user',timer:0,stream:null,tok:0};document.body.classList.add('shron');gcStart()}
async function gcStart(){if(!GCAM)return;const me=++GCAM.tok;gcStopTracks();try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:GCAM.facing,width:{ideal:1280}},audio:false});
  if(!GCAM||me!==GCAM.tok){s.getTracks().forEach(t=>t.stop());return}GCAM.stream=s;const v=$('gcV');v.srcObject=s;v.classList.toggle('mir',GCAM.facing==='user');const g=$('gcG');g&&g.classList.toggle('mir',GCAM.facing==='user')}
 catch(e){gcClose();toast('Camera not available. Choose a photo instead.');$('pFile')&&$('pFile').click()}}
function gcStopTracks(){if(GCAM&&GCAM.stream){GCAM.stream.getTracks().forEach(t=>t.stop());GCAM.stream=null}const v=$('gcV');v&&(v.srcObject=null)}
function gcClose(){gcStopTracks();if(GCAM){GCAM.tok++;clearInterval(GCAM.cd)}GCAM=null;const o=$('gcam');o&&o.remove();if(!$('rcp')&&!$('shr'))document.body.classList.remove('shron')}
async function gcSnap(){const v=$('gcV');if(!v||!v.videoWidth)return;const m=900,sc=Math.min(1,m/Math.max(v.videoWidth,v.videoHeight)),cv=document.createElement('canvas');cv.width=Math.round(v.videoWidth*sc);cv.height=Math.round(v.videoHeight*sc);
 const g=cv.getContext('2d');if(GCAM.facing==='user'){g.translate(cv.width,0);g.scale(-1,1)}g.drawImage(v,0,0,cv.width,cv.height);const img=cv.toDataURL('image/jpeg',.8),pose=GCAM.pose;buzz(30);
 gcClose();try{await idb.put({id:uid(),date:today(),pose,img});toast('Photo saved');window.renderPhotos&&renderPhotos()}catch(e){toast('Could not save the photo')}}

/* ---------- app lock ---------- */
async function sha(t){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('evenfold:'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const LOCKK='recomp.lock';
function lockCfg(){try{return JSON.parse(localStorage.getItem(LOCKK)||'null')}catch(e){return null}}
function lockShow(){if(!lockCfg()||$('lockO'))return;document.body.insertAdjacentHTML('beforeend',`<div id="lockO" role="dialog" aria-modal="true" aria-label="App locked"><div class="lkin">
 <svg class="lkmark" viewBox="0 0 114 100" aria-hidden="true"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/></svg>
 <h2>Enter passcode</h2><div class="lkdots" id="lkD">${'<i></i>'.repeat(lockCfg().n||4)}</div>
 <div class="lkpad">${[1,2,3,4,5,6,7,8,9,'',0,'del'].map(k=>k===''?'<span></span>':`<button data-a="lkkey" data-k="${k}" aria-label="${k==='del'?'Delete':k}">${k==='del'?ic('chevl'):k}</button>`).join('')}</div>
 <button class="linkbtn" data-a="lkforgot">Forgot passcode?</button></div></div>`);lockShow.v='';document.body.classList.add('locked')}
async function lockKey(k){const c=lockCfg();if(!c)return;if(k==='del'){lockShow.v=lockShow.v.slice(0,-1)}else if(lockShow.v.length<c.n){lockShow.v+=k;buzz(8)}
 const d=$('lkD');d&&[...d.children].forEach((x,i)=>x.classList.toggle('on',i<lockShow.v.length));
 if(lockShow.v.length===c.n){if(await sha(lockShow.v)===c.h){const o=$('lockO');o.classList.add('out');document.body.classList.remove('locked');setTimeout(()=>o.remove(),250);lockShow.v=''}else{d.classList.add('shake');buzz([40,40,40]);setTimeout(()=>{d.classList.remove('shake');lockShow.v='';[...d.children].forEach(x=>x.classList.remove('on'))},450)}}}
function lockSheet(){const c=lockCfg();
 sheet('App lock',`<p class="art" style="margin-top:0">Ask for a passcode when the app opens or comes back after a few minutes. It keeps casual eyes out if someone picks up your phone. It is not encryption, so keep your phone's own lock on too.</p>
 ${c?`<p class="small">App lock is on.</p><button class="btn block" data-a="lkoff">Turn off app lock</button>`:`<label class="f">New 4-digit passcode<input id="lkN" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"></label><label class="f" style="margin-top:8px">Type it again<input id="lkN2" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"></label>
 <button class="btn pri block" style="margin-top:10px" data-a="lkon">Turn on app lock</button><p class="tiny mute">If you forget it, you can reset it by restoring a backup. Make a backup first.</p>`}`)}

/* ---------- calendar export ---------- */
function icsDate(d,hm){return d.replace(/-/g,'')+'T'+hm.replace(':','')+'00'}
function icsEsc(s){return String(s).replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n')}
function buildICS(evs){const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Evenfold//Plan//EN','CALSCALE:GREGORIAN',...evs.flatMap(e=>['BEGIN:VEVENT','UID:'+e.id+'@evenfold','DTSTAMP:'+now,'DTSTART:'+icsDate(e.d,e.t),'DTEND:'+icsDate(e.d,e.e),'SUMMARY:'+icsEsc(e.n),'DESCRIPTION:'+icsEsc(e.x||''),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(e.n),'END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n')}
function addMin(hm,m){let [h,mi]=hm.split(':').map(Number);mi+=m;h+=Math.floor(mi/60);mi%=60;h=Math.min(23,h);if(h===23&&mi>59)mi=59;return String(h).padStart(2,'0')+':'+String(mi).padStart(2,'0')}
function planEvents(weeks,hm){const evs=[],mon=monOf(today()),ws=ST().weekShift;for(let w=0;w<weeks;w++)ORDER.forEach((k,i)=>{const d=addDays(mon,w*7+i);if(d<today())return;const pd=planDay(k);if(!pd)return;
 const t=(ws&&ws.mon===addDays(mon,w*7)&&ws.times&&ws.times[k])||hm,dur=Math.max(30,Math.min(120,(pd.ex||[]).length*8+5));evs.push({id:d+'-'+k,d,t,e:addMin(t,dur),n:'Evenfold: '+pd.name,x:(pd.ex||[]).map(e=>(EX[e.id]||{}).n).filter(Boolean).join(', ')})});return evs}
function calSheet(){sheet('Add workouts to your calendar',`<p class="mute small" style="margin-top:0">Creates a calendar file with your planned workouts and a reminder 30 minutes before each. Open it to add them to Apple Calendar, Google Calendar or Outlook.</p>
 <div class="grid2"><label class="f">Usual time<input id="calT" type="time" value="${esc(ST().calTime||'18:00')}"></label><label class="f">How far ahead<select id="calW"><option value="1">This week</option><option value="2">2 weeks</option><option value="4" selected>4 weeks</option><option value="8">8 weeks</option></select></label></div>
 ${ST().weekShift&&ST().weekShift.mon===monOf(today())?'<p class="tiny mute">This week uses the days and times from your shift plan.</p>':''}
 <button class="btn pri block" style="margin-top:10px" data-a="calgo">${ic('cal')} Create calendar file</button>`)}
function shareFile(name,data,type,title){const file=new File([data],name,{type});
 if(navigator.canShare&&navigator.canShare({files:[file]}))return navigator.share({files:[file],title}).catch(()=>{});
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Calendar file saved')}

/* ---------- shift-friendly week ---------- */
function shiftRestore(){const ws=ST().weekShift;if(!ws||ws.mon===monOf(today()))return;if(ws.orig){ST().plan.days=ws.orig}delete ST().weekShift;save()}
function shiftSheet(){const ws=ST().weekShift&&ST().weekShift.mon===monOf(today())?ST().weekShift:null,orig=ws?ws.orig:ST().plan.days,n=Object.keys(orig||{}).length;
 const pick=ws?Object.keys(ST().plan.days):Object.keys(orig||{});const times=ws&&ws.times||{};
 sheet('Fit this week around work',`<p class="mute small" style="margin-top:0">Shifts change every week? Tap the days you can train this week and pick a time. Your ${n} workout${n===1?'':'s'} move onto those days in order, for this week only. Next week goes back to your usual plan.</p>
 <div class="shdays">${ORDER.map(k=>{const d=addDays(monOf(today()),ORDER.indexOf(k)),past=d<today();return `<div class="shd ${pick.includes(k)?'on':''} ${past?'past':''}" data-k="${k}"><button class="shtg" data-a="shtog" data-k="${k}" ${past?'disabled':''} aria-pressed="${pick.includes(k)}"><b>${DAYNAME[k]}</b><small>${short(d)}</small></button><input type="time" id="sht_${k}" value="${esc(times[k]||ST().calTime||'18:00')}" aria-label="${DAYNAME[k]} time"></div>`}).join('')}</div>
 <p class="small" id="shMsg"></p>
 <button class="btn pri block" data-a="shsave">Save this week</button>${ws?'<button class="btn block quiet" style="margin-top:8px" data-a="shundo">Back to my usual plan</button>':''}
 <p class="tiny mute">Tip: after a late shift, a shorter session beats a skipped one. Sleep matters more than squeezing in a day.</p>`,()=>shMsg())}
function shPicked(){return [...document.querySelectorAll('.shd.on')].map(x=>x.dataset.k)}
function shMsg(){const ws=ST().weekShift&&ST().weekShift.mon===monOf(today())?ST().weekShift:null,orig=ws?ws.orig:ST().plan.days,n=Object.keys(orig||{}).length,p=shPicked().length,m=$('shMsg');if(!m)return;
 m.textContent=p===n?`${p} days picked. Every workout fits.`:p<n?`${p} of ${n} days picked. The last ${n-p} workout${n-p===1?'':'s'} will be skipped this week.`:`${p} days picked for ${n} workouts. The extra day${p-n===1?' is':'s are'} free for cardio or rest.`;m.className='small '+(p<n?'red':'mute')}

/* ---------- actions ---------- */
function XT(b){return{
 warmup:()=>warmSheet('warm'),cooldown:()=>warmSheet('cool'),
 wugo:()=>{const k=b.dataset.k;ivStart(warmSteps(k),k==='cool'?'Cool-down':'Warm-up',()=>toast(k==='cool'?'Nice work today':'Warm. Start with a light set.'))},
 cmpopen:()=>{CMP=null;photoCompare()},cmppose:()=>{CMP.pose=b.dataset.p;photoCompare()},
 gcam:()=>guideCam(),gcclose:gcClose,gcflip:()=>{if(!GCAM)return;GCAM.facing=GCAM.facing==='user'?'environment':'user';gcStart()},
 gcghost:()=>{const g=$('gcG');if(!g)return;g.hidden=!g.hidden;b.textContent=g.hidden?'Guide off':'Guide on'},
 gctimer:()=>{if(!GCAM)return;GCAM.timer=GCAM.timer===0?3:GCAM.timer===3?10:0;$('gcTl').textContent=GCAM.timer?GCAM.timer+' s':'Timer off'},
 gcsnap:()=>{if(!GCAM)return;if(!GCAM.timer)return gcSnap();let n=GCAM.timer;const o=$('gcN');o.textContent=n;o.classList.add('on');GCAM.cd=setInterval(()=>{n--;if(!GCAM)return;if(n<=0){clearInterval(GCAM.cd);o.classList.remove('on');gcSnap()}else{o.textContent=n;beep&&beep()}},1000)},
 lock:()=>lockSheet(),lkkey:()=>lockKey(b.dataset.k),
 lkon:async()=>{const a=$('lkN').value,c=$('lkN2').value;if(!/^\d{4}$/.test(a)){toast('Use 4 digits');return}if(a!==c){toast('The two passcodes do not match');return}localStorage.setItem(LOCKK,JSON.stringify({h:await sha(a),n:4}));closeSheet();toast('App lock is on')},
 lkoff:()=>{localStorage.removeItem(LOCKK);closeSheet();toast('App lock is off')},
 lkforgot:()=>sheet('Forgot passcode',`<p class="art" style="margin-top:0">For your privacy the passcode cannot be shown. To reset it, remove the app's data in your browser settings and restore your latest backup.</p><p class="mute small">On iPhone: Settings, Safari, Advanced, Website Data. Your backup file brings back your logs.</p>`),
 calexp:()=>calSheet(),
 calgo:()=>{const t=$('calT').value||'18:00',w=+$('calW').value;ST().calTime=t;save();const ev=planEvents(w,t);if(!ev.length){toast('No planned workouts in that range');return}shareFile('evenfold-workouts.ics',buildICS(ev),'text/calendar','Evenfold workouts');closeSheet()},
 shift:()=>shiftSheet(),
 shtog:()=>{const d=b.closest('.shd');d.classList.toggle('on');b.setAttribute('aria-pressed',d.classList.contains('on'));buzz(8);shMsg()},
 shsave:()=>{const mon=monOf(today()),ws=ST().weekShift&&ST().weekShift.mon===mon?ST().weekShift:null,orig=JSON.parse(JSON.stringify(ws?ws.orig:ST().plan.days));
  const sessions=ORDER.filter(k=>orig[k]).map(k=>orig[k]),days=shPicked();if(!days.length){toast('Pick at least one day');return}
  const nd={},times={};days.forEach((k,i)=>{if(sessions[i])nd[k]=sessions[i];times[k]=$('sht_'+k).value||'18:00'});
  ST().weekShift={mon,orig,times};ST().plan.days=nd;save();closeSheet();render();toast('This week is set. Want it in your calendar? Settings, Training.')},
 shundo:()=>{const ws=ST().weekShift;if(ws&&ws.orig)ST().plan.days=ws.orig;delete ST().weekShift;save();closeSheet();render();toast('Back to your usual plan')},
}}

/* ---------- install ---------- */
function installPro5(){if(installPro5.done)return;installPro5.done=1;
 if(ICP){ICP.swap=ICP.swap||'<path d="M4 8h13l-3-3M20 16H7l3 3"/>';ICP.cal=ICP.cal||'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>';ICP.lock=ICP.lock||'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>';ICP.play=ICP.play||'<path d="M7 5l12 7-12 7z"/>'}
 shiftRestore();
 // lock on open and when coming back after 3 minutes
 if(lockCfg())lockShow();let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=Date.now();else if(lockCfg()&&hid&&Date.now()-hid>18e4)lockShow()});
 document.addEventListener('pagehide',gcClose);document.addEventListener('visibilitychange',()=>{if(document.hidden&&GCAM)gcClose()});
 // train: warm-up + cool-down
 const oTr=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{oTr&&oTr(...a);const v=$('v-train');if(!v||v.querySelector('.wurow'))return;
  const st=v.querySelector('[data-a=focus]');if(!st)return;
  st.insertAdjacentHTML('afterend',`<div class="wurow"><button class="btn sm grow" data-a="warmup">${ic("play")} Warm-up</button><button class="btn sm grow quiet" data-a="cooldown">Cool-down</button></div>`)};
 // photos: compare + guide camera
 const rp=window.renderPhotos;if(rp)window.renderPhotos=async function(){await rp();try{const c=$('pCmp');if(!c)return;const ps=(await idb.all());const cnt={};ps.forEach(p=>cnt[p.pose]=(cnt[p.pose]||0)+1);
  if(Object.values(cnt).some(n=>n>1)&&!c.querySelector('[data-a=cmpopen]'))c.insertAdjacentHTML('beforeend',`<button class="btn block" style="margin-top:8px" data-a="cmpopen">Compare with a slider</button>`);
  const f=$('pFile');const lab=f&&f.closest('label');if(lab&&!document.querySelector('[data-a=gcam]')&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)lab.insertAdjacentHTML('afterend',`<button class="btn" data-a="gcam" style="grid-column:1/-1">${ic('cam')} Take with a guide</button>`)}catch(e){}};
 // settings: lock (privacy), calendar + shift (training)
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);const v=$('v-more');if(!v||v.querySelector('[data-a=shift]'))return;
  const tr=[...v.querySelectorAll('.card')].find(c=>/^(Your plan|Workouts)$/.test(c.querySelector('h3')?.textContent.trim()));
  tr&&tr.insertAdjacentHTML('beforeend',`<div class="grid2" style="margin-top:10px"><button class="btn" data-a="shift">${ic('clock')} Fit this week around work</button><button class="btn" data-a="calexp">${ic('cal')} Add to calendar</button></div>`);
  const bk=[...v.querySelectorAll('.card')].find(c=>/^Backup and data$/.test(c.querySelector('h3')?.textContent.trim()));
  bk&&bk.insertAdjacentHTML('beforeend',`<button class="btn block" style="margin-top:10px" data-a="lock">${ic('lock')} App lock${lockCfg()?' (on)':''}</button>`)};
 // haptics: light taps on Android (iPhone web apps cannot vibrate)
 addEventListener('hashchange',()=>buzz(6));
 document.addEventListener('click',e=>{const t=e.target.closest('.seg button,.chip,[data-a=rdyone],[data-a=fxdone],[data-a=done]');if(t)buzz(t.matches('[data-a=fxdone],[data-a=done]')?18:6)},true);
 const pb=window.prBanner;if(pb)window.prBanner=function(...a){buzz([30,60,30,60,80]);return pb.apply(this,a)};
}
