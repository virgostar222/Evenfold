/* Evenfold share studio: an animated grainy-gradient card for workouts, runs and progress.
   The preview animates with transform only. The saved image is drawn on a canvas at full size. */
'use strict';
const SH_PAL={accent:null,dusk:['#ff5f6d','#ffb36b','#6a3093'],ocean:['#2193b0','#6dd5ed','#14213d'],violet:['#9b6bff','#3d8bff','#1b1035'],
 ember:['#ff7a1a','#ff3b47','#2a0d05'],rose:['#ff3d8b','#ffb0c8','#3a0d24'],mono:['#8e8e93','#48484a','#1c1c1e']};
const SH_NAMES={accent:'Your colour',dusk:'Dusk',ocean:'Ocean',violet:'Violet',ember:'Ember',rose:'Rose',mono:'Mono'};
let SHR=null; // {kind,id,pal,fmt,clean}
function shAcc(){return (ST().accent||'')[0]==='#'?ST().accent:(ST().accent&&ACCENTS[ST().accent]||ACCENTS.mono)[0]}
function shMix(h,t,a){const p=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)),A=p(h),B=p(t);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*a).toString(16).padStart(2,'0')).join('')}
function shColors(k){if(k==='accent'){const a=shAcc();return a.toLowerCase()==='#f5f5f7'?SH_PAL.mono:[a,shMix(a,'#ffffff',.45),shMix(a,'#000000',.7)]}return SH_PAL[k]}
function shData(kind,id){
 if(kind==='run'){const r=S.runs[id];if(!r)return null;const km=num(r.km);return{eyebrow:actName(r.type),title:r1(km)+' km',date:r.date,
  stats:[[mmss(r.sec),'Time'],[km?mmss(r.sec/km)+' /km':'–','Pace'],r.elev?[Math.round(r.elev)+' m','Elevation']:[String((r.splits||[]).length),'Splits']],rows:[],pts:r.pts&&r.pts.length>1?r.pts:null}}
 if(kind==='sess'){const s=S.sessions[id];if(!s)return null;const prs=s.ex.reduce((a,e)=>a+e.sets.filter(x=>x.pr).length,0);
  const rows=s.ex.filter(e=>e.sets.some(x=>!x.wu&&num(x.r))).slice(0,5).map(e=>{const b=e.sets.filter(x=>!x.wu&&num(x.r)).sort((a,c)=>e1rm(num(c.w),num(c.r))-e1rm(num(a.w),num(a.r)))[0];return[e.n,(num(b.w)?b.w+' × ':'')+b.r,e.sets.some(x=>x.pr)]});
  return{eyebrow:'Workout'+(prs?` · ${prs} new record${prs===1?'':'s'}`:''),title:sessName(s),date:s.date,stats:[[String(doneSets(s)),'Sets'],[fmt(volume(s)),U()+' lifted'],[(sessMin(s)||'–')+'','Minutes']],rows}}
 if(kind==='prog'){const L=weighList(),first=L[0],last=L[L.length-1],u=U(),since=addDays(today(),-30);
  const wk=Object.values(S.sessions).filter(s=>s.date>=since&&doneSets(s)).length,runs=Object.values(S.runs).filter(r=>r.date>=since).length;
  const d=first&&last&&first!==last?r1(num(last.w)-num(first.w)):null;
  return{eyebrow:'My progress',title:d==null?'Getting started':(d<=0?'−':'+')+Math.abs(d)+' '+u,date:today(),stats:[[String(wk),'Workouts, 30 days'],[String(runs),'Cardio, 30 days'],[String(streakWeeks()),'Week streak']],
   rows:first&&last?[['Started',first.w+' '+u+' · '+short(first.id)],['Now',last.w+' '+u+' · '+short(last.id)]]:[]}}
 return null}
function shRoute(pts,W,H){const la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]),k=Math.cos(la[0]*Math.PI/180),x0=Math.min(...lo)*k,x1=Math.max(...lo)*k,y0=Math.min(...la),y1=Math.max(...la);
 const sc=Math.min(W/((x1-x0)||1e-9),H/((y1-y0)||1e-9)),ox=(W-(x1-x0)*sc)/2,oy=(H-(y1-y0)*sc)/2;return pts.map(p=>[ox+(p[1]*k-x0)*sc,oy+(y1-p[0])*sc])}
const SH_MARK='<svg viewBox="0 0 114 100" class="shm"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/></svg>';
function shCardHTML(D,c){const route=D.pts?shRoute(D.pts,280,170).map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' '):'';
 return `<div class="shcard ${SHR.fmt}" style="--c1:${c[0]};--c2:${c[1]};--c3:${c[2]}">
 <div class="shbg"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div><div class="shgrain"></div><div class="shshade"></div>
 <div class="shin"><div class="shbrand">${SH_MARK}<b>Evenfold</b></div>
  <div class="shmid"><div class="sheye">${esc(D.eyebrow)}</div><div class="shtitle">${esc(D.title)}</div><div class="shdate">${esc(D.dateText||new Date(parse(D.date)).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</div>
  ${route?`<svg class="shroute" viewBox="0 0 280 170"><polyline points="${route}"/></svg>`:''}
  ${D.rows.length?`<ul class="shrows">${D.rows.map(([a,b,pr])=>`<li><span>${esc(a)}</span><b>${esc(b)}${pr?' <em>PR</em>':''}</b></li>`).join('')}</ul>`:''}</div>
  <div class="shstats">${D.stats.map(([v,l])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div></div></div>`}
function shareOpen(kind,id){const D=shData(kind,id);if(!D){toast('Nothing to share yet');return}
 SHR={kind,id,pal:SHR&&SHR.pal||(shAcc().toLowerCase()==='#f5f5f7'?'dusk':'accent'),fmt:SHR&&SHR.fmt||'story',clean:false};closeSheet();shRender(1)}
function shRender(first){const D=shData(SHR.kind,SHR.id),c=shColors(SHR.pal);let o=$('shr');
 if(!o){o=document.createElement('div');o.id='shr';o.setAttribute('role','dialog');o.setAttribute('aria-label','Share card');document.body.appendChild(o);document.body.classList.add('shron')}
 const btn=(a,icn,l)=>`<button class="shbtn" data-a="${a}"><span>${ic(icn)}</span>${l}</button>`;
 o.className=(first?'in ':'')+(SHR.clean?'clean':'');
 o.innerHTML=`<div class="shtop"><button class="icon-btn" data-a="shclose" aria-label="Close">${ic('x')}</button>
  <div class="seg mini"><button class="${SHR.fmt==='story'?'on':''}" data-a="shfmt" data-k="story">Story</button><button class="${SHR.fmt==='post'?'on':''}" data-a="shfmt" data-k="post">Post</button></div></div>
 <div class="shstage" data-a="shclean">${shCardHTML(D,c)}</div>
 <p class="shhint">${SHR.clean?'Tap the card to bring the controls back':'Tap the card to hide the controls for a clean screenshot'}</p>
 <div class="shpals">${Object.keys(SH_PAL).filter(k=>k!=='accent'||shAcc().toLowerCase()!=='#f5f5f7').map(k=>{const cc=shColors(k);return `<button class="shpal ${SHR.pal===k?'on':''}" data-a="shpal" data-k="${k}" aria-label="${SH_NAMES[k]}" style="background:radial-gradient(circle at 30% 30%,${cc[1]},${cc[0]} 55%,${cc[2]})"></button>`}).join('')}</div>
 <div class="shacts">${btn('shshare','share','Share')}${btn('shsave','save','Save image')}${btn('shcopy','copy','Copy text')}${btn('shmore','more','More apps')}</div>`}
function shClose(){const o=$('shr');document.body.classList.remove('shron');if(o){o.classList.add('out');setTimeout(()=>o.remove(),260)}SHR=null}
/* ---------- full-size image ---------- */
let shNoise=null;
function shGrain(w,h){if(shNoise&&shNoise.width===w&&shNoise.height===h)return shNoise;const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),im=g.createImageData(w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){const v=Math.random()*255;d[i]=d[i+1]=d[i+2]=v;d[i+3]=28}g.putImageData(im,0,0);return shNoise=cv}
async function shImage(){const D=shData(SHR.kind,SHR.id),c=shColors(SHR.pal),W=1080,H=SHR.fmt==='story'?1920:1350;
 try{await document.fonts.load('700 80px Outfit')}catch(e){}
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d'),t=performance.now()/1000;
 g.fillStyle=shMix(c[2],'#000000',.55);g.fillRect(0,0,W,H);g.globalCompositeOperation='screen';
 [[c[0],.25+.08*Math.sin(t*.5),.22+.06*Math.cos(t*.4),.75],[c[1],.8+.07*Math.cos(t*.45),.42+.07*Math.sin(t*.35),.6],[c[2]==='#1c1c1e'?c[1]:shMix(c[0],c[1],.5),.4+.1*Math.sin(t*.3),.85,.7]].forEach(([col,x,y,r])=>{
  const gr=g.createRadialGradient(x*W,y*H,0,x*W,y*H,r*W);gr.addColorStop(0,col+'e6');gr.addColorStop(1,col+'00');g.fillStyle=gr;g.fillRect(0,0,W,H)});
 g.globalCompositeOperation='source-over';const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(0,0,0,.15)');sh.addColorStop(.55,'rgba(0,0,0,.05)');sh.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=sh;g.fillRect(0,0,W,H);
 g.globalCompositeOperation='overlay';g.drawImage(shGrain(W,H),0,0);g.globalCompositeOperation='source-over';
 const F=(w,s,d)=>`${w} ${s}px ${d?'Outfit, ':''}-apple-system, system-ui, sans-serif`,P=90;g.fillStyle='#fff';g.textBaseline='alphabetic';
 // brand
 {const k=.68,ox=P,oy=P;g.save();g.translate(ox,oy);g.scale(k,k);g.lineWidth=14;g.lineCap='round';g.strokeStyle='#fff';g.beginPath();g.arc(50,50,43,Math.PI*1.5,Math.PI/2,true);g.stroke();g.beginPath();g.arc(64,50,50,-Math.PI/2,Math.PI/2);g.closePath();g.fill();g.restore()}
 g.font=F(700,46,1);g.fillText('Evenfold',P+86,P+50);
 let y=SHR.fmt==='story'?H*.36:H*.3;g.globalAlpha=.85;g.font=F(600,40);g.fillText(D.eyebrow.toUpperCase(),P,y);g.globalAlpha=1;
 g.font=F(700,D.title.length>14?104:136,1);const words=D.title.split(' ');let line='',lines=[];for(const w of words){const tt=line?line+' '+w:w;if(g.measureText(tt).width>W-P*2&&line){lines.push(line);line=w}else line=tt}lines.push(line);
 lines.slice(0,2).forEach((l,i)=>g.fillText(l,P,y+120+i*(D.title.length>14?110:140)));y+=120+(Math.min(lines.length,2)-1)*(D.title.length>14?110:140)+64;
 g.globalAlpha=.8;g.font=F(500,38);g.fillText(D.dateText||new Date(parse(D.date)).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}),P,y);g.globalAlpha=1;y+=60;
 if(D.pts){const R=shRoute(D.pts,W-P*2,SHR.fmt==='story'?560:380);g.strokeStyle='#fff';g.lineWidth=12;g.lineJoin=g.lineCap='round';g.beginPath();R.forEach(([x,yy],i)=>i?g.lineTo(P+x,y+yy):g.moveTo(P+x,y+yy));g.stroke()}
 else if(D.rows.length){g.font=F(500,40);D.rows.slice(0,SHR.fmt==='story'?5:4).forEach(([a,b,pr],i)=>{const yy=y+30+i*84;g.globalAlpha=.85;g.fillText(a.length>26?a.slice(0,25)+'…':a,P,yy);g.globalAlpha=1;g.textAlign='right';g.font=F(700,42,1);g.fillText(b+(pr?'  PR':''),W-P,yy);g.textAlign='left';g.font=F(500,40);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(P,yy+28,W-P*2,2);g.fillStyle='#fff'})}
 const cw=(W-P*2-40)/3,sy=H-P-190;D.stats.forEach(([v,l],i)=>{const x=P+i*(cw+20);g.fillStyle='rgba(255,255,255,.14)';roundRect(g,x,sy,cw,190,34);g.fill();g.fillStyle='#fff';g.font=F(700,v.length>6?52:64,1);g.fillText(v,x+30,sy+96);g.globalAlpha=.8;g.font=F(500,30);g.fillText(l,x+30,sy+150);g.globalAlpha=1});
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));return new File([blob],'evenfold-'+SHR.kind+'.png',{type:'image/png'})}
function shText(){const D=shData(SHR.kind,SHR.id);return `${D.eyebrow}: ${D.title}\n${D.stats.map(([v,l])=>v+' '+l.toLowerCase()).join(' · ')}${D.rows.length&&!D.pts?'\n'+D.rows.map(r=>r[0]+' '+r[1]+(r[2]?' (PR)':'')).join('\n'):''}\nLogged with Evenfold`}
async function shSave(){const f=await shImage();const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();toast('Image saved')}
async function shShare(withText){try{const f=await shImage();if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share(withText?{files:[f],text:shText()}:{files:[f]})}else if(navigator.share){await navigator.share({text:shText()})}else{await shSave()}}catch(e){}}
function XM(b){return{share:()=>shareOpen(b.dataset.k,b.dataset.id),shclose:shClose,
 shfmt:()=>{SHR.fmt=b.dataset.k;shRender()},shpal:()=>{SHR.pal=b.dataset.k;const c=shColors(SHR.pal),cd=document.querySelector('#shr .shcard');['--c1','--c2','--c3'].forEach((v,i)=>cd.style.setProperty(v,c[i]));document.querySelectorAll('.shpal').forEach(x=>x.classList.toggle('on',x===b))},
 shclean:()=>{SHR.clean=!SHR.clean;const o=$('shr');o.classList.toggle('clean',SHR.clean);o.querySelector('.shhint').textContent=SHR.clean?'Tap the card to bring the controls back':'Tap the card to hide the controls for a clean screenshot'},
 shsave:shSave,shshare:()=>shShare(false),shmore:()=>shShare(true),
 shcopy:async()=>{try{await navigator.clipboard.writeText(shText());toast('Copied')}catch(e){toast('Could not copy')}}}}
document.addEventListener('keydown',e=>{if(SHR&&e.key==='Escape')shClose()});
/* route the old share buttons to the studio, and add one to Progress */
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-a=sharesess],[data-a=sharerun]');if(!b)return;ev.stopImmediatePropagation();ev.preventDefault();shareOpen(b.dataset.a==='sharerun'?'run':'sess',b.dataset.id)},true);
function installShare(){const o=AFTER.renderProgress;AFTER.renderProgress=(...a)=>{o&&o(...a);const t=document.querySelector('#v-progress .top');
 if(t&&!t.querySelector('[data-a=share]'))t.insertAdjacentHTML('beforeend',`<button class="icon-btn" data-a="share" data-k="prog" aria-label="Share my progress" style="margin-left:6px">${ic('share')}</button>`)}}
installShare();
