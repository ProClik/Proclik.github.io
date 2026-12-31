/* 24/12 (Cyril : « optimise l'Espace pour que n'importe quel téléphone le trouve rapide ») :
   une vingtaine de modules de l'Espace surveillent la page (MutationObserver) et redessinent des pages entières
   à chaque changement de classe sur <html> ou dans la roue. Mesuré : ouvrir une fiche ou changer de menu
   relançait le Planning, les Devis, les Dépenses, les Clients… soit 1 à 2 s de calcul sur un téléphone.
   Ici, une seule règle pour tous : on ne prévient plus un module
   - des changements à l'intérieur de la roue (#rx, rond +, fenêtre Mon compte, goutte) : ils ne concernent qu'elle ;
   - des classes de <html> qui disent seulement quelle page ou quelle fenêtre est montrée, ou qu'un mouvement est
     en cours (rx…, rfp-…, pc-fige, rf-attente…, pj-attend, f2v) : elles ne changent les données d'aucune page.
   25/12 : pareil pour le nouvel Espace (?v2=1) : ses classes v2… sur <html> et ce qui se passe dans #v2 ne concernent que lui.
   Tout le reste arrive comme avant. Avec ?roue=0 (ancien Espace) rien n'est filtré. */
(function(){
"use strict";
var MO=window.MutationObserver;if(!MO||/[?&]obs=0\b/.test(location.search))return;
var R=document.documentElement;
var PASSE=/^(rx($|-)|v2($|-)|pcm-|pch-|rfp-|pc-fige$|rf-attente|pj-attend$|f2v$|fl-|f2nb$|f2fi$|f2pg$|rf-fen)/;
var COQUE="#rx,#rx-plus,.rx-mc,.rx-gt,.rx-oc,.rx-red,#v2,.v2-mc";
function roue(){return R.classList.contains("rx")||R.classList.contains("v2")}
/* 31/12 : le nouvel Espace (#v2) change beaucoup à chaque geste ; un simple « est dedans » suffit pour lui (plus rapide que closest sur 8 sélecteurs, ×20 modules) */
var V2E=null;function dansCoque(n){var e=n&&(n.nodeType===1?n:n.parentElement);if(!e)return false;if(!V2E||!V2E.isConnected)V2E=document.getElementById("v2");if(V2E&&V2E.contains(e))return true;return !!(e.closest&&e.closest(COQUE))}
function jetons(s){return (s||"").split(/\s+/).filter(Boolean)}
function seulPassage(a,b){var A=jetons(a),B=jetons(b),i;
  for(i=0;i<A.length;i++)if(B.indexOf(A[i])<0&&!PASSE.test(A[i]))return false;
  for(i=0;i<B.length;i++)if(A.indexOf(B[i])<0&&!PASSE.test(B[i]))return false;
  return true}
function filtre(M){if(!roue())return M;var out=[];
  for(var i=0;i<M.length;i++){var m=M[i],t=m.target;
    if(dansCoque(t))continue;
    /* 24/12 la page qui part avec la roue (copie passagère) : rien à recalculer */
    if(m.type==="attributes"&&(m.attributeName==="class"||m.attributeName==="style")&&window.__rxOld&&__rxOld.indexOf(t)>=0)continue;
    if(m.type==="childList"&&t===R){var tout=true,k;for(k=0;k<m.addedNodes.length;k++)if(!dansCoque(m.addedNodes[k])&&!(m.addedNodes[k].matches&&m.addedNodes[k].matches(COQUE))){tout=false;break}
      if(tout)for(k=0;k<m.removedNodes.length;k++)if(!(m.removedNodes[k].matches&&m.removedNodes[k].matches(COQUE))){tout=false;break}
      if(tout&&(m.addedNodes.length||m.removedNodes.length))continue}
    if(t===R&&m.type==="attributes"&&m.attributeName==="class"&&m.oldValue!=null){
      /* valeur après ce changement : l'ancienne valeur du changement suivant sur <html>, sinon la classe actuelle */
      var apres=R.className;for(var j=i+1;j<M.length;j++)if(M[j].target===R&&M[j].type==="attributes"&&M[j].attributeName==="class"){apres=M[j].oldValue;break}
      if(seulPassage(m.oldValue,apres))continue}
    if(t===R&&m.type==="attributes"&&m.attributeName==="data-rxv")continue;
    out.push(m)}
  return out}
function PCMO(cb){var self=this;
  this._o=new MO(function(M){var F=filtre(M);if(F.length)cb.call(self,F,self)})}
PCMO.prototype.observe=function(t,o){o=o||{};var p={};for(var k in o)p[k]=o[k];
  /* pour savoir quelles classes ont changé sur <html>, on demande l'ancienne valeur (aucun effet pour le module) */
  if((t===R)&&(p.attributes||p.attributeFilter)&&(!p.attributeFilter||p.attributeFilter.indexOf("class")>-1))p.attributeOldValue=true;
  return this._o.observe(t,p)};
PCMO.prototype.disconnect=function(){return this._o.disconnect()};
PCMO.prototype.takeRecords=function(){return filtre(this._o.takeRecords())};
window.MutationObserver=PCMO;window.PCMutationObserverOrig=MO;
})();
