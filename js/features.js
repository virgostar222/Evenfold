/* Recomp feature pack: number wheels, set difficulty, exercise illustrations, journal, badges,
   templates, interval timer, run plans, barcode scan, meal planner, fasting, weekly report.
   Loaded before app.js; everything here runs only when called. No personal data. */
'use strict';

/* ---------- hooks: run extra code after the app's own render functions ---------- */
const AFTER={};
function installFeatures(){
 ['renderToday','renderTrain','renderCardio','renderFood','renderProgress','renderMore'].forEach(n=>{
  const o=window[n];if(!o||o.__w)return;const f=function(...a){const r=o.apply(this,a);try{AFTER[n]&&AFTER[n](...a)}catch(e){window.logErr&&logErr(e)}return r};f.__w=1;window[n]=f});
 const nt=window.nextTarget;if(nt&&!nt.__w){const f=function(name,range,beforeId){return adjustByEffort(nt(name,range,beforeId),name,range,beforeId)};f.__w=1;window.nextTarget=f}
 S.posts=S.posts||{};S.fasts=S.fasts||{};
 const cs=window.closeSheet;if(cs&&!cs.__w){const f=function(){if(cwS&&!cwS.saved){ST().accent=cwS.orig;cwS=null;applyTheme()}return cs.apply(this,arguments)};f.__w=1;window.closeSheet=f}
 setTimeout(checkBadges,1500)}
function card(title,body,extra=''){return `<div class="card"${extra}><div class="hd"><h3>${title}</h3></div>${body}</div>`}
function insertAfter(sel,html){const el=document.querySelector(sel);if(el)el.insertAdjacentHTML('afterend',html)}
function insertBefore(sel,html){const el=document.querySelector(sel);if(el)el.insertAdjacentHTML('beforebegin',html)}
function say(t){try{if(ST().voice===false||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=1.05;speechSynthesis.speak(u)}catch(e){}}

/* ---------- number wheels for weight and reps ---------- */
let wh=null;
function wheelVals(kind){if(kind==='r')return Array.from({length:61},(_,i)=>i);
 const kg=U()==='kg',st=kg?1.25:2.5,max=kg?320:700;return Array.from({length:Math.round(max/st)+1},(_,i)=>+(i*st).toFixed(2))}
function wheelCol(id,vals,v,label){const i=Math.max(0,vals.findIndex(x=>x>=v));
 return `<div class="wcol"><div class="wlab">${label}</div><div class="wheel" id="${id}" data-i="${i}">${vals.map(x=>`<div class="wi">${x}</div>`).join('')}</div></div>`}
function openWheel(i,j){const e=cur.ex[i],s=e.sets[j],row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);const ins=row?row.querySelectorAll('input'):[];
 const w=num(s.w)||num(ins[0]&&ins[0].placeholder),r=num(s.r)||num(ins[1]&&ins[1].placeholder);
 wh={i,j,W:wheelVals('w'),R:wheelVals('r')};
 const n=s.wu?'Warm-up':'Set '+(j+1-e.sets.slice(0,j).filter(x=>x.wu).length);
 sheet(e.n+' · '+n,`<div class="wheels">${wheelCol('whW',wh.W,w,U())}${wheelCol('whR',wh.R,r,'reps')}<div class="wband"></div></div>
 <div class="grid2" style="margin-top:14px"><button class="btn" data-a="whsave">Save</button><button class="btn pri" data-a="whdone">${ic('check')} Save and tick</button></div>
 <p class="mute tiny" style="text-align:center;margin-top:10px">Scroll to pick. Prefer typing? Change it in Settings under Number entry.</p>`,()=>{
  ['whW','whR'].forEach(id=>{const el=$(id);const it=el.querySelector('.wi');const hgt=it?it.offsetHeight:44;el.scrollTop=(+el.dataset.i)*hgt;
   let t;el.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(()=>{const k=Math.round(el.scrollTop/hgt);el.dataset.i=k;el.querySelectorAll('.wi').forEach((x,q)=>x.classList.toggle('on',q===k));buzz(5)},60)});
   el.querySelectorAll('.wi')[+el.dataset.i]?.classList.add('on');
   el.addEventListener('click',ev=>{const w=ev.target.closest('.wi');if(!w)return;const k=[...el.children].indexOf(w);el.scrollTo({top:k*hgt,behavior:'smooth'})})})})}
function wheelSave(tick){if(!wh)return;const {i,j}=wh,s=cur.ex[i].sets[j];
 const hw=$('whW').querySelector('.wi').offsetHeight;const wi=Math.round($('whW').scrollTop/hw),ri=Math.round($('whR').scrollTop/hw);
 s.w=String(wh.W[clamp(wi,0,wh.W.length-1)]);s.r=String(wh.R[clamp(ri,0,wh.R.length-1)]);persist();closeSheet();
 const row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);if(row){const ins=row.querySelectorAll('input');ins[0].value=s.w;ins[1].value=s.r}
 if(tick&&!s.d){const b=row&&row.querySelector('.ck');if(b)b.click()}}
document.addEventListener('click',ev=>{const t=ev.target;if(t.tagName!=='INPUT'||!t.readOnly||!t.dataset.k)return;const ex=t.closest('#v-train .ex'),set=t.closest('.set');if(!ex||!set)return;openWheel(+ex.dataset.i,+set.dataset.j)});

/* ---------- how hard was that set (reps in reserve) ---------- */
const RIR_OPTS=[[0,'Max effort'],[1,'1 left'],[2,'2 left'],[3,'3+ left']];
function askEffort(i,j){if(ST().askRir===false)return;const row=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]`);if(!row||row.nextElementSibling?.classList.contains('rirq'))return;
 const s=cur.ex[i].sets[j];if(s.wu)return;
 row.insertAdjacentHTML('afterend',`<div class="rirq"><span class="tiny mute">How hard?</span>${RIR_OPTS.map(([v,l])=>`<button class="chip ${s.rir===v?'on':''}" data-a="rir" data-i="${i}" data-j="${j}" data-v="${v}">${l}</button>`).join('')}</div>`)}
function adjustByEffort(t,name,range,beforeId){if(!t)return t;try{const H=histFor(name,beforeId);if(!H.length)return t;
 const ids=Object.keys(S.sessions).filter(k=>!beforeId||k<beforeId).sort().reverse();let last=null;for(const k of ids){const e=S.sessions[k].ex.find(x=>x.n===name);if(e&&e.sets.some(x=>!x.wu&&num(x.r))){last=e;break}}
 if(!last)return t;const rs=last.sets.filter(x=>!x.wu&&x.rir!=null);if(!rs.length)return t;const avg=rs.reduce((a,x)=>a+x.rir,0)/rs.length;const rg=parseRange(range);
 if(t.why&&t.why.startsWith('You hit')&&avg>=3){const lower=LOWER.includes(muscleOf(name));const inc=U()==='kg'?(lower?5:2.5):(lower?10:5);return{...t,w:t.w+inc,why:t.why+' It felt easy (3+ reps left), so the jump is bigger.'}}
 if(t.why&&t.why.startsWith('Same weight, aim')&&avg<=0.25&&rg){return{...t,r:Math.max(rg[0],t.r-1),why:'Last time was max effort. Same weight and reps; own them before adding.'}}
 return t}catch(e){return t}}

/* ---------- exercise illustrations (original, generated line figures) ---------- */
// Each pattern: A and B poses (point coordinates in a 100x100 box), segments and props. Animated A -> B -> A.
const LEG=[['p','k'],['k','f'],['f','t']],ARM=[['s','e'],['e','w']],BODY=[['s','p'],...LEG,...ARM];
const FRONT=[['s1','s2'],['c','q'],['p1','p2'],['s1','e1'],['e1','w1'],['s2','e2'],['e2','w2'],['p1','k1'],['k1','f1'],['p2','k2'],['k2','f2']];
const STAND={h:[50,21],s:[50,31],p:[50,58],k:[50,76],f:[50,94],t:[57,94],e:[50,45],w:[51,58]};
const FRONTB={h:[50,20],c:[50,30],q:[50,56],s1:[40,31],s2:[60,31],p1:[44,57],p2:[56,57],k1:[43,75],f1:[43,94],k2:[57,75],f2:[57,94],e1:[38,45],w1:[37,58],e2:[62,45],w2:[63,58]};
const LIE={h:[23,65],s:[31,68],p:[58,68],k:[76,69],f:[80,92],t:[86,92]};
const BENCH='M16 73H70M22 73V94M64 73V94';
const SEAT='M36 64H58M47 64V94';
const P=(base,o)=>({...base,...o});
const ART={
 bench:{A:P(LIE,{e:[32,54],w:[32,41]}),B:P(LIE,{e:[25,78],w:[31,64]}),seg:BODY,st:BENCH,prop:'bar'},
 incline:{A:{h:[28,47],s:[34,56],p:[52,76],k:[70,72],f:[74,92],t:[80,92],e:[42,42],w:[46,29]},B:{h:[28,47],s:[34,56],p:[52,76],k:[70,72],f:[74,92],t:[80,92],e:[26,64],w:[35,51]},seg:BODY,st:'M26 52L50 80H66M52 80V94',prop:'bar'},
 pushup:{A:{h:[22,60],s:[30,63],p:[58,72],k:[72,81],f:[86,90],t:[89,93],e:[30,77],w:[30,90]},B:{h:[22,77],s:[30,80],p:[58,84],k:[72,88],f:[86,91],t:[89,93],e:[41,84],w:[30,90]},seg:BODY},
 dips:{A:{h:[50,14],s:[50,24],e:[50,37],w:[50,50],p:[50,51],k:[55,68],f:[48,82],t:[50,84]},B:{h:[50,28],s:[50,38],e:[38,44],w:[50,50],p:[51,64],k:[56,80],f:[49,93],t:[51,95]},seg:BODY,st:'M34 50H66'},
 press:{A:P(STAND,{e:[51,18],w:[52,5]}),B:P(STAND,{e:[57,44],w:[56,31]}),seg:BODY,prop:'bar'},
 pressSeat:{A:{h:[46,28],s:[46,38],p:[46,62],k:[64,62],f:[66,90],t:[72,90],e:[47,24],w:[48,11]},B:{h:[46,28],s:[46,38],p:[46,62],k:[64,62],f:[66,90],t:[72,90],e:[53,50],w:[52,37]},seg:BODY,st:'M36 66H58M47 66V94M38 66V30',prop:'db'},
 lat:{A:FRONTB,B:P(FRONTB,{e1:[28,32],w1:[16,34],e2:[72,32],w2:[84,34]}),seg:FRONT,front:1,prop:'db2'},
 fly:{A:P(FRONTB,{e1:[28,36],w1:[17,40],e2:[72,36],w2:[83,40]}),B:P(FRONTB,{e1:[38,40],w1:[47,42],e2:[62,40],w2:[53,42]}),seg:FRONT,front:1},
 rear:{A:{h:[78,44],s:[69,48],p:[44,56],k:[48,75],f:[46,94],t:[52,94],e:[70,62],w:[70,75]},B:{h:[78,44],s:[69,48],p:[44,56],k:[48,75],f:[46,94],t:[52,94],e:[70,34],w:[70,21]},seg:BODY,prop:'db'},
 facepull:{A:P(STAND,{e:[63,32],w:[76,31]}),B:P(STAND,{e:[39,29],w:[56,22]}),seg:BODY,cable:[96,26]},
 pushdown:{A:P(STAND,{e:[52,45],w:[61,34]}),B:P(STAND,{e:[52,45],w:[54,58]}),seg:BODY,cable:[70,3]},
 triOH:{A:P(STAND,{e:[52,18],w:[44,28]}),B:P(STAND,{e:[52,18],w:[54,5]}),seg:BODY,prop:'db'},
 skull:{A:P(LIE,{e:[32,54],w:[32,41]}),B:P(LIE,{e:[32,54],w:[22,61]}),seg:BODY,st:BENCH,prop:'db'},
 pulldown:{A:{h:[46,28],s:[46,38],p:[46,62],k:[62,62],f:[62,88],t:[68,88],e:[48,24],w:[50,11]},B:{h:[46,28],s:[46,38],p:[46,62],k:[62,62],f:[62,88],t:[68,88],e:[42,51],w:[48,39]},seg:BODY,st:SEAT,cable:[50,0],prop:'hbar'},
 pullup:{A:{h:[53,30],s:[50,38],e:[50,25],w:[50,12],p:[50,65],k:[54,80],f:[47,93],t:[50,95]},B:{h:[53,13],s:[50,22],e:[40,21],w:[50,12],p:[50,49],k:[54,64],f:[47,78],t:[50,80]},seg:BODY,st:'M28 12H72'},
 rowBent:{A:{h:[72,34],s:[64,40],p:[42,56],k:[48,75],f:[44,94],t:[50,94],e:[65,54],w:[66,67]},B:{h:[72,34],s:[64,40],p:[42,56],k:[48,75],f:[44,94],t:[50,94],e:[53,50],w:[55,63]},seg:BODY,prop:'bar'},
 rowSeat:{A:{h:[42,35],s:[40,44],p:[36,70],k:[56,60],f:[74,72],t:[76,66],e:[53,46],w:[66,48]},B:{h:[40,35],s:[38,44],p:[36,70],k:[56,60],f:[74,72],t:[76,66],e:[26,50],w:[39,53]},seg:BODY,st:'M30 74H50M78 60V80',cable:[96,50]},
 straightPd:{A:{h:[54,22],s:[52,32],p:[48,58],k:[50,76],f:[48,94],t:[55,94],e:[60,22],w:[70,14]},B:{h:[54,22],s:[52,32],p:[48,58],k:[50,76],f:[48,94],t:[55,94],e:[54,45],w:[56,58]},seg:BODY,cable:[94,8]},
 pullover:{A:P(LIE,{e:[18,62],w:[6,58]}),B:P(LIE,{e:[32,54],w:[32,41]}),seg:BODY,st:BENCH,prop:'db'},
 shrug:{A:P(STAND,{s:[50,32],h:[50,22],e:[50,46],w:[51,59]}),B:P(STAND,{s:[50,28],h:[50,19],e:[50,42],w:[51,55]}),seg:BODY,prop:'db'},
 curl:{A:P(STAND,{e:[50,45],w:[52,58]}),B:P(STAND,{e:[50,45],w:[58,34]}),seg:BODY,prop:'db'},
 squat:{A:P(STAND,{e:[42,40],w:[47,31]}),B:{h:[55,40],s:[50,49],p:[36,72],k:[58,74],f:[50,94],t:[57,94],e:[42,56],w:[47,48]},seg:BODY,prop:'bar'},
 legpress:{A:{h:[18,36],s:[22,45],p:[34,70],k:[54,52],f:[72,38],t:[74,32],e:[30,58],w:[38,66],g1:[70,28],g2:[80,46]},B:{h:[18,36],s:[22,45],p:[34,70],k:[44,50],f:[60,40],t:[62,34],e:[30,58],w:[38,66],g1:[58,30],g2:[68,48]},seg:[...BODY,['g1','g2']],st:'M12 38L28 74H44'},
 legext:{A:{h:[44,26],s:[44,36],p:[44,62],k:[62,62],f:[63,82],t:[69,84],e:[48,50],w:[56,60]},B:{h:[44,26],s:[44,36],p:[44,62],k:[62,62],f:[81,57],t:[83,51],e:[48,50],w:[56,60]},seg:BODY,st:'M34 66H60M47 66V94M36 66V30',pad:'f'},
 legcurl:{A:{h:[44,26],s:[44,36],p:[44,62],k:[62,62],f:[81,60],t:[83,54],e:[48,50],w:[56,60]},B:{h:[44,26],s:[44,36],p:[44,62],k:[62,62],f:[53,79],t:[57,83],e:[48,50],w:[56,60]},seg:BODY,st:'M34 66H60M47 66V94M36 66V30',pad:'f'},
 split:{A:{h:[50,20],s:[50,30],p:[50,56],k:[58,74],f:[60,94],t:[66,94],k2:[43,74],f2:[35,92],e:[50,44],w:[51,57]},B:{h:[48,34],s:[48,44],p:[48,70],k:[65,72],f:[62,94],t:[68,94],k2:[40,86],f2:[27,92],e:[48,58],w:[49,71]},seg:[...BODY,['p','k2'],['k2','f2']],prop:'db'},
 hinge:{A:{h:[53,21],s:[52,31],p:[50,58],k:[50,76],f:[48,94],t:[55,94],e:[52,45],w:[52,58]},B:{h:[74,46],s:[66,50],p:[40,58],k:[46,76],f:[46,94],t:[53,94],e:[66,64],w:[66,77]},seg:BODY,prop:'bar'},
 backext:{A:{h:[79,39],s:[72,46],p:[54,64],k:[40,78],f:[26,90],t:[24,84],e:[70,52],w:[66,48]},B:{h:[70,93],s:[66,86],p:[54,64],k:[40,78],f:[26,90],t:[24,84],e:[60,84],w:[58,78]},seg:BODY,st:'M34 94L60 66'},
 thrust:{A:{h:[20,52],s:[28,58],p:[48,80],k:[66,66],f:[72,92],t:[78,92],e:[36,73],w:[46,78]},B:{h:[20,52],s:[28,58],p:[50,60],k:[68,60],f:[72,92],t:[78,92],e:[37,62],w:[48,58]},seg:BODY,st:'M8 62H30V94',prop:'bar'},
 bridge:{A:{h:[18,86],s:[26,87],p:[50,88],k:[64,72],f:[72,92],t:[78,92],e:[38,90],w:[48,91]},B:{h:[18,86],s:[26,87],p:[48,70],k:[64,64],f:[72,92],t:[78,92],e:[38,90],w:[48,91]},seg:BODY},
 kickback:{A:{h:[60,26],s:[56,35],p:[48,60],k:[50,77],f:[50,94],t:[56,94],k2:[47,77],f2:[45,94],e:[64,46],w:[70,40]},B:{h:[60,26],s:[56,35],p:[48,60],k:[50,77],f:[50,94],t:[56,94],k2:[36,72],f2:[22,68],e:[64,46],w:[70,40]},seg:[...BODY,['p','k2'],['k2','f2']],cable:[6,92],cto:'f2'},
 abduct:{A:P(FRONTB,{p1:[44,60],p2:[56,60],k1:[42,66],k2:[58,66],f1:[42,92],f2:[58,92],e1:[38,46],w1:[38,60],e2:[62,46],w2:[62,60]}),B:P(FRONTB,{p1:[44,60],p2:[56,60],k1:[30,64],k2:[70,64],f1:[33,92],f2:[67,92],e1:[38,46],w1:[38,60],e2:[62,46],w2:[62,60]}),seg:FRONT,front:1,st:'M36 62H64'},
 calf:{A:STAND,B:P(STAND,{h:[50,15],s:[50,25],p:[50,52],k:[50,70],f:[49,88],e:[50,39],w:[51,52]}),seg:BODY,st:'M50 95H70'},
 crunch:{A:{h:[54,30],s:[52,40],p:[50,66],k:[50,90],f:[30,92],t:[28,88],e:[60,40],w:[57,31]},B:{h:[80,74],s:[72,68],p:[50,66],k:[50,90],f:[30,92],t:[28,88],e:[74,78],w:[78,70]},seg:BODY,cable:[62,0]},
 hangLR:{A:{h:[53,24],s:[50,32],e:[50,20],w:[50,8],p:[50,59],k:[50,77],f:[50,94],t:[54,95]},B:{h:[53,24],s:[50,32],e:[50,20],w:[50,8],p:[50,59],k:[68,59],f:[87,59],t:[88,54]},seg:BODY,st:'M30 8H70'},
 plank:{A:{h:[22,70],s:[30,74],e:[30,90],w:[42,90],p:[58,78],k:[72,84],f:[86,90],t:[89,93]},B:{h:[22,69],s:[30,73],e:[30,90],w:[42,90],p:[58,74],k:[72,82],f:[86,90],t:[89,93]},seg:BODY},
 deadbug:{A:{h:[22,78],s:[30,80],p:[56,80],e:[31,66],w:[32,53],k:[58,62],f:[72,62],t:[74,57]},B:{h:[22,78],s:[30,80],p:[56,80],e:[18,74],w:[6,72],k:[74,74],f:[92,78],t:[94,73]},seg:BODY},
 wheel:{A:{h:[70,54],s:[62,58],p:[44,68],k:[36,90],f:[20,92],t:[18,88],e:[64,72],w:[66,86]},B:{h:[88,74],s:[80,78],p:[56,80],k:[36,90],f:[20,92],t:[18,88],e:[87,85],w:[94,88]},seg:BODY,pad:'w'}
};
const ART_MAP={bench:'bench',db_bench:'bench',smith_flat:'bench',machine_chest:'bench',cgbench:'bench',jm:'skull',incline_smith:'incline',incline_db:'incline',
 pec_deck:'fly',cable_fly_lh:'fly',db_fly:'fly',pushup:'pushup',dips:'dips',machine_sp:'pressSeat',db_sp:'pressSeat',ohp:'press',
 cable_lat:'lat',db_lat:'lat',leanaway_lat:'lat',machine_lat:'lat',face_pull:'facepull',rev_pec:'rear',db_rear:'rear',
 tri_single:'pushdown',pushdown:'pushdown',tri_oh:'triOH',db_oh_tri:'triOH',db_skull:'skull',
 lat_wide:'pulldown',lat_close:'pulldown',pullup:'pullup',tbar:'rowBent',bb_row:'rowBent',db_row:'rowBent',cs_row:'rowSeat',machine_row:'rowSeat',cable_row1:'rowSeat',seated_row:'rowSeat',
 straight_pd:'straightPd',db_pullover:'pullover',kelso:'shrug',db_shrug:'shrug',
 ez_preacher:'curl',machine_preacher:'curl',cable_hammer:'curl',db_curl:'curl',incline_curl:'curl',db_hammer:'curl',ez_curl:'curl',
 squat:'squat',hack:'squat',goblet:'squat',smith_squat:'squat',leg_press:'legpress',leg_ext:'legext',split_squat:'split',bss:'split',db_lunge:'split',
 sldl:'hinge',rdl_db:'hinge',deadlift:'hinge',seated_curl:'legcurl',lying_curl:'legcurl',back_ext:'backext',
 hip_thrust:'thrust',db_hip_thrust:'thrust',glute_bridge:'bridge',kickback:'kickback',abduction:'abduct',adductor:'abduct',
 calf_stand:'calf',calf_seated:'calf',db_calf:'calf',cable_crunch:'crunch',hanging_lr:'hangLR',ab_wheel:'wheel',plank:'plank',dead_bug:'deadbug'};
function artFor(nameOrId){const id=EX[nameOrId]?nameOrId:(Object.entries(EX).find(([k,e])=>e.n===nameOrId)||[])[0];const pat=ART[ART_MAP[id]];return pat?artSVG(pat,id==='adductor'):''}
function artSVG(a,rev){const A=rev?a.B:a.A,B=rev?a.A:a.B,dur='2.6s';
 const an=(attr,va,vb)=>va===vb?'':`<animate attributeName="${attr}" values="${va};${vb};${va}" dur="${dur}" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1"/>`;
 const ln=(p,q,cls='')=>{const a1=A[p],a2=A[q],b1=B[p],b2=B[q];if(!a1||!a2)return '';
  return `<line class="${cls}" x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}">${an('x1',a1[0],b1[0])}${an('y1',a1[1],b1[1])}${an('x2',a2[0],b2[0])}${an('y2',a2[1],b2[1])}</line>`};
 const circ=(pt,r,cls)=>{const p=A[pt],q=B[pt];if(!p)return '';return `<circle class="${cls}" r="${r}" cx="${p[0]}" cy="${p[1]}">${an('cx',p[0],q[0])}${an('cy',p[1],q[1])}</circle>`};
 let out=`<svg class="art" viewBox="0 0 100 100" aria-hidden="true"><line class="gnd" x1="4" y1="95" x2="96" y2="95"/>`;
 if(a.st)out+=`<path class="eq" d="${a.st}"/>`;
 if(a.cable){const to=a.cto||(a.front?'w1':'w');const p=A[to],q=B[to];out+=`<line class="cab" x1="${a.cable[0]}" y1="${a.cable[1]}" x2="${p[0]}" y2="${p[1]}">${an('x2',p[0],q[0])}${an('y2',p[1],q[1])}</line>`}
 a.seg.forEach(([p,q])=>out+=ln(p,q,'lb'));
 out+=circ('h',6,'hd');
 if(a.prop==='bar')out+=circ('w',7,'pl');
 if(a.prop==='db')out+=circ('w',3.6,'pl');
 if(a.prop==='db2'){out+=circ('w1',3.6,'pl')+circ('w2',3.6,'pl')}
 if(a.prop==='hbar')out+=circ('w',2.6,'pl');
 if(a.pad)out+=circ(a.pad,4,'pd');
 return out+'</svg>'}

/* ---------- avatar + journal (profile) ---------- */
function initials(){const n=(S.profile&&S.profile.name||'').trim();return n?n.split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase():''}
function avatarHTML(){const i=initials();return i?`<span>${esc(i)}</span>`:ic('user')}
let jDraft=null;
function postsSorted(){return Object.values(S.posts||{}).sort((a,b)=>b.t-a.t)}
function renderProfile(){if(!S.profile){location.hash='#today';return}
 const P=S.profile,sess=Object.values(S.sessions).filter(s=>doneSets(s)),runs=Object.values(S.runs),km=runs.reduce((a,r)=>a+num(r.km),0);
 const prs=sess.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.pr).length,0),0);
 const earned=badgeList().filter(b=>b.got);
 const ps=postsSorted();
 $('v-profile').innerHTML=`<div class="top"><div><div class="eyebrow">Profile</div><h1>${esc(P.name||'You')}</h1></div><a class="icon-btn" href="#today" aria-label="Back">${ic('x')}</a></div>
 <div class="card prof"><div class="avatar big">${avatarHTML()}</div><div class="grow"><b>${esc(({lose:'Losing fat',recomp:'Body recomposition',gain:'Building muscle',maintain:'Staying fit'})[P.goal]||'Training')}</b><div class="mute small">Since ${esc(nice(ST().start||today()))}</div></div></div>
 <div class="kpis k3"><div class="kpi"><b>${sess.length}</b><span>workouts</span></div><div class="kpi"><b>${r1(km)}</b><span>km moved</span></div><div class="kpi"><b>${prs}</b><span>records</span></div></div>
 <div class="card"><div class="hd"><h3>Badges</h3><button class="btn sm quiet" data-a="badges">See all ${earned.length}/${badgeList().length}</button></div><div class="bdrow">${earned.slice(-6).reverse().map(b=>badgeArt(b)).join('')||'<p class="mute small" style="margin:0">Finish your first workout to earn your first badge.</p>'}</div></div>
 <button class="btn pri block" data-a="newpost" style="margin:4px 0 14px">${ic('pen')} New journal post</button>
 <div class="card"><div class="hd"><h3>Journal</h3><span class="mute small">${ps.length} post${ps.length===1?'':'s'}</span></div><div id="jFeed">${ps.length?'':'<div class="empty">Your private journal. Write how training went, how you feel, add photos, and look back on how far you have come.</div>'}</div></div>`;
 renderFeed()}
async function renderFeed(){const el=$('jFeed');if(!el)return;const ps=postsSorted();if(!ps.length)return;let photos={};
 try{(await idb.all()).filter(x=>x.kind==='post').forEach(x=>photos[x.id]=x.img)}catch(e){}
 el.innerHTML=ps.map(p=>{const d=new Date(p.t);const att=(p.att||[]).map(a=>`<span class="tag">${ic(a.i)} ${esc(a.l)}</span>`).join(' ');
  const imgs=(p.ph||[]).filter(id=>photos[id]);
  return `<article class="post"><div class="row between"><b>${esc(d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:d.getFullYear()!==new Date().getFullYear()?'numeric':undefined}))}</b><span class="mute tiny">${esc(d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}))}${p.mood?' · '+esc(MOODS[p.mood]):''}</span></div>
  ${p.txt?`<p class="ptxt">${esc(p.txt).replace(/\n/g,'<br>')}</p>`:''}${imgs.length?`<div class="pgrid n${Math.min(imgs.length,4)}">${imgs.map(id=>`<img src="${photos[id]}" alt="Journal photo" data-a="viewimg" data-id="${esc(id)}">`).join('')}</div>`:''}
  ${att?`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${att}</div>`:''}
  <div class="row" style="justify-content:flex-end;gap:6px;margin-top:6px"><button class="btn sm quiet" data-a="editpost" data-id="${esc(p.id)}">Edit</button><button class="btn sm quiet" data-a="delpost" data-id="${esc(p.id)}">Delete</button></div></article>`}).join('')}
const MOODS={1:'Rough',2:'Meh',3:'Okay',4:'Good',5:'Great'};
function todayAttachments(){const t=today(),out=[];const s=Object.values(S.sessions).find(x=>x.date===t&&doneSets(x));if(s)out.push({k:'w',i:'lift',l:sessName(s)+' · '+doneSets(s)+' sets'});
 Object.values(S.runs).filter(r=>r.date===t).forEach(r=>out.push({k:'r',i:'run',l:actName(r.type)+' '+r1(num(r.km))+' km'}));
 const w=S.weighs[t];if(w&&num(w.w))out.push({k:'b',i:'scale',l:w.w+' '+U()});
 const d=dayRec(t);const k=(d.items||[]).reduce((a,x)=>a+num(x.k),0);if(k)out.push({k:'f',i:'egg',l:fmt(k)+' kcal'});return out}
function postSheet(id){const p=id?S.posts[id]:null;jDraft={id:p?p.id:uid(),t:p?p.t:Date.now(),txt:p?p.txt:'',mood:p?p.mood:0,ph:p?[...(p.ph||[])]:[],att:p?(p.att||[]):[],newPh:[]};
 const opts=p?[]:todayAttachments();
 sheet(p?'Edit post':'New post',`<textarea id="jTxt" rows="5" placeholder="How did today go? Wins, struggles, how you feel, what you ate, anything you want to remember.">${esc(jDraft.txt)}</textarea>
 <div class="mute small" style="margin:12px 0 6px">How do you feel?</div><div class="seg" id="jMood">${[1,2,3,4,5].map(m=>`<button class="${jDraft.mood===m?'on':''}" data-a="jmood" data-v="${m}">${MOODS[m]}</button>`).join('')}</div>
 ${opts.length?`<div class="mute small" style="margin:12px 0 6px">Attach from today</div><div class="row" style="gap:6px;flex-wrap:wrap">${opts.map((a,i)=>`<button class="chip on" data-a="jatt" data-i="${i}">${ic(a.i)} ${esc(a.l)}</button>`).join('')}</div>`:''}
 <div class="mute small" style="margin:12px 0 6px">Photos (up to 6)</div><div class="jph" id="jPh"></div>
 <label class="btn block" style="margin-top:8px">${ic('cam')} Add photos<input type="file" accept="image/*" multiple id="jFile" hidden></label>
 <button class="btn pri block" style="margin-top:12px" data-a="savepost">${p?'Save changes':'Post to journal'}</button>
 <p class="mute tiny" style="text-align:center;margin-top:8px">Private. Posts and photos stay on this phone and go into your backup file.</p>`,()=>{
  jDraft.attOpts=opts;jDraft.attOn=opts.map(()=>true);drawDraftPhotos();
  $('jFile').onchange=async e=>{for(const f of [...e.target.files].slice(0,6-jDraft.ph.length-jDraft.newPh.length)){try{jDraft.newPh.push({id:'j_'+uid(),img:await shrink(f)})}catch(er){toast('Could not read that photo')}}drawDraftPhotos()}})}
async function drawDraftPhotos(){const el=$('jPh');if(!el)return;let ex={};try{(await idb.all()).forEach(x=>ex[x.id]=x.img)}catch(e){}
 const all=[...jDraft.ph.map(id=>({id,img:ex[id]})).filter(x=>x.img),...jDraft.newPh];
 el.innerHTML=all.map(x=>`<figure><img src="${x.img}" alt=""><button class="icon-btn" data-a="jrmph" data-id="${esc(x.id)}" aria-label="Remove photo">${ic('x')}</button></figure>`).join('')}
async function savePost(){const txt=$('jTxt').value.trim();if(!txt&&!jDraft.ph.length&&!jDraft.newPh.length){toast('Write something or add a photo');return}
 for(const x of jDraft.newPh){try{await idb.put({id:x.id,kind:'post',date:today(),img:x.img})}catch(e){toast('Could not save a photo. Storage may be full.');return}jDraft.ph.push(x.id)}
 const att=jDraft.attOpts?jDraft.attOpts.filter((a,i)=>jDraft.attOn[i]):jDraft.att;
 S.posts[jDraft.id]={id:jDraft.id,t:jDraft.t,txt,mood:jDraft.mood||0,ph:jDraft.ph,att};save();closeSheet();toast('Saved to your journal');renderProfile();checkBadges()}

/* ---------- badges ---------- */
function badgeList(){const sess=Object.values(S.sessions).filter(s=>doneSets(s)),n=sess.length;
 const prs=sess.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.pr).length,0),0);
 const runs=Object.values(S.runs),best=Math.max(0,...runs.map(r=>num(r.km)));const km=runs.reduce((a,r)=>a+num(r.km),0);
 const st=typeof streakWeeks==='function'?streakWeeks():0;const fdays=Object.values(S.days).filter(d=>(d.items||[]).length).length;
 const T=tgt(today());const pdays=Object.values(S.days).filter(d=>(d.items||[]).reduce((a,x)=>a+num(x.p),0)>=T.p*.95).length;
 const wl=weighList();const lost=wl.length>1?(wl[0].w-wl[wl.length-1].w):0;const unit=U();
 const posts=Object.keys(S.posts||{}).length;const fasts=Object.values(S.fasts||{}).filter(f=>f.end&&(f.end-f.start)/36e5>=(f.goal||16)).length;
 const rp=(ST().runplan&&Object.keys(ST().runplan.done||{}).length)||0;
 const B=[['first','First workout','Logged your first workout.','lift',n>=1],['w10','10 workouts','Ten sessions in the book.','lift',n>=10],['w50','50 workouts','Fifty sessions. This is a habit now.','lift',n>=50],['w100','100 workouts','One hundred sessions.','lift',n>=100],
  ['pr1','First record','Beat a personal best.','cup',prs>=1],['pr10','10 records','Ten personal bests.','cup',prs>=10],['pr50','50 records','Fifty personal bests.','cup',prs>=50],
  ['str4','4-week streak','Hit your plan four weeks in a row.','bolt',st>=4],['str12','12-week streak','Twelve weeks in a row.','bolt',st>=12],
  ['run1','First activity','Recorded a walk, run or ride.','run',runs.length>=1],['k5','First 5K','Covered 5 km in one go.','route',best>=5],['k10','First 10K','Covered 10 km in one go.','route',best>=10],['km100','100 km total','A hundred kilometres moved.','route',km>=100],
  ['food7','Food week','Logged food on 7 days.','egg',fdays>=7],['food30','Food month','Logged food on 30 days.','egg',fdays>=30],['pro7','Protein pro','Hit your protein target on 7 days.','egg',pdays>=7],
  ['lose5','Down 5','Lost 5 '+unit+'.','down',lost>=5],['lose10','Down 10','Lost 10 '+unit+'.','down',lost>=10],['lose20','Down 20','Lost 20 '+unit+'.','down',lost>=20],
  ['post1','Dear diary','Wrote your first journal post.','pen',posts>=1],['post30','Storyteller','Thirty journal posts.','pen',posts>=30],
  ['fast1','First fast','Finished a fast at your goal length.','clock',fasts>=1],['plan6','Run plan started','Finished six run plan sessions.','run',rp>=6]];
 return B.map(([id,n,d,i,got])=>({id,n,d,i,got:!!got}))}
function badgeArt(b,big){return `<div class="badge ${b.got?'got':''} ${big?'big':''}" title="${esc(b.n)}"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3l17 9.5v23L24 45 7 35.5v-23z" class="bdh"/></svg><span class="bdi">${ic(b.i)}</span>${big?`<b>${esc(b.n)}</b><small>${esc(b.d)}</small>`:''}</div>`}
function badgesSheet(){const L=badgeList();sheet('Badges',`<p class="mute small">${L.filter(b=>b.got).length} of ${L.length} earned. They unlock on their own as you train, move, eat and write.</p><div class="bdgrid">${L.map(b=>badgeArt(b,1)).join('')}</div>`)}
function checkBadges(){if(!S.profile)return;const seen=ST().badgesSeen||(ST().badgesSeen=[]);const first=!ST().badgesInit;
 const fresh=badgeList().filter(b=>b.got&&!seen.includes(b.id));if(!fresh.length){if(first){ST().badgesInit=1;save()}return}
 fresh.forEach(b=>seen.push(b.id));ST().badgesInit=1;save();if(!first||fresh.length<=2)toast(`${ic('cup')} Badge earned: ${esc(fresh[fresh.length-1].n)}`,3200)}

/* ---------- colour wheel accent picker ---------- */
function hsvHex(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return '#'+[f(5),f(3),f(1)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function hexHsv(hex){const [r,g,b]=hexRgb(hex).map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,mx?d/mx:0,mx]}
let cwS=null;
function colorWheel(){const cur0=(ST().accent||'')[0]==='#'?ST().accent:(ACCENTS[ST().accent]&&ST().accent!=='mono'?ACCENTS[ST().accent][0]:'#3d8bff');const [h,s,v]=hexHsv(cur0);cwS={h,s,v:Math.max(.55,v),orig:ST().accent||'mono'};
 const pre=['#ff3b47','#ff7a1a','#ffc400','#32d74b','#14c8b4','#3d8bff','#9b6bff','#ff3d8b'];
 sheet('Pick your colour',`<div class="cw"><div class="cwrap"><canvas id="cwC" width="480" height="480"></canvas><div class="cknob" id="cwK"></div></div>
 <label class="f" style="width:100%">Brightness<input type="range" id="cwV" min="35" max="100" value="${Math.round(cwS.v*100)}"></label>
 <div class="cprev"><i id="cwP"></i><input id="cwHex" maxlength="7" aria-label="Hex colour code"></div>
 <div class="cpre">${pre.map(c=>`<button style="background:${c}" data-a="cwpre" data-c="${c}" aria-label="${c}"></button>`).join('')}</div>
 <div class="grid2" style="width:100%"><button class="btn" data-a="cwcancel">Cancel</button><button class="btn pri" data-a="cwsave">Use this colour</button></div></div>`,()=>{
  drawWheel();cwUpdate();const c=$('cwC');const pick=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;cwS.h=(Math.atan2(y,x)*180/Math.PI+360)%360;cwS.s=Math.min(1,Math.hypot(x,y));cwUpdate()};
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);pick(e);c.onpointermove=pick});c.addEventListener('pointerup',()=>c.onpointermove=null);
  $('cwV').oninput=e=>{cwS.v=e.target.value/100;drawWheel();cwUpdate()};
  $('cwHex').onchange=e=>{const v=e.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(v)){const [h,s,vv]=hexHsv(v[0]==='#'?v:'#'+v);Object.assign(cwS,{h,s,v:vv});$('cwV').value=Math.round(vv*100);drawWheel();cwUpdate()}else toast('Use a 6-digit code like #3D8BFF')}})}
function drawWheel(){const c=$('cwC');if(!c)return;const g=c.getContext('2d'),N=c.width,R=N/2,img=g.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=x-R,dy=y-R,d=Math.hypot(dx,dy)/R;const i=(y*N+x)*4;if(d>1){img.data[i+3]=0;continue}
  const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360,s=d,v=cwS.v;const k=n=>{const q=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(q,4-q,1))};
  img.data[i]=k(5)*255;img.data[i+1]=k(3)*255;img.data[i+2]=k(1)*255;img.data[i+3]=d>.985?Math.round((1-d)/.015*255):255}
 g.putImageData(img,0,0)}
function cwHexNow(){return hsvHex(cwS.h,cwS.s,cwS.v)}
function cwUpdate(){const hex=cwHexNow(),k=$('cwK');if(k){const a=cwS.h*Math.PI/180;k.style.left=(120+Math.cos(a)*cwS.s*120)+'px';k.style.top=(120+Math.sin(a)*cwS.s*120)+'px';k.style.background=hex}
 if($('cwP'))$('cwP').style.background=hex;if($('cwHex')&&document.activeElement!==$('cwHex'))$('cwHex').value=hex.toUpperCase();
 ST().accent=hex;applyTheme()}

/* ---------- actions for this file (merged into the app's click handler) ---------- */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a="done"]');if(!b||!b.closest('#v-train'))return;const i=+b.dataset.i,j=+b.dataset.j;
 setTimeout(()=>{const s=cur&&cur.ex[i]&&cur.ex[i].sets[j];if(s&&s.d)askEffort(i,j);else{const q=document.querySelector(`.ex[data-i="${i}"] .set[data-j="${j}"]+.rirq`);q&&q.remove()}},0)});
function XA(b,e){const i=+b.dataset.i;return{
 whsave:()=>wheelSave(false),whdone:()=>wheelSave(true),
 rir:()=>{const s=cur.ex[i].sets[+b.dataset.j];const v=+b.dataset.v;s.rir=s.rir===v?undefined:v;persist();b.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b&&s.rir===v));setTimeout(()=>{const q=b.closest('.rirq');if(q&&s.rir!=null)q.remove()},450)},
 colorwheel:colorWheel,cwpre:()=>{const [h,s,v]=hexHsv(b.dataset.c);Object.assign(cwS,{h,s,v});$('cwV').value=Math.round(v*100);drawWheel();cwUpdate()},
 cwsave:()=>{cwS.saved=1;save();closeSheet();cwS=null;renderMore();toast('Colour saved')},cwcancel:()=>{closeSheet()},
 newpost:()=>postSheet(),editpost:()=>postSheet(b.dataset.id),savepost:savePost,
 delpost:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.textContent='Delete'}},3000);return}
  const p=S.posts[b.dataset.id];(p&&p.ph||[]).forEach(id=>idb.del(id).catch(()=>{}));delete S.posts[b.dataset.id];save();renderProfile()},
 jmood:()=>{jDraft.mood=jDraft.mood===+b.dataset.v?0:+b.dataset.v;$('jMood').querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.v===jDraft.mood))},
 jatt:()=>{jDraft.attOn[i]=!jDraft.attOn[i];b.classList.toggle('on',jDraft.attOn[i])},
 jrmph:()=>{const id=b.dataset.id;jDraft.ph=jDraft.ph.filter(x=>x!==id);jDraft.newPh=jDraft.newPh.filter(x=>x.id!==id);if(!id.startsWith('j_')||!jDraft.newPh.length)drawDraftPhotos();else drawDraftPhotos()},
 viewimg:()=>{const src=b.getAttribute('src');sheet('Photo',`<img src="${src}" alt="" style="width:100%;border-radius:14px">`)},
 badges:badgesSheet,
 ...(window.XB?XB(b,e):{})}}
