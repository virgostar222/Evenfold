/* Recomp end-to-end tests. Run: npm test (needs Node 18+).
   Starts a small static server, drives the app in headless Chrome, and fails on any assertion or page error. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
let pptr;try{pptr=require('puppeteer')}catch(e){pptr=require('puppeteer-core')}
const ROOT=path.join(__dirname,'..'),PORT=+process.env.PORT||8799,BASE=`http://localhost:${PORT}/`;
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.gif':'image/gif'};
const server=http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f.endsWith('/'))f+='index.html';const p=path.join(ROOT,f);if(!p.startsWith(ROOT)||!fs.existsSync(p)){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':TYPES[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)});
const results=[];let pg,b,errs=[];
const W=ms=>new Promise(r=>setTimeout(r,ms));
const click=async s=>{await pg.waitForSelector(s,{timeout:5000});await pg.$eval(s,e=>e.click());await W(150)};
const ev=(f,...a)=>pg.evaluate(f,...a);
/* medal unlock drops cover the screen; tap through them before mouse clicks */
const noDrop=async()=>{for(let k=0;k<40;k++){await W(450);if(!(await pg.$('#mdrop [data-md=ok]')))break;await pg.$eval('#mdrop [data-md=ok]',e=>e.click())}};
function ok(c,msg){if(!c)throw new Error(msg)}
async function test(name,fn){const before=errs.length;try{await fn();if(errs.length>before)throw new Error('page errors: '+errs.slice(before).join(' / '));results.push([true,name]);console.log('  ok   '+name)}catch(e){results.push([false,name,e.message]);console.log('  FAIL '+name+'\n       '+e.message)}}
async function fresh(tour){await pg.goto(BASE,{waitUntil:'networkidle0'});await ev(t=>{localStorage.clear();sessionStorage.setItem('recomp.sp','1');if(!t)localStorage.setItem('recomp.tour','done')},!!tour);await pg.reload({waitUntil:'networkidle0'})}
async function onboard(o={}){await fresh(o.tour);await click('[data-a=obnext]');
 if(o.kg)await click('[data-a=obset][data-v=kg]');if(o.f)await click('[data-a=obset][data-v=f]');
 await pg.type('#obName',o.name||'Sam');await pg.type('#obAge',String(o.age||27));await pg.type('#obW',String(o.w||225));
 if(o.kg)await pg.type('#obCm',String(o.cm||165));else{await pg.type('#obFt','5');await pg.type('#obIn','10.5')}
 await click('[data-a=obnext]');await click(`[data-a=obset][data-v=${o.goal||'recomp'}]`);await click('[data-a=obnext]');
 if(await pg.$('[data-a=obset][data-v=back]'))await click('[data-a=obset][data-v=back]');await click('[data-a=obnext]');
 if(o.custom){await click('[data-a=splitob]');await W(150);await click('[data-a=sbname][data-d=mon][data-n="Chest and back"]');await click('[data-a=sbfill][data-d=mon]');
  await click('[data-a=sbname][data-d=wed][data-n="Arms"]');await click('[data-a=sbfill][data-d=wed]');await click('[data-a=sbday][data-d=fri]');await click('[data-a=sbday][data-d=sat]');
  await click('[data-a=sbname][data-d=sat][data-n="Legs"]');await click('[data-a=sbadd][data-d=sat]');await pg.type('#sbCus','Sled push');await click('[data-a=sbcus]');await click('[data-a=sbfill][data-d=sat]');
  await click('[data-a=sbsave]');await W(150)}else await click(`[data-a=obset][data-f=days][data-v="${o.days||6}"]`);if(o.db)await click('[data-a=obset][data-v=db]');await click('[data-a=obnext]');await click('[data-a=obnext]');
 await pg.$eval('#obStart',e=>e.value='2026-11-30');await click('[data-a=obnext]');await W(200);if(await pg.$('#bld')){await click('[data-a=bldgo]');await W(400)}}
async function seed(){await ev(()=>{const t=today();for(let i=30;i>=1;i--){const d=addDays(t,-i);S.weighs[d]={id:d,w:+(225-(30-i)*0.12).toFixed(1),u:1,...(i%7===0?{waist:40-(30-i)*0.03}:{})};
 S.days[d]={id:d,items:[{n:'Chicken breast, cooked',q:'200 g',m:'Lunch',k:330,p:62,c:0,f:7},{n:'Quick',q:'',m:'Dinner',k:1500,p:110,c:100,f:50}],steps:7000,sleep:7,water:5};
 const dk=DAYKEYS[parse(d).getDay()];if(planDay(dk)&&i%8!==0){wDate=d;wDay=dk;const s=buildSession();s.ex.forEach((e,k)=>e.sets.forEach(x=>{x.w=String(60+k*10+Math.floor((30-i)/7)*5);x.r=String(8+((30-i)%3));x.d=1}));s.fin=1;S.sessions[s.id]=s}}
 const r=addDays(t,-3);S.runs[r+'_x']={id:r+'_x',date:r,type:'run',km:5.2,sec:1900,splits:[360,370,365,372,368],pts:Array.from({length:40},(_,i)=>[53.54+i*1e-4,-113.5,Date.now()-1900e3+i*45e3])};save();wDate=today();wDay=DAYKEYS[new Date().getDay()]});
 await pg.reload({waitUntil:'networkidle0'})}

(async()=>{
 await new Promise(r=>server.listen(PORT,r));
 b=await pptr.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined,args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 pg=await b.newPage();await pg.setViewport({width:390,height:844,isMobile:true,hasTouch:true});
 await b.defaultBrowserContext().overridePermissions(BASE.slice(0,-1),['geolocation']);
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|esm\.sh|openfoodfacts/.test(m.text()))errs.push(m.text())});

 console.log('Static checks');
 await test('no emoji in app source',async()=>{const re=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u;for(const f of ['index.html','js/app.js','js/features.js','js/data.js'])ok(!re.test(fs.readFileSync(path.join(ROOT,f),'utf8')),'emoji found in '+f)});
 await test('service worker caches files that exist',async()=>{const sw=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8');const L=JSON.parse(sw.match(/const SHELL=(\[[^\]]*\])/)[1].replace(/'/g,'"'));L.filter(x=>x!=='./').forEach(f=>ok(fs.existsSync(path.join(ROOT,f)),'missing '+f))});

 console.log('Onboarding and maths');
 await test('onboarding (lb, male, recomp, 6 days) gives sane targets',async()=>{await onboard();const T=await ev(()=>({t:tgt(addDays(ST().start,21)),days:Object.keys(ST().plan.days).length}));ok(T.t.k>1800&&T.t.k<3200,'calories '+T.t.k);ok(T.t.p>=140&&T.t.p<=230,'protein '+T.t.p);ok(T.days===6,'plan days '+T.days)});
 await test('formulas: Epley 1RM and Mifflin-St Jeor',async()=>{const r=await ev(()=>({e:e1rm(100,10)}));ok(Math.abs(r.e-133.33)<0.5,'e1rm '+r.e);
  const m=await ev(()=>{const P={unit:'kg',weight:80,heightCm:180,age:30,sex:'m',goal:'maintain',activity:'sit',bf:15};return calcTargets(P)});ok(m.maint>1900&&m.maint<2900,'maintenance '+m.maint)});
 await test('onboarding (kg, female, lose, dumbbells, 3 days)',async()=>{await onboard({kg:1,f:1,age:34,w:70,cm:165,goal:'lose',days:3,db:1});const r=await ev(()=>({u:U(),k:tgt(addDays(ST().start,21)).k,eq:Object.values(ST().plan.days).flatMap(d=>d.ex.map(e=>EX[e.id].eq))}));ok(r.u==='kg','unit');ok(r.k>=1200&&r.k<2200,'calories '+r.k);ok(!r.eq.includes('gym'),'gym exercise in dumbbell plan')});

 console.log('Every screen');
 await onboard();await seed();
 for(const v of ['today','train','cardio','food','progress','more','profile'])await test('renders '+v,async()=>{await pg.goto(BASE+'#'+v);await W(350);const n=await ev(v=>document.getElementById('v-'+v).innerText.length,v);ok(n>50,'empty view')});
 await test('light mode and a custom colour render',async()=>{await ev(()=>{S.settings.theme='light';S.settings.accent='#3d8bff';save();applyTheme()});await pg.goto(BASE+'#today');await W(300);const r=await ev(()=>[document.documentElement.dataset.theme,getComputedStyle(document.documentElement).getPropertyValue('--red').trim()]);ok(r[0]==='light','theme '+r[0]);ok(r[1].startsWith('#'),'accent '+r[1]);await ev(()=>{S.settings.theme='dark';S.settings.accent='mono';save();applyTheme()})});

 console.log('Training');
 await test('tick a set, scroll wheel, effort question',async()=>{await pg.goto(BASE+'#train');await W(300);await click('[data-a=wday][data-d=mon]');await noDrop();
  const done=await pg.$('.set.done .ck');if(done){await done.click();await W(200)}await click('.set:not(.done) input[data-k=w]');await W(300);ok(await pg.$('#whW'),'wheel did not open');await click('[data-a=whdone]');await W(300);ok(await pg.$('.rirq'),'no effort question');await click('.rirq .chip');ok(await ev(()=>cur.ex.some(e=>e.sets.some(s=>s.rir!=null))),'effort not saved')});
 await test('exercise how-to has an illustration',async()=>{await click('[data-a=exinfo]');ok(await pg.$('#sheet .mmht .mmh'),'no muscle map');ok(await ev(()=>/^url\("?data:image\/png/.test(getComputedStyle(document.querySelector('#sheet .mmht .mmh')).getPropertyValue('--ht').trim())),'map not drawn');ok(!(await pg.$('#sheet .dmbox')),'demo still shown');await click('[data-a=close]')});
 await test('every exercise has an illustration',async()=>{const miss=await ev(()=>Object.keys(EX).filter(k=>!artFor(k)));ok(!miss.length,'missing: '+miss.join(','))});
 await test('weight label says per arm, per dumbbell, total or stack',async()=>{const r=await ev(()=>['Single-arm cable triceps extension','Dumbbell bench press','Barbell bench press','Cable triceps pushdown','Push-up'].map(n=>(wHow({n})||[''])[1]));ok(r.join('|')==='per arm|per dumbbell|total, with the bar|on the stack|','labels '+r.join('|'))});
 await test('build for me makes an editable workout and the finder filters by area',async()=>{const r=await ev(()=>{const B=_bd.B;B.g=['chest','back'];B.min=45;B.eq='db';B.seed=7;const L=_bd.plan();return{n:L.length,eq:L.every(x=>['db','bw'].includes((EX_BY_NAME[x.n]||{}).eq||'db')),g:[...new Set(L.map(x=>_bd.groupOf(EX_BY_NAME[x.n]||x)))].sort().join()}});
  ok(r.n>=3,'only '+r.n);ok(r.eq,'gym move in dumbbell build');ok(r.g==='back,chest','groups '+r.g);
  const up=await ev(()=>Object.values(EX).filter(x=>x.m==='Chest'&&_bd.areasOf(x).includes('upper')).map(x=>x.n));ok(up.length&&up.every(n=>/incline|low-to-high/i.test(n)),'upper chest '+up);
  ok(await ev(()=>_bd.htURL('chest').startsWith('data:image/png')),'no halftone art')});
 await test('add set offers a warm-up set',async()=>{await pg.goto(BASE+'#train');await W(300);await noDrop();await click('[data-a=addset]');ok(await pg.$('.bdpick'),'no choice');const n=await ev(()=>cur.ex[0].sets.filter(s=>s.wu).length);await click('[data-bd=addwu]');ok(await ev(n=>cur.ex[0].sets.filter(s=>s.wu).length===n+1&&cur.ex[0].sets[0].wu,n),'warm-up not added first')});
 await test('finished workout shows muscle activity',async()=>{const id=await ev(()=>Object.values(S.sessions).filter(s=>doneSets(s)).pop().id);await ev(id=>sessSummary(id),id);await W(300);await click('[data-bd=tab][data-t=act]');ok(await ev(()=>/\d+ sets?/.test(document.querySelector('.bdpane[data-p=act]').innerText)),'no set counts');await ev(()=>closeSheet())});
 await test('free Gemini key estimates food and stays out of backups',async()=>{const r=await ev(async()=>{const of=window.fetch;window.fetch=async(u,o)=>{if(String(u).includes('generativelanguage')){if(u.includes('gemini-3.5-flash'))return new Response('{"error":{"status":"NOT_FOUND","message":"not found"}}',{status:404});return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'{"items":[{"name":"Latte","amount":"16 oz","kcal":190,"protein":12,"carbs":18,"fat":7}],"note":"ok"}'}]}}]}),{status:200})}return of(u,o)};
  const k0=ST().gKey;ST().gKey='TEST';try{const x=await aiFood('describe','latte');return{n:x.items[0].kcal,prov:aiProv()}}finally{window.fetch=of;ST().gKey=k0}});ok(r.n===190&&r.prov==='gemini',JSON.stringify(r));
  ok(!(await ev(()=>{ST().gKey='X';const s=exportBackup.toString();delete ST().gKey;return !/gKey/.test(s)})),'gKey not stripped from backup')});
 await test('templates save and load',async()=>{await click('[data-a=tpl]');await click('[data-a=tplsave]');await click('[data-a=pnok]');ok(await ev(()=>(ST().tpls||[]).length===1),'not saved');await click('[data-a=close]')});
 await test('interval timer runs and stops',async()=>{await click('[data-a=iv]');await click('[data-a=ivgo][data-i="0"]');await W(500);ok(await pg.$('#ivO'),'no timer');await click('[data-a=ivskip]');await click('[data-a=ivstop]');ok(!(await pg.$('#ivO')),'did not stop')});

 console.log('Cardio');
 await test('run plan starts',async()=>{await pg.goto(BASE+'#cardio');await W(300);await click('[data-a=rpstart][data-t=c5k]');ok(await ev(()=>!!ST().runplan),'no plan');await click('[data-a=rpdone]');ok(await ev(()=>Object.keys(ST().runplan.done).length===1),'not marked')});
 await test('GPS tracking records distance',async()=>{let lat=53.54;await pg.setGeolocation({latitude:lat,longitude:-113.5,accuracy:5});await click('[data-c2track=walk]');for(let i=0;i<40;i++){lat+=0.00002;await pg.setGeolocation({latitude:lat,longitude:-113.5,accuracy:5});await W(300)}await click('[data-a=gpsstop]');await W(300);const km=await ev(()=>Math.max(...Object.values(S.runs).filter(r=>!r.id.endsWith('_x')).map(r=>r.km)));ok(km>0.04,'km '+km);await click('[data-a=close]').catch(()=>{})});

 console.log('Food');
 await test('food search and log',async()=>{await pg.goto(BASE+'#food');await W(300);await click('[data-a=addfood]');await pg.type('#fq','chick');await W(200);await click('[data-a=pickfood]');await click('[data-a=logfood]');ok(await ev(()=>dayRec(today()).items.length>0),'not logged')});
 await test('meal planner and grocery list',async()=>{await click('[data-a=mealplan]');await click('[data-a=mpadd]');await pg.type('#mpQ','rice');await W(200);await click('[data-a=mppick]');await click('[data-a=grocery]');ok((await ev(()=>document.getElementById('sheetBody').innerText)).toLowerCase().includes('rice'),'not in list');await click('[data-a=close]')});
 await test('fasting timer',async()=>{await click('[data-a=faststart]');ok(await ev(()=>!!ST().fast),'not started');await click('[data-a=fastend]');ok(await ev(()=>Object.keys(S.fasts).length===1),'not saved')});
 await test('barcode sheet opens (lookup needs network)',async()=>{await click('[data-a=scan]');ok(await pg.$('#bcCode'),'no input');await click('[data-a=close]')});

 console.log('Progress, journal, settings');
 await test('weekly report card',async()=>{await pg.goto(BASE+'#progress');await W(300);await click('[data-a=report]');ok(await ev(()=>!!document.querySelector('#sheet .rc-grade svg')),'no ring');await click('[data-a=close]')});
 await test('journal post',async()=>{await pg.goto(BASE+'#profile');await W(300);await click('[data-a=newpost]');await pg.type('#jTxt','Test post');await click('[data-a=savepost]');await W(300);ok((await ev(()=>document.getElementById('jFeed').innerText)).includes('Test post'),'post missing')});
 await test('badges compute',async()=>{const n=await ev(()=>badgeList().filter(b=>b.got).length);ok(n>=3,'earned '+n)});
 await test('settings: add a measurement',async()=>{await pg.goto(BASE+'#more');await W(300);await ev(()=>moreOpen('me'));await W(200);await pg.type('#measNew','Calves');await click('[data-a=measadd]');ok(await ev(()=>MEASL().some(m=>m[1]==='Calves')),'not added')});
 await test('settings: lb to kg converts data',async()=>{const w0=await ev(()=>weighList().pop().w);await click('[data-a=setunit][data-t=kg]');await click('[data-a=setunit][data-t=kg]');const r=await ev(()=>({u:U(),w:weighList().pop().w}));ok(r.u==='kg','unit');ok(Math.abs(r.w-w0/2.2046)<0.5,'weight '+r.w)});
 await test('sources: every cited id exists',async()=>{const bad=await ev(()=>[...TIPS.flatMap(t=>t[1]),...Object.values(GLOSS_SRC).flat(),...Object.values(LEARN_SRC).flat()].filter(k=>!SRC[k]));ok(!bad.length,'unknown: '+bad.join(','))});
 await test('backup export and restore round-trip',async()=>{const r=await ev(()=>{const before=Object.keys(S.sessions).length;const {aiKey,...st}=S.settings;const txt=JSON.stringify({...S,settings:st});importText(txt);return [before,Object.keys(S.sessions).length]});ok(r[0]===r[1],'sessions '+r)});
 await test('legacy Training log backup import',async()=>{await fresh();await ev(()=>importText(JSON.stringify({settings:{k:2500,p:190,c:150,f:125,goal:181,start:addDays(today(),-3),custom:[],auto:true},sessions:{},days:{},weighs:{'2026-12-12':{id:'2026-12-12',w:225}},runs:{},v:1})));await W(300);const t=await ev(()=>tgt(today()));ok(t.k===2500&&t.p===190,JSON.stringify(t))});

 console.log('Splits');
 await test('every preset split builds with valid exercises',async()=>{const bad=await ev(()=>TPL_ORDER.flatMap(k=>['gym','db'].flatMap(eq=>{const p=buildPlan(k,eq);return Object.values(p.days).flatMap(d=>d.ex.filter(e=>!EX[e.id]||(eq==='db'&&EX[e.id].eq==='gym'&&e.id!=='pullup')).map(e=>k+':'+eq+':'+e.id)).concat(Object.keys(p.days).length?[]:[k+' empty'])})));ok(!bad.length,bad.join(','))});
 await test('build my own split in setup',async()=>{await onboard({custom:1});const r=await ev(()=>{const D=ST().plan.days;return{tpl:ST().plan.tpl,days:Object.keys(D).join(','),mon:D.mon&&D.mon.name,n:D.mon&&D.mon.ex.length,cus:D.sat&&D.sat.ex.some(e=>!e.id&&e.n==='Sled push')}});
  ok(r.tpl==='custom','tpl '+r.tpl);ok(r.days==='mon,wed,sat','days '+r.days);ok(r.mon==='Chest and back'&&r.n>=4,'mon '+r.mon+' '+r.n);ok(r.cus,'custom exercise missing')});
 await test('custom exercise shows up in the workout',async()=>{await pg.goto(BASE+'#train');await W(300);await click('[data-a=wday][data-d=sat]');await W(200);ok(await ev(()=>cur.ex.some(e=>e.n==='Sled push')),'not in session')});
 await test('change split from settings',async()=>{await pg.goto(BASE+'#more');await W(300);await ev(()=>moreOpen('train'));await W(200);await click('[data-a=splitpick]');await click('[data-a=sbpreset][data-k=bro]');await click('[data-a=sbpreset][data-k=bro]');ok(await ev(()=>ST().plan.tpl==='bro'&&Object.keys(ST().plan.days).length===5),'not switched');
  await click('[data-a=splitpick]');await click('[data-a=sbmine]');await click('[data-a=sbrm][data-d=mon][data-i="0"]');await click('[data-a=sbsave]');ok(await ev(()=>ST().plan.tpl==='custom'&&ST().plan.days.mon.ex.length===4),'edit not saved')});

 console.log('Design and no-scale food');
 await test('today shows the split ring and first-week card',async()=>{await onboard();await pg.goto(BASE+'#today');await W(300);ok(await pg.$('.ringwrap.split'),'no split ring');ok((await pg.$('.w1'))||(await pg.$('.pathc')),'no first week or start here card')});
 await test('progress tabs switch and hide empty cards',async()=>{await pg.goto(BASE+'#progress');await W(300);ok(await pg.$('.ptabs'),'no tabs');await click('[data-a=ptab][data-t=strength]');await W(200);
  const r=await ev(()=>({vis:[...document.querySelectorAll('#v-progress [data-ptab]')].filter(c=>!c.hidden).map(c=>c.dataset.ptab),soon:!!document.querySelector('.soon')}));ok(r.vis.every(x=>x==='strength'),'wrong tab cards '+r.vis);ok(r.soon,'no coming soon card')});
 await test('hand portion logging and measures',async()=>{await pg.goto(BASE+'#food');await W(300);await click('[data-a=hand][data-k=palm]');ok(await ev(()=>(dayRec(today()).items||[]).some(x=>x.n==='Palm of protein')),'palm not logged');
  await click('[data-a=addfood]');await pg.type('#fq','white rice');await W(200);await click('[data-a=pickfood]');await click('[data-a=fmeas][data-g="158"]');ok(await ev(()=>$('fAmt').value==='158'),'cup not set');await click('[data-a=close]');
  await ev(()=>{ST().hands=true;save();renderFood()});ok(await ev(()=>/hand portions/.test(document.querySelector('#v-food .hands h3').textContent)),'hands mode off');await ev(()=>{ST().hands=false;save()})});
 await test('world foods and USDA list load and search',async()=>{await ev(()=>{closeSheet();location.hash='#food'});await W(400);await click('[data-a=addfood]');await W(300);
  await pg.waitForFunction(()=>FOODS.length>8000,{timeout:15000});await ev(()=>{$('fq').value='sinigang';$('fq').oninput()});await W(150);
  ok(await ev(()=>/Sinigang/.test(document.querySelector('#fRes .fr b').textContent)),'no Filipino dish');await ev(()=>{$('fq').value='frozen lasagna';$('fq').oninput()});await W(150);
  ok(await ev(()=>document.querySelectorAll('#fRes .fr').length>=3),'no frozen meals');ok(await ev(()=>!!document.querySelector('[data-offq]')),'no online search button');
  await ev(()=>{$('fq').value='broccoli raw';$('fq').oninput()});await W(150);ok(await ev(()=>/USDA/.test(document.querySelector('#fRes').textContent)),'no USDA foods');await click('[data-a=close]')});
 await test('water glasses animate',async()=>{await ev(()=>{location.hash='#food'});await W(400);await click('[data-a=fwater][data-d="1"]');await W(100);ok(await ev(()=>!!document.querySelector('#v-food .water.glasses i.pour')),'no pour');
  await ev(()=>{location.hash='#today'});await W(500);ok(await ev(()=>!!document.querySelector('.bigglass')),'no big glass')});
 await test('drag the tab glass to switch tabs',async()=>{await ev(()=>{location.hash='#today'});await W(500);const r=await ev(()=>{const b=document.querySelector('#tabbar .in').getBoundingClientRect();return {x:b.left,y:b.top+b.height/2,w:b.width}});
  await pg.touchscreen.touchStart(r.x+r.w*.1,r.y);for(let k=1;k<=12;k++){await pg.touchscreen.touchMove(r.x+r.w*(.1+k*.05),r.y);await W(20)}await pg.touchscreen.touchEnd();await W(700);ok(await ev(()=>location.hash==='#food'),'drag did not switch tab: '+await ev(()=>location.hash))});
 await test('everyday helpers: close macros, short on time, pain, steps',async()=>{await ev(()=>{location.hash='#food'});await W(500);
  const has=await ev(()=>!!document.querySelector('.cmlink'));if(has){await click('.cmlink');await W(400);ok(await ev(()=>document.querySelectorAll('.cmopt').length>0||!!document.querySelector('#sheetBody .empty')),'no macro ideas');await click('[data-a=close]')}
  const r=await ev(()=>{const ex=[{n:'Barbell back squat or hack squat',c:1,sets:[{},{},{},{}].map(()=>({w:'',r:'',d:0}))},{n:'Barbell bench press',c:1,sets:[{},{},{},{}].map(()=>({w:'',r:'',d:0}))},{n:'Dumbbell lateral raise',c:0,sets:[{},{},{}].map(()=>({w:'',r:'',d:0}))},{n:'Cable crunch',c:0,sets:[{},{},{}].map(()=>({w:'',r:'',d:0}))}];
   const p=_everyday.fitPlan(ex,25);return {m:_everyday.estMin(p.ex),n:p.ex.length,first:p.ex[0].n,k:_everyday.risky('Barbell back squat or hack squat',{area:'knee',level:1}),s:_everyday.risky('Barbell bench press',{area:'knee',level:2})}});
  ok(r.m<=25&&r.first.startsWith('Barbell back squat'),'time fit wrong '+JSON.stringify(r));ok(r.k&&!r.s,'pain rules wrong');
  await ev(()=>{location.hash='#cardio'});await W(600);ok(await ev(()=>!!document.querySelector('.stepsc')),'no steps card');await ev(()=>{$('stN').value='7658';document.querySelector('[data-stsave]').click()});await W(200);ok(await ev(()=>dayRec(today()).steps==='7658'),'steps not saved')});
 await test('past day rings on Today',async()=>{await ev(()=>{location.hash='#today'});await W(600);ok(await ev(()=>document.querySelectorAll('.dstrip .dsc').length===7),'no day strip');
  await click('[data-dsw="-1"]');await W(300);await click('.dsc[data-dsd]');await W(300);ok(await ev(()=>/day done/.test(document.querySelector('.card.hero').textContent)&&!!document.querySelector('.card.hero [data-dsd]')),'past day not shown');
  await click('.card.hero .btn.pri[data-dsd]');await W(300);ok(await ev(()=>!!document.querySelector('.dsc.today.on')),'back to today failed')});
 await test('help sheets never open empty',async()=>{const bad=await ev(()=>Object.keys(GLOSS).filter(k=>{closeSheet();gloss(k);const t=$('sheetTitle');return !t||!t.textContent.trim()||/undefined/.test($('sheetBody').textContent)}));await ev(()=>closeSheet());ok(!bad.length,'empty help: '+bad.join(','))});
 await test('medal viewer spins and shows the date',async()=>{await ev(()=>{const o=badgeList;window._bl=o;window.badgeList=()=>o().map(b=>({...b,got:true}));badgesSheet()});await W(300);await click('[data-medal=first]');await W(900);
  ok(await ev(()=>!!document.querySelector('#medalv .mvf.back')&&/EARNED BY/.test(document.querySelector('#medalv .mvf.back').innerHTML)),'no medal back');await ev(()=>{document.querySelector('[data-mv=close]').click();window.badgeList=window._bl;closeSheet()});await W(400);ok(await ev(()=>!document.getElementById('medalv')),'viewer did not close')});
 await test('monthly medal, trophy case and unlock moment',async()=>{ok(await ev(()=>_monthly().length>=1&&badgeList().some(b=>b.ltd)),'no monthly medal');
  await ev(()=>{const t=document.getElementById('timer');t&&t.classList.remove('on');_mm.celebrate([{...badgeList()[0],got:true}])});await W(900);ok(await ev(()=>!!document.getElementById('mdrop')),'no unlock moment '+await ev(()=>JSON.stringify({got:badgeList().filter(b=>b.got).map(b=>b.id),fin:!!document.getElementById('finv'),tm:document.getElementById('timer')&&document.getElementById('timer').className,mv:!!document.getElementById('medalv')})));
  for(let k=0;k<4;k++){await ev(()=>{const b=document.querySelector('[data-md=ok]');b&&b.click()});await W(500)}
  await ev(()=>{location.hash='#profile'});await W(600);ok(await ev(()=>!!document.querySelector('#v-profile .card')),'profile');await ev(()=>{location.hash='#today'});await W(300)});
 await test('train summary rings and tiles',async()=>{await ev(()=>{location.hash='#train'});await W(700);ok(await ev(()=>document.querySelectorAll('.t2week .t2d').length===7&&!document.querySelector('#v-train > .pills')),'no week rings');
  ok(await ev(()=>!!document.querySelector('.t2move')&&document.querySelectorAll('.t2tiles .c2tile').length===4),'no summary card or tiles');
  await click('.t2d[data-d=wed]');await W(300);ok(await ev(()=>wDay==='wed'&&!!document.querySelector('.t2d.on[data-d=wed]')),'ring tap did not switch day')});
 await test('swipe week strip and clear steps',async()=>{await ev(()=>{location.hash='#today';scrollTo(0,0)});await W(500);const d0=await ev(()=>document.querySelector('.dsc').dataset.dsd);
  const r=await ev(()=>{const b=document.querySelector('.dscells').getBoundingClientRect();return{x:b.left,y:b.top+b.height/2,w:b.width}});
  await pg.touchscreen.touchStart(r.x+r.w*.2,r.y);for(let k=1;k<=10;k++){await pg.touchscreen.touchMove(r.x+r.w*(.2+k*.05),r.y);await W(16)}await pg.touchscreen.touchEnd();await W(800);
  const d1=await ev(()=>document.querySelector('.dsc').dataset.dsd);ok(d1<d0,'swipe did not go back a week '+d0+' '+d1);
  await ev(()=>{location.hash='#cardio'});await W(600);await ev(()=>{$('stN').value='';$('stKm').value='';document.querySelector('[data-stsave]').click()});await W(200);ok(await ev(()=>!dayRec(today()).steps),'steps not cleared')});
 await test('pull to refresh',async()=>{await ev(()=>{location.hash='#today';scrollTo(0,0)});await W(500);await pg.touchscreen.touchStart(200,250);for(let k=1;k<=12;k++){await pg.touchscreen.touchMove(200,250+k*22);await W(16)}
  ok(await ev(()=>$('ptr').classList.contains('ready')),'not ready');await pg.touchscreen.touchEnd();await W(1300);ok(await ev(()=>!$('main').style.transform),'main stuck')});
 await test('cardio activity summary and guided workouts',async()=>{await ev(()=>{location.hash='#cardio'});await W(700);ok(await ev(()=>!!document.querySelector('.c2move')&&document.querySelectorAll('.c2d').length===7),'no summary');
  await click('[data-c2cat=Core]');await W(200);ok(await ev(()=>document.querySelectorAll('.c2row .gcard[data-c2g]').length===1),'filter failed');await click('[data-c2g]');await W(300);ok(await ev(()=>!!document.querySelector('[data-c2go]')),'no guided sheet');await click('[data-a=close]');
  ok(await ev(()=>_c2.GUIDED.every(g=>g.steps().every(s=>s[1]>0&&s[0]))),'bad guided steps')});
 await test('hands tab in add food sheet',async()=>{await click('[data-a=addfood]');await click('[data-a=ftab][data-t=hands]');await click('[data-a=handf][data-k=fist]');ok(await ev(()=>(dayRec(today()).items||[]).some(x=>x.n==='Fist of vegetables')),'fist not logged')});
 await test('set goal weight from progress',async()=>{await ev(()=>{ST().goal='';save()});await pg.goto(BASE+'#progress');await W(300);await click('[data-a=setgoal]');await pg.type('#sgW','181');await click('[data-a=sgsave]');ok(await ev(()=>num(ST().goal)===181&&!document.querySelector('.kgoal')),'goal not saved')});
 await test('ring explainer opens',async()=>{await pg.goto(BASE+'#today');await W(300);await click('.hero [data-a=gloss][data-k=day]');ok(await ev(()=>/two halves/i.test(document.getElementById('sheetBody').textContent)),'no explainer');await click('[data-a=close]')});
 await test('every glossary source exists',async()=>{const bad=await ev(()=>Object.values(GLOSS_SRC).flat().filter(k=>!SRC[k]));ok(!bad.length,bad.join(','))});

 await test('settings opens as a menu with sections',async()=>{await pg.goto(BASE+'#today');await W(200);await pg.goto(BASE+'#more');await W(300);ok(await pg.$('.mmenu'),'no menu');
  const vis=await ev(()=>[...document.querySelectorAll('#v-more > .card')].filter(c=>!c.hidden&&!c.classList.contains('mmenu')).length);ok(vis===0,vis+' cards visible on menu');
  await click('[data-a=msec][data-k=food]');ok(await ev(()=>document.querySelector('#v-more h1').textContent==='Food'),'section did not open');await click('.mback');ok(await pg.$('.mmenu'),'back failed')});
 await test('import a GPX run',async()=>{await pg.goto(BASE+'#cardio');await W(300);const n0=await ev(()=>Object.keys(S.runs).length);const inp=await pg.$('#gpxFile');await inp.uploadFile(require('path').join(__dirname,'fixtures','sample.gpx'));await W(800);
  const r=await ev(()=>Object.values(S.runs).find(x=>x.src==='gpx'));ok(r,'not imported');ok(r.type==='run','type '+(r&&r.type));ok(r.km>1.8&&r.km<2.2,'km '+(r&&r.km));ok(r.splits.length>=1,'no splits');ok(r.date==='2026-12-12','date '+r.date);
  await pg.keyboard.press('Escape');await ev(()=>closeSheet())});

 console.log('Programs and update notes');
 await test('every program uses real exercises and sources',async()=>{const bad=await ev(()=>{const o=[];for(const p of PROGRAMS){const D=progDays(p);if(!Object.keys(D).length)o.push(p.id+' no days');for(const d of Object.values(D))for(const r of d.ex){if(!EX[r[0]])o.push(p.id+' '+r[0]);if(!parseRange(r[2]))o.push(p.id+' range '+r[2])}
   for(const k of p.src||[])if(!SRC[k])o.push(p.id+' src '+k);if(!p.who||!p.how)o.push(p.id+' text')}return o});ok(!bad.length,bad.join(', '));ok(await ev(()=>PROGRAMS.length>=30),'too few')});
 await test('browse, filter and start a program',async()=>{await pg.goto(BASE+'#train');await W(300);await click('#v-train [data-a=progs]');ok(await ev(()=>{const n=document.querySelectorAll('.pcard').length;return n===10&&!!document.querySelector('.pmore')}),'list pages 10');await click('[data-a=pmore]');ok(await ev(()=>document.querySelectorAll('.pcard').length===20),'show more');
  await click('[data-a=pfwhere][data-k=none]');ok(await ev(()=>[...document.querySelectorAll('.pcard')].every(c=>{const p=PROGRAMS.find(x=>x.id===c.dataset.k);return p.equip==='bw'||p.equip==='bar'})),'filter');
  await click('[data-a=pfwhere][data-k=any]');await ev(()=>{PF.n=200;progSheet()});await click('[data-a=progopen][data-k=bw3]');ok(await ev(()=>document.querySelectorAll('.pday').length===3),'detail days');
  await click('[data-a=progstart]');await click('[data-a=progstart]');const r=await ev(()=>({t:ST().plan.tpl,e:S.profile.equip,n:tplName(ST().plan.tpl),ex:ST().plan.days.mon.ex[0]}));
  ok(r.t==='prog:bw3','tpl '+r.t);ok(r.e==='db','equip '+r.e);ok(r.n==='Bodyweight Foundation','name '+r.n);ok(r.ex.id==='squat_bw'&&r.ex.s===3,'ex '+JSON.stringify(r.ex))});
 await test('update notes show once for returning users',async()=>{await ev(()=>{localStorage.setItem('recomp.seenv','0.0.1');closeSheet();checkNotes()});await W(500);ok(await ev(()=>/What's new/.test($('sheetBody').textContent)),'no notes');
  await ev(()=>closeSheet());await W(300);await ev(()=>checkNotes());await W(300);ok(await ev(()=>!$('sheet').classList.contains('on')),'shown twice');ok(await ev(()=>localStorage.getItem('recomp.seenv')===VERSION),'not saved')});

 console.log('Polish');
 await test('focus mode logs a set and moves on',async()=>{await pg.goto(BASE+'#train');await W(300);await ev(()=>{const k=ORDER.find(d=>planDay(d));wDate=today();wDay=k;S.sessions={};renderTrain()});await W(200);
  await click('[data-a=focus]');ok(await pg.$('#fx'),'no focus');await ev(()=>{$('fxW').value='100';$('fxR').value='8'});await click('[data-a=fxdone]');await W(300);
  ok(await ev(()=>cur.ex[0].sets[0].d===1&&cur.ex[0].sets[0].w==='100'),'set not logged');await click('[data-a=fxnext]');ok(await ev(()=>FX.i===1),'next failed');await click('[data-a=fxclose]');ok(!(await pg.$('#fx')),'not closed');await ev(()=>closeSheet())});
 await test('delete food can be undone',async()=>{await pg.goto(BASE+'#food');await W(300);await ev(()=>{setDay(fDate,r=>r.items.push({n:'Test apple',q:'1',k:95,p:0,c:25,f:0,m:'Snack'}));renderFood()});
  const n=await ev(()=>dayRec(fDate).items.length);await ev(()=>document.querySelector('#v-food [data-a=delfood][data-i="'+(dayRec(fDate).items.length-1)+'"]').click());ok(await ev(()=>dayRec(fDate).items.length)===n-1,'not deleted');
  await click('#toast [data-a=undo]');ok(await ev(()=>dayRec(fDate).items.length)===n,'undo failed')});
 await test('program covers, privacy and evidence date render',async()=>{await ev(()=>progSheet());await W(400);const cv=await ev(()=>({svg:document.querySelectorAll('.pcov .pcover').length,all:document.querySelectorAll('.pcov').length}));ok(cv.svg>=1&&cv.svg<cv.all&&cv.all>=10,'covers not lazy '+JSON.stringify(cv));await ev(()=>{closeSheet();gloss('progs')});ok(await pg.$('.evchk'),'no evidence date');await ev(()=>closeSheet());
  await pg.goto(BASE+'#more');await W(300);await ev(()=>moreOpen('data'));ok(await ev(()=>!document.querySelector('.privacy').hidden),'privacy hidden')});

 await test('share studio opens, switches colour and size, and builds an image',async()=>{await pg.goto(BASE+'#progress');await W(300);await click('#v-progress [data-a=share]');ok(await pg.$('#shr .shcard'),'no card');
  await click('[data-a=shpal][data-k=ocean]');ok(await ev(()=>SHR.pal==='ocean'),'pal');await click('[data-a=shfmt][data-k=post]');ok(await pg.$('.shcard.post'),'post');
  const sz=await ev(async()=>{const f=await shImage();return f.size});ok(sz>20000,'image too small '+sz);await click('[data-a=shclose]');await W(300);ok(!(await pg.$('#shr')),'not closed')});

 await test('living Today, recap story and chart scrub',async()=>{await pg.goto(BASE+'#today');await W(300);ok(await ev(()=>document.querySelector('.coachline')?.textContent.length>10),'no coach line');
  await ev(()=>recapOpen());ok(await pg.$('#rcp .rcbig'),'no recap');for(let i=0;i<5;i++)await click('[data-a=rcnext]');ok(await pg.$('[data-a=rcshare]'),'no share slide');await click('[data-a=rcshare]');ok(await ev(()=>SHR&&SHR.kind==='month'),'month share');await click('[data-a=shclose]');await W(300);
  await pg.goto(BASE+'#progress');await W(400);ok(await ev(()=>!!document.querySelector('#v-progress .scrub')||!document.querySelector('#gChart circle')),'no scrub layer')});
 await test('PR shows a banner',async()=>{await ev(()=>{const e=cur&&cur.ex[0];if(e)prBanner(e,{w:'100',r:'5'})});ok(await ev(()=>!cur||document.getElementById('prb')?.classList.contains('on')),'no banner')});

 await test('program library has 75+ plans, all with real exercises and sources',async()=>{const r=await ev(()=>{const bad=[];PROGRAMS.forEach(p=>{(p.src||[]).forEach(s=>{if(!SRC[s])bad.push(p.id+':'+s)});Object.values(p.days||{}).forEach(d=>d.ex.forEach(e=>{if(!EX[e[0]])bad.push(p.id+':'+e[0])}))});return {n:PROGRAMS.length,bad,ids:new Set(PROGRAMS.map(p=>p.id)).size}});
  ok(r.n>=75,'only '+r.n);ok(r.ids===r.n,'duplicate ids');ok(!r.bad.length,'bad refs '+r.bad.join(','));await ev(()=>{progDetail('bone3')});ok(await ev(()=>/bone/i.test(document.getElementById('sheetBody').textContent)),'detail');await ev(()=>closeSheet())});

 console.log('Camera');
 await test('barcode scanner turns the camera off when closed',async()=>{await pg.goto(BASE+'#food');await W(300);
  await ev(()=>{window.BarcodeDetector=class{detect(){return Promise.resolve([])}};barcodeSheet()});await W(1500);
  ok(await ev(()=>{const v=$('bcV');return !!(v&&v.srcObject&&v.srcObject.getTracks().some(t=>t.readyState==='live'))}),'camera did not start');
  const tr=await ev(()=>{window._tr=$('bcV').srcObject.getTracks();return _tr.length});await ev(()=>closeSheet());await W(200);
  ok(await ev(()=>_tr.every(t=>t.readyState==='ended')),'camera still on after close');
  await ev(()=>barcodeSheet());await W(30);await ev(()=>closeSheet());await W(1500);ok(await ev(()=>!scan&&!($('bcV')&&$('bcV').srcObject)),'camera started after a fast close')});

 console.log('Premium');
 await test('no moving demo, Health paste applies, weekly review runs',async()=>{await ev(()=>{closeSheet();exInfoSheet(EX.squat.n)});await W(400);ok(!(await pg.$('#sheetBody .dmbox')),'moving demo should be gone');await ev(()=>closeSheet());
  const r=await ev(()=>{const x=healthParse('EVENFOLD steps=9123 weight=82.5 unit=kg sleep=444');return x});ok(r&&r.steps=='9123'&&r.weight=='82.5'&&r.sleep=='444','parse '+JSON.stringify(r));
  await ev(()=>weekOpen());ok(await pg.$('#rcp .rcbig'),'no week review');const b1=await ev(()=>{window._bb=document.querySelector('#rcp .b1');return 1});await click('[data-a=rcnext]');ok(await ev(()=>_bb===document.querySelector('#rcp .b1')),'background remounted');await ev(()=>recapClose())});
 await test('pro pack: check-in, custom exercise, plate picture, smart rest',async()=>{/* the check-in shows on plan days; open it so the test does not depend on the weekday */
  await ev(()=>{rdyCard.open=1});await pg.goto(BASE+'#today');await W(500);await ev(()=>{rdyCard.open=1;renderToday()});await W(200);
  ok(await pg.$('.rdyc'),'no check-in');await click('[data-a=rdyone]');await W(300);ok(await ev(()=>!!dayRec(today()).rdy),'check-in not saved');
  const r=await ev(()=>{ST().myEx=[{id:'my_t1',n:'Test cable fly',mus:'chest',t:'I',eq:'Cable',cue:''}];loadMyEx();return {ex:!!EX.my_t1,score:rdyScore(),svg:/<svg/.test(plateSVG([20,10],20)),rest:smartRest(90)}});
  ok(r.ex,'custom exercise not loaded');ok(r.score>=1&&r.score<=5,'score '+r.score);ok(r.svg,'no plate svg');ok(r.rest>=45,'rest '+r.rest);
  const hn=await ev(()=>{const n=Object.values(EX).map(e=>e.n).find(n=>histFor(n).length);if(n)exInfoSheet(n);return n||''});await W(500);if(hn)ok(await pg.$('#sheetBody .exstats'),'no history stats for '+hn);await ev(()=>closeSheet())});
 await test('pro pack 2: voice parsing, recipe, eating out, prep plan, zones, superset focus',async()=>{
  const r=await ev(()=>{const m=parseMeal('two eggs and a banana');const s1=parseSet('100 for 8'),s2=parseSet('8 reps at 60');return {m:m.map(x=>x.f&&x.f.n+'|'+x.amt),s1,s2}});
  ok(/Egg/.test(r.m[0])&&/\|2$/.test(r.m[0]),'eggs '+r.m[0]);ok(/Banana\|1/.test(r.m[1]),'banana '+r.m[1]);ok(r.s1.w=='100'&&r.s1.r=='8','set1');ok(r.s2.w=='60'&&r.s2.r=='8','set2');
  await pg.goto(BASE+'#food');await W(400);ok(await pg.$('#v-food [data-a=eatout]'),'no eating out');await click('#v-food [data-a=eatout]');await W(300);
  const n0=await ev(()=>dayRec(fDate).items.length);await click('#outR [data-a=outadd]');await W(300);ok(await ev(()=>dayRec(fDate).items.length)===n0+1,'eat out not logged');
  await ev(()=>{voiceFoodSheet('two eggs and a banana')});await W(300);await click('[data-a=vfadd]');await W(300);ok(await ev(()=>dayRec(fDate).items.length)===n0+3,'voice add');
  await ev(()=>{RCP={n:'Test chili',serv:2,items:[{f:allFoods().find(f=>/Chicken breast/.test(f.n)),amt:200}]};recipeSheet()});await W(300);await click('[data-a=rcsave]');await W(200);
  ok(await ev(()=>{const f=(ST().custom||[]).find(x=>x.n==='Test chili');return f&&f.k===165&&f.recipe}),'recipe per serving');
  await ev(()=>{ST().mealplan={mon:[{n:'Rice, white, cooked',u:'g',a:100,s:2,k:130,p:2.7,m:'Lunch'}],tue:[{n:'Rice, white, cooked',u:'g',a:100,s:2,k:130,p:2.7,m:'Lunch'}]};prepSheet()});await W(300);
  ok(await ev(()=>/Cook once/.test(document.getElementById('sheetBody').textContent)),'prep');await ev(()=>closeSheet());
  await ev(()=>{S.profile.age=30;ST().maxHR=undefined});await pg.goto(BASE+'#cardio');await W(400);ok(await ev(()=>/Max 187 bpm/.test(document.querySelector('.zcard')?.textContent||'')),'zones');
  await pg.goto(BASE+'#train');await W(400);const ss=await ev(()=>{if(!cur||cur.ex.length<2)return 'skip';cur.ex[0].ss=1;cur.ex[1].ss=0;cur.ex[0].sets.forEach(s=>s.d=0);cur.ex[1].sets.forEach(s=>s.d=0);persist();focusOpen(0);$('fxR').value=8;$('fxW').value=20;fxDone();return 'ok'});
  if(ss==='ok'){await W(800);ok(await ev(()=>FX&&FX.i===1),'superset did not advance');ok(await ev(()=>/Superset/.test(document.querySelector('#fx .eyebrow').textContent)),'no superset tag');await ev(()=>focusClose())}});
 await test('pro pack 3: start here, custom Today, explain numbers, offline badge, skeleton',async()=>{await ev(()=>{delete ST().pathDone;delete ST().todayLayout;save()});await pg.goto(BASE+'#today');await W(600);
  const hasPath=await ev(()=>!!document.querySelector('#v-today .pathc')||pathSteps().every(s=>s[1]));ok(hasPath,'no start here');
  await ev(()=>{const L=todayLayout();L.find(x=>x.k==='tip').on=false;ST().todayLayout=L;save();renderToday()});await W(200);ok(await ev(()=>!document.querySelector('#v-today > .tsecs .tip, #v-today > .tip')),'tip not hidden');
  ok(await pg.$('#v-today .tcust'),'no customise link');await click('#v-today .tcust');await W(300);ok(await pg.$('.tsl'),'no customise sheet');await ev(()=>{closeSheet();delete ST().todayLayout;save()});
  await pg.goto(BASE+'#food');await W(500);ok(await pg.$('#v-food .mac[data-a=explain]'),'macros not explainable');await click('#v-food .mac[data-a=explain]');await W(300);ok(await ev(()=>/lean mass/i.test(document.getElementById('sheetBody').textContent)),'protein explain');await ev(()=>closeSheet());
  await click('#v-food .ringwrap');await W(300);ok(await ev(()=>/Mifflin/.test(document.getElementById('sheetBody').textContent)),'kcal explain');await ev(()=>closeSheet());
  await pg.setOfflineMode(true);await W(400);ok(await pg.$('#netb'),'no offline badge');await pg.setOfflineMode(false);await W(600);
  await ev(()=>{closeSheet()});});
 await test('pro pack 4: calendar, year review, challenge link, plan link, holiday, badge share',async()=>{await pg.goto(BASE+'#progress');await W(400);
  await ev(()=>{ptab='strength';renderProgress()});await W(300);ok(await ev(()=>{const c=document.querySelector('.heatc');return c&&!c.hidden&&c.querySelectorAll('.heat i').length===140}),'no calendar');
  await click('[data-a=yearopen]');await W(500);ok(await ev(()=>RC&&RC.year&&document.getElementById('rcp')),'no year review');await ev(()=>recapClose());
  ok(await ev(()=>!!shData('year',String(new Date().getFullYear())).title),'year share data');
  const url=await ev(()=>{const c={t:'w',n:3,d:14,s:today()};return appURL()+'?ch='+b64e(c)});ok(await ev(u=>{const c=b64d(new URL(u).searchParams.get('ch'));return c.n===3&&c.t==='w'},url),'challenge roundtrip');
  await ev(()=>{chJoinSheet({t:'w',n:3,d:14,s:today()})});await W(200);await click('[data-a=chjoin]');await W(200);ok(await ev(()=>(ST().challenges||[]).length>=1),'not joined');
  await ev(()=>{ptab='habits';renderProgress()});await W(300);ok(await ev(()=>{const c=document.querySelector('.chlink');return c&&!c.hidden&&/Workouts|workouts/.test(c.textContent)}),'challenge card');
  const pl=await ev(()=>planToLink());ok(/\?plan=/.test(pl),'plan link');await ev(u=>{planPreview(new URL(u).searchParams.get('plan'))},pl);await W(400);ok(await ev(()=>document.getElementById('sheet').classList.contains('on')),'plan preview');await ev(()=>closeSheet());
  const k0=await ev(()=>tgt(today()).k);await ev(()=>{ST().holiday={from:addDays(today(),-1),to:addDays(today(),3)};save()});
  ok(await ev(()=>tgt(today()).k>=calcTargets(S.profile).maint-1),'holiday not maintenance');await pg.goto(BASE+'#today');await W(500);ok(await pg.$('#v-today .hol'),'no holiday card');
  await ev(()=>{delete ST().holiday;save()});ok(await ev(()=>tgt(today()).k)===k0,'targets not restored');
  await ev(()=>{const b=badgeList().find(x=>x.got);if(b){badgesSheet()}});await W(300);await ev(()=>closeSheet())});
 await test('pro pack 5: warm-up, calendar file, shift week, app lock, photo compare',async()=>{
  ok(await ev(()=>warmSteps('warm').length>=6&&warmSteps('cool').length>=4),'warm steps');
  const ics=await ev(()=>buildICS(planEvents(2,'18:00')));ok(/BEGIN:VCALENDAR/.test(ics)&&(/BEGIN:VEVENT/.test(ics)||!/VEVENT/.test(ics)),'ics');
  await pg.goto(BASE+'#train');await W(500);if(await pg.$('#v-train [data-a=focus]'))ok(await pg.$('#v-train [data-a=warmup]'),'no warm-up button');
  const sh=await ev(()=>{const before=JSON.stringify(ST().plan.days);shiftSheet();document.querySelectorAll('.shd').forEach(d=>d.classList.remove('on'));const free=[...document.querySelectorAll('.shd:not(.past)')];free.slice(0,2).forEach(d=>d.classList.add('on'));
   document.querySelector('[data-a=shsave]').click();const after=Object.keys(ST().plan.days);const ws=ST().weekShift;ws.mon=addDays(ws.mon,-7);shiftRestore();return {before,restored:JSON.stringify(ST().plan.days),n:after.length,free:free.length}});
  ok(sh.n===Math.min(2,sh.free,JSON.parse(sh.before)?Object.keys(JSON.parse(sh.before)).length:0),'shift days '+sh.n);ok(sh.before===sh.restored,'shift not restored');
  await ev(async()=>{localStorage.setItem(LOCKK,JSON.stringify({h:await sha('1234'),n:4}));lockShow()});await W(200);ok(await pg.$('#lockO'),'no lock');
  await ev(async()=>{for(const k of '1234')await lockKey(k)});await W(400);ok(!(await pg.$('#lockO')),'did not unlock');await ev(()=>localStorage.removeItem(LOCKK));
  await ev(async()=>{const px='data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';await idb.put({id:'t1',date:addDays(today(),-30),pose:'Front',img:px});await idb.put({id:'t2',date:today(),pose:'Front',img:px})});
  await ev(()=>{CMP=null;return photoCompare()});await W(400);ok(await pg.$('#cmpS'),'no compare slider');await ev(()=>closeSheet())});
 await test('languages: French and Spanish translate the interface',async()=>{await ev(()=>{S.settings.lang='fr';save()});await pg.goto(BASE+'#today');await pg.reload();await W(1500);
  ok(await ev(()=>/Accueil/.test(document.querySelector('.tabbar').textContent)),'tab bar not French');ok(await ev(()=>document.documentElement.lang==='fr'),'lang attr');
  await pg.goto(BASE+'#food');await W(600);ok(await ev(()=>/Petit-déjeuner/.test(document.getElementById('v-food').textContent)),'food not French');
  await ev(()=>{S.settings.lang='es';save()});await pg.reload();await W(1500);ok(await ev(()=>/Comida/.test(document.querySelector('.tabbar').textContent)),'tab bar not Spanish');
  await ev(()=>{S.settings.lang='en';save()});await pg.reload();await W(1200);ok(await ev(()=>/Today/.test(document.querySelector('.tabbar').textContent)),'not back to English')});
 await test('numbers count up to the right value',async()=>{await pg.goto(BASE+'#today');await W(1600);ok(await ev(()=>[...document.querySelectorAll('.kpi b,.ring-c b')].every(b=>!/NaN|undefined/.test(b.textContent))),'bad number')});

 console.log('Tour');
 await test('tour starts after setup and walks every step',async()=>{await onboard({tour:1});await W(1200);ok(await pg.$('#tBox'),'tour did not start');
  const n=await ev(()=>TOUR.length);for(let i=0;i<n;i++){await W(450);ok(await pg.$('#tBox'),'box missing at step '+(i+1));await click('[data-a=tournext]')}
  await W(300);ok(!(await pg.$('#tourO')),'overlay still open');ok(await ev(()=>localStorage.getItem('recomp.tour')==='done'),'not marked done')});
 await test('tour can be skipped and replayed from settings',async()=>{await pg.goto(BASE+'#more');await W(300);await click('[data-a=tourstart]');await W(400);ok(await pg.$('#tBox'),'no replay');
  await click('[data-a=tournext]');await W(450);await click('#tBox [data-a=tourskip]');await W(200);ok(!(await pg.$('#tourO')),'skip failed')});

 await b.close();server.close();
 const fails=results.filter(r=>!r[0]);console.log(`\n${results.length-fails.length} passed, ${fails.length} failed`);process.exit(fails.length?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
