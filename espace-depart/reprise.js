/* 7/12 (Cyril : « j'étais en train de remplir un chantier, je suis revenu sur l'Espace, il s'est relancé comme si je n'avais
   rien commencé, rien d'enregistré, et on revient à l'Accueil ») — REPRENDRE LÀ OÙ ON EN ÉTAIT.
   Quand l'iPhone ferme l'appli en arrière-plan (mémoire), ou quand l'Espace se recharge (nouvelle version, données d'un autre
   appareil), la page repart de zéro. Ce fichier garde sur l'appareil, au fil de l'eau :
   - l'écran ouvert (page du menu, chantier et sa partie, fenêtre ouverte et le chemin de boutons qui y mène) ;
   - ce qui est tapé dans les champs de cet écran (brouillon), tant que ce n'est pas validé ou fermé à la main.
   Au retour, l'Espace rouvre le même écran et remet ce qui était tapé. Rien n'est envoyé ni enregistré à la place de l'artisan :
   on rejoue seulement les boutons qui OUVRENT un écran (jamais un bouton qui enregistre). */
(function(){
"use strict";
var d=document,K='pc-reprise',ECRAN=12*36e5,BROUILLON=7*864e5;
var $=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
function lit(){try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}}
function compte(){try{if(sessionStorage.getItem('pc-apercu'))return '';var a=JSON.parse(localStorage.getItem('pc-vrai-artisan'));return a&&a.code||''}catch(e){return ''}}
var reprise=0;/* pendant qu'on remet l'écran, on n'écrit rien */

/* ---------- où en est-on ---------- */
/* la fenêtre du dessus : la fiche (#xsheet, par son titre) ou un écran plein posé sur l'Espace (devis simple, prise de cotes…),
   trouvé par ce qui est au milieu de l'écran */
var PASCOUCHE=/^(pc-ouv|pc-ouk|welcome|xscrim|pc-neuf)$/;
function couche(){var e=null;try{e=d.elementFromPoint(innerWidth/2,innerHeight/2)}catch(x){}
 while(e&&e.parentElement&&e.parentElement!==d.body)e=e.parentElement;
 if(!e||e.parentElement!==d.body||e.id==='xsheet'||PASCOUCHE.test(e.id)||e.querySelector('.view'))return null;
 return e.id?'#'+e.id:(e.classList[0]?'.'+e.classList[0]:null)}
function fen(){var c=couche();if(c)return '§'+c;var s=$('#xsheet');return s&&s.classList.contains('on')?($('#x-t').textContent||'').trim()||'?':''}
function racine(x){if(!x)return null;if(x.charAt(0)==='§')return $(x.slice(1));return $('#x-in')}
function vue(){var v=$('.view:not([hidden])');return v?v.id.replace(/^v-/,''):''}
function chantier(){if(vue()!=='chantiers'||!window.PCCH||!PCCH.ici)return null;var c=PCCH.ici();return c&&c.c?c:null}
function ici(){var c=chantier();return {v:vue(),c:c&&c.c||'',o:c&&c.o||'',x:fen()}}
function meme(a,b){return a&&b&&a.v===b.v&&a.c===b.c&&a.o===b.o&&a.x===b.x}

/* ---------- les champs de l'écran ---------- */
function zones(){var z=[],r=racine(fen());if(r)z.push(['x',r]);
 var v=$('.view:not([hidden])');if(v)z.push(['v',v]);return z}
function champs(r){return $$('input,textarea,select',r).filter(function(e){var t=(e.type||'').toLowerCase();
 return !/^(file|password|hidden|button|submit|reset|image)$/.test(t)&&!e.disabled&&!e.closest('[data-pas-reprise]')})}
function cle(e,L){return e.id?'#'+e.id:(e.name?'@'+e.name+(e.type==='radio'?'='+e.value:''):'%'+L.indexOf(e))}
function val(e){return e.type==='checkbox'||e.type==='radio'?(e.checked?1:0):e.value}
function defaut(e){if(e.tagName==='TEXTAREA')return e.defaultValue;if(e.type==='checkbox'||e.type==='radio')return e.defaultChecked?1:0;if(e.tagName==='SELECT'){var o=$$('option',e).filter(function(o){return o.defaultSelected})[0]||e.options[0];return o?o.value:''}return e.defaultValue}
/* tout ce qui est à l'écran est gardé (un champ redessiné à chaque lettre a sa « valeur de départ » égale à ce qui est tapé) ;
   c'est un brouillon dès qu'un champ de texte n'est pas vide */
var brouillon=0;
function releve(){var R={},n=0;brouillon=0;zones().forEach(function(z){var L=champs(z[1]),o={};
  L.forEach(function(e){if(!e.getClientRects().length)return;var v=val(e);o[cle(e,L)]=v;n++;
   if(/^(text|search|email|tel|number|url|textarea|)$/.test((e.type||'').toLowerCase())&&String(v).trim())brouillon=1;
   if(e.tagName==='TEXTAREA'&&String(v).trim())brouillon=1});if(Object.keys(o).length)R[z[0]]=o});return n?R:null}

/* ---------- le chemin de boutons qui a ouvert la fenêtre ---------- */
var chemin=[],dernier=null;
function txt(e){return ((e.textContent||'').replace(/\s+/g,' ').trim()||e.getAttribute('aria-label')||'').slice(0,60)}
function decrit(b){var sc=b.closest('#xsheet')?'#xsheet':(b.closest('.view')?'#'+b.closest('.view').id:'');
 var sel=b.tagName.toLowerCase();if(b.id&&!/^\d/.test(b.id))sel='#'+b.id;
 else[].forEach.call(b.attributes,function(a){if(/^data-/.test(a.name)&&a.value.length<80)sel+='['+a.name+'="'+a.value.replace(/"/g,'\\"')+'"]'});
 var tx=txt(b),L=trouve({s:sc,q:sel,t:tx});
 return {s:sc,q:sel,t:tx,i:Math.max(0,L.indexOf(b))}}
function trouve(p){var r=p.s?$(p.s):d;if(!r)return [];try{return $$(p.q,r).filter(function(e){return txt(e)===p.t})}catch(e){return []}}
/* sur window, avant tout le reste : on voit le bouton touché par le doigt avant qu'il en touche un autre */
/* les onglets et filtres d'une page (En cours / Tous, Chantiers / Frais…) : le dernier touché, par page */
var OG={};
function ogCle(){var m=ici();return m.v+'|'+m.c+'|'+m.o}
function onglet(b){if(!b.closest('.view')||b.closest('#xsheet'))return null;
 var g=b.getAttribute('data-rfg')||b.getAttribute('data-rfp')||'';if(/^t:/.test(g))return b.hasAttribute('data-rfg')?'rfg':'rfp';
 if(b.getAttribute('role')==='tab'&&!/^(nb|tt)-/.test(b.id||''))return 'tab:'+((b.parentElement&&b.parentElement.className)||'');return null}
addEventListener('click',function(e){if(reprise)return;var b=e.target.closest&&e.target.closest('button,a,[role=button],[data-v],label,[tabindex]');
 if(!b||b.id==='x-close'||b.hasAttribute('data-xclose'))return;
 var g=onglet(b);if(g){var k=ogCle();(OG[k]=OG[k]||{})[g]=decrit(b);setTimeout(garde,400);return}
 /* un bouton qui en touche un autre (barre du nouveau style → vrai bouton caché) : on garde le premier, avec l'écran d'avant */
 if(dernier&&Date.now()-dernier.t<80)return;dernier={p:decrit(b),t:Date.now(),avant:ici()}},true);
/* la fenêtre change : si c'est juste après un toucher, ce toucher est une étape du chemin */
function suit(){if(reprise)return;var m=ici();
 if(!m.x){chemin=[];}
 else if(dernier&&Date.now()-dernier.t<2500&&!meme(dernier.avant,m)){
  var k=-1;chemin.forEach(function(c,j){if(c.x===m.x)k=j});
  if(k>=0)chemin=chemin.slice(0,k+1);/* retour à une fenêtre d'avant */
  else{if(!dernier.avant.x)chemin=[];chemin.push({p:dernier.p,x:m.x,t:dernier.t})}
  dernier=null}
 else{/* l'écran ouvert par le dernier bouton en ouvre aussitôt un autre par lui-même (pré-devis → « Pour quel client ? ») */
  var z=chemin[chemin.length-1];if(z&&z.t&&Date.now()-z.t<3000&&z.x!==m.x&&!chemin.some(function(c){return c.x===m.x}))z.x=m.x}
 garde()}

/* ---------- garder ---------- */
var tg=0;
function garde(){if(reprise)return;var m=ici(),c=compte();if(!c)return;
 var o={a:c,t:Date.now(),e:m,ch:m.x?chemin.slice():[],f:releve(),b:brouillon,og:OG[ogCle()]||null};
 /* une fenêtre ouverte sans chemin connu (ouverte par l'Espace lui-même) : on ne sait pas la rouvrir, on garde la page */
 if(m.x&&(!o.ch.length||o.ch[o.ch.length-1].x!==m.x)){o.e={v:m.v,c:m.c,o:m.o,x:''};o.ch=[];if(o.f)delete o.f.x}
 if(o.f&&!Object.keys(o.f).length)o.f=null;
 try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function bientot(){clearTimeout(tg);tg=setTimeout(garde,250)}
d.addEventListener('input',bientot,true);d.addEventListener('change',bientot,true);
d.addEventListener('click',function(){setTimeout(suit,60);setTimeout(suit,700);setTimeout(suit,2000)},false);
d.addEventListener('visibilitychange',function(){if(d.visibilityState==='hidden')garde()});
addEventListener('pagehide',garde);
function guette(){var s=$('#xsheet'),t=$('#x-t');if(!s||!window.MutationObserver)return;var mo=new MutationObserver(function(){setTimeout(suit,30)});
 mo.observe(s,{attributes:true,attributeFilter:['class']});mo.observe(t,{childList:true,characterData:true,subtree:true});
 $$('.view').forEach(function(v){mo.observe(v,{attributes:true,attributeFilter:['hidden']})})}

/* ---------- reprendre ---------- */
function attends(f,ms){return new Promise(function(ok){var t0=Date.now();(function r(){var x=f();if(x||Date.now()-t0>ms)return ok(x);setTimeout(r,120)})()})}
function pause(ms){return new Promise(function(ok){setTimeout(ok,ms)})}
function remet(f){if(!f)return 0;var n=0;zones().forEach(function(z){var o=f[z[0]];if(!o)return;var L=champs(z[1]);
  L.forEach(function(e){var k=cle(e,L);if(!(k in o))return;var v=o[k];
   if(e.type==='checkbox'||e.type==='radio'){if(e.checked!==!!v){e.checked=!!v;e.dispatchEvent(new Event('change',{bubbles:true}));n++}}
   else if(String(e.value)!==String(v)){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));n++}})});return n}
function occupe(){/* présentation du premier lancement, connexion, ouverture : on attend */
 var w=$('#welcome');return !!(d.getElementById('pc-ouv')||(w&&!w.hidden))}
function reprendre(){var o=lit();if(!o||o.a!==compte())return;
 var age=Date.now()-o.t,e=o.e||{};if(age>(o.b?BROUILLON:ECRAN))return;
 if(!e.v||(e.v==='accueil'&&!e.x))return;
 if(/[#&](c|vue|invit|apercu|lier)=|habitudes/.test(location.hash))return;/* ouvert depuis un lien : le lien gagne */
 reprise=1;
 attends(function(){return !occupe()&&window.PCX&&$('.view')},15000).then(function(){
  if(vue()!==e.v){var nb=d.getElementById('nb-'+e.v);if(nb)nb.click();else if(PCX.go)PCX.go(e.v)}
  return attends(function(){return vue()===e.v},2500)}).then(function(){
  if(e.c&&window.PCCH&&PCCH.ouvrir){try{PCCH.ouvrir(e.c,e.o||null)}catch(x){}}
  return pause(250)}).then(function(){
  /* l'onglet ou le filtre choisi sur cette page */
  if(o.og){OG[ogCle()]=o.og;Object.keys(o.og).forEach(function(g){var p=o.og[g],b=trouve(p)[p.i]||trouve(p)[0];if(b)b.click()})}
  return pause(o.og?250:0)}).then(function(){
  /* les boutons qui ouvrent la fenêtre, un par un ; si l'un manque, on s'arrête là */
  var L=(o.ch||[]).slice(),fait=[];
  function pas(){var c=L.shift();if(!c)return Promise.resolve(true);
   var b=trouve(c.p)[c.p.i]||trouve(c.p)[0];if(!b)return Promise.resolve(false);
   b.click();return attends(function(){return fen()===c.x},3000).then(function(ok){if(!ok)return false;fait.push(c);return pas()})}
  return pas().then(function(ok){chemin=fait;return ok})}).then(function(ok){
  return pause(200).then(function(){var f=o.f||{};if(!ok&&f.x){f={v:f.v}}var n=remet(f);
   if(n)setTimeout(function(){remet(f)},600);/* certains écrans se redessinent juste après (liste des clients du service) */
   reprise=0;garde()})}).catch(function(){}).then(function(){reprise=0})}

function go(){guette();setTimeout(reprendre,300)}
if(d.readyState==='complete')go();else addEventListener('load',go);
window.PCReprise={dbg:function(){return {chemin:chemin,dernier:dernier,ici:ici()}},garde:garde,lit:lit,oublie:function(){try{localStorage.removeItem(K)}catch(e){}}};
})();
