/* 2/12 Cyril : « la marge finale après tout déduit, clairement affichée et visible, ici dans le pré-devis et de partout ».
   PCMARGE.ch(c) : ce qu'il reste à l'artisan sur un chantier = vendu HT − achats (factures fournisseur + dépenses matériaux du chantier)
   − frais (carburant, repas, outils… rattachés au chantier, trajets) − salariés (si connus). Tout en HT.
   PCMARGE.html(m) : la ligne verte « Il vous reste », comme sur le pré-devis ; la toucher ouvre le détail. */
(function(){'use strict';var X=window.PCX||{};
var r2=function(v){return Math.round(v*100)/100},num=function(s){return typeof s==='number'?s:parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'))||0};
var eur=function(v){return (X.eur?X.eur(v):r2(v).toFixed(2).replace('.',',')+' €')};
/* 9/12 Cyril « le TTC et le HT suivent bien l'artisan ? auto-entreprise ou entreprise ? » : un auto-entrepreneur (Réglages › Ma TVA = « je ne facture pas la TVA »)
   ne récupère pas la TVA de ses achats : pour lui une dépense coûte son prix TTC (comme kM() du pré-devis, vrai.js). Une entreprise compte tout en HT. */
function ae(){try{var v=localStorage.getItem('pc-form-tva');return v==='"non"'||v==='non'}catch(e){return false}}
var TVA_ACH=20;function kA(){return ae()?1+TVA_ACH/100:1}
function depHT(x){return x&&x.ttc?(ae()?r2(+x.ttc):r2(x.ttc/(1+(+x.tva||0)/100))):0}
/* 9/12 : le HT d'un bon de livraison = celui lu par Cliky (total du BL, ou ses lignes au prix de votre base s'il n'a pas de prix) ; sinon TTC / 1,2 */
function blHT(d){return ae()?(num(d.mt)>0?num(d.mt):d.ht>0?r2(d.ht*kA()):0):d.ht>0?+d.ht:num(d.mt)>0?num(d.mt)/1.2:0}
function ch(c){if(!c||!c.fin)return null;var id=c.id,D=(window.PCDEP&&PCDEP.liste()||[]).filter(function(x){return id&&x.ch===id});
 /* 9/12 : une dépense déjà comptée (ligne du chantier qui porte son id, r[2]) n'est plus comptée deux fois */
 var fact=(c.reel||[]).reduce(function(s,r){return r[2]&&D.some(function(x){return x.id===r[2]})?s:s+num(r[1])*kA()},0),dm=D.filter(function(x){return x.cat==='mat'}).reduce(function(s,x){return s+depHT(x)},0);
 var df=D.filter(function(x){return x.cat!=='mat'}).reduce(function(s,x){return s+depHT(x)},0),tr=(c.trajets||[]).reduce(function(s,t){return s+(+t.eur||0)},0);
 /* 8/12 Cyril (carte « Oui, jusqu'à la facture ») : un bon de livraison scanné compte tout de suite dans les achats (HT = TTC / 1,2),
    « en attente de facture » ; dès qu'une facture du même fournisseur, datée du même jour ou après, est rangée dans ce chantier
    (scannée ou en Dépenses), le BL n'est plus compté : la facture le remplace, jamais deux fois. */
 var no=function(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'')},S=c.scans||[],FF=S.filter(function(d){return d.ty==='ff'});
 var BLA=S.filter(function(d){if(d.ty!=='bl'||!blHT(d))return false;var f=no(d.fo);if(!f)return true;
  return !FF.some(function(z){return no(z.fo)===f&&(!z.j||!d.j||z.j>=d.j)})&&!D.some(function(x){return x.cat==='mat'&&!x.doc&&no(x.ou)===f})});
 var bl=r2(BLA.reduce(function(s2,d){return s2+blHT(d)},0));
 var sal=+c.sal||0,ht=X.venduHT?X.venduHT(c):(+c.fin.ht||0),ach=r2(fact+dm+bl),fr=r2(df+tr),reste=r2(ht-ach-fr-sal);
 return {bl:bl,nbl:BLA.length,ht:ht,ach:ach,frais:fr,sal:sal,reste:reste,pct:ht?Math.round(reste/ht*100):0,n:D.length,fini:c.st==='done'||!!c.closed}}
/* 9/12 Cyril : « Cliky fait la différence entre les outils et le consommable dans chaque BL ou facture, et les range par catégorie » +
   « pour les finances, un endroit qui détaille tout en un clin d'œil ». PCMARGE.detail(c) découpe EXACTEMENT les mêmes montants que ch(c) :
   chaque achat compté (facture scannée, BL en attente de facture, dépense, achat rangé) est vidé ligne par ligne (lignes lues par Cliky) ;
   ce qui n'est pas en lignes (port, remise, document pas encore lu) reste en une ligne à part, pour que le total tombe toujours juste. */
var OUT=/outil|perfora|visseuse|perceuse|meuleuse|scie |niveau|escabeau|échafaud|malaxeur|aspirateur|location|loué|ponceuse|coffret/i;
function genre(l){return l.g==='o'||l.g==='c'?l.g:OUT.test((l.fam||'')+' '+(l.n||''))&&!/disque|foret|lame|embout|consommable/i.test((l.fam||'')+' '+(l.n||''))?'o':'c'}
function detail2(c){var m=ch(c);if(!m)return null;var id=c.id,D=(window.PCDEP&&PCDEP.liste()||[]).filter(function(x){return id&&x.ch===id}),S=c.scans||[];
 var G={c:{t:0,F:{}},o:{t:0,F:{}}},A=[],fr={carb:0,repas:0,autre:0,traj:0},nbLu=0,aLire=[];
 var met=function(g,fam,l){var z=G[g],f=z.F[fam]||(z.F[fam]={t:0,L:[]});f.t=r2(f.t+l.ht);f.L.push(l);z.t=r2(z.t+l.ht)};
 /* un achat (montant HT, document éventuel) : ses lignes lues, puis le reste en une ligne */
 var achat=function(mt,doc,lib,src){mt=r2(mt);if(!mt)return;var L=doc&&doc.lg||[],s=0;
  if(doc&&!doc.lg&&(doc.ty==='bl'||doc.ty==='ff'))aLire.push(doc);if(L.length)nbLu++;
  L.forEach(function(l){var h=r2((+l.ht||0)*kA());if(!h)return;s=r2(s+h);met(genre(l),l.fam||'Divers',{n:l.n,q:l.q,u:l.u,ht:h,est:!!l.est,doc:doc.id,fo:doc.fo||'',num:doc.num||'',d:doc.d||'',ty:doc.ty})});
  var r=r2(mt-s);if(Math.abs(r)>=0.5)met('c',L.length?'Port, remises et autres':'Pas encore détaillé',{n:L.length?(r<0?'Remise ':'Port et autres frais ')+(lib||''):lib||'Achat',ht:r,doc:doc?doc.id:'',fo:doc&&doc.fo||'',num:doc&&doc.num||'',d:doc&&doc.d||src||'',ty:doc?doc.ty:''})};
 (c.reel||[]).forEach(function(r){if(r[2]&&D.some(function(x){return x.id===r[2]}))return;achat(num(r[1])*kA(),null,String(r[0]).split(' · ')[0],'achat rangé')});
 D.forEach(function(x){var h=depHT(x)||r2(+x.ht||0);if(x.cat==='mat'){achat(h,x.doc?S.filter(function(d){return d.id===x.doc})[0]:null,x.ou||'Facture fournisseur',x.d)}
  else if(x.cat==='outil')met('o','Achetés en Dépenses',{n:x.ou||'Outillage',ht:h,d:x.d||'',dep:x.id});else fr[x.cat==='carb'||x.cat==='repas'?x.cat:'autre']=r2(fr[x.cat==='carb'||x.cat==='repas'?x.cat:'autre']+h)});
 fr.traj=r2((c.trajets||[]).reduce(function(s,t){return s+(+t.eur||0)},0));
 var no=function(t){return String(t||'').toLowerCase().replace(/[^a-z0-9]/g,'')},FF=S.filter(function(d){return d.ty==='ff'});
 S.forEach(function(d){if(d.ty!=='bl'||!blHT(d))return;var f=no(d.fo);if(f&&(FF.some(function(z){return no(z.fo)===f&&(!z.j||!d.j||z.j>=d.j)})||D.some(function(x){return x.cat==='mat'&&!x.doc&&no(x.ou)===f})))return;achat(blHT(d),d,'Bon de livraison '+(d.fo||''),d.d)});
 /* BL et factures pas encore lus par Cliky (pas de lignes) : comptés à 0 tant qu'ils n'ont pas de montant, mais signalés */
 S.forEach(function(d){if((d.ty==='bl'||d.ty==='ff')&&!d.lg&&aLire.indexOf(d)<0)aLire.push(d)});
 var fam=function(z){return Object.keys(z.F).map(function(k){return {n:k,t:z.F[k].t,L:z.F[k].L}}).sort(function(a,b){return (a.n==='Pas encore détaillé')-(b.n==='Pas encore détaillé')||(a.n==='Port, remises et autres')-(b.n==='Port, remises et autres')||b.t-a.t})};
 var autres=r2(fr.carb+fr.repas+fr.autre+fr.traj);
 return {m:m,cons:{t:G.c.t,F:fam(G.c)},out:{t:G.o.t,F:fam(G.o)},frais:{t:autres,carb:fr.carb,repas:fr.repas,autre:fr.autre,traj:fr.traj},sal:m.sal,aLire:aLire,nbLu:nbLu,
  tot:r2(G.c.t+G.o.t+autres+m.sal)}}
function somme(L){var m={ht:0,ach:0,frais:0,sal:0,reste:0,n:0};L.forEach(function(x){if(!x)return;['ht','ach','frais','sal','reste','n'].forEach(function(k){m[k]=r2(m[k]+x[k])})});m.pct=m.ht?Math.round(m.reste/m.ht*100):0;return m}
function cli(dos){var C=X.CH||{};return somme(Object.keys(C).filter(function(k){return C[k]&&C[k].dos===dos&&C[k].fin&&C[k].fin.ht}).map(function(k){return ch(C[k])}))}
function html(m,cle,sous){if(!m||!m.ht)return '';var neg=m.reste<0;
 return '<button type="button" class="pcm-reste'+(neg?' neg':'')+'" data-pcm="'+(cle||'')+'"><span><b>Il vous reste</b><small>'+(sous||'après achats, frais et salariés')+'</small></span>'+
  '<strong><span>'+eur(m.reste)+' <em>HT</em></span><small>'+m.pct+' % du prix HT</small></strong><i aria-hidden="true">›</i></button>'}
function detail(m,titre,c){var L=[['Vendu HT',m.ht,1],['Achats (matériaux, factures fournisseur'+(m.nbl?', dont '+m.nbl+' BL en attente de facture':'')+')',-m.ach],['Frais (carburant, repas, outils, trajets)',-m.frais],['Salariés',-m.sal]];
 return '<div class="card pcm-d">'+L.map(function(l){return '<div class="pcm-l"><span>'+l[0]+'</span><b>'+(l[2]?'':'− ')+eur(Math.abs(l[1]))+'</b></div>'}).join('')+
  '<div class="pcm-l pcm-t'+(m.reste<0?' neg':'')+'"><span>Il vous reste</span><b>'+eur(m.reste)+' HT · '+m.pct+' %</b></div></div>'+
  (c&&c.fact&&X.coutHTML?'<h3 class="pcm-h">Comparé au devis</h3><div class="card pcm-d">'+X.coutHTML(c,true)+'</div>':'')+'<p class="hint">Tout en HT. Les achats et les frais sont ceux rangés dans ce chantier (Dépenses et factures fournisseur) : '+(m.fini?'chiffre définitif.':'le chiffre se met à jour à chaque nouvelle dépense.')+(m.sal?'':' Salariés : rien de compté pour l\'instant.')+'</p>'}
/* 5/12 (Cyril : toutes les fenêtres au même style) : nouveau style sur téléphone = le reste dans le bloc noir, le détail en cartes 26 px */
function rf(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
var ic=function(p){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'};
var ICM={v:ic('<path d="M17 6.5a6.5 6.5 0 1 0 0 11M5 10.5h8M5 13.5h8"/>'),a:ic('<path d="M3.5 5h2l2 10.5h10l2-7.5H7"/><circle cx="9.5" cy="19" r="1.2"/><circle cx="16.5" cy="19" r="1.2"/>'),
 f:ic('<path d="M5 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h11M14 9h2.5a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-2.5-2.5"/><path d="M7.5 8h4"/>'),
 s:ic('<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.2A4.5 4.5 0 0 1 20.5 19"/>')};
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function carte(i,t,s,m,dk){return '<div class="rfl-c'+(dk?' rf-dk':'')+'"><span class="rfl-i">'+(ICM[i]||'')+'</span><span class="rfl-t"><b>'+esc(t)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</span><strong>'+esc(m)+'</strong></div>'}
function detailRF(m,titre,c){var v=eur(m.reste).replace(/\s*€$/,'');
 return '<div class="rf-xhd" hidden data-k="Après achats, frais et salariés" data-n="'+esc(v+' €')+'" data-u="HT" data-s="'+esc(m.pct+' % du prix HT')+'"></div>'+
  '<div class="rfl">'+carte('v','Vendu','prix HT du chantier',eur(m.ht))+carte('a','Achats',m.nbl?'dont '+eur(m.bl)+' de '+(m.nbl>1?m.nbl+' BL':'1 BL')+' en attente de facture':'matériaux, factures fournisseur','− '+eur(m.ach))+
  carte('f','Frais','carburant, repas, outils, trajets','− '+eur(m.frais))+carte('s','Salariés',m.sal?'':'rien de compté pour l\'instant','− '+eur(m.sal))+'</div>'+
  (c&&c.fact&&X.coutHTML?'<h3 class="pcm-h">Comparé au devis</h3><div class="card pcm-d">'+X.coutHTML(c,true)+'</div>':'')+
  '<p class="hint">Tout en HT, avec ce qui est rangé dans ce chantier. '+(m.fini?'Chiffre définitif.':'Se met à jour à chaque nouvelle dépense.')+'</p>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pcm]');if(!b||!X.xopen)return;var k=b.getAttribute('data-pcm'),m,t;
 var c=null;if(/^cli:/.test(k)){m=cli(k.slice(4));t='Tous ses chantiers'}else{c=(X.CH||{})[k];m=ch(c);t=c?c.n:''}
 if(!m)return;X.xopen('Il vous reste',t,(rf()?detailRF:detail)(m,t,c),'<button class="btn go" data-xclose>Fermer</button>',null,!!(document.getElementById('xsheet')||{classList:{contains:function(){}}}).classList.contains('on'))});
/* 9/12 Cyril « les matériaux prévus sur le devis (le total) et la différence avec ce qu'on a déjà pris » : achat des matériaux du dernier devis détaillé
   de ce client (devis-simple.js, pc-ds-devis, champ achat) ; c.prev s'il a été réglé à la main. Rien de trouvé = 0 (rien d'affiché, jamais de chiffre inventé). */
function prevu(c){if(!c)return 0;var v=+c.prev||0;
 if(!v&&c.dos){try{var L=JSON.parse(localStorage.getItem('pc-ds-devis')||'[]');(Array.isArray(L)?L:[]).filter(function(d){return d&&d.contact===c.dos&&+d.achat>0}).sort(function(a,b){return (b.le||0)-(a.le||0)}).slice(0,1).forEach(function(d){v=+d.achat})}catch(e){}}
 return v>0?r2(v*kA()):0}
window.PCMARGE={prevu:prevu,ae:ae,ch:ch,cli:cli,somme:somme,html:html,detail:detail2,genre:genre,blHT:blHT};})();
