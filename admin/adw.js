/* Admin ProClik au style du nouvel Espace (Cyril 2/12 : « Tout l'espace admin stp »).
   Comme pdw.js pour le pré-devis : index.html garde toute sa logique, ce fichier range les écrans après coup.
   - Accueil : 2 widgets (Clients, Cliky apprend) + tuiles Messages / Journal / Réglages / Nouveau client ; les anciens onglets
     sont cachés et touchés par les tuiles. Le contenu dessous défile seul dans son bloc : la page ne bouge pas.
   - Liste des clients : une ligne par client (rond à initiales + point d'état, nom, l'essentiel, ›).
   - Fiche client : en-tête (rond ‹, état, nom) + widgets Mise en service / Accès + une tuile par rubrique ;
     toucher une tuile ouvre la rubrique seule (rond ‹ pour revenir). Rien n'est enlevé : mêmes boutons, mêmes actions. */
(function(){'use strict';
var A=window.PCADM;if(!A)return;
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))},esc=A.esc;
d.documentElement.classList.add('adw');
var P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={
 clients:P+'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.3.1 4 1.6 4.5 4.3"/></svg>',
 messages:P+'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/></svg>',
 apprend:P+'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/><circle cx="12" cy="3.5" r=".8"/></svg>',
 journal:P+'<path d="M7 4h10a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
 reglages:P+'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.3 14H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.3V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 plus:P+'<path d="M12 5v14M5 12h14"/></svg>',
 retour:P+'<path d="M15 5l-7 7 7 7"/></svg>',
 sortir:P+'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4"/></svg>',
 fiche:P+'<rect x="4" y="5" width="16" height="14" rx="2.5"/><circle cx="9.5" cy="11" r="2"/><path d="M6.8 16c.5-1.4 1.5-2.1 2.7-2.1s2.2.7 2.7 2.1M14.5 10h3M14.5 13.5h3"/></svg>',
 acces:P+'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2"/></svg>',
 sante:P+'<path d="M3 12h4l2-4 3 8 2-4h7"/></svg>',
 abo:P+'<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9"/></svg>',
 sms:P+'<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16a1 1 0 0 1-1-1z"/><path d="M8.5 9h7M8.5 12h4.5"/></svg>',
 cles:P+'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/></svg>',
 mes:P+'<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7V20h3.3l5.2-5.2a4 4 0 0 0 5-5.3l-2.4 2.4-2.6-.6-.6-2.6z"/></svg>',
 sm:P+'<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/></svg>',
 notes:P+'<path d="M7 4h7l4 4v12H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M14 4v4h4M9 12h6M9 16h4"/></svg>',
 ident:P+'<path d="M4 20V9l8-5 8 5v11"/><path d="M9.5 20v-5.5h5V20M4 20h16"/></svg>',
 cliky:P+'<path d="M12 3l1.8 4.6L18 9.4l-4.2 1.8L12 16l-1.8-4.8L6 9.4l4.2-1.8zM18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
 sauv:P+'<path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1-.5 8.5z"/><path d="M12 11v5M9.8 13.8L12 16l2.2-2.2"/></svg>',
 donnees:P+'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/></svg>',
 conso:P+'<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.6.8-2.6 2s1.1 1.7 2.6 2 2.6.8 2.6 2-1.1 2-2.6 2c-1.2 0-2.2-.5-2.7-1.4M12 6.3v1.5M12 16.2v1.5"/></svg>',
 bugs:P+'<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 12v8M9 5.5l1.5 2.5M15 5.5 13.5 8M4 12h3M17 12h3M4.5 18l2.7-1.5M19.5 18l-2.7-1.5M4.5 7l2.7 1.5M19.5 7l-2.7 1.5"/></svg>',
 archiver:P+'<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.5"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9M10 13h4"/></svg>'};
/* Rubriques de la fiche, reconnues par le titre de leur bloc. */
var SECS=[['acces',/^Accès du client/,'Accès','c-b'],['sante',/^Santé/,'Santé','c-v'],['abo',/^Abonnement/,'Abonnement','c-v'],['cles',/^Clés GHL/,'Clés','c-l'],['sms',/^SMS à son nom/,'SMS','c-b'],
 ['mes',/^Mise en service/,'Mise en service','c-l'],['sm',/^Sur mesure/,'Sur mesure','c-p'],['notes',/^Notes/,'Notes','c-b'],['ident',/^Identité/,'Identité','c-p'],
 ['cliky',/^Cliky/,'Cliky','c-l'],['sauv',/^Sauvegardes/,'Sauvegardes','c-b'],['donnees',/^Données/,'Données','c-p'],['bugs',/^Bugs/,'Bugs','c-o'],['archiver',/^Archiver/,'Archiver','c-o']];
function data(){try{return (A.donnees&&A.donnees())||{clients:[]}}catch(e){return {clients:[]}}}
function initiales(n){var m=String(n||'?').replace(/[^A-Za-zÀ-ÿ0-9 ]/g,' ').trim().split(/\s+/);return ((m[0]||'?').charAt(0)+(m[1]?m[1].charAt(0):'')).toUpperCase()}
/* Ce qui cloche chez un client, du plus grave au moins grave. */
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

/* ---------- en-tête ---------- */
var h1=$('header h1');if(h1)h1.innerHTML='ProClik<sup>ADMIN</sup>';
var so=$('#sortir');if(so){so.innerHTML=IC.sortir;so.setAttribute('aria-label','Sortir');so.title='Sortir'}

/* ---------- la page tient à l'écran : le bloc du dessous défile seul ---------- */
function remplir(){$$('.adw-pan').forEach(function(p){if(!p.offsetParent){p.style.maxHeight='';return}var t=p.getBoundingClientRect().top,h=innerHeight-t-Math.max(14,parseFloat(getComputedStyle(d.body).paddingBottom)||14);
 p.style.maxHeight=h>150?h+'px':''})}
addEventListener('resize',function(){clearTimeout(remplir.t);remplir.t=setTimeout(remplir,80)});

/* ---------- Accueil : widgets + tuiles ---------- */
var L=$('#v-liste'),TABS=$('#v-liste>.tabs');
var G=d.createElement('div');G.className='adw-g';G.id='adw-acc';
if(L&&TABS)L.insertBefore(G,TABS);
['p-clients','p-messages','p-apprend','p-conso','p-journal','p-reglages','p-notifs'].forEach(function(id){var e=$('#'+id);if(e)e.classList.add('adw-pan')});
function tabSel(){var b=$('#v-liste>.tabs [aria-selected=true]');return b?b.dataset.tab:'clients'}
function nbVerif(){var t=$('[data-tab=apprend]'),m=t&&/\((\d+)\)/.exec(t.textContent);return m?+m[1]:0}
/* Coût de Cliky du mois (5/12), pour le widget : chargé une fois, puis à chaque retour à l'Accueil. */
var CONSO=null,CONSO_T=0;
function consoResume(){if(!window.PCCONSO||Date.now()-CONSO_T<30000)return;CONSO_T=Date.now();
 PCCONSO.resume().then(function(j){var t=j.total||{n:0,usd:0},v=+t.usd||0;CONSO={p:(v>=.1||!v?v.toFixed(2):v.toFixed(3)).replace('.',',')+' $',s:t.n?t.n+' lecture'+(t.n>1?'s':'')+' ce mois-ci':'Aucune lecture ce mois-ci'};accueil()},function(){})}
function accueil(){if(!G.parentNode)return;consoResume();var D=data(),C=(D.clients||[]).filter(function(c){return !c.archive}),S=C.map(souci).filter(Boolean),al=S.filter(function(s){return s[0]==='al'}).length,sel=tabSel(),nv=nbVerif();
 var tuile=function(k,nom,cls,extra){return '<button type="button" class="adw-w adw-r'+(k==='nouveau'?' adw-go':'')+'" data-adwt="'+k+'" aria-selected="'+(sel===k)+'"><span class="adw-ri '+cls+'">'+IC[k==='nouveau'?'plus':k]+'</span><span class="adw-rn">'+nom+'</span>'+(extra||'')+'</button>'};
 G.innerHTML='<button type="button" class="adw-w adw-M" data-adwt="clients" aria-selected="'+(sel==='clients')+'"><span class="adw-h"><span class="adw-i c-b">'+IC.clients+'</span><span class="adw-n">'+C.length+'</span></span><span><span class="adw-cap">Clients</span><span class="adw-s'+(al?' al':S.length?' w':' ok')+'">'+(al?al+' à régler':S.length?S.length+' petite'+(S.length>1?'s':'')+' chose'+(S.length>1?'s':'')+' à faire':'Tout va bien')+'</span></span></button>'+
  '<button type="button" class="adw-w adw-M" data-adwt="apprend" aria-selected="'+(sel==='apprend')+'"><span class="adw-h"><span class="adw-i c-l">'+IC.apprend+'</span><span class="adw-n">'+nv+'</span></span><span><span class="adw-cap">Cliky apprend</span><span class="adw-s'+(nv?' w':'')+'">'+(nv?'produit'+(nv>1?'s':'')+' à vérifier':'Rien à vérifier')+'</span></span></button>'+
  '<button type="button" class="adw-w adw-W" data-adwt="conso" aria-selected="'+(sel==='conso')+'"><span class="adw-i c-o">'+IC.conso+'</span><span class="adw-Wt"><span class="adw-cap">Coût de Cliky</span><span class="adw-s">'+esc(CONSO?CONSO.s:'ce mois-ci')+'</span></span><span class="adw-n">'+esc(CONSO?CONSO.p:'…')+'</span></button>'+
  tuile('messages','Messages','c-v')+tuile('journal','Journal','c-p')+tuile('reglages','Réglages','c-o',D.deuxfa===false?'<i class="adw-b w">!</i>':'')+tuile('nouveau','Nouveau','');
 remplir()}
G.addEventListener('click',function(e){var b=e.target.closest('[data-adwt]');if(!b)return;var k=b.dataset.adwt;
 if(k==='nouveau'){var n=$('#nouveau');if(n)n.click();return}
 var t=$('#v-liste>.tabs [data-tab='+k+']');if(t)t.click();accueil();setTimeout(remplir,60)});

/* ---------- liste des clients ---------- */
var LI=$('#liste'),enCours=0;
function liste(){if(!LI||enCours)return;var cartes=$$('#liste>.card [data-id]');if(!cartes.length&&!$('#liste>.card'))return;
 var D=data(),par={};(D.clients||[]).forEach(function(c){par[c.id]=c});
 var h='<div class="adw-l"><div class="adw-lt"><span>Vos clients <span class="mu" style="font-weight:600">'+cartes.length+'</span></span></div>'+cartes.map(function(b){var c=par[b.dataset.id]||{id:b.dataset.id,entreprise:b.textContent},s=souci(c),on=Object.keys(c.options||{}).filter(function(k){return c.options[k]}).length;
  return '<button type="button" class="adw-li" data-adwid="'+esc(c.id)+'"><span class="adw-av">'+esc(initiales(c.entreprise||c.id))+'<i class="'+(s?s[0]:'')+'"></i></span><span class="adw-ln"><b>'+esc(c.entreprise||c.id)+'</b>'+
   (s?'<span class="'+s[0]+'">'+esc(s[1])+'</span>':'<span>'+esc([c.activite,depuis(c.suivi&&c.suivi.vu),on?on+' option'+(on>1?'s':''):''].filter(Boolean).join(' · '))+'</span>')+'</span><span class="adw-chev" aria-hidden="true">›</span></button>'}).join('')+'</div>';
 enCours=1;var old=$('#liste>.adw-l');if(old)old.remove();LI.insertAdjacentHTML('afterbegin',h);enCours=0;
 var va=$('#voirarch');if(va){va.style.marginTop='10px'}
 accueil()}
var aMoi=function(n){return n.nodeType===1&&n.classList&&n.classList.contains('adw-l')};
if(LI){new MutationObserver(function(M){if(M.every(function(m){return [].every.call(m.addedNodes,aMoi)&&[].every.call(m.removedNodes,aMoi)}))return;liste()}).observe(LI,{childList:true});
 LI.addEventListener('click',function(e){var b=e.target.closest('[data-adwid]');if(!b)return;var v=$('#liste>.card [data-id="'+b.dataset.adwid.replace(/"/g,'\\"')+'"]');if(v)v.click()})}

/* ---------- fiche client ---------- */
var F=$('#fiche'),SEC=null,IDF=null,TETE=null,fait=0;
function infoFiche(){var D=data(),id=A.courant&&A.courant();return (D.clients||[]).filter(function(c){return c.id===id})[0]||null}
function rubriques(){return $$('#fiche>.card').map(function(cd,i){var t=(($('h2',cd)||{}).textContent||'').trim(),s=null;
 if(i===0)s=['infos',null,'Fiche','c-b'];else SECS.forEach(function(x){if(!s&&x[1].test(t))s=x});return {el:cd,k:s?s[0]:'r'+i,nom:s?s[2]:t,cls:s?s[3]:'c-n',titre:t}})}
function ouvrir(k){SEC=k;var R=rubriques(),ok=0;R.forEach(function(r){var on=r.k===k;r.el.classList.toggle('adw-on',on);if(on)ok=1});if(!ok)SEC=null;
 var g=$('#adw-fg');if(g)g.hidden=!!SEC;var tt=$('#adw-ft');if(tt){var r=R.filter(function(x){return x.k===SEC})[0];tt.textContent=r?r.nom:''}
 F.classList.toggle('adw-pan',!!SEC);F.scrollTop=0;scrollTo(0,0);setTimeout(remplir,30)}
function badge(cd){if(!cd)return '';if($('.pill.al,.err:not(:empty)',cd))return '<i class="adw-b">!</i>';if($('.pill.w',cd))return '<i class="adw-b w">!</i>';return ''}
function fiche(){if(!F||fait)return;var R=rubriques();if(!R.length)return;fait=1;
 var c=infoFiche(),neuf=R.length===1;
 F.classList.toggle('adw-neuf',neuf);
 var id=c?c.id:'';if(id!==IDF){SEC=null;IDF=id}
 var s=c?souci(c):null,act=c&&c.actif;
 if(TETE)TETE.remove();
 TETE=d.createElement('div');TETE.className='adw-tete';
 TETE.innerHTML='<button type="button" class="adw-rd" id="adw-back" aria-label="Retour">'+IC.retour+'</button><div class="adw-t"><small>'+(neuf?'Remplissez ce que vous avez':'<span class="adw-dot'+(s?' '+s[0]:'')+'"></span>'+esc(s?s[1]:act?'Actif':'Accès coupé')+(c&&c.activite?' · '+esc(c.activite):''))+'</small><b id="adw-fn">'+esc(neuf?'Nouveau client':c?c.entreprise:R[0].titre)+'</b><small id="adw-ft" style="margin-top:2px"></small></div>';
 F.parentNode.insertBefore(TETE,F);
 $('#adw-back').onclick=function(){if(SEC){ouvrir(null);fiche2()}else{var r=$('#retour');if(r)r.click()}};
 var old=$('#adw-fg');if(old)old.remove();
 if(!neuf){
  var ms=R.filter(function(r){return r.k==='mes'})[0],m=ms&&/(\d+)\s*\/\s*(\d+)/.exec(ms.titre),pc=m?Math.round(+m[1]/+m[2]*100):0;
  var ac=c?(c.acces||''):'';
  var g=d.createElement('div');g.className='adw-g';g.id='adw-fg';
  g.innerHTML=(ms?'<button type="button" class="adw-w adw-M adw-ms" data-adws="mes"><span class="adw-ring" style="--p:'+pc+'"><span>'+(m?m[1]+'/'+m[2]:'')+'</span></span><span><span class="adw-cap" style="margin:0">Mise en service</span><span class="adw-s'+(m&&m[1]===m[2]?' ok':' w')+'">'+(m&&m[1]===m[2]?'Opérationnel':'étapes faites')+'</span></span></button>':'')+
   '<button type="button" class="adw-w adw-M" data-adws="acces"><span class="adw-h"><span class="adw-i c-b">'+IC.acces+'</span></span><span><span class="adw-cap">Accès</span><span class="adw-s'+(!act?' al':ac==='mot de passe choisi'?' ok':' w')+'">'+esc(!act?'Accès coupé':ac||'')+'</span><span class="adw-s">'+esc(c?depuis(c.suivi&&c.suivi.vu):'')+'</span></span></button>'+
   R.filter(function(r){return r.k!=='mes'&&r.k!=='acces'}).map(function(r){return '<button type="button" class="adw-w adw-r" data-adws="'+r.k+'"><span class="adw-ri '+r.cls+'">'+(IC[r.k]||IC.fiche)+'</span><span class="adw-rn">'+esc(r.nom)+'</span><span data-adwb="'+r.k+'">'+badge(r.el)+'</span></button>'}).join('');
  F.parentNode.insertBefore(g,F);
  g.addEventListener('click',function(e){var b=e.target.closest('[data-adws]');if(b){ouvrir(b.dataset.adws)}});
 }
 ouvrir(neuf?null:SEC);fait=0}
/* Les rubriques qui se chargent après (Cliky, Sauvegardes, Données) mettent leur pastille à jour. */
function fiche2(){rubriques().forEach(function(r){var b=$('[data-adwb="'+r.k+'"]');if(b)b.innerHTML=badge(r.el)})}
if(F){new MutationObserver(function(M){var direct=M.some(function(m){return m.target===F});if(direct)fiche();else{clearTimeout(fiche2.t);fiche2.t=setTimeout(fiche2,120)}}).observe(F,{childList:true,subtree:true})}
/* Retour à la liste : on enlève l'en-tête de la fiche. */
var vf=$('#v-fiche');if(vf)new MutationObserver(function(){if(vf.hidden){if(TETE){TETE.remove();TETE=null}var g=$('#adw-fg');if(g)g.remove();SEC=null;F.classList.remove('adw-pan');setTimeout(remplir,30)}}).observe(vf,{attributes:true,attributeFilter:['hidden']});
var vl=$('#v-liste');if(vl)new MutationObserver(function(){if(!vl.hidden){accueil();liste();setTimeout(remplir,30)}}).observe(vl,{attributes:true,attributeFilter:['hidden']});
/* Le nombre de produits à vérifier arrive après (titre de l'ancien onglet) : on suit. */
var ta=$('[data-tab=apprend]');if(ta)new MutationObserver(accueil).observe(ta,{childList:true,characterData:true,subtree:true});
/* Les panneaux se remplissent après coup : on recale leur hauteur. */
$$('.adw-pan').forEach(function(p){new MutationObserver(function(){clearTimeout(remplir.t);remplir.t=setTimeout(remplir,60)}).observe(p,{childList:true})});
['deuxfa-bandeau','alertes-bandeau'].forEach(function(id){var e=$('#'+id);if(e)new MutationObserver(function(){accueil()}).observe(e,{childList:true})});
/* ---------- l'intérieur des pages en widgets (Cyril 2/12 : « tu as fait toutes les pages ? ») ----------
   Chaque champ (titre + case + aide) devient un petit widget ; les interrupteurs deviennent des tuiles ;
   les longs textes d'explication tiennent sur 2 lignes (toucher = tout lire). */
function ad(e,c){if(e&&!e.classList.contains(c))e.classList.add(c)}
function estCtrl(e){return e&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName)}
function grouper(z){$$('label.f',z).forEach(function(l){if(l.parentNode.classList.contains('adw-fw'))return;
  var w=d.createElement('div');w.className='adw-fw';l.parentNode.insertBefore(w,l);w.appendChild(l);
  var n=w.nextSibling,vu=0;
  while(n){var nx=n.nextSibling;
   if(n.nodeType===3){if(!n.textContent.trim()){w.appendChild(n);n=nx;continue}break}
   if(n.nodeType!==1)break;
   if(n.matches('label.f,button,.btn,h2,h3,details,.err,#ares,.adw-fw,.ck-row,[id$=save]'))break;
   if(vu&&!n.matches('.mu,datalist,small,.opts'))break;
   if(estCtrl(n)||n.matches('.opts,.res,.row,.ck-g'))vu=1;
   w.appendChild(n);n=nx}
  var ct=[].filter.call(w.children,estCtrl)[0];if(ct&&(ct.type==='email'||ct.tagName==='TEXTAREA'||(ct.value||ct.placeholder||'').length>16||(l.textContent||'').length>30))w.classList.add('adw-fwl');
  if($('.opts',w))w.classList.add('adw-fwo');if($('.ck-g,.row',w))w.classList.add('adw-fwl');if($('.res',w))w.classList.add('adw-fwr');
  [].forEach.call(w.children,function(x){if(x.matches('.mu'))x.classList.add('adw-aide')})})}
function textes(z){$$('p.mu,div.mu',z).forEach(function(p){if(p.classList.contains('adw-cl')||p.closest('.adw-fw'))return;
  if(p.children.length>2||(p.textContent||'').length<=80)return;
  p.classList.add('adw-cl');p.addEventListener('click',function(){p.classList.toggle('adw-ouv')})})}
function zone(cd){if(!cd)return;ad(cd,'adw-z');
 var t=$('h2',cd);if(t&&cd.closest('#fiche')&&!F.classList.contains('adw-neuf'))ad(t,'adw-h2x');
 grouper(cd);textes(cd)}
function zones(){var on=$('#fiche>.card.adw-on');if(on)zone(on);if(F&&F.classList.contains('adw-neuf'))$$('#fiche>.card').forEach(zone);
 ['#p-reglages','#p-messages','#p-journal','#p-apprend'].forEach(function(s){var p=$(s);if(p&&!p.hidden)$$('.card',p).forEach(function(c){ad(c,'adw-pc');grouper(c);textes(c)})});
 var lg=$('#v-login');if(lg&&!lg.hidden)grouper(lg)}
new MutationObserver(function(){clearTimeout(zones.t);zones.t=setTimeout(zones,40)}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
zones();
if(TABS)new MutationObserver(function(){accueil()}).observe(TABS,{attributes:true,subtree:true,attributeFilter:['aria-selected']});
accueil();liste();
})();
