/* 12/12 « Ajouter des photos » façon Claude DANS les pages ouvertes en cadre par l'Espace (éditeur de plan plan.html, prise de cotes cotes.html).
   Ces pages n'ont pas leur propre choix de photo : elles passent par le panneau commun de l'Espace (ajout.js, window.PCAJOUT du parent).
   Comment : un champ fichier « relais » est posé dans l'Espace, le panneau le remplit, et ses fichiers sont remis au champ de la page
   (événement change comme avant) : l'enregistrement de la photo reste celui de la page. Ouverte seule (sans l'Espace), la page garde le choix du téléphone. */
(function(){
var W=window,P=null,pd=null;
try{if(W.parent&&W.parent!==W&&W.parent.PCAJOUT&&W.parent.document){P=W.parent.PCAJOUT;pd=W.parent.document}}catch(_){}
if(!P)return;
var RELAIS=null;
function pourNous(inp){if(!inp||inp.type!=='file'||inp._pcPasse||inp.hasAttribute('data-direct'))return false;
 var a=(inp.getAttribute('accept')||'').toLowerCase();return !a||/image/.test(a)}
function ouvrir(inp){
 if(RELAIS)RELAIS.remove();
 var r=pd.createElement('input');r.type='file';r.hidden=true;r.setAttribute('data-relais-cadre','');
 if(inp.getAttribute('accept'))r.setAttribute('accept',inp.getAttribute('accept'));
 if(inp.multiple)r.multiple=true;
 if(inp.hasAttribute('capture'))r.setAttribute('capture',inp.getAttribute('capture')||'environment');
 if(inp._pcTitre)r._pcTitre=inp._pcTitre;
 r.addEventListener('change',function(){var F=[].slice.call(r.files||[]);W._ajPanneau=false;
  if(F.length){try{var dt=new DataTransfer();F.forEach(function(f){dt.items.add(f)});inp.files=dt.files}catch(_){}
   inp.dispatchEvent(new Event('change',{bubbles:true}))}
  r.remove();if(RELAIS===r)RELAIS=null});
 pd.body.appendChild(r);RELAIS=r;W._ajPanneau=true;
 P.ouvrir(r);
 /* panneau fermé sans rien choisir : la page reprend la main (ex. photo de démonstration de la prise de cotes) */
 var t=setInterval(function(){if(!r.isConnected){clearInterval(t);return}if(!pd.getElementById('aj-m')&&!pd.getElementById('ch-cam')){clearInterval(t);W._ajPanneau=false}},500)}
var clic0=HTMLInputElement.prototype.click;
HTMLInputElement.prototype.click=function(){if(pourNous(this)){ouvrir(this);return}return clic0.apply(this,arguments)};
document.addEventListener('click',function(e){var t=e.target,inp=null;if(t&&t.tagName==='INPUT')inp=t;else{var l=t&&t.closest&&t.closest('label');if(l)inp=l.control||l.querySelector('input[type=file]')}
 if(inp&&pourNous(inp)){e.preventDefault();e.stopPropagation();ouvrir(inp)}},true);
})();
