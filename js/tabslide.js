/* Evenfold: liquid glass tab pill (v1.28).
   Spring physics drive the pill: it stretches with speed, squashes as it lands, and follows your finger when dragged.
   Haptics: Android uses navigator.vibrate (buzz on hashchange). iPhone (iOS 18+) gets a light tick by toggling a hidden
   switch control, the only way a web page can reach the Taptic Engine. Both respect the haptics setting. */
(function(){
function haptic(){try{if(S.settings&&S.settings.haptics===false)return;if(navigator.vibrate)return;
 let l=haptic.l;if(!l){l=document.createElement('label');l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;overflow:hidden';
  const i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.appendChild(i);document.body.appendChild(l);haptic.l=l}
 l.click()}catch(e){}}
window.iosHaptic=haptic;
window.installTabSlide=function(){if(installTabSlide.done)return;installTabSlide.done=1;
 const bar=$('tabbar');if(!bar)return;const inn=bar.querySelector('.in');if(!inn)return;
 const rm=()=>ST().reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tg0=window.tabGlass;
 const glass=()=>{let g=inn.querySelector('.tglass');if(!g&&tg0){tg0();g=inn.querySelector('.tglass')}return g};
 let x=null,v=0,target=0,k=230,raf=0,last=0,dragging=false,lens=0;
 function paint(){const g=glass();if(!g)return;const sp=Math.min(1,Math.abs(v)/12);
  const L=1+lens*.3;g.style.transform=`translateX(${(x*100).toFixed(2)}%) scale(${((1+sp*.32)*L).toFixed(3)},${((1-sp*.12)*(1+lens*.42)).toFixed(3)})`;g.style.setProperty('--lens',lens.toFixed(3))}
 function step(t){const dt=Math.min(.032,last?(t-last)/1000:.016);last=t;const c=2*Math.sqrt(k)*(dragging?.95:.72);
  v+=(k*(target-x)-c*v)*dt;x+=v*dt;lens+=((dragging?1:0)-lens)*Math.min(1,dt*12);
  if(!dragging&&lens<.005&&Math.abs(target-x)<.0015&&Math.abs(v)<.01){lens=0;x=target;v=0;paint();raf=0;last=0;bar.classList.remove('moving');return}
  paint();raf=requestAnimationFrame(step)}
 function moveTo(tg,stiff){target=tg;k=stiff||230;if(x===null||rm()){x=tg;v=0;paint();return}bar.classList.add('moving');if(!raf){last=0;raf=requestAnimationFrame(step)}}
 const tabs=()=>[...inn.querySelectorAll('a')];
 const idx=()=>tabs().findIndex(a=>a.classList.contains('on'));
 window.tabGlass=function(){tg0&&tg0();const g=inn.querySelector('.tglass');if(!g)return;g.classList.add('js');if(dragging)return;const i=idx();if(i>=0)moveTo(i)};
 window.tabGlass();
 let st=null,suppress=false;
 const posAt=cx=>{const r=inn.getBoundingClientRect(),n=tabs().length,w=r.width/n;return Math.max(-.15,Math.min(n-1+.15,(cx-r.left)/w-.5))};
 const clampI=p=>Math.max(0,Math.min(tabs().length-1,Math.round(p)));
 inn.addEventListener('pointerdown',e=>{if(e.button>0)return;glass();st={x:e.clientX,id:e.pointerId,drag:false,last:idx()}});
 inn.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;
  if(!st.drag){if(Math.abs(e.clientX-st.x)<8)return;st.drag=true;dragging=true;try{inn.setPointerCapture(e.pointerId)}catch(_){}bar.classList.add('drag');bar.classList.remove('noind')}
  const p=posAt(e.clientX);moveTo(p,520);const kk=clampI(p);
  if(kk!==st.last){st.last=kk;tabs().forEach((a,i)=>a.classList.toggle('hov',i===kk));haptic()}});
 const end=e=>{if(!st||e.pointerId!==st.id)return;const s=st;st=null;if(!s.drag)return;dragging=false;
  const kk=clampI(posAt(e.clientX));bar.classList.remove('drag');tabs().forEach(a=>a.classList.remove('hov'));
  moveTo(kk,230);suppress=true;setTimeout(()=>suppress=false,350);
  const a=tabs()[kk];if(!a)return;const h=a.getAttribute('href');if(location.hash!==h)location.hash=h;else window.tabGlass()};
 inn.addEventListener('pointerup',end);
 inn.addEventListener('pointercancel',()=>{if(!st)return;st=null;dragging=false;bar.classList.remove('drag');tabs().forEach(a=>a.classList.remove('hov'));window.tabGlass()});
 inn.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false;return}
  const a=e.target.closest('a');if(!a)return;if(a.getAttribute('href')!==location.hash)haptic();
  const i=tabs().indexOf(a);if(i>=0)moveTo(i)},true)};
})();
