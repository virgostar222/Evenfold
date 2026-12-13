/* Evenfold motion demos: original side-view mannequin animations, one per movement pattern.
   Solid rounded limbs (no stick figures). Joint angles: 0 = up, 90 = forward, 180 = down. */
'use strict';
const DM_W={torso:23,neck:0,thigh:17,shin:13,ua:12,fa:10.5,foot:8};
// each pattern: root [x,y], floor y, segments [name,from,len,type,angleTop,angleBottom], props, tempo [down s, up s], label
const DM={
 squat:{root:[70,150],seg:[['knee','root',24,'shin',0,28],['hip','knee',25,'thigh',0,-82],['sh','hip',33,'torso',0,38],['head','sh',11,'neck',0,38],['el','sh',16,'ua',205,215],['hand','el',15,'fa',25,40],['toe','root',12,'foot',100,100]],bar:'hand',tempo:[2,1],label:'Squat'},
 hinge:{root:[70,150],seg:[['knee','root',24,'shin',0,10],['hip','knee',25,'thigh',0,-18],['sh','hip',33,'torso',0,80],['head','sh',11,'neck',0,72],['el','sh',16,'ua',180,180],['hand','el',15,'fa',180,180],['toe','root',12,'foot',100,100]],bar:'hand',tempo:[2,1],label:'Hip hinge'},
 lunge:{root:[86,150],seg:[['knee','root',24,'shin',0,12],['hip','knee',25,'thigh',-12,-88],['sh','hip',33,'torso',0,4],['head','sh',11,'neck',0,4],['kneeB','hip',25,'thigh',200,178],['ankB','kneeB',24,'shin',205,262],['el','sh',16,'ua',180,182],['hand','el',15,'fa',180,182],['toe','root',12,'foot',100,100]],db:'hand',tempo:[2,1],label:'Lunge'},
 pushup:{root:[40,150],seg:[['el','root',15,'fa',0,50],['sh','el',16,'ua',0,-90],['hip','sh',33,'torso',113,97],['knee','hip',25,'thigh',113,97],['ank','knee',24,'shin',113,97],['head','sh',11,'neck',-75,-82]],tempo:[2,1],label:'Push-up'},
 bench:{root:[48,112],seg:[['hip','root',33,'torso',90,90],['knee','hip',25,'thigh',62,62],['ank','knee',24,'shin',178,178],['head','root',11,'neck',-90,-90],['el','root',16,'ua',0,150],['hand','el',15,'fa',0,0]],bar:'hand',bench:1,tempo:[2,1],label:'Press'},
 ohp:{root:[70,150],seg:[['knee','root',24,'shin',0,0],['hip','knee',25,'thigh',0,0],['sh','hip',33,'torso',0,-4],['head','sh',11,'neck',0,0],['el','sh',16,'ua',160,6],['hand','el',15,'fa',10,4],['toe','root',12,'foot',100,100]],bar:'hand',tempo:[2,1],label:'Overhead press',rev:1},
 pull:{root:[66,22],seg:[['el','root',16,'fa',180,168],['sh','el',16,'ua',180,-18],['hip','sh',33,'torso',180,186],['knee','hip',25,'thigh',182,192],['ank','knee',24,'shin',196,200],['head','sh',11,'neck',0,-6]],pullbar:1,tempo:[2,1],label:'Pull-up',rev:1},
 row:{root:[70,150],seg:[['knee','root',24,'shin',12,12],['hip','knee',25,'thigh',-18,-18],['sh','hip',33,'torso',76,76],['head','sh',11,'neck',70,70],['el','sh',16,'ua',180,-100],['hand','el',15,'fa',180,182],['toe','root',12,'foot',100,100]],bar:'hand',tempo:[2,1],label:'Row',rev:1},
 curl:{root:[70,150],seg:[['knee','root',24,'shin',0,0],['hip','knee',25,'thigh',0,0],['sh','hip',33,'torso',0,0],['head','sh',11,'neck',0,0],['el','sh',16,'ua',178,172],['hand','el',15,'fa',178,22],['toe','root',12,'foot',100,100]],db:'hand',tempo:[2,1],label:'Curl',rev:1},
 pushdown:{root:[70,150],seg:[['knee','root',24,'shin',4,4],['hip','knee',25,'thigh',-4,-4],['sh','hip',33,'torso',10,10],['head','sh',11,'neck',8,8],['el','sh',16,'ua',178,178],['hand','el',15,'fa',95,178]],cable:'hand',tempo:[1,2],label:'Pushdown'},
 ohext:{root:[70,150],seg:[['knee','root',24,'shin',0,0],['hip','knee',25,'thigh',0,0],['sh','hip',33,'torso',0,0],['head','sh',11,'neck',0,0],['el','sh',16,'ua',4,4],['hand','el',15,'fa',4,175],['toe','root',12,'foot',100,100]],db:'hand',tempo:[2,1],label:'Overhead extension'},
 raise:{root:[70,150],seg:[['knee','root',24,'shin',0,0],['hip','knee',25,'thigh',0,0],['sh','hip',33,'torso',0,0],['head','sh',11,'neck',0,0],['el','sh',16,'ua',176,92],['hand','el',15,'fa',176,92],['toe','root',12,'foot',100,100]],db:'hand',tempo:[2,1],label:'Raise',rev:1},
 legext:{root:[60,112],seg:[['sh','root',33,'torso',-6,-6],['head','sh',11,'neck',-4,-4],['knee','root',25,'thigh',90,90],['ank','knee',24,'shin',178,92],['el','sh',16,'ua',170,170],['hand','el',15,'fa',120,120]],seat:1,tempo:[2,1],label:'Knee extension',rev:1},
 legcurl:{root:[60,112],seg:[['sh','root',33,'torso',-6,-6],['head','sh',11,'neck',-4,-4],['knee','root',25,'thigh',90,90],['ank','knee',24,'shin',92,205],['el','sh',16,'ua',170,170],['hand','el',15,'fa',120,120]],seat:1,tempo:[2,1],label:'Knee curl',rev:1},
 calf:{root:[70,150],seg:[['knee','root',24,'shin',0,0],['hip','knee',25,'thigh',0,0],['sh','hip',33,'torso',0,0],['head','sh',11,'neck',0,0],['el','sh',16,'ua',180,180],['hand','el',15,'fa',180,180],['toe','root',12,'foot',100,130]],lift:[0,-7],tempo:[1,1],label:'Calf raise',rev:1},
 bridge:{root:[34,128],seg:[['hip','root',33,'torso',112,90],['knee','hip',25,'thigh',62,80],['ank','knee',24,'shin',168,180],['head','root',11,'neck',-90,-90],['el','root',16,'ua',150,150],['hand','el',15,'fa',100,100]],tempo:[1,2],label:'Hip extension',rev:1},
 crunch:{root:[78,146],seg:[['sh','root',33,'torso',-90,-62],['head','sh',11,'neck',-90,-55],['knee','root',25,'thigh',42,42],['ank','knee',24,'shin',150,150],['el','sh',16,'ua',100,140],['hand','el',15,'fa',40,40]],tempo:[1,2],label:'Crunch',rev:1},
 hold:{root:[30,150],seg:[['el','root',15,'fa',90,90],['sh','el',16,'ua',0,0],['hip','sh',33,'torso',97,98.5],['knee','hip',25,'thigh',97,98.5],['ank','knee',24,'shin',97,98.5],['head','sh',11,'neck',-82,-82]],tempo:[2.5,2.5],label:'Hold and breathe',hold:1},
 swing:{root:[70,150],seg:[['knee','root',24,'shin',0,14],['hip','knee',25,'thigh',0,-30],['sh','hip',33,'torso',0,70],['head','sh',11,'neck',0,66],['el','sh',16,'ua',92,200],['hand','el',15,'fa',92,205],['toe','root',12,'foot',100,100]],kb:'hand',tempo:[.8,.8],label:'Swing'}};
function dmPattern(e){const id=e.id||'',n=(e.n||'').toLowerCase(),m=e.m;
 const T=[[/swing/,'swing'],[/calf/,'calf'],[/hip_thrust|bridge|kickback|glute/,'bridge'],[/leg_ext|extension\b.*leg|knee extension/,'legext'],[/lying_curl|seated_curl|leg_curl|nordic|leg curl|hamstring curl/,'legcurl'],
  [/plank|hollow|dead_bug|bird|l_sit|hang\b|wall_sit|side_plank|wall_hs/,'hold'],[/crunch|leg_raise|hanging|sit-up|ab_wheel/,'crunch'],[/lunge|split|bss|step_up|pistol/,'lunge'],
  [/deadlift|rdl|good|back_ext|clean|hinge/,'hinge'],[/squat|leg_press|hack|goblet/,'squat'],[/pushup|push-up|push_up|dip/,'pushup'],
  [/curl|preacher|hammer/,'curl'],[/bench|chest|fly|incline|decline|press_m|machine_chest|pec|flat|jm\b/,'bench'],[/pullup|pull-up|chinup|chin-up|pulldown|lat_|neg_pull|scap|band_pulldown/,'pull'],
  [/row|face_pull|rear|pullapart/,'row'],[/skull|tri_oh|overhead.*ext|ohext/,'ohext'],[/pushdown|tricep|kickback_t/,'pushdown'],[/curl|preacher|hammer/,'curl'],
  [/lateral|_lat\b|raise|machine_lat|db_lat|cable_lat/,'raise'],[/ohp|shoulder|_sp\b|press|pike|tgu/,'ohp']];
 if(/adductor|abduction|mtn_climber|burpee|tgu|box_jump/.test(id))return null;
 for(const [re,p] of T)if(re.test(id+' '+n))return p;
 return{Quads:'squat',Hamstrings:'hinge',Glutes:'bridge',Chest:'bench',Back:'row',Shoulders:'ohp',Biceps:'curl',Triceps:'pushdown',Abs:'crunch',Calves:'calf'}[m]||'hold'}
const dmLerp=(a,b,t)=>a+(b-a)*t,dmEase=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function dmPose(P,t){const pts={root:P.root.slice()};if(P.lift){pts.root[0]+=P.lift[0]*t;pts.root[1]+=P.lift[1]*t}
 for(const [nm,fr,len,,a0,a1] of P.seg){const a=dmLerp(a0,a1,t)*Math.PI/180,o=pts[fr];pts[nm]=[o[0]+Math.sin(a)*len,o[1]-Math.cos(a)*len]}return pts}
function dmSVG(P){return `<svg class="dmo" viewBox="0 0 160 160" role="img" aria-label="${esc(P.label)} motion demo"><line class="dmfloor" x1="6" x2="154" y1="${(P.root[1]>140?P.root[1]:150)+5}" y2="${(P.root[1]>140?P.root[1]:150)+5}"/>
 ${P.bench?'<rect class="dmeq" x="30" y="117" width="74" height="7" rx="3"/><rect class="dmeq" x="40" y="124" width="5" height="30"/><rect class="dmeq" x="88" y="124" width="5" height="30"/>':''}
 ${P.seat?'<rect class="dmeq" x="44" y="117" width="44" height="7" rx="3"/><rect class="dmeq" x="40" y="70" width="7" height="50" rx="3"/><rect class="dmeq" x="62" y="124" width="5" height="30"/>':''}
 ${P.pullbar?'<rect class="dmeq" x="20" y="18" width="120" height="6" rx="3"/>':''}
 <g class="dmbody">${P.seg.map(s=>s[3]==='neck'?`<circle class="dmhead" data-s="${s[0]}" r="10"/>`:`<line class="dmlimb ${s[3]}" data-s="${s[0]}" stroke-width="${DM_W[s[3]]}"/>`).join('')}</g>
 ${P.bar?'<rect class="dmprop" data-p="bar" width="6" height="22" rx="3"/>':''}${P.db?'<rect class="dmprop" data-p="db" width="14" height="7" rx="3"/>':''}${P.kb?'<circle class="dmprop" data-p="kb" r="7"/>':''}${P.cable?'<line class="dmcable" data-p="cable"/>':''}
 </svg>`}
function dmDraw(svg,P,t){const pts=dmPose(P,t),segs=Object.fromEntries(P.seg.map(s=>[s[0],s]));
 svg.querySelectorAll('[data-s]').forEach(el=>{const s=segs[el.dataset.s],a=pts[s[1]],b=pts[s[0]];
  if(el.tagName==='circle'){const ang=dmLerp(s[4],s[5],t)*Math.PI/180;el.setAttribute('cx',(a[0]+Math.sin(ang)*(s[2]+2)).toFixed(1));el.setAttribute('cy',(a[1]-Math.cos(ang)*(s[2]+2)).toFixed(1))}
  else{el.setAttribute('x1',a[0].toFixed(1));el.setAttribute('y1',a[1].toFixed(1));el.setAttribute('x2',b[0].toFixed(1));el.setAttribute('y2',b[1].toFixed(1))}});
 const h=pts.hand;svg.querySelectorAll('[data-p]').forEach(el=>{if(!h)return;const k=el.dataset.p;
  if(k==='bar'){el.setAttribute('x',(h[0]-3).toFixed(1));el.setAttribute('y',(h[1]-11).toFixed(1))}
  else if(k==='db'){el.setAttribute('x',(h[0]-7).toFixed(1));el.setAttribute('y',(h[1]-3.5).toFixed(1))}
  else if(k==='kb'){el.setAttribute('cx',h[0].toFixed(1));el.setAttribute('cy',(h[1]+5).toFixed(1))}
  else if(k==='cable'){el.setAttribute('x1',h[0].toFixed(1));el.setAttribute('y1',h[1].toFixed(1));el.setAttribute('x2','128');el.setAttribute('y2','10')}})}
function dmStart(box,P){const svg=box.querySelector('svg.dmo'),ph=box.querySelector('.dmphase'),[dn,up]=P.tempo,hold=.35,cyc=dn+up+hold*2;let t0=performance.now();
 const reduce=ST().reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;if(reduce){dmDraw(svg,P,.5);return}
 const tick=now=>{if(!svg.isConnected)return;let s=((now-t0)/1000)%cyc,t,label;
  if(P.hold){t=.5+.5*Math.sin(s/cyc*2*Math.PI);label=t>.5?'Breathe in':'Breathe out'}
  else if(s<dn){t=dmEase(s/dn);label=P.rev?'Lift':'Lower'}else if(s<dn+hold){t=1;label='Pause'}else if(s<dn+hold+up){t=1-dmEase((s-dn-hold)/up);label=P.rev?'Lower':'Lift'}else{t=0;label='Reset'}
  dmDraw(svg,P,t);if(ph&&ph.textContent!==label)ph.textContent=label;requestAnimationFrame(tick)};requestAnimationFrame(tick)}
const dmSec=v=>v===1?'about 1 second':v+' seconds';
function demoHTML(e){const k=dmPattern(e);if(!k)return '';const P=DM[k];const [dn,up]=P.tempo;
 return `<div class="dmbox" data-dm="${k}">${dmSVG(P)}<div class="dmcap"><b>${esc(P.label)}</b><span class="dmphase">${P.hold?'Breathe':'Lower'}</span><span class="tiny mute">${P.hold?'Hold steady and keep breathing':P.rev?`Lift in ${dmSec(dn)}, lower in ${dmSec(up)}`:`Lower in ${dmSec(dn)}, lift in ${dmSec(up)}`}</span></div></div>`}
function installDemos(){const xs=window.exInfoSheet;if(!xs||xs.__dm)return;window.exInfoSheet=function(name){xs(name);const e=exInfo(name);if(!e||!dmPattern(e))return;const art=document.querySelector('#sheetBody .artbox');
  const html=`<div class="dmwrap">${demoHTML(e)}</div>`;if(art)art.insertAdjacentHTML('beforebegin',html);else document.querySelector('#sheetBody .sh')?.insertAdjacentHTML('afterend',html);
  const box=document.querySelector('#sheetBody .dmbox');box&&dmStart(box,DM[box.dataset.dm])};window.exInfoSheet.__dm=1}
