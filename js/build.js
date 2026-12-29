/* Evenfold: build a workout for me, find exercises by muscle area, muscle activity, warm-up sets, effort scale (v1.33).
   Muscle art is our own: soft shapes sampled into a dot screen, drawn once to a small canvas and used as a CSS mask so it
   takes the theme colour. Never render more than a few dozen of these at once (iPhone memory). */
(function(){
/* ---------- muscle groups and areas ---------- */
const GROUPS=[['chest','Chest'],['back','Back'],['shoulders','Shoulders'],['arms','Arms'],['legs','Legs'],['core','Core']];
const AREAS={chest:[['upper','Upper'],['mid','Middle'],['lower','Lower']],back:[['lats','Lats'],['upper','Upper back'],['lower','Lower back']],
 shoulders:[['front','Front'],['side','Side'],['rear','Rear']],arms:[['biceps','Biceps'],['triceps','Triceps'],['fore','Forearms']],
 legs:[['quads','Quads'],['hams','Hamstrings'],['glutes','Glutes'],['calves','Calves'],['inner','Inner thigh']],core:[['abs','Abs']]};
const M2G={Chest:'chest',Back:'back',Shoulders:'shoulders',Biceps:'arms',Triceps:'arms',Forearms:'arms',Quads:'legs',Hamstrings:'legs',Glutes:'legs',Calves:'legs',Adductors:'legs',Abs:'core',Core:'core'};
function exList(){const L=Object.values(EX).map(x=>({id:x.id,n:x.n,m:x.m,t:x.t,eq:x.eq}));
 (ST().myEx||[]).forEach(x=>{if(!L.some(y=>y.n===x.n))L.push({id:x.id||null,n:x.n,m:x.m,t:x.t,eq:x.eq,mine:1})});return L}
function areasOf(x){const n=x.n.toLowerCase(),m=x.m,a=[];
 if(m==='Chest'){if(/incline|low-to-high/.test(n))a.push('upper');else if(/decline|dip/.test(n))a.push('lower');else a.push('mid');if(/fly|pec deck/.test(n)&&!a.includes('mid'))a.push('mid')}
 else if(m==='Back'){if(/pulldown|pull-up|pullup|chin|pullover|straight-arm|lat\b/.test(n))a.push('lats');if(/row/.test(n))a.push('lats','upper');if(/shrug|kelso|face pull|rear/.test(n))a.push('upper');if(/extension|deadlift|good morning|hyper/.test(n))a.push('lower');if(!a.length)a.push('upper')}
 else if(m==='Shoulders'){if(/lateral|upright|y-raise/.test(n))a.push('side');if(/rear|reverse|face pull/.test(n))a.push('rear');if(/press|front raise|arnold|pike/.test(n)||!a.length)a.push('front')}
 else if(m==='Biceps'){a.push('biceps');if(/hammer|reverse/.test(n))a.push('fore')}
 else if(m==='Triceps')a.push('triceps');else if(m==='Forearms')a.push('fore');
 else if(m==='Quads')a.push('quads');else if(m==='Hamstrings')a.push('hams');else if(m==='Glutes')a.push('glutes');else if(m==='Calves')a.push('calves');else if(m==='Adductors')a.push('inner');
 else a.push('abs');return [...new Set(a)]}
const groupOf=x=>M2G[x.m]||'core';
const EQ_OK={gym:['gym','db','bw'],db:['db','bw'],bw:['bw']};
const EQN={gym:'Gym',db:'Dumbbells',bw:'Bodyweight'};

/* ---------- halftone muscle art ---------- */
const P=(f)=>{const p=new Path2D();f(p);return p};
const ell=(p,x,y,rx,ry,r)=>{p.moveTo(x+rx*Math.cos(r||0),y+rx*Math.sin(r||0));p.ellipse(x,y,rx,ry,r||0,0,Math.PI*2)};
const mir=(f)=>p=>{f(p,1);f(p,-1)};
const TORSO=P(p=>{p.moveTo(6,82);p.bezierCurveTo(6,52,12,32,30,24);p.lineTo(49,17);p.lineTo(50,2);p.lineTo(70,2);p.lineTo(71,17);p.lineTo(90,24);p.bezierCurveTo(108,32,114,52,114,82);p.closePath()});
const ARM=P(p=>{ell(p,50,10,17,13);p.moveTo(36,12);p.bezierCurveTo(30,34,34,52,44,64);p.lineTo(48,82);p.lineTo(72,82);p.lineTo(70,62);p.bezierCurveTo(78,44,74,24,66,10);p.closePath()});
const THIGHS=P(mir((p,s)=>{const c=60,x=v=>c+s*v;p.moveTo(x(2),0);p.lineTo(x(46),0);p.bezierCurveTo(x(50),26,x(44),56,x(36),82);p.lineTo(x(10),82);p.bezierCurveTo(x(6),52,x(2),26,x(2),0);p.closePath()}));
const SHINS=P(mir((p,s)=>{const c=60,x=v=>c+s*v;p.moveTo(x(8),0);p.lineTo(x(34),0);p.bezierCurveTo(x(42),22,x(36),52,x(28),82);p.lineTo(x(14),82);p.bezierCurveTo(x(10),52,x(4),24,x(8),0);p.closePath()}));
const PECS=P(mir((p,s)=>ell(p,60+s*16,41,17,12,-s*0.18)));
const DELTS=P(mir((p,s)=>ell(p,60+s*37,35,11,13,s*0.3)));
const ABS=P(p=>{[0,1,2].forEach(r=>[-1,1].forEach(s=>{const x=60+s*7.4,y=48+r*11;p.roundRect?p.roundRect(x-6.2,y-4.6,12.4,9.6,3):p.rect(x-6.2,y-4.6,12.4,9.6)}))});
const OBL=P(mir((p,s)=>ell(p,60+s*20,66,6,13,s*0.2)));
const TRAPS=P(p=>{p.moveTo(50,10);p.lineTo(70,10);p.lineTo(84,25);p.lineTo(60,47);p.lineTo(36,25);p.closePath()});
const LATS=P(mir((p,s)=>{const x=v=>60+s*v;p.moveTo(x(26),34);p.lineTo(x(8),46);p.lineTo(x(7),76);p.lineTo(x(20),71);p.lineTo(x(36),52);p.closePath()}));
const LOWB=P(p=>{p.roundRect?p.roundRect(51,58,18,24,4):p.rect(51,58,18,24)});
const QUADS=P(mir((p,s)=>ell(p,60+s*24,34,12,26,s*0.06)));
const HAMS=P(mir((p,s)=>ell(p,60+s*23,40,11,26,-s*0.04)));
const GLUTES=P(mir((p,s)=>ell(p,60+s*22,6,19,14)));
const INNER=P(mir((p,s)=>ell(p,60+s*10,22,6,18,s*0.12)));
const CALF=P(mir((p,s)=>ell(p,60+s*22,26,9,18)));
const clipY=(y0,y1)=>P(p=>p.rect(0,y0,120,y1-y0));
/* view: [silhouette, highlight paths, optional clip] */
const ART={
 chest:[TORSO,[PECS]],'chest.upper':[TORSO,[PECS],clipY(0,37)],'chest.mid':[TORSO,[PECS],clipY(36,47)],'chest.lower':[TORSO,[PECS],clipY(45,90)],
 back:[TORSO,[TRAPS,LATS]],'back.lats':[TORSO,[LATS]],'back.upper':[TORSO,[TRAPS]],'back.lower':[TORSO,[LOWB]],
 shoulders:[TORSO,[DELTS]],'shoulders.front':[TORSO,[DELTS],P(p=>{p.rect(28,0,64,90)})],'shoulders.side':[TORSO,[DELTS],P(p=>{p.rect(0,0,30,90);p.rect(90,0,30,90)})],'shoulders.rear':[TORSO,[DELTS,TRAPS],clipY(20,48)],
 arms:[ARM,[P(p=>ell(p,52,34,9,19)),P(p=>ell(p,64,32,6,18))]],'arms.biceps':[ARM,[P(p=>ell(p,52,34,9,19))]],'arms.triceps':[ARM,[P(p=>ell(p,64,32,6,18))]],'arms.fore':[ARM,[P(p=>ell(p,59,72,9,10))]],
 legs:[THIGHS,[QUADS]],'legs.quads':[THIGHS,[QUADS]],'legs.hams':[THIGHS,[HAMS]],'legs.glutes':[THIGHS,[GLUTES]],'legs.calves':[SHINS,[CALF]],'legs.inner':[THIGHS,[INNER]],
 core:[TORSO,[ABS,OBL]],'core.abs':[TORSO,[ABS]]};
const MART={Chest:'chest',Back:'back',Shoulders:'shoulders',Biceps:'arms.biceps',Triceps:'arms.triceps',Forearms:'arms.fore',Quads:'legs.quads',Hamstrings:'legs.hams',Glutes:'legs.glutes',Calves:'legs.calves',Adductors:'legs.inner',Abs:'core.abs'};
const cache={};
function htURL(key){if(cache[key])return cache[key];const a=ART[key]||ART.core,W=120,H=82,K=3;
 const c=document.createElement('canvas');c.width=W*K;c.height=H*K;const x=c.getContext('2d');x.scale(K,K);
 x.fillStyle='rgb(70,70,70)';x.fill(a[0]);x.save();x.clip(a[0]);if(a[2])x.clip(a[2]);x.fillStyle='#fff';a[1].forEach(p=>x.fill(p));x.restore();
 const d=x.getImageData(0,0,W*K,H*K).data,lum=(px,py)=>{px=Math.max(0,Math.min(W*K-1,Math.round(px*K)));py=Math.max(0,Math.min(H*K-1,Math.round(py*K)));return d[(py*W*K+px)*4]/255};
 const o=document.createElement('canvas');o.width=W*K;o.height=H*K;const g=o.getContext('2d');g.scale(K,K);g.fillStyle='#fff';const S=2.6,R=2.2;
 for(let row=0,py=S/2;py<H;py+=S,row++)for(let px=(row%2?S:S/2);px<W;px+=S){let v=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)v+=lum(px+dx*R,py+dy*R);v/=9;
  if(v<0.04)continue;const r=v>0.5?0.5+v*0.82:0.42+v*0.55;g.beginPath();g.arc(px,py,Math.min(r,1.3),0,Math.PI*2);g.fill()}
 try{cache[key]=o.toDataURL('image/png')}catch(e){cache[key]=''}return cache[key]}
function ht(key,cls){return `<span class="ht ${cls||''}" aria-hidden="true" style="--ht:url(${htURL(key)})"></span>`}
window.htArt=ht;


/* ---------- full-body muscle map in the same dot style (exercise sheets, program pages) ---------- */
function shapeOf(svg){const m=svg.match(/^<(\w+)/)[1],at=k=>{const r=svg.match(new RegExp('\\s'+k+'="([^"]*)"'));return r?r[1]:null};
 if(m==='path')return new Path2D(at('d'));if(m==='ellipse'){const p=new Path2D();const cx=+at('cx'),cy=+at('cy'),rx=+at('rx'),ry=+at('ry');p.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);return p}
 if(m==='circle'){const p=new Path2D();p.arc(+at('cx'),+at('cy'),+at('r'),0,Math.PI*2);return p}
 if(m==='rect'){const p=new Path2D();p.rect(+at('x'),+at('y'),+at('width'),+at('height'));return p}return null}
let RG=null;function regs(){if(!RG&&typeof regions==='function')RG=regions().map(([m,d])=>[m,shapeOf(d)]).filter(r=>r[1]);return RG||[]}
function bodyDots(W,H,paint,rad){const K=3,c=document.createElement('canvas');c.width=W*K;c.height=H*K;const x=c.getContext('2d');x.scale(K,K);paint(x);
 const d=x.getImageData(0,0,W*K,H*K).data,lum=(px,py)=>{px=Math.max(0,Math.min(W*K-1,Math.round(px*K)));py=Math.max(0,Math.min(H*K-1,Math.round(py*K)));return d[(py*W*K+px)*4]/255};
 const o=document.createElement('canvas');o.width=W*K;o.height=H*K;const g=o.getContext('2d');g.scale(K,K);g.fillStyle='#fff';const S=2.5,R=1.1;
 for(let row=0,py=S/2;py<H;py+=S,row++)for(let px=(row%2?S:S/2);px<W;px+=S){let v=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)v+=lum(px+dx*R,py+dy*R);v/=9;
  if(v<0.05)continue;const r=rad(v);if(r<=0.12)continue;g.beginPath();g.arc(px,py,r,0,Math.PI*2);g.fill()}
 try{return o.toDataURL('image/png')}catch(e){return ''}}
const mmCache={};
function mmURLs(P,S2){const key=[...P].sort().join(',')+'|'+[...S2].sort().join(',');if(mmCache[key])return mmCache[key];const L=regs(),W=210,H=199;
 const base=bodyDots(W,H,x=>{x.fillStyle='#fff';L.forEach(([m,p])=>{if(!P.has(m)&&!S2.has(m))x.fill(p)})},v=>0.28+v*0.62);
 const hi=bodyDots(W,H,x=>{L.forEach(([m,p])=>{if(P.has(m)){x.fillStyle='#fff';x.fill(p)}else if(S2.has(m)){x.fillStyle='rgb(150,150,150)';x.fill(p)}})},v=>v>0.7?0.5+v*0.78:0.3+v*0.82);
 return mmCache[key]={base,hi}}
function muscleMapHT(primary,secondary){const P=new Set(primary||[]),S2=new Set(secondary||[]);const u=mmURLs(P,S2);
 return `<span class="mmht" role="img" aria-label="Works ${esc([...P].join(', '))}"><span class="mmb" style="--ht:url(${u.base})"></span><span class="mmh" style="--ht:url(${u.hi})"></span></span><span class="mmlab"><i>Front</i><i>Back</i></span>`}
window.muscleMapHT=muscleMapHT;

/* ---------- exercise finder ---------- */
let F={g:'',a:'',q:''};
function finderList(){const q=F.q.trim().toLowerCase();return exList().filter(x=>(!F.g||groupOf(x)===F.g)&&(!F.a||areasOf(x).includes(F.a))&&(!q||x.n.toLowerCase().includes(q)||String(x.m).toLowerCase().includes(q))).sort((a,b)=>(a.t===b.t?0:a.t==='C'?-1:1)||a.n.localeCompare(b.n))}
function finderRows(){const L=finderList();return L.length?L.map(x=>`<div class="bdrow"><button class="grow bdinfo" data-bd="finfo" data-n="${esc(x.n)}"><b>${esc(x.n)}</b><span class="sub mute">${esc(x.m)} · ${esc(EQ_LABEL[x.eq]||EQN[x.eq]||'')}${x.mine?' · yours':''}</span></button><button class="icon-btn bdadd" data-bd="fadd" data-n="${esc(x.n)}" aria-label="Add ${esc(x.n)}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></button></div>`).join(''):'<p class="mute small">Nothing here yet. Try another area or create your own exercise.</p>'}
function finderBody(){return `<input id="bdQ" type="search" placeholder="Search exercises" value="${esc(F.q)}" autocomplete="off">
 <div class="bdgroups"><button class="bdg ${F.g?'':'on'}" data-bd="fg" data-g=""><span class="bdall"><i></i><i></i><i></i><i></i></span><span>All</span></button>${GROUPS.map(([k,l])=>`<button class="bdg ${F.g===k?'on':''}" data-bd="fg" data-g="${k}">${ht(k)}<span>${l}</span></button>`).join('')}</div>
 ${F.g&&AREAS[F.g].length>1?`<div class="bdareas">${AREAS[F.g].map(([k,l])=>`<button class="bda ${F.a===k?'on':''}" data-bd="fa" data-a2="${k}">${ht(F.g+'.'+k,'sm')}<span>${l}</span></button>`).join('')}</div>`:''}
 <div class="bdlist" id="bdList">${finderRows()}</div>`}
function finderOpen(){if(!cur){toast('Open a workout first');return}F={g:'',a:'',q:''};sheet('Add exercise',finderBody());wireQ()}
function finderRender(){const y=$('sheetBody').scrollTop;sheet('Add exercise',finderBody());wireQ();$('sheetBody').scrollTop=y}
function wireQ(){const q=$('bdQ');if(!q)return;q.addEventListener('input',()=>{F.q=q.value;const l=$('bdList');if(l)l.innerHTML=finderRows()})}
function addEx(n){const x=EX_BY_NAME[n]||exList().find(y=>y.n===n)||{};const c=x.t==='C';
 cur.ex.push({n,id:x.id||null,t:c?'6–10':'10–15',c:c?1:0,custom:1,sets:[{w:'',r:'',d:0},{w:'',r:'',d:0},{w:'',r:'',d:0}]});persist();S.sessions[cur.id]=JSON.parse(JSON.stringify(cur));save()}

/* ---------- build for me ---------- */
let B={g:[],min:45,eq:'gym',out:null,seed:1};
function recentNames(days){const from=addDays(today(),-days),s=new Set();Object.values(S.sessions).forEach(x=>{if(x.date>=from&&x.date<today())x.ex.forEach(e=>{if(e.sets.some(t=>t.d))s.add(e.n)})});return s}
function rnd(){B.seed=(B.seed*9301+49297)%233280;return B.seed/233280}
function plan(){const pool=exList().filter(x=>EQ_OK[B.eq].includes(x.eq)),recent=recentNames(7),G=B.g.length?B.g:['chest','back','legs'];
 const sets=B.min>=45?3:2,cost=x=>(x.t==='C'?2.8:2.1)*sets;let budget=Math.max(10,B.min-5);
 const queues=G.map(g=>{const L=pool.filter(x=>groupOf(x)===g).map(x=>({x,s:(x.t==='C'?2:0)+(recent.has(x.n)?-1.5:0)+rnd()*1.4}));L.sort((a,b)=>b.s-a.s);return{g,L,used:new Set()}});
 const out=[];let guard=0;
 while(budget>0&&out.length<9&&guard++<60){let added=false;
  for(const q of queues){if(budget<=0||out.length>=9)break;
   const pick=q.L.find(o=>!out.some(e=>e.n===o.x.n)&&!areasOf(o.x).every(a=>q.used.has(a)))||q.L.find(o=>!out.some(e=>e.n===o.x.n));
   if(!pick)continue;if(out.length&&cost(pick.x)>budget+1)continue;areasOf(pick.x).forEach(a=>q.used.add(a));out.push(pick.x);budget-=cost(pick.x);added=true}
  if(!added)break}
 const order=x=>(x.t==='C'?0:1);out.sort((a,b)=>order(a)-order(b));
 return out.map(x=>({n:x.n,id:x.id,m:x.m,t:x.t,sets}))}
const estMin=L=>Math.round(5+L.reduce((s,x)=>s+(x.t==='C'?2.8:2.1)*x.sets,0));
function buildBody(){const L=B.out;
 if(!L)return `<p class="mute small" style="margin-top:0">Pick what you want to train, how long you have and what you can use. You get a workout you can change before you start.</p>
 <h3 class="ih">What do you want to train?</h3><div class="bdtiles">${GROUPS.map(([k,l])=>`<button class="bdt ${B.g.includes(k)?'on':''}" data-bd="bg" data-g="${k}" aria-pressed="${B.g.includes(k)}">${ht(k)}<span class="bdtl">${l}</span><span class="bdck">${ic('check',{w:2.6})}</span></button>`).join('')}</div>
 <h3 class="ih">How long?</h3><div class="sbnames">${[20,30,45,60,75].map(m=>`<button class="chip ${B.min===m?'on':''}" data-bd="bmin" data-v="${m}">${m} min</button>`).join('')}</div>
 <h3 class="ih">Equipment</h3><div class="sbnames">${Object.entries(EQN).map(([k,l])=>`<button class="chip ${B.eq===k?'on':''}" data-bd="beq" data-v="${k}">${l}</button>`).join('')}</div>
 <button class="btn pri block" data-bd="bgo" style="margin-top:16px" ${B.g.length?'':'disabled'}>Build my workout</button>`;
 const few=B.eq==='bw'&&L.length<3;
 return `<p class="mute small" style="margin-top:0">About ${estMin(L)} min · ${L.length} exercises · ${esc(EQN[B.eq])}. Tap the arrows to swap one.</p>
 ${few?'<p class="small" style="color:var(--warn)">There are only a few bodyweight moves for these muscles. Add dumbbells for more choice.</p>':''}
 <div class="bdlist">${L.map((x,k)=>`<div class="bdrow"><span class="bdn">${k+1}</span><span class="grow"><b>${esc(x.n)}</b><span class="sub mute">${esc(x.m)} · ${x.sets} × ${x.t==='C'?'6–10':'10–15'}</span></span><button class="icon-btn" data-bd="bswap" data-k="${k}" aria-label="Swap ${esc(x.n)}">${ic('copy')}</button><button class="icon-btn" data-bd="bdel" data-k="${k}" aria-label="Remove ${esc(x.n)}">${ic('x')}</button></div>`).join('')}</div>
 <div class="row" style="gap:10px;margin-top:14px"><button class="btn grow" data-bd="bback">Change</button><button class="btn pri grow" data-bd="buse" ${L.length?'':'disabled'}>${hasLogged()?'Add to workout':'Use this workout'}</button></div>`}
const hasLogged=()=>cur&&cur.ex.some(e=>e.sets.some(s=>s.d));
function buildOpen(){if(!cur){toast('Open a workout first');return}B.out=null;B.seed=(Date.now()%233280)||1;sheet('Build for me',buildBody())}
function buildRender(){sheet('Build for me',buildBody())}
function buildUse(){const L=B.out||[];if(!L.length)return;const mk=x=>({n:x.n,id:x.id||null,t:x.t==='C'?'6–10':'10–15',c:x.t==='C'?1:0,custom:1,sets:Array.from({length:x.sets},()=>({w:'',r:'',d:0}))});
 if(hasLogged())cur.ex.push(...L.map(mk));else{cur.ex=L.map(mk);cur.name=B.g.map(g=>GROUPS.find(x=>x[0]===g)[1]).join(' and ').replace(/ and (?=.* and )/g,', ');cur.built=1}
 persist();S.sessions[cur.id]=JSON.parse(JSON.stringify(cur));save();closeSheet();renderTrain(1);toast('Your workout is ready')}

/* ---------- muscle activity ---------- */
function activity(s){const m={};s.ex.forEach(e=>{const x=EX_BY_NAME[e.n]||exList().find(y=>y.n===e.n);const k=x?x.m:(typeof muscleOf==='function'?muscleOf(e.n):'');if(!k)return;
 const n=e.sets.filter(t=>!t.wu&&(t.d||num(t.r))).length;if(n)m[k]=(m[k]||0)+n});return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function activityHTML(s){const A=activity(s);if(!A.length)return '<p class="mute small">No working sets logged yet.</p>';
 return `<div class="bdtiles act">${A.map(([k,n])=>`<div class="bdt">${ht(MART[k]||'core')}<span class="bdtl">${esc(k)}</span><span class="sub mute">${n} set${n>1?'s':''}</span></div>`).join('')}</div>
 <p class="tiny mute" style="margin-top:10px">Counts working sets for the main muscle of each exercise. Most people grow well on about 10 to 20 hard sets per muscle each week.</p>`}
window._activity=activity;

/* ---------- effort scale ---------- */
const RPE_L=['RPE 10','RPE 9','RPE 8','RPE 7 or less'];
function effortLabel(v){return v==null?'':ST().effort==='rpe'?(v>=3?'RPE ≤7':'RPE '+(10-v)):(v===0?'Max effort':v>=3?'3+ left':v+' left')}
window.effortLabel=effortLabel;


/* ---------- cardio in the split: the plan's finisher at the end of a lifting day, a long walk on Sunday ---------- */
const planHasFin=()=>Object.values((ST().plan||{}).days||{}).some(d=>d&&d.fin);
function finText(f){return String(f||'').replace(/^Finisher:\s*/i,'')}
function cardioCard(){if(!cur||ST().splitCardio===false)return '';const p=planDay(wDay),fut=wDate>today();
 if(p&&p.fin){const done=!!cur.cardioDone;const t=finText(p.fin);
  return `<div class="card bdcar ${done?'done':''}"><div class="bdcarl"><span class="eyebrow">Cardio finisher</span><b>${esc(t.charAt(0).toUpperCase()+t.slice(1))}</b><span class="sub mute">After your last lift. Easy pace, you can still talk.</span></div>
  <button class="ck bdcck ${done?'on':''}" data-bd="cardone" aria-pressed="${done}" aria-label="${done?'Cardio done':'Mark cardio done'}" ${fut?'disabled':''}>${ic('check',{w:2.6})}</button></div>`}
 if(!p&&wDay==='sun'&&planHasFin()){const done=!!dayRec(wDate).walkDone;
  return `<div class="card bdcar ${done?'done':''}"><div class="bdcarl"><span class="eyebrow">Sunday cardio</span><b>Long walk</b><span class="sub mute">An easy walk outside or on a treadmill, as long as feels good. Counts toward your steps.</span></div>
  <button class="ck bdcck ${done?'on':''}" data-bd="walkdone" aria-pressed="${done}" aria-label="${done?'Walk done':'Mark walk done'}" ${fut?'disabled':''}>${ic('check',{w:2.6})}</button></div>`}
 return ''}
window._cardioCard=cardioCard;

/* ---------- install ---------- */
window.installBuild=function(){if(installBuild.done)return;installBuild.done=1;
 if(typeof regions==='function')window.muscleMap=muscleMapHT;
 const oTr=AFTER.renderTrain;AFTER.renderTrain=(...a)=>{oTr&&oTr(...a);const v=$('v-train');if(!v||!cur)return;
  const add=$('wAddName');if(add&&!v.querySelector('.bdbar')){const card=add.closest('.card');card&&card.insertAdjacentHTML('beforebegin',`<div class="grid2 bdbar" style="margin-bottom:12px"><button class="btn" data-bd="build">${ht('chest','btn')} Build for me</button><button class="btn" data-bd="find">${ht('back','btn')} Find exercise</button></div>`)}
  const cc=cardioCard();v.querySelector('.bdcar')?.remove();if(cc){const exs=v.querySelectorAll('.ex'),last=exs[exs.length-1];if(last)last.insertAdjacentHTML('afterend',cc);else{const anchor=v.querySelector('.bdbar')||(add&&add.closest('.card'));if(anchor)anchor.insertAdjacentHTML('beforebegin',cc);else v.insertAdjacentHTML('beforeend',cc)}}
  if(ST().effort==='rpe')v.querySelectorAll('.rirq .chip').forEach((c,k)=>{c.textContent=RPE_L[+c.dataset.v]||c.textContent})};
 /* effort chips are drawn after a set is ticked; relabel them when RPE is chosen */
 new MutationObserver(()=>{if(ST().effort!=='rpe')return;document.querySelectorAll('.rirq .chip:not([data-rpe])').forEach(c=>{c.dataset.rpe=1;c.textContent=RPE_L[+c.dataset.v]||c.textContent})}).observe(document.body,{childList:true,subtree:true});
 /* finished workout: Exercises | Muscle activity */
 const ss=window.sessSummary;if(ss)window.sessSummary=function(id,fresh){ss(id,fresh);try{const s=S.sessions[id],b=$('sheetBody');if(!s||!b||b.querySelector('.bdseg'))return;
  const lists=b.querySelectorAll('ul.list'),ex=lists[lists.length-1];if(!ex)return;
  s.ex.forEach(e=>{});ex.querySelectorAll('li').forEach(li=>{const n=li.querySelector('.nm')?.textContent,e=s.ex.find(x=>x.n===n);if(!e)return;const r=e.sets.filter(x=>!x.wu&&num(x.r));const sub=li.querySelector('.sub');if(sub&&r.some(x=>x.rir!=null))sub.innerHTML=r.map(x=>esc(x.w)+'×'+esc(x.r)+(x.rir!=null?` <span class="mute">(${esc(effortLabel(x.rir))})</span>`:'')).join(', ')});
  ex.insertAdjacentHTML('beforebegin',`<div class="seg bdseg" role="tablist"><button class="on" data-bd="tab" data-t="ex" role="tab">Exercises</button><button data-bd="tab" data-t="act" role="tab">Muscle activity</button></div>`);
  ex.classList.add('bdpane');ex.dataset.p='ex';ex.insertAdjacentHTML('afterend',`<div class="bdpane" data-p="act" hidden>${activityHTML(s)}</div>`)}catch(e){console.error(e)}};
 /* exercise menu: target reps */
 const em=window.exMenu;if(em)window.exMenu=function(i){em(i);const st=$('sheetBody')?.querySelector('.stack');if(st&&!st.querySelector('[data-bd=reps]'))st.insertAdjacentHTML('afterbegin',`<button class="btn block" data-bd="reps" data-i="${i}">Target reps: ${esc(cur.ex[i].t||'–')}</button>`)};
 /* + Add set asks working or warm-up */
 document.addEventListener('click',e=>{const a=e.target.closest('[data-a=addset]');if(!a||!cur)return;e.stopImmediatePropagation();e.preventDefault();
  const ex=a.closest('.ex');const old=document.querySelector('.bdpick');if(old){const same=old.previousElementSibling===a.parentElement;old.remove();if(same)return}
  a.parentElement.insertAdjacentHTML('afterend',`<div class="bdpick"><button class="btn sm" data-bd="addw" data-i="${a.dataset.i}">Working set</button><button class="btn sm quiet" data-bd="addwu" data-i="${a.dataset.i}">Warm-up set</button></div>`)},true);
 /* tap a set number to switch it between warm-up and working */
 document.addEventListener('click',e=>{const n=e.target.closest('#v-train .set .n');if(!n||!cur)return;const exEl=n.closest('.ex'),row=n.closest('.set');if(!exEl||!row)return;
  const ex=cur.ex[+exEl.dataset.i],s=ex&&ex.sets[+row.dataset.j];if(!s)return;if(!s.wu&&ex.sets.filter(x=>!x.wu).length<2){toast('Keep at least one working set');return}
  s.wu=s.wu?0:1;if(s.wu){s.pr=0}persist();const y=scrollY;renderTrain(1);scrollTo(0,y);toast(s.wu?'Marked as a warm-up set':'Marked as a working set')});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-bd]');if(!b)return;const k=b.dataset.bd;
  const keepY=()=>{const y=scrollY;renderTrain(1);scrollTo(0,y)};
  switch(k){
   case 'build':buildOpen();break;case 'find':finderOpen();break;
   case 'fg':F.g=b.dataset.g;F.a='';finderRender();break;
   case 'fa':F.a=F.a===b.dataset.a2?'':b.dataset.a2;finderRender();break;
   case 'fadd':addEx(b.dataset.n);b.classList.add('done');b.innerHTML=ic('check',{w:2.6});toast('Added '+esc(b.dataset.n));renderTrain(1);break;
   case 'finfo':exInfoSheet(b.dataset.n);break;
   case 'bg':{const g=b.dataset.g;B.g=B.g.includes(g)?B.g.filter(x=>x!==g):[...B.g,g];buildRender();break}
   case 'bmin':B.min=+b.dataset.v;buildRender();break;case 'beq':B.eq=b.dataset.v;buildRender();break;
   case 'bgo':B.out=plan();buildRender();break;case 'bback':B.out=null;buildRender();break;
   case 'bdel':B.out.splice(+b.dataset.k,1);buildRender();break;
   case 'bswap':{const i=+b.dataset.k,x=B.out[i],pool=exList().filter(y=>EQ_OK[B.eq].includes(y.eq)&&y.m===x.m&&!B.out.some(z=>z.n===y.n));
    if(!pool.length){toast('No other '+esc(String(x.m).toLowerCase())+' exercise for this equipment');break}const y=pool[Math.floor(rnd()*pool.length)];B.out[i]={n:y.n,id:y.id,m:y.m,t:y.t,sets:x.sets};buildRender();break}
   case 'buse':buildUse();break;
   case 'tab':{const t=b.dataset.t,box=b.closest('#sheetBody');box.querySelectorAll('.bdseg button').forEach(x=>x.classList.toggle('on',x===b));box.querySelectorAll('.bdpane').forEach(p=>p.hidden=p.dataset.p!==t);break}
   case 'reps':{const i=+b.dataset.i,R=['3–5','5–8','6–10','8–12','10–15','12–20','15–25'];sheet('Target reps',`<p class="mute small" style="margin-top:0">Pick the rep range for ${esc(cur.ex[i].n)}. Next targets aim inside it.</p><div class="sbnames">${R.map(r=>`<button class="chip ${cur.ex[i].t===r?'on':''}" data-bd="repset" data-i="${i}" data-v="${r}">${r}</button>`).join('')}</div>`);break}
   case 'repset':{cur.ex[+b.dataset.i].t=b.dataset.v;persist();closeSheet();keepY();toast('Target set to '+b.dataset.v+' reps');break}
   case 'addw':{const ss=cur.ex[+b.dataset.i].sets,l=[...ss].reverse().find(x=>!x.wu);ss.push({w:l?l.w:'',r:'',d:0});persist();keepY();break}
   case 'addwu':{const ss=cur.ex[+b.dataset.i].sets,at=ss.filter(x=>x.wu).length;ss.splice(at,0,{w:'',r:'',d:0,wu:1});persist();keepY();toast('Warm-up set added');break}
   case 'cardone':{cur.cardioDone=cur.cardioDone?0:1;cur.u=Date.now();S.sessions[cur.id]=JSON.parse(JSON.stringify(cur));save();renderTrain(1);if(cur.cardioDone){toast('Cardio done. Nice work.');window.iosHaptic&&iosHaptic()}break}
   case 'walkdone':{setDay(wDate,r=>{r.walkDone=r.walkDone?0:1});renderTrain(1);if(dayRec(wDate).walkDone){toast('Long walk done');window.iosHaptic&&iosHaptic()}break}
   case 'eff':{ST().effort=b.dataset.v;save();b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));break}
  }});
 /* Settings: effort scale beside "Ask how hard each set was" */
 const oM=AFTER.renderMore;AFTER.renderMore=(...a)=>{oM&&oM(...a);addEffortSetting()};
 new MutationObserver(addEffortSetting).observe($('sheet')||document.body,{childList:true,subtree:true});
 function addEffortSetting(){const t=document.querySelector('[data-pref=askRir]');if(!t)return;const row=t.closest('.prow');if(!row||row.parentNode.querySelector('.bdeff'))return;
  row.insertAdjacentHTML('afterend',`<div class="bdeff"><span class="small mute">Effort scale</span><div class="seg"><button class="${ST().effort==='rpe'?'':'on'}" data-bd="eff" data-v="rir">Reps left (RIR)</button><button class="${ST().effort==='rpe'?'on':''}" data-bd="eff" data-v="rpe">RPE</button></div></div>`)}
};
window._bd={plan,areasOf,groupOf,activity,htURL,B,F,finderOpen,buildOpen};
})();
