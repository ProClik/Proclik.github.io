/* 11/12 nouveau style, fil « Réglages et Mes options » : ce que le CSS seul ne peut pas faire.
   - Ma TVA : « Enregistrer » descend dans la barre du bas de la fenêtre (comme toutes les fenêtres où l'on modifie), le même bouton, branché pareil ;
   - Mes options : les options en liste ; si tout ne tient pas au-dessus de la barre du bas, pages ‹ 1 / 2 › (aucune page ne défile).
   Rien n'est retiré ni rebranché : on déplace et on range les vrais éléments. */
(function(){'use strict';
var d=document,R=d.documentElement,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
function ns(){return R.classList.contains('ns')}
var OKI='<svg viewBox="0 0 24 24" aria-hidden="true" class="rfpi"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.3l2.4 2.4 4.6-5"/></svg>';

/* ---------- Ma TVA : Enregistrer dans la barre du bas ---------- */
function tva(){if(!ns())return;var ok=$('#x-in #ftva-ok'),ft=$('#x-foot');if(!ok||!ft)return;
 ok.removeAttribute('style');ok.classList.add('rfpd-p');if(!ok.querySelector('svg'))ok.innerHTML=OKI+'<span>Enregistrer</span>';
 ft.hidden=false;ft.appendChild(ok)}

/* ---------- Mes options : pages quand tout ne tient pas ---------- */
var PG=0;
function opts(){var p=$('.mo-pan');if(!p||!ns())return;var b=$('.mo-boite',p);if(!b)return;
 var T=$$('.mq-tuiles>.mq-t',b);if(!T.length)return;
 var bar=$('.ns-mopg',b);
 T.forEach(function(t){t.classList.remove('ns-pgx')});if(bar)bar.hidden=true;
 /* la place : jusqu'au haut de la barre du bas */
 var nav=$('#rfnav'),nr=nav&&nav.getBoundingClientRect(),lim=nr&&nr.height&&nr.top>innerHeight/2?nr.top-8:innerHeight-8;
 var der=T[T.length-1];if(der.getBoundingClientRect().bottom<=lim){PG=0;return}
 if(!bar){bar=d.createElement('div');bar.className='ns-mopg';bar.innerHTML='<button type="button" data-p="-1" aria-label="Page précédente">‹</button><span></span><button type="button" data-p="1" aria-label="Page suivante">›</button>';b.appendChild(bar);
  bar.addEventListener('click',function(e){var x=e.target.closest('button');if(!x||x.disabled)return;e.stopPropagation();PG+=+x.dataset.p;opts()})}
 bar.hidden=false;
 /* combien de rangées tiennent sur une page : on retire depuis la fin jusqu'à ce que la barre ‹ › passe au-dessus de la barre du bas */
 var n=T.length;while(n>1){T.forEach(function(t,i){t.classList.toggle('ns-pgx',i>=n)});cache(b);if(bar.getBoundingClientRect().bottom<=lim)break;n--}
 var Np=Math.ceil(T.length/n);if(PG>=Np)PG=Np-1;if(PG<0)PG=0;
 T.forEach(function(t,i){t.classList.toggle('ns-pgx',Math.floor(i/n)!==PG)});cache(b);
 $('span',bar).textContent=(PG+1)+' / '+Np;$('[data-p="-1"]',bar).disabled=PG===0;$('[data-p="1"]',bar).disabled=PG>=Np-1}
/* un groupe dont toutes les rangées sont sur une autre page disparaît avec son titre */
function cache(b){$$('.mq-tuiles',b).forEach(function(g){var vide=!$$('.mq-t',g).some(function(t){return !t.classList.contains('ns-pgx')});g.style.display=vide?'none':'';var s=g.previousElementSibling;if(s&&s.classList.contains('mq-sec'))s.style.display=vide?'none':''})}

/* ---------- fenêtres en lignes (Qui voit quoi…) : pages ‹ 1 / 2 › si toutes les lignes ne tiennent pas au-dessus de la barre du bas ---------- */
var LPG=0,LK='';
function lignes(){var G=$$('#xsheet.on #x-in .ns-lg');if(!G.length||!ns())return;var g=G[G.length-1],T=$$('#xsheet.on #x-in .ns-lg>.ns-lr');if(!T.length)return;
 var vide=function(){G.forEach(function(x){var v=!$$('.ns-lr',x).some(function(t){return !t.hidden});x.hidden=v;var s=x.previousElementSibling;if(s&&s.classList.contains('ns-lgt'))s.hidden=v})};
 var k=$('#x-t')?$('#x-t').textContent:'';if(k!==LK){LK=k;LPG=0}
 var bar=g.nextElementSibling;if(!bar||!bar.classList.contains('ns-lgpg'))bar=null;
 T.forEach(function(t){t.hidden=false});vide();if(bar)bar.hidden=true;
 var ft=$('#x-foot'),fr=ft&&!ft.hidden&&ft.getBoundingClientRect(),xi=$('#x-in').getBoundingClientRect(),lim=Math.min(xi.bottom,fr&&fr.height?fr.top:innerHeight)-6;
 if(T[T.length-1].getBoundingClientRect().bottom<=lim){LPG=0;return}
 if(!bar){bar=d.createElement('div');bar.className='ns-lgpg';bar.innerHTML='<button type="button" data-p="-1" aria-label="Page précédente">‹</button><span></span><button type="button" data-p="1" aria-label="Page suivante">›</button>';g.parentNode.insertBefore(bar,g.nextSibling);
  bar.addEventListener('click',function(e){var x=e.target.closest('button');if(!x||x.disabled)return;e.stopPropagation();LPG+=+x.dataset.p;lignes()})}
 bar.hidden=false;var n=T.length;
 while(n>1){T.forEach(function(t,i){t.hidden=i>=n});vide();if(bar.getBoundingClientRect().bottom<=lim)break;n--}
 var Np=Math.ceil(T.length/n);if(LPG>=Np)LPG=Np-1;if(LPG<0)LPG=0;
 T.forEach(function(t,i){t.hidden=Math.floor(i/n)!==LPG});vide();
 $('span',bar).textContent=(LPG+1)+' / '+Np;$('[data-p="-1"]',bar).disabled=LPG===0;$('[data-p="1"]',bar).disabled=LPG>=Np-1}
var tl=0;function lgo(){clearTimeout(tl);tl=setTimeout(function(){try{lignes()}catch(e){}},60)}
new MutationObserver(function(M){if(M.some(function(m){return [].some.call(m.addedNodes,function(n){return n.nodeType===1&&(n.classList.contains('ns-lg')||(n.querySelector&&n.querySelector('.ns-lg')))})})){lgo();setTimeout(lgo,400);setTimeout(lgo,900)}}).observe(d.body,{childList:true,subtree:true});
addEventListener('resize',lgo);

var tm=0;function go(){if(tm)return;tm=setTimeout(function(){tm=0;try{tva()}catch(e){}try{if($('.mo-pan')&&!$('.mo-pan .ns-mopg:not([hidden])'))opts()}catch(e){}},40)}
new MutationObserver(function(M){if(M.some(function(m){return [].some.call(m.addedNodes,function(n){return n.nodeType===1&&(n.classList.contains('mo-pan')||n.id==='ftva-ok'||(n.querySelector&&n.querySelector('#ftva-ok')))})})){if($('.mo-pan')){PG=0;setTimeout(opts,320);setTimeout(opts,800)}go()}}).observe(d.body,{childList:true,subtree:true});
addEventListener('resize',function(){if($('.mo-pan')){var b=$('.mo-pan .ns-mopg');if(b)b.hidden=true;setTimeout(opts,60)}});
/* le panneau arrive en glissant : on remesure une fois posé */
d.addEventListener('transitionend',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('mo-boite'))opts()},true);
})();
