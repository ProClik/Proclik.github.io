/* Écran « Pré-devis » (Cyril 29/11) : bien séparé des devis.
   Pré-devis = ce que Cliky prépare et que l'artisan vérifie (option Cliky) ; Devis = ce que le client reçoit.
   Ce fichier montre ou cache l'entrée « Pré-devis » du menu selon l'option Cliky, et pose la petite marque Cliky sur son icône.
   Le contenu de l'écran (#vpd) est dessiné par vrai.js, avec la liste des demandes. */
(function(){
"use strict";
var d=document,b=d.getElementById('nb-predevis');if(!b)return;
function on(){return !!(window.PCOPT&&PCOPT.cliky)}
function marque(){var ic=b.querySelector('.ico');if(!ic||ic.querySelector('.pc-optm'))return;var o=window.PCOPT&&PCOPT.liste&&PCOPT.liste.cliky;
 if(o&&o.i)ic.insertAdjacentHTML('beforeend','<span class="pc-optm" title="Option Cliky">'+o.i+'</span>')}
function maj(){var h=!on();marque();if(b.hidden===h)return;b.hidden=h;
 /* l'option vient d'être coupée alors qu'on était sur l'écran : retour aux devis */
 if(h&&b.getAttribute('aria-selected')==='true'){var dv=d.getElementById('nb-devis');if(dv)dv.click()}
 if(window.PCBarre&&PCBarre.applique)PCBarre.applique()}
maj();setInterval(maj,3000);addEventListener('load',maj);
})();
