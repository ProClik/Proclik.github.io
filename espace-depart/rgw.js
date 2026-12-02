/* 2/12 Cyril : Réglages en widgets, tout sur une page : chaque réglage devient une tuile (icône en couleur, nom),
   les groupes Mon équipe et Aide côte à côte. Rien n'est recopié : on déplace seulement, les boutons gardent leurs actions. */
(function(){'use strict';var d=document,$=function(s,r){return (r||d).querySelector(s)};
function ranger(){var x=$('#xsheet'),b=$('#x-in');if(!x||!b)return;var on=x.classList.contains('on')&&!!$('#rg-moi',b);
 x.classList.toggle('rgw-on',on);if(!on)return;
 var et=$('#rg-equ-t',b),eg=$('#rg-equ',b),at=$('#rg-aide-t',b),ag=$('#rg-aide',b);
 if(et&&eg&&at&&ag&&!$('.rgw-duo',b)){var duo=d.createElement('div');duo.className='rgw-duo';
  var c1=d.createElement('div'),c2=d.createElement('div');c1.className=c2.className='rgw-col';
  et.parentNode.insertBefore(duo,et);c1.appendChild(et);c1.appendChild(eg);c2.appendChild(at);c2.appendChild(ag);duo.appendChild(c1);duo.appendChild(c2);
  var af=$('#rg-aff',b);if(af&&af.nextSibling)af.parentNode.insertBefore(duo,af.nextSibling)}}
var tm=0;function plus(){if(!tm)tm=setTimeout(function(){tm=0;ranger()},30)}
function go(){var x=$('#xsheet');if(!x)return setTimeout(go,300);new MutationObserver(plus).observe(x,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});ranger()}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go()})();
