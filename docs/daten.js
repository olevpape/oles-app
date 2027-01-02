// Eigene Daten in der GitHub-Fassung: liest verschlüsselte Dateien aus einem privaten Repository und entschlüsselt sie auf dem Gerät.
// Zugang und Geräteschlüssel liegen mit dem Passwort verschlüsselt auf dem Gerät. Merkt sich die App das Gerät, liegen sie bis zum Ablauf zusätzlich als nicht auslesbare Schlüssel dort. In dieser Datei steht nichts Geheimes.
const db=new Promise((ja,nein)=>{const r=indexedDB.open('app',1);r.onupgradeneeded=()=>r.result.createObjectStore('a');r.onsuccess=()=>ja(r.result);r.onerror=()=>nein(r.error)});
const tx=async(art,f)=>{const d=await db;return new Promise((ja,nein)=>{const t=d.transaction('a',art),r=f(t.objectStore('a'));t.oncomplete=()=>ja(r?.result);t.onerror=()=>nein(t.error)})};
const lies=k=>tx('readonly',s=>s.get(k)),setz=(k,v)=>tx('readwrite',s=>s.put(v,k));
const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)},roh=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
class Fehler extends Error{}
async function abruf(repo,pfad,token,etag){let r;
  try{r=await fetch('https://api.github.com/repos/'+repo+pfad,{cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28',...(etag?{'If-None-Match':etag}:{})}})}catch(_){throw new Fehler('Keine Verbindung zu GitHub.')}
  if(r.status===401){if(offen){offen=null;geladen.clear();try{await vergessen()}catch(_){}dispatchEvent(new Event('ausgesperrt'))}throw new Fehler('Der GitHub-Schlüssel ist falsch, gelöscht oder abgelaufen.')}
  if(r.status===403||r.status===429)throw new Fehler('GitHub lehnt den Zugriff gerade ab. Bitte die Rechte des Schlüssels prüfen.');
  return r}
let offen=null; // {token,repo,geheim}, nur solange angemeldet
async function passwortSchluessel(pw,salz){return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:salz,iterations:600000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function stand(){const k=await lies('tresor');return{code:k?.code||'',eingerichtet:!!k,offen:!!offen}}
// Gerät merken: feste Frist ab der Eingabe des Passworts, danach wird der Eintrag gelöscht
const FRIST=15*864e5;
async function merken(){const schl=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),iv=crypto.getRandomValues(new Uint8Array(12));
  await setz('merk',{bis:Date.now()+FRIST,repo:offen.repo,geheim:offen.geheim,schl,iv,d:await crypto.subtle.encrypt({name:'AES-GCM',iv},schl,new TextEncoder().encode(offen.token))})}
export const vergessen=()=>tx('readwrite',s=>s.delete('merk'));
export async function gemerktBis(){const m=await lies('merk');if(!m)return 0;const rest=m.bis-Date.now();if(rest>0&&rest<=FRIST)return m.bis;await vergessen();return 0}
export async function erinnern(){if(!await gemerktBis())return false;const m=await lies('merk');
  try{offen={token:new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:m.iv},m.schl,m.d)),repo:m.repo,geheim:m.geheim};return true}catch(_){await vergessen();return false}}
export async function anmelden(pw,behalten){const k=await lies('tresor');let j;
  try{j=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:k.iv},await passwortSchluessel(pw,k.salz),k.d)))}catch(_){throw new Fehler('Das Passwort stimmt nicht.')}
  offen={token:j.token,repo:j.repo,geheim:await crypto.subtle.importKey('pkcs8',roh(j.geheim),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt'])};
  try{await(behalten?merken():vergessen())}catch(_){}return stand()}
export async function verbinden(token,repo,pw){token=token.trim();repo=repo.trim().replace(/^https:\/\/github\.com\//,'').replace(/\/$/,'');
  if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw new Fehler('Das Repository hat die Form konto/repository.');
  if(!/^github_pat_\w{30,}$/.test(token))throw new Fehler('Das ist kein Schlüssel mit begrenztem Zugriff. Er beginnt mit github_pat_.');
  if(pw.length<10)throw new Fehler('Das Passwort braucht mindestens 10 Zeichen.');
  const r=await abruf(repo,'',token);if(r.status===404)throw new Fehler('Der Schlüssel darf nicht auf '+repo+' zugreifen.');if(!r.ok)throw new Fehler('GitHub antwortet nicht wie erwartet. Bitte später noch einmal.');
  if((await r.json()).private!==true)throw new Fehler('Stopp: Das Daten-Repository ist öffentlich. Es muss privat sein.');
  const g=await crypto.subtle.generateKey({name:'RSA-OAEP',modulusLength:3072,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['encrypt','decrypt']),code=b64(await crypto.subtle.exportKey('spki',g.publicKey)),geheim=b64(await crypto.subtle.exportKey('pkcs8',g.privateKey));
  const salz=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  await setz('tresor',{code,salz,iv,d:await crypto.subtle.encrypt({name:'AES-GCM',iv},await passwortSchluessel(pw,salz),new TextEncoder().encode(JSON.stringify({token,repo,geheim})))});
  navigator.storage?.persist?.().catch(()=>{});return anmelden(pw,true)}
export async function trennen(){offen=null;await tx('readwrite',s=>s.clear())}
async function kennung(code){return b64(await crypto.subtle.digest('SHA-256',roh(code))).slice(0,12)}
async function auf(id,h){const k=await lies('tresor'),e=h.k?.[await kennung(k.code)];if(!e)throw new Fehler('Dieses Gerät ist noch nicht freigegeben. Schick deinen Gerätecode in deinen Chat.');
  try{const a=await crypto.subtle.importKey('raw',await crypto.subtle.decrypt('RSA-OAEP',offen.geheim,roh(e)),'AES-GCM',false,['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:roh(h.iv),additionalData:new TextEncoder().encode(id)},a,roh(h.d))))}catch(_){throw new Fehler('Die Daten lassen sich nicht entschlüsseln.')}}
// Neueste Fassung holen. Zwischengespeichert wird nur im Arbeitsspeicher, damit ein ausgesperrtes Gerät nach dem Schließen nichts mehr zeigen kann.
const geladen=new Map();tx('readwrite',s=>s.delete(IDBKeyRange.bound('c/','c/\uffff'))).catch(()=>{});
export async function holen(id){const z=offen;if(!z)throw new Fehler('Bitte zuerst anmelden.');const alt=geladen.get(id);let h=alt?.h,alter=false,grund;
  try{const r=await Promise.race([abruf(z.repo,'/contents/c/'+id+'.json',z.token,alt?.etag),new Promise((_,n)=>setTimeout(()=>n(new Fehler('GitHub antwortet zu langsam.')),alt?5000:20000))]);
    if(r.status===200){h=await r.json();if(offen)geladen.set(id,{h,etag:r.headers.get('etag')})}else if(r.status===404)throw new Fehler('Hier liegen noch keine Daten bereit.');else if(r.status!==304)throw new Fehler('GitHub antwortet nicht wie erwartet.')}
  catch(e){if(!h||!offen)throw e;alter=true;grund=e.message}
  return{...await auf(id,h),alter,grund}}
// Die geladene Seite läuft abgeschottet: Sie sieht nur ihre eigenen Daten, nie den Schlüssel.
const ERSATZ=function(D,N){{const P=CanvasRenderingContext2D.prototype,g=P.createRadialGradient,b=P.arc,m=Math.max;P.createRadialGradient=function(x,y,r,u,v,q){return g.call(this,x,y,m(0,r),u,v,m(0,q))};P.arc=function(x,y,r,...w){return b.call(this,x,y,m(0,r),...w)}} // verborgene Rahmen haben Höhe 0, daraus würden negative Radien
  const S={},sn=p=>({id:p.split('/').pop(),exists:p in D,data:()=>D[p],metadata:{fromCache:false}}),ist=(k,c)=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/'),kol=c=>{const docs=Object.keys(D).filter(k=>ist(k,c)).map(sn);return{docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}}},nein=async()=>{parent.postMessage({app:'nurLesen'},'*');throw new Error('nur lesen')};
  const an=f=>g=>{const t=setTimeout(()=>g(f()));return()=>clearTimeout(t)};
  const db={doc:p=>({id:p.split('/').pop(),get:async()=>sn(p),onSnapshot:an(()=>sn(p)),set:nein,update:nein,delete:nein}),collection:c=>({get:async()=>kol(c),onSnapshot:an(()=>kol(c)),add:nein,doc:i=>db.doc(c+'/'+i)})};
  window[N]={use:async n=>n==='db'?db:null};
  addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||a.getAttribute('href').startsWith('#'))return;e.preventDefault();parent.postMessage({app:'link',url:a.href},'*')},true)};
export function rahmen(id,p){const f=document.createElement('iframe'),j=JSON.stringify(p.docs).replace(/</g,'\\u003c').replace(/\u2028|\u2029/g,' ');
  f.setAttribute('sandbox','allow-scripts allow-forms');f.referrerPolicy='no-referrer';
  const kopf='<script>('+ERSATZ+')('+j+','+JSON.stringify(String(p.api))+')<\/script>';f.srcdoc=/<head[^>]*>/i.test(p.seite)?p.seite.replace(/<head[^>]*>/i,m=>m+kopf):kopf+p.seite;return f}
