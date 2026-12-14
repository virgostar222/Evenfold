/* Evenfold: drag the glass pill across the tab bar (v1.25). The pill follows the finger, then springs to the tab under it. */
window.installTabSlide=function(){if(installTabSlide.done)return;installTabSlide.done=1;
 const bar=$('tabbar');if(!bar)return;const inn=bar.querySelector('.in');if(!inn)return;
 let st=null,suppress=false;
 const tabs=()=>[...inn.querySelectorAll('a')];
 const posAt=x=>{const r=inn.getBoundingClientRect(),n=tabs().length,w=r.width/n;return Math.max(0,Math.min(n-1,(x-r.left)/w-.5))};
 inn.addEventListener('pointerdown',e=>{if(e.button>0)return;if(!inn.querySelector('.tglass')&&window.tabGlass)tabGlass();
  st={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false,last:-1}});
 inn.addEventListener('pointermove',e=>{if(!st||e.pointerId!==st.id)return;const dx=e.clientX-st.x;
  if(!st.drag){if(Math.abs(dx)<8)return;st.drag=true;try{inn.setPointerCapture(e.pointerId)}catch(_){}bar.classList.add('drag');bar.classList.remove('noind')}
  const p=posAt(e.clientX);bar.style.setProperty('--ti',p.toFixed(3));const k=Math.round(p);
  if(k!==st.last){st.last=k;tabs().forEach((a,i)=>a.classList.toggle('hov',i===k));window.buzz&&buzz(5)}});
 const end=e=>{if(!st||e.pointerId!==st.id)return;const s=st;st=null;if(!s.drag)return;
  const k=Math.round(posAt(e.clientX));bar.classList.remove('drag');tabs().forEach(a=>a.classList.remove('hov'));
  bar.style.setProperty('--ti',k);suppress=true;setTimeout(()=>suppress=false,350);
  const a=tabs()[k];if(!a)return;const h=a.getAttribute('href');if(location.hash!==h)location.hash=h;else window.tabGlass&&tabGlass()};
 inn.addEventListener('pointerup',end);
 inn.addEventListener('pointercancel',e=>{if(!st)return;st=null;bar.classList.remove('drag');tabs().forEach(a=>a.classList.remove('hov'));window.tabGlass&&tabGlass()});
 inn.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();suppress=false}},true)};
