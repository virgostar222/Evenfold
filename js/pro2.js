/* Evenfold pro pack 2: voice logging, recipes, eating out, meal prep, supersets in focus mode, heart rate zones */

/* ---------- icons ---------- */

/* ---------- voice ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let VREC=null;
function listen(onText,btn){if(!SR){toast('Voice input is not available in this browser');return}
 try{if(VREC){VREC.abort();VREC=null}}catch(e){}
 const r=new SR();VREC=r;r.lang=navigator.language||'en-US';r.interimResults=false;r.maxAlternatives=1;
 btn&&btn.classList.add('listening');
 r.onresult=e=>{const t=e.results[0][0].transcript;onText(t)};
 r.onerror=e=>{if(e.error==='not-allowed')toast('Allow the microphone to use voice');else if(e.error!=='aborted'&&e.error!=='no-speech')toast('Could not hear that. Try again.')};
 r.onend=()=>{btn&&btn.classList.remove('listening');VREC=null};
 try{r.start()}catch(e){btn&&btn.classList.remove('listening')}}
const WORDNUM={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,half:.5,quarter:.25,couple:2};
function wnum(w){if(w==null)return null;w=String(w).toLowerCase();if(/^\d+(\.\d+)?$/.test(w))return +w;if(/^\d+\/\d+$/.test(w)){const[a,b]=w.split('/');return a/b}return WORDNUM[w]??null}
const STOP=new Set(['of','a','an','the','with','some','and','cup','cups','slice','slices','piece','pieces','grams','gram','g','large','medium','small','bowl','plate','glass']);
function matchFood(phrase){const words=phrase.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)&&wnum(w)==null);if(!words.length)return null;
 let best=null,bs=0;for(const f of allFoods()){const n=f.n.toLowerCase();let s=0;for(const w of words){const st=w.replace(/(es|s)$/,'');if(new RegExp('\\b'+st).test(n))s+=w.length*(new RegExp('\\b'+st+'(es|s)?\\b').test(n)?1.5:1)}
  if(!s)continue;s=s/Math.sqrt(n.length);if(n.split(/[ ,]/)[0].startsWith(words[0].replace(/(es|s)$/,'')))s*=1.3;if(f.src==='usda')s*=.7;else if(f.src==='est')s*=.85;if(s>bs){bs=s;best=f}}return best}
function parseMeal(text){const parts=text.toLowerCase().replace(/\bplus\b|\bwith\b|&/g,',').split(/,|\band\b|\bthen\b/).map(s=>s.trim()).filter(Boolean);
 return parts.map(p=>{const toks=p.split(/\s+/);let q=1;
  const g=p.match(/(\d+(?:\.\d+)?)\s*(g|grams?)\b/);const lead=wnum(toks[0]);if(lead!=null){q=lead;if(toks[1]==='and'&&toks[2]==='a'&&toks[3]==='half')q+=.5}
  const f=matchFood(p);if(!f)return{p,f:null};
  let amt;if(g&&/^(g|ml)$/.test(f.u))amt=+g[1];else if(/^(g|ml)$/.test(f.u)&&!g)amt=f.a*q;else amt=f.a*q;
  return{p,f,amt}})}
function voiceFoodSheet(text){const rows=parseMeal(text),ok=rows.filter(r=>r.f);voiceFoodSheet.rows=ok;
 sheet('You said',`<p class="art" style="margin-top:0">"${esc(text)}"</p>
 ${ok.length?`<ul class="list">${ok.map((r,i)=>{const m=r.amt/r.f.a;return `<li><div class="nm"><b>${esc(r.f.n)}</b><div class="sub">${r1(r.amt)} ${esc(r.f.u)} · ${fmt(r.f.k*m)} kcal · P ${r1(r.f.p*m)}</div></div><button class="btn sm quiet" data-a="vfdrop" data-i="${i}" aria-label="Remove">${ic('x')}</button></li>`}).join('')}</ul>
 <button class="btn pri block" style="margin-top:10px" data-a="vfadd">Add ${ok.length} to ${esc(fMeal||nowMeal())}</button>`:`<div class="empty">No foods matched. Try naming them one by one, like "two eggs and a banana".</div>`}
 ${rows.some(r=>!r.f)?`<p class="mute small">Not matched: ${rows.filter(r=>!r.f).map(r=>esc(r.p)).join(', ')}. Search for these or use Quick add.</p>`:''}
 ${ST().aiKey?`<button class="btn block" style="margin-top:8px" data-a="vfai">${ic('spark')} Estimate with AI instead</button>`:''}
 <p class="mute tiny">Amounts are a best guess from what you said. Tap an item in your log later to adjust.</p>`);voiceFoodSheet.text=text}
function parseSet(text){const t=text.toLowerCase().replace(/pounds?|lbs?|kilos?|kg|kilograms?/g,' ');
 let m=t.match(/(\d+(?:\.\d+)?)\s*(?:for|x|times|by)\s*(\d+)/);if(m)return{w:m[1],r:m[2]};
 m=t.match(/(\d+)\s*reps?\s*(?:at|with|of)?\s*(\d+(?:\.\d+)?)/);if(m)return{w:m[2],r:m[1]};
 const ns=(t.match(/\d+(?:\.\d+)?/g)||[]).map(Number);const wd=t.split(/\s+/).map(wnum).filter(x=>x!=null&&x>=1);
 if(ns.length===1&&/reps?/.test(t))return{r:ns[0]};if(ns.length===1&&wd.length)return{w:ns[0],r:wd.find(x=>x!==ns[0])};return null}

/* ---------- recipe builder ---------- */
let RCP=null;
function recipeSheet(){RCP=RCP||{n:'',serv:4,items:[]};const tot=RCP.items.reduce((a,x)=>{const m=x.amt/x.f.a;return{k:a.k+x.f.k*m,p:a.p+x.f.p*m,c:a.c+x.f.c*m,f:a.f+x.f.f*m}},{k:0,p:0,c:0,f:0}),s=Math.max(1,num(RCP.serv)||1);
 sheet('Build a recipe',`<div class="grid2"><label class="f" style="grid-column:1/-1">Recipe name<input id="rcN" value="${esc(RCP.n)}" placeholder="e.g. Turkey chili"></label><label class="f">Servings it makes<input id="rcS" type="number" inputmode="numeric" min="1" value="${esc(RCP.serv)}"></label></div>
 <h3 style="margin:14px 0 6px">Ingredients</h3>
 ${RCP.items.length?`<ul class="list">${RCP.items.map((x,i)=>`<li><div class="nm"><b>${esc(x.f.n)}</b><div class="sub">${r1(x.amt)} ${esc(x.f.u)} · ${fmt(x.f.k*x.amt/x.f.a)} kcal</div></div><button class="btn sm quiet" data-a="rcdel" data-i="${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>`:'<p class="mute small" style="margin:0">Add everything that goes in the pot, with raw or cooked amounts as listed.</p>'}
 <input id="rcQ" placeholder="Search to add an ingredient" autocomplete="off" style="margin-top:10px"><div id="rcR" class="sres"></div>
 ${RCP.items.length?`<div class="card flat" style="margin-top:12px"><b>Per serving</b><div class="mute small">${fmt(tot.k/s)} kcal · Protein ${r1(tot.p/s)} g · Carbs ${r1(tot.c/s)} g · Fat ${r1(tot.f/s)} g</div></div>
 <button class="btn pri block" style="margin-top:10px" data-a="rcsave">Save recipe</button>`:''}`,()=>{
  const keep=()=>{RCP.n=$('rcN').value;RCP.serv=$('rcS').value};$('rcN').oninput=keep;$('rcS').oninput=()=>{keep();};$('rcS').onchange=()=>{keep();recipeSheet()};
  const draw=()=>{const q=$('rcQ').value.trim().toLowerCase();if(!q){$('rcR').innerHTML='';return}const all=allFoods();
   $('rcR').innerHTML=all.filter(f=>f.n.toLowerCase().includes(q)).slice(0,20).map(f=>`<button class="fr" data-a="rcpick" data-i="${all.indexOf(f)}"><span><b>${esc(f.n)}</b><div class="sub">${esc(f.a)} ${esc(f.u)} · ${fmt(f.k)} kcal</div></span>${ic('chev')}</button>`).join('')||'<div class="empty">No match.</div>'};$('rcQ').oninput=draw})}
function recipePick(f){const o=$('rcR');o.innerHTML=`<div class="card flat"><b>${esc(f.n)}</b><label class="f" style="margin-top:6px">Amount (${esc(f.u)})<input id="rcA" type="number" inputmode="decimal" value="${f.a}"></label><button class="btn pri block" style="margin-top:8px" data-a="rcadd">Add to recipe</button></div>`;recipePick.f=f;$('rcA').focus()}

/* ---------- eating out ---------- */
const OUT=[
 ['Burrito bowl, chicken, rice, beans',650,45,70,20],['Chicken burrito, large tortilla',950,50,100,35],['Burger with cheese, single patty',650,35,40,38],['Fries, medium',380,4,48,18],
 ['Pizza, 2 slices, cheese',570,24,70,21],['Sushi, 2 rolls (12 pieces)',510,16,76,14],['Pad thai with chicken',900,40,110,32],['Grilled chicken salad, dressing on the side',450,40,20,22],
 ['Sub sandwich, turkey, footlong',580,36,92,8],['Chicken stir-fry with rice',750,40,95,22],['Steak dinner, potato and vegetables',900,62,55,45],['Pasta with meat sauce',850,35,110,28],
 ['Fried chicken, 2 pieces',600,45,20,38],['Shawarma plate with rice',850,50,80,35],['Pho with beef, large bowl',550,35,70,12],['Breakfast plate: eggs, toast, potatoes, bacon',850,35,65,50],
 ['Poke bowl with salmon',700,35,85,22],['Wrap, grilled chicken',550,38,50,20],['Curry with rice, chicken',850,40,95,32],['Tacos, 3 (meat)',600,33,48,30]];
const OUTSZ=[['Small',.75],['Regular',1],['Big',1.35]];
function outSheet(){const sz=outSheet.sz??1;
 sheet('Eating out',`<p class="mute small" style="margin-top:0">Rough numbers for typical restaurant portions. Real dishes vary a lot, often by a third or more, so treat these as a starting point. If a menu lists calories, use those instead.</p>
 <div class="seg" style="margin-bottom:10px">${OUTSZ.map(([l],i)=>`<button class="${i===sz?'on':''}" data-a="outsz" data-i="${i}">${l}</button>`).join('')}</div>
 <input id="outQ" placeholder="Search dishes" autocomplete="off"><div class="sres" id="outR" style="margin-top:8px"></div>
 <details style="margin-top:12px"><summary>Tips for ordering</summary><ul class="cues"><li>Pick the protein first: grilled chicken, steak, fish, tofu or eggs.</li><li>Ask for sauces and dressings on the side. They are often 100 to 300 kcal.</li><li>Swap one side for vegetables or a salad if you are hungry for more food.</li><li>Not sure? Log the big portion. Restaurant meals usually have more than they look.</li></ul></details>`,()=>{const draw=()=>{const q=$('outQ').value.trim().toLowerCase(),m=OUTSZ[outSheet.sz??1][1];
  $('outR').innerHTML=OUT.map((d,i)=>[d,i]).filter(([d])=>!q||d[0].toLowerCase().includes(q)).map(([d,i])=>`<button class="fr" data-a="outadd" data-i="${i}"><span><b>${esc(d[0])}</b><div class="sub">about ${fmt(Math.round(d[1]*m/10)*10)} kcal · P ${Math.round(d[2]*m)} · C ${Math.round(d[3]*m)} · F ${Math.round(d[4]*m)}</div></span><span class="red">+</span></button>`).join('')||'<div class="empty">Not listed. Use Quick add with your best guess.</div>'};$('outQ').oninput=draw;draw()})}

/* ---------- meal prep plan ---------- */
function prepSheet(){const mp=mpWeek(),agg={};ORDER.forEach(d=>(mp[d]||[]).forEach(x=>{const k=x.n+'|'+x.u;agg[k]=agg[k]||{n:x.n,u:x.u,a:num(x.a)||1,s:0,days:new Set()};agg[k].s+=x.s;agg[k].days.add(d)}));
 const L=Object.values(agg).sort((a,b)=>b.days.size-a.days.size||a.n.localeCompare(b.n));const batch=L.filter(x=>x.days.size>=2),fresh=L.filter(x=>x.days.size<2);
 const cook=batch.filter(x=>/cooked|rice|chili|beef|chicken|turkey|pork|salmon|potato|pasta|quinoa|lentil|bean|egg/i.test(x.n));
 sheet('Meal prep plan',L.length?`<p class="mute small" style="margin-top:0">Foods that appear on two or more days are worth cooking in one batch. Split each batch into containers by day.</p>
 ${batch.length?`<h3 style="margin:10px 0 6px">Cook once</h3><ul class="list">${batch.map(x=>`<li><div class="nm"><b>${esc(x.n)}</b><div class="sub">${r1(x.s*x.a)} ${esc(x.u)} total · ${x.days.size} days · about ${r1(x.s*x.a/x.days.size)} ${esc(x.u)} a day</div></div></li>`).join('')}</ul>`:''}
 ${fresh.length?`<h3 style="margin:14px 0 6px">Make fresh</h3><p class="mute small" style="margin:0">${fresh.map(x=>esc(x.n)).join(', ')}</p>`:''}
 <div class="card flat" style="margin-top:14px"><b>Keeping it safe</b><p class="mute small" style="margin:4px 0 0">Cooked food keeps 3 to 4 days in the fridge. Freeze portions for later in the week, and cool food within 2 hours of cooking. ${cook.length>0?'For a 7-day plan, cook twice a week, for example Sunday and Wednesday.':''} <button class="linkbtn" data-a="gloss" data-k="prep">Source</button></p></div>
 <button class="btn block" style="margin-top:10px" data-a="grocery">${ic('cart')} Grocery list</button>`:'<div class="empty">Plan a few meals in the meal planner first, then come back for your prep plan.</div>')}

/* ---------- heart rate zones ---------- */
const HRZ=[['Zone 1','Very easy',.5,.6,'Warm-up and recovery. Breathing is relaxed.'],['Zone 2','Easy',.6,.7,'You can talk in full sentences. Most of your cardio can live here.'],['Zone 3','Moderate',.7,.8,'You can speak in short sentences.'],['Zone 4','Hard',.8,.9,'Only a few words at a time.'],['Zone 5','All out',.9,1,'Short bursts only. Talking is not possible.']];
function hrMax(){const own=num(ST().maxHR);if(own>=120&&own<=230)return{v:own,own:1};const age=num((S.profile||{}).age);if(!age)return null;return{v:Math.round(208-.7*age),own:0}}
function zonesCard(){const m=hrMax();
 return `<details class="card zcard"><summary class="hd"><h3>${ic('heart')} Heart rate zones</h3><span class="mute small">${m?'Max '+m.v+' bpm':'Set your age'}</span></summary>
 ${m?`<div class="zbars">${HRZ.map(([z,l,a,b,t],i)=>`<div class="zrow z${i+1}"><div class="zl"><b>${z}</b><span>${l}</span></div><div class="zr"><b>${Math.round(m.v*a)}–${Math.round(m.v*b)}</b><span class="tiny mute">${t}</span></div></div>`).join('')}</div>`:''}
 <p class="mute small" style="margin:10px 0 6px">${m&&!m.own?'Estimated from your age with 208 − 0.7 × age. Real maximums vary by about 10 beats either way, so the talk test is a good check.':m?'Using the maximum you entered.':'Add your age in your profile, or enter your max heart rate below.'} <button class="linkbtn" data-a="gloss" data-k="zones">How this works</button></p>
 <div class="row"><input id="zMax" type="number" inputmode="numeric" class="grow" style="width:auto" placeholder="Known max heart rate (optional)" value="${esc(ST().maxHR||'')}" aria-label="Known max heart rate"><button class="btn sm" data-a="zsave">Save</button></div></details>`}

/* ---------- actions ---------- */
function XQ(b){return{
 vfood:()=>listen(t=>voiceFoodSheet(t),b),
 vfdrop:()=>{voiceFoodSheet.rows.splice(+b.dataset.i,1);const r=voiceFoodSheet.rows;b.closest('li').remove();const btn=document.querySelector('[data-a=vfadd]');if(btn)btn.textContent=r.length?`Add ${r.length} to ${fMeal||nowMeal()}`:'Nothing to add'},
 vfadd:()=>{const m=fMeal||nowMeal(),rows=voiceFoodSheet.rows||[];if(!rows.length)return;setDay(fDate,rec=>rows.forEach(r=>{const x=r.amt/r.f.a;rec.items.push({n:r.f.n,q:r1(r.amt)+' '+r.f.u,m,k:Math.round(r.f.k*x),p:r1(r.f.p*x),c:r1(r.f.c*x),f:r1(r.f.f*x)})}));closeSheet();renderFood();toast(`Added ${rows.length} to ${m}`)},
 vfai:()=>{const t=voiceFoodSheet.text;aiSheet('describe');setTimeout(()=>{const a=$('aiTxt');if(a)a.value=t},60)},
 fxvoice:()=>listen(t=>{const s=parseSet(t);if(!s){toast(`Heard "${t}". Try "100 for 8".`);return}if(s.w!=null&&$('fxW'))$('fxW').value=s.w;if(s.r!=null&&$('fxR'))$('fxR').value=s.r;toast(`${s.w!=null?s.w+' '+U():''}${s.w!=null&&s.r!=null?' × ':''}${s.r!=null?s.r+' reps':''}`)},b),
 recipe:()=>{RCP=null;recipeSheet()},rcdel:()=>{RCP.items.splice(+b.dataset.i,1);recipeSheet()},
 rcpick:()=>recipePick(allFoods()[+b.dataset.i]),
 rcadd:()=>{const a=num($('rcA').value);if(!a)return;RCP.n=$('rcN').value;RCP.serv=$('rcS').value;RCP.items.push({f:recipePick.f,amt:a});recipeSheet()},
 rcsave:()=>{RCP.n=$('rcN').value.trim();RCP.serv=Math.max(1,num($('rcS').value)||1);if(!RCP.n){toast('Give the recipe a name');$('rcN').focus();return}
  const s=RCP.serv,t=RCP.items.reduce((a,x)=>{const m=x.amt/x.f.a;return{k:a.k+x.f.k*m,p:a.p+x.f.p*m,c:a.c+x.f.c*m,f:a.f+x.f.f*m}},{k:0,p:0,c:0,f:0});
  const f={n:RCP.n,a:1,u:'serving',k:Math.round(t.k/s),p:r1(t.p/s),c:r1(t.c/s),f:r1(t.f/s),recipe:{serv:s,items:RCP.items.map(x=>({n:x.f.n,amt:x.amt,u:x.f.u}))}};
  ST().custom=[f,...(ST().custom||[]).filter(x=>x.n!==f.n)];save();RCP=null;closeSheet();toast('Recipe saved. Find it under Saved when you add food.')},
 eatout:()=>outSheet(),outsz:()=>{outSheet.sz=+b.dataset.i;document.querySelectorAll('[data-a=outsz]').forEach((x,i)=>x.classList.toggle('on',i===outSheet.sz));$('outQ').oninput()},
 outadd:()=>{const d=OUT[+b.dataset.i],m=OUTSZ[outSheet.sz??1],meal=nowMeal();setDay(fDate,r=>r.items.push({n:d[0],q:m[0].toLowerCase()+' portion, estimate',m:meal,k:Math.round(d[1]*m[1]/10)*10,p:Math.round(d[2]*m[1]),c:Math.round(d[3]*m[1]),f:Math.round(d[4]*m[1])}));closeSheet();renderFood();toast('Added to '+meal)},
 prep:()=>prepSheet(),
 zsave:()=>{const v=num($('zMax').value);if(v&&(v<120||v>230)){toast('Enter a number between 120 and 230');return}ST().maxHR=v||undefined;save();renderCardio();setTimeout(()=>{const z=document.querySelector('.zcard');z&&(z.open=true)},30)},
}}

/* ---------- superset helpers for focus mode ---------- */
function ssGroup(i){if(!cur)return[i];let a=i;while(a>0&&cur.ex[a-1].ss)a--;let b=i;while(b<cur.ex.length-1&&cur.ex[b].ss)b++;const g=[];for(let k=a;k<=b;k++)g.push(k);return g}

/* ---------- install ---------- */
function installPro2(){if(installPro2.done)return;installPro2.done=1;
 if(typeof ICP==='object'){
  ICP.mic=ICP.mic||'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>';
  ICP.heart=ICP.heart||'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>';
  ICP.pot=ICP.pot||'<path d="M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 10h2M20 10h2M9 6c0-1 1-1.5 1-2.5M14 6c0-1 1-1.5 1-2.5"/>';
  ICP.dish=ICP.dish||'<path d="M3 16h18M5 16a7 7 0 0 1 14 0M12 9V7M10 7h4M4 19h16"/>';
 }
 
 Object.assign(GLOSS,{
  zones:{t:'Heart rate zones',b:'Zones are set as a percentage of your maximum heart rate. Without a lab test, 208 − 0.7 × age is a well tested estimate, but your true maximum can be about 10 beats higher or lower. The talk test is a simple check that tracks well with breathing thresholds: if you can talk in full sentences you are working easily, short sentences means moderate, and a few words means hard.'},
  prep:{t:'Storing prepped food',b:'Food safety guidance says cooked leftovers keep 3 to 4 days in the fridge, should be chilled within 2 hours, and keep longer in the freezer. Reheat until steaming hot.'}});
 Object.assign(SRC,{tanaka:['Tanaka et al. 2001, J Am Coll Cardiol: age-predicted maximal heart rate revisited','https://pubmed.ncbi.nlm.nih.gov/11153730/'],
  talktest:['Quinn and Coons 2011, J Sports Sci: the talk test and its link with breathing and lactate thresholds','https://pubmed.ncbi.nlm.nih.gov/21774751/'],
  fsis:['USDA Food Safety and Inspection Service: leftovers and food safety','https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/leftovers-and-food-safety']});
 GLOSS_SRC.zones=['tanaka','talktest'];GLOSS_SRC.prep=['fsis'];
 // food sheet: voice, recipe
 const fs0=window.foodSheet;if(fs0)window.foodSheet=function(m){fs0(m);try{const q=$('fq');if(q&&SR){const w=document.createElement('div');w.className='srow';q.parentNode.insertBefore(w,q);w.appendChild(q);w.insertAdjacentHTML('beforeend',`<button class="icon-btn mic" data-a="vfood" aria-label="Say what you ate">${ic('mic')}</button>`)}
  const d=document.querySelector('#sheetBody details');d&&d.insertAdjacentHTML('afterend',`<button class="btn block quiet" style="margin-top:8px" data-a="recipe">${ic('pot')} Build a recipe</button>`)}catch(e){}};
 // food page: eating out next to quick add
const addOut=()=>{const q=document.querySelector('#v-food [data-a=quickadd]');if(q&&!document.querySelector('#v-food [data-a=eatout]'))q.insertAdjacentHTML('afterend',`<button class="btn sm grow" data-a="eatout">${ic('dish')} Eating out</button>`)};
 {const p=AFTER.renderFood;AFTER.renderFood=(...a)=>{p&&p(...a);addOut()}}
 // meal planner: prep plan
 const mps=window.mealPlanSheet;if(mps)window.mealPlanSheet=function(){mps();const g=document.querySelector('#sheetBody [data-a=grocery]');g&&g.insertAdjacentHTML('beforebegin',`<button class="btn block" style="margin-top:8px" data-a="prep">${ic('pot')} Meal prep plan</button>`)};
 // cardio: zones
 const zc=()=>{if(gps)return;const v=$('v-cardio');if(!v||v.querySelector('.zcard'))return;const iv=v.querySelector('[data-a=iv]');(iv||v.lastElementChild).insertAdjacentHTML('afterend',zonesCard())};
 {const p=AFTER.renderCardio;AFTER.renderCardio=(...a)=>{p&&p(...a);zc()}}
 // focus mode: superset label, voice, auto-advance
 const fr0=window.focusRender;if(fr0)window.focusRender=function(enter){fr0(enter);try{if(!FX)return;const g=ssGroup(FX.i),o=$('fx');if(!o)return;
  if(g.length>1){const ey=o.querySelector('.fxbody .eyebrow'),pos=g.indexOf(FX.i);ey&&ey.insertAdjacentHTML('afterbegin',`<span class="sstag">${g.length>2?'Circuit':'Superset'} ${pos+1}/${g.length}</span> `)}
  const done=o.querySelector('[data-a=fxdone]');if(done&&SR&&!o.querySelector('[data-a=fxvoice]'))done.insertAdjacentHTML('beforebegin',`<button class="btn block quiet fxmic" data-a="fxvoice" aria-label="Say weight and reps">${ic('mic')} Say it, like "100 for 8"</button>`)}catch(e){}};
 const fd0=window.fxDone;if(fd0)window.fxDone=function(){const i=FX&&FX.i,g=i!=null?ssGroup(i):[];const before=i!=null?fxNextSet(cur.ex[i]):-1;fd0();
  try{if(g.length<2||before<0||!FX||fxNextSet(cur.ex[i])===before)return;const pos=g.indexOf(i);
   for(let k=1;k<=g.length;k++){const n=g[(pos+k)%g.length];if(fxNextSet(cur.ex[n])>=0){if(n!==i)setTimeout(()=>{if(FX){FX.i=n;focusRender(1)}},fxNextSet(cur.ex[i])<0?960:320);return}}}catch(e){}};
}
