/* ================================================================================================
   8/12 soir (Cyril : « j'ai encore perdu tous les documents scannés, 4 BL Tout Faire / ERAL sur le chantier Commander ») :
   le téléphone garde les chantiers dans une petite mémoire (localStorage, ~5 Mo). Chaque document scanné y prenait 2 images
   (scan + photo d'origine). Quand elle était pleine, l'enregistrement du chantier échouait SANS RIEN DIRE (lsSet avalait
   l'erreur) : les documents restaient affichés, mais n'étaient ni gardés ni envoyés ; à la réouverture, ils avaient disparu.

   Maintenant, quand une écriture ne passe pas :
   1) on libère la place qui n'est pas indispensable (la copie de secours de la synchro, déjà gardée par le service) et on réessaie ;
   2) pour les chantiers (pc-ch9), les grosses images sont rangées dans la grande mémoire de l'appareil (IndexedDB « pc-img »),
      et seul un repère « idb:… » reste dans le chantier : il tient alors dans la petite mémoire. À l'envoi au service, sync.js
      remet les images (PCIMG.gonfle) ; le service les range à part et renvoie des liens, et tout redevient léger.
      À l'ouverture, les images sont remises dans les chantiers depuis la grande mémoire (rien ne se voit) ;
   3) si malgré tout rien ne passe, l'artisan est PRÉVENU tout de suite (jamais en silence).
   ================================================================================================ */
(function(){'use strict';
var S=Storage.prototype,set1=S.setItem,ls=window.localStorage,PFX='idb:pcimg:',MIN=20000,ATT={};
var db=null;
function base(){if(db)return db;db=new Promise(function(ok,ko){try{var q=indexedDB.open('pc-img',1);q.onupgradeneeded=function(){q.result.createObjectStore('i')};q.onsuccess=function(){ok(q.result)};q.onerror=function(){ko(q.error)}}catch(e){ko(e)}});db.catch(function(){db=null});return db}
function mettre(k,v){return base().then(function(d){return new Promise(function(ok,ko){var t=d.transaction('i','readwrite');t.objectStore('i').put(v,k);t.oncomplete=function(){delete ATT[k];ok()};t.onerror=function(){ko(t.error)}})})}
function prendre(k){if(ATT[k])return Promise.resolve(ATT[k]);return base().then(function(d){return new Promise(function(ok){var r=d.transaction('i').objectStore('i').get(k);r.onsuccess=function(){ok(r.result||null)};r.onerror=function(){ok(null)}})}).catch(function(){return null})}
function empreinte(s){var h=2166136261,n=s.length,p=Math.max(1,Math.floor(n/4096));for(var i=0;i<n;i+=p){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return n.toString(36)+'-'+h.toString(36)}
function plein(e){return e&&(e.name==='QuotaExceededError'||e.code===22||e.code===1014||/quota/i.test(e.message||''))}
var avertiT=0;function avertir(){if(Date.now()-avertiT<6e4)return;avertiT=Date.now();setTimeout(function(){try{(window.PCX&&PCX.toast||function(){})('Mémoire du téléphone presque pleine','Vos documents sont bien gardés. Ouvrez l\'Espace avec internet pour qu\'ils partent aussi au service.')}catch(_){}},0)}
function alerte(k){setTimeout(function(){try{(window.PCX&&PCX.toast||alert)('Attention : pas enregistré sur cet appareil','La mémoire du téléphone est pleine. Gardez l\'Espace ouvert et connectez-vous à internet pour que ce soit envoyé.')}catch(_){}},0)}
/* sort les grosses images (data:…) d'un chantier sérialisé ; elles partent dans la grande mémoire */
function alleger(v){var o;try{o=JSON.parse(v)}catch(e){return null}var n=0;
 (function marche(x){if(Array.isArray(x)){for(var i=0;i<x.length;i++)x[i]=un(x[i]);return}if(x&&typeof x==='object')for(var k in x)if(Object.prototype.hasOwnProperty.call(x,k))x[k]=un(x[k])
  function un(y){if(typeof y==='string'){if(y.length>MIN&&y.slice(0,5)==='data:'){var c='pcimg:'+empreinte(y);ATT[c]=y;mettre(c,y).catch(function(){});n++;return 'idb:'+c}return y}marche(y);return y}})(o);
 return n?JSON.stringify(o):null}
S.setItem=function(k,v){
 try{return set1.call(this,k,v)}catch(e){if(this!==ls||!plein(e))throw e;
  /* 1) la copie de secours de la synchro (le service garde déjà l'historique) */
  try{ls.removeItem('pc-sync-sauve')}catch(_){}
  try{return set1.call(this,k,v)}catch(e2){}
  /* 2) chantiers : les grosses images vont dans la grande mémoire */
  if(k==='pc-ch9'&&typeof v==='string'){var l=alleger(v);if(l){try{var r=set1.call(this,k,l);avertir();return r}catch(e3){}}}
  /* 3) rien ne passe : on le dit */
  alerte(k);throw e}};
/* pour l'envoi au service : les repères sont remplacés par les images */
function gonfle(v){if(typeof v!=='string'||v.indexOf('"'+PFX)<0)return Promise.resolve(v);var L=[],re=/"idb:(pcimg:[a-z0-9-]+)"/g,m;while((m=re.exec(v)))if(L.indexOf(m[1])<0)L.push(m[1]);
 return Promise.all(L.map(prendre)).then(function(R){var M={};L.forEach(function(k,i){if(R[i])M[k]=R[i]});return v.replace(re,function(t,k){return M[k]?JSON.stringify(M[k]):t})})}
/* à l'ouverture : les images remises dans les chantiers en mémoire */
function remettre(){var C=(window.PCX&&PCX.CH)||window.CH;if(!C||typeof C!=='object')return;var A=[];
 (function marche(x){if(Array.isArray(x)){x.forEach(function(y,i){voir(x,i,y)});return}if(x&&typeof x==='object')Object.keys(x).forEach(function(k){voir(x,k,x[k])})
  function voir(p,k,y){if(typeof y==='string'){if(y.slice(0,PFX.length)===PFX)A.push({p:p,k:k,c:y.slice(4)})}else marche(y)}})(C);
 if(!A.length)return;Promise.all(A.map(function(a){return prendre(a.c).then(function(d){if(d)a.p[a.k]=d})})).then(function(){
  try{var i=window.PCCH&&PCCH.ici&&PCCH.ici();if(i&&i.c&&i.c.id&&document.getElementById('chx'))PCCH.ouvrir(i.c.id,i.o)}catch(_){}})}
window.PCIMG={gonfle:gonfle,prendre:prendre};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',remettre);else remettre();
})();
