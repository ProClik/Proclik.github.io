/* Produits de l'Espace (demande de Cyril, 02/11) : tous les produits et prestations de l'artisan, au même endroit.
   - Une icône par produit (vis, BA13, ossature, laine, outils…) choisie en premier : une recherche, puis les icônes habituelles.
     Elle sert d'aide visuelle et range les produits par famille (liste des fournitures, lignes du pré-devis).
   - Produit : désignation, prix HT, unité (u, m², ml…). Prestation : un ouvrage tout compris, ex. « Pose cloison simple peau… 50 €/m² ».
   - Une seule base, partagée avec « + Ajouter une ligne » du pré-devis : pc-base1 = [{c,d,u,p,t}] plus des champs facultatifs
     i (icône), k ('produit' ou 'prestation'), f (famille), x (détail d'une prestation).
   - window.PCPROD pour les autres écrans : icone(i), liste(), chercher(texte), ajouter(p), creer(nom, rappel), famille(p).
   Démo : gardé sur l'appareil. Avec Cliky, un produit créé part aussi vers la base de Cliky (vérifié par ProClik). */
(function(){
"use strict";
var X=window.PCX;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=X&&X.esc||function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var lsG=function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
var lsS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var prix=function(n){var s=(Math.round((+n||0)*100)/100).toFixed(2).split('.');return s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+s[1]+' €'};
var num=function(s){var n=parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'));return isFinite(n)?Math.round(n*100)/100:0};
var sansAcc=function(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')};

/* ---------- les icônes (même trait que le menu de l'Espace) ---------- */
var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
/* clé : [nom affiché, dessin, famille proposée, mots pour la recherche] */
var ICO={
 ba13:['Plaque BA13','<rect x="5" y="3" width="11" height="17" rx="1"/><path d="M8 3v17"/><path d="M16 6l3 1v14l-11-1"/>','Plaques et cloisons','placo plaque platre ba13 hydro phonique'],
 ossature:['Ossature','<path d="M5 3v18M5 3h4v18H5"/><path d="M15 3v18M15 3h4v18h-4"/><path d="M9 8h6M9 16h6"/>','Ossature','rail montant m48 r48 fourrure f47 metal'],
 laine:['Laine','<path d="M3 7q3-3 6 0t6 0 6 0"/><path d="M3 12q3-3 6 0t6 0 6 0"/><path d="M3 17q3-3 6 0t6 0 6 0"/>','Isolation','laine isolant verre roche isolation'],
 polystyrene:['Isolant rigide','<rect x="3" y="6" width="18" height="12" rx="1.5"/><circle cx="8" cy="10" r="1"/><circle cx="14" cy="9.5" r="1"/><circle cx="11" cy="14" r="1"/><circle cx="17" cy="14" r="1"/>','Isolation','polystyrene pse panneau rigide xps'],
 vis:['Vis','<path d="M12 2v3"/><path d="M8 5h8l-1 3H9z"/><path d="M10 8v9l2 4 2-4V8"/><path d="M10 11l4-1M10 14l4-1"/>','Visserie et fixations','vis ttpc visserie'],
 cheville:['Cheville','<path d="M6 9h10l3 3-3 3H6z"/><path d="M9 9v6M12 9v6"/><path d="M2 12h4"/>','Visserie et fixations','cheville fixation pointe pulsa clou'],
 enduit:['Enduit','<path d="M5 8h14l-1.5 12h-11z"/><path d="M5 8c0-2.2 3.1-4 7-4s7 1.8 7 4"/><path d="M9 12h6"/>','Enduits et bandes','enduit seau sac platre joint mortier colle'],
 bande:['Bande','<circle cx="10" cy="12" r="6"/><circle cx="10" cy="12" r="2"/><path d="M10 18h10"/>','Enduits et bandes','bande joint papier armee angle rouleau'],
 cartouche:['Mastic','<rect x="4" y="9" width="12" height="6" rx="1.5"/><path d="M16 11h3l2 1-2 1h-3"/><path d="M2 12h2"/>','Enduits et bandes','mastic silicone acrylique cartouche colle'],
 fenetre:['Fenêtre','<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M4 12h16"/>','Menuiserie','fenetre pvc alu vitrage baie volet'],
 porte:['Porte','<path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17"/><path d="M3 21h18"/><circle cx="15" cy="12" r="1"/>','Menuiserie','porte bloc-porte huisserie bati'],
 bois:['Bois','<path d="M3 8h18v8H3z"/><path d="M7 11h6M10 14h7"/><circle cx="17" cy="10.5" r="1"/>','Menuiserie','bois tasseau planche chevron osb plinthe'],
 carrelage:['Carrelage','<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 12h18M12 3v18"/>','Sols','carrelage faience gres sol mur'],
 parquet:['Parquet','<path d="M3 5h18v14H3z"/><path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M7 14.3V19"/>','Sols','parquet stratifie sol lame plinthe'],
 peinture:['Peinture','<rect x="4" y="3" width="14" height="6" rx="1.5"/><path d="M18 6h2v5h-8v3"/><rect x="10.5" y="14" width="3" height="7" rx="1"/>','Peinture','peinture rouleau sous-couche'],
 elec:['Électricité','<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>','Électricité','electricite prise interrupteur cable gaine spot'],
 eau:['Plomberie','<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>','Plomberie','plomberie eau tuyau cuivre per evacuation'],
 outils:['Outils','<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5l3-3a4 4 0 0 1-3 3z"/>','Outillage','outil outillage cle marteau disque lame'],
 casque:['Main-d\'œuvre','<path d="M4 16a8 8 0 0 1 16 0"/><path d="M3 16h18v2H3z"/><path d="M10 8V5h4v3"/>','Main-d\'œuvre','main oeuvre heure pose ouvrier casque prestation'],
 camion:['Livraison','<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>','Divers','livraison transport camion trajet'],
 benne:['Déchets','<path d="M3 9h18l-2 10H5z"/><path d="M8 9l1-4h6l1 4"/>','Divers','dechets benne evacuation gravats nettoyage'],
 protection:['Protection','<path d="M12 3l7 3v6c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9V6z"/><path d="M9 12l2 2 4-4"/>','Divers','protection bache nettoyage film'],
 colis:['Autre','<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>','Divers','autre divers produit carton']};
var ORDRE=Object.keys(ICO);
var FAV0=['ba13','vis','ossature','laine','enduit','outils'];
var FAMS=['Plaques et cloisons','Ossature','Isolation','Visserie et fixations','Enduits et bandes','Menuiserie','Sols','Peinture','Électricité','Plomberie','Outillage','Main-d\'œuvre','Divers'];
/* anciennes familles de la base du pré-devis → familles et icônes d'ici */
var TF={'Plâtrerie':['Plaques et cloisons','ba13'],'Menuiserie':['Menuiserie','fenetre'],'Main-d\'œuvre':['Main-d\'œuvre','casque'],'Sols':['Sols','parquet'],'Divers':['Divers','protection']};
function icone(i){var x=ICO[i];return x?I(x[1]):''}
function famille(p){return p&&(p.f||(TF[p.t]||[])[0]||p.t)||'Divers'}
function icoDe(p){return p&&(p.i||(TF[p.t]||[])[1])||''}
function genre(p){return p&&(p.k||(TF[p.t]&&!p.f?'prestation':'produit'))}

/* ---------- la base (la même que « + Ajouter une ligne » du pré-devis) ---------- */
var EX=[{c:'EX-BA13',d:'Plaque BA13 standard 120 × 250',u:'u',p:7.9,i:'ba13',k:'produit',f:'Plaques et cloisons',ex:1},
 {c:'EX-BA13H',d:'Plaque BA13 hydro 120 × 250',u:'u',p:11.4,i:'ba13',k:'produit',f:'Plaques et cloisons',ex:1},
 {c:'EX-M48',d:'Montant M48 · 3 m',u:'u',p:4.2,i:'ossature',k:'produit',f:'Ossature',ex:1},
 {c:'EX-R48',d:'Rail R48 · 3 m',u:'u',p:3.6,i:'ossature',k:'produit',f:'Ossature',ex:1},
 {c:'EX-L45',d:'Laine minérale 45 mm',u:'m²',cond:'rouleau de 7,2 m²',p:4.1,i:'laine',k:'produit',f:'Isolation',ex:1},
 {c:'EX-TTPC',d:'Vis TTPC 25 · boîte de 1 000',u:'boîte',p:14.9,i:'vis',k:'produit',f:'Visserie et fixations',ex:1},
 {c:'EX-BJ',d:'Bande à joint · rouleau 150 m',u:'rouleau',p:6.5,i:'bande',k:'produit',f:'Enduits et bandes',ex:1},
 {c:'EX-EJ',d:'Enduit à joint · sac de 25 kg',u:'sac',p:19.8,i:'enduit',k:'produit',f:'Enduits et bandes',ex:1},
 {c:'EX-CLO',d:'Pose cloison simple peau',x:'Laine 45 mm, montant 48 accolé, hauteur 2,50 m',u:'m²',p:50,i:'casque',k:'prestation',f:'Plaques et cloisons',ex:1}];
function lire(){var b=lsG('pc-base1',null);if(Array.isArray(b))return b.filter(function(p){return p&&typeof p==='object'});try{if(X&&typeof X.base==='function'){var z=X.base();if(Array.isArray(z))return z}}catch(e){}return []}
function liste(){var b=lire(),vu={};if(window.PCSANSDEMO)return b;b.forEach(function(p){vu[sansAcc(p.d)]=1});return b.concat(EX.filter(function(p){return !vu[sansAcc(p.d)]&&!lsG('pc-prod-ex-'+p.c,0)}))}
function usages(){var u=lsG('pc-base-usage',{})||{};return typeof u==='object'?u:{}}
function usagesLe(){var u=lsG('pc-use-le',{})||{};return typeof u==='object'?u:{}}
function chercher(t){var q=sansAcc(t).trim(),U=usages(),L=liste();
 if(q)L=L.filter(function(p){return sansAcc(p.d+' '+(p.x||'')+' '+famille(p)+' '+(ICO[icoDe(p)]||[''])[0]+' '+(ICO[icoDe(p)]||['','','',''])[3]).indexOf(q)>=0});
 return L.sort(function(a,b){return (U[b.c]||0)-(U[a.c]||0)||(a.ex?1:0)-(b.ex?1:0)||String(a.d||'').localeCompare(String(b.d||''),'fr')})}
function enregistrer(p){var b=lire();if(!b.length&&!lsG('pc-base1',null)){try{if(X&&typeof X.base==='function')b=(X.base()||[]).slice()}catch(e){}}
 var i=-1;b.forEach(function(x,k){if(x.c===p.c)i=k});if(i>=0)b[i]=p;else b.push(p);lsS('pc-base1',b);return p}
function ajouter(p){p=p||{};if(!p.c)p.c='P'+Date.now().toString(36);delete p.ex;
 if(X&&typeof X.ajoutBase==='function'&&!lire().some(function(x){return x.c===p.c})){try{X.ajoutBase(p);if(lire().some(function(x){return x.c===p.c}))return p}catch(e){}}
 return enregistrer(p)}
/* 1/1 Cyril : supprimer = rangé dans « Supprimés » (jamais effacé tout seul), on peut le remettre ; dupliquer = copie à modifier */
function supprimes(){var s=lsG('pc-base1-sup',[]);return Array.isArray(s)?s:[]}
function mettreDeCote(c){var x=liste().filter(function(p){return p.c===c})[0];if(!x)return;var s=supprimes().filter(function(e){return e.p&&e.p.c!==c});s.unshift({p:JSON.parse(JSON.stringify(x)),le:new Date().toISOString()});lsS('pc-base1-sup',s);retirer(c)}
function remettre(c){var s=supprimes(),e=s.filter(function(e){return e.p&&e.p.c===c})[0];if(!e)return;lsS('pc-base1-sup',s.filter(function(x){return x!==e}));
 if(EX.some(function(p){return p.c===c})&&e.p.ex){try{localStorage.removeItem('pc-prod-ex-'+c)}catch(_){}return}var p=e.p;delete p.ex;enregistrer(p)}
function dupliquer(c){var x=liste().filter(function(p){return p.c===c})[0];if(!x)return null;var p=JSON.parse(JSON.stringify(x));delete p.ex;p.c='P'+Date.now().toString(36);p.d=(x.d||'')+' (copie)';return ajouter(p)}
function retirer(c){var x=EX.filter(function(p){return p.c===c})[0];if(x){lsS('pc-prod-ex-'+c,1)}lsS('pc-base1',lire().filter(function(p){return p.c!==c}))}
function favoris(){var n={};liste().forEach(function(p){var i=icoDe(p);if(i)n[i]=(n[i]||0)+(p.ex?0.5:1)});
 var L=Object.keys(n).sort(function(a,b){return n[b]-n[a]});FAV0.forEach(function(i){if(L.indexOf(i)<0)L.push(i)});return L.slice(0,6)}
var CLIKY=!!(window.PCOPT&&PCOPT.cliky); /* Option Cliky prise (PCOPT) */

/* ---------- l'écran ---------- */
var IC={plus:I('<path d="M12 5v14M5 12h14"/>'),cherche:I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
 prod:I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
 presta:I('<path d="M4 20h4l11-11-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 cliky:'<svg viewBox="0 0 100 100" aria-hidden="true" viewBox="22 22 56 56"><path fill="var(--pc-logo,#48627d)" fill-rule="evenodd" stroke="none" d="M24.50 50.00A25.50 25.50 0 1 1 75.50 50.00A25.50 25.50 0 1 1 24.50 50.00ZM31.15 50.00A18.85 18.85 0 1 0 68.85 50.00A18.85 18.85 0 1 0 31.15 50.00Z"/><circle cx="50" cy="50.00" r="7.39" fill="var(--pc-logo,#48627d)" stroke="none"/></svg>',
 cle:I('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>')};
IC.doc=I('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>');
var seg=lsG('pc-prod-seg','produit'),q='';if(seg==='prestation')seg='produit';

/* ---------- la base de Cliky en direct (17/11, Cyril) : les articles que Cliky utilise, prix modifiables ----------
   GET /espace/base → articles {c, d, cond, pc (prix du conditionnement), pu, u, f (famille), k, modifie, ajoute, provisoire}.
   Un prix changé ici est gardé par le service (à part de la base commune) : Cliky et « Recalculer » le prennent. */
var BC0=lsG('pc-cliky-base',null),BC={etat:'',articles:BC0&&BC0.articles||null,source:BC0&&BC0.source||'',n:BC0&&BC0.n||0,ouv:{}},qc='',FB={};
function enDirect(){return document.documentElement.classList.contains('pcvrai')&&!!(window.PCV&&PCV.api)}
function majBC(x){BC.articles=x.articles||[];BC.source=x.source||'';BC.n=x.nb_modifies||0;lsS('pc-cliky-base',{articles:BC.articles,source:BC.source,n:BC.n})}
function chargerBC(force){if(!enDirect()||BC.etat==='charge'||(BC.etat==='ok'&&!force))return;BC.etat='charge';
 PCV.api('/espace/base').then(function(x){majBC(x);BC.etat='ok';if(seg==='cliky')vue()},function(e){BC.etat='err';BC.err=e.message;if(seg==='cliky')vue()})}
function parCond(a){var c=(typeof a.cond==='string'?a.cond:'').split(/ de | \(/)[0].trim();return c||(typeof a.u==='string'&&a.u)||'u'}
function prixU(n){return (+n||0).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:4})+' €'}
function sourceBC(){var s=BC.source||'',m=/—\s*([^(,]+)/.exec(s),d=/relevé du ([\d/]+)/.exec(s),t=m?m[1].trim().toLowerCase():'';
 return t?'Prix de votre fournisseur ('+t.charAt(0).toUpperCase()+t.slice(1)+(d?', relevés le '+d[1]:'')+').':''}
function ligneBC(a){return '<button class="cf-li pr-li bc-li" type="button" data-bc="'+esc(a.c)+'"><span class="tx"><b>'+esc(a.d)+'</b><small>'+esc(a.cond)+(nomFourA(a)?' · '+esc(nomFourA(a)):'')+
  (a.modifie?' · <em class="bc-m">votre prix</em>':a.ajoute?' · <em class="bc-m">ajouté par vous</em>':a.provisoire?' · <em class="bc-p">prix provisoire</em>':'')+'</small></span><span class="cf-m"><b>'+prix(a.pc)+'</b><small>/ '+esc(parCond(a))+'</small>'+(mesBC(a)?'<small class="bc-mes">'+mesBC(a)+'</small>':'')+'</span></button>'}
/* Le prix au m², au ml, au kg ou à la pièce sous le prix du conditionnement (Cyril 26/11) : « plaque (3 m²) » → 3,16 € / m² */
function mesBC(a){var c=String(a.cond||'').trim(),m;if(/^(m²|ml|m|m³|u|kg|h|forfait|unité)$/i.test(c)||!(a.pc>0))return '';
 m=/(\d+(?:[.,]\d+)?)\s*(m²|m³|kg|m)(?![a-zà-ÿ²³])/i.exec(c);var n,u;if(m){n=+m[1].replace(',','.');u=m[2]==='m'?'ml':m[2]}
 else{m=/^(?:boîte|pack|lot|sachet|paquet|carton) de (\d+)\s*$/i.exec(c);if(m){n=+m[1];u='pièce'}}
 return n>1||n>0&&n!==1&&u!=='pièce'?'soit '+prixU(Math.round(a.pc/n*1000)/1000)+' / '+u:''}
/* ---------- Mes fournisseurs (17/11, Cyril) : une carte par fournisseur, on y glisse ses documents ---------- */
var FO=lsG('pc-cliky-four',null),FOe='',LF='',LC='';
function chargerFO(force){if(!enDirect()||FOe==='charge'||(FOe==='ok'&&!force))return;FOe='charge';
 PCV.api('/espace/fournisseurs').then(function(x){FO=x.fournisseurs||[];lsS('pc-cliky-four',FO);FOe='ok';if(seg==='cliky')vue()},function(){FOe='err'})}
function fourDe(id){return (FO||[]).filter(function(f){return f.id===id})[0]}
/* 3/12 (Cyril : « bien mettre sur le produit de chez quel fournisseur il vient, en petit ») */
function nomFourA(a){var f=a&&a.four?fourDe(a.four):null;return f?f.nom:''}
function normF(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function fourNom(n){var b=normF(n);if(!b)return null;return (FO||[]).filter(function(f){var a=normF(f.nom);return a&&(a===b||b.indexOf(a+' ')===0||a.indexOf(b+' ')===0)})[0]||null}
/* le fournisseur du document lu : celui choisi, sinon celui de la liste qui porte ce nom, sinon il est ajouté à « Mes fournisseurs » */
function fourPour(){if(LU&&LU.fournisseur&&fourDe(LU.fournisseur))return Promise.resolve(LU.fournisseur);
 var nom=String(((LU&&LU.document)||{}).fournisseur||LF||'').trim();if(!nom)return Promise.resolve('');var f=fourNom(nom);if(f)return Promise.resolve(f.id);
 return PCV.api('/espace/fournisseurs',{method:'POST',body:{ajout:{nom:nom.slice(0,40)}}}).then(function(x){FO=x.fournisseurs||FO;lsS('pc-cliky-four',FO);var g=fourNom(nom);return g?g.id:''},function(){return ''})}
function vueFO(){if(!FO)return '';
 return '<div class="sec-h bc-fh"><h2>Mes fournisseurs</h2><span>'+FO.length+'</span></div><div class="bc-fos">'+FO.map(function(f){
  return '<div class="card bc-fo"><button type="button" class="bc-fot" data-bcfo="'+esc(f.id)+'"><b>'+esc(f.nom)+'</b><small>'+(f.habituel?'<em class="bc-m">votre fournisseur habituel</em> · ':'')+f.n+' article'+(f.n>1?'s':'')+(f.adresse?' · '+esc(f.adresse):'')+'</small></button>'+
   '<button class="btn sm bc-aj" type="button" data-bclire="'+esc(f.id)+'">'+IC.doc+'<span>Déposer un tarif, un devis ou une facture</span></button></div>'}).join('')+
  '<button class="btn sm bc-aj bc-fonew" type="button" data-bcfonew>'+IC.plus+'<span>Ajouter un fournisseur</span></button></div>'}
function corpsFO(f){f=f||{};var m=f.relance_mois==null?6:f.relance_mois;
 return '<div class="cf-form pr-form bc-foform"><label>Nom du fournisseur<input id="fo-n" autocomplete="off" placeholder="Ex. : Point P Grenoble" value="'+esc(f.nom||'')+'"'+(f.id==='base'?'':'')+'></label>'+
  '<label>Son e-mail <small>pour lui demander son tarif à jour</small><input id="fo-e" type="email" autocomplete="off" placeholder="agence@fournisseur.fr" value="'+esc(f.email||'')+'"></label>'+
  '<label>Adresse du comptoir <small>pour calculer le vrai détour quand vous y passez avant le chantier</small><input id="fo-a" autocomplete="off" placeholder="N°, rue, code postal, commune" value="'+esc(f.adresse||'')+'"></label>'+
  '<p class="bc-lab">Lui redemander son tarif</p><div class="pr-u" role="group" aria-label="Relance">'+[[3,'tous les 3 mois'],[6,'tous les 6 mois'],[12,'tous les ans'],[0,'jamais']].map(function(x){return '<button type="button" data-forel="'+x[0]+'" aria-pressed="'+(m===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'+
  '<div class="dp-opt">'+(window.PCTAG?PCTAG('cliky'):'')+'La relance partira de l\'adresse de Cliky dès qu\'elle sera ouverte : vous la validerez la première fois.</div></div>'}
var FOF={};
/* 8/12 Cyril : toutes les fenêtres en tuiles, rien ne défile (SE compris) : mêmes champs et mêmes boutons, en tuiles */
function rfT(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
function corpsFO2(f){f=f||{};var m=FOF.rel!=null?FOF.rel:6;
 return '<div class="iv-fm bc-foform"><div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Nom du fournisseur</small><input id="fo-n" autocomplete="off" placeholder="Ex. : Point P" value="'+esc(f.nom||'')+'"></label>'+
  '<label class="rs-t iv-in"><small>Son e-mail (tarif à jour)</small><input id="fo-e" type="email" autocomplete="off" autocapitalize="off" placeholder="agence@…" value="'+esc(f.email||'')+'"></label></div>'+
  '<label class="rs-t iv-in"><small>Adresse du comptoir (pour le vrai détour)</small><input id="fo-a" autocomplete="off" placeholder="N°, rue, code postal, commune" value="'+esc(f.adresse||'')+'"></label>'+
  '<div class="iv-4 rs-q fo-rel" role="group" aria-label="Lui redemander ses prix à jour"><p class="fo-relt"><b>Lui redemander ses prix à jour</b><small>Cliky lui écrit par e-mail, vous validez le 1er envoi</small></p>'+[[3,'Tous les','3 mois'],[6,'Tous les','6 mois'],[12,'Une fois','par an'],[0,'Ne pas','relancer']].map(function(x){return '<button type="button" class="rs-t" role="radio" data-forel="'+x[0]+'" aria-checked="'+(m===x[0])+'"><small>'+x[1]+'</small><b>'+x[2]+'</b></button>'}).join('')+'</div></div>'}
function ouvrirFO(id){var f=id?fourDe(id):null;FOF={id:id||'',rel:f?f.relance_mois:6};
 X.xopen(f?f.nom:'Ajouter un fournisseur',f?(f.n+' article'+(f.n>1?'s':'')+(f.habituel?' · fournisseur habituel':'')):'Vous y glisserez ensuite ses tarifs et factures',rfT()?corpsFO2(f):corpsFO(f),
  (f&&!f.habituel?'<button class="btn" data-fohab="'+esc(f.id)+'">Mon habituel</button>':f&&f.id!=='base'&&!f.n?'<button class="btn" data-fosup="'+esc(f.id)+'">Retirer</button>':'<button class="btn" data-xclose>Annuler</button>')+'<button class="btn go" data-fook>Enregistrer</button>')}
function envoyerFO(corps,msg){$$('[data-fook],[data-fohab],[data-fosup]').forEach(function(x){x.disabled=true});
 PCV.api('/espace/fournisseurs',{method:'POST',body:corps}).then(function(x){FO=x.fournisseurs||[];lsS('pc-cliky-four',FO);X.xclose();vue();X.toast(msg[0],msg[1])},
  function(e){$$('[data-fook],[data-fohab],[data-fosup]').forEach(function(x){x.disabled=false});X.toast('Pas enregistré',e.message)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bcfo],[data-bcfonew],[data-forel],[data-fook],[data-fohab],[data-fosup]');if(!b||!X)return;var a=function(n){return b.getAttribute(n)};
 if(b.hasAttribute('data-bcfo'))ouvrirFO(a('data-bcfo'));
 else if(b.hasAttribute('data-bcfonew'))ouvrirFO('');
 else if(b.hasAttribute('data-forel')){FOF.rel=+a('data-forel');$$('[data-forel]').forEach(function(x){x.setAttribute(x.getAttribute('role')==='radio'?'aria-checked':'aria-pressed',String(x===b))})}
 else if(b.hasAttribute('data-fohab'))envoyerFO({id:a('data-fohab'),habituel:true},['Fournisseur habituel changé','Cliky prend ses prix d\'abord.']);
 else if(b.hasAttribute('data-fosup'))envoyerFO({id:a('data-fosup'),supprimer:true},['Fournisseur retiré','']);
 else{var n=(($('#fo-n')||{}).value||'').trim(),m=(($('#fo-e')||{}).value||'').trim(),ad=(($('#fo-a')||{}).value||'').trim();if(!n){X.toast('Il manque le nom','Le nom du fournisseur.');return}
  envoyerFO(FOF.id?{id:FOF.id,modif:{nom:n,email:m,adresse:ad,relance_mois:FOF.rel}}:{ajout:{nom:n,email:m,adresse:ad,relance_mois:FOF.rel}},[FOF.id?'Fournisseur enregistré':'Fournisseur ajouté',FOF.id?'':'Glissez-y ses tarifs et factures : Cliky les lit.'])}});
function vueBC(){var A=BC.articles;chargerFO();
 if(!A)return '<p class="hint">'+(BC.etat==='err'?esc(BC.err||'Base indisponible pour l\'instant.')+' <button class="lnk" type="button" data-bcre>Réessayer</button>':'Chargement de la base de Cliky…')+'</p>';
 var t=sansAcc(qc).trim(),L=t?A.filter(function(a){return sansAcc(a.d+' '+a.f+' '+a.c+' '+a.cond).indexOf(t)>=0}):A;
 var h='<div class="card pr-info"><span class="pr-ci">'+IC.cliky+'</span><div><b>'+A.length+' articles que Cliky utilise pour vos pré-devis</b><p>'+esc(sourceBC())+' Touchez un article pour mettre votre prix : Cliky le prend dès le prochain pré-devis, et « Recalculer » aussi.</p>'+
  (BC.n?'<p class="bc-n">'+BC.n+' changement'+(BC.n>1?'s':'')+' de votre part</p>':'')+'</div></div>'+
  vueFO()+
  '<div class="sec-h bc-fh"><h2>Tous les articles</h2><span>'+A.length+'</span></div>'+
  '<label class="pr-q">'+IC.cherche+'<input id="pr-qc" type="search" autocomplete="off" placeholder="Chercher : BA13, vis, laine, porte…" value="'+esc(qc)+'"></label>'+
  '<div class="bc-acts"><button class="btn sm bc-aj" type="button" data-bcnew>'+IC.plus+'<span>Ajouter un article</span></button></div>';
 if(!L.length)return h+'<p class="hint">Rien pour « '+esc(qc)+' ». <button class="lnk" type="button" data-bcnew>L\'ajouter</button></p>';
 var G=[],ix={};L.forEach(function(a){if(!(a.f in ix)){ix[a.f]=G.length;G.push({f:a.f,L:[]})}G[ix[a.f]].L.push(a)});
 G.forEach(function(g){var o=t||BC.ouv[g.f];
  h+='<details class="bc-fam" data-bcf="'+esc(g.f)+'"'+(o?' open':'')+'><summary><span>'+esc(g.f)+'</span><i>'+g.L.length+'</i></summary><div class="card lst cf-l">'+g.L.map(ligneBC).join('')+'</div></details>'});
 return h+(BC.etat==='err'?'<p class="hint">Hors ligne : liste gardée sur l\'appareil.</p>':'')}
function formBC(c){var a=(BC.articles||[]).filter(function(x){return x.c===c})[0];if(!a||!X)return;
 var h='<div class="cf-form pr-form"><p class="bc-d"><b>'+esc(a.d)+'</b><small>'+esc(a.f)+' · vendu par '+esc(a.cond)+'</small></p>'+
  '<div class="pr-pu"><label>Votre prix HT<input id="bc-p" inputmode="decimal" autocomplete="off" value="'+String(a.pc).replace('.',',')+'"></label><span class="pr-par">par '+esc(parCond(a))+'</span></div>'+
  (a.pu&&Math.abs(a.pu-a.pc)>0.001&&a.u?'<p class="hint">Prix actuel : '+prixU(a.pu)+' par '+esc(a.u)+'. Le prix par '+esc(a.u)+' suivra le vôtre.</p>':'')+
  (a.provisoire&&!a.modifie?'<p class="hint">Prix provisoire : mettez le vôtre, Cliky s\'en servira.</p>':'')+
  '<div class="dp-opt">'+(window.PCTAG?PCTAG('cliky'):'')+'Compte pour vos prochains pré-devis et pour « Recalculer ». Les devis déjà faits ne changent pas.</div></div>';
 if(rfT())h='<div class="rf-xhd" hidden data-k="'+esc(a.modifie?'Votre prix':'Prix de la base')+'" data-n="'+esc(String((+a.pc).toFixed(2)).replace('.',',')+' €')+'" data-u="HT" data-s="'+esc('par '+parCond(a)+(a.provisoire&&!a.modifie?' · provisoire':''))+'"></div>'+
  '<div class="iv-fm"><div class="rs-t rs-b iv-nb"><b>'+esc(a.d)+'</b><small>'+esc(a.f)+' · vendu par '+esc(a.cond)+'</small></div>'+
  '<label class="rs-t iv-in"><small>Votre prix HT, par '+esc(parCond(a))+'</small><input id="bc-p" inputmode="decimal" autocomplete="off" value="'+String(a.pc).replace('.',',')+'"><small>Pour vos prochains pré-devis et « Recalculer »</small></label></div>';
 X.xopen('Votre prix',a.ajoute?'Article ajouté par vous':'Base de Cliky',h,
  (a.modifie?'<button class="btn" data-bcori="'+esc(c)+'">Prix d\'origine</button>':a.ajoute?'<button class="btn" data-bcsup="'+esc(c)+'">Retirer</button>':'<button class="btn" data-xclose>Annuler</button>')+'<button class="btn go" data-bcok="'+esc(c)+'">Enregistrer</button>')}
var CONDS=['unité','m²','ml','boîte de 100','paquet de 10','rouleau de 150 m','sac de 25 kg'];
function corpsAjBC(){var f=[];(BC.articles||[]).forEach(function(a){if(f.indexOf(a.f)<0&&a.k==='produit')f.push(a.f)});if(f.indexOf('Ajoutés par vous')<0)f.push('Ajoutés par vous');
 if(rfT())return '<div class="iv-fm bc-form"><label class="rs-t iv-in"><small>Nom de l\'article</small><input id="bc-d" autocomplete="off" placeholder="Ex. : Cornière d\'angle alu 3 m" value="'+esc(FB.d||'')+'"></label>'+
  '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Vendu par</small><input id="bc-c" list="bc-cl" autocomplete="off" placeholder="unité, m², boîte de 100…" value="'+esc(FB.c||'unité')+'"><datalist id="bc-cl">'+CONDS.map(function(u){return '<option value="'+esc(u)+'">'}).join('')+'</datalist></label>'+
  '<label class="rs-t iv-in"><small>Prix HT</small><input id="bc-p" inputmode="decimal" autocomplete="off" placeholder="0,00" value="'+esc(FB.p||'')+'"></label></div>'+
  '<label class="rs-t iv-in"><small>Famille</small><select id="bc-f">'+f.map(function(x){return '<option'+(x===(FB.f||'Ajoutés par vous')?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label></div>';
 return '<div class="cf-form pr-form bc-form"><label>Nom de l\'article<input id="bc-d" autocomplete="off" placeholder="Ex. : Cornière d\'angle alu 3 m" value="'+esc(FB.d||'')+'"></label>'+
  '<label>Vendu par<input id="bc-c" autocomplete="off" placeholder="Ex. : boîte de 100" value="'+esc(FB.c||'unité')+'"></label>'+
  '<div class="pr-u" role="group" aria-label="Vendu par">'+CONDS.map(function(u){return '<button type="button" data-bccond="'+esc(u)+'" aria-pressed="'+(FB.c===u)+'">'+esc(u)+'</button>'}).join('')+'</div>'+
  '<div class="pr-pu"><label>Prix HT<input id="bc-p" inputmode="decimal" autocomplete="off" placeholder="0,00" value="'+esc(FB.p||'')+'"></label><span class="pr-par">pour '+esc(FB.c&&FB.c!=='unité'?'1 '+parCond({cond:FB.c}):'1 unité')+'</span></div>'+
  '<label>Famille<select id="bc-f">'+f.map(function(x){return '<option'+(x===(FB.f||'Ajoutés par vous')?' selected':'')+'>'+esc(x)+'</option>'}).join('')+'</select></label>'+
  '<div class="dp-opt">'+(window.PCTAG?PCTAG('cliky'):'')+'Cliky le connaît dès le prochain pré-devis. ProClik le range ensuite dans votre base.</div></div>'}
function lireAjBC(){var g=function(id){var e=$(id);return e?e.value:null};var d=g('#bc-d');if(d!=null)FB.d=d;var c=g('#bc-c');if(c!=null)FB.c=c;var p=g('#bc-p');if(p!=null)FB.p=p;var f=g('#bc-f');if(f!=null)FB.f=f}
function ajBC(nom){FB={d:nom||'',c:'unité'};X.xopen('Ajouter un article','À la base de Cliky',corpsAjBC(),'<button class="btn" data-xclose>Annuler</button><button class="btn go" data-bcaok>Ajouter</button>')}
function uniteDe(c){var m=/de\s+[\d.,]+\s*(m²|m³|ml|kg|m|l)(?![a-z])/i.exec(c);if(m)return m[1];if(/\d/.test(c))return 'pièce';var w=parCond({cond:c});return w==='unité'?'u':w}
function envoyerBC(corps,msg){$$('[data-bcok],[data-bcaok],[data-bcori],[data-bcsup],[data-bcluok]').forEach(function(x){x.disabled=true});
 return PCV.api('/espace/base',{method:'POST',body:corps}).then(function(x){majBC(x);BC.etat='ok';X.xclose();vue();X.toast(msg[0],msg[1])},
  function(e){$$('[data-bcok],[data-bcaok],[data-bcori],[data-bcsup],[data-bcluok]').forEach(function(x){x.disabled=false});X.toast('Pas enregistré',e.message)})}
/* ---------- Cliky lit une facture, un devis ou un bon de livraison du fournisseur (17/11) ---------- */
var LU=null,LO=null;/* LO (3/12, Scanner du chantier) : {contact, ok(LU,montantHT), fini} : Cliky remplit le chantier, l'artisan confirme */
/* 10/12 Cyril : « plusieurs photos pour un document » : les pages suivantes d'un même document (f.__pagesP) partent avec la 1re */
function pagesB64(f){return f&&f.__pagesP?Promise.resolve(f.__pagesP()).then(function(L){return L||[]}):Promise.resolve([])}
function fichierB64(f){return new Promise(function(ok,ko){
 if(f.type==='application/pdf'){if(f.size>3.5*1048576)return ko(new Error('PDF trop lourd (3,5 Mo au plus) : envoyez une photo de chaque page.'));var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=function(){ko(new Error('Fichier illisible'))};return r.readAsDataURL(f)}
 var u=URL.createObjectURL(f),im=new Image();im.onload=function(){var k=Math.min(1,2000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',0.85))};
 im.onerror=function(){ko(new Error('Photo illisible : JPEG, PNG ou PDF'))};im.src=u})}
/* 6/12 (Cyril : « tout contrôler », règle « plusieurs fichiers d'un coup ») : on peut choisir plusieurs documents ; Cliky les lit
   l'un après l'autre (le suivant s'ouvre quand on ferme le précédent). Le champ est dans la page (l'iPhone perd parfois le choix
   d'un champ détaché), et les options d'un ancien Scanner de chantier (LO) ne traînent plus sur un nouveau dépôt. */
var FQ=[],FQn=0,FQobs=null;
/* 10/12 Cyril (« le même appareil que les Photos du chantier, là où on en a besoin ») : déposer un document = l'appareil de l'Espace
   qui reste ouvert (une page à chaque appui, toutes les pages = un seul document lu d'un coup par Cliky) ; « Fichier » en haut
   pour choisir un PDF ou des photos à la place. Sans accès à l'appareil : les fichiers du téléphone, comme avant. */
function deposer(four,contact){LF=four||'';LC=contact||'';LO=null;
 if(window.PCCAMDOC&&PCCAMDOC.ok()&&window.PCFICHIER){var F=[];
  PCCAMDOC.ouvrir({titre:'Document du fournisseur',prise:function(f){F.push(f)},
   fin:function(n){if(!F.length)return;var f=F[0];if(F.length>1){var R=F.slice(1);f.__pagesP=function(){return Promise.all(R.map(fichierB64))};f.__pagesN=F.length}FQ=[];FQn=1;setTimeout(function(){lireDoc(f)},50)},
   fichier:function(b,ferme){PCFICHIER(b,'bc-depot2','image/*,application/pdf',false,true,function(L){ferme();choisis(L)})}});return}
 var inp=document.getElementById('bc-depot');
 if(!inp){inp=document.createElement('input');inp.type='file';inp.id='bc-depot';inp.accept='image/*,application/pdf';inp.multiple=true;inp.setAttribute('aria-hidden','true');inp.tabIndex=-1;inp.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0';document.body.appendChild(inp)}
 inp.onchange=function(){var L=[].slice.call(inp.files||[]);inp.value='';choisis(L)};
 try{inp.value=''}catch(_){}inp.click()}
/* fichiers choisis (un ou plusieurs) : plusieurs photos → un seul document ou plusieurs ? */
function choisis(L){if(!L.length)return;
  var go=function(L){FQ=L.slice(1);FQn=L.length;lireDoc(L[0]);if(FQn>1){var s0=document.getElementById('x-s');if(s0)s0.textContent='Document 1 sur '+FQn}suiteFQ()};
  /* 10/12 (Cyril : « plusieurs photos pour un document ») : plusieurs photos choisies d'un coup = souvent les pages d'une même facture */
  if(L.length>1&&L.length<=10&&L.every(function(f){return /^image\//.test(f.type)})){var fait=0;
   X.xopen(L.length+' photos','Un seul document ou plusieurs ?','<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:14px 0 4px">'+L.map(function(f,i){var u='';try{u=URL.createObjectURL(f)}catch(_){}return '<span style="position:relative;flex:0 0 calc((100% - 20px)/3);max-width:150px;aspect-ratio:3/4;border-radius:14px;overflow:hidden;background:var(--card,#fff);box-shadow:0 1px 3px rgba(0,0,0,.12)"><img alt="Photo '+(i+1)+'" src="'+u+'" style="width:100%;height:100%;object-fit:cover;display:block"><i style="position:absolute;right:6px;bottom:6px;min-width:20px;height:20px;padding:0 5px;box-sizing:border-box;border-radius:10px;background:rgba(28,28,30,.8);color:#fff;font:700 12px/20px inherit;font-style:normal;text-align:center">'+(i+1)+'</i></span>'}).join('')+'</div>'+
    '<p class="hint" style="margin:8px 4px 0;text-align:center">Les pages d\'une même facture, d\'un même devis ou d\'un même bon : Cliky les lit ensemble, comme un seul document.</p>',
    '<button class="btn" id="bc-sep">'+L.length+' documents</button><button class="btn go" id="bc-un">Un seul document</button>',function(){
    document.getElementById('bc-un').addEventListener('click',function(){if(fait)return;fait=1;var f=L[0],R=L.slice(1);f.__pagesP=function(){return Promise.all(R.map(fichierB64))};f.__pagesN=L.length;X.xclose();setTimeout(function(){go([f])},300)});
    document.getElementById('bc-sep').addEventListener('click',function(){if(fait)return;fait=1;X.xclose();setTimeout(function(){go(L)},300)})});return}
  go(L)}
function suiteFQ(){var xs=document.getElementById('xsheet');if(!xs||FQobs)return;
 FQobs=new MutationObserver(function(){if(xs.classList.contains('on'))return;if(!FQ.length){if(ATpuis){ATpuis=0;setTimeout(chRelire,500)}return}var f=FQ.shift(),k=FQn-FQ.length;setTimeout(function(){lireDoc(f);var s=document.getElementById('x-s');if(s)s.textContent='Document '+k+' sur '+FQn}, 350)});
 FQobs.observe(xs,{attributes:true,attributeFilter:['class']})}
/* 8/12 (Cyril : « l'Espace doit fonctionner avec ou sans réseau, les documents sauvegardés ou mis en attente le temps que la connexion revienne ») :
   sans réseau, le document n'est pas perdu. Scanner du chantier (LO.attente) : il est déjà rangé dans le chantier, marqué « à lire ».
   Scanner principal : il est gardé sur l'appareil (IndexedDB pc-attente), avec les suivants. Au retour du réseau, une bulle propose
   de les faire lire ; Cliky n'enregistre rien sans « Enregistrer » de l'artisan, et le document n'est retiré de l'attente qu'une fois lu. */
function horsLigne(e){return navigator.onLine===false||/réseau|injoignable|failed to fetch|load failed|networkerror|network|timeout|délai/i.test(String(e&&e.message||e||''))}
var ATDB=null;
function atDB(){if(ATDB)return ATDB;ATDB=new Promise(function(ok,ko){try{var q=indexedDB.open('pc-attente',1);q.onupgradeneeded=function(){q.result.createObjectStore('docs',{keyPath:'id'})};q.onsuccess=function(){ok(q.result)};q.onerror=function(){ko(q.error)}}catch(e){ko(e)}});ATDB.catch(function(){ATDB=null});return ATDB}
function atFaire(mode,fn){return atDB().then(function(db){return new Promise(function(ok,ko){var t=db.transaction('docs',mode),r=fn(t.objectStore('docs'));t.oncomplete=function(){ok(r&&r.result)};t.onerror=function(){ko(t.error)}})})}
function compteId(){return (window.PC_ENT&&PC_ENT.id)||''}
function atGarder(L){return Promise.all(L.map(function(x){return Promise.all([x.data?Promise.resolve(x.data):fichierB64(x.f),pagesB64(x.f)]).then(function(R){var d=R[0];return {pages:R[1].length?R[1]:null,id:'at'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),compte:compteId(),nom:(x.f&&x.f.name)||x.nom||'document',type:d.slice(5,d.indexOf(';'))||'image/jpeg',data:d,lf:LF,lc:LC,le:Date.now()}})})).then(function(R){return atFaire('readwrite',function(st){R.forEach(function(o){st.put(o)})}).then(function(){return R.length})})}
function atListe(){return atFaire('readonly',function(st){return st.getAll()}).then(function(L){var id=compteId();return (L||[]).filter(function(o){return (o.compte||'')===id&&!o.ch})}).catch(function(){return []})}
function atLus(){return atFaire('readonly',function(st){return st.getAll()}).then(function(L){var id=compteId(),M={};(L||[]).forEach(function(o){if(o.ch&&(o.compte||'')===id&&o.lu)M[o.id]=o.lu});return M}).catch(function(){return {}})}
function atRetirer(id){return atFaire('readwrite',function(st){st.delete(id)}).catch(function(){})}
function atFichier(o){try{var p=String(o.data).split(','),b=atob(p[1]),n=b.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=b.charCodeAt(i);var bl=new Blob([u],{type:o.type});try{return new File([bl],o.nom,{type:o.type})}catch(e){bl.name=o.nom;return bl}}catch(e){return null}}
var ATR=null;document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bcatr]');if(!b)return;
 if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent=ATR?'Encore une fois : il reste dans le chantier, Cliky ne le lira plus':'Encore une fois : le document sera retiré';return}
 var id=b.getAttribute('data-bcatr');atRetirer(id);if(ATR){try{ATR()}catch(_){}ATR=null}if(LO&&LO.attente)LO.attente=null;X.xclose()});
function enAttente(z,n,chantier){var t=chantier?'Rien n\'est perdu : le document est rangé dans le chantier. Cliky le lira dès que la connexion revient.':'Rien n\'est perdu : '+(n>1?'les '+n+' documents sont gardés':'le document est gardé')+' sur cet appareil. Cliky '+(n>1?'les':'le')+' lira dès que la connexion revient.';
 var xs=document.getElementById('x-s');if(xs)xs.textContent=navigator.onLine===false?'Pas de réseau : en attente de la connexion':'Service pas joignable : mis de côté';
 if(navigator.onLine!==false)t=t.replace('dès que la connexion revient','un peu plus tard, tout seul');
 if(z)z.innerHTML='<p class="hint"><b>'+t.replace(' : ','</b> : ')+'</p>';
 var sh=z&&z.closest('#xsheet'),bt=sh&&sh.querySelector('[data-xclose].btn:not(.go)');if(bt){bt.textContent='D\'accord';bt.classList.add('go')}}
var ATf=null,ATid=null;/* document lu depuis l'attente : retiré de l'attente seulement une fois lu */
var ATpuis=0;function chRelire(){if(window.PCCH&&PCCH.relire)atLus().then(function(M){PCCH.relire(M)})}
function lireAttente(){if(navigator.onLine===false)return;atListe().then(function(L){if(!L.length)return chRelire();ATpuis=1;L.sort(function(a,b){return a.le-b.le});
 var F=L.map(function(o){var f=atFichier(o);if(f){f.__at=o;if(o.lu)f.__lu=o.lu;if(o.pages&&o.pages.length)f.__pagesP=function(){return o.pages}}return f}).filter(Boolean);if(!F.length)return;var o=F[0].__at;LF=o.lf||'';LC=o.lc||'';LO=null;FQ=F.slice(1);FQn=F.length;lireDoc(F[0]);if(FQn>1){var s0=document.getElementById('x-s');if(s0)s0.textContent='Document 1 sur '+FQn}suiteFQ()})}
/* 8/12 (choix de Cyril : « oui, tout seul, puis je valide ») : au retour du réseau, Cliky lit en arrière-plan les documents mis de côté
   (Scanner principal et Scanner du chantier), sans rien enregistrer ; la lecture est gardée avec le document. Puis une bulle
   « N documents lus par Cliky » ouvre la validation habituelle, déjà remplie. Un document que le service n'a pas pu lire reste en attente. */
var PRE=0,preT=0;
function prelire(){if(PRE||navigator.onLine===false||!window.PCV||!PCV.api)return Promise.resolve();if(Date.now()-preT<12e4)return Promise.resolve();PRE=1;preT=Date.now();
 var C=(window.PCCH&&PCCH.docsALire)?PCCH.docsALire():[];
 return Promise.all([atListe(),atLus()]).then(function(r){var A=[];r[0].forEach(function(o){if(!o.lu)A.push({o:o,data:o.data,pages:o.pages||null,nom:o.nom,fo:o.lf||''})});
  C.forEach(function(x){if(!r[1][x.id])A.push({ch:1,id:x.id,data:x.data,nom:x.nom,fo:x.fo})});
  return A.reduce(function(p,x){return p.then(function(){if(navigator.onLine===false)return;
   return PCV.api('/espace/lire-document',{method:'POST',body:x.pages&&x.pages.length?{fichier:x.data,pages:x.pages,nom:x.nom,fournisseur:x.fo}:{fichier:x.data,nom:x.nom,fournisseur:x.fo}}).then(function(lu){
    if(x.ch)return atFaire('readwrite',function(st){st.put({id:x.id,ch:1,compte:compteId(),lu:lu,le:Date.now()})});
    x.o.lu=lu;return atFaire('readwrite',function(st){st.put(x.o)})},function(){})})},Promise.resolve())}).catch(function(){}).then(function(){PRE=0})}
var atT=0;function guetteAttente(){if(navigator.onLine===false||Date.now()-atT<18e5)return;
 prelire().then(function(){var xs=document.getElementById('xsheet');if(xs&&xs.classList.contains('on'))return;
  var C=(window.PCCH&&PCCH.docsALire)?PCCH.docsALire():[];
  Promise.all([atListe(),atLus()]).then(function(r){var lus=r[0].filter(function(o){return o.lu}).length+C.filter(function(x){return r[1][x.id]}).length,n=r[0].length+C.length;if(!n)return;atT=Date.now();
   if(lus)X.toast(lus>1?lus+' documents lus par Cliky':'1 document lu par Cliky','Mis de côté sans réseau. Touchez pour '+(lus>1?'les':'le')+' valider.',lireAttente);
   else X.toast(n>1?n+' documents attendent Cliky':'1 document attend Cliky','Mis de côté sans réseau. Touchez pour que Cliky '+(n>1?'les':'le')+' lise maintenant.',lireAttente)})})}
window.addEventListener('online',function(){atT=0;preT=0;setTimeout(guetteAttente,2500)});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')setTimeout(guetteAttente,2500)});
setTimeout(guetteAttente,8000);
function lireDoc(f){if(!f||!X)return;LU=null;var fo=fourDe(LF);
 X.xopen('Cliky lit votre document',fo?fo.nom:'Tarif, devis, facture ou bon de livraison','<div class="bc-lu"><div class="bc-ck" aria-hidden="true"><svg viewBox="10 4 44 46"><g class="bc-ckt"><path class="bc-cka" d="M32 17v-6"/><circle class="bc-ckp" cx="32" cy="9" r="2.6"/><rect x="14" y="17" width="36" height="30" rx="10"/><g class="bc-cky"><circle cx="25" cy="31" r="2.4"/><circle cx="39" cy="31" r="2.4"/></g><path d="M27 39h10"/></g><rect class="bc-ckl" x="10" y="20" width="44" height="2" rx="1"/></svg></div><p class="bc-att"><span class="bc-sp"></span>Cliky lit chaque ligne'+(f.__pagesN>1?' des '+f.__pagesN+' pages':'')+' et la retrouve dans votre base. Comptez une demi-minute.</p></div>','<button class="btn" data-xclose>Annuler</button>');
 (f.__lu?Promise.resolve(f.__lu):Promise.all([fichierB64(f),pagesB64(f)]).catch(function(e){e.fichier=1;throw e}).then(function(R){var b={fichier:R[0],nom:f.name,fournisseur:LF};if(R[1].length)b.pages=R[1];return PCV.api('/espace/lire-document',{method:'POST',body:b})})).then(function(x){LU=x;if(f.__at)atRetirer(f.__at.id);afficherLu()},
  function(e){var z=$('.bc-lu');
   /* 8/12 (Cyril : « on ne perdra plus aucun document ? ») : toute panne du service (réseau, service injoignable, Cliky qui n'arrive pas à lire)
      met le document de côté, pas seulement l'absence de réseau. Seul un fichier illisible ou trop lourd n'est pas gardé (message clair). */
   if(!e.fichier){
    /* déjà en attente et le réseau est là, mais Cliky n'y arrive pas : il reste gardé ; l'artisan peut le retirer de l'attente (2 appuis) */
    if(f.__at&&!horsLigne(e)){if(z)z.innerHTML='<p class="hint"><b>Cliky n\'arrive pas à lire ce document.</b> Il reste gardé et Cliky réessaiera plus tard.</p><p class="hint">'+esc(e.message)+'</p><div class="bc-luf"><button class="btn" type="button" data-bcatr="'+esc(f.__at.id)+'">Ne plus attendre ce document</button></div>';ATR=LO&&LO.retire||null;return}
    if(LO&&LO.attente){try{LO.attente()}catch(_){}LO.ok=null;enAttente(z,1,1);return}
    if(f.__at){var r=FQ.length+1;FQ=[];enAttente(z,r);return}/* déjà en attente : il y reste, les suivants aussi */
    var R=[{f:f}].concat(FQ.filter(function(g){return !g.__at}).map(function(g){return {f:g}}));FQ=[];
    atGarder(R).then(function(n){enAttente(z,n)},function(){if(z)z.innerHTML='<p class="hint">Pas de réseau, et le document n\'a pas pu être gardé sur cet appareil (plus de place ?). Réessayez quand la connexion revient.</p>'});return}
   if(z)z.innerHTML='<p class="hint">'+esc(e.message)+'</p>'})}
/* 10/12 : le tri des lignes lues (prix qui changent / produits pas encore dans la base) sert aussi au récap des BL du chantier (chantiers.js) */
function triLu(LU){var L=LU.lignes||[];
 var art=function(c){return (BC.articles||[]).filter(function(x){return x.c===c})[0]||{}},ailleurs=[];
 if(LU.fournisseur){L=L.filter(function(l){var a=art(l.code);if(l.code&&l.apres&&a.four&&a.four!==LU.fournisseur){var f0=fourDe(a.four);ailleurs.push({designation:l.article,quantite:l.quantite,cond_lu:l.conditionnement,famille:a.f,reference:l.reference,prix_ht:l.apres,compare:l.avant,chez:f0?f0.nom:'',sur:l.sur,note:l.note,u:a.u,pu:a.pu&&a.pc?Math.round(a.pu*l.apres/a.pc*1e6)/1e6:0});return false}return true})}
 var ch=L.filter(function(l){return l.code&&l.apres&&Math.abs(l.apres-l.avant)>=0.005}),pareil=L.filter(function(l){return l.code&&l.apres&&Math.abs(l.apres-l.avant)<0.005}).length,hors=L.filter(function(l){return !l.code});
 var nv=ailleurs.concat(hors).filter(function(l){return l.prix_ht>0&&!/livraison|transport|frais de port|\bport\b|éco-?participation|remise|acompte/i.test(l.designation)}),autres=hors.filter(function(l){return nv.indexOf(l)<0});
 return {ch:ch,pareil:pareil,hors:hors,ailleurs:ailleurs,nv:nv,autres:autres}}
/* enregistre dans la base de Cliky les prix (M = lignes de ch) et produits (N = lignes de nv) gardés, sans fenêtre */
function garderLu(lu,M,N){var d=lu.document||{},src=[d.type,d.fournisseur,d.numero].filter(Boolean).join(' ');
 var mods=M.map(function(l){return {code:l.code,prix:l.apres}}),ajs=N.map(function(l){var cd=l.cond_lu||'unité';return {d:l.designation,cond:cd,u:l.u||uniteDe(cd),pu:l.pu||undefined,prix:l.prix_ht,f:l.famille||'Ajoutés par vous'}});
 var LU0=LU,LF0=LF,four=function(){LU=lu;LF='';var p=fourPour();LU=LU0;LF=LF0;return p};
 var a=mods.length?PCV.api('/espace/base',{method:'POST',body:{modifs:mods,source:src}}):Promise.resolve(null);
 return a.then(function(x){if(x)majBC(x);if(!ajs.length)return x;return four().then(function(id){return PCV.api('/espace/base',{method:'POST',body:{ajouts:ajs,four:id}})}).then(function(y){majBC(y);return y})}).then(function(r){BC.etat='ok';setTimeout(function(){FOe='';chargerFO(true)},1200);return r})}
/* 10/12 14h45 Cyril : « laisse en fond, mais il faut que ça s'affiche quelque part, par exemple dans Produits avec un message pour les prix
   qui changent » + « ce ne sont pas forcément ceux qui gèrent les tarifs qui scannent ». Après chaque BL/facture lu par Cliky (chantier) :
   prix sûrs et nouveaux produits rangés tout seuls ; prix dont Cliky doute = « à vérifier » (pas changés). Tout est noté dans un journal
   (pc-cliky-maj) montré dans Produits : ancien → nouveau prix, le document, « Remettre l'ancien prix ». */
var MJK='pc-cliky-maj';
function mjGet(){var j=lsG(MJK,[]);return Array.isArray(j)?j:[]}
function mjSet(j){lsS(MJK,j.slice(0,80))}
function mjAVerif(){return mjGet().reduce(function(n,e){return n+(e.L||[]).filter(function(l){return l.e==='verif'}).length},0)}
function majAuto(lu,src){if(!window.PCV||!PCV.api||!lu)return Promise.resolve(null);src=src||{};
 return PCPROD.trier(lu).then(function(T){if(!T)return null;
  var M=T.ch.filter(function(l){return l.sur}),V=T.ch.filter(function(l){return !l.sur}),N=T.nv.filter(function(l){return l.sur!==false&&!(+l.quantite<0)});
  if(!M.length&&!N.length&&!V.length)return null;var dd=lu.document||{};
  var e={id:'mj'+Date.now().toString(36),le:new Date().toISOString(),fo:dd.fournisseur||src.fo||'',num:dd.numero||src.num||'',ty:src.ty||'',ch:src.ch||'',
   L:M.map(function(l){return {k:'m',code:l.code,n:l.article||l.designation,av:+l.avant,ap:+l.apres,c:l.conditionnement||'',e:'fait'}})
    .concat(V.map(function(l){return {k:'m',code:l.code,n:l.article||l.designation,av:+l.avant,ap:+l.apres,c:l.conditionnement||'',lu:l.designation||'',note:l.note||'',e:'verif'}}))
    .concat(N.map(function(l){return {k:'n',n:l.designation,ap:+l.prix_ht,c:l.cond_lu||'',e:'fait'}}))};
  var garde=function(ok){if(!ok)e.L.forEach(function(l){if(l.e==='fait'){l.e='verif';l.pas=1}});var j=mjGet();j.unshift(e);mjSet(j);vue();
   try{document.dispatchEvent(new CustomEvent('pc-prod-maj'))}catch(_){}return e};
  if(!M.length&&!N.length)return garde(true);
  return garderLu(lu,M,N).then(function(){return garde(true)},function(){return garde(false)})})}
function mjPrix(code,prix){return PCV.api('/espace/base',{method:'POST',body:{modifs:[{code:code,prix:prix}],source:'Prix changé depuis Produits'}}).then(function(x){majBC(x);BC.etat='ok';return x})}
function mjDate(iso){try{return new Date(iso).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}catch(_){return ''}}
var MJA=null;
function mjOuvrir(){var J=mjGet(),nV=mjAVerif(),R=[];
 J.forEach(function(e,ei){(e.L||[]).forEach(function(l,li){if(l.e==='refuse')return;var de=[(e.ty==='ff'?'Facture ':'BL ')+(e.fo||'')+(e.num?' n° '+e.num:''),mjDate(e.le),e.ch].filter(Boolean).join(' · ');
  var k=ei+':'+li,arm=MJA===k,st=l.k==='n'?'ajouté à vos produits':l.e==='verif'?(l.pas?'pas enregistré : touchez pour réessayer':'à vérifier : Cliky n\'est pas sûr'):l.e==='remis'?'ancien prix remis':'prix mis à jour';
  var act=l.k==='m'&&l.code;
  R.push('<'+(act?'button type="button" data-mjl="'+k+'"':'div')+' class="fnl-c'+(l.e==='verif'?' fnl-hot':'')+(arm?' mj-arm':'')+'"><span class="fnl-i">'+I(l.k==='n'?'<path d="M12 5v14M5 12h14"/>':'<path d="M4 7h16M4 12h10M4 17h7"/><path d="M17 14l3 3-3 3"/>')+(l.e==='verif'?'<i class="pc-pt" aria-label="à vérifier"></i>':'')+'</span><span class="fnl-t"><span class="fnl-l"><b>'+esc(l.n)+'</b><strong>'+(l.k==='n'?prix(l.ap):(l.e==='remis'?prix(l.ap)+' → '+prix(l.av):prix(l.av)+' → '+prix(l.ap)))+'</strong></span><small>'+esc(arm?(l.e==='fait'?'Encore pour remettre '+prix(l.av):'Encore pour prendre '+prix(l.ap)):st+' · '+de)+'</small></span>'+(act?'<i class="fnl-go" aria-hidden="true">›</i>':'')+'</'+(act?'button':'div')+'>')})});
 var h='<div class="rf-xhd" hidden data-k="Depuis vos BL et factures" data-n="'+esc(String(R.length))+'" data-u="'+(R.length>1?'changements':'changement')+'" data-s="'+esc((nV?nV+' à vérifier · ':'')+'touchez un prix pour le changer')+'"></div>'+
  (R.length?'<div class="fnl rfl">'+R.join('')+'</div>':'<p class="hint">Rien pour l\'instant.</p>');
 var pied='<button class="btn" data-xclose>Fermer</button>'+(nV?'<button class="btn" id="mj-ign">Ne rien changer</button>':'');
 X.xopen('Prix changés par Cliky','Mes produits',h,pied,function(){
  var ig=$('#mj-ign');if(ig)ig.addEventListener('click',function(){var j=mjGet();j.forEach(function(e){(e.L||[]).forEach(function(l){if(l.e==='verif')l.e='refuse'})});mjSet(j);MJA=null;vue();X.xclose();X.toast('Anciens prix gardés','Cliky ne les change pas.');try{document.dispatchEvent(new CustomEvent('pc-prod-maj'))}catch(_){}});
  $$('[data-mjl]').forEach(function(b){b.addEventListener('click',function(){var k=b.getAttribute('data-mjl');if(MJA!==k){MJA=k;mjRe();return}MJA=null;
   var x=k.split(':'),j=mjGet(),e=j[+x[0]],l=e&&e.L[+x[1]];if(!l)return;var nv=l.e==='fait'?l.av:l.ap;b.disabled=true;
   mjPrix(l.code,nv).then(function(){l.e=l.e==='fait'?'remis':'fait';delete l.pas;mjSet(j);vue();mjRe();try{document.dispatchEvent(new CustomEvent('pc-prod-maj'))}catch(_){}},function(er){b.disabled=false;X.toast('Pas enregistré',er&&er.message||'Réessayez avec le réseau.')})})})},false)}
/* même fenêtre redessinée sur place (pas une 2e fenêtre par-dessus avec ‹) */
function mjRe(){try{if(X.xparent)X.xparent(true)}catch(_){}mjOuvrir()}
function mjLigne(){var J=mjGet().filter(function(e){return Date.now()-Date.parse(e.le)<30*864e5});if(!J.length&&!mjAVerif())return '';
 var nM=0,nN=0;J.forEach(function(e){(e.L||[]).forEach(function(l){if(l.k==='m'&&l.e!=='refuse')nM++;if(l.k==='n')nN++})});var nV=mjAVerif();
 var t=[nM?nM+' prix changé'+(nM>1?'s':''):'',nN?nN+' produit'+(nN>1?'s':'')+' ajouté'+(nN>1?'s':''):''].filter(Boolean).join(' · ');
 return '<div class="sec-h pr-fam pr-maj" data-prmaj role="button" tabindex="0"><h2><span class="pr-fi">'+I('<path d="M4 7h16M4 12h10M4 17h7"/><path d="M17 14l3 3-3 3"/>')+(nV?'<i class="pc-pt" aria-label="'+nV+' à vérifier"></i>':'')+'</span><span class="pr-mjt">Prix changés par Cliky<small>'+esc(nV?nV+' à vérifier · '+t:t)+'</small></span></h2><span></span></div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-prmaj]');if(!b||!X)return;e.preventDefault();e.stopImmediatePropagation();MJA=null;mjOuvrir()},true);
function afficherLu(){var z=$('.bc-lu');if(!z||!LU)return;var d=LU.document||{},L=LU.lignes||[];var NL=L.length;/* toutes les lignes lues, même celles rangées plus bas (Cyril 22/11 : « 3 lignes lues » pour 7 produits) */
 /* document déposé chez un autre fournisseur que celui de l'article : son prix devient un article de CE fournisseur (on compare, on n'écrase pas) */
 var T=triLu(LU),ch=T.ch,pareil=T.pareil,hors=T.hors,ailleurs=T.ailleurs;
 var h='<p class="bc-d"><b>'+esc((d.type||'Document').replace(/^./,function(c){return c.toUpperCase()})+(d.fournisseur?' '+d.fournisseur:''))+'</b><small>'+esc([d.numero?'n° '+d.numero:'',d.date].filter(Boolean).join(' · '))+' · '+NL+' ligne'+(NL>1?'s':'')+' lue'+(NL>1?'s':'')+'</small></p>';
 h+=chantierLu();
 if(ch.length)h+='<p class="hint">Cochez les prix à mettre à jour. Ceux qui demandent un œil ne sont pas cochés.</p>'+ch.map(function(l,i){return '<label class="bc-lp'+(l.sur?'':' doute')+'"><input type="checkbox" data-bclp="'+i+'"'+(l.sur?' checked':'')+'><span><b>'+esc(l.article)+'</b><small>'+esc(l.conditionnement)+' · lu : « '+esc(l.designation)+' »</small>'+(l.note?'<em>'+esc(l.note)+'</em>':'')+'</span><i>'+prix(l.avant)+' → <b>'+prix(l.apres)+'</b><small>'+(l.ecart_pct>0?'+':'')+String(l.ecart_pct).replace('.',',')+' %</small></i></label>'}).join('');
 else h+='<p class="hint">Aucun prix à changer'+(pareil?' : '+pareil+' prix déjà à jour.':'.')+'</p>';
 if(ch.length&&pareil)h+='<p class="hint">'+pareil+' prix déjà à jour.</p>';
 var fo=fourDe(LU.fournisseur),nv=T.nv,autres=T.autres;
 if(nv.length)h+='<p class="bc-lab">'+nv.length+' produit'+(nv.length>1?'s':'')+' pas encore dans votre base</p><p class="hint">'+(fo?'Cochés : ils seront rangés chez '+esc(fo.nom)+'.':LO?'Cochés : ils entrent dans vos produits'+(d.fournisseur?', chez '+esc(d.fournisseur):'')+', quand vous validez. Décochez ceux à ne pas garder.':'Cochez ceux que vous reprenez souvent.')+'</p>'+
  nv.map(function(l,i){return '<label class="bc-lp"><input type="checkbox" data-bcln="'+i+'"'+((fo||LO)&&l.sur!==false&&!(+l.quantite<0)?' checked':'')+'><span><b>'+esc(l.designation)+'</b><small>'+esc([l.cond_lu,l.famille,l.reference?'réf. '+l.reference:''].filter(Boolean).join(' · '))+'</small>'+(+l.quantite<0?'<em>Retour de marchandise (rendu) : pas coché, cochez seulement pour garder ce prix</em>':'')+(l.compare?'<em class="bc-cmp">'+(Math.abs(l.prix_ht-l.compare)<0.005?'Même prix':l.prix_ht<l.compare?'Moins cher':'Plus cher')+' que chez '+esc(l.chez||'votre autre fournisseur')+' ('+prix(l.compare)+')</em>':'')+'</span><i><b>'+prix(l.prix_ht)+'</b><small>'+esc(l.cond_lu||'')+'</small></i></label>'}).join('');
 if(autres.length)h+='<details class="bc-hors"><summary>'+autres.length+' ligne'+(autres.length>1?'s':'')+' non reprise'+(autres.length>1?'s':'')+' (frais, lignes sans prix)</summary>'+autres.map(function(l){return '<p>'+esc(l.designation)+'</p>'}).join('')+'</details>';
 if(LO&&LO.resume)h+='<p class="bc-lab">Dans le chantier</p><p class="hint bc-rempli">'+LO.resume(LU,montantLu())+'</p>';
 h+='<div class="bc-luf"><button class="btn go" type="button" data-bcluok>'+(LO?'Valider':ch.length||nv.length?'Enregistrer ce qui est coché':'Enregistrer')+'</button></div>';
 z.innerHTML=h;LU.ch=ch;LU.nv=nv}
/* Marge réelle (17/11) : la facture est rangée dans le chantier choisi, pour comparer le matériel prévu au matériel payé */
function montantLu(){var d=LU&&LU.document||{};if(+d.total_ht>0)return +d.total_ht;return Math.round((LU&&LU.lignes||[]).reduce(function(s,l){return s+((+l.quantite>0&&+l.prix_ht>0)?l.quantite*l.prix_ht:0)},0)*100)/100}
function chantierLu(){var D=(window.PCV&&PCV.demandes&&PCV.demandes())||[],t=(LU&&LU.document||{}).type||'';if(!D.length&&!LC)return '';
 if(!LC&&/devis|tarif|autre/i.test(t))return '';
 var L=D.slice(0,8),m=montantLu();if(LC&&!L.some(function(d){return d.contact===LC}))L.unshift({contact:LC,client:'Ce chantier'});
 return '<p class="bc-lab">Pour quel chantier ?</p><p class="hint">'+(m>0?'Montant HT lu : <b>'+prix(m)+'</b>. ':'')+'Cliky le compte dans les achats du chantier, pour voir votre marge réelle.</p><div class="pr-u bc-chs" role="group" aria-label="Chantier">'+
  '<button type="button" data-bclc="" aria-pressed="'+(!LC)+'">Aucun</button>'+L.map(function(d){return '<button type="button" data-bclc="'+esc(d.contact)+'" aria-pressed="'+(LC===d.contact)+'">'+esc(d.client||'Client')+'</button>'}).join('')+'</div>'}
function rangerAchat(){if(!LC||!LU)return Promise.resolve(null);var d=LU.document||{},c=LC;
 return PCV.api('/espace/achats',{method:'POST',body:{contact:c,document:{type:d.type,fournisseur:d.fournisseur,numero:d.numero,date:d.date,total_ht:montantLu()},lignes:(LU.lignes||[]).map(function(l){return {d:l.designation,q:l.quantite,pu:l.prix_ht}})}}).then(function(x){try{document.dispatchEvent(new CustomEvent('pc-achats',{detail:{contact:c,achats:x}}))}catch(e){}return x})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bclc]');if(!b)return;LC=b.getAttribute('data-bclc')||'';$$('[data-bclc]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bclire],[data-bcluok]');if(!b||!X)return;
 if(b.hasAttribute('data-bclire')){deposer(b.getAttribute('data-bclire')||'','')}
 else{var M=$$('[data-bclp]').filter(function(c){return c.checked}).map(function(c){var l=LU.ch[+c.getAttribute('data-bclp')];return {code:l.code,prix:l.apres}});
  var N=$$('[data-bcln]').filter(function(c){return c.checked}).map(function(c){var l=LU.nv[+c.getAttribute('data-bcln')],cd=l.cond_lu||'unité';return {d:l.designation,cond:cd,u:l.u||uniteDe(cd),pu:l.pu||undefined,prix:l.prix_ht,f:l.famille||'Ajoutés par vous'}});
  if(LO&&LO.ok){try{LO.ok(LU,montantLu())}catch(_){}LO.ok=null;if(!M.length&&!N.length&&!LC){X.xclose();X.toast('Rangé dans le chantier','');return}}
  if(!M.length&&!N.length&&!LC){X.toast('Rien de coché','Cochez les prix ou les produits à garder, ou choisissez un chantier.');return}var d=LU.document||{},src=[d.type,d.fournisseur,d.numero].filter(Boolean).join(' ');
  if(LC){b.disabled=true;rangerAchat().then(function(){b.disabled=false;LC='';if(!M.length&&!N.length){X.xclose();X.toast('Rangé dans le chantier',prix(montantLu())+' HT de matériel payé')}else suite()},function(e){b.disabled=false;X.toast('Pas rangé dans le chantier',e.message)});return}
  suite();function suite(){
  var fin=function(){var t=[M.length?M.length+' prix mis à jour':'',N.length?N.length+' produit'+(N.length>1?'s':'')+' ajouté'+(N.length>1?'s':''):''].filter(Boolean).join(', ');setTimeout(function(){FOe='';chargerFO(true)},1200);return [t.charAt(0).toUpperCase()+t.slice(1),'Cliky les prend dès le prochain pré-devis.']};
  if(M.length&&N.length)PCV.api('/espace/base',{method:'POST',body:{modifs:M,source:src}}).then(function(){fourPour().then(function(id){envoyerBC({ajouts:N,four:id},fin())})},function(e){X.toast('Pas enregistré',e.message)});
  else if(M.length)envoyerBC({modifs:M,source:src},fin());else fourPour().then(function(id){envoyerBC({ajouts:N,four:id},fin())})}}});
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('bc-fam'))BC.ouv[d.getAttribute('data-bcf')]=d.open},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-bc],[data-bcnew],[data-bcok],[data-bcori],[data-bcsup],[data-bcaok],[data-bccond],[data-bcre]');if(!b||!X)return;
 var a=function(n){return b.getAttribute(n)};
 if(b.hasAttribute('data-bc'))formBC(a('data-bc'));
 else if(b.hasAttribute('data-bcnew'))ajBC(qc);
 else if(b.hasAttribute('data-bcre')){BC.etat='';chargerBC(true);vue()}
 else if(b.hasAttribute('data-bccond')){lireAjBC();FB.c=a('data-bccond');var z=$('.bc-form');if(z)z.outerHTML=corpsAjBC();var p=$('#bc-p');if(p)p.focus()}
 else if(b.hasAttribute('data-bcok')){var v=num(($('#bc-p')||{}).value);if(!(v>0)){X.toast('Il manque le prix','Le prix HT que vous payez, pour le conditionnement indiqué.');return}
  envoyerBC({code:a('data-bcok'),prix:v},['Prix enregistré','Cliky le prend dès le prochain pré-devis.'])}
 else if(b.hasAttribute('data-bcori'))envoyerBC({code:a('data-bcori'),origine:true},['Prix d\'origine remis','Celui de la base de votre fournisseur.']);
 else if(b.hasAttribute('data-bcsup'))envoyerBC({code:a('data-bcsup'),supprimer:true},['Article retiré','Cliky ne l\'utilisera plus.']);
 else if(b.hasAttribute('data-bcaok')){lireAjBC();var d=(FB.d||'').trim(),pv=num(FB.p),c=(FB.c||'unité').trim()||'unité';
  if(!d){var e1=$('#bc-d');if(e1)e1.focus();X.toast('Il manque le nom','Tel qu\'il apparaîtra sur le devis.');return}
  if(!(pv>0)){var e2=$('#bc-p');if(e2)e2.focus();X.toast('Il manque le prix','Le prix HT, pour '+(c==='unité'?'une unité':'1 '+parCond({cond:c}))+'.');return}
  envoyerBC({ajout:{d:d,cond:c,u:uniteDe(c),prix:pv,f:FB.f||'Ajoutés par vous'}},['Article ajouté','Cliky le connaît dès le prochain pré-devis.'])}
});
/* 2/12 Cyril : « le prix unitaire mais aussi au m² / ml ». Contenance d'une unité : q (nombre) + qu ('m²' ou 'ml'),
   tapée dans la fiche, sinon devinée dans le nom : « 120 × 250 » (cm) = 3 m², « 3 m » ou « 300 cm » = 3 ml, « 10 m² » = 10 m². */
function contenance(p){if(!p)return null;if(+p.q>0&&(p.qu==='m²'||p.qu==='ml'))return {q:+p.q,u:p.qu,auto:false};
 if(p.u==='m²'||p.u==='ml'||p.k==='prestation')return null;var d=String(p.d||'').replace(/,/g,'.'),m;
 if((m=/(\d+(?:\.\d+)?)\s*m²/i.exec(d)))return {q:+m[1],u:'m²',auto:true};
 if((m=/(\d{2,4}(?:\.\d+)?)\s*[x×]\s*(\d{2,4}(?:\.\d+)?)(?!\s*mm)/i.exec(d))){var a=+m[1],b=+m[2];if(a>=20&&b>=20&&a<=1000&&b<=1000)return {q:Math.round(a*b)/10000,u:'m²',auto:true}}
 if((m=/(\d+(?:\.\d+)?)\s*m(?![²m\w])/i.exec(d))&&+m[1]>0&&+m[1]<=20)return {q:+m[1],u:'ml',auto:true};
 if((m=/(\d{2,4})\s*cm\b/i.exec(d))&&!/[x×]/.test(d)&&+m[1]>=50)return {q:+m[1]/100,u:'ml',auto:true};
 return null}
function prixPar(p){var c=contenance(p);if(!c||!(c.q>0)||!(+p.p>0))return '';return prix(+p.p/c.q)+' / '+c.u}
function ligne(p){var i=icoDe(p);return '<button class="cf-li pr-li" type="button" data-prod="'+esc(p.c)+'"><span class="cf-av pr-av'+(i?'':' vide')+'">'+(icone(i)||esc((p.d||'?').charAt(0).toUpperCase()))+'</span><span class="tx"><b>'+esc(p.d)+'</b><small>'+esc([p.x,famille(p)].filter(Boolean).join(' · '))+(p.ex?' · exemple':'')+'</small></span><span class="cf-m pr-px" data-prpx="'+esc(p.c)+'" title="Changer le prix"><b>'+prix(p.p)+'</b><small>/ '+esc(p.u||'u')+'</small>'+(prixPar(p)?'<em class="pr-pm">'+prixPar(p)+'</em>':'')+'</span></button>'}
/* 24/12 maquette (choix Cyril) : Mes produits (fournitures + prestations) / Mes prix (venu d'Achats) / Base Cliky */
window.PCPRIX=function(){seg='prix';lsS('pc-prod-seg',seg);if(typeof go==='function')go('produits');vue()};
function rendPrix(v){var a=$('#a-prix'),pv=$('#v-prix');if(!a)return;var la=$('#pr-prix',v);
 if(la){if(a.parentNode!==la)la.appendChild(a);a.hidden=false;var C=a.querySelectorAll('.grid2>.col');if(C.length===2&&C[0].querySelector('.adds'))C[0].parentNode.insertBefore(C[1],C[0])}else if(pv&&!pv.contains(a)){var f=$('#a-four',pv);(f?f.parentNode:pv).appendChild(a);a.hidden=true}}
function vue(){var v=$('#v-produits');if(!v)return;rendPrix(document.createElement('div'));
 var L=chercher(q),P=L.filter(function(p){return seg==='produit'?genre(p)==='produit'||genre(p)==='prestation':genre(p)==='produit'}),nU=$$('#upd .upd:not(.done)').length,nP=liste().filter(function(p){return genre(p)==='produit'}).length,nS=liste().length-nP;
 var h='<div class="row cf-top"><h2>Produits</h2><span class="cf-n">'+liste().length+' dans votre base</span></div>'+
  '<button class="btn go cf-go pr-go" type="button" data-prodnew><span class="lab"><span class="ic">'+IC.plus+'</span><span>Créer un produit</span></span></button>'+
  '<div class="seg cf-seg dv-seg" role="tablist" aria-label="Produits">'+[['produit','Mes produits',IC.prod,nP+nS],['prix','Mes prix',IC.presta,nU],['cliky','Base Cliky',IC.cliky,enDirect()&&BC.articles?BC.articles.length:0]].map(function(s){return '<button role="tab" type="button" data-prodseg="'+s[0]+'" aria-selected="'+(seg===s[0])+'">'+s[2]+'<span>'+s[1]+'</span>'+(s[3]?'<i>'+s[3]+'</i>':'')+'</button>'}).join('')+'</div>';
 if(seg==='prix')h+='<div id="pr-prix"></div>';
 else if(seg==='cliky'&&enDirect()){chargerBC();h+=vueBC()}
 else if(seg==='cliky'){
  h+='<div class="card pr-info"><span class="pr-ci">'+IC.cliky+'</span><div><b>Avec Cliky, votre base est déjà remplie</b><p>Les prix de matériaux et de pose qu\'il utilise pour vos pré-devis sont là dès le départ. Un produit que vous créez vous-même : Cliky s\'en sert dès votre prochain pré-devis. ProClik vérifie aussi son prix pour la base de tous.</p></div></div>'+
   '<div class="card pr-info"><div style="flex:1;min-width:0">'+(window.PCTAG?PCTAG('cliky','Mise en service'):'<b>Mise en service</b>')+'<p>On crée votre base complète avec vous, ou à partir de vos documents (tarifs fournisseurs, anciens devis). Vous arrivez sur un Espace prêt pour faire vos devis.</p><button class="btn sm" type="button" data-prodmes>Ça m\'intéresse</button></div></div>'+
   '<p class="hint">Un produit manque dans la base de Cliky ? Créez-le ici : il part tout seul chez ProClik pour être ajouté.</p>';
 }else{
  h+='<label class="pr-q">'+IC.cherche+'<input id="pr-q" type="search" autocomplete="off" placeholder="'+(seg==='prestation'?'Chercher : cloison, pose…':'Chercher : BA13, vis, laine…')+'" value="'+esc(q)+'"></label>';
  if(seg==='produit'&&!q)h+=mjLigne();
  if(!P.length)h+='<p class="hint">'+(q?'Rien pour « '+esc(q)+' ». ':'Rien pour l\'instant. ')+'<button class="lnk" type="button" data-prodnew="'+esc(q)+'">Le créer</button></p>';
  else{var G={};P.forEach(function(p){var f=famille(p);(G[f]=G[f]||[]).push(p)});
   FAMS.concat(Object.keys(G).filter(function(f){return FAMS.indexOf(f)<0})).forEach(function(f){if(!G[f])return;var i=icoDe(G[f][0]);
    h+='<div class="sec-h pr-fam"><h2>'+(icone(i)?'<span class="pr-fi">'+icone(i)+'</span>':'')+esc(f)+'</h2><span>'+G[f].length+'</span></div><div class="card lst cf-l">'+G[f].map(ligne).join('')+'</div>'})}
  if(seg==='prestation')h+='<p class="hint">Une prestation, c\'est un ouvrage tout compris à un prix : « Pose cloison simple peau, laine 45 mm, montant 48 accolé, hauteur 2,50 m · 50 €/m² ». Elle s\'ajoute d\'un appui au pré-devis.</p>';
  if(L.some(function(p){return p.ex}))h+='<span class="exemple">Lignes « exemple » : à garder, modifier ou supprimer</span>';}
 var c=v.querySelector(':scope>.cf');if(!c){v.innerHTML='';c=document.createElement('div');c.className='cf pr';v.appendChild(c)}c.innerHTML=h;rendPrix(v);if(seg==='prix'){[80,400,1200].forEach(function(t){setTimeout(function(){if(seg==='prix'&&!v.hidden)v.dispatchEvent(new Event('click'))},t)})}
 var ic=$('#pr-qc');if(ic)ic.addEventListener('input',function(){qc=ic.value;var s=ic.selectionStart;vue();var n=$('#pr-qc');if(n){n.focus();try{n.setSelectionRange(s,s)}catch(e){}}});
 var inp=$('#pr-q');if(inp)inp.addEventListener('input',function(){q=inp.value;var s=inp.selectionStart;vue();var n=$('#pr-q');if(n){n.focus();try{n.setSelectionRange(s,s)}catch(e){}}});}

/* ---------- créer ou modifier ---------- */
var F={},RAPPEL=null;
var UNITES=['u','m²','ml','m³','h','forfait','kg','boîte','sac','rouleau'];
function picker(){var fv=favoris(),ft=sansAcc(F.qi||'').trim(),L=ORDRE.filter(function(k){return !ft||sansAcc(ICO[k][0]+' '+ICO[k][3]+' '+ICO[k][2]).indexOf(ft)>=0});
 return '<div class="pr-pick" id="pr-pick"><label class="pr-q">'+IC.cherche+'<input id="pr-qi" type="search" autocomplete="off" placeholder="Chercher une icône : vis, placo, laine…" value="'+esc(F.qi||'')+'"></label>'+
  (ft?'':'<small class="pr-pl">Vos habituelles</small><div class="pr-ig">'+fv.map(btnI).join('')+'</div><small class="pr-pl">Toutes</small>')+
  '<div class="pr-ig">'+(L.length?L.filter(function(k){return ft||fv.indexOf(k)<0}).map(btnI).join(''):'<p class="hint">Aucune icône pour « '+esc(F.qi)+' ».</p>')+'<button type="button" class="pr-ib" data-prico=""><span class="pr-ii vide">∅</span><span>Sans icône</span></button></div></div>'}
function btnI(k){return '<button type="button" class="pr-ib" data-prico="'+k+'" aria-pressed="'+(F.i===k)+'"><span class="pr-ii">'+icone(k)+'</span><span>'+esc(ICO[k][0])+'</span></button>'}
/* 2/12 Cyril : « Modifier et créer plus simple, plus compact, en une page » → même forme que la dépense en widgets :
   l'icône ronde + le nom sur une ligne, le prix en grand avec les unités dessous, puis un bloc à lignes (une unité fait, famille). */
/* rond sans icône : un petit carton (pas de +, Cyril : « porte à confusion ») */
var PRF_VIDE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/></svg>';
function corps(){var p=F,pr=p.k==='prestation';
 var cont='';/* 2/12 Cyril : « Une unité fait » retiré, la mesure se lit dans le nom (contenance) */
 return '<div class="cf-form pr-form dpw-form prf">'+
  '<div class="prf-id"><button type="button" class="pr-icone prf-ic'+(p.i?' on':'')+'" data-propen aria-expanded="'+(!!F.ouvert)+'" aria-label="'+(p.i?'Changer l\'icône':'Choisir une icône')+'"><span class="pr-ii">'+(icone(p.i)||PRF_VIDE)+'</span></button>'+
   '<label class="prf-d"><small>'+(pr?'Prestation':'Désignation')+'</small><input id="pr-d" autocomplete="off" placeholder="'+(pr?'Ex. : Pose cloison simple peau':'Ex. : Plaque BA13 standard')+'" value="'+esc(p.d||'')+'"></label></div>'+
  '<div class="seg pr-k prf-k" role="tablist" aria-label="Type">'+[['produit','Produit'],['prestation','Prestation']].map(function(s){return '<button type="button" role="tab" data-prk="'+s[0]+'" aria-selected="'+(p.k===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>'+
  '<div class="dpw-mt prf-mt"><small>Prix HT, pour une unité</small><label class="dpw-mm"><input id="pr-p" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-label="Prix HT" value="'+(p.p?(+p.p).toFixed(2).replace('.',','):'')+'"><span>€ HT</span></label>'+
   '<div class="pr-u prf-u" role="group" aria-label="Par">'+UNITES.map(function(u){return '<button type="button" data-pru="'+esc(u)+'" aria-pressed="'+(p.u===u)+'">'+(u==='u'?'l\'unité':esc(u))+'</button>'}).join('')+'</div></div>'+
  '<div class="dpw-g prf-g">'+cont+
   (!pr?'<label class="dpw-r prf-r prf-fo"><span>Fournisseur</span><input id="pr-fo" autocomplete="off" placeholder="facultatif" value="'+esc(p.fo||'')+'"></label>':'')+
   (pr?'<label class="dpw-r prf-r prf-x"><span>Comprend</span><input id="pr-x" autocomplete="off" placeholder="facultatif" value="'+esc(p.x||'')+'"></label>':'')+
   '<button type="button" class="dpw-r prf-r prf-ir" data-propen aria-expanded="'+(!!F.ouvert)+'"><span>Icône</span><b>'+(p.i?'<i class="prf-im">'+icone(p.i)+'</i>'+esc(ICO[p.i][0]):'Choisir')+'</b><svg class="dpw-cc" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(F.ouvert?'M6 15l6-6 6 6':'M6 9l6 6 6-6')+'"/></svg></button>'+(F.ouvert?picker():'')+
   '<label class="dpw-r prf-r"><span>Famille</span><select id="pr-f">'+FAMS.map(function(f){return '<option'+(f===p.f?' selected':'')+'>'+esc(f)+'</option>'}).join('')+'</select></label></div>'+
  (CLIKY?'<div class="dp-opt">'+(window.PCTAG?PCTAG('cliky'):'<b>Option Cliky</b> ')+(p.c&&!p.neuf?'Vos changements comptent aussi pour vos prochains pré-devis.':'Cliky s\'en sert dès votre prochain pré-devis. ProClik vérifie aussi son prix pour la base de tous.')+'</div>':'')+
  '</div>'}
/* l'icône se devine pendant qu'on tape le nom (tant qu'on ne l'a pas choisie soi-même) */
function devine(nom){return ORDRE.filter(function(k){return sansAcc(ICO[k][3]+' '+ICO[k][0]).split(/\s+/).some(function(w){return w.length>2&&sansAcc(nom).indexOf(w)>=0})})[0]}
function brancher(){var qi=$('#pr-qi');if(qi)qi.addEventListener('input',function(){lireForm();F.qi=qi.value;var s=qi.selectionStart;rafraichir();var n=$('#pr-qi');if(n){n.focus();try{n.setSelectionRange(s,s)}catch(e){}}});
 var d=$('#pr-d');if(d&&F.neuf)d.addEventListener('input',function(){if(F.imain)return;var m=devine(d.value);if(!m||m===F.i)return;F.i=m;F.f=ICO[m][2];var ii=$('.prf-ic .pr-ii');if(ii)ii.innerHTML=icone(m);var ir=$('.prf-ir b');if(ir)ir.innerHTML='<i class="prf-im">'+icone(m)+'</i>'+esc(ICO[m][0]);var bt=$('.prf-ic');if(bt)bt.classList.add('on');var f=$('#pr-f');if(f)f.value=F.f});
 var pp=$('#pr-p'),qq=$('#pr-qq');[pp,qq].forEach(function(e){if(e)e.addEventListener('change',function(){var a=document.activeElement&&document.activeElement.id;lireForm();rafraichir();var n=a&&$('#'+a);if(n&&n!==e)n.focus()})})}
function form(c,nom){var x=c&&liste().filter(function(p){return p.c===c})[0];
 /* 1/1 Cyril (planches 316-328) : sur le téléphone du nouvel Espace, créer / modifier = la page pleine guidée (v2-fiche.js) */
 if(window.PCFICHE&&PCFICHE.actif()){var r0=RAPPEL;RAPPEL=null;var x2=null;if(x){x2=JSON.parse(JSON.stringify(x));x2.k=genre(x);x2.f=famille(x);x2.i=icoDe(x)}PCFICHE.produit(x2,nom||'',r0);return}
 F=x?{c:x.c,d:x.d,x:x.x||'',fo:x.fo||'',p:x.p,u:x.u||'u',i:icoDe(x),k:genre(x),f:famille(x),ex:x.ex,q:x.q,qu:x.qu}:{neuf:1,d:nom||'',u:'u',i:'',k:seg==='prestation'?'prestation':'produit',f:'Divers',ouvert:false};
 if(F.neuf&&nom){var m=devine(nom);if(m){F.i=m;F.f=ICO[m][2]}}
 ouvrir(!!x)}
function ouvrir(modif,garder){if(!X)return;var h=corps();
 X.xopen(modif?'Modifier':'Créer un produit',modif?(F.k==='prestation'?'Prestation':'Produit')+' de votre base':'Le nom, le prix, et c\'est rangé',h,(modif?'<button class="btn" data-prodsup="'+esc(F.c)+'">Supprimer</button>':'<button class="btn" data-xclose>Annuler</button>')+'<button class="btn go" data-prodok>Enregistrer</button>',brancher,garder);}
function lireForm(){var g=function(id){var e=$(id);return e?e.value:null};var d=g('#pr-d');if(d!=null)F.d=d;var x=g('#pr-x');if(x!=null)F.x=x;var fo=g('#pr-fo');if(fo!=null)F.fo=fo;var p=g('#pr-p');if(p!=null)F.p=num(p);var f=g('#pr-f');if(f!=null)F.f=f;var qq=g('#pr-qq');if(qq!=null)F.q=qq.trim()?num(qq):0}
function rafraichir(){var z=$('.pr-form');if(z)z.outerHTML=corps();brancher()}
function ok(){lireForm();var d=(F.d||'').trim();
 if(!d){var e=$('#pr-d');if(e)e.focus();X.toast('Il manque la désignation','Le nom tel qu\'il apparaîtra sur le devis.');return}
 if(!(F.p>0)){var e2=$('#pr-p');if(e2)e2.focus();X.toast('Il manque le prix','Le prix HT, pour une unité.');return}
 var neuf=!!F.neuf||!!F.ex,p={c:F.ex?'P'+Date.now().toString(36):(F.c||'P'+Date.now().toString(36)),d:d,u:F.u||'u',p:F.p,t:F.f,f:F.f,k:F.k};
 if(F.i)p.i=F.i;if(F.k!=='prestation'&&+F.q>0&&p.u!=='m²'&&p.u!=='ml'){p.q=+F.q;p.qu=F.qu||(contenance(F)||{}).u||'m²'}if(F.k==='prestation'&&(F.x||'').trim())p.x=F.x.trim();if(F.k!=='prestation'&&(F.fo||'').trim())p.fo=F.fo.trim();
 /* 1/1 : l'ancienne fiche (iPad) ne connaît pas tout : ce qu'elle n'affiche pas reste comme avant */
 var old=F.ex?null:lire().filter(function(x){return x.c===p.c})[0];if(old)['pv','cm','h','th','mg','ty','o','a','cond'].forEach(function(k){if(old[k]!=null&&p[k]==null&&(k==='pv'?p.k!=='prestation':k==='cm'||k==='h'||k==='th'||k==='mg'?p.k==='prestation':1))p[k]=old[k]});
 if(F.ex)lsS('pc-prod-ex-'+F.c,1);
 if(neuf)ajouter(p);else enregistrer(p);
 X.xclose();seg=p.k;lsS('pc-prod-seg',seg);q='';vue();
 X.toast(neuf?(p.k==='prestation'?'Prestation créée':'Produit créé'):'Modifié',neuf?'Vous la retrouvez dans « + Ajouter une ligne » du pré-devis'+(CLIKY?' et Cliky la connaît.':'.'):'Les prochains devis prennent le nouveau prix. Les devis déjà faits ne changent pas.');
 if(RAPPEL){var r=RAPPEL;RAPPEL=null;try{r(p)}catch(e){}}}

/* ---------- clics ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-prod],[data-prodnew],[data-prodseg],[data-prodok],[data-prodsup],[data-prodmes],[data-propen],[data-prico],[data-prk],[data-pru],[data-prqu]');if(!b)return;
 var a=function(n){return b.getAttribute(n)};
 if(b.hasAttribute('data-prodseg')){seg=a('data-prodseg');lsS('pc-prod-seg',seg);vue();}
 else if(b.hasAttribute('data-prodnew')&&seg==='prix'&&b.classList.contains('pr-go')){var ph=$('#a-prix [data-add="photo"]');if(ph)ph.click()}
 else if(b.hasAttribute('data-prodnew')){RAPPEL=null;form(null,a('data-prodnew')||'');}
 else if(b.hasAttribute('data-prod'))form(a('data-prod'));
 else if(b.hasAttribute('data-prodok'))ok();
 else if(b.hasAttribute('data-prodsup')){mettreDeCote(a('data-prodsup'));X.xclose();vue();X.toast('Rangé dans « Supprimés »','Vous pouvez le remettre quand vous voulez. Les devis déjà faits ne changent pas.');}
 else if(b.hasAttribute('data-prodmes'))X.toast('Mise en service','Démo : votre demande partira chez ProClik, qui vous rappelle pour préparer votre base avec vous.');
 else if(b.hasAttribute('data-propen')){lireForm();F.ouvert=!F.ouvert;F.qi='';rafraichir();}
 else if(b.hasAttribute('data-prico')){lireForm();F.i=a('data-prico');F.imain=1;if(F.i)F.f=ICO[F.i][2];F.ouvert=false;F.qi='';rafraichir();}
 else if(b.hasAttribute('data-prk')){lireForm();F.k=a('data-prk');if(F.k==='prestation'&&F.u==='u')F.u='m²';rafraichir();}
 else if(b.hasAttribute('data-pru')){lireForm();F.u=a('data-pru');rafraichir();}
 else if(b.hasAttribute('data-prqu')){lireForm();F.qu=a('data-prqu');rafraichir();}
});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[role=tab][data-v="produits"]');if(t)vue()});

/* ---------- prix changé en direct, sur la ligne (Cyril 22/11 : « modifier le prix directement sur le produit, même sans Cliky ») ---------- */
function editPrix(row,c,fini){var p=liste().filter(function(x){return x.c===c})[0];if(!p||!row)return;
 var ed=document.createElement('div');ed.className='pr-ed';
 ed.innerHTML='<b class="pr-ed-n">'+esc(p.d)+'</b><div class="pr-ed-l"><label class="pr-ed-f"><input type="text" inputmode="decimal" autocomplete="off" value="'+(Math.round((+p.p||0)*100)/100).toFixed(2).replace('.',',')+'" aria-label="Prix HT"><span>€ HT / '+esc(p.u||'u')+'</span></label>'+
  '<button type="button" class="btn sm" data-pred-x>Annuler</button><button type="button" class="btn sm go" data-pred-ok>OK</button></div>';
 row.replaceWith(ed);var inp=ed.querySelector('input');inp.focus();try{inp.select()}catch(e){}
 function fin(ch){if(fini)fini(ch);else vue()}
 function ok(){var v=parseFloat(String(inp.value).replace(/\s/g,'').replace(',','.'));
  if(!isFinite(v)||v<0){X&&X.toast('Prix à vérifier','Tapez un nombre, par exemple 11,40.');inp.focus();return}
  var n={};for(var k in p)n[k]=p[k];n.p=Math.round(v*100)/100;ajouter(n);
  X&&X.toast('Prix enregistré',p.d+' : '+prix(n.p)+' HT / '+(p.u||'u')+'. Vos prochains devis le prennent.');fin(true)}
 ed.querySelector('[data-pred-ok]').addEventListener('click',ok);
 ed.querySelector('[data-pred-x]').addEventListener('click',function(){fin(false)});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();ok()}else if(e.key==='Escape')fin(false)})}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-prpx]');if(!t)return;
 e.preventDefault();e.stopImmediatePropagation();editPrix(t.closest('.pr-li'),t.getAttribute('data-prpx'))},true);

/* ---------- pour les autres écrans ---------- */
window.PCPROD={majAuto:majAuto,aVerifier:mjAVerif,trier:function(lu){return enDirect()&&BC.etat!=='ok'?PCV.api('/espace/base').then(function(x){majBC(x);BC.etat='ok';return triLu(lu)},function(){return triLu(lu)}):Promise.resolve(triLu(lu))},garderLu:garderLu,b64:function(f){return fichierB64(f)},fourMail:function(nom){var f=fourNom(nom);return f&&f.email||''},deposer:function(contact){if(!X)return;chargerBC();deposer('',contact)},lire:function(f,four,o){if(!X||!f)return;chargerBC();LF=four||'';LO=o||null;LC=(o&&o.contact)||'';lireDoc(f);
  /* 3/12 : la fenêtre de Cliky fermée (validée ou annulée) → document suivant */
  if(o&&o.fini){var ouverte=function(){var z=document.querySelector('.bc-lu'),sh=z&&z.closest('#xsheet');return !!z&&(!sh||sh.classList.contains('on'))};var mo=new MutationObserver(function(){if(ouverte())return;mo.disconnect();var fn=o.fini;o.fini=null;if(fn)setTimeout(fn,450)});setTimeout(function(){mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})},300)}},cliky:function(){chargerBC();return BC.articles||[]},parCond:parCond,icone:icone,icones:function(){return ORDRE.map(function(k){return {i:k,nom:ICO[k][0],famille:ICO[k][2]}})},liste:liste,chercher:chercher,ajouter:ajouter,famille:famille,iconeDe:function(p){return icone(icoDe(p))},editPrix:editPrix,
 creer:function(nom,rappel){if(!X)return;RAPPEL=typeof rappel==='function'?rappel:null;form(null,nom||'')}};
/* 26/12 nouvel Espace « tout seul » : la page Produits lue ici, sans ouvrir l'ancienne page dessous.
   Base Cliky en démo : pas de lignes (comme avant) ; vrai compte : les articles de Cliky, null tant qu'ils chargent. */
window.PCPROD.supprimer=function(c){mettreDeCote(c);vue()};window.PCPROD.remettre=function(c){remettre(c);vue()};window.PCPROD.supprimes=function(){return supprimes().map(function(e){return {p:e.p,le:e.le,u:e.p.u||'u',prix:+e.p.p||0,g:genre(e.p)}})};
/* enregistré depuis la page guidée (v2-fiche.js) : mêmes règles que ok() ; le type et les choix sont gardés pour « Modifier » */
window.PCPROD.icoDe=icoDe;window.PCPROD.genre=genre;
/* 1/1 (planche 331) : import d'une liste Excel / CSV (v2-import.js). L = nouveaux produits ; M = [{c, p}] prix à mettre à jour
   (seulement si l'artisan a choisi « Prendre les nouveaux prix » : rien n'est remplacé tout seul). */
window.PCPROD.importer=function(L,M){var b=lire();if(!b.length&&!lsG('pc-base1',null)){try{if(X&&typeof X.base==='function')b=(X.base()||[]).slice()}catch(e){}}b=b.slice();
 var n=0,m=0,t=Date.now().toString(36),FA={};Object.keys(ICO).forEach(function(k){FA[sansAcc(ICO[k][2])]=ICO[k][2]});
 (M||[]).forEach(function(z){b.forEach(function(x,i){if(x.c===z.c&&+z.p>0){b[i]=Object.assign({},x,{p:+z.p});m++}})});
 (L||[]).forEach(function(o){var ik=devine(o.d),po=o.k==='prestation',f=o.fa&&FA[sansAcc(o.fa)]||(po?'Main-d\'œuvre':ik?ICO[ik][2]:'')||o.fa||'Divers';
  var p={c:'P'+t+'i'+(n++).toString(36),d:o.d,u:o.u||'u',p:+o.p,t:f,f:f,k:po?'prestation':'produit'};if(ik&&!po)p.i=ik;if(o.ref)p.ref=o.ref;if(!po&&o.fo)p.fo=o.fo;if(!po&&+o.pv>0)p.pv=+o.pv;b.push(p)});
 lsS('pc-base1',b);try{vue()}catch(e){}try{if(window.PCV2&&PCV2.remplir)PCV2.remplir('produits')}catch(e){}return {n:n,m:m}};
window.PCPROD.sauver=function(o,rap){var neuf=!o.c||!!o.ex,p={c:neuf?'P'+Date.now().toString(36):o.c,d:o.d,u:o.u||'u',p:o.p,t:o.f,f:o.f,k:o.k==='prestation'?'prestation':'produit'};
 if(o.i)p.i=o.i;if(p.k==='prestation'&&(o.x||'').trim())p.x=o.x.trim();if(p.k!=='prestation'&&(o.fo||'').trim())p.fo=o.fo.trim();if(o.cond)p.cond=o.cond;if(o.ty){p.ty=o.ty;p.o=o.o;if(o.a&&Object.keys(o.a).length)p.a=o.a}
 /* 1/1 planche 331 : prix de vente à soi (fourniture), contenu d'une pose (cm = [{c, q}], h heures, th taux, mg marge à l'enregistrement) */
 if(p.k!=='prestation'&&+o.pv>0)p.pv=+o.pv;if(p.k==='prestation'&&(o.cm||[]).length){p.cm=o.cm;p.mg=o.mg}if(p.k==='prestation'&&+o.h>0){p.h=+o.h;p.th=+o.th||0}
 if(o.ex&&o.c)lsS('pc-prod-ex-'+o.c,1);
 if(neuf)ajouter(p);else enregistrer(p);seg='produit';lsS('pc-prod-seg',seg);q='';vue();
 if(X)X.toast(neuf?(p.k==='prestation'?'Pose créée':'Produit créé'):'Modifié',neuf?'Vous le retrouvez dans vos produits'+(CLIKY?' et Cliky le connaît.':'.'):'Les prochains devis prennent le nouveau prix. Les devis déjà faits ne changent pas.');
 try{if(window.PCV2&&PCV2.remplir)PCV2.remplir('produits')}catch(e){}
 if(typeof rap==='function'){try{rap(p)}catch(e){}}return p};
/* 1/1 Base Cliky au style des blocs (v2-produits.js) : les articles, et s'ils sont déjà dans vos produits ; + = l'ajouter à vos produits */
window.PCPROD.bcListe=function(){if(!BC.articles)return enDirect()?null:[];var vu={};liste().forEach(function(p){vu[sansAcc(p.d)]=1});
 return BC.articles.map(function(a){return {c:a.c,d:a.d,f:a.f||'',cond:a.cond||'',four:nomFourA(a),pc:+a.pc||0,par:parCond(a),mes:mesBC(a),etat:a.modifie?'votre prix':a.ajoute?'ajouté par vous':a.provisoire?'prix provisoire':'',dans:!!vu[sansAcc(a.d)]}})};
window.PCPROD.bcAjoute=function(c){var a=(BC.articles||[]).filter(function(x){return x.c===c})[0];if(!a)return null;var m=devine(a.d),f=m?ICO[m][2]:(FAMS.indexOf(a.f)>=0?a.f:'Divers');
 var p={d:a.d,u:parCond(a),p:+a.pc||0,t:f,f:f,k:/main|pose/i.test(a.f||'')?'prestation':'produit'};if(m)p.i=m;var fo=nomFourA(a);if(fo&&p.k!=='prestation')p.fo=fo;if(a.cond)p.cond=a.cond;
 var r=ajouter(p);vue();if(X)X.toast('Ajouté à vos produits',a.d);return r};
window.PCPROD.dupliquer=function(c){var p=dupliquer(c);vue();return p};window.PCPROD.modifier=function(c){form(c)};
/* 2/1 Cyril (choix A, planche 18) : onglets Fournitures · Poses, et Base Cliky seulement avec l'option Cliky ; Mes prix = ligne en tête de Fournitures */
var ONG=lsG('pc-prod-ong','produit')==='pose'?'pose':'produit';function avecCliky(){return !!(window.PCOPT&&PCOPT.cliky)}
window.PCPROD.v2=function(){if(seg==='cliky'&&!avecCliky()){seg='produit'}if(seg==='cliky'&&enDirect()&&!BC.articles){chargerBC();return null}
 var nU=$$('#upd .upd:not(.done)').length,nP=liste().filter(function(p){return genre(p)==='produit'}).length,nS=liste().length-nP,L=[];
 if(seg==='produit'){var J=mjGet().filter(function(e){return Date.now()-Date.parse(e.le)<30*864e5}),nV=mjAVerif();
  if(J.length||nV){var nM=0,nN=0;J.forEach(function(e){(e.L||[]).forEach(function(l){if(l.k==='m'&&l.e!=='refuse')nM++;if(l.k==='n')nN++})});
   L.push({t:'Prix changés par Cliky',s:[nV?nV+' à vérifier':'',nM?nM+' prix changé'+(nM>1?'s':''):'',nN?nN+' produit'+(nN>1?'s':'')+' ajouté'+(nN>1?'s':''):''].filter(Boolean).join(' · '),r:!!nV,a:['data-prmaj','']})}
  var U1=usages(),ULE=usagesLe(),U2=lsG('pc-ds-usage',{})||{},P=chercher('').filter(function(p){var g=genre(p);return g==='produit'||g==='prestation'}),G={};P.forEach(function(p){var f=famille(p);(G[f]=G[f]||[]).push(p)});
  FAMS.concat(Object.keys(G).filter(function(f){return FAMS.indexOf(f)<0})).forEach(function(f){(G[f]||[]).forEach(function(p){
   L.push({t:p.d,s:[p.x,f].filter(Boolean).join(' · ')+(p.ex?' · exemple':''),v:prix(p.p),a:['data-prod',p.c],
    /* 31/12 nouvelle page Produits (v2-produits.js) : famille, icône, unité, emballage, pose ou fourniture */ pd:{fo:p.fo||'',le:[ULE[String(p.d||'').toLowerCase()],ULE[p.c],ULE['V-'+p.c]].filter(Boolean).sort().pop()||'',f:f,i:icone(icoDe(p)),u:p.u||'',cond:p.cond||'',p:+p.p||0,g:genre(p),x:p.x||'',c:p.c,d:p.d,pv:+p.pv||0,cm:p.cm||null,h:+p.h||0,th:+p.th||0,mg:p.mg,n:+(U1[String(p.d||'').toLowerCase()]||U1[p.c]||0)+(+(U2['V-'+p.c])||0)}})})})}
 if(seg==='cliky'&&BC.articles)BC.articles.forEach(function(x){L.push({t:x.d,s:[x.cond,nomFourA(x),x.modifie?'votre prix':x.ajoute?'ajouté par vous':x.provisoire?'prix provisoire':''].filter(Boolean).join(' · '),v:prix(x.pc),a:['data-bc',x.c]})});
 return {seg:seg==='produit'?ONG:seg,n:nP+nS,nF:nP,nS:nS,nU:nU,L:L,tabs:[['produit','Fournitures',nP],['pose','Poses',nS]].concat(avecCliky()?[['cliky','Base Cliky',0]]:[]),
  seg2:function(k){if(k==='produit'||k==='pose'){ONG=k;lsS('pc-prod-ong',k);k='produit'}seg=k;lsS('pc-prod-seg',seg);vue()}}};
vue();
})();
