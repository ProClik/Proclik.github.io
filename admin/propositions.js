/* Admin ProClik : produits et prestations créés par les artisans dans leur Espace (Cyril 2/12).
   Chaque création est déjà dans la base Cliky de l'artisan qui l'a faite. Ici, ProClik vérifie le prix :
   « Accepter » la range dans la base commune de Cliky (pour tous les artisans qui ne l'ont pas déjà),
   « Refuser » la laisse seulement chez lui. Les prix proches de la base sont affichés pour comparer. */
(function(){'use strict';
var A=window.PCADM;if(!A)return;
var api=A.api,esc=A.esc,toast=A.toast;
var CSS='<style>.pp-c{border-top:1px solid var(--li);padding:12px 0}.pp-c:first-of-type{border-top:0}.pp-h{display:flex;gap:8px;align-items:baseline;justify-content:space-between;flex-wrap:wrap}'+
 '.pp-g{display:grid;grid-template-columns:2fr 1fr 1fr;gap:0 10px}.pp-g2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}@media(max-width:560px){.pp-g{grid-template-columns:1fr 1fr}.pp-g>div:first-child{grid-column:1/-1}}'+
 '.pp-pr{margin:8px 0 0;padding:8px 10px;border-radius:12px;background:var(--bg);box-shadow:var(--n1-in);font-size:13.5px}.pp-pr div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}.pp-pr b{white-space:nowrap}'+
 '.pp-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.pp-row .btn{flex:1 1 140px}</style>';
function eur(n){return n==null||!isFinite(n)?'':(Math.round(n*100)/100).toFixed(2).replace('.',',')+' €'}
var SEUIL=5;
/* Prix moyen (Cyril 2/12) : la moyenne des prix d'achat des artisans remplace le prix vérifié dès 5 artisans (même unité). */
function nbArt(n,moy){n=n||0;return moy?'Moyenne de '+n+' artisans':n>=1?(n>1?n+' artisans l\'ont':'1 artisan l\'a')+' · moyenne dès '+SEUIL:''}
function jour(d){return d?new Date(d).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}):''}
function deux(b,t){if(b.dataset.ok){delete b.dataset.ok;return true}var o=b.textContent;b.dataset.ok=1;b.textContent=t;setTimeout(function(){if(b.dataset.ok){delete b.dataset.ok;b.textContent=o}},3500);return false}
var ZONE=null;
function onglet(n){var t=document.querySelector('[data-tab=apprend]');if(t)t.textContent='Cliky apprend'+(n?' ('+n+')':'')}
function compter(){api('/admin/propositions').then(function(j){onglet((j.a_verifier||[]).length)},function(){})}
function charger(Z){ZONE=Z;if(!Z)return;Z.innerHTML='<div class="card"><h2>Produits créés par les artisans</h2><p class="mu" style="margin:0">Chargement…</p></div>';
 api('/admin/propositions').then(rendre,function(e){Z.innerHTML='<div class="card"><h2>Produits créés par les artisans</h2><p class="err">'+esc(e.message)+'</p></div>'})}
function carte(p){var pu=p.cond&&!/^(unité|1 )/.test(p.cond)?' <span class="mu">('+esc(p.cond)+')</span>':'';
 return '<div class="pp-c" data-id="'+esc(p.id)+'"><div class="pp-h"><b>'+esc(p.entreprise||p.a)+'</b><span class="mu">'+(p.k==='prestation'?'Prestation':'Produit')+' · '+jour(p.le)+'</span></div>'+
  (p.aussi&&p.aussi.length?'<span class="pill ok">Aussi créé par '+esc(p.aussi.join(', '))+'</span>':'')+
  (p.artisans&&p.artisans.n>1?'<span class="pill">'+(p.artisans.pu!=null?'Moyenne de '+p.artisans.n+' artisans : '+eur(p.artisans.pu)+' / '+esc(p.u):nbArt(p.artisans.n))+'</span>':'')+
  '<div class="pp-g"><div><label class="f">Nom</label><input class="t" data-pp="d" value="'+esc(p.d)+'"></div>'+
  '<div><label class="f">'+(p.k==='prestation'?'Prix HT':'Prix d\'achat HT')+pu+'</label><input class="t" data-pp="prix" inputmode="decimal" value="'+esc((Math.round(p.pc*100)/100).toFixed(2).replace('.',','))+'"></div>'+
  '<div><label class="f">Unité</label><input class="t" data-pp="u" value="'+esc(p.u||'u')+'"></div></div>'+
  '<div class="pp-g2"><div><label class="f">Famille</label><input class="t" data-pp="f" value="'+esc(p.f||'')+'" placeholder="Ex. Plaques et cloisons"></div>'+
  '<div><label class="f">Type</label><select class="t" data-pp="k"><option value="produit"'+(p.k!=='prestation'?' selected':'')+'>Produit</option><option value="prestation"'+(p.k==='prestation'?' selected':'')+'>Prestation</option></select></div></div>'+
  '<div class="pp-pr">'+(p.proches&&p.proches.length?'<div class="mu" style="display:block;padding:0 0 2px">Pour comparer, dans la base :</div>'+p.proches.map(function(x){return '<div><span>'+esc(x.d)+' <span class="mu">· '+esc(x.src)+'</span></span><b>'+eur(x.pu!=null?x.pu:x.pc)+(x.u?' / '+esc(x.u):'')+'</b></div>'}).join(''):'<span class="mu">Rien de proche dans la base : vérifiez le prix chez un fournisseur.</span>')+'</div>'+
  '<div class="pp-row"><button class="btn go" type="button" data-ppok>Prix vérifié : ajouter à la base de Cliky</button><button class="btn" type="button" data-ppno>Refuser</button></div></div>'}
function rendre(j){var Z=ZONE;if(!Z)return;if(j.seuil)SEUIL=j.seuil;var L=j.a_verifier||[],C=j.communs||[],T=j.traitees||[];onglet(L.length);
 var h=CSS+'<div class="card"><h2>Produits créés par les artisans'+(L.length?' <span class="pill w">'+L.length+' à vérifier</span>':'')+'</h2>'+
  '<p class="mu" style="margin:0 0 6px">Chaque produit est déjà dans la base Cliky de l\'artisan qui l\'a créé : Cliky s\'en sert pour ses pré-devis. Vérifiez le prix, corrigez si besoin, puis ajoutez-le : il rejoint la base de Cliky de tous les artisans qui ne l\'ont pas déjà (leur propre prix passe toujours avant). Dès '+SEUIL+' artisans avec ce produit, Cliky prend tout seul la moyenne de leurs prix d\'achat à la place du vôtre.</p>'+
  (L.length?L.map(carte).join(''):'<p class="mu" style="margin:8px 0 0">Rien à vérifier pour l\'instant.</p>')+
  (C.length?'<details class="ck" style="border-top:1px solid var(--li);padding-top:10px;margin-top:10px"><summary style="cursor:pointer;font-weight:700">Déjà dans la base de Cliky ('+C.length+')</summary>'+C.slice().reverse().map(function(x){return '<div class="pp-c"><div class="pp-h"><span>'+esc(x.d)+' <span class="mu">· '+esc(x.f||'')+'</span></span><b>'+eur(x.pu)+' / '+esc(x.u)+'</b></div><div class="mu" style="font-size:13px">'+(x.moyenne?'<span class="pill ok">'+nbArt(x.n,1)+'</span> votre prix vérifié : '+eur(x.verifie):'Votre prix vérifié'+(x.n?' · '+nbArt(x.n):''))+'</div><div class="pp-row"><button class="btn sm al" type="button" data-ppret="'+esc(x.code)+'" style="flex:0 0 auto">Retirer de la base</button></div></div>'}).join('')+'</details>':'')+
  (T.length?'<details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">Derniers traités</summary>'+T.slice(0,15).map(function(p){return '<div class="pp-c"><div class="pp-h"><span>'+esc(p.d)+' <span class="mu">· '+esc(p.entreprise||p.a)+'</span></span><span class="pill '+(p.etat==='acceptee'?'ok':'al')+'">'+(p.etat==='acceptee'?'Ajouté':'Refusé')+'</span></div></div>'}).join('')+'</details>':'')+
  '</div>';
 Z.innerHTML=h;
 [].forEach.call(Z.querySelectorAll('[data-id]'),function(c){var id=c.dataset.id,v=function(k){var e=c.querySelector('[data-pp="'+k+'"]');return e?e.value.trim():''};
  c.querySelector('[data-ppok]').onclick=function(){var b=this,px=v('prix').replace(',','.');if(!(Number(px)>0)){toast('Prix illisible');return}b.disabled=true;
   api('/admin/propositions',{method:'POST',body:{id:id,accepter:{d:v('d'),prix:px,u:v('u'),f:v('f'),k:v('k')}}}).then(function(n){toast('Ajouté à la base de Cliky');rendre(n)},function(e){toast(e.message);b.disabled=false})};
  c.querySelector('[data-ppno]').onclick=function(){var b=this;if(!deux(b,'Sûr ? Toucher encore'))return;b.disabled=true;
   api('/admin/propositions',{method:'POST',body:{id:id,refuser:true}}).then(function(n){toast('Refusé : il reste seulement chez l\'artisan');rendre(n)},function(e){toast(e.message);b.disabled=false})}});
 [].forEach.call(Z.querySelectorAll('[data-ppret]'),function(b){b.onclick=function(){if(!deux(b,'Sûr ? Toucher encore'))return;b.disabled=true;
  api('/admin/propositions',{method:'POST',body:{code:b.dataset.ppret,retirer:true}}).then(function(n){toast('Retiré de la base commune');rendre(n)},function(e){toast(e.message);b.disabled=false})}});
}
window.PCPROP={charger:charger,compter:compter};
})();
