/* 10/12 Cyril « j'aimerais qu'on puisse scroll horizontalement en tactile… fais ça de partout dans l'Espace » :
   partout où une liste ou une grille est coupée en pages ‹ 1 sur 3 ›, on glisse le doigt vers la gauche = page suivante,
   vers la droite = page précédente (comme les écrans d'accueil de l'iPhone). Les flèches ‹ › restent.
   Un seul geste pour toutes les barres de pages : .iv-pg (fenêtres, tuiles, formulaires), .rf-pgr (listes des pages),
   #iv-pp / #iv-ps (grilles plein écran). Les zones qui ont déjà leur propre glisser (bande des jours, Mois, photo,
   carte d'une réserve, appareil photo, fenêtre de saisie) ne sont pas touchées. */
(function(){var d=document,x0=null,y0=0,t0=0,cib=null;
 var NON="#sx,#sxo,input,textarea,select,canvas,video,#rfpgh .rf-agw,.rfmg,#chag-mo,.cp-pop,[data-phi],.phd,.cam-pcs,.sxs,[data-noglisse]";
 function vu(b){return b&&!b.hidden&&b.getClientRects().length&&getComputedStyle(b).visibility!=="hidden"}
 /* un élément qui défile déjà de côté (bande de pastilles…) garde son geste */
 function defile(t){for(var e=t;e&&e!==d.body;e=e.parentElement){if(e.scrollWidth>e.clientWidth+2&&/auto|scroll/.test(getComputedStyle(e).overflowX))return true}return false}
 function barre(t){for(var a=t;a&&a!==d.documentElement;a=a.parentElement){
   if(a.matches(".iv-pg,.rf-pgr"))return vu(a)?[a.querySelector("button"),a.querySelector("button:last-of-type")]:null;
   var n=a.nextElementSibling;if(n&&n.classList.contains("iv-pg")&&vu(n))return [n.querySelector("button"),n.querySelector("button:last-of-type")];
   var k=a.querySelector(":scope>.iv-pg,:scope>.rf-pgr");if(k&&vu(k))return [k.querySelector("button"),k.querySelector("button:last-of-type")];
   if(a.id==="xsheet"){var p=a.querySelector("#iv-pp"),s=a.querySelector("#iv-ps");if(p&&s&&vu(p))return [p,s];return null}}
  return null}
 d.addEventListener("touchstart",function(e){x0=null;if(e.touches.length!==1)return;var t=e.target,p=e.touches[0];
  if(!t.closest||t.closest(NON))return;if(p.clientX<22||p.clientX>innerWidth-22)return; /* bords : geste « retour » de l'iPhone */
  x0=p.clientX;y0=p.clientY;t0=Date.now();cib=t},{passive:true,capture:true});
 d.addEventListener("touchend",function(e){if(x0===null)return;var p=e.changedTouches[0],dx=p.clientX-x0,dy=p.clientY-y0,t=cib;x0=null;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.6||!t.isConnected||defile(t))return;
  var B=barre(t);if(!B)return;var b=dx<0?B[1]:B[0];if(!b||b.disabled)return;b.click();if(navigator.vibrate)try{navigator.vibrate(5)}catch(x){}},{passive:true,capture:true});
 d.addEventListener("touchcancel",function(){x0=null},{passive:true,capture:true});
})();
