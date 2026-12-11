/* Espace ProClik : bloc « Mon entreprise » en haut des Réglages (signalement n°88, Cyril 27/11 :
   « je ne vois pas où rentrer mes habitudes… il faudrait un menu Mon entreprise avec tout dedans »).
   Tout ce qui concerne l'entreprise (identité, TVA, habitudes de chantier, achats, couleur du formulaire, options)
   est regroupé dans une carte à part, au-dessus des réglages de l'appli (rangés sous « L'Espace »).
   Les lignes gardent leur propre fonctionnement : on ne fait que les déplacer.
   Au passage : « Mes options », « Mes habitudes » et « Mon compte » n'apparaissaient plus, parce que le titre
   « Votre espace » est maintenant affiché « Réglages » (ecrans-forme.js) ; ils lisent le titre d'origine. */
(function(){
var d=document,$=function(s,r){return (r||d).querySelector(s)};
/* 29/11 (signalement 148, Cyril « Réglages très brouillon ») : les lignes sont rangées en 5 groupes avec un titre.
   Les lignes de démo sont cachées, les doublons retirés, les deux couleurs réunies dans « Mes couleurs ». */
var GROUPES=[['rg-moi','Mon entreprise',['m-id','rg-ftva','rg-coul']],
 ['rg-trav','Mon travail',['m-achats','rg-ent','hb-ligne','mm-ligne','rg-veh','mo-opt']],
 ['rg-equ','Mon équipe',['rl-qv']],
 ['rg-aff','Mon affichage',['m-simple','rg-aides','rg-barre','m-inst','m-welcome']],
 ['rg-aide','Aide',['rg-help']]];
var CACHES=['rg-beta','m-net','rl-m','rg-ecoul','rg-fcoul'];
var ORDRE=[];GROUPES.forEach(function(g){ORDRE=ORDRE.concat(g[2])});
/* 29/11 : le titre affiché doit encore être celui des Réglages (f2n) ; sinon « Mes couleurs » ouverte juste après recevait les lignes des Réglages */
function reglages(){var t=$('#x-t'),x=$('#xsheet');if(!t||!x||!x.classList.contains('on'))return false;var tx=t.textContent;return tx==='Votre espace'||(t.dataset.f2t==='Votre espace'&&tx===t.dataset.f2n)}
var occupe=false;
function ligneCouleurs(){
  var b=$('#x-in #rg-coul');if(b)return b;if(!$('#x-in #rg-ecoul')&&!$('#x-in #rg-fcoul'))return null;
  b=d.createElement('button');b.id='rg-coul';b.type='button';
  b.innerHTML='<span class="av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4-4-7.4-9-7.4z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/></svg></span><span class="tx"><b>Mes couleurs</b><small>Celle de l’Espace et celle de votre formulaire</small></span><span class="go">›</span>';
  b.addEventListener('click',function(){
    var e=$('#x-in #rg-ecoul'),f=$('#x-in #rg-fcoul');
    function lg(o,id){if(!o)return '';var t=o.querySelector('b'),m=o.querySelector('small');return '<button type="button" data-rgc="'+id+'"><span class="tx"><b>'+(t?t.textContent:'')+'</b><small>'+(m?m.textContent:'')+'</small></span><span class="go">›</span></button>'}
    window.PCX.xopen('Mes couleurs','Celle de l’Espace et celle de votre formulaire','<div class="card menu rg-coul-l">'+lg(e,'rg-ecoul')+lg(f,'rg-fcoul')+'</div>','',function(){
      [].forEach.call(d.querySelectorAll('#x-in [data-rgc]'),function(x){x.addEventListener('click',function(){var o=x.getAttribute('data-rgc')==='rg-ecoul'?e:f;if(o)setTimeout(function(){o.click()},0)})})});
  });
  return b}
/* 11/12 Cyril (fil Tout l'Espace, « Véhicule oui ») : sans l'option Cliky, « Mes véhicules » est dans les Réglages
   (liste, qui conduit, échéances) ; avec Cliky, il reste dans Tout l'Espace (carte Mes options) et la ligne disparaît d'ici.
   Même écran que celui de Tout l'Espace (PCJR.vehicules). */
function avecCliky(){var X=window.PCX;return window.PCOPT&&PCOPT.cliky!=null?!!PCOPT.cliky:(X&&X.lsGet?X.lsGet('pc-cliky',true):true)}
function ligneVehicules(c){var b=$('#x-in #rg-veh');var non=avecCliky()||!window.PCJR||!PCJR.vehicules||!!(window.PCX&&PCX.lsGet&&PCX.lsGet('pc-membre',null));
  if(!b){if(non)return;b=d.createElement('button');b.id='rg-veh';b.type='button';
   b.innerHTML='<span class="av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16V8a1 1 0 0 1 1-1h10v9"/><path d="M14 10h3.5l3 3.2V16h-1.5"/><path d="M3 16h1.5M9.5 16h5"/><circle cx="7" cy="16.5" r="2"/><circle cx="17" cy="16.5" r="2"/></svg></span><span class="tx"><b>Mes véhicules</b><small>Qui conduit, contrôle technique, assurance, entretien</small></span><span class="go">›</span>';
   b.addEventListener('click',function(){if(window.PCJR&&PCJR.vehicules)PCJR.vehicules()});c.appendChild(b)}
  b.hidden=non}
function ranger(){
  if(occupe||!reglages())return;var c=$('#x-in .card.menu');if(!c)return;occupe=true;
  try{
    if(window.PCMesOptions&&PCMesOptions.poser)PCMesOptions.poser();
    if(window.PCHabitudes&&PCHabitudes.poser)PCHabitudes.poser();if(window.PCMonMat&&PCMonMat.poser)PCMonMat.poser();
    var cl=ligneCouleurs();if(cl&&!cl.parentNode)c.appendChild(cl);ligneVehicules(c);
    var avant=c;
    GROUPES.forEach(function(g,i){
      var m=$('#'+g[0]);
      if(!m){var h=$('#'+g[0]+'-t')||d.createElement('h3');h.id=g[0]+'-t';h.className='rg-tt';h.textContent=g[1];
        m=d.createElement('div');m.className='card rg-gr';m.id=g[0]; /* PAS « menu » : les autres scripts posent leurs lignes dans le 1er « #x-in .card.menu » (erreur auto n°89) */
        c.parentNode.insertBefore(h,c);c.parentNode.insertBefore(m,c)}
      else{var hh=$('#'+g[0]+'-t');if(hh)hh.textContent=g[1];if(!/rg-gr/.test(m.className))m.className+=' rg-gr'}
      /* une ligne posée en retard dans la carte du bas (son script ne la voit plus) : on garde la plus récente, une seule fois */
      g[2].forEach(function(id){var L=d.querySelectorAll('#x-in [id="'+id+'"]');if(!L.length)return;var b=L[L.length-1];
        for(var k=0;k<L.length-1;k++)L[k].parentNode.removeChild(L[k]);if(b.parentNode!==m||b!==m.children[g[2].indexOf(id)])m.appendChild(b)});
      m.hidden=!m.children.length;var ht=$('#'+g[0]+'-t');if(ht)ht.hidden=m.hidden});
    CACHES.forEach(function(id){var e=$('#x-in #'+id);if(e)e.hidden=true});
    /* 29/11 (Cyril) : un salarié ne voit pas l'identité de l'entreprise */
    var mbr=null;try{mbr=JSON.parse(localStorage.getItem('pc-membre'))}catch(e){}if(mbr){var mi=$('#x-in #m-id');if(mi){mi.hidden=true;var gm=$('#rg-moi');if(gm&&![].some.call(gm.children,function(x){return !x.hidden})){gm.hidden=true;var gt=$('#rg-moi-t');if(gt)gt.hidden=true}}}
    var wv=$('#x-in #m-welcome .av');if(wv&&!wv.querySelector('svg')&&!wv.textContent.trim())wv.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z"/></svg>';
    /* l'ancienne carte « L'Espace » ne garde que ce qui n'a pas de groupe */
    var reste=[].filter.call(c.children,function(x){return !x.hidden}).length;c.hidden=!reste;var t2=$('#rg-esp-t');if(t2){t2.textContent='Autres';t2.hidden=!reste}
    /* « Mes réglages » (chiffres à fixer à la mise en service) et « À venir » : pas des réglages */
    [].forEach.call(d.querySelectorAll('#x-in .xsec'),function(sx){var h=sx.querySelector('h3');if(h&&/^(Mes réglages|À venir)$/.test(h.textContent.trim()))sx.hidden=true});
  }finally{setTimeout(function(){occupe=false},0)}
}
/* 29/11 (Cyril : « bug d'affichage quand on clique sur un menu, avant qu'il arrive ») : les lignes arrivent en plusieurs fois
   (chaque module pose la sienne juste après l'ouverture) et on les rangeait 30 ms plus tard → on voyait la liste en vrac puis sauter.
   Maintenant : rangement tout de suite (avant l'affichage), et les Réglages restent invisibles le temps que toutes les lignes soient posées. */
var att=null,vu=null;
function plus_tard(){var deja=!!$('#x-in #rg-moi');ranger();
  var xi=$('#x-in');if(!xi||!reglages()||!xi.querySelector('.card.menu'))return;
  /* retour aux Réglages déjà rangés (fiche gardée) : rien à cacher */if(deja&&!xi.classList.contains('rg-cache'))return;/* 29/11 : pas quand on quitte les Réglages pour une autre fiche (son contenu restait caché 0,1 s) */
  if(!xi.classList.contains('rg-pret')&&!vu){xi.classList.add('rg-cache');clearTimeout(att);
    att=setTimeout(function(){ranger();xi.classList.remove('rg-cache');xi.classList.add('rg-pret');vu=1;setTimeout(function(){vu=null},400)},90)}}
function remet(){var xi=$('#x-in');if(xi&&!reglages()){clearTimeout(att);xi.classList.remove('rg-cache','rg-pret')}}
function brancher(){var xi=$('#x-in');if(!xi){setTimeout(brancher,500);return}
  new MutationObserver(function(R){if(occupe)return;
    /* nouvelle fiche affichée (contenu remplacé) : on repart de zéro */
    if(R.some(function(r){return r.target===xi&&r.removedNodes.length}))xi.classList.remove('rg-cache','rg-pret');
    remet();plus_tard()}).observe(xi,{childList:true,subtree:true});
  var t=$('#x-t');if(t)new MutationObserver(function(){remet();plus_tard()}).observe(t,{childList:true,characterData:true,subtree:true})}
brancher();
var st=d.createElement('style');
st.textContent='#x-in.rg-cache{opacity:0!important}#x-in.rg-pret{animation:rgVenue .18s ease-out}@keyframes rgVenue{from{opacity:0}to{opacity:1}}'+'#xsheet .card.menu[hidden],#xsheet .card.menu>[hidden],#xsheet .rg-gr>[hidden],#xsheet .rg-tt[hidden],#xsheet .rg-gr[hidden],#xsheet .xsec[hidden]{display:none!important}#xsheet .rg-tt{margin:18px 2px 8px}#xsheet #rg-moi-t{margin-top:10px}'+
 '#xsheet .rg-gr>button,#xsheet .rg-gr>div{display:flex;align-items:center;gap:12px;padding:14px 2px;border-bottom:1px solid var(--line);text-align:left;width:100%}'+
 '#xsheet .rg-gr>*:last-child{border-bottom:0}#xsheet .rg-gr .tx{flex:1}#xsheet .rg-gr small{display:block;color:var(--muted);font-size:12.5px}'+
 'html.f2on.f2pg body #xsheet .rg-gr>button{border-bottom:1px solid var(--z-line)!important;background:transparent!important;box-shadow:none!important}html.f2on.f2pg body #xsheet .rg-gr>button:last-child{border-bottom:0!important}';
d.head.appendChild(st);
})();
