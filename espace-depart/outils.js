/* 7/12 Cyril : « dans les fenêtres qui s'ouvrent (ex. la liste des fournitures), ne pas mettre la barre du bas de navigation
   mais plutôt les outils qui sont en lien avec la fenêtre ; le + porte à confusion. Sur toutes les fenêtres qui s'ouvrent comme ça. »
   - Fenêtre ouverte = sous-page du chantier (Fournitures, Notes, Photos, Plan…) ou fenêtre .sheet (#xsheet, #vsheet…).
   - Alors la barre du bas (#rfnav, avec le +) se cache : html.rf-fen.
   - Les boutons de la fenêtre marqués data-outil (data-ol = nom, data-oi = icône, data-outil="p" = action principale en blanc)
     passent dans une barre noire au même endroit (#rfout) ; un appui = un appui sur le vrai bouton. Sans outil : rien en bas (html.rf-fen0). */
(function(){"use strict";
var d=document,H=d.documentElement,bar=null,sig="",rq=0;
var I={plus:'<path d="M12 5v14M5 12h14"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
 mail:'<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',cam:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>',
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',plan:'<path d="M4 4h16v16H4z"/><path d="M4 12h7V4M11 16v4M15 12h5"/>',
 doc:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h3"/>',
 gal:'<rect x="3" y="5" width="15" height="13" rx="2.5"/><path d="M6 21h13.5a1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M3.5 15l4-4 4 4 2.5-2.5 3.5 3.5"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',del:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.9 12.5h9.2L17.5 7M10 11v5M14 11v5"/>',dep:'<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M9 13h6M12.5 10.5L15 13l-2.5 2.5"/>'};
function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[k]||I.plus)+'</svg>'}
function vu(e){return !!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden")}
function fenetre(){
 var s=d.querySelectorAll(".sheet.on");for(var i=0;i<s.length;i++)if(vu(s[i]))return s[i];
 var c=d.querySelector("#chx>.cf.chw-sous");if(c&&vu(c))return c;
 return null}
function maj(){rq=0;if(!H.classList.contains("rf"))return;
 var f=fenetre(),T=f&&!f.classList.contains("sheet")?[].slice.call(f.querySelectorAll("[data-outil]")).filter(function(b){return !b.disabled&&!b.closest("[hidden]:not([data-outil])")}):[];
 /* 9/12 23h50 : on ne touche la classe de la page que si elle change (sinon devis.js, clients.js… se redessinaient sans fin) */var tg=function(k,v){if(H.classList.contains(k)!==v)H.classList.toggle(k,v)};tg("rf-fen",!!f);tg("rf-fen0",!!f&&!T.length);tg("rf-out",T.length>0);
 var s=T.map(function(b){return (b.id||"")+"|"+b.getAttribute("data-ol")}).join(",");
 if(!T.length){if(bar)bar.hidden=true;sig="";return}
 var vu0=!bar||bar.hidden;
 if(!bar){bar=d.createElement("div");bar.id="rfout";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Outils de la fenêtre");d.body.appendChild(bar);
  bar.addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(!b)return;var o=bar._T[+b.dataset.i];if(o&&o.isConnected)o.click()})}
 bar._T=T;bar.hidden=false;if(!vu0&&s===sig)return;sig=s;if(window.RFPG)requestAnimationFrame(window.RFPG);
 var P=T.filter(function(b){return b.getAttribute("data-outil")==="p"}),S=T.filter(function(b){return b.getAttribute("data-outil")!=="p"}).sort(function(a,b){return (+a.getAttribute("data-oo")||5)-(+b.getAttribute("data-oo")||5)});
 bar.innerHTML=S.map(function(b){return '<button type="button" class="rfo-s" data-i="'+T.indexOf(b)+'">'+svg(b.getAttribute("data-oi"))+'<span>'+b.getAttribute("data-ol")+'</span></button>'}).join("")+
  P.map(function(b){return '<button type="button" class="rfo-p" data-i="'+T.indexOf(b)+'">'+svg(b.getAttribute("data-oi"))+'<span>'+b.getAttribute("data-ol")+'</span></button>'}).join("")}
function plus(){if(!rq)rq=requestAnimationFrame(maj)}
/* 7/12 Cyril « bonne idée » : comme sur iPhone, glisser depuis le bord gauche = revenir en arrière dans une fenêtre (la flèche reste) */
function retour(f){var b;
 if(f.classList.contains("sheet")){b=[].slice.call(f.querySelectorAll(".xback,.xclose,[data-xclose],[aria-label=Fermer]")).filter(function(x){return !x.hidden&&vu(x)})[0]}
 else b=d.getElementById("ch-fback")||d.getElementById("ch-back");
 if(b){b.click();return true}return false}
/* 7/12 20h15 Cyril (vidéo) : « pas toute la page se décale en même temps » → dans une sous-page du chantier, c'est TOUTE la page
   qui glisse (bloc noir + contenu + barre d'outils), avec une ombre au bord ; une fois lâchée, la fiche arrive doucement de la gauche. */
var G=null,FI=null;
/* 7/12 20h23 Cyril : voir la fiche DESSOUS pendant le glissement → à chaque appui sur la fiche du chantier, on garde une copie
   (image seulement, sans id ni clic) ; pendant le geste elle s'affiche derrière la sous-page, puis la vraie fiche la remplace. */
addEventListener("pointerdown",function(){if(fenetre())return;var c=d.getElementById("chx");if(!c||!vu(c))return;var v=c.closest(".view");if(!v)return;
 try{var k=v.cloneNode(true);k.removeAttribute("id");[].forEach.call(k.querySelectorAll("[id]"),function(e){e.removeAttribute("id")});
  FI={v:v,k:k,y:v.getBoundingClientRect().top}}catch(x){FI=null}},{passive:true,capture:true});
function dessous(v){if(!FI||FI.v!==v||d.getElementById("ch-fback"))return null;var k=FI.k,r=v.getBoundingClientRect();
 k.setAttribute("aria-hidden","true");k.className+=" rf-dessous";
 k.style.cssText="position:fixed;left:0;top:"+FI.y+"px;width:"+r.width+"px;margin:0;z-index:0;pointer-events:none;transform:translateX(-28%);opacity:.85;display:block";
 v.parentNode.insertBefore(k,v);v.style.setProperty("position","relative","important");v.style.setProperty("z-index","1","important");
 var bg="",e=v.parentElement;while(e&&e!==H){bg=getComputedStyle(e).backgroundColor;if(bg&&bg!=="rgba(0, 0, 0, 0)"&&bg!=="transparent")break;bg="";e=e.parentElement}
 if(!bg){var t=getComputedStyle(H).getPropertyValue("--c-bg").trim();bg=t||"#F2F2F4"}v.style.setProperty("background-color",bg,"important");return k}
function enleve(g){if(g.k){g.k.remove();g.k.className=g.k.className.replace(" rf-dessous","");}if(g.page){g.L[0].style.removeProperty("position");g.L[0].style.removeProperty("z-index");g.L[0].style.removeProperty("background-color")}}
function els(f){if(f.classList.contains("sheet"))return [f];var v=f.closest(".view")||f,L=[v];if(bar&&!bar.hidden)L.push(bar);return L}
function pose(L,x,o,ombre){L.forEach(function(e){e.style.setProperty("transform","translateX("+x+"px)","important");if(o!=null)e.style.setProperty("opacity",String(o),"important")});
 if(ombre!=null)L[0].style.setProperty("box-shadow",ombre,"important")}
function nettoie(L){L.forEach(function(e){e.style.setProperty("transition","none","important");["transform","opacity","box-shadow"].forEach(function(k){e.style.removeProperty(k)});e.style.willChange=""});
 setTimeout(function(){L.forEach(function(e){e.style.removeProperty("transition")})},30)}
addEventListener("touchstart",function(e){G=null;if(e.touches.length!==1||d.getElementById("sx")||d.getElementById("ch-phv"))return;var t=e.touches[0];if(t.clientX>26)return;var f=fenetre();if(!f)return;
 G={f:f,x:t.clientX,y:t.clientY,dx:0,on:false}},{passive:true,capture:true});
addEventListener("touchmove",function(e){if(!G)return;var t=e.touches[0],dx=t.clientX-G.x,dy=t.clientY-G.y;
 if(!G.on){if(Math.abs(dy)>14&&Math.abs(dy)>dx){G=null;return}if(dx<10)return;G.on=true;G.L=els(G.f);G.page=!G.f.classList.contains("sheet");
  G.L.forEach(function(x){x.style.setProperty("transition","none","important");x.style.willChange="transform"});if(G.page)G.k=dessous(G.L[0])}
 G.dx=Math.max(0,dx);
 if(G.k){var q=G.dx/innerWidth;G.k.style.transform="translateX("+(-28*(1-q))+"%)";G.k.style.opacity=String(.85+.15*q)}
 if(G.page)pose(G.L,G.dx,null,"-10px 0 28px rgba(0,0,0,"+(.16*(1-G.dx/innerWidth)).toFixed(3)+")");
 else pose(G.L,G.dx,1-Math.min(.35,G.dx/innerWidth*.5))},{passive:true,capture:true});
function fin(){if(!G)return;var g=G;G=null;if(!g.on)return;var f=g.f,L=g.L,loin=g.dx>Math.min(110,innerWidth*.28);
 L.forEach(function(e){e.style.setProperty("transition","transform .22s cubic-bezier(.22,1,.36,1),opacity .22s,box-shadow .22s","important")});
 if(g.k){g.k.style.transition="transform .22s cubic-bezier(.22,1,.36,1),opacity .22s";g.k.style.transform=loin?"none":"translateX(-28%)";g.k.style.opacity=loin?"1":".85"}
 if(loin){pose(L,innerWidth,g.page?null:0,g.page?"0 0 0 transparent":null);if(navigator.vibrate)try{navigator.vibrate(6)}catch(x){}
  setTimeout(function(){retour(f);nettoie(L);var avait=!!g.k;enleve(g);
   if(!avait&&g.page&&L[0].animate)try{L[0].animate([{transform:"translateX(-28%)",opacity:.55},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.22,1,.36,1)"})}catch(x){}},200)}
 else{pose(L,0,g.page?null:1,g.page?"0 0 0 transparent":null);setTimeout(function(){nettoie(L);enleve(g)},240)}}
addEventListener("touchend",fin,{capture:true});addEventListener("touchcancel",fin,{capture:true});
new MutationObserver(plus).observe(d.body||H,{subtree:true,childList:true,attributes:true,attributeFilter:["class","hidden"]});
addEventListener("resize",plus);plus();
})();
/* 8/12 (bande noire sous les fenêtres) : au retour d'un écran de l'iPhone (photo, fichier, aperçu), l'appli de l'écran d'accueil
   peut rester sur un écran plus court que l'iPhone. On la recale (sans clavier ouvert) dès qu'elle revient devant. */
(function(){var d=document;function cale(){if(!(navigator.standalone||matchMedia("(display-mode: standalone)").matches))return;
 var a=d.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;
 if(Math.abs(innerHeight-screen.height)<2||innerWidth>innerHeight)return;
 try{window.scrollTo(0,0);d.documentElement.style.minHeight=screen.height+"px";requestAnimationFrame(function(){d.documentElement.style.minHeight=""})}catch(e){}}
 var t=0;function plus(){clearTimeout(t);t=setTimeout(cale,250)}
 d.addEventListener("visibilitychange",function(){if(!d.hidden)plus()});addEventListener("focus",plus);addEventListener("pageshow",plus);
 addEventListener("focusout",plus);if(window.visualViewport)visualViewport.addEventListener("resize",plus)})();
/* 8/12 (RÈGLE Cyril : « avant de supprimer ou d'écraser quelque chose, demander à l'artisan de vérifier » ; « pourquoi les consignes
   ne sont pas prises en compte ? ») : tour de tout l'Espace. Les boutons qui retiraient ou effaçaient en UN appui demandent
   maintenant un 2e appui : le 1er change le texte en « Encore une fois pour … », 4 s pour confirmer, sinon le bouton revient.
   Dépense (Supprimer), fournisseur et article de Cliky (Retirer), photo d'un équipier, jour du planning d'un chantier,
   retouches du pré-devis (Revenir au calcul de Cliky), cadence (Revenir au calcul normal). */
(function(){
var SEL='[data-depsup],[data-fosup],[data-bcsup],[data-phx],#agj-del,[data-vlg="raz"],[data-vcad="raz"]';
var TXT={'data-depsup':'Encore une fois pour supprimer','data-fosup':'Encore une fois pour retirer','data-bcsup':'Encore une fois pour retirer','data-phx':'Encore une fois pour retirer la photo','agj-del':'Encore une fois pour retirer ce jour','raz':'Encore une fois : vos retouches seront effacées'};
function texte(b){if(b.id==='agj-del')return TXT['agj-del'];if(b.getAttribute('data-vlg')==='raz'||b.getAttribute('data-vcad')==='raz')return TXT.raz;for(var k in TXT)if(b.hasAttribute(k))return TXT[k];return 'Encore une fois pour confirmer'}
window.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest(SEL);if(!b)return;
 if(b.__pcArme&&Date.now()-b.__pcArme<4000){b.__pcArme=0;return}/* 2e appui : l'action se fait */
 e.preventDefault();e.stopImmediatePropagation();b.__pcArme=Date.now();if(b.__pcTxt==null)b.__pcTxt=b.innerHTML;
 b.textContent=texte(b);b.classList.add('pc-arme');clearTimeout(b.__pcT);b.__pcT=setTimeout(function(){b.__pcArme=0;b.classList.remove('pc-arme');if(b.__pcTxt!=null){b.innerHTML=b.__pcTxt;b.__pcTxt=null}},4000)},true);
})();
/* 8/12 23h44 Cyril : « mettre le même style de bouton de partout dans l'Espace, sinon on a l'impression d'être sur une autre appli
   d'une page à l'autre ». Les boutons du bas des fenêtres (Fermer, Annuler, Enregistrer…) prennent le style de la barre d'outils
   des pages (#rfout) et du Scanner (.chs-bar) : une barre noire arrondie, l'action principale en grand bouton blanc, les autres
   en petits boutons gris avec leur icône. Rien n'est changé dans ce que font les boutons. Le pré-devis (#vsheet) reste comme avant. */
(function(){"use strict";
var d=document,H=d.documentElement,rq=0;
var P='<svg viewBox="0 0 24 24" aria-hidden="true" class="rfpi">',F='</svg>';
var IC=[
 [/^(fermer|annuler)/i,'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'],
 [/^(oui,? )?(supprimer|retirer|enlever|arrêter|couper)/i,'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>'],
 [/^(retour|revenir|non|‹)/i,'<path d="M15 5l-7 7 7 7"/>'],
 [/^(modifier|changer)/i,'<path d="M5 19l1-4 10-10 3 3-10 10z"/><path d="M14 7l3 3"/>'],
 [/^(plus tard|pas encore)/i,'<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'],
 [/^(réglages)/i,'<path d="M5 7h9M18 7h1M5 17h1M10 17h9"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'],
 [/^(copier)/i,'<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>'],
 [/^(remettre|prix d'origine)/i,'<path d="M5 12a7 7 0 1 0 2-4.9"/><path d="M5 4v4h4"/>'],
 [/^(faire signer|signer|valider la réception)/i,'<path d="M4 18c3-5 5-9 7-9 1.5 0-1 7 1 7 1.5 0 2.5-3 4-3 1 0 1 2 2 2h2"/><path d="M4 21h16"/>'],
 [/^(mettre au planning|choisir les jours|dates|autre date|proposer une autre date)/i,'<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'],
 [/^(confier|inviter|relier)/i,'<circle cx="10" cy="8.5" r="3.3"/><path d="M4 19.5a6 6 0 0 1 12 0M18 8v6M15 11h6"/>'],
 [/^(ranger)/i,'<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'],
 [/^(marquer livrée|un bl)/i,'<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'],
 [/^(marquer payée|facturer|encaisser)/i,'<path d="M17 6.5a6.5 6.5 0 1 0 0 11M5 10.5h8M5 13.5h8"/>'],
 [/^(voir|ouvrir)/i,'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'],
 [/^(oui, envoyer|envoyer|relancer|proposer|renvoyer)/i,'<path d="M4 12l16-7-6 16-3-7z"/>'],
 [/^(écrire|répondre)/i,'<path d="M5 18.5V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8z"/><path d="M9 10h6M9 13h4"/>'],
 [/^(partager)/i,'<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/>'],
 [/^(scanner)/i,'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>'],
 [/^(appeler)/i,'<path d="M6 4h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-2z"/>'],
 [/^(dicter)/i,'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'],
 [/^(prendre|photo|ajouter la photo)/i,'<path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.3"/>'],
 [/^(\+|ajouter|nouveau|nouvelle|créer|réserve|signaler)/i,'<path d="M12 5v14M5 12h14"/>'],
 [/^(mon habituel|garder|d'accord|d’accord|oui|c.est|valider|enregistrer|ok\b|terminer|accepter|pose faite)/i,'<path d="M5 12.5l4.5 4.5L19 7.5"/>']];
function icone(t){t=String(t||"").replace(/\s+/g," ").trim();for(var i=0;i<IC.length;i++)if(IC[i][0].test(t))return P+IC[i][1]+F;return P+'<path d="M9 5l7 7-7 7"/>'+F}
function vu(e){return !!(e&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).display!=="none")}
function pied(f){
 var B=[].slice.call(f.children).filter(function(b){return /^(BUTTON|A)$/.test(b.tagName)});
 /* seulement les pieds faits de boutons (pas de champ, de texte ou de barre déjà au nouveau style) */
 var ok=B.length&&B.length===[].slice.call(f.children).filter(function(e){return !e.hidden&&e.tagName!=="TEMPLATE"}).length&&!f.querySelector(".chs-bar,input,select,textarea,label");
 f.classList.toggle("rf-pied",!!ok);if(!ok)return;
 var V=B.filter(vu),G=V.filter(function(b){return b.classList.contains("go")}),p=G.length?G[G.length-1]:V.length===1?V[0]:null;
 B.forEach(function(b){var est=b===p;b.classList.toggle("rfpd-p",est);b.classList.toggle("rfpd-s",!est);
  /* 9/12 0h04 Cyril « il manque des icônes » : le grand bouton blanc a aussi son icône, comme dans la barre des pages */
  if(b.getAttribute("data-rfpd")!=null&&b.querySelector(":scope>svg.rfpi"))return;
  if(b.querySelector("svg"))return;/* le bouton a déjà son icône */
  /* 11/12 (fil Réseaux/Équipe/Véhicules, Négoce) : « ‹ » ou « ‹ Mes poseurs » = un retour : flèche retour + nom (« Retour » s'il n'y a que la flèche) */
  var h=b.innerHTML,tx=b.textContent.replace(/\s+/g," ").trim(),h2=h;if(/^‹/.test(tx)){tx=tx.replace(/^‹\s*/,"")||"Retour";h2=X0(tx)}b.setAttribute("data-rfpd",h);b.innerHTML=icone(/^‹/.test(b.textContent.trim())?"Retour":b.textContent)+"<span>"+h2+"</span>"})}
function X0(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* la barre se pose à la même hauteur que la barre des pages (#rfout = --rf-nb du bas), même si la fenêtre a une marge intérieure posée par rf.js */
var sonde=null;function nb(){if(!sonde){sonde=d.createElement("div");sonde.setAttribute("aria-hidden","true");sonde.style.cssText="position:fixed;left:-9px;top:0;width:1px;visibility:hidden;pointer-events:none;height:var(--rf-nb,8px)";d.body.appendChild(sonde)}return sonde.getBoundingClientRect().height||8}
function cale(f){var sh=f.parentElement;if(!sh||!vu(f))return;var pb=parseFloat(getComputedStyle(sh).paddingBottom)||0,bar=f.classList.contains("rf-pied")?0:(parseFloat(getComputedStyle(f).paddingBottom)||0);
 if(!f.classList.contains("rf-pied")&&!f.querySelector(".chs-bar")){f.style.removeProperty("margin-bottom");return}
 var m=Math.round(nb()-pb-bar)+"px";if(f.style.getPropertyValue("margin-bottom")!==m)f.style.setProperty("margin-bottom",m,"important")}
function maj(){rq=0;if(!H.classList.contains("rf"))return;[].forEach.call(d.querySelectorAll("#xsheet>.sheet-foot,#sheet>.sheet-foot"),function(f){if(f.closest("#vsheet"))return;try{pied(f);cale(f)}catch(e){}})}
function plus(){if(!rq)rq=requestAnimationFrame(maj)}
new MutationObserver(plus).observe(d.body||H,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class","hidden","disabled"]});
plus()})();
