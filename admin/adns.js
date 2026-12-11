/* 11/12 Admin ProClik au NOUVEAU STYLE de l'Espace (Cyril : « Rajoute un fil, la même chose pour l'admin »).
   Remplace les couches adw.js (widgets) et adrf.js (bloc noir) : index.html et les modules (cliky.js, conso.js, donnees.js,
   notifs.js, bugs.js, propositions.js, banc.js) gardent toute leur logique ; ce fichier range les écrans par-dessus :
   - fond gris clair (nuit : anthracite), titre en grand sur le fond, l'essentiel dans une carte blanche avec le rond noir › ;
   - listes en LIGNES groupées (brique commune NSL de l'Espace, lignes.js) : icône carrée noire, nom, petite phrase, › ;
     point rouge sur l'icône = quelque chose à régler ; trop de lignes = pages ‹ 1 sur 2 ›, jamais de défilement ;
   - fenêtres (fiche d'un client, chaque rubrique, Nouveau client, Alertes…) en lignes façon Réglages de l'iPhone :
     nom à gauche, valeur à droite ; en bas la barre noire « Annuler | Enregistrer » ou « Fermer » ;
   - pages principales (Accueil, Messages, Journal, Réglages) : la barre du bas de l'Espace + le rond + (nouveau client).
   Rien n'est enlevé : chaque ligne touche le vrai bouton d'avant (mêmes id, mêmes actions, mêmes confirmations). */
(function(){'use strict';
var A=window.PCADM,N=window.NSL;if(!A||!N)return;
var d=document,R=d.documentElement,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))},esc=A.esc;
R.classList.add('adns');
var mq=matchMedia('(prefers-color-scheme: dark)');function nuit(){R.classList.toggle('ad-nuit',mq.matches)}nuit();if(mq.addEventListener)mq.addEventListener('change',nuit);

/* ---------- icônes (trait fin, comme l'Espace) ---------- */
var P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={
 accueil:P+'<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/></svg>',
 messages:P+'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/></svg>',
 journal:P+'<path d="M7 4h10a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
 reglages:P+'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.3 14H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.3V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 plus:P+'<path d="M12 5v14M5 12h14"/></svg>',
 retour:P+'<path d="M15 5l-7 7 7 7"/></svg>',
 go:P+'<path d="M9 5l7 7-7 7"/></svg>',
 croix:P+'<path d="M6 6l12 12M18 6 6 18"/></svg>',
 ok:P+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 valide:P+'<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="m8 12.3 2.8 2.8 5.2-5.6"/></svg>',
 sortir:P+'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4"/></svg>',
 alerte:P+'<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
 cliky:P+'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/></svg>',
 conso:P+'<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.2 0-2.2-.5-2.7-1.4M12 6.3v1.5M12 16.2v1.5"/></svg>',
 euro:P+'<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9"/></svg>',
 loupe:P+'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
 infos:P+'<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9.5" cy="11" r="2"/><path d="M6.8 16c.5-1.4 1.5-2.1 2.7-2.1s2.2.7 2.7 2.1M14.5 10h3M14.5 13.5h3"/></svg>',
 acces:P+'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/></svg>',
 sante:P+'<path d="M3 12h4l2-4 3 8 2-4h7"/></svg>',
 abo:P+'<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9"/></svg>',
 sms:P+'<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16a1 1 0 0 1-1-1z"/><path d="M8.5 9h7M8.5 12h4.5"/></svg>',
 cles:P+'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/></svg>',
 mes:P+'<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7V20h3.3l5.2-5.2a4 4 0 0 0 5-5.3l-2.4 2.4-2.6-.6-.6-2.6z"/></svg>',
 sm:P+'<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></svg>',
 notes:P+'<path d="M7 4h7l4 4v12H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14 4v4h4M9 12h6M9 16h4"/></svg>',
 ident:P+'<path d="M4 20V9l8-5 8 5v11"/><path d="M9.5 20v-5.5h5V20M4 20h16"/></svg>',
 ckl:P+'<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
 sauv:P+'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/><path d="M12 11v5M9.8 13.8L12 16l2.2-2.2"/></svg>',
 donnees:P+'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>',
 bugs:P+'<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 12v8M9 5.5l1.5 2.5M15 5.5 13.5 8M4 12h3M17 12h3M4.5 18l2.7-1.5M19.5 18l-2.7-1.5M4.5 7l2.7 1.5M19.5 7l-2.7 1.5"/></svg>',
 archiver:P+'<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4"/></svg>',
 bouclier:P+'<path d="M12 3.5 5 6v5.5c0 4.3 3 7.7 7 9 4-1.3 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
 faceid:P+'<path d="M3 8V6a3 3 0 0 1 3-3h2M16 3h2a3 3 0 0 1 3 3v2M21 16v2a3 3 0 0 1-3 3h-2M8 21H6a3 3 0 0 1-3-3v-2"/><path d="M9 9.5v1.2M15 9.5v1.2M12 9.5v3.3h-.9M9.3 15.6c1.6 1.3 3.8 1.3 5.4 0"/></svg>',
 mail:P+'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/></svg>',
 telecharger:P+'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/></svg>',
 cloche:P+'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
 point:P+'<circle cx="12" cy="12" r="3.5"/></svg>'};
var LOGO='<svg viewBox="29.5 18 53 53" aria-hidden="true"><path fill-rule="evenodd" d="M30.50 44.50A25.50 25.50 0 1 1 81.50 44.50A25.50 25.50 0 1 1 30.50 44.50ZM63.73 62.22A19.34 19.34 0 1 0 48.27 62.22A3.92 3.92 0 0 0 53.76 58.63L53.76 55.71A2.24 2.24 0 0 1 58.24 55.71L58.24 58.63A3.92 3.92 0 0 0 63.73 62.22Z" fill="currentColor"/><circle cx="56" cy="42.82" r="4.71" fill="#C9A46A"/></svg>';

/* ---------- données ---------- */
function data(){try{return (A.donnees&&A.donnees())||{clients:[]}}catch(e){return {clients:[]}}}
function client(id){return (data().clients||[]).filter(function(c){return c.id===id})[0]||null}
function courant(){return client(A.courant&&A.courant())}
function pl(n,m){return n+' '+m+(n>1?'s':'')}
function initiales(n){var m=String(n||'?').replace(/[^A-Za-zÀ-ÿ0-9 ]/g,' ').trim().split(/\s+/);return ((m[0]||'?').charAt(0)+(m[1]?m[1].charAt(0):'')).toUpperCase()}
/* Ce qui cloche chez un client, du plus grave au moins grave (même ordre qu'avant). */
function souci(c){var s=c.sante||{},a=c.abo||{},sv=c.sauvegarde;
 if(!c.actif)return ['al','Accès coupé'];if(a.statut==='suspendu')return ['al','Espace en pause'];if(a.statut==='retard')return ['al','Paiement en retard'];
 if(s.ghl&&!s.ghl.ok&&c.secrets&&c.secrets.ghl.pose)return ['al','GHL ne répond pas'];if(s.vf&&!s.vf.ok&&c.secrets&&c.secrets.vf.pose)return ['al','VosFactures ne répond pas'];
 if(c.bugs&&c.bugs.ouverts)return ['al',c.bugs.ouverts+' bug'+(c.bugs.ouverts>1?'s':'')+' à corriger'];
 if(sv&&!sv.ok&&!sv.attente)return ['al','Sauvegarde à régler'];
 if(c.secrets&&(!c.secrets.ghl.pose||!c.secrets.vf.pose))return ['w','Clé '+(!c.secrets.ghl.pose?'GHL':'VosFactures')+' à poser'];
 if(c.acces==='pas encore d\'accès')return ['w','Pas encore d\'accès'];
 var vu=Date.parse((c.suivi&&c.suivi.vu)||'');if(c.actif&&vu){var nj=Math.floor((Date.now()-vu)/864e5);if(nj>=7)return ['w','Pas venu depuis '+nj+' jours']}
 return null}
function depuis(iso){if(!iso)return 'jamais vu';var m=Math.round((Date.now()-Date.parse(iso))/60000);if(m<2)return 'vu à l\'instant';if(m<60)return 'vu il y a '+m+' min';var h=Math.round(m/60);if(h<48)return 'vu il y a '+h+' h';return 'vu il y a '+Math.round(h/24)+' j'}
function eur(n){return (Math.round(n*100)/100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' €'}
function usd(n){n=+n||0;return (n>=.1||!n?n.toFixed(2):n.toFixed(3)).replace('.',',')+' $'}
function sansAccent(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function quand(iso){var t=new Date(iso);if(isNaN(t))return '';var j=t.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}),h=t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 var a=new Date(),hier=new Date(a.getTime()-864e5);return (t.toDateString()===a.toDateString()?'aujourd\'hui':t.toDateString()===hier.toDateString()?'hier':'le '+j)+' à '+h}
/* le coût de Cliky (chargé une fois par minute au plus) */
var CJ=null,CT=null,CJt=0;
function conso(){if(!window.PCCONSO||Date.now()-CJt<60000)return;CJt=Date.now();PCCONSO.resume().then(function(j){CJ={};(j.comptes||[]).forEach(function(x){CJ[x.compte]=x});CT=j.total||{n:0,usd:0};plus()},function(){})}
function nbVerif(){var t=$('[data-tab=apprend]'),m=t&&/\((\d+)\)/.exec(t.textContent);return m?+m[1]:0}

/* ---------- alertes (pannes des services payants, réglées toutes seules quand ça remarche, Cyril 7/12) ---------- */
var SV={claude:'Claude',google:'Google',sauvegarde:'Sauvegarde',cliky_cout:'Coût de Cliky'};
var CA={credit:'crédit épuisé',cle:'clé refusée',facturation:'facturation coupée',sauvegarde:'pas faite',depense80:'80 % de la limite',depense:'limite dépassée'};
var PAR={auto:{claude:'Claude répond de nouveau (une lecture est passée)',google:'Un trajet a été calculé',sauvegarde:'La sauvegarde suivante est passée'},main:'Vous l\'avez marqué « réglé »',mois:'Nouveau mois : le compteur repart à zéro',limite:'Limite relevée au-dessus du total'};
function nomA(g){return (SV[g.service]||g.titre)+(CA[g.cause]&&g.service!=='sauvegarde'?' : '+CA[g.cause]:g.service==='sauvegarde'?' pas faite':'')}
function groupes(){var j=A.alertes;return (j&&j.groupes)||[]}

/* ---------- la coque : titre sur le fond, carte de l'essentiel, barres du bas ---------- */
var W=$('.wrap'),HD=$('header');if(!W)return;
var TOP=d.createElement('div');TOP.id='ad-top';
TOP.innerHTML='<div class="ad-acc-h"><span class="ad-logo">'+LOGO+'</span></div>'+
 '<div class="ad-k"><button type="button" class="ad-rd" id="ad-back" aria-label="Retour">'+IC.retour+'</button><span id="ad-kt"></span></div>'+
 '<div class="ad-tr"><div class="ad-tt"><small id="ad-pre"></small><h1 id="ad-h1">Admin ProClik</h1><small id="ad-sub"></small></div><div class="ad-act" id="ad-act"></div></div>';
var HERO=d.createElement('button');HERO.type='button';HERO.id='ad-hero';HERO.hidden=true;
W.insertBefore(HERO,W.firstChild);W.insertBefore(TOP,HERO);
if(HD)HD.hidden=true;
var ACT=$('#ad-act',TOP),PIL=d.createElement('div');PIL.className='ad-pil2';ACT.appendChild(PIL);
var SO=$('#sortir');if(SO){SO.className='ad-ib';SO.innerHTML=IC.sortir;SO.setAttribute('aria-label','Sortir');SO.title='Sortir';PIL.appendChild(SO)}
var X=d.createElement('button');X.type='button';X.className='ad-rd ad-x';X.id='ad-x';X.setAttribute('aria-label','Fermer');X.innerHTML=IC.croix;ACT.appendChild(X);
function cloche(){var c=$('#adw-cloche');if(c&&c.parentNode!==PIL){c.className='ad-ib';PIL.insertBefore(c,PIL.firstChild)}}
cloche();

/* la barre du bas des pages principales (même barre que l'Espace : icônes, le nom seulement sur la page ouverte) */
var NAV=d.createElement('nav');NAV.id='ad-nav';NAV.setAttribute('aria-label','Menu');
var BAR=[['accueil','Accueil','clients'],['messages','Messages','messages'],['journal','Journal','journal'],['reglages','Réglages','reglages']];
NAV.innerHTML='<div class="ad-pil">'+BAR.map(function(b){return '<button type="button" data-ad="'+b[2]+'"><span class="ad-ri">'+IC[b[0]]+'</span><span class="ad-nl">'+b[1]+'</span></button>'}).join('')+'</div><button type="button" class="ad-plus" aria-label="Nouveau client">'+IC.plus+'</button>';
d.body.appendChild(NAV);
/* la barre du bas des fenêtres : « Fermer », ou « Annuler | Enregistrer » */
var WB=d.createElement('div');WB.id='ad-wb';WB.hidden=true;d.body.appendChild(WB);

/* ---------- mémoire de l'écran (Cyril : on revient où on était) ---------- */
var ST={sec:null,reg:null,win:null,fid:null,ch:''};

/* ---------- quel écran est affiché ---------- */
function tab(){var b=$('#v-liste>.tabs [aria-selected=true]');return b?b.dataset.tab:'clients'}
function ecran(){var lg=$('#v-login'),fi=$('#v-fiche');
 if(ST.win==='alertes')return {v:'alertes'};
 if(lg&&!lg.hidden)return {v:'login',fid:!$('#afid').hidden};
 if(fi&&!fi.hidden){var sv=$('#fsave'),neuf=!!(sv&&/^Créer/.test(sv.textContent));return {v:'fiche',neuf:neuf,sec:neuf?null:ST.sec}}
 return {v:'liste',tab:tab(),reg:tab()==='reglages'?ST.reg:null}}
function vaOnglet(k){var f=$('#v-fiche');if(f&&!f.hidden){var r=$('#retour');if(r)r.click()}ST.win=null;var t=$('#v-liste>.tabs [data-tab='+k+']');if(t)t.click();rendre()}

/* =====================================================================
   LE CONVERTISSEUR : une carte d'avant (titres, cases, interrupteurs, boutons) devient des groupes de lignes.
   On DÉPLACE les vrais éléments (mêmes id, mêmes écouteurs) : rien n'est recréé, tout reste branché.
   ===================================================================== */
var CTRL=/^(INPUT|SELECT|TEXTAREA)$/,PRIMS=['fsave','absave','isave','cksave','smSave','fnsave','ago','afgo'];
function estCtrl(e){return e&&e.nodeType===1&&CTRL.test(e.tagName)&&e.type!=='hidden'&&e.type!=='file'&&e.type!=='checkbox'}
function txt(e){return (e&&e.textContent||'').replace(/\s+/g,' ').trim()}
function primaire(z){var B=$$('button,.btn',z).filter(function(b){return !b.closest('[hidden]')&&!b.hidden&&b.tagName==='BUTTON'});
 var ids=PRIMS;
 for(var i=0;i<ids.length;i++){var x=B.filter(function(b){return b.id===ids[i]})[0];if(x)return x}
 return B.filter(function(b){return /^(Enregistrer|Créer le)/.test(txt(b))&&!b.closest('.res,#ares,details')}).pop()||null}
function enLignes(c,prim,sub){
 if(!c||c.dataset.adl==='1'&&!nouveau(c))return;prim=prim||primaire(c);
 c.dataset.adl='1';c.classList.add('ad-c');
 var out=[],g=null,titre=null;
 function ferme(){g=null}
 function grp(cls){if(g&&!cls&&!g.classList.contains('ad-gb'))return g;var e=d.createElement('div');e.className='nsl-g'+(cls?' '+cls:'');if(titre){var t=d.createElement('div');t.className='nsl-t';t.textContent=titre;e.appendChild(t);titre=null}
  var cc=d.createElement('div');cc.className='nsl-c';e.appendChild(cc);out.push(e);g=cls?null:e;return e}
 function ligne(el){var e=grp();e.lastChild.appendChild(el)}
 function texte(el){ferme();var e=grp('ad-gp');el.classList.add('nsl-r','ad-txt');e.lastChild.appendChild(el);ferme()}
 /* plusieurs blocs à la suite (mois + total du Coût de Cliky…) : dans la même carte */
 function bloc(el){if(!(g&&g.classList.contains('ad-gb'))){ferme();grp('ad-gb');g=out[out.length-1]}el.classList.add('nsl-r','ad-blk');g.lastChild.appendChild(el)}
 function bouton(b){if(b===prim||PRIMS.indexOf(b.id)>=0){b.classList.add('ad-prim');out.push(b);return}
  if(b.classList.contains('ad-btn'))return ligne(b);
  b.classList.add('nsl-r','ad-btn');if(b.classList.contains('al'))b.classList.add('ad-rouge');if(b.classList.contains('go'))b.classList.add('ad-fort');ligne(b)}
 function champ(lab,ctl,aide){var l=d.createElement('label');l.className='nsl-r nsl-f';if(ctl.id)l.htmlFor=ctl.id;
  var x=d.createElement('span');x.className='nsl-x';var b=d.createElement('b');b.textContent=lab;x.appendChild(b);
  (aide||[]).forEach(function(a){a.classList.add('ad-aide');x.appendChild(a)});
  l.appendChild(x);l.appendChild(ctl);
  if(ctl.tagName==='TEXTAREA'||lab.length>34)l.classList.add('nsl-fh');
  if(ctl.tagName==='SELECT')l.classList.add('ad-sel');
  ligne(l)}
 function inter(sw){if(sw.classList.contains('nsl-r')){ligne(sw);return}var inp=$('input',sw);sw.classList.add('nsl-r','ad-sw');
  var x=d.createElement('span');x.className='nsl-x';var b=d.createElement('b');
  [].slice.call(sw.childNodes).forEach(function(n){if(n!==inp)b.appendChild(n)});x.appendChild(b);sw.insertBefore(x,inp);ligne(sw)}
 function etape(m){m.classList.add('nsl-r','ad-mes');var l=$('label.mes-l',m),inp=l&&$('input',l),s=l&&$('span',l);if(l&&inp&&s&&inp.nextSibling)l.appendChild(inp);ligne(m)}
 function parcours(L){for(var i=0;i<L.length;i++){var n=L[i];
  if(n.nodeType===3){if(n.textContent.trim()){var s=d.createElement('p');s.textContent=n.textContent.trim();texte(s);n.remove()}continue}
  if(n.nodeType!==1)continue;
  var tg=n.tagName,cl=n.classList;
  if(tg==='STYLE'||tg==='SCRIPT'||tg==='DATALIST'||tg==='TEMPLATE'){out.push(n);continue}
  if(n.hidden&&!n.id){out.push(n);continue}
  if(cl.contains('card')){ferme();enLignes(n,null,1);n.classList.add('ad-sub');out.push(n);continue}
  /* le titre d'une carte : en haut de la fenêtre ; pour une carte dans une liste (banc, messages…), le titre de son groupe */
  if(tg==='H2'){if(sub&&!titre){titre=txt(n);n.hidden=true}else n.classList.add('ad-h2');out.push(n);continue}
  if(tg==='H3'||tg==='H4'){titre=txt(n);ferme();n.hidden=true;out.push(n);continue}
  /* message d'erreur : celui de la fenêtre au-dessus de la barre du bas ; celui d'une carte de liste reste à sa place, en rouge */
  if(cl.contains('err')){n.setAttribute('role','alert');if(sub){cl.add('ad-errl');texte(n)}else{cl.add('ng-err');out.push(n)}continue}
  if(tg==='LABEL'&&cl.contains('f')){
   var j=i+1,ctl=null,aide=[];while(j<L.length&&(L[j].nodeType===3&&!L[j].textContent.trim()))j++;
   if(j<L.length&&estCtrl(L[j])){ctl=L[j];var k=j+1;while(k<L.length&&(L[k].nodeType===3&&!L[k].textContent.trim()||L[k].nodeType===1&&(L[k].tagName==='DATALIST'||L[k].classList.contains('mu')&&L[k].tagName==='DIV'))){if(L[k].nodeType===1){if(L[k].tagName==='DATALIST')out.push(L[k]);else aide.push(L[k])}k++}
    champ(txt(n),ctl,aide);n.remove();i=k-1;continue}
   /* un label.f sans case juste après = le titre du groupe qui suit (« Menus de son Espace », « Options »…) ; sa phrase grise vient avec */
   ferme();titre=txt(n);n.hidden=true;out.push(n);
   if(j<L.length&&L[j].nodeType===1&&L[j].classList.contains('mu')){var ds=L[j];ds.classList.add('nsl-r','ad-desc');grp().lastChild.appendChild(ds);i=j}
   continue}
  if(estCtrl(n)){champ(n.getAttribute('aria-label')||n.placeholder||'',n,[]);var lb=g&&g.lastChild.lastChild;if(lb)lb.classList.add('ad-seul');continue}
  if(cl.contains('sw')&&tg==='LABEL'){inter(n);continue}
  if(cl.contains('opts')){parcours([].slice.call(n.childNodes));n.remove();continue}
  if(cl.contains('mes')){etape(n);continue}
  if(cl.contains('cs-l')){n.classList.add('nsl-r','ad-li','ad-csl');ligne(n);continue}
  if(cl.contains('adw-nh')){n.classList.add('nsl-r','ad-li');ligne(n);continue}
  if(cl.contains('jl')){n.classList.add('nsl-r','ad-jl');ligne(n);continue}
  if(cl.contains('adw-l')){ferme();var lt=$('.adw-lt',n);titre=lt?txt(lt):null;$$('.adw-li',n).forEach(function(b){b.classList.add('nsl-r','ad-li');ligne(b)});ferme();n.remove();continue}
  if(tg==='BUTTON'||(tg==='A'||tg==='LABEL')&&cl.contains('btn')){bouton(n);continue}
  /* un bloc qui se montre ou se cache tout seul (code à 6 chiffres, Face ID…) : rangé en lignes, mais il reste un bloc */
  if(tg==='DIV'&&n.id&&$('label.f,input.t,.btn',n)&&!$('.res',n)&&!cl.contains('card')){ferme();enLignes(n,prim);n.classList.add('ad-sub');out.push(n);continue}
  if(cl.contains('row')||cl.contains('ck-g')||cl.contains('ck-row')||(tg==='DIV'&&!n.id&&!cl.length&&$('label.f,input.t,select.t,.btn,.opts,:scope>.row',n)&&!$('.res',n))){
   /* « Clé GHL … À poser » : nom à gauche, état à droite */
   if(cl.contains('row')&&$$(':scope>*',n).every(function(x){return x.tagName==='SPAN'})){var sp=$$(':scope>span',n);n.classList.add('nsl-r','ad-kv');sp[0].classList.add('nsl-x');if(sp[1])sp[1].classList.add('nsl-v');ligne(n);continue}
   parcours([].slice.call(n.childNodes));if(!n.firstElementChild)n.remove();else{n.hidden=true;out.push(n)}continue}
  if(tg==='P'||tg==='SMALL'||(tg==='DIV'&&cl.contains('mu')&&!n.querySelector('button,input'))){texte(n);continue}
  bloc(n)}}
 var kids=[].slice.call(c.childNodes).filter(function(n){return !(n.nodeType===1&&n.classList.contains('ad-o'))});
 parcours(kids);
 out.forEach(function(e){e.classList.add('ad-o');c.appendChild(e)});
 c.dataset.adn=c.childNodes.length}
/* une carte remplie de nouveau par son module (Cliky, Sauvegardes…) : ses enfants directs ne sont plus rangés */
function nouveau(c){return [].some.call(c.childNodes,function(n){return n.nodeType===1?!n.classList.contains('ad-o'):!!n.textContent.trim()})}

/* ---------- pages ‹ › d'une zone, sans défilement ---------- */
function bas(){var w=!WB.hidden?WB:null,n=!NAV.hidden?$('.ad-pil',NAV):null,e=w||n;return e?e.getBoundingClientRect().top-12:innerHeight-14}
/* la zone va jusqu'au-dessus de la barre ; s'il faut des pages, la barre ‹ 1 sur 2 › prend sa place sous la zone */
function pgDe(z){var n=z.nextElementSibling;return n&&n.classList.contains('nsl-pg')?n:null}
function caler(z,garde){if(!z||!z.offsetParent)return;var t=z.getBoundingClientRect().top,h=Math.max(Math.floor(bas()-t),80);
 if(z._adH===h&&garde!=='force')return;z._adH=h;
 z.style.height=h+'px';N.recoupe(z);var pg=pgDe(z);
 if(pg){var ph=pg.getBoundingClientRect().height+parseFloat(getComputedStyle(pg).marginTop||0);z.style.height=Math.max(h-Math.ceil(ph),60)+'px';N.recoupe(z)}
 if(garde&&garde.nodeType)allerA(z,garde)}
function allerA(z,el){if(!z.nslPage||!el)return;for(var i=0;i<12;i++){z.nslPage(i);if(el.offsetParent)return}z.nslPage(0)}

/* =====================================================================
   LES ÉCRANS
   ===================================================================== */
var ACC=d.createElement('div');ACC.id='ad-acc';
var L=$('#v-liste');if(L)L.insertBefore(ACC,L.firstChild);
var FH=d.createElement('div');FH.id='ad-fh';FH.className='nsl ad-z';
var VF=$('#v-fiche');if(VF)VF.insertBefore(FH,VF.firstChild);
var RH=d.createElement('div');RH.id='ad-rh';RH.className='nsl ad-z';
var PR=$('#p-reglages');if(PR)PR.insertBefore(RH,PR.firstChild);
var AL=d.createElement('div');AL.id='ad-al';AL.hidden=true;AL.innerHTML='<div class="nsl ad-z" id="ad-alz"></div>';W.appendChild(AL);

function haut(o){
 $('#ad-h1').textContent=o.t||'';var s=$('#ad-sub');s.textContent=o.s||'';s.hidden=!o.s;var p=$('#ad-pre');p.textContent=o.pre||'';p.hidden=!o.pre;
 var k=$('.ad-k',TOP);k.hidden=!o.back;$('#ad-kt').textContent=o.back||'';
 TOP.classList.toggle('ad-accueil',!!o.acc);PIL.hidden=!o.acc;X.hidden=!o.x;
 HERO.hidden=!o.hero;if(o.hero){var hh=o.hero,key=JSON.stringify(hh);if(HERO._k!==key){HERO._k=key;
  HERO.className='ad-hero'+(hh.cls?' '+hh.cls:'')+(hh.go?'':' ad-nogo');HERO.disabled=!hh.go;
  HERO.innerHTML='<span class="ad-hx"><small>'+(hh.dot?'<i class="ad-dot '+hh.dot+'"></i>':'')+esc(hh.k||'')+'</small><b>'+esc(hh.b||'')+'</b>'+(hh.s?'<span>'+esc(hh.s)+'</span>':'')+'</span>'+(hh.go?'<span class="ad-go">'+IC.go+'</span>':'')}
  HERO._go=hh.go}}
HERO.addEventListener('click',function(){if(typeof HERO._go==='function')HERO._go()});
function barre(mode,o){NAV.hidden=mode!=='nav';WB.hidden=mode!=='wb';R.classList.toggle('ad-wbon',mode==='wb');R.classList.toggle('ad-navon',mode==='nav');
 if(mode==='nav'){var k=o;$$('[data-ad]',NAV).forEach(function(b){b.classList.toggle('on',b.dataset.ad===k)})}
 if(mode==='wb'){var key=o.prim?(o.prim.id||'')+'|'+txt(o.prim)+'|'+o.prim.disabled:'f';key+='|'+(o.ferme||'');if(WB._k!==key){WB._k=key;
  WB.innerHTML=o.prim?'<button type="button" class="ad-wa" data-w="annuler"><span>'+IC.croix+'</span><small>'+esc(o.annuler||'Annuler')+'</small></button><button type="button" class="ad-wp" data-w="prim"'+(o.prim.disabled?' disabled':'')+'>'+(o.primIc||IC.valide)+'<span>'+esc(o.primT||txt(o.prim))+'</span></button>':
   '<button type="button" class="ad-wp" data-w="fermer">'+(o.fermeIc||IC.croix)+'<span>'+esc(o.ferme||'Fermer')+'</span></button>'}
  WB._o=o}}
WB.addEventListener('click',function(e){var b=e.target.closest('[data-w]');if(!b||!WB._o)return;var o=WB._o;
 if(b.dataset.w==='prim'&&o.prim){o.prim.click();setTimeout(rendre,60);return}
 if(o.retour)o.retour()});

/* ---------- Accueil ---------- */
/* une tuile (forme fixe, comme Tout l'Espace) : icône carrée, nombre rouge en haut si quelque chose attend, rond › si elle ouvre quelque chose */
function tuile(k,ic,val,nom,ph,cls,rouge){var t=k?'button':'div';return '<'+t+(k?' type="button" data-adt="'+k+'"':'')+' class="ad-tu'+(cls?' '+cls:'')+'"><span class="ad-tuh"><span class="ad-ti">'+ic+'</span>'+(rouge?'<em>'+esc(rouge)+'</em>':'')+(k?'<span class="ad-tgo">'+IC.go+'</span>':'')+'</span>'+
 '<span class="ad-tv">'+esc(val)+'</span><span class="ad-tn">'+esc(nom)+'</span><span class="ad-tp'+(cls==='ad-tal'?' al':'')+'">'+esc(ph)+'</span></'+t+'>'}
function arch(){var v=$('#voirarch');return !!(v&&/Revenir/.test(v.textContent))}
function accueil(){conso();var D=data(),C=(D.clients||[]).filter(function(c){return !!c.archive===arch()}),na=(D.clients||[]).filter(function(c){return c.archive}).length;
 var act=(D.clients||[]).filter(function(c){return !c.archive&&c.actif}),pay=act.filter(function(c){return c.abo&&+c.abo.prix>0&&c.abo.statut!=='suspendu'}),tot=pay.reduce(function(s,c){return s+(+c.abo.prix)},0),ret=act.filter(function(c){return c.abo&&c.abo.statut==='retard'}).length;
 var nv=nbVerif(),ct=CT||{n:0,usd:0};
 var T='<div class="ad-tus">'+tuile('apprend',IC.cliky,String(nv),'Cliky apprend',nv?'à vérifier':'Rien à vérifier','',nv?String(nv):'')+
  tuile('conso',IC.conso,usd(ct.usd),'Coût de Cliky',ct.n?pl(ct.n,'lecture')+' ce mois':'Aucune lecture','')+
  tuile('',IC.euro,eur(tot),'Abonnements',ret?ret+' en retard':pay.length?pl(pay.length,'client')+' · HT/mois':'Aucun prix saisi',ret?'ad-tal':'',ret?String(ret):'')+'</div>';
 var L=C.slice().sort(function(a,b){var x=souci(a),y=souci(b);return (y?(y[0]==='al'?2:1):0)-(x?(x[0]==='al'?2:1):0)||String(a.entreprise).localeCompare(String(b.entreprise))});
 var q=sansAccent(ST.ch.trim());if(q)L=L.filter(function(c){return sansAccent([c.entreprise,c.prenom,c.activite,c.email,c.id].join(' ')).indexOf(q)>=0});
 var rows=L.map(function(c){var s=souci(c),on=Object.keys(c.options||{}).filter(function(k){return c.options[k]}).length;
  return N.li({at:'data-adc="'+esc(c.id)+'"',ic:'<span class="ad-ini">'+esc(initiales(c.entreprise||c.id))+'</span>',b:c.entreprise||c.id,s:s?s[1]+' · '+depuis(c.suivi&&c.suivi.vu):[c.activite,depuis(c.suivi&&c.suivi.vu),on?pl(on,'option'):''].filter(Boolean).join(' · '),al:!!(s&&s[0]==='al')})});
 if(!rows.length)rows.push(N.li({b:q?'Aucun client trouvé':'Aucun client pour l\'instant',s:q?'Essayez un autre nom':'Touchez + pour en créer un'}));
 if(na||arch())rows.push(N.li({at:'data-adarch="1"',b:arch()?'Revenir aux clients':'Voir les archivés',v:arch()?'':String(na),cl:'ad-sec'}));
 var h=T+'<div class="ad-sh"><b>'+(arch()?'Archivés':'Vos clients')+'</b><span>'+C.length+'</span><label class="ad-ch">'+IC.loupe+'<input type="search" id="ad-ch" placeholder="Chercher" aria-label="Chercher un client" autocomplete="off"></label></div>'+
  '<div class="nsl ad-z" id="ad-cz">'+N.grp('',rows)+'</div>';
 if(ACC._h!==h){var foc=d.activeElement&&d.activeElement.id==='ad-ch';ACC._h=h;ACC.innerHTML=h;var inp=$('#ad-ch');inp.value=ST.ch;if(foc){inp.focus();try{inp.setSelectionRange(ST.ch.length,ST.ch.length)}catch(e){}}caler($('#ad-cz'),'force')}else caler($('#ad-cz'))}
ACC.addEventListener('input',function(e){if(e.target.id==='ad-ch'){ST.ch=e.target.value;accueil()}});
ACC.addEventListener('click',function(e){var t=e.target.closest('[data-adt]');if(t){vaOnglet(t.dataset.adt);return}
 var c=e.target.closest('[data-adc]');if(c){var v=$('#liste [data-id="'+c.dataset.adc.replace(/"/g,'\\"')+'"]');if(v){ST.sec=null;v.click()}return}
 if(e.target.closest('[data-adarch]')){var va=$('#voirarch');if(va)va.click();ST.ch='';accueil()}});
function heroAccueil(){var D=data(),C=(D.clients||[]).filter(function(c){return !c.archive}),G=groupes(),o=G.filter(function(g){return !g.resolu}),r=G.filter(function(g){return g.resolu&&g.nouveau});
 var S=C.map(function(c){return [c,souci(c)]}).filter(function(x){return x[1]}),al=S.filter(function(x){return x[1][0]==='al'});
 if(o.length)return {k:o.length>1?pl(o.length,'panne')+' en cours':'Panne en cours',b:o.length>1?o.map(nomA).join(' · '):nomA(o[0]),s:o.length>1?'Touchez pour voir':(o[0].fois>1?o[0].fois+' fois, ':'')+'depuis '+quand(o[0].premiere),dot:'al',go:ouvrirAlertes};
 if(al.length)return {k:pl(al.length,'client')+' à régler',b:al[0][0].entreprise+' · '+al[0][1][1],s:al.length>1?'puis '+al.slice(1).map(function(x){return x[0].entreprise}).join(', '):depuis(al[0][0].suivi&&al[0][0].suivi.vu),dot:'al',go:function(){var v=$('#liste [data-id="'+al[0][0].id+'"]');if(v){ST.sec=null;v.click()}}};
 if(r.length){var h=r[0];return {k:'Réglé '+quand(h.resolu),b:(SV[h.service]||h.titre)+(h.service==='sauvegarde'?' : réglé':' remarche'),s:CA[h.cause]?'Avant : '+CA[h.cause]:'',dot:'ok',go:ouvrirAlertes}}
 if(D.deuxfa===false)return {k:'Sécurité',b:'Activez la double sécurité',s:'2 minutes : votre code seul ne suffira plus',dot:'al',go:function(){vaOnglet('reglages');ouvrirReg(0)}};
 if(S.length)return {k:pl(S.length,'petite chose')+' à faire',b:S[0][0].entreprise+' · '+S[0][1][1],s:S.length>1?'puis '+S.slice(1).map(function(x){return x[0].entreprise}).join(', '):'',go:function(){var v=$('#liste [data-id="'+S[0][0].id+'"]');if(v){ST.sec=null;v.click()}}};
 return {k:'L\'essentiel',b:'Tout va bien',s:C.length?pl(C.length,'client')+', rien à régler':'Aucun client pour l\'instant',dot:'ok',go:G.length?ouvrirAlertes:null}}
function salut(){var h=new Date().getHours();return (h>=18||h<5?'Bonsoir':'Bonjour')+' Cyril'}
function jour(){var s=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});return s.charAt(0).toUpperCase()+s.slice(1)}

/* ---------- fiche d'un client : la liste de ses rubriques ---------- */
var SECS=[['infos',null,'Fiche','infos'],['acces',/^Accès du client/,'Accès','acces'],['sante',/^Santé/,'Santé','sante'],['abo',/^Abonnement/,'Abonnement','abo'],['cles',/^Clés GHL/,'Clés GHL et VosFactures','cles'],['sms',/^SMS à son nom/,'SMS à son nom','sms'],
 ['mes',/^Mise en service/,'Mise en service','mes'],['sm',/^Sur mesure/,'Sur mesure','sm'],['notes',/^Notes/,'Notes','notes'],['ident',/^Identité/,'Identité de l\'entreprise','ident'],
 ['cliky',/^Cliky/,'Cliky','ckl'],['sauv',/^Sauvegardes/,'Sauvegardes','sauv'],['donnees',/^Données/,'Données de l\'Espace','donnees'],['bugs',/^Bugs/,'Bugs','bugs'],['archiver',/^Archiver/,'Archiver','archiver']];
function rubriques(){return $$('#fiche>.card').map(function(cd,i){var t=txt($('h2',cd)),s=null;if(i===0)s=SECS[0];else SECS.forEach(function(x){if(!s&&x[1]&&x[1].test(t))s=x});
 return {el:cd,k:s?s[0]:'r'+i,nom:s?s[2]:t,ic:IC[s?s[3]:'infos'],titre:t}})}
function mauvais(cd,k){return !!$(k==='infos'?'.err:not(:empty)':'.pill.al,.err:not(:empty)',cd)}
/* la petite phrase de chaque rubrique : l'essentiel, sans ouvrir */
function phrase(k,c,cd){if(!c)return '';var a=c.abo||{},s=c.sante||{},x=CJ&&CJ[c.id];
 switch(k){
  case 'infos':return [c.activite,c.email].filter(Boolean).join(' · ')||'Nom, activité, menus, options';
  case 'acces':return (c.actif?c.acces:'Accès coupé')+' · '+depuis(c.suivi&&c.suivi.vu);
  case 'sante':return s.t?((s.ghl&&!s.ghl.ok&&c.secrets.ghl.pose)||(s.vf&&!s.vf.ok&&c.secrets.vf.pose)?'Un service ne répond pas':'Vérifié '+depuis(s.t).replace(/^vu /,'')):'Pas encore vérifié';
  case 'abo':return (+a.prix>0?eur(+a.prix)+' / mois':'Pas de prix')+(a.statut==='retard'?' · en retard':a.statut==='suspendu'?' · en pause':'')+(x?' · Cliky '+usd(x.usd):'');
  case 'cles':var g=c.secrets&&c.secrets.ghl.pose,v=c.secrets&&c.secrets.vf.pose;return g&&v?'Les deux sont posées':(!g&&!v?'Les deux à poser':!g?'Clé GHL à poser':'Clé VosFactures à poser');
  case 'sms':return c.smsNom?'À son nom':'Au nom de ProClik';
  case 'mes':var m=/(\d+)\s*\/\s*(\d+)/.exec(txt($('h2',cd)));return m?(m[1]===m[2]?'Opérationnel':m[1]+' étapes faites sur '+m[2]):'';
  case 'sm':var n=(c.speciaux||c.surMesure||[]).length;return n?pl(n,'demande'):'Une fonction pour lui seul';
  case 'notes':return c.telephone||(c.notes?String(c.notes).slice(0,40):'Téléphone, notes pour vous');
  case 'ident':var i=c.identite||{};return [i.raison,i.ville].filter(Boolean).join(' · ')||'Pour ses devis et sa page';
  case 'sauv':var sv=c.sauvegarde;return sv?(sv.ok?'Au vert':sv.attente?'1re cette nuit':'À régler'):'';
  case 'bugs':return c.bugs&&c.bugs.ouverts?pl(c.bugs.ouverts,'bug')+' à corriger':'Aucun bug à corriger';
  case 'archiver':return c.archive?'Archivé · le ressortir':'Accès coupé, fiche gardée'}
 var p=cd&&$('p.mu,.mu',cd);return p?txt(p).slice(0,60):''}
var VERS={fiche:'infos',ghl:'cles',vf:'cles',acces:'acces'};
function prochaine(){var L=$$('#fiche>.card .mes'),n=null;L.forEach(function(m){var x=$('input[data-mes]',m);if(!n&&x&&!x.checked)n={k:x.dataset.mes,t:txt($('b',m))||txt(m)}});return n}
function ficheHub(c,R){var G=[['Le client',['infos','acces','abo','notes','ident']],['Branchements',['cles','sms','sante','sauv','donnees','cliky','bugs']],['Pour le mettre en route',['mes','sm']],['',['archiver']]];
 var par={};R.forEach(function(r){par[r.k]=r});var vus={};
 var h=G.map(function(gp){var rows=gp[1].filter(function(k){return par[k]}).map(function(k){vus[k]=1;var r=par[k];return N.li({at:'data-ads="'+k+'"',ic:r.ic,b:r.nom,s:phrase(k,c,r.el),al:mauvais(r.el,k),cl:k==='archiver'?'ad-rougel':''})});return N.grp(gp[0],rows)}).join('');
 var aut=R.filter(function(r){return !vus[r.k]});if(aut.length)h+=N.grp('Autres',aut.map(function(r){return N.li({at:'data-ads="'+r.k+'"',ic:r.ic,b:r.nom,s:phrase(r.k,c,r.el),al:mauvais(r.el)})}));
 if(FH._h!==h){FH._h=h;FH.innerHTML=h;caler(FH,'force')}else caler(FH)}
FH.addEventListener('click',function(e){var b=e.target.closest('[data-ads]');if(b){ST.sec=b.dataset.ads;rendre()}});
function heroFiche(c){var mes=$$('#fiche>.card').filter(function(cd){return /^Mise en service/.test(txt($('h2',cd)))})[0],m=mes&&/(\d+)\s*\/\s*(\d+)/.exec(txt($('h2',mes)));
 var x=souci(c),pn=prochaine();
 if(x&&x[0]==='al')return {k:'À régler',b:x[1],s:depuis(c.suivi&&c.suivi.vu)+(m?' · mise en service '+m[1]+'/'+m[2]:''),dot:'al',go:function(){var k=/Paiement|pause/.test(x[1])?'abo':/Accès/.test(x[1])?'acces':/Sauvegarde/.test(x[1])?'sauv':/bug/.test(x[1])?'bugs':'sante';ST.sec=k;rendre()}};
 if(pn&&m)return {k:'Mise en service '+m[1]+' / '+m[2],b:pn.t.replace(/^\d+\.\s*/,'').replace(/\s*auto$/,''),s:'Prochaine étape · '+depuis(c.suivi&&c.suivi.vu),go:function(){ST.sec=VERS[pn.k]||'mes';rendre()}};
 return {k:'Où on en est',b:x?x[1]:'Tout va bien',s:[c.actif?'Actif':'Accès coupé',depuis(c.suivi&&c.suivi.vu),m&&m[1]===m[2]?'opérationnel':''].filter(Boolean).join(' · '),dot:x?'':'ok',go:function(){ST.sec='acces';rendre()}}}

/* ---------- Réglages : une ligne par réglage, chacun s'ouvre en fenêtre ---------- */
var RIC=[[/^Double/,'bouclier'],[/^Face ID/,'faceid'],[/^Poser les clés/,'cles'],[/^E-mail/,'mail'],[/^SMS/,'sms'],[/^Sauvegardes des/,'sauv'],[/^Sauvegarde$/,'telecharger'],[/^Base Cliky/,'ckl']];
function cartesReg(){return $$('#reglages>.card')}
function etatReg(cd,i){if(i===0&&data().deuxfa===false)return 'À activer';var p=$('.pill',cd);if(p)return txt(p).replace(/^●\s*/,'');var m=$('p.mu,.mu',cd);if(!m)return '';var t=txt(m);
 if(/^Pas encore branché|^Pas activé|^Pas branché/.test(t))return t.split(/[.:]/)[0];return t.slice(0,70)}
function reglagesHub(){var C=cartesReg(),rows=C.map(function(cd,i){var t=txt($('h2',cd)),ic='reglages';RIC.forEach(function(x){if(x[0].test(t))ic=x[1]});
 var e=etatReg(cd,i),al=!!$('.pill.al',cd)||/^Pas (encore )?branch|absent/.test(e)||(i===0&&data().deuxfa===false);
 return N.li({at:'data-adr="'+i+'"',ic:IC[ic],b:t,s:e,al:al})});
 var h=N.grp('',rows);if(RH._h!==h){RH._h=h;RH.innerHTML=h;caler(RH,'force')}else caler(RH)}
RH.addEventListener('click',function(e){var b=e.target.closest('[data-adr]');if(b)ouvrirReg(+b.dataset.adr)});
function ouvrirReg(i){ST.reg=i;rendre()}

/* ---------- Alertes ---------- */
function ouvrirAlertes(){ST.win='alertes';rendre();A.api('/admin/alertes',{method:'POST',body:{}}).then(function(){A.alertesMaj&&A.alertesMaj()},function(){})}
function alertes(){var G=groupes(),o=G.filter(function(g){return !g.resolu}),r=G.filter(function(g){return g.resolu}),j=A.alertes||{},z=$('#ad-alz');
 var li=function(g){var ok=!!g.resolu,par=ok?(g.par==='auto'?(PAR.auto[g.service]||'Le service remarche'):PAR[g.par]||''):'';
  return N.li({ic:ok?IC.ok:IC.alerte,b:nomA(g),s:(g.fois>1?g.fois+' fois, du '+quand(g.premiere).replace(/^le /,'')+' au '+quand(g.derniere).replace(/^le /,''):quand(g.premiere).replace(/^./,function(c){return c.toUpperCase()}))+(ok?' · '+par:''),v:ok?'Réglé '+quand(g.resolu).replace(/ à .*/,''):'',al:!ok})};
 var h=(o.length?N.grp('En cours',o.map(li).concat(o.map(function(g){return N.li({b:'Où regarder',s:g.ou||'',cl:'ad-ou'})})).concat([N.li({at:'data-regle="1"',b:'C\'est réglé',s:'Je l\'ai réparé à la main',cl:'ad-btnl'})])):'')+
  (r.length?N.grp('Réglé',r.map(li)):'')+(G.length?'':N.grp('',[N.li({ic:IC.ok,b:'Aucune panne',s:'Claude, Google, sauvegardes et coût de Cliky vont bien'})]))+
  (j.mail&&j.mail!=='branché'?'<div class="nsl-g ad-gp"><div class="nsl-c"><p class="nsl-r ad-txt">E-mail d\'alerte pas encore branché (secret ALERTE_EMAIL) : les alertes arrivent ici et en notification.</p></div></div>':'');
 if(z._h!==h){z._h=h;z.innerHTML=h;caler(z,'force')}else caler(z)}
AL.addEventListener('click',function(e){var b=e.target.closest('[data-regle]');if(!b)return;b.disabled=true;A.api('/admin/alertes',{method:'POST',body:{regle:true}}).then(function(){A.toast('Marqué comme réglé');A.alertesMaj&&A.alertesMaj()},function(er){b.disabled=false;A.toast(er.message)})});
addEventListener('pc-alertes',function(){plus()});

/* =====================================================================
   ON POSE TOUT
   ===================================================================== */
var ZONE=null,NEUF=false;
function montre(cd,on){cd.classList.toggle('ad-on',on)}
function rendre(){cloche();var E=ecran(),D=data();
 R.classList.toggle('ad-login',E.v==='login');AL.hidden=E.v!=='alertes';
 $$('.wrap>section').forEach(function(s){s.classList.toggle('ad-cache',E.v==='alertes')});
 ACC.hidden=!(E.v==='liste'&&E.tab==='clients');
 var zone=null;
 if(E.v==='login'){var lg=$('#v-login');lg.classList.add('nsl','ad-z');
  haut({t:E.fid?'Admin verrouillé':'Admin ProClik',s:'',acc:0});
  /* le code et Face ID en lignes ; « Entrer » (ou « Ouvrir avec Face ID ») dans la barre noire */
  enLignes(lg,null);var pr=E.fid?$('#afgo'):$('#ago');barre('wb',{prim:pr,primIc:E.fid?IC.faceid:IC.go,retour:null,annuler:'',ferme:''});WB.classList.add('ad-seul');zone=lg}
 else WB.classList.remove('ad-seul');
 if(E.v==='alertes'){var G=groupes(),o=G.filter(function(g){return !g.resolu}).length;
  haut({t:'Alertes',s:o?pl(o,'problème')+' en cours':'Tout est réglé',x:1});alertes();barre('wb',{retour:fermerAlertes});zone=$('#ad-alz')}
 if(E.v==='liste'){var t=E.tab;
  $$('#v-liste>[id^=p-]').forEach(function(p){p.classList.remove('nsl','ad-z')});
  if(t==='clients'){haut({pre:jour(),t:salut(),acc:1,hero:heroAccueil()});accueil();barre('nav','clients');zone=$('#ad-cz')}
  else if(t==='reglages'){var C=cartesReg();
   if(E.reg!=null&&C[E.reg]){var cd=C[E.reg];C.forEach(function(x){montre(x,x===cd)});RH.hidden=true;PR.classList.add('ad-un');
    cd.classList.add('nsl','ad-z');enLignes(cd,null);var pr2=primaire(cd);
    haut({t:txt($('h2',cd)),s:'',back:'Réglages',x:1});barre('wb',pr2&&/^Enregistrer/.test(txt(pr2))?{prim:pr2,retour:fermerReg}:{retour:fermerReg});zone=cd}
   else{ST.reg=null;C.forEach(function(x){montre(x,false)});RH.hidden=false;PR.classList.remove('ad-un');
    haut({t:'Réglages',s:D.deuxfa?'Double sécurité activée':'Double sécurité à activer'});reglagesHub();barre('nav','reglages');zone=RH}}
  else{var p=$('#p-'+t);p.classList.add('nsl','ad-z');[].forEach.call(p.children,function(ch){enLignes(ch,null)});
   if(t==='messages'){var n=$$('#messages>.card .ad-h2').length;haut({t:'Messages',s:n?pl(n,'client')+' vous '+(n>1?'ont':'a')+' écrit':'Les messages de vos clients'});barre('nav','messages')}
   else if(t==='journal'){var jn=$$('#journal .jl').length;haut({t:'Journal',s:jn?jn+' dernier'+(jn>1?'s':'')+' événement'+(jn>1?'s':''):'Tout ce qui se passe'});barre('nav','journal')}
   else{var TT={apprend:'Cliky apprend',conso:'Coût de Cliky',notifs:'Notifications'},SS={apprend:nbVerif()?pl(nbVerif(),'produit')+' à vérifier':'Rien à vérifier',conso:'Ce que coûtent les lectures de Cliky',notifs:'Messages, produits, signalements, pannes'};
    haut({t:TT[t]||t,s:SS[t]||'',x:1});barre('wb',{retour:function(){vaOnglet('clients')}})}
   zone=p}}
 if(E.v==='fiche'){var c=courant(),Rb=rubriques();
  if(E.neuf){var f0=Rb[0]&&Rb[0].el;if(f0){f0.classList.add('nsl','ad-z');montre(f0,true);enLignes(f0,null)}FH.hidden=true;
   haut({t:'Nouveau client',s:'',x:1});barre('wb',{prim:$('#fsave'),retour:function(){$('#retour').click()}});zone=f0}
  else{if(NEUF&&!ST.sec)ST.sec='mes';
   if(c&&ST.fid!==c.id){ST.fid=c.id;if(!NEUF)ST.sec=null}
   var r=Rb.filter(function(x){return x.k===ST.sec})[0];if(!r)ST.sec=null;
   Rb.forEach(function(x){montre(x.el,!!r&&x===r)});FH.hidden=!!r;
   if(r){r.el.classList.add('nsl','ad-z');enLignes(r.el,null);var pr3=primaire(r.el);
    haut({t:r.k==='infos'?'Fiche':r.nom,s:phrase(r.k,c,r.el),back:c?c.entreprise:'',x:1});
    barre('wb',pr3?{prim:pr3,retour:fermerSec}:{retour:fermerSec});zone=r.el}
   else{haut({t:c?c.entreprise:'Client',s:c?[c.activite,c.prenom,c.actif?'':'accès coupé'].filter(Boolean).join(' · '):'',x:1,hero:c?heroFiche(c):null});
    if(c)ficheHub(c,Rb);barre('wb',{retour:function(){$('#retour').click()}});zone=FH}}
  NEUF=!!E.neuf}else NEUF=false;
 ZONE=zone;
 /* la barre et la carte ont pris leur place : on coupe la zone en pages au-dessus de la barre */
 if(zone&&zone!==$('#ad-cz')&&zone!==FH&&zone!==RH&&zone!==$('#ad-alz'))caler(zone)}
function fermerSec(){ST.sec=null;rendre()}
function fermerReg(){ST.reg=null;rendre()}
function fermerAlertes(){ST.win=null;rendre()}
X.addEventListener('click',function(){var E=ecran();if(E.v==='alertes')return fermerAlertes();if(E.v==='fiche'){ST.sec=null;$('#retour').click();return}if(E.v==='liste'){if(E.reg!=null)return fermerReg();vaOnglet('clients')}});
$('#ad-back').addEventListener('click',function(){var E=ecran();if(E.v==='fiche')return fermerSec();if(E.reg!=null)return fermerReg();rendre()});
NAV.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('ad-plus')){ST.win=null;var n=$('#nouveau');if(n)n.click();setTimeout(rendre,30);return}
 ST.reg=null;vaOnglet(b.dataset.ad)});
/* un retour de « Nouveau client » ou d'une fiche : on revient à l'Accueil comme on l'a laissé */
function plus(){clearTimeout(plus.t);plus.t=setTimeout(rendre,30)}
var occ=false;
new MutationObserver(function(M){if(occ)return;if(M.every(function(m){var t=m.target;return TOP.contains(t)||NAV.contains(t)||WB.contains(t)||HERO.contains(t)||ACC.contains(t)&&m.type==='childList'&&t===ACC}))return;
 /* une case qui change de taille (résultat d'un bouton, liste de Sur mesure…) : on recoupe en gardant la page */
 var z=ZONE;if(z&&z.dataset.nslp&&M.some(function(m){return z.contains(m.target)&&m.type==='childList'&&!(m.target.classList&&(m.target.classList.contains('nsl-c')||m.target===z))})){var ch=M.filter(function(m){return z.contains(m.target)})[0];clearTimeout(rendre.z);rendre.z=setTimeout(function(){if(z.offsetParent){var foc=d.activeElement;caler(z,'force');allerA(z,foc&&z.contains(foc)?foc:ch&&ch.target)}},80)}
 plus()}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','aria-selected','disabled']});
addEventListener('resize',function(){clearTimeout(rendre.r);rendre.r=setTimeout(function(){[ZONE,$('#ad-cz'),FH,RH,$('#ad-alz')].forEach(function(z){if(z&&z.offsetParent)caler(z,'force')})},120)});
rendre();
})();
