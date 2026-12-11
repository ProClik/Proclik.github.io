/* Lien négoce ↔ poseur, pour de vrai (Cyril 24/11 « C'est parti pour la négoce » ; décisions du 15/11, démo ERAL).
   Deux Espaces ProClik se relient par un code : le NÉGOCE (option « Réseau négoce », c'est lui qui paie) et ses POSEURS (gratuit).
   - Poseur : un bouton à part AU NOM DU NÉGOCE (ses clients ne se mélangent jamais aux vôtres) : À répondre, Calées, Faites.
     Accepter / Proposer une autre date / Refuser ; « Pose faite » avec photos et réserves ; « Envoyer ma facture de pose ».
     Une pose acceptée arrive dans SON planning (« Pose · nom du négoce · client »).
   - Négoce : « Mes poseurs » : relier un poseur (code de 8 caractères), envoyer une pose, voir les réponses, marquer payé.
   Service : proclik-cliky, calcul/negoce.js. Rien en démo : le bouton n'apparaît que dans un Espace connecté. */
(function(){
'use strict';
var d=document,X=window.PCX;if(!X)return;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lsg(k,v){try{var x=JSON.parse(localStorage.getItem(k)||'null');return x==null?v:x}catch(e){return v}}
function lss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var SERVICE=String(window.PC_SERVICE||'').replace(/\/+$/,'');
function jeton(){return lsg('pc-vrai-jeton',null)}
function apercu(){try{return sessionStorage.getItem('pc-apercu')==='1'}catch(e){return false}}
function reel(){return !!(SERVICE&&jeton()&&!lsg('pc-membre',null)&&!apercu())}
function api(chemin,corps){return fetch(SERVICE+chemin,{method:corps?'POST':'GET',headers:corps?{'Content-Type':'application/json',Authorization:'Bearer '+jeton()}:{Authorization:'Bearer '+jeton()},body:corps?JSON.stringify(corps):undefined,cache:'no-store'})
 .then(function(r){return r.json().catch(function(){return {ok:false}})})}
function toast(a,b){X.toast&&X.toast(a,b||'')}
var I=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var IC={lien:I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
 maison:I('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),tel:I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
 map:I('<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'),photo:I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
 plus:I('<path d="M12 5v14M5 12h14"/>'),check:I('<path d="m5 12 5 5 9-10"/>')};
var JC=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'];
function jour(iso){if(!iso)return 'date à caler';var t=new Date(iso+'T12:00:00');return JC[t.getDay()]+' '+t.getDate()+'/'+(t.getMonth()+1)}
function hh(h){return h?h.replace(':',' h ').replace(' h 00',' h'):''}
function eur(n){return (Math.round(n*100)/100).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
var ST={proposee:['À répondre','wa'],autre:['Autre date proposée','wa'],acceptee:['Calée','ok'],refusee:['Refusée','no'],faite:['Faite','ok'],annulee:['Annulée','no']};

var D={negoce:false,poseurs:[],negoces:[],poses:[]},charge=false;
function charger(){if(!reel())return Promise.resolve(D);
 return api('/espace/negoce').then(function(x){if(x&&x.ok){D=x;charge=true;entree();planning();accueil()}return D},function(){return D})}
function actifsN(){return D.negoces.filter(function(n){return n.etat==='actif'})}
function aVoir(role,avec){return D.poses.filter(function(p){return p.role===role&&p.nouveau&&(!avec||p.avec===avec)}).length}

/* ---------- l'entrée du menu (comme Plans, Cadences…) : au nom du négoce pour un poseur, « Mes poseurs » pour un négoce ---------- */
function entree(){var nav=$('nav.nav');if(!nav)return;var b=$('#nb-negoce'),N=actifsN(),voir=D.negoce||N.length;
 if(!voir){if(b)b.hidden=true;return}
 var nom=D.negoce?'Mes poseurs':(N.length===1?N[0].n:'Mes négoces'),n=aVoir(D.negoce?'neg':'pos')+(D.negoce&&N.length?aVoir('pos'):0);
 if(!b){b=d.createElement('button');b.type='button';b.id='nb-negoce';b.setAttribute('data-pbx','');b.addEventListener('click',function(){ouvrir()});nav.appendChild(b)}
 b.hidden=false;b.innerHTML='<span class="ico" aria-hidden="true">'+(D.negoce?IC.lien:IC.maison)+'</span>'+esc(nom)+'<span class="badge"'+(n?'':' hidden')+'>'+n+'</span>';
 if(window.PCBarre&&PCBarre.applique)PCBarre.applique()}
/* une ligne à l'Accueil quand une pose attend une réponse (Cyril 15/11 : « Valcroix · 1 pose à accepter ») */
function accueilL(){var L=[];actifsN().forEach(function(n){var k=D.poses.filter(function(p){return p.role==='pos'&&p.avec===n.id&&p.st==='proposee'}).length;if(k)L.push([n.id,n.n+' · '+k+' pose'+(k>1?'s':'')+' à accepter'])});
 if(D.negoce){var r=D.poses.filter(function(p){return p.role==='neg'&&p.nouveau}).length;if(r)L.push(['',r+' réponse'+(r>1?'s':'')+' de vos poseurs'])}return L}
function accueilHTML(){if(!reel())return '';return accueilL().map(function(l){return '<button type="button" class="f2doc ng-al" data-nga="'+esc(l[0])+'"><span class="rond">'+(l[0]?IC.maison:IC.lien)+'</span><span class="x"><b>'+esc(l[1])+'</b><span>Touchez pour voir et répondre</span></span><span class="ng-go">›</span></button>'}).join('')}
function accueil(){var A=window.PCACC;if(A&&A.apres)try{A.apres()}catch(e){}}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-nga]');if(b)ouvrir(b.dataset.nga||null)});
/* ---------- les poses dans le planning de chacun (une pose calée = un créneau) ---------- */
function planning(){var E=lsg('pc-ev1',[]);if(!Array.isArray(E))return;var avant=JSON.stringify(E),gardees={};
 D.poses.forEach(function(p){var cale=(p.st==='acceptee'||p.st==='faite')&&p.date;if(!cale)return;gardees[p.id]=1;
  var fin=p.h&&p.h<'12:00'?'12:00':'17:00',e={d:p.date,s:p.h||'08:00',e:p.h?fin:'17:00',k:'plan',t:'Pose · '+p.avecN+' · '+(p.client&&p.client.n||''),w:(p.client&&p.client.adr)||'',x:{neg:p.id,negr:p.role}};
  var i=E.findIndex(function(x){return x&&x.x&&x.x.neg===p.id});if(i<0)E.push(e);else if(E[i].d!==e.d||E[i].s!==e.s||E[i].t!==e.t)E[i]=e});
 E=E.filter(function(x){return !(x&&x.x&&x.x.neg)||gardees[x.x.neg]});
 if(JSON.stringify(E)!==avant){lss('pc-ev1',E);if(window.EV&&Array.isArray(window.EV)){for(var j=EV.length-1;j>=0;j--)if(EV[j]&&EV[j].x&&EV[j].x.neg)EV.splice(j,1);E.forEach(function(x){if(x.x&&x.x.neg)EV.push(x)})}}}

/* ---------- l'écran principal ---------- */
var VUE='repondre';
function ouvrir(avec){if(!reel()){toast('Lien négoce','Il marche dans votre Espace connecté.');return}
 X.xopen(D.negoce?'Mes poseurs':(actifsN().length===1?actifsN()[0].n:'Mes négoces'),'Chargement…','<p class="hint">Un instant…</p>','',null);
 charger().then(function(){if(D.negoce&&!avec)ecranNegoce();else ecranPoseur(avec||(actifsN()[0]||{}).id)})}

function carte(p){var s=ST[p.st]||['',''],c=p.client||{};
 return '<button type="button" class="ng-p" data-ngp="'+esc(p.id)+'" data-av="'+esc(p.avec)+'">'+(p.nouveau?'<i class="ng-nv" aria-label="nouveau"></i>':'')+
  '<span class="ng-d"><b>'+esc(jour(p.st==='autre'&&p.prop?p.prop.date:p.date).split(' ')[1]||'—')+'</b><small>'+esc(jour(p.date).split(' ')[0]||'')+'</small></span>'+
  '<span class="tx"><b>'+esc(c.n)+'</b><small>'+esc(p.quoi)+(c.adr?' · '+esc(c.adr.split(',').pop().trim()):'')+'</small>'+
  '<span class="ng-st '+s[1]+'">'+esc(s[0])+(p.st==='autre'&&p.prop?' : '+esc(jour(p.prop.date)):'')+(p.role==='neg'?' · '+esc(p.avecN):'')+(p.facture?' · facture '+(p.facture.st==='payee'?'payée':'à payer'):'')+'</span></span><span class="ng-go">›</span></button>'}

function ecranPoseur(neg){var n=D.negoces.filter(function(x){return x.id===neg})[0];
 if(rfT()&&n)return ecranPoseur2(n);
 if(!n){X.xopen('Lien négoce',rfT()?'Aucun négoce relié pour l\'instant':'',(rfT()?'':'<p class="hint">Aucun négoce relié pour l\'instant.</p>')+blocLier(),'<button class="btn" data-xclose>Fermer</button>',lierLier);return}
 var L=D.poses.filter(function(p){return p.role==='pos'&&p.avec===neg}),G={repondre:L.filter(function(p){return p.st==='proposee'||p.st==='autre'}),calees:L.filter(function(p){return p.st==='acceptee'}),faites:L.filter(function(p){return p.st==='faite'||p.st==='refusee'})};
 if(!G[VUE].length&&VUE==='repondre'&&G.calees.length)VUE='calees';
 var T=[['repondre','À répondre'],['calees','Calées'],['faites','Faites']];
 var h='<p class="hint" style="margin:0 0 12px">Les poses que '+esc(n.n)+' vous confie. Ses clients restent à part : ils ne se mélangent pas aux vôtres.</p>'+
  '<div class="seg ng-seg" role="tablist">'+T.map(function(t){return '<button role="tab" data-ngv="'+t[0]+'" aria-selected="'+(VUE===t[0])+'">'+t[1]+(G[t[0]].length?' <i>'+G[t[0]].length+'</i>':'')+'</button>'}).join('')+'</div>'+
  '<div class="ng-l">'+(G[VUE].length?G[VUE].map(carte).join(''):'<p class="hint" style="text-align:center;margin:18px 0">'+(VUE==='repondre'?'Rien à répondre pour l\'instant.':VUE==='calees'?'Aucune pose calée.':'Pas encore de pose faite.')+'</p>')+'</div>'+
  (n.etat!=='actif'?'<p class="hint">Le lien avec ce négoce est coupé.</p>':'');
 X.xopen(n.n,'Poses confiées · relié depuis le '+jour(n.depuis),h,'<button class="btn" data-xclose>Fermer</button>',function(){
  $$('#x-in [data-ngv]').forEach(function(b){b.addEventListener('click',function(){VUE=b.dataset.ngv;ecranPoseur(neg)})});
  lierCartes(function(){ecranPoseur(neg)})})}

function ecranNegoce(){var P=D.poseurs,L=D.poses.filter(function(p){return p.role==='neg'&&p.st!=='annulee'});
 if(rfT())return ecranNegoce2(P,L);
 var G={rep:L.filter(function(p){return p.st==='proposee'||p.st==='autre'||p.st==='refusee'}),cal:L.filter(function(p){return p.st==='acceptee'}),fac:L.filter(function(p){return p.st==='faite'})};
 var h='<button type="button" class="btn go ng-big" id="ng-env"'+(P.some(function(x){return x.etat==='actif'})?'':' disabled')+'>'+IC.plus+'Envoyer une pose</button>'+
  sec('Réponses des poseurs',G.rep,'Aucune pose en attente de réponse.')+sec('Calées',G.cal,'Aucune pose calée.')+sec('Faites · factures de pose',G.fac,'Pas encore de pose faite.')+
  '<div class="xsec"><h3>Vos poseurs</h3><div class="card">'+(P.length?P.map(function(x){return '<div class="ng-r"><span class="ng-ic">'+IC.maison+'</span><span class="tx"><b>'+esc(x.n)+'</b><small>'+(x.etat!=='actif'?'Lien coupé':x.sans?'Accès Poseur (sans Espace) · depuis le '+esc(jour(x.depuis)):'Son Espace · relié depuis le '+esc(jour(x.depuis)))+'</small>'+(x.sans&&x.etat==='actif'?'<span class="ng-cdv" data-ngcd="'+esc(x.id)+'"></span>':'')+'</span>'+
  (x.etat==='actif'?(x.sans?'<button type="button" class="btn" data-ngren="'+esc(x.id)+'">Lien</button>':'')+'<button type="button" class="btn" data-ngcut="'+esc(x.id)+'"'+(x.sans?' data-sans="1"':'')+'>Couper</button>':'')+'</div>'}).join(''):'<p class="hint" style="margin:0">Aucun poseur relié pour l\'instant.</p>')+
  '<button type="button" class="btn" id="ng-code" style="width:100%;margin-top:10px">'+IC.lien+' Relier un poseur</button></div>'+
  '<p class="hint" style="margin:8px 2px 0">Gratuit pour le poseur. Avec son Espace ProClik, vos poses arrivent dans un bouton à votre nom ; sans Espace, il reçoit un accès Poseur par SMS. Dans les deux cas, il ne voit que les poses que vous lui envoyez.</p></div>'+
  (actifsN().length?'<button type="button" class="btn" id="ng-moi" style="width:100%;margin-top:12px">Les poses que mes négoces me confient</button>':'');
 X.xopen('Mes poseurs',P.length+' poseur'+(P.length>1?'s':'')+' relié'+(P.length>1?'s':''),h,'<button class="btn" data-xclose>Fermer</button>',function(){
  var e=$('#ng-env');if(e)e.addEventListener('click',function(){formulaire(null)});
  $('#ng-code').addEventListener('click',relier);
  $$('#x-in [data-ngren]').forEach(function(b){b.addEventListener('click',function(){var x=D.poseurs.filter(function(p){return p.id===b.dataset.ngren})[0];if(x)accesPoseur(x)})});
  /* code redemandé (sans l'option SMS) : à lui envoyer d'un toucher */
  if($('#x-in [data-ngcd]'))api('/espace/equipe-acces').then(function(r){(r.membres||[]).forEach(function(m){if(m.kind!=='pose'||!m.code)return;var el=$('#x-in [data-ngcd="'+m.eid+'"]');if(el)el.innerHTML='<b class="ng-cd">Code à lui envoyer : '+m.code.slice(0,3)+' '+m.code.slice(3)+'</b>'+(window.PCACCES&&PCACCES.boutonsEnvoi?PCACCES.boutonsEnvoi(m.tel,'','Votre code',m.code+' est votre code pour ouvrir vos poses. Ne le donnez à personne.'):'')})},function(){});
  var m=$('#ng-moi');if(m)m.addEventListener('click',function(){ecranPoseur(actifsN()[0].id)});
  $$('#x-in [data-ngcut]').forEach(function(b){var arm=0;b.addEventListener('click',function(){if(!arm){arm=1;b.textContent='Sûr ? Touchez encore';setTimeout(function(){arm=0;b.textContent='Couper'},3500);return}
   if(b.dataset.sans)api('/espace/equipe-acces',{op:'couper',kind:'pose',eid:b.dataset.ngcut}).then(function(){},function(){});
   api('/espace/negoce',{op:'couper',avec:b.dataset.ngcut}).then(function(){charger().then(ecranNegoce);toast('Lien coupé','Ce poseur ne reçoit plus vos poses.')})})});
  lierCartes(ecranNegoce)})}
function sec(t,L,vide){return '<div class="xsec"><h3>'+esc(t)+(L.length?' · '+L.length:'')+'</h3>'+(L.length?'<div class="ng-l">'+L.map(carte).join('')+'</div>':'<p class="hint" style="margin:0 2px">'+esc(vide)+'</p>')+'</div>'}
function lierCartes(retour){$$('#x-in [data-ngp]').forEach(function(b){b.addEventListener('click',function(){fiche(b.dataset.av,b.dataset.ngp,retour)})})}

/* ---------- relier : le négoce crée un code, le poseur le tape ---------- */
/* relier un poseur : il a son Espace ProClik (code) ou pas (accès Poseur gratuit par SMS) */
function relier(){if(rfT())return relier2();X.xopen('Relier un poseur','Gratuit pour lui','<button type="button" class="ng-p" id="ng-r1"><span class="ng-ic">'+IC.maison+'</span><span class="tx"><b>Il a son Espace ProClik</b><small>Vous lui donnez un code : vos poses arrivent dans son Espace, à votre nom.</small></span><span class="ng-go">›</span></button>'+
 '<button type="button" class="ng-p" id="ng-r2" style="margin-top:8px"><span class="ng-ic">'+IC.tel+'</span><span class="tx"><b>Il n\'a pas d\'Espace</b><small>Il reçoit un lien par SMS : ses poses, sans appli à installer, sans mot de passe.</small></span><span class="ng-go">›</span></button>',
 '<button class="btn" id="ng-ret">‹ Mes poseurs</button>',function(){$('#ng-r1').addEventListener('click',nouveauCode);$('#ng-r2').addEventListener('click',sansEspace);$('#ng-ret').addEventListener('click',ecranNegoce)})}
function sansEspace(){X.xopen('Poseur sans Espace','Son accès Poseur, gratuit',nl()?nhd('Son accès Poseur','Gratuit','','Il ne voit que vos poses')+NSL.zone(NSL.grp('',[NC('Son nom','<input id="ng-sn" autocapitalize="words" placeholder="Karim Benali" autocomplete="off">'),NC('Son portable','<input id="ng-st" type="tel" inputmode="tel" placeholder="06 12 34 56 78" autocomplete="off">',{s:'Vide = par e-mail'})])):rfT()?'<div class="iv-fm"><label class="rs-t iv-in"><small>Son nom</small><input id="ng-sn" autocapitalize="words" placeholder="Ex. : Karim Benali"></label><label class="rs-t iv-in"><small>Son portable (ou vide pour l\'e-mail)</small><input id="ng-st" type="tel" inputmode="tel" placeholder="06 12 34 56 78"></label><div class="rs-t rs-b iv-nb"><b>Il ne voit que vos poses</b><small>Un lien unique par SMS ou e-mail : il répond, envoie ses photos et sa facture.</small></div></div>':'<label class="ng-lab">Son nom<input id="ng-sn" autocapitalize="words" placeholder="Ex. : Karim Benali"></label><label class="ng-lab">Son portable<input id="ng-st" type="tel" inputmode="tel" placeholder="06 12 34 56 78"></label>'+
 '<p class="hint" style="margin:0">Il reçoit un lien que vous lui envoyez par SMS ou par e-mail (une seule fois, vous êtes prévenu quand il l\'ouvre). Il voit seulement les poses que vous lui envoyez : il répond, envoie ses photos et sa facture de pose.</p>',
 '<button class="btn" id="ng-ret">‹</button><button class="btn go" id="ng-sok">Créer son accès</button>',function(){$('#ng-ret').addEventListener('click',relier);
  $('#ng-sok').addEventListener('click',function(){var b=this,n=$('#ng-sn').value.trim(),t=$('#ng-st').value.trim();if(!n){toast('Son nom ?','');return}if(t&&t.replace(/\D/g,'').length<10){toast('Son portable','Il faut 10 chiffres, ou laissez vide pour l\'e-mail.');return}
   b.disabled=true;api('/espace/negoce',{op:'ajouter',n:n,tel:t}).then(function(x){b.disabled=false;if(!x.ok){toast('Pas créé',x.erreur);return}charger().then(function(){accesPoseur(x.poseur)})},function(){b.disabled=false;toast('Pas de réseau','')})})})}
function accesPoseur(x){api('/espace/equipe-acces',{op:'lien',kind:'pose',eid:x.id,n:x.n,tel:x.tel||''}).then(function(r){if(!r.ok){toast('Lien impossible',r.erreur);return}
 var ent=(lsg('pc-vrai-artisan',{})||{}).entreprise||'votre négoce',txt='Bonjour, voici votre accès Poseur pour les poses de '+ent+' : '+r.lien+(r.sms?' (un code vous sera envoyé par SMS à l\'ouverture)':'');
 if(rfT())return X.xopen('Accès de '+x.n,'Lien personnel · 7 jours, une seule fois',nhd('Son lien','Prêt à envoyer','',r.sms?'Le code partira par SMS au '+(r.tel||'')+' à l\'ouverture':'Une seule fois : vous êtes prévenu quand il l\'ouvre')+envoi2(x.tel,'Votre accès Poseur',txt),'<button class="btn" id="ng-ret">‹ Mes poseurs</button>',function(){lierEnvoi(txt);$('#ng-ret').addEventListener('click',function(){charger().then(ecranNegoce)})});
 X.xopen('Accès de '+x.n,'Lien personnel · 7 jours, une seule fois','<div class="card ng-code"><span>Son lien</span><b style="font-size:14px;letter-spacing:0;word-break:break-all">'+esc(r.lien)+'</b><small>'+(r.sms?'Le code partira par SMS au '+esc(r.tel||'')+' quand il ouvrira le lien.':'Ce lien ne sert qu\'une fois : vous êtes prévenu quand il l\'ouvre.')+'</small></div>'+
  (window.PCACCES&&PCACCES.boutonsEnvoi?PCACCES.boutonsEnvoi(x.tel,'','Votre accès Poseur',txt,'<button type="button" class="btn" id="ng-cp">Copier</button>'):'<button type="button" class="btn" id="ng-cp">Copier</button>'),
  '<button class="btn" id="ng-ret">‹ Mes poseurs</button>',function(){$('#ng-cp').addEventListener('click',function(){try{navigator.clipboard.writeText(txt).then(function(){toast('Copié','')})}catch(e){toast('Copie impossible','')}});$('#ng-ret').addEventListener('click',function(){charger().then(ecranNegoce)})})})}
function nouveauCode(){api('/espace/negoce',{op:'code'}).then(function(x){if(!x.ok){toast('Code impossible',x.erreur);return}
 var txt='Bonjour, pour recevoir nos poses directement dans votre Espace ProClik : ouvrez votre Espace, Mes options › Lien négoce, et tapez le code '+x.code+' (valable 7 jours). Ou touchez ce lien : '+x.lien;
 if(rfT())return X.xopen('Relier un poseur','Code valable 7 jours, une seule fois',nhd('Code à donner au poseur',x.code.slice(0,4)+' '+x.code.slice(4),'','Il le tape dans Mes options › Lien négoce')+envoi2('','Code de liaison',txt),'<button class="btn" id="ng-ret">‹ Mes poseurs</button>',function(){lierEnvoi(txt);$('#ng-ret').addEventListener('click',function(){charger().then(ecranNegoce)})});
 X.xopen('Relier un poseur','Code valable 7 jours, une seule fois','<div class="card ng-code"><span>Code à donner au poseur</span><b>'+x.code.slice(0,4)+' '+x.code.slice(4)+'</b><small>Il le tape dans son Espace : Mes options › Lien négoce. Il n\'a pas d\'Espace ? Il en ouvre un gratuitement avec vous.</small></div>'+
  (window.PCACCES&&PCACCES.boutonsEnvoi?PCACCES.boutonsEnvoi(' ','','Code de liaison',txt,'<button type="button" class="btn" id="ng-cp">Copier</button>'):'<div class="rl-fb" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px"><a class="btn go" href="sms:?&body='+encodeURIComponent(txt)+'">Par SMS</a><a class="btn" href="mailto:?subject='+encodeURIComponent('Code de liaison')+'&body='+encodeURIComponent(txt)+'">Par e-mail</a><button type="button" class="btn" id="ng-cp">Copier</button></div>'),'<button class="btn" id="ng-ret">‹ Mes poseurs</button>',function(){
  $('#ng-cp').addEventListener('click',function(){try{navigator.clipboard.writeText(txt).then(function(){toast('Copié','Collez-le dans un SMS ou un e-mail.')})}catch(e){toast('Copie impossible','Notez le code.')}});
  $('#ng-ret').addEventListener('click',function(){charger().then(ecranNegoce)})})})}
function blocLier(code){if(nl())return nhd('Relier votre Espace','Gratuit','','Ses poses arriveront à son nom')+NSL.zone(NSL.grp('Le code de votre négoce',[NC('Code','<input id="ng-ci" class="ng-ci2" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="ABCD 2345" aria-label="Code du négoce" value="'+esc(code||'')+'">',{s:'8 caractères'})])+'<small id="ng-ce" role="alert" class="ng-err"></small>'+NSL.grp('',[ntu('id="ng-cok"',IC.lien,'Relier mon Espace','Gratuit · ses poses arrivent à son nom')]));if(rfT())return '<div class="iv-fm"><label class="rs-t iv-in"><small>Code de 8 caractères donné par votre négoce</small><input id="ng-ci" class="ng-ci2" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="ABCD 2345" aria-label="Code du négoce" value="'+esc(code||'')+'"><small id="ng-ce" role="alert" class="ng-err"></small></label>'+ntu('id="ng-cok"',IC.lien,'Relier mon Espace','Gratuit · ses poses arrivent à son nom','on')+'</div>';return '<div class="card ng-lier"><b>Relier votre Espace à un négoce</b><p class="hint" style="margin:4px 0 10px">Votre négoce vous donne un code de 8 caractères. Ses poses arrivent ensuite ici, dans un bouton à son nom. C\'est gratuit pour vous.</p>'+
 '<input id="ng-ci" class="ng-ci" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="9" placeholder="ABCD 2345" aria-label="Code du négoce" value="'+esc(code||'')+'"><p id="ng-ce" role="alert" class="ng-err"></p><button type="button" class="btn go" id="ng-cok" style="width:100%">Relier mon Espace</button></div>'}
function lierLier(){var b=$('#ng-cok');if(!b)return;b.addEventListener('click',function(){var c=$('#ng-ci').value,e=$('#ng-ce');e.textContent='';
 if(c.replace(/[^A-Za-z0-9]/g,'').length!==8){e.textContent='Le code a 8 caractères.';return}
 b.disabled=true;api('/espace/negoce',{op:'lier',code:c}).then(function(x){b.disabled=false;if(!x.ok){e.textContent=x.erreur||'Ce code ne passe pas.';return}
  try{if(/#lier=/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}catch(er){}
  toast('Relié à '+x.negoce.n,'Ses poses arriveront dans le bouton « '+x.negoce.n+' ».');charger().then(function(){ecranPoseur(x.negoce.id)})},function(){b.disabled=false;e.textContent='Pas de réseau pour l\'instant.'})})}

/* ---------- une pose ---------- */
function fiche(avec,id,retour,vue){api('/espace/negoce/pose?avec='+encodeURIComponent(avec)+'&id='+encodeURIComponent(id)).then(function(x){if(!x.ok){toast('Pose introuvable',x.erreur);return}
 var p=x.pose,c=p.client||{},neg=p.role==='neg',s=ST[p.st]||['',''];
 var h='<div class="card ng-f"><span class="ng-st '+s[1]+'">'+esc(s[0])+'</span><b class="ng-t">'+esc(p.quoi)+'</b>'+
  '<div class="ng-r"><span class="ng-ic">'+IC.map+'</span><span class="tx"><b>'+esc(jour(p.date))+(p.h?' · '+esc(hh(p.h)):'')+(p.duree?' · '+esc(p.duree):'')+'</b><small>'+esc(c.adr||'Adresse à demander')+'</small></span>'+(c.adr?'<a class="btn" href="https://maps.apple.com/?daddr='+encodeURIComponent(c.adr)+'">Itinéraire</a>':'')+'</div>'+
  '<div class="ng-r"><span class="ng-ic">'+IC.tel+'</span><span class="tx"><b>'+esc(c.n)+'</b><small>'+(neg?'Votre client':'Client de '+esc(p.avecN))+'</small></span>'+(c.tel?'<a class="btn" href="tel:'+esc(c.tel.replace(/[^\d+]/g,''))+'">Appeler</a>':'')+'</div>'+
  (p.ref?'<p class="hint" style="margin:8px 0 0">Référence : '+esc(p.ref)+'</p>':'')+'</div>'+
  (p.st==='autre'&&p.prop?'<div class="card ng-prop"><b>'+(neg?esc(p.avecN)+' propose le '+esc(jour(p.prop.date))+(p.prop.h?' à '+esc(hh(p.prop.h)):''):'Vous avez proposé le '+esc(jour(p.prop.date)))+'</b>'+(p.prop.mot?'<small>« '+esc(p.prop.mot)+' »</small>':'')+(neg?'<button type="button" class="btn go" id="ng-okd" style="width:100%;margin-top:10px">Accepter cette date</button>':'<small>En attente de la réponse du négoce.</small>')+'</div>':'')+
  (p.st==='refusee'?'<div class="card ng-prop"><b>'+(neg?esc(p.avecN)+' ne peut pas':'Vous avez refusé')+'</b>'+(p.mot?'<small>« '+esc(p.mot)+' »</small>':'')+'</div>':'')+
  (p.cotes?'<div class="xsec"><h3>Cotes</h3><div class="card"><p class="ng-pre">'+esc(p.cotes)+'</p></div></div>':'')+
  (p.notes?'<div class="xsec"><h3>À savoir</h3><div class="card"><p class="ng-pre">'+esc(p.notes)+'</p></div></div>':'')+
  (p.plan?'<div class="xsec"><h3>Le plan</h3><div class="card ng-plan">'+p.plan+'</div></div>':'')+
  (p.faite?'<div class="xsec"><h3>Pose faite le '+esc(jour(p.faite.d))+'</h3><div class="card">'+(p.photos&&p.photos.length?'<div class="ng-ph">'+p.photos.map(function(f){return '<img alt="Photo de la pose" src="'+esc(f)+'">'}).join('')+'</div>':'')+
   (p.faite.res?'<p class="ng-pre"><b>Réserves :</b> '+esc(p.faite.res)+'</p>':'<p class="hint" style="margin:6px 0 0">Aucune réserve.</p>')+(p.faite.mot?'<p class="ng-pre">'+esc(p.faite.mot)+'</p>':'')+'</div></div>':'')+
  (p.facture?'<div class="xsec"><h3>Facture de pose</h3><div class="card ng-r"><span class="tx"><b>'+eur(p.facture.ht)+' HT</b><small>'+(p.facture.num?'N° '+esc(p.facture.num)+' · ':'')+'envoyée le '+esc(jour(p.facture.d))+(p.facture.st==='payee'?' · payée le '+esc(jour(p.facture.payee)):'')+'</small></span>'+
   (neg&&p.facture.st!=='payee'?'<button type="button" class="btn go" id="ng-pay">Payée</button>':'<span class="ng-st '+(p.facture.st==='payee'?'ok':'wa')+'">'+(p.facture.st==='payee'?'Payée':'À payer')+'</span>')+'</div></div>':'')+
  '<div class="xsec"><h3>Messages</h3><div class="card"><div class="ng-msgs">'+((p.msgs||[]).length?p.msgs.map(function(m){var moi=(m.de==='neg')===neg;return '<p class="ng-m'+(moi?' moi':'')+'"><span>'+esc(m.t)+'</span><small>'+(moi?'Vous':esc(p.avecN))+' · '+esc(jour(m.h.slice(0,10)))+' '+esc(m.h.slice(11,16).replace(':',' h '))+'</small></p>'}).join(''):'<p class="hint" style="margin:0">Pas encore de message.</p>')+'</div>'+
   '<div class="ng-w"><textarea id="ng-mt" rows="1" placeholder="Écrire à '+esc(p.avecN)+'…" aria-label="Message"></textarea><button type="button" class="btn go" id="ng-ms">Envoyer</button></div></div></div>';
 if(rfT())h=fichePose2(p,c,neg,s);
 var pied='<button class="btn" id="ng-ret">‹ Retour</button>';
 if(!neg&&p.st==='proposee')pied='<button class="btn" id="ng-ret">‹</button><button class="btn" id="ng-aut">Autre date</button><button class="btn go" id="ng-acc">Accepter</button>';
 else if(!neg&&p.st==='acceptee')pied='<button class="btn" id="ng-ret">‹ Retour</button><button class="btn go" id="ng-fai">'+IC.check+' Pose faite</button>';
 else if(!neg&&p.st==='faite'&&!p.facture)pied='<button class="btn" id="ng-ret">‹ Retour</button><button class="btn go" id="ng-fac">Envoyer ma facture de pose</button>';
 else if(neg&&p.st!=='faite')pied='<button class="btn" id="ng-ret">‹</button><button class="btn" id="ng-ann">Annuler</button><button class="btn go" id="ng-mod">Modifier</button>';
 X.xopen(esc(c.n)?c.n:'Pose',neg?'Pose confiée à '+p.avecN:'Pose pour '+p.avecN,h,pied,function(){
  var corps=function(o){o.avec=avec;o.id=id;return o};
  var faire=function(o,msg){return api('/espace/negoce',corps(o)).then(function(y){if(!y.ok){toast('Pas envoyé',y.erreur);return}if(msg)toast(msg[0],msg[1]);charger().then(function(){fiche(avec,id,retour,o.op==='msg'?'msg':'')})},function(){toast('Pas de réseau','Réessayez dans un instant.')})};
  $('#ng-ret').addEventListener('click',function(){charger().then(retour)});
  var ms=$('#ng-ms');if(ms)ms.addEventListener('click',function(){var t=$('#ng-mt').value.trim();if(t)faire({op:'msg',t:t})});
  if(rfT())lierPose2(p,neg,faire,function(){fiche(avec,id,retour)});
  var b;
  if((b=$('#ng-acc')))b.addEventListener('click',function(){faire({op:'repondre',rep:'accepter'},['Pose acceptée','Elle est dans votre planning, et '+p.avecN+' est prévenu.'])});
  if((b=$('#ng-aut')))b.addEventListener('click',function(){autreDate(p,faire)});
  if((b=$('#ng-fai')))b.addEventListener('click',function(){poseFaite(p,faire)});
  if((b=$('#ng-fac')))b.addEventListener('click',function(){facture(p,faire)});
  if((b=$('#ng-pay')))b.addEventListener('click',function(){faire({op:'payee'},['Marquée payée',p.avecN+' le voit.'])});
  if((b=$('#ng-okd')))b.addEventListener('click',function(){var q=JSON.parse(JSON.stringify(p));q.date=p.prop.date;if(p.prop.h)q.h=p.prop.h;
   api('/espace/negoce',{op:'envoyer',pos:avec,pose:q}).then(function(y){if(!y.ok){toast('Pas envoyé',y.erreur);return}toast('Date acceptée',p.avecN+' n\'a plus qu\'à confirmer.');charger().then(function(){fiche(avec,id,retour)})})});
  if((b=$('#ng-mod')))b.addEventListener('click',function(){formulaire(p)});
  if((b=$('#ng-ann'))){var arm=0;b.addEventListener('click',function(){if(!arm){arm=1;b.textContent='Sûr ?';setTimeout(function(){arm=0;b.textContent='Annuler'},3500);return}faire({op:'annuler'},['Pose annulée',p.avecN+' ne la voit plus.'])})}});
 if(vue==='msg'&&rfT())messages2(p,neg,function(o){return api('/espace/negoce',(o.avec=avec,o.id=id,o)).then(function(y){if(!y.ok){toast('Pas envoyé',y.erreur);return}charger().then(function(){fiche(avec,id,retour,'msg')})})})})}

function autreDate(p,faire){X.xopen('Proposer une autre date',p.client.n,nl()?nhd('Date prévue',p.date?jour(p.date):'Pas de date','',p.avecN+' reçoit votre proposition')+NSL.zone(NSL.grp('Votre date',[NC('Date','<input type="date" id="ng-ad" value="'+esc(p.date||'')+'">',{ic:IC.cal}),NC('Heure','<input type="time" id="ng-ah" value="'+esc(p.h||'')+'">',{s:'Facultatif'})])+NSL.grp('',[NC('Un mot pour '+p.avecN,'<textarea id="ng-am" rows="2" placeholder="Facultatif"></textarea>',{haut:true})])+NSL.grp('',[ntu('id="ng-ref"',IC.non,'Je ne peux pas','Refuser cette pose (2e appui)','nsl-rouge')])):rfT()?'<div class="iv-fm"><div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Votre date</small><input type="date" id="ng-ad" value="'+esc(p.date||'')+'"></label><label class="rs-t iv-in"><small>Heure (facultatif)</small><input type="time" id="ng-ah" value="'+esc(p.h||'')+'"></label></div><label class="rs-t iv-in"><small>Un mot pour '+esc(p.avecN)+' (facultatif)</small><textarea id="ng-am" rows="2" placeholder="Ex. : le 3 je suis sur un autre chantier"></textarea></label>'+ntu('id="ng-ref"',IC.non,'Je ne peux pas','Refuser cette pose (2e appui)')+'</div>':'<label class="ng-lab">Votre date<input type="date" id="ng-ad" value="'+esc(p.date||'')+'"></label><label class="ng-lab">Heure (facultatif)<input type="time" id="ng-ah" value="'+esc(p.h||'')+'"></label>'+
 '<label class="ng-lab">Un mot pour '+esc(p.avecN)+' (facultatif)<textarea id="ng-am" rows="2" placeholder="Ex. : le 3 je suis sur un autre chantier"></textarea></label><button type="button" class="ng-lien" id="ng-ref">Je ne peux pas prendre cette pose</button>',
 '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ng-aok">Proposer</button>',function(){
  $('#ng-aok').addEventListener('click',function(){var dd=$('#ng-ad').value;if(!dd){toast('Choisissez une date','');return}faire({op:'repondre',rep:'autre',date:dd,h:$('#ng-ah').value,mot:$('#ng-am').value},['Date proposée',p.avecN+' va vous répondre.'])});
  var arm=0,r=$('#ng-ref'),r0=r.innerHTML;r.addEventListener('click',function(){if(!arm){arm=1;if(rfT()){r.classList.add('al');r.querySelector('b').textContent='Touchez encore pour refuser'}else r.textContent='Touchez encore pour refuser la pose';setTimeout(function(){arm=0;r.classList.remove('al');r.innerHTML=r0},3500);return}faire({op:'repondre',rep:'refuser',mot:$('#ng-am').value},['Pose refusée',p.avecN+' est prévenu.'])})},1)}
function reduire(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var m=1000,s=Math.min(1,m/Math.max(im.width,im.height)),cv=d.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cb(cv.toDataURL('image/jpeg',.72))};im.src=r.result};r.readAsDataURL(f)}
function poseFaite(p,faire){var F=[];X.xopen('Pose faite',p.client.n,nl()?nhd('Pose faite',jour(new Date().toISOString().slice(0,10)),'',p.avecN+' voit la pose faite et vos photos')+NSL.zone(NSL.grp('',['<label class="nsl-r" id="ng-phl"><input type="file" accept="image/*" multiple id="ng-pf" hidden><span class="nsl-i rs-i">'+IC.photo+'</span><span class="nsl-x"><b>Ajouter des photos</b><small id="ng-pa">Plusieurs d\'un coup, 6 au plus</small></span><span class="nsl-go" aria-hidden="true"></span></label>'])+NSL.grp('',[NC('Des réserves ?','<textarea id="ng-pr" rows="2" placeholder="Facultatif · ex. : joint de la fenêtre 2 à reprendre"></textarea>',{haut:true}),NC('Un mot','<textarea id="ng-pm" rows="2" placeholder="Facultatif"></textarea>',{haut:true})])):rfT()?'<div class="iv-fm"><label class="rs-t rs-b" id="ng-phl"><input type="file" accept="image/*" multiple id="ng-pf" hidden><span class="rs-i">'+IC.photo+'</span><b>Ajouter des photos</b><small id="ng-pa">Plusieurs d\'un coup, 6 au plus</small></label><label class="rs-t iv-in"><small>Des réserves ? (facultatif)</small><textarea id="ng-pr" rows="2" placeholder="Ex. : joint de la fenêtre 2 à reprendre"></textarea></label><label class="rs-t iv-in"><small>Un mot (facultatif)</small><textarea id="ng-pm" rows="2"></textarea></label></div>':'<label class="btn ng-phb">'+IC.photo+' Ajouter des photos<input type="file" accept="image/*" multiple id="ng-pf" hidden></label><div class="ng-ph" id="ng-pa"></div>'+
 '<label class="ng-lab">Des réserves ? (facultatif)<textarea id="ng-pr" rows="2" placeholder="Ex. : joint de la fenêtre 2 à reprendre"></textarea></label><label class="ng-lab">Un mot (facultatif)<textarea id="ng-pm" rows="2"></textarea></label>',
 '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ng-pok">Envoyer</button>',function(){
  $('#ng-pf').addEventListener('change',function(){[].slice.call(this.files||[]).slice(0,6-F.length).forEach(function(f){reduire(f,function(u){F.push(u);if(rfT()){$('#ng-pa').textContent=F.length+' photo'+(F.length>1?'s':'')+' prête'+(F.length>1?'s':'');var ri=$('#ng-phl .rs-i');if(ri)ri.classList.add('nsl-img');if(ri)ri.innerHTML='<img alt="" src="'+u+'">';return}$('#ng-pa').innerHTML=F.map(function(x){return '<img alt="" src="'+x+'">'}).join('')})})});
  $('#ng-pok').addEventListener('click',function(){this.disabled=true;faire({op:'faite',photos:F,reserves:$('#ng-pr').value,mot:$('#ng-pm').value},['C\'est envoyé',p.avecN+' voit la pose faite'+(F.length?' et vos photos':'')+'.'])})},1)}
function facture(p,faire){X.xopen('Facture de pose',p.client.n,nl()?nhd('Facture de pose',p.client.n||'Pose','',p.avecN+' la reçoit dans son Espace')+NSL.zone(NSL.grp('',[NC('Montant HT','<input id="ng-fh" inputmode="decimal" placeholder="320 €" autocomplete="off">',{ic:IC.eur}),NC('N° de facture','<input id="ng-fn" placeholder="Facultatif" autocomplete="off">',{ic:IC.doc})])):rfT()?'<div class="iv-fm"><div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Montant de la pose (HT)</small><input id="ng-fh" inputmode="decimal" placeholder="Ex. : 320"></label><label class="rs-t iv-in"><small>N° de facture (facultatif)</small><input id="ng-fn" placeholder="F-2026-041"></label></div><div class="rs-t rs-b iv-nb"><b>'+esc(p.avecN)+' la reçoit</b><small>Dans son Espace, et la marque payée quand c\'est réglé.</small></div></div>':'<label class="ng-lab">Montant de la pose (HT)<input id="ng-fh" inputmode="decimal" placeholder="Ex. : 320"></label><label class="ng-lab">Numéro de votre facture (facultatif)<input id="ng-fn" placeholder="Ex. : F-2026-041"></label>'+
 '<p class="hint" style="margin:0">'+esc(p.avecN)+' la reçoit dans son Espace et la marque payée quand c\'est réglé.</p>','<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ng-fok">Envoyer</button>',function(){
  $('#ng-fok').addEventListener('click',function(){var v=$('#ng-fh').value;if(!(parseFloat(String(v).replace(',','.'))>0)){toast('Le montant HT ?','');return}faire({op:'facture',ht:v,num:$('#ng-fn').value},['Facture envoyée',p.avecN+' la voit dans son Espace.'])})},1)}

/* ---------- le négoce envoie (ou modifie) une pose ---------- */
function formulaire(p){var P=D.poseurs.filter(function(x){return x.etat==='actif'}),q=p||{client:{}},c=q.client||{};
 var h='<label class="ng-lab">Poseur<select id="ng-fp"'+(p?' disabled':'')+'>'+P.map(function(x){return '<option value="'+esc(x.id)+'"'+(p&&p.avec===x.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select></label>'+
  '<label class="ng-lab">Client<input id="ng-cn" value="'+esc(c.n||'')+'" placeholder="Nom du client" autocapitalize="words"></label>'+
  '<label class="ng-lab">Téléphone du client<input id="ng-ct" type="tel" value="'+esc(c.tel||'')+'" placeholder="06 12 34 56 78"></label>'+
  '<label class="ng-lab">Adresse du chantier<input id="ng-ca" value="'+esc(c.adr||'')+'" placeholder="N°, rue, commune"></label>'+
  '<label class="ng-lab">Ce qu\'il y a à poser<input id="ng-q" value="'+esc(q.quoi||'')+'" placeholder="Ex. : 2 fenêtres PVC + 1 porte-fenêtre"></label>'+
  '<div class="ng-2"><label class="ng-lab">Date<input type="date" id="ng-dt" value="'+esc(q.date||'')+'"></label><label class="ng-lab">Heure<input type="time" id="ng-h" value="'+esc(q.h||'')+'"></label></div>'+
  '<label class="ng-lab">Durée (facultatif)<input id="ng-du" value="'+esc(q.duree||'')+'" placeholder="Ex. : 1 journée"></label>'+
  '<label class="ng-lab">Cotes (facultatif)<textarea id="ng-co" rows="3" placeholder="Ex. : F1 cuisine 120 × 135">'+esc(q.cotes||'')+'</textarea></label>'+
  '<label class="ng-lab">À savoir (facultatif)<textarea id="ng-no" rows="2" placeholder="Accès, étage, clés, livraison…">'+esc(q.notes||'')+'</textarea></label>'+
  '<label class="ng-lab">Votre référence (facultatif)<input id="ng-rf" value="'+esc(q.ref||'')+'" placeholder="N° de commande"></label>';
 /* 8/12 Cyril « Envoyer une pose rend très mal, les blocs sont trop petits » : 2 pages de 3 rangées (le client, puis la pose), blocs à leur vraie taille */
 /* 8/12 20h31 Cyril « les blocs sont trop petits » : un champ par rangée (toute la largeur), 3 rangées par page, 3 pages ; Envoyer reste visible */
 if(nl())h=nhd(p?'Modifier la pose':'Nouvelle pose',p?(p.client&&p.client.n||'Pose'):'À envoyer','',p?'Le poseur la revoit pour dire oui':'Le poseur la reçoit dans son Espace et vous répond')+NSL.zone(
   NSL.grp('Le client',[NC('Poseur','<select id="ng-fp"'+(p?' disabled':'')+'>'+P.map(function(x){return '<option value="'+esc(x.id)+'"'+(p&&p.avec===x.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select>',{ic:IC.gens||IC.maison}),
    NC('Client','<input id="ng-cn" value="'+esc(c.n||'')+'" placeholder="Nom" autocapitalize="words" autocomplete="off">'),NC('Téléphone','<input id="ng-ct" value="'+esc(c.tel||'')+'" placeholder="06 12 34 56 78" type="tel" autocomplete="off">'),
    NC('Adresse du chantier','<input id="ng-ca" value="'+esc(c.adr||'')+'" placeholder="N°, rue, commune" autocomplete="off">',{haut:true})])+
   NSL.grp('La pose',[NC('À poser','<input id="ng-q" value="'+esc(q.quoi||'')+'" placeholder="2 fenêtres PVC…" autocomplete="off">',{haut:true}),NC('Date','<input type="date" id="ng-dt" value="'+esc(q.date||'')+'">'),NC('Heure','<input type="time" id="ng-h" value="'+esc(q.h||'')+'">'),NC('Durée','<input id="ng-du" value="'+esc(q.duree||'')+'" placeholder="1 journée" autocomplete="off">')])+
   NSL.grp('Pour le poseur',[NC('Cotes','<textarea id="ng-co" rows="2" placeholder="Facultatif · F1 cuisine 120 × 135">'+esc(q.cotes||'')+'</textarea>',{haut:true}),NC('À savoir','<textarea id="ng-no" rows="2" placeholder="Facultatif · accès, étage, clés…">'+esc(q.notes||'')+'</textarea>',{haut:true}),NC('Votre référence','<input id="ng-rf" value="'+esc(q.ref||'')+'" placeholder="N° de commande" autocomplete="off">')]));
 else if(rfT())h='<div class="iv-fm ng-fm">'+
  '<div class="iv-1" data-pg="1"><label class="rs-t iv-in"><small>Poseur</small><select id="ng-fp"'+(p?' disabled':'')+'>'+P.map(function(x){return '<option value="'+esc(x.id)+'"'+(p&&p.avec===x.id?' selected':'')+'>'+esc(x.n)+'</option>'}).join('')+'</select></label></div>'+
  '<div class="iv-1" data-pg="1"><label class="rs-t iv-in"><small>Client</small><input id="ng-cn" value="'+esc(c.n||'')+'" placeholder="Nom du client" autocapitalize="words"></label></div>'+
  '<div class="iv-1" data-pg="1"><label class="rs-t iv-in"><small>Son téléphone</small><input id="ng-ct" value="'+esc(c.tel||'')+'" placeholder="06 12 34 56 78" type="tel"></label></div>'+
  '<div class="iv-1" data-pg="2"><label class="rs-t iv-in"><small>Adresse du chantier</small><input id="ng-ca" value="'+esc(c.adr||'')+'" placeholder="N°, rue, commune"></label></div>'+
  '<div class="iv-1" data-pg="2"><label class="rs-t iv-in"><small>Ce qu\'il y a à poser</small><input id="ng-q" value="'+esc(q.quoi||'')+'" placeholder="Ex. : 2 fenêtres PVC + 1 porte-fenêtre"></label></div>'+
  '<div class="iv-2 iv-23" data-pg="2"><label class="rs-t iv-in"><small>Date</small><input type="date" id="ng-dt" value="'+esc(q.date||'')+'"></label><label class="rs-t iv-in"><small>Heure</small><input type="time" id="ng-h" value="'+esc(q.h||'')+'"></label><label class="rs-t iv-in"><small>Durée</small><input id="ng-du" value="'+esc(q.duree||'')+'" placeholder="1 journée"></label></div>'+
  '<div class="iv-1" data-pg="3"><label class="rs-t iv-in"><small>Cotes (facultatif)</small><textarea id="ng-co" rows="2" placeholder="Ex. : F1 cuisine 120 × 135">'+esc(q.cotes||'')+'</textarea></label></div>'+
  '<div class="iv-1" data-pg="3"><label class="rs-t iv-in"><small>À savoir (facultatif)</small><textarea id="ng-no" rows="2" placeholder="Accès, étage, clés…">'+esc(q.notes||'')+'</textarea></label></div>'+
  '<div class="iv-1" data-pg="3"><label class="rs-t iv-in"><small>Votre référence</small><input id="ng-rf" value="'+esc(q.ref||'')+'" placeholder="N° de commande"></label></div></div>';
 X.xopen(p?'Modifier la pose':'Envoyer une pose',p?'Le poseur la revoit pour dire oui':'Le poseur la reçoit dans son Espace',h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ng-fok">'+(p?'Renvoyer':'Envoyer')+'</button>',function(){
  if(rfT()&&!nl()&&X.fmPages)X.fmPages($('#x-in .ng-fm'));
  $('#ng-fok').addEventListener('click',function(){var b=this,v=function(s){return $(s).value.trim()};
   var pose={id:p&&p.id,client:{n:v('#ng-cn'),tel:v('#ng-ct'),adr:v('#ng-ca')},quoi:v('#ng-q'),date:v('#ng-dt'),h:v('#ng-h'),duree:v('#ng-du'),cotes:v('#ng-co'),notes:v('#ng-no'),ref:v('#ng-rf'),plan:p&&p.plan||''};
   if(!pose.client.n||!pose.quoi){toast('Il manque le client ou ce qu\'il y a à poser','');if(X.fmPage)X.fmPage($(pose.client.n?'#ng-q':'#ng-cn'));return}
   b.disabled=true;api('/espace/negoce',{op:'envoyer',pos:p?p.avec:$('#ng-fp').value,pose:pose}).then(function(y){b.disabled=false;if(!y.ok){toast('Pas envoyé',y.erreur);return}
    toast(p?'Pose renvoyée':'Pose envoyée','Le poseur la voit dans son Espace et vous répond.');charger().then(ecranNegoce)},function(){b.disabled=false;toast('Pas de réseau','Réessayez dans un instant.')})})})}


/* ---------- 8/12 Cyril : toutes les fenêtres en tuiles (bloc noir avec l'essentiel, rien ne défile, SE compris) ---------- */
function rfT(){var r=d.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
IC.non=I('<path d="M6 6l12 12M18 6 6 18"/>');IC.msg=I('<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16a1 1 0 0 1-1-1z"/>');
IC.doc=I('<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>');IC.eur=I('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5"/><path d="M5 10h8M5 14h8"/>');IC.cal=I('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>');
IC.cop=I('<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>');IC.mail=I('<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>');
/* 11/12 consigne Cyril (pour toutes les fenêtres des pages) : plus de grandes tuiles dans les fenêtres, des LIGNES comme les listes des pages
   (lignes.js) ; mêmes attributs (id, data-…, href) : tout reste branché. « on » (l'action à faire) n'est plus noire : la ligne suffit. */
function nl(){return !!(window.NSL&&d.documentElement.classList.contains('ns'))}
function NC(b,inp,o){o=o||{};return NSL.champ({b:b,s:o.s,in:inp,haut:o.haut,ic:o.ic})}
function ntu(at,ic,b,sm,cl){if(nl()){cl=cl||'';return NSL.li({at:at,ic:ic,b:b,s:sm,al:/\bal\b/.test(cl),cl:cl.replace(/\b(al|on)\b/g,'').trim()})}var t=/^href=/.test(at)?'a':at?'button':'div';return '<'+t+(t==='button'?' type="button" ':' ')+'class="rs-t rs-b'+(at?'':' iv-nb')+(cl?' '+cl:'')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</'+t+'>'}
function ngr(T,titre){if(nl())return NSL.zone(NSL.grp(titre||'',T));return '<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(T.length,6)+'">'+T.join('')+'</div></div>'}
function nhd(k,n,u,sub){return '<div class="rf-xhd" hidden data-k="'+esc(k)+'" data-n="'+esc(n)+'" data-u="'+esc(u||'')+'" data-s="'+esc(sub||'')+'"></div>'}
function tuPose(p){var c=p.client||{},s=ST[p.st]||['',''];return ntu('data-ngp="'+esc(p.id)+'" data-av="'+esc(p.avec)+'"',IC.cal,c.n||'Pose',jour(p.st==='autre'&&p.prop?p.prop.date:p.date)+' · '+(p.role==='neg'?p.avecN:s[0]),p.nouveau||p.st==='proposee'||p.st==='autre'?'al':'')}
/* une liste de poses : une tuile par pose (les grilles passent en pages ‹ › si besoin, comme partout) */
function listePoses(t,L,vide,retour){X.xopen(t,L.length?L.length+' pose'+(L.length>1?'s':''):vide,L.length?ngr(L.map(tuPose)):ngr([ntu('',IC.check,vide,'')]),'',function(){lierCartes(retour)},true)}
/* négoce : « Mes poseurs » */
function ecranNegoce2(P,L){var G={rep:L.filter(function(p){return p.st==='proposee'||p.st==='autre'||p.st==='refusee'}),cal:L.filter(function(p){return p.st==='acceptee'}),fac:L.filter(function(p){return p.st==='faite'})},A=P.filter(function(x){return x.etat==='actif'}),nv=L.filter(function(p){return p.nouveau}).length,
  apay=G.fac.filter(function(p){return p.facture&&p.facture.st!=='payee'}).length,T=[];
 /* 8/12 20h46 Cyril « rien ne ressort » : les tuiles = vos poses et vos poseurs seulement ; les actions (Envoyer une pose, Relier un poseur) en boutons en bas */
 T.push(ntu('data-ng2="rep"'+(nv?' data-pt="'+nv+'"':''),IC.msg,'Réponses des poseurs',G.rep.length?G.rep.length+' en attente'+(nv?' · '+nv+' nouvelle'+(nv>1?'s':''):''):'Aucune en attente',nv?'al':''));
 T.push(ntu('data-ng2="cal"',IC.cal,'Poses calées',G.cal.length?G.cal.length+' pose'+(G.cal.length>1?'s':''):'Aucune'));
 T.push(ntu('data-ng2="fac"'+(apay?' data-pt="'+apay+'"':''),IC.eur,'Poses faites',apay?apay+' à payer':G.fac.length?'Tout est payé':'Aucune',apay?'al':''));
 T.push(ntu('data-ng2="pos"',IC.gens||IC.maison,'Vos poseurs',P.length?A.length+' relié'+(A.length>1?'s':''):'Aucun pour l\'instant'));
 if(actifsN().length)T.push(ntu('data-ng2="moi"',IC.maison,'Mes négoces','Les poses qu\'on me confie'));
 X.xopen('Mes poseurs',P.length+' poseur'+(P.length>1?'s':'')+' relié'+(P.length>1?'s':''),nhd(nv?'À voir':'Vos poses',nv?nv+' réponse'+(nv>1?'s':''):G.cal.length+' calée'+(G.cal.length>1?'s':''),'',G.rep.length+' en attente · '+G.fac.length+' faite'+(G.fac.length>1?'s':''))+(nl()?NSL.zone(NSL.grp('Vos poses',T.slice(0,3))+NSL.grp('',T.slice(3))):ngr(T)),'<button type="button" class="btn" data-ng2="rel">Relier un poseur</button>'+(A.length?'<button type="button" class="btn go" data-ng2="env">Envoyer une pose</button>':''),function(){NG2={G:G}},false)}
var NG2=null;
d.addEventListener('click',function(e){var z=e.target.closest&&e.target.closest('#xsheet [data-ng2]');if(!z||!rfT()||!NG2)return;var k=z.dataset.ng2,G=NG2.G;
 if(k==='env')return formulaire(null);
 if(k==='rep')return listePoses('Réponses des poseurs',G.rep,'Aucune pose en attente de réponse',ecranNegoce);
 if(k==='cal')return listePoses('Poses calées',G.cal,'Aucune pose calée',ecranNegoce);
 if(k==='fac')return listePoses('Faites · factures de pose',G.fac,'Pas encore de pose faite',ecranNegoce);
 if(k==='pos')return poseurs2();
 if(k==='rel')return relier2();
 if(k==='moi')return ecranPoseur(actifsN()[0].id);
 var x=D.poseurs.filter(function(p){return p.id===k.slice(2)})[0];
 if(k.indexOf('p:')===0&&x)return poseur2(x)});
/* vos poseurs : une tuile par poseur, puis sa fenêtre (Son lien / Couper le lien, 2e appui) */
function poseurs2(){var P=D.poseurs;X.xopen('Vos poseurs',P.length?P.length+' poseur'+(P.length>1?'s':''):'Aucun pour l\'instant',ngr(P.map(function(x){return ntu('data-ng2="p:'+esc(x.id)+'"',x.sans?IC.tel:IC.maison,x.n,x.etat!=='actif'?'Lien coupé':x.sans?'Accès Poseur':'Son Espace',x.etat!=='actif'?'al':'')})),'<button type="button" class="btn go" data-ng2="rel">Relier un poseur</button>',null,true)} /* 11/12 nouveau style : les tuiles = les poseurs ; « Relier » est une action → en bas (règle 8/12 20h31) */
function poseur2(x){var T=[];if(x.etat==='actif'){if(x.sans)T.push(ntu('data-ngren="'+esc(x.id)+'"',IC.lien,'Son lien','Le renvoyer par SMS ou e-mail'));T.push(ntu('data-ngcut="'+esc(x.id)+'"'+(x.sans?' data-sans="1"':''),IC.non,'Couper le lien','Il ne reçoit plus vos poses','nsl-rouge'))}
 var nb=D.poses.filter(function(p){return p.role==='neg'&&p.avec===x.id&&p.st!=='annulee'});if(nb.length)T.unshift(ntu('data-ng2p="'+esc(x.id)+'"',IC.cal,'Ses poses',nb.length+' pose'+(nb.length>1?'s':'')));
 X.xopen(x.n,x.sans?'Accès Poseur (sans Espace)':'Son Espace ProClik',nhd(x.etat!=='actif'?'Lien coupé':'Relié depuis le',x.etat!=='actif'?'Coupé':jour(x.depuis),'',x.sans?'Accès Poseur, gratuit':'Ses poses arrivent dans son Espace')+ngr(T.length?T:[ntu('',IC.non,'Lien coupé','')]),'',function(){lierPoseur2(x)},true)}
function lierPoseur2(x){
 var r=$('#x-in [data-ngren]');if(r)r.addEventListener('click',function(){accesPoseur(x)});
 var sp=$('#x-in [data-ng2p]');if(sp)sp.addEventListener('click',function(){listePoses('Poses de '+x.n,D.poses.filter(function(p){return p.role==='neg'&&p.avec===x.id&&p.st!=='annulee'}),'Aucune pose',ecranNegoce)});
 var b=$('#x-in [data-ngcut]');if(b){var arm=0,b0=b.innerHTML;b.addEventListener('click',function(){if(!arm){arm=1;b.classList.add('al');b.querySelector('b').textContent='Touchez encore pour couper';setTimeout(function(){arm=0;b.classList.remove('al');b.innerHTML=b0},3500);return}
  if(b.dataset.sans)api('/espace/equipe-acces',{op:'couper',kind:'pose',eid:x.id}).then(function(){},function(){});
  api('/espace/negoce',{op:'couper',avec:x.id}).then(function(){charger().then(ecranNegoce);toast('Lien coupé','Ce poseur ne reçoit plus vos poses.')})})}
 /* code redemandé (sans l'option SMS) : il s'affiche dans une tuile */
 if(x.sans&&x.etat==='actif')api('/espace/equipe-acces').then(function(r){(r.membres||[]).forEach(function(m){if(m.kind!=='pose'||!m.code||m.eid!==x.id)return;var g=$('#x-in .iv-p,#x-in .nsl-c');if(g&&!$('#x-in .ng-cdt'))g.insertAdjacentHTML('beforeend',ntu('',IC.lien,m.code.slice(0,3)+' '+m.code.slice(3),'Code à lui envoyer','ng-cdt'))})},function(){})}
/* poseur : les poses d'un négoce */
function ecranPoseur2(n){var L=D.poses.filter(function(p){return p.role==='pos'&&p.avec===n.id}),G={repondre:L.filter(function(p){return p.st==='proposee'||p.st==='autre'}),calees:L.filter(function(p){return p.st==='acceptee'}),faites:L.filter(function(p){return p.st==='faite'||p.st==='refusee'})};
 var re=function(){ecranPoseur(n.id)},T=[ntu('data-ngv2="repondre"',IC.msg,'À répondre',G.repondre.length?G.repondre.length+' pose'+(G.repondre.length>1?'s':''):'Rien à répondre',G.repondre.length?'al':''),ntu('data-ngv2="calees"',IC.cal,'Calées',G.calees.length?G.calees.length+' pose'+(G.calees.length>1?'s':''):'Aucune'),ntu('data-ngv2="faites"',IC.check,'Faites',G.faites.length?G.faites.length+' pose'+(G.faites.length>1?'s':''):'Aucune')];
 X.xopen(n.n,'Poses confiées · relié depuis le '+jour(n.depuis),nhd(n.etat!=='actif'?'Lien coupé':G.repondre.length?'À répondre':'Poses calées',String(G.repondre.length||G.calees.length),'pose'+((G.repondre.length||G.calees.length)>1?'s':''),'Ses clients restent à part, jamais mélangés aux vôtres')+ngr(T),'',function(){lierV2()},false);
 function lierV2(){$$('#x-in [data-ngv2]').forEach(function(b){b.onclick=function(){var k=b.dataset.ngv2;listePoses(k==='repondre'?'À répondre':k==='calees'?'Calées':'Faites',G[k],k==='repondre'?'Rien à répondre pour l\'instant':k==='calees'?'Aucune pose calée':'Pas encore de pose faite',re)}})}}
function relier2(){X.xopen('Relier un poseur','Gratuit pour lui',ngr([ntu('id="ng-r1"',IC.maison,'Il a son Espace ProClik','Vous lui donnez un code'),ntu('id="ng-r2"',IC.tel,'Il n\'a pas d\'Espace','Un lien par SMS, sans appli')]),'',function(){var a=$('#ng-r1'),b=$('#ng-r2');if(a)a.onclick=nouveauCode;if(b)b.onclick=sansEspace},true)}
/* envoyer un lien / un code : Par SMS, Par e-mail, Copier en tuiles */
function envoi2(tel,sujet,txt){var t=String(tel||'').replace(/[^\d+]/g,'');return ngr([ntu('href="sms:'+esc(t)+'?&body='+esc(encodeURIComponent(txt))+'"',IC.msg,'Par SMS','Le message est déjà écrit','on'),ntu('href="mailto:?subject='+esc(encodeURIComponent(sujet))+'&body='+esc(encodeURIComponent(txt))+'"',IC.mail,'Par e-mail','Le message est déjà écrit'),ntu('id="ng-cp"',IC.cop,'Copier','À coller où vous voulez')])}
function lierEnvoi(txt){var c=$('#ng-cp');if(c)c.addEventListener('click',function(){try{navigator.clipboard.writeText(txt).then(function(){toast('Copié','Collez-le dans un SMS ou un e-mail.')},function(){toast('Copie impossible','')})}catch(e){toast('Copie impossible','')}})}
/* une pose : la date et l'état dans le bloc noir, le reste en tuiles qui s'ouvrent */
function fichePose2(p,c,neg,s){var T=[],M=p.msgs||[],A=[],I=[],K=[];
 /* 8/12 20h46 Cyril « rien ne ressort » : 1) ce qu'il faut faire (en noir), 2) ce qu'il faut savoir, 3) joindre le client */
 if(p.st==='autre'&&p.prop)A.push(ntu(neg?'id="ng-okd"':'',IC.cal,neg?'Accepter le '+jour(p.prop.date):'Proposé le '+jour(p.prop.date),neg?p.avecN+' le propose'+(p.prop.h?' à '+hh(p.prop.h):''):'En attente du négoce',neg?'on':'al'));
 if(p.st==='refusee')A.push(ntu(p.mot?'data-ngx="mot"':'',IC.non,neg?p.avecN+' ne peut pas':'Vous avez refusé',p.mot?'« '+p.mot+' »':'','al'));
 if(p.facture)A.push(ntu(neg&&p.facture.st!=='payee'?'id="ng-pay"':'',IC.eur,eur(p.facture.ht)+' HT',p.facture.st==='payee'?'Payée le '+jour(p.facture.payee):neg?'Touchez quand c\'est payé':'Facture à payer',p.facture.st==='payee'?'':neg?'on':'al'));
 if(p.faite)I.push(ntu('data-ngx="faite"',IC.photo,'Pose faite le '+jour(p.faite.d),(p.photos&&p.photos.length?p.photos.length+' photo'+(p.photos.length>1?'s':'')+' · ':'')+(p.faite.res?'réserves':'sans réserve'),p.faite.res?'al':''));
 if(p.cotes)I.push(ntu('data-ngx="cotes"',IC.doc,'Cotes',p.cotes.split('\n')[0]));
 if(p.notes)I.push(ntu('data-ngx="notes"',IC.doc,'À savoir',p.notes.split('\n')[0]));
 if(p.plan)I.push(ntu('data-ngx="plan"',IC.maison,'Le plan','Touchez pour l\'ouvrir'));
 I.push(ntu('data-ngx="msg"',IC.msg,'Messages',M.length?M.length+' message'+(M.length>1?'s':'')+' avec '+p.avecN:'Écrire à '+p.avecN));
 K.push(ntu(c.adr?'href="https://maps.apple.com/?daddr='+esc(encodeURIComponent(c.adr))+'"':'',IC.map,c.adr?'Y aller':'Adresse à demander',c.adr||''));
 K.push(ntu(c.tel?'href="tel:'+esc(c.tel.replace(/[^\d+]/g,''))+'"':'',IC.tel,c.tel?'Appeler '+(c.n||'le client'):c.n||'Client',c.tel?(neg?'Votre client':'Le client'):(neg?'Votre client':'Client de '+p.avecN)));
 T=A.concat(I,K);
 return nhd(s[0],(function(){var dd=p.st==='autre'&&p.prop?p.prop:p;return jour(dd.date)+(dd.h?' · '+hh(dd.h):'')})(),'',p.quoi+(p.duree?' · '+p.duree:'')+(p.ref?' · réf. '+p.ref:''))+(nl()?NSL.zone(NSL.grp('À faire',A)+NSL.grp('À savoir',I)+NSL.grp('Le client',K)):ngr(T))}
function lierPose2(p,neg,faire,re){$$('#x-in [data-ngx]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.ngx;
 if(k==='msg')return messages2(p,neg,faire);
 if(k==='plan')return X.xopen('Le plan',p.client&&p.client.n||'',nl()?NSL.zone('<div class="nsl-carte ng-plan2">'+p.plan+'</div>'):ngr(['<div class="rs-t rs-b iv-nb ng-plan2">'+p.plan+'</div>']),'',null,true);
 if(k==='faite'&&nl())return X.xopen('Pose faite',jour(p.faite.d),NSL.zone((p.photos&&p.photos.length?NSL.grp('Photos',['<div class="nsl-r nsl-nb nsl-ph ng-ph2">'+p.photos.slice(0,6).map(function(f){return '<img alt="Photo de la pose" src="'+esc(f)+'">'}).join('')+'</div>']):'')+NSL.grp('',[NSL.li({ic:IC.check,b:p.faite.res?'Réserves':'Aucune réserve',s:[p.faite.res,p.faite.mot].filter(Boolean).join(' · '),al:!!p.faite.res})])),'',null,true);
 if(k==='faite')return X.xopen('Pose faite',jour(p.faite.d),'<div class="iv-fm">'+(p.photos&&p.photos.length?'<div class="rs-t rs-b iv-nb ng-ph2">'+p.photos.slice(0,6).map(function(f){return '<img alt="Photo de la pose" src="'+esc(f)+'">'}).join('')+'</div>':'')+'<div class="rs-t rs-b iv-nb"><b>'+(p.faite.res?'Réserves':'Aucune réserve')+'</b><small>'+esc(p.faite.res||'')+(p.faite.mot?' · '+esc(p.faite.mot):'')+'</small></div></div>','',null,true);
 var tx=k==='cotes'?p.cotes:k==='notes'?p.notes:p.mot;X.xopen(k==='cotes'?'Cotes':k==='notes'?'À savoir':'Son mot',p.client&&p.client.n||'',nl()?NSL.zone(NSL.grp('',['<div class="nsl-r nsl-nb nsl-txt"><p class="ng-pre">'+esc(tx)+'</p></div>'])):'<div class="rs-t rs-b iv-nb ng-txt"><p class="ng-pre">'+esc(tx)+'</p></div>','',null,true)})})}
/* les messages : les 4 derniers en bulles, la zone pour écrire, Envoyer dans la barre */
function messages2(p,neg,faire){var M=(p.msgs||[]).slice(-4);
 X.xopen('Messages',p.avecN,nl()?NSL.zone(NSL.grp('Les derniers',['<div class="nsl-r nsl-nb nsl-msgs ng-msgs">'+(M.length?M.map(function(m){var moi=(m.de==='neg')===neg;return '<p class="ng-m'+(moi?' moi':'')+'"><span>'+esc(m.t)+'</span><small>'+(moi?'Vous':esc(p.avecN))+' · '+esc(jour(m.h.slice(0,10)))+' '+esc(m.h.slice(11,16).replace(':',' h '))+'</small></p>'}).join(''):'<small>Pas encore de message.</small>')+'</div>'])+NSL.grp('',[NC('Écrire à '+p.avecN,'<textarea id="ng-mt2" rows="2" placeholder="Votre message…"></textarea>',{haut:true})])):'<div class="iv-fm ng-msg2"><div class="rs-t rs-b iv-nb ng-msgs">'+(M.length?M.map(function(m){var moi=(m.de==='neg')===neg;return '<p class="ng-m'+(moi?' moi':'')+'"><span>'+esc(m.t)+'</span><small>'+(moi?'Vous':esc(p.avecN))+' · '+esc(jour(m.h.slice(0,10)))+' '+esc(m.h.slice(11,16).replace(':',' h '))+'</small></p>'}).join(''):'<small>Pas encore de message.</small>')+'</div>'+
  '<label class="rs-t iv-in"><small>Écrire à '+esc(p.avecN)+'</small><textarea id="ng-mt2" rows="2" placeholder="Votre message…"></textarea></label></div>','<button class="btn" data-xclose>Retour</button><button class="btn go" id="ng-ms2">Envoyer</button>',null,true);
 var b=$('#ng-ms2');if(b)b.addEventListener('click',function(){var t=$('#ng-mt2').value.trim();if(!t)return;b.disabled=true;faire({op:'msg',t:t})})}

/* ---------- Mes options › Lien négoce : le vrai bloc pour se relier ---------- */
window.PCNEG={reel:reel,ouvrir:ouvrir,charger:charger,accueilHTML:accueilHTML,
 blocOption:function(){var N=actifsN();return (N.length?'<div class="xsec"><h3>Vos négoces</h3><div class="card">'+N.map(function(n){return '<button type="button" class="ng-r ng-rb" data-ngo="'+esc(n.id)+'"><span class="ng-ic">'+IC.maison+'</span><span class="tx"><b>'+esc(n.n)+'</b><small>Relié depuis le '+esc(jour(n.depuis))+'</small></span><span class="ng-go">›</span></button>'}).join('')+'</div></div>':'')+'<div class="xsec">'+blocLier()+'</div>'+
  (D.negoce?'<div class="xsec"><button type="button" class="btn go" style="width:100%" data-ngo="">Mes poseurs</button></div>':'')},
 lierOption:function(){lierLier();$$('#x-in [data-ngo]').forEach(function(b){b.addEventListener('click',function(){ouvrir(b.dataset.ngo||null)})})}};

/* lien reçu par SMS : #lier=CODE ouvre directement « Relier mon Espace » */
function lienRecu(){var m=/#lier=([A-Za-z0-9-]{8,9})/.exec(location.hash);if(!m||!reel())return;
 X.xopen('Lien négoce','Relier votre Espace',blocLier(m[1].toUpperCase()),'<button class="btn" data-xclose>Plus tard</button>',lierLier)}

var css=d.createElement('style');css.textContent=
 ''+
 '.ng-ic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--soft,#EEF1F6);flex:none}.ng-ic svg,.ng-big svg,.ng-phb svg{width:20px;height:20px}'+
 '.ng-go{color:var(--muted);font-size:22px}.ng-seg{margin:0 0 12px;display:flex}.ng-seg button{flex:1}.ng-seg i{font-style:normal;opacity:.7}'+
 '.ng-l{display:grid;gap:8px}.ng-p{position:relative;display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px 14px;border:0;border-radius:16px;background:var(--card,#fff);box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 2px 10px rgba(0,0,0,.04);font:inherit;color:inherit;cursor:pointer}'+
 '.ng-p .tx,.ng-r .tx{flex:1;min-width:0;display:grid;gap:2px}.ng-p .tx small,.ng-r .tx small{color:var(--muted);font-size:13px}'+
 '.ng-d{width:48px;flex:none;display:grid;text-align:center;line-height:1.1}.ng-d b{font-size:17px}.ng-d small{font-size:12px;color:var(--muted)}'+
 '.ng-nv{position:absolute;left:6px;top:6px;width:9px;height:9px;border-radius:50%;background:var(--n1-laiton,#B08A3E)}'+
 '.ng-st{display:inline-block;justify-self:start;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;background:var(--soft,#EEF1F6)}.ng-st.wa{background:#F7EBD3;color:#7A5410}.ng-st.ok{background:#E2F0E6;color:#1E6B3A}.ng-st.no{background:#F6E1E1;color:#8E2A2A}'+
 '.ng-r a.btn,.ng-r .btn{text-decoration:none;flex:none;width:auto;min-height:40px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center}.ng-r{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line,rgba(0,0,0,.07))}.ng-r:first-child{border-top:0}.ng-rb{width:100%;background:none;border-left:0;border-right:0;border-bottom:0;font:inherit;color:inherit;text-align:left;cursor:pointer}'+
 '.ng-f{display:grid;gap:4px}.ng-t{font-size:18px;margin:6px 0 4px}.ng-prop{margin-top:10px;display:grid;gap:4px}.ng-prop small{color:var(--muted)}.ng-pre{white-space:pre-wrap;margin:6px 0 0;font-size:14.5px}'+
 '.ng-plan svg{width:100%;height:auto;max-height:50vh;display:block}.ng-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.ng-ph img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}'+
 '.ng-msgs{display:grid;gap:8px;margin-bottom:10px}.ng-m{margin:0;display:grid;justify-items:start}.ng-m span{background:var(--soft,#EEF1F6);padding:8px 12px;border-radius:14px 14px 14px 4px;max-width:85%}.ng-m.moi{justify-items:end}.ng-m.moi span{background:var(--n1-nuit,#262628);color:#fff;border-radius:14px 14px 4px 14px}.ng-m small{font-size:11.5px;color:var(--muted);margin-top:2px}'+
 '.ng-w{display:flex;gap:8px}.ng-w textarea{flex:1;min-width:0;border-radius:14px;padding:10px 12px;font:inherit;border:1px solid var(--line,rgba(0,0,0,.12));background:var(--bg);color:var(--fg);resize:none}'+
 '.ng-lab{display:grid;gap:6px;font-weight:600;font-size:14px;margin:0 0 12px}.ng-lab input,.ng-lab select,.ng-lab textarea{box-sizing:border-box;width:100%;min-width:0;min-height:46px;border-radius:12px;padding:10px 12px;font:inherit;font-weight:400;border:1px solid var(--line,rgba(0,0,0,.15));background:var(--bg);color:var(--fg)}'+
 '.ng-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ng-big{width:100%;min-height:52px;display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 14px}'+
 '.ng-code{display:grid;gap:6px;text-align:center}.ng-code b{font-size:34px;letter-spacing:.12em;font-variant-numeric:tabular-nums}.ng-code small,.ng-code span{color:var(--muted)}'+
 '.ng-ci{box-sizing:border-box;width:100%;min-height:54px;font-size:24px;letter-spacing:.14em;text-align:center;text-transform:uppercase;border-radius:14px;border:1px solid var(--line,rgba(0,0,0,.15));background:var(--bg);color:var(--fg)}'+
 '.ng-err{min-height:18px;margin:6px 0;color:#B3261E;font-weight:600;font-size:13.5px}.ng-phb{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 6px;cursor:pointer}'+
 '.ng-cd{display:block;margin-top:4px;color:var(--n1-nuit,#262628);font-size:14px}.ng-r .btn+.btn{margin-left:6px}'+'.ng-lien{background:none;border:0;color:var(--muted);text-decoration:underline;font:inherit;padding:8px 0;cursor:pointer}'+
 '#xsheet .iv-in textarea{border:0!important;background:none!important;box-shadow:none!important;padding:2px 0!important;margin:0!important;font:inherit;font-size:16px!important;color:inherit;outline:0;min-height:0!important;width:100%;resize:none;flex:1}'+
 '#x-in>.ng-msg2{grid-template-rows:minmax(0,1fr) minmax(0,110px);grid-auto-rows:auto}#x-in>.ng-msg2>.ng-msgs{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;overflow:hidden;padding:12px 14px}'+
 '.ng-txt{display:block;padding:16px 18px;overflow:hidden}.ng-plan2 svg{width:100%;height:100%;display:block}.ng-ph2{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:10px}.ng-ph2 img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px}'+
 '#x-in>.iv-fm>.iv-1{display:grid;min-height:0}'+'#x-in>.iv-fm>.iv-2.iv-23{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr)}'+'#xsheet .iv-in .ng-ci2{font-size:22px!important;letter-spacing:.14em;text-transform:uppercase}#xsheet .rs-i img{width:100%;height:100%;object-fit:cover;border-radius:inherit}';
d.head.appendChild(css);

if(reel()){setTimeout(function(){charger().then(lienRecu)},1200);
 d.addEventListener('visibilitychange',function(){if(d.visibilityState==='visible'&&charge)charger()})}
})();
