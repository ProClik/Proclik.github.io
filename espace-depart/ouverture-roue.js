/* Ouverture de l'Espace avec la roue (logo validé par Cyril le 23/12 : anneau + point + PROCLIK ; mouvement « Ok » 23/12 18h07).
   Longue (3,3 s), à la 1re ouverture du jour : l'anneau se trace, le point arrive, PROCLIK sort d'un léger flou,
   puis PROCLIK monte se poser à sa place en haut de l'Accueil pendant que l'Accueil apparaît.
   Courte (1,3 s), aux ouvertures suivantes du jour : l'anneau se trace, le point arrive, tout s'efface.
   Même contrat que ouverture.js (#pc-ouv / #pc-ouk retirés à la fin, attente de la page du matin) ; un appui passe l'ouverture.
   Modèle exact : 1-Espaces … logo-final-23-12/source-ouverture.html, fonction R(t). */
(function(){
var d=document,root=d.documentElement;
var reduit=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var t0=new Date(),jour=t0.getFullYear()+'-'+(t0.getMonth()+1)+'-'+t0.getDate(),court=false;
try{court=localStorage.getItem('pc-ouv')===jour;localStorage.setItem('pc-ouv',jour)}catch(e){}
var nuit=function(){var t=root.getAttribute('data-theme');return t==='dark'||(!t&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)};
var st=d.createElement('style');
st.textContent='.pco2{position:fixed;inset:0;z-index:200;background:var(--pc-av,#F2F3F4);display:grid;place-items:center;font-family:RFG,Geist,Inter,-apple-system,system-ui,sans-serif;--i:#48627d;--w:#45484e;will-change:opacity}'+
 '.pco2.nuit{background:var(--pc-av,#1d1e21);--i:#d9dadd;--w:#a9abb0}'+
 '.pco2 .lk{display:flex;align-items:center;will-change:transform}'+
 '.pco2 svg{height:54px;width:54px;margin-right:-2px;overflow:visible;will-change:opacity}'+
 '.pco2 b{font-weight:600;font-size:26px;letter-spacing:.16em;white-space:nowrap;display:inline-block;color:var(--w);opacity:0;line-height:1}';
(d.head||root).appendChild(st);
var o=d.createElement('div');o.id=court?'pc-ouk':'pc-ouv';o.className='pco2'+(nuit()?' nuit':'');o.setAttribute('aria-hidden','true');
o.innerHTML='<div class="lk"><svg viewBox="0 0 100 100"><circle class="r" cx="50" cy="50" r="30" fill="none" stroke="var(--i)" stroke-width="9" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="188.5" stroke-dashoffset="188.5"/><circle class="dt" cx="50" cy="50" r="10" fill="var(--i)" style="transform-origin:50px 50px;transform:scale(0)"/></svg><b>PROCLIK</b></div>';
function poser(){(d.body||root).appendChild(o);root.classList.remove('pc-avant')}
if(d.body)poser();else d.addEventListener('DOMContentLoaded',poser);
var r=o.querySelector('.r'),dt=o.querySelector('.dt'),b=o.querySelector('b'),lk=o.querySelector('.lk'),sv=o.querySelector('svg');
var IO=function(x){x=x<0?0:x>1?1:x;return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},OU=function(x){x=x<0?0:x>1?1:x;return 1-Math.pow(1-x,4)},C=function(t,a,z){return Math.max(0,Math.min(1,(t-a)/(z-a)))};
/* où PROCLIK se pose : le PROCLIK du haut de l'Accueil (roue.js .rx-pc), sinon le haut de l'écran */
var B=null;function mesure(){var vb=b.style.letterSpacing,vt=lk.style.transform;lk.style.transform='none';b.style.letterSpacing='.16em';
  var br=b.getBoundingClientRect(),lr=lk.getBoundingClientRect(),c=d.querySelector('#rx .rx-pc'),cr=c&&c.getBoundingClientRect(),cx=innerWidth/2,cy=cr&&cr.height?cr.top+cr.height/2:(parseFloat(getComputedStyle(root).getPropertyValue('--rx-top'))||0)+36;
  if(cr&&cr.width)cx=cr.left+cr.width/2;
  B={ox:br.left+br.width/2-lr.left,oy:br.top+br.height/2-lr.top,dx:cx-(br.left+br.width/2),dy:cy-(br.top+br.height/2),hw:br.width/2};lk.style.transform=vt;b.style.letterSpacing=vb}
/* 27/12 choix Cyril : sous le nouvel Espace, même logo et même mouvement, 2 fois plus vite (l'Espace est prêt bien avant la fin du logo) ; ?logov=1 = vitesse d'avant */var VIT=+((location.search.match(/[?&]logov=([0-9.]+)/)||[0,window.PC_V2?2:1])[1])||1;var FIN=court?1.35:3.3,deb=0,fini=false,saut=false,tient=0;
function R(t){if(!B)mesure();
  if(court){b.style.opacity=0;r.setAttribute('stroke-dashoffset',188.5*(1-IO(C(t,.05,.6))));dt.style.transform='scale('+OU(C(t,.45,.75))+')';
    var q=IO(C(t,.75,1.15));lk.style.transform='translateX('+B.hw+'px) scale('+(1-.12*q)+')';lk.style.opacity=1-q;o.style.opacity=1-IO(C(t,.75,1.25));return}
  r.setAttribute('stroke-dashoffset',188.5*(1-IO(C(t,.1,1.1))));dt.style.transform='scale('+OU(C(t,.85,1.35))+')';
  var p=OU(C(t,1.15,1.95));b.style.letterSpacing=(.24-.08*p)+'em';b.style.filter=p<1?'blur('+((1-p)*4).toFixed(2)+'px)':'none';
  var sh=B.hw*(1-IO(C(t,1.1,1.9))),g=IO(C(t,2.2,2.95));
  lk.style.transformOrigin=B.ox+'px '+B.oy+'px';lk.style.transform='translate('+(sh+B.dx*g)+'px,'+(B.dy*g)+'px) scale('+(1-.5*g)+')';
  sv.style.opacity=1-IO(C(t,2.2,2.6));
  o.style.opacity=1-IO(C(t,2.5,3.15));
  b.style.opacity=p*(1-IO(C(t,3.0,3.3)))}
function fin(){if(fini)return;fini=true;
  var attend=function(cb){if(!root.classList.contains('pj-attend'))return cb();o.classList.add('pcpret');var a=Date.now();(function w(){if(!root.classList.contains('pj-attend')||Date.now()-a>2500)cb();else setTimeout(w,40)})()};
  attend(function(){o.classList.add('pcfin');if(passer)passer();else{o.style.transition='opacity .25s';o.style.opacity=0}setTimeout(function(){o.remove()},300)})}
function pas(ts){if(fini)return;if(!deb)deb=ts;var t=(ts-deb)/1000*VIT;
  /* la page du matin n'est pas encore posée : on garde le logo au moment où il est posé, sans s'effacer */
  if(root.classList.contains('pj-attend')&&t>(court?.75:2.15)&&!saut){if(!tient)tient=ts;if(ts-tient<2500){t=court?.75:2.15;deb=ts-t*1000/VIT}}
  R(Math.min(t,FIN));if(t>=FIN){fin();return}requestAnimationFrame(pas)}
/* 27/12 (Cyril : « il saccade ») : sous le nouvel Espace, le logo n'est plus dessiné image par image par le code (qui attend
   pendant que la page se construit), il est confié au navigateur (animations de transform et d'opacité, jouées à part, même quand
   la page travaille). Même logo, même mouvement : chaque valeur est la fonction R(t) ci-dessus, échantillonnée. L'anneau est
   tracé par deux demi-anneaux qui tournent (+ les bouts arrondis), PROCLIK lettre par lettre pour l'espacement. */
function compo(){if(!o.animate)return false;
  var s=.54,cx=27,Rr=30*s,w=9*s,ob=2*Rr+w,ol=cx-ob/2;
  /* l'anneau entier, dessiné comme avant (même cercle SVG) : ce sont ses moitiés qui tournent */
  var ring=function(x){return '<svg viewBox="0 0 100 100" style="position:absolute;left:'+x+'px;top:0;width:54px;height:54px;overflow:visible"><circle cx="50" cy="50" r="30" fill="none" stroke="var(--i)" stroke-width="9"/></svg>'};
  var cap=function(){return '<svg viewBox="0 0 100 100" style="position:absolute;left:0;top:0;width:54px;height:54px;overflow:visible"><circle cx="50" cy="20" r="4.5" fill="var(--i)"/></svg>'};
  var rg=d.createElement('div');rg.className='rg';rg.style.cssText='position:relative;flex:none;height:54px;width:54px;margin-right:-2px;will-change:opacity';
  rg.innerHTML='<div style="position:absolute;left:27px;top:0;width:27px;height:54px;overflow:hidden"><div class="hr" style="position:absolute;left:-27px;top:0;width:27px;height:54px;overflow:hidden;transform-origin:100% 50%;will-change:transform">'+ring(0)+'</div></div>'+
    '<div style="position:absolute;left:0;top:0;width:27px;height:54px;overflow:hidden"><div class="hl" style="position:absolute;left:27px;top:0;width:27px;height:54px;overflow:hidden;transform-origin:0 50%;will-change:transform">'+ring(-27)+'</div></div>'+
    /* raccords : en bas (là où les deux moitiés se touchent) puis l'anneau entier une fois tracé, sinon un fin trait clair reste visible */'<div class="rc" style="position:absolute;inset:0;opacity:0;will-change:opacity"><svg viewBox="0 0 100 100" style="position:absolute;left:0;top:0;width:54px;height:54px;overflow:visible"><path d="M47.4 79.9A30 30 0 0 0 52.6 79.9" fill="none" stroke="var(--i)" stroke-width="9"/></svg></div><div class="fr" style="position:absolute;inset:0;opacity:0;will-change:opacity">'+ring(0)+'</div><div class="c0" style="position:absolute;inset:0;opacity:0;will-change:opacity">'+cap()+'</div><div class="ar" style="position:absolute;inset:0;opacity:0;will-change:transform,opacity">'+cap()+'</div>'+
    '<div class="pt" style="position:absolute;inset:0;transform:scale(0);will-change:transform"><svg viewBox="0 0 100 100" style="position:absolute;left:0;top:0;width:54px;height:54px"><circle cx="50" cy="50" r="10" fill="var(--i)"/></svg></div>';
  sv.parentNode.replaceChild(rg,sv);
  /* lettre par lettre seulement pour la longue (espacement) ; largeur gardée, pour que le logo reste centré au même endroit */
  if(!court){var bw=b.getBoundingClientRect().width;b.innerHTML='PROCLIK'.split('').map(function(x){return '<span style="display:inline-block;will-change:transform">'+x+'</span>'}).join('');b.style.width=bw+'px';b.style.whiteSpace='nowrap'}
  var L=[].slice.call(b.children),hr=rg.querySelector('.hr'),hl=rg.querySelector('.hl'),c0=rg.querySelector('.c0'),rc=rg.querySelector('.rc'),fr=rg.querySelector('.fr'),ar=rg.querySelector('.ar'),pt=rg.querySelector('.pt');
  mesure();var fs=parseFloat(getComputedStyle(b).fontSize)||26;
  if(!court)lk.style.transformOrigin=B.ox+'px '+B.oy+'px';
  var N=court?90:200,K={rc:[],fr:[],hr:[],hl:[],c0:[],ar:[],pt:[],lk:[],o:[],rg:[],b:[]},KL=L.map(function(){return []});
  for(var k=0;k<=N;k++){var t=FIN*k/N,f={offset:k/N},e,ds,q,tr,lo=1,rgo=1,oo,bo=0,bf='blur(0px)',ls=.16;
    if(court){e=IO(C(t,.05,.6));ds=OU(C(t,.45,.75));q=IO(C(t,.75,1.15));tr='translateX('+B.hw+'px) scale('+(1-.12*q)+')';lo=1-q;oo=1-IO(C(t,.75,1.25))}
    else{e=IO(C(t,.1,1.1));ds=OU(C(t,.85,1.35));var p=OU(C(t,1.15,1.95));ls=.24-.08*p;bf='blur('+(p<1?((1-p)*4).toFixed(2):0)+'px)';
      var sh=B.hw*(1-IO(C(t,1.1,1.9))),g=IO(C(t,2.2,2.95)),dl=(ls-.16)*fs;
      tr='translateX('+(-3.5*dl)+'px) translate('+(sh+B.dx*g)+'px,'+(B.dy*g)+'px) scale('+(1-.5*g)+')';
      rgo=1-IO(C(t,2.2,2.6));oo=1-IO(C(t,2.5,3.15));bo=p*(1-IO(C(t,3.0,3.3)))}
    var a1=Math.min(e,.5)*360,a2=Math.max(0,e-.5)*360,vu=e>0.0005?1:0;
    K.hr.push({offset:f.offset,transform:'rotate('+a1+'deg)'});K.hl.push({offset:f.offset,transform:'rotate('+a2+'deg)'});
    K.c0.push({offset:f.offset,opacity:vu});K.rc.push({offset:f.offset,opacity:e>=.5?1:0});K.fr.push({offset:f.offset,opacity:e>=.999?1:0});K.ar.push({offset:f.offset,opacity:vu,transform:'rotate('+e*360+'deg)'});
    K.pt.push({offset:f.offset,transform:'scale('+ds+')'});K.lk.push({offset:f.offset,transform:tr,opacity:lo});
    K.o.push({offset:f.offset,opacity:oo});K.rg.push({offset:f.offset,opacity:rgo});K.b.push({offset:f.offset,opacity:bo,filter:bf});
    L.forEach(function(x,i){KL[i].push({offset:f.offset,transform:'translateX('+(i*(ls-.16)*fs)+'px)'})})}
  var D=FIN/VIT*1000,opt={duration:D,easing:'linear',fill:'forwards'},A=[];
  [[hr,K.hr],[rc,K.rc],[fr,K.fr],[hl,K.hl],[c0,K.c0],[ar,K.ar],[pt,K.pt],[lk,K.lk],[o,K.o],[rg,K.rg],[b,K.b]].forEach(function(x){A.push(x[0].animate(x[1],opt))});
  if(!court)L.forEach(function(x,i){A.push(x.animate(KL[i],opt))});
  /* la page du matin n'est pas encore posée : on garde le logo au moment où il est posé, sans s'effacer (comme avant) */
  var H=(court?.75:2.15)/VIT*1000,tenu=0,tenuDe=0,iv=setInterval(function(){if(fini){clearInterval(iv);return}var ct=A[0].currentTime||0,att=root.classList.contains('pj-attend')&&!saut;
    if(!tenu&&att&&ct>=H&&!tenuDe){tenu=1;tenuDe=Date.now();A.forEach(function(a){a.pause();a.currentTime=H})}
    else if(tenu&&(!att||Date.now()-tenuDe>2500)){tenu=0;A.forEach(function(a){a.play()})}},40);
  A[0].finished.then(function(){fin()},function(){});
  /* passer l'ouverture : on part de là où en est le logo */
  return function(){var op=getComputedStyle(o).opacity;A.forEach(function(a){a.pause()});o.animate([{opacity:op},{opacity:0}],{duration:250,fill:'forwards'})}}
var passer=null;
/* 27/12 choix Cyril : sous le nouvel Espace, plus d'animation : le même écran fixe que l'image de lancement de l'iPhone
   (logo + PROCLIK sur le bleu acier de l'icône), puis fondu vers l'Espace dès qu'il est prêt. ?logoc=0 ou ?logov= : l'animation d'avant. */
var FIXE=window.PC_V2&&!/[?&](logoc=0|logov=)/.test(location.search);
if(FIXE){o.className='pco2 pcst';var K=innerWidth>=700?1.5:1,Z=130*K;
  /* le fond = le nom (ouv/nom.png, même place que dans l'image de lancement) ; l'anneau et le point = le vrai logo en SVG, pour qu'il puisse devenir le chargement */
  var CH=(location.search.match(/[?&]charg=([abc])/)||[0,'b'])[1];/* 27/12 choix Cyril : B */
  o.innerHTML='<svg class="pclg" viewBox="0 0 100 100" style="position:fixed;margin:0;left:'+(innerWidth/2-Z/2)+'px;top:'+(innerHeight/2-Z/2-15*K)+'px;width:'+Z+'px;height:'+Z+'px;overflow:visible"><circle class="an" cx="50" cy="50" r="29.6" fill="none" stroke="#fff" style="stroke:var(--pc-lg,#fff)" stroke-width="8.9" transform="rotate(-90 50 50)" pathLength="100" stroke-dasharray="100 0"/><circle class="pt" cx="50" cy="50" r="9.9" fill="#fff" style="fill:var(--pc-lg,#fff)"/></svg>';
  var s2=d.createElement('style');s2.textContent='.pco2.pcst{background:url(ouv/nom-b.png?v=1) center/152px 160px no-repeat,var(--pc-av,#F2F2F2)!important;--pc-lg:#4f6a87}html.pc-avn .pco2.pcst{background-image:url(ouv/nom-c.png?v=1)!important;--pc-lg:#a9bccf}@media (min-width:700px){.pco2.pcst{background-size:228px 240px!important}}'+
   '.pco2.pcst .pt{transform-box:fill-box;transform-origin:center}.pco2.pcst svg.pclg{transform-origin:50% 50%}'+
   /* A : l'anneau se retrace en boucle (comme son tracé d'origine) ; B : l'anneau s'ouvre et tourne ; C : le point bat */
   '@keyframes pcA{0%{stroke-dasharray:100 0;stroke-dashoffset:0}50%{stroke-dasharray:0 100;stroke-dashoffset:-100}50.01%{stroke-dasharray:0 100;stroke-dashoffset:0}100%{stroke-dasharray:100 0;stroke-dashoffset:0}}'+
   '@keyframes pcB1{to{stroke-dasharray:72 28}}@keyframes pcB2{to{transform:rotate(360deg)}}@keyframes pcC{50%{transform:scale(.62)}}'+
   '.pco2.pcst.chA .an{animation:pcA 1.8s cubic-bezier(.65,0,.35,1) infinite}'+
   '.pco2.pcst.chB .an{animation:pcB1 .4s ease forwards}.pco2.pcst.chB svg.pclg{animation:pcB2 1.1s linear infinite}'+
   '.pco2.pcst.chC .pt{animation:pcC 1.1s ease-in-out infinite}';(d.head||root).appendChild(s2);
  fin=(function(){return function(){if(fini)return;fini=true;var a0=Date.now();(function w(){var v=d.getElementById('v2'),pret=v&&/(^| )v2-a-/.test(root.className)&&getComputedStyle(v).visibility!=='hidden';if((root.classList.contains('pj-attend')||!pret)&&Date.now()-a0<3000){setTimeout(w,40);return}
    /* 27/12 15h27 Cyril : la bande doit changer tout de suite : dès le début du fondu, le haut de l'écran d'ouverture prend la couleur de l'ambiance
       (un calque qui apparaît en haut = l'iPhone relit la couleur à ce moment-là), puis on relit encore à la fin */
    relis(o,1);o.style.transition='opacity .35s ease';o.style.opacity=0;setTimeout(function(){o.remove();relis()},400)})()}})();
  /* 27/12 (capture Cyril 15h18) : l'iPhone gardait le bleu de l'ouverture sous l'heure ; il ne relit la couleur du haut que quand un calque
     apparaît / disparaît en haut (même astuce que le changement d'ambiance dans v2.js) : fine bande de la couleur de l'ambiance, posée puis retirée */
  var relis=function(dans,garde){var m=d.querySelector('meta[name="theme-color"]'),c=(m&&m.content)||getComputedStyle(root).getPropertyValue('--v-bg').trim();if(!c||!d.body)return;
    var sb=d.createElement('div');sb.style.cssText='position:fixed;left:0;right:0;top:0;height:max(env(safe-area-inset-top,0px),12px);background:'+c+';z-index:2147483101;pointer-events:none';
    (dans||d.body).appendChild(sb);if(!garde)requestAnimationFrame(function(){setTimeout(function(){sb.remove()},150)})};
  /* 27/12 idée Cyril : si l'Espace tarde (plus de 0,8 s), le logo lui-même devient le chargement */
  setTimeout(function(){if(o.isConnected&&o.style.opacity!=='0')o.classList.add('ch'+CH.toUpperCase())},+((location.search.match(/[?&]logot=([0-9]+)/)||[0,1400])[1])+300);
  /* 27/12 Cyril : logo trop rapide → 1,4 s depuis le début (le blanc de l’iPhone en mange une partie), ?logot=ms pour essayer */setTimeout(fin,+((location.search.match(/[?&]logot=([0-9]+)/)||[0,1400])[1]))}
else if(reduit){R(court?.75:1.95);setTimeout(fin,500)}else if(window.PC_V2&&!/[?&]logoc=0\b/.test(location.search)&&(passer=compo())){}else requestAnimationFrame(pas);
/* un appui passe l'ouverture */
o.addEventListener('pointerdown',function(){saut=true;fin()});
})();
