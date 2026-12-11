/* Dépenses de l'Espace (demande de Cyril, 29/10) : toutes les dépenses au même endroit.
   Celles des chantiers (achats réels, factures fournisseurs rapprochées) et les frais de tous les jours (carburant, repas, outillage).
   Un seul gros bouton : « Ajouter une dépense ». Photo du ticket, ou on tape, ou on dicte.
   Espace de base : l'artisan tape ou dicte le montant. Option Cliky : le ticket photographié est lu tout seul.
   Une dépense rangée dans un chantier rejoint aussi son « Coût réel ». Démo : exemples fictifs, gardés sur l'appareil (pc-dep1).
   Retouches de Cyril (2/11) : le mois en cours en haut (flèches pour les mois précédents, total du mois en petit),
   « Ajouter une dépense » en premier, montant saisi HORS TAXES, blocs plus petits, « Tout voir » et « Comptable » en bas.
   Comptable (option) : le dossier du mois se clôture le dernier jour, toutes les dépenses et leurs photos rangées par chantier ;
   on peut ajouter un oubli, puis l'envoyer d'un appui. Un auto-entrepreneur sans comptable laisse l'option décochée. */
(function(){
"use strict";
var X=window.PCX;if(!X)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=X.esc,r2=X.r2,CH=X.CH;
var eur=function(n){var s=Math.abs(n).toFixed(2).split('.');return (n<0?'− ':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+s[1]+' €'};
var num=function(s){var n=parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'));return isFinite(n)?r2(n):0};
var fr=function(n){return n.toFixed(2).replace('.',',')};
var JM=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
var p2=function(n){return (n<10?'0':'')+n};
var isoJ=function(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
var jourDe=function(j){var d=new Date(j+'T12:00:00');return isNaN(d)?'':d.toLocaleDateString('fr-FR',{weekday:'short'})+' '+d.getDate()+'/'+p2(d.getMonth()+1)};
var jour=function(){return jourDe(isoJ(new Date()))};
var moisDe=function(j){return String(j||'').slice(0,7)};
var nomMois=function(m){var a=m.split('-');return JM[+a[1]-1].charAt(0).toUpperCase()+JM[+a[1]-1].slice(1)+' '+a[0]};
var decaler=function(m,n){var a=m.split('-'),d=new Date(+a[0],+a[1]-1+n,1);return d.getFullYear()+'-'+p2(d.getMonth()+1)};
var finMois=function(m){var a=m.split('-');return new Date(+a[0],+a[1],0)};
var MOIS=moisDe(isoJ(new Date()));

/* ---------- icônes (même trait que le menu) ---------- */
var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var IC={photo:I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
 plus:I('<path d="M12 5v14M5 12h14"/>'),
 liste:I('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
 compta:I('<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h3"/><path d="M14 17l1.5 1.5L18 16"/>'),
 chantier:I('<path d="M3 20h18M6 20V10l6-4 6 4v10"/><path d="M10 20v-5h4v5"/>'),
 eur:I('<path d="M17.5 7A6.5 6.5 0 1 0 17.5 17"/><path d="M5 10.5h8M5 13.5h8"/>'),
 coche:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
 mail:I('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>')};
/* Ce que c'est : cinq choix, pas un de plus */
/* 2/12 Cyril : icônes redessinées au trait fin et arrondi d'aujourd'hui (briques, pompe, couverts, clé, étiquette) */
var CAT={mat:['Matériaux',I('<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 4v5.3M12 9.3v5.4M9 14.7V20M15 14.7V20"/>'),20],
 carb:['Carburant',I('<path d="M4 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14"/><path d="M3 20h12M4 10h10"/><path d="M14 13h1.5a1.5 1.5 0 0 1 1.5 1.5V17a1.5 1.5 0 0 0 3 0V9.2a2 2 0 0 0-.6-1.4L17 5.5"/>'),20],
 repas:['Repas',I('<path d="M4 3v6a2.5 2.5 0 0 0 2.5 2.5v0A2.5 2.5 0 0 0 9 9V3M6.5 3v18"/><path d="M19.5 15V3a4.5 4.5 0 0 0-4.5 4.5V13a2 2 0 0 0 2 2h2.5zm0 0v6"/>'),10],
 outil:['Outillage',I('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.5 6.5a2.1 2.1 0 0 1-3-3l6.5-6.5a6 6 0 0 1 7.9-7.9z"/>'),20],
 autre:['Autre',I('<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.2"/>'),20]};
var ORD=['mat','carb','repas','outil','autre'];

/* ---------- les dépenses tapées, dictées ou photographiées (exemples fictifs) ---------- */
var DEP0=[
 {id:'d1',d:'jeu. 29/10',cat:'mat',ou:'Gedimat',ttc:23.80,tva:20,ch:null,src:'cliky',ranger:1,ph:1,lu:'Gedimat · 23,80 € TTC'},
 {id:'d2',d:'mar. 27/10',cat:'outil',ou:'Brico Dépôt, Échirolles',ttc:38.90,tva:20,ch:'lopez',src:'photo',ph:1},
 {id:'d3',d:'lun. 26/10',cat:'carb',ou:'Station du Versoud',ttc:72.40,tva:20,ch:null,src:'photo',ph:1},
 {id:'d4',d:'ven. 16/10',cat:'repas',ou:'Restaurant, Meylan',ttc:16.50,tva:10,ch:null,src:'voix'},
 {id:'d5',d:'mer. 14/10',cat:'carb',ou:'Station de Crolles',ttc:65.10,tva:20,ch:null,src:'photo',ph:1},
 {id:'d6',d:'jeu. 8/10',cat:'repas',ou:'Boulangerie, Crolles',ttc:11.20,tva:10,ch:null,src:'main'}];
var DEP=X.lsGet('pc-dep1',null)||(window.PCDEMO?PCDEMO.deep(DEP0):DEP0);
/* Chaque dépense a sa vraie date (j, AAAA-MM-JJ) : les anciennes « jeu. 29/10 » sont relues une fois */
DEP.forEach(function(x){if(x.j)return;var m=/(\d{1,2})\/(\d{1,2})/.exec(x.d||''),n=new Date(),y=n.getFullYear();if(!m){x.j=isoJ(n);return}if(+m[2]>n.getMonth()+1)y--;x.j=y+'-'+p2(+m[2])+'-'+p2(+m[1])});
function save(){X.lsSet('pc-dep1',DEP)}
window.PCDEP={liste:function(){return DEP},
 /* 1/12 : une facture fournisseur scannée dans un chantier arrive aussi ici, rattachée au chantier */
 garde:function(){save()},
 /* 3/12 : une facture rangée deux fois → sa dépense en double est retirée */
 retireDoc:function(doc){var n=DEP.length;for(var i=DEP.length-1;i>=0;i--)if(DEP[i].doc===doc)DEP.splice(i,1);if(DEP.length!==n)save()},
 ajoute:function(x){var n=new Date();x.id=x.id||'d'+Date.now().toString(36);x.j=x.j||isoJ(n);x.d=x.d||jourDe(x.j);DEP.unshift(x);save();return x}};
function dep(id){return DEP.filter(function(x){return x.id===id})[0]}
var ht=function(x){return x.ht!=null?r2(x.ht):r2(x.ttc/(1+x.tva/100))};
var lib=function(x){return x.ou||(x.cat?CAT[x.cat][0]:'Ticket à ranger')};

/* Une dépense rangée dans un chantier a sa ligne dans le « Coût réel » du chantier (montant HT), et on la retire si on la déplace */
function syncCH(x){Object.keys(CH).forEach(function(k){var c=CH[k];if(!c.reel)return;c.reel=c.reel.filter(function(r){return r[2]!==x.id})});
 if(x&&!x.del&&x.ch&&CH[x.ch]&&x.cat){CH[x.ch].reel=CH[x.ch].reel||[];CH[x.ch].reel.push([lib(x)+(x.cat==='mat'?'':' · '+CAT[x.cat][0].toLowerCase()),fr(ht(x)),x.id])}
 X.saveCH();}

/* Tout ce qui a été dépensé, quelle que soit la porte d'entrée : lignes des chantiers + dépenses ci-dessus */
function tout(){var L=[];
 Object.keys(CH).forEach(function(k){(CH[k].reel||[]).forEach(function(r,i){if(r[2])return;L.push({id:'c:'+k+':'+i,d:'',cat:'mat',ou:r[0],ht:num(r[1]),ch:k,src:'chantier'})})});
 DEP.forEach(function(x){if(!x.ranger)L.push({id:x.id,d:x.j?jourDe(x.j):x.d,j:x.j,cat:x.cat,ou:lib(x),ht:ht(x),ttc:x.ttc,ch:x.ch,src:x.src,x:x})});
 return L}
var somme=function(L){var t=0;L.forEach(function(x){t+=x.ht});return r2(t)};

/* ---------- l'écran ---------- */
function ligne(x,ici){var c=x.ch&&CH[x.ch];
 return '<button class="cf-li" type="button" data-dep="'+esc(x.id)+'"><span class="cf-av cf-doc">'+CAT[x.cat||'autre'][1]+'</span><span class="tx"><b>'+esc(x.ou)+'</b><small>'+esc([x.d||'achat du chantier',ici?'':c?c.n:'Frais généraux'].filter(Boolean).join(' · '))+'</small></span><span class="cf-m"><b>'+eur(x.ht)+'</b></span></button>'}
function duMois(L,m){return L.filter(function(x){return x.j&&moisDe(x.j)===m})}
/* 2/12 Cyril : Dépenses au style des widgets (comme Devis et Factures) : le mois sur une ligne, 3 tuiles avec leur nombre
   (Chantiers, Frais généraux, À ranger), puis une seule liste dans un bloc qui défile seul jusqu'à la barre du bas. */
var SEG='',SEGC=0;
var ICS={ch:IC.chantier,fg:I('<path d="M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9.5A1.5 1.5 0 0 1 19 20H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 7.5V6a2 2 0 0 1 2-2h10.5v3.5"/><path d="M16 13.8h1.5"/>'),rg:IC.photo};
var FLH='<i class="dvw-fl h" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></i><i class="dvw-fl b" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></i>';
function vue(){var vrai=document.documentElement.classList.contains('pcvrai'),T=tout(),L=duMois(T,MOIS),R=DEP.filter(function(x){return x.ranger}),auj=moisDe(isoJ(new Date()));
 var ch=L.filter(function(x){return x.ch}),fg=L.filter(function(x){return !x.ch});
 if(vrai)R=R.filter(function(x){return !/^d[1-6]$/.test(x.id)});
 /* tant que l'artisan n'a pas choisi : ce qui est à ranger d'abord, sinon les chantiers */
 if(!SEGC)SEG=R.length?'rg':ch.length?'ch':'fg';
 var gt=function(t,d){return '<div class="fvw-gt"><b>'+t+'</b><span>'+d+'</span></div>'};
 var h=(vrai?'<div class="vexemple"><b>Exemple</b> : vos vraies dépenses s\'afficheront ici dès le branchement. Vous pouvez déjà essayer, rien n\'est envoyé.</div>':'')+

  '<div class="grid2"><div class="col">'+
  '<button class="btn go cf-go" type="button" data-depadd><span class="lab"><span class="ic">'+IC.photo+'</span><span>Ajouter une dépense</span></span></button>'+
  '</div><div class="col">'+
  '<div class="dp-mois dpw-mois"><button type="button" class="dp-fl" data-depmois="-1" aria-label="Mois précédent">‹</button><div class="dp-mt"><b>'+nomMois(MOIS)+'</b><small>'+(L.length?eur(somme(L))+' HT · '+L.length+' dépense'+(L.length>1?'s':''):'aucune dépense')+'</small></div><button type="button" class="dp-fl" data-depmois="1" aria-label="Mois suivant"'+(MOIS>=auj?' disabled':'')+'>›</button></div>'+
  '<div class="dvw-f" role="tablist" aria-label="Dépenses">'+[['ch','Chantiers',ch.length,somme(ch)],['fg','Frais',fg.length,somme(fg)],['rg','À ranger',R.length,null]].map(function(z){
   return '<button type="button" class="dvw-t" role="tab" data-depseg="'+z[0]+'" aria-selected="'+(SEG===z[0])+'"><span class="dvw-h"><span class="dvw-i">'+ICS[z[0]]+'</span><span class="dvw-n">'+z[2]+'</span></span><b>'+z[1]+'</b>'+(z[3]!=null?'<span class="dvw-m">'+eur(z[3])+' HT</span>':'<span class="dvw-m">'+(z[2]?'sans chantier':'tout est rangé')+'</span>')+'</button>'}).join('')+'</div>';
 var li='';
 if(SEG==='rg')li=R.map(function(x){var nm=String(x.lu||'').split(' · ')[0]||x.ou||'Ticket photographié',mt=x.ttc?ht(x):0; /* 11/12 nouveau style : le magasin en titre, le montant HT à droite comme les autres lignes ; le point rouge sur l'icône dit « à ranger » */
  return '<button class="cf-li" type="button" data-depadd="'+x.id+'"><span class="cf-av cf-doc">'+IC.photo+'</span><span class="tx"><b>'+esc(nm)+'</b><small>'+esc(x.j?jourDe(x.j):x.d)+(x.src==='cliky'?' · lu par Cliky':'')+'</small></span><span class="cf-m">'+(mt?'<b>'+eur(mt)+'</b>':'')+'<span class="pill todo dp-cache">À ranger</span></span></button>'}).join('');
 else if(SEG==='ch')li=Object.keys(CH).filter(function(k){return ch.some(function(x){return x.ch===k})}).map(function(k){var c=CH[k],G=ch.filter(function(x){return x.ch===k}),tot=somme(T.filter(function(x){return x.ch===k})),p=c.prev||0,pc=p?Math.min(100,Math.round(tot/p*100)):0;
   return '<div class="fvw-gt"><b>'+esc(c.n)+'</b><span>'+eur(somme(G))+' HT</span></div>'+(p?'<span class="dp-bar dpw-bar'+(tot>p?' trop':'')+'" title="'+pc+' % du prévu"><i style="width:'+pc+'%"></i></span>':'')+G.map(function(x){return ligne(x,1)}).join('')}).join('');
 else li=ORD.map(function(k){return [k,fg.filter(function(x){return (x.cat||'autre')===k})]}).filter(function(z){return z[1].length}).map(function(z){return gt(CAT[z[0]][0],eur(somme(z[1]))+' HT')+z[1].map(function(x){return ligne(x,1)}).join('')}).join('');
 if(!li)li='<div class="dpw-rien"><b>'+(SEG==='rg'?'Tout est rangé':'Rien en '+JM[+MOIS.split('-')[1]-1]+' pour l\'instant')+'</b><span>'+(SEG==='rg'?'Les tickets sans chantier arrivent ici.':MOIS===auj?'Touchez l\'appareil photo pour le premier ticket du mois.':'Aucune dépense ce mois-là.')+'</span></div>';
 h+='<div class="dvw-lw"><div class="card lst cf-l dvw-l">'+li+'</div>'+FLH+'</div>'+
  '<button type="button" class="dp-bas dpw-cpt'+(CPT.on&&!CPT.env[MOIS]&&MOIS<auj&&L.length?' dp-af':'')+'" data-depcompta><span class="dpw-ci">'+IC.compta+'</span><span class="dpw-ct"><b>Pour le comptable</b><small>'+(CPT.on?'Dossier de '+JM[+MOIS.split('-')[1]-1]+' · '+(CPT.env[MOIS]?'envoyé':MOIS<auj?(L.length?'prêt à envoyer':'rien à envoyer'):'se prépare tout seul'):'Option à cocher si vous en avez un')+'</small></span><svg class="dpw-cc" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>'+
  '<span class="exemple">Exemples de démonstration · montants fictifs</span></div></div>';
 var v=$('#v-depenses');if(!v)return;var c2=v.querySelector(':scope>.cf');if(!c2){c2=document.createElement('div');c2.className='cf';v.appendChild(c2)}c2.innerHTML=h;
 var b=$('#badge-d');if(b){b.textContent=R.length;b.hidden=!R.length}
 listeFixe();setTimeout(listeFixe,30)}
/* La liste descend jusqu'à la barre du bas et défile seule (flèche et fondu quand il y a la suite) */
function listeFixe(){var l=[].filter.call(document.querySelectorAll('#v-depenses .dvw-l'),function(x){return x.offsetParent})[0];if(!l)return;l.style.maxHeight=l.style.minHeight='';var w=l.parentNode;
 var fl=function(){w.classList.toggle('peut-h',l.scrollTop>4);w.classList.toggle('peut-b',l.scrollTop+l.clientHeight<l.scrollHeight-4)};
 if(!l._fl){l._fl=1;l.addEventListener('scroll',fl,{passive:true})}
 var bb=document.getElementById('f2b'),r=bb&&bb.getBoundingClientRect(),bas=r&&r.height>0&&r.top>100?r.top:innerHeight,v=$('#v-depenses'),
  sous=[].reduce.call(v.querySelectorAll('.dp-bas,.exemple'),function(t,e){return t+(e.offsetParent?e.offsetHeight+10:0)},0),
  hh=Math.floor(bas-l.getBoundingClientRect().top-12-sous);
 if(hh>120){l.style.maxHeight=l.style.minHeight=hh+'px';var tr=document.documentElement.scrollHeight-innerHeight;if(tr>0&&hh-tr>120)l.style.maxHeight=l.style.minHeight=(hh-tr)+'px'}fl()}
window.PCDPF=listeFixe;
addEventListener('resize',function(){listeFixe()});
if(window.ResizeObserver)setTimeout(function(){var v=$('#v-depenses');if(v)new ResizeObserver(function(){requestAnimationFrame(listeFixe)}).observe(v)},0);

/* ---------- le dossier du comptable (option) ---------- */
var CPT=X.lsGet('pc-compta1',null)||{on:false,mail:'',env:{}};
function saveC(){X.lsSet('pc-compta1',CPT)}
function comptable(){var auj=moisDe(isoJ(new Date()));
 /* 8/12 Cyril : en tuiles ; l'explication tient en une phrase dans le bloc noir */
 /* 11/12 nouveau style : une ligne avec un interrupteur, une ligne pour l'e-mail (mêmes id) */
 if(!CPT.on&&rfT()&&nsT()){X.xopen('Pour votre comptable','Une option, à cocher si vous en avez un',
  '<div class="dpx dpf"><p class="dpf-p">Le dernier jour du mois, le dossier de vos dépenses (photos des tickets, factures) se prépare tout seul, rangé par chantier. Sans comptable ? Laissez décoché.</p><div class="dpg">'+
  '<label class="dpr dpf-r dpf-2l"><span class="dpr-i">'+IC.compta+'</span><span class="dpr-t"><b>Préparer le dossier chaque mois</b></span><input type="checkbox" id="cp-on" class="dpf-sw"></label>'+
  '<label class="dpr dpf-r"><span class="dpr-i">'+IC.mail+'</span><span class="dpr-t"><b>E-mail</b></span><input id="cp-m" type="email" inputmode="email" autocomplete="off" placeholder="comptable@exemple.fr" value="'+esc(CPT.mail)+'"></label></div></div>',
  '<button class="btn" data-xclose>Plus tard</button><button class="btn go" data-cpok>Enregistrer</button>',null,$('#xsheet').classList.contains('on'));return}
 if(!CPT.on&&rfT()){X.xopen('Pour votre comptable','Une option, à cocher si vous en avez un',
  '<div class="iv-fm dp-cfm dpx"><p>Le dernier jour du mois, le dossier de vos dépenses (photos des tickets, factures) se prépare tout seul, rangé par chantier.</p>'+
  '<label class="rs-t rs-b dp-tg"><input type="checkbox" id="cp-on"><span class="rs-i">'+IC.compta+'</span><b>Préparer le dossier chaque mois</b><small>Sans comptable ? Laissez décoché</small></label>'+
  '<label class="rs-t iv-in"><small>E-mail de votre comptable</small><input id="cp-m" type="email" inputmode="email" autocomplete="off" placeholder="comptable@exemple.fr" value="'+esc(CPT.mail)+'"></label></div>',
  '<button class="btn" data-xclose>Plus tard</button><button class="btn go" data-cpok>Enregistrer</button>',null,$('#xsheet').classList.contains('on'));return}
 if(!CPT.on){X.xopen('Pour votre comptable','Une option, à cocher si vous en avez un',
  '<div class="card dp-cpt"><p>Le dernier jour du mois, ProClik prépare tout seul le <b>dossier de vos dépenses</b> : toutes les dépenses du mois, avec les photos des tickets et les factures en PDF, <b>rangées par chantier</b> (même si le chantier n\'est pas fini).</p><p>Vous vérifiez, vous ajoutez un oubli si besoin, puis vous l\'envoyez d\'un appui.</p></div>'+
  '<div class="cf-form"><label class="dp-chk"><input type="checkbox" id="cp-on"> <span>Préparer le dossier du comptable chaque mois</span></label>'+
  '<label>Adresse e-mail de votre comptable<input id="cp-m" type="email" inputmode="email" autocomplete="off" placeholder="comptable@exemple.fr" value="'+esc(CPT.mail)+'"></label></div>'+
  '<p class="hint">Auto-entrepreneur sans comptable ? Laissez décoché : vos dépenses restent rangées ici, mois par mois.</p>',
  '<button class="btn" data-xclose>Plus tard</button><button class="btn go" data-cpok>Enregistrer</button>',null,$('#xsheet').classList.contains('on'));return}
 var T=tout(),M=[];for(var i=0;i<6;i++){var m=decaler(auj,-i);if(i===0||duMois(T,m).length)M.push(m)}
 if(rfT()){var TM=M.map(function(m){var L=duMois(T,m),f=finMois(m),en=m===auj;return '<button type="button" class="rs-t rs-b" data-cpm="'+m+'"><span class="rs-i">'+(CPT.env[m]?IC.coche:IC.compta)+'</span><b>'+nomMois(m)+'</b><small>'+L.length+' dépense'+(L.length>1?'s':'')+' · '+eur(somme(L))+' HT</small><span class="iv-d"><em'+(CPT.env[m]?' class="ok"':en?'':' class="al"')+'>'+(CPT.env[m]?'Envoyé':en?'Clôture le '+f.getDate()+'/'+p2(f.getMonth()+1):'Prêt à envoyer')+'</em></span></button>'});
  TM.push('<button type="button" class="rs-t rs-b" data-cpreg><span class="rs-i">'+IC.mail+'</span><b>Réglages</b><small>'+esc(CPT.mail||'Adresse du comptable')+'</small></button>');
  X.xopen('Pour votre comptable','Envoyé à '+(CPT.mail||'votre comptable'),'<p>Le dossier du mois se clôture tout seul le dernier jour au soir, puis attend votre appui pour partir.</p>'+grp(TM,Math.min(TM.length,6)),'<button class="btn go" data-xclose>Fermer</button>',null,$('#xsheet').classList.contains('on'));return}
 X.xopen('Pour votre comptable','Envoyé à '+(CPT.mail||'votre comptable'),
  '<div class="card lst cf-l">'+M.map(function(m){var L=duMois(T,m),f=finMois(m),en=m===auj;
   return '<button class="cf-li" type="button" data-cpm="'+m+'"><span class="cf-av cf-doc">'+IC.compta+'</span><span class="tx"><b>'+nomMois(m)+'</b><small>'+L.length+' dépense'+(L.length>1?'s':'')+' · '+eur(somme(L))+' HT</small></span><span class="cf-m"><span class="pill '+(CPT.env[m]?'ok':en?'grey':'todo')+'">'+(CPT.env[m]?'Envoyé':en?'Clôture le '+f.getDate()+'/'+p2(f.getMonth()+1):'Prêt à envoyer')+'</span></span></button>'}).join('')+'</div>'+
  '<p class="hint">Le dossier du mois se clôture tout seul le dernier jour au soir. Il attend votre appui pour partir.</p>',
  '<button class="btn" data-cpreg>Réglages</button><button class="btn go" data-xclose>Fermer</button>',null,$('#xsheet').classList.contains('on'));}
var ARMEC='';
function dossier(m){var L=duMois(tout(),m),auj=moisDe(isoJ(new Date())),en=m===auj,f=finMois(m);
 var G={};L.forEach(function(x){var k=x.ch||'';(G[k]=G[k]||[]).push(x)});var K=Object.keys(G).sort(function(a,b){return (a?0:1)-(b?0:1)});
 var ttc=0;L.forEach(function(x){ttc+=x.x?x.x.ttc:x.ht});
 var h='<div class="card dp-tot3"><div><small>Hors taxes</small><b>'+eur(somme(L))+'</b></div><div><small>TVA</small><span>'+eur(r2(ttc-somme(L)))+'</span></div><div><small>TTC</small><span>'+eur(r2(ttc))+'</span></div></div>'+
  (K.length?K.map(function(k){var c=k&&CH[k];return '<div class="xsec"><h3>'+(c?esc(c.n):'Frais généraux')+' <small>'+eur(somme(G[k]))+' HT</small></h3><div class="card lst cf-l dp-c">'+G[k].map(function(x){return ligne(x,1).replace('</b></span></button>','</b><small class="dp-pj">'+(x.x&&x.x.ph?'📷 photo':x.src==='chantier'?'facture du chantier':'sans photo')+'</small></span></button>')}).join('')+'</div></div>'}).join(''):'<p class="hint">Aucune dépense ce mois-là.</p>')+
  '<button type="button" class="btn dv-add" data-depadd="mois:'+m+'">'+IC.plus+'Ajouter un oubli dans '+JM[+m.split('-')[1]-1]+'</button>'+
  (CPT.env[m]?'<p class="hint">Envoyé le '+esc(CPT.env[m])+' à '+esc(CPT.mail)+'. Un oubli ajouté depuis partira dans le prochain envoi.</p>':en?'<p class="hint">Ce dossier se clôture tout seul le '+f.getDate()+'/'+p2(f.getMonth()+1)+' au soir. Ensuite, un appui suffit pour l\'envoyer.</p>':'');
 var arm=ARMEC===m;
 /* 8/12 Cyril : en tuiles : le total dans le bloc noir, une tuile par chantier (et frais généraux), une pour ajouter un oubli */
 if(rfT()){var TG=K.map(function(k){var c=k&&CH[k],G2=G[k],sp=G2.filter(function(x){return !(x.x&&x.x.ph)&&x.src!=='chantier'}).length;return '<button type="button" class="rs-t rs-b" data-cpg="'+m+'|'+esc(k)+'"><span class="rs-i">'+(c?IC.chantier:ICS.fg)+'</span><b>'+esc(c?c.n:'Frais généraux')+'</b><small>'+G2.length+' dépense'+(G2.length>1?'s':'')+' · '+eur(somme(G2))+' HT</small>'+(sp?'<span class="iv-d"><em class="al">'+sp+' sans photo</em></span>':'')+'</button>'});
  TG.push('<button type="button" class="rs-t rs-b" data-depadd="mois:'+m+'"><span class="rs-i">'+IC.plus+'</span><b>Ajouter un oubli</b><small>Dans '+JM[+m.split('-')[1]-1]+'</small></button>');
  h='<div class="rf-xhd" hidden data-k="'+esc(nomMois(m))+'" data-n="'+esc(eur(somme(L)))+'" data-u="HT" data-s="'+esc(eur(r2(ttc))+' TTC · '+(CPT.env[m]?'envoyé le '+CPT.env[m]:en?'se clôture le '+f.getDate()+'/'+p2(f.getMonth()+1)+' au soir':'prêt à envoyer'))+'"></div>'+
   grp(TG,Math.min(TG.length,6))}
 X.xopen('Dossier de '+nomMois(m).toLowerCase(),L.length+' dépense'+(L.length>1?'s':'')+' · rangées par chantier',h,
  en||CPT.env[m]?'<button class="btn go" data-xback2>Retour</button>':'<button class="btn" '+(arm?'data-cpann>Annuler':'data-xback2>Retour')+'</button><button class="btn go'+(arm?' dv-arm':'')+'" data-cpsend="'+m+'">'+(arm?'Oui, envoyer à '+esc(CPT.mail||'mon comptable'):'Envoyer au comptable')+'</button>',null,true);}


/* le dossier du mois en PDF : en-tête, totaux, une partie par chantier (et frais généraux), puis les photos des tickets */
function dossierPdf(J,m,E){var L=duMois(tout(),m),G={};L.forEach(function(x){var k=x.ch||'';(G[k]=G[k]||[]).push(x)});var K=Object.keys(G).sort(function(a,b){return (a?0:1)-(b?0:1)}),ttc=0;L.forEach(function(x){ttc+=x.x?x.x.ttc:x.ht});
 var doc=PCPDF.page(J),W=595.28,M=40,CW=W-2*M,y=56,e=function(v){return eur(v).replace(/ | /g,' ')};
 doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(E.n,M,y);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(120);var co=[E.adr,E.siret?'SIRET '+E.siret:''].filter(Boolean).join(' · ');if(co)doc.text(co,M,y+14);
 doc.setTextColor(24);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('DÉPENSES',W-M,y,{align:'right'});doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(nomMois(m),W-M,y+14,{align:'right'});
 y+=44;doc.setFillColor(242,242,242);doc.roundedRect(M,y,CW,56,10,10,'F');[['HORS TAXES',e(somme(L))],['TVA',e(r2(ttc-somme(L)))],['TTC',e(r2(ttc))]].forEach(function(t,i){var x=M+16+i*CW/3;doc.setFontSize(8.5);doc.setTextColor(140);doc.text(t[0],x,y+20);doc.setFontSize(13);doc.setTextColor(24);doc.setFont('helvetica',i?'normal':'bold');doc.text(t[1],x,y+40);doc.setFont('helvetica','normal')});
 y+=80;var P=[];
 K.forEach(function(k){var c=k&&CH[k];if(y>720){doc.addPage();y=56}doc.setFont('helvetica','bold');doc.setFontSize(11);doc.text(c?c.n:'Frais généraux',M,y);doc.setFont('helvetica','normal');doc.text(e(somme(G[k]))+' HT',W-M,y,{align:'right'});y+=8;doc.setDrawColor(225);doc.line(M,y,W-M,y);y+=15;doc.setFontSize(9.5);
  G[k].forEach(function(x){if(y>780){doc.addPage();y=56}var im=x.x&&x.x.img;if(im)P.push([x,im]);doc.setTextColor(24);doc.text(doc.splitTextToSize(String(x.ou||''),CW*0.5)[0]||'',M,y);doc.setTextColor(120);doc.text((x.d||'achat du chantier')+(im?' · photo p. '+(P.length+1):x.x&&x.x.ph?' · photo':''),M+CW*0.52,y);doc.setTextColor(24);doc.text(e(x.ht)+' HT',W-M,y,{align:'right'});y+=16});y+=14});
 if(!L.length){doc.setFontSize(10);doc.text('Aucune dépense ce mois-là.',M,y)}
 /* photos : une par page (les photos gardées à part sont redemandées ; sans internet, celles-là sont seulement citées) */
 return Promise.all(P.map(function(p){var u=p[1];if(/^data:image/.test(u))return Promise.resolve(u);return fetch(u).then(function(r){return r.blob()}).then(function(b){return new Promise(function(ok){var f=new FileReader();f.onload=function(){ok(String(f.result))};f.onerror=function(){ok(null)};f.readAsDataURL(b)})}).catch(function(){return null})})).then(function(I){
  I.forEach(function(u,i){if(!u)return;var x=P[i][0];doc.addPage();doc.setFontSize(10);doc.setTextColor(24);doc.text('Photo '+(i+1)+' · '+(x.ou||'')+' · '+(x.d||'')+' · '+e(x.ht)+' HT',M,48);
   try{var pr=doc.getImageProperties(u),w=CW,h=w*pr.height/pr.width;if(h>740){h=740;w=h*pr.width/pr.height}doc.addImage(u,/png/.test(u.slice(0,20))?'PNG':'JPEG',M,62,w,h)}catch(er){doc.text('Photo illisible',M,80)}});
  return {blob:doc.output('blob')}})}
/* 11/12 Cyril (« pas sûr que ce soit le bon style avec le reste ») : dans le nouveau style, les fenêtres de Dépenses montrent des LIGNES
   comme la liste de la page (rangées blanches groupées, icône carrée noire, état à droite, point rouge = à faire), plus des grandes tuiles.
   Les tuiles sont relues telles quelles : mêmes boutons, mêmes data-*, donc mêmes branchements. Ancien style : tuiles inchangées. */
function nsT(){return document.documentElement.classList.contains('ns')}
function grp(A,n){if(!nsT())return '<div class="iv-f iv-seul dpx"><div class="iv-p rs-q n'+n+'">'+A.join('')+'</div></div>';
 var t=document.createElement('template');t.innerHTML=A.join('');
 var R=[].map.call(t.content.querySelectorAll('.rs-t'),function(e){var bt=e.tagName==='BUTTON',at=[].map.call(e.attributes,function(z){return /^(class|type)$/.test(z.name)?'':' '+z.name+'="'+esc(z.value)+'"'}).join(''),
   ic=e.querySelector('.rs-i'),b=e.querySelector(':scope>b'),sm=e.querySelector(':scope>small'),em=e.querySelector('.iv-d em'),al=em&&em.classList.contains('al');
   return '<'+(bt?'button type="button"':'div')+' class="dpr'+(al?' al':'')+'"'+at+'><span class="dpr-i">'+(ic?ic.innerHTML:'')+'</span><span class="dpr-t"><b>'+(b?b.innerHTML:'')+'</b>'+(sm?'<small>'+sm.innerHTML+'</small>':'')+'</span>'+(em?'<em>'+em.innerHTML+'</em>':'')+(bt?'<svg class="dpr-c" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>':'')+'</'+(bt?'button':'div')+'>'});
 return '<div class="dpx dpl"><div class="dpg">'+R.join('')+'</div></div>'}
/* Pas de défilement : si les lignes ne tiennent pas au-dessus de la barre de la fenêtre, pages ‹ 1 / 2 › comme sur l'Accueil */
function dplFit(){var g=document.querySelector('#xsheet.on .dpl .dpg');if(!g||g._fit===g.childElementCount+':'+innerHeight)return;
 var R=[].slice.call(g.querySelectorAll(':scope>.dpr'));R.forEach(function(r){r.hidden=false});var pg=g.parentNode.querySelector('.ns-pg');if(pg)pg.remove();
 var ft=document.querySelector('#xsheet.on .sheet-foot:not([hidden])'),bas=ft&&ft.getBoundingClientRect().height?ft.getBoundingClientRect().top:innerHeight,haut=g.getBoundingClientRect().top,rh=R.length?R[0].getBoundingClientRect().height:58;
 var tot=g.getBoundingClientRect().height,n=R.length;if(haut+tot>bas-6){n=Math.max(2,Math.floor((bas-haut-8-48)/rh));var P=Math.ceil(R.length/n),k=0;
  var vois=function(){R.forEach(function(r,i){r.hidden=Math.floor(i/n)!==k});d.querySelector('span').textContent=(k+1)+' / '+P;d.children[0].disabled=k===0;d.children[2].disabled=k===P-1};
  var d=document.createElement('div');d.className='ns-pg dpl-pg';d.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';
  d.children[0].onclick=function(){if(k>0){k--;vois()}};d.children[2].onclick=function(){if(k<P-1){k++;vois()}};g.parentNode.appendChild(d);vois()}
 g._fit=g.childElementCount+':'+innerHeight}
if(window.MutationObserver)setTimeout(function(){var xi=document.getElementById('x-in');if(xi)new MutationObserver(function(){requestAnimationFrame(function(){requestAnimationFrame(dplFit)})}).observe(xi,{childList:true})},0);
addEventListener('resize',function(){setTimeout(dplFit,60)});
function rfT(){var r=document.documentElement;return r.classList.contains('rf')&&r.classList.contains('rfpg-on')}
function tu(at,ic,b,sm){var t=at?'button':'div';return '<'+t+(at?' type="button" ':' ')+'class="rs-t rs-b'+(at?'':' iv-nb')+'" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</'+t+'>'}
/* Une liste dans le panneau : un chantier, une catégorie, ou tout */
function liste(titre,sous,L,foot,ici){L=L.slice();
 X.xopen(titre,sous,(L.length?'<div class="card cf-ou"><small>Total HT</small><b>'+eur(somme(L))+'</b></div><div class="card lst cf-l">'+L.map(function(x){return ligne(x,ici)}).join('')+'</div>':'<p class="hint">Rien pour l\'instant.</p>'),foot||'<button class="btn" data-xclose>Fermer</button><button class="btn go" data-depadd>Ajouter</button>',null,$('#xsheet').classList.contains('on'));}

/* Fiche d'une dépense */
function fiche(id){var x=tout().filter(function(z){return z.id===id})[0];if(!x)return;var d=x.x,c=x.ch&&CH[x.ch];
 /* 8/12 Cyril : toutes les fenêtres en tuiles (bloc noir = le montant ; tuiles à peu près carrées, seulement l'essentiel) */
 if(rfT()){var SRC={chantier:'depuis la fiche du chantier',photo:'en photo',cliky:'en photo, lue par Cliky',voix:'à la voix',main:'à la main'},tv=d?String(d.tva).replace('.',','):'';
  var T=[];
  if(d)T.push(tu('',IC.eur,eur(d.ttc)+' TTC','dont TVA '+tv+' % : '+eur(r2(d.ttc-x.ht))));
  T.push(tu('',CAT[x.cat||'autre'][1],CAT[x.cat||'autre'][0],'Ce que c\'est'));
  T.push(c?tu('data-depvoirch="'+x.ch+'"',IC.chantier,c.n,d?'Voir le chantier':'Coût réel · se modifie là-bas'):tu('',ICS.fg,'Frais généraux','Hors chantier'));
  if(d)T.push(d.img?'<div class="rs-t rs-b dp-tk"><span class="rs-i"><img alt="Photo du ticket" src="'+d.img+'"></span><b>Ticket en photo</b><small>Ajoutée '+SRC[x.src]+'</small></div>':tu('data-depadd="'+d.id+'"',IC.photo,d.ph?'Ticket en photo':'Pas de photo',d.ph?'Ajoutée '+SRC[x.src]:'Ajoutée '+SRC[x.src]+' · ajouter la photo'));
  X.xopen(x.ou,eur(x.ht)+' HT'+(x.d?' · '+x.d:''),'<div class="rf-xhd" hidden data-k="'+esc(CAT[x.cat||'autre'][0])+'" data-n="'+esc(eur(x.ht))+'" data-u="HT" data-s="'+esc([x.d,c?c.n:'Frais généraux'].filter(Boolean).join(' · '))+'"></div>'+grp(T,T.length),
   (d?'<button class="btn" data-depsup="'+d.id+'">Supprimer</button><button class="btn go" data-depadd="'+d.id+'">Modifier</button>':'<button class="btn go" data-xclose>Fermer</button>'),null,$('#xsheet').classList.contains('on'));return}
 var h=(d&&d.ph?'<div class="dp-ph'+(d.img?'':' vide')+'">'+(d.img?'<img alt="Photo du ticket" src="'+d.img+'">':IC.photo+'<span>Photo du ticket</span>')+'</div>':'')+
  '<div class="card"><div class="kv"><span>Hors taxes</span><b>'+eur(x.ht)+'</b>'+(d?'<span>TVA '+String(d.tva).replace('.',',')+' %</span><b>'+eur(r2(d.ttc-x.ht))+'</b><span>Payé TTC</span><b>'+eur(d.ttc)+'</b>':'')+
  '<span>C\'est</span><b>'+CAT[x.cat||'autre'][0]+'</b><span>Pour</span><b>'+esc(c?c.n:'Frais généraux')+'</b>'+(x.d?'<span>Date</span><b>'+esc(x.d)+'</b>':'')+
  '<span>Ajoutée</span><b>'+({chantier:'depuis la fiche du chantier',photo:'en photo',cliky:'en photo, lue par Cliky',voix:'à la voix',main:'à la main'})[x.src]+'</b></div></div>'+
  (d?'<p class="hint">Gardée avec ses justificatifs pour votre comptable. La TVA récupérable se règle avec lui.</p>':'<p class="hint">Cette dépense vient du coût réel du chantier : elle se modifie depuis sa fiche.</p>');
 X.xopen(x.ou,eur(x.ht)+' HT'+(x.d?' · '+x.d:''),h,(d?'<button class="btn" data-depsup="'+d.id+'">Supprimer</button><button class="btn go" data-depadd="'+d.id+'">Modifier</button>':'<button class="btn" data-xclose>Fermer</button>'+(c?'<button class="btn go" data-depvoirch="'+x.ch+'">Voir le chantier</button>':'')),null,$('#xsheet').classList.contains('on'));}

/* ---------- ajouter (ou ranger, ou modifier) une dépense ---------- */
var F={};
function form(id){var pre=/^ch:/.test(id||'')?id.slice(3):null,mo=/^mois:/.test(id||'')?id.slice(5):null,cm=/^chm:([^:]*):(\d{4}-\d\d)$/.exec(id||'');if(cm){pre=cm[1]||null;mo=cm[2]}if(pre||mo||cm)id=null;var x=id&&dep(id);
 var jd=x&&x.j?x.j:mo?(mo===moisDe(isoJ(new Date()))?isoJ(new Date()):isoJ(finMois(mo))):isoJ(new Date());F={id:id||null,cat:x&&x.cat||null,tva:x?x.tva:20,img:x&&x.img||null,ph:x&&x.ph||0,src:x?x.src:'main'};
 var K=Object.keys(CH).filter(function(k){return CH[k].st!=='done'}).concat(Object.keys(CH).filter(function(k){return CH[k].st==='done'}));
 /* 8/12 Cyril : toutes les fenêtres en tuiles, rien ne défile (SE compris) : la photo et le montant côte à côte, les 5 « C'est… », puis Chantier / Date / Où / TVA en tuiles (mêmes id, mêmes branchements) */
 var h2=rfT()?'<div class="iv-fm dp-fm dpx">'+
  '<div class="iv-2 iv-22"><label class="rs-t rs-b dp-ph2" id="dp-photo"><input type="file" accept="image/*" capture="environment" id="dp-file" hidden><span class="rs-i">'+(F.img?'<img alt="" src="'+F.img+'">':IC.photo)+'</span><b>'+(F.img||F.ph?'Ticket en photo':'Photo du ticket')+'</b><small>'+esc(x&&x.ranger&&x.lu?'Lu par Cliky':F.img||F.ph?'touchez pour la refaire':'ticket, facture, reçu')+'</small></label>'+
  '<label class="rs-t iv-in dp-mt2"><small>Montant hors taxes</small><span class="dp-mm2"><input id="dp-m" inputmode="decimal" placeholder="0,00" autocomplete="off" aria-label="Montant hors taxes" value="'+(x&&x.ttc?fr(ht(x)):'')+'"><i>€ HT</i></span><small id="dp-ttc"></small></label></div>'+
  '<div class="dp-cats dp-cats2" role="group" aria-label="C\'est…">'+ORD.map(function(k){return '<button type="button" class="rs-t" data-dpcat="'+k+'" aria-pressed="'+(F.cat===k)+'">'+CAT[k][1]+'<span>'+CAT[k][0]+'</span></button>'}).join('')+'</div>'+
  '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Chantier</small><select id="dp-ch"><option value="">Aucun (frais généraux)</option>'+K.map(function(k){return '<option value="'+k+'"'+((x?x.ch:pre)===k?' selected':'')+'>'+esc(CH[k].n)+(CH[k].st==='done'?' (terminé)':'')+'</option>'}).join('')+'</select></label>'+
  '<label class="rs-t iv-in"><small>Date</small><input id="dp-j" type="date" value="'+jd+'" max="'+isoJ(new Date())+'"></label></div>'+
  '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Où</small><input id="dp-ou" autocomplete="off" placeholder="facultatif" value="'+esc(x&&x.ou||'')+'"></label>'+
  '<label class="rs-t iv-in"><small>TVA</small><select id="dp-tvs">'+[0,5.5,10,20].map(function(t){return '<option value="'+t+'"'+(t===F.tva?' selected':'')+'>'+String(t).replace('.',',')+' %</option>'}).join('')+'</select></label></div></div>':null;
 /* 11/12 Cyril (« Ajouter une dépense, c'est le mieux avec le nouveau style ? ») : comme le reste du nouveau style :
    le montant en grand dans la carte blanche avec la photo du ticket, les 5 « C'est… » en une rangée, puis un groupe de lignes
    Chantier / Date / Où / TVA avec la valeur à droite (façon Réglages). Mêmes id, mêmes branchements. */
 if(h2&&nsT()){var opt=function(){return '<option value="">Frais généraux</option>'+K.map(function(k){return '<option value="'+k+'"'+((x?x.ch:pre)===k?' selected':'')+'>'+esc(CH[k].n)+(CH[k].st==='done'?' (terminé)':'')+'</option>'}).join('')};
  h2='<div class="dpx dpf">'+
   '<div class="dpf-top"><label class="dpf-m"><small>Montant hors taxes</small><span class="dpf-mm"><input id="dp-m" inputmode="decimal" placeholder="0,00" autocomplete="off" aria-label="Montant hors taxes" value="'+(x&&x.ttc?fr(ht(x)):'')+'"><i>€ HT</i></span><small id="dp-ttc"></small></label>'+
   '<label class="rs-t dpf-ph" id="dp-photo"><input type="file" accept="image/*" capture="environment" id="dp-file" hidden><span class="rs-i">'+(F.img?'<img alt="" src="'+F.img+'">':IC.photo)+'</span><b>'+(F.img||F.ph?'Ticket':'Photo')+'</b><small>'+esc(x&&x.ranger&&x.lu?'Lu par Cliky':F.img||F.ph?'la refaire':'du ticket')+'</small></label></div>'+
   '<div class="dpf-cats" role="group" aria-label="C\'est…">'+ORD.map(function(k){return '<button type="button" class="dpf-c" data-dpcat="'+k+'" aria-pressed="'+(F.cat===k)+'">'+CAT[k][1]+'<span>'+CAT[k][0]+'</span></button>'}).join('')+'</div>'+
   '<div class="dpg">'+
    '<label class="dpr dpf-r"><span class="dpr-i">'+IC.chantier+'</span><span class="dpr-t"><b>Chantier</b></span><select id="dp-ch">'+opt()+'</select></label>'+
    '<label class="dpr dpf-r"><span class="dpr-i">'+I('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>')+'</span><span class="dpr-t"><b>Date</b></span><input id="dp-j" type="date" value="'+jd+'" max="'+isoJ(new Date())+'"></label>'+
    '<label class="dpr dpf-r"><span class="dpr-i">'+I('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>')+'</span><span class="dpr-t"><b>Où</b></span><input id="dp-ou" autocomplete="off" placeholder="facultatif" value="'+esc(x&&x.ou||'')+'"></label>'+
    '<label class="dpr dpf-r"><span class="dpr-i">'+IC.eur+'</span><span class="dpr-t"><b>TVA</b></span><select id="dp-tvs">'+[0,5.5,10,20].map(function(t){return '<option value="'+t+'"'+(t===F.tva?' selected':'')+'>'+String(t).replace('.',',')+' %</option>'}).join('')+'</select></label>'+
   '</div></div>'}
 /* 2/12 Cyril : le formulaire au style des widgets : la photo, le montant en grand, 5 tuiles « C'est… », puis un bloc Chantier / Date / Où / TVA */
 var h='<div class="cf-form dp-form dpw-form">'+
  '<label class="dp-photo'+(F.img||F.ph?' on':'')+'" id="dp-photo"><input type="file" accept="image/*" capture="environment" id="dp-file" hidden>'+
   (F.img?'<img alt="" src="'+F.img+'">':'<span class="dp-pi">'+IC.photo+'</span>')+'<span class="dp-pt"><b>'+(F.img||F.ph?'Ticket en photo':'Prendre le ticket en photo')+'</b><small>'+(F.img||F.ph?'touchez pour la refaire':'ticket, facture, reçu')+'</small></span><svg class="dpw-cc" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></label>'+
  (x&&x.ranger&&x.lu?'<div class="airead dp-lu">✓ Lu par Cliky : '+esc(x.lu)+'</div>':'')+
  '<div class="dpw-mt"><small>Montant payé, hors taxes</small><label class="dpw-mm"><input id="dp-m" inputmode="decimal" placeholder="0,00" autocomplete="off" aria-label="Montant hors taxes" value="'+(x&&x.ttc?fr(ht(x)):'')+'"><span>€ HT</span></label><p class="dp-ttc" id="dp-ttc"></p></div>'+
  '<div class="dp-q"><span>C\'est…</span><div class="dp-cats">'+ORD.map(function(k){return '<button type="button" data-dpcat="'+k+'" aria-pressed="'+(F.cat===k)+'">'+CAT[k][1]+'<span>'+CAT[k][0]+'</span></button>'}).join('')+'</div></div>'+
  '<div class="dpw-g">'+
  '<label class="dpw-r"><span>Chantier</span><select id="dp-ch"><option value="">Aucun (frais généraux)</option>'+K.map(function(k){return '<option value="'+k+'"'+((x?x.ch:pre)===k?' selected':'')+'>'+esc(CH[k].n)+(CH[k].st==='done'?' (terminé)':'')+'</option>'}).join('')+'</select></label>'+
  '<label class="dpw-r"><span>Date</span><input id="dp-j" type="date" value="'+jd+'" max="'+isoJ(new Date())+'"></label>'+
  '<label class="dpw-r"><span>Où</span><input id="dp-ou" autocomplete="off" placeholder="facultatif" value="'+esc(x&&x.ou||'')+'"></label>'+
  '<details class="dp-tva dpw-r"><summary><span>TVA</span><b id="dp-tv">'+String(F.tva).replace('.',',')+' %</b></summary><div class="seg" role="tablist">'+[0,5.5,10,20].map(function(t){return '<button type="button" role="tab" data-dptva="'+t+'" aria-selected="'+(t===F.tva)+'">'+String(t).replace('.',',')+' %</button>'}).join('')+'</div></details>'+
  '</div>'+
  '<div class="dp-opt">'+(window.PCTAG?PCTAG('cliky'):'<b>Option Cliky</b> ')+'Le ticket photographié est lu tout seul, montant et magasin remplis. Sans l\'option, vous tapez ou dictez le montant.</div></div>';
 if(h2)h=h2;
 X.xopen(x?(x.ranger?'Ranger le ticket':'Modifier la dépense'):'Ajouter une dépense',x&&x.ranger?'Il ne manque que le chantier':'Trois choses, et c\'est rangé',h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" data-depok>Enregistrer</button>',function(){
  var f=$('#dp-file');if(f)f.addEventListener('change',function(){if(f.files&&f.files[0])photo(f.files[0])});
  var mm=$('#dp-m');if(mm)mm.addEventListener('input',majTtc);majTtc();
  var dj=$('#dp-j');if(dj&&dj.showPicker)dj.addEventListener('click',function(){try{dj.showPicker()}catch(e){}});
  var tvs=$('#dp-tvs');if(tvs)tvs.addEventListener('change',function(){F.tva=+tvs.value;F.tvaMain=1;majTva()});
  if(!x){var m=$('#dp-m');if(m&&!matchMedia('(pointer:coarse)').matches)setTimeout(function(){m.focus()},250)}});}
function majTtc(){var z=$('#dp-ttc'),m=num(($('#dp-m')||{}).value);if(z&&z.tagName==='SMALL'){z.textContent=m>0?'Soit '+eur(r2(m*(1+F.tva/100)))+' TTC':'Écrit avant la TVA';return}if(z)z.textContent=m>0?'Soit '+eur(r2(m*(1+F.tva/100)))+' TTC avec la TVA à '+String(F.tva).replace('.',',')+' %.':'Le montant HT est écrit sur le ticket, juste avant la TVA.'}
/* La photo est réduite (elle reste lisible) pour tenir sur l'appareil ; avec Cliky, le ticket est lu */
function photo(file){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,720/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
  try{F.img=cv.toDataURL('image/jpeg',.62)}catch(e){F.img=null}F.ph=1;
  var l=$('#dp-photo');if(l&&l.classList.contains('rs-t')){l.querySelector('.rs-i').innerHTML='<img alt="" src="'+(F.img||'')+'">';var cx=l.classList.contains('dpf-ph');l.querySelector('b').textContent=cx?'Ticket':'Ticket en photo';l.querySelector('small').textContent=cx?'la refaire':'touchez pour la refaire';l=null}
  if(l){l.classList.add('on');var pi=l.querySelector('.dp-pi,img');if(pi)pi.outerHTML='<img alt="" src="'+(F.img||'')+'">';l.querySelector('.dp-pt b').textContent='Ticket en photo';l.querySelector('.dp-pt small').textContent='touchez pour la refaire'}
  var lt=$('#dp-photo.rs-t small');if(lt&&$('#dp-m')&&!$('#dp-m').value){lt.textContent='Cliky lit le ticket…';setTimeout(function(){if(!$('#dp-m'))return;$('#dp-m').value='19,83';majTtc();if(!$('#dp-ou').value)$('#dp-ou').value='Gedimat';choisir('mat');F.src='cliky';lt.textContent='Lu par Cliky. Démo : vérifiez le montant'},1300)}
  else if($('#dp-m')&&!$('#dp-m').value){var w=document.createElement('div');w.className='airead dp-lu';w.innerHTML='<span class="spin"></span>Cliky lit le ticket…';l.insertAdjacentElement('afterend',w);
   setTimeout(function(){if(!$('#dp-m'))return;$('#dp-m').value='19,83';majTtc();if(!$('#dp-ou').value)$('#dp-ou').value='Gedimat';choisir('mat');F.src='cliky';w.innerHTML='✓ Lu par Cliky. Démo : montant d\'exemple, vérifiez-le.'},1300)}};im.src=r.result};r.readAsDataURL(file);}
function choisir(k){F.cat=k;$$('[data-dpcat]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.dpcat===k))});
 if(!F.tvaMain){F.tva=CAT[k][2];majTva()}}
function majTva(){majTtc();var tv2=$('#dp-tvs');if(tv2)tv2.value=String(F.tva);var t=$('#dp-tv');if(t)t.textContent=String(F.tva).replace('.',',')+' %';$$('[data-dptva]').forEach(function(b){b.setAttribute('aria-selected',String(+b.dataset.dptva===F.tva))})}
function ok(){var m=num($('#dp-m').value);
 if(!(m>0)){$('#dp-m').focus();X.toast('Il manque le montant','Le montant hors taxes, écrit sur le ticket.');return}
 if(!F.cat){X.toast('C\'est quoi ?','Touchez Matériaux, Carburant, Repas, Outillage ou Autre.');return}
 var x=F.id&&dep(F.id),neuf=!x;if(neuf){x={id:'d'+Date.now().toString(36),d:jour(),src:F.ph?'photo':'main'};DEP.unshift(x)}
 var jj=($('#dp-j')||{}).value;x.j=/^\d{4}-\d\d-\d\d$/.test(jj||'')?jj:(x.j||isoJ(new Date()));x.d=jourDe(x.j);
 x.ht=m;x.ttc=r2(m*(1+F.tva/100));x.tva=F.tva;x.cat=F.cat;x.ch=$('#dp-ch').value||null;x.ou=$('#dp-ou').value.trim();x.ph=F.ph;if(F.src==='cliky')x.src='cliky';delete x.ranger;delete x.lu;
 if(F.img)x.img=F.img;
 try{save()}catch(e){delete x.img;save()}
 syncCH(x);var mo2=moisDe(x.j),dos=$('#xsheet').classList.contains('on')&&/^Dossier de/.test(($('#x-t')||{}).textContent||'');X.xclose();if(MOIS!==mo2&&!dos)MOIS=mo2;vue();if(dos){comptable();dossier(mo2)}
 X.toast(neuf?'Dépense ajoutée : '+eur(m)+' HT':'Dépense rangée',x.ch?'Rangée dans le chantier '+CH[x.ch].n+', son coût réel est à jour.':'Rangée dans les frais généraux.');}

/* ---------- clics ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-dep],[data-depadd],[data-depok],[data-dpcat],[data-dptva],[data-depch],[data-depcat],[data-deptout],[data-depcompta],[data-depsup],[data-depvoirch],[data-depmois],[data-depseg],[data-cpok],[data-cpm],[data-cpg],[data-cpsend],[data-cpann],[data-cpreg],[data-xback2]');if(!b)return;
 var a=function(n){return b.getAttribute(n)};
 if(b.hasAttribute('data-dep'))fiche(a('data-dep'));
 else if(b.hasAttribute('data-depadd'))form(a('data-depadd'));
 else if(b.hasAttribute('data-depok'))ok();
 else if(b.hasAttribute('data-dpcat'))choisir(a('data-dpcat'));
 else if(b.hasAttribute('data-dptva')){F.tva=+a('data-dptva');F.tvaMain=1;majTva();}
 else if(b.hasAttribute('data-depch')){var k=a('data-depch'),c=CH[k];liste(c.n,(c.prev?'Prévu au devis : '+eur(c.prev)+' HT':'Dépenses du chantier'),tout().filter(function(x){return x.ch===k}),'<button class="btn" data-depvoirch="'+k+'">Le chantier</button><button class="btn go" data-depadd="ch:'+k+'">Ajouter</button>',1);}
 else if(b.hasAttribute('data-depcat')){var t=a('data-depcat');liste(CAT[t][0],'Frais généraux, hors chantier',tout().filter(function(x){return !x.ch&&(x.cat||'autre')===t}));}
 else if(b.hasAttribute('data-deptout'))liste('Dépenses de '+nomMois(MOIS).toLowerCase(),'Chantiers et frais généraux',duMois(tout(),MOIS).concat(tout().filter(function(x){return !x.j})));
 else if(b.hasAttribute('data-depcompta'))comptable();
 else if(b.hasAttribute('data-depseg')){SEG=a('data-depseg');SEGC=1;vue();}
 else if(b.hasAttribute('data-depmois')){var n2=decaler(MOIS,+a('data-depmois'));if(n2<=moisDe(isoJ(new Date()))){MOIS=n2;vue();}}
 else if(b.hasAttribute('data-cpok')){var on=$('#cp-on').checked,ml=$('#cp-m').value.trim();if(on&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ml)){$('#cp-m').focus();X.toast('Il manque l\'adresse','Celle de votre comptable, pour lui envoyer le dossier.');return}CPT.on=on;CPT.mail=ml;saveC();X.xclose();vue();if(on){comptable();X.toast('C\'est réglé','Le dossier se préparera tout seul à la fin de chaque mois.')}else X.toast('Option non cochée','Vos dépenses restent rangées ici, mois par mois.');}
 else if(b.hasAttribute('data-cpreg')){var wason=CPT.on;CPT.on=false;comptable();CPT.on=wason;setTimeout(function(){var c=$('#cp-on');if(c)c.checked=wason},0);}
 else if(b.hasAttribute('data-cpg')){var q=a('data-cpg').split('|'),Lg=duMois(tout(),q[0]).filter(function(x){return (x.ch||'')===q[1]}),cg=q[1]&&CH[q[1]],Tg=Lg.map(function(x){return '<button type="button" class="rs-t rs-b" data-dep="'+esc(x.id)+'"><span class="rs-i">'+CAT[x.cat||'autre'][1]+'</span><b>'+esc(x.ou)+'</b><small>'+eur(x.ht)+' HT'+(x.d?' · '+esc(x.d):'')+'</small><span class="iv-d"><em'+(x.x&&x.x.ph||x.src==='chantier'?'':' class="al"')+'>'+(x.x&&x.x.ph?'Photo du ticket':x.src==='chantier'?'Facture du chantier':'Sans photo')+'</em></span></button>'});
  /* 11/12 : comme dans le dossier du mois, on peut ajouter un oubli ici, déjà rangé dans ce chantier (ou les frais généraux) et ce mois ; une dépense seule ne fait plus une tuile géante */
  Tg.push('<button type="button" class="rs-t rs-b" data-depadd="chm:'+esc(q[1])+':'+q[0]+'"><span class="rs-i">'+IC.plus+'</span><b>Ajouter un oubli</b><small>'+esc(cg?cg.n:'Frais généraux')+' · '+JM[+q[0].split('-')[1]-1]+'</small></button>');
  X.xopen(cg?cg.n:'Frais généraux',nomMois(q[0])+' · '+eur(somme(Lg))+' HT',grp(Tg,Math.max(2,Math.min(Tg.length,6))),'<button class="btn go" data-xclose>Retour</button>',null,true);}
 else if(b.hasAttribute('data-cpm')){ARMEC='';dossier(a('data-cpm'));}
 else if(b.hasAttribute('data-cpann')){var m3=ARMEC;ARMEC='';X.xclose();comptable();dossier(m3);}
 else if(b.hasAttribute('data-cpsend')){var m4=a('data-cpsend');if(ARMEC!==m4){ARMEC=m4;X.xclose();comptable();dossier(m4);return}if(!window.PCPDF){X.toast('PDF impossible','Rechargez l\'Espace.');return}
  /* 8/12 (règle « aucun bouton qui fait semblant ») : le vrai dossier du mois en PDF (totaux, dépenses par chantier, photos des tickets),
     envoyé avec le partage du téléphone ; sur ordinateur, le PDF s'enregistre et la messagerie s'ouvre vers le comptable. */
  var E=PCPDF.entreprise();PCPDF.envoyer(b,function(J){return dossierPdf(J,m4,E)},{nom:PCPDF.nomFichier('Depenses-'+nomMois(m4)+'-'+E.n),titre:'Dépenses de '+nomMois(m4).toLowerCase(),mail:CPT.mail||'',sujet:'Dépenses de '+nomMois(m4).toLowerCase()+' · '+E.n,
   texte:'Bonjour,\nVoici le dossier des dépenses de '+nomMois(m4).toLowerCase()+' : '+eur(somme(duMois(tout(),m4)))+' HT, rangées par chantier, avec les photos des tickets.\n\n'+E.n}).then(function(x){
   if(x!=='partage'&&x!=='pc')return;ARMEC='';CPT.env[m4]=new Date().toLocaleDateString('fr-FR');saveC();vue();X.xclose();comptable();if(x==='partage')X.toast('Dossier de '+nomMois(m4).toLowerCase()+' envoyé','Il est noté « Envoyé ».')});}
 else if(b.hasAttribute('data-xback2')){ARMEC='';X.xclose();comptable();}
 else if(b.hasAttribute('data-depsup')){var x=dep(a('data-depsup'));if(x){DEP=DEP.filter(function(z){return z!==x});x.del=1;save();syncCH(x);}X.xclose();vue();X.toast('Dépense supprimée','Elle ne compte plus nulle part.');}
 else if(b.hasAttribute('data-depvoirch')){var c2=a('data-depvoirch');X.xclose();X.go('chantiers');X.showCh(c2);}
});
/* La dictée : une consigne d'exemple de plus, comme les autres */
if(X.VX)X.VX.push(['Dépense','J\'ai fait le plein : 68 euros de gazole.',function(){var x={id:'d'+Date.now().toString(36),d:jour(),j:isoJ(new Date()),cat:'carb',ou:'Carburant (dicté)',ttc:68,tva:20,ch:null,src:'voix'};DEP.unshift(x);save();MOIS=moisDe(x.j);X.go('depenses');vue();return['Dépense ajoutée : 68,00 € TTC','Carburant · rangée dans les frais généraux. Une photo du ticket ? Touchez la ligne.']}]);
/* À chaque ouverture de l'onglet, tout est à jour (un achat a pu être ajouté depuis un chantier) */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[role=tab][data-v="depenses"]');if(t)vue()});
new MutationObserver(function(){vue()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
vue();
})();
