/* ================================================================================================
   Espace ProClik : vos produits rejoignent votre base Cliky tout seuls (Cyril 2/12).
   « Tout nouveau produit créé est pris pour ses prochains pré-devis, sans qu'il fasse autre chose que de créer
   le produit, en scannant ou à la main. »
   Les produits et prestations de l'Espace sont rangés sur l'appareil (pc-base1). Avec l'option Cliky, chaque
   produit créé ou modifié (Produits, scan, « + Ajouter une ligne » du pré-devis…) part au service ~2 s après :
   - il devient tout de suite un article de SA base Cliky (pris dès le prochain pré-devis) ;
   - il part aussi à la vérification de ProClik ; une fois le prix vérifié, il rejoint la base commune de Cliky.
   Un produit retiré de l'Espace est retiré de sa base Cliky. Prix envoyé : prix d'achat s'il est connu, sinon le prix HT.
   Rien ne part en démo, dans l'Espace d'exemple, dans l'aperçu de Cyril, ni sans l'option Cliky.
   Service : POST /espace/base/produits (proclik-cliky, calcul/propositions.js).
   ================================================================================================ */
(function(){'use strict';
if(/[?&]exemple=/.test(location.search))return;
var ls=window.localStorage,K='pc-base1',M='',minuteur=null,enCours=0,sansOption=0,S=Storage.prototype,set0=S.setItem,rem0=S.removeItem;
function lit(k,d){try{var v=ls.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}}
function ecrit(k,v){try{set0.call(ls,k,JSON.stringify(v))}catch(e){}}
function apercu(){try{return sessionStorage.getItem('pc-apercu')==='1'}catch(e){return false}}
function prix(p){var a=+p.ach;return Math.round((a>0?a:+p.p)*100)/100}
function marque(p){return [String(p.d).trim(),p.u||'u',prix(p),p.k,p.f||''].join('|')}
/* Seulement les vrais produits et prestations (les lignes de devis tapées à la main n'ont pas de type : prix de vente). */
function compte(p){return p&&p.c&&!p.ex&&(p.k==='produit'||p.k==='prestation')&&String(p.d||'').trim()&&prix(p)>0}
function plusTard(ms){clearTimeout(minuteur);minuteur=setTimeout(envoyer,ms||2000)}
function envoyer(){minuteur=null;
 if(enCours||sansOption||!lit('pc-vrai-jeton',null)||apercu()||!window.PCV||!PCV.api)return;
 if(window.PCOPT&&!PCOPT.cliky)return;
 var art=lit('pc-vrai-artisan',null);if(!art||!art.code)return;M='pc-base-cliky:'+art.code; /* ce qui est déjà parti, par compte */
 var B=lit(K,[]);if(!Array.isArray(B))return;
 var E=lit(M,{}),vus={},P=[],R=[];
 B.forEach(function(p){if(!compte(p))return;vus[p.c]=1;var m=marque(p);if(E[p.c]!==m)P.push({c:p.c,d:String(p.d).trim(),u:p.u||'u',p:prix(p),k:p.k,f:p.f||'',m:m})});
 Object.keys(E).forEach(function(c){if(!vus[c])R.push(c)});
 /* Sécurité : base vide ou plus de la moitié disparue d'un coup (appareil remis à zéro…) = on ne retire rien. */
 var n=Object.keys(E).length;if(R.length&&(!B.length||R.length>3&&R.length>n/2))R=[];
 if(!P.length&&!R.length)return;
 var reste=P.length>200||R.length>200;P=P.slice(0,200);R=R.slice(0,200);enCours=1;
 PCV.api('/espace/base/produits',{method:'POST',body:{produits:P.map(function(p){return {c:p.c,d:p.d,u:p.u,p:p.p,k:p.k,f:p.f}}),retires:R}}).then(function(x){enCours=0;
  if(x&&x.cliky===false){sansOption=1;return}
  var E2=lit(M,{});P.forEach(function(p){E2[p.c]=p.m});R.forEach(function(c){delete E2[c]});ecrit(M,E2);
  if(reste)plusTard(500)},function(){enCours=0});
}
/* Chaque écriture de la base de l'Espace déclenche l'envoi. */
S.setItem=function(k,v){var r=set0.call(this,k,v);if(this===ls&&k===K)plusTard();return r};
S.removeItem=function(k){var r=rem0.call(this,k);if(this===ls&&k===K)plusTard();return r};
/* À l'ouverture (l'option et la connexion arrivent un peu après), et au retour du réseau. */
setTimeout(envoyer,4000);setTimeout(envoyer,15000);
addEventListener('online',function(){plusTard(1500)});
window.PCPRODCLIKY={envoyer:envoyer};
})();
