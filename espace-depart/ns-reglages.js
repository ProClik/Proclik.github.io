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
function opts(){var p=$('.mo-pan');if(!p||!ns()||p.classList.contains('mq-1p'))return;var b=$('.mo-boite',p);if(!b)return;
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
function cache(b){$$('.mq-tuiles',b).forEach(function(g){var vide=!$$('.mq-t',g).some(function(t){return !t.classList.contains('ns-pgx')});g.classList.toggle('ns-pgv',vide);var s=g.previousElementSibling;if(s&&s.classList.contains('mq-sec'))s.classList.toggle('ns-pgv',vide)})}

/* ---------- un groupe des Réglages trop long pour l'écran (iPhone SE, Mon travail avec Mes véhicules) : pages ‹ 1 sur 2 › ----------
   Jamais de défilement, jamais de sous-titre caché : les lignes qui ne tiennent pas passent sur la page suivante. */
var GPG=0,GK='',GN=0;
function grpPages(){var xi=$('#x-in.rg-rf');if(!xi||!ns())return;var g=$('.rg-gr.rg-on',xi),old=$('.ns-rgpg',xi);
 if(!g){if(old&&!old.hidden)old.hidden=true;return}
 var cle=g.id+'|'+innerHeight+'|'+innerWidth;if(cle!==GK){GK=cle;GPG=0;GN=0}
 var T=[].filter.call(g.children,function(r){return !r.hidden});T.forEach(function(r){r.classList.remove('ns-pgx')});
 var bar=old;if(bar&&bar.previousElementSibling!==g){g.parentNode.insertBefore(bar,g.nextSibling)}
 var ft=$('#x-foot'),fr=ft&&!ft.hidden&&ft.getBoundingClientRect(),lim=Math.min(xi.getBoundingClientRect().bottom,fr&&fr.height?fr.top:innerHeight)-4;
 if(!GN&&(!T.length||T[T.length-1].getBoundingClientRect().bottom<=lim)){if(bar&&!bar.hidden)bar.hidden=true;GPG=0;return}
 if(!bar){bar=d.createElement('div');bar.className='ns-rgpg';bar.innerHTML='<button type="button" data-p="-1" aria-label="Page précédente">‹</button><span></span><button type="button" data-p="1" aria-label="Page suivante">›</button>';g.parentNode.insertBefore(bar,g.nextSibling);
  bar.addEventListener('click',function(e){var x=e.target.closest('button');if(!x||x.disabled)return;e.stopPropagation();GPG+=+x.dataset.p;grpPages()})}
 if(bar.hidden)bar.hidden=false;
 var n=GN||T.length;if(!GN){while(n>1){T.forEach(function(r,i){r.classList.toggle('ns-pgx',i>=n)});if(bar.getBoundingClientRect().bottom<=lim)break;n--}GN=n}
 var Np=Math.ceil(T.length/n);if(GPG>=Np)GPG=Np-1;if(GPG<0)GPG=0;
 T.forEach(function(r,i){r.classList.toggle('ns-pgx',Math.floor(i/n)!==GPG)});
 var tx=(GPG+1)+' sur '+Np,sp=$('span',bar);if(sp.textContent!==tx)sp.textContent=tx;$('[data-p="-1"]',bar).disabled=GPG===0;$('[data-p="1"]',bar).disabled=GPG>=Np-1}
var tg=0;function ggo(){clearTimeout(tg);tg=setTimeout(function(){try{grpPages()}catch(e){}},200)}
(function acc(){var xi=$('#x-in');if(!xi)return setTimeout(acc,500);new MutationObserver(function(M){if(M.every(function(m){return m.target.closest&&m.target.closest('.ns-rgpg')}))return;ggo()}).observe(xi,{childList:true,subtree:true});addEventListener('resize',ggo)})();

var tm=0;function go(){if(tm)return;tm=setTimeout(function(){tm=0;try{tva()}catch(e){}try{if($('.mo-pan')&&!$('.mo-pan .ns-mopg:not([hidden])'))opts()}catch(e){}},40)}
new MutationObserver(function(M){if(M.some(function(m){return [].some.call(m.addedNodes,function(n){return n.nodeType===1&&(n.classList.contains('mo-pan')||n.id==='ftva-ok'||(n.querySelector&&n.querySelector('#ftva-ok')))})})){if($('.mo-pan')){PG=0;setTimeout(opts,320);setTimeout(opts,800)}go()}}).observe(d.body,{childList:true,subtree:true});
addEventListener('resize',function(){if($('.mo-pan')){var b=$('.mo-pan .ns-mopg');if(b)b.hidden=true;setTimeout(opts,60)}});
/* le panneau arrive en glissant : on remesure une fois posé */
d.addEventListener('transitionend',function(e){if(e.target&&e.target.classList&&e.target.classList.contains('mo-boite'))opts()},true);
})();
