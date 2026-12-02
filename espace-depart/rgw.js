/* 2/12 Cyril : Réglages gardés en liste (avec la phrase d'explication), seulement habillés comme les widgets : rgw.js pose la classe rgw-on, rgw.css fait le reste. */
(function(){'use strict';var d=document,$=function(s,r){return (r||d).querySelector(s)};
function ranger(){var x=$('#xsheet'),b=$('#x-in');if(!x||!b)return;var on=x.classList.contains('on')&&!!$('#rg-moi',b);
 x.classList.toggle('rgw-on',on);if(!on)return;}
var tm=0;function plus(){if(!tm)tm=setTimeout(function(){tm=0;ranger()},30)}
function go(){var x=$('#xsheet');if(!x)return setTimeout(go,300);new MutationObserver(plus).observe(x,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});ranger()}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go()})();
