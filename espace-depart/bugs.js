/* Bugs envoyés tout seuls, ANONYMES, pour tous les vrais comptes (Cyril 6/12 : « oui », après « c'est légal ça ? »).
   Seulement le bug : le message technique, le fichier, le nom de l'écran (Accueil, Devis…), le type d'appareil et la version.
   Jamais de capture, de texte tapé, de nom de client, d'e-mail, de numéro. Une fois par jour et par erreur.
   Le compte d'essai garde « Signaler » (signaler.js), qui envoie déjà ses erreurs. Rien ne part en démo, dans l'aperçu ni pour un salarié.
   Service : POST /espace/bug (proclik-cliky, calcul/bugs.js) → Admin, fiche du client → Bugs. */
(function(){'use strict';
if(window.PCSANSDEMO)return;
var d=document;
function lsG(k,v){try{var x=JSON.parse(localStorage.getItem(k)||'null');return x==null?v:x}catch(e){return v}}
function lsS(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function apercu(){try{return sessionStorage.getItem('pc-apercu')==='1'}catch(e){return false}}
function actif(){return !!lsG('pc-vrai-jeton',null)&&!apercu()&&!lsG('pc-membre',null)&&window.PCV&&PCV.api}
var VUE={accueil:'Accueil',clients:'Clients',devis:'Devis',factures:'Factures',planning:'Planning',chantiers:'Chantiers',depenses:'Dépenses',prix:'Achats',produits:'Produits',cotes:'Prise de cotes',reseaux:'Réseaux sociaux'};
/* le nom de l'écran seulement (jamais le titre d'une fiche, qui peut porter le nom d'un client) */
function ecran(){if(d.documentElement.classList.contains('v2')&&window.PCV2&&PCV2.courant){try{var c=PCV2.courant();return 'Nouvel Espace · '+(VUE[c]||c)}catch(e){}}
 var v=[].slice.call(d.querySelectorAll('.view')).filter(function(s){return !s.hidden})[0];return v?(VUE[v.id.replace('v-','')]||'Autre écran'):'Accueil'}
function appareil(){var U=navigator.userAgent,ip=/iPad/.test(U)||(/Macintosh/.test(U)&&navigator.maxTouchPoints>1),ap=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
 return (ip?'iPad':/iPhone/.test(U)?'iPhone':/Android/i.test(U)?'Android':'Ordinateur')+' · '+innerWidth+' × '+innerHeight+(ap?' · appli':' · navigateur')}
/* 26/12 (Cyril : « plus fiable, comme les grandes applis ») : la version mise en ligne (copie pc-espace-NNN du téléphone) part avec le bug,
   pour que l'Admin voie tout de suite si une mise en ligne a cassé quelque chose, et sur combien de comptes. */
var COPIE='';try{if(window.caches)caches.keys().then(function(K){K.forEach(function(k){var m=/^pc-espace-(\d+)$/.exec(k);if(m&&+m[1]>+(COPIE||0))COPIE=m[1]})}).catch(function(){})}catch(e){}
function version(){var s=d.querySelector('script[src*="vrai.js"]');var m=s&&/v=(\d+)/.exec(s.getAttribute('src'));
 return (COPIE?'copie '+COPIE+' · ':'')+(d.documentElement.classList.contains('v2')?'nouvel Espace · ':'')+'vrai.js v'+(m?m[1]:'?')}
function envoyer(msg,ou){msg=String(msg||'').slice(0,300);if(!msg||/^Script error\.?$/i.test(msg)||/ResizeObserver loop/i.test(msg))return;
 var k=new Date().toISOString().slice(0,10)+'|'+msg.slice(0,120),vu=lsG('pc-bug-vu',[]);if(!Array.isArray(vu))vu=[];if(vu.indexOf(k)>=0)return;
 vu=vu.filter(function(x){return x.slice(0,10)===k.slice(0,10)});vu.push(k);lsS('pc-bug-vu',vu.slice(-30));
 setTimeout(function(){if(actif())PCV.api('/espace/bug',{method:'POST',body:{msg:msg,ou:ou||'',ecran:ecran(),appareil:appareil(),version:version()}}).catch(function(){})},1500)}
/* 2/1 : une page qui rattrape sa propre erreur peut quand même l'envoyer (ex. Produits qui retombe sur l'ancien rendu) */
window.PCBUG=function(m,o){envoyer(m,o)};
window.addEventListener('error',function(e){envoyer(e.message,(e.filename||'').split('/').pop().split('?')[0]+':'+(e.lineno||'?'))});
window.addEventListener('unhandledrejection',function(e){var r=e.reason;envoyer(r&&(r.message||String(r))||'Promesse refusée','')});
})();
