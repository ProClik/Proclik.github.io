/* 10/12 Cyril : « avoir les bases de données de chaque fournisseur (Makita, Festool, Milwaukee…) pour toutes les machines »
   + « si on ne prend pas les photos, on crée des icônes pour chaque machine dans le style ProClik ».
   → EXEMPLE (à valider par Cyril avant de construire toute la base) : de vraies machines Makita et Festool, chacune rangée
   dans un TYPE de machine qui a son icône trait fin (même dessin que le matériel du chantier, MATC de chantiers.js).
   Sources (catalogues publics) : brochure Festool « 18 V » (festool.be) ; gamme Makita vendue en France (castorama.fr, marque Makita).
   Le modèle est la référence de la machine seule (les lettres de fin des kits, Z / ZJ / RTJ…, sont le conditionnement).
   Une ligne = [marque, modèle, type (clé MATC), précision]. Rien n'est inventé : pas de prix, pas de photo. */
(function(){
/* types de machines qui manquaient au matériel : rangés dans MATC (chantiers.js) mais pas proposés seuls dans la grille */
var TYPES=[
 ['choc','Visseuse à chocs','<path d="M4 7.5h9l2 2v2l-2 2H9"/><path d="M15 9.5h2.5v2H15"/><path d="M17.5 10.5h3"/><path d="M19.5 8.5v4"/><path d="M9 13.5v4"/><rect x="6" y="17.5" width="7" height="3.5" rx="1"/>'],
 ['boul','Boulonneuse à chocs','<path d="M4 7.5h9l2 2v2l-2 2H9"/><path d="M15 9h3v3h-3"/><path d="M18 8.5h3v4h-3z"/><path d="M9 13.5v4"/><rect x="6" y="17.5" width="7" height="3.5" rx="1"/>'],
 ['plaq','Visseuse plaquiste','<path d="M3 7.5h11l2 2v2l-2 2H8"/><path d="M16 9h3.5l1 1.5-1 1.5H16"/><path d="M8 13.5v4"/><rect x="5" y="17.5" width="7" height="3.5" rx="1"/><path d="M14 4.5h4"/>'],
 ['percu','Perceuse à percussion','<path d="M4 7.5h10l2 2v2l-2 2H9"/><path d="M16 10.5h4.5"/><path d="M18 8.5l1 2-1 2"/><path d="M9 13.5v4"/><rect x="6" y="17.5" width="7" height="3.5" rx="1"/>'],
 ['pangl','Perceuse d\'angle','<path d="M4 9.5h11"/><path d="M4 9.5v4h7"/><path d="M15 6v7.5"/><path d="M13.5 6h3"/><path d="M15 13.5v3"/><path d="M11 13.5l1 7H7l1-7"/>'],
 ['exc','Ponceuse excentrique','<path d="M7 9.5a5 3 0 0 1 10 0"/><path d="M4.5 13h15"/><path d="M4.5 13a7.5 3.5 0 0 0 15 0"/><path d="M12 6.5V4h5"/>'],
 ['vibp','Ponceuse vibrante','<path d="M7 11V8.5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2V11"/><rect x="4" y="11" width="16" height="4.5" rx="1.2"/><path d="M4 18.5h16"/>'],
 ['delta','Ponceuse delta','<path d="M7 11V8.5a2 2 0 0 1 2-2h4.5a2 2 0 0 1 2 2V11"/><path d="M3.5 11h12.5l4.5 2.5-4.5 2.5H3.5z"/><path d="M3.5 19h17"/>'],
 ['bande','Ponceuse à bande','<rect x="3" y="11" width="18" height="6" rx="3"/><circle cx="6" cy="14" r="1.2"/><circle cx="18" cy="14" r="1.2"/><path d="M7 11V7.5h8l2 3.5"/>'],
 ['rabot','Rabot électrique','<path d="M3 15.5h18"/><path d="M4 15.5l1.5-5h11l3.5 5"/><path d="M8 10.5C8 7.5 10 6 13 6h3"/><path d="M11 18.5h2"/>'],
 ['sabre','Scie sabre','<path d="M3 9h11l2 2v2H3z"/><path d="M16 12h5.5l-1 1.5H16"/><path d="M6 13l-1 7h4l1-7"/>'],
 ['isol','Scie pour isolant','<path d="M3 9h8l2 2v2H3z"/><path d="M13 11h8"/><path d="M13 13h8"/><path d="M14 11l.7 2M16.5 11l.7 2M19 11l.7 2"/><path d="M6 13l-1 7h4l1-7"/>'],
 ['tronc','Tronçonneuse','<rect x="3" y="9" width="8" height="8" rx="2"/><path d="M11 10.5h8.5a2 2 0 0 1 0 5H11"/><path d="M5 9V6.5h5"/>'],
 ['radio','Radio de chantier','<rect x="3" y="8" width="18" height="12" rx="2.5"/><circle cx="8.5" cy="14" r="3"/><path d="M14.5 12h3.5M14.5 15h3.5"/><path d="M6 8V5h12v3"/>'],
 ['lampe','Lampe de chantier','<rect x="8" y="10" width="8" height="11" rx="2"/><path d="M6.5 10h11l-2-5h-7z"/><path d="M12 14v3"/>'],
 ['tele','Télémètre laser','<rect x="5" y="3" width="9" height="18" rx="2.5"/><rect x="7.5" y="6" width="4" height="4" rx=".8"/><path d="M8 14h3M8 17h3"/><path d="M14 6h7" stroke-dasharray="1.5 1.6"/>']];
/* [marque, modèle, type, précision] */
var M=[
 /* Festool — brochure « 18 V » (gamme sans fil) */
 ['Festool','KAPEX KSC 60','onglet','scie à onglets radiale sans fil'],
 ['Festool','TSC 55 K','plong','scie plongeante sans fil'],
 ['Festool','HKC 55','scie','scie circulaire à capot basculant sans fil'],
 ['Festool','ISC 240','isol','scie pour isolants sans fil'],
 ['Festool','CARVEX PSC 420','scsau','scie sauteuse sans fil'],
 ['Festool','CARVEX PSBC 420','scsau','scie sauteuse sans fil'],
 ['Festool','VECTURO OSC 18','multi','outil oscillant sans fil'],
 ['Festool','CLEANTEC CTC SYS','aspi','aspirateur sans fil'],
 ['Festool','CLEANTEC CTC MINI I','aspi','aspirateur sans fil'],
 ['Festool','CLEANTEC CTC MIDI I','aspi','aspirateur sans fil'],
 ['Festool','CXS','visse','perceuse-visseuse sans fil'],
 ['Festool','TXS','visse','perceuse-visseuse sans fil'],
 ['Festool','QUADRIVE TPC 18/4','percu','perceuse-visseuse à percussion sans fil'],
 ['Festool','QUADRIVE TDC 18/4','visse','perceuse-visseuse sans fil'],
 ['Festool','TID 18','choc','visseuse à chocs sans fil'],
 ['Festool','T 18+3','visse','perceuse-visseuse sans fil'],
 ['Festool','C 18','visse','perceuse-visseuse sans fil'],
 ['Festool','BHC 18','perfo','perforateur sans fil'],
 ['Festool','DURADRIVE DWC 18-2500','plaq','visseuse plaquiste sans fil'],
 ['Festool','DURADRIVE DWC 18-4500','plaq','visseuse plaquiste sans fil'],
 ['Festool','DTSC 400','delta','ponceuse delta sans fil'],
 ['Festool','ETSC 125','exc','ponceuse excentrique sans fil'],
 ['Festool','RTSC 400','vibp','ponceuse vibrante sans fil'],
 ['Festool','ES-ETSC 125','exc','ponceuse de chants sans fil'],
 ['Festool','DSC-AGC 18 FH','meul','coupe à main levée sans fil'],
 ['Festool','AGC 18','meul','meuleuse d\'angle sans fil'],
 ['Festool','SYSROCK BR 10 DAB+','radio','radio de chantier sans fil'],
 ['Festool','SYSLITE KAL II','lampe','lampe de chantier sans fil'],
 /* Makita — gamme vendue en France (sans fil 18 V LXT / 40 V XGT, et filaire) */
 ['Makita','DHR171','perfo','perforateur SDS-Plus 18 V, 17 mm'],
 ['Makita','DHR202','perfo','perforateur-burineur 18 V'],
 ['Makita','DHR242','perfo','perforateur SDS-Plus 18 V'],
 ['Makita','DHR243','perfo','perforateur-burineur 18 V'],
 ['Makita','HR2630T','perfo','perforateur-burineur SDS-Plus 800 W, 26 mm'],
 ['Makita','DDF458','visse','perceuse-visseuse 18 V'],
 ['Makita','DDF484','visse','perceuse-visseuse 18 V'],
 ['Makita','DDF490','visse','perceuse-visseuse 18 V, 65 Nm'],
 ['Makita','DF012D','visse','tournevis 7,2 V'],
 ['Makita','DDA450','pangl','perceuse d\'angle 18 V, 13 mm'],
 ['Makita','DTD152','choc','visseuse à chocs 18 V, 165 Nm'],
 ['Makita','DTW190','boul','boulonneuse à chocs 18 V'],
 ['Makita','DTW700','boul','boulonneuse à chocs 18 V, 700 Nm'],
 ['Makita','6843','plaq','visseuse automatique 470 W'],
 ['Makita','DGA504','meul','meuleuse 125 mm 18 V'],
 ['Makita','DGA519','meul','meuleuse 125 mm 18 V, X-Lock'],
 ['Makita','GA5040C','meul','meuleuse 125 mm 1400 W'],
 ['Makita','9565CR','meul','meuleuse 125 mm 1400 W'],
 ['Makita','GA5091X01','meul','meuleuse 125 mm 1900 W'],
 ['Makita','DHS680','scie','scie circulaire 18 V, 165 mm'],
 ['Makita','DSS610','scie','scie circulaire 18 V'],
 ['Makita','DSS611','scie','scie circulaire 18 V'],
 ['Makita','MN5900B','scie','scie circulaire 235 mm 2000 W'],
 ['Makita','LS1110F','onglet','scie à onglet radiale 260 mm 1450 W'],
 ['Makita','LS0816F','onglet','scie à onglet radiale 216 mm 1200 W'],
 ['Makita','DJV182','scsau','scie sauteuse 18 V'],
 ['Makita','4329','scsau','scie sauteuse pendulaire 450 W'],
 ['Makita','4351FCT','scsau','scie sauteuse 720 W'],
 ['Makita','DJR187','sabre','scie sabre 18 V'],
 ['Makita','DJR189','sabre','scie sabre 18 V'],
 ['Makita','JR001G','sabre','scie sabre 40 V XGT'],
 ['Makita','UC4041A','tronc','tronçonneuse 1800 W, 40 cm'],
 ['Makita','DTM52','multi','outil multifonction 18 V, Starlock Max'],
 ['Makita','DBO180','exc','ponceuse excentrique 18 V'],
 ['Makita','BO5041','exc','ponceuse excentrique 300 W'],
 ['Makita','DBO480','vibp','ponceuse vibrante 18 V'],
 ['Makita','9911','bande','ponceuse à bande 650 W'],
 ['Makita','KP0810C','rabot','rabot 1050 W, 82 mm'],
 ['Makita','RP0900','defon','défonceuse 900 W'],
 ['Makita','RT0702C','defon','affleureuse-défonceuse 710 W'],
 ['Makita','DRT50','defon','affleureuse 18 V'],
 ['Makita','DHG181','decap','décapeur thermique 18 V'],
 ['Makita','VC3011L','aspi','aspirateur eau et poussière 30 L'],
 ['Makita','LD030P','tele','télémètre laser 30 m'],
 ['Makita','DEAML001G','lampe','lampe torche 40 V XGT']];
function sa(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ­]/g,'').replace(/[^a-z0-9+/]+/g,' ').trim()}
var L=M.map(function(x){return {m:x[0],r:x[1],k:x[2],p:x[3],id:(x[0]+' '+x[1]).replace(/\s+/g,'-').toLowerCase()}});
/* recherche : chaque mot tapé doit être le DÉBUT d'un mot de « marque modèle type précision » (« sc » = scie, pas « osc »),
   ou un morceau de la référence collée (« dhr 171 », « dhr171 » ou « 171 » trouvent la DHR171) */
function cherche(q,tn){var W=sa(q).split(' ').filter(Boolean);if(!W.length)return [];
 return L.filter(function(x){var mo=sa(x.m+' '+x.r+' '+(tn?tn(x.k):'')+' '+x.p).split(' '),rf=sa(x.r).replace(/[\s/+-]/g,''),rq=sa(q).replace(/[\s/+-]/g,'');
  if(rq.length>=3&&rf.indexOf(rq.replace(sa(x.m).replace(/\s/g,''),''))>=0&&rq.replace(sa(x.m).replace(/\s/g,''),'').length>=3)return true;
  return W.every(function(w){return mo.some(function(m){return m.indexOf(w)===0})||(w.length>=3&&rf.indexOf(w)>=0)})})}
/* 10/12 Cyril : « trouve un moyen pour différencier les marques, peut-être avec une petite touche de leurs couleurs »
   → la couleur de chaque marque (approchée de leur couleur connue), seulement en petit point : pastille de la marque et icône de ses machines */
/* 10/12 Cyril « respecte bien les couleurs des marques, exactement les mêmes » : les marques ne publient pas de code écran officiel ;
   on prend leurs références de couleur publiques : Festool = vert RAL 6018 (boutons et pièces vertes des machines),
   Makita = bleu-vert Pantone 321 (corps des machines). */
var MARQ={Festool:'#57A639',Makita:'#008C95'};
window.PCMACH={types:TYPES,liste:L,cherche:cherche,marques:Object.keys(MARQ).map(function(m){return {m:m,c:MARQ[m],n:L.filter(function(x){return x.m===m}).length}}),couleur:function(m){return MARQ[m]||'#8E8E93'},nom:function(x){return x.m+' '+x.r}};
})();
