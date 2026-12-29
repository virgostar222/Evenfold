'use strict';
const VERSION='1.33.2';
/* ================= helpers ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ymd(new Date());
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const nice=s=>parse(s).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const short=s=>parse(s).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const num=v=>{const x=parseFloat(v);return isFinite(x)?x:0};
const r1=x=>Math.round(x*10)/10;
const fmt=x=>Math.round(x).toLocaleString();
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const DAYKEYS=['sun','mon','tue','wed','thu','fri','sat'];
const ORDER=['mon','tue','wed','thu','fri','sat','sun'];
const DAYNAME={mon:'Mon',tue:'Tue',wed:'Wed',thu:'Thu',fri:'Fri',sat:'Sat',sun:'Sun'};
const mmss=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?h+':'+pad(m)+':'+pad(x):m+':'+pad(x)};
const monOf=d=>{const g=parse(d).getDay();return addDays(d,-((g+6)%7))};
function toast(t,ms=2400){const el=$('toast');el.innerHTML=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),ms)}
const buzz=ms=>{try{if(S.settings&&S.settings.haptics===false)return;navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

/* ================= storage ================= */
const LS='recomp.v1';
const blank=()=>({v:2,profile:null,settings:{},sessions:{},days:{},weighs:{},runs:{}});
let S=blank();
try{const raw=localStorage.getItem(LS);if(raw)S={...blank(),...JSON.parse(raw)}}catch(e){}
function save(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast('Storage is full. Export a backup and delete old photos.')}}
const ST=()=>S.settings;
const U=()=>(S.profile&&S.profile.unit)||'lb';
/* what the weight number means for an exercise: [short, long]. Labels only, logged numbers are never changed. */
function wHow(e){const x=(e&&e.id&&EX[e.id])||(e&&typeof EX_BY_NAME!=='undefined'&&EX_BY_NAME[e.n])||{},n=String((e&&e.n)||x.n||'').toLowerCase(),eq=x.eq||'';
 if(/single-arm|one-arm|single arm|one arm/.test(n))return['per arm','per arm'];
 if(/goblet|pullover|overhead dumbbell|dumbbell hip thrust|single-leg dumbbell/.test(n))return['1 DB','one dumbbell'];
 if(/smith or db|or machine|bar or|or db/.test(n))return null;
 if(eq==='db'||/dumbbell|\bdb\b/.test(n))return['each','per dumbbell'];
 if(/barbell|ez-bar|bench press|deadlift|t-bar|jm press|smith|overhead press/.test(n))return['total','total, with the bar'];
 if(/cable|machine|pulldown|pec deck|leg extension|leg curl|hamstring curl|abduction|adductor|face pull/.test(n))return['stack','on the stack'];
 return null}
const LEN=()=>ST().len||(U()==='kg'?'cm':'in');
// photos in IndexedDB
const idb=(()=>{let p;const open=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('recomp',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
 const tx=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('photos',mode);const st=t.objectStore('photos');const r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})};
 return{all:()=>tx('readonly',s=>s.getAll()),put:o=>tx('readwrite',s=>s.put(o)),del:id=>tx('readwrite',s=>s.delete(id)),clear:()=>tx('readwrite',s=>s.clear())}})();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

/* ================= theme ================= */
const ACCENTS={mono:['#f5f5f7','Mono'],red:['#ff3b47','Red'],orange:['#ff7a1a','Ember'],pink:['#ff3d8b','Pink'],violet:['#9b6bff','Violet'],blue:['#3d8bff','Blue'],teal:['#14c8b4','Teal']};
const LOGO=`<svg class="logo-mark" aria-hidden="true" viewBox="0 0 114 100" xmlns:c2pa="http://c2pa.org/manifest"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z" fill="currentColor"/><metadata><c2pa:manifest>AAAWgmp1bWIAAAAeanVtZGMycGEAEQAQgAAAqgA4m3EDYzJwYQAAABZcanVtYgAAAEdqdW1kYzJtYQARABCAAACqADibcQN1cm46YzJwYTpmZGUyMmZhNS1kYmRmLTQ5MjItYjk3Ny1mZWY0YTQ3MzI5ZTgAAAADl2p1bWIAAAApanVtZGMyYXMAEQAQgAAAqgA4m3EDYzJwYS5hc3NlcnRpb25zAAAAALxqdW1iAAAARGp1bWRjYm9yABEAEIAAAKoAOJtxE2MycGEuaW5ncmVkaWVudC52MwAAAAAYYzJzaKOu23UVV0apqq6iW3qYq14AAABwY2JvcqNpZGM6Zm9ybWF0bWltYWdlL3N2Zyt4bWxqaW5zdGFuY2VJRHgseG1wOmlpZDo2NDk0YzM1Mi0wNmJkLTRlODYtYWE5Ny0zZDhhNGI4ZDUyNmRscmVsYXRpb25zaGlwaHBhcmVudE9mAAAB4mp1bWIAAABBanVtZGNib3IAEQAQgAAAqgA4m3ETYzJwYS5hY3Rpb25zLnYyAAAAABhjMnNodw6LVS14idQdRcqg6m2EVwAAAZljYm9yomdhY3Rpb25zgqJmYWN0aW9ua2MycGEub3BlbmVkanBhcmFtZXRlcnOha2luZ3JlZGllbnRzgaJjdXJseC1zZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmluZ3JlZGllbnQudjNkaGFzaFggBobwmleKyKK0JNvhN1yqEardjKAGhmXoK/Hi8KUn5LSkZmFjdGlvbngdY29tLmFudGhyb3BpYy5jbGF1ZGUucHJvdmlkZWRqcGFyYW1ldGVyc6F4H2NvbS5hbnRocm9waWMub3JpZ2luLWNvbmZpZGVuY2VndW5rbm93bmtkZXNjcmlwdGlvbnhmQ2xhdWRlIHByb3ZpZGVkIHRoaXMgZmlsZSBhdCB0aGUgcmVxdWVzdCBvZiBhIHVzZXIgYW5kIG1heSBoYXZlIGNyZWF0ZWQgb3IgbW9kaWZpZWQgdGhlIGZpbGUgY29udGVudHMubXNvZnR3YXJlQWdlbnShZG5hbWVmQ2xhdWRlcmFsbEFjdGlvbnNJbmNsdWRlZPUAAADIanVtYgAAAEBqdW1kY2JvcgARABCAAACqADibcRNjMnBhLmhhc2guZGF0YQAAAAAYYzJzaGwGXAPgbIrvRuycwcxw+30AAACAY2JvcqVjYWxnZnNoYTI1NmNwYWRMAAAAAAAAAAAAAAAAZGhhc2hYIPRZNf/VBCawOf7xO4blotHSWabwua7rScqbQwqOEBQgZG5hbWVuanVtYmYgbWFuaWZlc3RqZXhjbHVzaW9uc4GiZXN0YXJ0GQEnZmxlbmd0aBkeBAAAAj5qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACD2Nib3KlY2FsZ2ZzaGEyNTZpc2lnbmF0dXJleE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOmZkZTIyZmE1LWRiZGYtNDkyMi1iOTc3LWZlZjRhNDczMjllOC9jMnBhLnNpZ25hdHVyZWppbnN0YW5jZUlEeCx4bXA6aWlkOmM2NGY2Nzg2LTNjMzAtNGNjMy1iYTQ1LTI3MmJlNzIxNGZlNXJjcmVhdGVkX2Fzc2VydGlvbnODomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCAGhvCaV4rIorQk2+E3XKoRqt2MoAaGZegr8eLwpSfktKJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFgg0irrSgWo3kDdNUah+GdM/rNLMZjIN3smSk8dqxRS56+iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggNhEeaYulIYeEJ8NcG+R1DNql6kayCSzl3MxLjHHWdx10Y2xhaW1fZ2VuZXJhdG9yX2luZm+jZG5hbWVvQW50aHJvcGljIEZpbGVzZ3ZlcnNpb25lMS4wLjBrc3BlY1ZlcnNpb25lMi40LjAAABA4anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAABAIY2JvctKEWQISogEmGCFZAgowggIGMIIBjaADAgECAhRA5aAK7sI50L64g/oGQgU9Z1UTADAKBggqhkjOPQQDAzBJMRcwFQYDVQQKEw5BbnRocm9waWMsIFBCQzEuMCwGA1UEAxMlQW50aHJvcGljIENvbnRlbnQgQ3JlZGVudGlhbHMgUm9vdCBDQTAeFw0yNjA4MDcxODQzNTZaFw0yODA4MDYxOTQzNTZaMEQxFzAVBgNVBAoTDkFudGhyb3BpYywgUEJDMSkwJwYDVQQDEyBBbnRocm9waWMgQ2xhdWRlIENvbnRlbnQgU2lnbmluZzBZMBMGByqGSM49AgEGCCqGSM49AwEHA0IABJh6CmvLUBgFFNU0vUKlOVtE6djd17L5SuwX0LemFisBM3dkd/3cyjxFA3Qo5S46fX0/ihY0VZ7mfb9KF703t5OjWDBWMA4GA1UdDwEB/wQEAwIHgDAVBgNVHSUEDjAMBgorBgEEAYPoXgIBMAwGA1UdEwEB/wQCMAAwHwYDVR0jBBgwFoAUzlHiBIFOZFsj+OPEz5o+nMHXXMIwCgYIKoZIzj0EAwMDZwAwZAIwMXMdFJ4BetLLVY7ORuE9noqbbAZOZn/aArXyTwFAZfKrPzxF2vPoJNf1+UCdg1XGAjBwX1zd9WGqYkqmL5SFqw1QySjr1zJfpJM9+1rdDwSPLMOPOjKuiXjoU/pUUeG9RwmhY3BhZFkNngAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQBauLehaR4rOSo15dWxLkzJ8kCq0Ln7V5v+gMgTMtOd1uM93RZ4qfWDiqt9rSbHlKoZAXhul68E9rXs/DNwTiQ4=</c2pa:manifest></metadata></svg>`;
const WORDMARK=`<svg class="wordmark" aria-label="Evenfold" role="img" viewBox="-20 -760 5080 980" fill="currentColor"><g transform="translate(0 -720) scale(7.2)"><path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round"/><path d="M64 0 A50 50 0 0 1 64 100 Z"/></g><g transform="translate(980 0)"><path transform="translate(0.0 0) scale(1 -1)" d="M67.5 0V706H225V0ZM188 0V135.5H575V0ZM188 294.5V426H539.5V294.5ZM188 570.5V706H569.5V570.5Z"/><path transform="translate(605.0 0) scale(1 -1)" d="M206.5 0 0.5 486H165.5L305.5 81H234L374 486H536L330 0Z"/><path transform="translate(1132.0 0) scale(1 -1)" d="M293.5 -11Q214.5 -11 153.25 21.5Q92 54 57.0 111.75Q22 169.5 22 243Q22 316 56.25 373.25Q90.5 430.5 149.75 463.75Q209 497 282.5 497Q354.5 497 409.75 465.75Q465 434.5 496.5 379.5Q528 324.5 528 254Q528 240.5 526.5 226.0Q525 211.5 521 193L102 191.5V296.5L456 298L390 253.5Q389 295.5 376.75 323.25Q364.5 351 341.25 365.5Q318 380 283.5 380Q247.5 380 221.0 363.5Q194.5 347 180.25 316.75Q166 286.5 166 244Q166 201 181.25 170.25Q196.5 139.5 225.0 123.25Q253.5 107 293 107Q329 107 358.0 119.25Q387 131.5 409 156.5L493 72.5Q457 31 406.0 10.0Q355 -11 293.5 -11Z"/><path transform="translate(1670.0 0) scale(1 -1)" d="M375 0V276.5Q375 315 351.5 338.25Q328 361.5 291.6224489795918 361.5Q266.8724489795918 361.5 247.6862244897959 351.0Q228.5 340.5 217.75 321.25Q207 302 207 276.5L147.5 305.5Q147.5 363 172.75 405.75Q198 448.5 242.44796954314722 472.25Q286.89593908629445 496 343.1979695431472 496Q396.5 496 438.25 470.5Q480 445 504.0 403.0Q528 361 528 311V0ZM54 0V486H207V0Z"/><path transform="translate(2232.0 0) scale(1 -1)" d="M116 0V527.5Q116 587 142.25 634.25Q168.5 681.5 216.75 709.25Q265 737 331 737Q381 737 418.25 720.5Q455.5 704 483.5 675L387.5 579Q378 589 365.5 594.25Q353 599.5 336 599.5Q304.5 599.5 286.75 581.75Q269 564 269 532.5V0ZM8.5 356V486H409V356Z"/><path transform="translate(2658.0 0) scale(1 -1)" d="M288 -11Q212.5 -11 152.25 22.5Q92 56 57.0 114.0Q22 172 22 244Q22 316 56.75 373.0Q91.5 430 151.75 463.5Q212 497 287.5 497Q363.5 497 423.5 463.75Q483.5 430.5 518.5 373.25Q553.5 316 553.5 244Q553.5 172 518.75 114.0Q484 56 424.0 22.5Q364 -11 288 -11ZM287.5 128Q320.5 128 345.5 142.5Q370.5 157 384.25 183.25Q398 209.5 398 243.5Q398 277.5 383.75 303.25Q369.5 329 345.0 343.5Q320.5 358 287.5 358Q255.5 358 230.5 343.25Q205.5 328.5 191.5 302.75Q177.5 277 177.5 243Q177.5 209.5 191.5 183.25Q205.5 157 230.5 142.5Q255.5 128 287.5 128Z"/><path transform="translate(3224.0 0) scale(1 -1)" d="M54 0V726H207V0Z"/><path transform="translate(3475.0 0) scale(1 -1)" d="M261 -10Q192 -10 138.52607361963192 22.986842105263158Q85.0521472392638 55.973684210526315 54.5260736196319 112.98684210526315Q24 170 24 242.60569105691056Q24 315.7276422764228 54.5 372.8638211382114Q85 430 138.40384615384616 463.0Q191.80769230769232 496 261 496Q310.5 496 351.25 477.0Q392 458 418.25 424.5Q444.5 391 448 348V143Q444.5 100 418.5 65.25Q392.5 30.5 351.5 10.25Q310.5 -10 261 -10ZM288 128Q321 128 345.1930147058823 142.58221476510067Q369.3860294117647 157.16442953020135 383.1930147058823 183.08221476510067Q397 209 397 243Q397 277.1933962264151 383.3949275362319 302.79952830188677Q369.78985507246375 328.40566037735846 345.3949275362319 343.20283018867923Q321 358 288.75 358Q256.5 358 232.0387323943662 343.15876777251185Q207.57746478873239 328.3175355450237 193.2887323943662 302.38388625592415Q179 276.45023696682466 179 243Q179 209.5 192.95935960591135 183.51999999999998Q206.91871921182266 157.54 231.82758620689657 142.76999999999998Q256.73645320197045 128 288 128ZM541 0H390.5V130.5L413.5 249L388 366.5V726H541Z"/></g></svg>`;
function themeMode(){const t=(S.settings&&S.settings.theme)||'dark';return t==='auto'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):t}
function accentVars(hex,mode){let [h,sat,l]=hexHsl(hex);if(mode==='light'&&l>.48)l=.48;if(mode!=='light'&&l<.5)l=.5;
 const c=hslHex(h,sat,l),c2=hslHex(h,sat,mode==='light'?Math.max(0,l-.08):Math.min(.85,l+.12));const [r,g,b]=hexRgb(c);
 const lum=(.2126*r+.7152*g+.0722*b)/255;return{'--red':c,'--red2':c2,'--redbg':`rgba(${r},${g},${b},${mode==='light'?.11:.16})`,'--onred':lum>.6?'#000':'#fff'}}
function hexRgb(h){h=h.replace('#','');if(h.length===3)h=h.split('').map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function hexHsl(hex){let [r,g,b]=hexRgb(hex).map(x=>x/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60}return[h,s,l]}
function hslHex(h,s,l){const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return '#'+[f(0),f(8),f(4)].map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join('')}
function applyTheme(){const r=document.documentElement,m=themeMode();r.dataset.theme=m;const a=(S.settings&&S.settings.accent)||'mono';
 const custom=a[0]==='#'?a:(ACCENTS[a]&&a!=='mono'?ACCENTS[a][0]:null);r.dataset.accent=custom?'custom':'mono';
 ['--red','--red2','--redbg','--onred'].forEach(k=>r.style.removeProperty(k));let vars=null;if(custom){vars=accentVars(custom,m);for(const k in vars)r.style.setProperty(k,vars[k])}
 const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content=m==='light'?'#f2f2f7':'#0a0a0b';
 const sf=$('statusfill');if(sf)sf.classList.toggle('on',!!(matchMedia('(display-mode: standalone)').matches||navigator.standalone));
 try{localStorage.setItem('recomp.theme',JSON.stringify({t:m,a:r.dataset.accent,v:vars}))}catch(e){}}
matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{if(ST().theme==='auto')applyTheme()});

/* ================= icons (original minimal line icons, 24px grid) */
const ICP={
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 lift:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
 up:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
 down:'<path d="M3 7l6 6 4-4 8 8M15 17h6v-6"/>',
 run:'<path d="M2 19h17.5a2.5 2.5 0 0 0 0-5c-3 0-5.5-1.2-7.5-3.2L9.5 8 6.5 10 3.5 7.5 2 9z"/><path d="M9.5 8l-1.8 2.5M12 10.8l-1.8 2M2 15.5h5"/>',
 walk:'<path d="M7.5 3.5c1.6 0 2.4 1.9 2.4 4.1 0 1.9-.8 3.4-2.4 3.4S5.1 9.5 5.1 7.6c0-2.2.8-4.1 2.4-4.1z"/><path d="M6 14h3v1.3a1.5 1.5 0 0 1-3 0z"/><path d="M16.5 7.5c1.6 0 2.4 1.9 2.4 4.1 0 1.9-.8 3.4-2.4 3.4s-2.4-1.5-2.4-3.4c0-2.2.8-4.1 2.4-4.1z"/><path d="M15 18h3v1.3a1.5 1.5 0 0 1-3 0z"/>',
 ride:'<circle cx="6" cy="17" r="3.5"/><circle cx="18" cy="17" r="3.5"/><path d="M6 17l4-8h5l3 8M10 9l3 8M13 5h3"/>',
 hike:'<path d="M3 20l6-10 4 6 3-4 5 8z"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 share:'<path d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
 save:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
 spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',
 bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
 cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6"/>',
 route:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
 egg:'<path d="M12 3c-4 0-7 6-7 10a7 7 0 0 0 14 0c0-4-3-10-7-10z"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 star:'<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
 play:'<path d="M7 4.5v15l12-7.5z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
 clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
 more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
 dot:'<circle cx="12" cy="12" r="5"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
 scale:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9a5 5 0 0 1 7 0l-2 2.5h-3z"/>',
 up2:'<path d="M6 15l6-6 6 6"/>',
 down2:'<path d="M6 9l6 6 6-6"/>',
 chevl:'<path d="M15 5l-7 7 7 7"/>',
 copy:'<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
 barcode:'<path d="M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12"/>',
 cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/><path d="M3 4h2.5l2.2 11h10.6l2-8H6.4"/>',
 bug:'<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8v12M7 13H3M21 13h-4M8 9L5 6M16 9l3-3M8 18l-3 2M16 18l3 2M9.5 6a2.5 2.5 0 0 1 5 0"/>',
 chev:'<path d="M9 5l7 7-7 7"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>'
};
const FILLED={star:1,play:1,stop:1,bolt:1,walk:1,hike:1,run:1,tag:1};
/* solid versions used for buttons and menus (fill + soft stroke) */
const ICS={
 look:'<circle cx="12" cy="12" r="8.5" fill="none"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" stroke="none"/>',
 user:'<circle cx="12" cy="7.8" r="4.3"/><path d="M3.8 20.5a8.2 8.2 0 0 1 16.4 0z"/>',
 lift:'<g stroke="none"><rect x="4.9" y="5" width="3.6" height="14" rx="1.3"/><rect x="15.5" y="5" width="3.6" height="14" rx="1.3"/><rect x="1.8" y="8.3" width="2.4" height="7.4" rx="1"/><rect x="19.8" y="8.3" width="2.4" height="7.4" rx="1"/><rect x="8" y="10.7" width="8" height="2.6" rx=".6"/></g>',
 food:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" fill="none"/><path d="M17 21V3c-2.5 1-4 3.5-4 7v3h4"/>',
 bell:'<path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6z"/><path d="M10 19.5a2 2 0 0 0 4 0" fill="none"/>',
 tray:'<path d="M4 14h4l2 2h4l2-2h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 3v9M8.5 8.5 12 12l3.5-3.5" fill="none"/>',
 book:'<path d="M3 5.5c3-1 6-.8 8.2 1V20c-2.2-1.6-5.2-1.8-8.2-.8zM21 5.5c-3-1-6-.8-8.2 1V20c2.2-1.6 5.2-1.8 8.2-.8z"/>',
 ride:'<circle cx="6" cy="17" r="3.5" fill="none" stroke-width="2.6"/><circle cx="18" cy="17" r="3.5" fill="none" stroke-width="2.6"/><path d="M6 17l4-8h5l3 8M10 9l3 8M13 5h3" fill="none" stroke-width="2.4"/>',
 cal:'<path d="M3.5 9.5V7.5A2.5 2.5 0 0 1 6 5h12a2.5 2.5 0 0 1 2.5 2.5v2z"/><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" fill="none"/><path d="M8 3v4M16 3v4" fill="none"/>',
 spark:'<path d="M11 3c.7 4.6 2.9 6.8 7.5 7.5-4.6.7-6.8 2.9-7.5 7.5-.7-4.6-2.9-6.8-7.5-7.5C8.1 9.8 10.3 7.6 11 3z"/><path d="M18.5 15.5c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z"/>',
 save:'<path d="M4 14h4l2 2h4l2-2h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M12 3v9M8.5 8.5 12 12l3.5-3.5" fill="none"/>',
 route:'<circle cx="6" cy="18" r="2.8"/><circle cx="18" cy="6" r="2.8"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" fill="none"/>',
 clock:'<circle cx="12" cy="13" r="8.2"/><path d="M12 9v4l2.5 2.5" fill="none" stroke="var(--card2)" stroke-width="2"/><path d="M9.5 2.5h5" fill="none"/>',
 egg:'<path d="M12 3c-4 0-7 6-7 10a7 7 0 0 0 14 0c0-4-3-10-7-10z"/>',
 cup:'<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8" fill="none"/>'};
function ic(n,o={}){if(ICS[n]&&!o.line)return `<svg class="ic ${o.c||''}" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="${o.w||1.6}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICS[n]}</svg>`;const f=o.fill||(FILLED[n]&&o.solid!==false);return `<svg class="ic ${o.c||''}" viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="${o.w||2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n]}</svg>`}
/* ================= targets ================= */
function calcTargets(P){
 const lb=P.unit==='kg'?P.weight*2.2046:P.weight, kg=lb/2.2046, cm=P.heightCm, mw=P.sex==='f'?0:P.sex==='x'?.5:1, male=mw>=.5;
 const bmi=kg/((cm/100)**2);
 const bfEst=clamp(1.2*bmi+0.23*P.age-10.8*mw-5.4,15-7*mw,55);
 const bf=P.bf?num(P.bf):bfEst;
 const lbmKg=kg*(1-bf/100);
 const mif=10*kg+6.25*cm-5*P.age+(-161+166*mw);
 const bmr=P.bf?(mif+370+21.6*lbmKg)/2:mif;
 const factor={sit:1.35,feet:1.5,phys:1.7}[P.activity||'sit']+0.025*(P.days||3);
 const maint=Math.round(bmr*factor/50)*50;
 let k=maint;
 if(P.goal==='lose')k=maint-Math.min(750,Math.max(300,maint*.2));
 else if(P.goal==='recomp')k=maint-Math.min(400,maint*.12);
 else if(P.goal==='build')k=maint+250;
 const floor=Math.max(Math.round(bmr/50)*50,1200+300*mw);
 k=Math.max(floor,Math.round(k/50)*50);
 const ramp=(P.goal==='lose'||P.goal==='recomp')&&(P.exp==='new'||P.exp==='back')?Math.round((maint+k)/2/50)*50:null;
 const p=Math.round(lbmKg*2.2046*(P.goal==='lose'||P.goal==='recomp'?1.1:1.0)/5)*5;
 const fatPct={bal:.3,low:.4,high:.22}[P.diet||'bal'];
 return{maint,k,ramp,p,fatPct,floor,max:P.goal==='build'?maint+500:maint,bf:Math.round(bf),bfEst:!P.bf,lbm:lbmKg};
}
function macrosFor(k){const st=ST(),p=st.p||150;let f=Math.round(k*(st.fatPct||.3)/9);let c=Math.round((k-p*4-f*9)/4);if(c<40){c=40;f=Math.round((k-p*4-c*4)/9)}return{k,p,c,f}}
const weekOf=date=>Math.floor((parse(date)-parse(ST().start||today()))/864e5/7)+1;
const weekMon=w=>addDays(ST().start,(w-1)*7);
function weighList(){return Object.values(S.weighs).filter(x=>num(x.w)).sort((a,b)=>a.id<b.id?-1:1)}
function avg7(list,date){const from=addDays(date,-6);const xs=list.filter(x=>x.id>=from&&x.id<=date).map(x=>num(x.w));return xs.length?xs.reduce((a,b)=>a+b)/xs.length:null}
const e1rm=(w,r)=>w*(1+r/30);
function liftTrend(w){
 const best=wk=>{const from=weekMon(wk),to=addDays(from,6),m={};
  Object.values(S.sessions).forEach(s=>{if(s.date<from||s.date>to)return;(s.ex||[]).forEach(e=>{if(!e.c)return;
   const b=Math.max(0,...e.sets.filter(x=>!x.wu&&num(x.w)&&num(x.r)).map(x=>e1rm(num(x.w),num(x.r))));if(b)m[e.n]=Math.max(m[e.n]||0,b)})});return m};
 const a=best(w-2),b=best(w-1);let up=0,down=0;for(const n in b)if(a[n]){if(b[n]<a[n]*.97)down++;else if(b[n]>a[n])up++}return{up,down}}
function autoPlan(upto){
 const st=ST(),goal=(S.profile&&S.profile.goal)||'recomp',log=[],list=weighList();
 const wa=Object.values(S.weighs).filter(x=>x.waist).sort((a,b)=>a.id<b.id?-1:1);
 const cnt=(a,b)=>list.filter(x=>x.id>=a&&x.id<=b).length;
 const base=st.base||st.k||2000,ramp=st.ramp,floor=st.floor||1500,max=st.max||base+500;
 let k=ramp||base;
 for(let w=1;w<=Math.max(1,upto);w++){
  let why='',nk=k;
  if(w<=2&&ramp){nk=ramp;why='Easy start: a smaller deficit for your first two weeks while your body gets used to training.'}
  else if(w===3&&ramp){nk=base;why='Planned step down to your main target now that training feels normal. Protein stays the same.'}
  else if(w<=2){nk=base;why='Your starting target. It will adjust from your weigh-ins after two weeks.'}
  else{
   const end=addDays(weekMon(w),-1);
   const ok=cnt(addDays(end,-6),end)>=4&&cnt(addDays(end,-13),addDays(end,-7))>=4;
   const cur=avg7(list,end);
   const rate=ok?avg7(list,addDays(end,-7))-cur:null;
   const two=ok&&cnt(addDays(end,-20),addDays(end,-14))>=3?avg7(list,addDays(end,-14))-cur:null;
   const pct=x=>cur?x/cur*100:0;
   const wNow=wa.filter(x=>x.id<=end).pop(),wOld=wa.filter(x=>x.id<=addDays(end,-14)).pop();
   const waistDown=!!(wNow&&wOld&&num(wNow.waist)<num(wOld.waist)-(LEN()==='cm'?.5:.2));
   const lt=liftTrend(w);const u=U();
   if(goal==='build'){
    if(two!=null&&pct(-two)<.2*2){nk=Math.min(max,k+100);why=`Weight barely moved in two weeks, so a small bump to keep building.`}
    else if(rate!=null&&pct(-rate)>.5){nk=Math.max(st.maint||base,k-100);why=`You gained ${r1(-rate)} ${u} last week, a bit fast, so a small trim to limit fat gain.`}
    else why=rate==null?'Not enough weigh-ins to judge (4+ in each of the last two weeks), so no change.':'On track, no change.';
   }else if(goal==='maintain'){
    if(two!=null&&pct(Math.abs(two))>1){nk=two>0?Math.min(max,k+100):Math.max(floor,k-100);why=`Weight moved ${r1(Math.abs(two))} ${u} in two weeks, so a small correction.`}
    else why=rate==null?'Not enough weigh-ins to judge, so no change.':'Weight is steady. No change.';
   }else{
    if(lt.down>=2&&lt.down>lt.up){nk=Math.min(max,k+150);why=`Your lifts dropped on ${lt.down} exercises last week, so calories go up to protect your muscle.`}
    else if(rate!=null&&pct(rate)>1){nk=Math.min(max,k+150);why=`You lost ${r1(rate)} ${u} last week, faster than 1% of your weight, so calories go up to protect your muscle.`}
    else if(two!=null&&pct(two)<.25&&!waistDown){nk=Math.max(floor,k-100);why=nk<k?`Weight was about flat for two weeks and your waist isn't shrinking, so a small cut.`:'Weight was flat for two weeks but you are at your calorie floor. Add about 2,000 daily steps instead.'}
    else if(rate==null)why='Not enough weigh-ins to judge (4+ in each of the last two weeks), so no change.';
    else why=`${rate>=0?'Down':'Up'} ${r1(Math.abs(rate))} ${u} last week${waistDown?' and your waist is shrinking':''}. On track, no change.`;
   }
  }
  log.push({w,mon:weekMon(w),k:nk,ch:nk-k,why});k=nk}
 return log}
function tgt(date){const st=ST();if(st.auto===false)return{k:st.k,p:st.p,c:st.c,f:st.f};const w=weekOf(date);if(w<1)return macrosFor(st.ramp||st.base||st.k);const L=autoPlan(w);return macrosFor(L[L.length-1].k)}

/* ================= plan ================= */
function buildPlan(days,equip,custom){
 if(days==='custom'&&custom&&custom.days)return{tpl:'custom',equip,days:JSON.parse(JSON.stringify(custom.days))};
 const t=TEMPLATES[days]||TEMPLATES[3],plan={tpl:days,equip,days:{}};
 for(const [dk,key] of Object.entries(t.days)){const D=DAYS[key];
  plan.days[dk]={name:D.name,focus:D.focus,fin:D.fin||'',ex:D.ex.map(([g,d,s,r])=>{const id=equip==='db'?d:g;return id?{id,s,r}:null}).filter(Boolean)}}
 return plan}
const planDay=k=>(ST().plan&&ST().plan.days[k])||null;
function phase(w){
 const easy=S.profile&&(S.profile.exp==='new'||S.profile.exp==='back');
 if(w<1)return{sets:n=>2,block:'A',txt:'Your plan starts '+nice(ST().start)+'. Practice session: 2 easy sets, stop with 3 good reps left.'};
 if(easy&&w<=2)return{sets:()=>2,block:'A',ramp:1,txt:'Week '+w+', easy start: 2 sets of each, stop with 3 reps left (RIR 3). Focus on form.'};
 if(w<=4)return{sets:n=>n,block:'A',txt:'Week '+w+': full sets, stop 2 reps short (RIR 2). Log every weight and rep.'};
 if(w<=8)return{sets:n=>n,block:'A',txt:'Week '+w+': RIR 1–2 on big lifts, take the last set of isolation moves close to failure.'};
 if(w===9)return{sets:n=>Math.ceil(n/2),block:'A',deload:1,txt:'Week 9, deload: half the sets, same weights, RIR 3–4. New exercise variations start next week.'};
 if(w<=17)return{sets:n=>n,block:'B',txt:'Week '+w+', block B: new exercise variations, RIR 1–2.'};
 if(w===18)return{sets:n=>Math.ceil(n/2),block:'B',deload:1,txt:'Week 18, deload: half the sets, same weights. Then start a fresh block.'};
 const cyc=(w-19)%9;return{sets:n=>cyc===8?Math.ceil(n/2):n,block:Math.floor((w-19)/9)%2?'B':'A',deload:cyc===8,txt:'Week '+w+(cyc===8?': deload week, half the sets.':': keep progressing. Add a rep or a little weight each week.')};
}
const exInfo=n=>EX_BY_NAME[n]||null;
function muscleOf(n){const e=exInfo(n);if(e)return e.m;n=n.toLowerCase();
 const R=[[/calf/,'Calves'],[/leg curl|hamstring|romanian|rdl|deadlift/,'Hamstrings'],[/hip thrust|glute|kickback|abduct|bulgarian/,'Glutes'],[/squat|leg press|extension(?!.*tricep)|lunge/,'Quads'],[/crunch|leg raise|plank|ab |core|sit-up/,'Abs'],
  [/lateral|shoulder|overhead press|face pull|rear delt/,'Shoulders'],[/tricep|dip|pushdown|skull/,'Triceps'],[/curl/,'Biceps'],[/bench|chest|fly|push-up|pec/,'Chest'],[/pull|row|lat|chin|shrug/,'Back']];
 for(const [re,m] of R)if(re.test(n))return m;return'Other'}
const LOWER=['Quads','Hamstrings','Glutes','Calves','Adductors'];
const SECONDARY={Chest:['Triceps','Shoulders'],Back:['Biceps'],Shoulders:['Triceps'],Quads:['Glutes'],Hamstrings:['Glutes'],Glutes:['Hamstrings']};

/* ================= routing ================= */
const VIEWS=['today','train','cardio','food','progress','more','profile'];
let view='today';
function route(){const h=location.hash.slice(1);view=VIEWS.includes(h)?h:(S.settings&&S.settings.home&&VIEWS.includes(S.settings.home)?S.settings.home:'today');
 document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+view));
 document.querySelectorAll('.tabbar a').forEach(a=>a.classList.toggle('on',a.dataset.v===view));
 render();scrollTo(0,0);motionEnter()}
/* entrance motion: only when a screen opens, so re-renders stay calm */
function motionEnter(){const v=$('v-'+view);if(!v)return;v.classList.remove('enter');void v.offsetWidth;
 v.querySelectorAll('.card').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,7)));v.classList.add('enter');clearTimeout(motionEnter.t);motionEnter.t=setTimeout(()=>v.classList.remove('enter'),900)}
function render(){$('tabbar').style.display=S.profile?'':'none';if(!S.profile){renderOnboarding();return}
 $('ob').style.display='none';$('main').style.display='';
 ({today:renderToday,train:renderTrain,cardio:renderCardio,food:renderFood,progress:renderProgress,more:renderMore,profile:()=>renderProfile()})[view]()}
addEventListener('hashchange',route);

/* ================= sheet ================= */
function sheet(title,html,onopen){const _sh=$('sheet'),_t=$('sheetTitle'),_open=_sh.classList.contains('on');_sh.classList.toggle('re',_open&&!!_t&&_t.textContent===String(title));_sh.classList.toggle('swap',_open&&!(_t&&_t.textContent===String(title)));$('sheetBody').innerHTML=`<div class="grab"></div><div class="sh"><h2 id="sheetTitle" tabindex="-1">${esc(title)}</h2><button class="icon-btn" data-a="close" aria-label="Close">${ic('x')}</button></div>`+html;
 $('sheet').classList.add('on');$('scrim').classList.add('on');document.body.style.overflow='hidden';onopen&&onopen()}
function closeSheet(){$('sheet').classList.remove('on','re','swap');$('scrim').classList.remove('on');document.body.style.overflow=''}
function gloss(k){let g=GLOSS[k];if(g&&!Array.isArray(g))g=[g.t,g.b];if(g)sheet(g[0],`<p class="art">${g[1]}</p>${srcHTML(GLOSS_SRC[k])}`)}
const I=k=>`<button class="info" data-a="gloss" data-k="${k}" aria-label="What is this?">?</button>`;

/* ================= onboarding ================= */
let ob={step:0,p:{unit:'lb',sex:'m',goal:'recomp',exp:'new',days:3,equip:'gym',activity:'sit',diet:'bal',name:'',bf:''}};
function renderOnboarding(){
 $('main').style.display='none';const el=$('ob');el.style.display='';
 const p=ob.p,s=ob.step,N=7;
 const prog=`<div class="prog">${Array.from({length:N},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>`;
 const ch=(field,val,title,sub)=>`<button class="choice ${p[field]==val?'on':''}" data-a="obset" data-f="${field}" data-v="${val}"><b>${title}</b>${sub?`<span>${sub}</span>`:''}</button>`;
 let body='',next='Continue',back=s>0;
 if(s===0){body=`<div class="brand big">${WORDMARK}</div><h1>Two halves. One goal.</h1><p class="lead">Burn fat and build muscle at the same time. Your training and your food each do half the work.</p><p class="mute">Lifting, cardio and food in one app. Step-by-step help if you are new, and detailed targets and stats if you have been lifting for years.</p>
  <div class="welcome-art">${LOGO}</div>
  <p class="mute small" style="text-align:center">${ic('lock')} Free. No account. Your data stays on your phone.</p>
  <button class="btn quiet block" data-a="obimport">I have a backup to restore</button>`;next='Get started';back=false}
 if(s===1){const ft=Math.floor((p.heightCm||175)/2.54/12),inch=Math.round((p.heightCm||175)/2.54-ft*12);
  body=`<h1>About you</h1><p class="mute">Used to estimate your calories. It never leaves this phone.</p>
  <div class="stack" style="margin-top:16px"><label class="f">First name (optional)<input id="obName" value="${esc(p.name)}" autocomplete="given-name"></label>
  <div class="f" style="font-size:13px;color:var(--mute);font-weight:600">Units</div><div class="seg"><button class="${p.unit==='lb'?'on':''}" data-a="obset" data-f="unit" data-v="lb">lb, inches</button><button class="${p.unit==='kg'?'on':''}" data-a="obset" data-f="unit" data-v="kg">kg, cm</button></div>
  <div class="f" style="font-size:13px;color:var(--mute);font-weight:600">Calorie formula ${I('bodyf')}</div><div class="seg"><button class="${p.sex==='m'?'on':''}" data-a="obset" data-f="sex" data-v="m">Male</button><button class="${p.sex==='f'?'on':''}" data-a="obset" data-f="sex" data-v="f">Female</button><button class="${p.sex==='x'?'on':''}" data-a="obset" data-f="sex" data-v="x">In between</button></div>
  <div class="grid2"><label class="f">Age<input id="obAge" type="number" inputmode="numeric" min="13" max="100" step="1" value="${esc(p.age||'')}"></label>
  <label class="f">Weight (${p.unit})<input id="obW" type="number" inputmode="decimal" value="${esc(p.weight||'')}"></label></div>
  ${p.unit==='lb'?`<div class="grid2"><label class="f">Height, feet<input id="obFt" type="number" inputmode="numeric" min="3" max="8" step="1" value="${p.heightCm?ft:''}"></label><label class="f">inches<input id="obIn" type="number" inputmode="decimal" min="0" max="11.5" step="0.5" value="${p.heightCm?inch:''}"></label></div>`
   :`<label class="f">Height (cm)<input id="obCm" type="number" inputmode="decimal" value="${p.heightCm?Math.round(p.heightCm):''}"></label>`}
  <div class="mute small" id="obErr"></div></div>`}
 if(s===2)body=`<h1>What's your main goal?</h1><p class="mute">You can change this later.</p><div style="margin-top:16px">
  ${ch('goal','lose','Lose fat','Steady fat loss while keeping your muscle.')}${ch('goal','recomp','Lose fat and build muscle','Recomposition. Best for beginners and people coming back.')}${ch('goal','build','Build muscle','A small surplus to grow as fast as you can lean.')}${ch('goal','maintain','Get stronger, stay the same weight','Eat at maintenance and focus on performance.')}
  <label class="f" style="margin-top:8px">Goal weight (${p.unit}, optional)<input id="obGoal" type="number" inputmode="decimal" value="${esc(p.goalW||'')}"></label></div>`;
 if(s===3)body=`<h1>How much have you lifted?</h1><p class="mute">So the first weeks start at the right level.</p><div style="margin-top:16px">
  ${ch('exp','new','Brand new','Less than 6 months, or never had a plan.')}${ch('exp','back','Coming back after a break','You used to train, but it has been a few months.')}${ch('exp','some','Some experience','6 months to 2 years of fairly steady training.')}${ch('exp','exp','Experienced','2+ years, comfortable with the big lifts.')}</div>`;
 if(s===4){const rec=p.exp==='new'?3:p.exp==='back'?3:p.exp==='some'?4:5;
  body=`<h1>Your training week</h1><p class="mute">Pick what you can keep up on a busy week. We recommend <b>${rec} days</b> for you.</p><div style="margin-top:16px">
  ${TPL_ORDER.map(d=>ch('days',d,TEMPLATES[d].name+(d===rec?' · recommended':''),TEMPLATES[d].why)).join('')}
  <button class="choice ${p.days==='custom'?'on':''}" data-a="splitob"><b>Build my own split</b><span>${p.days==='custom'&&p.custom?esc(splitSummary(p.custom)):'Pick your days, name them and choose the exercises.'}</span></button>
  <div class="f" style="font-size:13px;color:var(--mute);font-weight:600;margin:8px 0 6px">Where do you train?</div>
  <div class="seg"><button class="${p.equip==='gym'?'on':''}" data-a="obset" data-f="equip" data-v="gym">Full gym</button><button class="${p.equip==='db'?'on':''}" data-a="obset" data-f="equip" data-v="db">Home, dumbbells</button></div></div>`}
 if(s===5)body=`<h1>Daily life</h1><p class="mute">Outside the gym, how active are you?</p><div style="margin-top:16px">
  ${ch('activity','sit','Mostly sitting','Desk job, driving, under ~6,000 steps.')}${ch('activity','feet','On my feet a lot','Retail, teaching, serving, 6,000–12,000 steps.')}${ch('activity','phys','Physical work','Construction, warehouse, 12,000+ steps.')}
  <div class="f" style="font-size:13px;color:var(--mute);font-weight:600;margin:8px 0 6px">How do you like to eat?</div>
  <div class="seg"><button class="${p.diet==='low'?'on':''}" data-a="obset" data-f="diet" data-v="low">Lower carb</button><button class="${p.diet==='bal'?'on':''}" data-a="obset" data-f="diet" data-v="bal">Balanced</button><button class="${p.diet==='high'?'on':''}" data-a="obset" data-f="diet" data-v="high">Higher carb</button></div>
  <label class="f" style="margin-top:12px">Body fat % (optional)<span class="h">Leave blank if you are not sure. We will estimate it.</span><input id="obBf" type="number" inputmode="decimal" value="${esc(p.bf||'')}"></label></div>`;
 if(s===6){const T=calcTargets(p),m={k:T.k,p:T.p},plan=buildPlan(p.days,p.equip,p.custom);const f=Math.round(T.k*T.fatPct/9),c=Math.round((T.k-T.p*4-f*9)/4);
  const nm=nextMonday();
  body=`<h1>${p.name?esc(p.name)+', here':'Here'}'s your plan</h1><p class="mute">Estimates to start. The app learns from your weigh-ins and adjusts every week.</p>
  <div class="card" style="margin-top:16px"><div class="mute small">DAILY TARGET</div><div class="big">${fmt(m.k)} <span style="font-size:18px">kcal</span></div>
  <div class="grid3" style="margin-top:10px"><div><b>${T.p} g</b><div class="mute small">protein</div></div><div><b>${c} g</b><div class="mute small">carbs</div></div><div><b>${f} g</b><div class="mute small">fat</div></div></div>
  <p class="mute small" style="margin-top:10px">Maintenance about ${fmt(T.maint)} kcal ${I('tdee')}. ${T.bfEst?`Body fat: a rough guess of ${T.bf}% from height and weight ${I('bfest')} <button class=\"linkbtn\" data-a=\"obback\">Enter your own</button>.`:`Body fat ${T.bf}%.`}${T.ramp?` Weeks 1–2 start at ${fmt(T.ramp)} kcal so the change is easier.`:''}</p></div>
  <div class="card"><div class="mute small">TRAINING · ${esc(tplName(p.days).toUpperCase())}</div>
  <ul class="list">${ORDER.map(k=>plan.days[k]?`<li><span class="nm"><b>${DAYNAME[k]}</b> · ${esc(plan.days[k].name)}</span><span class="sub">${plan.days[k].ex.length} exercises</span></li>`:'').join('')}</ul>
  <p class="mute small">Want different days? You can move or edit workouts later in Settings.</p></div>
  <label class="f">Start date<input type="date" id="obStart" value="${nm}"></label>
  <p class="mute small" style="margin-top:10px">This app gives general fitness guidance, not medical advice. Check with a doctor first if you have a health condition or injury.</p>`;next="Let's go"}
 el.innerHTML=`<div class="ob">${s>0?prog:''}<div class="body">${body}</div><div class="foot">${back?'<button class="btn" data-a="obback">Back</button>':''}<button class="btn pri grow" data-a="obnext">${next}</button></div></div>`;
}
function nextMonday(){const t=today(),g=parse(t).getDay();return g===1?t:addDays(t,(8-g)%7)}
function obCollect(){const p=ob.p,v=id=>$(id)?$(id).value:'';
 if(ob.step===1){p.name=v('obName').trim();p.age=num(v('obAge'));p.weight=num(v('obW'));
  if(p.unit==='lb'){const ft=num(v('obFt')),i=num(v('obIn'));if(ft||i)p.heightCm=(ft*12+i)*2.54}else if(num(v('obCm')))p.heightCm=num(v('obCm'))}
 if(ob.step===2)p.goalW=num(v('obGoal'))||'';
 if(ob.step===5)p.bf=num(v('obBf'))||'';
}
function obFinish(){const p=ob.p,T=calcTargets(p);
 S.profile={...p};
 S.settings={...S.settings,auto:true,base:T.k,ramp:T.ramp,floor:T.floor,max:T.max,maint:T.maint,p:T.p,fatPct:T.fatPct,k:T.k,
  goal:p.goalW||'',start:$('obStart').value||nextMonday(),plan:buildPlan(p.days,p.equip,p.custom),rest:{c:150,i:75},water:8,sound:true,custom:[],meals:[],favs:[]};
 if(p.weight){const d=today();S.weighs[d]={id:d,w:p.weight,u:Date.now()}}
 save();location.hash='#today';route();toast('Your plan is ready')}

/* ================= TODAY ================= */
function renderToday(){
 const t=today(),k=DAYKEYS[new Date().getDay()],pd=planDay(k),w=weekOf(t),ph=phase(w);
 const sess=S.sessions[t+'_'+k],sets=sess?doneSets(sess):0;
 const T=tgt(t),tt=totals(t);
 const hr=new Date().getHours(),greet=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const name=S.profile.name?', '+esc(S.profile.name):'';
 const tip=TIPS[Math.floor(Date.now()/864e5)%TIPS.length];
 let banners='';
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 if(!standalone&&/iphone|ipad|ipod/i.test(navigator.userAgent))banners+=`<div class="banner"><span class="bi">${ic('share')}</span><div class="grow">Install it: tap <b>Share</b> then <b>Add to Home Screen</b>. It works offline and feels like a real app.</div></div>`;
 const lb=ST().lastBackup,hasData=Object.keys(S.sessions).length+Object.keys(S.days).length>3;
 if(hasData&&(ST().backupDays??7)>0&&(!lb||Date.now()-lb>(ST().backupDays??7)*864e5))banners+=`<div class="banner"><span class="bi">${ic('save')}</span><div class="grow">Your data lives only on this phone. ${lb?'Last backup '+Math.round((Date.now()-lb)/864e5)+' days ago.':'Save a backup file now.'}</div><button class="btn sm" data-a="export">Back up</button></div>`;
 if(window.__upd)banners+=`<div class="banner"><span class="bi">${ic('spark')}</span><div class="grow">A new version is ready.</div><button class="btn sm pri" data-a="reload">Update</button></div>`;
 const mon=monOf(t);
 const wk=ORDER.map((d,i)=>{const day=addDays(mon,i),s=S.sessions[day+'_'+d],run=Object.values(S.runs).some(r=>r.date===day),p=planDay(d);
  const cls=(s&&doneSets(s))||run?'done':p?'':'rest';return `<div>${DAYNAME[d][0]}<i class="${cls} ${day===t?'today':''}">${s&&doneSets(s)?ic('check',{w:2.6}):run?ic('run'):parse(day).getDate()}</i></div>`}).join('');
 const st=streakWeeks();
 const apl=ST().auto!==false?autoPlan(Math.max(1,w)):[],advAll=apl.pop()||null,advPrev=apl[apl.length-1],adv=advAll&&advPrev&&advPrev.k!==advAll.k?advAll:null;
 const list=weighList(),a=list.length?avg7(list,list[list.length-1].id):null;
 const todayW=S.weighs[t];
 $('v-today').innerHTML=`<div class="top"><div><div class="eyebrow">${esc(new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}))}</div><h1>${greet}${name}</h1></div><div class="hdact"><a class="avatar" href="#profile" aria-label="Your profile and journal">${avatarHTML()}</a><a class="icon-btn setlogo" href="#more" aria-label="Settings">${LOGO}</a></div></div>
 ${banners}
 ${heroHTML({t,k,pd,w,ph,sess,sets,T,tt})}
 ${nextUpHTML(t,T,tt,pd,sess)}
 <div class="grid2">
  <div class="card wcard" style="margin:0"><div class="mute small">WEIGH IN ${I('avg')}</div>${todayW&&num(todayW.w)?`<div class="big" style="font-size:28px;margin:6px 0">${r1(num(todayW.w))}<span class="small mute"> ${U()}</span></div><div class="mute small">7-day avg ${a!=null?r1(a):'–'}</div>`:`<input type="number" inputmode="decimal" id="tW" placeholder="${U()}" style="margin:8px 0"><button class="btn sm block" data-a="quickweigh">Save</button>`}</div>
  <div class="card" style="margin:0"><div class="mute small">WATER</div><div class="big" style="font-size:28px;margin:6px 0">${dayRec(t).water||0}<span class="small mute"> / ${ST().water||8} glasses</span></div><div class="row"><button class="btn sm grow" data-a="water" data-d="-1">−</button><button class="btn sm grow" data-a="water" data-d="1">+</button></div></div>
 </div>
 <div class="card" style="margin-top:12px"><div class="hd"><h3>This week</h3>${st?`<span class="tag red">${ic('bolt')} ${st} week streak</span>`:''}</div><div class="wk">${wk}</div></div>
 ${adv?`<div class="card"><div class="hd"><h3>Coach check-in</h3><a class="btn ghost sm" href="#progress">Details ›</a></div><p style="margin:0"><b>${fmt(macrosFor(adv.k).k)} kcal this week.</b> <span class="mute">${esc(adv.why)}</span></p></div>`:''}
 <div class="tip"><b class="lbl">Tip of the day</b>${esc(tip[0])}${tip[1].length?` <button class="srcbtn" data-a="tipsrc">Source</button>`:''}</div>

 ${Object.keys(S.runs).length||Object.values(S.sessions).some(s=>doneSets(s))?`<div class="card"><div class="hd"><h3>Recent activity</h3></div>${feedHTML(6)}</div>`:''}`;
}
function halfDot(side){return `<svg class="hdot" viewBox="0 0 20 20" aria-hidden="true">${side==='l'?'<path d="M10 3 A7 7 0 0 0 10 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>':'<path d="M10 2 A8 8 0 0 1 10 18 Z" fill="currentColor"/>'}</svg>`}
function splitRing(l,r,center,sub){const R=54,g=7,pt=a=>[(66+R*Math.cos(a*Math.PI/180)).toFixed(2),(66+R*Math.sin(a*Math.PI/180)).toFixed(2)],L=Math.PI*R*(180-2*g)/180;
 const [ax,ay]=pt(270-g),[bx,by]=pt(90+g),[cx,cy]=pt(270+g),[dx,dy]=pt(90-g);
 const lp=`M${ax} ${ay} A${R} ${R} 0 0 0 ${bx} ${by}`,rp=`M${cx} ${cy} A${R} ${R} 0 0 1 ${dx} ${dy}`;
 return `<div class="ringwrap split"><svg viewBox="0 0 132 132" role="img" aria-label="Training ${Math.round(l*100)} percent, food ${Math.round(r*100)} percent">
  <path d="${lp}" fill="none" stroke="var(--card2)" stroke-width="12"/><path d="${rp}" fill="none" stroke="var(--card2)" stroke-width="12"/>
  <path class="rg" style="--L:${L}" d="${lp}" fill="none" stroke="var(--red)" stroke-width="12" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-clamp(l,0,1))}"/>
  <path class="rg" style="--L:${L}" d="${rp}" fill="none" stroke="var(--red)" stroke-width="12" stroke-dasharray="${L}" stroke-dashoffset="${L*(1-clamp(r,0,1))}"/></svg>
  <div class="c"><b>${center}</b><span>${sub}</span></div></div>`}
function heroHTML({t,pd,w,ph,sess,sets,T,tt}){
 const planned=pd?pd.ex.reduce((a,e)=>a+ph.sets(e.s),0):0,steps=num(dayRec(t).steps),run=Object.values(S.runs).some(r=>r.date===t);
 const tr=pd?(sess&&sess.fin?1:planned?Math.min(1,sets/planned):0):(run?1:Math.min(1,steps/8000));
 const fd=T.k?(Math.min(1,tt.k/T.k)+Math.min(1,T.p?tt.p/T.p:0))/2:0,day=Math.round((tr+fd)/2*100);
 const trTxt=pd?(sess&&sess.fin?'Workout done':`${sets} of ${planned} sets`):(run?'Walk or run logged':`${fmt(steps)} of 8,000 steps`);
 const fdTxt=`${fmt(tt.p)} of ${fmt(T.p)} g protein<br>${fmt(Math.max(0,Math.round(T.k-tt.k)))} kcal left`;
 const btn=pd?`<a class="btn pri block" href="#train" data-a="gotoday">${sess&&sess.fin?'View workout':sets?'Continue '+esc(pd.name):'Start '+esc(pd.name)}</a>`:`<a class="btn pri block" href="#cardio">Log a walk</a>`;
 return `<div class="card hero"><div class="mute small">${w<1?'PLAN STARTS '+esc(short(ST().start).toUpperCase()):'WEEK '+w+(ph.deload?' · DELOAD':'')}</div>
 <div class="row between"><h2 style="margin:2px 0 12px">${pd?esc(pd.name):'Rest day'}</h2>${I('day')}</div>
 <div class="herorow">${splitRing(tr,fd,day+'%','day done')}<div class="grow hleg">
  <div><div class="row">${halfDot('l')}<b>Training</b></div><span class="mute small">${trTxt}</span></div>
  <a class="hlink" href="#food"><div class="row">${halfDot('r')}<b>Food</b>${ic('chev')}</div><span class="mute small">${fdTxt}</span></a></div></div>
 <p class="mute small" style="margin:12px 0">${pd?esc(pd.focus)+' · '+pd.ex.length+' exercises · about '+Math.round(planned*2.7+8)+' min':'Recovery is part of the plan. Walk, stretch and hit your protein.'}</p>
 ${btn}${day>=100?'<p class="small" style="text-align:center;margin:10px 0 0"><b>Both halves done today.</b></p>':''}</div>`}
function w1Items(){return[['Weigh in once',Object.keys(S.weighs).length>1,'#today'],['Log a meal',Object.values(S.days).some(d=>(d.items||[]).length),'#food'],['Finish a workout',Object.values(S.sessions).some(s=>s.fin||doneSets(s)>=3),'#train'],['Log a walk or run',Object.keys(S.runs).length>0,'#cardio']]}
function nextUpHTML(t,T,tt,pd,sess){const L=w1Items();
 if(!ST().w1hide&&L.some(x=>!x[1]))return `<div class="card w1"><div class="hd"><h3>Your first week</h3><button class="btn sm quiet" data-a="w1hide">Hide</button></div>
  <ul class="list">${L.map(([n,d,h])=>`<li><a class="w1i ${d?'done':''}" href="${h}"><span class="ck">${d?ic('check',{w:2.6}):''}</span><span class="nm">${n}</span>${d?'':ic('chev')}</a></li>`).join('')}</ul>
  <p class="mute tiny" style="margin:6px 0 0">${L.filter(x=>x[1]).length} of ${L.length} done. Do these four once and you have used every part of the app.</p></div>`;
 const hr=new Date().getHours(),rec=dayRec(t),has=n=>(rec.items||[]).some(x=>x.m===n);let msg='',href='#food',lbl='';
 if(hr<11&&!S.weighs[t]){msg='Weigh in before breakfast.';href=''}
 else{const slot=hr<11?'Breakfast':hr<15?'Lunch':hr<20?'Dinner':'Snack';if(!has(slot)&&slot!=='Snack'){msg=`Log your ${slot.toLowerCase()}.`;lbl='Log '+slot.toLowerCase()}
  else if(tt.p<T.p*.8&&hr>=15){msg=`${fmt(T.p-tt.p)} g protein to go today.`;lbl='Log food'}
  else if((rec.water||0)<(ST().water||8)&&hr>=12){msg='Keep drinking water.';href=''}}
 if(!msg)return'';
 return `<div class="card nextup"><div class="row between"><div><div class="mute small">NEXT UP</div><b>${msg}</b></div>${lbl&&href?`<a class="btn sm" href="${href}">${lbl}</a>`:''}</div></div>`}
function ring(v,goal,label,center){const R=56,C=2*Math.PI*R,pct=goal?clamp(v/goal,0,1):0,over=v>goal*1.05;
 return `<div class="ringwrap"><svg viewBox="0 0 132 132"><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="66" cy="66" r="${R}" fill="none" stroke="${over?'var(--warn)':'var(--red)'}" stroke-width="12" stroke-linecap="round" class="rg" style="--L:${C}" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg><div class="c"><b>${fmt(Math.abs(center))}</b><span>${center<0?'kcal over':label}</span></div></div>`}
function macroBars(t,T,d){const ct=T.c;return [['Protein',t.p,T.p,'ok'],['Carbs',t.c,ct,''],['Fat',t.f,T.f,'']].map(([n,v,g,c])=>`<div class="mac"><div class="row between"><b>${n}</b><span class="mute">${fmt(v)} / ${fmt(g)} g</span></div><div class="bar"><i class="${v>g*1.1?'over':c}" style="width:${Math.min(100,g?v/g*100:0)}%"></i></div></div>`).join('')}
function streakWeeks(){ // consecutive weeks (ending this or last week) with >= planned training days or >=2 sessions
 const need=Math.max(2,Math.min(Object.keys((ST().plan||{}).days||{}).length,3));let n=0,m=monOf(today());
 const count=mon=>{let c=0;for(let i=0;i<7;i++){const d=addDays(mon,i);if(Object.values(S.sessions).some(s=>s.date===d&&doneSets(s)))c++;else if(Object.values(S.runs).some(r=>r.date===d))c++}return c};
 if(count(m)<need)m=addDays(m,-7);
 while(count(m)>=need&&n<520){n++;m=addDays(m,-7)}return n}
function feedHTML(n){
 const items=[...Object.values(S.sessions).filter(s=>doneSets(s)).map(s=>({t:'lift',date:s.date,id:s.id,s})),...Object.values(S.runs).map(r=>({t:'run',date:r.date,id:r.id,r}))]
  .sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.s?.t1||b.r?.start||0)-(a.s?.t1||a.r?.start||0)).slice(0,n);
 if(!items.length)return '<div class="empty">Your workouts, runs and walks will show up here.</div>';
 return '<ul class="list">'+items.map(it=>{if(it.t==='lift'){const s=it.s,v=volume(s),prs=s.ex.reduce((a,e)=>a+e.sets.filter(x=>x.pr).length,0);
   return `<li><span class="li-ic">${ic('lift')}</span><span class="nm"><b>${esc(sessName(s))}</b><div class="sub">${nice(s.date)} · ${doneSets(s)} set${doneSets(s)===1?"":"s"}${v?` · ${fmt(v)} ${U()}`:""}${sessMin(s)?' · '+sessMin(s)+' min':''}${prs?' · '+prs+' PR':''}</div></span><button class="btn sm" data-a="sumsess" data-id="${esc(s.id)}">View</button></li>`}
  const r=it.r;return `<li><span class="li-ic">${actIcon(r.type)}</span><span class="nm"><b>${esc(actName(r.type))}</b><div class="sub">${nice(r.date)} · ${r1(num(r.km))} km · ${mmss(r.sec)} · ${mmss(r.sec/num(r.km))}/km</div></span><button class="btn sm" data-a="sumrun" data-id="${esc(r.id)}">View</button></li>`}).join('')+'</ul>'}
const actIcon=t=>ic(({walk:'walk',ride:'ride',hike:'hike'})[t]||'run');
const actName=t=>({walk:'Walk',ride:'Ride',hike:'Hike'})[t]||'Run';
function challengesHTML(){
 const t=today(),m0=t.slice(0,8)+'01',days=new Date(parse(t).getFullYear(),parse(t).getMonth()+1,0).getDate();
 const planN=Object.keys((ST().plan||{}).days||{}).length||3;
 const wGoal=Math.round(planN*days/7),wDone=Object.values(S.sessions).filter(s=>s.date>=m0&&doneSets(s)).length;
 const km=Object.values(S.runs).filter(r=>r.date>=m0).reduce((a,r)=>a+num(r.km),0),kmGoal=40;
 let pDays=0;for(let d=m0;d<=t;d=addDays(d,1)){if(totals(d).p>=tgt(d).p*.9)pDays++}
 const pGoal=Math.round(days*.75);
 const row=(icon,n,v,g,u)=>`<div style="margin-bottom:10px"><div class="row between small"><span>${icon} ${n}</span><b>${fmt(v)} / ${g}${u}</b></div><div class="bar"><i class="${v>=g?'ok':''}" style="width:${Math.min(100,v/g*100)}%"></i></div></div>`;
 return `<div class="card chal"><div class="hd"><h3>${esc(parse(t).toLocaleDateString(undefined,{month:'long'}))} challenges</h3></div>
 ${row(ic('lift'),'Workouts',wDone,wGoal,'')}${row(ic('run'),'Distance walked or run',km,kmGoal,' km')}${row(ic('food'),'Days protein hit',pDays,pGoal,'')}</div>`}

/* ================= TRAIN ================= */
let wDate=today(),wDay=DAYKEYS[new Date().getDay()],cur=null;
const sid=()=>wDate+'_'+wDay;
const doneSets=s=>(s.ex||[]).reduce((a,e)=>a+e.sets.filter(x=>!x.wu&&(x.d||num(x.r))).length,0);
const volume=s=>(s.ex||[]).reduce((a,e)=>a+e.sets.filter(x=>!x.wu).reduce((b,x)=>b+num(x.w)*num(x.r),0),0);
const sessName=s=>(s.name)||(planDay(s.day)||{}).name||({mon:'Push A',tue:'Pull A',wed:'Legs A',thu:'Push B',fri:'Pull B',sat:'Legs B',sun:'Workout'})[s.day]||'Workout';
const sessMin=s=>s.t0&&s.t1?Math.round((s.t1-s.t0)/60000+2):0;
function lastFor(name,beforeId){const ids=Object.keys(S.sessions).filter(k=>k<beforeId).sort().reverse();
 for(const k of ids){const ex=(S.sessions[k].ex||[]).find(e=>e.n===name);if(ex&&ex.sets.some(s=>!s.wu&&(num(s.w)||num(s.r))))return{date:S.sessions[k].date,sets:ex.sets.filter(s=>!s.wu&&(num(s.w)||num(s.r)))}}return null}
function histFor(name,beforeId){return Object.keys(S.sessions).filter(k=>!beforeId||k<beforeId).sort().map(k=>{const s=S.sessions[k],e=(s.ex||[]).find(e=>e.n===name);if(!e)return null;
 const ws=e.sets.filter(x=>!x.wu&&num(x.w)&&num(x.r));if(!ws.length)return null;return{id:k,date:s.date,sets:ws,best:Math.max(...ws.map(x=>e1rm(num(x.w),num(x.r))))}}).filter(Boolean)}
const parseRange=t=>{const m=String(t||'').match(/(\d+)\s*[–-]\s*(\d+)/);return m?[+m[1],+m[2]]:null};
const roundW=(w)=>U()==='kg'?Math.round(w/2.5)*2.5:Math.round(w/5)*5;
function nextTarget(name,range,beforeId){
 const H=histFor(name,beforeId);if(!H.length)return null;const rg=parseRange(range);const last=H[H.length-1];
 const w=Math.max(...last.sets.map(x=>num(x.w))),top=last.sets.filter(x=>num(x.w)===w);
 if(!rg)return{w,r:Math.max(...top.map(x=>num(x.r))),why:'Match last time, or beat it by a rep.'};
 const [lo,hi]=rg;
 if(H.length>=3&&H[H.length-1].best<H[H.length-2].best*.97&&H[H.length-2].best<H[H.length-3].best*.97)
  return{w,r:Math.max(lo,Math.min(...top.map(x=>num(x.r)))),dSets:-1,why:'Down two sessions in a row. Same weight, one fewer set, recover.'};
 if(H.length>=4){const b3=Math.max(...H.slice(-3).map(h=>h.best)),bb=Math.max(...H.slice(0,-3).map(h=>h.best));
  if(b3<=bb*1.005)return{w:roundW(w*.9),r:hi,dSets:1,why:'Stalled for 3 sessions. Drop 10%, do more reps and an extra set, then build back up.'}}
 if(top.every(x=>num(x.r)>=hi)){const lower=LOWER.includes(muscleOf(name));const inc=U()==='kg'?(lower?5:2.5):(lower?10:5);return{w:w+inc,r:lo,why:`You hit ${hi} reps on every set. Add weight.`}}
 return{w,r:clamp(Math.min(...top.map(x=>num(x.r)))+1,lo,hi),why:'Same weight, aim for one more rep.'}}
function readiness(){ // per muscle, 0-100
 const now=Date.now(),load={};
 Object.values(S.sessions).forEach(s=>{const t=(s.t1||+parse(s.date)+18*36e5);const hrs=(now-t)/36e5;if(hrs<0||hrs>96)return;
  const L={};(s.ex||[]).forEach(e=>{const n=e.sets.filter(x=>!x.wu&&(x.d||num(x.r))).length;if(!n)return;const m=muscleOf(e.n);L[m]=(L[m]||0)+n;(SECONDARY[m]||[]).forEach(x=>L[x]=(L[x]||0)+n*.5)});
  for(const m in L){const dur=Math.min(96,36+L[m]*5);const rem=Math.max(0,1-hrs/dur);load[m]=(load[m]||0)+L[m]*rem}});
 const sl=num(dayRec(today()).sleep),out={};
 ['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'].forEach(m=>{out[m]=Math.round(clamp((1-(load[m]||0)/8)*100*(sl&&sl<6?.9:1),0,100))});return out}
function buildSession(){
 const id=sid();if(S.sessions[id])return JSON.parse(JSON.stringify(S.sessions[id]));
 const w=weekOf(wDate),ph=phase(w),p=planDay(wDay)||{name:'Rest day',ex:[]};
 return{id,date:wDate,day:wDay,name:p.name,week:w,note:'',ex:p.ex.map(pe=>{let e=EX[pe.id];if(!e){if(!pe.n)return null;const cn=ph.sets(pe.s||3);return{n:pe.n,id:null,t:pe.r||'8–12',c:0,alt:'',custom:1,sets:Array.from({length:cn},()=>({w:'',r:'',d:0}))}}
  if(ph.block==='B'&&!(ST().plan||{}).fixed&&e.b&&EX[e.b]&&(S.profile.equip!=='db'||EX[e.b].eq!=='gym'))e=EX[e.b];
  let n=ph.sets(pe.s);const nt=nextTarget(e.n,pe.r,id);
  if(nt&&nt.dSets&&w>=3&&!ph.deload&&!ph.ramp)n=clamp(n+nt.dSets,2,pe.s+1);
  return{n:e.n,id:e.id,t:pe.r,c:e.t==='C'?1:0,alt:e.alt&&EX[e.alt]?EX[e.alt].n:'',sets:Array.from({length:n},()=>({w:'',r:'',d:0}))}}).filter(Boolean)}}
function persist(){cur.u=Date.now();const has=cur.ex.some(e=>e.sets.some(s=>s.w||s.r||s.d))||cur.note;
 if(has||S.sessions[cur.id]){S.sessions[cur.id]=JSON.parse(JSON.stringify(cur));save()}}
function renderTrain(keep){
 if(!keep)cur=buildSession();else if(!cur||cur.id!==sid())cur=buildSession();
 const p=planDay(wDay),w=weekOf(wDate),ph=phase(w),mon=monOf(wDate);
 const pills=ORDER.map((k,i)=>{const d=addDays(mon,i),s=S.sessions[d+'_'+k];const pd=planDay(k);
  return `<button class="pill ${k===wDay?'on':''} ${s&&doneSets(s)?'done':''}" data-a="wday" data-d="${k}">${pd?esc(pd.name):'Rest'}<small>${DAYNAME[k]} ${parse(d).getDate()}</small></button>`}).join('');
 const rd=readiness();
 const live=cur.t0&&!cur.fin&&wDate===today()?`<div class="live"><span class="li-ic">${ic('clock')}</span><div class="grow"><b id="liveT">${mmss((Date.now()-cur.t0)/1000)}</b><div class="tiny mute">${doneSets(cur)} sets · ${fmt(volume(cur))} ${U()}</div></div><button class="btn sm pri" data-a="finish">Finish</button></div>`:'';
 const exs=cur.ex.map((e,i)=>{const nt=nextTarget(e.n,e.t,cur.id),l=lastFor(e.n,cur.id),info=exInfo(e.n),m=muscleOf(e.n);
  const lowReady=wDate===today()&&rd[m]!=null&&rd[m]<60;
  const ss=e.ss?'<span class="tag red" style="margin-left:6px">Superset ↓</span>':'';
  return `<div class="ex" data-i="${i}" ${i>0&&cur.ex[i-1].ss?'style="margin-top:-8px;border-top-left-radius:6px;border-top-right-radius:6px"':''}>
  <div class="exh"><div class="t" data-a="exinfo" data-i="${i}"><h3>${esc(e.n)}${ss}</h3><div class="meta">${esc(m)} · ${e.sets.filter(s=>!s.wu).length} × ${esc(e.t||'–')} ${info?'· <span style="color:var(--red2)">How to ›</span>':''}</div>
  ${nt?`<div class="next">Next: ${r1(nt.w)} ${U()} × ${nt.r}${nt.dSets?` · ${nt.dSets>0?'+1 set':'−1 set'}`:''}</div>`:''}
  ${lowReady?`<div class="tiny" style="color:var(--warn)">${esc(m)} ${rd[m]}% recovered: keep 3 reps in reserve today ${I('ready')}</div>`:''}</div>
  <button class="icon-btn" data-a="exmenu" data-i="${i}" aria-label="Exercise options">${ic('more')}</button></div>
  <div class="sets"><div class="sethd"><span>Set</span><span>${l?'Previous':'Target'}</span><span>${U()}${(h=>h?`<small class="wper" title="${h[1]}">${h[0]}</small>`:'')(wHow(e))}</span><span>Reps</span><span>${ic('check')}</span></div>
  ${e.sets.map((s,j)=>{const pv=l&&l.sets[s.wu?99:j-e.sets.slice(0,j).filter(x=>x.wu).length];
   const phW=s.wu?(s.pw||''):nt?r1(nt.w):pv?pv.w:'',phR=s.wu?(s.pr_||''):nt?nt.r:pv?pv.r:'';
   const wn=s.wu?'W':j+1-e.sets.slice(0,j).filter(x=>x.wu).length;
   return `<div class="set ${s.d?'done':''}" data-j="${j}"><span class="n ${s.wu?'wu':''}">${wn}${s.pr?'<div class="pr">PR</div>':''}</span><span class="prev">${pv?esc(pv.w)+'×'+esc(pv.r):l?'–':s.wu?'easy':esc(e.t||'–')}</span>
   <input type="number" inputmode="decimal" data-k="w" ${ST().numIn==='keys'?'':'readonly'} value="${esc(s.w)}" placeholder="${esc(phW)}" aria-label="Weight">
   <input type="number" inputmode="numeric" data-k="r" ${ST().numIn==='keys'?'':'readonly'} value="${esc(s.r)}" placeholder="${esc(phR)}" aria-label="Reps">
   <button class="ck" data-a="done" data-i="${i}" data-j="${j}" aria-label="Mark set done">${ic('check',{w:2.6})}</button></div>`}).join('')}</div>
  <div class="exa"><button class="btn sm quiet" data-a="addset" data-i="${i}">+ Add set</button>${e.sets.length>1?`<button class="btn sm quiet" data-a="rmset" data-i="${i}">− Remove set</button>`:''}</div></div>`}).join('');
 $('v-train').innerHTML=`<div class="top"><div><div class="eyebrow">${w<1?'Practice week':'Week '+w+(ph.block==='B'?' · Block B':'')}</div><h1>${esc(cur.name||(p?p.name:'Rest day'))}</h1></div>
 <label class="icon-btn" style="position:relative" aria-label="Pick date">${ic('cal')}<input type="date" id="wDate" value="${wDate}" style="position:absolute;inset:0;opacity:0"></label></div>
 <div class="pills">${pills}</div>${live}
 ${p||cur.ex.length?`<div class="note">${esc(ph.txt)}${p&&p.fin?' '+esc(p.fin)+'.':''} ${I('rir')}</div>`:`<div class="card"><p style="margin:0"><b>Rest day.</b> <span class="mute">Recovery is when muscle grows. Walk, stretch, sleep. Want to train anyway? Add exercises below.</span></p></div>`}
 ${exs}
 <div class="card"><div class="row"><input id="wAddName" list="exlist" placeholder="Add an exercise" class="grow" style="width:auto"><button class="btn" data-a="addex">Add</button></div>
 <datalist id="exlist">${Object.values(EX).map(e=>`<option value="${esc(e.n)}">`).join('')}</datalist>
 <label class="f" style="margin-top:12px">Notes<textarea id="wNote" placeholder="How it felt, machines that were taken, anything to remember">${esc(cur.note||'')}</textarea></label></div>
 ${cur.ex.length?`<button class="btn ${cur.fin?'':'pri'} block" data-a="finish">${cur.fin?'View summary':'Finish workout'}</button>`:''}
 <p class="mute small" style="text-align:center;margin-top:14px">Tap an exercise name for how-to tips.</p><div class="row" style="justify-content:center;gap:6px;flex-wrap:wrap"><button class="chip" data-a="gloss" data-k="range">Rep ranges</button><button class="chip" data-a="gloss" data-k="next">Next targets</button><button class="chip" data-a="gloss" data-k="warm">Warm-ups</button></div>`;
}
function exMenu(i){const e=cur.ex[i],info=exInfo(e.n);
 sheet(e.n,`<div class="stack">
 ${e.alt?`<button class="btn block" data-a="swap" data-i="${i}">⇄ Machine taken? Swap to ${esc(e.alt)}</button>`:''}
 <button class="btn block" data-a="swapany" data-i="${i}">Swap for another ${esc(muscleOf(e.n).toLowerCase())} exercise</button>
 ${e.c?`<button class="btn block" data-a="warmups" data-i="${i}">Add warm-up sets</button>`:''}
 <button class="btn block" data-a="plates" data-i="${i}">Plate calculator</button>
 <button class="btn block" data-a="exhist" data-i="${i}">History and records</button>
 <button class="btn block" data-a="superset" data-i="${i}">${e.ss?'Unlink superset':'Superset with the next exercise'}</button>
 <div class="row"><button class="btn grow" data-a="moveex" data-i="${i}" data-d="-1">↑ Move up</button><button class="btn grow" data-a="moveex" data-i="${i}" data-d="1">↓ Move down</button></div>
 <button class="btn block danger" data-a="rmex" data-i="${i}">Remove from this workout</button></div>`)}
function exInfoSheet(name){const e=exInfo(name),H=histFor(name),m=muscleOf(name);
 const best=H.length?Math.max(...H.map(h=>h.best)):0;
 sheet(name,`${artFor(name)?`<div class="artbox">${artFor(name)}</div>`:''}${e?`<div class="row" style="margin-bottom:8px"><span class="tag red">${esc(e.m)}</span><span class="tag">${e.t==='C'?'Compound':'Isolation'}</span><span class="tag">${EQ_LABEL[e.eq]}</span></div>
 <h3>How to do it</h3><ol class="cues">${e.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>
 <h3 style="margin-top:12px">Avoid</h3><p class="mute">${esc(e.bad)}</p>
 ${e.alt&&EX[e.alt]?`<p class="small mute">Swap: ${esc(EX[e.alt].n)}</p>`:''}`:`<p class="mute">Custom exercise (${esc(m)}).</p>`}
 <h3 style="margin-top:12px">Your history</h3>${H.length?`<p class="small mute">Best estimated 1-rep max ${I('e1rm')}: <b style="color:var(--ink)">${Math.round(best)} ${U()}</b></p><svg class="ch" id="exChart"></svg>
 <ul class="list">${H.slice(-8).reverse().map(h=>`<li><span class="nm">${nice(h.date)}</span><span class="sub">${h.sets.map(s=>esc(s.w)+'×'+esc(s.r)).join(', ')}</span></li>`).join('')}</ul>`:'<p class="mute">No sets logged yet.</p>'}
 <p class="mute tiny" style="margin-top:10px">Video demos are on the roadmap. For now, search the exercise name plus "form" on YouTube.</p>`,
 ()=>{if(H.length)chart($('exChart'),H.map(h=>({x:+parse(h.date),y:Math.round(h.best)})),{dot:4,empty:''})})}
function platesSheet(target){const kg=U()==='kg',bars=(ST().bars&&ST().bars[U()])||(kg?[20,15,10]:[45,35,25,15]),plates=(ST().plates&&ST().plates[U()])||(kg?[25,20,15,10,5,2.5,1.25]:[45,35,25,10,5,2.5]);
 sheet('Plate calculator',`<div class="grid2"><label class="f">Target (${U()})<input id="plT" type="number" inputmode="decimal" value="${esc(target||'')}"></label>
 <label class="f">Bar<select id="plB">${bars.map(b=>`<option>${b}</option>`).join('')}</select></label></div><div id="plOut" style="margin-top:14px"></div>
 <p class="mute small">Smith machine bars often weigh ${kg?'7–12 kg':'15–25 lb'}. Ask staff if unsure.</p>`,()=>{
  const go=()=>{const t=num($('plT').value),b=num($('plB').value);let side=(t-b)/2;const out=[];if(side<0){$('plOut').innerHTML='<p class="mute">Less than the bar.</p>';return}
   for(const p of plates){while(side>=p-1e-9){out.push(p);side-=p}}
   $('plOut').innerHTML=`<div class="mute small">EACH SIDE</div><div class="row" style="margin:8px 0">${out.map(p=>`<span class="tag red" style="font-size:15px;padding:6px 10px">${p}</span>`).join('')||'<span class="mute">Just the bar</span>'}</div>${side>0.01?`<p class="mute small">${r1(side*2)} ${U()} can't be made with standard plates.</p>`:''}`};
  $('plT').oninput=go;$('plB').onchange=go;go()})}
function swapAny(i){const e=cur.ex[i],m=muscleOf(e.n),eq=S.profile.equip;
 const opts=Object.values(EX).filter(x=>x.m===m&&x.n!==e.n&&(eq!=='db'||x.eq!=='gym'));
 sheet('Swap exercise',`<div class="sres">${opts.map(x=>`<button class="fr" data-a="swapto" data-i="${i}" data-id="${x.id}"><span><b>${esc(x.n)}</b><div class="sub">${x.t==='C'?'Compound':'Isolation'} · ${EQ_LABEL[x.eq]}</div></span><span class="mute">›</span></button>`).join('')||'<p class="mute">No other options in the library.</p>'}</div>`)}
function addWarmups(i){const e=cur.ex[i];if(e.sets.some(s=>s.wu)){toast('Warm-ups already added');return}
 const nt=nextTarget(e.n,e.t,cur.id),l=lastFor(e.n,cur.id);const W=nt?nt.w:l?Math.max(...l.sets.map(s=>num(s.w))):0;
 if(!W){toast('Log one working set first, then warm-ups can be calculated');return}
 const wu=[[.5,8],[.7,5],[.85,3]].map(([p,r])=>({w:'',r:'',pw:roundW(W*p),pr_:r,d:0,wu:1}));e.sets.unshift(...wu);persist();renderTrain(1);toast('Added 3 warm-up sets')}
function finishSheet(){if(!cur.fin){cur.fin=1;if(!cur.t1)cur.t1=Date.now();if(!cur.t0)cur.t0=cur.t1;persist();releaseWake()}
 sessSummary(cur.id,true)}
function sessSummary(id,fresh){const s=S.sessions[id];if(!s)return;const prs=[];s.ex.forEach(e=>e.sets.forEach(x=>{if(x.pr)prs.push(e.n+': '+x.w+' × '+x.r)}));
 const prev=Object.values(S.sessions).filter(x=>x.day===s.day&&x.id<s.id&&doneSets(x)).sort((a,b)=>a.id<b.id?1:-1)[0];
 const v=volume(s),pv=prev?volume(prev):0;
 sheet(fresh?'Workout complete':sessName(s),`<div class="kpis"><div class="kpi"><b>${sessMin(s)||'–'}</b><span>minutes</span></div><div class="kpi"><b>${doneSets(s)}</b><span>sets</span></div><div class="kpi"><b>${fmt(v)}</b><span>${U()} lifted</span></div><div class="kpi"><b>${prs.length}</b><span>personal records</span></div></div>
 ${pv?`<p class="mute">${v>=pv?ic('up',{c:'okc'})+' '+fmt(v-pv)+' '+U()+' more':ic('down')+' '+fmt(pv-v)+' '+U()+' less'} volume than last ${esc(sessName(s))} (${short(prev.date)}).</p>`:''}
 ${prs.length?`<h3 class="ih">${ic('cup')} New records</h3><ul class="list">${prs.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
 <ul class="list" style="margin-top:8px">${s.ex.filter(e=>e.sets.some(x=>!x.wu&&num(x.r))).map(e=>`<li><span class="nm">${esc(e.n)}</span><span class="sub">${e.sets.filter(x=>!x.wu&&num(x.r)).map(x=>esc(x.w)+'×'+esc(x.r)).join(', ')}</span></li>`).join('')}</ul>
 <div class="row" style="margin-top:14px"><button class="btn pri grow" data-a="sharesess" data-id="${esc(s.id)}">Share</button>${fresh?'<button class="btn grow" data-a="close">Done</button>':`<button class="btn grow" data-a="opensess" data-id="${esc(s.id)}">Open</button>`}</div>`)}
/* rest timer */
let tEnd=0,tTot=0,tInt=null,actx=null;
function beep(){if(ST().sound===false)return;try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();[0,.25,.5].forEach(o=>{const os=actx.createOscillator(),g=actx.createGain();os.frequency.value=880;g.gain.setValueAtTime(.0001,actx.currentTime+o);g.gain.exponentialRampToValueAtTime(.3,actx.currentTime+o+.02);g.gain.exponentialRampToValueAtTime(.0001,actx.currentTime+o+.18);os.connect(g).connect(actx.destination);os.start(actx.currentTime+o);os.stop(actx.currentTime+o+.2)})}catch(e){}}
function unlockAudio(){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}}
function startTimer(sec){tTot=sec;tEnd=Date.now()+sec*1000;$('timer').classList.add('on');$('timer').classList.remove('end');clearInterval(tInt);tick();tInt=setInterval(tick,250)}
function tick(){const l=(tEnd-Date.now())/1000;const s=Math.max(0,Math.ceil(l));$('tLeft').textContent=mmss(s);
 const C=2*Math.PI*22;$('tRing').setAttribute('stroke-dashoffset',C*(1-clamp(l/tTot,0,1)));
 if(l<=0){clearInterval(tInt);$('tLbl').textContent='Go! Next set';$('timer').classList.add('end');beep();buzz([200,100,200]);if(window.restDone)restDone();setTimeout(()=>{if(Date.now()>=tEnd+7000)$('timer').classList.remove('on')},8000)}
 else $('tLbl').textContent='Rest'}
let wake=null;async function holdWake(){try{if('wakeLock' in navigator&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}}catch(e){}}
function releaseWake(){try{wake&&wake.release()}catch(e){}wake=null}
setInterval(()=>{const el=$('liveT');if(el&&cur&&cur.t0)el.textContent=mmss((Date.now()-cur.t0)/1000)},1000);

/* ================= FOOD ================= */
let fDate=today(),fMeal='Breakfast',pick=null,fTab='all';
const MEALS_DEF=['Breakfast','Lunch','Dinner','Snack'];
const nowMeal=()=>{const L=MEALSL(),h=new Date().getHours();if(fDate!==today())return L[0];const want=h<11?'Breakfast':h<15?'Lunch':h<20?'Dinner':'Snack';return L.includes(want)?want:L[Math.min(L.length-1,Math.floor(h/24*L.length))]};
const MEALSL=()=>(ST().mealNames&&ST().mealNames.length)?ST().mealNames:MEALS_DEF;
const dayRec=d=>S.days[d]||{id:d,items:[],steps:''};
const totals=d=>dayRec(d).items.reduce((a,x)=>({k:a.k+num(x.k),p:a.p+num(x.p),c:a.c+num(x.c),f:a.f+num(x.f)}),{k:0,p:0,c:0,f:0});
function setDay(d,fn){const rec=JSON.parse(JSON.stringify(dayRec(d)));rec.id=d;rec.items=rec.items||[];fn(rec);rec.u=Date.now();S.days[d]=rec;save()}
function renderFood(){
 const t=totals(fDate),T=tgt(fDate),rec=dayRec(fDate);
 const dayLbl=fDate===today()?'Today':fDate===addDays(today(),-1)?'Yesterday':nice(fDate);
 const water=rec.water||0,wg=ST().water||8;
 $('v-food').innerHTML=`<div class="top"><div><div class="eyebrow">Food</div><h1>${esc(dayLbl)}</h1></div><div class="row"><button class="icon-btn" data-a="fday" data-d="-1" aria-label="Previous day">‹</button><button class="icon-btn" data-a="fday" data-d="1" aria-label="Next day">›</button></div></div>
 <div class="card"><div class="row" style="gap:18px;flex-wrap:nowrap">${ring(t.k,T.k,'kcal left',Math.round(T.k-t.k))}<div class="grow">${macroBars(t,T,fDate)}</div></div>
 <p class="mute small" style="margin:6px 0 0">Eaten ${fmt(t.k)} of ${fmt(T.k)} kcal. Hit protein first ${I('protein')}</p></div>
 ${MEALSL().map(m=>{const its=rec.items.map((x,i)=>[x,i]).filter(([x])=>x.m===m),kc=its.reduce((a,[x])=>a+num(x.k),0);
  return `<div class="meal"><div class="hd"><h3>${m} <span class="mute small" style="font-weight:500">${kc?fmt(kc)+' kcal':''}</span></h3><button class="btn sm ${m===nowMeal()?'pri':''}" data-a="addfood" data-m="${m}">+ Add</button></div>
  ${its.map(([x,i])=>`<div class="fitem"><div class="nm">${esc(x.n)}<div class="sub">${esc(x.q||'')} · ${fmt(x.k)} kcal · P ${r1(x.p)} C ${r1(x.c)} F ${r1(x.f)}</div></div><button class="btn sm quiet" data-a="delfood" data-i="${i}" aria-label="Remove">${ic('x')}</button></div>`).join('')}
  ${its.length>1?`<button class="btn ghost sm" data-a="savemeal" data-m="${m}">Save as a meal</button>`:''}</div>`}).join('')}
 <div class="row" style="margin-bottom:12px"><button class="btn sm grow" data-a="copyday">Copy yesterday</button><button class="btn sm grow" data-a="quickadd">Quick add calories</button></div>
 <div class="card"><div class="hd"><h3>Water</h3><span class="mute small">${water} / ${wg} glasses (${ST().glass||250} ml)</span></div>
 <div class="water">${Array.from({length:Math.max(wg,water)},(_,i)=>`<i class="${i<water?'f':''}"></i>`).join('')}</div>
 <div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="fwater" data-d="-1">−</button><button class="btn sm grow" data-a="fwater" data-d="1">+ Glass</button></div></div>
 <div class="card"><h3 style="margin-bottom:10px">Steps and sleep</h3><div class="grid2">
 <label class="f">Steps (goal 8–10k)<input type="number" inputmode="numeric" id="fSteps" value="${esc(rec.steps||'')}" placeholder="0"></label>
 <label class="f">Sleep last night (h)<input type="number" inputmode="decimal" step="0.25" id="fSleep" value="${esc(rec.sleep||'')}" placeholder="0"></label></div></div>
 <p class="mute small" style="text-align:center">Values are typical averages. Check labels on packaged foods.</p>`}
const allFoods=()=>[...(ST().custom||[]).map(f=>({...f,mine:1})),...FOODS];
function recentFoods(){const seen=new Set(),out=[];const ds=Object.keys(S.days).sort().reverse().slice(0,30);
 for(const d of ds)for(const x of [...S.days[d].items].reverse()){if(!seen.has(x.n)){seen.add(x.n);out.push(x)}if(out.length>=25)return out}return out}
function foodSheet(m){fMeal=m;fTab='all';pick=null;
 sheet('Add to '+m,`<div class="grid3" style="margin-bottom:10px"><button class="btn sm" data-a="ai" data-m="describe">${ic('spark')} Describe</button><button class="btn sm" data-a="ai" data-m="photo">${ic('cam')} Photo</button><button class="btn sm" data-a="ai" data-m="label">${ic('tag')} Label</button></div><input id="fq" placeholder="Search foods" autocomplete="off">
 <div class="seg" style="margin:10px 0" id="fTabs"><button class="on" data-a="ftab" data-t="all">All</button><button data-a="ftab" data-t="recent">Recent</button><button data-a="ftab" data-t="fav">Saved</button><button data-a="ftab" data-t="meals">Meals</button></div>
 <div id="fPick"></div><div class="sres" id="fRes"></div>
 <details style="margin-top:12px"><summary>Create a food</summary><div class="grid2" style="margin-top:8px">
 <label class="f" style="grid-column:1/-1">Name<input id="cN"></label><label class="f">Per amount<input type="number" inputmode="decimal" id="cA" value="1"></label><label class="f">Unit<input id="cU" value="serving"></label>
 <label class="f">Calories<input type="number" inputmode="decimal" id="cK"></label><label class="f">Protein g<input type="number" inputmode="decimal" id="cP"></label><label class="f">Carbs g<input type="number" inputmode="decimal" id="cC"></label><label class="f">Fat g<input type="number" inputmode="decimal" id="cF"></label></div>
 <button class="btn block" style="margin-top:8px" data-a="savecustom">Save to my foods</button></details>
 `,()=>{$('fq').oninput=foodResults;foodResults()})}
function foodResults(){const q=($('fq')?.value||'').trim().toLowerCase(),favs=ST().favs||[];let list;
 document.querySelectorAll('#fTabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===fTab));
 if(fTab==='meals'){const ms=(ST().meals||[]).filter(x=>!q||x.n.toLowerCase().includes(q));
  $('fRes').innerHTML=ms.map((x,i)=>`<button class="fr" data-a="addmeal" data-i="${(ST().meals||[]).indexOf(x)}"><span><b>${esc(x.n)}</b><div class="sub">${x.items.length} items · ${fmt(x.items.reduce((a,y)=>a+num(y.k),0))} kcal · P ${fmt(x.items.reduce((a,y)=>a+num(y.p),0))}</div></span><span class="red">+</span></button>`).join('')||'<div class="empty">Log a few foods in one meal, then tap "Save as a meal" to reuse it in one tap.</div>';return}
 if(fTab==='recent'){const r=recentFoods().filter(x=>!q||x.n.toLowerCase().includes(q));
  $('fRes').innerHTML=r.map((x,i)=>`<button class="fr" data-a="readd" data-x="${esc(JSON.stringify({n:x.n,q:x.q,k:x.k,p:x.p,c:x.c,f:x.f}))}"><span><b>${esc(x.n)}</b><div class="sub">${esc(x.q||'')} · ${fmt(x.k)} kcal</div></span><span class="red">+</span></button>`).join('')||'<div class="empty">Foods you log show up here.</div>';return}
 list=allFoods().filter(f=>(!q||f.n.toLowerCase().includes(q))&&(fTab!=='fav'||favs.includes(f.n)||f.mine));
 const all=allFoods();
 $('fRes').innerHTML=list.slice(0,60).map(f=>`<button class="fr" data-a="pickfood" data-i="${all.indexOf(f)}"><span><b>${esc(f.n)}</b><div class="sub">${esc(f.a)} ${esc(f.u)} · ${fmt(f.k)} kcal · P ${r1(f.p)}</div></span><span class="${favs.includes(f.n)?'red':'mute'}">${favs.includes(f.n)?ic('star'):ic('chev')}</span></button>`).join('')||`<div class="empty">No match. Create it below or use Quick add.</div>`}
function pickFood(f){pick=f;const favs=ST().favs||[];
 $('fPick').innerHTML=`<div class="card flat"><div class="hd"><h3>${esc(f.n)}</h3><button class="btn sm quiet" data-a="fav">${favs.includes(f.n)?ic('star')+' Saved':ic('star',{solid:false})+' Save'}</button></div>
 <div class="row"><label class="f grow">Amount (${esc(f.u)})<input type="number" inputmode="decimal" id="fAmt" value="${f.a}"></label></div>
 <div class="row" style="margin-top:8px">${[.5,1,1.5,2].map(x=>`<button class="btn sm grow" data-a="mult" data-x="${x}">${x}×</button>`).join('')}</div>
 <p class="mute small" id="fPrev"></p><button class="btn pri block" data-a="logfood">Add to ${esc(fMeal)}</button></div>`;
 const pv=()=>{const r=num($('fAmt').value)/f.a;$('fPrev').textContent=`${fmt(f.k*r)} kcal · Protein ${r1(f.p*r)} g · Carbs ${r1(f.c*r)} g · Fat ${r1(f.f*r)} g`};$('fAmt').oninput=pv;pv();$('fRes').innerHTML=''}
function quickAdd(){sheet('Quick add',`<p class="mute small">For restaurant meals or anything not in the list. Rough numbers are better than nothing.</p>
 <div class="grid2"><label class="f" style="grid-column:1/-1">Name<input id="qN" placeholder="e.g. Burrito bowl"></label><label class="f">Calories<input type="number" inputmode="decimal" id="qK"></label><label class="f">Protein g<input type="number" inputmode="decimal" id="qP"></label><label class="f">Carbs g<input type="number" inputmode="decimal" id="qC"></label><label class="f">Fat g<input type="number" inputmode="decimal" id="qF"></label>
 <label class="f" style="grid-column:1/-1">Meal<select id="qM">${MEALSL().map(m=>`<option>${m}</option>`).join('')}</select></label></div><button class="btn pri block" style="margin-top:10px" data-a="doquick">Add</button>`)}

/* ================= CARDIO (GPS) ================= */
let gps=null; // {type,pts:[],dist,start,paused,pausedAt,pauseTot,watch,splits:[],lastSplitAt}
function hav(a,b){const R=6371,dLa=(b[0]-a[0])*Math.PI/180,dLo=(b[1]-a[1])*Math.PI/180,x=Math.sin(dLa/2)**2+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const gpsElapsed=()=>gps?((gps.paused?gps.pausedAt:Date.now())-gps.start-gps.pauseTot)/1000:0;
function renderCardio(){
 if(gps){renderLive();return}
 const runs=Object.values(S.runs).sort((a,b)=>a.id<b.id?1:-1);
 const prs=cardioPRs();
 const wkKm=Object.values(S.runs).filter(r=>r.date>=monOf(today())).reduce((a,r)=>a+num(r.km),0);
 const mKm=Object.values(S.runs).filter(r=>r.date>=today().slice(0,8)+'01').reduce((a,r)=>a+num(r.km),0);
 $('v-cardio').innerHTML=`<div class="top"><div><div class="eyebrow">Cardio</div><h1>Run, walk, ride</h1></div></div>
 <div class="card"><div class="seg" id="ctype">${['run','walk','ride','hike'].map(t=>`<button class="${(ST().lastType||'walk')===t?'on':''}" data-a="ctype" data-t="${t}">${actIcon(t)} ${actName(t)}</button>`).join('')}</div>
 <label class="btn pri block" style="margin-top:12px;min-height:54px;font-size:17px">${ic('route')} Import a run from your watch or app<input type="file" id="gpxFile" accept=".gpx,application/gpx+xml,application/xml,text/xml" hidden></label>
 <p class="mute small" style="margin:8px 0 0">Record as usual with your watch, Apple Fitness or Strava, then export the activity as a GPX file and pick it here. You get the route, splits and records. ${I('gpx')}</p></div>
 <div class="card"><div class="hd"><h3>Log manually</h3></div><p class="mute small" style="margin-top:0">Treadmill, class, or no file? Add the distance and time.</p>
 <div class="grid2"><label class="f">Date<input type="date" id="rDate" value="${today()}"></label><label class="f">Type<select id="rType">${['run','walk','ride','hike'].map(t=>`<option value="${t}" ${(ST().lastType||'walk')===t?'selected':''}>${actName(t)}</option>`).join('')}</select></label>
 <label class="f">Distance km<input type="number" inputmode="decimal" id="rKm"></label><label class="f">Time (mm:ss or h:mm:ss)<input id="rTime" placeholder="32:30"></label></div>
 <button class="btn block" style="margin-top:10px" data-a="addrun">Save activity</button></div>
 ${runs.length?`<div class="kpis"><div class="kpi"><b>${r1(wkKm)} km</b><span>this week</span></div><div class="kpi"><b>${r1(mKm)} km</b><span>this month</span></div></div>
 <div class="card"><div class="hd"><h3>Personal records</h3></div><ul class="list">${prs.filter(x=>x[1]!=='–').map(([n,v])=>`<li><span class="nm">${n}</span><b>${v}</b></li>`).join('')||'<li class="mute">Run 1 km or more to set your first record.</li>'}</ul></div>`:''}
 <div class="card"><div class="hd"><h3>Screen-on tracking</h3></div><p class="mute small" style="margin-top:0">Track with this phone's GPS. iPhones pause web apps when the screen locks, so the screen stays on while recording. Best with the phone on a bike mount or armband.</p>
 <button class="btn block" data-a="gpsstart">${ic('dot',{fill:1})} Start tracking</button></div>
 <div class="card"><div class="hd"><h3>Activities</h3></div>${runs.length?'<ul class="list">'+runs.slice(0,30).map(r=>`<li><span class="li-ic">${actIcon(r.type)}</span><span class="nm"><b>${esc(actName(r.type))}</b> <span class="sub">${nice(r.date)}</span><div class="sub">${r1(num(r.km))} km · ${mmss(r.sec)} · ${mmss(r.sec/num(r.km))}/km</div></span><button class="btn sm" data-a="sumrun" data-id="${esc(r.id)}">View</button></li>`).join('')+'</ul>':'<div class="empty">No activities yet. Start with a 20-minute walk.</div>'}</div>`}
function cardioPRs(){const rs=Object.values(S.runs).filter(r=>(r.type||'run')==='run'&&num(r.km)>0);
 const best=d=>{const c=rs.filter(r=>num(r.km)>=d).map(r=>r.best&&r.best[d]?r.best[d]:r.sec/num(r.km)*d);return c.length?mmss(Math.min(...c)):'–'};
 const longest=Object.values(S.runs).reduce((m,r)=>Math.max(m,num(r.km)),0);
 return[['Fastest 1 km',best(1)],['Fastest 5 km',best(5)],['Fastest 10 km',best(10)],['Longest activity',longest?r1(longest)+' km':'–']]}
function gpsStart(){if(!navigator.geolocation){toast('GPS is not available on this device');return}
 const type=ST().lastType||'walk';
 gps={type,pts:[],dist:0,start:Date.now(),paused:false,pausedAt:0,pauseTot:0,splits:[],lastSplitSec:0,acc:null};
 gps.watch=navigator.geolocation.watchPosition(onPos,err=>{toast(err.code===1?'Location permission denied. Allow it in Settings › Privacy › Location Services.':'GPS signal problem: '+esc(err.message))},{enableHighAccuracy:true,maximumAge:0,timeout:20000});
 holdWake();renderCardio();gps.int=setInterval(()=>{if(view==='cardio')updLive()},1000)}
function onPos(p){if(!gps||gps.paused)return;const c=p.coords;gps.acc=c.accuracy;if(c.accuracy>35)return;
 const pt=[c.latitude,c.longitude,Date.now(),c.altitude||null];const last=gps.pts[gps.pts.length-1];
 if(last){const d=hav(last,pt);if(d<0.004)return;if(d/((pt[2]-last[2])/3600000)>(gps.type==='ride'?80:30))return;gps.dist+=d;
  const kmDone=Math.floor(gps.dist);if(kmDone>gps.splits.length){const el=gpsElapsed();gps.splits.push(el-gps.lastSplitSec);gps.lastSplitSec=el;buzz(300);toast(`Km ${kmDone}: ${mmss(gps.splits[gps.splits.length-1])}`)}}
 gps.pts.push(pt);if(view==='cardio')updLive()}
function renderLive(){$('v-cardio').innerHTML=`<div class="top"><div><div class="eyebrow">Recording</div><h1>${actIcon(gps.type)} ${actName(gps.type)}</h1></div><span class="tag red" id="gAcc">GPS…</span></div>
 <div class="card" style="text-align:center"><div class="mute small">TIME</div><div class="big" style="font-size:64px" id="gT">0:00</div>
 <div class="grid2" style="margin-top:16px"><div><div class="big" style="font-size:36px" id="gD">0.00</div><div class="mute small">km</div></div><div><div class="big" style="font-size:36px" id="gP">–</div><div class="mute small">avg pace /km</div></div></div></div>
 <div class="card"><svg id="gRoute" class="ch" style="height:220px"></svg></div>
 <div class="row"><button class="btn grow" style="min-height:58px" data-a="gpspause" id="gPause">${gps.paused?ic('play')+' Resume':ic('pause')+' Pause'}</button><button class="btn pri grow" style="min-height:58px" data-a="gpsstop">${ic('stop')} Finish</button></div>
 <button class="btn quiet block" data-a="gpsdiscard" style="margin-top:8px">Discard</button>`;updLive()}
function updLive(){if(!gps||!$('gT'))return;const el=gpsElapsed();$('gT').textContent=mmss(el);$('gD').textContent=gps.dist.toFixed(2);$('gP').textContent=gps.dist>.05?mmss(el/gps.dist):'–';
 $('gAcc').textContent=gps.acc==null?'Finding GPS…':gps.acc<=15?'GPS strong':gps.acc<=35?'GPS ok':'GPS weak';drawRoute($('gRoute'),gps.pts)}
function drawRoute(svg,pts){if(!svg)return;const W=svg.clientWidth||600,H=svg.clientHeight||220;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(pts.length<2){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" style="fill:var(--mute)" font-size="14">Your route will draw here</text>`;return}
 const la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]),k=Math.cos(la[0]*Math.PI/180);
 const x0=Math.min(...lo)*k,x1=Math.max(...lo)*k,y0=Math.min(...la),y1=Math.max(...la),sc=Math.min((W-30)/((x1-x0)||1e-9),(H-30)/((y1-y0)||1e-9));
 const ox=(W-(x1-x0)*sc)/2,oy=(H-(y1-y0)*sc)/2,X=p=>ox+(p[1]*k-x0)*sc,Y=p=>H-oy-(p[0]-y0)*sc;
 const d=pts.map((p,i)=>(i?'L':'M')+X(p).toFixed(1)+' '+Y(p).toFixed(1)).join('');
 svg.innerHTML=`<path d="${d}" fill="none" style="stroke:var(--red)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(pts[0])}" cy="${Y(pts[0])}" r="6" style="fill:var(--ok)"/><circle cx="${X(pts[pts.length-1])}" cy="${Y(pts[pts.length-1])}" r="6" style="fill:var(--card);stroke:var(--red)" stroke-width="3"/>`}
function bestEfforts(pts){const out={};for(const d of [1,5,10]){let best=Infinity,j=0,cum=[0];for(let i=1;i<pts.length;i++)cum[i]=cum[i-1]+hav(pts[i-1],pts[i]);
  for(let i=0;i<pts.length;i++){while(j<pts.length&&cum[j]-cum[i]<d)j++;if(j>=pts.length)break;best=Math.min(best,(pts[j][2]-pts[i][2])/1000)}if(best<Infinity)out[d]=best}return out}
function gpsStop(){navigator.geolocation.clearWatch(gps.watch);clearInterval(gps.int);releaseWake();
 const sec=gpsElapsed();if(gps.dist<0.05){toast('Too short to save');gps=null;renderCardio();return}
 const date=today(),id=date+'_'+uid();
 const r={id,date,type:gps.type,km:r1(gps.dist*100)/100||gps.dist,sec:Math.round(sec),start:gps.start,splits:gps.splits.map(Math.round),pts:simplify(gps.pts),best:bestEfforts(gps.pts),u:Date.now()};
 r.km=Math.round(gps.dist*100)/100;
 const climb=gps.pts.reduce((a,p,i)=>i&&p[3]!=null&&gps.pts[i-1][3]!=null&&p[3]>gps.pts[i-1][3]?a+(p[3]-gps.pts[i-1][3]):a,0);if(climb)r.climb=Math.round(climb);
 S.runs[id]=r;save();gps=null;renderCardio();runSummary(id,true)}
function simplify(pts){if(pts.length<=600)return pts.map(p=>[+p[0].toFixed(6),+p[1].toFixed(6),p[2]]);const step=Math.ceil(pts.length/600);return pts.filter((p,i)=>i%step===0||i===pts.length-1).map(p=>[+p[0].toFixed(6),+p[1].toFixed(6),p[2]])}
function runSummary(id,fresh){const r=S.runs[id];if(!r)return;
 sheet(fresh?'Nice work':actName(r.type)+' · '+nice(r.date),`<div class="kpis"><div class="kpi"><b>${r1(num(r.km))} km</b><span>distance</span></div><div class="kpi"><b>${mmss(r.sec)}</b><span>time</span></div><div class="kpi"><b>${mmss(r.sec/num(r.km))}</b><span>avg pace /km</span></div><div class="kpi"><b>${fmt(estKcal(r))}</b><span>kcal (estimate)</span></div></div>
 ${r.pts&&r.pts.length>1?'<div class="card flat"><svg id="rRoute" class="ch"></svg></div>':''}
 ${r.splits&&r.splits.length?`<h3>Splits</h3><ul class="list">${r.splits.map((s,i)=>`<li><span class="nm">Km ${i+1}</span><div class="bar grow" style="max-width:50%"><i style="width:${Math.min(100,Math.min(...r.splits)/s*100)}%"></i></div><b>${mmss(s)}</b></li>`).join('')}</ul>`:''}
 ${r.climb?`<p class="mute small">Elevation gain about ${r.climb} m.</p>`:''}
 <div class="row" style="margin-top:14px"><button class="btn pri grow" data-a="sharerun" data-id="${esc(id)}">Share</button><button class="btn danger" data-a="delrun" data-id="${esc(id)}">Delete</button></div>`,()=>{if(r.pts)drawRoute($('rRoute'),r.pts)})}
function estKcal(r){const kg=(weighList().pop()?.w||S.profile.weight||70)/(U()==='kg'?1:2.2046);const met={walk:3.5,hike:6,ride:7,run:9.8}[r.type||'run'];const sp=num(r.km)/(r.sec/3600);
 const m=r.type==='run'?Math.max(7,sp*1.0):r.type==='walk'?(sp>6?5:3.5):met;return m*kg*r.sec/3600}

/* ================= PROGRESS ================= */
let wRange=90;
function renderProgress(){
 const st=ST(),list=weighList(),t=today(),u=U();
 const lastW=list[list.length-1],a=lastW?avg7(list,lastW.id):null,aPrev=lastW?avg7(list,addDays(lastW.id,-7)):null;
 const startW=list.length?num(list[0].w):num(S.profile.weight),goal=num(st.goal);
 const rate=a!=null&&aPrev!=null?aPrev-a:null;
 const toGo=goal?(a??startW)-goal:null;
 const eta=goal&&rate&&Math.sign(rate)===Math.sign(toGo)&&Math.abs(rate)>.05?addDays(t,Math.round(Math.abs(toGo/rate)*7)):null;
 const pct=goal&&startW!==goal?clamp(((startW-(a??startW))/(startW-goal))*100,0,100):0;
 const w=Math.max(1,weekOf(t)),L=st.auto!==false?autoPlan(w):null,cw=L?L[L.length-1]:null,M=macrosFor(cw?cw.k:st.k);
 const rd=readiness();
 $('v-progress').innerHTML=`<div class="top"><div><div class="eyebrow">Progress</div><h1>Your trends</h1></div></div>
 <div class="kpis"><div class="kpi"><b>${a!=null?r1(a)+' '+u:'–'}</b><span>7-day average ${I('avg')}</span></div><div class="kpi">${rate!=null?`<b>${(rate>=0?'−':'+')+r1(Math.abs(rate))+' '+u}</b>`:`<b class="kpi-wait">Ready next week</b>`}<span>vs last week</span></div>
 <div class="kpi"><b>${goal?r1(Math.abs(toGo))+' '+u:'–'}</b><span>${goal?'to go to '+goal:'Set a goal weight in Settings'}</span></div><div class="kpi"><b>${eta?parse(eta).toLocaleDateString(undefined,{month:'short',year:'numeric'}):'–'}</b><span>goal date at this pace</span></div></div>
 ${goal?`<div class="card"><div class="row between small"><span>Start ${r1(startW)}</span><b>${Math.round(pct)}% there</b><span>Goal ${goal}</span></div><div class="bar" style="margin-top:6px"><i style="width:${pct}%"></i></div></div>`:''}
 <details class="card wpast"><summary><b>Log a past weigh-in or measurements</b></summary><p class="mute small">Today's weigh-in is on the Today tab. Use this for other dates or to add measurements.</p><div class="grid2"><label class="f">Date<input type="date" id="gDate" value="${t}"></label><label class="f">Weight (${u})<input type="number" inputmode="decimal" id="gW"></label></div>
 <details style="margin-top:8px"><summary>Measurements (${LEN()}, weekly)</summary><div class="grid2" style="margin-top:8px">${MEASL().map(([k,l])=>`<label class="f">${l}<input type="number" inputmode="decimal" id="gm_${k}"></label>`).join('')}</div></details>
 <button class="btn block" style="margin-top:10px" data-a="weigh">Save</button><p class="mute small">Weigh every morning after the bathroom. Measure your waist once a week at the belly button.</p></details>
 <div class="card"><div class="hd"><h3>Weight</h3><div class="seg" style="width:170px">${[[30,'1M'],[90,'3M'],[3650,'All']].map(([d,l])=>`<button class="${wRange===d?'on':''}" data-a="wrange" data-d="${d}">${l}</button>`).join('')}</div></div><svg class="ch" id="gChart"></svg><p class="mute tiny">Dots: daily weigh-ins. Line: 7-day average. Dashed: goal.</p></div>
 <div class="card"><div class="hd"><h3>Weekly check-in</h3>${I('tdee')}</div>${L?`<p style="margin-top:0"><b>Week ${w}: ${fmt(M.k)} kcal</b><br><span class="small">Protein ${M.p} g · Carbs ${M.c} g · Fat ${M.f} g</span><br><span class="mute">${esc(cw.why)}</span></p>
 <ul class="list">${L.slice(-6).reverse().map(x=>`<li><span class="nm">Week ${x.w} <span class="sub">${short(x.mon)}</span></span><span>${fmt(x.k)} kcal${x.ch?` <b class="${x.ch>0?'okc':'red'}">${x.ch>0?'+':'−'}${Math.abs(x.ch)}</b>`:''}</span></li>`).join('')}</ul>
 <p class="mute tiny">Updates every Monday from last week's weigh-ins, waist and lifts.</p>`:`<p class="mute">Automatic targets are off. Your fixed target is ${fmt(st.k)} kcal.</p>`}</div>
 <div class="card"><div class="hd"><h3>Estimated calorie burn</h3>${I('tdee')}</div>${tdeeHTML()}</div>
 <div class="card"><div class="hd"><h3>Nutrition trends</h3></div>${nutritionTrendsHTML()}</div>
 <div class="card"><div class="hd"><h3>Training consistency</h3><span class="tag red">${ic('bolt')} ${streakWeeks()} wk</span></div><div class="heat" id="heat"></div><p class="mute tiny" style="margin-top:6px">Last 16 weeks. Darker = more sets.</p></div>
 <div class="card"><div class="hd"><h3>Sets per muscle this week</h3>${I('volume')}</div><div class="vol">${volumeHTML()}</div></div>
 <div class="card"><div class="hd"><h3>Muscle readiness</h3>${I('ready')}</div><div class="grid2">${Object.entries(rd).map(([m,v])=>`<div><div class="row between small"><span>${m}</span><b>${v}%</b></div><div class="bar"><i class="${v>=80?'ok':v>=60?'over':'low'}" style="width:${v}%"></i></div></div>`).join('')}</div><p class="mute tiny" style="margin-top:8px">Full colour: ready. Yellow: train it, but keep a rep or two in reserve. Faded: still recovering.</p></div>
 <div class="card"><div class="hd"><h3>Strength</h3>${I('e1rm')}</div><select id="gLift"></select><svg class="ch" id="gLiftChart" style="margin-top:8px"></svg><div class="mute small" id="gLiftNote"></div></div>
 <div class="card"><div class="hd"><h3>Personal records</h3></div>${prTable()}</div>
 <div class="card"><div class="hd"><h3>Rep ranges, last 4 weeks</h3>${I('range')}</div>${repRangeHTML()}</div>
 <div class="card"><div class="hd"><h3>Measurements</h3></div>${measHTML()}</div>
 <div class="card"><div class="hd"><h3>Sleep and steps, last 7 days</h3></div>${habitsHTML()}</div>
 <div class="card"><div class="hd"><h3>Progress photos</h3></div><p class="mute small" style="margin-top:0">Same spot, light and time of day every 2–4 weeks. Photos stay on this phone and are not in backups.</p>
 <div class="grid2"><select id="pPose" aria-label="Photo pose"><option>Front</option><option>Side</option><option>Back</option></select><label class="btn">${ic('cam')} Add photo<input type="file" accept="image/*" id="pFile" hidden></label></div><div id="pCmp" style="margin-top:10px"></div><div id="pGrid"></div></div>
 <div class="card"><div class="hd"><h3>Recent weigh-ins</h3></div><ul class="list">${list.slice(-10).reverse().map(x=>`<li><span class="nm">${nice(x.id)}</span><span>${esc(x.w)} ${u}${x.waist?' · waist '+esc(x.waist):''}</span><button class="btn sm quiet" data-a="delweigh" data-id="${esc(x.id)}" aria-label="Delete">${ic('x')}</button></li>`).join('')||'<li class="mute">No weigh-ins yet.</li>'}</ul></div>`;
 $('v-progress').insertAdjacentHTML('beforeend',challengesHTML());drawWeights();heat();liftSelect();renderPhotos();
}
const MEAS_DEF=[['waist','Waist'],['chest','Chest'],['arms','Arms (flexed)'],['hips','Hips'],['thigh','Thigh'],['neck','Neck']];
const MEASL=()=>(ST().meas&&ST().meas.length)?ST().meas:MEAS_DEF;
function drawWeights(){const list=weighList(),from=addDays(today(),-wRange);const pts=list.filter(x=>x.id>=from).map(x=>({x:+parse(x.id),y:num(x.w),y2:avg7(list,x.id)}));
 const few=list.length<3;chart($('gChart'),few?[]:pts,{goal:num(ST().goal)||null,y2:1,empty:list.length?`Weigh in 3 times to see your trend. ${list.length} of 3 so far.`:'Log your first weigh-in to start the chart'})}
function chart(svg,pts,opt){if(!svg)return;const W=svg.clientWidth||600,H=svg.clientHeight||200,L=40,R=8,T=12,B=24;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 if(!pts.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" style="fill:var(--mute)" font-size="14">${esc(opt.empty||'')}</text>`;return}
 const xs=pts.map(p=>p.x),ys0=pts.flatMap(p=>[p.y,p.y2]).filter(v=>v!=null);if(opt.goal){const lo=Math.min(...ys0),hi=Math.max(...ys0);if(opt.goal<lo-(hi-lo+2)*1.5||opt.goal>hi+(hi-lo+2)*1.5)opt={...opt,goal:null}}const ys=ys0.concat(opt.goal?[opt.goal]:[]);
 let x0=Math.min(...xs),x1=Math.max(...xs);if(x1===x0){x0-=864e5*3;x1+=864e5*3}
 let y0=Math.min(...ys),y1=Math.max(...ys);const pY=Math.max(1,(y1-y0)*.12);y0-=pY;y1+=pY;
 const X=x=>L+(x-x0)/(x1-x0)*(W-L-R),Y=y=>T+(1-(y-y0)/(y1-y0))*(H-T-B);let g='';
 for(let i=0;i<=3;i++){const v=y0+(y1-y0)*i/3;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end" font-size="11" style="fill:var(--mute)">${Math.round(v)}</text>`}
 g+=`<text x="${L}" y="${H-5}" font-size="11" style="fill:var(--mute)">${short(ymd(new Date(x0)))}</text><text x="${W-R}" y="${H-5}" text-anchor="end" font-size="11" style="fill:var(--mute)">${short(ymd(new Date(x1)))}</text>`;
 if(opt.goal)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(opt.goal)}" y2="${Y(opt.goal)}" style="stroke:var(--ok)" stroke-dasharray="5 5" stroke-width="1.5"/>`;
 const line=pts.filter(p=>(opt.y2?p.y2:p.y)!=null).map((p,i)=>(i?'L':'M')+X(p.x).toFixed(1)+' '+Y(opt.y2?p.y2:p.y).toFixed(1)).join('');
 if(!opt.y2)g+=`<path d="${line}L${X(pts[pts.length-1].x)} ${H-B}L${X(pts[0].x)} ${H-B}Z" style="fill:var(--redbg)"/>`;
 g+=pts.map(p=>`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${opt.dot||3}" style="fill:${opt.y2?'var(--mute2)':'var(--red)'}"/>`).join('');
 g+=`<path d="${line}" fill="none" style="stroke:var(--red)" stroke-width="2.5" stroke-linejoin="round"/>`;svg.innerHTML=g}
function heat(){const el=$('heat');if(!el)return;const end=addDays(monOf(today()),6),start=addDays(monOf(today()),-15*7);const byDate={};
 Object.values(S.sessions).forEach(s=>byDate[s.date]=(byDate[s.date]||0)+doneSets(s));Object.values(S.runs).forEach(r=>byDate[r.date]=(byDate[r.date]||0)+8);
 let h='';for(let d=start;d<=end;d=addDays(d,1)){const v=byDate[d]||0;h+=`<i class="${d>today()?'fut':v>=18?'l3':v>=10?'l2':v>0?'l1':''}" title="${d}"></i>`}el.innerHTML=h}
function volumeHTML(){const mon=monOf(today()),c={};Object.values(S.sessions).filter(s=>s.date>=mon).forEach(s=>s.ex.forEach(e=>{const n=e.sets.filter(x=>!x.wu&&(x.d||num(x.r))).length;if(n){const m=muscleOf(e.n);c[m]=(c[m]||0)+n}}));
 const ms=['Chest','Back','Shoulders','Biceps','Triceps','Quads','Hamstrings','Glutes','Calves','Abs'];
 return ms.map(m=>{const v=c[m]||0;return `<div><div class="row between"><span>${m}</span><span class="mute">${v} set${v===1?"":"s"}</span></div><div class="bar"><i class="${v>=10?'ok':'low'}" style="width:${Math.min(100,v/20*100)}%"></i></div></div>`}).join('')+'<p class="mute tiny">Full colour = 10 or more sets, a good weekly target for growth.</p>'}
function liftSelect(){const sel=$('gLift');const names=[...new Set(Object.values(S.sessions).flatMap(s=>s.ex.filter(e=>e.sets.some(x=>!x.wu&&num(x.w)&&num(x.r))).map(e=>e.n)))].sort();
 sel.innerHTML=names.map(n=>`<option>${esc(n)}</option>`).join('')||'<option value="">Log a workout to see strength trends</option>';if(liftSelect.v&&names.includes(liftSelect.v))sel.value=liftSelect.v;
 sel.onchange=()=>{liftSelect.v=sel.value;drawLift()};drawLift()}
function drawLift(){const n=$('gLift').value,H=n?histFor(n):[];chart($('gLiftChart'),H.map(h=>({x:+parse(h.date),y:Math.round(h.best)})),{dot:4,empty:'No logged sets yet'});
 $('gLiftNote').textContent=H.length>1?`${n}: ${Math.round(H[0].best)} → ${Math.round(H[H.length-1].best)} ${U()} estimated 1-rep max (${H[H.length-1].best>=H[0].best?'+':''}${Math.round((H[H.length-1].best/H[0].best-1)*100)}%).`:'Best estimated 1-rep max per session.'}
function prTable(){const best={};Object.values(S.sessions).forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(x.wu||!num(x.w)||!num(x.r))return;const v=e1rm(num(x.w),num(x.r));if(!best[e.n]||v>best[e.n].v)best[e.n]={v,w:x.w,r:x.r,d:s.date}})));
 const rows=Object.entries(best).sort((a,b)=>b[1].v-a[1].v).slice(0,12);
 return rows.length?`<table class="t"><thead><tr><th>Exercise</th><th>Best set</th><th>e1RM</th></tr></thead><tbody>${rows.map(([n,b])=>`<tr><td>${esc(n)}<div class="tiny mute">${short(b.d)}</div></td><td>${esc(b.w)} × ${esc(b.r)}</td><td><b>${Math.round(b.v)}</b></td></tr>`).join('')}</tbody></table>`:'<div class="empty">Records appear as you log sets.</div>'}
function measHTML(){const ms=Object.values(S.weighs).sort((a,b)=>a.id<b.id?-1:1);const rows=MEASL().map(([k,l])=>{const xs=ms.filter(x=>num(x[k]));if(!xs.length)return'';const f=xs[0],z=xs[xs.length-1],d=num(z[k])-num(f[k]);
  const good=(k==='waist'||k==='hips')?d<0:d>0;return `<tr><td>${l}</td><td>${esc(f[k])}</td><td>${esc(z[k])}</td><td><b class="${d===0?'':good?'okc':'red'}">${d>0?'+':d<0?'−':''}${r1(Math.abs(d))}</b></td></tr>`}).join('');
 return rows?`<table class="t"><thead><tr><th>Body part (${LEN()})</th><th>First</th><th>Latest</th><th>Change</th></tr></thead><tbody>${rows}</tbody></table><p class="mute tiny">Waist down while arms and chest hold steady means you are losing fat and keeping muscle.</p>`:'<div class="empty">Add your waist in Weigh in › Measurements once a week.</div>'}
function habitsHTML(){const t=today(),d7=Array.from({length:7},(_,i)=>addDays(t,i-6)),hs=d7.map(d=>dayRec(d)),stp=hs.map(h=>num(h.steps)),slp=hs.map(h=>num(h.sleep));
 const av=a=>{const x=a.filter(Boolean);return x.length?x.reduce((p,q)=>p+q)/x.length:0};
 const lb=`<div class="habl">${d7.map(d=>`<span>${parse(d).toLocaleDateString(undefined,{weekday:'narrow'})}</span>`).join('')}</div>`;
 const bar=(arr,max,hit)=>`<div class="hab">${arr.map(v=>`<i class="${hit(v)?'hit':''}" style="height:${Math.min(100,v/max*100)}%"></i>`).join('')}</div>`+lb;
 return `<div class="grid2"><div><b>${fmt(av(stp))}</b> <span class="mute small">avg steps</span>${bar(stp,12000,v=>v>=8000)}</div><div><b>${r1(av(slp))} h</b> <span class="mute small">avg sleep</span>${bar(slp,9,v=>v>=7)}</div></div><p class="mute tiny">Log both on the Food tab. Highlighted = goal hit.</p>`}
async function renderPhotos(){let ps=[];try{ps=(await idb.all()).sort((a,b)=>a.date<b.date?1:-1)}catch(e){}
 const fr=ps.filter(p=>p.pose==='Front');if(!$('pGrid'))return;
 $('pCmp').innerHTML=fr.length>1?`<div class="cmp"><figure><img alt="First front photo" src="${fr[fr.length-1].img}"><figcaption>First · ${short(fr[fr.length-1].date)}</figcaption></figure><figure><img alt="Latest front photo" src="${fr[0].img}"><figcaption>Latest · ${short(fr[0].date)}</figcaption></figure></div>`:'';
 $('pGrid').innerHTML=ps.length?`<div class="ph">${ps.map(p=>`<figure><img alt="${esc(p.pose)} photo" src="${p.img}"><figcaption>${esc(p.pose)} · ${short(p.date)}</figcaption><button class="icon-btn" style="position:absolute;top:4px;right:4px;width:28px;height:28px;font-size:13px" data-a="delphoto" data-id="${esc(p.id)}" aria-label="Delete">${ic('x')}</button></figure>`).join('')}</div>`:'<div class="empty">No photos yet. Take front, side and back as your starting point.</div>';
 $('pFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const img=await shrink(f);await idb.put({id:uid(),date:today(),pose:$('pPose').value,img});toast('Photo saved');renderPhotos()}catch(err){toast('Could not read that image')}e.target.value=''}}
function shrink(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file),im=new Image();im.onload=()=>{const m=900,sc=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(url);res(cv.toDataURL('image/jpeg',.8))};im.onerror=()=>{URL.revokeObjectURL(url);rej()};im.src=url})}


/* ================= insights: adaptive TDEE, nutrition trends, rep ranges ================= */
function estTDEE(win=21){const t=today(),from=addDays(t,-win+1),list=weighList();
 const logged=[];for(let d=from;d<=t;d=addDays(d,1)){const k=totals(d).k;if(k>=800)logged.push(k)}
 const a0=avg7(list,addDays(from,6)),a1=avg7(list,t);
 if(logged.length<10||a0==null||a1==null||list.filter(x=>x.id>=from).length<8)return{ok:false,logged:logged.length,need:10};
 const intake=logged.reduce((a,b)=>a+b)/logged.length,perDay=(a0-a1)/(win-6),kcalPer=U()==='kg'?7700:3500;
 return{ok:true,tdee:Math.round((intake+perDay*kcalPer)/10)*10,intake:Math.round(intake),perWeek:perDay*7,logged:logged.length}}
function tdeeHTML(){const e=estTDEE(),st=ST();
 if(!e.ok)return `<p class="mute" style="margin:0">Log food on at least 10 of the last 21 days and weigh in most mornings. Then the app calculates what you really burn from your intake and weight trend. <b>${e.logged}/10</b> full days logged so far. A day counts once it has at least 800 kcal logged, so half-logged days do not skew the result.</p><p class="mute small">Starting estimate from your stats: ${fmt(st.maint||0)} kcal.</p>`;
 return `<div class="big">${fmt(e.tdee)} <span style="font-size:16px" class="mute">kcal/day</span></div>
 <p class="mute small">You ate ${fmt(e.intake)} kcal a day on average and your trend moved ${e.perWeek>=0?'down':'up'} ${r1(Math.abs(e.perWeek))} ${U()} a week, so your real maintenance is about ${fmt(e.tdee)}. ${st.maint?`Your starting estimate was ${fmt(st.maint)}.`:''}</p>`}
function nutritionTrendsHTML(){const t=today(),T=tgt(t),days=Array.from({length:14},(_,i)=>addDays(t,i-13));
 const tots=days.map(d=>totals(d)),logged=tots.filter(x=>x.k>=300);
 if(logged.length<2)return '<div class="empty">Log a few days of food to see your averages and trends.</div>';
 const av=k=>logged.reduce((a,x)=>a+x[k],0)/logged.length;
 const pHit=logged.filter((x,i)=>x.p>=T.p*.9).length;
 const max=Math.max(T.k*1.3,...tots.map(x=>x.k));
 return `<div class="grid4" style="margin-bottom:10px">${[['kcal',av('k'),''],['protein',av('p'),'g'],['carbs',av('c'),'g'],['fat',av('f'),'g']].map(([n,v,u])=>`<div><b>${fmt(v)}${u}</b><div class="tiny mute">avg ${n}</div></div>`).join('')}</div>
 <div class="hab" style="height:90px;grid-template-columns:repeat(14,1fr);position:relative">${tots.map(x=>`<i class="${x.k&&Math.abs(x.k-T.k)<=T.k*.1?'hit':''}" style="height:${Math.min(100,x.k/max*100)}%"></i>`).join('')}<div style="position:absolute;left:0;right:0;bottom:${T.k/max*100}%;border-top:1px dashed var(--red)"></div></div>
 <p class="mute small">Last 14 days. Highlighted = within 10% of target; dashed line = today's target. Protein hit on ${pHit} of ${logged.length} logged days.</p>`}
function repRangeHTML(){const from=addDays(today(),-27),b={'1–5':0,'6–12':0,'13–20':0,'21+':0};let n=0;
 Object.values(S.sessions).filter(s=>s.date>=from).forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(x.wu||!num(x.r))return;const r=num(x.r);n++;b[r<=5?'1–5':r<=12?'6–12':r<=20?'13–20':'21+']++})));
 if(!n)return '<div class="empty">Log some sets to see which rep ranges you train in.</div>';
 const pct=k=>Math.round(b[k]/n*100);
 const goal=(S.profile||{}).goal,adv=pct('1–5')>50?'Most of your sets are heavy and low-rep. Great for strength; add more 6–12 rep work if muscle size is the goal.':pct('13–20')+pct('21+')>50?'Most sets are high-rep. Fine for isolation moves; keep your big lifts in the 5–10 range to build strength.':'A good mix: mostly 6–12 reps for muscle, with some heavier and lighter work.';
 return Object.keys(b).map(k=>`<div style="margin-bottom:8px"><div class="row between small"><span>${k} reps <span class="mute">${{'1–5':'strength','6–12':'muscle growth','13–20':'endurance and pump','21+':'very light'}[k]}</span></span><b>${pct(k)}%</b></div><div class="bar"><i style="width:${pct(k)}%"></i></div></div>`).join('')+`<p class="mute small">${n} working sets in the last 4 weeks. ${adv}</p>`}

/* ================= AI food logging (bring your own key) ================= */
const AI_MODEL='claude-opus-5-5';
/* Google Gemini free tier as a no-cost option. Tried in order until one answers (model names change over time). */
const G_MODELS=['gemini-3.5-flash','gemini-2.5-flash','gemini-2.5-flash-lite'];
const hasAI=()=>!!(ST().aiKey||ST().gKey);
const aiProv=()=>ST().aiProv==='anthropic'&&ST().aiKey?'anthropic':ST().gKey?'gemini':ST().aiKey?'anthropic':'gemini';
async function geminiJSON(prompt,img){const key=ST().gKey;if(!key)throw{code:'nokey'};if(!navigator.onLine)throw{code:'offline'};
 const parts=[];if(img)parts.push({inline_data:{mime_type:'image/jpeg',data:img.split(',')[1]}});parts.push({text:prompt});
 const body=JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',temperature:0.2}});
 const list=ST().gModel?[ST().gModel,...G_MODELS.filter(m=>m!==ST().gModel)]:G_MODELS;let last;
 for(const m of list){let r;try{r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body})}catch(e){throw{code:navigator.onLine?'net':'offline'}}
  if(r.status===404){last={status:404};continue}
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok){const msg=String(j.error&&(j.error.status+' '+j.error.message)||'');if(/API_KEY_INVALID|API key not valid|PERMISSION_DENIED/i.test(msg)||r.status===401||r.status===403)throw{status:401};if(r.status===429)throw{status:429,gem:1};if(/not found|not supported/i.test(msg)){last={status:404};continue}throw{status:r.status}}
  const c=j.candidates&&j.candidates[0];if(!c){if(j.promptFeedback&&j.promptFeedback.blockReason)throw{code:'refusal'};throw{code:'empty'}}
  if(c.finishReason==='SAFETY'||c.finishReason==='PROHIBITED_CONTENT')throw{code:'refusal'};
  const txt=(c.content&&c.content.parts||[]).map(p=>p.text||'').join('').trim().replace(/^```(?:json)?\s*|\s*```$/g,'');
  if(ST().gModel!==m){ST().gModel=m;save()}
  try{return JSON.parse(txt)}catch(e){const a=txt.indexOf('{'),b=txt.lastIndexOf('}');if(a>=0&&b>a)return JSON.parse(txt.slice(a,b+1));throw{code:'empty'}}}
 throw last||{code:'empty'}}
let aiClient=null;
async function ai(){const key=ST().aiKey;if(!key)throw{code:'nokey'};if(!navigator.onLine)throw{code:'offline'};
 if(!aiClient||aiClient._k!==key){const {default:Anthropic}=await import('https://esm.sh/@anthropic-ai/sdk');aiClient=new Anthropic({apiKey:key,dangerouslyAllowBrowser:true});aiClient._k=key}return aiClient}
const FOOD_SCHEMA={type:'object',additionalProperties:false,required:['items'],properties:{items:{type:'array',items:{type:'object',additionalProperties:false,required:['name','amount','kcal','protein','carbs','fat'],properties:{name:{type:'string'},amount:{type:'string'},kcal:{type:'number'},protein:{type:'number'},carbs:{type:'number'},fat:{type:'number'}}}},note:{type:'string'}}};
async function aiFood(mode,text,img){
 const ask={describe:`Estimate the nutrition of this food as eaten: "${text}". Split it into its separate foods. Assume typical portions when no amount is given.`,
  photo:`Identify each food in this photo and estimate its portion and nutrition.${text?' Extra context from the user: '+text:''}`,
  label:`Read this nutrition facts label. Return one item for one serving, with the serving size as the amount and the name of the product if visible.${text?' The user ate: '+text+' (scale the numbers to that).':''}`}[mode];
 const tail=' Use grams for protein, carbs and fat, and kcal for energy. In note, say in one short sentence how confident you are.';
 if(aiProv()==='gemini')return geminiJSON(ask+tail+' Reply with JSON only, shaped like {"items":[{"name":"","amount":"","kcal":0,"protein":0,"carbs":0,"fat":0}],"note":""}. Use numbers, not strings, for kcal, protein, carbs and fat.',img);
 const c=await ai();const content=[];if(img)content.push({type:'image',source:{type:'base64',media_type:'image/jpeg',data:img.split(',')[1]}});content.push({type:'text',text:ask+' Use grams for protein, carbs and fat, and kcal for energy. In note, say in one short sentence how confident you are.'});
 const r=await c.messages.create({model:AI_MODEL,max_tokens:4000,output_config:{effort:'low',format:{type:'json_schema',schema:FOOD_SCHEMA}},messages:[{role:'user',content}]});
 if(r.stop_reason==='refusal')throw{code:'refusal'};const tb=r.content.find(b=>b.type==='text');return JSON.parse(tb.text)}
function aiSheet(mode){const titles={describe:'Describe your meal',photo:'Photo of your meal',label:'Scan a nutrition label'};
 if(!hasAI()){sheet('AI food logging',`<p class="art">Describe a meal, snap a photo of your plate or drink, or scan a nutrition label, and AI estimates the calories and macros. It needs a key, which you set up once.</p>
 <h3 class="ih">Free: Google Gemini</h3><ol class="cues"><li>Go to <b>aistudio.google.com</b> and sign in with a Google account.</li><li>Tap <b>Get API key</b>, then <b>Create API key</b>, and copy it.</li><li>Paste it in Settings › AI food logging.</li></ol>
 <p class="mute small">The free tier has daily limits, and Google may use what you send to improve its products, so avoid photos with faces or private details.</p>
 <h3 class="ih">Paid: Anthropic</h3><p class="mute small">Use a key from console.anthropic.com instead, about 1 to 2 cents per photo.</p>
 <a class="btn pri block" href="#more" data-a="close">Open Settings</a>`);return}
 sheet(titles[mode],`${mode!=='describe'?`<label class="btn block pri" style="margin-bottom:10px">${ic('cam')} ${mode==='label'?'Take a photo of the label':'Take or choose a photo'}<input type="file" accept="image/*" capture="environment" id="aiImg" hidden></label><img id="aiPrev" style="display:none;width:100%;border-radius:14px;margin-bottom:10px" alt="">`:''}
 <textarea id="aiTxt" placeholder="${mode==='describe'?'e.g. 2 eggs scrambled with cheese, 2 slices toast with butter, black coffee':mode==='label'?'How much did you eat? e.g. 1.5 servings (optional)':'Anything the photo misses? e.g. cooked in 1 tbsp oil (optional)'}"></textarea>
 <button class="btn block ${mode==='describe'?'pri':''}" style="margin-top:8px" data-a="airun" data-m="${mode}">${ic('spark')} Estimate</button><div id="aiOut" style="margin-top:12px"></div>`,()=>{const f=$('aiImg');if(f)f.onchange=async e=>{const file=e.target.files[0];if(!file)return;aiSheet.img=await shrink(file);$('aiPrev').src=aiSheet.img;$('aiPrev').style.display='block'}});aiSheet.img=null}
async function aiRun(mode){const out=$('aiOut'),txt=$('aiTxt').value.trim();if(mode==='describe'&&!txt)return;if(mode!=='describe'&&!aiSheet.img){toast('Add a photo first');return}
 out.innerHTML='<div class="skel" role="status" aria-label="Estimating"><i></i><i></i><i></i></div>';
 try{const r=await aiFood(mode,txt,aiSheet.img);aiRun.items=(r.items||[]).filter(x=>num(x.kcal)>0);if(!aiRun.items.length)throw{code:'empty'};
  out.innerHTML=`<ul class="list">${aiRun.items.map(x=>`<li><span class="nm"><b>${esc(x.name)}</b><div class="sub">${esc(x.amount)} · ${fmt(x.kcal)} kcal · P ${r1(x.protein)} C ${r1(x.carbs)} F ${r1(x.fat)}</div></span></li>`).join('')}</ul>${r.note?`<p class="mute small">${esc(r.note)}</p>`:''}<button class="btn pri block" data-a="aiadd">Add ${aiRun.items.length>1?'all':''} to ${esc(fMeal)}</button><p class="mute tiny">AI estimates can be off by 20% or more. Edit or remove items that look wrong.</p>`}
 catch(e){const c=e&&(e.code||e.status);out.innerHTML=`<p class="red">${c==='offline'?'You are offline. AI logging needs a connection.':c===401||e?.status===401?'Your API key was rejected. Check it in Settings.':c===429?(e.gem?'You have hit the free daily limit for now. Try again later, or log it with search.':'Too many requests. Try again in a minute.'):c==='refusal'?'The AI declined that request.':'Could not estimate that. Try describing it differently.'}</p>`}}

/* ================= MORE / SETTINGS ================= */
function renderMore(){const st=ST(),P=S.profile,T=tgt(today()),u=U();
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 $('v-more').innerHTML=`<div class="top"><div><h1>Settings</h1></div><a class="icon-btn" href="#today" aria-label="Back">${ic('x')}</a></div>
 ${standalone?'':`<div class="card"><h3>Install on your home screen</h3><ol class="cues"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>More</b> button (three dots) next to the address bar, then <b>Share</b>. On iOS 18 and earlier, tap the <b>Share</b> button in the toolbar.</li><li>Tap <b>Add to Home Screen</b>. Swipe up or tap <b>View More</b> if you do not see it.</li><li>Keep <b>Open as Web App</b> on, then tap <b>Add</b>.</li></ol><p class="mute small">On Android Chrome, use the menu › Install app.</p></div>`}
 <div class="card"><div class="hd"><h3>Appearance</h3></div>
 <div class="seg" style="margin-bottom:12px">${[['dark','Dark'],['light','Light'],['auto','Auto']].map(([k,l])=>`<button class="${(st.theme||'dark')===k?'on':''}" data-a="settheme" data-t="${k}">${l}</button>`).join('')}</div>
 <div class="accrow"><button class="swatch ${(st.accent||'mono')==='mono'?'on':''}" data-a="setaccent" data-t="mono"><i style="background:linear-gradient(90deg,#0a0a0b 0 33%,#8e8e93 33% 66%,#f5f5f7 66%)"></i><span>Mono</span></button>
 <button class="swatch ${(st.accent||'mono')!=='mono'?'on':''}" data-a="colorwheel"><i style="background:${(st.accent||'mono')==='mono'?'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)':'var(--red)'}"></i><span>${(st.accent||'mono')==='mono'?'Pick a colour':'Your colour'}</span></button></div>
 <p class="mute tiny" style="margin-top:8px">Mono (black, grey and white) is the default. Pick a colour to make buttons, rings and highlights yours. Auto follows your phone's light or dark setting.</p></div>
 <div class="card"><div class="hd"><h3>Learn</h3></div><div class="sres">${LEARN.map((l,i)=>`<button class="fr" data-a="learn" data-i="${i}"><b>${esc(l[0])}</b><span class="mute">›</span></button>`).join('')}</div></div>
 <div class="card"><div class="hd"><h3>Daily targets</h3></div>
 <label class="row" style="margin-bottom:10px"><input type="checkbox" id="sAuto" ${st.auto!==false?'checked':''}> <b>Adjust automatically every week</b></label>
 <div class="grid2"><label class="f">Calories<input type="number" id="sK" value="${T.k}"></label><label class="f">Protein g<input type="number" id="sP" value="${T.p}"></label><label class="f">Carbs g<input type="number" id="sC" value="${T.c}" ${st.auto!==false?'disabled':''}></label><label class="f">Fat g<input type="number" id="sF" value="${T.f}" ${st.auto!==false?'disabled':''}></label>
 <label class="f">Goal weight (${u})<input type="number" id="sGoal" value="${esc(st.goal||'')}"></label><label class="f">Plan start (Monday)<input type="date" id="sStart" value="${esc(st.start)}"></label>
 <label class="f">Water goal (glasses)<input type="number" id="sWater" value="${st.water||8}"></label><label class="f">Rest, big lifts (s)<input type="number" id="sRc" value="${(st.rest||{}).c||150}"></label><label class="f">Rest, isolation (s)<input type="number" id="sRi" value="${(st.rest||{}).i||75}"></label>
 <label class="row" style="margin-top:20px"><input type="checkbox" id="sSound" ${st.sound!==false?'checked':''}> Timer sound</label></div>
 <p class="mute tiny">With automatic targets on, the calorie number sets your base and carbs and fat are calculated for you.</p>
 <button class="btn pri block" style="margin-top:10px" data-a="savesettings">Save</button></div>
 <div class="card"><div class="hd"><h3>Your plan</h3><span class="mute small">${esc(tplName((st.plan||{}).tpl))}</span></div>
 <ul class="list">${ORDER.map(k=>{const d=planDay(k);return `<li><span class="nm"><b>${DAYNAME[k]}</b> · ${d?esc(d.name):'<span class="mute">Rest</span>'}</span>${d?`<button class="btn sm" data-a="editday" data-d="${k}">Edit</button>`:''}</li>`}).join('')}</ul>
 <button class="btn block" style="margin-top:8px" data-a="splitpick">Change split or build your own</button>
 <button class="btn block" style="margin-top:8px" data-a="moveday">Move a workout to another day</button>
 <button class="btn block" style="margin-top:8px" data-a="redo">Redo setup (new plan and targets)</button></div>
 <div class="card"><div class="hd"><h3>AI food logging (optional)</h3></div><p class="mute small" style="margin-top:0">Describe a meal, photograph your plate or drink, or scan a nutrition label. Keys stay on this phone and are never in backups.</p>
 <div class="seg" style="margin-bottom:10px"><button class="${aiProv()==='gemini'?'on':''}" data-a="aiprov" data-v="gemini">Google Gemini (free)</button><button class="${aiProv()==='anthropic'?'on':''}" data-a="aiprov" data-v="anthropic">Anthropic</button></div>
 ${aiProv()==='gemini'?`<p class="mute small" style="margin-top:0">Free key from <b>aistudio.google.com</b> › Get API key. There are daily limits, and Google may use what you send to improve its products, so avoid photos with faces or private details.</p>
 <div class="row"><input type="password" id="sGk" class="grow" style="width:auto" placeholder="Paste your Google AI key" value="${esc(st.gKey||'')}" autocomplete="off"><button class="btn" data-a="savegk">Save</button></div>`:`<p class="mute small" style="margin-top:0">Your own key from console.anthropic.com, about 1 to 2 cents per photo.</p>
 <div class="row"><input type="password" id="sAi" class="grow" style="width:auto" placeholder="sk-ant-…" value="${esc(st.aiKey||'')}" autocomplete="off"><button class="btn" data-a="saveai">Save</button></div>`}</div>
 <div class="card"><div class="hd"><h3>Backup and data</h3></div><p class="mute small" style="margin-top:0">Everything is saved on this phone only. ${st.lastBackup?'Last backup '+new Date(st.lastBackup).toLocaleDateString()+'.':'No backup yet.'}</p>
 <div class="stack"><button class="btn block pri" data-a="export">Save backup file</button><label class="btn block">Restore from backup file<input type="file" accept=".json,application/json,text/plain" id="impFile" hidden></label>
 <button class="btn block" data-a="csv">Export spreadsheet (CSV)</button><details><summary>Paste a backup instead</summary><textarea id="impTxt" placeholder="Paste backup text here (also works with Training log backups)"></textarea><button class="btn block" style="margin-top:6px" data-a="imppaste">Restore pasted backup</button></details>
 <button class="btn block danger" data-a="wipe">Erase all data</button></div></div>
 <p class="mute tiny" style="text-align:center">Version ${VERSION} · Works offline · General guidance, not medical advice.</p>`;
 $('sAuto').onchange=e=>['sC','sF'].forEach(i=>$(i).disabled=e.target.checked);
 $('impFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;importText(await f.text());e.target.value=''}}
function editDay(k){const d=planDay(k);
 sheet('Edit '+d.name,`<label class="f">Name<input id="edN" value="${esc(d.name)}"></label><label class="f" style="margin-top:8px">Focus<input id="edF" value="${esc(d.focus||'')}"></label>
 <ul class="list" style="margin-top:10px">${d.ex.map((e,i)=>`<li><span class="nm">${esc(EX[e.id]?.n||e.n||e.id)}</span><input style="width:52px;min-height:36px;padding:4px;text-align:center" type="number" data-ed="s" data-i="${i}" value="${e.s}" aria-label="Sets"><input style="width:74px;min-height:36px;padding:4px;text-align:center" data-ed="r" data-i="${i}" value="${esc(e.r)}" aria-label="Reps"><button class="btn sm quiet" data-a="edrm" data-d="${k}" data-i="${i}" aria-label="Remove">${ic('x')}</button></li>`).join('')}</ul>
 <div class="row" style="margin-top:8px"><select id="edAdd" class="grow" style="width:auto">${Object.values(EX).filter(x=>S.profile.equip!=='db'||x.eq!=='gym').sort((a,b)=>a.m<b.m?-1:1).map(x=>`<option value="${x.id}">${esc(x.m)}: ${esc(x.n)}</option>`).join('')}</select><button class="btn" data-a="edadd" data-d="${k}">Add</button></div>
 <button class="btn pri block" style="margin-top:12px" data-a="edsave" data-d="${k}">Save</button><p class="mute tiny">Changes apply to workouts you have not started yet.</p>`)}
function edCollect(k){const d=planDay(k);d.name=$('edN').value.trim()||d.name;d.focus=$('edF').value.trim();document.querySelectorAll('[data-ed]').forEach(inp=>{const e=d.ex[+inp.dataset.i];if(!e)return;if(inp.dataset.ed==='s')e.s=clamp(num(inp.value)||1,1,10);else e.r=inp.value.trim()})}
function moveDaySheet(){sheet('Move a workout',`<div class="grid2"><label class="f">From<select id="mvF">${ORDER.map(k=>`<option value="${k}">${DAYNAME[k]}${planDay(k)?' · '+esc(planDay(k).name):''}</option>`).join('')}</select></label>
 <label class="f">To<select id="mvT">${ORDER.map(k=>`<option value="${k}">${DAYNAME[k]}${planDay(k)?' · '+esc(planDay(k).name):''}</option>`).join('')}</select></label></div>
 <p class="mute small">If the target day already has a workout, the two swap.</p><button class="btn pri block" data-a="domove">Move</button>`)}
function exportBackup(){const {aiKey,gKey,...stNoKey}=S.settings;const data=JSON.stringify({...S,settings:stNoKey,app:'recomp',exported:new Date().toISOString()});const name='training-backup-'+today()+'.json';
 const file=new File([data],name,{type:'application/json'});
 const done=()=>{ST().lastBackup=Date.now();save();render()};
 if(navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'Training backup'}).then(done).catch(()=>{})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);done();toast('Backup downloaded')}}
function importText(txt){let o;try{o=JSON.parse(txt);if(!o||typeof o!=='object')throw 0}catch(e){toast('That does not look like a backup file');return}
 const legacy=!o.profile&&o.settings;
 const now=Date.now();['sessions','days','weighs','runs'].forEach(c=>{S[c]=S[c]||{};Object.entries(o[c]||{}).forEach(([k,v])=>{if(v&&typeof v==='object'){const x={...v};delete x._s;if(!S[c][k]||(x.u||0)>=(S[c][k].u||0))S[c][k]=x}})});
 if(o.profile)S.profile={...o.profile};
 if(o.settings){if(legacy){const ls=o.settings;
  S.profile=S.profile||{unit:'lb',sex:'m',goal:'recomp',exp:'back',days:6,equip:'gym',activity:'sit',diet:'low',name:'',weight:num(weighList().pop()?.w)||0,age:30,heightCm:178};
  S.settings={...S.settings,auto:ls.auto!==false,base:2100,ramp:2500,floor:2000,max:2500,maint:2500,p:ls.p||190,fatPct:.43,k:ls.k||2100,c:ls.c,f:ls.f,goal:ls.goal||'',start:ls.start||nextMonday(),
   plan:S.settings.plan||buildPlan(6,'gym'),rest:S.settings.rest||{c:150,i:75},water:S.settings.water||8,sound:true,custom:[...(ls.custom||[]),...(S.settings.custom||[])],meals:S.settings.meals||[],favs:S.settings.favs||[]};}
  else S.settings={...o.settings,aiKey:S.settings.aiKey,gKey:S.settings.gKey}}
 save();closeSheet();toast('Backup restored');if(location.hash!=='#today')location.hash='#today';route()}
function csvExport(){const rows=[['type','date','name','set','weight','reps','kcal','protein','carbs','fat','km','seconds','weight_'+U(),'waist']];
 Object.values(S.sessions).forEach(s=>s.ex.forEach(e=>e.sets.forEach((x,i)=>{if(num(x.w)||num(x.r))rows.push(['set',s.date,e.n,x.wu?'W':i+1,x.w,x.r])})));
 Object.values(S.days).forEach(d=>(d.items||[]).forEach(x=>rows.push(['food',d.id,x.n,'','','',Math.round(x.k),r1(x.p),r1(x.c),r1(x.f)])));
 Object.values(S.runs).forEach(r=>rows.push([r.type||'run',r.date,'','','','','','','','',r.km,r.sec]));
 Object.values(S.weighs).forEach(w=>rows.push(['weigh',w.id,'','','','','','','','','','',w.w,w.waist||'']));
 const csv=rows.map(r=>r.map(v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\n');
 const f=new File([csv],'training-'+today()+'.csv',{type:'text/csv'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()}}

/* ================= share cards ================= */
async function shareCard(kind,id){const acc=(ST().accent||'')[0]==='#'?ST().accent:(ST().accent&&ACCENTS[ST().accent]||ACCENTS.mono)[0];const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;const g=cv.getContext('2d');
 g.fillStyle='#0a0a0b';g.fillRect(0,0,1080,1350);const grd=g.createRadialGradient(900,150,50,900,150,700);grd.addColorStop(0,acc+'59');grd.addColorStop(1,acc+'00');g.fillStyle=grd;g.fillRect(0,0,1080,1350);
 const F=(w,s)=>`${w} ${s}px -apple-system, "SF Pro Display", Inter, system-ui, sans-serif`;
 g.fillStyle=acc;g.font=F(800,40);g.fillText('EVENFOLD',80,120);g.fillStyle='#8e8e93';g.font=F(600,36);
 let title,date,stats,extra=[];
 if(kind==='run'){const r=S.runs[id];title=actName(r.type);date=r.date;stats=[[r1(num(r.km))+' km','Distance'],[mmss(r.sec),'Time'],[mmss(r.sec/num(r.km))+' /km','Pace']];
  if(r.pts&&r.pts.length>1){const pts=r.pts,la=pts.map(p=>p[0]),lo=pts.map(p=>p[1]),k=Math.cos(la[0]*Math.PI/180);const x0=Math.min(...lo)*k,x1=Math.max(...lo)*k,y0=Math.min(...la),y1=Math.max(...la);
   const W=920,H=560,sc=Math.min(W/((x1-x0)||1e-9),H/((y1-y0)||1e-9)),ox=80+(W-(x1-x0)*sc)/2,oy=360+(H-(y1-y0)*sc)/2;
   g.strokeStyle=acc;g.lineWidth=12;g.lineJoin='round';g.lineCap='round';g.beginPath();pts.forEach((p,i)=>{const X=ox+(p[1]*k-x0)*sc,Y=oy+H-(p[0]-y0)*sc-(H-(y1-y0)*sc);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.stroke()}}
 else{const s=S.sessions[id];title=sessName(s);date=s.date;const prs=s.ex.reduce((a,e)=>a+e.sets.filter(x=>x.pr).length,0);stats=[[String(doneSets(s)),'Sets'],[fmt(volume(s))+' '+U(),'Lifted'],[(sessMin(s)||'–')+' min','Time']];
  extra=s.ex.filter(e=>e.sets.some(x=>!x.wu&&num(x.r))).slice(0,7).map(e=>{const b=e.sets.filter(x=>!x.wu&&num(x.r)).sort((a,b)=>e1rm(num(b.w),num(b.r))-e1rm(num(a.w),num(a.r)))[0];return [e.n,b.w+' × '+b.r+(e.sets.some(x=>x.pr)?'  PR':'')]});if(prs)extra.unshift(['New personal records',String(prs)])}
 g.fillText(nice(date),80,175);g.fillStyle='#f5f5f7';g.font=F(800,96);g.fillText(title,80,300);
 if(extra.length){g.font=F(500,38);extra.forEach(([a,b],i)=>{const y=420+i*78;g.fillStyle='#d1d1d6';g.fillText(a.length>30?a.slice(0,29)+'…':a,80,y);g.fillStyle='#f5f5f7';g.textAlign='right';g.fillText(b,1000,y);g.textAlign='left';g.fillStyle='#2c2c2e';g.fillRect(80,y+26,920,2)})}
 stats.forEach(([v,l],i)=>{const x=80+i*320;g.fillStyle='#1c1c1e';roundRect(g,x,1020,290,220,36);g.fill();g.fillStyle='#f5f5f7';g.font=F(800,56);g.fillText(v,x+30,1120);g.fillStyle='#8e8e93';g.font=F(600,32);g.fillText(l,x+30,1180)});
 const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const f=new File([blob],'activity.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f]}).catch(()=>{});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='activity.png';a.click()}}
function roundRect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}

/* ================= events ================= */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;
 const A={...(window.XA?XA(b,e):{}),
 close:closeSheet,gloss:()=>gloss(b.dataset.k),reload:()=>location.reload(),
 obset:()=>{obCollect();ob.p[b.dataset.f]=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;if(b.dataset.f==='unit'&&ob.p.weight){ob.p.weight=r1(b.dataset.v==='kg'?ob.p.weight/2.2046:ob.p.weight*2.2046)}renderOnboarding()},
 obback:()=>{obCollect();ob.step--;renderOnboarding();scrollTo(0,0)},
 obnext:()=>{obCollect();const p=ob.p;if(ob.step===1&&(!p.age||!p.weight||!p.heightCm||p.age<13||p.age>100)){$('obErr').textContent='Fill in the highlighted boxes to continue.';$('obErr').style.color='var(--red2)';$('obErr').classList.add('oberr');['obAge','obW','obFt','obIn','obCm'].forEach(id=>{const el=$(id);if(!el)return;const v=num(el.value);const bad=id==='obIn'?false:id==='obAge'?(!v||v<13||v>100):!v;el.classList.remove('bad');if(bad){void el.offsetWidth;el.classList.add('bad');el.addEventListener('input',()=>el.classList.remove('bad'),{once:true})}});const f=document.querySelector('#ob .bad');f&&f.focus();return}
  if(ob.step===4&&p.days==='custom'&&!(p.custom&&Object.values(p.custom.days||{}).some(d=>d.ex.length))){openSplit('ob');return}
  if(ob.step===6){obFinish();return}ob.step++;renderOnboarding();scrollTo(0,0)},
 obimport:()=>sheet('Restore a backup',`<label class="btn block pri">Choose backup file<input type="file" accept=".json,application/json,text/plain" id="obFile" hidden></label><p class="mute small" style="margin-top:12px">Or paste backup text (Training log backups work too):</p><textarea id="impTxt"></textarea><button class="btn block" style="margin-top:6px" data-a="imppaste">Restore</button>`,()=>{$('obFile').onchange=async e=>{const f=e.target.files[0];if(f)importText(await f.text())}}),
 gotoday:()=>{wDate=today();wDay=DAYKEYS[new Date().getDay()]},w1hide:()=>{ST().w1hide=1;save();renderToday()},
 quickweigh:()=>{const v=num($('tW').value);if(!v)return;const d=today();S.weighs[d]={...(S.weighs[d]||{}),id:d,w:v,u:Date.now()};save();renderToday();toast('Weigh-in saved')},
 water:()=>{setDay(today(),r=>r.water=Math.max(0,(r.water||0)+ +b.dataset.d));renderToday()},
 fwater:()=>{setDay(fDate,r=>r.water=Math.max(0,(r.water||0)+ +b.dataset.d));renderFood()},
 wday:()=>{const k=b.dataset.d;wDate=addDays(monOf(wDate),ORDER.indexOf(k));wDay=k;renderTrain()},
 done:()=>{unlockAudio();const ex=cur.ex[i],s=ex.sets[+b.dataset.j],row=b.closest('.set'),ins=row.querySelectorAll('input');
  if(!s.d){if(!s.w&&ins[0].placeholder)s.w=ins[0].value=ins[0].placeholder;if(!s.r&&ins[1].placeholder)s.r=ins[1].value=ins[1].placeholder}
  s.d=s.d?0:1;
  if(s.d){if(wDate===today()){const n=Date.now();if(!cur.t0)cur.t0=n;cur.t1=n;if(ST().awake!==false)holdWake()}
   if(!s.wu&&num(s.w)&&num(s.r)){const H=histFor(ex.n,cur.id),prev=H.length?Math.max(...H.map(h=>h.best)):0,v=e1rm(num(s.w),num(s.r));
    const inSess=Math.max(0,...ex.sets.filter((x,k)=>k!==+b.dataset.j&&x.pr).map(x=>e1rm(num(x.w),num(x.r))));
    if(H.length&&v>prev&&v>inSess){ex.sets.forEach(x=>x.pr=0);s.pr=1;toast('New record: '+esc(ex.n)+' '+esc(s.w)+' × '+esc(s.r));buzz(80)}}
   const nextIsSS=ex.ss&&cur.ex[i+1];const rs=ST().rest||{c:150,i:75};if(!nextIsSS&&ST().autoRest!==false)startTimer(s.wu?60:ex.c?rs.c:rs.i)}else s.pr=0;
  persist();const y=scrollY;renderTrain(1);scrollTo(0,y)},
 addset:()=>{const ss=cur.ex[i].sets,l=ss[ss.length-1];ss.push({w:l?l.w:'',r:'',d:0});persist();const y=scrollY;renderTrain(1);scrollTo(0,y)},
 rmset:()=>{cur.ex[i].sets.pop();persist();const y=scrollY;renderTrain(1);scrollTo(0,y)},
 exinfo:()=>exInfoSheet(cur.ex[i].n),exmenu:()=>exMenu(i),
 swap:()=>{const e=cur.ex[i];const n=EX_BY_NAME[e.alt];[e.n,e.alt]=[e.alt,e.n];if(n){e.id=n.id;e.c=n.t==='C'?1:0}persist();closeSheet();renderTrain(1)},
 swapany:()=>swapAny(i),swapto:()=>{const e=cur.ex[i],n=EX[b.dataset.id];e.alt=e.n;e.n=n.n;e.id=n.id;e.c=n.t==='C'?1:0;persist();closeSheet();renderTrain(1)},
 warmups:()=>{closeSheet();addWarmups(i)},plates:()=>{const nt=nextTarget(cur.ex[i].n,cur.ex[i].t,cur.id);platesSheet(nt?nt.w:'')},exhist:()=>exInfoSheet(cur.ex[i].n),
 superset:()=>{cur.ex[i].ss=cur.ex[i].ss?0:1;persist();closeSheet();renderTrain(1)},
 moveex:()=>{const j=i+ +b.dataset.d;if(j<0||j>=cur.ex.length)return;[cur.ex[i],cur.ex[j]]=[cur.ex[j],cur.ex[i]];persist();closeSheet();renderTrain(1)},
 rmex:()=>{cur.ex.splice(i,1);persist();closeSheet();renderTrain(1)},
 addex:()=>{const n=$('wAddName').value.trim();if(!n)return;const x=EX_BY_NAME[n];cur.ex.push({n,id:x?x.id:null,t:x?(x.t==='C'?'6–10':'10–15'):'8–12',c:x&&x.t==='C'?1:0,custom:1,sets:[{w:'',r:'',d:0},{w:'',r:'',d:0},{w:'',r:'',d:0}]});persist();S.sessions[cur.id]=JSON.parse(JSON.stringify(cur));save();renderTrain(1)},
 finish:()=>{if(!doneSets(cur)&&!cur.fin){toast('Tick the check on at least one set first');return}finishSheet();renderTrain(1)},
 sumsess:()=>sessSummary(b.dataset.id),sumrun:()=>runSummary(b.dataset.id),
 opensess:()=>{const s=S.sessions[b.dataset.id];wDate=s.date;wDay=s.day;closeSheet();location.hash='#train';renderTrain()},
 sharesess:()=>shareCard('sess',b.dataset.id),sharerun:()=>shareCard('run',b.dataset.id),
 delrun:()=>{if(b.dataset.c){delete S.runs[b.dataset.id];save();closeSheet();render()}else{b.dataset.c=1;b.textContent='Tap again to delete'}},
 fday:()=>{fDate=addDays(fDate,+b.dataset.d);renderFood()},
 addfood:()=>foodSheet(b.dataset.m),ftab:()=>{fTab=b.dataset.t;$('fPick').innerHTML='';foodResults()},
 pickfood:()=>pickFood(allFoods()[i]),
 mult:()=>{$('fAmt').value=r1(pick.a*num(b.dataset.x));$('fAmt').oninput()},
 fav:()=>{const f=ST().favs=ST().favs||[];const k=f.indexOf(pick.n);k>=0?f.splice(k,1):f.push(pick.n);save();pickFood(pick)},
 logfood:()=>{const amt=num($('fAmt').value);if(!amt)return;const r=amt/pick.a;setDay(fDate,rec=>rec.items.push({n:pick.n,q:r1(amt)+' '+pick.u,m:fMeal,k:pick.k*r,p:pick.p*r,c:pick.c*r,f:pick.f*r}));closeSheet();renderFood();toast('Added to '+fMeal)},
 readd:()=>{const x=JSON.parse(b.dataset.x);setDay(fDate,rec=>rec.items.push({...x,m:fMeal}));closeSheet();renderFood();toast('Added to '+fMeal)},
 addmeal:()=>{const m=ST().meals[i];setDay(fDate,rec=>m.items.forEach(x=>rec.items.push({...x,m:fMeal})));closeSheet();renderFood();toast('Added '+esc(m.n))},
 savemeal:()=>{const m=b.dataset.m,its=dayRec(fDate).items.filter(x=>x.m===m).map(({m,...x})=>x);const go=n=>{if(!n)return;ST().meals=[{n,items:its},...(ST().meals||[])];save();toast('Meal saved. Find it under Meals.')};typeof promptName==='function'?promptName('Name this meal',m+' '+short(fDate),n=>{closeSheet();go(n)}):go(prompt('Name this meal',m+' '+short(fDate)))},
 savecustom:()=>{const n=$('cN').value.trim();if(!n)return;const f={n,a:num($('cA').value)||1,u:$('cU').value||'serving',k:num($('cK').value),p:num($('cP').value),c:num($('cC').value),f:num($('cF').value)};ST().custom=[f,...(ST().custom||[]).filter(x=>x.n!==n)];save();$('fq').value=n;fTab='all';foodResults();toast('Saved to my foods')},
 delfood:()=>{setDay(fDate,r=>r.items.splice(i,1));renderFood()},
 copyday:()=>{const y=dayRec(addDays(fDate,-1));if(!y.items.length){toast('Nothing logged the day before');return}setDay(fDate,r=>r.items.push(...JSON.parse(JSON.stringify(y.items))));renderFood();toast('Copied '+y.items.length+' items')},
 quickadd:quickAdd,doquick:()=>{const k=num($('qK').value);if(!k)return;setDay(fDate,r=>r.items.push({n:$('qN').value.trim()||'Quick add',q:'quick add',m:$('qM').value,k,p:num($('qP').value),c:num($('qC').value),f:num($('qF').value)}));closeSheet();renderFood()},
 ctype:()=>{ST().lastType=b.dataset.t;save();renderCardio()},gpsstart:gpsStart,
 gpspause:()=>{if(gps.paused){gps.pauseTot+=Date.now()-gps.pausedAt;gps.paused=false;gps.pts.push(null);gps.pts.pop()}else{gps.paused=true;gps.pausedAt=Date.now()}renderLive()},
 gpsstop:gpsStop,gpsdiscard:()=>{if(b.dataset.c){navigator.geolocation.clearWatch(gps.watch);clearInterval(gps.int);releaseWake();gps=null;renderCardio()}else{b.dataset.c=1;b.textContent='Tap again to discard'}},
 addrun:()=>{const km=num($('rKm').value),tm=$('rTime').value.trim().split(':').map(Number);const sec=tm.length===2?tm[0]*60+tm[1]:tm.length===3?tm[0]*3600+tm[1]*60+tm[2]:(tm[0]||0)*60;if(!km||!sec){toast('Add distance and time');return}
  const d=$('rDate').value||today(),id=d+'_'+uid();S.runs[id]={id,date:d,type:$('rType').value,km,sec,u:Date.now()};save();renderCardio();toast('Saved')},
 weigh:()=>{const d=$('gDate').value||today(),w=num($('gW').value),old=S.weighs[d]||{},rec={...old,id:d};let any=false;if(w){rec.w=w;any=true}MEASL().forEach(([k])=>{const v=num($('gm_'+k).value);if(v){rec[k]=v;any=true}});if(!any)return;rec.u=Date.now();S.weighs[d]=rec;save();renderProgress();toast('Saved')},
 wrange:()=>{wRange=+b.dataset.d;renderProgress()},
 delweigh:()=>{delete S.weighs[b.dataset.id];save();renderProgress()},
 delphoto:async()=>{if(b.dataset.c){await idb.del(b.dataset.id);renderPhotos()}else{b.dataset.c=1;b.textContent='?';setTimeout(()=>{if(b.isConnected){delete b.dataset.c;b.innerHTML=ic('x')}},3000)}},
 ai:()=>aiSheet(b.dataset.m),airun:()=>aiRun(b.dataset.m),
 aiadd:()=>{setDay(fDate,rec=>aiRun.items.forEach(x=>rec.items.push({n:x.name,q:x.amount+' (AI)',m:fMeal,k:num(x.kcal),p:num(x.protein),c:num(x.carbs),f:num(x.fat)})));closeSheet();renderFood();toast('Added to '+fMeal)},
 settheme:()=>{ST().theme=b.dataset.t;save();applyTheme();renderMore()},
 setaccent:()=>{ST().accent=b.dataset.t;save();applyTheme();renderMore()},
 saveai:()=>{ST().aiKey=$('sAi').value.trim();if(ST().aiKey)ST().aiProv='anthropic';save();aiClient=null;toast(ST().aiKey?'Key saved':'Key removed')},
 savegk:()=>{ST().gKey=$('sGk').value.trim().replace(/\s+/g,'');if(ST().gKey)ST().aiProv='gemini';delete ST().gModel;save();toast(ST().gKey?'Key saved. Try a photo in Food.':'Key removed')},
 aiprov:()=>{ST().aiProv=b.dataset.v;save();renderMore()},
 learn:()=>sheet(LEARN[i][0],`<div class="art">${LEARN[i][1]}</div>${srcHTML(LEARN_SRC[i])}`),
 tipsrc:()=>{const tip=TIPS[Math.floor(Date.now()/864e5)%TIPS.length];sheet('Tip of the day',`<p class="art">${esc(tip[0])}</p>${srcHTML(tip[1])}`)},
 savesettings:()=>{const st=ST(),auto=$('sAuto').checked,k=num($('sK').value);
  if(auto){if(k&&k!==tgt(today()).k){st.base=k;st.ramp=null}}else{st.k=k||st.k;st.c=num($('sC').value);st.f=num($('sF').value)}
  st.auto=auto;st.p=num($('sP').value)||st.p;st.goal=num($('sGoal').value)||'';st.start=$('sStart').value||st.start;st.water=num($('sWater').value)||8;st.rest={c:num($('sRc').value)||150,i:num($('sRi').value)||75};st.sound=$('sSound').checked;save();toast('Saved');renderMore()},
 editday:()=>editDay(b.dataset.d),edrm:()=>{edCollect(b.dataset.d);planDay(b.dataset.d).ex.splice(i,1);save();editDay(b.dataset.d)},
 edadd:()=>{edCollect(b.dataset.d);const id=$('edAdd').value;planDay(b.dataset.d).ex.push({id,s:3,r:EX[id].t==='C'?'6–10':'10–15'});save();editDay(b.dataset.d)},
 edsave:()=>{edCollect(b.dataset.d);save();closeSheet();renderMore();toast('Plan updated')},
 moveday:moveDaySheet,domove:()=>{const f=$('mvF').value,t=$('mvT').value,D=ST().plan.days;[D[f],D[t]]=[D[t],D[f]];if(!D[f])delete D[f];if(!D[t])delete D[t];save();closeSheet();renderMore()},
 redo:()=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='Tap again: keeps your logs, rebuilds plan and targets';return}ob={step:1,p:{...S.profile}};S.profile=null;save();render()},
 export:exportBackup,csv:csvExport,imppaste:()=>importText($('impTxt').value),
 wipe:()=>{if(b.dataset.c!=='2'){b.dataset.c=String(+(b.dataset.c||0)+1);b.textContent=b.dataset.c==='1'?'Are you sure? This cannot be undone':'Last chance: tap to erase everything';return}localStorage.removeItem(LS);idb.clear().finally(()=>location.reload())},
 };
 if(A[a]){if(b.tagName==='A'&&a!=='gotoday')e.preventDefault();A[a]()}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.closest('#v-train')){if(t.dataset.k){const i=+t.closest('.ex').dataset.i,j=+t.closest('.set').dataset.j;cur.ex[i].sets[j][t.dataset.k]=t.value;persist()}else if(t.id==='wNote'){cur.note=t.value;persist()}}
 if(t.id==='fSteps'||t.id==='fSleep'){clearTimeout(t._t);t._t=setTimeout(()=>{setDay(fDate,r=>r[t.id==='fSteps'?'steps':'sleep']=t.value)},500)}});
document.addEventListener('change',e=>{if(e.target.id==='wDate'&&e.target.value){wDate=e.target.value;wDay=DAYKEYS[parse(wDate).getDay()];renderTrain()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='wAddName'){e.preventDefault();document.querySelector('[data-a=addex]').click()}});
$('scrim').addEventListener('click',closeSheet);
$('tPlus').onclick=()=>{tEnd=Math.max(tEnd,Date.now())+30000;tTot+=30;clearInterval(tInt);tInt=setInterval(tick,250);tick()};
$('tMinus').onclick=()=>{tEnd-=15000;tick()};
$('tSkip').onclick=()=>{clearInterval(tInt);$('timer').classList.remove('on')};
addEventListener('resize',()=>{if(view==='progress'){drawWeights();drawLift()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){if(gps||(cur&&cur.t0&&!cur.fin))holdWake();if(view==='today')renderToday()}});

/* ================= service worker ================= */
if('serviceWorker' in navigator&&location.protocol!=='file:'){const hadSW=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadSW||reloaded)return;reloaded=true;const busy=(typeof gps!=='undefined'&&gps)||(typeof iv!=='undefined'&&iv)||($('timer')&&$('timer').classList.contains('on'));if(busy){window.__upd=1;return}location.reload()});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})})}).catch(()=>{})}

if(window.installFeatures)installFeatures();if(window.installPolish)installPolish();if(window.installMoments)installMoments();if(window.installPremium)installPremium();/* moving exercise demos removed at the user's request (v1.33.2) */installPro();if(window.installPro2)installPro2();if(window.installPro3)installPro3();if(window.installPro4)installPro4();if(window.installPro5)installPro5();if(window.installCalm)installCalm();if(window.installWater)installWater();if(window.installFoods)installFoods();if(window.installTabSlide)installTabSlide();if(window.installEveryday)installEveryday();if(window.installDays)installDays();if(window.installPull)installPull();if(window.installCardio2)installCardio2();if(window.installTrain2)installTrain2();if(window.installMedals)installMedals();if(window.installMedals2)installMedals2();if(window.installBuild)installBuild();if(window.installI18n)installI18n();applyTheme();route();

/* ===== onboarding + in-screen motion ===== */
(function(){const base=renderOnboarding;let last=-1,tap=null;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-a="obset"]');if(b)tap=b.dataset.f+'|'+b.dataset.v},true);
 renderOnboarding=function(){base.apply(this,arguments);const el=document.querySelector('#ob .ob');if(!el)return;
  const s=ob.step;if(s!==last){el.classList.add(s>last?'fwd':'back');el.querySelectorAll('.body > *').forEach((c,i)=>c.style.setProperty('--i',Math.min(i,8)));
   const segs=el.querySelectorAll('.prog i');if(s>last&&segs[s])segs[s].classList.add('grow');last=s;tap=null}
  else if(tap){const [f,v]=tap.split('|');const n=el.querySelector(`[data-a="obset"][data-f="${f}"][data-v="${v}"]`);n&&n.classList.add('pop');tap=null}}})();
/* re-run the entrance when a screen swaps its own content (tabs, days, menus) */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;
 if(/^(ptab|msec|wday|fday|ftab|wrange|sbday)$/.test(b.dataset.a))setTimeout(()=>{if(!$('sheet').classList.contains('on')||b.closest('#v-'+view))motionEnter()},0)});
