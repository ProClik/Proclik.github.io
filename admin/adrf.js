/* Admin ProClik au nouveau style de l'Espace (Cyril 6/12 : « Tu peux mettre l'espace admin dans le nouveau style ? »).
   Même principe que rf.js pour l'Espace : index.html et adw.js gardent toute leur logique, ce fichier pose les mêmes briques par-dessus :
   - en haut, le bloc noir collé en haut (logo, titre, et l'essentiel de l'écran) ;
   - dessous, des tuiles et des cartes blanches ; seule une liste défile, dans son bloc, avec un fondu ;
   - en bas, la barre noire toujours visible (Accueil, Messages, Journal, Réglages) et le rond + (nouveau client).
   Rien n'est enlevé : les boutons des barres touchent les vrais onglets, le rond ‹ touche le vrai retour. */
(function(){'use strict';
var A=window.PCADM;if(!A)return;
var d=document,R=d.documentElement,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))},esc=A.esc;
R.classList.add('adrf');
var P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={
 accueil:P+'<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/></svg>',
 messages:P+'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/></svg>',
 journal:P+'<path d="M7 4h10a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h6M9 17h3"/></svg>',
 reglages:P+'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 9 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.3 14H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 9a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3.3V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
 plus:P+'<path d="M12 5v14M5 12h14"/></svg>',
 retour:P+'<path d="M15 5l-7 7 7 7"/></svg>',
 alerte:P+'<path d="M12 4 3 19.5h18z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
 ok:P+'<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.5 2.5 5-5.2"/></svg>',
 cle:P+'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M14 9l2 2"/></svg>',
 cadenas:P+'<rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>'};
var LOGO='<div class="adrf-logo" aria-hidden="true"><svg viewBox="29.5 18 53 53"><path fill-rule="evenodd" d="M30.50 44.50A25.50 25.50 0 1 1 81.50 44.50A25.50 25.50 0 1 1 30.50 44.50ZM63.73 62.22A19.34 19.34 0 1 0 48.27 62.22A3.92 3.92 0 0 0 53.76 58.63L53.76 55.71A2.24 2.24 0 0 1 58.24 55.71L58.24 58.63A3.92 3.92 0 0 0 63.73 62.22Z" fill="#F4F4F5"/><circle cx="56" cy="42.82" r="4.71" fill="#D2AE72"/></svg></div>';

function data(){try{return (A.donnees&&A.donnees())||{clients:[]}}catch(e){return {clients:[]}}}
function courant(){var id=A.courant&&A.courant();return (data().clients||[]).filter(function(c){return c.id===id})[0]||null}
/* Même ordre que adw.js : ce qui cloche chez un client, du plus grave au moins grave. */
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
/* « Sauvegarde à régler : BRS, ProClik Test » : un souci, puis les clients concernés. */
function resume(L){var par={},ordre=[];L.forEach(function(x){var k=x[1][1];if(!par[k]){par[k]=[];ordre.push(k)}par[k].push(x[0].entreprise||x[0].id)});
 return ordre.map(function(k){return k+' : '+par[k].join(', ')}).join(' · ')}
function salut(){var h=new Date().getHours();return (h>=18||h<5?'Bonsoir':'Bonjour')+' Cyril'}
function pl(n,m){return n+' '+m+(n>1?'s':'')}

/* ---------- le bloc noir du haut ---------- */
var W=$('.wrap'),HD=$('header');if(!W||!HD)return;
var TOP=d.createElement('div');TOP.id='adrf-top';TOP.className='adrf-b';
TOP.innerHTML=LOGO;W.insertBefore(TOP,W.firstChild);TOP.appendChild(HD);
var BK=d.createElement('button');BK.type='button';BK.id='adrf-back';BK.className='adrf-rd';BK.setAttribute('aria-label','Retour');BK.innerHTML=IC.retour;HD.insertBefore(BK,HD.firstChild);
var ESS=d.createElement('div');ESS.className='adrf-ess';TOP.appendChild(ESS);
BK.addEventListener('click',function(){var b=$('#adw-back');if(b)b.click();else{var r=$('#retour');if(r)r.click()}});
var H1=$('h1',HD),SM=$('small',HD);

/* ---------- la barre du bas ---------- */
var NAV=d.createElement('nav');NAV.id='adrf-nav';NAV.setAttribute('aria-label','Menu');
var BAR=[['accueil','Accueil','clients'],['messages','Messages','messages'],['journal','Journal','journal'],['reglages','Réglages','reglages']];
NAV.innerHTML='<div class="adrf-pil">'+BAR.map(function(b){return '<button type="button" data-adrf="'+b[2]+'">'+IC[b[0]]+'<span>'+b[1]+'</span></button>'}).join('')+'</div><button type="button" class="adrf-plus" aria-label="Nouveau client">'+IC.plus+'</button>';
d.body.appendChild(NAV);
function versListe(){var f=$('#v-fiche');if(f&&!f.hidden){var r=$('#retour');if(r)r.click()}}
NAV.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('adrf-plus')){versListe();var n=$('#nouveau');if(n)n.click();return}
 versListe();var t=$('#v-liste>.tabs [data-tab='+b.dataset.adrf+']');if(t)t.click();rendre()});

/* ---------- quel écran est affiché ---------- */
function ecran(){var lg=$('#v-login'),fi=$('#v-fiche');
 if(lg&&!lg.hidden)return {v:'login'};
 if(fi&&!fi.hidden){var on=$('#fiche>.card.adw-on'),ft=$('#adw-ft');return {v:'fiche',neuf:!!$('#fiche.adw-neuf'),sec:on?((ft&&ft.textContent)||(($('h2',on)||{}).textContent||'')).trim():''}}
 var b=$('#v-liste>.tabs [aria-selected=true]');return {v:'liste',tab:b?b.dataset.tab:'clients'}}
function nbVerif(){var t=$('[data-tab=apprend]'),m=t&&/\((\d+)\)/.exec(t.textContent);return m?+m[1]:0}
function ligne(ic,b,s,cls){return '<div class="adrf-ev'+(cls?' '+cls:'')+'"><span class="adrf-evi">'+ic+'</span><span class="adrf-evt"><b>'+esc(b)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</span></div>'}
var TITRES={messages:'Messages',journal:'Journal',reglages:'Réglages',apprend:'Cliky apprend',conso:'Coût de Cliky',notifs:'Notifications'};
function contenuHaut(E){var D=data(),C=(D.clients||[]).filter(function(c){return !c.archive});
 if(E.v==='login')return {t:'Admin ProClik',s:'Réservé à Cyril',e:''};
 if(E.v==='fiche'){var c=courant();
  if(E.neuf)return {t:'Nouveau client',s:'Remplissez ce que vous avez',e:'',back:1};
  if(E.sec){var pn=/^Mise en service/.test(E.sec)?prochaine():null;
   return {t:E.sec,s:c?c.entreprise:'',back:1,e:pn?(pn.fini?ligne(IC.ok,'Opérationnel','Toutes les étapes sont faites','ok'):ligne(IC.cle,'Prochaine étape',pn.t.replace(/^\d+\.\s*/,''),'w')):''}}
  if(!c)return {t:'Client',s:'',e:'',back:1};
  var x=souci(c),mes=$('#adw-fg .adw-ring span'),st=[depuis(c.suivi&&c.suivi.vu)];if(mes&&mes.textContent)st.push('mise en service '+mes.textContent);
  return {t:c.entreprise||c.id,s:[c.actif?'Actif':'Accès coupé',c.activite].filter(Boolean).join(' · '),back:1,
   e:x?ligne(IC.alerte,x[1],st.join(' · '),x[0]):ligne(IC.ok,'Tout va bien',st.join(' · '),'ok')}}
 if(E.tab==='clients'){var S=C.map(function(c){return [c,souci(c)]}).filter(function(x){return x[1]}),al=S.filter(function(x){return x[1][0]==='al'});
  var AL=alerteHaut();
  var e=AL&&AL[0]==='al'?AL[1]:al.length?ligne(IC.alerte,pl(al.length,'client')+' à régler',resume(al),'al'):AL?AL[1]:
   S.length?ligne(IC.cle,pl(S.length,'petite chose')+' à faire',resume(S),'w'):
   ligne(IC.ok,'Tout va bien',C.length?pl(C.length,'client')+', rien à régler':'Aucun client pour l\'instant','ok');
  return {t:salut(),s:'',e:e,acc:1}}
 var t=TITRES[E.tab]||'',s='';
 if(E.tab==='messages'){var n=$$('#messages>.card h2').length;s=n?pl(n,'client')+' vous '+(n>1?'ont':'a')+' écrit':'Les messages de vos clients'}
 else if(E.tab==='journal'){var j=$$('#journal .jl').length;s=j?j+' dernier'+(j>1?'s':'')+' événement'+(j>1?'s':''):'Tout ce qui se passe'}
 else if(E.tab==='reglages')s=D.deuxfa?'Double sécurité activée':'Double sécurité à activer';
 else if(E.tab==='apprend'){var v=nbVerif();s=v?pl(v,'produit')+' à vérifier':'Rien à vérifier'}
 else if(E.tab==='conso')s='Ce que coûtent les lectures de Cliky';
 else if(E.tab==='notifs')s='Messages, produits, signalements, pannes';
 return {t:t,s:s,e:''}}

/* ---------- rouge = problème, vert = tout va bien, bien visible sur chaque client (Cyril 6/12) ---------- */
function etats(){var par={};(data().clients||[]).forEach(function(c){par[c.id]=c});
 $$('#liste .adw-li[data-adwid]').forEach(function(b){var c=par[b.dataset.adwid];if(!c)return;var x=souci(c),k=x?x[0]:'ok',t=x?x[1]:'Tout va bien';
  if(b.dataset.adrfE===k+t)return;b.dataset.adrfE=k+t;
  b.classList.remove('adrf-al','adrf-w','adrf-ok');b.classList.add('adrf-'+k);
  var ln=$('.adw-ln',b);if(!ln)return;var old=$('.adrf-etat',ln);if(old)old.remove();
  var sp=$('span',ln);if(x&&sp)sp.hidden=true;
  var e=d.createElement('em');e.className='adrf-etat '+k;e.textContent=t;ln.insertBefore(e,$('b',ln).nextSibling)})}

/* ---------- l'argent : abonnements du mois (Accueil) et, par client, ce qu'il paie et ce qu'il coûte en Cliky (Cyril 6/12) ---------- */
var CJ=null,CJt=0;
function conso(){if(!window.PCCONSO||Date.now()-CJt<60000)return;CJt=Date.now();PCCONSO.resume().then(function(j){CJ={};(j.comptes||[]).forEach(function(x){CJ[x.compte]=x});DERN='';rendre()},function(){})}
function eur(n){return (Math.round(n*100)/100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' €'}
function usd(n){n=+n||0;return (n>=.1||!n?n.toFixed(2):n.toFixed(3)).replace('.',',')+' $'}
var EUR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10.5h9M4 13.5h9"/></svg>';
function argent(){var G=$('#adw-acc');if(!G)return;var C=(data().clients||[]).filter(function(c){return !c.archive&&c.actif}),
 P=C.filter(function(c){return c.abo&&+c.abo.prix>0&&c.abo.statut!=='suspendu'}),tot=P.reduce(function(s,c){return s+(+c.abo.prix)},0),ret=C.filter(function(c){return c.abo&&c.abo.statut==='retard'}).length;
 var h='<span class="adw-i">'+EUR+'</span><span class="adw-Wt"><span class="adw-cap">Abonnements</span><span class="adw-s'+(ret?' al':'')+'">'+(ret?ret+' paiement'+(ret>1?'s':'')+' en retard':P.length?P.length+' client'+(P.length>1?'s':'')+' payant'+(P.length>1?'s':'')+' · HT par mois':'Aucun prix saisi')+'</span></span><span class="adw-n">'+esc(eur(tot))+'</span>';
 var ex=$('#adrf-argent');if(!ex){ex=d.createElement('div');ex.id='adrf-argent';ex.className='adw-w adw-W';var w=$('.adw-W',G);G.insertBefore(ex,w?w.nextSibling:null)}
 if(ex._h!==h){ex._h=h;ex.innerHTML=h}}
function argentFiche(){var c=courant(),t=$('#adw-fg [data-adws=abo]');if(!t||!c)return;var a=c.abo||{},x=CJ&&CJ[c.id];
 var txt=(+a.prix>0?eur(+a.prix)+' / mois':'Pas de prix')+(x?' · Cliky '+usd(x.usd):''),sp=$('.adrf-sub',t);
 if(!sp){sp=d.createElement('span');sp.className='adrf-sub';t.appendChild(sp)}if(sp.textContent!==txt)sp.textContent=txt}

/* ---------- chercher un client (Cyril 6/12) ---------- */
var CH='';
function chercher(){var lt=$('#liste .adw-lt');if(!lt)return;var n=$$('#liste .adw-li').length;var inp=$('#adrf-ch');
 if(!inp){inp=d.createElement('input');inp.id='adrf-ch';inp.type='search';inp.placeholder='Chercher un client';inp.setAttribute('aria-label','Chercher un client');inp.autocomplete='off';inp.value=CH;
  inp.addEventListener('input',function(){CH=inp.value;filtre()});lt.appendChild(inp)}
 filtre()}
function sansAccent(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function filtre(){var q=sansAccent(CH.trim()),par={};(data().clients||[]).forEach(function(c){par[c.id]=c});
 $$('#liste .adw-li').forEach(function(b){var c=par[b.dataset.adwid]||{},t=sansAccent([c.entreprise,c.prenom,c.activite,c.email,c.id].join(' '));b.hidden=!!q&&t.indexOf(q)<0})}

/* ---------- nouveau client guidé : la prochaine étape de la mise en service, en noir, avec son bouton (Cyril 6/12) ---------- */
var VERS={fiche:'infos',ghl:'cles',vf:'cles',acces:'acces'};
function prochaine(){var L=$$('#fiche>.card.adw-on .mes');if(!L.length)return null;var n=null;
 L.forEach(function(m){var x=$('input[data-mes]',m),k=x&&x.dataset.mes,on=!n&&x&&!x.checked;m.classList.toggle('adrf-next',on);if(on)n={m:m,k:k,t:(($('b',m)||{}).textContent||'').trim()};
  var b=$('.adrf-go',m);if(on&&VERS[k]&&!b){b=d.createElement('button');b.type='button';b.className='btn sm go adrf-go';b.textContent='Faire maintenant';b.onclick=function(){var r=$('#adrf-back');if(r)r.click();setTimeout(function(){var t=$('#adw-fg [data-adws='+VERS[k]+']');if(t)t.click()},60)};m.appendChild(b)}
  if(!on&&b)b.parentNode.removeChild(b)});
 return n||{fini:1}}
var NEUF=false;

/* ---------- alertes : pannes des services payants, réglées toutes seules quand ça remarche (Cyril 7/12) ---------- */
var SV={claude:'Claude',google:'Google',sauvegarde:'Sauvegarde',cliky_cout:'Coût de Cliky'};
var CA={credit:'crédit épuisé',cle:'clé refusée',facturation:'facturation coupée',sauvegarde:'pas faite',depense80:'80 % de la limite',depense:'limite dépassée'};
var PAR={auto:{claude:'Claude répond de nouveau (une lecture est passée)',google:'Un trajet a été calculé',sauvegarde:'La sauvegarde suivante est passée'},main:'Vous l\'avez marqué « réglé »',mois:'Nouveau mois : le compteur repart à zéro',limite:'Limite relevée au-dessus du total'};
function nomA(g){return (SV[g.service]||g.titre)+(CA[g.cause]&&g.service!=='sauvegarde'?' : '+CA[g.cause]:g.service==='sauvegarde'?' pas faite':'')}
function quand(iso){var t=new Date(iso);if(isNaN(t))return '';var j=t.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}),h=t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
 var a=new Date(),hier=new Date(a.getTime()-864e5);return (t.toDateString()===a.toDateString()?'aujourd\'hui':t.toDateString()===hier.toDateString()?'hier':'le '+j)+' à '+h}
function groupes(){var j=A.alertes;return (j&&j.groupes)||[]}
/* L'essentiel du bloc noir : une panne en cours d'abord ; une panne réglée pas encore vue ensuite (en vert). */
function alerteHaut(){var G=groupes(),o=G.filter(function(g){return !g.resolu}),r=G.filter(function(g){return g.resolu&&g.nouveau});
 if(o.length){var g=o[0];return ['al',ligneA(IC.alerte,o.length>1?pl(o.length,'problème')+' en cours':nomA(g),o.length>1?o.map(nomA).join(' · '):(g.fois>1?g.fois+' fois, ':'')+'depuis '+quand(g.premiere),'al')]}
 if(r.length){var h=r[0],c=CA[h.cause]||'panne';return ['ok',ligneA(IC.ok,(SV[h.service]||h.titre)+(h.service==='sauvegarde'?' : réglé':' remarche'),c.charAt(0).toUpperCase()+c.slice(1)+' : réglé '+quand(h.resolu),'ok')]}
 return null}
function ligneA(ic,b,s,cls){return '<button type="button" class="adrf-ev adrf-evb '+cls+'" data-adrf-al="1"><span class="adrf-evi">'+ic+'</span><span class="adrf-evt"><b>'+esc(b)+'</b><small>'+esc(s)+'</small></span><span class="adrf-chev" aria-hidden="true">'+IC.retour+'</span></button>'}
var WIN=null;
function fenetre(){if(!WIN){WIN=d.createElement('div');WIN.id='adrf-al';WIN.hidden=true;WIN.setAttribute('role','dialog');WIN.setAttribute('aria-label','Alertes');
  WIN.innerHTML='<div class="adrf-wtop">'+LOGO+'<header><button type="button" class="adrf-rd adrf-alx" aria-label="Fermer">'+IC.retour+'</button><div><h1>Alertes</h1><small></small></div></header><div class="adrf-ess"></div></div><div class="adrf-alp"></div><div class="adrf-alb"><button type="button" class="btn go adrf-alf">Fermer</button></div>';
  d.body.appendChild(WIN);
  WIN.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
   if(b.classList.contains('adrf-alx')||b.classList.contains('adrf-alf')){fermer();return}
   if(b.dataset.regle){b.disabled=true;A.api('/admin/alertes',{method:'POST',body:{regle:true}}).then(function(){A.toast('Marqué comme réglé');A.alertesMaj&&A.alertesMaj()},function(er){b.disabled=false;A.toast(er.message)})}})}
 return WIN}
function carte(g){var ok=!!g.resolu,par=ok?(g.par==='auto'?(PAR.auto[g.service]||'Le service remarche'):PAR[g.par]||''):'';
 return '<div class="card adrf-alc'+(ok?' ok':' al')+'"><em class="adrf-etat '+(ok?'ok':'al')+'">'+(ok?'Réglé '+esc(quand(g.resolu)):'En cours')+'</em>'+
  '<b>'+esc(nomA(g))+'</b><p>'+esc(g.msg)+'.</p>'+
  '<p class="mu">'+(g.fois>1?esc(g.fois+' fois, du '+quand(g.premiere).replace(/^le /,'')+' au '+quand(g.derniere).replace(/^le /,'')):esc(quand(g.premiere).replace(/^./,function(c){return c.toUpperCase()})))+(par?' · '+esc(par):'')+'</p>'+
  (ok?'':'<p class="mu adrf-alou">Où regarder : '+esc(g.ou)+'</p><button type="button" class="btn sm" data-regle="1">C\'est réglé</button>')+'</div>'}
function remplir(){if(!WIN||WIN.hidden)return;var G=groupes(),o=G.filter(function(g){return !g.resolu}).length,j=A.alertes||{};
 $('small',WIN).textContent=o?pl(o,'problème')+' en cours':'Tout est réglé';
 $('.adrf-ess',WIN).innerHTML=o?ligne(IC.alerte,'À régler',G.filter(function(g){return !g.resolu}).map(nomA).join(' · '),'al'):ligne(IC.ok,'Tout remarche',G.length?'Dernière panne réglée '+quand(G.filter(function(g){return g.resolu}).map(function(g){return g.resolu}).sort().pop()):'Aucune panne','ok');
 var h=G.map(carte).join('')+(j.mail&&j.mail!=='branché'?'<p class="mu adrf-alm">E-mail d\'alerte pas encore branché (secret ALERTE_EMAIL) : les alertes arrivent ici et en notification.</p>':'');
 var P=$('.adrf-alp',WIN);if(P._h!==h){P._h=h;P.innerHTML=h||'<div class="card mu">Aucune alerte.</div>'}
 setTimeout(function(){fondu(P)},30)}
function ouvrir(){fenetre();WIN.hidden=false;R.classList.add('adrf-win');remplir();
 /* ouvrir = vu : une panne réglée ne revient plus dans le bloc noir de l'Accueil */
 A.api('/admin/alertes',{method:'POST',body:{}}).then(function(){A.alertesMaj&&A.alertesMaj()},function(){})}
function fermer(){if(!WIN)return;WIN.hidden=true;R.classList.remove('adrf-win');DERN='';rendre()}
ESS.addEventListener('click',function(e){if(e.target.closest('[data-adrf-al]'))ouvrir()});
addEventListener('pc-alertes',function(){DERN='';rendre();remplir()});

/* ---------- on pose tout ---------- */
var DERN='';
function rendre(){var E=ecran(),H=contenuHaut(E),cle=JSON.stringify([E,H]);
 R.classList.toggle('adrf-login',E.v==='login');
 var L=$('#v-liste');if(L)L.classList.toggle('adrf-acc',E.v==='liste'&&E.tab==='clients');
 R.classList.toggle('adrf-acc',!!H.acc);
 $$('#adrf-nav [data-adrf]').forEach(function(b){var on=E.v==='fiche'?b.dataset.adrf==='clients':E.v==='liste'&&b.dataset.adrf===E.tab;b.classList.toggle('adrf-on',on)});
 var FI=$('#fiche');if(FI&&E.v==='fiche'&&E.neuf&&!FI.classList.contains('adw-pan'))FI.classList.add('adw-pan');
 if(E.v==='fiche'&&!E.neuf&&!E.sec&&NEUF){var tm=$('#adw-fg [data-adws=mes]');if(tm)setTimeout(function(){tm.click()},80)}NEUF=E.v==='fiche'&&!!E.neuf;
 if(E.v==='fiche'&&/^Mise en service/.test(E.sec||''))prochaine();
 etats();if(E.v==='liste'&&E.tab==='clients'){conso();argent();chercher()}if(E.v==='fiche'){conso();argentFiche()}
 var fg=$('#adw-fg');if(fg&&!fg.classList.contains('adw-pan'))fg.classList.add('adw-pan');
 if(cle!==DERN){DERN=cle;
  if(H1)H1.textContent=H.t;if(SM){SM.textContent=H.s||'';SM.hidden=!H.s}
  BK.hidden=!H.back;ESS.innerHTML=H.e||'';ESS.hidden=!H.e;
  clearTimeout(rendre.r);rendre.r=setTimeout(function(){try{dispatchEvent(new Event('resize'))}catch(e){}},40)}
 clearTimeout(caler.t);caler.t=setTimeout(caler,160)}
/* Fondu en bas (et en haut) d'une liste qui défile, seulement quand il reste quelque chose à voir. */
function fondu(p){var h=p.scrollHeight-p.clientHeight;p.classList.toggle('adrf-fb',h>4&&p.scrollTop<h-4);p.classList.toggle('adrf-ft',h>4&&p.scrollTop>4)}
function fondus(){$$('.adw-pan').forEach(fondu)}
/* Chaque liste s'arrête au-dessus de la barre, même sur un petit écran (adw.js renonçait sous 150 px). */
function caler(){var pil=$('#adrf-nav .adrf-pil'),bas=R.classList.contains('adrf-login')||!pil?innerHeight-14:pil.getBoundingClientRect().top-10;
 $$('.adw-pan').forEach(function(p){if(!p.offsetParent)return;var t=p.getBoundingClientRect().top,h=Math.floor(bas-t);p.style.maxHeight=Math.max(h,56)+'px';if(p.id==='p-clients')p.style.height=p.style.maxHeight});fondus()}
d.addEventListener('scroll',function(e){var p=e.target;if(p&&p.classList&&(p.classList.contains('adw-pan')||p.classList.contains('adrf-alp')))fondu(p)},true);
addEventListener('resize',function(){clearTimeout(caler.t);caler.t=setTimeout(caler,140)});
new MutationObserver(function(M){if(M.every(function(m){return TOP.contains(m.target)||NAV.contains(m.target)}))return;clearTimeout(rendre.t);rendre.t=setTimeout(rendre,30)}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','aria-selected']});
rendre();
})();
