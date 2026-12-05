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
  function marque(racines){var vus=[],a=[];
    racines.forEach(function(r){
      var l=[].slice.call(r.querySelectorAll(SEL));if(r.matches&&r.matches(SEL))l.unshift(r);
      l.forEach(function(b){
        if(b.hasAttribute("data-pk")||b._pk)return;b._pk=1;vus.push(b);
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
  marque([document]);
  new MutationObserver(function(ms){var r=[];
    ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.isConnected)r.push(n)})});
    if(r.length)marque(r)}).observe(document.body,{childList:true,subtree:true});
})();
