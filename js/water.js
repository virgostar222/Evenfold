/* Evenfold: animated water glasses (v1.24). Pure CSS motion (transform/opacity + small height change). */
(function(){
const WAVE="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 8' preserveAspectRatio='none'%3E%3Cpath d='M0 4 Q10 0 20 4 T40 4 T60 4 T80 4 V8 H0Z' fill='white'/%3E%3C/svg%3E\")";
let lastFood=null,lastToday=null;
function decorateFood(){const box=document.querySelector('#v-food .water');if(!box||box.dataset.w)return;box.dataset.w=1;box.classList.add('glasses');
 const gl=[...box.children];const n=gl.filter(i=>i.classList.contains('f')).length;
 gl.forEach((i,k)=>{i.innerHTML='<s class="wv"></s><s class="wv b"></s>';i.style.setProperty('--d',(k%4)*-.6+'s')});
 if(lastFood!==null&&n>lastFood&&gl[n-1])gl[n-1].classList.add('pour');
 if(lastFood!==null&&n<lastFood&&gl[n])gl[n].classList.add('drain');
 lastFood=n}
function decorateToday(){const b=document.querySelector('#v-today [data-a=water][data-d="1"]');if(!b)return;const card=b.closest('.card');if(!card||card.querySelector('.bigglass'))return;
 const w=dayRec(today()).water||0,g=ST().water||8,lv=Math.min(1,w/g);card.classList.add('wcard');
 card.insertAdjacentHTML('afterbegin',`<div class="bigglass${w?"":" empty"}${lastToday!==null&&w!==lastToday?' moved':''}" style="--lv:${lv};--from:${lastToday===null?lv:Math.min(1,lastToday/g)}" aria-hidden="true"><div class="wb"><s class="wv"></s><s class="wv b"></s></div></div>`);
 lastToday=w}
window.installWater=function(){if(installWater.done)return;installWater.done=1;
 document.documentElement.style.setProperty('--wave',WAVE);
 const w=(n,f)=>{const o=AFTER[n];AFTER[n]=(...a)=>{o&&o(...a);try{f()}catch(e){console.error(e)}}};
 w('renderFood',decorateFood);w('renderToday',decorateToday)};
})();
