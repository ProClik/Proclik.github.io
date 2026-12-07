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
 scan:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',plan:'<path d="M4 4h16v16H4z"/><path d="M4 12h7V4M11 16v4M15 12h5"/>'};
function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(I[k]||I.plus)+'</svg>'}
function vu(e){return !!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden")}
function fenetre(){
 var s=d.querySelectorAll(".sheet.on");for(var i=0;i<s.length;i++)if(vu(s[i]))return s[i];
 var c=d.querySelector("#chx>.cf.chw-sous");if(c&&vu(c))return c;
 return null}
function maj(){rq=0;if(!H.classList.contains("rf"))return;
 var f=fenetre(),T=f&&!f.classList.contains("sheet")?[].slice.call(f.querySelectorAll("[data-outil]")).filter(function(b){return !b.disabled&&!b.closest("[hidden]:not([data-outil])")}):[];
 H.classList.toggle("rf-fen",!!f);H.classList.toggle("rf-fen0",!!f&&!T.length);H.classList.toggle("rf-out",T.length>0);
 var s=T.map(function(b){return (b.id||"")+"|"+b.getAttribute("data-ol")}).join(",");
 if(!T.length){if(bar)bar.hidden=true;sig="";return}
 if(!bar){bar=d.createElement("div");bar.id="rfout";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Outils de la fenêtre");d.body.appendChild(bar);
  bar.addEventListener("click",function(e){var b=e.target.closest("button[data-i]");if(!b)return;var o=bar._T[+b.dataset.i];if(o&&o.isConnected)o.click()})}
 bar._T=T;bar.hidden=false;if(s===sig)return;sig=s;
 var P=T.filter(function(b){return b.getAttribute("data-outil")==="p"}),S=T.filter(function(b){return b.getAttribute("data-outil")!=="p"}).sort(function(a,b){return (+a.getAttribute("data-oo")||5)-(+b.getAttribute("data-oo")||5)});
 bar.innerHTML=S.map(function(b){return '<button type="button" class="rfo-s" data-i="'+T.indexOf(b)+'">'+svg(b.getAttribute("data-oi"))+'<span>'+b.getAttribute("data-ol")+'</span></button>'}).join("")+
  P.map(function(b){return '<button type="button" class="rfo-p" data-i="'+T.indexOf(b)+'">'+svg(b.getAttribute("data-oi"))+'<span>'+b.getAttribute("data-ol")+'</span></button>'}).join("")}
function plus(){if(!rq)rq=requestAnimationFrame(maj)}
/* 7/12 Cyril « bonne idée » : comme sur iPhone, glisser depuis le bord gauche = revenir en arrière dans une fenêtre (la flèche reste) */
function retour(f){var b;
 if(f.classList.contains("sheet")){b=[].slice.call(f.querySelectorAll(".xback,.xclose,[data-xclose],[aria-label=Fermer]")).filter(function(x){return !x.hidden&&vu(x)})[0]}
 else b=d.getElementById("ch-fback")||d.getElementById("ch-back");
 if(b){b.click();return true}return false}
var G=null;
addEventListener("touchstart",function(e){G=null;if(e.touches.length!==1||d.getElementById("sx")||d.getElementById("ch-phv"))return;var t=e.touches[0];if(t.clientX>26)return;var f=fenetre();if(!f)return;
 G={f:f,x:t.clientX,y:t.clientY,dx:0,on:false}},{passive:true,capture:true});
addEventListener("touchmove",function(e){if(!G)return;var t=e.touches[0],dx=t.clientX-G.x,dy=t.clientY-G.y;
 if(!G.on){if(Math.abs(dy)>14&&Math.abs(dy)>dx){G=null;return}if(dx<10)return;G.on=true;G.f.style.setProperty("transition","none","important");G.f.style.willChange="transform"}
 G.dx=Math.max(0,dx);G.f.style.setProperty("transform","translateX("+G.dx+"px)","important");G.f.style.setProperty("opacity",String(1-Math.min(.35,G.dx/innerWidth*.5)),"important")},{passive:true,capture:true});
function fin(){if(!G)return;var g=G;G=null;if(!g.on)return;var f=g.f,loin=g.dx>Math.min(110,innerWidth*.28);
 f.style.setProperty("transition","transform .22s cubic-bezier(.22,1,.36,1),opacity .22s","important");
 if(loin){f.style.setProperty("transform","translateX("+innerWidth+"px)","important");f.style.setProperty("opacity","0","important");if(navigator.vibrate)try{navigator.vibrate(6)}catch(x){}
  setTimeout(function(){retour(f);f.style.setProperty("transition","none","important");f.style.removeProperty("transform");f.style.removeProperty("opacity");f.style.willChange="";setTimeout(function(){f.style.removeProperty("transition")},30)},200)}
 else{f.style.removeProperty("transform");f.style.removeProperty("opacity");setTimeout(function(){f.style.removeProperty("transition");f.style.willChange=""},240)}}
addEventListener("touchend",fin,{capture:true});addEventListener("touchcancel",fin,{capture:true});
new MutationObserver(plus).observe(d.body||H,{subtree:true,childList:true,attributes:true,attributeFilter:["class","hidden"]});
addEventListener("resize",plus);plus();
})();
