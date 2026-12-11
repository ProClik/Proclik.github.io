/* Espace ProClik : « Mes options », demandes de Cyril du 3/11 : un bouton en haut de l'Espace (chiffre discret = options branchées),
   qui ouvre toutes les options en galets (branchées en laiton, les autres avec un petit +), icônes qui flottent et font un geste toutes les 4-5 s.
   Chaque galet ouvre sa propre fiche, et rien d'autre. Une ligne « Mes options » dans les Réglages ouvre le même panneau.
   L'artisan voit d'un coup d'œil les options de son abonnement (les options du site vitrine + réseaux sociaux, décision de Cyril du 3/11 :
   Cliky, Réservation, SMS, Assistant du site, Avis Google, Réseaux sociaux, Votre image),
   si chacune est incluse, ce qu'elle fait pour lui, et ce qui se passe sans elle. Aucun prix affiché.
   L'état vient de window.PCOPT (options.js, même détection que les bandeaux d'option) : incluse / non incluse /
   à confirmer quand le service ne l'a pas dit. Pour ajouter une option, « Demander à Cyril » ouvre le message tout prêt. */
(function(){
'use strict';
var d=document,X=window.PCX,O=window.PCOPT;if(!X||!O)return;
var $=function(s,r){return (r||d).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};

var TXT={
 cliky:{court:'Le pré-devis se prépare tout seul',
  avec:['Dès qu\'une demande arrive, Cliky prépare le pré-devis avec vos prix et le plan du client.','Il prépare la demande de prix pour votre fournisseur, avec les dimensions.','Le soir, un récap de 20 secondes à cocher : les heures et l\'avancement vont dans le coût du chantier (à activer ou non).','Le devis, la facture d\'acompte et la facture finale se créent tout seuls après votre validation.','Sur vos chantiers, il range et décrit les photos.'],
  sans:'Vos demandes arrivent quand même, avec les réponses du client, ses photos et son plan. Le chiffrage, les devis et les factures, vous les faites vous-même dans l\'Espace.'},
 reservation:{court:'Vos clients prennent rendez-vous en ligne',
  avec:['Vos clients choisissent un créneau libre dans votre agenda.','Un acompte peut être demandé à la réservation.','Le rendez-vous arrive directement dans votre Planning.'],
  sans:'Vos clients vous appellent ou remplissent la demande de devis, et vous fixez le rendez-vous vous-même.'},
 sms:{court:'Alertes et messages par SMS',
  avec:['Un SMS à chaque nouvelle demande, avec le lien vers votre Espace.','Le point sur le chantier peut partir chez le client par SMS, si vous le décidez.'],
  sans:'Vos alertes arrivent dans l\'appli et par e-mail. Rien n\'est perdu.'},
 avis:{court:'La demande d\'avis Google part toute seule',
  avec:['Quand la facture finale est envoyée, la demande d\'avis Google part au client au bon moment (le lendemain, par défaut).','Vous choisissez chantier par chantier si elle part ou non.'],
  sans:'Vous demandez l\'avis à votre client vous-même, si vous le souhaitez.'},
 assistant:{court:'Répond aux visiteurs de votre site, jour et nuit',
  avec:['Il répond aux questions des visiteurs de votre site, même le soir et le week-end.','Il les guide vers une demande de devis.','Avec Cliky, la conversation devient une demande chiffrée.'],
  sans:'Votre site garde sa bulle d\'aide guidée, qui oriente déjà les visiteurs vers la demande.'},
 image:{court:'Votre logo et vos couleurs',
  avec:['Votre logo et vos couleurs, créés avec vous.','Un site, des cartes et des documents qui vous ressemblent.'],
  sans:'Votre site et vos documents gardent une présentation sobre, avec le nom de votre entreprise.'},
 lien:{court:'Les chantiers de vos négoces arrivent ici',
  avec:['Le négoce qui vous confie des poses vous les envoie directement dans votre Espace : client, adresse, plan, cotes et date.','Elles arrivent dans un bouton à part, au nom du négoce. Ses clients ne se mélangent jamais aux vôtres, mais ses poses apparaissent dans votre planning, dans une autre couleur.','Vous acceptez la date, ou vous en proposez une autre, en un toucher.','Vous choisissez chantier par chantier ce que vous lui partagez : cotes, photos, réserves, PV signé. Vos propres clients restent chez vous.','Vos papiers (URSSAF, décennale, Kbis) sont mis à jour une seule fois : le négoce les voit à jour tout seul.'],
  sans:'Les poses du négoce arrivent par téléphone, SMS ou papier, comme aujourd\'hui.'},
 equipe:{court:'Toute votre équipe dans le même Espace',
  avec:['Le planning de l\'équipe : qui est sur quel chantier, chaque jour, et s\'il manque du monde.','Chacun voit sa semaine sur son téléphone, avec son propre accès (chef, bureau, terrain).','Vous envoyez le planning en un geste, chacun le reçoit.'],
  sans:'Votre Espace reste à votre nom seul : le planning montre vos chantiers et vos rendez-vous.'},
 conversation:{court:'Une conversation par chantier avec les entreprises',
  avec:['Dans chaque chantier, une conversation que vous et toutes les entreprises invitées lisez au même endroit.','Vous voyez qui a lu chaque message.','Ce qui est décidé s\'épingle en haut : personne ne peut dire « on ne savait pas ».','Les entreprises la reçoivent par un lien SMS, sans appli. Elles ne voient jamais vos prix.','Déjà dans le forfait TEAM et ARCHI. En option pour PRO.'],
  sans:'Les entreprises de vos chantiers restent visibles avec leurs jours, et vous les prévenez par SMS ou par téléphone, comme aujourd\'hui.'},
 reseaux:{court:'Vos réseaux sociaux gérés pour vous',
  avec:['ProClik s\'occupe de vos réseaux sociaux à votre place.','Vos plus beaux chantiers mis en avant, avec votre accord.'],
  sans:'Vous gérez vos réseaux sociaux vous-même, si vous en avez.'}
};
var ORDRE=['equipe','conversation','lien','cliky','reservation','sms','assistant','avis','reseaux','image'];
/* Options pas encore dans options.js : nom et icône ici (même style de trait) */
var I=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var EN_PLUS={
 lien:{n:'Lien négoce',i:I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')},
 assistant:{n:'Assistant du site',i:I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01"/>')},
 image:{n:'Votre image',i:I('<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.5" cy="8.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="16" cy="13" r="1.3" fill="currentColor" stroke="none"/><path d="M12 20.5c-1.5 0-2-1.2-1.3-2.3.8-1.2 0-2.7-1.6-2.7H7.5"/>')},
 reseaux:{n:'Réseaux sociaux',i:I('<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>')}
};
function info(k){return O.liste[k]||EN_PLUS[k]}

function etat(k){return O.actif(k)}
function liste(){return ORDRE.filter(function(k){return info(k)&&TXT[k]})}
function nbOn(){return liste().filter(function(k){return etat(k)===true}).length}
/* geste propre à chaque option, rejoué toutes les 4 à 5 s (comme les icônes du site vitrine) */
/* 1/12 : couleur et petite phrase de chaque option dans le panneau */
var COL={equipe:'nui',conversation:'ciel',lien:'ter',cliky:'lai',reservation:'ciel',sms:'sau',assistant:'nui',avis:'lai',reseaux:'ter',image:'sau'};
/* nouveau style : ordre de la carte « Pour vous », noms courts dans la grille, phrase qui dit le bénéfice */
var PRIO=['cliky','reservation','avis','sms','assistant','reseaux','image','lien','conversation','equipe'];
var NOMC={conversation:'Conversation',assistant:'Assistant'};
var BEN={cliky:'Vos pré-devis se font pendant que vous êtes sur le chantier'};
var COURT={equipe:"Toute l'équipe au même endroit",conversation:'Parlez avec les entreprises',cliky:'Le pré-devis se fait tout seul',reservation:'Vos clients réservent en ligne',sms:'Vos alertes par SMS',assistant:'Répond jour et nuit',avis:'Avis Google demandés pour vous',reseaux:'Gérés pour vous',image:'Votre logo, vos couleurs',lien:'Les chantiers de vos négoces arrivent ici'};
var GESTE={conversation:'mo-parle',lien:'mo-coche',cliky:'mo-salut',reservation:'mo-coche',sms:'mo-parle',assistant:'mo-parle',avis:'mo-monte',reseaux:'mo-salut',image:'mo-tourne'};
var IC_OPT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>';

/* ---------- le bouton « Options » en haut de l'Espace, avec le nombre d'options branchées (sans couleur d'alerte) ---------- */
var bt=d.createElement('button');bt.type='button';bt.className='icon-b mo-bt';bt.id='mo-bt';
function vuLien(){try{return !!localStorage.getItem('pc-mo-lien-vu')}catch(e){return true}}
function majBt(){var n=nbOn();bt.innerHTML=IC_OPT+(n?'<span class="mo-n">'+n+'</span>':'')+(vuLien()?'':'<i class="mo-nv" aria-hidden="true"></i>');
 bt.setAttribute('aria-label','Mes options'+(n?' : '+n+' branchée'+(n>1?'s':''):''));bt.title='Mes options'}
var th=$('#theme');if(th)th.parentNode.insertBefore(bt,th);else{var hr=$('.head-r');if(hr)hr.appendChild(bt)}
majBt();bt.addEventListener('click',function(){ouvrir()});

/* ---------- le panneau : toutes les options en galets, branchées en avant, les autres avec un petit + ---------- */
var pan=null,tic=0;
function ouvrir(){
 if(pan){fermer();return}
 var L=liste().slice().sort(function(a,b){return (etat(b)===true)-(etat(a)===true)});
 pan=d.createElement('div');pan.className='mo-pan'+(d.documentElement.classList.contains('ns')?' mq-1p':'');pan.setAttribute('role','dialog');pan.setAttribute('aria-label','Mes options');
 /* 1/12 (Cyril : « le menu option est très triste », il choisit la B « sur une page ») : une vitrine pour la nouveauté,
    puis les options branchées en tuiles de couleur (3 par ligne), puis celles à découvrir */
 var on=L.filter(function(k){return etat(k)===true}),off=L.filter(function(k){return etat(k)!==true}),k0=off.indexOf('lien')>=0?'lien':off[0],reste=off.filter(function(k){return k!==k0});
 /* 11/12 Cyril (« et si on enlève le bloc où il y a Lien négoce » … « oui ça me va ») : nouveau style = plus de grand bloc en haut,
    Lien négoce devient une ligne comme les autres (en tête de « À découvrir », ou dans « Branchées » quand il est pris) ; plus de « + » */
 var NS=d.documentElement.classList.contains('ns');
 /* 11/12 22h13 Cyril valide « tout sur une page » (« c'est bon pour l'instant ») : en haut une carte « Pour vous » = la 1re option non prise
    d'une liste de priorité (plus tard : d'après l'usage réel) ; puis Branchées et À découvrir en icônes, 4 par rangée, noms courts ; plus de pages */
 if(NS){var pr=PRIO.filter(function(k){return off.indexOf(k)>=0})[0]||off[0];k0=pr||null;reste=off.filter(function(k){return k!==k0})}
 function tu(k,j,o2){var o=info(k),nm=NS&&NOMC[k]?NOMC[k]:o.n;return '<button type="button" class="mo-g mq-t t-'+(COL[k]||'nui')+(o2?' off':' on')+'" data-mo="'+k+'" style="--j:'+j+'"><span class="mq-i"><span class="mo-ic" data-g="'+(GESTE[k]||'mo-salut')+'">'+o.i+'</span></span>'+(o2&&!NS?'<i class="mq-p" aria-hidden="true">+</i>':'')+'<b>'+esc(nm)+'</b><small>'+esc(COURT[k]||(TXT[k]&&TXT[k].court)||'')+'</small></button>'}
 pan.innerHTML='<div class="mo-voile" data-mofer></div><div class="mo-boite mq-B"><div class="mq-tt"><div><b>Mes options</b><small>Ce que votre Espace fait pour vous</small></div>'+(NS?'':'<span class="mq-cpt"><i>'+on.length+'</i> branchée'+(on.length>1?'s':'')+'</span>')+'</div>'+
  (k0?'<button type="button" class="mq-hero t-'+(COL[k0]||'nui')+'" data-mo="'+k0+'"><span class="mq-hb">'+(NS?'Pour vous':k0==='lien'?'Nouveau · bientôt':'À découvrir')+'</span><span class="mq-hi">'+info(k0).i+'</span><b>'+esc(info(k0).n)+'</b><small>'+esc(NS&&BEN[k0]?BEN[k0]:COURT[k0]||'')+'</small><span class="mq-hgo">Découvrir ›</span></button>':'')+
  (on.length?(NS?'':'<div class="mq-sec">Branchées sur votre Espace</div>')+'<div class="mq-tuiles">'+(NS?'<div class="mq-ch"><b>Branchées</b><span>'+on.length+'</span></div>':'')+on.map(function(k,j){return tu(k,j)}).join('')+'</div>':'')+
  (reste.length?(NS?'':'<div class="mq-sec">À découvrir</div>')+'<div class="mq-tuiles">'+(NS?'<div class="mq-ch"><b>À découvrir</b><span>'+reste.length+'</span></div>':'')+reste.map(function(k,j){return tu(k,j+on.length,1)}).join('')+'</div>':'')+
  '</div>';
 d.body.appendChild(pan);bt.setAttribute('aria-pressed','true');try{localStorage.setItem('pc-mo-lien-vu','1')}catch(e){}majBt();
 void pan.offsetWidth;requestAnimationFrame(function(){pan.classList.add('on')});
 /* toutes les 4,5 s, une icône à la fois fait son petit geste */
 var n=0;tic=setInterval(function(){if(!pan)return;var I=pan.querySelectorAll('.mo-ic');if(!I.length)return;var x=I[n++%I.length];
  x.classList.remove('joue');void x.offsetWidth;x.classList.add('joue')},4500);
 setTimeout(function(){if(pan){var x=pan.querySelector('.mo-ic');if(x)x.classList.add('joue')}},700);
}
function fermer(){clearInterval(tic);if(!pan)return;var p=pan;pan=null;bt.setAttribute('aria-pressed','false');p.classList.remove('on');setTimeout(function(){p.remove()},220);/* 29/11 : ouvert depuis Réglages → on y revient */if(p._par&&X.xrouvre&&!fermer.sansRetour)X.xrouvre(p._par)}
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&pan)fermer()});
window.PCMesOptions={ouvrir:ouvrir,fermer:fermer,
 /* 11/12 (fil Tout l'Espace) : le même compte que la fenêtre, pour la carte Mes options de Tout l'Espace (lien négoce compris) */
 compte:function(){var L=liste();return {on:L.filter(function(k){return etat(k)===true}),off:L.filter(function(k){return etat(k)!==true})}}};

/* ---------- dans les Réglages : une ligne qui ouvre le même panneau ---------- */
var menu=$('#menu');
function poser(){
 var tt=$('#x-t');if(!tt||!(tt.textContent==='Votre espace'||(tt.dataset.f2t==='Votre espace'&&tt.textContent===tt.dataset.f2n))||$('#mo-opt'))return;
 var c=$('#x-in .card.menu');if(!c)return;var n=nbOn();
 var b=d.createElement('button');b.type='button';b.id='mo-opt';
 b.innerHTML='<span class="av mo-i">'+IC_OPT+'</span><span class="tx"><b>Mes options</b><small>'+(n?n+' branchée'+(n>1?'s':'')+' · voir toutes les options':'Voir toutes les options')+'</small></span><span class="go">›</span>';
 b.addEventListener('click',function(){var par=X.xparent&&X.xparent(1);if(par&&X.xgarde)X.xgarde(par[par.length-1]);X.xclose();ouvrir();if(pan&&par)pan._par=par});
 c.insertBefore(b,c.firstChild);
}
if(menu)menu.addEventListener('click',function(){setTimeout(poser,0)});
window.PCMesOptions.poser=poser;

/* ---------- la fiche d'une option : elle seule, avec son explication ---------- */
function detail(k){var o=info(k),t=TXT[k];if(!o||!t)return;var e=etat(k),on=e===true;var par=pan&&pan._par;fermer.sansRetour=1;fermer();fermer.sansRetour=0;
 function retPan(){ouvrir();if(pan&&par)pan._par=par}
 var NG=k==='lien'&&window.PCNEG&&PCNEG.reel();if(NG)on=true;var titre=k==='lien'?(NG?'Relier votre Espace à vos négoces':'Bientôt : relier votre Espace à vos négoces'):k==='conversation'?(on?'La conversation de chantier est branchée sur votre Espace':'En option pour PRO, déjà dans TEAM et ARCHI'):on?o.n+' est branché sur votre Espace':o.n+' n\'est pas encore dans votre abonnement';
 var h='<div class="card mo-tete'+(on?' on':'')+'"><span class="mo-gal">'+o.i+'</span><div><b>'+esc(titre)+'</b><small>'+esc(t.court)+'</small></div></div>'+
  '<div class="xsec"><h3>'+(on?'Ce qu\'elle fait pour vous':'Avec '+esc(o.n))+'</h3><div class="card"><ul class="mo-ul">'+t.avec.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div></div>'+
  (on&&k==='cliky'&&window.PCJR?PCJR.reglagesHTML():'')+(NG?PCNEG.blocOption():'')+
  (on?'':'<div class="xsec"><h3>Sans cette option</h3><div class="card"><p class="mo-p">'+esc(t.sans)+'</p></div></div>'+
   (k==='lien'&&!NG?'<p class="mo-p mo-cy"><a class="btn" style="display:inline-flex;align-items:center;justify-content:center;min-height:44px;height:auto;padding-top:0;padding-bottom:0;text-decoration:none" href="/demo-vx-9m2t/espace.html?r=relie" target="_blank" rel="noopener">Voir comment ça marche ›</a></p><p class="mo-p mo-cy">Exemple avec un négoce fictif. <b>Ça vous intéresse ? Dites-le à Cyril.</b></p>':'<p class="mo-p mo-cy"><b>Pour l\'ajouter, dites-le simplement à Cyril.</b> Il s\'occupe de tout.</p>'));
 X.xopen(o.n,on?'Option branchée':'Option à découvrir',h,
  '<button class="btn" id="mo-ret">‹ Mes options</button>'+(on?'':'<button class="btn go" id="mo-dem">Demander à Cyril</button>'),function(){
   $('#mo-ret').addEventListener('click',function(){X.xclose();retPan()});if(X.xsur)X.xsur(retPan);if(NG)PCNEG.lierOption();
   var b=$('#mo-dem');if(b)b.addEventListener('click',function(){
    var msg='Bonjour Cyril, je voudrais en savoir plus sur l\'option « '+o.n+' » pour mon Espace.';
    if(window.PCREG&&window.PCREG.ecrire)window.PCREG.ecrire(msg);else X.toast&&X.toast('Écrivez à Cyril','Menu ☰, « Écrire à Cyril ».')});
  })}
d.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-mo],[data-mofer]');if(!t)return;
 if(t.hasAttribute('data-mofer'))fermer();else detail(t.getAttribute('data-mo'))});
/* les options arrivent avec la connexion : on remet le chiffre à jour */
addEventListener('storage',majBt);setTimeout(majBt,1500);setTimeout(majBt,5000);

var st=d.createElement('style');
st.textContent=
 /* bouton du haut : chiffre discret, gris, pour ne pas le confondre avec les choses à faire */
 'html body .head .mo-bt{position:relative;display:grid;place-items:center;color:var(--accx,#A8823F)}html body .head .mo-bt svg{width:20px;height:20px}'+
 '.mo-bt .mo-nv{position:absolute;left:-2px;top:-2px;width:9px;height:9px;border-radius:50%;background:var(--n1-nuit,#262628);box-shadow:0 0 0 2px var(--bg)}'+
 '.mo-bt .mo-n{position:absolute;right:-3px;top:-3px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;display:grid;place-items:center;font-size:11px;font-weight:800;line-height:1;color:var(--muted);background:var(--bg);box-shadow:var(--up-s,0 1px 3px rgba(0,0,0,.18));font-variant-numeric:tabular-nums}'+
 /* panneau */
 '.mo-pan{position:fixed;inset:0;z-index:60;pointer-events:none}.mo-pan.on{pointer-events:auto}'+
 '.mo-voile{position:absolute;inset:0;background:rgba(20,24,36,.28);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;transition:opacity .22s}.mo-pan.on .mo-voile{opacity:1}'+
 '.mo-boite{position:absolute;left:50%;top:calc(76px + env(safe-area-inset-top,0px));width:min(560px,calc(100% - 24px));max-height:calc(100% - 110px - env(safe-area-inset-top,0px));overflow:auto;padding:18px 16px 20px;border-radius:28px;background:var(--bg);box-shadow:-6px -6px 14px var(--hi,rgba(255,255,255,.6)),10px 12px 28px rgba(0,0,0,.22);transform:translate(-50%,-10px) scale(.97);opacity:0;transition:transform .26s cubic-bezier(.2,.8,.3,1),opacity .2s}'+
 '.mo-pan.on .mo-boite{transform:translate(-50%,0);opacity:1}'+
 '.mo-tt{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin:0 4px 14px}.mo-tt b{font-size:18px}.mo-tt span{font-size:13px;color:var(--muted);font-weight:600}'+
 '.mo-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 8px}@media (min-width:520px){.mo-grille{grid-template-columns:repeat(4,1fr)}}'+
 'html body .mo-pan .mo-g{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:6px;width:100%;min-width:0;height:auto!important;padding:4px 2px!important;background:none!important;box-shadow:none!important;border:0;border-radius:0!important;color:var(--fg);font:inherit;cursor:pointer;text-align:center;opacity:0;transform:translateY(8px);transition:opacity .3s,transform .35s cubic-bezier(.2,.8,.3,1)}'+
 '.mo-pan.on .mo-g{opacity:1;transform:none}'+
 '.mo-g b{display:block;font-size:13.5px;line-height:1.2}.mo-g small{display:block}.mo-g small{font-size:11.5px;color:var(--muted);font-weight:600}.mo-g.on small{color:var(--accx,#A8823F)}'+
 '.mo-r{flex:none;position:relative;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;background:var(--bg);box-shadow:var(--up,-5px -5px 12px rgba(255,255,255,.7),6px 6px 14px rgba(0,0,0,.14));color:var(--muted);animation:mo-flotte 4s ease-in-out infinite;animation-delay:calc(var(--j)*-.6s)}'+
 '.mo-g:active .mo-r{box-shadow:var(--in)}'+
 /* branchée : laiton bien visible */
 '.mo-g.on .mo-r{color:var(--accx,#A8823F);background:color-mix(in srgb,var(--accx,#A8823F) 14%,var(--bg));box-shadow:var(--up),0 0 0 2px color-mix(in srgb,var(--accx,#A8823F) 55%,transparent)}'+
 '.mo-ic{display:grid;place-items:center}.mo-ic svg{width:28px;height:28px;transform-origin:50% 60%}'+
 '.mo-plus{position:absolute;right:-2px;top:-2px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:16px;font-weight:700;line-height:1;color:var(--muted);background:var(--bg);box-shadow:var(--up-s,0 1px 3px rgba(0,0,0,.18))}'+
 '@keyframes mo-flotte{0%,100%{translate:0 0}50%{translate:0 -3px}}'+
 '.mo-ic.joue[data-g=mo-salut] svg{animation:mo-salut 1.3s ease}.mo-ic.joue[data-g=mo-coche] svg{animation:mo-coche 1.1s ease}.mo-ic.joue[data-g=mo-parle] svg{animation:mo-parle 1.2s ease}.mo-ic.joue[data-g=mo-tourne] svg{animation:mo-tourne 1.3s ease}.mo-ic.joue[data-g=mo-monte] svg{animation:mo-monte 1.1s ease}'+
 '@keyframes mo-salut{0%,100%{transform:none}20%{transform:rotate(-14deg) translateY(-2px)}45%{transform:rotate(12deg) translateY(-2px)}70%{transform:rotate(-6deg)}}'+
 '@keyframes mo-coche{0%,100%{transform:none}30%{transform:translateY(-4px) scale(1.15)}60%{transform:scale(1.05)}}'+
 '@keyframes mo-parle{0%,100%{transform:none}20%{transform:scale(1.15) rotate(-6deg)}40%{transform:scale(1.05) rotate(5deg)}60%{transform:scale(1.12) rotate(-3deg)}}'+
 '@keyframes mo-tourne{0%{transform:none}60%{transform:rotate(200deg) scale(1.1)}100%{transform:rotate(360deg)}}'+
 '@keyframes mo-monte{0%,100%{transform:none}35%{transform:translateY(-5px) scale(1.2)}}'+
 '@media (prefers-reduced-motion:reduce){.mo-r{animation:none}.mo-ic.joue svg{animation:none!important}}'+
 /* ligne des Réglages + fiche */
 '#mo-opt .mo-i{color:var(--accx,#A8823F)}#mo-opt .mo-i svg{width:20px;height:20px}'+
 '.mo-tete{display:flex;align-items:center;gap:14px}.mo-tete b{display:block;font-size:16px;line-height:1.3}.mo-tete small{display:block;color:var(--muted);font-size:13px;margin-top:3px}'+
 '.mo-gal{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;color:var(--muted);box-shadow:var(--in)}'+
 '.mo-tete.on .mo-gal{color:var(--accx,#A8823F);border:1px solid color-mix(in srgb,var(--accx,#A8823F) 45%,transparent)}.mo-gal svg{width:26px;height:26px}'+
 '.mo-ul{margin:0;padding:0 0 0 20px;display:flex;flex-direction:column;gap:8px;line-height:1.4}.mo-p{margin:0;line-height:1.45}.mo-cy{margin:4px 4px 0;color:var(--muted)}';
st.textContent+='.mo-boite{--t-lai:#9A7432;--t-lai-b:rgba(176,138,62,.15);--t-nui:#262628;--t-nui-b:rgba(38,38,40,.08);--t-sau:#4F7560;--t-sau-b:rgba(95,140,112,.15);--t-ter:#A5573B;--t-ter-b:rgba(181,101,74,.13);--t-ciel:#3C6C9E;--t-ciel-b:rgba(74,125,181,.13)}:root[data-theme="dark"] .mo-boite{--t-lai:#E2C182;--t-lai-b:rgba(226,193,130,.14);--t-nui:#C9D3F0;--t-nui-b:rgba(201,211,240,.1);--t-sau:#A9D2B8;--t-sau-b:rgba(169,210,184,.12);--t-ter:#F0B49C;--t-ter-b:rgba(240,180,156,.12);--t-ciel:#A8C8EC;--t-ciel-b:rgba(168,200,236,.12)}.t-lai{--c:var(--t-lai);--cb:var(--t-lai-b)}.t-nui{--c:var(--t-nui);--cb:var(--t-nui-b)}.t-sau{--c:var(--t-sau);--cb:var(--t-sau-b)}.t-ter{--c:var(--t-ter);--cb:var(--t-ter-b)}.t-ciel{--c:var(--t-ciel);--cb:var(--t-ciel-b)}.mo-boite[class*=mq-]{padding:18px 14px 18px!important;max-height:calc(100% - 96px)!important;top:calc(64px + env(safe-area-inset-top,0px))!important}.mq-tt{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin:0 4px 14px}.mq-tt b{display:block;font-size:22px;font-weight:800;letter-spacing:-.01em}.mq-tt small{display:block;font-size:13px;color:var(--muted);font-weight:600;margin-top:2px}.mq-cpt{flex:none;font-size:12px;font-weight:700;color:var(--muted);padding:6px 10px;border-radius:999px;background:var(--card,rgba(127,127,127,.08))}.mq-cpt i{font-style:normal;color:var(--fg)}.mq-sec{font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:14px 6px 8px}.mq-i{display:grid;place-items:center;color:var(--c)}.mq-i svg{width:24px;height:24px;stroke-width:2.1}button.mq-c,button.mq-t,button.mq-g,button.mq-hero{font:inherit;color:var(--fg);border:0;cursor:pointer;text-align:left;-webkit-tap-highlight-color:transparent}.mq-hero{position:relative;display:block;width:100%;padding:18px 18px 16px;border-radius:22px;background:linear-gradient(135deg,var(--cb),transparent 70%),var(--card,#fff);box-shadow:0 8px 24px -14px rgba(0,0,0,.3);overflow:hidden}.mq-hero .mq-hi{position:absolute;right:-10px;top:-6px;color:var(--c);opacity:.16}.mq-hero .mq-hi svg{width:120px;height:120px;stroke-width:1.4}.mq-hb{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--c)}.mq-hero b{display:block;font-size:21px;margin-top:6px}.mq-hero small{display:block;font-size:14px;line-height:1.35;color:var(--muted);font-weight:600;margin-top:4px;max-width:80%}.mq-hgo{display:inline-block;margin-top:12px;padding:9px 16px;border-radius:999px;background:var(--n1-nuit,#262628);color:#F2EEE4;font-size:14px;font-weight:800}:root[data-theme="dark"] .mq-hgo{background:#F2EEE4;color:#262628}.mq-tuiles{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mq-t{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:12px;border-radius:18px;background:var(--card,#fff);box-shadow:0 1px 2px rgba(0,0,0,.05),0 6px 16px -10px rgba(0,0,0,.18);min-height:104px}.mq-t .mq-i{width:36px;height:36px;border-radius:12px;background:var(--cb);margin-bottom:4px}.mq-t .mq-i svg{width:20px;height:20px}.mq-t b{font-size:14px;line-height:1.2}.mq-t small{font-size:11.5px;line-height:1.3;color:var(--muted);font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.mq-c,.mq-t,.mq-hero,.mq-g{box-sizing:border-box;max-width:100%}.mq-list,.mq-tuiles{min-width:0}/* B2 : tient en une page (téléphone) */.mq-B .mq-tt{margin-bottom:10px}.mq-B .mq-tt b{font-size:20px}.mq-B .mq-hero{padding:13px 14px 13px;border-radius:20px;display:grid;grid-template-columns:1fr auto;align-items:center;column-gap:10px}.mq-B .mq-hero .mq-hi svg{width:92px;height:92px}.mq-B .mq-hero b{font-size:17px;margin-top:2px}.mq-B .mq-hero small{font-size:12.5px;max-width:none;margin-top:2px}.mq-B .mq-hgo{grid-column:2;grid-row:1/span 3;margin:0;padding:8px 13px;font-size:13px;position:relative}.mq-B .mq-hb,.mq-B .mq-hero b,.mq-B .mq-hero small{grid-column:1}.mq-B .mq-sec{margin:12px 4px 7px}.mq-B .mq-tuiles{grid-template-columns:repeat(3,1fr);gap:7px}.mq-B .mq-t{min-height:0;padding:10px 9px 10px;border-radius:16px;gap:2px}.mq-B .mq-t .mq-i{width:32px;height:32px;border-radius:11px;margin-bottom:3px}.mq-B .mq-t .mq-i svg{width:18px;height:18px}.mq-B .mq-t b{font-size:12.5px}.mq-B .mq-t small{font-size:10.5px;line-height:1.25}.mq-B .mq-hero .mq-hi{right:auto;left:52%;top:50%;transform:translateY(-50%);opacity:.12}.mq-B .mq-t small{-webkit-line-clamp:2}.mq-t{position:relative}.mq-t.off{outline:1.5px dashed color-mix(in srgb,var(--c) 45%,transparent);outline-offset:-1.5px;box-shadow:none;background:transparent}.mq-p{position:absolute;right:8px;top:8px;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:800;line-height:1;color:var(--c);background:var(--cb)}.mq-B .mo-ic svg{width:18px;height:18px}.mq-B .mq-hero .mq-hi svg{width:92px;height:92px}html body .mo-pan .mq-B .mo-g.mq-t{display:flex!important;flex-direction:column!important;align-items:flex-start!important;text-align:left;padding:10px 9px!important;border-radius:16px!important;background:var(--card,#fff)!important;box-shadow:0 1px 2px rgba(0,0,0,.05),0 6px 16px -10px rgba(0,0,0,.18)!important;gap:2px}html body .mo-pan .mq-B .mo-g.mq-t.off{background:transparent!important;box-shadow:none!important}.mq-B .mq-t b{font-size:12.5px;line-height:1.2}.mq-B .mq-t small{font-size:10.5px;color:var(--muted);font-weight:600}@media (min-width:520px){.mq-B .mq-tuiles{grid-template-columns:repeat(4,1fr)}}@media (max-height:740px){.mq-B .mq-t small,.mq-B .mq-tt small,.mq-B .mq-hero small{display:none!important}.mq-B .mq-sec{margin:9px 4px 6px}html body .mo-pan .mq-B .mo-g.mq-t{padding:8px 8px!important}.mq-B .mq-hero{padding:11px 13px}.mq-B .mq-tt{margin-bottom:8px}}';
d.head.appendChild(st);
})();
