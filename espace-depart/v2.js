/* 24/12 Cyril : « Oui, repartir de la maquette ». NOUVEL ESPACE (v2).
   Les écrans sont dessinés d'après la maquette (artboard iPhone 13, relevé au pixel), avec les VRAIES données de l'Espace
   (planning, À faire, factures, clients…) lues par les mêmes fonctions que l'Espace actuel (PCF2). L'ancien Espace n'est plus
   repeint : il reste chargé dessous pour ses données et pour les fiches pas encore redessinées (elles passent par-dessus).
   - le haut : JU (Mon compte) · PROCLIK · loupe + cloche ;
   - la roue : 15 menus, un cran = un menu ; on la glisse au doigt (avec l'élan) ou on touche un menu ;
   - les pages forment une bande : la page suit exactement la roue, dans le même sens, au doigt et au lâcher ;
   - le rond + : créer selon la page.
   ?v2=1 ouvre ce nouvel Espace (gardé pour la session), ?v2=0 revient à l'Espace actuel. */
(function(){
"use strict";
var d=document,R=d.documentElement;
/* 25/12 vitesse : scripts de dessin de l'Espace d'avant mis de côté à l'ouverture (index.html pcDif) : chargés un par un au repos,
   ou tous d'un coup dès qu'un écran de l'Espace d'avant s'affiche ; rien n'est perdu */
function difUn(){var L=window.PCDIF;if(!L||!L.length)return false;var s=document.createElement("script");s.src=L.shift();s.async=false;document.head.appendChild(s);return true}
function difTout(){while(difUn()){}}
window.PCDIFTOUT=difTout;
var F=window.PCF2;if(!F||!F.A||!F.X){window.PC_V2=false;R.classList.remove("v2");difTout();return}
var A=F.A,X=F.X;
/* <html> : une classe posée ou retirée alors qu'elle y est déjà (ou n'y est pas) crée quand même une mutation, et toutes les pages
   de l'Espace qui surveillent la classe de <html> se redessinaient (boucle au repos, saccades). On n'écrit que si ça change. */
(function(){var c=R.classList;if(c._v2g)return;var A0=DOMTokenList.prototype.add,R0=DOMTokenList.prototype.remove,T0=DOMTokenList.prototype.toggle,H=DOMTokenList.prototype.contains;
  c.add=function(){var a=[].filter.call(arguments,function(k){return !H.call(c,k)});if(a.length)A0.apply(c,a)};
  c.remove=function(){var a=[].filter.call(arguments,function(k){return H.call(c,k)});if(a.length)R0.apply(c,a)};
  c.toggle=function(k,f){var on=H.call(c,k),v=arguments.length>1?!!f:!on;if(v!==on)T0.call(c,k,v);return v};c._v2g=1})();
var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var ssG=function(k,v){try{var x=sessionStorage.getItem(k);return x==null?v:x}catch(e){return v}},ssS=function(k,v){try{sessionStorage.setItem(k,v)}catch(e){}};
var XD=false,XG=false;/* doigt posé / un menu est déjà passé au centre pendant ce geste (vibré) */
var VIB=null;function vibre(){try{if(navigator.vibrate){navigator.vibrate(6);return}if(!VIB){VIB=d.createElement("label");VIB.setAttribute("aria-hidden","true");VIB.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";VIB.innerHTML='<input type="checkbox" switch tabindex="-1">';d.body.appendChild(VIB)}VIB.click()}catch(e){}}

/* ---------- icônes trait fin de la maquette ---------- */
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
 plus:"M12 5v14 M5 12h14",nav:"M20.5 3.5 3.5 10.6l7 2.9 2.9 7Z",chev:"M9 6l6 6-6 6",
 ok:"M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M8.5 12.2l2.4 2.4 4.6-4.8",rel:"M18 9.5a6 6 0 0 0-12 0c0 6.5-2.5 8-2.5 8h17S18 16 18 9.5Z M13.7 20.5a2 2 0 0 1-3.4 0",
 env:"M3.5 7.5A2.5 2.5 0 0 1 6 5h12a2.5 2.5 0 0 1 2.5 2.5v9A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5Z M4 7l8 6 8-6",
 eur:"M17 7.2A6.5 6.5 0 1 0 17 16.8 M4.5 10.5h8 M4.5 13.5h8",bulle:"M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17H9l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5Z",
 eclair:"M13 3 5.5 13.5h6L10.5 21 18 10.5h-6Z",cle:"M14.5 9.5a4 4 0 1 1-1.2-2.8 M13.3 12.3 20 19 M17 16l2-2",
 tel:"M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
 pers:"M9.4 9.4a3 3 0 1 1 0-.01Z M3.8 19.5c.6-3 2.8-4.8 5.6-4.8s5 1.8 5.6 4.8 M15.6 15.2a3.2 3.2 0 0 1 4.6 2.4 M17.3 13.6a2.2 2.2 0 1 0 0-4.4",
 horl:"M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M12 7.5V12l3 2"};
/* icônes améliorées 28/12 (Cyril) : même dessin, contours fermés, intérieur légèrement rempli, trait plus fin, un détail bleu acier */
var PN={"Accueil":{"g":"M10.5 3.9a2.4 2.4 0 0 1 3 0l6.3 5.2c.5.4.8 1.1.8 1.8v7.6a2.6 2.6 0 0 1-2.6 2.6H6a2.6 2.6 0 0 1-2.6-2.6v-7.6c0-.7.3-1.4.8-1.8Z","a":"M10 20.5v-3.4a2 2 0 0 1 4 0v3.4"},"Clients":{"g":"M15.4 7.6a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 0 1 6.8 0Z M5 19.4c0-3 3.1-4.9 7-4.9s7 1.9 7 4.9c0 .9-.9 1.3-2 1.3H7c-1.1 0-2-.4-2-1.3Z"},"Planning":{"g":"M6.3 4.6h11.4A3.3 3.3 0 0 1 21 7.9v10.3a3.3 3.3 0 0 1-3.3 3.3H6.3A3.3 3.3 0 0 1 3 18.2V7.9a3.3 3.3 0 0 1 3.3-3.3Z","l":"M7.9 2.6v4 M16.1 2.6v4 M3.2 9.8h17.6 M7.6 13.6h.01 M16.4 13.6h.01 M7.6 17.2h.01 M12 17.2h.01","a":"M12 13.6h.01"},"Devis":{"g":"M8 3h6L19 8V18a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z","l":"M14 3.3l4.8 4.8","a":"M8.8 13.2h6.4 M8.8 16.6h3.8"},"Pré-devis":{"g":"M8 3h8a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z","a":"M13.2 7.2l-3 4.8h4l-3 4.8"},"Chantiers":{"g":"M12 21c-3.5-3.8-6.5-7.6-6.5-11a6.5 6.5 0 0 1 13 0c0 3.4-3 7.2-6.5 11Z","a":"M14.4 9.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0Z"},"Factures":{"g":"M6 5.5A2.5 2.5 0 0 1 8.5 3h7A2.5 2.5 0 0 1 18 5.5V20.2c0 .5-.5.8-.9.5l-1.1-.7a.9.9 0 0 0-1 0l-1.4.9a.9.9 0 0 1-1 0l-1.4-.9a.9.9 0 0 0-1 0l-1.4.9a.9.9 0 0 1-1 0L6.9 20a.9.9 0 0 1-.9-.8Z","l":"M9.3 8.3h5.4 M9.3 12h5.4 M9.3 15.6h2.8"},"Dépenses":{"g":"M4 8.5A2.5 2.5 0 0 1 6.5 6h11A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5Z","l":"M4 10.5h16 M7.5 15.5h3"},"Produits":{"g":"M10.60 3.98Q12.00 3.20 13.40 3.98L18.10 6.62Q19.50 7.40 19.50 9.00L19.50 14.60Q19.50 16.20 18.12 17.01L13.38 19.79Q12.00 20.60 10.62 19.79L5.88 17.01Q4.50 16.20 4.50 14.60L4.50 9.00Q4.50 7.40 5.90 6.62Z","l":"M5 7.7 12 11.6l7-3.9 M12 11.6v8.4"},"Achats":{"g":"M9.80 4.93Q11.20 3.50 13.20 3.50L18.50 3.50Q20.50 3.50 20.50 5.50L20.50 11.20Q20.50 13.20 19.09 14.61L14.31 19.39Q12.90 20.80 11.49 19.39L4.91 12.81Q3.50 11.40 4.90 9.97Z","l":"M16.3 7.4a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0Z"},"Véhicules":{"g":"M4.6 16.4h-.4c-.9 0-1.6-.7-1.6-1.6V9.2c0-2.2 1.8-4 4-4h8c1 0 1.8.5 2.3 1.3l1.9 3 1.8.8c.9.4 1.5 1.3 1.5 2.3v3.2c0 .9-.7 1.6-1.6 1.6h-.8 M9.4 16.4h5.2","a":"M9.3 17.4a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z M19.3 17.4a2.3 2.3 0 1 1-4.6 0 2.3 2.3 0 0 1 4.6 0Z"},"Mes plans":{"g":"M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5Z","l":"M14.4 3.5v4.9 M3.5 13h7.5v7.5 M14.5 13h6","a":"M9.6 3.5a4.9 4.9 0 0 0 4.8 4.9"},"Réseaux":{"g":"M6.5 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z M17.5 21.1a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z","l":"M9 13.4l6 3.5 M15 7.1 9 10.6","a":"M17.5 8.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6Z"},"Équipe":{"g":"M12 8.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M3 19.4c.4-2.8 2.9-4.5 6-4.5s5.6 1.7 6 4.5c.1.7-.5 1.2-1.2 1.2H4.2c-.7 0-1.3-.5-1.2-1.2Z","bk":"M18.6 7.8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0Z M13.4 14c.8-.3 1.6-.4 2.6-.4 2.9 0 5.1 1.6 5.5 4.1.1.7-.4 1.2-1.1 1.2H15"},"Prise de cotes":{"g":"M15 4.5h2a2.5 2.5 0 0 1 2.5 2.5v11.5A2.5 2.5 0 0 1 17 21H7a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5h2V3.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 .5.5Z","l":"M9 4.5v1a.5.5 0 0 0 .5.5h5a.5.5 0 0 0 .5-.5v-1","a":"M8.3 13.2h7.4 M8.3 11.6v3.2 M15.7 11.6v3.2"},"scan":{"l":"M4 8.5V6a2 2 0 0 1 2-2h2.5 M15.5 4H18a2 2 0 0 1 2 2v2.5 M20 15.5V18a2 2 0 0 1-2 2h-2.5 M8.5 20H6a2 2 0 0 1-2-2v-2.5","a":"M7.5 12h9"}},PNI=0;
function ic(k,w){if(k==="Cotes")k="Prise de cotes";var n=PN[k],sw=w?Math.max(1.2,w*.85):1.4;if(!n){/* autres icônes : même traitement, les formes fermées reçoivent l'intérieur léger */var p=P[k]||P.plus,S=p.split(/(?=M)/),F=S.filter(function(x){return /z\s*$/i.test(x)}).join(" "),O=S.filter(function(x){return !/z\s*$/i.test(x)}).join(" ");if(k==="loupe"){F="";O=p}/* loupe jamais remplie (Cyril 01/01) */
    return '<svg class="v2-in" viewBox="0 0 24 24" aria-hidden="true" stroke-width="'+sw+'">'+(F?'<path class="v2-inf" d="'+F+'"/>':"")+(O?'<path d="'+O+'"/>':"")+"</svg>"}
  var h='<svg class="v2-in" viewBox="0 0 24 24" aria-hidden="true" stroke-width="'+sw+'">';
  if(n.bk){var id="v2pn"+(PNI++);h+='<defs><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><path d="'+n.g+'" fill="#000" stroke="#000" stroke-width="3"/></mask></defs><g mask="url(#'+id+')"><path class="v2-inf" d="'+n.bk+'Z" stroke="none"/><path class="v2-ina" d="'+n.bk+'"/></g>'}
  if(n.g)h+='<path class="v2-inf" d="'+n.g+'"/>';if(n.l)h+='<path d="'+n.l+'"/>';if(n.a)h+='<path class="v2-ina" d="'+n.a+'"/>';return h+"</svg>"}

/* ---------- les 15 menus (ordre de la maquette) ; v = bouton d'origine #nb-v de l'Espace ---------- */
var PG=[["accueil","Accueil"],["devis","Devis"],["chantiers","Chantiers"],["factures","Factures"],["produits","Produits"],["prix","Achats"],
 ["cotes","Cotes"],["plans","Mes plans"],["monequipe","Équipe"],["vehicules","Véhicules"],["reseaux","Réseaux"],["depenses","Dépenses"],
 ["predevis","Pré-devis"],["clients","Clients"],["planning","Planning"]];
/* un menu caché par l'Admin (menus.js) ou une option non prise (Pré-devis = Cliky, Réseaux) ne vient pas dans la roue */
/* 25/12 22h Cyril « mets tous les menus possibles pour les tests » : sur la démo (pas connecté), tous les menus sont dans la roue */
function demo(){return !R.classList.contains("pcvrai")}
function dispo(v){if(v==="accueil")return true;var b=$("#nb-"+v);return !!b&&(!b.hidden||demo())}
/* 25/12 rangement de la roue (comme la maquette) : l'ordre choisi par l'artisan est gardé sur l'appareil */
var ORDK="pc-v2-ordre";function ordre(A){var o=[];try{o=JSON.parse(localStorage.getItem(ORDK)||"[]")||[]}catch(e){}if(!o.length)return A;
  return A.slice().sort(function(a,b){var i=o.indexOf(a[0]),j=o.indexOf(b[0]);if(i<0)i=99+PG.indexOf(a);if(j<0)j=99+PG.indexOf(b);return i-j})}
var L=ordre(PG.filter(function(p){return dispo(p[0])})),N=L.length;
function sigMenus(){return ordre(PG.filter(function(p){return dispo(p[0])})).map(function(p){return p[0]}).join()}
function idx(v){for(var i=0;i<N;i++)if(L[i][0]===v)return i;return 0}
function badge(v){var s=$("#nb-"+v+" .badge");return s&&!s.hidden?+(s.textContent||0)||0:0}
function initiales(){var s=String(F.salut&&F.salut()||"").replace(/^Bon(jour|soir)\s*/,"").replace(/[!.,]/g,"").trim();return (s||"?").slice(0,2).toUpperCase()}

/* ---------- la coque ---------- */
R.classList.add("v2");
var V=d.createElement("div");V.id="v2";
V.innerHTML='<div class="v2-haut"><button type="button" class="v2-ju" data-v2="compte" aria-label="Mon compte"></button><span class="v2-logo">PROCLIK</span>'+
  '<div class="v2-pil"><button type="button" class="v2-lp" data-v2="chercher" aria-label="Rechercher">'+ic("loupe",1.75)+'</button><button type="button" class="v2-cl" data-v2="notifs" aria-label="Notifications">'+ic("cloche",1.75)+"<i></i></button></div></div>"+
  '<div class="v2-roue" role="tablist" aria-label="Menus"><span class="v2-band"></span><div class="v2-mx"></div><span class="v2-tuile"></span><div class="v2-mw" aria-hidden="true"></div></div>'+
  '<div class="v2-pages"></div>';
var plus=d.createElement("button");plus.type="button";plus.id="v2-plus";plus.setAttribute("aria-label","Créer");plus.innerHTML=ic("plus",1.8);
var roue=$(".v2-roue",V),MX=$(".v2-mx",V),MW=$(".v2-mw",V),PGS=$(".v2-pages",V),JU=$(".v2-ju",V);
function poser(){if(!d.body){setTimeout(poser,30);return}if(V.parentNode!==R)R.appendChild(V);if(plus.parentNode!==R)R.appendChild(plus)}

/* les menus : une copie claire (dans la tuile) et une copie normale (hors tuile), qui glissent ensemble */
/* 30/12 Cyril (d'après son image) : chiffre de notification = pastille ROUGE iPhone (#FF3B30, uni, sans effet) qui rogne le coin de l'icône,
   chiffre blanc de l'iPhone (police système, 500) centré sur son dessin, cercle autour exactement de la couleur du fond juste derrière (--nb-ring, posé par nbFond).
   Dessinée DANS le svg de l'icône (repère 24) : elle suit la taille de l'icône partout (roue, cloche, Accueil). Maquettes 1-Espaces/chiffre-notification-30-12/ (11-rogne-plus = choisie). */
var NBF="-apple-system,BlinkMacSystemFont,system-ui,sans-serif",NBM={},NBTC="";
function nbMes(t){if(NBM[t])return NBM[t];var r=[-.28*t.length,.36];try{var c=nbMes.c||(nbMes.c=d.createElement("canvas").getContext("2d"));c.font="500 100px "+NBF;var m=c.measureText(t);if(m.actualBoundingBoxAscent)r=[(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/200,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/200]}catch(e){}return NBM[t]=r}
function nbG(n){var t=n>99?"99+":String(n),R=4.56,cx=18.7,cy=3.84,fs=6,g=1.1,w=t.length>1?fs*.29*(t.length-1):0,o=nbMes(t),Z="stroke:none!important;opacity:1!important;transform:none!important";
  return '<g class="v2-nb" aria-hidden="true"><rect x="'+(cx-R-g-w).toFixed(2)+'" y="'+(cy-R-g).toFixed(2)+'" width="'+(2*(R+g+w)).toFixed(2)+'" height="'+(2*(R+g)).toFixed(2)+'" rx="'+(R+g).toFixed(2)+'" style="fill:var(--nb-ring,#fff)!important;'+Z+'"/>'+
    '<rect x="'+(cx-R-w).toFixed(2)+'" y="'+(cy-R).toFixed(2)+'" width="'+(2*(R+w)).toFixed(2)+'" height="'+(2*R).toFixed(2)+'" rx="'+R+'" style="fill:#FF3B30!important;'+Z+'"/>'+
    '<text x="'+(cx+o[0]*fs).toFixed(2)+'" y="'+(cy+o[1]*fs).toFixed(2)+'" style="fill:#fff!important;'+Z+';font:500 '+fs+'px '+NBF+';letter-spacing:0">'+t+"</text></g>"}
function icN(k,w,n){var s=ic(k,w);return n>0?s.replace(/<svg class="v2-in/,'<svg class="v2-nbi v2-in').replace(/<\/svg>\s*$/,nbG(n)+"</svg>"):s}
/* couleur du fond derrière chaque pastille : 1er fond plein au-dessus de l'icône (tuile choisie, pilule, carte) ; sinon le haut de la page (= couleur de la bande de l'heure, NBTC) */
function nbFond(){try{var all=d.querySelectorAll("svg.v2-nbi");for(var i=0;i<all.length;i++){var sv=all[i],r=sv.getBoundingClientRect(),px=Math.min(Math.max(r.left+r.width*.78,1),innerWidth-1),py=r.top+r.height*.16,e=sv.parentNode,c="",op=function(x){var s2=getComputedStyle(x),b=s2.backgroundColor,m=b&&b.match(/rgba?\(([^)]+)\)/),a=m?m[1].split(","):[];return m&&(a.length<4||+a[3]>=.99)&&s2.visibility!=="hidden"&&s2.display!=="none"?b:""};
  /* en remontant : le fond de l'élément lui-même, sinon un calque voisin peint sous l'icône (tuile choisie, bande de la roue, haut de la page .v2-stb : sans clic, donc pas dans la lignée) */
  while(e&&e.nodeType===1&&e!==R&&!c){c=op(e);if(c)break;var K=e.parentNode&&e.parentNode.children;if(K)for(var j=K.length-1;j>=0&&!c;j--){var k=K[j];if(k===e||k.contains(sv))continue;var q=k.getBoundingClientRect();if(q.width&&px>=q.left&&px<=q.right&&py>=q.top&&py<=q.bottom)c=op(k)}e=e.parentNode}
  sv.style.setProperty("--nb-ring",c||NBTC||getComputedStyle(R).getPropertyValue("--v-bg").trim()||"#fff");
  /* rond = 38 % de l'icône, jamais moins de 12 px (lisible sur les petites icônes) */
  var k2=r.width>0?Math.max(1,12/(.38*r.width)):1,g=$(".v2-nb",sv);if(g)g.setAttribute("transform",k2>1.001?"translate(18.7 3.84) scale("+k2.toFixed(3)+") translate(-18.7 -3.84)":"")}}catch(e){}}
var NBRAF=0;function nbPlus(){if(NBRAF)return;NBRAF=requestAnimationFrame(function(){NBRAF=0;nbFond()})}
function menuHTML(p){var b=badge(p[0]);return '<span class="o">'+icN(p[1],1.68,b)+'</span><span class="l'+(p[1].length>11?" lg":"")+'">'+esc(p[1])+"</span>"}
var MB=[],MC=[];
function menus(){MX.innerHTML="";MW.innerHTML="";MB=[];MC=[];
  L.forEach(function(p,i){var a=d.createElement("button");a.type="button";a.className="v2-m";a.setAttribute("role","tab");a.dataset.i=i;a.setAttribute("aria-label",p[1]);a.dataset.m=p[1];a.innerHTML=menuHTML(p);MX.appendChild(a);MB.push(a);
    var c=d.createElement("span");c.className="v2-m";c.dataset.m=p[1];c.innerHTML=menuHTML(p);MW.appendChild(c);MC.push(c)});nbPlus()}

/* ---------- position de la roue : POS = menu au centre (nombre à virgule pendant un geste) ---------- */
var PAS=73,W=innerWidth,POS=idx(ssG("pc-v2-v","accueil")),CUR=Math.round(POS);
function modeTab(){var t=innerWidth>=740&&innerHeight>=600,c=t&&innerWidth>innerHeight;R.classList.toggle("v2-tab",t);R.classList.toggle("v2-co",c);R.classList.toggle("v2-dbt",t&&!c);R.classList.toggle("v2-pcz",c&&innerWidth>=1300)}
/* iPad et PC couchés (validé 23-24/12) : la roue passe en colonne à gauche, un cran = 88 px, les pages glissent de haut en bas */
var VERT=false;function mesure(){modeTab();VERT=R.classList.contains("v2-co");W=VERT?(PGS.clientHeight||innerHeight):(PGS.clientWidth||innerWidth);PAS=VERT?88:R.classList.contains("v2-tab")?96:Math.min(86,W/5);R.style.setProperty("--v-pas",PAS+"px")}
function wrap(o){o=((o%N)+N)%N;return o>N/2?o-N:o}
var PAGE={};/* v → élément de page */
function dessiner(){
  for(var i=0;i<N;i++){var o=wrap(i-POS),a=Math.abs(o),vis=a<3.2;
    var zz=a<1?1-.75*a:a<2?.25-.25*(a-1):0,op=a<1?1-.07*a:a<2?.93-.07*(a-1):.86,t=VERT?"translate3d(0,"+(o*PAS).toFixed(2)+"px,0)":"translate3d("+(o*PAS).toFixed(2)+"px,0,0)";
    var b=MB[i],c=MC[i];
    if(!vis){if(!b.hidden){b.hidden=true;c.hidden=true}continue}
    if(b.hidden){b.hidden=false;c.hidden=false}
    b.style.transform=t;c.style.transform=t;b.style.opacity=op;b.style.setProperty("--z",zz.toFixed(3));c.style.setProperty("--z",zz.toFixed(3));
    var cc=a<.5;if(b.classList.contains("c")!==cc){b.classList.toggle("c",cc);if(cc&&XD){XG=true;vibre()}}b.setAttribute("aria-selected",cc?"true":"false")}
  /* les pages : celle du centre et ses voisines suivent la roue (1 cran de roue = 1 écran) */
  var i0=Math.floor(POS),f=POS-i0,need={};need[((i0%N)+N)%N]=1;if(f>0.001)need[(((i0+1)%N)+N)%N]=1;
  L.forEach(function(p,i){var el=PAGE[p[0]];if(!need[i]){if(el&&!el.hidden)el.hidden=true;return}
    el=page(p[0]);var o=wrap(i-POS);el.style.transform=VERT?"translate3d(0,"+(o*W).toFixed(2)+"px,0)":"translate3d("+(o*W).toFixed(2)+"px,0,0)";if(el.hidden){el.hidden=false;
      /* 31/12 vidéo Cyril : la page Devis arrive déjà complète (carte du lien comprise, sans fondu) au lieu de se compléter 0,5 s après l'arrivée */
      if(p[0]==="devis"&&!el.querySelector(".v2-dvlk")&&!memeMise(el,"_dvS")){el._lkSa=1;el._dvM=1;try{dvAjuste(el)}finally{el._dvM=0}}
      /* 31/12 Cyril : l'Accueil qui revient a ses tuiles à la bonne taille dès la première image (placées ici si elles attendaient) */
      if(p[0]==="accueil"&&window.PCACCIMG&&PCACCIMG.placer){var ac=el.querySelector(".v2-acB")||(el.classList.contains("v2-acB")?el:null);if(ac&&ac._plAtt)PCACCIMG.placer(ac)}}})}

/* ---------- les pages ---------- */
var RENDU={};/* v → fonction(el) qui dessine la page avec les vraies données */
function page(v){var el=PAGE[v];if(el)return el;el=d.createElement("div");el.className="v2-pg";el.dataset.v=v;el.hidden=true;PGS.appendChild(el);PAGE[v]=el;remplir(v);return el}
/* 2/1 Cyril (Produits toujours à l'ancien rendu sur son iPhone) : si Produits s'affiche sans le nouveau style, on envoie pourquoi
   avec les bugs anonymes : v2-produits pas chargé, habillage pas posé, ou l'erreur. Jamais de nom ni de prix. */
function pdxVu(el){try{if(!window.PCBUG||!R.classList.contains("v2")||R.classList.contains("v2-tab")||courant()!=="produits"||el.classList.contains("v2-pdx")||el.hidden)return;
  var e=el._rErr,w=RENDU.produits,why=e?"erreur "+(e.message||e):!window.PCV2PDX?"v2-produits pas chargé":!(w&&w._pdx)?"habillage pas posé":"";if(!why)return;
  PCBUG(("Produits sans nouveau style · "+why+" · grand "+R.classList.contains("v2-grand")+" · v2.js 174").slice(0,300),"v2.js")}catch(_){}}
function remplir(v){var el=PAGE[v];if(!el)return;nbPlus();if(v==="accueil"&&tabOn())requestAnimationFrame(courbe);var h="";el._rErr=null;try{h=(RENDU[v]||pasFaite)(v,el)}catch(e){el._rErr=e;h=pasFaite(v);try{console.error(e)}catch(_){}}if(v==="accueil"){var sa=srvAtt();el._sk=sa?1:0;el._skSel=sa?".v2-af,[data-v2ca],.v2-Trb":"";if(sa)setTimeout(function(){remplir("accueil")},500)}if(v==="produits")setTimeout(function(){pdxVu(el)},0);if(h!=null&&el._h!==h){el._h=h;if(MAPE&&el.contains(MAPE))carteRend();el.innerHTML=h;try{skPose(el)}catch(_){}var mz=el.querySelector(".v2-mapz");if(mz)carteDans(mz);
  /* en grand, rien ne défile : une fiche de moins par page tant que ça dépasse (voir GRP) */
  if(el._gk&&R.classList.contains("v2-grand")&&el.scrollHeight>el.clientHeight+2){var nl=el.querySelectorAll(".v2-li>*").length;if(nl>1){GRP[el._gk]=nl-1;remplir(v)}}}
  /* écran d'attente fini sans que la page change (compte vraiment vide) : on retire le gris quand même */
  if(!!el._sk!==!!el._skS)try{skPose(el)}catch(_){}}
function pasFaite(v){return '<div class="v2-bt"><b>'+esc(nom(v))+"</b>Cette page est en train d’être refaite d’après la maquette.</div>"}
function nom(v){for(var i=0;i<N;i++)if(L[i][0]===v)return L[i][1];return v}
function courant(){return L[((CUR%N)+N)%N][0]}

/* ---------- animation de la roue (même courbe que la maquette : cubic-bezier(.32,.72,0,1)) ---------- */
function bez(x1,y1,x2,y2){function a(a1,a2){return 1-3*a2+3*a1}function b(a1,a2){return 3*a2-6*a1}function c(a1){return 3*a1}
  function cal(t,a1,a2){return((a(a1,a2)*t+b(a1,a2))*t+c(a1))*t}function sl(t,a1,a2){return 3*a(a1,a2)*t*t+2*b(a1,a2)*t+c(a1)}
  return function(x){if(x<=0)return 0;if(x>=1)return 1;var t=x;for(var i=0;i<8;i++){var s=sl(t,x1,x2);if(Math.abs(s)<1e-6)break;t-=(cal(t,x1,x2)-x)/s}return cal(t,y1,y2)}}
var EASE=bez(.32,.72,0,1),RAF=0,ANIM=null;
/* 31/12 12h28 vidéo Cyril (« pas fluide », « les blocs sautent ») : sur un iPhone occupé, une image arrive parfois 0,1 à 0,4 s en retard ;
   le temps d'une animation n'avance plus de plus de 34 ms d'une image à l'autre, sinon tout le mouvement passait en 1 ou 2 images (saut) */
function horl(){var t=0,l=null;return function(ts){if(l!=null){var dt=ts-l;if(dt>0)t+=Math.min(dt,34)}l=ts;return t}}
function va(cible,dur){cancelAnimationFrame(RAF);var p0=POS,H=horl();dur=dur||340;ANIM={c:cible};
  (function pas(ts){var k=Math.min(1,H(ts)/dur);POS=p0+(cible-p0)*EASE(k);dessiner();if(k<1){RAF=requestAnimationFrame(pas);return}
    POS=cible;ANIM=null;arrive()})(performance.now())}
function arrive(){if(EVF)evFerme(true);if(FP)fpFerme(true);var vn=L[((Math.round(POS)%N)+N)%N][0];hpFerme(vn);if(R.classList.contains("v2-grand")&&courant()!==L[((Math.round(POS)%N)+N)%N][0])R.classList.remove("v2-grand");var n=((Math.round(POS)%N)+N)%N;POS=n;CUR=n;dessiner();nbPlus();var v=courant();ssS("pc-v2-v",v);plusMaj();
  /* 25/12 fluidité : la page est posée tout de suite ; l'ancienne page (données, boutons) s'ouvre dessous juste APRÈS l'image d'arrivée,
     sinon son dessin (0,1-0,4 s sur un téléphone lent) figeait la dernière image du glissé */
  requestAnimationFrame(function(){setTimeout(function(){if(courant()!==v||ANIM)return;ancien(v);remplir(v);[150,600].forEach(function(ms){setTimeout(function(){if(courant()===v)remplir(v)},ms)});voisins()},0)})}
/* la page de l'Espace actuel est ouverte dessous (ses données, ses boutons) */
/* 25/12 « tout seul » : l'Accueil du nouvel Espace lit ses données lui-même (PCF2) : l'Accueil d'avant n'est plus ouvert dessous */
var SEUL={accueil:1,planning:1,vehicules:1,monequipe:1,plans:1};/* 2/1 : Véhicules, Équipe, Mes plans se lisent dans leur module ; l’ancienne fenêtre ne s’ouvre plus qu’au toucher d’une ligne ou du + */
/* 25/12 « tout seul » (suite) : ces pages d'avant se redessinent d'elles-mêmes quand on touche leur onglet (devis.js, depenses.js…) :
   un onglet caché suffit pour remettre leurs lignes à jour, sans faire changer de page tout l'Espace d'avant (~0,1-0,3 s de moins) ;
   la toute première fois, la vraie page est ouverte comme avant */
var DOUX1={devis:1,predevis:1,factures:1},DOUX={depenses:1,devis:1,produits:1,reseaux:1,clients:1,factures:1,predevis:1,cotes:1,prix:1,chantiers:1},DVU={};
function ancien(v){var q=/[?&]v2seul=0\b/.test(location.search);if(v==="predevis"&&demo())v="devis";if(SEUL[v]&&!q)return;if(!q&&GEN[v]&&GEN[v].data&&!(DOUX1[v]&&DVU[v])&&(seulP(v)||seulD(v))){if(v==="devis"&&!demo()&&window.PCV&&PCV.frais)try{PCV.frais()}catch(_){}return}if(!q&&v==="reseaux"&&rsSeul())return;
  /* 26/12 vrai compte : Devis, Pré-devis, Factures se redessinent dès la 1re visite sans ouvrir l'ancienne page (vrai.js écrit ses listes même cachées) */
  /* 31/12 nouvel Espace détaché (choix Cyril) : sur le vrai compte, Devis, Pré-devis et Factures se lisent directement (PCV : vrai.js) ;
     plus d'onglet caché qui redessine l'ancienne page dessous à chaque arrivée. Devis redemande seulement sa liste au service si elle a plus de 30 s. */
  if(!q&&!demo()&&DOUX1[v]&&window.PCV&&PCV.frais&&!DVU[v]){if(v==="devis")try{PCV.frais()}catch(_){}return}
  if(DOUX[v]&&!q&&(DVU[v]||(!demo()&&DOUX1[v]))){var tb=d.createElement("button");tb.type="button";tb.hidden=true;tb.setAttribute("role","tab");tb.dataset.v=v;tb.className="v2-doux";d.body.appendChild(tb);try{tb.click()}catch(e){}tb.remove();return}
  DVU[v]=1;var b=$("#nb-"+v);if(b&&b.dataset.v&&b.getAttribute("aria-selected")!=="true"){try{b.click()}catch(e){}}}
/* ouvre la vraie page d'avant dessous (cachée), au moment où une fiche en a besoin */
function ancienF(v){DVU[v]=1;var b=$("#nb-"+v);if(b&&b.dataset.v&&b.getAttribute("aria-selected")!=="true"){try{b.click()}catch(e){}}}
function aller(v){var i=idx(v),o=wrap(i-POS);if(Math.abs(o)<.01){arrive();return}vibre();va(POS+o,340)}

/* 31/12 13h vidéo Cyril : une page voisine préparée juste après l'ouverture datait d'avant l'arrivée des vraies données (Devis à 0,00 €,
   « Rien ici pour l'instant ») et n'était corrigée qu'en arrivant dessus. Les voisines sont donc refaites au repos pendant les 30 s
   qui suivent l'ouverture ou le retour dans l'appli (le moment où les données arrivent), sans jamais gêner un geste */
(function(){var n=0,t=0;function go(){clearInterval(t);n=0;t=setInterval(function(){if(++n>6){clearInterval(t);return}if(!ANIM&&!d.hidden)voisins()},5000)}
  go();d.addEventListener("visibilitychange",function(){if(!d.hidden)go()})})();
/* les pages voisines sont préparées au repos : jamais de page vide pendant un geste */
var tV=0;function voisins(){clearTimeout(tV);tV=setTimeout(function(){(window.requestIdleCallback||function(f){setTimeout(f,40)})(function(){
  /* une voisine par moment libre : jamais une longue tâche qui retarde le geste suivant */
  var K=[-1,1,-2,2];(function un(){var k=K.shift();if(k==null||ANIM)return;var p=L[(((CUR+k)%N)+N)%N];if(p){if(!PAGE[p[0]])page(p[0]);else remplir(p[0])}if(K.length)(window.requestIdleCallback||function(f){setTimeout(f,40)})(un,{timeout:1200})})()},{timeout:1200})},500)}

/* ---------- le geste sur la roue ---------- */
(function(){var x0=0,y0=0,p0=0,on=false,glisse=false,H=[],id=null;
  roue.addEventListener("pointerdown",function(e){if(e.button>0||TS.el)return;on=true;glisse=false;x0=VERT?e.clientY:e.clientX;y0=VERT?e.clientX:e.clientY;H=[[e.timeStamp,x0]];id=e.pointerId;
    if(ANIM){cancelAnimationFrame(RAF);ANIM=null}p0=Math.round(POS)});
  roue.addEventListener("pointermove",function(e){if(!on||e.pointerId!==id)return;var cx=VERT?e.clientY:e.clientX,cy=VERT?e.clientX:e.clientY,dx=cx-x0;
    if(!glisse){if(Math.abs(dx)<6)return;if(Math.abs(cy-y0)>Math.abs(dx)){on=false;return}glisse=true;try{roue.setPointerCapture(id)}catch(_){}}
    H.push([e.timeStamp,cx]);if(H.length>6)H.shift();/* 30/12 Cyril : un peu moins de retenue sur la barre (le doigt fait avancer 1,3 fois plus que sur la page) */POS=p0-Math.max(-1,Math.min(1,dx*1.3/W));dessiner()});
  function fin(e){if(!on)return;on=false;if(!glisse){if(POS!==Math.round(POS))va(Math.round(POS));return}
    var a=H[0],b=H[H.length-1],dt=Math.max(1,b[0]-a[0]),vx=(b[1]-a[1])/dt;if(e&&e.timeStamp-b[0]>80)vx=0;/* px/ms */
    /* 30/12 Cyril « reprends exactement le glisser des pages, mais sur le menu » : glisser la barre = glisser la page.
       La page suit le doigt (1 écran = 1 menu), lâchée après un tiers d'écran ou d'un geste vif la page d'à côté arrive, sinon elle revient ;
       mêmes seuils, même courbe, même durée que le glisser des pages. Toucher un menu l'amène toujours directement. */
    vx*=1.3;var o=POS-p0,cible=p0;if(o>.33||(vx<-.45&&o>.04))cible=p0+1;else if(o<-.33||(vx>.45&&o<-.04))cible=p0-1;
    var reste=Math.abs(cible-POS)*W,dur=Math.abs(vx)>.1?Math.max(220,Math.min(380,2*reste/Math.abs(vx))):340;if(Math.round(cible)!==CUR&&!XG)vibre();va(cible,dur);roue._stop=Date.now()}
  roue.addEventListener("pointerup",fin);roue.addEventListener("pointercancel",fin)})();
/* 28/12 Cyril « glisser gauche / droite sur les pages » : glisser la page = passer au menu d'à côté, dans l'ordre de la roue.
   La page suit le doigt et la roue tourne avec (1 écran = 1 cran). Lâchée après un tiers d'écran, ou d'un geste vif, la page d'à côté arrive ; sinon elle revient.
   Les zones qui glissent déjà de côté gardent leur geste (bande des jours, Planning, carte, listes qui défilent de côté, champs). */
(function(){var G=null;
  function bloque(t){if(!t.closest||t.closest("input,textarea,select,[contenteditable],canvas,.v2-roue,.v2-mapz,[data-v2j],[data-v2pj],.v2-Tcz,[data-v2glisse],.maplibregl-map"))return true;
    for(var e=t;e&&e!==PGS;e=e.parentElement){if(e.scrollWidth>e.clientWidth+2){var ox=getComputedStyle(e).overflowX;if(ox==="auto"||ox==="scroll")return true}}return false}
  function libre(){if(!R.classList.contains("v2")||R.classList.contains("v2-fen")||R.classList.contains("v2-grand")||VERT||TS.el||EVF||FP)return false;
    return !$$("#v2>.v2-lgw:not([hidden]),#v2>.v2-rsw:not([hidden]),#v2>.v2-oc,#v2>.v2-sh:not([hidden])").some(function(w){return getComputedStyle(w).display!=="none"})}
  PGS.addEventListener("touchstart",function(e){G=null;if(e.touches.length!==1||!libre()||bloque(e.target))return;var q=e.touches[0];G={x0:q.clientX,y0:q.clientY,on:false,H:[[e.timeStamp,q.clientX]]}},{passive:true});
  PGS.addEventListener("touchmove",function(e){if(!G)return;var q=e.touches[0],dx=q.clientX-G.x0,dy=q.clientY-G.y0;
    if(!G.on){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(Math.abs(dx)>Math.abs(dy)*1.3){G.on=true;G.x0=q.clientX;dx=0;if(ANIM){cancelAnimationFrame(RAF);ANIM=null}G.p0=Math.round(POS)}else{G=null;return}}
    e.preventDefault();var o=-dx/W;o=Math.max(-1,Math.min(1,o));POS=G.p0+o;dessiner();G.H.push([e.timeStamp,q.clientX]);if(G.H.length>6)G.H.shift()},{passive:false});
  function fin(e){var g=G;G=null;if(!g||!g.on)return;PGS._nocl=Date.now()+400;var a=g.H[0],b=g.H[g.H.length-1],vx=b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0;if(e&&e.timeStamp-b[0]>90)vx=0;
    var o=POS-g.p0,c=g.p0;if(o>.33||(vx<-.45&&o>.04))c=g.p0+1;else if(o<-.33||(vx>.45&&o<-.04))c=g.p0-1;
    var reste=Math.abs(c-POS)*W,dur=Math.abs(vx)>.1?Math.max(220,Math.min(380,2*reste/Math.abs(vx))):340;if(c!==g.p0&&!XG)vibre();va(c,dur)}
  PGS.addEventListener("touchend",fin);PGS.addEventListener("touchcancel",fin);
  PGS.addEventListener("click",function(e){if(PGS._nocl&&Date.now()<PGS._nocl){PGS._nocl=0;e.stopPropagation();e.preventDefault()}},true)})();

/* toucher un menu = il glisse au milieu ; double appui sur celui du milieu = retour à l'Accueil (comme la maquette) */
var DBL=0;
MX.addEventListener("click",function(e){var b=e.target.closest(".v2-m");if(!b)return;if(TS.lp){TS.lp=0;return}if(TS.el)tousFermer();if(roue._stop&&Date.now()-roue._stop<350)return;var i=+b.dataset.i,o=wrap(i-POS);
  if(Math.abs(o)<.5){var t=Date.now();if(DBL&&t-DBL<450){DBL=0;if(courant()!=="accueil")aller("accueil");return}DBL=t;return}DBL=0;vibre();va(POS+o,340)});

/* ---------- 25/12 (maquette) tirer vers le bas pour fermer : toute fenêtre, fiche, feuille ou page en grand du nouvel Espace
   (départ dans le haut de la fenêtre, comme la maquette : 170 px ; au-delà de 110 px elle part, sinon elle revient) ---------- */
(function(){var NOMS=/^(Fermer|Réduire|Réduire le planning|Retour|Retour à la fiche|Retour à la journée)$/;
  function fermeur(){var L=$$('#v2 button[aria-label],html>[class^="v2-"] button[aria-label],html>[class*=" v2-"] button[aria-label]').filter(function(b){
      if(!NOMS.test(b.getAttribute("aria-label")||""))return false;var r=b.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>innerHeight)return false;
      var e=d.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!e&&(e===b||b.contains(e))});
    if(!L.length)return null;L.sort(function(a,b){return a.getBoundingClientRect().top-b.getBoundingClientRect().top});return L[0]}
  function panneau(b){for(var e=b.parentElement;e&&e!==R&&e!==V;e=e.parentElement){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);
      if((cs.position==="fixed"||cs.position==="absolute")&&r.height>innerHeight*.45&&r.width>innerWidth*.8)return e}
    return R.classList.contains("v2-grand")?PGS:null}
  function defile(t,p){for(var e=t;e&&e!==p;e=e.parentElement){if(e.scrollTop>0)return true}return false}
  d.addEventListener("pointerdown",function(e){if(e.button>0||(e.pointerType==="mouse"&&e.buttons!==1))return;if(!R.classList.contains("v2")||R.classList.contains("v2-fen"))return;
    var t=e.target;if(!t.closest||t.closest("input,textarea,select,[contenteditable],.v2-roue,canvas,svg[data-psw]"))return;if(t.closest(".v2-ev>.v2-evb,.v2-lgw>.vl-sh,.v2-rsw>.vl-sh"))return;
    var b,p;if(EVF&&EVF.isConnected&&EVF.classList.contains("v2-crw")){b=plus;p=EVF}else{b=fermeur();if(!b)return;p=panneau(b)}if(!p||!p.contains(t))return;var r=p.getBoundingClientRect();if(e.clientY-r.top>170)return;if(defile(t,p))return;
    var y0=e.clientY,x0=e.clientX,o=p.style.transform||"",dy=0,on=false;
    function set(v,tr,op){p.style.transition=tr;p.style.transform=v==null?o:(o+" translateY("+v+"px)").trim();if(op!=null)p.style.opacity=op}
    function end(){removeEventListener("pointermove",mv,true);removeEventListener("pointerup",up,true);removeEventListener("pointercancel",up,true)}
    function mv(ev){dy=ev.clientY-y0;if(!on){if(dy>8&&dy>Math.abs(ev.clientX-x0))on=true;else if(Math.abs(ev.clientX-x0)>10||dy<-8)end();if(!on)return}set(Math.max(0,dy),"none")}
    function up(){end();if(!on)return;addEventListener("click",function(ev){ev.stopPropagation();ev.preventDefault()},{capture:true,once:true});
      if(dy>110){vibre();set(Math.max(dy,innerHeight*.6),"transform .3s cubic-bezier(.32,.72,0,1),opacity .3s","0");
        setTimeout(function(){try{b.click()}catch(_){}setTimeout(function(){if(p.isConnected){p.style.transition="";p.style.transform=o;p.style.opacity=""}},60)},280)}
      else{set(null,"transform .38s cubic-bezier(.32,.72,0,1)");setTimeout(function(){p.style.transition=""},400)}}
    addEventListener("pointermove",mv,true);addEventListener("pointerup",up,true);addEventListener("pointercancel",up,true)},true)})();
/* ---------- 25/12 (maquette) appui long sur le menu du milieu = « Tous les menus » : les autres menus en ronds sous la roue ;
   toucher = ouvrir la page, glisser un rond sur un menu de la roue = il prend sa place (ordre gardé), Terminé = fermer ---------- */
var TS={lp:0,el:null,tm:0};
function visibles(){var o=[];for(var i=0;i<N;i++){var a=Math.abs(wrap(i-POS));if(a<2.5)o.push(i)}return o}
function tousOuvrir(){if(TS.el)return;vibre();var w=d.createElement("div");w.className="v2-tous";w.setAttribute("role","dialog");w.setAttribute("aria-label","Tous les menus");
  w.innerHTML='<div class="v2-tsc"><p>Glissez un menu sur la roue · touchez pour l’ouvrir</p><div class="v2-tsg"></div></div><button type="button" class="v2-tsf">Terminé</button>';
  V.appendChild(w);TS.el=w;R.classList.toggle("v2-tso",true);tousRemplir();
  w.addEventListener("click",function(e){if(e.target.closest(".v2-tsf")){tousFermer();return}var b=e.target.closest(".v2-tm");if(!b||TS.moved)return;var v=b.dataset.v;tousFermer();aller(v)});
  tousGlisser(w)}
function tousRemplir(){if(!TS.el)return;var vis=visibles(),c=Math.round(POS),h="";
  for(var k=1;k<N;k++){var i=(((c+k)%N)+N)%N;if(vis.indexOf(i)>=0)continue;var p=L[i];h+='<button type="button" class="v2-tm" data-v="'+p[0]+'" data-i="'+i+'">'+menuHTML(p)+"</button>"}
  $(".v2-tsg",TS.el).innerHTML=h}
function tousFermer(){var w=TS.el;if(!w)return;TS.el=null;R.classList.toggle("v2-tso",false);w.classList.add("v2-tsx");setTimeout(function(){w.remove()},260)}
function cible(x,y){var c=Math.round(POS),best=null;visibles().forEach(function(i){if(i===(((c%N)+N)%N))return;var r=MB[i].getBoundingClientRect();if(x>r.left-6&&x<r.right+6&&y>r.top-10&&y<r.bottom+10)best=i});return best}
function tousGlisser(w){var b=null,x0=0,y0=0,fl=null,ci=null,id=null;
  w.addEventListener("pointerdown",function(e){b=e.target.closest(".v2-tm");TS.moved=false;if(!b)return;x0=e.clientX;y0=e.clientY;id=e.pointerId});
  w.addEventListener("pointermove",function(e){if(!b||e.pointerId!==id)return;var dx=e.clientX-x0,dy=e.clientY-y0;
    if(!fl){if(Math.hypot(dx,dy)<8)return;TS.moved=true;try{w.setPointerCapture(id)}catch(_){}var r=b.getBoundingClientRect();fl=b.cloneNode(true);fl.className="v2-tm v2-tfl";fl.style.left=r.left+"px";fl.style.top=r.top+"px";fl._x=r.left;fl._y=r.top;V.appendChild(fl);b.classList.add("v2-tmv");vibre()}
    fl.style.transform="translate("+dx+"px,"+dy+"px) scale(1.08)";var n=cible(e.clientX,e.clientY);if(n!==ci){if(ci!=null&&MB[ci])MB[ci].classList.remove("v2-tcb");ci=n;if(n!=null){MB[n].classList.add("v2-tcb");vibre()}}});
  function fin(){if(!b)return;var src=+b.dataset.i;b.classList.remove("v2-tmv");if(fl){fl.remove();fl=null}if(ci!=null&&MB[ci])MB[ci].classList.remove("v2-tcb");
    if(ci!=null){var v=courant(),t=L[ci];L[ci]=L[src];L[src]=t;try{localStorage.setItem(ORDK,JSON.stringify(L.map(function(p){return p[0]})))}catch(_){}menus();POS=CUR=idx(v);dessiner();tousRemplir();vibre()}
    ci=null;b=null;setTimeout(function(){TS.moved=false},0)}
  w.addEventListener("pointerup",fin);w.addEventListener("pointercancel",fin)}
(function(){var x0=0,y0=0;
  MX.addEventListener("pointerdown",function(e){var b=e.target.closest(".v2-m");clearTimeout(TS.tm);if(!b||TS.el)return;var i=+b.dataset.i;if(Math.abs(wrap(i-POS))>=.5)return;x0=e.clientX;y0=e.clientY;
    TS.tm=setTimeout(function(){TS.lp=1;tousOuvrir()},450)});
  MX.addEventListener("pointermove",function(e){if(Math.hypot(e.clientX-x0,e.clientY-y0)>8)clearTimeout(TS.tm)});
  ["pointerup","pointercancel"].forEach(function(t){MX.addEventListener(t,function(){clearTimeout(TS.tm)})});
  MX.addEventListener("contextmenu",function(e){e.preventDefault()})})();


/* ---------- le haut ---------- */
V.addEventListener("click",function(e){var b=e.target.closest("[data-v2]");if(!b)return;var k=b.dataset.v2;vibre();
  if(k==="compte"){ouvrirMC();return}
  if(k==="chercher"){chercher();return}
  if(k==="notifs"){ouvrirNotifs();return}});

/* ---------- la loupe (maquette) : la pilule s'ouvre en case « Rechercher » à la place de PROCLIK, le clavier de l'Espace monte,
   les écrans trouvés s'affichent en lignes à la place de la page. La recherche est celle de Tout l'Espace (ouvert mais invisible) :
   toucher une ligne = toucher la vraie tuile (mêmes écrans, mêmes retours qu'avant) ; une page de la roue y va par la roue. */
var QF=d.createElement("label");QF.className="v2-qf";QF.innerHTML=ic("loupe",1.7)+'<input type="search" data-sxq autocomplete="off" enterkeyhint="search" placeholder="Rechercher" aria-label="Chercher dans l’Espace">';
$(".v2-haut",V).appendChild(QF);
var QI=$("input",QF),QON=false,QR=d.createElement("div");QR.className="v2-qres";V.appendChild(QR);
function icPage(v){var lab=(PG.filter(function(x){return x[0]===v})[0]||[])[1];return P[lab]?lab:P[v]?v:"chev"}
function chercher(){if(QON)return;QON=true;QI.value="";R.classList.add("v2-q");vibre();QR.innerHTML="";
  if(!(window.PCBarre&&PCBarre.ouvert&&PCBarre.ouvert())){var mb=$('#f2b [data-f2b="menu"]');if(mb)mb.click()}
  setTimeout(function(){if(!QON)return;if(window.PCSaisie&&PCSaisie.ouvre)PCSaisie.ouvre(QI);else QI.focus()},200)}
function finChercher(){if(!QON)return;QON=false;R.classList.remove("v2-q");QI.value="";QR.innerHTML="";try{if(window.PCBarre&&PCBarre.ouvert&&PCBarre.ouvert())PCBarre.ferme()}catch(e){}}
function sansAcc(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
/* écrans trouvés : les pages de la roue d'abord (même nom que la roue), puis les autres écrans de Tout l'Espace */
function qTuiles(){var m=d.getElementById("f2m"),q=sansAcc(QI.value.trim()),R0=[],vu={};if(!q)return R0;
  L.forEach(function(p){if(sansAcc(p[1]).indexOf(q)>-1||sansAcc(p[0]).indexOf(q)>-1){vu[p[0]]=1;R0.push({v:p[0],t:p[1],s:"",page:1})}});
  (m?$$(".rfmo [data-f2m]",m):[]).forEach(function(b){var v=b.dataset.f2m;if(b.hidden||v==="x"||vu[v])return;var nb=$("b",b)||$("span:not(.rf-ri):not(.rfic)",b),sm=$("small",b);vu[v]=1;R0.push({v:v,t:txt(nb)||txt(b),s:sm?txt(sm):"",el:b})});
  return R0}
function qRendu(){var t=QI.value.trim();if(!t){QR.innerHTML="";return}var T=qTuiles();QR._T=T;
  if(!T.length){QR.innerHTML='<div class="v2-cd v2-vd"><b>Aucun écran ne porte ce nom</b>Essayez un autre mot</div>';return}
  QR.innerHTML='<div class="v2-cd v2-li" style="--lh:58px">'+T.slice(0,7).map(function(o,i){
    return '<button type="button" class="v2-l" data-v2qr="'+i+'"><span class="ic">'+ic(icPage(o.v),1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+"</span></div></button>"}).join("")+"</div>"}
function qMaj(){var q=$("#rfm-q");if(q&&q.value!==QI.value){q.value=QI.value;q.dispatchEvent(new Event("input",{bubbles:true}))}setTimeout(qRendu,30)}
QI.addEventListener("input",qMaj);
QI.addEventListener("pc-sxferme",function(e){setTimeout(function(){if(!QI.value.trim()||!(e.detail&&e.detail.garde))finChercher()},30)});
QR.addEventListener("click",function(e){var b=e.target.closest("[data-v2qr]");if(!b)return;var o=QR._T&&QR._T[+b.dataset.v2qr];vibre();if(!o)return;
  if(window.PCSaisie&&PCSaisie.ferme)try{PCSaisie.ferme(true)}catch(_){}
  QON=false;R.classList.remove("v2-q");QI.value="";QR.innerHTML="";
  var fb=function(){try{if(PCBarre&&PCBarre.ouvert&&PCBarre.ouvert())PCBarre.ferme()}catch(_){}};
  if(o.page){fb();aller(o.v);return}
  if(o.v==="reglages"){fb();setTimeout(function(){ouvrirMC()},60);return}
  if(o.el&&o.el.isConnected)o.el.click();[60,250].forEach(function(ms){setTimeout(veille,ms)})});

/* ---------- Mon compte (rond JU) : ambiance + les vrais Réglages de l'Espace en lignes ----------
   Les lignes sont lues dans les vrais Réglages (#menu, rangés en groupes par mon-entreprise.js) : toucher une ligne ouvre
   le vrai réglage tel qu'il marche aujourd'hui ; en le quittant on revient ici, sur la même partie. Rien n'est recopié. */
P.bat="M4 20.5h16M6 20.5V6.2c0-.7.5-1.2 1.2-1.2h5.6c.7 0 1.2.5 1.2 1.2v14.3M14 10h3.8c.7 0 1.2.5 1.2 1.2v9.3M9 8.5h2M9 12h2M9 15.5h2";
P.ecran="M4.5 5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-9A1.5 1.5 0 0 1 4.5 5zM9 20h6M12 17v3";
P.croix="M6.5 6.5l11 11M17.5 6.5l-11 11";P.coche="M5.5 12.5l4 4 9-9.5";
var GR=[["rg-moi","Mon entreprise","bat"],["rg-trav","Mon travail","cle"],["rg-equ","Mon équipe","pers"],["rg-aff","Mon affichage","ecran"],["rg-aide","Aide","bulle"]];
var RG=null,MCs=null,MCret=null,mc=null,MCLE=false;
function mcl(on){R.classList.toggle("v2-mcl",!!on);["xsheet","xscrim"].forEach(function(id){var e=d.getElementById(id);if(!e)return;if(on){e.style.setProperty("opacity","0","important");e.style.setProperty("pointer-events","none","important");e.style.setProperty("transition","none","important")}else{e.style.removeProperty("opacity");e.style.removeProperty("pointer-events");e.style.removeProperty("transition")}})}
/* 26/12 CHOIX Cyril (carte) : dans le nouvel Espace, Mon compte cache Affichage simple et Ma barre du bas (le nouvel Espace n'a ni l'un
   ni l'autre) ; la couleur de l'Espace se règle dans Ambiance, « Mes couleurs » ouvre donc directement la couleur du formulaire. L'Espace normal garde tout. */
var MCCACHE={"m-simple":1,"rg-barre":1};
function lireRg(cb){var m=$("#menu");if(!m){cb(RG||{});return}mcl(1);m.click();
  var n=0;(function att(){var ok=$("#x-in #rg-moi")&&$("#x-in #rl-qv");if(!ok&&n++<25){setTimeout(att,60);return}if(n<99){n=99;setTimeout(att,260);return}
    var o={};GR.forEach(function(g){var c=$("#x-in #"+g[0]);o[g[0]]=c?$$(":scope>button",c).filter(function(b){return !b.hidden&&b.id&&!MCCACHE[b.id]}).map(function(b){var t=$("b",b),sm=$("small",b);var sw=b.querySelector(".sw");return {id:b.id,n:txt(t||b),s:sm?txt(sm):"",sw:sw?sw.classList.contains("on"):null}}):[]});
    var fc=$("#x-in #rg-fcoul");GR.forEach(function(g){(o[g[0]]||[]).forEach(function(x,i,L){if(x.id==="rg-coul"){if(fc){var t=$("b",fc),sm=$("small",fc);L[i]={id:"rg-fcoul",n:t?txt(t):"Couleur de mon formulaire",s:sm?txt(sm):"",sw:null}}else L.splice(i,1)}})});
    RG=o;try{X.xclose()}catch(e){}setTimeout(function(){mcl(0)},80);cb(o)})()}
(function pre(n){setTimeout(function(){if(RG)return;if(d.hidden||fenOuverte()||autreFen()||(mc&&mc.classList.contains("on"))||R.classList.contains("v2-hp")){if(n<6)pre(n+1);return}
  var go=function(){if(!RG&&!fenOuverte()&&!autreFen()&&!R.classList.contains("v2-hp"))lireRg(function(){})};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2000});else go()},n?5000:7000)})(0);
/* ---------- 24/12 nuit : les AMBIANCES bloquées dans la maquette (Mon compte › Ambiance), en variables de couleur ----------
   Auto · Jour (11 couleurs, Sans fond / Barre grise) · Graphite · Bleu nuit · Pétrole (barre des menus Sans fond / Barre) ·
   Sauge · Ardoise · Lavande · Mauve (Blocs Verre / Blanc, Fond Mat / Ombre / Fumé) · Liseuse (11 couleurs, traits fins).
   Valeurs relevées au pixel sur la maquette. Les ambiances sombres passent aussi l'ancien Espace (fenêtres dessous) en nuit. */
/* palettes des ambiances : v2-ambiances.js (PCAMB), chargé avant ce fichier */
var AMBK="pc-v2-amb",AMBL=PCAMB.AMBL,JCL=PCAMB.JCL,NUI=PCAMB.NUI,MAT=PCAMB.MAT,AMB=null;
function hx(c){return PCAMB.hx(c)}
function xh(a){return PCAMB.xh(a)}
function mix(c,d2,t){return PCAMB.mix(c,d2,t)}
function deep(c){return PCAMB.deep(c)}
function ambLit(){if(AMB)return AMB;var o={};try{o=JSON.parse(localStorage.getItem(AMBK)||"{}")||{}}catch(e){}
  if(!o.a)o.a=R.getAttribute("data-theme")==="dark"?"g":"jour";AMB={a:o.a,jc:o.jc||"acier",js:o.js||"n",ns:o.ns||"t",bl:o.bl||"",fd:o.fd||"mat",lc:o.lc||"petrole",hb:o.hb||"b"};return AMB}
function ambNuitAuto(){var h=new Date().getHours();return h>=20||h<7}
function ambVars(){return PCAMB.vars(ambLit(),ambNuitAuto())}
var AMBV=[],AMBTC="";
function ambBande(c){if(!d.body)return;var sb=d.createElement("div");sb.setAttribute("aria-hidden","true");sb.style.cssText="position:fixed;left:0;right:0;top:0;height:max(env(safe-area-inset-top,0px),12px);background:"+c+";z-index:2147483101;pointer-events:none";d.body.appendChild(sb);requestAnimationFrame(function(){setTimeout(function(){sb.remove()},150)})}
function ambAppliquer(){var o=ambVars(),st=R.style;AMBV.forEach(function(k){if(!(k in o.V))st.removeProperty(k)});AMBV=Object.keys(o.V);AMBV.forEach(function(k){st.setProperty(k,o.V[k])});
  ["jour","nuit","mat","lis","lisc","alb","sep","cha","lisd","lie"].forEach(function(c){R.classList.toggle("v2-a-"+c,(" "+o.cls+" ").indexOf(" "+c+" ")>=0)});
  /* 29/12 Cyril : haut de la page couleur des blocs (de base) ou couleur de la page (option « hb:p » de Mon compte › Ambiance) */
  R.classList.toggle("v2-hbp",ambLit().hb==="p");
  /* nouvel Accueil (v2-accueil-image.js) : il change avec l'ambiance (teintés = Accueil d'avant, couleur du Jour) → on le redessine */
  try{if(typeof PAGE!=="undefined"&&PAGE.accueil&&PAGE.accueil.innerHTML){PAGE.accueil._h=null;remplir("accueil")}}catch(_){}
  var dk=R.getAttribute("data-theme")==="dark";if(o.dk!==dk&&window.pcTheme){try{pcTheme()}catch(e){}}
  var m=d.querySelector('meta[name="theme-color"]'),tc=o.V["--v-bg"]||getComputedStyle(R).getPropertyValue("--v-bg").trim()||"#F2F3F4";
  /* 29/12 23h31 Cyril : haut de l'Accueil à la couleur des blocs → la bande de l'heure aussi (sauf « Comme avant ») */
  if(/(^| )v2-a-(alb|sep|lisd|cha)( |$)/.test(R.className)&&!R.classList.contains("v2-tab")&&ambLit().hb!=="p"){var cb=getComputedStyle(R).getPropertyValue("--cp-bloc").trim();if(cb)tc=cb}
  NBTC=tc;nbPlus();
  /* 27/12 l'iPhone (appli de l'écran d'accueil) ne relit pas une couleur changée sur place : on remplace la balise par une neuve */
  if(!m||m.content!==tc){var m2=d.createElement("meta");m2.name="theme-color";m2.content=tc;if(m)m.parentNode.replaceChild(m2,m);else d.head.appendChild(m2)}
  /* 27/12 l'iPhone (iOS 26) relit la couleur de la bande de l'heure seulement quand un calque apparaît ou disparaît tout en haut :
     au changement d'ambiance, on pose une fine bande de la nouvelle couleur (il la relit dès qu'elle apparaît) puis on l'enlève 0,15 s après (27/12 13h : 0,6 s se voyait) */
  /* 30/12 Cyril : bande de l'heure pas à la couleur des blocs à l'ouverture (cookie d'avant = couleur de la page) → au 1er passage aussi, si la couleur posée à l'ouverture n'est pas la bonne, on pose la bande (et encore 0,9 s après) */
  var tc0=(d.cookie.match(/(?:^|; )pc-v2-tc=(#[0-9a-fA-F]{3,8})/)||[])[1]||"";if(!AMBTC&&tc0&&tc0.toUpperCase()!==tc.toUpperCase()){AMBTC=tc0;setTimeout(function(){if(AMBTC===tc)ambBande(tc)},900)}
  if(AMBTC&&AMBTC!==tc){var sb=d.createElement("div");sb.setAttribute("aria-hidden","true");sb.style.cssText="position:fixed;left:0;right:0;top:0;height:max(env(safe-area-inset-top,0px),12px);background:"+tc+";z-index:2147483101;pointer-events:none";d.body.appendChild(sb);requestAnimationFrame(function(){setTimeout(function(){sb.remove()},150)})}AMBTC=tc;
  /* 27/12 l'iPhone lit la couleur de la bande de l'heure à l'ouverture : on la garde pour la poser dès la prochaine (index.html) */
  if(!/(^|; )pc-v2-tc=/.test(d.cookie)||d.cookie.indexOf("pc-v2-tc="+tc)<0){try{d.cookie="pc-v2-tc="+tc+";path=/;max-age=31536000;SameSite=Lax"}catch(e){}}}
function ambPose(k,v){var A=ambLit();A[k]=v;try{localStorage.setItem(AMBK,JSON.stringify(A))}catch(e){}ambAppliquer();vibre();dessineMC()}
var AMSW={"auto": "linear-gradient(135deg,#f4f5f7 0 50%,#2c2e33 50% 100%)", "jour": "radial-gradient(120% 90% at 50% 0%,#fdfdfe,#dfe2e6)", "sep": "radial-gradient(120% 90% at 50% 0%,#fbf9f4,#e4dccf)", "min": "radial-gradient(120% 90% at 50% 0%,#2b3442,#12161c)", "g": "radial-gradient(120% 90% at 50% 0%,#3a3c42,#0a0b0d)", "b": "radial-gradient(120% 90% at 50% 0%,#34496e,#080e1a)", "p": "radial-gradient(120% 90% at 50% 0%,#225159,#051316)", "sauge": "#4f5850", "ardoise": "#57707A", "lavande": "#979DAB", "mauve": "#C5BAC4", "lis": "radial-gradient(circle,#1f4a47 0 52%,#ece7da 54% 60%,#1f4a47 62%)"};
function segMC(lab,k,opts,cur){return '<div class="v2-mcs"><span>'+lab+'</span><div class="sg">'+opts.map(function(o){return '<button type="button" data-mco="'+k+':'+o[0]+'" class="'+(cur===o[0]?"on":"")+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>'}).join("")+"</div></div>"}
function dotsMC(k,cur){var c=JCL.filter(function(x){return x[0]===cur})[0]||JCL[0];return '<div class="v2-mcc"><span>Couleur · <b>'+esc(c[1])+'</b></span></div><div class="v2-mcd">'+JCL.map(function(x){return '<button type="button" data-mco="'+k+':'+x[0]+'" class="'+(cur===x[0]?"on":"")+'" aria-label="'+esc(x[1])+'" aria-pressed="'+(cur===x[0])+'" style="background:'+x[2]+'"></button>'}).join("")+"</div>"}
function ambUI(){var A=ambLit(),a=A.a,h='<div class="v2-mca">';h+='<div class="v2-mcg">'+AMBL.map(function(x){return '<button type="button" class="am'+(a===x[0]?" on":"")+'" data-mca="'+x[0]+'" aria-pressed="'+(a===x[0])+'"><i style="background:'+AMSW[x[0]]+'"></i><span>'+x[1]+"</span></button>"}).join("")+"</div>";
  if(a==="jour")h+=dotsMC("jc",A.jc)+segMC("Style","js",[["n","Sans fond"],["b","Barre grise"]],A.js);
  else if(NUI[a])h+=segMC("Barre des menus","ns",[["n","Sans fond"],["t","Barre"]],A.ns);
  else if(MAT[a])h+=segMC("Blocs","bl",[["verre","Verre"],["blanc","Blanc"]],A.bl||(a==="sauge"||a==="ardoise"?"verre":"blanc"))+segMC("Fond","fd",[["mat","Mat"],["ombre","Ombre"],["fume","Fumé"]],A.fd);
  else if(a==="lis")h+=dotsMC("lc",A.lc);
  /* 29/12 Cyril : « on met ça de base et celle d'avant en option » (ambiances du nouvel Accueil : Jour, Sépia, Graphite, Liseuse, Minuit) */
  if(/(^| )v2-a-(alb|sep|lisd|cha)( |$)/.test(R.className))h+=segMC("Haut","hb",[["b","Couleur des blocs"],["p","Comme avant"]],A.hb);
  return h+"</div>"}
function nomCompte(){var s=String(F.salut&&F.salut()||"").replace(/^Bon(jour|soir)\s*/,"").replace(/[!.,]/g,"").trim();return s||"Mon compte"}
function ligneMC(ico,n,sm,attr,gros,sw){return '<button type="button" class="v2-mcln'+(gros?" g":"")+'" '+attr+(sw!=null?' role="switch" aria-checked="'+!!sw+'"':"")+'><span class="i">'+ic(ico,1.5)+'</span><span class="t"><b>'+esc(n)+"</b>"+(sm?"<small>"+esc(sm)+"</small>":"")+'</span>'+(sw!=null?'<span class="v2-mcsw'+(sw?" on":"")+'"></span>':'<span class="c">'+ic("chev",1.6)+"</span>")+"</button>"}
/* 26/12 : les réglages qui sont des interrupteurs (Contrats d'entretien, Affichage simple, Aides à l'écran…) montrent leur état
   et basculent sur place : le vrai bouton des Réglages est touché en coulisse, puis l'état est relu. */
function mcSw(id){var m=$("#menu");if(!m)return;mcl(1);m.click();var n=0;
  (function att(){var b=$("#x-in #"+id);if(!b&&n++<25){setTimeout(att,60);return}
    if(b)b.click();setTimeout(function(){var sw=b&&b.querySelector(".sw"),v=sw?sw.classList.contains("on"):null;
      if(RG)GR.forEach(function(g){(RG[g[0]]||[]).forEach(function(x){if(x.id===id)x.sw=v})});try{X.xclose()}catch(_){}setTimeout(function(){mcl(0)},80);dessineMC()},120)})()}
function dessineMC(){if(!mc)return;var h="";
  h+='<button type="button" class="v2-mcx" data-mc="x" aria-label="Fermer">'+ic("croix",1.6)+"</button>";
  if(!MCs){h+='<div class="v2-mch"><span class="ju">'+esc(initiales())+'</span><div><b>'+esc(nomCompte())+"</b><small>Mon compte</small></div></div>";
    h+='<div class="v2-mctt">Ambiance</div>'+ambUI();
    h+='<div class="v2-mctt">Réglages</div><div class="v2-mccd">'+(RG?GR.filter(function(g){return (RG[g[0]]||[]).length}).map(function(g){var L=RG[g[0]];return ligneMC(g[2],g[1],"",'data-mcs="'+g[0]+'"')}).join(""):'<div class="v2-mcatt">Un instant…</div>')+"</div>"}
  else{var g=GR.filter(function(x){return x[0]===MCs})[0]||GR[0],L=(RG&&RG[g[0]])||[];
    h+='<div class="v2-mch"><span class="ju">'+ic(g[2],1.5)+'</span><div><b>'+esc(g[1])+"</b><small>Mon compte · "+(L.length+(g[0]==="rg-moi"?1:0))+" réglage"+(L.length+(g[0]==="rg-moi"?1:0)>1?"s":"")+"</small></div></div>";
    h+='<div class="v2-mctt">Réglages</div><div class="v2-mccd">'+L.map(function(x){return ligneMC(g[2],x.n,x.s,'data-mcr="'+esc(x.id)+'"'+(x.sw!=null?' data-mcsw="1"':""),1,x.sw)}).join("")+
      /* 30/12 18h14 CHOIX Cyril (carte) : l'adresse du formulaire de demande se règle ici ; elle sert au « Partager » du bas de la page Devis */
      (g[0]==="rg-moi"?(MCLE?'<div class="v2-mcle"><b>Adresse de mon formulaire</b><input type="url" inputmode="url" autocomplete="url" placeholder="https://votre-site.fr/devis" value="'+esc(dvLien())+'" aria-label="Adresse de mon formulaire"><div class="bt"><button type="button" class="go" data-mclien="ok">Enregistrer</button><button type="button" data-mclien="x">Annuler</button></div></div>'
        :ligneMC("bulle","Adresse de mon formulaire",dvLien()?dvLien().replace(/^https?:\/\//,""):"Pour partager votre lien de demande de devis",'data-mclien="ed"',1)):"")+"</div>";
    h+='<button type="button" class="v2-mcb" data-mc="ret">'+ic("ret",1.7)+"<span>Mon compte</span></button>"}
  var pn=$(".v2-mcp",mc);if(pn._h!==h){pn._h=h;pn.innerHTML=h}}
function ouvrirMC(sec){if(MOW)moFerme();if(MMW)mmFerme();if(CPW)cpFerme();if(!mc){mc=d.createElement("div");mc.className="v2-mc";mc.innerHTML='<div class="v2-mcv" data-mc="x"></div><div class="v2-mcp" role="dialog" aria-label="Mon compte"></div>';R.appendChild(mc);
    mc.addEventListener("click",function(e){var t=e.target,b;
      if((b=t.closest("[data-mca]"))){ambPose("a",b.dataset.mca);return}
      if((b=t.closest("[data-mco]"))){var kv=b.dataset.mco.split(":");ambPose(kv[0],kv[1]);return}
      if((b=t.closest("[data-mcs]"))){MCs=b.dataset.mcs;vibre();dessineMC();return}
      if((b=t.closest("[data-mclien]"))){vibre();var kl=b.dataset.mclien;if(kl==="ok"){var il=$(".v2-mcle input",mc),vl=(il&&il.value||"").trim();if(vl&&!/^https?:\/\//i.test(vl))vl="https://"+vl;
        if(vl&&!/^https?:\/\/[^\s\/]+\.[^\s]+$/i.test(vl)){if(il){il.classList.add("err");il.focus()}return}try{if(vl)localStorage.setItem("pc-v2-lien",vl);else localStorage.removeItem("pc-v2-lien")}catch(_){}if(X.toast)X.toast(vl?"Lien enregistré":"Lien retiré",vl?"Il sert au bouton Partager de la page Devis.":"");dvLkRedessine()}
        MCLE=kl==="ed";dessineMC();if(MCLE){var i2=$(".v2-mcle input",mc);if(i2)setTimeout(function(){i2.focus()},60)}return}
      if((b=t.closest("[data-mcr]"))){vibre();var id=b.dataset.mcr;if(b.hasAttribute("data-mcsw")){mcSw(id);return}if(id==="m-achats"){fermerMC();aller("prix");return}ouvrirRg(id);return}
      if((b=t.closest("[data-mc]"))){vibre();if(b.dataset.mc==="ret"&&MCs){MCs=null;dessineMC();return}fermerMC();return}})}
  MCs=sec||null;MCLE=false;dessineMC();void mc.offsetWidth;mc.classList.add("on");R.classList.add("v2-mco");
  if(!RG)setTimeout(function(){if(mc.classList.contains("on")&&!RG)lireRg(function(){dessineMC()})},380)}
function fermerMC(){if(!mc)return;mc.classList.remove("on");R.classList.remove("v2-mco")}
function ouvrirRg(id){var sec=MCs;fermerMC();RG=null;var m=$("#menu");if(!m)return;mcl(1);m.click();
  var n=0;(function att(){var b=$("#x-in #"+id);if(!b&&n++<20){setTimeout(att,60);return}mcl(0);if(!b)return;MCret={s:sec};b.click();if(id==="v-compte")setTimeout(cpFen,60);setTimeout(mcVeille,450)})()}
/* 26/12 Mon compte (mot de passe, appareils) : la fenêtre noire de vrai.js reste ouverte mais cachée (html.v2-cpo) ; cette feuille au style
   du nouvel Espace écrit dans ses vrais champs et touche ses vrais boutons (#vgo, #vpart, #vsort). Déconnecter = 2e appui pour confirmer. */
var CPW=null,MOW=null;
/* 26/12 Mes options au nouveau style : options branchées puis à découvrir (données de mes-options.js) ; toucher = la fiche de l'option
   (celle d'avant, en feuille par fmVeille) ; « ‹ Mes options » y revient. */
function moFen(){var M=window.PCMesOptions;if(!M||!M.v2liste||/[?&]v2seul=0\b/.test(location.search)||!R.classList.contains("v2"))return false;
  var L=M.v2liste();MOW={};var w=$(".v2-mow",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-mow";V.appendChild(w);w.addEventListener("click",moClic)}
  var on=L.filter(function(o){return o.on}),off=L.filter(function(o){return !o.on});
  var tu=function(o){return '<button type="button" class="v2-mot'+(o.on?" on":"")+'" data-v2mo="'+esc(o.k)+'"><span class="v2-moi">'+o.i+"</span><span class=\"v2-mon\"><b>"+esc(o.n)+"</b><small>"+esc(o.c)+"</small></span></button>"};
  w.innerHTML=rsTete("Mon compte","Mes options",on.length?on.length+" branchée"+(on.length>1?"s":"")+" sur votre Espace":"Ce que votre Espace peut faire pour vous")+
    (on.length?'<span class="vl-h">Branchées</span><div class="v2-mog">'+on.map(tu).join("")+"</div>":"")+
    (off.length?'<span class="vl-h">À découvrir</span><div class="v2-mog">'+off.map(tu).join("")+"</div>":"")+
    rsPied("",'<button type="button" class="vl-b go" data-v2rsw="x">Fermer</button>');
  w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso");return true}
function moFerme(){MOW=null;var w=$(".v2-mow",V);if(w){w.hidden=true;w.innerHTML=""}if(!RSW&&!DC&&!FAF&&!DVR&&!CPW&&R.classList.contains("v2-rso"))MMW||R.classList.remove("v2-rso")}
function moClic(e){var b=e.target.closest("[data-v2mo],[data-v2rsw]");if(!b||!MOW)return;vibre();
  if(b.hasAttribute("data-v2rsw")){moFerme();return}var k=b.getAttribute("data-v2mo");moFerme();try{PCMesOptions.detail(k)}catch(_){}}
/* 27/12 Mon matériel au nouveau style (Cyril « Oui ») : feuille du bas comme Mes options, avec ce qui a été validé le 10/12 —
   machines des marques (nom de la marque en petit, trait de sa couleur, rond d'état vert / jaune / rouge, date d'entrée),
   marques → familles → modèles pour en ajouter une, outils avec combien et où. Mêmes données et même enregistrement
   que la grille d'avant (PCMonMat.v2). Seule la liste défile au doigt ; le haut, la recherche et les boutons restent. */
var MMW=null;
function mmFen(){var M=window.PCMonMat&&PCMonMat.v2;if(!M||/[?&]v2seul=0\b/.test(location.search)||!R.classList.contains("v2"))return false;
  MMW={M:M,S:M.etat(),v:"l",sel:null,q:"",mk:null,fam:null,id:null,neuf:0,e:"ok",dt:"",arm:0,y:{}};
  var w=$(".v2-mmw",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-mmw";V.appendChild(w);w.addEventListener("click",mmClic);
    w.addEventListener("input",function(e){if(!MMW)return;var t=e.target;if(t.hasAttribute("data-v2mmq")){MMW.q=t.value||"";mmListe()}else if(t.hasAttribute("data-v2mmd"))MMW.dt=t.value})}
  /* la liste des Réglages (ouverte en coulisse pour toucher « Mon matériel ») se referme : à la fin, Mon compte revient à sa place */
  if(surListe()){try{X.xclose()}catch(_){}}
  mmRendu();w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso");return true}
function mmFerme(){MMW=null;var w=$(".v2-mmw",V);if(w){w.hidden=true;w.innerHTML=""}if(!RSW&&!DC&&!FAF&&!DVR&&!CPW&&!MOW&&R.classList.contains("v2-rso"))R.classList.remove("v2-rso")}
function mmMots(t){return MMW.M.sans(t).split(/[^a-z0-9]+/).filter(Boolean)}
function mmQt(k){var o=MMW.S[k];return o&&o.q>0?o.q:0}
function mmEt(e){var x=MMW.M.E.filter(function(y){return y[0]===e})[0];return x?x[1]:""}
/* tuiles : la forme de Mes options (rond + nom + petite phrase) ; les machines gardent la marque en petit, le trait et le rond d'état */
function mmTo(o){var q=mmQt(o.k),ou=q&&MMW.S[o.k].ou;return '<button type="button" class="v2-mot v2-mmt'+(q?" on":"")+(MMW.sel===o.k?" sel":"")+'" data-v2mm="t:'+esc(o.k)+'" aria-pressed="'+(q>0)+'"><span class="v2-moi">'+o.i+'</span><span class="v2-mon"><b>'+esc(o.n)+"</b><small>"+(q?"× "+q+(ou?" · "+esc(ou):""):"Pas encore")+"</small></span></button>"}
function mmTm(x,att,sm,et){return '<button type="button" class="v2-mot v2-mmm" style="--mk:'+PCMACH.couleur(x.m)+'" '+att+'><span class="v2-moi">'+MMW.M.ic(x.k)+(et?'<i class="v2-mme v2-mme-'+et+'"></i>':"")+'</span><span class="v2-mon"><em>'+esc(PCMACH.court(x.m))+"</em><b>"+esc(x.r)+'</b><i class="v2-mmtr"></i><small>'+esc(sm)+"</small></span></button>"}
function mmTma(m){var x=MMW.M.mach(m);return x?mmTm(x,'data-v2mm="m:'+esc(m.id)+'"',mmEt(m.e)+(m.d?" · "+MMW.M.jour(m.d):""),m.e):""}
function mmVide(t,s){return '<div class="v2-mmv"><b>'+esc(t)+"</b><small>"+esc(s)+"</small></div>"}
/* le contenu qui défile (redessiné seul pendant la recherche : la case garde le clavier) */
function mmCorps(){var W=mmMots(MMW.q),h="";
  if(MMW.v==="l"){var Ma=MMW.S._mach.filter(function(m){if(!W.length)return true;var x=MMW.M.mach(m),n=MMW.M.sans(x?x.m+" "+x.r+" "+MMW.M.nom(m.k):"");return W.every(function(w){return n.indexOf(w)>=0})}),
      O=MMW.M.outils().filter(function(o){if(!W.length)return true;var n=MMW.M.sans(o.n);return W.every(function(w){return n.indexOf(w)>=0})});
    if(!W.length&&window.PCMACH)h+='<span class="vl-h">Machines'+(Ma.length?" · "+Ma.length:"")+'</span><div class="v2-mog"><button type="button" class="v2-mot v2-mma" data-v2mm="add"><span class="v2-moi">'+ic("plus",1.8)+'</span><span class="v2-mon"><b>Ajouter une machine</b><small>Makita, Hilti…</small></span></button>'+Ma.map(mmTma).join("")+"</div>";
    else if(Ma.length)h+='<span class="vl-h">Machines · '+Ma.length+'</span><div class="v2-mog">'+Ma.map(mmTma).join("")+"</div>";
    if(O.length)h+='<span class="vl-h">Outils'+(W.length?" · "+O.length:"")+'</span><div class="v2-mog">'+O.map(mmTo).join("")+"</div>";
    if(!O.length&&!Ma.length)h+=mmVide("Aucun outil « "+MMW.q.trim()+" »","Essayez un autre mot");return h}
  /* choisir une machine : marques → familles → modèles, ou la recherche (référence, marque) */
  var LQ=PCMACH.liste,mk=MMW.mk,fam=MMW.fam,tm=function(x){return mmTm(x,'data-v2mm="c:'+esc(x.id)+'"',x.c||x.p||"")};
  if(MMW.q.trim()){var R2=PCMACH.cherche(MMW.q,function(k){return MMW.M.nom(k)}).filter(function(x){return !mk||x.m===mk});return R2.length?'<div class="v2-mog">'+R2.slice(0,40).map(tm).join("")+"</div>":mmVide("Aucune machine « "+MMW.q.trim()+" »","Essayez la référence")}
  if(!mk)return '<div class="v2-mog">'+PCMACH.marques.map(function(x){return '<button type="button" class="v2-mot v2-mmk" style="--mk:'+x.c+'" data-v2mm="k:'+esc(x.m)+'"><span class="v2-mon"><b>'+esc(x.t||x.m)+'</b><i class="v2-mmtr"></i><small>'+x.n+" machines</small></span></button>"}).join("")+"</div>";
  if(!fam)return '<div class="v2-mog">'+MMW.M.fams.map(function(y){var n=LQ.filter(function(x){return x.m===mk&&MMW.M.fam(x.k)===y[0]}).length;return n?'<button type="button" class="v2-mot v2-mmm v2-mmf" style="--mk:'+PCMACH.couleur(mk)+'" data-v2mm="f:'+y[0]+'"><span class="v2-moi">'+MMW.M.ic(y[2])+'</span><span class="v2-mon"><b>'+esc(y[1])+"</b><small>"+n+" modèle"+(n>1?"s":"")+"</small></span></button>":""}).join("")+"</div>";
  return '<div class="v2-mog">'+LQ.filter(function(x){return x.m===mk&&MMW.M.fam(x.k)===fam}).map(tm).join("")+"</div>"}
function mmListe(){var c=$(".v2-mmw .v2-mmsc",V);if(c){c.innerHTML=mmCorps();c.scrollTop=0}}
function mmNb(){var S=MMW.S,n=Object.keys(S).filter(function(k){return k!=="_mach"&&S[k]&&S[k].q>0}).length,m=S._mach.length;return {o:n,m:m,t:n+m}}
function mmRendu(){var w=$(".v2-mmw",V);if(!w||!MMW)return;var M=MMW.M,h="",sc=$(".v2-mmsc",w);if(sc)MMW.y[MMW.v+(MMW.mk||"")+(MMW.fam||"")]=sc.scrollTop;
  var cherche=function(ph){return '<div class="vl-card"><label class="vl-q">'+ic("loupe",1.6)+'<input type="search" data-v2mmq value="'+esc(MMW.q)+'" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'" enterkeyhint="search" autocomplete="off"></label></div>'};
  if(MMW.v==="l"){var N=mmNb(),o=MMW.sel&&MMW.S[MMW.sel];
    h=rsTete("Mon compte","Mon matériel",N.t?(N.o?N.o+" outil"+(N.o>1?"s":""):"")+(N.o&&N.m?" · ":"")+(N.m?N.m+" machine"+(N.m>1?"s":""):"")+" · à prendre sur vos chantiers":"Ce que vous avez au dépôt ou dans le camion")+
      cherche("Chercher un outil")+'<div class="v2-mmsc">'+mmCorps()+"</div>"+
      (o?'<div class="vl-card v2-mmed"><div class="vl-r"><span class="v2-moi">'+M.ic(MMW.sel)+'</span><span class="vl-k">'+esc(M.nom(MMW.sel))+'</span><div class="vl-st"><button type="button" data-v2mm="q-" aria-label="Un de moins">−</button><label><b>'+o.q+'</b></label><button type="button" data-v2mm="q+" aria-label="Un de plus">+</button></div></div>'+
        '<div class="vl-r"><div class="vl-seg">'+M.OU.map(function(u){return '<button type="button" data-v2mm="ou:'+esc(u)+'" class="'+(o.ou===u?"on":"")+'" aria-pressed="'+(o.ou===u)+'">'+esc(u)+"</button>"}).join("")+"</div></div></div>"
       :'<span class="fm-p v2-mmh">Touchez les outils que vous avez, puis dites combien et où.</span>')+
      rsPied('<button type="button" class="vl-b" data-v2rsw="x">Annuler</button>','<button type="button" class="vl-b go" data-v2mm="ok">Enregistrer'+(N.t?" ("+N.t+")":"")+"</button>")}
  else if(MMW.v==="c"){var mo=PCMACH.marques.filter(function(x){return x.m===MMW.mk})[0],fy=MMW.fam&&M.fams.filter(function(y){return y[0]===MMW.fam})[0],
      nf=fy?PCMACH.liste.filter(function(x){return x.m===MMW.mk&&M.fam(x.k)===MMW.fam}).length:0;
    h=rsTete("Mon matériel","Ajouter une machine",mo?(fy?mo.m+" · "+fy[1]+" · "+nf+" modèle"+(nf>1?"s":""):mo.m+" · "+mo.n+" machines"):"Choisissez la marque")+
      cherche(MMW.mk?"Chercher chez "+MMW.mk:"Marque ou référence")+'<div class="v2-mmsc">'+mmCorps()+"</div>"+
      rsPied('<button type="button" class="vl-b" data-v2mm="ret">'+(MMW.mk?"‹ "+(MMW.fam?MMW.mk:"Marques"):"‹ Mon matériel")+"</button>","")}
  else{var m=MMW.S._mach.filter(function(y){return y.id===MMW.id})[0],x=m&&M.mach(m)||{m:"",r:"Machine",p:"",k:"autre"};
    h=rsTete("Mon matériel",(x.m+" "+x.r).trim(),(x.p||"")+(m&&m.d?(x.p?" · ":"")+"depuis le "+M.jour(m.d):""))+
      '<span class="vl-h">État</span><div class="vl-seg v2-mmes">'+M.E.map(function(y){return '<button type="button" data-v2mm="e:'+y[0]+'" class="'+(MMW.e===y[0]?"on":"")+'" aria-pressed="'+(MMW.e===y[0])+'"><i class="v2-mme v2-mme-'+y[0]+'"></i>'+esc(y[1])+"</button>"}).join("")+"</div>"+
      '<div class="vl-card"><div class="vl-r"><span class="vl-k">Entrée dans le stock</span><input type="date" class="v2-mmdt" data-v2mmd value="'+esc(MMW.dt)+'" max="'+M.auj()+'" aria-label="Entrée dans le stock"></div>'+
      '<div class="vl-r"><button type="button" class="v2-mmdel'+(MMW.arm?" on":"")+'" data-v2mm="del">'+(MMW.arm?"Touchez encore pour retirer":"Retirer cette machine")+"</button></div></div>"+
      '<span class="fm-p">Une machine en réparation ou en panne passe « à louer » sur vos chantiers.</span>'+
      rsPied('<button type="button" class="vl-b" data-v2mm="fan">Annuler</button>','<button type="button" class="vl-b go" data-v2mm="fok">Enregistrer</button>')}
  w.classList.toggle("v2-mmf",MMW.v==="f");w.innerHTML=h;var s2=$(".v2-mmsc",w),y=MMW.y[MMW.v+(MMW.mk||"")+(MMW.fam||"")];if(s2&&y)s2.scrollTop=y}
function mmFiche(id,neuf){var m=MMW.S._mach.filter(function(y){return y.id===id})[0];if(!m)return;MMW.v="f";MMW.id=id;MMW.neuf=neuf?1:0;MMW.e=m.e||"ok";MMW.dt=m.d||MMW.M.auj();MMW.arm=0;mmRendu()}
function mmClic(e){var b=e.target.closest("[data-v2mm],[data-v2rsw]");if(!b||!MMW)return;vibre();
  if(b.hasAttribute("data-v2rsw")){if(MMW.v==="l"){mmFerme();return}if(MMW.v==="f"&&MMW.neuf)MMW.S._mach=MMW.S._mach.filter(function(y){return y.id!==MMW.id});MMW.v="l";MMW.q="";mmRendu();return}
  var a=b.getAttribute("data-v2mm"),k=a.indexOf(":")>0?a.slice(a.indexOf(":")+1):"",S=MMW.S,M=MMW.M;a=a.split(":")[0];
  if(a==="t"){if(!(S[k]&&S[k].q>0)){S[k]={q:1,ou:(S[k]&&S[k].ou)||""};MMW.sel=k}else MMW.sel=MMW.sel===k?null:k;mmRendu();return}
  if(a==="q-"||a==="q+"){var o=MMW.sel&&S[MMW.sel];if(!o)return;o.q=Math.max(0,Math.min(99,o.q+(a==="q+"?1:-1)));if(!o.q){delete S[MMW.sel];MMW.sel=null}mmRendu();return}
  if(a==="ou"){var o2=MMW.sel&&S[MMW.sel];if(o2)o2.ou=o2.ou===k?"":k;mmRendu();return}
  if(a==="ok"){M.enregistrer(S);mmFerme();return}
  if(a==="add"){MMW.v="c";MMW.mk=null;MMW.fam=null;MMW.q="";mmRendu();return}
  if(a==="m"){mmFiche(k);return}
  if(a==="k"){MMW.mk=k;MMW.fam=null;MMW.q="";mmRendu();return}
  if(a==="f"){MMW.fam=k;MMW.q="";mmRendu();return}
  if(a==="ret"){MMW.q="";if(MMW.fam)MMW.fam=null;else if(MMW.mk)MMW.mk=null;else MMW.v="l";mmRendu();return}
  if(a==="c"){var x=PCMACH.liste.filter(function(y){return y.id===k})[0];if(!x)return;var m={id:"m"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mid:x.id,k:x.k,d:M.auj(),e:"ok"};
    S._mach.unshift(m);MMW.q="";MMW.mk=null;MMW.fam=null;mmFiche(m.id,1);return}
  if(a==="e"){MMW.e=k;mmRendu();return}
  if(a==="del"){if(!MMW.arm){MMW.arm=1;mmRendu();setTimeout(function(){if(MMW&&MMW.arm&&MMW.v==="f"){MMW.arm=0;mmRendu()}},3500);return}
    S._mach=S._mach.filter(function(y){return y.id!==MMW.id});MMW.v="l";mmRendu();return}
  if(a==="fan"){if(MMW.neuf)S._mach=S._mach.filter(function(y){return y.id!==MMW.id});MMW.v="l";mmRendu();return}
  if(a==="fok"){var m2=S._mach.filter(function(y){return y.id===MMW.id})[0];if(m2){if(MMW.e!==m2.e)m2.dc=M.auj();m2.e=MMW.e;m2.d=MMW.dt||m2.d}MMW.v="l";mmRendu();return}}
function cpFen(){var vo=$(".vov:not([hidden])");if(!vo||!$("#vgo",vo)){return}CPW={arme:"",err:""};R.classList.add("v2-cpo");
  var w=$(".v2-cpw",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-cpw";V.appendChild(w);w.addEventListener("click",cpClic);
    w.addEventListener("input",function(e){var f=e.target.getAttribute("data-v2cp"),r=f&&d.getElementById(f);if(r)r.value=e.target.value})}
  var t=$("#vov-t small"),ent=t?txt(t):"";cpRendu(ent);w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso");
  (function veil(){if(!CPW)return;var o=$(".vov:not([hidden])");if(!o||!$("#vgo",o)){cpFerme(1);return}var e=d.getElementById("verr"),et=e?txt(e):"",g=d.getElementById("vgo");
    var we=$("[data-v2cpe]",w);if(we&&we.textContent!==et){we.textContent=et;we.hidden=!et;var rr=$(".v2-cpr",w);if(rr)rr.classList.toggle("v2-cpx",!!et)}var wb=$('[data-v2cb="go"]',w);if(wb&&g)wb.disabled=!!g.disabled;setTimeout(veil,250)})()}
function cpRendu(ent){var w=$(".v2-cpw",V);if(!w||!CPW)return;var ch=function(id,ph){return '<div class="fm-r"><label class="fm-c"><input type="password" data-v2cp="'+id+'" placeholder="'+esc(ph)+'" aria-label="'+esc(ph)+'" autocomplete="'+(id==="vo"?"current-password":"new-password")+'" autocapitalize="off" autocorrect="off" spellcheck="false"></label></div>'};
  var rg=$(".vov:not([hidden]) #vn2"),p=rg&&rg.nextElementSibling,regle=p&&p.tagName==="P"?txt(p):"";
  w.innerHTML=rsTete("Mon compte","Mon compte",ent||"Mot de passe et appareils connectés")+
    '<span class="vl-h">Changer mon mot de passe</span><div class="vl-card fm-card">'+ch("vo","Mot de passe actuel")+ch("vn1","Nouveau mot de passe")+ch("vn2","Retapez le nouveau")+"</div>"+
    (regle?'<span class="fm-p v2-cpr">'+esc(regle)+"</span>":"")+'<span class="fm-err" data-v2cpe hidden></span>'+
    '<span class="vl-h">Mes appareils</span><div class="vl-card fm-card">'+
      '<div class="fm-r"><button type="button" class="fm-f fm-bt" data-v2cb="part"><span class="fm-bl">'+(CPW.arme==="part"?"Touchez encore pour confirmer":"Déconnecter mes autres appareils")+'<small>Un téléphone perdu ? Celui-ci reste connecté.</small></span><i>›</i></button></div>'+
      '<div class="fm-r"><button type="button" class="fm-f fm-bt v2-cprg" data-v2cb="sort"><span class="fm-bl">'+(CPW.arme==="sort"?"Touchez encore pour confirmer":"Me déconnecter de cet appareil")+'<small>Les demandes gardées sur cet appareil sont effacées.</small></span><i>›</i></button></div></div>'+
    rsPied('<button type="button" class="vl-b" data-v2rsw="x">Fermer</button>','<button type="button" class="vl-b go" data-v2cb="go">Changer</button>')}
function cpFerme(deja){CPW=null;var w=$(".v2-cpw",V);if(w){w.hidden=true;w.innerHTML=""}R.classList.remove("v2-cpo");
  if(!deja){var x=d.getElementById("vov-x");if(x&&$(".vov:not([hidden])"))x.click()}
  if(!RSW&&!DC&&!FAF&&!DVR&&!MOW&&R.classList.contains("v2-rso"))MMW||R.classList.remove("v2-rso")}
function cpClic(e){var b=e.target.closest("[data-v2cb],[data-v2rsw]");if(!b||!CPW)return;vibre();
  if(b.hasAttribute("data-v2rsw")){cpFerme();return}var k=b.getAttribute("data-v2cb");
  if(k==="go"){var g=d.getElementById("vgo");if(g&&!g.disabled)g.click();return}
  if(CPW.arme!==k){CPW.arme=k;var ent=$(".v2-cpw .vl-s",V);cpRendu(ent?txt(ent):"");return}
  var r=d.getElementById(k==="part"?"vpart":"vsort");CPW.arme="";if(r)r.click();if(k==="sort")cpFerme(1)}
function surListe(){var x=$("#xsheet"),g=$("#x-in #rg-moi"),t=$("#x-t");return !!(x&&x.classList.contains("on")&&g&&t&&txt(t)==="Réglages")}
function mcVeille(){if(!MCret)return;var x=$("#xsheet"),ouvert=(x&&x.classList.contains("on"))||!!$(".sheet.on")||!!$(".vov:not([hidden])")||!!MOW||!!MMW;
  if(surListe()){try{X.xclose()}catch(e){}var s2=MCret.s;MCret=null;setTimeout(function(){ouvrirMC(s2)},120);return}
  if(!ouvert){var s3=MCret.s;MCret=null;ouvrirMC(s3);return}setTimeout(mcVeille,300)}

/* ---------- la cloche : les nouveautés de l'Espace (nouveaux pré-devis, mêmes que les notifications d'avant), même fenêtre que Mon compte ;
   toucher une ligne = l'ouvrir (le pré-devis), et elle est marquée lue comme avant. Rien de nouveau = phrase calme. */
var NO=null,NOL=[];
function ouvrirNotifs(){var N=[];try{N=(window.PCNotif&&PCNotif.nouveaux?PCNotif.nouveaux():[])||[]}catch(e){}NOL=N;var C=[];try{C=choses()}catch(e){}
  if(!NO){NO=d.createElement("div");NO.className="v2-mc v2-no";NO.innerHTML='<div class="v2-mcv" data-no="x"></div><div class="v2-mcp" role="dialog" aria-label="Notifications"></div>';R.appendChild(NO);
    NO.addEventListener("click",function(e){var t=e.target,b;
      if((b=t.closest("[data-nol]"))){var n=NOL[+b.dataset.nol];vibre();fermerNotifs();if(n&&n.contact){var a=d.createElement("button");a.type="button";a.hidden=true;a.setAttribute("data-vc",n.contact);d.body.appendChild(a);try{a.click()}finally{a.remove()}[80,300].forEach(function(ms){setTimeout(veille,ms)})}return}
      if((b=t.closest("[data-noa]"))){vibre();fermerNotifs();aller("accueil");return}
      if(t.closest("[data-no]")){vibre();fermerNotifs()}})}
  var h='<button type="button" class="v2-mcx" data-no="x" aria-label="Fermer">'+ic("croix",1.6)+"</button>"+
    '<div class="v2-mch"><span class="ju">'+ic("cloche",1.5)+'</span><div><b>Notifications</b><small>'+(N.length?N.length+" nouvelle"+(N.length>1?"s":""):"Tout est lu")+"</small></div></div>";
  if(N.length)h+='<div class="v2-mctt">Nouveau</div><div class="v2-mccd">'+N.slice(0,8).map(function(n,i){return ligneMC("eclair",n.client||n.nom||n.titre||"Nouveau pré-devis",["Pré-devis prêt",n.resume||n.titre||"",n.ville||""].filter(Boolean).join(" · "),'data-nol="'+i+'"',1)}).join("")+"</div>";
  else h+='<div class="v2-mctt">Rien de nouveau</div><div class="v2-mccd">'+ligneMC("ok","Aucune nouvelle notification",C.length?C.length+" chose"+(C.length>1?"s":"")+" à faire sur l’Accueil":"Tout est à jour",C.length?"data-noa":"data-no",1)+"</div>";
  var pn=$(".v2-mcp",NO);pn.innerHTML=h;void NO.offsetWidth;NO.classList.add("on");R.classList.add("v2-mco")}
function fermerNotifs(){if(!NO)return;NO.classList.remove("on");R.classList.remove("v2-mco")}

/* ---------- le rond + : créer selon la page ---------- */
var PLUS={};
function plusMaj(){}
/* 25/12 (Cyril, comme la maquette) : appui long sur le + = la goutte s'étire, Dicter à gauche, Scanner à droite ;
   on glisse sans lâcher, lâcher = lancer, revenir au centre = annuler (même geste que celui validé le 14/12) */
(function(){var tm=null,G=null,x0=0,dx=0,ch=null,k=0,raf=0,GX=74,BR=26,PR=29;
  function scanOk(){try{return !!F.deposer&&(!F.clikyOn||F.clikyOn())}catch(e){return false}}
  function ouvre(){plus._long=true;vibre();ch=null;dx=0;
    G=d.createElement("div");G.className="v2-gt";G.innerHTML='<svg class="v2-gts" aria-hidden="true"><path/></svg>'+
      '<span class="v2-gtb v2-gtl">'+ic("mic",1.6)+'</span>'+(scanOk()?'<span class="v2-gtb v2-gtr">'+ic("scan",1.6)+"</span>":"");
    R.appendChild(G);R.classList.toggle("v2-gto",true);k=0;var H=horl();
    (function an(ts){var p=Math.min(1,H(ts)/500);k=1-Math.pow(1-p,3);dessine();if(G&&p<1)raf=requestAnimationFrame(an)})(performance.now())}
  function dessine(){if(!G)return;var r=plus.getBoundingClientRect(),o=G.getBoundingClientRect(),cx=r.left+r.width/2-o.left,cy=r.top+r.height/2-o.top,W=innerWidth,Hh=innerHeight;
    var sv=$(".v2-gts",G);sv.setAttribute("width",W);sv.setAttribute("height",Hh);sv.setAttribute("viewBox","0 0 "+W+" "+Hh);
    var path="",L=[[$(".v2-gtl",G),-1,"mic"],[$(".v2-gtr",G),1,"scan"]];
    L.forEach(function(q){if(!q[0])return;var on=ch===q[2],tire=on?Math.max(0,Math.min(8,(Math.abs(dx)-GX)*.2))*q[1]:0,bx=cx+q[1]*GX*k+tire,sc=on?1.06:1;
      q[0].style.transform="translate("+(bx-BR)+"px,"+(cy-BR)+"px) scale("+(sc*(.4+.6*k))+")";q[0].style.opacity=k;q[0].classList.toggle("on",on);
      var h=15*(1-.35*k),a=cx+q[1]*(PR-6),b=bx-q[1]*(BR-6),m=(a+b)/2;path+="M"+a+","+(cy-h)+" C"+m+","+(cy-h*.55)+" "+m+","+(cy-h*.55)+" "+b+","+(cy-h*.8)+" L"+b+","+(cy+h*.8)+" C"+m+","+(cy+h*.55)+" "+m+","+(cy+h*.55)+" "+a+","+(cy+h)+" Z "});
    $("path",sv).setAttribute("d",path)}
  function choisir(x){dx=x-x0;var n=dx<-34?"mic":dx>34&&$(".v2-gtr",G)?"scan":null;if(n!==ch){ch=n;if(n)vibre()}dessine()}
  function ferme(lancer){cancelAnimationFrame(raf);var g=G,c=ch;G=null;R.classList.toggle("v2-gto",false);if(g){g.classList.add("v2-gtf");setTimeout(function(){g.remove()},220)}
    if(!lancer||!c)return;if(c==="mic"){dcFen()}else{try{F.deposer()}catch(e){}}}
  plus.addEventListener("pointerdown",function(e){if(e.button>0)return;plus._long=false;x0=e.clientX;clearTimeout(tm);try{plus.setPointerCapture(e.pointerId)}catch(x){}tm=setTimeout(ouvre,380)});
  plus.addEventListener("pointermove",function(e){if(G)choisir(e.clientX)});
  plus.addEventListener("pointerup",function(){clearTimeout(tm);if(G)ferme(true)});
  plus.addEventListener("pointercancel",function(){clearTimeout(tm);if(G)ferme(false)});
  plus.addEventListener("contextmenu",function(e){e.preventDefault()});
  plus.addEventListener("click",function(e){if(plus._long){e.stopImmediatePropagation();e.preventDefault();plus._long=false}},true)})();
plus.addEventListener("click",function(){vibre();if(EVF&&EVF.classList.contains("v2-crw")){evFerme();return}var v=courant(),f=PLUS[v];if(f&&f()!==false)return;if(window.PCF2&&PCF2.cree){crFen();return}if(window.PCEP&&PCEP.agir)PCEP.agir("ep-creer")});

/* ---------- une fenêtre de l'Espace actuel ouverte par-dessus (fiche pas encore redessinée) ---------- */
/* sous-page ouverte dans l'ancienne page (fiche chantier, Messages reçus…) : on la montre telle quelle jusqu'au retour */
function ficheVue(){return $$("#chx>.chw-p,#chx>.chw-sous,.view .rs-ret").some(function(b){if(b.classList.contains("chw-p")&&courant()==="chantiers")return false;var w=b.closest(".view");return w&&!w.closest("#v2,[data-rxk]")&&getComputedStyle(w).display!=="none"})}
function fenOuverte(){return !!$(CPW?"#xsheet.on,.sheet.on,.pcov:not([hidden]):not(.vov)":"#xsheet.on,.sheet.on,.pcov:not([hidden])")||ficheVue()}
/* 26/12 : le panneau commun « Ajouter des photos » (ajout.js, déjà au-dessus de tout) n'est plus une fenêtre d'avant : le nouvel Espace reste visible dessous */
function autreFen(){return [].some.call(d.body.children,function(e){if(e===V||e===plus||e.id==="rfnav"||(QON&&(e.id==="f2m"||e.classList.contains("f2")))||/^sx/.test(e.id)||e.id==="pc-ouv"||e.id==="pc-ouk"/* 27/12 : l'écran d'ouverture n'est pas une fenêtre d'avant (sinon le nouvel Espace se cachait 1 s et l'ancien se voyait) */||e.id==="aj-dim"||e.id==="aj-m"||/scrim/.test(e.className+" "+e.id))return false;var c=getComputedStyle(e);if(c.position!=="fixed"||c.display==="none"||c.visibility==="hidden"||+c.opacity<.5)return false;var r=e.getBoundingClientRect();return r.top<innerHeight*.3&&r.bottom>innerHeight*.7&&r.left<innerWidth*.3&&r.right>innerWidth*.7})}

/* 24/12 nuit : peau des écrans de l'ancien Espace encore ouverts dessous (voir v2-peau.css). En Jour, tout ce qui est encore
   noir (boutons ronds, tuiles « Ajouter », barres d'outils, haut des fenêtres) prend la couleur du thème ; les grands blocs
   deviennent des cartes claires. On ne regarde que quand l'écran a changé (pas de boucle), et on n'écrit qu'une classe absente. */
var PEAU=0,PEAUmo=null;
function dki(e){$$("*",e).forEach(function(k){var q=k.getBoundingClientRect();if(q.width<14||q.width>140||q.height>140)return;var b2=/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(getComputedStyle(k).backgroundColor);if(b2&&(b2[4]==null||+b2[4]>.6)&&.3*b2[1]+.59*b2[2]+.11*b2[3]>200)k.classList.add("v2-dki")})}
function peauPasse(){PEAU=0;if(!R.classList.contains("v2-a-jour"))return;var Z=$$(".view.rf-act,#xsheet.on,.sheet.on,#rfout,.rfout,#f2b,.mo-pan");
  Z.forEach(function(z){if(!z.getClientRects().length)return;var L=[z].concat($$("*",z));for(var i=0;i<L.length&&i<1500;i++){var e=L[i];if(e.classList.contains("v2-dkb")||e.classList.contains("v2-dks")||e.classList.contains("v2-dkf")||e.classList.contains("v2-dkh"))continue;var cs0=getComputedStyle(e);if(/invert/.test(cs0.filter)&&e.getBoundingClientRect().width>250){e.classList.add("v2-dkh");dki(e);continue}
    var cs=getComputedStyle(e),bg=cs.backgroundColor,m=/rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?/.exec(bg);if(!m||(m[4]!=null&&+m[4]<.6))continue;
    var lu=.3*m[1]+.59*m[2]+.11*m[3];if(lu>70)continue;var r=e.getBoundingClientRect();if(r.width<14||r.height<14)continue;if(e.closest(".v2-dkb"))continue;
    if(e.tagName==="IMG"||e.tagName==="CANVAS"||e.tagName==="VIDEO"||cs.backgroundImage!=="none"||cs.filter!=="none"||(r.width>=innerWidth-2&&r.height>=innerHeight*.8))continue;
    var tn=e,tw=d.createTreeWalker(e,4),nd;while((nd=tw.nextNode())){if(nd.nodeValue.trim()&&nd.parentElement.getClientRects().length){tn=nd.parentElement;break}}var cm=/rgba?\((\d+), (\d+), (\d+)/.exec(getComputedStyle(tn).color),cl=cm?(.3*cm[1]+.59*cm[2]+.11*cm[3]):0;
    if(r.width>250&&r.height>90){if(cl>170){e.classList.add("v2-dkb");dki(e)}else e.classList.add("v2-dkf")}
    else e.classList.add("v2-dks")}})}
function peauVeille(on){if(on&&!PEAUmo&&window.MutationObserver){PEAUmo=new MutationObserver(function(){if(!PEAU)PEAU=setTimeout(peauPasse,180)});PEAUmo.observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});peauPasse()}
  if(!on&&PEAUmo){PEAUmo.disconnect();PEAUmo=null}}

/* 24/12 nuit : les 12 parties du chantier (Fournitures, Planning, Plan, Travaux, Réserves, Photos, Notes, Conversation, Finances,
   Documents, Client…) gardent le haut du nouvel Espace : JU / PROCLIK / loupe, la roue, puis la carte « Alpes Kiné · Fournitures »
   avec le chiffre de la partie, comme la fiche. Le contenu dessous reste le vrai (mêmes boutons), aux couleurs de l'ambiance. */
var SH=null,SHh="";
function sousOk(){if(courant()!=="chantiers"||$("#xsheet.on,.sheet.on,.pcov:not([hidden])"))return false;var V=vueOld("chantiers");if(!V||getComputedStyle(V).display==="none")return false;var w=$("#chx>.chw-sous",V);return !!(w&&w.getClientRects().length&&$("#rfpgh .rfb",V))}
/* 25/12 sous-pages du chantier en lignes comme les autres pages (choix du coordinateur, la maquette ne les dessine pas).
   Une sous-page à la fois : Fournitures d'abord. Chaque ligne appuie sur la vraie tuile ; l'ajout d'un article remplit le vrai
   formulaire (#ch-fa, #ch-fq) et l'envoie ; le + reprend la barre d'outils de la sous-page (#rfout). ?v2sl=0 remet l'ancien contenu. */
var SL=null,SLh="",SLOFF=/[?&]v2sl=0/.test(location.search)||ssG("pc-v2-sl0")==="1";if(/[?&]v2sl=0/.test(location.search))ssS("pc-v2-sl0","1");if(/[?&]v2sl=1/.test(location.search))ssS("pc-v2-sl0","0");
var SLIC={liste:"Achats",ach:"eur",liv:"Véhicules",prix:"eur",mat:"Produits"};
function slVu(e){return !!(e&&e.getClientRects().length)}
function slT(e){if(!e)return "";var c=e.cloneNode(true);$$("small,i,svg",c).forEach(function(x){x.remove()});return txt(c)}
/* une sous-page = ce qu'elle a le droit de contenir (ok) + ses lignes ; si autre chose est affiché, l'ancien contenu reste (rien de perdu) */
var SLS=[
 ["four","#ch-four,#jr-four",function(w){if(!$("#ch-four .fo-tus>.fo-tu",w))return null;return $$(".fo-tus>.fo-tu,#jr-four .jr-go",w).filter(function(b){return slVu(b)||b.closest("#jr-four")}).map(function(b){var jr=b.classList.contains("jr-go"),k2=b.getAttribute("data-fotu")||(b.hasAttribute("data-cmnew2")?"cmd":""),pt=$(".fo-pt",b),st=jr?"Au comptoir du fournisseur":txt($("small",b));
   return {e:b,t:jr?txt(b):txt($("b",b)),s:pt?txt(pt)+" à voir · "+st:st,al:!!pt,ico:jr?"ok":k2==="cmd"?"Devis":SLIC[k2]||"Achats",r:jr?"":"voir ›"}})}],
 ["docs",".ch-dos",function(w){return $$(".ch-dos-t",w).map(function(b){var n=txt($(".ch-dos-n",b)),v=b.classList.contains("vide");return {e:b,t:txt($("b",b)),s:v?"Rien pour l’instant":txt($("small",b)),ico:"Devis",r:n?n+(+n>1?" documents":" document"):"",mu:v}})}],
 ["equipe","#cp-tg",function(w){var o=[],tp=$("#cp-tpl",w);if(slVu(tp))o.push({e:tp,t:"Plan des réserves",s:$$("[data-rlg]",tp).map(function(x){return txt(x)}).join(" · "),ico:"Mes plans",r:"voir ›"});
   $$("#cp-tg>.ch-st[data-rtg]",w).forEach(function(b){var al=b.classList.contains("rf-dk");o.push({e:b,t:txt($("b",b)),s:txt($("small",b)),al:al,ico:al?"cloche":"ok",r:"voir ›"})});return o}],
 ["photo","#ch-phx",function(w){if($$("#ch-phx>*",w).some(function(x){return slVu(x)&&!x.matches(".phx-t")}))return null;return $$("#ch-phx>.phx-t",w).filter(slVu).map(function(b){if(!b.hasAttribute("data-php"))return {e:b,t:txt(b).replace(/^\+(\d+)\s*/,"+$1 "),s:"Voir toutes les pièces",ico:"photo",r:"voir ›"};var im=$(".phx-im",b),bg=im?getComputedStyle(im).backgroundImage:"",u=/url\(["']?([^"')]+)/.exec(bg||""),ig=im&&$("img",im);return {e:b,t:txt($("b",b)),s:txt($("small",b)),img:u?u[1]:ig?ig.src:"",ico:"photo",r:txt($(".phx-d",b))}})}],
 ["fin",".fng-w",function(w){var o=[],hd=$(".fng-h",w);if(hd)o.cap=txt($("b",hd))+" · "+txt($("span",hd));$$(".fnl-c",w).forEach(function(b){var k=b.dataset.rfr;o.push({e:b,t:txt($(".fnl-l b",b)),s:txt($("small",b)),r:txt($(".fnl-l strong",b))||"voir ›",ico:k==="pieces"?"Devis":k==="out"?"Produits":"eur",al:!!$(".fnl-ko",b)&&false})});return o}],
 ["cli",".card",function(w){var c=$(".ch-cli",w);if(!c)return null;var sp=$$("span",c).map(function(x){return txt(x)}),o=[{t:txt($("b",c)),s:sp[0]||"",ico:"Clients"}],IC={tel:"tel",sms:"Réseaux",mail:"Réseaux",route:"nav"};
   $$(".ch-acts [data-cact]",w).forEach(function(b){var k=b.dataset.cact;o.push({e:b,t:slT(b),s:k==="tel"||k==="sms"?sp[2]||"":k==="route"?sp[1]||"":"",ico:IC[k]||"Réseaux",r:"›"})});
   var dos=$("[data-chdos]",w);if(dos)o.push({e:dos,t:slT(dos),s:"Devis, factures, documents",ico:"Devis",r:"voir ›"});return o}],
 ["notes","#ch-notes",function(w){var o=$$("#ch-notes>.n",w).map(function(n){return {e:n,t:slT(n),s:txt($("small",n)),ico:"Devis"}}),h=$("#ch-notes>h3",w);if(h)o.cap=txt(h);if(!o.length)o.push({t:"Aucune note pour l’instant",s:"Touchez + pour en ajouter une",ico:"Devis"});return o}],
 /* 26/12 Planning du chantier : le mois comme la page Planning (Mois) + l'équipe en ronds ; chaque appui touche le vrai jour / la vraie personne */
 ["agenda",".chag-hero,#ch-agdates,.chag-mo,.chag2",function(w){var mo=$("#chag-mo",w),g=mo&&$(".rfmg",mo);if(!g)return null;var D=$$(".rf-mb",g);if(D.length<28||D.length%7)return null;
   var els=[],o=[],nom=txt($(".chw-t b",w)).replace(/^(Cabinet|SCI|M\.|Mme|Mr)\s+/,""),ix=function(e){els.push(e);return els.length-1};
   var W=[];for(var i=0;i<D.length;i+=7)W.push(D.slice(i,i+7).map(function(b){return {i:ix(b),n:txt($("span",b)),ot:b.classList.contains("rf-ot"),we:b.classList.contains("rf-we"),auj:b.classList.contains("rf-on"),ch:$$(".rf-pts i",b).length+$$(".rf-br",b).length}}));
   var pm=$('[data-agmo="-1"]',mo),pp=$('[data-agmo="1"]',mo),T=$$("#chag2>button",w).filter(slVu).map(function(b){var sm=$("small",b),ii=$(".ch-sti",b);return {i:ix(b),a:ii&&!$("svg",ii)?txt(ii):"",p:b.id==="ch-agplus",t:txt($("b",b)),s:sm?txt(sm):"",al:!!(sm&&sm.classList.contains("chag-np"))}});
   o.html={k:"agenda",mois:mo.getAttribute("data-mois")||"",pm:pm?ix(pm):-1,pp:pp?ix(pp):-1,W:W,T:T,nom:nom};o.els=els;return o}],
 /* 26/12 Plan du chantier : le vrai dessin dans une carte blanche, les chiffres en une ligne ; toucher le dessin ou le + = Ouvrir le plan */
 ["plan",".ch-hero,#ch-plan",function(w){var c=$("#ch-plan",w);if(!c)return null;var ok=[].slice.call(c.children).every(function(x){return !slVu(x)||x.matches(".row,svg,.pcstats,.btn,.hint,p")});if(!ok)return null;
   var els=[],o=[],op=$("[data-openplan]",c),row=$(".row",c),pill=row&&$(".pill",row),S=$$(":scope>svg",c).filter(slVu)[0];
   if(op)els.push(op);o.els=els;
   o.html={k:"plan",t:row?txt($("b",row)):"Plan",pill:pill?txt(pill):"",svg:S?S.outerHTML.replace(/\bid="([^"]+)"/g,'id="v2c-$1"').replace(/url\(#/g,"url(#v2c-").replace(/href="#/g,'href="#v2c-'):"",st:$$(".pcstats>div",c).map(function(x){return [txt($("b",x)),txt($("span",x))]}),hint:txt($(".hint",c)),op:op?0:-1,ol:op?txt(op):""};return o}],
 ["trav","#ch-trav,.rf-pgr",function(w){if($(".ch-ed",w))return null;var o=$$("#ch-trav .ch-o",w).filter(slVu).map(function(r){var nm=$(".nm",r),f=r.classList.contains("trw-fini");return {e:$("[data-omod]",r)||r,t:slT(nm),s:txt($("small",nm)),r:txt($(".pc",r)),ico:f?"ok":"Chantiers",mu:f}}),pg=$(".rf-pgr",w);if(slVu(pg))o.pgo=txt($("span",pg));return o}]];
function slSpec(V){var w=$("#chx>.chw-sous",V);if(!w)return null;var pane=$("#ch-pane",w)||w;
  for(var i=0;i<SLS.length;i++){var S=SLS[i],ok=S[1];if(!$(ok.split(",").map(function(x){return "#ch-pane>"+x.trim()}).join(","),w)&&!$(ok,pane))continue;
    var bad=[].slice.call(pane.children).concat(pane===w?[]:[].slice.call(w.children).filter(function(c){return c!==pane})).some(function(c){if(!slVu(c)||/^(SCRIPT|STYLE)$/.test(c.tagName)||c.matches(".vexemple,.rfpgh,#rfpgh,.pk-v,.cf-go"))return false;return !c.matches(ok)});
    if(bad)continue;var rows=S[2](w);if(!rows)continue;return {k:S[0],rows:rows,w:w}}
  return null}
function slRendu(V){var sp=SLOFF?null:slSpec(V),on=!!sp;if(R.classList.contains("v2-sl")!==on)R.classList.toggle("v2-sl",on);
  if(!on){if(SL&&!SL.hidden){SL.hidden=true;SLh=""}return}
  if(!SL){SL=d.createElement("div");SL.className="v2-sl";V2().appendChild(SL);
    SL.addEventListener("click",function(e){var pb=e.target.closest("[data-v2slp]");if(pb){vibre();SL._pg=(SL._pg||0)+(+pb.dataset.v2slp);SLh="";slRendu(vueOld("chantiers"));return}
      var po=e.target.closest("[data-v2slo]");if(po){vibre();var g=$("#chx>.chw-sous .rf-pgr ."+(po.dataset.v2slo==="p"?"rf-pgp":"rf-pgs"),vueOld("chantiers"));if(g)g.click();[80,300].forEach(function(ms){setTimeout(veille,ms)});return}
      var se=e.target.closest("[data-v2se]");if(se){vibre();var s3=slSpec(vueOld("chantiers")),el=s3&&s3.rows.els&&s3.rows.els[+se.dataset.v2se];if(el)el.click();[80,300,700].forEach(function(ms){setTimeout(veille,ms)});return}
      var b=e.target.closest("[data-v2sl]");if(!b)return;vibre();var V1=vueOld("chantiers"),a=b.dataset.v2sl;
      if(a==="add"){var fa=d.getElementById("ch-fa"),ia=$('[data-v2si="ch-fa"]',SL);if(fa&&ia&&ia.value.trim()){var f=d.getElementById("ch-ff");if(f){if(f.requestSubmit)f.requestSubmit();else{var bt=$("button",f);if(bt)bt.click()}}setTimeout(function(){$$("[data-v2si]",SL).forEach(function(i){var r=d.getElementById(i.dataset.v2si);i.value=r?r.value:""});veille()},150)}else if(ia)try{ia.focus()}catch(_){}return}
      var s2=slSpec(V1),r=s2&&s2.rows[+a];if(r&&r.e)r.e.click();[80,300,700].forEach(function(ms){setTimeout(veille,ms)})});
    SL.addEventListener("input",function(e){var i=e.target.closest("[data-v2si]");if(!i)return;var r=d.getElementById(i.dataset.v2si);if(!r)return;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(r,i.value);try{r.dispatchEvent(new Event("input",{bubbles:true}))}catch(_){}})}
  if(SL._key!==sp.k){SL._key=sp.k;SL._pg=0;SL._k=0}
  var exE=$(".vexemple",V),ex=exE&&exE.getClientRects().length?txt($("b",exE)||exE).replace(/\.$/,"")+" · rien n’est encore branché ici":"";
  if(sp.rows.html){var hh=slPerso(sp.rows.html);if(hh!==SLh){SLh=hh;SL.innerHTML=hh}SL.hidden=false;slCale(sp.rows.html);return}
  var T=sp.rows,fa=sp.k==="four"&&d.getElementById("ch-fa"),fq=fa&&d.getElementById("ch-fq");
  var tous=T.length,k=SL._k||tous,np=Math.max(1,Math.ceil(tous/k)),pg=Math.min(SL._pg||0,np-1),i0=pg*k;T=T.slice(i0,i0+k);
  var h=(fa?'<div class="v2-slf"><label class="fm-c"><input type="text" data-v2si="ch-fa" placeholder="'+esc(fa.placeholder||"Ajouter un article")+'" autocomplete="off"></label>'+(fq?'<label class="fm-c q"><input type="text" inputmode="decimal" data-v2si="ch-fq" placeholder="'+esc(fq.placeholder||"Qté")+'" autocomplete="off"></label>':"")+'<button type="button" class="v2-slb" data-v2sl="add" aria-label="Ajouter">'+ic("plus",1.8)+"</button></div>":"")+
    (ex?'<div class="v2-slx">'+esc(ex)+"</div>":"")+(sp.rows.cap?'<div class="v2-slc">'+esc(sp.rows.cap)+"</div>":"")+'<div class="v2-cd v2-li" style="--lg:0">'+T.map(function(r,i){var tg=r.e?"button":"div",al=r.al;
      var icn=r.img?'<span class="ic im" style="background-image:url(&quot;'+esc(r.img)+'&quot;)"></span>':'<span class="ic'+(al?" dk":"")+'">'+(al?"<span>"+ic(r.ico,1.5)+"</span>":ic(r.ico,1.4))+"</span>";
      return "<"+tg+(r.e?' type="button"':"")+' class="v2-l'+(r.mu?" mu":"")+'"'+(r.e?' data-v2sl="'+(i+i0)+'"':"")+">"+icn+'<div class="x"><b>'+esc(r.t)+"</b>"+(r.s?'<span class="v2-cap">'+esc(r.s)+"</span>":"")+'</div><div class="r">'+(r.r?'<span class="v2-cap or">'+esc(r.r)+"</span>":"")+"</div></"+tg+">"}).join("")+"</div>"+
    (np>1?'<div class="v2-pgr"><button type="button" data-v2slp="-1" aria-label="Page d’avant"'+(pg?"":" disabled")+'>'+ic("ret",1.7)+"</button><span>"+(pg+1)+" / "+np+'</span><button type="button" data-v2slp="1" aria-label="Page d’après"'+(pg<np-1?"":" disabled")+'>'+ic("chev",1.7)+"</button></div>":
     sp.rows.pgo?'<div class="v2-pgr"><button type="button" data-v2slo="p" aria-label="Page d’avant">'+ic("ret",1.7)+"</button><span>"+esc(sp.rows.pgo)+'</span><button type="button" data-v2slo="s" aria-label="Page d’après">'+ic("chev",1.7)+"</button></div>":"");
  if(h!==SLh){var f0=d.activeElement&&SL.contains(d.activeElement)?d.activeElement.dataset.v2si:null;SLh=h;SL.innerHTML=h;$$("[data-v2si]",SL).forEach(function(i){var r=d.getElementById(i.dataset.v2si);if(r)i.value=r.value});if(f0){var fi=$('[data-v2si="'+f0+'"]',SL);if(fi)try{fi.focus()}catch(_){}}}
  SL.hidden=false;var pl=d.getElementById("v2-plus"),bas=pl?pl.getBoundingClientRect().top-10:innerHeight-90,li=$(".v2-li",SL);
  if(li){var dispo=bas-li.getBoundingClientRect().top-(sp.rows.pgo?34:0),lh=Math.min(54,Math.floor(dispo/(tous||1)));if(lh<40){var k2=Math.max(1,Math.floor((dispo-34)/42));lh=42;if(SL._k!==k2){SL._k=k2;SLh="";slRendu(V);return}}else if(SL._k){SL._k=0;SL._pg=0;SLh="";slRendu(V);return}if(SL._lh!==lh){SL._lh=lh;SL.style.setProperty("--sl-h",lh+"px")}}}
/* 26/12 Planning du chantier au nouveau style : mois en carte blanche (comme Planning · Mois), jours du chantier en barre à son nom, puis l'équipe en ronds */
function slPerso(H){if(H.k==="plan")return '<div class="v2-cd v2-cpp">'+(H.pill?'<div class="v2-cplh"><span class="v2-cap">'+esc(H.pill)+"</span></div>":"")+
    (H.svg?'<button type="button" class="v2-cppd"'+(H.op>=0?' data-v2se="'+H.op+'"':"")+' aria-label="'+esc(H.ol||"Ouvrir le plan")+'">'+H.svg+"</button>":"")+
    (H.st.length?'<div class="v2-cpps">'+H.st.map(function(x){return "<span><b>"+esc(x[0])+"</b><small>"+esc(x[1])+"</small></span>"}).join("")+"</div>":"")+"</div>"+
    (H.hint?'<div class="v2-slx v2-cpph">'+esc(H.hint)+"</div>":"");
  var J=["L","M","M","J","V","S","D"];
  var h='<div class="v2-cd v2-cpl"><div class="v2-cplh"><b>'+esc(H.mois)+'</b><span class="sp"></span>'+
    '<button type="button" class="v2-cpln"'+(H.pm>=0?' data-v2se="'+H.pm+'"':" disabled")+' aria-label="Mois d’avant">'+ic("ret",1.7)+'</button><button type="button" class="v2-cpln"'+(H.pp>=0?' data-v2se="'+H.pp+'"':" disabled")+' aria-label="Mois d’après">'+ic("chev",1.7)+"</button></div>"+
    '<div class="v2-cplj">'+J.map(function(x){return "<span>"+x+"</span>"}).join("")+"</div>";
  H.W.forEach(function(w){h+='<div class="v2-cplw">';w.forEach(function(c,ci){h+='<button type="button" class="c'+(c.ot?" ot":"")+(c.we?" we":"")+(c.auj?" auj":"")+(c.ch?" ch":"")+'" style="grid-column:'+(ci+1)+'" data-v2se="'+c.i+'"><b>'+esc(c.n)+"</b></button>"});
    for(var i=0;i<7;i++){if(!w[i].ch||(i&&w[i-1].ch))continue;var j=i;while(j<6&&w[j+1].ch)j++;h+='<button type="button" class="br" style="grid-column:'+(i+1)+" / "+(j+2)+'" data-v2se="'+w[i].i+'">'+esc(H.nom)+"</button>"}
    h+="</div>"});
  h+="</div>";
  var Tq=H.T.slice();if(Tq.length<=4)Tq.splice(Math.min(2,Tq.length),0,null);
  if(H.T.length)h+='<div class="v2-cplq'+(H.T.length<=4?" v5":"")+'">'+Tq.map(function(t){if(!t)return '<span class="q vide"></span>';return '<button type="button" class="q'+(t.p?" pl":"")+(t.al?" al":"")+'" data-v2se="'+t.i+'"><span class="a">'+(t.p?ic("plus",1.7):esc(t.a))+(t.al?"<i></i>":"")+'</span><b>'+esc(t.t)+"</b><small>"+esc(t.s)+"</small></button>"}).join("")+"</div>";
  return h}
/* l'équipe se range à la hauteur du + (le + au milieu, 2 ronds de chaque côté) ; le mois prend la place qui reste */
function slCale(H){if(H.k==="plan"){var cp=$(".v2-cppd",SL);if(cp){var pl0=d.getElementById("v2-plus"),b0=pl0&&pl0.getClientRects().length?pl0.getBoundingClientRect().top-10:innerHeight-16,rest=$(".v2-cpps",SL),hn=$(".v2-cpph",SL),dh=Math.max(60,Math.floor(b0-cp.getBoundingClientRect().top-(rest?rest.getBoundingClientRect().height+12:0)-(hn?hn.getBoundingClientRect().height+10:0)-8));if(SL._dh!==dh){SL._dh=dh;cp.style.height=dh+"px"}}return}
  var c=$(".v2-cpl",SL);if(!c)return;var pl=d.getElementById("v2-plus"),pr=pl&&pl.getClientRects().length?pl.getBoundingClientRect():null,q=$(".v2-cplq",SL),v5=q&&q.classList.contains("v5");
  var bas=pr?(v5?pr.top+pr.height/2-25:pr.top-10):innerHeight-16,hq=q&&!v5?q.getBoundingClientRect().height+10:10;
  var top=c.getBoundingClientRect().top,hh=$(".v2-cplh",c).getBoundingClientRect().height+$(".v2-cplj",c).getBoundingClientRect().height+10,rh=Math.max(22,Math.min(46,Math.floor((bas-top-hq-hh)/H.W.length)));
  if(SL._rh!==rh){SL._rh=rh;c.style.setProperty("--rh",rh+"px");c.classList.toggle("fin",rh<38)}
  if(q&&v5){var qt=c.getBoundingClientRect().bottom+10,mt=Math.max(0,Math.round(bas-qt));if(q._mt!==mt){q._mt=mt;q.style.marginTop=mt+"px"}}}
function V2(){return d.getElementById("v2")}
function sousRendu(){var V=vueOld("chantiers"),H=$("#rfpgh",V);if(!H)return;var t=txt($(".rft h1",H)),hero=$(".rfhero",H),k=hero?txt($(".rfh-k",hero)).replace(/[‹›]/g,"").replace(/\s+/g," ").trim():"",nE=hero?$(".rfh-n",hero):null,
    em=nE?txt($("em",nE)):"",n=nE?txt(nE).replace(em,"").trim():"",sl=hero?txt($(".rf-s",hero)):"",go=hero&&$(".rf-go",hero),sc=$('.rft [data-rfg="px:hscan"]',H);
  var nom=t.replace(/^(Cabinet|SCI|M\.|Mme|Mr)\s+/,"");if(!SH){SH=d.createElement("div");SH.className="v2-sh";d.getElementById("v2").appendChild(SH);var bg=d.createElement("div");bg.className="v2-shbg";d.getElementById("v2").insertBefore(bg,d.getElementById("v2").firstChild);
    SH.addEventListener("click",function(e){var b=e.target.closest("[data-v2sb]");if(!b)return;vibre();var V=vueOld("chantiers"),q=$('#rfpgh [data-rfg="'+b.dataset.v2sb+'"]',V)||(b.dataset.v2sb==="hero"?$("#rfpgh .rfhero",V):null);if(q)q.click();[120,400].forEach(function(ms){setTimeout(veille,ms)})})}
  var h='<div class="v2-cd v2-chh"><div class="v2-hd"><b>'+esc(nom)+'</b>&nbsp;<span class="mu">· '+esc(k||"Chantier")+'</span><span class="sp"></span>'+(sc?'<button type="button" class="v2-rt" data-v2sb="px:hscan" aria-label="Scanner">'+ic("photo",1.6)+"</button>":"")+'<button type="button" class="v2-rt" data-v2sb="px:hback" aria-label="Retour à la fiche">'+ic("ret",1.7)+"</button></div>"+
    (n||sl?'<button type="button" class="v2-shb"'+(go?' data-v2sb="hero"':"")+'><span class="x"><span class="v2-cap">'+esc(k)+'</span><span class="n">'+esc(n)+(em?" <em>"+esc(em)+"</em>":"")+'</span><span class="s">'+esc(sl)+"</span></span>"+(go?'<span class="go">'+ic("chev",1.6)+"</span>":"")+"</button>":"")+"</div>";
  if(h!==SHh){SHh=h;SH.innerHTML=h}
  var top=hautBas(120);if(SH._t!==top){SH._t=top;SH.style.top=top+"px"}
  var bt=Math.round(SH.getBoundingClientRect().bottom+10);if(R._shb!==bt){R._shb=bt;R.style.setProperty("--v-shb",bt+"px")}slRendu(V)}

/* 24/12 nuit : les fenêtres de l'ancien Espace (réglages, saisie, Boîte à clé…) s'ouvrent SOUS le haut et la roue du nouvel Espace,
   leur titre dans la bande grise des cartes du nouvel Espace, comme une fiche. Le contenu et les boutons restent les vrais. */
function xsOk(){var x=$("#xsheet.on");if(R.classList.contains("v2-plo"))return false;/* plan en grand : il prend tout l'écran (sa croix et son retour en ronds) */if(!x||$(".sheet.on:not(#xsheet)")||$(".pcov:not([hidden])"))return false;var r=x.getBoundingClientRect();return r.height>innerHeight*.6}
/* 26/12 proposition : les cadres de la prise de cotes et de l'éditeur du plan reçoivent leur habillage du nouvel Espace */
var IFH={"cotes.html":"v2-cotes.css?v=4","plan.html":"v2-planphoto.css?v=3"};
function ifVeille(){$$("iframe").forEach(function(f){var u=f.getAttribute("src")||"",k=Object.keys(IFH).filter(function(n){return u.indexOf(n)>=0})[0];if(!k)return;
  if(!f._v2l){f._v2l=1;f.addEventListener("load",function(){setTimeout(ifVeille,30)})}
  var dd;try{dd=f.contentDocument}catch(_){return}if(!dd||!dd.head)return;var cs=getComputedStyle(R),vs=["--v-bg","--v-cd","--v-tx","--v-mu","--v-pa","--v-pl","--v-g2"].map(function(n){return n+":"+cs.getPropertyValue(n).trim()}).join(";")+(function(){var pb=d.getElementById("v2-plus");if(!pb)return "";var q=getComputedStyle(pb);return ";--v-plb:"+q.backgroundColor+";--v-plc:"+q.color})();if(dd.documentElement.getAttribute("data-v2v")!==vs){dd.documentElement.setAttribute("data-v2v",vs);vs.split(";").forEach(function(p){var i=p.indexOf(":");if(p.slice(i+1))dd.documentElement.style.setProperty(p.slice(0,i),p.slice(i+1))})}if(dd.getElementById("v2-hab"))return;var lr=dd.createElement("link");lr.id="v2-reg";lr.rel="stylesheet";lr.href=new URL("v2-reglages.css?v=1",location.href).href;dd.head.appendChild(lr);var l=dd.createElement("link");l.id="v2-hab";l.rel="stylesheet";l.href=new URL(IFH[k],location.href).href;dd.head.appendChild(l)})}
var FEN=false,CHK=null;function veille(){try{ifVeille()}catch(_){}try{dvfVeille()}catch(_){}try{cfVeille()}catch(e){try{console.error(e)}catch(_){}}try{pdVeille()}catch(e){try{console.error(e)}catch(_){}}try{fmVeille()}catch(e){try{console.error(e)}catch(_){}}var ck=courant()==="chantiers"?chVue():null;if(ck!==CHK){CHK=ck;remplir("chantiers")}if(typeof xOn==="function"&&xOn()){var tt=xTitre(),cv=courant();if(tt!==PAGEF[cv]&&Object.keys(PAGEF).some(function(k){return PAGEF[k]===tt})){try{X.xclose()}catch(e){}if(PAGEF[cv])setTimeout(function(){remplir(cv)},200)}}var hq=typeof hpOk==="function"&&hpOk();if(R.classList.contains("v2-hp")!==hq&&!(R.classList.contains("v2-hp")&&!xOn()&&PAGEF[courant()]))R.classList.toggle("v2-hp",hq);if(FXV&&(!xOn()||FXV!==fxCle())){FXV=null;fxVue(false)}var fx=fxOk();R.classList.toggle("v2-xo",fx);fxMaj(fx);var f=(fenOuverte()||autreFen())&&!hq&&!fx&&!R.classList.contains("v2-mcl");var xq=f&&!fx&&xsOk();if(xq){var xt=Math.round(hautBas(130));if(R._xst!==xt){R._xst=xt;R.style.setProperty("--v-xst",xt+"px")}}if(R.classList.contains("v2-xs")!==xq)R.classList.toggle("v2-xs",xq);var sq=f&&sousOk();if(sq)sousRendu();if(R.classList.contains("v2-sous")!==sq)R.classList.toggle("v2-sous",sq);if(!sq&&R.classList.contains("v2-sl")){R.classList.remove("v2-sl");if(SL){SL.hidden=true;SLh=""}}var pz=f||!!$("#xsheet.on");if(pz!==!!PEAUmo)peauVeille(pz);if(f!==FEN){FEN=f;R.classList.toggle("v2-fen",f);if(f)setTimeout(function(){var o=d.getElementById("pc-ouv");if(FEN&&!(o&&o.isConnected&&getComputedStyle(o).display!=="none"&&getComputedStyle(o).visibility!=="hidden"))difTout()},400);if(!f){remplir(courant());majHaut()}}}
/* veille au repos : seulement quand quelque chose a bougé dans l'ancien Espace (ou toutes les secondes, filet), au lieu de tout relire 4 fois par seconde */
var VDT=1,VNN=0;try{new MutationObserver(function(){VDT=1}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden","style","open","aria-hidden"]})}catch(_){}
["click","pointerup","keyup","transitionend","animationend"].forEach(function(k){d.addEventListener(k,function(){VDT=1},true)});
setInterval(function(){if(d.hidden)return;if(!VDT&&++VNN<4)return;VNN=0;VDT=0;veille()},250);
/* 2/1/2027 Accueil B (v2-b.js) : la roue est descendue dans la barre du bas, les fenêtres qui se posaient sous la roue se posent sous le haut */
/* le bas utile des pages (hors Accueil) : le haut du +, ou, avec la barre du bas de l'Accueil B, le haut de cette barre */
function basUtile(){if(R.classList.contains("v2B")){var dk=d.getElementById("v2Dock");if(dk&&dk.getClientRects().length)return dk.getBoundingClientRect().top}return plus.getBoundingClientRect().top}
function hautBas(d0){if(R.classList.contains("v2B")){var sb=$("#v2 .v2-stb");if(sb)return sb.getBoundingClientRect().bottom+10}var ro=$("#v2 .v2-roue");return ro?ro.getBoundingClientRect().bottom+10:d0}
function majHaut(){var ini=initiales();if(JU.textContent!==ini)JU.textContent=ini;var cl=$(".v2-cl",V),n=0;try{n=choses().length}catch(e){}cl.classList.toggle("on",n>0);
  /* 30/12 : la cloche porte le nombre de choses à faire (même pastille que la roue) au lieu du point rouge */
  var sv=$("svg",cl),gb=sv&&$(".v2-nb",sv),nn=n>0?(n>99?"99+":String(n)):"";if(sv&&(gb?gb.textContent:"")!==nn){if(gb)gb.parentNode.removeChild(gb);sv.classList.toggle("v2-nbi",n>0);if(n>0)sv.insertAdjacentHTML("beforeend",nbG(n))}nbPlus()}

/* ============================== ACCUEIL ==============================
   Maquette : carte du jour (date + 5 jours), heures du jour (passée en gris, celle du moment en couleur), le moment
   (adresse, rendez-vous, « dans 35 min », Y aller), À faire (mêmes choses et mêmes actions que l'Espace actuel). */
var JL=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"],JC=["D","L","M","M","J","V","S"],MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function p2(n){return (n<10?"0":"")+n}
function iso(x){return x.getFullYear()+"-"+p2(x.getMonth()+1)+"-"+p2(x.getDate())}
function auj(){var j=A.AUJ();return new Date(j.getFullYear(),j.getMonth(),j.getDate(),12)}
function plusJ(x,n){var y=new Date(x);y.setDate(y.getDate()+n);return y}
function evs(k){try{return (A.evs(k)||[]).slice().sort(function(a,b){return A.hm(a.s)-A.hm(b.s)})}catch(e){return []}}
function hh(s){return String(s||"").replace(/^0(\d)/,"$1")}
function cap(s){s=String(s||"");return s.charAt(0).toUpperCase()+s.slice(1)}
function estCh(e){return /^(run|plan|done|st)$/.test(e.k)}
function icEv(e){if(estCh(e))return "Chantiers";if(e.k==="visit")return "pers";if(e.k==="liv")return "Véhicules";if(e.k==="pc")return "tel";if(e.k==="ent")return "cle";if(e.k==="devis")return "Devis";return "horl"}
function nowMin(){try{return A.nowMin()}catch(e){var t=new Date();return t.getHours()*60+t.getMinutes()}}
function dans(e){var m=A.hm(e.s)-nowMin();if(m<=0)return A.hm(e.e||e.s)>nowMin()?"en cours":"";if(m<60)return "dans "+m+" min";var h=Math.floor(m/60),r=m%60;return "dans "+h+" h"+(r?" "+p2(r):"")}
function eur(n){return (Math.round((n||0)*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0]/g,"\u00a0")+"\u00a0€"}
/* À faire = les mêmes choses que l'Accueil de l'Espace actuel, avec les mêmes actions */
function choses(){var D=A.donnees(),C=[];
  try{(F.fa()||[]).forEach(function(f){if((f.st==="attente"||f.st==="apayer")&&f.rel){var v=0;try{v=X.cf.ftot(f).ttc}catch(e){}
    C.push({ic:"rel",v1:"Relancer",v2:"la facture",s:F.nomCli(f.cli)+(f.env?" · envoyée "+f.env:""),m:eur(v),e:"en retard ›",r:1,go:{accv:"factures"},cli:F.nomCli(f.cli),tel:telDe(f.cli),env:f.env||"",pg:"factures",n:1})}})}catch(e){}
  try{(window.PCCH&&PCCH.pasPrevenus?PCCH.pasPrevenus():[]).forEach(function(x){var n=x.qui.length;
    C.push({ic:"env",v1:"Prévenir",v2:x.n,s:(n>2?x.qui.slice(0,2).join(", ")+" +"+(n-2):x.qui.join(" et "))+" · pas prévenu"+(n>1?"s":""),m:n>1?String(n):"",e:"à prévenir",go:{prev:x.id},pg:"chantiers",n:1})})}catch(e){}
  var TI={predevis:["eclair","Valider","le pré-devis","les pré-devis","à valider"],facture:["eur","Envoyer","la facture","les factures","à envoyer"],fournisseur:["Achats","Regarder","le prix fournisseur","les prix fournisseurs","a changé"],
    depense:["Dépenses","Ranger","la dépense","les dépenses","à ranger"],entretien:["cle","Prévoir","l’entretien","les entretiens","à prévoir"],attente:["bulle","Suivre","la demande","les demandes","à suivre"]};
  try{(F.aFaire(D)||[]).filter(function(x){return x[4]!=="suivre"}).forEach(function(x){var T=TI[x[1]],n=x[0]||1;
    C.push({ic:T?T[0]:"chev",v1:T?T[1]:String(x[2]||""),v2:T?(n>1?T[3].replace(/^les /,"les "+n+" "):T[2]):String(x[3]||""),s:x[6]||"",m:n>1?String(n):"",e:T?T[4]:"",go:{accv:x[5]||"devis"},pg:({predevis:"devis",attente:"devis",facture:"factures",fournisseur:"achats",depense:"depenses",entretien:"clients"})[x[1]]||x[5]||"devis",n:n})})}catch(e){}
  return C}
var SELJ=0,SELE=null,ACC_C=[];
function lieuDe(e){try{return A.lieu(e)||""}catch(_){return ""}}
RENDU.accueil=function(v,el){if(tabOn()){el.classList.add("v2-pgT");var hT=accTab();requestAnimationFrame(courbe);return hT}el.classList.remove("v2-pgT");var t=auj(),k0=iso(t),j=plusJ(t,SELJ),kj=iso(j),E=evs(kj);
  var h='<div class="v2-cd v2-jr"><div class="v2-hd"><b>'+esc(cap(JL[j.getDay()]))+" "+j.getDate()+"</b><span>· "+esc(cap(MO[j.getMonth()]))+" "+j.getFullYear()+'</span></div><div class="v2-5j" data-v2j>';
  for(var i=-2;i<=2;i++){var x=plusJ(j,i),k=iso(x),n=evs(k).length;
    h+='<button type="button" class="v2-j'+(i===0?" on":"")+(k<k0?" pas":"")+'" data-v2d="'+(SELJ+i)+'" aria-label="'+esc(JL[x.getDay()]+" "+x.getDate())+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b>"+(n?"<i></i>":"")+"</button>"}
  h+="</div>";
  /* les heures du jour : la passée en gris, celle du moment en couleur, puis de plus en plus clair */
  var nm=nowMin(),cur=-1;E.forEach(function(e,i){if(cur<0&&kj===k0&&A.hm(e.e||e.s)>nm)cur=i});if(cur<0&&E.length)cur=kj===k0?E.length-1:0;
  var sel=SELE!=null&&E[SELE]?SELE:cur;
  if(E.length){var a0=Math.max(0,Math.min(sel-1,E.length-4)),M=E.slice(a0,a0+4);
    h+='<div class="v2-hrs">'+M.map(function(e,q){var i=a0+q,fait=kj<k0||(kj===k0&&A.hm(e.e||e.s)<=nm);
      return '<button type="button" class="v2-hr'+(i===sel?" on":fait?" fait":i===sel+1?" n2":"")+'" data-v2e="'+i+'" aria-label="'+esc(hh(e.s)+" "+e.t)+'">'+ic(fait&&i!==sel?"ok":icEv(e),1.5)+"<span>"+esc(hh(e.s))+"</span></button>"}).join("")+"</div>";
    var e=E[sel],lieu=lieuDe(e),quand=kj===k0?dans(e):"";
    h+='<div class="v2-cd v2-mom"><span class="ic">'+ic(icEv(e),1.4)+'</span><div class="x"><span class="v2-cap">'+esc(lieu||(hh(e.s)+(e.e?" – "+hh(e.e):"")))+"</span><b>"+esc(e.t)+(quand?" <em>· "+esc(quand)+"</em>":"")+"</b></div>"+
      (lieu?'<button type="button" class="v2-ya" data-v2ya="'+esc(lieu)+'" aria-label="Y aller : '+esc(lieu)+'">'+ic("nav",1.6)+"</button>":"")+"</div>"}
  else{/* 28/12 Cyril (fil vide 3d) : 4 heures en pointillés, chacune crée un rendez-vous à cette heure */
    h+='<div class="v2-hrs v2-hrv">'+["08:00","10:00","14:00","16:00"].map(function(x){return '<button type="button" class="v2-hr" data-v2nr="'+x+'" aria-label="Nouveau rendez-vous à '+hh(x)+'">'+ic("plus",1.6)+"<span>"+hh(x)+"</span></button>"}).join("")+"</div>";
    h+='<div class="v2-cd v2-mom"><span class="ic">'+ic("horl",1.4)+'</span><div class="x"><span class="v2-cap">'+esc(kj===k0?"Aujourd’hui":cap(JL[j.getDay()])+" "+j.getDate())+"</span><b>Journée libre</b></div></div>"}
  h+="</div>";
  var C=choses();ACC_C=C;
  /* 28/12 Cyril : À faire va jusqu'au + (accTaille) = la chose la plus urgente en grand (client, montant, Appeler / Relancer)
     + pastilles façon onglets de la roue (Devis, Factures, …) ; Demain et le mois en 2 tuiles (C2). Mêmes tailles, pleine ou vide. */
  if(!tabOn()){el.classList.add("v2-acB");h+=afB(C)+tuilesB(t);requestAnimationFrame(function(){accTaille(el)});return h}
  var nb=lignesAF(el);
  h+='<div class="v2-cd v2-af"><div class="v2-hd"><b>À faire</b><span>· '+C.length+'</span><span class="sp"></span>'+(C.length>nb?'<button type="button" class="v2-tv" data-v2="toutvoir">Tout voir ›</button>':"")+"</div>";
  if(!C.length)h+='<div class="v2-l v2-vide"><span class="ic">'+ic("ok",1.4)+'</span><div class="x"><b>Tout est à jour</b><span class="v2-cap">Rien à faire de plus aujourd’hui</span></div></div>';
  C.slice(0,nb).forEach(function(c,i){h+='<button type="button" class="v2-l" data-v2af="'+i+'"><span class="ic'+(i===0&&c.r?" dk":"")+'">'+(i===0&&c.r?"<span>"+ic(c.ic,1.5)+"</span>":ic(c.ic,1.4))+'</span><div class="x"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+'</b><span class="v2-cap">'+esc(c.s)+'</span></div><div class="r"><b>'+esc(c.m)+'</b><span class="v2-cap'+(c.r?" rg":"")+'">'+esc(c.e)+"</span></div></button>"});
  h+="</div>";
  /* 28/12 Cyril : « même quand il n'y a rien, l'Accueil prend toute la page » → la place libre sous À faire reçoit les blocs
     déjà validés sur l'iPad (Demain, puis Chiffre d'affaires) ; un bloc qui ne tient pas entier est retiré (accPlein). */
  h+=accDemain(t)+accCA();requestAnimationFrame(function(){accPlein(el)});return h};
/* ---- Accueil téléphone (28/12, choix de Cyril) : À faire + 2 tuiles ---- */
function inits(n){var w=String(n||"").replace(/^(m\.|mme|mr|m|mlle|sci|sarl|sas|eurl)\s+/i,"").split(/[\s\-']+/).filter(Boolean);return ((w[0]||"").charAt(0)+(w[1]||"").charAt(0)).toUpperCase()||"?"}
function joursDe(s){var x=null;try{x=dateFa({date:s})}catch(_){}if(!x)return null;return Math.max(0,Math.round((auj()-x)/864e5))}
var AFG=[["devis","Devis","Devis"],["factures","Factures","Factures"]],AFX={chantiers:["Chantiers","Chantiers"],achats:["Achats","Achats"],depenses:["Dépenses","Dépenses"],clients:["Clients","Clients"]};
function afB(C){var h='<div class="v2-cd v2-af v2-afB'+(C.length?"":" vide")+'"><div class="v2-hd"><b>À faire</b><span>· '+C.length+'</span><span class="sp"></span>'+(C.length>1?'<button type="button" class="v2-tv" data-v2="toutvoir">Tout voir ›</button>':"")+"</div>";
  if(!C.length)h+='<div class="v2-afh calme"><span class="ri">'+ic("ok",1.6)+'</span><div class="x"><b>Tout est à jour</b><span>Rien à faire de plus aujourd’hui</span></div></div>';
  else{var c=C[0],jr=c.env?joursDe(c.env):null,cli=c.cli||"";
    var t1=c.r&&cli?cli+" · "+c.m:c.v1+" "+c.v2,t2=c.r?"Facture en retard"+(jr?" · envoyée il y a "+jr+" jour"+(jr>1?"s":""):c.env?" · envoyée "+c.env:""):(c.s||c.e||"");
    h+='<div class="v2-afh" data-v2af="0" role="button" tabindex="0">'+(cli?'<span class="av">'+esc(inits(cli))+"</span>":'<span class="ri">'+ic(c.ic,1.6)+"</span>")+
      '<div class="x"><b>'+esc(t1)+"</b><span>"+esc(t2)+"</span></div>"+(!c.r&&c.m?'<span class="mt">'+esc(c.m)+"</span>":"")+
      (c.tel?'<a class="bt" href="tel:'+esc(c.tel)+'" aria-label="Appeler '+esc(cli)+'">'+ic("tel",1.6)+"</a>":"")+
      '<span class="bt pl" aria-label="'+esc(c.v1)+'">'+ic(c.r?"nav":"chev",1.7)+"</span></div>"}
  /* pastilles = onglets de la roue : Devis, Factures + l'autre page qui a le plus à faire (Chantiers par défaut) */
  var N={};C.forEach(function(c){var p=c.pg||"devis";N[p]=(N[p]||0)+(c.n||1)});
  var x=Object.keys(AFX).sort(function(a,b){return (N[b]||0)-(N[a]||0)})[0];if(!N[x])x="chantiers";
  h+='<div class="v2-afp">'+AFG.concat([[x,AFX[x][0],AFX[x][1]]]).map(function(g){var n=N[g[0]]||0;
    return '<button type="button" class="'+(n?"":"ok")+'" data-v2go="'+g[0]+'"><span class="o">'+icN(g[2],1.6,n)+'</span><span class="l">'+esc(g[1])+"</span></button>"}).join("")+"</div>";
  return h+"</div>"}
var CAV=(function(){try{return localStorage.getItem("pc-v2-cav")||"m"}catch(_){return "m"}})(),TBT=null;
function tuilesB(t){TBT=t;var j=plusJ(t,1),E=evs(iso(j)),S=caData();
  var h='<div class="v2-tlsB"><button type="button" class="v2-tlB" data-v2go="planning"><span class="hd"><b>Demain</b>'+(E.length?'<i class="pl">'+E.length+" rdv</i>":"")+"</span>"+/* 28/12 18h53 : sans rdv, pas de pilule « Libre » (déjà écrit en grand) */
    '<span class="big">'+(E.length?esc(hh(E[0].s)):"Libre")+'</span><span class="sub">'+esc(E.length?E[0].t:"Rien de prévu "+JL[j.getDay()])+"</span>";
  /* 2e ligne : le rdv suivant, sinon où et jusqu'à quand (choix Cyril 28/12) */
  if(E.length){var lu=String(E[0].w||"").split("·")[0].trim(),s2=E.length>1?"puis "+hh(E[1].s)+" · "+(E[1].t||""):[lu,E[0].e?"jusqu’à "+hh(E[0].e):""].filter(Boolean).join(" · ");if(s2)h+='<span class="sub s2">'+esc(s2)+"</span>"}
  /* frise = une case par heure de 8h à 18h, 1er rdv doré (choix Cyril 28/12) */
  var Xc=function(k){return ((k-8+.5)/11*100).toFixed(1)},ce="";
  if(E.length)for(var k=8;k<19;k++){var cl="";E.forEach(function(e,i){var a=A.hm(e.s)/60,b=e.e?A.hm(e.e)/60:a+1;if(!cl&&a<k+1&&b>k)cl=i?"r":"o"});ce+='<i class="c'+(cl?" "+cl:"")+'"></i>'}
  h+='<span class="frise'+(E.length?" cel":" vide")+'">'+(E.length?ce:"<em>Toute la journée</em>")+"</span>"+
    '<span class="hh"><span style="left:'+Xc(8)+'%">8h</span><span style="left:'+Xc(12)+'%">12h</span><span style="left:'+Xc(16)+'%">16h</span></span></button>';
  /* tuile du chiffre : le mois jour par jour, un appui = l'année (choix Cyril 28/12), avec ce qu'il vous reste sur les deux */
  var an=CAV==="a",m=t.getMonth();
  h+='<button type="button" class="v2-tlB ca§NUL§" data-v2ca="1" aria-label="'+(an?"Voir le mois":"Voir l’année")+'"><span class="hd"><b>'+(an?t.getFullYear():esc(cap(MO[m])))+"</b>";
  if(S.charge)return h+'</span><span class="big sm">…</span><span class="sub">Vos factures arrivent</span></button></div>';
  var v=an?S.M.slice(0,S.c+1).reduce(function(a,b){return a+b},0):S.M[S.c],dp=an?S.DM.slice(0,S.c+1).reduce(function(a,b){return a+b},0):S.DM[S.c],e=eurE(v),r=v-dp;
  h+='<i class="pl">'+(an?"Mois":t.getFullYear())+" ›</i></span>"+
    '<span class="big">'+esc(e[0])+"<small>"+esc(e[1])+'</small></span><span class="sub rs">'+(v>0?'<span class="mk">Marge</span> <b class="'+(r<0?"bas":"")+'" aria-label="Rentabilité">'+(r<0?"−":"+")+Math.abs(Math.round(r/v*100))+" %</b>":/* 28/12 18h53 : à 0 € une phrase plutôt qu'un vide */"Aucune facture payée")+"</span>";h=h.replace("§NUL§",v>0?"":" nul");
  var W=200,Hh=60,P,lab;
  if(an){var V=S.M.slice(0,S.c+1),mx=Math.max.apply(null,V.concat([1]))*1.08;P=V.map(function(y,k){return [k*W/11,Hh-2-y/mx*(Hh-8)]});lab=["Janv.",cap(MO[S.c]).slice(0,3)+"."]}
  else{var fin=new Date(t.getFullYear(),m+1,0).getDate(),n=t.getDate(),cu=0,Q=[];for(var dd0=1;dd0<=n;dd0++){cu+=S.J[dd0]||0;Q.push([(dd0-1)/(fin-1)*W,cu])}var mx2=Math.max(cu,1)*1.1;
    /* courbe douce, sans marches (Cyril 28/12) : un point par semaine + aujourd'hui */
    P=Q.filter(function(q,k){return k===0||k===Q.length-1||k%7===0&&Q.length-1-k>=3}).map(function(q){return [q[0],Hh-2-q[1]/mx2*(Hh-8)]});lab=["1er",String(fin)]}
  if(P.length<2)P=[[0,P[0][1]],[W/11,P[0][1]]];
  var dd="M"+P[0][0].toFixed(1)+" "+P[0][1].toFixed(1);
  /* 29/12 Cyril « même style de courbe que l'image » : courbe lissée d'un seul trait (pentes monotones), plus de paliers entre les points */
  var nP=P.length,dl=[],mt=[];for(var i=0;i<nP-1;i++)dl.push((P[i+1][1]-P[i][1])/((P[i+1][0]-P[i][0])||1));
  for(var i=0;i<nP;i++)mt.push(i===0?dl[0]:i===nP-1?dl[nP-2]:dl[i-1]*dl[i]<=0?0:(dl[i-1]+dl[i])/2);
  for(var i=0;i<nP-1;i++){if(dl[i]===0){mt[i]=mt[i+1]=0;continue}var al=mt[i]/dl[i],be=mt[i+1]/dl[i],sq=al*al+be*be;if(sq>9){var tt=3/Math.sqrt(sq);mt[i]=tt*al*dl[i];mt[i+1]=tt*be*dl[i]}}
  for(var i=1;i<nP;i++){var a=P[i-1],b=P[i],hx=(b[0]-a[0])/3;dd+=" C"+(a[0]+hx).toFixed(1)+" "+(a[1]+mt[i-1]*hx).toFixed(1)+" "+(b[0]-hx).toFixed(1)+" "+(b[1]-mt[i]*hx).toFixed(1)+" "+b[0].toFixed(1)+" "+b[1].toFixed(1)}
  var L=P[P.length-1];
  h+='<span class="crb"><svg viewBox="0 0 '+W+" "+Hh+'" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="v2cgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--v-crb)" stop-opacity=".24"/><stop offset="1" stop-color="var(--v-crb)" stop-opacity="0"/></linearGradient></defs>'+
    '<path class="ar" d="'+dd+" L"+L[0].toFixed(1)+" "+Hh+" L0 "+Hh+' Z" fill="url(#v2cgB)"/><path class="gl" d="'+dd+'" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path class="ln" d="'+dd+'" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>'+
    '<path class="vl" d="M'+L[0].toFixed(1)+" "+L[1].toFixed(1)+" L"+L[0].toFixed(1)+" "+Hh+'" fill="none" vector-effect="non-scaling-stroke"/>'+(an?"":'<path class="fu" d="M'+L[0].toFixed(1)+" "+L[1].toFixed(1)+" L"+W+" "+L[1].toFixed(1)+'" fill="none" vector-effect="non-scaling-stroke"/>')+"</svg>"+
    '<i class="pt" style="left:'+(L[0]/W*100).toFixed(2)+"%;top:"+(L[1]/Hh*100).toFixed(2)+'%"></i></span><span class="crl"><span>'+esc(lab[0])+"</span><b>"+esc(lab[1])+"</b></span></button></div>";
  return h}
/* À faire prend la place libre jusqu'au + (tuiles comprises), identique pleine ou vide ; pastilles cachées si ça ne tient pas */
function accTaille(el){if(!el||tabOn()||!el.classList.contains("v2-acB"))return;/* 2/1 : Accueil à barre du bas (v2-b.js) = ses tailles viennent de fit() (en !important) ; les effacer ici laissait À faire trop haute, rétrécie par la page, et ses points sortaient de la carte */if(d.documentElement.classList.contains("v2B")){var a0=$(".v2-afB",el);if(a0)a0.classList.add("sansp");return}var a=$(".v2-afB",el),tl=$(".v2-tlsB",el);if(!a||!tl)return;
  a.style.height="";tl.style.display="";var pt=plus.getBoundingClientRect().top-12,ra=a.getBoundingClientRect(),gap=tl.getBoundingClientRect().top-ra.bottom,th=tl.getBoundingClientRect().height;
  var H=Math.floor(pt-th-gap-ra.top);
  /* très petit écran (320×568) : si les tuiles passeraient sous le +, on les retire et À faire garde la place */
  if(H<96){tl.style.display="none";H=Math.floor(pt-ra.top)}
  if(H>40)a.style.height=H+"px";a.classList.toggle("sansp",H<150)}
addEventListener("resize",function(){requestAnimationFrame(function(){accTaille(PAGE.accueil)})});
/* lignes au même dessin que celles d'À faire ; accPlein retire les dernières lignes (puis le bloc) qui passeraient sous le + */
function accL(icn,t1,t2,r1,r2,go){return '<button type="button" class="v2-l" data-v2go="'+go+'"><span class="ic">'+ic(icn,1.4)+'</span><div class="x"><b><strong>'+esc(t1)+'</strong></b><span class="v2-cap">'+esc(t2)+'</span></div><div class="r"><b>'+esc(r1)+'</b><span class="v2-cap">'+esc(r2||"")+"</span></div></button>"}
function accDemain(t){var j=plusJ(t,1),Ls=evs(iso(j));
  var h='<div class="v2-cd v2-af v2-accx"><div class="v2-hd"><b>Demain</b><span>· '+esc(cap(JL[j.getDay()]))+" "+j.getDate()+'</span><span class="sp"></span><button type="button" class="v2-tv" data-v2go="planning">Planning ›</button></div>';
  if(!Ls.length)return h+accL("ok","Rien de prévu demain","Votre journée est libre","","","planning")+"</div>";
  return h+Ls.map(function(x){var li=lieuDe(x);return accL(icEv(x),x.t,[objetE(x,li),li].filter(Boolean).join(" · "),hh(x.s),x.e?hh(x.e):"","planning")}).join("")+"</div>"}
function accCA(){var S=caData();if(S.charge)return "";var e=eurE(S.M[S.c]),a=eurE(S.an),n=eurE(S.enc);
  return '<div class="v2-cd v2-af v2-accx"><div class="v2-hd"><b>Chiffre d’affaires</b><span>· '+S.y+'</span><span class="sp"></span><button type="button" class="v2-tv" data-v2go="factures">Factures ›</button></div>'+
    accL("eur",cap(MO[S.c]),S.em!=null?(S.em<0?"↘ ":"↗ +")+Math.abs(S.em)+" % vs "+MO[(S.c+11)%12]:"Factures payées ce mois",e[0]+e[1],"","factures")+
    (S.enc>0?accL("horl","À encaisser","Factures envoyées, pas encore payées",n[0]+n[1],"","factures"):"")+
    accL("eur","Depuis janvier",S.ev!=null?(S.ev<0?"↘ ":"↗ +")+Math.abs(S.ev)+" % vs "+(S.y-1):S.np+" facture"+(S.np>1?"s":"")+" payée"+(S.np>1?"s":""),a[0]+a[1],"","factures")+"</div>"}
function accPlein(el){if(!el||tabOn())return;var pt=plus.getBoundingClientRect().top-10;
  [].slice.call(el.querySelectorAll(".v2-accx")).forEach(function(x){var L=x.querySelectorAll(".v2-l");
    for(var i=L.length-1;i>=0&&x.getBoundingClientRect().bottom>pt;i--)L[i].remove();
    if(!x.querySelector(".v2-l")||x.getBoundingClientRect().bottom>pt)x.remove()})}
/* ============================== ACCUEIL iPAD ET PC (validé par Cyril le 23-24/12) ==============================
   Mêmes blocs couché et debout : Aujourd'hui (date, jours, bande des heures), le rendez-vous (prochain / en cours / fini),
   À faire, Chiffre d'affaires (courbe de l'année, doigt = le mois), Demain. Couché : grille « jr af / rv af / ca dm » ;
   debout : « jr rv / af af / ca dm » (À faire en 2 × 2). PC (≥ 1300 px couché) : semaine entière. Vraies données. */
function tabOn(){return R.classList.contains("v2-tab")}
function durE(e){var m=A.hm(e.e||e.s)-A.hm(e.s);if(!(m>0))return "";if(m<60)return m+" min";var h=Math.floor(m/60),r=m%60;return h+" h"+(r?" "+p2(r):"")}
function objetE(e,lieu){var w=String(e.w||"").split(" · ").filter(function(x){return x&&x!==lieu});return cap(w.join(" · "))}
function telDe(e){try{var x=e.x||{},C=X.CH||{},c=null;Object.keys(C).forEach(function(k){var y=C[k];if(!c&&y&&(y.id===x.ch||y.n===e.t))c=y});return String(x.tel||(c&&c.tel)||"")}catch(_){return ""}}
function eurE(n){var s=(Math.round((n||0)*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2}).replace(/[\u202f\u00a0]/g,"\u00a0"),i=s.lastIndexOf(",");return [s.slice(0,i),s.slice(i)+"\u00a0€"]}
function dateFa(f,paye){var s=String((paye?(f.paye||f.paid_at||f.date||f.env):(f.date||f.env||f.cree))||"");var m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return new Date(+m[1],+m[2]-1,+m[3],12);
  m=s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);if(!m)return null;var t=auj(),y=m[3]?(+m[3]<100?2000+(+m[3]):+m[3]):t.getFullYear(),x=new Date(y,+m[2]-1,+m[1],12);if(!m[3]&&x>t)x.setFullYear(y-1);return x}
/* chiffre d'affaires = factures PAYÉES de l'année, HT, avoirs déduits (vrai compte : PCV.factures ; démo : ses factures) */
function caData(){var t=auj(),y=t.getFullYear(),J=Array(32).fill(0),DM=[0,0,0,0,0,0,0,0,0,0,0,0],M=[0,0,0,0,0,0,0,0,0,0,0,0],P=[0,0,0,0,0,0,0,0,0,0,0,0],enc=0,np=0,ht=function(f){try{return X.cf.ftot(f).ht}catch(e){return +f.ht||0}};
  var VV=window.PCV&&PCV.factures,Lf=VV||(window.PCSANSDEMO?null:(F.fa?F.fa():[]));if(!Lf)return {charge:true,y:y};
  Lf.forEach(function(f){var h=VV?(+f.ht||0)*(f.type==="avoir"?-1:1):ht(f),paye=VV?f.statut==="paid":f.st==="payee";
    if(VV?(f.statut==="sent"||f.statut==="partial"):f.st==="attente")enc+=h;if(!paye)return;var dx=dateFa(f,true);if(!dx)return;
    if(dx.getFullYear()===y){M[dx.getMonth()]+=h;np++;if(dx.getMonth()===t.getMonth())J[dx.getDate()]+=h}else if(dx.getFullYear()===y-1)P[dx.getMonth()]+=h});
  /* dépenses HT par mois (pour « Il vous reste ») */
  try{((window.PCDEP&&PCDEP.liste&&PCDEP.liste())||[]).forEach(function(x){var j=String(x.j||"");if(+j.slice(0,4)!==y)return;var v=(+x.ttc||0)/(1+(+x.tva||0)/100);if(v)DM[+j.slice(5,7)-1]+=v})}catch(_){}
  var c=t.getMonth(),an=M.slice(0,c+1).reduce(function(a,b){return a+b},0),pr=P.slice(0,c+1).reduce(function(a,b){return a+b},0),f0=M.slice(0,c+1).findIndex(function(v){return v!==0});
  return {M:M,c:c,y:y,np:np,an:an,ev:pr>0?Math.round((an-pr)/pr*100):null,em:c&&M[c-1]>0?Math.round((M[c]-M[c-1])/M[c-1]*100):null,moy:an/(c+1-Math.max(0,f0)),enc:enc,J:J,DM:DM}}
var CAM=null,CAS=null;
function fl(v){return v==null?"":'<b class="v2-up'+(v<0?" bas":"")+'">'+(v<0?"↘ ":"↗ +")+Math.abs(v)+" %</b>"}
function courbe(){var el=PAGE.accueil,z=el&&$(".v2-Tcz",el),S=CAS;if(!z||!S||S.charge)return;var r=z.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(w<20||h<20)return;
  var k0=w+"x"+h+"|"+S.M.join(",")+"|"+CAM;if(z._k===k0)return;z._k=k0;
  var m=CAM!=null?CAM:S.c,Vv=S.M.slice(0,S.c+1),mx=Math.max.apply(null,Vv.concat([1])),mn=Math.min.apply(null,Vv);mn=Math.max(0,mn-(mx-mn)*.6);
  var px=6,top=7,bas=h-3,xy=Vv.map(function(v,k){return [px+k*(w-2*px)/11,bas-(v-mn)/Math.max(1,mx-mn)*(bas-top)]}),dd=xy.map(function(q,k){return (k?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)}).join(" "),pt=xy[m]||xy[xy.length-1],La=xy[xy.length-1];
  z.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+" "+h+'" aria-hidden="true"><defs><linearGradient id="v2cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--v-ac)" stop-opacity=".22"/><stop offset="1" stop-color="var(--v-ac)" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="'+dd+" L"+La[0].toFixed(1)+" "+h+" L"+px+" "+h+' Z" fill="url(#v2cg)" stroke="none"/><path d="'+dd+'" fill="none" stroke="var(--v-ac)" stroke-width="1.6"/>'+
    (CAM!=null?'<path d="M'+pt[0].toFixed(1)+" 0 L"+pt[0].toFixed(1)+" "+h+'" stroke="var(--v-ac)" stroke-width="1" opacity=".35"/>':"")+
    '<circle cx="'+pt[0].toFixed(1)+'" cy="'+pt[1].toFixed(1)+'" r="5" fill="var(--v-ac)" stroke="var(--v-cd)" stroke-width="2.5"/></svg>'}
function caTab(){var S=caData(),co=R.classList.contains("v2-co");CAS=S;
  var hd='<div class="v2-cd v2-Tca" style="grid-area:ca"><button type="button" class="v2-hd v2-Tbg" data-v2go="factures"><b>Chiffre d’affaires</b><span>· '+S.y+'</span><span class="sp"></span>'+ic("chev",1.8)+"</button>";
  if(S.charge||!S.np)return hd+'<div class="v2-Trb v2-Trc"><span class="v2-Tri">'+ic("eur",1.6)+'</span><div class="v2-Trx"><b>'+(S.charge?"Vos factures arrivent":"Aucune facture payée en "+S.y)+"</b><span>"+(S.charge?"Le chiffre d’affaires s’affiche dès qu’elles sont là":S.enc>0?"À encaisser : "+esc(eurE(S.enc)[0].replace(/,\d+$/,""))+"\u00a0€":"Il se remplit tout seul à chaque facture payée")+"</span></div></div></div>";
  var m=CAM!=null?CAM:S.c,e=eurE(S.an),em=eurE(S.M[m]);
  return hd+'<div class="v2-Tcb"><div class="v2-Tcg"><div class="v2-Tct"><div class="v2-Tam">'+esc(e[0])+"<span>"+esc(e[1])+"</span></div>"+(S.ev!=null?'<div class="v2-Tcm">'+fl(S.ev)+" vs "+(S.y-1)+"</div>":"")+"</div>"+
    '<div class="v2-Tcm v2-Tmo">'+esc(cap(MO[m]))+" · <span>"+esc(em[0]+em[1])+"</span> "+(m===S.c&&S.em!=null?fl(S.em)+" vs "+esc(MO[(S.c+11)%12]):"")+"</div>"+
    '<div class="v2-Tcz" data-v2cv="'+(S.c+1)+'"></div><div class="v2-Tlg"><span>Janvier</span><span>Mois par mois</span><span class="on">'+esc(cap(MO[S.c]))+"</span></div></div>"+
    (co?'<div class="v2-Tcs"><small>Moyenne</small><b>'+esc(eurE(S.moy)[0].replace(/,\d+$/,""))+"\u00a0€ / mois</b><small>À encaisser</small><b>"+esc(eurE(S.enc)[0].replace(/,\d+$/,""))+"\u00a0€</b></div>":"")+"</div></div>"}
function rdvTab(t,k0,kj,Ls){var n=nowMin(),auj0=kj===k0,e=null,st="avant",co=R.classList.contains("v2-co");
  if(SELE!=null&&Ls[SELE]){e=Ls[SELE];st=auj0&&A.hm(e.s)<=n&&A.hm(e.e||e.s)>n?"pendant":auj0&&A.hm(e.e||e.s)<=n?"fait":"avant"}
  else if(auj0){Ls.forEach(function(x){if(!e&&A.hm(x.s)<=n&&A.hm(x.e||x.s)>n){e=x;st="pendant"}});if(!e)Ls.forEach(function(x){if(!e&&A.hm(x.s)>n){e=x;st="avant"}});if(!e&&Ls.length)st="soir"}
  else if(Ls.length)e=Ls[0];
  if(!e){var fini=st==="soir",hd0=fini?"Fini pour aujourd’hui":auj0?"Aujourd’hui":cap(JL[plusJ(t,SELJ).getDay()]);
    return '<div class="v2-cd v2-Trv" style="grid-area:rv"><div class="v2-hd"><b>'+esc(hd0)+'</b></div><div class="v2-Trb v2-Trc"><span class="v2-Tri">'+(fini?ic("ok",1.6):ic("horl",1.6))+'</span><div class="v2-Trx"><b>'+(fini?"Journée terminée":"Journée libre")+"</b><span>"+(fini?Ls.length+" rendez-vous fait"+(Ls.length>1?"s":"")+" aujourd’hui":"Rien de prévu ce jour-là")+"</span></div></div></div>"}
  var lieu=lieuDe(e),ob=objetE(e,lieu),du=durE(e),tel=st==="pendant"?telDe(e):"",hd,rt="";
  if(st==="pendant"){hd="En cours<span>· finit à "+esc(hh(e.e||e.s))+"</span>";var r=A.hm(e.e||e.s)-n;rt="encore "+(r<60?r+" min":Math.floor(r/60)+" h"+(r%60?" "+p2(r%60):""))}
  else{hd=(auj0&&st==="avant"&&co?"Prochain rendez-vous":"Rendez-vous")+"<span>· "+esc(hh(e.s))+"</span>";rt=auj0&&st==="avant"?dans(e):""}
  var bt=tel?'<a class="v2-Tya" href="tel:'+esc(tel.replace(/[^\d+]/g,""))+'">'+ic("tel",1.6)+"<span>Appeler</span></a>":lieu?'<button type="button" class="v2-Tya" data-v2ya="'+esc(lieu)+'">'+ic("nav",1.6)+"<span>Y aller</span></button>":"";
  return '<div class="v2-cd v2-Trv" style="grid-area:rv"><div class="v2-hd"><b>'+hd+'</b><span class="sp"></span>'+(rt?'<em class="v2-Tor">'+esc(rt)+"</em>":"")+'</div><div class="v2-Trb"><span class="v2-Tri">'+ic(icEv(e),1.5)+'</span><div class="v2-Trx"><b>'+esc(e.t)+"</b>"+(ob||du?"<span>"+esc([ob,du].filter(Boolean).join(" · "))+"</span>":"")+(lieu?"<small>"+esc(lieu)+"</small>":"")+"</div>"+(co?bt:"")+"</div>"+(!co&&bt?'<div class="v2-Trf">'+bt+"</div>":"")+"</div>"}
function demainTab(t){var j=plusJ(t,1),Ls=evs(iso(j));
  var h='<div class="v2-cd v2-Tdm" style="grid-area:dm"><button type="button" class="v2-hd v2-Tbg" data-v2go="planning"><b>Demain</b><span>· '+esc(cap(JL[j.getDay()]))+" "+j.getDate()+'</span><span class="sp"></span><span class="v2-Tlk">Planning '+ic("chev",1.8)+"</span></button>";
  if(!Ls.length)return h+'<div class="v2-Trb v2-Trc"><span class="v2-Tri">'+ic("ok",1.6)+'</span><div class="v2-Trx"><b>Rien de prévu demain</b><span>Votre journée est libre</span></div></div></div>';
  return h+'<div class="v2-Tdb">'+Ls.slice(0,2).map(function(x){var li=lieuDe(x);return '<div class="v2-Tde"><div class="v2-Tdh"><b>'+esc(hh(x.s))+"</b>"+(x.e?"<small>"+esc(hh(x.e))+"</small>":"")+'</div><span class="v2-Tdi">'+ic(icEv(x),1.5)+'</span><div class="v2-Trx"><b>'+esc(x.t)+"</b><span>"+esc([objetE(x,li),li].filter(Boolean).join(" · "))+"</span></div></div>"}).join("")+
    (Ls.length>2?'<div class="v2-Tdp">+ '+(Ls.length-2)+" autre"+(Ls.length>3?"s":"")+" demain</div>":"")+"</div></div>"}
function afTab(){var C=choses(),co=R.classList.contains("v2-co"),Nn=4,mo=C.length>Nn,Vv=C.slice(0,Nn),cal=!mo&&Vv.length<Nn;ACC_C=C;
  var h='<div class="v2-cd v2-Taf" style="grid-area:af"><div class="v2-hd"><b>À faire</b><span>· '+C.length+'</span><span class="sp"></span>'+(C.length?'<button type="button" class="v2-tv" data-v2="toutvoir">Tout voir ›</button>':"")+'</div><div class="v2-Tal'+(co?"":" v2-T22")+'">';
  Vv.forEach(function(c,i){h+='<button type="button" class="v2-l v2-Tl" data-v2af="'+i+'"><span class="ic'+(i===0&&c.r?" dk":"")+'">'+(i===0&&c.r?"<span>"+ic(c.ic,1.5)+"</span>":ic(c.ic,1.4))+'</span><div class="x"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+'</b><span class="v2-cap">'+esc(c.s)+"</span>"+(c.m||c.e?'<span class="v2-Tm">'+(c.m?"<b>"+esc(c.m)+"</b>":"")+'<small'+(c.r?' class="r"':"")+">"+esc(c.e)+"</small></span>":"")+"</div></button>"});
  if(cal||!C.length)h+='<div class="v2-l v2-Tl v2-Tok"><span class="ic"><i class="v2-ring"></i></span><div class="x"><b>'+(C.length?"Tout le reste est à jour":"Tout est à jour")+'</b><span class="v2-cap">Rien d’autre ne vous attend</span></div></div>';
  return h+"</div></div>"}
function accTab(){var t=auj(),k0=iso(t),j=plusJ(t,SELJ),kj=iso(j),E=evs(kj),pc=R.classList.contains("v2-pcz");
  var h='<div class="v2-T"><div class="v2-cd v2-jr v2-Tjr" style="grid-area:jr"><div class="v2-hd"><b>'+esc(cap(JL[j.getDay()]))+" "+j.getDate()+"</b><span>· "+esc(cap(MO[j.getMonth()]))+" "+j.getFullYear()+'</span></div><div class="v2-5j" data-v2j>';
  var a=-2,b=2;if(pc){var dw=(j.getDay()+6)%7;a=-dw;b=6-dw}
  for(var i=a;i<=b;i++){var x=plusJ(j,i),k=iso(x),n=evs(k).length;h+='<button type="button" class="v2-j'+(i===0?" on":"")+(k<k0?" pas":"")+'" data-v2d="'+(SELJ+i)+'" aria-label="'+esc(JL[x.getDay()]+" "+x.getDate())+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b>"+(n?"<i></i>":"")+"</button>"}
  h+="</div>";
  var nm=nowMin(),cur=-1;E.forEach(function(e,q){if(cur<0&&kj===k0&&A.hm(e.e||e.s)>nm)cur=q});if(cur<0&&E.length)cur=kj===k0?E.length-1:0;var sel=SELE!=null&&E[SELE]?SELE:cur;
  if(E.length){var a0=Math.max(0,Math.min(sel-1,E.length-4));h+='<div class="v2-hrs">'+E.slice(a0,a0+4).map(function(e,q){var ii=a0+q,fait=kj<k0||(kj===k0&&A.hm(e.e||e.s)<=nm);
      return '<button type="button" class="v2-hr'+(ii===sel?" on":fait?" fait":ii===sel+1?" n2":"")+'" data-v2e="'+ii+'">'+ic(fait&&ii!==sel?"ok":icEv(e),1.5)+"<span>"+esc(hh(e.s))+"</span></button>"}).join("")+"</div>"}
  else h+='<div class="v2-hrs v2-Tlib"><span>Journée libre</span></div>';
  return h+"</div>"+rdvTab(t,k0,kj,E)+afTab()+caTab()+demainTab(t)+"</div>"}
/* autant de lignes À faire qu'il en tient au-dessus du + (iPhone SE : moins de lignes, « Tout voir » montre le reste) */
function lignesAF(el){var H=PGS.clientHeight||(innerHeight-236),pt=plus.getBoundingClientRect().top-PGS.getBoundingClientRect().top;if(!(pt>0))pt=H-90;
  var haut=innerHeight<=700?104+10+36+10+62+10+36:118+12+36+12+62+12+36;return Math.max(1,Math.floor((pt-10-haut)/54))}
/* Pages pleines de l'Accueil (maquette) : « N rendez-vous » (toucher le rendez-vous du moment) et le détail d'une chose À faire.
   Le haut et la roue sont cachés, ‹ rond en haut à droite revient à l'Accueil tel qu'on l'a laissé. */
var FP=null;
function fpOuvre(h,on){fpFerme(true);var w=d.createElement("div");w.className="v2-fp";w.innerHTML=h;d.getElementById("v2").appendChild(w);FP=w;R.classList.add("v2-fpo");
  requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add("on")})});
  w.addEventListener("click",function(e){if(e.target.closest("[data-v2fx]")){vibre();fpFerme();return}if(on)on(e)})}
function fpFerme(vite){var w=FP;if(!w)return;FP=null;R.classList.remove("v2-fpo");if(vite){w.remove();return}w.classList.remove("on");setTimeout(function(){w.remove()},300)}
function fpHaut(p,t){return '<div class="v2-fph"><div><small>'+esc(p)+"</small><b>"+esc(t)+'</b></div><button type="button" class="v2-fpx" data-v2fx aria-label="Revenir">'+ic("ret",1.6)+"</button></div>"}
function jourFen(kj){var t=auj(),k0=iso(t),j=new Date(kj+"T12:00:00"),E=evs(kj),n=new Date(),nm=n.getHours()*60+n.getMinutes();
  var h0=7,h1=20;E.forEach(function(e){var a=Math.floor(A.hm(e.s)/60),b=Math.ceil(A.hm(e.e||e.s)/60);if(a<h0)h0=a;if(b>h1)h1=Math.min(23,b)});
  var NH=h1-h0+1,top=function(m){return "calc("+((m/60-h0)/NH*100).toFixed(3)+"% + 0px)"};
  var h=fpHaut((kj===k0?"Aujourd’hui · ":"")+cap(JL[j.getDay()])+" "+j.getDate()+" "+MO[j.getMonth()],E.length?E.length+" rendez-vous":"Journée libre")+'<div class="v2-tl">';
  for(var i=0;i<NH;i++)h+='<div class="v2-tlh" style="top:'+(i/NH*100).toFixed(3)+'%"><span>'+(h0+i)+":00</span><i></i></div>";
  E.forEach(function(e,q){var m=A.hm(e.s),fait=kj<k0||(kj===k0&&A.hm(e.e||e.s)<=nm),qq=String(e.w||"").split(" · ").filter(Boolean),dt=(lieuDe(e)?qq.slice(1):qq).join(" · ");
    h+='<button type="button" class="v2-tle'+(fait?" fait":"")+'" data-v2te="'+q+'" style="top:'+top(m+30)+'"><b>'+esc(hh(e.s))+"</b><strong>"+esc(e.t)+"</strong>"+(fait?ic("ok",1.6):"")+(dt?"<span>· "+esc(dt)+"</span>":"")+"</button>"});
  if(kj===k0&&nm>=h0*60&&nm<=(h1+1)*60)h+='<div class="v2-tln" style="top:'+top(nm)+'"></div>';
  h+="</div>";
  fpOuvre(h,function(e){var b=e.target.closest("[data-v2te]");if(!b)return;vibre();var ev=E[+b.dataset.v2te];if(ev)evFen(ev,kj)})}
function afFen(c){if(!c)return;var parts=String(c.s||"").split(" · ").filter(Boolean),K=[],et=String(c.e||"").replace(/\s*›\s*$/,"");
  var PG={facture:"Facture",factures:"Factures",devis:"Devis",predevis:"Pré-devis",depenses:"Dépenses",achats:"Achats",clients:"Clients",entretiens:"Entretiens"};
  var g=c.go||{},quoi=g.prev?"Chantier":PG[g.accv]||"";
  if(g.prev){K.push(["Chantier",c.v2]);if(parts[0])K.push(["Qui",parts[0]]);if(et)K.push(["État",cap(et)])}
  else{if(parts[0])K.push(["Client",parts[0]]);if(c.m)K.push([/€/.test(c.m)?"Montant":"Nombre",c.m]);
    parts.slice(1).forEach(function(p){var m=/^(\S+)\s+(.+)$/.exec(p);if(m)K.push([cap(m[1]),m[2]]);else K.push(["",p])});
    if(et)K.push(["État",cap(et)])}
  var h=fpHaut("À faire"+(quoi?" · "+quoi:""),c.v1+" "+c.v2)+'<div class="v2-kvl">'+K.map(function(k){return "<div><span>"+esc(k[0])+"</span><b>"+esc(k[1])+"</b></div>"}).join("")+"</div>"+
    '<button type="button" class="v2-fpgo" data-v2fg>'+esc(c.v1+" "+c.v2)+ic("chev",1.8)+"</button>";
  fpOuvre(h,function(e){if(!e.target.closest("[data-v2fg]"))return;vibre();fpFerme(true);faire(c)})}
function faire(c){var g=c&&c.go;if(!g)return;
  if(g.prev){var n=$("#nb-chantiers");if(n)n.click();setTimeout(function(){if(window.PCCH)PCCH.ouvrir(g.prev,"agenda")},80);return}
  if(g.accv){if(g.accv==="entretiens"){aller("clients");return}if(L.some(function(p){return p[0]===g.accv}))aller(g.accv);else{var b=$("#nb-"+g.accv);if(b)b.click()}}}
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest(".v2-pg");if(!pg)return;
  if(t.closest('a[href^="tel:"]')){vibre();return}
  if((b=t.closest("[data-v2ca]"))){vibre();CAV=CAV==="a"?"m":"a";try{localStorage.setItem("pc-v2-cav",CAV)}catch(_){}var tl=b.closest(".v2-tlsB");if(tl&&TBT){var w=d.createElement("div");w.innerHTML=tuilesB(TBT);tl.parentNode.replaceChild(w.firstChild,tl)}return}
  if((b=t.closest("[data-v2nr]"))){vibre();var s0=b.dataset.v2nr,h1=p2(Math.min(23,+s0.slice(0,2)+1))+s0.slice(2);try{if(window.PCPLAN&&PCPLAN.fiche)PCPLAN.fiche({d:iso(plusJ(auj(),SELJ)),s:s0,e:h1});else aller("planning")}catch(_){aller("planning")}return}
  if((b=t.closest("[data-v2d]"))){SELJ=+b.dataset.v2d;SELE=null;vibre();remplir("accueil");return}
  if((b=t.closest("[data-v2e]"))){SELE=+b.dataset.v2e;vibre();remplir("accueil");return}
  if((b=t.closest("[data-v2ya]"))){vibre();if(window.PCGPS)PCGPS.ouvrir(b.dataset.v2ya);return}
  if((b=t.closest("[data-v2af]"))){vibre();afFen(ACC_C[+b.dataset.v2af]);return}if((b=t.closest(".v2-mom"))&&!t.closest("[data-v2ya]")&&b.closest(".v2-pg")&&!b.closest(".v2-pgT")){vibre();jourFen(iso(plusJ(auj(),SELJ)));return}
  if((b=t.closest('[data-v2="toutvoir"]'))){vibre();toutVoir();return}
  if((b=t.closest('[data-v2go]'))){vibre();aller(b.dataset.v2go);return}});
PGS.addEventListener("pointerdown",function(e){var z=e.target.closest&&e.target.closest(".v2-Tcz");if(!z)return;var n=+z.dataset.v2cv||12;
  function mv(ev){var r=z.getBoundingClientRect(),k=Math.round((ev.clientX-r.left)/r.width*11);k=Math.max(0,Math.min(n-1,k));if(k!==CAM){CAM=k;vibre();remplir("accueil");z=$(".v2-Tcz",PAGE.accueil)||z;courbe()}}
  function fin(){CAM=null;remplir("accueil");courbe();d.removeEventListener("pointermove",mv);d.removeEventListener("pointerup",fin);d.removeEventListener("pointercancel",fin)}
  mv(e);d.addEventListener("pointermove",mv);d.addEventListener("pointerup",fin);d.addEventListener("pointercancel",fin)});
/* glisser la bande des 5 jours (comme la maquette) : la bande suit le doigt, un jour passé = petite vibration, élan au lâcher (3 jours au plus) */
(function(){var x0=0,y0=0,on=0,mv=false,H=[],PIT=70;
  function bande(){return $('.v2-pg[data-v="accueil"] [data-v2j]')}
  function pose(dx,tr){var b=bande();if(!b)return;$$(".v2-j",b).forEach(function(j){j.style.transition=tr||"none";j.style.transform=dx?"translateX("+dx.toFixed(1)+"px)":""})}
  PGS.addEventListener("pointerdown",function(e){var el=e.target.closest("[data-v2j]");if(!el)return;on=1;mv=false;x0=e.clientX;y0=e.clientY;H=[[e.clientX,e.timeStamp]];PIT=el.clientWidth/5||70});
  PGS.addEventListener("pointermove",function(e){if(!on)return;var dx=e.clientX-x0;
    if(!mv){if(Math.abs(dx)<6)return;if(Math.abs(e.clientY-y0)>Math.abs(dx)){on=0;return}mv=true}
    H.push([e.clientX,e.timeStamp]);if(H.length>6)H.shift();
    while(dx<=-PIT){SELJ++;SELE=null;x0-=PIT;dx+=PIT;vibre();remplir("accueil")}
    while(dx>=PIT){SELJ--;SELE=null;x0+=PIT;dx-=PIT;vibre();remplir("accueil")}
    pose(dx*.9)});
  function fin(e){if(!on)return;on=0;if(!mv)return;PGS._nc=Date.now();var dx=e.clientX-x0,a=H[0],z=H[H.length-1],v=(e.timeStamp-z[1])<90&&z[1]>a[1]?(z[0]-a[0])/(z[1]-a[1]):0;
    var st=Math.max(-3,Math.min(3,Math.round(-v*110/PIT)));if(!st&&Math.abs(dx)>PIT*.45)st=dx<0?1:-1;
    if(st){SELJ+=st;SELE=null;vibre();remplir("accueil");pose(0)}else pose(0,"transform .3s cubic-bezier(.32,.72,0,1)")}
  PGS.addEventListener("pointerup",fin);PGS.addEventListener("pointercancel",fin)})();
PGS.addEventListener("click",function(e){if(PGS._nc&&Date.now()-PGS._nc<300){e.stopPropagation();e.preventDefault()}},true);
/* Tout voir (À faire) : la liste complète dans la même fenêtre que Mon compte ; chaque ligne fait la même chose que sur l'Accueil */
var TV=null,TVC=[];
function toutVoir(){var C=choses();TVC=C;
  if(!TV){TV=d.createElement("div");TV.className="v2-mc v2-tvp";TV.innerHTML='<div class="v2-mcv" data-tvx="x"></div><div class="v2-mcp" role="dialog" aria-label="À faire"></div>';R.appendChild(TV);
    TV.addEventListener("click",function(e){var t=e.target,b;if((b=t.closest("[data-v2tv]"))){var c=TVC[+b.dataset.v2tv];vibre();fermerTV();if(c)faire(c);[80,300].forEach(function(ms){setTimeout(veille,ms)});return}if(t.closest("[data-tvx]")){vibre();fermerTV()}})}
  var h='<button type="button" class="v2-mcx" data-tvx="x" aria-label="Fermer">'+ic("croix",1.6)+"</button>"+
    '<div class="v2-mch"><span class="ju">'+ic("ok",1.5)+'</span><div><b>À faire</b><small>'+(C.length?C.length+" chose"+(C.length>1?"s":"")+" à faire":"Tout est à jour")+"</small></div></div>"+
    '<div class="v2-mctt">Aujourd’hui</div><div class="v2-mccd v2-tvl">'+(C.length?C.map(function(c,i){return '<button type="button" class="v2-mcln g" data-v2tv="'+i+'"><span class="i">'+ic(c.ic,1.5)+'</span><span class="t"><b><strong>'+esc(c.v1)+"</strong> "+esc(c.v2)+"</b><small>"+esc(c.s)+'</small></span><span class="r"><b>'+esc(c.m)+"</b><small"+(c.r?' class="rg"':"")+">"+esc(c.e)+"</small></span></button>"}).join(""):ligneMC("ok","Tout est à jour","Rien d’autre à faire","data-tvx",1))+"</div>";
  $(".v2-mcp",TV).innerHTML=h;void TV.offsetWidth;TV.classList.add("on");R.classList.add("v2-mco")}
function fermerTV(){if(!TV)return;TV.classList.remove("on");R.classList.remove("v2-mco")}
PLUS.accueil=function(){if(window.PCF2&&PCF2.cree){crFen();return}if(window.PCEP&&PCEP.agir&&PCEP.agir("ep-creer"))return;return false};


/* ============================== MODÈLE COMMUN DES PAGES ==============================
   Maquette : carte « Page · détail » (titre, 2 chiffres), onglets en dégradé (choisi en couleur, nombre doré), lignes
   (colonne d'icônes en dégradé, nom, petite ligne en capitales, montant et état à droite). Les chiffres, les onglets et les
   lignes sont ceux de la page de l'Espace actuel (mêmes données, mêmes calculs), et chaque ligne ouvre ce qu'elle ouvrait. */
var txt=function(e){return e?String(e.textContent||"").replace(/\s+/g," ").trim():""};
function vueOld(v){if(v==="predevis"&&demo())v="devis";var b=$("#nb-"+v);return d.getElementById("v-"+((b&&b.dataset.v)||v))}
function visDans(r,V){for(var e=r;e&&e!==V;e=e.parentElement){if(e.hidden)return false;if(e.classList.contains("rf-cache")&&e!==r)return false;if(e.style&&e.style.display==="none"&&!e._rfpgH)return false}return !!e}
var GEN={
 devis:{ic:"Devis",rows:".cf-li",cartes:1,data:function(){return demo()?horsV("devis",window.PCDV2&&PCDV2()):dvData()},grandL:function(o,i){return dvGrandL(o,i)},tabs2:function(T){return dvTabs(T)},lignes:function(V,on){return dvL2(on)},hero2:function(L,on,T){return dvH2(T)},vide:function(on){return dvVrai()?dvVide(on):null}},factures:{ic:"Factures",cartes:1,rows:".cf-li",data:function(){return faVrai()?faData():horsV("factures",window.PCCL&&PCCL.fa&&PCCL.fa())},tabs2:function(T){return faTabs(T)},lignes:function(V,on){return faVraiL(on)},hero2:function(){return faVraiH()}},clients:{ic:"Clients",cartes:1,rows:".cf-li",data:function(){return skVideAtt(horsV("clients",window.PCCL&&PCCL.v2&&PCCL.v2()),function(){return srvAtt()||syncAtt()})}},
 chantiers:{ic:"Chantiers",cartes:1,rows:".chrow,.cf-li",data:function(){return skVideAtt(chData(),syncAtt)},fix:chFix,hero2:chHero,grandL:chGrandL},depenses:{ic:"Dépenses",cartes:1,rows:".cf-li",data:function(){return skVideAtt(depData(),syncAtt)},hero2:function(L,on,T,H){var a=tabN(T,/class/i);if(a===-1)a=L.length;if(!H||!H.n)return null;return {det:a!=null?a+" à classer":"",g:'<div><span class="v2-cap">'+esc(H.k||"Ce mois")+'</span><span class="g">'+esc(H.n)+(H.u?"<em>"+esc(H.u)+"</em>":"")+"</span></div>",d:a!=null?'<div class="d"><span class="v2-cap">À classer</span><b>'+a+" dépense"+(a>1?"s":"")+"</b></div>":""}}},prix:{ic:"Achats",cartes:1,rows:".cf-li",data:function(){return achData()}},
 predevis:{ic:"Pré-devis",cartes:1,rows:".cf-li,.pdv-li,.pdv-r",data:function(){return demo()?horsV("devis",window.PCDV2&&PCDV2(),"predevis"):pdData()},lignes:function(V,on){return pdVraiL(on)},hero2:function(L,on,T){return pdVraiH()}},produits:{ic:"Produits",cartes:1,rows:".cf-li,.prw-r,.pr-li",data:function(){return prodData()},lignes:function(V,on){return prPrixL(on)},hero2:function(L,on,T){var m=tabN(T,/mes produits/i),v=tabN(T,/cliky/i);if(m===-1)m=L.length;if(v===-1)v=L.length;if(m==null)return null;return {det:m+" produit"+(m>1?"s":""),g:'<div><span class="v2-cap">Mes produits</span><span class="g">'+m+"<em>produit"+(m>1?"s":"")+"</em></span></div>",d:v?'<div class="d"><span class="v2-cap">À vérifier par Cliky</span><b>'+v+" prix</b></div>":""}}},cotes:{ic:"Prise de cotes",cartes:1,rows:".ct-r",data:function(){return ctData()},hero2:function(L,on,T,H){var f=tabN(T,/faite/i),a=tabN(T,/faire/i);if(f===-1)f=L.length;if(a===-1)a=L.length;if(a==null&&!H)return null;var n=a!=null?a:+(H&&H.n||0);return {det:n+" à faire",g:'<div><span class="v2-cap">À faire</span><span class="g">'+n+"<em>prise"+(n>1?"s":"")+" de cotes</em></span></div>",d:'<div class="d"><span class="v2-cap">Faites</span><b>'+(f||0)+" faite"+((f||0)>1?"s":"")+"</b></div>"}},lignes:function(V,on){if(on&&!/faire/i.test(on.l))return null;var N=window.RFV2&&RFV2.ctAFaire?RFV2.ctAFaire():[];
   return N.map(function(n){var p=n.split(" · ");return {t:p[0],s:p.slice(1).join(" · "),v:"",e:"Mesurer",o:true,go:function(){var g=V&&$(".ct-go",V);if(g)g.click();setTimeout(function(){var cb=$$("[data-ct-c]").filter(function(x){return x.getAttribute("data-ct-c")===n})[0];if(cb)cb.click()},60)}}})}}};
/* 26/12 Produits · Mes prix : les mises à jour proposées (.upd : nouveau prix d'un fournisseur, nouvel article) n'étaient pas lues
   (l'onglet disait 3 et montrait « Rien ici ») : une ligne par proposition, toucher = petit choix avec les 2 vrais boutons (Accepter / Garder). */
function prPrixL(on){if(!on||!/prix/i.test(on.l))return null;var W=d.getElementById("pr-prix");if(!W||!W.querySelector(".upd"))W=d.getElementById("a-prix");if(!W)return null;
  return $$(".upd",W).filter(function(u){return !u.closest("#v2")&&!u.hidden}).map(function(u){var b=$("div>b",u)||$("b",u),sm=$("small",u),ch=$(".ch",u),nb=ch&&$("b",ch),up=ch&&$(".up",ch),u2=ch&&$("small",ch),ok=$("[data-ok]",u),no=$("[data-no]",u),alerte=!!(sm&&$("b",sm)),fait=u.classList.contains("done"),pl=$(".pill",u);
    if(fait)return {t:txt(b),s:sm?txt(sm).split(" · ").slice(0,2).join(" · ").replace(/\s*hausse.*$/i,""):"",v:nb?txt(nb):"",e:pl?txt(pl):"Fait",ic:"Produits",go:function(){}};
    return {t:txt(b),s:sm?txt(sm).split(" · ").slice(0,2).join(" · ").replace(/\s*hausse.*$/i,""):"",v:nb?txt(nb):"",e:up?txt(up):u2?txt(u2):"",r:alerte,ic:"Produits",
      go:function(){var O=[];if(ok)O.push({l:txt(ok),s:nb?txt(b)+" à "+txt(nb):"",go:function(){ok.click();[60,300].forEach(function(ms){setTimeout(function(){remplir("produits")},ms)})}});
        if(no)O.push({l:txt(no),go:function(){no.click();[60,300].forEach(function(ms){setTimeout(function(){remplir("produits")},ms)})}});
        var tout=d.getElementById("okall"),reste=$$(".upd:not(.done)",W).length;if(tout&&reste>1)O.push({l:"Tout accepter",s:reste+" propositions",go:function(){tout.click();[60,300].forEach(function(ms){setTimeout(function(){remplir("produits")},ms)})}});if(O.length)choix(O)}}})}
/* 26/12 « tout seul » : une page dont le module donne ses données (GEN[v].data) n'ouvre plus l'ancienne page dessous.
   Toucher une ligne = un bouton de l'Espace d'avant, recréé le temps du clic avec le même attribut (les modules écoutent tout le document). */
function seulD(v){var c=GEN[v];if(!c||!c.data||/[?&]v2seul=0\b/.test(location.search))return null;try{return c.data()||null}catch(e){return null}}
function clicA(a,v){var x=d.createElement("button");x.type="button";x.hidden=true;x.setAttribute(a[0],a[1]==null?"":a[1]);d.body.appendChild(x);try{x.click()}catch(e){}x.remove();
  [20,90,200,450].forEach(function(ms){setTimeout(function(){if(courant()===v)remplir(v);veille()},ms)})}
function depData(){var A=window.PCDEP&&PCDEP.v2&&PCDEP.v2();if(!A)return null;
  return {T:A.tabs.map(function(t){return {l:t[1],n:t[2]?String(t[2]):"",on:t[0]===A.seg,go:function(){A.seg2(t[0])}}}),H:{k:A.cur?"Ce mois":A.mois,n:A.total,u:"HT"},
    L:A.L.map(function(o){return {t:o.t,s:o.s,v:o.v,e:o.e,o:o.o,ic:o.ic,go:function(){clicA(o.a,"depenses")}}})}}
function prodData(){var A=window.PCPROD&&PCPROD.v2&&PCPROD.v2();if(!A)return null;
  var T=A.tabs.map(function(t){return {l:t[1],n:t[2]?String(t[2]):"",on:t[0]===A.seg,go:function(){A.seg2(t[0])}}}),on=T.filter(function(t){return t.on})[0];
  var L=A.seg==="prix"?(prPrixL(on)||[]):A.L.map(function(o){return {t:o.t,s:o.s,v:o.v,e:o.e,r:o.r,go:function(){clicA(o.a,"produits")}}});
  return {T:T,H:{k:"Votre base",n:String(A.n),u:"produits",s:A.tabs.filter(function(t){return t[2]&&t[0]!=="cliky"}).map(function(t){return t[2]+" "+t[1].toLowerCase()}).join(" · ")},L:L}}
function ctData(){var A=window.PCCOTES&&PCCOTES.v2&&PCCOTES.v2();if(!A)return null;
  return {T:A.tabs.map(function(t){return {l:t[1],n:t[2]?String(t[2]):"",on:t[0]===A.seg,go:function(){A.seg2(t[0])}}}),H:{k:"À faire",n:String(A.nF),u:A.nF>1?"prises de cotes":"prise de cotes",s:"Faites : "+A.nD},
    L:A.L.map(function(o){return {t:o.t,s:o.s,v:"",e:o.e||"",o:o.o,go:function(){o.fn();[60,300].forEach(function(ms){setTimeout(veille,ms)})}}})}}
/* page dont le module donne son HTML (le même qu'avant) : lu hors de l'ancienne page ; toucher = copie cachée du vrai bouton, cliquée puis retirée */
function clicE(el,v){var x=el.cloneNode(true);x.hidden=true;d.body.appendChild(x);try{x.click()}catch(e){}x.remove();[20,90,200,450].forEach(function(ms){setTimeout(function(){if(courant()===v)remplir(v);veille()},ms)})}
/* 31/12 : même HTML que la dernière fois = même lecture (avant : la liste d'avant était relue en entier à chaque remplissage, ~5 fois par arrivée) */
var HVC={};
function horsV(v,h,vr){if(!h)return null;vr=vr||v;var kc=v+"|"+vr,C0=HVC[kc];if(C0&&C0.h===h)return C0.z;var D=d.createElement("div");D.innerHTML=h;var c=GEN[v];
  var T=lireTabs(v,D).map(function(t){var el=t.el;t.go=function(){if(el)clicE(el,vr)};return t}),H=lireHero(v,D),L=lireLignes(v,D);
  L.forEach(function(o){var el=o.el;o.go=function(){clicE(el,vr)}});
  var z={T:T,H:H,L:L};HVC[kc]={h:h,z:z};return z}
/* Chantiers : la liste toute seule ; toucher un chantier ouvre l'ancienne page dessous puis la fiche, exactement comme avant (fiche et sous-pages y vivent) */
function chData(){var P=window.PCCH;if(!P||!P.liste2)return null;var Z=horsV("chantiers",P.liste2());if(!Z)return null;
  Z.T.forEach(function(t){var k=t.el&&t.el.getAttribute("data-chv"),ii=t.el&&t.el.querySelector("i");if(!t.n&&ii)t.n=ii.textContent.trim();t.go=function(){P.vue2(k)}});
  Z.L.forEach(function(o){var id=o.el&&o.el.getAttribute("data-showch");o.go=function(){DVU.chantiers=1;var b=$("#nb-chantiers");if(b&&b.dataset.v&&b.getAttribute("aria-selected")!=="true"){try{b.click()}catch(e){}}
    setTimeout(function(){P.ouvrir2(id);[20,90,200,450].forEach(function(ms){setTimeout(function(){if(courant()==="chantiers")remplir("chantiers");veille()},ms)})},30)}});return Z}
function achData(){var A=window.PCCMD&&PCCMD.v2&&PCCMD.v2();if(!A)return null;var md=A.mode==="att"?"four":A.mode;
  return {T:A.tabs.map(function(t){return {l:t[1],n:t[2]?String(t[2]):"",on:t[0]===md,go:function(){A.seg(t[0])}}}),H:A.H,
    L:A.L.map(function(o){return {t:o.t,s:o.s,v:o.v,e:o.e,o:o.o,go:function(){if(o.href){location.href=o.href;return}clicA(o.a,"prix")}}})}}
function lireTabs(v,V){var c=window.RFV2&&RFV2.PG[v];if(!c||!c.tabs||!V)return [];return (v==="factures"&&$("#vfa .dvw-t",V)?$$("#vfa .dvw-t",V):$$(c.tabs,V)).filter(function(b){return !b.hidden}).map(function(b,i){var o=RFV2.info(b)||{};
  var on=b.getAttribute("aria-selected")==="true"||b.getAttribute("aria-pressed")==="true"||b.classList.contains("on")||b.classList.contains("rf-on");var em=$("em",b);return {l:o.l||(em?txt(b).replace(txt(em),"").trim():txt(b)),n:o.n||(em?txt(em):""),on:on,el:b}})}
function lireHero(v,V){var c=window.RFV2&&RFV2.PG[v];if(!c||!c.hero||!V)return null;try{return c.hero(V)}catch(e){return null}}
function rouge(el){return !!(el&&(el.matches(".late,.ko,.rouge,.red,.err,.r")||/retard|relancer|à appeler/i.test(txt(el))))}
var TEMPS=/\b(matin|soir|hier|aujourd|demain|\d+\s?h\b|\d+\s?h\s?\d|lun\.|mar\.|mer\.|jeu\.|ven\.|sam\.|dim\.|créée|payée|envoyée|reçue|il y a)/i;
function lireLigne(r){var tx=$(".tx",r)||r,b=$("b",tx),S=$$("small",tx),m=$(".cf-m",r),mb=m&&$("b",m),pl=$(".pill",r)||(m&&$("span",m)),et=$(".cf-et",r),rg=$(".ring span",r);
  var t=txt(b),p=t.split(" · "),ti=p[0],s0=S[0]?txt(S[0]).split(" · ").filter(function(x){return !TEMPS.test(x)}).join(" · "):"",sous=s0||p.slice(1).join(" · ");if(r.classList.contains("chrow")&&p[1])sous=p[1]+(s0?" · "+s0:"");
  var pe=p.filter(function(x){return /€/.test(x)})[0];if(pe&&!mb){p=p.filter(function(x){return x!==pe});ti=p[0]}
  var val=mb?txt(mb):pe?pe.replace(/\s?TTC$/,""):rg?txt(rg).replace(/(\d)%/,"$1\u00a0%"):"",etat=pl?txt(pl):"";
  if(et&&!etat){var e=txt(et),mm=/([\d\s\u00a0\u202f.,]+\s?€(?:\s?HT)?)/.exec(e);etat=e.replace(/\s*·\s*[\d\s\u00a0\u202f.,]+\s?€(\s?HT)?/,"");if(mm&&!val)val=mm[1].replace(/\s?HT$/,"").trim()}
  return {t:ti,s:sous,v:val,e:etat,r:rouge(pl)||rouge(et),o:!!(et&&et.classList.contains("on")),el:r}}
function cleL(r){return [].filter.call(r.attributes,function(a){return /^data-/.test(a.name)&&a.name!=="data-pk"}).map(function(a){return "["+a.name+'="'+(window.CSS&&CSS.escape?CSS.escape(a.value):a.value)+'"]'}).join("")}
function ligneVive(o){if(o.el&&o.el.isConnected)return o.el;if(o.hx){var xi=d.getElementById("x-in");if(!xi)return null;var Lx=$$("button.rs-t,button.pl-t",xi);if(o.cle){var kx=Lx.filter(function(r){try{return r.matches(o.cle)}catch(e){return false}});if(kx.length)return kx[0]}return Lx.filter(function(r){return txt($("b",r))===o.t})[0]||null}var c=GEN[o.vv],V=vueOld(o.vv);if(!c||!V)return null;var L=$$(c.rows,V).filter(function(r){return !r.closest("#v2,[data-rxk]")});if(o.cle){var k=L.filter(function(r){try{return r.matches(o.cle)}catch(e){return false}});if(k.length)return k[0]}var t=L.filter(function(r){var b=$(".tx b",r)||$("b",r);return b&&o.t&&b.textContent.trim()===o.t});return t[0]||null}
function lireLignes(v,V){var c=GEN[v];if(!V||!c)return [];var vu=[];return $$(c.rows,V).filter(function(r){if(r.closest("#v2,[data-rxk]"))return false;if(vu.some(function(x){return x.contains(r)}))return false;if(!visDans(r,V))return false;vu.push(r);return true}).map(function(r,i){var o=lireLigne(r);o.cle=cleL(r);o.ix=i;o.vv=v;return o})}
var PGN={},GRP={};/* page de lignes affichée, par page et onglet */
/* Devis du vrai compte (maquette) : en haut « En attente de signature » (envoyés) et « Acceptés » ; lignes = vrais devis de l'onglet,
   icône selon l'état, montant HT, état en dessous ; toucher = le PDF, comme avant (vrai.js [data-vdoc=pdf]). */
function dvVrai(){try{return window.PCV&&PCV.devis?PCV.devis():null}catch(_){return null}}
var DVST={"À envoyer":["issued","created"],"Envoyés":["sent"],"Acceptés":["accepted"],"Refusés":["rejected"]};
function dvJ(s){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||"");return m?(+m[3])+" "+MO3[+m[2]-1]:""}
function dvVraiL(on){var D=dvVrai();if(!D)return null;var st=DVST[on?on.l:"À envoyer"]||DVST["À envoyer"];
  return D.filter(function(x){return st.indexOf(x.statut)>=0}).map(function(x,i){var e,ic0="Devis",dt;
    if(x.statut==="sent"){dt=x.envoye_le||x.sent_at;e=dt?"Envoyé le "+dvJ(dt):"En attente";ic0="nav"}
    else if(x.statut==="accepted"){dt=x.accepte_le||x.accepted_at;e=dt?"Accepté le "+dvJ(dt):"Accepté";ic0="ok"}
    else if(x.statut==="rejected"){e="Refusé";ic0="croix"}else e="Prêt à envoyer";
    return {t:x.client||"Devis",s:x.titre||x.objet||("Devis n° "+(x.numero||"")),v:eur(+x.ht||0),e:e,ic:ic0,go:function(){var b=d.querySelector('#vd [data-vdoc="pdf"][data-id="'+x.id+'"]');if(b){b.click();[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}},ix:i,vv:"devis"}})}
function dvVraiH(T){var D=dvVrai();if(!D)return null;var som=function(a){return D.filter(function(x){return a.indexOf(x.statut)>=0}).reduce(function(t,x){return t+(+x.ht||0)},0)},
  ne=D.filter(function(x){return x.statut==="issued"||x.statut==="created"}).length;
  return {det:ne+" à envoyer",g:'<div><span class="v2-cap">En attente de signature</span><span class="g">'+esc(eur(som(["sent"])))+"</span></div>",d:'<div class="d"><span class="v2-cap">Acceptés</span><b>'+esc(eur(som(["accepted"])))+"</b></div>"}}
/* 30/12 Cyril (ses images « Devis ») : onglets Tous · N / À envoyer / Envoyés / Acceptés, une carte par devis avec l'icône et la capsule
   de son état (Prêt à envoyer ambre, Envoyé · il y a Nj bleu, ✓ Accepté vert, Brouillon gris), « N° D/1 · titre » ;
   en haut 2 cases teintées En attente de signature / Acceptés ce mois ; page vide = image + Nouveau devis / Modèles + raccourcis (vrais) */
P.dvf="M7 3.5h6.5l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-9.5A1.5 1.5 0 0 1 5.5 19V5A1.5 1.5 0 0 1 7 3.5z M13.5 3.5V8h4.5";
P.dvok=P.dvf+" M9 14l2.2 2.2 4-4.3";P.crayon="M15.5 4.5l4 4L9 19l-4.5 1 1-4.5z M13.5 6.5l4 4";P.copie="M9 9h10v10H9z M6 15H5V5h10v1";P.livre="M6 4h11a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2V5a1 1 0 0 1 1-1z M5 18a2 2 0 0 1 2-2h11 M9 8h5";
var DVT=ssG("pc-v2-dvt","Tous"),DVG={"Tous":["created","issued","sent","accepted","rejected"],"À envoyer":DVST["À envoyer"],"Envoyés":DVST["Envoyés"],"Acceptés":DVST["Acceptés"]};
function dvTabs(T){var D=dvVrai();if(!D)return T;var n=function(l){return D.filter(function(x){return DVG[l].indexOf(x.statut)>=0}).length};if(!DVG[DVT])DVT="Tous";
  return ["Tous","À envoyer","Envoyés","Acceptés"].map(function(l){var k=n(l);return {l:l,n:l==="Tous"&&k?String(k):"",tn:l==="Tous",on:DVT===l,go:function(){DVT=l;ssS("pc-v2-dvt",l)}}})}
/* 2/1 vrai compte : onglets et lignes de Devis viennent seulement de la vraie liste (avant : onglets lus dans l'ancienne page, puis remplacés) */
function dvData(){var D=dvVrai();if(!D)return null;var T=dvTabs([]),on=T.filter(function(t){return t.on})[0];return {T:T,H:null,L:dvL2(on)||[]}}
function dvIlya(dt){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(dt||"");if(!m)return "";var j=Math.round((new Date(new Date().toDateString())-new Date(+m[1],+m[2]-1,+m[3]))/864e5);return j<=0?"aujourd’hui":j===1?"hier":"il y a "+j+"j"}
function dvL2(on){var D=dvVrai();if(!D)return null;var g=DVG[on?on.l:"Tous"]||DVG["Tous"];
  return D.filter(function(x){return g.indexOf(x.statut)>=0}).map(function(x,i){var e,st,ic0;
    if(x.statut==="sent"){var il=dvIlya(x.envoye_le||x.sent_at);e="Envoyé"+(il?" · "+il:"");st="env";ic0="nav"}
    else if(x.statut==="accepted"){e="Accepté";st="ok";ic0="dvok"}
    else if(x.statut==="rejected"){e="Refusé";st="ko";ic0="croix"}
    else if(x.statut==="created"){e="Brouillon";st="br";ic0="crayon"}else{e="Prêt à envoyer";st="pr";ic0="dvf"}
    var dj=x.statut==="sent"?x.envoye_le||x.sent_at:x.statut==="accepted"?x.accepte_le||x.accepted_at:x.date||x.cree_le||x.created_at||x.issue_date,
      l3=dvJ(dj)?(x.statut==="sent"?"Envoyé le ":x.statut==="accepted"?"Accepté le ":"Créé le ")+dvJ(dj):"";
    return {t:x.client||"Devis",s:[x.numero?"N° "+x.numero:"",x.titre||x.objet||(x.lignes&&x.lignes[0])||""].filter(Boolean).join(" · "),l3:l3,v:eur(+x.ht||0),e:e,st:st,ic:ic0,dv:x,go:function(){var b=d.querySelector('#vd [data-vdoc="pdf"][data-id="'+x.id+'"]');if(b){b.click();[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}},ix:i,vv:"devis"}})}
/* 30/12 14h27 MAQUETTE (pas en ligne) : Cyril n'aime pas le bloc des chiffres → 3 façons au style de l'Accueil, choisies par localStorage pc-v2-dvh
   a = comme « Aujourd'hui » (gros montant en attente + case grise du devis à suivre), b = comme « Décembre » (courbe des devis acceptés),
   c = comme « Demain » (capsule qui partage À envoyer / Envoyés / Acceptés). Le bloc grandit (dvAjuste) pour que les raccourcis arrivent au +. */
function dvBig(n){var t=eur(n),m=/^(.*?)(,\d\d\u00a0€)$/.exec(t);return m?esc(m[1])+"<small>"+esc(m[2])+"</small>":esc(t)}
function dvBloc(D,mode){var sm=function(L){return L.reduce(function(t,x){return t+(+x.ht||0)},0)},S=D.filter(function(x){return x.statut==="sent"}),
  A=D.filter(function(x){return x.statut==="accepted"}),E=D.filter(function(x){return x.statut==="issued"||x.statut==="created"}),mo=new Date().toISOString().slice(0,7),
  Am=A.filter(function(x){return String(x.accepte_le||x.accepted_at||"").slice(0,7)===mo}),fin=D.filter(function(x){return x.statut!=="issued"&&x.statut!=="created"}).length,
  tx=fin?Math.round(100*A.length/fin):0,h="";
  if(mode==="a"){var o=S.slice().sort(function(a,b){return String(a.envoye_le||"").localeCompare(String(b.envoye_le||""))})[0];
    h='<div class="v2-dh dhA"><span class="dh-big">'+dvBig(sm(S))+'</span><span class="dh-sub">En attente de signature · '+S.length+" devis</span>"+
      (o?'<span class="dh-case"><span class="dh-ic">'+ic("nav",1.5)+'</span><span class="dh-tx"><b>'+esc(o.client||"Devis")+" · "+esc(eur(+o.ht||0))+'</b><i>Envoyé '+esc(dvIlya(o.envoye_le||o.sent_at)||"")+'</i></span><span class="dh-pl">'+esc(o.numero?"N° "+o.numero:"Voir")+"</span></span>":"")+
      '<span class="dh-ft"><span>Acceptés ce mois</span><b>'+esc(eur(sm(Am)))+"</b></span></div>"}
  else if(mode==="b"){var y=new Date().getFullYear(),M=[];for(var i=0;i<12;i++)M.push(0);A.forEach(function(x){var m=/^(\d{4})-(\d\d)/.exec(x.accepte_le||x.accepted_at||"");if(m&&+m[1]===y)M[+m[2]-1]+=+x.ht||0});
    var cm=new Date().getMonth(),cu=[],t=0;for(i=0;i<=cm;i++){t+=M[i];cu.push(t)}var mx=Math.max(1,t),pts=cu.map(function(v,i){return [cm?200*i/cm:200,56-50*v/mx]});
    var dd=pts.map(function(q,i){return (i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1)}).join(" "),lp=pts[pts.length-1];
    h='<div class="v2-dh dhB"><span class="dh-row"><span><span class="dh-big">'+dvBig(sm(A))+'</span><span class="dh-sub">Acceptés en '+y+'</span></span><i class="dh-pil">'+A.length+" devis</i></span>"+
      '<span class="dh-crb"><svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path class="ar" d="'+dd+' L'+lp[0].toFixed(1)+' 60 L0 60 Z"/><path class="ln" d="'+dd+'" vector-effect="non-scaling-stroke"/></svg><i class="pt" style="left:'+(lp[0]/2)+'%;top:'+(lp[1]/60*100)+'%"></i></span>'+
      '<span class="dh-ft"><span>En attente de signature</span><b>'+esc(eur(sm(S)))+"</b></span></div>"}
  else{var N=D.filter(function(x){return x.statut!=="rejected"}).length||1,seg=function(L,c){return L.length?'<i class="'+c+'" style="flex:'+L.length+'"></i>':""};
    h='<div class="v2-dh dhC"><span class="dh-row"><span><span class="dh-big">'+dvBig(sm(S))+'</span><span class="dh-sub">En attente de signature</span></span><i class="dh-pil">'+S.length+" devis</i></span>"+
      '<span class="dh-fr">'+seg(E,"pr")+seg(S,"env")+seg(A,"ok")+'</span><span class="dh-lg"><span><i class="pr"></i>'+E.length+' à envoyer</span><span><i class="env"></i>'+S.length+' envoyé'+(S.length>1?"s":"")+'</span><span><i class="ok"></i>'+A.length+' accepté'+(A.length>1?"s":"")+'</span></span>'+
      '<span class="dh-ft"><span>Acceptés ce mois</span><b>'+esc(eur(sm(Am)))+"</b></span></div>"}
  return h}
function dvH2(T){var D=dvVrai();if(!D)return null;var mq="";try{mq=localStorage.getItem("pc-v2-dvh")||""}catch(_){}
  if(/^[abc]$/.test(mq)){var ac0=D.filter(function(x){return x.statut!=="rejected"}).length;return {det:ac0+" actif"+(ac0>1?"s":""),bloc:dvBloc(D,mq)}}var mo=new Date().toISOString().slice(0,7),som=function(f){return D.filter(f).reduce(function(t,x){return t+(+x.ht||0)},0)},
  ac=D.filter(function(x){return x.statut!=="rejected"}).length,ne=D.filter(function(x){return x.statut==="issued"||x.statut==="created"}).length;
  var fS=function(x){return x.statut==="sent"},fA=function(x){return x.statut==="accepted"&&String(x.accepte_le||x.accepted_at||"").slice(0,7)===mo},nS=D.filter(fS).length,nA=D.filter(fA).length,MO=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."][new Date().getMonth()],nd=function(n,z){return n?n+" devis":z};
  return {det:ac?ac+" actif"+(ac>1?"s":""):ne+" à envoyer",cases:tabOn()?[{k:"En attente de signature",v:eur(som(fS)),t:"or"},{k:"Acceptés ce mois",v:eur(som(fA)),t:"vt"}]:
    /* 30/12 23h23 Cyril (cahier « sublimer », point 1) : à envoyer ou à relancer (prêts + envoyés), puis acceptés ce mois, avec une ligne de précision */
    (function(){var fR=function(x){return x.statut==="issued"||x.statut==="created"||x.statut==="sent"},nR=D.filter(fR).length;
      return [{i:"horl",k:"À envoyer / relancer",v:eur(som(fR)),s:nR?nd(nR)+" à envoyer ou relancer":"Rien à envoyer",t:"or"},{i:"coche",k:"Acceptés ce mois",v:eur(som(fA)),s:nA?nA+" devis signé"+(nA>1?"s":""):"Aucun devis signé",t:"vt"}]})()}}
function dvVide(on){var M=window.PCDS&&PCDS.modeles?PCDS.modeles().length:0,l=on?on.l:"Tous",
  ti={"À envoyer":"Aucun devis à envoyer","Envoyés":"Aucun devis envoyé","Acceptés":"Aucun devis accepté"}[l]||"Aucun devis en attente";
  return '<div class="v2-cd v2-dvv"><div class="v2-dvvh"><i class="v2-dvvi" aria-hidden="true"></i><div><b>'+esc(ti)+'</b><span>Prêt à chiffrer votre prochain chantier en quelques clics.</span></div></div>'+
    '<div class="v2-dvvb"><button type="button" class="go" data-v2dv="nv">'+ic("plus",1.8)+'Nouveau devis</button><button type="button" data-v2dv="mod">Modèles'+(M?" · "+M:"")+"</button></div></div>"}
function dvInv(){var M=window.PCDS&&PCDS.modeles?PCDS.modeles().length:0;
  return '<div class="v2-cd v2-dvv"><div class="v2-dvvh"><i class="v2-dvvi" aria-hidden="true"></i><div><b>Un autre chantier à chiffrer ?</b><span>Votre prochain devis en quelques clics.</span></div></div>'+
    '<div class="v2-dvvb"><button type="button" class="go" data-v2dv="nv">'+ic("plus",1.8)+'Nouveau devis</button><button type="button" data-v2dv="mod">Modèles'+(M?" · "+M:"")+"</button></div></div>"}
/* 30/12 18h12 Cyril « Ok » (planche 240) : le bas de la page Devis = carte « Envie de plus de chantiers ? » (le lien de demande de devis),
   à la place des raccourcis. Elle ne sert qu'à remplir la place libre jusqu'au + ; le dessin ne descend JAMAIS sous 90 px :
   grande carte jusqu'au + (dessin au centre) → sinon carte d'origine (dessin à gauche) → sinon une ligne → sinon rien.
   Page vide : la carte « Aucun devis » descend jusqu'au +, la ligne du lien en bas. Lien = pc-v2-lien (demandé une fois à l'artisan). */
var DVSH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M8 8l4-4 4 4"/><path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>';
function dvLien(){try{return localStorage.getItem("pc-v2-lien")||""}catch(_){return ""}}
function dvLkLigne(){return '<div class="lkr" role="button" tabindex="0" data-v2dv="lk"><span class="li">'+DVSH+'</span><span class="lt"><b>Envie de plus de chantiers ?</b>Vos clients vous écrivent en 1 minute.</span><span class="lg">Partager ›</span></div>'}
function dvLkCarte(){return '<div class="v2-dvvh"><i class="v2-dvvi" aria-hidden="true"></i><div><b>Envie de plus de chantiers ?</b><span>Partagez votre lien : vos clients vous envoient leur demande en 1 minute.</span></div></div>'+
  '<div class="v2-dvvb"><button type="button" class="go" data-v2dv="lk">'+DVSH+'Partager</button><button type="button" data-v2dv="lkc">Copier</button></div>'}
function dvLkPose(el){if(!el||el.dataset.v!=="devis"||R.classList.contains("v2-grand")||!el.offsetParent)return;var pt=basUtile()-12;var sa=el._lkSa||!!el.querySelector(".v2-dvlk:not(.v2-ldc)");el._lkSa=0;
  [].forEach.call(el.querySelectorAll(".v2-dvlk"),function(o){o.remove()});
  var setI=function(v,z){var I=v.querySelector(".v2-dvvi");if(!I)return;var w=Math.round(z*1.25);[["height",z],["min-height",z],["max-height",z],["flex-basis",z],["width",w],["min-width",w],["max-width",w]].forEach(function(q){I.style.setProperty(q[0],q[1]+"px","important")});I.style.setProperty("flex-grow","0","important")};
  var grow=function(v){v.classList.add("gv");v.style.setProperty("height",Math.floor(pt-v.getBoundingClientRect().top)+"px","important");
    var fixe=function(){setI(v,0);var hh=v.querySelector(".v2-dvvh");hh.style.setProperty("flex","none","important");var tx=hh.querySelector(":scope>div"),nat=(tx?tx.getBoundingClientRect().height:0)+10;
      [].forEach.call(v.children,function(e){if(e!==hh)nat+=e.getBoundingClientRect().height});var cs=getComputedStyle(v),pad=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);hh.style.removeProperty("flex");
      var il=Math.min(190,Math.floor(v.clientHeight-nat-pad-24));setI(v,Math.max(il,0));return il};
    var il=fixe(),lr=v.querySelector(".lkr");if(il<90&&lr){lr.remove();il=fixe()}if(il<90){var I=v.querySelector(".v2-dvvi");if(I)I.style.setProperty("display","none","important")}return il};
  var reset=function(v){v.classList.remove("gv");v.style.removeProperty("height");var I=v.querySelector(".v2-dvvi");if(I)I.removeAttribute("style")};
  var li=el.querySelector(".v2-cartes"),vide=!li&&el.querySelector(".v2-dvv");
  if(vide){reset(vide);if(!vide.querySelector(".lkr"))vide.insertAdjacentHTML("beforeend",dvLkLigne());if(pt-vide.getBoundingClientRect().top>=140)grow(vide);else{var l0=vide.querySelector(".lkr");if(l0&&vide.getBoundingClientRect().bottom>pt)l0.remove()}return}
  if(!li||li.classList.contains("v2-scr"))return;
  var x=d.createElement("div");x.className="v2-dvx v2-dvxi v2-dvlk"+(sa?" v2-dvsa":"");x.innerHTML='<div class="v2-cd v2-dvv">'+dvLkCarte()+"</div>";li.after(x);var v=x.firstChild,free=pt-v.getBoundingClientRect().top,il=free>=140?grow(v):0;
  if(il>=90)return;reset(v);if(v.getBoundingClientRect().bottom<=pt)return;
  if(free>=70){v.innerHTML=dvLkLigne();v.classList.add("solo");return}x.remove()}
function dvLkCopie(u){var fait=function(){if(X.toast)X.toast("Lien copié","Collez-le dans un message à votre client.")},vieux=function(){var t=d.createElement("textarea");t.value=u;t.setAttribute("readonly","");t.style.cssText="position:fixed;left:-9999px;top:0";R.appendChild(t);t.select();try{d.execCommand("copy")}catch(_){}R.removeChild(t);fait()};
  try{navigator.clipboard.writeText(u).then(fait,vieux)}catch(_){vieux()}}
function dvLkRedessine(){var el=PAGE.devis;if(el){el._h="";remplir("devis")}}
function dvLkAct(k,b){var u=dvLien(),cd=b.closest(".v2-dvv");
  if(k==="lkx"){dvLkRedessine();return}
  if(k==="lks"){var i=cd&&cd.querySelector("input"),v=(i&&i.value||"").trim();if(v&&!/^https?:\/\//i.test(v))v="https://"+v;
    if(!/^https?:\/\/[^\s\/]+\.[^\s]+$/i.test(v)){if(i){i.focus();i.classList.add("err")}return}try{localStorage.setItem("pc-v2-lien",v)}catch(_){}if(X.toast)X.toast("Lien enregistré","Vous pouvez maintenant le partager.");dvLkRedessine();return}
  if(!u){if(!cd)return;cd.classList.remove("gv","solo");cd.style.removeProperty("height");cd.innerHTML='<div class="lkf"><b>Adresse de votre formulaire de demande</b><span>Une seule fois : collez l’adresse de la page où vos clients demandent un devis.</span>'+
      '<input type="url" inputmode="url" autocomplete="url" placeholder="https://votre-site.fr/devis" aria-label="Adresse de votre formulaire"></div><div class="v2-dvvb"><button type="button" class="go" data-v2dv="lks">Enregistrer</button><button type="button" data-v2dv="lkx">Annuler</button></div>';
    var I=cd.querySelector("input");if(I)setTimeout(function(){I.focus()},60);return}
  if(k==="lk"&&navigator.share){navigator.share({title:"Demande de devis",text:"Décrivez votre projet en 1 minute, je vous réponds vite :",url:u}).catch(function(){});return}
  dvLkCopie(u)}
function dvRacc(){/* 30/12 17h25 Cyril : trop de raccourcis, le + fait déjà Nouveau devis (et « partir d'un ancien ») → une seule rangée : Catalogue prix + Pré-devis */return '<div class="v2-dvrr">Raccourcis rapides</div><div class="v2-dvr"><button type="button" class="v2-cd" data-v2dv="cat"><span class="ic">'+ic("livre",1.5)+'</span><b>Catalogue prix</b><span>Vos ouvrages types</span></button><button type="button" class="v2-cd" data-v2dv="pre"><span class="ic">'+ic("docs",1.5)+'</span><b>Pré-devis</b><span>Chiffrer vite sur place</span></button></div>'}
/* 30/12 14h13 CONSIGNE Cyril : les blocs s'adaptent à l'écran ; la liste des devis DÉFILE quand elle est longue (bloc du haut et onglets fixes) ;
   peu de devis = l'écran est quand même rempli : cartes un peu plus hautes avec une 3e ligne (date), puis les raccourcis s'il reste la place.
   Mesuré après le dessin (place réelle jusqu'à 12 px au-dessus du +). */
/* 30/12 14h49 Cyril « tu n'optimises pas assez la place » : la place qui reste sous les raccourcis les agrandit (contenu qui grandit avec, au plus 1,35 fois) */
function dvRacGrow(el){/* 30/12 15h33 Cyril : tuiles des chiffres TOUJOURS la même taille ; la place libre jusqu'au + va aux raccourcis : 1 ou 2 rangées, hauteur ajustée (84 px mini, jamais plus hauts que larges) */
  var T=[].slice.call(el.querySelectorAll(".v2-dvr .v2-cd")),RR=[].slice.call(el.querySelectorAll(".v2-dvr")),HD=el.querySelector(".v2-dvrr");if(!T.length)return;
  T.forEach(function(t){t.style.removeProperty("height");t.classList.remove("gr")});RR.forEach(function(r,k){r.classList.toggle("off",k>0)});if(HD)HD.classList.remove("off");
  var li=el.querySelector(".v2-cartes");if(li&&li.classList.contains("v2-scr"))return;
  if(!(Date.now()-(el.__dvRG||0)<1000)){el.__dvRG=Date.now();[].forEach.call(el.querySelectorAll("img"),function(m){if(!m.complete)m.addEventListener("load",function(){dvRacGrow(el)},{once:true})});setTimeout(function(){dvRacGrow(el)},350)}
  var A=T[0];if(!A.offsetParent)return;var pt=basUtile()-12,r=A.getBoundingClientRect(),av=Math.floor(pt-r.top),wd=Math.floor(r.width),MIN=72,h,n=1;
  if(RR.length>1&&(av-13)/2>=MIN){n=2;h=Math.min(wd,Math.floor((av-13)/2))}else if(av>=MIN)h=Math.min(wd,av);else{RR.forEach(function(x){x.classList.add("off")});if(HD)HD.classList.add("off");return}
  RR.forEach(function(x,k){x.classList.toggle("off",k>=n)});var th=r.height;T.forEach(function(t){if(t.offsetParent){t.style.setProperty("height",h+"px","important");t.classList.toggle("gr",h>th+16)}})}
function hautFit(el){var B=[].slice.call(el.querySelectorAll(".v2-tt .v2-hcc>b"));if(!B.length)return;B.forEach(function(b){b.style.removeProperty("font-size");if(b.querySelector("em"))b.style.setProperty("white-space","normal","important")});B=B.filter(function(b){return !b.querySelector("em")});if(!B.length)return;
  var f=parseFloat(getComputedStyle(B[0]).fontSize)||22,k=0;while(k++<12&&f>13&&B.some(function(b){return b.scrollWidth>b.clientWidth+1})){f-=1;B.forEach(function(b){b.style.setProperty("font-size",f+"px","important")})}}
/* 31/12 (Cyril : « comment font les grandes applis ») : une page qui se remplit à l'identique (même contenu, même écran) garde sa mise en forme ;
   avant, chaque remplissage (6 à 8 par arrivée sur Devis) remesurait toutes les cartes et forçait le téléphone à tout recalculer */
function memeMise(el,k){var s=(el._h||"")+"|"+innerWidth+"x"+innerHeight+"|"+R.classList.contains("v2-grand")+"|"+R.classList.contains("v2-tab")+"|"+el.hidden+"|"+(el.getClientRects().length?1:0)/* 31/12 : page cachée (iPad) = mesures fausses, à refaire une fois visible */+"|"+(d.fonts&&d.fonts.status)+"|"+el.querySelectorAll(".v2-l.ouv,.v2-l.ldf").length;/* même texte mais page réécrite (ex. retour d'« en grand ») : les tailles posées sont perdues, on refait */var f=el.querySelector(".v2-cartes")||el.firstElementChild;if(el[k]===s&&el[k+"E"]===f)return true;el[k]=s;el[k+"E"]=f;return false}
/* 2/1 iPad (pages qui glissent de haut en bas) : la page Devis mesurée pendant qu'elle arrive était encore décalée vers le bas
   (translate de la roue) : la liste se croyait sans place et restait écrasée à quelques pixels. On mesure la page à sa place. */
function sansGlisse(el,fn){var tf=el&&el.style&&el.style.transform;if(!tf||!/translate/.test(tf))return fn();el.style.transform="none";try{return fn()}finally{el.style.transform=tf}}
function dvAjuste(el){return sansGlisse(el,function(){return dvAjuste0(el)})}
function dvAjuste0(el){/* appelée d'ailleurs (carte ouverte/fermée, retour…) : le prochain remplissage refera la mise en forme */if(el&&!el._dvM)el._dvS=null;var li=el&&el.querySelector(".v2-cartes");if(!li||R.classList.contains("v2-grand"))return;
  var C=[].slice.call(li.querySelectorAll(".v2-l")),n=C.length;if(!n)return;/* 31/12 : jamais pendant qu'une carte s'ouvre ou se ferme (sinon elle saute) ; on refait après */if(C.some(function(c){return c._ldA||c.classList.contains("ldf")})){clearTimeout(li._ldR);li._ldR=setTimeout(function(){dvAjuste(el)},380);return}if(el.querySelector(".v2-dvlk:not(.v2-ldc)"))el._lkSa=1;[].forEach.call(el.querySelectorAll(".v2-dvx"),function(o){o.remove()});
  li.style.maxHeight="";li.classList.remove("v2-scr");C.forEach(function(c){if(!c.classList.contains("ouv"))c.style.height=c.style.minHeight="";c.classList.remove("l3")});
  var pb=basUtile(),top=li.getBoundingClientRect().top,dispo=Math.floor(pb-12-top),g=13;
  var h0=Math.round(Math.max(64,Math.min(78,innerHeight*.082))),k=h0/68;li.style.setProperty("--dvk",k.toFixed(3));
  var set=function(h){C.forEach(function(c){if(c.classList.contains("ouv")){c._ldh=h+"px";return}c.style.setProperty("height",h+"px","important");c.style.setProperty("min-height",h+"px","important");c.classList.toggle("l3",h>=h0+18&&!!c.querySelector(".l3t"))})};
  if(true){var hf=Math.round(h0*1.32);set(hf);var tt=el.querySelector(".v2-tt");if(tt)tt.style.removeProperty("min-height");top=li.getBoundingClientRect().top;dispo=Math.floor(pb-12-top);
    if(n*(hf+g)-g>dispo){li.style.setProperty("max-height",dispo+"px","important");li.classList.add("v2-scr");return}
    /* 30/12 18h12 : la place libre jusqu'au + va à la carte du lien (voir dvLkPose) */
    dvLkPose(el);if(!el.__dvLK){el.__dvLK=1;setTimeout(function(){el.__dvLK=0;dvLkPose(el)},350)}
    return}
  if(n*(h0+g)-g>dispo){set(h0);li.style.setProperty("max-height",dispo+"px","important");li.classList.add("v2-scr");return}
  var reste=dispo-(n*(h0+g)-g),RH=Math.round(150*Math.min(1.15,k));
  if(reste>=RH+40){var x=d.createElement("div");x.className="v2-dvx";x.innerHTML=dvRacc();li.after(x);reste-=x.getBoundingClientRect().height+4;
    /* encore de la place (1-2 devis) : l'invitation « Nouveau devis » de la page vide, entre les devis et les raccourcis */
    if(reste>=Math.round(176*Math.min(1.15,k))+30){var y=d.createElement("div");y.className="v2-dvx v2-dvxi";y.innerHTML=dvInv();li.after(y);var yh=y.getBoundingClientRect().height+12;if(yh>reste){y.remove()}else reste-=yh}}
  var h=Math.min(Math.round(h0*1.32),h0+Math.max(0,Math.floor(reste/n)));set(h);reste-=n*(h-h0);
  /* ce qui reste encore va aux raccourcis (leur contenu grandit avec eux), sans jamais les allonger plus que 1,4 fois */
  var T=[].slice.call(el.querySelectorAll(".v2-dvx .v2-dvr .v2-cd"));if(T.length&&reste>8){var th=T[0].getBoundingClientRect().height,nh=Math.min(Math.round(th*1.4),th+reste-8);
    T.forEach(function(t){t.style.setProperty("height",nh+"px","important");t.classList.toggle("gr",nh>th+20)})}}
/* Pré-devis du vrai compte (maquette) : en haut « À valider » et « Validés » en € HT ; lignes = vraies demandes de l'onglet
   (À valider / Attente fournisseur / Validés, les vrais onglets de l'Espace), montant HT, état en dessous ; toucher = la vraie fiche. */
function pdVrai(){try{return window.PCV&&PCV.pdv?PCV.pdv():null}catch(_){return null}}
function pdGr(P,l){var L=P.L,o=L.filter(function(x){return !P.valider(x.etape)});
  return /fourn/i.test(l||"")?o.filter(function(x){return P.FOURN(x.etape)}):/valid[ée]s/i.test(l||"")?L.filter(function(x){return P.dvOk(x)||(!P.valider(x.etape)&&!P.FOURN(x.etape))}):L.filter(function(x){return P.valider(x.etape)})}
function pdVraiL(on){var P=pdVrai();if(!P||!P.L)return null;var l=on?on.l:"À valider";
  return pdGr(P,l).map(function(x,i){var M=P.montant(x),e,o=0;
    if(M.dv)e="Devis "+M.dv;else if(P.FOURN(x.etape))e="Fournisseur";else if(M.av){e=M.av+" à vérifier";o=1}else if(P.nouveau(x.contact)){e="Nouveau";o=1}else e=x.etape||"";
    return {t:x.client||"Pré-devis",s:x.resume||x.titre||"",v:M.ht!=null?eur(M.ht):"",e:e,o:o,ix:i,vv:"predevis",go:function(){var b=d.querySelector('#vpd .vcard[data-vc="'+(window.CSS&&CSS.escape?CSS.escape(x.contact||""):x.contact)+'"]');if(b){b.click();[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}}}})}
/* 2/1 vrai compte : Pré-devis sans l'ancienne page (mêmes onglets qu'elle : À valider, Attente fournisseur, Validés) */
var PDSEG=ssG("pc-v2-pdseg","pre");
function pdData(){var P=pdVrai();if(!P||!P.L)return null;var G=[["pre","À valider"],["four","Attente fournisseur"],["val","Validés"]];if(!G.some(function(g){return g[0]===PDSEG}))PDSEG="pre";
  var T=G.map(function(g){var k=pdGr(P,g[1]).length;return {l:g[1],n:k?String(k):"",on:g[0]===PDSEG,go:function(){PDSEG=g[0];ssS("pc-v2-pdseg",g[0])}}}),on=T.filter(function(t){return t.on})[0];
  return {T:T,H:null,L:pdVraiL(on)||[]}}
function pdVraiH(){var P=pdVrai();if(!P||!P.L)return null;var som=function(L){return L.reduce(function(t,x){var M=P.montant(x);return t+(+M.ht||0)},0)},a=pdGr(P,"À valider"),v=pdGr(P,"Validés");
  return {det:a.length+" à valider",g:'<div><span class="v2-cap">À valider</span><span class="g">'+esc(eur(som(a)))+"<em>HT</em></span></div>",d:'<div class="d"><span class="v2-cap">Validés</span><b>'+esc(eur(som(v)))+" HT</b></div>"}}
/* Factures du vrai compte (maquette) : en haut « À encaisser » (envoyées pas encore payées) et « Payées » ; lignes = vraies factures
   de l'onglet, montant HT, état en dessous ; toucher = le PDF, comme avant. « Reçues » (factures fournisseurs) n'existe pas encore. */
function faVrai(){try{return window.PCV&&PCV.fal?PCV.fal():null}catch(_){return null}}
function faVraiL(on){var G=faVrai();if(!G)return null;if(on&&on.rec)return faRecL();var l=on?on.l:"",g=G.filter(function(x){return x[1]===l})[0]||G[0];if(!g)return [];
  return g[2].map(function(x,i){var e,o=0,r=0;if(x.statut==="issued"){e="Prête à envoyer";o=1}else if(x.statut==="paid")e="Payée";else if(x.statut==="partial"){e="En partie payée";o=1}else if(x.statut==="sent")e="En attente";else e=x.statut||"";
    var ty={acompte:"Acompte",solde:"Finale",facture:"Facture",avoir:"Avoir"}[x.type]||"Facture";
    return {t:x.client||ty,s:(x.titre?x.titre+" · ":"")+ty+(x.numero?" "+x.numero:""),v:eur(+x.ht||0),e:e,o:o,r:r,ix:i,vv:"factures",go:function(){if(!/[?&]v2seul=0\b/.test(location.search)&&window.PCV&&PCV.faAct)return faFen(x);var b=d.querySelector('#vfa [data-vdoc="pdf"][data-id="'+x.id+'"]');if(b){b.click();[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}}}})}
/* 2/1 vrai compte : les onglets viennent aussi de la vraie liste (avant : lus dans l'ancienne page cachée) */
var FASEG=ssG("pc-v2-faseg","");
function faData(){var G=faVrai();if(!G||!G.length)return null;var k=G.some(function(g){return g[0]===FASEG})?FASEG:(G.filter(function(g){return g[2].length})[0]||G[0])[0];
  var T=faTabs(G.map(function(g){return {l:g[1],n:String(g[2].length),on:!FAREC&&g[0]===k,go:function(){FASEG=g[0];ssS("pc-v2-faseg",g[0]);if(FAREC){FAREC=0;ssS("pc-v2-farec","0")}}}})),on=T.filter(function(t){return t.on})[0];
  return {T:T,H:null,L:faVraiL(on)||[]}}
function faVraiH(){var G=faVrai();if(!G)return null;var A=[];G.forEach(function(g){A=A.concat(g[2])});var som=function(f){return A.filter(f).reduce(function(t,x){return t+(+x.ht||0)},0)},
  ne=A.filter(function(x){return x.statut==="issued"}).length;
  return {det:ne+" à envoyer",g:'<div><span class="v2-cap">À encaisser</span><span class="g">'+esc(eur(som(function(x){return x.statut==="sent"||x.statut==="partial"})))+"<em>HT</em></span></div>",d:'<div class="d"><span class="v2-cap">Payées</span><b>'+esc(eur(som(function(x){return x.statut==="paid"})))+" HT</b></div>"}}
/* Factures › Reçues (maquette, choix du 25/12) : les factures de fournisseurs et achats de matériaux déjà dans l'Espace
   (scannées dans un chantier ou rangées dans Dépenses, PCDEP) ; toucher = la fiche de la dépense (depenses.js [data-dep]).
   La date « à payer » n'existe pas encore dans l'Espace : on montre la date de la facture. */
var FAREC=ssG("pc-v2-farec","0")==="1";
function faRec(){var L=(window.PCDEP&&PCDEP.liste&&PCDEP.liste())||[];return L.filter(function(x){return x.doc||x.cat==="mat"}).sort(function(a,b){return String(b.j||"").localeCompare(String(a.j||""))})}
function faTabs(T){if(!faVrai())return T;var n=faRec().length;if(!n&&!FAREC)return T;
  if(FAREC)T.forEach(function(t){t.on=false});
  return T.concat([{l:"Reçues",n:n?String(n):"",on:FAREC,rec:1,go:function(){FAREC=1;ssS("pc-v2-farec","1")}}])}
function faRecL(){var C=X.CH||{};return faRec().map(function(x,i){var c=x.ch&&C[x.ch],ht=x.ht!=null?+x.ht:(+x.ttc||0)/(1+(+x.tva||0)/100);
  return {t:x.ou||"Facture fournisseur",s:[x.doc?"Facture scannée":"Achat",c?c.n:"Frais généraux"].join(" · "),v:eur(Math.round(ht*100)/100),e:x.j?"Reçue le "+dvJ(x.j):"Reçue",ic:"Factures",ix:i,vv:"factures",
    go:function(){var b=d.createElement("button");b.type="button";b.hidden=true;b.setAttribute("data-dep",x.id);d.body.appendChild(b);b.click();b.parentNode&&b.parentNode.removeChild(b);[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}}})}
var TABL={"Attente fournisseur":"Fournisseur"};
/* 2/1 Cyril : « chaque page passée au nouveau style perd l'ancien ». Ces pages ne lisent plus jamais l'ancienne page cachée :
   si leurs données ne sont pas encore prêtes (vrai compte : Base Cliky qui charge…), on garde les dernières (ou une page vide) et on réessaie. */
var SEULP={devis:1,predevis:1,produits:1,chantiers:1,clients:1,factures:1,depenses:1,prix:1,cotes:1};
/* 2/1 Cyril (maquette 22, « digne d'Uber Eats ») : écran d'attente. Tant que les vraies données d'une page ne sont pas arrivées,
   on dessine la page avec la forme de la dernière fois (ou 5 lignes), et chaque bloc blanc devient une forme grise de SA taille,
   avec un reflet qui traverse tout l'écran. Le haut, les onglets (sans leurs nombres) et la barre du bas restent normaux. */
/* 2/1 Cyril « go pour toutes les pages » : pages qui attendent encore le service (vrai compte) → écran d'attente au lieu d'un faux « Rien ici » / « Tout est sous contrôle » ; jamais plus de 7 s */
var SKT0=0;function srvAtt(){var V=window.PCV,c=false;if(!V||!document.documentElement.classList.contains("pcvrai"))return false;try{c=V.devis()==null||!(V.pdv()||{}).L}catch(e){}if(!c){SKT0=0;return false}if(!SKT0)SKT0=Date.now();return Date.now()-SKT0<7000}
/* 1re ouverture sur un nouveau téléphone : les données gardées (chantiers, dépenses…) ne sont pas encore arrivées du service */
var SYT0=0;function syncAtt(){var m=null,j=null;try{m=JSON.parse(localStorage.getItem("pc-sync")||"null");j=JSON.parse(localStorage.getItem("pc-vrai-jeton")||"null")}catch(e){}if(!j||(m&&m.a)){SYT0=0;return false}if(!SYT0)SYT0=Date.now();return Date.now()-SYT0<7000}
function skVideAtt(z,f){return z&&!(z.L&&z.L.length)&&f()?null:z}
function skCle(v){return "pc-v2-sk-"+v}
function skGarde(v,Z){try{var o={T:(Z.T||[]).map(function(t){return {l:t.l,on:!!t.on}}),H:Z.H||null,L:(Z.L||[]).slice(0,8).map(function(l){return {t:l.t,s:l.s,v:l.v,e:l.e}})},j=JSON.stringify(o);if(SKG[v]!==j){SKG[v]=j;localStorage.setItem(skCle(v),j)}}catch(_){}}
var SKG={};
function skD(v,el){/* jamais gris sans fin : sans réponse au bout de 7 s (pas de réseau, service en panne), on revient à la page vide d'avant */
  if(!el._sk0)el._sk0=Date.now();if(Date.now()-el._sk0>7000){el._sk=0;return {T:[],H:null,L:[]}}if(!el._skTo)el._skTo=setTimeout(function(){el._skTo=0;if(el._sk)remplir(v)},7100-(Date.now()-el._sk0));var o=null;try{o=JSON.parse(localStorage.getItem(skCle(v))||"null")}catch(_){}
  /* 1re visite : les onglets connus d'avance restent visibles (Cyril : les menus ne se grisent pas) */
  if(!(o&&o.T&&o.T.length)){var TD={clients:["En cours","Tous"],chantiers:["En cours","Tous"]}[v];if(TD){o=o||{};o.T=TD.map(function(l,i){return {l:l,on:!i}})}}
  if(!o||!o.L||!o.L.length)o={T:(o&&o.T)||[],H:o&&o.H||null,L:[0,1,2,3,4].map(function(){return {t:"Chargement en cours",s:"Un instant",v:"0,00 €"}})};
  el._sk=1;return {T:(o.T||[]).map(function(t){return {l:t.l,n:"",on:t.on,go:function(){}}}),H:o.H,L:o.L.map(function(l){return {t:l.t,s:l.s,v:l.v,e:l.e,go:function(){}}})}}
function skBlanc(c,nu){var m=/rgba?\(([^)]+)\)/.exec(c);if(!m)return false;var x=m[1].split(",").map(parseFloat);if(x[3]!=null&&x[3]<.5)return false;return nu?(x[0]+x[1]+x[2])/3>26:Math.min(x[0],x[1],x[2])>=250}
function skVeille(el){if(el._skV)return;el._skV=setInterval(function(){if(!el._sk||!el.isConnected){clearInterval(el._skV);el._skV=0;return}if(el.getClientRects().length&&!el.querySelector(".v2-skb"))skPose(el)},250)}
function skPose(el){var sk=!!el._sk;el._skS=sk;el.classList.toggle("v2-sk",sk);if(sk){skVeille(el);if(!el.getClientRects().length)return}
  if(!sk){[].slice.call(el.querySelectorAll(".v2-skb")).forEach(function(e){e.classList.remove("v2-skb");["background-color","background-image","background-size","background-repeat","border-color","box-shadow"].forEach(function(k){e.style.removeProperty(k)})});[].slice.call(el.querySelectorAll(".v2-skt")).forEach(function(e){e.classList.remove("v2-skt")});if(el._skW){el._skW=0;el.classList.remove("v2-skin");void el.offsetWidth;el.classList.add("v2-skin");setTimeout(function(){el.classList.remove("v2-skin")},420)}return}
  el._skW=1;var NU=document.documentElement.classList.contains("v2-a-nuit"),W=innerWidth,E=[].slice.call(el.querySelectorAll("*")).filter(function(e){if(e.closest(".v2-ong,#v2Hd,.v2-o"))return false;if(el._skSel&&!e.matches(el._skSel))return false;var r=e.getBoundingClientRect();if(r.height<28||r.width<60)return false;var c=getComputedStyle(e);return skBlanc(c.backgroundColor,NU)&&parseFloat(c.borderTopLeftRadius)>=8});
  E.filter(function(e){return !E.some(function(o){return o!==e&&o.contains(e)})}).forEach(function(e){e.classList.add("v2-skb");e.style.setProperty("--skx",Math.round(e.getBoundingClientRect().left)+"px");e.style.setProperty("--skw",W+"px");
    [["background-color",NU?"#2A2B30":"#ECEDF0"],["background-image","linear-gradient(100deg,rgba(255,255,255,0) 30%,rgba(255,255,255,"+(NU?".07":".55")+") 50%,rgba(255,255,255,0) 70%)"],["background-size",(W*2)+"px 100%"],["background-repeat","no-repeat"],["border-color","transparent"],["box-shadow","none"]].forEach(function(p){e.style.setProperty(p[0],p[1],"important")})});
  [].slice.call(el.querySelectorAll(".pdl-ft>span,.pdl-ft>em,.v2-sec>b,.v2-sec>span")).forEach(function(e){if(!e.closest(".v2-skb")&&e.textContent.trim())e.classList.add("v2-skt")})}
window.PCV2SK=function(el){skPose(el)};
function seulP(v){return SEULP[v]&&GEN[v]&&GEN[v].data&&!/[?&]v2seul=0\b/.test(location.search)}
function genRendu(v,el,XV){var c=GEN[v],Z0=null,V=c.data||XV?null:vueOld(v),T,H,on,Ls,ZP=null;
  if(seulP(v)&&!XV){ZP=seulD(v);el._sk=0;if(ZP){el._ZP=ZP;el._ZPn=0;el._sk0=0;skGarde(v,ZP)}else{ZP=el._ZP||skD(v,el);if((el._ZPn=(el._ZPn||0)+1)<12)setTimeout(function(){if(courant()===v||!el.hidden)remplir(v)},el._ZPn<4?250:900)}}
  else if(c.data&&!XV&&!seulD(v))V=vueOld(v);
  /* 31/12 page vide connue d'avance (XV) : même écran que la fenêtre d'avant, sans l'ouvrir cachée dessous */
  if(c.src==="x"){var X0=XV||lireX(v);if(X0)el._X0=X0;else if(xOn()&&!Object.keys(PAGEF).some(function(k){return PAGEF[k]===xTitre()})&&el._X0)X0=el._X0;if(!X0){hpOuvre(v);[250,700].forEach(function(ms){setTimeout(function(){if(courant()===v)remplir(v)},ms)});X0={H:null,T:[],L:[]}}T=X0.T;H=X0.H;Ls=X0.L;on=T.filter(function(t){return t.on})[0]}
  else if(ZP){T=ZP.T;H=ZP.H;Ls=ZP.L;on=T.filter(function(t){return t.on})[0]}
  else if(c.data&&(Z0=seulD(v))){T=Z0.T;H=Z0.H;Ls=Z0.L;on=T.filter(function(t){return t.on})[0]}
  else{T=lireTabs(v,V);if(c.tabs2)try{T=c.tabs2(T)||T}catch(_){}H=lireHero(v,V);on=T.filter(function(t){return t.on})[0];Ls=(c.lignes&&c.lignes(V,on))||lireLignes(v,V)}
  if(c.fix)try{c.fix(Ls,on)}catch(_){}
  el._T=T;el._L=Ls;el._H=H;
  var det=on?((on.n?on.n+" ":"")+on.l.toLowerCase()):c.src==="x"&&H&&H.n?String(H.n).toLowerCase():(H&&H.s?String(H.s).split(" · ")[0]:"");
  var GR=R.classList.contains("v2-grand");
  var h='<div class="v2-cd v2-tt"><div class="v2-hd">'+(GR?'<button type="button" class="v2-rtg" data-v2g="0" aria-label="Réduire">'+ic("ret",1.8)+"</button>":"")+"<b>"+esc(nom(v))+"</b>"+(det?"<span>· "+esc(det)+"</span>":"")+'<span class="sp"></span>'+(GR?"":'<button type="button" class="v2-ag" data-v2g="1" aria-label="Ouvrir en grand">'+agVert()+"</button>")+"</div>";
  /* les 2 chiffres : à gauche l'essentiel de la page (le même qu'avant), à droite un autre onglet qui compte */
  var num=function(x){return /\d/.test(String(x||""))},au=T.filter(function(t){return !t.on&&t.n})[0],g,dr="";
  if(H&&H.n&&(num(H.n)||c.src==="x")&&!H.mot)g='<div><span class="v2-cap">'+esc(H.k||"")+'</span><span class="g">'+esc(H.n)+(H.u?"<em>"+esc(H.u)+"</em>":"")+"</span></div>";
  else if(on)g='<div><span class="v2-cap">'+esc(on.l)+'</span><span class="g">'+esc(on.n||String(Ls.length))+"<em>"+esc(unite(v,+(on.n||Ls.length)))+"</em></span></div>";
  else g='<div><span class="v2-cap">'+esc(nom(v))+'</span><span class="g">'+Ls.length+"<em>"+esc(unite(v,Ls.length))+"</em></span></div>";
  var sp=H&&H.s&&!(H.mot&&v==="clients")?String(H.s).split(" · ").filter(num):[],m=sp[0]&&/^(.*?\d[\d\s\u00a0\u202f.,]*\s?(?:€|%)?)\s+(.+)$/.exec(sp[0]);
  if(m)dr='<div class="d"><span class="v2-cap">'+esc(m[2])+"</span><b>"+esc(m[1])+"</b></div>";
  else if(au)dr='<div class="d"><span class="v2-cap">'+esc(au.l)+"</span><b>"+esc(au.n)+"</b></div>";
  if(c.hero2){var H2=null;try{H2=c.hero2(Ls,on,T,H)}catch(_){}if(H2){h=h.replace(/<span>· [^<]*<\/span>/,H2.det?"<span>· "+esc(H2.det)+"</span>":"");g=H2.g;dr=H2.d;if(H2.bloc){h+=H2.bloc+"</div>";g=null}else if(H2.cases){h+='<div class="v2-hero v2-hc'+(H2.tuiles?' v2-htu':H2.cases.some(function(x){return x.s!=null})?' v2-hk':'')+'">'+H2.cases.map(function(x){return '<div class="v2-hcc '+x.t+'">'+(H2.tuiles?'<span class="v2-tk">'+(x.i?'<span class="tki">'+ic(x.i,1.9)+'</span>':'')+'<b>'+esc(x.k)+'</b>'+(x.k2?'<i>'+esc(x.k2)+'</i>':'')+'</span><b class="v2-tv">'+esc(x.v)+'</b><span class="v2-ts">'+esc(x.s||"")+'</span>':'<span class="v2-cap">'+(x.i?ic(x.i,1.7):"")+esc(x.k)+"</span><b>"+esc(x.v)+"</b>"+(x.s!=null?'<span class="v2-hsub">'+esc(x.s)+"</span>":""))+"</div>"}).join("")+"</div></div>";g=null}}}
  /* 30/12 19h30 CONSIGNE Cyril : style validé COMMUN à toutes les pages → les 2 chiffres en 2 cases comme la page Devis (téléphone, hors grand) */
  var mg=g&&/<span class="v2-cap">([^]*?)<\/span><span class="g[^"]*">([^]*?)<\/span><\/div>$/.exec(g),md=dr&&/<span class="v2-cap">([^]*?)<\/span><b>([^]*?)<\/b>/.exec(dr);
  /* 30/12 23h23 Cyril (cahier « sublimer », point 1 oui) : chaque case du haut = petite icône + titre, donnée principale, petite ligne de précision ;
     tout vient de la liste de la page (aucun chiffre inventé) ; disposition inchangée (titre + 2 cases) */
  var HK=g!==null&&!GR&&mg&&c.cartes&&!tabOn()?hautK(v,Ls||[],T||[],mg,md):null;
  if(HK){h+='<div class="v2-hero v2-hc v2-hk">'+HK.map(function(x,i){return '<div class="v2-hcc '+(i?"vt":"or")+'"><span class="v2-cap">'+(x.i?ic(x.i,1.7):"")+esc(x.k)+"</span><b>"+esc(x.v)+(x.u?"<em> "+esc(x.u)+"</em>":"")+'</b><span class="v2-hsub">'+esc(x.s||"")+"</span></div>"}).join("")+"</div></div>";g=null}
  if(g!==null&&!GR&&mg&&md){h+='<div class="v2-hero v2-hc"><div class="v2-hcc or"><span class="v2-cap">'+mg[1]+"</span><b>"+mg[2]+'</b></div><div class="v2-hcc vt"><span class="v2-cap">'+md[1]+"</span><b>"+md[2]+"</b></div></div></div>";g=null}
  if(g!==null)h+='<div class="v2-hero">'+g+dr+"</div></div>";
  if(T.length>1)h+='<div class="v2-ong" role="tablist">'+T.map(function(t,i){return '<button type="button" class="v2-o'+(t.on?" on":"")+'" role="tab" aria-selected="'+t.on+'" data-v2o="'+i+'">'+esc(TABL[t.l]||t.l)+(t.tn&&t.n?" · "+esc(t.n):t.n&&t.n!=="0"&&!t.on?"<i>"+esc(t.n)+"</i>":"")+"</button>"}).join("")+"</div>";
  /* autant de lignes qu'il en tient au-dessus du + ; sinon des pages ‹ 1 / 2 › (rien ne défile) */
  var haut=118+(T.length>1?48:0)+12,pt=plusHaut(),dispo=pt-10-haut,n=Ls.length,k=(on?on.l:"")+"|"+v,pg=PGN[k]||0;
  if(!n&&c.vide){var vh=null;try{vh=c.vide(on)}catch(_){}if(vh){if(v==="devis"){setTimeout(function(){dvLkPose(el)},0);setTimeout(function(){dvLkPose(el)},350)}return h+vh}}
  if(!n)return h+'<div class="v2-cd v2-vd"><b>Rien ici pour l’instant</b>'+esc(on?"Aucune ligne dans « "+on.l+" »":"")+"</div>";
  /* maquette : ce qui ne tient pas = « +N autres › » qui ouvre la page en grand (toutes les lignes, on peut faire défiler) */
  /* 30/12 : cartes sur téléphone (le style commun est téléphone) ; sur iPad les autres pages gardent leurs lignes */ var CA=c.cartes&&(v==="devis"||!tabOn());
  var LH=CA&&!GR?76:54,par=Math.max(1,Math.floor(dispo/LH)),pages=GR||CA?n:n>par?Math.max(1,Math.floor((dispo-38)/LH)):n,np=1,pgS=pg;pg=0;PGN[k]=0;
  if(CA&&!GR)setTimeout(function(){if(memeMise(el,"_dvS"))return;el._dvM=1;try{dvAjuste(el)}finally{el._dvM=0}},0);
  /* 30/12 20h05 Cyril « vérifie les textes » : les 2 chiffres du haut se réduisent ensemble (même taille) jusqu'à tenir dans leur case */
  setTimeout(function(){if(memeMise(el,"_hfS"))return;hautFit(el)},0);
  /* 26/12 en grand : si les fiches dépliées ne tiennent pas (iPhone SE), pages ‹ 1 / 2 › au lieu de faire défiler (GRP mesuré dans remplir) */
  var gk=k+"|"+innerWidth+"x"+innerHeight;el._gk=gk;if(GR&&GRP[gk]&&GRP[gk]<n){pages=GRP[gk];np=Math.ceil(n/pages);pg=Math.min(Math.max(0,pgS),np-1);PGN[k]=pg}
  var M=Ls.slice(pg*pages,pg*pages+pages),lh=GR?58:CA?68:n>pages?54:Math.max(54,Math.min(70,Math.floor(dispo/M.length)));
  h+='<div class="v2-cd v2-li'+(CA&&!GR?" v2-cartes":"")+'" style="--lh:'+lh+'px;--lg:'+(lh>=66?1:0)+'">'+M.map(function(o,i){var ii=pg*pages+i;
    if(GR&&c.grandL){var gl=c.grandL(o,ii);if(gl)return gl}
    /* 30/12 19h43 Cyril « trouve des couleurs du même style » : sur les autres pages, l'état prend les couleurs des statuts de Devis
       (rouge = en retard, vert = fini/payé, bleu = envoyé/en attente d'un autre, ambre = à faire de votre côté, gris = le reste) */
    if(!o.st&&CA&&!GR){o.st=stAuto(o);o._stA=1}
    return '<button type="button" class="v2-l'+(o.st?" st-"+o.st:"")+(o.l3?" a3":"")+'" data-v2l="'+ii+'"><span class="ic">'+ic(o.ic||c.ic,1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span>'+(o.l3?'<span class="v2-cap l3t">'+esc(o.l3)+"</span>":"")+'</div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":o.o?" or":"")+(o.st?" v2-stc":"")+'">'+(o.st==="ok"?ic("coche",2)+" ":"")+esc(o.e)+"</span>"+(CA&&!GR&&!tabOn()?'<i class="v2-chv">'+ic("chev",1.8)+"</i>":"")+"</div>"+(CA&&!GR&&!tabOn()?ldHTML(v,o,ii):"")+"</button>"}).join("")+"</div>";
  if(n>M.length&&!GR)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-M.length)+" autre"+(n-M.length>1?"s":"")+" ›</button>";
  if(np>1)h+='<div class="v2-pgr"><button type="button" data-v2pg="-1" aria-label="Page d’avant"'+(pg?"":" disabled")+'>'+ic("ret",1.7)+"</button><span>"+(pg+1)+" / "+np+'</span><button type="button" data-v2pg="1" aria-label="Page d’après"'+(pg<np-1?"":" disabled")+">"+ic("chev",1.7)+"</button></div>";
  el._k=k;return h}

/* Chantiers (maquette) : en haut « Prochain jour de chantier » + « Fin prévue » ; lignes : coche pour les terminés,
   « Fin le 21 déc. » / « Fini le 9 déc. » / « À démarrer » sous le pourcentage. Données : chantiers et planning de l'Espace. */

/* Chantiers en grand (maquette) : À encaisser + Prochain jour ; chaque chantier déplié : barre d'avancement,
   cette semaine / la suivante (jours de chantier du Planning), Ensuite (la prochaine chose à faire), À encaisser · reçu. */
/* 30/12 : état d'une ligne quand la page n'en donne pas (couleurs des statuts de Devis) */
function stAuto(o){if(o.st)return o.st;var se=String(o.e||"");return o.r||/retard|refus|expir/i.test(se)?"ko":!se?"br":/(^|\s)à [a-zéè]|revoir|mesurer|relancer|écrire/i.test(se)?"pr":/pay[ée]|accept|termin|fini|livr|fait|valid[ée](?!r)|class[ée]|reçu|sign/i.test(se)?"ok":/envoy|attente|sans r[ée]ponse|r[ée]ponse lue|command|en cours|fin le|pr[ée]vu/i.test(se)?"env":"br"}
function nbE(t){var m=String(t||"").replace(/[\s\u00a0\u202f]/g,"").match(/-?\d+(?:[.,]\d+)?/);return m?parseFloat(m[0].replace(",",".")):0}
function plu(n,a,b){return n+" "+(n>1?(b||a+"s"):a)}
function capTxt(x){return String(x||"").replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").trim()}
/* 30/12 23h23 : contenu des 2 cases du haut, page par page (cahier « sublimer » de Cyril, avec les vraies données de la liste) */
function hautK(v,L,T,mg,md){var S=L.map(function(o){return {o:o,st:stAuto(o)}}),ok=S.filter(function(x){return x.st==="ok"}),no=S.filter(function(x){return x.st!=="ok"}),somme=function(A){return A.reduce(function(a,x){return a+nbE(x.o.v)},0)},
  gv=capTxt(mg[2]),gk=capTxt(mg[1]),dv=md?capTxt(md[2]):"",dk=md?capTxt(md[1]):"",nm=function(A){return A[0]?String(A[0].o.t||""):""};
  if(v==="devis"||v==="predevis"){var ar=S.filter(function(x){return /pr|env/.test(x.st)});
    return [{i:"horl",k:"À envoyer / relancer",v:eur(somme(ar)),s:ar.length?plu(ar.length,"devis","devis")+(ar.length>1?" à envoyer ou relancer":" à envoyer ou relancer"):"Rien à envoyer"},{i:"coche",k:dk||"Acceptés ce mois",v:dv||eur(somme(ok)),s:ok.length?plu(ok.length,"devis signé","devis signés"):"Aucun devis signé"}]}
  if(v==="factures")return [{i:"eur",k:"À encaisser",v:eur(somme(no)),s:no.length?plu(no.length,"facture en attente","factures en attente"):"Tout est réglé"},{i:"coche",k:"Encaissé",v:eur(somme(ok)),s:ok.length?plu(ok.length,"facture réglée","factures réglées"):"Aucune facture réglée"}];
  if(v==="chantiers"){var en=S.filter(function(x){return x.st!=="ok"}),av=en.length?Math.round(en.reduce(function(a,x){return a+nbE(x.o.v)},0)/en.length):0;
    return [{i:"horl",k:"Prochain jour",v:gv,s:nm(en)},{i:"Chantiers",k:"Avancement global",v:av+" %",s:dv?"Fin prévue "+dv.replace(/^[a-zé]+\.\s*/i,""):plu(en.length,"chantier en cours","chantiers en cours")}]}
  if(v==="depenses")return [{i:"mois",k:gk||"Ce mois",v:gv.replace(/\s*HT$/,""),u:/HT/.test(gv)?"HT":"",s:plu(L.length,"justificatif")},{i:"docs",k:dk||"À classer",v:dv||plu(no.length,"dépense"),s:"En attente comptable"}];
  if(v==="prix"){var ac=S.filter(function(x){return x.st!=="env"&&x.st!=="ok"}),ec=S.filter(function(x){return x.st==="env"}),na=ac.reduce(function(a,x){return a+nbE(x.o.s)},0),nch=ac.filter(function(x){return /article/i.test(x.o.s||"")}).length,c2=tabN(T,/command[ée]s/i),rr=ec.filter(function(x){return /r[ée]ponse/i.test(x.o.e||"")}).length;if(c2==null||c2<0)c2=ec.length;
    return [{i:"Achats",k:"À commander",v:plu(na,"article"),s:plu(nch||ac.length,"chantier")},{i:"env",k:"En cours",v:plu(c2,"commande"),s:rr?plu(rr,"réponse reçue","réponses reçues"):"Chez le fournisseur"}]}
  if(v==="clients"){var tt=tabN(T,/^tous/i),rl=S.filter(function(x){return /pr|ko/.test(x.st)});
    return [{i:"pers",k:gk||"En cours",v:plu(L.length,"client"),s:tt>0?"Sur "+tt+" enregistrés":""},{i:"cloche",k:"À relancer",v:plu(rl.length,"client"),s:rl.length?nm(rl)+(rl.length>1?" et "+(rl.length-1)+" autre"+(rl.length>2?"s":""):""):"Personne à relancer"}]}
  if(v==="cotes"){var ff=tabN(T,/faite/i);if(ff==null||ff<0)ff=0;
    return [{i:"Chantiers",k:"À mesurer",v:plu(L.length,"chantier"),s:nm(S)},{i:"coche",k:"Prêtes à chiffrer",v:plu(ff,"prise","prises"),s:ff?"À mettre en devis":"En attente de mesure"}]}
  if(v==="produits"){var mp=tabN(T,/mes prix/i),bc=tabN(T,/cliky/i);
    return [{i:"Produits",k:"Catalogue actif",v:gv.replace(/(\d+)\s*/,"$1 "),s:mp>0?plu(mp,"tarif perso","tarifs perso"):""},{i:"eclair",k:"Base Cliky",v:bc>0?plu(bc,"produit"):"Branchée",s:"Prix des fournisseurs"}]}
  return null}
/* 30/12 23h23 Cyril (point 5 oui) : un appui sur une carte la déplie (une seule ouverte à la fois) ; dedans : adresse + Appeler ou Y aller,
   le résumé, puis « Ouvrir … » qui fait ce que faisait l'appui avant. Tous les boutons sont branchés (Appeler = vrai numéro seulement). */
var LDN={devis:"le devis",predevis:"le pré-devis",factures:"la facture",clients:"la fiche",chantiers:"le chantier",depenses:"la dépense",prix:"la commande",produits:"le produit",cotes:"la prise de cotes"};
function ldDos(v,o){var D=X.DOS||{},c=v==="chantiers"?chPar(o.t):null,dv=v==="devis"||v==="predevis"?dvDe(o):null,k=c&&c.dos||dv&&dv.dos;if(k&&D[k])return D[k];var n=String(o.t||"").trim();for(var id in D)if(D[id]&&D[id].n===n)return D[id];return null}
/* 31/12 Cyril : la carte dépliée d'un VRAI devis montre plus sans ouvrir le devis (adresse + Appeler, postes, HT + acompte, Ouvrir / Envoyer) */
function ldDvHTML(x,ii){var adr=String(x.adresse||"").trim(),tl=String(x.tel||""),tel=tl.replace(/\D/g,"").length>=10?tl.replace(/[^\d+]/g,""):"",L=[],N=(x.lignes||[]).map(function(t){return String(t).split(/[,(]/)[0].trim()}).filter(Boolean),vu={},N2=[];
  N.forEach(function(t){if(!vu[t.toLowerCase()]){vu[t.toLowerCase()]=1;N2.push(t)}});
  if(x.nb_lignes)L.push('<span class="v2-ldl">'+ic("Devis",1.5)+"<span><b>"+plu(+x.nb_lignes,"poste")+"</b>"+(N2.length?" · "+esc(N2.slice(0,3).join(", ")+(N2.length>3?" …":"")):"")+"</span></span>");
  var RG=null;try{RG=window.PCDVREG?PCDVREG.lire():null}catch(_){}var ac=RG&&+RG.ac||0,mt=[];
  if(x.ht!=null)mt.push(esc(eur(+x.ht))+" HT");
  if(ac>0&&x.ttc!=null&&!/^(accepted|paid|rejected)$/.test(x.statut||""))mt.push("Acompte "+ac+"\u00a0% ("+esc(eur(+x.ttc*ac/100))+")");else if(x.ttc!=null)mt.push(esc(eur(+x.ttc))+" TTC");
  if(mt.length)L.push("<span>"+mt.join(" · ")+"</span>");
  var h='<span class="v2-ld v2-ldv">';
  if(adr||tel)h+='<span class="v2-ldr"><span class="v2-lda">'+ic("Chantiers",1.6)+"<span>"+esc(adr||"Téléphone du client")+"</span></span>"+(tel?'<span class="v2-ldp" role="button" tabindex="0" data-v2tel="'+esc(tel)+'">'+ic("tel",1.7)+"Appeler</span>":adr?'<span class="v2-ldp" role="button" tabindex="0" data-v2ya="'+esc(adr)+'">'+ic("nav",1.7)+"Y aller</span>":"")+"</span>";
  if(L.length)h+='<span class="v2-lds">'+L.join("")+"</span>";
  var act=x.email===false?"":x.statut==="issued"||x.statut==="created"?"Envoyer":x.statut==="sent"?"Relancer":"";
  h+='<span class="v2-ldb"><span class="v2-ldo'+(act?" v2-ldg":"")+'" role="button" tabindex="0" data-v2lo="'+ii+'">Ouvrir le devis →</span>'+(act?'<span class="v2-ldo" role="button" tabindex="0" data-v2lenv="'+esc(String(x.id))+'" data-a="'+act+'">'+act+" →</span>":"")+"</span></span>";return h}
/* envoi depuis la carte : 1er appui = « Confirmer l'envoi », 2e appui = envoi par e-mail (même route que la fiche du devis) */
function ldEnvoi(b){var id=b.dataset.v2lenv,a=b.dataset.a;if(!b.classList.contains("arm")){b.classList.add("arm");b.textContent=a==="Relancer"?"Confirmer la relance":"Confirmer l'envoi";clearTimeout(b._t);b._t=setTimeout(function(){b.classList.remove("arm");b.textContent=a+" →"},4000);return}
  clearTimeout(b._t);if(!window.PCV||!PCV.faAct||b.classList.contains("enc"))return;b.classList.add("enc");b.textContent="Envoi…";
  PCV.faAct("send",id).then(function(){var D=dvVrai()||[],x=D.filter(function(y){return String(y.id)===String(id)})[0];if(x){x.statut="sent";x.envoye_le=new Date().toISOString()}if(X.toast)X.toast(a==="Relancer"?"Relance envoyée":"Devis envoyé","Le client le reçoit par e-mail.");remplir(courant())},
    function(e){b.classList.remove("enc","arm");b.textContent=a+" →";if(X.toast)X.toast("Pas envoyé",String(e&&e.message||"Réessayez dans un instant."))})}
function ldHTML(v,o,ii){if(v==="devis"&&o.dv)return ldDvHTML(o.dv,ii);var dos=ldDos(v,o),c=v==="chantiers"?chPar(o.t):null,adr=(dos&&dos.adr?String(dos.adr):c&&c.v?String(c.v):"").replace(/^\[[^\]]*\],?\s*/,""),tl=dos?String(dos.tel||""):c?String(c.tel||""):"",tel=tl.replace(/\D/g,"").length>=10?tl.replace(/[^\d+]/g,""):"",L=[];
  if(v==="devis"||v==="predevis"){var dv=dvDe(o),Lg=dv&&dv.L||[];if(Lg.length){var vu={},N=[];Lg.forEach(function(l){var t=String(l.d||l.t||"").split(/[,(]/)[0].trim();if(t&&!vu[t.toLowerCase()]){vu[t.toLowerCase()]=1;N.push(t)}});
    var ht=Lg.reduce(function(a,l){return a+(+l.q||0)*(+l.p||0)},0);L.push('<b>'+plu(Lg.length,"poste")+"</b> · "+esc(N.slice(0,3).join(", ")+(N.length>3?" …":"")));if(ht)L.push(esc(eur(ht))+" HT")}}
  if(v==="chantiers"&&c){if(c.t)L.push(esc(c.t));if(c.dates)L.push("Dates : "+esc(c.dates));var en=chEnsuite(chV2(c.id));if(en)L.push("Ensuite : <b>"+esc(en.t)+"</b>")}
  if(!L.length&&dos&&dos.t&&String(o.s||"").indexOf(dos.t)<0)L.push(esc(dos.t));if(dos&&dos.src)L.push("Arrivé par : "+esc(dos.src));if(!L.length){if(o.s)L.push(esc(o.s));if(o.l3)L.push(esc(o.l3))}
  var h='<span class="v2-ld">';
  if(adr||tel)h+='<span class="v2-ldr"><span class="v2-lda">'+ic("Chantiers",1.6)+"<span>"+esc(adr||"Téléphone")+"</span></span>"+(tel?'<span class="v2-ldp" role="button" tabindex="0" data-v2tel="'+esc(tel)+'">'+ic("tel",1.7)+"Appeler</span>":adr&&dos&&dos.adr&&!/\[/.test(adr)?'<span class="v2-ldp" role="button" tabindex="0" data-v2ya="'+esc(adr)+'">'+ic("nav",1.7)+"Y aller</span>":"")+"</span>";
  if(L.length)h+='<span class="v2-lds">'+L.map(function(x){return "<span>"+x+"</span>"}).join("")+"</span>";
  h+='<span class="v2-ldb"><span class="v2-ldo" role="button" tabindex="0" data-v2lo="'+ii+'">Ouvrir '+esc(LDN[v]||"la fiche")+" →</span></span></span>";return h}
/* 31/12 Cyril « l'ouverture et la fermeture ne sont pas terribles » : la carte s'ouvre et se referme en glissant (hauteur animée), une seule ouverte à la fois */
function ldAnim(el,de,a,fin){var H=horl(),du=340,ez=function(p){return 1-Math.pow(1-p,3)};if(el._ldA)cancelAnimationFrame(el._ldA);el.style.setProperty("overflow","hidden","important");
  el._ldA=-1;(function pas(ts){var p=Math.min(1,H(ts)/du),h=de+(a-de)*ez(p);el.style.setProperty("height",h+"px","important");el.style.setProperty("min-height",h+"px","important");
    if(p<1)el._ldA=requestAnimationFrame(pas);else{el._ldA=0;el.style.removeProperty("overflow");fin&&fin()}})(performance.now())}
function ldFerme(x){var h0=x.offsetHeight;x.classList.add("ldf");var cible=x._ldh&&/px$/.test(x._ldh)?parseFloat(x._ldh):(function(){x.classList.remove("ouv");x.style.setProperty("height","auto","important");x.style.setProperty("min-height","0","important");var hh=x.offsetHeight;x.classList.add("ouv");return hh})();
  ldAnim(x,h0,cible,function(){x.classList.remove("ouv","ldf");x.style.removeProperty("padding-top");[].forEach.call(x.querySelectorAll(":scope>.ic,:scope>.r"),function(e){if(e._ldm){e._ldm=0;e.style.removeProperty("translate")}});if(x._ldh!=null&&x._ldh!==""){x.style.setProperty("height",x._ldh,"important");x.style.setProperty("min-height",x._ldh,"important")}else{x.style.removeProperty("height");x.style.removeProperty("min-height")}x.style.removeProperty("max-height");var lx=x.parentNode,pgx=x.closest(".v2-pg");if(lx&&pgx&&!lx.querySelector(".v2-l.ouv"))dvAjuste(pgx)})}
function ldBascule(card){var li=card.parentNode,pg=card.closest(".v2-pg"),on=!card.classList.contains("ouv");
  [].forEach.call(li.querySelectorAll(".v2-l.ouv"),function(x){ldFerme(x)});
  [].forEach.call(pg.querySelectorAll(".v2-dvx,.v2-dvlk"),function(x){x.classList.toggle("v2-ldc",on)});
  if(li._ldS==null)li._ldS=li.classList.contains("v2-scr")?li.style.maxHeight:"";
  if(!on){if(!li._ldS)setTimeout(function(){if(!li.querySelector(".v2-l.ouv")){li.style.removeProperty("max-height");li.classList.remove("v2-scr")}},340);return}
  var h0=card.offsetHeight,X=card.querySelector(":scope>.x"),y0=X?X.getBoundingClientRect().top:0,AU=[].slice.call(card.querySelectorAll(":scope>.ic,:scope>.r")),ya=AU.map(function(e){return e.getBoundingClientRect().top-y0});card._ldh=card.style.height;card.classList.add("ouv");card.style.setProperty("height","auto","important");card.style.setProperty("min-height","0","important");card.style.setProperty("max-height","none","important");
  /* 31/12 12h46 Cyril « les textes font un saut » : fermée, l'en-tête est centré dans la carte ; ouverte, il remontait de ~7 px d'un coup.
     Il garde exactement sa place (le haut de la carte s'ajuste), à l'ouverture comme à la fermeture */
  if(X){var y1=X.getBoundingClientRect().top;if(Math.abs(y1-y0)>.5){var ptp=parseFloat(getComputedStyle(card).paddingTop)||0;card.style.setProperty("padding-top",Math.max(0,ptp+y0-y1)+"px","important")}
    /* l'icône et le montant aussi (iPhone SE : le montant descendait de 7 px) */
    var y2=X.getBoundingClientRect().top;AU.forEach(function(e,i){var dd=ya[i]-(e.getBoundingClientRect().top-y2);if(Math.abs(dd)>.5){e.style.setProperty("translate","0 "+dd.toFixed(1)+"px","important");e._ldm=1}})}
  var h1=card.offsetHeight;
  var pb=basUtile(),top=li.getBoundingClientRect().top,dispo=Math.floor(pb-12-top);
  if(li.scrollHeight>dispo+1){li.style.setProperty("max-height",dispo+"px","important");li.classList.add("v2-scr")}
  ldAnim(card,h0,h1,function(){card.style.setProperty("height","auto","important");card.style.setProperty("min-height","0","important");
    var r=card.getBoundingClientRect(),l=li.getBoundingClientRect();if(r.height>l.height-8)li.scrollBy({top:r.top-l.top-4,behavior:"smooth"});else if(r.bottom>l.bottom)li.scrollBy({top:r.bottom-l.bottom+4,behavior:"smooth"});else if(r.top<l.top)li.scrollBy({top:r.top-l.top-4,behavior:"smooth"})})}
function chV2(id){try{return window.PCCH&&PCCH.v2?PCCH.v2(id):null}catch(_){return null}}
function chHeroG(){var C=X.CH||{},tot=0,enc=0;Object.keys(C).forEach(function(id){if(C[id].st==="done")return;enc++;var f=chV2(id);if(f&&f.rest>0)tot+=f.rest});
  var h=chHeroN(),E=eurE(tot);return {det:enc+" en cours",g:'<div><span class="v2-cap">À encaisser</span><span class="g">'+esc(eur(tot))+"</span></div>",d:h?'<div class="d"><span class="v2-cap">Prochain jour</span><b>'+esc(h)+"</b></div>":""}}
function chHeroN(){var t=auj();for(var i=0;i<120;i++){var x=plusJ(t,i),L=evs(iso(x)).filter(estCh);if(L.length)return jcourt(x)+" · "+hh(L[0].s)}return ""}
function chJours(id,l0){var k0=iso(auj()),h="";for(var i=0;i<5;i++){var x=plusJ(l0,i),k=iso(x),w=evs(k).some(function(e){return estCh(e)&&e.x&&(e.x.ch===id||(e.x.ch===1&&id==="alpes"))});
  h+='<span class="'+(w?(k<k0?"f p":"f"):"")+(k===k0?" auj":"")+'"><small>'+JC[x.getDay()]+"</small>"+x.getDate()+"</span>"}return h}
function chEnsuite(f){if(!f)return null;if(f.trav&&f.trav.b)return {t:"Point du jour à envoyer au client",o:1};if(f.four&&f.four.rq)return {t:f.four.rq+" fourniture"+(f.four.rq>1?"s":"")+" à réclamer",o:1};if(f.four&&f.four.n)return {t:"Fournitures à prévoir"};if(f.res&&f.res.o)return {t:"Réserves à lever"};if(f.trav&&f.trav.en)return {t:f.trav.en};return null}
function chGrandL(o,ii){var c=chPar(o.t);if(!c)return null;var f=chV2(c.id),l0=lundi(auj()),l1=plusJ(l0,7),pc=parseInt(String(o.v).replace(/\D/g,""),10)||0,en=chEnsuite(f);
  var a=function(x){return x.getDate()},per=function(x){return a(x)+"–"+a(plusJ(x,4))};
  var h='<button type="button" class="v2-l v2-lgc" data-v2l="'+ii+'"><span class="ic">'+ic(o.ic||"Chantiers",1.4)+'</span><div class="x">'+
    '<div class="v2-lgt"><div><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":"")+'">'+esc(o.e)+"</span></div></div>"+
    (c.st!=="done"?'<i class="v2-av"><i style="width:'+Math.max(0,Math.min(100,pc))+'%"></i></i><div class="v2-sem"><div><span class="v2-cap">Cette semaine · '+per(l0)+'</span><div class="v2-j5">'+chJours(c.id,l0)+'</div></div><i class="sep"></i><div><span class="v2-cap">La suivante · '+per(l1)+'</span><div class="v2-j5">'+chJours(c.id,l1)+"</div></div></div>":"")+
    (en?'<div class="v2-kv"><span class="v2-cap">Ensuite</span><b class="'+(en.o?"or":"")+'">'+esc(en.t)+"</b></div>":"")+
    (f&&f.ttc?'<div class="v2-kv"><span class="v2-cap">À encaisser</span><b>'+esc(eur(Math.max(0,f.rest||0))+" · reçu "+eur(Math.max(0,(f.ttc||0)-(f.rest||0))))+"</b></div>":"")+
    "</div></button>";return h}
/* Devis en grand (maquette) : chaque ligne déplie Ensuite (la prochaine chose à faire) et Travaux (les postes du devis). */
function dvDe(o){var m=/data-dvo="([^"]+)"/.exec(String(o.cle||"")),id=m?m[1].replace(/\\3(\d) ?/g,"$1"):"";return (X.D||[]).filter(function(d){return String(d.id)===id})[0]||null}
function dvGrandL(o,ii){var dv=dvDe(o);if(!dv)return null;var n=dv.client||o.t,st=dv.statut,f=dv.fil||[],der=f.length?f[f.length-1]:null;
  var en={todo:"Valider puis envoyer à "+n,warn:"Revoir le prix qui a changé",four:"Attendre le prix du fournisseur",draft:"Envoyer à "+n,ready:"Envoyer à "+n,sent:(der&&/relance/i.test(der[1])?"Appeler ":"Relancer ")+n,signed:"Créer le chantier",ok:"Créer le chantier",refused:"Archiver ou refaire le devis"}[st]||(/envoy/i.test(o.e||"")?"Relancer "+n:"Envoyer à "+n);
  var vu={},T=[];(dv.L||[]).forEach(function(l){var t=String(l.d||l.t||"").split(/[,(]/)[0].trim();if(!t||vu[t.toLowerCase()])return;vu[t.toLowerCase()]=1;T.push(T.length?t.charAt(0).toLowerCase()+t.slice(1):t)});
  var tr=T.slice(0,3).join(" · ")+(T.length>3?" …":"");
  return '<button type="button" class="v2-l v2-lgc v2-lgd" data-v2l="'+ii+'"><span class="ic">'+ic(o.ic||"Devis",1.4)+'</span><div class="x">'+
    '<div class="v2-lgt"><div><b>'+esc(o.t)+'</b><span class="v2-cap">D'+esc(String(dv.id))+" · "+esc(o.s)+'</span></div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":"")+'">'+esc(o.e)+"</span></div></div>"+
    '<div class="v2-kv"><span class="v2-cap">Ensuite</span><b>'+esc(en)+"</b></div>"+(tr?'<div class="v2-kv"><span class="v2-cap">Travaux</span><b>'+esc(tr)+"</b></div>":"")+"</div></button>"}
function tabN(T,re){var t=(T||[]).filter(function(x){return re.test(x.l)})[0];if(!t)return null;var n=parseInt(String(t.n||"").replace(/\D/g,""),10);return isNaN(n)?(t.on?-1:0):n}
function chPar(n){var C=X.CH||{};for(var id in C)if(C[id].n===n)return C[id];return null}
function chFinD(c){var m=/→\s*(?:(\S+)\s+)?(\d{1,2})(?:\/(\d{1,2}))?/.exec(String(c&&c.dates||""));if(!m)return null;var t=auj(),mo=m[3]?+m[3]-1:t.getMonth(),y=t.getFullYear();var x=new Date(y,mo,+m[2],12);if(x-t>200*864e5)x.setFullYear(y-1);if(t-x>200*864e5)x.setFullYear(y+1);return x}
function jcourt(x){return JC3[x.getDay()].toLowerCase()+". "+x.getDate()}
function chFix(Ls){Ls.forEach(function(o){var c=chPar(o.t);if(!c)return;var tr=String(c.t||"").split(" · ")[0].replace(/\s+\d.*$/,"");if(c.v&&tr)o.s=c.v+" · "+tr;var f=chFinD(c),dn=c.st==="done"||/termin/i.test(o.e);if(dn){o.ic="ok";if(f)o.e="Fini le "+f.getDate()+" "+MO3[f.getMonth()]}else if(/^0\s?%?$/.test(String(o.v).replace(/\u00a0/g,""))||c.st==="plan")o.e="À démarrer";else if(f)o.e="Fin le "+f.getDate()+" "+MO3[f.getMonth()]})}
function chHero(){if(R.classList.contains("v2-grand"))return chHeroG();var t=auj(),C=X.CH||{},enc=Object.keys(C).filter(function(id){return C[id].st!=="done"}).length,pj=null,pe=null;
  for(var i=0;i<120&&!pj;i++){var x=plusJ(t,i),L=evs(iso(x)).filter(estCh);if(i===0){var hn=new Date();L=L.filter(function(e){var q=String(e.e||e.s||"").split(":");return !e.e||(+q[0]*60+(+q[1]||0))>hn.getHours()*60+hn.getMinutes()})}if(L.length){pj=x;pe=L[0]}}
  var c=pe&&pe.x&&pe.x.ch?C[pe.x.ch===1?"alpes":pe.x.ch]:null,f=c?chFinD(c):null;
  if(!pj)return {det:enc+" en cours",g:'<div><span class="v2-cap">Prochain jour de chantier</span><span class="g v2-gs">Rien de prévu</span></div>',d:""};
  return {det:enc+" en cours",g:'<div><span class="v2-cap">Prochain jour de chantier</span><span class="g v2-gs">'+esc(jcourt(pj)+" · "+hh(pe.s))+"</span></div>",d:f?'<div class="d"><span class="v2-cap">Fin prévue</span><b>'+esc(jcourt(f)+" "+MO3[f.getMonth()])+"</b></div>":""}}
var UN={devis:["devis","devis"],factures:["facture","factures"],clients:["client","clients"],chantiers:["chantier","chantiers"],depenses:["dépense","dépenses"],prix:["article","articles"],predevis:["pré-devis","pré-devis"],produits:["produit","produits"],cotes:["prise","prises"]};
function unite(v,n){var u=UN[v]||["",""];return n>1?u[1]:u[0]}
function plusHaut(){var a=basUtile()-PGS.getBoundingClientRect().top;return a>0?a:(PGS.clientHeight||innerHeight-236)-90}

/* ============================== MES PLANS · ÉQUIPE · VÉHICULES · RÉSEAUX ==============================
   Dans l'Espace actuel, Mes plans, Mon équipe et Mes véhicules sont des fenêtres : elles restent ouvertes, invisibles, sous la
   nouvelle page (toutes leurs fonctions gardées). La page lit leur chiffre (.rf-xhd) et leurs tuiles ; toucher une ligne = la
   vraie tuile (la fiche s'ouvre comme avant, par-dessus) ; + = Ajouter / Dessiner / Photo comme avant. */
var PAGEF={vehicules:"Mes véhicules",monequipe:"Mon équipe",plans:"Mes plans"},AJ=["vhn","eqadd","plnew","plphoto"];
function estAj(b){return AJ.some(function(a){return b.hasAttribute("data-"+a)})}
function xTitre(){var t=d.getElementById("x-t");return t?txt(t):""}
function xOn(){var s=d.getElementById("xsheet");return !!(s&&s.classList.contains("on"))}
function hpOk(){var v=courant();return !!PAGEF[v]&&xOn()&&xTitre()===PAGEF[v]&&!$(".sheet.on:not(#xsheet),.pcov:not([hidden])")}
function hpOuvre(v){if(xOn()&&xTitre()===PAGEF[v])return;hpFerme(v);R.classList.add("v2-hp");var b=$("#nb-"+v);if(b){try{b.click()}catch(e){}}}
/* 26/12 « tout seul » : la page lit ses données dans le module ; l'ancienne fenêtre (cachée) ne s'ouvre qu'au toucher d'une ligne ou du +, puis la fiche s'ouvre comme avant */
function hpPret(v,fn){if(xOn()&&xTitre()===PAGEF[v]&&d.getElementById("x-in")){fn();return}hpOuvre(v);var n=0;(function t(){if(xOn()&&xTitre()===PAGEF[v]&&d.getElementById("x-in")){setTimeout(fn,30);return}if(++n<25)setTimeout(t,60)})()}
function hpFerme(sauf){for(var i=0;i<4;i++){var t=xTitre();if(!xOn()||t===PAGEF[sauf]||!Object.keys(PAGEF).some(function(k){return PAGEF[k]===t}))return;try{X.xclose()}catch(e){return}}}
Object.keys(PAGEF).forEach(function(v){GEN[v]={ic:nom(v),src:"x"}});
GEN.reseaux={ic:"Réseaux",rows:".rftl,.cf-li"};
function lireX(v){var xi=d.getElementById("x-in");if(!xi||!xOn()||xTitre()!==PAGEF[v])return null;
  var hd=$(".rf-xhd",xi),ds=hd?hd.dataset:{};
  var T=$$(".pl-genres button[data-plgen]",xi).map(function(b){var sm=txt($("small",b));return {l:txt($("b",b)),n:(sm.match(/^\d+/)||[""])[0],on:b.classList.contains("on"),el:b}});
  var Ls=$$("button.rs-t,button.pl-t",xi).filter(function(b){return !estAj(b)&&!b.closest(".pl-genres")&&!b.hidden&&!b.hasAttribute("data-vhg")}).map(function(b){var al=b.classList.contains("al")||b.hasAttribute("data-pt"),s=txt($("small",b)),bb=txt($("b",b));
    var m=/^(.*?)\s·\s(.*)$/.exec(s);return {t:bb,s:m?m[1]:s,v:"",e:m?m[2]:"",r:al,o:false,el:b,cle:cleL(b),hx:v}});
  return {H:{k:ds.k||"",n:ds.n||"",u:ds.u||"",s:ds.s||""},T:T,L:Ls}}
function plusHP(v){var L=[],vu={};$$("#x-in button,#x-foot button").forEach(function(b){var k=AJ.filter(function(a){return b.hasAttribute("data-"+a)})[0];if(k&&!vu[k]){vu[k]=1;L.push(b)}});
  if(L.length===1){R.classList.remove("v2-hp");L[0].click();return}if(L.length>1){choix(L.map(function(b){return {l:txt($("b",b))||txt(b),s:txt($("small",b)),go:function(){R.classList.remove("v2-hp");b.click()}}}));return}return false}
Object.keys(PAGEF).forEach(function(v){PLUS[v]=function(){if(xOn()&&xTitre()===PAGEF[v])return plusHP(v);hpPret(v,function(){plusHP(v)})}});
/* Réseaux comme la maquette : onglets À publier / Publiés, carte « À publier N publication · Publiés N publications »,
   lignes = les vrais posts de reseaux.js (PCRS). Messages reçus et Vos comptes restent en lignes sous les posts (fonctions gardées). */
var RST=ssG("pc-v2-rst")||"ap";
function rsSeul(){if(!window.PCRS)return false;if(PCRS.prise)return !!PCRS.prise();var V=vueOld("reseaux");return !!(V&&$("[data-rs=messages]",V))}
function rsRendu(v,el){if(/[?&]v2seul=0\b/.test(location.search))genRendu(v,el);var S=window.PCRS;if(!S||!rsSeul())return genRendu(v,el);if(rsNeuf()){S.apres=rsApres;if(RSE){var hs=rsSous(el);if(hs)return hs}}
  var P=S.posts().slice().sort(function(a,b){return (a.q||9e15)-(b.q||9e15)}),ap=P.filter(function(p){return p.e!=="parti"}),pu=P.filter(function(p){return p.e==="parti"}).reverse(),M=S.messages(),C=S.comptes();
  var nN=M.filter(function(m){return m.neuf}).length,nC=S.RS.filter(function(r){return C[r.k]}).length,GR=R.classList.contains("v2-grand"),pl=function(n){return n+" publication"+(n>1?"s":"")};
  var h='<div class="v2-cd v2-tt"><div class="v2-hd">'+(GR?'<button type="button" class="v2-rtg" data-v2g="0" aria-label="Réduire">'+ic("ret",1.8)+"</button>":"")+"<b>Réseaux</b><span>· "+ap.length+' à publier</span><span class="sp"></span>'+(GR?"":'<button type="button" class="v2-ag" data-v2g="1" aria-label="Ouvrir en grand">'+agVert()+"</button>")+"</div>"+
    '<div class="v2-hero"><div><span class="v2-cap">À publier</span><span class="g">'+pl(ap.length)+'</span></div><div class="d"><span class="v2-cap">Publiés</span><b>'+pl(pu.length)+"</b></div></div></div>";
  var T=[["ap","À publier",ap.length],["pu","Publiés",pu.length]];
  h+='<div class="v2-ong" role="tablist">'+T.map(function(t){var on=RST===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2rt="'+t[0]+'">'+t[1]+(t[2]&&!on?"<i>"+t[2]+"</i>":"")+"</button>"}).join("")+"</div>";
  var L=(RST==="pu"?pu:ap).map(function(p){var r=(p.r||[]).map(S.nom).join(" · "),d=p.q?new Date(p.q):null;
    return {t:p.t,s:p.e==="brouillon"?"Brouillon de Cliky · à relire":r||"Aucun réseau",v:d?d.getDate()+" "+MO3[d.getMonth()]:"",e:p.e==="brouillon"?"à relire":p.e==="parti"?"publié":"prévu "+(d?hh(("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)):""),o:p.e==="brouillon",ic:"Réseaux"}});
  L.push({t:"Messages reçus",s:"Ils arrivent aussi dans la fiche du client",v:"",e:nN?nN+" à lire":"",r:nN>0,ic:"bulle",go:"messages"});
  L.push({t:"Vos comptes",s:nC+" réseau"+(nC>1?"x":"")+" relié"+(nC>1?"s":"")+" sur "+S.RS.length,v:"",e:"",ic:"cle",go:"comptes"});
  el._RS=L;
  var dispo=plusHaut()-10-(118+48+12),n=L.length,par=Math.max(1,Math.floor(dispo/54)),Mx=GR?L:n>par?L.slice(0,Math.max(1,Math.floor((dispo-38)/54))):L,lh=GR?58:n>Mx.length?54:Math.max(54,Math.min(66,Math.floor(dispo/Mx.length)));
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px">'+Mx.map(function(o,i){var tg=o.go?"button":"div";return "<"+tg+(o.go?' type="button"':"")+' class="v2-l'+(o.go?"":" v2-lnb")+'" data-v2rl="'+i+'"><span class="ic">'+ic(o.ic,1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":o.o?" or":"")+'">'+esc(o.e)+"</span></div></"+tg+">"}).join("")+"</div>";
  if(n>Mx.length)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-Mx.length)+" autre"+(n-Mx.length>1?"s":"")+" ›</button>";
  return h};
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest('.v2-pg[data-v="reseaux"]');if(!pg||!pg._RS)return;
  if((b=t.closest("[data-v2rt]"))){RST=b.dataset.v2rt;ssS("pc-v2-rst",RST);vibre();remplir("reseaux");return}
  if((b=t.closest("[data-v2rse]"))){RSE=b.dataset.v2rse;ssS("pc-v2-rse",RSE);vibre();remplir("reseaux");return}
  if((b=t.closest("[data-v2rsl]"))){var o2=pg._RSS&&pg._RSS[+b.dataset.v2rsl];if(!o2)return;vibre();if(o2.k==="m")rsMsg(o2.id);else if(o2.on)rsDel(o2.id);else{RSW={k:"c",fin:1};rsClic("relier",{"data-k":o2.id})}return}
  if((b=t.closest("[data-v2rl]"))){var o=pg._RS[+b.dataset.v2rl];if(!o||!o.go)return;vibre();if(rsNeuf()){RSE=o.go;ssS("pc-v2-rse",RSE);R.classList.remove("v2-grand");remplir("reseaux");pg.scrollTop=0;return}ancienF("reseaux");setTimeout(function(){var Vo=vueOld("reseaux"),a=Vo&&$("[data-rs="+(o.go||"write")+"]",Vo);if(a)a.click();[60,250].forEach(function(ms){setTimeout(veille,ms)})},40)}});
/* Véhicules comme la maquette : onglets Véhicules / Échéances, carte « Véhicules N · Prochaine échéance », lignes = vrais véhicules
   (journee.js, PCJR.vehs) ; toucher = la vraie tuile du véhicule (sa fiche). Sans véhicule : la page d'origine (Ajouter un véhicule). */
var VHT=ssG("pc-v2-vht")||"v";
/* 2/1 Cyril : plus jamais l'ancienne fenêtre derrière Véhicules, Équipe, Mes plans. Module pas encore chargé : on garde l'écran d'avant et on réessaie */
function xAtt(v,el){if((el._xAt=(el._xAt||0)+1)<20)setTimeout(function(){remplir(v)},300);return el._h||""}
function vhRendu(v,el){if(/[?&]v2seul=0\b/.test(location.search))genRendu(v,el);var J=window.PCJR;if(!J||!J.vehs)return /[?&]v2seul=0\b/.test(location.search)?genRendu(v,el):xAtt(v,el);var Vs=J.vehs()||[];/* 31/12 aucun véhicule : écran vide d'avant, sans ouvrir la fenêtre d'avant cachée (elle figeait l'arrivée sur Dépenses, sa voisine) */if(!Vs.length)return genRendu(v,el,{H:{k:"Vos véhicules",n:"Aucun véhicule",u:"",s:"Ajoutez celui qui va sur vos chantiers"},T:[],L:[]});
  var E=[];Vs.forEach(function(x){(J.echeances(x)||[]).forEach(function(e){E.push({v:x,e:e})})});E.sort(function(a,b){return a.e.n-b.e.n});
  var pro=E.filter(function(o){return o.e.n>=0})[0]||E[0],dj=function(e){var x=new Date(e.d+"T12:00:00");return x.getDate()+" "+MO3[x.getMonth()]},GR=R.classList.contains("v2-grand"),nv=Vs.length+" véhicule"+(Vs.length>1?"s":"");
  var h='<div class="v2-cd v2-tt"><div class="v2-hd">'+(GR?'<button type="button" class="v2-rtg" data-v2g="0" aria-label="Réduire">'+ic("ret",1.8)+"</button>":"")+"<b>Véhicules</b><span>· "+nv+'</span><span class="sp"></span>'+(GR?"":'<button type="button" class="v2-ag" data-v2g="1" aria-label="Ouvrir en grand">'+agVert()+"</button>")+"</div>"+
    '<div class="v2-hero"><div><span class="v2-cap">Véhicules</span><span class="g">'+nv+'</span></div><div class="d"><span class="v2-cap">Prochaine échéance</span><b>'+(pro?esc(dj(pro.e)):"aucune")+"</b></div></div></div>";
  var T=[["v","Véhicules",""],["e","Échéances",E.length?String(E.length):""]];
  h+='<div class="v2-ong" role="tablist">'+T.map(function(t){var on=VHT===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2vt="'+t[0]+'">'+t[1]+(t[2]&&!on?"<i>"+t[2]+"</i>":"")+"</button>"}).join("")+"</div>";
  var qui=function(x){var A=x.ass||[];return A.length?A.map(function(a){try{return J.nomP(a)}catch(_){return ""}}).filter(Boolean).join(", "):"personne d’attribué"};
  var L=VHT==="e"?E.map(function(o){var n=o.e.n;return {id:o.v.id,t:o.e.nom,s:(o.v.nom||"Véhicule")+(o.v.plaque?" · "+o.v.plaque:""),v:dj(o.e),e:n<0?"dépassé":n===0?"aujourd’hui":"dans "+n+" j",r:n<0,o:n>=0&&n<=30}}):
    Vs.map(function(x){var st={};try{st=J.statsVeh(x.id)||{}}catch(_){}var e1=(J.echeances(x)||[]).filter(function(e){return e.n<=30})[0];
      return {id:x.id,t:x.nom||"Véhicule",s:(x.plaque?x.plaque+" · ":"")+qui(x),v:st.km?Math.round(st.km).toLocaleString("fr-FR")+" km":"",e:e1?({ct:"CT",ent:"Entretien",assu:"Assurance"}[e1.k]||e1.nom)+(e1.n<0?" dépassé":" dans "+e1.n+" j"):st.km?"ce mois":"",r:e1&&e1.n<0,o:!!e1&&e1.n>=0}});
  el._VH=L;
  if(!L.length)return h+'<div class="v2-cd v2-vd"><b>Aucune échéance</b>Ajoutez-les dans la fiche du véhicule : Cliky vous prévient 30 jours avant</div>';
  var dispo=plusHaut()-10-(118+48+12),n=L.length,par=Math.max(1,Math.floor(dispo/54)),Mx=GR?L:n>par?L.slice(0,Math.max(1,Math.floor((dispo-38)/54))):L,lh=GR?58:n>Mx.length?54:Math.max(54,Math.min(66,Math.floor(dispo/Mx.length)));
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px">'+Mx.map(function(o,i){return '<button type="button" class="v2-l" data-v2vl="'+i+'"><span class="ic">'+ic(VHT==="e"?"horl":"Véhicules",1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":o.o?" or":"")+'">'+esc(o.e)+"</span></div></button>"}).join("")+"</div>";
  if(n>Mx.length)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-Mx.length)+" autre"+(n-Mx.length>1?"s":"")+" ›</button>";
  return h}
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest('.v2-pg[data-v="vehicules"]');if(!pg||!pg._VH)return;
  if((b=t.closest("[data-v2vt]"))){VHT=b.dataset.v2vt;ssS("pc-v2-vht",VHT);vibre();remplir("vehicules");return}
  if((b=t.closest("[data-v2vl]"))){var o=pg._VH[+b.dataset.v2vl];if(!o)return;vibre();hpPret("vehicules",function(){var xi=d.getElementById("x-in"),a=xi&&xi.querySelector('[data-vhs="'+o.id+'"]');if(a)a.click();[60,250].forEach(function(ms){setTimeout(veille,ms)})})}});
/* Mes plans comme la maquette : onglets Récents (7 derniers jours) / Tous, carte « Plans N · Dernier modifié », lignes = vrais plans
   (plans.js, PCPLANS.lire) + ceux dessinés par les clients ; toucher = le vrai plan. Sans plan : la page d'origine. */
var PLT=ssG("pc-v2-plt")||"r";
function relJ(t){var x=new Date(t);if(isNaN(x))return "";var a=iso(auj()),k=iso(x),hier=iso(plusJ(auj(),-1));return k===a?"aujourd’hui":k===hier?"hier":x.getDate()+" "+MO3[x.getMonth()]}
function plRendu(v,el){if(/[?&]v2seul=0\b/.test(location.search))genRendu(v,el);var Pp=window.PCPLANS;if(!Pp||!Pp.lire)return /[?&]v2seul=0\b/.test(location.search)?genRendu(v,el):xAtt(v,el);var L0=Pp.lire()||[],DC=[];try{DC=Pp.deClients()||[]}catch(_){}if(!L0.length&&!DC.length)return genRendu(v,el,{H:{k:"Vos plans",n:"Aucun plan",u:"",s:"Dessinez pendant une visite, ou prenez un plan papier en photo"},T:[],L:[]});
  var A=L0.map(function(p){var c=null;try{c=Pp.client(p.cli)}catch(_){}var M=[];try{M=Pp.manque(p)}catch(_){}var np=0;try{(p.plan&&p.plan.floors||[]).forEach(function(f){np+=(f.pieces||[]).length})}catch(_){}
      var t=p.maj||p.cree||0;return {id:p.id,t:c?c.n:(p.nom||"Plan sans client"),s:[c&&c.v,np?np+" pièce"+(np>1?"s":""):""].filter(Boolean).join(" · ")||(c?"":"sans client · à ranger"),v:"",e:M.length?"manque "+M[0]:t?"modifié "+relJ(t):"",o:M.length>0,q:+new Date(t)||0}})
    .concat(DC.map(function(x){return {cl:x.contact,t:x.client||"Client",s:[x.ville,x.resume||x.titre].filter(Boolean).join(" · "),v:"",e:"dessiné par le client",q:0}}));
  A.sort(function(a,b){return b.q-a.q});var sem=+plusJ(auj(),-7),Rc=A.filter(function(o){return o.q>=sem}),GR=R.classList.contains("v2-grand"),n0=A.length,np=n0+" plan"+(n0>1?"s":"");
  var der=A.filter(function(o){return o.q})[0];
  var h='<div class="v2-cd v2-tt"><div class="v2-hd">'+(GR?'<button type="button" class="v2-rtg" data-v2g="0" aria-label="Réduire">'+ic("ret",1.8)+"</button>":"")+"<b>Mes plans</b><span>· "+(Rc.length?Rc.length+" plan"+(Rc.length>1?"s":"")+" récent"+(Rc.length>1?"s":""):np)+'</span><span class="sp"></span>'+(GR?"":'<button type="button" class="v2-ag" data-v2g="1" aria-label="Ouvrir en grand">'+agVert()+"</button>")+"</div>"+
    '<div class="v2-hero"><div><span class="v2-cap">Plans</span><span class="g">'+np+'</span></div><div class="d"><span class="v2-cap">Dernier</span><b>'+(der?"modifié "+esc(relJ(der.q)):"—")+"</b></div></div></div>";
  if(!Rc.length&&PLT==="r")PLT="t";
  var T=[["r","Récents",Rc.length],["t","Tous",n0]];
  h+='<div class="v2-ong" role="tablist">'+T.map(function(t){var on=PLT===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2pt="'+t[0]+'">'+t[1]+(t[2]&&!on?"<i>"+t[2]+"</i>":"")+"</button>"}).join("")+"</div>";
  var L=PLT==="r"?Rc:A;el._PL=L;
  var dispo=plusHaut()-10-(118+48+12),n=L.length,par=Math.max(1,Math.floor(dispo/54)),Mx=GR?L:n>par?L.slice(0,Math.max(1,Math.floor((dispo-38)/54))):L,lh=GR?58:n>Mx.length?54:Math.max(54,Math.min(66,Math.floor(dispo/Mx.length)));
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px">'+Mx.map(function(o,i){return '<button type="button" class="v2-l" data-v2pll="'+i+'"><span class="ic">'+ic("Mes plans",1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r"><span class="v2-cap'+(o.o?" or":"")+'">'+esc(o.e)+"</span></div></button>"}).join("")+"</div>";
  if(n>Mx.length)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-Mx.length)+" autre"+(n-Mx.length>1?"s":"")+" ›</button>";
  return h}
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest('.v2-pg[data-v="plans"]');if(!pg||!pg._PL)return;
  if((b=t.closest("[data-v2pt]"))){PLT=b.dataset.v2pt;ssS("pc-v2-plt",PLT);vibre();remplir("plans");return}
  if((b=t.closest("[data-v2pll]"))){var o=pg._PL[+b.dataset.v2pll];if(!o)return;vibre();hpPret("plans",function(){var xi=d.getElementById("x-in"),sel=o.cl?'[data-plcl="'+o.cl+'"]':'[data-plo="'+o.id+'"]',a=xi&&xi.querySelector(sel);
    if(a)a.click();else if(o.id&&window.PCPLANS&&PCPLANS.montrerPd)PCPLANS.montrerPd(o.id);else{var g=xi&&xi.querySelector('[data-plgen="Dessinés par vos clients"]');if(g){g.click();setTimeout(function(){var a2=xi.querySelector(sel);if(a2)a2.click()},120)}}
    [60,250].forEach(function(ms){setTimeout(veille,ms)})})}});
/* ============================== FICHE DEVIS DU VRAI COMPTE (maquette « Sophie Durand · Devis ») ==============================
   Quand la demande s'ouvre dans l'Espace (vrai.js, fenêtre .vov sur son Résumé), le nouvel Espace dessine la fiche de la maquette
   par-dessus : ‹ nom · Pré-devis / Devis N, bouton du pied (Valider, Envoyer…), carte « Il vous reste · % » + État, onglets
   Travaux / Matériaux / Pose / Client / Suivi. Chaque ligne appuie sur le vrai bouton de vrai.js (modifier une ligne, plan, étapes,
   documents…) : l'écran de vrai.js s'ouvre alors tel quel, et « ‹ Retour » ramène ici. Rien n'est recalculé ici : chiffres lus. */
var DVT=ssG("pc-v2-dvt")||"trav",DVF=null;
function dvfOv(){return $(".vov.pdw-ov:not([hidden])")}
function dvfOk(){var o=dvfOv();if(!o||!window.PCV||!PCV.fiche)return false;var pn=$('[data-vpan="devis"]',o);if(!pn||pn.hidden||!$("[data-vtabd]",o))return false;
  if(R.classList.contains("pdw-pl-html")||$(".sheet.on:not(#xsheet)"))return false;var xs=$("#xsheet.on");if(xs&&!((+getComputedStyle(o).zIndex||0)>(+getComputedStyle(xs).zIndex||0)))return false;var c=PCV.fiche();return !!(c&&c.d&&c.mode==="pre")}
function dvfT(e){return e?String(e.textContent||"").replace(/\s+/g," ").trim():""}
function dvfData(){var o=dvfOv(),c=PCV.fiche(),D=c.d,k=D.contact||{},op=(D.opportunites||[])[0]||{},ed=c.ed,pn=$('[data-vpan="devis"]',o),cl=$('[data-vpan="client"]',o);
  var rs=$(".pdw-reste",pn),rv=rs?dvfT($("strong>span",rs)).replace(/\s*HT$/,""):"",rp=rs?dvfT($("strong>small",rs)):"",pc=(/(-?\d+)\s*%/.exec(rp)||[])[1];
  var go=$('#vov-f .vbtn.go',o),dv=D.devis_pd||null,num=(D.devis&&D.devis.numero)||"";
  var T=$$(".pdw-ap-r",pn).map(function(r){var t=$(".pdw-ap-t",r),n=t&&t.firstElementChild;return {n:dvfT(n),m:dvfT(t&&$("b",t)),d1:dvfT($(".pdw-ap-d1",r)),d2:dvfT($(".pdw-ap-d2",r))}});
  var L=function(cle){return ed&&ed[cle]?ed[cle].map(function(l,i){return {i:i,l:l}}).filter(function(x){return x.l&&x.l.libelle}):[]};
  var G=tvG(pn);
  return {o:o,D:D,k:k,op:op,t:c.t,rv:rv,pc:pc,go:go,num:num,T:T,G:G,M:L("materiaux"),P:L("main_oeuvre"),cl:cl,plan:cl&&$("[data-vplan],[data-vplannew]",cl),form:cl&&$('[data-pdw="form"]',cl),
    acts:cl?$$(".vfc-acts>.vfc-a",cl):[],env:$('[data-vlmenv]',o),docs:$("#vdocs",o)}}
function dvfLigne(o){var tg=o.at?"button":"div";return "<"+tg+(o.at?' type="button" '+o.at:"")+' class="v2-l'+(o.at?"":" v2-lnb")+'"><span class="ic">'+ic(o.ic||"Devis",1.4)+'</span><div class="x"><b>'+esc(o.t)+"</b>"+(o.s?'<span class="v2-cap">'+esc(o.s)+"</span>":"")+'</div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+(o.e?'<span class="v2-cap'+(o.r?" rg":o.or?" or":"")+'">'+esc(o.e)+"</span>":"")+"</div></"+tg+">"}
function dvfRendu(){var X1=dvfData(),k=X1.k,op=X1.op,et=(op.etape||"").toLowerCase().replace(/^(devis|demande)\s+(?=à |envoy|accept|sign|refus)/,""),nm=k.nom||op.client||"Client";
  var gl=X1.go?dvfT(X1.go).replace(/\s+(le|la|les)\s+.*$/i,"").replace(/^Créer l['’]\s*/i,"").replace(/^./,function(c){return c.toUpperCase()}):"";
  var h='<div class="v2-cd v2-tt v2-dvh"><div class="v2-hd"><button type="button" class="v2-rtg" data-v2df="x" aria-label="Fermer">'+ic("ret",1.8)+"</button><b>"+esc(nm)+'</b><span>· '+esc(X1.num?"Devis "+X1.num:"Pré-devis")+'</span><span class="sp"></span>'+(gl?'<button type="button" class="v2-dfgo" data-v2df="go">'+esc(gl)+"</button>":"")+"</div>"+
    '<div class="v2-hero"><button type="button" data-v2df="reste"><span class="v2-cap">Il vous reste'+(X1.pc!=null?" · "+X1.pc+" %":"")+'</span><span class="g">'+esc(X1.rv||"—")+(X1.rv?"<em>net</em>":"")+'</span></button><button type="button" class="d" data-v2df="et"><span class="v2-cap">État</span><b class="or">'+esc(et||"à préparer")+" ›</b></button></div></div>";
  var TB=[["trav","Travaux"],["mat","Matériaux"],["pose","Pose"],["cli","Client"],["suivi","Suivi"]];
  h+='<div class="v2-ong v2-dfo" role="tablist">'+TB.map(function(t){var on=DVT===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2dt="'+t[0]+'">'+t[1]+"</button>"}).join("")+"</div>";
  var L=[];
  if(DVT==="trav"){X1.G.forEach(function(t,ix){var tv=null;try{tv=window.PCV&&PCV.tva?PCV.tva(t.g):null}catch(_){}L.push({t:t.g,s:[t.m2,t.fo&&"fourniture "+t.fo.replace(/\s?HT/,""),t.po&&"pose "+t.po.replace(/\s?HT/,"")].filter(Boolean).join(" · "),v:t.v,e:t.et==="non"?"pas compté":tv==null?"HT":"HT · "+(tv?"TVA "+String(tv).replace(".",",")+" %":"sans TVA"),ic:"trav",at:'data-v2df="trav" data-v2ti="'+ix+'"'})});if(!L.length)L.push({t:"Voir et modifier le pré-devis",s:"Tous les travaux",ic:"trav",at:'data-v2df="plein"'});else L.push({t:"Tout le détail",s:"Déplacement, comment ce total est fait, outils",e:"voir ›",ic:"Devis",at:'data-v2df="plein"'})}
  else if(DVT==="mat"){if(X1.env)L.push({t:"Envoyer la liste au fournisseur",s:"Liste du matériel · copier, imprimer",e:"voir ›",ic:"nav",at:'data-v2df="env"'});
    X1.M.forEach(function(x){var l=x.l;L.push({t:l.libelle,s:String(l.quantite).replace(".",",")+" "+(l.unite||"")+" × "+eur(l.pu),v:eur(l.total),e:l.off?"pas compté":l.a_verifier?"à vérifier":"HT",r:!!l.a_verifier,ic:"Achats",at:'data-vlg="materiaux|'+x.i+'"'})});
    L.push({t:"Ajouter un matériau",ic:"plus",at:'data-vlg="+materiaux"'})}
  else if(DVT==="pose"){X1.P.forEach(function(x){var l=x.l;L.push({t:l.libelle,s:String(l.quantite).replace(".",",")+" "+(l.unite||"")+" × "+eur(l.pu),v:eur(l.total),e:l.off?"pas compté":l.a_verifier?"à vérifier":"HT",r:!!l.a_verifier,ic:"Équipe",at:'data-vlg="main_oeuvre|'+x.i+'"'})});
    L.push({t:"Ajouter de la main-d’œuvre",ic:"plus",at:'data-vlg="+main_oeuvre"'})}
  else if(DVT==="cli"){var pl=X1.plan;L.push({t:"Le plan",s:pl&&pl.hasAttribute("data-vplannew")?"Pas encore de plan · le créer":"Dessiné avec sa demande",e:pl&&pl.hasAttribute("data-vplannew")?"créer ›":"voir ›",or:1,ic:"Mes plans",at:pl?'data-v2df="plan"':""});
    if(X1.form)L.push({t:"Sa demande",s:"Les réponses du formulaire",e:"voir ›",ic:"bulle",at:'data-v2df="form"'});
    if(k.telephone||k.email)L.push({t:k.telephone||k.email,s:k.telephone?k.email||"":"",ic:"tel"});
    var ad=[k.adresse,[k.cp,k.ville].filter(Boolean).join(" ")].filter(Boolean).join(" · ");if(ad)L.push({t:k.adresse||k.ville,s:[k.cp,k.ville].filter(Boolean).join(" "),ic:"nav"})}
  else{var E=(X1.D.etapes||[]),ie=E.map(function(x){return x.id}).indexOf(op.etape_id);
    L.push({t:op.etape||"Étape",s:"Où en est la demande · touchez pour la ranger",e:"changer ›",or:1,ic:"horl",at:'data-v2df="et"'});
    if(ie>=0&&E[ie+1])L.push({t:E[ie+1].nom,s:"Étape suivante",ic:"chev"});
    L.push({t:"Devis et factures",s:"Prix pour ce client, documents, envoi",e:"voir ›",ic:"Factures",at:'data-v2df="docs"'});
    if(window.PCDVREG){var RG=PCDVREG.lire();L.push({t:"Conditions du devis",s:"Valable "+PCDVREG.duree(RG.val)+" · "+(+RG.ac?"acompte "+RG.ac+" % à la signature":"sans acompte"),e:"changer ›",ic:"horl",at:'data-v2df="cond"'});
      L.push({t:"Mentions du devis",s:RG.ass||RG.ctr?["Assurance décennale",RG.ass,RG.ctr?"n° "+RG.ctr:""].filter(Boolean).join(" · "):"Assurance décennale à compléter",e:RG.ass||RG.ctr?"changer ›":"compléter ›",or:!(RG.ass||RG.ctr),ic:"Devis",at:'data-v2df="men"'})}}
  var acts="";if(DVT==="cli"&&X1.acts.length)acts='<div class="v2-cd v2-dfa">'+X1.acts.slice(0,4).map(function(a,i){var n=dvfT(a);return '<button type="button" data-v2da="'+i+'">'+ic(/appel/i.test(n)?"tel":/sms/i.test(n)?"bulle":/mail/i.test(n)?"env":"nav",1.5)+"<span>"+esc(/itin/i.test(n)?"Y aller":n)+"</span></button>"}).join("")+"</div>";
  var dispo=Math.max(200,innerHeight-(Math.round(innerHeight*0.04)+128+56+30)-(acts?96:0)),n=L.length,lh=Math.max(52,Math.min(62,Math.floor(dispo/Math.max(1,n))));
  h+=acts+'<div class="v2-cd v2-li v2-dfl" style="--lh:'+lh+'px">'+L.map(dvfLigne).join("")+"</div>";
  return {h:h,X:X1}}
/* 25/12 Cyril « la maquette et l'après n'ont rien à voir » : « Modifier la ligne » du vrai compte redessinée comme la feuille de la maquette
   (Fournitures · nom, Quantité et Prix d'achat en lignes avec − / +, Unité, Travail, Changer de produit, Enlever la ligne / Enregistrer).
   La feuille ne garde rien : chaque appui pousse la valeur dans le vrai champ de vrai.js (#vl-q, #vl-p, #vl-u, #vl-g, #vl-s…)
   ou appuie sur le vrai bouton, donc l'enregistrement reste celui d'avant. */
function lgRe(){var o=d.querySelector(".vov:not([hidden])");return o&&$(".vla",o)?o:null}
function lgSet(id,v){var e=d.getElementById(id);if(!e)return;e.value=v;try{e.dispatchEvent(new Event("input",{bubbles:true}))}catch(_){}}
function lgNb(x){var n=parseFloat(String(x||"").replace(/\s/g,"").replace(",","."));return isFinite(n)?n:0}
function lgFr(n){return String(Math.round(n*100)/100).replace(".",",")}
function lgSug(){var z=d.getElementById("vl-sug");if(!z)return "";return $$(".vsug-i",z).slice(0,6).map(function(b){var sp=$("span",b),sm=sp&&$("small",sp),nm=sp?txt(sp).replace(sm?txt(sm):"","").trim():txt(b);
  return '<button type="button" class="vl-pr" data-v2lsug="'+esc(b.getAttribute("data-vsug"))+'"><span><b>'+esc(nm)+'</b><small>'+esc(sm?txt(sm):"")+" · "+esc(txt($("b",b)))+'</small></span><i>›</i></button>'}).join("")}
function lgRendu(o){var cap=txt(d.getElementById("vl-cap")),nm=(d.getElementById("vl-l")||{}).value||"",mat=/^Mat/i.test(cap),gr=cap.split(" · ").slice(1).join(" · "),
  cli=txt($("#vov-t small",o)),T=txt(d.getElementById("vov-t")).replace(cli,"").trim(),fo=/fournisseur/i.test(T),
  U=$$("[data-vlau]",o),G=$$("[data-vlag]",o),sup=$("[data-vlsup]",o),ok=$("[data-vlok]",o),hasS=!!d.getElementById("vl-s");
  var h='<i class="vl-veil" data-v2lg="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2lg="x" aria-label="Fermer">'+ic("croix",1.8)+'</button>'+
   '<span class="vl-cap">'+esc(["Pré-devis",cli,gr].filter(Boolean).join(" · "))+'</span><b class="vl-t">'+esc((/^Ajouter/i.test(T)?T:(mat?"Fournitures":"Pose")+" · "+(nm||T)))+'</b><span class="vl-s" data-v2lt></span>'+
   '<div class="vl-card"><div class="vl-r"><span class="vl-k">Quantité</span><div class="vl-st"><button type="button" data-v2lg="q-" aria-label="Moins">−</button><label><input type="text" inputmode="decimal" data-v2li="vl-q" aria-label="Quantité"><em data-v2lqu></em></label><button type="button" data-v2lg="q+" aria-label="Plus">+</button></div></div>'+
   '<div class="vl-r"><span class="vl-k">'+(mat?"Prix d’achat":"Prix")+'<small data-v2lpu></small></span><div class="vl-st"><button type="button" data-v2lg="p-" aria-label="Moins">−</button><label><input type="text" inputmode="decimal" data-v2li="vl-p" aria-label="Prix unitaire HT"><em>€</em></label><button type="button" data-v2lg="p+" aria-label="Plus">+</button></div></div></div>'+
   (U.length?'<span class="vl-h">Unité</span><div class="vl-seg" data-v2lsegu>'+U.map(function(b){return '<button type="button" data-v2lu="'+esc(b.getAttribute("data-vlau"))+'">'+esc(txt(b))+"</button>"}).join("")+(d.getElementById("vl-ua")?'<button type="button" data-v2lu="*">autre</button>':"")+'</div><input class="vl-ua" type="text" data-v2li="vl-ua" placeholder="Votre unité" hidden>':"")+
   (G.length?'<span class="vl-h">Travail</span><div class="vl-seg" data-v2lsegg>'+G.map(function(b){var g=b.getAttribute("data-vlag");return '<button type="button" data-v2lgr="'+esc(g)+'">'+esc(g.split(/\s+/)[0])+"</button>"}).join("")+"</div>":"")+
   (hasS&&!fo?'<span class="vl-h">Changer de produit</span><div class="vl-card vl-prod"><label class="vl-q">'+ic("loupe",1.6)+'<input type="search" data-v2li="vl-s" placeholder="Chercher un produit" enterkeyhint="search"></label><div data-v2lsugs></div>'+($("[data-vsugnew]",o)?'<button type="button" class="vl-pr" data-v2lg="new"><span><b>Créer un nouveau produit</b><small>Il rejoint Mes produits</small></span><i>›</i></button>':"")+"</div>":'<div class="vl-fill"></div>')+
   '<div class="vl-ft">'+(sup?'<button type="button" class="vl-b" data-v2lg="sup" data-v2lsup>Enlever la ligne</button>':'<button type="button" class="vl-b" data-v2lg="x">Retour</button>')+(ok?'<button type="button" class="vl-b go" data-v2lg="ok">'+esc(txt(ok)||"Enregistrer")+"</button>":"")+"</div></div>";
  return h}
function lgMaj(L,o){var q=d.getElementById("vl-q"),pp=d.getElementById("vl-p"),u=d.getElementById("vl-u"),g=d.getElementById("vl-g"),f=d.activeElement;
  $$("[data-v2li]",L).forEach(function(i){var r=d.getElementById(i.getAttribute("data-v2li"));if(r&&i!==f&&i.value!==r.value)i.value=r.value});
  var t=$("[data-v2lt]",L),eq=txt(d.getElementById("vl-eq")),tot=txt(d.getElementById("vl-t"));if(t){var s2=eq+(tot?" = "+tot:"");if(t.textContent!==s2)t.textContent=s2}
  var qu=$("[data-v2lqu]",L),qx=txt(d.getElementById("vl-qu"));if(qu&&qu.textContent!==qx)qu.textContent=qx;
  var pu=$("[data-v2lpu]",L),px="HT"+(txt(d.getElementById("vl-pu"))?" "+txt(d.getElementById("vl-pu")):"");if(pu&&pu.textContent!==px)pu.textContent=px;
  var uv=u?u.value:"",std=false;$$("[data-v2lu]",L).forEach(function(b){var on=b.getAttribute("data-v2lu")===uv;if(on)std=true;b.classList.toggle("on",on)});var au=$('[data-v2lu="*"]',L);if(au)au.classList.toggle("on",!std&&!!uv);
  var gv=g?g.value:"";$$("[data-v2lgr]",L).forEach(function(b){b.classList.toggle("on",b.getAttribute("data-v2lgr")===gv)});
  var sg=$("[data-v2lsugs]",L);if(sg){var hs=lgSug();if(sg._h!==hs){sg._h=hs;sg.innerHTML=hs}}
  var sb=$("[data-v2lsup]",L),rs=$("[data-vlsup]",o);if(sb&&rs){var a=rs.classList.contains("arme");sb.classList.toggle("arme",a);var lt=a?"Oui, l’enlever":"Enlever la ligne";if(sb.textContent!==lt)sb.textContent=lt}}
/* 25/12 « Tout le détail » du pré-devis = feuille de la maquette (comme Modifier la ligne) au lieu de la longue page qui défile.
   Tout est lu dans la vraie page de vrai.js (.pdw-l.pdw-pl-on), chaque bouton appuie sur le vrai. Vues : liste, un travail,
   calcul du total, prix pour ce client (4 onglets), vue client, outils, calcul de Cliky. ?v2pd=0 remet l'ancienne page. */
var PDP={v:"",i:0,o:0},PDOFF=/[?&]v2pd=0/.test(location.search);
function pdL(){var L=$(".pdw-l.pdw-pl-on");return L&&L.isConnected?L:null}
function pdBtn(k,lb,cl){return '<button type="button" class="vl-b'+(cl?" "+cl:"")+'" data-v2pd="'+k+'">'+esc(lb)+"</button>"}
function pdRow(k,t,s2,r,ch,mu){var tg=k?"button":"div";return "<"+tg+(k?' type="button" data-v2pd="'+k+'"':"")+' class="vl-r tv-r'+(mu?" pd-mu":"")+'"><span class="vl-k">'+esc(t)+(s2?"<small>"+esc(s2)+"</small>":"")+"</span>"+(r!=null&&r!==""?"<b>"+esc(r)+"</b>":"")+(ch?"<i>›</i>":"")+"</"+tg+">"}
function pdRendu(L){var hd=$(".pdw-pl-h",L),tot=txt($("small",hd)),cli=TVW&&TVW.cli||"";try{var f=PCV.fiche();if(f&&f.d)cli=f.d.client_nom||f.d.nom||cli}catch(_){}
  var nm=$(".pdw-nom b",L.closest(".vpan")||d)||null;if(nm)cli=txt(nm);
  var G=$$("details.vtrv-g",L),v=PDP.v,h="",back=v?'<button type="button" class="pd-bk" data-v2pd="back">'+ic("ret",1.7)+"<span>Tout le détail</span></button>":"";
  var cap=function(x){return '<span class="vl-cap">'+esc(["Pré-devis",cli,x].filter(Boolean).join(" · "))+"</span>"};
  if(!v){var dep=$(".vtrv-d",L),pc=$("details.vpc .vpc-h small",L),cm=$("details.vcomm",L),vc=$("details.vcli",L),su=$("#vsuivi .vsu-plus",L),ck=$$("details.card.vd",L).filter(function(x){return !x.matches(".vcomm,.vsu-plus")})[0],sup=$("[data-vpdsupok]",L)||$("[data-vpdsup]",L);
    h=cap("")+'<b class="vl-t">Tout le détail</b><span class="vl-s">'+esc(tot)+"</span>"+
      '<span class="vl-h">Travaux</span><div class="vl-card tv-card">'+G.map(function(g,i){var sm=$(":scope>summary",g),b=sm&&$(":scope>b",sm),m2=b&&$(".vg-m2",b),pr=sm&&$(":scope>span:not(.vgck)",sm),ckb=sm&&$("[data-vgck]",sm),nv=$$(".vnw",sm).slice(0,2).map(function(x){return txt(x)}).join(" · "),oui=!ckb||ckb.classList.contains("oui"),mi=ckb&&ckb.classList.contains("mix"),non=!oui&&!mi;
        return pdRow("t"+i,slT(b).replace(/\s*·\s*$/,""),non?"Pas compté":mi?"Une partie comptée · "+nv:nv,txt(pr),1,non)}).join("")+"</div>"+
      '<div class="vl-card tv-card">'+(dep?pdRow("",txt($("span",dep)),"",txt($("b",dep))):"")+(cm?pdRow("total","Comment ce total est fait","Matériaux, marge, pose, frais","",1):"")+(pc?pdRow("prix","Prix pour ce client",txt(pc),"",1):"")+(vc?pdRow("client","Voir comme le client","Ce que lit le client","",1):"")+"</div>"+
      '<div class="vl-card tv-card">'+(su?pdRow("outils",txt($("summary",su)).replace(/\s*:.*$/,""),txt($("summary",su)).replace(/^[^:]*:\s*/,""),"",1):"")+(ck?pdRow("cliky",txt($("summary",ck)),"Hypothèses et contrôles","",1):"")+"</div>"+
      '<div class="vl-fill"></div><div class="vl-ft">'+(sup?pdBtn("sup",sup.hasAttribute("data-vpdsupok")?"Oui, supprimer":"Supprimer ce pré-devis",sup.hasAttribute("data-vpdsupok")?"arme":""):"")+pdBtn("x","Fermer","go")+"</div>"}
  else if(v==="t"){var g=G[PDP.i];if(!g){PDP.v="";return pdRendu(L)}var sm=$(":scope>summary",g),b=sm&&$(":scope>b",sm),m2t=b?txt($(".vg-m2",b)):"",ckb=sm&&$("[data-vgck]",sm),et=ckb?(ckb.classList.contains("oui")?"oui":ckb.classList.contains("mix")?"mi":"non"):"",sec="",rows=[];
    [].forEach.call(g.children,function(c){if(c.matches("p.vtrv-k")){rows.push({h:txt(c)})}else if(c.matches(".vck-r")){var inp=$("input",c),bt=$(".vtrv-l",c),sp=bt&&$(":scope>span",bt);rows.push({fg:!!(bt&&bt.classList.contains("fige")),i:inp?inp.getAttribute("data-vlck"):"",on:inp&&inp.checked,t:slT(sp),s:sp?txt($("small",sp)).replace(/\s*·\s*$/,"").replace(/·\s*·/,"·"):"",r:txt(bt&&$(":scope>b",bt))})}});
    var tg=$(".vtot-g",g);
    h=back+cap("Travail")+'<b class="vl-t">'+esc(slT(b).replace(m2t,"").replace(/\s*·\s*$/,""))+'</b><span class="vl-s">'+esc([b&&txt($(".vg-m2",b)).replace(/^·\s*/,""),txt(sm&&$(":scope>span:not(.vgck)",sm))].filter(Boolean).join(" · "))+"</span>"+
      (ckb?'<div class="vl-seg tv-ck"><button type="button" data-v2pd="ck-oui" class="'+(et==="oui"?"on":"")+'">Compté</button><button type="button" data-v2pd="ck-non" class="'+(et==="non"?"on":"")+'">Pas compté</button></div>':"")+(et==="mi"?'<span class="tv-mi">Une partie des lignes seulement est comptée.</span>':"")+
      '<div class="vl-card tv-card pd-lg">'+rows.map(function(r){if(r.h)return '<span class="pd-k">'+esc(r.h)+"</span>";return '<div class="vl-r tv-r pd-l'+(r.on?"":" pd-mu")+'"><button type="button" class="pd-ck'+(r.on?" on":"")+'" data-v2pd="lk:'+esc(r.i)+'" aria-label="Compter cette ligne">'+(r.on?ic("ok",2):"")+'</button><'+(r.fg?'div':'button type="button"')+' class="pd-lb"'+(r.fg?"":' data-v2pd="lg:'+esc(r.i)+'"')+'><span class="vl-k">'+esc(r.t)+"<small>"+esc(r.s)+"</small></span><b>"+esc(r.r)+"</b>"+(r.fg?"":"<i>›</i>")+"</"+(r.fg?"div":"button")+"></div>"}).join("")+
      (tg?pdRow("",txt($("span",tg)),"",txt($("b",tg))):"")+'</div><div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  else if(v==="total"){var cm2=$("details.vcomm",L),sp2=$$(".vtot>span",cm2),bb=$$(".vtot>b",cm2);
    h=back+cap("")+'<b class="vl-t">Comment ce total est fait</b><span class="vl-s">'+esc(tot)+'</span><div class="vl-card tv-card">'+sp2.map(function(x,i){return pdRow("",txt(x),"",txt(bb[i]))}).join("")+'</div><span class="tv-tx">'+esc(txt($(".vst",cm2)))+'</span><div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  else if(v==="prix"){var P2=$("details.vpc",L),G2=[],cur=null;[].forEach.call(P2.children,function(c){if(c.matches("summary"))return;if(c.matches("p.vpc-qq,p.vpc-st")){cur={t:txt($("b",c)||c),s:$("small",c)?txt($("small",c)):"",n:[]};G2.push(cur)}else if(cur)cur.n.push(c)});
    var nomG=function(t){return /remise/i.test(t)?"Remise":/jour/i.test(t)?"Prix / jour":/marge/i.test(t)?"Marge":/tva/i.test(t)?"TVA":/reste/i.test(t)?"Il vous reste":t},o=Math.min(PDP.o||0,G2.length-1),gg=G2[o];
    h=back+cap("")+'<b class="vl-t">Prix pour ce client</b><span class="vl-s">'+esc(txt($(".vpc-h small",P2)))+"</span>"+
      '<div class="vl-seg pd-on4">'+G2.map(function(x,i){return '<button type="button" data-v2pd="po:'+i+'" class="'+(i===o?"on":"")+'">'+esc(nomG(x.t))+"</button>"}).join("")+"</div>";
    if(gg){h+='<span class="vl-h">'+esc(gg.t)+"</span>"+(gg.s?'<span class="tv-tx">'+esc(gg.s)+"</span>":"");var ix=0;
      gg.n.forEach(function(c){if(c.matches(".vpa")){var bs=$$(".vpa-b",c),vv=$(".vpa-v",c);h+='<div class="vl-card pd-st">'+(bs[0]?'<button type="button" class="vl-pm" data-v2pd="pb:'+o+':'+ix+':0" aria-label="Moins">−</button>':"")+'<span class="pd-v"><b>'+esc(txt($("b",vv)))+"</b><small>"+esc(txt($("small",vv)))+"</small></span>"+(bs[1]?'<button type="button" class="vl-pm" data-v2pd="pb:'+o+':'+ix+':1" aria-label="Plus">+</button>':"")+"</div>"}
        else if(c.matches(".vpa-r")){h+='<div class="vl-seg">'+$$(".vpa-q",c).map(function(q,j){return '<button type="button" data-v2pd="pq:'+o+':'+ix+':'+j+'" class="'+(q.classList.contains("on")?"on":"")+'">'+esc(txt(q))+"</button>"}).join("")+"</div>"}
        else if(c.matches("p.vpc-d")){h+='<span class="tv-tx">'+esc(txt(c))+"</span>"}
        else if(c.matches(".vpc-e")){var FJ=$$(".vpc-fj",P2);h+='<div class="vl-card tv-card pd-re">'+$$(".vpc-l,details.vpc-q",c).map(function(l){
          if(l.matches("details.vpc-q")){var bq=$(".vpc-fj",l);return '<div class="vl-r tv-r pd-p"><span class="vl-k">'+esc(txt($("summary span",l)))+"<small>"+esc(slT($("p",l)).replace(/\s*Changer les frais\s*$/,""))+"</small></span></div>"+(bq?'<button type="button" class="vl-r tv-r" data-v2pd="fj:'+FJ.indexOf(bq)+'"><span class="vl-k">'+esc(txt(bq))+"</span><i>›</i></button>":"")}
          var sp=$(":scope>span",l),sm=sp&&$("small",sp),t=sp?[].filter.call(sp.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent}).join("").trim():"",smc=sm?sm.cloneNode(true):null;if(smc)$$("button,.vpc-in",smc).forEach(function(x){x.remove()});
          var vb=$(":scope>b",l),vv=vb?vb.cloneNode(true):null;if(vv)$$("small",vv).forEach(function(x){x.remove()});var vs=vb&&$("small",vb),ins=$$("input[data-vfv]",l),bts=$$(".vpc-fj",l);
          return '<div class="vl-r tv-r pd-rl'+(l.classList.contains("vpc-rt")?" pd-tt":"")+(l.closest(".vpc-fri")?" pd-in":"")+'"><span class="vl-k">'+esc(t)+(smc&&txt(smc)?"<small>"+esc(txt(smc))+"</small>":"")+
            (ins.length||bts.length?'<span class="pd-ac">'+ins.map(function(n){return '<label class="pd-fv"><input type="text" inputmode="decimal" data-v2pdv="'+esc(n.getAttribute("data-vfv"))+'" value="'+esc(n.value)+'" placeholder="0"> €</label>'}).join("")+bts.map(function(x){return '<button type="button" class="pd-fj" data-v2pd="fj:'+FJ.indexOf(x)+'">'+esc(txt(x))+"</button>"}).join("")+"</span>":"")+"</span>"+(vv?"<b>"+esc(txt(vv))+(vs?"<small>"+esc(txt(vs))+"</small>":"")+"</b>":"")+"</div>"}).join("")+"</div>"}
        ix++})}
    h+='<div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  else if(v==="client"){var C=$("details.vcli",L),hh=$(".vcli-h",C);h=back+cap("Ce que lit le client")+'<b class="vl-t">'+esc(txt($("b",hh)))+'</b><span class="vl-s">'+esc(txt($("span",hh)))+'</span><div class="vl-card tv-card">'+$$(".vcli-l",C).map(function(x){return '<div class="vl-r tv-r'+(x.classList.contains("vcli-t")?" pd-tt":"")+'"><span class="vl-k">'+esc(txt($("span",x)))+"</span><b>"+esc(txt($("b",x)))+"</b></div>"}).join("")+'</div><span class="tv-tx">'+esc(txt($(".vst",C)))+'</span><div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  else if(v==="outils"){var S=$("#vsuivi .vsu-plus",L);h=back+cap("")+'<b class="vl-t">Plus d’outils</b><span class="vl-s">'+esc(txt($("summary",S)).replace(/^[^:]*:\s*/,""))+"</span>"+$$(".vsec",S).map(function(c,i){var bt=$("button",c);return '<span class="vl-h">'+esc(txt($("h3",c)))+'</span><div class="vl-card tv-card"><div class="vl-r tv-r pd-p"><span class="vl-k"><small>'+esc(txt($("p",c)))+"</small></span></div>"+(bt?'<button type="button" class="vl-r tv-r" data-v2pd="ob:'+i+'"><span class="vl-k">'+esc(slT(bt)||txt(bt))+"</span><i>›</i></button>":"")+"</div>"}).join("")+'<div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  else if(v==="cliky"){var K=$$("details.card.vd",L).filter(function(x){return !x.matches(".vcomm,.vsu-plus")})[0];h=back+cap("")+'<b class="vl-t">'+esc(txt($("summary",K)))+"</b>"+$$(".vsec",K).map(function(c){return '<span class="vl-h">'+esc(txt($("h3",c)))+'</span><div class="vl-card tv-card">'+$$("li",c).map(function(li){return pdRow("",txt(li),"","")}).join("")+"</div>"}).join("")+'<div class="vl-fill"></div><div class="vl-ft">'+pdBtn("back","Retour","go")+"</div>"}
  return '<i class="vl-veil"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2pd="x" aria-label="Fermer">'+ic("croix",1.8)+"</button>"+h+"</div>"}
function pdVeille(){var L=PDOFF?null:pdL(),W=$(".v2-pdw",V),lg=$(".v2-lgw:not(.v2-tvw):not(.v2-fmw):not(.v2-pdw)",V),lgOn=lg&&!lg.hidden;
  if(!L||lgOn||$("#xsheet.on")){if(W&&!W.hidden){W.hidden=true;W._h=""}R.classList.remove("v2-pdo");if(!$(".pdw-ov"))PDP={v:"",i:0,o:0};return}
  if(!W){W=d.createElement("div");W.className="v2-lgw v2-pdw";V.appendChild(W);
    W.addEventListener("click",function(e){var b=e.target.closest("[data-v2pd]"),L2=pdL();if(!b||!L2)return;vibre();var k=b.getAttribute("data-v2pd"),m;
      if(k==="x"){PDP={v:"",i:0,o:0};var px=$("[data-pdw=plein-x]",L2);if(px)px.click()}
      else if(k==="back"){PDP.v=""}
      else if(k==="total"||k==="prix"||k==="client"||k==="outils"||k==="cliky"){PDP.v=k;PDP.o=0}
      else if((m=/^t(\d+)$/.exec(k))){PDP.v="t";PDP.i=+m[1]}
      else if(k==="ck-oui"||k==="ck-non"){var g=$$("details.vtrv-g",L2)[PDP.i],ck=g&&$(":scope>summary [data-vgck]",g);if(ck){var on=ck.classList.contains("oui");if((k==="ck-oui")!==on)ck.click();if(k==="ck-oui")setTimeout(function(){var g2=$$("details.vtrv-g",pdL()||d)[PDP.i],c2=g2&&$(":scope>summary [data-vgck]",g2);if(c2&&!c2.classList.contains("oui"))c2.click();pdVeille()},60)}}
      else if((m=/^lk:(.+)$/.exec(k))){var ip=$('input[data-vlck="'+m[1]+'"]',L2);if(ip)ip.click()}
      else if((m=/^lg:(.+)$/.exec(k))){var ip2=$('input[data-vlck="'+m[1]+'"]',L2),bt=ip2&&ip2.closest(".vck-r");bt=bt&&$(".vtrv-l",bt);if(bt)bt.click()}
      else if((m=/^po:(\d+)$/.exec(k))){PDP.o=+m[1]}
      else if((m=/^p([bq]):(\d+):(\d+):(\d+)$/.exec(k))){var P2=$("details.vpc",L2),G2=[],cur=null;[].forEach.call(P2.children,function(c){if(c.matches("summary"))return;if(c.matches("p.vpc-qq,p.vpc-st")){cur=[];G2.push(cur)}else if(cur)cur.push(c)});var c3=G2[+m[2]]&&G2[+m[2]][+m[3]],q=c3&&$$(m[1]==="b"?".vpa-b":".vpa-q",c3)[+m[4]];if(q)q.click()}
      else if((m=/^ob:(\d+)$/.exec(k))){var S=$("#vsuivi .vsu-plus",L2),sc=S&&$$(".vsec",S)[+m[1]],bb=sc&&$("button",sc);if(bb)bb.click()}
      else if((m=/^fj:(\d+)$/.exec(k))){var fj=$$("details.vpc .vpc-fj",L2)[+m[1]];if(fj)fj.click()}
      else if(k==="sup"){var sp=$("[data-vpdsupok]",L2)||$("[data-vpdsup]",L2);if(sp)sp.click()}
      W._h="";[30,150,400].forEach(function(ms){setTimeout(veille,ms)});pdVeille()})}
  if(!W._in){W._in=1;W.addEventListener("change",function(e){var i=e.target.closest("[data-v2pdv]"),L2=pdL();if(!i||!L2)return;var r=$('input[data-vfv="'+i.getAttribute("data-v2pdv")+'"]',L2);if(!r)return;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(r,i.value);["input","change"].forEach(function(t){try{r.dispatchEvent(new Event(t,{bubbles:true}))}catch(_){}});W._h="";[60,300].forEach(function(ms){setTimeout(veille,ms)})})}
  if(W.contains(d.activeElement)&&d.activeElement.matches("input"))return;
  var h=pdRendu(L);if(W._h!==h){W._h=h;W.innerHTML=h}W.hidden=false;R.classList.add("v2-pdo")}
/* 25/12 confirmations « Supprimer … ? » (pré-devis, client…) en feuille de la maquette (choix du coordinateur).
   Lu dans la vraie fenêtre (.cl-sup-p : cartes Ce qui part / Ce qui reste…) ; les 2 boutons appuient sur les vrais. */
function cfSrc(){var o=$$(".vov:not([hidden])").filter(function(v){return v.getClientRects().length&&$("#vov-b .cl-sup-p",v)}).pop();if(o)return {w:o,b:$("#vov-b",o),t:$("#vov-t",o),f:$("#vov-f",o)};
  var xs=$("#xsheet.on");if(xs&&$("#x-in .cl-sup-p",xs))return {w:xs,b:d.getElementById("x-in"),t:d.getElementById("x-t"),s:d.getElementById("x-s"),f:d.getElementById("x-foot")};return null}
function cfVeille(){var S=cfSrc(),W=$(".v2-cfw",V);
  $$(".v2-cfs").forEach(function(x){if(!S||x!==S.w)x.classList.remove("v2-cfs")});
  if(!S){if(W&&!W.hidden){W.hidden=true;W._h=""}R.classList.remove("v2-cfo");return}
  if(!W){W=d.createElement("div");W.className="v2-lgw v2-cfw";V.appendChild(W);
    W.addEventListener("click",function(e){var b=e.target.closest("[data-v2cf]"),S2=cfSrc();if(!b||!S2)return;vibre();var FB=$$("button",S2.f).filter(function(x){return !x.hidden}),k=b.getAttribute("data-v2cf");
      var q=k==="x"?(FB.filter(function(x){return !x.classList.contains("cl-sup-go")})[0]||$("#x-close")):FB[+k];if(q)q.click();[60,300,800].forEach(function(ms){setTimeout(veille,ms)})})}
  S.w.classList.add("v2-cfs");
  var tc=S.t?S.t.cloneNode(true):null,sm=tc&&$("small",tc),sub=S.s?txt(S.s):sm?txt(sm):"";if(sm)sm.remove();var ti=tc?txt(tc):"";
  var cap=(PG.filter(function(x){return x[0]===courant()})[0]||[])[1]||"";
  var FB=$$("button",S.f).filter(function(x){return !x.hidden});
  var h='<i class="vl-veil" data-v2cf="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2cf="x" aria-label="Fermer">'+ic("croix",1.8)+"</button>"+
    '<span class="vl-cap">'+esc([cap,"Supprimer"].filter(Boolean).join(" · "))+'</span><b class="vl-t">'+esc(ti)+'</b><span class="vl-s">'+esc(sub)+"</span>"+
    $$(".cl-sup-c",S.b).map(function(c){return '<div class="vl-card tv-card"><div class="vl-r tv-r cf-r"><span class="vl-k">'+esc(txt($("b",c)))+"<small>"+esc(txt($("p",c)))+"</small></span></div></div>"}).join("")+
    $$(".cl-sup-def,.cl-sup-p>p",S.b).filter(function(x,i,a){return a.indexOf(x)===i}).map(function(x){return '<span class="tv-tx">'+esc(txt(x))+"</span>"}).join("")+
    '<div class="vl-fill"></div><div class="vl-ft">'+FB.slice(0,2).map(function(b,i){var go=b.classList.contains("cl-sup-go");return '<button type="button" class="vl-b'+(go?" arme":"")+'" data-v2cf="'+i+'"'+(b.disabled?" disabled":"")+">"+esc(txt(b))+"</button>"}).join("")+"</div></div>";
  if(W._h!==h){W._h=h;W.innerHTML=h}W.hidden=false;R.classList.add("v2-cfo")}
function lgVeille(){var o=lgRe(),L=$(".v2-lgw",V);
  if(!o){if(L&&!L.hidden){L.hidden=true;L._k=""}return}
  if(!L){L=d.createElement("div");L.className="v2-lgw";V.appendChild(L);
    L.addEventListener("click",function(e){var b=e.target.closest("[data-v2lg],[data-v2lu],[data-v2lgr],[data-v2lsug]"),o2=lgRe();if(!b||!o2)return;vibre();
      if(b.hasAttribute("data-v2lsug")){var sx=$('[data-vsug="'+b.getAttribute("data-v2lsug")+'"]',o2);if(sx)sx.click()}
      else if(b.hasAttribute("data-v2lu")){var uu=b.getAttribute("data-v2lu"),ua=$(".vl-ua",L);if(uu==="*"){if(ua){ua.hidden=false;try{ua.focus()}catch(_){}}}else{if(ua)ua.hidden=true;var rb=$('[data-vlau="'+uu+'"]',o2);if(rb)rb.click()}}
      else if(b.hasAttribute("data-v2lgr")){var rg=$$("[data-vlag]",o2).filter(function(x){return x.getAttribute("data-vlag")===b.getAttribute("data-v2lgr")})[0];if(rg)rg.click()}
      else{var k=b.getAttribute("data-v2lg");
        if(k==="x"){var rt=$("#vov-f [data-vretour]",o2)||$("[data-vretour]",o2);if(rt)rt.click()}
        else if(k==="ok"){var ok=$("[data-vlok]",o2);if(ok)ok.click()}
        else if(k==="sup"){var sp=$("[data-vlsup]",o2);if(sp)sp.click()}
        else if(k==="new"){var nw=$("[data-vsugnew]",o2);if(nw)nw.click()}
        else if(k==="q-"||k==="q+"){var qb=$('[data-vlaq="'+(k==="q-"?"-1":"1")+'"]',o2);if(qb)qb.click()}
        else if(k==="p-"||k==="p+"){var pr=d.getElementById("vl-p");if(pr){var v=lgNb(pr.value),st=v<10?.1:v<100?1:5;lgSet("vl-p",lgFr(Math.max(0,v+(k==="p-"?-st:st))))}}}
      [30,120,300].forEach(function(ms){setTimeout(veille,ms)})});
    L.addEventListener("input",function(e){var i=e.target.closest("[data-v2li]");if(!i)return;lgSet(i.getAttribute("data-v2li"),i.value);setTimeout(veille,30)})}
  var k=(($("[data-vlok]",o)||$("[data-vretour]",o)||{}).outerHTML||"")+"|"+txt(d.getElementById("vov-t"))+"|"+$$("[data-vlag]",o).length;
  if(L._k!==k){L._k=k;L.innerHTML=lgRendu(o)}L.hidden=false;lgMaj(L,o)}
/* 25/12 écran 28 : toucher un travail = la feuille « Travail » de la maquette (au lieu de l'ancienne grande page du pré-devis).
   Tout est lu dans les vrais travaux de vrai.js (details.vtrv-g) ; Compté / Pas compté = la vraie case [data-vgck] ;
   TVA de ce travail = PCV.tvaG (même réglage que la TVA par travail du résumé) ; Fourniture / Pose ouvrent l'onglet. */
var TVW=null;
function tvG(pn){return pn?$$("details.vtrv-g",pn).map(function(dt){var sm=$(":scope>summary",dt),b=sm&&$(":scope>b",sm),m2=b&&$(".vg-m2",b),ck=sm&&$("[data-vgck]",sm),pr=sm&&$(":scope>span:not(.vgck)",sm),it=sm&&$(":scope>i",sm),bar=sm&&$(".vbar",sm);
  var P=it?it.innerHTML.split(/<br\s*\/?>/i).map(function(h){var x=d.createElement("i");x.innerHTML=h;return txt(x)}):[],p0=P[0]||"",p1=P[1]||"",nm=b?txt(b).replace(m2?txt(m2):"","").trim():"";
  var fo=(/Fourniture\s+([\d\s ,.]+€(?:\s?HT)?)/.exec(p0)||[])[1]||"",po=(/Pose\s+([\d\s ,.]+€(?:\s?HT)?)/.exec(p0)||[])[1]||"",mg=(/marge\s+([^·]+)/.exec(p1)||[])[1]||"",jr=(/environ\s+([^·]+)/.exec(p1)||[])[1]||"",pm=(/([\d ,.]+€\s?HT\/m[²l])/.exec(p1)||[])[1]||"";
  var w=bar?(/--w:\s*([\d.,]+)%/.exec(bar.getAttribute("style")||"")||[])[1]:null;
  return {g:ck?ck.getAttribute("data-vgck"):nm,nom:nm,m2:m2?txt(m2).replace(/^\s*·\s*/,""):"",v:pr?txt(pr):"",fo:fo.trim(),po:po.trim(),mg:mg.trim(),jr:jr.trim(),pm:pm.trim(),w:w,
    et:ck?(ck.classList.contains("oui")?"oui":ck.classList.contains("non")?"non":"mi"):"oui",nM:$$('[data-vlck^="materiaux|"]',dt).length,nP:$$('[data-vlck^="main_oeuvre|"]',dt).length,ck:ck}}):[]}
var TVTX={20:"20 % : taux normal, construction neuve.",10:"10 % : rénovation d’un logement de plus de 2 ans.",5.5:"5,5 % : travaux d’économie d’énergie.",0:"Sans TVA : TVA non applicable (art. 293 B du CGI)."};
function tvRendu(t){var tv=null;try{tv=PCV.tva(t.g)}catch(_){}var pl=function(n,a,b2){return n+" "+(n>1?b2:a)};
  var cl="";var o=dvfOv(),cx=o&&$$(".vcli-l",o).filter(function(x){return txt($("span",x))===t.nom})[0];if(cx)cl=t.nom+" · "+(t.m2?t.m2+" · ":"")+txt($("b",cx))+" HT";
  return '<i class="vl-veil" data-v2tw="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2tw="x" aria-label="Fermer">'+ic("croix",1.8)+'</button>'+
   '<span class="vl-cap">'+esc([TVW.dv,TVW.cli,"Travail"].filter(Boolean).join(" · "))+'</span><b class="vl-t">'+esc(t.nom)+'</b><span class="vl-s">'+esc([t.m2,t.v+" HT"].filter(Boolean).join(" · "))+'</span>'+
   '<div class="vl-seg tv-ck"><button type="button" data-v2tw="oui" class="'+(t.et==="oui"?"on":"")+'">Compté</button><button type="button" data-v2tw="non" class="'+(t.et==="non"?"on":"")+'">Pas compté</button></div>'+
   (t.et==="mi"?'<span class="tv-mi">Une partie des lignes seulement est comptée.</span>':"")+
   '<div class="vl-card tv-card">'+
    '<button type="button" class="vl-r tv-r" data-v2tw="mat"><span class="vl-k">Fourniture<small>'+esc([t.nM?pl(t.nM,"matériau","matériaux"):"",].filter(Boolean).join(" · ")||"Aucun matériau")+'</small></span><b>'+esc(t.fo||"—")+'</b><i>›</i></button>'+
    '<button type="button" class="vl-r tv-r" data-v2tw="pose"><span class="vl-k">Pose<small>'+esc([t.jr,t.pm].filter(Boolean).join(" · ")||"Pas de pose")+'</small></span><b>'+esc(t.po||"—")+'</b><i>›</i></button>'+
    (t.w!=null?'<div class="vl-r tv-r"><span class="vl-k">Part du total<small>'+esc(t.mg?"marge "+t.mg:"")+'</small></span><b>'+esc(String(Math.round(parseFloat(String(t.w).replace(",","."))))+" %")+'</b></div>':"")+
    (cl?'<div class="vl-r tv-r"><span class="vl-k">Ce que lit le client<small class="tv-cl">'+esc(cl)+'</small></span></div>':"")+
   '</div>'+
   '<span class="vl-h">TVA de ce travail</span><div class="vl-seg">'+[20,10,5.5,0].map(function(n){return '<button type="button" data-v2tv="'+n+'" class="'+(tv===n?"on":"")+'">'+(n?String(n).replace(".",",")+" %":"0 %")+"</button>"}).join("")+'</div>'+
   '<span class="tv-tx">'+esc(TVTX[tv]||"")+'</span><div class="vl-fill"></div>'+
   '<div class="vl-ft"><button type="button" class="vl-b" data-v2tw="plein">Tout le détail</button><button type="button" class="vl-b go" data-v2tw="x">Enregistrer</button></div></div>'}
function tvVeille(){var L=$(".v2-tvw",V);
  var o=dvfOv(),ok=TVW&&o&&R.classList.contains("v2-dvf"),pn=ok&&$('[data-vpan="devis"]',o),t=pn&&tvG(pn)[TVW.i];
  if(!t){TVW=null;if(L&&!L.hidden){L.hidden=true;L._h=""}R.classList.remove("v2-tvo");return}
  if(!L){L=d.createElement("div");L.className="v2-lgw v2-tvw";V.appendChild(L);
    L.addEventListener("click",function(e){var b=e.target.closest("[data-v2tw],[data-v2tv]"),o2=dvfOv();if(!b||!TVW||!o2)return;vibre();
      var pn2=$('[data-vpan="devis"]',o2),t2=pn2&&tvG(pn2)[TVW.i];if(!t2)return;
      if(b.hasAttribute("data-v2tv")){try{PCV.tvaG(t2.g,+b.getAttribute("data-v2tv"))}catch(_){}}
      else{var k=b.getAttribute("data-v2tw");
        if(k==="x"){TVW=null}
        else if(k==="oui"||k==="non"){if(t2.ck&&t2.et!==k){t2.ck.click();if(k==="oui"){var t3=tvG(pn2)[TVW.i];if(t3&&t3.et!=="oui"&&t3.ck)t3.ck.click()}}}
        else if(k==="mat"||k==="pose"){TVW=null;DVT=k;ssS("pc-v2-dvt",DVT)}
        else if(k==="plein"){TVW=null;var pb=$('[data-pdw="plein"]',pn2);if(pb)pb.click()}}
      [30,150,400].forEach(function(ms){setTimeout(veille,ms)});tvVeille()})}
  var h=tvRendu(t);if(L._h!==h){L._h=h;L.innerHTML=h}L.hidden=false;R.classList.add("v2-tvo")}
/* 25/12 écran 29 : les fenêtres de saisie (Nouveau client, et toutes les fenêtres de l'ancien Espace faites de champs)
   prennent la feuille de la maquette : petite ligne en capitales, titre, phrase, champs en lignes dans une carte blanche,
   choix en barre, puis les 2 boutons. La feuille ne garde rien : chaque lettre va dans le vrai champ (même id, mêmes contrôles),
   chaque choix et chaque bouton appuie sur le vrai. Une fenêtre qui contient autre chose (liste, dessin…) reste comme avant. */
var FMB=null;
function fmCh(x){return x.getClientRects().length||(x.closest(".cf-pgx")&&!x.closest("[hidden]"))}
function fmBlocs(){var xi=d.getElementById("x-in");if(!xi)return null;if(MCret&&$(".mt-t,.mm-g,[data-mm]",xi))return null;var B=[],ok=true,nIn=0,nR=0,nIt=0;
  /* 26/12 soir : derniers écrans encore à l'ancien style (facture reçue, commandes fournisseur, Pour votre comptable, Planning › Équipe) = même feuille */
  var EX=!!MCret||!!$(":scope>.cf-ou,:scope>.cf-form .cm-it,:scope>.card>.kv,:scope>.dp-cfm,:scope>.eq-choix",xi);
  var vis=function(e){return !e.hidden&&(e.getClientRects().length||e.closest(".cf-pgx"))};
  var direct=function(e,sel){return $$(":scope>"+sel,e)[0]};
  var cellDe=function(e){var t=e.tagName;
    if(EX&&t==="BUTTON"&&e.classList.contains("eq-o")){var av=$(".eq-av",e);return {k:"ck",el:e,b:txt($(".tx>b",e))||txt(e),s:txt($(".tx>small",e)),av:av?txt(av):""}}
    if(EX&&t==="LABEL"){var cx=$("input[type=checkbox]",e);if(cx&&!$("input:not([type=checkbox]),select,textarea",e)){var cb=$(".tx>b",e)||direct(e,"b"),cs=$(".tx>small",e)||direct(e,"small");nIn++;return {k:"ck",el:cx,x:cx,b:cb?txt(cb):txt(e),s:cs?txt(cs):""}}}
    if(t==="LABEL"){var f=$("input,select,textarea",e);if(!f)return null;
      if(f.type==="file"){return {k:"file",x:f,lb:e,n:e.querySelector("[id$=-n]")||direct(e,"b")}}
      if(f.type==="checkbox"||f.type==="radio"){ok=false;return null}
      var pre=$$(":scope>small,:scope>span",e).filter(function(z){return (z.compareDocumentPosition(f)&4)&&!z.contains(f)})[0],post=$$("i,span,small",e).filter(function(z){return (f.compareDocumentPosition(z)&4)&&!z.contains(f)&&txt(z).length<8})[0];nIn++;return {k:"in",x:f,lab:pre?txt(pre):([].filter.call(e.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent.trim()}).join(" ").trim()||f.getAttribute("aria-label")||f.placeholder||""),u:post?txt(post):""}}
    if(t==="BUTTON"&&!e.hasAttribute("role")&&!e.hasAttribute("aria-pressed")){var bb=direct(e,"b")||(MCret&&$(":scope>.tx>b",e)),sm2=direct(e,"small")||(MCret&&$(":scope>.tx>small",e))||direct(e,"span:not(.rs-i):not(.pr-ii)");var lab=bb&&sm2?txt(sm2):"",val=bb?txt(bb):txt(e);if(!val&&!lab)return "skip";
      if(lab.length>18)return {k:"btn",el:e,lab:val,sub:lab,val:"",al:e.classList.contains("al")};return {k:"btn",el:e,lab:lab||val,val:lab?val:"",al:e.classList.contains("al")}}
    return null};
  var segDe=function(e){var R=$$(":scope>button",e).filter(function(b){return b.hasAttribute("aria-pressed")||b.getAttribute("role")==="tab"||b.getAttribute("role")==="radio"||b.hasAttribute("aria-checked")});
    if(R.length<2||R.length!==$$(":scope>button",e).length)return null;return {k:"seg",R:R,wrap:R.length>4}};
  var walk=function(e,dp){if(!ok||!vis(e)&&!e.matches(".cl-err,[id$=-err]"))return;if(e.classList.contains("iv-pg"))return;
    if(e.matches(".cl-err,#cf-err,[id$=-err]")){B.push({k:"err",el:e});return}
    /* 26/12 réglages ouverts depuis Mon compte : bouton d'action du corps (Enregistrer) = bouton du pied ; paragraphe à mots en gras = tout son texte */
    if(EX&&e.classList.contains("cf-ou")){var os=direct(e,"small"),ob=direct(e,"b");if(os)B.push({k:"h",t:txt(os)});if(ob)B.push({k:"p",t:txt(ob),f:1});return}
    if(EX&&e.classList.contains("kv")){var KV=$$(":scope>*",e);for(var ki=0;ki+1<KV.length;ki+=2)B.push({k:"it",b:txt(KV[ki]),e:txt(KV[ki+1]),kv:1});return}
    if(EX&&e.classList.contains("cm-add")){var CI=$$(":scope>input",e).map(function(f){nIn++;return {k:"in",x:f,lab:f.placeholder||"",u:""}}),ab=$(":scope>button",e);if(CI.length){B.push({k:"row",row:CI});nR++}if(ab){B.push({k:"row",row:[{k:"btn",el:ab,lab:ab.getAttribute("aria-label")||"Ajouter",val:"",plus:1}]});nR++}return}
    if(EX&&!MCret&&(e.classList.contains("it")||e.classList.contains("cf-li"))&&!$("button,input",e)){if(++nIt<=8){var jb=$(".tx>b",e),js=$(".tx>small",e),jp=$(".pill,.cf-m",e);B.push({k:"it",b:jb?txt(jb):txt(e),s:js?txt(js):"",e:jp?txt(jp):"",w:!!(jp&&jp.classList.contains("warn"))})}return}
    if(EX&&e.tagName==="BUTTON"&&e.classList.contains("btn")){B.push({k:"act",el:e});return}
    if(EX&&e.tagName==="H3"){B.push({k:"h",t:txt(e)});return}
    if(EX&&!MCret&&e.tagName==="B"&&!e.children.length&&e.parentElement!==xi){var hb=txt(e);if(hb)B.push({k:"h",t:hb});return}
    if(MCret&&e.classList.contains("it")&&!$("button,input",e)){if(++nIt<=5){var ib=$(".tx>b",e),is=$(".tx>small",e),ie=$(".rg-etat",e);B.push({k:"it",b:ib?txt(ib):txt(e),s:is?txt(is):"",e:ie?txt(ie):""})}return}
    if(MCret&&e.tagName==="LI"){var tl=txt(e);if(tl)B.push({k:"p",t:"• "+tl});return}
    if(EX&&e.tagName==="P"&&!$("button,input",e)){var tp=txt(e);if(tp)B.push({k:"p",t:tp});return}
    var c=cellDe(e);if(c==="skip")return;if(c){B.push({k:"row",row:[c]});nR++;return}
    var sg=segDe(e);if(sg){B.push(sg);return}
    if(/^(P|SMALL)$/.test(e.tagName)&&!e.children.length){var tx=txt(e);if(tx)B.push({k:"p",t:tx});return}
    var K=$$(":scope>*",e).filter(function(k){return vis(k)||k.matches(".cl-err,[id$=-err]")});
    if(!K.length){var t2=txt(e);if(t2&&!$("button,input",e))B.push({k:"p",t:t2});return}
    if(!$("input,select,textarea,button",e)&&EX&&dp<4&&K.every(function(k){return /^(P|H3|DIV|SMALL|UL|LI|B|SPAN)$/.test(k.tagName)})){K.forEach(function(k){walk(k,dp+1)});return}
    if(!$("input,select,textarea,button",e)){var own=[].filter.call(e.childNodes,function(n){return n.nodeType===3}).map(function(n){return n.textContent.trim()}).join(" ").trim();if(own)B.push({k:"p",t:own.length>140?own.slice(0,137)+"…":own});return}
    var C=K.map(cellDe);if(K.length>1&&C.every(function(x){return x})){var row=C.filter(function(x){return x!=="skip"});if(row.length&&row.every(function(x){return x.k==="in"})){B.push({k:"row",row:row});nR++}else row.forEach(function(x){B.push({k:"row",row:[x]});nR++});return}
    if(dp>4){ok=false;return}
    K.forEach(function(k){walk(k,dp+1)})};
  $$(":scope>*",xi).forEach(function(k){walk(k,0)});
  return ok&&(nIn||EX&&B.length)&&(nR<=9||EX&&!MCret&&nR<=14)?B:null}
function fmOk(){if(!xOn()||hpOk()||ficheVue()||R.classList.contains("v2-mcl"))return false;if($(".sheet.on:not(#xsheet),.pcov:not([hidden])"))return false;if(typeof fxOk==="function"&&fxOk())return false;return fmBlocs()}
function fmRendu(B){var EXR=!!MCret||B.some(function(b){return b.k==="it"||b.k==="h"||b.row&&b.row.some(function(c){return c.k==="ck"})}),xs=d.getElementById("x-s"),cv=courant(),cap=((PG.filter(function(p){return p[0]===cv})[0]||[])[1])||"";
  var h='<i class="vl-veil" data-v2fm="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2fm="x" aria-label="Fermer">'+ic("croix",1.8)+'</button>'+
   '<span class="vl-cap">'+esc(cap||xTitre())+'</span><b class="vl-t">'+esc(xTitre())+'</b>'+(xs&&txt(xs)?'<span class="vl-s">'+esc(txt(xs))+"</span>":'<span class="vl-s"></span>')+'<div class="fm-z">',card=[],n=0,fl=function(){if(card.length){h+='<div class="vl-card fm-card">'+card.join("")+"</div>";card=[]}};
  B.forEach(function(b,bi){
    if(b.k==="seg"){fl();var lg=b.R.some(function(r){return (txt($("b",r))||txt(r)).length>16});h+='<div class="vl-seg fm-seg'+(b.wrap||lg?' fm-wr':'')+'">'+b.R.map(function(r,ri){return '<button type="button" data-v2fs="'+bi+'|'+ri+'">'+esc(txt($("b",r))||txt(r))+"</button>"}).join("")+"</div>"}
    else if(b.k==="row"){card.push('<div class="fm-r">'+b.row.map(function(c,ci){if(c.k==="ck")return '<button type="button" class="fm-f fm-ck" data-v2fk="'+bi+'|'+ci+'">'+(c.av?'<span class="fm-av">'+esc(c.av)+'</span>':"")+'<span class="fm-bl">'+esc(c.b)+(c.s?'<small data-v2fc="'+bi+'|'+ci+'">'+esc(c.s)+'</small>':"")+'</span><i class="fm-ok">'+ic("coche",2)+'</i></button>';if(c.k==="btn"&&c.plus)return '<button type="button" class="fm-f fm-bt fm-pl" data-v2fk="'+bi+'|'+ci+'">'+ic("plus",1.7)+'<span class="fm-bl">'+esc(c.lab)+'</span></button>';if(c.k==="btn")return '<button type="button" class="fm-f fm-bt" data-v2fk="'+bi+'|'+ci+'"><span class="fm-bl'+(c.sub?'':' fm-b2')+'">'+esc(c.lab)+(c.sub?'<small>'+esc(c.sub)+'</small>':'')+'</span>'+(c.val?'<b class="'+(c.al?"rg":"")+'" data-v2fv="'+bi+'|'+ci+'">'+esc(c.val)+'</b>':"")+'<i>›</i></button>';if(c.k==="file")return '<button type="button" class="fm-f" data-v2ff="'+bi+'|'+ci+'">'+ic("plus",1.6)+'<span data-v2fn="'+bi+'|'+ci+'"></span></button>';var x=c.x,ta=x.tagName==="TEXTAREA",se=x.tagName==="SELECT";
      var at=' data-v2fi="'+bi+'|'+ci+'" aria-label="'+esc(c.lab)+'" placeholder="'+esc(c.lab||x.placeholder||"")+'"';
      if(se)return '<label class="fm-c"><small>'+esc(c.lab)+'</small><select'+at+'>'+$$("option",x).map(function(o,oi){return '<option value="'+esc(o.value)+'">'+esc(txt(o))+"</option>"}).join("")+"</select></label>";
      return '<label class="fm-c">'+(ta?'<textarea rows="2"'+at+'></textarea>':'<input type="'+esc(x.type==="password"?"password":x.type==="email"?"email":x.type==="tel"?"tel":x.type==="date"?"date":"text")+'"'+(x.getAttribute("inputmode")?' inputmode="'+esc(x.getAttribute("inputmode"))+'"':"")+(x.getAttribute("autocapitalize")?' autocapitalize="'+esc(x.getAttribute("autocapitalize"))+'"':"")+' autocomplete="off"'+at+">")+(c.u?'<em class="fm-u">'+esc(c.u)+'</em>':"")+"</label>"}).join("")+"</div>")}
    else if(b.k==="p"){fl();h+='<span class="tv-tx fm-p'+(b.f?" fm-pf":"")+'">'+esc(b.t)+"</span>"}
    else if(b.k==="h"){fl();h+='<span class="vl-h">'+esc(b.t)+"</span>"}
    else if(b.k==="it"){card.push('<div class="fm-r"><div class="fm-f fm-it"><span class="fm-bl">'+esc(b.b)+(b.s?"<small>"+esc(b.s)+"</small>":"")+"</span>"+(b.e?'<b'+(b.w?' class="rg"':"")+">"+esc(b.e)+"</b>":"")+"</div></div>")}
    else if(b.k==="err"){fl();h+='<span class="fm-err" data-v2fe hidden></span>'}});
  fl();h+='</div><div class="vl-fill"></div>';
  var F=$$("#x-foot button").filter(function(b){return b.getClientRects().length}),AC=B.map(function(b,i){return b.k==="act"&&fmCh(b.el)?i:-1}).filter(function(i){return i>=0});
  if(AC.length){h+='<div class="vl-ft">'+(F.length?'<button type="button" class="vl-b" data-v2fb="'+(F.length-1)+'">'+esc(txt(F[F.length-1]))+"</button>":'<button type="button" class="vl-b" data-v2fm="x">Fermer</button>')+AC.slice(0,1).map(function(i){return '<button type="button" class="vl-b go" data-v2fx="'+i+'">'+esc(txt(B[i].el))+"</button>"}).join("")+"</div></div>";return h}
  if(!F.length&&EXR){h+='<div class="vl-ft"><button type="button" class="vl-b go" data-v2fm="x">Fermer</button></div></div>';return h}
  h+='<div class="vl-ft">'+F.slice(-2).map(function(b,i,a){return '<button type="button" class="vl-b'+(b.classList.contains("go")||i===a.length-1?" go":"")+'" data-v2fb="'+(F.length-a.length+i)+'">'+esc(txt(b))+"</button>"}).join("")+"</div></div>";
  return h}
function fmMaj(L,B){var f=d.activeElement;
  $$(".fm-ck[data-v2fk]",L).forEach(function(b){var k=b.getAttribute("data-v2fk").split("|"),c=B[+k[0]]&&B[+k[0]].row&&B[+k[0]].row[+k[1]];if(!c)return;var on=c.x?!!c.x.checked:c.el.classList.contains("on");b.classList.toggle("on",on);
    var sm=$("[data-v2fc]",b),st=c.x?"":txt($(".tx>small",c.el));if(sm&&st&&sm.textContent!==st)sm.textContent=st});
  $$("[data-v2fi]",L).forEach(function(i){var k=i.getAttribute("data-v2fi").split("|"),c=B[+k[0]]&&B[+k[0]].row&&B[+k[0]].row[+k[1]];if(c&&i!==f&&i.value!==c.x.value)i.value=c.x.value});
  $$("[data-v2fs]",L).forEach(function(b){var k=b.getAttribute("data-v2fs").split("|"),r=B[+k[0]]&&B[+k[0]].R&&B[+k[0]].R[+k[1]];if(r){var on=r.getAttribute("aria-checked")==="true"||r.getAttribute("aria-pressed")==="true"||r.getAttribute("aria-selected")==="true"||r.classList.contains("on");b.classList.toggle("on",on)}});
  $$("[data-v2fv]",L).forEach(function(v){var k=v.getAttribute("data-v2fv").split("|"),c=B[+k[0]]&&B[+k[0]].row&&B[+k[0]].row[+k[1]];if(c&&c.k==="btn"){var bb=$(":scope>b",c.el),t=bb?txt(bb):"";if(v.textContent!==t)v.textContent=t;v.classList.toggle("rg",c.el.classList.contains("al"))}});
  $$("[data-v2fn]",L).forEach(function(sp){var k=sp.getAttribute("data-v2fn").split("|"),c=B[+k[0]].row[+k[1]],t=c.n?txt(c.n):"Ajouter un fichier";if(sp.textContent!==t)sp.textContent=t});
  var e=$("[data-v2fe]",L),re=B.filter(function(b){return b.k==="err"})[0];if(e&&re){var t=re.el.hidden?"":txt(re.el);if(e.textContent!==t)e.textContent=t;e.hidden=!t}
  $$("[data-v2fb]",L).forEach(function(b){var r=$$("#x-foot button").filter(function(x){return x.getClientRects().length})[+b.getAttribute("data-v2fb")];if(r){b.disabled=!!r.disabled;var t=txt(r);if(b.textContent!==t)b.textContent=t}})}
function fmVeille(){var B=fmOk(),L=$(".v2-fmw",V);
  if(!B){FMB=null;if(L&&!L.hidden){L.hidden=true;L._k=""}if(R.classList.contains("v2-fmo"))R.classList.remove("v2-fmo");return}
  if(!L){L=d.createElement("div");L.className="v2-lgw v2-fmw";V.appendChild(L);
    L.addEventListener("click",function(e){var b=e.target.closest("[data-v2fm],[data-v2fs],[data-v2ff],[data-v2fk],[data-v2fb],[data-v2fx]");if(!b||!FMB)return;vibre();var k;
      if((k=b.getAttribute("data-v2fx"))!=null){var ac=FMB[+k];if(ac&&ac.el&&!ac.el.disabled)ac.el.click();[40,160,450].forEach(function(ms){setTimeout(veille,ms)});return}
      if(b.hasAttribute("data-v2fm")){var bk=d.getElementById("x-back"),xc=d.getElementById("x-close");if(bk&&!bk.hidden)bk.click();else if(xc)xc.click()}
      else if((k=b.getAttribute("data-v2fs"))){k=k.split("|");var r=FMB[+k[0]].R[+k[1]];if(r)r.click()}
      else if((k=b.getAttribute("data-v2fk"))){k=k.split("|");var cb=FMB[+k[0]].row[+k[1]];if(cb)cb.el.click()}
      else if((k=b.getAttribute("data-v2ff"))){k=k.split("|");var c=FMB[+k[0]].row[+k[1]];if(c)c.x.click()}
      else if((k=b.getAttribute("data-v2fb"))!=null){var rb=$$("#x-foot button").filter(function(x){return x.getClientRects().length})[+k];if(rb)rb.click()}
      [40,160,450].forEach(function(ms){setTimeout(veille,ms)})});
    var pousse=function(e){var i=e.target.closest("[data-v2fi]");if(!i||!FMB)return;var k=i.getAttribute("data-v2fi").split("|"),c=FMB[+k[0]]&&FMB[+k[0]].row[+k[1]];if(!c)return;
      if(c.x.tagName==="SELECT"){c.x.value=i.value}else{var pr=c.x.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(pr,"value").set.call(c.x,i.value)}
      try{c.x.dispatchEvent(new Event("input",{bubbles:true}));if(e.type==="change")c.x.dispatchEvent(new Event("change",{bubbles:true}))}catch(_){}};
    L.addEventListener("input",pousse);L.addEventListener("change",pousse)}
  FMB=B;var key=xTitre()+"|"+B.map(function(b){return b.k+(b.row?b.row.map(function(c){return c.x?(c.x.id||c.x.name||c.lab):c.lab}).join(","):b.R?b.R.length:"")}).join(";")+"|"+$$("#x-foot button").length;
  if(L._k!==key){L._k=key;L.innerHTML=fmRendu(B)}L.hidden=false;if(!R.classList.contains("v2-fmo"))R.classList.add("v2-fmo");fmMaj(L,B)}
function dvfVeille(){var plf=d.getElementById("vplanf")||d.getElementById("pl-frame"),plo=!!(plf&&plf.getClientRects().length&&plf.closest(".vov:not([hidden]),#xsheet.on,.pcov:not([hidden]),.sheet.on"));if(R.classList.contains("v2-plo")!==plo){R.classList.toggle("v2-plo",plo);if(plf){var pw=plf.closest(".vov,#xsheet,.pcov,.sheet");pw.classList.toggle("v2-plw",plo);for(var an=plf.parentElement;an&&an!==pw;an=an.parentElement)an.classList.toggle("v2-pla",plo)}}
  var vl=!!d.querySelector(".vov:not([hidden]) .vla");if(R.classList.contains("v2-vla")!==vl)R.classList.toggle("v2-vla",vl);lgVeille();var ok=dvfOk();if(R.classList.contains("v2-dvf")!==ok)R.classList.toggle("v2-dvf",ok);
  if(!ok){if(DVF&&DVF.w){DVF.w.remove();DVF=null}return}
  var r;try{r=dvfRendu()}catch(e){try{console.error(e)}catch(_){}R.classList.remove("v2-dvf");return}
  if(!DVF){var w=d.createElement("div");w.className="v2-dvw";V.appendChild(w);DVF={w:w};w.addEventListener("click",dvfClic)}
  DVF.X=r.X;tvVeille();if(DVF.h!==r.h){DVF.h=r.h;var sc=DVF.w.querySelector(".v2-dfl"),y=sc?sc.scrollTop:0;DVF.w.innerHTML=r.h;sc=DVF.w.querySelector(".v2-dfl");if(sc&&y)sc.scrollTop=y}}
function dvfClic(e){var t=e.target,b,X1=DVF&&DVF.X;if(!X1)return;
  if((b=t.closest("[data-v2dt]"))){vibre();DVT=b.dataset.v2dt;ssS("pc-v2-dvt",DVT);dvfVeille();return}
  if((b=t.closest("[data-v2da]"))){var a=X1.acts[+b.dataset.v2da];vibre();if(a)a.click();return}
  if(t.closest("[data-vlg]")){vibre();setTimeout(veille,60);return}
  if(!(b=t.closest("[data-v2df]")))return;vibre();var k=b.dataset.v2df,o=X1.o,c=function(sel,r){var x=$(sel,r||o);if(x)x.click();setTimeout(veille,60);[250,600].forEach(function(ms){setTimeout(veille,ms)})};
  if(k==="x")c("#vov-f [data-vfermer],#vov-x");else if(k==="go"){if(X1.go)X1.go.click();setTimeout(veille,80)}
  else if(k==="reste")c('[data-vpan="devis"] .pdw-reste');else if(k==="et")c("[data-vetapes]",d)||0;
  else if(k==="trav"){TVW={i:+b.getAttribute("data-v2ti"),dv:X1.num?"Devis "+X1.num:"Pré-devis",cli:X1.k.nom||X1.op.client||""};tvVeille()}
  else if(k==="cond"||k==="men")dvrFen(k==="cond"?"cond":"men",X1);
  else if(k==="plein")c('[data-vpan="devis"] [data-pdw="plein"]');else if(k==="env"){if(X1.env)X1.env.click();setTimeout(veille,80)}
  else if(k==="plan"){if(X1.plan)X1.plan.click();setTimeout(veille,80)}else if(k==="form"){if(X1.form)X1.form.click();setTimeout(veille,80)}
  else if(k==="docs")c('[data-vtabd="docs"]')}
PLUS.reseaux=function(){if(rsNeuf()&&rsSeul()){rsEcrire();return}var V=vueOld("reseaux"),a=V&&$(".cf-go[data-rs=write]",V);if(!a)return false;ancienF("reseaux");setTimeout(function(){var V2=vueOld("reseaux"),a2=V2&&$(".cf-go[data-rs=write]",V2);if(a2)a2.click();[60,250].forEach(function(ms){setTimeout(veille,ms)})},40)};
/* petit choix au-dessus du + (2 façons d'ajouter) */
function choix(O){var w=d.createElement("div");w.className="v2-oc";w.innerHTML='<div class="v2-ocv" data-v2oc="x"></div><div class="v2-ocb">'+O.map(function(o,i){return '<button type="button" data-v2oc="'+i+'"><b>'+esc(o.l)+"</b>"+(o.s?"<small>"+esc(o.s)+"</small>":"")+"</button>"}).join("")+"</div>";
  R.appendChild(w);requestAnimationFrame(function(){w.classList.add("on")});
  w.addEventListener("click",function(e){var b=e.target.closest("[data-v2oc]");if(!b)return;var k=b.dataset.v2oc;w.classList.remove("on");setTimeout(function(){w.remove()},220);if(k!=="x"){vibre();O[+k].go()}})}

PLUS.devis=function(){ndFen()};
PLUS.produits=function(){if(!seulD("produits")){var c=window.RFV2&&RFV2.PG.produits,V=vueOld("produits"),a=c&&c.add&&V&&$$(c.add,V).filter(function(b){return !b.hidden})[0];if(a){a.click();return}return false}if(/prix/.test(String(window.PCPROD&&PCPROD.v2&&(PCPROD.v2()||{}).seg))){var ph=d.querySelector('#a-prix [data-add="photo"]');if(ph){ph.click();return}}clicA(["data-prodnew",""],"produits")};
PLUS.cotes=function(){if(!seulD("cotes"))return false;if(window.PCCOTES&&PCCOTES.nouveau)PCCOTES.nouveau()};
PLUS.depenses=function(){if(!seulD("depenses"))return false;clicA(["data-depadd",""],"depenses")};
Object.keys(GEN).forEach(function(v){RENDU[v]=genRendu;if(PLUS[v])return;PLUS[v]=function(){var c=window.RFV2&&RFV2.PG[v],V=vueOld(v),a=c&&c.add&&V&&$$(c.add,V).filter(function(b){return !b.hidden})[0];if(a){a.click();return}return false}});
/* 25/12 22h démo (tous les menus pour les tests) : la démo n'a pas de page Pré-devis à elle, ses pré-devis d'exemple sont dans Devis :
   le menu Pré-devis les montre (mêmes lignes, mêmes onglets, mêmes boutons) */
(function(){var r0=RENDU.predevis,p0=PLUS.predevis;RENDU.predevis=function(v,el){if(!demo())return r0(v,el);var h=genRendu("devis",el);return h.replace("<b>"+esc(nom("devis"))+"</b>","<b>"+esc(nom("predevis"))+"</b>")};
  PLUS.predevis=function(){if(demo()&&PLUS.devis)return PLUS.devis();return p0?p0():false}})();
/* 26/12 Réseaux tout seul jusqu'au bout (fil « Finir le nouvel Espace », Cyril « tu peux tout faire à la suite ») :
   Messages reçus et Vos comptes = fiches dans la page (onglets, lignes, ‹ revient aux posts) ; Écrire un post, un message
   et Retirer un compte = feuilles du nouvel Espace. Données et actions = celles de reseaux.js (PCRS, mêmes boutons [data-rs]
   passés à son écouteur) : rien de perdu (texte, Dicter, Cliky, 4 photos, réseaux, Relier, Quand, Publier, Répondre, fiche
   du client). ?v2seul=0 remet l'ancien écran. */
var RSE=ssG("pc-v2-rse")||"",RSW=null;
function rsQ(){return /[?&]v2seul=0\b/.test(location.search)}
function rsNeuf(){return !!(window.PCRS&&PCRS.etat&&PCRS.photos&&!rsQ())}
function rsSous(el){var S=PCRS,M=S.messages(),C=S.comptes(),GR=R.classList.contains("v2-grand"),nN=M.filter(function(m){return m.neuf}).length,nC=S.RS.filter(function(r){return C[r.k]}).length,Ls,tt,H;
  if(RSE==="messages"){tt="Messages reçus";H=["Nouveaux",nN?nN+" à lire":"aucun","Reçus",M.length+" message"+(M.length>1?"s":"")];
    Ls=M.map(function(m){return {k:"m",id:m.id,t:m.qui,s:S.nom(m.rs)+" · "+m.ou,e:m.neuf?"à lire ›":m.rep?"répondu":"",r:!!m.neuf,ic:"bulle"}})}
  else if(RSE==="comptes"){tt="Vos comptes";H=["Reliés",nC+" sur "+S.RS.length,"Mot de passe","jamais demandé"];
    Ls=S.RS.map(function(r){var on=!!C[r.k];return {k:"c",id:r.k,on:on,t:r.nom+(r.k==="go"?" (votre fiche)":""),s:on?"Relié":"Pas encore relié",e:on?"Retirer":"Relier ›",o:!on,lg:r.k}})}
  else return null;
  el._RSS=Ls;
  var h='<div class="v2-cd v2-tt"><div class="v2-hd"><b>'+tt+'</b><span>· Réseaux</span><span class="sp"></span><button type="button" class="v2-rt" data-v2rse="" aria-label="Revenir aux posts">'+ic("ret",1.7)+"</button></div>"+
    '<div class="v2-hero"><div><span class="v2-cap">'+H[0]+'</span><span class="g">'+esc(H[1])+'</span></div><div class="d"><span class="v2-cap">'+H[2]+"</span><b>"+esc(H[3])+"</b></div></div></div>";
  var T=[["messages","Messages reçus",nN],["comptes","Vos comptes",0]];
  h+='<div class="v2-ong" role="tablist">'+T.map(function(t){var on=RSE===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2rse="'+t[0]+'">'+t[1]+(t[2]&&!on?"<i>"+t[2]+"</i>":"")+"</button>"}).join("")+"</div>";
  var dispo=plusHaut()-10-(118+48+12),n=Ls.length,info=RSE==="comptes",Mx=GR?Ls:n*54>dispo?Ls.slice(0,Math.max(1,Math.floor((dispo-38)/54))):Ls,lh=GR?58:n>Mx.length?54:Math.max(54,Math.min(66,Math.floor((dispo-(info?64:0))/Math.max(1,Mx.length))));
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px">'+(Mx.length?Mx.map(function(o,i){return '<button type="button" class="v2-l" data-v2rsl="'+i+'"><span class="ic'+(o.lg?" v2-rslg":"")+'">'+(o.lg?S.logo(o.lg):ic(o.ic,1.4))+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r"><span class="v2-cap'+(o.r?" rg":o.o?" or":"")+'">'+esc(o.e)+"</span></div></button>"}).join(""):'<div class="v2-l v2-lnb"><span class="ic">'+ic("bulle",1.4)+'</span><div class="x"><b>Aucun message</b><span class="v2-cap">Les commentaires et messages arriveront ici</span></div></div>')+"</div>";
  if(n>Mx.length)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-Mx.length)+" autre"+(n-Mx.length>1?"s":"")+" ›</button>";
  else if(info&&(GR||dispo-Mx.length*lh>=60))h+='<p class="v2-rsi">« Relier » ouvre la fenêtre officielle du réseau, une seule fois. Ni ProClik ni Cliky ne voient votre mot de passe.</p>';
  return h}
/* clic d'un bouton [data-rs] de reseaux.js : bouton caché posé dans #v2, cliqué (son écouteur est sur document), retiré */
function rsClic(a,at){var b=d.createElement("button");b.type="button";b.hidden=true;b.setAttribute("data-rs",a);Object.keys(at||{}).forEach(function(k){b.setAttribute(k,at[k])});V.appendChild(b);try{b.click()}finally{b.remove()}}
function rsW(){var w=$(".v2-rsw:not(.v2-dcw):not(.v2-faw):not(.v2-dvrw):not(.v2-cpw):not(.v2-mow):not(.v2-mmw)",V);if(!w){w=d.createElement("div");w.className="v2-rsw";w.hidden=true;V.appendChild(w);w.addEventListener("click",rsWClic);w.addEventListener("input",rsWIn);w.addEventListener("change",rsWIn)}return w}
function rsCache(){var w=$(".v2-rsw:not(.v2-dcw):not(.v2-faw):not(.v2-dvrw):not(.v2-cpw):not(.v2-mow):not(.v2-mmw)",V);if(w){w.hidden=true;w.innerHTML="";w._h=""}if(R.classList.contains("v2-rso")&&!DC&&!FAF&&!DVR&&!CPW&&!MOW)MMW||R.classList.remove("v2-rso")}
function rsFerme(){var k=RSW&&RSW.k;RSW=null;rsCache();if(k==="write"&&PCRS.ecran()==="write")PCRS.aller("home");else if(courant()==="reseaux")remplir("reseaux")}
function rsTete(cap,t,s){return '<i class="vl-veil" data-v2rsw="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2rsw="x" aria-label="Fermer">'+ic("croix",1.8)+'</button><span class="vl-cap">'+esc(cap)+'</span><b class="vl-t">'+esc(t)+'</b><span class="vl-s">'+esc(s||"")+'</span><div class="fm-z">'}
function rsPied(a,b){return '</div><div class="vl-fill"></div><div class="vl-ft">'+a+b+"</div></div>"}
function rsDemo(){return PCRS.vrai&&PCRS.vrai()?"":'<span class="fm-p">Démo : rien n’est publié pour de vrai.</span>'}
function rsEcrireH(){var S=PCRS,F=S.etat(),C=S.comptes();if(!F)return "";var cl=window.PCOPT?PCOPT.cliky:true,np=F.ph.length;
  var h=rsTete("Réseaux","Écrire un post","Une fois, il part partout")+'<div class="fm-card"><div class="fm-r"><label class="fm-c"><textarea rows="3" data-v2rst aria-label="Votre texte" placeholder="Ex. : Salle de bain terminée à Crolles, avant / après.">'+esc(F.t)+"</textarea></label></div>"+
    '<div class="fm-r v2-rs3"><button type="button" class="fm-f" data-v2rsa="dicter">'+ic("mic",1.6)+"<span>Dicter</span></button>"+(cl?'<button type="button" class="fm-f" data-v2rsa="cliky" aria-label="Cliky l’écrit pour moi">'+S.IC.cliky+"<span>Cliky l’écrit</span></button>":"")+
      '<button type="button" class="fm-f"'+(np>=4?" disabled":" data-v2rsph")+' aria-label="Ajouter des photos, 4 au plus">'+ic("photo",1.6)+"<span>"+(np?"Photos "+np+"/4":"Photos")+"</span></button></div>"+
    (np?'<div class="fm-r v2-rsph">'+F.ph.map(function(u,i){return '<span class="v2-rsth"><img alt="Photo '+(i+1)+'" src="'+esc(u)+'"><button type="button" data-v2rsa="phx" data-i="'+i+'" aria-label="Retirer la photo">×</button></span>'}).join("")+"</div>":"")+"</div>"+
    (F.cl?'<span class="fm-p">Cliky a écrit ce texte d’après votre dernier chantier. Relisez-le, changez ce que vous voulez.</span>':"")+
    '<span class="vl-h">Où publier</span><div class="vl-seg v2-rsrs">'+S.RS.map(function(r){var li=!!C[r.k],on=li&&F.r.indexOf(r.k)>=0;return '<button type="button" class="'+(on?"on":li?"":"v2-rsno")+'" aria-pressed="'+on+'" data-v2rsa="'+(li?"rs":"relier")+'" data-k="'+r.k+'">'+(li?"":"+ ")+esc(r.nom)+"</button>"}).join("")+"</div>"+
    '<span class="vl-h">Quand</span><div class="vl-seg">'+S.quandL().map(function(x){var on=F.quand===x[0];return '<button type="button" class="'+(on?"on":"")+'" aria-pressed="'+on+'" data-v2rsa="quand" data-k="'+x[0]+'">'+esc(x[1])+"</button>"}).join("")+"</div>"+
    (F.quand==="autre"?'<div class="fm-r"><label class="fm-c"><small>Le jour et l’heure</small><input type="datetime-local" data-v2rsdt value="'+esc(F.dt)+'"></label></div>':"")+rsDemo();
  return h+rsPied('<button type="button" class="vl-b" data-v2rsw="x">Annuler</button>','<button type="button" class="vl-b go" data-v2rsa="publier">'+(F.quand==="now"?"Publier maintenant":"Prévoir le post")+"</button>")}
function rsMsgH(id){var S=PCRS,m=S.messages().filter(function(x){return x.id===id})[0];if(!m)return "";
  return rsTete(S.nom(m.rs)+" · "+m.ou,m.qui,m.client?"Déjà client : rangé dans sa fiche.":"Nouvelle personne : ajoutée à vos Clients.")+
    '<div class="vl-card"><div class="vl-r"><span class="vl-k">« '+esc(m.t)+" »</span></div>"+(m.rep?'<div class="vl-r"><span class="vl-k"><small>Votre réponse</small>'+esc(m.rep)+"</span></div>":"")+"</div>"+
    '<div class="fm-card"><div class="fm-r"><label class="fm-c"><textarea id="rs-r" rows="3" aria-label="Votre réponse" placeholder="'+(m.rep?"Répondre encore…":"Bonjour, oui bien sûr…")+'"></textarea></label></div></div>'+rsDemo()+
    rsPied('<button type="button" class="vl-b" data-v2rsa="'+(m.client?"fiche":"demande")+'" data-id="'+esc(id)+'">'+(m.client?"Ouvrir sa fiche":"Créer une demande")+"</button>",'<button type="button" class="vl-b go" data-v2rsa="envoyer" data-id="'+esc(id)+'">Envoyer</button>')}
function rsDelH(k){var n=PCRS.nom(k);return rsTete("Vos comptes","Retirer "+n+" ?","Vos posts déjà publiés restent en ligne. Vous pourrez le relier à nouveau.")+
    rsPied('<button type="button" class="vl-b" data-v2rsw="x">Annuler</button>','<button type="button" class="vl-b go arme" data-v2rsa="delier" data-k="'+esc(k)+'">Retirer</button>')}
function rsMontre(){if(!RSW)return;var w=rsW(),h=RSW.k==="write"?rsEcrireH():RSW.k==="msg"?rsMsgH(RSW.id):RSW.k==="del"?rsDelH(RSW.id):"";
  if(!h){RSW=null;rsCache();return}
  var f=d.activeElement,ta=f&&f.matches&&f.matches("[data-v2rst]")&&w.contains(f);if(w._h!==h||w.hidden){w._h=h;w.innerHTML=h}w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso");
  if(ta){var t=$("[data-v2rst]",w);if(t)try{t.focus()}catch(_){}}
  var ph=$("[data-v2rsph]",w);if(ph)PCRS.photos(ph)}
function rsEcrire(){PCRS.apres=rsApres;RSW={k:"write"};if(PCRS.ecran()!=="write")PCRS.aller("write");rsMontre();var t=$(".v2-rsw [data-v2rst]",V);if(t&&!t.value)try{t.focus()}catch(_){}}
function rsMsg(id){PCRS.apres=rsApres;RSW={k:"msg",id:id};rsMontre()}
function rsDel(k){PCRS.apres=rsApres;RSW={k:"del",id:k};rsMontre()}
function rsApres(){if(rsQ())return;if(RSW){var k=RSW.k;if((k==="write"&&PCRS.ecran()!=="write")||RSW.fin){RSW=null;rsCache()}else if(k==="write")rsMontre()}
  if(courant()==="reseaux")remplir("reseaux")}
function rsWIn(e){var F=PCRS.etat();if(!F)return;var t=e.target;if(t.matches("[data-v2rst]"))F.t=t.value;else if(t.matches("[data-v2rsdt]"))F.dt=t.value}
function rsWClic(e){var b=e.target.closest("[data-v2rsw],[data-v2rsa]");if(!b||!RSW)return;vibre();
  if(b.hasAttribute("data-v2rsw")){rsFerme();return}
  var a=b.dataset.v2rsa,k=b.getAttribute("data-k"),id=b.getAttribute("data-id");
  if(a==="fiche"||a==="demande"){RSW=null;rsCache();if(L.some(function(p){return p[0]==="clients"}))aller("clients");if(X.toast)X.toast(a==="fiche"?"Sa fiche":"Nouvelle demande",a==="fiche"?"Le message est rangé dans son historique.":"La personne est dans vos Clients, avec son message.");return}
  if(a==="envoyer"){var r=$("#rs-r",V);if(!r||!r.value.trim()){if(r)try{r.focus()}catch(_){}return}RSW.fin=1}
  if(a==="delier"||(a==="relier"&&RSW.k!=="write"))RSW.fin=1;
  if(a==="publier"){var F=PCRS.etat(),tt=$("[data-v2rst]",V);if(F&&tt)F.t=tt.value}
  var at={};if(k)at["data-k"]=k;if(id)at["data-id"]=id;if(b.hasAttribute("data-i"))at["data-i"]=b.getAttribute("data-i");
  rsClic(a,at);
  if(a==="rs"&&RSW)rsMontre();
  if(a==="publier"&&RSW&&RSW.k==="write"){var t2=$("[data-v2rst]",V);if(t2&&!t2.value.trim())try{t2.focus()}catch(_){}}}
/* 26/12 CHOIX Cyril (carte) « Parlez à ProClik » = seulement la dictée pour l'instant (plus d'exemples de démonstration) :
   feuille du nouvel Espace, le micro écrit ce qu'on dit dans la case (modifiable), puis on met le texte dans une note de chantier
   (même enregistrement que « Nouvelle note »), dans la recherche, ou on le copie. Sans dictée sur l'appareil : la case + le micro du clavier. */
var DC=null;
function dcFen(){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(DC&&DC.ec)try{DC.ec.stop()}catch(_){}DC={t:"",ec:null,on:false,SR:SR};
  var w=$(".v2-dcw",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-dcw";V.appendChild(w);w.addEventListener("click",dcClic);w.addEventListener("input",function(e){if(DC&&e.target.matches("[data-v2dct]")){DC.t=e.target.value;dcBoutons()}})}
  dcRendu();w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso");if(SR)dcEcoute();else{var t=$("[data-v2dct]",w);if(t)try{t.focus()}catch(_){}}}
function dcRendu(){var w=$(".v2-dcw",V);if(!w||!DC)return;var on=DC.on,tx=DC.t.trim();
  w.innerHTML=rsTete("Parlez à ProClik",on?"Je vous écoute…":tx?"Voici ce que vous avez dit":"Dicter",on?"Parlez, le texte s’écrit tout seul.":DC.SR?(tx?"Vous pouvez le corriger, ou reprendre le micro.":"Touchez le micro, puis parlez."):"Touchez la case, puis le micro du clavier.")+
    '<div class="fm-card"><div class="fm-r"><label class="fm-c"><textarea rows="4" data-v2dct aria-label="Texte dicté" placeholder="Votre texte…">'+esc(DC.t)+"</textarea></label></div>"+
    (DC.SR?'<div class="fm-r v2-rs3"><button type="button" class="fm-f v2-dcm'+(on?" on":"")+'" data-v2dc="mic">'+ic("mic",1.6)+"<span>"+(on?"Arrêter":tx?"Reprendre le micro":"Parler")+"</span></button></div>":"")+"</div>"+
    '<span class="vl-h">Mettre ce texte</span><div class="vl-card">'+[["note","Dans une note de chantier","Rangée dans le chantier choisi"],["cherche","Dans la recherche","Un client, un devis, un chantier…"],["copie","Copier le texte","Pour le coller où vous voulez"]].map(function(x){return '<button type="button" class="vl-r v2-dcr" data-v2dc="'+x[0]+'"'+(tx?"":" disabled")+'><span class="vl-k">'+x[1]+"<small>"+x[2]+"</small></span><i>›</i></button>"}).join("")+"</div>"+
    rsPied('<button type="button" class="vl-b" data-v2dc="x">Fermer</button>',"")}
function dcBoutons(){var tx=DC&&DC.t.trim();$$(".v2-dcw .v2-dcr",V).forEach(function(b){b.disabled=!tx})}
function dcEcoute(){if(!DC||!DC.SR)return;if(DC.ec){try{DC.ec.stop()}catch(_){}return}var r=new DC.SR(),dep=DC.t.trim()?DC.t.replace(/\s*$/," "):"";r.lang="fr-FR";r.interimResults=true;try{r.continuous=true}catch(_){}DC.ec=r;DC.on=true;
  r.onresult=function(e){var t="";for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;DC.t=dep+t;var ta=$(".v2-dcw [data-v2dct]",V);if(ta)ta.value=DC.t;dcBoutons()};
  r.onend=r.onerror=function(){if(!DC||DC.ec!==r)return;DC.ec=null;DC.on=false;dcRendu()};
  try{r.start()}catch(_){DC.ec=null;DC.on=false}dcRendu()}
function dcFerme(){if(DC&&DC.ec)try{DC.ec.stop()}catch(_){}DC=null;var w=$(".v2-dcw",V);if(w){w.hidden=true;w.innerHTML=""}if(!RSW&&!FAF&&!DVR&&R.classList.contains("v2-rso"))MMW||R.classList.remove("v2-rso")}
function dcCopie(tx){var fait=function(){if(X.toast)X.toast("Texte copié","Collez-le où vous voulez.")},vieux=function(){var t=d.createElement("textarea");t.value=tx;t.setAttribute("readonly","");t.style.cssText="position:fixed;left:-9999px;top:0";R.appendChild(t);t.select();try{d.execCommand("copy")}catch(_){}R.removeChild(t);fait()};
  try{navigator.clipboard.writeText(tx).then(fait,vieux)}catch(_){vieux()}}
function dcClic(e){var b=e.target.closest("[data-v2dc],[data-v2rsw]");if(!b||!DC||b.disabled)return;vibre();var k=b.dataset.v2dc||"x",tx=DC.t.trim();
  if(k==="x"){dcFerme();return}if(k==="mic"){dcEcoute();return}
  if(DC.ec)try{DC.ec.stop()}catch(_){}
  if(k==="copie"){dcCopie(tx);return}
  if(k==="cherche"){dcFerme();chercher();QI.value=tx;try{QI.dispatchEvent(new Event("input",{bubbles:true}))}catch(_){}return}
  if(k==="note"){var L=window.PCCH&&PCCH.liste?PCCH.liste():[];if(!L.length){if(X.toast)X.toast("Aucun chantier en cours","La note se range dans un chantier.");return}
    choix(L.slice(0,8).map(function(c){return {l:c.n,s:c.v,go:function(){PCCH.note(c.id,tx,function(ok){if(ok)dcFerme()})}}}))}}
/* 26/12 CHOIX Cyril (carte) : toucher une facture du vrai compte ouvre une FICHE comme la maquette (avant : le PDF directement).
   Montant, état, client, dates ; Voir la facture (le PDF, comme avant), Envoyer au client / Relancer (renvoi par e-mail de
   VosFactures), Marquer payée. Envoyer, Relancer et Marquer payée demandent un 2e appui (rien ne part par erreur). */
var FAF=null;
function faFen(x){FAF={x:x,arme:"",enc:""};var w=$(".v2-faw",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-faw";V.appendChild(w);w.addEventListener("click",faClic)}
  faRendu();w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso")}
function faEtat(x){var auj=iso(auj0()),r=x.statut==="sent"&&x.echeance&&x.echeance<auj;
  return x.statut==="issued"?["Prête à envoyer","",1]:x.statut==="paid"?["Payée",x.paye_le?"Le "+jourCourt(x.paye_le):"",0]:x.statut==="partial"?["En partie payée",x.paye!=null?eur(+x.paye)+" reçus":"",1]:r?["En retard","À payer depuis le "+jourCourt(x.echeance),2]:x.statut==="sent"?["En attente du paiement",x.echeance?"À payer avant le "+jourCourt(x.echeance):"",0]:[x.statut_libelle||x.statut||"",""]}
function auj0(){var t=new Date();t.setHours(12,0,0,0);return t}
function jourCourt(s){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(String(s||""));if(!m)return String(s||"");var j=new Date(+m[1],+m[2]-1,+m[3],12);return j.getDate()+" "+MO[j.getMonth()]}
function faRendu(){var w=$(".v2-faw",V);if(!w||!FAF)return;var x=FAF.x,E=faEtat(x),ty={acompte:"Facture d’acompte",solde:"Facture de fin",facture:"Facture",avoir:"Avoir"}[x.type]||"Facture",A=FAF.arme,enc=FAF.enc;
  var kv=function(k,v,c){return '<div class="vl-r"><span class="vl-k">'+k+'</span><b class="v2-fav'+(c?" "+c:"")+'">'+esc(v)+"</b></div>"};
  var act=function(k,t,s,arm){var on=A===k;return '<button type="button" class="vl-r v2-dcr'+(on?" v2-faa":"")+'" data-v2fa="'+k+'"'+(enc?" disabled":"")+'><span class="vl-k">'+(enc===k?"En cours…":on?arm:t)+"<small>"+(on?"Touchez encore pour confirmer":s)+"</small></span><i>›</i></button>"};
  var h=rsTete(ty+(x.numero?" · "+x.numero:""),x.client||ty,E[0]+(E[1]?" · "+E[1]:""))+
    '<div class="vl-card">'+(x.ttc!=null?kv("Montant TTC",eur(+x.ttc)):"")+kv("Montant HT",x.ht!=null?eur(+x.ht):"—")+(x.date?kv("Faite le",jourCourt(x.date)):"")+(x.echeance&&x.statut!=="paid"?kv("À payer avant le",jourCourt(x.echeance)):"")+"</div>"+
    '<span class="vl-h">Que faire</span><div class="vl-card">'+
    '<button type="button" class="vl-r v2-dcr" data-v2fa="pdf"><span class="vl-k">Voir la facture<small>Le PDF, comme le client la reçoit</small></span><i>›</i></button>'+
    (x.statut==="issued"?act("envoyer","Envoyer au client","Par e-mail, avec le PDF","Oui, envoyer au client"):"")+
    (x.statut==="sent"||x.statut==="partial"?act("relancer","Relancer le client","Elle lui est renvoyée par e-mail","Oui, la renvoyer"):"")+
    (x.statut!=="paid"&&x.type!=="avoir"?act("payee","Marquer payée","Quand le client a payé autrement","Oui, elle est payée"):"")+"</div>"+
    rsPied('<button type="button" class="vl-b" data-v2fa="x">Fermer</button>',"");
  w.innerHTML=h}
function faFerme(){FAF=null;var w=$(".v2-faw",V);if(w){w.hidden=true;w.innerHTML=""}if(!RSW&&!DC&&!DVR&&R.classList.contains("v2-rso"))MMW||R.classList.remove("v2-rso")}
function faClic(e){var b=e.target.closest("[data-v2fa],[data-v2rsw]");if(!b||!FAF||b.disabled)return;vibre();var k=b.dataset.v2fa||"x",x=FAF.x;
  if(k==="x"){faFerme();return}
  if(k==="pdf"){if(window.PCV&&PCV.pdf)PCV.pdf(x.id);return}
  if(FAF.arme!==k){FAF.arme=k;faRendu();return}
  if(!(window.PCV&&PCV.faAct))return;FAF.enc=k;FAF.arme="";faRendu();
  PCV.faAct(k==="payee"?"paid":"envoyer",x.id).then(function(r){if(!FAF)return;var n=r&&r.document;if(X.toast)X.toast(k==="payee"?"Facture payée":k==="relancer"?"Facture renvoyée":"Facture envoyée",x.client||"");
      if(n)FAF.x=Object.assign({},x,{statut:n.statut});FAF.enc="";faRendu();setTimeout(function(){if(courant()==="factures")remplir("factures")},900)},
    function(err){if(!FAF)return;FAF.enc="";faRendu();if(X.toast)X.toast("Pas fait",err&&err.message||"")})}
/* 26/12 CHOIX Cyril (carte) : fiche devis « Conditions / Mentions » comme la maquette. Réglées une fois (tiroir pc-dv-reg,
   gardé sur le serveur) : validité, acompte à la signature, assurance décennale + n° de contrat, autres mentions.
   Le texte part dans les notes de chaque devis créé ou mis à jour (vrai.js / devis-simple.js, PCDVREG.texte), imprimées sur le PDF ;
   « Enregistrer » le pose aussi sur le devis de cette fiche s'il n'est pas encore accepté. */
var DVR=null;
function dvrFen(k,X1){var G=window.PCDVREG;if(!G)return;var dv=X1&&X1.D&&X1.D.devis;DVR={k:k,r:G.lire(),dv:dv&&dv.id&&!/^(accepted|paid)$/.test(dv.statut||"")?dv:null,arme:""};
  var w=$(".v2-dvrw",V);if(!w){w=d.createElement("div");w.className="v2-rsw v2-dvrw";V.appendChild(w);w.addEventListener("click",dvrClic);w.addEventListener("input",function(e){var f=e.target.getAttribute("data-v2drf");if(f&&DVR)DVR.r[f]=e.target.value})}
  dvrRendu();w.hidden=false;if(!R.classList.contains("v2-rso"))R.classList.add("v2-rso")}
function dvrRendu(){var w=$(".v2-dvrw",V);if(!w||!DVR)return;var r=DVR.r,c=DVR.k==="cond";
  var seg=function(f,L){return '<div class="vl-seg">'+L.map(function(x){return '<button type="button" class="'+(String(r[f])===String(x[0])?"on":"")+'" data-v2drs="'+f+'" data-v="'+x[0]+'">'+esc(x[1])+"</button>"}).join("")+"</div>"};
  var champ=function(f,lb,ph,ta){return '<div class="fm-r"><label class="fm-c"><span class="fm-p">'+esc(lb)+"</span>"+(ta?'<textarea rows="3" data-v2drf="'+f+'" placeholder="'+esc(ph)+'">'+esc(r[f]||"")+"</textarea>":'<input type="text" data-v2drf="'+f+'" value="'+esc(r[f]||"")+'" placeholder="'+esc(ph)+'" autocomplete="off">')+"</label></div>"};
  var ac=[0,20,30,40];if(ac.indexOf(+r.ac)<0)ac.push(+r.ac);
  var h=rsTete("Vos devis",c?"Conditions du devis":"Mentions du devis",c?"Sur chaque devis que vous créez":"Imprimées en bas de chaque devis")+
    (c?'<span class="vl-h">Valable</span>'+seg("val",[["15","15 jours"],["30","30 jours"],["60","2 mois"]])+
       '<span class="vl-h">Acompte à la signature</span>'+seg("ac",ac.sort(function(a,b){return a-b}).map(function(n){return [n,n?n+" %":"Sans"]}))+
       '<p class="v2-drn">Le solde est demandé à la fin des travaux. L’acompte se règle aussi quand le client accepte le devis.</p>'
      :'<div class="fm-card">'+champ("ass","Assurance décennale","Ex. : MAAF Pro")+champ("ctr","N° de contrat","Ex. : 123 456 789")+champ("aut","Autres mentions","Ex. : TVA non applicable, art. 293 B du CGI",1)+"</div>")+
    rsPied('<button type="button" class="vl-b" data-v2dr="x">Annuler</button>','<button type="button" class="vl-b go" data-v2dr="ok">'+(DVR.enc?"En cours…":"Enregistrer")+"</button>");
  var f=d.activeElement,ff=f&&f.getAttribute&&f.getAttribute("data-v2drf");w.innerHTML=h;if(ff){var n=$('[data-v2drf="'+ff+'"]',w);if(n)try{n.focus()}catch(_){}}}
function dvrFerme(){DVR=null;var w=$(".v2-dvrw",V);if(w){w.hidden=true;w.innerHTML=""}if(!RSW&&!DC&&!FAF&&!CPW&&!MOW&&R.classList.contains("v2-rso"))MMW||R.classList.remove("v2-rso");dvfVeille()}
function dvrClic(e){var b=e.target.closest("[data-v2dr],[data-v2drs],[data-v2rsw]");if(!b||!DVR||DVR.enc)return;vibre();
  if(b.hasAttribute("data-v2drs")){DVR.r[b.getAttribute("data-v2drs")]=+b.getAttribute("data-v");dvrRendu();return}
  var k=b.getAttribute("data-v2dr")||"x";if(k==="x"){dvrFerme();return}
  var G=window.PCDVREG;G.ecrire(DVR.r);var dv=DVR.dv;
  if(!dv||!(window.PCV&&PCV.api)){if(X.toast)X.toast("C’est noté","Pour les prochains devis.");dvrFerme();return}
  DVR.enc=1;dvrRendu();PCV.api("/espace/devis/mentions",{method:"POST",body:{id:+dv.id,mentions:G.texte()}}).then(function(){if(X.toast)X.toast("C’est noté","Aussi sur le devis n° "+(dv.numero||""));dvrFerme()},
    function(err){if(X.toast)X.toast("Noté pour les prochains devis","Pas encore sur celui-ci : "+(err&&err.message||""));dvrFerme()})}
/* 26/12 CHOIX Cyril (carte) : la présentation de bienvenue refaite au nouveau style. Mêmes étapes que presentation.html
   (activité, clients, devis, planning, dictée, options, votre couleur), montrées sur le VRAI nouvel Espace : la roue va sur
   chaque page, un rond entoure ce dont on parle (roue, +, Mon compte), la carte du bas explique. « Passer » à tout moment.
   L'ancien choix Standard / Simple n'existe pas dans le nouvel Espace : on garde l'affichage tel qu'il est.
   Appelée par presentation-forme.js (PCIntro.ouvre) sous html.v2. */
var TOUR=null;
function tourEtapes(){var E=[["accueil","Bienvenue dans votre Espace","Toute votre activité. Une seule appli.","Votre journée, ce qu’il reste à faire et vos chiffres, dès l’ouverture."],
  ["*roue","La roue","Glissez pour changer de page.","Toutes vos pages sont dans la roue. Touchez deux fois le menu du milieu pour revenir à l’Accueil."],
  ["clients","Clients","Chaque client, sous la main.","Une fiche par client : coordonnées, demandes, devis et factures."],
  ["devis","Devis et factures","Un devis, en quelques gestes.","Les totaux se calculent seuls. Accepté, il devient facture."],
  ["planning","Planning","Votre semaine, toujours à jour.","Synchronisé avec l’agenda de votre téléphone."],
  ["*plus","Le +","Parlez, c’est écrit.","Le + crée ce dont la page a besoin. Gardez le doigt dessus : Dicter ou Scanner."],
  ["*compte","Mon compte","Allez plus loin, quand vous voulez.","Vos réglages et vos options : chacune vous montre ce qu’elle fait, avant de la demander."],
  ["*couleur","À votre goût","Votre couleur","Touchez une couleur : tout l’Espace change tout de suite. Vous pourrez la changer dans Mon compte."]];
  return E.filter(function(e){return e[0].charAt(0)==="*"||dispo(e[0])&&L.some(function(x){return x[0]===e[0]})})}
function tour(m,cb){TOUR={E:tourEtapes(),i:0,cb:cb,m:m};var w=$(".v2-tow",V);if(!w){w=d.createElement("div");w.className="v2-tow";V.appendChild(w);w.addEventListener("click",tourClic)}
  w.hidden=false;R.classList.add("v2-too");tourVa(0)}
function tourCible(k){return k==="*roue"?$(".v2-roue",V):k==="*plus"?d.getElementById("v2-plus"):k==="*compte"?$(".v2-ju",V):null}
function tourVa(i){if(!TOUR)return;TOUR.i=i;var e=TOUR.E[i];if(!e)return tourFin();if(e[0].charAt(0)!=="*")aller(e[0]);else if(e[0]==="*couleur"||e[0]==="*compte"||e[0]==="*roue")aller("accueil");
  R.classList.toggle("v2-toP",e[0]==="*plus");tourRendu();[60,420].forEach(function(ms){setTimeout(tourAnneau,ms)})}
function tourAnneau(){var w=$(".v2-tow",V);if(!w||!TOUR)return;var a=$(".v2-toa",w),t=tourCible(TOUR.E[TOUR.i][0]);if(!a)return;
  if(!t){a.hidden=true;return}var r=t.getBoundingClientRect(),p=8,x0=Math.max(4,r.left-p),x1=Math.min(innerWidth-4,r.right+p),y0=Math.max(4,r.top-p);a.hidden=false;a.style.cssText="left:"+x0+"px;top:"+y0+"px;width:"+(x1-x0)+"px;height:"+(r.bottom+p-y0)+"px;border-radius:"+(t.id==="v2-plus"||t.classList.contains("v2-ju")?"50%":"28px")}
function tourRendu(){var w=$(".v2-tow",V);if(!w||!TOUR)return;var e=TOUR.E[TOUR.i],n=TOUR.E.length,der=TOUR.i===n-1,A=ambLit();
  var coul=e[0]==="*couleur"?'<div class="v2-toc">'+JCL.slice(0,10).map(function(c){var on=A.a==="jour"&&A.jc===c[0];return '<button type="button" class="'+(on?"on":"")+'" data-v2tc="'+c[0]+'" style="background:'+c[2]+'" aria-label="'+esc(c[1])+'"></button>'}).join("")+"</div>":"";
  w.innerHTML='<i class="v2-toa" hidden></i><div class="v2-tob" role="dialog" aria-label="Présentation de votre Espace"><div class="v2-toh"><span class="vl-cap">'+esc(e[1])+'</span><button type="button" class="v2-tox" data-v2to="fin">Passer</button></div>'+
    '<b class="v2-tot">'+esc(e[2])+'</b><p class="v2-tos">'+esc(e[3])+"</p>"+coul+
    '<div class="v2-tof"><div class="v2-tod">'+TOUR.E.map(function(_,k){return "<i"+(k===TOUR.i?' class="on"':"")+"></i>"}).join("")+"</div>"+
    (TOUR.i?'<button type="button" class="vl-b" data-v2to="av">Retour</button>':"")+'<button type="button" class="vl-b go" data-v2to="ap">'+(der?"Découvrir":"Suivant")+"</button></div></div>"}
function tourClic(e){var b=e.target.closest("[data-v2to],[data-v2tc]");if(!b||!TOUR)return;vibre();
  if(b.hasAttribute("data-v2tc")){var A=ambLit();if(A.a!=="jour")ambPose("a","jour");ambPose("jc",b.getAttribute("data-v2tc"));tourRendu();setTimeout(tourAnneau,20);return}
  var k=b.getAttribute("data-v2to");if(k==="fin")return tourFin();if(k==="av")return tourVa(Math.max(0,TOUR.i-1));tourVa(TOUR.i+1)}
function tourFin(){var T=TOUR;TOUR=null;var w=$(".v2-tow",V);if(w){w.hidden=true;w.innerHTML=""}R.classList.remove("v2-too");R.classList.remove("v2-toP");aller("accueil");if(T&&T.cb)try{T.cb(T.m)}catch(_){}}
RENDU.reseaux=rsRendu;RENDU.vehicules=vhRendu;RENDU.plans=plRendu;
RENDU.chantiers=function(v,el){var f=chFiche(el);el.classList.toggle("v2-fch",f!=null);return f!=null?f:genRendu(v,el)};
var PLCH=PLUS.chantiers;PLUS.chantiers=function(){if(R.classList.contains("v2-sl")){var O=$$("#rfout button").filter(function(b){return txt(b)}).map(function(b){var t=txt(b);return {l:t,go:function(){if(/^ajouter$/i.test(t)&&SL){var ia=$('[data-v2si="ch-fa"]',SL);if(ia){try{ia.focus()}catch(_){}return}}b.click();[100,400].forEach(function(ms){setTimeout(veille,ms)})}}});if(O.length===1){O[0].go();return}if(O.length){choix(O);return}}if(chVue()!=null){if(chClic("[data-chscan]"))return;}if(window.PCCH&&PCCH.nouveau){nchFen();return}return PLCH()};
/* + de Chantiers (maquette) : fenêtre « Nouveau chantier » : depuis un devis accepté (sans chantier) ou sans devis
   (petit dépannage, régie) ; les deux ouvrent le formulaire de création de l'Espace (même enregistrement). */
function devisAcceptes(){var C=X.CH||{},avec={};Object.keys(C).forEach(function(id){if(C[id].dv)avec[C[id].dv]=1});
  return (X.D||[]).filter(function(d){return /^(signed|ok|accepted|acc)$/.test(d.statut)&&!avec[d.id]}).map(function(d){var t=null;try{t=X.tot&&d.L?X.tot(d):null}catch(_){}var o=(X.DOS||{})[d.dos]||{};return {d:d,n:d.client||o.n||"Client",s:"D"+String(d.id)+" · "+(d.titre||""),m:t?eur(t.ttc):"",dos:d.dos,v:o.v||d.ville||"",t:d.titre||""}})}
function nchFen(){var L=devisAcceptes(),ini=function(n){return String(n).replace(/^(M\.|Mme|Mlle|MM\.)\s+/,"").split(/\s+/).map(function(w){return w.charAt(0)}).join("").slice(0,2).toUpperCase()};
  var h='<div class="v2-evv" data-v2nc="x"></div><div class="v2-evb v2-nch" role="dialog" aria-label="Nouveau chantier"><i class="v2-evp"></i><button type="button" class="v2-evx v2-ncx" data-v2nc="x" aria-label="Fermer">'+ic("croix",1.8)+'</button><div class="v2-evt">Nouveau chantier</div>'+
    (L.length?'<div class="v2-ncs">Depuis un devis accepté</div>'+L.slice(0,3).map(function(o,i){return '<button type="button" class="v2-ncl" data-v2nc="'+i+'"><span class="v2-nci">'+esc(ini(o.n))+'</span><span class="x"><b>'+esc(o.n)+"</b><small>"+esc(o.s)+"</small></span>"+(o.m?"<em>"+esc(o.m)+"</em>":"")+ic("chev",1.6)+"</button>"}).join(""):"")+
    '<div class="v2-ncs">Sans devis</div><button type="button" class="v2-ncl" data-v2nc="s"><span class="v2-nci">'+ic("plus",1.6)+'</span><span class="x"><b>Créer un chantier sans devis</b><small>Petit dépannage, travaux en régie…</small></span>'+ic("chev",1.6)+"</button></div>";
  evFerme(true);var w=d.createElement("div");w.className="v2-ev";w.innerHTML=h;d.getElementById("v2").appendChild(w);EVF=w;requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add("on")})});
  w.addEventListener("click",function(e){var b=e.target.closest("[data-v2nc]");if(!b)return;vibre();var k=b.dataset.v2nc;evFerme();if(k==="x")return;
    setTimeout(function(){if(k==="s")PCCH.nouveau(null);else{var o=L[+k];if(o)PCCH.nouveau({cli:o.dos,t:o.t,v:o.v,dv:String(o.d.id)})}[60,250].forEach(function(ms){setTimeout(veille,ms)})},120)})}
P.ret="M15 6l-6 6 6 6";
/* + de Devis (maquette « Nouveau devis ») : Client, Partir de (page vide / ancien devis), Annuler / Créer.
   Créer ouvre la vraie création de l'Espace : compte réel = devis en 3 étapes (PCDS) au bon client, démo = éditeur de devis.js. */
function ndClients(){var L=[];try{L=(window.PCV&&PCV.clients&&PCV.clients())||[]}catch(_){}if(L.length)return {vrai:1,L:L.map(function(c){return {id:c.id,n:c.n,s:c.t||""}})};
  var D=X.DOS||{};return {vrai:0,L:Object.keys(D).map(function(k){return {id:k,n:D[k].n||k,s:D[k].v||""}})}}
/* 26/12 CHOIX Cyril (carte) : « Plan » du Nouveau devis comme la maquette : un plan de Mes plans (ceux du client d'abord) ;
   ses pièces donnent les m² des sols, murs et plafonds dans chaque travail du devis (devis-simple.js, PCDS.plan). */
function ndPlans(cli){var L=[];try{L=JSON.parse(localStorage.getItem("pc-plans")||"[]")}catch(_){}if(!Array.isArray(L))L=[];
  L=L.filter(function(p){return p&&p.plan&&(p.plan.floors||[]).some(function(f){return (f.pieces||[]).length})});
  return L.sort(function(a,b){return (b.cli===cli?1:0)-(a.cli===cli?1:0)})}
function ndPlNom(p,C){var c=p&&p.cli?C.L.filter(function(x){return x.id===p.cli})[0]:null,n=0;(p.plan.floors||[]).forEach(function(f){n+=(f.pieces||[]).length});return {n:c?c.n:(p.nom||"Plan sans client"),s:n+" pièce"+(n>1?"s":"")}}
/* 26/12 « Partir de » comme la maquette : Une page vide / Un ancien devis / Un modèle, les devis ou modèles en lignes à choisir. */
function ndSrc(S){var P=window.PCDS;if(!P)return [];if(S.p==="anc")return (P.anciens?P.anciens():[]).slice(0,R.classList.contains("v2-se")||innerHeight<700?3:4).map(function(D,i){var n=(D.lignes||[]).length+(D.ouvrages||[]).length;return {i:i,D:D,t:D.titre||("Devis"+(D.nom?" de "+D.nom:"")),s:[D.nom,D.numero?"n° "+D.numero:"",D.total!=null?eur(+D.total)+" HT":""].filter(Boolean).join(" · ")}});
  if(S.p==="mod")return (P.modeles?P.modeles():[]).map(function(D,i){var n=(D.ouvrages||[]).length+(D.lignes||[]).length;return {i:i,D:D,t:D.nom,s:n+" ligne"+(n>1?"s":"")+(D.total!=null?" · "+eur(+D.total)+" HT":"")}});return []}
function ndFen(p0){var C=ndClients(),S={c:null,p:p0||"vide",pl:null,src:null,arm:null};
  var w=d.createElement("div");w.className="v2-ev v2-ndw";
  function corps(){var c=S.c?C.L.filter(function(x){return x.id===S.c})[0]:null;
    return '<div class="v2-evv" data-v2nd="x"></div><div class="v2-evb v2-nd" role="dialog" aria-label="Nouveau devis"><i class="v2-evp"></i><button type="button" class="v2-evx v2-ncx" data-v2nd="x" aria-label="Fermer">'+ic("croix",1.8)+'</button>'+
      '<div class="v2-ncs v2-ndk">NOUVEAU DEVIS</div><div class="v2-evt">Nouveau devis</div><div class="v2-nds">'+(S.p==="anc"?"Tout est copié, vous changez juste ce qu’il faut.":S.p==="mod"?"Les travaux sont déjà choisis, avec vos prix.":S.pl?"Vous piochez les travaux, les m² viennent du plan.":"Une page vide : vous piochez dans la bibliothèque.")+"</div>"+
      '<div class="v2-ndl"><button type="button" data-v2nd="cli"><span>Client</span><b>'+esc(c?c.n:"Choisir")+"</b>"+ic("chev",1.6)+"</button>"+(C.vrai&&window.PCDS&&PCDS.plan?'<button type="button" data-v2nd="pl"><span>Plan</span><b>'+esc(S.pl?(S.pl.cli&&S.pl.cli===S.c?ndPlNom(S.pl,C).s:ndPlNom(S.pl,C).n+" · "+ndPlNom(S.pl,C).s):"Choisir ou créer")+"</b>"+ic("chev",1.6)+"</button>":"")+"</div>"+
      (C.vrai?'<div class="v2-ncs">PARTIR DE</div><div class="v2-ndp"><button type="button" data-v2nd="p:vide" class="'+(S.p==="vide"?"on":"")+'">Une page vide</button><button type="button" data-v2nd="p:anc" class="'+(S.p==="anc"?"on":"")+'">Un ancien devis</button>'+(window.PCDS&&PCDS.modeles?'<button type="button" data-v2nd="p:mod" class="'+(S.p==="mod"?"on":"")+'">Un modèle</button>':"")+"</div>"+ndLignes():"")+
      '<div class="v2-ndb"><button type="button" data-v2nd="x">Annuler</button><button type="button" class="go" data-v2nd="ok">Créer</button></div></div>'}
  function ndLignes(){if(S.p==="vide")return "";var L=ndSrc(S);
    if(!L.length)return '<p class="v2-ndv">'+(S.p==="mod"?"Pas encore de modèle. À la fin d’un devis, touchez « Garder comme modèle ».":"Pas encore d’ancien devis sur cet appareil.")+"</p>";
    return '<div class="v2-ndl v2-ndm">'+L.map(function(x){var on=S.src===x.i,arm=S.arm===x.i;return '<div class="v2-ndi'+(on?" on":"")+'"><button type="button" data-v2nd="s:'+x.i+'"><span>'+esc(x.t)+"<small>"+esc(x.s)+"</small></span>"+(on?"<i class=\"v2-ndck\">✓</i>":"")+"</button>"+(S.p==="mod"?'<button type="button" class="v2-ndx'+(arm?" arme":"")+'" data-v2nd="sup:'+x.i+'" aria-label="Retirer ce modèle">'+(arm?"Retirer ?":ic("croix",1.6))+"</button>":"")+"</div>"}).join("")+"</div>"}
  w.innerHTML=corps();evFerme(true);d.getElementById("v2").appendChild(w);EVF=w;requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add("on")})});
  function maj(){var b=w.querySelector(".v2-evb");var n=d.createElement("div");n.innerHTML=corps();var nb=n.querySelector(".v2-evb");b.innerHTML=nb.innerHTML}
  w.addEventListener("click",function(e){var b=e.target.closest("[data-v2nd]");if(!b)return;vibre();var k=b.dataset.v2nd;
    if(k==="x"){evFerme();return}
    if(k==="cli"){if(!C.L.length){evFerme();aller("clients");return}choix(C.L.slice(0,8).map(function(c){return {l:c.n,s:c.s,go:function(){S.c=c.id;maj()}}}).concat(C.L.length>8?[{l:"Autre client…",s:"Tous vos clients",go:function(){S.c=null;evFerme();ndCree(C,S)}}]:[]));return}
    if(k==="pl"){var PL=ndPlans(S.c);choix(PL.slice(0,6).map(function(p){var o=ndPlNom(p,C);return {l:o.n,s:o.s,go:function(){S.pl=p;if(!S.c&&p.cli&&C.L.some(function(x){return x.id===p.cli}))S.c=p.cli;maj()}}}).concat(S.pl?[{l:"Sans plan",s:"Les mesures se tapent à la main",go:function(){S.pl=null;maj()}}]:[]).concat(window.PCPLANS&&PCPLANS.nouveau?[{l:"Dessiner un plan",s:"Il se range dans Mes plans",go:function(){evFerme();PCPLANS.nouveau()}}]:[]));return}
    if(k.indexOf("p:")===0){S.p=k.slice(2);S.src=null;S.arm=null;maj();return}
    if(k.indexOf("s:")===0){S.src=+k.slice(2);S.arm=null;maj();return}
    if(k.indexOf("sup:")===0){var j=+k.slice(4),mm=ndSrc(S)[j];if(!mm)return;if(S.arm!==j){S.arm=j;maj();return}PCDS.retirerModele(mm.D.id);S.arm=null;if(S.src===j)S.src=null;else if(S.src>j)S.src--;if(X.toast)X.toast("Modèle retiré",mm.D.nom);maj();return}
    if(k==="ok"){var sec=function(r){if(r){r.classList.toggle("v2-ndr",false);void r.offsetWidth;r.classList.add("v2-ndr")}};if(!S.c){sec(w.querySelector('[data-v2nd="cli"]'));return}
      if(C.vrai&&S.p!=="vide"&&S.src==null){sec(w.querySelector(".v2-ndm,.v2-ndv"));return}
      if(S.src!=null){var o=ndSrc(S)[S.src];S.D=o&&o.D;S.quoi=S.p==="mod"?"Repris du modèle « "+(o&&o.D.nom||"")+" »":"Repris du devis"+(o&&o.D.numero?" n° "+o.D.numero:"")}
      evFerme();setTimeout(function(){ndCree(C,S)},120)}})}
function ndCree(C,S){
  if(C.vrai&&window.PCDS&&PCDS.ouvrir){PCDS.ouvrir(S.c||undefined);if(S.pl&&PCDS.plan)PCDS.plan(S.pl);if(S.D&&PCDS.depuis)PCDS.depuis(S.D,S.quoi);return}
  var V=vueOld("devis"),a=V&&$$("#vd [data-vnd],.cf-go[data-dvnew]",V).filter(function(b){return !b.hidden})[0];if(!a){var F=window.PCF2;if(F&&F.cree)F.cree("devis");return}a.click();
  if(S.c){var n=0;(function go(){var sl=d.getElementById("dv-c");if(sl){if(sl.value!==S.c){sl.value=S.c;sl.dispatchEvent(new Event("change",{bubbles:true}))}return}if(n++<20)setTimeout(go,80)})()}}

/* + de l'Accueil (maquette « Créer ») : feuille du bas, Parler / Scanner en pilules puis les 6 créations en icônes ;
   le + devient × pour fermer. Chaque bouton lance la vraie création de l'Espace (PCF2.cree, #speak, PCF2.deposer). */
P.mic="M12 3.5a2.8 2.8 0 0 1 2.8 2.8v5.4a2.8 2.8 0 0 1-5.6 0V6.3A2.8 2.8 0 0 1 12 3.5z M6.5 11.5a5.5 5.5 0 0 0 11 0 M12 17v3.5";
P.scan="M4 8.5V6a2 2 0 0 1 2-2h2.5 M15.5 4H18a2 2 0 0 1 2 2v2.5 M20 15.5V18a2 2 0 0 1-2 2h-2.5 M8.5 20H6a2 2 0 0 1-2-2v-2.5 M7.5 12h9";
function crFen(){var F=window.PCF2||{},ck=true;try{ck=!F.clikyOn||F.clikyOn()}catch(_){}
  var L=[["rdv","Planning","Rendez-vous"]].concat(ck?[["predevis","Pré-devis","Pré-devis"]]:[]).concat([["devis","Devis","Devis"],["facture","Factures","Facture"],["depense","Dépenses","Dépense"],["client","Clients","Client"]]);
  var h='<div class="v2-evv" data-v2cr="x"></div><div class="v2-evb v2-cr" role="dialog" aria-label="Créer"><i class="v2-evp"></i><div class="v2-crt">Créer</div><div class="v2-crp">'+
    '<button type="button" data-v2cr="mic">'+ic("mic",1.6)+"<span>Parler</span></button>"+(ck&&F.deposer?'<button type="button" data-v2cr="scan">'+ic("scan",1.6)+"<span>Scanner</span></button>":"")+'</div><div class="v2-crg">'+
    L.map(function(x){return '<button type="button" data-v2cr="'+x[0]+'">'+ic(x[1],1.4)+"<span>"+esc(x[2])+"</span></button>"}).join("")+"</div></div>";
  evFerme(true);var w=d.createElement("div");w.className="v2-ev v2-crw";w.innerHTML=h;d.getElementById("v2").appendChild(w);EVF=w;R.classList.add("v2-cro");
  requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add("on")})});
  w.addEventListener("click",function(e){var b=e.target.closest("[data-v2cr]");if(!b)return;vibre();var k=b.dataset.v2cr;evFerme();if(k==="x")return;
    setTimeout(function(){try{if(k==="mic"){dcFen()}else if(k==="scan")F.deposer();else{var pg={devis:"devis",facture:"factures",depense:"depenses",client:"clients"}[k];if(pg&&PLUS[pg]){if(courant()!==pg)aller(pg);var n=0;(function go(){if(courant()===pg&&n>4){if(PLUS[pg]()===false)F.cree(k);return}if(n++<30)setTimeout(go,80);else F.cree(k)})()}else F.cree(k)}}catch(_){}[60,250].forEach(function(ms){setTimeout(veille,ms)})},120)})}

/* ============================== FICHE DU CHANTIER (maquette « Alpes Kiné · Chantier ») ==============================
   Carte : il vous reste · % (marge du chantier), dépenses / prévu, barre d'avancement. Onglets Préparer / Sur place / Suivre.
   Chaque ligne ouvre la vraie partie du chantier de l'Espace actuel (Fournitures, Planning, Plan, Boîte à clé, Travaux, Réserves,
   Photos, Notes, Conversation, Finances, Documents, Client) : toutes les fonctions restent les siennes. ‹ = tous les chantiers. */
P.four="M4.5 8l7.5-4 7.5 4v8.5L12 20.5l-7.5-4z M4.5 8L12 12l7.5-4 M12 12v8.5 M8.3 6l7.5 4";
P.cle="M7.5 11V8.5a4.5 4.5 0 0 1 9 0V11 M6.5 11h11a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5v-6A1.5 1.5 0 0 1 6.5 11z";
P.trav="M6.5 4h11a2.5 2.5 0 0 1 2.5 2.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4z M8.5 12.2l2.4 2.4 4.6-4.8";
P.res="M12 4.5l8.5 14.5h-17z M12 10v4 M12 16.6v.1";
P.photo="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M15.3 12.5a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0z";
P.notes="M15.5 4.5l4 4L9 19l-4.5.5L5 15z M13.5 6.5l4 4";
P.conv="M5 18.5V6.8A2.3 2.3 0 0 1 7.3 4.5h9.4A2.3 2.3 0 0 1 19 6.8v6.4a2.3 2.3 0 0 1-2.3 2.3H9z M9 9.5h6 M9 12h4";
P.eur="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z M15 9a3.5 3.5 0 1 0 0 6 M7.8 11h5.4 M7.8 13h5.4";
P.docs="M3.8 7.5A2 2 0 0 1 5.8 5.5h4l2 2h6.4a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2z";
P.pers="M15.5 8.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M5 19.5a7 7 0 0 1 14 0";
var FCHT={};/* onglet ouvert, par chantier (on revient comme on l'a laissé) */
function chVue(){var V=vueOld("chantiers");if(!V||getComputedStyle(V).display==="none")return null;var w=$("#chx>.chw-p",V);if(!w)return null;var I=window.PCCH&&PCCH.ici?PCCH.ici():null;return I&&I.c!=null&&!I.o?String(I.c):null}
function eurN(n){n=Math.round((+n||0)*100)/100;var e=Math.floor(Math.abs(n)),c=Math.round((Math.abs(n)-e)*100);return {e:(n<0?"−":"")+String(e).replace(/\B(?=(\d{3})+(?!\d))/g,"\u00a0"),c:(c<10?"0":"")+c}}
function chFiche(el){var id=chVue();if(id==null||!window.PCCH||!PCCH.v2)return null;var F=PCCH.v2(id);if(!F)return null;
  var nm=String(F.n).replace(/^Cabinet\s+/i,""),t=FCHT[id]||0;
  var jr=function(s){return String(s||"").replace(/^(lun|mar|mer|jeu|ven|sam|dim)\.?\s*/i,function(a,b){return b+". "})},f=F.four,a=F.agenda;
  var G=[
   [{k:"four",go:'[data-chwgo="four"]',i:"four",dk:f.n+f.rq>0,t:"Fournitures",s:f.liv?"livraison "+f.liv.split(" ")[0]:f.n?"à commander":f.tot?"tout est prêt":"rien à prévoir",v:f.n||f.rq||"",e:f.rq?f.rq+" à réclamer ›":f.n?"à prévoir ›":"",o:f.n>0,r:f.rq>0},
    {k:"agenda",go:'[data-chwgo="agenda"]',i:"Planning",t:"Planning",s:a.n?(a.liv?"prochaine livraison":"prochain jour"):"rien de prévu",v:a.liv?"":jr(a.j),e:a.liv?a.t:a.t},
    {k:"plan",go:'[data-chwgo="plan"]',i:"Mes plans",t:"Plan",s:"plan et murs",v:F.plan.n||"",e:F.plan.n?(F.plan.n>1?"pièces":"pièce"):"à dessiner"},
    {k:"cle",go:"[data-chwcle]",i:"cle",t:"Boîte à clé",s:F.cle.c?(F.cle.ou||"code de la boîte"):"code, accès",v:F.cle.c||"",e:F.cle.c?"":"à ajouter"}],
   [{k:"trav",go:'[data-chwgo="trav"]',i:"trav",dk:F.trav.b>0,t:"Travaux",s:F.trav.en||"travaux finis",v:F.trav.b||F.trav.a+"\u00a0%",e:F.trav.b?"à cocher ›":"fait",o:F.trav.b>0},
    {k:"res",go:'[data-chwgo="equipe"]',i:"res",dk:F.res.c+F.res.o>0,t:"Réserves",s:F.res.t||"aucune réserve",v:F.res.c||F.res.o||"",e:F.res.c?"à valider ›":F.res.o?"à lever ›":"",o:F.res.c+F.res.o>0},
    {k:"photo",go:'[data-chwgo="photo"]',i:"photo",t:"Photos",s:F.photo.t||"aucune photo",v:F.photo.n||"",e:F.photo.n?(F.photo.n>1?"photos":"photo"):""},
    {k:"notes",go:'[data-chwgo="notes"]',i:"notes",t:"Notes",s:F.notes.t||"aucune note",v:F.notes.n||"",e:F.notes.n?(F.notes.n>1?"notes":"note"):""}],
   [{k:"conv",go:"[data-chwconv]",i:"conv",dk:F.conv.nl>0,t:"Conversation",s:F.conv.n?"avec les entreprises":"pas encore de message",v:F.conv.nl||"",e:F.conv.nl?"à lire ›":"",o:F.conv.nl>0},
    {k:"fin",go:'[data-chwgo="fin"]',i:"eur",t:"Finances",s:F.pct!=null?(F.reste<0?"perte":"il vous reste"):"encaissé",v:F.pct!=null?(F.reste<0?"−":"")+Math.abs(F.pct)+"\u00a0%":"",e:""},
    {k:"docs",go:'[data-chwgo="docs"]',i:"docs",t:"Documents",s:"devis, factures",v:F.docs.n||"",e:""},
    {k:"cli",go:'[data-chwgo="cli"]',i:"pers",t:"Client",s:F.cli.t,v:"",e:""}]];
  var nb=function(g){return g.filter(function(o){return o.dk||(o.o&&o.v)}).length},T=["Préparer","Sur place","Suivre"];
  var h='<div class="v2-cd v2-tt"><div class="v2-hd"><b>'+esc(nm)+"</b><span>· Chantier</span><span class=\"sp\"></span><button type=\"button\" class=\"v2-rt\" data-v2cf=\"#ch-back\" aria-label=\"Tous les chantiers\">"+ic("ret",1.7)+"</button></div>";
  var RR=F.pct!=null?eurN(F.reste):eurN(F.rest);
  h+='<div class="v2-hero v2-chh"><div><span class="v2-cap">'+(F.pct!=null?"Il vous reste · "+F.pct+"\u00a0%":"À encaisser")+'</span><span class="g">'+RR.e+"<sup>"+RR.c+"</sup><em>"+(F.pct!=null?"€ HT":"€")+'</em></span></div><div class="d"><span class="v2-cap">Dépenses</span><b>'+Math.round(F.dep)+(F.prev?'<span class="mu"> / '+Math.round(F.prev)+" €</span>":" €")+'</b></div><i class="v2-bar"><i style="width:'+Math.max(0,Math.min(100,F.av))+'%"></i></i></div></div>';
  h+='<div class="v2-ong" role="tablist">'+T.map(function(l,i){var n=nb(G[i]);return '<button type="button" class="v2-o'+(i===t?" on":"")+'" role="tab" aria-selected="'+(i===t)+'" data-v2ct="'+i+'" data-v2cid="'+esc(id)+'">'+l+(n&&i!==t?"<i>"+n+"</i>":"")+"</button>"}).join("")+"</div>";
  var Ls=G[t],haut=118+48+12,dispo=plusHaut()-10-haut,der=F.der&&dispo-Ls.length*54>=72,lh=Math.max(54,Math.min(64,Math.floor((dispo-(der?72:0))/Ls.length)));
  el._CF=Ls;
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px;--lg:0">'+Ls.map(function(o,i){return '<button type="button" class="v2-l" data-v2cl="'+i+'"><span class="ic'+(o.dk?" dk":"")+'">'+(o.dk?"<span>"+ic(o.i,1.5)+"</span>":ic(o.i,1.4))+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r">'+(o.v!==""&&o.v!=null?"<b>"+esc(String(o.v))+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":o.o?" or":"")+'">'+esc(o.e||"")+"</span></div></button>"}).join("")+"</div>";
  if(der)h+='<div class="v2-cd v2-li v2-der"><button type="button" class="v2-l" data-v2cf=\'[data-chwgo="photo"]\'><span class="ic">'+ic("photo",1.4)+'</span><div class="x"><span class="v2-cap">Dernièrement · '+esc(F.der.t)+"</span><b>"+esc(F.der.s)+'</b></div><div class="r"><span class="v2-cap or">à voir ›</span></div></button></div>';
  return h}
/* ============================== FICHES EN FENÊTRE (client, salarié, véhicule…) ==============================
   Maquette « Cabinet Alpes Kiné · Client » : ‹ + nom · genre, carte (où on en est), boutons Appeler / SMS / E-mail / Y aller,
   puis les lignes. La vraie fenêtre de l'Espace reste ouverte dessous (invisible) : ses tuiles deviennent les lignes, et
   toucher une ligne, un bouton ou ‹ appuie sur le vrai (toutes ses fonctions gardées). Une fenêtre sans tuiles (formulaire)
   s'affiche telle qu'elle est, comme avant. */
var FXL=null,FXP=0,FXK="";
function fxTuiles(){var xi=d.getElementById("x-in");if(!xi)return [];return $$(".rs-t",xi).filter(function(b){if(b.parentElement&&b.parentElement.closest(".rs-t"))return false;return !b.hidden&&b.getClientRects().length&&!b.classList.contains("vide")&&!b.closest(".pl-genres")})}
var FXV=null;function fxCle(){return xTitre()+"|"+txt(d.getElementById("x-s"))}
function fxDv(){var xi=d.getElementById("x-in");return !!(xi&&$(":scope>.dv-pc",xi))}
function fxDoc(){var xi=d.getElementById("x-in");return !!(xi&&$(":scope>.pdf",xi)&&$$("#x-foot button").some(function(b){return !b.hasAttribute("data-xclose")}))}
function fxOk(){if(!xOn()||hpOk()||ficheVue()||R.classList.contains("v2-mcl"))return false;if($(".sheet.on:not(#xsheet),.pcov:not([hidden])"))return false;if(FXV){if(FXV===fxCle())return false;FXV=null}if(fxDoc())return true;if($$("#x-in input:not([type=hidden]),#x-in select,#x-in textarea").some(function(x){return x.getClientRects().length}))return false;if(fxDv())return true;var T1=fxTuiles();return T1.length>=2||(T1.length===1&&/€/.test(txt($("small",T1[0]))))}
function fxGenre(){var v=courant(),t=xTitre();if($("#x-in [data-cl2],#x-in [data-csup]"))return "Client";if(PAGEF[v]&&t!==PAGEF[v])return {monequipe:"Équipe",vehicules:"Véhicule",plans:"Plan"}[v];return ""}
function fxClic(el){if(!el)return;var g=el.dataset&&el.dataset.rfg;if(g&&g.indexOf("px:")===0){var px=$$("#xsheet [data-rfpx]").filter(function(x){return x.dataset.rfpx===g.slice(3)})[0];if(px)el=px}el.click();[20,90,200,450].forEach(function(ms){setTimeout(veille,ms)})}
var STFR={issued:"à envoyer",created:"à envoyer",sent:"envoyé",accepted:"accepté",rejected:"refusé",paid:"payée",partial:"en partie payée"};
function fxRendu(){var T=fxTuiles(),xs=$("#xsheet"),H=xs&&$(".rfhero",xs),XA=xs?$$(".rf-xa",xs).filter(function(b){return b.getClientRects().length}):[],FT=$$("#x-foot button").filter(function(b){return !b.hasAttribute("data-xclose")&&!b.hidden&&b.getClientRects().length});
  var t=xTitre(),sous=txt(d.getElementById("x-s")),ge=fxGenre(),bk=d.getElementById("x-back");
  var cap=H?txt($(".rfh-k",H)):"",n=H?(function(e){if(!e)return "";var c=e.cloneNode(true);$$("em,small",c).forEach(function(x){x.textContent=" "+x.textContent});return txt(c)})($(".rfh-n",H)):"",rs=H?txt($(".rf-s",H)):"",big=n,et="";
  if(H&&$(".rfh-mot",H)){var pp=n.split(" · "),pe=pp.filter(function(x){return /\d.*€/.test(x)})[0];if(pe){big=pe;et=pp.filter(function(x){return x!==pe}).join(" · ")}else{big="";et=n}}
  if(!H&&ge==="Client"&&!big){var TT=T.map(function(b){return [txt($("b",b)),txt($(".iv-d",b)||b)]}),pk=TT.filter(function(x){return x[0]==="Devis validés"&&/€/.test(x[1])})[0]||TT.filter(function(x){return x[0]==="Pré-devis"&&/€/.test(x[1])})[0];
    if(pk){var mq=/(\d[\d\s\u00a0\u202f.,]*€)/.exec(pk[1]);if(mq){big=mq[1].trim();var rest=pk[1].slice(pk[1].indexOf(mq[1])+mq[1].length).replace(/^[\s·]+/,"").split(" · ")[0];et=STFR[rest]||rest}}}
  var DL=!H&&!big&&T.length&&T.every(function(b){return /€/.test(txt($("small",b)))&&$("q",b)}),dlT="";
  if(DL){var tot=0,nOk=0;T.forEach(function(b){if(/refus|annul/i.test(txt($("small",b))))return;var m=/([\d\s\u00a0\u202f.,]+)€/.exec(txt($("small",b)));if(m){var v=parseFloat(m[1].replace(/[\s\u00a0\u202f]/g,"").replace(",","."));if(isFinite(v)){tot+=v;nOk++}}});
    var nom=/factur/i.test(t)?(T.length>1?"factures":"facture"):/pré-devis/i.test(t)?"pré-devis":"devis";big=T.length+" "+nom;if(nOk)dlT=eur(Math.round(tot*100)/100)}
  var hc=sous||cap;var dvT="";if(fxDv()){var mt=/Total TTC\s*([\d\s\u00a0\u202f.,]+€)/.exec(rs);if(mt)dvT=mt[1];var sp2=sous.split(" · ");var mm=/^(.*?)\s·\s(.+)$/.exec(t);if(mm){ge=mm[1];t=mm[2]}else if(sp2.length>1){ge=t;t=sp2[0];hc=sp2.slice(1).join(" · ")}}if(fxDoc()&&!T.length){var sp=sous.split(" · ").filter(function(x){return !/€/.test(x)});ge=t;t=sp[0]||t;hc=sp.slice(1).join(" · ")||cap;var st0=$$("#xsheet .rf-xst .rf-on");if(st0.length)et=txt(st0[st0.length-1]).toLowerCase()}
  var h='<div class="v2-cd v2-tt v2-xt"><div class="v2-hd"><button type="button" class="v2-rt l" data-v2xb aria-label="Retour">'+ic("ret",1.7)+"</button><b>"+esc(t)+"</b>"+(ge?"<span>· "+esc(ge)+"</span>":"")+'<span class="sp"></span></div>';
  h+='<div class="v2-hero"'+(H?' data-v2xh':'')+'><div><span class="v2-cap">'+esc(hc)+"</span>"+(big?'<span class="g">'+esc(big.replace(/\s?(HT|TTC)$/,""))+((/(HT|TTC)$/.exec(big)||[])[1]?"<em>"+/(HT|TTC)$/.exec(big)[1]+"</em>":"")+"</span>":'<span class="g mot">'+esc(rs||cap)+"</span>")+"</div>"+(dlT?'<div class="d"><span class="v2-cap">Total</span><b>'+esc(dlT)+"</b></div>":"")+(et?'<div class="d"><span class="v2-cap">État</span><b class="or">'+esc(et.charAt(0).toLowerCase()+et.slice(1))+"</b></div>":dvT?'<div class="d"><span class="v2-cap">Total TTC</span><b>'+esc(dvT)+"</b></div>":"")+"</div></div>";
  if(XA.length)h+='<div class="v2-cd v2-xa">'+XA.map(function(b,i){return '<button type="button" data-v2xa="'+i+'">'+(($("svg",b)||{}).outerHTML||"")+"<span>"+esc(txt($("small",b))||txt(b))+"</span></button>"}).join("")+"</div>";
  var DVM=!T.length&&fxDv();if(DVM){var xi=d.getElementById("x-in");T=[];
    $$(":scope>.dv-alerte,:scope>.cf-ou",xi).forEach(function(a){T.push({b:txt($("b",a)).replace(/^⚠\s*/,""),s:txt($("span,small",a)),v:"",e:"",dk:1,vue:1,ic:"res"})});
    var op=$("[data-openclient]",xi);if(op)T.push({b:txt($(".dv-plan-t b",xi))||"Le plan",s:txt($(".dv-plan-t small",xi)),v:"",e:"ouvrir ›",el:op,ic:"Mes plans"});
    $$(":scope>.dv-pc",xi).forEach(function(sec){var pc=txt($("h3",sec)).replace(/\s[\d\s\u00a0\u202f.,]+€.*$/,"");$$(".dv-li",sec).forEach(function(li){var sm=$$(".tx small",li),v=$(".tx .dv-v",li),md=$("[data-dvl]",li);
      T.push({b:txt($(".tx b",li)),s:[pc,sm[0]?txt(sm[0]):""].filter(Boolean).join(" · "),v:txt($(".cf-m b",li)),e:v?"à vérifier":md?"modifier ›":"",r:!!v,el:md,vue:!md,ic:"Devis"})})});
    var ad=$("[data-dvadd]",xi);if(ad)T.push({b:"Ajouter une ligne",s:"depuis vos prix ou à la main",v:"",e:"",el:ad,ic:"plus"});
    var tv=$$(".dv-tva [data-dvtva]",xi);if(tv.length)T.push({tva:tv,b:"TVA",s:"",ic:"eur"});
    var ak=$("details.dv-ask",xi);if(ak)T.push({b:"La demande du client",s:"ce qu’il a demandé",v:"",e:"voir ›",vue:1,ic:"pers"})}
  var DOC=!T.length&&!DVM&&fxDoc();if(DOC){var xi=d.getElementById("x-in"),pm=$(".pcm-reste",xi),st=$$("#xsheet .rf-xst .rf-on"),ets=st.length?txt(st[st.length-1]).toLowerCase():"";
    T=[];var pdf=$(":scope>.pdf",xi),pc=pdf&&$(".pdf-c",pdf);
    if(pc){var pk=$$(".pdf-k",pc),pb=$("b",pc);if(pb)T.push({b:txt(pb),s:pb.nextElementSibling&&!pb.nextElementSibling.classList.contains("pdf-k")?txt(pb.nextElementSibling):"",v:"",e:pk[0]?txt(pk[0]).toLowerCase():"",vue:1,ic:"pers"})}
    if(pdf)$$("tbody tr",pdf).forEach(function(tr){var td=$$("td",tr);if(td.length>=2)T.push({b:txt(td[0]),s:td.length>2?td.slice(1,-1).map(txt).join(" · "):"",v:txt(td[td.length-1]),e:"",vue:1,ic:"Factures"})});
    if(pm)T.push({b:txt($("b",pm)),s:txt($("span>small",pm)),v:txt($("strong>span",pm)),e:txt($("strong>small",pm)),el:pm,ic:"eur"});
    $$(":scope>button,:scope>.card button,:scope>.cf-l button",xi).filter(function(b){return b!==pm&&b.getClientRects().length&&!b.closest(".pdf")}).forEach(function(b){T.push({b:txt($("b",b))||txt(b),s:txt($("small",b)),v:"",e:"",el:b,ic:"Devis"})});
    T.push({b:"Voir "+(/facture|avoir/i.test(ge+" "+t)?"la facture":"le document"),s:"comme le client la reçoit",v:"",e:"voir ›",vue:1,ic:"ecran"});
    if(ets&&!et){et=ets}}
  /* 25/12 fiche client comme la maquette (choix du coordinateur) : ses pré-devis, devis et factures en lignes, par partie,
     puis Coordonnées, Supprimer et les autres tuiles. Toucher un document = la vraie ligne de clients.js (posée cachée dans la fiche puis touchée). */
  var CLI=!T.length?false:(function(){var xi=d.getElementById("x-in"),f2=xi&&$(".cl-f2",xi),FC0=null;try{FC0=PCX.cf.fc()}catch(_){}if(!f2||!FC0||FC0.charge||FC0.k!==f2.getAttribute("data-c"))return false;
    var O=[],tu={},SEC=[["pre","Pré-devis","pre"],["dv","Devis","dv"],["fa","Factures","fa"]],max=innerHeight<700?2:3;
    T.forEach(function(b){var k=b.getAttribute("data-cl2");if(k)tu[k]=b});
    SEC.forEach(function(S){var w=d.createElement("div");w.innerHTML=FC0.seg[S[0]]||"";var L=$$(".cf-li",w);if(!L.length)return;O.push({sec:S[1]});
      L.slice(0,max).forEach(function(li){var hh=li.outerHTML,sm=txt($(".tx small",li)).replace(/\s*·\s*Voir le PDF$/,""),pl=$(".cf-m .pill",li);
        O.push({b:txt($(".tx b",li)).replace(/\s+n°\s*/i," "),s:sm,v:txt($(".cf-m b",li)),e:pl?txt(pl):"",ic:S[0]==="fa"?"Factures":S[0]==="pre"?"Pré-devis":"Devis",go:function(){var x=d.getElementById("x-in"),c=x&&$(".cl-f2",x);if(!c)return;var h2=d.createElement("div");h2.hidden=true;h2.className="v2-clh";h2.innerHTML=hh;c.appendChild(h2);var bt=$("button",h2);if(bt)bt.click();setTimeout(function(){if(h2.parentNode)h2.parentNode.removeChild(h2)},50)}})});
      if(L.length>max&&tu[S[2]])O.push({b:"Voir les "+L.length,s:S[1].toLowerCase()+" de ce client",v:"",e:"voir ›",el:tu[S[2]],ic:"plus"})});
    /* 26/12 « Ses plans » (maquette) : les plans de Mes plans rangés à ce client ; aucun = « Dessiner son plan » (le plan de ce client, créé à la volée) */
    var PLS=window.PCPLANS&&PCPLANS.duClient?PCPLANS.duClient(FC0.k):null;
    if(PLS){O.push({sec:"Plans"});PLS.slice(0,max).forEach(function(pl,pi){var n=0;((pl.plan&&pl.plan.floors)||[]).forEach(function(f){n+=(f.pieces||[]).length});
        O.push({b:PLS.length>1?"Plan "+(pi+1):"Son plan",s:(n?n+" pièce"+(n>1?"s":""):"Pas encore dessiné")+(pl.maj||pl.cree?" · "+new Date(pl.maj||pl.cree).toLocaleDateString("fr-FR",{day:"numeric",month:"short"}):""),v:"",e:"voir ›",ic:"Mes plans",go:function(){clPlan(function(){PCPLANS.ouvrir(pl.id)})}})});
      if(!PLS.length&&PCPLANS.ouvrirPour)O.push({b:"Dessiner son plan",s:"Pièces, cotes et photos par mur",v:"",e:"créer ›",ic:"Mes plans",go:function(){clPlan(function(){PCPLANS.ouvrirPour(FC0.k)})}})}
    if(!O.length)return false;O.push({sec:"Client"});
    T.forEach(function(b){var k=b.getAttribute("data-cl2");if(k==="pre"||k==="dv"||k==="fa")return;var sv=$(".rs-i svg",b)||$("svg",b);O.push({b:txt($("b",b)),s:$$("small,q",b).map(txt).filter(Boolean).join(" · "),v:"",e:"",el:b,svg:sv?sv.outerHTML:""})});
    T=O;return true})();
  var haut=118+12+(XA.length?74+12:0),bas=FT.length?74:24,dispo=innerHeight-fxTop()-haut-bas+(CLI?T.filter(function(x){return x.sec}).length*18:0),nT=T.length,par=Math.max(1,Math.floor(dispo/58)),pages=nT>par?Math.max(1,Math.floor((dispo-40)/58)):nT,np=Math.ceil(nT/pages);if(FXP>=np)FXP=np-1;if(FXP<0)FXP=0;
  var M=T.slice(FXP*pages,FXP*pages+pages),lh=np>1?58:Math.max(58,Math.min(68,Math.floor(dispo/Math.max(1,M.length))));
  FXL={T:T,XA:XA,FT:FT,H:H};
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px;--lg:0">'+M.map(function(b,i){var ii=FXP*pages+i;if(DVM&&b.tva)return '<div class="v2-l v2-tvl"><span class="ic">'+ic(b.ic,1.4)+'</span><div class="x"><b>TVA</b></div><div class="v2-tvs">'+b.tva.map(function(x,k){return '<button type="button" data-v2xt="'+k+'" class="'+(x.getAttribute("aria-selected")==="true"?"on":"")+'">'+esc(txt(x))+'</button>'}).join('')+'</div></div>';if(CLI&&b.sec)return '<div class="v2-lsec">'+esc(b.sec)+"</div>";if(DOC||DVM||CLI)return '<button type="button" class="v2-l" data-v2xl="'+ii+'"><span class="ic'+(b.dk?' dk':'')+'">'+(b.svg?b.svg:b.dk?'<span>'+ic(b.ic,1.5)+'</span>':ic(b.ic,1.4))+'</span><div class="x"><b>'+esc(b.b)+'</b><span class="v2-cap">'+esc(b.s)+'</span></div><div class="r">'+(b.v?'<b>'+esc(b.v)+'</b>':'')+'<span class="v2-cap '+(b.r?'rg':'or')+'">'+esc(b.e)+'</span></div></button>';if(DOC)return '<button type="button" class="v2-l" data-v2xl="'+ii+'"><span class="ic">'+ic(b.ic,1.4)+'</span><div class="x"><b>'+esc(b.b)+'</b><span class="v2-cap">'+esc(b.s)+'</span></div><div class="r">'+(b.v?'<b>'+esc(b.v)+'</b>':'')+'<span class="v2-cap or">'+esc(b.e)+'</span></div></button>';var q=txt($("q",b)),sm=$$("small",b).map(txt).filter(Boolean).join(" · "),pp=q?q.split(" · "):[],pe=pp.filter(function(x){return /\d.*€/.test(x)})[0],rest=pp.filter(function(x){return x!==pe}),e2=pe&&rest.length?rest.pop():"";var sps=sm.split(" · ");if(!pe&&q&&sps.length>1&&/\d.*€/.test(sps[0])){pe=sps[0];e2=sps.slice(1).join(" · ");sm="";rest=pp.filter(function(x){return !/^(Voir|Ouvrir)/i.test(x)})}var tnm=txt($("b",b)).replace(/\s+n°\s*/i," ");
    var sv=($(".rs-i svg",b)||$("svg",b)),al=!!$(".rs-n,.chw-b,.al,[class*=badge]",b)||b.classList.contains("al");
    return '<button type="button" class="v2-l" data-v2xl="'+ii+'"><span class="ic'+(al?" dk":"")+'">'+(sv?(al?"<span>"+sv.outerHTML+"</span>":sv.outerHTML):ic("Devis",1.4))+'</span><div class="x"><b>'+esc(tnm||txt($("b",b))||txt(b))+'</b><span class="v2-cap">'+esc([sm].concat(rest).filter(Boolean).join(" · "))+'</span></div><div class="r">'+(pe?"<b>"+esc(pe)+"</b>":"")+'<span class="v2-cap or">'+esc(e2)+"</span></div></button>"}).join("")+"</div>";
  if(np>1)h+='<div class="v2-pgr"><button type="button" data-v2xp="-1" aria-label="Page d’avant"'+(FXP?"":" disabled")+">"+ic("ret",1.7)+"</button><span>"+(FXP+1)+" / "+np+'</span><button type="button" data-v2xp="1" aria-label="Page d’après"'+(FXP<np-1?"":" disabled")+">"+ic("chev",1.7)+"</button></div>";
  if(FT.length)h+='<div class="v2-xft">'+FT.slice(0,2).map(function(b,i){return '<button type="button" class="'+(b.classList.contains("go")||i===FT.length-1?"pl":"")+'" data-v2xf="'+i+'">'+esc(txt($("span",b))||txt(b))+"</button>"}).join("")+"</div>";
  return h}
/* ouvrir le plan depuis la fiche client par un bouton posé caché dans la fiche (« › ») : la fiche est gardée et la croix du plan y revient */
function clPlan(fn){var x=d.getElementById("x-in"),c=x&&$(".cl-f2",x);if(!c){fn();return}var bt=d.createElement("button");bt.type="button";bt.hidden=true;bt.textContent="Plan ›";
  bt.addEventListener("click",function(){setTimeout(function(){if(bt.parentNode)bt.parentNode.removeChild(bt)},0);fn()});c.appendChild(bt);bt.click()}
function fxVue(on){var b=d.getElementById("v2-xvb");if(on&&!b){b=d.createElement("button");b.type="button";b.id="v2-xvb";b.setAttribute("aria-label","Retour à la fiche");b.innerHTML=ic("ret",1.7);R.appendChild(b);b.addEventListener("click",function(){vibre();FXV=null;fxVue(false);veille()})}if(b)b.hidden=!on}
function fxTop(){var hb=$(".v2-haut",V);return hb?Math.max(10,hb.getBoundingClientRect().top-3):10}
function fxMaj(on){var L=$(".v2-xl",V);if(!on){if(L&&!L.hidden){L.hidden=true;L._h="";FXK=""}return}
  if(!L){L=d.createElement("div");L.className="v2-xl";V.appendChild(L);L.addEventListener("click",function(e){var b,t=e.target,F=FXL||{};
    if((b=t.closest("[data-v2xb]"))){vibre();var bk=d.getElementById("x-back");if(bk&&!bk.hidden)fxClic(bk);else fxClic($("#x-foot [data-xclose]")||d.getElementById("x-close"));return}
    if((b=t.closest("[data-v2xl]"))){vibre();var o=F.T&&F.T[+b.dataset.v2xl];if(o&&o.go){o.go();[120,400].forEach(function(ms){setTimeout(veille,ms)});return}if(o&&o.vue){FXV=fxCle();fxVue(true);veille();return}fxClic(o&&o.el?o.el:o);return}
    if((b=t.closest("[data-v2xt]"))){vibre();var tl=(F.T||[]).filter(function(x){return x.tva})[0];if(tl)fxClic(tl.tva[+b.dataset.v2xt]);return}
    if((b=t.closest("[data-v2xa]"))){vibre();fxClic(F.XA&&F.XA[+b.dataset.v2xa]);return}
    if((b=t.closest("[data-v2xf]"))){vibre();fxClic(F.FT&&F.FT[+b.dataset.v2xf]);return}
    if((b=t.closest("[data-v2xh]"))){vibre();fxClic(F.H);return}
    if((b=t.closest("[data-v2xp]"))){vibre();FXP+=+b.dataset.v2xp;L._h="";fxMaj(true)}})}
  var k=xTitre()+"|"+(d.getElementById("x-s")||{}).textContent;if(k!==FXK){FXK=k;FXP=0}
  L.hidden=false;L.style.top=fxTop()+"px";var h=fxRendu();if(L._h!==h){L._h=h;L.innerHTML=h}}
function chClic(sel){var V=vueOld("chantiers"),w=V&&$("#chx>.chw-p",V),b=w&&$(sel,w);if(!b&&sel==="#ch-back")b=$("#ch-back");if(b){b.click();[20,90,200,450].forEach(function(ms){setTimeout(veille,ms)})}return !!b}

V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest(".v2-pg");if(!pg)return;var v=pg.dataset.v;
  if((b=t.closest("[data-v2ct]"))){vibre();FCHT[b.dataset.v2cid]=+b.dataset.v2ct;remplir(v);return}
  if((b=t.closest("[data-v2cl]"))){var oc=pg._CF&&pg._CF[+b.dataset.v2cl];vibre();if(oc)chClic(oc.go);return}
  if((b=t.closest("[data-v2cf]"))){vibre();chClic(b.dataset.v2cf);return}
  if((b=t.closest("[data-v2dv]"))){var k=b.dataset.v2dv;vibre();if(/^lk/.test(k)){dvLkAct(k,b);return}if(k==="cat")aller("produits");else if(k==="pre")aller("predevis");else if(k==="cli")aller("clients");else ndFen(k==="nv"?"vide":k);return}
  if((b=t.closest("[data-v2o]"))){var T=pg._T&&pg._T[+b.dataset.v2o];vibre();if(T&&T.go){T.go();remplir(v);return}if(v==="factures"&&FAREC){FAREC=0;ssS("pc-v2-farec","0")}if(T&&T.el&&!T.el.isConnected){var T2=lireTabs(v,vueOld(v))[+b.dataset.v2o];if(T2)T=T2}if(T&&T.el){T.el.click();[0,120,400].forEach(function(ms){setTimeout(function(){remplir(v)},ms)})}return}
  if(t.closest("[data-v2tel]")){vibre();location.href="tel:"+t.closest("[data-v2tel]").dataset.v2tel;return}
  if(t.closest(".v2-ld [data-v2ya]"))return;
  if(t.closest("[data-v2lenv]")){vibre();ldEnvoi(t.closest("[data-v2lenv]"));return}
  if((b=t.closest("[data-v2l]"))&&b.querySelector(".v2-ld")&&!t.closest("[data-v2lo]")&&!R.classList.contains("v2-grand")){vibre();ldBascule(b);return}
  if((b=t.closest("[data-v2l]"))){var o=pg._L&&pg._L[+b.dataset.v2l];vibre();if(o&&o.go){o.go();return}var el=o&&ligneVive(o);if(el&&el.dataset.rfg&&el.dataset.rfg.indexOf("px:")===0){var k=el.dataset.rfg.slice(3),Vo=el.closest(".view")||d,px=$$("[data-rfpx]",Vo).filter(function(x){return x.dataset.rfpx===k})[0];if(px)el=px}if(el){el.click();[20,90,200].forEach(function(ms){setTimeout(veille,ms)})}return}
  if((b=t.closest("[data-v2g]"))){vibre();R.classList.toggle("v2-grand",b.dataset.v2g==="1");remplir(v);pg.scrollTop=0;return}
  if((b=t.closest("[data-v2pg]"))){PGN[pg._k]=(PGN[pg._k]||0)+(+b.dataset.v2pg);vibre();remplir(v);return}});


/* ============================== PLANNING ==============================
   Maquette : carte « Planning · détail » (Jour : bande des 5 jours ; Semaine : semaine N + ‹ › ; Mois : mois + ‹ ›),
   onglets Jour · Semaine · Mois · Carte · Équipe, puis le contenu. Vraies données du planning (A.evs) ; toucher un chantier =
   Déplacer / Retirer comme avant, un rendez-vous avec adresse = Y aller, + = nouveau rendez-vous (mêmes fonctions qu'avant). */
var PT2=ssG("pc-v2-pl","jour"),SELP=0,SEMP=0,MOISP=0;
var JC3=["DIM","LUN","MAR","MER","JEU","VEN","SAM"],MO3=["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
function rfp(code){var pl=d.getElementById("rfpl");if(!pl)return false;var a=d.createElement("span");a.dataset.rfp=code;a.hidden=true;pl.appendChild(a);try{a.click()}finally{a.remove()}return true}
function lundi(x){var y=new Date(x),j=(y.getDay()+6)%7;y.setDate(y.getDate()-j);return y}
function numSem(x){var t=new Date(Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())),j=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-j);var y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function chId(e){return estCh(e)&&e.x&&e.x.ch&&(X.CH||{})[e.x.ch]&&window.PCCH&&PCCH.gerer?e.x.ch:""}
function agVert(){return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-width="1.6"><path d="M14 4h6v6 M10 20H4v-6 M20 4l-6.5 6.5 M4 20l6.5-6.5"/></svg>'}
function pager(k){return '<span class="v2-pp"><button type="button" data-v2pp="'+k+':-1" aria-label="Avant">'+ic("ret",1.7)+'</button><button type="button" data-v2pp="'+k+':1" aria-label="Après">'+ic("chev",1.7)+"</button></span>"}
function ongletsPl(){return '<div class="v2-ong" role="tablist">'+[["jour","Jour"],["semaine","Semaine"],["mois","Mois"],["carte","Carte"],["equipe","Équipe"]].map(function(o){var on=PT2===o[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2pt="'+o[0]+'">'+o[1]+"</button>"}).join("")+"</div>"}
function bande5(j,attr){var k0=iso(auj()),h='<div class="v2-5j" '+attr+'>';for(var i=-2;i<=2;i++){var x=plusJ(j,i),k=iso(x);
  h+='<button type="button" class="v2-j'+(i===0?" on":"")+(k<k0?" pas":"")+'" data-v2pd="'+i+'" aria-label="'+esc(JL[x.getDay()]+" "+x.getDate())+'"><small>'+JC[x.getDay()]+"</small><b>"+x.getDate()+"</b></button>"}return h+"</div>"}
/* Carte du Planning : LA carte de l'Espace (#pcmap, mêmes repères, mêmes fonctions) posée dans la page, sans ses boutons ;
   toucher un repère = son nom sur la carte (maquette) + sa petite fiche en bas (Ouvrir le devis, Voir le chantier, Itinéraire). */
var MAPE=null,PINC=null,MAPO=null,MAPZ=0;
function carteDans(z){MAPE=MAPE||d.getElementById("pcmap");PINC=PINC||d.getElementById("pin-card");if(!MAPE)return;
  if(!MAPO)MAPO={m:[MAPE.parentNode,MAPE.nextSibling],c:PINC?[PINC.parentNode,PINC.nextSibling]:null,h0:PINC?PINC.innerHTML:""};
  MAPE.classList.add("v2-map");["position:absolute","top:0","left:0","right:0","bottom:0","height:auto","width:auto","margin:0"].forEach(function(r){var q=r.split(":");MAPE.style.setProperty(q[0],q[1],"important")});z.appendChild(MAPE);if(PINC){PINC.classList.add("v2-pinc");PINC.classList.toggle("on",PINC.innerHTML!==MAPO.h0);z.appendChild(PINC)}
  MAPE.style.height="";setTimeout(function(){try{window.dispatchEvent(new Event("resize"))}catch(e){}if(!MAPZ){MAPZ=1;var b=MAPE.querySelector('.pcm-b[data-z="zone"]');if(b)b.click()}},60)}
function carteRend(){if(!MAPE||!MAPO||!MAPE.closest("#v2"))return;try{MAPO.m[0].insertBefore(MAPE,MAPO.m[1]&&MAPO.m[1].parentNode===MAPO.m[0]?MAPO.m[1]:null);if(PINC&&MAPO.c)MAPO.c[0].insertBefore(PINC,MAPO.c[1]&&MAPO.c[1].parentNode===MAPO.c[0]?MAPO.c[1]:null)}catch(e){}MAPE.classList.remove("v2-map");["position","top","left","right","bottom","height","width","margin"].forEach(function(q){MAPE.style.removeProperty(q)});if(PINC)PINC.classList.remove("v2-pinc","on")}
d.addEventListener("click",function(e){if(PINC&&MAPO&&e.target.closest&&e.target.closest("#v2 .v2-map")){var surRep=!!e.target.closest(".pcx");if(surRep)vibre();setTimeout(function(){PINC.classList.toggle("on",surRep&&PINC.innerHTML!==MAPO.h0)},30)}if(e.target.closest&&e.target.closest("#v2 .v2-pinc button"))[60,200].forEach(function(ms){setTimeout(veille,ms)})},true);
RENDU.planning=function(v,el){var t=auj(),k0=iso(t),h="",T={};
  if(R.classList.contains("v2-grand"))return plGrand(el);
  if(PT2==="jour"||PT2==="carte"){var j=plusJ(t,SELP),kj=iso(j),E=evs(kj),dt=PT2==="carte"?evs(k0).length+" aujourd’hui":(kj===k0?E.length+" aujourd’hui":E.length+" rendez-vous");
    h+='<div class="v2-cd v2-jr"><div class="v2-hd"><b>Planning</b><span>· '+esc(dt)+'</span><span class="sp"></span><button type="button" class="v2-ag" data-v2pl="agr" aria-label="Agrandir">'+agVert()+"</button></div>"+bande5(j,"data-v2pj")+"</div>"+ongletsPl();
    if(PT2==="carte"){var pt0=plusHaut(),hm=Math.max(180,pt0-10-(118+48+12));return h+'<div class="v2-cd v2-mapz" style="height:'+hm+'px"></div>'}
    h+='<div class="v2-st">'+esc(kj===k0?"Aujourd’hui · ":kj===iso(plusJ(t,1))?"Demain · ":"")+esc(cap(JL[j.getDay()])+" "+j.getDate())+"</div>";
    if(!E.length)return h+'<div class="v2-cd v2-vd"><b>Journée libre</b>Rien de prévu ce jour-là</div>';
    var pt=plusHaut(),dispo=pt-10-(118+48+46),n=E.length,par=Math.max(1,Math.floor(dispo/52)),M=E.slice(0,n>par?par-1:n),lh=Math.max(52,Math.min(62,Math.floor(dispo/M.length)));
    el._E=E;el._k=kj;
    h+='<div class="v2-cd v2-li v2-lp" style="--lh:'+lh+'px">'+M.map(function(e,i){return '<button type="button" class="v2-l" data-v2pe="'+i+'"><span class="ic">'+ic(icEv(e),1.4)+'</span><div class="x"><b>'+esc(e.t)+"</b><small>"+esc(e.w||"")+'</small></div><div class="r"><b>'+esc(hh(e.s))+"</b><small>"+esc(e.e?hh(e.e):"")+"</small></div></button>"}).join("")+
      (M.length<n?'<button type="button" class="v2-l v2-pl-p" data-v2pl="jourfen"><span class="ic">'+ic("plus",1.4)+'</span><div class="x"><b>Et '+(n-M.length)+" autre"+(n-M.length>1?"s":"")+'</b><small>Voir toute la journée</small></div></button>':"")+"</div>";
    return h}
  if(PT2==="semaine"){var l0=plusJ(lundi(t),SEMP*7),l6=plusJ(l0,6),ns=numSem(l0);
    var per=l0.getMonth()===l6.getMonth()?l0.getDate()+" – "+l6.getDate()+" "+MO3[l6.getMonth()]:l0.getDate()+" "+MO3[l0.getMonth()]+" – "+l6.getDate()+" "+MO3[l6.getMonth()];
    h+='<div class="v2-cd v2-tt"><div class="v2-hd"><b>Planning</b><span>· semaine '+ns+'</span><span class="sp"></span><button type="button" class="v2-ag" data-v2pl="agr" aria-label="Agrandir">'+agVert()+'</button></div><div class="v2-hero"><div><span class="v2-cap">Semaine '+ns+'</span><span class="g">'+esc(per)+"</span></div>"+pager("sem")+"</div></div>"+ongletsPl();
    var J=[];for(var i=0;i<7;i++){var x=plusJ(l0,i),k=iso(x),L=evs(k);if(L.length)J.push({x:x,k:k,L:L})}
    if(!J.length)return h+'<div class="v2-cd v2-vd"><b>Semaine libre</b>Rien de prévu cette semaine</div>';
    var pt2=plusHaut(),dispo2=pt2-10-(118+48+12),par2=Math.max(1,Math.floor(dispo2/58)),M2=J.slice(0,par2),lh2=Math.max(58,Math.min(70,Math.floor(dispo2/M2.length)));el._J=J;
    h+='<div class="v2-cd v2-li v2-ls" style="--lh:'+lh2+'px">'+M2.map(function(o,i){var e=o.L[0],auj0=o.k===k0;
      var hs=o.L.length===1?'<span>'+ic(icEv(e),1.5)+esc(hh(e.s))+" "+esc((e.w||"").split(" · ").slice(-1)[0])+(e.e?" · jusqu’à "+esc(hh(e.e)):"")+"</span>":o.L.slice(0,5).map(function(q){return "<span>"+ic(icEv(q),1.5)+esc(hh(q.s))+"</span>"}).join("");
      return '<button type="button" class="v2-l" data-v2ps="'+i+'"><span class="ic'+(auj0?" auj":"")+'"><small>'+JC3[o.x.getDay()]+"</small><b>"+o.x.getDate()+'</b></span><div class="x"><b>'+esc(e.t)+"</b><small>"+esc(o.L.length>1?hh(e.s)+" · "+(e.w||"").split(" · ")[0]+" · "+(o.L.length-1)+" autre"+(o.L.length>2?"s":""):(e.w||""))+'</small><em>'+hs+"</em></div></button>"}).join("")+"</div>";
    return h}
  if(PT2==="mois"){var m0=new Date(t.getFullYear(),t.getMonth()+MOISP,1,12),an=m0.getFullYear();
    h+='<div class="v2-cd v2-tt"><div class="v2-hd"><b>Planning</b><span>· '+esc(MO[m0.getMonth()]+" "+an)+'</span><span class="sp"></span><button type="button" class="v2-ag" data-v2pl="agr" aria-label="Agrandir">'+agVert()+'</button></div><div class="v2-hero"><div><span class="v2-cap">'+an+'</span><span class="g">'+esc(cap(MO[m0.getMonth()]))+"</span></div>"+pager("mois")+"</div></div>"+ongletsPl();
    var g0=lundi(m0),S=[];for(var w=0;w<6;w++){var a=plusJ(g0,w*7);if(w&&a.getMonth()!==m0.getMonth()&&a>m0)break;S.push(a)}
    var pt3=plusHaut(),dispo3=pt3-10-(118+48+12),rh=Math.max(52,Math.min(78,Math.floor(dispo3/S.length)));
    h+='<div class="v2-cd v2-mg" style="--rh:'+rh+'px">'+S.map(function(a){var cells="",bars=[],D=[];
      for(var i=0;i<7;i++){var x=plusJ(a,i),k=iso(x),hors=x.getMonth()!==m0.getMonth();D.push(k);
        cells+='<button type="button" class="c'+(hors?" h":"")+(k===k0?" auj":"")+'" data-v2pm="'+k+'" style="grid-column:'+(i+1)+'"><b>'+x.getDate()+"</b></button>"}
      /* les chantiers de la semaine en barres (un chantier sur plusieurs jours = une barre) */
      var CH={};D.forEach(function(k,i){evs(k).filter(estCh).forEach(function(e){var id=(e.x&&e.x.ch)||e.t;if(!CH[id])CH[id]={n:(((X.CH||{})[id]||{}).court)||e.t,a:i,b:i};else CH[id].b=i})});
      Object.keys(CH).slice(0,rh>=60?2:1).forEach(function(id,r){var c=CH[id];bars.push('<span class="br" style="grid-column:'+(c.a+1)+" / "+(c.b+2)+";grid-row:"+(r+2)+'">'+esc(c.n)+"</span>")});
      return '<div class="wk">'+cells+bars.join("")+"</div>"}).join("")+"</div>";
    return h}
  /* Équipe : qui est où aujourd'hui (vraies données de l'équipe), à régler en premier */
  h+='<div class="v2-cd v2-jr"><div class="v2-hd"><b>Planning</b><span>· '+esc(equipeTete(iso(plusJ(t,SELP))))+'</span><span class="sp"></span><button type="button" class="v2-ag" data-v2pl="agr" aria-label="Agrandir">'+agVert()+"</button></div>"+bande5(plusJ(t,SELP),"data-v2pj")+"</div>"+ongletsPl();
  return h+equipePl(plusJ(t,SELP),el)};
/* Planning › Équipe (maquette) : « À régler » (demandes d'absence : Refuser / Accepter, mêmes fonctions qu'avant),
   puis le jour choisi : une ligne par chantier (nombre de personnes, lieu, prénoms), « Libre à placer », absents.
   Toucher une ligne = le même choix qu'avant (placer la personne, qui va sur ce chantier). */
function etList(N){return N.length<2?N.join(""):N.slice(0,-1).join(", ")+" et "+N[N.length-1]}
function jourMoisL(k){var x=new Date(k+"T12:00:00");return JL[x.getDay()]+" "+x.getDate()+" "+MO[x.getMonth()]}
function equipeDonnees(k){var Q=window.PCEQ;if(!Q||!Q.EQ)return null;var C=X.CH||{},G={},libres=[],aut={};
  Q.EQ.forEach(function(p){var v=Q.get(k,p.n);if(!v){libres.push(p.n);return}if(C[v]){(G[v]=G[v]||[]).push(p.n);return}(aut[v]=aut[v]||[]).push(p.n)});
  var A=(Q.absences?Q.absences():[]).filter(function(a){return a.st==="att"});
  return {G:G,libres:libres,aut:aut,A:A,tot:Q.EQ.length,sur:Object.keys(G).reduce(function(t,id){return t+G[id].length},0)}}
function equipeTete(k){var D=equipeDonnees(k);return D?D.sur+" sur "+D.tot+" sur chantier":"équipe"}
function equipePl(j,el){var k=iso(j),D=equipeDonnees(k),k0=iso(auj());
  if(!D||!D.tot)return '<div class="v2-cd v2-vd"><b>Pas encore d’équipe</b>Ajoutez vos salariés dans la page Équipe</div>';
  var h="",C=X.CH||{},pt=plusHaut(),reste=pt-10-(118+48);
  el._A=D.A;el._k=k;
  if(D.A.length){var a=D.A[0];
    h+='<div class="v2-st">À régler · '+D.A.length+"</div>"+'<div class="v2-ar"><div class="x"><b><i></i>'+esc(a.qui+" · "+((window.PCEQ.ABS||{})[a.ty]||"Absence"))+"</b><small>"+esc(a.du===a.au?"le "+jourMoisL(a.du):"du "+jourMoisL(a.du).replace(/ (\S+)$/,a.du.slice(0,7)===a.au.slice(0,7)?"":" $1")+" au "+jourMoisL(a.au))+'</small></div><div class="b"><button type="button" class="v2-bt2" data-v2ea="0:non">Refuser</button><button type="button" class="v2-bt2 go" data-v2ea="0:ok"><i></i>Accepter</button></div></div>';
    reste-=42+104}
  var L=[];Object.keys(D.G).forEach(function(id){var c=C[id]||{};L.push({n:D.G[id].length,t:c.n||id,s:(c.v?c.v+" · ":"")+etList(D.G[id]),a:"c:"+id})});
  if(D.libres.length)L.push({n:D.libres.length,t:"Libre à placer",s:etList(D.libres),a:"p:"+D.libres[0],lib:1});
  Object.keys(D.aut).forEach(function(v){L.push({n:D.aut[v].length,t:(window.PCEQ.nomCase?PCEQ.nomCase(v):v),s:etList(D.aut[v]),a:"p:"+D.aut[v][0],lib:1})});
  h+='<div class="v2-st">'+esc((k===k0?"Aujourd’hui · ":k===iso(plusJ(auj(),1))?"Demain · ":"")+cap(JL[j.getDay()])+" "+j.getDate())+"</div>";
  if(!L.length)return h+'<div class="v2-cd v2-vd"><b>Rien de prévu</b>Personne n’est placé ce jour-là</div>';
  var par=Math.max(1,Math.floor((reste-42)/55)),M=L.slice(0,par);el._EL=M;
  return h+'<div class="v2-cd v2-li v2-lp v2-le" style="--lh:55px">'+M.map(function(o,i){return '<button type="button" class="v2-l'+(o.lib?" lib":"")+'" data-v2el="'+i+'"><span class="ic"><b>'+o.n+'</b><small>pers.</small></span><div class="x"><b>'+esc(o.t)+"</b><small>"+esc(o.s)+"</small></div></button>"}).join("")+"</div>"}
function eqAgit(attr,val,k){var pv=d.getElementById("p-equipe");if(!pv)return false;var a=d.createElement("button");a.type="button";a.hidden=true;a.setAttribute(attr,val);a.dataset.k=k;pv.appendChild(a);try{a.click()}finally{a.remove()}[60,200].forEach(function(ms){setTimeout(veille,ms)});return true}
PLUS.planning=function(){if(rfp("add"))return;if(window.PCPLAN&&PCPLAN.fiche){PCPLAN.fiche({d:iso(plusJ(auj(),SELP))});return}return false};
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest('.v2-pg[data-v="planning"]');if(!pg)return;
  if((b=t.closest("[data-v2ea]"))){var q=b.dataset.v2ea.split(":"),A0=pg._A&&pg._A[+q[0]];vibre();if(A0&&window.PCEQ&&PCEQ.repondreAbs){var ok=q[1]==="ok",r0=PCEQ.repondreAbs(A0.id,ok);if(r0&&X.toast)X.toast(ok?"Absence acceptée":"Absence refusée",ok?r0.qui+" le voit sur son téléphone.":r0.qui+" est prévenu.")}remplir("planning");return}
  if((b=t.closest("[data-v2el]"))){var E0=pg._EL&&pg._EL[+b.dataset.v2el];vibre();if(E0){var w=E0.a.split(":");if(w[0]==="c")eqAgit("data-eqc",w.slice(1).join(":"),pg._k);else eqAgit("data-mp",w.slice(1).join(":"),pg._k)}return}
  if((b=t.closest("[data-v2pt]"))){PT2=b.dataset.v2pt;ssS("pc-v2-pl",PT2);vibre();remplir("planning");return}
  if((b=t.closest("[data-v2pd]"))){SELP+=+b.dataset.v2pd;vibre();remplir("planning");return}
  if((b=t.closest("[data-v2pp]"))){var q=b.dataset.v2pp.split(":");if(q[0]==="sem")SEMP+=+q[1];else MOISP+=+q[1];vibre();remplir("planning");return}
  if((b=t.closest("[data-v2pe]"))){var ev=pg._E&&pg._E[+b.dataset.v2pe];vibre();if(!ev)return;evFen(ev,pg._k);return}
  if((b=t.closest("[data-v2pq]"))){var q2=b.dataset.v2pq.split(":"),ev2=pg._G&&pg._G[q2[0]]&&pg._G[q2[0]][+q2[1]];vibre();if(ev2)evFen(ev2,q2[0]);return}
  if((b=t.closest("[data-v2pf]"))){vibre();var f0=d.querySelector('#flt [data-f="'+b.dataset.v2pf+'"]');if(f0)f0.click();PLF=b.dataset.v2pf;remplir("planning");return}
  if((b=t.closest("[data-v2pz]"))){vibre();var z0=MAPE&&MAPE.querySelector('.pcm-b[data-z="'+b.dataset.v2pz+'"]');if(z0)z0.click();PLZ=b.dataset.v2pz;remplir("planning");return}
  if((b=t.closest("[data-v2ps]"))){var o=pg._J&&pg._J[+b.dataset.v2ps];vibre();if(o){SELP=Math.round((new Date(o.k+"T12:00:00")-auj())/864e5);PT2="jour";ssS("pc-v2-pl",PT2);remplir("planning")}return}
  if((b=t.closest("[data-v2pm]"))){vibre();rfp("mo:"+b.dataset.v2pm);return}
  if((b=t.closest('[data-v2pl="jourfen"]'))){vibre();rfp("mo:"+pg._k);return}
  if((b=t.closest('[data-v2pl="agr"]'))){vibre();R.classList.toggle("v2-grand");remplir("planning");return}});

/* ---------- Planning en grand (maquette : bouton ⤢) ----------
   Page entière sans le haut ni la roue : ‹ pour réduire, « Planning » + « Vue · mois année » au centre,
   onglets, puis tout le contenu de la vue (on peut faire défiler, choix de Cyril du 20/12 pour les vues en grand). */
var PLF="all",PLZ="zone",PVN={jour:"Jour",semaine:"Semaine",mois:"Mois",carte:"Carte",equipe:"Équipe"};
function plLigne(e,k,i){return '<button type="button" class="v2-l" data-v2pq="'+k+":"+i+'"><span class="ic">'+ic(icEv(e),1.4)+'</span><div class="x"><b>'+esc(e.t)+"</b><small>"+esc(e.w||"")+'</small></div><div class="r"><b>'+esc(hh(e.s))+"</b><small>"+esc(e.e?hh(e.e):"")+"</small></div></button>"}
function plJourG(j,G){var k=iso(j),E=evs(k);G[k]=E;var k0=iso(auj()),t1=iso(plusJ(auj(),1));
  var tt=(k===k0?"Aujourd’hui · ":k===t1?"Demain · ":"")+cap(JL[j.getDay()])+" "+j.getDate();
  return '<div class="v2-st">'+esc(tt)+"</div>"+(E.length?'<div class="v2-cd v2-li v2-lp v2-lg">'+E.map(function(e,i){return plLigne(e,k,i)}).join("")+"</div>":'<div class="v2-gv">Rien de prévu</div>')}
function plGrand(el){var t=auj(),k0=iso(t),G={},h="",j=plusJ(t,SELP),mref=PT2==="semaine"?plusJ(lundi(t),SEMP*7+3):PT2==="mois"?new Date(t.getFullYear(),t.getMonth()+MOISP,1,12):j;
  el._G=G;el._k=iso(j);
  h+='<div class="v2-gh"><button type="button" class="v2-rt" data-v2pl="agr" aria-label="Réduire le planning">'+ic("ret",1.8)+'</button><div class="v2-ght"><b>Planning</b><small>'+esc(PVN[PT2]+" · "+MO[mref.getMonth()]+" "+mref.getFullYear())+"</small></div></div>";
  h+=ongletsPl().replace('class="v2-ong"','class="v2-ong v2-ongg"');
  if(PT2==="jour"){h+='<div class="v2-gb">'+bande5(j,"data-v2pj")+"</div>"+plJourG(j,G);var dm=plusJ(j,1),Ed=evs(iso(dm));G[iso(dm)]=Ed;
    h+='<div class="v2-st">Demain</div>'+(Ed.length?'<div class="v2-cd v2-li v2-lp v2-lg">'+Ed.map(function(e,i){return plLigne(e,iso(dm),i)}).join("")+"</div>":'<div class="v2-gv">Rien de prévu</div>');return h}
  if(PT2==="semaine"){var l0=plusJ(lundi(t),SEMP*7),l6=plusJ(l0,6),ns=numSem(l0);
    var per=l0.getMonth()===l6.getMonth()?l0.getDate()+" – "+l6.getDate()+" "+MO3[l6.getMonth()]:l0.getDate()+" "+MO3[l0.getMonth()]+" – "+l6.getDate()+" "+MO3[l6.getMonth()];
    h+='<div class="v2-gsn"><button type="button" class="v2-rt" data-v2pp="sem:-1" aria-label="Semaine précédente">'+ic("ret",1.7)+'</button><b>Semaine '+ns+" · "+esc(per)+'</b><button type="button" class="v2-rt" data-v2pp="sem:1" aria-label="Semaine suivante">'+ic("chev",1.7)+"</button></div>";
    for(var i=0;i<7;i++){var x=plusJ(l0,i),k=iso(x),L=evs(k);G[k]=L;
      h+='<div class="v2-gd'+(k===k0?" auj":"")+'"><div class="v2-gdj"><small>'+JC3[x.getDay()]+"</small><b>"+x.getDate()+"</b></div>"+(L.length?'<div class="v2-cd v2-li v2-lp v2-lg">'+L.map(function(e,n){return plLigne(e,k,n)}).join("")+"</div>":'<div class="v2-gv">Libre</div>')+"</div>"}
    return h}
  if(PT2==="mois"){var m0=new Date(t.getFullYear(),t.getMonth()+MOISP,1,12),g0=lundi(m0),S=[];for(var w=0;w<6;w++){var a=plusJ(g0,w*7);if(w&&a.getMonth()!==m0.getMonth()&&a>m0)break;S.push(a)}
    h+='<div class="v2-cd v2-mg v2-mgg" style="--rh:86px"><div class="wk wkh">'+["L","M","M","J","V","S","D"].map(function(c,i){return '<span style="grid-column:'+(i+1)+'">'+c+"</span>"}).join("")+"</div>"+S.map(function(a){var cells="",bars=[],D=[];
      for(var i=0;i<7;i++){var x=plusJ(a,i),k=iso(x),hors=x.getMonth()!==m0.getMonth();D.push(k);cells+='<button type="button" class="c'+(hors?" h":"")+(k===k0?" auj":"")+'" data-v2pm="'+k+'" style="grid-column:'+(i+1)+'"><b>'+x.getDate()+"</b></button>"}
      var CH={};D.forEach(function(k,i){evs(k).filter(estCh).forEach(function(e){var id=(e.x&&e.x.ch)||e.t;if(!CH[id])CH[id]={n:(((X.CH||{})[id]||{}).court)||e.t,v:(((X.CH||{})[id]||{}).v)||"",a:i,b:i};else CH[id].b=i})});
      Object.keys(CH).slice(0,3).forEach(function(id,r){var c=CH[id],nb=c.b-c.a+1;bars.push('<span class="br" style="grid-column:'+(c.a+1)+" / "+(c.b+2)+";grid-row:"+(r+2)+'"><b>'+esc(c.n)+"</b>"+(nb>1&&c.v?"<small>"+esc(c.v+" · "+nb+" jours")+"</small>":"")+"</span>")});
      return '<div class="wk">'+cells+bars.join("")+"</div>"}).join("")+"</div>";return h}
  if(PT2==="carte"){var hm=Math.max(240,plusHaut()-(44+22+40+16)-(10+36)-70);
    h+='<div class="v2-cd v2-mapz v2-mapg" style="height:'+hm+'px"><div class="v2-gz">'+[["zone","Ma zone · 25 km"],["full","Isère"],["reg","Rhône-Alpes"]].map(function(z){return '<button type="button" class="'+(PLZ===z[0]?"on":"")+'" data-v2pz="'+z[0]+'">'+z[1]+"</button>"}).join("")+"</div></div>";
    h+='<div class="v2-ong v2-ongg v2-gf">'+[["all","Tout"],["chantier","Chantiers"],["devis","Devis"],["visite","Visites"]].map(function(f){var on=PLF===f[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" data-v2pf="'+f[0]+'">'+(f[0]!=="all"?"<i class=\"pt pt-"+f[0]+"\"></i>":"")+f[1]+"</button>"}).join("")+"</div>";
    return h+'<div class="v2-gh2"><b>Touchez un point sur la carte</b><small>Chantiers, devis et visites autour de vous</small></div>'}
  /* Équipe en grand */
  h+='<div class="v2-geq"><b>'+esc(cap(JL[j.getDay()])+" "+j.getDate())+'</b></div><div class="v2-gb">'+bande5(j,"data-v2pj")+"</div>";
  return h+equipePl(j,el).replace(/<div class="v2-st">(Aujourd’hui|Demain)?[^<]*<\/div>(?=<div class="v2-cd v2-li v2-lp v2-le"|<div class="v2-cd v2-vd")/,'<div class="v2-st">Ce jour-là</div>')}
/* Fenêtre d'un rendez-vous (maquette) : heure, quoi, où, puis les mêmes actions que la fiche de l'ancien Planning
   (Voir le chantier, Itinéraire, Appeler, Devis, Client, Lui envoyer ses jours, Voir le contrat, Proposer à un client). */
var EVF=null;
function telDe(dos){var o=dos&&(X.DOS||{})[dos],t=o&&o.tel?String(o.tel):"";return t.replace(/\D/g,"").length>=10?t.replace(/[^\d+]/g,""):""}
function evFen(e,k){var cache=d.getElementById("v2-evd");if(!cache){cache=d.createElement("div");cache.id="v2-evd";cache.hidden=true;d.body.appendChild(cache)}
  try{X.evDetail&&X.evDetail("#v2-evd",e)}catch(_){}
  var B=function(sel){return cache.querySelector(sel)},cid=chId(e),c0=e.x&&e.x.ch?(X.CH||{})[e.x.ch===1?"alpes":e.x.ch]:null,c=cid?(X.CH||{})[cid]:c0,dos=(c&&c.dos)||(e.x&&e.x.dos)||"",dv=(e.x&&e.x.dv)||(c&&c.dv)||"",tel=telDe(dos);
  var x=new Date((e.d||k)+"T12:00:00"),ck=(X.CK||{})[e.k],qq=String(e.w||"").split(" · "),ou=lieuDe(e)?qq[0]:"",quoi=(ou?qq.slice(1):qq).join(" · ");
  var A=[];
  if(cid)A.push({g:1,t:"Voir le chantier",s:"Ouvre la fiche du chantier",i:"Chantiers",go:function(){rfp("chp:"+k+":"+cid)}});
  else if(B("[data-goch]"))A.push({g:1,t:"Voir le chantier",s:"Ouvre la fiche du chantier",i:"Chantiers",go:function(){B("[data-goch]").click()}});
  else if(B("[data-propose]"))A.push({g:1,t:"Proposer à un client",s:"Envoie ce créneau par SMS",i:"pers",go:function(){B("[data-propose]").click()}});
  else if(B("[data-godv]"))A.push({g:1,t:"Ouvrir le devis",s:"Devis n° "+B("[data-godv]").dataset.godv,i:"Devis",go:function(){B("[data-godv]").click()}});
  else if(B("[data-entf]"))A.push({g:1,t:"Voir le contrat",s:"Contrat d’entretien",i:"cle",go:function(){B("[data-entf]").click()}});
  if(B("[data-gps]"))A.push({t:"Itinéraire",i:"nav",go:function(){B("[data-gps]").click()}});
  if(tel)A.push({t:"Appeler",i:"tel",go:function(){location.href="tel:"+tel}});
  if((cid||c)&&B("[data-godv]"))A.push({t:"Devis",i:"Devis",go:function(){B("[data-godv]").click()}});
  if(dos&&X.openDossier&&(X.DOS||{})[dos])A.push({t:"Client",i:"pers",go:function(){X.openDossier(dos)}});
  if(B("[data-stsms]"))A.push({t:"Ses jours",i:"horl",go:function(){B("[data-stsms]").click()}});
  var gros=A.filter(function(a){return a.g}),pt=A.filter(function(a){return !a.g}).slice(0,4);
  var h='<div class="v2-evv" data-v2ev="x"></div><div class="v2-evb" role="dialog" aria-label="'+esc(e.t)+'"><i class="v2-evp"></i><button type="button" class="v2-rt v2-evx" data-v2ev="x" aria-label="Retour à la journée">'+ic("ret",1.8)+'</button>'+
    '<div class="v2-evt">'+esc(e.t)+'</div><div class="v2-evs">'+esc((ck?ck[1]+" · ":"")+JL[x.getDay()]+" "+x.getDate()+" "+MO[x.getMonth()])+"</div>"+
    '<div class="v2-evk"><div><span>Heure</span><b>'+esc(hh(e.s)+(e.e?" → "+hh(e.e):""))+"</b></div>"+(quoi?"<div><span>Quoi</span><b>"+esc(quoi)+"</b></div>":"")+(ou?"<div><span>Où</span><b>"+esc(ou)+"</b></div>":"")+"</div>";
  if(gros.length||pt.length){h+='<div class="v2-evg">'+gros.map(function(a,i){return '<button type="button" class="v2-evg1" data-v2ev="'+A.indexOf(a)+'">'+ic(a.i,1.4)+'<span><b>'+esc(a.t)+"</b><small>"+esc(a.s)+"</small></span>"+ic("chev",1.6)+"</button>"}).join("")+
    (pt.length?'<div class="v2-evr">'+pt.map(function(a){return '<button type="button" data-v2ev="'+A.indexOf(a)+'">'+ic(a.i,1.3)+"<span>"+esc(a.t)+"</span></button>"}).join("")+"</div>":"")+"</div>"}
  h+="</div>";
  evFerme(true);var w=d.createElement("div");w.className="v2-ev";w.innerHTML=h;d.getElementById("v2").appendChild(w);EVF=w;w._A=A;
  requestAnimationFrame(function(){requestAnimationFrame(function(){w.classList.add("on")})});
  w.addEventListener("click",function(ev){var b=ev.target.closest("[data-v2ev]");if(!b)return;vibre();var a=b.dataset.v2ev;evFerme();if(a!=="x"&&w._A[+a])setTimeout(function(){w._A[+a].go();[60,250].forEach(function(ms){setTimeout(veille,ms)})},a==="x"?0:120)})}
function evFerme(vite){var w=EVF;R.classList.remove("v2-cro");if(!w)return;EVF=null;if(vite){w.remove();return}w.classList.remove("on");setTimeout(function(){w.remove()},400)}
d.addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(EVF)evFerme();else if(FP)fpFerme()});
/* glisser la bande des jours du Planning = jour par jour */
(function(){var x0=0,y0=0,on=0;
  PGS.addEventListener("pointerdown",function(e){if(!e.target.closest("[data-v2pj]"))return;on=1;x0=e.clientX;y0=e.clientY});
  PGS.addEventListener("pointerup",function(e){if(!on)return;on=0;var dx=e.clientX-x0;if(Math.abs(dx)>28&&Math.abs(dx)>Math.abs(e.clientY-y0)){SELP+=dx<0?1:-1;vibre();remplir("planning");PGS._nc=Date.now()}})})();


/* Équipe (maquette) : Aujourd'hui / Tous / Congés ; en haut « Sur chantier 3 sur 4 » + « Congés · N demande ».
   Données : l'équipe de l'Espace (PCEQ : qui est où, heures du chantier, absences). Toucher une personne = sa fiche comme avant
   (la vraie tuile de Mon équipe, ouverte invisible dessous) ; une demande d'absence : Refuser / Accepter (mêmes fonctions). */
var EQT=ssG("pc-v2-eqt","auj");
function hm2(t){return String(t||"").replace(/(\d+)h(\d\d)/g,function(_,h,m){return h+":"+m})}
function eqDates(du,au){var J=["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],x=new Date(du+"T12:00:00"),y=new Date(au+"T12:00:00"),f=function(z){return J[z.getDay()]+" "+z.getDate()},m=function(z){return " "+MO3[z.getMonth()]};
  if(du===au)return "le "+f(x)+m(x);return "du "+f(x)+(x.getMonth()!==y.getMonth()?m(x):"")+" au "+f(y)+m(y)}
function eqLignes(){var Q=window.PCEQ,k0=iso(auj()),C=X.CH||{},A=(Q.absences?Q.absences():[]),L=[];
  if(EQT==="conges"){A.slice().sort(function(a,b){return (a.st==="att"?0:1)-(b.st==="att"?0:1)}).forEach(function(a,i){var ty=(Q.ABS||{})[a.ty]||"Absence",nj=Math.round((new Date(a.au+"T12:00:00")-new Date(a.du+"T12:00:00"))/864e5)+1;L.push({t:a.qui,s:(/^cong/i.test(ty)?"":ty+" · ")+eqDates(a.du,a.au),v:nj>0?nj+" jour"+(nj>1?"s":""):"",e:a.st==="att"?"À accepter":a.st==="ok"?"Accepté":"Refusé",o:a.st==="att",abs:a})});return L}
  Q.EQ.forEach(function(p){var w=Q.get(k0,p.n),ab=A.filter(function(a){return a.qui===p.n&&a.st==="ok"&&a.du<=k0&&a.au>=k0})[0];
    if(EQT==="tous"){L.push({t:p.n,s:(p.r||"")+(w&&C[w]?" · "+C[w].n:""),v:"",e:"Salarié",p:p.n});return}
    if(ab)L.push({t:p.n,s:(Q.ABS||{})[ab.ty]||"Absent",v:"",e:"Absent",p:p.n});
    else if(w&&C[w])L.push({t:p.n,s:C[w].n+(C[w].v?" · "+C[w].v:""),v:hm2(Q.heures?Q.heures(w,k0):"").replace(/\b0(\d):/g,"$1:").replace(" – ","\u2009–\u2009"),e:"Sur chantier",p:p.n});
    else if(w)L.push({t:p.n,s:Q.nomCase?Q.nomCase(w):w,v:"",e:"",p:p.n});
    else L.push({t:p.n,s:"Rien de prévu",v:"",e:"Libre",o:1,p:p.n})});return L}
RENDU.monequipe=function(v,el){if(/[?&]v2seul=0\b/.test(location.search))genRendu(v,el);var Q=window.PCEQ;if(/[?&]v2seul=0\b/.test(location.search)&&(!Q||!Q.EQ||!Q.EQ.length))return genRendu(v,el);if(!Q||!Q.EQ)return xAtt(v,el);
  /* 2/1 personne dans l'équipe : l'écran vide d'avant (textes de journee.js), sans ouvrir la fenêtre d'avant cachée */
  if(!Q.EQ.length&&window.PCSANSDEMO)try{(JSON.parse(localStorage.getItem("pc-eq")||"null")||[]).forEach(function(x){if(x&&x.p&&!Q.EQ.some(function(y){return y.n===x.p}))Q.EQ.push({n:x.p,r:x.r||"Équipe"})})}catch(_){}/* salarié ajouté ailleurs depuis l'ouverture (même lecture qu'equipe.js) */
  if(!Q.EQ.length)return genRendu(v,el,{H:{k:"Votre équipe",n:"Personne",u:"",s:"Les personnes payées au mois"},T:[],L:[]});
  var k0=iso(auj()),C=X.CH||{},sur=Q.EQ.filter(function(p){return C[Q.get(k0,p.n)]}).length,A=(Q.absences?Q.absences():[]),att=A.filter(function(a){return a.st==="att"}).length;
  var T=[["auj","Aujourd’hui",""],["tous","Tous",String(Q.EQ.length)],["conges","Congés",att?String(att):""]],GR=R.classList.contains("v2-grand");
  var h='<div class="v2-cd v2-tt"><div class="v2-hd">'+(GR?'<button type="button" class="v2-rtg" data-v2g="0" aria-label="Réduire">'+ic("ret",1.8)+"</button>":"")+"<b>Équipe</b><span>· "+sur+' sur chantier</span><span class="sp"></span>'+(GR?"":'<button type="button" class="v2-ag" data-v2g="1" aria-label="Ouvrir en grand">'+agVert()+"</button>")+"</div>"+
    '<div class="v2-hero"><div><span class="v2-cap">Sur chantier</span><span class="g">'+sur+" sur "+Q.EQ.length+'</span></div><div class="d"><span class="v2-cap">Congés</span><b>'+att+" demande"+(att>1?"s":"")+"</b></div></div></div>";
  h+='<div class="v2-ong" role="tablist">'+T.map(function(t){var on=EQT===t[0];return '<button type="button" class="v2-o'+(on?" on":"")+'" role="tab" aria-selected="'+on+'" data-v2qt="'+t[0]+'">'+t[1]+(t[2]&&t[2]!=="0"&&!on?"<i>"+t[2]+"</i>":"")+"</button>"}).join("")+"</div>";
  var Ls=eqLignes();el._Q=Ls;
  if(!Ls.length)return h+'<div class="v2-cd v2-vd"><b>'+(EQT==="conges"?"Aucune demande":"Rien ici pour l’instant")+"</b>"+(EQT==="conges"?"Les demandes de congé de l’équipe arrivent ici":"")+"</div>";
  var dispo=plusHaut()-10-(118+48+12),n=Ls.length,par=Math.max(1,Math.floor(dispo/54)),M=GR?Ls:n>par?Ls.slice(0,Math.max(1,Math.floor((dispo-38)/54))):Ls,lh=GR?58:n>M.length?54:Math.max(54,Math.min(66,Math.floor(dispo/M.length)));
  h+='<div class="v2-cd v2-li" style="--lh:'+lh+'px">'+M.map(function(o,i){return '<button type="button" class="v2-l" data-v2ql="'+i+'"><span class="ic">'+ic(o.abs?"horl":"Équipe",1.4)+'</span><div class="x"><b>'+esc(o.t)+'</b><span class="v2-cap">'+esc(o.s)+'</span></div><div class="r">'+(o.v?"<b>"+esc(o.v)+"</b>":"")+'<span class="v2-cap'+(o.r?" rg":o.o?" or":"")+'">'+esc(o.e)+"</span></div></button>"}).join("")+"</div>";
  if(n>M.length)h+='<button type="button" class="v2-plus-n" data-v2g="1">+'+(n-M.length)+" autre"+(n-M.length>1?"s":"")+" ›</button>";
  return h};
function eqTuile(n){var xi=d.getElementById("x-in");if(!xi)return null;return $$("button.rs-t,button.pl-t",xi).filter(function(b){var t=txt($("b",b)||b);return t===n||t.indexOf(n)===0})[0]||null}
V.addEventListener("click",function(e){var t=e.target,b,pg=t.closest('.v2-pg[data-v="monequipe"]');if(!pg)return;
  if((b=t.closest("[data-v2qt]"))){EQT=b.dataset.v2qt;ssS("pc-v2-eqt",EQT);vibre();remplir("monequipe");return}
  if((b=t.closest("[data-v2ql]"))){var o=pg._Q&&pg._Q[+b.dataset.v2ql];vibre();if(!o)return;
    if(o.abs){if(o.abs.st!=="att")return;choix([{l:"Accepter",s:o.t+" · "+o.s,go:function(){var r0=PCEQ.repondreAbs(o.abs.id,true);if(r0&&X.toast)X.toast("Absence acceptée",r0.qui+" le voit sur son téléphone.");remplir("monequipe")}},{l:"Refuser",s:"La personne est prévenue",go:function(){var r0=PCEQ.repondreAbs(o.abs.id,false);if(r0&&X.toast)X.toast("Absence refusée",r0.qui+" est prévenu.");remplir("monequipe")}}]);return}
    hpPret("monequipe",function(){var tl=eqTuile(o.p);if(tl){tl.click();[60,200,450].forEach(function(ms){setTimeout(veille,ms)})}});return}});
/* ---------- départ ---------- */
function difRepos(){setTimeout(function(){var ri=window.requestIdleCallback||function(f){setTimeout(f,200)};(function un(){if(!window.PCDIF||!PCDIF.length)return;if(ANIM){setTimeout(un,400);return}ri(function(){difUn();setTimeout(un,700)},{timeout:3000})})()},6000)}
function depart(){difRepos();try{ambAppliquer();setInterval(function(){if(ambLit().a==="auto")ambAppliquer()},60000)}catch(e){}poser();menus();mesure();dessiner();arrive();majHaut();
  addEventListener("resize",function(){mesure();dessiner();remplir(courant())});
  d.addEventListener("visibilitychange",function(){if(!d.hidden){remplir(courant());majHaut()}});
  setInterval(function(){if(!d.hidden&&!ANIM&&!FEN){remplir(courant());majHaut()}},30000);
  /* un menu qui apparaît ou disparaît (options, Admin) : la roue se refait, la page ouverte reste la même */
  setInterval(function(){if(ANIM||d.hidden)return;var sg=sigMenus();if(sg===L.map(function(p){return p[0]}).join())return;var v=courant();L=ordre(PG.filter(function(p){return dispo(p[0])}));N=L.length;menus();POS=CUR=idx(v);dessiner()},2000)}
/* 28/12 Cyril : micro-interactions « niveau grandes applis », SANS toucher à la roue ni au glisser des pages.
   - roue : une petite vibration quand un nouveau menu passe au centre pendant que le doigt bouge (XD/XG dans dessiner) ;
   - jour touché : la bande glisse avec un ressort rapide (raideur 420, amorti 32) pour amener son rond au centre ;
     heure touchée : la pilule choisie glisse jusqu'à la nouvelle avec le même ressort ;
     la carte du rendez-vous change en fondu (180 ms, 6 px) ;
   - Y aller : petite impulsion de l'icône ;
   - tuiles Demain / Décembre : la frise et la courbe se dessinent à l'affichage, le point du jour respire doucement ;
   - appui : tout ce qui se touche s'enfonce un peu (CSS, section « micro-interactions » de v2.css), fenêtres comprises.
   Rien de tout ça ne change ce que font les boutons. Avec « Réduire les animations » de l'iPhone : rien ne bouge. */
(function(){var RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(_){}
  /* le doigt : posé / levé (pour la vibration de la roue) ; un vrai glissé ne laisse pas un bouton enfoncé */
  var x0=0,y0=0;
  d.addEventListener("touchstart",function(e){var p=e.touches[0];XD=true;XG=false;x0=p.clientX;y0=p.clientY;R.classList.remove("v2-mgl")},{passive:true,capture:true});
  d.addEventListener("touchmove",function(e){var p=e.touches[0];if(p&&Math.abs(p.clientX-x0)+Math.abs(p.clientY-y0)>10)R.classList.add("v2-mgl")},{passive:true,capture:true});
  function leve(e){if(e.touches&&e.touches.length)return;XD=false;R.classList.remove("v2-mgl")}
  d.addEventListener("touchend",leve,{passive:true,capture:true});d.addEventListener("touchcancel",leve,{passive:true,capture:true});
  d.addEventListener("pointerdown",function(e){if(e.pointerType==="touch")return;XD=true;XG=false},true);
  d.addEventListener("pointerup",function(e){if(e.pointerType!=="touch")XD=false},true);
  d.addEventListener("pointercancel",function(e){if(e.pointerType!=="touch")XD=false},true);

  /* ressort (raideur k, amorti c, masse 1) : la courbe 0 → 1 calculée une fois, jouée en images-clés linéaires */
  var RS=(function(k,c){var x=0,v=0,dt=1/240,o=[0];for(var i=0;i<240;i++){var a=-k*(x-1)-c*v;v+=a*dt;x+=v*dt;if(i%4===3)o.push(x);if(i>40&&Math.abs(x-1)<.0015&&Math.abs(v)<.02)break}o[o.length-1]=1;return o})(420,32);
  var RSD=Math.round((RS.length-1)*4/240*1000);

  /* un « fantôme » du rond ou de la pilule glisse de l'ancien choix au nouveau, sous le texte ; le vrai fond revient à l'arrivée */
  function glisse(box,r0,r1,st,el){if(!box||!r0||!r1||!el)return;var c=box.getBoundingClientRect(),bs=getComputedStyle(box);
    var ox=c.left+box.clientLeft-box.scrollLeft,oy=c.top+box.clientTop-box.scrollTop;
    var g=d.createElement("i");g.className="v2-mfx";g.setAttribute("aria-hidden","true");
    g.style.cssText="position:absolute;left:0;top:0;pointer-events:none;z-index:-1;border-radius:"+st.rad+";background:"+st.bg+";box-shadow:"+(st.sh||"none")+";width:"+r1.width+"px;height:"+r1.height+"px";
    if(bs.position==="static")box.style.position="relative";box.style.isolation="isolate";box.appendChild(g);el.classList.add("v2-mfh");
    var K=RS.map(function(s){var x=r0.left+(r1.left-r0.left)*s-ox,y=r0.top+(r1.top-r0.top)*s-oy,w=r0.width+(r1.width-r0.width)*s,h=r0.height+(r1.height-r0.height)*s;
      return {transform:"translate("+x.toFixed(2)+"px,"+y.toFixed(2)+"px)",width:w.toFixed(2)+"px",height:h.toFixed(2)+"px"}});
    var fin=function(){if(g.parentNode)g.parentNode.removeChild(g);el.classList.remove("v2-mfh")};
    try{var an=g.animate(K,{duration:RSD,easing:"linear"});an.onfinish=fin;an.oncancel=fin}catch(_){fin()}
    setTimeout(fin,RSD+200)}
  function pil(e){if(!e)return null;var s=getComputedStyle(e),r=e.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height,bg:s.backgroundColor,rad:s.borderRadius,sh:s.boxShadow}}
  function idx(e,a){return e?e.getAttribute(a):null}

  /* jour / heure touchés : on note l'ancien choix avant que la page se redessine, on anime juste après (avant l'image suivante) */
  V.addEventListener("click",function(e){if(RM)return;var t=e.target,b=t.closest&&(t.closest("[data-v2d]")||t.closest("[data-v2e]"));if(!b)return;var pg=b.closest(".v2-pg");if(!pg)return;
    var jour=b.hasAttribute("data-v2d"),h0=pg.querySelector(".v2-hr.on"),m0=pg.querySelector(".v2-mom");
    var aH=idx(h0,"data-v2e"),P0=pil(h0),mH=m0?m0.innerHTML:"",bx=jour?b.getBoundingClientRect().left:null;
    requestAnimationFrame(function(){var j1=pg.querySelector(".v2-j.on"),h1=pg.querySelector(".v2-hr.on"),m1=pg.querySelector(".v2-mom");
      /* la bande se recentre sur le jour touché : le rond part de là où on a touché et la bande glisse avec lui */
      if(jour&&j1&&bx!=null){var dx=bx-j1.getBoundingClientRect().left;if(Math.abs(dx)>2){var row=j1.parentNode;try{row.animate(RS.map(function(s){return {transform:"translateX("+(dx*(1-s)).toFixed(2)+"px)"}}),{duration:RSD,easing:"linear"})}catch(_){}}}
      if(!jour&&h1&&aH!==idx(h1,"data-v2e")){var P1=pil(h1);if(P0&&P1&&h1.parentNode===(h0&&h0.isConnected?h0.parentNode:h1.parentNode))glisse(h1.parentNode,P0,P1,P1,h1)}
      if(m1&&m1.innerHTML!==mH){try{m1.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:180,easing:"cubic-bezier(.2,.7,.3,1)"})}catch(_){}}})},true);

  /* Y aller : l'icône donne une petite impulsion (l'itinéraire s'ouvre comme avant) */
  V.addEventListener("click",function(e){if(RM)return;var b=e.target.closest&&e.target.closest(".v2-ya,[data-v2ya]");if(!b)return;var s=b.querySelector("svg");if(!s)return;
    try{s.animate([{transform:"none"},{transform:"translate(1.5px,-1.5px) scale(1.18)"},{transform:"none"}],{duration:320,easing:"cubic-bezier(.3,.7,.3,1)"})}catch(_){}},true);

  /* tuiles du bas : frise et courbe qui se dessinent quand elles apparaissent ou changent (pas quand on touche un jour) */
  var SIGT="";
  function kpi(el){if(RM||!el||!el.classList.contains("v2-acB"))return;var tl=el.querySelector(".v2-tlsB");if(!tl)return;var sg=tl.innerHTML;if(sg===SIGT)return;SIGT=sg;
    var cs=tl.querySelectorAll(".frise .c");cs.forEach(function(c,i){try{c.animate([{opacity:0,transform:"scaleY(.4)"},{opacity:1,transform:"none"}],{duration:260,delay:120+i*28,easing:"cubic-bezier(.2,.7,.3,1)",fill:"backwards"})}catch(_){}});
    var ln=tl.querySelector(".crb path.ln");if(ln&&ln.getTotalLength){var L0=0;try{L0=ln.getTotalLength()}catch(_){}
      if(L0>0){try{ln.animate([{strokeDasharray:L0+" "+L0,strokeDashoffset:L0},{strokeDasharray:L0+" "+L0,strokeDashoffset:0}],{duration:700,delay:120,easing:"cubic-bezier(.3,.6,.2,1)",fill:"backwards"})}catch(_){}}}
    tl.querySelectorAll(".crb path:not(.ln)").forEach(function(a){try{a.animate([{opacity:0},{opacity:1}],{duration:500,delay:420,easing:"ease-out",fill:"backwards"})}catch(_){}});
    var pt=tl.querySelector(".crb .pt");if(pt){try{pt.animate([{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],{duration:300,delay:760,easing:"cubic-bezier(.3,1.4,.5,1)",fill:"backwards"})}catch(_){}}}
  var R0=remplir;remplir=function(v){R0(v);if(v==="accueil"){var el=PAGE.accueil;/* nouvel Accueil d'après l'image de Cyril (v2-accueil-image.js) */if(el&&window.PCACCIMG)try{PCACCIMG(el.querySelector(".v2-acB")||(el.classList.contains("v2-acB")?el:null)||el)}catch(_){}if(el)requestAnimationFrame(function(){kpi(el.querySelector(".v2-acB")||(el.classList.contains("v2-acB")?el:null))});}};
})();
window.PCV2={caData:caData,mesOptions:moFen,monMat:mmFen,tour:tour,aller:aller,courant:courant,remplir:remplir,RENDU:RENDU,PLUS:PLUS,ic:ic,esc:esc,choses:choses};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",depart);else depart();
})();
/* 27/12 Cyril : quand une fenêtre s'ouvre, l'iPhone (iOS 26) garde la couleur claire de la page dans la bande de l'heure.
   Il ne relit cette couleur que quand un calque apparaît tout en haut (comme au changement d'ambiance) :
   à l'ouverture d'une fenêtre, on pose 0,15 s une fine bande de la couleur assombrie (page + voile), à la fermeture une bande de la couleur de la page. */
(function(){var d=document,R=d.documentElement,SEL=".v2-ev,.v2-oc,.v2-lgw,.v2-rsw,#v2>.vf,#dsv",VO={"v2-ev":.22,"v2-oc":.18,"v2-lgw":.28,"v2-rsw":.28,"vf":.28},der=null;
function hx(c){c=(c||"").trim();var m=c.match(/^#([0-9a-f]{6})$/i);if(m)return [0,2,4].map(function(i){return parseInt(m[1].substr(i,2),16)});m=c.match(/rgba?\(([^)]+)\)/);return m?m[1].split(",").slice(0,3).map(Number):null}
function base(){var m=d.querySelector('meta[name="theme-color"]');return (m&&m.content)||getComputedStyle(R).getPropertyValue("--v-bg").trim()}
function bande(c){if(!d.body||!c)return;var sb=d.createElement("div");sb.setAttribute("aria-hidden","true");sb.style.cssText="position:fixed;left:0;right:0;top:0;height:max(env(safe-area-inset-top,0px),12px);background:"+c+";z-index:2147483101;pointer-events:none";d.body.appendChild(sb);requestAnimationFrame(function(){setTimeout(function(){sb.remove()},500)})}/* 27/12 vidéo Cyril : à 0,15 s l'iPhone la ratait parfois (1 s de retard) */
function ouverte(){var L=d.querySelectorAll(SEL);for(var i=L.length-1;i>=0;i--){var e=L[i];if(e.isConnected&&!e.hidden&&!e.classList.contains("v2-fant")&&getComputedStyle(e).display!=="none"&&!((e.classList.contains("v2-ev")||e.classList.contains("v2-oc")||e.classList.contains("vf"))&&!e.classList.contains("on"))/* 2/1 : la fenêtre qui monte (.vf) assombrit aussi la bande de l'heure */)return e}return null}
function verifie(){if(!R.classList.contains("v2"))return;var f=ouverte(),c;
  if(f){var t=.22;for(var k in VO)if(f.classList.contains(k)){t=VO[k];break}var a=hx(base());if(!a)return;c="rgb("+a.map(function(v,i){return Math.round(v*(1-t)+[20,21,24][i]*t)}).join(",")+")"}
  else c=base();
  if(der===null)der=f?base():c;if(c!==der){bande(c);der=c;setTimeout(function(){if(der===c)bande(c)},900)}}/* 27/12 21h35 capture Cyril : bande restée assombrie après fermeture → on repose la bonne couleur 0,9 s après, une fois la fenêtre partie */
d.addEventListener("visibilitychange",function(){if(!d.hidden&&der)setTimeout(function(){bande(der)},120)});
var tm=0;new MutationObserver(function(){if(!tm)tm=setTimeout(function(){tm=0;verifie()},16)}).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});/* 27/12 20h Cyril « pas immédiatement » : la fenêtre perd .on / prend hidden AVANT d'être retirée → on suit la classe, plus le retrait 0,26 s après */
})();

/* 28/12 Cyril « améliorer l'arrivée de la fenêtre et quand elle part, et glisser vers le bas pour fermer, digne d'une grande appli » :
   même mouvement pour TOUTES les feuilles du bas (rendez-vous, Créer, Nouveau devis/chantier, et les feuilles .v2-lgw/.v2-rsw) :
   - arrivée : la feuille monte du bas (0,42 s, courbe des grandes applis, sans rebond), le voile se fond ;
   - départ (croix ou voile) : elle redescend (0,32 s) au lieu de disparaître d'un coup ;
   - glisser vers le bas : la feuille suit le doigt, le voile s'éclaircit ; lâchée assez bas ou d'un geste vif = fermée, sinon elle remonte. */
(function(){var D=document,CB="cubic-bezier(.32,.72,0,1)",V2=null;if(!D.documentElement.animate)return;
function sh(w){return w.querySelector(":scope>.vl-sh,:scope>.v2-evb")}
function vo(w){return w.querySelector(":scope>.vl-veil,:scope>.v2-evv")}
function fer(w){return w.querySelector(":scope>.vl-sh>.vl-x,:scope>.v2-evb>.v2-evx")||w.querySelector(":scope>.vl-sh .vl-x")||vo(w)}
function bas(w){return w.classList.contains("v2-lgw")||w.classList.contains("v2-rsw")}
function vu(w){return w.isConnected&&!w.hidden&&!w.classList.contains("v2-fant")&&(bas(w)||w.classList.contains("on"))}
/* arrivée des feuilles .v2-lgw / .v2-rsw (les .v2-ev ont déjà leur montée en CSS) */
/* 28/12 17h19 Cyril « l'animation n'est pas terrible, pas appli haut de gamme » → 3 façons à essayer (?fx=a|b|c, gardé dans pc-v2-fx) :
   a « carte » : la feuille monte un peu plus lentement et la page derrière recule (comme les feuilles d'iPhone) ;
   b « douce » : la feuille monte de peu en apparaissant, et repart en s'effaçant ;
   c « depuis le doigt » : la fenêtre grandit depuis l'endroit touché et y retourne. Sans fx : comme aujourd'hui. */
var FX=(location.search.match(/[?&]fx=([abc0])/)||[])[1];try{if(FX)localStorage.setItem("pc-v2-fx",FX);else FX=localStorage.getItem("pc-v2-fx")||"a"}catch(_){FX=FX||"a"}if(FX==="0")FX="";/* 28/12 17h25 CHOIX Cyril : A « carte » pour tous */
if(FX)D.documentElement.classList.add("v2-fx");
var PX={x:innerWidth/2,y:innerHeight-60};D.addEventListener("pointerdown",function(e){PX={x:e.clientX,y:e.clientY}},true);
/* 28/12 17h47 Cyril : le recul de la page derrière « ne va pas » → retiré (recul() ne fait plus rien) */
var RC=false;function recul(on){if(true||FX!=="a"||RC===on)return;RC=on;D.querySelectorAll("#v2>.v2-haut,#v2>.v2-roue,#v2>.v2-pages").forEach(function(e){var r=e.getBoundingClientRect();
    e.style.transformOrigin=(innerWidth/2-r.left)+"px "+(innerHeight*.55-r.top)+"px";e.getAnimations().forEach(function(a){if(a.id==="recul")a.cancel()});
    var a=e.animate(on?[{scale:"1"},{scale:".93"}]:[{scale:".93"},{scale:"1"}],{duration:on?500:380,easing:on?"cubic-bezier(.2,.9,.2,1)":CB,fill:on?"forwards":"none"});a.id="recul"})}
/* 28/12 18h06 vidéo de Cyril : sur l'iPhone la montée était déjà presque finie à la 1re image (le téléphone dessine la fenêtre ~0,3 s,
   l'animation tournait pendant ce temps) → l'animation attend que la fenêtre soit dessinée (2 images) puis part de zéro */
function lance(A,n){A=A.filter(Boolean);A.forEach(function(a){a.pause();a.currentTime=0});var k=0;requestAnimationFrame(function f(){if(++k<(n||2)){requestAnimationFrame(f);return}A.forEach(function(a){a.play()})})}
function entre(s,v,w){var A=[];
  if(FX==="b"){A.push(s.animate([{transform:"translateY(48px) scale(.97)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.16,1,.3,1)"}));if(v)A.push(v.animate([{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"}))}
  else if(FX==="c"){var r=s.getBoundingClientRect(),ox=PX.x-r.left,oy=Math.min(PX.y-r.top,r.height);s._o=ox+"px "+oy+"px";s.style.transformOrigin=s._o;
    A.push(s.animate([{transform:"scale(.3)",opacity:0},{opacity:1,offset:.35},{transform:"none",opacity:1}],{duration:440,easing:"cubic-bezier(.16,1,.3,1)"}));if(v)A.push(v.animate([{opacity:0},{opacity:1}],{duration:300,easing:"ease-out"}))}
  else{/* 17h47 plus fluide : translate3d (calque à part), voile au même rythme que la feuille */A.push(s.animate(MONTE,{duration:460,easing:CB}));if(v)A.push(v.animate([{opacity:0},{opacity:1}],{duration:460,easing:CB}))}
  lance(A,2);if(w){w._s=s;w._A=A}recul(true)}
var MONTE=[{transform:"translate3d(0,100%,0)"},{transform:"translate3d(0,0,0)"}];
function sort(s,v,dy){var h=s.getBoundingClientRect().height,a,du;
  if(FX==="b"&&!dy){du=220;a=s.animate([{transform:"none",opacity:1},{transform:"translateY(36px) scale(.98)",opacity:0}],{duration:du,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"})}
  else if(FX==="c"&&!dy){du=260;if(s._o)s.style.transformOrigin=s._o;a=s.animate([{transform:"none",opacity:1},{opacity:1,offset:.5},{transform:"scale(.3)",opacity:0}],{duration:du,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"})}
  else{du=dy?240:320;a=s.animate([{transform:"translate3d(0,"+(dy||0)+"px,0)"},{transform:"translate3d(0,"+(h+30)+"px,0)"}],{duration:du,easing:dy?"cubic-bezier(.2,.6,.4,1)":"cubic-bezier(.4,0,.2,1)",fill:"forwards"})}
  var b=v?v.animate([{opacity:v.style.opacity||1},{opacity:0}],{duration:du,fill:"forwards"}):null;lance([a,b],dy?1:2);return a}
function suit(){var n=0;V2.querySelectorAll(":scope>.v2-lgw,:scope>.v2-rsw,:scope>.v2-ev").forEach(function(w){var ev=!bas(w),o=vu(w)&&!!sh(w);if(o)n++;
  if(o&&!w._vu&&(!ev||FX))entre(sh(w),vo(w),w);
  /* la fenêtre s'est redessinée pendant sa montée (ex. « Pour quel client ? » qui range sa liste) : la nouvelle reprend la montée où elle en était */
  else if(o&&w._vu&&w._A&&w._s&&sh(w)!==w._s&&!FX.match(/[bc]/)){var a0=w._A[0],ns=sh(w);w._s=ns;if(a0&&a0.playState!=="finished"){var a1=ns.animate(MONTE,{duration:460,easing:CB});a1.currentTime=a0.playState==="paused"?0:a0.currentTime;if(a0.playState==="paused")lance([a1],2);w._A=[a1].concat(w._A.slice(1))}}
  else if(ev&&FX&&!o&&w._vu&&!w._parti&&w.isConnected){var s=sh(w);if(s)sort(s,vo(w),0)}
  w._vu=o});if(!n)recul(false)}
var tm=0;(function attend(){V2=D.getElementById("v2");if(!V2){setTimeout(attend,200);return}
  /* 18h06 : tout de suite (avant que l'image soit dessinée), sinon la fenêtre se montrait 1 image en place avant de monter */new (window.PCMutationObserverOrig||MutationObserver)(function(){suit()}).observe(V2,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class"]});suit()})();
/* départ : on garde une copie de la feuille qui redescend, si la vraie a été cachée ou vidée par la fermeture */
function fant(w,dy){var s=sh(w);if(!s)return;var g=w.cloneNode(true);g.classList.add("v2-fant");g.hidden=false;g.setAttribute("aria-hidden","true");g.style.pointerEvents="none";
  var g0=g.querySelector(":scope>.vl-sh"),gv=g.querySelector(":scope>.vl-veil");if(g0&&s._o)g0._o=s._o;
  return function(){if(w.isConnected&&vu(w)&&sh(w))return;w.parentNode&&w.parentNode.appendChild(g);if(!g0){g.remove();return}
    g0.style.transform="";var a=sort(g0,gv,dy||0);a.onfinish=function(){g.remove()};setTimeout(function(){g.remove()},700)}}
var NOCL=0;
D.addEventListener("click",function(e){if(Date.now()<NOCL){e.stopPropagation();e.preventDefault();NOCL=0;return}
  /* 18h06 : toute touche dans une feuille (Plus tard, un choix…) peut la fermer → la copie redescend aussi dans ces cas-là */
  var w=e.target.closest&&e.target.closest("#v2>.v2-lgw,#v2>.v2-rsw");if(!w||!vu(w)||w.classList.contains("v2-fant")||w._glisse)return;
  var f=fant(w,0);if(f)Promise.resolve().then(f)},true);
/* glisser vers le bas pour fermer */
var G=null;
function defile(el,s){for(;el&&el!==s.parentNode;el=el.parentNode){if(el.scrollTop>0)return true}return false}
D.addEventListener("touchstart",function(e){G=null;if(e.touches.length!==1)return;var t=e.target,s=t.closest&&t.closest(".vl-sh,.v2-evb");if(!s)return;var w=s.parentNode;
  if(!w||!w.matches(".v2-lgw,.v2-rsw,.v2-ev")||!vu(w)||sh(w)!==s)return;if(t.closest("input,textarea,select,[contenteditable],canvas,.v2-roue,[data-v2glisse]")||defile(t,s))return;
  var p=e.touches[0];G={w:w,s:s,v:vo(w),x0:p.clientX,y0:p.clientY,dy:0,on:false,h:s.getBoundingClientRect().height,H:[[p.clientY,e.timeStamp]]}},{passive:true,capture:true});
D.addEventListener("touchmove",function(e){if(!G)return;var p=e.touches[0],dx=p.clientX-G.x0,dy=p.clientY-G.y0;
  if(!G.on){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(dy>0&&dy>Math.abs(dx)*1.2){G.on=true;G.y0=p.clientY;dy=0;G.s.getAnimations().forEach(function(a){a.cancel()});G.s.style.transition="none";if(G.v)G.v.style.transition="none"}else{G=null;return}}
  e.preventDefault();var y=dy<0?-Math.sqrt(-dy)*2:dy;G.dy=y;G.s.style.transform="translateY("+y+"px)";if(G.v)G.v.style.opacity=String(Math.max(0,1-Math.max(0,y)/G.h));
  G.H.push([p.clientY,e.timeStamp]);if(G.H.length>6)G.H.shift()},{passive:false,capture:true});
function lache(e){var g=G;G=null;if(!g||!g.on)return;NOCL=Date.now()+450;var a=g.H[0],b=g.H[g.H.length-1],vit=b[1]>a[1]?(b[0]-a[0])/(b[1]-a[1]):0;
  if(g.dy>Math.min(140,g.h*.28)||(vit>.55&&g.dy>24)){var w=g.w,f=bas(w)?fant(w,g.dy):null;w._glisse=true;w._parti=true;
    if(!bas(w)){g.s.animate([{transform:"translateY("+g.dy+"px)"},{transform:"translateY("+(g.h+30)+"px)"}],{duration:240,easing:"cubic-bezier(.2,.6,.4,1)",fill:"forwards"});if(g.v){g.v.style.transition="opacity .24s";g.v.style.opacity="0"}}
    NOCL=0;for(var i=0;i<4&&vu(w);i++){var c=fer(w);if(!c)break;c.click()}w._glisse=false;if(f)Promise.resolve().then(f);
    Promise.resolve().then(function(){if(bas(w)){g.s.style.transform="";g.s.style.transition="";if(g.v){g.v.style.opacity="";g.v.style.transition=""}}});NOCL=Date.now()+450}
  else{var a2=g.s.animate([{transform:"translateY("+g.dy+"px)"},{transform:"none"}],{duration:320,easing:CB});g.s.style.transform="";g.s.style.transition="";
    if(g.v){g.v.style.transition="opacity .32s";g.v.style.opacity="";setTimeout(function(){g.v.style.transition=""},340)}}}
D.addEventListener("touchend",lache,{capture:true});D.addEventListener("touchcancel",lache,{capture:true});
})();
