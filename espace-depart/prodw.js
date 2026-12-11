/* Produits en widgets (Cyril 2/12, même style que Clients) : une page, rien sous la barre du bas.
   - Fournitures / Prestations / Base Cliky en 3 tuiles pleine largeur : icône en couleur + nombre en gras + nom dessous.
     Les onglets d'origine restent (cachés) : une tuile touche l'onglet, produits.js fait le reste.
   - Les familles (ou les produits d'une famille, ou ce qu'on cherche) dans un bloc qui défile seul jusqu'à la barre,
     avec la petite flèche et le léger flou.
   produits.js et produits-forme.js dessinent comme avant : ici on range seulement. */
(function(){"use strict";
var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var v=$("#v-produits");if(!v)return;
var FL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',FLH='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
var COUL={produit:"c-l",prestation:"c-p",cliky:"c-b"};
function tuiles(c){var s=$(":scope>.seg[role=tablist]",c);if(!s)return;var t=$(":scope>.prw-t",c);
 var B=$$("[data-prodseg]",s),h=B.map(function(b){var k=b.getAttribute("data-prodseg"),sv=$("svg",b),n=$("i",b),nom=$("span",b);
  return '<button type="button" class="prw-d '+(COUL[k]||"")+'" data-prw="'+k+'" aria-selected="'+b.getAttribute("aria-selected")+'"><span class="prw-h"><span class="prw-i">'+(sv?sv.outerHTML:"")+'</span><span class="prw-n">'+(n?n.textContent:"")+'</span></span><b>'+(nom?nom.textContent:"")+'</b></button>'}).join("");
 if(!t){t=d.createElement("div");t.className="prw-x prw-t";s.parentNode.insertBefore(t,s.nextSibling)}
 if(t._h!==h){t._h=h;t.innerHTML=h}}
function bloc(c){var w=$(":scope>.prw-lw",c),l;
 if(!w){w=d.createElement("div");w.className="prw-x prw-lw";l=d.createElement("div");l.className="prw-l";w.appendChild(l);
  w.insertAdjacentHTML("beforeend",'<i class="prw-fl h">'+FLH+'</i><i class="prw-fl b">'+FL+'</i>');
  l.addEventListener("scroll",function(){fl(w)},{passive:true})}else l=w.firstChild;
 /* tout ce qui vient après la recherche (familles, produits, cartes de la Base Cliky), sauf la petite phrase « exemple » */
 var dep=$(":scope>.pr-q",c)||$(":scope>.prw-t",c),kids=[].slice.call(c.children),i=kids.indexOf(dep);
 if(w.parentNode!==c||w.previousElementSibling!==dep)c.insertBefore(w,dep?dep.nextSibling:null);
 kids.slice(i+1).forEach(function(k){if(k===w||k.classList.contains("exemple")||k.classList.contains("f2p-hd"))return;l.appendChild(k)});
 /* dans une famille : le nom de la famille n'est plus répété sous chaque produit */
 net(c);
 var ex=$(":scope>.exemple",c);if(ex&&ex.previousElementSibling!==w)c.insertBefore(ex,w.nextSibling);
 return w}
function net(c){var hd=$(":scope>.f2p-hd h2",c),fam=hd?hd.textContent.trim():"";if(!fam)return;
 $$(".prw-l .pr-li .tx small",c).forEach(function(sm){var t=sm.textContent.split(" · ").filter(function(x){return x!==fam}).join(" · ");if(t!==sm.textContent)sm.textContent=t||"\u00a0"})}
function fl(w){var l=w.firstChild;w.classList.toggle("peut-h",l.scrollTop>4);w.classList.toggle("peut-b",l.scrollTop+l.clientHeight<l.scrollHeight-4)}
function hauteur(w){var l=w.firstChild;l.style.height="";if(!l.offsetParent)return;
 var nav=[d.getElementById("f2b"),$("nav.nav")].filter(function(x){return x&&x.getBoundingClientRect().height>0})[0],nr=nav&&nav.getBoundingClientRect(),bas=nr&&nr.top>100?nr.top:innerHeight;
 var c=w.parentNode;/* 11/12 PC : la liste s'arrête aussi au bas de son cadre (sinon le haut de la liste était rogné) */var cb=c.getBoundingClientRect().bottom;if(getComputedStyle(c).overflowY!=="visible"&&cb>0&&cb<bas)bas=cb+12;
 var ex=$(":scope>.exemple",c),t=l.getBoundingClientRect().top,h=Math.floor(bas-t-12-(ex?ex.offsetHeight+8:0));
 if(h>140){l.style.height=h+"px";var trop=d.documentElement.scrollHeight-innerHeight;if(trop>0&&h-trop>140)l.style.height=(h-trop)+"px"}fl(w)}
var occ=0;
function ranger(){v=$("#v-produits")||v;var c=$(":scope>.cf",v);if(!c||v.hidden)return;occ=1;
 try{tuiles(c);var w=bloc(c);requestAnimationFrame(function(){hauteur(w)})}finally{setTimeout(function(){occ=0},0)}}
v.addEventListener("click",function(){setTimeout(function(){var c=$(":scope>.cf",v),w=$(".prw-lw",v);if(c)net(c);if(w)hauteur(w)},120)});
v.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest("[data-prw]");if(!t)return;
 var b=$('.cf>.seg [data-prodseg="'+t.getAttribute("data-prw")+'"]',v);if(b)b.click()});
/* produits.js redessine tout à chaque frappe, produits-forme.js range ensuite : on passe en dernier */
var tm;new MutationObserver(function(M){if(occ)return;var V=$("#v-produits");if(V!==v){v=V;if(!v)return}
 var X=function(n){return n.nodeType!==1||/\b(f2p-x|prw-x|f2p-go|f2p-mic|f2p-fh|f2p-top)\b/.test(n.className||"")};
 if(!M.some(function(m){var t=m.target;if(!(t===v||(t.closest&&t.closest("#v-produits"))))return false;if(t.closest&&t.closest(".prw-t,.ti,.cf-top"))return false;
  if(m.type==="childList"){var a=[].slice.call(m.addedNodes).concat([].slice.call(m.removedNodes));if(a.length&&a.every(X))return false;
   /* nos propres déplacements dans le bloc */if(t.classList&&t.classList.contains("prw-l"))return false}
  return true}))return;if(!tm)tm=setTimeout(function(){tm=0;ranger()},40)}).observe(d.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
d.addEventListener("click",function(e){if(e.target.closest&&e.target.closest('[data-v="produits"],[data-f2b]')){setTimeout(ranger,150)}},true);
addEventListener("resize",function(){var w=$(".prw-lw",v);if(w)hauteur(w)});
ranger();
})();
