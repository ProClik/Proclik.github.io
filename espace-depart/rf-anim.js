/* 5/12 (Cyril, vidéo 8h24) : « quand on change de menu ou de fenêtre, les blocs saccadent et sautent, avec le blanc
   qui revient entre chaque changement ; je veux une petite animation : le bloc prend sa place par rapport à l'ancienne
   page (il descend ou monte) avec légèreté, pareil pour les textes, les chiffres partent de 0 — digne d'une grande appli ».
   Style premium minimaliste (règle 4/12) : une seule courbe douce, sans rebond, sans flou.
   1. Le bloc noir ne disparaît jamais : un bloc « relais » garde la hauteur de l'ancienne page puis glisse jusqu'à la
      hauteur de la nouvelle ; le contenu du bloc arrive ensuite (léger fondu qui monte de 8 px, l'un après l'autre).
   2. Les tuiles et cartes en dessous arrivent l'une après l'autre (fondu + 14 px).
   3. Les montants (le grand chiffre du bloc, les chiffres des tuiles) comptent depuis 0.
   Pages (barre du bas) et fenêtres pleine page (#xsheet.rf-plein). Seulement le nouveau style sur téléphone. */
(function(){
"use strict";
var d=document,root=d.documentElement,W=window;
var EASE="cubic-bezier(.32,.72,0,1)";
var calme=W.matchMedia&&W.matchMedia("(prefers-reduced-motion: reduce)").matches;
/* 27/12 (vidéo Cyril) : sous le nouvel Espace, le bloc « relais » de l'Espace d'avant passait par-dessus (bande noire en haut à l'ouverture de Mon compte) : coupé */
function actif(){return !calme&&!root.classList.contains("v2")&&!W.PC_V2&&!root.classList.contains("rf-fluide")&&root.classList.contains("rf")&&root.classList.contains("rfpg-on")&&root.classList.contains("rfp")}
var st=d.createElement("style");
/* l'ancien fondu (vue-prete.js / style-n1.css) partait d'un écran blanc puis d'un bloc gris : retiré en nouveau style */
st.textContent="html.rf.rfp.rfpg-on body .view:not([hidden]),html.rf.rfp.rfpg-on body .view.vp-in{animation:none!important}"+
 "html.rf.rfp.rfpg-on.f2on body #xsheet.sheet.on>:is(.xhead,#x-in){animation:none!important}"+
 "html.rf.rfp.rfpg-on body #xsheet.rfa-att>:not(.xhead){opacity:0!important}html.rf.rfp.rfpg-on body .view.vp-att{opacity:1!important}html.rf.rfp.rfpg-on body .view.vp-att>*{visibility:hidden}"+
 "@keyframes rfaUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}"+
 ".rfa-in>:is(.rfa-h,.rfb,.xhead)>*{animation:rfaUp .34s cubic-bezier(.32,.72,0,1) both;animation-delay:var(--rfa-d,0ms)}"+
 ".rfa-in>:is(.rfa-h,.rfb,.xhead)>*:nth-child(2){animation-delay:calc(var(--rfa-d,0ms) + 40ms)}.rfa-in>:is(.rfa-h,.rfb,.xhead)>*:nth-child(3){animation-delay:calc(var(--rfa-d,0ms) + 80ms)}"+
 ".rfa-in>:is(.rfa-h,.rfb,.xhead)>*:nth-child(4){animation-delay:calc(var(--rfa-d,0ms) + 120ms)}.rfa-in>:is(.rfa-h,.rfb,.xhead)>*:nth-child(n+5){animation-delay:calc(var(--rfa-d,0ms) + 160ms)}"+
 "#rfa-g{position:fixed;left:0;right:0;top:0;z-index:2147483000;pointer-events:none;border-radius:0 0 var(--rf-coin,32px) var(--rf-coin,32px);display:none;will-change:height}";
d.head.appendChild(st);
var G=null;function ghost(){if(!G){G=d.createElement("div");G.id="rfa-g";d.body.appendChild(G)}return G}
function sombre(e){var c=getComputedStyle(e).backgroundColor,m=c.match(/[\d.]+/g);if(!m||(m.length>3&&+m[3]<.9))return false;return (+m[0])+(+m[1])+(+m[2])<200}
/* le bloc noir du haut de ce qui est à l'écran : première boîte sombre collée en haut, sur toute la largeur */
function bloc(scope){if(!scope)return null;var L=scope.querySelectorAll("#rfpgh .rfb,.xhead,.rfb,.rfx,header,div,section");
  for(var i=0;i<L.length&&i<400;i++){var e=L[i];if(!e.offsetParent&&getComputedStyle(e).position!=="fixed")continue;var r=e.getBoundingClientRect();
    if(r.top<=6&&r.top>-40&&r.width>=innerWidth-4&&r.height>60&&r.height<innerHeight*.75&&sombre(e))return e}return null}
var dernier={h:0,c:""};
function note(b){if(!b)return;var r=b.getBoundingClientRect();if(r.height>40){dernier.h=r.bottom;dernier.c=getComputedStyle(b).backgroundColor}}
function ecran(){var m=d.getElementById("f2m");if(m&&!m.hidden)return m;var x=d.getElementById("xsheet");if(x&&x.classList.contains("on")&&x.classList.contains("rf-plein"))return x;
  return d.querySelector(".view.rf-act:not([hidden])")||d.querySelector("section.view:not([hidden])")}
/* ---------- chiffres qui comptent depuis 0 ---------- */
var NUM=/^(\d{1,3}(?:[\s  ]?\d{3})*)(,\d{1,2})?$/;
function compte(el,delai){if(el._rfaN)return;var tn=null;for(var i=0;i<el.childNodes.length;i++){var n=el.childNodes[i];if(n.nodeType===3&&n.nodeValue.trim()){tn=n;break}}
  if(!tn)return;var brut=tn.nodeValue,t=brut.trim().replace(/\s*€$/,"");var m=t.match(NUM);if(!m)return;
  var dec=m[2]?m[2].length-1:0,v=parseFloat(m[1].replace(/[\s  ]/g,"")+(m[2]?"."+m[2].slice(1):""));if(!(v>0))return;
  var fin=brut,euro=/€\s*$/.test(brut),pre=brut.match(/^\s*/)[0],suf=brut.match(/\s*$/)[0];
  var fmt=function(x){return pre+x.toLocaleString("fr-FR",{minimumFractionDigits:dec,maximumFractionDigits:dec})+(euro?" €":"")+suf};
  el._rfaN=1;var dur=Math.min(1100,650+String(Math.round(v)).length*40),dl=delai||0;
  tn.nodeValue=fmt(0);
  /* le temps vient d'une animation (même horloge que le reste : tout reste en phase) */
  var an;try{an=el.animate([{opacity:1},{opacity:1}],{duration:dur,delay:dl})}catch(x){tn.nodeValue=fin;el._rfaN=0;return}
  function pas(){var ct=an.currentTime;var k=ct==null?1:Math.max(0,Math.min(1,(ct-dl)/dur));k=1-Math.pow(1-k,4);
    if(!tn.isConnected){el._rfaN=0;return}
    if(k<1){tn.nodeValue=fmt(v*k);requestAnimationFrame(pas)}else{tn.nodeValue=fin;el._rfaN=0}}
  requestAnimationFrame(pas)}
function chiffres(scope,blocH,delai){var L=scope.querySelectorAll(".rfh-n,b,strong,.big,[class*='-n'],[class*='mt'],span,div");var k=0;
  for(var i=0;i<L.length&&k<8;i++){var e=L[i];if(!e.offsetParent||e.closest(".chag-w")||/→/.test(e.textContent))continue; /* 7/12 : les jours du planning du chantier et les dates ne comptent pas */var r=e.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight-90)continue;
    var fs=parseFloat(getComputedStyle(e).fontSize);var dansBloc=blocH&&blocH.contains(e);if(fs<(dansBloc?20:18))continue;
    var tx=0;for(var j=0;j<e.childNodes.length;j++){var n=e.childNodes[j];if(n.nodeType===3&&n.nodeValue.trim())tx++}if(tx!==1)continue;
    var before=e._rfaN;compte(e,delai);if(e._rfaN&&!before)k++}}
/* ---------- les tuiles et cartes en dessous ---------- */
function cartes(scope,blocH){var out=[],L=scope.querySelectorAll("button,a,div,li,article,section");
  for(var i=0;i<L.length&&out.length<16;i++){var e=L[i];if(blocH&&(blocH.contains(e)||e.contains(blocH)))continue;if(!e.offsetParent)continue;
    var r=e.getBoundingClientRect();if(r.width<70||r.height<34||r.top>innerHeight-80||r.bottom<(blocH?blocH.getBoundingClientRect().bottom-4:0))continue;if(r.width>innerWidth-4&&r.height>innerHeight*.5)continue;
    if(out.some(function(o){return o.contains(e)}))continue;if(e.closest("#rfnav"))continue;
    var cs=getComputedStyle(e),bg=cs.backgroundColor,m=bg.match(/[\d.]+/g);var plein=m&&!(m.length>3&&+m[3]<.05);
    if(!plein||parseFloat(cs.borderTopLeftRadius)<12)continue;out.push(e)}
  out.sort(function(a,b){var ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();return (ra.top-rb.top)||(ra.left-rb.left)});return out}
function arrive(els,depart,pas,dy,dur){var now=Date.now();els=els.filter(function(e){if(e._rfa&&now-e._rfa<1500)return false;e._rfa=now;return true});els.forEach(function(e,i){try{e.animate([{opacity:0,transform:"translateY("+dy+"px)"},{opacity:1,transform:"none"}],{duration:dur,delay:depart+i*pas,easing:EASE,fill:"backwards"})}catch(x){}})}
/* ---------- la transition ---------- */
var enCours=0;
function joue(cible){L("joue",cible&&cible.id);if(!actif()||!cible)return;var id=++enCours;
  /* attendre que la page soit à sa forme finale (vue-prete.js la retient au plus 0,18 s) */
  var t0=Date.now();(function attends(){if(id!==enCours)return;if(cible.classList.contains("vp-att")&&Date.now()-t0<260){requestAnimationFrame(attends);return}
    var tb=performance.now();var b=bloc(cible);if(cible.classList.contains("rfa-att")){cible.classList.remove("rfa-att");void cible.offsetWidth}L("bloc ms",Math.round(performance.now()-tb));if(W.RFADBG)console.log("RFA bloc",cible.id,!!b,"t="+Math.round(performance.now()-W.__t0));if(!b){L("pas de bloc",cible.id);if(G)G.style.display="none";return}
    var rb=b.getBoundingClientRect(),h1=rb.bottom,h0=dernier.h||0,coul=getComputedStyle(b).backgroundColor;
    var enfants=[].slice.call(b.children).filter(function(e){return e.offsetParent&&e.getBoundingClientRect().height>0});
    if(enfants.length===1&&enfants[0].children.length>1)enfants=[].slice.call(enfants[0].children).filter(function(e){return e.offsetParent});
    L("mesure",cible.id,"h0",h0,"h1",h1);clearTimeout(G&&G._t);var dur=h0&&Math.abs(h1-h0)>2?Math.min(480,300+Math.abs(h1-h0)*.5):0;
    if(dur){var g=ghost();g.style.background=coul;g.style.height=h0+"px";g.style.display="block";
      var a=g.animate([{height:h0+"px"},{height:h1+"px"}],{duration:dur,easing:EASE,fill:"forwards"});
      a.onfinish=function(){if(id===enCours){g.style.display="none"}try{a.cancel()}catch(x){}}}
    else if(G)G.style.display="none";
    var dep=dur?dur-40:0;if(W.RFADBG)console.log("RFA joue",cible.id,"t="+Math.round(performance.now()-W.__t0),"h0="+h0,"h1="+h1,"dur="+dur,"enfants="+enfants.length,"b="+b.className);
    /* le contenu du bloc : par classe CSS sur le parent stable (rf.js peut redessiner le bloc pendant l'arrivée) */
    [].forEach.call(d.querySelectorAll(".rfa-h"),function(x){x.classList.remove("rfa-h")});[].forEach.call(d.querySelectorAll(".rfa-in"),function(x){x.classList.remove("rfa-in")});
    var P=b.parentNode;b.classList.add("rfa-h");P.style.setProperty("--rfa-d",dep+"ms");P.classList.add("rfa-in");
    /* fin de l'arrivée : réglée sur la même horloge que les animations */
    try{var fa=P.animate([{opacity:1},{opacity:1}],{duration:dep+700});fa.onfinish=function(){if(P.classList.contains("rfa-in")&&P.style.getPropertyValue("--rfa-d")===dep+"ms")P.classList.remove("rfa-in")}}catch(x){}
    var tc=performance.now();var CC=cartes(cible,b);L("cartes ms",Math.round(performance.now()-tc),CC.length);
    /* même écran redessiné juste après (fenêtre posée par-dessus) : le nouveau contenu arrive tout de suite, sans trou blanc */
    var vite=joue.der===cible&&Date.now()-joue.t<1200;joue.der=cible;joue.t=Date.now();
    if(vite)arrive(CC,0,20,6,220);else arrive(CC,dur?Math.round(dur*.45):60,35,14,420);
    chiffres(cible,b,dep);
    note(b)})()}
/* dès que la page change : le bloc relais se pose tout de suite à la hauteur de l'ancien bloc (jamais d'écran blanc) */
function L(){if(W.RFADBG)console.log("RFA "+Math.round(performance.now())+" "+[].join.call(arguments," "))}
function pose(){L("pose",dernier.h);if(!dernier.h)return;var g=ghost();g.getAnimations().forEach(function(a){a.cancel()});g.style.background=dernier.c||"#262628";g.style.height=dernier.h+"px";g.style.opacity="1";g.style.display="block";
  clearTimeout(g._t);g._t=setTimeout(function(){if(g.style.display==="block"&&!g.getAnimations().length){var a=g.animate([{opacity:1},{opacity:0}],{duration:220,easing:"ease-out",fill:"forwards"});a.onfinish=function(){g.style.display="none";a.cancel()}}},1600)}
function surVue(v){if(!actif())return;pose();joue(v)}
/* la page qu'on quitte : on garde la hauteur de son bloc juste avant le changement */
d.addEventListener("click",function(){if(!actif())return;var e=ecran();if(e)note(bloc(e))},true);
d.addEventListener("touchstart",function(){if(!actif())return;var e=ecran();if(e)note(bloc(e))},{capture:true,passive:true});
function brancher(){
  [].forEach.call(d.querySelectorAll("section.view"),function(v){var avant=v.hidden;
    new MutationObserver(function(){var h=v.hidden;if(avant&&!h)surVue(v);avant=h}).observe(v,{attributes:true,attributeFilter:["hidden"]})});
  var x=d.getElementById("xsheet");if(x){var on=x.classList.contains("on"),t=null;
    new MutationObserver(function(){var o=x.classList.contains("on");if(o&&!on){if(actif()&&(x.getBoundingClientRect().top<60||x.offsetTop<60)){pose();x.classList.add("rfa-att");clearTimeout(x._att);x._att=setTimeout(function(){x.classList.remove("rfa-att")},1500)}clearTimeout(t);t=setTimeout(function(){if(x.classList.contains("rf-plein"))joue(x)},30)}
      else if(!o&&on){var v=d.querySelector(".view.rf-act:not([hidden])");if(v)setTimeout(function(){joue(v)},20)}on=o}).observe(x,{attributes:true,attributeFilter:["class"]});
    /* fenêtre posée par-dessus une autre (même #xsheet, nouveau contenu) */
    var xin=d.getElementById("x-t");if(xin)new MutationObserver(function(){if(x.classList.contains("on")&&x.classList.contains("rf-plein")){clearTimeout(t);t=setTimeout(function(){joue(x)},30)}}).observe(xin,{childList:true,characterData:true,subtree:true})}
  /* le panneau « Tout l'Espace » (#f2m) */
  var m=d.getElementById("f2m");if(m){var mh=m.hidden;new MutationObserver(function(){var h=m.hidden;if(mh&&!h&&actif()){pose();joue(m)}else if(!mh&&h&&actif()){var v=d.querySelector(".view.rf-act:not([hidden])");if(v&&!(d.getElementById("xsheet")||{classList:{contains:function(){return false}}}).classList.contains("on")){pose();setTimeout(function(){joue(v)},20)}}mh=h}).observe(m,{attributes:true,attributeFilter:["hidden"]})}
  setTimeout(function(){var e=ecran();if(e&&actif())joue(e)},900)}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",brancher);else brancher();
W.RFANIM={joue:joue};
})();
