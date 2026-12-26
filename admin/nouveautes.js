/* Nouveautés de l'Espace (Cyril 26/12 : « plus rapide et plus fiable, comme les grandes applis »).
   Rubrique « Nouveautés » de la fiche d'un client : chaque nouveauté arrive en ligne éteinte ; on l'allume d'abord pour soi
   (sa propre fiche), puis pour quelques clients, puis pour tous. En cas de souci : « Éteint » ou « Pour tous » décoché, et c'est fini,
   sans remettre l'Espace en ligne. Le changement vaut à la prochaine ouverture de l'Espace. Service : cliky calcul/interrupteurs.js. */
(function(){'use strict';
var A=window.PCADM;if(!A)return;var esc=A.esc,api=A.api;
function rendre(Z,id,L){
 Z.innerHTML='<h2>Nouveautés</h2><p class="mu" style="margin:0 0 8px">Une nouveauté arrive éteinte. Allumez-la d\'abord sur votre compte, puis chez quelques clients, puis pour tous. En cas de souci, éteignez-la ici : pas besoin de remettre l\'Espace en ligne. Vaut à la prochaine ouverture de son Espace.</p>'+
  L.map(function(x){var tous=x.tous!=null?x.tous:x.defaut;
   return '<div class="res"><b>'+esc(x.titre)+'</b> <span class="pill '+(x.on?'ok':'')+'">● '+(x.on?'Allumé':'Éteint')+' chez lui</span><div class="mu" style="margin:4px 0 8px">'+esc(x.texte)+'</div>'+
    '<div class="opts"><label class="sw">Pour ce client<select data-nv="'+esc(x.nom)+'" style="margin-left:8px">'+
     '<option value=""'+(x.compte==null?' selected':'')+'>Comme tous ('+(tous?'allumé':'éteint')+')</option><option value="1"'+(x.compte===true?' selected':'')+'>Allumé</option><option value="0"'+(x.compte===false?' selected':'')+'>Éteint</option></select></label>'+
    '<label class="sw">Pour tous les clients<input type="checkbox" data-nt="'+esc(x.nom)+'"'+(tous?' checked':'')+'></label></div></div>'}).join('');
 function poser(corps,msg){api('/admin/interrupteurs',{method:'POST',body:corps}).then(function(j){A.toast(msg);rendre(Z,id,j.nouveautes||[])},function(e){A.toast(e.message);fiche(id)})}
 [].forEach.call(Z.querySelectorAll('[data-nv]'),function(s){s.onchange=function(){var v=s.value;poser({id:id,nom:s.dataset.nv,etat:v===''?null:v==='1'},v===''?'Comme tous les clients':v==='1'?'Allumé pour ce client':'Éteint pour ce client')}});
 [].forEach.call(Z.querySelectorAll('[data-nt]'),function(c){c.onchange=function(){poser({nom:c.dataset.nt,etat:c.checked},c.checked?'Allumé pour tous les clients':'Éteint pour tous les clients')}});
}
function fiche(id){var Z=document.getElementById('fnouv');if(!Z)return;
 api('/admin/interrupteurs?id='+encodeURIComponent(id)).then(function(j){rendre(Z,id,j.nouveautes||[])},function(e){Z.innerHTML='<h2>Nouveautés</h2><p class="err">'+esc(e.message)+'</p>'})}
window.PCNouveautes={fiche:fiche};
})();
