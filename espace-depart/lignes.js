/* 11/12 consigne de Cyril (fil Dépenses, « mets-le en consigne pour tous les fils des pages ») :
   les fenêtres qui s'ouvrent depuis une page (fiche, détail, Ajouter / Modifier) n'ont plus de grandes tuiles :
   elles se lisent comme les listes des pages et les Réglages de l'iPhone.
   - en haut, l'essentiel en grand dans la carte blanche (inchangé : .rf-xhd) ;
   - les choix courts sur une rangée (NSL.choix) ;
   - puis des groupes arrondis de lignes : icône carrée noire à gauche, nom en gras + petite phrase grise,
     valeur ou chevron à droite (NSL.li) ; un champ à remplir = nom à gauche, valeur à droite (NSL.champ) ;
   - point rouge sur l'icône quand il y a quelque chose à faire (al) ;
   - trop de lignes pour l'écran : pages ‹ 1 sur 2 › (on glisse aussi au doigt), jamais de défilement.
   Les boutons gardent leurs attributs (data-…, id) : tout reste branché comme avant. */
(function(){var d=document;
 function e(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
 var GO='<span class="nsl-go" aria-hidden="true"></span>';
 /* une ligne : o = {at:'data-x="1"', ic:'<svg…>', b:'Nom', s:'petite phrase', v:'valeur à droite', al:true (point rouge), go:false (sans chevron), on:true (choisie), cl:'classe', html:true (s et v déjà en HTML)} */
 function li(o){var t=o.at?(/^href=/.test(o.at)?'a':'button'):'div',h=o.html;
  return '<'+t+(t==='button'?' type="button" ':' ')+'class="nsl-r'+(o.at?'':' nsl-nb')+(o.al?' al':'')+(o.on?' on':'')+(o.cl?' '+o.cl:'')+'"'+(o.at?' '+o.at:'')+'>'+
   (o.ic?'<span class="nsl-i">'+o.ic+'</span>':'')+'<span class="nsl-x"><b>'+(h?o.b:e(o.b))+'</b>'+(o.s?'<small>'+(h?o.s:e(o.s))+'</small>':'')+'</span>'+
   (o.v!=null&&o.v!==''?'<span class="nsl-v">'+(h?o.v:e(o.v))+'</span>':'')+(o.at&&o.go!==false?GO:'')+'</'+t+'>'}
 /* un champ : nom à gauche, la case à droite (o.in = le HTML de l'input/select/textarea, avec son id) ; o.haut = la case passe sous le nom (texte long) */
 function champ(o){return '<label class="nsl-r nsl-f'+(o.haut?' nsl-fh':'')+(o.cl?' '+o.cl:'')+'"'+(o.at?' '+o.at:'')+'>'+(o.ic?'<span class="nsl-i">'+o.ic+'</span>':'')+
   '<span class="nsl-x"><b>'+e(o.b)+'</b>'+(o.s?'<small>'+e(o.s)+'</small>':'')+'</span>'+o.in+'</label>'}
 /* un groupe : titre gris (facultatif) + carte blanche arrondie */
 function grp(t,R,cl){R=(R||[]).filter(Boolean);if(!R.length)return '';return '<div class="nsl-g'+(cl?' '+cl:'')+'">'+(t?'<div class="nsl-t">'+e(t)+'</div>':'')+'<div class="nsl-c">'+R.join('')+'</div></div>'}
 /* les choix courts sur une rangée (sélecteur comme les onglets des pages) : B = boutons déjà faits */
 function choix(B,cl,t){return '<div class="nsl-g nsl-gq'+(cl?' '+cl:'')+'">'+(t?'<div class="nsl-t">'+e(t)+'</div>':'')+'<div class="nsl-q">'+B.join('')+'</div></div>'}
 /* la zone des lignes d'une fenêtre (elle prend la place qui reste, et se coupe en pages si besoin) */
 /* la carte du haut d'une fenêtre de création : o = {k:'petit titre', b:'grand nom' | in:'<input …>' (grande case), s:'phrase grise'} */
 function haut(o){return '<div class="nsl-h'+(o.cl?' '+o.cl:'')+'">'+(o.k?'<small>'+e(o.k)+'</small>':'')+(o.in||('<b>'+e(o.b)+'</b>'))+(o.s?'<span>'+e(o.s)+'</span>':'')+'</div>'}
 function zone(h,id,cl){return '<div class="nsl'+(cl?' '+cl:'')+'"'+(id?' id="'+id+'"':'')+'>'+h+'</div>'}

 /* arrondis : la première et la dernière ligne VISIBLE de chaque groupe (les lignes cachées par les pages ne comptent pas) */
 function bouts(z){[].forEach.call(z.querySelectorAll('.nsl-c'),function(c){var V=[].filter.call(c.children,function(r){return !r.hidden&&r.style.display!=='none'});
  [].forEach.call(c.children,function(r){r.classList.remove('nsl-1','nsl-n')});if(V.length){V[0].classList.add('nsl-1');V[V.length-1].classList.add('nsl-n')}
  var g=c.parentNode;g.hidden=!V.length||g.getAttribute('data-nslc')==='0'})}
 /* pages ‹ › : chaque ligne (ou rangée de choix) va sur une page ; un groupe coupé garde son titre sur sa première page seulement */
 function pages(z){if(!z.offsetParent||z.dataset.nslp)return;z.dataset.nslp=1;bouts(z);suit(z);z._nslH=z.clientHeight;
  if(!z.clientHeight||z.scrollHeight<=z.clientHeight+1)return;
  /* la barre ‹ › se pose d'abord : on coupe avec la place qui reste vraiment au-dessus d'elle */
  var b=d.createElement('div');b.className='iv-pg nsl-pg';b.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span>1 sur 2</span><button type="button" aria-label="Page suivante">›</button>';
  z.parentNode.insertBefore(b,z.nextSibling);var H=z.clientHeight;z._nslH=H;
  /* la carte du haut (.nsl-h) et les petites phrases (.nsl-p) comptent aussi dans la hauteur des pages */
  var U=[].slice.call(z.querySelectorAll(':scope>.nsl-h,.nsl-c>*,.nsl-q,:scope>.nsl-p')).filter(function(u){return !u.closest('[data-nslc="0"]')})/* 11/12 : un choix replié (data-nslc="0") ne compte pas */,zt=z.getBoundingClientRect().top,bar=0,P=[[]],y0=null;
  U.forEach(function(u){var g=u.closest('.nsl-g');if(!g){var tp=u.getBoundingClientRect().top-zt,bt=u.getBoundingClientRect().bottom-zt;if(y0===null)y0=tp;if(bt-y0>H-bar&&P[P.length-1].length){P.push([]);y0=tp}P[P.length-1].push(u);return}
   var t=g.querySelector(':scope>.nsl-t'),first=u.classList.contains('nsl-q')||u===g.querySelector('.nsl-c').firstElementChild;
   var top=(first&&t?t.getBoundingClientRect().top:u.getBoundingClientRect().top)-zt,bot=u.getBoundingClientRect().bottom-zt;
   if(y0===null)y0=top;if(bot-y0>H-bar&&P[P.length-1].length){P.push([]);y0=top}P[P.length-1].push(u)});
  if(P.length<2){b.remove();z._nslH=z.clientHeight;return}
  var B=b.querySelectorAll('button'),k=0;
  var va=function(){P.forEach(function(L,i){L.forEach(function(u){u.hidden=i!==k})});
   [].forEach.call(z.querySelectorAll('.nsl-g'),function(g){var q=g.querySelector(':scope>.nsl-q');if(q){g.hidden=q.hidden;return}});
   bouts(z);[].forEach.call(z.querySelectorAll('.nsl-g'),function(g){var t=g.querySelector(':scope>.nsl-t');if(!t)return;var c=g.querySelector('.nsl-c,.nsl-q'),f=c&&(c.classList.contains('nsl-q')?c:c.firstElementChild);t.hidden=!!(f&&f.hidden)});
   b.querySelector('span').textContent=(k+1)+' sur '+P.length;B[0].disabled=!k;B[1].disabled=k>=P.length-1};
  B[0].addEventListener('click',function(){if(k){k--;va()}});B[1].addEventListener('click',function(){if(k<P.length-1){k++;va()}});
  /* une case remplie avec le clavier passe à la page où elle est */
  z.addEventListener('focusin',function(ev){for(var i=0;i<P.length;i++)if(P[i].some(function(u){return u.contains(ev.target)})){if(i!==k){k=i;va()}break}});
  z.nslPage=function(i){k=Math.max(0,Math.min(P.length-1,i));va()};va()}
 /* 11/12 : aussi la fenêtre du pré-devis (.vov) et Créer un devis (#dsv) */
 var Z='#x-in .nsl,.vov .nsl,#dsv .nsl';
 /* tout remettre comme avant le découpage (lignes visibles, sans barre ‹ ›) */
 function raz(z){delete z.dataset.nslp;var n=z.nextElementSibling;if(n&&n.classList.contains('nsl-pg'))n.remove();[].forEach.call(z.querySelectorAll('[hidden]'),function(u){if(u.matches('.nsl-c>*,.nsl-q,.nsl-g,.nsl-t,.nsl-h,.nsl-p')&&!u.hasAttribute('data-nslc'))u.hidden=false})}
 /* la place de la zone change après l'ouverture (carte du haut remplie plus tard, police, iPhone SE) : on recoupe,
    sinon on garde des pages trop courtes (« 1 sur 3 » avec 2 lignes et du vide au-dessus de la barre) */
 function suit(z){if(z._nslRo||!window.ResizeObserver)return;z._nslRo=new ResizeObserver(function(){if(!z.isConnected){z._nslRo.disconnect();return}
  if(z._nslH!=null&&z.dataset.nslp&&Math.abs(z.clientHeight-z._nslH)>6){raz(z);tout()}});z._nslRo.observe(z)}
 var t=0;function tout(){clearTimeout(t);t=setTimeout(function(){[].forEach.call(d.querySelectorAll(Z),pages)},30)}
 /* 11/12 : lancé une seule fois, page chargée ; plus d'attente « toutes les 300 ms » quand il n'y a pas de fenêtre (#x-in) :
    l'Espace a toujours #x-in dans sa page ; une page sans #x-in (Admin) ne fait rien tourner pour rien */
 function go(){if(window.PCADM)return;/* l'Admin recoupe lui-même ses zones (admin/adns.js) */var xi=d.getElementById('x-in');if(xi)new MutationObserver(tout).observe(xi,{childList:true,subtree:true});
  new MutationObserver(function(M){if(M.some(function(m){var t=m.target;return t.closest&&t.closest('.vov,#dsv')&&!(m.type==='attributes'&&t.closest('.nsl'))}))tout()}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class']})/* un onglet de la fenêtre du pré-devis qui s'affiche : ses lignes se coupent en pages à ce moment-là */;
  /* nouvelle taille d'écran (iPad tourné) : on recoupe les pages */
  addEventListener('resize',function(){[].forEach.call(d.querySelectorAll(Z),raz);tout()})}
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();
 /* recouper une zone dont le contenu a changé de taille (liste de produits proposés…) */
 function recoupe(z){if(!z)return;raz(z);pages(z)}
 window.NSL={li:li,champ:champ,grp:grp,choix:choix,zone:zone,haut:haut,e:e,pages:function(){tout()},recoupe:recoupe,bouts:bouts};
})();
