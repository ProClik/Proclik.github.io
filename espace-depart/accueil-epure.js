/* Accueil ÉPURÉ en widgets (Cyril 30/11, « Oui pour tous ») — maquettes validées le 30/11 :
   - en haut, TOUJOURS : le calendrier en anneaux (grande date + un anneau par jour qui se remplit selon le temps occupé),
     la journée choisie dessous (2 lignes au maximum depuis le 30/11 19h10, « +N Tout voir » au bout de la 2e) et « Point du jour » en petit bouton ;
   - puis les widgets choisis par l'artisan, chacun en Petit (¼), Moyen (une ligne) ou Grand (deux lignes),
     avec une grande icône au trait en fond ; ils prennent la place qui reste jusqu'aux petites icônes ;
   - en bas, sur toute la largeur : les petites icônes des menus qui n'ont ni widget ni place dans la barre du bas.
   Une relance montrée dans un widget n'est pas répétée dans un autre. Créer et Musique sont cachés au départ,
   « Où êtes-vous ? » n'apparaît que s'il y a une équipe. ?epure=0 = l'Accueil d'avant. */
(function(){
"use strict";
if(/[?&]epure=0\b/.test(location.search)||/[?&]forme=0\b/.test(location.search))return;
var F=window.PCF2;if(!F)return;
var A=F.A,X=F.X,d=document,root=d.documentElement,esc=F.esc;
var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var lsG=function(k,v){try{var x=JSON.parse(localStorage.getItem(k));return x==null?v:x}catch(e){return v}};
var lsS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
root.classList.add("f2ep");

/* ---------- icônes au trait (fond des widgets et boutons) ---------- */
var P={jo:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 ch:'<path d="M3 21h18"/><path d="M5 21V10l7-5 7 5v11"/><path d="M10 21v-6h4v6"/>',
 fa:'<path d="M17 6.5A6 6 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/>',
 de:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
 dp:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><path d="M7 15h3"/>',
 gr:'<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
 cl:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
 ck:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',pl:'<path d="M12 5v14M5 12h14"/>',
 pin:'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 sc:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h20" transform="scale(.83) translate(2.4 2.4)"/>',
 mu:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 su:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 nav:'<path d="M4 11.5 20 4l-7.5 16-2-6.5z"/>',mod:'<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><path d="M16.75 13.5v6.5M13.5 16.75H20"/>',
 cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',user:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
 plan:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h7v8M11 4v4M15 12h5"/>',photo:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'};
P.sc='<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M7 12h10"/>';
function I(k,cls){return '<svg class="'+(cls||"i")+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[k]||"")+"</svg>"}

/* ---------- outils ---------- */
function z(n){return ("0"+n).slice(-2)}
function eur(n){return Math.round(n||0).toLocaleString("fr-FR")}
function kf(v){var x=Math.round(v/100)/10;return String(x).replace(".",",")}
function auj(){return A.AUJ()}
/* « lun. 12/10 » → Date (année de façon à ne pas dépasser aujourd'hui) */
function dDe(s){var m=String(s||"").match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(!m)return null;var t=auj(),y=m[3]?(+m[3]<100?2000+(+m[3]):+m[3]):t.getFullYear(),x=new Date(y,+m[2]-1,+m[1],12);
  if(!m[3]&&x-t>30*864e5)x.setFullYear(y-1);return x}
function memeMois(x,t){return x&&x.getFullYear()===t.getFullYear()&&x.getMonth()===t.getMonth()}
var MOIS=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
var MOISL=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
var JC=["D","L","M","M","J","V","S"],JA=["DIM.","LUN.","MAR.","MER.","JEU.","VEN.","SAM."];
function demo(){return !window.PCSANSDEMO}

/* ---------- réglages : quels widgets, quelle taille, dans quel ordre (gardé avec le compte : pc-ep-w) ---------- */
/* [clé, nom, icône, taille téléphone, affiché téléphone, taille iPad/PC, affiché iPad/PC]
   30/11 (Cyril : « sur iPad et PC c'est trop vide ») : sur grand écran, plus de widgets et des tailles mélangées au départ.
   La disposition est gardée PAR APPAREIL (téléphone : pc-ep-w, iPad/PC : pc-ep-w-l). */
/* 30/11 19h34 (Cyril, mélange A) : sous le calendrier, À encaisser + un carré de 4 Minis (Demandes, Chantiers, À faire, Factures),
   Devis + Dépenses, puis une rangée de Minis larges (Mes chiffres, Planning). Scanner et Créer ne sont plus des widgets :
   le Scanner est en haut à droite à côté du micro, Créer est en premier dans le menu du rond du milieu. */
var WL=[["demarrer","Pour bien démarrer","ck","P",1,"P",1],
  ["encaisser","À encaisser","fa","P",1,"P",1],["demandes","Nouvelles demandes","cl","S",1,"S",1],["chantiers","Chantiers en cours","ch","S",1,"M",1],["afaire","À faire","ck","S",1,"M",1],["m-factures","Factures",null,"S",1,"S",1],
  ["devis","Devis","de","P",1,"P",1],["depenses","Dépenses du mois","dp","P",1,"P",1],["chiffres","Mes chiffres","gr","L",1,"M",1],["m-planning","Planning",null,"L",1,"S",1],["m-clients","Clients",null,"S",0,"S",1],
  ["scanner","Scanner","sc","M",0,"M",1],["ouetes","Où êtes-vous ?","pin","M",0,"M",0],["creer","Créer","pl","M",0,"M",1],["musique","Musique","mu","P",0,"P",0]];
var WN={};WL.forEach(function(w){WN[w[0]]=w});
/* 30/11 (Cyril : « le client fait son accueil comme il le souhaite avec les menus qu'il veut ; sur un écran presque tous les menus d'un coup d'œil ») :
   chaque menu de l'Espace qui n'a pas déjà son widget peut devenir un widget (Mini, Mini large ou Petit), avec son chiffre quand il y en a un.
   Ils sont cachés au départ : tant qu'ils ne sont pas choisis, ils restent en petites icônes en bas. Clé « m-<menu> ». */
/* 1/12 8h53 (Cyril : « il manque pré-devis ») : le menu Pré-devis peut lui aussi devenir un widget */
var DEJA={accueil:1,devis:1,depenses:1,chantiers:1,micro:1};
function majMenus(){var B=window.PCBarre;if(!B||!B.TOUS)return;/* 1/12 8h55 (Cyril : « on devrait pouvoir mettre les options aussi ») : « Mes options » et Pré-devis peuvent devenir des widgets */
  B.TOUS.concat(["reglages","options","predevis"]).forEach(function(v){var k="m-"+v;if(DEJA[v]||WN[k])return;var i=v==="reglages"?{nom:"Réglages"}:v==="options"?{nom:"Mes options"}:B.info(v);if(!i)return;
  var w=[k,i.nom,null,"S",0,"S",0];WL.push(w);WN[k]=w})}
function grand(){return innerWidth>=700}
function cle(){return grand()?"pc-ep-w-l3":"pc-ep-w2"}
function equipe(){try{return !!(window.PCOU&&PCOU.dispo&&PCOU.dispo()&&window.PCEQ&&PCEQ.EQ&&PCEQ.EQ.length)}catch(e){return false}}
function dispo(k){if(k==="scanner"||k==="creer")return false;if(k==="m-options")return !!window.PCMesOptions;if(k==="m-predevis")return !!(F.clikyOn&&F.clikyOn());if(/^m-/.test(k)&&k!=="m-reglages"&&window.PCBarre&&PCBarre.info&&!PCBarre.info(k.slice(2)))return false;if(k==="ouetes")return equipe();if(k==="demarrer")return !demo()&&etapes().reste>0;return true}
function conf(){majMenus();var c=lsG(cle(),null),g=grand();c=c&&typeof c==="object"?c:{};var o=[],on={},t={};
  (c.ordre||[]).forEach(function(k){if(WN[k]&&o.indexOf(k)<0)o.push(k)});WL.forEach(function(w,i){if(o.indexOf(w[0])<0){var j=-1;for(var n=i-1;n>=0&&j<0;n--)j=o.indexOf(WL[n][0]);o.splice(j+1,0,w[0])}});
  WL.forEach(function(w){var k=w[0];on[k]=c.on&&c.on[k]!=null?!!c.on[k]:(k==="ouetes"?equipe():!!w[4]);t[k]=c.t&&/^[SLPMG]$/.test(c.t[k])&&!(c.t[k]==="S"&&!MINI[k]&&!/^m-/.test(k))&&!(c.t[k]==="L"&&!BANDE[k]&&!/^m-/.test(k))&&!(/^m-/.test(k)&&/^[MG]$/.test(c.t[k]))?c.t[k]:w[3]});
  return {ordre:o,on:on,t:t}}
/* « Pour bien démarrer » : 4 étapes vraies, cochées d'après ce qui existe dans l'Espace ; le widget part tout seul quand tout est fait */
function etapes(){var art=lsG("pc-vrai-artisan",null)||{},id=lsG("pc-vrai-jeton",null)?(art.identite||{}):(lsG("pc-identite",{})||{}),E=[
   ["infos","Mes infos d'entreprise","SIRET, adresse, téléphone : ils vont sur vos devis",!!(id.siret||id.adresse||id.tel||id.telephone),"Remplir"],
   ["client","Mon premier client","Son nom et son adresse",!!Object.keys(X.DOS||{}).length,"Ajouter"],
   ["devis","Mon premier devis","Fait par vous, en quelques lignes",!!(X.D||[]).length,"Créer"],
   ["rdv","Mon premier rendez-vous","Dans votre agenda",(function(){for(var i=-30;i<=30;i++){if(A.evs(A.iso(new Date(auj().getTime()+i*864e5))).length)return true}return false})(),"Ajouter"]];
  return {E:E,reste:E.filter(function(e){return !e[3]}).length}}

/* ---------- données ---------- */
function charge(L){var m=0;L.forEach(function(e){var s=A.hm(e.s),f=e.e?A.hm(e.e):s+60;s=Math.max(s,480);f=Math.min(Math.max(f,s),1080);if(f>s)m+=f-s;else if(A.hm(e.s)>=1080||A.hm(e.s)<480)m+=30});return Math.round(m/600*100)}
function semaine(){var t=auj(),lu=new Date(t);lu.setDate(t.getDate()-((t.getDay()+6)%7));var R=[];
  for(var i=0;i<7;i++){var j=new Date(lu.getTime()+i*864e5),L=A.evs(A.iso(j));R.push({j:j,iso:A.iso(j),L:L,p:charge(L)})}return R}
function factures(){var F0=F.fa(),t=auj(),tt=function(f){try{return X.cf.ftot(f).ttc}catch(e){return 0}},att=[],ret=0,tot=0,paye=0,payeMois=0,pret=[];
  F0.forEach(function(f){var v=tt(f);if(f.st==="attente"||f.st==="apayer"){var de=dDe(f.env),r=!!(de&&(t-de)>30*864e5)||!!f.rel;att.push({f:f,v:v,r:r,de:de});tot+=v;if(r)ret+=v}
    else if(f.st==="payee"){paye+=v;if(memeMois(dDe(f.paye),t))payeMois+=v}else if(f.st==="pret")pret.push({f:f,v:v})});
  att.sort(function(a,b){return (b.r-a.r)||(b.v-a.v)});return {att:att,tot:tot,ret:ret,paye:paye,payeMois:payeMois,pret:pret}}
function devis(){var D=X.D||[],t=auj(),sg=0,env=0,mt=0,att=[];
  D.forEach(function(x){var ht=0;try{ht=X.tot(x).ht}catch(e){}
    if(x.statut==="signed"){sg++;mt+=ht}
    if(x.statut==="sent"||x.statut==="queued"){var de=dDe(x.sentAt);att.push({x:x,ht:ht,j:de?Math.max(0,Math.round((t-de)/864e5)):null})}});
  att.sort(function(a,b){return (b.j||0)-(a.j||0)});env=sg+att.length;return {sg:sg,tot:env,mt:mt,att:att}}
var CATN={mat:"Matériaux",carb:"Carburant",outil:"Outillage",repas:"Repas",loc:"Location",autre:"Autre"};
function depenses(){var L=(window.PCDEP&&PCDEP.liste())||[],t=auj(),pm=new Date(t.getFullYear(),t.getMonth()-1,15),tot=0,tp=0,cat={},M=[],ar=0;
  L.forEach(function(x){var dx=/^\d{4}-\d\d-\d\d/.test(x.j||"")?new Date(x.j.slice(0,10)+"T12:00"):dDe(x.d),v=+x.ttc||0;if(x.ranger)ar++;if(memeMois(dx,t)){tot+=v;M.push(x);cat[x.cat]=(cat[x.cat]||0)+v}else if(memeMois(dx,pm))tp+=v});
  var C=Object.keys(cat).map(function(k){return [CATN[k]||k,cat[k]]}).sort(function(a,b){return b[1]-a[1]});
  M.sort(function(a,b){return String(b.j||"").localeCompare(String(a.j||""))});return {tot:tot,tp:tp,C:C,M:M,ar:ar}}
function demandes(){var V=null;try{V=JSON.parse(localStorage.getItem("pc-vrai-liste")||"null")}catch(e){}
  var R=[];if(V&&V.demandes&&!demo())V.demandes.filter(function(x){return /valider|nouvelle/i.test(x.etape||"")}).forEach(function(x){R.push({n:String(x.client||"?"),q:[x.resume||x.titre||"",x.ville||""].filter(Boolean).join(" · "),attr:'data-vc="'+esc(x.contact||"")+'"',pd:/valider/i.test(x.etape||"")})});
  else (X.D||[]).filter(function(x){return x.statut==="todo"||x.statut==="warn"}).forEach(function(x){R.push({n:x.client,q:[x.titre,x.ville].filter(Boolean).join(" · "),attr:'data-accv="'+vuePd()+'"',pd:1,quand:x.recu})});
  return R}
function vuePd(){var b=$("#nb-predevis");return b&&!b.hidden?"predevis":"devis"}
function ini(n){return String(n||"?").replace(/^(M\.|Mme|Mlle)\s*/,"").split(/\s+/).map(function(m){return m.charAt(0)}).join("").slice(0,2).toUpperCase()}
function chantiers(){var C=X.CH||{},av=X.avc||function(){return 0},nPb=0;
  var L=Object.keys(C).map(function(k){return C[k]}).filter(function(c){return c.st==="run"||c.st==="start"}).map(function(c){var p=c.st==="run"?Math.round(av(c)||0):0,pb=!!F.manque(c);if(pb)nPb++;return {c:c,p:p,pb:pb}});
  return {L:L,nPb:nPb}}
/* jours d'un chantier (« J3/5 ») d'après ses dates « 26/11 → 4/12 » */
function jours(c){var p=String(c&&c.dates||"").split("→");if(p.length<2)return null;var b=dDe(p[1]);if(!b)return null;var a=dDe(p[0]);
  if(!a){var m=p[0].match(/(\d{1,2})/);if(!m)return null;a=new Date(b.getFullYear(),b.getMonth(),+m[1],12);if(a>b)a.setMonth(a.getMonth()-1)}
  if(b<a)b.setFullYear(b.getFullYear()+1);var t=auj(),n=0,k=0,x=new Date(a);while(x<=b&&n<90){var w=x.getDay();if(w&&w!==6){n++;if(x<=t)k=n}x=new Date(x.getTime()+864e5)}
  return n?{k:Math.max(1,Math.min(k,n)),n:n}:null}
function points(k,n){var h="";for(var i=1;i<=Math.min(n,8);i++)h+='<i class="'+(i<k?"p1":i===k?"p2":"")+'"></i>';return '<span class="ep-pts">'+h+"</span>"}

/* ---------- le calendrier en anneaux + la journée ---------- */
var SEL=null;
function anneau(p,auj0,num,sel){var q=Math.min(p,100),tr=p>100;
  return '<span class="ep-an'+(auj0?" auj":"")+(sel&&!auj0?" sel":"")+'"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14" class="a0"/><circle cx="17" cy="17" r="14" class="a1'+(tr?" tr":"")+'" stroke-dasharray="'+(q*0.88).toFixed(1)+' 88"'+(q?"":' style="display:none"')+'/></svg><b>'+num+"</b></span>"+(tr?'<i class="ep-trop" title="Journée trop pleine"></i>':'<i class="ep-trop o"></i>')}
/* 2/12 (Cyril : « le calendrier, on peut faire beaucoup mieux, moderne, moins de place, compris d'un coup d'œil ») :
   sur téléphone, « Ma journée » = une barre de 7 h à 19 h, le prochain rendez-vous en bleu nuit, les autres plus clairs,
   un petit point de la couleur du client à côté du nom ; le trait laiton = maintenant. Avec ou sans la bande des jours (pc-ep-cal). */
function calMode(){try{return localStorage.getItem("pc-ep-cal")||"barre-sem"}catch(e){return "barre-sem"}}
function jMode(){try{return localStorage.getItem("pc-ep-jours")||"b"}catch(e){return "b"}}
function j2Mode(){try{return localStorage.getItem("pc-ep-j2")||"a"}catch(e){return "a"}}
function coulCli(e){try{return (window.PCCOUL&&PCCOUL.ev(e))||"#8A93A3"}catch(_){return "#8A93A3"}}
function calBarre(){var S=semaine(),t=A.iso(auj()),sel=SEL&&S.some(function(x){return x.iso===SEL})?SEL:t,J=S.filter(function(x){return x.iso===sel})[0]||{j:auj(),L:A.evs(t)},dj=J.j,auj0=sel===t;
  var L=(J.L||[]).filter(function(e){return e.k!=="free"}),now=auj0?A.nowMin():-1,H0=7*60,H1=19*60;
  L.forEach(function(e){var a=A.hm(e.s),b=A.hm(e.e||e.s)||a+60;if(a<H0)H0=Math.floor(a/60)*60;if(b>H1)H1=Math.ceil(b/60)*60});
  /* 2/12 20h55 Cyril : le trait de l heure doit toujours se voir, même tôt le matin ou le soir */
  if(auj0&&now>=0){if(now<H0+15)H0=Math.max(0,Math.floor((now-30)/60)*60);if(now>H1-15)H1=Math.min(1440,Math.ceil((now+30)/60)*60)}
  var nx=-1;L.forEach(function(e,k){if(nx<0&&(!auj0||(A.hm(e.e||e.s)||A.hm(e.s)+60)>=now))nx=k});
  var pc=function(m){return ((m-H0)/(H1-H0)*100).toFixed(2)+"%"};
  /* 2/12 16h (Cyril) : plus de ligne en dessous ; « Y aller » en haut à droite (pour le rendez-vous en cours ou le prochain),
     plus de détails dans la barre : heure + nom + lieu / jour du chantier, le temps passé grisé, des repères toutes les 2 h */
  var e0=nx>=0?L[nx]:null,l0=e0&&A.lieu(e0),go=auj0&&l0&&e0.k!=="pc";
  var h='<section class="ep-cal ep-c ep-cb">';
  /* 2/12 17h (Cyril : « plusieurs façons minimalistes ») : dessin de la rangée des jours au choix (pc-ep-jours) :
     a pastilles, b chiffres seuls (aujourd'hui dans un rond), c trait sous aujourd'hui, d une seule ligne, e mini barres de charge,
     f flèches ‹ › autour du titre (pas de rangée). */
  var jm=jMode(),ix=S.map(function(x){return x.iso}).indexOf(sel);
  if(calMode()==="barre-sem"&&jm!=="f")h+='<div class="ep-cb-s j-'+jm+(jm==="b"?" j2-"+j2Mode():"")+'">'+S.map(function(x){var a=x.iso===t,LL=x.L.filter(function(e){return e.k!=="free"}),ev=LL.length;
    return '<button type="button" data-f2="ep-j:'+x.iso+'" class="'+(a?"auj":"")+(x.iso===sel&&!a?" sel":"")+(x.iso<t?" pas":"")+(ev?"":" vide")+'" aria-label="'+esc(x.j.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric"}))+(ev?", "+ev+" rendez-vous":", libre")+'"><u style="height:'+(ev?Math.min(16,5+ev*4):2)+'px"></u><small>'+JC[x.j.getDay()]+"</small><b>"+x.j.getDate()+"</b><i"+(ev?"":' class="o"')+"></i><em>"+LL.slice(0,3).map(function(e){return '<i style="--c:'+coulCli(e)+'"></i>'}).join("")+"</em><q>"+(ev||"")+"</q></button>"}).join("")+"</div>";
  var fl=calMode()==="barre-sem"&&jm==="f",fb=function(k,s){var x=S[ix+k];return '<button type="button" class="ep-cb-ar"'+(x?' data-f2="ep-j:'+x.iso+'"':" disabled")+' aria-label="'+(k<0?"Jour d'avant":"Jour d'après")+'">'+s+"</button>"};
  h+='<div class="ep-cb-h">'+(fl?'<span class="ep-cb-fl">'+fb(-1,"‹"):"")+'<button type="button" class="ep-cb-t" data-accv="planning">'+(auj0?"Ma journée":esc(cap1(dj.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric"}))))+' <span>'+(L.length?L.length+" rendez-vous":"")+(fl?"":" ›")+'</span></button>'+(fl?fb(1,"›")+"</span>":"")+
    (go?'<button type="button" class="ep-cb-go ya'+yaMode()+'" data-gps="'+esc(l0)+'" aria-label="Y aller : '+esc(l0)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11.2 19.5 4.5l-6.7 15-1.9-6.4z"/></svg><span>Y aller</span>'+(yaMode()==="4"?'<em>'+esc(String(l0).split(",")[0].replace(/^\d+[\s,]*/,"").split(" ").slice(-1)[0])+"</em>":"")+'</button>':"")+"</div>";
  if(!L.length)return h+'<div class="ep-cb-v"><span>'+(auj0?"Rien de prévu aujourd'hui.":"Rien de prévu ce jour-là.")+'</span><button type="button" class="ep-soft" data-f2cree="rdv">'+I("pl","i lt")+"Rendez-vous</button></div></section>";
  var jv=jvMode();h+='<div class="ep-cb-b'+(cal4()?" c4":"")+" jv"+jv+'">';
  /* variantes 2/12 21h15 (pc-ep-jv) : 1 heure affichée, 2 avancement, 3 rendez-vous faits cochés, 4 tout */
  for(var m=H0+120;m<H1;m+=120)h+='<i class="tk" style="left:'+pc(m)+'"></i>';
  if(auj0&&now>H0)h+='<span class="pas" style="width:'+pc(Math.min(now,H1))+'"></span>';
  h+=L.map(function(e,k){var a=A.hm(e.s),b=A.hm(e.e||e.s)||a+60,nm=String(e.k==="pc"?e.t:F.nomEv(e)).replace(/^Chantier\s+/,""),c=F.chDe(e),jc=c&&c.st==="run"?jours(c):null,l=A.lieu(e)||"";
    var det=[l.split(",")[0],jc?"J"+jc.k+"/"+jc.n:""].filter(Boolean).join(" · ");
    return '<span role="button" tabindex="0" '+(c&&c.id?'data-chouv="'+esc(c.id)+'"':'data-accv="planning"')+' class="ev'+(k===nx?" nx":"")+(auj0&&b<now?" fini":"")+'" style="--p:'+(auj0?Math.round(Math.max(0,Math.min(1,(now-a)/Math.max(1,b-a)))*100):0)+'%;--c:'+coulCli(e)+';left:'+(cal4()?"min("+pc(a)+",calc(100% - 66px))":pc(a))+';width:calc('+pc(b)+' - '+pc(a)+' - 2px)" title="'+esc(A.hTxt(e.s)+" "+nm)+'"><i style="background:'+coulCli(e)+'"></i><span class="t">'+(function(){/* 2/12 21h10 Cyril : début et fin écrits sur le rendez-vous ; bloc court = heures puis nom */var hh=e.e?A.hTxt(e.s)+" – "+A.hTxt(e.e):A.hTxt(e.s);if((b-a)/(H1-H0)<.25)return "<b>"+A.hTxt(e.s)+"</b><small>"+esc(nm)+"</small>";return "<b>"+hh+" · "+esc(nm)+"</b>"+(det?"<small>"+esc(det)+"</small>":"")})()+"</span></span>"}).join("")+
    (auj0&&now>=H0&&now<=H1?'<span class="now" style="left:'+pc(now)+'">'+(jv==="1"||jv==="4"?"<b>"+Math.floor(now/60)+"\u00a0h\u00a0"+String(now%60).padStart(2,"0")+"</b>":"")+'</span>':"")+'</div><div class="ep-cb-hr">';
  if(cal4())[H0,Math.round((H0+H1)/120)*60,H1].forEach(function(m2){h+='<span style="left:'+pc(m2)+'">'+(m2/60)+" h</span>"});
  else for(var m2=H0;m2<=H1;m2+=120)h+='<span style="left:'+pc(m2)+'">'+(m2/60)+" h</span>";
  return h+"</div></section>"}
function cap1(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function calendrier(){if(!grand()&&!(innerWidth>=1000&&innerWidth>innerHeight)&&calMode()!=="anneaux")return calBarre();var S=semaine(),t=A.iso(auj()),sel=SEL&&S.some(function(x){return x.iso===SEL})?SEL:t,J=S.filter(function(x){return x.iso===sel})[0]||{j:auj(),L:A.evs(t)},dj=J.j;
  var h='<section class="ep-cal ep-c"><div class="ep-sem"><button type="button" class="ep-dt" data-accv="planning" aria-label="Ouvrir le planning"><span class="cap">'+JA[dj.getDay()]+"</span><b>"+dj.getDate()+"</b><small>"+MOIS[dj.getMonth()]+'<i class="ep-dt-go" aria-hidden="true">›</i></small></button><div class="ep-jrs">'+
    S.map(function(x){var a=x.iso===t;return '<button type="button" data-f2="ep-j:'+x.iso+'" aria-label="'+esc(x.j.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric"}))+(x.L.length?", "+x.L.length+" rendez-vous":", libre")+(x.p>100?", journée trop pleine":"")+'"'+(x.iso===sel?' aria-pressed="true"':"")+'><span class="l">'+JC[x.j.getDay()]+"</span>"+anneau(x.p,a,x.j.getDate(),x.iso===sel)+"</button>"}).join("")+"</div></div>";
  var L=J.L,deb=0;if(sel===t&&A.moment()!=="soir"){var n=A.nowMin();L.forEach(function(e,k){if(!deb&&A.hm(e.e||e.s)<n)deb=k+1});if(deb>=L.length)deb=Math.max(0,L.length-2)}
  var COL=innerWidth>=1000&&innerWidth>innerHeight,V=L.slice(deb,deb+(COL?6:RANGS()<5?1:2)),reste=L.length-V.length;
  h+='<div class="ep-jh"><span class="cap">'+(sel===t?"AUJOURD'HUI":esc(dj.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric"})).toUpperCase())+'</span><button type="button" class="ep-soft" data-f2="pj">'+I("su","i lt")+"Point du jour</button></div>";
  if(!V.length)h+='<div class="ep-rv ep-vide"><span class="x">'+(sel===t?"Rien de prévu aujourd'hui.":"Rien de prévu ce jour-là.")+'</span><button type="button" class="ep-soft" data-f2cree="rdv">'+I("pl","i lt")+"Rendez-vous</button></div>";
  V.forEach(function(e,k){var c=F.chDe(e),jc=c&&(c.st==="run")?jours(c):null,l=A.lieu(e),go=l&&e.k!=="pc",der=k===V.length-1&&reste>0;
    h+='<div class="ep-rv"><b class="h">'+A.hTxt(e.s)+'</b><span class="x"><b>'+esc(e.k==="pc"?e.t:F.nomEv(e))+"</b><small>"+esc(e.w||l||"")+"</small></span>"+
      (jc?'<span class="ep-jc"><b>J'+jc.k+"<small>/"+jc.n+"</small></b>"+points(jc.k,jc.n)+"</span>":"")+
      (der?'<button type="button" class="ep-soft" data-accv="planning"><small>+'+reste+"</small>Tout voir ›</button>":go&&k===0?'<button type="button" class="ep-pill" data-gps="'+esc(l)+'" aria-label="Y aller : '+esc(l)+'">Y aller</button>':"")+"</div>"});
  /* iPad couché et PC (Cyril 1/12) : le calendrier est une colonne à gauche, avec la suite de la semaine jour par jour */
  var MAXS=COL?12:grand()?Math.max(0,2-V.length):0;
  if(MAXS){var n0=0;S.filter(function(x){return x.iso>sel&&x.L.length}).forEach(function(x){if(n0>=MAXS)return;
    h+='<div class="ep-jh ep-jh2"><span class="cap">'+esc(x.j.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric"})).toUpperCase()+"</span></div>";
    x.L.slice(0,Math.min(3,MAXS-n0)).forEach(function(e){n0++;h+='<div class="ep-rv ep-suite"><b class="h">'+A.hTxt(e.s)+'</b><span class="x"><b>'+esc(e.k==="pc"?e.t:F.nomEv(e))+"</b><small>"+esc(e.w||A.lieu(e)||"")+"</small></span></div>"})})}
  return h+"</section>"}

/* ---------- les widgets ---------- */
var VU={};  /* relances déjà montrées (pas de doublon d'un widget à l'autre) */
function cap(t){return '<span class="cap">'+t+"</span>"}
function big(n,u){return '<b class="ep-big">'+n+(u?"<small>"+u+"</small>":"")+"</b>"}
function sub(t,c){return '<span class="ep-sub'+(c?" "+c:"")+'">'+t+"</span>"}
function bar(parts){return '<span class="ep-bar">'+parts.map(function(p){return '<i style="flex:'+Math.max(p[0],0.0001)+'" class="'+p[1]+'"></i>'}).join("")+"</span>"}
function ligne(icn,t,s,bt,attr,sc){return '<div class="ep-li"><span class="ep-rd">'+I(icn)+'</span><span class="x"><b>'+t+"</b><small"+(sc?' class="'+sc+'"':"")+">"+s+"</small></span>"+(bt||"")+"</div>"}
/* 1/12 9h20 (Cyril choisit « C4 sans couleur ») : dans les widgets, le bouton = un rond cerclé avec l'icône de l'action + le texte,
   bleu nuit le jour, blanc la nuit */
var BIC={pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',fac:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M12.5 11.5h-2a1.5 1.5 0 0 0 0 3h1a1.5 1.5 0 0 1 0 3h-2.5M11 10v1.5M11 17.5V19"/>',
  photo:'<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.2"/>',doc:'<path d="M13 3H6v18h12V8z"/><path d="M13 3v5h5"/><path d="M12 11.5v6M9 14.5h6"/>',
  cloche:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',go:'<path d="M5 12h13M13 6l6 6-6 6"/>',nav:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'};
function bic(t,attr){var k=/ep-go:infos/.test(attr)?"pen":/f2cree="facture"/.test(attr)?"fac":/f2cree="depense"/.test(attr)?"photo":/f2cree="devis"|f2cree="predevis"/.test(attr)?"doc":/^Relancer/.test(t)?"cloche":/data-gps/.test(attr)?"nav":"go";return '<i aria-hidden="true"><svg viewBox="0 0 24 24">'+BIC[k]+"</svg></i>"}
function btn(t,attr,doux){return doux?'<button type="button" class="ep-soft" '+attr+">"+t+"</button>":'<button type="button" class="ep-pill ep-c4" '+attr+">"+bic(t,attr)+"<span>"+t+"</span></button>"}
var W={};
/* un widget vide (Espace tout neuf) devient un bouton utile, sans aucun chiffre inventé */
function vide(c,t,ph,bt,attr){return cap(c)+'<b class="ep-vt">'+t+"</b>"+sub(ph,"ep-vph")+(bt?'<span class="ep-fin">'+btn(bt,attr)+"</span>":"")}
W.demarrer=function(z){var S=etapes(),E=S.E,fait=E.length-S.reste,suiv=E.filter(function(e){return !e[3]})[0];
  var rond=function(e){return '<span class="ep-ok'+(e[3]?" on":"")+'">'+(e[3]?I("ck"):"")+"</span>"};
  var bouton=function(e,doux){return btn(e[4],'data-f2="ep-go:'+e[0]+'"',doux)};
  var tete='<span class="ep-hd">'+cap("POUR BIEN DÉMARRER")+'<span class="ep-n">'+fait+"/"+E.length+"</span></span>";
  if(z==="P")return tete+'<span class="ep-pts ep-pt4">'+E.map(function(e){return '<i class="'+(e[3]?"p1":"")+'"></i>'}).join("")+"</span>"+'<b class="ep-vt">'+esc(suiv[1])+"</b>"+'<span class="ep-fin">'+bouton(suiv)+"</span>";
  if(z==="M")return tete+'<span class="ep-pts ep-pt4">'+E.map(function(e){return '<i class="'+(e[3]?"p1":"")+'"></i>'}).join("")+"</span>"+'<span class="ep-fin ep-row"><span class="ep-col"><b class="ep-vt">'+esc(suiv[1])+"</b>"+sub(esc(suiv[2]))+"</span>"+bouton(suiv)+"</span>";
  return tete+sub("Quatre petites choses, et votre Espace se remplit tout seul.")+'<span class="ep-fin ep-lst">'+E.map(function(e){return '<div class="ep-li'+(e[3]?" fait":"")+'">'+rond(e)+'<span class="x"><b>'+esc(e[1])+"</b><small>"+esc(e[3]?"C'est fait":e[2])+"</small></span>"+(e[3]?"":bouton(e,e!==suiv))+"</div>"}).join("")+"</span>"};
W.encaisser=function(z){var f=factures();
  if(!F.fa().length)return vide("À ENCAISSER","Pas encore de facture","Quand vous ferez une facture, son paiement se suivra ici.","Faire une facture",'data-f2cree="facture"');
  if(!f.att.length&&!f.pret.length)return cap("À ENCAISSER")+big("0","€")+sub("Tout est encaissé");
  var h=cap("À ENCAISSER");
  if(z==="P")return h+big(eur(f.tot),"€")+sub(f.ret?'dont <em>'+eur(f.ret)+" € en retard</em>":f.att.length+" facture"+(f.att.length>1?"s":"")+" envoyée"+(f.att.length>1?"s":""))+'<span class="ep-fin">'+bar([[f.paye,"a"],[f.tot-f.ret,"b"],[f.ret,"c"]])+"</span>";
  h+='<span class="ep-row">'+big(eur(f.tot),"€")+sub(f.ret?'dont <em>'+eur(f.ret)+" € en retard</em>":"attendu de vos clients")+"</span>";
  var lg='<span class="ep-leg">'+(f.paye?"<span>Payé "+eur(f.paye)+" €</span>":"")+(f.tot-f.ret>0?"<span>Attendu "+eur(f.tot-f.ret)+" €</span>":"")+(f.ret?"<em>Retard "+eur(f.ret)+" €</em>":"")+"</span>";
  if(z==="M")return h+'<span class="ep-fin">'+bar([[f.paye,"a"],[f.tot-f.ret,"b"],[f.ret,"c"]])+lg+"</span>";
  h+='<span class="ep-mid">'+bar([[f.paye,"a"],[f.tot-f.ret,"b"],[f.ret,"c"]])+lg+"</span>";
  var R=f.att.slice(0,3).map(function(a,i){VU["fa:"+a.f.id]=1;return ligne("fa",esc(F.nomCli(a.f.cli))+" · "+eur(a.v)+" €",a.r?"en retard · envoyée "+esc(a.f.env||""):"envoyée "+esc(a.f.env||""),i===0&&a.r?btn("Relancer",'data-accv="factures"'):"",0,a.r?"acc":"")});
  return h+'<span class="ep-fin">'+R.join("")+"</span>"};
W.devis=function(z){if(!(X.D||[]).length)return vide("DEVIS","Pas encore de devis","Vous le faites en quelques lignes, il part par e-mail.","Créer un devis",'data-f2cree="devis"');
  var v=devis(),p=v.tot?v.sg/v.tot:0;
  var arc='<svg class="ep-arc" viewBox="0 0 100 84" aria-hidden="true"><path d="M14 74 A42 42 0 1 1 86 74" class="a0"/><path d="M14 74 A42 42 0 1 1 86 74" class="a1" stroke-dasharray="'+(p*198).toFixed(1)+' 300"'+(p?"":' style="display:none"')+'/><text x="50" y="58" text-anchor="middle">'+v.sg+"/"+v.tot+"</text></svg>";
  if(z==="P")return cap("DEVIS ACCEPTÉS")+'<span class="ep-ctr">'+arc+"</span>"+sub(v.tot?"<b>"+v.att.length+"</b> en attente":"aucun devis envoyé","ep-mil");
  var h=cap("DEVIS ACCEPTÉS")+'<span class="ep-row al">'+arc+'<span class="ep-col">'+big(eur(v.mt),"€")+sub("signés")+sub("<b>"+v.att.length+"</b> en attente de réponse")+"</span></span>";
  if(z==="M")return h;
  return h+'<span class="ep-fin">'+v.att.slice(0,3).map(function(a,i){var k="dv:"+a.x.id,dj=VU[k];VU[k]=1;return ligne("de",esc(a.x.client)+" · "+eur(a.ht)+" €",a.j!=null?"envoyé il y a "+a.j+" jour"+(a.j>1?"s":""):"envoyé",i===0&&!dj&&a.j>=7?btn("Relancer",'data-accv="devis"'):"")}).join("")+"</span>"};
W.depenses=function(z){if(!((window.PCDEP&&PCDEP.liste())||[]).length)return vide("DÉPENSES","Pas encore de dépense","Photographiez un ticket : il se range tout seul.","Ajouter un ticket",'data-f2cree="depense"');
  var x=depenses(),mn=MOIS[auj().getMonth()].toUpperCase(),dif=x.tp?x.tot-x.tp:null;
  var cmp=!x.M.length?"aucune dépense ce mois":dif==null?(x.M.length+" dépense"+(x.M.length>1?"s":"")):Math.abs(Math.round(dif)).toLocaleString("fr-FR")+" € de "+(dif<0?"moins":"plus")+" qu'en "+MOIS[(auj().getMonth()+11)%12];
  var nu=["a","b","c"],br=bar(x.C.slice(0,3).map(function(c,i){return [c[1],nu[i]]}).concat(x.C.length>3?[[x.C.slice(3).reduce(function(s,c){return s+c[1]},0),"c"]]:[]));
  var h=cap("DÉPENSES · "+mn);
  /* 30/11 19h52 (Cyril) : le Petit montrait un grand vide ; on y met la dernière dépense du mois */
  var der=x.M[0];
  if(z==="P")return h+big(eur(x.tot),"€")+sub(cmp)+(der?'<span class="ep-der"><small>Dernière</small><b>'+esc(String(der.ou||CATN[der.cat]||"Dépense").split(",")[0])+"</b><em>"+eur(+der.ttc||0)+" €</em></span>":"")+'<span class="ep-fin">'+br+"</span>";
  var lg='<span class="ep-cat">'+x.C.slice(0,3).map(function(c,i){return '<span><i class="'+nu[i]+'"></i>'+esc(c[0])+"<b>"+eur(c[1])+" €</b></span>"}).join("")+"</span>";
  var top='<span class="ep-row al">'+'<span class="ep-col">'+big(eur(x.tot),"€")+sub(cmp)+"</span>"+lg+"</span>";
  if(z==="M")return (x.ar?'<span class="ep-hd">'+cap("DÉPENSES · "+mn)+'<button type="button" class="ep-soft" data-accv="depenses"><i class="ep-pt"></i>'+x.ar+" à ranger</button></span>":h)+top+'<span class="ep-fin">'+br+"</span>";
  return '<span class="ep-hd">'+cap("DÉPENSES · "+mn)+(x.ar?'<button type="button" class="ep-soft" data-accv="depenses"><i class="ep-pt"></i>'+x.ar+" ticket"+(x.ar>1?"s":"")+" à ranger</button>":"")+"</span>"+top+'<span class="ep-mid">'+br+"</span>"+
    '<span class="ep-fin">'+x.M.slice(0,3).map(function(m){return ligne("dp",esc(String(m.ou||"").split(",")[0])+" · "+eur(m.ttc)+" €",esc((CATN[m.cat]||"")+" · "+(m.d||"")))}).join("")+"</span>"};
/* Mes chiffres : encaissé du mois + 6 mois en barres, avec repères (montant de chaque mois, moyenne en pointillé, graduations sur le Grand) */
function serie(){var t=auj(),f=factures();
  if(demo())return {v:[4500,6050,5270,7260,6400,8640],sg:14210,dp:depenses().tot,ex:1};
  var V=[0,0,0,0,0,0];F.fa().forEach(function(x){if(x.st!=="payee")return;var dx=dDe(x.paye);if(!dx)return;var m=(t.getFullYear()-dx.getFullYear())*12+t.getMonth()-dx.getMonth();if(m>=0&&m<6){try{V[5-m]+=X.cf.ftot(x).ttc}catch(e){}}});
  return {v:V,sg:devis().mt,dp:depenses().tot,ex:0}}
function barres(S,z){var V=S.v,t=auj(),mx=Math.max.apply(null,V.concat([1])),pas=mx>20000?10000:mx>8000?2500:mx>2000?1000:500,haut=Math.ceil(mx*1.1/pas)*pas,moy=V.reduce(function(a,b){return a+b},0)/6;
  var h='<span class="ep-gr '+z+'">';
  if(z!=="P")h+='<span class="ep-moy"><i></i>moyenne '+eur(Math.round(moy/50)*50)+" €</span>";
  h+='<span class="ep-zone">';
  if(z==="G")for(var g=0;g<=haut;g+=pas)h+='<span class="ep-gl" style="bottom:'+(g/haut*100)+'%"><small>'+(g?kf(g)+" k":"0")+"</small></span>";
  h+='<span class="ep-ml" style="bottom:'+(moy/haut*100)+'%"></span><span class="ep-bs">'+V.map(function(v,i){return '<span class="ep-b'+(i===5?" on":"")+'" style="height:'+(v/haut*100)+'%"><small>'+(z==="P"?kf(v):kf(v)+" k")+"</small></span>"}).join("")+"</span></span>";
  if(z!=="P")h+='<span class="ep-mo">'+V.map(function(v,i){return "<span"+(i===5?' class="on"':"")+">"+MOIS[(t.getMonth()+i+7)%12]+"</span>"}).join("")+"</span>";
  return h+"</span>"}
W.chiffres=function(z){var S=serie(),mn=MOIS[auj().getMonth()].toUpperCase(),v=S.v[5];
  if(!S.ex&&!S.v.some(Boolean))return cap("ENCAISSÉ · "+mn)+sub("Pas encore de chiffres ici : ils viennent de vos factures payées.")+'<span class="ep-fin">'+btn("Factures",'data-accv="factures"',1)+"</span>";
  if(z==="P")return cap("ENCAISSÉ · "+mn)+big(eur(v),"€")+sub("sur "+eur(S.sg)+" € signés")+'<span class="ep-fin">'+barres(S,"P")+"</span>";
  if(z==="M")return cap("ENCAISSÉ · "+mn)+'<span class="ep-row al st"><span class="ep-col">'+big(eur(v),"€")+sub("sur "+eur(S.sg)+" € signés")+"</span>"+barres(S,"M")+"</span>";
  return cap("MES CHIFFRES · "+mn)+'<span class="ep-trois"><span>'+big(eur(v),"€")+sub("encaissé")+"</span><span>"+big(eur(S.sg),"€")+sub("signé")+"</span><span>"+big(eur(S.dp),"€")+sub("dépensé")+'</span></span><span class="ep-fin">'+barres(S,"G")+"</span>"};
W.demandes=function(z){var R=demandes(),n=R.length;
  if(!n&&!demo())return vide("NOUVELLES DEMANDES","Pas encore de demande","Vos clients vous écrivent depuis votre page de demande : elles arrivent ici.");
  if(z==="P")return cap("NOUVELLES DEMANDES")+big(n)+sub(n?"à regarder":"rien de nouveau")+(n?'<span class="ep-fin ep-row"><span class="ep-av">'+R.slice(0,3).map(function(r){return "<i>"+esc(ini(r.n))+"</i>"}).join("")+'</span><button type="button" class="ep-lien" '+R[0].attr+">Voir ›</button></span>":"");
  var h=cap("NOUVELLES DEMANDES"+(n?" · "+n:""));if(!n)return h+sub("Rien de nouveau. Les demandes arrivent par votre formulaire.");
  var L=R.slice(0,z==="M"?2:3).map(function(r,i){VU["pd:"+r.n]=1;return '<div class="ep-li"><span class="ep-ini">'+esc(ini(r.n))+'</span><span class="x"><b>'+esc(r.n)+"</b><small>"+esc(r.q)+"</small></span>"+(z==="G"?btn(r.pd?"Vérifier":"Voir",r.attr,i>0):'<button type="button" class="ep-lien" '+r.attr+">›</button>")+"</div>"}).join("");
  return h+'<span class="ep-fin'+(z==="G"?" ep-lst":"")+'">'+L+"</span>"};
W.afaire=function(z){var D=A.donnees(),AF=F.aFaire(D),VB={valider:"Vérifier",envoyer:"Envoyer",ranger:"Ranger",suivre:"Voir"},IC={predevis:"de",facture:"fa",depense:"dp",fournisseur:"de",attente:"de",entretien:"ch"};
  var L=AF.filter(function(x){if(x[1]==="predevis"&&VU.dem)return false;if(x[1]==="facture"&&VU.enc&&x[4]!=="envoyer")return false;return true});
  var tot=L.reduce(function(s,x){return s+(x[4]==="suivre"?0:(x[0]||0))},0);
  if(z==="P")return cap("À FAIRE")+big(tot)+sub(tot?"à faire":"tout est à jour")+(L[0]?'<span class="ep-fin"><button type="button" class="ep-lien" data-accv="'+L[0][5]+'">'+esc(F.ligneAF(L[0]))+" ›</button></span>":"");
  if(!L.length)return cap("À FAIRE")+sub("Tout est à jour. Rien à valider ni à envoyer.");
  var n=z==="M"?2:4,R=L.slice(0,n).map(function(x,i){return ligne(IC[x[1]]||"ck",esc(F.ligneAF(x)),esc(x[6]||""),btn(VB[x[4]]||"Voir",'data-accv="'+x[5]+'"',i>0))}).join("");
  return cap("À FAIRE · "+tot)+'<span class="ep-fin ep-lst">'+R+(L.length>n&&z==="G"?'<button type="button" class="ep-lien dr" data-accv="devis"><small>+'+(L.length-n)+"</small> Tout voir ›</button>":"")+"</span>"};
function adrCh(c){return String(c.adr||c.adresse||c.v||"")}
W.chantiers=function(z){var C=chantiers(),L=C.L,n=L.length;
  if(!n&&!Object.keys(X.CH||{}).length&&!demo())return vide("CHANTIERS","Pas encore de chantier","Un devis accepté devient un chantier, avec ses dates et son avancement.");
  if(!n)return cap("CHANTIERS")+big(0)+sub("aucun chantier en cours");
  if(z==="P")return cap("CHANTIERS")+big(n)+sub("en cours")+'<span class="ep-fin">'+(C.nPb?sub("<em>"+C.nPb+" à régler</em>"):sub("à jour ✓"))+"</span>";
  var r1=L[0],j1=jours(r1.c);
  if(z==="M")return cap("CHANTIER DU JOUR")+'<span class="ep-row al"><span class="ep-col"><b class="ep-t">'+esc(r1.c.n)+"</b>"+sub(esc(r1.c.v||""))+"</span>"+(j1?'<span class="ep-jc g"><b>J'+j1.k+"<small>/"+j1.n+"</small></b>"+points(j1.k,j1.n)+"</span>":'<b class="ep-big s">'+r1.p+"<small>%</small></b>")+'</span><span class="ep-fin ep-row">'+sub(n>1?"+ "+(n-1)+" autre"+(n>2?"s":"")+" chantier"+(n>2?"s":""):"")+(adrCh(r1.c)?btn("Y aller",'data-gps="'+esc(adrCh(r1.c))+'"'):btn("Ouvrir",'data-chouv="'+esc(r1.c.id)+'"'))+"</span>";
  return '<span class="ep-hd">'+cap("CHANTIERS EN COURS · "+n)+(C.nPb?'<span class="ep-soft st"><i class="ep-pt"></i>'+C.nPb+" à régler</span>":"")+'</span><span class="ep-fin ep-lst">'+L.slice(0,3).map(function(r){var j=jours(r.c);
    return '<button type="button" class="ep-li" data-chouv="'+esc(r.c.id)+'"><span class="ep-rd">'+I("ch")+'</span><span class="x"><b>'+esc(r.c.n)+"</b><small"+(r.pb?' class="acc"':"")+">"+esc(r.pb?"à régler":(r.c.v||""))+'</small></span><span class="ep-jc">'+(j?"<b>J"+j.k+"<small>/"+j.n+"</small></b>"+points(j.k,j.n):"<b>"+(r.c.st==="run"?r.p+" %":"à démarrer")+"</b>")+"</span></button>"}).join("")+"</span>"+
    (adrCh(r1.c)?'<span class="ep-bas">'+btn("Y aller · "+esc(r1.c.n),'data-gps="'+esc(adrCh(r1.c))+'"')+"</span>":"")};
W.scanner=function(z){var B=[["dp","Ticket"],["fa","Facture"],["de","Devis fourn."]];
  if(z==="P")return cap("SCANNER")+'<button type="button" class="ep-gros" data-f2="doc">'+I("sc")+"<b>Un papier</b></button>";
  return cap("SCANNER")+'<span class="ep-ics'+(z==="G"?" g":"")+'">'+B.map(function(b){return '<button type="button" data-f2="doc"><span>'+I(b[0])+"</span>"+b[1]+"</button>"}).join("")+"</span>"+sub("Cliky lit le papier et le range","ep-mil ep-fin")};
W.ouetes=function(){return '<div id="f2-slot-ouetes"></div>'};
var MUS=[["apple","Apple Music","https://music.apple.com/"],["spotify","Spotify","https://open.spotify.com/"],["deezer","Deezer","https://www.deezer.com/"]];
W.musique=function(z){var pr=lsG("pc-ep-musique","")||"",M=MUS.filter(function(m){return m[0]===pr})[0];
  var b=function(m,g){return '<a class="ep-mus'+(g?" g":"")+'" href="'+m[2]+'" target="_blank" rel="noopener" data-epmus="'+m[0]+'">'+I("mu")+"<b>"+m[1]+"</b></a>"};
  if(z==="P")return cap("MUSIQUE")+(M?'<span class="ep-fin">'+b(M,1)+"</span>":sub("Choisissez votre appli")+'<span class="ep-fin">'+btn("Choisir",'data-f2="ep-musique"',1)+"</span>");
  return '<span class="ep-hd">'+cap("MUSIQUE")+'<button type="button" class="ep-lien" data-f2="ep-musique">'+(M?"Changer":"Mon appli")+"</button></span>"+'<span class="ep-fin ep-mus3'+(z==="G"?" g":"")+'">'+MUS.map(function(m){return b(m,m[0]===pr)}).join("")+"</span>"+(z==="G"?sub("Un toucher ouvre l'appli sur votre téléphone.","ep-mil"):"")};
W.creer=function(z){var CR=F.clikyOn()?[["predevis","plan","Pré-devis"],["devis","de","Devis"]]:[["devis","de","Devis"]];
  CR=CR.concat([["facture","fa","Facture"],["depense","photo","Dépense"],["client","user","Client"],["rdv","cal","RDV"]]);if(z==="P")CR=CR.slice(0,4);
  /* 8/12 idée 4 : une ligne utile sous le nom, montrée seulement si la tuile est assez haute (rf.css .rf-mx) */
  var AIDE={predevis:"Cliky le prépare avec vos prix",devis:"Pour un client, pièce par pièce",facture:"Acompte ou facture finale",depense:"Photo du ticket ou de la facture",client:"Particulier ou professionnel",rdv:"Ajouté à votre planning"};
  return cap("CRÉER")+'<span class="ep-ics '+z+'">'+CR.map(function(x){return '<button type="button" data-f2cree="'+x[0]+'"><span>'+I(x[1])+"</span>"+(z==="G"&&AIDE[x[0]]?'<small class="rf-mx rf-mxc"><i>'+AIDE[x[0]]+"</i></small>":"")+(z==="G"?'<b class="ep-lb">'+x[2]+"</b>":x[2])+"</button>"}).join("")+"</span>"};

/* ---------- taille Mini (Cyril 30/11 : « 4 dans 1 petite », seulement pour ceux qui ont peu à montrer) :
   l'icône, un chiffre, un mot ; un toucher ouvre la page ---------- */
var MINI={
 demandes:function(){var n=demandes().length;return ["cl",String(n),n>1?"demandes":"demande",'data-accv="'+vuePd()+'"',n?1:0]},
 afaire:function(){var D=A.donnees(),n=F.aFaire(D).reduce(function(s,x){return s+(x[4]==="suivre"?0:(x[0]||0))},0);return ["ck",String(n),"à faire",'data-accv="devis"',n?1:0]},
 chantiers:function(){var n=chantiers().L.length;return ["ch",String(n),n>1?"chantiers":"chantier",'data-accv="chantiers"']},
 scanner:function(){return ["sc","","Scanner",'data-f2="doc"']},
 creer:function(){return ["pl","","Créer",'data-f2="ep-creer"']},
 musique:function(){var pr=lsG("pc-ep-musique",""),M=MUS.filter(function(m){return m[0]===pr})[0];return M?["mu","",M[1],'data-f2="ep-mus:'+M[0]+'"']:["mu","","Musique",'data-f2="ep-musique"']}};
/* « Mini large » (Cyril 30/11 : « 2 petits sur la largeur ») : une bande de la hauteur d'un Mini, sur la largeur de 2 Petits.
   Le titre, le grand chiffre et une phrase sur une seule ligne ; toute la bande se touche. [icône, chiffre, phrase, appui] */
var BANDE={
 demarrer:function(){var S=etapes(),E=S.E,suiv=E.filter(function(e){return !e[3]})[0]||E[0];return ["ck",(E.length-S.reste)+"/"+E.length,"Prochaine étape : "+suiv[1],'data-f2="ep-go:'+suiv[0]+'"']},
 encaisser:function(){if(!F.fa().length)return ["fa","","Pas encore de facture · En faire une",'data-f2cree="facture"'];var f=factures();return ["fa",eur(f.tot)+" €",f.ret?"dont "+eur(f.ret)+" € en retard":f.tot?"attendu de vos clients":"tout est encaissé",'data-accv="factures"',f.ret?1:0]},
 devis:function(){if(!(X.D||[]).length)return ["de","","Pas encore de devis · En créer un",'data-f2cree="devis"'];var v=devis();return ["de",v.sg+"/"+v.tot,"acceptés · "+v.att.length+" en attente",'data-accv="devis"']},
 depenses:function(){if(!((window.PCDEP&&PCDEP.liste())||[]).length)return ["dp","","Pas encore de dépense · Ajouter un ticket",'data-f2cree="depense"'];var x=depenses();return ["dp",eur(x.tot)+" €","dépensé en "+MOISL[auj().getMonth()]+(x.ar?" · "+x.ar+" à ranger":""),'data-accv="depenses"',x.ar?1:0]},
 chiffres:function(){var S=serie();if(!S.ex&&!S.v.some(Boolean))return ["gr","","Pas encore de chiffres : ils viennent de vos factures payées",'data-accv="factures"'];return ["gr",eur(S.v[5])+" €","encaissé en "+MOISL[auj().getMonth()]+" · "+eur(S.sg)+" € signés",'data-accv="factures"']},
 demandes:function(){var n=demandes().length;return ["cl",String(n),n?(n>1?"demandes à regarder":"demande à regarder"):"rien de nouveau pour l'instant",'data-accv="'+vuePd()+'"',n?1:0]},
 afaire:function(){var D=A.donnees(),n=F.aFaire(D).reduce(function(s,x){return s+(x[4]==="suivre"?0:(x[0]||0))},0);return ["ck",String(n),n?"choses à faire":"tout est à jour",'data-accv="devis"',n?1:0]},
 chantiers:function(){var C=chantiers(),n=C.L.length;return ["ch",String(n),(n>1?"chantiers en cours":"chantier en cours")+(C.nPb?" · "+C.nPb+" à régler":""),'data-accv="chantiers"',C.nPb?1:0]},
 scanner:function(){return ["sc","","Un papier à lire : Cliky le range",'data-f2="doc"']},
 creer:function(){return ["pl","+","Devis, facture, dépense, client, rendez-vous",'data-f2="ep-creer"']},
 musique:function(){var pr=lsG("pc-ep-musique",""),M=MUS.filter(function(m){return m[0]===pr})[0];return M?["mu","","Ouvrir "+M[1],'data-f2="ep-mus:'+M[0]+'"']:["mu","","Choisir mon appli de musique",'data-f2="ep-musique"']}};
var BTIT={demarrer:"POUR BIEN DÉMARRER",encaisser:"À ENCAISSER",devis:"DEVIS ACCEPTÉS",depenses:"DÉPENSES",chiffres:"ENCAISSÉ",demandes:"NOUVELLES DEMANDES",afaire:"À FAIRE",chantiers:"CHANTIERS",scanner:"SCANNER",creer:"CRÉER",musique:"MUSIQUE"};
function bande(k){return fiche(k,"L")}
var MCOURT={prix:"Achats",reglages:"Réglages",options:"Mes options",monequipe:"Équipe",vehicules:"Véhicules"};
function semaineN(){var t=auj(),n=0;for(var i=0;i<7;i++)n+=A.evs(A.iso(new Date(t.getTime()+i*864e5))).length;return n}
/* [chiffre, phrase] d'un menu : seulement de vrais chiffres, sinon une phrase qui dit à quoi il sert */
function menuInfo(v){try{
  if(v==="clients"){var n=Object.keys(X.DOS||{}).length;return [String(n),n>1?"clients":"client"]}
  if(v==="factures"){var n2=F.fa().length;return [String(n2),n2>1?"factures":"facture"]}
  if(v==="planning"){var n3=semaineN();return [String(n3),"rendez-vous sur 7 jours"]}
  if(v==="prix")return ["","Demandes de prix, tarifs"];
  if(v==="produits")return ["","Vos prix et vos produits"];
  if(v==="cotes")return ["","Prendre des cotes"];
  if(v==="plans")return ["","Les plans de vos clients"];
  if(v==="reglages")return ["","Votre entreprise, vos options"];
  if(v==="options")return ["","Voir vos options"];
  if(v==="predevis")return ["","Préparés par Cliky"];
 }catch(e){}return ["",""]}
/* 2/12 (Cyril) : nouvelles icônes pleines (icones-pleines.js) pour les menus et les widgets qui représentent un menu */
var PCI_W={de:"devis",dp:"depenses",ch:"chantiers",fa:"factures",sc:"scanner",pl:"creer"};
function pci(k,cls){return window.PCICO&&PCICO.a(k)?PCICO.svg(k).replace('class="pci"','class="pci '+cls+'"'):""}
function menuIco(v){if(window.PCICO&&PCICO.a(v))return PCICO.svg(v);if(v==="options")return '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2.2"/><rect x="13" y="4" width="7" height="7" rx="2.2"/><rect x="4" y="13" width="7" height="7" rx="2.2"/><path d="M16.5 13.5v6M13.5 16.5h6"/></svg>';var B=window.PCBarre,i=v==="reglages"?null:(B&&B.info(v));if(v==="reglages")return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/></svg>';var svg=i&&i.ico?String(i.ico):'<svg viewBox="0 0 24 24">'+P.mod+"</svg>";return svg}
function menuW(v,z){var mi=menuInfo(v),nom=(MCOURT[v]||(window.PCBarre&&PCBarre.info(v)||{}).nom||v),ico=menuIco(v),deco=/class="pci"/.test(ico)?ico.replace('class="pci"','class="pci ep-deco"'):ico.replace(/<svg[^>]*>/,'<svg class="ep-deco" viewBox="0 0 24 24" aria-hidden="true">'),at='data-f2="ep-m:'+v+'"';
  if(z==="S"||z==="L")return fiche("m-"+v,z);
  return deco+cap(esc(nom).toUpperCase())+(mi[0]?big(esc(mi[0])):'<span class="ep-mrd">'+ico+"</span>")+sub(esc(mi[1]))+'<span class="ep-fin">'+btn("Ouvrir",at)+"</span>"}
var MTIT={demandes:"DEMANDES",afaire:"À FAIRE",chantiers:"CHANTIERS",scanner:"SCANNER",creer:"CRÉER",musique:"MUSIQUE"};
/* même style que les autres widgets (Cyril 30/11) : petit titre en capitales, grand chiffre fin, grande icône au trait en fond */
/* 30/11 (Cyril : « les Minis et les Minis larges n'ont rien à voir avec les autres widgets ») :
   un Mini et un Mini large sont dessinés EXACTEMENT comme un Petit, en plus petit : titre, grand chiffre fin
   avec son unité en petit (comme le €), une phrase dessous (en laiton quand c'est important), une barre en bas
   quand il y a un avancement, et la grande icône en fond. Toujours de vraies données. */
function nomsDe(L){return L.slice(0,2).map(function(n){return String(n||"").split(" ")[0]}).filter(Boolean).join(" · ")}
function fd(k){var o={};try{
  if(k==="demandes"){var R=demandes(),n=R.length;o={ic:"cl",t:"DEMANDES",n:String(n),u:n>1?"nouvelles":"nouvelle",s:n?nomsDe(R.map(function(r){return r.n})):"rien de nouveau",f:n?1:0,at:'data-accv="'+vuePd()+'"'}}
  else if(k==="afaire"){var D=A.donnees(),L=F.aFaire(D),n2=L.reduce(function(s,x){return s+(x[4]==="suivre"?0:(x[0]||0))},0);o={ic:"ck",t:"À FAIRE",n:String(n2),u:"à faire",s:n2&&L[0]?F.ligneAF(L[0]):"tout est à jour",f:n2?1:0,at:'data-accv="devis"'}}
  else if(k==="chantiers"){var C=chantiers(),n3=C.L.length,moy=n3?Math.round(C.L.reduce(function(a,r){return a+r.p},0)/n3):0;o={ic:"ch",t:"CHANTIERS",n:String(n3),u:"en cours",s:C.nPb?C.nPb+" à régler":n3?"avancés à "+moy+" %":"aucun pour l'instant",f:C.nPb?1:0,fin:n3?bar([[moy,"a"],[100-moy,"c"]]):"",at:'data-accv="chantiers"'}}
  else if(k==="scanner")o={ic:"sc",t:"SCANNER",vt:"Un papier",s:"Cliky le lit et le range",at:'data-f2="doc"'};
  else if(k==="creer")o={ic:"pl",t:"CRÉER",n:"+",s:"Devis, facture, client…",at:'data-f2="ep-creer"'};
  else if(k==="musique"){var pr=lsG("pc-ep-musique",""),M=MUS.filter(function(m){return m[0]===pr})[0];o=M?{ic:"mu",t:"MUSIQUE",vt:M[1],s:"Ouvrir",at:'data-f2="ep-mus:'+M[0]+'"'}:{ic:"mu",t:"MUSIQUE",vt:"Ma musique",s:"Choisir mon appli",at:'data-f2="ep-musique"'}}
  else if(k==="demarrer"){var S=etapes(),E=S.E,su=E.filter(function(e){return !e[3]})[0]||E[0],fa=E.length-S.reste;o={ic:"ck",t:"POUR BIEN DÉMARRER",n:fa+"/"+E.length,s:"Ensuite : "+su[1],fin:bar([[fa,"a"],[E.length-fa,"c"]]),at:'data-f2="ep-go:'+su[0]+'"'}}
  else if(k==="encaisser"){if(!F.fa().length)o={ic:"fa",t:"À ENCAISSER",vt:"Pas encore de facture",s:"En faire une",at:'data-f2cree="facture"'};else{var f=factures();o={ic:"fa",t:"À ENCAISSER",n:eur(f.tot),u:"€",s:f.ret?"dont "+eur(f.ret)+" € en retard":f.tot?"attendu de vos clients":"tout est encaissé",f:f.ret?1:0,at:'data-accv="factures"'}}}
  else if(k==="devis"){if(!(X.D||[]).length)o={ic:"de",t:"DEVIS ACCEPTÉS",vt:"Pas encore de devis",s:"En créer un",at:'data-f2cree="devis"'};else{var v=devis();o={ic:"de",t:"DEVIS ACCEPTÉS",n:v.sg+"/"+v.tot,s:v.att.length+" en attente",at:'data-accv="devis"'}}}
  else if(k==="depenses"){if(!((window.PCDEP&&PCDEP.liste())||[]).length)o={ic:"dp",t:"DÉPENSES",vt:"Pas encore de dépense",s:"Ajouter un ticket",at:'data-f2cree="depense"'};else{var x=depenses();o={ic:"dp",t:"DÉPENSES · "+MOISL[auj().getMonth()].toUpperCase(),n:eur(x.tot),u:"€",s:x.ar?x.ar+" à ranger":"tout est rangé",f:x.ar?1:0,at:'data-accv="depenses"'}}}
  else if(k==="chiffres"){var Sr=serie();if(!Sr.ex&&!Sr.v.some(Boolean))o={ic:"gr",t:"ENCAISSÉ",vt:"Pas encore de chiffres",s:"Ils viennent de vos factures payées",at:'data-accv="factures"'};else o={ic:"gr",t:"ENCAISSÉ · "+MOISL[auj().getMonth()].toUpperCase(),n:eur(Sr.v[5]),u:"€",s:eur(Sr.sg)+" € signés",at:'data-accv="factures"'}}
  else if(/^m-/.test(k)){var mv=k.slice(2),mi=menuInfo(mv),nom=(MCOURT[mv]||(window.PCBarre&&PCBarre.info(mv)||{}).nom||mv),ico=menuIco(mv);o={svg:ico,t:String(nom).toUpperCase(),at:'data-f2="ep-m:'+mv+'"'};
    if(mv==="clients"){var O=Object.keys(X.DOS||{}).map(function(i){return X.DOS[i]&&X.DOS[i].n}).filter(Boolean);o.n=String(O.length);o.u=O.length>1?"clients":"client";o.s=O.length?nomsDe(O):"ajoutez le premier"}
    else if(mv==="factures"){var ff=factures(),nf=F.fa().length;o.n=String(nf);o.u=nf>1?"factures":"facture";o.s=ff.att.length?ff.att.length+" à encaisser":nf?"tout est payé":"pas encore de facture";o.f=ff.ret?1:0}
    else if(mv==="planning"){o.n=String(semaineN());o.u="rdv";o.s="sur 7 jours"}
    else{o.vt=mi[1]||nom;o.s="Ouvrir"}}
 }catch(e){}return o}
function fiche(k,z){var o=fd(k),deco=o.svg&&/class="pci"/.test(o.svg)?String(o.svg).replace('class="pci"','class="pci ep-deco"'):o.svg?String(o.svg).replace(/<svg[^>]*>/,'<svg class="ep-deco" viewBox="0 0 24 24" aria-hidden="true">'):'<svg class="ep-deco" viewBox="0 0 24 24" aria-hidden="true">'+(P[o.ic]||"")+"</svg>";
  /* Mini (étroit) : le mot de l'unité passe sous le chiffre, comme « 1 en attente » sous le 1/2 d'un Petit ; € reste collé au chiffre */
  var etroit=z==="S"&&o.u&&o.u!=="€",ph=o.s?(o.f?"<em>"+esc(o.s)+"</em>":esc(o.s)):"";
  var corps=o.n?big(esc(o.n),o.u&&!etroit?esc(o.u):""):'<b class="ep-vt">'+esc(o.vt||"")+"</b>";
  return '<button type="button" class="ep-fi ep-fi-'+z+'" '+(o.at||"")+">"+deco+cap(esc(o.t||""))+
   '<span class="ep-fl">'+corps+(etroit?sub(esc(o.u),"ep-u"):"")+(ph?sub(ph):"")+"</span>"+(o.fin?'<span class="ep-fin">'+o.fin+"</span>":"")+"</button>"}

function mini(k){return fiche(k,"S")}

/* ---------- les petites icônes des menus sans widget ---------- */
var MW={encaisser:"factures",devis:"devis",depenses:"depenses",demandes:"devis",chantiers:"chantiers",chiffres:"factures",afaire:null,scanner:null,ouetes:null,musique:null,creer:null};
function menus(c){var B=window.PCBarre;if(!B||!B.TOUS)return "";var bas=(B.bas&&B.bas())||[],pris={accueil:1,predevis:1};bas.forEach(function(v){pris[v]=1});
  c.ordre.forEach(function(k){if(c.on[k]&&dispo(k)&&MW[k])pris[MW[k]]=1;if(c.on[k]&&/^m-/.test(k))pris[k.slice(2)]=1});
  var L=B.TOUS.filter(function(v){return !pris[v]&&v!=="micro"}),COURT={cadences:"Cadences",vehicules:"Véhicules",monequipe:"Équipe",options:"Options",reglages:"Réglages"};
  if(L.indexOf("reglages")<0)L.push("reglages");
  return '<nav class="ep-menus" aria-label="Autres menus">'+L.map(function(v){var bi=v==="reglages"||v==="options"?{nom:v==="reglages"?"Réglages":"Mes options"}:(window.PCBarre&&PCBarre.info(v)),i=bi&&window.PCICO&&PCICO.a(v)?{ico:PCICO.svg(v),nom:bi.nom}:v==="reglages"?{ico:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 10a2 2 0 1 1 0 4z"/></svg>',nom:"Réglages"}:B.info(v);
    if(!i)return "";return '<button type="button" data-f2="ep-m:'+v+'"><span>'+i.ico+"</span>"+esc(COURT[v]||i.nom)+"</button>"}).join("")+"</nav>"}

/* ---------- l'Accueil ---------- */
var SPAN={P:1,M:2,G:2};
/* 2/12 (Cyril) : 5 rangées de widgets ; sur un petit téléphone (iPhone SE), 4 rangées sans celle du bas, et les autres plus grands */
/* 2/12 (Cyril : widgets coupés sur iPhone) : on compte la hauteur VRAIMENT libre (sans l'encoche ni la barre du système, safe-area) */
var SAFE=null;function safeH(){if(!SAFE){SAFE=document.createElement("div");SAFE.style.cssText="position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";document.body.appendChild(SAFE)}
  var c=getComputedStyle(SAFE);return (parseFloat(c.paddingTop)||0)+(parseFloat(c.paddingBottom)||0)}
function RANGS(){return !grand()&&innerHeight-safeH()<750?4:5}
/* 2/12 18h30 (Cyril) : sur téléphone, sous le calendrier, une seule composition fixe (maquette E1 « Graphiques », couleurs C2) :
   une grande tuile du mois (anneau encaissé / à encaisser, dépenses, « Il vous reste »), À encaisser et Demandes à droite,
   puis À faire, Chantiers et Devis. Couleurs du calendrier : la couleur de l'Espace (--f2-act-j / --f2-act-n) et le laiton
   pour ce qui attend. Toucher une tuile ouvre sa page. pc-ep-acc = "grille" remet les widgets à choisir. */
P.up='<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>';
function accBord(){try{var t=localStorage.getItem("pc-ep-bord");return /^[0-3]$/.test(t||"")?t:"2"}catch(e){return "2"}}
function accBtn(){try{var t=localStorage.getItem("pc-ep-btn");return /^[0-4]$/.test(t||"")?t:"2"}catch(e){return "2"}}
function accRacc(){try{return localStorage.getItem("pc-ep-racc")==="0"?"0":"1"}catch(e){return "1"}}
function accDA(){try{return localStorage.getItem("pc-ep-da")==="0"?"0":"1"}catch(e){return "1"}}
function yaMode(){try{var t=localStorage.getItem("pc-ep-ya");return /^[0-4]$/.test(t||"")?t:"1"}catch(e){return "1"}}
function cal4(){try{return localStorage.getItem("pc-ep-cal4")!=="0"}catch(e){return true}}
function jvMode(){try{var t=localStorage.getItem("pc-ep-jv");return /^[0-4]$/.test(t||"")?t:"0"}catch(e){return "0"}}
function primMode(){try{var t=localStorage.getItem("pc-ep-prim");return /^[0-4]$/.test(t||"")?t:"1"}catch(e){return "1"}}
function teteMode(){try{var t=localStorage.getItem("pc-ep-tete");return /^[0-8]$/.test(t||"")?t:"7"}catch(e){return "7"}}
function accTeinte(){try{var t=localStorage.getItem("pc-ep-teinte");return /^[1-4]$/.test(t||"")?t:"2"}catch(e){return "2"}}
function accMode(){try{return localStorage.getItem("pc-ep-acc")||"e"}catch(e){return "e"}}
/* 2/12 19h (Cyril : « on peut encore changer par rapport à la place qu'il y a, on aura moins de tailles qu'avant, c'est tout ») :
   6 places fixes (1 grande, 2 moyennes à droite, 3 petites en bas) ; appui long = modifier, toucher une place = choisir son widget. pc-ep-e */
var EPL=[["g","mois"],["m1","encaisser"],["m2","demandes"],["p1","afaire"],["p2","chantiers"],["p3","devis"]];
var EW={mois:["Le mois","up"],encaisser:["À encaisser","fa"],demandes:["Demandes","user"],afaire:["À faire","ck"],chantiers:["Chantiers","ch"],devis:["Devis","de"],depenses:["Dépenses","dp"],factures:["Factures","fa"],planning:["Planning","jo"]};
function placesE(){var c=lsG("pc-ep-e",null)||{},o={};EPL.forEach(function(p){o[p[0]]=EW[c[p[0]]]?c[p[0]]:p[1]});if(o.g!=="mois"&&o.m1==="mois")o.m1="encaisser";return o}
function court(t){return String(t||"").replace(/\s+(à|a)\s+(valider|vérifier|envoyer|ranger|commander|suivre)\b.*$/i,"").replace(/^(Cabinet|Société|SARL|SAS|Entreprise)\s+/i,"").replace(/\s+manquantes?$/i,"")}
function ewHTML(k,z){var ch=function(i,l){return '<span class="ee-ch'+(l?" "+l:"")+'">'+I(i)+"</span>"},eu=function(n){return eur(n)+" €"},cv='<i class="ee-cv">›</i>',w=EW[k],hh=function(l,c){return '<span class="ee-hh">'+ch(w[1],l)+esc(w[0])+(c?cv:"")+"</span>"};
  /* 2/12 19h15 : plus de doublon avec « À encaisser », un chiffre qui colle aux lignes, textes entiers, une action par widget */
  var go=function(t){return '<span class="ee-go"><span>'+esc(t)+'</span><i aria-hidden="true">›</i></span>'};
  if(k==="mois"){var S=serie(),enc=S.v[5]||0,av=S.v[4]||0,dp=depenses().tot,reste=enc-dp,pa=enc>0?Math.max(0,reste)/enc:0,mn=MOISL[auj().getMonth()],mp=MOISL[(auj().getMonth()+11)%12],ev=av?Math.round((enc-av)/av*100):null;
    var an='<svg class="ee-an" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="17" class="b"/><circle cx="22" cy="22" r="17" class="a" stroke-dasharray="'+(106.8*pa).toFixed(1)+' 107" transform="rotate(-90 22 22)"'+(pa?"":' style="display:none"')+"/></svg>";
    if(accDA()==="1")return ['data-accv="factures"','<span class="ee-hh">'+ch("up")+esc(cap1(mn))+cv+"</span>"+'<span class="ee-mid">'+an+'<span><small>Il vous reste</small><b class="ee-n'+(reste<0?" neg":"")+'">'+eur(reste)+"<small> €</small></b><small class=\"ee-pr\">après dépenses, TTC</small></span></span>"+
      '<span class="ee-ln"><span><i class="ee-d a"></i>Encaissé</span><span>'+eu(enc)+'</span></span><span class="ee-ln"><span><i class="ee-d r"></i>Dépenses</span><span>'+(dp?"− ":"")+eu(dp)+"</span></span>"+
      '<span class="ee-br">'+S.v.map(function(v,i){var m=(auj().getMonth()+i+7)%12;return '<span'+(i===5?' class="on"':"")+'><i style="height:'+Math.max(4,Math.round(v/Math.max.apply(null,S.v.concat([1]))*100))+'%"></i><small>'+MOISL[m].charAt(0).toUpperCase()+"</small></span>"}).join("")+"</span>"+
      (ev===null?"":'<span class="ee-ln ee-cmp"><span>Par rapport à '+esc(mp)+'</span><span class="ee-ev'+(ev<0?" neg":"")+'">'+(ev<0?"↓ ":"↑ ")+Math.abs(ev)+" %</span></span>")];
    return ['data-accv="factures"','<span class="ee-hh">'+ch("up")+esc(cap1(mn))+cv+"</span>"+'<span class="ee-mid">'+an+'<span><b class="ee-n">'+eur(enc)+"<small> €</small></b><small>encaissés</small></span></span>"+
      '<span class="ee-ln"><span><i class="ee-d r"></i>Dépenses</span><span>'+(dp?"− ":"")+eu(dp)+"</span></span>"+
      '<span class="ee-br">'+S.v.map(function(v,i){var m=(auj().getMonth()+i+7)%12;return '<span'+(i===5?' class="on"':"")+'><i style="height:'+Math.max(4,Math.round(v/Math.max.apply(null,S.v.concat([1]))*100))+'%"></i><small>'+MOISL[m].charAt(0).toUpperCase()+"</small></span>"}).join("")+"</span>"+
      (ev===null?"":'<span class="ee-ln"><span>Par rapport à '+esc(mp)+'</span><span class="ee-ev'+(ev<0?" neg":"")+'">'+(ev<0?"↓ ":"↑ ")+Math.abs(ev)+" %</span></span>")+
      '<span class="ee-reste"><span><i class="ee-d a"></i>Il vous reste</span><b'+(reste<0?' class="neg"':"")+">"+eu(reste)+"</b></span>"]}
  if(k==="encaisser"){var f2=factures();return ['data-accv="factures"',hh("r",z!=="p")+'<b class="ee-n m">'+eur(f2.tot)+"<small> €</small></b>"+
    (f2.ret?'<small class="ee-l r"><i class="ee-d r"></i>'+(f2.ret>=f2.tot?"en retard":eu(f2.ret)+" en retard")+"</small>":"<small>"+(f2.tot?"attendu":"tout est encaissé")+"</small>")+go(f2.ret?"Relancer":"Voir")]}
  if(k==="demandes"){var R=demandes();return [R[0]?R[0].attr:'data-accv="devis"',hh("l",z!=="p")+'<span class="ee-nl"><b class="ee-n m">'+R.length+"</b>"+(R.length?'<small class="ee-l">nouvelle'+(R.length>1?"s":"")+"</small>":"<small>aucune</small>")+"</span>"+
    (R[0]?'<small class="ee-s">'+esc(R[0].n||"")+"</small>"+go("Répondre"):"")]}
  if(k==="afaire"){var AF=F.aFaire(A.donnees()).filter(function(x){return x[4]!=="suivre"}),tf=AF.reduce(function(s,x){return s+(x[0]||0)},0),n=z==="g"?6:2,vu=AF.slice(0,n),re=tf-vu.reduce(function(s,x){return s+(x[0]||0)},0);
    var lab=function(x){return x[1]==="fournisseur"?x[0]+" prix à demander":court(F.ligneAF(x))};
    return ['data-accv="'+(AF[0]?AF[0][5]:"devis")+'"',hh("l",z!=="p")+'<b class="ee-n m">'+tf+"</b>"+(AF.length?vu.map(function(x,i){return '<small class="ee-ck'+(i?"":" l")+'"><i></i><span>'+esc(lab(x))+"</span></small>"}).join("")+(re>0?go("+ "+re+" autre"+(re>1?"s":"")):go("Commencer")):"<small>tout est à jour</small>")]}
  if(k==="chantiers"){var C=chantiers().L,c1=C[0],j1=c1&&jours(c1.c);
    return [c1?'data-chouv="'+esc(c1.c.id)+'"':'data-accv="chantiers"',hh("",z!=="p")+'<b class="ee-n m">'+C.length+"</b>"+
      (c1?'<small class="ee-s f">'+esc(court(c1.c.n))+"</small>"+(j1?'<span class="ee-sg">'+Array.apply(null,Array(Math.min(j1.n,8))).map(function(_,i){return "<i"+(i<j1.k?' class="on"':"")+"></i>"}).join("")+'</span><small class="ee-s">jour '+j1.k+" sur "+j1.n+"</small>":'<small class="ee-s">'+c1.p+" %</small>")+go("Voir"):"<small>aucun en cours</small>")]}
  if(k==="devis"){var v=devis(),pv=v.tot?v.sg/v.tot:0;
    return ['data-accv="devis"',hh("",z!=="p")+'<span class="ee-dv"><svg class="ee-an p" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="17" class="b"/><circle cx="22" cy="22" r="17" class="a" stroke-dasharray="'+(106.8*pv).toFixed(1)+' 107" transform="rotate(-90 22 22)"'+(pv?"":' style="display:none"')+'/></svg><b class="ee-n s">'+v.sg+"/"+v.tot+"</b></span>"+
      '<small class="ee-s">'+(v.tot?v.sg+" accepté"+(v.sg>1?"s":""):"aucun devis envoyé")+"</small>"+(v.att.length?go("Relancer"):go("Voir"))]}
  if(k==="depenses"){var x=depenses();return ['data-accv="depenses"',hh("",z!=="p")+'<b class="ee-n m">'+eur(x.tot)+"<small> €</small></b><small>en "+MOISL[auj().getMonth()]+"</small>"+go(x.ar?"Ranger "+x.ar:"Ajouter")]}
  if(k==="factures"){var L=F.fa(),f3=factures();return ['data-accv="factures"',hh("",z!=="p")+'<b class="ee-n m">'+L.length+"</b>"+(f3.pret.length?'<small class="ee-l">'+f3.pret.length+" prête"+(f3.pret.length>1?"s":"")+"</small>"+go("Envoyer"):"<small>"+f3.att.length+" en attente</small>"+go("Voir"))]}
  if(k==="planning"){var nr=semaineN();return ['data-accv="planning"',hh("",z!=="p")+'<b class="ee-n m">'+nr+'</b><small>rendez-vous</small><small class="ee-s">sur 7 jours</small>'+go("Voir")]}
  return ["",""]}
/* 2/12 21h35 Accueil allégé (pc-ep-lg 1/2) : chaque widget = 1 chiffre + 1 mot + 1 action, le détail en touchant */
function lgMode(){try{var t=localStorage.getItem("pc-ep-lg");return /^[0-2]$/.test(t||"")?t:"0"}catch(e){return "0"}}
function ewLite(k,z){var w=EW[k],ch=function(i,l){return '<span class="ee-ch'+(l?" "+l:"")+'">'+I(i)+"</span>"},go=function(t){return '<span class="ee-go"><span>'+esc(t)+'</span><i aria-hidden="true">›</i></span>'},
  hh=function(l,t){return '<span class="ee-hh">'+ch(w[1],l)+esc(t||w[0])+"</span>"},n=function(v,u){return '<b class="ee-n m">'+v+(u?"<small> "+u+"</small>":"")+"</b>"},lb=function(t,c){return '<small class="ee-lb'+(c?" "+c:"")+'">'+esc(t)+"</small>"};
  if(k==="mois"){var S=serie(),enc=S.v[5]||0,dp=depenses().tot,reste=enc-dp;return ['data-accv="factures"',hh("",cap1(MOISL[auj().getMonth()]))+lb("Il vous reste")+'<b class="ee-n'+(reste<0?" neg":"")+'">'+eur(reste)+"<small> €</small></b>"+go("Voir le détail")]}
  if(k==="encaisser"){var f=factures();return ['data-accv="factures"',hh("r")+n(eur(f.tot),"€")+lb(f.ret?"en retard":f.tot?"attendu":"tout est encaissé",f.ret?"r":"")+go(f.ret?"Relancer":"Voir")]}
  if(k==="demandes"){var R=demandes();return [R[0]?R[0].attr:'data-accv="devis"',hh("")+n(R.length)+lb(R.length>1?"nouvelles":R.length?"nouvelle":"aucune")+go(R.length?"Répondre":"Voir")]}
  if(k==="afaire"){var AF=F.aFaire(A.donnees()).filter(function(x){return x[4]!=="suivre"}),tf=AF.reduce(function(s,x){return s+(x[0]||0)},0);return ['data-accv="'+(AF[0]?AF[0][5]:"devis")+'"',hh("")+n(tf)+lb(tf?"à faire":"tout est à jour")+go(tf?"Commencer":"Voir")]}
  if(k==="chantiers"){var C=chantiers().L,c1=C[0];return [c1?'data-chouv="'+esc(c1.c.id)+'"':'data-accv="chantiers"',hh("")+n(C.length)+lb("en cours")+go("Voir")]}
  if(k==="devis"){var v=devis();return ['data-accv="devis"',hh("")+n(v.att.length)+lb("en attente")+go(v.att.length?"Relancer":"Voir")]}
  if(k==="depenses"){var x=depenses();return ['data-accv="depenses"',hh("")+n(eur(x.tot),"€")+lb("ce mois-ci")+go("Ajouter")]}
  if(k==="factures"){var f3=factures();return ['data-accv="factures"',hh("")+n(f3.pret.length)+lb("à envoyer")+go(f3.pret.length?"Envoyer":"Voir")]}
  if(k==="planning"){return ['data-accv="planning"',hh("")+n(semaineN())+lb("rendez-vous sur 7 jours")+go("Voir")]}
  return ewHTML(k,z)}
function accE(){var P0=placesE(),prim=(function(){var f=factures(),R=demandes(),u=Object.keys(P0).map(function(p){return P0[p]});if(f.ret&&u.indexOf("encaisser")>=0)return "encaisser";if(R.length&&u.indexOf("demandes")>=0)return "demandes";return u.indexOf("afaire")>=0?"afaire":""})(),lg=lgMode(),t=function(pl,z,cls){var k=P0[pl],r=lg!=="0"?ewLite(k,z):ewHTML(k,z);if(k===prim)cls=(cls?cls+" ":"")+"ee-prim";
    return '<button type="button" class="ee-t'+(cls?" "+cls:"")+(EDIT?" ee-ed":"")+" ee-w-"+k+'" data-eepl="'+pl+'" '+(EDIT?"":r[0])+">"+r[1]+(EDIT?'<span class="ee-chg">Changer</span>':"")+"</button>"};
  return '<div class="ep-e t'+accTeinte()+" b"+accBord()+" k"+accBtn()+" rc"+accRacc()+" da"+accDA()+" pm"+primMode()+(EDIT?" ee-edit":"")+(lg!=="0"?" lg lg"+lg:"")+'">'+(lg==="2"?'<div class="ee-r1">'+t("g","g","ee-big")+'</div><div class="ee-r2">'+t("m1","p")+t("m2","p")+t("p1","p")+"</div></div>":'<div class="ee-r1">'+t("g","g","ee-big")+'<div class="ee-col">'+t("m1","m")+t("m2","m")+"</div></div>"+
    '<div class="ee-r2">'+t("p1","p")+t("p2","p")+t("p3","p")+"</div></div>")}
function choixE(pl){var P0=placesE(),cur=P0[pl],L=Object.keys(EW).filter(function(k){return k!=="mois"||pl==="g"});
  F.X.xopen("Choisir le widget",pl==="g"?"Pour la grande place":/^m/.test(pl)?"Pour cette place moyenne":"Pour cette petite place",
    '<div class="f2 f2ep"><div class="ee-pick">'+L.map(function(k){return '<button type="button" data-eek="'+k+'" aria-pressed="'+(k===cur)+'"><span class="ee-ch">'+I(EW[k][1])+"</span>"+esc(EW[k][0])+"</button>"}).join("")+"</div></div>",
    '<button class="btn go" data-xclose style="width:100%">Fermer</button>',function(){$$("[data-eek]").forEach(function(b){b.onclick=function(){var c=lsG("pc-ep-e",null)||{},P1=placesE();
      /* le widget déjà ailleurs échange sa place avec celui d'ici : pas de doublon */
      Object.keys(P1).forEach(function(p){if(P1[p]===b.dataset.eek&&p!==pl)c[p]=P1[pl]});c[pl]=b.dataset.eek;lsS("pc-ep-e",c);var x=$("[data-xclose]");if(x)x.click();if(window.PCF2Rendre)PCF2Rendre()}})})}
/* appui long sur une tuile = modifier ; en modification, toucher une tuile = choisir son widget */
(function(){var lp=null;
  d.addEventListener("pointerdown",function(e){var el=e.target.closest&&e.target.closest(".ep-e .ee-t");if(!el||EDIT)return;var p={x:e.clientX,y:e.clientY};
    lp={p:p,t:setTimeout(function(){lp=null;BLOQ=Date.now();edition(true)},480)}},true);
  d.addEventListener("pointermove",function(e){if(lp&&Math.abs(e.clientX-lp.p.x)+Math.abs(e.clientY-lp.p.y)>8){clearTimeout(lp.t);lp=null}},true);
  var fin=function(){if(lp){clearTimeout(lp.t);lp=null}};d.addEventListener("pointerup",fin,true);d.addEventListener("pointercancel",fin,true);
  d.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest(".ep-e .ee-t");if(!el)return;
    if(Date.now()-BLOQ<600){e.preventDefault();e.stopPropagation();return}
    if(EDIT){e.preventDefault();e.stopPropagation();choixE(el.getAttribute("data-eepl"))}},true)})();
function ajusteE(){var e=$(".ep-e");if(!e)return;var nb=$("#f2b"),bt=nb&&nb.getBoundingClientRect().height?nb.getBoundingClientRect().top:innerHeight;
  /* 3/12 8h50 Cyril : « trop d'espace en bas » : sur l'Accueil, la marge du bas = juste la hauteur de la barre (au lieu de 96 px fixes) */
  root.style.setProperty("--ep-pb",Math.max(8,Math.ceil(innerHeight-bt+6))+"px");
  var ex=$(".f2ep .ep-ex");e.style.height=Math.max(330,Math.floor(bt-e.getBoundingClientRect().top-8-(ex?ex.offsetHeight+4:0)))+"px";
  /* 3/12 8h45 Cyril : « pas de défilement, sur aucune page » : si la page dépasse encore (marge de la barre, petit écran), on reprend la différence sur les widgets */
  var se=d.scrollingElement||d.documentElement,trop=se.scrollHeight-innerHeight;
  if(trop>0){var h0=e.getBoundingClientRect().height,h1=Math.max(215,Math.floor(h0-trop));e.style.height=h1+"px";e.classList.toggle("ee-serre",h1<330);e.classList.toggle("ee-serre2",h1<270)}else e.classList.remove("ee-serre","ee-serre2");
  /* 3/12 8h50 Cyril : « dans les blocs les choses se montent dessus ou dépassent » : dans chaque widget, on cache les lignes secondaires (de la moins utile à la plus utile) tant que ça ne rentre pas */
  $$(".ee-t",e).forEach(function(t){$$(".ee-cache",t).forEach(function(x){x.classList.toggle("ee-cache",false)});
    /* titre trop long pour la tuile (« Chantiers » en petite place) : la police baisse un peu au lieu d'être coupée */
    var hh=$(".ee-hh",t);if(hh){hh.style.fontSize="";hh.style.gap="";var fs=parseFloat(getComputedStyle(hh).fontSize);while(hh.scrollWidth>hh.clientWidth+1&&fs>11){fs-=.5;hh.style.fontSize=fs+"px";hh.style.gap="5px"}}
    var ord=[".ee-cmp",".ee-br",".ee-ck:not(.l)",".ee-sg",".ee-s",".ee-ln",".ee-pr",".ee-ck",".ee-dv+small","small.ee-l.r","small:not(.ee-go):not(.ee-l)"],deb=function(){var b=t.getBoundingClientRect(),cs=getComputedStyle(t),lim=b.bottom-parseFloat(cs.paddingBottom)*.4,kids=$$("*",t).filter(function(x){return x.offsetParent&&x.getBoundingClientRect().height>0});
      if(t.scrollHeight>t.clientHeight+parseFloat(cs.paddingBottom)*.6)return true;if(kids.some(function(x){return x.getBoundingClientRect().bottom>lim}))return true;
      var bl=$$(":scope>*",t).filter(function(x){return x.offsetParent&&getComputedStyle(x).position!=="absolute"});for(var i=1;i<bl.length;i++){if(bl[i].getBoundingClientRect().top<bl[i-1].getBoundingClientRect().bottom-1&&bl[i].getBoundingClientRect().left<bl[i-1].getBoundingClientRect().right-1)return true}return false};
    for(var i=0;i<ord.length&&deb();i++){var L=$$(ord[i],t).filter(function(x){return x.offsetParent});while(L.length&&deb())L.pop().classList.add("ee-cache")}
    /* toujours trop serré (très petit écran) : on retire le petit carré d'icône du titre et le chiffre rapetisse, l'action reste entière */
    t.classList.toggle("ee-mini",false);if(deb())t.classList.add("ee-mini")})}
function html(){var c=conf(),h="";VU={};
  /* 30/11 18h33 (Cyril) : en haut à gauche le jour puis la météo ; à droite, au niveau de « Bonjour », le Scanner et le micro, toujours visibles */
  /* 2/12 21h30 variantes du haut (pc-ep-tete) : 0 actuel, 1 date en petites capitales, 2 rond initiale, 3 compact, 4 phrase du jour */
  var tt=teteMode(),sal=F.salut(),dt=F.cap(F.jourTxt(auj())),ini=String(sal).trim().split(/\s+/).pop().charAt(0).toUpperCase(),
    phr=(function(){try{var f=factures(),R=demandes(),p=[];if(f.ret)p.push(eur(f.ret)+" € en retard");if(R.length)p.push(R.length+" demande"+(R.length>1?"s":"")+" à voir");return p.length?p.join(" · "):"Rien d'urgent aujourd'hui"}catch(e){return ""}})();
  h+='<div class="ep-tete tt'+tt+'">'+(tt==="2"?'<span class="ep-ini" aria-hidden="true">'+esc(ini)+"</span>":"")+'<div>'+(tt==="2"&&false?"":tt==="6"?'<span class="date">'+esc(String(sal).split(/\s+/).slice(0,-1).join(" "))+" · "+esc(dt)+meteoHTML()+"</span><h1>"+esc(String(sal).split(/\s+/).pop())+"</h1>":tt==="4"?"<h1>"+esc(sal)+'</h1><span class="date">'+esc(dt)+meteoHTML()+'</span><span class="phr">'+esc(phr)+"</span>":tt==="2"?"<h1>"+esc(sal)+'</h1><span class="date">'+esc(dt)+meteoHTML()+"</span>":'<span class="date">'+esc(dt)+meteoHTML()+"</span><h1>"+esc(sal)+"</h1>")+'</div>'+
    (EDIT?'<button type="button" class="ep-hb" data-f2="ep-ed-plus" aria-label="Ajouter un widget"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>'+
      '<button type="button" class="ep-ok" data-f2="ep-ed-ok">OK</button></div>':
    '<span class="ep-act"><button type="button" class="ep-hb" data-f2="doc" aria-label="Scanner un papier"><svg viewBox="0 0 24 24" aria-hidden="true">'+P.sc+'</svg></button>'+
    '<button type="button" class="ep-hb on" data-f2="ep-mic" aria-label="Parler à ProClik (dictée)"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button></span></div>');
  var vco=$("#vco");if(vco&&!vco.hidden){var sp=vco.querySelector("span");h+='<div class="demo-b"><span>'+(sp?sp.innerHTML:"<b>Mode démo.</b>")+'</span><button class="pill" type="button" data-f2="connexion" style="height:34px;padding:0 14px;font-size:12.5px">Se connecter</button></div>'}
  if(window.PCNEG&&PCNEG.accueilHTML)h+=PCNEG.accueilHTML();
  h+=calendrier();
  if(!grand()&&accMode()==="e"){h+=accE();if(!window.PCSANSDEMO)h+='<p class="exn ep-ex">Chiffres d\'exemple</p>';return h}
  /* 1/12 8h53 (Cyril : « quand on supprime un widget, cette place en pointillés pour dire que c'est là qu'il faut mettre d'autres widgets ») :
     en mode modifier, un widget enlevé laisse sa place en pointillés, avec un + ; elle disparaît en touchant OK */
  var K=c.ordre.filter(function(k){return (c.on[k]||(EDIT&&TROUS.indexOf(k)>=0))&&dispo(k)}),TR=function(k){return EDIT&&!c.on[k]&&TROUS.indexOf(k)>=0},
    TROU='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  /* À encaisser et Nouvelles demandes passent avant À faire : À faire ne répète pas leurs relances */
  VU.enc=K.indexOf("encaisser")>=0;VU.dem=K.indexOf("demandes")>=0;
  /* Mini (Cyril 30/11 : « 1 petit fait 4 minis, ça forme un carré ») : les Minis se rangent par 4 en carré 2 × 2,
     à la place exacte d'un Petit, là où se trouve le premier de chaque groupe de 4 */
  var Q=[],q=null,L=[];K.forEach(function(k){if(c.t[k]==="S"&&(MINI[k]||/^m-/.test(k))&&k!=="ouetes"){if(!q||q.length===4){q=[];L.push(q)}q.push(k)}else L.push(k)});
  /* 2/12 (Cyril : « quand il en manque, des pointillés pour montrer qu'on peut mettre des widgets ; la place des widgets bloquée
     sur tous les formats, toujours le même nombre ») : la grille a toujours 4 colonnes et 5 rangées ; ce qui manque devient une place en pointillés */
  var CEL={P:4,M:8,G:16,L:2,S:1},pris0=0;L.forEach(function(k){if(typeof k!=="string"){pris0+=4;return}var z=c.t[k];if(k==="ouetes")z="M";if(/^m-/.test(k))z=z==="L"?"L":"P";pris0+=CEL[z]||4});
  var VIDE=[],r0=Math.max(0,RANGS()*4-pris0),nL=0;L.forEach(function(k){if(typeof k==="string"&&c.t[k]==="L")nL++});
  /* la dernière rangée reçoit deux Minis larges ; le reste se remplit par Petits */
  var vL=RANGS()<5?0:Math.max(0,Math.min(2-nL,Math.floor(r0/2)));r0-=2*vL;while(r0>=4){VIDE.push("P");r0-=4}while(vL-->0)VIDE.push("L");while(r0>=2){VIDE.push("L");r0-=2}while(r0>=1){VIDE.push("S");r0-=1}
  h+='<div class="ep-grille">'+L.map(function(k){
    if(typeof k!=="string")return '<section class="ep-w ep-P ep-quad" data-epw="'+k[0]+'">'+k.map(function(m,i){var lg=k.length===3&&i===0;/* 3 Minis : un Mini large en haut du carré, deux Minis dessous (Cyril 30/11) */
      if(TR(m))return '<button type="button" class="ep-c ep-S'+(lg?" ep-S2":"")+' ep-trou" data-f2="ep-trou:'+m+'" aria-label="Mettre un widget ici">'+TROU+"</button>";
      return '<div class="ep-c ep-S'+(lg?" ep-S2":"")+' ep-w-'+m+'" data-epk="'+m+'">'+fiche(m,lg?"L":"S")+"</div>"}).join("")+"</section>";
    var w=WN[k],z=c.t[k];if(k==="ouetes")z="M";
    if(TR(k)){if(/^m-/.test(k))z=z==="L"?"L":"P";return '<section class="ep-w ep-'+z+' ep-trou"><button type="button" data-f2="ep-trou:'+k+'" aria-label="Mettre un widget ici">'+TROU+"<small>Mettre un widget ici</small></button></section>"}
    if(/^m-/.test(k)){z=z==="L"?"L":"P";return '<section class="ep-w ep-c ep-'+z+' ep-w-menu" data-epw="'+k+'">'+menuW(k.slice(2),z)+"</section>"}
    if(z==="L"&&BANDE[k])return '<section class="ep-w ep-c ep-L ep-w-'+k+'" data-epw="'+k+'">'+bande(k)+"</section>";
    var dcl="ep-deco"+(k==="chiffres"?" haut":"")+(/^(creer|ouetes|scanner|musique)$/.test(k)?" leg":"");
    return '<section class="ep-w ep-c ep-'+z+' ep-w-'+k+'" data-epw="'+k+'">'+(pci(PCI_W[w[2]],dcl)||'<svg class="'+dcl+'" viewBox="0 0 24 24" aria-hidden="true">'+P[w[2]]+"</svg>")+W[k](z)+"</section>"}).join("")+VIDE.map(function(z){return '<section class="ep-w ep-'+z+' ep-trou ep-wvide"><button type="button" data-f2="ep-ed-plus" aria-label="Mettre un widget ici">'+TROU+(z==="P"?"<small>Mettre un widget ici</small>":"")+"</button></section>"}).join("")+"</div>";
  if(!window.PCSANSDEMO)h+='<p class="exn ep-ex">Chiffres d\'exemple</p>';
  /* la rangée de petites icônes des menus est retirée (Cyril 30/11 19h19) : les menus s'ouvrent avec le rond du milieu */
  return h}

/* les widgets prennent la place qui reste (téléphone) : on calcule la hauteur d'une ligne */
/* 1/12 0h31 (Cyril : « le calendrier dépasse des autres widgets ») : en deux colonnes, le bas du calendrier
   s'aligne exactement sur le bas des widgets ; les rendez-vous qui ne tiennent plus s'en vont par la fin */
function ajuste(){ajusteE();ajuste0();var g=$(".ep-grille"),cal=$(".f2ep .f2a>.ep-cal");if(!g||!cal||getComputedStyle(cal).gridColumnStart!=="1")return;
  var W=$$(".ep-w:not(.ep-hors)",g),bas=0;W.forEach(function(w){bas=Math.max(bas,w.getBoundingClientRect().bottom)});if(!bas)return;
  var hh=Math.max(0,Math.floor(bas-cal.getBoundingClientRect().top));cal.style.minHeight=hh+"px";cal.style.maxHeight=hh+"px";cal.style.alignSelf="start";
  var X=$$(".ep-jh2,.ep-rv.ep-suite",cal);while(X.length&&cal.scrollHeight>cal.clientHeight+1){enleve(X.pop());var l=X[X.length-1];if(l&&l.classList.contains("ep-jh2"))enleve(X.pop())}}
function ajuste0(){var g=$(".ep-grille"),m=$(".ep-menus");if(!g)return;
  /* 1/12 (Cyril) : en deux colonnes, le calendrier et la journée descendent jusqu'en bas de l'écran */
  var cal=$(".f2ep .f2a>.ep-cal");if(cal){cal.style.minHeight="";if(getComputedStyle(cal).gridColumnStart==="1"){var nb0=$("#f2b"),bt=nb0&&nb0.getBoundingClientRect().height?nb0.getBoundingClientRect().top:innerHeight;var hh=Math.max(0,Math.floor(bt-cal.getBoundingClientRect().top-(nb0&&nb0.getBoundingClientRect().height?34:72)));cal.style.minHeight=hh+"px";cal.style.maxHeight=hh+"px";
    /* ce qui ne tient pas dans la colonne s'en va par la fin (jamais une ligne coupée) */
    var X=$$(".ep-jh2,.ep-rv.ep-suite",cal);while(X.length&&cal.scrollHeight>cal.clientHeight+1){enleve(X.pop());var l=X[X.length-1];if(l&&l.classList.contains("ep-jh2"))enleve(X.pop())}}}
  /* 30/11 (Cyril : « l'Accueil reste toujours en une seule page fixe ») : tout tient à l'écran, sans défiler.
     La grille compte en demi-lignes (un Mini = une demi-ligne) : on partage la place libre entre elles ;
     s'il y a trop de widgets pour rester lisible, les derniers de la liste ne s'affichent pas (« Mes widgets » le dit). */
  var W0=$$(".ep-w",g);W0.forEach(function(w){w.classList.remove("ep-hors")});HORS=[];
  var nb=$("#f2b"),nv=nb&&nb.getBoundingClientRect().height?nb.getBoundingClientRect().top:innerHeight,gap=10,MIN=grand()?64:58;
  for(var k=W0.length;k>=0;k--){
    var n=getComputedStyle(g).gridTemplateRows.split(" ").filter(Boolean).length;if(!n)return;
    var top=g.getBoundingClientRect().top+scrollY,bas=(m?m.offsetHeight+12:0)+Math.max(innerHeight-nv+12,parseFloat(getComputedStyle(F.app.closest(".app")||F.app).paddingBottom)||0)+24,dispoH=innerHeight-top-bas-(n-1)*gap,u=Math.floor(dispoH/n);
    /* 1/12 (Cyril : « des problèmes de proportions sur tablette et PC ») : sur grand écran la demi-ligne vaut la largeur d'une colonne,
       un Mini et un Petit restent carrés ; s'il n'y a pas la place, les derniers widgets ne s'affichent pas, comme sur le téléphone */
    /* 1/12 0h23 (Cyril : « tous les widgets gardent leur taille pour que tout s'emboîte ») : partout, téléphone compris,
       une case est carrée (la largeur d'une colonne) ; on n'écrase plus les widgets pour en faire tenir plus */
    var cols=4,cw=Math.floor((g.clientWidth-(cols-1)*gap)/cols),R=RANGS();
    /* 2/12 : 5 rangées partout ; la case prend la hauteur que l'écran lui laisse (au plus carrée) */
    if(n<=R||k<=1){var u5=Math.floor((innerHeight-top-bas-(R-1)*gap)/R),uu=Math.max(40,Math.min(cw,u5));g.style.setProperty("--ep-u",uu+"px");g.classList.toggle("ep-serre",uu<70);
      if(grand()){var f2a=g.closest(".f2a"),lw=4*uu+3*gap,cal2=$(".f2ep .f2a>.ep-cal"),deux=cal2&&getComputedStyle(cal2).gridColumnStart==="1";
        /* deux colonnes (iPad couché, PC) : la grille garde sa largeur à côté du calendrier ; sinon tout l'Accueil se centre à la largeur de la grille */
        if(deux){g.style.maxWidth=lw+"px";g.style.width="100%"}
        else if(f2a&&Math.abs(f2a.clientWidth-lw)>6&&!f2a.dataset.epw){f2a.dataset.epw=1;f2a.style.maxWidth=lw+"px";f2a.style.marginLeft=f2a.style.marginRight="auto";requestAnimationFrame(function(){ajuste0();delete f2a.dataset.epw})}}
      break}
    /* une case peut perdre au plus 8 % de hauteur pour garder une rangée : à l'œil, elle reste carrée */
    if(u>=Math.ceil(cw*.92)||k<=1){var uu=Math.min(cw,u);g.style.setProperty("--ep-u",uu+"px");g.classList.toggle("ep-serre",uu<70);break}
    var der=W0[k-1];der.classList.add("ep-hors");HORS.unshift(der.getAttribute("data-epw"))}}
var HORS=[];
addEventListener("resize",function(){requestAnimationFrame(ajuste)});

/* ---------- titres des widgets (Cyril 30/11 18h15 : « B avec les icônes de A ») ----------
   Le petit titre en capitales devient : l'icône au trait épais en haut à gauche, sans rond, et le nom en gras à côté.
   Mini : icône en haut à gauche, chiffre en haut à droite, nom en bas. Mini large : icône + nom sur une ligne, puis le chiffre
   et la petite phrase seulement si elle tient en entière. */
function nomT(t){t=String(t||"").trim().toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1)}
function icoT(box){var dc=box.querySelector("svg.ep-deco");if(dc&&dc.classList.contains("pci"))return dc.outerHTML.replace(/class="[^"]*"/,'class="pci ep-ti-i"');return dc?'<svg class="ep-ti-i" viewBox="0 0 24 24" aria-hidden="true">'+dc.innerHTML+"</svg>":""}
function enleve(x){if(x&&x.parentNode)x.parentNode.removeChild(x)}
function titres(){var g=$(".ep-grille");if(!g)return;
  $$(".ep-fi-S",g).forEach(function(b){var c=b.querySelector(":scope>.cap");if(!c)return;var nom=nomT(c.textContent),n=b.querySelector(".ep-big"),vt=b.querySelector(".ep-vt");
    c.outerHTML='<span class="ep-mt">'+icoT(b)+(n?n.outerHTML:"")+"</span>";
    var fl=b.querySelector(".ep-fl");if(fl)fl.outerHTML='<span class="ep-mn">'+esc(vt&&!n?vt.textContent:nom)+"</span>";enleve(b.querySelector(".ep-fin"))});
  $$(".ep-fi-L",g).forEach(function(b){var c=b.querySelector(":scope>.cap");if(!c)return;c.outerHTML='<span class="ep-ti ep-ti-l">'+icoT(b)+"<span>"+esc(nomT(c.textContent))+"</span></span>";enleve(b.querySelector(".ep-fin"))});
  $$(".ep-w.ep-c",g).forEach(function(w){var c=w.querySelector(":scope>.cap")||w.querySelector(":scope>.ep-hd>.cap");if(!c)return;c.outerHTML='<span class="ep-ti">'+icoT(w)+"<span>"+esc(nomT(c.textContent))+"</span></span>"});
  requestAnimationFrame(function(){$$(".ep-fi-L .ep-sub",g).forEach(function(x){if(x.scrollWidth>x.clientWidth+1)enleve(x)})})}

/* ---------- météo (Cyril 30/11 19h35 : Open-Meteo, gratuit et sans compte, avec la commune de l'artisan) ----------
   Seulement du vrai : sans code postal dans l'adresse de l'entreprise, rien ne s'affiche. On n'envoie que le code postal
   (au service public geo.api.gouv.fr), puis la position de la commune arrondie (à Open-Meteo). Gardée 1 h sur l'appareil. */
var METEO=null,METEO_EN=0;
function cpArtisan(){try{var art=lsG("pc-vrai-artisan",null)||{},id=lsG("pc-vrai-jeton",null)?(art.identite||{}):(lsG("pc-identite",{})||{}),m=String(id.adresse||id.cp||id.codePostal||"").match(/\b\d{5}\b/);return m?m[0]:""}catch(e){return ""}}
var ICM={nuage:'<path d="M7 18h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.4A3.3 3.3 0 0 0 7 18z"/>',
  pluie:'<path d="M7 15h10a4 4 0 0 0 0-8 5 5 0 0 0-9.6 1.4A3.3 3.3 0 0 0 7 15z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>',
  soleil:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>'};
var METEO_ON=(function(){try{return localStorage.getItem("pc-ep-meteo-on")!=="0"}catch(e){return true}})();/* 2/12 21h29 Cyril : météo allumée (code postal de l entreprise, open-meteo, sans clé) *//* Cyril 30/11 19h38 : « note-le, on le branchera plus tard » : prêt, mais pas encore branché */
function meteoHTML(){if(!METEO_ON)return "";var cp=cpArtisan(),m=METEO||lsG("pc-ep-meteo",null);if(!cp)return "";
  if(!m||m.cp!==cp||Date.now()-m.t>36e5){chargeMeteo();if(!m||m.cp!==cp)return ""}
  return '<span class="ep-met"> · <svg viewBox="0 0 24 24" aria-hidden="true">'+ICM[m.pluie?"pluie":m.soleil?"soleil":"nuage"]+"</svg><b>"+m.temp+"°</b></span>"}
function chargeMeteo(){var cp=cpArtisan();if(!cp||METEO_EN||!window.fetch)return;METEO_EN=1;
  fetch("https://geo.api.gouv.fr/communes?codePostal="+cp+"&fields=centre&limit=1").then(function(r){return r.json()}).then(function(L){var c=L&&L[0]&&L[0].centre&&L[0].centre.coordinates;if(!c)throw 0;
    return fetch("https://api.open-meteo.com/v1/forecast?latitude="+c[1].toFixed(2)+"&longitude="+c[0].toFixed(2)+"&current=temperature_2m,weather_code&timezone=auto")}).then(function(r){return r.json()}).then(function(j){var cu=j&&j.current;if(!cu||cu.temperature_2m==null)throw 0;var w=+cu.weather_code;
    METEO={cp:cp,t:Date.now(),temp:Math.round(cu.temperature_2m),soleil:w<=1,pluie:(w>=51&&w<=67)||(w>=80&&w<=99)};lsS("pc-ep-meteo",METEO);METEO_EN=0;
    var d0=$(".f2ep .ep-tete .date");if(d0){enleve(d0.querySelector(".ep-met"));d0.insertAdjacentHTML("beforeend",meteoHTML())}}).catch(function(){METEO_EN=0})}

/* ---------- modifier l'Accueil façon iPhone (Cyril 30/11 19h53) ----------
   Un appui long sur un widget : tout l'Accueil se met à trembler. On glisse un widget pour le déplacer,
   le petit « − » l'enlève, la pastille en bas change sa taille, « + » en haut en ajoute un, « OK » termine.
   Tout est gardé sur l'appareil, comme avant. */
var EDIT=false,LP=null,DR=null,BLOQ=0,TROUS=[];
function clef(el){return el.getAttribute("data-epk")||el.getAttribute("data-epw")}
function bloc(t){var g=t&&t.closest&&t.closest(".ep-grille");if(!g)return null;var m=t.closest("[data-epk]");if(m)return m;var s=t.closest("section[data-epw]");return s&&!s.classList.contains("ep-quad")?s:null}
function tailles(k){if(k==="ouetes")return [];return (/^m-/.test(k)?["S","L","P"]:MINI[k]?["S","L","P","M","G"]:["L","P","M","G"]).filter(function(z){return z!=="L"||BANDE[k]||/^m-/.test(k)})}
var TN={S:"Mini",L:"Mini large",P:"Petit",M:"Moyen",G:"Grand"};
function garde(c){lsS(cle(),c);if(window.PCF2Rendre)PCF2Rendre()}
function edition(on){EDIT=!!on;TROUS=[];if(!EDIT&&DR)finDrag();if(window.PCF2Rendre)PCF2Rendre();try{if(EDIT&&navigator.vibrate)navigator.vibrate(12)}catch(e){}}
function decore(){var g=$(".ep-grille");root.classList.toggle("ep-edition",EDIT&&!!g);if(!g)return;g.classList.toggle("ep-edit",EDIT);if(!EDIT)return;var c=conf();
  $$("[data-epk],section[data-epw]:not(.ep-quad)",g).forEach(function(el,i){var k=clef(el),T=tailles(k),w=WN[k];el.style.setProperty("--ep-dl",(-(i%5)*.07)+"s");
    el.insertAdjacentHTML("beforeend",'<button type="button" class="ep-ed-x" data-epx="'+k+'" aria-label="Enlever '+esc(w?w[1]:k)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12h10"/></svg></button>'+
      (T.length>1?'<button type="button" class="ep-ed-tz" data-eptz="'+k+'" aria-label="Changer la taille de '+esc(w?w[1]:k)+'">'+TN[c.t[k]]+"</button>":""))});
  if(DR){var s=g.querySelector('[data-epk="'+DR.k+'"]')||g.querySelector('section[data-epw="'+DR.k+'"]');if(s)s.classList.add("ep-ed-src")}
}
function ajouter(ici){var c=conf(),L=c.ordre.filter(function(k){return !c.on[k]&&dispo(k)&&k!==ici});
  F.X.xopen("Ajouter un widget",L.length?(ici?"Touchez celui que vous voulez : il se met à cette place":"Touchez celui que vous voulez : il se met en haut de l'Accueil"):"Tous vos widgets sont déjà sur l'Accueil",
    rfT()?(HORS.length?'<p>Plus de place à l\'écran : '+esc(HORS.map(function(k){return WN[k]?WN[k][1]:k}).join(", "))+'. Passez un widget en plus petit ou enlevez-en un.</p>':'')+'<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(L.length||1,6)+'">'+(L.length?L.map(function(k){var w=WN[k],ic=w[2]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+P[w[2]]+"</svg>":menuIco(k.slice(2));return '<button type="button" class="rs-t rs-b" data-epaj="'+k+'"><span class="rs-i">'+ic+'</span><b>'+esc(w[1])+'</b><small>'+(ici?'À cette place':'En haut de l\'Accueil')+'</small></button>'}).join(""):'<div class="rs-t rs-b iv-nb"><span class="rs-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg></span><b>Tout est déjà là</b><small>Tous vos widgets sont sur l\'Accueil</small></div>')+'</div></div>':
    '<div class="f2 f2ep">'+(HORS.length?'<p class="ep-ed-hors">Plus de place à l\'écran : '+esc(HORS.map(function(k){return WN[k]?WN[k][1]:k}).join(", "))+(HORS.length>1?" ne s'affichent pas":" ne s'affiche pas")+". Passez un widget en plus petit ou enlevez-en un.</p>":"")+'<div class="ep-ed-aj">'+L.map(function(k){var w=WN[k],ic=w[2]?'<svg viewBox="0 0 24 24" aria-hidden="true">'+P[w[2]]+"</svg>":menuIco(k.slice(2));return '<button type="button" data-epaj="'+k+'"><span class="r">'+ic+"</span>"+esc(w[1])+"</button>"}).join("")+"</div></div>",
    '<button type="button" class="ep-raz" data-epraz>Remettre l\'Accueil de départ</button><button class="btn go" data-xclose style="width:100%">Fermer</button>',function(){var rz=$("[data-epraz]");if(rz)rz.addEventListener("click",function(){/* 2/12 (Cyril : « pas en place du tout ») : revenir d'un geste à la disposition validée */lsS(cle(),null);if(F.X.xclose)F.X.xclose();if(window.PCF2Rendre)PCF2Rendre();if(F.X.toast)F.X.toast("Accueil remis","La disposition de départ est revenue.")});$$("[data-epaj]").forEach(function(b){b.addEventListener("click",function(){var c2=conf(),k=b.dataset.epaj,o=c2.ordre;o.splice(o.indexOf(k),1);var j=ici&&o.indexOf(ici)>=0?o.indexOf(ici):o.indexOf("demarrer");o.splice(j+1,0,k);c2.on[k]=true;if(ici){var t0=TROUS.indexOf(ici);if(t0>=0)TROUS.splice(t0,1);/* même taille que la place libre quand c'est possible */if(tailles(k).indexOf(c2.t[ici])>=0)c2.t[k]=c2.t[ici]}if(F.X.xclose)F.X.xclose();garde(c2)})})})}
/* les appuis : appui long pour entrer, glisser pour déplacer */
function pt(e){return {x:e.clientX,y:e.clientY}}
d.addEventListener("pointerdown",function(e){if(e.button>0)return;var el=bloc(e.target);if(!el||e.target.closest(".ep-ed-x,.ep-ed-tz"))return;var p=pt(e);
  if(EDIT){LP={el:el,p:p,id:e.pointerId,drag:true};return}
  LP={el:el,p:p,id:e.pointerId,t:setTimeout(function(){if(!LP)return;LP=null;BLOQ=Date.now();edition(true)},480)}},true);
d.addEventListener("pointermove",function(e){if(DR){e.preventDefault();bouge(pt(e));return}if(!LP||e.pointerId!==LP.id)return;var p=pt(e),dx=p.x-LP.p.x,dy=p.y-LP.p.y;
  if(Math.abs(dx)+Math.abs(dy)>8){if(LP.drag){debut(LP.el,LP.p);bouge(p)}else clearTimeout(LP.t);LP=null}},{capture:true,passive:false});
function fin(){if(LP&&LP.t)clearTimeout(LP.t);LP=null;if(DR)finDrag()}
d.addEventListener("pointerup",fin,true);d.addEventListener("pointercancel",fin,true);
d.addEventListener("contextmenu",function(e){if(bloc(e.target))e.preventDefault()},true);
d.addEventListener("touchmove",function(e){if(DR)e.preventDefault()},{passive:false});
/* pendant la modification, un toucher sur un widget n'ouvre rien ; seuls « − », la taille, « + » et « OK » répondent */
d.addEventListener("click",function(e){var x=e.target.closest(".ep-ed-x,.ep-ed-tz");
  if(x&&EDIT){e.preventDefault();e.stopPropagation();var c=conf();
    if(x.dataset.epx){c.on[x.dataset.epx]=false;TROUS.push(x.dataset.epx);garde(c)}
    else{var k=x.dataset.eptz,T=tailles(k);c.t[k]=T[(T.indexOf(c.t[k])+1)%T.length];garde(c)}return}
  if((EDIT||Date.now()-BLOQ<600)&&bloc(e.target)){e.preventDefault();e.stopPropagation()}},true);
d.addEventListener("keydown",function(e){if(e.key==="Escape"&&EDIT)edition(false)});
function debut(el,p){var r=el.getBoundingClientRect(),gh=el.cloneNode(true);gh.className+=" ep-ed-ghost";
  $$(".ep-ed-x,.ep-ed-tz",gh).forEach(enleve);var f=d.createElement("div");f.className="f2 f2ep ep-ed-flot";f.appendChild(gh);
  gh.style.cssText="width:"+r.width+"px;height:"+r.height+"px";f.style.cssText="left:"+r.left+"px;top:"+r.top+"px";d.body.appendChild(f);
  DR={k:clef(el),f:f,dx:p.x-r.left,dy:p.y-r.top,cible:null,t:0};el.classList.add("ep-ed-src");try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}}
function bouge(p){DR.f.style.left=(p.x-DR.dx)+"px";DR.f.style.top=(p.y-DR.dy)+"px";
  var t=bloc(d.elementFromPoint(p.x,p.y)),k=t&&clef(t);if(!k||k===DR.k){DR.cible=null;clearTimeout(DR.t);return}
  if(k===DR.cible)return;DR.cible=k;clearTimeout(DR.t);
  /* on attend un court instant au-dessus d'un widget avant de faire la place, sinon tout bouge en passant */
  DR.t=setTimeout(function(){if(!DR||DR.cible!==k)return;var c=conf(),o=c.ordre,a=o.indexOf(DR.k),b=o.indexOf(k);if(a<0||b<0)return;o.splice(a,1);o.splice(o.indexOf(k)+(a<b?1:0),0,DR.k);DR.cible=null;garde(c)},170)}
function finDrag(){var D=DR;DR=null;clearTimeout(D.t);var f=D.f,s=$(".ep-ed-src");
  if(s){var r=s.getBoundingClientRect();f.classList.add("pose");f.style.left=r.left+"px";f.style.top=r.top+"px"}
  setTimeout(function(){enleve(f);$$(".ep-ed-src").forEach(function(x){x.classList.remove("ep-ed-src")})},s?190:0)}

/* ---------- choisir ses widgets ---------- */
/* « Mes widgets » ouvre maintenant la modification façon iPhone ; l'ancienne liste reste là (persoListe) */
function perso(){edition(true)}
function persoListe(){F.X.xopen("Mes widgets","Affichez ceux que vous voulez, choisissez leur taille et leur place",'<div class="ep-perso" id="ep-perso"></div>','<button class="btn go" data-xclose style="width:100%">C\'est bon</button>',function(){remplir()})}
function remplir(){var box=$("#ep-perso");if(!box)return;var c=conf(),UP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>',DN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var L=c.ordre.filter(dispo);
  box.innerHTML='<p class="ep-pt0">Le calendrier et votre journée restent toujours en haut. Tout tient sur un seul écran.'+(HORS.length?" <b>Plus de place : "+HORS.map(function(k){return WN[k][1]}).join(", ")+(HORS.length>1?" ne s'affichent pas":" ne s'affiche pas")+". Passez un widget en plus petit ou cachez-en un.</b>":"")+"</p>"+L.map(function(k,i){var on=c.on[k],w=WN[k];
    return '<div class="ep-pl'+(on?"":" off")+'"><div class="ep-pl1"><button type="button" class="ep-sw" role="switch" aria-checked="'+on+'" data-epb="'+k+'"><i aria-hidden="true"></i><span>'+esc(w[1])+"</span></button>"+
      '<button type="button" class="ep-fl" data-epm="'+k+'" data-s="-1"'+(i===0?" disabled":"")+' aria-label="Monter '+esc(w[1])+'">'+UP+"</button>"+
      '<button type="button" class="ep-fl" data-epm="'+k+'" data-s="1"'+(i===L.length-1?" disabled":"")+' aria-label="Descendre '+esc(w[1])+'">'+DN+"</button></div>"+
      (k==="ouetes"||!on?"":'<div class="ep-tl" role="group" aria-label="Taille de '+esc(w[1])+'">'+(/^m-/.test(k)?["S","L","P"]:MINI[k]?["S","L","P","M","G"]:["L","P","M","G"]).map(function(z){return '<button type="button" data-ept="'+k+'" data-z="'+z+'" aria-pressed="'+(c.t[k]===z)+'">'+{S:"Mini",L:"Mini large",P:"Petit",M:"Moyen",G:"Grand"}[z]+"</button>"}).join("")+"</div>")+"</div>"}).join("");
  function garde(){var sc=box.parentNode;while(sc&&sc!==d.body&&!(sc.scrollHeight>sc.clientHeight+2&&/auto|scroll/.test(getComputedStyle(sc).overflowY)))sc=sc.parentNode;if(sc===d.body)sc=null;var y=sc?sc.scrollTop:0;lsS(cle(),c);if(window.PCF2Rendre)PCF2Rendre();remplir();if(sc)sc.scrollTop=y}
  $$("[data-epb]",box).forEach(function(b){b.onclick=function(){c.on[b.dataset.epb]=!c.on[b.dataset.epb];garde()}});
  $$("[data-ept]",box).forEach(function(b){b.onclick=function(){c.t[b.dataset.ept]=b.dataset.z;garde()}});
  $$("[data-epm]",box).forEach(function(b){b.onclick=function(){var k=b.dataset.epm,st=+b.dataset.s,L2=c.ordre.filter(dispo),i=L2.indexOf(k),o=L2[i+st];if(!o)return;
    var a1=c.ordre.indexOf(k),a2=c.ordre.indexOf(o);c.ordre[a1]=o;c.ordre[a2]=k;garde();var nb=$('[data-epm="'+k+'"][data-s="'+st+'"]');if(nb&&!nb.disabled)nb.focus()}})}
function rfT(){var r=d.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
function musique(){var pr=lsG("pc-ep-musique","");F.X.xopen("Ma musique","Choisissez l'appli que vous utilisez : un toucher sur le widget l'ouvrira",
  rfT()?'<div class="iv-f iv-seul"><div class="iv-p rs-q n'+MUS.length+'">'+MUS.map(function(m){return '<button type="button" class="rs-t rs-b" role="switch" aria-checked="'+(m[0]===pr)+'" data-epmc="'+m[0]+'"><span class="rs-i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg></span><b>'+m[1]+'</b><small>'+(m[0]===pr?'Votre appli':'Toucher pour choisir')+'</small></button>'}).join("")+'</div></div>':
  '<div class="ep-muschoix">'+MUS.map(function(m){return '<button type="button" class="f2sw" role="switch" aria-checked="'+(m[0]===pr)+'" data-epmc="'+m[0]+'"><i aria-hidden="true"></i><span>'+m[1]+"</span></button>"}).join("")+"</div>",
  '<button class="btn go" data-xclose style="width:100%">C\'est bon</button>',function(){$$("[data-epmc]").forEach(function(b){b.onclick=function(){lsS("pc-ep-musique",b.dataset.epmc);$$("[data-epmc]").forEach(function(o){o.setAttribute("aria-checked",String(o===b));var sm=o.querySelector("small");if(sm)sm.textContent=o===b?"Votre appli":"Toucher pour choisir"});if(window.PCF2Rendre)PCF2Rendre()}})})}

/* ---------- les appuis ---------- */
function agir(v){
  if(v==="perso"){perso();return true}
  if(v==="ep-ed-ok"){edition(false);return true}
  if(v==="ep-ed-plus"){if($(".ep-e"))choixE("p3");else ajouter();return true}
  if(v.indexOf("ep-trou:")===0){ajouter(v.slice(8));return true}
  if(v==="ep-mic"){var sp=$("#speak");if(sp)sp.click();return true}
  if(v==="ep-musique"){musique();return true}
  if(v.indexOf("ep-go:")===0){var e=v.slice(6);if(e==="infos"){var mn=$("#menu");if(mn)mn.click();var n=0;(function go(){var b=$("#m-id");if(b){b.click();return}if(n++<20)setTimeout(go,80)})()}else F.cree(e);return true}
  if(v.indexOf("ep-mus:")===0){var M=MUS.filter(function(m){return m[0]===v.slice(7)})[0];if(M)window.open(M[2],"_blank","noopener");return true}
  if(v==="ep-creer"){F.X.xopen("Créer","Que voulez-vous faire ?",'<div class="f2 f2ep"><div class="ep-ics G" id="ep-creer">'+W.creer("G").replace(/^<span class="cap">[^<]*<\/span><span class="ep-ics G">/,"").replace(/<\/span>$/,"")+"</div></div>","",function(){$$("#ep-creer [data-f2cree]").forEach(function(b){b.addEventListener("click",function(){if(F.X.xclose)F.X.xclose();F.cree(b.getAttribute("data-f2cree"))})})});return true}
  if(v.indexOf("ep-j:")===0){SEL=v.slice(5);if(window.PCF2Rendre)PCF2Rendre();return true}
  if(v.indexOf("ep-m:")===0){var m=v.slice(5);if(m==="reglages"){var r=$("#menu");if(r)r.click()}else if(m==="options"){var o=$("#mo-bt");if(o)o.click()}else{var b=$("#nb-"+m);if(b)b.click()}return true}
  return false}
/* 1/12 8h50 (Cyril, vidéo : « les widgets du bas sautent ») : quand l'Accueil est redessiné pendant une image, les widgets
   qui ne tiennent pas réapparaissaient une image avant d'être recachés ; la mise en place se fait maintenant tout de suite */
window.PCEP={on:true,html:html,apres:function(){titres();ajuste();requestAnimationFrame(function(){ajuste();decore()})},agir:agir,W:W,fiche:fiche};
if(window.PCF2Rendre&&!window.PC_V2)PCF2Rendre();
})();
