/* Repère ce qui se touche dans l'Espace (bouton, lien, carte qui s'ouvre…) et le marque .pk pour poussoir.css.
   Si l'élément est transparent (onglet du menu par ex.), c'est le premier galet à l'intérieur qui porte l'anneau (.pk-v).
   Fonctionne aussi pour ce qui s'affiche après coup.
   3/11 (bug vu par Cyril en changeant d'onglet) : le marquage se fait AVANT que l'écran soit dessiné, et sans
   transition, sinon chaque bouton redessiné « gonflait » puis se tassait doucement pendant près d'une seconde. */
(function(){
  "use strict";
  var SEL='button,a[href],summary,[role="button"],[role="tab"],label,[data-vc]',CHAMP='INPUT,SELECT,TEXTAREA';
  function ombre(el){var s=getComputedStyle(el).boxShadow;return !!s&&s!=="none"}
  function galet(b){var t=document.createTreeWalker(b,NodeFilter.SHOW_ELEMENT),n;
    while((n=t.nextNode())){if(CHAMP.indexOf(n.tagName)>-1||n instanceof SVGElement)continue;if(ombre(n))return n}return null}
  function pose(el,cl,figes){figes.push([el,el.style.transition]);el.style.transition="none";el.classList.add(cl)}
  /* 5/12 : d'abord on LIT tout (ombres), ensuite on ÉCRIT tout (classes) : avant, chaque bouton écrivait puis relisait
     le style, ce qui recalculait toute la page à chaque bouton (jusqu'à 2 s par changement de page sur un petit
     appareil : c'était une des causes des saccades vues par Cyril le 5/12). Même résultat, en une seule fois. */
  /* 24/12 (téléphone lent) : lire l'ombre d'un bouton CACHÉ (pages pas affichées) coûtait ~1 s à l'ouverture, ~6 s sur un
     vieux téléphone. Un bouton caché est marqué quand il s'affiche : la roue le demande avant de montrer une page (PCPK),
     et sinon IntersectionObserver le voit arriver. Même marquage, seulement plus tard. */
  var ATT=window.WeakSet?new WeakSet():null,IO=window.IntersectionObserver&&ATT?new IntersectionObserver(function(E){var L=[];
    E.forEach(function(e){if(e.isIntersecting||e.target.getClientRects().length){IO.unobserve(e.target);if(ATT.has(e.target)){ATT.delete(e.target);L.push(e.target)}}});
    if(L.length)marque(L,1,1)}):null;
  function marque(racines,force,seul){var vus=[],a=[];
    racines.forEach(function(r){
      var l=seul?[r]:[].slice.call(r.querySelectorAll(SEL));if(!seul&&r.matches&&r.matches(SEL))l.unshift(r);
      l.forEach(function(b){
        if(b.hasAttribute("data-pk")||b._pk)return;
        if(b.closest("#v2,.v2-mc"))return; /* 25/12 bulle du nouvel Espace : il a ses propres effets au toucher (v2.css) */
        if(IO&&!force&&!b.getClientRects().length){if(!ATT.has(b)){ATT.add(b);IO.observe(b)}return}
        if(ATT&&ATT.has(b)){ATT.delete(b);IO.unobserve(b)}
        b._pk=1;vus.push(b);
        if(b instanceof SVGElement||b.closest("svg"))return;
        var lab=b.tagName==="LABEL";
        if(lab&&!b.querySelector('input[type="file"],input[type="checkbox"],input[type="radio"]'))return;
        a.push([b,"pk"]);
        if(!lab&&!ombre(b)){var g=galet(b);if(g)a.push([g,"pk-v"])}
      })});
    vus.forEach(function(b){b.setAttribute("data-pk","")});
    if(!a.length)return;var figes=[];
    a.forEach(function(x){pose(x[0],x[1],figes)});
    void document.body.offsetWidth; /* le style final est pris tel quel, sans animation… */
    figes.forEach(function(f){f[0].style.transition=f[1]}) /* …puis les effets au toucher reviennent */
  }
  try{var v=new URLSearchParams(location.search).get("bouton");if(v==="a"||v==="b")document.documentElement.setAttribute("data-pk",v)}catch(_){}
  var FILE=[],FR=0;function vide(){FR=0;var f=FILE;FILE=[];f=f.filter(function(n){return n.isConnected});if(f.length)marque(f)}
  marque([document]);
  window.PCPK=function(r){try{if(r&&r.querySelectorAll)marque([r],1)}catch(_){}};
  new MutationObserver(function(ms){var r=[];
    ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.isConnected)r.push(n)})});
    /* 24/12 : regroupé à l'image suivante (avant qu'elle soit dessinée) : un seul recalcul du style par image au lieu d'un par ajout */
    if(r.length){[].push.apply(FILE,r);if(!FR){FR=1;requestAnimationFrame(vide)}}}).observe(document.body,{childList:true,subtree:true});
})();
