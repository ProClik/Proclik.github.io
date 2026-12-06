/* Bugs de l'Espace d'un client (Cyril 6/12) : rapports anonymes envoyés tout seuls par son Espace.
   Rubrique « Bugs » de la fiche : vert = aucun bug, rouge = à corriger ; « Corrigé » quand la correction est en ligne. */
(function(){'use strict';
var A=window.PCADM;if(!A)return;var esc=A.esc,api=A.api;
function quand(iso){if(!iso)return '';var d=new Date(iso);return d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}
function fiche(id){var Z=document.getElementById('fbugs');if(!Z)return;
 api('/admin/bugs?id='+encodeURIComponent(id)).then(function(j){var L=j.bugs||[],ouv=L.filter(function(b){return !b.regle});
  var h='<h2>Bugs</h2><p class="mu" style="margin:0 0 8px">Erreurs envoyées toutes seules par son Espace : seulement le bug (écran, appareil, message technique), rien sur lui ni sur ses clients. Effacées 3 mois après la correction.</p>'+
   (ouv.length?'<p style="margin:0 0 6px"><span class="pill al">● '+ouv.length+' bug'+(ouv.length>1?'s':'')+' à corriger</span></p>':'<p style="margin:0 0 6px"><span class="pill ok">● Aucun bug à corriger</span></p>')+
   L.map(function(b){return '<div class="res bg-l'+(b.regle?' bg-ok':'')+'"><div class="row" style="align-items:flex-start"><div style="flex:1 1 auto;min-width:0"><b>'+esc(b.ecran||'Écran inconnu')+'</b>'+(b.revenu&&!b.regle?' <span class="pill al">revenu</span>':'')+(b.regle?' <span class="pill ok">corrigé</span>':'')+
    '<div class="sec" style="margin:4px 0">'+esc(b.msg)+'</div><div class="mu">'+esc(b.n+' fois · dernière le '+quand(b.dernier)+' · '+(b.appareil||'')+' · '+(b.version||''))+'</div></div>'+
    '<button class="btn sm'+(b.regle?'':' go')+'" type="button" data-bg="'+esc(b.k)+'" data-r="'+(b.regle?1:0)+'" style="flex:0 0 auto">'+(b.regle?'Rouvrir':'Corrigé')+'</button></div></div>'}).join('');
  Z.innerHTML=h;
  [].forEach.call(Z.querySelectorAll('[data-bg]'),function(x){x.onclick=function(){x.disabled=true;api('/admin/bugs/regle',{method:'POST',body:{id:id,k:x.dataset.bg,rouvrir:x.dataset.r==='1'}}).then(function(){A.toast(x.dataset.r==='1'?'Bug rouvert':'Bug marqué corrigé');fiche(id);if(A.recharger)A.recharger()},function(e){A.toast(e.message);x.disabled=false})}})
 },function(e){Z.innerHTML='<h2>Bugs</h2><p class="err">'+esc(e.message)+'</p>'})}
window.PCBugs={fiche:fiche};
})();
