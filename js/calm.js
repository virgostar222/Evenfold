/* Evenfold calm layout: one job per screen. Nothing is removed; extras fold away until they are useful. */
function moreBox(id,label,els,open){if(!els.length)return null;const d=document.createElement('details');d.className='morebox';d.id=id;if(open)d.open=true;
 d.innerHTML=`<summary><span>${label}</span><span class="mbn">${els.length}</span>${ic('chev')}</summary><div class="mbin"></div>`;const inn=d.querySelector('.mbin');els.forEach(e=>inn.appendChild(e));
 d.addEventListener('toggle',()=>{ST().calmOpen=ST().calmOpen||{};ST().calmOpen[id]=d.open;save()});return d}
function calmToday(){const v=$('v-today');if(!v||v.querySelector('#mbToday'))return;
 const tsecs=v.querySelector('.tsecs');if(tsecs){[...tsecs.children].forEach(c=>tsecs.before(c));tsecs.remove()}
 const w1=v.querySelector(':scope > .w1');if(w1&&(v.querySelector('.pathc')||ST().pathDone))w1.remove();
 const kids=[...v.children],keep=new Set();
 const pick=s=>{const e=v.querySelector(':scope > '+s);if(e)keep.add(e);return e};
 pick('.top');pick('.coachline');const bn=[...v.querySelectorAll(':scope > .banner')];if(bn[0])keep.add(bn[0]);
 pick('.card.hol');pick('.card.hero');
 // one prompt only: welcome back, else an unanswered check-in, else the start-here path
 const cb=v.querySelector(':scope > .comeback'),rd=v.querySelector(':scope > .rdyc'),pa=v.querySelector(':scope > .pathc'),answered=!!(dayRec(today()).rdy);
 const prompt=cb||(rd&&!answered?rd:null)||pa||null;if(prompt)keep.add(prompt);if(rd&&answered&&rd!==prompt)rd.remove();
 pick('.grid2');const tc=v.querySelector(':scope > .tcust');
 const rest=kids.filter(c=>!keep.has(c)&&c!==tc&&c.isConnected&&!c.matches('.rdyc'));
 // monday-only week review stays visible on Monday
 const box=moreBox('mbToday','More for today',rest,!!(ST().calmOpen||{}).mbToday);if(box){(tc||null)?tc.before(box):v.appendChild(box)}
 if(tc&&box)box.querySelector('.mbin').appendChild(tc)}
function calmTrain(){const v=$('v-train');if(!v)return;const wu=v.querySelector(':scope > .wurow');
 if(wu&&!wu.classList.contains('slim')){wu.classList.add('slim');wu.innerHTML=`<button class="linkbtn" data-a="warmup">Warm up first (5 min)</button><span class="mute">·</span><button class="linkbtn" data-a="cooldown">Cool-down</button>`}
 const n=v.querySelector(':scope > .note');if(n&&!n.dataset.c){n.dataset.c=1;n.classList.add('clamp');n.setAttribute('role','button');n.tabIndex=0;n.addEventListener('click',e=>{if(e.target.closest('[data-a]'))return;n.classList.toggle('open')})}}
function calmFood(){const v=$('v-food');if(!v||v.querySelector('#mbFood'))return;const tools=[];
 const hands=v.querySelector(':scope > .card.hands');if(hands&&!ST().hands)tools.push(hands);
 [...v.querySelectorAll(':scope > .grid2')].forEach(g=>{if(/barcode|planner/i.test(g.textContent)||g.querySelector('[data-a=barcode],[data-a=mealplan]'))tools.push(g)});
 [...v.querySelectorAll(':scope > .card')].forEach(c=>{if(/^(Fasting|Jeûne|Ayuno)$/.test(c.querySelector('h3')?.textContent.trim()||'')&&!ST().fast)tools.push(c)});
 const foot=[...v.querySelectorAll(':scope > p.mute.small')].pop();
 const box=moreBox('mbFood','More food tools',tools,!!(ST().calmOpen||{}).mbFood);if(box){foot?foot.before(box):v.appendChild(box)}
 const qa=v.querySelector(':scope > .row [data-a=quickadd]');if(qa&&/calories/.test(qa.textContent))qa.textContent='Quick add';
 const h=v.querySelector('.explhint');if(h){ST().explSeen=(ST().explSeen||0)+1;if(ST().explSeen>3)h.remove()}}
function calmProgress(){const v=$('v-progress');if(!v)return;const seg=v.querySelector(':scope > .ptabs'),top=v.querySelector(':scope > .top');if(!seg||!top)return;
 if(top.nextElementSibling!==seg)top.after(seg);
 [v.querySelector(':scope > .kpis'),v.querySelector(':scope > .rc-mini')].forEach(e=>{if(!e)return;e.dataset.ptab='body';e.hidden=ptab!=='body'})}
function installCalm(){if(installCalm.done)return;installCalm.done=1;
 const w=(n,f)=>{const o=AFTER[n];AFTER[n]=(...a)=>{o&&o(...a);try{f()}catch(e){console.error(e)}}};
 w('renderToday',calmToday);w('renderTrain',calmTrain);w('renderFood',calmFood);w('renderProgress',calmProgress)}
