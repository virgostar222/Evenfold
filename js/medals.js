/* Evenfold: medals (v1.31). Our own medal art for every badge, and a full screen viewer where you can
   spin the medal in 3D. The back is engraved with your name and the day you earned it. */
(function(){
const PAL={lift:['#9a5a52','#7a4038','#3a1f1c'],cup:['#a8895a','#86683e','#3e301c'],bolt:['#8a5f88','#6c456b','#33213a'],run:['#a87a52','#86583a','#3e2a1a'],
 route:['#5f7896','#465d7a','#1f2a3a'],egg:['#9c6878','#7c4d5d','#3a2229'],down:['#6e6894','#544e78','#262338'],pen:['#857a98','#665c7a','#2e2938'],clock:['#5e8592','#456773','#1e2f35']};
const TIER={w10:2,w50:3,w100:4,pr10:2,pr50:3,str12:2,k10:2,km100:3,food30:2,lose10:2,lose20:3,post30:2};
const MARK='<path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/>';
const GUI=Array.from({length:9},(_,i)=>`<circle cx="${100+Math.cos(i)*3}" cy="${100+Math.sin(i)*3}" r="${28+i*6}"/>`).join(''),RAYS=Array.from({length:72},(_,i)=>{const a=i*5*Math.PI/180;return `<line x1="${(100+Math.cos(a)*74).toFixed(1)}" y1="${(100+Math.sin(a)*74).toFixed(1)}" x2="${(100+Math.cos(a)*83).toFixed(1)}" y2="${(100+Math.sin(a)*83).toFixed(1)}"/>`}).join('');
const iconIn=(n,x,y,s,w)=>ic(n,w?{w}:{}).replace('<svg class="ic',`<svg x="${x}" y="${y}" width="${s}" height="${s}" class="ic`);
/* shared metal rim. Light comes from the top left. */
function rimDefs(id){return `<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9dce2"/><stop offset=".18" stop-color="#8e929a"/><stop offset=".42" stop-color="#3c3f45"/><stop offset=".6" stop-color="#b9bdc4"/><stop offset=".78" stop-color="#55585f"/><stop offset="1" stop-color="#2a2c30"/></linearGradient>
 <linearGradient id="${id}m2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c4c7cd"/><stop offset=".35" stop-color="#4a4d54"/><stop offset=".65" stop-color="#9a9ea6"/><stop offset="1" stop-color="#3a3c42"/></linearGradient>
 <linearGradient id="${id}sp" x1="0" y1="0" x2="1" y2="1"><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".26"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset=".62" stop-color="#fff" stop-opacity=".14"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/></linearGradient>`}
const LATHE=Array.from({length:40},(_,i)=>`<circle cx="100" cy="100" r="${4+i*2.05}" stroke="${i%2?'#fff':'#000'}"/>`).join('');
/* engraving: a dark cut with a soft light lip on its lower edge */
const engr=(inner,dk,lt)=>`<g opacity="${lt}" style="color:#fff" transform="translate(0 1.1)">${inner}</g><g opacity="${dk}" style="color:#000">${inner}</g>`;
const LOGO=`<g transform="translate(26 35) scale(1.3)">${MARK}</g>`;
function front(b,id){const c=PAL[b.i]||PAL.lift,t=TIER[b.id]||1;
 const pips=Array.from({length:t},(_,k)=>{const a=(90+(k-(t-1)/2)*12)*Math.PI/180;return `<circle cx="${100+Math.cos(a)*75}" cy="${100+Math.sin(a)*75}" r="3.6" fill="currentColor"/>`}).join('');
 return `<svg viewBox="0 0 200 200" class="mdsvg" aria-hidden="true"><defs>${rimDefs(id)}
 <radialGradient id="${id}f" cx=".38" cy=".3" r=".9"><stop offset="0" stop-color="${c[0]}"/><stop offset=".7" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>
 <clipPath id="${id}c"><circle cx="100" cy="100" r="84"/></clipPath></defs>
 <circle cx="100" cy="100" r="98" fill="url(#${id}m)"/><circle cx="100" cy="100" r="89" fill="url(#${id}m2)"/>
 <circle cx="100" cy="100" r="84" fill="url(#${id}f)"/>
 <g fill="none" stroke-width=".9" stroke-opacity=".035">${LATHE}</g><g clip-path="url(#${id}c)">${engr(LOGO,.32,.14)}</g><circle cx="100" cy="100" r="84" fill="url(#${id}sp)"/>
 ${engr(iconIn(b.i,51,74,52,2.6),.58,.26)}
 ${engr(pips,.5,.22)}
 <circle cx="100" cy="100" r="84" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.5"/><circle cx="100" cy="100" r="85.2" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".8"/></svg>`}
function back(b,id,when){const c=PAL[b.i]||PAL.lift,nm=((S.profile&&S.profile.name)||'you').toUpperCase(),d=when?parse(when).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}).toUpperCase():'';
 const eng=(x,y,sz,t,w)=>`<text x="${x}" y="${y+.8}" font-size="${sz}" fill="#fff" fill-opacity=".14" font-weight="${w}">${t}</text><text x="${x}" y="${y}" font-size="${sz}" fill="#000" fill-opacity=".45" font-weight="${w}">${t}</text>`;
 return `<svg viewBox="0 0 200 200" class="mdsvg" aria-hidden="true"><defs>${rimDefs(id)}
 <radialGradient id="${id}k" cx=".35" cy=".25" r=".95"><stop offset="0" stop-color="#6c6f76"/><stop offset=".6" stop-color="#4a4d53"/><stop offset="1" stop-color="#2e3034"/></radialGradient></defs>
 <circle cx="100" cy="100" r="98" fill="url(#${id}m)"/><circle cx="100" cy="100" r="88" fill="url(#${id}m2)"/><circle cx="100" cy="100" r="84" fill="url(#${id}k)"/>
 <g fill="none" stroke="#fff" stroke-opacity=".04" stroke-width=".5">${Array.from({length:26},(_,i)=>`<circle cx="100" cy="100" r="${6+i*3}"/>`).join('')}</g>
 <circle cx="100" cy="100" r="84" fill="${c[1]}" opacity=".08"/><circle cx="100" cy="100" r="84" fill="url(#${id}sp)"/>
 <g font-family="Outfit,system-ui,sans-serif" text-anchor="middle" letter-spacing="1.4">${eng(100,60,10.5,'EARNED BY '+esc(nm.slice(0,16)),700)}${d?eng(100,75,10.5,'ON '+esc(d),700):''}${eng(100,150,11.5,esc(b.n.toUpperCase()),800)}</g>
 <g transform="translate(79.5 89.5) scale(.38)" style="color:#fff" opacity=".14"><g transform="translate(0 3)">${MARK}</g></g>
 <g transform="translate(79.5 89) scale(.38)" style="color:#000" opacity=".45">${MARK}</g>
 <circle cx="100" cy="100" r="72" fill="none" stroke="#24262b" stroke-opacity=".25" stroke-width="1"/><circle cx="100" cy="100" r="72.8" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".6"/></svg>`}
function locked(b){return `<svg viewBox="0 0 200 200" class="mdsvg" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="var(--card2)" stroke="var(--line,#333)" stroke-width="2"/><circle cx="100" cy="100" r="80" fill="none" stroke="var(--mute)" stroke-opacity=".25" stroke-width="2" stroke-dasharray="3 6"/>
 <g style="color:var(--mute)" opacity=".32">${iconIn(b.i,58,58,84,2.5)}</g></svg>`}
/* when each badge was earned. New ones are stamped as they unlock; older ones are worked out from your history. */
function nth(dates,n){const d=dates.filter(Boolean).sort();return d[n-1]||null}
function guessDate(id){const sess=Object.values(S.sessions).filter(s=>doneSets(s)).map(s=>s.date),runs=Object.values(S.runs),food=Object.entries(S.days).filter(([,d])=>(d.items||[]).length).map(([k])=>k),posts=Object.values(S.posts||{}).map(p=>p.date||String(p.id||'').slice(0,10));
 const m={first:nth(sess,1),w10:nth(sess,10),w50:nth(sess,50),w100:nth(sess,100),run1:nth(runs.map(r=>r.date),1),k5:nth(runs.filter(r=>num(r.km)>=5).map(r=>r.date),1),k10:nth(runs.filter(r=>num(r.km)>=10).map(r=>r.date),1),food7:nth(food,7),food30:nth(food,30),post1:nth(posts,1),post30:nth(posts,30)};
 return m[id]||null}
function earnedOn(b){const D=ST().badgeDates||(ST().badgeDates={});if(!D[b.id]&&b.got){D[b.id]=guessDate(b.id)||today();save()}return D[b.id]}
window._medal={front,back,locked,earnedOn};
/* ---------- grid art ---------- */
function art(b,big){let inner;if(b.got){const id='md'+b.id+(big?'b':'s');inner=_medal.front(b,id)}else inner=_medal.locked(b);
 return `<div class="badge md ${b.got?'got':''} ${big?'big':''}" title="${esc(b.n)}" ${b.got?`role="button" tabindex="0" data-medal="${b.id}" aria-label="${esc(b.n)}, earned. Tap to view"`:''}>${inner}${big?`<b>${esc(b.n)}</b><small>${esc(b.got?'Earned '+short(earnedOn(b)):b.d)}</small>`:''}</div>`}
/* ---------- 3D viewer ---------- */
let V=null;
function open(id){const b=badgeList().find(x=>x.id===id&&x.got);if(!b)return;const when=earnedOn(b);close(true);
 const slices=Array.from({length:22},(_,i)=>`<i style="transform:translateZ(${(i-10.5)*0.9}px)"></i>`).join('');
 const el=document.createElement('div');el.id='medalv';el.setAttribute('role','dialog');el.setAttribute('aria-label',b.n);
 el.innerHTML=`<div class="mvtop"><button class="icon-btn" data-mv="close" aria-label="Back">${ic('chevl')}</button><button class="icon-btn" data-mv="share" aria-label="Share">${ic('share')}</button></div>
 <div class="mvstage"><div class="mvcoin"><div class="mvedge">${slices}</div><div class="mvf front">${_medal.front(b,'mvF')}<span class="mvsheen"></span></div><div class="mvf back">${back(b,'mvB',when)}<span class="mvsheen"></span></div></div><div class="mvshadow"></div></div>
 <div class="mvtxt"><h2>${esc(b.n)}</h2><p>${esc(b.d)} Earned ${esc(parse(when).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}))}.</p><p class="mvhint">Drag to spin it around</p></div>`;
 document.body.appendChild(el);document.body.style.overflow='hidden';
 const coin=el.querySelector('.mvcoin'),stage=el.querySelector('.mvstage');
 V={el,coin,id,ry:-200,rx:8,v:0,vx:0,drag:false,raf:0,last:0,target:0,lastFace:0};
 requestAnimationFrame(()=>el.classList.add('on'));
 // entrance: the medal swings in and settles on its face
 V.v=0;V.target=0;tick();
 let x0=0,y0=0,t0=0,px=0,py=0,id0=null;
 stage.addEventListener('pointerdown',e=>{id0=e.pointerId;stage.setPointerCapture(id0);V.drag=true;x0=px=e.clientX;y0=py=e.clientY;t0=performance.now();V.v=0;V.vx=0;el.querySelector('.mvhint').classList.add('gone')});
 stage.addEventListener('pointermove',e=>{if(!V||!V.drag||e.pointerId!==id0)return;const now=performance.now(),dt=Math.max(1,now-t0),dx=e.clientX-px,dy=e.clientY-py;
  V.ry+=dx*.55;V.rx=Math.max(-28,Math.min(28,V.rx-dy*.35));V.v=V.v*.5+(dx*.55/dt*1000)*.5;px=e.clientX;py=e.clientY;t0=now;paint()});
 const up=e=>{if(!V||!V.drag)return;V.drag=false;
  // carry the flick, then settle on whichever face is closest
  const proj=V.ry+V.v*.28;V.target=Math.round(proj/180)*180;tick()};
 stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 el.addEventListener('click',e=>{const a=e.target.closest('[data-mv]');if(!a)return;if(a.dataset.mv==='close')close();else if(a.dataset.mv==='share'){close();typeof shareOpen==='function'&&shareOpen('badge',id)}})}
function paint(){if(!V)return;const ry=V.ry,rx=V.rx;V.coin.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
 const a=((ry%360)+360)%360,face=a>90&&a<270?1:0;if(face!==V.lastFace){V.lastFace=face;window.iosHaptic&&iosHaptic()}
 V.el.style.setProperty('--sh',String(((ry%360)+360)%360/360));V.el.style.setProperty('--tilt',String(rx/28))}
function tick(){if(!V)return;cancelAnimationFrame(V.raf);V.last=performance.now();
 const k=110,c=2*Math.sqrt(k)*.72;
 const step=now=>{if(!V||V.drag)return;const dt=Math.min(.032,(now-V.last)/1000);V.last=now;
  V.rx+=(4-V.rx)*Math.min(1,dt*5);
  const acc=-k*(V.ry-V.target)-c*V.v;V.v+=acc*dt;V.ry+=V.v*dt;paint();
  if(Math.abs(V.ry-V.target)<.05&&Math.abs(V.v)<.5){V.ry=V.target;paint();return}V.raf=requestAnimationFrame(step)};
 V.raf=requestAnimationFrame(step)}
function close(now){if(!V)return;const el=V.el;cancelAnimationFrame(V.raf);V=null;document.body.style.overflow='';if(now){el.remove();return}el.classList.remove('on');setTimeout(()=>el.remove(),320)}
window.installMedals=function(){if(installMedals.done)return;installMedals.done=1;
 window.badgeArt=art;
 // stamp the day a badge unlocks
 const cb=window.checkBadges;if(cb)window.checkBadges=function(...a){const r=cb.apply(this,a);try{badgeList().filter(b=>b.got).forEach(earnedOn)}catch(e){}return r};
 document.addEventListener('click',e=>{const m=e.target.closest('[data-medal]');if(!m)return;e.preventDefault();e.stopPropagation();window.medalOpen(m.dataset.medal)},true);
 document.addEventListener('keydown',e=>{if(V&&e.key==='Escape')close();const m=e.target.closest&&e.target.closest('[data-medal]');if(m&&(e.key==='Enter'||e.key===' ')){e.preventDefault();window.medalOpen(m.dataset.medal)}});
 addEventListener('hashchange',()=>close(true))};
window.medalOpen=open;
})();
