/* 2/1/2027 ACCUEIL B (go Cyril 2/1 01h13 ; maquettes 338 à 372 du fil « Finir l'Accueil avec la barre en bas »).
   Téléphone, ambiance Jour (alb) seulement : ailleurs (iPad, autres ambiances) rien ne change.
   Ce fichier ne redessine pas l'Espace : il pose la classe html.v2B (styles dans v2-b.css) et
   1 descend la roue dans la barre du bas (mêmes menus, même geste, juste placée et réduite comme sur l'image de Cyril) ;
   2 met le haut B : logo (retour à l'Accueil), recherche de la page, cloche et rond du compte (ce sont les vrais boutons de l'Espace qui sont touchés) ;
   3 recherche : texte de la page dans la case, la liste de la page filtrée pendant qu'on tape (avec l'onglet choisi, sans tenir compte des accents),
     « Aucun résultat dans … » + « Rechercher « … » dans toute l'application → » ; sur l'Accueil la recherche porte sur tout ; changer de page vide la case ;
   4 Accueil : espaces de 15 px, bloc du jour agrandi, 4 pastilles d'heure (les heures libres avec un +), icône devant Demain,
     « en attente » en grand quand rien n'est encaissé, À faire avec ses points (glisser la carte = la chose suivante), Ensuite sur une ligne. */
(function go(){
var d=document,R=d.documentElement,V=d.getElementById("v2");if(!V||!window.PCV2||!V.querySelector(".v2-roue")){go.n=(go.n||0)+1;if(go.n<600)setTimeout(go,100);return}
function $(s,e){return (e||d).querySelector(s)}function $$(s,e){return Array.prototype.slice.call((e||d).querySelectorAll(s))}
function ic(k,w){try{return PCV2.ic(k,w)}catch(_){return ""}}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function no(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()}
function tx(e){return e?String(e.textContent||"").replace(/\s+/g," ").trim():""}
function imp(e,k,v){e.style.setProperty(k,v,"important")}
function actif(){return !R.classList.contains("v2-tab")&&!R.classList.contains("v2-co")&&!R.classList.contains("v2-grand")&&R.classList.contains("v2-a-alb")}

/* ---------- 1 la barre du bas ---------- */
var dock=null,sep=null,LY=0;
function roue(){return $(".v2-roue",V)}
function menuC(){var ro=roue();return ro?$$(".v2-m.c",ro).filter(function(e){return e.getBoundingClientRect().width>0})[0]:null}
function placer(){var ro=roue();if(!ro)return;
  var W=innerWidth,H=innerHeight,bt=H-84,PAS=parseFloat(getComputedStyle(R).getPropertyValue("--v-pas"))||W/5;
  /* mesures de l'image de Cyril (écran de 390) : menus espacés de 60,9 px, Accueil centré à 160,5, icône 18,5 px, nom 10,6 px */
  var s=(60.9*W/390)/PAS,cx=160.5*W/390,tx0=cx-W/2*s;
  R.style.setProperty("--v2bi",(18.5/s)+"px");R.style.setProperty("--v2bl",(10.6/s)+"px");R.style.setProperty("--v2bds",(4/s)+"px");
  var mk=function(x){return (((x*W/390)-tx0)/s/W*100).toFixed(1)+"%"};R.style.setProperty("--v2bm0",mk(252));R.style.setProperty("--v2bm1",mk(312));
  var put=function(ty){imp(ro,"transform","translate("+tx0+"px,"+ty+"px) scale("+s+")")};
  put(bt);var a=menuC();if(!a)return;var sv=$("svg",a);if(!sv)return;
  var ty=bt+(bt+15-sv.getBoundingClientRect().top);put(ty);ro._v2b=ty;
  /* nom : centre à +45,4 ; point : centre à +58,8 */
  var l=$(".l",a);if(l){var lr=l.getBoundingClientRect();LY=LY+(bt+45.4-(lr.top+lr.height/2))/s;R.style.setProperty("--v2bly",LY+"px")}
  var mr=a.getBoundingClientRect();R.style.setProperty("--v2bd",((bt+58.8-mr.top)/s-2/s)+"px")}
function placerSiBesoin(){var a=menuC(),sv=a&&$("svg",a);if(!sv){return}var t=sv.getBoundingClientRect().top,bt=innerHeight-84;if(Math.abs(t-(bt+15))>1.5)placer()}

/* ---------- 2 le haut B ---------- */
var hd=null,inp=null,pil=null,bell=null,CUR=null,GARDE=null,OUV=false;
var PH={accueil:"Client, devis, chantier…",devis:"Un devis, un client…",chantiers:"Un chantier, une adresse…",factures:"Une facture, un client…",cotes:"Une prise de cotes…",clients:"Un client, un téléphone…",produits:"Un produit, une réf…",predevis:"Un pré-devis, un client…",depenses:"Une dépense…",achats:"Un achat, un fournisseur…",planning:"Un rendez-vous, un chantier…"};
function nomPage(){var a=menuC(),l=a&&$(".l",a);return tx(l)||"cette page"}
function monte(){if(hd)return;var ro=roue(),ht=$(".v2-haut",V);if(!ro||!ht)return;
  dock=d.createElement("div");dock.id="v2Dock";dock.setAttribute("aria-hidden","true");V.insertBefore(dock,ro);
  sep=d.createElement("div");sep.id="v2Sep";sep.setAttribute("aria-hidden","true");V.appendChild(sep);
  hd=d.createElement("div");hd.id="v2Hd";
  hd.innerHTML='<button type="button" class="lg" aria-label="Accueil"><svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14.6" fill="none" stroke="#4A6280" stroke-width="4.6"/><circle cx="17" cy="17" r="4.9" fill="#4A6280"/></svg></button>'+
    '<label class="pil">'+ic("loupe",1.6)+'<input type="search" data-sxq autocomplete="off" enterkeyhint="search" aria-label="Rechercher"><button type="button" class="x" aria-label="Effacer la recherche">×</button></label>'+
    '<button type="button" class="cl" aria-label="Notifications">'+ic("cloche",1.6)+'<b></b></button><button type="button" class="av" aria-label="Mon compte"></button>';
  ht.appendChild(hd);inp=$("input",hd);pil=$(".pil",hd);bell=$(".cl b",hd);
  $(".lg",hd).addEventListener("click",function(){vider();try{PCV2.aller("accueil")}catch(_){}});
  $(".x",hd).addEventListener("click",function(e){e.preventDefault();e.stopPropagation();inp.value="";appliquer()});
  $(".cl",hd).addEventListener("click",function(){var b=$(".v2-cl",V);if(b)b.click()});
  $(".av",hd).addEventListener("click",function(){var b=$(".v2-ju",V);if(b)b.click()});
  pil.addEventListener("pointerdown",function(){OUV=true;pil.classList.add("f")});
  inp.addEventListener("input",appliquer);
  inp.addEventListener("pc-sxferme",function(){OUV=false;pil.classList.remove("f")});
  majHaut()}
function majHaut(){if(!hd)return;var ju=$(".v2-ju",V),av=$(".av",hd),t=tx(ju);if(av.textContent!==t)av.textContent=t;
  var n=0;try{n=PCV2.choses().length}catch(_){}var nn=n>0?(n>99?"99+":String(n)):"";if(bell.textContent!==nn)bell.textContent=nn;
  var ph=PH[CUR]||("Dans "+nomPage()+"…");if(inp.placeholder!==ph)inp.placeholder=ph}
function vider(){if(!inp)return;var avait=!!inp.value;inp.value="";pil.classList.remove("q");R.classList.remove("v2Bg");
  $$(".v2Bx",V).forEach(function(e){e.classList.remove("v2Bx")});$$(".v2Bvide",V).forEach(function(e){e.remove()});
  $$("#v2 input.pdl-in,#v2 input[data-pdli]").forEach(function(p){if(p.value){p.value="";p.dispatchEvent(new Event("input",{bubbles:true}))}});
  if(OUV||avait){OUV=false;pil.classList.remove("f");try{if(window.PCSaisie&&PCSaisie.ferme)PCSaisie.ferme()}catch(_){}try{inp.blur()}catch(_){}}}

/* ---------- 3 la recherche ---------- */
function pageEl(k){return $('.v2-pg[data-v="'+(k||CUR)+'"]',V)}
function mots(q){return no(q).split(/\s+/).filter(Boolean)}
function va(t,w){var s=no(t);return w.every(function(x){return s.indexOf(x)>-1})}
function items(pg){return $$(".v2-l",pg).filter(function(b){return !b.closest(".v2Bvide,.v2-afB,.v2-tlsB")})}
var BUSY=false;
function appliquer(){if(!inp)return;var q=inp.value.trim();pil.classList.toggle("q",!!q);
  if(CUR==="accueil"){R.classList.toggle("v2Bg",!!q);if(q)glob(q);return}
  if(!$("#v2Glob.vu"))R.classList.remove("v2Bg");
  var pg=pageEl();if(!pg)return;
  var pin=$("input.pdl-in,input[data-pdli]",pg);if(pin){if(pin.value!==q){pin.value=q;pin.dispatchEvent(new Event("input",{bubbles:true}))}return}
  filtre(pg,q)}
function filtre(pg,q){BUSY=true;try{var w=mots(q),it=items(pg),k=0;
  it.forEach(function(b){var ok=!w.length||va(b.textContent,w);if(b.classList.contains("v2Bx")===ok)b.classList.toggle("v2Bx",!ok);if(ok)k++});
  /* une liste dont plus rien ne reste est cachée, sinon elle réapparaît */
  $$(".v2-cd",pg).forEach(function(c){var L=items(c);if(!L.length||c.closest(".v2Bvide"))return;var vide=w.length&&L.every(function(b){return b.classList.contains("v2Bx")});if(c.classList.contains("v2Bx")!==!!vide)c.classList.toggle("v2Bx",!!vide)});
  var e=$(".v2Bvide",pg);
  if(w.length&&!k){var h='<div class="i">'+ic("loupe",1.4)+'</div><b>Aucun résultat dans '+esc(nomPage())+'</b><span>pour « '+esc(q)+' »</span><button type="button" data-v2bglob="1">Rechercher « '+esc(q)+' » dans toute l’application →</button>';
    if(!e){e=d.createElement("div");e.className="v2Bvide";var at=it[0]?(it[0].closest(".v2-cd")||it[0]):null;if(at&&at.parentNode)at.parentNode.insertBefore(e,at);else pg.appendChild(e)}
    if(e._h!==h){e._h=h;e.innerHTML=h}}
  else if(e)e.remove()}finally{setTimeout(function(){BUSY=false},0)}}
/* toute l'application : les listes des pages de la roue, lues dans leur vrai dessin */
var GP=[["clients","Clients"],["devis","Devis"],["chantiers","Chantiers"],["factures","Factures"],["predevis","Pré-devis"],["produits","Produits"],["depenses","Dépenses"],["achats","Achats"],["cotes","Cotes"],["planning","Planning"]];
var glo=null;
function lignesDe(k){var el=pageEl(k),box=el;
  if(!el||!el.children.length){box=d.createElement("div");try{var h=PCV2.RENDU[k]&&PCV2.RENDU[k](k,box);if(typeof h==="string")box.innerHTML=h}catch(_){}}
  return $$(".v2-l,.pdl-r",box).filter(function(b){return !b.closest(".v2Bvide,.v2-afB")&&tx(b)})}
function glob(q){if(!glo){glo=d.createElement("div");glo.id="v2Glob";V.appendChild(glo);
    glo.addEventListener("click",function(e){var b=e.target.closest("[data-v2bk]");if(!b)return;var k=b.dataset.v2bk,qq=inp.value;GARDE=qq;R.classList.remove("v2Bg");glo.classList.remove("vu");try{PCV2.aller(k)}catch(_){}
      setTimeout(function(){CUR=PCV2.courant();inp.value=qq;GARDE=null;majHaut();appliquer()},80)})}
  glo.classList.add("vu");var w=mots(q),h="",tot=0;
  GP.forEach(function(g){var L=lignesDe(g[0]).filter(function(b){return va(b.textContent,w)});if(!L.length)return;tot+=L.length;
    h+='<div class="gt">'+esc(g[1])+"<span>"+L.length+"</span></div><div class=\"gl\">"+L.slice(0,3).map(function(b){var t=$(".x b,b",b),s=$(".x .v2-cap,.x span,span:not(.ic)",b),i=$(".ic svg,svg",b);
      return '<button type="button" data-v2bk="'+g[0]+'"><span class="ic">'+(i?i.outerHTML:ic("chev",1.5))+'</span><span class="x"><b>'+esc(tx(t)||tx(b))+"</b>"+(s&&tx(s)!==tx(t)?"<span>"+esc(tx(s))+"</span>":"")+"</span></button>"}).join("")+
      (L.length>3?'<button type="button" class="tv" data-v2bk="'+g[0]+'">Voir les '+L.length+" dans "+esc(g[1])+ic("chev",1.6)+"</button>":"")+"</div>"});
  if(!tot)h='<div class="v2Bvide"><div class="i">'+ic("loupe",1.4)+'</div><b>Aucun résultat</b><span>pour « '+esc(q)+' » dans l’application</span></div>';
  if(glo._h!==h){glo._h=h;glo.innerHTML=h;glo.scrollTop=0}}
V.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-v2bglob]");if(!b)return;e.stopPropagation();R.classList.add("v2Bg");glob(inp.value.trim())},true);
/* la page se redessine (nouvelles données, autre onglet) : le filtre est remis */
var MO=new MutationObserver(function(){if(BUSY||!inp||!inp.value.trim()||CUR==="accueil")return;clearTimeout(MO._t);MO._t=setTimeout(appliquer,60)});

/* ---------- 4 l'Accueil ---------- */
var SEL=0;
function retouches(el){if(!el||!R.classList.contains("v2B"))return;var pg=el.closest?el.closest(".v2-pg")||el:el;
  /* icône du Planning devant « Demain » */
  $$(".v2-tlB .cp-hd b",pg).forEach(function(b){if(b.querySelector(".v2Bi")||!/demain/i.test(tx(b)))return;var m=$$(".v2-roue .v2-m",V).filter(function(x){return /planning/i.test(tx(x))})[0],sv=m&&$("svg",m),s=d.createElement("span");s.className="v2Bi";s.innerHTML=sv?sv.outerHTML:ic("cal",1.6);b.insertBefore(s,b.firstChild)});
  /* Janvier : rien d'encaissé → ce qui est en attente en grand, « 0 € encaissé » dessous */
  $$(".v2-tlB.ca",pg).forEach(function(t){var big=$(".cp-big",t),e=$(".cp-e",t),at=$(".cp-at",t);if(!big||!at||big.dataset.v2b)return;
    if(/^0(\D|$)/.test(tx(big))&&/attente/i.test(tx(at))){var m=tx(at).replace(/\s*en attente.*$/i,"").replace(/\s*€\s*$/,""),p=m.split(",");big.innerHTML=esc(p[0])+"<small>"+(p[1]?","+esc(p[1]):"")+"&nbsp;€</small>";if(e)e.textContent="En attente ce mois";at.textContent="0 € encaissé";imp(at,"background","#F1F2F4");imp(at,"color","#6B6F76");big.dataset.v2b=1}});
  libres(pg);afPoints(pg)}
/* heures libres : toujours 4 pastilles, les heures pleines libres (après maintenant si c'est aujourd'hui, de 8h à 18h) avec un + */
function libres(pg){var h=$(".v2-jr .v2-hrs",pg);if(!h||h.classList.contains("v2-hrv"))return;
  var P=$$(".v2-hr",h).filter(function(p){return !p.classList.contains("v2Blib")});if(P.length>=4){$$(".v2Blib",h).forEach(function(x){x.remove()});return}
  var A=window.PCF2&&PCF2.A;if(!A||!A.evs)return;
  var jb=$$(".v2-jr [data-v2d]",pg),js=jb.filter(function(b){return /\b(on|sel|c)\b/.test(b.className)})[0],off=js?+js.dataset.v2d:0;if(isNaN(off))off=0;
  var t0=new Date(),dj=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate()+off),k=dj.getFullYear()+"-"+String(dj.getMonth()+1).padStart(2,"0")+"-"+String(dj.getDate()).padStart(2,"0");
  if(off<0){$$(".v2Blib",h).forEach(function(x){x.remove()});return}
  var E=[];try{E=(A.evs(k)||[]).map(function(e){var s=A.hm(e.s);return [s,e.e?A.hm(e.e):s+60]})}catch(_){return}
  var nm=off===0?t0.getHours()*60+t0.getMinutes():0,C=[];
  for(var t=Math.max(480,off===0?Math.ceil((nm+1)/60)*60:480);t<=1080&&P.length+C.length<4;t+=60){if(E.some(function(x){return t<x[1]&&t+60>x[0]}))continue;C.push(t)}
  var cle=C.join(",");if(h._v2b===cle&&$$(".v2Blib",h).length===C.length)return;h._v2b=cle;$$(".v2Blib",h).forEach(function(x){x.remove()});
  var mn=function(p){var s=tx($("span",p)).split(":");return (+s[0])*60+(+s[1]||0)};
  C.forEach(function(t){var hh=String(Math.floor(t/60)).padStart(2,"0")+":00",b=d.createElement("button");b.type="button";b.className="v2-hr v2Blib";b.dataset.v2nr=hh;b.setAttribute("aria-label","Nouveau rendez-vous à "+hh);b.innerHTML=ic("plus",1.6)+"<span>"+hh+"</span>";
    var nx=$$(".v2-hr",h).filter(function(p){return !p.classList.contains("v2Blib")&&mn(p)>t})[0];if(nx)h.insertBefore(b,nx);else h.appendChild(b)})}
/* À faire : un point par chose, la carte glisse au doigt vers la suivante (le bouton de la carte fait la vraie action) */
function carte(c,i,hz){var n=hz.cloneNode(true);n.dataset.v2af=String(i);var cli=c.cli||"",t1=c.r&&cli?cli+" · "+c.m:c.v1+" "+c.v2,t2=c.r?"Facture en retard":(c.s||c.e||"");
  var l1=$(".l1",n),b=l1&&$("b",l1),sp=l1&&$("span",l1),sv=l1&&$("svg",l1),bt=$(".hbt",n);
  if(b)b.textContent=t1;if(sp){sp.textContent=t2;sp.dataset.t0=c.r?"· Facture en retard":t2;sp.className=c.r?"rt":""}
  if(sv&&!c.r){var w=d.createElement("span");w.innerHTML=ic(c.ic||"chev",1.6);if(w.firstChild)sv.replaceWith(w.firstChild)}
  if(bt){bt.classList.toggle("cprl",!!c.r);bt.innerHTML=(c.r?(($("svg",$(".hbt",hz))||{}).outerHTML||""):ic(c.ic||"chev",1.6))+esc(c.r?"Relancer":c.v1)}
  return n}
function afPoints(pg){var af=$(".v2-afB",pg);if(!af||af.classList.contains("vide"))return;var C=[];try{C=PCV2.choses()}catch(_){}if(C.length<2){var o=$(".v2Bdots",af);if(o)o.remove();return}
  var hz=$(":scope>.v2-hz,:scope>.v2Bcar>.v2-hz",af);if(!hz)return;
  var car=$(".v2Bcar",af);if(!car){car=d.createElement("div");car.className="v2Bcar";car.setAttribute("data-v2glisse","1");hz.parentNode.insertBefore(car,hz);car.appendChild(hz);car._hz0=hz.cloneNode(true);SEL=0;glisse(car,af)}
  if(SEL>=C.length)SEL=0;
  var dots=$(".v2Bdots",af);if(!dots){dots=d.createElement("div");dots.className="v2Bdots";dots.setAttribute("aria-hidden","true");af.appendChild(dots)}
  var dh=C.map(function(_,i){return "<i"+(i===SEL?' class="on"':"")+"></i>"}).join("");if(dots._h!==dh){dots._h=dh;dots.innerHTML=dh}}
function montre(car,af,i){var C=[];try{C=PCV2.choses()}catch(_){}if(!C[i])return;SEL=i;var hz=i===0?car._hz0.cloneNode(true):carte(C[i],i,car._hz0);car.innerHTML="";car.appendChild(hz);afPoints(af.closest(".v2-pg")||af)}
function glisse(car,af){var x0=0,y0=0,on=false,go=false;
  car.addEventListener("touchstart",function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY;on=true;go=false},{passive:true});
  car.addEventListener("touchmove",function(e){if(!on)return;var t=e.touches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(!go){if(Math.abs(dx)<8)return;if(Math.abs(dy)>Math.abs(dx)){on=false;return}go=true}
    var hz=$(".v2-hz",car);if(hz)hz.style.transform="translateX("+dx+"px)";e.stopPropagation()},{passive:true});
  car.addEventListener("touchend",function(e){if(!on)return;on=false;var hz=$(".v2-hz",car);if(!go){return}var dx=(e.changedTouches[0]||{}).clientX-x0,C=[];try{C=PCV2.choses()}catch(_){}
    var n=C.length,i=SEL;if(dx<-50)i=(SEL+1)%n;else if(dx>50)i=(SEL-1+n)%n;
    if(i===SEL){if(hz){hz.style.transition="transform .2s";hz.style.transform=""}return}
    try{if(navigator.vibrate)navigator.vibrate(8)}catch(_){}
    if(hz){hz.style.transition="transform .16s ease-in";hz.style.transform="translateX("+(dx<0?-110:110)+"%)"}
    setTimeout(function(){montre(car,af,i);var n2=$(".v2-hz",car);if(!n2)return;n2.style.transform="translateX("+(dx<0?100:-100)+"%)";requestAnimationFrame(function(){requestAnimationFrame(function(){n2.style.transition="transform .22s cubic-bezier(.2,.8,.2,1)";n2.style.transform=""})})},160)});
  /* un clic juste après un glissé n'ouvre pas la chose */
  car.addEventListener("click",function(e){if(go){e.stopPropagation();e.preventDefault();go=false}},true)}
/* tailles : blocs de la maquette (iPhone jour 256 / À faire 136 ; SE 220 / 110), 15 px entre chaque, tuiles jusqu'à 15 px de la barre */
function fit(){var pg=pageEl("accueil");if(!pg||!R.classList.contains("v2B"))return;var jr=$(".v2-jr",pg),af=$(".v2-afB",pg),ts=$(".v2-tlsB",pg);if(!jr||!af||!ts)return;
  var se=innerHeight<700;R.classList.toggle("v2Bse",se);var HT=se?{jr:220,af:110}:{jr:256,af:136},g=15,bt=innerHeight-84,top=($(".v2-pages",V).getBoundingClientRect().top)+8;
  imp(jr,"height",HT.jr+"px");imp(jr,"margin-top","8px");imp(af,"height",HT.af+"px");imp(af,"margin-top",g+"px");imp(ts,"margin-top",g+"px");imp(ts,"gap",g+"px");
  var tl=Math.round(bt-g-(top+HT.jr+g+HT.af+g));
  if(tl<80){imp(ts,"display","none")}else{ts.style.removeProperty("display");imp(ts,"height",tl+"px");
    $$(".v2-tlB",ts).forEach(function(e){imp(e,"height",tl+"px");imp(e,"max-height",tl+"px");e.classList.toggle("cpse",tl<150);e.classList.toggle("cpbig",tl>=225)})}
  imp(pg,"padding-top","0");ensuite(ts)}
/* Ensuite sur une ligne : 1 rendez-vous, tous si la tuile a la place, rien si ça toucherait « Voir le planning » */
function ensuite(ts){$$(".v2-tlB.cpnx",ts).forEach(function(t){var nx=$(".cp-nx",t),ft=$(".cp-ft",t);if(!nx)return;t.classList.remove("v2Bn0");t.classList.toggle("v2Bn1",t.getBoundingClientRect().height<300);
  var ok=function(){var f=ft?ft.getBoundingClientRect().top:t.getBoundingClientRect().bottom-12;return nx.getBoundingClientRect().bottom<=f-6};
  if(!ok()){t.classList.add("v2Bn1");if(!ok())t.classList.add("v2Bn0")}})}

/* ---------- mise en route ---------- */
function on(){if(!R.classList.contains("v2B"))R.classList.add("v2B");monte();placerSiBesoin()}
function off(){if(!R.classList.contains("v2B"))return;R.classList.remove("v2B","v2Bg","v2Bse");vider();var ro=roue();if(ro)ro.style.removeProperty("transform")}
/* « en grand » : on rend la main tout de suite à la présentation d'avant (ni haut ni roue) */
try{new MutationObserver(function(){var g=R.classList.contains("v2-grand");if(g&&R.classList.contains("v2B"))off();else if(!g&&!R.classList.contains("v2B")&&actif())setTimeout(tour,0)}).observe(R,{attributes:true,attributeFilter:["class"]})}catch(_){}
function tour(){if(!actif()){off();return}on();var c="";try{c=PCV2.courant()}catch(_){}
  if(c!==CUR){var avant=CUR;CUR=c;if(GARDE==null&&avant!=null)vider();majHaut();var pg=pageEl();if(pg&&!pg._v2bmo){pg._v2bmo=1;MO.observe(pg,{childList:true,subtree:true})}}
  majHaut();if(CUR==="accueil"){var a=pageEl("accueil");if(a){retouches(a);fit()}}}
/* après chaque dessin de l'Accueil (v2-accueil-image.js) */
var PI=window.PCACCIMG;if(PI){var PI2=function(el){PI(el);if(actif())requestAnimationFrame(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){try{retouches(el);fit()}catch(e){try{console.error(e)}catch(_){}}})})})};PI2.placer=function(el){if(PI.placer)PI.placer(el);if(actif())try{fit()}catch(_){}};window.PCACCIMG=PI2}
addEventListener("resize",function(){setTimeout(function(){if(actif()){placer();fit()}},60)});
addEventListener("orientationchange",function(){setTimeout(function(){if(actif()){placer();fit()}},300)});
setInterval(tour,300);tour();setTimeout(function(){if(actif()){placer();fit()}},50);
})();
