/* REFONTE 4/12 — « même style partout » (Cyril, 4/12 1h18 : « Bloqué comme ça et go pour ce que tu as déjà fait »).
   Maquettes validées les 3 et 4/12 (project-files captures/esthetique-3-12/versions-bloquees/espace-4-12/) :
   - Accueil : bloc noir (Bonjour, Scanner, micro, bande des jours qui défile, le moment, toucher = la journée descend),
     dessous « À faire aujourd'hui » en 4 tuiles (la plus urgente en noir), au-delà de 4 une pile de fiches qui s'ouvre en feuille ;
   - barre du bas noire (pastille blanche, noms gardés) + rond « + » blanc ;
   - Tout l'Espace en mosaïque (4 grandes tuiles + les autres écrans) ;
   - Planning : Jour, Semaine, Mois, Carte (la vraie carte, fond blanc + détails), Équipe (une tuile par personne).
   Téléphone seulement (l'iPad garde l'Espace d'avant pour l'instant). Les vraies données de l'Espace, les vrais boutons
   (#nb-…, PCEP.agir, PCBarre, PCEQ, la vraie carte). */
(function(){
"use strict";
var d=document,root=d.documentElement,F=window.PCF2;
/* 6/12 (Cyril : « supprime l'ancienne version ») : plus de retour possible à l'Espace d'avant (?rf=0, ?rfpg=0 retirés) ;
   le nouveau style est posé avant tout, même si une autre partie de l'Espace n'a pas chargé */
root.classList.add("rf","rfpg-on");root.classList.toggle("rfgr",matchMedia("(min-width:701px)").matches);
try{localStorage.removeItem("pc-rf-pg-off")}catch(e){}
if(!F||!window.PCEP||!window.PCBarre)return;
var A=F.A,X=F.X;
var MQ=matchMedia("(max-width:700px),(min-width:701px)");
/* 6/12 (Cyril, piste F « tableau de bord ») : la tablette couchée et le PC passent au nouveau style ; la tablette debout garde l'ancien pour l'instant */
var GE=matchMedia("(min-width:701px)");
function ge(){return GE.matches}
function tel(){return MQ.matches}
function mets(){root.classList.toggle("rf",tel());root.classList.toggle("rfgr",tel()&&ge())}
mets();if(MQ.addEventListener)MQ.addEventListener("change",function(){mets();page();if(window.PCF2Rendre)PCF2Rendre()});
var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var lsG=function(k,v){try{var x=JSON.parse(localStorage.getItem(k));return x==null?v:x}catch(e){return v}};
/* 5/12 (Cyril : « quand il y a un bug, ça revient à l'ancienne version ») : le nouveau style est posé dès le départ,
   avant tout le reste ; avant, un plantage plus haut dans ce fichier empêchait d'arriver jusqu'ici (ligne ~480). */
var RFPG=true;
root.classList.toggle("rfpg-on",RFPG);
var lsS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function sv(p,w){return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(w?' style="stroke-width:'+(Math.round(w*68)/100)+'"':'')+'>'+p+'</svg>'}
/* icônes au trait fin (les mêmes que les maquettes validées, icones-trait-fin.js), dessinées en vrai SVG : nettes sur iPhone, trait affiné (Cyril 4/12 7h54) */
var RFICM={"predevis":"<path d=\"M13 20.5H7a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 7 3.5h7.5A2.5 2.5 0 0 1 17 6v3M8 8h6M8 11.5h3.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M15 14.5h4.4a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1-1.6 1.6H15a1.6 1.6 0 0 1-1.6-1.6v-2.8a1.6 1.6 0 0 1 1.6-1.6zM17.2 12.3v2.2\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"15.9\" cy=\"17.5\" r=\"0.8\" fill=\"currentColor\"/><circle cx=\"18.5\" cy=\"17.5\" r=\"0.8\" fill=\"currentColor\"/>","devis":"<path d=\"M13.6 20.5H7a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 7 3.5h7.5A2.5 2.5 0 0 1 17 6v3.6M8 8h6M8 11.5h3.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M19.3 12.2l1.5 1.5-6.1 6.1-2.3.6.6-2.3z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","factures":"<path d=\"M6.5 3.5h11v17l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.3 1.4z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M14.2 9.3a2.8 2.8 0 1 0 0 3.6M8.6 10.3h4.2M8.6 12h4.2\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","cadences":"<g transform=\"translate(12 12) scale(.86) translate(-12 -12)\"><path stroke=\"currentColor\" stroke-width=\"4.4\" stroke-linejoin=\"round\" d=\"M3.4 15.6a8.6 8.6 0 0 1 17.2 0v1.6a2 2 0 0 1-2 2H5.4a2 2 0 0 1-2-2z\" fill=\"currentColor\"/><g><path d=\"M12 15.4l3.4-4.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"12\" cy=\"15.4\" r=\"1.8\" fill=\"currentColor\" /><path d=\"M6.6 13.4h.6M17 13.4h.6M8.4 9.6l.4.4M12 8v.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></g></g>","chantiers":"<path d=\"M3.5 17.5h17M5 17.5v-1.5a7 7 0 0 1 14 0v1.5M10 9.3V7.4a.9.9 0 0 1 .9-.9h2.2a.9.9 0 0 1 .9.9v1.9\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","plans":"<path d=\"M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5zM3.5 12h6M14 12h6.5M12 3.5v5M12 13v7.5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","cotes":"<path d=\"M3.6 15.6 15.6 3.6a1.5 1.5 0 0 1 2.1 0l2.7 2.7a1.5 1.5 0 0 1 0 2.1L8.4 20.4a1.5 1.5 0 0 1-2.1 0l-2.7-2.7a1.5 1.5 0 0 1 0-2.1zM7.4 11.8l2 2M10.2 9l1.4 1.4M13 6.2l2 2\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","vehicules":"<path d=\"M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5V17H8.6M3 7.5V15.5A1.5 1.5 0 0 0 4.5 17h.9M15 9.5h3l3 3.8V15.5a1.5 1.5 0 0 1-1.5 1.5h-.9M15 17h1.4\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"7\" cy=\"17.3\" r=\"1.9\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"17.9\" cy=\"17.3\" r=\"1.9\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","monequipe":"<circle cx=\"12\" cy=\"7.5\" r=\"3\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M6.5 19c.5-3 2.6-4.6 5.5-4.6s5 1.6 5.5 4.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"5\" cy=\"10\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\"/><circle cx=\"19\" cy=\"10\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M2.5 17c.3-1.8 1.3-2.8 2.8-3M21.5 17c-.3-1.8-1.3-2.8-2.8-3\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","equipe":"<circle cx=\"12\" cy=\"7.5\" r=\"3\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M6.5 19c.5-3 2.6-4.6 5.5-4.6s5 1.6 5.5 4.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"5\" cy=\"10\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\"/><circle cx=\"19\" cy=\"10\" r=\"2.2\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M2.5 17c.3-1.8 1.3-2.8 2.8-3M21.5 17c-.3-1.8-1.3-2.8-2.8-3\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","prix":"<path d=\"M2.8 4h2.3l2.3 10.6h10.8L20.6 7H6.2\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"9.4\" cy=\"19\" r=\"1.5\" fill=\"none\" stroke=\"currentColor\"/><circle cx=\"16.8\" cy=\"19\" r=\"1.5\" fill=\"none\" stroke=\"currentColor\"/>","produits":"<path d=\"M12.6 3.5H19a1.5 1.5 0 0 1 1.5 1.5v6.4a2 2 0 0 1-.6 1.4l-7.4 7.4a2 2 0 0 1-2.8 0l-5.4-5.4a2 2 0 0 1 0-2.8l7.4-7.4a2 2 0 0 1 1.4-.6zM9.5 12.5l2 2M12 10l2 2\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"16.4\" cy=\"7.6\" r=\"1.3\" fill=\"none\" stroke=\"currentColor\"/>","depenses":"<path d=\"M6 5.5h12A2.5 2.5 0 0 1 20.5 8v8a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 16V8A2.5 2.5 0 0 1 6 5.5zM3.5 9.5h17M7 15h3.5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","clients":"<circle cx=\"9\" cy=\"8.2\" r=\"3.2\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M3.4 19.6c.6-3.3 2.8-5.1 5.6-5.1s5 1.8 5.6 5.1\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"16.6\" cy=\"9\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M16.4 14.4c2.3.1 3.8 1.5 4.3 4.1\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","reseaux":"<circle cx=\"17.5\" cy=\"6\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"6.5\" cy=\"12\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"17.5\" cy=\"18\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M8.7 10.8l6.6-3.6M8.7 13.2l6.6 3.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","options":"<circle cx=\"7.5\" cy=\"7.5\" r=\"3.3\" fill=\"none\" stroke=\"currentColor\"/><circle cx=\"16.5\" cy=\"7.5\" r=\"3.3\" fill=\"none\" stroke=\"currentColor\"/><circle cx=\"7.5\" cy=\"16.5\" r=\"3.3\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M16.5 13v7M13 16.5h7\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","reglages":"<circle cx=\"12\" cy=\"12\" r=\"2.8\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M10.3 3.6h3.4l.5 2.3 1.6.9 2.2-.8 1.7 2.9-1.7 1.6v1.9l1.7 1.6-1.7 2.9-2.2-.8-1.6.9-.5 2.3h-3.4l-.5-2.3-1.6-.9-2.2.8-1.7-2.9 1.7-1.6v-1.9L4.1 8.9l1.7-2.9 2.2.8 1.6-.9z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","widgets":"<path d=\"M6 3.5h3.5A2 2 0 0 1 11.5 5.5v3.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2zM14.5 3.5H18a2 2 0 0 1 2 2V7a2 2 0 0 1-2 2h-3.5a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2zM14.5 12H18a2 2 0 0 1 2 2v4.5a2 2 0 0 1-2 2h-3.5a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2zM6 14.5h3.5a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","scanner":"<path d=\"M3.6 8.4V6.6a3 3 0 0 1 3-3h1.8M15.6 3.6h1.8a3 3 0 0 1 3 3v1.8M20.4 15.6v1.8a3 3 0 0 1-3 3h-1.8M8.4 20.4H6.6a3 3 0 0 1-3-3v-1.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7 12h10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","micro":"<g transform=\"translate(12 12) scale(.86) translate(-12 -12)\"><rect stroke=\"currentColor\" stroke-width=\"4.4\" stroke-linejoin=\"round\" x=\"8.4\" y=\"2.6\" width=\"7.2\" height=\"12\" rx=\"3.6\" fill=\"currentColor\" /><g></g><path d=\"M5.2 11.4a6.8 6.8 0 0 0 13.6 0M12 18.2v3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></g>","loupe":"<circle cx=\"11\" cy=\"11\" r=\"7\" fill=\"none\" stroke=\"currentColor\"/><path d=\"M20.5 20.5l-4.6-4.6\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\"/>","lune":"<g transform=\"translate(12 12) scale(.86) translate(-12 -12)\"><path stroke=\"currentColor\" stroke-width=\"4.4\" stroke-linejoin=\"round\" d=\"M19.6 14.6A7.6 7.6 0 1 1 9.4 4.4a6.2 6.2 0 0 0 10.2 10.2z\" fill=\"currentColor\"/><g></g></g>","soleil":"<circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\"/><path d=\"M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.1\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","creer":"<path d=\"M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5zM12 8v8M8 12h8\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>","planning":"<path d=\"M6.5 5h11a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM3.5 10h17M8 3v4M16 3v4\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"13.8\" r=\"0.95\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"13.8\" r=\"0.95\" fill=\"currentColor\"/><circle cx=\"16\" cy=\"13.8\" r=\"0.95\" fill=\"currentColor\"/><circle cx=\"8\" cy=\"17.2\" r=\"0.95\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"17.2\" r=\"0.95\" fill=\"currentColor\"/>","accueil":"<path d=\"M4 10.6 12 4l8 6.6v8.4a1.5 1.5 0 0 1-1.5 1.5H15v-5.2a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5.2H5.5A1.5 1.5 0 0 1 4 19z\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>"};
/* icônes au trait fin qui manquaient (Cyril 4/12 13h18 « icônes trop épaisses et floues ») : même dessin que les autres (24 px, trait 1,35, bouts ronds) */
var RFIC2={
 afaire:'<rect x="4.5" y="4.5" width="15" height="15" rx="4"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>',
 valide:'<circle cx="12" cy="12" r="8"/><path d="M8.6 12.2l2.3 2.3 4.5-4.8"/>',
 aide:'<circle cx="12" cy="12" r="8"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 1.9-2.2 3.4"/><path d="M12 16.6v.1"/>',
 alerte:'<path d="M12 4.5l8 14H4z"/><path d="M12 10v4M12 16.6v.1"/>',
 appel:'<path d="M6.5 4.5h3l1.5 4-2 1.3a10 10 0 0 0 5.2 5.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A14.5 14.5 0 0 1 4.5 6.5a2 2 0 0 1 2-2z"/>',
 telephone:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M11 17.5h2"/>',
 sms:'<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4 3.5V16h0a1 1 0 0 1-1-1z"/><path d="M8.5 9h7M8.5 12h4.5"/>',
 mail:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M4.5 7.5l7.5 5.5 7.5-5.5"/>',
 route:'<path d="M3.5 11l17-7-7 17-2-8z"/>',
 assistant:'<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M3.5 8h17M6.5 6h.1M8.5 6h.1"/><path d="M9 11h6a1.5 1.5 0 0 1 1.5 1.5v.5a1.5 1.5 0 0 1-1.5 1.5h-3.5L9.5 16.5v-2H9A1.5 1.5 0 0 1 7.5 13v-.5A1.5 1.5 0 0 1 9 11z"/>',
 cliky:'<rect x="5" y="7" width="14" height="11" rx="3.5"/><path d="M12 7V4.5M9.5 12v.1M14.5 12v.1M9.5 15h5"/>',
 avis:'<path d="M12 4.5l2.3 4.7 5.2.8-3.8 3.7.9 5.2L12 16.4l-4.6 2.5.9-5.2-3.8-3.7 5.2-.8z"/>',
 barrebas:'<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M3.5 15h17M8 17h.1M12 17h.1M16 17h.1"/>',
 cadenas:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2"/>',
 cle:'<circle cx="8" cy="15" r="3.8"/><path d="M10.8 12.2L19.5 3.5M16.5 6.5l2 2M14.5 8.5l1.8 1.8"/>',
 colis:'<path d="M4.5 8l7.5-4 7.5 4v8.5L12 20.5l-7.5-4z"/><path d="M4.5 8L12 12l7.5-4M12 12v8.5M8.3 6l7.5 4"/>',
 conversation:'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h8A2.5 2.5 0 0 1 17 6.5v5a2.5 2.5 0 0 1-2.5 2.5H9l-3.5 3V14A1.5 1.5 0 0 1 4 12.5z"/><path d="M17 9h.5A2.5 2.5 0 0 1 20 11.5v4a1.5 1.5 0 0 1-1.5 1.5V20l-3-3H12a2.5 2.5 0 0 1-2.2-1.3"/>',
 corbeille:'<path d="M4.5 7h15M9.5 7V5h5v2M6.5 7l1 12.5h9l1-12.5M10 10.5v6M14 10.5v6"/>',
 documents:'<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M8.5 12h7M8.5 15.5h5"/>',
 notes:'<rect x="5.5" y="3.5" width="13" height="17" rx="2.5"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4"/>',
 drapeau:'<path d="M6 20.5V4M6 4.5h10.5l-2 4 2 4H6"/>',
 identite:'<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M6 15.5a3.2 3.2 0 0 1 6 0M14 10h3.5M14 13h3.5"/>',
 personne:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5a7 7 0 0 1 14 0"/>',
 image:'<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>',
 photo:'<path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.3"/>',
 immeuble:'<rect x="5.5" y="3.5" width="13" height="17" rx="1.5"/><path d="M9 7.5h.1M12 7.5h.1M15 7.5h.1M9 11h.1M12 11h.1M15 11h.1M9 14.5h.1M15 14.5h.1M10.5 20.5v-3.5h3v3.5"/>',
 lecture:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 lien:'<path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1"/><path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1"/>',
 radiateur:'<rect x="4" y="6" width="16" height="12" rx="2.5"/><path d="M8 6v12M12 6v12M16 6v12M6 18v2M18 18v2"/>',
 reservation:'<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M9 14.5l2 2 4-4"/>',
 travaux:'<path d="M4 11.5L12 5l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9 14.5l2 2 4-4"/>',
 tva:'<circle cx="12" cy="12" r="8"/><path d="M9 15l6-6M9.5 9.5h.1M14.5 14.5h.1"/>',
 enduit:'<path d="M5 15.5l9-9 3.5 3.5-9 9H5z"/><path d="M12.5 8l3.5 3.5M17 5l2 2"/>',
 isolation:'<rect x="3.5" y="6" width="17" height="12" rx="1.5"/><path d="M3.5 12c2-3 4-3 5.7 0s3.7 3 5.6 0 3.7-3 5.7 0"/>',
 ossature:'<path d="M4.5 4.5v15M10 4.5v15M15.5 4.5v15M19.5 4.5v15M4.5 4.5h15M4.5 19.5h15"/>',
 plaques:'<rect x="4" y="4.5" width="7" height="15" rx="1"/><rect x="13" y="4.5" width="7" height="15" rx="1"/>',
 vis:'<path d="M9 4.5h6l-1 3h-4z"/><path d="M12 7.5V20M10 10.5l4-1M10 13.5l4-1M10 16.5l4-1"/>',
 equipe:'<circle cx="9" cy="9" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M15.5 14.2A4.5 4.5 0 0 1 20.5 19"/>',
 planning:'<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M8 13.5h.1M12 13.5h.1M16 13.5h.1M8 16.5h.1M12 16.5h.1"/>',
 euro:'<path d="M17 6.5a6.5 6.5 0 1 0 0 11M5 10.5h8M5 13.5h8"/>'};
function fins(){if(!tel())return;var tout=root.classList.contains("rfpg-on");[].forEach.call(d.querySelectorAll(tout?"svg.pci":"#rfnav svg.pci,#f2m.rfm svg.pci,#rfpl svg.pci,.rfa svg.pci,.rfx svg.pci,#rfsheet svg.pci"),function(g){var k=g.getAttribute("data-pci"),m=(g.closest("label")&&RFIC2[k])||RFICM[k]||(tout?RFIC2[k]:"");if(!m)return; /* 5/12 : dans un champ de recherche, la loupe reste fine (comme dans Tout l'Espace) */
  var n=d.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 24 24");n.setAttribute("aria-hidden","true");n.setAttribute("class",((g.getAttribute("class")||"").replace(/\bpci\b/g,"")+" rfi").trim()); /* 5/12 : garde la taille prévue (la loupe du Scanner devenait géante) */n.setAttribute("data-rfi",k);n.innerHTML=m;g.parentNode.replaceChild(n,g)})}
var finT=0;new MutationObserver(function(){if(finT)return;finT=requestAnimationFrame(function(){finT=0;fins()})}).observe(d.body,{childList:true,subtree:true});
var I={
 mic:sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 scan:sv('<path d="M3.6 8.4V6.6a3 3 0 0 1 3-3h1.8M15.6 3.6h1.8a3 3 0 0 1 3 3v1.8M20.4 15.6v1.8a3 3 0 0 1-3 3h-1.8M8.4 20.4H6.6a3 3 0 0 1-3-3v-1.8"/><path d="M7 12h10"/>',2.1),
 nav:sv('<path d="M3 11l18-8-8 18-2-8z"/>'),tel:sv('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
 plus:sv('<path d="M12 5v14M5 12h14"/>'),chg:sv('<path d="M15 5l-7 7 7 7"/>',2),chd:sv('<path d="M9 5l7 7-7 7"/>',2),ok:sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>',2),
 rel:sv('<path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 003.4 0"/>',2),
 rep:sv('<path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"/>',2),
 cmd:sv('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h3l2.6 12.2h10.6l2-8.2H6.4"/>',2),
 arr:sv('<path d="M7 17L17 7M9 7h8v8"/>',2),env:sv('<path d="M4 12 20 4.5 14.5 20l-3-6.5z"/><path d="M11.5 13.5 20 4.5"/>',2),
 carte:sv('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h3"/>',2),
 cle:sv('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M15 8l2 2"/>',2),
 prix:sv('<path d="M4 17l5-5 3.5 3.5L20 8"/><path d="M15 8h5v5"/>',2),
 down:sv('<path d="M6 9l6 6 6-6"/>',2.4),up:sv('<path d="M6 15l6-6 6 6"/>',2.4),
 loupe:sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',2),
 grille:sv('<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>'),
 casque:sv('<path d="M3 17h18M5 17v-3a7 7 0 0 1 14 0v3M10 7.5V5h4v2.5"/>'),
 lune:sv('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
 inv:sv('<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>'),
 soleil:sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')};
var JC=["D","L","M","M","J","V","S"],JL=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"],JS=["Dim","Lun","Mar","Mer","Jeu","Ven","Sam"],
 MO=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function p2(n){return (n<10?"0":"")+n}
function iso(x){return x.getFullYear()+"-"+p2(x.getMonth()+1)+"-"+p2(x.getDate())}
function dte(s){return new Date(s+"T12:00:00")}
function plus(x,n){var y=new Date(x);y.setDate(y.getDate()+n);return y}
function auj(){var j=A.AUJ();return new Date(j.getFullYear(),j.getMonth(),j.getDate(),12)}
function TOD(){return iso(auj())}
var FILT=null,CUST=null;function evs(k){try{return (A.evs(k)||[]).filter(function(e){return !FILT||FILT(e)}).slice().sort(function(a,b){return A.hm(a.s)-A.hm(b.s)})}catch(e){return []}}
function estCh(e){return /^(run|plan|done|st)$/.test(e.k)}
function hh(s){return String(s||"").replace(/^0(\d)/,"$1")}
function lab(k){var x=dte(k);if(k===TOD())return "Aujourd’hui";return JL[x.getDay()]+" "+(x.getDate()===1?"1er":x.getDate())+" "+MO[x.getMonth()]}
function now(){return A.nowMin()}
function nomCli(k){try{return F.nomCli(k)}catch(e){return String(k||"")}}
function eur(n){return Math.round(n).toLocaleString("fr-FR")}
function prenom(){var s=String(F.salut()||"");return s.replace(/^Bon(jour|soir)\s*/,"").trim()}

/* ---------------- quelle page est affichée ---------------- */
function courant(){var b=$("nav.nav [aria-selected=true]");return b?b.dataset.v:"accueil"}
/* 10/12 Cyril (page Chantiers ouverte depuis Tout l'Espace : « on ne peut pas revenir en arrière, vérifie sur toutes les pages comme celle-là ») :
   chaque page retient d'où on l'a ouverte (Tout l'Espace, ou une autre page par une tuile). Son bloc noir porte alors le « ‹ » (même rond que la fiche chantier)
   qui y ramène, dans l'état laissé. Ouverte par la barre du bas, une page est un menu principal : pas de « ‹ ». Gardé le temps de la session (reprise après rechargement). */
var ORIG={},DERV=null,TCLIC=null,BCLIC={t:0},RETOUR=0;try{ORIG=JSON.parse(sessionStorage.getItem("pc-rf-orig")||"{}")||{}}catch(e){ORIG={}}
function origSauve(){try{sessionStorage.setItem("pc-rf-orig",JSON.stringify(ORIG))}catch(e){}}
function origSuit(v){if(v===DERV)return;var t=Date.now();
  if(DERV===null){DERV=v;return} /* première page affichée : on garde ce qui a été retenu avant le rechargement */
  if(RETOUR&&t-RETOUR<2500){}else if((BCLIC.v===v&&t-BCLIC.t<1500)||v==="accueil")delete ORIG[v];
  else if(TCLIC&&t-TCLIC.t<2500)ORIG[v]={tout:1,base:TCLIC.base,q:TCLIC.q||""};
  else ORIG[v]={v:DERV};
  if(ORIG[v]&&ORIG[v].v===v)delete ORIG[v];
  TCLIC=null;RETOUR=0;DERV=v;origSauve()}
function origVa(v){var o=ORIG[v];if(!o)return;RETOUR=Date.now();
  var base=o.tout?o.base:o.v,n=base&&base!==v?$("#nb-"+base):null;if(n)n.click();
  if(o.tout)setTimeout(function(){var m=$('#rfnav [data-rfb="menu"]');if(m&&!(PCBarre.ouvert&&PCBarre.ouvert()))m.click();
    /* Tout l'Espace revient comme on l'a laissé : la recherche tapée est remise */
    if(o.q)setTimeout(function(){var q=$("#rfm-q");if(q&&!q.value){q.value=o.q;q.dispatchEvent(new Event("input",{bubbles:true}))}},80)},n?60:0)}
var RFP={accueil:1,planning:1};
function page(){var v=courant(),on=tel()&&RFP[v]&&!(v==="planning"&&PLORIG);origSuit(v);
  root.classList.toggle("rfp",!!on);Object.keys(RFP).forEach(function(k){root.classList.toggle("rfp-"+k,!!on&&k===v)});
  if(on&&v==="planning")plan();[].forEach.call(d.querySelectorAll(".view.rf-act"),function(x){if(x.id!=="v-"+v||!on)x.classList.remove("rf-act")});if(on&&PG&&PG[v]){pgVeille(v);pgSync(v);var V=d.getElementById("v-"+v);if(V&&!V.classList.contains("rf-act"))V.classList.add("rf-act")}barre()}

/* ================= la barre du bas ================= */
var nav=d.createElement("nav");nav.id="rfnav";nav.className="rfx";nav.setAttribute("aria-label","Menu principal");d.body.appendChild(nav);
/* Cyril 4/12 16h58 : la barre n'arrive pas avant le reste (écran d'ouverture ProClik, présentation) : elle attend, puis monte avec l'Accueil */
(function(){var T0=Date.now(),occ=function(){var w=d.getElementById("welcome");return !!((Date.now()-T0<13000&&(d.getElementById("pc-ouv")||d.getElementById("pc-ouk")||d.getElementById("pc-ini")))||(w&&!w.hidden&&getComputedStyle(w).display!=="none"))};
  var f=function(){var o=occ();if(o){if(!root.classList.contains("rf-attente"))root.classList.add("rf-attente")} /* 9/12 23h55 : add() réécrit la classe même si elle y est déjà → devis.js, clients.js… se redessinaient 8 fois par seconde */else if(root.classList.contains("rf-attente")){root.classList.remove("rf-attente");clearInterval(t);mo.disconnect()}};
  var mo=new MutationObserver(f),t=setInterval(f,120);mo.observe(d.body,{childList:true});f();if(!root.classList.contains("rf-attente")){clearInterval(t);mo.disconnect()}
  /* la présentation peut revenir plus tard (Revoir la présentation) */
  setInterval(function(){var w=d.getElementById("welcome");root.classList.toggle("rf-attente2",!!(w&&!w.hidden&&getComputedStyle(w).display!=="none"))},400)})();
/* Cyril 4/12 13h57 : la barre du bas est toujours là, SAUF quand une fenêtre a sa propre barre avec ses menus (pré-devis en grand, plan, prise de cotes) :
   c'est alors sa barre à elle qui prend le relais */
setInterval(function(){if(!tel())return;var vis=function(e){if(!e||e.hidden||e.closest("[hidden]"))return false;var r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight};
  var vb=d.getElementById("vov-b"),relais=root.classList.contains("pc-plan-plein")||[].some.call(d.querySelectorAll(".ctov"),vis)||!!(vb&&vb.classList.contains("pdw-on")&&vis(vb))
   /* 4/12 18h : une fenêtre avec ses boutons en bas (Annuler / Supprimer, Valider…) : ses boutons prennent la place de la barre, rien n'est caché dessous */
   ||[].some.call(d.querySelectorAll(".pcov:not([hidden]) :is(#vov-f,.pcov-f)"),function(f){return vis(f)&&!!f.querySelector("button,a")});
  root.classList.toggle("rf-relais",relais)},300);
function info(v){try{return PCBarre.info(v)}catch(e){return null}}
function badge(v){var s=$("#nb-"+v+" .badge");return s&&!s.hidden?+(s.textContent||0)||0:0}
function barre(){if(!tel()){nav.hidden=true;return}nav.hidden=false;
  var cur=courant(),tout=!!(PCBarre.ouvert&&PCBarre.ouvert()),L=[["accueil","Accueil"],["planning","Planning"],["devis","Devis"]],h='<div class="rf-pil">';
  L.forEach(function(x){var i=info(x[0]),n=badge(x[0]);if(!i||!$("#nb-"+x[0]))return;
    h+='<button type="button" data-rfb="'+x[0]+'" class="'+(!tout&&cur===x[0]?"rf-on":"")+'" aria-label="'+x[1]+'"><span class="rf-ri">'+i.ico+(NS&&n?"<em>"+n+"</em>":"")+"</span>"+(NS?'<span class="rf-ns-l">'+x[1]+"</span>":x[1]+(n?"<em>"+n+"</em>":""))+"</button>"});
  h+='<button type="button" data-rfb="menu" class="'+(tout?"rf-on":"")+'" aria-label="Tout l’Espace"><span class="rf-ri">'+I.grille+"</span>"+(NS?'<span class="rf-ns-l">Tout</span>':"Tout")+"</button></div>";
  h+='<button type="button" class="rf-plus" data-rfb="plus" aria-label="Créer">'+I.plus+"</button>";
  if(nav._h!==h){nav._h=h;nav.innerHTML=h}}
nav.addEventListener("click",function(e){var b=e.target.closest("[data-rfb]");if(!b)return;var v=b.dataset.rfb;
  /* la barre reste visible au-dessus des fenêtres : un appui ferme d'abord la fenêtre ouverte (fiche, Réglages, Mes options…) */
  if(root.classList.contains("rfpg-on")){var xs=$("#xsheet.on"),xc=$("#x-close");if(xs&&xc)xc.click();var mo=$(".mo-pan.on .mo-voile");if(mo)mo.click()}
  if(v==="menu"){PCBarre.ouvert()?PCBarre.ferme():PCBarre.ouvre();setTimeout(barre,30);return}
  if(PCBarre.ouvert&&PCBarre.ouvert())PCBarre.ferme();
  if(v==="plus"){PCEP.agir("ep-creer");return}
  BCLIC={t:Date.now(),v:v};if(ORIG[v]&&v===courant()){delete ORIG[v];origSauve();if(PG[v])setTimeout(function(){pgSync(v)},40)}
  var n=$("#nb-"+v);if(n)n.click();setTimeout(page,30)});
/* 9/12 (fluidité) : les pastilles et icônes de l'ancienne barre sont réécrites sans cesse ; seul un vrai changement d'onglet relance page() (qui redessine la page) — un chiffre qui change met juste la barre à jour */
new MutationObserver(function(M){if(M.some(function(m){return m.type==="attributes"}))page();else barre()}).observe($("nav.nav"),{subtree:true,attributes:true,attributeFilter:["aria-selected","hidden"],childList:true,characterData:true});
setInterval(barre,3000);

/* 9/12 13h47 Cyril : la bande défile JOUR PAR JOUR (doigt() + vibre()), plus de saut d'une semaine */
/* ================= l'Accueil ================= */
var XT=6,SEL=XT,OUV=false,PILE=false;
function jours14(){var t=auj(),R=[];for(var i=-XT;i<14-XT;i++){var x=plus(t,i),k=iso(x);R.push({k:k,x:x,ev:evs(k)})}return R}
function points(L,on){var c=Math.min(3,L.length),ch=L.some(estCh),h="";for(var i=0;i<c;i++)h+='<i class="'+(ch&&i===0?"rf-c":"")+'"></i>';return '<span class="rf-pts">'+h+"</span>"}
/* 9/12 Cyril « un seul calendrier partout » : la bande des jours = une LIGNE du Mois validé (lundi → dimanche, mêmes cases,
   aujourd'hui en case pleine, contour fin autour des jours d'un même chantier, mêmes points). Glisser = semaine d'avant / d'après. */
/* 9/12 Cyril « je n'aime pas » (contour + trait + point doré) : AUCUN contour par défaut ; seul le chantier TOUCHÉ en bas du bloc noir
   (la carte du moment ou une ligne de la liste) prend le contour fin sur ses jours. Toucher à nouveau = on l'enlève. */
var BMC=null;
function bande(D,sel,act){var h="",LT=["D","L","M","M","J","V","S"],on=D.map(function(j){return act==="j:"&&!!BMC&&chIds(j.k).indexOf(BMC)>-1});
  D.forEach(function(j,i){var x=j.x,t=j.k===TOD(),w=x.getDay(),we=!w||w===6,bx=on[i]?" rf-bx"+(on[i-1]?"":" rf-bxd")+(on[i+1]?"":" rf-bxf"):"";
    h+='<div class="rfd'+(t?" rf-tod":"")+(i===sel?" rf-on":"")+(we?" rf-we":"")+bx+'" data-i="'+i+'" data-rf="'+act+i+'" data-rfp="'+act+i+'"><span class="rf-wl">'+LT[w]+"</span><b>"+x.getDate()+"</b>"+points(j.ev)+"</div>"});
  return '<div class="rfwk rf-bm rf-bs" data-act="'+act+'">'+h+"</div>"}
/* 10/12 (vidéo Cyril) : la bande n'est plus remplacée (elle disparaissait une image et sautait de semaine) : seules les classes du contour changent */
function bmRedessine(){var D=jours14(),w=$(".rfa .rfwk.rf-bm");if(w){var t=d.createElement("div");t.innerHTML=bande(D,SEL,"j:");var nw=t.firstChild,A=w.querySelectorAll(".rfd"),B=nw.querySelectorAll(".rfd");
    if(A.length===B.length)[].forEach.call(A,function(c,i){if(c.className!==B[i].className)c.className=B[i].className});
    else{var sl=w.scrollLeft;w.parentNode.replaceChild(nw,w);nw.scrollLeft=sl;doigt(nw)}}
  if(typeof pl!=="undefined"&&pl&&$(".rfwk.rf-bm",pl)){pl._h="";try{plan()}catch(er){}}}
d.addEventListener("click",function(e){var n=e.target.closest&&e.target.closest(".rfa .rfnow,.rfa .rfrow");if(!n||e.target.closest("button"))return;
  var j=jours14()[SEL];if(!j)return;var ev=null;if(n.classList.contains("rfnow"))ev=moment(j).e;else{var R=reste(j),ix=[].indexOf.call(n.parentNode.querySelectorAll(".rfrow"),n);ev=R[ix]}
  var C=X.CH||{},id=null;if(ev&&estCh(ev)){if(ev.x&&C[ev.x.ch])id=ev.x.ch;else Object.keys(C).forEach(function(k){if(!id&&C[k].n&&String(ev.t||"").indexOf(C[k].n)>-1)id=k})}if(!id)return;
  /* 10/12 14h01 Cyril : « quand on touche un chantier, celui-ci s'ouvre » (avant : contour de ses jours sur la bande) */
  e.stopImmediatePropagation();if(!window.PCCH)return;var nb=d.getElementById("nb-chantiers");if(nb)nb.click();setTimeout(function(){PCCH.ouvrir(id)},80)},true);
function bande0(D,sel,act){return '<div class="rfwk">'+D.map(function(j,i){var t=j.k===TOD();
  return '<div class="rfd'+(t?" rf-tod":"")+(i===sel?" rf-on":"")+'" data-i="'+i+'" data-rf="'+act+i+'"><div class="rf-l"><span class="rf-j">'+JC[j.x.getDay()]+"</span><b>"+j.x.getDate()+"</b></div>"+points(j.ev)+"</div>"}).join("")+"</div>"}
/* le moment : en cours, sinon le prochain ; la journée finie montre demain */
function moment(j){var L=j.ev,t=j.k===TOD(),n=now();if(!L.length)return {e:null};
  if(!t)return {e:L[0],i:0};
  for(var i=0;i<L.length;i++){var e=L[i];if(A.hm(e.e||e.s)>n)return {e:e,i:i,cur:A.hm(e.s)<=n}}
  return {e:null,fini:true}}
function carte(j){var m=moment(j),t=j.k===TOD();
  if(!m.e){if(m.fini){var dm=evs(iso(plus(auj(),1)))[0];return '<div class="rf-r"><span class="rf-lib">☾</span><div style="min-width:0"><div class="rf-t">Journée terminée</div><div class="rf-s">'+(dm?"Demain "+esc(hh(dm.s))+" · "+esc(dm.t):"Demain, rien de prévu")+"</div></div></div>"}
    return '<div class="rf-r"><span class="rf-lib">☾</span><div style="min-width:0"><div class="rf-t">Journée libre</div><div class="rf-s">'+esc(lab(j.k))+" · rien de prévu</div></div></div>"}
  var e=m.e,l=A.lieu(e),sub=t?hh(e.s)+(e.e?" – "+hh(e.e):"")+(e.w?" · "+e.w:""):lab(j.k)+" · "+hh(e.s)+(e.w?" · "+e.w:""),pc=0;
  if(m.cur){var a=A.hm(e.s),b=A.hm(e.e||e.s);pc=b>a?Math.max(3,Math.min(100,Math.round((now()-a)/(b-a)*100))):0}
  return '<div class="rf-r"><div style="flex:1;min-width:0"><div class="rf-t">'+esc(e.t)+'</div><div class="rf-s">'+esc(sub)+"</div></div>"+
   (l?'<button type="button" class="rf-go" data-rf="ya:'+esc(l)+'" aria-label="Y aller : '+esc(l)+'">'+I.nav+"</button>":"")+"</div>"+(m.cur?'<div class="rfbar"><i style="width:'+pc+'%"></i></div>':"")}
function reste(j){var m=moment(j),R=j.ev.filter(function(e){return e!==m.e});if(j.k===TOD()&&m.e)R=j.ev.slice(m.i+1);if(j.k===TOD()&&!m.e)R=[];return R}
function plusLigne(j){var R=reste(j);if(!R.length)return "";var nx=R.filter(function(e){return !/^Pause/i.test(e.t)})[0]||R[0];
  var mm=j.k===TOD()&&A.hm(nx.s)<=now();return '<span>'+(mm?"En même temps":"Ensuite "+esc(hh(nx.s)))+" · "+esc(nx.t)+"</span><em>+"+R.length+" "+I.down+"</em>"}
function lignes(j){var R=reste(j);if(!R.length)return "";
  return '<div class="rf-ln"></div>'+R.map(function(e,i){return '<div class="rfrow" style="--i:'+i+'"><div class="rf-h">'+esc(hh(e.s))+'</div><span class="rf-p'+(estCh(e)?" rf-c":"")+'"></span><div class="rf-x"><b>'+esc(e.t)+"</b><small>"+esc(e.w||"")+"</small></div></div>"}).join("")}
/* À faire : les vraies choses à faire de l'Espace ; la facture en retard passe en premier, en noir */
var TI={predevis:["ok",function(n){return n>1?"Valider "+n+" pré‑devis":"Valider le pré‑devis"}],facture:["env",function(n){return n>1?"Envoyer "+n+" factures":"Envoyer la facture"}],
 fournisseur:["prix",function(n){return n>1?n+" prix fournisseur ont changé":"Un prix fournisseur a changé"}],depense:["carte",function(n){return n>1?"Ranger "+n+" dépenses":"Ranger la dépense"}],
 entretien:["cle",function(n){return n>1?"Prévoir "+n+" entretiens":"Prévoir l’entretien"}],attente:["rep",function(n){return "Suivre "+n+" demande"+(n>1?"s":"")}]};
function enRetard(){var R=[];try{(F.fa()||[]).forEach(function(f){if((f.st==="attente"||f.st==="apayer")&&f.rel){var v=0;try{v=X.cf.ftot(f).ttc}catch(e){}R.push({f:f,v:v})}})}catch(e){}return R}
function choses(){var D=A.donnees(),L=[];
  enRetard().forEach(function(r){var f=r.f;L.push({ic:"rel",t:"Relancer "+nomCli(f.cli),s:eur(r.v)+" € · en retard",dk:1,at:'data-accv="factures"',
    x:[(f.ty==="fin"?"Facture finale":f.ty==="ac"?"Facture d’acompte":"Facture")+(f.dv?" · devis "+f.dv:""),f.env?"Envoyée "+f.env:"",f.rel?"Dernière relance "+f.rel:""]})});
  /* 7/12 Cyril : rappel « Pas prévenu » (planning des chantiers, cette semaine et la suivante) */
  try{(window.PCCH&&PCCH.pasPrevenus?PCCH.pasPrevenus():[]).forEach(function(x){var n=x.qui.length;var J=[];try{J=PCCH.jours(x.id)||[]}catch(e){}var j0=J.filter(function(d){return d>=iso(auj())})[0];
    L.push({ic:"env",nb:n,t:"Prévenir · "+x.n,s:(n>2?x.qui.slice(0,2).join(", ")+" +"+(n-2):x.qui.join(" et "))+" · pas prévenu"+(n>1?"s":""),at:'data-rfprev="'+esc(x.id)+'"',
     x:[j0?"Sur le chantier "+jourC(j0):"",n>2?x.qui.join(", "):""]})})}catch(e){}
  (F.aFaire(D)||[]).filter(function(x){return x[4]!=="suivre"}).forEach(function(x){var T=TI[x[1]],n=x[0]||1;
    L.push({ic:T?T[0]:"arr",nb:n>1?n:0,t:T?T[1](n):(x[2]+" "+x[3]),s:x[6]||"",at:'data-accv="'+esc(x[5]||"devis")+'"',v:x[5]||"devis"})});
  return L}
/* 8/12 idée 3 (règle Cyril 15h16 « quand il y a de la place, mets plus d'info dans le bloc ») : lignes en plus, montrées seulement si la tuile est assez haute */
function jourC(d){try{return new Date(d+"T12:00").toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"numeric"})}catch(e){return d}}
function plusL(x){x=(x||[]).filter(Boolean);return x.length?'<span class="rf-mx">'+x.map(function(l){return "<i>"+esc(l)+"</i>"}).join("")+"</span>":""}
function tuile(a,big){return '<button type="button" class="rftl'+(a.dk?" rf-dk":"")+(big?" rf-big":"")+'" '+a.at+'><span class="rf-top"><span class="rfic">'+I[a.ic]+"</span>"+(a.dk?'<span class="rf-late">● En retard</span>':a.nb?'<em class="rf-nb">'+a.nb+"</em>":"")+'</span><span class="rf-bot">'+plusL(a.x)+'<b>'+esc(a.t)+"</b><small>"+esc(a.s)+"</small></span></button>"}
function pile(r){var n=r.length,f=r[0],m=Math.min(n,4)-1,st=2,b="";
  for(var k=m;k>=1;k--)b+='<div class="rf-pb" style="--k:'+k+";left:"+(k*st)+"px;top:"+(k*st)+"px;width:calc(100% - "+(m*st)+"px);height:calc(100% - "+(m*st)+"px);transform:rotate("+k+'deg)"></div>';
  return '<div class="rfpile'+(PILE?" rf-fan":"")+'" data-rf="pile">'+b+'<div class="rf-pt" style="right:'+(m*st)+"px;bottom:"+(m*st)+'px"><span class="rfic">'+I[f.ic]+'</span><em class="rf-nb rf-nbp" aria-label="'+n+' choses à faire">'+n+'</em><div style="margin-top:auto"><b>'+esc(f.t)+"</b><small>puis "+(n-1)+" autre"+(n>2?"s":"")+"</small>"+plusL(r.slice(1,4).map(function(a){return "· "+a.t}).concat(n>4?["· et "+(n-4)+" de plus"]:[])).replace("rf-mx","rf-mx rf-mxb")+"</div></div></div>"}
function afaire(){var L=choses(),n=L.length,g;
  /* 10/12 8h35 CHOIX Cyril : rien à faire = « Tout est à jour » en tuile NORMALE (plus de tuile géante), Demain à côté, place libre dessous */
  if(!n){var dz=evs(iso(plus(auj(),1))),dz0=dz[0],calz='<svg viewBox="0 0 24 24" class="rfi" aria-hidden="true">'+(RFICM.planning||"")+"</svg>";
    var tz='<div class="rftl"><span class="rf-top"><span class="rfic">'+I.ok+'</span></span><span class="rf-bot"><b>Tout est à jour</b><small>Rien à faire de plus aujourd’hui</small></span></div>';
    var tdz='<button type="button" class="rftl" data-rfgo="planning"><span class="rf-top"><span class="rfic">'+calz+'</span></span><span class="rf-bot"><b>Demain</b><small>'+(dz0?esc(hh(dz0.s))+" · "+esc(dz0.t)+(dz.length>1?" · +"+(dz.length-1):""):"Rien de prévu")+"</small></span></button>";
    return '<div class="rfg rfga rf-vide" style="grid-template-rows:1fr 1fr">'+tz+tdz+"</div>"}
  /* Cyril 4/12 13h20 (une seule chose à faire = une tuile géante, « écrasé, pas adapté ») : 1 ou 2 choses gardent une taille normale,
     la place restante montre demain et « le reste est à jour » */
  if(n<=2){var dm2=evs(iso(plus(auj(),1))),d0=dm2[0],cal='<svg viewBox="0 0 24 24" class="rfi" aria-hidden="true">'+(RFICM.planning||"")+"</svg>";
    var tD='<button type="button" class="rftl" data-rfgo="planning"><span class="rf-top"><span class="rfic">'+cal+'</span></span><span class="rf-bot"><b>Demain</b><small>'+(d0?esc(hh(d0.s))+" · "+esc(d0.t)+(dm2.length>1?" · +"+(dm2.length-1):""):"Rien de prévu")+"</small></span></button>";
    var tA='<div class="rftl"><span class="rf-top"><span class="rfic">'+I.ok+'</span></span><span class="rf-bot"><b>Le reste est à jour</b><small>Rien d’autre aujourd’hui</small></span></div>';
    return '<div class="rfg rfga" style="grid-template-rows:1fr 1fr">'+(n===1?tuile(L[0],1).replace('class="rftl','style="grid-column:span 2" class="rftl'):tuile(L[0])+tuile(L[1]))+tD+tA+"</div>"}
  if(n===3)return '<div class="rfg rfga" style="grid-template-rows:1fr 1fr">'+tuile(L[0],1).replace('class="rftl','style="grid-row:span 2" class="rftl')+tuile(L[1])+tuile(L[2])+"</div>";
  return '<div class="rfg rfga" style="grid-template-rows:1fr 1fr">'+L.slice(0,n>4?3:4).map(function(a){return tuile(a)}).join("")+(n>4?pile(L.slice(3)):"")+"</div>"}
function accueil(){var D=jours14(),j=D[SEL],dm=A.donnees(),demo=!!dm.demo;
  var h='<div class="rfx rfa">';
  h+='<div class="rfb rfblk'+(OUV?" rf-open rf-in":"")+'" data-rf="blk"><div class="rflogo" aria-hidden="true"><svg viewBox="29.5 18 53 53"><path fill-rule="evenodd" d="M30.50 44.50A25.50 25.50 0 1 1 81.50 44.50A25.50 25.50 0 1 1 30.50 44.50ZM63.73 62.22A19.34 19.34 0 1 0 48.27 62.22A3.92 3.92 0 0 0 53.76 58.63L53.76 55.71A2.24 2.24 0 0 1 58.24 55.71L58.24 58.63A3.92 3.92 0 0 0 63.73 62.22Z" fill="#F4F4F5"/><circle cx="56" cy="42.82" r="4.71" fill="#D2AE72"/></svg></div><div class="rft"><h1>'+esc(F.salut())+"</h1>"+
    '<span style="margin-left:auto"></span><button type="button" class="rfnu" data-f2="doc" aria-label="Scanner">'+I.scan+'</button><button type="button" class="rfnu" data-f2="ep-mic" aria-label="Parler">'+I.mic+"</button>"+
    '<button type="button" class="rfav" data-rf="compte" aria-label="Mon compte">'+esc((prenom()||"?").slice(0,2).toUpperCase())+"</button></div>"+bande(D,SEL,"j:")+
    '<div class="rfnow">'+carte(j)+'</div><div class="rfmore">'+plusLigne(j)+'</div><div class="rfrows">'+lignes(j)+'</div><div class="rfclose"><span>Replier '+I.up+"</span></div></div>";
  if(ge()){h=h.replace('<div class="rfclose">',grJour()+'<div class="rfclose">');
    h+='<div class="rfbelow rfgr-b'+(OUV?" rf-dn":"")+'"><div class="rfgr-c rfgr-af"><div class="rfh2">À faire</div>'+afaire()+'</div><div class="rfgr-c rfgr-ch"><div class="rfh2">Chantiers en cours</div>'+grChantiers()+'</div><div class="rfgr-c rfgr-m"><div class="rfh2">Mon argent</div>'+grArgent()+'</div><div class="rfgr-c rfgr-s"><div class="rfh2">Les jours suivants</div>'+grSemaine()+"</div></div></div>";return h}
  h+='<div class="rfbelow'+(OUV?" rf-dn":"")+'"><div class="rfh2">À faire aujourd’hui</div>'+afaire()+"</div></div>";
  return h}
/* 6/12 (Cyril, piste F « tableau de bord ») : tablette couchée et PC. Le bloc noir garde la journée à gauche et montre à droite
   les rendez-vous qui arrivent (aujourd'hui s'il en reste, sinon le prochain jour qui en a) ; dessous, trois colonnes :
   À faire (les mêmes tuiles), Chantiers en cours (cartes 26 px), Mon argent (sur PC ; sur tablette une bande noire sous les chantiers). */
function grJour(){var t=auj(),k=TOD(),n=now(),L=evs(k).filter(function(e){return A.hm(e.e||e.s)>n}),i=0;
  while(!L.length&&i<7){i++;k=iso(plus(t,i));L=evs(k)}
  var x=dte(k),tt=!i?"Aujourd’hui":(i===1?"Demain · ":"")+JL[x.getDay()]+" "+(x.getDate()===1?"1er":x.getDate())+(i>1?" "+MO[x.getMonth()]:"");
  if(!L.length)return '<div class="rfgr-j"><div class="rfgr-jh"><b>Les 7 prochains jours</b></div><div class="rfgr-ev rf-vide"><span>Rien de prévu</span></div></div>';
  var m=L.slice(0,4);
  return '<div class="rfgr-j"><div class="rfgr-jh"><b>'+esc(tt)+'</b><small>'+L.length+" rendez-vous</small></div>"+m.map(function(e){var c=encours(e,k);
    return '<button type="button" class="rfgr-ev'+(c?" rf-on":"")+'" data-rfgo="planning"><span class="rf-h">'+esc(hh(e.s))+'</span><span class="rf-x"><b>'+esc(e.t)+"</b><small>"+esc(e.w||"")+"</small></span></button>"}).join("")+"</div>"}
/* très grand écran (Cyril 6/12 « c'est parti ») : une 4e colonne avec les rendez-vous des jours suivants, plutôt que des tuiles géantes */
function grSemaine(){var t=auj(),n=now(),k0=TOD(),L0=evs(k0).filter(function(e){return A.hm(e.e||e.s)>n}),i0=0;while(!L0.length&&i0<7){i0++;L0=evs(iso(plus(t,i0)))}
  var h="",c=0;for(var i=i0+1;i<=i0+7&&c<6;i++){var k=iso(plus(t,i)),L=evs(k).filter(function(e){return e.k!=="free"});if(!L.length)continue;var x=dte(k);
    h+='<div class="rfgr-sj"><b>'+esc(JL[x.getDay()]+" "+x.getDate())+"</b>"+L.slice(0,3).map(function(e){c++;return '<button type="button" class="rfgr-se" data-rfgo="planning"><span>'+esc(hh(e.s))+"</span><em>"+esc(e.t)+"</em></button>"}).join("")+"</div>"}
  return '<div class="rfgr-ss">'+(h||'<div class="rfgr-cd rf-vide"><span>Rien de prévu</span></div>')+"</div>"}
function grChantiers(){var CH=X&&X.CH||{},L=Object.keys(CH).map(function(k){return CH[k]}).filter(function(c){return c.st!=="done"});
  if(!L.length)return '<div class="rfgr-cds"><div class="rfgr-cd rf-vide"><span>Aucun chantier en cours</span></div></div>';
  var cal='<svg viewBox="0 0 24 24" class="rfi" aria-hidden="true">'+(RFICM.planning||"")+"</svg>";
  return '<div class="rfgr-cds">'+L.slice(0,3).map(function(c){var a=0;try{a=X.avc(c)}catch(e){}
    return '<button type="button" class="rfgr-cd" data-chouv="'+esc(c.id)+'"><span class="rf-pc">'+a+'%</span><span class="rf-x"><b>'+esc(c.n)+(c.v?" · "+esc(c.v):"")+"</b><small>"+esc(c.t||"")+'</small><span class="rf-dt">'+cal+esc(c.dates||"dates à fixer")+"</span></span></button>"}).join("")+
    '<button type="button" class="rfgr-enc" data-accv="chantiers">'+grEnc(L)+"</button></div>"}
function grEnc(L){var r=0,s=0;L.forEach(function(c){try{var f=X.cfin(c);r+=f.rest||0;s+=f.ttc||0}catch(e){}});
  return '<span class="rf-l"><small>À encaisser</small><small>signé '+eur2(s)+' €</small></span><b class="rf-m">'+eurC(r)+"</b>"}
function eur2(n){return (Math.round(n*100)/100).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})}
function eurC(n){var s=eur2(n),p=s.split(",");return esc(p[0])+'<small>,'+esc(p[1]||"00")+" €</small>"}
function grArgent(){var CH=X&&X.CH||{},L=Object.keys(CH).map(function(k){return CH[k]}).filter(function(c){return c.st!=="done"}),r=0,s=0;
  L.forEach(function(c){try{var f=X.cfin(c);r+=f.rest||0;s+=f.ttc||0}catch(e){}});
  var P=[];try{(F.fa()||[]).forEach(function(f){if(f.st==="pret"){var v=0;try{v=X.cf.ftot(f).ttc}catch(e){}P.push({f:f,v:v})}})}catch(e){}
  var R=enRetard(),rv=R.reduce(function(a,b){return a+b.v},0);
  var h='<button type="button" class="rftl rf-dk rfgr-mt" data-accv="chantiers"><span class="rf-top"><small>À encaisser</small></span><span class="rf-bot"><b class="rf-m">'+eurC(r)+"</b><small>"+L.length+" chantier"+(L.length>1?"s":"")+" en cours · signé "+eur2(s)+" €</small></span></button>";
  if(P.length)h+='<button type="button" class="rftl rfgr-mt" data-accv="factures"><span class="rf-top"><span class="rfic">'+I.env+'</span><small>À envoyer</small></span><span class="rf-bot"><b class="rf-m">'+eurC(P[0].v)+"</b><small>"+esc(nomCli(P[0].f.cli))+(P.length>1?" · +"+(P.length-1):"")+"</small></span></button>";
  else if(R.length)h+='<button type="button" class="rftl rfgr-mt" data-accv="factures"><span class="rf-top"><span class="rfic">'+I.rel+'</span><small>En retard</small></span><span class="rf-bot"><b class="rf-m">'+eurC(rv)+"</b><small>"+R.length+" facture"+(R.length>1?"s":"")+" à relancer</small></span></button>";
  return '<div class="rfgr-ms">'+h+"</div>"}

function centre(w,i,smooth){if(!w)return;var e=w.querySelector('[data-i="'+i+'"]');if(!e)return;w._prog=1;clearTimeout(w._pt);w._pt=setTimeout(function(){w._prog=0},smooth?600:60);
  w.scrollTo({left:e.offsetLeft-(w.clientWidth-e.offsetWidth)/2,behavior:smooth?"smooth":"auto"})}
/* l'effet au doigt : les jours s'estompent en s'éloignant du centre, celui qui s'arrête au centre fait un petit « tic » */
/* Cyril 4/12 18h08 : les jours défilent seulement à l'horizontale (plus de petit saut vers le bas) et une vibration à chaque jour.
   iPhone : Safari n'a pas navigator.vibrate ; toucher un interrupteur (input switch, iOS 18+) donne le petit retour du système */
var VIB=null;function vibre(){try{if(navigator.vibrate){navigator.vibrate(6);return}if(!VIB){VIB=d.createElement("label");VIB.setAttribute("aria-hidden","true");VIB.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";VIB.innerHTML='<input type="checkbox" switch tabindex="-1">';d.body.appendChild(VIB)}VIB.click()}catch(er){}}
function doigt(w){if(!w||w._fx)return;w._fx=1;var t;
  var f=function(){var c=w.scrollLeft+w.clientWidth/2;$$(".rfd",w).forEach(function(e){var x=Math.min(1,Math.abs(e.offsetLeft+e.offsetWidth/2-c)/(w.clientWidth/2));e.style.opacity=(1-x*.55).toFixed(3)});var k=-1,bd=1e9;$$(".rfd",w).forEach(function(e,i){var x=Math.abs(e.offsetLeft+e.offsetWidth/2-c);if(x<bd){bd=x;k=i}});if(w._k!==undefined&&k!==w._k)vibre();w._k=k};
  w.addEventListener("scroll",function(){if(w._prog)return;w.classList.add("rf-mv");f();clearTimeout(t);t=setTimeout(function(){w.classList.remove("rf-mv");var best,bd=1e9,c=w.scrollLeft+w.clientWidth/2;
    $$(".rfd",w).forEach(function(e){e.style.opacity="";e.style.transform="";var x=Math.abs(e.offsetLeft+e.offsetWidth/2-c);if(x<bd){bd=x;best=e}});},140)},{passive:true})}
/* la hauteur des tuiles : elles prennent la place qui reste jusqu'à la barre (pas de défilement, pas de vide) */
function remplir(){if(ge()){var gb=$(".rfa .rfgr-b");if(gb){var nb0=nav.querySelector(".pil"),b0=nb0?nb0.getBoundingClientRect().top:innerHeight-90;gb.style.height=Math.max(260,Math.floor(b0-14-gb.getBoundingClientRect().top))+"px"}var g0=$(".rfa .rfga");if(g0)g0.style.height="";return}
 var g=$(".rfa .rfga");if(!g)return;var r=g.getBoundingClientRect(),nb=nav.querySelector(".pil"),bas=nb?nb.getBoundingClientRect().top:innerHeight-80;
  var h=Math.max(150,Math.floor(bas-12-(r.top+(window.scrollY||0)-(window.scrollY||0))));g.style.height=h+"px";g.classList.toggle("rf-cpt",h<330);g.classList.toggle("rf-cpt2",h<262);g.classList.toggle("rf-cpt3",h<215)}
function cale(){var b=$(".rfa .rfblk");if(!b||!OUV||b._t&&b.style.transition)return;b.style.removeProperty("margin-bottom");b.classList.remove("rf-open");var hc=b.offsetHeight,mb=parseFloat(getComputedStyle(b).marginBottom)||0;b.classList.add("rf-open");b.style.setProperty("margin-bottom",(mb-(b.offsetHeight-hc))+"px","important")}
function dim(on){var x=$("#rfdim");if(!x){x=d.createElement("div");x.id="rfdim";x.className="rfdim";d.body.appendChild(x);x.addEventListener("click",function(){ouvre(false)})}x.classList.toggle("rf-on",!!on)}
/* bloc ouvert : toucher les tuiles dessous referme le bloc (le bloc reste touchable, il est par-dessus) */
d.addEventListener("click",function(e){if(!OUV||!tel())return;var t=e.target;if(!t.closest||!t.closest(".rfa .rfbelow"))return;e.preventDefault();e.stopPropagation();ouvre(false)},true);
function ouvre(o){var b=$(".rfa .rfblk");if(!b)return;var bl=$(".rfa .rfbelow");
  if(o&&!reste(jours14()[SEL]).length)return;
  /* Cyril 4/12 14h36 : le bloc descend PAR-DESSUS les tuiles, il ne les pousse pas (marge négative = la hauteur gagnée) */
  var h0=b.offsetHeight,m0=b.style.getPropertyValue("margin-bottom");OUV=!!o;b.classList.toggle("rf-open",OUV);b.classList.remove("rf-in");b.style.removeProperty("margin-bottom");var H=b.offsetHeight,mb=parseFloat(getComputedStyle(b).marginBottom)||0,hc=OUV?h0:H,mt=OUV?(mb-(H-hc))+"px":"";
  b.style.height=h0+"px";if(m0)b.style.setProperty("margin-bottom",m0,"important");void b.offsetHeight;
  b.style.transition="height .5s cubic-bezier(.22,1,.36,1),margin-bottom .5s cubic-bezier(.22,1,.36,1),box-shadow .4s";b.style.height=H+"px";b.style.setProperty("margin-bottom",mt||(mb+"px"),"important");requestAnimationFrame(function(){if(OUV)b.classList.add("rf-in")});
  clearTimeout(b._t);b._t=setTimeout(function(){b.style.height="";b.style.transition="";if(!OUV)b.style.removeProperty("margin-bottom")},560);
  if(bl)bl.classList.toggle("rf-dn",OUV);dim(OUV)}
function jour(i){if(i===SEL){ouvre(!OUV);return}var b=$(".rfa .rfblk");SEL=i;var D=jours14(),j=D[i],nw=$(".rfa .rfnow");
  if(nw)nw.classList.add("rf-sw");
  setTimeout(function(){if(!b)return;$(".rfnow",b).innerHTML=carte(j);$(".rfmore",b).innerHTML=plusLigne(j);$(".rfrows",b).innerHTML=lignes(j);
    $$(".rfd",b).forEach(function(e){e.classList.toggle("rf-on",+e.dataset.i===i)});$(".rfnow",b).classList.remove("rf-sw");centre($(".rfwk",b),i,1);
    if(i!==XT&&reste(j).length&&!OUV)ouvre(true);else if(i===XT&&OUV)ouvre(false);else if(!reste(j).length&&OUV)ouvre(false);else cale()},180)}
/* la feuille « Ensuite aujourd'hui » de la pile */
function feuille(o){var L=choses().slice(3),sh=$("#rfsheet"),dm=$("#rfsdim");
  if(!sh){dm=d.createElement("div");dm.id="rfsdim";dm.className="rfsdim";sh=d.createElement("div");sh.id="rfsheet";sh.className="rfsheet rfx";d.body.appendChild(dm);d.body.appendChild(sh);
    dm.addEventListener("click",function(){feuille(false)});
    sh.addEventListener("click",function(e){if(e.target.closest("[data-rfx]")){feuille(false);return}var r=e.target.closest("[data-accv]");if(!r)return;var v=r.getAttribute("data-accv");feuille(false);
      setTimeout(function(){if(v==="entretiens"){F.nav("clients");var sg=$('[data-clseg="ent"]');if(sg)sg.click()}else F.nav(v)},260)})}
  var p=$(".rfa .rfpile");
  if(o){PILE=true;if(p)p.classList.add("rf-fan");
    sh.innerHTML='<div class="rf-poi"></div><div class="rf-hd"><b>Ensuite aujourd’hui</b><span>'+L.length+" fiche"+(L.length>1?"s":"")+"</span></div>"+
      L.map(function(a,i){return '<button type="button" class="rfsr" style="--i:'+i+'" '+a.at+'><span class="rfic">'+I[a.ic]+'</span><span class="rf-x"><b>'+esc(a.t)+"</b><small>"+esc(a.s)+'</small></span><span class="rfic" style="width:40px;height:40px">'+I.arr+"</span></button>"}).join("")+
      '<div class="rfferm"><button type="button" data-rfx>Fermer</button></div>';
    setTimeout(function(){sh.classList.add("rf-on");dm.classList.add("rf-on")},260)}
  else{PILE=false;sh.classList.remove("rf-on");dm.classList.remove("rf-on");setTimeout(function(){var q=$(".rfa .rfpile");if(q)q.classList.remove("rf-fan")},250)}}
/* ================= 11/12 NOUVEAU STYLE (Cyril, maquettes validées 11/12 : accueil-ref, planche 60) =================
   Façon grandes applis : en haut avatar · logo ProClik · pilule micro | Scan ; la ligne des mois ; la semaine (aujourd'hui au milieu,
   défile jour par jour) ; « Ma journée » et « À faire » en listes groupées. Couleurs : gris = normal, rond noir = aujourd'hui,
   rouge = problème, doré = seulement ce que je fais maintenant. Mêmes données et mêmes boutons qu'avant (data-f2, data-chouv,
   data-accv, data-rfprev, Y aller, appeler le client). Téléphone d'abord (html.ns). */
var NS=true;root.classList.toggle("ns",NS);try{document.dispatchEvent(new Event("pc-ns"))}catch(e){}if(window.PCCH&&PCCH.liste)try{PCCH.liste()}catch(e){} /* la liste des chantiers prend ses groupes du nouveau style */
var NSLOGO='<svg viewBox="29.5 18 53 53" aria-hidden="true"><path fill-rule="evenodd" fill="currentColor" d="M30.50 44.50A25.50 25.50 0 1 1 81.50 44.50A25.50 25.50 0 1 1 30.50 44.50ZM63.73 62.22A19.34 19.34 0 1 0 48.27 62.22A3.92 3.92 0 0 0 53.76 58.63L53.76 55.71A2.24 2.24 0 0 1 58.24 55.71L58.24 58.63A3.92 3.92 0 0 0 63.73 62.22Z"/><circle cx="56" cy="42.82" r="4.71" fill="#D2AE72"/></svg>';
var NSCH='<svg class="ns-ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function nsOn(){return NS&&tel()}
function nsTop(){return '<div class="ns-top"><button type="button" class="ns-av" data-ns="compte" aria-label="Mon compte">'+esc((prenom()||"?").slice(0,2).toUpperCase())+'</button>'+
  '<span class="ns-logo">'+NSLOGO+'</span><span class="ns-pil"><button type="button" data-f2="ep-mic" aria-label="Parler">'+I.mic+'</button><i></i><button type="button" data-f2="doc" aria-label="Scanner">'+I.scan+"</button></span></div>"}
function nsMois(k){var x=dte(k),a=new Date(x.getFullYear(),x.getMonth()-1,1),b=new Date(x.getFullYear(),x.getMonth()+1,1),cap=function(t){return t.replace(/^./,function(c){return c.toUpperCase()})};
  return '<div class="ns-mo"><button type="button" data-ns="mo:'+iso(a)+'">'+cap(MO[a.getMonth()])+'</button><b>'+cap(MO[x.getMonth()])+" "+x.getFullYear()+'</b><button type="button" data-ns="mo:'+iso(b)+'">'+cap(MO[b.getMonth()])+"</button></div>"}
function nsTel(e){var C=X.CH||{},c=e&&e.x&&C[e.x.ch];var t=c&&(c.tel||c.telephone)||"";t=String(t).replace(/[^\d+]/g,"");return t.length>=10?t:""}
function nsAt(e){var C=X.CH||{},id=estCh(e)&&e.x&&e.x.ch&&C[e.x.ch]?e.x.ch:"";return id?'data-chouv="'+esc(id)+'"':'data-ns="pl"'}
function nsLigneEv(e,k){var cur=encours(e,k),l=A.lieu(e);
  if(cur){var tl=nsTel(e);return '<div class="ns-r ns-now" '+nsAt(e)+'><span class="ns-bar"></span><span class="ns-tx"><b>'+esc(e.t)+"</b><small>"+esc(hh(e.s)+(e.e?" – "+hh(e.e):"")+(e.w?" · "+e.w:""))+"</small></span>"+
    (tl?'<a class="ns-rb" href="tel:'+esc(tl)+'" aria-label="Appeler">'+I.tel+"</a>":"")+(l?'<button type="button" class="ns-rb ns-k" data-ns="ya:'+esc(l)+'" aria-label="Y aller : '+esc(l)+'">'+I.arr+"</button>":"")+"</div>"}
  return '<div class="ns-r" '+nsAt(e)+'><span class="ns-tm">'+esc(hh(e.s))+'</span><span class="ns-tx"><b>'+esc(e.t)+"</b><small>"+esc(e.w||l||"")+"</small></span>"+NSCH+"</div>"}
function nsJour(j){var t=j.k===TOD(),m=moment(j),L;
  if(t){if(!m.e){var dm=evs(iso(plus(auj(),1)))[0];return '<div class="ns-r ns-vide" data-ns="pl"><span class="ns-tx"><b>'+(m.fini?"Journée terminée":"Journée libre")+"</b><small>"+(dm?"Demain "+esc(hh(dm.s))+" · "+esc(dm.t):"Demain, rien de prévu")+"</small></span>"+NSCH+"</div>"}
    L=[m.e].concat(reste(j))}else L=j.ev;
  if(!L.length)return '<div class="ns-r ns-vide" data-ns="pl"><span class="ns-tx"><b>Journée libre</b><small>'+esc(lab(j.k))+" · rien de prévu</small></span>"+NSCH+"</div>";
  var max=innerHeight<700?2:3,h=L.slice(0,L.length>max?max-1:max).map(function(e){return nsLigneEv(e,j.k)}).join("");
  if(L.length>max)h+='<div class="ns-r ns-plus" data-ns="pl"><span class="ns-tm"></span><span class="ns-tx"><b>Et '+(L.length-max+1)+" autre"+(L.length-max+1>1?"s":"")+"</b><small>"+esc(L.slice(max-1,max+1).map(function(e){return hh(e.s)+" "+e.t}).join(" · "))+"</small></span>"+NSCH+"</div>";
  return h}
function nsAfaire(){var L=choses();
  if(!L.length){var dz=evs(iso(plus(auj(),1)))[0];return '<div class="ns-r ns-vide"><span class="ns-ic">'+I.ok+'</span><span class="ns-tx"><b>Tout est à jour</b><small>'+(dz?"Demain "+esc(hh(dz.s))+" · "+esc(dz.t):"Rien à faire de plus aujourd’hui")+"</small></span></div>"}
  return L.map(function(a){var rouge=a.dk||a.nb||/^Relancer|à valider|pas prévenu/.test(a.t+" "+a.s);
    return '<button type="button" class="ns-r" '+a.at+'><span class="ns-ic">'+I[a.ic]+(rouge?'<i class="ns-dot"></i>':"")+'</span><span class="ns-tx"><b>'+esc(a.t)+"</b><small>"+esc(a.s)+"</small></span>"+NSCH+"</button>"}).join("")}
function nsTitreJour(j){return j.k===TOD()?"Ma journée":lab(j.k)}
function accueilNS(){var D=jours14(),j=D[SEL];
  return '<div class="rfx nsa">'+nsTop()+nsMois(j.k)+'<div class="ns-wk">'+bande(D,SEL,"n:")+'</div><div class="ns-h ns-hj">'+esc(nsTitreJour(j))+'</div><div class="ns-grp ns-jr">'+nsJour(j)+
    '</div><div class="ns-h">À faire</div><div class="ns-grp ns-af">'+nsAfaire()+"</div>"+(ge()?nsGrand():"")+"</div>"}
/* 11/12 (Cyril « PC et tablette, ça fait trop vide ») : sur iPad / PC, les blocs d'avant reviennent en listes du nouveau style :
   Les jours suivants, Chantiers en cours, Mon argent (mêmes lignes que À faire : icône noire, point rouge si à faire). */
function nsIco(k){return '<span class="ns-ic"><svg viewBox="0 0 24 24" class="rfi" aria-hidden="true">'+(RFICM[k]||"")+"</svg></span>"}
function nsSuivants(){var t=auj(),h="",c=0;for(var i=1;i<=10&&c<4;i++){var k=iso(plus(t,i)),L=evs(k).filter(function(e){return e.k!=="free"});if(!L.length)continue;c++;var x=dte(k);
    h+='<button type="button" class="ns-r" data-ns="mo:'+k+'">'+nsIco("planning")+'<span class="ns-tx"><b>'+esc((i===1?"Demain · ":"")+JL[x.getDay()]+" "+(x.getDate()===1?"1er":x.getDate())+" "+MO[x.getMonth()])+"</b><small>"+esc(L.slice(0,2).map(function(e){return hh(e.s)+" "+e.t}).join(" · ")+(L.length>2?" · +"+(L.length-2):""))+"</small></span>"+NSCH+"</button>"}
  return h||'<div class="ns-r ns-vide" data-ns="pl"><span class="ns-tx"><b>Rien de prévu</b><small>Les 10 prochains jours sont libres</small></span>'+NSCH+"</div>"}
function nsChEnCours(){var CH=X&&X.CH||{},L=Object.keys(CH).map(function(k){return CH[k]}).filter(function(c){return c.st!=="done"});
  if(!L.length)return '<button type="button" class="ns-r ns-vide" data-accv="chantiers"><span class="ns-tx"><b>Aucun chantier en cours</b><small>Voir tous les chantiers</small></span>'+NSCH+"</button>";
  return L.slice(0,4).map(function(c){var a=0;try{a=X.avc(c)}catch(e){}
    return '<button type="button" class="ns-r" data-chouv="'+esc(c.id)+'">'+nsIco("chantiers")+'<span class="ns-tx"><b>'+esc(c.n)+(c.v?" · "+esc(c.v):"")+"</b><small>"+esc([c.t,c.dates||"dates à fixer",a+" %"].filter(Boolean).join(" · "))+"</small></span>"+NSCH+"</button>"}).join("")}
function nsArgent(){var CH=X&&X.CH||{},L=Object.keys(CH).map(function(k){return CH[k]}).filter(function(c){return c.st!=="done"}),r=0,s=0;
  L.forEach(function(c){try{var f=X.cfin(c);r+=f.rest||0;s+=f.ttc||0}catch(e){}});
  var P=[];try{(F.fa()||[]).forEach(function(f){if(f.st==="pret"){var v=0;try{v=X.cf.ftot(f).ttc}catch(e){}P.push({f:f,v:v})}})}catch(e){}
  var R=enRetard(),rv=R.reduce(function(a,b){return a+b.v},0),pv=P.reduce(function(a,b){return a+b.v},0);
  var h='<button type="button" class="ns-r" data-accv="chantiers">'+nsIco("factures")+'<span class="ns-tx"><b>À encaisser · '+esc(eur2(r))+" €</b><small>"+L.length+" chantier"+(L.length>1?"s":"")+" en cours · signé "+esc(eur2(s))+" €</small></span>"+NSCH+"</button>";
  if(P.length)h+='<button type="button" class="ns-r" data-accv="factures"><span class="ns-ic">'+I.env+'<i class="ns-dot"></i></span><span class="ns-tx"><b>'+P.length+" facture"+(P.length>1?"s":"")+" à envoyer · "+esc(eur2(pv))+" €</b><small>"+esc(nomCli(P[0].f.cli))+(P.length>1?" et "+(P.length-1)+" autre"+(P.length>2?"s":""):"")+"</small></span>"+NSCH+"</button>";
  if(R.length)h+='<button type="button" class="ns-r" data-accv="factures"><span class="ns-ic">'+I.rel+'<i class="ns-dot"></i></span><span class="ns-tx"><b>'+R.length+" facture"+(R.length>1?"s":"")+" en retard · "+esc(eur2(rv))+" €</b><small>À relancer</small></span>"+NSCH+"</button>";
  return h}
function nsGrand(){return '<div class="ns-x ns-x1"><div class="ns-h">Les jours suivants</div><div class="ns-grp">'+nsSuivants()+'</div></div><div class="ns-x ns-x2"><div class="ns-h">Chantiers en cours</div><div class="ns-grp">'+nsChEnCours()+
  '</div></div><div class="ns-x ns-x3"><div class="ns-h">Mon argent</div><div class="ns-grp">'+nsArgent()+"</div></div>"}
/* les blocs en plus ne passent jamais sous la barre : lignes en trop cachées, bloc entier caché s'il n'en reste aucune */
function nsGrFit(a){var nb=nav.querySelector(".rf-pil"),bas=nb&&nb.getBoundingClientRect().height?nb.getBoundingClientRect().top:innerHeight-86;
  $$(".ns-x",a).forEach(function(x){x.hidden=false;$$(".ns-r",x).forEach(function(r){r.hidden=false})});
  $$(".ns-x",a).forEach(function(x){var R=$$(".ns-r",x),n=0;for(var i=R.length-1;i>=0;i--){if(x.getBoundingClientRect().bottom<=bas-14)break;R[i].hidden=true;n++}
    if(n===R.length)x.hidden=true})}
function nsJourSel(i){var D=jours14(),j=D[i];if(!j)return;SEL=i;var a=$(".nsa:not(.nsp)");if(!a)return;
  $$(".rfd",a).forEach(function(e){e.classList.toggle("rf-on",+e.dataset.i===i)});$(".ns-jr",a).innerHTML=nsJour(j);$(".ns-hj",a).textContent=nsTitreJour(j);
  var mo=$(".ns-mo",a),t=d.createElement("div");t.innerHTML=nsMois(j.k);if(mo&&mo.outerHTML!==t.firstChild.outerHTML)mo.parentNode.replaceChild(t.firstChild,mo);centre($(".rfwk",a),i,1)}
/* la liste À faire s'arrête au-dessus de la barre du bas ; si elle ne tient pas : pages ‹ 1 / 2 › (règle Cyril 9/12), la page vue est gardée */
var NSPG=0;
var NSFT=0;function nsFit(){var a=$(".nsa:not(.nsp)");if(!a)return;if(!a.offsetParent||root.classList.contains("rf-attente")){if(NSFT++<40)setTimeout(nsFit,250);return}NSFT=0;var g=$(".ns-af",a);if(!g)return;var nb=nav.querySelector(".rf-pil"),bas=nb&&nb.getBoundingClientRect().height?nb.getBoundingClientRect().top:innerHeight-86;
  var R=$$(":scope>.ns-r",g),pg=$(":scope>.ns-pg",g);R.forEach(function(r){r.hidden=false});if(pg)pg.remove();
  var dispo=Math.floor(bas-14-g.getBoundingClientRect().top);if(g.offsetHeight<=dispo||R.length<2){nsGrFit(a);return}
  var rh=R[0].offsetHeight||58,par=Math.max(1,Math.floor((dispo-44)/rh)),np=Math.ceil(R.length/par);NSPG=Math.max(0,Math.min(np-1,NSPG));
  R.forEach(function(r,i){if(Math.floor(i/par)!==NSPG)r.hidden=true});
  g.insertAdjacentHTML("beforeend",'<div class="ns-pg"><button type="button" data-ns="pg:-1" aria-label="Page précédente"'+(NSPG?"":" disabled")+'>‹</button><span>'+(NSPG+1)+" / "+np+'</span><button type="button" data-ns="pg:1" aria-label="Page suivante"'+(NSPG<np-1?"":" disabled")+">›</button></div>");nsGrFit(a)}
addEventListener("resize",function(){if(nsOn())nsFit()});window.PCNS={fit:function(){nsFit()},on:function(){return nsOn()},ri:function(a,i,b,s2,r,c){return nsfRI(a,i,b,s2,r,c)},ch:function(){return NSCH}};
function nsVaMois(k){try{PT="mois";lsS("pc-rf-pl","mois");PSEL=k}catch(e){}var n=d.getElementById("nb-planning");if(n)n.click();setTimeout(function(){try{page()}catch(e){}},60)}
d.addEventListener("click",function(e){if(!nsOn())return;var a=e.target.closest(".nsa:not(.nsp) [data-ns],.nsa:not(.nsp) [data-rf],.nsp [data-ns]");if(!a)return;var v=a.dataset.ns||a.dataset.rf||"";
  if(v.indexOf("n:")===0){e.stopPropagation();nsJourSel(+v.slice(2));return}
  if(v.indexOf("ya:")===0){e.stopPropagation();if(window.PCGPS)PCGPS.ouvrir(v.slice(3));return}
  if(v.indexOf("mo:")===0){e.stopPropagation();nsVaMois(v.slice(3));return}
  if(v==="compte"){e.stopPropagation();var m=$("#menu");if(m)m.click();return}
  if(v.indexOf("pg:")===0){e.stopPropagation();NSPG+=+v.slice(3);nsFit();return}
  if(v==="pl"){e.stopPropagation();var n=d.getElementById("nb-planning");if(n)n.click();return}},true);
/* le haut (avatar, micro, Scan) hors de l'Accueil : mêmes gestes que sur l'Accueil */
d.addEventListener("click",function(e){if(!nsOn())return;var b=e.target.closest&&e.target.closest(".ns-top [data-f2],.ns-top [data-ns=\"compte\"]");if(!b||b.closest(".nsa:not(.nsp)"))return;e.stopPropagation();
  if(b.dataset.ns==="compte"){var m=$("#menu");if(m)m.click();return}var v=b.dataset.f2;if(v==="doc"){if(window.PCF2&&PCF2.deposer)PCF2.deposer();return}if(window.PCEP&&PCEP.agir)PCEP.agir(v,b)},true);
/* l'Accueil de l'Espace passe par ici (accueil-forme.js → PCEP.html / PCEP.apres / PCEP.agir) */
var oHtml=PCEP.html,oApres=PCEP.apres,oAgir=PCEP.agir;
PCEP.html=function(){return tel()?(nsOn()?accueilNS():accueil()):oHtml.apply(this,arguments)};
PCEP.apres=function(){if(!tel())return oApres.apply(this,arguments);if(nsOn()){var wn=$(".nsa:not(.nsp) .rfwk");if(wn&&!wn._fx)centre(wn,SEL);doigt(wn);nsFit();requestAnimationFrame(nsFit);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){nsFit();var w3=$(".nsa:not(.nsp) .rfwk");if(w3&&!w3._vu){w3._vu=1;centre(w3,SEL)}});return}var w=$(".rfa .rfwk");if(w&&!w._fx)centre(w,SEL);doigt(w);cale();remplir();requestAnimationFrame(remplir);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){remplir();var w2=$(".rfa .rfwk");if(w2&&!w2._vu){w2._vu=1;centre(w2,SEL)}})};
PCEP.agir=function(v,el){if(tel()&&v&&String(v).indexOf("rf")===0)return true;return oAgir.apply(this,arguments)};
/* les gestes de l'Accueil (le reste passe par les vrais boutons : data-f2, data-accv) */
d.addEventListener("click",function(e){var g=e.target.closest("[data-rfprev]");if(!g||!window.PCCH)return;e.preventDefault();e.stopPropagation();try{feuille(false)}catch(_){}var n=d.getElementById("nb-chantiers"),id=g.dataset.rfprev;if(n)n.click();setTimeout(function(){PCCH.ouvrir(id,"agenda")},80)},true);
d.addEventListener("click",function(e){var g=e.target.closest(".rfa [data-rfgo]");if(!g)return;var n=d.getElementById("nb-"+g.dataset.rfgo);if(n){e.preventDefault();n.click()}});
d.addEventListener("click",function(e){if(!tel())return;var a=e.target.closest(".rfa [data-rf]");if(!a)return;var v=a.dataset.rf;
  if(v.indexOf("j:")===0){e.stopPropagation();jour(+v.slice(2));return}
  if(v.indexOf("ya:")===0){e.stopPropagation();if(window.PCGPS)PCGPS.ouvrir(v.slice(3));return}
  if(v==="compte"){e.stopPropagation();var m=$("#menu");if(m)m.click();return}
  if(v==="pile"){e.stopPropagation();feuille(true);return}
  if(v==="blk"){if(e.target.closest("button,[data-f2],[data-accv]"))return;ouvre(!OUV)}},true);
addEventListener("resize",function(){if(tel())remplir()});
setInterval(function(){if(tel()&&courant()==="accueil"&&!OUV&&window.PCF2Rendre)PCF2Rendre()},60000);

/* ================= Tout l'Espace en mosaïque ================= */
var pan=$("#f2m");
/* 10/12 Cyril « voir le nombre de chantiers en cours sur le bloc Chantiers, et partout où il y a besoin : un chiffre ou un mot court qui dit le plus important » :
   chaque grande tuile dit l'essentiel de SA page, avec les vraies données (plus de « Voir les … »). Ce qui est à faire ou en retard garde le rond rouge ;
   le reste (en cours, en attente, ce mois) est une info calme, sans rond. Recalculé à chaque ouverture de Tout l'Espace. */
function grosFa(){var L=window.PCV&&PCV.factures;if(L&&L.length)return L.filter(function(f){return f.statut==="sent"||f.statut==="partial"}).length;var n=0;try{(F.fa()||[]).forEach(function(f){if(f.st==="attente"||f.st==="apayer")n++})}catch(e){}return n}
function grosFaN(){var L=window.PCV&&PCV.factures;if(L)return L.length;try{return (F.fa()||[]).length}catch(e){return 0}}
function grosDep(){var L=(window.PCDEP&&PCDEP.liste())||[],t=new Date(),tot=0;L.forEach(function(x){var dx=/^\d{4}-\d\d-\d\d/.test(x.j||"")?new Date(x.j.slice(0,10)+"T12:00"):null;if(dx&&dx.getMonth()===t.getMonth()&&dx.getFullYear()===t.getFullYear())tot+=+x.ttc||0});return {n:L.length,tot:tot}}
var GROS={predevis:["Pré‑devis",function(){var n=0;(F.aFaire(A.donnees())||[]).forEach(function(x){if(x[1]==="predevis")n+=x[0]||0});return n?[n+" à valider",1]:["Rien à valider"]}],
 factures:["Factures",function(){var r=enRetard().length;if(r)return ["● "+r+" en retard",0,1];var e=badge("factures");if(e)return [e+" à envoyer"];var a=grosFa();return [a?a+" en attente":grosFaN()?"Tout est payé":"Aucune facture"]}],
 chantiers:["Chantiers",function(){var C=X.CH||{},n=Object.keys(C).filter(function(k){return C[k]&&C[k].st!=="done"}).length;return [n?n+" en cours":"Aucun en cours"]}],
 depenses:["Dépenses",function(){var n=badge("depenses");if(n)return [n+" à ranger"];var g=grosDep();return [g.tot?eur(g.tot)+" € ce mois":g.n?"Rien ce mois":"Aucune dépense"]}]};
/* 10/12 Cyril « un petit chiffre en haut à droite dans les petites tuiles aussi » : combien il y a dedans, en GRIS sans rond (info calme).
   Le rond rouge des choses à faire passe avant : jamais les deux à la fois. Rien sur Créer, Mes widgets, Options, Réglages (rien à compter).
   [nombre, à faire ?] ; 0 = rien d'affiché */
function petitN(v){try{
  if(v==="plans"){var P=lsG("pc-plans",[]);return [Array.isArray(P)?P.length:0]}
  if(v==="cotes"){return [Object.keys(lsG("pc-cotes",{})||{}).length]}
  if(v==="produits"){var vf=window.PCPROD&&PCPROD.aVerifier&&(!window.PCROLE||!PCROLE.peut||PCROLE.peut("prix"))?PCPROD.aVerifier():0;if(vf)return [vf,1];return [window.PCPROD&&PCPROD.liste?(PCPROD.liste()||[]).length:0]}
  if(v==="monequipe"){return [window.PCEQ&&PCEQ.EQ?PCEQ.EQ.length:0]}
  if(v==="vehicules"){var R=lsG("pc-jr-reg",{})||{};return [(R.vehs||[]).length]}
  if(v==="clients"){return [Object.keys(X.DOS||{}).length]}
  if(v==="prix"){var D=X.DP||[],r=D.filter(function(x){return x.st==="recu"}).length;return r?[r,1]:[D.filter(function(x){return x.st==="wait"}).length]}
 }catch(e){}return [0]}
function petitH(v,n0){var k=petitN(v);if(n0)return "<em>"+n0+"</em>";if(!k[0])return "";return k[1]?"<em>"+k[0]+"</em>":'<i class="rf-cnt" aria-label="'+k[0]+'">'+k[0]+"</i>"}
/* le rond rouge : seulement pour ce qui est à faire (à valider, en retard, à envoyer, à ranger) */
function grosNb(s){var m=/(\d+) ((?:à valider|en retard|à envoyer|à ranger))/.exec(s);return m?'<em class="rf-nb" aria-label="'+m[1]+' '+m[2]+'">'+m[1]+"</em>":""}
function grosMaj(){if(!pan||!tel())return;$$(".rfmo>.rf-bg[data-f2m]",pan).forEach(function(b){var v=b.dataset.f2m;if(!GROS[v])return;var s;try{s=GROS[v][1]()}catch(e){return}
  var sm=$("small",b),nb=$(".rf-nb",b),h=grosNb(s[0]);b.classList.toggle("rf-dk",!!s[1]);
  if(sm){if(sm.textContent!==s[0])sm.textContent=s[0];var cl=s[2]?"rf-red":"";if(sm.className!==cl)sm.className=cl}
  if((nb?nb.outerHTML:"")!==h){if(nb)nb.parentNode.removeChild(nb);if(h)b.insertAdjacentHTML("afterbegin",h)}});
  $$(".rfmo>.rf-sm[data-f2m]",pan).forEach(function(b){var h=petitH(b.dataset.f2m,+b.dataset.n0||0),o=$(":scope>em,:scope>.rf-cnt",b);if((o?o.outerHTML:"")===h)return;if(o)b.removeChild(o);if(h)b.insertAdjacentHTML("afterbegin",h)})}
function mosaique(){if(!pan||!tel())return;var B=$$("[data-f2m]",pan).filter(function(b){return b.dataset.f2m!=="x"&&b.dataset.f2m!=="cliky"&&!b.closest(".rfmo")});if(!B.length)return;
  var nuit=root.getAttribute("data-theme")==="dark",sc=!!$('[data-f2m="cliky"]',pan),items=B.map(function(b){var r=$(".r",b),em=$("em",b);return {v:b.dataset.f2m,nom:(b.textContent||"").replace(em?em.textContent:"","").trim(),ico:r?r.innerHTML:"",n:em?+em.textContent||0:0}});
  var gros=["predevis","factures","chantiers","depenses"].filter(function(v){return items.some(function(x){return x.v===v})||$("#nb-"+v)}),
    big=gros.map(function(v){var it=items.filter(function(x){return x.v===v})[0],i=info(v)||{},s=GROS[v][1]();
      return '<button type="button" class="rf-bg'+(s[1]?" rf-dk":"")+'" data-f2m="'+v+'" data-nom="'+esc((GROS[v][0]).toLowerCase())+'">'+grosNb(s[0])+'<span class="rfic"><span class="rf-ri">'+(it?it.ico:i.ico||"")+'</span></span><span style="min-width:0"><b>'+GROS[v][0]+'</b><small class="'+(s[2]?"rf-red":"")+'">'+esc(s[0])+"</small></span></button>"}).join(""),
    sm=items.filter(function(x){return gros.indexOf(x.v)<0}).map(function(x){return '<button type="button" class="rf-sm" data-f2m="'+esc(x.v)+'" data-n0="'+(x.n||0)+'" data-nom="'+esc(x.nom.toLowerCase())+'">'+petitH(x.v,x.n)+'<span class="rf-ri">'+x.ico+"</span><span>"+esc(x.nom)+"</span></button>"}).join("");
  pan.classList.add("rfm","rfx");
  var demo=!!(A.donnees()||{}).demo;
  pan.innerHTML='<div class="rfb"><div class="rft"><h1>Tout l’Espace</h1>'+(demo?'<button type="button" class="rfdemo" data-rfcx="1" aria-label="Mode démo : se connecter">Démo</button>':"")+'<span style="margin-left:auto"></span><button type="button" class="rfnu" data-f2th="1" aria-label="'+(INV()?"Passer en jour":nuit?"Passer en inversé":"Passer en nuit")+'">'+(INV()?I.soleil:nuit?I.inv:I.lune)+
    '</button><button type="button" class="rfav" data-f2m="reglages" aria-label="Mon compte et réglages">'+esc((prenom()||"?").slice(0,2).toUpperCase())+"</button></div>"+
    '<label class="rfq">'+I.loupe+'<input type="search" id="rfm-q" autocomplete="off" enterkeyhint="go" placeholder="Chercher ou dire un écran…"><button type="button" class="rf-mi" data-f2m="micro" aria-label="Parler">'+I.mic+"</button></label>"+
    (sc?'<button type="button" class="rfsc" data-f2m="cliky"><span style="min-width:0;text-align:left"><b>Scanner</b><small>Un prix, un plan, une facture…<br>Cliky s’en occupe</small></span><span class="rf-go">'+I.scan+"</span></button>":"")+
    '</div><div class="rfmo">'+big+sm+'<p class="rf-vide" hidden>Aucun écran ne porte ce nom.</p></div>';
  /* 4/12 16h56 « Cliky ne rend pas bien » : la marque d'option sort du coin (rond laiton qui débordait) et se range DANS la tuile, en haut à droite, au trait fin gris */
  $$(".rfmo .pc-optm",pan).forEach(function(o){var t=o.closest(".rf-bg,.rf-sm");if(t&&o.parentNode!==t){t.appendChild(o);o.classList.add("rf-opt")}});
  calMo();requestAnimationFrame(calMo);
  var q=$("#rfm-q",pan);q.addEventListener("input",function(){var t=q.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,""),vu=0;
    $$(".rfmo [data-f2m]",pan).forEach(function(b){var ok=!t||String(b.dataset.nom).normalize("NFD").replace(/[̀-ͯ]/g,"").indexOf(t)>=0;b.hidden=!ok;if(ok)vu++});$(".rfmo .rf-vide",pan).hidden=!!vu});
  barre()}
/* 8/12 Cyril « prendre toute la place disponible, tout le temps, sur tous les écrans » : les tuiles de Tout l'Espace
   vont jusqu'à 14 px au-dessus de la barre du bas (sa place finale, même pendant qu'elle remonte en glissant), sur toutes les tailles (recalculé quand la taille change).
   Seule la hauteur change : mêmes tuiles, même ordre, mêmes proportions (grandes = 1,3 × petites). */
function calMo(){var mo=pan&&$(".rfmo",pan);if(!mo||!mo.offsetParent)return;var nb=nav&&nav.querySelector(".rf-pil"),nh=nav&&nav.offsetHeight,bas=(nb&&nh?innerHeight-(parseFloat(getComputedStyle(nav).bottom)||0)-nh+(nb.offsetParent===nav?nb.offsetTop:0):innerHeight-80)-14,t=mo.getBoundingClientRect().top,k=Math.max(1,Math.ceil($$(".rf-sm",mo).length/4));
  mo.style.setProperty("--rfmo-r","repeat(2,1.3fr) repeat("+k+",1fr)");if(bas-t>120)mo.style.setProperty("--rfmo-h",Math.floor(bas-t)+"px");requestAnimationFrame(function(){nomsMo(mo)})}
/* 8/12 : un nom de petite tuile coupé (« Mes widg… » sur iPhone SE) : tous les noms rapetissent ensemble juste assez pour tenir en entier (même taille pour toutes) */
function nomsMo(mo){var S=$$(".rf-sm>span:not(.rf-ri)",mo).filter(function(x){return x.offsetParent});if(!S.length)return;S.forEach(function(x){x.style.fontSize=""});var f0=parseFloat(getComputedStyle(S[0]).fontSize)||12,k=1;
 S.forEach(function(x){if(x.scrollWidth>x.clientWidth+0.5&&x.clientWidth)k=Math.min(k,x.clientWidth/x.scrollWidth)});if(k<1){var f=Math.max(9.5,Math.floor(f0*k*0.98*10)/10);S.forEach(function(x){x.style.fontSize=f+"px"})}}
addEventListener("resize",function(){requestAnimationFrame(calMo)});if(window.visualViewport)visualViewport.addEventListener("resize",function(){requestAnimationFrame(calMo)});
/* pas connecté (démo) : l'écran Pré-devis est vide (« Connectez-vous ») ; les pré-devis à valider sont dans Devis → on y va */
if(pan)pan.addEventListener("click",function(e){var t=e.target.closest('[data-f2m="predevis"]');if(!t||$("#vpd .pdv-big"))return;var nd=$("#nb-devis");if(!nd)return;e.stopPropagation();e.preventDefault();PCBarre.ferme();setTimeout(function(){nd.click()},250)},true);
if(pan)pan.addEventListener("click",function(e){if(!e.target.closest("[data-rfcx]"))return;e.stopPropagation();PCBarre.ferme();setTimeout(function(){var b=$("#vco button");if(b)b.click()},250)},true);
if(pan)pan.addEventListener("click",function(e){var t=e.target.closest(".rfmo [data-f2m]");if(!t)return;var v=t.dataset.f2m,c=courant(),q0=$("#rfm-q",pan);TCLIC={t:Date.now(),base:c,v:v,q:q0?q0.value.trim():""};
  /* la page demandée est déjà celle du dessous : elle ne change pas, on retient tout de suite que Tout l'Espace est derrière */
  if(v===c||(v==="predevis"&&c==="devis"&&!$("#vpd .pdv-big"))){ORIG[c]={tout:1,base:c,q:TCLIC.q};origSauve();TCLIC=null;setTimeout(function(){if(PG[c])pgSync(c)},300)}},true);
if(pan){new MutationObserver(function(){if(tel()&&$(".rfmo",pan))grosMaj();if(tel()&&!pan.classList.contains("rfm-busy")&&$("[data-f2m]",pan)&&!$(".rfmo",pan)){pan.classList.add("rfm-busy");mosaique();pan.classList.remove("rfm-busy")}
    if(!tel())pan.classList.remove("rfm","rfx");setTimeout(barre,0)}).observe(pan,{childList:true,attributes:true,attributeFilter:["hidden","class"]})}

/* ================= le Planning ================= */
var PT=lsG("pc-rf-pl","jour"),PSEL=null,PLORIG=false;
var vp=$("#v-planning"),pl=d.createElement("div");pl.id="rfpl";pl.className="rfx";if(vp)vp.insertBefore(pl,vp.firstChild);
function psel(){if(!PSEL)PSEL=TOD();return PSEL}
function mois(k){var x=dte(k);return MO[x.getMonth()].replace(/^./,function(c){return c.toUpperCase()})}
function rangeeJ(t1,t2,body){return '<div class="rfrw"><div class="rf-tc"><b>'+esc(t1)+"</b>"+(t2?"<small>"+esc(t2)+"</small>":"")+'</div><div class="rf-bd">'+body+"</div></div>"}
function rangeeS(t1,t2,body){return '<div class="rfrw"><div class="rf-tc rf-d"><small>'+esc(t1)+"</small><b>"+esc(t2)+'</b></div><div class="rf-bd">'+body+"</div></div>"}
function carteP(t,s,dk,extra,btn,at){return '<div class="rfcd'+(dk?" rf-dk":"")+'" '+(at||"")+'><div class="rf-x"><b>'+esc(t)+"</b><small>"+esc(s)+"</small>"+(extra||"")+"</div>"+(btn?'<span class="rf-rb">'+btn+"</span>":"")+"</div>"}
function barreP(e){var a=A.hm(e.s),b=A.hm(e.e||e.s),pc=b>a?Math.max(3,Math.min(100,Math.round((now()-a)/(b-a)*100))):0;return '<div class="rfbar"><i style="width:'+pc+'%"></i></div>'}
function encours(e,k){if(k!==TOD())return false;var n=now();return A.hm(e.s)<=n&&n<A.hm(e.e||e.s)}
/* 8/12 : les chantiers d'un jour (pour la fenêtre Déplacer / Retirer) */
function chIds(k){var C=X.CH||{},R=[];evs(k).forEach(function(e){var id=e.x&&e.x.ch;if(estCh(e)&&id&&C[id]&&R.indexOf(id)<0)R.push(id)});return window.PCCH&&PCCH.gerer?R:[]}
/* 9/12 Cyril (Semaine : la carte Jeanon ouvrait le chantier Commander) : plusieurs chantiers ce jour-là, ou un chantier sans fiche = la fenêtre du jour (chacun touchable) */
function jrAt(k){var n=chIds(k).length,o=evs(k).some(function(e){return !!orphK(e)});return n===1&&!o?'data-rfp="chp:'+k+'"':n||o?'data-rfp="mo:'+k+'"':'data-rfp="jr:'+k+'"'}
function vueJour(k){var L=evs(k),h="",prev=null;
  if(!L.length)h+=rangeeJ("","",'<div class="rfgap rf-l">Journée libre · rien de prévu</div>');
  L.forEach(function(e,i){if(prev&&prev.e&&A.hm(e.s)-A.hm(prev.e)>=45)h+='<div class="rfgap rfopt" style="margin:0 0 0 56px">Libre '+esc(hh(prev.e))+" – "+esc(hh(e.s))+"</div>";
    var l=A.lieu(e),cur=encours(e,k),cid=estCh(e)&&e.x&&e.x.ch&&(X.CH||{})[e.x.ch]&&window.PCCH&&PCCH.gerer?e.x.ch:"";
    /* 8/12 : toucher un chantier = Déplacer / Retirer ; le rond garde « Y aller » */
    var cd=carteP(e.t,e.w||"",cur,cur?barreP(e):"",l?I.nav:"",cid?'data-rfp="chp:'+k+":"+esc(cid)+'"':l?'data-rfp="ya:'+esc(l)+'"':"");
    if(cid&&l)cd=cd.replace('<span class="rf-rb">','<span class="rf-rb" data-rfp="ya:'+esc(l)+'">');
    h+=rangeeJ(hh(e.s),e.e?hh(e.e):"",cd);prev=e});
  if(L.length&&prev&&A.hm(prev.e||prev.s)<=19*60)h+='<div class="rfgap rfopt" style="margin:0 0 0 56px">Soirée libre</div>';
  var k2=iso(plus(dte(k),1)),L2=evs(k2);
  h+='<div class="rfdem rfopt" style="margin:6px 0 0 56px"><b>'+(k===TOD()?"Demain · ":"")+esc(lab(k2).toLowerCase().replace(/^./,function(c){return c.toUpperCase()}))+"</b><div>"+(L2.length?L2.slice(0,3).map(function(e){return esc(hh(e.s)+" "+e.t)}).join("<br>"):"Rien de prévu")+"</div></div>";
  /* 8/12 idée 6 : la place qui reste montre les jours suivants qui ont quelque chose (retirés d'abord s'il n'y a pas la place) */
  for(var i=2,nx=0;i<=7&&nx<3;i++){var ki=iso(plus(dte(k),i)),Li=evs(ki);if(!Li.length)continue;nx++;
    h+='<div class="rfdem rfopt rf-xj" style="margin:0 0 0 56px"><b>'+esc(lab(ki).toLowerCase().replace(/^./,function(c){return c.toUpperCase()}))+"</b><div>"+Li.slice(0,3).map(function(e){return esc(hh(e.s)+" "+e.t)}).join("<br>")+(Li.length>3?"<br>+"+(Li.length-3):"")+"</div></div>"}
  return '<div class="rfpj" style="margin:16px 10px 0;display:flex;flex-direction:column;gap:8px">'+h+"</div>"}
/* 6/12 piste F (tablette couchée, PC) : le Jour montre le jour choisi et les deux suivants côte à côte */
function vueJourGE(k){return '<div class="rfgr-pj">'+[0,1,2].map(function(i){var ki=iso(plus(dte(k),i)),t=lab(ki);
  return '<div class="rfgr-pc'+(i?"":" rf-on")+'"><div class="rfh2">'+esc(ki===iso(plus(auj(),1))?"Demain":t)+(ki===iso(plus(auj(),1))?'<small>'+esc(lab(ki))+"</small>":"")+"</div>"+vueJour(ki)+"</div>"}).join("")+"</div>"}
function resume(L,k){var C=X.CH||{},ch=L.filter(function(e){return estCh(e)&&e.x&&C[e.x.ch]})[0]||L.filter(estCh)[0],o=L.filter(function(e){return e!==ch});
  if(ch)return [ch.t,(ch.w||"")+(o.length?" · puis "+hh(o[0].s)+" "+o[0].t:"")];
  if(L.length===1)return [L[0].t,hh(L[0].s)+(L[0].w?" · "+L[0].w:"")];
  return [L.length+" rendez-vous",L.slice(0,3).map(function(e){return hh(e.s)+" "+e.t}).join(" · ")]}
function vueSemaine(k){var x=dte(k),lun=plus(x,-((x.getDay()+6)%7)),h="";
  for(var i=0;i<7;i++){var y=plus(lun,i),kk=iso(y),L=evs(kk),t=kk===TOD();
    if(!L.length){h+=rangeeS(JS[y.getDay()],String(y.getDate()),'<div class="rfgap rf-l" data-rfp="jr:'+kk+'">Libre</div>');continue}
    var r=resume(L,kk),cur=t&&L.some(function(e){return encours(e,kk)}),ec=L.filter(function(e){return encours(e,kk)})[0];
    h+=rangeeS(JS[y.getDay()],String(y.getDate()),carteP((t?"Aujourd’hui · ":"")+r[0],r[1],t,cur&&ec?barreP(ec):"",String(L.length),jrAt(kk)))}
  return '<div class="rfps" style="margin:16px 10px 0;display:flex;flex-direction:column;gap:8px">'+h+"</div>"}
/* 8/12 : le fond d'un chantier ne change pas d'un mois à l'autre : rang du chantier parmi tous (par date de début), donc deux chantiers qui se suivent n'ont jamais le même */
function fondCh(id){var C=X.CH||{},L=Object.keys(C).filter(function(i){return C[i]&&C[i].d1}).sort(function(a,b){var x=C[a].d1+a,y=C[b].d1+b;return x<y?-1:x>y?1:0}),n=L.indexOf(id);return n<0?0:n%4}
/* 9/12 Cyril (jours Jeanon) : des jours de chantier dont la fiche n'est plus sur l'appareil = une vraie barre au nom du chantier, qu'on peut retirer d'un appui */
function orphK(e){if(!estCh(e)||!window.PCCH||!PCCH.gerer)return "";var C=X.CH||{};if(e.x&&(e.x.ch&&C[e.x.ch]||e.x.ch===1&&C.alpes))return "";var t=String(e.t||"");if(Object.keys(C).some(function(k){return C[k]&&C[k].n&&t.indexOf(C[k].n)>-1}))return "";return "o:"+t}
function orphJ(id){var L=[];(X.EV||[]).forEach(function(e){if(orphK(e)===id&&L.indexOf(e.d)<0)L.push(e.d)});return L.sort()}
function orphI(id){var e=(X.EV||[]).filter(function(x){return orphK(x)===id})[0]||{},n=String(e.t||"").split(" · ")[0];return {n:n,court:eqCourt(n),v:String(e.w||"").split(" · ")[0]}}
function orphFen(id,k){var J=orphJ(id),c=orphI(id),T=TOD(),F=J.filter(function(x){return x>=T});
  X.xopen(c.court||c.n||"Chantier",J.length+" jour"+(J.length>1?"s":"")+" au planning",
   nsOn()?NSL.zone(NSL.grp("",[NSL.li({ic:NSIC.ch,b:"Pas de fiche chantier sur ce téléphone",s:(c.v?c.v+" · ":"")+(J.length?lab(J[0])+(J.length>1?" → "+lab(J[J.length-1]):""):"")})])+NSL.grp("",[F.length?NSL.li({at:'data-orf="f"',ic:NSIC.cal,b:"Retirer les jours à venir",s:F.length+" jour"+(F.length>1?"s":"")+" à partir d’aujourd’hui",cl:"nsl-rouge"}):"",NSL.li({at:'data-orf="t"',ic:NSIC.del,b:"Retirer tous les jours",s:J.length+" jour"+(J.length>1?"s":"")+", passés compris",cl:"nsl-rouge"})])):
   '<div class="rfmj" style="display:flex;flex-direction:column;gap:8px"><div class="rfcd" style="cursor:default"><span class="rf-x"><b>Pas de fiche chantier sur ce téléphone</b><small>'+esc((c.v?c.v+" · ":"")+(J.length?lab(J[0])+(J.length>1?" → "+lab(J[J.length-1]):""):""))+"</small></span></div>"+
   (F.length?'<button type="button" class="rfcd" data-orf="f"><span class="rf-x"><b>Retirer les jours à venir</b><small>'+F.length+" jour"+(F.length>1?"s":"")+" à partir d’aujourd’hui</small></span></button>":"")+
   '<button type="button" class="rfcd" data-orf="t"><span class="rf-x"><b>Retirer tous les jours</b><small>'+J.length+" jour"+(J.length>1?"s":"")+", passés compris</small></span></button></div>",
   '<button class="btn" data-xclose style="width:100%">Garder</button>',function(){
   $$("#x-in [data-orf]").forEach(function(b){b.onclick=function(){if(!window.PCPLAN||!PCPLAN.retire)return;var tous=b.dataset.orf==="t",P=PCPLAN.photo?PCPLAN.photo():null;
     var n=PCPLAN.retire(function(e){return orphK(e)===id&&(tous||e.d>=T)});X.xclose();pl._h="";try{plan()}catch(_){}
     X.toast(n+" jour"+(n>1?"s":"")+" retiré"+(n>1?"s":""),(c.court||c.n)+(P?" · Touchez ici pour annuler":""),P?function(){PCPLAN.remet(P);pl._h="";try{plan()}catch(_){}}:null)}})})}
function vueMois(k){var x=dte(k),p1=new Date(x.getFullYear(),x.getMonth(),1,12),deb=plus(p1,-((p1.getDay()+6)%7)),h="",nbs=Math.ceil((((p1.getDay()+6)%7)+new Date(x.getFullYear(),x.getMonth()+1,0).getDate())/7);
  h+=["L","M","M","J","V","S","D"].map(function(j){return '<div class="rf-wd">'+j+"</div>"}).join("");
  /* 8/12 Cyril (« la meilleure façon ? ») : sur iPad / PC, chaque chantier = une BARRE continue sous les jours, comme les grandes applis ;
     on attrape la barre pour la déplacer, on tire son bout pour l'allonger ou la raccourcir */
  var BAR=CUST||(window.PCCH&&PCCH.jours),IDS=CUST?CUST.ids:function(kk){var r=chIds(kk);evs(kk).forEach(function(e){var o=orphK(e);if(o&&r.indexOf(o)<0)r.push(o)});return r},JRS=CUST?CUST.jours:function(id){return id.indexOf("o:")===0?orphJ(id):PCCH.jours(id)},FND=CUST?CUST.fond:function(id){return id.indexOf("o:")===0?3:fondCh(id)},INF=CUST?CUST.info:function(id){return id.indexOf("o:")===0?orphI(id):(X.CH||{})[id]||{}},LN={},JR={},FIN=[],FD={},NF=0;
  /* 12/12 MAQUETTE à montrer à Cyril (?mq=1, gardée dans pc-mois-mq ; ?mq=0 = Mois normal) : 2 chantiers le même jour = 2 blocs l'un sous l'autre ; le bloc dit en rouge ce qui coince (il manque du monde) */
  var MQ=!CUST&&document.documentElement.classList.contains("ns")&&(function(){try{var q=(location.search.match(/[?&]mq=([0123])/)||[])[1];if(q)localStorage.setItem("pc-mois-mq",q);var v=localStorage.getItem("pc-mois-mq");if(v===null)v="3";/* 12/12 19h32 choix Cyril : la maquette 3 devient le Mois, Planning bloqué (?mq=0 = ancien) */return v==="1"||v==="2"||v==="3"?v:false}catch(_){return false}})();document.documentElement.classList.toggle("ns-mq",!!MQ);document.documentElement.classList.toggle("ns-mq2",MQ==="2"||MQ==="3");document.documentElement.classList.toggle("ns-mq3",MQ==="3");
  /* maquette 3 : un rendez-vous d'un chantier placé hors de ses dates = simple point, pas un bloc */
  if(MQ==="3"&&BAR&&!CUST){var IDS0=IDS;IDS=function(kk){return IDS0(kk).filter(function(id){var J=JRS(id);return !J.length||J.indexOf(kk)>-1})}}
  if(BAR){var ids0=[],OCC={};for(var i0=0;i0<nbs*7;i0++)IDS(iso(plus(deb,i0))).forEach(function(id){if(ids0.indexOf(id)<0)ids0.push(id)});
    ids0.forEach(function(id){JR[id]=JRS(id)});ids0.sort(function(a,b){var oa=a.indexOf("o:")===0,ob=b.indexOf("o:")===0;if(oa!==ob)return oa?1:-1;return (JR[a][0]||"")<(JR[b][0]||"")?-1:1}).forEach(function(id){FD[id]=FND(id);var J=JR[id],n=0;if(MQ==="3"){while(J.some(function(z){return (OCC[n]||{})[z]}))n++;J.forEach(function(z){(OCC[n]=OCC[n]||{})[z]=1})}else while(FIN[n]&&FIN[n]>=(J[0]||""))n++;LN[id]=n;FIN[n]=J[J.length-1]||""})}
  /* maquette 2 : deux chantiers de la même semaine n'ont jamais le même gris (on garde son gris habituel s'il est libre) */
  if((MQ==="2"||MQ==="3")&&BAR){var WK={},DN=[];for(var i1=0;i1<nbs*7;i1++)IDS(iso(plus(deb,i1))).forEach(function(id){(WK[id]=WK[id]||{})[Math.floor(i1/7)]=1});Object.keys(FD).forEach(function(id){var us={};DN.forEach(function(o){if(Object.keys(WK[id]||{}).some(function(w){return (WK[o]||{})[w]}))us[FD[o]]=1});if(us[FD[id]]){for(var c1=0;c1<4;c1++)if(!us[c1]){FD[id]=c1;break}}DN.push(id)})}
  for(var i=0;i<nbs*7;i++){var y=plus(deb,i),kk=iso(y),L=evs(kk),ot=y.getMonth()!==x.getMonth(),we=i%7>=5,on=kk===k,pt="",ch=L.some(estCh);
    if(BAR){var cids=IDS(kk),Lo=L.filter(function(e){return !(estCh(e)&&(e.x&&cids.indexOf(e.x.ch)>-1||cids.indexOf(orphK(e))>-1))});
      for(var c=0;c<Math.min(3,Lo.length);c++)pt+="<i></i>";
      var br="";cids.filter(function(id){return LN[id]<2}).forEach(function(id){var J=JR[id],ix=J.indexOf(kk),pv=ix>0&&J[ix-1]===iso(plus(y,-1)),nx=ix<J.length-1&&J[ix+1]===iso(plus(y,1)),deb1=!pv||i%7===0,fin1=!nx||i%7===6,der=ix===J.length-1,fut=kk>=TOD();
        br+='<span class="rf-br f'+(FD[id]||0)+' l'+LN[id]+(deb1?" d":"")+(fin1?" f":"")+(fut?"":" pa")+'" style="--col:'+(i%7)+'" data-ch="'+esc(id)+'">'+(deb1&&(MQ||!(LN[id]>0&&(function(){for(var q=0;q<7-i%7;q++){var zq=iso(plus(y,q));if(JR[id].indexOf(zq)<0)break;if(IDS(zq).some(function(o){return LN[o]===0}))return true}return false})()))?'<em style="--run:'+(function(){var n=1,x=y;while(n<7-i%7){var z=iso(plus(x,1));if(J.indexOf(z)<0)break;n++;x=plus(x,1)}return n})()+'">'+(function(){var c0=INF(id),nm=c0.court||eqCourt(c0.n||""),ini=(function(){var W=nm.split(/\s+/).map(function(w){return w.replace(/^[^A-Za-zÀ-ÿ0-9]+/,"")}).filter(function(w){return /^[A-Za-zÀ-ÿ]/.test(w)&&!/^(et|de|du|des|la|le|les|d'|l'|mme|m\.?|mr|mlle)$/i.test(w)});return ((W[0]||"?")[0]+(W.length>1?W[W.length-1][0]:"")).toUpperCase()})();
  if(c0.ini)ini=c0.ini;return '<i class="rf-av">'+esc(ini)+'</i><span class="rf-nm"><b>'+esc(nm)+"</b>"+(MQ==="3"?'<i class="rf-sn">'+String(nm).replace(/^(SCI|SARL|SAS|EURL|Cabinet|Société|M\.|Mme|Mr)\s+/i,"").split(/\s+/).map(function(w){return '<span class="rf-w">'+esc(w)+"</span>"}).join(" ")+"</i>":"")+"<small>"+esc([c0.v,J.length+" jour"+(J.length>1?"s":"")].filter(Boolean).join(" · "))+"</small>"+(function(){if(!MQ||!window.PCEQ||id.indexOf("o:")===0)return "";var E=PCEQ,mx=0;for(var q=0;q<7-i%7;q++){var zq=iso(plus(y,q));if(J.indexOf(zq)<0)break;if(zq>=TOD()){var m=E.besoin(id,zq)-E.qui(id,zq).length;if(m>mx)mx=m}}return mx?'<span class="rf-pb">'+(MQ==="3"?"−"+mx:MQ==="2"?"−"+mx+" pers.":"Il manque "+mx+" personne"+(mx>1?"s":""))+"</span>":""})()+"</span>"})()+"</em>":"")+(!CUST&&der&&fut&&J.filter(function(z){return z>=TOD()}).length>1?'<i class="rf-br-h" title="Tirez pour allonger ou raccourcir"></i>':"")+"</span>"});
      var n3=cids.filter(function(id){return LN[id]>=2}).length;if(n3&&!MQ)pt+='<i class="rf-c"></i>';if(n3&&MQ&&(MQ!=="3"||i%7===0||window.__p3!==n3))br+='<span class="rf-plus">+'+n3+(MQ==="3"?" autre"+(n3>1?"s":""):"")+'</span>';window.__p3=n3;
      h+='<button type="button" class="rf-mb '+(MQ&&(function(){var w0=i-i%7;for(var q=0;q<7;q++){var Iq=IDS(iso(plus(deb,w0+q)));if(Iq.some(function(o){return LN[o]===1})&&Iq.some(function(o){return LN[o]===0}))return true}return false})()?"rf-2l ":"")+(CUST&&CUST.cls?CUST.cls(kk)+" ":"")+(kk===TOD()?"rf-on ":"")+(ot?"rf-ot ":"")+(we?"rf-we":"")+'" data-rfp="mo:'+kk+'"><span>'+y.getDate()+'</span><span class="rf-pts">'+pt+'</span><span class="rf-brs">'+br+"</span></button>";continue}
    for(var c=0;c<Math.min(3,L.length);c++)pt+='<i class="'+(ch&&c===0?"rf-c":"")+'"></i>';
    /* 8/12 iPad / PC : le dernier jour d'un chantier porte une petite poignée (on le tire pour allonger ou raccourcir) */
    var bt=ge()&&kk>=TOD()&&window.PCCH&&PCCH.jours&&chIds(kk).some(function(id){var J=PCCH.jours(id),Jf=J.filter(function(x){return x>=TOD()});return Jf.length>1&&J[J.length-1]===kk});
    h+='<button type="button" class="'+(on?"rf-on ":"")+(ot?"rf-ot ":"")+(we?"rf-we":"")+(bt?" rf-bt":"")+'" data-rfp="mo:'+kk+'"'+(bt?' title="Fin du chantier : tirez pour allonger ou raccourcir"':"")+'><span>'+y.getDate()+'</span><span class="rf-pts">'+pt+"</span></button>"}
  /* 8/12 Cyril : plus de cartes sous le Mois (« avec plein de chantiers ce sera n'importe quoi ») : le calendrier prend toute la place,
     toucher un jour ouvre sa fenêtre (jourFen) */
  return '<div class="rfpm" style="margin:14px 8px 0"><div class="rfmg'+(BAR?" rf-vc rf-n4 rf-n5":"")+'" data-n="'+nbs+'">'+h+"</div></div>"}
/* 8/12 Cyril « un seul calendrier partout, celui validé cet après-midi » : le Mois du Planning, tel quel, pour les autres pages (Planning du chantier…).
   f = ne garder que certains rendez-vous ; cale = même taille de case que le Planning (chiffre, rond, nom suivent --ch) */
window.PCMOIS={html:function(k,f){FILT=f||null;try{return vueMois(k)}finally{FILT=null}},
 /* calendrier « à soi » (fenêtres : jours d'une personne, jours à retirer…) : mêmes cases, mêmes contours ; R = [{id,n,court,ini,v,jours,fond}], cls(k) = classe en plus sur la case */
 perso:function(k,R,f,cls){var M={};R.forEach(function(r){M[r.id]=r});FILT=f||function(){return false};CUST={ids:function(kk){return R.filter(function(r){return r.jours.indexOf(kk)>-1}).map(function(r){return r.id})},jours:function(id){return M[id].jours.slice().sort()},fond:function(id){return M[id].fond||0},info:function(id){return M[id]},cls:cls};
  try{return vueMois(k)}finally{FILT=null;CUST=null}},
 cale:function(m,H,mn){if(!m)return;var nbs=+m.dataset.n||5,wd=$(".rf-wd",m),hw=wd?wd.offsetHeight:0,cell=Math.max(mn||34,Math.min(200,Math.floor((H-hw-4*nbs)/nbs)));
  $$("button",m).forEach(function(b){b.style.height=cell+"px"});m.style.setProperty("--ch",cell+"px");var b0=$("button",m);if(b0)m.style.setProperty("--cw",b0.getBoundingClientRect().width+"px");m.classList.toggle("rf-big",cell>=88)}};
/* la fenêtre d'un jour du Mois : les rendez-vous en cartes du Planning Jour ; un chantier ouvre Déplacer / Choisir les jours / Retirer */
function voirJour(k){if(X.xclose)X.xclose();PSEL=k;PT="jour";lsS("pc-rf-pl",PT);pl._h="";plan()}
function optCh(kj,keep){return {keep:keep,k:kj,equipe:null,jourLab:lab(kj),jour:function(){voirJour(kj)},apres:function(){pl._h="";plan()}}}
/* 11/12 Planning au nouveau style : les fenêtres du Planning en listes groupées (comme le Planning Jour), mêmes gestes qu'avant */
function nsfR(at,tm,b,sm,right,cls){return '<div class="ns-r'+(cls?" "+cls:"")+'" role="button" tabindex="0" '+(at||"")+">"+(tm!=null?'<span class="ns-tm">'+tm+"</span>":"")+'<span class="ns-tx"><b>'+esc(b)+"</b>"+(sm?"<small>"+esc(sm)+"</small>":"")+"</span>"+(right==null?NSCH:right)+"</div>"}
/* 11/12 Cyril « fenêtres en lignes » : une ligne = icône carrée noire, nom en gras + petite phrase grise, valeur ou › à droite */
function nsfRI(at,ic,b,sm,right,cls){return NSL.li({at:at,ic:ic,b:b,s:sm,cl:cls})}
function nslZ(R,t){return NSL.zone(NSL.grp(t||"",R))}
var NSV=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+"</svg>"},
 NSIC={ch:NSV('<path d="M3.5 20.5h17M5.5 20.5V10l6.5-5 6.5 5v10.5M10 20.5v-5h4v5"/>'),p:NSV('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-3.6 3.4-5.6 7-5.6s6.4 2 7 5.6"/>'),
 del:NSV('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/>'),cal:NSV('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')};
function nsfJour(k){var L=evs(k),h="";
  L.forEach(function(e){var l=A.lieu(e),cur=encours(e,k),cid=estCh(e)&&e.x&&e.x.ch&&(X.CH||{})[e.x.ch]&&window.PCCH&&PCCH.gerer?e.x.ch:"",ok=cid?"":orphK(e),
    at=cid?'data-mjc="'+esc(cid)+'"':ok?'data-mjo="'+esc(ok)+'"':l?'data-mjy="'+esc(l)+'"':"",
    rt=cid||ok?NSCH:l?'<span class="ns-rb ns-k" aria-hidden="true">'+I.arr+"</span>":"",
    tm=esc(hh(e.s))+(e.e?"<small>"+esc(hh(e.e))+"</small>":"");
    if(cur)tm=null;var r=nsfR(at,tm,e.t,cur?hh(e.s)+(e.e?" – "+hh(e.e):"")+(e.w?" · "+e.w:""):e.w||l||"",rt,(cur?"ns-now nsf-now":"")+(at?"":" nsf-fixe"));h+=cur?r.replace('<span class="ns-tx">','<span class="ns-bar"></span><span class="ns-tx">'):r});
  if(!L.length)h=nsfR("",null,"Journée libre","Rien de prévu ce jour","","nsf-fixe");
  return '<div class="nsf"><div class="ns-grp nsf-l">'+h+'</div><div class="ns-grp">'+nsfR("data-mjj",null,"Voir la journée","Le Planning de ce jour, heure par heure")+"</div></div>"}
function jourFen(k){if(nsOn())return jourFen0(k,nsfJour(k));return jourFen0(k)}
function jourFen0(k,NSH){var L=evs(k),h="",SV='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  L.forEach(function(e){var l=A.lieu(e),cur=encours(e,k),cid=estCh(e)&&e.x&&e.x.ch&&(X.CH||{})[e.x.ch]&&window.PCCH&&PCCH.gerer?e.x.ch:"";
    var ok=cid?"":orphK(e),cd=carteP(e.t,e.w||"",cur,cur?barreP(e):"",cid||ok?SV:l?I.nav:"",cid?'data-mjc="'+esc(cid)+'" role="button"':ok?'data-mjo="'+esc(ok)+'" role="button"':l?'data-mjy="'+esc(l)+'" role="button"':"");
    h+=rangeeJ(hh(e.s),e.e?hh(e.e):"",cd)});
  if(!L.length)h+='<div class="rfgap rf-l" style="margin:4px 0">Journée libre · rien de prévu</div>';
  h+='<button type="button" class="rfcd" data-mjj style="margin-top:4px"><span class="rf-x"><b>Voir la journée</b><small>Le Planning de ce jour, heure par heure</small></span><span class="rf-rb">'+SV+"</span></button>";
  X.xopen(lab(k).replace(/^./,function(c){return c.toUpperCase()}),L.length?L.length+" rendez-vous":"Rien de prévu",NSH||'<div class="rfmj" style="display:flex;flex-direction:column;gap:8px">'+h+"</div>",'<button class="btn" data-xclose>Fermer</button>'+(window.PCPLAN&&PCPLAN.fiche&&k>=TOD()?'<button class="btn go" data-mja>Ajouter</button>':''),function(){
    /* 8/12 RÈGLE Cyril : le bas de la fenêtre = son geste principal → ajouter un rendez-vous ce jour-là (pas seulement Fermer) */
    var a=$("#xsheet [data-mja]");if(a)a.onclick=function(){X.xclose();setTimeout(function(){PCPLAN.fiche({d:k})},300)};
    $$("#x-in [data-mjc]").forEach(function(b){b.onclick=function(){PCCH.gerer(b.dataset.mjc,optCh(k,true))}});
    $$("#x-in [data-mjy]").forEach(function(b){b.onclick=function(){if(window.PCGPS)PCGPS.ouvrir(b.dataset.mjy)}});$$("#x-in [data-mjo]").forEach(function(b){b.onclick=function(){var o=b.dataset.mjo;X.xclose();setTimeout(function(){orphFen(o,k)},300)}});
    var j=$("#x-in [data-mjj]");if(j)j.onclick=function(){voirJour(k)}})}
/* Équipe : une tuile par personne ; en haut, en noir, la personne à placer + le conseil */
/* 7/12 Cyril « Planning équipe reste vague sur où sont les salariés » : comme les grandes applis (tableau de répartition) = le jour rangé PAR LIEU (chantier, ville, heures, qui y est), puis la semaine de chacun en couleurs de chantier. Plus de bouton pointillé : on ajoute par le « + » du haut. */
var EQPIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
/* « + » de la vue Équipe : ajouter quelqu'un (comme le « + » des grandes applis) */
function eqAjout(k){if(nsOn()){var SVa=function(p){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+"</svg>"};
  var hn=nslZ([nsfRI('data-eqa="sal"',SVa('<circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6"/><path d="M19 8v6M16 11h6"/>'),"Une personne de l’équipe","Un salarié, un apprenti")+
   nsfRI('data-eqa="st"',SVa('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.6-.7-.7-2.6z"/>'),"Un sous-traitant","Électricien, plombier… sur un chantier")+
   nsfRI('data-eqa="pl"',SVa('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4"/>'),"Placer quelqu’un sur un chantier","Le planning de toute l’équipe")]);
  return eqAjout0(k,hn)}return eqAjout0(k)}
function eqAjout0(k,HN){var h='<div class="chag-pp"><button type="button" class="rfcd" data-eqa="sal"><span class="chag-pa plus rfeq-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.6-3.6 3.2-5.6 6.5-5.6s5.9 2 6.5 5.6"/><path d="M19 8v6M16 11h6"/></svg></span><span class="rf-x"><b>Une personne de l’équipe</b><small>Un salarié, un apprenti</small></span></button>'+
  '<button type="button" class="rfcd" data-eqa="st"><span class="chag-pa plus rfeq-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.6-.7-.7-2.6z"/></svg></span><span class="rf-x"><b>Un sous-traitant</b><small>Électricien, plombier… sur un chantier</small></span></button>'+
  '<button type="button" class="rfcd" data-eqa="pl"><span class="chag-pa plus rfeq-ai"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v4M10 15h4"/></svg></span><span class="rf-x"><b>Placer quelqu’un sur un chantier</b><small>Le planning de toute l’équipe</small></span></button></div>';
  X.xopen("Ajouter","Semaine "+semaineNo(dte(k)),HN||h,'<button class="btn" data-xclose style="width:100%">Fermer</button>',function(){
    $$("#x-in [data-eqa]").forEach(function(b){b.onclick=function(){var a=b.dataset.eqa;X.xclose();setTimeout(function(){
      if(a==="sal"){var t=document.getElementById("rfeq-jreq");if(!t){t=document.createElement("button");t.id="rfeq-jreq";t.setAttribute("data-jreq","");t.hidden=true;document.body.appendChild(t)}t.click()}
      else if(a==="st"){if(window.PCPLAN&&PCPLAN.fiche)PCPLAN.fiche({ty:"st",st:"+",d:k})}
      else if(nsOn())nsEqGens(k);else orig(true)},180)}})})}
function eqH(t){return String(t||"").replace(/\b0(\d)h/g,"$1h").replace(/h00\b/g,"h")}
/* version E : rangé PAR CHANTIER, avec la brique validée du Planning Jour (colonne de gauche + carte 26 px) ; tient même avec beaucoup de monde */
function vueEqE(k){var E=window.PCEQ,C=X.CH||{},x=dte(k),P=E.EQ.slice(),h="";
  var av=function(p){return '<span class="rfav'+(p.r==="Apprenti"?"":" rf-b")+'">'+E.ini(p.n)+"</span>"};
  var auj1=k===TOD(),ou=function(p){var o=auj1&&E.ouSuis?E.ouSuis(p.n):null;return o?{s:o.v==="chantier",r:o.v==="route",h:o.h||""}:null};
  var nm=function(p){var o=ou(p);return o&&(o.s||o.r)?'<span class="rfee-o'+(o.r?" rt":"")+'"><i></i>'+esc(p.n)+"<small>"+(o.s?" "+esc(o.h):" en route")+"</small></span>":esc(p.n)};
  var nomsH=function(Q){var n=Q.map(nm);return n.length>1?n.slice(0,-1).join(", ")+" et "+n[n.length-1]:n.join("")};
  var noms=function(Q){var n=Q.map(function(p){return p.n});return n.length>1?n.slice(0,-1).join(", ")+" et "+n[n.length-1]:n.join("")};
  var pile=function(Q){return '<span class="rfee-av">'+Q.slice(0,3).map(av).join("")+(Q.length>3?'<span class="rfav rfee-n">+'+(Q.length-3)+"</span>":"")+"</span>"};
  var lib=P.filter(function(p){return !E.get(k,p.n)}),cons=null;
  if(lib.length){[k,iso(plus(x,1))].forEach(function(j){if(cons)return;Object.keys(C).forEach(function(id){var c=C[id];if(cons||!c||c.st==="done")return;var b=E.besoin(id,j),q=E.qui(id,j).length;if(b>q)cons={id:id,n:c.n,m:b-q,j:j}})});
    h+='<div class="rfrw"><div class="rf-tc"><b>'+lib.length+'</b><small>à placer</small></div><div class="rfcd rf-dk"><div class="rf-x"><b>'+esc(noms(lib))+"</b><small>"+(cons?"Il manque "+cons.m+" chez "+esc(eqCourt(cons.n)):"Rien de prévu ce jour")+"</small></div>"+(cons?'<button type="button" class="rfpill rfee-go" data-rfp="pl:'+esc(lib[0].n)+":"+esc(cons.id)+":"+k+'">Placer</button>':"")+"</div></div>"}
  Object.keys(C).map(function(id){return C[id]}).filter(function(c){return c&&(E.qui(c.id,k).length||(c.st!=="done"&&E.besoin(c.id,k)>0))}).sort(function(a,b){return E.qui(b.id,k).length-E.qui(a.id,k).length}).forEach(function(c){
    var Q=E.qui(c.id,k),m=E.besoin(c.id,k)-Q.length;
    h+='<div class="rfrw"><div class="rf-tc"><b>'+Q.length+"</b><small>pers.</small>"+'</div><button type="button" class="rfcd" data-rfp="'+(window.PCCH&&PCCH.gerer?"chp:"+k+":"+esc(c.id):"orig")+'"><div class="rf-x"><b>'+esc(eqCourt(c.n))+"</b><small>"+(m>0?'<span class="rfee-m">Il manque '+m+"</span> · ":"")+esc([c.v,E.heures?eqH(E.heures(c.id,k)):""].filter(Boolean).join(" · "))+'</small><span class="rfee-nm">'+(Q.length?nomsH(Q):"Personne pour l’instant")+"</span></div>"+(Q.length?pile(Q):"")+"</button></div>"});
  var A=P.filter(function(p){var v=E.get(k,p.n);return v&&!C[v]});
  if(A.length){var G={};A.forEach(function(p){var t=E.nomCase(E.get(k,p.n)).replace("Repos ou congé","Repos");(G[t]=G[t]||[]).push(p)});
    h+='<div class="rfrw"><div class="rf-tc"></div><button type="button" class="rfdem rfee-ai" data-rfp="orig">'+Object.keys(G).map(function(t){return "<span><b>"+esc(t)+"</b> · "+esc(noms(G[t]))+"</span>"}).join("")+"</button></div>"}
  return '<div class="rfeq rfeq-ve"><div class="rfeq-d">'+h+"</div></div>"}
/* tablette / PC : une colonne par chantier, comme le Planning Jour en 3 colonnes ; à gauche de chaque carte l'heure d'arrivée */
function vueEqEGE(k){var E=window.PCEQ,C=X.CH||{},x=dte(k),P=E.EQ.slice(),auj1=k===TOD(),cols=[];
  var av=function(p,dk){return '<span class="rfav'+(p.r==="Apprenti"?"":" rf-b")+'">'+E.ini(p.n)+"</span>"};
  var ligne=function(p,dk,extra,sous2){var o=auj1&&E.ouSuis?E.ouSuis(p.n):null,sp=o&&o.v==="chantier",rt=o&&o.v==="route",t=(E.taches?E.taches(k,p.n):[])||[];
    var sous=sous2||[p.r||"Salarié"].concat(t.length?[t.join(", ").toLowerCase()]:[]).join(" · ");
    return '<div class="rfrw"><div class="rf-tc">'+(sp?"<b>"+esc(o.h||"")+"</b><small>arrivé</small>":rt?"<b>—</b><small>en route</small>":"")+'</div><div class="rfcd'+(dk?" rf-dk":"")+' rfeg-p" data-rfp="orig">'+av(p)+'<div class="rf-x"><b>'+(sp||rt?'<span class="rfee-o'+(rt?" rt":"")+'"><i></i></span>':"")+esc(p.n)+"</b><small>"+esc(sous)+"</small></div>"+(extra||"")+"</div></div>"};
  var lib=P.filter(function(p){return !E.get(k,p.n)}),cons=null;
  if(lib.length){[k,iso(plus(x,1))].forEach(function(j){if(cons)return;Object.keys(C).forEach(function(id){var c=C[id];if(cons||!c||c.st==="done")return;var b=E.besoin(id,j),q=E.qui(id,j).length;if(b>q)cons={id:id,n:c.n,m:b-q,j:j}})})}
  Object.keys(C).map(function(id){return C[id]}).filter(function(c){return c&&(E.qui(c.id,k).length||(c.st!=="done"&&E.besoin(c.id,k)>0))}).sort(function(a,b){return E.qui(b.id,k).length-E.qui(a.id,k).length}).forEach(function(c){
    var Q=E.qui(c.id,k),m=E.besoin(c.id,k)-Q.length;
    cols.push('<div class="rfeg-c"><div class="rfh2 rfeg-h"'+(window.PCCH&&PCCH.gerer?' data-rfp="chp:'+k+":"+esc(c.id)+'" role="button" tabindex="0"':"")+'><span>'+esc(eqCourt(c.n))+"</span>"+(m>0?'<em class="rfee-m">Il manque '+m+"</em>":'<em>'+Q.length+" pers.</em>")+'</div><div class="rfeg-l">'+esc([c.v,E.heures?eqH(E.heures(c.id,k)):""].filter(Boolean).join(" · "))+(c.t?" · "+esc(c.t):"")+"</div>"+
      Q.map(function(p){return ligne(p)}).join("")+(m>0?'<div class="rfrw"><div class="rf-tc"></div><button type="button" class="rfgap rf-l rfeg-add" data-rfp="orig">+ Ajouter quelqu’un</button></div>':"")+"</div>")});
  var A=P.filter(function(p){var v=E.get(k,p.n);return v&&!C[v]});
  if(lib.length||A.length){var h='<div class="rfeg-c"><div class="rfh2 rfeg-h"><span>Pas sur un chantier</span></div><div class="rfeg-l">'+(lib.length?lib.length+" à placer":"")+(lib.length&&A.length?" · ":"")+(A.length?A.length+" ailleurs":"")+"</div>";
    lib.forEach(function(p){h+=ligne(p,1,cons?'<button type="button" class="rfpill rfee-go" data-rfp="pl:'+esc(p.n)+":"+esc(cons.id)+":"+k+'">Placer</button>':"",cons?"Il manque "+cons.m+" chez "+eqCourt(cons.n):"Rien de prévu")});
    A.forEach(function(p){var t=E.nomCase(E.get(k,p.n)).replace("Repos ou congé","Repos");h+='<div class="rfrw"><div class="rf-tc"></div><div class="rfcd rfeg-a rfeg-gr" data-rfp="orig">'+av(p)+'<div class="rf-x"><b>'+esc(p.n)+"</b><small>"+esc(t)+"</small></div></div></div>"});
    cols.push(h+"</div>")}
  return '<div class="rfeg" style="grid-template-columns:repeat('+Math.min(4,Math.max(2,cols.length))+',minmax(0,1fr))">'+cols.join("")+"</div>"}
function eqCourt(n){return String(n||"").replace(/^(M\.|Mme|Mlle|Mr|Monsieur|Madame)\s+/,"")}
function vueEquipe(k){var E=window.PCEQ;if(!E||!E.EQ||!E.EQ.length)return '<div class="rfeq"><button type="button" class="rftl rfeq-vide" data-rfp="eqadd"><b>Votre équipe est vide</b><small>Touchez ici ou le « + » en haut pour ajouter une personne ou un sous-traitant</small></button></div>';return ge()?vueEqEGE(k):vueEqE(k)}
function tete(){var k=psel(),D=[],t=auj();for(var i=-XT;i<14-XT;i++)D.push({k:iso(plus(t,i)),x:plus(t,i),ev:evs(iso(plus(t,i)))});var si=-1;D.forEach(function(j,i){if(j.k===k)si=i});
  var wk=(PT==="jour"||PT==="equipe")&&si>=0?bande(D,si,"pd:"):"",tabs=[["jour","Jour"],["semaine","Semaine"],["mois","Mois"],["carte","Carte"]];if($('[data-seg="equipe"]'))tabs.push(["equipe","Équipe"]);
  var titre=PT==="semaine"?"Semaine "+semaineNo(dte(k)):PT==="mois"?mois(k):"Semaine "+semaineNo(dte(k));
  return '<div class="rfb" style="padding-bottom:'+(wk?18:16)+'px"><div class="rft"><h1>Planning</h1><small>'+esc(titre)+'</small><span style="margin-left:auto"></span><button type="button" class="rfnu" data-rfp="mic" aria-label="Parler">'+I.mic+'</button><button type="button" class="rfw" data-rfp="add" aria-label="Ajouter">'+I.plus+"</button></div>"+
   '<div class="rfseg">'+tabs.map(function(x){return '<button type="button" class="'+(x[0]===PT?"rf-on":"")+'" data-rfp="t:'+x[0]+'">'+x[1]+"</button>"}).join("")+"</div>"+wk+"</div>"}
function semaineNo(x){var y=new Date(Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()));var n=y.getUTCDay()||7;y.setUTCDate(y.getUTCDate()+4-n);var a=new Date(Date.UTC(y.getUTCFullYear(),0,1));return Math.ceil(((y-a)/864e5+1)/7)}
/* ================= 11/12 NOUVEAU STYLE : le Planning (téléphone) =================
   Maquettes validées 11/12 : g-planning5 (Jour), g-pl-semaine5 (Semaine), g-pl-mois7 (Mois), g-eqA2 (Équipe jour),
   equipe-semaine-ref (Équipe semaine, tout gris, seul le rouge ressort), equipe-mois-ref (Équipe mois avec chantiers).
   Même haut que l'Accueil, sélecteur Jour / Semaine / Mois / Carte / Équipe, listes groupées. Mêmes gestes qu'avant (data-rfp). */
var NSPP={},EQV=lsG("pc-rf-eqv","jour");
function nsLab(k){var x=dte(k);return JL[x.getDay()]+" "+x.getDate()+(x.getMonth()!==auj().getMonth()?" "+MO[x.getMonth()]:"")}
function nsCap(t){return String(t||"").replace(/^./,function(c){return c.toUpperCase()})}
function nsSeg(){var T=[["jour","Jour"],["semaine","Semaine"],["mois","Mois"],["carte","Carte"]];if($('[data-seg="equipe"]'))T.push(["equipe","Équipe"]);
  return '<div class="ns-seg">'+T.map(function(x){return '<button type="button" class="'+(x[0]===PT?"ns-on":"")+'" data-rfp="t:'+x[0]+'">'+x[1]+"</button>"}).join("")+"</div>"}
function nsSeg2(L,cur,pre){return '<span class="ns-seg ns-seg2">'+L.map(function(x){return '<button type="button" class="'+(x[0]===cur?"ns-on":"")+'" data-rfp="'+pre+x[0]+'">'+x[1]+"</button>"}).join("")+"</span>"}
function nsPMois(k){return nsMois(k).replace(/data-ns="mo:/g,'data-rfp="nm:')}
function nsBande(k){var D=[],t=auj(),si=-1;for(var i=-XT;i<14-XT;i++)D.push({k:iso(plus(t,i)),x:plus(t,i),ev:evs(iso(plus(t,i)))});D.forEach(function(j,i){if(j.k===k)si=i});
  return si>=0?'<div class="ns-wk">'+bande(D,si,"pd:")+"</div>":""}
function nsPlTop(k){var top=nsTop().replace('data-f2="ep-mic"','data-rfp="mic"');return top+nsSeg()}
function nsFait(e,k){return k<TOD()||k===TOD()&&A.hm(e.e||e.s)<=now()}
function nsPlLigne(e,k){var l=A.lieu(e),cur=encours(e,k),cid=estCh(e)&&e.x&&e.x.ch&&(X.CH||{})[e.x.ch]&&window.PCCH&&PCCH.gerer?e.x.ch:"",o=cid?"":orphK(e),
    at=cid?'data-rfp="chp:'+k+":"+esc(cid)+'"':o?'data-rfp="mo:'+k+'"':l?'data-rfp="ya:'+esc(l)+'"':'data-rfp="jr:'+k+'"';
  if(cur){var tl=nsTel(e);return '<div class="ns-r ns-now" '+at+'><span class="ns-bar"></span><span class="ns-tx"><b>'+esc(e.t)+"</b><small>"+esc(hh(e.s)+(e.e?" – "+hh(e.e):"")+(e.w?" · "+e.w:""))+"</small></span>"+
    (tl?'<a class="ns-rb" href="tel:'+esc(tl)+'" aria-label="Appeler">'+I.tel+"</a>":"")+(l?'<button type="button" class="ns-rb ns-k" data-rfp="ya:'+esc(l)+'" aria-label="Y aller : '+esc(l)+'">'+I.arr+"</button>":"")+"</div>"}
  var f=k===TOD()&&nsFait(e,k);
  return '<div class="ns-r'+(f?" ns-fait":"")+'" '+at+'><span class="ns-tm">'+esc(hh(e.s))+'</span><span class="ns-tx"><b>'+esc(e.t)+"</b><small>"+esc(e.w||l||"")+"</small></span>"+(f?'<span class="ns-tag">Fait</span>':"")+NSCH+"</div>"}
function nsPlJour(k){var L=evs(k),h="",prev=null;
  L.forEach(function(e){if(prev&&prev.e&&A.hm(e.s)-A.hm(prev.e)>=45&&!(k===TOD()&&A.hm(e.s)<=now()))h+='<div class="ns-r ns-libre" data-rfp="add"><span class="ns-tm">'+esc(hh(prev.e))+'</span><span class="ns-tx"><b>Libre</b><small>jusqu’à '+esc(hh(e.s))+"</small></span>"+NSCH+"</div>";
    h+=nsPlLigne(e,k);prev=e});
  if(!L.length)h='<div class="ns-r ns-libre" data-rfp="add"><span class="ns-tx"><b>Journée libre</b><small>Rien de prévu · touchez pour ajouter</small></span>'+NSCH+"</div>";
  var k2=iso(plus(dte(k),1)),L2=evs(k2),h2=L2.length?L2.map(function(e){return nsPlLigne(e,k2)}).join(""):'<div class="ns-r ns-libre" data-rfp="jr:'+k2+'"><span class="ns-tx"><b>Rien de prévu</b></span>'+NSCH+"</div>";
  return '<div class="ns-h ns-h1">'+esc(nsLab(k))+'</div><div class="ns-grp ns-main">'+h+'</div><div class="ns-opt"><div class="ns-h">'+(k===TOD()?"Demain":esc(nsLab(k2)))+'</div><div class="ns-grp">'+h2+"</div></div>"}
function nsPlSem(k){var x=dte(k),lun=plus(x,-((x.getDay()+6)%7)),dim=plus(lun,6),h="",JC=["DIM","LUN","MAR","MER","JEU","VEN","SAM"];
  for(var i=0;i<7;i++){var y=plus(lun,i),kk=iso(y),L=evs(kk),t=kk===TOD(),j='<span class="ns-dj'+(t?" ns-auj":"")+'"><small>'+JC[y.getDay()]+"</small><b>"+y.getDate()+"</b></span>";
    /* 12/12 : samedi et dimanche tous les deux libres = une seule ligne « Week-end libre » */
    if(!L.length&&y.getDay()===6&&!evs(iso(plus(y,1))).length){h+='<div class="ns-r ns-libre" data-rfp="jr:'+kk+'">'+j+'<span class="ns-tx"><b>Week-end libre</b></span>'+NSCH+"</div>";i++;continue}
    if(!L.length){h+='<div class="ns-r ns-libre" data-rfp="jr:'+kk+'">'+j+'<span class="ns-tx"><b>Libre</b></span>'+NSCH+"</div>";continue}
    var r=resume(L,kk),ec=t&&L.filter(function(e){return encours(e,kk)})[0],r0=String(r[0]).split(" · "),aut=L.length>1?(L.length-1)+" autre"+(L.length>2?"s":"")+" · ":"";
    /* 12/12 : le nom du chantier en entier (sans « · faux plafond… »), et « 2 autres » dans la petite phrase au lieu de « +2 » */
    h+='<div class="ns-r" '+jrAt(kk)+">"+j+'<span class="ns-tx"><b>'+esc(r0[0])+"</b><small>"+esc(aut+(r0.length>1?r0.slice(1).join(" · ")+" · ":"")+r[1])+"</small></span>"+NSCH+"</div>"}
  var mo=function(z){return ["janv.","févr.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."][z.getMonth()]};
  return '<div class="ns-h ns-h1">Semaine '+semaineNo(x)+" · "+lun.getDate()+(lun.getMonth()!==dim.getMonth()?" "+esc(mo(lun)):"")+" – "+dim.getDate()+" "+esc(mo(dim))+'</div><div class="ns-grp ns-main ns-sem">'+h+"</div>"}
function nsPlMois(k){var L=evs(k);
  return '<div class="ns-grp ns-mg">'+vueMois(k)+'</div><div class="ns-opt"><div class="ns-h">'+esc(nsLab(k))+'</div><div class="ns-grp ns-main">'+(L.length?L.map(function(e){return nsPlLigne(e,k)}).join(""):'<div class="ns-r ns-libre" data-rfp="add"><span class="ns-tx"><b>Journée libre</b><small>Rien de prévu</small></span>'+NSCH+"</div>")+"</div></div>"}
/* Équipe : jour (par chantier, « À régler » en haut), semaine (tableau, tout gris, rouge = problème), mois (chantiers + « −1 ») */
function nsIni(n){return '<span class="ns-ini">'+esc(window.PCEQ&&PCEQ.ini?PCEQ.ini(n):String(n||"?")[0])+"</span>"}
function nsNoms(Q){var n=Q.map(function(p){return p.n});return n.length>1?n.slice(0,-1).join(", ")+" et "+n[n.length-1]:n.join("")}
/* 11/12 Planning au nouveau style : ce qui n'était que dans la page d'avant de l'Équipe monte dans « À régler » :
   les demandes d'absence (Accepter / Refuser) et les changements pas encore envoyés (Publier et prévenir) */
function nsSemK(k){var x=dte(k),lun=plus(x,-((x.getDay()+6)%7)),K=[];for(var i=0;i<5;i++)K.push(iso(plus(lun,i)));return K}
function nsEqReg(k){var E=window.PCEQ,h="";if(!E)return "";
  (E.demandesAbs?E.demandesAbs():[]).forEach(function(a){var J=E.joursAbs?E.joursAbs(a):[];h+='<div class="ns-r ns-abs"><span class="ns-rd"></span><span class="ns-tx"><b>'+esc(a.qui+" · "+((E.ABS||{})[a.ty]||"Absence"))+"</b><small>"+esc((a.du===a.au?E.jourLong(a.du):"du "+E.jourLong(a.du)+" au "+E.jourLong(a.au))+" · "+J.length+" jour"+(J.length>1?"s":"")+(a.mo?" · « "+a.mo+" »":""))+'</small></span><button type="button" class="ns-bt ns-bt2" data-rfp="abn:'+esc(a.id)+'">Refuser</button><button type="button" class="ns-bt" data-rfp="abo:'+esc(a.id)+'">Accepter</button></div>'});
  var C=E.changes?E.changes(nsSemK(k)):[];if(C.length){var N={};C.forEach(function(x){N[x[1]]=1});N=Object.keys(N);
    h+='<div class="ns-r"><span class="ns-rd"></span><span class="ns-tx"><b>'+C.length+" changement"+(C.length>1?"s":"")+" pas encore envoyé"+(C.length>1?"s":"")+"</b><small>"+esc(N.join(", "))+(N.length>1?" ne les voient":" ne le voit")+' pas encore</small></span><button type="button" class="ns-bt" data-rfp="pub:'+k+'">Publier</button></div>'}
  return h}
/* la liste des personnes d'un jour : toucher quelqu'un = où il va ce jour-là */
function nsEqGens(k){var E=window.PCEQ;if(!E||!E.caseP){orig(true);return}
  var h=E.EQ.map(function(p){var v=E.get(k,p.n);return NSL.li({at:'data-eqp="'+esc(p.n)+'"',ic:NSIC.p,b:p.n,s:v?E.nomCase(v):"Libre ce jour-là"})});
  X.xopen(lab(k).replace(/^./,function(c){return c.toUpperCase()}),"Touchez quelqu’un pour le placer",nslZ(h),'<button class="btn" data-xclose style="width:100%">Fermer</button>',function(){
    $$("#x-in [data-eqp]").forEach(function(b){b.onclick=function(){E.caseP(b.dataset.eqp,k)}})})}
function nsEqCh(id,k){var E=window.PCEQ;if(E&&E.caseCh&&(X.CH||{})[id])E.caseCh(id,k);else orig(true)}
function nsEqCase(n,k){var E=window.PCEQ;if(E&&E.caseP)E.caseP(n,k);else orig(true)}
function nsEqJour(k){var E=window.PCEQ,C=X.CH||{},P=E.EQ.slice(),x=dte(k),reg="",h="";
  var lib=P.filter(function(p){return !E.get(k,p.n)}),cons=null;
  Object.keys(C).forEach(function(id){var c=C[id];if(cons||!c||c.st==="done")return;var b=E.besoin(id,k),q=E.qui(id,k).length;if(b>q)cons={id:id,n:c.n,m:b-q}});
  var CH=Object.keys(C).map(function(id){return C[id]}).filter(function(c){return c&&(E.qui(c.id,k).length||(c.st!=="done"&&E.besoin(c.id,k)>0))}).sort(function(a,b){return E.qui(b.id,k).length-E.qui(a.id,k).length});
  CH.forEach(function(c){var m=E.besoin(c.id,k)-E.qui(c.id,k).length;if(m>0)reg+='<div class="ns-r"><span class="ns-rd"></span><span class="ns-tx"><b>'+esc(eqCourt(c.n))+"</b><small>Il manque "+m+" personne"+(m>1?"s":"")+"</small></span>"+(lib.length?'<button type="button" class="ns-bt" data-rfp="pl:'+esc(lib[0].n)+":"+esc(c.id)+":"+k+'">Placer</button>':'<button type="button" class="ns-bt" data-rfp="cc:'+esc(c.id)+":"+k+'">Placer</button>')+"</div>"});
  P.forEach(function(p){var n=0;CH.forEach(function(c){if(E.get(k,p.n)===c.id)n++})});
  CH.forEach(function(c){var Q=E.qui(c.id,k),b=Math.max(E.besoin(c.id,k),Q.length),m=b-Q.length;
    h+='<div class="ns-r" data-rfp="'+(window.PCCH&&PCCH.gerer?"chp:"+k+":"+esc(c.id):"cc:"+esc(c.id)+":"+k)+'"><span class="ns-cv'+(m>0?" ns-rouge":"")+'"><b>'+Q.length+"/"+b+"</b><small>pers.</small></span>"+
      '<span class="ns-tx"><b>'+esc(eqCourt(c.n))+"</b><small>"+esc([c.v,E.heures?eqH(E.heures(c.id,k)):""].filter(Boolean).join(" · "))+"</small>"+(Q.length?"<small>"+esc(nsNoms(Q))+"</small>":"")+'</span><span class="ns-inis">'+Q.slice(0,3).map(function(p){return nsIni(p.n)}).join("")+"</span>"+NSCH+"</div>"});
  var A=P.filter(function(p){var v=E.get(k,p.n);return v&&!C[v]});
  if(A.length){var G={};A.forEach(function(p){var t=E.nomCase(E.get(k,p.n)).replace("Repos ou congé","Repos");(G[t]=G[t]||[]).push(p)});
    Object.keys(G).forEach(function(t){h+='<div class="ns-r ns-libre" data-rfp="pp:'+k+'"><span class="ns-cv"><b>'+G[t].length+'</b><small>pers.</small></span><span class="ns-tx"><b>'+esc(t)+"</b><small>"+esc(nsNoms(G[t]))+"</small></span>"+NSCH+"</div>"})}
  if(lib.length)h+='<div class="ns-r ns-libre" data-rfp="pp:'+k+'"><span class="ns-cv"><b>'+lib.length+'</b><small>pers.</small></span><span class="ns-tx"><b>Libre à placer</b><small>'+esc(nsNoms(lib))+"</small></span>"+NSCH+"</div>";
  if(!h)h='<div class="ns-r ns-libre" data-rfp="pp:'+k+'"><span class="ns-tx"><b>Rien de prévu</b><small>Personne n’est placé ce jour</small></span>'+NSCH+"</div>";
  reg=nsEqReg(k)+reg;
  return (reg?'<div class="ns-h">À régler · '+(reg.match(/ns-rd/g)||[]).length+'</div><div class="ns-grp ns-reg">'+reg+"</div>":"")+'<div class="ns-h ns-h1">'+esc(nsLab(k))+'</div><div class="ns-grp ns-main">'+h+"</div>"}
function nsEqSem(k){var E=window.PCEQ,C=X.CH||{},P=E.EQ.slice(),x=dte(k),lun=plus(x,-((x.getDay()+6)%7)),J=[],LT=["D","L","M","M","J","V","S"],h="";for(var i=0;i<7;i++)J.push(plus(lun,i));
  /* 12/12 Cyril « montre-moi » : sur téléphone, les noms de chantier dans les cases étaient illisibles (8 px) → initiales du chantier (comme le rond du Mois) + légende sous le tableau */
  var iniC=function(c){if(c.ini)return c.ini;var nm=c.court||eqCourt(c.n||""),W=nm.split(/\s+/).map(function(w){return w.replace(/^[^A-Za-zÀ-ÿ0-9]+/,"")}).filter(function(w){return /^[A-Za-zÀ-ÿ]/.test(w)&&!/^(et|de|du|des|la|le|les|d'|l'|mme|m\.?|mr|mlle)$/i.test(w)});return ((W[0]||"?")[0]+(W.length>1?W[W.length-1][0]:"")).toUpperCase()},VU={};
  /* 12/12 11h18 Cyril « j'aime pas les initiales » → retour au nom court du chantier (court0), plus grand maintenant que les cases sont plus hautes */
  var court=function(v){return court0(v)};
  var court0=function(v){if(!v)return "";if(v==="bureau")return "Bur.";if(v==="repos")return "Congé";var c=C[v];if(c){var n=eqCourt(c.n).replace(/^(SCI|SARL|SAS|EURL|Cabinet)\s+/i,"").split(/\s+/);return n[0].length>6?n[0].slice(0,5)+".":n.length>1&&n[0].length<4?n[0]+" "+n[1][0]+".":n[0]}return E.nomCase(v).slice(0,5)};
  h+='<div class="ns-qr ns-qh"><span class="ns-qn"></span>'+J.map(function(y){var kk=iso(y);return '<span class="ns-qd'+(kk===TOD()?" ns-auj":"")+'"><small>'+LT[y.getDay()]+"</small><b>"+y.getDate()+"</b></span>"}).join("")+"</div>";
  P.forEach(function(p){h+='<div class="ns-qr" data-rfp="cp:'+esc(p.n)+":"+k+'"><span class="ns-qn">'+esc(p.n)+"</span>"+J.map(function(y){var kk=iso(y),v=E.get(kk,p.n),cl=!v?"ns-ql":v==="repos"||E.ABS&&E.ABS[v]?"ns-qc":C[v]?"ns-qi":"ns-qb";
      return '<span class="ns-qd'+(kk===TOD()?" ns-tc":"")+'" data-rfp="cp:'+esc(p.n)+":"+kk+'"><i class="'+cl+'">'+esc(v?court(v):(y.getDay()%6?"Libre":""))+"</i></span>"}).join("")+"</div>"});
  h+='<div class="ns-qr ns-qm"><span class="ns-qn">Manque</span>'+J.map(function(y){var kk=iso(y),m=0;Object.keys(C).forEach(function(id){var c=C[id];if(c&&c.st!=="done"){var d0=E.besoin(id,kk)-E.qui(id,kk).length;if(d0>0)m+=d0}});return '<span class="ns-qd'+(kk===TOD()?" ns-tc":"")+'"><b>'+(m||"")+"</b></span>"}).join("")+"</div>";
  /* légende des initiales retirée (12/12 11h18) */
  var rg=nsEqReg(k),lu=nsSemK(k)[0],cp=E.copieDe&&E.copieDe(lu);
  /* 11/12 (Cyril : garder tout ce qui est branché) : les outils de la page d'Équipe d'avant, au nouveau style */
  var ou=(E.copierSem?(cp?'<button type="button" class="ns-bt ns-bt2" data-rfp="anc:'+k+'">Annuler la copie</button>':'<button type="button" class="ns-bt ns-bt2" data-rfp="cop:'+k+'">Copier la semaine d’avant</button>'):"")+(E.pGet?'<button type="button" class="ns-bt ns-bt2" data-rfp="sal:">Vue salarié</button>':"");
  return (rg?'<div class="ns-h">À régler · '+(rg.match(/ns-rd/g)||[]).length+'</div><div class="ns-grp ns-reg">'+rg+"</div>":"")+'<div class="ns-grp ns-main ns-eqs">'+h+"</div>"+(ou?'<div class="ns-eqo">'+ou+"</div>":"")}
/* « Ce que voit un salarié » : la semaine qu'il reçoit sur son téléphone (version publiée seulement, jamais le planning de toute l'équipe ni l'agenda perso de qui que ce soit) */
var NSQUI="";
function nsEqSal(){var E=window.PCEQ;if(!E||!E.pGet)return;if(!NSQUI||!E.EQ.some(function(p){return p.n===NSQUI}))NSQUI=(E.EQ[0]||{}).n||"";
  function corps(){var T=TOD(),J=[],x=auj(),C=X.CH||{};while(J.length<5){if(x.getDay()%6)J.push(iso(x));x=plus(x,1)}
    var h='<div class="ns-seg ns-seg2 nsf-qui">'+E.EQ.map(function(p){return '<button type="button" class="'+(p.n===NSQUI?"ns-on":"")+'" data-salq="'+esc(p.n)+'">'+esc(p.n)+"</button>"}).join("")+"</div>";
    h+='<div class="ns-grp nsf-l">'+J.map(function(k){var v=E.pGet(k,NSQUI),c=C[v],t=E.pTaches(k,NSQUI),y=dte(k),jt=k===T?"Auj.":k===iso(plus(auj(),1))?"Dem.":JL[y.getDay()].slice(0,3)+".",tm=esc(jt)+"<small>"+y.getDate()+"</small>";
      if(!c)return nsfR("",tm,v==="bureau"?"Au bureau":v==="repos"||(E.ABS||{})[v]?((E.ABS||{})[v]||"Repos"):"Rien de prévu pour l’instant",v?"":"Votre patron vous préviendra","","nsf-fixe");
      var avec=E.pQui(v,k).filter(function(p){return p.n!==NSQUI}).map(function(p){return p.n});
      return '<div class="ns-r nsf-fixe"><span class="ns-tm">'+tm+'</span><span class="ns-tx"><b>'+esc(c.n)+"</b><small>"+esc([c.v,E.heures?eqH(E.heures(v,k)):""].filter(Boolean).join(" · "))+"</small><small>"+esc((t.length?t.join(", "):"Voir avec le chef")+" · "+(avec.length?"avec "+avec.join(", "):"seul"))+"</small></span></div>"}).join("")+"</div>";
    var br=E.changes?E.changes(J).filter(function(z){return z[1]===NSQUI}).length:0;
    return '<div class="nsf">'+h+'<p class="agg-aide nsf-aide">C’est l’écran que reçoit '+esc(NSQUI)+" sur son téléphone : seulement ses jours"+(br?", et seulement ce qui est publié ("+br+" changement"+(br>1?"s":"")+" pas encore envoyé"+(br>1?"s":"")+")":"")+".</p></div>"}
  function lie(){$$("#x-in [data-salq]").forEach(function(b){b.onclick=function(){NSQUI=b.dataset.salq;var z=$("#x-in");if(z){z.innerHTML=corps();lie()}}})}
  X.xopen("Vue salarié","Sa semaine sur son téléphone",corps(),'<button class="btn" data-xclose style="width:100%">Fermer</button>',lie)}
function nsEqMois(k){var E=window.PCEQ,C=X.CH||{},g=vueMois(k),reg="";
  /* « −1 » rouge à droite du numéro quand il manque quelqu'un ce jour-là */
  g=g.replace(/data-rfp="mo:(\d{4}-\d\d-\d\d)"><span>(\d+)<\/span>/g,function(all,kk,n){var m=0;Object.keys(C).forEach(function(id){var c=C[id];if(c&&c.st!=="done"){var d0=E.besoin(id,kk)-E.qui(id,kk).length;if(d0>0)m+=d0}});
    return 'data-rfp="mo:'+kk+'"><span>'+n+(m&&kk>=TOD()?'<em class="ns-moins">−'+m+"</em>":"")+"</span>"});
  Object.keys(C).forEach(function(id){var c=C[id];if(!c||c.st==="done")return;var m=E.besoin(id,k)-E.qui(id,k).length;if(m>0)reg+='<div class="ns-r"><span class="ns-rd"></span><span class="ns-tx"><b>'+esc(eqCourt(c.n))+"</b><small>Il manque "+m+" personne"+(m>1?"s":"")+'</small></span><button type="button" class="ns-bt" data-rfp="cc:'+esc(id)+":"+k+'">Placer</button></div>'});
  reg=nsEqReg(k)+reg;
  /* 12/12 : « à régler » n'est plus répété ici (il est dans Équipe · jour) ; le « −1 » rouge des jours reste */
  return '<div class="ns-grp ns-mg">'+g+"</div>"}
function nsPlan(k){var h='<div class="rfx nsa nsp nsp-'+PT+'">'+nsPlTop(k),eq=PT==="equipe"&&window.PCEQ&&PCEQ.EQ&&PCEQ.EQ.length;
  if(PT==="jour"){h+=nsPMois(k)+nsBande(k)+nsPlJour(k)}
  else if(PT==="semaine"){h+=nsPMois(k)+nsPlSem(k)}
  else if(PT==="mois"){h+=nsPMois(k)+nsPlMois(k)}
  else if(PT==="carte"){h+=""}
  else if(PT==="equipe"){if(!eq)h+='<div class="ns-h ns-h1">Équipe</div><div class="ns-grp"><div class="ns-r" data-rfp="eqadd"><span class="ns-tx"><b>Votre équipe est vide</b><small>Touchez pour ajouter une personne ou un sous-traitant</small></span>'+NSCH+"</div></div>";
    else{var t=EQV==="semaine"?"Semaine "+semaineNo(dte(k)):EQV==="mois"?"Équipe":nsLab(k),fl=function(n,l){return EQV==="semaine"?'<button type="button" class="ns-fl" data-rfp="wk:'+n+'" aria-label="'+l+'">'+(n<0?"‹":"›")+"</button>":""};
      h+='<div class="ns-eqt"><b>'+fl(-7,"Semaine d’avant")+esc(t)+fl(7,"Semaine d’après")+"</b>"+nsSeg2([["jour","Jour"],["semaine","Semaine"],["mois","Mois"]],EQV,"ev:")+"</div>";
      h+=EQV==="semaine"?nsEqSem(k):EQV==="mois"?nsPMois(k)+nsEqMois(k):nsBande(k)+nsEqJour(k).replace('<div class="ns-h ns-h1">'+esc(nsLab(k))+"</div>",'<div class="ns-h ns-h1">'+esc(nsLab(k))+"</div>")}}
  return h+"</div>"}
/* rien sous la barre : d'abord on retire « Demain » / la liste du jour du Mois, puis la liste principale passe en pages ‹ 1 / 2 › */
function nsPlFit(){var a=$(".nsp",pl);if(!a||!a.offsetParent)return;var b=bas()-2;
  var m=$(".ns-mg .rfmg",a);if(m){var nbs=+m.dataset.n||5,o=$(".ns-opt",a);if(o)o.hidden=false;var top=m.getBoundingClientRect().top,wd=$(".rf-wd",m),hw=wd?wd.offsetHeight:0,oh=o?(function(){/* 12/12 Cyril « il y a de la place en dessous » : la hauteur VRAIE de la liste du jour (la boîte peut s'étirer jusqu'en bas) */var L=o.lastElementChild,F=o.firstElementChild;return L&&F?Math.ceil(L.getBoundingClientRect().bottom-F.getBoundingClientRect().top)+(parseFloat(getComputedStyle(o).marginTop)||0)+(parseFloat(getComputedStyle(F).marginTop)||0):o.offsetHeight})():0;
    var Q3=document.documentElement.classList.contains("ns-mq3")&&o&&o.getBoundingClientRect().left>=m.getBoundingClientRect().right-1;if(Q3)oh=0;/* maquette 3 iPad/PC : la liste du jour est à côté, le Mois descend jusqu'à la barre */
    var cell=Math.floor((b-top-hw-oh-16-4*nbs)/nbs);if(cell<52&&o&&!Q3){o.hidden=true;cell=Math.floor((b-top-hw-16-4*nbs)/nbs)}cell=Math.max(40,Math.min(Q3?118:110,cell));
    $$("button",m).forEach(function(x){x.style.height=cell+"px"});m.style.setProperty("--ch",cell+"px");var b0=$("button",m);if(b0)m.style.setProperty("--cw",b0.getBoundingClientRect().width+"px");
    /* maquette 3 : les semaines respirent (vide = plus basse, chargée = plus haute), le total ne change pas */
    if(document.documentElement.classList.contains("ns-mq3")){var BW=$$("button.rf-mb",m),Wt=[],sw=0;for(var w3=0;w3<nbs;w3++){var R7=BW.slice(w3*7,w3*7+7),wt=R7.some(function(x){return x.classList.contains("rf-2l")||x.querySelector(".rf-plus")})?1.3:R7.some(function(x){return x.querySelector(".rf-br")})?1:.72;Wt.push(wt);sw+=wt}var TT=cell*nbs;BW.forEach(function(x,i3){var hh=Math.max(Q3?(Wt[Math.floor(i3/7)]>1.2?116:Wt[Math.floor(i3/7)]>.9?96:52):40,Math.floor(TT*Wt[Math.floor(i3/7)]/sw));x.style.height=hh+"px";x.style.setProperty("--rh",hh+"px")})}
    /* maquette ?mq=1 : une semaine avec 2 chantiers le même jour prend un peu de la hauteur des autres semaines */
    var BT=$$("button.rf-mb",m),n2=0;for(var w=0;w<nbs;w++)if(BT[w*7]&&BT[w*7].classList.contains("rf-2l"))n2++;if(n2&&n2<nbs&&cell<110&&!document.documentElement.classList.contains("ns-mq3")&&!(document.documentElement.classList.contains("ns-mq2")&&cell>=70)){var H2=110,H1=Math.floor((cell*nbs-H2*n2)/(nbs-n2));if(H1<44){H1=44;H2=Math.floor((cell*nbs-H1*(nbs-n2))/n2)}if(H2>cell)BT.forEach(function(x,i){x.style.height=(BT[i-i%7].classList.contains("rf-2l")?H2:H1)+"px"})}}
  /* 12/12 Cyril « agrandis les cases, il y a de la place en dessous » : le tableau Équipe · semaine prend la hauteur libre jusqu'à la barre (cases jusqu'à 64 px) */
  var qs=$(".ns-eqs",a);if(qs){var QR=$$(":scope>.ns-qr:not(.ns-qh):not(.ns-qm)",qs);QR.forEach(function(r){r.style.minHeight=""});var eo=$(".ns-eqo",a),bot=(eo||qs).getBoundingClientRect().bottom,lib=b-6-bot;
    if(lib>4&&QR.length){var h0=QR[0].getBoundingClientRect().height,nh=Math.min(64,Math.floor(h0+lib/QR.length));qs.classList.toggle("ns-qbig",nh>=46);if(nh>h0)QR.forEach(function(r){r.style.minHeight=nh+"px"})}}
  var g=$(".ns-main",a);if(!g)return;var o2=$(".ns-opt",a);
  var R=$$(":scope>.ns-r,:scope>.ns-qr:not(.ns-qh)",g),pg=$(":scope>.ns-pg",g);R.forEach(function(r){r.hidden=false});if(pg)pg.remove();
  if(o2&&!m){o2.hidden=false;if(o2.getBoundingClientRect().bottom>b)o2.hidden=true}
  if(o2&&!o2.hidden&&o2.contains(g)&&g.getBoundingClientRect().bottom>b){o2.hidden=true;return}
  var dispo=Math.floor(b-g.getBoundingClientRect().top);if(g.getBoundingClientRect().bottom<=b||R.length<2)return;
  var rh=R[0].offsetHeight||58,par=Math.max(1,Math.floor((dispo-44)/rh)),np=Math.ceil(R.length/par),cle=PT+EQV;NSPP[cle]=Math.max(0,Math.min(np-1,NSPP[cle]||0));
  R.forEach(function(r,i){if(Math.floor(i/par)!==NSPP[cle])r.hidden=true});
  g.insertAdjacentHTML("beforeend",'<div class="ns-pg"><button type="button" data-rfp="pg:-1" aria-label="Page précédente"'+(NSPP[cle]?"":" disabled")+'>‹</button><span>'+(NSPP[cle]+1)+" / "+np+'</span><button type="button" data-rfp="pg:1" aria-label="Page suivante"'+(NSPP[cle]<np-1?"":" disabled")+">›</button></div>")}
function plan(){if(!vp||!tel())return;var k=psel(),NP=nsOn(),h=NP?nsPlan(k):tete(),c=$("#p-carte");root.classList.toggle("nsp-on",NP);
  if(c)c.classList.toggle("rfon",PT==="carte");
  if(NP);else if(PT==="jour")h+=ge()?vueJourGE(k):vueJour(k);else if(PT==="semaine")h+=vueSemaine(k);else if(PT==="mois")h+=vueMois(k);else if(PT==="equipe")h+=vueEquipe(k);
  if(pl._h!==h){pl._h=h;pl.innerHTML=h}
  var w=$(".rfwk",pl);if(w&&!w._fx){var i=[].indexOf.call(w.children,$(".rfd.rf-on",w));centre(w,i<0?XT:i);doigt(w)}
  if(PT==="carte"&&c){var fl=$("#flt",c),pm=$("#pcmap",c);if(fl&&pm&&pm.nextSibling!==fl)pm.parentNode.insertBefore(fl,pm.nextSibling);var s=$('[data-seg="carte"]');if(s&&s.getAttribute("aria-pressed")!=="true"&&s.getAttribute("aria-selected")!=="true"&&!c._vu){c._vu=1;s.click();setTimeout(function(){c.classList.add("rfon");dispatchEvent(new Event("resize"))},60)}carteH()}
  if(NP){nsPlFit();if(PT==="carte"&&c)carteH();return}ajusteP()}
/* rien ne dépasse : la carte prend la place qui reste ; le Jour retire d'abord les « Libre », puis « Demain » */
function bas(){var nb=nav.querySelector(".pil");return nb?nb.getBoundingClientRect().top-12:innerHeight-90}
function carteH(){var m=$("#p-carte.rfon #pcmap")||$("#p-carte.rfon .pcm");if(!m)return;var f=$("#p-carte.rfon #flt"),fh=f?f.offsetHeight+10:0,sib=0;
  $$("#p-carte.rfon>*").forEach(function(e){if(e!==m&&e!==f&&!m.contains(e)&&e.offsetParent)sib+=e.offsetHeight});
  var h=Math.max(260,Math.floor(bas()-m.getBoundingClientRect().top-fh-sib));if(Math.abs(m.offsetHeight-h)>2){m.style.height=h+"px";dispatchEvent(new Event("resize"))}}
function ajusteP(){var sm=$(".rfps",pl);if(sm){sm.classList.remove("rf-cpt");if(sm.getBoundingClientRect().bottom>bas())sm.classList.add("rf-cpt");
    if(sm.getBoundingClientRect().bottom>bas()){var R=$$(".rfrw",sm),a1=R[5],a2=R[6];if(a1&&a2&&$(".rfgap",a1)&&$(".rfgap",a2)){var t=$(".rf-tc",a1);t.innerHTML='<small>Sam–Dim</small><b style="font-size:15px">'+$("b",t).textContent+"–"+$("b",$(".rf-tc",a2)).textContent+"</b>";a2.parentNode.removeChild(a2)}}
    sm.classList.remove("rf-cpt2");if(sm.getBoundingClientRect().bottom>bas())sm.classList.add("rf-cpt2");
    /* 9/12 rien sous la barre (iPhone SE) : si le week-end est libre et ne tient plus, on ne garde que les jours utiles */
    if(sm.getBoundingClientRect().bottom>bas()){var Rw=$$(".rfrw",sm),dw=Rw[Rw.length-1];if(dw&&/Sam/.test($(".rf-tc",dw)?$(".rf-tc",dw).textContent:"")&&$(".rfgap",dw)&&!$(".rfcd",dw))dw.parentNode.removeChild(dw)}}
  var j=$(".rfpj",pl);if(j){var o=$$(".rfopt.rf-xj",j).reverse().concat($$(".rfopt:not(.rf-xj)",j));while(j.getBoundingClientRect().bottom>bas()&&o.length){var x=o.shift();x.parentNode.removeChild(x)}}
  var g=$(".rfge",pl);if(g){g.style.height="";var h=Math.floor(bas()-g.getBoundingClientRect().top);var n=Math.ceil(($$(".rftl",g).length+($(".rftl.rf-dk",g)?1:0))/2);
    g.style.gridTemplateRows=($(".rftl.rf-dk",g)?"minmax(96px,.75fr) ":"")+"repeat("+Math.max(1,n-($(".rftl.rf-dk",g)?1:0))+",1fr) 48px";g.style.height=Math.max(300,h)+"px";/* 7/12 : la page ne défile jamais (iPhone SE, petit écran) */var dp=document.scrollingElement.scrollHeight-innerHeight;if(dp>0)g.style.height=Math.max(220,Math.max(300,h)-dp)+"px"}
  var q=$(".rfeq",pl);if(q){q.classList.remove("rf-cpt","rf-cpt2","rf-cpt3");q.style.height="";var hb=Math.floor(bas()-q.getBoundingClientRect().top);q.style.height=Math.max(200,hb)+"px";
    var dp=document.scrollingElement.scrollHeight-innerHeight;if(dp>0)q.style.height=Math.max(200,hb-dp)+"px";
    var dd=$(".rfeq-d",q)||q,deb=function(){return dd.scrollHeight>dd.clientHeight+1||$$(".rftl",q).some(function(t){return t.scrollHeight>t.clientHeight+1})};q.classList.remove("rf-dfl");if(deb())q.classList.add("rf-cpt");if(deb())q.classList.add("rf-cpt2");if(deb())q.classList.add("rf-cpt3");if(deb()&&!$(".rf-pgr:not([hidden])",q))q.classList.add("rf-dfl")}
  var eg=$(".rfeg",pl);if(eg){eg.style.height="";eg.style.height=Math.max(260,Math.floor(bas()-eg.getBoundingClientRect().top))+"px"}
  var m=$(".rfpm .rfmg",pl);if(m){var top=m.getBoundingClientRect().top,cards=$(".rfpm>div:last-child:not(.rfmg)",pl),ch=cards?cards.offsetHeight+10:0,nbs=+m.dataset.n||5;
    var cell=Math.max(40,Math.min(200,Math.floor((bas()-top-ch-24-4*nbs)/nbs)));$$("button",m).forEach(function(b){b.style.height=cell+"px"});
    /* 8/12 : la page ne défile jamais (iPhone SE : 4 px de trop) */var dpm=document.scrollingElement.scrollHeight-innerHeight;if(dpm>0){cell=Math.max(34,cell-Math.ceil(dpm/nbs));$$("button",m).forEach(function(b){b.style.height=cell+"px"})}
    /* 8/12 Cyril « autant de place partout » : chiffre, rond du client et nom grandissent avec la case (rf.css --ch) */
    m.style.setProperty("--ch",cell+"px");var b0=$("button",m);if(b0)m.style.setProperty("--cw",b0.getBoundingClientRect().width+"px");m.classList.toggle("rf-big",cell>=88)}}
pl.addEventListener("click",function(e){var a=e.target.closest("[data-rfp]");if(!a)return;var v=a.dataset.rfp;
  if(v.indexOf("t:")===0){PT=v.slice(2);lsS("pc-rf-pl",PT);var s=$('[data-seg="'+PT+'"]');if(PT==="carte"&&s)s.click();pl._h="";plan();return}
  if(v.indexOf("nm:")===0){PSEL=v.slice(3);if(PSEL.slice(0,7)===TOD().slice(0,7))PSEL=TOD();pl._h="";plan();return}
  if(v.indexOf("wk:")===0){PSEL=iso(plus(dte(psel()),+v.slice(3)));pl._h="";plan();return}
  if(v.indexOf("ev:")===0){EQV=v.slice(3);lsS("pc-rf-eqv",EQV);pl._h="";plan();return}
  if(v.indexOf("pg:")===0){var cl=PT+EQV;NSPP[cl]=(NSPP[cl]||0)+(+v.slice(3));nsPlFit();return}
  if(v.indexOf("pd:")===0){var t=auj(),i=+v.slice(3);PSEL=iso(plus(t,i-XT));pl._h="";plan();return}
  if(v.indexOf("jr:")===0){PSEL=v.slice(3);PT="jour";lsS("pc-rf-pl",PT);pl._h="";plan();return}
  if(v.indexOf("chp:")===0){var q2=v.split(":"),kj=q2[1],ids=q2[2]?[q2[2]]:chIds(kj),deJ=PT!=="jour";
    var opt=function(keep){return {keep:keep,k:kj,equipe:PT==="equipe"?function(){if(nsOn()&&ids.length===1)nsEqCh(ids[0],kj);else orig(true)}:null,jourLab:deJ&&PT!=="equipe"?lab(kj):"",jour:deJ&&PT!=="equipe"?function(){PSEL=kj;PT="jour";lsS("pc-rf-pl",PT);pl._h="";plan()}:null,apres:function(){pl._h="";plan()}}};
    if(ids.length===1){PCCH.gerer(ids[0],opt(false));return}
    X.xopen(lab(kj),"Quel chantier ?",nsOn()?nslZ(ids.map(function(id){var c=X.CH[id];return NSL.li({at:'data-rfch="'+esc(id)+'"',ic:NSIC.ch,b:c.n,s:[c.v,c.t].filter(Boolean).join(" · ")})})):'<div class="chag-pp agg">'+ids.map(function(id){var c=X.CH[id];return '<button type="button" class="rfcd" data-rfch="'+esc(id)+'"><span class="rf-x"><b>'+esc(c.n)+"</b><small>"+esc([c.v,c.t].filter(Boolean).join(" · "))+'</small></span><span class="rf-rb">'+I.chd+"</span></button>"}).join("")+"</div>",'<button class="btn" data-xclose style="width:100%">Fermer</button>',function(){
      $$("#x-in [data-rfch]").forEach(function(b){b.onclick=function(){PCCH.gerer(b.dataset.rfch,opt(true))}})});return}
  if(v.indexOf("mo:")===0){PSEL=v.slice(3);pl._h="";plan();jourFen(PSEL);return}
  if(v.indexOf("ya:")===0){if(window.PCGPS)PCGPS.ouvrir(v.slice(3));return}
  if(v==="mic"){var m=$("#speak");if(m)m.click();return}
  if(v==="add"&&PT==="equipe"||v==="eqadd"){eqAjout(psel());return}
  if(v==="add"){var b=$("#ev-add");if(b)b.click();return}
  if(v.indexOf("pl:")===0){var q=v.split(":");if(window.PCEQ){PCEQ.set(q[3],q[1],q[2]);if(X.toast)X.toast(q[1]+" placé",((X.CH||{})[q[2]]||{}).n||"");pl._h="";plan()}return}
  if(v.indexOf("cc:")===0){var q3=v.split(":");nsEqCh(q3[1],q3[2]);return}
  if(v.indexOf("cp:")===0){var q4=v.slice(3),i4=q4.lastIndexOf(":");nsEqCase(q4.slice(0,i4),q4.slice(i4+1));return}
  if(v.indexOf("pp:")===0){nsEqGens(v.slice(3));return}
  if(v.indexOf("cop:")===0){if(window.PCEQ&&PCEQ.copierSem&&PCEQ.copierSem(nsSemK(v.slice(4)))){pl._h="";plan();if(X.toast)X.toast("Semaine d’avant copiée","Rien n’est envoyé tant que vous n’avez pas publié.")}return}
  if(v.indexOf("anc:")===0){if(window.PCEQ&&PCEQ.annulerCopie){PCEQ.annulerCopie();pl._h="";plan();if(X.toast)X.toast("Copie annulée","La semaine est revenue comme avant.")}return}
  if(v==="sal:"){nsEqSal();return}
  if(v.indexOf("abo:")===0||v.indexOf("abn:")===0){var ok=v.indexOf("abo:")===0,ab=window.PCEQ&&PCEQ.repondreAbs?PCEQ.repondreAbs(v.slice(4),ok):null;pl._h="";plan();if(ab&&X.toast)X.toast(ok?"Absence acceptée":"Absence refusée",ok?ab.qui+" le voit sur son téléphone.":ab.qui+" est prévenu.");return}
  if(v.indexOf("pub:")===0){if(window.PCEQ&&PCEQ.publier){var N=PCEQ.publier(nsSemK(v.slice(4)));pl._h="";plan();if(X.toast)X.toast("Planning publié","Prévenu"+(N.length>1?"s":"")+" : "+N.join(", "))}return}
  if(v==="orig"){orig(true);return}});
/* 11/12 (Cyril : garder le glisser de la page d'Équipe d'avant) : sur iPad / PC, dans le tableau Semaine de l'Équipe,
   on attrape une case (une personne, un jour) et on la lâche sur un autre jour ou une autre personne. Refus si la personne visée est absente.
   Souris : tout de suite ; doigt : appui long 400 ms. « Annuler » dans le message juste après. Rien n'est envoyé avant « Publier ». */
(function(){var G=null;
 function grand(){return innerWidth>=700}
 function cel(x,y){var el=d.elementFromPoint(x,y);return el&&el.closest&&el.closest("#rfpl .ns-eqs .ns-qd[data-rfp^='cp:']")}
 function lit(c){var v=c.dataset.rfp.slice(3),i=v.lastIndexOf(":");return {n:v.slice(0,i),k:v.slice(i+1)}}
 function fin(){if(!G)return;clearTimeout(G.t);if(G.gh)G.gh.remove();$$("#rfpl .ns-qd.nsg-v,#rfpl .ns-qd.nsg-s").forEach(function(z){z.classList.remove("nsg-v","nsg-s")});G=null}
 pl.addEventListener("pointerdown",function(e){fin();if(!grand()||PT!=="equipe"||EQV!=="semaine"||!window.PCEQ)return;var c=e.target.closest&&e.target.closest(".ns-eqs .ns-qd[data-rfp^='cp:']");if(!c)return;
   var a=lit(c),v=PCEQ.get(a.k,a.n);if(!v)return;G={c:c,a:a,v:v,x:e.clientX,y:e.clientY,on:false,id:e.pointerId,mouse:e.pointerType==="mouse"};
   if(!G.mouse)G.t=setTimeout(function(){if(G)dep(e.clientX,e.clientY)},400)});
 function dep(x,y){G.on=true;G.c.classList.add("nsg-s");var i=G.c.querySelector("i"),g=d.createElement("div");g.className="nsg-gh";g.textContent=i?i.textContent:"";d.body.appendChild(g);G.gh=g;bouge(x,y);if(navigator.vibrate)navigator.vibrate(8)}
 function bouge(x,y){if(G.gh){G.gh.style.left=x+"px";G.gh.style.top=y+"px"}$$("#rfpl .ns-qd.nsg-v").forEach(function(z){z.classList.remove("nsg-v")});var t=cel(x,y);if(t&&t!==G.c)t.classList.add("nsg-v")}
 addEventListener("pointermove",function(e){if(!G)return;var dx=e.clientX-G.x,dy=e.clientY-G.y;if(!G.on){if(G.mouse&&dx*dx+dy*dy>36)dep(e.clientX,e.clientY);else if(!G.mouse&&dx*dx+dy*dy>100){fin();return}else return}e.preventDefault();bouge(e.clientX,e.clientY)},{passive:false});
 addEventListener("pointerup",function(e){if(!G)return;if(!G.on){fin();return}var t=cel(e.clientX,e.clientY),A=G.a,v=G.v;fin();pl._nsgClic=Date.now();if(!t)return;var B=lit(t);if(B.n===A.n&&B.k===A.k)return;
   var E=PCEQ,vb=E.get(B.k,B.n)||"";if(vb==="repos"||(E.ABS||{})[vb]){if(X.toast)X.toast(B.n+" est absent ce jour-là","Rien n’a bougé.");return}
   var av={a:E.get(A.k,A.n)||"",b:vb};E.set(B.k,B.n,v);if(B.n!==A.n||B.k!==A.k)E.set(A.k,A.n,B.n===A.n?vb:"");pl._h="";plan();
   if(X.toast)X.toast(B.n+" : "+E.nomCase(v),E.jourLong(B.k)+" · Touchez ici pour annuler",function(){E.set(B.k,B.n,av.b);E.set(A.k,A.n,av.a);pl._h="";plan()})});
 addEventListener("pointercancel",fin);
 pl.addEventListener("click",function(e){if(pl._nsgClic&&Date.now()-pl._nsgClic<400){e.stopPropagation();e.preventDefault()}},true);
 pl.addEventListener("contextmenu",function(e){if(G&&G.on)e.preventDefault()})})();
/* 8/12 Cyril « d'accord » : sur iPad et PC, on GLISSE un jour du chantier dans le Mois pour le déplacer (comme les grandes applis).
   Prendre le 1er jour = tout le chantier bouge ; prendre un jour du milieu = ce jour et la suite bougent. Aperçu avant de lâcher, « Annuler » après.
   Un simple appui reste un appui (choisir le jour). Sur téléphone : la fenêtre du chantier (le glisser s'y déclencherait par erreur). */
(function(){var G=null;
 function cell(x,y){var el=d.elementFromPoint(x,y);return el&&el.closest&&el.closest("#rfpl .rfmg [data-rfp^='mo:']")}
 /* la bulle reste dans l'écran (téléphone) */function pos(t,e){t.style.left="0px";var w=t.offsetWidth,x=Math.max(8-14,Math.min(e.clientX,innerWidth-w-14-8));t.style.left=x+"px";t.style.top=e.clientY+"px"}
 function nettoie(){$$("#rfpl .rfmg .rf-gl,#rfpl .rfmg .rf-gs,#rfpl .rfmg .rf-gx").forEach(function(b){b.classList.remove("rf-gl","rf-gs","rf-gx")});var t=$("#rf-glt");if(t)t.remove()}
 function ouvDiff(a,b){if(!window.PCCH||!PCCH.ouvPlus)return 0;var n=0,x=a;if(b>a){while(x<b&&n<400){x=PCCH.ouvPlus(x,1);n++}if(x>b)n--}else{while(x>b&&n>-400){x=PCCH.ouvPlus(x,-1);n--}}return n}
 pl.addEventListener("pointerdown",function(e){if(PT!=="mois"||!window.PCCH||!PCCH.glisse)return;if(G&&G.t)clearTimeout(G.t);G=null;var b=e.target.closest&&e.target.closest(".rfmg [data-rfp^='mo:']");if(!b)return;
   var k=b.dataset.rfp.slice(3),br=e.target.closest(".rf-br"),ids=br?[br.dataset.ch]:chIds(k);if(!ids.length)return;
   var J=PCCH.jours?PCCH.jours(ids[0]):[],Jf=J.filter(function(x){return x>=TOD()}),bout;
   if(br){/* la barre : son bout = allonger / raccourcir ; ailleurs = tout le chantier (à venir) bouge */
     bout=!!e.target.closest(".rf-br-h");if(!Jf.length)return;if(!bout)k=Jf[0];else k=J[J.length-1]}
   else{if(k<TOD())return;bout=Jf.length>1&&k===J[J.length-1]}
   G={id:ids[0],k:k,k0:b.dataset.rfp.slice(3),x:e.clientX,y:e.clientY,on:false,n:0,pid:e.pointerId,b:b,bout:bout,Jf:Jf,k2:k};
   /* 8/12 Cyril : aussi sur téléphone, avec un APPUI LONG (½ s, petite vibration) pour ne rien déplacer par erreur ; un appui court reste un appui */
   if(!ge()||e.pointerType==="touch"){var g0=G;g0.lp=1;g0.t=setTimeout(function(){if(G!==g0)return;g0.lp=0;g0.arme=1;b.classList.add("rf-pris");if(navigator.vibrate)navigator.vibrate(12)},450)}});
 pl.addEventListener("pointermove",function(e){if(!G)return;if(G.lp){if(Math.abs(e.clientX-G.x)+Math.abs(e.clientY-G.y)>=10){clearTimeout(G.t);G=null}return}if(!G.on){if(!G.arme&&Math.abs(e.clientX-G.x)+Math.abs(e.clientY-G.y)<10)return;G.on=true;try{pl.setPointerCapture(G.pid)}catch(_){}
    var t=d.createElement("div");t.id="rf-glt";t.className="rf-glt";d.body.appendChild(t);if(navigator.vibrate)navigator.vibrate(8)}
   e.preventDefault();var c=cell(e.clientX,e.clientY),t=$("#rf-glt"),k2=c?c.dataset.rfp.slice(3):G.k0,n=ouvDiff(G.bout?G.k:G.k0,k2);G.n=n;
   if(G.bout){$$("#rfpl .rfmg .rf-gl,#rfpl .rfmg .rf-gs,#rfpl .rfmg .rf-gx").forEach(function(x){x.classList.remove("rf-gl","rf-gs","rf-gx")});
     var f0=G.Jf[0],fin=k2<f0?f0:k2;G.k2=fin;var plus2=0,moins=0;
     if(fin>G.k){var x=PCCH.ouvPlus(G.k,1);while(x<=fin){var y=$('#rfpl .rfmg [data-rfp="mo:'+x+'"]');if(y)y.classList.add("rf-gl");plus2++;x=PCCH.ouvPlus(x,1)}}
     else G.Jf.forEach(function(x){if(x>fin){moins++;var y=$('#rfpl .rfmg [data-rfp="mo:'+x+'"]');if(y)y.classList.add("rf-gx")}});
     if(t){var c1=(X.CH||{})[G.id]||{};t.innerHTML="<b>"+esc(c1.n||"")+"</b><small>"+(plus2?"Fin "+esc(lab(fin))+" · +"+plus2+" jour"+(plus2>1?"s":""):moins?"Fin "+esc(lab(fin))+" · "+moins+" jour"+(moins>1?"s":"")+" en moins":"Tirez pour allonger ou raccourcir")+"</small>";pos(t,e)}
     return}
   $$("#rfpl .rfmg .rf-gl,#rfpl .rfmg .rf-gs").forEach(function(x){x.classList.remove("rf-gl","rf-gs")});
   var P=n?PCCH.apercu(G.id,G.k,n):[],ok=P.length&&P[0]>=TOD();
   if(n&&ok)P.forEach(function(k){var x=$('#rfpl .rfmg [data-rfp="mo:'+k+'"]');if(x)x.classList.add("rf-gl")});
   var s=$('#rfpl .rfmg [data-rfp="mo:'+G.k+'"]');if(s)s.classList.add("rf-gs");
   if(t){var c0=(X.CH||{})[G.id]||{};
     t.innerHTML="<b>"+esc(c0.n||"")+"</b><small>"+(!n?"Lâchez sur un autre jour":!ok?"Pas avant aujourd’hui":(n>0?"+":"−")+Math.abs(n)+" jour"+(Math.abs(n)>1?"s":"")+" · "+esc(lab(P[0]))+(P.length>1?" → "+esc(lab(P[P.length-1])):""))+"</small>";pos(t,e)}},{passive:false});
 function fin(e,annule){if(!G)return;var g=G;G=null;clearTimeout(g.t);if(g.b)g.b.classList.remove("rf-pris");nettoie();if(!g.on){if(g.arme)pl.addEventListener("click",function st(ev){ev.stopPropagation();ev.preventDefault();pl.removeEventListener("click",st,true)},true);return}
   /* le clic qui suit le glisser ne doit pas choisir le jour */
   pl.addEventListener("click",function stop(ev){ev.stopPropagation();ev.preventDefault();pl.removeEventListener("click",stop,true)},true);setTimeout(function(){pl._h="";plan()},400);
   if(annule)return;if(g.bout){if(g.k2!==g.k)PCCH.bout(g.id,g.k2,{apres:function(){pl._h="";plan()}});return}
   if(!g.n)return;PCCH.glisse(g.id,g.k,g.n,{apres:function(){pl._h="";plan()}})}
 pl.addEventListener("pointerup",function(e){fin(e,false)});pl.addEventListener("pointercancel",function(e){fin(e,true)});
 addEventListener("keydown",function(e){if(e.key==="Escape"&&G){G.n=0;fin(e,true)}})})();
/* la vue complète de l'Équipe (placer, publier, absences…) reste celle de l'Espace : on y va, « Retour » revient */
function orig(o){PLORIG=!!o;var s=$('[data-seg="equipe"]');if(o&&s)s.click();var r=$("#rfplr");
  if(o&&!r){r=d.createElement("button");r.id="rfplr";r.type="button";r.className="rfx";r.textContent="‹ Retour";r.style.cssText="position:fixed;left:12px;top:calc(max(env(safe-area-inset-top),12px) + 4px);z-index:59;background:var(--rf-blk);color:#fff;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:600";
    r.addEventListener("click",function(){orig(false)});d.body.appendChild(r)}
  if(r)r.hidden=!o;page()}
function rafraichir(){if(tel()&&courant()==="planning"&&!PLORIG){pl._h="";plan()}}
if(window.PCEQ&&PCEQ.ecoute)try{PCEQ.ecoute(rafraichir)}catch(e){}
addEventListener("resize",function(){if(tel()&&courant()==="planning"){if(nsOn())nsPlFit();else ajusteP()}});
setInterval(rafraichir,60000);
addEventListener("storage",rafraichir);
/* 4/12 14h36 : trois choix Jour → Nuit → Inversé → Jour (le bouton de Tout l'Espace), retenu sur l'appareil (pc-rf-inv) */
function INV(){return root.classList.contains("rf-inv")}
function poseInv(on){root.classList.toggle("rf-inv",!!on);try{on?localStorage.setItem("pc-rf-inv","1"):localStorage.removeItem("pc-rf-inv")}catch(e){}}
try{if(localStorage.getItem("pc-rf-inv")==="1"&&root.getAttribute("data-theme")==="dark")root.classList.add("rf-inv")}catch(e){}
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-f2th]");if(!b||!tel()||!root.classList.contains("rfpg-on"))return;
  /* on laisse faire le bouton d'origine (il bascule le thème et redessine Tout l'Espace) ; pour Nuit → Inversé on le fait basculer d'abord, il revient donc en nuit */
  var nuit=root.getAttribute("data-theme")==="dark";
  if(nuit&&!INV()){poseInv(true);window.pcTheme&&pcTheme()}else poseInv(false)},true);
/* le thème change : on redessine (le bouton lune/soleil de Tout l'Espace) */
new MutationObserver(function(){if(pan&&pan.classList.contains("rfm")&&!pan.hidden)mosaique();rafraichir()}).observe(root,{attributes:true,attributeFilter:["data-theme"]});

/* ================= les autres pages, même style (préparé le 4/12, à montrer à Cyril) =================
   Le haut de chaque page devient le bloc noir du Planning (titre, sous-titre, micro si recherche, rond « + » blanc,
   onglets en pastilles). Les onglets, le « + », le mois des dépenses et la recherche sont les VRAIS boutons de la page
   (on les touche pour vous) : rien n'est refait à côté, les listes restent celles de l'Espace, habillées en cartes. */
/* Cyril 4/12 10h35 : « le bloc noir doit montrer le principal, c'est la marque de fabrique de l'Espace » → comme l'Accueil (le rdv en cours),
   chaque page met dans son bloc noir LA chose qui compte (vraies données de la page), le reste dessous */
function cache(e){if(e&&!e.classList.contains("rf-cache"))e.classList.add("rf-cache")}
function px(e,k){if(e)e.dataset.rfpx=k;return e?"px:"+k:""}
function heroH(o){if(!o)return "";
  return '<div class="rfhero'+(o.go?" rf-hgo":"")+'"'+(o.go?' data-rfg="'+esc(o.go)+'" role="button" tabindex="0"':"")+'>'+(o.wk?'<div class="rf-agb">'+o.wk+'</div>':"")+(o.k?'<small class="rfh-k'+(o.mo?" rf-hmo":"")+'">'+(o.mo?'<span role="button" data-pk class="rf-mof" data-rfg="'+o.mo[0]+'" aria-label="Mois d’avant">‹</span>':"")+esc(o.k)+(o.mo?'<span role="button" data-pk class="rf-mof" data-rfg="'+o.mo[1]+'" aria-label="Mois d’après">›</span>':"")+"</small>":"")+
   '<div class="rf-r"><div style="flex:1;min-width:0"><div class="rfh-n'+(o.mot?" rfh-mot":"")+'">'+esc(o.n)+(o.u?"<em>"+esc(o.u)+"</em>":"")+"</div>"+(o.s?'<div class="rf-s">'+esc(o.s)+"</div>":"")+"</div>"+
   (o.go?'<span class="rf-go" aria-hidden="true">'+(o.ic||I.chd)+"</span>":"")+"</div>"+
   (o.chart?'<div class="rfg-w">'+o.chart+'</div>':"")+
   (o.bar!=null?'<div class="rfbar rf-bw"><i style="width:'+Math.max(2,Math.min(100,o.bar))+'%"></i></div>':"")+
   (o.more?'<div class="rfmore"><span>'+esc(o.more)+"</span></div>":"")+"</div>"}
function heroDevis(V){var c=$(".cf-hero",V);if(!c)return heroDevisVrai(V);cache(c);var b=$("b",c),em=b&&$("em",b),bt=$("button",c);
  return {k:txt($("small",c)),n:b?txt(b).replace(em?txt(em):"","").trim():"",u:em?txt(em):"",s:txt($(":scope>span",c)),go:px(bt,"hdv"),more:bt?txt(bt):""}}
/* compte connecté (vrai.js) : pas de .cf-hero ; l'essentiel = le total de l'onglet choisi + le nombre (Cyril 4/12 17h50 « le bloc n'a rien à voir ») */
function heroDevisVrai(V){var vd=$("#vd",V);if(!vd||!$(".dvw-lw",vd))return null;var t=$(".dvw-t[aria-selected=true]",vd),lab=t?txt($("b:not(.tm-n)",t)||t).replace(/\s*\d+$/,""):"";
  var R=$$(".dvw-l [data-vdoc],.dvw-l .dvw-r,.dvw-l .cf-li",vd),tot=0,n=0;R.forEach(function(r){var m=txt($(".fvr-m b",r)||r).match(/* 11/12 fil Devis : le montant de la ligne seulement (avant : « …11/12 » + « 4 820,00 » lus ensemble = 124 820 €) *//(\d[\d\s\u202f\u00a0]*,\d{2})\s*€/);if(m){tot+=parseFloat(m[1].replace(/[\s\u202f\u00a0]/g,"").replace(",","."));n++}});
  var pd=$$(".vcard[data-vc]",vd).length;
  if(!n&&!pd)return {k:lab||"Devis",n:"Rien pour l’instant",mot:1,s:"Touchez + pour créer un devis"};
  return {k:(lab||"Devis")+(n?" · "+n+" devis":""),n:n?tot.toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €":(pd+" pré‑devis"),u:n?"HT":"",mot:!n,s:pd?pd+" pré‑devis en cours":""}}
/* Factures du compte connecté (vrai.js #vfa) : l'essentiel vient des vraies factures, jamais de l'exemple (Cyril 4/12 19h06 « Facture ne va pas du tout ») */
function heroFacturesVrai(V){var z=$("#vfa",V);if(!z)return null;var t=$(".dvw-t[aria-selected=true]",z),lab=t?txt($("b",t)):"Factures";
  var tot=$(".fvr-tot b",z),vst=$(".vst",z),n=$$(".dvw-l>:not(.fvr-tot):not(.vst)",z).length;if(vst)cache(vst);
  if(tot)return {k:lab+" · "+n+" facture"+(n>1?"s":""),n:txt(tot).replace(/\s*HT$/,""),u:"HT"};
  return {k:lab,n:/^Pas encore/.test(txt(vst))?"Aucune facture":txt(vst).replace(/\.$/,""),mot:1,s:/^Pas encore/.test(txt(vst))?"Elles se créent depuis la fiche d’une demande, ou toutes seules quand le client signe.":""}}
/* Pré-devis : l'essentiel = combien attendent dans l'onglet choisi (4/12 19h05) */
function heroPredevis(V){var z=$("#vpd",V);if(!z)return null;var t=$(".pdv-pills [aria-pressed=true]",z),lab=t?txt(t):"À valider",n=$$(".vcard[data-vc]",z).length,vst=$(".vst",z);
  [$(".opt-tag",z),$(".pdv-et",z),vst].forEach(cache);
  return n?{k:lab,n:n+" pré‑devis",mot:1,s:"Préparés par Cliky, vérifiés par vous"}:{k:lab,n:"Rien pour l’instant",mot:1,s:vst?txt(vst):"Préparés par Cliky, vérifiés par vous"}}
function heroFactures(V){var hv=heroFacturesVrai(V);if(hv)return hv;var g=$(".fvw-gt",V),li=g&&g.nextElementSibling;if(!li||!li.matches(".cf-li"))return null;
  var r=$(".pcm-li",li),gl=txt($("b",g)).replace(/\s*\d+$/,"");
  return {k:gl,n:txt($(".cf-m b",li)),s:txt($(".tx b",li))+" · "+txt($(".tx small",li)).split(" · ")[0],go:px(li,"hfa"),more:r?txt(r):"",ic:I.env}}
function heroChantiers(V){var t=$(".chw-tete",V);if(t)return heroFiche(V,t);var k=$(".kpis",V);if(!k)return null;var K=$$(".kpi",k).map(function(x){return [txt($("small",x)),txt($("b",x))]});
  cache(k);var sh=k.previousElementSibling;if(sh&&sh.matches(".sec-h"))cache(sh);var m=$("#ch-map",V),av=parseInt((K[1]||[])[1])||0;
  return {k:(K[3]||[])[0],n:(K[3]||[])[1],s:(K[0]?K[0][1]+" "+K[0][0].toLowerCase():"")+(K[2]?" · signé "+K[2][1]:""),bar:av,more:"Avancement moyen "+((K[1]||[])[1]||"0 %"),go:px(m,"hmap"),ic:I.nav}}
/* la fiche d'un chantier : le client et où il en est dans le bloc noir (comme l'Accueil), les tuiles dessous */
var HFIN={}; /* 5/12 : dans une sous-page (Documents…) le montant n'est pas affiché : on reprend celui de la fiche (plus de « Encaissé » tout seul) */
function heroFiche(V,t){var o=heroFiche0(V,t);if(!o)return o;var rg=$(".rf-rg",V);if(rg&&rg.innerHTML){o.chart=rg.innerHTML;o.bar=null;o.more="";if(!o.go)o.go=px($('[data-rfr="cout"]',V),"hcout")} /* 7/12 Cyril : chaque bloc noir qui s'ouvre a son rond « › » */ /* 5/12 : rentabilité = graphique à la place de l'avancement */if(o.n){HFIN[o.titre]={k:o.k,n:o.n,u:o.u,s:o.s}}else if(HFIN[o.titre]){var h=HFIN[o.titre];o.k=h.k;o.n=h.n;o.u=h.u;o.s=h.s}else{o.k="";o.s=""}var ag=$(".chag-hero",V);if(ag){o.k=ag.dataset.k;o.n=ag.dataset.n;o.u="";o.s=ag.dataset.s;o.bar=null;o.more="";o.chart=null;o.go=px($("#ch-agdates",V),"hdates");o.ens="";var mo=$(".chag-mo",V);if(mo&&ag.dataset.mo){o.k=mo.dataset.mois+" · dates du chantier";o.mo=[px($("[data-rfpx=agmo-1]",V),"agmo-1"),px($("[data-rfpx=agmo1]",V),"agmo1")]}var bd=$(".chag-band",V);o.wk=bd?bd.innerHTML:"";if(bd&&bd.dataset.sem)o.k=bd.dataset.sem+" · "+o.k.replace("Dates du chantier","dates du chantier")}var sh=$(".ch-hero",V);if(sh&&!ag){var D=sh.dataset;o.k=D.k||"";o.n=D.n||"";o.u=D.u||"";o.s=D.s||"";o.mot=!!D.mot;o.bar=D.bar!=null&&D.bar!==""?+D.bar:null;o.more=D.more||"";o.chart=D.chart&&rg&&rg.innerHTML?rg.innerHTML:null; /* 9/12 Finances : texte de la page + barre consommables/outils/frais */o.ens="";o.em="";
  o.go=D.go?px($(D.go,V),"hsous"):"";if(D.cache)$$(D.cache,V).forEach(cache)} /* 7/12 Cyril : bloc noir = l'essentiel de SA page (chantiers.js heroSous) */
 return o}
function heroFiche0(V,t){cache(t);var av=$(".chw-av",V),fin=$('[data-epk="fin"]',V),nx=$(".chw-nx",V);[av,fin,nx].forEach(cache);/* 7/12 23h59 Cyril : sur téléphone la Conversation prend toute la ligne (pas de doublon avec Planning) */var cv=$(".chw-G.chw-cv",V);if(cv)cv.classList.toggle('rf-cvl',innerWidth<700&&!!(nx&&nx.closest('.chw-g')))
  var ring=av&&$(".ring",av),pc=ring?parseInt(txt(ring))||0:0,mo=av?txt($("small",av)).replace(/^En ce moment\s*:\s*/i,""):"";
  var rest=fin&&$(".pcm-pt b",fin),enc=fin?txt($(".chw-n",fin)).replace(/(\d)€/,"$1 €"):"",sur=fin?txt($(":scope>span:last-child>small",fin)):"",pj=nx&&$(".chw-pj",nx),plus=nx&&$(".chw-tv",nx);
  var dep=!rest&&/^dépensé /.test(sur)?/^dépensé (.*?)\s*(€)?\s*HT$/.exec(sur):null; /* 9/12 sans devis : le bloc noir dit ce qui est déjà dépensé (BL, factures lus par Cliky) */
  return {fiche:1,back:px($("#ch-back",V),"hback"),scan:px($("[data-chscan]",V),"hscan"),titre:txt($(".chw-t b",t)),sous:txt($(".chw-t small",t)),
   k:rest?"Il vous reste":dep?"Dépensé":"Encaissé",n:rest?txt(rest).replace(/\s*(HT|TTC)$/,""):dep?dep[1]+" €":enc,u:rest?(/(HT|TTC)$/.exec(txt(rest))||[""])[0]:dep?"HT":"",s:rest?"encaissé "+enc+" "+sur.replace(/^encaissé /,""):dep?"pas encore de devis":sur,go:px(fin,"hfin"),bar:pc,
   more:"Avancement "+pc+" %"+(mo?" · en ce moment : "+mo:""),ens:pj?("Ensuite "+txt($(".d",pj)).replace(/\.(\d)/,". $1")+" · "+txt($(".tx b",pj))+" · "+txt($(".tx small",pj))):"",ensgo:px(pj,"hpj"),em:plus?txt(plus).replace(/\s*›/,""):""}}
function heroClients(V){var L=$$("[data-cli]",V),c=L.filter(function(x){return $(".cf-et.on",x)})[0];if(!c)return null;var et=$(".cf-et.on",c);
  return {k:txt(et),n:txt($(".tx b",c)),mot:1,s:txt($(".clw-pl",c)),go:px(c,"hcli")}}
function heroDepenses(V){var mt=$(".dp-mt",V);if(!mt)return null;var sm=txt($("small",mt)).split(" · "),m=/^(.*?)\s*(HT|TTC)$/.exec(sm[0]||"");
  var T=$$(".dvw-f .dvw-t",V),ai=-1,ar=T.map(ongletInfo).filter(function(o,i){var ok=/ranger/i.test(o.l)&&o.n;if(ok&&ai<0)ai=i;return ok})[0];
  return {go:ar&&T[ai].getAttribute("aria-selected")!=="true"?px(T[ai],"hdep"):"",k:txt($("b",mt)),n:m?m[1]:sm[0],u:m?m[2]:"",s:sm.slice(1).join(" · ")+(ar?" · "+ar.n+" à ranger":"")}}
function heroProduits(V){var T=$$(".prw-t .prw-d",V).map(ongletInfo);var h=$(".cf-top .cf-n",V),n=/(\d+)/.exec(txt(h));if(!n)return null;
  return {k:"Votre base",n:n[1],u:"produits",s:T.filter(function(o){return o.n&&!/cliky/i.test(o.l)}).map(function(o){return o.n+" "+o.l.toLowerCase()}).join(" · ")}}
function heroPrix(V){var c=$(".f2a-hero",V);if(!c)return null;var vis=c.classList.contains("rf-cache")||c.offsetParent;if(!vis)return null;cache(c);var sh=c.previousElementSibling;if(sh&&sh.matches(".sec-h"))cache(sh);var bt=$(".f2a-go",c);
  return {k:txt($(".f2a-src",c)),n:txt($(".f2a-big",c)),u:txt($(".f2a-u",c)),s:txt($(".f2a-qui",c)),more:txt($(".f2a-det",c)),go:px(bt,"hpx"),ic:I.prix}}

var PG={
 devis:{tabs:".dvw-f .dvw-t",add:".cf-go[data-dvnew],#vd .cf-go[data-vnd]",hero:heroDevis},
 factures:{tabs:".dvw-f .dvw-t",add:".cf-go[data-cnew]",hero:heroFactures},
 chantiers:{tabs:".ch-seg button",add:"#ch-new",hero:heroChantiers},
 clients:{tabs:".clw-f .clw",add:".cf-go[data-cadd]",q:".cf-cherche",hero:heroClients},
 depenses:{tabs:".dvw-f .dvw-t",add:".cf-go[data-depadd]",mois:".dp-mois",hero:heroDepenses},
 produits:{tabs:".prw-t .prw-d",add:".cf-go[data-prodnew]",q:".pr-q",hero:heroProduits},
 prix:{tabs:"#achseg button",add:".f2a-plus",tete:".f2a-hd",hero:heroPrix},
 cotes:{add:".ct-go",tete:".row",ligne:function(V){return "Fenêtres, portes et volets · une question à la fois"},corps:corpsCotes},
 reseaux:{add:".cf-go[data-rs=write]",tete:".rs-tete",ligne:function(V){var o=$(".rs-tag .opt-s",V),c=$("[data-rs=comptes] small",V);return o?esc(txt(o))+(c?" · "+esc(txt(c)):""):""},corps:corpsReseaux},
 predevis:{tabs:"#vpd .pdv-pills button",add:"#vpd .pdv-big",hero:heroPredevis}
};
/* go de Cyril 4/12 14h17 : tout l'Espace au nouveau style pour tout le monde (6/12 : l'ancien n'existe plus) */
/* la barre d'état de l'iPhone prend la couleur du bloc noir (le noir monte jusqu'en haut) */
(function(){var m=d.querySelector('meta[name="theme-color"]');if(!m){m=d.createElement("meta");m.name="theme-color";d.head.appendChild(m)}
 var f=function(){if(!tel())return;var c=root.getAttribute("data-theme")==="dark"?(root.classList.contains("rf-inv")?"#0A0A0B":"#1C1C1E"):"#262628";if(m.content!==c)m.content=c};f();new MutationObserver(f).observe(root,{attributes:true,attributeFilter:["data-theme","class"]})})();
/* une fenêtre qui prend tout l'écran (fiche, Réglages, Mes plans…) a son haut en bloc noir, comme une page */
/* les fenêtres pleine page (fiche client, pré-devis, facture, Réglages, Mes plans) : l'essentiel aussi dans le bloc noir du haut (Cyril 4/12 10h35) */
function xsHero(x){var xi=$("#x-in",x),hd=$(".xhead",x);if(!xi||!hd)return;var o=null,act="",bk=$("#x-back",x),sous=bk&&!bk.hidden;
  var xhd0=x.classList.contains("rf-plein")&&$(".rf-xhd",xi); /* 5/12 : le chiffre donné par la fenêtre s'affiche aussi dans une fenêtre posée par-dessus une autre */
  if(xhd0&&sous){o={k:xhd0.dataset.k,n:xhd0.dataset.n,u:xhd0.dataset.u,s:xhd0.dataset.s}}
  if(!o&&!sous&&x.classList.contains("rf-plein")){
   var ou=$(".clw-ou",xi),tot=$(".dv-tot",xi),col=$(".colis",xi),rg=$("#m-id",xi),pl=$(".pl-2",xi);
   var xhd=$(".rf-xhd",xi); /* 5/12 : une fenêtre peut donner elle-même son chiffre au bloc noir (rentabilité du chantier) */
   if(xhd){o={k:xhd.dataset.k,n:xhd.dataset.n,u:xhd.dataset.u,s:xhd.dataset.s}}
   else if(ou){cache(ou);var id=$(".cl-id",xi),R=$$(".clw-r",xi);R.forEach(cache);
     o={k:txt($("small",ou)),n:txt($("b",ou)),mot:1,s:id?txt($("small",id)):"",go:px($("button",ou),"xou"),more:txt($("button",ou))};
     act='<div class="rf-xact">'+R.map(function(b,i){var ic=$(".clw-ri",b);return '<button type="button" class="rf-xa" data-rfg="'+esc(px(b,"xa"+i))+'"'+(b.disabled?" disabled":"")+'><span>'+(ic?ic.innerHTML:"")+"</span><small>"+esc(txt($(".clw-rn",b)))+"</small></button>"}).join("")+"</div>"}
   else if(tot){cache(tot);var T=$$(":scope>div",tot).map(function(z){return [txt($("small",z)),txt($("b,span",z))]});
     o={k:(T[0]||[])[0]?"Total":"",n:(T[0]||[])[1],u:"HT",s:T.slice(1).map(function(z){return z[0]+" "+z[1]}).join(" · ")}}
   else if(col){var cc=col.closest(".card")||col;cache(cc);var tt=$(".pdf-tot .ttc b",xi),D=$$(":scope>div",col),on=-1;D.forEach(function(z,i){if(z.classList.contains("on"))on=i});
     o={k:txt($("#x-t",x)),n:txt(tt),u:"TTC",s:txt($("#x-s",x)).replace(/^[\d\s,]+€\s*TTC\s*·\s*/,"")};
     act='<div class="rf-xst">'+D.map(function(z,i){return '<span class="'+(i<=on?"rf-on":"")+'"><i></i>'+esc(txt(z))+"</span>"}).join("")+"</div>"}
   else if(rg){var ss=txt($("#x-s",x)).split(" · "),tv=$("#rg-ftva small",xi);
     o={k:"Mon entreprise",n:ss[0]||"",mot:1,s:(ss[1]?ss[1]+" · ":"")+"TVA : "+(tv?txt(tv).toLowerCase():"—"),go:px(rg,"xrg"),more:txt($("b",rg))}}
   else if($("#jr-mv",xi)){var VH=$$("#jr-mv .vh-l>*",xi).filter(function(z){return z.offsetHeight}),n1=VH[0];
     o={k:"Vos véhicules",n:VH.length?VH.length+" véhicule"+(VH.length>1?"s":""):"Aucun véhicule",mot:1,s:n1?txt(n1).replace(/\s*›\s*$/,"").slice(0,60):"Ajoutez celui qui va sur vos chantiers : il sert au coût des trajets."}}
   else if($("#jr-eq",xi)){var EQ=$$("#jr-eq .jr-hs>.jr-s:not(form)",xi),hh=0;EQ.forEach(function(z){var m=txt($(".jr-step b",z)).match(/[\d,.]+/);if(m)hh+=parseFloat(m[0].replace(",","."))});
     o={k:"Votre équipe",n:EQ.length?EQ.length+" salarié"+(EQ.length>1?"s":""):"Personne pour l’instant",mot:1,s:EQ.length?String(hh).replace(".",",")+" h par semaine en tout":"Les personnes payées au mois. Leur horaire sert de repère."}}
   else if(pl){cache(pl);var vide=$(".cf-rien",xi),B=$$("button",pl),n=$$("[data-plopen],.pl-it,.pl-c",xi).length;
     o={k:"Vos plans",n:n?n+" plan"+(n>1?"s":""):"Aucun plan",mot:1,s:"Pendant une visite, ou d’après une photo"};
     act='<div class="rf-xpl">'+B.map(function(b,i){return '<button type="button" class="'+(i?"rf-xp2":"rf-xp1")+'" data-rfg="'+esc(px(b,"xp"+i))+'">'+(i?I.scan:I.plus)+"<span>"+(i?"Photo":"Dessiner")+"</span></button>"}).join("")+"</div>"}}
  /* 4/12 18h Cyril : la phrase d'explication en haut d'une fenêtre passe dans le bloc noir, en petit sous le titre */
  var sb=$(".rf-xsub",hd),sp=null;if(!sous&&x.classList.contains("rf-plein")&&!o){var e=xi.firstElementChild,n=0;while(e&&e.tagName!=="P"&&e.firstElementChild&&n<4){e=e.firstElementChild;n++}if(e&&e.tagName==="P"&&txt(e).length<=200&&!$("input,button,select",e)&&!e.closest(".nsl")&&!/err|alert|nsl-p/.test(e.className||"")&&e.getAttribute("role")!=="alert"&&e.getAttribute("aria-live")==null)sp=e} /* 11/12 : jamais un message d'erreur ni une phrase des lignes (.nsl) */
  if(!sous&&x.classList.contains("rf-plein")&&o&&!sp){var p0=$("#jr-mv>p.jr-sub,#jr-eq>p.jr-sub",xi);if(p0){sp=p0;sp.classList.add("rf-subp");cache(sp);sp=null;p0._keep=1}}
  $$(".rf-subp",xi).forEach(function(z){if(z._keep)return;if(z!==sp){z.classList.remove("rf-subp");z.classList.remove("rf-cache")}});
  if(sp){sp.classList.add("rf-subp");cache(sp);var tt=$("#x-t",hd),bx=tt&&tt.parentNode;if(!sb&&bx){sb=d.createElement("small");sb.className="rf-xsub";bx.appendChild(sb)}if(sb&&sb.textContent!==txt(sp))sb.textContent=txt(sp)}else if(sb)sb.remove();
  var w=$(".rf-xh",hd),h=o?heroH(o)+act:"";
  if(!h){if(w)w.parentNode.removeChild(w);x.classList.remove("rf-xhon");return}
  if(!w){w=d.createElement("div");w.className="rfx rf-xh";hd.appendChild(w)}
  if(w._h!==h){w._h=h;w.innerHTML=h}x.classList.add("rf-xhon")}
d.addEventListener("click",function(e){var a=e.target.closest("#xsheet .rf-xh [data-rfg]");if(!a)return;var g=a.dataset.rfg;if(g.indexOf("px:")!==0)return;e.preventDefault();e.stopPropagation();
  var t=$$("#xsheet [data-rfpx]").filter(function(z){return z.dataset.rfpx===g.slice(3)})[0];if(t)t.click()},true);
if(root.classList.contains("rfpg-on")){var xsP=function(){var x=d.getElementById("xsheet");if(!x)return;var on=x.classList.contains("on")&&tel(); /* 5/12 (règle Cyril 4/12 21h18 : chaque fenêtre en pleine page, sans exception) : toute fenêtre ouverte sur téléphone est pleine page */ /* 5/12 : offsetTop = place finale, même pendant l'animation d'ouverture (bande de l'heure noire tout de suite) */x.classList.toggle("rf-plein",on);try{xsHero(x)}catch(er){}};
 setInterval(function(){if(d.getElementById("xsheet")&&d.getElementById("xsheet").classList.contains("on"))xsP()},400);d.addEventListener("transitionend",function(e){if(e.target&&e.target.id==="xsheet")xsP()},true);
 (function(){var x=d.getElementById("xsheet");if(x&&window.MutationObserver){var xon=null;new MutationObserver(function(){var o=x.classList.contains("on");if(o===xon)return;xon=o;xsP()}).observe(x,{attributes:true,attributeFilter:["class"]})}})()}
Object.keys(PG).forEach(function(k){RFP[k]=1});
/* Cyril 4/12 19h05 « tous les blocs du haut de la même hauteur que l'Accueil, de partout, avec le plus important dedans » :
   on mesure le bloc de l'Accueil fermé et on donne cette hauteur (--rf-hh) à tous les blocs (pages, fenêtres pleine page, fenêtres .pcov) ;
   si un bloc déborde, on retire d'abord les lignes secondaires (rf-serre1..3) */
function hhMesure(){var b=$(".rfa .rfblk");if(!b||!b.offsetHeight||OUV)return;var h=b.offsetHeight;if(h>120&&h<420){var c=root.style.getPropertyValue("--rf-hh");if(c!==h+"px"){root.style.setProperty("--rf-hh",h+"px");try{localStorage.setItem("pc-rf-hh",String(h))}catch(er){}}}}
try{var hh0=+localStorage.getItem("pc-rf-hh");if(hh0>120&&hh0<420)root.style.setProperty("--rf-hh",hh0+"px")}catch(er){}
function hhSerre(){var L=$$(".view.rfpg.rf-act>.rfpgh .rfb:not(.rf-x0):not(.ns-pb),#xsheet.rf-plein.on .xhead,.pcov:not([hidden])>.pcov-h");L.forEach(function(b){
  if(b._hs&&b.scrollHeight<=b.clientHeight+1)return;for(var k=0;k<5;k++){if(b.scrollHeight<=b.clientHeight+1)break;b.classList.add("rf-serre"+(k+1))}b._hs=1})}
setInterval(function(){if(!tel()||!root.classList.contains("rfpg-on"))return;hhMesure();
  $$(".view.rfpg>.rfpgh .rfb,#xsheet .xhead,.pcov>.pcov-h").forEach(function(b){if(b._hk!==b.innerHTML.length){b._hk=b.innerHTML.length;b._hs=0;b.classList.remove("rf-serre1","rf-serre2","rf-serre3","rf-serre4","rf-serre5")}});hhSerre()},350);
function vue(v){return $("#v-"+v)}
function txt(e){return e?String(e.textContent||"").replace(/\s+/g," ").trim():""}
function ongletInfo(b){var l=$("b:not(.tm-n)",b)||$("span:not([class])",b),n=$(".dvw-n,.clw-n,.prw-n,.tm-n",b);
  /* 5/12 : sans libellé à part, on ne prend que le texte direct du bouton (« Mes prix », pas « Mes prixvos tarifs ») */var dir=[].filter.call(b.childNodes,function(z){return z.nodeType===3}).map(function(z){return z.textContent}).join("").trim();var lab=l?txt(l).replace(/\s*\d+$/,""):(dir||txt(b)).replace(/\d+.*$/,"").trim();if(!lab)lab=txt(b);
  return {l:lab.replace(/^Tous les chantiers$/,"Tous"),n:n?txt(n):"",r:!!$("i.rouge",b),on:b.getAttribute("aria-selected")==="true"||b.getAttribute("aria-pressed")==="true"||b.classList.contains("on")}}
/* 11/12 nouveau style : le haut des pages = même haut que l'Accueil (pages de la barre du bas), titre sur le fond, l'essentiel en carte blanche, onglets en sélecteur */
function pgTete(v){var h=pgTete0(v);if(!h||!nsOn())return h;h=h.replace('<div class="rfb','<div class="rfb ns-pb'+(v==="devis"||v==="predevis"?" ns-pbm":""));return (v==="devis"||v==="predevis"?nsTop():"")+h}
function pgTete0(v){var V=vue(v),c=PG[v];if(!V)return "";
  var te=c.tete?$(c.tete,V):$(".cf-top",V),h=te?$("h2",te):$("h2",V),sub=te?$(".cf-n,small,.f2a-ey",te):null;
  var titre=txt(h)||(info(v)||{}).nom||v,st=txt(sub);if(titre.length>12)st="";
  var ql=c.q?$(c.q,V):null,qo=ql?$("input",ql):null,qm=ql?$(".f2p-mic,button",ql):null;var add=c.add?$(c.add,V):null,mo=c.mois?$(c.mois,V):null,tabs=c.tabs?(v==="factures"&&$("#vfa .dvw-t",V)?$$("#vfa .dvw-t",V):$$(c.tabs,V)):[];
  [te,ql,add&&!add.closest(".cf-hero")&&!c.garde?add:null,mo,tabs.length?tabs[0].parentNode:null].forEach(function(e){if(e&&!e.classList.contains("rf-cache"))e.classList.add("rf-cache")});
  if(v==="prix"){var h2=$("#v-prix>.row>h2");if(h2&&!h2.classList.contains("rf-cache"))h2.classList.add("rf-cache")}
  if(mo)st=""
  var HR=c.hero?c.hero(V):null;if(HR&&HR.fiche)return '<div class="rfb rf-hb"><div class="rft">'+(HR.back?'<button type="button" class="rfnu" data-rfg="'+esc(HR.back)+'" aria-label="Tous les chantiers" style="margin-left:-10px">'+I.chg+"</button>":"")+
   '<div style="min-width:0"><small class="rfh-k" style="display:block">'+esc(HR.sous)+'</small><h1 style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(HR.titre)+'</h1></div><span style="margin-left:auto"></span>'+
   (HR.scan?'<button type="button" class="rfnu" data-rfg="'+esc(HR.scan)+'" aria-label="Scanner pour ce chantier">'+I.scan+"</button>":"")+"</div>"+heroH(HR)+
   (HR.ens?'<div class="rfmore rf-hgo" data-rfg="'+esc(HR.ensgo)+'" role="button"><span>'+esc(HR.ens)+"</span>"+(HR.em?"<em>"+esc(HR.em)+" "+I.chd+"</em>":"")+"</div>":"")+"</div>";
  var ret=te?$(".rs-ret,[data-rs=home]",te):null,org=!ret&&ORIG[v]&&v!=="accueil";var h='<div class="rfb'+(HR?" rf-hb":"")+'"><div class="rft">'+(ret?'<button type="button" class="rfnu" data-rfg="ret" aria-label="Retour" style="margin-left:-10px">'+I.chg+"</button>":org?'<button type="button" class="rfnu" data-rfg="orig" aria-label="'+(ORIG[v].tout?"Retour à Tout l’Espace":"Retour")+'" style="margin-left:-10px">'+I.chg+"</button>":"")+"<h1>"+esc(titre)+"</h1>"+(st?"<small>"+esc(st)+"</small>":"")+'<span style="margin-left:auto"></span>'+
   (mo?'<button type="button" class="rfnu" data-rfg="m:-1" aria-label="Mois précédent">'+I.chg+'</button><button type="button" class="rfnu" data-rfg="m:1" aria-label="Mois suivant"'+($('[data-depmois="1"]',mo)&&$('[data-depmois="1"]',mo).disabled?" disabled":"")+">"+I.chd+"</button>":"")+
   (add?'<button type="button" class="rfw" data-rfg="add" aria-label="'+esc(txt(add)||"Ajouter")+'">'+I.plus+"</button>":"")+"</div>"+
   (c.ligne?'<p class="rf-mt">'+c.ligne(V)+"</p>":"")+
   (mo&&!HR?'<p class="rf-mt"><b>'+esc(txt($(".dp-mt b",mo)))+"</b> · "+esc(txt($(".dp-mt small",mo)))+"</p>":"")+
   heroH(HR)+
   (c.q&&qo?'<div class="rf-qs"><label>'+I.loupe+'<input type="search" data-rfgq="1" autocomplete="off" enterkeyhint="search" placeholder="'+esc(qo.placeholder||"Chercher")+'" aria-label="'+esc(qo.getAttribute("aria-label")||qo.placeholder||"Chercher")+'">'+(qm?'<button type="button" data-rfg="qmic" aria-label="Dicter">'+I.mic+"</button>":"")+"</label></div>":"")+
   (tabs.length>1?'<div class="rfseg rf-segn rf-n'+tabs.length+'">'+tabs.map(function(b,i){var o=ongletInfo(b);return '<button type="button" class="'+(o.on?"rf-on":"")+'" data-rfg="t:'+i+'"'+(b.disabled?" disabled":"")+">"+esc(o.l)+(o.n?' <em class="'+(o.r?"rf-r":"")+'">'+esc(o.n)+"</em>":"")+"</button>"}).join("")+"</div>":"")+"</div>";
  return h}


/* dessins au trait fin de la tuile « Nouvelle prise de cotes » (Cyril 4/12 7h51 : « un joli dessin au trait fin, premium et pro ») */
var CTD={
 a:/* fenêtre 2 vantaux, cotée façon plan */ '<svg viewBox="0 0 200 150" class="rf-des"><g class="t"><rect x="40" y="22" width="110" height="108" rx="2"/><rect x="47" y="29" width="96" height="94" rx="1"/><path d="M95 29v94"/><rect x="53" y="35" width="36" height="82"/><rect x="101" y="35" width="36" height="82"/><path d="M53 35l36 41-36 41M137 35l-36 41 36 41" class="p"/><path d="M92 74v8M98 74v8"/></g><g class="c"><path d="M40 12h110M40 8v8M150 8v8"/><path d="M162 22v108M158 22h8M158 130h8"/><text x="95" y="6">L</text><text x="172" y="79">H</text></g></svg>',
 b:/* porte-fenêtre avec volet roulant */ '<svg viewBox="0 0 200 150" class="rf-des"><g class="t"><rect x="52" y="10" width="92" height="16" rx="2"/><path d="M56 15h84M56 20h84"/><rect x="52" y="26" width="92" height="118" rx="1"/><rect x="58" y="32" width="38" height="106"/><rect x="100" y="32" width="38" height="106"/><path d="M58 104h38M100 104h38" class="p"/><path d="M93 80v10M103 80v10"/></g><g class="c"><path d="M52 4h92M52 0v8M144 0v8" /><path d="M156 26v118M152 26h8M152 144h8"/><text x="98" y="-2">L</text><text x="166" y="88">H</text></g></svg>',
 c:/* relevé : la fenêtre en perspective, points mesurés */ '<svg viewBox="0 0 200 150" class="rf-des"><g class="t"><path d="M50 30l100-16v122l-100-14z"/><path d="M58 37l84-13v104l-84-12z"/><path d="M100 30v91"/><path d="M50 30l-12 6v92l12-6" class="p"/></g><g class="c"><path d="M50 30l100-16" class="m"/><path d="M150 14v122" class="m"/><circle cx="50" cy="30" r="3"/><circle cx="150" cy="14" r="3"/><circle cx="150" cy="136" r="3"/><circle cx="50" cy="122" r="3"/><text x="96" y="14">1</text><text x="160" y="78">2</text></g></svg>'};
function ctDes(){var k=lsG("pc-rf-ctdes","a");return CTD[k]?k:"a"}
/* Prise de cotes : grande tuile noire (comme la tuile urgente de l'Accueil) + 3 tuiles + la liste en cartes du Planning */
function corpsCotes(V){var go=$(".ct-go",V);if(!go)return null;var L=$$(".ct-r",V);
  [go,$(".lead",V),$(".ct-l",V),$(".ct-vide",V)].forEach(function(e){if(e&&!e.classList.contains("rf-cache"))e.classList.add("rf-cache")});
  var ic=go.querySelector("svg"),fen=L.length?$(".ct-r .i svg",V):null;
  /* les chantiers proposés = ceux que la prise de cotes propose elle-même (mêmes demandes, même ordre) */
  var N=[],vu={};((lsG("pc-vrai-liste",null)||{}).demandes||[]).forEach(function(x){var n=String(x.client||"").trim();if(n&&!vu[n]){vu[n]=1;N.push(n+(x.ville?" · "+x.ville:""))}});
  if(!N.length&&!root.classList.contains("pcvrai"))N=["M. et Mme Durand · Voiron"];N=N.slice(0,3);
  /* départ choisi par Cyril (4/12 8h21, « la A ») : la fenêtre en pointillés, cotée L × H, et « Mesurer une fenêtre » au milieu ;
     en haut les chantiers (le premier = le plus récent, c'est lui que « Mesurer » ouvre) */
  var GH='<svg viewBox="0 0 300 200" class="rf-des rf-gh"><g class="t"><rect x="90" y="8" width="120" height="160" rx="2"/><rect x="96" y="14" width="108" height="148" rx="1"/><path d="M150 8v160"/><path d="M145 14L100 88l45 74M155 14l45 74-45 74" class="p"/></g><g class="c"><path d="M90 182h120M90 177v10M210 177v10"/><path d="M76 8v160M71 8h10M71 168h10"/><text x="150" y="198">L</text><text x="64" y="92">H</text><text x="218" y="20" class="v">vu de</text><text x="218" y="33" class="v">l’intérieur</text></g></svg>';
  var g0=N.length?"ch:"+N[0]:"add";
  var h='<div class="rftl rf-dk rf-ctgo">'+(N.length?'<span class="rf-ctst">'+N.map(function(n,i){return '<span class="rfpill'+(i?"":" on")+'" role="button" tabindex="0" data-rfg="ch:'+esc(n)+'">'+esc(n.split(" · ")[0])+'</span>'}).join("")+'</span>':"")+
   '<button type="button" class="rf-desw" data-rfg="'+esc(g0)+'">'+GH+'<span class="rf-hint">'+I.plus+'Mesurer une fenêtre</span></button>'+
   '<span class="rf-bot"><b style="font-size:21px">'+(L.length?"Nouvelle prise de cotes":"Rien de mesuré pour l’instant")+'</b><small>Fenêtres, portes et volets, une question à la fois</small></span></div>';
  h+='<div class="rf-ct3">'+[["Fenêtres",'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M5 12h14"/>'],["Portes",'<rect x="6" y="3" width="12" height="18" rx="1"/><circle cx="15" cy="12" r=".9"/>'],["Volets",'<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M5 7h14M5 11h14M5 15h14"/>']].map(function(x){return '<button type="button" class="rftl rf-ctk" data-rfg="add"><span class="rfic">'+sv(x[1])+'</span><b>'+x[0]+'</b></button>'}).join("")+'</div>';
  h+='<div class="rf-sh"><b>Vos prises de cotes</b>'+(L.length?"<small>"+L.length+"</small>":"")+'</div>';
  if(L.length)h+='<div class="rf-ctl">'+L.map(function(r){var k=r.dataset.ctOpen;r.dataset.rfpx="ct"+k;var b=$("b",r),sm=$("small",r),em=$("em",r);
    return '<button type="button" class="rfcd" data-rfg="px:ct'+esc(k)+'"><span class="rf-rb">'+(fen?fen.outerHTML:"")+'</span><span class="rf-x"><b>'+esc(txt(b))+'</b><small>'+esc(txt(sm))+'</small></span>'+(em?'<span class="rf-st2">'+esc(txt(em).replace(" ✓",""))+'</span>':"")+'</button>'}).join("")+'</div>';
  else h+='<div class="rfgap rf-l" data-rfg="add">'+esc(txt($(".ct-vide",V))||"Aucune prise de cotes pour l’instant.")+'</div>';
  return h}
/* Réseaux : les posts en rangées du Planning Semaine (jour à gauche, carte à droite ; l'idée de Cliky à relire en noir),
   dessous deux tuiles : Messages reçus, Vos comptes */
function corpsReseaux(V){var sem=$(".rs-sem",V);if(!sem)return null;
  [$(".rs-tag",V),sem].concat($$(".rs-row",V)).forEach(function(e){if(e&&!e.classList.contains("rf-cache"))e.classList.add("rf-cache")});
  var JR={lundi:"Lun",mardi:"Mar",mercredi:"Mer",jeudi:"Jeu",vendredi:"Ven",samedi:"Sam",dimanche:"Dim"};
  var P=$$(".rs-post",sem),ex=$(".rs-h .exemple",sem);
  var h='<div class="rf-sh"><b>Vos posts</b>'+(ex?"<small>"+esc(txt(ex))+"</small>":"")+'</div><div class="rf-rsl">';
  if(!P.length)h+='<div class="rfgap rf-l" data-rfg="add">'+esc(txt($(".hint",sem))||"Rien de prévu.")+'</div>';
  P.forEach(function(p){var t=txt($(".tx b",p)),sm=txt($(".tx small",p)),et=$(".rs-et",p),vi=txt($(".rs-vi",p));
    var q=sm.split(" · "),m=/^(\w+)\s+(\d+)/.exec(q[0]||""),j=m&&JR[m[1].toLowerCase()];
    var br=et&&et.classList.contains("br");
    var sub=j?q.slice(1).join(" · "):sm;
    h+='<div class="rfrw"><div class="rf-tc rf-d">'+(j?"<small>"+j+"</small><b>"+m[2]+"</b>":"<small>"+esc(vi.charAt(0)+vi.slice(1).toLowerCase())+"</small>")+'</div><div class="rf-bd">'+
     '<div class="rfcd'+(br?" rf-dk":"")+'"><span class="rf-x"><b>'+esc(t)+'</b><small>'+esc(sub)+'</small></span><span class="rf-st2">'+esc(et?txt(et).replace(" de Cliky",""):"")+'</span></div></div></div>'});
  h+='</div><div class="rf-rs2">'+$$(".rs-row",V).map(function(r){var k=r.dataset.rs;r.dataset.rfpx="rs"+k;var ic=$(".rs-ri svg",r),bd=$(".rs-bd",r),b=$(".tx b",r),sm=$(".tx small",r);
    var n=bd&&txt(bd);return '<button type="button" class="rftl" data-rfg="px:rs'+esc(k)+'"><span class="rf-top"><span class="rfic">'+(ic?ic.outerHTML:"")+'</span>'+(n?'<span class="rf-cnt">'+esc(n)+'</span>':"")+'</span><span class="rf-bot"><b>'+esc(txt(b))+'</b><small>'+esc(txt(sm))+'</small></span></button>'}).join("")+'</div>';
  var dm=$(".rs-demo",V);if(dm&&!dm.classList.contains("rf-cache"))dm.classList.add("rf-cache");
  if(dm)h+='<p class="rf-dm">'+esc(txt(dm))+'</p>';
  return h}
function pgSync(v){var V=vue(v);if(!V||!tel()||!PG[v])return;/* 8/12 : l'Accueil n'a pas de fiche PG (erreur « tete » à chaque changement de taille) */ var c=PG[v],t=$("#rfpgh",V);
  if(!t){t=d.createElement("div");t.id="rfpgh";t.className="rfx rfpgh";V.insertBefore(t,V.firstChild)}
  else if(V.firstChild!==t)V.insertBefore(t,V.firstChild);
  var h=pgTete(v);if(t._h!==h){var fi=t.contains(d.activeElement)&&d.activeElement.dataset.rfgq;t._h=h;t.innerHTML=h;if(fi){var ni=$("[data-rfgq]",t);if(ni)ni.focus()}}
  if(c.corps){var cb=c.corps(V),k=$("#rfpgc",V);if(cb==null){if(k)k.parentNode.removeChild(k)}else{if(!k){k=d.createElement("div");k.id="rfpgc";k.className="rfx rfpgc rfpgc-"+v}if(t.nextSibling!==k)V.insertBefore(k,t.nextSibling);if(k._h!==cb){k._h=cb;k.innerHTML=cb}}}
  if(c.q){var qo2=$(c.q+" input",V),pi=$("[data-rfgq]",t);if(qo2&&pi&&d.activeElement!==pi&&pi.value!==qo2.value)pi.value=qo2.value}
  /* 9/12 fluidité : fait tout de suite (avant : à l'image suivante, les tuiles s'agrandissaient sous les yeux) */
  if(v==="chantiers"&&$(".chw-tete.rf-cache",V))(function(){var g=$(".chw-g",V),nb=$("#rfnav .rf-pil");if(!g||!g.offsetParent)return;
    /* la fiche chantier : les tuiles prennent toute la place jusqu'à la barre (pas de vide en bas) */
    var bas=(nb?nb.getBoundingClientRect().top:innerHeight-80)-12,h=Math.floor(bas-g.getBoundingClientRect().top);if(h>200&&Math.abs(h-g.offsetHeight)>2){g.style.height=h+"px";g.style.alignContent="stretch"}})();
  if(!V.classList.contains("rfpg"))V.classList.add("rfpg");majBas(V)}
/* 8/12 0h34 RÈGLE Cyril : s'adapter à toutes les tailles. Le bas de page suit la barre du bas, ou la barre d'outils d'une fenêtre
   (barre du bas cachée), et se recalcule quand la taille change (rotation, barre Safari, fenêtre PC) : rien ne passe dessous. */
function majBas(V){var nb=$("#rfnav .rf-pil"),r=nb&&nb.getBoundingClientRect();if(!r||!r.height){var o=$("#rfout");r=o&&o.getBoundingClientRect()}
  if(r&&r.height){var bb=Math.round(r.top-V.getBoundingClientRect().top-10);if(bb>200)root.style.setProperty("--rf-bas",bb+"px")}}
var tBas=0;addEventListener("resize",function(){clearTimeout(tBas);tBas=setTimeout(function(){var v=courant();if(root.classList.contains("rfp-"+v))pgSync(v);else{var V=vue(v);if(V&&tel())majBas(V)}},120)});
var PGOBS={};
function pgVeille(v){var V=vue(v);if(!V||PGOBS[v])return;var tm=0;
  PGOBS[v]=new MutationObserver(function(rs){if(!rs.some(function(r){var t=r.target;return !(t.closest&&t.closest("#rfpgh,#rfpgc"))}))return;
    /* 9/12 fluidité : le bloc noir de la page est posé tout de suite (même tâche que le dessin de la page), avant le premier affichage ;
       avant, il attendait l'image suivante, et la fiche chantier se remettait en place ~0,3 s après l'ouverture (tuiles qui sautent) */
    if(tm)return;tm=1;Promise.resolve().then(function(){tm=0;if(root.classList.contains("rfp-"+v))pgSync(v)})});
  PGOBS[v].observe(V,{childList:true,subtree:true,attributes:true,attributeFilter:["aria-selected","disabled"]})}
d.addEventListener("input",function(e){var pi=e.target;if(!pi.dataset||!pi.dataset.rfgq)return;var V=pi.closest(".view"),c=V&&PG[V.id.slice(2)];var o=c&&c.q?$(c.q+" input",V):null;if(!o)return;var val=pi.value,pos=pi.selectionStart;o.value=val;o.dispatchEvent(new Event("input",{bubbles:true}));
  /* la page se redessine (avec le bloc) : on garde le texte et le curseur dans le champ du bloc */
  if(!d.contains(pi)||d.activeElement!==pi){pgSync(V.id.slice(2));var n=$("#rfpgh [data-rfgq]",V);if(n){n.value=val;n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}},true);
/* 8/12 Planning du chantier : glisser la bande des jours du bloc noir = semaine d'avant / d'après (comme on fait défiler celle de l'Accueil) */
(function(){var x0=null,y0=0,glis=0;d.addEventListener("pointerdown",function(e){var b=e.target.closest&&e.target.closest("#rfpgh .rf-agw");x0=b?e.clientX:null;y0=e.clientY;glis=0},true);
 d.addEventListener("pointerup",function(e){if(x0===null)return;var dx=e.clientX-x0,dy=e.clientY-y0;x0=null;if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy))return;glis=Date.now();
  var V=e.target.closest(".view"),k=dx<0?"agw7":"agw-7",p=V&&$$("[data-rfpx]",V).filter(function(z){return z.dataset.rfpx===k})[0];if(p)p.click()},true);
 d.addEventListener("click",function(e){if(glis&&Date.now()-glis<400&&e.target.closest&&e.target.closest("#rfpgh .rf-agw")){e.preventDefault();e.stopPropagation();glis=0}},true)})();
d.addEventListener("click",function(e){var a=e.target.closest("#rfpgh [data-rfg],#rfpgc [data-rfg]");if(!a)return;var V=a.closest(".view"),v=V&&V.id.slice(2),c=PG[v];if(!c)return;
  var g=a.dataset.rfg;e.preventDefault();
  if(g==="add"){var b=$(c.add,V);if(b)b.click()}else if(g.indexOf("ch:")===0){e.stopPropagation();var gg=$(c.add,V);if(gg)gg.click();var nm=g.slice(3);setTimeout(function(){var cb=[].filter.call(d.querySelectorAll("[data-ct-c]"),function(x){return x.getAttribute("data-ct-c")===nm})[0];if(cb)cb.click()},60)}else if(g==="ret"){var rb=$(".rs-ret,[data-rs=home]",V);if(rb)rb.click()}else if(g==="orig"){e.stopPropagation();origVa(v);return}else if(g.indexOf("px:")===0){var px=$$("[data-rfpx]",V).filter(function(x){return x.dataset.rfpx===g.slice(3)})[0];if(px)px.click()}else if(g==="qmic"){var mb=$(c.q+" .f2p-mic,"+c.q+" button",V);if(mb)mb.click()}
  else if(g.indexOf("t:")===0){var tb=$$(c.tabs,V)[+g.slice(2)];if(tb)tb.click()}
  else if(g.indexOf("m:")===0){var m=$('[data-depmois="'+g.slice(2)+'"]',V);if(m&&!m.disabled)m.click()}
  setTimeout(function(){pgSync(v)},30)},true);

/* 10/12 : « Mes options » ouvert depuis Tout l'Espace prend tout l'écran sans moyen d'en sortir : « ‹ » dans son bloc noir, qui ferme et ramène à Tout l'Espace
   (ouvert depuis les Réglages, la fermeture ramène déjà aux Réglages) */
new MutationObserver(function(M){if(!tel())return;M.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(!n.classList||!n.classList.contains("mo-pan"))return;var tt=$(".mq-tt",n);if(!tt||$(".rf-mqbk",tt))return;
  var tout=!!(TCLIC&&TCLIC.v==="options"&&Date.now()-TCLIC.t<2500);TCLIC=null;
  var b=d.createElement("button");b.type="button";b.className="rf-mqbk";b.setAttribute("aria-label",tout?"Retour à Tout l’Espace":"Retour");b.innerHTML=I.chg;tt.insertBefore(b,tt.firstChild);
  b.addEventListener("click",function(e){e.stopPropagation();if(window.PCMesOptions)PCMesOptions.fermer();if(tout)setTimeout(function(){var mm=$('#rfnav [data-rfb="menu"]');if(mm&&!(PCBarre.ouvert&&PCBarre.ouvert()))mm.click()},240)})})})}).observe(d.body,{childList:true});
/* 10/12 Cyril (« oui pour ton idée ») : une fenêtre ouverte depuis Tout l'Espace (Réglages, Plans, Créer, Véhicules, Équipe…) se ferme à la main
   (✕, Fermer, Retour du bas, toucher à côté, glisser) et ramène à Tout l'Espace, comme on l'avait laissé. Fermée parce qu'on va ailleurs (un choix dans Créer,
   la barre du bas), elle ne ramène pas à Tout. */
(function(){var xs=d.getElementById("xsheet");if(!xs)return;var XT=null,MAN=0,NAV=0,on=xs.classList.contains("on");
 nav.addEventListener("click",function(){NAV=Date.now()},true);
 d.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#x-close,#xscrim,#xsheet [data-xclose],#xsheet .xclose")&&Date.now()-NAV>400)MAN=Date.now()},true);
 d.addEventListener("keydown",function(e){if(e.key==="Escape")MAN=Date.now()},true);
 new MutationObserver(function(){var o=xs.classList.contains("on");if(o===on)return;on=o;
  if(o){if(!XT&&TCLIC&&Date.now()-TCLIC.t<2500)XT={q:TCLIC.q||""};return}
  var x=XT;XT=null;if(!x||!tel()||Date.now()-MAN>800)return;
  setTimeout(function(){if(xs.classList.contains("on"))return;var m=$('#rfnav [data-rfb="menu"]');if(m&&!(PCBarre.ouvert&&PCBarre.ouvert()))m.click();
   if(x.q)setTimeout(function(){var q=$("#rfm-q");if(q&&!q.value){q.value=x.q;q.dispatchEvent(new Event("input",{bubbles:true}))}},80)},220)}).observe(xs,{attributes:true,attributeFilter:["class"]})})();
page();if(window.PCF2Rendre)PCF2Rendre();
})();
/* 4/12 20h35 Cyril : le prénom (et chaque titre du bloc noir) s'adapte à la largeur du téléphone au lieu d'être coupé */
(function(){var d=document,R=d.documentElement,t=0;
 function fit(){[].forEach.call(d.querySelectorAll("html.rf .rfb .rft h1"),function(h){if(!h.offsetParent)return;h.style.removeProperty("font-size");var fs=parseFloat(getComputedStyle(h).fontSize),n=0;
   while(h.scrollWidth>h.clientWidth+1&&fs>17&&n++<12){fs-=1;h.style.setProperty("font-size",fs+"px","important")}})}
 function go(){if(t)return;t=setTimeout(function(){t=0;fit()},150)}
 new MutationObserver(go).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});
 addEventListener("resize",go);addEventListener("load",go);go();setTimeout(go,1200);setTimeout(go,3000)})();
/* 5/12 nuit (consigne Cyril : toutes les fenêtres au nouveau style, aucune ne défile) : RÉGLAGES en tuiles.
   L'accueil des Réglages = une tuile par groupe (Mon entreprise, Mon travail…). Un appui = les réglages du groupe en tuiles,
   « ‹ » revient aux groupes. Ce sont les vraies lignes des Réglages (mêmes boutons, mêmes interrupteurs), seule la forme change. */
(function(){var d=document,R=d.documentElement,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
 var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
 var CHV='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
 /* 8/12 idée 4 : le nom des réglages du groupe dans sa tuile, quand la tuile a la place (rf.css .rf-mx) */
 function nomR(r){var b=$("b,strong,.t,.nm,label",r),t=(b||r).textContent.replace(/\s+/g," ").trim();return t.length>34?t.slice(0,33)+"…":t}
 function mxR(L){var N=L.map(nomR).filter(function(n){return n.length>2});return N.length?'<span class="rf-mx rf-mxr">'+N.slice(0,4).map(function(n){return "<i>· "+esc(n)+"</i>"}).join("")+"</span>":""}
 function rg(){var xi=$("#x-in");if(!xi||!R.classList.contains("rfpg-on")||!$("#rg-moi",xi)){return}
  var G=$$(".rg-gr",xi).filter(function(g){return g.id&&!g.hidden&&$$(":scope>*",g).some(function(r){return !r.hidden})});if(!G.length)return;
  var home=$(".rg-home",xi);
  if(!home){home=d.createElement("div");home.className="rg-home";var t0=$(".rg-tt",xi)||G[0];t0.parentNode.insertBefore(home,t0);
   home.addEventListener("click",function(e){var t=e.target.closest("[data-rgo]");if(!t)return;if(t.dataset.rgo)home.dataset.o=t.dataset.rgo;else delete home.dataset.o;rg()})}
  var o=home.dataset.o,g0=o&&$("#"+o,xi);if(o&&(!g0||G.indexOf(g0)<0)){delete home.dataset.o;o=null;g0=null}
  var h;
  if(!o){h='<div class="ch-stg">'+G.map(function(g){var tt=$("#"+g.id+"-t",xi),L=$$(":scope>*",g).filter(function(r){return !r.hidden}),ic=null;
     L.some(function(r){var a=$(".av svg",r);if(a){ic=a.outerHTML;return true}});
     return '<button type="button" class="ch-st" data-rgo="'+g.id+'"><span class="ch-sti">'+(ic||"")+'</span>'+mxR(L)+'<b>'+esc((tt?tt.textContent:"").replace(/^(Mon|Ma|Mes) /,"").replace(/^./,function(c){return c.toUpperCase()}))+'</b><small>'+L.length+' réglage'+(L.length>1?'s':'')+'</small></button>'}).join("")+'</div>'}
  else{var tt2=$("#"+o+"-t",xi);h='<button type="button" class="rg-bk" data-rgo="">'+CHV+'<span>'+esc(tt2?tt2.textContent:"")+'</span></button>'}
  if(home._h!==h){home._h=h;home.innerHTML=h}
  G.forEach(function(g){g.classList.toggle("rg-on",g===g0)});xi.classList.add("rg-rf");
  /* rien ne défile : les tuiles se resserrent pas à pas (iPhone SE) */
  ["ch-s1","ch-s2","ch-s3"].forEach(function(k){xi.classList.remove(k)});["ch-s1","ch-s2","ch-s3"].forEach(function(k){if(xi.scrollHeight>xi.clientHeight)xi.classList.add(k)})}
 var tm=0;function go(){if(tm)return;tm=setTimeout(function(){tm=0;rg()},60)}
 function brancher(){var xi=$("#x-in");if(!xi){setTimeout(brancher,500);return}new MutationObserver(function(M){if(M.every(function(m){return m.target.closest&&m.target.closest(".rg-home")}))return;go()}).observe(xi,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]})}
 brancher()})();

/* 8/12 14h20 Cyril « l'angle doit être proportionnel à la taille du bloc, toujours le même aspect » (consigne : boutons ET blocs, partout).
   Chaque bloc arrondi de l'Espace (tuiles, cartes, encadrés, boutons rectangulaires) prend la proportion des tuiles validées
   de l'Accueil : 34 px pour 174 px de petit côté (iPhone 14), soit 19,5 % du petit côté. Les blocs noirs du haut (arrondis
   en bas seulement) gardent leur proportion validée : 24 px pour le bloc de l'Accueil (231 px de haut). Les ronds et les
   pilules sont déjà proportionnels : on n'y touche pas. Recalculé dès qu'un bloc change de taille ou est redessiné. */
(function(){var K=34/174,KB=24/231,MIN=56,TUI='.rftl:not(.rf-ctgo),#f2m .rfmo>.rf-bg,#f2m .rfmo>.rf-sm,#ep-creer>button,#xsheet .rg-home .ch-st,.mo-pan .mq-t';
 if(!window.ResizeObserver||!window.WeakMap)return;var INF=new WeakMap();
 /* 8/12 15h : une enveloppe de liste invisible (sans fond, ni bord, ni ombre) n'est pas un bloc : on n'y touche pas,
   sinon son grand arrondi rogne le haut des cartes qu'elle contient (Devis, Factures, Dépenses, Achats, Produits). */
 function vu(cs){return !/rgba\(0, 0, 0, 0\)|transparent/.test(cs.backgroundColor)||cs.backgroundImage!=="none"||parseFloat(cs.borderTopWidth)>0||parseFloat(cs.borderBottomWidth)>0||cs.boxShadow!=="none"}
 function lit(t){var o=INF.get(t);if(o)return o;var cs=getComputedStyle(t),a=cs.borderTopLeftRadius,z=cs.borderBottomRightRadius;
  o={pc:/%/.test(a+z),tl:parseFloat(a)||0,br:parseFloat(z)||0,tu:t.matches(TUI),vu:vu(cs),p:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft].map(function(x,i){return t["_rp"+i]?t._rpo[i]:parseFloat(x)})};INF.set(t,o);return o}
 /* 8/12 16h Cyril « rien qui dépasse » : un texte collé au bord est rogné par un grand arrondi → la marge intérieure
    suit l'arrondi (au moins 30 % du rayon, la part du coin qui est coupée), seulement pour les blocs avec du texte et sans photo */
 function plein(e){var cs=getComputedStyle(e),r=parseFloat(cs.borderTopLeftRadius)||0;if(/%/.test(cs.borderTopLeftRadius)||r>=Math.min(e.offsetWidth,e.offsetHeight)/2-1||e.offsetHeight<40)return false;return r>6&&(cs.backgroundColor!=="rgba(0, 0, 0, 0)"||cs.backgroundImage!=="none")}
 function dedans(t){return !!(t.querySelector("img,.rs-im")||[].some.call(t.querySelectorAll("*"),function(e){return !(e instanceof SVGElement)&&plein(e)}))}
 /* une étiquette posée dans un coin (position absolue) ne bouge pas avec la marge : on la décale du coin */
 function abso(t){var R=t.getBoundingClientRect(),A=[];[].forEach.call(t.children,function(c){if(/\S/.test(c.textContent||"")&&getComputedStyle(c).position==="absolute")A.push([c,c.getBoundingClientRect()])});return {R:R,A:A}}
 function coins(t,need){var X=t._rfC||abso(t),R=X.R;X.A.forEach(function(cq){var c=cq[0],q=cq[1];
  var bo=Math.abs(q.bottom-R.bottom)<need,to=Math.abs(q.top-R.top)<need,le=Math.abs(q.left-R.left)<need,ri=Math.abs(R.right-q.right)<need;
  if((bo||to)&&(le||ri)){var k=need+"px";if(c._rfm!==k){c._rfm=k;if(le)c.style.setProperty("margin-left",k,"important");if(ri)c.style.setProperty("margin-right",k,"important");if(bo)c.style.setProperty("margin-bottom",Math.round(need/2)+"px","important");if(to)c.style.setProperty("margin-top",Math.round(need/2)+"px","important")}}})}
 function marge(t,o,r,bas){if(!/\S/.test(t.textContent||"")||t.querySelector("canvas,video,textarea"))return;var need=Math.ceil(r*.3)+2,P=o.p,S=["top","right","bottom","left"];
  coins(t,need);
  /* bloc qui contient une photo ou un autre bloc arrondi : c'est l'intérieur qui se décale, pas lui (sinon un cadre blanc apparaît) */
  if(t._rfIn!=null?t._rfIn:dedans(t))return;
  for(var i=0;i<4;i++){if(bas&&i===0)continue;var k="padding-"+S[i];if(P[i]<need){if(t["_rp"+i]!==need){t._rpo=t._rpo||[];t._rpo[i]=P[i];t["_rp"+i]=need;t.style.setProperty(k,need+"px","important")}}else if(t["_rp"+i]){t["_rp"+i]=0;t.style.removeProperty(k)}}}
 /* 9/12 Cyril (« je ne veux pas de coin en haut ») : une fenêtre en pleine page (ex. « Voici votre journée ») n'est pas un bloc :
    elle garde des bords droits, collés aux bords de l'écran. Sinon son grand arrondi (76 px) laissait voir l'écran du dessous dans les coins, et la marge ajoutée pour cet arrondi
    décollait le bloc noir du haut et rognait la barre du bas (ex. dossier « Commandes et BL »). */
 var VW=0,VH=0;function page(t,w,h){var a=VW||innerWidth,b=VH||innerHeight;return w>=a-2&&h>=b*.8}
 function pose(t){var o=lit(t),w=t._rfw!=null?t._rfw:t.offsetWidth,h=t._rfh!=null?t._rfh:t.offsetHeight,m=Math.min(w,h);t._rfw=t._rfh=null;if(m<8)return;
  if(page(t,w,h)){if(t._rfK){t._rfK="";t.style.removeProperty("border-radius")}for(var i=0;i<4;i++)if(t["_rp"+i]){t["_rp"+i]=0;t.style.removeProperty("padding-"+["top","right","bottom","left"][i])}return}
  var vv=t._rfV!=null?t._rfV:vu(getComputedStyle(t));t._rfV=null;if(!o.tu&&!vv){if(t._rfK){t._rfK="";t.style.removeProperty("border-radius")}return}
  var v,bas;if(o.tu)v=K*m;else{if(m<MIN||o.pc)return;var r=Math.max(o.tl,o.br);if(r<6||r>=m/2-1)return;if(o.tl>0&&o.br>0)v=K*m;else if(!o.tl&&o.br>0){v=KB*m;bas=1}else return}
  marge(t,o,v,bas);v=Math.round(v)+"px";var val=bas?"0 0 "+v+" "+v:v;if(t._rfK!==val){t._rfK=val;t.style.setProperty("border-radius",val,"important")}}
 /* 9/12 iPad : tout lire d'abord, puis écrire (même principe que scanL) */
 var RO=new ResizeObserver(function(E){var L=E.map(function(e){return e.target}).filter(function(t){return t.isConnected});lis(L);L.forEach(pose);VW=VH=0;L.forEach(function(t){t._rfw=t._rfh=t._rfIn=t._rfV=t._rfC=null})});
 function lis(L){VW=innerWidth;VH=innerHeight;L.forEach(function(t){t._rfw=t.offsetWidth;t._rfh=t.offsetHeight;t._rfV=vu(getComputedStyle(t));t._rfIn=/\S/.test(t.textContent||"")?dedans(t):null;t._rfC=t._rfIn!=null?abso(t):null})}
 /* 8/12 scan propre : l'image d'un document (aperçu du Scanner, document en grand, doubles côte à côte) garde ses coins :
    un grand arrondi cachait des chiffres dans les coins de la feuille (Cyril : « il ne manque aucune information ») */
 function prend(t,re){if(t._rfo){if(re)pose(t);return}if(t.tagName==="IMG"&&t.closest(".chs-ap,#ch-phv,.chs-dbl"))return;var o=lit(t);if(!o.tu&&(o.pc||!o.vu||Math.max(o.tl,o.br)<6)){INF.delete(t);return}t._rfo=1;pose(t);RO.observe(t)}
 /* 9/12 (fluidité) : d'abord on LIT tous les styles, ensuite on écrit (avant : lire / écrire en alternance recalculait la page à chaque bloc, ~0,4 s à chaque ouverture) */
 function scan(r,re){scanL([r],re)}
 function scanL(R,re){var L=[];R.forEach(function(r){if(!r||r.nodeType!==1||!r.isConnected)return;if(r.closest&&r.closest("svg,canvas,#rfnav"))return;L.push(r);var w=document.createTreeWalker(r,1,{acceptNode:function(n){return n instanceof HTMLElement&&!/^(SVG|CANVAS|SCRIPT|STYLE|IFRAME|INPUT|TEXTAREA|SELECT|OPTION|BR|I|B|SMALL|EM|STRONG)$/.test(n.tagName)?1:3}});var n;while((n=w.nextNode()))L.push(n)});
  L=L.filter(function(t){if(!(t instanceof HTMLElement))return false;/* 11/12 nouveau style : les listes groupées gardent l'arrondi des maquettes validées (14 px, façon Apple) */if(t.closest(".nsa,.nsl"))return false;/* 11/12 : même règle pour tout ce qui est passé au nouveau style (haut des pages, listes, Carte du Planning, Mois du chantier, haut des fenêtres) : coins de 14 px des maquettes */if(document.documentElement.classList.contains("ns")&&(t.closest(".ns-pb,#p-carte,#chag-mo,.rf-xh,.vov,#vd,#vpd,#dsv,.vdv,.nsf,#xsheet .ag-cal,#xsheet .agg-ap,#xsheet .agg-dp,#xsheet .agg-fd,#xsheet .agg-sw,#xsheet .eq-choix")||t.matches(".cf-li,.chrow,.ns-gt,.dp-bas,.fvw-gt")))return false;if(t._rfo&&!re)return false;if(t.tagName==="IMG"&&t.closest(".chs-ap,#ch-phv,.chs-dbl"))return false;var o=lit(t);return o.tu||!(o.pc||!o.vu||Math.max(o.tl,o.br)<6)});
  /* 9/12 iPad : « contient une photo ou un bloc arrondi » est lu aussi AVANT d'écrire (sinon ~0,3 s de recalculs à chaque page sur iPad) */
  lis(L);L.forEach(function(t){prend(t,re)});VW=VH=0;L.forEach(function(t){t._rfw=t._rfh=t._rfIn=t._rfV=t._rfC=null})}
 /* les tuiles sont redessinées souvent : on les prend tout de suite (avant l'affichage), pas après coup */
 new MutationObserver(function(M){var R=[];M.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType===1)R.push(n)});if(m.type==="attributes"&&m.target.nodeType===1){INF.delete(m.target);m.target._rfo=0;m.target.style.removeProperty("border-radius");m.target._rfK="";R.push(m.target)}});if(R.length)scanL(R)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
 /* un écran qui s'affiche (ou le style qui change) : on repasse sur tout, une fois, juste après */
 var tp=0;function tout(){if(tp)return;tp=setTimeout(function(){tp=0;scan(document.body,1)},120)}
 new MutationObserver(tout).observe(document.documentElement,{attributes:true,attributeFilter:["class","data-theme"]});
 new MutationObserver(tout).observe(document.body,{attributes:true,subtree:true,attributeFilter:["hidden"]});
 scan(document.body);addEventListener("load",tout)})();

/* 8/12 15h45 idée 1-2 (Cyril : « aucune page ne défile » ; « trop d'éléments → pages ‹ › plutôt que changer la forme »).
   Une liste trop longue pour sa place (Devis, Factures, Dépenses, Achats…) ne défile plus dans son cadre :
   elle est coupée en pages qui tiennent entières, avec ‹ 1 / 3 › en bas. La page choisie est gardée au retour. */
(function(){var CLIP="#chx .chw-sous .ch-ph,#chx .chw-sous>.ch-pane:has(>.trw-av)",SEL="#vsheet #vex,.dvw-l,#vpd,#a-four,#chx .ch-top>.col,.view .clw-l,#rfpl .rfeq-d,.prw-l,.pdw-l.pdw-pl-on,#vov-b:has(>.cl-sup-p),.ds-liste.ds-lb,"+CLIP/* 11/12 fil Devis : grande liste du pré-devis, corbeille, Créer un devis en pages ‹ › */,WR=".bk,.card.lst,.dvw-l,.grid2,.col,#chx .trw-av,#chx .trw-l,.dvw-l .vl,#vpd>.vl,.pdw-l .vtrv,.pdw-l details.vtrv-g[open],#vov-b .cl-sup-p,#dsv .ds-dep,#dsv .nsl,#dsv .nsl-g,#dsv .nsl-c"/* 10/12 : les lignes de l'Avancement se rangent en pages une à une */,TT=".fvw-gt,.sec-h,.ns-gt,.pdv-gt,.vtrv-g>summary,#dsv .nsl-t",PGS={};try{PGS=JSON.parse(sessionStorage.getItem("rf-pages")||"{}")}catch(e){}
 /* 11/12 : une fenêtre en position fixe (grande liste du pré-devis) n'a pas d'offsetParent */
 function vu(c){return !!(c.offsetParent||(c.isConnected&&c.getClientRects().length))}
 function cle(c){var v=c.closest("[id^=v-]"),s=v&&v.querySelector(".seg .on,[aria-selected=true],.rfpg-seg .on");return (v?v.id:"")+"|"+(c.id||c.className.replace(/\brf-pg-on\b/g,"").trim().split(/\s+/).slice(-1)[0])+"|"+(s?s.textContent.trim():"")}
 function unites(c){var U=[];(function f(el){[].forEach.call(el.children,function(k){if(k.classList.contains("rf-pgr")||k.classList.contains("pdw-pl-h"))return;if(k.matches(WR)&&k.children.length&&!k.matches(".prw-l>.bk"))f(k);else U.push(k)})})(c);return U}
 function bar(c){var b=c.querySelector(":scope>.rf-pgr");if(!b){b=document.createElement("div");b.className="rf-pgr";b.innerHTML='<button type="button" class="rf-pgp" aria-label="Page précédente">‹</button><span></span><button type="button" class="rf-pgs" aria-label="Page suivante">›</button>';
   b.addEventListener("click",function(e){var t=e.target.closest("button");if(!t||t.disabled)return;e.stopPropagation();var k=cle(c);PGS[k]=(PGS[k]||0)+(t.classList.contains("rf-pgs")?1:-1);try{sessionStorage.setItem("rf-pages",JSON.stringify(PGS))}catch(x){}c._rfpgSig="";cal(c)});c.appendChild(b)}return b}
 /* 11/12 nouveau style : les rangées qui se suivent forment un groupe blanc arrondi (coins en haut sur la 1re, en bas sur la dernière),
    recalculé à chaque changement de page ‹ › (les rangées des autres pages sont cachées) */
 function nsRuns(c){if(!document.documentElement.classList.contains("ns"))return;var U=unites(c).filter(function(u){return u.getClientRects().length&&!u.classList.contains("rf-pgr")}),tt=function(u){return !u||u.matches(TT)||!u.matches(".cf-li,.chrow,.card.lst>.pk,button,a,.vcw")};
  /* une suite de lignes entre deux titres ; sur iPad / PC la liste peut être en 2 colonnes : chaque colonne arrondie en haut et en bas */
  var run=[],fin=function(){var R=run.map(function(u){return [u,u.getBoundingClientRect()]});R.forEach(function(a){var au=false,de=false;
    R.forEach(function(b){if(b===a||Math.abs(b[1].left-a[1].left)>4)return;if(b[1].top<a[1].top-2)au=true;if(b[1].top>a[1].top+2)de=true});
    a[0].classList.toggle("ns-rf",!au);a[0].classList.toggle("ns-rl",!de)});run=[]};
  U.forEach(function(u){if(tt(u)){fin();return}run.push(u)});fin()}
 window.RFNSRUNS=function(){document.querySelectorAll(SEL).forEach(nsRuns)};
 function cal(c){cal0(c);nsRuns(c);/* 11/12 lignes de la brique commune coupées en pages : coins de la 1re et de la dernière ligne visibles */if(window.NSL&&NSL.bouts)[].forEach.call(c.querySelectorAll(".nsl"),NSL.bouts)}
 function cal0(c){if(!c.isConnected||!vu(c))return;/* 11/12 : un groupe de lignes caché par les pages d'avant (NSL.bouts) se remontre avant de recompter */[].forEach.call(c.querySelectorAll(".nsl-g[hidden]:not([data-nslc='0'])"),function(g){var z=g.closest(".nsl"),n=z&&z.nextElementSibling;if(!(n&&n.classList.contains("nsl-pg")))g.hidden=false});var U=unites(c).filter(function(u){return !u.hidden&&(u.style.display!=="none"||u._rfpgH)});
  U.forEach(function(u){if(u._rfpgH){u.style.removeProperty("display");u._rfpgH=0}});U=U.filter(function(u){return u.getClientRects().length});var b=c.querySelector(":scope>.rf-pgr");if(b)b.hidden=true;c.classList.remove("rf-pg-on");var w=c.closest(".dvw-lw");if(w)w.classList.remove("rf-pg-on");
  var H=c.clientHeight,lim=null;
  /* 9/12 rien sous la barre : une liste qui ne déborde pas d'elle-même mais que son cadre (ou la barre du bas) coupe (Photos, Travaux du chantier sur iPhone SE) */
  if(c.matches(CLIP)){for(var pp=c.parentElement;pp&&pp!==document.body;pp=pp.parentElement){if(/hidden|clip|auto|scroll/.test(getComputedStyle(pp).overflowY)){var pb=pp.getBoundingClientRect().bottom;lim=lim===null?pb:Math.min(lim,pb)}}
   [].forEach.call(document.querySelectorAll("body *"),function(e){if(e.closest("#chx")===null&&!e.closest("nav")&&e.id!=="rfout")return;/* 10/12 : la barre d'outils de la sous-page (#rfout) compte aussi */var cs=getComputedStyle(e);if(cs.position!=="fixed"||!e.getClientRects().length)return;var r=e.getBoundingClientRect();if(r.top>innerHeight*.6&&r.height<140&&r.height>30&&r.width>innerWidth*.4)lim=lim===null?r.top-8:Math.min(lim,r.top-8)});
   if(lim!==null&&c.getBoundingClientRect().bottom<=lim+1)lim=null}
  if(lim===null&&(!H||c.scrollHeight<=H+2||U.length<2))return;if(U.length<2)return;
  var avail=lim!==null?lim-c.getBoundingClientRect().top-56:H-56,hd=c.querySelector(":scope>.pdw-pl-h")/* 11/12 : le haut collé de la grande liste du pré-devis prend sa place */,top0=c.getBoundingClientRect().top-c.scrollTop,P=[],deb=null,pi=0;
  if(hd)avail-=hd.offsetHeight+(parseFloat(getComputedStyle(c).paddingTop)||0)+(parseFloat(getComputedStyle(c).paddingBottom)||0)+12;U.forEach(function(u,i){var r=u.getBoundingClientRect(),t=r.top-top0,bt=r.bottom-top0;if(deb===null)deb=t;
   if(bt-deb>avail&&i>0&&P[i-1]===pi){pi++;deb=t;var j=i-1;while(j>=0&&P[j]===pi-1&&U[j].matches(TT)&&j>0&&P[j-1]===pi-1){P[j]=pi;deb=U[j].getBoundingClientRect().top-top0;j--}}P[i]=pi});
  var np=pi+1;if(np<2)return;var k=cle(c),p=Math.max(0,Math.min(np-1,PGS[k]||0));PGS[k]=p;
  U.forEach(function(u,i){if(P[i]!==p){u.style.setProperty("display","none","important");u._rfpgH=1}});
  c.scrollTop=0;c.classList.add("rf-pg-on");if(w)w.classList.add("rf-pg-on");b=bar(c);b.hidden=false;b.querySelector("span").textContent=(p+1)+" / "+np;b.querySelector(".rf-pgp").disabled=p===0;b.querySelector(".rf-pgs").disabled=p>=np-1}
 var RO=window.ResizeObserver?new ResizeObserver(function(E){E.forEach(function(e){var c=e.target,s=c.clientWidth+"x"+c.clientHeight;if(c._rfpgS!==s){c._rfpgS=s;cal(c)}})}):null,MO={};
 function suivre(c){if(c._rfpg)return;c._rfpg=1;if(RO)RO.observe(c);new MutationObserver(function(M){if(M.every(function(m){return [].every.call(m.addedNodes,function(n){return n.classList&&n.classList.contains("rf-pgr")})&&!m.removedNodes.length}))return;if(c._rft)return;c._rft=requestAnimationFrame(function(){c._rft=0;cal(c)})}).observe(c,{childList:true,subtree:true})}
 var tq=0;function tous(){if(tq)return;tq=requestAnimationFrame(function(){tq=0;document.querySelectorAll(SEL).forEach(function(c){suivre(c);if(!c._rfpgV&&vu(c)){c._rfpgV=1;cal(c)}else if(!vu(c))c._rfpgV=0})})}
 new MutationObserver(tous).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class"]});addEventListener("resize",tous);tous();
 /* 11/12 : ouvrir / replier un travail du pré-devis change la place prise → les pages se recalculent */
 document.addEventListener("toggle",function(ev){var c=ev.target.closest&&ev.target.closest(SEL);if(c){c._rfpgSig="";cal(c)}},true);
 /* 10/12 : la barre d'outils du bas apparaît ou change après coup → les pages se recalculent pour finir au-dessus */
 window.RFPG=function(){document.querySelectorAll(SEL).forEach(function(c){if(vu(c)){c._rfpgSig="";cal(c)}})}})();

/* 8/12 18h48 Cyril « je n'aime pas du tout les blocs allongés » : une grille de tuiles qui remplit la place choisit
   son nombre de colonnes pour que chaque tuile garde la forme de celles de l'Accueil (174 × 222, un peu plus haute que large),
   sur toutes les tailles d'écran. */
(function(){var SEL="#ep-creer,#xsheet .rg-home:not([data-o])>.ch-stg,#xsheet .pl-tu",R=222/174;
 function cal(g){if(!g.isConnected||!g.offsetParent)return;var n=[].filter.call(g.children,function(k){return !k.hidden}).length;
  var cs=getComputedStyle(g),gap=parseFloat(cs.columnGap)||10,rg=parseFloat(cs.rowGap)||gap;
  g.style.removeProperty("grid-template-columns");g.style.removeProperty("grid-auto-rows");g.style.removeProperty("grid-template-rows");g.style.removeProperty("align-content");g.style.removeProperty("justify-content");
  var W=g.clientWidth,H=g.clientHeight;if(!W||!H||!n)return;
  /* 10/12 : jamais plus LARGE non plus (Créer sur iPad faisait 378 × 332) : la tuile garde toujours la forme 174 × 222 ;
     on prend le nombre de colonnes qui donne la plus grande tuile de cette forme, la place en trop reste vide, de chaque côté */
  /* 10/12 19h05 Cyril « c'était mieux avant sur SE » : sur téléphone, comme avant (colonnes pleine largeur) ; tablette/PC seulement (html.rfgr) */
  var tab=document.documentElement.classList.contains("rfgr"),best=-1,bc=1,bh=0,bw=0;
  if(!tab){for(var c=1;c<=Math.min(4,n);c++){var w=(W-gap*(c-1))/c,r=Math.ceil(n/c),h=(H-rg*(r-1))/r,s=-Math.abs(Math.log(h/w/R));if(c===1||s>best){best=s;bc=c;bh=Math.min(h,w*R);bw=0}}}
  else for(var c=1;c<=Math.min(4,n);c++){var w=(W-gap*(c-1))/c,r=Math.ceil(n/c),h=(H-rg*(r-1))/r,th=Math.min(h,w*R),tw=th/R,s=tw*th;if(s>best+1){best=s;bc=c;bh=th;bw=tw}}
  /* jamais plus haute que la forme de l'Accueil : s'il reste de la place, elle reste vide (Cyril : « tant pis ») */
  g.style.setProperty("grid-template-columns","repeat("+bc+","+(bw?Math.floor(bw)+"px":"minmax(0,1fr)")+")","important");g.style.setProperty("grid-template-rows","none","important");
  g.style.setProperty("grid-auto-rows",Math.floor(bh)+"px","important");g.style.setProperty("align-content","start","important");g.style.setProperty("justify-content","center","important");g.dataset.rfcol=bc}
 var RO=window.ResizeObserver?new ResizeObserver(function(E){E.forEach(function(e){var g=e.target,s=g.clientWidth+"x"+g.clientHeight;if(g._rffS!==s){g._rffS=s;cal(g)}})}):null;
 var t=0;function tous(){if(t)return;t=requestAnimationFrame(function(){t=0;document.querySelectorAll(SEL).forEach(function(g){if(!g._rff){g._rff=1;if(RO)RO.observe(g)}cal(g)})})}
 new MutationObserver(tous).observe(document.body,{childList:true,subtree:true});addEventListener("resize",tous);tous()})();
/* 8/12 RÈGLE Cyril « je n'aime pas du tout les blocs allongés… même s'il y a de la place tant pis » : sur tablette/PC (html.rfgr),
   les rangées de Tout l'Espace (et les dossiers Documents du chantier, tous écrans) ne dépassent pas la forme des tuiles de l'Accueil (hauteur ≤ 222/174 × largeur) ; le vide reste en bas. */
(function(){var R=222/174,f=0;
 function cal(){f=0;[].forEach.call(document.querySelectorAll("html.rfgr #f2m .rfmo,#chx .chw-sous .ch-dos"),un);[].forEach.call(document.querySelectorAll(TM),marge)}
 /* 8/12 23h26 Cyril « les textes touchent presque les bords » : la marge intérieure grandit avec la tuile,
    même proportion que la tuile de l'Accueil (18 px pour 174 px = 10,3 % du petit côté), jamais moins qu'avant. */
 var TM="#ep-creer>button,.rg-home:not([data-o])>.ch-stg>.ch-st,#xsheet .pl-t,#f2m .rfmo>.rf-bg,.rfga>.rftl,.rfga .rf-pt,#chx .chw-sous .ch-dos-t",RB=window.ResizeObserver?new ResizeObserver(go):null;
 function marge(t){if(!t.offsetParent)return;if(RB&&!t._rfMo){t._rfMo=1;try{RB.observe(t,{box:"border-box"})}catch(e){RB.observe(t)}}
  var w=t.offsetWidth,h=t.offsetHeight,p=Math.round(Math.min(w,h)*.103);
  if(t._rfP0==null){var cs=getComputedStyle(t);t._rfP0=Math.max(parseFloat(cs.paddingLeft)||0,parseFloat(cs.paddingTop)||0)}
  if(p>t._rfP0+1){if(t._rfP!==p){t._rfP=p;t.style.setProperty("padding",p+"px","important");t.style.setProperty("--rfp",p+"px")}}
  else if(t._rfP){t._rfP=0;t.style.removeProperty("padding");t.style.removeProperty("--rfp")}}
 var RO=window.ResizeObserver?new ResizeObserver(go):null;
 function un(m){if(!m.offsetParent)return;if(RO&&!m._rfRo){m._rfRo=1;RO.observe(m)}
  m.style.removeProperty("grid-template-rows");m.style.removeProperty("align-content");
  var cs=getComputedStyle(m),C=cs.gridTemplateColumns.split(" ").map(parseFloat),L=cs.gridTemplateRows.split(" ").map(parseFloat);
  if(!C.length||!(C[0]>0)||L.some(isNaN))return;var mx=Math.floor(C[0]*R);if(!L.some(function(h){return h>mx+1}))return;
  m.style.setProperty("grid-template-rows",L.map(function(h){return Math.min(h,mx)+"px"}).join(" "),"important");m.style.setProperty("align-content","start","important")}
 function go(){if(!f){f=1;requestAnimationFrame(cal)}}
 addEventListener("resize",go);document.addEventListener("DOMContentLoaded",go);
 try{new MutationObserver(go).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});new MutationObserver(go).observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}go()})();
