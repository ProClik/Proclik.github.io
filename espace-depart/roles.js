/* Un Espace pour chaque personne de l'entreprise (Cyril, 24/11 : « c'était pas déjà prévu un espace pour chaque type de salarié,
   en comptant les patrons ? »). Repris de la démo RT2O du 14/11, dans le vrai Espace. RÈGLES BLOQUÉES par Cyril (mémoire regles-equipe-roles) :
   - Direction / Bureau / Terrain / Client ; plusieurs patrons = accès à tout.
   - C'EST LE PATRON QUI DÉCIDE QUI VOIT QUOI (« Qui voit quoi », personne par personne) ; par défaut l'ouvrier ne voit pas les prix.
   - Pas de pointage (salariés au mois) : seulement « Où je suis », pour TOUTE l'entreprise (patrons et bureau compris).
   - Plan du chantier sous cadenas : lecture seule, le chef (ou qui a le droit) ouvre et referme.
   - Liste du chantier partagée : tout le monde ajoute matériel / outil / à faire / à savoir ; le matériel part « À commander » au bureau.
   - Prénoms touchables partout : où il est, appeler, SMS, message, son véhicule.
   Démo : « Voir l'Espace comme… » dans le menu ☰. Au vrai lancement : un lien + code par personne (comme les entreprises invitées). */
(function(){
'use strict';
var d=document,X=window.PCX,Q=window.PCEQ;if(!X||!Q)return;
function $(s,r){return (r||d).querySelector(s)}
function $$(s,r){return [].slice.call((r||d).querySelectorAll(s))}
var esc=X.esc||function(s){return String(s)},html=d.documentElement;
function lsg(k,v){try{var x=JSON.parse(localStorage.getItem(k)||'null');return x==null?v:x}catch(e){return v}}
function lss(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}

/* ---------- les personnes ---------- */
var PATRON=(window.PCID&&PCID.prenom)||'Julien',BUREAU='Claire';/* Claire = prénom d'exemple pour le bureau */
/* 27/11 compte sans démo : le patron = le prénom du compte, pas de « Claire » d'exemple */
if(window.PCSANSDEMO){var AR=lsg('pc-vrai-artisan',{})||{};if(AR.prenom)PATRON=String(AR.prenom)}
var PERS=[{n:PATRON,g:'dir',r:'Patron'}].concat(window.PCSANSDEMO?[]:[{n:BUREAU,g:'bur',r:'Bureau (exemple)'}]).concat(Q.EQ.map(function(p){return {n:p.n,g:'ter',r:p.r}}));
var GN={dir:'Direction',bur:'Bureau',ter:'Terrain'};
function pers(n){return PERS.filter(function(p){return p.n===n})[0]||PERS[0]}
/* VRAI ACCÈS PERSONNEL (24/11) : le patron envoie un lien à chacun (fiche de la personne › « Envoyer son accès »).
   Le lien ouvre l'Espace de la personne sur son téléphone, sans mot de passe ; le service ne lui donne que ce que
   « Qui voit quoi » permet (proclik-cliky, calcul/membres.js). Plus de « Changer » ni de « Voir comme » pour elle. */
var SERVICE=String(window.PC_SERVICE||'').replace(/\/+$/,'');
function jeton(){return lsg('pc-vrai-jeton',null)}
var MB=lsg('pc-membre',null);if(MB&&!jeton()){MB=null;lss('pc-membre',null)}
var RN={ref:'Chef',ouv:'Équipe',bur:'Bureau',dir:'Patron'};
if(MB&&!PERS.some(function(p){return p.n===MB.n}))PERS.push({n:MB.n,g:MB.col==='dir'?'dir':MB.col==='bur'?'bur':'ter',r:RN[MB.col]||'Équipe'});
var R=lsg('pc-role',null);if(!R||!R.qui||!PERS.some(function(p){return p.n===R.qui}))R={qui:PATRON};
if(MB&&R.qui!==MB.n)R={qui:MB.n};
function moi(){return pers(R.qui)}
function garde(){lss('pc-role',R)}

/* ---------- qui voit quoi (le patron décide) : même tableau que la démo RT2O du 14/11 (Réglages › Qui voit quoi),
   cette fois chaque case se touche. Colonnes : Référent (chef d'équipe), Ouvrier, Bureau. Les patrons voient tout. ---------- */
var COLS=[['ref','Référent'],['ouv','Ouvrier'],['bur','Bureau']];
var DROITS=[['tous_ch','Voir tous les chantiers (sinon : les siens)'],['notes','Lire les notes des chantiers'],['notes_ecr','Écrire des notes (signées de son prénom)'],['plan_lire','Lire le plan et les cotes'],['plan','Modifier le plan (ouvrir le cadenas)'],['materiel','Demander du matériel'],
 ['prix','Prix de vente et devis'],['marges','Prix d\'achat et marges'],['fact','Factures et paiements'],['quiou','Qui est où'],
 ['clients','Coordonnées des clients'],['equipe','Planning de toute l\'équipe'],['commande','Passer le matériel « Commandé »'],
 ['hs','Ajouter les heures en plus'],['achats','Achats, fournisseurs, dépenses'],['chiffres','Chiffre d\'affaires et graphiques'],['reglages','Réglages et options de l\'entreprise']];
var DEF={ref:{tous_ch:1,notes:1,notes_ecr:1,plan_lire:1,plan:1,materiel:1,quiou:1,clients:1,equipe:1,hs:1},ouv:{notes_ecr:1,plan_lire:1,materiel:1,quiou:1},
 bur:{tous_ch:1,notes:1,notes_ecr:1,plan_lire:1,materiel:1,prix:1,fact:1,quiou:1,clients:1,equipe:1,commande:1,achats:1}};
var DR=lsg('pc-droits',{});
function col(p){if(MB&&p.n===MB.n&&MB.col!=='dir')return MB.col;return p.g==='bur'?'bur':p.r==='Chef'?'ref':'ouv'}
function droitC(c,k){var o=DR[c];if(o&&o[k]!=null)return !!o[k];return !!DEF[c][k]}
/* personne par personne (Cyril 24/11) : DR.pers[prénom].ch = 'tous' | 'siens' | [ids choisis] */
function chDe(n){var o=DR.pers&&DR.pers[n];return o&&o.ch!=null?o.ch:null}
function droit(n,k){var p=pers(n);if(p.g==='dir')return true;if(k==='tous_ch'){var m=chDe(n);if(m==='tous')return true;if(m!=null)return false}return droitC(col(p),k)}
/* les chantiers qu'il voit : planning (pc-eq2) + ceux choisis */
function sesCh(n){var S={},E=lsg('pc-eq2',{})||{},J=E.jr||{};Object.keys(J).forEach(function(d){var v=J[d]&&J[d][n];if(v&&(X.CH||{})[v])S[v]=1});var m=chDe(n);if(Array.isArray(m))m.forEach(function(i){if((X.CH||{})[i])S[i]=1});return Object.keys(S)}
function voitCh(n){var p=pers(n);if(p.g==='dir'||droit(n,'tous_ch'))return null;return sesCh(n)}
function peut(k){return droit(R.qui,k)}
/* l'essentiel d'abord (Cyril 24/11 : « facilité ») ; le reste derrière « Voir tous les réglages » */
var ESS=['tous_ch','prix','fact','clients','equipe','plan_lire','plan'],TOUT=false;
/* 8/12 Cyril : Qui voit quoi en tuiles (rien ne défile) : une tuile par groupe, puis ses accès en tuiles qui s'allument ou s'éteignent */
function rfT(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
var QIC={g:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/></svg>',ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',non:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',cle:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/></svg>',raz:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/></svg>',plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'};
/* 11/12 RÈGLE Cyril « fenêtres en lignes » : en nouveau style, des lignes façon Réglages iPhone (icône carrée noire, nom en gras + petite phrase, chevron
   ou interrupteur à droite) au lieu des grandes tuiles. Mêmes attributs data-, donc mêmes clics branchés. */
function nsL(){return document.documentElement.classList.contains('ns')}
function qtu(at,ic,b,sm,cl){if(nsL()&&window.NSL){var sw=/data-dc2=/.test(at),on=/\bon\b/.test(cl||'');
  if(sw)return NSL.li({at:at+' role="switch" aria-checked="'+on+'"',ic:ic,b:esc(b),v:'<span class="nsl-sw" aria-hidden="true"></span>',html:true,go:false,cl:'nsl-swr nsl-l2'+(cl?' '+cl:'')});
  return NSL.li({at:at,ic:ic,b:b,s:sm,cl:cl})}
 return '<button type="button" class="rs-t rs-b'+(cl?' '+cl:'')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</button>'}
function qgr(T){if(nsL()&&window.NSL)return NSL.zone(NSL.grp('',T));return '<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(T.length,6)+'">'+T.join('')+'</div></div>'}
var QVARM=false;
/* 8/12 20h41 Cyril « Qui voit quoi : on ne différencie pas assez les personnes des actions » : tuiles = les personnes seulement
   (prénoms en grand, initiales dans le rond) ; « Accès personnels » et « Réglages de départ » deviennent des boutons en bas. */
function quiVoit2(){var G=COLS.map(function(c){return [c,PERS.filter(function(p){return p.g!=='dir'&&col(p)===c[0]}).map(function(p){return p.n})]}).filter(function(x){return x[1].length}),nb=0;G.forEach(function(x){nb+=x[1].length});
 var h=function(){return '<div class="rf-xhd" hidden data-k="Ce que chacun voit dans son Espace" data-n="'+nb+'" data-u="personne'+(nb>1?'s':'')+'" data-s="Touchez une personne pour régler ce qu\'elle voit"></div>'+qgr(G.map(function(x){var c=x[0],P=x[1],n=DROITS.filter(function(d){return droitC(c[0],d[0])}).length;
   return qtu('data-qvg="'+c[0]+'"','<span class="qv-ini">'+P.slice(0,2).map(function(m){return esc(Q.ini(m))}).join('')+'</span>',P.join(', '),c[1]+(P.length>1?'s':'')+' · voi'+(P.length>1?'ent':'t')+' '+n+' choses sur '+DROITS.length,'qv-pers')}))};
 var pied=function(){return '<button type="button" class="btn" data-qvacc>Accès personnels</button><button type="button" class="btn'+(QVARM?' go':'')+'" data-qvd2>'+(QVARM?'Touchez encore pour tout remettre':'Réglages de départ')+'</button>'};
 X.xopen('Qui voit quoi','Réservé à la Direction',h(),pied(),function(){$('#x-in').innerHTML=h()})}
function qvGrp(c,autres){var C=COLS.filter(function(x){return x[0]===c})[0],P=PERS.filter(function(p){return p.g!=='dir'&&col(p)===c}).map(function(p){return p.n});
 var h=function(){var L=DROITS.filter(function(x){return autres?ESS.indexOf(x[0])<0:ESS.indexOf(x[0])>=0}),T=L.map(function(x){var on=droitC(c,x[0]);return qtu('data-dc2="'+c+'|'+x[0]+'"',on?QIC.ok:QIC.non,x[1],on?'Oui':'Non',on?'on':'')});
  if(!autres)T.push(qtu('data-qvo="'+c+'"',QIC.plus,'Autres réglages',(DROITS.length-ESS.length)+' de plus'));return qgr(T)};
 X.xopen(C[1]+(autres?' · autres réglages':''),P.length?P.join(', '):'Personne pour l\'instant',h(),'<button type="button" class="btn go" data-xclose>Retour</button>',function(){$('#x-in').innerHTML=h()},true)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#xsheet [data-qvvoir],#xsheet [data-dc2],#xsheet [data-qvg],#xsheet [data-qvo],#xsheet [data-qvacc],#xsheet [data-qvd2],#xsheet :is(.rs-b,.nsl-r)[data-qacc]');if(!b)return;var d=b.dataset;
 if(d.qvvoir){R={qui:d.qvvoir};garde();X.xclose();applique();X.toast('Espace de '+d.qvvoir,'Il voit ce que la Direction a choisi (Qui voit quoi).');return}
 if(d.qvg)return qvGrp(d.qvg);if(d.qvo)return qvGrp(d.qvo,true);
 if(d.qacc)return accesPerso(d.qacc);
 if(d.qvacc!=null)return X.xopen('Accès personnels','Touchez une personne pour envoyer ou couper son accès',qgr(PERS.filter(function(p){return p.g!=='dir'}).map(function(p){return qtu('data-qacc="'+esc(p.n)+'"',QIC.cle,p.n,p.r)})),'<button type="button" class="btn go" data-xclose>Retour</button>',null,true);
 if(d.qvd2!=null){if(!QVARM){QVARM=true;$('#x-in').innerHTML=$('#x-in').innerHTML;X.xclose();quiVoit2();return}QVARM=false;DR={};lss('pc-droits',DR);applique();X.xclose();quiVoit2();X.toast('Réglages de départ remis','');return}
 if(d.dc2){var q=d.dc2.split('|'),c=q[0],k=q[1],v=!droitC(c,k);(DR[c]=DR[c]||{})[k]=v?1:0;lss('pc-droits',DR);applique();b.classList.toggle('on',v);if(b.hasAttribute('aria-checked'))b.setAttribute('aria-checked',v);var bi=b.querySelector('.rs-i,.nsl-i'),bs=b.querySelector('small');if(bi)bi.innerHTML=v?QIC.ok:QIC.non;if(bs)bs.textContent=v?'Oui':'Non';
  X.toast(DROITS.filter(function(x){return x[0]===k})[0][1],(v?'Accès donné':'Accès retiré')+' : '+COLS.filter(function(x){return x[0]===c})[0][1])}});
function quiVoit(){if(rfT()){QVARM=false;return quiVoit2()}
  function corps(){return '<p class="hint" style="margin:0 0 10px">C\'est vous qui décidez. Touchez une case pour donner ou retirer l\'accès : l\'Espace de la personne change tout de suite.</p>'+
    '<div class="rl-acc"><table><thead><tr><th></th><th class="dir">Direction</th>'+COLS.map(function(c){return '<th>'+c[1]+'<small>'+PERS.filter(function(p){return p.g!=='dir'&&col(p)===c[0]}).map(function(p){return p.n}).join(', ')+'</small></th>'}).join('')+'</tr></thead><tbody>'+
    DROITS.filter(function(x){return TOUT||ESS.indexOf(x[0])>=0}).map(function(x){return '<tr><th>'+x[1]+'</th><td class="dir"><span>✓</span></td>'+COLS.map(function(c){var on=droitC(c[0],x[0]);return '<td><button type="button" data-dc="'+c[0]+'" data-dk="'+x[0]+'" aria-pressed="'+on+'" aria-label="'+x[1]+' pour '+c[1]+' : '+(on?'oui':'non')+'">'+(on?'✓':'—')+'</button></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'+
    '<button type="button" class="btn" data-qvt style="width:100%;margin-top:10px">'+(TOUT?'Moins de réglages':'Voir tous les réglages ('+DROITS.length+')')+'</button>'+
    '<p class="hint" style="margin:10px 2px 0">Les chantiers qu\'une personne voit se règlent aussi un par un, dans sa fiche (touchez son prénom).</p>'+
    '<p class="hint" style="margin:10px 2px 0">Toujours pour chacun : sa semaine, son chantier du jour (adresse comprise), « Où je suis » et ses absences. Le client a son propre accès au chantier partagé.</p>'+
    '<button type="button" class="btn" data-qvd style="width:100%;margin-top:10px">Remettre les réglages de départ</button>'+
    '<h4 class="rl-qa-t">Accès personnels</h4><p class="hint" style="margin:0 0 8px">Chacun reçoit un lien pour son téléphone. Touchez une personne pour l\'envoyer ou couper son accès.</p>'+
    '<div class="rl-qa">'+PERS.filter(function(p){return p.g!=='dir'}).map(function(p){return '<button type="button" data-qacc="'+esc(p.n)+'"><b>'+esc(p.n)+'</b><small data-qet="'+esc(p.n)+'">'+(jeton()?'…':'pas encore envoyé')+'</small></button>'}).join('')+'</div>'}
  X.xopen('Qui voit quoi','Réservé à la Direction',corps(),'',function lie(){
    $$('#x-in [data-dc]').forEach(function(b){b.onclick=function(){var c=b.dataset.dc,k=b.dataset.dk,v=!droitC(c,k);(DR[c]=DR[c]||{})[k]=v?1:0;lss('pc-droits',DR);applique();$('#x-in').innerHTML=corps();lie();
      X.toast(DROITS.filter(function(x){return x[0]===k})[0][1],(v?'Accès donné':'Accès retiré')+' : '+COLS.filter(function(x){return x[0]===c})[0][1])}});
    $$('#x-in [data-qacc]').forEach(function(b){b.onclick=function(){accesPerso(b.dataset.qacc)}});
    if(SERVICE&&jeton())api('/espace/equipe-acces').then(function(x){var M={};(x.membres||[]).forEach(function(m){if(!m.kind)M[m.n]=m.etat});$$('#x-in [data-qet]').forEach(function(s){var e=M[s.dataset.qet]||'aucun';s.textContent=e==='aucun'?'pas encore envoyé':e==='actif'?'accès ouvert':e})},function(){});
    /* 29/11 (signalements 143-144) : noms collés en haut quand on fait défiler ; « Voir tous les réglages » montre les lignes ajoutées */
    var ac=$('#x-in .rl-acc'),xs=$('#xsheet');if(ac&&xs)ac.style.setProperty('--rl-bg',getComputedStyle(xs).backgroundColor);
    var tv=$('#x-in [data-qvt]');if(tv)tv.onclick=function(){TOUT=!TOUT;var xi=$('#x-in'),av=TOUT?[].map.call(xi.querySelectorAll('tbody th'),function(t){return t.textContent}):null;xi.innerHTML=corps();lie();
      if(TOUT){var nv=[].filter.call(xi.querySelectorAll('tbody tr'),function(r){return av.indexOf(r.querySelector('th').textContent)<0});nv.forEach(function(r){r.classList.add('rl-nv')});var tb=xi.querySelector('.rl-acc thead');if(nv[0])xi.scrollTo({top:Math.max(0,xi.scrollTop+nv[0].getBoundingClientRect().top-xi.getBoundingClientRect().top-(tb?tb.offsetHeight:0)-8),behavior:'smooth'})}
      else{var t=xi.querySelector('.rl-acc');if(t)xi.scrollTo({top:Math.max(0,xi.scrollTop+t.getBoundingClientRect().top-xi.getBoundingClientRect().top-60),behavior:'smooth'})}};
    var r=$('#x-in [data-qvd]');if(r)r.onclick=function(){DR={};lss('pc-droits',DR);applique();$('#x-in').innerHTML=corps();lie();X.toast('Réglages de départ remis','')}})}

/* ---------- choisir la personne (démo) ---------- */
function choisir(){if(MB)return;
  var h='<p class="hint" style="margin:0 0 12px">Chaque personne de l\'entreprise a son Espace. En démo, touchez une personne pour voir ce qu\'elle voit.</p>';
  ['dir','bur','ter'].forEach(function(g){h+='<div class="rl-g"><h4>'+GN[g]+'</h4><div class="rl-p">'+PERS.filter(function(p){return p.g===g}).map(function(p){return '<button type="button" data-rq="'+p.n+'" aria-pressed="'+(R.qui===p.n)+'">'+p.n+'<small>'+p.r+'</small></button>'}).join('')+'</div></div>'});
  h+='<p class="hint" style="margin:12px 2px 0">Au vrai lancement, chacun reçoit son lien et son code sur son téléphone, comme les entreprises invitées.</p>';
  if(rfT()&&nsL()&&window.NSL){var me0=moi();h='<div class="rf-xhd" hidden data-k="Vous voyez l\'Espace de" data-n="'+esc(me0.n)+'" data-u="" data-s="'+esc(GN[me0.g]+' · touchez une personne')+'"></div>'+NSL.zone(['dir','bur','ter'].map(function(g){var L=PERS.filter(function(p){return p.g===g});if(!L.length)return '';
    return NSL.grp(GN[g],L.map(function(p){var on=R.qui===p.n||(!R.qui&&p.g==='dir');return qtu('role="radio" aria-checked="'+on+'" data-rq="'+esc(p.n)+'"','<span class="qv-ini">'+esc(Q.ini?Q.ini(p.n):p.n.charAt(0))+'</span>',p.n,p.r,'qv-pers'+(on?' on':''))}))}).join(''))}
  else if(rfT()){var me=moi();h='<div class="rf-xhd" hidden data-k="Vous voyez l\'Espace de" data-n="'+esc(me.n)+'" data-u="" data-s="'+esc(GN[me.g]+' · touchez une personne')+'"></div>'+X.ivGroupes(['dir','bur','ter'].map(function(g){var L=PERS.filter(function(p){return p.g===g});return [GN[g],L.length+' personne'+(L.length>1?'s':''),L.map(function(p){var on=R.qui===p.n||(!R.qui&&p.g==='dir');return '<button type="button" class="rs-t rs-b qv-pers'+(on?' on':'')+'" role="radio" data-rq="'+esc(p.n)+'" aria-checked="'+on+'"><span class="rs-i"><span class="qv-ini">'+esc(Q.ini?Q.ini(p.n):p.n.charAt(0))+'</span></span><b>'+esc(p.n)+'</b><small>'+esc(p.r)+'</small></button>'})]}))}
  X.xopen('Voir l\'Espace comme…','Démo',h,'',function(){$$('#x-in [data-rq]').forEach(function(b){b.onclick=function(){R={qui:b.dataset.rq};garde();X.xclose();applique();var p=moi();
    X.toast('Espace de '+p.n,p.g==='dir'?'Vous voyez tout.':'Il voit ce que la Direction a choisi (Qui voit quoi).')}})})}

/* ---------- liste du chantier partagée ---------- */
var LI=lsg('pc-liste',null);
if(!LI&&window.PCSANSDEMO)LI={}/* 27/11 compte sans démo : liste vide */
if(!LI){LI={};var c0=Object.keys(X.CH||{}).filter(function(k){return X.CH[k].st!=='done'});
  if(c0[0])LI[c0[0]]=[{id:'l1',t:'Vis plaque 25 mm (1 boîte)',ty:'mat',qui:Q.EQ[1]?Q.EQ[1].n:'',st:'acom',ok:0},{id:'l2',t:'Rallonge 25 m',ty:'outil',qui:Q.EQ[0].n,ok:0},{id:'l3',t:'Badge du parking à rendre le soir',ty:'savoir',qui:PATRON,ok:0}];
  lss('pc-liste',LI)}
var TY={mat:'Matériel',outil:'Outil',faire:'À faire',savoir:'À savoir'};
var PCLISTE={get:function(ch){return (LI[ch]||[]).slice()},
 html:function(ch){var L=LI[ch]||[],cm=peut('commande');
  return '<div class="card rl-li" id="ch-liste"><div class="row" style="margin-bottom:6px"><b>Liste du chantier</b><span style="font-size:12px;color:var(--muted)">tout le monde la voit</span></div>'+
   (L.length?L.map(function(x){return '<div class="rl-lx'+(x.ok?' ok':'')+'"><button type="button" class="rl-ck" data-lok="'+x.id+'" aria-pressed="'+!!x.ok+'" aria-label="Fait">'+(x.ok?'✓':'')+'</button><span class="tx"><b>'+esc(x.t)+'</b><small>'+TY[x.ty]+(x.qui?' · '+esc(x.qui):'')+'</small></span>'+
     (x.ty==='mat'?(x.st==='com'?'<em class="rl-st c">Commandé</em>':cm?'<button type="button" class="rl-st a" data-lcom="'+x.id+'">À commander</button>':'<em class="rl-st a">À commander</em>'):'')+'</div>'}).join(''):'<p class="hint" style="margin:4px 0 8px">Rien pour l\'instant.</p>')+
   '<div class="rl-add"><div class="rl-ty">'+Object.keys(TY).map(function(k,i){return '<button type="button" data-lty="'+k+'" aria-pressed="'+(i===0)+'">'+TY[k]+'</button>'}).join('')+'</div>'+
   '<form class="rl-f"><input type="text" placeholder="Ex. : 3 rails de 3 m, la clé du local…" aria-label="Ajouter à la liste"><button type="submit" class="btn go">Ajouter</button></form></div></div>'},
 lier:function(root,ch,apres){if(!root)return;var ty='mat';
  $$('[data-lty]',root).forEach(function(b){b.onclick=function(){ty=b.dataset.lty;$$('[data-lty]',root).forEach(function(y){y.setAttribute('aria-pressed',String(y===b))})}});
  $$('[data-lok]',root).forEach(function(b){b.onclick=function(){var x=(LI[ch]||[]).filter(function(y){return y.id===b.dataset.lok})[0];if(x){x.ok=x.ok?0:1;lss('pc-liste',LI);apres()}}});
  $$('[data-lcom]',root).forEach(function(b){b.onclick=function(){var x=(LI[ch]||[]).filter(function(y){return y.id===b.dataset.lcom})[0];if(x){x.st='com';lss('pc-liste',LI);apres();X.toast('Matériel commandé','Toute l\'équipe le voit.')}}});
  var f=$('.rl-f',root);if(f)f.onsubmit=function(e){e.preventDefault();var v=$('input',f).value.trim();if(!v)return;(LI[ch]=LI[ch]||[]).push({id:'l'+Date.now(),t:v.charAt(0).toUpperCase()+v.slice(1),ty:ty,qui:R.qui,st:ty==='mat'?'acom':'',ok:0});lss('pc-liste',LI);apres();
    X.toast('Ajouté à la liste',ty==='mat'?'Le bureau le voit « À commander ».':'Toute l\'équipe le voit.')}}};
window.PCLISTE=PCLISTE;

/* ---------- cadenas du plan ---------- */
var CAD=lsg('pc-cad',{});
function cadOuvert(ch){var o=CAD[ch];return o&&o.d===Q.iso(Q.auj())?o:null}

/* ---------- fiche d'une personne (prénoms touchables) ---------- */
function vehDe(n){var E=lsg('pc-eq',[]),e=E.filter(function(x){return x.p===n})[0],REG=lsg('pc-jr-reg',{}),V=REG.vehs||[];
  var id=pers(n).g==='dir'?'moi':e&&e.id;return V.filter(function(v){return (v.ass||[]).indexOf(id)>-1})[0]||null}
function fiche(n){var p=pers(n),o=Q.ouSuis(n),T=Q.iso(Q.auj()),v=Q.pGet(T,n),c=(X.CH||{})[v],vh=vehDe(n);
  var phOk=Q.fenPhoto&&((!MB&&moi().g==='dir')||n===moi().n);
  if(rfT())return fiche2(n,p,o,v,c,vh,phOk);
  X.xopen(n,GN[p.g]+' · '+p.r,(Q.ini?'<div class="rl-ph"><span class="eqa xl" style="background:'+(Q.photo(n)?'none':'var(--n1-nuit,#262628)')+'">'+Q.ini(n)+'</span>'+(phOk?'<button type="button" class="btn sm" data-fph>'+(Q.photo(n)?'Changer la photo':'Ajouter une photo')+'</button>':'')+'</div>':'')+'<div class="rl-fi"><div class="rl-l"><span>Où il est</span><b>'+(o?Q.OU[o.v]+' <small>depuis '+o.h+'</small>':'Pas encore dit aujourd\'hui')+'</b></div>'+
    (p.g==='ter'?'<div class="rl-l"><span>Aujourd\'hui</span><b>'+esc(c?c.n+' · '+(c.v||''):Q.nomCase(v))+'</b></div>':'')+
    '<div class="rl-l"><span>Véhicule</span><b>'+(vh?esc(vh.nom||'Véhicule'):'Aucun attitré')+'</b></div></div>'+
    (!MB&&moi().g==='dir'&&p.g!=='dir'?'<div id="rl-chv">'+blocCh(n)+'</div>':'')+
    '<div class="rl-fb"><button type="button" class="btn go" data-fa="Appel">Appeler</button><button type="button" class="btn" data-fa="SMS">SMS</button><button type="button" class="btn" data-fa="Message">Message</button></div>'+
    (!MB&&moi().g==='dir'&&p.g!=='dir'?'<button type="button" class="rl-acc-b" data-facc><span class="av">'+ic('cle')+'</span><span class="tx"><b>Envoyer son accès</b><small>Un lien pour son téléphone + un code par SMS</small></span><span class="go">›</span></button>':''),'',function(){
    if(!MB&&moi().g==='dir'&&p.g!=='dir')codeDansFiche(n);
    var fa=$('#x-in [data-facc]');if(fa)fa.onclick=function(){accesPerso(n)};
    lierCh(n);
    var fph=$('#x-in [data-fph]');if(fph)fph.onclick=function(){Q.fenPhoto(n,n===moi().n)};
    $$('#x-in [data-fa]').forEach(function(b){b.onclick=function(){X.toast(b.dataset.fa+' à '+n,'(démo : numéro d\'exemple)')}})})}
/* 8/12 fiche d'une personne en tuiles : où il est dans le bloc noir, rien qui défile ; Appeler/SMS seulement si on a son vrai numéro (pas de faux bouton) */
var FIC={ou:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/></svg>',
 ch:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V10l8-5 8 5v10"/><path d="M10 20v-5h4v5"/></svg>',
 vh:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16V9a2 2 0 0 1 2-2h9l4 4h1a2 2 0 0 1 2 2v3"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/></svg>',
 ph:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>',
 tel:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z"/></svg>',
 sms:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16a1 1 0 0 1-1-1z"/></svg>',
 oeil:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 code:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'};
function ftu(at,ic,b,sm,cl){var t=/^href=/.test(at)?'a':at?'button':'div';return '<'+t+(t==='button'?' type="button" ':' ')+'class="rs-t rs-b'+(at?'':' iv-nb')+(cl?' '+cl:'')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</'+t+'>'}
function modeCh(n){var m=chDe(n);return m==null?(droitC(col(pers(n)),'tous_ch')?'tous':'siens'):Array.isArray(m)?'choix':m}
function fiche2(n,p,o,v,c,vh,phOk,keep){var dir=!MB&&moi().g==='dir'&&p.g!=='dir',TEL=fiche2.tel&&fiche2.tel[n];
  /* 8/12 20h38 Cyril « la fiche salarié, on ne comprend pas grand-chose » : ce qu'on SAIT de lui (où il est, son chantier, son véhicule)
     va dans le bloc noir ; les tuiles sont seulement des choses à FAIRE, chacune avec un verbe. */
  function corps(){var T=[],md=dir?modeCh(n):'';
   if(TEL){T.push(ftu('href="tel:'+esc(TEL.replace(/[^\d+]/g,''))+'"',FIC.tel,'Appeler '+n,TEL));T.push(ftu('href="sms:'+esc(TEL.replace(/[^\d+]/g,''))+'"',FIC.sms,'Lui écrire un SMS',TEL))}
   if(dir){var L=voitCh(n);T.push(ftu('data-fch',FIC.oeil,'Choisir ses chantiers','Il voit : '+(md==='tous'?'tous les chantiers':md==='siens'?'ceux où vous le placez':(L?L.length:0)+' chantier'+(L&&L.length>1?'s':'')+' choisi'+(L&&L.length>1?'s':'')),L&&!L.length?'al':''))}
   if(dir)T.push(ftu('data-facc',QIC.cle,'Envoyer son accès','Un lien + un code par SMS'));
   if(phOk)T.push(ftu('data-fph',Q.photo(n)?'<span class="ent-ini" style="background:none">'+Q.ini(n)+'</span>':FIC.ph,Q.photo(n)?'Changer sa photo':'Ajouter sa photo','Elle s\'affiche dans l\'Espace'));
   if(fiche2.code&&fiche2.code[n])T.push(ftu('',FIC.code,fiche2.code[n],'Code à lui donner · 10 min'));
   var sub=(p.g==='ter'?(c?'Chantier : '+c.n+(c.v?', '+c.v:''):'Pas de chantier aujourd\'hui')+' · ':'')+(vh?'Véhicule : '+(vh.nom||'attitré'):'Sans véhicule');
   return '<div class="rf-xhd" hidden data-k="'+esc(n)+(o?' est':' aujourd\'hui')+'" data-n="'+esc(o?Q.OU[o.v]:'Pas encore pointé')+'" data-u="'+esc(o?'depuis '+o.h:'')+'" data-s="'+esc(sub)+'"></div>'+qgr(T)}
  FI2={n:n,corps:corps};lieF2();
  X.xopen(n,GN[p.g]+' · '+p.r,corps(),'',function(){FI2={n:n,corps:corps};var xi=$('#x-in');if(xi)xi.innerHTML=corps()},keep);
  /* son vrai numéro et son code viennent du service (Espace connecté) */
  if(dir&&SERVICE&&jeton())api('/espace/equipe-acces').then(function(x){var m=(x.membres||[]).filter(function(m){return !m.kind&&m.n===n})[0];if(!m)return;var ch=0;
   if(m.tel){fiche2.tel=fiche2.tel||{};if(fiche2.tel[n]!==m.tel){fiche2.tel[n]=m.tel;ch=1}}
   if(m.code){fiche2.code=fiche2.code||{};var cd=m.code.slice(0,3)+' '+m.code.slice(3);if(fiche2.code[n]!==cd){fiche2.code[n]=cd;ch=1}}
   var xi=$('#x-in');if(ch&&xi&&$('[data-facc]',xi))xi.innerHTML=corps()},function(){})}
/* « Chantiers qu'il voit » : Tous / Ceux du planning / Je choisis, puis les chantiers à cocher */
function chFen(n,retour){var C=X.CH||{},ids=Object.keys(C).filter(function(i){return C[i]&&C[i].st!=='done'});
  /* 8/12 20h44 Cyril « rien ne ressort » : d'abord le choix (3 tuiles, la bonne en noir) ; avec « Je choisis », les chantiers
     à cocher dessous avec une vraie case (cochée = noire) pour qu'on voie tout de suite lesquels il voit */
  function corps(){var md=modeCh(n),m=chDe(n),L=voitCh(n),T=[['tous','Tous','Tous les chantiers'],['siens','Ceux du planning','Où vous le placez'],['choix','Je choisis','Le planning + ceux cochés']].map(function(x){return ftu('data-chm="'+x[0]+'" role="radio" aria-checked="'+(md===x[0])+'"',md===x[0]?QIC.ok:FIC.oeil,x[1],x[2],md===x[0]?'on':'')});
   var C2=[];if(md==='choix')ids.forEach(function(i){var on=Array.isArray(m)&&m.indexOf(i)>=0;C2.push(ftu('data-chc="'+esc(i)+'" role="checkbox" aria-checked="'+on+'"','<span class="ch-case'+(on?' on':'')+'">'+(on?QIC.ok:'')+'</span>',C[i].n||i,on?'Il le voit':'Touchez pour lui montrer',on?'ch-ok':''))});
   return '<div class="rf-xhd" hidden data-k="'+esc(n)+' voit" data-n="'+esc(L?L.length+' chantier'+(L.length>1?'s':''):'Tous les chantiers')+'" data-u="" data-s="'+esc(L&&!L.length?'Placez-le au planning ou cochez un chantier':md==='choix'?'Cochez les chantiers en plus du planning':'Vous décidez, personne par personne')+'"></div>'+
    (md==='choix'?'<div class="iv-fm ch-modes"><div class="iv-4 rs-q n3">'+T.map(function(t){return t.replace(/<span class="rs-i">[\s\S]*?<\/svg><\/span>/,'')}).join('')+'</div></div>'+qgr(C2):qgr(T))}
  function maj(){DR.pers=DR.pers||{};lss('pc-droits',DR);applique();var xi=$('#x-in');if(xi)xi.innerHTML=corps()}
  CF2={n:n,maj:maj};lieF2();
  X.xopen('Chantiers qu\'il voit',n,corps(),'<button type="button" class="btn go" data-xclose>C\'est bon</button>',null,true)}
var FI2=null,CF2=null;
/* un seul écouteur pour ces fenêtres (sinon un écouteur par ouverture = deux actions par appui) */
function lieF2(){if(lieF2.ok)return;lieF2.ok=1;document.addEventListener('click',function(e){var xi=$('#x-in'),z=e.target.closest&&e.target.closest('#x-in [data-fch],#x-in [data-fph],#x-in [data-facc],#x-in [data-chm],#x-in [data-chc]');if(!z||!xi||!rfT())return;
  if(z.dataset.chm&&CF2){var n=CF2.n,v=z.dataset.chm;DR.pers=DR.pers||{};DR.pers[n]={ch:v==='choix'?(Array.isArray(chDe(n))?chDe(n):[]):v};return CF2.maj()}
  if(z.dataset.chc&&CF2){var n2=CF2.n,L=(chDe(n2)||[]).slice(),i=L.indexOf(z.dataset.chc);if(i>=0)L.splice(i,1);else L.push(z.dataset.chc);DR.pers[n2]={ch:L};return CF2.maj()}
  if(!FI2||!z.closest('#x-in'))return;
  if(z.hasAttribute('data-fch'))return chFen(FI2.n);
  if(z.hasAttribute('data-fph'))return Q.fenPhoto(FI2.n,FI2.n===moi().n);
  if(z.hasAttribute('data-facc'))return accesPerso(FI2.n)})}
/* ---------- chantiers qu'une personne voit (le patron décide, personne par personne) ---------- */
function blocCh(n){var m=chDe(n),mode=m==null?(droitC(col(pers(n)),'tous_ch')?'tous':'siens'):Array.isArray(m)?'choix':m,L=voitCh(n),C=X.CH||{},ids=Object.keys(C).filter(function(i){return C[i]&&C[i].st!=='done'});
  return '<h4 class="rl-qa-t">Chantiers qu\'il voit</h4><div class="rl-chs" role="radiogroup">'+[['tous','Tous'],['siens','Les siens'],['choix','Je choisis']].map(function(x){return '<button type="button" class="btn" data-chm="'+x[0]+'" aria-pressed="'+(mode===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'+
   '<p class="hint" style="margin:8px 0 0">'+(mode==='tous'?'Il voit tous les chantiers de l\'entreprise.':mode==='siens'?'Seulement ceux où vous le placez au planning.':'Ceux où vous le placez au planning, plus ceux que vous cochez :')+'</p>'+
   (mode==='choix'?'<div class="rl-chl">'+(ids.length?ids.map(function(i){var on=Array.isArray(m)&&m.indexOf(i)>=0;return '<button type="button" class="btn" data-chc="'+esc(i)+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+esc(C[i].n||i)+'</button>'}).join(''):'<p class="hint">Aucun chantier en cours.</p>')+'</div>':'')+
   (L&&!L.length?'<p class="rl-alerte">'+esc(n)+' ne voit aucun chantier pour l\'instant : placez-le au planning'+(mode==='choix'?' ou cochez un chantier':'')+'.</p>':'')}
function lierCh(n){var w=$('#rl-chv');if(!w)return;
  function maj(){DR.pers=DR.pers||{};lss('pc-droits',DR);applique();w.innerHTML=blocCh(n);lierCh(n)}
  $$('#rl-chv [data-chm]').forEach(function(b){b.onclick=function(){var v=b.dataset.chm;DR.pers=DR.pers||{};DR.pers[n]={ch:v==='choix'?(Array.isArray(chDe(n))?chDe(n):[]):v};maj();X.toast(n+' voit '+(v==='tous'?'tous les chantiers':v==='siens'?'ses chantiers du planning':'les chantiers que vous choisissez'),'')}});
  $$('#rl-chv [data-chc]').forEach(function(b){b.onclick=function(){var L=(chDe(n)||[]).slice(),i=L.indexOf(b.dataset.chc);if(i>=0)L.splice(i,1);else L.push(b.dataset.chc);DR.pers[n]={ch:L};maj()}})}
/* ---------- accès personnel : créer / envoyer / couper (patron) ---------- */
function ENT(){var a=lsg('pc-vrai-artisan',null)||{};return a.entreprise||''}
function api(chemin,corps){return fetch(SERVICE+chemin,{method:corps?'POST':'GET',headers:corps?{'Content-Type':'application/json',Authorization:'Bearer '+jeton()}:{Authorization:'Bearer '+jeton()},body:corps?JSON.stringify(corps):undefined,cache:'no-store'})
  .then(function(r){return r.json().catch(function(){return {ok:false}}).then(function(x){x._s=r.status;return x})})}
/* Boutons « déjà écrits » (Cyril 7/12) : SMS sur le téléphone, e-mail sur tablette/PC ; l'artisan touche Envoyer. */
function lienSms(tel,txt){return 'sms:'+encodeURIComponent(String(tel||'').replace(/[^\d+]/g,''))+'?&body='+encodeURIComponent(txt)}
function lienMail(mail,sujet,txt){return 'mailto:'+encodeURIComponent(mail||'').replace(/%40/g,'@')+'?subject='+encodeURIComponent(sujet)+'&body='+encodeURIComponent(txt)}
/* 7/12 23h Cyril « des boutons plus jolis, tous de la même taille, avec l'icône qui lui va » : tuiles de l'Espace (rond gris + icône, titre en bas) */
var ICE={sms:'<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16h0a1 1 0 0 1-1-1z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
 mail:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>',
 cop:'<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'};
function icE(k){return '<span class="rl-ic"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICE[k]+'</svg></span>'}
function boutonsEnvoi(tel,mail,sujet,txt,plus){return '<div class="rl-fb rl-env">'+(tel?'<a class="btn go" href="'+lienSms(tel,txt)+'">'+icE('sms')+'<b>Par SMS</b></a>':'')+'<a class="btn'+(tel?'':' go')+'" href="'+lienMail(mail,sujet,txt)+'">'+icE('mail')+'<b>Par e-mail</b></a>'+String(plus||'').replace(/>Copier<\/button>/,'>'+icE('cop')+'<b>Copier</b></button>')+'</div>'}
/* Envoyer un lien personnel (salarié, entreprise invitée, client du chantier) : numéro, lien, SMS/e-mail/Copier, couper. */
function envoyerLien(o){/* o = {titre, sous, qui, expl, corps, tel, couper} */
  if(rfT())return X.xopen(o.titre,o.sous,'<div class="rf-xhd" hidden data-k="Son lien personnel" data-n="7 jours" data-u="" data-s="Une seule fois · vous êtes prévenu quand '+esc(o.qui)+' l\'ouvre"></div>'+(nsL()&&window.NSL?'<form class="rl-tel rl-nsl" id="rl-tel">'+NSL.zone(NSL.grp('',[NSL.champ({b:'Son portable',in:'<input id="rl-teli" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78">'}),NSL.champ({b:'Son e-mail',in:'<input id="rl-maili" type="email" inputmode="email" autocomplete="off" autocapitalize="off" placeholder="prenom@exemple.fr">'})])+'<div class="nsl-p">L\'un ou l\'autre suffit. Il ne voit que ce que vous lui permettez.</div>')+'</form>':'<form class="iv-fm rl-tel" id="rl-tel"><div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Son portable</small><input id="rl-teli" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78"></label><label class="rs-t iv-in"><small>Son e-mail</small><input id="rl-maili" type="email" inputmode="email" autocomplete="off" autocapitalize="off" placeholder="prenom@exemple.fr"></label></div><div class="rs-t rs-b iv-nb"><b>L\'un ou l\'autre suffit</b><small>Il ne voit que ce que vous lui permettez.</small></div></form>')+'<div class="rl-lien" id="rl-lien" hidden></div>','<button class="btn" data-xclose>Fermer</button><button type="submit" form="rl-tel" class="btn go" id="rl-cree">Créer son lien</button>',lienApres(o));
  X.xopen(o.titre,o.sous,o.expl+'<form class="rl-tel" id="rl-tel"><label for="rl-teli">Son portable</label><input id="rl-teli" type="tel" inputmode="tel" autocomplete="off" placeholder="06 12 34 56 78"><label for="rl-maili">Son e-mail</label><input id="rl-maili" type="email" inputmode="email" autocomplete="off" autocapitalize="off" placeholder="prenom@exemple.fr" style="letter-spacing:0;font-size:16px"><button type="submit" class="btn go">Créer son lien</button></form><div class="rl-lien" id="rl-lien" hidden></div>','<button class="btn" data-xclose>Fermer</button>',lienApres(o))}
function lienApres(o){return function(){
    var f=$('#rl-tel'),i=$('#rl-teli'),im=$('#rl-maili'),beau=function(t){return String(t||'').replace(/^\+33/,'0').replace(/\D/g,'').replace(/(\d{2})(?=\d)/g,'$1 ')};
    if(o.tel)i.value=beau(o.tel);
    api('/espace/equipe-acces').then(function(x){var m=(x.membres||[]).filter(o.trouve)[0];if(m&&m.tel&&!i.value)i.value=beau(m.tel);if(m&&m.mail&&!im.value)im.value=m.mail},function(){});
    if(o.mail)im.value=o.mail;
    f.onsubmit=function(e){e.preventDefault();var t=i.value.trim(),ml=im.value.trim();if(ml&&!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(ml)){X.toast('L\'e-mail','Il n\'est pas lisible : vérifiez-le, ou laissez vide.');im.focus();return}if(!t&&!ml){X.toast('Son portable ou son e-mail','Il faut au moins l\'un des deux pour lui envoyer son lien.');i.focus();return}if(t&&t.replace(/\D/g,'').length<10){X.toast('Le numéro de portable','Il faut 10 chiffres, ou laissez vide pour l\'envoyer par e-mail.');i.focus();return}
      var b=$('#rl-lien');b.hidden=false;b.innerHTML='<span>Préparation du lien…</span>';
      api('/espace/equipe-acces',Object.assign({op:'lien'},t?{tel:t}:{},ml?{mail:ml}:{},o.corps)).then(function(x){
      if(!x.ok){b.innerHTML='<span class="ng-err" role="alert">'+esc(x.erreur||'Le service ne répond pas. Réessayez dans un instant.')+'</span>';return}
      f.hidden=true;var rc=$('#rl-cree');if(rc)rc.hidden=true;if(rfT()){var xi=$('#x-in');if(xi)xi.classList.add('rl-fait')}/* 7/12 : l'explication part une fois le lien créé (le message la redit), pour que tout tienne sans défiler sur iPhone SE */var ex=f.previousElementSibling;while(ex){if(ex.matches('p.hint'))ex.hidden=true;ex=ex.previousElementSibling}var qui=esc(o.qui);
      var txt='Bonjour, voici votre accès '+(o.corps.kind?'au chantier « '+(o.chn||'')+' » ':'à l\'Espace ')+'de '+(ENT()||'l\'entreprise')+' : '+x.lien+(x.sms?' (un code vous sera envoyé par SMS à l\'ouverture)':'');
      b.innerHTML='<span>Lien personnel de '+qui+' · valable 7 jours, une seule fois</span><b>'+esc(x.lien)+'</b>'+
        '<small class="rl-sms">'+(x.parMail||x.parSms?'<b style="font-size:inherit;word-break:normal">Déjà envoyé '+(x.parMail&&x.parSms?'par e-mail et par SMS':x.parMail?'par e-mail':'par SMS')+'.</b> ':'')+(x.sms?'Le code partira par SMS au '+esc(x.tel||'')+' quand '+qui+' ouvrira le lien.':'Ce lien ne sert qu\'une fois. Vous serez prévenu dès que '+qui+' l\'aura ouvert.')+(x.parMail&&!x.parSms&&t?' Vous pouvez aussi lui envoyer par SMS :':!x.parMail&&!x.parSms?' Envoyez-le-lui, le message est déjà écrit :':'')+'</small>'+
        boutonsEnvoi(t,ml,'Votre accès'+(ENT()?' '+ENT():''),txt,'<button type="button" class="btn" data-lcp>Copier</button>')+
        (o.couper?'<button type="button" class="btn" data-lcut style="width:100%;margin-top:8px"><svg class="rl-cut" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>Couper son accès</button><div class="rl-cutq" hidden><b>Couper l\'accès de '+qui+' ?</b><small>'+qui+' sera déconnecté de tous ses appareils. Vous pourrez lui renvoyer un lien plus tard.</small><div class="rl-cutb"><button type="button" class="btn" data-lcno>Annuler</button><button type="button" class="btn rl-rouge" data-lcok>Couper</button></div></div>':'');
      $('[data-lcp]',b).onclick=function(){try{navigator.clipboard.writeText(txt).then(function(){X.toast('Lien copié','Collez-le dans un SMS ou un e-mail.')})}catch(e){X.toast('Copie impossible','Appuyez longuement sur le lien.')}};
      /* 7/12 Cyril : double validation avant de couper (la question s'ouvre sur place, Annuler la referme) */
      var cu=$('[data-lcut]',b),cq=$('.rl-cutq',b);if(cu){var cache=function(v){[$('.rl-fb',b),$('.rl-sms',b)].forEach(function(e){if(e)e.hidden=v})};cu.onclick=function(){cu.hidden=true;cache(true);cq.hidden=false};$('[data-lcno]',b).onclick=function(){cq.hidden=true;cache(false);cu.hidden=false};$('[data-lcok]',b).onclick=o.couper}})}}}
function accesPerso(n){var p=pers(n),c=p.g==='dir'?'dir':col(p),qui=esc(n);
  var expl='<p class="hint" style="margin:0 0 10px">'+qui+' reçoit un lien que vous lui envoyez par SMS ou par e-mail. Le lien ne sert qu\'une fois et vous êtes prévenu quand il l\'ouvre. Ensuite son Espace reste ouvert, sans mot de passe. Il ne voit que ce que vous lui permettez dans « Qui voit quoi ».</p>';
  /* 8/12 20h53 Cyril « des informations qui ne servent pas, qui disent les mêmes choses » : l'essentiel en haut, et 2 vraies actions */
  if(!reel()&&rfT())return X.xopen('Accès de '+n,'Démo','<div class="rf-xhd" hidden data-k="En démo" data-n="Rien n\'est envoyé" data-u="" data-s="Au lancement : un lien + un code par SMS, une seule fois"></div>'+qgr([qtu('data-qvvoir="'+esc(n)+'"',FIC.oeil,'Voir son Espace','Comme '+n+' le voit'),qtu('data-qvg="'+col(pers(n))+'"',QIC.g,'Régler ce qu\'il voit','Avec les '+(COLS.filter(function(c){return c[0]===col(pers(n))})[0]||[0,'personnes'])[1].toLowerCase()+'s')]),'<button class="btn" data-xclose>Fermer</button>');
  if(!reel()){X.xopen('Accès de '+n,'Démo',expl+'<div class="rl-lien"><span>Exemple de lien</span><b>proclik.github.io/espace-depart/?acces=…</b></div><p class="hint" style="margin:10px 2px 0">En démo, rien n\'est envoyé. Quand votre Espace est connecté, ce bouton crée le vrai lien.</p>','<button class="btn" data-xclose>Fermer</button>');return}
  envoyerLien({titre:'Accès de '+n,sous:GN[p.g]+' · '+p.r,qui:n,expl:expl,corps:{n:n,col:c},trouve:function(m){return !m.kind&&m.n===n},couper:function(){couper(n)}})}
/* entreprise invitée ou client d'un chantier (chantiers.js) : o = {kind:'ent'|'cli', ch, chn, eid, n, tel} */
function lienInvite(o){var cli=o.kind==='cli';
  envoyerLien({titre:'Lien de '+o.n,sous:'Chantier '+(o.chn||''),qui:o.n,chn:o.chn,tel:o.tel,mail:o.mail,
    expl:'<p class="hint" style="margin:0 0 10px">'+esc(o.n)+' reçoit un lien pour '+(cli?'suivre son chantier':'ce chantier seulement')+'. Le lien ne sert qu\'une fois et vous êtes prévenu quand il l\'ouvre. '+(cli?'Il voit l\'avancement, les réserves et parle avec vous.':'Il voit ses jours, le plan, la conversation et ses réserves, jamais vos prix.')+'</p>',
    corps:{kind:o.kind,ch:o.ch,eid:o.eid||'',n:o.n},trouve:function(m){return m.kind===o.kind&&m.ch===o.ch&&(cli||m.eid===o.eid)},
    couper:function(){couperInvite(o);X.xclose()}})}
function couperInvite(o){if(!reel())return;api('/espace/equipe-acces',{op:'couper',kind:o.kind,ch:o.ch,eid:o.eid||''}).then(function(){},function(){})}
/* code que le SMS n'a pas pu porter, dans la fiche d'un invité */
function codeInvite(o,el){if(!reel()||!el)return;api('/espace/equipe-acces').then(function(x){var m=(x.membres||[]).filter(function(m){return m.kind===o.kind&&m.ch===o.ch&&(o.kind==='cli'||m.eid===o.eid)})[0];
  if(!m||!m.code||el.querySelector('.rl-cdv'))return;el.insertAdjacentHTML('afterbegin','<div class="rl-cdv"><span>Code à donner à '+esc(o.n)+'</span><b>'+m.code.slice(0,3)+' '+m.code.slice(3)+'</b><small>Valable 10 minutes. Envoyez-le, ou dites-le de vive voix.</small>'+boutonsEnvoi(m.tel,m.mail||'','Votre code',m.code+' est votre code pour ouvrir l\'Espace'+(ENT()?' '+ENT():'')+'. Ne le donnez à personne.')+'</div>')},function(){})}
function reel(){return !!(SERVICE&&jeton()&&!MB)}
function couper(n){api('/espace/equipe-acces',{op:'couper',n:n}).then(function(x){X.xclose();X.toast(x.ok?'Accès coupé':'Pas d\'accès à couper',x.ok?n+' est déconnecté de tous ses appareils.':esc(x.erreur||''))})}
/* fiche (patron) : le code que le SMS n'a pas pu porter, à donner de vive voix */
function codeDansFiche(n){if(MB||!SERVICE||!jeton())return;api('/espace/equipe-acces').then(function(x){var m=(x.membres||[]).filter(function(m){return !m.kind&&m.n===n})[0],f=$('#x-in .rl-fi');
  if(!m||!m.code||!f||$('#x-in .rl-cdv'))return;f.insertAdjacentHTML('beforebegin','<div class="rl-cdv"><span>Code à donner à '+esc(n)+'</span><b>'+m.code.slice(0,3)+' '+m.code.slice(3)+'</b><small>Valable 10 minutes. Envoyez-le, ou dites-le de vive voix.</small>'+boutonsEnvoi(m.tel,m.mail||'','Votre code',m.code+' est votre code pour ouvrir l\'Espace'+(ENT()?' '+ENT():'')+'. Ne le donnez à personne.')+'</div>')},function(){})}

/* ---------- écran « Tapez le code reçu par SMS » (salarié) ---------- */
var cd=null;
function ecranCode(o){/* o = {tel, envoye, n, envoyer(): Promise, valider(code): Promise} */
  if(!cd){cd=d.createElement('div');cd.id='rl-code';cd.setAttribute('role','dialog');cd.setAttribute('aria-modal','true');d.body.appendChild(cd)}
  function msg(x){return x.envoye?'Nous venons d\'envoyer un code à 6 chiffres '+(x.parSms===false&&x.parMail?'par e-mail'+(x.mail?' à <b>'+esc(x.mail)+'</b>':''):'par SMS'+(x.tel?' au <b>'+esc(x.tel)+'</b>':''))+'.':'Votre patron vient de recevoir votre code : il vous l\'envoie par SMS ou par e-mail.'}
  cd.innerHTML='<div class="rl-cin"><span class="rl-clogo">'+ic('cle')+'</span><h1>'+(o.n?'Bonjour '+esc(o.n):'Votre code')+'</h1><p id="rl-cm">'+msg(o)+'</p>'+
    '<form id="rl-cf"><label for="rl-ci">Code reçu</label><input id="rl-ci" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]*" maxlength="7" placeholder="••• •••"><p id="rl-ce" role="alert"></p>'+
    '<button type="submit" class="btn go">Ouvrir mon Espace</button></form><button type="button" class="rl-cre" id="rl-cr">Renvoyer un code</button>'+
    '<p class="hint">C\'est pour vérifier que c\'est bien vous. Ensuite votre Espace reste ouvert'+(o.confirmer?' ; le code est redemandé seulement après 15 jours sans l\'ouvrir.':'.')+'</p></div>';
  html.classList.add('rl-codeon');var i=$('#rl-ci',cd),e=$('#rl-ce',cd),en=0;setTimeout(function(){i.focus()},300);
  function go(){var v=i.value.replace(/\D/g,'');if(v.length!==6){e.textContent='Le code a 6 chiffres.';return}if(en)return;en=1;e.textContent='';
    o.valider(v).then(function(x){en=0;if(x&&x.ok)return;e.textContent=(x&&x.erreur)||'Ce code ne passe pas.';i.select()},function(){en=0;e.textContent='Pas de réseau pour l\'instant : réessayez dans un moment.'})}
  i.oninput=function(){var v=i.value.replace(/\D/g,'').slice(0,6);i.value=v.length>3?v.slice(0,3)+' '+v.slice(3):v;if(v.length===6)go()};
  $('#rl-cf',cd).onsubmit=function(ev){ev.preventDefault();go()};
  $('#rl-cr',cd).onclick=function(){e.textContent='';o.envoyer().then(function(x){if(!x)return;$('#rl-cm',cd).innerHTML=x.attendre?'Un code vient de partir : attendez quelques secondes avant d\'en demander un autre.':msg(x)},function(){e.textContent='Pas de réseau pour l\'instant.'})}}
function postJ(chemin,corps,bearer){return fetch(SERVICE+chemin,{method:'POST',headers:bearer?{'Content-Type':'application/json',Authorization:'Bearer '+jeton()}:{'Content-Type':'application/json'},body:JSON.stringify(corps||{})}).then(function(r){return r.json().catch(function(){return {ok:false}})})}
/* le lien ouvert sur le téléphone du salarié : 1) un code part par SMS ; 2) le code tapé ouvre son Espace */
var ACC=/[?&]acces=([a-z0-9-]{1,30}\.[A-Za-z0-9_-]{10,})/.exec(location.search);
function propre(){try{history.replaceState(null,'',location.pathname+location.hash)}catch(e){}}
function finLien(m){lss('pc-membre-fin',m);propre();location.reload()}
if(ACC&&SERVICE){var envoyerL=function(){return postJ('/espace/acces',{code:ACC[1]})};
  var ouvreM=function(y){lss('pc-membre',y.membre);lss('pc-vrai-artisan',y.artisan);lss('pc-role',{qui:y.membre.n});lss('pc-vrai-jeton',y.jeton);propre();setTimeout(function(){location.reload()},300)};
  envoyerL().then(function(x){if(x&&x.ok&&x.jeton&&x.membre)return ouvreM(x);/* sans l'option SMS : le lien suffit (7/12) */
    if(!x||!x.ok||x.etape!=='code')return finLien((x&&x.erreur)||'Ce lien n\'est plus valable.');
    ecranCode({n:x.n,tel:x.tel,envoye:x.envoye,envoyer:envoyerL,valider:function(v){return postJ('/espace/acces',{code:ACC[1],otp:v}).then(function(y){
      if(y&&y.ok){lss('pc-membre',y.membre);lss('pc-vrai-artisan',y.artisan);lss('pc-role',{qui:y.membre.n});lss('pc-vrai-jeton',y.jeton);propre();setTimeout(function(){location.reload()},300)}
      else if(y&&!y.code)finLien(y.erreur||'Ce lien n\'est plus valable.');return y})}})},
  function(){finLien('Pas de réseau pour l\'instant : rouvrez le lien dans un moment.')})}
/* lien refusé, accès coupé ou expiré : on le dit simplement */
var FIN=lsg('pc-membre-fin',null);if(FIN){lss('pc-membre-fin',null);setTimeout(function(){X.xopen('Votre accès','',
  '<p style="margin:0">'+esc(FIN)+'</p><p class="hint" style="margin:10px 0 0">Demandez un nouveau lien à votre patron : il l\'envoie en deux touchers.</p>','<button class="btn go" data-xclose>D\'accord</button>')},600)}
/* au démarrage : droits à jour ; code redemandé après 15 jours sans usage ; ou accès coupé */
if(MB&&SERVICE)api('/espace/moi').then(function(x){
  if(x._s===401&&x.confirmer){var env1=function(){return postJ('/espace/acces/renvoyer',{},true)};
    env1().then(function(y){ecranCode({n:MB.n,tel:y.tel||x.tel,envoye:!!y.envoye,confirmer:1,envoyer:env1,valider:function(v){return postJ('/espace/acces/confirmer',{otp:v},true).then(function(z){if(z&&z.ok)setTimeout(function(){location.reload()},300);return z})}})});return}
  if(x._s===401){['pc-membre','pc-vrai-jeton','pc-vrai-liste','pc-role'].forEach(function(k){lss(k,null)});lss('pc-membre-fin','Votre accès a été coupé ou n\'est plus valable.');location.reload();return}
  if(x.ok&&x.membre){MB.col=x.membre.col;MB.droits=x.membre.droits;lss('pc-membre',MB);applique()}},function(){});
window.PCACCES={boutonsEnvoi:boutonsEnvoi,envoyer:accesPerso,couper:couper,ecranCode:ecranCode,reel:reel,lienInvite:lienInvite,couperInvite:couperInvite,codeInvite:codeInvite};
window.PCPERS={fiche:fiche,droit:droit,peut:peut,moi:function(){return moi()}};
/* un prénom touché n'importe où (data-pers) ouvre sa fiche */
d.addEventListener('click',function(e){var b=e.target.closest('[data-pers]');if(!b)return;e.preventDefault();e.stopPropagation();fiche(b.dataset.pers)},true);

/* ---------- « Où êtes-vous ? » (pour tout le monde) ---------- */
/* 26/11 (Cyril) : une petite icône par endroit */
var OUI={chantier:'<path d="M3 17.5h18"/><path d="M5 17.5V15a7 7 0 0 1 14 0v2.5"/><path d="M10 8.3V6h4v2.3"/><path d="M12 8.5v3.5"/>',
 route:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>',
 depot:'<path d="M3 20V9l9-5 9 5v11"/><path d="M7 20v-7h10v7M7 16.5h10"/>',
 client:'<path d="M4 11l8-6 8 6v9H4z"/><path d="M10 20v-5h4v5"/>',
 four:'<path d="M4 9l1.5-4h13L20 9z"/><path d="M4 9v1.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0V9"/><path d="M5.5 13v7h13v-7"/>',
 bureau:'<rect x="4.5" y="5" width="15" height="10" rx="1.5"/><path d="M3 19h18M10 15v4M14 15v4"/>'};
function ouHTML(n,court){var o=Q.ouSuis(n);
  return '<div class="rl-ou'+(court?' court':'')+'"><b class="rl-ot">'+ic('pin')+'Où êtes-vous ?</b><div class="tr-chips">'+Object.keys(Q.OU).map(function(k){return '<button type="button" data-ou="'+k+'" aria-pressed="'+(!!o&&o.v===k)+'">'+(OUI[k]?'<svg class="tri ouic" viewBox="0 0 24 24" aria-hidden="true">'+OUI[k]+'</svg>':'')+'<span>'+(court?Q.OU[k].replace(/ \(devis\)$/,''):Q.OU[k])+'</span></button>'}).join('')+'</div>'+
    (court?(o?'<p class="tr-h">Toute l\'équipe voit « '+Q.OU[o.v]+' » depuis '+o.h+'.</p>':''):'<p class="tr-h">'+(o?'Toute l\'équipe voit « '+Q.OU[o.v]+' » depuis '+o.h+'.':'Un toucher suffit : chacun sait qui est où. Ce n\'est pas un pointage.')+'</p>')+'</div>'}
var ouA=d.createElement('div');ouA.id='rl-oua';
/* l'Accueil est dessiné dans #f2acc (accueil-forme.js) : on pose la carte juste sous la case « Que voulez-vous faire ? » */
function placer(){var f=$('#f2acc')||$('#v-accueil');if(!f)return;
  /* 26/11 : l'Accueil se personnalise (accueil-forme.js) ; la carte va dans sa place, et nulle part si le bloc est caché */
  if($('#f2acc')){var sl=$('#f2-slot-ouetes');if(sl){if(ouA.parentNode!==sl)sl.appendChild(ouA);ouH()}else if(ouA.parentNode)ouA.parentNode.removeChild(ouA);
    $$('h1,h2',f).forEach(function(h){var m=/^Bonjour (.+)$/.exec(h.textContent.trim());if(m&&m[1]!==moi().n&&(m[1]===PATRON||PERS.some(function(p){return p.n===m[1]})))h.textContent='Bonjour '+moi().n});return}
  /* « Bonjour Julien » devient le prénom de la personne qui regarde */
  $$('h1,h2',f).forEach(function(h){var m=/^Bonjour (.+)$/.exec(h.textContent.trim());if(m&&m[1]!==moi().n&&(m[1]===PATRON||PERS.some(function(p){return p.n===m[1]})))h.textContent='Bonjour '+moi().n});
  /* juste avant « Le point de la journée », dans le même bloc que la case « Que voulez-vous faire ? » */
  var t=[].slice.call(f.querySelectorAll('*')).filter(function(x){return !ouA.contains(x)&&x.children.length<4&&/Le point de la journée/.test(x.textContent)}).pop();
  while(t&&t.parentNode&&t.parentNode!==f&&!/Que voulez-vous faire/.test(t.parentNode.textContent))t=t.parentNode;
  if(t&&t.parentNode){if(ouA.nextElementSibling!==t)t.parentNode.insertBefore(ouA,t)}else if(ouA.parentNode!==f)f.appendChild(ouA)}
placer();(function(){var f=$('#f2acc');if(f&&window.MutationObserver)new MutationObserver(function(){var sl=$('#f2-slot-ouetes');if(sl?ouA.parentNode!==sl:!!ouA.parentNode)placer()}).observe(f,{childList:true,subtree:true})})();
ouA.addEventListener('click',function(e){var b=e.target.closest('[data-ou]');if(b)Q.setOu(R.qui,b.dataset.ou)});
/* l'Admin peut retirer le bloc de l'Accueil (fiche du client : menus.ouetes=false), par ex. pour quelqu'un qui travaille seul */
function ouOff(){try{var k=sessionStorage.getItem('pc-apercu')==='1'?sessionStorage.getItem('ap:pc-vrai-artisan'):localStorage.getItem('pc-vrai-artisan');var a=JSON.parse(k)||{};return !!(a.menus&&a.menus.ouetes===false)}catch(e){return false}}
window.PCOU={dispo:function(){return moi().g!=='ter'&&!ouOff()}};
/* 26/11 : la hauteur de la carte est retenue sur l'appareil ; l'Accueil lui garde exactement cette place à l'ouverture (rien ne bouge) */
function ouH(){requestAnimationFrame(function(){var h=ouA.isConnected?ouA.offsetHeight:0;if(h>40)try{localStorage.setItem('pc-oua-h',String(Math.round(h)))}catch(e){}})}
function rendOuA(){if(moi().g==='ter'||ouOff()){ouA.innerHTML='';return}ouA.innerHTML='<div class="card rl-ouc">'+ouHTML(R.qui,true)+'</div>';var c=ouA.querySelector('[aria-pressed="true"]');if(c&&c.parentNode.scrollWidth>c.parentNode.clientWidth)setTimeout(function(){c.parentNode.scrollLeft=Math.max(0,c.offsetLeft-20)},0);ouH()}

/* ---------- icônes ---------- */
var IC={
 pin:'<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
 tel:'<path d="M6.5 4h3l1.5 4-2 1.2a10 10 0 0 0 5.8 5.8L16 13l4 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
 cad:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 cado:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>',
 cal:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 ph:'<rect x="3.5" y="6" width="17" height="13" rx="2"/><circle cx="12" cy="12.5" r="3.2"/><path d="M9 6l1.5-2h3L15 6"/>',
 gens:'<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><path d="M16 5.5a3 3 0 0 1 0 5.5M17.5 19a5 5 0 0 0-2-4"/>',
 cle:'<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21M18 12v3M15 12v2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>'};
function ic(n){return '<svg class="tri" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'}
function cap(t){return String(t).replace(/^./,function(x){return x.toUpperCase()})}

/* ---------- bandeau « vous voyez l'Espace comme… » ---------- */
var band=d.createElement('div');band.id='rl-band';band.hidden=true;
var app=$('.app');if(app)app.insertBefore(band,app.firstChild);
band.addEventListener('click',function(e){if(e.target.closest('[data-rlx]'))return choisir();if(e.target.closest('[data-rlback]')){R.full=false;garde();applique()}});

/* ---------- l'Espace Terrain ---------- */
var tr=d.createElement('div');tr.id='terrain';tr.hidden=true;d.body.appendChild(tr);
function infosCh(c){var o=(X.D||{})[c.dos]||{};return {adr:/\[/.test(o.adr||'')?(o.v||c.v):(o.adr||c.v),contact:o.contact||c.n,tel:o.tel||''}}
function heures(id,k){var c=(X.CH||{})[id],e=(X.EV||[]).filter(function(e){var x=e.x||{};return e.k==='run'&&e.d===k&&(x.ch===id||(id==='alpes'&&x.ch===1)||(c&&String(e.t||'').indexOf(c.n)>-1))})[0];
  return e?e.s.replace(':','h')+' – '+e.e.replace(':','h'):'8h00 – 17h00'}
function nomT(n){return '<button type="button" class="rl-nm" data-pers="'+esc(n)+'">'+esc(n)+'</button>'}
function plusDroits(){return ['prix','fact','chiffres','achats','reglages'].filter(peut)}
function rendTer(){var P=moi(),n=P.n,T=Q.iso(Q.auj()),v=Q.pGet(T,n),c=(X.CH||{})[v],h='';
  h+=MB?'<div class="tr-band"><span>Espace de <b>'+esc(n)+'</b>'+(ENT()?' · '+esc(ENT()):'')+'</span></div>':'<div class="tr-band"><span>Démo · Espace de <b>'+n+'</b> ('+P.r+')</span><button type="button" data-rlx>Changer</button></div>';
  h+='<div class="tr-in"><div class="tr-top rl-tph">'+(Q.ini?'<button type="button" class="rl-maph" data-maph aria-label="Ma photo"><span class="eqa" style="background:'+(Q.photo(n)?'none':'var(--n1-nuit,#262628)')+'">'+Q.ini(n)+'</span><em>'+(Q.photo(n)?'Changer':'Ma photo')+'</em></button>':'')+'<span><small>'+cap(Q.jourLong(T))+'</small><h1>Bonjour '+n+'</h1></span></div>';
  h+='<section class="tr-c">'+ouHTML(n)+'</section>';
  h+='<h3 class="tr-t">Aujourd\'hui</h3>';
  if(c){var t=Q.pTaches(T,n),avec=Q.pQui(v,T).filter(function(p){return p.n!==n}).map(function(p){return p.n}),I=infosCh(c),chef=Q.EQ[0]&&n===Q.EQ[0].n?null:Q.EQ[0].n,notes=(c.notes||[]).slice(-2),ph=(c.ph||[]),cad=cadOuvert(v);
    h+='<section class="tr-c tr-auj" style="--cc:'+Q.couleur(v)+'"><div class="tr-ch"><i></i><span><b>'+esc(c.n)+'</b><small>'+esc(I.adr)+' · '+heures(v,T)+'</small></span></div>'+
      '<div class="tr-l"><span>À faire</span><b>'+(t.length?esc(t.join(', ')):'Voir avec le chef')+'</b></div>'+
      '<div class="tr-l"><span>Avec</span><b>'+(avec.length?avec.map(nomT).join(', '):'Seul')+'</b></div>'+
      '<div class="tr-l"><span>Sur place</span><b>'+esc(I.contact)+(I.tel&&peut('clients')?'<small>'+esc(I.tel)+'</small>':'')+'</b></div>'+
      '<div class="tr-b"><button type="button" class="btn go" data-tri="'+esc(I.adr)+'">Itinéraire</button>'+(chef?'<button type="button" class="btn" data-pers="'+chef+'">'+ic('tel')+chef+'</button>':'<button type="button" class="btn" data-pers="'+PATRON+'">'+ic('tel')+PATRON+'</button>')+'</div></section>';
    if(notes.length)h+='<section class="tr-c"><h2>À savoir</h2>'+notes.map(function(x){return '<p class="tr-n">'+esc(String(x[1]).replace(/^🎙\s*/,''))+'<small>'+esc(x[0])+'</small></p>'}).join('')+'</section>';
    if(peut('materiel'))h+='<section class="tr-c tr-li">'+PCLISTE.html(v)+'</section>';
    if(peut('plan_lire'))h+='<section class="tr-c"><h2>'+ic(cad?'cado':'cad')+'Plan du chantier <em class="'+(cad?'ouv':'')+'">'+(cad?'Ouvert par '+esc(cad.by):'Lecture seule')+'</em></h2><button type="button" class="tr-plan pcplan" data-trp aria-label="Voir le plan en grand">'+(window.PC_PLAN_MINI||'')+'</button>'+
      (peut('plan')?'<button type="button" class="btn'+(cad?'':' go')+'" data-cad="'+v+'" style="width:100%;margin-top:10px">'+ic(cad?'cad':'cado')+(cad?'Refermer le cadenas':'Ouvrir le cadenas pour modifier')+'</button>':'')+
      '<p class="tr-h">'+(cad?'Le plan peut être modifié aujourd\'hui. Pensez à refermer.':'Vous pouvez regarder et zoomer. '+(peut('plan')?'Vous seul pouvez ouvrir le cadenas.':'Seul le chef peut ouvrir le cadenas.'))+'</p></section>';
    if(ph.length)h+='<section class="tr-c"><h2>'+ic('ph')+'Photos du chantier</h2><div class="tr-ph">'+ph.map(function(x){return '<span class="tr-pi"><i>'+ic('ph')+'</i><b>'+esc(x[0])+'</b></span>'}).join('')+'</div><button type="button" class="btn" data-trph style="width:100%;margin-top:10px">'+ic('ph')+'Ajouter une photo</button></section>';
  }else{h+='<section class="tr-c tr-rien"><b>'+(v?Q.nomCase(v):'Rien de prévu pour l\'instant')+'</b><small>'+(v&&Q.ABS[v]?'Bon repos !':v==='bureau'?'Au bureau toute la journée.':'Votre patron vous préviendra.')+'</small></section>'}
  /* le planning de toute l'équipe, si la Direction l'a permis */
  if(peut('equipe')||peut('quiou')){h+='<h3 class="tr-t">'+(peut('equipe')?'L\'équipe aujourd\'hui':'Qui est où')+'</h3><section class="tr-c tr-js">'+PERS.filter(function(p){return p.n!==n}).map(function(p){var w=Q.pGet(T,p.n),cc=(X.CH||{})[w],o=Q.ouSuis(p.n);
      var lieu=peut('equipe')?(cc?cc.n:p.g==='ter'?Q.nomCase(w):GN[p.g]):(o?Q.OU[o.v]:'Pas encore dit');
      return '<div class="tr-j" style="'+(cc&&peut('equipe')?'--cc:'+Q.couleur(w):'')+'"><span class="tr-d">'+nomT(p.n)+'</span><span class="tr-w"><b>'+esc(lieu)+'</b>'+(o&&peut('equipe')?'<small>'+Q.OU[o.v]+' · '+o.h+'</small>':'')+'</span></div>'}).join('')+'</section>'}
  /* prochains jours */
  var J=[],x=Q.plus(Q.auj(),1);while(J.length<5){if(x.getDay()%6)J.push(Q.iso(x));x=Q.plus(x,1)}
  h+='<h3 class="tr-t">Mes prochains jours</h3><section class="tr-c tr-js">'+J.map(function(k){var w=Q.pGet(k,n),cc=(X.CH||{})[w],tt=Q.pTaches(k,n);
    return '<div class="tr-j'+(cc?'':' gris')+'" style="'+(cc?'--cc:'+Q.couleur(w):'')+'"><span class="tr-d">'+cap(Q.relatif(k))+'</span><span class="tr-w"><b>'+esc(cc?cc.n:Q.nomCase(w))+'</b>'+(cc?'<small>'+esc(cc.v||'')+(tt.length?' · '+esc(tt.join(', ').toLowerCase()):'')+'</small>':'')+'</span></div>'}).join('')+'</section>';
  /* heures en plus, si la Direction l'a permis (personne autorisée) */
  if(peut('hs'))h+='<section class="tr-c"><button type="button" class="btn" data-trhs style="width:100%">'+ic('gens')+'Ajouter des heures en plus à l\'équipe</button></section>';
  /* absences */
  var A=Q.absences().filter(function(a){return a.qui===n}).reverse();
  h+='<h3 class="tr-t">Absences et congés</h3><section class="tr-c"><button type="button" class="btn go" data-tra style="width:100%">'+ic('cal')+'Demander une absence</button>'+
    (A.length?A.map(function(a){return '<div class="tr-a"><span><b>'+Q.ABS[a.ty]+'</b><small>'+(a.du===a.au?Q.jourLong(a.du):'du '+Q.jourLong(a.du)+' au '+Q.jourLong(a.au))+'</small></span><em class="st-'+a.st+'">'+(a.st==='ok'?'Accepté ✓':a.st==='non'?'Refusé':'En attente')+'</em></div>'}).join(''):'<p class="tr-h">Malade, congé, rendez-vous : votre patron reçoit la demande et vous répond ici.</p>')+'</section>';
  var PD=plusDroits();
  if(PD.length)h+='<section class="tr-c"><button type="button" class="btn" data-trfull style="width:100%">'+ic('cle')+'Ouvrir le reste de l\'Espace</button><p class="tr-h">La Direction vous a donné accès à : '+PD.map(function(k){return DROITS.filter(function(x){return x[0]===k})[0][1].toLowerCase()}).join(', ')+'.</p></section>';
  h+='<p class="tr-pied">Ce que '+n+' voit, c\'est la Direction qui le décide (menu ☰ › Qui voit quoi).</p></div>';
  tr.innerHTML=h;PCLISTE.lier($('#ch-liste',tr),v,rendTer)}
function demande(){var T=Q.iso(Q.auj()),ty='malade';
  if(rfT())return X.xopen('Demander une absence',moi().n,'<div class="iv-fm"><div class="iv-4 rs-q" id="tr-ty" role="radiogroup" aria-label="C\'est pour">'+Object.keys(Q.ABS).map(function(k){return '<button type="button" class="rs-t" role="radio" data-ty="'+k+'" aria-checked="'+(k===ty)+'"><small>C\'est</small><b>'+esc(Q.ABS[k])+'</b></button>'}).join('')+'</div>'+
    '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Du</small><input type="date" id="tr-du" value="'+T+'"></label><label class="rs-t iv-in"><small>Au</small><input type="date" id="tr-au" value="'+T+'"></label></div>'+
    '<label class="rs-t iv-in"><small>Un mot pour le patron (facultatif)</small><input type="text" id="tr-mo" placeholder="Ex. : rendez-vous à 10 h"></label></div>',
    '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="tr-env">Envoyer la demande</button>',absLie);
  X.xopen('Demander une absence',moi().n,'<div class="tr-f"><p class="tr-q">C\'est pour…</p><div class="tr-chips" id="tr-ty">'+Object.keys(Q.ABS).map(function(k){return '<button type="button" data-ty="'+k+'" aria-pressed="'+(k===ty)+'">'+Q.ABS[k]+'</button>'}).join('')+'</div>'+
    '<div class="tr-dd"><label>Du<input type="date" id="tr-du" value="'+T+'"></label><label>Au<input type="date" id="tr-au" value="'+T+'"></label></div>'+
    '<label class="tr-mo">Un mot pour le patron <small>(facultatif)</small><input type="text" id="tr-mo" placeholder="Ex. : rendez-vous médical à 10 h"></label></div>',
    '<button class="btn go" id="tr-env" style="width:100%">Envoyer la demande</button>',absLie);
  function absLie(){
      $$('#tr-ty [data-ty]').forEach(function(b){b.onclick=function(){ty=b.dataset.ty;$$('#tr-ty [data-ty]').forEach(function(y){y.setAttribute(y.getAttribute('role')==='radio'?'aria-checked':'aria-pressed',String(y===b))})}});
      $('#tr-env').onclick=function(){var du=$('#tr-du').value,au=$('#tr-au').value;if(!du)return;if(!au||au<du)au=du;
        Q.demanderAbs({qui:moi().n,ty:ty,du:du,au:au,mo:$('#tr-mo').value.trim()});X.xclose();X.toast('Demande envoyée','Votre patron la voit dans son planning. Réponse ici.')}}}
tr.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.closest('#ch-liste'))return;
  if(b.dataset.rlx!=null)return choisir();
  if(b.dataset.maph!=null&&Q.fenPhoto)return Q.fenPhoto(moi().n,true);
  if(b.dataset.ou){Q.setOu(moi().n,b.dataset.ou);return}
  if(b.dataset.tri!=null){if(b.dataset.tri&&window.PCGPS)return PCGPS.ouvrir(b.dataset.tri);return X.toast('Itinéraire','L\'adresse du chantier n\'est pas encore notée.')}
  if(b.dataset.trp!=null)return X.xopen('Plan du chantier',cadOuvert(Q.pGet(Q.iso(Q.auj()),moi().n))?'Cadenas ouvert':'Lecture seule','<div class="tr-plan grand pcplan">'+(window.PC_PLAN_MINI||'')+'</div>','');
  if(b.dataset.cad){var ch=b.dataset.cad;if(cadOuvert(ch))delete CAD[ch];else CAD[ch]={by:moi().n,d:Q.iso(Q.auj())};lss('pc-cad',CAD);rendTer();X.toast(cadOuvert(ch)?'Cadenas ouvert':'Cadenas refermé',cadOuvert(ch)?'Le plan peut être modifié. Les autres le voient.':'Le plan est de nouveau en lecture seule.');return}
  if(b.dataset.trph!=null)return X.toast('Photo','La photo part dans le chantier, le patron la voit (démo).');
  if(b.dataset.trhs!=null){if(window.PCJR&&PCJR.heuresSup)PCJR.heuresSup(Q.iso(Q.auj()));return}
  if(b.dataset.trfull!=null){R.full=true;garde();applique();return}
  if(b.dataset.tra!=null)return demande()});
Q.ecoute(function(){if(!tr.hidden)rendTer();rendOuA()});d.addEventListener('pc-menus',function(){rendOuA();if(window.PCF2Rendre)PCF2Rendre()});

/* ---------- appliquer : qui je suis, ce que je vois ---------- */
var VUE_DROIT={devis:'prix',predevis:'prix',produits:'prix',factures:'fact',depenses:'achats',prix:'achats',clients:'clients',reseaux:'reglages'};
function interdit(v){var k=VUE_DROIT[v];return k&&!peut(k)}
function applique(){var p=moi(),ter=p.g==='ter'&&!R.full;
  html.classList.toggle('role-ter',ter);html.classList.toggle('role-lim',p.g!=='dir');
  DROITS.forEach(function(x){html.classList.toggle('no-'+x[0],!peut(x[0]))});
  tr.hidden=!ter;if(ter){rendTer();tr.scrollTop=0}
  band.hidden=p.g==='dir'||ter;
  band.innerHTML=p.g==='dir'||ter?'':MB?'<span>Espace de <b>'+esc(p.n)+'</b> ('+GN[p.g]+')'+(ENT()?' · '+esc(ENT()):'')+'</span>'+(p.g==='ter'?'<button type="button" data-rlback>Mon Espace</button>':''):'<span>Démo · Espace de <b>'+p.n+'</b> ('+GN[p.g]+') : ce que la Direction lui permet</span>'+(p.g==='ter'?'<button type="button" data-rlback>Mon Espace</button>':'')+'<button type="button" data-rlx>Changer</button>';
  rendOuA();
  /* écran interdit ouvert ? retour à l'Accueil */
  var vis=$$('.view').filter(function(s){return !s.hidden})[0];if(vis&&interdit(vis.id.slice(2))&&X.go)X.go('accueil')}
/* garde : on ne peut pas ouvrir un écran que la Direction n'a pas permis */
d.addEventListener('click',function(e){var b=e.target.closest('[data-v],[data-pb]');if(!b)return;var v=b.dataset.v||b.dataset.pb;
  if(interdit(v)){e.preventDefault();e.stopPropagation();X.toast('Réservé','La Direction ne vous a pas donné accès à cet écran.')}},true);

/* ---------- menu ☰ ---------- */
var GARDER=['rl-m','rl-qv','m-simple','rg-aides','rg-barre','m-net','m-welcome','m-inst','rg-help','rg-pb'];
function filtreMenu(){var c=$('#x-in .card.menu');if(!c)return;
  if(!MB&&!$('#rl-m')){var b=d.createElement('button');b.id='rl-m';b.type='button';b.innerHTML='<span class="av">'+ic('gens')+'</span><span class="tx"><b>Voir l\'Espace comme…</b><small>Démo : un patron, le bureau ou un salarié · maintenant : '+moi().n+'</small></span><span class="go">›</span>';
    c.insertBefore(b,c.firstChild);b.onclick=function(){choisir()}}
  if(!MB&&moi().g==='dir'&&!$('#rl-qv')){var q=d.createElement('button');q.id='rl-qv';q.type='button';q.innerHTML='<span class="av">'+ic('cle')+'</span><span class="tx"><b>Qui voit quoi</b><small>Vous décidez ce que voient le bureau et chaque salarié</small></span><span class="go">›</span>';
    var rm=$('#rl-m');if(rm&&rm.parentNode)rm.parentNode.insertBefore(q,rm.nextSibling);else c.insertBefore(q,c.firstChild?c.firstChild.nextSibling:null);q.onclick=function(){quiVoit()}}
  if(!peut('reglages')){$$('#x-in .card.menu > *').forEach(function(x){if(GARDER.indexOf(x.id)<0)x.hidden=true});$$('#x-in .xsec, #x-in .rg-beta ~ .card:not(.menu)').forEach(function(s){s.hidden=true});
    if(!$('#rl-note')){var n=d.createElement('p');n.id='rl-note';n.className='hint';n.style.margin='10px 2px 0';n.textContent='Les réglages et les options de l\'entreprise sont réservés à la Direction.';c.after(n)}}}
var menu=$('#menu');
if(menu)menu.addEventListener('click',function(){[0,120,400].forEach(function(t){setTimeout(filtreMenu,t)})});

var st=d.createElement('style');
st.textContent=
 'html.role-ter{overflow:hidden}html.role-ter body>*:not(#terrain):not(#rl-code):not(#xscrim):not(#xsheet):not(#toast):not(#vscrim):not(#vsheet):not(script):not(style):not(link):not(svg){display:none!important}'+
 'html.no-prix [data-v="devis"],html.no-prix [data-pb="devis"],html.no-prix [data-v="predevis"],html.no-prix [data-pb="predevis"],html.no-prix [data-v="produits"],html.no-prix [data-pb="produits"],html.no-fact [data-v="factures"],html.no-fact [data-pb="factures"],'+
 'html.no-achats [data-v="depenses"],html.no-achats [data-pb="depenses"],html.no-achats [data-v="prix"],html.no-achats [data-pb="prix"],html.no-clients [data-v="clients"],html.no-clients [data-pb="clients"],html.no-reglages [data-pb="reglages"],html.no-reglages [data-v="reseaux"]{display:none!important}'+
 '#terrain{position:fixed;inset:0;z-index:33;overflow-y:auto;-webkit-overflow-scrolling:touch;background:var(--bg);color:var(--fg)}'+
 'svg.tri{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}'+
 '.rl-acc-b{display:flex;align-items:center;gap:12px;width:100%;margin-top:12px;padding:12px 14px;border-radius:16px;background:var(--bg);box-shadow:var(--n1-pk);text-align:left;color:var(--fg);min-height:56px}.rl-acc-b .tx{flex:1;min-width:0}.rl-acc-b b{display:block;font-size:15px}.rl-acc-b small{display:block;font-size:12.5px;color:var(--muted)}.rl-acc-b .av svg{width:20px;height:20px}'+
 '.rl-lien{display:grid;gap:6px;padding:12px 14px;border-radius:14px;background:var(--teinte,rgba(0,0,0,.05))}.rl-lien span{font-size:12.5px;color:var(--muted);font-weight:600}.rl-lien b{font-size:13.5px;word-break:break-all}.rl-fb a{text-decoration:none;display:flex;align-items:center;justify-content:center}'+
 '.rl-tel{display:grid;gap:8px;margin:0 0 4px}.rl-tel label{font-size:13px;font-weight:700;color:var(--muted)}.rl-tel input{min-height:50px;border-radius:14px;padding:0 14px;font:600 18px var(--f,inherit);letter-spacing:.04em}.rl-tel[hidden]{display:none}'+
 '.rl-sms{display:block;font-size:12.5px;color:var(--fg);line-height:1.4}'+
 '.rl-cdv{display:grid;gap:2px;margin:0 0 12px;padding:12px 14px;border-radius:14px;background:var(--n1-nuit,#262628);color:#fff}.rl-cdv span,.rl-cdv small{font-size:12.5px;opacity:.85}.rl-cdv b{font-size:30px;letter-spacing:.12em}'+
 'html.rl-codeon{overflow:hidden}#rl-code{position:fixed;inset:0;z-index:2147483100;background:var(--bg,#ECEEF2);color:var(--fg);overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:max(48px,env(safe-area-inset-top)) 20px 40px}'+
 '#rl-code *{box-sizing:border-box}#rl-code .rl-cin{width:100%;max-width:420px;min-width:0;display:grid;gap:12px;text-align:center}#rl-code h1{margin:6px 0 0;font-size:30px;letter-spacing:-.02em}#rl-code p{margin:0;font-size:16px;line-height:1.45}'+
 '#rl-code .rl-clogo{justify-self:center;display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--n1-nuit,#262628);color:#fff}#rl-code .rl-clogo svg{width:28px;height:28px}'+
 '#rl-code form{display:grid;gap:10px;margin-top:8px}#rl-code label{font-size:13px;font-weight:700;color:var(--muted)}#rl-code input{width:100%;max-width:100%;min-height:64px;border-radius:18px;text-align:center;font:800 32px var(--f,inherit);letter-spacing:.2em;padding:0 10px}'+
 '#rl-code #rl-ce{min-height:20px;color:#B3261E;font-size:14.5px;font-weight:600}#rl-code .btn{min-height:56px;font-size:17px}#rl-code .rl-cre{justify-self:center;min-height:44px;padding:0 16px;background:none;border:0;box-shadow:none;color:var(--fg);font:700 15px var(--f,inherit);text-decoration:underline;text-underline-offset:3px}#rl-code .hint{font-size:13.5px;color:var(--muted)}'+
 '.rl-chs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.rl-chs .btn,.rl-chl .btn{min-height:46px;font-size:14.5px}.rl-chs .btn[aria-pressed=true],.rl-chl .btn[aria-pressed=true]{background:var(--n1-nuit,#262628);color:#fff}.rl-chl{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.rl-alerte{margin:10px 0 0;padding:10px 12px;border-radius:12px;background:rgba(179,38,30,.1);color:#B3261E;font-weight:600;font-size:14px}'+
 '.rl-qa-t{margin:18px 2px 4px;font-size:15px}.rl-qa{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.rl-qa button{display:grid;gap:2px;padding:10px 12px;border-radius:14px;background:var(--bg);box-shadow:var(--n1-pk);text-align:left;color:var(--fg);min-height:52px}.rl-qa small{font-size:12px;color:var(--muted)}'+
 '#rl-band,#terrain .tr-band{display:flex;align-items:center;gap:8px;padding:8px 14px;background:var(--n1-nuit,#262628);color:#fff;font-size:13px}#rl-band span,#terrain .tr-band span{flex:1;min-width:0}'+
 '#rl-band{position:sticky;top:0;z-index:20;border-radius:0 0 14px 14px;margin:0 0 6px}#rl-band[hidden]{display:none}'+
 '#rl-band button,#terrain .tr-band button{flex:none;min-height:32px;padding:0 12px;border-radius:99px;border:1.5px solid rgba(255,255,255,.5);background:none;color:#fff;font:700 13px var(--f,inherit);box-shadow:none}'+
 '#terrain .tr-band{position:sticky;top:0;z-index:2;padding-top:calc(8px + env(safe-area-inset-top,0px))}'+
 '#terrain .tr-in{max-width:540px;margin:0 auto;padding:16px 16px calc(40px + env(safe-area-inset-bottom,0px))}'+
 '#terrain .tr-top small{display:block;color:var(--muted);font-size:13.5px}#terrain .tr-top h1{margin:2px 0 14px;font-size:28px}'+
 '#terrain .tr-c{padding:14px 16px;border-radius:20px;background:var(--z-tile,var(--card));box-shadow:var(--z-ombre-s,0 1px 3px rgba(0,0,0,.08));margin:0 0 12px}'+
 '#terrain .tr-c h2{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:16px}#terrain .tr-c h2 em{margin-left:auto;font-style:normal;font-size:11.5px;font-weight:700;color:var(--muted);padding:3px 9px;border-radius:99px;background:var(--teinte,rgba(0,0,0,.06));white-space:nowrap}#terrain .tr-c h2 em.ouv{color:var(--n1-laiton,#A8823F)}'+
 '#terrain .tr-t{margin:18px 2px 8px;font-size:15px;color:var(--muted)}'+
 '.rl-ot{display:flex;align-items:center;gap:8px;font-size:16px;margin:0 0 10px}'+
 '.tr-chips{display:flex;flex-wrap:wrap;gap:8px}.tr-chips button{min-height:42px;padding:0 15px;border-radius:99px;background:var(--bg);box-shadow:var(--n1-pk);color:var(--fg);font:700 14px var(--f,inherit)}'+
 '.tr-chips button[aria-pressed="true"]{background:var(--n1-nuit,#262628);color:#fff;box-shadow:none}'+
 '.tr-h{margin:10px 2px 0;font-size:13px;color:var(--muted)}'+
 '.rl-ph{display:flex;align-items:center;gap:14px;margin:0 0 14px}.rl-ph .eqa.xl{width:72px;height:72px;font-size:28px;color:#fff}.rl-tph{display:flex;align-items:center;gap:14px}.rl-maph{display:flex;flex-direction:column;align-items:center;gap:4px;padding:0;border:0;background:none;box-shadow:none;color:var(--muted);min-height:0}.rl-maph .eqa{width:54px;height:54px;font-size:21px;color:#fff;box-shadow:0 0 0 2px var(--z-tile,var(--card)),0 0 0 3.5px var(--n1-laiton,#A8823F)}.rl-maph em{font-style:normal;font-size:11.5px;font-weight:700}'+
'html body .rl-ou .tr-chips button{background:var(--bg)!important;box-shadow:var(--n1-pk)!important;color:var(--fg)!important;border:0!important;border-radius:99px!important}html body .rl-ou .tr-chips button[aria-pressed="true"]{background:var(--n1-nuit,#262628)!important;color:#fff!important;box-shadow:none!important}'+'.rl-ouc{margin:0 0 14px;padding:12px 14px}.rl-ou.court .rl-ot{font-size:14.5px;margin:0 0 8px}.rl-ou.court .tr-chips{flex-wrap:nowrap;overflow-x:auto;margin:0 -14px;padding:2px 14px 4px;scrollbar-width:none}.rl-ou.court .tr-chips button{flex:none;min-height:38px;padding:0 13px;font-size:13.5px}.rl-ou.court .tr-h{margin-top:6px}'+
/* Accueil (nouvelle forme) : même carte que « Scanner », boutons qui passent à la ligne au lieu d'être coupés */
'.f2 .f2a #rl-oua .rl-ouc{margin:0!important;padding:14px 14px 14px 16px!important;border:0!important;border-radius:22px!important;background:var(--tile)!important;box-shadow:0 1px 2px rgba(23,24,29,.04),0 10px 26px -18px rgba(23,24,29,.28)!important}'+
':root[data-theme="dark"] .f2 .f2a #rl-oua .rl-ouc{background:#1F232D!important;box-shadow:none!important}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .f2 .f2a #rl-oua .rl-ouc{background:#1F232D!important;box-shadow:none!important}}'+
'.f2 .f2a #rl-oua .rl-ot{font-size:15px;font-weight:600;margin:0 0 10px}.f2 .f2a #rl-oua .rl-ot svg{color:var(--mut)}'+
'.f2 .f2a #rl-oua .tr-chips{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible;margin:0;padding:0;gap:8px}.f2 .f2a #rl-oua .tr-chips button{min-height:46px;padding:6px 8px;font-size:14px;line-height:1.2;white-space:normal;text-align:center;justify-content:center;display:flex!important;flex-direction:column;align-items:center;gap:4px}.f2 .f2a #rl-oua .tr-chips .ouic{width:19px;height:19px;margin:0}.tr-chips button[data-ou]{display:inline-flex;align-items:center;gap:6px}.tr-chips button[data-ou] .ouic{width:17px;height:17px;flex:none}/* 26/11 Cyril : variante A, des ronds comme « Créer » (icône dans le rond, mot dessous) */html:not(#pcx) .f2 .f2a #rl-oua .tr-chips{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:6px!important}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips button{background:none!important;box-shadow:none!important;min-height:0!important;padding:0!important;gap:7px!important;font-size:12.5px!important;font-weight:600!important;color:var(--fg)!important;border-radius:0!important}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips .ouic{width:54px!important;height:54px!important;padding:16px;border-radius:50%;background:var(--bg);box-shadow:0 1px 2px rgba(23,24,29,.05),0 8px 18px -12px rgba(23,24,29,.35);box-sizing:border-box}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips button[aria-pressed="true"] .ouic{background:var(--nuit);color:var(--sur-nuit);box-shadow:none}html[data-theme="dark"]:not(#pcx) .f2 .f2a #rl-oua .tr-chips .ouic{background:#2A2F3B;box-shadow:none}html[data-theme="dark"]:not(#pcx) .f2 .f2a #rl-oua .tr-chips button[aria-pressed="true"] .ouic{background:var(--nuit);color:var(--sur-nuit)}@media (max-width:600px){html:not(#pcx) .f2 .f2a #rl-oua .tr-chips{grid-template-columns:repeat(3,minmax(0,1fr))!important;row-gap:14px!important}}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips button span{line-height:1.15}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips button[aria-pressed],html[data-theme="dark"]:not(#pcx) .f2 .f2a #rl-oua .tr-chips button[aria-pressed]{background:none!important;box-shadow:none!important;color:var(--fg)!important}html:not(#pcx) .f2 .f2a #rl-oua .tr-chips button{justify-content:flex-start!important}@media (max-width:420px){.f2 .f2a #rl-oua .tr-chips button{font-size:13px;padding:5px 4px}}'+
'html[data-theme="dark"] body .f2 .f2a #rl-oua .tr-chips button:not([aria-pressed="true"]){background:#2A2F3B!important;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 2px 6px rgba(0,0,0,.35)!important}@media (prefers-color-scheme:dark){html:not([data-theme="light"]) body .f2 .f2a #rl-oua .tr-chips button:not([aria-pressed="true"]){background:#2A2F3B!important;box-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 2px 6px rgba(0,0,0,.35)!important}}'+
'.f2 .f2a #rl-oua .tr-h{margin:10px 2px 0;font-size:13px}html body .f2 .f2a #rl-oua .tr-chips button[aria-pressed="true"]{background:var(--nuit)!important;color:var(--sur-nuit)!important;box-shadow:none!important}'+
 '#terrain .tr-auj{box-shadow:inset 5px 0 0 var(--cc),var(--z-ombre-s,0 1px 3px rgba(0,0,0,.08));padding-left:20px}'+
 '#terrain .tr-ch{display:flex;gap:10px;margin-bottom:6px}#terrain .tr-ch i{flex:none;width:12px;height:12px;border-radius:50%;background:var(--cc);margin-top:8px}#terrain .tr-ch span{display:flex;flex-direction:column}#terrain .tr-ch b{font-size:21px}#terrain .tr-ch small{font-size:14px;color:var(--muted)}'+
 '#terrain .tr-l{display:flex;gap:10px;padding:8px 0 0 22px;font-size:15px}#terrain .tr-l>span{flex:none;width:72px;color:var(--muted);font-size:13.5px;padding-top:1px}#terrain .tr-l b small{display:block;font-weight:600;color:var(--muted);font-size:13px}'+
 '.rl-nm{display:inline;padding:0;border:0;background:none;box-shadow:none;color:inherit;font:inherit;text-decoration:underline;text-decoration-color:var(--n1-laiton,#A8823F);text-decoration-thickness:2px;text-underline-offset:3px;cursor:pointer;min-height:0}'+
 '#terrain .tr-b{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0 22px}#terrain .tr-b .btn{flex:1 1 140px;justify-content:center;gap:6px}'+
 '#terrain .tr-n{margin:0 0 8px;font-size:15px}#terrain .tr-n small{display:block;color:var(--muted);font-size:12px;margin-top:2px}'+
 '#terrain .tr-plan{display:block;width:100%;padding:10px;border:0;border-radius:14px;background:var(--bg);box-shadow:inset 0 0 0 1px var(--line)}#terrain .tr-plan svg{margin:0}'+
 '#terrain .tr-ph{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}#terrain .tr-pi{flex:none;width:118px;padding:10px;border-radius:14px;background:var(--teinte,rgba(0,0,0,.05));display:flex;flex-direction:column;gap:6px;font-size:12.5px}#terrain .tr-pi i{color:var(--muted)}'+
 '#terrain .tr-rien b{display:block;font-size:17px}#terrain .tr-rien small{color:var(--muted);font-size:13.5px}'+
 '#terrain .tr-js{padding:6px 16px}#terrain .tr-j{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}#terrain .tr-j:first-child{border-top:0}'+
 '#terrain .tr-d{flex:none;width:76px;font-size:13.5px;font-weight:700}#terrain .tr-w{display:flex;flex-direction:column;padding-left:10px;box-shadow:inset 3px 0 0 var(--cc,var(--line))}#terrain .tr-w b{font-size:15px}#terrain .tr-w small{color:var(--muted);font-size:12.5px}#terrain .tr-j.gris b{color:var(--muted)}'+
 '#terrain .tr-a{display:flex;align-items:center;gap:10px;padding:10px 0 0;margin-top:10px;border-top:1px solid var(--line)}#terrain .tr-a span{flex:1;display:flex;flex-direction:column}#terrain .tr-a small{color:var(--muted);font-size:13px}'+
 '#terrain .tr-a em{font-style:normal;font-size:12.5px;font-weight:800;padding:4px 10px;border-radius:99px;background:var(--teinte,rgba(0,0,0,.06))}#terrain .tr-a em.st-ok{color:var(--ok,#3E8E6A)}#terrain .tr-a em.st-non{color:var(--cor,#B4472F)}#terrain .tr-a em.st-att{color:var(--n1-laiton,#A8823F)}'+
 '#terrain .btn svg{margin-right:4px}#terrain .tr-pied{text-align:center;color:var(--muted);font-size:12.5px;margin:18px 10px 0}'+
 '#terrain .tr-li{padding:0;background:none;box-shadow:none}#terrain .tr-li .card{margin:0}'+
 '.rl-li .row{display:flex;justify-content:space-between;align-items:baseline}.rl-lx{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--line)}.rl-lx .tx{flex:1;min-width:0;display:flex;flex-direction:column}.rl-lx b{font-size:14.5px}.rl-lx small{color:var(--muted);font-size:12.5px}.rl-lx.ok b{text-decoration:line-through;color:var(--muted)}'+
 '.rl-ck{flex:none;width:28px;height:28px;min-height:0;padding:0;border-radius:50%;border:2px solid var(--line);background:none;box-shadow:none;color:#fff;font-weight:800}.rl-ck[aria-pressed="true"]{background:var(--ok,#3E8E6A);border-color:var(--ok,#3E8E6A)}'+
 '.rl-st{flex:none;font-style:normal;font-size:12px;font-weight:800;padding:5px 10px;border-radius:99px;min-height:0;box-shadow:none;border:0}.rl-st.a{background:color-mix(in srgb,var(--n1-laiton,#A8823F) 18%,transparent);color:var(--n1-laiton,#A8823F)}.rl-st.c{background:color-mix(in srgb,var(--ok,#3E8E6A) 16%,transparent);color:var(--ok,#3E8E6A)}'+
 '.rl-add{margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.rl-ty{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.rl-ty button{min-height:34px;padding:0 12px;border-radius:99px;background:var(--bg);box-shadow:var(--n1-pk);color:var(--fg);font:700 13px var(--f,inherit)}.rl-ty button[aria-pressed="true"]{background:var(--n1-nuit,#262628);color:#fff;box-shadow:none}'+
 '.rl-f{display:flex;gap:8px}.rl-f input{flex:1;min-width:0;min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);font:600 15px var(--f,inherit)}.rl-f .btn{flex:none}'+
 '.tr-f .tr-q{margin:0 0 8px;font-weight:700}.tr-f .tr-dd{display:flex;gap:10px;margin:14px 0}.tr-f label{flex:1;display:flex;flex-direction:column;gap:4px;font-size:13.5px;color:var(--muted);font-weight:700}.tr-f input{min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);font:600 15px var(--f,inherit)}.tr-f .tr-mo small{font-weight:500}'+
 '.rl-g h4{margin:12px 2px 6px;font-size:13px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em}.rl-g:first-of-type h4{margin-top:0}'+
 '.rl-p{display:flex;flex-wrap:wrap;gap:8px}.rl-p button{display:flex;flex-direction:column;align-items:flex-start;min-height:48px;padding:6px 16px;border-radius:16px;background:var(--bg);box-shadow:var(--n1-pk);color:var(--fg);font:800 15px var(--f,inherit);text-align:left}.rl-p button small{font-size:11.5px;font-weight:600;color:var(--muted)}'+
 '.rl-p button[aria-pressed="true"]{background:var(--n1-nuit,#262628);color:#fff;box-shadow:none}.rl-p button[aria-pressed="true"] small{color:rgba(255,255,255,.75)}.rl-pp{margin:0 0 12px}'+
 '.rl-acc{margin:0 -4px}.rl-acc table{border-collapse:separate;border-spacing:0 4px;width:100%}.rl-acc th,.rl-acc td{padding:4px;font-size:13.5px;text-align:center}.rl-acc tbody th{text-align:left;font-weight:700;min-width:130px}'+
 '.rl-acc thead th{font-size:13px;vertical-align:bottom;position:sticky;top:-1px;z-index:2;background:var(--rl-bg,var(--bg));padding-top:8px;padding-bottom:6px;box-shadow:0 -24px 0 0 var(--rl-bg,var(--bg)),0 6px 6px -6px rgba(20,24,36,.18)}.rl-acc thead th small{display:block;font-size:11px;color:var(--muted);font-weight:600}.rl-acc .dir{color:var(--muted)}.rl-acc tr.rl-nv th{animation:rlNv 1.6s ease-out}@keyframes rlNv{0%{color:var(--n1-laiton,#B08D57)}100%{color:inherit}}.rl-acc td.dir span{font-weight:800}'+
 '.rl-acc td button{width:44px;height:38px;min-height:0;padding:0;border-radius:12px;background:var(--bg);box-shadow:var(--n1-pk);color:var(--muted);font:800 16px var(--f,inherit)}.rl-acc td button[aria-pressed="true"]{background:var(--n1-nuit,#262628);color:#fff;box-shadow:none}'+
 '.rl-fi .rl-l{display:flex;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px}.rl-fi .rl-l>span{flex:none;width:90px;color:var(--muted);font-size:13.5px}.rl-fi .rl-l small{color:var(--muted);font-weight:600}'+
 '.rl-fb{display:flex;gap:8px;margin-top:14px}.rl-fb .btn{flex:1;justify-content:center;white-space:nowrap;padding-left:8px;padding-right:8px}'+
 '#rl-m .av svg,#rl-qv .av svg{width:20px;height:20px}';
d.head.appendChild(st);
applique();
window.PCROLE={fiche:function(n){fiche(n)},moi:moi,choisir:choisir,quiVoit:quiVoit,peut:peut,pers:function(){return PERS},patron:PATRON,membre:function(){return MB},api:api};
})();
