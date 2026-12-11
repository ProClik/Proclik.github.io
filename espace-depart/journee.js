/* Journée de chantier et heures sup (idée de Cyril, 17/11).
   - « J'y vais » sur le chantier : ouvre son GPS (choix déjà dans l'Espace, gps.js) et note l'heure de départ.
     L'arrivée est CALCULÉE (trajet du dépôt au chantier + marge pour les bouchons) : l'artisan n'a rien à toucher en arrivant.
   - Arrêt chez le fournisseur : « Liste donnée au fournisseur ✓ » en bas des fournitures donne une vraie heure ;
     l'arrivée est recalculée depuis là. La liste reste juste au-dessus pour y revenir à tout moment.
   - Rien touché le matin : la journée démarre à l'heure prévue dans le calendrier pour ce chantier.
   - Récap du soir, une question à la fois, tout en boutons : arrivée (estimée, à confirmer d'un toucher), ce qui a été fait
     (les lignes du chantier), combien de personnes, la pause, l'heure de fin. Arrêt d'office à 18 h si oublié.
     Les heures vont dans la main-d'œuvre réelle du chantier (coût réel) et l'avancement se met à jour.
     Ce sont les heures du CHANTIER, pas un pointage par salarié : personne ne pointe, personne ne se compare.
   - Heures sup (règle de Cyril) : JAMAIS tirées du chrono. Cliky pose la question au patron (le soir ou le lendemain matin),
     il ajoute des heures à qui il veut, ou « Rien ». Récap du mois par salarié pour les vrais coûts et la paie
     (ProClik ne fait pas la paie : pas de taux de majoration ici).
   Démonstration : tout reste sur l'appareil (pc-jr, pc-jr-reg, pc-eq, pc-hs). */
(function(){
"use strict";
var X=window.PCX;if(!X)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=X.esc,CH=X.CH;
var lget=function(k,d){return X.lsGet(k,d)},lset=function(k,v){X.lsSet(k,v)};
var JR=lget('pc-jr',{}),REG=Object.assign({marge:10,pause:60,jour:true,hs:true,cp:'',detour:0},lget('pc-jr-reg',{})),EQ=lget('pc-eq',null),HS=lget('pc-hs',[]);
if(!EQ)EQ=window.PCSANSDEMO?[]:[{id:'s1',p:'Kevin',h:35},{id:'s2',p:'Mathis',h:35}];/* 27/11 compte sans démo : équipe vide au départ */
/* En option dans Cliky (Cyril 17/11) : l'entreprise active ou non chaque partie. Cliky non pris = rien ne s'affiche. */
var cliky=function(){return window.PCOPT&&PCOPT.cliky!=null?!!PCOPT.cliky:X.lsGet('pc-cliky',true)};
var onJ=function(){return cliky()&&REG.jour!==false},onH=function(){return cliky()&&REG.hs!==false};
var save=function(){lset('pc-jr',JR);lset('pc-jr-reg',REG);lset('pc-eq',EQ);lset('pc-hs',HS)};

/* ---------- heures ---------- */
var VITESSE=50;/* km/h moyens, PROVISOIRE : en attendant le vrai service d'itinéraire */
var DEPOT={lat:45.203,lon:5.839};/* même dépôt que la carte de démonstration */
var FIN_AUTO=18*60;
var mn=function(h){var m=String(h||'').match(/(\d{1,2})\D+(\d{2})/);return m?(+m[1])*60+(+m[2]):null};
var hm=function(m){m=Math.round(m);return Math.floor(m/60)+':'+('0'+(m%60)).slice(-2)};
var hmLong=function(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+('0'+r).slice(-2):'')};
var duree=function(m){m=Math.round(m);var h=Math.floor(m/60),r=m%60;return (h?h+' h':'')+(h&&r?' ':'')+(r?r+' min':'')||'0 min'};
var hFr=function(h){return String(Math.round(h*100)/100).replace('.',',')};
var maintenant=function(){var d=new Date();return d.getHours()*60+d.getMinutes()};
var jourIso=function(dec){var d=new Date(X.TODAY||new Date());d.setDate(d.getDate()+(dec||0));return X.iso(d)};
var jourTxt=function(iso){return new Date(iso+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})};
var cle=function(d,ch){return d+'|'+ch};

/* ---------- trajet estimé ---------- */
function km(a,b){var R=6371,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lon-a.lon)*r,x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(x))}
function lieu(c){var P=(X.PINS||window.PINS||[]).filter(function(p){return p.name===c.n||p.dos===c.dos||p.ch===c.id})[0];return P&&P.lat?{lat:P.lat,lon:P.lon}:null}
/* Vrai trajet routier (17/11, Cyril « On y va ») : le service le calcule une fois par chantier (Google Routes API,
   gardé 30 jours), on le garde dans le chantier (c.route). Sans réponse (clé pas encore posée, démo) : vol d'oiseau. */
function depart(){return (REG.depot||'').trim()||(REG.cp?REG.cp+', France':DEPOT.lat+','+DEPOT.lon)}
function adresseCh(c){var o=c.dos&&(window.PCCH&&PCCH.dos?PCCH.dos(c.dos):X.DOS&&X.DOS[c.dos]);return (o&&o.adr&&!/\[/.test(o.adr)?o.adr:'')||(c.v?c.v+', France':'')}
var enCours={};
function chercherRoute(c){var de=depart(),a=adresseCh(c),k=c.id+'|'+de+'|'+a;if(!a||enCours[k]||!window.PCV||!document.documentElement.classList.contains('pcvrai'))return;enCours[k]=1;
 PCV.api('/espace/trajet?de='+encodeURIComponent(de)+'&a='+encodeURIComponent(a)).then(function(x){if(x&&x.km>0&&x.min>0){c.route={km:x.km,min:x.min,de:de,a:a};X.saveCH();majPartout()}},function(){})}
/* Fournisseurs (Cyril 17/11) : leur adresse est dans Produits › Mes fournisseurs. Au comptoir, on touche son fournisseur :
   l'Espace sait d'où on repart, calcule le vrai trajet fournisseur → chantier et le vrai détour du jour. */
var ROUTES=lget('pc-routes',{});
function fournisseursAdr(){var F=X.lsGet('pc-cliky-four',null)||[];return F.filter(function(f){return (f.adresse||'').trim()})}
function foDe(j){return j&&j.fo&&j.fo.adr?j.fo:null}
function route2(de,a){if(!de||!a)return null;var k=(de+'|'+a).toLowerCase(),R=ROUTES[k];if(R)return R;
 if(enCours[k]||!window.PCV||!document.documentElement.classList.contains('pcvrai'))return null;enCours[k]=1;
 PCV.api('/espace/trajet?de='+encodeURIComponent(de)+'&a='+encodeURIComponent(a)).then(function(x){if(x&&x.km>0&&x.min>0){ROUTES[k]={km:x.km,min:x.min};lset('pc-routes',ROUTES);majPartout()}},function(){});return null}
function trajet(c){var de=depart(),a=adresseCh(c),R=c.route;
 if(R&&R.de===de&&R.a===a)return {km:Math.round(R.km),min:R.min,vrai:true,txt:duree(R.min)+' de route ('+Math.round(R.km)+' km, trajet calculé)'};
 chercherRoute(c);
 var L=lieu(c);if(!L)return {km:null,min:20,txt:'environ 20 min de route (adresse sans position)'};
 var d=Math.max(1,km(DEPOT,L)*1.3),m=Math.max(5,Math.round(d/VITESSE*60));return {km:Math.round(d),min:m,txt:'environ '+duree(m)+' de route ('+Math.round(d)+' km)'}}
function arrivee(j,c){var t=trajet(c),marge=REG.marge||0;
 var fo=foDe(j),r=fo&&route2(fo.adr,adresseCh(c));
 if(j.four!=null&&r)return {m:j.four+r.min+marge,src:'fournisseur',det:'liste donnée chez '+fo.nom+' à '+hmLong(j.four)+' + '+duree(r.min)+' de route ('+Math.round(r.km)+' km, trajet calculé) + '+marge+' min de marge'};
 if(j.four!=null)return {m:j.four+t.min+marge,src:'fournisseur',det:'liste donnée '+(fo?'chez '+fo.nom:'au fournisseur')+' à '+hmLong(j.four)+' + '+t.txt+' + '+marge+' min de marge'};
 if(j.dep!=null)return {m:j.dep+t.min+marge,src:'calcul',det:'départ à '+hmLong(j.dep)+' + '+t.txt+' + '+marge+' min de marge'};
 return {m:j.cal,src:'calendrier',det:'heure prévue dans votre calendrier (rien touché ce matin)'}}

/* ---------- la journée d'un chantier ---------- */
function evJour(d){return (X.EV||[]).filter(function(e){return e.d===d&&e.x&&e.x.ch!=null&&(e.k==='run'||e.k==='plan')})}
function chDeEv(e){var v=e.x.ch;if(CH[v])return CH[v];if(v===1)return CH.alpes;return null}
function journee(d,ch,creer){var k=cle(d,ch),j=JR[k];if(j||!creer)return j||null;j=JR[k]={d:d,ch:ch,dep:null,four:null,cal:null,pers:null,fait:{},ok:false};return j}
/* Calendrier en secours : un chantier prévu aujourd'hui, l'heure passée, rien touché → la journée démarre à l'heure du calendrier. */
function secoursCalendrier(){var d=jourIso(0),now=maintenant(),ch=false;
 evJour(d).forEach(function(e){var c=chDeEv(e);if(!c||c.st==='done')return;var s=mn(e.s);if(s==null||now<s)return;
  var j=journee(d,c.id,true);if(j.cal==null){j.cal=s;ch=true}});if(ch)save()}
function aujourdhui(){secoursCalendrier();var d=jourIso(0);return Object.keys(JR).map(function(k){return JR[k]}).filter(function(j){return j.d===d&&CH[j.ch]&&(j.dep!=null||j.four!=null||j.cal!=null)})}
function finDe(j){if(j.fin!=null)return {m:j.fin,src:j.finSrc||'recap'};var now=maintenant();return now>=FIN_AUTO?{m:FIN_AUTO,src:'auto'}:{m:now,src:'maintenant'}}
function heures(j,c){var a=j.arr!=null?j.arr:arrivee(j,c).m,f=finDe(j).m,p=j.pause!=null?j.pause:REG.pause;return Math.max(0,(f-a-p))/60*(j.pers||1)}

/* ---------- styles ---------- */
/* Icônes de véhicules ProClik (17/11) : profil de côté, trait fin bleu nuit arrondi, roues avec moyeu laiton (rappel du point du logo).
   viewBox 0 0 48 32, sol à y=26. Classe .vk-c = carrosserie, .vk-w = roue, .vk-h = moyeu laiton, .vk-g = vitre (trait léger). */
var VMOD=[
 ['berline','Berline','<path class="vk-c" d="M4 22.5v-3.2c0-1.2.8-2.2 2-2.5l6.5-1.6 5.6-4.4c1-.8 2.2-1.2 3.4-1.2h9c1.4 0 2.7.6 3.6 1.6l3.4 4 4.4 1c1.2.3 2.1 1.4 2.1 2.6v3.7"/><path class="vk-c" d="M10.5 23h7.5M30 23h7.5M4 23h2.5M41.5 23H44"/><path class="vk-g" d="M14 15.5l4.6-3.6c.7-.5 1.5-.8 2.4-.8h4.5v4.4zM28.5 11.1h2.6c.9 0 1.8.4 2.4 1.1l2.8 3.3h-7.8z"/>',[14.3,33.8]],
 ['suv','SUV','<path class="vk-c" d="M4 22.5v-5.4c0-1 .6-1.9 1.6-2.2l5.4-1.8 3.8-5c.8-1 2-1.6 3.3-1.6h15.6c1.2 0 2.3.5 3.1 1.4l4.7 5.3 1.7.5c1 .3 1.8 1.2 1.8 2.3v6.5"/><path class="vk-c" d="M10.5 23h7.5M30 23h7.5M4 23h2.5M41.5 23H44"/><path class="vk-g" d="M14.2 13.2l2.6-3.4c.4-.5 1-.8 1.6-.8h5.1v4.2zM26.5 9h6.4c.6 0 1.1.3 1.5.7l3.1 3.5h-11z"/><path class="vk-c" d="M18 5.5h14"/>',[14.3,33.8]],
 ['fourgonnette','Fourgonnette','<path class="vk-c" d="M4 22.5V9.6C4 8.2 5.2 7 6.6 7h19.6c1 0 2 .5 2.6 1.3l5.4 6.5 6.3 1.3c1.3.3 2.3 1.4 2.3 2.7v3.7"/><path class="vk-c" d="M10.5 23h7.5M30 23h7.5M4 23h2.5M41.5 23H44"/><path class="vk-g" d="M27 10h1.2c.5 0 .9.2 1.2.5l3.7 4.5H27z"/><path class="vk-c" d="M22.5 8v14"/>',[14.3,33.8]],
 ['fourgon','Fourgon','<path class="vk-c" d="M3 22.5V6.8C3 5.3 4.3 4 5.8 4H31c1.2 0 2.2.6 2.8 1.6l5.3 9.4 4.6 1.4c1.3.4 2.3 1.6 2.3 3v3.1"/><path class="vk-c" d="M10.5 23h7.5M30.5 23h7M3 23h3.5M41.5 23H46"/><path class="vk-g" d="M31.5 7h.3c.5 0 1 .3 1.2.7l3.9 7.3h-5.4z"/><path class="vk-c" d="M27 4.5v18M3 17h24"/>',[14.3,34.3]],
 ['benne','Camion benne','<path class="vk-c" d="M30 22.5V9.3c0-1.3 1.1-2.3 2.3-2.3h4.2c.9 0 1.7.5 2.1 1.3l3.7 7.2 1.6.8c.9.4 1.4 1.3 1.4 2.3v4"/><path class="vk-g" d="M33 10h3.1c.4 0 .8.2 1 .6l2.3 4.4H33z"/><path class="vk-c" d="M2.5 18.5h26.5M4 18.5L2.5 9.5h25l1.5 9"/><path class="vk-c" d="M6 13.5h20" opacity=".55"/><path class="vk-c" d="M10.5 23h3.5M22 23h9.7M38.3 23H44M2.5 23h1.5V18.5"/>',[7.3,18,35]],
 ['plateau','Plateau','<path class="vk-c" d="M30 22.5V9.3c0-1.3 1.1-2.3 2.3-2.3h4.2c.9 0 1.7.5 2.1 1.3l3.7 7.2 1.6.8c.9.4 1.4 1.3 1.4 2.3v4"/><path class="vk-g" d="M33 10h3.1c.4 0 .8.2 1 .6l2.3 4.4H33z"/><path class="vk-c" d="M2 18.5h27.5M2 18.5v-2.5M29.5 18.5v-3"/><path class="vk-c" d="M10.5 23h3.5M22 23h9.7M38.3 23H44M3 23h1"/>',[7.3,18,35]],
 ['pickup','Pick-up','<path class="vk-c" d="M3.5 22.5v-6.3h20V9.4c0-1.3 1.1-2.4 2.4-2.4h7.5c1 0 1.9.5 2.4 1.3l4.3 6.7 2.6.7c1.3.4 2.3 1.6 2.3 3v3.8"/><path class="vk-g" d="M26.5 10h6.3c.5 0 .9.2 1.1.6l3 4.4H26.5z"/><path class="vk-c" d="M3.5 16.2v-2.7"/><path class="vk-c" d="M10.5 23h7.5M30.5 23h7M3.5 23h3M41.5 23h3"/>',[14.3,34.3]]];
/* 29/11 (Cyril, planche « Styles de boutons », icônes n°4 « deux tons », trait plus fin) : dessin d'appli d'aujourd'hui,
   formes géométriques arrondies, carrosserie légèrement teintée. Mêmes clés de modèle qu'avant. */
var MV2={
 berline:{t:'M3 17V13.6c0-1 .7-1.8 1.6-2l4.6-1 3.4-3.7c.4-.5 1-.7 1.6-.7h5.6c.6 0 1.2.3 1.6.7l3.6 3.7 2.4.5c.9.2 1.6 1 1.6 2V17',d:['M9.4 10.6h15.8'],w:[9.5,22.5],x0:3,x1:29},
 suv:{t:'M3 17v-4.4c0-.9.6-1.7 1.5-1.9L8 9.8l2.4-3.8c.4-.6 1-.9 1.7-.9h9.3c.6 0 1.2.3 1.6.8l3.2 4 2.2.5c.9.2 1.6 1 1.6 1.9V17',d:['M8 9.8h18.2','M12 3h8.5'],w:[9.5,22.5],x0:3,x1:29},
 fourgonnette:{t:'M3 17V7.5C3 6.1 4.1 5 5.5 5h13.3c.7 0 1.3.3 1.8.8l4.4 5 2.6.5c1 .2 1.7 1.1 1.7 2.1V17',d:['M19 5.6v5.2h5.6'],w:[8.5,23],x0:3,x1:29.3},
 fourgon:{t:'M2.5 17V5.5C2.5 4.1 3.6 3 5 3h16.6c.8 0 1.5.4 1.9 1.1l3.2 5.6 1.9.6c.9.3 1.5 1.1 1.5 2.1V17',d:['M21.6 3.4v6.3h5'],w:[8,24],x0:2.5,x1:29.6},
 benne:{t:'M20.5 17V7.2c0-1.2 1-2.2 2.2-2.2h2.6c.8 0 1.5.4 1.9 1.1l2 3.6c.2.4.3.8.3 1.2V17',d:['M23.4 5.4v4.6h5.4','M2.5 6.5h15.8l-1.1 6.6H3.6z','M2.5 15.8v-2.7h18'],w:[6,12,24.5],x0:2.5,x1:29.5,f:['M2.5 6.5h15.8l-1.1 6.6H3.6z']},
 plateau:{t:'M20.5 17V7.2c0-1.2 1-2.2 2.2-2.2h2.6c.8 0 1.5.4 1.9 1.1l2 3.6c.2.4.3.8.3 1.2V17',d:['M23.4 5.4v4.6h5.4','M2 11.4h18.5','M2 11.4v-2.6','M2 14h18.5'],w:[6,12,24.5],x0:2,x1:29.5},
 pickup:{t:'M3 17v-5h10V7.3C13 6 14 5 15.3 5h5c.7 0 1.4.4 1.8 1l3 4.7 2.4.6c.9.2 1.5 1 1.5 2V17',d:['M15.4 5.5v5.3h8.4','M3 12V9.8'],w:[8.5,23],x0:3,x1:29}};
function vIcone(mod,cls){var v=MV2[mod]||MV2.fourgon,b='M'+v.x0+' 17';v.w.forEach(function(w){b+='H'+(w-3.3)+'M'+(w+3.3)+' 17'});b+='H'+v.x1;
 return '<svg class="vk2'+(cls?' '+cls:'')+'" viewBox="0 0 32 22" aria-hidden="true">'+(v.f||[]).concat([v.t+'H'+v.x0+'Z']).map(function(d){return '<path class="vf" d="'+d+'"/>'}).join('')+
  '<path d="'+v.t+'"/><path d="'+b+'"/>'+v.d.map(function(d){return '<path d="'+d+'"/>'}).join('')+v.w.map(function(x){return '<circle class="vw" cx="'+x+'" cy="17" r="2.5"/>'}).join('')+'</svg>'}
var VCSS='.vk2{width:100%;height:100%;overflow:visible;fill:none;stroke:currentColor;stroke-width:1;stroke-linecap:round;stroke-linejoin:round}.vk2 .vf{fill:color-mix(in srgb,currentColor 11%,transparent);stroke:none}.vk2 .vw{fill:var(--z-tile,var(--card,#fff))}'+
 '.vk{width:100%;height:100%;overflow:visible}.vk .vk-c,.vk .vk-w{fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
 '.vk .vk-g{fill:color-mix(in srgb,currentColor 9%,transparent);stroke:currentColor;stroke-width:1.1;stroke-linejoin:round;opacity:.75}'+
 '.vk .vk-h{fill:var(--n1-laiton,#A8823F)}.vk .vk-s{stroke:currentColor;stroke-width:1;stroke-linecap:round;opacity:.18}';
var css='.jr-c{display:grid;gap:10px}.jr-c .jr-h{display:flex;align-items:center;gap:10px}.jr-c .jr-h b{font-size:16px}.jr-c .jr-h small{display:block;color:var(--muted);font-size:13px;font-weight:600}'+
 '.jr-ic{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--soft,#EEF1F6)}.jr-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
 '.jr-go{width:100%;min-height:54px;font-size:16px}.jr-l{display:grid;gap:4px;font-size:14px}.jr-l span{display:flex;justify-content:space-between;gap:10px}.jr-l em{font-style:normal;color:var(--muted);font-size:12.5px}'+
 '.jr-l .btn{align-items:center!important;min-height:50px;height:auto!important;padding:8px 14px!important;text-align:left;gap:12px}.jr-l .btn b{text-align:right}'+
 '.jr-est{display:inline-block;font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--soft,#EEF1F6);color:var(--muted);margin-left:6px;vertical-align:1px}'+
 '#jr-fil{display:grid;gap:12px;margin:0 0 14px}#jr-fil .card{margin:0}'+
 '.jr-bar{display:flex;gap:5px;margin:0 0 12px}.jr-bar i{flex:1;height:5px;border-radius:9px;background:var(--line,rgba(0,0,0,.1))}.jr-bar i.ok{background:var(--n1-nuit,#262628)}.jr-bar i.cur{background:var(--n1-laiton,#A8823F)}'+
 '.jr-q{font-size:20px;font-weight:800;line-height:1.3;margin:0 0 4px}.jr-sub{color:var(--muted);font-size:13.5px;margin:0 0 14px}'+
 '.jr-big{font-size:34px;font-weight:800;text-align:center;margin:6px 0 12px;font-variant-numeric:tabular-nums}'+
 '.jr-row{display:flex;gap:8px;flex-wrap:wrap}.jr-row .btn{flex:1;min-height:48px;min-width:64px}'+
 '.jr-ch{display:grid;gap:12px}.jr-o{display:grid;gap:6px}.jr-o b{font-size:14.5px}.jr-o .jr-row .btn{min-width:0;padding:0 6px;font-size:13.5px;min-height:44px}'+
 '.jr-ok{display:flex;gap:10px;margin-top:16px}.jr-ok .btn{flex:1;min-height:52px}'+
 '.jr-hs{display:grid;gap:10px}.jr-s{display:grid;gap:8px;padding:12px;border-radius:16px;background:var(--soft,#EEF1F6)}.jr-s .jr-sh{display:flex;align-items:center;justify-content:space-between;gap:8px}'+
 '.jr-step{display:flex;align-items:center;gap:8px}.jr-step b{min-width:64px;text-align:center;font-variant-numeric:tabular-nums}.jr-step .btn{min-width:48px;min-height:44px}'+
 '.jr-s input{width:100%;min-height:42px;border-radius:12px;border:0;padding:8px 12px;font:inherit;background:var(--card,#fff);color:inherit}'+
 '.jr-m{display:grid;gap:10px}.jr-m .jr-s span{display:flex;justify-content:space-between;gap:10px;font-size:13.5px}'+
 '.jr-sw .sw:not(.on){background:var(--line,rgba(0,0,0,.15))!important;box-shadow:inset 0 0 0 1px var(--line,rgba(0,0,0,.15))}.jr-sw{display:flex;align-items:center;justify-content:space-between;gap:12px}.jr-sw span{font-weight:700}.jr-sw small{display:block;color:var(--muted);font-size:12.5px;font-weight:600;margin-top:2px}'+
 '.vh{display:grid;gap:14px}.vh-l{display:grid;gap:10px}'+
 '.vh-c{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px;border-radius:18px;border:0;font:inherit;color:inherit;background:var(--n1-calme,var(--card,#fff));box-shadow:var(--n1-pk,0 1px 3px rgba(0,0,0,.12))}'+
 '.vh-c .go{margin-left:auto;color:var(--muted);font-size:20px}.vh-t{display:grid;gap:2px;min-width:0;flex:1}.vh-t b{font-size:16px}.vh-t em,.vh-hd em{font-style:normal;font-size:12px;font-weight:800;padding:1px 7px;border-radius:6px;border:1.5px solid var(--line,rgba(0,0,0,.15));margin-left:6px;letter-spacing:.04em;vertical-align:2px}'+
 '.vh-t small{color:var(--muted);font-size:13px;font-weight:600}.vh-t .vh-m{color:var(--fg)}'+
 '.vh-i{flex:none;width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:var(--n1-bg,var(--soft,#EEF1F6));color:var(--n1-nuit,#262628)}.vh-i svg,.vh-o span svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.vh-i.lg{width:60px;height:60px;border-radius:18px}.vh-i.lg svg{width:32px;height:32px}'+
 '.vh-add{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border-radius:18px;border:2px dashed var(--line,rgba(0,0,0,.18));background:none;font:inherit;font-weight:800;color:inherit}.vh-add span{font-size:22px;line-height:1}'+
 '.vh-g,.vh-f{display:grid;gap:12px;padding:14px;border-radius:18px;background:var(--n1-calme,var(--card,#fff))}.vh-g>b{font-size:15px}'+
 '.vh label,.vh-lab{display:grid;gap:6px;font-weight:800;font-size:14.5px}.vh label small,.vh-lab small{display:block;color:var(--muted);font-weight:600;font-size:12.5px}'+
 '.vh input:not([type=date]),.vh-d input{width:100%;min-height:48px;border-radius:14px;border:0;padding:10px 14px;font:inherit;font-size:16px;background:var(--n1-bg,var(--bg));color:inherit;box-shadow:var(--n1-in,inset 0 1px 3px rgba(0,0,0,.12))}'+
 '.vh-d{display:flex!important;align-items:center;justify-content:space-between;gap:10px}.vh-d input{max-width:180px;min-height:44px}'+
 '.vh-ch{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}'+
 '.vh-o{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px 6px;border-radius:16px;border:0;font:inherit;font-weight:700;font-size:13.5px;color:inherit;background:var(--n1-bg,var(--bg));box-shadow:var(--n1-pk,0 1px 3px rgba(0,0,0,.12))}'+
 '.vh-o span{display:grid;place-items:center;color:var(--muted)}.pb-g,.nav .ico{position:relative}.pc-optm{position:absolute;top:-6px;right:-8px;width:18px;height:18px;border-radius:50%;background:var(--ca,#fff);box-shadow:0 1px 3px rgba(0,0,0,.28);display:grid;place-items:center;color:var(--n1-laiton,#A8823F);pointer-events:none}.pc-optm svg{width:12px!important;height:12px!important;stroke-width:2.2}.jr-row .btn[aria-pressed=true]{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vh-o[aria-pressed=true]{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vh-o[aria-pressed=true] span{color:var(--n1-laiton,#A8823F)}'+
 '.vh-big{display:flex;align-items:baseline;gap:10px}.vh-big input{max-width:130px;font-size:30px!important;font-weight:800;text-align:center;font-variant-numeric:tabular-nums}.vh-big span{color:var(--muted);font-weight:700}.vh-big.sm input{font-size:22px!important;max-width:110px}'+
 '.vh-bs{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}.vh-b{font-size:12px;font-weight:800;padding:3px 9px;border-radius:999px;background:var(--n1-bg,var(--soft,#EEF1F6));color:var(--muted)}.vh-b.wa{background:color-mix(in srgb,var(--n1-warn,#C98A1B) 18%,transparent);color:var(--n1-warn,#9A6A10)}.vh-b.al{background:color-mix(in srgb,var(--n1-alert,#B9577A) 18%,transparent);color:var(--n1-alert,#B9577A)}'+
 '.vh-hd{display:flex;gap:14px;align-items:center}.vh-hd b{font-size:19px}.vh-hd small{display:block;color:var(--muted);font-weight:600}'+
 '.vh-k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.vh-k div{padding:12px 8px;border-radius:16px;background:var(--n1-calme,var(--card,#fff));text-align:center}.vh-k b{display:block;font-size:20px;font-variant-numeric:tabular-nums}.vh-k small{color:var(--muted);font-weight:600;font-size:12px}'+
 '.vh-sec{display:grid;gap:6px;padding:14px;border-radius:18px;background:var(--n1-calme,var(--card,#fff))}.vh-r{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;border-top:1px solid var(--line,rgba(0,0,0,.08));padding-top:6px}.vh-r em{font-style:normal;color:var(--muted)}.vh-r b{white-space:nowrap}'+
 '.vh-pick{display:grid;gap:8px}.vh-pick .vh-tick{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;box-shadow:var(--n1-in,inset 0 1px 3px rgba(0,0,0,.12));color:transparent}.vh-pick .vh-tick svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.4}'+
 '.vh-pick.on .vh-c{box-shadow:0 0 0 2px var(--n1-nuit,#262628)}.vh-pick.on .vh-tick{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vh-qui{padding:0 6px}.vh-qui small{color:var(--muted);font-weight:700}'+
 VCSS+'.vh-i .vk{width:40px;height:27px}.vh-i.lg .vk{width:50px;height:33px}.vh-i svg.vk,.vh-o span svg.vk{fill:none;stroke:none}.vh-m .vh-o span svg.vk{width:58px;height:38px}.vk .vk-h{stroke:none}'+'.vh-m{grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}.vh-m .vh-o{padding:10px 6px 9px;gap:4px;font-size:12.5px}.vh-m .vh-o span{width:62px;height:40px;color:var(--n1-nuit,#262628)}.vh-m .vh-o[aria-pressed=true] span{color:var(--n1-nuit-fg,#fff)}.vh-m .vh-o[aria-pressed=true] .vk-h{fill:#D4B483}'+'.cad-big{margin:0;font-size:34px;font-weight:800;letter-spacing:-.02em;line-height:1.1}.cad-big small{display:block;font-size:14px;font-weight:600;color:var(--muted);letter-spacing:0;margin-top:4px}'+'.cad-t{display:grid;gap:0}.cad-t>div{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.cad-t b{display:block;font-size:14.5px}.cad-t small{display:block;color:var(--muted);font-size:12.5px;font-weight:600}.cad-t>div>span:nth-child(2){text-align:right;font-size:13.5px;font-weight:700}'+'.cad-t em{font-style:normal;font-weight:800;font-size:13px;padding:4px 8px;border-radius:999px;background:var(--soft,#EEF1F6)}.cad-n{color:var(--muted);font-size:13.5px;line-height:1.45}'+'.cad-jp-l{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-weight:600}.cad-jp-l input{width:130px;text-align:right;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card,#fff);color:var(--fg)}'+'.cad-r{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.cad-r:first-of-type{border-top:0}.cad-r b{display:block}.cad-r small{display:block;color:var(--muted);font-size:13px;font-weight:600}.cad-r .btn{flex:none}'+'.jr-four{margin-top:12px;padding:12px;border-radius:16px;background:var(--soft,#EEF1F6);display:grid;gap:8px}.jr-four b{font-size:14.5px}'+
 '@media print{body>*:not(#jr-print){display:none!important}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var IC={rythme:I('<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2"/>'),route:I('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>'),
 horloge:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'),
 equipe:I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>'),
 coche:I('<path d="M4 12.5l5 5L20 6.5"/>'),
 plus:I('<path d="M12 5v14M5 12h14"/>'),moins:I('<path d="M5 12h14"/>'),
 perso:I('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
 retirer:I('<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>')};
/* 8/12 Cyril : toutes les fenêtres en tuiles (bloc noir = le plus important, rien ne défile, tuiles à peu près carrées) */
function rfT(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
/* 11/12 consigne Cyril (pour toutes les fenêtres des pages) : plus de grandes tuiles dans les fenêtres, des LIGNES comme les listes
   des pages (lignes.js) : icône carrée noire, nom + petite phrase grise, valeur ou chevron à droite, point rouge si problème.
   tu() et grille() gardent leurs attributs (data-…, id) : tout reste branché. Sans le nouveau style, les tuiles d'avant. */
function nl(){return !!(window.NSL&&document.documentElement.classList.contains('ns'))}
function L(at,ic,b,s,v,o){o=o||{};return NSL.li({at:at,ic:ic,b:b,s:s,v:v,al:o.al,on:o.on,go:o.go,cl:o.cl})}
function C(b,inp,o){o=o||{};return NSL.champ({b:b,s:o.s,in:inp,haut:o.haut,ic:o.ic})}
/* une ligne avec − et + à droite (horaire, heures en plus) */
function PM(ic,b,s,v,am,ap,lm,lp){return '<div class="nsl-r nsl-nb nsl-st"><span class="nsl-i">'+ic+'</span><span class="nsl-x"><b>'+esc(b)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</span><span class="nsl-v">'+esc(v)+'</span><span class="nsl-pm"><button type="button" '+am+' aria-label="'+esc(lm)+'">'+IC.moins+'</button><button type="button" '+ap+' aria-label="'+esc(lp)+'">'+IC.plus+'</button></span></div>'}
function tu(at,ic,b,sm,det,cl){if(nl()){cl=cl||'';var dt=det?det.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim():'',al=/\bal\b/.test(cl)||!!(det&&/<em(?![^>]*class="ok")/.test(det));
  return NSL.li({at:at,ic:ic,b:esc(b),s:[sm?esc(sm):'',dt].filter(Boolean).join(' · '),al:al,on:/\bon\b/.test(cl),cl:cl.replace(/\b(al|on)\b/g,'').trim(),html:true})}
 var t=at?'button':'div';return '<'+t+(at?' type="button" ':' ')+'class="rs-t rs-b'+(at?'':' iv-nb')+(cl?' '+cl:'')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+(det?'<span class="iv-d">'+det+'</span>':'')+'</'+t+'>'}
function grille(T,id,titre){if(nl())return NSL.zone(NSL.grp(titre||'',T),id);if(id)return grille(T,''+id+'');return '<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(T.length,6)+'">'+T.join('')+'</div></div>'}
function hd(k,n,u,sub){return '<div class="rf-xhd" hidden data-k="'+esc(k)+'" data-n="'+esc(n)+'" data-u="'+esc(u||'')+'" data-s="'+esc(sub||'')+'"></div>'}


/* ---------- carte « Journée » dans le chantier ---------- */
function carteChantier(c){if(c.st==='done'||!onJ())return '';var d=jourIso(0);secoursCalendrier();var j=journee(d,c.id,false);
 if(!j||(j.dep==null&&j.four==null&&j.cal==null))return '<div class="card jr-c" id="jr-ch"><div class="jr-h"><span class="jr-ic">'+IC.route+'</span><span><b>Journée sur ce chantier</b><small>Ouvre votre GPS. Cliky calcule votre arrivée : rien à toucher sur place.</small></span></div>'+
  '<button type="button" class="btn go jr-go" data-jrgo="'+esc(c.id)+'">J\'y vais</button></div>';
 if(j.ok)return '<div class="card jr-c" id="jr-ch"><div class="jr-h"><span class="jr-ic">'+IC.coche+'</span><span><b>Journée enregistrée</b><small>'+hmLong(j.arr)+' → '+hmLong(j.fin)+' · '+(j.pers||1)+' personne'+((j.pers||1)>1?'s':'')+' · '+hFr(j.h)+' h ajoutées au chantier</small></span></div>'+
  '<button type="button" class="btn" data-jrrecap="'+esc(c.id)+'">Revoir le récap</button></div>';
 var a=arrivee(j,c),f=finDe(j);
 return '<div class="card jr-c" id="jr-ch"><div class="jr-h"><span class="jr-ic">'+IC.horloge+'</span><span><b>Arrivé vers '+hmLong(a.m)+'<span class="jr-est">estimée</span></b><small>'+esc(a.det)+'</small></span></div>'+
  (f.src==='auto'?'<p class="hint">Arrêté d\'office à 18 h. Le récap prend 20 secondes.</p>':'<p class="hint">Le soir, un récap de 20 secondes. Oublié ? Arrêt d\'office à 18 h.</p>')+
  '<button type="button" class="btn go jr-go" data-jrrecap="'+esc(c.id)+'">Faire le récap du jour</button></div>'}

/* ---------- « Liste donnée au fournisseur » en bas des fournitures ---------- */
function fourDonne(ch,f){var j=journee(jourIso(0),ch,true);j.four=maintenant();j.fo=f?{id:f.id,nom:f.nom,adr:f.adresse}:null;j.ok=false;save();if(f)route2(depart(),f.adresse);
 X.toast('Liste donnée'+(f?' chez '+f.nom:'')+' ✓','Arrivée recalculée vers '+hmLong(arrivee(j,CH[ch]).m)+'.');majPartout()}
function choixFo(ch,FA){if(rfT()){X.xopen('Chez quel fournisseur ?','Cliky calcule le trajet jusqu\'au chantier depuis là',grille(FA.map(function(f){return tu('data-jrfo="'+esc(ch+'|'+f.id)+'"',IC.route,f.nom,f.adresse)}).concat([tu('data-jrfo="'+esc(ch+'|')+'"',IC.plus,'Un autre fournisseur','Détour réglé dans Mes véhicules')])),'<button type="button" class="btn go" data-xclose>Retour</button>');return}
 X.xopen('Chez quel fournisseur ?','Cliky calcule le trajet jusqu\'au chantier depuis là','<div class="jr-c" style="display:grid;gap:8px">'+
 FA.map(function(f){return '<button type="button" class="btn" data-jrfo="'+esc(ch+'|'+f.id)+'" style="justify-content:flex-start;text-align:left"><span><b>'+esc(f.nom)+'</b><br><small style="color:var(--muted)">'+esc(f.adresse)+'</small></span></button>'}).join('')+
 '<button type="button" class="btn" data-jrfo="'+esc(ch+'|')+'">Un autre fournisseur</button></div>','')}
function blocFournisseur(c){if(c.st==='done'||!onJ())return '';var j=journee(jourIso(0),c.id,false);
 if(j&&j.four!=null)return '<div class="jr-four" id="jr-four"><b>✓ Liste donnée '+(foDe(j)?'chez '+esc(j.fo.nom):'au fournisseur')+' à '+hmLong(j.four)+'</b><span class="hint">Votre arrivée sur le chantier est recalculée depuis là. Un oubli ? La liste est juste au-dessus.</span>'+
  '<div class="jr-row"><button type="button" class="btn" data-jrlst>Revoir la liste</button><button type="button" class="btn" data-jrfx="'+esc(c.id)+'">Annuler l\'heure</button></div></div>';
 return '<div class="jr-four" id="jr-four"><b>Au comptoir du fournisseur ?</b><span class="hint">Donnez la liste ci-dessus, puis touchez ce bouton : Cliky note l\'heure et recalcule votre arrivée.</span>'+
  '<button type="button" class="btn go jr-go" data-jrfv="'+esc(c.id)+'">Liste donnée au fournisseur ✓</button></div>'}

/* ---------- fil de l'Accueil ---------- */
function fil(){var v=$('#v-accueil');if(!v)return;var f=$('#jr-fil');
 if(!f){f=document.createElement('div');f.id='jr-fil';var acc=$('#acc',v);if(acc)acc.parentNode.insertBefore(f,acc);else v.insertBefore(f,v.firstChild)}
 var h='',now=maintenant(),d=jourIso(0);
 if(onJ())aujourdhui().forEach(function(j){if(j.ok)return;var c=CH[j.ch],a=arrivee(j,c),fi=finDe(j),soir=now>=16*60;
  h+='<div class="card jr-c"><div class="jr-h"><span class="jr-ic">'+IC.horloge+'</span><span><b>'+esc(c.n)+' · arrivé vers '+hmLong(a.m)+'<span class="jr-est">estimée</span></b><small>'+
   (fi.src==='auto'?'Arrêté d\'office à 18 h. Il ne manque que votre récap.':soir?'Fin de journée : votre récap prend 20 secondes.':esc(a.det))+'</small></span></div>'+
   (soir||fi.src==='auto'?'<button type="button" class="btn go jr-go" data-jrrecap="'+esc(c.id)+'">Faire le récap du jour</button>':'')+'</div>'});
 if(onJ()&&!aujourdhui().length){var e=evJour(d).map(chDeEv).filter(function(c){return c&&c.st!=='done'})[0];
  if(e)h+='<div class="card jr-c"><div class="jr-h"><span class="jr-ic">'+IC.route+'</span><span><b>Aujourd\'hui : '+esc(e.n)+'</b><small>'+esc(e.v)+' · touchez en partant, Cliky s\'occupe de l\'heure.</small></span></div><button type="button" class="btn go jr-go" data-jrgo="'+esc(e.id)+'">J\'y vais</button></div>'}
 h+=filEcheances();
 h+=filCadences();
 var q=questionHS();if(q)h+='<div class="card jr-c"><div class="jr-h"><span class="jr-ic">'+IC.equipe+'</span><span><b>Des heures en plus '+(q===d?'aujourd\'hui':'hier')+' ?</b><small>Pour votre équipe. Vous seul décidez.</small></span></div>'+
  '<div class="jr-row"><button type="button" class="btn" data-jrhsrien="'+q+'">Rien</button><button type="button" class="btn go" data-jrhs="'+q+'">Ouvrir mon équipe</button></div></div>';
 var m=moisHS(d.slice(0,7));if(m.total&&onH())h+='<button type="button" class="card jr-c" data-jrmois style="text-align:left;width:100%"><div class="jr-h"><span class="jr-ic">'+IC.equipe+'</span><span><b>Heures sup de '+moisNom(d)+' : '+hmLong(m.total*60)+'</b><small>Récap par salarié, à imprimer ou à envoyer au comptable ›</small></span></div></button>';
 f.innerHTML=h;f.hidden=!h}

/* ---------- récap du soir (une question à la fois) ---------- */
var RC=null;
function recap(id){var c=CH[id];if(!c)return;var d=jourIso(0),j=journee(d,id,true);secoursCalendrier();
 if(j.dep==null&&j.four==null&&j.cal==null)j.cal=8*60;
 var a=arrivee(j,c),fi=finDe(j),O=(window.PCX&&PCX.avLignes?PCX.avLignes(c):c.ouv).map(function(o,i){return [o.i!=null?o.i:String(i),o]}).filter(function(x){return x[1][2]<100||(j.fait&&j.fait[x[0]]!=null)});/* 10/12 travaux en plus compris (clé 's'+id) */
 RC={carb:null,id:id,k:0,arr:j.arr!=null?j.arr:a.m,arrSrc:j.arrSrc||a.src,det:a.det,fin:j.fin!=null?j.fin:fi.m,finSrc:j.finSrc||fi.src,pers:j.pers||REG.pers||1,pause:j.pause!=null?j.pause:REG.pause,
  fait:Object.assign({},j.fait||{}),O:O,av:{}};O.forEach(function(x){RC.av[x[0]]=x[1][2];if(RC.fait[x[0]]==null)RC.fait[x[0]]=x[1][2]});
 RC.vehs=(j.vehs||vehDefaut(c)).filter(vehDe);RC.cond=Object.assign({},j.cond||{});RC.vehs.forEach(function(id){var v=vehDe(id);if(!RC.cond[id]&&v&&(v.ass||[]).length===1)RC.cond[id]=v.ass[0]});
 if(j.ok)RC.k=99;rcRendre()}
function etapes(){return ['arr','fait','pers','fin'].concat(VEHS().length>1?['veh']:[],['recap'])}
function rcRendre(){var ETAPES=RC.E=etapes();if(RC.k>=ETAPES.length)RC.k=ETAPES.length-1;var c=CH[RC.id],e=ETAPES[RC.k],h='<div class="jr-bar">'+ETAPES.map(function(_,i){return '<i class="'+(i<RC.k?'ok':i===RC.k?'cur':'')+'"></i>'}).join('')+'</div>';
 if(e==='arr')h+='<p class="jr-q">Vous êtes arrivé vers '+hmLong(RC.arr)+' ?</p><p class="jr-sub">'+(RC.arrSrc==='modifiee'?'Heure corrigée par vous.':'Estimée : '+esc(RC.det)+'.')+'</p>'+
  '<div class="jr-big">'+hm(RC.arr)+'</div><div class="jr-row"><button type="button" class="btn" data-jra="-15">− 15 min</button><button type="button" class="btn" data-jra="15">+ 15 min</button></div>'+
  '<div class="jr-ok"><button type="button" class="btn go" data-jrn>C\'est bon</button></div>';
 if(e==='fait')h+='<p class="jr-q">Qu\'avez-vous fait aujourd\'hui ?</p><p class="jr-sub">Touchez où en est chaque ligne. Rien à écrire.</p><div class="jr-ch">'+
  (RC.O.length?RC.O.map(function(x){var i=x[0],v=RC.fait[i],a=RC.av[i];
   return '<div class="jr-o"><b>'+esc(x[1][0])+'</b><div class="jr-row">'+[[a,'Pas touché'],[25,'25 %'],[50,'50 %'],[75,'75 %'],[100,'Fini']].filter(function(p,k){return k===0||p[0]>a}).map(function(p){
    return '<button type="button" class="btn" data-jrf="'+i+'" data-v="'+p[0]+'" aria-pressed="'+(v===p[0])+'">'+p[1]+'</button>'}).join('')+'</div></div>'}).join(''):'<p class="hint">Toutes les lignes sont déjà finies.</p>')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-jrb>← Retour</button><button type="button" class="btn go" data-jrn>Continuer</button></div>';
 if(e==='pers')h+='<p class="jr-q">Vous étiez combien sur le chantier ?</p><p class="jr-sub">Vous compris. Ça sert seulement au coût du chantier.</p><div class="jr-row">'+[1,2,3,4,5].map(function(n){
   return '<button type="button" class="btn" data-jrp="'+n+'" aria-pressed="'+(RC.pers===n)+'">'+n+(n===5?' et +':'')+'</button>'}).join('')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-jrb>← Retour</button></div>';
 if(e==='fin')h+='<p class="jr-q">'+(RC.finSrc==='auto'?'Arrêté d\'office à 18 h. Vous avez fini vers quelle heure ?':'Vous finissez à '+hmLong(RC.fin)+' ?')+'</p><p class="jr-sub">Et la pause de midi, retirée des heures.</p>'+
  '<div class="jr-big">'+hm(RC.fin)+'</div><div class="jr-row"><button type="button" class="btn" data-jre="-15">− 15 min</button><button type="button" class="btn" data-jre="15">+ 15 min</button></div>'+
  '<p class="jr-sub" style="margin:14px 0 6px">Pause de midi</p><div class="jr-row">'+[[0,'Aucune'],[30,'30 min'],[60,'1 h'],[90,'1 h 30']].map(function(p){return '<button type="button" class="btn" data-jrz="'+p[0]+'" aria-pressed="'+(RC.pause===p[0])+'">'+p[1]+'</button>'}).join('')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-jrb>← Retour</button><button type="button" class="btn go" data-jrn>C\'est bon</button></div>';
 if(e==='veh')h+='<p class="jr-q">Quel véhicule aujourd\'hui ?</p><p class="jr-sub">Un ou plusieurs. Les kilomètres comptent pour chacun.</p><div class="vh-l">'+VEHS().map(function(v){var on=RC.vehs.indexOf(v.id)>=0,A=v.ass||[];
   return '<div class="vh-pick'+(on?' on':'')+'"><button type="button" class="vh-c" data-rcv="'+v.id+'" aria-pressed="'+on+'"><span class="vh-i">'+vIcone(v.mod)+'</span><span class="vh-t"><b>'+esc(v.nom)+(v.plaque?' <em>'+esc(v.plaque)+'</em>':'')+'</b><small>'+(A.length?A.map(nomP).join(', '):'Personne d\'attribué')+'</small></span><span class="vh-tick">'+IC.coche+'</span></button>'+
    (on&&A.length>1?'<div class="vh-qui"><small>Qui conduisait ?</small><div class="jr-row">'+A.map(function(a){return '<button type="button" class="btn" data-rcc="'+v.id+'" data-p="'+a+'" aria-pressed="'+(RC.cond[v.id]===a)+'">'+esc(nomP(a))+'</button>'}).join('')+'</div></div>':'')+'</div>'}).join('')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-jrb>← Retour</button><button type="button" class="btn go" data-jrn>C\'est bon</button></div>';
 if(e==='recap'){var t=Math.max(0,RC.fin-RC.arr-RC.pause),tot=Math.round(t/60*RC.pers*4)/4,ch=RC.O.filter(function(x){return RC.fait[x[0]]!==RC.av[x[0]]});
  h+='<p class="jr-q">Tout est bon ?</p><p class="jr-sub">Touchez une ligne pour la changer.</p><div class="jr-l">'+
   '<button type="button" class="btn" data-jrk="0" style="justify-content:space-between;display:flex"><span>Arrivée</span><b>'+hmLong(RC.arr)+(RC.arrSrc==='modifiee'?'':' (estimée)')+'</b></button>'+
   '<button type="button" class="btn" data-jrk="1" style="justify-content:space-between;display:flex"><span>Avancement</span><b>'+(ch.length?ch.map(function(x){return esc(x[1][0])+' → '+RC.fait[x[0]]+' %'}).join(', '):'inchangé')+'</b></button>'+
   '<button type="button" class="btn" data-jrk="2" style="justify-content:space-between;display:flex"><span>Personnes</span><b>'+RC.pers+'</b></button>'+
   '<button type="button" class="btn" data-jrk="3" style="justify-content:space-between;display:flex"><span>Fin · pause</span><b>'+hmLong(RC.fin)+' · '+(RC.pause?duree(RC.pause):'sans pause')+'</b></button>'+trajLigne()+'</div>'+
   '<div class="jr-big" style="font-size:24px;margin-top:14px">'+hFr(tot)+' h <small style="font-size:14px;color:var(--muted)">de main-d\'œuvre</small></div>'+
   '<p class="hint" style="text-align:center">'+duree(t)+(RC.pers>1?' × '+RC.pers+' personnes':'')+', ajoutées au coût réel de '+esc(c.n)+'.</p>'+
   '<div class="jr-ok"><button type="button" class="btn" data-jrb>← Retour</button><button type="button" class="btn go" data-jrv>Valider la journée</button></div>'}
 if(rfT())return rcRendre2(c,e);
 X.xopen('Récap du jour',c.n+' · '+jourTxt(jourIso(0)),'<div id="jr-rc">'+h+'</div>','',rcLier)}
/* 8/12 Cyril : le récap du soir en tuiles : la réponse en grand dans le bloc noir, les choix en tuiles, Retour / Continuer en bas (mêmes branchements) */
/* 8/12 20h34 Cyril « le récap du jour on ne comprend pas grand-chose » : chaque étape = UNE vraie question dans le bloc noir,
   la réponse en grand dessous ; chaque tuile dit ce qu'elle fait en clair (l'heure qu'on obtient, le % qu'on met) ; la pause a ses 4 tuiles. */
function rcRendre2(c,e){var T=[],H='',n=RC.E.length,pas='Étape '+(RC.k+1)+' sur '+n,ret='<button type="button" class="btn" data-jrb>Retour</button>',pied=ret+'<button type="button" class="btn go" data-jrn>C\'est bon</button>';
 var PS=[[0,'Sans pause'],[30,'30 min'],[60,'1 h'],[90,'1 h 30']],hl=function(m){return hmLong(m)};
 if(e==='arr'){H=hd('À quelle heure êtes-vous arrivé ?',hm(RC.arr),'',RC.arrSrc==='modifiee'?'Heure corrigée par vous':RC.arrSrc==='calendrier'?'Heure prévue dans votre calendrier':'Calculée : '+RC.det);
  T=[tu('data-jra="-15"',IC.moins,'Arrivé à '+hl(RC.arr-15),'15 min plus tôt'),tu('data-jra="15"',IC.plus,'Arrivé à '+hl(RC.arr+15),'15 min plus tard')];pied='<button type="button" class="btn go" data-jrn>Oui, c\'est ça</button>'}
 if(e==='fait'){H=hd('Où en sont les travaux ?',RC.O.length?RC.O.length+' travau'+(RC.O.length>1?'x':'')+' en cours':'Rien en cours','','Touchez un travail s\'il a avancé aujourd\'hui');
  T=RC.O.length?RC.O.map(function(x){var i=x[0],v=RC.fait[i],a=RC.av[i],ch=v!==a,V=[a].concat([25,50,75,100].filter(function(z){return z>a})),nx=V[(V.indexOf(v)+1)%V.length];
   return tu('data-jrcy="'+i+'"',ch?IC.coche:IC.rythme,x[1][0],(v===100?'Fini':v+' % fait')+(ch?' (hier '+a+' %)':'')+' · touchez : '+(nx===100?'fini':nx===a?'pas avancé':nx+' %'),null,ch?'on':'')}):[tu('',IC.coche,'Tout est fini','Aucun travail en cours sur ce chantier')];
  pied=ret+'<button type="button" class="btn go" data-jrn>C\'est bon</button>'}
 if(e==='pers'){H=hd('Combien étiez-vous sur le chantier ?',RC.pers+(RC.pers>=5?' et +':''),RC.pers>1?'personnes':'personne','Vous compris · sert au coût du chantier');
  T=[1,2,3,4,5].map(function(k){return tu('data-jrp="'+k+'"',k>1?IV.gens:IC.perso,k===1?'Seul':k+(k===5?' et plus':' personnes'),k===1?'Vous seul':'Vous + '+(k-1)+(k===5?' ou plus':''),null,RC.pers===k?'on':'')});pied=ret}
 if(e==='fin'){H=hd(RC.finSrc==='auto'?'Arrêté d\'office à 18 h : vous avez fini à quelle heure ?':'À quelle heure avez-vous fini ?',hm(RC.fin),'',RC.pause?'Pause de midi '+duree(RC.pause)+', retirée des heures':'Sans pause de midi');
  T=[tu('data-jre="-15"',IC.moins,'Fini à '+hl(RC.fin-15),'15 min plus tôt'),tu('data-jre="15"',IC.plus,'Fini à '+hl(RC.fin+15),'15 min plus tard')].concat(PS.map(function(p){return tu('data-jrz="'+p[0]+'"',IC.horloge,p[1],p[0]?'Pause de midi':'Pas de pause de midi',null,RC.pause===p[0]?'on':'')}))}
 if(e==='veh'){H=hd('Avec quel véhicule ?',RC.vehs.length?RC.vehs.length+' choisi'+(RC.vehs.length>1?'s':''):'Aucun','','Un ou plusieurs : les kilomètres comptent pour chacun');
  VEHS().forEach(function(v){var on=RC.vehs.indexOf(v.id)>=0,A=v.ass||[];T.push(tu('data-rcv="'+v.id+'"',vIcone(v.mod),v.nom,A.length?A.map(nomP).join(', '):'Personne d\'attribué',null,on?'on':''));
   if(on&&A.length>1)A.forEach(function(a){T.push(tu('data-rcc="'+v.id+'" data-p="'+a+'"',IV.gens,nomP(a),'Conduisait '+v.nom,null,RC.cond[v.id]===a?'on':''))})})}
 if(e==='recap'){var t=Math.max(0,RC.fin-RC.arr-RC.pause),tot=Math.round(t/60*RC.pers*4)/4,ch=RC.O.filter(function(x){return RC.fait[x[0]]!==RC.av[x[0]]});
  H=hd('Votre journée : tout est juste ?',hFr(tot)+' h',RC.pers>1?'de travail à '+RC.pers:'de travail',hl(RC.arr)+' → '+hl(RC.fin)+(RC.pause?' − '+duree(RC.pause)+' de pause':'')+' = '+duree(t)+(RC.pers>1?' × '+RC.pers:''));
  T=[tu('data-jrk="0"',IC.horloge,'Arrivé à '+hl(RC.arr),'Touchez pour changer'),tu('data-jrk="3"',IC.horloge,'Fini à '+hl(RC.fin),RC.pause?'Pause '+duree(RC.pause):'Sans pause'),
   tu('data-jrk="2"',RC.pers>1?IV.gens:IC.perso,RC.pers>1?RC.pers+' personnes':'Seul','Sur le chantier'),tu('data-jrk="1"',IC.rythme,ch.length?ch.length+' travau'+(ch.length>1?'x':'')+' avancé'+(ch.length>1?'s':''):'Rien n\'a avancé',ch.length?ch.map(function(x){return x[1][0]+' '+RC.fait[x[0]]+' %'}).join(', '):'Touchez pour changer')];
  var tr=document.createElement('div');tr.innerHTML=trajLigne();[].forEach.call(tr.children,function(z){var sp=z.querySelector('span'),bb=z.querySelector('b'),sm=sp&&sp.querySelector('small'),at=z.dataset.jrvh!=null?'data-jrvh':'';if(sm)sm.remove();T.push(tu(at,IC.route,sp?sp.textContent:'Trajets',(bb?bb.textContent:'')+(sm?' · '+sm.textContent:''),null,at?'al':''))});
  pied=ret+'<button type="button" class="btn go" data-jrv>Valider la journée</button>'}
 X.xopen('Récap du jour',c.n+' · '+pas,H+grille(T,'jr-rc'),pied,rcLier)}
function rcLier(){var b=$('#jr-rc');if(!b)return;
 var f=function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
  if(s.jrcy!=null){var i=s.jrcy,a=RC.av[i],V=[a].concat([25,50,75,100].filter(function(x){return x>a})),k=V.indexOf(RC.fait[i]);RC.fait[i]=V[(k+1)%V.length];return rcRendre()}
  if(s.jra){RC.arr+=+s.jra;RC.arrSrc='modifiee';return rcRendre()}
  if(s.jre){RC.fin=Math.min(23*60,RC.fin+(+s.jre));RC.finSrc='modifiee';return rcRendre()}
  if(s.jrz!=null){RC.pause=+s.jrz;return rcRendre()}
  if(s.jrf!=null){RC.fait[s.jrf]=+s.v;return rcRendre()}
  if(s.jrp){RC.pers=+s.jrp;RC.k++;return rcRendre()}
  if(s.jrk!=null){RC.k=+s.jrk;return rcRendre()}
  if(s.jrn!=null){if(RC.E[RC.k]==='veh')RC.carb=null;RC.k++;return rcRendre()}
  if(s.jrb!=null){RC.k=Math.max(0,RC.k-1);return rcRendre()}
  if(s.rcv){var i=RC.vehs.indexOf(s.rcv);if(i<0){RC.vehs.push(s.rcv);var v=vehDe(s.rcv);if(v&&(v.ass||[]).length===1)RC.cond[s.rcv]=v.ass[0]}else RC.vehs.splice(i,1);RC.carb=null;return rcRendre()}
  if(s.rcc){RC.cond[s.rcc]=s.p;return rcRendre()}
  if(s.jrv!=null)return valider()};
 b.addEventListener('click',f);var ft=$('#x-foot');if(ft){ft._rc=f;if(!ft._rcOn){ft._rcOn=1;ft.addEventListener('click',function(ev){if(ft._rc&&$('#jr-rc'))ft._rc(ev)})}}}
function trajLigne(){var T=RC.carb;if(!T){var sync=true;coutTrajet(journee(jourIso(0),RC.id,true),CH[RC.id],RC.vehs,function(x){RC.carb=x;if(!sync&&RC.E[RC.k]==='recap'&&$('#jr-rc'))rcRendre()});sync=false;T=RC.carb;
  if(!T)return '<div class="btn" style="justify-content:space-between;display:flex"><span>Trajets</span><b>calcul…</b></div>'}
 var lig=function(g,d,attr){return '<'+(attr?'button type="button" '+attr:'div')+' class="btn jr-tr" style="justify-content:space-between;display:flex"><span style="display:flex!important;flex-direction:column;align-items:flex-start;text-align:left;flex:1;min-width:0">'+g+'</span><b style="flex:none">'+d+'</b></'+(attr?'button':'div')+'>'};
 if(T.err==='veh')return lig('Trajets · '+T.km+' km','Ajoutez votre véhicule ›','data-jrvh');
 if(T.err==='choix')return lig('Trajets · '+T.km+' km','Aucun véhicule choisi');
 if(T.L==null)return lig('Trajets',esc(T.err));
 return T.L.map(function(x){var v=vehDe(x.veh)||{nom:'Véhicule'},n=VEHS().length>1?esc(v.nom)+' · ':'';
  if(x.err)return lig(n+'Trajets · '+T.km+' km',x.err==='prix'?'Notez son prix ›':'À régler ›','data-jrvh');
  return lig(n+'Trajets · '+x.km+' km<small style="display:block;color:var(--muted);font-size:12px;font-weight:600">'+fr2(x.q)+' '+x.u+' × '+fr2(x.prix,3)+' € ('+esc(x.src)+')'+(RC.cond[x.veh]?' · '+esc(nomP(RC.cond[x.veh])):'')+'</small>',fr2(x.eur)+' €')}).join('')}
function valider(){var c=CH[RC.id],d=jourIso(0),j=journee(d,RC.id,true),t=Math.max(0,RC.fin-RC.arr-RC.pause),tot=Math.round(t/60*RC.pers*4)/4;
 c.mo=c.mo||{prev:0,reel:0,taux:0};if(j.ok&&j.h)c.mo.reel=Math.max(0,Math.round((c.mo.reel-j.h)*100)/100);c.mo.reel=Math.round((c.mo.reel+tot)*100)/100;
 var cad=[];RC.O.forEach(function(x){var i=String(x[0]),v=RC.fait[i],sp=i.charAt(0)==='s'?(c.sup||[]).filter(function(y){return 's'+y.id===i})[0]:null,o=sp?null:c.ouv[+i],av=sp?(+sp.v||0):o?o[2]:null;if(av==null)return;if(v!=null&&v!==av){cad.push([x[1][0],av,v]);if(sp)sp.v=v;else o[2]=v}});
 Object.assign(j,{arr:RC.arr,arrSrc:RC.arrSrc,fin:RC.fin,finSrc:RC.finSrc,pers:RC.pers,pause:RC.pause,fait:RC.fait,h:tot,ok:true,cad:cad});
 c.trajets=(c.trajets||[]).filter(function(x){return x.d!==d});j.traj=null;j.vehs=RC.vehs.slice();j.cond=Object.assign({},RC.cond);
 if(RC.carb&&RC.carb.L){var V=RC.carb.L.filter(function(x){return x.eur!=null}).map(function(x){return Object.assign({cond:RC.cond[x.veh]||null},x)});
  if(V.length){c.trajets.push({d:d,km:RC.carb.km,eur:Math.round(V.reduce(function(a,x){return a+x.eur},0)*100)/100,vehs:V});j.traj=c.trajets[c.trajets.length-1]}}
 REG.pause=RC.pause;REG.pers=RC.pers;save();X.saveCH();X.xclose();
 if(X.updPin)try{X.updPin(c,X.avc(c))}catch(e){}
 X.toast('Journée enregistrée',hFr(tot)+' h'+(j.traj?' et '+fr2(j.traj.eur)+' € de trajet':'')+' ajoutés à '+c.n+'.');majPartout()}

/* ---------- heures sup ---------- */
function questionHS(){if(!EQ.length||!onH())return null;var now=maintenant(),d0=jourIso(0),d1=jourIso(-1),fait=lget('pc-hs-q',{});
 if(now>=16*60&&!fait[d0])return d0;if(now<12*60&&!fait[d1])return d1;return null}
function marquer(d){var f=lget('pc-hs-q',{});f[d]=1;lset('pc-hs-q',f)}
var HQ=null;
function feuilleHS(d){HQ={d:d,L:{}};EQ.forEach(function(s){var ex=HS.filter(function(x){return x.d===d&&x.s===s.id})[0];HQ.L[s.id]={h:ex?ex.h:0,ch:ex?ex.ch:(aujourdhui()[0]||{}).ch||'',m:ex?ex.m:''}});hsRendre()}
function chOptions(v){return '<option value="">Sans chantier</option>'+Object.keys(CH).filter(function(k){return CH[k].st!=='done'||k===v}).map(function(k){return '<option value="'+esc(k)+'"'+(k===v?' selected':'')+'>'+esc(CH[k].n)+'</option>'}).join('')}
function hsRendre(){if(rfT())return hsRendre2();var h='<p class="jr-sub">Ajoutez des heures à qui vous voulez. Personne d\'autre ne les saisit.</p><div class="jr-hs">'+EQ.map(function(s){var x=HQ.L[s.id];
  return '<div class="jr-s"><div class="jr-sh"><b>'+esc(s.p)+'</b><small style="color:var(--muted)">'+s.h+' h par semaine</small></div>'+
   '<div class="jr-step"><button type="button" class="btn" data-hsm="'+s.id+'" aria-label="Moins 30 minutes">−</button><b>'+(x.h?'+ '+hmLong(x.h*60):'Rien')+'</b><button type="button" class="btn" data-hsp="'+s.id+'" aria-label="Plus 30 minutes">+</button></div>'+
   (x.h?'<select data-hsc="'+s.id+'" aria-label="Chantier">'+chOptions(x.ch)+'</select><input data-hst="'+s.id+'" value="'+esc(x.m)+'" placeholder="Motif (facultatif)" aria-label="Motif">':'')+'</div>'}).join('')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-hseq>Mon équipe</button><button type="button" class="btn go" data-hsok>Enregistrer</button></div>';
 X.xopen('Heures en plus · '+(HQ.d===jourIso(0)?'aujourd\'hui':'hier'),jourTxt(HQ.d),'<div id="jr-hsf">'+h+'</div>','',hsLier)}
/* 8/12 Cyril : Heures en plus en tuiles : le total dans le bloc noir, une tuile par salarié (toucher = ses heures, le chantier, le motif) */
function hsTot(){return EQ.reduce(function(a,x){return a+(HQ.L[x.id].h||0)},0)}
function hsRendre2(){var n=hsTot();
 var T=EQ.map(function(x){var l=HQ.L[x.id];return tu('data-hsi="'+x.id+'"',IC.perso,x.p,l.h?'+ '+hmLong(l.h*60):'Rien',l.h&&(l.ch||l.m)?'<em class="ok">'+esc([l.ch&&CH[l.ch]?CH[l.ch].n:'',l.m].filter(Boolean).join(' · '))+'</em>':null,l.h?'on':'')});
 X.xopen('Heures en plus · '+(HQ.d===jourIso(0)?'aujourd\'hui':'hier'),jourTxt(HQ.d),hd('En plus '+(HQ.d===jourIso(0)?'aujourd\'hui':'hier'),n?'+ '+hmLong(n*60):'Rien','','Touchez un salarié pour ajouter ses heures')+grille(T,'jr-hsf'),
  '<button type="button" class="btn" data-hseq>Mon équipe</button><button type="button" class="btn go" data-hsok>Enregistrer</button>',hsLier)}
function hsSal2(id){var x=EQ.filter(function(z){return z.id===id})[0],l=HQ.L[id];if(!x)return;
 var re=function(){X.xclose();hsRendre2();hsSal2(id)};
 X.xopen(x.p,'Heures en plus · '+jourTxt(HQ.d),hd('En plus',l.h?'+ '+hmLong(l.h*60):'Rien','',x.h+' h par semaine d\'habitude')+
  (nl()?NSL.zone(NSL.grp('',[PM(IC.horloge,'En plus','',l.h?'+ '+hmLong(l.h*60):'Rien','data-hsm2','data-hsp2','30 min de moins','30 min de plus')])+NSL.grp('Pour quoi',[C('Chantier','<select id="hs-c">'+chOptions(l.ch)+'</select>'),C('Motif','<input id="hs-m" value="'+esc(l.m)+'" placeholder="Facultatif" autocomplete="off">')])):
  '<div class="iv-fm"><div class="iv-2 iv-22">'+tu('data-hsm2',IC.moins,'30 min de moins',l.h?(l.h>.5?'+ '+hmLong((l.h-.5)*60):'Rien'):'Déjà à zéro')+tu('data-hsp2',IC.plus,'30 min de plus','+ '+hmLong((l.h+.5)*60))+'</div>'+
  '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Chantier</small><select id="hs-c">'+chOptions(l.ch)+'</select></label><label class="rs-t iv-in"><small>Motif (facultatif)</small><input id="hs-m" value="'+esc(l.m)+'" placeholder="Pourquoi" autocomplete="off"></label></div></div>'),
  '<button type="button" class="btn go" data-hsret>Retour</button>',function(){
  var xi=$('#x-in'),garde=function(){l.ch=$('#hs-c').value;l.m=$('#hs-m').value.trim()};
  xi.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t||!xi.contains(t))return;if(t.dataset.hsp2!=null||t.dataset.hsm2!=null){garde();l.h=Math.max(0,Math.min(8,l.h+(t.dataset.hsp2!=null?.5:-.5)));re()}});
  $('#xsheet [data-hsret]').addEventListener('click',function(){garde();X.xclose();hsRendre2()})},true)}
function hsLier(){var b=$('#jr-hsf');if(!b)return;
 var f=function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
  if(s.hsi)return hsSal2(s.hsi);
  if(s.hsp||s.hsm){var x=HQ.L[s.hsp||s.hsm];x.h=Math.max(0,Math.min(8,x.h+(s.hsp?.5:-.5)));return hsRendre()}
  if(s.hseq!=null)return equipe();
  if(s.hsok!=null){HS=HS.filter(function(x){return x.d!==HQ.d});EQ.forEach(function(sa){var x=HQ.L[sa.id];if(x.h>0)HS.push({d:HQ.d,s:sa.id,h:x.h,ch:x.ch,m:x.m})});
   marquer(HQ.d);save();X.xclose();var n=HS.filter(function(x){return x.d===HQ.d}).reduce(function(a,x){return a+x.h},0);X.toast(n?'Heures en plus enregistrées':'Rien pour ce jour',n?hmLong(n*60)+' au total, dans le récap du mois.':'');majPartout()}};
 b.addEventListener('click',f);var ft=$('#x-foot');if(ft){ft._hs=f;if(!ft._hsOn){ft._hsOn=1;ft.addEventListener('click',function(ev){if(ft._hs&&$('#jr-hsf'))ft._hs(ev)})}}
 $$('#jr-hsf [data-hsc]').forEach(function(x){x.addEventListener('change',function(){HQ.L[x.dataset.hsc].ch=x.value})});
 $$('#jr-hsf [data-hst]').forEach(function(x){x.addEventListener('input',function(){HQ.L[x.dataset.hst].m=x.value})})}
function equipe(){if(rfT())return equipe2();var h='<p class="jr-sub">Les personnes payées au mois. Leur horaire sert de repère, rien n\'est calculé tout seul.</p><div class="jr-hs">'+EQ.map(function(s,i){
  return '<div class="jr-s"><div class="jr-sh"><b>'+esc(s.p)+'</b><button type="button" class="btn sm" data-eqx="'+i+'">Retirer</button></div><div class="jr-step"><button type="button" class="btn" data-eqm="'+i+'">−</button><b>'+s.h+' h / sem.</b><button type="button" class="btn" data-eqp="'+i+'">+</button></div></div>'}).join('')+
  '<form class="jr-s" id="jr-eqf"><input id="jr-eqn" placeholder="Prénom du salarié" aria-label="Prénom du salarié" autocapitalize="words"><button class="btn go">Ajouter</button></form></div>'+
  (EQ.length?'':'<p class="hint">Sans salarié, la question des heures en plus ne s\'affiche plus.</p>')+
  '<div class="jr-ok"><button type="button" class="btn go" data-eqok>C\'est bon</button></div>';
 X.xopen('Mon équipe','','<div id="jr-eq">'+h+'</div>','',function(){var b=$('#jr-eq');
  b.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
   if(s.eqx!=null){EQ.splice(+s.eqx,1);save();return equipe()}
   if(s.eqp!=null||s.eqm!=null){var e=EQ[+(s.eqp||s.eqm)];e.h=Math.max(1,Math.min(48,e.h+(s.eqp!=null?1:-1)));save();return equipe()}
   if(s.eqok!=null){save();if(HQ){feuilleHS(HQ.d)}else{X.xclose();majPartout()}}});
  $('#jr-eqf').addEventListener('submit',function(e){e.preventDefault();var v=$('#jr-eqn').value.trim();if(!v)return;v=v.charAt(0).toUpperCase()+v.slice(1);EQ.push({id:'s'+Date.now(),p:v,h:35});save();equipe()})})}
/* Mon équipe en tuiles : une tuile par salarié (toucher = son horaire, retirer), une pour ajouter */
function equipe2(){var tot=EQ.reduce(function(t,x){return t+x.h},0);
 var T=EQ.map(function(x,i){return tu('data-eqi="'+i+'"',IC.perso,x.p,x.h+' h par semaine')});
 /* 11/12 nouveau style : les tuiles = les personnes ; « Ajouter un salarié » est une action, elle passe en bas (règle 8/12 20h31) */
 if(!EQ.length)T.push(tu('data-eqadd',IC.plus,'Ajouter un salarié','Payé au mois'));
 var keep=$('#xsheet').classList.contains('on')&&!$('#jr-eq2');
 X.xopen('Mon équipe',EQ.length?'Leur horaire sert de repère, rien n\'est calculé tout seul':'Sans salarié, la question des heures en plus ne s\'affiche plus',hd('Votre équipe',EQ.length?EQ.length+' salarié'+(EQ.length>1?'s':''):'Personne','',EQ.length?tot+' h par semaine en tout':'Les personnes payées au mois')+grille(T,'jr-eq2'),
  (EQ.length?'<button type="button" class="btn" data-eqadd>Ajouter</button>':'')+'<button type="button" class="btn go" data-eqok>C\'est bon</button>',function(){
  var ad=$('#xsheet #x-foot [data-eqadd]');if(ad)ad.addEventListener('click',function(){ajoutSal2()});
  $('#jr-eq2').addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var d=t.dataset;
   if(d.eqi!=null)return salarie2(+d.eqi);
   if(d.eqadd!=null)return ajoutSal2()});
  var ok=$('#xsheet [data-eqok]');if(ok)ok.addEventListener('click',function(){save();if(HQ){feuilleHS(HQ.d)}else{X.xclose();majPartout()}});
  if(!keep&&X.xsur)X.xsur(function(){majPartout()})},keep)}
function salarie2(i,arme){var x=EQ[i];if(!x)return;
 var re=function(a){X.xclose();equipe2();if(a!==null)salarie2(EQ.indexOf(x),a)};
 X.xopen(x.p,'Salarié payé au mois',hd('Son horaire',x.h+' h','par semaine','Sert de repère pour les heures en plus')+(nl()?NSL.zone(NSL.grp('Son horaire',[PM(IC.horloge,'Par semaine','',x.h+' h','data-eqm2','data-eqp2','1 h de moins','1 h de plus')])+NSL.grp('',[L('data-eqx2',IC.retirer,arme?'Touchez encore pour retirer':'Retirer de mon équipe',arme?x.p+' ne sera plus dans votre équipe':'Ses heures passées restent dans les récaps',null,{go:false,cl:'nsl-rouge'+(arme?' nsl-arm':'')})])):grille([tu('data-eqm2',IC.moins,'1 h de moins',(x.h-1)+' h par semaine'),tu('data-eqp2',IC.plus,'1 h de plus',(x.h+1)+' h par semaine'),tu('data-eqx2',IC.retirer,arme?'Touchez encore':'Retirer',arme?'pour retirer '+x.p:'de mon équipe',null,arme?'on':'')])),
  '<button type="button" class="btn go" data-xclose>Retour</button>',function(){
  $('#x-in').addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var d=t.dataset;
   if(d.eqm2!=null||d.eqp2!=null){x.h=Math.max(1,Math.min(48,x.h+(d.eqp2!=null?1:-1)));save();re(false)}
   else if(d.eqx2!=null){if(!arme)return re(true);EQ.splice(EQ.indexOf(x),1);save();re(null)}})},true)}
/* « Retirer » demande un 2e appui (consigne : rien ne se supprime sans vérifier) */
function ajoutSal2(){X.xopen('Ajouter un salarié','Payé au mois · 35 h par semaine, à régler ensuite',nl()?hd('Nouveau salarié','35 h','par semaine','Payé au mois · l\'horaire se règle ensuite')+'<form class="nsl" id="jr-eqf2">'+NSL.grp('',[C('Prénom','<input id="jr-eqn2" placeholder="Prénom du salarié" autocapitalize="words" autocomplete="off">')])+'</form>':'<form class="iv-fm" id="jr-eqf2"><label class="rs-t iv-in"><small>Son prénom</small><input id="jr-eqn2" placeholder="Prénom du salarié" autocapitalize="words" autocomplete="off"></label></form>',
 '<button type="button" class="btn" data-xclose>Annuler</button><button type="button" class="btn go" data-eqadd2>Ajouter</button>',function(){
 var go=function(e){if(e)e.preventDefault();var v=$('#jr-eqn2').value.trim();if(!v){$('#jr-eqn2').focus();return}v=v.charAt(0).toUpperCase()+v.slice(1);EQ.push({id:'s'+Date.now(),p:v,h:35});save();X.xclose();equipe2()};
 $('#jr-eqf2').addEventListener('submit',go);$('#xsheet [data-eqadd2]').addEventListener('click',function(){go()})},true)}
var MOISN=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
function moisNom(iso){return MOISN[+iso.slice(5,7)-1]}
function moisHS(m){var L=HS.filter(function(x){return x.d.slice(0,7)===m}),P={};L.forEach(function(x){(P[x.s]=P[x.s]||[]).push(x)});
 return {L:L,P:P,total:L.reduce(function(a,x){return a+x.h},0)}}
function nomSal(id){var s=EQ.filter(function(x){return x.id===id})[0];return s?s.p:'(retiré de l\'équipe)'}
function texteMois(m){var R=moisHS(m),t='Heures supplémentaires · '+moisNom(m+'-01')+' '+m.slice(0,4)+'\n(heures notées par le patron ; les majorations sont à appliquer selon la convention collective)\n';
 Object.keys(R.P).forEach(function(s){var L=R.P[s].sort(function(a,b){return a.d<b.d?-1:1});t+='\n'+nomSal(s)+' : '+hmLong(L.reduce(function(a,x){return a+x.h},0)*60)+'\n'+L.map(function(x){
  return '- '+new Date(x.d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})+' : '+hmLong(x.h*60)+(x.ch&&CH[x.ch]?' · '+CH[x.ch].n:'')+(x.m?' · '+x.m:'')}).join('\n')+'\n'});return t}
function feuilleMois(){var m=jourIso(0).slice(0,7),R=moisHS(m);
 /* 8/12 Cyril : en tuiles : le total du mois dans le bloc noir, une tuile par salarié (toucher = ses jours) */
 if(rfT()){var K=Object.keys(R.P),jr=function(x){return new Date(x.d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})};
  var T=K.length?K.map(function(k){var L=R.P[k],t=L.reduce(function(a,x){return a+x.h},0);return tu('data-moi="'+esc(k)+'"',IC.perso,nomSal(k),'+ '+hmLong(t*60)+' · '+L.length+' jour'+(L.length>1?'s':''))}):[tu('',IC.coche,'Aucune heure en plus','Ce mois-ci')];
  X.xopen('Heures sup de '+moisNom(m+'-01'),'Total : '+hmLong(R.total*60),hd('Heures en plus · '+moisNom(m+'-01'),hmLong(R.total*60),'','Majorations : votre comptable les applique sur la paie')+grille(T,'jr-mo'),
   '<button type="button" class="btn" data-mimp>Imprimer</button><button type="button" class="btn go" data-menv>Envoyer au comptable</button>',function(){
   $('#jr-mo').addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var k=t.dataset.moi;if(k==null)return;var L=R.P[k].slice().sort(function(a,b){return a.d<b.d?-1:1});
    X.xopen(nomSal(k),'Heures en plus · '+moisNom(m+'-01'),grille(L.map(function(x){return tu('',IC.horloge,'+ '+hmLong(x.h*60),jr(x),(x.ch&&CH[x.ch]||x.m)?'<em class="ok">'+esc([x.ch&&CH[x.ch]?CH[x.ch].n:'',x.m].filter(Boolean).join(' · '))+'</em>':null)})),'<button type="button" class="btn go" data-xclose>Retour</button>',null,true)});
   moisBtn(m)});return}
 var h='<div class="jr-m">'+(Object.keys(R.P).length?Object.keys(R.P).map(function(s){var L=R.P[s].sort(function(a,b){return a.d<b.d?-1:1}),t=L.reduce(function(a,x){return a+x.h},0);
  return '<div class="jr-s"><div class="jr-sh"><b>'+esc(nomSal(s))+'</b><b>'+hmLong(t*60)+'</b></div>'+L.map(function(x){return '<span><em>'+esc(new Date(x.d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'}))+(x.ch&&CH[x.ch]?' · '+esc(CH[x.ch].n):'')+(x.m?' · '+esc(x.m):'')+'</em><b>+ '+hmLong(x.h*60)+'</b></span>'}).join('')+'</div>'}).join(''):'<p class="hint">Aucune heure en plus ce mois-ci.</p>')+
  '<p class="hint">Les heures notées par vous. Les majorations dépendent de la convention collective : votre comptable les applique sur la paie.</p></div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-mimp>Imprimer</button><button type="button" class="btn go" data-menv>Envoyer au comptable</button></div>';
 X.xopen('Heures sup de '+moisNom(m+'-01'),'Total : '+hmLong(R.total*60),'<div id="jr-mo">'+h+'</div>','',function(){moisBtn(m,$('#jr-mo'))})}
function moisBtn(m0,b){if(!b){b=$('#x-foot');b._mo=m0;if(b._moOn)return;b._moOn=1}
 var m=m0;b.addEventListener('click',function(){if(b._mo)m=b._mo},true);
  b.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;
   if(t.dataset.menv!=null)location.href='mailto:?subject='+encodeURIComponent('Heures supplémentaires · '+moisNom(m+'-01'))+'&body='+encodeURIComponent(texteMois(m));
   if(t.dataset.mimp!=null){var p=document.getElementById('jr-print')||document.createElement('pre');p.id='jr-print';p.style.cssText='white-space:pre-wrap;font:14px/1.5 system-ui;padding:20px';p.textContent=texteMois(m);document.body.appendChild(p);
    setTimeout(function(){window.print();setTimeout(function(){p.remove()},500)},50)}})}

/* ---------- étape B : véhicules et carburant (Cyril 17/11) ----------
   « Mes véhicules » : un ou plusieurs véhicules, chacun attribué à des personnes de l'équipe (ou à vous),
   avec son carburant et sa consommation (lue sur le tableau de bord : rien d'inventé).
   Prix du jour : service ProClik (/espace/carburant, données publiques des prix à la pompe, médiane du secteur du dépôt).
   Sans service (démo) ou sans réponse : le prix noté pour ce véhicule. Électrique : son prix du kWh.
   Kilomètres du jour, par véhicule : dépôt → chantier → dépôt, + le détour fournisseur s'il y est passé.
   Suivi complet d'un véhicule : km, carburant et € du mois, par chantier et par conducteur, historique, échéances
   (contrôle technique, entretien, assurance) rappelées dans le fil 30 jours avant. */
var CARB=[['gazole','Diesel'],['e10','Essence E10'],['sp95','SP95'],['sp98','SP98'],['e85','E85'],['gplc','GPL'],['elec','Électrique']];
var carbNom=function(t){var x=CARB.filter(function(c){return c[0]===t})[0];return x?x[1]:t};
var uniteV=function(v){return v.type==='elec'?'kWh':'L'};
var PJ=lget('pc-carb',{});if(PJ&&PJ.type)PJ={};
var fr2=function(n,d){return Number(n).toLocaleString('fr-FR',{minimumFractionDigits:d==null?2:d,maximumFractionDigits:d==null?2:d})};
/* anciens réglages (un seul véhicule) → liste */
if(!REG.vehs){REG.vehs=REG.veh&&REG.veh.type?[Object.assign({id:'v1',nom:'Mon véhicule',plaque:'',ass:['moi']},REG.veh)]:[]}delete REG.veh;
var VEHS=function(){return REG.vehs||(REG.vehs=[])};
var vehDe=function(id){return VEHS().filter(function(v){return v.id===id})[0]||null};
var vehPret=function(v){return !!(v&&v.type&&v.conso>0)};
var IV={van:I('<path d="M2.5 16.5V8a2 2 0 0 1 2-2h9.5v10.5"/><path d="M14 9h4.2l3.3 3.6v3.9h-2"/><circle cx="7" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M9 17.5h6M2.5 16.5H5"/>'),
 goutte:I('<path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/>'),prise:I('<path d="M13 3L6 13h5l-1 8 7-10h-5z"/>'),
 cal:I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),route:IC.route,gens:IC.equipe};
function personnes(){return [{id:'moi',p:'Vous'}].concat(EQ)}
function nomP(id){var x=personnes().filter(function(s){return s.id===id})[0];return x?x.p:'(retiré)'}
function prixCarb(v,cb){if(!vehPret(v))return cb(null);
 if(v.type==='elec')return cb(v.prix>0?{prix:v.prix,src:'votre prix du kWh'}:null);
 var k=v.type+'|'+REG.cp,m=PJ[k];if(m&&Date.now()-m.t<3*3600e3)return cb(m);
 var P=window.PCV,vrai=document.documentElement.classList.contains('pcvrai');
 var repli=function(){cb(v.prix>0?{prix:v.prix,src:'prix noté'}:null)};
 if(!P||!P.api||!vrai||!/^\d{5}$/.test(REG.cp||''))return repli();
 P.api('/espace/carburant?cp='+REG.cp+'&type='+v.type).then(function(x){if(!x||!(x.prix>0))return repli();
  PJ[k]={prix:x.prix,src:'prix du jour, '+x.n+' station'+(x.n>1?'s':'')+(x.cp&&x.cp.length===2?' du département':' du secteur'),t:Date.now()};lset('pc-carb',PJ);cb(PJ[k])},repli)}
function kmJour(j,c){var t=trajet(c);if(t.km==null)return null;var fo=j.four!=null&&foDe(j),r1=fo&&route2(depart(),fo.adr),r2=fo&&route2(fo.adr,adresseCh(c));
 if(r1&&r2){var a1=Math.round(r1.km),a2=Math.round(r2.km);return {km:a1+a2+t.km,det:a1+' km jusqu\'à '+fo.nom+', '+a2+' km jusqu\'au chantier, '+t.km+' km retour'}}
 return {km:t.km*2+(j.four!=null?(REG.detour||0):0),det:t.km+' km aller, '+t.km+' km retour'+(j.four!=null&&REG.detour?', '+REG.detour+' km de détour fournisseur':'')}}
/* coût des trajets du jour pour les véhicules choisis : [{veh, cond, km, q, u, prix, eur, src} | {veh, err}] */
function coutTrajet(j,c,ids,cb){var k=kmJour(j,c);if(!k)return cb({err:'Adresse du chantier sans position : kilomètres inconnus.'});
 if(!VEHS().length)return cb({err:'veh',km:k.km,det:k.det});
 var L=[],n=ids.length;if(!n)return cb({err:'choix',km:k.km});
 ids.forEach(function(id,i){var v=vehDe(id);if(!vehPret(v)){L[i]={veh:id,err:'veh'};if(!--n)fin();return}
  prixCarb(v,function(p){if(!p)L[i]={veh:id,err:'prix'};else{var q=Math.round(k.km*v.conso/100*100)/100;L[i]={veh:id,km:k.km,q:q,u:uniteV(v),prix:p.prix,src:p.src,eur:Math.round(q*p.prix*100)/100}}if(!--n)fin()})});
 function fin(){cb({km:k.km,det:k.det,L:L,eur:Math.round(L.reduce(function(a,x){return a+(x.eur||0)},0)*100)/100,err:L.some(function(x){return x.err})?'partiel':null})}}
/* véhicules proposés pour la journée : ceux du jour précédent sur ce chantier, sinon ceux attribués à vous, sinon le premier */
function vehDefaut(c){var dern=(c.trajets||[]).slice(-1)[0];if(dern&&dern.vehs)return dern.vehs.map(function(x){return x.veh}).filter(vehDe);
 var a=VEHS().filter(function(v){return (v.ass||[]).indexOf('moi')>=0});return (a.length?[a[0]]:VEHS().slice(0,1)).map(function(v){return v.id})}

/* --- écran « Mes véhicules » --- */
function trajetsTous(){var L=[];Object.keys(CH).forEach(function(k){(CH[k].trajets||[]).forEach(function(t){(t.vehs||[]).forEach(function(x){L.push(Object.assign({d:t.d,ch:k},x))})})});return L.sort(function(a,b){return a.d<b.d?1:-1})}
function statsVeh(id,mois){var L=trajetsTous().filter(function(x){return x.veh===id&&(!mois||x.d.slice(0,7)===mois)});
 return {L:L,km:L.reduce(function(a,x){return a+(x.km||0)},0),q:Math.round(L.reduce(function(a,x){return a+(x.q||0)},0)*10)/10,eur:Math.round(L.reduce(function(a,x){return a+(x.eur||0)},0)*100)/100,j:L.length}}
function echeances(v){var t=new Date(X.TODAY||new Date());return [['ct','Contrôle technique'],['ent','Entretien'],['assu','Assurance']].filter(function(e){return v[e[0]]}).map(function(e){
 var d=new Date(v[e[0]]+'T12:00:00'),n=Math.round((d-t)/864e5);return {k:e[0],nom:e[1],d:v[e[0]],n:n}})}
function badgeEch(e){return '<span class="vh-b'+(e.n<0?' al':e.n<=30?' wa':'')+'">'+esc(e.nom)+' · '+(e.n<0?'dépassé':e.n===0?'aujourd\'hui':e.n<=30?'dans '+e.n+' j':new Date(e.d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}))+'</span>'}
function carteVeh(v){var s=statsVeh(v.id,jourIso(0).slice(0,7)),E=echeances(v).filter(function(e){return e.n<=30});
 return '<button type="button" class="vh-c" data-vhs="'+v.id+'"><span class="vh-i">'+vIcone(v.mod)+'</span><span class="vh-t"><b>'+esc(v.nom||'Véhicule')+(v.plaque?' <em>'+esc(v.plaque)+'</em>':'')+'</b>'+
  '<small>'+(!onJ()?esc(v.plaque||''):vehPret(v)?carbNom(v.type)+' · '+fr2(v.conso,1)+' '+uniteV(v)+'/100 km':'À régler')+' · '+((v.ass||[]).length?(v.ass||[]).map(nomP).join(', '):'personne d\'attribué')+'</small>'+
  (s.j?'<small class="vh-m">Ce mois : '+fr2(s.km,0)+' km · '+fr2(s.eur)+' €</small>':'')+(E.length?'<span class="vh-bs">'+E.map(badgeEch).join('')+'</span>':'')+'</span><span class="go">›</span></button>'}
function mesVehicules(retour){MV.retour=retour||MV.retour;if(rfT())return mesVeh2();var V=VEHS();
 var h='<div id="jr-mv" class="vh">'+(V.length?'':'<p class="jr-sub">Ajoutez le véhicule qui va sur vos chantiers. Il sert au coût des trajets.</p>')+''+
  '<div class="vh-l">'+V.map(carteVeh).join('')+'</div><button type="button" class="vh-add" data-vhn><span>+</span>Ajouter un véhicule</button>'+
  '<div class="vh-g"><b>Pour tous les véhicules</b><label>Adresse du dépôt<small>D\'où partent les trajets vers les chantiers.</small><input id="jr-vdep" value="'+esc(REG.depot||'')+'" placeholder="N°, rue, code postal, commune" autocomplete="off"></label><label>Code postal du dépôt<small>Pour le prix du carburant près de chez vous.</small><input id="jr-vcp" inputmode="numeric" maxlength="5" value="'+esc(REG.cp||'')+'"></label>'+
  '<div><span class="vh-lab">Détour pour passer chez le fournisseur<small>Pour un fournisseur sans adresse enregistrée.</small></span><div class="jr-row">'+[0,5,10,15,20].map(function(n){return '<button type="button" class="btn" data-vhd="'+n+'" aria-pressed="'+((REG.detour||0)===n)+'">'+(n?n+' km':'Aucun')+'</button>'}).join('')+'</div></div></div>'+
  (MV.retour?'<div class="jr-ok"><button type="button" class="btn go" data-vhfin>C\'est bon</button></div>':'')+'</div>';
 X.xopen('Mes véhicules',V.length?V.length+' véhicule'+(V.length>1?'s':''):'','<div>'+h+'</div>','',function(){var b=$('#jr-mv');
  var dp=$('#jr-vdep');if(dp)dp.addEventListener('change',function(){REG.depot=dp.value.trim().slice(0,160);save()});var cp=$('#jr-vcp');cp.addEventListener('change',function(){if(/^\d{5}$/.test(cp.value.trim())){REG.cp=cp.value.trim();save()}});
  b.addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
   if(s.vhs)return suiviVeh(s.vhs);
   if(s.vhn!=null)return ficheVeh(null);
   if(s.vhd!=null){REG.detour=+s.vhd;save();[].forEach.call(b.querySelectorAll('[data-vhd]'),function(x){x.setAttribute('aria-pressed',String(x===t))});X.toast('Détour fournisseur',REG.detour?REG.detour+' km ajoutés les jours de passage au comptoir':'Aucun détour');return}
   if(s.vhfin!=null){var r=MV.retour;MV.retour=null;if(r)r();else X.xclose()}})})}
var MV={retour:null};
function ficheVeh(id){var v=id?Object.assign({},vehDe(id)):{id:'v'+Date.now(),nom:'',plaque:'',ass:['moi']},nv=!id;F=v;ficheRendre(nv)}
var F=null;
function ficheRendre(nv){FNV=nv;var v=F,el=v.type==='elec',P=personnes(),pied='';
 var h='<div id="jr-fv" class="vh">'+
  '<div class="vh-f"><label>Nom<small>Comme vous l\'appelez : « le Trafic », « camion blanc »…</small><input id="fv-n" value="'+esc(v.nom)+'" placeholder="Nom du véhicule" autocapitalize="sentences"></label>'+
  '<label>Plaque <small>(facultatif)</small><input id="fv-p" value="'+esc(v.plaque)+'" placeholder="AB-123" autocapitalize="characters"></label></div>'+
  '<div class="vh-f"><span class="vh-lab">Modèle</span><div class="vh-ch vh-m">'+VMOD.map(function(m){return '<button type="button" class="vh-o" data-fvm="'+m[0]+'" aria-pressed="'+((v.mod||'fourgon')===m[0])+'"><span>'+vIcone(m[0])+'</span>'+m[1]+'</button>'}).join('')+'</div></div>'+
  '<div class="vh-f"><span class="vh-lab">Carburant</span><div class="vh-ch">'+CARB.map(function(c){return '<button type="button" class="vh-o" data-fvt="'+c[0]+'" aria-pressed="'+(v.type===c[0])+'"><span>'+(c[0]==='elec'?IV.prise:IV.goutte)+'</span>'+c[1]+'</button>'}).join('')+'</div></div>'+
  (v.type?'<div class="vh-f"><span class="vh-lab">Consommation<small>Celle de votre tableau de bord.</small></span><div class="vh-big"><input id="fv-c" inputmode="decimal" value="'+(v.conso?String(v.conso).replace('.',','):'')+'" placeholder="—" aria-label="Consommation"><span>'+(el?'kWh':'L')+' / 100 km</span></div>'+
   '<span class="vh-lab">'+(el?'Votre prix du kWh':'Prix au litre de secours')+'<small>'+(el?'Celui de votre recharge (maison ou borne).':'Utilisé seulement si le prix du jour n\'arrive pas.')+'</small></span><div class="vh-big sm"><input id="fv-x" inputmode="decimal" value="'+(v.prix?String(v.prix).replace('.',','):'')+'" placeholder="—" aria-label="Prix"><span>€ / '+(el?'kWh':'L')+'</span></div></div>':'')+
  '<div class="vh-f"><span class="vh-lab">Qui l\'utilise ?<small>Touchez pour attribuer. Plusieurs personnes possibles.</small></span><div class="vh-ch">'+P.map(function(s){return '<button type="button" class="vh-o" data-fva="'+s.id+'" aria-pressed="'+((v.ass||[]).indexOf(s.id)>=0)+'"><span>'+IV.gens+'</span>'+esc(s.p)+'</button>'}).join('')+'</div></div>'+
  '<div class="vh-f"><span class="vh-lab">Échéances <small>(facultatif) Cliky vous prévient 30 jours avant.</small></span>'+[['ct','Contrôle technique'],['ent','Prochain entretien'],['assu','Assurance']].map(function(e){return '<label class="vh-d">'+e[1]+'<input type="date" data-fvd="'+e[0]+'" value="'+esc(v[e[0]]||'')+'"></label>'}).join('')+'</div>'+
  '<div class="jr-ok">'+(nv?'<button type="button" class="btn" data-fvx>Annuler</button>':'<button type="button" class="btn" data-fvdel>Retirer</button>')+'<button type="button" class="btn go" data-fvok>Enregistrer</button></div></div>';
if(rfT()){var M0=VMOD.filter(function(m){return m[0]===(v.mod||'fourgon')})[0]||VMOD[3],nE=['ct','ent','assu'].filter(function(k){return v[k]}).length;
  h='<div id="jr-fv" class="iv-fm vh-fm">'+
   '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Nom</small><input id="fv-n" value="'+esc(v.nom)+'" placeholder="« le Trafic »" autocapitalize="sentences" autocomplete="off"></label><label class="rs-t iv-in"><small>Plaque (facultatif)</small><input id="fv-p" value="'+esc(v.plaque)+'" placeholder="AB-123" autocapitalize="characters" autocomplete="off"></label></div>'+
   '<div class="iv-2 iv-22">'+tu('data-fvm2',vIcone(M0[0]),M0[1],'Modèle')+tu('data-fvt2',el?IV.prise:IV.goutte,v.type?carbNom(v.type):'À choisir','Carburant',null,v.type?'':'al')+'</div>'+
   (v.type?'<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Consommation ('+(el?'kWh':'L')+'/100 km)</small><input id="fv-c" inputmode="decimal" value="'+(v.conso?String(v.conso).replace('.',','):'')+'" placeholder="8,5" autocomplete="off"></label><label class="rs-t iv-in"><small>'+(el?'Prix du kWh (€)':'Prix au litre de secours (€)')+'</small><input id="fv-x" inputmode="decimal" value="'+(v.prix?String(v.prix).replace('.',','):'')+'" placeholder="—" autocomplete="off"></label></div>':'')+
   '<div class="iv-2 iv-22">'+tu('data-fva2',IV.gens,(v.ass||[]).length?(v.ass||[]).map(nomP).join(', '):'Personne','Qui l\'utilise')+tu('data-fvd2',IV.cal,'Échéances',nE?nE+' date'+(nE>1?'s':'')+' notée'+(nE>1?'s':''):'Facultatif · prévenu 30 jours avant')+'</div></div>';
  if(nl()){var NA=(v.ass||[]).map(nomP).join(', ');
   h='<div id="jr-fv" class="nsl">'+NSL.grp('',[C('Nom','<input id="fv-n" value="'+esc(v.nom)+'" placeholder="« le Trafic »" autocapitalize="sentences" autocomplete="off">'),C('Plaque','<input id="fv-p" value="'+esc(v.plaque)+'" placeholder="Facultatif" autocapitalize="characters" autocomplete="off">')])+
    NSL.grp('Le véhicule',[L('data-fvm2',vIcone(M0[0]),'Modèle','',M0[1])].concat(!onJ()?[]:[L('data-fvt2',el?IV.prise:IV.goutte,'Carburant',v.type?'':'À choisir pour calculer les trajets',v.type?carbNom(v.type):'',{al:!v.type})].concat(v.type?[
     C('Consommation','<input id="fv-c" inputmode="decimal" value="'+(v.conso?String(v.conso).replace('.',','):'')+'" placeholder="8,5" autocomplete="off">',{s:(el?'kWh':'L')+' / 100 km · tableau de bord'}),
     C(el?'Prix du kWh':'Prix au litre','<input id="fv-x" inputmode="decimal" value="'+(v.prix?String(v.prix).replace('.',','):'')+'" placeholder="—" autocomplete="off">',{s:el?'€ · votre recharge':'€ · si le prix du jour manque'})]:[])))+
    NSL.grp('',[L('data-fva2',IV.gens,'Qui l\'utilise','',NA||'Personne'),L('data-fvd2',IV.cal,'Échéances',onJ()?'Cliky prévient 30 jours avant':'Rappel 30 jours avant',nE?nE+' date'+(nE>1?'s':''):'Facultatif')])+'</div>'}
  var pied=(nv?'<button type="button" class="btn" data-fvx>Annuler</button>':'<button type="button" class="btn" data-fvdel>Retirer</button>')+'<button type="button" class="btn go" data-fvok>Enregistrer</button>'}
 /* 29/11 (signalement 153 : « après le défilement, toucher un bouton fait revenir en haut ») : un choix dans la fiche
    (modèle, carburant, qui l'utilise) ne rouvre plus toute la fenêtre, on remplace la fiche sur place : la page reste où elle est. */
 var sur=FSUR&&$('#jr-fv');FSUR=false;
 var brancher=function(){var b=$('#jr-fv');
  var garder=function(){var n=function(id){var x=$(id);return x?parseFloat(x.value.replace(',','.').replace(/[^\d.]/g,'')):NaN};F.nom=$('#fv-n').value.trim();F.plaque=$('#fv-p').value.trim().toUpperCase();
   var c=n('#fv-c'),p=n('#fv-x');if(isFinite(c)&&c>0&&c<60)F.conso=c;if(isFinite(p)&&p>0&&p<10)F.prix=p;$$('#jr-fv [data-fvd]').forEach(function(x){F[x.dataset.fvd]=x.value||''})};
  var clic=function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
   if(s.fvm2!=null){garder();return choixVeh('Modèle',VMOD.map(function(m){return tu('data-fvm="'+m[0]+'"',vIcone(m[0]),m[1],'',null,(F.mod||'fourgon')===m[0]?'on':'')}),function(z){F.mod=z.dataset.fvm})}
   if(s.fvt2!=null){garder();return choixVeh('Carburant',CARB.map(function(c){return tu('data-fvt="'+c[0]+'"',c[0]==='elec'?IV.prise:IV.goutte,c[1],'',null,F.type===c[0]?'on':'')}),function(z){if(F.type!==z.dataset.fvt){F.type=z.dataset.fvt;delete F.conso;delete F.prix}})}
   if(s.fva2!=null){garder();return choixVeh('Qui l\'utilise ?',personnes().map(function(p){return tu('data-fva="'+p.id+'"',IV.gens,p.p,'',null,(F.ass||[]).indexOf(p.id)>=0?'on':'')}),null,true)}
   if(s.fvd2!=null){garder();return echVeh()}
   if(s.fvm){garder();F.mod=s.fvm;FSUR=true;return ficheRendre(nv)}
   if(s.fvt){garder();if(F.type!==s.fvt){F.type=s.fvt;delete F.conso;delete F.prix}FSUR=true;return ficheRendre(nv)}
   if(s.fva){garder();F.ass=F.ass||[];var i=F.ass.indexOf(s.fva);if(i<0)F.ass.push(s.fva);else F.ass.splice(i,1);FSUR=true;return ficheRendre(nv)}
   if(s.fvx!=null)return mesVehicules();
   if(s.fvdel!=null){if(t.dataset.arm){REG.vehs=VEHS().filter(function(x){return x.id!==F.id});save();X.toast('Véhicule retiré','Ses trajets passés restent dans les chantiers.');return mesVehicules()}t.dataset.arm=1;t.textContent='Touchez encore pour retirer';return}
   if(s.fvok!=null){garder();if(!F.nom){X.toast('Donnez-lui un nom','Par exemple « le Trafic ».');$('#fv-n').focus();return}if(onJ()&&!vehPret(F)){X.toast('Il manque le carburant ou la consommation','La consommation est sur votre tableau de bord.');return}
    var i=VEHS().map(function(x){return x.id}).indexOf(F.id);if(i<0)VEHS().push(F);else VEHS()[i]=F;save();X.toast('Véhicule enregistré',onJ()?F.nom+' · '+carbNom(F.type)+' · '+fr2(F.conso,1)+' '+uniteV(F)+'/100 km':F.nom+(F.plaque?' · '+F.plaque:''));return mesVehicules()}};
  b.addEventListener('click',clic);var ft=$('#x-foot');if(ft&&pied){ft._vh=clic;if(!ft._vhOn){ft._vhOn=1;ft.addEventListener('click',function(ev){if(ft._vh&&$('#jr-fv'))ft._vh(ev)})}}};
 if(sur){var tmp=document.createElement('div');tmp.innerHTML=h;sur.replaceWith(tmp.firstChild);brancher()}
 else X.xopen(nv?'Nouveau véhicule':(v.nom||'Véhicule'),'Réglé une fois',pied?(nl()?(!onJ()?heroEch(v,M0[1]+(v.plaque?' · '+v.plaque:'')):hd(M0[1],v.conso?fr2(v.conso,1)+' '+uniteV(v):'À régler',v.conso?'/ 100 km':'',v.type?carbNom(v.type)+(v.plaque?' · '+v.plaque:''):'Carburant et consommation pour calculer les trajets'))+h:h):'<div>'+h+'</div>',pied||'',brancher,dansVeh())}
/* 29/11 (signalement 157 : « la croix de Nouveau véhicule ramène à l'Accueil ») : ouverte depuis Mes véhicules
   (ou le suivi d'un véhicule), la fiche s'empile ; la croix revient à l'écran d'avant. */
function dansVeh(){var x=document.getElementById('xsheet');return !!(x&&x.classList.contains('on')&&$('#jr-mv,#jr-sv'))}
var FSUR=false;
function suiviVeh(id){var v=vehDe(id);if(!v)return mesVehicules();if(rfT())return suiviVeh2(v);var m=jourIso(0).slice(0,7),s=statsVeh(id,m),T=statsVeh(id,null),E=echeances(v);
 var parCh={},parC={};s.L.forEach(function(x){var a=parCh[x.ch]=parCh[x.ch]||{km:0,eur:0,j:0};a.km+=x.km||0;a.eur+=x.eur||0;a.j++;var c=x.cond||'?',b=parC[c]=parC[c]||{km:0,j:0};b.km+=x.km||0;b.j++});
 var h='<div id="jr-sv" class="vh"><div class="vh-hd"><span class="vh-i lg">'+vIcone(v.mod)+'</span><div><b>'+esc(v.nom)+(v.plaque?' <em>'+esc(v.plaque)+'</em>':'')+'</b><small>'+carbNom(v.type)+' · '+fr2(v.conso,1)+' '+uniteV(v)+'/100 km</small>'+
  '<span class="vh-bs">'+((v.ass||[]).length?(v.ass||[]).map(function(a){return '<span class="vh-b">'+esc(nomP(a))+'</span>'}).join(''):'<span class="vh-b">Personne d\'attribué</span>')+'</span></div></div>'+
  '<div class="vh-k"><div><b>'+fr2(s.km,0)+'</b><small>km en '+moisNom(m+'-01')+'</small></div><div><b>'+fr2(s.q,1)+'</b><small>'+uniteV(v)+'</small></div><div><b>'+fr2(s.eur)+' €</b><small>de carburant</small></div></div>'+
  (E.length?'<div class="vh-sec"><b>Échéances</b><span class="vh-bs">'+E.map(badgeEch).join('')+'</span></div>':'')+
  (s.j?'<div class="vh-sec"><b>Par chantier ce mois</b>'+Object.keys(parCh).map(function(k){var a=parCh[k];return '<span class="vh-r"><em>'+esc(CH[k]?CH[k].n:k)+' · '+a.j+' jour'+(a.j>1?'s':'')+'</em><b>'+fr2(a.km,0)+' km · '+fr2(a.eur)+' €</b></span>'}).join('')+'</div>'+
   '<div class="vh-sec"><b>Par conducteur ce mois</b>'+Object.keys(parC).map(function(k){var a=parC[k];return '<span class="vh-r"><em>'+esc(k==='?'?'Non précisé':nomP(k))+' · '+a.j+' jour'+(a.j>1?'s':'')+'</em><b>'+fr2(a.km,0)+' km</b></span>'}).join('')+'</div>':'<p class="hint">Pas encore de trajet ce mois-ci. Ils arrivent avec le récap du soir.</p>')+
  (T.L.length?'<div class="vh-sec"><b>Historique</b>'+T.L.slice(0,12).map(function(x){return '<span class="vh-r"><em>'+esc(new Date(x.d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'}))+' · '+esc(CH[x.ch]?CH[x.ch].n:x.ch)+(x.cond?' · '+esc(nomP(x.cond)):'')+'</em><b>'+fr2(x.km,0)+' km · '+fr2(x.eur)+' €</b></span>'}).join('')+'</div>':'')+
  '<div class="jr-ok"><button type="button" class="btn" data-svb>‹ Mes véhicules</button><button type="button" class="btn go" data-sve>Modifier</button></div></div>';
 X.xopen(v.nom,'Suivi du véhicule','<div>'+h+'</div>','',function(){$('#jr-sv').addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;
  if(t.dataset.svb!=null)return mesVehicules();if(t.dataset.sve!=null)return ficheVeh(id)})},dansVeh())}
/* 8/12 Cyril : véhicules en tuiles (rien ne défile, bloc noir = l'essentiel) */
function refVeh(){X.xretour();setTimeout(function(){if($('#jr-fv')){FSUR=true;ficheRendre(FNV)}},0)}
function choixVeh(titre,T,pris,multi){X.xopen(titre,multi?'Touchez pour attribuer, plusieurs possibles':'Touchez votre choix',grille(T),multi?'<button type="button" class="btn go" data-fvqok>Valider</button>':'<button type="button" class="btn go" data-xclose>Retour</button>',function(){
 var xi=$('#x-in');xi.addEventListener('click',function(ev){var z=ev.target.closest('button.rs-b,button.nsl-r');if(!z||!xi.contains(z))return;
  if(multi){F.ass=F.ass||[];var k=z.dataset.fva,i=F.ass.indexOf(k);if(i<0)F.ass.push(k);else F.ass.splice(i,1);z.classList.toggle('on',i<0);return}
  pris(z);refVeh()});
 var q=$('#xsheet [data-fvqok]');if(q)q.addEventListener('click',refVeh)},true)}
function echVeh(){var EE=[['ct','Contrôle technique'],['ent','Prochain entretien'],['assu','Assurance']];X.xopen('Échéances',onJ()?'Facultatif · Cliky vous prévient 30 jours avant':'Facultatif · rappel 30 jours avant',nl()?hd(onJ()?'Cliky vous prévient':'Rappel dans À faire','30 jours','avant chaque date','Facultatif · notez seulement celles que vous voulez')+NSL.zone(NSL.grp('',EE.map(function(e){return C(e[1],'<input type="date" data-fvd2="'+e[0]+'" value="'+esc(F[e[0]]||'')+'">',{ic:IV.cal})}))):'<div class="iv-fm">'+EE.map(function(e){return '<label class="rs-t iv-in"><small>'+e[1]+'</small><input type="date" data-fvd2="'+e[0]+'" value="'+esc(F[e[0]]||'')+'"></label>'}).join('')+'</div>',
 '<button type="button" class="btn go" data-fvdok>Valider</button>',function(){$('#xsheet [data-fvdok]').addEventListener('click',function(){[].forEach.call(document.querySelectorAll('#x-in [data-fvd2]'),function(x){F[x.dataset.fvd2]=x.value||''});refVeh()})},true)}
var FNV=false;
function mesVeh2(){var V=VEHS();
 var T=V.map(function(v){var st=statsVeh(v.id,jourIso(0).slice(0,7)),E=echeances(v).filter(function(e){return e.n<=30}).sort(function(a,b){return a.n-b.n});
  if(!onJ())return tu('data-vhs="'+v.id+'"',vIcone(v.mod),v.nom||'Véhicule',E.length?E[0].nom+(E[0].n<0?' dépassé':' dans '+E[0].n+' j'):vSansCliky(v),null,E.length?'al':'');
  return tu('data-vhs="'+v.id+'"',vIcone(v.mod),v.nom||'Véhicule',vehPret(v)?carbNom(v.type)+' · '+fr2(v.conso,1)+' '+uniteV(v)+'/100 km':'À régler',(E.length?'<em>'+esc(E[0].nom)+(E[0].n<0?' dépassé':' dans '+E[0].n+' j')+'</em>':st.j?'<em class="ok">Ce mois : '+fr2(st.km,0)+' km · '+fr2(st.eur)+' €</em>':''),vehPret(v)?'':'al')});
 /* 11/12 nouveau style : « Ajouter un véhicule » = action, en bas (règle 8/12 20h31 : tuiles = les choses, actions = boutons du bas) */
 var avecDep=onJ();if(avecDep)T.push(tu('data-vhg',IV.van,'Dépôt et détour',REG.depot?REG.depot:'Adresse du dépôt à donner',null,REG.depot?'':'al'));
 var v1=V[0];
 X.xopen('Mes véhicules',V.length?V.length+' véhicule'+(V.length>1?'s':''):'Aucun véhicule',hd('Vos véhicules',V.length?V.length+' véhicule'+(V.length>1?'s':''):'Aucun véhicule','',v1?(v1.nom||'Véhicule')+(onJ()?(vehPret(v1)?' · '+carbNom(v1.type):''):(v1.plaque?' · '+v1.plaque:'')):'Ajoutez celui qui va sur vos chantiers')+(nl()?NSL.zone(NSL.grp(V.length?'Vos véhicules':'',avecDep?T.slice(0,-1):T)+(avecDep?NSL.grp('Pour tous les véhicules',T.slice(-1)):''),'jr-mv'):grille(T,'jr-mv')),
  MV.retour?'<button type="button" class="btn" data-vhn>Ajouter</button><button type="button" class="btn go" data-vhfin>C\'est bon</button>':'<button type="button" class="btn go" data-vhn>Ajouter un véhicule</button>',function(){
  var an=$('#xsheet #x-foot [data-vhn]');if(an)an.addEventListener('click',function(){ficheVeh(null)});
  $('#jr-mv').addEventListener('click',function(ev){var t=ev.target.closest('button');if(!t)return;var s=t.dataset;
   if(s.vhs)return suiviVeh(s.vhs);if(s.vhn!=null)return ficheVeh(null);if(s.vhg!=null)return depotVeh()});
  var f=$('#xsheet [data-vhfin]');if(f)f.addEventListener('click',function(){var r=MV.retour;MV.retour=null;if(r)r();else X.xclose()});
  if(MV.retour&&X.xsur){var r0=MV.retour;X.xsur(function(){MV.retour=null;r0()})}},dansVeh()&&!$('#jr-mv'))}
function depotVeh(){var DT=[0,5,10,15,20].map(function(n){return '<option value="'+n+'"'+((REG.detour||0)===n?' selected':'')+'>'+(n?n+' km':'Aucun')+'</option>'}).join('');X.xopen('Pour tous les véhicules','D\'où partent les trajets vers les chantiers',nl()?hd('Trajets vers les chantiers',REG.detour?'+ '+REG.detour+' km':'Direct','',REG.depot||'Adresse du dépôt à donner')+NSL.zone(NSL.grp('Le dépôt',[C('Adresse','<input id="jr-vdep" value="'+esc(REG.depot||'')+'" placeholder="N°, rue, commune" autocomplete="off">',{haut:true}),C('Code postal','<input id="jr-vcp" inputmode="numeric" maxlength="5" value="'+esc(REG.cp||'')+'" placeholder="38000" autocomplete="off">',{s:'Pour le prix du carburant'})])+NSL.grp('',[C('Détour fournisseur','<select id="jr-vdt">'+DT+'</select>',{s:'Ajouté à chaque trajet'})])):'<div class="iv-fm"><label class="rs-t iv-in"><small>Adresse du dépôt</small><input id="jr-vdep" value="'+esc(REG.depot||'')+'" placeholder="N°, rue, code postal, commune" autocomplete="off"></label>'+
 '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Code postal (prix du carburant)</small><input id="jr-vcp" inputmode="numeric" maxlength="5" value="'+esc(REG.cp||'')+'" autocomplete="off"></label>'+
 '<label class="rs-t iv-in"><small>Détour fournisseur</small><select id="jr-vdt">'+[0,5,10,15,20].map(function(n){return '<option value="'+n+'"'+((REG.detour||0)===n?' selected':'')+'>'+(n?n+' km':'Aucun')+'</option>'}).join('')+'</select></label></div></div>',
 '<button type="button" class="btn" data-xclose>Annuler</button><button type="button" class="btn go" data-vgok>Enregistrer</button>',function(){
 $('#xsheet [data-vgok]').addEventListener('click',function(){REG.depot=$('#jr-vdep').value.trim().slice(0,160);var cp=$('#jr-vcp').value.trim();if(/^\d{5}$/.test(cp))REG.cp=cp;REG.detour=+$('#jr-vdt').value;save();X.toast('C\'est enregistré',REG.detour?'Détour fournisseur : '+REG.detour+' km':'Aucun détour fournisseur');X.xclose();mesVeh2()})},true)}
function suiviVeh2(v){if(!onJ())return suiviSans(v);var m=jourIso(0).slice(0,7),s=statsVeh(v.id,m),T=statsVeh(v.id,null),E=echeances(v),id=v.id;
 var parCh={},parC={};s.L.forEach(function(x){var a=parCh[x.ch]=parCh[x.ch]||{km:0,eur:0,j:0};a.km+=x.km||0;a.eur+=x.eur||0;a.j++;var c=x.cond||'?',b=parC[c]=parC[c]||{km:0,j:0};b.km+=x.km||0;b.j++});
 var nch=Object.keys(parCh).length,ncd=Object.keys(parC).length,G=[];
 G.push(tu('',IV.goutte,fr2(s.eur)+' € de carburant',fr2(s.q,1)+' '+uniteV(v)+' en '+moisNom(m+'-01')));
 G.push(tu('data-svq',IV.gens,(v.ass||[]).length?(v.ass||[]).map(nomP).join(', '):'Personne','Qui l\'utilise'+(ncd?' · '+ncd+' conducteur'+(ncd>1?'s':'')+' ce mois':'')));
 G.push(tu(nch?'data-svc':'',IC.route,nch?nch+' chantier'+(nch>1?'s':''):'Aucun trajet',nch?'Ce mois-ci':'Ils arrivent avec le récap du soir'));
 G.push(tu('data-sve2',IV.cal,'Échéances',E.length?E.map(function(e){return e.nom}).join(', '):'Aucune date notée',E.length?E.slice(0,2).map(function(e){return '<em'+(e.n<0?'':e.n>30?' class="ok"':'')+'>'+esc(e.nom)+' : '+(e.n<0?'dépassé':'dans '+e.n+' j')+'</em>'}).join(''):null));
 if(T.L.length)G.push(tu('data-svh',IC.horloge,'Historique',T.L.length+' trajet'+(T.L.length>1?'s':'')));
 X.xopen(v.nom,'Suivi du véhicule',hd('Ce mois-ci'+(v.plaque?' · '+v.plaque:''),fr2(s.km,0)+' km','en '+moisNom(m+'-01'),carbNom(v.type)+' · '+fr2(v.conso,1)+' '+uniteV(v)+'/100 km')+grille(G,'jr-sv'),
  '<button type="button" class="btn" data-xclose>Retour</button><button type="button" class="btn go" data-sve>Modifier</button>',function(){
  var go=function(ev){var t=ev.target.closest('button');if(!t)return;var d=t.dataset;
   if(d.sve!=null||d.sve2!=null||d.svq!=null)return ficheVeh(id);
   if(d.svc!=null)return listeVeh(v.nom+' · par chantier',moisNom(m+'-01'),Object.keys(parCh).map(function(k){var a=parCh[k];return tu('',IC.route,CH[k]?CH[k].n:k,a.j+' jour'+(a.j>1?'s':'')+' · '+fr2(a.km,0)+' km · '+fr2(a.eur)+' €')}));
   if(d.svh!=null)return listeVeh(v.nom+' · historique',T.L.length+' trajets',T.L.slice(0,30).map(function(x){return tu('',IC.route,CH[x.ch]?CH[x.ch].n:x.ch,new Date(x.d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})+(x.cond?' · '+nomP(x.cond):''),'<em class="ok">'+fr2(x.km,0)+' km · '+fr2(x.eur)+' €</em>')}))};
  $('#jr-sv').addEventListener('click',go);$('#xsheet [data-sve]').addEventListener('click',go)},dansVeh())}
/* 11/12 (Cyril « Véhicule oui » : sans Cliky, Mes véhicules passe dans Réglages) : sans Cliky, ni km ni carburant ;
   on garde le véhicule, qui l'utilise et les échéances (rappel dans À faire 30 jours avant). Avec Cliky, rien ne change. */
function vSansCliky(v){var A=(v.ass||[]).map(nomP);return (v.plaque?v.plaque+' · ':'')+(A.length?A.join(', '):'Personne d\'attribué')}
function heroEch(v,k){var E=echeances(v).sort(function(a,b){return a.n-b.n}),e=E[0];
 return e?hd(k,e.n<0?'Dépassé':e.n===0?'Aujourd\'hui':e.n+' j',e.n<0||e.n===0?'':'avant',e.nom+' · '+new Date(e.d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})):hd(k,'Aucune date','','Notez le contrôle technique, l\'entretien, l\'assurance')}
function suiviSans(v){var E=echeances(v).sort(function(a,b){return a.n-b.n}),id=v.id;
 var G=[tu('data-svq',IV.gens,'Qui l\'utilise',(v.ass||[]).length?(v.ass||[]).map(nomP).join(', '):'Personne'),
  tu('data-sve2',IV.cal,'Échéances',E.length?E[0].nom+(E[0].n<0?' dépassé':' dans '+E[0].n+' j')+(E.length>1?' · +'+(E.length-1):''):'Aucune date notée',null,E.some(function(e){return e.n<=30})?'al':'')];
 X.xopen(v.nom,'Le véhicule',heroEch(v,(VMOD.filter(function(m){return m[0]===(v.mod||'fourgon')})[0]||VMOD[3])[1]+(v.plaque?' · '+v.plaque:''))+grille(G,'jr-sv'),
  '<button type="button" class="btn" data-xclose>Retour</button><button type="button" class="btn go" data-sve>Modifier</button>',function(){
  var go=function(ev){var t=ev.target.closest('button');if(!t)return;var d=t.dataset;if(d.sve!=null||d.sve2!=null||d.svq!=null)return ficheVeh(id)};
  $('#jr-sv').addEventListener('click',go);$('#xsheet [data-sve]').addEventListener('click',go)},dansVeh())}
/* rappels pour À faire (Accueil), avec ou sans Cliky : échéances à 30 jours ou dépassées */
function rappelsVeh(){var R=[];VEHS().forEach(function(v){echeances(v).filter(function(e){return e.n<=30}).forEach(function(e){R.push({id:v.id,veh:v.nom||'Véhicule',nom:e.nom,n:e.n,d:e.d})})});return R.sort(function(a,b){return a.n-b.n})}
function listeVeh(t,sub,T){X.xopen(t,sub,grille(T),'<button type="button" class="btn go" data-xclose>Retour</button>',null,true)}
/* échéances proches dans le fil */
function filEcheances(){var h='';VEHS().forEach(function(v){echeances(v).filter(function(e){return e.n<=30}).forEach(function(e){
 h+='<button type="button" class="card jr-c" data-vhs2="'+v.id+'" style="text-align:left;width:100%"><div class="jr-h"><span class="jr-ic">'+IV.cal+'</span><span><b>'+esc(e.nom)+' · '+esc(v.nom)+'</b><small>'+(e.n<0?'Date dépassée':e.n===0?'C\'est aujourd\'hui':'Dans '+e.n+' jour'+(e.n>1?'s':''))+' ('+new Date(e.d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+') ›</small></span></div></button>'})});return h}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-vhs2]');if(t)suiviVeh(t.dataset.vhs2)});

/* ---------- réglages dans la fiche Cliky (Mes options) ---------- */
function sw(k,t,sub){return '<div class="ch-sw jr-sw"><span>'+t+'<small>'+sub+'</small></span><button type="button" class="sw'+(REG[k]!==false?' on':'')+'" role="switch" aria-checked="'+(REG[k]!==false)+'" data-jrsw="'+k+'" aria-label="'+t+'" style="border:0;padding:0"></button></div>'}
function reglagesHTML(){return '<div class="xsec" id="jr-reg"><h3>À activer ou non pour votre entreprise</h3><div class="card jr-c">'+
 sw('jour','Journée de chantier','« J\'y vais », arrivée calculée, récap du soir à cocher. Les heures vont dans le coût du chantier.')+
 sw('hs','Heures sup de l\'équipe','Cliky vous demande le soir ou le lendemain. Récap du mois pour la paie.')+
 sw('cad','Mes cadences','Cliky apprend votre vrai rythme sur vos chantiers terminés et vous le propose dans les pré-devis. Vous choisissez à chaque fois.')+
 sw('apprend','Aider Cliky à progresser','Quand vous corrigez un plan ou un mur lu sur photo, Cliky garde seulement la forme corrigée (pièces, cotes, fenêtres, prises), sans nom, adresse ni photo, pour moins se tromper ensuite.')+
 (REG.jour!==false?'<button type="button" class="btn" data-jrvh>Mes véhicules ('+(VEHS().length?VEHS().length+' · '+VEHS().map(function(v){return v.nom}).join(', '):'à ajouter')+')</button>':'')+
 (REG.hs!==false?'<button type="button" class="btn" data-jreq>Mon équipe ('+EQ.length+')</button>':'')+(REG.cad!==false?'<button type="button" class="btn" data-jrcad>Mon rythme (dans Mes habitudes) · ('+(Object.keys(CAD.ret).length?Object.keys(CAD.ret).map(nomType).join(', '):'en apprentissage')+')</button>':'')+'</div></div>'}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-jrsw],[data-jreq],[data-jrvh]');if(!t)return;
 if(t.dataset.jreq!=null){HQ=null;return equipe()}
 if(t.dataset.jrvh!=null){if($('#jr-rc'))return mesVehicules(function(){RC.carb=null;RC.vehs=RC.vehs.filter(vehDe);if(!RC.vehs.length)RC.vehs=vehDefaut(CH[RC.id]);rcRendre()});return mesVehicules(null)}
 var k=t.dataset.jrsw;REG[k]=REG[k]===false;save();var r=$('#jr-reg');if(r)r.outerHTML=reglagesHTML();
 X.toast(REG[k]?'Activé':'Désactivé',k==='jour'?'Journée de chantier':k==='cad'?'Mes cadences':k==='apprend'?'Aider Cliky à progresser':'Heures sup de l\'équipe');majPartout();majMenu()});

/* ---------- Étape C : vos cadences (Cyril, 17/11 10 h 30) ----------
   Cliky compare, chantier terminé par chantier terminé, les heures prévues et les heures passées (récaps du soir).
   Quand plusieurs chantiers du même type montrent le même écart, il propose : « Je retiens votre cadence ? ».
   Retenue, elle ne remplace rien : dans chaque pré-devis, Cliky montre le calcul normal ET le calcul avec votre cadence,
   et c'est vous qui appliquez ou non (espace/vrai.js, cadHTML).
   Seuils PROVISOIRES : 3 chantiers d'un même type, écart d'au moins 8 %. Un chantier qui mélange plusieurs types ne compte pas. */
var TYPES=[['cloison','Cloisons',/cloison/i],['doublage','Doublages',/doublage/i],['plafond','Plafonds',/plafond/i],['rampants','Rampants',/rampant/i],
 ['combles','Combles',/comble|soufflage|souffl[ée]/i],['sol','Sols',/carrelage|parquet|\bsols?\b/i],['porte','Portes',/\bportes?\b|bloc-porte/i],['fenetre','Fenêtres',/fen[êe]tre|baie/i]];
var CAD_MIN=3,CAD_ECART=0.08,CAD_PROCHE=0.05;
/* gardées dans « pc-cadence » (dans le compte, Cyril 27/11). Avant, elles partageaient « pc-cad » avec le cadenas du plan,
   qui pouvait les écraser : on reprend une seule fois ce qui y était. */
var CAD=(function(){var c=lget('pc-cadence',null);if(c&&typeof c==='object')return Object.assign({ret:{},non:{}},c);
 var o=lget('pc-cad',{})||{},n={ret:o.ret||{},non:o.non||{}};if(o.jp)n.jp=o.jp;if(o.ret||o.non||o.jp)lset('pc-cadence',n);return n})();
var saveCad=function(){lset('pc-cadence',CAD)};
var onC=function(){return cliky()&&REG.cad!==false};
var nomType=function(t){var x=TYPES.filter(function(y){return y[0]===t})[0];return x?x[1]:t};
function typesDe(s){return TYPES.filter(function(t){return t[2].test(String(s||''))}).map(function(t){return t[0]})}
/* une ligne de main-d'œuvre du pré-devis : son type, si on le reconnaît (le nettoyage, le déplacement… n'en ont pas) */
function typeLigne(lib){if(/nettoyage|d[ée]placement|protection|d[ée]pose/i.test(lib||''))return null;var T=typesDe(lib);return T.length===1?T[0]:null}
/* chantiers d'exemple : seulement en démo, marqués comme tels */
var EXC=[{n:'M. Garnier',t:'Faux plafond de cuisine',d:'2026-09-18',prev:14,reel:16},{n:'Mme Roux',t:'Faux plafond du salon',d:'2026-09-30',prev:20,reel:22.5},{n:'SARL Vidal',t:'Faux plafond de bureau',d:'2026-10-02',prev:12,reel:13}];if(window.PCDEMO)PCDEMO.deep(EXC);
var demo=function(){return !document.documentElement.classList.contains('pcvrai')};
function histo(type){var H=[];Object.keys(CH).forEach(function(k){var c=CH[k],m=c.mo||{};if(!(c.st==='done'||c.closed)||!(m.prev>0&&m.reel>0))return;var T=typesDe(c.t);if(T.length===1&&T[0]===type)H.push({n:c.n,t:c.t,prev:m.prev,reel:m.reel})});
 if(demo())EXC.forEach(function(e){if(typesDe(e.t)[0]===type)H.push(Object.assign({ex:true},e))});return H}
function mediane(L){L=L.slice().sort(function(a,b){return a-b});var n=L.length;return n?(n%2?L[(n-1)/2]:(L[n/2-1]+L[n/2])/2):1}
function cadenceDe(type){var H=histo(type),r=Math.round(mediane(H.map(function(h){return h.reel/h.prev}))*100)/100;return {type:type,H:H,r:r}}
function propositions(){if(!onC())return [];return TYPES.map(function(t){return cadenceDe(t[0])}).filter(function(c){var ret=CAD.ret[c.type];
 if(c.H.length<CAD_MIN)return false;if(ret?Math.abs(c.r-ret.r)<CAD_PROCHE:Math.abs(c.r-1)<CAD_ECART)return false;if(CAD.non[c.type]&&c.H.length<CAD.non[c.type]+2)return false;return true})}
var pctC=function(r){var p=Math.round((r-1)*100);return (p>0?'+':p<0?'−':'')+Math.abs(p)+' %'};
function phraseC(r){var p=Math.abs(Math.round((r-1)*100));return r>=1?p+' % de temps en plus que prévu':p+' % de temps en moins que prévu'}
function filCadences(){return propositions().slice(0,1).map(function(c){
 return '<div class="card jr-c"><div class="jr-h"><span class="jr-ic">'+IC.rythme+'</span><span><b>'+nomType(c.type)+' : votre vraie cadence</b><small>Sur vos '+c.H.length+' derniers chantiers, vous avez mis '+phraseC(c.r)+'. Je retiens votre rythme ?</small></span></div>'+
  '<div class="jr-row"><button type="button" class="btn" data-cadnon="'+c.type+'">Non merci</button><button type="button" class="btn go" data-cadvoir="'+c.type+'">Voir et décider</button></div></div>'}).join('')}
function ficheCadence(type){var c=cadenceDe(type),ret=CAD.ret[type],ex=c.H.some(function(h){return h.ex});
 /* 8/12 Cyril : en tuiles : la cadence en grand dans le bloc noir, un chantier par tuile */
 if(rfT()){var T=c.H.map(function(x){var e=x.reel/x.prev;return tu('',IC.rythme,x.n,fr2(x.prev,1).replace(',0','')+' h prévues · '+fr2(x.reel,1).replace(',0','')+' h passées','<em'+(e>=1?'':' class="ok"')+'>'+pctC(e)+(x.ex?' · exemple':'')+'</em>')});
  T.push(tu('',IC.coche,'Rien ne change tout seul','Chaque pré-devis montre les 2 calculs, vous choisissez',ret?'<em class="ok">Retenue aujourd\'hui : '+pctC(ret.r)+'</em>':null));
  X.xopen(nomType(type)+' : votre cadence','Calculée avec vos récaps du soir',hd(nomType(type),pctC(c.r),'',(c.r>=1?'de temps en plus':'de temps en moins')+' que prévu, sur '+c.H.length+' chantiers'+(ex?' (exemples)':''))+grille(T),
   '<button type="button" class="btn" data-cadnon="'+type+'">Non merci</button><button type="button" class="btn go" data-cadok="'+type+'">Je retiens ma cadence</button>');return}
 var h='<div id="cad-f" class="vh"><div class="vh-f"><p class="cad-big">'+pctC(c.r)+'<small>'+(c.r>=1?'de temps en plus':'de temps en moins')+' que prévu, sur '+c.H.length+' chantiers</small></p>'+
  '<div class="cad-t">'+c.H.map(function(x){var e=x.reel/x.prev;return '<div><span><b>'+esc(x.n)+'</b><small>'+esc(x.t)+(x.ex?' · exemple':'')+'</small></span><span>'+fr2(x.prev,1).replace(',0','')+' h prévues<small>'+fr2(x.reel,1).replace(',0','')+' h passées</small></span><em class="'+(e>=1?'cad-p':'cad-m')+'">'+pctC(e)+'</em></div>'}).join('')+'</div>'+
  (ex?'<p class="cad-n">Chiffres d\'exemple : vos vrais chantiers prendront leur place.</p>':'')+'</div>'+
  '<div class="vh-f"><span class="vh-lab">Et ensuite ?</span><p class="cad-n" style="margin:0">Cliky ne change rien tout seul. Dans chaque pré-devis de '+nomType(type).toLowerCase()+', il vous montrera <b>le calcul normal</b> et <b>le calcul avec votre cadence</b>, côte à côte. Vous choisissez à chaque fois.</p>'+
  (ret?'<p class="cad-n" style="margin:0">Cadence retenue aujourd\'hui : '+pctC(ret.r)+'.</p>':'')+'</div>'+
  '<div class="jr-ok"><button type="button" class="btn" data-cadnon="'+type+'">Non merci</button><button type="button" class="btn go" data-cadok="'+type+'">Je retiens ma cadence</button></div></div>';
 X.xopen(nomType(type)+' : votre cadence','Calculée avec vos récaps du soir','<div>'+h+'</div>','')}
/* Cyril 27/11 : « Mes cadences » rejoint « Mes habitudes de chantier », en bloc « Mon rythme » (plus d'entrée à part dans le menu).
   Le bloc liste les cadences retenues et celles en apprentissage. Le choix à l'heure / à la journée est dans « Votre main-d'œuvre ». */
function rythmeHTML(){if(!onC())return '';var R=Object.keys(CAD.ret),E=TYPES.map(function(t){return cadenceDe(t[0])}).filter(function(c){return c.H.length&&!CAD.ret[c.type]});
 return '<div class="hb-f hb-fj" id="hb-ry"><div class="hb-ft"><h3>Mon rythme</h3></div>'+
  '<p class="hb-tj">Cliky compare le temps prévu et le temps passé sur vos chantiers terminés. Une cadence retenue ne change rien toute seule : chaque pré-devis vous montre le calcul normal et le calcul avec votre cadence.</p>'+
  (R.length?'<div class="hb-ryg"><b class="hb-ryl">Retenues</b>'+R.map(function(t){var x=CAD.ret[t];return '<div class="cad-r"><span><b>'+nomType(t)+'</b><small>'+phraseC(x.r)+' · '+x.n+' chantiers · le '+esc(x.le.split('-').reverse().join('/'))+'</small></span><button type="button" class="btn" data-cadoubli="'+t+'">Oublier</button></div>'}).join('')+'</div>':'')+
  '<div class="hb-ryg"><b class="hb-ryl">En cours d\'apprentissage</b>'+(E.length?E.map(function(c){return '<div class="cad-r"><span><b>'+nomType(c.type)+'</b><small>'+(c.H.length>=CAD_MIN?(Math.abs(c.r-1)<CAD_ECART?'Vous êtes dans les temps prévus ('+pctC(c.r)+')':phraseC(c.r)):c.H.length+' chantier'+(c.H.length>1?'s':'')+' sur '+CAD_MIN+' pour commencer')+'</small></span>'+(c.H.length>=CAD_MIN&&Math.abs(c.r-1)>=CAD_ECART?'<button type="button" class="btn go" data-cadvoir="'+c.type+'">Voir</button>':'')+'</div>'}).join(''):'<p class="hb-tj" style="margin:0">Rien encore : il faut des chantiers terminés avec leurs heures (récap du soir).</p>')+'</div></div>'}
function ouvreRythme(){if(window.PCHabitudes&&PCHabitudes.ouvrir)return PCHabitudes.ouvrir('rythme');mesCadences()}
function mesCadences(){var R=Object.keys(CAD.ret),E=TYPES.map(function(t){return cadenceDe(t[0])}).filter(function(c){return c.H.length&&!CAD.ret[c.type]});
 var h='<div id="cad-m" class="vh"><p class="cad-n" style="margin:0 2px">Une cadence retenue ne change rien toute seule : chaque pré-devis vous montre le calcul normal et le calcul avec votre cadence.</p>'+
  (R.length?'<div class="vh-f"><span class="vh-lab">Retenues</span>'+R.map(function(t){var x=CAD.ret[t];return '<div class="cad-r"><span><b>'+nomType(t)+'</b><small>'+phraseC(x.r)+' · '+x.n+' chantiers · le '+esc(x.le.split('-').reverse().join('/'))+'</small></span><button type="button" class="btn" data-cadoubli="'+t+'">Oublier</button></div>'}).join('')+'</div>':'')+
  '<div class="vh-f"><span class="vh-lab">En cours d\'apprentissage</span>'+(E.length?E.map(function(c){return '<div class="cad-r"><span><b>'+nomType(c.type)+'</b><small>'+(c.H.length>=CAD_MIN?(Math.abs(c.r-1)<CAD_ECART?'Vous êtes dans les temps prévus ('+pctC(c.r)+')':phraseC(c.r)):c.H.length+' chantier'+(c.H.length>1?'s':'')+' sur '+CAD_MIN+' pour commencer')+'</small></span>'+(c.H.length>=CAD_MIN&&Math.abs(c.r-1)>=CAD_ECART?'<button type="button" class="btn go" data-cadvoir="'+c.type+'">Voir</button>':'')+'</div>'}).join(''):'<p class="cad-n" style="margin:0">Rien encore : il faut des chantiers terminés avec leurs récaps du soir.</p>')+'</div>'+
  joursPoseHTML()+
  '<div class="jr-ok"><button type="button" class="btn go" data-cadfin>C\'est bon</button></div></div>';
 X.xopen('Mes cadences',R.length?R.length+' retenue'+(R.length>1?'s':''):'Apprises sur vos chantiers','<div>'+h+'</div>','')}
/* Jours de pose du pré-devis (Cyril 25/11) : comptés à l'heure (taux horaire × heures par jour) ou à la journée (€ HT la journée). */
function joursPose(){var j=CAD.jp||{};return {m:j.m==='j'?'j':'h',h:+j.h||0,hj:+j.hj||8,j:+j.j||0}}
function joursPoseHTML(){var J=joursPose(),seg=function(m,t){return '<button type="button" role="tab" data-cadjpm="'+m+'" aria-selected="'+(J.m===m)+'">'+t+'</button>'},
  ch=function(k,lab,v,ph){return '<label class="cad-jp-l"><span>'+lab+'</span><input type="number" inputmode="decimal" min="0" step="0.5" data-cadjp="'+k+'" value="'+(v||'')+'" placeholder="'+ph+'"></label>'};
 return '<div class="vh-f"><span class="vh-lab">Jours de pose dans le pré-devis</span><p class="cad-n" style="margin:0 0 8px">Sous chaque travail, le pré-devis vous dit combien de jours de pose il représente. Choisissez comment les compter.</p>'+
  '<div class="seg" role="tablist" style="margin-bottom:10px">'+seg('h','À l\'heure')+seg('j','À la journée')+'</div>'+
  (J.m==='j'?ch('j','Prix de la journée (€ HT)',J.j,'350'):ch('h','Taux horaire (€ HT)',J.h,'celui du pré-devis')+ch('hj','Heures par jour',J.hj===8?'':J.hj,'8'))+'</div>'}
document.addEventListener('change',function(e){var i=e.target.closest&&e.target.closest('[data-cadjp]');if(!i)return;var v=parseFloat(String(i.value).replace(',','.'));CAD.jp=Object.assign({m:joursPose().m},CAD.jp||{});if(v>0)CAD.jp[i.dataset.cadjp]=v;else delete CAD.jp[i.dataset.cadjp];saveCad()});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cadjpm]');if(!b)return;CAD.jp=Object.assign({},CAD.jp||{},{m:b.dataset.cadjpm});saveCad();mesCadences()});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cadvoir],[data-cadnon],[data-cadok],[data-cadoubli],[data-cadfin],[data-jrcad]');if(!b)return;var s=b.dataset;
 if(s.cadvoir)return ficheCadence(s.cadvoir);
 if(s.cadnon){CAD.non[s.cadnon]=cadenceDe(s.cadnon).H.length;saveCad();if($('#cad-f'))X.xclose();X.toast('Pas de souci','Cliky reproposera après 2 nouveaux chantiers.');return fil()}
 if(s.cadok){var c=cadenceDe(s.cadok);CAD.ret[s.cadok]={r:c.r,n:c.H.length,le:jourIso(0)};delete CAD.non[s.cadok];saveCad();X.xclose();X.toast('Cadence retenue',nomType(s.cadok)+' '+pctC(c.r)+' · vous la verrez dans vos prochains pré-devis.');return fil()}
 if(s.cadoubli){delete CAD.ret[s.cadoubli];saveCad();X.toast('Cadence oubliée',nomType(s.cadoubli)+' : retour au calcul normal.');if($('#hb-x')&&window.PCHabitudes&&PCHabitudes.repeindre)return PCHabitudes.repeindre();return mesCadences()}
 if(s.cadfin!=null)return X.xclose();
 if(s.jrcad!=null)return ouvreRythme()});

/* ---------- branchements ---------- */
function partir(id){var c=CH[id];if(!c)return;var d=jourIso(0),j=journee(d,id,true);j.dep=maintenant();j.ok=false;save();
 var o=c.dos&&(window.PCCH&&PCCH.dos?PCCH.dos(c.dos):X.DOS&&X.DOS[c.dos]),adr=(o&&o.adr&&!/\[/.test(o.adr)?o.adr:c.v)||c.v;
 if(window.PCGPS)PCGPS.ouvrir(adr);X.toast('Bonne route','Arrivée estimée vers '+hmLong(arrivee(j,c).m)+'. Rien à toucher en arrivant.');majPartout()}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-jrgo],[data-jrrecap],[data-jrfv],[data-jrfo],[data-jrfx],[data-jrlst],[data-jrhs],[data-jrhsrien],[data-jrmois]');if(!b)return;var s=b.dataset;
 if(s.jrgo)return partir(s.jrgo);
 if(s.jrrecap)return recap(s.jrrecap);
 if(s.jrfv){var FA=fournisseursAdr();if(FA.length>1)return choixFo(s.jrfv,FA);return fourDonne(s.jrfv,FA[0]||null)}
 if(s.jrfo){X.xclose();var p2=s.jrfo.split('|'),F2=fournisseursAdr().filter(function(f){return f.id===p2[1]})[0]||null;return fourDonne(p2[0],F2)}
 if(s.jrfx){var j2=journee(jourIso(0),s.jrfx,false);if(j2){j2.four=null;save()}return majPartout()}
 if(s.jrlst!=null){var l=$('#ch-four');if(l)l.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(s.jrhs)return feuilleHS(s.jrhs);
 if(s.jrhsrien){marquer(s.jrhsrien);X.toast('Noté : rien en plus','');return fil()}
 if(s.jrmois!=null)return feuilleMois()});
var curCh=null,setCur=X.setCurCh;X.setCurCh=function(v){curCh=v;if(setCur)setCur(v)};
function injecter(){var chx=$('#chx');if(!chx||!curCh||!CH[curCh])return;var c=CH[curCh];
 var r=$('.ch-res',chx);if(r){var o=$('#jr-ch',chx),h=carteChantier(c);if(o)o.outerHTML=h;else if(h)r.insertAdjacentHTML('afterend',h)}
 var f=$('#ch-four',chx);if(f){var o2=$('#jr-four',chx),h2=blocFournisseur(c);if(o2)o2.outerHTML=h2;else if(h2)f.insertAdjacentHTML('beforeend',h2)}}
function majPartout(){injecter();fil()}
var chx=$('#chx');if(chx)new MutationObserver(function(){if(!$('#jr-ch',chx)&&$('.ch-res',chx)||!$('#jr-four',chx)&&$('#ch-four',chx))injecter()}).observe(chx,{childList:true,subtree:true});
fil();setInterval(fil,60000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)majPartout()});
/* ---------- dans le menu (Cyril 17/11) : Mes véhicules, Mon équipe, Mes cadences, comme les autres entrées ----------
   Un bouton par entrée dans le menu (nav.nav, attribut data-pbx) : la barre du bas, le panneau du galet et le menu de côté
   les reprennent, on peut les placer ou les déplacer dans Réglages comme les autres. La petite icône de l'option (Cliky)
   est posée au-dessus de leur icône. Option ou interrupteur coupé : l'entrée disparaît. */
function marqueOpt(k){var L=window.PCOPT&&PCOPT.liste,o=L&&L[k];return o&&o.i?'<span class="pc-optm" title="Option '+esc(o.n)+'">'+o.i+'</span>':''}
var ENTREES=[['vehicules','Mes véhicules',IV.van,onJ,function(){mesVehicules(null)}],['monequipe','Mon équipe',IC.equipe,onH,function(){HQ=null;equipe()}]];/* Mes cadences : dans Mes habitudes (bloc « Mon rythme »), Cyril 27/11 */
function entreesMenu(){var nav=$('nav.nav');if(!nav)return false;var ch=false;
 ENTREES.forEach(function(e){var b=$('#nb-'+e[0]);
  if(!b){b=document.createElement('button');b.type='button';b.id='nb-'+e[0];b.setAttribute('data-pbx','');b.setAttribute('data-opt','cliky');
   b.innerHTML='<span class="ico" aria-hidden="true">'+e[2]+marqueOpt('cliky')+'</span>'+e[1];b.addEventListener('click',function(){e[4]()});nav.appendChild(b);ch=true}
  var h=!e[3]();if(b.hidden!==h){b.hidden=h;ch=true}});
 return ch}
entreesMenu();
function majMenu(){if(entreesMenu()&&window.PCBarre&&PCBarre.applique)PCBarre.applique()}
/* Carburant du pré-devis (Cyril 25/11) : vrai trajet dépôt → adresse du client (Google Routes, gardé), véhicule de « Mes véhicules »
   (celui de l'artisan d'abord), prix du jour à la pompe. Aller-retour × consommation × prix = carburant par jour de chantier.
   Rien de prêt (pas d'adresse, de véhicule ou de trajet) : null, et le pré-devis garde la case « Carburant » de Mes habitudes. */
function carbChantier(adr){adr=String(adr||'').trim();if(!adr)return null;
 var V=VEHS().filter(vehPret),v=V.filter(function(x){return (x.ass||[]).indexOf('moi')>=0})[0]||V[0];if(!v)return null;
 var de=depart(),k=(de+'|'+adr).toLowerCase(),R=ROUTES[k];
 if(!R){if(!enCours[k]&&window.PCV&&PCV.api&&document.documentElement.classList.contains('pcvrai')){enCours[k]=1;
   PCV.api('/espace/trajet?de='+encodeURIComponent(de)+'&a='+encodeURIComponent(adr)).then(function(x){if(x&&x.km>0){ROUTES[k]={km:x.km,min:x.min};lset('pc-routes',ROUTES);try{window.dispatchEvent(new Event('pc-frais-jour'))}catch(e){}}},function(){})}
  return null}
 var P=null,sync=true;prixCarb(v,function(p){P=p;if(!sync&&p){try{window.dispatchEvent(new Event('pc-frais-jour'))}catch(e){}}});sync=false;if(!P)return null;
 var km=Math.round(R.km),q=Math.round(km*2*v.conso/100*100)/100;
 return {km:km,veh:v.nom||carbNom(v.type),conso:v.conso,u:uniteV(v),q:q,prix:P.prix,src:P.src,eur:Math.round(q*P.prix*100)/100}}
window.PCJR={rythmeHTML:rythmeHTML,carbChantier:carbChantier,aide:function(){return REG.apprend!==false},joursPose:joursPose,setJoursPose:function(o){CAD.jp=Object.assign({},CAD.jp||{},o||{});if(!(CAD.jp.j>0))delete CAD.jp.j;saveCad()},cadences:function(){return onC()?CAD.ret:{}},typeLigne:typeLigne,nomType:nomType,mesCadences:mesCadences,vehicules:mesVehicules,suiviVehicule:suiviVeh,rappelsVehicules:rappelsVeh,reglagesHTML:reglagesHTML,recap:recap,partir:partir,heuresSup:feuilleHS,mois:feuilleMois,equipe:equipe,_jr:function(){return JR},_hs:function(){return HS}};
})();
