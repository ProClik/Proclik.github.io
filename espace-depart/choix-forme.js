/* 24/12 (fluidité « grande appli ») : quelques règles de style utilisaient :has() d'une façon qui oblige le navigateur
   à recalculer tout l'Espace à chaque petit changement (~80 fois par changement de page). Les mêmes conditions sont lues
   ici et posées en classes ; les règles CSS lisent ces classes. Même rendu.
   - choix-forme.css : pc-pa = rangée avec 2 boutons à choix côte à côte (aria-pressed, ou aria-checked hors interrupteur) ;
                       pc-cc = rangée avec une pastille de couleur (bouton style « --c ») ;
   - pages-forme.css : pc-rgc sur #xsheet tant que #x-in a rg-cache ;
   - chantiers.css   : pc-chs4 sur #x-in quand il a un enfant direct .chs-4. */
(function(){
  "use strict";
  var d=document;
  function paire(a,b,k){return a.tagName==="BUTTON"&&b.tagName==="BUTTON"&&a.hasAttribute(k)&&b.hasAttribute(k)&&(k==="aria-pressed"||(a.getAttribute("role")!=="switch"&&b.getAttribute("role")!=="switch"))}
  function cl(e,c,on){if(e.classList.contains(c)!==on)e.classList.toggle(c,on)}
  function rangees(x){if(!x)return;var L=x.querySelectorAll("div,span,p");for(var i=0;i<L.length;i++){var e=L[i],pa=false,cc=false;
    for(var c=e.firstElementChild;c;c=c.nextElementSibling){if(c.tagName!=="BUTTON")continue;if(!cc&&/--c/.test(c.getAttribute("style")||""))cc=true;var n=c.nextElementSibling;if(!pa&&n&&(paire(c,n,"aria-pressed")||paire(c,n,"aria-checked")))pa=true}
    cl(e,"pc-pa",pa);cl(e,"pc-cc",cc)}}
  function rgc(){var x=d.getElementById("xsheet"),i=d.getElementById("x-in");if(x&&i)cl(x,"pc-rgc",i.classList.contains("rg-cache"))}
  function chs4(){var i=d.getElementById("x-in");if(!i)return;var on=false;for(var c=i.firstElementChild;c;c=c.nextElementSibling)if(c.classList.contains("chs-4")){on=true;break}cl(i,"pc-chs4",on)}
  function tout(){try{rangees(d.getElementById("xsheet"));chs4();rgc()}catch(_){}}
  window.PCMARK=tout;
  function go(){var x=d.getElementById("xsheet");if(!x)return;tout();
    new MutationObserver(function(M){for(var i=0;i<M.length;i++){var m=M[i];if(m.type==="attributes"&&m.attributeName==="class"&&!(m.target.id==="x-in"))continue;tout();return}})
      .observe(x,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-pressed","aria-checked","role","style","class"]})}
  if(d.getElementById("xsheet"))go();else d.addEventListener("DOMContentLoaded",go);
})();
