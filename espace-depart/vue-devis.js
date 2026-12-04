/* ProClik · « Voir comme le client » et « Ma version complète » (4/12, Cyril : « Ça je le veux maintenant dans l'Espace, et la même chose
   mais pour l'artisan avec tous les détails, et téléchargeable »).
   Une fenêtre plein écran qui ne défile pas (maquette v2 validée) : Résumé (la maison en 3D, le total), Détail (chaque travail ; le toucher
   ouvre ce qui est compris), Plans (les VRAIS dessins du plan du client : 3D, toit, sol, murs, électricité, plafond).
   « Client » = ce que le client verra (prix HT par travail, total TTC, jamais d'achat ni de marge).
   « Vous » = tout le détail pour l'artisan (achats, marge, pose, jours, frais de chantier, il vous reste, lignes une à une, à vérifier).
   « Télécharger le PDF » fabrique le PDF de la vue choisie (style v3), dans l'appareil, rien n'est envoyé.
   Les chiffres viennent de vrai.js (PCV.devisDonnees : mêmes calculs que « Pré-devis par travaux »), les dessins de plan.html?export=1. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
/* 12 345,67 € (espace fine insécable comme dans l'appli) */
function nb(v,dec,sep){v=Math.round((+v||0)*100)/100;var n=Math.abs(v),e=Math.floor(n+1e-9),c=Math.round((n-e)*100);if(c===100){e++;c=0}
 var s=String(e).replace(/\B(?=(\d{3})+(?!\d))/g,sep||' ');return (v<0?'−':'')+s+(dec===false?'':','+(c<10?'0':'')+c)}
function eur(v,sep){return nb(v,true,sep)+(sep||' ')+'€'}
function eurC(v){var t=nb(v),i=t.lastIndexOf(',');return esc(t.slice(0,i))+'<s>'+esc(t.slice(i))+' €</s>'}
function q(v){v=Math.round((+v||0)*100)/100;return String(v).replace('.',',')}
function jours(j){return j?q(j)+' jour'+(j>1?'s':''):''}
function dateFr(d){try{return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}}
/* icônes en trait fin, comme la barre et les tuiles du nouveau style */
var P={x:'M6 6l12 12M18 6L6 18',dl:'M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14',res:'M4 10.5L12 4l8 6.5V20H4zM9.5 20v-5.5h5V20',det:'M9.5 7H20M9.5 12H20M9.5 17H20M4.6 7h.01M4.6 12h.01M4.6 17h.01',pla:'M4 4h16v16H4zM4 12.5h7M11 4v11M15 12.5h5M15 12.5V20',
 iso:'M4 8c2.7-2 5.3 2 8 0s5.3-2 8 0M4 12c2.7-2 5.3 2 8 0s5.3-2 8 0M4 16c2.7-2 5.3 2 8 0s5.3-2 8 0',plat:'M4 5h16v14H4zM4 9.7h16M4 14.3h16M10 5v4.7M15 9.7v4.6M9 14.3V19',men:'M6 3.5h12v17H6zM6 12h12M12 3.5v17',
 ft:'M3 13.5L12 5l9 8.5M9 11.5h6v5H9z',sol:'M7 6h10l4 13H3zM5 12.5h14M12 6v13',plin:'M4 4v16h16M4 15.5h16',joint:'M14 4l6 6-8 8H6v-6zM6 18l-2 2',elec:'M13 3L5 13.5h6L10 21l8-10.5h-6z',aut:'M14.5 4l-4 9M6 13h10l1.5 7h-13z',
 jours:'M5 6h14v14H5zM5 10.5h14M9 4v4M15 4v4',euro:'M17 7.5a6 6 0 1 0 0 9M5 10.5h8M5 13.5h8',av:'M12 4l9 16H3zM12 10v4M12 17h.01',m2:'M4 16L16 4l4 4L8 20zM8 12l2 2M11 9l2 2M14 6l2 2',ch:'M9 6l6 6-6 6',env:'M12 14.5V3.5M7.8 7.7L12 3.5l4.2 4.2M8 10.5H5.5v10h13v-10H16',lien:'M10.2 13.8a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1.1 1.1M13.8 10.2a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1.1-1.1'};
var ico=function(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(P[k]||P.aut)+'"/></svg>'};
var IC={x:ico('x'),dl:ico('dl')};
/* le rond d'un travail */
function icT(t){t=String(t||'').toLowerCase();return /fen[êe]tres? de toit|velux/.test(t)?'ft':/isolation|trappe|doublage/.test(t)?'iso':/joint|bande|enduit/.test(t)?'joint':/cloison|plafond|caisson|habillage/.test(t)?'plat':/fen[êe]tre|porte|verri/.test(t)?'men':/plinthe/.test(t)?'plin':/\bsols?\b|parquet|carrel/.test(t)?'sol':/[ée]lectri|plomb|[ée]quip|clim/.test(t)?'elec':'aut'}
/* PUB = fiche ouverte depuis un lien (fiche.html) : lecture seule, chiffres et images reçus tout prêts */
var PUB=null,ENVO=false,ENVP=false,ENVR=false,ENVE='',LIENS={},MSGE={};
var D=null,MODE='cli',TAB='res',VK='3d',VI={},OV=null,SH=null,VUES=null,VKEY='',ATTENTE=[],PDFV=false,MEM={};
/* 4/12 Cyril (pré-devis v2 « c'est bien, go ») : côté « Vous », la fenêtre devient le pré-devis lui-même : on touche une ligne,
   la fenêtre du bas change la quantité ou le prix (l'effet se voit avant d'enregistrer), on ajoute une ligne, on crée le devis. */
var KP=null,CRE=0,CREP=false,VERIF=false,CATG={};
function edit(){return !PUB&&MODE==='art'&&!!(window.PCV&&PCV.ligneMod)}
function majD(){var n=window.PCV&&PCV.devisDonnees&&PCV.devisDonnees();if(n){D=n;PRET=null;LIENS={}}}
/* quitter la fenêtre pour un écran du pré-devis, et y revenir au même endroit ensuite */
function versPredevis(fn){var g=SH,m=MODE,t=TAB;fermer();window.__vdvR=function(){ouvrir(m);TAB=t;dessiner();if(g!=null&&D&&D.travaux[g])feuille(g)};fn()}
function avLignes(){var R=[];(D.travaux||[]).forEach(function(g,gi){g.L.forEach(function(l){if(l.av)R.push({g:gi,l:l})})});return R}
/* ---------- dessins du plan : plan.html?export=1 caché, une fois par plan ---------- */
function planVues(cb){if(PUB){VUES=PUB.vues;return cb&&cb(VUES)}
 var C=D&&D.plan||{},P=C.plan,ok=P&&(P.floors||[]).some(function(f){return (f.pieces||[]).length});
 if(!ok){VUES=[];return cb&&cb(VUES)}
 var k=(C.id||'')+'|'+JSON.stringify(P).length+'|'+JSON.stringify(P).slice(0,200);if(VUES&&VKEY===k)return cb&&cb(VUES);
 if(cb)ATTENTE.push(cb);if(planVues.f&&VKEY===k)return;VKEY=k;VUES=null;
 if(planVues.f)planVues.f.remove();var f=document.createElement('iframe');planVues.f=f;f.setAttribute('aria-hidden','true');f.tabIndex=-1;
 f.style.cssText='position:fixed;left:-12000px;top:0;width:820px;height:700px;border:0;visibility:hidden;pointer-events:none';
 f.src='plan.html?embed=1&attendre=1&export=1&v=2&chantier=vue-export&cn='+encodeURIComponent(C.nom||'');
 var fin=function(V){if(planVues.f!==f)return;VUES=V||[];clearTimeout(f._t);setTimeout(function(){if(planVues.f===f){f.remove();planVues.f=null}},50);var A=ATTENTE;ATTENTE=[];A.forEach(function(c){try{c(VUES)}catch(e){console.error(e)}})};
 f._fin=fin;f._t=setTimeout(function(){fin([])},25000);document.body.appendChild(f)}
addEventListener('message',function(e){var f=planVues.f;if(!f||e.source!==f.contentWindow)return;var d=e.data||{};
 if(d.type==='proclik-plan-ready'){var C=D&&D.plan||{};f.contentWindow.postMessage({type:'proclik-plan-load',plan:C.plan,prenom:C.prenom||'',nouveau:false},'*')}
 else if(d.type==='proclik-plan-export')f._fin(d.vues)});
function svgV(v){return v&&v.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg):''}
/* dans la fenêtre : l'image déjà préparée avec ses textes (Safari perd les textes des SVG), sinon le SVG */
function srcV(v){return v&&v.png||svgV(v)}
function images(){if(!VUES||!VUES.length)return Promise.resolve();return policeEcran().then(function(){return Promise.all(VUES.map(function(v){if(v.png||!v.svg||!v.lab||!v.lab.length)return 0;return png(v,v.k==='3d'?1400:1100,null,true).then(function(r){if(r)v.png=r.d})}))}).catch(function(){})}
var NOMS={'3d':'3D',toit:'Toit',sol:'Sol',mur:'Murs',elec:'Électricité',plaf:'Plafond'},ORD=['3d','toit','sol','mur','elec','plaf'];
function sortes(){var S={};(VUES||[]).forEach(function(v){S[v.k]=1});return ORD.filter(function(k){return S[k]})}
function deSorte(k){return (VUES||[]).filter(function(v){return v.k===k})}
/* le dessin qui va avec un travail */
function sortePour(t){t=String(t||'').toLowerCase();var k=/rampant|toit|combles|trappe/.test(t)?'toit':/sol|plinthe|parquet|carrel/.test(t)?'sol':/électr|electr|plomb|équip|equip|clim/.test(t)?'elec':/plafond/.test(t)?'plaf':/doublage|cloison|mur|fenêtre|fenetre|porte|joint|bande|verri/.test(t)?'mur':'3d';
 var S=sortes();if(S.indexOf(k)<0){if(k==='elec'&&S.indexOf('mur')>=0)k='mur';else k=S[0]||'3d'}return k}
/* ---------- ce que montre chaque dessin (lu dans le plan du client) ---------- */
function aire(p){var a=0;for(var i=0;i<p.length;i++){var n=p[(i+1)%p.length];a+=p[i][0]*n[1]-n[0]*p[i][1]}return Math.abs(a/2)}
function legende(k){if(PUB)return (PUB.d.leg||{})[k]||[];var P=D&&D.plan&&D.plan.plan;if(!P)return [];var L=[],C={},add=function(n,v,cl){if(!C[n]){C[n]={n:n,v:0,cl:cl};L.push(C[n])}C[n].v+=v};
 var pcs=[];(P.floors||[]).forEach(function(f){(f.pieces||[]).forEach(function(p){pcs.push(p)})});
 if(k==='toit'){var c=P.toit&&P.toit._c||{};(c.ft||[]).forEach(function(x){add('Fenêtres de toit'+(x.t?' '+x.t:'')+(x.etat?', '+String(x.etat).toLowerCase():''),1)});if(c.hf)L.push({n:'Du sol au faîtage',t:q(c.hf)+' m',cl:'n'});if(c.forme)L.push({n:'Toit',t:String(c.forme),cl:'n'})}
 else if(k==='sol'){pcs.forEach(function(p){var s=p.sol||{},r=[s.revetement,s.parquet||s.carrelage].filter(Boolean).join(' ');L.push({n:(p.nom||'Pièce')+(r?' · '+r.toLowerCase():''),t:q(Math.round(aire(p.points||[])*10)/10)+' m²'})})}
 else if(k==='mur'||k==='elec'){pcs.forEach(function(p){(p.murs||[]).forEach(function(m){(m.ouvertures||[]).forEach(function(o){if(k==='mur')add(/porte/i.test(o.k)?'Portes':'Fenêtres',1,'n')});(m.equipements||[]).forEach(function(e){add(e.n||e.t||'Équipement',1)})})});
  if(k==='elec')pcs.forEach(function(p){(p.plafond_equipements||[]).forEach(function(e){add((e.n||e.t||'Plafond')+' (plafond)',1)})})}
 else if(k==='plaf'){pcs.forEach(function(p){(p.plafond_equipements||[]).forEach(function(e){add(e.n||e.t||'Élément',1)})})}
 else{var n=0;pcs.forEach(function(p){n+=aire(p.points||[])});L.push({n:pcs.length+' pièce'+(pcs.length>1?'s':''),t:q(Math.round(n*10)/10)+' m²',cl:'n'});var fl=(P.floors||[]).filter(function(f){return (f.pieces||[]).length});if(fl.length>1)L.push({n:'Étages',t:String(fl.length),cl:'n'})}
 return L.map(function(x){return x.t!=null?x:{n:x.n,t:String(x.v),cl:x.cl}})}
/* ---------- chiffres clés ---------- */
function solM2(){if(PUB)return +PUB.d.sol||0;var P=D&&D.plan&&D.plan.plan,n=0;if(P)(P.floors||[]).forEach(function(f){(f.pieces||[]).forEach(function(p){n+=aire(p.points||[])})});return Math.round(n*10)/10}
function cles(){var K=[],s=solM2();if(s)K.push({v:q(s)+' m²',t:'de sol'});
 D.travaux.filter(function(g){return g.mes&&g.mes.u==='m²'&&!/sol|protection|nettoyage|joint|bande|plinthe/i.test(g.t)}).sort(function(a,b){return b.v-a.v}).slice(0,s?1:2).forEach(function(g){K.push({v:q(Math.round(g.mes.v*10)/10)+' m²',t:court(g.t)})});
 K.push({v:String(D.travaux.length),t:'travau'+(D.travaux.length>1?'x':'')});return K.slice(0,3)}
function court(t){t=String(t||'');var m=/^isolation des (.+)$/i.exec(t);if(m)return m[1];m=/^doublage/i.test(t);if(m)return 'de murs';return t.toLowerCase()}
function sousT(g){var x=[];if(g.mes)x.push(q(Math.round(g.mes.v*10)/10)+' '+g.mes.u);
 if(MODE==='art'){x=[];var e0=function(v){return nb(v,false)+' €'};if(g.fv)x.push('matériel '+e0(g.fv));if(g.pv)x.push('pose '+e0(g.pv));if(g.jours)x.push('≈ '+q(g.jours)+' j')}
 else{var f=g.L.filter(function(l){return l.cat==='f'}),p=g.L.some(function(l){return l.cat==='p'});x.push(f.length&&p?'fourni et posé':f.length?'fourniture':'pose')}
 return x.join(' · ')}
/* ---------- la fenêtre ---------- */
function haut(){var art=MODE==='art';
 var mode='<div class="vdv-mode" role="group" aria-label="Version"><button type="button" data-vdv-mode="cli" aria-pressed="'+!art+'">Client</button><button type="button" data-vdv-mode="art" aria-pressed="'+art+'">Vous</button></div>',x='<button type="button" class="vdv-x" data-vdv="fermer" aria-label="Fermer">'+IC.x+'</button>';if(PUB){mode='';x=''}
 var cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'Votre client';
 var sub=TAB==='res'?(art?(PUB?'Détail complet':'Pour vous seulement'):D.entreprise)+(D.titre?' · '+D.titre:''):TAB==='det'?(art?'Achats, pose et jours · touchez un travail':'Touchez un travail pour voir le détail'):'Glissez pour voir chaque vue';
 var h='<div class="vdv-top"><div class="vdv-r1"><div class="vdv-ttl"><h1 class="nw">'+esc(cn)+'</h1><p class="nw">'+esc(sub)+'</p></div>'+x+'</div>'+mode;
 if(TAB==='res'||TAB==='det'){var R=art?D.artisanDetail.reste:{reste:0},pc=Math.max(0,Math.min(100,Math.round(R.reste/(D.ht||1)*100)));
  /* 4/12 Cyril : le prix total en grand, « il vous reste » à droite */
  h+=art?'<div class="vdv-tot"><div><small>'+(D.tauxTva?'Total HT':'Total · sans TVA')+'</small><b>'+eurC(D.ht)+'</b></div><span>Il vous reste<br><em class="'+(R.reste<0?'neg':'')+'">'+esc(eur(R.reste))+'</em> · '+pc+' %</span></div><div class="vdv-bar" aria-hidden="true"><i style="width:'+pc+'%"></i></div>'
   :'<div class="vdv-tot"><div><small>'+(D.tauxTva?'Total TTC':'Total')+'</small><b>'+eurC(D.ttc)+'</b></div><span>'+(D.tauxTva?esc(eur(D.ht))+' HT<br>TVA '+esc(eur(D.tva)):'Sans TVA<br>art. 293 B du CGI')+'</span></div>'}
 return h+'</div>'}
function img3d(){var v=deSorte('3d')[0];return v?'<img alt="La maison en 3D" src="'+srcV(v)+'">':VUES?'<p class="vdv-att">Pas encore de plan dessiné</p>':'<p class="vdv-att">Préparation des dessins…</p>'}
function tuile(k,v,t,c,pt){return '<div'+(c?' class="'+c+'"':'')+'><span class="ro">'+ico(k)+(pt?'<span class="pt">'+pt+'</span>':'')+'</span><b>'+esc(v)+'</b><small>'+esc(t)+'</small></div>'}
/* 4/12 Cyril : régler le prix par jour ici aussi ; la pose et le prix final suivent tout seuls (vrai.js PCV.prixJour) */
/* 4/12 Cyril : la marge sur le matériel se règle aussi ici (vrai.js PCV.marge) */
function mgRow(){if(PUB)return '';var P=window.PCV&&PCV.marge&&PCV.mgC?PCV:null;if(!P)return '';var c=+P.mgC()||0,o=P.mgO(),b=P.mgBase(),f=function(v){return String(Math.round(v*10)/10).replace('.',',')+' %'};
 return '<div class="pj"><span class="l"><b>Marge</b><small>'+(o!=null?'<button type="button" data-vdv-mg="m">remettre '+esc(f(b))+'</button>':'mes tarifs')+'</small></span><button type="button" class="pm" data-vdv-mg="'+Math.max(0,Math.round(c)-1)+'" aria-label="Baisser de 1 %">−</button><b class="v">'+esc(f(c))+'</b><button type="button" class="pm" data-vdv-mg="'+(Math.round(c)+1)+'" aria-label="Monter de 1 %">+</button></div>'}
/* 4/12 Cyril : les frais généraux se règlent aussi ici, pour ce client (vrai.js PCV.fg) */
function fgRow(){if(PUB)return '';var P=window.PCV&&PCV.fg&&PCV.fgC?PCV:null;if(!P)return '';var c=+P.fgC()||0,o=P.fgO(),b=P.fgBase(),f=function(v){return String(Math.round(v*10)/10).replace('.',',')+' %'};
 return '<div class="pj"><span class="l"><b>Frais généraux</b><small>'+(o!=null?'<button type="button" data-vdv-fg="m">remettre '+esc(f(b))+'</button>':'mes tarifs · sur tout')+'</small></span><button type="button" class="pm" data-vdv-fg="'+Math.max(0,Math.round(c)-1)+'" aria-label="Baisser de 1 %">−</button><b class="v">'+esc(f(c))+'</b><button type="button" class="pm" data-vdv-fg="'+Math.min(50,Math.round(c)+1)+'" aria-label="Monter de 1 %">+</button></div>'}
function pjRow(A){if(PUB)return '';var P=window.PCV&&PCV.prixJour&&PCV.pjBase?PCV:null,c=+A.prixJour||0;if(!P||!(c>0))return '';var o=P.pjO(),r10=function(v){return Math.max(10,Math.round(v/10)*10)};
 return '<div class="pj"><span class="l"><b>Prix par jour</b><small>'+(o?'<button type="button" data-vdv-pj="m">remettre '+esc(nb(P.pjBase(),false))+' €</button>':'Mes cadences')+'</small></span><button type="button" class="pm" data-vdv-pj="'+r10(c-10)+'" aria-label="Baisser de 10 €">−</button><b class="v">'+esc(nb(c,false))+' €</b><button type="button" class="pm" data-vdv-pj="'+r10(c+10)+'" aria-label="Monter de 10 €">+</button></div>'}
function pageRes(){var art=MODE==='art',h='';
 /* 4/12 Cyril : côté artisan, séparer le matériel et la main-d'œuvre, et voir la pose « moins le reste » pour se rendre compte des jours */
 if(art){var A=D.artisanDetail,R=A.reste,fv=0,pv=0;D.travaux.forEach(function(g){fv+=+g.fv||0;pv+=+g.pv||0});
  var tf=+A.tf||0,rM=fv-A.achats,fgM=Math.min(Math.max(0,rM),fv-fv/(1+tf)),mgM=Math.round((rM-fgM)*100)/100,fgP=pv-pv/(1+tf),pcT=function(t){return String(Math.round(t*1000)/10).replace('.',',')+' %'},rJ=0;
  var cell=function(t,v,c){return '<div'+(c?' class="'+c+'"':'')+'><b>'+v+'</b><small>'+t+'</small></div>'},jr=A.jours||0;rJ=jr?(pv-(R.frais||0)-(R.sal||0))/jr:0;
  var fr=[R.frais?'frais de chantier −'+eur(R.frais):'',R.sal?'salariés −'+eur(R.sal):'',D.deplacement>0?'déplacement '+eur(D.deplacement):'',D.aj?(D.aj<0?'remise ':'supplément ')+q(Math.abs(D.aj))+' % compris':''].filter(Boolean);
  h+='<div class="vdv-card vdv-mo">'+
   '<p class="hd"><span class="ro">'+ico('euro')+'</span>Matériel</p><div class="g3">'+cell('prix client',esc(eur(fv)))+cell(D.achatTtc?'acheté TTC':'acheté','−'+esc(eur(A.achats)))+cell('reste matériel',esc(eur(fv-A.achats)),'f')+'</div>'+
   /* 4/12 Cyril « c'est quoi reste matériel alors que la marge est à 0 € ? » : dire d'où vient ce reste (marge + frais généraux de vos tarifs) */
   (fgM>=.005?'<p class="ex">= marge '+esc(eur(Math.max(0,fv-A.achats-fgM)))+' + frais généraux '+esc(pcT(tf))+' '+esc(eur(fgM))+'</p>':'')+mgRow()+
   /* 4/12 Cyril « pourquoi le prix de la journée n'est pas le même que reste/jour ? » : reste / jour = la pose seule, moins les frais de chantier, divisée par les jours */
   '<p class="hd"><span class="ro">'+ico('jours')+'</span>Main-d\'œuvre</p><div class="g3">'+cell('pose',esc(eur(pv)))+cell('de travail',jr?'≈ '+esc(jours(jr)):'–')+cell('reste / jour',jr?esc(eur(rJ)):'–','f')+'</div>'+
   (jr&&A.prixJour>0?'<p class="ex">≈ '+esc(nb(A.prixJour,false))+' €/jour'+(fgP>=.5?' + frais généraux '+Math.round(fgP/jr)+' €':'')+((R.frais||0)+(R.sal||0)>=.5?' − chantier '+Math.round(((R.frais||0)+(R.sal||0))/jr)+' €':'')+'</p>':'')+pjRow(A)+fgRow()+
   (fr.length?'<p class="fr">'+esc(fr.join(' · '))+'</p>':'')+'</div>';
  h+='<div class="vdv-card vdv-3d"><span class="vdv-tag">La maison en 3D</span>'+img3d()+'</div>';
  var n=PUB?0:A.av.length;if(n)h+='<button type="button" class="vdv-avb" data-vdv-tab="det"><span class="ro">'+ico('av')+'</span><span class="t"><b>'+n+' chose'+(n>1?'s':'')+' à vérifier</b><small>avant d\'envoyer au client</small></span><span class="pt">À voir</span></button>'}
 else{h+='<div class="vdv-card vdv-3d"><span class="vdv-tag">Votre projet en 3D</span>'+img3d()+'</div>';
  var K=cles();h+='<div class="vdv-kp" style="grid-template-columns:repeat('+K.length+',1fr)">'+K.map(function(k){return tuile(/travau/.test(k.t)?'det':/sol/.test(k.t)?'sol':icT(k.t)==='aut'?'m2':icT(k.t),k.v,k.t)}).join('')+'</div>'}
 return h}
function pageDet(){var art=MODE==='art';
 var h='<div class="vdv-card vdv-lst">'+D.travaux.map(function(g,i){return '<button type="button" class="vdv-li" data-vdv-g="'+i+'"><span class="ro">'+ico(icT(g.t))+'</span><span class="t"><b>'+esc(g.t)+'</b><small>'+esc(sousT(g))+'</small></span><span class="p">'+esc(eur(g.v))+'</span></button>'}).join('')+
  (D.deplacement>0?'<div class="vdv-li"><span class="ro">'+ico('res')+'</span><span class="t"><b>Déplacement</b></span><span class="p">'+esc(eur(D.deplacement))+'</span></div>':'')+'</div>';
 /* le total est maintenant dans le bloc noir ; ce qui est à vérifier passe en tuile noire au-dessus des travaux */
 if(art&&!PUB){var AL=avLignes(),AP=(D.artisanDetail.av||[]),n=AL.length||AP.length;
  n=AL.length+AP.length;if(n){var noms=AL.map(function(x){return x.l.lib}).concat(AP).slice(0,2).map(function(t){t=String(t);return t.length>34?t.slice(0,32)+'…':t});
   h='<button type="button" class="vdv-urg" data-vdv-av="1"><span class="ro">'+n+'</span><span class="t"><b>'+n+' chose'+(n>1?'s':'')+' à vérifier</b><small>'+esc(noms.join(' · '))+'</small></span><svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P.ch+'"/></svg></button>'+h}}
 if(edit())h+='<button type="button" class="vdv-add" data-vdv-add=""><span class="pl" aria-hidden="true">+</span>Ajouter une ligne</button>';
 return h}
function pagePla(){if(!VUES)return '<div class="vdv-card vdv-pl"><p class="vdv-att" style="margin:auto">Préparation des dessins du plan…</p></div>';
 var S=sortes();if(!S.length)return '<div class="vdv-card vdv-pl"><p class="vdv-att" style="margin:auto">Pas encore de plan dessiné pour ce client.</p></div>';
 if(S.indexOf(VK)<0)VK=S[0];var V=deSorte(VK),i=Math.min(VI[VK]||0,V.length-1),Lg=legende(VK);
 return '<div class="vdv-vch" role="group" aria-label="Vues">'+S.map(function(k){return '<button type="button" data-vdv-vk="'+k+'" aria-pressed="'+(k===VK)+'">'+NOMS[k]+'</button>'}).join('')+'</div>'+
  '<div class="vdv-card vdv-pl"><div class="car">'+V.map(function(v){return '<div class="sl"><div class="vt"><b>'+esc(v.t)+'</b><small>'+esc(v.s||'')+'</small></div><div class="im"><img alt="'+esc(v.t)+'" src="'+srcV(v)+'"></div></div>'}).join('')+'</div>'+
  (V.length>1?'<div class="vdv-pts" aria-hidden="true">'+V.map(function(_,j){return '<i'+(j===i?' class="on"':'')+'></i>'}).join('')+'</div>':'')+'</div>'+
  (Lg.length?'<div class="vdv-card vdv-leg">'+Lg.slice(0,4).map(function(x){return '<i class="'+(x.cl||'')+'"></i><span>'+esc(x.n)+'</span><em>'+esc(x.t)+'</em>'}).join('')+'</div>':'')}
function dessiner(){if(!OV)return;var bd=TAB==='det'?pageDet():TAB==='pla'?pagePla():pageRes();
 OV.innerHTML=haut()+'<div class="vdv-bd">'+bd+'</div><div class="vdv-ft"><div class="vdv-tabs" role="tablist">'+[['res','Résumé'],['det','Détail'],['pla','Plans']].map(function(t){return '<button type="button" role="tab" data-vdv-tab="'+t[0]+'" aria-selected="'+(t[0]===TAB)+'">'+ico(t[0])+'<span>'+t[1]+'</span></button>'}).join('')+'</div>'+
  (PUB?'<button type="button" class="vdv-pdf'+(PRET?' pret':'')+'" data-vdv="pdf"'+(PDFV?' disabled':'')+' aria-label="'+(PDFV?'Préparation du PDF':PRET?'Enregistrer le PDF':'Télécharger le PDF')+'">'+IC.dl+'</button>'
   :'<button type="button" class="vdv-pdf'+(PRET||ENVR?' pret':'')+'" data-vdv="env" aria-label="Envoyer : lien ou PDF">'+ico('env')+'</button>')+'</div>';
 if(SH!=null)feuille(SH,true);else if(ENVO)envoi();if(VERIF&&SH==null)verif();
 requestAnimationFrame(ajuster)}
/* rien ne dépasse : la liste se resserre, et ne défile seule qu'en dernier recours */
function ajuster(){/* Résumé « Vous » sur petit écran : d'abord la ligne des frais, puis la 3D (elle reste dans Plans) */
 var bd=OV&&$('.vdv-bd',OV);if(bd&&TAB==='res'){bd.classList.remove('s1','s2','s3');var tr=function(){return bd.scrollHeight>bd.clientHeight+1};if(tr()){bd.classList.add('s1');if(tr()){bd.classList.add('s2');if(tr())bd.classList.add('s3')}}}
var l=OV&&$('.vdv-lst',OV);if(l){l.classList.remove('serre','defile');if(l.scrollHeight>l.clientHeight+1){l.classList.add('serre');if(l.scrollHeight>l.clientHeight+1)l.classList.add('defile')}}
 var c=OV&&$('.vdv-pl .car',OV);if(c){var i=VI[VK]||0;c.scrollLeft=i*c.clientWidth;c.onscroll=function(){var n=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));if(n!==VI[VK]){VI[VK]=n;$$('.vdv-pts i',OV).forEach(function(d,k){d.classList.toggle('on',k===n)})}}}}
function feuille(i,re){var g=D.travaux[i];if(!g)return;SH=i;var old=OV&&$('.vdv-shw',OV);if(old)old.remove();var art=MODE==='art';
 var f=g.L.filter(function(l){return l.cat==='f'}),p=g.L.filter(function(l){return l.cat==='p'});
 var ch=[];if(g.mes)ch.push(['',q(Math.round(g.mes.v*10)/10)+' '+g.mes.u]);
 if(art){if(g.jours)ch.push(['','≈ '+jours(g.jours)]);if(f.length)ch.push(['','Achat '+eur(g.fa)]);if(f.length)ch.push(['','Fourniture client '+eur(g.fv)]);if(p.length)ch.push(['','Pose '+eur(g.pv)]);if(g.mes&&g.v>0)ch.push(['','Client '+eur(g.v/g.mes.v)+'/'+g.mes.u])}
 else{if(f.length)ch.push(['','Fourniture '+eur(g.fv)]);if(p.length)ch.push(['','Pose '+eur(g.pv)]);if(g.mes&&g.v>0)ch.push(['l',eur(g.v/g.mes.v)+' HT/'+g.mes.u])}
 var it=function(l){var qu=l.m2&&!/m²/.test(l.u)?q(l.m2)+' m²':q(l.q)+' '+l.u;
  if(!art)return '<div class="vdv-it"><i class="'+(l.cat==='p'?'p':'')+'"></i><span class="tx">'+esc(l.lib)+'</span><em>'+esc(qu)+'</em></div>';
  if(edit()&&l.ref)return '<button type="button" class="vdv-it ed'+(l.av?' avl':'')+'" data-vdv-l="'+esc(l.ref)+'"><i class="'+(l.cat==='p'?'p':'')+'"></i><span class="tx">'+esc(l.lib)+'<small>'+esc(q(l.q)+' '+l.u+(l.pu?' × '+eur(l.pu):'')+(l.m2&&!/m²/.test(l.u)?' · soit '+q(l.m2)+' m²':''))+'</small>'+(l.av?'<small class="av">à vérifier</small>':'')+'</span><em><b>'+esc(eur(l.vente))+'</b>achat '+esc(eur(l.achat))+'</em><svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P.ch+'"/></svg></button>';
  return '<div class="vdv-it"><i class="'+(l.cat==='p'?'p':'')+'"></i><span class="tx">'+esc(l.lib)+'<small>'+esc(q(l.q)+' '+l.u+(l.pu?' × '+eur(l.pu):'')+(l.m2&&!/m²/.test(l.u)?' · soit '+q(l.m2)+' m²':''))+'</small>'+(l.av?'<small class="av">à vérifier</small>':'')+'</span><em><b>'+esc(eur(l.vente))+'</b>achat '+esc(eur(l.achat))+'</em></div>'};
 var k=sortePour(g.t),v=deSorte(k)[0],mini=v?'<button type="button" class="vdv-mini" data-vdv-voir="'+k+'"><span class="i"><img alt="" src="'+srcV(v)+'"></span><span><b>Voir sur le plan</b><small>'+esc(NOMS[k]==='3D'?'La maison en 3D':v.t)+(edit()&&g.mes?' · '+q(Math.round(g.mes.v*10)/10)+' '+g.mes.u:'')+'</small></span><svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="'+P.ch+'"/></svg></button>':'';
 var h='<div class="vdv-shw"><div class="vdv-dim" data-vdv="sh-x"></div><div class="vdv-sh" role="dialog" aria-label="'+esc(g.t)+'"><div class="vdv-grab"></div><div class="vdv-shh"><span class="ro">'+ico(icT(g.t))+'</span><h2>'+esc(g.t)+'</h2><b>'+esc(eur(g.v))+'</b></div>'+
  (edit()&&v?mini:'')+(edit()?'<div class="vdv-g3t"><div class="n"><b>'+esc(eur(f.length?g.fv:g.v))+'</b><small>'+(f.length?'le client paie le matériel':'le client paie')+'</small></div><div><b>'+esc(f.length?eur(g.fa):'–')+'</b><small>j\'achète</small></div><div><b>'+esc(g.jours?'≈ '+q(g.jours)+' j':'–')+'</b><small>'+(p.length?'pose '+esc(nb(g.pv,false))+' €':'pas de pose')+'</small></div></div>'
   :'<div class="vdv-chips">'+ch.map(function(c){return '<span class="'+c[0]+'">'+esc(c[1])+'</span>'}).join('')+'</div>')+
  (art?(function(){/* 4/12 Cyril « des choses font vieillot » : plus de petits titres gris, Fourniture / Pose en pastilles */var c=CATG[i]||(f.length?'f':'p');if(!f.length)c='p';if(!p.length)c='f';CATG[i]=c;
    return (f.length&&p.length?'<div class="vdv-seg2" role="group" aria-label="Lignes"><button type="button" data-vdv-cat="f" aria-pressed="'+(c==='f')+'">Fourniture · '+f.length+'</button><button type="button" data-vdv-cat="p" aria-pressed="'+(c==='p')+'">Pose · '+p.length+'</button></div>':'')+
     '<div class="vdv-its vdv-its2">'+(c==='f'?f:p).map(it).join('')+'</div>'})()
   :'<p class="vdv-inc">Ce qui est compris</p><div class="vdv-its">'+f.map(it).join('')+p.map(it).join('')+'</div>')+
  (edit()?'<button type="button" class="vdv-add" data-vdv-add="'+esc(g.t)+'"><span class="pl" aria-hidden="true">+</span>Ajouter une ligne</button>':'')+(v&&!edit()?mini:'')+
  '<button type="button" class="vdv-ferm" data-vdv="sh-x">Fermer</button></div></div>';
 OV.insertAdjacentHTML('beforeend',h);if(KP)clavier()}
/* la fenêtre du bas : quantité ou prix d'achat d'une ligne, au pavé (comme validé le 3/12), l'effet sur le travail et sur ce qui reste */
function ligneDe(ref){var r=null;(D.travaux||[]).forEach(function(g,gi){g.L.forEach(function(l){if(l.ref===ref)r={g:g,gi:gi,l:l}})});return r}
function kpVal(){var v=parseFloat(String(KP.t||'').replace(/\s/g,'').replace(',','.'));return isFinite(v)?v:0}
function clavier(){var o=OV&&$('.vdv-kpw',OV);if(o)o.remove();if(!KP||!OV)return;var X=ligneDe(KP.ref);if(!X){KP=null;return}var l=X.l,qq=KP.c==='q',v=kpVal(),cur=qq?+l.q:+l.pu;
 var eff='';if(v>0&&Math.abs(v-cur)>1e-9){var d=null;try{d=PCV.ligneSim(KP.ref,qq?'q':'pu',v)}catch(e){}if(d){var g2=d.travaux.filter(function(x){return x.t===X.g.t})[0],dr=d.artisanDetail.reste.reste-D.artisanDetail.reste.reste;
  eff='<p class="eff">Travail <b>'+esc(eur(g2?g2.v:0))+'</b> · il vous reste <b class="'+(dr<0?'neg':'')+'">'+(dr<0?'−':'+')+'\u00a0'+esc(eur(Math.abs(dr)))+'</b></p>'}}
 else eff='<p class="eff vide">'+(qq?'Tapez la nouvelle quantité':'Tapez le nouveau prix d\'achat HT')+'</p>';
 var sub=qq?(l.besoin?q(l.besoin.v)+' '+l.besoin.u+' à couvrir · ':'')+eur(l.pu)+' HT l\'unité':q(l.q)+' '+l.u+' · prix d\'achat HT, à l\'unité';
 var h='<div class="vdv-kpw"><div class="vdv-dim" data-vdv="kp-x"></div><div class="vdv-kp2" role="dialog" aria-label="Changer la ligne"><div class="vdv-grab"></div>'+
  '<p class="t">'+esc(l.lib)+'</p><p class="big">'+esc(KP.t||'0')+'<s> '+esc(qq?l.u:'€ HT')+'</s></p><p class="sub">'+esc(sub)+'</p>'+eff+
  '<div class="seg"><button type="button" data-vdv-kc="q" aria-pressed="'+qq+'">Quantité</button><button type="button" data-vdv-kc="pu" aria-pressed="'+!qq+'">Prix d\'achat</button><button type="button" data-vdv="kp-ed">Produit ›</button></div>'+
  '<div class="kp">'+['1','2','3','4','5','6','7','8','9',',','0','⌫'].map(function(k){return '<button type="button" data-vdv-k="'+k+'"'+(k==='⌫'?' aria-label="Effacer"':'')+'>'+k+'</button>'}).join('')+'</div>'+
  '<button type="button" class="ok" data-vdv="kp-ok"'+(v>0?'':' disabled')+'>Enregistrer</button></div></div>';
 OV.insertAdjacentHTML('beforeend',h)}
function kpTouche(k){if(!KP)return;var t=KP.neuf?'':String(KP.t||'');KP.neuf=false;if(k==='⌫')t=t.slice(0,-1);else if(k===','){if(t.indexOf(',')<0)t=(t||'0')+','}else{if(/,\d{2,}$/.test(t)&&KP.c==='pu'||/,\d{3,}$/.test(t))return;t=(t==='0'?'':t)+k}KP.t=t.slice(0,9);clavier()}
function kpOk(){if(!KP)return;var v=kpVal(),r=KP.ref,c=KP.c;if(!(v>0))return;var ok=false;try{ok=PCV.ligneMod(r,c==='q'?'q':'pu',v)}catch(e){console.error(e)}KP=null;majD();dessiner();toast(ok?'Ligne modifiée':'Pas modifiée')}
/* « à vérifier » dans la fenêtre : les points relevés par Cliky et les lignes marquées, chacun « C'est bon » ou « Modifier » */
function verif(){var o=OV&&$('.vdv-vfw',OV);if(o)o.remove();if(!VERIF||!OV)return;var Pt=[];try{Pt=PCV.verifPoints?PCV.verifPoints():[]}catch(e){}var AL=avLignes();
 if(!Pt.length&&!AL.length){VERIF=false;toast('Tout est vérifié');return}
 var it=function(t,s,ok,mod){return '<div class="vdv-vf">'+(s?'<span class="tg">'+esc(s)+'</span>':'')+'<p>'+esc(t)+'</p>'+'<div class="bt"><button type="button" class="ok" '+ok+'>C\'est bon</button>'+(mod?'<button type="button" data-vdv-vmod="'+esc(mod)+'">Modifier la ligne</button>':'')+'</div></div>'};
 var h='<div class="vdv-shw vdv-vfw"><div class="vdv-dim" data-vdv="vf-x"></div><div class="vdv-sh" role="dialog" aria-label="À vérifier"><div class="vdv-grab"></div><div class="vdv-shh"><span class="ro">'+ico('av')+'</span><h2>À vérifier</h2><b>'+(Pt.length+AL.length)+'</b></div>'+
  '<div class="vdv-its vdv-its2">'+
  Pt.map(function(x){return it(x.q,[x.g,x.r].filter(Boolean).join(' · '),'data-vdv-vok="'+x.i+'"',x.ref)}).join('')+
  AL.map(function(x){return it(x.l.lib,'Ligne marquée à vérifier · '+x.g.t,'data-vdv-lok="'+esc(x.l.ref)+'"',x.l.ref)}).join('')+
  '</div><button type="button" class="vdv-ferm" data-vdv="vf-x">Fermer</button></div></div>';
 OV.insertAdjacentHTML('beforeend',h)}
function fermerFeuille(){SH=null;KP=null;var w=OV&&$('.vdv-shw',OV);if(w)w.remove()}
function toast(t){if(!OV)return;var o=$('.vdv-toast',OV);if(o)o.remove();OV.insertAdjacentHTML('beforeend','<div class="vdv-toast" role="status">'+esc(t)+'</div>');setTimeout(function(){var x=OV&&$('.vdv-toast',OV);if(x)x.remove()},2600)}
/* ---------- Envoyer : le lien à faire défiler sur un téléphone, ou le PDF (4/12, Cyril : « comment envoyer le lien pour que le client
   puisse faire défiler sur son téléphone ? La fiche côté client et artisan doit pouvoir être envoyée ») ---------- */
/* 4/12 Cyril : « refaire le message que le client reçoit avec son lien ». Un vrai message, signé, avec le prix et la date de fin du lien ;
   l'artisan le voit et peut le modifier avant d'envoyer. [lien de la fiche] est remplacé par le lien au moment d'envoyer. */
var JL='[lien de la fiche]';
function msgDefaut(m){var L=LIENS[m],c=D.client||{},a=D.artisan||{},fin=dateFr(L?new Date(L.exp):new Date(Date.now()+60*864e5)),
  sig=[[a.prenom,a.nom].filter(Boolean).join(' '),D.entreprise&&D.entreprise!=='Votre entreprise'?D.entreprise:''].filter(Boolean).join('\n'),ti=D.titre?' « '+D.titre+' »':'';
 if(m==='art')return 'Voici le détail complet du pré-devis'+ti+(c.nom||c.prenom?' pour '+[c.prenom,c.nom].filter(Boolean).join(' '):'')+' : achats, marge, jours et ce qui reste.\n\n'+JL+'\n\nLe lien est valable jusqu\'au '+fin+'.'+(sig?'\n\n'+sig:'');
 var prix=D.tauxTva?eur(D.ttc)+' TTC':eur(D.ht)+' (TVA non applicable)';
 return 'Bonjour'+(c.prenom?' '+c.prenom:'')+',\n\nVoici votre pré-devis'+ti+'. Vous y verrez le détail des travaux, les plans de votre logement et le prix : '+prix+'.\n\n'+JL+'\n\nCe lien reste valable jusqu\'au '+fin+'.'+(a.tel?' Pour toute question, appelez-moi au '+a.tel+'.':' N\'hésitez pas à me contacter pour toute question.')+'\n\nBien cordialement,'+(sig?'\n'+sig:'')}
function msgTexte(m){return MSGE[m]!=null?MSGE[m]:msgDefaut(m)}
function msgFinal(m,url){var t=msgTexte(m);return t.indexOf(JL)>=0?t.split(JL).join(url):t.replace(/\s+$/,'')+'\n\n'+url}
var CREF=null;
function creerBtn(){var E={};try{E=PCV.devisEtat?PCV.devisEtat():{}}catch(e){}CREF=E.fait;
 if(E.fait)return '<div class="vdv-envs vdv-cre"><button type="button" data-vdv="voirdv"><span class="ro">'+ico('det')+'</span><span class="t"><b>Devis n° '+esc(E.fait.numero||'')+' déjà créé</b><small>'+(E.fait.maj?'Le pré-devis a changé : le mettre à jour':'Le voir dans les documents du client')+'</small></span></button></div>';
 if(E.manque)return '<div class="vdv-envs vdv-cre"><button type="button" class="on" disabled><span class="ro">'+ico('av')+'</span><span class="t"><b>Créer le devis</b><small>Il manque '+E.manque+' prix du fournisseur</small></span></button></div>';
 return '<div class="vdv-envs vdv-cre"><button type="button" class="on'+(CRE?' arm':'')+'" data-vdv="creer"'+(CREP?' disabled':'')+'><span class="ro"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="t"><b>'+(CREP?'Création du devis…':CRE?'Oui, créer le devis':'Créer le devis')+'</b><small>'+(CRE?'Touchez encore pour confirmer':esc(eur(D.ht))+(D.tauxTva?' HT':'')+' · numéroté dans VosFactures')+'</small></span></button></div>'}
function creer(){if(CREP)return;if(!CRE){CRE=1;envoi();return}CREP=true;ENVE='';envoi();
 PCV.creerDevis().then(function(x){CREP=false;CRE=0;toast(x&&x.deja?'Ce devis existait déjà':'Devis créé');if(OV&&ENVO)envoi()},function(e){CREP=false;CRE=0;ENVE=(e&&e.message)||'Le devis n\'a pas pu être créé.';if(OV&&ENVO)envoi()})}
function envoi(){if(!OV)return;var old=$('.vdv-shw',OV);if(old)old.remove();var art=MODE==='art',L=LIENS[MODE],cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'votre client';
 var h='<div class="vdv-shw vdv-env"><div class="vdv-dim" data-vdv="env-x"></div><div class="vdv-sh" role="dialog" aria-label="Envoyer"><div class="vdv-grab"></div>'+
  '<div class="vdv-shh"><span class="ro">'+ico('env')+'</span><h2>'+(art?'Envoyer votre version':'Envoyer à '+esc(cn))+'</h2></div>'+
  (edit()?creerBtn():'')+'<p class="vdv-envp">'+(art?'Avec vos achats, votre marge et vos jours : à envoyer seulement à quelqu\'un de confiance.':'Ce que voit votre client : les prix et les plans, jamais vos achats ni votre marge.')+'</p>'+
  '<div class="vdv-msg"><div class="vdv-msgh"><span>Le message qui part avec le lien</span>'+(MSGE[MODE]!=null?'<button type="button" data-vdv="msg-r">Remettre</button>':'<small>modifiable</small>')+'</div><textarea data-vdv-msg rows="7" aria-label="Message envoyé avec le lien">'+esc(msgTexte(MODE))+'</textarea></div>'+
  '<div class="vdv-envs"><button type="button" class="'+(edit()&&!CREF?'':'on')+'" data-vdv="lien"'+(ENVP?' disabled':'')+'><span class="ro">'+ico('lien')+'</span><span class="t"><b>'+(ENVP?'Préparation du lien…':L&&ENVR?'Le lien est prêt : envoyer':'Envoyer le lien')+'</b><small>'+(L?'Valable jusqu\'au '+esc(dateFr(new Date(L.exp))):art?'La fiche à faire défiler sur un téléphone':'Votre client fait défiler la fiche sur son téléphone')+'</small></span></button>'+
  '<button type="button" data-vdv="pdf"'+(PDFV?' disabled':'')+'><span class="ro">'+IC.dl+'</span><span class="t"><b>'+(PDFV?'Préparation du PDF…':PRET?'Enregistrer le PDF':'Télécharger le PDF')+'</b><small>Pour l\'imprimer ou l\'envoyer par mail</small></span></button></div>'+
  (L?'<div class="vdv-url"><span>'+esc(L.url)+'</span><button type="button" data-vdv="copier">Copier</button></div>':'')+(ENVE?'<p class="vdv-err" role="alert">'+esc(ENVE)+'</p>':'')+
  '<button type="button" class="vdv-ferm" data-vdv="env-x">Fermer</button></div></div>';
 OV.insertAdjacentHTML('beforeend',h)}
/* la fiche telle qu'elle partira : chiffres de la version choisie + dessins déjà en images (le téléphone du client n'a pas le plan) */
function instantane(m){return new Promise(function(ok){planVues(ok)}).then(images).then(policeEcran).then(function(){var V=VUES||[];
 return Promise.all(V.map(function(v){return v.png?{d:v.png}:png(v,v.k==='3d'?1400:1100,null,true)})).then(function(P){
  var d=JSON.parse(JSON.stringify(D));d.leg={};sortes().forEach(function(k){d.leg[k]=legende(k)});d.sol=solM2();delete d.plan;
  if(m!=='art'){delete d.artisanDetail;delete d.aj;delete d.ht0;d.travaux=d.travaux.map(function(g){return {t:g.t,v:g.v,fv:g.fv,pv:g.pv,mes:g.mes,L:(g.L||[]).map(function(l){return {cat:l.cat,lib:l.lib,q:l.q,u:l.u,m2:l.m2}})}})}
  return {mode:m,d:d,vues:V.map(function(v,i){return {k:v.k,t:v.t,s:v.s,w:v.w,h:v.h,png:P[i]&&P[i].d}}).filter(function(x){return x.png})}})})}
function lien(){var m=MODE,L=LIENS[m];if(L&&ENVR){partager(L);return}if(ENVP)return;
 if(!window.PCV||!PCV.ficheLien){ENVE='Le lien se crée seulement depuis votre Espace connecté.';envoi();return}
 ENVP=true;ENVE='';envoi();
 instantane(m).then(PCV.ficheLien).then(function(x){LIENS[m]={url:new URL('fiche.html#'+x.jeton,location.href).href,exp:x.exp};ENVP=false;ENVR=true;if(OV&&MODE===m){envoi();partager(LIENS[m])}},
  function(e){console.error('lien',e);ENVP=false;ENVE=(e&&e.message)||'Le lien n\'a pas pu être créé. Réessayez.';if(OV)envoi()})}
/* iPhone : la feuille de partage (Messages, WhatsApp, Mail…). Si Safari la refuse parce que la préparation a pris du temps,
   le bouton devient « Le lien est prêt : envoyer » et un toucher de plus l'ouvre. Ailleurs : le lien est copié. */
function partager(L){var t=(MODE==='art'?'Détail complet du pré-devis':'Votre pré-devis')+(D.titre?' · '+D.titre:'')+(D.entreprise&&D.entreprise!=='Votre entreprise'?' · '+D.entreprise:'');
 if(navigator.share){navigator.share({title:t,text:msgFinal(MODE,L.url)}).then(function(){ENVR=false;if(OV&&ENVO)envoi()},function(e){if(e&&e.name==='AbortError'){ENVR=false}if(OV&&ENVO)envoi()});return}
 copier(L,1)}
function copier(L,tout){if(!L)return;var fin=function(){ENVR=false;toast(tout?'Message et lien copiés : collez-les dans un SMS ou un mail':'Lien copié : collez-le dans un SMS ou un mail');if(OV&&ENVO)envoi()};
 try{navigator.clipboard.writeText(tout?msgFinal(MODE,L.url):L.url).then(fin,function(){toast('Touchez le lien pour le sélectionner')})}catch(e){toast('Touchez le lien pour le sélectionner')}}
/* page du lien (fiche.html) : la fiche reçue, en lecture seule */
function ouvrirLien(f){PUB={d:f.d,vues:f.vues||[]};D=f.d;if(D.date)D.date=new Date(D.date);VUES=PUB.vues;MODE=f.mode==='art'?'art':'cli';TAB='res';VK='3d';VI={};SH=null;
 if(OV)OV.remove();OV=document.createElement('div');OV.className='vdv vdv-pub';OV.setAttribute('aria-label',MODE==='art'?'Détail complet':'Votre proposition');OV._id='pub';
 document.body.appendChild(OV);document.documentElement.classList.add('vdv-on');dessiner()}
/* ouvrir : la fenêtre se souvient de l'onglet, de la vue et de la version pour ce client */
function ouvrir(mode){D=window.PCV&&PCV.devisDonnees?PCV.devisDonnees():null;
 if(!D||!D.travaux.length){var t=document.getElementById('toast');if(!t)return;try{var tt=$('#tt'),ts=$('#ts');tt.textContent='Pas encore de pré-devis à montrer';ts.textContent='';t.classList.add('on');setTimeout(function(){t.classList.remove('on')},2500)}catch(e){}return}
 var id=D.plan&&D.plan.id||'';var m=MEM[id]||{};MODE=mode||m.mode||'cli';TAB=m.tab||'res';VK=m.vk||'3d';VI=m.vi||{};SH=null;
 if(OV)OV.remove();OV=document.createElement('div');OV.className='vdv';OV.setAttribute('role','dialog');OV.setAttribute('aria-modal','true');OV.setAttribute('aria-label',MODE==='art'?'Ma version complète':'Voir comme le client');OV._id=id;
 document.body.appendChild(OV);document.documentElement.classList.add('vdv-on');dessiner();
 planVues(function(){if(OV){var y=SH;dessiner();if(y!=null)feuille(y)}images().then(function(){if(OV){var y=SH;dessiner();if(y!=null)feuille(y)}})})}
function fermer(){if(!OV||PUB)return;ENVO=false;MEM[OV._id]={mode:MODE,tab:TAB,vk:VK,vi:VI};OV.remove();OV=null;SH=null;document.documentElement.classList.remove('vdv-on')}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
 /* entrée depuis le pré-devis (« Voir comme le client » et « Ma version complète ») */
 var s=t.closest('details.vcli > summary');if(s){e.preventDefault();e.stopPropagation();ouvrir(t.closest('[data-vcli-art]')?'art':'cli');return}
 if(!OV||!OV.contains(t))return;var b;
 if((b=t.closest('[data-vdv]'))){var a=b.getAttribute('data-vdv');if(a==='fermer')fermer();else if(a==='sh-x')fermerFeuille();else if(a==='pdf')telecharger();else if(a==='env'){ENVO=true;CRE=0;envoi()}else if(a==='env-x'){ENVO=false;var w=$('.vdv-shw',OV);if(w)w.remove()}else if(a==='lien')lien();else if(a==='copier')copier(LIENS[MODE]);else if(a==='msg-r'){delete MSGE[MODE];envoi()}
  else if(a==='creer')creer();else if(a==='voirdv'){fermer();try{PCV.voirDevis()}catch(x){}}
  else if(a==='vf-x'){VERIF=false;verif()}else if(a==='kp-x'){KP=null;clavier()}else if(a==='kp-ok')kpOk();else if(a==='kp-ed'){var rf=KP&&KP.ref;KP=null;versPredevis(function(){PCV.ligneEditer(rf)})}
  return}
 if((b=t.closest('[data-vdv-cat]'))){if(SH!=null){CATG[SH]=b.getAttribute('data-vdv-cat');feuille(SH)}return}
 if((b=t.closest('[data-vdv-k]'))){kpTouche(b.getAttribute('data-vdv-k'));return}
 if((b=t.closest('[data-vdv-kc]'))){if(KP){var X=ligneDe(KP.ref);KP.c=b.getAttribute('data-vdv-kc');KP.t=X?q(KP.c==='q'?X.l.q:X.l.pu):'';KP.neuf=true;clavier()}return}
 if((b=t.closest('[data-vdv-l]'))){var X2=ligneDe(b.getAttribute('data-vdv-l'));if(X2){KP={ref:X2.l.ref,c:'q',t:q(X2.l.q),neuf:true};clavier()}return}
 if((b=t.closest('[data-vdv-add]'))){var gr=b.getAttribute('data-vdv-add')||null;versPredevis(function(){PCV.ligneAjouter(gr)});return}
 if((b=t.closest('[data-vdv-av]'))){VERIF=true;verif();return}
 if((b=t.closest('[data-vdv-vok]'))){try{PCV.verifOk(+b.getAttribute('data-vdv-vok'))}catch(x){}majD();dessiner();verif();return}
 if((b=t.closest('[data-vdv-lok]'))){try{PCV.ligneOk(b.getAttribute('data-vdv-lok'))}catch(x){}majD();dessiner();verif();return}
 if((b=t.closest('[data-vdv-vmod]'))){var X3=ligneDe(b.getAttribute('data-vdv-vmod'));VERIF=false;verif();if(X3){feuille(X3.gi);KP={ref:X3.l.ref,c:'q',t:q(X3.l.q),neuf:true};clavier()}return}
 if((b=t.closest('[data-vdv-mg]'))){try{PCV.marge(b.getAttribute('data-vdv-mg'))}catch(x){console.error(x)}var nm=PCV.devisDonnees&&PCV.devisDonnees();if(nm){D=nm;PRET=null;LIENS={}}dessiner();return}
 if((b=t.closest('[data-vdv-fg]'))){try{PCV.fg(b.getAttribute('data-vdv-fg'))}catch(x){console.error(x)}var nf=PCV.devisDonnees&&PCV.devisDonnees();if(nf){D=nf;PRET=null;LIENS={}}dessiner();return}
 if((b=t.closest('[data-vdv-pj]'))){var v=b.getAttribute('data-vdv-pj');try{PCV.prixJour(v==='m'?null:+v)}catch(x){console.error(x)}var nd=PCV.devisDonnees&&PCV.devisDonnees();if(nd){D=nd;PRET=null}dessiner();return}
 if((b=t.closest('[data-vdv-mode]'))){MODE=b.getAttribute('data-vdv-mode');PRET=null;ENVR=false;ENVE='';dessiner();return}
 if((b=t.closest('[data-vdv-tab]'))){TAB=b.getAttribute('data-vdv-tab');SH=null;VERIF=false;KP=null;dessiner();return}
 if((b=t.closest('[data-vdv-vk]'))){VK=b.getAttribute('data-vdv-vk');dessiner();return}
 if((b=t.closest('[data-vdv-g]'))){feuille(+b.getAttribute('data-vdv-g'));return}
 if((b=t.closest('[data-vdv-voir]'))){VK=b.getAttribute('data-vdv-voir');VI[VK]=0;TAB='pla';SH=null;dessiner();return}},true);
document.addEventListener('input',function(e){var t=e.target;if(!OV||!t.hasAttribute||!t.hasAttribute('data-vdv-msg'))return;var was=MSGE[MODE]!=null;MSGE[MODE]=t.value;if(!was){var h=$('.vdv-msgh small',OV);if(h)h.outerHTML='<button type="button" data-vdv="msg-r">Remettre</button>'}});
document.addEventListener('keydown',function(e){if(OV&&KP){if(/^[0-9]$/.test(e.key)){kpTouche(e.key);e.preventDefault();return}if(e.key===','||e.key==='.'){kpTouche(',');e.preventDefault();return}if(e.key==='Backspace'){kpTouche('⌫');e.preventDefault();return}if(e.key==='Enter'){kpOk();e.preventDefault();return}if(e.key==='Escape'){KP=null;clavier();return}}
 if(OV&&e.key==='Escape'){if(SH!=null)fermerFeuille();else if(ENVO){ENVO=false;var w=$('.vdv-shw',OV);if(w)w.remove()}else fermer()}});
addEventListener('resize',function(){if(OV)requestAnimationFrame(ajuster)});
/* ---------- PDF ---------- */
function charger(src){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){ko(new Error('Chargement impossible : '+src))};document.head.appendChild(s)})}
function b64(buf){var b=new Uint8Array(buf),s='',n=0x8000;for(var i=0;i<b.length;i+=n)s+=String.fromCharCode.apply(null,b.subarray(i,i+n));return btoa(s)}
var POL=null;
/* la police de l'appli doit être prête avant d'écrire les textes des dessins */
function policeEcran(){try{return Promise.all(['300','500','600'].map(function(w){return document.fonts.load(w+' 20px Geist','Aa0,9 m²')})).catch(function(){})}catch(e){return Promise.resolve()}}
function polices(){if(POL)return Promise.resolve(POL);return Promise.all(['300','500','600'].map(function(w){return fetch('../fonts/pdf/Geist-'+w+'.ttf').then(function(r){if(!r.ok)throw new Error('police');return r.arrayBuffer()}).then(b64)})).then(function(A){POL=A;return A})}
/* un dessin SVG → image PNG pour le PDF */
/* 4/12 : les textes du dessin sont réécrits sur l'image par le PDF lui-même (Safari les perdait en passant le SVG en image) */
function sansTextes(svg){return svg.replace(/<text\b[\s\S]*?<\/text>/g,'')}
function ecrire(x,v,k){var L=v.lab||[];if(!L.length)return;x.save();L.forEach(function(l){var m=l.m;x.setTransform(k*m[0],k*m[1],k*m[2],k*m[3],k*(m[4]-(v.vx||0)),k*(m[5]-(v.vy||0)));
  var wg=+l.g>=650?'600':+l.g<=350?'300':'500';x.font=(l.i?'italic ':'')+wg+' '+l.s+'px Geist, -apple-system, Helvetica, Arial, sans-serif';x.globalAlpha=l.o==null?1:l.o;x.fillStyle=l.f;x.textAlign='center';x.textBaseline='middle';
  /* même largeur que dans l'appli (la police n'est pas tout à fait la même) */
  var w=x.measureText(l.t).width,sc=l.w>0&&w>l.w*1.06?l.w/w:1;if(sc<1){x.save();x.translate(l.x,l.y);x.scale(sc,1);x.fillText(l.t,0,0);x.restore()}else x.fillText(l.t,l.x,l.y)});x.restore()}
function png(v,maxW,bg,clair){return new Promise(function(ok){if(!v||!(v.svg||v.png))return ok(null);var im=new Image();im.onload=function(){try{var r=v.h/v.w,W=Math.min(maxW||1400,2000),H=Math.round(W*r);if(H>2000){H=2000;W=Math.round(H/r)}
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');if(!clair){x.fillStyle=bg||'#fff';x.fillRect(0,0,W,H)}x.drawImage(im,0,0,W,H);if(v.svg)ecrire(x,v,W/v.w);if(bg){/* couverture : le fond blanc du dessin prend la couleur de la page */var px=x.getImageData(0,0,W,H),d=px.data,R=parseInt(bg.slice(1,3),16),G=parseInt(bg.slice(3,5),16),B=parseInt(bg.slice(5,7),16);for(var i=0;i<d.length;i+=4){var m=Math.min(d[i],d[i+1],d[i+2]);if(m>238){var k=(m-238)/17;d[i]=Math.round(d[i]*(1-k)+R*k);d[i+1]=Math.round(d[i+1]*(1-k)+G*k);d[i+2]=Math.round(d[i+2]*(1-k)+B*k)}}x.putImageData(px,0,0)}ok({d:clair?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.9),w:W,h:H})}catch(e){ok(null)}};im.onerror=function(){ok(null)};im.src=!v.svg?v.png:v.lab&&v.lab.length?svgV({svg:sansTextes(v.svg)}):svgV(v)})}
function telecharger(){if(PRET){var p=PRET;PRET=null;enregistrer(p.b,p.n);return}if(PDFV||!D)return;PDFV=true;dessiner();
 var go=function(){return Promise.all([window.jspdf?0:charger('../lib/jspdf-4.2.1/jspdf.umd.min.js'),window.PDFDEVIS?0:charger('vue-devis-pdf.js?v=3'),polices(),policeEcran()]).then(function(){
   return new Promise(function(ok){planVues(ok)})}).then(function(V){var L=V||[];var v3=L.filter(function(v){return v.k==='3d'})[0];return Promise.all(L.map(function(v){return png(v,v.k==='3d'?1800:1300)}).concat([png(v3,1800,'#F2F2F2')])).then(function(I){var g=I.pop();return L.map(function(v,i){return {k:v.k,t:v.t,s:v.s,img:I[i],imgG:v===v3?g:null}}).filter(function(x){return x.img})})})
  .then(function(I){var doc=window.PDFDEVIS(D,MODE,I,POL),cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'client',nom=(MODE==='art'?'Detail-complet-':'Proposition-')+cn.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.pdf';
   var blob=doc.output('blob');enregistrer(blob,nom)})};
 go().catch(function(e){console.error('PDF',e);toast('Le PDF n\'a pas pu être préparé. Réessayez.')}).then(function(){PDFV=false;if(OV){var y=SH;dessiner();if(y!=null)feuille(y)}})}
/* iPhone : la feuille de partage (Enregistrer dans Fichiers, Mail, WhatsApp…). Si Safari la refuse parce que la préparation a pris
   du temps, le bouton devient « Enregistrer le PDF » : un toucher de plus et elle s'ouvre. Ailleurs : téléchargement classique. */
var PRET=null;
function enregistrer(blob,nom){var f=null;try{f=new File([blob],nom,{type:'application/pdf'})}catch(e){}
 var mobile=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 if(f&&mobile&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:nom}).then(function(){PRET=null},function(e){if(e&&e.name==='AbortError'){PRET=null;return}PRET={b:blob,n:nom};if(OV){var b=$('[data-vdv="pdf"]',OV);if(b){b.classList.add('pret');b.setAttribute('aria-label','Enregistrer le PDF')}}toast('Le PDF est prêt : touchez encore le rond')});return}
 var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},60000);PRET=null;toast('PDF enregistré')}
window.PCVueDevis={ouvrir:ouvrir,ouvrirLien:ouvrirLien,fermer:fermer,eur:eur,nb:nb,q:q,jours:jours,dateFr:dateFr,legende:function(k,d){var o=D;D=d||D;var r=legende(k);D=o;return r},cles:function(d){var o=D;D=d||D;var r=cles();D=o;return r}};
})();
