/* Menu « Plans » (Cyril, 17/11) : tous les plans dessinés par l'artisan, au même endroit.
   « Nouveau plan » → on dit pour quel client : un client déjà dans l'Espace, un nouveau client, ou « Plus tard »
   quand on n'a pas le temps (le plan est quand même gardé, avec la mention de ce qui manque : le client, l'adresse).
   Le plan s'ouvre vide et débloqué. Pour un vrai client, il est aussi repris par son pré-devis (« Recalculer »).
   Rangé sur cet appareil (clé pc-plans), comme les retouches de plan. */
(function(){
"use strict";
var X=window.PCX;if(!X)return;
var d=document,$=function(s){return d.querySelector(s)},$$=function(s){return [].slice.call(d.querySelectorAll(s))};
var esc=X.esc||function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var K='pc-plans';
function lire(){try{var v=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(v)?v:[]}catch(e){return []}}
function ecrire(L){try{localStorage.setItem(K,JSON.stringify(L))}catch(e){/* appareil plein (22/11) : on garde les plans sans leurs photos et on le dit */try{localStorage.setItem(K,JSON.stringify(L,function(k,v){if(typeof v==='string'&&/^data:image/.test(v))return undefined;if(Array.isArray(v)&&v.length&&v.every(function(x){return x&&typeof x.u==='string'&&/^data:image/.test(x.u)}))return undefined;return v}));X.toast&&X.toast('Photos du plan pas gardées','Plus de place sur cet appareil. Le plan est gardé, mais pas ses photos : gardez-les aussi dans votre galerie.')}catch(e2){X.toast&&X.toast('Plan pas gardé','Plus de place sur cet appareil. Ne fermez pas la page et libérez de la place.')}}majBadge()}
function un(id){return lire().filter(function(p){return p.id===id})[0]}
function garder(p){var L=lire().filter(function(x){return x.id!==p.id});L.unshift(p);ecrire(L.slice(0,200))}
var ICO='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M4 12h7v8M11 4v5M15 12h5"/></svg>';
var ICPH='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/></svg>';
var ICSUP='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
var ICPLUS='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

/* les clients de l'Espace : les vrais dans l'Espace réel, ceux de démonstration sinon */
function enVrai(){return d.documentElement.classList.contains('pcvrai')&&window.PCV&&PCV.api}
function clients(){var R=[];
 if(enVrai()){try{(X.cf&&X.cf.vrais?X.cf.vrais():[]).forEach(function(c){if(c.contact)R.push({k:c.contact,n:c.nom||'Client',adr:[c.adresse,[c.cp,c.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '),v:c.ville||'',vrai:1})})}catch(e){}}
 else Object.keys(X.DOS||{}).forEach(function(k){var o=X.DOS[k];if(o&&o.n)R.push({k:k,n:o.n,adr:o.adr&&!/\[/.test(o.adr)?o.adr:(o.v||''),v:o.v||''})});
 return R.sort(function(a,b){return a.n.replace(/^(M\.|Mme)\s+/,'').localeCompare(b.n.replace(/^(M\.|Mme)\s+/,''),'fr')})}
function client(k){return k?clients().filter(function(c){return c.k===k})[0]||null:null}
function dessine(p){return !!(p&&p.plan&&(p.plan.floors||[]).some(function(f){return (f.pieces||[]).length}))}
function manque(p){var c=client(p.cli),M=[];if(!p.cli)M.push('le client');else if(!c||!c.adr)M.push('l\'adresse');if(!dessine(p))M.push('le dessin');return M}
function quand(t){var x=new Date(t);return isNaN(x)?'':x.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})+' à '+x.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}

/* la liste */
/* Cyril 29/11 : « tous les plans au même endroit, bien classés par genre » : pour un pré-devis, chez vos clients,
   sans client (photo, prise de cotes, « plus tard »), et ceux dessinés par vos clients avec leur demande (lecture du service). */
function ligne(p){var c=client(p.cli),M=manque(p),o=p.rel?'depuis une prise de cotes':p.ph?'depuis une photo':'';
 return '<button class="cf-li" type="button" data-plo="'+esc(p.id)+'"><span class="cf-av cf-doc">'+ICO+'</span><span class="tx"><b>'+esc(c?c.n:(p.nom||'Plan sans client'))+'</b><small>'+esc([c&&c.v,o,p.maj?'modifié le '+quand(p.maj):'créé le '+quand(p.cree)].filter(Boolean).join(' · '))+'</small>'+
  (M.length?'<small class="pl-manque">Manque '+esc(M.join(', '))+'</small>':'')+'</span><span class="pl-sup" role="button" tabindex="0" data-plsup="'+esc(p.id)+'" aria-label="Supprimer ce plan" title="Supprimer ce plan">'+ICSUP+'</span><span class="go">›</span></button>'}
function deClients(){var D=[];try{D=window.PCV&&PCV.demandes?PCV.demandes():[]}catch(e){}
 return D.filter(function(x){return x&&x.plan_client&&x.contact})}
/* 8/12 21h13 Cyril « le mieux : un menu en boutons pour choisir le genre de plan » : une rangée de boutons (seulement les genres
   qui ont des plans, avec leur nombre), les plans du genre choisi en tuiles dessous ; le choix reste quand on revient */
var PLG='';
function menuG(GG){var V=GG.filter(function(g){return g[2].length}),C={'Pour un pré-devis':'Pré-devis','Chez vos clients':'Clients','Sans client':'À ranger','Dessinés par vos clients':'Par vos clients'};
 if(!V.some(function(g){return g[0]===PLG}))PLG=V[0][0];var cur=V.filter(function(g){return g[0]===PLG})[0];
 return (V.length>1?'<div class="iv-fm ch-modes pl-genres"><div class="iv-4 rs-q" role="radiogroup" aria-label="Genre de plan" style="grid-template-columns:repeat('+V.length+',minmax(0,1fr))">'+V.map(function(g){var on=g[0]===PLG;
   return '<button type="button" class="rs-t rs-b'+(on?' on':'')+'" role="radio" aria-checked="'+on+'" data-plgen="'+esc(g[0])+'"><b>'+esc(C[g[0]]||g[0])+'</b><small>'+g[2].length+' plan'+(g[2].length>1?'s':'')+'</small></button>'}).join('')+'</div></div>':'')+
  '<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(cur[2].length,6)+'">'+cur[2].join('')+'</div></div>'}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#x-in [data-plgen]');if(!b)return;PLG=b.getAttribute('data-plgen');PLPG=0;liste()});
function liste(){var L=lire(),pd=function(p){return !!(p.nd||p.demande||p.ghl)};
 var G=[['Pour un pré-devis','faits avec les questions',L.filter(pd)],['Chez vos clients','',L.filter(function(p){return !pd(p)&&p.cli})],['Sans client','à ranger',L.filter(function(p){return !pd(p)&&!p.cli})]],DC=deClients();
 var grp=function(g){return g[2].length?'<div class="pl-gt"><b>'+esc(g[0])+'</b><span>'+g[2].length+(g[1]?' · '+esc(g[1]):'')+'</span></div><div class="card lst cf-l">'+g[2].map(ligne).join('')+'</div>':''};
 /* Cyril 22/11 : « Photo d'un plan » aussi gros et visible que « Nouveau plan » : un seul toucher, Cliky dessine (client choisi après) */
 var h='<div class="pl-2"><button type="button" class="btn go pl-new" data-plnew>'+ICPLUS+'<span>Dessiner un plan</span></button>'+
  '<button type="button" class="btn go pl-new pl-ph" data-plphoto>'+ICPH+'<span>Photo d\'un plan<small>Cliky le dessine pour vous</small></span></button></div>'+
  (L.length||DC.length?G.map(grp).join('')+
   (DC.length?'<div class="pl-gt"><b>Dessinés par vos clients</b><span>'+DC.length+' · avec leur demande</span></div><div class="card lst cf-l">'+DC.map(function(x){
    return '<button class="cf-li" type="button" data-plcl="'+esc(x.contact)+'"><span class="cf-av cf-doc">'+ICO+'</span><span class="tx"><b>'+esc(x.client||'Client')+'</b><small>'+esc([x.ville,x.resume||x.titre].filter(Boolean).join(' · '))+'</small><span class="pl-cli-t">Dessiné par le client</span></span><span class="go">›</span></button>'}).join('')+'</div>':''):
   '<div class="card cf-rien"><b>Pas encore de plan</b><span>Pendant une visite : « Dessiner un plan ». Vous avez un plan sur papier ? « Photo d\'un plan » : Cliky le dessine.</span></div>');
 var pied='';
 /* 8/12 20h49 Cyril « Mes plans : bien séparer » : les plans rangés en groupes titrés (pré-devis, chez vos clients, à ranger,
    dessinés par vos clients) ; Dessiner / Photo d'un plan = les boutons en bas, plus mélangés aux plans */
 if(rfT()){var tq=function(at,ic,b,sm,cl){return '<button type="button" class="rs-t rs-b'+(cl?' '+cl:'')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</button>'};
  var GG=G.map(function(g){return [g[0],g[2].length+(g[1]?' · '+g[1]:''),g[2].map(function(p){var c=client(p.cli),M=manque(p);return tq('data-plo="'+esc(p.id)+'"'+(M.length?' data-pt="'+M.length+'"':''),ICO,c?c.n:(p.nom||'Plan sans client'),M.length?'Manque '+M.join(', '):quand(p.maj||p.cree),M.length?'al':'')})]});
  GG.push(['Dessinés par vos clients',DC.length+' · avec leur demande',DC.map(function(x){return tq('data-plcl="'+esc(x.contact)+'"',ICO,x.client||'Client',x.ville||'Avec sa demande')})]);
  var n=L.length+DC.length;if(nsT()&&n){h=nsListe(G,DC,n);pied='<button type="button" class="btn" data-plphoto>Photo d\'un plan</button><button type="button" class="btn go" data-plnew>Dessiner un plan</button>';X.xopen('Mes plans','Tous vos plans, rangés par genre',h,pied,plApres);return}
  h='<div class="rf-xhd" hidden data-k="Vos plans" data-n="'+(n?n+' plan'+(n>1?'s':''):'Aucun plan')+'" data-u="" data-s="'+esc(n?'Choisissez le genre en haut, puis touchez un plan':'Dessinez pendant une visite, ou prenez un plan papier en photo')+'"></div>'+
   (n?menuG(GG):'<div class="pl-tu"><button type="button" class="pl-t" data-plnew><span class="pl-ti">'+ICPLUS+'</span><b>Dessiner un plan</b><small>Pendant une visite, pièce par pièce</small></button>'+
   '<button type="button" class="pl-t" data-plphoto><span class="pl-ti">'+ICPH+'</span><b>Photo d\'un plan</b><small>Un plan sur papier ? Cliky le dessine</small></button></div>');
  pied=n?'<button type="button" class="btn" data-plphoto>Photo d\'un plan</button><button type="button" class="btn go" data-plnew>Dessiner un plan</button>':''}
 X.xopen('Mes plans','Tous vos plans, rangés par genre',h,pied,null);}

function rfT(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
/* 11/12 NOUVEAU STYLE (fil « Passer Prise de cotes et Mes plans au nouveau style ») : les plans en rangées du nouveau style
   (icône carrée noire, point rouge + « Manque … » quand il manque quelque chose, comme « À faire » de l'Accueil), plus de tuiles
   qui s'allongent sur iPad / PC ; le genre se choisit dans un sélecteur ; ce qui ne tient pas passe en pages ‹ 1 / 2 ›. */
function nsT(){return rfT()&&document.documentElement.classList.contains('ns')}
var ICGO='<i class="ns-plgo" aria-hidden="true"></i>';
function nsRang(at,ic,b,sm,al,sup){return '<button type="button" class="ns-plr" '+at+'><span class="ns-pli'+(al?' ns-ptr':'')+'">'+ic+'</span><span class="ns-plx"><b>'+esc(b)+'</b><small>'+(al?'<em>'+esc(sm)+'</em>':esc(sm))+'</small></span>'+(sup?'<span class="ns-plsup" role="button" tabindex="0" data-plsup="'+esc(sup)+'" aria-label="Supprimer ce plan" title="Supprimer ce plan">'+ICSUP+'</span>':'')+ICGO+'</button>'}
function nsListe(G,DC,n){var C={'Pour un pré-devis':'Pré-devis','Chez vos clients':'Clients','Sans client':'À ranger','Dessinés par vos clients':'Par vos clients'};
 var GG=G.map(function(g){return [g[0],g[2].map(function(p){var c=client(p.cli),M=manque(p),o=p.rel?'depuis une prise de cotes':p.ph?'depuis une photo':'';
   return nsRang('data-plo="'+esc(p.id)+'"',ICO,c?c.n:(p.nom||'Plan sans client'),M.length?'Manque '+M.join(', '):[c&&c.v,o,(p.maj?'modifié le ':'créé le ')+quand(p.maj||p.cree)].filter(Boolean).join(' · '),M.length,p.id)})]});
 GG.push(['Dessinés par vos clients',DC.map(function(x){return nsRang('data-plcl="'+esc(x.contact)+'"',ICO,x.client||'Client',[x.ville,'dessiné par le client'].filter(Boolean).join(' · '),0,'')})]);
 var V=GG.filter(function(g){return g[1].length});if(!V.some(function(g){return g[0]===PLG}))PLG=V[0][0];var cur=V.filter(function(g){return g[0]===PLG})[0];
 return '<div class="rf-xhd" hidden data-k="Vos plans" data-n="'+n+' plan'+(n>1?'s':'')+'" data-u="" data-s="'+esc(V.length>1?'Choisissez le genre, puis touchez un plan':'Touchez un plan pour l\'ouvrir')+'"></div><div class="ns-plw">'+
  (V.length>1?'<div class="ns-plseg" role="radiogroup" aria-label="Genre de plan">'+V.map(function(g){var on=g[0]===PLG;return '<button type="button" role="radio" aria-checked="'+on+'" class="'+(on?'on':'')+'" data-plgen="'+esc(g[0])+'">'+esc(C[g[0]]||g[0])+' <em>'+g[1].length+'</em></button>'}).join('')+'</div>':'')+
  '<div class="ns-plt">'+esc(cur[0])+'</div><div class="ns-pll">'+cur[1].join('')+'</div>'+PGR+'</div>'}
var PGR='<div class="ns-plpg" hidden><button type="button" data-plpg="-1" aria-label="Page d’avant">‹</button><span></span><button type="button" data-plpg="1" aria-label="Page d’après">›</button></div>',PLPG=0;
/* la liste tient au-dessus des boutons du bas : pages ‹ 1 / 2 › (aucune fenêtre ne défile) */
function plPages(){var l=$('#x-in .ns-pll'),pg=$('#x-in .ns-plpg');if(!l||!pg)return;var R=[].slice.call(l.children);R.forEach(function(r){r.hidden=false});pg.hidden=true;if(!R.length)return;
 var f=$('#xsheet .sheet-foot:not([hidden])'),fr=f&&f.getBoundingClientRect(),xi=$('#x-in'),xr=xi&&xi.getBoundingClientRect(),xb=xr?xr.bottom-(parseFloat(getComputedStyle(xi).paddingBottom)||0):innerHeight,bas=Math.min(fr&&fr.height?fr.top:innerHeight-16,xb)-12,lr=l.getBoundingClientRect();
 if(lr.bottom<=bas){PLPG=0;return}var rh=R[0].getBoundingClientRect().height||58,n=Math.max(1,Math.floor((bas-lr.top-52)/rh)),N=Math.ceil(R.length/n);PLPG=Math.max(0,Math.min(N-1,PLPG));
 R.forEach(function(r,i){r.hidden=Math.floor(i/n)!==PLPG});pg.hidden=false;pg.querySelector('span').textContent=(PLPG+1)+' / '+N;var B=pg.querySelectorAll('button');B[0].disabled=!PLPG;B[1].disabled=PLPG>=N-1}
function plApres(){PLPG=0;requestAnimationFrame(plPages);setTimeout(plPages,350)}
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#x-in [data-plpg]');if(!b)return;e.preventDefault();e.stopPropagation();PLPG+=+b.getAttribute('data-plpg');plPages()},true);
addEventListener('resize',function(){if($('#x-in .ns-pll'))requestAnimationFrame(plPages)});
/* « Pour quel client ? » juste après « Nouveau plan » (ou pour compléter un plan « plus tard ») */
function choisir(id){var C=clients(),filtre='';
 var corps=function(){var F=C.filter(function(c){return !filtre||(c.n+' '+c.v).toLowerCase().indexOf(filtre)>=0});
  /* 8/12 Cyril : en tuiles (rien ne défile) : la recherche, puis Nouveau client et les clients en tuiles ; trop nombreux = « Voir les N autres » */
  if(nsT()){var ini2=function(n){var w=String(n||'').replace(/^(M\.|Mme|Mlle|SCI|SARL|SAS)\s+/i,'').split(/\s+/).filter(Boolean);return ((w[0]||'?')[0]+(w[1]?w[1][0]:'')).toUpperCase()};
   return '<label class="rs-t iv-in ent-q2"><small>Chercher</small><input id="pl-q" autocomplete="off" placeholder="Nom ou commune" value="'+esc(filtre)+'"></label><div class="ns-plw">'+
    (F.length?'<div class="ns-plt">Vos clients</div><div class="ns-pll">'+F.slice(0,40).map(function(c){return nsRang('data-plcli="'+esc(c.k)+'" data-plid="'+esc(id||'')+'"','<span class="ns-plin">'+esc(ini2(c.n))+'</span>',c.n,c.v||c.adr||'adresse à compléter',0,'')}).join('')+'</div>'+PGR:
     '<div class="ns-plt">'+(filtre?'Personne à ce nom':'Pas encore de client')+'</div><div class="ns-pll"><div class="ns-plr ns-plv"><span class="ns-pli">'+ICPLUS+'</span><span class="ns-plx"><b>Créez-le</b><small>avec « Nouveau client » en bas</small></span></div></div>')+'</div>'}
  if(rfT()){var ini=function(n){var w=String(n||'').replace(/^(M\.|Mme|Mlle|SCI|SARL|SAS)\s+/i,'').split(/\s+/).filter(Boolean);return ((w[0]||'?')[0]+(w[1]?w[1][0]:'')).toUpperCase()};
   /* 8/12 20h44 Cyril « rien ne ressort » : le bloc noir pose la question, les tuiles = les clients seulement (initiales en grand),
      « Nouveau client » passe en bouton en bas à côté de « Plus tard » (les actions ne se mélangent plus aux personnes) */
   return '<label class="rs-t iv-in ent-q2"><small>Chercher</small><input id="pl-q" autocomplete="off" placeholder="Nom ou commune" value="'+esc(filtre)+'"></label>'+
    '<div class="iv-f iv-seul"><div class="iv-p rs-q n6">'+
    (F.length?F.slice(0,40).map(function(c){return '<button type="button" class="rs-t rs-b qv-pers" data-plcli="'+esc(c.k)+'" data-plid="'+esc(id||'')+'"><span class="rs-i"><span class="qv-ini">'+esc(ini(c.n))+'</span></span><b>'+esc(c.n)+'</b><small>'+esc(c.v||c.adr||'adresse à compléter')+'</small></button>'}).join(''):'<div class="rs-t rs-b iv-nb vide"><span class="rs-i">'+ICPLUS+'</span><b>'+(filtre?'Personne à ce nom':'Pas encore de client')+'</b><small>Créez-le avec « Nouveau client »</small></div>')+'</div></div>'}
  return '<div class="cf-form"><label class="pl-q"><span>Chercher</span><input id="pl-q" autocomplete="off" placeholder="Nom ou commune" value="'+esc(filtre)+'"></label></div>'+
   '<button type="button" class="btn pl-nc" data-plnc="'+esc(id||'')+'">'+ICPLUS+'<span>Nouveau client</span></button>'+
   (F.length?'<div class="card lst cf-l pl-cl">'+F.slice(0,40).map(function(c){return '<button class="cf-li" type="button" data-plcli="'+esc(c.k)+'" data-plid="'+esc(id||'')+'"><span class="tx"><b>'+esc(c.n)+'</b><small>'+esc(c.adr||'adresse à compléter')+'</small></span><span class="go">›</span></button>'}).join('')+'</div>':'<p class="hint">'+(filtre?'Personne à ce nom pour l\'instant.':'Pas encore de client dans l\'Espace.')+'</p>')};
 X.xopen('Pour quel client ?',rfT()?'Touchez-le, ou créez-en un nouveau en bas':'Déjà dans l\'Espace, nouveau, ou plus tard',corps(),
  '<button class="btn" type="button" data-pllater="'+esc(id||'')+'">Plus tard</button>'+(rfT()?'<button class="btn go" type="button" data-plnc="'+esc(id||'')+'">Nouveau client</button>':''),lier);
 function lier(){var q=$('#pl-q');if(nsT())plApres();if(!q)return;q.addEventListener('input',function(){filtre=q.value.trim().toLowerCase();var pos=q.selectionStart;$('#x-in').innerHTML=corps();lier();var n=$('#pl-q');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}})}}
function pour(id,cli){var p=id&&un(id);if(!p){p={id:'pl'+Date.now().toString(36),cree:Date.now(),plan:null};}
 p.cli=cli||null;var c=client(cli);if(c)p.nom=c.n;garder(p);if(c&&c.vrai&&p.plan)versPreDevis(p);
 /* Cyril 28/11 (maquette) : plan NEUF = d'abord le formulaire court (comme « Demande »), puis le plan préparé avec ces réponses.
    Ce qu'on sait déjà du client (nom, commune, code postal) est déjà rempli. « Passer au plan » en haut pour dessiner tout de suite. */
 if(!p.plan&&!p.nd&&window.PCND){var nm=c?String(c.n).replace(/^(M\.? et Mme|Mme|M\.|Monsieur|Madame)\s+/i,''):'',cp=c&&/\b(\d{5})\b/.exec(c.adr||'');
  PCND.ouvrir({pre:c?{nom:nm,commune:c.v||'',cp:cp?cp[1]:''}:null,fin:function(r){var q=un(p.id)||p;q.nd=r.nd||{};if(r.lab&&r.lab.length)q.trav=r.lab;if(r.demande)q.demande=r.demande;garder(q);ouvrirPlan(q.id)}});return}
 ouvrirPlan(p.id)}

/* le plan lui-même */
var COUR=null;
/* Cyril 28/11 (maquette) : plan fait avec le formulaire court = le MÊME plan guidé que celui du formulaire client
   (devis/plan.html?client=1 : étapes, une consigne, un gros bouton), et les outils complets de l'Espace rangés dans un coin (« Outils »). */
function guide(p){return !!(p&&p.nd&&!p.outils)}
var ICOUT='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.5 2.5-2.3-.7-.7-2.3z"/></svg>';
function ouvrirPlan(id,photo){var p=un(id);if(!p)return;if(guide(p))return ouvrirGuide(p);COUR=id;var c=client(p.cli),M=manque(p).filter(function(x){return x!=='le dessin'});
 X.xopen('📐 '+(c?c.n:(p.nom||'Plan sans client')),M.length?'Manque '+M.join(', ')+' : vous pourrez compléter plus tard':(c&&c.adr)||'',
  (p.nd?'<div class="pl-coin"><button type="button" class="pl-out" data-plguide="'+esc(p.id)+'">'+ICO+'<span>Plan guidé</span></button></div>':'')+'<iframe id="pl-frame" title="Plan" allow="microphone" style="display:block;width:100%;height:calc(100vh - 210px);min-height:420px;border:0;border-radius:14px;background:var(--card)" src="plan.html?embed=1&attendre=1&v=87&chantier='+encodeURIComponent(p.id)+(c?'&cn='+encodeURIComponent(c.n):'')+(p.rel?'&rel='+encodeURIComponent(p.rel):'')+(photo?'&photo=1':'')+(p.nd&&!p.plan?'&nd='+encodeURIComponent(JSON.stringify(p.nd)):'')+(nsT()?'&ns=1':'')+'"></iframe>',
  '<button class="btn" type="button" data-pllist>← Mes plans</button>'+(p.cli?'<button class="btn go" type="button" data-plpre="'+esc(p.id)+'">Finaliser le pré-devis</button>':'<button class="btn go" type="button" data-plcomp="'+esc(p.id)+'">Choisir le client</button>')+'<button class="btn pl-supb" type="button" data-plsup="'+esc(p.id)+'" aria-label="Supprimer ce plan">'+ICSUP+'<span>Supprimer</span></button>',null);}
/* plein écran, le plan le plus grand possible ; en haut : retour, nom, et « Outils » dans le coin */
var GOV=null;
function ouvrirGuide(p){COUR=p.id;var c=client(p.cli);try{X.xclose&&X.xclose()}catch(e){}
 if(!GOV){GOV=d.createElement('div');GOV.className='plg';GOV.setAttribute('role','dialog');GOV.setAttribute('aria-label','Plan');d.body.appendChild(GOV)}
 GOV.innerHTML='<div class="plg-h"><button type="button" class="pl-out" data-plgx>'+'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span>Mes plans</span></button>'+
  '<b>'+esc(c?c.n:(p.nom||'Nouveau plan'))+'</b><button type="button" class="pl-out" data-ploutils="'+esc(p.id)+'">'+ICOUT+'<span>Outils</span></button></div>'+
  '<iframe id="pl-frame" title="Plan" allow="microphone" src="../devis/plan.html?embed=1&client=1&leger=1&murs=1&esp=1&v=131"></iframe>';
 GOV.hidden=false;d.body.style.overflow='hidden'}
function eurH(n){return (Math.round((+n||0)*100)/100).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' €'}
function ongletQuantites(p){ouvrirPlan(p.id);var n=0;(function pv(){var f2=d.getElementById('pl-frame'),b2=null;try{b2=f2&&f2.contentDocument&&f2.contentDocument.querySelector('[data-vue="devis"]')}catch(x){}
  if(b2&&n>3){b2.click();return}if(++n<40)setTimeout(pv,250)})()}
function chiffrer(p){var rep=p.demande&&p.demande.reponses,c=client(p.cli),nom=c?c.n:(p.nom||'Nouveau plan');
 if(!enVrai()||!rep||!(rep.travaux||[]).length){ongletQuantites(p);X.toast&&X.toast('Plan terminé',enVrai()?'Voici les quantités. Pour les prix, passez par « Demande » (les travaux à chiffrer).':'Voici les quantités. Les prix se calculent dans votre Espace connecté.');return}
 X.xopen('Pré-devis · '+nom,'Calcul avec vos prix…','<div class="card cf-rien"><b>Un instant</b><span>Cliky calcule le pré-devis avec vos prix, comme pour une demande de client.</span></div>','',null);
 PCV.api('/espace/chiffrer',{method:'POST',body:{demande:avecMurs(p,rep),plan:p.plan||undefined}}).then(function(x){var pd=x&&x.pre_devis;if(!pd||!pd.totaux)throw new Error((x&&x.erreur)||'Calcul impossible');
   var q=un(p.id)||p;q.predevis={le:Date.now(),total_ht:pd.totaux.total_ht};garder(q);montrer(q,pd)})
  .catch(function(e){ongletQuantites(p);X.toast&&X.toast('Prix pas calculés',String(e&&e.message||e)+' · Voici les quantités du plan.')})}
/* 30/11 Cyril « sur le récap je veux aussi le m²/ml en plus des unités des produits » : surface (ou longueur) posée de chaque travail, à côté de son titre */
function mesure(L){var t={};(L||[]).forEach(function(l){if(/^(pose|soufflage)/i.test(l.libelle||'')&&/^(m²|ml)$/.test(l.unite||'')&&+l.quantite>0)t[l.unite]=(t[l.unite]||0)+ +l.quantite});
 return ['m²','ml'].filter(function(u){return t[u]}).map(function(u){return (Math.round(t[u]*100)/100).toLocaleString('fr-FR',{maximumFractionDigits:2})+' '+u}).join(' · ')}
/* 30/11 Cyril « à la fin du pré-devis, le nombre de jours estimé » : main-d'œuvre ÷ prix d'une journée (Mes cadences, sinon taux horaire × 8 h), comme le pré-devis des demandes */
function joursHTML(pd){var T=pd.totaux||{},J=window.PCJR&&PCJR.joursPose?PCJR.joursPose():{m:'h',h:0,hj:8,j:0},pj=J.m==='j'?+J.j:(+J.h||+T.taux_horaire||0)*(+J.hj||8),mo=+T.main_oeuvre||(pd.main_oeuvre||[]).reduce(function(a,l){return a+(+l.total||0)},0);
 if(!(pj>0)||!(mo>0))return '';var j=Math.max(.5,Math.round(mo/pj*2)/2);return '<div class="pd-r pd-j"><span class="tx">Durée estimée<small>'+eurH(pj)+' la journée · réglable dans Mes cadences</small></span><span class="pd-m">'+String(j).replace('.',',')+' jour'+(j>1?'s':'')+'</span></div>'}
/* 30/11 Cyril « à la fin du pré-devis, choisir les lignes qu'on laisse au devis ou non, comme un vrai devis » :
   une case par ligne ; décochée = grisée et sortie des totaux ; « Créer la demande » l'enlève pour de bon (calcul refait par le service). */
function retenu(p,l){return !l.off&&(p.ret||[]).indexOf(l.libelle)<0}
function totRet(p,pd){var T=pd.totaux||{},R={};for(var k in T)R[k]=T[k];var dm=0,dmo=0;
 /* l.off = déjà hors du total calculé par le service */(pd.materiaux||[]).forEach(function(l){if(!l.off&&!retenu(p,l))dm+=+l.total||0});(pd.main_oeuvre||[]).forEach(function(l){if(!l.off&&!retenu(p,l))dmo+=+l.total||0});
 if(!dm&&!dmo)return R;var m=+T.materiaux||0,mg=+T.marge||0,mo=+T.main_oeuvre||0,dep=+T.deplacement||0,fg=+T.frais_generaux||0,r2=function(x){return Math.round(x*100)/100};
 R.materiaux=r2(m-dm);R.marge=m>0?r2(mg*R.materiaux/m):0;R.main_oeuvre=r2(mo-dmo);var b0=m+mg+mo+dep,b1=R.materiaux+R.marge+R.main_oeuvre+dep;R.frais_generaux=b0>0?r2(fg*b1/b0):0;
 R.total_ht=r2((+T.total_ht||0)-(m-R.materiaux)-(mg-R.marge)-(mo-R.main_oeuvre)-(fg-R.frais_generaux));return R}
function totauxHTML(p,pd){var T=totRet(p,pd);return '<div class="pd-r"><span class="tx">Matériaux</span><span class="pd-m">'+eurH(T.materiaux)+'</span></div>'+(T.marge?'<div class="pd-r"><span class="tx">'+esc(T.marge_libelle||'Marge')+'</span><span class="pd-m">'+eurH(T.marge)+'</span></div>':'')+
  '<div class="pd-r"><span class="tx">Main-d\'œuvre</span><span class="pd-m">'+eurH(T.main_oeuvre)+'</span></div>'+(T.frais_generaux?'<div class="pd-r"><span class="tx">'+esc(T.frais_generaux_libelle||'Frais généraux')+'</span><span class="pd-m">'+eurH(T.frais_generaux)+'</span></div>':'')+
  (T.deplacement?'<div class="pd-r"><span class="tx">Déplacement</span><span class="pd-m">'+eurH(T.deplacement)+'</span></div>':'')+'<div class="pd-r pd-t"><span class="tx">Total HT</span><span class="pd-m">'+eurH(T.total_ht)+'</span></div>'+joursHTML({totaux:T})}
function ligneHTML(p,l){var ok=retenu(p,l),fx=!!p.ghl;return '<div class="pd-r pd-ck'+(l.a_verifier?' pd-av':'')+(ok?'':' pd-off')+'"><label class="pd-cbw"><input type="checkbox" data-plret="'+esc(l.libelle)+'"'+(ok?' checked':'')+(fx&&!l.off?'':'')+(fx?' disabled':'')+' aria-label="Compter cette ligne"><span class="pd-cb" aria-hidden="true"></span></label><button type="button" class="pd-ed" data-pled="'+esc(l.libelle)+'"><span class="tx"><b>'+esc(l.libelle)+'</b><small>'+esc(String(l.quantite).replace('.',','))+' '+esc(l.unite||'')+(!l.pu&&l.a_verifier&&/^(m²|h)$/.test(l.unite||'')?' · prix de pose à régler':' × '+eurH(l.pu)+(l.a_verifier?' · à vérifier':''))+(ok?'':' · pas compté')+'</small></span><span class="pd-m">'+eurH(l.total)+'</span><i class="pd-chev" aria-hidden="true">›</i></button></div>'}
function majTot(){if(!PDC)return;var p=un(PDC.id),pd=PDC.pd;if(!p)return;var T=totRet(p,pd),a=$('#pd-top'),b=$('#pd-tots');if(a)a.textContent=eurH(T.total_ht);if(b)b.innerHTML=totauxHTML(p,pd);
 [].forEach.call(d.querySelectorAll('[data-plmes]'),function(e){var g=e.getAttribute('data-plmes'),L=[];(pd.materiaux||[]).concat(pd.main_oeuvre||[]).forEach(function(l){if((l.groupe||'Autres')===g&&retenu(p,l))L.push(l)});e.textContent=mesure(L)})}
function montrer(p,pd){var c=client(p.cli),nom=c?c.n:(p.nom||'Nouveau plan'),T=pd.totaux||{},G={},ord=[];
 (pd.materiaux||[]).concat(pd.main_oeuvre||[]).forEach(function(l){var g=l.groupe||'Autres';if(!G[g]){G[g]=[];ord.push(g)}G[g].push(l)});
 var h='<section class="f2tot pd-tot"><span class="lab">Total HT</span><b id="pd-top">'+eurH(totRet(p,pd).total_ht)+'</b></section>'+
  '<p class="hint pd-aide">'+(p.ghl?'Touchez une ligne pour changer le produit ou la pose. Pour recompter une ligne décochée : « Ouvrir la demande ».':'Décochez une ligne pour ne pas la compter, touchez-la pour changer le produit ou la pose.')+'</p>'+
  ord.map(function(g){var mz=mesure(G[g].filter(function(l){return retenu(p,l)}));var ng=G[g].filter(function(l){return retenu(p,l)}).length,eg=!ng?'non':ng===G[g].length?'oui':'mix';return '<div class="sec"><h2 class="pd-gh"><label class="pd-gck '+eg+'"><input type="checkbox" data-plgret="'+esc(g)+'"'+(eg!=='non'?' checked':'')+(p.ghl?' disabled':'')+' aria-label="Compter tout ce travail"><span class="pd-cb" aria-hidden="true"></span></label><span>'+esc(g)+'</span> <small class="pd-mes" data-plmes="'+esc(g)+'">'+mz+'</small></h2></div><div class="card lst pd-l">'+G[g].map(function(l){return ligneHTML(p,l)}).join('')+'</div>'}).join('')+
  '<div class="card pd-l" id="pd-tots">'+totauxHTML(p,pd)+'</div>'+
  ((pd.a_verifier||[]).length?'<div class="card pd-l"><b>À vérifier</b>'+pd.a_verifier.map(function(t){return '<small class="pd-v">'+esc(t)+'</small>'}).join('')+'</div>':'')+
  '<p class="hint">Calculé avec vos prix, par le même programme que les demandes de vos clients.</p>'+
  (p.ghl?'<div class="card pd-ok"><b>Demande créée</b><span>Elle est dans vos demandes, comme celles de vos clients : devis, acompte et factures se font à partir d\'elle.</span></div>':
   '<div class="card pd-cr"><b>Créer la demande ?</b><span>Elle rejoint vos demandes, comme si le client l\'avait envoyée. Ensuite : devis, acompte, factures, comme d\'habitude. Le client ne reçoit rien.</span></div>');
 PDC={id:p.id,pd:pd};
 X.xopen('Pré-devis · '+nom,'Calculé avec vos prix',h,'<button class="btn" type="button" data-plo="'+esc(p.id)+'">Voir le plan</button>'+
  (p.ghl?'<button class="btn go" type="button" data-plodem="'+esc(p.ghl.contact)+'">Ouvrir la demande</button>':'<button class="btn go" type="button" data-plcree="'+esc(p.id)+'">Créer la demande</button>'),null)}
var PDC=null;
/* « Comme une vraie demande » (Cyril 28/11) : même calcul, mais enregistré (contact + demande + pré-devis). Une seule fois par plan. */
/* 30/11 Cyril « pouvoir modifier les produits ou la pose quand on veut, en créant un nouveau produit ou en le prenant dans la base » :
   toucher une ligne = « Modifier la ligne » de la demande (même écran que pour les demandes des clients). Pas encore de demande : on la crée d'abord. */
function modifierL(lib){var p=PDC&&un(PDC.id);if(!p)return;
 if(p.ghl){try{X.xclose&&X.xclose()}catch(x){}if(window.PCV&&PCV.modifierLigne)PCV.modifierLigne(p.ghl.contact,lib);return}
 if(!enVrai()||!(p.demande&&p.demande.reponses)){X.toast&&X.toast('Pas encore possible ici','Les lignes se modifient dans votre Espace connecté.');return}
 X.xopen('Modifier la ligne',esc(lib),'<div class="card pd-cr"><b>D\'abord, la demande est créée</b><span>Elle rejoint vos demandes, comme si le client l\'avait envoyée. Le client ne reçoit rien. Ensuite, vous changez la ligne : un produit de vos produits, de la base Cliky, ou un nouveau produit.</span></div>',
  '<button class="btn" type="button" data-plpdr="1">‹ Retour</button><button class="btn go" type="button" data-plcrm="'+esc(lib)+'">Créer et modifier</button>',null)}
function creerDemande(id,b,ensuite){var p=un(id),rep=p&&p.demande&&p.demande.reponses;if(!p||!rep||p.ghl||!enVrai())return;
 b.disabled=true;b.textContent='Création…';
 PCV.api('/espace/chiffrer',{method:'POST',body:{demande:avecMurs(p,rep),plan:p.plan||undefined,enregistrer:true,retirer:p.ret||[]}}).then(function(x){if(!x||!x.enregistre||!x.contact)throw new Error((x&&x.erreur)||'Création impossible');
   var q=un(id)||p;q.ghl={contact:x.contact,opp:x.opportunite||null,le:Date.now()};if(x.pre_devis&&x.pre_devis.totaux)q.predevis={le:Date.now(),total_ht:x.pre_devis.totaux.total_ht};garder(q);
   if(typeof ensuite==='function'){ensuite(q);return}montrer(q,x.pre_devis||(PDC&&PDC.pd)||{});X.toast&&X.toast('Demande créée','Elle est dans vos demandes'+(x.client?' : '+x.client:'')+'.')})
  .catch(function(e){b.disabled=false;b.textContent='Créer la demande';X.toast&&X.toast('Demande pas créée',String(e&&e.message||e))})}
/* 30/11 Cyril « à la fin du plan guidé de l'Espace, je n'ai pas la vue des murs et plafond » : même écran « Vos murs » que le client (devis/murs.html), puis le pré-devis */
function ouvrirMurs(p){var g=p.plan&&p.plan.geo,ok=!!(g&&g.some&&g.some(function(f){return f.rooms&&f.rooms.length}));if(!ok||!GOV)return false;
 var fr=d.getElementById('pl-frame');if(fr)fr.remove();var m=d.createElement('iframe');m.id='mu-frame';m.title='Vos murs';m.setAttribute('allow','camera');m.src='../devis/murs.html?embed=1&esp=1&v=63';GOV.appendChild(m);
 var b=GOV.querySelector('[data-ploutils]');if(b)b.hidden=true;return true}
addEventListener('message',function(e){var f=d.getElementById('mu-frame');if(!f||e.source!==f.contentWindow||!COUR)return;var m=e.data||{},p=un(COUR);if(!p)return;var nd=p.nd||{};
 if(m.type==='proclik-murs-ready')f.contentWindow.postMessage({type:'proclik-murs-load',plan:p.plan,rep:Object.assign({},nd.rep||{},{type:nd.type||'',trav:nd.trav||[]})},'*');
 if(m.type==='proclik-murs'){p.murs=m.murs||null;if(m.sols)p.sols=m.sols;garder(p)}
 if(m.type==='proclik-murs-finish'){fermerGuide();p.outils=true;garder(p);chiffrer(p)}});
function avecMurs(p,rep){if(!p.murs&&!p.sols)return rep;return Object.assign({},rep,{murs:p.murs||null,lumieres:(p.sols||[]).filter(function(x){return x&&x.lumieres}).map(function(x){return Object.assign({piece:x.piece},x.lumieres)})})}
function fermerGuide(){if(!GOV)return;GOV.hidden=true;GOV.innerHTML='';d.body.style.overflow=''}
addEventListener('message',function(e){var f=d.getElementById('pl-frame');if(!f||e.source!==f.contentWindow||!COUR)return;var m=e.data||{},p=un(COUR);if(!p)return;
 if(guide(p)){var nd=p.nd||{};
  if(m.type==='proclik-plan-ready')f.contentWindow.postMessage({type:'proclik-plan-load',plan:p.plan||null,travaux:nd.trav||[],prenom:'',ou:nd.ou||[],ltype:nd.type||'',hsp:nd.hs||'',pcs:nd.pcs||[],nch:nd.nch||0,rep:nd.rep||{},esc:nd.esc||[],toit:nd.toit||null},'*');
  if(m.type==='proclik-plan'&&m.plan){p.plan=m.plan;p.maj=Date.now();garder(p);versPreDevis(p)}
  /* Cyril 28/11 : après « Fini », on tombe directement sur le pré-devis : calculé avec les prix de l'artisan
     (même programme que pour une demande client, POST /espace/chiffrer) ; hors connexion, les quantités du plan. */
  if(m.type==='proclik-plan-finish'){if(m.plan&&m.plan.floors){p.plan=m.plan;p.maj=Date.now()}p.fini=Date.now();garder(p);if(!ouvrirMurs(p)){fermerGuide();p.outils=true;garder(p);chiffrer(p)}}
  return}
 if(m.type==='proclik-plan-ready'){var c=client(p.cli);f.contentWindow.postMessage({type:'proclik-plan-load',plan:p.plan||null,nouveau:true,prenom:''},'*')}
 if(m.type==='proclik-plan-modifie'&&m.plan){p.plan=m.plan;p.maj=Date.now();garder(p);versPreDevis(p)}});
/* vrai client : le pré-devis de sa demande reprend ce plan au prochain « Recalculer » (même clé que vrai.js) */
function versPreDevis(p){var c=client(p.cli);if(!c||!c.vrai||!p.plan)return;try{localStorage.setItem('pc-planmod-'+c.k,JSON.stringify({t:Date.now(),plan:p.plan}))}catch(e){}}

/* Supprimer un plan (Cyril 26/11) : depuis la liste (petite poubelle) ou le plan ouvert, toujours avec une confirmation.
   Part : le plan de Mes plans et sa sauvegarde sur l'appareil. Reste : la demande du client et le plan qu'il a dessiné lui-même. */
/* 11/12 consigne Cyril : plus de tuiles dans les fenêtres. L'essentiel en carte blanche, puis un groupe de lignes
   (icône carrée noire, nom en gras + petite phrase grise ; point rouge = ce qui part) */
var ICCLI='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 ICCAD='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
function nsSup(p,c,nom){var L=function(ic,b,sm,al){return '<div class="ns-plr ns-supr"><span class="ns-pli'+(al?' ns-ptr':'')+'">'+ic+'</span><span class="ns-plx"><b>'+esc(b)+'</b><small>'+esc(sm)+'</small></span></div>'};
 return '<div class="ns-plw ns-sup"><div class="ns-supc"><small>Le plan</small><b>'+esc(nom)+'</b><span>'+(p.cree?'Créé le '+esc(quand(p.cree))+' · ':'')+'il partira avec tout ce qu\'il contient</span></div>'+
  '<div class="ns-pll">'+L(ICSUP,'Ce qui part','Ce plan, ses pièces, ses notes et ses photos',1)+
  (c&&c.vrai?L(ICCLI,'Ce qui reste','Le client, sa demande et son propre plan. Le pré-devis déjà fait ne change pas'):'')+
  L(ICCAD,'C\'est définitif','Impossible de revenir en arrière')+'</div></div>'}
function demanderSup(id){var p=un(id);if(!p)return liste();var c=client(p.cli),nom=c?c.n:(p.nom||'Plan sans client'),ouvert=COUR===id&&!!d.getElementById('pl-frame');
 X.xopen('Supprimer ce plan ?',nom,
  nsT()?nsSup(p,c,nom):rfT()?'<div class="iv-fm"><div class="rs-t rs-b iv-nb al"><b>Ce qui part</b><small>Ce plan, ses pièces, ses notes et ses photos.</small></div>'+(c&&c.vrai?'<div class="rs-t rs-b iv-nb"><b>Ce qui reste</b><small>Le client, sa demande et son propre plan. Le pré-devis déjà fait ne change pas.</small></div>':'')+'<div class="rs-t rs-b iv-nb"><b>C\'est définitif</b><small>Impossible de revenir en arrière.</small></div></div>':
  '<div class="cl-sup-p"><div class="card cl-sup-c"><b>Ce qui part</b><p>Le plan « '+esc(nom)+' »'+(p.cree?' (créé le '+esc(quand(p.cree))+')':'')+', avec ses pièces, ses notes et ses photos.</p></div>'+
  (c&&c.vrai?'<div class="card cl-sup-c"><b>Ce qui reste</b><p>Le client, sa demande et le plan qu\'il a dessiné lui-même. Le pré-devis déjà fait ne change pas.</p></div>':'')+
  '<p class="cl-sup-def">C\'est définitif : impossible de revenir en arrière.</p></div>',
  '<button class="btn" type="button" data-plsupnon="'+(ouvert?esc(id):'')+'">Annuler</button><button class="btn'+(nsT()?' go':'')+' cl-sup-go" type="button" data-plsupok="'+esc(id)+'">'+ICSUP+'<span>Supprimer le plan</span></button>',null,true)}
function supprimer(id){var p=un(id);ecrire(lire().filter(function(x){return x.id!==id}));try{localStorage.removeItem('proclik-plan-'+id)}catch(e){}
 /* le pré-devis du client ne reprend plus ce plan au prochain « Recalculer » (seulement si c'est bien ce plan-là qui y est) */
 try{var c=p&&client(p.cli);if(c&&p.plan){var k='pc-planmod-'+c.k,m=JSON.parse(localStorage.getItem(k)||'null');if(m&&JSON.stringify(m.plan)===JSON.stringify(p.plan))localStorage.removeItem(k)}}catch(e){}
 if(COUR===id)COUR=null;liste();X.toast&&X.toast('Plan supprimé','Il n\'est plus dans Mes plans.')}

/* nouveau client : le même formulaire que l'onglet Clients, puis retour au plan */
function nouveauClient(id){if(!(X.cf&&X.cf.nouveauClient)){X.toast('Ajoutez le client dans Clients','Puis revenez choisir son nom ici.');return}
 X.cf.nouveauClient(function(k){if(k){if(X.cf.chargerVrais)X.cf.chargerVrais();setTimeout(function(){pour(id,k)},50)}else choisir(id)})}

/* 30/11 Cyril « garder ou décocher les travaux complets aussi » : la case du titre coche ou décoche toutes les lignes du travail */
d.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-plgret')||!PDC)return;var p=un(PDC.id);if(!p||p.ghl)return;var g=t.getAttribute('data-plgret'),pd=PDC.pd,L=(pd.materiaux||[]).concat(pd.main_oeuvre||[]).filter(function(l){return (l.groupe||'Autres')===g&&!l.off}).map(function(l){return l.libelle}),r=(p.ret||[]).filter(function(x){return L.indexOf(x)<0});if(!t.checked)r=r.concat(L);p.ret=r;garder(p);
 [].forEach.call(d.querySelectorAll('[data-plret]'),function(x){var lb=x.getAttribute('data-plret');if(L.indexOf(lb)<0)return;x.checked=t.checked;var row=x.closest('.pd-r');if(row){row.classList.toggle('pd-off',!t.checked);var sm=row.querySelector('small');if(sm)sm.textContent=sm.textContent.replace(/ · pas compté$/,'')+(t.checked?'':' · pas compté')}});majGr();majTot()});
function majGr(){if(!PDC)return;var p=un(PDC.id),pd=PDC.pd;if(!p)return;[].forEach.call(d.querySelectorAll('[data-plgret]'),function(x){var g=x.getAttribute('data-plgret'),L=(pd.materiaux||[]).concat(pd.main_oeuvre||[]).filter(function(l){return (l.groupe||'Autres')===g}),n=L.filter(function(l){return retenu(p,l)}).length,e=!n?'non':n===L.length?'oui':'mix',lb=x.closest('.pd-gck');x.checked=e!=='non';if(lb){lb.classList.remove('oui','non','mix');lb.classList.add(e)}})}
d.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-plret')||!PDC)return;var p=un(PDC.id);if(!p||p.ghl)return;var lb=t.getAttribute('data-plret'),r=(p.ret||[]).filter(function(x){return x!==lb});if(!t.checked)r.push(lb);p.ret=r;garder(p);
 /* même libellé sur deux lignes = les deux suivent */[].forEach.call(d.querySelectorAll('[data-plret]'),function(x){if(x.getAttribute('data-plret')!==lb)return;x.checked=t.checked;var row=x.closest('.pd-r');if(row){row.classList.toggle('pd-off',!t.checked);var sm=row.querySelector('small');if(sm)sm.textContent=sm.textContent.replace(/ · pas compté$/,'')+(t.checked?'':' · pas compté')}});majGr();majTot()});
d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-plgx],[data-ploutils],[data-plguide],[data-plsup],[data-plsupok],[data-plsupnon],[data-plnew],[data-plphoto],[data-plo],[data-plcl],[data-plcli],[data-plnc],[data-pllater],[data-pllist],[data-plcomp],[data-plcree],[data-plodem],[data-plpre],[data-pled],[data-plcrm],[data-plpdr]');if(!b)return;e.preventDefault();
 var a=function(n){return b.getAttribute(n)};
 /* 30/11 Cyril « rien ne nous dit de passer à la suite, qui est de finaliser le pré-devis » */if(b.hasAttribute('data-plpre')){var pp=un(a('data-plpre'));if(pp)chiffrer(pp);return}
 if(b.hasAttribute('data-plcree')){creerDemande(a('data-plcree'),b);return}
 if(b.hasAttribute('data-pled')){modifierL(a('data-pled'));return}
 if(b.hasAttribute('data-plcrm')){var pm=PDC&&un(PDC.id),lb=a('data-plcrm');if(pm)creerDemande(pm.id,b,function(q){try{X.xclose&&X.xclose()}catch(x){}if(window.PCV&&PCV.modifierLigne)PCV.modifierLigne(q.ghl.contact,lb)});return}
 if(b.hasAttribute('data-plpdr')){var pr=PDC&&un(PDC.id);if(pr)montrer(pr,PDC.pd);return}
 if(b.hasAttribute('data-plodem')){try{X.xclose&&X.xclose()}catch(x){}if(window.PCV&&PCV.ouvrirDemande)PCV.ouvrirDemande(a('data-plodem'));return}
 if(b.hasAttribute('data-plgx')){fermerGuide();liste();return}
 if(b.hasAttribute('data-ploutils')||b.hasAttribute('data-plguide')){var q=un(a('data-ploutils')||a('data-plguide'));if(q){q.outils=b.hasAttribute('data-ploutils');garder(q);fermerGuide();ouvrirPlan(q.id)}return}
 if(b.hasAttribute('data-plsup')){e.stopPropagation();demanderSup(a('data-plsup'));return}
 if(b.hasAttribute('data-plsupok')){supprimer(a('data-plsupok'));return}
 if(b.hasAttribute('data-plsupnon')){var r=a('data-plsupnon');if(r&&un(r))ouvrirPlan(r);else liste();return}
 if(b.hasAttribute('data-plnew'))choisir('');
 else if(b.hasAttribute('data-plphoto'))photo()
 else if(b.hasAttribute('data-plo'))ouvrirPlan(a('data-plo'));
 else if(b.hasAttribute('data-plcl')){var cc=a('data-plcl');X.xclose();if(window.PCV&&PCV.planClient)PCV.planClient(cc);}
 else if(b.hasAttribute('data-plcli'))pour(a('data-plid'),a('data-plcli'));
 else if(b.hasAttribute('data-plnc'))nouveauClient(a('data-plnc'));
 else if(b.hasAttribute('data-pllater')){pour(a('data-pllater'),null);X.toast&&X.toast('Plan gardé sans client','Il est dans Mes plans, avec la mention « Manque le client ».')}
 else if(b.hasAttribute('data-pllist'))liste();
 else if(b.hasAttribute('data-plcomp'))choisir(a('data-plcomp'));});

/* l'entrée du menu (comme les autres : barre du bas, panneau du galet, menu de côté), avec une pastille quand un plan est à compléter */
function entree(){var nav=$('nav.nav');if(!nav||$('#nb-plans'))return;var b=d.createElement('button');b.type='button';b.id='nb-plans';b.setAttribute('data-pbx','');
 b.innerHTML='<span class="ico" aria-hidden="true">'+ICO+'</span>Plans<span class="badge" hidden></span>';b.addEventListener('click',function(){liste()});nav.appendChild(b);
 majBadge();if(window.PCBarre&&PCBarre.applique)PCBarre.applique()}
function majBadge(){var g=$('#nb-plans .badge');if(!g)return;var n=lire().filter(function(p){return !p.cli}).length;g.textContent=n;g.hidden=!n}
var css=d.createElement('style');css.textContent='.pd-j .tx small{display:block;font-size:12px;font-weight:600;color:var(--n1-muted,#6A6D76)}.pd-ck{-webkit-tap-highlight-color:transparent}.pd-cbw{position:relative;flex:none;display:grid;place-items:center;width:30px;height:40px;cursor:pointer}.pd-ed{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:0;margin:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.pd-chev{font-style:normal;opacity:.45;font-size:18px;margin-left:2px}.pd-ck input{position:absolute;opacity:0;width:1px;height:1px}.pd-cb{flex:none;width:24px;height:24px;border-radius:8px;border:2px solid var(--n1-nuit,#262628);display:grid;place-items:center;transition:background .15s}.pd-ck input:checked+.pd-cb{background:var(--n1-nuit,#262628)}.pd-ck input:checked+.pd-cb::after{content:"";width:6px;height:11px;border:solid var(--n1-fond,#fff);border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.pd-ck input:disabled+.pd-cb{opacity:.45}.pd-ck input:focus-visible+.pd-cb{outline:2px solid var(--n1-laiton,#A8823F);outline-offset:2px}.pd-off .tx b,.pd-off .pd-m{text-decoration:line-through;opacity:.5}.pd-off .tx small{opacity:.6}.pd-aide{margin:-2px 0 10px}.pd-gh{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pd-gck{position:relative;display:grid;place-items:center;width:28px;height:36px;cursor:pointer}.pd-gck input{position:absolute;opacity:0;width:1px;height:1px}.pd-gck input:checked+.pd-cb{background:var(--n1-nuit,#262628)}.pd-gck.oui input:checked+.pd-cb::after{content:"";width:6px;height:11px;border:solid var(--n1-fond,#fff);border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.pd-gck.mix input:checked+.pd-cb::after{content:"";width:11px;height:2.5px;border-radius:2px;background:var(--n1-fond,#fff)}.pd-gck.non~span{opacity:.5}:root[data-theme="dark"] .pd-gck input:checked+.pd-cb{background:#E9E4D8}:root[data-theme="dark"] .pd-gck.oui input:checked+.pd-cb::after{border-color:#262628}:root[data-theme="dark"] .pd-gck.mix input:checked+.pd-cb::after{background:#262628}:root[data-theme="dark"] .pd-cb{border-color:#E9E4D8}:root[data-theme="dark"] .pd-ck input:checked+.pd-cb{background:#E9E4D8}:root[data-theme="dark"] .pd-ck input:checked+.pd-cb::after{border-color:#262628}.pd-mes{display:inline-block;margin-left:8px;font-size:13px;font-weight:700;color:var(--n1-muted,#6A6D76);letter-spacing:0;white-space:nowrap}.pd-tot{margin-bottom:10px;display:flex;align-items:baseline;justify-content:space-between;gap:12px}.pd-tot b{font-size:20px;white-space:nowrap}.pd-l{display:grid;gap:0;margin-bottom:10px}.pd-r{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px solid var(--line,rgba(14,19,34,.08))}.pd-r:last-child{border-bottom:0}.pd-r .tx{flex:1;min-width:0;display:grid}.pd-r small{color:var(--muted);font-size:12.5px}.pd-m{font-weight:800;white-space:nowrap}.pd-t{font-size:17px}.pd-av small{color:var(--n1-laiton,#A8823F)}.pd-v{display:block;color:var(--muted);padding-top:4px}.pd-cr,.pd-ok{display:grid;gap:4px;margin-top:12px}.pd-cr span,.pd-ok span{color:var(--muted);font-size:14px}.pd-ok b{color:var(--n1-ok,#2E7D4F)}.plg{position:fixed;inset:0;z-index:9997;background:var(--n1-bg,var(--bg));display:flex;flex-direction:column}.plg[hidden]{display:none!important}.plg-h{display:flex;align-items:center;gap:10px;padding:8px max(12px,env(safe-area-inset-right,0px)) 8px max(12px,env(safe-area-inset-left,0px));padding-top:calc(8px + env(safe-area-inset-top,0px))}.plg-h b{flex:1;min-width:0;text-align:center;font:800 15px var(--f,inherit);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}@media (max-width:600px){.plg-h{padding-top:calc(4px + env(safe-area-inset-top,0px));padding-bottom:2px}.plg-h .pl-out{min-height:34px;padding:0 10px}.plg-h [data-plgx] span{display:none}}.plg iframe{flex:1 1 0;min-height:0;width:100%;border:0;background:var(--n1-bg,var(--bg))}.pl-coin{display:flex;justify-content:flex-end;margin:-6px 0 6px}.pl-out{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border:0;border-radius:12px;background:var(--n1-calme,var(--card));color:inherit;font:700 13.5px var(--f,inherit);box-shadow:var(--n1-pk);cursor:pointer}.pl-out svg{width:17px;height:17px}.pl-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}.pl-2 .pl-new{margin:0;min-height:64px}.pl-ph span{display:grid;text-align:left;line-height:1.15}.pl-ph small{font-weight:600;font-size:12.5px;opacity:.8}@media (max-width:380px){.pl-2{grid-template-columns:1fr}}.pl-new{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:0 0 14px}.pl-new svg,.pl-nc svg{width:20px;height:20px}.pl-nc{display:flex;align-items:center;gap:8px;width:100%;margin:10px 0}.pl-q{display:grid;gap:6px}.pl-q span{font-weight:700;font-size:14px}.pl-q input{width:100%}.cf-li .pl-sup{flex:none;display:grid;place-items:center;width:40px;height:40px;margin-right:-4px;border-radius:50%;color:var(--muted);cursor:pointer}.cf-li .pl-sup svg{width:19px;height:19px}.cf-li .pl-sup:hover,.cf-li .pl-sup:focus-visible{color:#C2413B;background:rgba(194,65,59,.08)}.pl-supb{display:inline-flex;align-items:center;justify-content:center;gap:6px;color:#C2413B!important}.pl-supb svg{width:17px;height:17px}:root[data-theme="dark"] .pl-supb{color:#FF8A80!important}.pl-manque{display:inline-block;margin-top:3px;color:var(--n1-laiton,#A8823F)!important;font-weight:700}';
d.head.appendChild(css);
entree();
/* depuis un chantier : le plan de ce client (le sien s'il existe, sinon une copie du plan de sa demande à retoucher) */
function ouvrirPour(k,planDepart){var L=lire().filter(function(p){return p.cli===k});var p=L[0];
 if(!p){p={id:'pl'+Date.now().toString(36),cree:Date.now(),cli:k,plan:planDepart||null};var c=client(k);if(c)p.nom=c.n;garder(p)}
 else if(!p.plan&&planDepart){p.plan=planDepart;garder(p)}
 ouvrirPlan(p.id)}
/* depuis une prise de cotes (« Faire le plan », Cyril 26/11) : le plan de CE chantier, jamais un plan partagé.
   Le client est retrouvé par son nom ; sinon un plan à part, lié au relevé (seules ses menuiseries y sont proposées). */
function nrmN(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(m\.? et mme|mme|m\.|m|monsieur|madame)\s+/,'').replace(/\s+/g,' ').trim()}
function depuisCotes(rel,chantier){var n=nrmN(String(chantier||'').split(' · ')[0]),c=n&&clients().filter(function(x){return nrmN(x.n)===n})[0];
 if(c)return ouvrirPour(c.k);
 var p=lire().filter(function(x){return x.rel===rel})[0];if(!p){p={id:'pl'+Date.now().toString(36),cree:Date.now(),cli:null,rel:rel,nom:(chantier&&chantier!=='Sans chantier'?String(chantier).split(' · ')[0]:'')||'Plan sans client',plan:null};garder(p)}
 ouvrirPlan(p.id)}
/* photo d'un plan (Scanner, Mes plans) : toujours un plan NEUF rangé dans Mes plans (avant : un brouillon partagé « Nouveau relevé »
   qui gardait l'ancien plan et ses fenêtres). Le fichier déjà choisi est lu tout de suite par Cliky. */
function photo(f){var np={id:'pl'+Date.now().toString(36),cree:Date.now(),cli:null,ph:1,plan:null};garder(np);if(f)window.PC_PLAN_PHOTO=f;ouvrirPlan(np.id,f?0:1);
 if(f)setTimeout(function(){var fr=d.getElementById('pl-frame');try{if(fr&&fr.contentWindow)fr.contentWindow.postMessage({pcPlanPhoto:1},'*')}catch(e){}},700)}
function depuisDemande(nd,nom,lab,dem){var np={id:'pl'+Date.now().toString(36),cree:Date.now(),cli:null,nom:nom||'Nouveau plan',nd:nd||{},trav:lab||[],demande:dem||null,plan:null};garder(np);ouvrirPlan(np.id)}
window.PCPLANS={montrerPd:function(id,pd){var p=un(id);if(p)montrer(p,pd)},liste:liste,depuisDemande:depuisDemande,nouveau:function(){choisir('')},photo:photo,ouvrirPour:ouvrirPour,depuisCotes:depuisCotes};
})();
