/* 29/11 (vidéo de Cyril : « les textes se décalent et changent de taille » à l'ouverture d'un écran)
   Quand un écran s'affiche, plusieurs modules le mettent en forme juste après (titres avec icône, blocs, tailles des
   sous-titres…), certains avec un petit délai : on voyait l'écran brut pendant 3 à 5 images, puis tout bougeait.
   Maintenant l'écran reste invisible le temps que ces retouches soient finies (dès qu'il ne bouge plus pendant 40 ms,
   0,18 s au plus), puis il apparaît d'un seul fondu, déjà à sa forme finale. */
(function(){
"use strict";
var d=document,CALME=40,MAX=180;
var st=d.createElement("style");
st.textContent="html body .view.vp-att{opacity:0!important;animation:none!important}"+
 "@media (prefers-reduced-motion:no-preference){html body .view.vp-in{animation:vpIn .34s ease-out both!important}}"+
 "@keyframes vpIn{from{opacity:.15}to{opacity:1}}";
d.head.appendChild(st);
function attendre(v){
  if(v._vp)return;v.classList.remove("vp-in");v.classList.add("vp-att");
  var t0=Date.now(),t=null,mo=null;
  function fin(){if(!v._vp)return;v._vp=null;clearTimeout(t);clearTimeout(v._vpMax);if(mo)mo.disconnect();
    v.classList.remove("vp-att");void v.offsetWidth;v.classList.add("vp-in")}/* vp-in reste posé : l'enlever relançait le fondu de base (l'écran repâlissait une fois) */
  function calme(){clearTimeout(t);t=setTimeout(fin,CALME)}
  v._vp=1;
  /* seuls les vrais changements comptent (certains modules reposent les mêmes classes en boucle) */
  mo=new MutationObserver(function(ms){if(Date.now()-t0>=MAX)return;for(var i=0;i<ms.length;i++){var m=ms[i];
    if(m.type!=="attributes"||m.oldValue!==m.target.getAttribute(m.attributeName)){calme();return}}});
  mo.observe(v,{childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:["class","hidden"]});
  calme();v._vpMax=setTimeout(fin,MAX)}
function brancher(){
  [].forEach.call(d.querySelectorAll("section.view"),function(v){
    var avant=v.hidden;
    new MutationObserver(function(){var h=v.hidden;if(avant&&!h)attendre(v);avant=h}).observe(v,{attributes:true,attributeFilter:["hidden"]})})}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",brancher);else brancher();
})();
