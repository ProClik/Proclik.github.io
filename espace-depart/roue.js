/* 23/12 Cyril : « mets toute la maquette sur l'Espace en ligne, mais fais attention de rien perdre des fonctionnalités de l'ancien espace ».
   LA ROUE (maquette « Accueil de l'Espace · roue et bande des jours », validée page par page du 14 au 23/12) posée sur le vrai Espace :
   - en haut : rond Mon compte (initiales) · PROCLIK · pilule loupe + cloche ;
   - la roue des menus (5 visibles, celui du milieu = la page ouverte ; glisser ou toucher un voisin pour tourner) ;
   - la carte de l'essentiel de la page (petite ligne grise « Page · détail », chiffres, rond ⤢) et ses onglets en dessous ;
   - le rond + en bas au centre (créer selon la page ; appui long = dicter).
   RIEN N'EST PERDU : chaque élément de la roue appelle les VRAIES fonctions de l'Espace (les boutons d'origine de rf.js, PCF2, PCCH, PCGPS…),
   et le contenu des pages reste celui de l'Espace actuel tant qu'il n'est pas redessiné.
   ?roue=0 = l'Espace d'avant (pour comparer). Les couleurs des ambiances sont des variables CSS (roue.css), aucun script de recoloration. */
(function(){
"use strict";
var d=document,R=d.documentElement;
if(/[?&]roue=0\b/.test(location.search)){try{sessionStorage.setItem("pc-roue-off","1")}catch(e){}return}
if(/[?&]roue=1\b/.test(location.search)){try{sessionStorage.removeItem("pc-roue-off")}catch(e){}}
try{if(sessionStorage.getItem("pc-roue-off")==="1")return}catch(e){}
var F=window.PCF2;if(!F||!F.A||!F.X){window.PC_ROUE=false;return}
var A=F.A,X=F.X;
R.classList.add("rx");
var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var txt=function(e){return e?String(e.textContent||"").replace(/\s+/g," ").trim():""};
var lsG=function(k,v){try{var x=localStorage.getItem(k);return x==null?v:JSON.parse(x)}catch(e){return v}};
var lsS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* 24/12 iPhone : Safari n'a pas navigator.vibrate ; toucher un interrupteur caché (input switch, iOS 18+) donne le petit « tic » du système, comme rf.js */var VIB=null;function vibre(){try{if(navigator.vibrate){navigator.vibrate(6);return}if(!VIB){VIB=d.createElement("label");VIB.setAttribute("aria-hidden","true");VIB.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";VIB.innerHTML='<input type="checkbox" switch tabindex="-1">';d.body.appendChild(VIB)}VIB.click()}catch(e){}}

/* ---------- icônes trait fin de la maquette (CIJ) ---------- */
var P={"Accueil":"M10.5 3.9a2.4 2.4 0 0 1 3 0l6.3 5.2c.5.4.8 1.1.8 1.8v7.6a2.6 2.6 0 0 1-2.6 2.6h-2.7v-4.4a2 2 0 0 0-2-2h-2.6a2 2 0 0 0-2 2v4.4H6a2.6 2.6 0 0 1-2.6-2.6v-7.6c0-.7.3-1.4.8-1.8Z",
 "Devis":"M13.5 3H8a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8.5 M14 3.3l4.8 4.8 M8.8 13.2h6.4 M8.8 16.6h3.8",
 "Chantiers":"M12 21c-3.5-3.8-6.5-7.6-6.5-11a6.5 6.5 0 0 1 13 0c0 2.6-1.8 5.4-4.1 8.2 M14.4 9.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Z",
 "Factures":"M6 18.8V5.5A2.5 2.5 0 0 1 8.5 3h7A2.5 2.5 0 0 1 18 5.5V21l-2.7-1.6L12.6 21l-2.6-1.6L7.4 21 M9.3 8.3h5.4 M9.3 12h5.4 M9.3 15.6h2.8",
 "Pré-devis":"M15.5 3H8a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V7 M13.2 7.2l-3 4.8h4l-3 4.8",
 "Produits":"M12 3.2 19.5 7.4v8.8L12 20.6 4.5 16.2V8.8 M4.8 7.5 12 11.6l7.2-4.1 M12 11.6v8.6",
 "Achats":"M11.2 3.5H18a2.5 2.5 0 0 1 2.5 2.5v6.8a2 2 0 0 1-.6 1.4l-6.6 6.6a2 2 0 0 1-2.8 0L4.2 14.5a2 2 0 0 1 0-2.8L9.6 6.3 M17.3 7.4a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z",
 "Prise de cotes":"M15.5 4.5H17a2.5 2.5 0 0 1 2.5 2.5v11.5A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5h1.5 M9.5 3h5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5Z M8 13.5h8 M9.6 11.9 8 13.5l1.6 1.6 M14.4 11.9 16 13.5l-1.6 1.6",
 "Mes plans":"M9.6 3.5H6A2.5 2.5 0 0 0 3.5 6v12A2.5 2.5 0 0 0 6 20.5h12a2.5 2.5 0 0 0 2.5-2.5V6A2.5 2.5 0 0 0 18 3.5h-3.6 M14.4 3.5v4.9 M9.6 3.5a4.9 4.9 0 0 0 4.8 4.9 M3.5 13h7.5v7.5 M14.5 13h6",
 "Équipe":"M10.6 10.7A3 3 0 1 1 11.8 9.3 M3 19.8c.5-3 3-4.9 6-4.9s5.5 1.9 6 4.6 M16 5.2a2.6 2.6 0 1 1 0 5.2 M17.6 13.6c2 .4 3.5 1.9 3.9 4.2",
 "Véhicules":"M4.6 16.4h-.4c-.9 0-1.6-.7-1.6-1.6V9.2c0-2.2 1.8-4 4-4h8c1 0 1.8.5 2.3 1.3l1.9 3 1.8.8c.9.4 1.5 1.3 1.5 2.3v3.2c0 .9-.7 1.6-1.6 1.6h-.8 M9.4 16.4h5.2 M9.3 17.4a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z M19.3 17.4a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z M14.6 7.3h.6c.4 0 .8.2 1 .5l1.4 2.4h-3Z",
 "Réseaux":"M17.5 8.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z M6.5 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z M17.5 21.1a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z M9 13.4l6 3.5 M15 7.1 9 10.6",
 "Dépenses":"M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z M4 10.5h16 M7.5 15.5h3",
 "Clients":"M15.4 7.6a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0Z M5.2 20.2c.6-3.4 3.4-5.4 6.8-5.4 3.2 0 5.8 1.7 6.7 4.6",
 "Planning":"M6.3 4.6h11.4A3.3 3.3 0 0 1 21 7.9v10.3a3.3 3.3 0 0 1-3.3 3.3H6.3A3.3 3.3 0 0 1 3 18.2V7.9a3.3 3.3 0 0 1 3.3-3.3Z M7.9 2.6v4 M16.1 2.6v4 M3.2 9.8h17.6 M7.6 13.6h.01 M12 13.6h.01 M16.4 13.6h.01 M7.6 17.2h.01 M12 17.2h.01",
 loupe:"M10.8 18a7.2 7.2 0 1 0 0-14.4 7.2 7.2 0 0 0 0 14.4Z M20.4 20.4l-4.5-4.5",
 cloche:"M18 9.5a6 6 0 0 0-12 0c0 6.5-2.5 8-2.5 8h17S18 16 18 9.5Z M13.7 20.5a2 2 0 0 1-3.4 0",
 plus:"M12 5v14 M5 12h14",agr:"M14 4h6v6 M10 20H4v-6 M20 4l-6.5 6.5 M4 20l6.5-6.5",
 nav:"M20.5 3.5 3.5 10.6l7 2.9 2.9 7Z",chev:"M9 6l6 6-6 6",ret:"M15 6l-6 6 6 6",
 mic:"M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3Z M6.5 11a5.5 5.5 0 0 0 11 0 M12 16.5V20.5",
 scan:"M4 8V6.5A2.5 2.5 0 0 1 6.5 4H8 M16 4h1.5A2.5 2.5 0 0 1 20 6.5V8 M20 16v1.5a2.5 2.5 0 0 1-2.5 2.5H16 M8 20H6.5A2.5 2.5 0 0 1 4 17.5V16 M4 12h16",
 ok:"M5 12.5l4.5 4.5L19 7.5",rel:"M18 9.5a6 6 0 0 0-12 0c0 6.5-2.5 8-2.5 8h17S18 16 18 9.5Z M13.7 20.5a2 2 0 0 1-3.4 0",
 env:"M3.5 7.5A2.5 2.5 0 0 1 6 5h12a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5Z M4 7l8 6 8-6",
 eur:"M17 7.2A6.5 6.5 0 1 0 17 16.8 M4.5 10.5h8 M4.5 13.5h8",bulle:"M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17H9l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5Z",
 eclair:"M13 3 5.5 13.5h6L10.5 21 18 10.5h-6Z",cle:"M14.5 9.5a4 4 0 1 1-1.2-2.8 M13.3 12.3 20 19 M17 16l2-2",
 tel:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
 pers:"M15.4 7.6a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0Z M5.2 20.2c.6-3.4 3.4-5.4 6.8-5.4 3.2 0 5.8 1.7 6.7 4.6",
 horl:"M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M12 7.5V12l3 2"};
function ic(k,w){var p=P[k]||P.plus;return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+(w||1.6)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+p+'"/></svg>'}

/* ---------- les 15 menus de la roue (ordre de la maquette) ; v = bouton d'origine #nb-v ---------- */
var PG=[["accueil","Accueil"],["devis","Devis"],["chantiers","Chantiers"],["factures","Factures"],["produits","Produits"],["prix","Achats"],
 ["cotes","Prise de cotes"],["plans","Mes plans"],["monequipe","Équipe"],["vehicules","Véhicules"],["reseaux","Réseaux"],["depenses","Dépenses"],
 ["predevis","Pré-devis"],["clients","Clients"],["planning","Planning"]];
var NOM={};PG.forEach(function(p){NOM[p[0]]=p[1]});
/* un menu caché par l'Admin (menus.js) ou une option non prise (Pré-devis = Cliky, Réseaux) ne vient pas dans la roue */
function dispo(v){if(v==="accueil")return true;var b=$("#nb-"+v);return !!b&&!b.hidden}
function liste(){return PG.filter(function(p){return dispo(p[0])})}
/* Mes plans, Équipe, Véhicules… n'ont pas de page dans l'Espace actuel : ils s'ouvrent en fenêtre ; la roue reste sur eux tant qu'elle est ouverte */
var HORS=null;
function fenOuverte(){return !!$("#xsheet.on,.sheet.on,.pcov:not([hidden])")}
/* 24/12 (maquette : Véhicules, Équipe, Mes plans sont des pages de la roue) : ces 3 écrans s'ouvraient en fenêtre noire plein écran
   qui cachait la roue. Leur fenêtre d'origine reste ouverte mais invisible (toutes ses fonctions gardées) ; la coque montre la carte
   « Page · détail », les onglets et les lignes comme les autres pages, et chaque ligne appuie sur la vraie tuile. Une fiche ouverte
   depuis la page (un véhicule, un salarié, Nouveau…) garde la fenêtre plein écran comme avant. */
var PAGEF={vehicules:"Mes véhicules",monequipe:"Mon équipe",plans:"Mes plans"};
function hp(){if(!HORS||!PAGEF[HORS])return false;var s=d.getElementById("xsheet");if(!s||!s.classList.contains("on"))return false;var t=d.getElementById("x-t");
  return !!t&&txt(t)===PAGEF[HORS]&&!$(".sheet.on:not(#xsheet),.pcov:not([hidden])")}
var AJ=["vhn","eqadd","plnew","plphoto"];
function estAj(b){return AJ.some(function(a){return b.hasAttribute("data-"+a)})}
function ajouts(){var vu={},o=[];$$('#x-in button,#x-foot button').forEach(function(b){var k=AJ.filter(function(a){return b.hasAttribute("data-"+a)})[0];if(k&&!vu[k]){vu[k]=1;o.push(b)}});return o}
function fenTuiles(){return $$('#x-in button.rs-t,#x-in button.pl-t').filter(function(b){return !estAj(b)&&!b.closest(".pl-genres")&&!b.hidden})}
function lireFen(v){var x=$("#x-in .rf-xhd"),ds=x?x.dataset:{};
  var g=$$("#x-in .pl-genres button[data-plgen]").map(function(b,i){var sm=txt($("small",b));return {i:i,g:"fen:"+i,l:txt($("b",b)),n:(sm.match(/^\d+/)||[""])[0],r:false,on:b.classList.contains("on")}});
  var sl=ds.s||"";return {titre:NOM[v]||txt(d.getElementById("x-t")),det:sl.length<=28&&sl.indexOf(" · ")<0?sl:"",k:ds.k||"",n:ds.n||"",u:ds.u||"",s:"",more:"",go:false,tabs:g,add:ajouts().length>0,ret:false,q:"",qm:false,m:[],x:[],rg:"",hg:"",mg:""}}
function fenLignes(){var T=fenTuiles();if(!T.length)return "";
  return '<div class="rx-xl rx-fl">'+T.map(function(b,i){var al=b.classList.contains("al")||b.hasAttribute("data-pt");
    return '<button type="button" class="rx-l" data-rxft="'+i+'" style="--i:'+i+'"><span class="rx-li">'+ic(NOM[HORS]||"",1.5)+'</span><div class="rx-lx"><b>'+esc(txt($("b",b)))+"</b><small"+(al?' class="r"':"")+">"+esc(txt($("small",b)))+"</small></div></button>"}).join("")+"</div>"}
function courant(){if(HORS){if(fenOuverte())return HORS;HORS=null}var b=$("nav.nav [aria-selected=true]");return b&&b.dataset.v?b.dataset.v:"accueil"}
/* la page « hors roue » (Équipe, Mes plans, Véhicules s'ouvrent en fenêtre dans l'Espace actuel) : on garde le dernier menu choisi */
var VU=lsG("pc-rx-v","accueil");
function badge(v){var s=$("#nb-"+v+" .badge");return s&&!s.hidden?+(s.textContent||0)||0:0}
function aller(v){if(CHf){CHf();}LTI=Date.now();if(v===VU&&v===courant()){return}VU=v;lsS("pc-rx-v",v);vibre();fermerOC();if(QON)finChercher();
  /* une fenêtre restée ouverte se ferme avant d'aller ailleurs (même règle que le menu Tout l'Espace) */
  $$(".sheet.on").forEach(function(s){var sc=s.previousElementSibling;if(sc&&sc.classList.contains("scrim")&&sc.classList.contains("on"))sc.click();else s.classList.remove("on")});
  try{if(X.xclose&&$("#xsheet.on"))X.xclose()}catch(e){}
  var b=$("#nb-"+v);if(b){if(!b.dataset.v){HORS=v;b.click();setTimeout(function(){if(!fenOuverte())HORS=null;peindre(true)},400)}else{HORS=null;b.click()}}peindre(true);setTimeout(recal,180);setTimeout(recal,700)}

/* ---------- la coque ---------- */
var rx=d.createElement("div");rx.id="rx";rx.className="rx-c";
rx.innerHTML='<div class="rx-h"><button type="button" class="rx-ju" data-rx="compte" aria-label="Mon compte"></button><span class="rx-pc">PROCLIK</span>'+
 '<label class="rx-qf">'+ic("loupe",1.7)+'<input type="search" data-rxs data-sxq autocomplete="off" enterkeyhint="search" placeholder="Rechercher" aria-label="Chercher dans l\u2019Espace"></label>'+'<div class="rx-pil"><button type="button" data-rx="cherche" aria-label="Chercher">'+ic("loupe",1.7)+'</button><button type="button" data-rx="notifs" aria-label="Notifications">'+ic("cloche",1.6)+'<i class="rx-pt" hidden></i></button></div></div>'+
 '<div class="rx-roue" role="tablist" aria-label="Menus"></div><div class="rx-tete"></div>';
var plus=d.createElement("button");plus.type="button";plus.id="rx-plus";plus.className="rx-plus";plus.setAttribute("aria-label","Créer");plus.innerHTML=ic("plus",1.8);
/* 24/12 : la coque est posée À CÔTÉ du body (enfant de <html>) : les modules de l'Espace qui surveillent tout le body
   (une vingtaine) ne recalculent plus rien à chaque mouvement de la roue (avant : ~0,3 s de calcul par toucher) */
function poser(){if(!d.body){setTimeout(poser,50);return}if(rx.parentNode!==R)R.appendChild(rx);if(plus.parentNode!==R)R.appendChild(plus);peindre(true);setTimeout(function(){try{prepPlus();chPlus()}catch(e){}},2500)}

/* rond Mon compte = initiales du prénom (comme l'avatar de l'Accueil actuel) */
function initiales(){var s=String(F.salut&&F.salut()||"").replace(/^Bon(jour|soir)\s*/,"").replace(/[!.,]/g,"").trim();return (s||"?").slice(0,2).toUpperCase()}

/* la roue : 5 menus visibles autour de la page ouverte */
var ROT=0;/* glissement en cours, en menus */
var CIBLE=null,CIBLEt=0;function roue(){var L=liste(),cur=courant();if(CIBLE){if(cur===CIBLE||Date.now()-CIBLEt>1500)CIBLE=null;else cur=CIBLE}if(!L.some(function(p){return p[0]===cur})){var P=PG.filter(function(p){return p[0]===cur||dispo(p[0])});if(P.length>L.length)L=P}var n=L.length,i=0;L.forEach(function(p,k){if(p[0]===cur)i=k});
  var h="",cp="";for(var k=-4;k<=4;k++){var p=L[((i+k)%n+n)%n],v=p[0],on=k===0,b=badge(v);
    h+='<button type="button" role="tab" class="rx-m" data-rxv="'+v+'" data-k="'+k+'" aria-selected="'+on+'" aria-label="'+esc(p[1])+'" style="--k:'+k+'">'+
     '<span class="rx-mi">'+ic(p[1],1.5)+(b&&!on?'<em>'+b+'</em>':"")+'</span><span class="rx-ml">'+esc(p[1])+"</span></button>";
    cp+='<span class="rx-m rx-cp" style="--k:'+k+'"><span class="rx-mi">'+ic(p[1],1.5)+'</span><span class="rx-ml">'+esc(p[1])+"</span></span>"}
  /* 24/12 (Cyril « la couleur de l'icône quand on change de page rend mal ») : la tuile foncée est une fenêtre fixe sur une
     2e rangée de menus en blanc qui glisse exactement comme la première : chaque menu devient blanc pile au moment où il
     passe sous la tuile, à moitié s'il est à moitié dessous (plus de menu blanc sur fond clair ni foncé sous la tuile) */
  return h+'<span class="rx-cpl" aria-hidden="true">'+cp+"</span>"}
var roueEl=$(".rx-roue",rx);
var RANIM=0;function majRoue(){if(Date.now()<RANIM||CH)return;var h=roue();if(roueEl._h!==h){roueEl._h=h;roueEl.innerHTML=h}}
/* 24/12 (vidéo Cyril « le menu est inutilisable, les mouvements ne sont pas bons ») : la roue suit le doigt, garde son élan,
   s'arrête en douceur sur le menu le plus proche ; un toucher fait glisser le menu touché au milieu. La page change
   une fois la roue posée (comme la maquette), jamais pendant le mouvement. */
var PAS=73.3,RVA=0;
function pageDx(x,anim){R.classList.toggle("rx-pan",!anim);if(x)R.classList.add("rx-pg");R.style.setProperty("--rx-pdx",x+"px");R.style.setProperty("--rx-pop",String(Math.max(.2,1-Math.abs(x)/(PAS*1.6))));
  if(!x&&anim){clearTimeout(pageDx.t);pageDx.t=setTimeout(function(){if(R.style.getPropertyValue("--rx-pdx")==="0px")R.classList.remove("rx-pg")},380)}}
function roueDx(x,anim){roueEl.classList.toggle("rx-gl",!anim);roueEl.style.setProperty("--dx",x+"px");
  /* le menu qui passe sous la tuile prend sa couleur */
  var c=Math.round(-x/PAS);$$(".rx-m:not(.rx-cp)",roueEl).forEach(function(b){var on=+b.dataset.k===c;if(b.getAttribute("aria-selected")!==String(on))b.setAttribute("aria-selected",String(on))})}
/* la page et sa carte apparaissent ensemble, d'un seul fondu, une fois la nouvelle page entièrement dessinée :
   l'ancienne reste à l'écran pendant que la nouvelle se prépare (jamais d'écran vide puis de morceaux qui arrivent).
   La roue, le haut et le + ne bougent pas pendant le fondu. */
function pret(){return new Promise(function(ok){var t0=Date.now(),der=Date.now(),fini=false,
  mo=new MutationObserver(function(){der=Date.now()}),V0=$("section.view:not([hidden])");mo.observe(V0||d.body,{subtree:true,childList:true,characterData:true});
  function fin(){if(fini)return;fini=true;mo.disconnect();try{peindre(true)}catch(e){}ok()}
  (function tic(){var V=$("section.view:not([hidden])"),att=V&&V.classList.contains("vp-att"),n=Date.now();
    if(n-t0>520||(!att&&n-der>=50&&n-t0>=60))return fin();setTimeout(tic,20)})()})}
var CHG=0;function changePage(fn,vite){var id=++CHG;
  var calme=matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(d.startViewTransition&&!calme){R.classList.add("rx-vt");var vt;try{vt=d.startViewTransition(function(){fn();if(vite){try{peindre(true)}catch(e){}return Promise.resolve()}return pret()})}catch(e){vt=null}
    if(vt){vt.finished.then(fin2,fin2);return}R.classList.remove("rx-vt")}
  function fin2(){if(id===CHG){R.classList.remove("rx-vt");R.style.setProperty("--rx-sd","0")}}
  R.classList.remove("rx-chi");R.classList.add("rx-chg");fn();pret().then(function(){if(id!==CHG)return;requestAnimationFrame(function(){if(id!==CHG)return;R.classList.add("rx-chi");R.classList.remove("rx-chg");setTimeout(function(){if(id===CHG)R.classList.remove("rx-chi")},400)})})}
/* 24/12 Cyril « la page suit exactement le mouvement de la roue » (puis « il y a encore un décalage ») :
   au départ, une copie de la page affichée (carte + page) part avec la roue, même distance, même courbe, en s'effaçant ;
   pendant ce temps la nouvelle page se prépare dessous et arrive du côté opposé. Plus de passage figé, plus de temps mort. */
var OLDR=null,VOLD=null,TOLD=null,tOLD=0;window.__rxOld=window.__rxOld||[];
function finOld(){clearTimeout(tOLD);if(TOLD&&TOLD.parentNode)TOLD.parentNode.removeChild(TOLD);TOLD=null;
  R.classList.remove("rx-opan");if(VOLD){var v=VOLD;try{v.getAnimations().forEach(function(a){a.cancel()})}catch(_){}v.classList.remove("rx-vold");v.removeAttribute("style");if(v._st)v.setAttribute("style",v._st);setTimeout(function(){var i=__rxOld.indexOf(v);if(i>=0)__rxOld.splice(i,1)},200)}VOLD=null}
function partOld(c,att){finOld();var V=$("section.view:not([hidden])"),x0=parseFloat(R.style.getPropertyValue("--rx-pdx"))||0,o0=parseFloat(R.style.getPropertyValue("--rx-pop"));if(isNaN(o0))o0=1;
  if(!R.classList.contains("rx-pg"))x0=0,o0=1;
  R.classList.add("rx-opan");R.style.setProperty("--rx-podx",x0+"px");R.style.setProperty("--rx-poop",String(o0));
  /* la carte : copie posée exactement à la même place */
  var t=teteEl.cloneNode(true);t.removeAttribute("id");t.classList.add("rx-told");t.setAttribute("aria-hidden","true");
  t.style.left=teteEl.offsetLeft+"px";t.style.top=teteEl.offsetTop+"px";t.style.width=teteEl.offsetWidth+"px";rx.insertBefore(t,teteEl);TOLD=t;
  /* la page : elle reste dessinée (fixe, à sa place) le temps de partir */
  if(V){var r=V.getBoundingClientRect(),cs=getComputedStyle(V);__rxOld.push(V);V._st=V.getAttribute("style");
    V.style.cssText+=";position:fixed!important;left:"+(r.left-(CO?0:x0))+"px!important;top:"+(r.top-(CO?x0:0))+"px!important;width:"+r.width+"px!important;height:"+r.height+"px!important;padding-top:"+cs.paddingTop+"!important;margin:0!important;z-index:2!important;pointer-events:none!important;overflow:hidden!important";
    V.classList.add("rx-vold");VOLD=V;V._rxpt=cs.paddingTop;OLDR={l:r.left-(CO?0:x0),t:r.top-(CO?x0:0),w:r.width,h:r.height,p:cs.paddingTop}}else OLDR=null
  /* animations lancées hors du fil principal (elles continuent pendant que la nouvelle page se calcule) */
  var tr=function(x){return CO?"translate3d(0,"+x+"px,0)":"translate3d("+x+"px,0,0)"},K=[{transform:tr(x0),opacity:o0},{transform:tr(-c*PAS*.62),opacity:o0*.3,offset:.38},{transform:tr(-c*PAS*.9),opacity:0,offset:.7},{transform:tr(-c*PAS),opacity:0}],O={duration:440,easing:"cubic-bezier(.32,.72,0,1)",fill:"forwards"};
  /* att : la nouvelle page n'a jamais été ouverte (elle doit se calculer) : l'ancienne glisse avec la roue et reste
     visible (pâlie) jusqu'à ce que la nouvelle soit prête, puis les deux se croisent : jamais d'écran vide */
  if(att){K=[K[0],{transform:tr(-c*PAS*.82),opacity:o0*.72}];O={duration:260,easing:"cubic-bezier(.32,.72,0,1)",fill:"forwards"};
    SUITE=function(){SUITE=null;[TOLD,VOLD].forEach(function(e){if(e&&e.animate)try{e.animate([{transform:tr(-c*PAS*.82),opacity:o0*.72},{transform:tr(-c*PAS),opacity:0}],{duration:170,easing:"cubic-bezier(.32,.72,0,1)",fill:"forwards"})}catch(_){}});clearTimeout(tOLD);tOLD=setTimeout(finOld,220)}}
  [TOLD,VOLD].forEach(function(e){if(e&&e.animate)try{e.animate(K,O)}catch(_){}});
  tOLD=setTimeout(att?function(){if(SUITE)SUITE();}:finOld,att?900:480)}
var SUITE=null;

/* 24/12 8h39 RÈGLE Cyril « le bouton doit être accroché à la page » : la page est une BANDE collée à la roue.
   Un cran de roue = un écran de page, au doigt (la page voisine apparaît à côté) et au lâcher (même durée, même courbe
   que la roue). La page voisine doit avoir déjà été dessinée (chauffe() la prépare au repos) ; sinon ancien passage. */
var ST=null,STD=340,DUR=340,RVEL=0,RDX=0,STE="cubic-bezier(.32,.72,0,1)";
function Wp(){return CO?innerHeight:innerWidth}
function trp(x){return CO?"translate3d(0,"+x+"px,0)":"translate3d("+x+"px,0,0)"}
/* filet de sécurité : aucune page ne garde un décalage ou un masquage de geste une fois le geste fini */
/* une copie figée garde l'aspect de la page affichée même quand l'Espace change les classes des pages (rf-act) */function fige(K){K.setAttribute("data-rxk","");var f=function(){if(!K.classList.contains("rf-act"))K.classList.add("rf-act");if(!K.hidden)K.hidden=true};f();try{new MutationObserver(f).observe(K,{attributes:true,attributeFilter:["class","hidden"]})}catch(_){}}
var FINK=null,KCH=null;function propre(){if(FINK)FINK();if(KCH)KCH();$$("section.view").forEach(function(e){if(e._rxk&&e.parentNode)e.parentNode.removeChild(e)});$$("section.view").forEach(function(e){if(!e._rxfx&&(e.style.visibility||e.style.transform)){e.style.removeProperty("visibility");e.style.removeProperty("transform")}})}
/* 24/12 16h (vidéo Cyril) : place d'une page lue dans la mise en page (offsetLeft), jamais à l'écran : une page encore en train
   de glisser ou restée posée en position fixe était mesurée décalée, et ensuite posée à moitié par-dessus sa voisine */
function place(V,r){if(V._rxfx||getComputedStyle(V).position==="fixed")return null;var P=V.offsetParent;if(!P)return r;var q=P.getBoundingClientRect();
  return {left:q.left+P.clientLeft+V.offsetLeft-P.scrollLeft,top:q.top+P.clientTop+V.offsetTop-P.scrollTop,width:V.offsetWidth,height:V.offsetHeight}}
function stDeb(){if(ST)return ST;if(QON||CH)return null;propre();var L=liste(),n=L.length,i=-1,cur=courant();L.forEach(function(p,k){if(p[0]===cur)i=k});
  var V=$("section.view:not([hidden]):not(.rx-vold)");if(!V||i<0)return null;var r=V.getBoundingClientRect(),cs=getComputedStyle(V);
  /* 24/12 16h (vidéo Cyril) : un geste qui commence pendant que la page glisse encore la mesurait décalée → la page suivante
     se posait à moitié par-dessus. On mesure sa place sans le glissement en cours */
  var r9=place(V,r);if(!r9)return null;r=r9;
    V._rxpt=cs.paddingTop;V._rxh=r.height;V._rxl=r.left;V._rxw=r.width;V._rxd=cs.display;geo();ST={L:L,n:n,i:i,V:V,R:{l:r.left,t:r.top,w:r.width,h:r.height,p:cs.paddingTop},P:{},k:Wp()/PAS,x:0};return ST}
function stFixe(s,z,pe){if(s._rxfx)return;s._rxfx=1;try{window.PCPK&&PCPK(s)}catch(_){}__rxOld.push(s);s._st2=s.getAttribute("style");var Rr=ST.R;try{if(s.getClientRects().length){var c9=getComputedStyle(s);s._rxpl=c9.paddingLeft;s._rxpr=c9.paddingRight}}catch(_){}
  s.style.cssText+=";display:"+(s._rxd||"flex")+"!important;position:fixed!important;box-sizing:border-box!important;left:"+(s._rxl!=null?s._rxl:Rr.l)+"px!important;top:"+Rr.t+"px!important;width:"+(s._rxw||Rr.w)+"px!important;height:"+(s._rxh||Rr.h)+"px!important;padding-top:"+(s._rxpt||Rr.p)+"!important;"+(s._rxpl?"padding-left:"+s._rxpl+"!important;padding-right:"+s._rxpr+"!important;":"")+"margin:0!important;z-index:"+z+"!important;"+(pe?"":"pointer-events:none!important;")+"overflow:hidden!important"}
function stLibre(s){if(!s||!s._rxfx)return;s._rxfx=0;try{s.getAnimations().forEach(function(a){a.cancel()})}catch(_){}
  if(s._st2==null)s.removeAttribute("style");else s.setAttribute("style",s._st2);s.classList.remove("rx-vnew","rx-vold");if(s._rxact){s._rxact=0;if(s.hidden)s.classList.remove("rf-act")}
  setTimeout(function(){var k=__rxOld.indexOf(s);if(k>=0)__rxOld.splice(k,1)},600)}
/* place de la carte de chaque page (sur iPad la carte de l'Accueil est plus large que celle des autres pages) */
var TG={};function geo(){if(CH)return;var v=courant(),g={l:teteEl.offsetLeft,t:teteEl.offsetTop,w:teteEl.offsetWidth};TG[v]=g;if(v!=="accueil")TG._a=g}
function geoDe(v){if(TG[v])return TG[v];if(!TAB||v!=="accueil"&&TG._a)return TG._a||{l:teteEl.offsetLeft,t:teteEl.offsetTop,w:teteEl.offsetWidth};
  var V=ST&&ST.R;return v!=="accueil"&&V?{l:V.l+12-rx.getBoundingClientRect().left,t:teteEl.offsetTop,w:V.w-24}:{l:teteEl.offsetLeft,t:teteEl.offsetTop,w:teteEl.offsetWidth}}
function stTete(h,v){var t=d.createElement("div"),g=v?geoDe(v):{l:teteEl.offsetLeft,t:teteEl.offsetTop,w:teteEl.offsetWidth};t.className="rx-tete rx-told";t.setAttribute("aria-hidden","true");t.innerHTML=h;
  t.style.left=g.l+"px";t.style.top=g.t+"px";t.style.width=g.w+"px";rx.insertBefore(t,teteEl);return t}
function stVoisin(m){if(m===0)return {t:teteEl,s:ST.V,v:ST.L[ST.i][0]};if(ST.P[m]!==undefined)return ST.P[m];
  var v=ST.L[((ST.i+m)%ST.n+ST.n)%ST.n][0];if(!TC[v]){try{var h0=carteDe(v);if(h0)TC[v]=h0}catch(_){}}var sv=TC[v]?vueDe(v):null,o=null;
  if(sv){var tt=stTete(TC[v],v);/* même calcul que hauteur() : la page commence 10 px sous la coque */sv._rxpt=Math.round(rx.getBoundingClientRect().bottom-teteEl.offsetHeight+tt.offsetHeight+10)+"px";stFixe(sv,3);sv.classList.add("rx-vnew");/* mise en page de page affichée (rf-act), sinon la liste n'a pas la même hauteur */if(!sv.classList.contains("rf-act")){sv.classList.add("rf-act");sv._rxact=1}o={t:tt,s:sv,v:v}}
  ST.P[m]=o;return o}
function stMontre(o,x,vis){[o.t,o.s].forEach(function(e){/* une animation restée accrochée empêcherait la page de suivre le doigt */try{var A=e.getAnimations();if(A.length)A.forEach(function(a){a.cancel()})}catch(_){}e.style.transform=trp(x);e.style.visibility=vis?"":"hidden"})}
/* au doigt : les deux pages autour de la position de la roue sont posées côte à côte */
function stPose(x){var S=stDeb();if(!S)return;S.x=x;var a=Math.floor(-x/PAS),W=Wp(),k=S.k,vu={};
  [a,a+1].forEach(function(m){var o=stVoisin(m);if(o){var q=(x+m*PAS)*k;stMontre(o,Math.max(-W,Math.min(W,q)),true);vu[m]=1}});
  if(!vu[0])stMontre({t:teteEl,s:S.V},0,false);
  Object.keys(S.P).forEach(function(m){if(!vu[m]&&S.P[m])stMontre(S.P[m],0,false)})}
function stRange(){var S=ST;ST=null;if(!S)return;[teteEl,S.V].forEach(function(e){try{e.getAnimations().forEach(function(a){a.cancel()})}catch(_){}e.style.transform="";e.style.visibility=""});
  Object.keys(S.P).forEach(function(m){var o=S.P[m];if(!o)return;if(o.t.parentNode)o.t.parentNode.removeChild(o.t);o.s.style.transform="";o.s.style.visibility="";stLibre(o.s)});propre()}
function anim(e,a,b,fin,ent){try{var A=e.animate([{transform:trp(a)},{transform:trp(b)}],{duration:DUR,easing:STE,fill:ent?"backwards":"forwards"});if(fin)A.onfinish=fin;return A}catch(_){if(fin)fin()}}
/* lâché sans changer de menu : tout revient en place */
function stRetour(){var S=ST;if(!S)return;var W=Wp(),n=0,f=function(){if(--n<=0&&ST===S)stRange()};
  [0].concat(Object.keys(S.P).map(Number)).forEach(function(m){var o=m?S.P[m]:{t:teteEl,s:S.V};if(!o||o.t.style.visibility==="hidden")return;
    var a=Math.max(-W,Math.min(W,(S.x+m*PAS)*S.k)),b=Math.max(-W,Math.min(W,m*W));[o.t,o.s].forEach(function(e){e.style.transform="";n++;anim(e,a,b,f)})});if(!n)stRange()}
/* changement de menu : la page part d'un écran pendant que la roue avance d'un cran, la nouvelle arrive collée */
function stVa(c,v,id){var S=stDeb();if(!S)return false;var tg=stVoisin(c);if(!tg||tg.v!==v){return false}
  var W=Wp(),cl=function(q){return Math.max(-W,Math.min(W,q))},a0=cl(S.x*S.k),b0=cl(-c*W),a1=cl((S.x+c*PAS)*S.k);if(Math.abs(a1)<1&&!S.x)a1=c>0?W:-W;
  if(!S.x&&!(S.P[c]&&S.P[c].t.style.visibility!=="hidden"))a1=c>0?W:-W;
  /* l'ancienne carte devient une copie qui part ; la vraie carte prend la nouvelle page */
  var TO=stTete(teteEl.innerHTML,courant());TO.style.transform=trp(a0);
  var TN=tg.t;TN.style.transform="";TN.style.visibility="";teteEl.style.transform="";teteEl.style.visibility="hidden";
  var V=S.V;stFixe(V,2);V.classList.add("rx-vold");V.style.transform="";V.style.visibility="";
  var T=tg.s;T.style.transform="";T.style.visibility="";
  /* 24/12 (Cyril « la page clignote quand elle prend sa place ») : c'est une COPIE figée de la page prête qui glisse ;
     la vraie page se redessine dessous, cachée, et ne remplace la copie qu'une fois immobile (plus de liste qui se recoupe à l'arrivée) */
  try{window.RFPG&&RFPG(T)}catch(_){}try{window.PCPK&&PCPK(T)}catch(_){}var K=T.cloneNode(true);K.hidden=true;K.setAttribute("aria-hidden","true");K.inert=true;K._rxk=1;K.setAttribute("data-rxk","");T.parentNode.insertBefore(K,T.nextSibling);fige(K);
  T.style.cssText+=";visibility:hidden!important";
  Object.keys(S.P).forEach(function(m){var o=S.P[m];if(o&&+m!==c){if(o.t.parentNode)o.t.parentNode.removeChild(o.t);o.s.style.transform="";o.s.style.visibility="";stLibre(o.s)}});
  ST=null;var fini=0,pret=0;
  var sg=function(){var p=T.querySelector(".rf-pgr");return T.innerHTML.length+"|"+(p?p.textContent:"")},st0=0,sv="",calme=0,t9=0;
  function range(){if(!fini||!pret||!TO)return;
    /* la vraie page doit être immobile 3 images de suite (au plus 700 ms) avant de prendre la place de la copie */
    if(!t9)t9=Date.now();var g=sg();if(g===sv)calme++;else{calme=0;sv=g}
    if(calme<3&&Date.now()-t9<700&&FINK){if(!st0){st0=1;requestAnimationFrame(function(){st0=0;range()})}return}
    FINK=null;[TO,TN,K].forEach(function(e){if(e&&e.parentNode)e.parentNode.removeChild(e)});TO=null;K=null;teteEl.style.visibility="";
    stLibre(V);stLibre(T);propre();if(id===RVA){peindre(true);setTimeout(geo,60)}}
  /* 24/12 16h (vidéo Cyril, gestes rapides) : un nouveau geste qui arrive avant que la page soit vraiment ouverte l'ouvre
     tout de suite (avant : la bande suivante partait de l'ancienne page, puis la nouvelle s'ouvrait par-dessus = pages mélangées) */
  var ale=0;function go(){if(ale)return;ale=1;CIBLE=v;CIBLEt=Date.now();if(!T._vp){T._vp=1;setTimeout(function(){T._vp=null},0)}
    try{aller(v)}catch(_){}try{window.RFPG&&RFPG(T)}catch(_){}try{window.PCPK&&PCPK(T)}catch(_){}pret=1}
  anim(TO,a0,b0);anim(V,a0,b0);anim(TN,a1,0,null,1);anim(K,a1,0,function(){fini=1;range()},1);FINK=function(){FINK=null;go();fini=pret=1;t9=1;range()};
  requestAnimationFrame(function(){setTimeout(function(){go();range()},0)});
  setTimeout(function(){fini=1;pret=1;range()},STD+900);
  return true}


function stTard(c,v,id,part){var S=stDeb();if(!S)return false;var b=$("#nb-"+v),T=b&&b.dataset.v?d.getElementById("v-"+b.dataset.v):null;if(!T)return false;
  var W=Wp(),cl=function(q){return Math.max(-W,Math.min(W,q))},a0=cl(S.x*S.k),b0=cl(-c*W),a1=c>0?W:-W;
  var TO=stTete(teteEl.innerHTML);TO.style.transform=trp(a0);teteEl.style.visibility="hidden";teteEl.style.transform="";
  var V=S.V;stFixe(V,2);V.classList.add("rx-vold");V.style.transform=trp(a0);V.style.visibility="";
  Object.keys(S.P).forEach(function(m){var o=S.P[m];if(o){if(o.t.parentNode)o.t.parentNode.removeChild(o.t);o.s.style.transform="";o.s.style.visibility="";stLibre(o.s)}});
  ST=null;CH=1;R.classList.add("rx-chauffe");CIBLE=v;CIBLEt=Date.now();
  try{aller(v)}catch(_){}
  var t0=Date.now(),tp=0,ok=0;
  (function pret(){var tn=performance.now();ok=tp&&tn-tp<40?ok+1:0;tp=tn;
    if(id===RVA&&Date.now()-t0<650&&(T.hidden||T.classList.contains("vp-att")||ok<2)){requestAnimationFrame(pret);return}
    T._rxvu=1;CH=0;try{var h=carteDe(v);if(h){TC[v]=h;teteEl._h=h;teteEl.innerHTML=h}}catch(_){}
    R.classList.remove("rx-chauffe");teteEl.style.visibility="";V.style.transform="";part();
    var fin=function(){if(TO.parentNode)TO.parentNode.removeChild(TO);[teteEl,T].forEach(function(e){try{e.getAnimations().forEach(function(x){x.cancel()})}catch(_){}});stLibre(V);propre();peindre(true);setTimeout(geo,60)};
    if(id!==RVA){fin();return}
    anim(TO,a0,b0);anim(V,a0,b0);anim(teteEl,a1,0,null,1);anim(T,a1,0,fin,1);setTimeout(fin,STD+400)})();
  return true}
/* chauffe : au repos, chaque page de la roue est dessinée une fois sans qu'on la voie (l'écran affiché reste figé),
   pour qu'elle puisse ensuite glisser collée à la roue dès le premier changement de menu */
var CH=0,CHf=null,tCH=0,LTI=0,CHc=0;["visibilitychange","pagehide","blur"].forEach(function(t){addEventListener(t,function(){chFin()},true)});d.addEventListener("visibilitychange",function(){chFin()},true);["touchstart","pointerdown","keydown"].forEach(function(t){addEventListener(t,function(){LTI=Date.now();chFin()},{capture:true,passive:true})});["touchmove","touchend","pointerup","click","input","focusin"].forEach(function(t){addEventListener(t,function(){if(CHc)return;LTI=Date.now();if(t==="click"||t==="focusin")chFin()},{capture:true,passive:true})});
function chauffe(){if(Date.now()-LTI<900||CH||RANIM||ST||FINK||KCH){chPlus();return}if(QON||HORS||d.hidden||R.classList.contains("rx-fen")||fenOuverte()||$(".sheet.on,#xsheet.on"))return;
  var L=liste(),n=L.length,cur=courant(),i=-1;L.forEach(function(p,k){if(p[0]===cur)i=k});if(i<0)return;
  var V=$("section.view:not([hidden]):not(.rx-vold)"),bc=$("#nb-"+cur);if(!V||!bc||!bc.dataset.v)return;
  var q=null;for(var dd=1;dd<(CHlent?2:n)&&!q;dd++)[dd,-dd].forEach(function(k){if(q)return;var v=L[((i+k)%n+n)%n][0],b=$("#nb-"+v),sv=b&&b.dataset.v?d.getElementById("v-"+b.dataset.v):null;if(sv&&!sv._rxvu&&!sv._rxch)q=[v,b,sv]});
  if(!q)return;q[2]._rxch=1;CH=1;var r=V.getBoundingClientRect(),cs=getComputedStyle(V);V._rxpt=cs.paddingTop;
  /* l'écran affiché reste touchable : un appui pendant la préparation arrive bien sur ce qu'on voit */ST={R:{l:r.left,t:r.top,w:r.width,h:r.height,p:cs.paddingTop}};V._rxd=cs.display;stFixe(V,4,1);ST=null;V.classList.add("rx-vold");/* 24/12 : une COPIE figée de l'écran reste affichée pendant la préparation ; la vraie page, transparente mais touchable, peut se redessiner dessous sans que ça se voie */var KV=V.cloneNode(true);KV.hidden=true;KV.inert=true;KV._rxk=1;KV.setAttribute("data-rxk","");KV.setAttribute("aria-hidden","true");KV.style.cssText+=";z-index:5!important;pointer-events:none!important";V.parentNode.insertBefore(KV,V.nextSibling);fige(KV);V.style.cssText+=";opacity:0!important";R.classList.add("rx-chauffe");
  var fin=CHf=function(){if(CHf!==fin)return;CHf=null;clearTimeout(tCH);
    if(!q[2].hidden){q[2]._rxvu=1;try{q[2]._rxd=getComputedStyle(q[2]).display;var q2=q[2].getBoundingClientRect(),c8=getComputedStyle(q[2]);/* sa place sans glissement en cours (sinon la page se posait à moitié par-dessus la voisine) */q2=place(q[2],q2)||{left:q[2]._rxl,width:q[2]._rxw,height:q[2]._rxh};q[2]._rxpl=c8.paddingLeft;q[2]._rxpr=c8.paddingRight;q[2]._rxl=q2.left;q[2]._rxw=q2.width;if(pas2)q[2]._rxh=q2.height}catch(_){}try{var h=carteDe(q[0]);if(h)TC[q[0]]=h}catch(_){}}
    V._vp=1;setTimeout(function(){V._vp=null},0);CHc=1;try{bc.click()}catch(_){}CHc=0;if(hOld!=null){R.style.setProperty("--rx-h",hOld);hOld=null}R.classList.remove("rx-chauffe");CH=0;var sgV=function(){var p=V.querySelector(".rf-pgr");return V.innerHTML.length+"|"+(p?p.textContent:"")},svV="",cV=0,tV=Date.now();KCH=function(){KCH=null;if(KV.parentNode)KV.parentNode.removeChild(KV);stLibre(V)};(function att(){if(!KCH)return;var g=sgV();if(g===svV)cV++;else{cV=0;svV=g}if(cV<3&&Date.now()-tV<600){requestAnimationFrame(att);return}KCH()})();try{majRoue()}catch(_){}setTimeout(function(){peindre(true)},0)};
  /* 24/12 17h (Planning sans « Demain ») : la page se prépare tout de suite avec SA hauteur de carte quand on la connaît déjà ;
     sinon elle se calculait d'abord sous la grande carte de l'Accueil et l'Espace retirait ce qui « ne tenait pas » (Demain, jours suivants) */
  var hOld=null,pas2=0;try{var h0=TC[q[0]]||carteDe(q[0]);if(h0){TC[q[0]]=h0;var t9=stTete(h0,q[0]),px9=Math.round(rx.getBoundingClientRect().bottom-teteEl.offsetHeight+t9.offsetHeight+10)+"px";t9.parentNode.removeChild(t9);hOld=R.style.getPropertyValue("--rx-h");if(px9!==hOld)R.style.setProperty("--rx-h",px9);pas2=1}}catch(_){}
  var tq=performance.now();CHc=1;try{q[1].click()}catch(_){CHc=0;fin();return}CHc=0;/* 24/12 (téléphone lent) : si préparer une page prend du temps, on ne prépare que les 2 voisines, espacées, pour ne jamais retarder un appui */if(performance.now()-tq>180)CHlent=1;tCH=setTimeout(fin,1000);var t0=Date.now(),tp=0,ok=0;(function pr(){if(CHf!==fin)return;var tn=performance.now();ok=tp&&tn-tp<40?ok+1:0;tp=tn;if(Date.now()-t0<120||q[2].hidden||q[2].classList.contains("vp-att")||ok<3){requestAnimationFrame(pr);return}
      /* 2e temps : la page est remise en page avec SA hauteur de carte (sinon une liste en pages ‹ › se recoupe à l'arrivée) */
      if(!pas2){pas2=1;try{var h=carteDe(q[0]);if(h){TC[q[0]]=h;var tt=stTete(h,q[0]),px=Math.round(rx.getBoundingClientRect().bottom-teteEl.offsetHeight+tt.offsetHeight+10)+"px";tt.parentNode.removeChild(tt);
        hOld=R.style.getPropertyValue("--rx-h");if(px!==hOld){R.style.setProperty("--rx-h",px);try{recal()}catch(_){}t0=Date.now();ok=0;requestAnimationFrame(pr);return}}}catch(_){}}
      fin()})()}
function chFin(){if(CHf)CHf()}
var tCHp=0;function chPlus(){clearTimeout(tCHp);tCHp=setTimeout(function(){(window.requestIdleCallback||function(f){setTimeout(f,50)})(function(){chauffe();if(!CH)return;setTimeout(chPlus,0)},{timeout:2000})},CHn++?(CHlent?2500:150):700)}var CHn=0,CHlent=0;
/* 24/12 une page déjà vue garde son contenu une fois cachée : on la remontre tout de suite (avant le calcul de
   l'Espace) pour qu'elle glisse avec la roue pendant que l'ancienne part : jamais d'écran vide entre les deux */
function vueDe(v){var b=$("#nb-"+v),s=b&&b.dataset.v?d.getElementById("v-"+b.dataset.v):null;return s&&s._rxvu&&s.hidden?s:null}
function roueVa(c){chFin();
  /* 24/12 (oui Cyril) : le lâcher garde l'élan du doigt. La courbe démarre à ~2,25 × la vitesse moyenne : on choisit la durée
     pour que la roue et la page repartent à la vitesse du doigt (geste vif = arrivée vive, geste lent = pose douce), 200 à 340 ms */
  var vv=RVEL,dd=Math.abs(-c*PAS-RDX);RVEL=0;DUR=STD;if(c&&vv&&Math.sign(-vv)===Math.sign(c)&&Math.abs(vv)>.15){DUR=Math.round(Math.max(200,Math.min(STD,2.25*dd/Math.abs(vv))))}
  roueEl.style.setProperty("--rx-d",DUR+"ms");if(!c){roueDx(0,true);stRetour();return}var L=liste(),n=L.length,i=0,cur=courant();L.forEach(function(p,k){if(p[0]===cur)i=k});
  var v=L[((i+c)%n+n)%n][0],id=++RVA,sd=c>0?1:-1;vibre();
  var part=function(){roueDx(-c*PAS,true);RANIM=Date.now()+1e6;var t0=Date.now();setTimeout(function rz(){if(id!==RVA){RANIM=0;return}if(courant()!==v&&Date.now()-t0<1200){setTimeout(rz,30);return}RANIM=0;prepPlus();chPlus();roueEl.classList.add("rx-gl");roueEl.style.setProperty("--dx","0px");majRoue();
    requestAnimationFrame(function(){requestAnimationFrame(function(){if(id===RVA)roueEl.classList.remove("rx-gl")})})},360)};
  if(stVa(c,v,id)){part();return}
  /* page jamais dessinée : la roue et la page attendent ensemble qu'elle soit prête, puis partent collées */
  if(stTard(c,v,id,part))return;
  stRange();roueDx(-c*PAS,true);RANIM=Date.now()+1e6;var t1=Date.now();
  var PV=!QON&&TC[v]?vueDe(v):null;
  partOld(c,!PV);
  /* la vraie carte se cache le temps que la nouvelle arrive (la copie part avec la roue) */
  R.classList.add("rx-pan");R.classList.remove("rx-pg","rx-pgi","rx-pgo");R.style.setProperty("--rx-pdx","0px");R.style.setProperty("--rx-pop","1");teteEl.style.opacity="0";
  /* la roue et l'ancienne page sont lancées d'abord (elles tournent seules) ; la nouvelle page se calcule ensuite
     et arrive du côté opposé, même courbe, dès qu'elle est dessinée */
  var tr=function(x){return CO?"translate3d(0,"+x+"px,0)":"translate3d("+x+"px,0,0)"},
    K=[{transform:tr(sd*PAS),opacity:0},{transform:tr(sd*PAS*.4),opacity:.6,offset:.45},{transform:"translate3d(0,0,0)",opacity:1}],O={duration:420,delay:90,easing:"cubic-bezier(.32,.72,0,1)",fill:"backwards"},
    tot=0;
  function entre(es){es.forEach(function(e){if(e&&e.animate)try{e.animate(K,O)}catch(_){}})}
  if(PV){/* la nouvelle carte et la page déjà prêtes entrent EN MÊME TEMPS que l'ancienne sort (fondu croisé) */
    teteEl._h=TC[v];teteEl.innerHTML=TC[v];teteEl.style.opacity="";R.classList.remove("rx-pan");__rxOld.push(PV);if(OLDR){PV._st2=PV.getAttribute("style");PV.style.cssText+=";position:fixed!important;left:"+OLDR.l+"px!important;top:"+OLDR.t+"px!important;width:"+OLDR.w+"px!important;height:"+OLDR.h+"px!important;padding-top:"+(PV._rxpt||OLDR.p)+"!important;margin:0!important;z-index:3!important;pointer-events:none!important;overflow:hidden!important"}
    PV.classList.add("rx-vnew");entre([teteEl,PV]);tot=1}
  function lache(){if(!PV)return;PV.classList.remove("rx-vnew");if(OLDR){if(PV._st2==null)PV.removeAttribute("style");else PV.setAttribute("style",PV._st2)}var P=PV;if(VOLD){VOLD.style.setProperty("z-index","1","important");P.classList.add("rx-vdess");setTimeout(function(){P.classList.remove("rx-vdess")},520)}setTimeout(function(){var k=__rxOld.indexOf(P);if(k>=0)__rxOld.splice(k,1)},600)}
  requestAnimationFrame(function(){setTimeout(function(){if(id!==RVA){teteEl.style.opacity="";lache();return}CIBLE=v;CIBLEt=Date.now();if(!tot&&TC[v]&&!QON){teteEl._h=TC[v];teteEl.innerHTML=TC[v]}if(PV&&!PV._vp){PV._vp=1;setTimeout(function(){PV._vp=null},0)}/* page déjà prête : vue-prete ne la recache pas */aller(v);R.classList.remove("rx-pan");
    if(PV){lache();return}
    /* page jamais ouverte : on attend qu'elle soit dessinée (vue-prete la garde cachée le temps des retouches), puis fondu croisé */
    var NV=$("section.view:not([hidden]):not(.rx-vold)"),t0=Date.now();teteEl.style.opacity="0";if(NV)NV.style.opacity="0";
    var tp=0,ok=0;(function pret(){if(id!==RVA){teteEl.style.opacity="";if(NV)NV.style.opacity="";return}var tn=performance.now();ok=tp&&tn-tp<34?ok+1:0;tp=tn;
      if(Date.now()-t0<550&&((NV&&NV.classList.contains("vp-att"))||ok<2)){requestAnimationFrame(pret);return}
      teteEl.style.opacity="";if(NV)NV.style.opacity="";O.delay=50;O.duration=380;entre([teteEl,NV]);if(SUITE)SUITE()})()},0)});
  setTimeout(function rz2(){if(id!==RVA){RANIM=0;return}if(courant()!==v&&Date.now()-t1<1200){setTimeout(rz2,30);return}RANIM=0;prepPlus();roueEl.classList.add("rx-gl");roueEl.style.setProperty("--dx","0px");majRoue();
    requestAnimationFrame(function(){requestAnimationFrame(function(){if(id===RVA)roueEl.classList.remove("rx-gl")})})},360)}
(function(){var x0=null,y0=0,dx=0,pris=false,cr=0,pts=[];
  function cran(){var c=Math.round(-dx/PAS);if(c!==cr){cr=c;vibre()}}
  function ax(t){return CO?t.clientY:t.clientX}function ay(t){return CO?t.clientX:t.clientY}
  function deb(e){chFin();var t=e.touches[0];x0=ax(t);y0=ay(t);dx=0;pris=false;cr=0;pts=[[ax(t),performance.now()]]}
  function mv(e){if(x0==null)return;var t=e.touches[0];dx=ax(t)-x0;if(!pris&&Math.abs(dx)>8&&Math.abs(dx)>Math.abs(ay(t)-y0))pris=true;
    if(pris){RVA++;pts.push([ax(t),performance.now()]);if(pts.length>5)pts.shift();var m=4*PAS,x=Math.abs(dx)>m?Math.sign(dx)*(m+(Math.abs(dx)-m)*.3):dx;roueDx(x,false);stPose(x);cran()}}
  function fin(){if(x0==null)return;var xt=x0;x0=null;if(!pris){if(VTd){VTd=0;var B=$$(".rx-m:not(.rx-cp)",roueEl).filter(function(b){var q=b.getBoundingClientRect();return CO?xt>=q.top&&xt<=q.bottom:xt>=q.left&&xt<=q.right})[0];if(B)roueVa(+B.dataset.k)}return}VTd=0;roueEl._stop=Date.now();
    var a=pts[0],b=pts[pts.length-1],vx=b&&a&&b[1]>a[1]?(b[0]-a[0])/(b[1]-a[1]):0;/* px/ms : l'élan ajoute ~60 ms de course (comme la maquette : un glissé de 2 menus = 2 menus) */
    var c=Math.round(-(dx+vx*60)/PAS);c=Math.max(-4,Math.min(4,c));var m4=4*PAS;RDX=Math.abs(dx)>m4?Math.sign(dx)*(m4+(Math.abs(dx)-m4)*.3):dx;RVEL=vx;roueVa(c)}
  roueEl.addEventListener("touchstart",deb,{passive:true});roueEl.addEventListener("touchmove",mv,{passive:true});
  roueEl.addEventListener("touchend",fin);roueEl.addEventListener("touchcancel",fin);
  /* 24/12 pendant le fondu d'une page, le navigateur envoie les touchers à <html> : la roue et le + les reprennent d'après la place
     du doigt (avant : la roue ne répondait pas pendant ~1 s juste après un changement de menu) */
  var VTd=0,VTp=0;
  d.addEventListener("touchstart",function(e){if(e.target!==R||!R.classList.contains("rx-vt"))return;var t=e.touches[0],r=roueEl.getBoundingClientRect(),q=plus.getBoundingClientRect();
    if(t.clientY>=r.top&&t.clientY<=r.bottom&&(!CO||t.clientX>=r.left&&t.clientX<=r.right)){VTd=1;deb(e)}else if(t.clientX>=q.left&&t.clientX<=q.right&&t.clientY>=q.top&&t.clientY<=q.bottom)VTp=1},{passive:true});
  d.addEventListener("touchmove",function(e){if(VTd)mv(e)},{passive:true});
  d.addEventListener("touchend",function(e){if(VTd)fin();if(VTp){VTp=0;plus.click()}});d.addEventListener("touchcancel",function(){if(VTd)fin();VTp=0})})();

/* ---------- la carte de l'essentiel + les onglets, lus dans la tête d'origine (rf.js) de la page ---------- */
function vue(v){return $("#v-"+v)}
function tete0(v){var V=vue(v);return V?$(".rfpgh",V):null}
function lireTete(v){if(v===HORS&&hp())return lireFen(v);var T=tete0(v);if(!T)return null;
  var h1=txt($(".rft h1",T)),sm=txt($(".rft small",T)),hero=$(".rfhero",T),seg=$$(".rfseg>button",T),add=$('[data-rfg="add"]',T),ret=$('[data-rfg="orig"]',T),qs=$(".rf-qs input",T);
  var TOP={"Devis":1,"Chantiers":1,"Factures":1,"Clients":1,"Dépenses":1,"Produits":1,"Achats":1,"Prise de cotes":1,"Réseaux sociaux":1,"Pré-devis":1,"Mes plans":1,"Équipe":1,"Véhicules":1};
  var o={titre:h1||NOM[v]||"",det:sm,k:"",n:"",u:"",s:"",more:"",go:!!(hero&&hero.matches(".rf-hgo")),tabs:[],add:!!add,ret:!!ret&&!!h1&&!TOP[h1],q:qs?qs.getAttribute("placeholder")||"Chercher":"",qm:!!(T&&$('[data-rfg="qmic"]',T)),
    m:$$('[data-rfg^="m:"]',T).map(function(b){return {g:b.dataset.rfg,dis:b.disabled,l:b.getAttribute("aria-label")||""}})};
  /* boutons du haut de la tête d'origine (fiche chantier : « Tous les chantiers », Scanner…) : rien ne se perd */
  var h1e=$(".rft h1",T);o.rg="";o.x=[];
  $$(".rft [data-rfg]",T).forEach(function(b){var g=b.dataset.rfg;if(g==="orig"||g==="add"||g==="qmic"||/^m:/.test(g)||b.closest(".rfseg"))return;
    if(!o.rg&&h1e&&(b.compareDocumentPosition(h1e)&4))o.rg=g;else{var sv=$("svg",b);o.x.push({g:g,l:b.getAttribute("aria-label")||txt(b),svg:sv?sv.outerHTML:""})}});
  if(o.rg)o.ret=true;
  /* flèches de mois posées dans la carte d'origine (Planning du chantier : Mois d'avant / d'après) */
  $$('.rf-mof[data-rfg]',T).forEach(function(b){var l=b.getAttribute("aria-label")||"";o.m.push({g:b.dataset.rfg,dis:b.disabled,l:l,av:/avant|préc/i.test(l)})});
  o.hg=hero&&hero.dataset.rfg||"";var mo=hero&&$(".rfmore[data-rfg]",T);o.mg=mo&&mo!==hero?mo.dataset.rfg:"";
  if(hero){var kk=$(".rfh-k",hero);if(kk&&$(".rf-mof",kk)){kk=kk.cloneNode(true);$$(".rf-mof",kk).forEach(function(x){x.parentNode.removeChild(x)})}o.k=txt(kk);var nn=$(".rfh-n",hero);if(nn){var em=$("em",nn);o.u=txt(em);var c=nn.cloneNode(true);$$("em",c).forEach(function(x){x.remove()});o.n=txt(c)}o.s=txt($(".rf-s",hero));o.more=txt($(".rfmore",hero))}if(o.mg)o.more=txt(mo);
  if(!hero){var mt=$(".rf-mt",T);if(mt){var mp=txt(mt).split(" · ");if(mp.length>1&&/^\d/.test(mp[mp.length-1])){o.n=mp.pop();o.k=mp.join(" · ")}else o.n=mp[0]}}/* page sans chiffre (Prise de cotes, Réseaux) : sa phrase passe en grand */
  seg.forEach(function(b,i){var em=$("em",b),c=b.cloneNode(true);$$("em",c).forEach(function(x){x.remove()});
    o.tabs.push({i:i,g:b.dataset.rfg,l:txt(c),n:txt(em),r:!!(em&&em.classList.contains("rf-r")),on:b.classList.contains("rf-on")})});
  return o}
function proxy(v,g){var T=tete0(v);if(!T)return false;var b=$('[data-rfg="'+g+'"]',T);if(!b)return false;b.click();return true}
function teteHTML(v,o){
  if(!o)return '<div class="rx-cd rx-cd0"><div class="rx-bd"><b>'+esc(NOM[v]||"")+"</b></div></div>";
  var det=o.det||(o.tabs.filter(function(t){return t.on})[0]||{}).l||"";
  var h='<div class="rx-cd'+(o.go?" rx-go":"")+'"><div class="rx-bd">'+(o.ret?'<button type="button" class="rx-rt" data-rxg="'+esc(o.rg||"orig")+'" aria-label="Retour">'+ic("ret",1.8)+"</button>":"")+
   "<b>"+esc(o.titre)+"</b>"+(det?'<span> · '+esc(det)+"</span>":"")+'<span class="rx-sp"></span>'+
   o.x.map(function(x){return '<button type="button" class="rx-mo rx-xb" data-rxg="'+esc(x.g)+'" aria-label="'+esc(x.l)+'">'+x.svg+"</button>"}).join("")+
   o.m.map(function(m){return '<button type="button" class="rx-mo" data-rxg="'+esc(m.g)+'"'+(m.dis?" disabled":"")+' aria-label="'+esc(m.l)+'">'+ic(m.g==="m:-1"||m.av?"ret":"chev",1.8)+"</button>"}).join("")+
   '<button type="button" class="rx-ag" data-rx="agrandir" aria-label="Agrandir">'+ic("agr",1.7)+"</button></div>";
  h+='<div class="rx-cb"'+(o.go?' data-rxg="hero" role="button" tabindex="0"':"")+'><div class="rx-g"><small>'+esc(o.k||o.titre)+'</small><div class="rx-n'+(String(o.n||"").length>13?" rx-nl":"")+'">'+esc(o.n||"")+(o.u?"<em> "+esc(o.u)+"</em>":"")+'</div></div>'+
   (o.s||o.more?'<div class="rx-dr"><small>'+esc(o.s)+"</small>"+(o.more?(o.mg?'<span class="rx-more" data-rxg="'+esc(o.mg)+'" role="button" tabindex="0">':"<span>")+esc(o.more)+"</span>":"")+"</div>":"")+"</div></div>";
  if(o.tabs.length)h+='<div class="rx-tabs rx-n'+o.tabs.length+'" role="tablist">'+o.tabs.map(function(t,i){return '<button type="button" role="tab" class="rx-t'+(t.on?" on":"")+'" data-rxg="'+esc(t.g)+'" aria-selected="'+t.on+'" style="--i:'+i+'">'+esc(t.l)+(t.n?' <em'+(t.r?' class="r"':"")+">"+esc(t.n)+"</em>":"")+"</button>"}).join("")+"</div>";
  if(o.q)h+='<label class="rx-q">'+ic("loupe",1.7)+'<input type="search" data-rxq="1" autocomplete="off" enterkeyhint="search" placeholder="'+esc(o.q)+'" aria-label="'+esc(o.q)+'">'+(o.qm?'<button type="button" class="rx-qm" data-rxg="qmic" aria-label="Dicter">'+ic("mic",1.6)+"</button>":"")+"</label>";
  return h}
var teteEl=$(".rx-tete",rx);
function majTete(){if(CH)return;var v=courant(),h;
  if(QON&&QI.value.trim()){h=qHTML();if(teteEl._h!==h){teteEl._h=h;teteEl.innerHTML=h}R.classList.add("rx-qv");var fq=$(".rx-fl",teteEl);if(fq){var sx=$("#sx.on"),bt=sx?innerHeight-sx.offsetHeight:plus.getBoundingClientRect().top;fq.style.maxHeight=Math.max(124,Math.round(bt-14-fq.getBoundingClientRect().top))+"px"}hauteur();return}
  R.classList.remove("rx-qv");
  if(v==="accueil")h=TAB?accueilTab():accueilHTML();
  else if(v==="planning")h=planningHTML();
  else{h=teteHTML(v,lireTete(v));if(v===HORS&&hp())h+=fenLignes()}
  if(!QON)TC[v]=h;
  var VV=$("section.view:not([hidden]):not(.rx-vold)");if(VV){VV._rxvu=1;try{var vq=place(VV,VV.getBoundingClientRect());if(vq&&vq.width){VV._rxl=vq.left;VV._rxw=vq.width}}catch(_){}}
  if(teteEl._h!==h){var q=$("[data-rxq]",teteEl),qv=q?q.value:"",qf=q&&d.activeElement===q;teteEl._h=h;teteEl.innerHTML=h;
    var q2=$("[data-rxq]",teteEl);if(q2&&qv){q2.value=qv}if(q2&&qf)q2.focus()}
  /* Accueil : les lignes « À faire » s'arrêtent au-dessus du + (iPhone SE : moins de lignes, « Tout voir » montre le reste) */
  if(v==="accueil"&&!TAB){var Ls=$$(".rx-l[data-rxaf]",teteEl),dl=Ls[Ls.length-1],pt=plus.getBoundingClientRect().top;
    if(dl&&AFN>1&&dl.getBoundingClientRect().bottom>pt-10){AFN--;teteEl._h="";faire2();return}}
  if(v==="accueil"&&TAB)courbe();
  var fl=$(".rx-fl",teteEl);if(fl){var mh=Math.max(124,Math.round(plus.getBoundingClientRect().top-14-fl.getBoundingClientRect().top))+"px";if(fl.style.maxHeight!==mh)fl.style.maxHeight=mh}
  hauteur()}
var AFN=4,TCw=innerWidth;addEventListener("resize",function(){AFN=4;/* la barre de Safari qui bouge change la hauteur : les cartes prêtes restent bonnes */if(innerWidth!==TCw){TCw=innerWidth;TC={};TG={}}});
/* 24/12 la carte des pages voisines est préparée d'avance (au repos, jamais pendant un geste) : en changeant de menu,
   la nouvelle carte est là tout de suite, puis se met à jour si besoin */
var TC={};function carteDe(v){try{if(v==="accueil")return TAB?accueilTab():accueilHTML();if(v==="planning")return planningHTML();var o=lireTete(v);return o?teteHTML(v,o):null}catch(e){return null}}
function prepVoisins(){var L=liste(),n=L.length,cur=courant(),i=-1;L.forEach(function(p,k){if(p[0]===cur)i=k});if(i<0)return;
  var Q=[1,-1,2,-2].map(function(k){return L[((i+k)%n+n)%n][0]}).filter(function(v){return v!==cur});
  (function un(){if(!Q.length||R.classList.contains("rx-pg")||RANIM)return;var v=Q.shift(),acc=ACC_C,h=carteDe(v);ACC_C=acc;if(h)TC[v]=h;
    (window.requestIdleCallback||function(f){setTimeout(f,60)})(un,{timeout:600})})()}
var tPV=0;function prepPlus(){clearTimeout(tPV);tPV=setTimeout(function(){(window.requestIdleCallback||function(f){setTimeout(f,30)})(prepVoisins,{timeout:1500})},700)}
/* la recherche de la carte tape dans la recherche d'origine de la page (mêmes résultats qu'avant) */
rx.addEventListener("input",function(e){var q=e.target.closest("[data-rxq]");if(!q)return;var T=tete0(courant()),o=T&&$(".rf-qs input",T);if(!o)return;o.value=q.value;o.dispatchEvent(new Event("input",{bubbles:true}))});

/* ---------- Accueil (maquette : jour + bande de 5 jours, heures du jour, le moment, À faire) ---------- */
var JL=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],JC=["D","L","M","M","J","V","S"],MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function p2(n){return (n<10?"0":"")+n}
function iso(x){return x.getFullYear()+"-"+p2(x.getMonth()+1)+"-"+p2(x.getDate())}
function auj(){var j=A.AUJ();return new Date(j.getFullYear(),j.getMonth(),j.getDate(),12)}
function plusJ(x,n){var y=new Date(x);y.setDate(y.getDate()+n);return y}
function evs(k){try{return (A.evs(k)||[]).slice().sort(function(a,b){return A.hm(a.s)-A.hm(b.s)})}catch(e){return []}}
function hh(s){return String(s||"").replace(/^0(\d)/,"$1")}
function cap(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1)}
var SELJ=0,SELE=null;/* jour choisi (écart à aujourd'hui) ; rendez-vous choisi */
function estCh(e){return /^(run|plan|done|st)$/.test(e.k)}
function icEv(e){if(estCh(e))return "Chantiers";if(e.k==="visit")return "pers";if(e.k==="liv")return "Véhicules";if(e.k==="pc")return "tel";if(e.k==="ent")return "cle";if(e.k==="devis")return "Devis";return "horl"}
function nowMin(){try{return A.nowMin()}catch(e){var t=new Date();return t.getHours()*60+t.getMinutes()}}
function dans(e){var m=A.hm(e.s)-nowMin();if(m<=0)return A.hm(e.e||e.s)>nowMin()?"en cours":"";if(m<60)return "dans "+m+" min";var h=Math.floor(m/60),r=m%60;return "dans "+h+" h"+(r?" "+p2(r):"")}
var I_EUR=function(n){return (Math.round((n||0)*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0]/g,"\u00a0")+"\u00a0€"};
/* À faire = les mêmes choses que l'Accueil actuel (rf.js), avec les mêmes actions */
function choses(){var D=A.donnees(),L=[];
  try{(F.fa()||[]).forEach(function(f){if((f.st==="attente"||f.st==="apayer")&&f.rel){var v=0;try{v=X.cf.ftot(f).ttc}catch(e){}
    L.push({ic:"rel",v1:"Relancer",v2:"la facture",s:F.nomCli(f.cli)+(f.env?" · envoyée "+f.env:""),m:I_EUR(v),e:"en retard ›",r:1,go:{accv:"factures"}})}})}catch(e){}
  try{(window.PCCH&&PCCH.pasPrevenus?PCCH.pasPrevenus():[]).forEach(function(x){var n=x.qui.length;
    L.push({ic:"env",v1:"Prévenir",v2:x.n,s:(n>2?x.qui.slice(0,2).join(", ")+" +"+(n-2):x.qui.join(" et "))+" · pas prévenu"+(n>1?"s":""),m:n>1?String(n):"",e:"à prévenir",go:{prev:x.id}})})}catch(e){}
  var TI={predevis:["eclair","Valider","le pré-devis","les pré-devis","à valider"],facture:["eur","Envoyer","la facture","les factures","à envoyer"],fournisseur:["Achats","Regarder","le prix fournisseur","les prix fournisseurs","a changé"],
    depense:["Dépenses","Ranger","la dépense","les dépenses","à ranger"],entretien:["cle","Prévoir","l’entretien","les entretiens","à prévoir"],attente:["bulle","Suivre","la demande","les demandes","à suivre"]};
  (F.aFaire(D)||[]).filter(function(x){return x[4]!=="suivre"}).forEach(function(x){var T=TI[x[1]],n=x[0]||1;
    L.push({ic:T?T[0]:"chev",v1:T?T[1]:String(x[2]||""),v2:T?(n>1?n+" "+T[3]:T[2]):String(x[3]||""),s:x[6]||"",m:n>1?String(n):"",e:T?T[4]:"",go:{accv:x[5]||"devis"}})});
  return L}
function accueilHTML(){var t=auj(),k0=iso(t),j=plusJ(t,SELJ),kj=iso(j),L=evs(kj);
  var h='<div class="rx-cd rx-jr"><div class="rx-bd"><b>'+esc(cap(JL[j.getDay()]))+" "+j.getDate()+'</b><span> · '+esc(cap(MO[j.getMonth()]))+" "+j.getFullYear()+'</span><span class="rx-sp"></span>'+'</div><div class="rx-5j">';
  for(var i=-2;i<=2;i++){var x=plusJ(j,i),k=iso(x),E=evs(k),on=i===0,pas=k<k0;
    h+='<button type="button" class="rx-j'+(on?" on":"")+(pas?" pas":"")+(k===k0?" auj":"")+'" data-rxj="'+(SELJ+i)+'" aria-label="'+esc(JL[x.getDay()]+" "+x.getDate())+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b>"+(E.length?"<i></i>":"<i class=\"v\"></i>")+"</button>"}
  h+="</div></div>";
  /* les heures du jour : la passée en gris, la prochaine en couleur */
  var n=nowMin(),cur=-1;L.forEach(function(e,i){if(cur<0&&kj===k0&&A.hm(e.e||e.s)>n)cur=i});if(cur<0&&L.length)cur=kj===k0?-1:0;
  var sel=SELE!=null&&L[SELE]?SELE:(cur>=0?cur:L.length-1);
  if(L.length){h+='<div class="rx-hrs rx-n'+Math.min(L.length,4)+'">'+L.slice(Math.max(0,Math.min(sel-1,L.length-4)),Math.max(0,Math.min(sel-1,L.length-4))+4).map(function(e){var i=L.indexOf(e),fait=kj===k0&&A.hm(e.e||e.s)<=n;
      return '<button type="button" class="rx-hr'+(i===sel?" on":"")+(fait?" fait":"")+'" data-rxe="'+i+'" aria-label="'+esc(hh(e.s)+" "+e.t)+'">'+ic(fait?"ok":icEv(e),1.5)+"<span>"+esc(hh(e.s).replace(/^(\d+):00$/,"$1:00"))+"</span></button>"}).join("")+"</div>";
    var e=L[sel],lieu="";try{lieu=A.lieu(e)||""}catch(_){}
    var quand=kj===k0?dans(e):"";
    h+='<div class="rx-cd rx-mom"><span class="rx-ic">'+ic(icEv(e),1.5)+'</span><div class="rx-mx"><small>'+esc(lieu||e.w||hh(e.s)+(e.e?" – "+hh(e.e):""))+"</small><b>"+esc(e.t)+(quand?' <em>· '+esc(quand)+"</em>":"")+"</b></div>"+
      (lieu?'<button type="button" class="rx-ya" data-rxya="'+esc(lieu)+'" aria-label="Y aller : '+esc(lieu)+'">'+ic("nav",1.6)+"</button>":"")+"</div>"}
  else h+='<div class="rx-cd rx-mom rx-lib"><span class="rx-ic">'+ic("horl",1.5)+'</span><div class="rx-mx"><small>'+esc(kj===k0?"Aujourd’hui":cap(JL[j.getDay()])+" "+j.getDate())+"</small><b>Journée libre</b></div></div>";
  var C=choses();
  h+='<div class="rx-cd rx-af"><div class="rx-bd rx-bd2"><b>À faire</b><span> · '+C.length+'</span><span class="rx-sp"></span>'+(C.length>4?'<button type="button" class="rx-tv" data-rx="toutvoir">Tout voir ›</button>':"")+"</div>";
  if(!C.length)h+='<div class="rx-l rx-vide"><span class="rx-li">'+ic("ok",1.6)+'</span><div class="rx-lx"><b>Tout est à jour</b><small>Rien à faire de plus aujourd’hui</small></div></div>';
  C.slice(0,AFN).forEach(function(c,i){h+='<button type="button" class="rx-l" data-rxaf="'+i+'" style="--i:'+i+'"><span class="rx-li'+(i===0&&c.r?" dk":"")+'">'+ic(c.ic,1.5)+'</span><div class="rx-lx"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+"</b><small>"+esc(c.s)+'</small></div><div class="rx-lr"><b>'+esc(c.m)+'</b><small'+(c.r?' class="r"':"")+">"+esc(c.e)+"</small></div></button>"});
  h+="</div>";ACC_C=C;return h}
var ACC_C=[];
/* ---------- 24/12 Accueil iPad et PC (validé par Cyril le 24/12 : « Top », « Ok pour moi ») ----------
   Mêmes blocs couché et debout : Aujourd'hui (date + jours + bande des heures), le rendez-vous (selon le moment : prochain / en cours / fini),
   À faire, Chiffre d'affaires (courbe de l'année, doigt = le mois), Demain. Couché : menus en colonne à gauche. PC (≥ 1300 px, couché) :
   la même page agrandie, semaine entière. Vraies données de l'Espace (planning, À faire, factures). Le téléphone ne change pas. */
var TAB=false,CO=false,PCZ=false;
function modeTab(){var w=innerWidth,h=innerHeight,t=w>=740&&h>=600,c=t&&w>h,p=c&&w>=1300;
  TAB=t;CO=c;PCZ=p;R.classList.toggle("rx-tab",t);R.classList.toggle("rx-co",c);R.classList.toggle("rx-dbt",t&&!c);R.classList.toggle("rx-pcz",p);
  PAS=c?88:t?102:73.3;R.style.setProperty("--rx-pas",PAS+"px");
  var z=p?Math.min(w/1180,h/820):1;R.style.setProperty("--rx-z",String(Math.round(z*1000)/1000))}
var MODE0="";modeTab();MODE0=TAB+"/"+CO+"/"+PCZ;
addEventListener("resize",function(){modeTab();var m=TAB+"/"+CO+"/"+PCZ;if(m!==MODE0){MODE0=m;teteEl._h="";roueDx(0,true);majTete()}else if(TAB)courbe()});
function dur(e){var m=A.hm(e.e||e.s)-A.hm(e.s);if(!(m>0))return "";if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return h+" h"+(r?" "+p2(r):"")}
function objet(e,lieu){var w=String(e.w||"").split(" · ").filter(function(x){return x&&x!==lieu});return cap(w.join(" · "))}
function telDe(e){try{var x=e.x||{},C=X.CH||{},c=null;Object.keys(C).forEach(function(k){var y=C[k];if(!c&&y&&(y.id===x.ch||y.n===e.t))c=y});var t=x.tel||(c&&c.tel)||"";
  if(!t&&c&&X.DOS){var D=[].concat(X.DOS||[]).filter(function(o){return o&&(o.id===c.dos||o.contact===c.dos)})[0];t=D&&(D.tel||D.phone)||""}return String(t||"")}catch(_){return ""}}
var T_EUR=function(n){var s=(Math.round((n||0)*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0]/g,"\u00a0"),i=s.lastIndexOf(",");return [s.slice(0,i),s.slice(i)+"\u00a0€"]};
/* chiffre d'affaires (Cyril 24/12 : vraies données, jamais d'exemple) : factures PAYÉES de l'année, mois par mois (HT, avoirs déduits),
   comparées à l'année d'avant et au mois d'avant ; moyenne = total / mois écoulés ; À encaisser = factures envoyées pas encore payées.
   Vrai compte = factures du serveur (PCV.factures) ; compte de démonstration = ses factures de démonstration (les mêmes que la page Factures). */
function dateFa(f,paye){var s=paye?(f.paye||f.paid_at||f.date||f.env):(f.date||f.env||f.cree)||"";s=String(s||"");var m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3],12);
  m=s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(!m)return null;var t=auj(),y=m[3]?(+m[3]<100?2000+(+m[3]):+m[3]):t.getFullYear(),x=new Date(y,+m[2]-1,+m[1],12);if(!m[3]&&x>t)x.setFullYear(y-1);return x}
function caData(){var t=auj(),y=t.getFullYear(),M=[0,0,0,0,0,0,0,0,0,0,0,0],P=[0,0,0,0,0,0,0,0,0,0,0,0],enc=0,np=0,ht=function(f){try{return X.cf.ftot(f).ht}catch(e){return +f.ht||0}};
  var V=window.PCV&&PCV.factures,L=V||(window.PCSANSDEMO?null:(F.fa?F.fa():[]));
  if(!L)return {charge:true,y:y};
  L.forEach(function(f){var h=V?(+f.ht||0)*(f.type==="avoir"?-1:1):ht(f),paye=V?f.statut==="paid":f.st==="payee";
    if(V?(f.statut==="sent"||f.statut==="partial"):f.st==="attente")enc+=h;if(!paye)return;var dx=dateFa(f,true);if(!dx)return;
    if(dx.getFullYear()===y){M[dx.getMonth()]+=h;np++}else if(dx.getFullYear()===y-1)P[dx.getMonth()]+=h});
  var c=t.getMonth(),an=M.slice(0,c+1).reduce(function(a,b){return a+b},0),pr=P.slice(0,c+1).reduce(function(a,b){return a+b},0);
  return {M:M,c:c,y:y,np:np,an:an,ev:pr>0?Math.round((an-pr)/pr*100):null,em:c&&M[c-1]>0?Math.round((M[c]-M[c-1])/M[c-1]*100):null,moy:an/(c+1-Math.max(0,M.slice(0,c+1).findIndex(function(v){return v!==0}))),enc:enc}}
var CAM=null,CAS=null;/* mois montré au doigt sur la courbe ; derniers chiffres dessinés */
function fl(v){return v==null?"":'<b class="rx-up'+(v<0?" bas":"")+'">'+(v<0?"↘ ":"↗ +")+Math.abs(v)+" %</b>"}
/* la courbe est dessinée à la vraie taille de sa place (rien d'étiré : même trait, même point, sur iPad comme sur PC) */
function courbe(){var z=$(".rx-Tcz",teteEl),S=CAS;if(!z||!S||S.charge)return;var r=z.getBoundingClientRect(),zz=PCZ?(+getComputedStyle(R).getPropertyValue("--rx-z")||1):1,w=Math.round(r.width/zz),h=Math.round(r.height/zz);if(w<20||h<20)return;
  var k0=w+"x"+h+"|"+S.M.join(",")+"|"+CAM;if(z._k===k0)return;z._k=k0;
  var m=CAM!=null?CAM:S.c,V=S.M.slice(0,S.c+1),mx=Math.max.apply(null,V.concat([1])),mn=Math.min.apply(null,V);mn=Math.max(0,mn-(mx-mn)*.6);
  var px=6,top=7,bas=h-3,xy=V.map(function(v,k){return [px+k*(w-2*px)/11,bas-(v-mn)/Math.max(1,mx-mn)*(bas-top)]}),d=xy.map(function(p,k){return (k?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)}).join(" "),pt=xy[m]||xy[xy.length-1],L=xy[xy.length-1];
  z.innerHTML='<svg class="rx-cv" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+" "+h+'" aria-hidden="true"><defs><linearGradient id="rxcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--rx-ac)" stop-opacity=".22"/><stop offset="1" stop-color="var(--rx-ac)" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+d+" L"+L[0].toFixed(1)+" "+h+" L"+px+" "+h+' Z" fill="url(#rxcg)"/><path d="'+d+'" fill="none" stroke="var(--rx-ac)" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>'+
    (CAM!=null?'<path d="M'+pt[0].toFixed(1)+" 0 L"+pt[0].toFixed(1)+" "+h+'" stroke="var(--rx-ac)" stroke-width="1" opacity=".35"/>':"")+
    '<circle cx="'+pt[0].toFixed(1)+'" cy="'+pt[1].toFixed(1)+'" r="5" fill="var(--rx-ac)" stroke="var(--rx-cd)" stroke-width="2.5"/></svg>'}
function caHTML(){var S=caData();CAS=S;
  var hd='<div class="rx-cd rx-Tca" style="grid-area:ca"><button type="button" class="rx-bd rx-bdg" data-rxv2="factures"><b>Chiffre d’affaires</b><span> · '+S.y+'</span><span class="rx-sp"></span>'+ic("chev",1.8)+"</button>";
  if(S.charge||!S.np)return hd+'<div class="rx-Tcb rx-Tcv"><span class="rx-Tri">'+ic("eur",1.6)+'</span><div class="rx-Trx"><b>'+(S.charge?"Vos factures arrivent":"Aucune facture payée en "+S.y)+"</b><span>"+(S.charge?"Le chiffre d’affaires s’affiche dès qu’elles sont là":S.enc>0?"À encaisser : "+esc(T_EUR(S.enc)[0].replace(/,\d+$/,""))+"\u00a0€":"Il se remplit tout seul à chaque facture payée")+"</span></div></div></div>";
  var m=CAM!=null?CAM:S.c,e=T_EUR(S.an),em=T_EUR(S.M[m]);
  return hd+'<div class="rx-Tcb"><div class="rx-Tcg">'+
    '<div class="rx-Tct"><div class="rx-Tam">'+esc(e[0])+"<span>"+esc(e[1])+"</span></div>"+(S.ev!=null?'<div class="rx-Tcm">'+fl(S.ev)+" vs "+(S.y-1)+"</div>":"")+"</div>"+
    '<div class="rx-Tcm rx-Tmo">'+esc(cap(MO[m]))+' · <span>'+esc(em[0]+em[1])+"</span> "+(m===S.c&&S.em!=null?fl(S.em)+" vs "+esc(MO[(S.c+11)%12]):"")+"</div>"+
    '<div class="rx-Tcz" data-rxcv="'+(S.c+1)+'"></div><div class="rx-Tlg"><span>Janvier</span><span>Mois par mois</span><span class="on">'+esc(cap(MO[S.c]))+"</span></div></div>"+
    '<div class="rx-Tcs"><small>Moyenne</small><b>'+esc(T_EUR(S.moy)[0].replace(/,\d+$/,""))+"\u00a0€ / mois</b><small>À encaisser</small><b>"+esc(T_EUR(S.enc)[0].replace(/,\d+$/,""))+"\u00a0€</b></div></div></div>"}
function rdvHTML(t,k0,kj,L){var n=nowMin(),auj0=kj===k0,e=null,st="avant";
  if(SELE!=null&&L[SELE]){e=L[SELE];st=auj0&&A.hm(e.s)<=n&&A.hm(e.e||e.s)>n?"pendant":auj0&&A.hm(e.e||e.s)<=n?"fait":"avant"}
  else if(auj0){L.forEach(function(x){if(!e&&A.hm(x.s)<=n&&A.hm(x.e||x.s)>n){e=x;st="pendant"}});if(!e)L.forEach(function(x){if(!e&&A.hm(x.s)>n){e=x;st="avant"}});if(!e&&L.length)st="soir"}
  else if(L.length)e=L[0];
  var hd,rt="",body;
  if(!e){var fini=st==="soir";hd=fini?"Fini pour aujourd’hui":auj0?"Aujourd’hui":cap(JL[plusJ(t,SELJ).getDay()]);
    body='<div class="rx-Trb rx-Trc"><span class="rx-Tri">'+(fini?ic("ok",1.6):ic("horl",1.6))+'</span><div class="rx-Trx"><b>'+(fini?"Journée terminée":"Journée libre")+"</b><span>"+(fini?L.length+" rendez-vous fait"+(L.length>1?"s":"")+" aujourd’hui":"Rien de prévu ce jour-là")+"</span></div></div>";
    return '<div class="rx-cd rx-Trv" style="grid-area:rv"><div class="rx-bd"><b>'+esc(hd)+'</b><span class="rx-sp"></span></div>'+body+"</div>"}
  var lieu="";try{lieu=A.lieu(e)||""}catch(_){}var ob=objet(e,lieu),du=dur(e),tel=st==="pendant"?telDe(e):"";
  if(st==="pendant"){hd='En cours<span> · finit à '+esc(hh(e.e||e.s))+"</span>";var r=A.hm(e.e||e.s)-n;rt="encore "+(r<60?r+" min":Math.floor(r/60)+" h"+(r%60?" "+p2(r%60):""))}
  else{hd=(auj0&&st==="avant"?(CO?"Prochain rendez-vous":"Rendez-vous"):"Rendez-vous")+'<span> · '+esc(hh(e.s))+"</span>";rt=auj0&&st==="avant"?dans(e):""}
  var bt=tel?'<a class="rx-Tya" href="tel:'+esc(tel.replace(/[^\d+]/g,""))+'">'+ic("tel",1.6)+"<span>Appeler</span></a>":lieu?'<button type="button" class="rx-Tya" data-rxya="'+esc(lieu)+'">'+ic("nav",1.6)+"<span>Y aller</span></button>":"";
  body='<div class="rx-Trb"><span class="rx-Tri">'+ic(icEv(e),1.5)+'</span><div class="rx-Trx"><b>'+esc(e.t)+"</b>"+(ob||du?"<span>"+esc([ob,du].filter(Boolean).join(" · "))+"</span>":"")+(lieu?"<small>"+esc(lieu)+"</small>":"")+"</div>"+(CO?bt:"")+"</div>"+(!CO&&bt?'<div class="rx-Trf">'+bt+"</div>":"");
  return '<div class="rx-cd rx-Trv" style="grid-area:rv"><div class="rx-bd"><b>'+hd+'</b><span class="rx-sp"></span>'+(rt?'<em class="rx-Tor">'+esc(rt)+"</em>":"")+"</div>"+body+"</div>"}
function demainHTML(t){var j=plusJ(t,1),L=evs(iso(j)),e=L[0];
  var h='<div class="rx-cd rx-Tdm" style="grid-area:dm"><button type="button" class="rx-bd rx-bdg" data-rxv2="planning"><b>Demain</b><span> · '+esc(cap(JL[j.getDay()]))+" "+j.getDate()+'</span><span class="rx-sp"></span><span class="rx-Tlk">Planning '+ic("chev",1.8)+"</span></button>";
  if(!e)return h+'<div class="rx-Tdb rx-Trc"><span class="rx-Tri">'+ic("ok",1.6)+'</span><div class="rx-Trx"><b>Rien de prévu demain</b><span>Votre journée est libre</span></div></div></div>';
  var lieu="";try{lieu=A.lieu(e)||""}catch(_){}
  h+='<div class="rx-Tdb">'+L.slice(0,CO?2:2).map(function(x){var li="";try{li=A.lieu(x)||""}catch(_){}return '<div class="rx-Tde"><div class="rx-Tdh"><b>'+esc(hh(x.s))+"</b>"+(x.e?"<small>"+esc(hh(x.e))+"</small>":"")+'</div><span class="rx-Tdi">'+ic(icEv(x),1.5)+'</span><div class="rx-Trx"><b>'+esc(x.t)+"</b><span>"+esc([objet(x,li),li].filter(Boolean).join(" · "))+"</span></div></div>"}).join("")+
    (L.length>2?'<div class="rx-Tdp">+ '+(L.length-2)+" autre"+(L.length>3?"s":"")+" demain</div>":"")+"</div></div>";return h}
function afTabHTML(){var C=choses(),N=4,mo=C.length>N,V=C.slice(0,mo?N:Math.min(N,C.length)),cal=!mo&&V.length<N;
  var h='<div class="rx-cd rx-Taf" style="grid-area:af"><div class="rx-bd"><b>À faire</b><span> · '+C.length+'</span><span class="rx-sp"></span>'+(C.length?'<button type="button" class="rx-tv" data-rx="toutvoir">Tout voir ›</button>':"")+'</div><div class="rx-Tal'+(CO?"":" rx-T22")+'">';
  V.forEach(function(c,i){h+='<button type="button" class="rx-l rx-Tl" data-rxaf="'+i+'" style="--i:'+i+'"><span class="rx-li'+(i===0&&c.r?" dk":"")+'">'+ic(c.ic,1.5)+'</span><div class="rx-lx"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+"</b><small>"+esc(c.s)+"</small>"+(c.m||c.e?'<span class="rx-Tm">'+(c.m?"<b>"+esc(c.m)+"</b>":"")+"<small"+(c.r?' class="r"':"")+">"+esc(c.e)+"</small></span>":"")+"</div></button>"});
  if(cal||!C.length)h+='<div class="rx-l rx-Tl rx-Tok"><span class="rx-li"><i class="rx-ring"></i></span><div class="rx-lx"><b>'+(C.length?"Tout le reste est à jour":"Tout est à jour")+"</b><span>Rien d’autre ne vous attend</span></div></div>";
  h+="</div></div>";ACC_C=C;return h}
function accueilTab(){var t=auj(),k0=iso(t),j=plusJ(t,SELJ),kj=iso(j),L=evs(kj);
  var h='<div class="rx-T"><div class="rx-cd rx-jr rx-Tjr" style="grid-area:jr"><div class="rx-bd"><b>'+esc(cap(JL[j.getDay()]))+" "+j.getDate()+'</b><span> · '+esc(cap(MO[j.getMonth()]))+" "+j.getFullYear()+'</span><span class="rx-sp"></span></div><div class="rx-5j'+(PCZ?" rx-7j":"")+'">';
  var a=-2,b=2;if(PCZ){var dw=(j.getDay()+6)%7;a=-dw;b=6-dw}
  for(var i=a;i<=b;i++){var x=plusJ(j,i),k=iso(x),E=evs(k),on=i===0,pas=k<k0;
    h+='<button type="button" class="rx-j'+(on?" on":"")+(pas?" pas":"")+(k===k0?" auj":"")+'" data-rxj="'+(SELJ+i)+'" aria-label="'+esc(JL[x.getDay()]+" "+x.getDate())+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b>"+(E.length?"<i></i>":"<i class=\"v\"></i>")+"</button>"}
  h+="</div>";
  var n=nowMin(),cur=-1;L.forEach(function(e,i){if(cur<0&&kj===k0&&A.hm(e.e||e.s)>n)cur=i});if(cur<0&&L.length)cur=kj===k0?-1:0;
  var sel=SELE!=null&&L[SELE]?SELE:(cur>=0?cur:L.length-1);
  if(L.length){var s0=Math.max(0,Math.min(sel-1,L.length-4));h+='<div class="rx-hrs rx-n'+Math.min(L.length,4)+'">'+L.slice(s0,s0+4).map(function(e){var i=L.indexOf(e),fait=kj===k0&&A.hm(e.e||e.s)<=n;
      return '<button type="button" class="rx-hr'+(i===sel?" on":"")+(fait?" fait":"")+'" data-rxe="'+i+'" aria-label="'+esc(hh(e.s)+" "+e.t)+'">'+ic(fait?"ok":icEv(e),1.5)+"<span>"+esc(hh(e.s))+"</span></button>"}).join("")+"</div>"}
  else h+='<div class="rx-hrs rx-Tlib"><span>Journée libre</span></div>';
  h+="</div>"+rdvHTML(t,k0,kj,L)+afTabHTML()+caHTML()+demainHTML(t)+"</div>";return h}
/* doigt sur la courbe : le mois touché s'affiche (Cyril 23/12) ; on lâche = retour au mois en cours */
rx.addEventListener("pointerdown",function(e){var z=e.target.closest&&e.target.closest(".rx-Tcz");if(!z)return;var n=+z.dataset.rxcv||12;
  function va(ev){var r=($(".rx-Tcz",teteEl)||z).getBoundingClientRect(),k=Math.round((ev.clientX-r.left)/r.width*11);k=Math.max(0,Math.min(n-1,k));if(k!==CAM){CAM=k;vibre();teteEl._h="";majTete()}}
  function fin(){CAM=null;teteEl._h="";majTete();d.removeEventListener("pointermove",va);d.removeEventListener("pointerup",fin);d.removeEventListener("pointercancel",fin)}
  va(e);d.addEventListener("pointermove",va);d.addEventListener("pointerup",fin);d.addEventListener("pointercancel",fin)});
rx.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-rxv2]");if(b){vibre();roueAller(b.dataset.rxv2)}});
function roueAller(v){var L=liste(),cur=courant(),i=0,k=-1;L.forEach(function(p,j){if(p[0]===cur)i=j;if(p[0]===v)k=j});if(k<0){aller(v);return}var n=L.length,c=((k-i)%n+n)%n;if(c>n/2)c-=n;if(Math.abs(c)<=4)roueVa(c);else changePage(function(){aller(v)})}

function faire(c){var g=c&&c.go;if(!g)return;
  if(g.prev){var n=$("#nb-chantiers");if(n)n.click();setTimeout(function(){if(window.PCCH)PCCH.ouvrir(g.prev,"agenda")},80);return}
  if(g.accv){if(g.accv==="entretiens"){aller("clients");setTimeout(function(){var sg=$('[data-clseg="ent"]');if(sg)sg.click()},80)}else aller(g.accv)}}

/* ---------- Planning : la tête d'origine du Planning (rf.js #rfpl) a sa bande des jours et ses onglets ---------- */
function planningHTML(){var V=vue("planning"),T=V&&$(".rfpgh,#rfplh,.rfpl-h",V);var o=T?lireTete("planning"):null;if(o)return teteHTML("planning",o);
  var seg=V?$$('[data-rfp^="t:"]',V):[],add=V&&$('[data-rfp="add"]',V);
  var t=auj(),L=evs(iso(t));
  var h='<div class="rx-cd"><div class="rx-bd"><b>Planning</b><span> · '+L.length+" aujourd’hui</span><span class=\"rx-sp\"></span><button type=\"button\" class=\"rx-ag\" data-rx=\"agrandir\" aria-label=\"Agrandir\">"+ic("agr",1.7)+"</button></div>";
  var on0=seg.filter(function(b){return b.classList.contains("rf-on")})[0],tb=on0?on0.dataset.rfp.slice(2):"jour";
  /* Mois et Carte montrent déjà les jours (grille, carte) : la bande des 5 jours laisse sa place au contenu */
  /* la bande des 5 jours = celle du Planning d'origine (jours pd:N) : toucher un jour choisit ce jour dans le vrai Planning */
  if(tb!=="mois"&&tb!=="carte"){var DJ=V?$$('[data-rfp^="pd:"]',V):[],io=-1,it=-1;DJ.forEach(function(e,i){if(e.classList.contains("rf-on"))io=i;if(e.classList.contains("rf-tod"))it=i});
    h+='<div class="rx-5j">';
    if(DJ.length){if(io<0)io=it<0?0:it;var a0=Math.max(0,Math.min(DJ.length-5,io-2));DJ.slice(a0,a0+5).forEach(function(e,k){var i=a0+k,wl=$(".rf-wl",e),nb=$("b",e),pts=$$(".rf-pts i",e).length;
      h+='<button type="button" class="rx-j'+(i===io?" on":"")+(i===it?" auj":"")+(it>=0&&i<it?" pas":"")+'" data-rxp="'+esc(e.dataset.rfp)+'"><small>'+esc(txt(wl))+"</small><b>"+esc(txt(nb))+"</b>"+(pts?"<i></i>":"<i class=\"v\"></i>")+"</button>"})}
    else for(var i=-2;i<=2;i++){var x=plusJ(t,i),E=evs(iso(x));h+='<button type="button" class="rx-j'+(i===0?" on auj":"")+(i<0?" pas":"")+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b>"+(E.length?"<i></i>":"<i class=\"v\"></i>")+"</button>"}
    h+="</div>"}
  h+="</div>";
  if(seg.length)h+='<div class="rx-tabs rx-n'+seg.length+'" role="tablist">'+seg.map(function(b,i){var on=b.classList.contains("rf-on");return '<button type="button" role="tab" class="rx-t'+(on?" on":"")+'" data-rxp="'+esc(b.dataset.rfp)+'" aria-selected="'+on+'" style="--i:'+i+'">'+esc(txt(b))+"</button>"}).join("")+"</div>";
  return h}

/* bande des 5 jours : glisser au doigt = jour d'avant / d'après, comme la bande du Planning d'origine (règle du 9/12) */
(function(){var x0=null,y0=0;
  rx.addEventListener("touchstart",function(e){if(!e.target.closest(".rx-5j")){x0=null;return}var t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
  rx.addEventListener("touchend",function(e){if(x0==null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<30||Math.abs(dx)<Math.abs(dy))return;
    if(courant()==="accueil"){var na=Math.max(1,Math.min(3,Math.round(Math.abs(dx)/70)));SELJ+=dx<0?na:-na;SELE=null;vibre();peindre(true);return}
    var V=vue("planning"),DJ=V?$$('[data-rfp^="pd:"]',V):[],io=-1;DJ.forEach(function(b,i){if(b.classList.contains("rf-on"))io=i});if(io<0)return;
    var n=Math.max(1,Math.min(3,Math.round(Math.abs(dx)/70))),j=Math.max(0,Math.min(DJ.length-1,io+(dx<0?n:-n)));if(j===io)return;
    DJ[j].click();vibre();setTimeout(function(){peindre(true)},60)},{passive:true})})();

/* ---------- hauteur de la coque : le contenu de la page commence juste dessous ---------- */
var tRs=0;function recal(){clearTimeout(tRs);tRs=setTimeout(function(){dispatchEvent(new Event("resize"));try{window.RFPG&&RFPG()}catch(e){}},60)}
function hauteur(){var b=rx.getBoundingClientRect().bottom;var px=Math.round(b+10)+"px";if(R.style.getPropertyValue("--rx-h")!==px){R.style.setProperty("--rx-h",px);recal()}}


/* ---------- Mon compte (rond JU) : ambiance + les réglages de l'Espace en lignes ----------
   Les lignes sont lues dans les vrais Réglages (mon-entreprise.js les range en groupes) : toucher une ligne ouvre
   le vrai réglage, tel qu'il marche aujourd'hui ; en le quittant on revient ici, sur la même partie. Rien n'est recopié. */
P.bat="M4 20.5h16M6 20.5V6.2c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2v14.3M14 10h3.8c.7 0 1.2.5 1.2 1.2v9.3M9 8.5h2M9 12h2M9 15.5h2";
P.ecran="M4.5 5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5zM9 20h6M12 17v3";
P.croix="M6.5 6.5l11 11M17.5 6.5l-11 11";
var GR=[["rg-moi","Mon entreprise","bat"],["rg-trav","Mon travail","cle"],["rg-equ","Mon équipe","Équipe"],["rg-aff","Mon affichage","ecran"],["rg-aide","Aide","bulle"]];
var RG=null,MCs=null,MCret=null,mc=null;
/* lecture des Réglages en coulisse : la fenêtre et son voile restent invisibles (styles en ligne, plus forts que ceux de l'Espace) */
function mcl(on){R.classList.toggle("rx-mcl",!!on);["xsheet","xscrim"].forEach(function(id){var e=d.getElementById(id);if(!e)return;if(on){e.style.setProperty("opacity","0","important");e.style.setProperty("pointer-events","none","important");e.style.setProperty("transition","none","important")}else{e.style.removeProperty("opacity");e.style.removeProperty("pointer-events");e.style.removeProperty("transition")}})}
function lireRg(cb){var m=$("#menu");if(!m){cb(RG||{});return}mcl(1);m.click();
  var n=0;(function att(){var ok=$("#x-in #rg-moi")&&$("#x-in #rl-qv");if(!ok&&n++<25){setTimeout(att,60);return}if(n<99){n=99;setTimeout(att,260);return}
    var o={};GR.forEach(function(g){var c=$("#x-in #"+g[0]);o[g[0]]=c?$$(":scope>button",c).filter(function(b){return !b.hidden&&b.id}).map(function(b){var t=$("b",b),sm=$("small",b);return {id:b.id,n:txt(t||b),s:sm?txt(sm):""}}):[]});
    RG=o;try{X.xclose()}catch(e){}setTimeout(function(){mcl(0)},80);cb(o)})()}
/* les réglages sont lus une fois, en silence, quand l'Espace est au repos : Mon compte s'ouvre ensuite tout de suite */
(function pre(n){setTimeout(function(){if(RG)return;if(d.hidden||fenOuverte()||autreFen()||(mc&&mc.classList.contains("on"))||R.classList.contains("rx-vt")){if(n<6)pre(n+1);return}
  var go=function(){if(!RG&&!fenOuverte()&&!autreFen())lireRg(function(){})};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2000});else go()},n?5000:7000)})(0);
function ambCour(){var dk=R.getAttribute("data-theme")==="dark";return dk&&R.classList.contains("rf-inv")?"inv":dk?"nuit":"jour"}
function poseInv(on){R.classList.toggle("rf-inv",!!on);try{on?localStorage.setItem("pc-rf-inv","1"):localStorage.removeItem("pc-rf-inv")}catch(e){}}
function ambiance(k){var dk=R.getAttribute("data-theme")==="dark";if(k==="jour"){poseInv(false);if(dk&&window.pcTheme)pcTheme()}else{if(!dk&&window.pcTheme)pcTheme();poseInv(k==="inv")}vibre();dessineMC()}
function nomCompte(){var s=String(F.salut&&F.salut()||"").replace(/^Bon(jour|soir)\s*/,"").replace(/[!.,]/g,"").trim();return s||"Mon compte"}
function ligneMC(ico,n,sm,attr,gros){return '<button type="button" class="rx-mcln'+(gros?" rx-mcg":"")+'" '+attr+'><span class="rx-mci">'+ic(ico,1.5)+'</span><span class="rx-mct"><b>'+esc(n)+"</b>"+(sm?"<small>"+esc(sm)+"</small>":"")+'</span><span class="rx-mcc">'+ic("chev",1.6)+"</span></button>"}
function dessineMC(){if(!mc)return;var h="",a=ambCour();
  h+='<button type="button" class="rx-mcx" data-mc="x" aria-label="Fermer">'+ic("croix",1.6)+"</button>";
  if(!MCs){h+='<div class="rx-mch"><span class="rx-mcju">'+esc(initiales())+'</span><div><b>'+esc(nomCompte())+"</b><small>Mon compte</small></div></div>";
    h+='<div class="rx-mctt">Ambiance</div><div class="rx-mca">'+[["jour","Jour"],["nuit","Nuit"],["inv","Inversé"]].map(function(x){return '<button type="button" class="rx-mcam rx-am-'+x[0]+(a===x[0]?" on":"")+'" data-mca="'+x[0]+'" aria-pressed="'+(a===x[0])+'"><i></i><span>'+x[1]+"</span></button>"}).join("")+"</div>";
    h+='<div class="rx-mctt">Réglages</div><div class="rx-mccd">'+GR.filter(function(g){return !RG||(RG[g[0]]||[]).length}).map(function(g){var L=RG?RG[g[0]]:[];return ligneMC(g[2],g[1],L.length?L.map(function(x){return x.n}).slice(0,3).join(" · "):"",'data-mcs="'+g[0]+'"')}).join("")+"</div>"}
  else{var g=GR.filter(function(x){return x[0]===MCs})[0]||GR[0],L=(RG&&RG[g[0]])||[];
    h+='<div class="rx-mch"><span class="rx-mcju rx-mcjg">'+ic(g[2],1.5)+'</span><div><b>'+esc(g[1])+"</b><small>Mon compte · "+L.length+" réglage"+(L.length>1?"s":"")+"</small></div></div>";
    h+='<div class="rx-mctt">Réglages</div><div class="rx-mccd">'+L.map(function(x){return ligneMC(g[2],x.n,x.s,'data-mcr="'+esc(x.id)+'"',1)}).join("")+"</div>";
    h+='<button type="button" class="rx-mcb" data-mc="ret">'+ic("ret",1.7)+"<span>Mon compte</span></button>"}
  var p=$(".rx-mcp",mc);if(p._h!==h){p._h=h;p.innerHTML=h}}
function ouvrirMC(sec){if(!mc){mc=d.createElement("div");mc.className="rx-mc";mc.innerHTML='<div class="rx-mcv" data-mc="x"></div><div class="rx-mcp" role="dialog" aria-label="Mon compte"></div>';R.appendChild(mc);
    mc.addEventListener("click",function(e){var t=e.target,b;
      if((b=t.closest("[data-mca]"))){ambiance(b.dataset.mca);return}
      if((b=t.closest("[data-mcs]"))){MCs=b.dataset.mcs;vibre();dessineMC();return}
      if((b=t.closest("[data-mcr]"))){ouvrirRg(b.dataset.mcr);return}
      if((b=t.closest("[data-mc]"))){if(b.dataset.mc==="ret"&&MCs){MCs=null;dessineMC();return}fermerMC();return}})}
  MCs=sec||null;dessineMC();void mc.offsetWidth;mc.classList.add("on");R.classList.add("rx-mco");
  /* 24/12 : les réglages déjà lus sont gardés (relire tous les Réglages à chaque ouverture coûtait ~0,9 s) ; relus après un passage dans un réglage */
  if(!RG)setTimeout(function(){if(mc.classList.contains("on")&&!RG)lireRg(function(){dessineMC()})},380)}
function fermerMC(){if(!mc)return;mc.classList.remove("on");R.classList.remove("rx-mco")}
/* une ligne → le vrai réglage ; quand on le quitte (ou qu'il revient sur la liste des Réglages) → retour ici, même partie */
function ouvrirRg(id){var sec=MCs;fermerMC();RG=null;var m=$("#menu");if(!m)return;mcl(1);m.click();
  var n=0;(function att(){var b=$("#x-in #"+id);if(!b&&n++<20){setTimeout(att,60);return}mcl(0);if(!b)return;MCret={s:sec};b.click();setTimeout(veille,450)})()}
function surListe(){var x=$("#xsheet"),g=$("#x-in #rg-moi"),t=$("#x-t");return !!(x&&x.classList.contains("on")&&g&&t&&txt(t)==="Réglages")}
/* une autre fenêtre plein écran de l'Espace (Mes options, Mon équipe…) est ouverte par-dessus */
function autreFen(){return [].some.call(d.body.children,function(e){if(e===rx||e===plus||e===mc||e.id==="xsheet"||e.id==="rfnav"||/scrim|rx-gt|rx-red|rx-oc/.test(e.className+" "+e.id))return false;var c=getComputedStyle(e);if(c.position!=="fixed"||c.display==="none"||c.visibility==="hidden"||+c.opacity<.5)return false;var r=e.getBoundingClientRect();return r.top<innerHeight*.3&&r.bottom>innerHeight*.7&&r.left<innerWidth*.3&&r.right>innerWidth*.7})}
function veille(){if(!MCret)return;if(autreFen()){setTimeout(veille,300);return}var x=$("#xsheet"),ouvert=(x&&x.classList.contains("on"))||!!$(".sheet.on");
  if(surListe()){try{X.xclose()}catch(e){}var s=MCret.s;MCret=null;setTimeout(function(){ouvrirMC(s)},120);return}
  if(!ouvert){var s2=MCret.s;MCret=null;ouvrirMC(s2);return}
  setTimeout(veille,300)}

/* ---------- les gestes ---------- */
var DBL=0;rx.addEventListener("click",function(e){var t=e.target,b;
  if((b=t.closest(".rx-m[data-rxv]"))){if(roueEl._stop&&Date.now()-roueEl._stop<350)return;var k9=+b.dataset.k;
    /* 24/12 (Cyril) double appui sur le menu du centre = la roue revient sur l'Accueil (comme la maquette) */
    if(!k9){var tn9=Date.now();if(DBL&&tn9-DBL<450){DBL=0;if(courant()!=="accueil"){vibre();roueAller("accueil")}return}DBL=tn9}else DBL=0;
    roueVa(k9);return}
  if((b=t.closest("[data-rxft]"))){var T=fenTuiles()[+b.dataset.rxft];vibre();if(T)T.click();setTimeout(function(){peindre(true)},60);return}
  if((b=t.closest('[data-rxg^="fen:"]'))){var G=$$("#x-in .pl-genres button[data-plgen]")[+b.dataset.rxg.slice(4)];vibre();if(G)G.click();setTimeout(function(){peindre(true)},60);return}
  if((b=t.closest("[data-rxg]"))){var g=b.dataset.rxg,v=courant();if(g==="hero"){var T=tete0(v),hr=T&&($('.rfhero[data-rfg]',T)||$(".rfhero",T)||$('[data-rfg^="px:"]',T));if(hr)hr.click()}else proxy(v,g);setTimeout(function(){peindre(true)},60);return}
  if((b=t.closest("[data-rxp]"))){var V=vue("planning"),o=V&&$('[data-rfp="'+b.dataset.rxp+'"]',V);if(o)o.click();setTimeout(function(){peindre(true)},60);return}
  if((b=t.closest("[data-rxpj]"))){var V2=vue("planning"),o2=V2&&$('[data-rfp="j:'+b.dataset.rxpj+'"],[data-rfp="d:'+b.dataset.rxpj+'"]',V2);if(o2)o2.click();setTimeout(function(){peindre(true)},60);return}
  if((b=t.closest("[data-rxj]"))){SELJ=+b.dataset.rxj;SELE=null;vibre();peindre(true);return}
  if((b=t.closest("[data-rxe]"))){SELE=+b.dataset.rxe;vibre();peindre(true);return}
  if((b=t.closest("[data-rxya]"))){if(window.PCGPS)PCGPS.ouvrir(b.dataset.rxya);return}
  if((b=t.closest("[data-rxaf]"))){faire(ACC_C[+b.dataset.rxaf]);return}
  if((b=t.closest("[data-rx]"))){var a=b.dataset.rx;
    if(a==="compte"){ouvrirMC();return}
    if(a==="cherche"){chercher();return}
    if(a==="notifs"){ouvrirNotifs();return}
    if(a==="toutvoir"){toutVoir();return}
    if(a==="agrandir"){agrandir();return}}});
/* 24/12 la loupe comme la maquette : la pilule s'ouvre en case « Rechercher » à la place de PROCLIK, le clavier de l'Espace monte,
   les écrans trouvés s'affichent en lignes sous la roue. La recherche est celle de Tout l'Espace (ouvert mais invisible) :
   toucher une ligne = toucher la vraie tuile (mêmes écrans, mêmes retours qu'avant). */
var QI=$(".rx-qf input",rx),QON=false;
function chercher(){if(QON)return;QON=true;QI.value="";R.classList.add("rx-q");vibre();
  if(!(window.PCBarre&&PCBarre.ouvert&&PCBarre.ouvert())){var mb=$('#f2b [data-f2b="menu"]');if(mb)mb.click()}
  setTimeout(function(){if(!QON)return;if(window.PCSaisie&&PCSaisie.ouvre)PCSaisie.ouvre(QI);else QI.focus()},200);peindre(true)}
function finChercher(){if(!QON)return;QON=false;R.classList.remove("rx-q");QI.value="";try{if(window.PCBarre&&PCBarre.ouvert&&PCBarre.ouvert())PCBarre.ferme()}catch(e){}peindre(true)}
function qTuiles(){var m=d.getElementById("f2m");return m?$$(".rfmo [data-f2m]",m).filter(function(b){return !b.hidden}):[]}
function qMaj(){var q=$("#rfm-q");if(q&&q.value!==QI.value){q.value=QI.value;q.dispatchEvent(new Event("input",{bubbles:true}))}peindre(true)}
function qHTML(){var t=QI.value.trim();if(!t)return "";var T=qTuiles();
  if(!T.length)return '<div class="rx-xl rx-fl rx-qr"><div class="rx-l rx-vide"><span class="rx-li">'+ic("loupe",1.5)+'</span><div class="rx-lx"><b>Aucun écran ne porte ce nom</b><small>Essayez un autre mot</small></div></div></div>';
  return '<div class="rx-xl rx-fl rx-qr">'+T.slice(0,8).map(function(b,i){var nb=$("b",b)||$("span:not(.rf-ri):not(.rfic)",b),sm=$("small",b);
    return '<button type="button" class="rx-l" data-rxqr="'+i+'"><span class="rx-li">'+ic(NOM[b.dataset.f2m]||"chev",1.5)+'</span><div class="rx-lx"><b>'+esc(txt(nb))+"</b>"+(sm&&txt(sm)?"<small>"+esc(txt(sm))+"</small>":"")+"</div></button>"}).join("")+"</div>"}
QI.addEventListener("input",qMaj);
QI.addEventListener("pc-sxferme",function(e){setTimeout(function(){if(!QI.value.trim()||!(e.detail&&e.detail.garde))finChercher()},30)});
rx.addEventListener("click",function(e){var b=e.target.closest("[data-rxqr]");if(!b)return;var T=qTuiles()[+b.dataset.rxqr];vibre();QON=false;R.classList.remove("rx-q");QI.value="";if(T)T.click();setTimeout(function(){peindre(true)},60)});
/* Tout voir (À faire) : la liste complète, chaque ligne fait la même chose que sur l'Accueil */
function toutVoir(){var C=choses();X.xopen("À faire",C.length+" chose"+(C.length>1?"s":"")+" à faire",'<div class="rx-xl">'+C.map(function(c,i){return '<button type="button" class="rx-l" data-rxtv="'+i+'"><span class="rx-li">'+ic(c.ic,1.5)+'</span><div class="rx-lx"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+"</b><small>"+esc(c.s)+'</small></div><div class="rx-lr"><b>'+esc(c.m)+'</b><small'+(c.r?' class="r"':"")+">"+esc(c.e)+"</small></div></button>"}).join("")+"</div>","",function(){
  $$("[data-rxtv]").forEach(function(b){b.addEventListener("click",function(){var c=C[+b.dataset.rxtv];try{X.xclose()}catch(e){}faire(c)})})})}
/* Notifications : les nouveautés de l'Espace (pré-devis, messages…) ; vide = calme */
function ouvrirNotifs(){var N=[];try{N=(window.PCNotif&&PCNotif.nouveaux?PCNotif.nouveaux():[])||[]}catch(e){}
  var C=choses();
  X.xopen("Notifications",N.length?N.length+" nouvelle"+(N.length>1?"s":""):"Tout est lu",'<div class="rx-xl">'+(N.length?N.map(function(n,i){return '<button type="button" class="rx-l" data-rxno="'+i+'"><span class="rx-li">'+ic("eclair",1.5)+'</span><div class="rx-lx"><b>'+esc(n.t||n.titre||"Nouveau")+"</b><small>"+esc(n.s||n.sous||"")+"</small></div></button>"}).join(""):
    '<div class="rx-l rx-vide"><span class="rx-li">'+ic("ok",1.6)+'</span><div class="rx-lx"><b>Aucune nouvelle notification</b><small>'+(C.length?C.length+" chose"+(C.length>1?"s":"")+" à faire sur l’Accueil":"Tout est à jour")+"</small></div></div>")+"</div>","",function(){
  $$("[data-rxno]").forEach(function(b){b.addEventListener("click",function(){var n=N[+b.dataset.rxno];try{X.xclose()}catch(e){}try{if(n&&typeof n.go==="function")n.go();else if(n&&n.v)aller(n.v);else aller("predevis")}catch(_){}})})})}
/* ⤢ : la page en grand = la page complète de l'Espace, avec TOUTES ses fonctions (bords droits, ‹ pour revenir) */
function agrandir(){R.classList.add("rx-grand");vibre();var b=d.createElement("button");b.type="button";b.className="rx-red";b.setAttribute("aria-label","Réduire");b.innerHTML=ic("ret",1.8);
  b.addEventListener("click",function(){R.classList.remove("rx-grand");b.remove();peindre(true)});d.body.appendChild(b)}

/* ---------- le rond + : créer selon la page (règle du 14/12 : le + a toujours un rapport avec la page) ----------
   Appui long (choix Cyril 14/12) : la goutte s'étire, Dicter à gauche, Scanner à droite ; on glisse sans lâcher,
   lâcher = lancer, revenir au centre = annuler. Goutte dessinée en chemin SVG (Safari ne gère pas filter:url sur du HTML). */
P.scan2="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16";
(function(){var tm=null,long=false,G=null,x0=0,dx=0,ch=null,k=0,raf=0,GX=74,BR=26,PR=29;
  function scanOk(){try{return !F.clikyOn||F.clikyOn()}catch(e){return true}}
  function ouvre(){long=true;vibre();ch=null;dx=0;
    G=d.createElement("div");G.className="rx-gt";G.innerHTML='<svg class="rx-gts" aria-hidden="true"><path/></svg>'+
      '<span class="rx-gb rx-gbl">'+ic("mic",1.6)+'</span>'+(scanOk()?'<span class="rx-gb rx-gbr">'+ic("scan2",1.6)+"</span>":"");
    d.body.appendChild(G);R.classList.add("rx-gto");k=0;var t0=performance.now();
    (function an(ts){var p=Math.min(1,(ts-t0)/500);k=1-Math.pow(1-p,3);dessine();if(G)raf=requestAnimationFrame(an)})(t0)}
  function dessine(){if(!G)return;var r=plus.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,W=innerWidth;
    var sv=$(".rx-gts",G);sv.setAttribute("width",W);sv.setAttribute("height",innerHeight);sv.setAttribute("viewBox","0 0 "+W+" "+innerHeight);
    var path="",bl=$(".rx-gbl",G),br=$(".rx-gbr",G),L=[[bl,-1,"mic"],[br,1,"scan"]];
    L.forEach(function(q){if(!q[0])return;var on=ch===q[2],tire=on?Math.max(0,Math.min(8,(Math.abs(dx)-GX)*.2))*q[1]:0,bx=cx+q[1]*GX*k+tire,s=on?1.06:1;
      q[0].style.transform="translate("+(bx-BR)+"px,"+(cy-BR)+"px) scale("+(s*(.4+.6*k))+")";q[0].style.opacity=k;q[0].classList.toggle("on",on);
      /* col épais (forme 2, h30) entre le + et la boule, qui s'amincit quand la boule s'éloigne */
      var h=15*(1-.35*k),a=cx+q[1]*(PR-6),b=bx-q[1]*(BR-6);path+="M"+a+","+(cy-h)+" C"+((a+b)/2)+","+(cy-h*.55)+" "+((a+b)/2)+","+(cy-h*.55)+" "+b+","+(cy-h*.8)+" L"+b+","+(cy+h*.8)+" C"+((a+b)/2)+","+(cy+h*.55)+" "+((a+b)/2)+","+(cy+h*.55)+" "+a+","+(cy+h)+" Z "});
    $("path",sv).setAttribute("d",path)}
  function choisir(x){dx=x-x0;var n=dx<-34?"mic":dx>34&&$(".rx-gbr",G)?"scan":null;if(n!==ch){ch=n;if(n)vibre()}dessine()}
  function ferme(lancer){cancelAnimationFrame(raf);var g=G,c=ch;G=null;R.classList.remove("rx-gto");if(g){g.classList.add("rx-gtf");setTimeout(function(){g.remove()},220)}
    if(!lancer||!c)return;if(c==="mic"){var s=$("#speak");if(s)s.click()}else{try{F.deposer()}catch(e){}}}
  plus.addEventListener("pointerdown",function(e){long=false;x0=e.clientX;clearTimeout(tm);try{plus.setPointerCapture(e.pointerId)}catch(x){}tm=setTimeout(ouvre,380)});
  plus.addEventListener("pointermove",function(e){if(G)choisir(e.clientX)});
  plus.addEventListener("pointerup",function(){clearTimeout(tm);if(G)ferme(true)});
  plus.addEventListener("pointercancel",function(){clearTimeout(tm);if(G)ferme(false)});
  plus.addEventListener("contextmenu",function(e){e.preventDefault()});
  plus.addEventListener("click",function(e){if(long){e.preventDefault();long=false;return}vibre();creer()})})();
/* outils d'une sous-page du chantier (Ajouter une note, Prendre en photo, Scanner…) : la barre #rfout d'outils.js est cachée
   sous la roue, donc le + les reprend : 1 outil = le + le lance, plusieurs = petit choix au-dessus du + (rien ne se perd) */
function outilsBar(){var b=$("#rfout");if(!b||b.hidden||!b._T)return null;var L=$$("button[data-i]",b).filter(function(x){var o=b._T[+x.dataset.i];return o&&o.isConnected&&!o.disabled});return L.length?{b:b,L:L}:null}
function fermerOC(){var o=$(".rx-oc");if(o)o.parentNode.removeChild(o)}
function choixOutils(O){fermerOC();var w=d.createElement("div");w.className="rx-oc";
  var L=O.L.slice().sort(function(a,b){return (b.classList.contains("rfo-p")?1:0)-(a.classList.contains("rfo-p")?1:0)});
  w.innerHTML='<div class="rx-ocp" role="menu">'+L.map(function(x){var sv=$("svg",x);return '<button type="button" class="rx-ocl" role="menuitem" data-i="'+x.dataset.i+'"><i>'+(sv?sv.outerHTML:"")+"</i><span>"+esc(txt(x))+"</span></button>"}).join("")+"</div>";
  w.addEventListener("click",function(e){var r=e.target.closest(".rx-ocl");fermerOC();if(r){var o=O.b._T[+r.dataset.i];if(o&&o.isConnected)o.click()}});
  d.body.appendChild(w);vibre()}
function creer(){var v=courant();
  if(hp()){var A=ajouts();if(A.length===1){A[0].click();return}if(A.length>1){choixOutils({b:{_T:A},L:A.map(function(x,i){var c=x.cloneNode(true);c.dataset.i=i;$$("small",c).forEach(function(k){k.parentNode.removeChild(k)});return c})});return}}
  var O=outilsBar();if(O){if(O.L.length===1){var o1=O.b._T[+O.L[0].dataset.i];if(o1){o1.click();return}}else{choixOutils(O);return}}
  if(v==="accueil"){if(window.PCEP&&PCEP.agir&&PCEP.agir("ep-creer"))return;return}
  if(v==="planning"){var V=vue("planning"),a=V&&$('[data-rfp="add"]',V);if(a){a.click();return}if(window.PCPLAN&&PCPLAN.fiche){PCPLAN.fiche({d:iso(auj())});return}}
  if(proxy(v,"add"))return;
  if(window.PCEP&&PCEP.agir)PCEP.agir("ep-creer")}

/* ---------- redessin : seulement ce qui a changé (règle : jamais d'écriture dans la page si rien ne change) ---------- */
var tmP=0;
function peindre(vite){if(vite){clearTimeout(tmP);tmP=0;faire2();return}if(tmP)return;tmP=setTimeout(function(){tmP=0;faire2()},120)}
function repere(){var n=d.getElementById("rfnav");if(n&&!n.querySelector(".pil")){var i=d.createElement("i");i.className="pil rx-rep";i.setAttribute("aria-hidden","true");n.appendChild(i)}}
/* 24/12 le clavier de l'Espace (#sx, dans le body) passe SOUS la coque (posée à côté du body) : tant qu'il est ouvert, la coque
   s'arrête au-dessus de lui et le + s'efface (avant : les touches du bas ne répondaient pas) */
function clavier(){var sx=d.getElementById("sx"),on=!!sx&&sx.classList.contains("on"),kb=on?Math.max(0,innerHeight-sx.offsetHeight)+"px":"";
  if(R.classList.contains("rx-sx")!==on)R.classList.toggle("rx-sx",on);if(on&&R.style.getPropertyValue("--rx-kb")!==kb)R.style.setProperty("--rx-kb",kb)}
function faire2(){repere();clavier();var hq=hp();if(R.classList.contains("rx-hp")!==hq)R.classList.toggle("rx-hp",hq);var fo=!QON&&((fenOuverte()&&!hq)||autreFen())&&!R.classList.contains("rx-mcl");if(R.classList.contains("rx-fen")!==fo)R.classList.toggle("rx-fen",fo);var ju=$(".rx-ju",rx),ini=initiales();if(ju.textContent!==ini)ju.textContent=ini;
  var nb=0;try{nb=window.PCNotif&&PCNotif.nb?PCNotif.nb():0}catch(e){}var pt=$(".rx-pt",rx);if(pt.hidden!==!nb)pt.hidden=!nb;
  var v=courant();if(R.dataset.rxv!==v){R.dataset.rxv=v;if(v!=="planning"&&v!=="accueil")SELE=null}
  majRoue();majTete()}
/* on suit l'Espace : changement de page, tête d'origine redessinée, données qui arrivent */
new MutationObserver(function(M){for(var i=0;i<M.length;i++){var t=M[i].target;if(rx.contains(t)||t===rx)continue;peindre();return}}).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-selected","class","hidden"]});
addEventListener("resize",function(){peindre()});
setInterval(function(){if(!d.hidden&&courant()==="accueil")peindre()},30000);
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",poser);else poser();
window.PCRoue={compte:ouvrirMC,aller:aller,peindre:function(){peindre(true)},choses:choses};
})();
