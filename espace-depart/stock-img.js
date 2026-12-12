/* ================================================================================================
   Photos et documents de l'Espace : envoyés au service DÈS qu'ils sont pris, gardés dans la grande mémoire en attendant.

   8/12 soir (Cyril : « j'ai encore perdu tous les documents scannés, 4 BL Tout Faire / ERAL sur le chantier Commander » ;
   « pourquoi chaque document ou photo ne part pas directement sur la mémoire de l'Espace ? » ; « en cas de perte de connexion,
   que la mémoire soit la plus grande possible ») :
   avant, une photo restait DANS le chantier, dans la petite mémoire du téléphone (localStorage, ~5 Mo), et ne partait qu'avec
   l'enregistrement du chantier. Mémoire pleine → l'enregistrement échouait sans rien dire → tout disparaissait à la réouverture.

   Maintenant :
   1) toute grosse image ou PDF (data:…) écrit dans un tiroir (chantiers, dépenses, plans…) est rangé tout de suite dans la
      GRANDE mémoire de l'appareil (IndexedDB « pc-img », protégée contre l'effacement par navigator.storage.persist) ;
   2) il part aussitôt au service (POST /espace/ph, coffre R2) ; le service renvoie un lien, qui remplace l'image dans le tiroir.
      Sans réseau : il attend dans la grande mémoire et part dès que le réseau revient (et à chaque ouverture) ;
   3) dans les chantiers, l'image qui n'est pas encore partie est remplacée par un repère « idb:pcimg:… » : le chantier reste
      léger et s'enregistre toujours. Les images sont remises dans les chantiers à l'ouverture (rien ne se voit) ;
      sync.js remet aussi les images avant d'envoyer le chantier (PCIMG.gonfle) ;
   4) une copie de chaque image envoyée est mise dans le cache « pc-ph » : elle s'affiche même sans réseau (sw.js) ;
   5) si malgré tout une écriture ne passe pas, l'artisan est PRÉVENU tout de suite (jamais en silence).
   ================================================================================================ */
(function(){'use strict';
var S=Storage.prototype,set1=S.setItem,get1=S.getItem,ls=window.localStorage,PFX='idb:pcimg:',MIN=20000,ATT={},URLS={},FILE={};
/* tiroirs qui peuvent contenir des photos (mêmes que le service, photos-espace.js) ; seuls les chantiers reçoivent des repères */
var TIR=['pc-ch9','pc-plans','pc-dep1','pc-rc1','pc-cmd1','pc-liste','pc-eq2'],REP={'pc-ch9':1};
var RXD=/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/;
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){})}catch(_){}
var db=null;
function base(){if(db)return db;db=new Promise(function(ok,ko){try{var q=indexedDB.open('pc-img',2);q.onupgradeneeded=function(){var d=q.result;if(!d.objectStoreNames.contains('i'))d.createObjectStore('i');if(!d.objectStoreNames.contains('u'))d.createObjectStore('u')};q.onsuccess=function(){ok(q.result)};q.onerror=function(){ko(q.error)}}catch(e){ko(e)}});db.catch(function(){db=null});return db}
function tx(st,mode,fn){return base().then(function(d){return new Promise(function(ok,ko){var t=d.transaction(st,mode),r=fn(t.objectStore(st));t.oncomplete=function(){ok(r&&r.result)};t.onerror=function(){ko(t.error)}})})}
function mettre(k,v){return tx('i','readwrite',function(s){return s.put({d:v,le:Date.now()},k)}).then(function(){delete ATT[k]})}
function prendre(k){if(ATT[k])return Promise.resolve(ATT[k]);return tx('i','readonly',function(s){return s.get(k)}).then(function(o){return o?(typeof o==='string'?o:o.d):null}).catch(function(){return null})}
/* les liens déjà connus (empreinte → lien du service), gardés aussi dans la grande mémoire */
var PRET=base().then(function(d){return new Promise(function(ok){var c=d.transaction('u').objectStore('u').openCursor();c.onsuccess=function(){var x=c.result;if(x){URLS[x.key]=x.value;x.continue()}else ok()};c.onerror=function(){ok()}})}).catch(function(){});
/* empreinte sur 64 bits de TOUTE l'image (deux images différentes ne donnent pas le même lien) */
function empreinte(s){var a=2166136261,b=5381,n=s.length;for(var i=0;i<n;i++){var c=s.charCodeAt(i);a=Math.imul(a^c,16777619)>>>0;b=(Math.imul(b,33)+c)>>>0}return n.toString(36)+'-'+a.toString(36)+'-'+b.toString(36)}
function plein(e){return e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014||/quota/i.test(e.message||''))}
function toast(t,s){setTimeout(function(){try{(window.PCX&&PCX.toast||function(){})(t,s)}catch(_){}},0)}
var alT=0;function alerte(){if(Date.now()-alT<3e4)return;alT=Date.now();toast('Attention : pas enregistré sur cet appareil','La mémoire du téléphone est pleine. Gardez l\'Espace ouvert et connectez-vous à internet pour que ce soit envoyé.')}

/* une valeur de tiroir : chaque grosse image → lien connu, sinon rangée dans la grande mémoire (+ repère pour les chantiers) */
function ranger(k,v){if(typeof v!=='string'||v.indexOf('"data:')<0)return v;var o;try{o=JSON.parse(v)}catch(e){return v}var n=0;
 function un(y){if(typeof y==='string'){if(y.length>MIN&&RXD.test(y)){var c='pcimg:'+empreinte(y);
    if(URLS[c]){n++;return URLS[c]}
    if(!FILE[c]){FILE[c]=1;ATT[c]=y;mettre(c,y).then(bientot,function(){});bientot()}
    if(REP[k]){n++;return 'idb:'+c}}return y}marche(y);return y}
 function marche(x){if(Array.isArray(x)){for(var i=0;i<x.length;i++)x[i]=un(x[i]);return}if(x&&typeof x==='object')for(var q in x)if(Object.prototype.hasOwnProperty.call(x,q))x[q]=un(x[q])}
 marche(o);return n?JSON.stringify(o):v}
S.setItem=function(k,v){
 if(this===ls&&TIR.indexOf(k)>=0){try{v=ranger(k,v)}catch(_){}}
 try{return set1.call(this,k,v)}catch(e){if(this!==ls||!plein(e))throw e;
  try{ls.removeItem('pc-sync-sauve')}catch(_){}/* la copie de secours de la synchro (le service garde l'historique) */
  try{return set1.call(this,k,v)}catch(e2){}
  alerte();throw e}};

/* envoi au service, une image après l'autre */
function service(){var s=String(window.PC_SERVICE||'').replace(/\/+$/,'');return /^https:\/\/[a-z0-9.-]+$/i.test(s)?s:''}
function jeton(){try{return JSON.parse(ls.getItem('pc-vrai-jeton')||'null')}catch(e){return null}}
var enCours=null,minu=null;
function bientot(){clearTimeout(minu);minu=setTimeout(envoyer,400)}
function attente(){return tx('i','readonly',function(s){return s.getAllKeys()}).catch(function(){return []}).then(function(K){K=(K||[]).concat(Object.keys(FILE));return K.filter(function(c,i){return !URLS[c]&&K.indexOf(c)===i})})}
function envoyer(){var sv=service(),j=jeton();if(enCours)return enCours;if(!sv||!j||navigator.onLine===false)return Promise.resolve();
 enCours=PRET.then(attente).then(function(L){
  return L.reduce(function(p,c){return p.then(function(){if(navigator.onLine===false)return;return prendre(c).then(function(d){if(!d)return;
   return fetch(sv+'/espace/ph',{method:'POST',headers:{Authorization:'Bearer '+j,'Content-Type':'application/json'},body:JSON.stringify({data:d,k:c.slice(6)}),cache:'no-store'})
    .then(function(r){return r.json().catch(function(){return {}})}).then(function(x){if(!x||!x.ok||!x.url)return;
     URLS[c]=x.url;delete FILE[c];
     return Promise.all([tx('u','readwrite',function(s){return s.put(x.url,c)}).catch(function(){}),garderCache(x.url,d)]).then(function(ok){remplacer(c,d,x.url);
      /* bien rangé au service ET copie visible sans réseau : la place est rendue dans la grande mémoire */
      if(ok[1])return tx('i','readwrite',function(s){return s.delete(c)}).catch(function(){})})})}).catch(function(){})})},Promise.resolve())})
 .then(function(){enCours=null},function(){enCours=null});return enCours}
/* l'image envoyée reste visible sans réseau : copie dans le cache « pc-ph » (servi par sw.js) */
function garderCache(url,d){try{if(!window.caches)return Promise.resolve(false);var m=/^data:([^;]+);base64,(.*)$/.exec(d);if(!m)return Promise.resolve(false);var b=atob(m[2]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 return caches.open('pc-ph').then(function(c){return c.put(url,new Response(new Blob([u],{type:m[1]}),{headers:{'Content-Type':m[1]}})).then(function(){/* 12/12 : 400 copies au plus sur le téléphone (voir sw.js) */return c.keys().then(function(K){var n=K.length-400;if(n>0)return Promise.all(K.slice(0,n).map(function(k){return c.delete(k)}))}).catch(function(){})})}).then(function(){return true},function(){return false})}catch(e){return Promise.resolve(false)}}
/* le lien remplace l'image (ou son repère) dans les tiroirs : ils redeviennent légers et partent au service avec le lien */
function remplacer(c,d,url){var a=JSON.stringify('idb:'+c),b=JSON.stringify(d),u=JSON.stringify(url);
 TIR.forEach(function(k){var v;try{v=ls.getItem(k)}catch(_){return}if(!v||(v.indexOf(a)<0&&v.indexOf(b)<0))return;
  try{ls.setItem(k,v.split(a).join(u).split(b).join(u))}catch(_){}})}
window.addEventListener('online',function(){setTimeout(envoyer,1500)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(envoyer,1500)});
setTimeout(envoyer,2500);setInterval(function(){if(Object.keys(FILE).length)envoyer()},6e4);

/* pour l'envoi d'un chantier au service : chaque repère → le lien s'il est connu, sinon l'image elle-même */
function gonfle(v){if(typeof v!=='string'||v.indexOf('"'+PFX)<0)return Promise.resolve(v);
 return Promise.race([envoyer(),new Promise(function(ok){setTimeout(ok,25000)})]).then(function(){return gonfle2(v)},function(){return gonfle2(v)})}
function gonfle2(v){var L=[],re=/"idb:(pcimg:[a-z0-9-]+)"/g,m;while((m=re.exec(v)))if(L.indexOf(m[1])<0)L.push(m[1]);
 return Promise.all(L.map(function(c){return URLS[c]?Promise.resolve(URLS[c]):prendre(c)})).then(function(R){var M={};L.forEach(function(k,i){if(R[i])M[k]=R[i]});return v.replace(re,function(t,k){return M[k]?JSON.stringify(M[k]):t})})}
/* à l'ouverture : les images remises dans les chantiers en mémoire (depuis la grande mémoire, même sans réseau) */
function remettre(){var C=(window.PCX&&PCX.CH)||window.CH;if(!C||typeof C!=='object')return;var A=[];
 (function marche(x){if(Array.isArray(x)){x.forEach(function(y,i){voir(x,i,y)});return}if(x&&typeof x==='object')Object.keys(x).forEach(function(k){voir(x,k,x[k])})
  function voir(p,k,y){if(typeof y==='string'){if(y.slice(0,PFX.length)===PFX)A.push({p:p,k:k,c:y.slice(4)})}else marche(y)}})(C);
 if(!A.length)return;Promise.all(A.map(function(a){return prendre(a.c).then(function(d){if(d)a.p[a.k]=d;else if(URLS[a.c])a.p[a.k]=URLS[a.c]})})).then(function(){
  try{var i=window.PCCH&&PCCH.ici&&PCCH.ici();if(i&&i.c&&i.c.id&&document.getElementById('chx'))PCCH.ouvrir(i.c.id,i.o)}catch(_){}})}
window.PCIMG={gonfle:gonfle,prendre:prendre,envoyer:envoyer};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',remettre);else remettre();
})();
