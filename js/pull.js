/* Evenfold: pull to refresh (v1.28). Pull down at the top of a screen: the Two halves mark fills as you pull,
   a soft light sweeps along the outline while it loads, checks for an app update and redraws the screen. */
window.installPull=function(){if(installPull.done)return;installPull.done=1;
 const main=$('main');if(!main)return;
 document.body.insertAdjacentHTML('beforeend',`<div id="ptr" aria-hidden="true"><svg viewBox="0 0 114 100"><path class="pa" d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" pathLength="1"/><path class="pc" d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" pathLength="1"/><path class="pb" d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/></svg></div>`);
 const ind=$('ptr'),TH=72,MAX=120;let y0=null,x0=0,d=0,on=false,busy=false;
 const blocked=e=>busy||$('sheet')&&$('sheet').classList.contains('on')||document.querySelector('#rcp,#splash,.fx.on,#lockScr')||(typeof gps!=='undefined'&&gps)||e.target.closest('.tabbar,input,textarea,select,[data-noptr]')||!S.profile;
 const set=px=>{const p=Math.min(1,px/TH);main.style.transform=px?`translateY(${px}px)`:'';ind.style.transform=`translate(-50%,${Math.min(px,MAX)*.62-34}px) scale(${(.7+p*.3).toFixed(3)})`;ind.style.opacity=Math.min(1,px/30);ind.style.setProperty('--p',p.toFixed(3));ind.classList.toggle('ready',p>=1)};
 addEventListener('touchstart',e=>{if(e.touches.length!==1||scrollY>0||blocked(e)){y0=null;return}y0=e.touches[0].clientY;x0=e.touches[0].clientX;d=0;on=false},{passive:true});
 addEventListener('touchmove',e=>{if(y0==null)return;const t=e.touches[0],dy=t.clientY-y0,dx=Math.abs(t.clientX-x0);
  if(!on){if(dy<6||dx>dy||scrollY>0){if(dy<0||dx>dy)y0=null;return}on=true;main.style.transition='none';ind.style.transition='none';ind.classList.add('on')}
  d=Math.max(0,dy);const px=MAX*(1-Math.exp(-d/(MAX*1.4)));set(px);if(px>=TH&&!set.hit){set.hit=1;window.iosHaptic&&iosHaptic();window.buzz&&buzz(8)}if(px<TH)set.hit=0;e.cancelable&&e.preventDefault()},{passive:false});
 const release=async()=>{if(y0==null)return;y0=null;if(!on)return;on=false;const px=MAX*(1-Math.exp(-d/(MAX*1.4)));
  main.style.transition='transform .45s cubic-bezier(.32,.72,0,1)';ind.style.transition='transform .45s cubic-bezier(.32,.72,0,1),opacity .3s';
  if(px<TH){set(0);setTimeout(()=>ind.classList.remove('on'),400);return}
  busy=true;main.style.transform='translateY(56px)';ind.style.transform='translate(-50%,10px)';ind.classList.add('spin');
  const t0=Date.now();let upd=false;
  try{const reg=await navigator.serviceWorker?.getRegistration();if(reg){await reg.update();upd=!!(reg.installing||reg.waiting)}}catch(e){}
  await new Promise(r=>setTimeout(r,Math.max(0,650-(Date.now()-t0))));
  if(upd){toast('Updating to the newest version...');return} // the service worker reloads the page when it takes over
  try{if(typeof render==='function')render()}catch(e){}
  ind.classList.remove('spin');ind.classList.add('done');await new Promise(r=>setTimeout(r,420));ind.classList.remove('done');set(0);setTimeout(()=>{ind.classList.remove('on','ready');busy=false},450);toast('Up to date')};
 addEventListener('touchend',release);addEventListener('touchcancel',release)};
