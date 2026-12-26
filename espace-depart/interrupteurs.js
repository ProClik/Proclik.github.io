/* INTERRUPTEURS PAR NOUVEAUTÉ (Cyril 26/12 : « plus rapide et plus fiable, comme les grandes applis »).
   Une nouveauté est mise en ligne éteinte, puis allumée depuis l'Admin (fiche du client › Nouveautés) : d'abord sur le compte
   de Cyril, puis sur quelques comptes, puis pour tous. Si elle pose souci, on l'éteint d'un appui, sans remettre l'Espace en ligne.
     PCI.on('nom')   → true / false (ce que le service a dit à la dernière ouverture ; éteint si jamais lu)
   Le service est lu à chaque ouverture ; ce qui change vaut à l'ouverture SUIVANTE (jamais l'écran qui bascule sous le doigt).
   Pour essayer sans l'Admin : ?int-nom=1 (ou 0) dans l'adresse, pour cette visite.
   « nouvel-espace » : décidé tout en haut de index.html (avant tout le reste), grâce à un petit cookie de ce dossier. */
(function(){'use strict';
var K='pc-int';
function lire(){try{return JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){return {}}}
var ON=lire(),Q={};
try{new URLSearchParams(location.search).forEach(function(v,k){if(k.indexOf('int-')===0)Q[k.slice(4)]=v==='1'})}catch(e){}
function on(n){return Object.prototype.hasOwnProperty.call(Q,n)?Q[n]:ON[n]===true}
/* le cookie que lit index.html avant tout le reste (le stockage de l'appareil n'est pas encore prêt à ce moment-là) */
function cookie(v){var p=location.pathname.replace(/[^/]*$/,'');try{document.cookie='pc-int-nouvel-espace='+(v?'1':'0')+';path='+p+';max-age='+(v?31536000:0)+';samesite=lax'}catch(e){}}
function jeton(){try{var j=JSON.parse(localStorage.getItem('pc-vrai-jeton')||'null');return !!j}catch(e){return false}}
function lireService(){
 try{if(sessionStorage.getItem('pc-apercu')==='1')return}catch(e){}  /* aperçu d'un client depuis l'Admin : on ne touche à rien */
 if(!jeton()){if(ON['nouvel-espace']){ON={};try{localStorage.setItem(K,'{}')}catch(e){}}cookie(false);return}
 if(!window.PCV||!PCV.api)return;
 PCV.api('/espace/interrupteurs').then(function(j){if(!j||!j.on)return;ON=j.on;try{localStorage.setItem(K,JSON.stringify(j.on))}catch(e){}cookie(!!j.on['nouvel-espace'])},function(){});
}
window.PCI={on:on,lire:lireService};
if(document.readyState==='complete')setTimeout(lireService,2000);else addEventListener('load',function(){setTimeout(lireService,2000)});
})();
