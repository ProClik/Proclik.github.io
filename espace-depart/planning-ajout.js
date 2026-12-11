/* Planning de l'Espace : ajouter un créneau facilement, comme sur l'iPhone, et voir les livraisons des fournisseurs (demande de Cyril du 2/11).
   Le bouton « + » en haut du planning, ou un appui sur un moment libre de la semaine, ouvre une petite fiche : quoi, quand, pour quel chantier.
   Les livraisons et commandes fournisseurs apparaissent dans le planning ET dans la partie Fournitures du chantier.
   Démo : exemples fictifs, ce que vous ajoutez reste sur l'appareil (pc-ev1). */
(function(){
"use strict";
var X=window.PCX;if(!X||!X.EV)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=X.esc,EV=X.EV,CK=X.CK,CH=X.CH,SUP=X.SUP||{};
var MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'],JL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var IC={plus:I('<path d="M12 5v14M5 12h14"/>'),camion:I('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>')};

/* Une nouvelle couleur : les livraisons */
CK.liv=['var(--k-liv)','Livraison fournisseur'];CK.autre=['var(--k-autre)','Rendez-vous'];CK.st=['var(--k-st)','Sous-traitant'];
$$('.cal-key').forEach(function(x){x.innerHTML=X.calKey()});

/* Les livraisons de la démo (fictives) */
var DEMO=[{d:'2026-10-19',s:'07:30',e:'08:00',k:'liv',t:'Livraison Placo Dauphiné',w:'Meylan · 3 suspentes manquantes',x:{ch:'alpes',liv:'Placo Dauphiné'}},
 {d:'2026-10-27',s:'08:00',e:'09:00',k:'liv',t:'Livraison Placo Dauphiné',w:'Échirolles · plaques hydro et rails sur chantier',x:{ch:'lopez',liv:'Placo Dauphiné'}},
 {d:'2026-11-13',s:'10:00',e:'11:00',k:'liv',t:'Fenêtres M. Martin',w:'Menuiseries des Alpes · délai de 4 semaines après commande',x:{liv:'Menuiseries des Alpes',dv:'0043'}}];
/* Sous-traitants (15/11, Cyril : Aurélien travaille seul et fait souvent appel à des sous-traitants).
   Un petit carnet (nom, métier, téléphone) gardé sur l'appareil (pc-st1). Leurs jours vont dans le planning,
   et on leur envoie par SMS depuis le téléphone, sans qu'ils aient besoin de l'appli. Exemples fictifs. */
var STD=[{id:'st-elec',n:'Élec Belledonne',m:'Électricien',tel:'06 •• •• •• ••',demo:1},{id:'st-plomb',n:'Plomberie du Vercors',m:'Plombier',tel:'06 •• •• •• ••',demo:1}];
var STA=X.lsGet('pc-st1',[]);
function stTous(){return STD.concat(STA)}
function stDe(id){return stTous().filter(function(t){return t.id===id})[0]}
DEMO.push({d:'2026-10-29',s:'08:00',e:'17:00',k:'st',t:'Élec Belledonne · M. Lopez',w:'Échirolles · électricité de la salle de bain · toute la journée',x:{ch:'lopez',st:'st-elec',jour:1}},
 {d:'2026-10-30',s:'08:00',e:'17:00',k:'st',t:'Plomberie du Vercors · M. Lopez',w:'Échirolles · raccords douche et lavabo · toute la journée',x:{ch:'lopez',st:'st-plomb',jour:1}});
if(window.PCDEMO)PCDEMO.deep(DEMO);/* 23/11 : démo à la vraie date */
/* Les jours d'un sous-traitant (sur un chantier, ou partout), à partir d'aujourd'hui */
function stJours(id,ch){var T=iso(X.TODAY);return EV.filter(function(e){return e.k==='st'&&e.x&&e.x.st===id&&(!ch||e.x.ch===ch)&&e.d>=T}).sort(function(a,b){return a.d<b.d?-1:1})}
function stTexte(id,ch){var t=stDe(id),L=stJours(id,ch),c=ch&&CH[ch];if(!t||!L.length)return '';
 var parM={};L.forEach(function(e){var d=new Date(e.d+'T12:00:00'),k=MOIS[d.getMonth()];(parM[k]=parM[k]||[]).push(JL[d.getDay()]+' '+d.getDate())});
 var jours=Object.keys(parM).map(function(m){var a=parM[m];return (a.length>1?a.slice(0,-1).join(', ')+' et '+a[a.length-1]:a[0])+' '+m}).join(', ');
 var e0=L[0],h=e0.x&&e0.x.jour?'à partir de 8 h':'de '+hh(e0.s)+' à '+hh(e0.e);
 return 'Bonjour, voici '+(L.length>1?'vos jours':'votre jour')+(c?' sur le chantier '+c.n+' à '+c.v:'')+' : '+jours+', '+h+'. Merci de me confirmer.'}
function stSms(id,ch){var t=stDe(id),txt=stTexte(id,ch);if(!t)return;
 if(!txt){X.toast('Rien de prévu','Ajoutez d\'abord ses jours au planning.');return}
 var tel=String(t.tel||'').replace(/[^\d+]/g,'');
 if(t.demo||tel.length<10){X.toast('Numéro d\'exemple','Avec un vrai numéro, ce message s\'ouvre dans vos SMS : « '+txt+' »');return}
 location.href='sms:'+tel+'?&body='+encodeURIComponent(txt)}
var AJ=X.lsGet('pc-ev1',[]);
DEMO.concat(AJ).forEach(function(e){EV.push(e)});
function garder(e){AJ.push(e);X.lsSet('pc-ev1',AJ)}
var SUIT=0;function redessiner(){if(!SUIT&&window.PCCH&&PCCH.datesSuivent){SUIT=1;try{if(PCCH.datesSuivent())X.lsSet('pc-ev1',AJ)}catch(_){}SUIT=0}X.renderCalWeek();X.renderCalMonth()}
function iso(d){return X.iso(d)}
function jolie(s){var d=new Date(s+'T12:00:00');return JL[d.getDay()]+' '+d.getDate()+' '+MOIS[d.getMonth()]}
function hh(s){return s.replace(':00',' h').replace(':',' h ')}

/* ---------- la fiche « Nouvel évènement » ---------- */
var TY=[['chantier','Chantier','plan'],['visit','Visite','visit'],['liv','Livraison','liv'],['st','Sous-traitant','st'],['autre','Rendez-vous','autre']];
var F=null;
function fiche(p){F=Object.assign({ty:'visit',d:iso(X.TODAY),s:'09:00',e:'10:00',jour:false,ch:'',sup:'',t:'',w:'',st:'',d2:'',nn:'',nm:'',nt:''},p||{});
 if(F.ty==='st'){F.jour=true;if(!F.d2)F.d2=F.d}
 if(p&&p.s&&!p.e){var h=+F.s.slice(0,2)+1;F.e=('0'+Math.min(h,23)).slice(-2)+F.s.slice(2)}
 X.xopen('Nouvel évènement',F.ty==='liv'&&F.ch&&CH[F.ch]?'Livraison pour '+CH[F.ch].n:'Dans votre planning',corps(),'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ev-ok">Ajouter</button>',function(){lier();$('#ev-ok').addEventListener('click',valider)});}
/* 11/12 Cyril (nouveau style) : plus de champs en grandes tuiles. En haut la carte blanche (le titre en grand, le jour et l'heure dessous),
   les 5 genres en une rangée, puis des groupes de lignes : nom à gauche, valeur à droite, comme les Réglages de l'iPhone. Mêmes id, mêmes branchements. */
var NSI={t:I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),d:I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'),
 j:I('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
 s:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),e:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12h-3.5"/>'),
 w:I('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
 ch:I('<path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>'),sup:IC.camion,
 st:I('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>'),m:I('<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5h6v2"/>'),
 tel:I('<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>')};
function nsOn(){return document.documentElement.classList.contains('ns')}
var CHEV='<svg class="nsl-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function lIn(ic,n,id,v,ph,ty){return '<label class="nsl"><span class="nsl-i">'+NSI[ic]+'</span><b class="nsl-n">'+n+'</b><input id="'+id+'" class="nsl-in"'+(ty?' type="'+ty+'"':'')+(ty==='tel'?' inputmode="tel"':'')+(ty==='time'?' step="900"':'')+' value="'+esc(v)+'"'+(ph?' placeholder="'+esc(ph)+'"':'')+' autocomplete="off"></label>'}
function lSel(ic,n,id,opts,vu){return '<label class="nsl"><span class="nsl-i">'+NSI[ic]+'</span><b class="nsl-n">'+n+'</b><span class="nsl-v">'+esc(vu)+'</span><select id="'+id+'" class="nsl-s" aria-label="'+esc(n)+'">'+opts+'</select>'+CHEV+'</label>'}
function lDt(n,k){var v=k==='d2'?(F.d2||F.d):F.d;if(!window.PCMOIS||!window.PCCH||!PCCH.calH)return lIn('d',n,'ev-'+k,v,'','date');
 return '<button type="button" class="nsl" data-evdt="'+k+'"><span class="nsl-i">'+NSI.d+'</span><b class="nsl-n">'+n+'</b><input type="hidden" id="ev-'+k+'" value="'+v+'"><span class="nsl-v">'+esc(dtTx(v))+'</span>'+CHEV+'</button>'}
function lJour(){return '<div class="nsl"><span class="nsl-i">'+NSI.j+'</span><b class="nsl-n">Toute la journée</b><button type="button" class="ch-tg" role="switch" aria-checked="'+F.jour+'" id="ev-j" aria-label="Toute la journée"></button></div>'+
 (F.jour?'':'<div class="nsl"><span class="nsl-i">'+NSI.s+'</span><b class="nsl-n">Heures</b><span class="nsl-hh"><input id="ev-s" class="nsl-in" type="time" step="900" value="'+F.s+'" aria-label="Début"><i>–</i><input id="ev-e" class="nsl-in" type="time" step="900" value="'+F.e+'" aria-label="Fin"></span></div>')}
/* sous-traitant : premier et dernier jour sur une seule ligne (deux boutons, même calendrier) */
function dtCourt(k){var d=new Date(k+'T12:00:00');return ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'][d.getDay()]+' '+d.getDate()+' '+['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'][d.getMonth()]}
function lJours(){var a=F.d,b=F.d2||F.d;if(!window.PCMOIS||!window.PCCH||!PCCH.calH)return lIn('d','Premier jour','ev-d',a,'','date')+lIn('d','Dernier jour','ev-d2',b,'','date');
 return '<div class="nsl"><span class="nsl-i">'+NSI.d+'</span><b class="nsl-n">Jours</b><input type="hidden" id="ev-d" value="'+a+'"><input type="hidden" id="ev-d2" value="'+b+'"><span class="nsl-hh"><button type="button" class="nsl-dt" data-evdt="d" aria-label="Premier jour">'+esc(dtCourt(a))+'</button><i>→</i><button type="button" class="nsl-dt" data-evdt="d2" aria-label="Dernier jour">'+esc(dtCourt(b))+'</button></span></div>'}
function nsTy(){return '<div class="nsl-seg ev-ty" role="group" aria-label="Genre">'+TY.map(function(t){return '<button type="button" data-evty="'+t[0]+'" aria-pressed="'+(F.ty===t[0])+'"><i style="--c:'+CK[t[2]][0]+'"></i><span>'+t[1]+'</span></button>'}).join('')+'</div>'}
function nsHaut(){var q=F.jour?'toute la journée':hh(F.s)+' – '+hh(F.e),j=dtTx(F.d)+(F.ty==='st'&&F.d2&&F.d2!==F.d?' → '+dtTx(F.d2):'');
 if(F.ty==='st'&&F.st==='+')return '<label class="nsl-h"><small>Nouveau sous-traitant</small><input id="ev-nn" class="nsl-hin" autocomplete="off" value="'+esc(F.nn)+'" placeholder="Par ex. Élec Dupont"><span>'+esc(j+' · '+q)+'</span></label>';
 if(F.ty==='st'){var t=stDe(F.st);return '<div class="nsl-h"><small>'+(F.st==='+'?'Nouveau sous-traitant':'Qui vient')+'</small><b>'+esc(t?t.n:F.st==='+'?(F.nn||'À écrire dessous'):'À choisir dessous')+'</b><span>'+esc(j+' · '+q)+'</span></div>'}
 return '<label class="nsl-h"><small>'+(F.ty==='liv'?'Ce qui arrive':'Titre')+'</small><input id="ev-t" class="nsl-hin" autocomplete="off" value="'+esc(F.t)+'" placeholder="'+(F.ty==='liv'?'Par ex. fenêtres, plaques BA13':F.ty==='visit'?'Par ex. visite M. Bernard':F.ty==='chantier'?'Par ex. pose des plaques':'Par ex. rendez-vous banque')+'"><span>'+esc(j+' · '+q)+'</span></label>'}
function chOpts(vide){var K=Object.keys(CH).filter(function(k){return CH[k].st!=='done'});return '<option value="">'+vide+'</option>'+K.map(function(k){return '<option value="'+k+'"'+(F.ch===k?' selected':'')+'>'+esc(CH[k].n)+' · '+esc(CH[k].v)+'</option>'}).join('')}
function chVu(vide){return F.ch&&CH[F.ch]?CH[F.ch].n:vide}
function corpsNS(){var h='<div class="ch-f nsl-f">'+nsHaut()+nsTy();
 if(F.ty==='st'){var S=stTous(),neuf=F.st==='+';
  h+='<div class="nsl-g">'+lSel('st','Qui vient','ev-st','<option value="">Choisir…</option>'+S.map(function(t){return '<option value="'+t.id+'"'+(F.st===t.id?' selected':'')+'>'+esc(t.n)+' · '+esc(t.m)+'</option>'}).join('')+'<option value="+"'+(neuf?' selected':'')+'>+ Nouveau sous-traitant</option>',neuf?'Nouveau':(stDe(F.st)||{n:'Choisir'}).n)+
   (neuf?lIn('m','Métier','ev-nm',F.nm,'Par ex. électricien')+lIn('tel','Portable','ev-nt',F.nt,'06 12 34 56 78','tel'):'')+
   lSel('ch','Chantier','ev-ch',chOpts('Choisir…'),chVu('Choisir'))+'</div>'+
   '<div class="nsl-g">'+lJours()+lJour()+lIn('t','Son travail','ev-w',F.w,'Par ex. électricité')+'</div>'+
   '<p class="hint nsl-p">Samedi et dimanche ne comptent pas. Touchez ensuite son créneau pour lui envoyer ses jours par SMS.</p></div>';return h}
 h+='<div class="nsl-g">'+(F.ty==='liv'?lSel('sup','Fournisseur','ev-sup','<option value="">Choisir…</option>'+Object.keys(SUP).map(function(k){return '<option value="'+esc(SUP[k].n)+'"'+(F.sup===SUP[k].n?' selected':'')+'>'+esc(SUP[k].n)+'</option>'}).join('')+'<option value="Autre fournisseur"'+(F.sup==='Autre fournisseur'?' selected':'')+'>Autre fournisseur</option>',F.sup||'Choisir'):'')+
  (F.ty==='chantier'||F.ty==='liv'?lSel('ch','Chantier','ev-ch',chOpts(F.ty==='liv'?'Au dépôt (aucun chantier)':'Choisir…'),chVu(F.ty==='liv'?'Au dépôt':'Choisir')):'')+
  lDt('Jour','d')+lJour()+lIn('w',F.ty==='liv'?'Précision':'Lieu','ev-w',F.w,F.ty==='liv'?'Livré sur chantier…':'Ville, adresse…')+'</div>'+
  (F.ty==='liv'?'<p class="hint nsl-p">La livraison apparaît aussi dans les Fournitures du chantier.</p>':'')+'</div>';return h}
function corps(){var K=Object.keys(CH).filter(function(k){return CH[k].st!=='done'});
 if(nsOn())return corpsNS();
 if(F.ty==='st')return corpsSt(K);
 return '<div class="ch-f">'+
  '<div class="ev-ty">'+TY.map(function(t){return '<button type="button" class="btn" data-evty="'+t[0]+'" aria-pressed="'+(F.ty===t[0])+'"><i style="--c:'+CK[t[2]][0]+'"></i>'+t[1]+'</button>'}).join('')+'</div>'+
  (F.ty==='liv'?'<label>Fournisseur<select id="ev-sup"><option value="">Choisir…</option>'+Object.keys(SUP).map(function(k){return '<option value="'+esc(SUP[k].n)+'"'+(F.sup===SUP[k].n?' selected':'')+'>'+esc(SUP[k].n)+'</option>'}).join('')+'<option value="Autre fournisseur"'+(F.sup==='Autre fournisseur'?' selected':'')+'>Autre fournisseur</option></select></label>':'')+
  '<label>'+(F.ty==='liv'?'Ce qui arrive':'Titre')+'<input id="ev-t" value="'+esc(F.t)+'" placeholder="'+(F.ty==='liv'?'Par ex. fenêtres, plaques BA13':F.ty==='visit'?'Par ex. visite M. Bernard':F.ty==='chantier'?'Par ex. pose des plaques':'Par ex. rendez-vous banque')+'"></label>'+
  (F.ty==='chantier'||F.ty==='liv'?'<label>Pour quel chantier<select id="ev-ch"><option value="">'+(F.ty==='liv'?'Au dépôt (aucun chantier)':'Choisir…')+'</option>'+K.map(function(k){return '<option value="'+k+'"'+(F.ch===k?' selected':'')+'>'+esc(CH[k].n)+' · '+esc(CH[k].v)+'</option>'}).join('')+'</select></label>':'')+
  dtCh('Jour','d')+
  '<div class="ch-sw"><span>Toute la journée</span><button type="button" class="ch-tg" role="switch" aria-checked="'+F.jour+'" id="ev-j" aria-label="Toute la journée"></button></div>'+
  (F.jour?'':'<div class="two"><label>Début<input type="time" id="ev-s" value="'+F.s+'" step="900"></label><label>Fin<input type="time" id="ev-e" value="'+F.e+'" step="900"></label></div>')+
  '<label>Lieu ou précision<input id="ev-w" value="'+esc(F.w)+'" placeholder="'+(F.ty==='liv'?'Par ex. livré sur chantier, commande DP-012':'Ville, adresse…')+'"></label>'+
  (F.ty==='liv'?'<p class="hint" style="margin:0">La livraison apparaît aussi dans les Fournitures du chantier.</p>':'')+'</div>';}
function corpsSt(K){var S=stTous(),neuf=F.st==='+';
 return '<div class="ch-f">'+
  '<div class="ev-ty">'+TY.map(function(t){return '<button type="button" class="btn" data-evty="'+t[0]+'" aria-pressed="'+(F.ty===t[0])+'"><i style="--c:'+CK[t[2]][0]+'"></i>'+t[1]+'</button>'}).join('')+'</div>'+
  '<label>Qui vient<select id="ev-st"><option value="">Choisir…</option>'+S.map(function(t){return '<option value="'+t.id+'"'+(F.st===t.id?' selected':'')+'>'+esc(t.n)+' · '+esc(t.m)+'</option>'}).join('')+'<option value="+"'+(neuf?' selected':'')+'>+ Nouveau sous-traitant</option></select></label>'+
  (neuf?'<label>Son nom ou son entreprise<input id="ev-nn" value="'+esc(F.nn)+'" placeholder="Par ex. Élec Dupont"></label><div class="two"><label>Son métier<input id="ev-nm" value="'+esc(F.nm)+'" placeholder="Par ex. électricien"></label><label>Son portable<input id="ev-nt" type="tel" inputmode="tel" value="'+esc(F.nt)+'" placeholder="06 12 34 56 78"></label></div>':'')+
  '<label>Pour quel chantier<select id="ev-ch"><option value="">Choisir…</option>'+K.map(function(k){return '<option value="'+k+'"'+(F.ch===k?' selected':'')+'>'+esc(CH[k].n)+' · '+esc(CH[k].v)+'</option>'}).join('')+'</select></label>'+
  '<div class="two">'+dtCh('Premier jour','d')+dtCh('Dernier jour','d2')+'</div>'+
  '<div class="ch-sw"><span>Toute la journée</span><button type="button" class="ch-tg" role="switch" aria-checked="'+F.jour+'" id="ev-j" aria-label="Toute la journée"></button></div>'+
  (F.jour?'':'<div class="two"><label>Début<input type="time" id="ev-s" value="'+F.s+'" step="900"></label><label>Fin<input type="time" id="ev-e" value="'+F.e+'" step="900"></label></div>')+
  '<label>Son travail<input id="ev-w" value="'+esc(F.w)+'" placeholder="Par ex. électricité de la salle de bain"></label>'+
  '<p class="hint" style="margin:0">Le samedi et le dimanche ne sont pas comptés. Ensuite, touchez son créneau pour lui envoyer ses jours par SMS.</p></div>';}
/* 9/12 Cyril « un seul calendrier partout » : le jour se choisit sur le Mois validé (rf.js PCMOIS, même calendrier que les Dates du chantier),
   plus avec le petit sélecteur du téléphone */
function dtIso(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dtTx(k){if(!k)return 'Choisir';var d=new Date(k+'T12:00:00');return JL[d.getDay()]+' '+d.getDate()+' '+MOIS[d.getMonth()]+(d.getFullYear()!==X.TODAY.getFullYear()?' '+d.getFullYear():'')}
function dtCh(lab,k){var v=k==='d2'?(F.d2||F.d):F.d;if(!window.PCMOIS||!window.PCCH||!PCCH.calH)return '<label>'+lab+'<input type="date" id="ev-'+k+'" value="'+v+'"></label>';
 return '<label>'+lab+'<input type="hidden" id="ev-'+k+'" value="'+v+'"><button type="button" class="ev-dt" data-evdt="'+k+'"><span>'+esc(dtTx(v))+'</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/></svg></button></label>'}
function dtCal(k){lire();var cur=k==='d2'?(F.d2||F.d):F.d,mk=(cur||dtIso(X.TODAY)).slice(0,7)+'-01',ok=$('#ev-ok'),In=$('#x-in');
 var J=function(){if(F.ty==='st'){var R=[],x=new Date(F.d+'T12:00:00'),b=F.d2||F.d;while(dtIso(x)<=b&&R.length<60){R.push(dtIso(x));x.setDate(x.getDate()+1)}return R}return [cur]};
 var bk=null;if(ok){bk=ok.cloneNode(false);bk.id='ev-dtback';bk.innerHTML='Revenir';bk.onclick=function(){fin()};ok.replaceWith(bk)}
 var fin=function(){if(bk&&bk.isConnected)bk.replaceWith(ok);In.innerHTML=corps();lier()};
 var pris=function(j){if(k==='d2'){F.d2=j<F.d?F.d:j}else{F.d=j;if(F.d2&&F.d2<j)F.d2=j}fin()};
 var maj=function(){In.innerHTML=PCCH.calH(mk,[{id:'ev',n:F.t||(F.ty==='st'?'Sous-traitant':'Rendez-vous'),v:dtTx(cur),jours:J()}],function(){return false},null,'Touchez le '+(k==='d2'?'dernier jour':F.ty==='st'?'premier jour':'jour')+' sur le calendrier.');
  PCCH.calLie(function(m){var d=new Date(mk+'T12:00:00');d.setMonth(d.getMonth()+m);mk=dtIso(d).slice(0,7)+'-01';maj()},pris);
  $('.ag-cal',In).addEventListener('click',function(e){var b=e.target.closest('[data-rfp^="mo:"]');if(!b||b.classList.contains('rf-ot'))return;var dd=new Date(b.dataset.rfp.slice(3)+'T12:00:00');if(dd.getDay()===0||dd.getDay()===6)pris(b.dataset.rfp.slice(3))})};
 maj()}
function lire(){var v=function(s){var e=$(s);return e?e.value:null};['t','d','s','e','w','ch','sup','st','d2','nn','nm','nt'].forEach(function(k){var x=v('#ev-'+k);if(x!=null)F[k]=x})}
function lier(){
 $$('[data-evdt]').forEach(function(b){b.addEventListener('click',function(){dtCal(b.dataset.evdt)})});
 $$('[data-evty]').forEach(function(b){b.addEventListener('click',function(){lire();F.ty=b.dataset.evty;$('#x-in').innerHTML=corps();lier()})});
 var sts=$('#ev-st');if(sts)sts.addEventListener('change',function(){lire();$('#x-in').innerHTML=corps();lier()});
 $$('#x-in .nsl-s').forEach(function(z){if(z.id!=='ev-st')z.addEventListener('change',function(){var v=z.parentNode.querySelector('.nsl-v');if(v)v.textContent=z.value?z.options[z.selectedIndex].text.split(' · ')[0]:(z.id==='ev-ch'&&F.ty==='liv'?'Au dépôt':'Choisir')})});
 $$('#x-in #ev-s,#x-in #ev-e').forEach(function(z){z.addEventListener('change',function(){setTimeout(function(){var p=$('#x-in .nsl-h>span');if(!p)return;lire();p.textContent=dtTx(F.d)+(F.ty==='st'&&F.d2&&F.d2!==F.d?' → '+dtTx(F.d2):'')+' · '+(F.jour?'toute la journée':hh(F.s)+' – '+hh(F.e))},0)})});

 var d1=$('#ev-d'),d2=$('#ev-d2');if(d1&&d2)d1.addEventListener('change',function(){if(!d2.value||d2.value<d1.value)d2.value=d1.value});
 $('#ev-j').addEventListener('click',function(){lire();F.jour=!F.jour;$('#x-in').innerHTML=corps();lier()});
 var s=$('#ev-s');if(s)s.addEventListener('change',function(){var e=$('#ev-e');if(e&&e.value<=s.value){var h=+s.value.slice(0,2)+1;e.value=('0'+Math.min(h,23)).slice(-2)+s.value.slice(2)}});
}
function validerSt(){
  var ch=F.ch&&CH[F.ch],t;
  if(F.st==='+'){var n=F.nn.trim();if(!n){$('#ev-nn').focus();return}
   t={id:'st'+Date.now().toString(36),n:n,m:F.nm.trim()||'Sous-traitant',tel:F.nt.trim()};STA.push(t);X.lsSet('pc-st1',STA);F.st=t.id}
  else t=stDe(F.st);
  if(!t){X.toast('Qui vient ?','Choisissez le sous-traitant, ou ajoutez-en un nouveau.');return}
  if(!ch){X.toast('Pour quel chantier ?','Choisissez le chantier.');return}
  if(!F.jour&&F.e<=F.s){X.toast('L\'heure de fin est avant le début','Changez l\'une des deux.');return}
  var a=new Date(F.d+'T12:00:00'),b=new Date((F.d2&&F.d2>=F.d?F.d2:F.d)+'T12:00:00'),n=0;
  for(var d=new Date(a);d<=b&&n<60;d.setDate(d.getDate()+1)){var w=d.getDay();if(!w||w===6)continue;
   var e={d:iso(d),s:F.jour?'08:00':F.s,e:F.jour?'17:00':F.e,k:'st',t:t.n+' · '+ch.n,w:[ch.v,F.w.trim(),F.jour?'toute la journée':''].filter(Boolean).join(' · '),x:{ch:F.ch,st:t.id}};
   if(F.jour)e.x.jour=1;EV.push(e);garder(e);n++}
  if(!n){X.toast('Aucun jour de semaine','Choisissez au moins un jour du lundi au vendredi.');return}
  X.xclose();X.calWeek(a);redessiner();
  var cur=X.curCh&&X.curCh();if(window.PCCH&&cur===F.ch)PCCH.ouvrir(F.ch,'agenda');
  X.toast(t.n+' ajouté au planning',n+(n>1?' jours':' jour')+' · '+ch.n+'. Touchez son créneau pour lui envoyer par SMS.');}
function valider(){lire();
  if(F.ty==='st'){validerSt();return}
  var t=F.t.trim();if(F.ty==='liv')t='Livraison'+(F.sup&&F.sup!=='Autre fournisseur'?' '+F.sup:'')+(t?' · '+t:'');
  if(!t){$('#ev-t').focus();return}
  if(F.ty==='chantier'&&F.ch&&CH[F.ch]&&t.indexOf(CH[F.ch].n)<0)t=CH[F.ch].n+' · '+t;
  if(!F.jour&&F.e<=F.s){X.toast('L\'heure de fin est avant le début','Changez l\'une des deux.');return}
  var k=F.ty==='chantier'?'plan':F.ty,ch=F.ch&&CH[F.ch];
  var e={d:F.d,s:F.jour?'07:00':F.s,e:F.jour?'18:00':F.e,k:k,t:t,w:[F.w.trim()||(ch?ch.v:''),F.jour?'toute la journée':''].filter(Boolean).join(' · '),x:{}};
  if(ch)e.x.ch=F.ch;if(F.ty==='liv')e.x.liv=F.sup||'Fournisseur';if(F.jour)e.x.jour=1;
  EV.push(e);garder(e);X.xclose();
  var dd=new Date(F.d+'T12:00:00');X.calWeek(dd);redessiner();
  if(F.ty==='liv'&&ch&&window.PCCH){var cur=X.curCh&&X.curCh();if(cur===F.ch)PCCH.ouvrir(F.ch,'four')}
  X.toast(F.ty==='liv'?'Livraison ajoutée':'Ajouté au planning',jolie(F.d)+(F.jour?' · toute la journée':' · '+hh(e.s))+(ch?' · '+ch.n:''));}

/* ---------- le bouton « + » du planning ---------- */
var tete=$('#v-planning>.row');
if(tete&&!$('#ev-add')){(tete.querySelector('h2')||tete).insertAdjacentHTML(tete.querySelector('h2')?'afterend':'beforeend','<button type="button" class="btn go cf-go pl-go" id="ev-add" aria-label="Ajouter un évènement"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Ajouter au planning</span></span></button>');
 $('#ev-add').addEventListener('click',function(){var wk=X.calWeek(),t=X.TODAY,d=(t>=wk&&t<new Date(wk.getTime()+7*864e5))?t:wk;fiche({d:iso(d)})});}
var h=$('#p-semaine .hint');if(h)h.textContent='Touchez un moment libre pour y ajouter un rendez-vous, ou le bouton « Ajouter » en haut. Touchez un évènement pour l\'ouvrir.';

/* ---------- un appui sur un moment libre de la semaine ---------- */
var wkc=$('#wkc');
if(wkc)wkc.addEventListener('click',function(e){if(e.target.closest('.ev'))return;var col=e.target.closest('.wkc-col');if(!col)return;
 var cols=$$('#wkc .wkc-col'),i=cols.indexOf(col);if(i<0)return;
 var wide=matchMedia('(min-width:900px)').matches,PX=wide?46:42,r=col.getBoundingClientRect(),y=e.clientY-r.top,hd=7+y/PX;
 var m=Math.max(7,Math.min(18.5,Math.floor(hd*2)/2)),s=('0'+Math.floor(m)).slice(-2)+(m%1?':30':':00');
 var d=new Date(X.calWeek());d.setDate(d.getDate()+i);fiche({d:iso(d),s:s});});

/* ---------- côté chantier : livraisons et commandes ---------- */
function livraisons(id){var T=iso(X.TODAY);return EV.filter(function(e){return e.k==='liv'&&e.x&&(e.x.ch===id||(id==='alpes'&&e.x.ch===1))}).sort(function(a,b){return (a.d+a.s)<(b.d+b.s)?-1:1}).map(function(e){return {e:e,t:e.t,w:e.w,quand:jolie(e.d)+(e.x.jour?'':' à '+hh(e.s)),passe:e.d<T}})}
function livHTML(c){var L=livraisons(c.id);
 return '<div class="card" id="ch-liv"><div class="row" style="margin-bottom:8px"><b>Livraisons et délais fournisseurs</b><span style="font-size:12px;color:var(--muted)">aussi dans le planning</span></div>'+
  (L.length?'<div class="lst cf-l ch-livl" style="padding:0!important">'+L.map(function(x){return '<div class="cf-li" style="cursor:default"><span class="cf-av cf-doc">'+IC.camion+'</span><span class="tx"><b>'+esc(x.t)+'</b><small>'+esc(x.quand)+(x.w?' · '+esc(x.w):'')+'</small></span><span class="pill '+(x.passe?'ok':'warn')+'">'+(x.passe?'Passée':'Prévue')+'</span></div>'}).join('')+'</div>':'<p class="hint">Aucune livraison prévue pour ce chantier.</p>')+
  (c.st!=='done'?'<button type="button" class="btn" style="width:100%;margin-top:10px;display:flex;align-items:center;justify-content:center;gap:8px" id="ch-livadd">'+IC.plus+'Ajouter une livraison ou un délai</button>':'')+'</div>';}
function lierLiv(c){var b=$('#ch-livadd');if(b)b.addEventListener('click',function(){fiche({ty:'liv',ch:c.id,d:iso(X.TODAY),s:'08:00'})})}
/* Un chantier créé avec des dates : ses jours vont dans le planning (week-end exclus) */
function chantier(c,d1,d2){var a=new Date(d1+'T12:00:00'),b=new Date((d2||d1)+'T12:00:00'),L=[];
 for(var d=new Date(a);d<=b&&L.length<60;d.setDate(d.getDate()+1)){var w=d.getDay();if(w&&w!==6)L.push(iso(d))}
 L.forEach(function(x,i){var e={d:x,s:'08:00',e:'17:00',k:'plan',t:c.n+' · '+c.t,w:c.v+(L.length>1?' · jour '+(i+1)+' sur '+L.length:''),x:{ch:c.id}};EV.push(e);garder(e)});
 redessiner();}
/* 7/12 planning du chantier : ajouter / retirer un évènement sans passer par la fiche */
function ajoute(e){EV.push(e);garder(e);redessiner()}
function retire(f){var n=0;for(var i=EV.length-1;i>=0;i--){if(f(EV[i])){EV.splice(i,1);n++}}AJ=AJ.filter(function(e){return !f(e)});X.lsSet('pc-ev1',AJ);if(n)redessiner();return n}
/* 8/12 : après un déplacement (jours changés sur place), on enregistre */
function garde(){X.lsSet('pc-ev1',AJ);redessiner()}
/* 8/12 « Annuler » juste après : une photo du planning (quels évènements, à quelles dates) qu'on remet telle quelle */
function photo(){return {ev:EV.slice(),aj:AJ.slice(),v:EV.concat(AJ).map(function(e){return [e,e.d,e.w]})}}
function remet(P){EV.length=0;P.ev.forEach(function(e){EV.push(e)});AJ=P.aj.slice();P.v.forEach(function(x){x[0].d=x[1];x[0].w=x[2]});garde()}
window.PCPLAN={ajoute:ajoute,retire:retire,garde:garde,photo:photo,remet:remet,st:{tous:stTous,de:stDe,jours:stJours,texte:stTexte,sms:stSms},fiche:fiche,livraisons:livraisons,livHTML:livHTML,lierLiv:lierLiv,chantier:chantier};
redessiner();
})();

/* 1/12 Cyril : les vues du Planning en tuiles avec leur icône (style widgets) */
(function(){var ICV={jour:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="M12 13.5v3"/>',semaine:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M9 10v10M15 10v10M8 3v4M16 3v4"/>',mois:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M3.5 15h17M9 10v10M15 10v10M8 3v4M16 3v4"/>',carte:'<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11z"/><circle cx="12" cy="10" r="2.3"/>',equipe:'<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6a6 6 0 0 1 3 5.4"/>'};
 function poser(){var sg=document.querySelector('#v-planning>.row .seg');if(!sg)return;sg.classList.add('pl-tu');
  sg.querySelectorAll('button[data-seg]').forEach(function(b){if(b.querySelector('.pl-i')||!ICV[b.dataset.seg])return;var t=b.textContent;b.innerHTML='<span class="pl-i"><svg viewBox="0 0 24 24">'+ICV[b.dataset.seg]+'</svg></span><span class="pl-n">'+t+'</span>'})}
 poser();setTimeout(poser,0);addEventListener('load',poser);setTimeout(poser,1500);})();

/* 1/12 Cyril : Jour, Mois, Carte, Équipe comme la Semaine : tout tient sur un écran ; ce qui est long défile dans son bloc
   (qui s'arrête au-dessus de la barre du bas), avec une petite flèche et un léger flou en haut / en bas */
(function(){
 function bas(){var b=document.getElementById('f2b'),r=b&&b.getBoundingClientRect();return r&&r.height>0&&r.top>100?r.top:innerHeight}
 function fond(){var c=getComputedStyle(document.body).backgroundColor;return c&&c!=='rgba(0, 0, 0, 0)'?c:'#F4F3EF'}
 var FL='<i class="plw-fl h" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></i><i class="plw-fl b" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></i>';
 function fleches(el){var w=el.parentNode;if(!w||!w.classList.contains('plw-w'))return;w.classList.toggle('peut-h',el.scrollTop>4);w.classList.toggle('peut-b',el.scrollTop+el.clientHeight<el.scrollHeight-4)}
 function bloc(el){if(!el)return;var w=el.parentNode;
  if(!w.classList.contains('plw-w')){w=document.createElement('div');w.className='plw-w';el.parentNode.insertBefore(w,el);w.appendChild(el);w.insertAdjacentHTML('beforeend',FL);el.classList.add('plw-s');el.addEventListener('scroll',function(){fleches(el)},{passive:true});
   new MutationObserver(function(){clearTimeout(el._t);el._t=setTimeout(function(){fleches(el)},40)}).observe(el,{childList:true,subtree:true})}
  w.style.setProperty('--plw-fd',fond());el.style.height='';if(!el.offsetParent){return}
  var h=Math.floor(bas()-el.getBoundingClientRect().top-12);if(h<140)return;el.style.height=h+'px';
  var trop=document.documentElement.scrollHeight-innerHeight;if(trop>0&&h-trop>140)el.style.height=(h-trop)+'px';fleches(el)}
 function carte(){var m=document.getElementById('pcmap');if(!m||!m.offsetParent)return;var pc=document.getElementById('pin-card');m.style.height='';
  var h=Math.floor(bas()-m.getBoundingClientRect().top-12-(pc&&pc.offsetParent&&innerWidth<700?pc.offsetHeight+12:0));if(h>180){var tr=document.documentElement.scrollHeight-innerHeight;m.style.height=h+'px';tr=document.documentElement.scrollHeight-innerHeight;if(tr>0&&h-tr>180)m.style.height=(h-tr)+'px';try{window.dispatchEvent(new Event('resize'))}catch(e){}}}
 var enCours=0;function tout(){if(enCours)return;enCours=1;try{var v=document.getElementById('v-planning');if(!v||v.hidden)return;
  var J=document.getElementById('p-jour'),Mo=document.getElementById('p-mois'),E=document.getElementById('p-equipe'),C=document.getElementById('p-carte');
  if(J&&!J.hidden)bloc(J.querySelector(':scope>.grid2'));
  if(Mo&&!Mo.hidden)bloc(Mo.querySelector('.grid2>.col:last-child'));
  if(E&&!E.hidden){var ec=E.querySelector('.eqj-c'),q=E.querySelector('.plw-q');
   if(ec&&!(q&&q.contains(ec))){q=document.createElement('div');q.className='plw-q';ec.parentNode.insertBefore(q,ec);var n=ec;while(n){var nx=n.nextSibling;q.appendChild(n);n=nx}}
   bloc(q||E)}
  if(C&&!C.hidden)carte();}finally{setTimeout(function(){enCours=0},300)}}
 var t;function plus_tard(){clearTimeout(t);t=setTimeout(tout,80)}
 document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#v-planning .seg button,[data-v="planning"]'))plus_tard()});
 addEventListener('resize',function(){if(!enCours)plus_tard()});
 /* l'équipe se redessine souvent : on remet son bloc */
 var E0=document.getElementById('p-equipe');if(E0)new MutationObserver(function(){if(!E0.hidden&&!E0.querySelector('.plw-w .plw-q .eqj-c'))plus_tard()}).observe(E0,{childList:true,subtree:true});
 var v=document.getElementById('v-planning');if(v)new MutationObserver(function(){if(!v.hidden)plus_tard()}).observe(v,{attributes:true,attributeFilter:['hidden']});
})();
/* 9/12 : photo des jours de chaque chantier au départ (les dates suivent ensuite chaque changement) */
setTimeout(function(){try{if(window.PCCH&&PCCH.datesSuivent)PCCH.datesSuivent()}catch(_){}},0);
