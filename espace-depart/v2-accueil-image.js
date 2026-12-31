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
    if(calme)d.innerHTML='<div class="l1"><svg class="ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/></svg><b>Tout est sous contrôle</b><span>· Aucune relance urgente aujourd’hui</span></div>';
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

/* 29/12 COPIE DE L'IMAGE 2 DE CYRIL (4 thèmes : Albâtre = Jour, Liseuse sombre, Sépia, Chantier nuit = Graphite), validée en maquette
   (planches 101 à 112 du fil « Finir l'Accueil d'après mon image ») : icônes au trait, tuiles redessinées (frise à capsule, courbe à lueur),
   avec les VRAIES données et les VRAIS boutons (data-v2go / data-v2ca / data-v2af / data-v2ya). Couleurs : v2-accueil-copie.css. */
var CPT=["alb","sep","lisd","cha"];
function cpOn(){var r=document.documentElement;return CPT.some(function(c){return r.classList.contains("v2-a-"+c)})}
var LU={pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 nav:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
 bell:'<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
 chev:'<path d="m9 18 6-6-6-6"/>',
 cup:'<path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c-.6.8.6 1.6 0 2.5M12 3.5c-.6.8.6 1.6 0 2.5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 eur:'<path d="M4 10h12"/><path d="M4 14h9"/><path d="M19 6a7.7 7.7 0 0 0-5.2-2A7.9 7.9 0 0 0 6 12c0 4.4 3.5 8 7.8 8 2 0 3.8-.8 5.2-2"/>'};
function lu(n,w,cl){return '<svg class="cpi'+(cl?" "+cl:"")+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.6)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+LU[n]+"</svg>"}
function tx(e){return e?e.textContent.trim():""}
/* prochain rendez-vous après demain (tuile Demain d'un jour vide), sur 60 jours */
var JN=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
function prochain(n){var L=[];try{var A=window.PCF2&&PCF2.A;if(!A||!A.evs)return null;var d=new Date();d.setHours(12,0,0,0);
  for(var k=2;k<=60&&L.length<(n||1);k++){var x=new Date(d);x.setDate(d.getDate()+k);var ks=x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2),E=(A.evs(ks)||[]).slice();
    E.sort(function(a,b){return (A.hm?A.hm(a.s)-A.hm(b.s):0)});E.forEach(function(e){if(L.length>=(n||1))return;var m=String(e.s||"").match(/(\d{1,2})[:h](\d{2})/);
      L.push({j:JN[x.getDay()]+" "+x.getDate(),c:JN[x.getDay()].slice(0,3)+". "+x.getDate(),h:m?("0"+m[1]).slice(-2)+":"+m[2]:"",t:[e.t,String(e.w||"").split("·")[0].trim()].filter(Boolean).join(" · ")})})}}catch(_){}return n?L:(L[0]||null)}
/* factures envoyées pas encore payées (HT), comme le « À encaisser » de l'Espace */
function attente(){try{var P=window.PCV2;if(P&&P.caData){var S=P.caData();return S&&!S.charge?(+S.enc||0):0}}catch(_){}return 0}
function eurTxt(v){return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f")+"\u00a0€"}
/* Nouveau devis (journée dégagée) = la même fenêtre que le + de Devis */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#v2 [data-cpnd]");if(!b)return;try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}try{window.PCV2.PLUS.devis()}catch(_){try{PCV2.aller("devis")}catch(__){}}});
function copie(el){
  /* bloc du jour : icône épingle, Y aller avion */
  var mom=el.querySelector(".v2-jr .v2-hz");if(mom&&!mom.dataset.cp){mom.dataset.cp=1;var i0=mom.querySelector(".l1>svg");if(i0&&!mom.querySelector(".v2-hrv")){var w=document.createElement("span");var lib=!!el.querySelector(".v2-jr .v2-hrv")||/journ[ée]e libre/i.test(tx(mom));if(lib)mom.classList.add("cpv");w.innerHTML=lu(lib?"clock":"pin",1.6,"cpl");i0.replaceWith(w.firstChild)
      /* 29/12 19h30 CHOIX Cyril (sa 2e image, icône fine) : jour sans rendez-vous = « Journée dégagée » + 2 vrais boutons ; les heures + du jour vide laissent la place */
      if(lib){var nr=(mom.querySelector("[data-v2nr]")||{}).getAttribute;nr=nr?mom.querySelector("[data-v2nr]").getAttribute("data-v2nr"):"09:00";mom.classList.add("cpdg");
        mom.innerHTML='<span class="cpdg-i" aria-hidden="true"></span><span class="cpdg-x"><b>Journée dégagée</b><i>Idéal pour vos devis ou le suivi client</i><span class="cpdg-b">'+
          '<button type="button" data-v2nr="'+esc(nr)+'" aria-label="Planifier un rendez-vous">'+lu("plus",1.8)+'Planifier un rdv</button><button type="button" data-cpnd="1" aria-label="Nouveau devis">'+lu("plus",1.8)+"Nouveau devis</button></span></span>";
        var hv=el.querySelector(".v2-jr .v2-hrs.v2-hrv");if(hv)hv.classList.add("cpdg-h")}}
    var ya=mom.querySelector(".hbt[data-v2ya]>svg");if(ya){var w2=document.createElement("span");w2.innerHTML=lu("nav",1.9);ya.replaceWith(w2.firstChild)}}
  /* À faire : € au trait, cloche sur Relancer, « Tout voir » avec chevron */
  var af=el.querySelector(".v2-af .v2-hz");if(af&&!af.dataset.cp){af.dataset.cp=1;var i1=af.querySelector(".l1>svg");if(i1&&!af.classList.contains("calme")&&/retard|factur|€/i.test(tx(af))){var w3=document.createElement("span");w3.innerHTML=lu("eur",2,"cpl");i1.replaceWith(w3.firstChild)}
    var bt=af.querySelector(".hbt:not(.tl)");if(bt&&/relancer/i.test(tx(bt))){var s0=bt.querySelector("svg");if(s0){var w4=document.createElement("span");w4.innerHTML=lu("bell",1.9);s0.replaceWith(w4.firstChild)}bt.classList.add("cprl")}}
  var tv=el.querySelector(".v2-af .v2-tv");if(tv&&!tv.dataset.cp){tv.dataset.cp=1;tv.innerHTML="Tout voir"+lu("chev",1.6)}
  /* tuiles redessinées */
  var T=el.querySelectorAll(".v2-tlsB .v2-tlB");
  Array.prototype.forEach.call(T,function(t){if(t.dataset.cp)return;t.dataset.cp=1;var ca=t.classList.contains("ca"),hd=t.querySelector(".hd"),b=tx(hd&&hd.querySelector("b")),pl=tx(hd&&hd.querySelector(".pl")).replace(/\s*›\s*$/,""),big=t.querySelector(".big"),h="";
    if(!ca){var sub=tx(t.querySelector(".sub:not(.s2)")),s2=tx(t.querySelector(".sub.s2")),p5=t.querySelector(".frise .pl5"),vide=!!t.querySelector(".frise.vide");
      h='<span class="cp-hd"><b>'+esc(b)+"</b>"+(pl?'<i class="cp-pil">'+esc(pl)+"</i>":"")+'</span><span class="cp-big">'+esc(tx(big))+'</span><span class="cp-t">'+esc(sub)+"</span>"+(s2?'<span class="cp-s">'+esc(s2)+"</span>":"");
      var fv=t.querySelector(".frise.vide");h+='<span class="cp-fr'+(vide?" vide":"")+'">'+(vide?esc(tx(fv)):"")+(p5?'<span class="cap" style="left:'+p5.style.left+";width:"+p5.style.width+'"><i></i><b></b><i></i></span>':"")+"</span>";
      var NX=vide?prochain(3):[],nx=NX[0];if(nx){t.classList.add("cpnx");h='<span class="cp-hd"><b>'+esc(b)+'</b></span><span class="cp-big"><span class="cpk">Prochain rdv</span><small>'+esc(nx.j+" · "+nx.h)+'</small></span><span class="cp-t">'+esc(nx.t)+'</span><span class="cp-cap" aria-hidden="true"><i></i><i></i></span>'+
        /* 29/12 Cyril « plus l'écran est grand plus on montre de choses » : les rendez-vous suivants, montrés seulement si la tuile a la place (cpbig) */
        (NX.length>1?'<span class="cp-nx"><b>Ensuite</b>'+NX.slice(1).map(function(r){return "<span><em>"+esc(r.c+" · "+r.h)+"</em>"+esc(r.t)+"</span>"}).join("")+"</span>":"")}
      h+='<span class="cp-hh"><span>8h</span><span>12h</span><span>16h</span></span>'+
        /* 30/12 Cyril : rien de prévu → sur grand écran (cpbig) la place des rdv suivants, en fantôme gris clair */
        (vide&&!nx?'<span class="cp-gh" aria-hidden="true"><b>Ensuite</b><span><i style="width:46%"></i><i style="width:78%"></i></span><span><i style="width:38%"></i><i style="width:66%"></i></span></span>':"")+
        '<span class="cp-ft">Voir le planning'+lu("chev",1.7)+"</span>"}
    else{var e10=tx(t.querySelector(".sub.e10"))||tx(t.querySelector(".sub:not(.rs)")),mb=t.querySelector(".sub.rs b"),crb=t.querySelector(".crb"),an=/^\d{4}$/.test(b);
      h='<span class="cp-hd"><b>€ '+esc(b)+'</b><i class="cp-yr">'+esc(pl)+lu("chev",1.7)+'</i></span><span class="cp-big">'+(big?big.innerHTML:"")+'</span><span class="cp-e">'+esc(e10||"")+"</span>"+(!mb&&tx(t.querySelector(".sub.rs"))?(function(){var at=attente();return at>0?'<span class="cp-at">'+esc(eurTxt(at))+" en attente</span>":'<span class="cp-rs">'+esc(tx(t.querySelector(".sub.rs")))+"</span>"})():"");
      if(crb){var c2=crb.cloneNode(true),sv=c2.querySelector("svg");if(sv){var id="cpm"+Math.random().toString(36).slice(2,7),df=sv.querySelector("defs");
          if(df)df.insertAdjacentHTML("beforeend",'<linearGradient id="'+id+'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="60"><rect width="200" height="60" fill="url(#'+id+'g)"/></mask>');
          var ar=sv.querySelector("path.ar");if(ar)ar.setAttribute("mask","url(#"+id+")")}
        c2.className="crb cp-crb";h+=c2.outerHTML}
      /* 29/12 Cyril (jour calme) : à 0 € avec des factures en attente, courbe « Potentiel » dorée en pointillés qui monte jusqu'à la pastille */
      /* 30/12 Cyril : à 0 € sans rien en attente, courbe « fantôme » gris clair (la forme d'une courbe, sans chiffres ni point) */
      if(t.classList.contains("nul")&&h.indexOf("cp-at")<0){t.classList.add("cpgh");var GD="M0 57 C22 57 34 55 52 49 C70 43 84 41 104 41 C126 41 138 38 152 32 C166 26 182 22 200 19";
        h=h.replace(/(<path class="ln"[^>]*?) d="[^"]*"/,'$1 d="'+GD+'"').replace(/(<path class="ar"[^>]*?) d="[^"]*"/,'$1 d="'+GD+' L200 60 L0 60 Z"')}
      if(t.classList.contains("nul")&&h.indexOf("cp-at")>=0){t.classList.add("cppo");var gc="#E2B676",gi="cpo"+Math.random().toString(36).slice(2,7);
        h+='<span class="cp-po" aria-hidden="true"><svg viewBox="0 0 200 62" preserveAspectRatio="none"><defs><linearGradient id="'+gi+'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+gc+'" stop-opacity=".42"/><stop offset="1" stop-color="'+gc+'" stop-opacity="0"/></linearGradient><linearGradient id="'+gi+'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="'+gi+'"><rect width="200" height="62" fill="url(#'+gi+'b)"/></mask></defs>'+
          '<path class="f" d="M2 60 C95 60 145 50 196 4 L196 62 L2 62Z" fill="url(#'+gi+'a)" mask="url(#'+gi+')"/><path d="M2 60 C95 60 145 50 196 4" fill="none" stroke="'+gc+'" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/></svg>'+
          '<svg class="cpd" viewBox="0 0 10 10"><circle class="f" cx="5" cy="5" r="4.5" fill="'+gc+'"/></svg><b>Potentiel</b></span>'}
      h+='<span class="cp-ft"><em>Marge du mois</em>'+(mb?'<b class="'+(mb.classList.contains("bas")?"bas":"")+'">'+esc(tx(mb))+"</b>":"")+"</span>"}
    t.innerHTML=h;t.classList.add("cp")})}
/* mise en page qui dépend de la taille : bouton à droite (≥ 701 px de haut, bouton court), tuiles jusqu'au + (au plus carrées) */
function placer(el){if(MAT())return;
  /* 31/12 Cyril « les deux blocs de l'Accueil bougent quand on revient » : la page Accueil cachée (on est sur une autre page) n'a pas de taille ;
     la mesurer donnait des tuiles de toute la hauteur, remises à leur taille seulement à l'arrivée. Cachée : on ne touche à rien, v2.js la place au moment où elle redevient visible */
  var pg=el.closest&&el.closest(".v2-pg");if((pg&&pg.hidden)||!el.getClientRects().length){el._plAtt=1;return}el._plAtt=0;
  Array.prototype.forEach.call(el.querySelectorAll(".v2-hz"),function(z){var bt=z.querySelector(".hbt:not(.tl)"),ok=innerHeight>700&&bt&&bt.textContent.trim().length<=12;z.classList.toggle("v2-rgt",!!ok);
    var s=z.querySelector(".l1>span");if(s){if(!s.dataset.t0)s.dataset.t0=s.textContent;s.textContent=ok?s.dataset.t0.replace(/^\s*·\s*/,""):s.dataset.t0;s.classList.toggle("rt",ok&&/retard/i.test(s.textContent))}});
  var t=el.querySelector(".v2-tlsB"),pl=document.getElementById("v2-plus");if(!t||!pl)return;var T=t.querySelectorAll(".v2-tlB");
  Array.prototype.forEach.call(T,function(e){e.style.removeProperty("height");e.style.removeProperty("max-height");e.classList.remove("z13","cpse","cpbig")});t.style.removeProperty("height");t.style.removeProperty("max-height");
  /* copie de l'image : À faire garde sa hauteur, les tuiles vont jusqu'au + (retirées s'il reste moins de 88 px) */
  if(document.documentElement.classList.contains("v2-cp")&&T.length){var a=el.querySelector(".v2-afB");if(a)a.style.height="";t.style.display="";
    var top=T[0].getBoundingClientRect().top,rm=Math.round(pl.getBoundingClientRect().top-12-top);
    /* 29/12 Cyril : les tuiles descendent jusqu'à 12 px du + sur toutes les tailles ; petite tuile (SE) = l'essentiel (cpse), grande = on montre plus (cpbig) */
    /* 31/12 vidéo de Cyril : près du seuil, la tuile Demain changeait de forme à l'arrivée (fantôme « Ensuite » puis non) → seuil avec une marge */if(el._cpb==null||rm>=233||rm<217)el._cpb=rm>=225;if(rm<88)t.style.display="none";else{t.style.setProperty("height","auto","important");t.style.setProperty("max-height","none","important");
      Array.prototype.forEach.call(T,function(e){e.style.setProperty("height",rm+"px","important");e.style.setProperty("max-height",rm+"px","important");e.classList.toggle("cpse",rm<150);e.classList.toggle("cpbig",el._cpb)})}
    cpTaille(el);return}
  if(getComputedStyle(t).display==="none"||!T.length){cpTaille(el);return}
  var r=T[0].getBoundingClientRect(),h=Math.min(Math.round(pl.getBoundingClientRect().top-12-r.top),Math.round(r.width));if(h<=r.height+4){cpTaille(el);return}
  Array.prototype.forEach.call(T,function(e){if(h<185)e.classList.add("z13");e.style.setProperty("height",h+"px","important")});cpTaille(el)}
/* copie de l'image : petites tuiles (iPhone SE) sans graphique, Relancer en rond sur très petit écran */
function cpTaille(el){if(!document.documentElement.classList.contains("v2-cp"))return;
  /* journée dégagée : si les 2 boutons ne tiennent pas (police plus large), boutons resserrés, puis image plus petite */
  var dg=el.querySelector(".v2-jr .v2-hz.cpdg");if(dg){dg.classList.remove("serre","serre2");var bx=dg.closest(".v2-cd")||dg.parentNode,lb=dg.querySelector(".cpdg-b button:last-child");
    var dep=function(){return lb&&bx&&lb.getBoundingClientRect().right>bx.getBoundingClientRect().right-12};if(dep()){dg.classList.add("serre");if(dep())dg.classList.add("serre2")}}
  /* courbe fantôme : sur grand écran elle prend la place libre sous « Aucune facture payée » */
  Array.prototype.forEach.call(el.querySelectorAll(".v2-tlB.cpgh"),function(t){var c=t.querySelector(".cp-crb"),r=t.querySelector(".cp-rs");if(!c)return;c.style.removeProperty("height");
    if(t.classList.contains("cpbig")&&r){var tb=t.getBoundingClientRect(),top=r.getBoundingClientRect().bottom-tb.top+14,hh=Math.round(tb.height-15-top-30);if(hh>62)c.style.setProperty("height",hh+"px","important")}});
  /* courbe Potentiel : du bas (au-dessus de « Marge du mois ») jusqu'au niveau de la pastille « en attente » */
  Array.prototype.forEach.call(el.querySelectorAll(".v2-tlB.cppo"),function(t){var m=t.querySelector(".cp-po"),a=t.querySelector(".cp-at"),f=t.querySelector(".cp-ft");if(!m||!a||!f)return;
    var tb=t.getBoundingClientRect(),ab=a.getBoundingClientRect(),fb=f.getBoundingClientRect();m.style.top=Math.round(ab.top-tb.top+ab.height/2-5)+"px";m.style.bottom=Math.round(tb.bottom-fb.top+3)+"px"});
  Array.prototype.forEach.call(el.querySelectorAll(".v2-tlsB .v2-tlB.cp"),function(t){t.classList.toggle("cpc",t.getBoundingClientRect().height<112)});
  var r=el.querySelector(".v2-af .hbt.cprl");if(r)r.classList.toggle("rond",innerWidth<360);
  /* journée libre : « Planifier un rendez-vous » en rond + si le jour ne tient plus à côté (SE, 320) */
  var pv=el.querySelector(".v2-jr .v2-hz.cpv .hbt");if(pv){pv.classList.remove("rond");var pb=el.querySelector(".v2-jr .v2-hz.cpv .l1 b");if(innerWidth<360||(pb&&pb.scrollWidth>pb.clientWidth+1))pv.classList.add("rond")}
  /* sous-ligne sur sa propre ligne : sans le « · » du début */
  Array.prototype.forEach.call(el.querySelectorAll(".v2-hz .l1>span"),function(s){if(!s.dataset.t0)s.dataset.t0=s.textContent;s.textContent=s.dataset.t0.replace(/^\s*·\s*/,"")})}
window.PCACCIMG=function(el){if(!el)return;couleurJour();var tel=el.classList.contains("v2-acB");document.documentElement.classList.toggle("v2-aci",tel&&!MAT());
  if(MAT()||!tel){document.documentElement.classList.remove("v2-cp");var o=document.querySelector("#v2 .v2-stb");if(o)o.remove();return}bande();
  try{remodeler(el)}catch(e){try{console.error(e)}catch(_){}}
  var cp=cpOn();document.documentElement.classList.toggle("v2-cp",cp);if(cp)try{copie(el)}catch(e){try{console.error(e)}catch(_){}}
  requestAnimationFrame(function(){requestAnimationFrame(function(){try{placer(el);bande()}catch(e){}})})};
window.PCACCIMG.placer=function(el){if(el)try{placer(el)}catch(_){}};
addEventListener("resize",function(){requestAnimationFrame(function(){if(document.documentElement.classList.contains("v2-aci"))bande();var el=document.querySelector("#v2 .v2-acB");if(el)try{placer(el)}catch(e){}})});
})();
