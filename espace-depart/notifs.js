/* ================================================================================================
   Notifications de l'Espace (Cyril 25/11) : « les nouveaux pré-devis s'affichent dans les notifications,
   plus de fausses notifications, une pastille Nouveau à l'Accueil là où se trouve le pré-devis ».
   - Un pré-devis est NOUVEAU tant que l'artisan n'a pas ouvert sa demande (sur cet appareil ou un autre :
     tiroir pc-pd-vus, gardé dans le service par sync.js). Un pré-devis refait plus tard redevient nouveau.
   - Seulement avec un vrai compte connecté (html.pcvrai) : en démo, rien n'est inventé ici.
   - Un bandeau en haut, cliquable, qui part seul après 7 s, pour TOUTE nouvelle (pré-devis, demandes, devis signés,
     messages, réserves, notes… fil /espace/nouvelles du service). Pas dans le menu (Cyril).
   - Les vraies notifications du téléphone / de l'iPad (sw.js + push.js du service), même Espace fermé.
   - L'Accueil (accueil-forme.js) et l'écran Devis (vrai.js) posent la pastille « Nouveau ».
   Données : la liste des demandes gardée par vrai.js (pc-vrai-liste). Événement « pc-notifs » à chaque changement.
   ================================================================================================ */
(function(){'use strict';
var d=document,root=d.documentElement,KV='pc-pd-vus';
function lit(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function ecrit(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function vrai(){return root.classList.contains('pcvrai')&&!lit('pc-membre')}
/* 7/12 : un salarié connecté a aussi ses notifications (quand le patron le met sur un chantier) ; le service les range à part */
function membre(){return root.classList.contains('pcvrai')&&!!lit('pc-membre')}
function pushPour(){return vrai()||membre()}
function valider(x){return /valider/i.test(x.etape||'')}
/* la « version » d'un pré-devis : sa date (un pré-devis recalculé plus tard redevient nouveau) */
function cle(x){return String(x.contact||'')+'|'+String(x.pre_devis_le||x.cree_le||'')}
function vus(){var v=lit(KV);return v&&typeof v==='object'?v:{}}
function liste(){var L=lit('pc-vrai-liste');return (L&&L.demandes)||[]}
function nouveaux(){if(!vrai())return [];var V=vus();
  return liste().filter(function(x){return x.contact&&valider(x)&&(x.total_ht!=null||x.pre_devis_le)&&!V[cle(x)]})}
function estNouveau(c){if(!c)return false;return nouveaux().some(function(x){return x.contact===c})}
function marquerVu(c){if(!c||!vrai())return;var V=vus(),ch=false;
  liste().forEach(function(x){if(x.contact===c&&!V[cle(x)]){V[cle(x)]=Date.now();ch=true}});
  if(!ch)return;
  /* on ne garde que les 300 plus récents */
  var K=Object.keys(V).sort(function(a,b){return V[b]-V[a]});K.slice(300).forEach(function(k){delete V[k]});
  ecrit(KV,V);signale()}

/* ---------- l'heure d'arrivée, dite simplement ---------- */
function quand(iso){var t=Date.parse(iso||'');if(!t)return '';var dt=new Date(t),now=new Date(),h=dt.getHours()+' h '+String(dt.getMinutes()).padStart(2,'0');
  var j0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime(),dj=Math.floor((j0-new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()).getTime())/864e5);
  if(dj<=0){var m=Math.round((now-dt)/6e4);return m<2?'à l\'instant':m<60?'il y a '+m+' min':'aujourd\'hui à '+h}
  if(dj===1)return 'hier à '+h;
  return 'le '+dt.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'})}
function eur(n){return n==null?'':Number(n).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' € HT'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

var IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 21H6V3h8l4 4v4"/><path d="M14 3v4h4M9 9h4M9 13h3"/><path d="M19.5 13.5l-5.5 5.5-.6 2.6 2.6-.6 5.5-5.5z"/></svg>',
  ICX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';

/* ---------- LA PASTILLE DE L'ICÔNE (Cyril 26/11 : « le nombre de notifications arrivées » sur l'icône de l'écran d'accueil) ----------
   Espace ouvert : tout ce qui est arrivé est vu (bandeau) ; le chiffre = les pré-devis pas encore ouverts.
   Le service le garde (/espace/nouvelles/lu) : chaque notification suivante pose « ce qui reste + ce qui est arrivé depuis »
   sur l'icône, même Espace fermé (sw.js). iPhone/iPad : iOS 16.4+, Espace sur l'écran d'accueil, notifications autorisées. */
var tmI=0;
function icone(){clearTimeout(tmI);tmI=setTimeout(function(){
  var nav=navigator;if(!nav.setAppBadge)return;
  var n=vrai()?nouveaux().length:0;
  try{(n?nav.setAppBadge(n):nav.clearAppBadge()).catch(function(){})}catch(e){}
  if(!vrai()||d.hidden||!lit('pc-vrai-jeton'))return;
  /* au service : à chaque ouverture, et quand le chiffre change */
  api('/espace/nouvelles/lu',{method:'POST',body:{reste:n}}).catch(function(){})},400)}

/* ---------- prévenir les autres écrans ---------- */
var sig='';
function signale(){sig=signature();icone();try{d.dispatchEvent(new CustomEvent('pc-notifs'))}catch(e){}}
function signature(){return vrai()?nouveaux().map(cle).join(','):''}

/* ---------- LE BANDEAU EN HAUT (Cyril 25/11 : « à l'ouverture, en haut de l'Espace, qui disparaît après quelques
   secondes et qui est cliquable » ; « il faut que ça marche pour n'importe quelle nouvelle ») ----------
   Une file : chaque nouvelle passe à son tour (7 s, ou fermée d'un geste). Sources :
   - les pré-devis pas encore ouverts (liste de vrai.js), à chaque ouverture tant qu'ils ne sont pas ouverts ;
   - le fil des nouvelles du service (/espace/nouvelles : demandes, devis signés, messages, réserves, notes…),
     chacune une fois par appareil. */
var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var ICT={predevis:IC,demande:I('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'),signe:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  message:I('<path d="M4 5h16v11H9l-5 4z"/>'),reserve:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3v.2"/>'),note:I('<path d="M5 19l1-4 10-10 3 3-10 10z"/><path d="M14 7l3 3"/>'),
  cloche:I('<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>')};
var LOGO='<svg viewBox="29.5 18 53 53" aria-hidden="true" style="fill:currentColor;stroke:none"><path fill-rule="evenodd" d="M30.50 44.50A25.50 25.50 0 1 1 81.50 44.50A25.50 25.50 0 1 1 30.50 44.50ZM63.73 62.22A19.34 19.34 0 1 0 48.27 62.22A3.92 3.92 0 0 0 53.76 58.63L53.76 55.71A2.24 2.24 0 0 1 58.24 55.71L58.24 58.63A3.92 3.92 0 0 0 63.73 62.22Z"/><circle cx="56" cy="42.82" r="4.71" fill="#D2AE72"/></svg>';
var SUR={demande:'Nouvelle demande',signe:'Devis signé',message:'Nouveau message',reserve:'Réserve',note:'Note de chantier',chantier:'Chantier'};
var Q=[],ban=null,tmB=null,enCours=null,montres={};
function occupe(){var w=d.getElementById('welcome');return !!(d.getElementById('pc-ouv')||d.getElementById('pc-ouk')||(w&&!w.hidden)||d.getElementById('pc-ini'))}
function pousse(it){if(Q.some(function(y){return y.k===it.k})||(enCours&&enCours.k===it.k))return;Q.push(it);suivant()}

/* ---------- LA BULLE QUI SORT DU LOGO (Cyril 5/12 0h19, version « bulle G » bloquée) ----------
   Petite bulle claire, icône à gauche dans un rond gris + point laiton, « Voir » en pastille noire.
   Elle naît du logo ProClik (en haut de l'Accueil) et y retourne, en un seul mouvement doux, sans rebond.
   Pas de logo à l'écran (autres pages) : même mouvement depuis un rond à la place du logo, en haut au centre.
   Toucher = ouvrir ; pousser vers le haut = la renvoyer dans le logo ; sinon elle rentre seule après 7 s. */
var DOUX='cubic-bezier(.32,.72,0,1)',RET='cubic-bezier(.4,0,.2,1)';
function calme(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function vu(el){if(!el)return false;var r=el.getBoundingClientRect(),h=el.offsetParent!==undefined?el:el.parentElement;return !!(h&&h.offsetParent)&&r.width>4&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(el).visibility!=='hidden'}
function leLogo(){var L=[].slice.call(d.querySelectorAll('.rfblk .rflogo svg'));for(var i=0;i<L.length;i++)if(vu(L[i]))return L[i];return null}
/* d'où elle part : le logo s'il est là, sinon sa place habituelle (haut, au centre) */
function source(){var lg=leLogo(),W=innerWidth;
  if(lg){var r=lg.getBoundingClientRect();return {lg:lg,cx:r.left+r.width/2,cy:r.top+r.height/2,L:r.width,top:r.top}}
  var st=0,p=d.createElement('div');p.style.cssText='position:fixed;top:0;left:0;width:1px;visibility:hidden;pointer-events:none;height:env(safe-area-inset-top,0px)';d.body.appendChild(p);st=p.getBoundingClientRect().height||0;p.remove();
  var t=Math.max(10,st+8);return {lg:null,cx:W/2,cy:t+15,L:30,top:t}}
function bulle(it){
  var S=source(),W=innerWidth,w=Math.min(W-24,366),h=76,x1=(W-w)/2,y1=S.top+4,R=24;
  var b=d.createElement('div');b.className='pc-bulle';b.setAttribute('role','status');b.setAttribute('aria-live','polite');
  b.style.cssText='left:'+x1+'px;top:'+y1+'px;width:'+w+'px;height:'+h+'px';
  b.innerHTML='<div class="bc" style="width:'+w+'px;height:'+h+'px"><span class="ri">'+(it.ic||ICT.cloche)+(it.msg?'':'<i></i>')+'</span>'+
    '<span class="tx">'+(it.sur||it.quand?'<small>'+esc(it.sur)+(it.sur&&it.quand?' · ':'')+esc(it.quand||'')+'</small>':'')+'<b>'+esc(it.titre)+'</b>'+(it.sous?'<span>'+esc(it.sous)+'</span>':'')+'</span>'+
    (it.go===false?'':'<span class="go">'+esc(it.go||'Voir')+'</span>')+'</div>';
  d.body.appendChild(b);var bc=b.firstChild;
  /* petit message un peu long : il passe sur deux lignes et la bulle grandit, rien n'est coupé */
  if(it.msg){b.classList.add('pcn-m');var th=b.querySelector('.tx').offsetHeight;if(th+24>h){h=Math.min(120,th+24);b.style.height=bc.style.height=h+'px'}}
  var fr=function(x,y,ww,hh,r,o){return {left:x+'px',top:y+'px',width:ww+'px',height:hh+'px',borderRadius:r+'px',opacity:o}};
  var cx=S.cx,cy=S.cy,L=S.L,lg=S.lg,parti=false;
  if(!b.animate||calme()){b.style.borderRadius=R+'px';b.style.opacity='0';b.style.transition='opacity .25s';requestAnimationFrame(function(){b.style.opacity='1'})}
  else{
    /* SORTIE : un rond clair de la taille du logo apparaît à sa place, descend en s'étirant doucement et s'ouvre */
    if(lg)lg.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.86)',opacity:0}],{duration:360,easing:DOUX,fill:'forwards'});
    b.animate([
      Object.assign(fr(cx-L/2,cy-L/2,L,L,L/2,0),{offset:0}),
      Object.assign(fr(cx-L/2,cy-L/2,L,L,L/2,1),{offset:.22}),
      Object.assign(fr(cx-w*.22,y1+h*.04,w*.44,h*.84,h*.42,1),{offset:.58}),
      Object.assign(fr(x1,y1,w,h,R,1),{offset:1})],{duration:980,easing:DOUX,fill:'both'});
    bc.animate([{opacity:0,transform:'scale(.98)',filter:'blur(4px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:520,delay:620,easing:DOUX,fill:'both'})}
  /* RENTRÉE : elle se resserre et rentre dans le logo, qui revient ; un point laiton se pose sur la photo */
  b.rentre=function(fin,point){if(parti)return;parti=true;var r=b.getBoundingClientRect();b.style.transform='';
    var lg2=leLogo();if(lg2&&lg2!==lg){var q=lg2.getBoundingClientRect();cx=q.left+q.width/2;cy=q.top+q.height/2;L=q.width}
    var lgr=lg2||lg,fini=function(){b.remove();if(fin)fin()};
    if(!b.animate||calme()){b.style.opacity='0';if(lgr)lgr.getAnimations&&lgr.getAnimations().forEach(function(a){a.cancel()});setTimeout(fini,260);return}
    bc.animate([{opacity:1,filter:'blur(0)'},{opacity:0,filter:'blur(4px)'}],{duration:220,easing:RET,fill:'forwards'});
    var A=b.animate([
      Object.assign(fr(r.left,r.top,r.width,r.height,R,1),{offset:0}),
      Object.assign(fr(cx-w*.2,Math.max(cy-L*.2,r.top+h*.08),w*.4,h*.8,h*.4,1),{offset:.42}),
      Object.assign(fr(cx-L/2,cy-L/2,L,L,L/2,1),{offset:.82}),
      Object.assign(fr(cx-L/2+2,cy-L/2+2,L-4,L-4,L/2,0),{offset:1})],{duration:860,easing:RET,fill:'forwards'});
    if(lgr){var la=lgr.animate([{transform:'scale(.86)',opacity:0},{transform:'scale(.86)',opacity:0,offset:.7},{transform:'scale(1)',opacity:1}],{duration:1000,easing:DOUX,fill:'forwards'});
      la.onfinish=function(){try{la.cancel()}catch(e){}if(lg&&lg!==lgr)lg.getAnimations().forEach(function(a){a.cancel()})}}
    else if(lg)lg.getAnimations().forEach(function(a){a.cancel()});
    if(point)pointLaiton();
    A.onfinish=fini};
  /* pousser vers le haut : la bulle suit le doigt, au-delà de 28 px elle rentre */
  var y0=null,dy=0,bouge=false;
  b.addEventListener('pointerdown',function(e){y0=e.clientY;dy=0;bouge=false;try{b.setPointerCapture(e.pointerId)}catch(x){}});
  b.addEventListener('pointermove',function(e){if(y0==null||parti)return;dy=e.clientY-y0;if(Math.abs(dy)>6)bouge=true;b.style.transform='translateY('+(dy<0?dy:dy*.25)+'px)'});
  b.addEventListener('pointerup',function(){if(y0==null)return;y0=null;
    if(dy<-28){b.dispatchEvent(new CustomEvent('pcn-pousse'));return}
    if(dy!==0&&b.animate)b.animate([{transform:b.style.transform||'none'},{transform:'none'}],{duration:420,easing:DOUX});b.style.transform='';
    if(!bouge)b.dispatchEvent(new CustomEvent('pcn-touche'))});
  b.addEventListener('pointercancel',function(){y0=null;b.style.transform=''});
  return b}
/* le point laiton sur la photo du compte : « il s'est passé quelque chose », il s'efface doucement après */
function pointLaiton(){var av=[].slice.call(d.querySelectorAll('.rfav')).filter(vu)[0];if(!av)return;
  var o=av.querySelector('.pcn-pt');if(o)o.remove();var p=d.createElement('span');p.className='pcn-pt';av.appendChild(p);
  if(!p.animate)return setTimeout(function(){p.remove()},4000);
  p.animate([{transform:'scale(0)',opacity:0},{transform:'scale(0)',opacity:0,offset:.6},{transform:'scale(1)',opacity:1}],{duration:1100,easing:DOUX,fill:'both'});
  setTimeout(function(){if(!p.parentNode)return;var f=p.animate([{opacity:1},{opacity:0}],{duration:600,easing:DOUX,fill:'forwards'});f.onfinish=function(){p.remove()}},6000)}
function suivant(){if(enCours||!Q.length)return;
  if(occupe()||d.hidden){setTimeout(suivant,500);return}
  var it=Q.shift();if(it.encore&&!it.encore())return suivant();
  enCours=it;ban=bulle(it);var b=ban;
  b.addEventListener('pcn-touche',function(){if(enCours!==it)return;cache(false);if(it.act)it.act()});
  b.addEventListener('pcn-pousse',function(){if(enCours!==it)return;if(it.non)it.non();cache(true)});
  try{if(navigator.vibrate)navigator.vibrate(12)}catch(e){}
  clearTimeout(tmB);tmB=setTimeout(function(){cache(true)},it.ms||7000)}
function cache(point){clearTimeout(tmB);var b=ban;ban=null;if(!b){enCours=null;return}
  b.rentre(function(){enCours=null;setTimeout(suivant,350)},point)}

/* les pré-devis pas encore ouverts */
function annonce(){if(!vrai())return;var L=nouveaux().filter(function(x){return !montres[cle(x)]});if(!L.length)return;
  L.forEach(function(x){montres[cle(x)]=1});var x=L[0],plus=L.length>1;
  pousse({k:'pd:'+L.map(cle).join(','),ic:IC,sur:plus?L.length+' nouveaux pré-devis':'Nouveau pré-devis',
    titre:plus?L.map(function(y){return y.client||'Client'}).slice(0,3).join(', ')+(L.length>3?'…':''):(x.client||'Client'),
    sous:plus?'Touchez pour les voir':x.total_ht!=null?eur(x.total_ht):'',quand:plus?'':quand(x.pre_devis_le||x.cree_le),
    go:plus?'Voir':'Vérifier',encore:function(){return L.some(function(y){return estNouveau(y.contact)})},
    act:function(){if(plus){var t=d.getElementById('nb-devis');if(t)t.click();return}marquerVu(x.contact);if(window.PCV&&PCV.ouvrirDemande)PCV.ouvrirDemande(x.contact)}})}
function suit(){var s=signature();if(s!==sig){sig=s;annonce();icone();try{d.dispatchEvent(new CustomEvent('pc-notifs'))}catch(e){}}}

/* aller là où la nouvelle le dit : une demande (c), un écran (vue) et un chantier (ch) */
function va(n){if(!n)return;
  if(n.c){marquerVu(n.c);if(window.PCV&&PCV.ouvrirDemande)PCV.ouvrirDemande(n.c);return}
  if(n.vue){var t=d.getElementById('nb-'+n.vue);if(t)t.click();if(n.ch)setTimeout(function(){if(window.PCCH&&PCCH.ouvrir)try{PCCH.ouvrir(n.ch)}catch(e){}},350)}}
/* lien d'une notification du téléphone : espace-depart/#vue=chantiers&ch=… (les #c= sont ouverts par vrai.js) */
function lienHash(){var h=location.hash||'',m=/[#&]vue=([a-z0-9-]{2,30})/.exec(h);if(!m)return;var c=/[#&]ch=([^&]{1,60})/.exec(h);
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  var go=function(){if(occupe()||!vrai())return setTimeout(go,400);va({vue:m[1],ch:c?decodeURIComponent(c[1]):''})};setTimeout(go,300)}
addEventListener('hashchange',lienHash);

/* le fil des nouvelles du service : chacune une fois par appareil */
var KD='pc-nf-depuis',chargeF=0;
function api(c,o){return window.PCV&&PCV.api?PCV.api(c,o):Promise.reject(new Error('hors ligne'))}
function fil(){if(!vrai()||!lit('pc-vrai-jeton'))return;chargeF=Date.now();
  var dep=+lit(KD)||0;if(!dep){dep=Date.now()-864e5;ecrit(KD,dep)} /* 1re fois : seulement les dernières 24 h */
  api('/espace/nouvelles?depuis='+dep).then(function(x){var L=(x&&x.nouvelles)||[];icone();if(!L.length)return;
    ecrit(KD,Math.max.apply(null,L.map(function(n){return n.t}).concat([dep])));
    L.slice().reverse().filter(function(n){return n.type!=='predevis'}).slice(-5).forEach(function(n){
      pousse({k:'nf:'+n.id,ic:ICT[n.type]||ICT.cloche,sur:SUR[n.type]||'Nouveau',titre:/^(demande|signe)$/.test(n.type)?String(n.titre||'').split(' · ').slice(1).join(' · ')||n.titre:String(n.titre||''),
        sous:n.texte||'',quand:n.t?quand(new Date(n.t).toISOString()):'',go:n.c?'Ouvrir':'Voir',act:function(){va(n)}})})},function(){})}
function auRetour(){if(!d.hidden){suit();icone();if(Date.now()-chargeF>120000)fil()}}

/* ouvrir une demande (Accueil, Devis, bandeau…) = elle n'est plus nouvelle */
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vc]');if(b)marquerVu(b.getAttribute('data-vc'))},true);
/* la liste change (vrai.js la recharge, un autre appareil a marqué « vu ») */
setInterval(suit,2000);addEventListener('storage',suit);
d.addEventListener('visibilitychange',auRetour);
setInterval(function(){if(!d.hidden&&Date.now()-chargeF>180000)fil()},60000);

/* ---------- VRAIES NOTIFICATIONS DU TÉLÉPHONE / DE L'IPAD (même Espace fermé) ----------
   iPhone/iPad : iOS 16.4 ou plus, et l'Espace ajouté à l'écran d'accueil (règle d'Apple). Android, ordinateur : direct.
   Le service envoie (proclik-cliky, push.js) ; ici : l'autorisation, l'abonnement de l'appareil, et sw.js qui affiche. */
var KN='pc-push-non';
function ios(){return /iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
function pushOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function etatPush(){if(pushOk())return Notification.permission==='granted'?(lit('pc-push-on')?'on':'a-finir'):Notification.permission==='denied'?'bloque':'off';
  return ios()&&!standalone()?'installer':'impossible'}
function deb64u(s){var t=String(s).replace(/-/g,'+').replace(/_/g,'/');t+='==='.slice((t.length+3)%4);var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function appareil(){var u=navigator.userAgent;return /iPad/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'PC':'Appareil'}
function enregistrer(){return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready})}
function abonner(reg,silence){return api('/espace/push/cle').then(function(k){
    return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:deb64u(k.cle)})})})
  .then(function(s){return api('/espace/push/abonner',{method:'POST',body:{abonnement:s.toJSON(),appareil:appareil()}})})
  .then(function(){ecrit('pc-push-on',Date.now());if(!silence)return api('/espace/push/essai',{method:'POST',body:{}})})}
function toast(a,b){if(window.PCX&&PCX.toast)PCX.toast(a,b||'')}
function activer(){var e=etatPush();
  if(e==='installer'){var ic=d.getElementById('inst-card');if(typeof window.showInstall==='function')window.showInstall();else if(ic)ic.click();
    else toast('D\'abord l\'écran d\'accueil','Sur iPhone et iPad, ajoutez l\'Espace à l\'écran d\'accueil (Partager › Sur l\'écran d\'accueil), puis rouvrez-le depuis son icône.');return}
  if(e==='impossible'){toast('Pas possible sur cet appareil','Essayez depuis Safari (iPhone/iPad, appli ajoutée à l\'écran d\'accueil) ou Chrome.');return}
  if(e==='bloque'){toast('Notifications refusées',ios()?'Réglages de l\'iPhone › Notifications › ProClik › Autoriser.':'Autorisez-les dans les réglages du navigateur pour ce site.');return}
  /* la question du téléphone doit partir tout de suite après le toucher */
  var p;try{p=Notification.requestPermission()}catch(x){p=null}
  Promise.resolve(p).then(function(r){if((r||Notification.permission)!=='granted'){toast('Pas de notifications','Vous pourrez les activer plus tard dans les Réglages ☰.');return}
    return enregistrer().then(function(reg){return abonner(reg,false)}).then(function(){toast('Notifications activées','Un essai vient d\'arriver sur cet appareil.');majReglage()})})
  .catch(function(x){toast('Pas pu activer',String(x&&x.message||x))})}
/* déjà autorisé : on garde l'abonnement à jour une fois par jour (il change parfois tout seul) */
function garder(){if(!pushPour()||!pushOk()||Notification.permission!=='granted')return;var j=new Date().toDateString();if(lit('pc-push-jour')===j)return;
  enregistrer().then(function(reg){return abonner(reg,true)}).then(function(){ecrit('pc-push-jour',j)},function(){})}
/* l'invitation, une fois l'ouverture passée (et pas plus d'une fois tous les 14 jours si on dit non) */
function invite(){var e=etatPush();if(!pushPour()||(e!=='off'&&e!=='installer'))return;if(Date.now()-(+lit(KN)||0)<14*864e5)return;
  pousse({k:'push-invite',ic:ICT.cloche,sur:'Notifications',titre:'Être prévenu sur ce '+(appareil()==='iPad'?'iPad':'téléphone')+' ?',
    sous:membre()?(e==='installer'?'Ajoutez d\'abord l\'Espace à l\'écran d\'accueil : vous serez prévenu quand on vous met sur un chantier.':'Quand on vous met sur un chantier ou qu\'on change vos jours.'):e==='installer'?'Ajoutez d\'abord l\'Espace à l\'écran d\'accueil : nouvelles demandes, pré-devis, messages arrivent même Espace fermé.':'Nouvelles demandes, pré-devis, messages… même Espace fermé.',
    go:e==='installer'?'Comment ?':'Activer',ms:12000,act:activer,non:function(){ecrit(KN,Date.now())}})}
/* les clics sur une notification du téléphone quand l'Espace est déjà ouvert (sw.js) */
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){
  /* une notification arrive pendant que l'Espace est ouvert : bandeau tout de suite, et la pastille revient au bon chiffre */
  if(e.data&&e.data.pcNouvelle){if(!d.hidden)fil();return}
  var u=e.data&&e.data.pcUrl;if(!u)return;
  var h=String(u).split('#')[1];if(h){location.hash=h;lienHash()}});

/* dans les Réglages ☰ : une ligne « Notifications » */
var MOT={on:['Activées sur cet appareil','sw on'],'a-finir':['Touchez pour finir','sw'],off:['Touchez pour les activer','sw'],bloque:['Refusées : à autoriser dans les réglages','sw'],
  installer:['Ajoutez d\'abord l\'Espace à l\'écran d\'accueil','sw'],impossible:['Pas possible sur ce navigateur','sw']};
function majReglage(){var b=d.getElementById('pcn-reg');if(!b)return;var m=MOT[etatPush()];b.querySelector('small').textContent=m[0];b.querySelector('.sw').className=m[1]}
var menu=d.getElementById('menu');
if(menu)menu.addEventListener('click',function(){setTimeout(function(){if(!pushPour())return;var c=d.querySelector('#x-in .card.menu');if(!c||d.getElementById('pcn-reg'))return;
  var b=d.createElement('button');b.id='pcn-reg';b.innerHTML='<span class="av">'+ICT.cloche+'</span><span class="tx"><b>Notifications</b><small></small></span><span class="sw" role="switch" aria-hidden="true"><i></i></span>';
  var a=d.getElementById('rg-aides');/* 29/11 : les Réglages sont rangés en groupes, « Aides » n'est plus directement dans la carte */if(a&&a.parentNode)a.parentNode.insertBefore(b,a);else c.insertBefore(b,c.firstChild);majReglage();
  b.addEventListener('click',function(){var e=etatPush();if(e==='on'){api('/espace/push/essai',{method:'POST',body:{}}).then(function(){toast('Essai envoyé','Il arrive sur vos appareils dans un instant.')},function(x){toast('Pas pu envoyer',x.message)});return}activer()})},60)});

/* ---------- styles (pastille Nouveau + bulle du haut) ---------- */
var st=d.createElement('style');st.textContent=
 ':root{--pcn-a:var(--f2-act-j,#262628);--pcn-s:var(--f2-sur-j,#fff);--pcn-l:#A8823F}:root[data-theme=dark]{--pcn-a:var(--f2-act-n,#EFEBE2);--pcn-s:var(--f2-sur-n,#262628);--pcn-l:#D4B483}'+
 '.pc-nv{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;letter-spacing:.01em;padding:4px 10px 4px 8px;border-radius:20px;background:var(--pcn-a);color:var(--pcn-s);white-space:nowrap;line-height:1.2}'+
 '.pc-nv:before{content:"";width:6px;height:6px;border-radius:50%;background:var(--pcn-l)}'+
 '.f2 .f2a .hero .lab{flex-wrap:wrap}.f2 .f2a .hero .lab .pc-nv{margin-left:auto}'+
 '.pc-bulle{position:fixed;z-index:230;border-radius:24px;background:#F4F4F5;color:#0F0F10;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;cursor:pointer;box-shadow:0 18px 40px -16px rgba(0,0,0,.55);font-family:RFG,Geist,-apple-system,system-ui,sans-serif}'+
 '.pc-bulle .bc{position:absolute;left:0;top:0;display:flex;align-items:center;gap:12px;padding:0 10px 0 14px;box-sizing:border-box}'+
 '.pc-bulle .ri{flex:none;width:46px;height:46px;border-radius:50%;background:#E4E4E6;display:grid;place-items:center;position:relative;color:#0F0F10}'+
 '.pc-bulle .ri svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
 '.pc-bulle .ri i{position:absolute;right:1px;top:1px;width:9px;height:9px;border-radius:50%;background:#D2AE72;box-shadow:0 0 0 2px #E4E4E6}'+
 '.pc-bulle .tx{flex:1;min-width:0;display:block}'+
 '.pc-bulle .tx small{display:block;font-size:11.5px;color:#8E8E93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.pc-bulle .tx b{display:block;font-size:17px;font-weight:600;letter-spacing:-.01em;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.pc-bulle .tx span{display:block;font-size:12.5px;color:#8E8E93;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.pc-bulle.pcn-m .tx span{white-space:normal;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;line-height:1.3}'+
 '.pc-bulle.pcn-m .tx b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.2}'+
 '.pc-bulle .go{flex:none;height:48px;padding:0 18px;border-radius:15px;background:#262628;color:#fff;display:grid;place-items:center;font-weight:600;font-size:14px;white-space:nowrap}'+
 '@media (max-width:350px){.pc-bulle .bc{gap:9px;padding:0 8px 0 10px}.pc-bulle .ri{width:40px;height:40px}.pc-bulle .tx small{font-size:11px}.pc-bulle .tx b{font-size:16px}.pc-bulle .go{height:44px;padding:0 11px;font-size:13px}}'+
 'html .rfav .pcn-pt{position:absolute;right:-1px;top:-1px;width:9px;height:9px;border-radius:50%;background:#D2AE72;box-shadow:0 0 0 2px var(--rf-blk,#262628);pointer-events:none}'+
 '.vcard .pc-nv{margin-left:8px;vertical-align:1px}';
d.head.appendChild(st);

/* les petits messages de l'Espace (« Enregistré », « Notifications activées »…) : même bulle, en haut, depuis le logo
   (Cyril 8/12 : l'ancien message du bas restait). Ils passent avant les nouvelles en attente. */
function message(t,s2,act){var it={k:'msg:'+Date.now()+':'+Math.random(),ic:LOGO,titre:String(t||''),sous:String(s2||''),go:act?'Voir':false,act:act||null,ms:act?6000:3400};
  it.msg=1;Q.unshift(it);if(enCours){if(!enCours.msg)Q.splice(1,0,enCours);cache(false);return}suivant()}
window.PCNotif={icones:ICT,message:message,nouveaux:nouveaux,estNouveau:estNouveau,vu:marquerVu,activer:activer,etat:etatPush,montre:pousse,nb:function(){return nouveaux().length},
  pastille:function(){return '<span class="pc-nv">Nouveau</span>'}};
sig=signature();setTimeout(function(){annonce();sig=signature();icone();fil();lienHash();garder();setTimeout(invite,2500)},1200);
})();
