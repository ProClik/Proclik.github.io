/* 9/12 Cyril : « quand on change de page on a l'impression que tout saute et bouge, je n'ai pas cette impression
   d'application fluide et haut de gamme ». Démo (seulement avec ?fluide=1, ou localStorage pc-fluide=1) :
   1. Un seul bloc noir qui ne disparaît jamais : d'une page à l'autre il reste en place, sa hauteur glisse
      et seul son contenu change, en fondu (même chose pour la barre du bas).
   2. La tuile touchée grandit et devient la page ; au retour, la page rentre dans sa tuile.
   3. Un seul mouvement partout : même courbe douce, sans rebond, 0,38 s. Jamais deux pages visibles ensemble
      (9/12 iPad) : l'ancienne s'efface, puis la nouvelle arrive avec un petit mouvement (28 px de la droite,
      retour de la gauche ; depuis la tuile touchée ; 8 px vers le haut pour les onglets) ; les fenêtres
      montent du bas (240 px au plus) et redescendent à la fermeture.
   4. Rien ne bouge après l'arrivée : l'écran suivant n'est montré qu'une fois à sa forme finale
      (photos comprises, gris léger tant qu'une photo charge).
   5. La tuile s'enfonce un peu sous le doigt ; petite vibration sur les actions importantes.
   Technique : View Transitions (Safari 18+, Chrome 111+). Sinon, ou avec « réduire les animations » : simple fondu court. */
(function(){
"use strict";
var d=document,root=d.documentElement,W=window;
var Q=location.search;
/* 9/12 21h46 Cyril « on peut pas le faire de base ? » : actif pour tout le monde ; ?fluide=0 l'éteint sur l'appareil (pas de bouton : Cyril 21h48) */
var ON=(function(){try{return localStorage.getItem("pc-fluide")!=="0"}catch(e){return true}})();
if(/[?&]fluide=1/.test(Q)){ON=true;try{localStorage.setItem("pc-fluide","1")}catch(e){}}
if(/[?&]fluide=0/.test(Q)){ON=false;try{localStorage.setItem("pc-fluide","0")}catch(e){}}
if(!ON)return;
root.classList.add("rf-fluide");
var VT=typeof d.startViewTransition==="function";
var EASE="cubic-bezier(.32,.72,0,1)",DUR=380,OUT=120,DEL=110,IN=DUR-DEL;
var calme=function(){return !!(W.matchMedia&&W.matchMedia("(prefers-reduced-motion: reduce)").matches)};

/* ---------- styles ---------- */
var st=d.createElement("style");st.id="fluide-css";
st.textContent=
 /* 5. appui : la tuile s'enfonce un peu, revient en douceur */
 /* 25/12 : sauf les menus de la roue et les jours du nouvel Espace, que le doigt déplace (sinon le menu touché restait sur place pendant le glissé) */"html.rf-fluide :is(.rftl,.rfpile,.chw,.phx-t,.f2t,.f2 .tile,[data-rfb],.rf-go,.rfnu,.rf-plus,.pk):not(.v2-m):not(.v2-j){transition:transform .32s "+EASE+",background-color .25s,color .25s,width .3s}"+
 "html.rf-fluide :is(.rftl,.rfpile,.chw,.phx-t,.f2t,.f2 .tile):active{transform:scale(.965)!important;transition-duration:.12s}"+
 "html.rf-fluide :is([data-rfb],.rf-go,.rfnu,.rf-plus,button.pk):not(.v2-m):not(.v2-j):active{transform:scale(.92)!important;transition-duration:.12s}"+
 /* 4. les photos : gris léger tant qu'elles chargent, puis fondu */
 "html.rf-fluide img{background-color:rgba(120,120,128,.12)}"+
 "html.rf-fluide img.fl-charge{opacity:0}html.rf-fluide img.fl-pret{transition:opacity .3s ease-out}"+
 /* les anciennes animations d'ouverture (panneau Tout, fenêtres, pages) sont remplacées par le passage unique */
 "html.rf-fluide .f2.f2m.in,html.rf-fluide :is(#xsheet,.pcov,#ch-phv,.view,.f2m){animation:none!important}"+
 "html.rf-fluide .f2.f2m,html.rf-fluide .f2.f2ms{transition:none!important}html.rf-fluide .f2.f2ms{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}"+
 /* les View Transitions */
 "::view-transition-old(root),::view-transition-new(root){mix-blend-mode:normal}"+
 /* entre l'ancienne page et la nouvelle, le fond de page (pas le noir du body, qui sert à la bande de l'heure) */
 "::view-transition{background:var(--rf-bg,#F2F2F2)}"+
 "[data-fln=rf-noir]{view-transition-name:rf-noir!important}[data-fln=rf-barre]{view-transition-name:rf-barre!important}[data-fln=rf-tuile]{view-transition-name:rf-tuile!important}[data-fln=rf-fen]{view-transition-name:rf-fen!important}"+
 "::view-transition-group(*){animation-duration:"+DUR+"ms;animation-timing-function:"+EASE+"}"+
 "::view-transition-old(*),::view-transition-new(*){animation-duration:"+DUR+"ms;animation-timing-function:"+EASE+"}"+
 /* 9/12 iPad : plus jamais deux pages visibles ensemble. L'ancienne s'efface vite (OUT), puis la nouvelle
    arrive (IN, après DEL) avec un tout petit mouvement, le même sur iPhone et sur iPad (en px, pas en % de l'écran) */
 "::view-transition-group(rf-noir){z-index:5}"+
 "::view-transition-image-pair(rf-noir){overflow:hidden;background:var(--fl-noir,#262628);border-radius:0 0 var(--fl-r,24px) var(--fl-r,24px)}"+
 "::view-transition-old(rf-noir),::view-transition-new(rf-noir){height:auto;object-fit:none;object-position:top}"+
 "::view-transition-old(rf-noir){animation:flOut "+OUT+"ms ease-out both}"+
 "::view-transition-new(rf-noir){animation:flIn "+IN+"ms ease-out "+DEL+"ms both}"+
 "::view-transition-group(rf-barre){z-index:6}"+
 "::view-transition-old(rf-barre){animation:flOut "+OUT+"ms ease-out both}::view-transition-new(rf-barre){animation:flIn "+IN+"ms ease-out "+DEL+"ms both}"+
 /* même barre avant et après (seul l'onglet choisi change) : elle reste immobile, sans fondu */
 "html.fl-mbar::view-transition-old(rf-barre){display:none}html.fl-mbar::view-transition-new(rf-barre){animation:none}"+
 /* le bloc noir prend sa nouvelle hauteur un peu plus vite que la page n'apparaît : il ne cache plus la première rangée */
 "::view-transition-group(rf-noir){animation-duration:"+Math.round(DUR*.65)+"ms}"+
 "@keyframes flOut{to{opacity:0}}@keyframes flIn{from{opacity:0}}"+
 /* 9/12 16h (Cyril « encore plus de bug ») : plus jamais d'écran vide ni de page transparente.
    La nouvelle page, opaque, glisse PAR-DESSUS l'ancienne qui reste en place (elle recule juste un peu), comme sur iPhone et iPad */
 "@keyframes flPgIn{from{transform:translateX(100%)}}@keyframes flPgOut{to{transform:translateX(-22%)}}"+
 "@keyframes flRtIn{from{transform:translateX(-22%)}}@keyframes flRtOut{to{transform:translateX(100%)}}"+
 "html:is(.fl-page,.fl-tuile)::view-transition-old(root){animation:flPgOut "+DUR+"ms "+EASE+" both}"+
 "html:is(.fl-page,.fl-tuile)::view-transition-new(root){animation:flPgIn "+DUR+"ms "+EASE+" both;box-shadow:-10px 0 30px rgba(0,0,0,.10)}"+
 "html:is(.fl-retour,.fl-rentre)::view-transition-old(root){animation:flRtOut "+DUR+"ms "+EASE+" both;z-index:1;box-shadow:-10px 0 30px rgba(0,0,0,.10)}"+
 "html:is(.fl-retour,.fl-rentre)::view-transition-new(root){animation:flRtIn "+DUR+"ms "+EASE+" both}"+
 "html:is(.fl-tuile,.fl-rentre)::view-transition-group(rf-tuile){animation:none}html:is(.fl-tuile,.fl-rentre)::view-transition-old(rf-tuile),html:is(.fl-tuile,.fl-rentre)::view-transition-new(rf-tuile){display:none}"+
 /* 9/12 19h (Cyril : « les angles ne suivent pas » pendant le glissement) : UN seul fond noir pour tout le passage :
    il garde sa place, sa hauteur et ses coins glissent vers ceux de la nouvelle page ; dessus, seul le TEXTE change :
    l'ancien s'efface sur place, le nouveau arrive un peu de côté. Les pages glissent dessous. */
 /* 9/12 23h38 Cyril (vidéo « rien ne va ») : image blanche en changeant d'onglet = bloc noir resté transparent hors passage ; transparent seulement PENDANT le passage */"html:active-view-transition [data-fln-f]{background:transparent!important;box-shadow:none!important}"+
 "@keyframes flTxIn{from{transform:translateX(30%);opacity:0}60%{opacity:1}}@keyframes flTxRt{from{transform:translateX(-30%);opacity:0}60%{opacity:1}}"+
 "html:is(.fl-page,.fl-tuile,.fl-retour,.fl-rentre)::view-transition-old(rf-noir){animation:flOut 150ms ease-out both}"+
 "html:is(.fl-page,.fl-tuile)::view-transition-new(rf-noir){animation:flTxIn "+DUR+"ms "+EASE+" both}"+
 "html:is(.fl-retour,.fl-rentre)::view-transition-new(rf-noir){animation:flTxRt "+DUR+"ms "+EASE+" both}"+
 "::view-transition-group(rf-noir){animation-duration:"+DUR+"ms}"+
 "html.fl-onglet::view-transition-old(rf-noir){display:none}html.fl-onglet::view-transition-new(rf-noir){animation:none}"+
 /* la barre du bas ne glisse jamais : même barre = immobile ; barre différente = remplacée d'un coup, dès le début */
 "::view-transition-group(rf-barre){animation:none!important}::view-transition-old(rf-barre){display:none}::view-transition-new(rf-barre){animation:none!important}"+
 /* onglets de la barre du bas : la page change d'un coup, comme les onglets d'iPhone (seul le texte du bloc noir passe en fondu) */
 "html.fl-onglet::view-transition-old(root){display:none}html.fl-onglet::view-transition-new(root){animation:none}"+
 /* fenêtres : montent du bas sur toute la hauteur, opaques, et redescendent */
 "@keyframes flFenIn{from{transform:translateY(100%)}}@keyframes flFenOut{to{transform:translateY(100%)}}"+
 "html.fl-fen::view-transition-old(root),html.fl-fen::view-transition-new(root),html.fl-ferme::view-transition-old(root),html.fl-ferme::view-transition-new(root){animation:none}"+
 "html.fl-fen::view-transition-group(rf-fen){animation:none;z-index:9}html.fl-fen::view-transition-new(rf-fen){animation:flFenIn "+DUR+"ms "+EASE+" both}html.fl-fen::view-transition-old(rf-fen){display:none}"+
 "html.fl-ferme::view-transition-group(rf-fen){animation:none;z-index:9}html.fl-ferme::view-transition-old(rf-fen){animation:flFenOut "+DUR+"ms "+EASE+" both}html.fl-ferme::view-transition-new(rf-fen){display:none}"+
 /* rien */
 "html.fl-rien::view-transition-group(*),html.fl-rien::view-transition-old(*),html.fl-rien::view-transition-new(*){animation:none!important}"+
 "html.fl-rien::view-transition-old(*){display:none}"+
 "@media (prefers-reduced-motion: reduce){::view-transition-group(*){animation-duration:0s!important}"+
 "::view-transition-old(*),::view-transition-new(*){animation:flOut .18s ease-out both!important;transform:none!important;clip-path:none!important}"+
 "::view-transition-new(*){animation-name:flIn!important}}";
d.head.appendChild(st);
var dyn=d.createElement("style");dyn.id="fluide-dyn";d.head.appendChild(dyn);

/* ---------- ce qui est à l'écran ---------- */
function vis(e){if(!e||!e.isConnected)return false;var r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<=0||r.top>=innerHeight)return false;var cs=getComputedStyle(e);return cs.visibility!=="hidden"&&cs.display!=="none"&&+cs.opacity>.05}
function sombre(e){var c=getComputedStyle(e).backgroundColor,m=c.match(/[\d.]+/g);if(!m||(m.length>3&&+m[3]<.9))return false;return (+m[0])+(+m[1])+(+m[2])<200}
/* fenêtre ouverte : boîte fixe qui couvre presque tout l'écran, au-dessus de la page (pas le panneau « Tout », qui est un onglet) */
function fenetre(){var L=d.querySelectorAll("#ch-phv,#xsheet.on,.pcov:not([hidden]),.mo-pan.on,[role=dialog],.ctov,#vov-b.pdw-on,body>div,body>section");
  for(var i=L.length-1;i>=0;i--){var e=L[i];if(e.id==="f2m"||e.id==="rfnav"||e.id==="rfa-g"||e.id==="doigt"||/\bf2(ms|m|b)?\b/.test(e.className))continue;var cs=getComputedStyle(e);if(cs.position!=="fixed"||cs.display==="none"||cs.visibility==="hidden"||+cs.opacity<.5||e.hidden)continue;
    var r=e.getBoundingClientRect();if(r.width>=innerWidth*.9&&r.height>=innerHeight*.6&&r.top<innerHeight*.4)return e}return null}
/* le bloc noir du haut : boîte sombre collée en haut, sur toute la largeur */
/* (pas de elementFromPoint : il ne répond plus pendant la capture du passage) */
function tout(){var m=d.getElementById("f2m");return m&&!m.hidden&&root.classList.contains("f2m-on")?m:null}
function ecran(){return fenetre()||tout()||d.querySelector(".view.rf-act:not([hidden])")||d.querySelector("section.view:not([hidden])")}
function bloc(dans){var f=fenetre()||tout(),c=d.querySelectorAll(".rfb,.xhead,.rf-xhd,.f2m-h,.f2m header,#f2m>div");for(var i=0;i<c.length;i++){var e=c[i];if(!vis(e))continue;if(dans&&!dans.contains(e))continue;if(f&&!f.contains(e))continue;var r=e.getBoundingClientRect();
    if(r.top<=6&&r.top>-60&&r.width>=innerWidth-4&&r.height>50&&r.height<innerHeight*.8&&sombre(e))return e}return null}
function dessus(e){var f=fenetre();return !f||f.contains(e)}
/* la barre du bas : #rfnav, ou la barre d'outils de la fenêtre (Choisir / Prendre une photo…) */
function barre(){var f=fenetre();var c=[d.getElementById("rfout"),d.getElementById("rfnav")].concat([].slice.call(d.querySelectorAll(".rf-obar,.pcov-f,#vov-f")));
  for(var i=0;i<c.length;i++){var e=c[i];if(!e||!vis(e))continue;if(f&&!f.contains(e))continue;var r=e.getBoundingClientRect();if(r.bottom>innerHeight-140&&r.height<140&&dessus(e))return e}return null}
function titre(){var b=bloc();return b?b.textContent.replace(/\s+/g," ").replace(/[\d\s,.€%]+/g,"#").trim().slice(0,90):""}
function etat(){var v=d.querySelector("nav.nav [aria-selected=true]"),f=fenetre(),m=tout();
  return {v:v?v.dataset.v:"",f:f,fid:f?(f.id||f.className):"",t:titre(),m:!!m,k:(v?v.dataset.v:"")+"|"+(m?"tout":"")+"|"+titre()}}
/* une clé pour retrouver une tuile après un retour */
function cleTuile(e){var ds=e.dataset||{},k=[];for(var x in ds)if(x!=="pk"&&x!=="rfpx")k.push(x+"="+ds[x]);return k.length?k.join("&"):(e.textContent||"").replace(/\s+/g," ").trim().slice(0,40)}
function trouveTuile(cle){var L=d.querySelectorAll(".rftl,.rfpile,.chw,.phx-t,.f2t,.f2 .tile,button,[data-php]");for(var i=0;i<L.length;i++){if(vis(L[i])&&grosse(L[i])&&cleTuile(L[i])===cle)return L[i]}return null}
function grosse(e){var r=e.getBoundingClientRect();return r.width>=64&&r.height>=64&&!e.closest("#rfnav,.rfb")}
function tuileDe(t){var e=t.closest(".rftl,.rfpile,.chw,.phx-t,.f2t,.f2 .tile,[data-php],.cf-card,.cl-card,li,button,.pk");while(e&&!grosse(e)){e=e.parentElement&&e.parentElement.closest(".rftl,.chw,.phx-t,.f2t,[data-php],li,button,.pk")}return e}
function estRetour(t){var b=t.closest("button,a,[role=button],.pk");if(!b)return false;var s=((b.dataset&&(b.dataset.rfg||""))+" "+(b.getAttribute("aria-label")||"")+" "+b.className+" "+(b.title||"")).toLowerCase();
  return /back|retour|pr[ée]c[ée]dent|xclose|fermer|close/.test(s)||/^[‹<×✕]$/.test((b.textContent||"").trim())}

/* ---------- vibration (iPhone : petit retour du système par un interrupteur, Safari 18+) ---------- */
var VIB=null;function vibre(){try{if(navigator.vibrate){navigator.vibrate(8);return}if(!VIB){VIB=d.createElement("label");VIB.setAttribute("aria-hidden","true");VIB.style.cssText="position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none";VIB.innerHTML='<input type="checkbox" switch tabindex="-1">';d.body.appendChild(VIB)}VIB.click()}catch(e){}}
function important(t){var b=t.closest("button,a,[role=button]");if(!b)return false;var s=(b.textContent||"")+" "+(b.getAttribute("aria-label")||"");return /valider|enregistrer|prendre|envoyer|signer|ranger|cr[ée]er|ajouter|terminer|c.est bon/i.test(s)}

/* ---------- photos : gris léger puis fondu ---------- */
function veillePhoto(i){if(i._fl||i.complete)return;i._fl=1;i.classList.add("fl-charge");var f=function(){i.classList.add("fl-pret");i.classList.remove("fl-charge")};i.addEventListener("load",f,{once:true});i.addEventListener("error",f,{once:true})}
new MutationObserver(function(ms){ms.forEach(function(m){[].forEach.call(m.addedNodes,function(n){if(n.nodeType!==1)return;if(n.tagName==="IMG")veillePhoto(n);else [].forEach.call(n.querySelectorAll?n.querySelectorAll("img"):[],veillePhoto)})})}).observe(d.documentElement,{childList:true,subtree:true});

/* ---------- attendre que l'écran suivant soit à sa forme finale ---------- */
/* l'app retouche sans cesse des écrans cachés : on regarde seulement ce qui se VOIT (grille de points : quel élément, où, quel texte) */
var IDS=new WeakMap(),NID=0;function idDe(e){var i=IDS.get(e);if(!i){i=++NID;IDS.set(e,i)}return i}
function signature(){var E=ecran(),s="";if(!E)return "";var L=E.querySelectorAll("*"),k=0;for(var i=0;i<L.length&&k<260;i++){var e=L[i];if(e.children.length>6)continue;var r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<0||r.top>innerHeight)continue;k++;s+=Math.round(r.left)+","+Math.round(r.top)+","+Math.round(r.width)+","+Math.round(r.height)+";"}
  var b=bloc();if(b){var rb=b.getBoundingClientRect();s+="|"+Math.round(rb.height)+":"+b.textContent.length}var ba=barre();return root.className+"|"+(ba?ba.id+ba.getBoundingClientRect().height:"")+"|"+(E.id||E.className)+k+s}
/* 9/12 : les photos posées en fond (tuiles de la page Photos…) sont chargées et décodées AVANT de montrer la page,
   sinon les tuiles arrivaient grises puis la photo se posait après (400 ms au plus, comme les images) */
var FONDS={};function fonds(){var E=ecran()||d.body,att=false;[].forEach.call(E.querySelectorAll('[style*="background-image"]'),function(e){var m=/url\(["']?([^"')]+)["']?\)/.exec(e.getAttribute("style")||"");if(!m)return;var u=m[1];
  if(!(u in FONDS)){var r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||r.width<2)return;FONDS[u]=0;var im=new Image();im.src=u;(im.decode?im.decode():new Promise(function(ok){im.onload=ok})).then(function(){FONDS[u]=1},function(){FONDS[u]=1})}
  if(!FONDS[u])att=true});return att}
function pose(){return new Promise(function(res){var t0=performance.now(),der=t0,sig="";
  (function tic(){if(CAPT)roTic();var n=performance.now(),att=d.querySelector(".vp-att,.rfa-att"),g=signature();if(g!==sig){if(W.FLDBG&&sig){var i=0;while(i<g.length&&g[i]===sig[i])i++;console.log("FLDBG sig "+Math.round(n-t0)+" @"+i+" "+sig.slice(Math.max(0,i-30),i+30)+" => "+g.slice(Math.max(0,i-30),i+30))}sig=g;der=n}
    var photos=[].some.call(d.querySelectorAll("img"),function(i){return !i.complete&&i.src&&vis(i)})||fonds();
    if((n-t0>30&&n-der>=50&&!att&&(!photos||n-t0>260))||n-t0>300){if(W.FLDBG)console.log("FLDBG fin attente "+Math.round(n-t0)+" calme="+Math.round(n-der)+" att="+!!att+" photos="+photos);res()}else setTimeout(tic,15)})()})}

/* ---------- noms des morceaux qui traversent ---------- */
/* nom posé par un attribut (pas dans style=) : rf.js réécrit le style des blocs juste avant la capture et effaçait le nom */
var NOMS=[];function nomme(e,n){if(!e)return;e.setAttribute("data-fln",n);NOMS.push(e)}
/* pendant le mouvement, un bloc nommé ne doit pas être redessiné (le navigateur arrêterait tout net le passage) :
   on retient les réécritures (innerHTML) du bloc et de ses parents, et on les applique à la fin, d'un coup */
var DIH=Object.getOwnPropertyDescriptor(Element.prototype,"innerHTML"),GARDES=[];
function garde(){NOMS.forEach(function(e){for(var x=e;x&&x!==d.body&&x!==root;x=x.parentElement){if(x._flG)continue;(function(x){x._flG=1;GARDES.push(x);
  Object.defineProperty(x,"innerHTML",{configurable:true,get:function(){return x.hasOwnProperty("_flH")?x._flH:DIH.get.call(x)},set:function(v){x._flH=v}})})(x)}})}
function libere(){GARDES.forEach(function(x){delete x.innerHTML;x._flG=0;if(x.hasOwnProperty("_flH")){var v=x._flH;delete x._flH;DIH.set.call(x,v)}});GARDES=[]}
function oublie(){NOMS.forEach(function(e){e.removeAttribute("data-fln");e.removeAttribute("data-fln-f")});NOMS=[]}
function classe(t){root.classList.remove("fl-page","fl-retour","fl-tuile","fl-rentre","fl-fen","fl-ferme","fl-onglet","fl-rien","fl-mbar");if(t)root.classList.add("fl-"+t)}
function rect(e){var r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,r:parseFloat(getComputedStyle(e).borderTopLeftRadius)||0}}
/* 9/12 18h (Cyril « les coins qui se modifient ») : l'arrondi du bloc noir suit sa taille (règle des arrondis proportionnels) :
   pendant le passage il glisse de l'ancien au nouveau, en même temps que la hauteur, au lieu de sauter d'un coup */
var dynR=d.createElement("style");dynR.id="fluide-r";d.head.appendChild(dynR);var R0=0;
function rayon(b){return b?(parseFloat(getComputedStyle(b).borderBottomLeftRadius)||0):0}
function noirR(R1){dynR.textContent="@keyframes flR{from{border-radius:0 0 "+R0+"px "+R0+"px}to{border-radius:0 0 "+R1+"px "+R1+"px}}::view-transition-image-pair(rf-noir){border-radius:0 0 "+R1+"px "+R1+"px;animation:flR "+DUR+"ms "+EASE+" both}"}
function noirVars(b){if(!b)return;var cs=getComputedStyle(b);root.style.setProperty("--fl-noir",cs.backgroundColor);root.style.setProperty("--fl-r",(parseFloat(cs.borderBottomLeftRadius)||0)+"px")}

/* tuile qui devient page : la nouvelle page part de la taille et de la place de la tuile et grandit jusqu'à tout l'écran
   (seulement transform et opacity : le mouvement reste fluide même si le téléphone calcule encore) */
function cleTuileAnim(T){root.style.setProperty("--fl-ox",(T.x+T.w/2).toFixed(0)+"px");root.style.setProperty("--fl-oy",(T.y+T.h/2).toFixed(0)+"px")}

/* pendant la capture du passage, le navigateur ne dessine plus et ne lance plus les requestAnimationFrame :
   l'Espace en a besoin pour finir ses mises en forme, on les fait tourner sur une minuterie le temps de la capture */
var CAPT=false,rafO=W.requestAnimationFrame.bind(W),cafO=W.cancelAnimationFrame.bind(W),RAFP={},RAFN=0;
function rafLance(id,t){var r=RAFP[id];if(!r)return;delete RAFP[id];r.cb(t||performance.now())}
function rafMinu(id){var r=RAFP[id];if(r)r.t=setTimeout(function(){rafLance(id)},16)}
W.requestAnimationFrame=function(cb){var id=++RAFN,r={cb:cb};RAFP[id]=r;if(CAPT)rafMinu(id);else r.n=rafO(function(t){rafLance(id,t)});return id};
W.cancelAnimationFrame=function(id){var r=RAFP[id];if(!r)return;delete RAFP[id];if(r.n)cafO(r.n);if(r.t)clearTimeout(r.t)};
/* au début de la capture, ce qui attendait la prochaine image passe aussi sur la minuterie */
function rafCapture(){Object.keys(RAFP).forEach(function(id){var r=RAFP[id];if(r.n){cafO(r.n);r.n=0;rafMinu(id)}})}
/* pareil pour les ResizeObserver (arrondis, tailles des tuiles…) : pendant la capture, une minuterie regarde les tailles */
var RO0=W.ResizeObserver,ROS=[];
if(RO0){W.ResizeObserver=function(cb){var T=new Map(),ro=new RO0(function(E,o){
  /* après la capture, le navigateur renvoie les mêmes changements : on ne refait pas le travail déjà fait */
  var F=[].filter.call(E,function(e){var t=e.target,k=t.offsetWidth+"x"+t.offsetHeight;if(T.get(t)===k&&t._flv){t._flv=0;return false}t._flv=0;T.set(t,k);return true});if(F.length)cb(F,o)}),s={observe:function(t,o){T.set(t,"");ro.observe(t,o)},unobserve:function(t){T.delete(t);ro.unobserve(t)},disconnect:function(){T.clear();ro.disconnect()},cb:cb,T:T};ROS.push(s);return s}}
function roNote(){ROS.forEach(function(s){s.T.forEach(function(v,t){t._flv=0;s.T.set(t,t.isConnected?t.offsetWidth+"x"+t.offsetHeight:"")})})}
function roTic(){ROS.forEach(function(s){var E=[];s.T.forEach(function(v,t){if(!t.isConnected)return;var w=t.offsetWidth,h=t.offsetHeight,k=w+"x"+h;if(v!==k){s.T.set(t,k);t._flv=1;var cw=t.clientWidth,ch=t.clientHeight;E.push({target:t,contentRect:{x:0,y:0,top:0,left:0,width:cw,height:ch,right:cw,bottom:ch},borderBoxSize:[{inlineSize:w,blockSize:h}],contentBoxSize:[{inlineSize:cw,blockSize:ch}]})}});if(E.length)try{s.cb(E,s)}catch(e){}})}
/* ---------- le passage ---------- */
var REJOUE=false,EN=false,PILE=[];
/* 10/12 (Cyril « rien ne marche », Scanner du bloc noir de l'Accueil) : entre l'appui et le clic rejoué, l'Accueil peut se redessiner
   (pastilles remises à jour) : le bouton touché n'est plus dans la page et le clic se perdait. On rejoue alors sur le même bouton redessiné. */
function signe(t){var b=t.closest&&t.closest("button,a,[role=button],[data-rf],[data-rfp],[data-php],.rftl,.chw,.phx-t,.f2t,.pk");if(!b)return null;
  var A=[].filter.call(b.attributes,function(a){return a.name!=="class"&&a.name!=="style"&&a.name.indexOf("data-fln")!==0&&a.name!=="aria-pressed"&&a.name!=="aria-selected"&&a.name!=="tabindex"}).map(function(a){return a.name+"\u0001"+a.value});
  return {b:b,tag:b.tagName,A:A,txt:(b.textContent||"").trim().slice(0,80)}}
function cible(t,s){if(t.isConnected||!s)return t;if(s.b.isConnected)return s.b;
  var L=[].filter.call(d.getElementsByTagName(s.tag),function(x){if(!x.getClientRects().length)return false;
    for(var i=0;i<s.A.length;i++){var p=s.A[i].split("\u0001");if(x.getAttribute(p[0])!==p[1])return false}return true});
  if(L.length>1)L=L.filter(function(x){return (x.textContent||"").trim().slice(0,80)===s.txt});
  return L.length===1?L[0]:t}
function passe(e){var T0=performance.now(),t=e.target,sig=signe(t),av=etat(),tu=null,ret=estRetour(t),onglet=!!t.closest("#rfnav [data-rfb]")&&!t.closest("[data-rfb=plus]");
  if(!ret&&!onglet&&!av.f){tu=tuileDe(t);if(tu&&!grosse(tu))tu=null}
  if(important(t))vibre();
  var bA=av.f?null:bloc(),barA=barre(),T=tu?rect(tu):null,cleT=tu?cleTuile(tu):null;
  oublie();
  /* 9/12 19h (Cyril « les blocs noirs rétrécissent sur le côté, encore des bugs ») : la page entière, bloc noir compris, glisse d'un seul morceau.
     Seule la barre du bas reste en place quand c'est la même ; la tuile touchée n'est plus détachée (elle laissait un trou). */
  if(av.f){nomme(av.f,"rf-fen")}else{nomme(bA,"rf-noir");nomme(barA,"rf-barre")}
  noirVars(bA);R0=rayon(bA);classe("rien");
  var x=e.clientX,y=e.clientY,ev={bubbles:true,cancelable:true,view:W,clientX:x,clientY:y,screenX:e.screenX,screenY:e.screenY,detail:1};
  var vt;try{vt=d.startViewTransition(function(){
    oublie();roNote();CAPT=true;rafCapture();if(W.FLDBG)console.log("FLDBG cb",Math.round(performance.now()-T0));
    REJOUE=true;try{cible(t,sig).dispatchEvent(new MouseEvent("click",ev))}finally{REJOUE=false}
    return pose().then(function(){CAPT=false;if(W.FLDBG)console.log("FLDBG pose",Math.round(performance.now()-T0),String(d.elementFromPoint(100,30)&&d.elementFromPoint(100,30).className));var ap=etat(),bB=ap.f?null:bloc(),barB=barre(),type;
      if(ap.f&&ap.f!==av.f&&(!av.f||ap.fid!==av.fid)){type="fen";nomme(ap.f,"rf-fen")}
      else if(av.f&&!ap.f){type="ferme"}
      else if(ap.k===av.k&&!!ap.f===!!av.f){type="rien"}
      else{
        var i=PILE.lastIndexOf(ap.k);
        if(onglet||(ap.m!==av.m&&!tu)){type="onglet";PILE=[ap.k]}
        else if(ret||i>-1&&i===PILE.length-2){type="retour";var sv=PILE.length>1?PILE[PILE.length-1]:null;PILE=PILE.slice(0,i>-1?i+1:Math.max(1,PILE.length-1));if(!PILE.length)PILE=[ap.k];
          var tt=sv&&TUILES[sv]?trouveTuile(TUILES[sv]):null;if(tt){type="rentre";cleTuileAnim(rect(tt),0)}}
        else{if(!PILE.length)PILE=[av.k];PILE.push(ap.k);type=tu?"tuile":"page";if(tu)TUILES[ap.k]=cleT}
        if(type==="tuile")cleTuileAnim(T,bB?bB.getBoundingClientRect().bottom:0);
        nomme(barB,"rf-barre");if(bB&&bA){noirVars(bB);var rB=rayon(bB);nomme(bB,"rf-noir");bB.setAttribute("data-fln-f","1");noirR(rB)}}
      if(type==="fen"||type==="ferme"){/* l'écran dessous ne bouge pas : seul la fenêtre glisse */}
      classe(type);root.classList.toggle("fl-mbar",!!barB&&barB===barA);W.PCFluide.dernier=type;if(W.FLDBG)console.log("FLDBG",type,av.k,"->",ap.k,Math.round(performance.now()-T0)+"ms")})})}catch(er){REJOUE=true;try{cible(t,sig).dispatchEvent(new MouseEvent("click",ev))}finally{REJOUE=false}return}
  EN=true;W.PCFluide.vt=vt;vt.ready.then(function(){if(W.FLDBG)console.log('FLDBG ready n='+d.getAnimations().filter(function(a){return a.effect&&a.effect.pseudoElement}).length+' noms='+NOMS.map(function(e){return e.getAttribute('data-fln')+':'+(e.id||e.className).slice(0,20)}).join(','))},function(er){if(W.FLDBG)console.log('FLDBG saute '+er.message)});var TR=0;vt.ready.then(function(){TR=performance.now();if(W.FLDBG)console.log('FLDBG taille '+root.className+' :: '+d.getAnimations().filter(function(a){return a.effect&&a.effect.pseudoElement}).map(function(a){return a.effect.pseudoElement.replace('::view-transition-','')+'='+(a.animationName||'?')+'/'+Math.round(a.effect.getComputedTiming().endTime)}).join(' '))});vt.finished.then(function(){if(W.FLDBG)console.log('FLDBG fini apres '+Math.round(performance.now()-TR)+'ms '+innerWidth+'x'+innerHeight+' '+root.clientWidth+'x'+root.clientHeight+' '+(W.visualViewport?visualViewport.width+'x'+visualViewport.height:''))});if(W.FLDBG)vt.ready.then(function(){setTimeout(function(){console.log('FLDBG anims '+d.getAnimations().filter(function(a){return a.effect&&a.effect.pseudoElement}).map(function(a){return a.effect.pseudoElement+':'+(a.animationName||'')+'@'+Math.round(a.currentTime)+'/'+a.playState}).join(' ')+' | '+dyn.textContent.slice(0,200))},120)});
  /* fermeture : l'ancienne fenêtre est nommée avant la capture */
  vt.ready.then(garde,function(){});vt.finished.then(fin,fin);function fin(){libere();EN=false;CAPT=false;oublie();classe(null)}}
var TUILES={};
/* fermeture d'une fenêtre : nommer la fenêtre AVANT la capture de l'ancien écran */
d.addEventListener("click",function(e){
  if(W.FLDBG)console.log("FLDBG clic "+(e.target.className||e.target.tagName)+" rejoue="+REJOUE+" trusted="+e.isTrusted+" EN="+EN);
  if(REJOUE||!e.isTrusted||!VT||calme()&&false)return;
  if(!root.classList.contains("rf"))return;
  var t=e.target;if(!t||!t.closest||t.closest("input,textarea,select,[contenteditable],label"))return;
  var b=t.closest("button,a,[role=button],.pk,[data-rf],[data-rfp],[data-php],.rftl,.chw,.phx-t,.f2t");if(!b)return;
  if(b.tagName==="A"&&b.target==="_blank")return;
  /* 10/12 : toucher la bande des jours du bloc noir de l'Accueil = on reste sur place : pas de passage */
  if(t.closest(".rfa .rfwk"))return;
  /* 24/12 la roue a ses propres mouvements (menus qui glissent, fondu de la page) : pas de passage par-dessus */
  if(t.closest("#rx,#rx-plus,.rx-mc,.rx-oc,.rx-gt"))return;
  /* 31/12 12h28 vidéo Cyril (« les blocs sautent », « changement de page pas fluide ») : le nouvel Espace a ses propres mouvements
     (roue, pages qui glissent, cartes qui s'ouvrent, fenêtres qui montent). Ce passage gelait l'écran (photo) jusqu'à la fin du mouvement
     puis montrait l'arrivée d'un coup en fondu : on ne passe plus par-dessus ce qui est à lui (#v2 et ses éléments v2-…) */
  if(t.closest("#v2,#v2-plus,[class^='v2-'],[class*=' v2-']"))return;
  if(EN){return}
  e.preventDefault();e.stopImmediatePropagation();passe(e)},true);
W.PCFluide={dernier:null,vt:null,vibre:vibre,en:function(){return EN},_etat:etat,_bloc:bloc,_barre:barre,_fen:fenetre};
})();
