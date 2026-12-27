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
st.textContent='.pco2{position:fixed;inset:0;z-index:200;background:#F2F3F4;display:grid;place-items:center;font-family:RFG,Geist,Inter,-apple-system,system-ui,sans-serif;--i:#48627d;--w:#45484e;will-change:opacity}'+
 '.pco2.nuit{background:#1d1e21;--i:#d9dadd;--w:#a9abb0}'+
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
  attend(function(){o.classList.add('pcfin');o.style.transition='opacity .25s';o.style.opacity=0;setTimeout(function(){o.remove()},300)})}
function pas(ts){if(fini)return;if(!deb)deb=ts;var t=(ts-deb)/1000*VIT;
  /* la page du matin n'est pas encore posée : on garde le logo au moment où il est posé, sans s'effacer */
  if(root.classList.contains('pj-attend')&&t>(court?.75:2.15)&&!saut){if(!tient)tient=ts;if(ts-tient<2500){t=court?.75:2.15;deb=ts-t*1000/VIT}}
  R(Math.min(t,FIN));if(t>=FIN){fin();return}requestAnimationFrame(pas)}
if(reduit){R(court?.75:1.95);setTimeout(fin,500)}else requestAnimationFrame(pas);
/* un appui passe l'ouverture */
o.addEventListener('pointerdown',function(){saut=true;fin()});
})();
