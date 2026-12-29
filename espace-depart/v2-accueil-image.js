/* NOUVEL ACCUEIL TÉLÉPHONE d'après l'image de Cyril (28/12, maquettes 24 à 54 du fil « Refaire l'Accueil d'après mon image »).
   v2.js dessine l'Accueil comme avant (RENDU.accueil) puis appelle PCACCIMG(el) : ce fichier ne fait que REMODELER ce dessin
   (cases grises, bouton d'action à droite, heures en pilules, barre de Demain, tuiles jusqu'au +). Les boutons restent les vrais :
   Y aller = data-v2ya (GPS), journée libre = data-v2nr (nouveau rendez-vous), À faire = data-v2af (la chose à faire), tuiles = data-v2go / data-v2ca.
   Thèmes teintés (Sauge, Ardoise, Lavande, Mauve) : PAS concernés pour l'instant (Cyril 29/12 « on y reviendra ») → Accueil d'avant. */
(function(){
var MAT=function(){return document.documentElement.classList.contains("v2-a-mat")};
function ic(k,w){try{return PCV2.ic(k,w)}catch(_){return ""}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function svg(e){return e?e.outerHTML:""}
/* bande blanche derrière le haut et la roue */
function bande(){var v=document.getElementById("v2");if(!v)return;var b=v.querySelector(".v2-stb");
  if(MAT()){if(b)b.remove();return}
  var ro=v.querySelector(".v2-roue");if(!ro)return;
  if(!b){b=document.createElement("div");b.className="v2-stb";b.setAttribute("aria-hidden","true");v.insertBefore(b,v.firstChild)}
  var h=Math.round(ro.getBoundingClientRect().bottom+4);if(h>0)b.style.height=h+"px"}
/* couleur du Jour choisie (Réglages › Ambiance) : onglet, jour, heure, bouton, + et courbe la suivent */
function couleurJour(){var r=document.documentElement,v=document.getElementById("v2");if(!v)return;
  var a={};try{a=JSON.parse(localStorage.getItem((window.PCV2&&PCV2.pre?PCV2.pre():"")+"pc-v2-amb")||localStorage.getItem("pc-v2-amb")||"{}")}catch(_){}
  var jour=r.classList.contains("v2-a-jour")||(!r.classList.contains("v2-a-nuit")&&!r.classList.contains("v2-a-mat")&&!r.classList.contains("v2-a-lis"));
  r.classList.toggle("v2-aci-c",jour);if(!jour)return;
  var c=getComputedStyle(v),g=function(k){return (c.getPropertyValue(k)||getComputedStyle(r).getPropertyValue(k)).trim()};
  [["--aci-tu","--v-ac"],["--aci-tut","--v-act"],["--aci-rd","--v-rd"],["--aci-pl","--v-pl"]].forEach(function(p){var x=g(p[1]);if(x)r.style.setProperty(p[0],x)})}
function remodeler(el){var jr=el.querySelector(".v2-jr");if(!jr||jr.querySelector(".v2-hz"))return;
  var mom=jr.querySelector(".v2-mom"),vide=!!jr.querySelector(".v2-hrv");
  /* le rendez-vous : nom + lieu à gauche, Y aller à droite (seulement s'il y a un lieu) */
  if(mom){var icm=svg(mom.querySelector(".ic svg")),ya=mom.querySelector("[data-v2ya]"),cap=(mom.querySelector(".v2-cap")||{}).textContent||"",bx=mom.querySelector(".x b"),
      t=bx?(bx.firstChild&&bx.firstChild.nodeType===3?bx.firstChild.nodeValue:bx.textContent):"";
    mom.classList.add("v2-hz");
    mom.innerHTML=vide?'<div class="l1">'+icm+"<b>"+esc(cap||"Aujourd’hui")+"</b><span>· Journée libre</span></div>"+
        '<button type="button" class="hbt" data-v2nr="09:00" aria-label="Planifier un rendez-vous">'+ic("plus",1.8)+"Planifier un rendez-vous</button>"
      :'<div class="l1">'+icm+"<b>"+esc(String(t).replace(/\s·.*$/,"").trim())+"</b><span>· "+esc(cap)+"</span></div>"+
        (ya?'<button type="button" class="hbt" data-v2ya="'+esc(ya.dataset.v2ya)+'" aria-label="Y aller : '+esc(ya.dataset.v2ya)+'">'+svg(ya.querySelector("svg"))+"Y aller</button>":"")}
  /* À faire : la chose la plus urgente dans une case, son vrai bouton à droite */
  var af=el.querySelector(".v2-af"),h=af&&af.querySelector(".v2-afh");
  if(h){var calme=h.classList.contains("calme"),d=document.createElement("div");d.className="v2-hz"+(calme?" calme":"");
    if(calme)d.innerHTML='<div class="l1"><svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/></svg><b>Tout est à jour</b><span>· Aucun imprévu</span></div>';
    else{var n=(h.querySelector(".x b")||{}).textContent||"",s=(h.querySelector(".x span")||{}).textContent||"",pl=h.querySelector(".bt.pl"),tel=h.querySelector("a.bt[href^='tel:']"),
        lab=(pl&&pl.getAttribute("aria-label"))||"Ouvrir",retard=/retard/i.test(s);
      d.setAttribute("data-v2af",h.getAttribute("data-v2af")||"0");d.setAttribute("role","button");d.tabIndex=0;
      d.innerHTML='<div class="l1">'+ic(retard?"eur":"chev",1.6)+"<b>"+esc(n)+"</b><span>· "+esc(retard?s.split(" · ")[0]:s)+"</span></div>"+
        (tel?'<a class="hbt tl" href="'+esc(tel.getAttribute("href"))+'" aria-label="'+esc(tel.getAttribute("aria-label")||"Appeler")+'">'+ic("tel",1.6)+"</a>":"")+
        '<span class="hbt">'+(/^relancer/i.test(lab)?ic("cloche",1.6):svg(pl&&pl.querySelector("svg")))+esc(lab)+"</span>"}
    h.replaceWith(d)}
  /* tuiles : icône devant le titre, « Encaissé ce mois », pieds « Voir le planning » / « Marge du mois » */
  var T=el.querySelectorAll(".v2-tlB"),ik=["horl","eur"];
  Array.prototype.forEach.call(T,function(tl,i){var b=tl.querySelector(".hd b");if(b&&!tl.querySelector(".hd .ti")){var w=document.createElement("span");w.innerHTML=ic(ik[i],1.6);var sv=w.firstChild;if(sv){sv.classList.add("ti");b.parentNode.insertBefore(sv,b)}}});
  if(T[0]&&!T[0].querySelector(".ftl"))T[0].insertAdjacentHTML("beforeend",'<span class="ftl">Voir le planning<span>›</span></span>');
  if(T[1]&&!T[1].querySelector(".ftl")){var m=(T[1].querySelector(".sub.rs b")||{}).textContent||"";T[1].insertAdjacentHTML("beforeend",'<span class="ftl"><em>Marge du mois</em>'+(m?"<b>"+esc(m)+"</b>":"")+"</span>")}
  var big=el.querySelector(".v2-tlB.ca .big");if(big&&!big.parentNode.querySelector(".e10")&&!big.classList.contains("sm"))big.insertAdjacentHTML("afterend",'<span class="sub e10">Encaissé ce '+(T[1]&&/Mois/.test(T[1].querySelector(".hd .pl")?T[1].querySelector(".hd .pl").textContent:"")?"l’année":"mois")+"</span>");
  /* heures sur 2 chiffres : 08:00 */
  Array.prototype.forEach.call(el.querySelectorAll(".v2-hrs .v2-hr span"),function(s){s.textContent=s.textContent.replace(/^(\d):(\d\d)$/,"0$1:$2")});
  /* barre de Demain : du début du 1er rendez-vous à sa fin (8h-19h), sinon les cases occupées */
  Array.prototype.forEach.call(el.querySelectorAll(".v2-tlB .frise.cel"),function(f){if(f.querySelector(".pl5"))return;var t=f.closest(".v2-tlB"),c=Array.prototype.filter.call(f.children,function(x){return x.tagName==="I"}),N=c.length||11;
    var hm=function(s){var m=s&&String(s).match(/(\d{1,2})[:h](\d{2})/);return m?+m[1]+m[2]/60:null},a=hm((t.querySelector(".big")||{}).textContent),e=null,s2=t.querySelector(".s2");
    if(s2){var mm=s2.textContent.match(/jusqu.à\s*(\d{1,2}[:h]\d{2})/);if(mm)e=hm(mm[1])}
    var L,W;if(a!=null&&e!=null&&e>a){L=(a-8)/N;W=(e-a)/N}else{var o=c.map(function(x,i){return x.classList.contains("o")?i:-1}).filter(function(i){return i>=0});if(!o.length)return;L=o[0]/N;W=o.length/N}
    L=Math.max(0,Math.min(1,L));W=Math.max(.04,Math.min(1-L,W));var b=document.createElement("b");b.className="pl5";b.style.left=(L*100)+"%";b.style.width=(W*100)+"%";f.appendChild(b)})}
/* mise en page qui dépend de la taille : bouton à droite (≥ 701 px de haut, bouton court), tuiles jusqu'au + (au plus carrées) */
function placer(el){if(MAT())return;
  Array.prototype.forEach.call(el.querySelectorAll(".v2-hz"),function(z){var bt=z.querySelector(".hbt:not(.tl)"),ok=innerHeight>700&&bt&&bt.textContent.trim().length<=12;z.classList.toggle("v2-rgt",!!ok);
    var s=z.querySelector(".l1>span");if(s){if(!s.dataset.t0)s.dataset.t0=s.textContent;s.textContent=ok?s.dataset.t0.replace(/^\s*·\s*/,""):s.dataset.t0;s.classList.toggle("rt",ok&&/retard/i.test(s.textContent))}});
  var t=el.querySelector(".v2-tlsB"),pl=document.getElementById("v2-plus");if(!t||!pl)return;var T=t.querySelectorAll(".v2-tlB");
  Array.prototype.forEach.call(T,function(e){e.style.removeProperty("height");e.classList.remove("z13")});
  if(getComputedStyle(t).display==="none"||!T.length)return;
  var r=T[0].getBoundingClientRect(),h=Math.min(Math.round(pl.getBoundingClientRect().top-12-r.top),Math.round(r.width));if(h<=r.height+4)return;
  Array.prototype.forEach.call(T,function(e){if(h<185)e.classList.add("z13");e.style.setProperty("height",h+"px","important")})}
window.PCACCIMG=function(el){if(!el)return;couleurJour();var tel=el.classList.contains("v2-acB");document.documentElement.classList.toggle("v2-aci",tel&&!MAT());
  if(MAT()||!tel){var o=document.querySelector("#v2 .v2-stb");if(o)o.remove();return}bande();
  try{remodeler(el)}catch(e){try{console.error(e)}catch(_){}}
  requestAnimationFrame(function(){requestAnimationFrame(function(){try{placer(el);bande()}catch(e){}})})};
addEventListener("resize",function(){requestAnimationFrame(function(){if(document.documentElement.classList.contains("v2-aci"))bande();var el=document.querySelector("#v2 .v2-acB");if(el)try{placer(el)}catch(e){}})});
})();
