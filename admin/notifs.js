/* ================================================================================================
   Notifications de l'Admin (Cyril 2/12 : « dans l'Admin, les notifications aussi, et qu'elles s'affichent
   sur l'appli, sur l'accueil du téléphone »).
   - Une cloche ronde en haut à droite, avec le nombre de nouvelles pas encore vues.
   - Toucher la cloche : la liste (messages des clients, produits à vérifier, signalements, pannes) ;
     toucher une ligne ouvre le bon écran.
   - Les vraies notifications du téléphone, même Admin fermé, et le chiffre sur l'icône de l'écran d'accueil
     (sw.js ici + push.js du service, compte « _admin »). iPhone/iPad : iOS 16.4+, Admin ajouté à l'écran d'accueil.
   ================================================================================================ */
(function(){'use strict';
var A=window.PCADM;if(!A)return;
var d=document,$=function(s,r){return (r||d).querySelector(s)},esc=A.esc,api=A.api,KV='pc-adm-nvu',FIL=[],charge=0;
function lit(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function ecrit(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function connecte(){var l=$('#v-login');return l&&l.hidden}
function vu(){return +lit(KV)||0}
function nonVues(){var v=vu();return FIL.filter(function(n){return n.t>v&&n.type!=='essai'}).length}
var P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var IC={cloche:P+'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
 message:P+'<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A2.5 2.5 0 0 1 4 13.5z"/></svg>',
 produit:P+'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16.5h5"/></svg>',
 signalement:P+'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
 alerte:P+'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>',
 info:P+'<circle cx="12" cy="12" r="8"/><path d="M12 11v5M12 8h.01"/></svg>',
 bug:P+'<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 12v8M9 5.5l1.5 2.5M15 5.5 13.5 8M4 12h3M17 12h3"/></svg>',
 matin:P+'<circle cx="12" cy="14" r="4"/><path d="M12 5v2M5.5 8.5l1.4 1.4M18.5 8.5l-1.4 1.4M3 18h18"/></svg>'};
var COUL={bug:'c-o',matin:'c-l',message:'c-v',produit:'c-l',signalement:'c-o',alerte:'c-o',essai:'c-b',info:'c-b'};

/* ---------- l'heure, dite simplement ---------- */
function quand(t){var dt=new Date(t),now=new Date(),h=dt.getHours()+' h '+String(dt.getMinutes()).padStart(2,'0');
 var dj=Math.floor((new Date(now.getFullYear(),now.getMonth(),now.getDate())-new Date(dt.getFullYear(),dt.getMonth(),dt.getDate()))/864e5);
 if(dj<=0){var m=Math.round((now-dt)/6e4);return m<2?'à l\'instant':m<60?'il y a '+m+' min':'à '+h}
 if(dj===1)return 'hier à '+h;return dt.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}

/* ---------- la cloche en haut ---------- */
var hd=$('header'),so=$('#sortir'),B=d.createElement('button');
B.type='button';B.id='adw-cloche';B.className='adw-rd';B.setAttribute('aria-label','Notifications');B.hidden=true;B.innerHTML=IC.cloche+'<i class="adw-b" hidden></i>';
if(hd&&so)hd.insertBefore(B,so);
function cloche(){B.hidden=!connecte();var n=nonVues(),i=$('i',B);i.hidden=!n;i.textContent=n>99?'99':n;icone(n)}
/* le chiffre sur l'icône de l'écran d'accueil = les nouvelles pas encore vues */
function icone(n){try{if(navigator.setAppBadge)(n>0?navigator.setAppBadge(n):navigator.clearAppBadge()).catch(function(){})}catch(e){}}

/* ---------- l'onglet Notifications ---------- */
function onglet(k){var t=$('#v-liste>.tabs [data-tab='+k+']');if(!t)return;
 if(!$('#v-liste').hidden){t.click();return}var r=$('#retour');if(r)r.click();setTimeout(function(){t.click()},60)}
B.addEventListener('click',function(){onglet('notifs')});
function ouvrir(n){var u=String(n.url||''),m=/#onglet=([a-z]+)/.exec(u);onglet(m?m[1]:'clients')}

var MOT={on:'Activées sur cet appareil',off:'Pas encore activées sur cet appareil',bloque:'Refusées : à autoriser dans les réglages du téléphone',installer:'D\'abord : ajoutez l\'Admin à l\'écran d\'accueil (Partager › Sur l\'écran d\'accueil), puis rouvrez-le depuis son icône.',impossible:'Pas possible sur ce navigateur'};
function rendre(){var Z=$('#notifs');if(!Z)return;var e=etat(),v=vu();
 Z.innerHTML='<div class="card adw-nt"><div class="adw-nh"><span class="adw-ri c-b">'+IC.cloche+'</span><span class="adw-ln"><b>Sur ce '+(appareil()==='iPad'?'iPad':appareil()==='PC'||appareil()==='Mac'?'poste':'téléphone')+'</b><span'+(e==='on'?' class="ok"':'')+'>'+MOT[e]+'</span></span>'+
  (e==='on'?'<button class="btn sm" type="button" id="nt-essai">Essai</button>':e==='off'?'<button class="btn sm go" type="button" id="nt-go">Activer</button>':'')+'</div></div>'+
  '<div class="adw-l"><div class="adw-lt">Dernières nouvelles</div>'+(FIL.length?FIL.map(function(n,i){var ty=IC[n.type]?n.type:'info';
   return '<button type="button" class="adw-li" data-nt="'+i+'"><span class="adw-av '+(COUL[n.type]||'c-b')+'">'+IC[ty]+(n.t>v&&n.type!=='essai'?'<i class="al"></i>':'')+'</span><span class="adw-ln"><b>'+esc(n.titre)+'</b><span>'+esc(quand(n.t))+(n.texte?' · '+esc(n.texte):'')+'</span></span><span class="adw-chev">›</span></button>'}).join(''):
   '<div class="adw-li" style="cursor:default"><span class="adw-ln"><span>Rien pour l\'instant. Messages des clients, produits à vérifier, signalements et pannes arriveront ici.</span></span></div>')+'</div>';
 var g=$('#nt-go');if(g)g.onclick=activer;
 var s=$('#nt-essai');if(s)s.onclick=function(){api('/admin/push/essai',{method:'POST',body:{}}).then(function(){A.toast('Essai envoyé : il arrive dans un instant.')},function(x){A.toast(x.message)})};
 Z.onclick=function(ev){var b=ev.target.closest('[data-nt]');if(b)ouvrir(FIL[+b.dataset.nt])}}
/* la liste vue : tout est lu, ici et sur l'icône */
function toutVu(){var t=FIL.length?FIL[0].t:Date.now();if(t>vu())ecrit(KV,t);cloche();api('/admin/nouvelles/lu',{method:'POST',body:{reste:0}}).catch(function(){})}

function fil(){if(!connecte())return Promise.resolve();return api('/admin/nouvelles').then(function(j){FIL=(j.nouvelles||[]).slice(0,60);charge=Date.now();cloche();
 var p=$('#p-notifs');if(p&&!p.hidden){rendre();toutVu()}},function(){})}

/* ---------- vraies notifications du téléphone ---------- */
function ios(){return /iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function standalone(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true}
function pushOk(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
function etat(){if(pushOk())return Notification.permission==='granted'?(lit('pc-adm-push')?'on':'off'):Notification.permission==='denied'?'bloque':'off';return ios()&&!standalone()?'installer':'impossible'}
function appareil(){var u=navigator.userAgent;return /iPad/.test(u)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'iPad':/iPhone/.test(u)?'iPhone':/Android/.test(u)?'Android':/Mac/.test(u)?'Mac':/Windows/.test(u)?'PC':'Appareil'}
function deb64u(s){var t=String(s).replace(/-/g,'+').replace(/_/g,'/');t+='==='.slice((t.length+3)%4);var b=atob(t),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function enregistrer(){return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready})}
function abonner(reg,silence){return api('/admin/push/cle').then(function(k){
   return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:deb64u(k.cle)})})})
 .then(function(s){return api('/admin/push/abonner',{method:'POST',body:{abonnement:s.toJSON(),appareil:'Admin · '+appareil()}})})
 .then(function(){ecrit('pc-adm-push',Date.now());if(!silence)return api('/admin/push/essai',{method:'POST',body:{}})})}
function activer(){var p;try{p=Notification.requestPermission()}catch(x){p=null}
 Promise.resolve(p).then(function(r){if((r||Notification.permission)!=='granted'){A.toast('Pas de notifications pour l\'instant.');rendre();return}
  return enregistrer().then(function(reg){return abonner(reg,false)}).then(function(){A.toast('Notifications activées : un essai arrive.');rendre()})})
 .catch(function(x){A.toast('Pas pu activer : '+(x&&x.message||x))})}
/* déjà autorisé : l'abonnement est remis à jour une fois par jour */
function garder(){if(!connecte()||!pushOk()||Notification.permission!=='granted')return;var j=new Date().toDateString();if(lit('pc-adm-push-j')===j)return;
 enregistrer().then(function(reg){return abonner(reg,true)}).then(function(){ecrit('pc-adm-push-j',j)},function(){})}

if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',function(e){
 if(e.data&&e.data.pcNouvelle){fil();return}
 var u=e.data&&e.data.pcUrl;if(u)ouvrir({url:u})});

/* l'adresse #onglet=… (notification touchée, Admin fermé) : on attend la connexion puis on y va */
function lienHash(){var m=/#onglet=([a-z]+)/.exec(location.hash);if(!m||!connecte()||$('#v-liste').hidden)return;history.replaceState(null,'',location.pathname+location.search);onglet(m[1])}

/* la connexion arrive, l'Admin revient devant : on relit */
var vl=$('#v-login');if(vl)new MutationObserver(function(){cloche();if(connecte()){fil().then(function(){lienHash();garder()})}}).observe(vl,{attributes:true,attributeFilter:['hidden']});
d.addEventListener('visibilitychange',function(){if(!d.hidden&&Date.now()-charge>20000)fil()});
setInterval(function(){if(!d.hidden&&Date.now()-charge>60000)fil()},30000);
var pn=$('#p-notifs');if(pn)new MutationObserver(function(){if(!pn.hidden){rendre();toutVu()}}).observe(pn,{attributes:true,attributeFilter:['hidden']});
window.PCNOTIF={fil:fil,rendre:rendre,activer:activer,nb:nonVues};
cloche();if(connecte())fil().then(function(){lienHash();garder()});
})();
