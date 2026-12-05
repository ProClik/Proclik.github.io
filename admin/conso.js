/* Admin ProClik : ce que coûte Cliky, compte par compte (Cyril 5/12 : « je veux tout le détail »).
   Chaque lecture de Cliky (document fournisseur, photo de mur, plan, banc d'essai) est notée par le service avec ses jetons
   exacts, renvoyés par Claude, et le tarif du modèle : c'est le même calcul que la facture d'Anthropic (en dollars, hors taxes).
   Écran : le mois (‹ ›), le total, par sorte de lecture, puis un compte par ligne ; toucher un compte = chacune de ses lectures.
   En revenant, on retrouve le même mois et le même compte (MOIS, CPT gardés). */
(function(){'use strict';
var A=window.PCADM;if(!A)return;
var api=A.api,esc=A.esc,$=function(s,r){return (r||document).querySelector(s)};
var MOIS='',CPT='',D=null,DET=null;
var SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="',G=SV+'M15 5l-7 7 7 7"/></svg>',Dr=SV+'M9 5l7 7-7 7"/></svg>';
var CSS='<style>.cs-m{display:flex;align-items:center;gap:8px}.cs-m b{flex:1;text-align:center;font-size:16px;text-transform:capitalize}'+
 '.cs-m .adw-rd:disabled{opacity:.35;cursor:default}'+
 '.cs-big{font-size:34px;font-weight:800;letter-spacing:-.02em;line-height:1.1;text-align:center;margin:10px 0 2px;font-variant-numeric:tabular-nums}'+
 '.cs-sub{text-align:center}.cs-g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}'+
 '.cs-t{padding:10px 12px;border-radius:14px;background:var(--bg);box-shadow:var(--n1-in);min-width:0}.cs-t b{display:block;font-size:16px;font-variant-numeric:tabular-nums}.cs-t span{display:block;font-size:12.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.cs-l{display:flex;align-items:center;gap:12px;width:100%;padding:12px 0;border:0;border-top:1px solid var(--li);background:transparent;text-align:left;cursor:pointer}.cs-l:first-of-type{border-top:0}'+
 '.cs-l .n{flex:1;min-width:0}.cs-l .n b{display:block;font-size:15.5px}.cs-l .n span{display:block;font-size:12.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.cs-l .p{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}.cs-l .ch{color:var(--mu);font-size:20px}'+
 '.cs-lim{margin-top:12px;padding-top:12px;border-top:1px solid var(--li)}.cs-bar{height:6px;border-radius:3px;background:var(--li);overflow:hidden;margin:6px 0 10px}.cs-bar i{display:block;height:100%;background:var(--n1-nuit)}.cs-bar i.w{background:var(--n1-warn)}.cs-bar i.al{background:var(--n1-alert)}'+
 '.cs-lr{display:flex;gap:8px;align-items:center}.cs-lr input{flex:1;min-width:0;margin:0}.cs-lr .btn{flex:none}'+
 '.cs-d{padding:10px 0;border-top:1px solid var(--li);font-size:13.5px}.cs-d:first-of-type{border-top:0}.cs-d .h{display:flex;gap:8px;align-items:baseline}.cs-d .h b{flex:1;min-width:0}.cs-d .h .p{font-weight:800;font-variant-numeric:tabular-nums;white-space:nowrap}'+
 '.cs-d .m{color:var(--mu);font-size:12.5px;margin-top:2px;overflow-wrap:anywhere}</style>';
var NOMS={document:'Documents',mur:'Murs',plan:'Plans',banc:'Banc d\'essai'};
var UN={document:'Document fournisseur',mur:'Photo d\'un mur',plan:'Plan',banc:'Banc d\'essai'};
function moisCourant(){return new Date().toISOString().slice(0,7)}
function nomMois(m){var p=m.split('-');return new Date(+p[0],+p[1]-1,1).toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}
function moisPlus(m,k){var p=m.split('-'),d=new Date(+p[0],+p[1]-1+k,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
/* dollars : 2 chiffres au-dessus de 1 $, sinon 3 (on voit les fractions de centime d'une lecture) */
function usd(v){v=+v||0;return (v>=1?v.toFixed(2):v>=.1?v.toFixed(2):v.toFixed(3)).replace('.',',')+' $'}
function nb(v){return (+v||0).toLocaleString('fr-FR')}
function lect(n){return nb(n)+' lecture'+(n>1?'s':'')}
function heure(iso){return new Date(iso).toLocaleString('fr-FR',{weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function tuiles(par){var K=Object.keys(NOMS).filter(function(k){return par&&par[k]});if(!K.length)return '';
 return '<div class="cs-g">'+K.map(function(k){var p=par[k];return '<div class="cs-t"><b>'+usd(p.usd)+'</b><span>'+NOMS[k]+' · '+lect(p.n)+'</span><span>'+usd(p.usd/p.n)+' en moyenne</span></div>'}).join('')+'</div>'}

function charger(){var Z=$('#conso');if(!Z)return;if(!MOIS)MOIS=moisCourant();
 if(CPT){detail();return}
 if(!D||D.mois!==MOIS)Z.innerHTML=CSS+'<div class="card mu">Chargement…</div>';
 api('/admin/conso?mois='+MOIS).then(function(j){D=j;liste()},function(e){Z.innerHTML=CSS+'<div class="card"><h2>Coût de Cliky</h2><p class="err">'+esc(e.message)+'</p></div>'})}
function entete(){var dernier=MOIS>=moisCourant();
 return '<div class="cs-m"><button class="adw-rd" type="button" data-cm="-1" aria-label="Mois d\'avant">'+G+'</button><b>'+esc(nomMois(MOIS))+'</b><button class="adw-rd" type="button" data-cm="1" aria-label="Mois d\'après"'+(dernier?' disabled':'')+'>'+Dr+'</button></div>'}
/* Limite du mois (5/12) : alerte à 80 % puis à 100 % (bandeau, notification, e-mail). Modifiable ici, bouton Enregistrer. */
function limite(T){var L=+D.seuil||20,pc=Math.min(100,Math.round((+T.usd||0)/L*100)),cl=pc>=100?'al':pc>=80?'w':'';
 return '<div class="cs-lim"><div class="mu">'+(MOIS===moisCourant()?pc+'\u00a0% de votre limite du mois':'Limite du mois')+' · prévenu à 80\u00a0% et à 100\u00a0%</div><div class="cs-bar"><i class="'+cl+'" style="width:'+pc+'%"></i></div>'+
  '<div class="cs-lr"><input class="t" id="cs-lim" type="text" inputmode="decimal" aria-label="Limite du mois en dollars" value="'+String(L).replace('.',',')+'"><span class="mu">$ / mois</span><button class="btn go sm" type="button" id="cs-lok">Enregistrer</button></div></div>'}
function liste(){var Z=$('#conso'),j=D,T=j.total||{n:0,usd:0},par={};
 (j.comptes||[]).forEach(function(c){Object.keys(c.par||{}).forEach(function(k){var p=par[k]=par[k]||{n:0,usd:0};p.n+=c.par[k].n;p.usd+=c.par[k].usd})});
 var h=CSS+'<div class="card">'+entete()+
  '<div class="cs-big">'+usd(T.usd)+'</div><div class="cs-sub mu">'+(T.n?lect(T.n)+' · tous les comptes':'Aucune lecture ce mois-ci')+'</div>'+tuiles(par)+limite(T)+'</div>';
 h+='<div class="card"><h2>Par compte</h2>'+((j.comptes||[]).length?(j.comptes||[]).map(function(c){
   var s=Object.keys(NOMS).filter(function(k){return c.par&&c.par[k]}).map(function(k){return c.par[k].n+' '+NOMS[k].toLowerCase()}).join(' · ');
   return '<button class="cs-l" type="button" data-cc="'+esc(c.compte)+'"><span class="n"><b>'+esc(c.nom||c.compte)+'</b><span>'+esc(s)+(c.rates?' · '+c.rates+' ratée'+(c.rates>1?'s':''):'')+'</span></span><span class="p">'+usd(c.usd)+'</span><span class="ch" aria-hidden="true">›</span></button>'}).join(''):'<p class="mu" style="margin:6px 0 0">Rien ce mois-ci.</p>')+'</div>';
 h+='<p class="mu" style="margin:0 4px 8px;font-size:12.5px">En dollars, comme la facture d\'Anthropic (hors taxes). Jetons exacts renvoyés par Claude × tarif du '+esc(new Date(j.tarif_date).toLocaleDateString('fr-FR'))+' : Opus 5.5 = 4 $ le million de jetons envoyés, 20 $ le million reçus. Une lecture ratée (refusée, trop longue) est payée quand même.</p>';
 Z.innerHTML=h;brancher(Z)}
function detail(){var Z=$('#conso');Z.innerHTML=CSS+'<div class="card mu">Chargement…</div>';
 api('/admin/conso/detail?mois='+MOIS+'&compte='+encodeURIComponent(CPT)).then(function(j){DET=j;rendreDetail()},function(e){Z.innerHTML=CSS+'<div class="card"><p class="err">'+esc(e.message)+'</p></div>'})}
function rendreDetail(){var Z=$('#conso'),j=DET,T=j.total||{n:0,usd:0,entree:0,sortie:0},L=j.lectures||[];
 var nom=(D&&(D.comptes||[]).filter(function(c){return c.compte===CPT})[0]||{}).nom||(CPT==='proclik'?'ProClik (essais)':CPT);
 var h=CSS+'<div class="adw-tete"><button type="button" class="adw-rd" id="cs-ret" aria-label="Tous les comptes">'+G+'</button><div class="adw-t"><small>Coût de Cliky</small><b>'+esc(nom)+'</b></div></div><div class="card">'+entete()+
  '<div class="cs-big">'+usd(T.usd)+'</div><div class="cs-sub mu">'+(T.n?lect(T.n)+(T.rates?' dont '+T.rates+' ratée'+(T.rates>1?'s':''):'')+' · '+nb(T.entree)+' jetons envoyés, '+nb(T.sortie)+' reçus':'Aucune lecture ce mois-ci')+'</div>'+tuiles(T.par)+'</div>';
 h+='<div class="card"><h2>Chaque lecture</h2>'+(L.length?L.map(function(l){
   var quoi=l.doc||l.nom||'';
   return '<div class="cs-d"><div class="h"><b>'+esc(UN[l.sorte]||l.sorte)+(l.ok?'':' <span class="pill al">ratée</span>')+'</b><span class="p">'+usd(l.usd)+'</span></div>'+
    '<div class="m">'+esc(heure(l.le))+(quoi?' · '+esc(quoi):'')+(l.nom&&l.doc?' · '+esc(l.nom):'')+'</div>'+
    '<div class="m">'+nb(l.entree)+' jetons envoyés · '+nb(l.sortie)+' reçus'+(l.cache_l?' · '+nb(l.cache_l)+' en mémoire':'')+(l.erreur?' · '+esc(l.erreur):'')+'</div></div>'}).join(''):'<p class="mu" style="margin:6px 0 0">Aucune lecture ce mois-ci.</p>')+'</div>';
 Z.innerHTML=h;brancher(Z);$('#cs-ret').onclick=function(){CPT='';DET=null;charger()}}
function brancher(Z){var lok=$('#cs-lok',Z);if(lok)lok.onclick=function(){var v=$('#cs-lim',Z).value;lok.disabled=true;
  api('/admin/conso/seuil',{method:'POST',body:{usd:v}}).then(function(j){D.seuil=j.seuil;A.toast('Limite enregistrée : '+String(j.seuil).replace('.',',')+' $ par mois');liste()},function(e){A.toast(e.message);lok.disabled=false})};
 [].forEach.call(Z.querySelectorAll('[data-cm]'),function(b){b.onclick=function(){MOIS=moisPlus(MOIS,+b.dataset.cm);charger()}});
 [].forEach.call(Z.querySelectorAll('[data-cc]'),function(b){b.onclick=function(){CPT=b.dataset.cc;charger()}});
 var p=Z.closest('.adw-pan');if(p)p.scrollTop=0}
/* petit résumé pour le widget de l'Accueil */
function resume(){return api('/admin/conso?mois='+moisCourant()).then(function(j){if(!MOIS||MOIS===j.mois)D=j;return j})}
window.PCCONSO={charger:charger,resume:resume};
})();
