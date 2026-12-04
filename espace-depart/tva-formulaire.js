/* Ma TVA (Cyril 27/11) : dans Réglages, juste après « Couleur de mon formulaire ».
   Un auto-entrepreneur (franchise de TVA) ne peut pas faire la TVA à 10 % : son formulaire client ne pose
   plus la question « Le logement a-t-il plus de 2 ans ? ». Une entreprise qui facture la TVA la garde.
   Gardé sur l'appareil (pc-form-tva : "oui" | "non") et sur le compte (service : /espace/formulaire { tva }). */
(function(){
"use strict";
var d=document,X=window.PCX;
var $=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
var lsG=function(k,v){try{var x=JSON.parse(localStorage.getItem(k));return x==null?v:x}catch(e){return v}};
var lsS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
var toast=function(a,b){if(X&&X.toast)X.toast(a,b)};
var SERVICE=String(window.PC_SERVICE||'').replace(/\/+$/,'');if(!/^https:\/\/[a-z0-9.-]+$/i.test(SERVICE))SERVICE='';
var CH=[['oui','Je facture la TVA','Entreprise (SARL, SAS, EURL…) : votre formulaire demande si le logement a plus de 2 ans, pour la TVA à 10 %'],
        ['non','Je ne facture pas la TVA','Auto-entrepreneur : la question sur la TVA à 10 % n\'est pas posée à vos clients']];
var jeton=function(){return lsG('pc-vrai-jeton',null)};
function lireCompte(){
  var j=jeton();if(!SERVICE||!j)return Promise.resolve(null);
  return fetch(SERVICE+'/espace/formulaire',{headers:{Authorization:'Bearer '+j},cache:'no-store'}).then(function(x){return x.ok?x.json():null})
   .then(function(o){var t=o&&o.reglage&&o.reglage.tva;if(t==='oui'||t==='non'){lsS('pc-form-tva',t);majLigne()}return t||null}).catch(function(){return null});
}
function envoyer(t){
  var j=jeton();if(!SERVICE||!j)return Promise.resolve(false);
  return fetch(SERVICE+'/espace/formulaire',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+j},body:JSON.stringify({tva:t})})
   .then(function(x){return x.ok}).catch(function(){return false});
}
/* 4/12 Cyril « régler la TVA pour tel et tel travaux, pour ne plus y toucher » : une entreprise choisit un taux par famille de travaux
   (pré-rempli : 5,5 % isolation = rénovation énergétique, 10 % le reste dans un logement de plus de 2 ans). Le pré-devis s'en sert tout seul ;
   « Prix pour ce client » garde une exception client par client. Gardé sur l'appareil (pc-tva-taux). */
var FAM0=[['iso','Isolation',5.5],['plat','Cloisons, plafonds, joints',10],['men','Fenêtres et portes',10],['sol','Sols et plinthes',10],['elec','Électricité, plomberie',10],['aut','Autres travaux',10]];
function fams(){return window.PCTVA_FAM||FAM0}
function tauxHTML(T){return '<div id="ftva-taux"><p style="margin:10px 2px 4px;font-weight:800;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)">Mes taux par travail</p>'+
  fams().map(function(f){var v=T[f[0]]!=null?+T[f[0]]:f[2];return '<div class="ftva-l" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 2px;border-top:1px solid var(--line)"><span style="font-weight:600;font-size:13.5px;min-width:0">'+f[1]+'</span><span style="display:flex;gap:4px;flex:none">'+
   [5.5,10,20].map(function(x){var on=x===v;return '<button type="button" data-ftx="'+f[0]+'|'+x+'" aria-pressed="'+on+'" style="appearance:none;min-width:46px;height:32px;border-radius:999px;font:700 12.5px var(--f);cursor:pointer;border:1px solid '+(on?'var(--fg)':'var(--line)')+';background:'+(on?'var(--fg)':'var(--card,#fff)')+';color:'+(on?'var(--bg,#fff)':'var(--fg)')+'">'+String(x).replace('.',',')+' %</button>'}).join('')+'</span></div>'}).join('')+
  '<p id="ftva-nt" style="margin:6px 2px 0;color:var(--muted);font-size:12px">5,5 % isolation (rampants, combles, murs) · 10 % rénovation (logement de plus de 2 ans) · 20 % neuf. Modifiable dans chaque pré-devis.</p></div>'}
function ouvrir(){
  var t=lsG('pc-form-tva',null),T=lsG('pc-tva-taux',{})||{};
  function rend(){$$('[data-ftva]').forEach(function(b){b.setAttribute('aria-checked',String(b.getAttribute('data-ftva')===t))});var ok=$('#ftva-ok');if(ok)ok.disabled=!t;
   var z=$('#ftva-taux');if(t==='oui'){var h=tauxHTML(T);if(z)z.outerHTML=h;else{var l=$('.fc-l[aria-label="Ma TVA"]');if(l)l.insertAdjacentHTML('afterend',h)}var nz=$('#ftva-taux');if(nz)nz.addEventListener('click',function(e){var b=e.target.closest('[data-ftx]');if(!b)return;var k=b.getAttribute('data-ftx').split('|');T[k[0]]=+k[1];rend()})}else if(z)z.parentNode.removeChild(z);
   var pas=$('#ftva-pas');if(pas)pas.hidden=t==='oui';$$('[data-ftva] small').forEach(function(x){x.style.display=t==='oui'?'none':''});var rl=$('.fc-l[aria-label="Ma TVA"]');if(rl){var o=t==='oui';rl.style.setProperty('display',o?'flex':'','important');rl.style.gap='8px';[].forEach.call(rl.children,function(c){c.style.setProperty('flex',o?'1 1 0':'','important');c.style.setProperty('margin',o?'0':'','important');c.style.setProperty('min-width',o?'0':'','important')})}var nt=$('#ftva-nt');if(nt)nt.hidden=innerHeight<720}
  X.xopen('Ma TVA','Vos taux de TVA pour les pré-devis, et la question au client',
   '<div class="fc-l" role="radiogroup" aria-label="Ma TVA">'+CH.map(function(c){return '<button type="button" role="radio" class="fc-esp" data-ftva="'+c[0]+'"><span class="tx"><b>'+c[1]+'</b><small>'+c[2]+'</small></span></button>'}).join('')+'</div>'+
   '<p id="ftva-pas" style="margin:12px 2px 0;color:var(--muted);font-size:13px">Pas sûr ? Regardez une de vos factures : s\'il est écrit « TVA non applicable, art. 293 B du CGI », vous ne facturez pas la TVA.</p>'+
   '<button type="button" class="btn go" id="ftva-ok" style="width:100%;margin-top:14px">Enregistrer</button>');
  rend();
  if(!t)lireCompte().then(function(v){if(v&&!t){t=v;rend()}});
  $$('[data-ftva]').forEach(function(b){b.addEventListener('click',function(){t=b.getAttribute('data-ftva');rend()})});
  $('#ftva-ok').addEventListener('click',function(){if(!t)return;
    lsS('pc-form-tva',t);if(t==='oui'){var T2={};fams().forEach(function(f){T2[f[0]]=T[f[0]]!=null?+T[f[0]]:f[2]});lsS('pc-tva-taux',T2)}majLigne();try{window.dispatchEvent(new Event('pc-frais-jour'))}catch(e){}
    /* 29/11 (signalement 142) : la fiche se ferme tout de suite, l'envoi se fait derrière */
    if(X.xretour)X.xretour();else X.xclose();majLigne();
    envoyer(t).then(function(ok){toast('C\'est noté',ok?(t==='non'?'Vos clients n\'auront plus la question sur la TVA à 10 %.':'Vos clients ont la question sur la TVA à 10 %.'):'Gardé sur cet appareil : il partira quand l\'Espace sera connecté.')});
  });
}
function majLigne(){var s=$('#rg-ftva small');if(!s)return;var t=lsG('pc-form-tva',null);s.textContent=t==='non'?'Je ne facture pas la TVA (auto-entrepreneur)':t==='oui'?'Je facture la TVA · taux par travail':'À choisir'}
var menu=$('#menu');
if(menu&&X)menu.addEventListener('click',function(){
  var c=$('#x-in .card.menu');if(!c||c.querySelector('#rg-ftva'))return;
  var b=d.createElement('button');b.id='rg-ftva';
  b.innerHTML='<span class="av"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg></span><span class="tx"><b>Ma TVA</b><small></small></span><span class="go">›</span>';
  var ap=$('#rg-fcoul',c)||$('#rg-barre',c)||$('#rg-aides',c);
  if(ap&&ap.parentNode===c)c.insertBefore(b,ap.nextSibling);else c.appendChild(b);
  majLigne();b.addEventListener('click',ouvrir);
  if(!lsG('pc-form-tva',null))lireCompte();
});
})();
