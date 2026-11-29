/* 29/11 (signalements 142, 143, 145, 146, 149) : sur l'iPhone de Cyril, certains boutons des fenêtres
   (Fermer, Enregistrer, Voir tous les réglages) ne recevaient jamais le « clic » après un toucher pourtant net.
   Filet de sécurité : si un toucher propre (doigt resté sur le bouton, peu bougé, court) n'est pas suivi
   d'un clic dans les 400 ms, on fait le clic nous-mêmes. Si le clic arrive normalement, rien ne change. */
(function(){
'use strict';
var d=document,att=null,dep=null;
function bouton(n){var b=n&&n.closest&&n.closest('button,[role=button]');return b&&!b.disabled&&b.getAttribute('aria-disabled')!=='true'?b:null}
d.addEventListener('touchstart',function(e){
  if(e.touches.length!==1){dep=null;return}var t=e.touches[0],b=bouton(e.target);
  dep=b?{b:b,x:t.clientX,y:t.clientY,t:Date.now()}:null},{passive:true,capture:true});
d.addEventListener('touchmove',function(e){if(!dep)return;var t=e.touches[0];
  if(Math.abs(t.clientX-dep.x)>12||Math.abs(t.clientY-dep.y)>12)dep=null},{passive:true,capture:true});
d.addEventListener('touchcancel',function(){dep=null},{passive:true,capture:true});
d.addEventListener('touchend',function(e){
  var s=dep;dep=null;if(!s||Date.now()-s.t>900)return;var t=e.changedTouches&&e.changedTouches[0];if(!t)return;
  var sous=d.elementFromPoint(t.clientX,t.clientY);if(!sous||!s.b.contains(sous)||!s.b.isConnected)return;
  var b=s.b;clearTimeout(att&&att.tm);
  att={b:b,tm:setTimeout(function(){if(!att||att.b!==b)return;att=null;
    if(!b.isConnected||b.disabled)return;
    try{window.PCTOUCHER=(window.PCTOUCHER||0)+1}catch(_){}
    b.click()},400)}},{passive:true,capture:true});
/* le vrai clic est arrivé : on annule le filet */
d.addEventListener('click',function(e){if(!att)return;var b=bouton(e.target);if(b===att.b||(att.b&&att.b.contains(e.target))){clearTimeout(att.tm);att=null}},true);
})();
