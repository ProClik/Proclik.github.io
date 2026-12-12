/* Chantiers de l'Espace (demandes de Cyril du 2/11).
   Liste : « Créer un chantier » en premier, la vue d'ensemble, puis un menu « En cours » / « Tous les chantiers ».
   Dans un chantier : le résumé seul à l'ouverture, puis un menu à icônes qui ouvre une partie à la fois
   (Travaux, Finances, Fournitures, Plan, Notes, Photos, Client, Documents).
   Les factures (acompte, situation, solde) passent d'abord par une pré-facture qu'on vérifie, puis partent dans VosFactures :
   une facture ne se modifie plus une fois créée. Ici tout est en démonstration : rien n'est envoyé. */
(function(){
"use strict";
var X=window.PCX;if(!X)return;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=X.esc,r2=X.r2,CH=X.CH,DOS=X.DOS;
var eur=function(n){n=r2(n||0);var s=Math.abs(n).toFixed(2).split('.');return (n<0?'− ':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+','+s[1]+' €'};
var num=function(s){var n=parseFloat(String(s==null?'':s).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:0};
var fr=function(n){return String(r2(n)).replace('.',',')};
var norm=function(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,'')};
var jour=function(){return new Date().toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})};
var maint=function(){var d=new Date();return jour()+' · '+d.getHours()+' h '+('0'+d.getMinutes()).slice(-2)};
var cliky=function(){return window.PCOPT&&PCOPT.cliky!=null?!!PCOPT.cliky:X.lsGet('pc-cliky',true)};
var en=function(){return X.online?X.online():true};
var attente=function(t){if(!en()&&X.attente)X.attente(t)};

/* ---------- icônes (même trait que le menu) ---------- */
var I=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var IC={
 trav:I('<path d="M3 20h18M6 20V10l6-4 6 4v10"/><path d="M9 14l2 2 4-4"/>'),
 fin:I('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2a3 3 0 0 0-5.1 1.3M9 13.5a3 3 0 0 0 5.4 1.2M7.5 11h5M7.5 13h4.5"/>'),
 four:I('<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/>'),
 plan:I('<path d="M4 4h16v16H4z"/><path d="M4 12h7v8M11 4v5M15 12h5"/>'),
 notes:I('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/>'),
 photo:I('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
 cli:I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
 agenda:I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M7.5 14h2M11 14h2M14.5 14h2M7.5 17h2M11 17h2"/>'),
 docs:I('<path d="M8 3h8l4 4v14H8z"/><path d="M16 3v4h4"/><path d="M4 7v14h12"/>'),
 tel:I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
 sms:I('<path d="M4 5h16v11H9l-5 4z"/>'),
 mail:I('<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>'),
 route:I('<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6"/>'),
 plus:I('<path d="M12 5v14M5 12h14"/>'),
 moins:I('<path d="M6 12h12"/>'),croix:I('<path d="M7 7l10 10M17 7L7 17"/>'),coche:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),sms:I('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8"/>'),
 refaire:I('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'),
 crayon:I('<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'),
 cadenas:I('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
 micro:I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
 fact:I('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
 devis:I('<path d="M13 21H6V3h8l4 4v4"/><path d="M14 3v4h4M9 9h4M9 13h3"/><path d="M19.5 13.5l-5.5 5.5-.6 2.6 2.6-.6 5.5-5.5z"/>'),
 acompte:I('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V12h8.5"/>'),
 prod:I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
 chantier:I('<path d="M3 20h18M6 20V10l6-4 6 4v10"/><path d="M10 20v-5h4v5"/>'),
 equipe:I('<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>'),
 epingle:I('<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v8"/>'),
 mat:I('<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V5.5h6V8M3 13.5h18M10.5 12v3h3v-3"/>'),
 oeil:I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>')};
var ONG=[['trav','Travaux'],['agenda','Planning'],['fin','Finances'],['four','Fournitures'],['plan','Plan'],['notes','Notes'],['photo','Photos'],['cli','Client'],['docs','Documents'],['equipe','Réserves']];

/* ---------- état ---------- */
var vue=X.lsGet('pc-chv','cours');
var cur=null,ong=null,edit=null,prevenir=null;
var saveCH=function(){X.saveCH()};
function avc(c){return X.avc?X.avc(c):0}
/* 10/12 Cyril « travaux en plus » : lignes du devis puis travaux ajoutés en cours de chantier (c.sup), voir index.html avLignes */
function avL(c){if(X.avLignes)return X.avLignes(c);return c.ouv.map(function(x,i){var r=x.slice();r.i=String(i);return r})}
function enCours(c){return avL(c).filter(function(x){return x[2]<100})[0]}
function supL(c){return (c.sup||[]).filter(function(s){return s&&!s.off})}
function supHT(s){return r2(num(s.q)*num(s.p))}
/* prix du devis signé pour la part de chaque travail en plus : celui du chantier, sinon le vrai devis du client (VosFactures) */
function supBase(c){var b=+c.fin.ht||0;if(!b){var D=(VD[c.dos]&&VD[c.dos].docs)||[],D=D.filter(function(y){return !PCCH.estAvenant(y.id)});var d=D.filter(function(y){return y.type==='devis'&&y.statut==='accepted'})[0]||D.filter(function(y){return y.type==='devis'&&y.statut!=='rejected'})[0];if(d&&+d.ht>0)b=+d.ht}return b||+c.supB||0}
function cfin(c){return X.cfin(c)}
function etat(c){return c.st==='run'?['En cours','ok']:c.st==='start'?['À démarrer','todo']:['Terminé','grey']}
function dos(c){var o=c.dos&&(DOS[c.dos]||vraiDos(c.dos));if((o&&o.vrai)||!monCh(c)||!enVrai())return o;
 /* Chantier créé avant le 17/11 dans l'Espace réel : relié à un client de démonstration ou à rien.
    On le rattache au vrai client du même nom s'il n'y en a qu'un (Cyril : « la partie plan de Virginie ne montre toujours pas son vrai plan »). */
 var nm=function(s){return norm(String(s||'').replace(/^(m\.|mme|mlle|monsieur|madame)\s+/i,''))},n=nm(c.n);if(!n)return o;
 var V=vrais().filter(function(x){var a=nm(x.nom);return a&&(a===n||n.indexOf(a)>=0||a.indexOf(n)>=0)});
 if(V.length===1){c.dos=V[0].contact;saveCH();return vraiDos(c.dos)}
 return o}
/* pas de vrai client trouvé : on le choisit (Espace réel) */
function monCh(c){return !!(c&&/^c[0-9a-z]{7,}$/.test(c.id||""))}
function relierHTML(c){var C=clientsChoix();return '<div class="card"><b>Ce chantier n\'est relié à aucun client de votre Espace</b><p class="hint" style="margin:6px 0 10px">Choisissez le client : son plan, sa demande, son pré-devis et ses devis s\'afficheront ici.</p>'+
 '<label class="ch-f" style="display:grid;gap:6px">Le client<select id="ch-rel">'+C.map(function(x){return '<option value="'+esc(x.k)+'">'+esc(x.n)+(x.v?' · '+esc(x.v):'')+'</option>'}).join('')+'</select></label>'+
 '<button class="btn go" style="width:100%;margin-top:10px" type="button" data-chrel="'+esc(c.id)+'">Relier ce chantier</button></div>'}
/* Vrais clients (Cyril 17/11 : « je dois retrouver tout de A à Z ») : ceux du formulaire et ceux créés dans l'Espace.
   Dans l'Espace réel, le chantier se crée pour eux, et retrouve leur demande, leur pré-devis, leurs devis et factures. */
function enVrai(){return document.documentElement.classList.contains('pcvrai')&&window.PCV&&PCV.api}
function vrais(){try{return X.cf&&X.cf.vrais?X.cf.vrais()||[]:[]}catch(e){return []}}
function vraiDos(k){var c=vrais().filter(function(x){return x.contact===k})[0];if(!c)return null;
 var o={n:c.nom||'Client',prenom:c.prenom||'',nom:c.nom||'',type:c.type==='pro'?'pro':'part',entreprise:c.entreprise||'',rue:c.adresse||'',cp:c.cp||'',v:c.ville||'',
  adr:[c.adresse,[c.cp,c.ville].filter(Boolean).join(' ')].filter(Boolean).join(', '),tel:c.telephone||'',mail:c.email||'',t:c.demande||'',k:'nouveau',chat:[],ph:[],docs:[],hist:[],vrai:1};
 DOS[k]=o;return o}
function clientsChoix(){var R={},out=[];
 if(enVrai()){vrais().forEach(function(c){if(c.contact)R[c.contact]={k:c.contact,n:c.nom||'Client',v:c.ville||''}});
  Object.keys(DOS).forEach(function(k){var o=DOS[k];if(o&&o.vrai&&o.n&&!R[k])R[k]={k:k,n:o.n,v:o.v||''}})}
 else Object.keys(DOS).forEach(function(k){if(DOS[k]&&DOS[k].n)R[k]={k:k,n:DOS[k].n,v:DOS[k].v||''}});
 Object.keys(R).forEach(function(k){out.push(R[k])});
 return out.sort(function(a,b){return a.n.replace(/^(M\.|Mme)\s+/,'').localeCompare(b.n.replace(/^(M\.|Mme)\s+/,''),'fr')})}
var VD={};
function dossierVrai(c){var o=dos(c);if(!o||!o.vrai||!enVrai())return '';
 return '<div id="ch-vdos" data-c="'+esc(c.dos)+'">'+dossierRF(c.dos,c)+'</div>'}
/* 7/12 Cyril (page Documents d'un vrai chantier : « pas adaptée, tout se monte dessus ») : au nouveau style, le dossier du client
   devient des tuiles comme les Scannés (mêmes boutons, mêmes attributs, donc les mêmes clics), + la tuile « Créer » ;
   plus de grande carte « Sa demande » ni de carte « Créer » à l'ancien style. */
function dossierRF(k,c){var h=dossierHTML(k);if(!rfOn())return h;var t=document.createElement('div');t.innerHTML=h;
 var L=[].map.call(t.querySelectorAll('button.cf-li'),function(b){var a=[].filter.call(b.attributes,function(x){return x.name!=='class'&&x.name!=='type'}).map(function(x){return x.name+'="'+esc(x.value)+'"'}).join(' '),
  av=b.querySelector('.cf-av'),bt=b.querySelector('.tx b'),sm=b.querySelector('.tx small'),pi=b.querySelector('.pill'),mt=b.querySelector('.cf-m b');
  return {a:a,ic:av?av.innerHTML:SVG(PW.docs),t:bt?bt.textContent:'',s:[mt&&mt.textContent,pi&&pi.textContent].filter(Boolean).join(' · ')||(sm?sm.textContent:''),s2:sm?sm.textContent:''}});
 var hint=L.length?'':((t.querySelector('.hint')||{}).textContent||'');
 return (L.length?rfCartes(L.map(function(x){return {a:x.a,ic:x.ic,t:x.t,s:x.s2&&x.s&&x.s!==x.s2?x.s2+' · '+x.s:(x.s||x.s2)}})):'')+(hint?'<p class="hint" style="margin:6px 4px 0">'+esc(hint)+'</p>':'')}
function dossierHTML(k){var x=VD[k];
 if(!x)return '<div class="sec-h"><h2>Dossier du client</h2><span>formulaire, pré-devis, devis, factures</span></div><div class="card"><p class="hint" style="margin:0">Chargement du dossier…</p></div>';
 var d=x.dem,P=(d&&d.pre_devis)||[],D=x.docs||[],Dv=D.filter(function(y){return y.type==='devis'}),Fa=D.filter(function(y){return y.type!=='devis'&&y.type!=='avoir'});
 var jr=function(s){var t=new Date(s);return s&&!isNaN(t)?t.toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):''};
 var lv=X.cf&&X.cf.ligneVdoc?X.cf.ligneVdoc:function(){return ''};
 var pre=P.slice(0,4).map(function(p,i){var nv=(p.a_verifier||[]).length,tot=p.totaux&&p.totaux.total_ht!=null?eur(+p.totaux.total_ht):'';
  return '<button class="cf-li" type="button" data-vc="'+esc(k)+'"><span class="cf-av cf-doc">'+IC.devis+'</span><span class="tx"><b>'+(i?'Pré-devis plus ancien':'Pré-devis de la demande')+'</b><small>'+esc([jr(p.le),p.resume].filter(Boolean).join(' · '))+'</small></span><span class="cf-m"><b>'+tot+'</b><span class="pill '+(i?'grey':nv?'warn':'todo')+'">'+(i?'Ancien':nv?'À vérifier ('+nv+')':'Ouvrir')+'</span></span></button>'}).join('');
 var vide=!P.length&&!D.length&&!d;
 return '<div class="sec-h"><h2>Dossier du client</h2><span>formulaire, pré-devis, devis, factures</span></div>'+
  (vide?'<div class="card"><p class="hint'+(x.err?' ng-err" role="alert':'')+'" style="margin:0">'+(x.err?'Dossier pas chargé : '+esc(x.err):'Pas encore de demande du formulaire ni de devis pour ce client.')+'</p></div>':
  '<div class="card lst cf-l ch-docs">'+
   (d?'<button class="cf-li" type="button" data-vc="'+esc(k)+'"><span class="cf-av cf-doc">'+IC.docs+'</span><span class="tx"><b>Sa demande du formulaire</b><small>réponses, photos'+(planDemande(d)?', plan dessiné':'')+'</small></span><span class="go">›</span></button>':'')+
   pre+Dv.map(lv).join('')+Fa.map(lv).join('')+'</div>')+
  (x.err&&!vide?'<p class="hint ng-err" role="alert">'+esc(x.err)+'</p>':'')}
/* Espace réel : les boutons « Créer » du chantier passent par les vrais documents (VosFactures), pas par des brouillons d'exemple */
function creerVrai(c){return '<div class="card"><b style="font-size:14px">Créer</b><div class="ch-new" style="margin-top:10px">'+[['pre','Pré-devis',IC.devis],['devis','Devis',IC.devis],['ac','Facture d\'acompte',IC.acompte],['fact','Facture',IC.fact]].map(function(x){return '<button type="button" class="btn" data-chvrai="'+x[0]+'">'+x[2]+x[1]+'</button>'}).join('')+'</div>'+
 '<p class="hint" style="margin-top:8px">Le devis part dans VosFactures. Les factures d\'acompte et de fin se créent depuis le devis, dans le dossier du client.</p></div>'}
function actionVrai(c,t){var k=c.dos,x=VD[k],P=x&&x.dem&&x.dem.pre_devis||[],Dv=(x&&x.docs||[]).filter(function(y){return y.type==='devis'});
 if(t==='devis'){if(PCV.nouveauDevis)PCV.nouveauDevis(k,c.t);return}
 if(t==='pre'){if(P.length){PCV.ouvrirDemande(k);return}X.toast('Pas de pré-devis pour ce client','Il arrive quand le client remplit le formulaire. Sinon : bouton Devis, fait à la main.');return}
 if(!Dv.length){X.toast('Créez d\'abord le devis','La facture reprend les lignes du devis.');return}
 PCV.ouvrirDemande(k);X.toast(t==='ac'?'Facture d\'acompte':'Facture de fin','Dans « Devis et factures », touchez le devis puis '+(t==='ac'?'« Acompte ».':'« Facture finale ».'));}
/* Plan d'un vrai client (Cyril 17/11 : « la capture du plan dans chantier ne correspond pas au vrai plan ») :
   la miniature est dessinée à partir du VRAI plan, dans cet ordre : celui retouché ou dessiné par vous sur cet appareil,
   sinon celui du client avec sa demande. Pas de plan : on propose de le créer. */
function planDemande(d){var D=d&&d.demande,P=D&&D.details&&D.details.plan;return P&&(P.floors||[]).some(function(f){return (f.pieces||[]).length})?P:null}
function lsJ(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function planDe(k){var pm=lsJ('pc-planmod-'+k);if(pm&&pm.plan&&(pm.plan.floors||[]).some(function(f){return (f.pieces||[]).length}))return {plan:pm.plan,src:'modifié par vous',t:pm.t};
 var x=VD[k],P=x&&planDemande(x.dem);return P?{plan:P,src:'dessiné par le client',t:x.dem.demande&&x.dem.demande.recue}:null}
function planSVG(P){var F=(P.floors||[]).filter(function(f){return (f.pieces||[]).length}),f=F[0];if(!f)return '';
 var R=[];f.pieces.forEach(function(p){if(p.zones&&p.zones.length)p.zones.forEach(function(z){R.push({n:z.nom,pts:z.points,l:z.label})});else R.push({n:p.nom,pts:p.points})});
 R=R.filter(function(r){return r.pts&&r.pts.length>2});if(!R.length)return '';
 var xs=[],ys=[];R.forEach(function(r){r.pts.forEach(function(q){xs.push(+q[0]);ys.push(+q[1])})});
 var x0=Math.min.apply(null,xs),y0=Math.min.apply(null,ys),w=Math.max.apply(null,xs)-x0||1,h=Math.max.apply(null,ys)-y0||1,m=Math.max(w,h)*.06,fs=Math.max(w,h)*.045;
 var cen=function(r){if(r.l&&r.l.length===2)return r.l;var a=0,cx=0,cy=0,P=r.pts;for(var i=0;i<P.length;i++){var p=P[i],q=P[(i+1)%P.length],c=p[0]*q[1]-q[0]*p[1];a+=c;cx+=(p[0]+q[0])*c;cy+=(p[1]+q[1])*c}a/=2;return a?[cx/(6*a),cy/(6*a)]:P[0]};
 return '<svg class="ch-pmini" viewBox="'+(x0-m)+' '+(y0-m)+' '+(w+2*m)+' '+(h+2*m)+'" role="img" aria-label="Plan '+esc(f.nom||'')+'">'+
  R.map(function(r){return '<polygon points="'+r.pts.map(function(q){return (+q[0])+','+(+q[1])}).join(' ')+'" fill="var(--soft,#EEF1F6)" stroke="var(--n1-nuit,#262628)" stroke-width="'+(Math.max(w,h)*.012)+'" stroke-linejoin="round"/>'}).join('')+
  R.map(function(r){var c=cen(r);return '<text x="'+c[0]+'" y="'+c[1]+'" font-size="'+fs+'" font-weight="700" text-anchor="middle" dominant-baseline="middle" fill="var(--fg,#0E1322)">'+esc(r.n||'')+'</text>'}).join('')+'</svg>'}
function planVraiHTML(k){var x=VD[k];if(!x&&!lsJ('pc-planmod-'+k))return '<div class="card"><p class="hint" style="margin:0">Chargement du plan…</p></div>';
 var p=planDe(k);
 if(!p)return '<div class="card"><b>📐 Pas encore de plan</b><p class="hint" style="margin:6px 0 12px">Le client n\'a pas dessiné de plan avec sa demande. Vous pouvez le dessiner, par exemple pendant la visite : le pré-devis le reprend quand vous recalculez.</p><button class="btn go" style="width:100%" type="button" data-chplan="'+esc(k)+'">📐 Créer le plan</button></div>';
 var F=(p.plan.floors||[]).filter(function(f){return (f.pieces||[]).length}),n=0,s=0;F.forEach(function(f){f.pieces.forEach(function(q){n+=(q.zones&&q.zones.length)||1;s+=+q.surface_m2||0})});
 return '<div class="card pcplan"><div class="row"><b>📐 Plan</b><span class="pill ok">'+esc(p.src)+'</span></div>'+planSVG(p.plan)+
  '<div class="pcstats"><div><b>'+n+'</b><span>pièce'+(n>1?'s':'')+'</span></div><div><b>'+String(Math.round(s*10)/10).replace('.',',')+' m²</b><span>au sol</span></div><div><b>'+F.length+'</b><span>niveau'+(F.length>1?'x':'')+'</span></div></div>'+
  (F.length>1?'<p class="hint" style="margin:0 0 8px">Aperçu : '+esc(F[0].nom||'1er niveau')+'. Les autres niveaux sont dans le plan.</p>':'')+
  '<button class="btn go" style="width:100%" type="button" data-chplan="'+esc(k)+'">Ouvrir le plan</button></div>'}
function chargerDossier(c){var o=dos(c);if(!o||!o.vrai||!enVrai())return;var k=c.dos,fini=0,x={dem:null,docs:[],err:''};
 var maj=function(){if(++fini<2)return;VD[k]=x;var b=document.getElementById('ch-vdos');if(b&&b.getAttribute('data-c')===k){var hm=document.querySelector('#chx .ch-hero');if(hm&&ong==='docs'&&rfOn())hm.outerHTML=heroSous(CH[cur],'docs');b.innerHTML=dossierRF(k,CH[cur]);dosMajCli();[].forEach.call(b.querySelectorAll('[data-chcreer]'),function(z){z.addEventListener('click',function(){creerFenetre(CH[cur],true)})});[].forEach.call(b.querySelectorAll('[data-chall]'),function(z){z.addEventListener('click',function(){tuilesTout(CH[cur],z.dataset.chall)})})}var v=document.getElementById('ch-vplan');if(v&&v.getAttribute('data-c')===k)v.innerHTML=planVraiHTML(k)};
 PCV.api('/espace/demande?c='+encodeURIComponent(k)).then(function(r){x.dem=r.demande||null;maj()},function(e){if(!/introuvable|aucune|404/i.test(e.message))x.err=e.message;maj()});
 PCV.api('/espace/documents?c='+encodeURIComponent(k)).then(function(r){x.docs=r.documents||[];maj()},function(e){x.err=x.err||e.message;maj()});}
function lignesDevis(c){if(c.L&&c.L.length)return c.L;var d=c.dv&&X.find(c.dv);if(d&&d.L)return d.L;return c.fin.ht?[{d:c.t,u:'forfait',q:1,p:c.fin.ht}]:[]}
var PIECES={alpes:['Salle d\'attente','Accueil','Couloir'],lopez:['Salle de bain','Couloir'],perrin:['Combles'],rey:['Fournil']};
/* 8/12 : deux fonctions pieces() se marchaient dessus (la 2e rend [nom,x,y,l,h]) → noms seuls ici */
function pieceNoms(c){var L=[];(PIECES[c.id]||[]).concat(c.pieces||[]).forEach(function(p){if(Array.isArray(p))p=p[0];if(p&&p!=='Tout le chantier'&&L.indexOf(p)<0)L.push(p)});
 lignesDevis(c).forEach(function(l){if(l.pc&&L.indexOf(l.pc)<0)L.push(l.pc)});return L}
function aPrevoir(c){return ((c.four||[]).concat(c.extra||[])).filter(function(x){return x[2]==='à prévoir'}).length}
/* 9/12 Cyril « la page Commandes, c'est la fonction des Fournitures » : les articles qui manquent à la livraison sont « à réclamer » */
function fMq(x){return window.fourMq?fourMq(x):0}
function aReclamer(c){return ((c.four||[]).concat(c.extra||[])).filter(function(x){return fMq(x)>0})}
/* réclamer ce qui manque : la fenêtre des manquants (e-mail prêt au fournisseur ou livraison au planning) */
function reclamer(c,L){L=L||aReclamer(c);if(!L.length)return;var BL=(c.scans||[]).filter(function(d){return d.ty==='bl'}),G={};
 var mot=function(t){return normF2(t).split(' ')[0]||''},un=BL.length&&BL.every(function(d){return mot(d.fo)===mot(BL[0].fo)})?BL[0].fo:'';
 L.forEach(function(x){var o=x[7]||{},k=(o.fo||un||'')+'|'+(o.num||'');(G[k]=G[k]||{fo:k.split('|')[0],num:o.num||'',L:[]}).L.push({n:x[0],q:fMq(x)})});
 manquants(c,Object.keys(G).map(function(k){return G[k]}))}
function liv(c){return window.PCPLAN&&PCPLAN.livraisons?PCPLAN.livraisons(c.id):[]}

/* ---------- la liste ---------- */
/* 11/12 nouveau style (Cyril : « page par page, garder tout ce qui est branché ») : la liste des chantiers rangée en groupes titrés
   (En cours, À démarrer, Terminés…, dans l'ordre de l'Espace), comme « Ma journée » / « À faire » de l'Accueil. Mêmes lignes, mêmes boutons. */
function nsListe(){return document.documentElement.classList.contains('ns')}
function nsGroupes(V){if(!nsListe())return V;var G=[],I={};V.forEach(function(c){var e=etat(c)[0];if(!(e in I)){I[e]=G.length;G.push({t:e,L:[]})}G[I[e]].L.push(c)});
 var out=[];G.forEach(function(g){out.push({nsgt:g.t,n:g.L.length});out.push.apply(out,g.L)});return out}
/* point rouge sur l'anneau : il y a une chose à faire sur ce chantier (style E) */
function nsAf(c){if(!nsListe())return false;try{return (aFaireL(c)||[]).length>0}catch(e){return false}}
function liste(){cur=null;ong=null;if(X.setCurCh)X.setCurCh(null);
 var L=Object.keys(CH).map(function(k){return CH[k]}),act=L.filter(function(c){return c.st!=='done'});
 var sumT=0,sumR=0,sumA=0;act.forEach(function(c){var f=cfin(c);sumT+=f.ttc;sumR+=f.rest;sumA+=avc(c)});
 var V=vue==='tous'?L:act;
 var h='<div class="cf ch-top">'+
  '<button type="button" class="btn go cf-go ch-go" id="ch-new"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Créer un chantier</span></span></button>'+
  '<div class="sec-h" style="margin:0"><h2>Vue d\'ensemble</h2><button class="hint" style="font-weight:700;color:var(--accx)" id="ch-map">Voir sur la carte ›</button></div>'+
  '<div class="kpis"><div class="kpi"><small>Chantiers en cours</small><b>'+act.length+'</b></div><div class="kpi"><small>Avancement moyen</small><b>'+(act.length?Math.round(sumA/act.length):0)+' %</b></div><div class="kpi"><small>Signé TTC</small><b>'+eur(sumT)+'</b></div><div class="kpi"><small>À encaisser</small><b>'+eur(sumR)+'</b></div></div>'+
  '<div class="seg cf-seg dv-seg ch-seg" role="tablist" aria-label="Quels chantiers">'+[['cours','En cours',IC.chantier,act.length],['tous','Tous les chantiers',IC.docs,0]].map(function(x){return '<button role="tab" data-chv="'+x[0]+'" aria-selected="'+(vue===x[0])+'">'+x[2]+'<span>'+x[1]+'</span>'+(x[3]?'<i>'+x[3]+'</i>':'')+'</button>'}).join('')+'</div>'+
  '<div class="col" style="gap:10px">'+(V.length?nsGroupes(V).map(function(c){if(c.nsgt)return '<div class="ns-gt"><b>'+esc(c.nsgt)+'</b><span>'+c.n+'</span></div>';var a=avc(c),e=etat(c);return '<button class="chrow'+(nsAf(c)?' ns-afr':'')+'" data-showch="'+c.id+'"><span class="ring" style="--p:'+a+'"><span>'+a+'%</span></span><span class="tx"><b>'+esc(c.n)+' · '+esc(c.v)+'</b><small>'+esc(c.t)+'</small>'+chPlus(c)+'<small>'+esc(c.dates||'dates à fixer')+'</small>'+'</span><span class="pill '+e[1]+'">'+e[0]+'</span></button>'}).join(''):((window.PCROLE&&PCROLE.membre&&PCROLE.membre()&&PCROLE.membre().col!=='dir')?'<div class="card" style="text-align:center;padding:22px 18px"><b style="display:block;font-size:17px;margin-bottom:6px">Pas encore de chantier pour vous</b><span class="hint" style="margin:0">Votre patron ne vous a pas encore placé sur un chantier au planning. Dès qu\'il le fera, il apparaîtra ici, avec son adresse, sa liste et ses notes.</span></div>':'<p class="hint">Aucun chantier en cours. Touchez « Créer un chantier » pour en ajouter un.</p>'))+'</div></div>';
 $('#chx').innerHTML=h;
 $('#ch-map').addEventListener('click',function(){X.go('planning');var s=$('#seg-carte');if(s)s.click();});
 $('#ch-new').addEventListener('click',function(){nouveau()});
 $$('#chx [data-chv]').forEach(function(b){b.addEventListener('click',function(){vue=b.dataset.chv;X.lsSet('pc-chv',vue);liste();})});
 $$('#chx [data-showch]').forEach(function(b){b.addEventListener('click',function(){ouvrir(b.dataset.showch)})});}

/* ---------- un chantier ---------- */
/* 11/12 nouveau style : cartes et listes du chantier aux coins de 14 px des maquettes (pas l'arrondi automatique des tuiles) */
/* 11/12 fenêtres ouvertes depuis la page Chantiers = en lignes (voir lignes()) */
(function(){var o=X.xopen;if(!o||o._nsl)return;X.xopen=function(){var xs=document.getElementById('xsheet'),cx=document.getElementById('chx'),
 ici=!!(cx&&cx.offsetParent&&document.documentElement.classList.contains('ns'));if(xs){if(arguments[5]&&xs.classList.contains('on')){/* fenêtre empilée : garde le style de celle d'avant */}else xs.classList.toggle('ns-chx',ici)}return o.apply(this,arguments)};X.xopen._nsl=1})();
window.NS14=(window.NS14||[]).concat(['#chx .chw-ri','#chx .chw-i','#chx .fo-ti','#chx .ch-dos-i','#chx .ch-sti','#chx .fnl-i','#xsheet .rfl-i','#xsheet .fnl-i','#xsheet .nsl','#xsheet .nsl-g','#xsheet .nsl-c','#xsheet .nsl-r','#xsheet .nsl-h','#chx .ch-pane>.card:has(>.ch-cli)','#chx #ch-trav~.card','#chx .trw-o','#chx .trw-l','#chx #ch-pt','#chx #ch-pt .trw-b','#chx #ch-ptt','#chx .trw-av ~ .card','#chx #ch-notes>.n','#chx #cp-fil','#chx .cp-dec','#chx .cp-bu','#chx .ch-acts .r','#xsheet .rfl-c','#xsheet .fnl-c','#chx .rfl-c','#chx .fnl-c','#xsheet .rfl','#chx .rfl','#xsheet .ag-cal']);
function ouvrir(id,o){var c=CH[id];if(!c)return;if(o==='four'&&(ong!=='four'||cur!==id))window.flistOn=false;if(cur!==id){edit=null;prevenir=null;}cur=id;ong=o||null;if(X.setCurCh)X.setCurCh(id);
 var e=etat(c),bad={four:aPrevoir(c)+aReclamer(c).length,trav:c.st==='run'&&!c.pointSent?1:0,equipe:ong==='equipe'||ong==='conv'?0:rfOn()?resL(c).filter(function(r){return r.st==='corr'}).length:nonLus(c)};/* nouveau style : la pastille des messages est sur la tuile Conversation, celle d'Entreprises = réserves corrigées à valider */
 if(!ong){$('#chx').innerHTML='<div class="cf chw-p">'+chwHTML(c,bad)+'</div>';window.scrollTo(0,0);$('#ch-back').addEventListener('click',function(){CHWE=false;document.documentElement.classList.toggle('chw-edition',false);liste()});chwLier(c);lier(c);return}
 var php=ong==='photo'&&rfOn()?phPiece(c):null;/* 9/12 Cyril : dans une pièce, son nom en grand dans le bloc noir */
 var h='<div class="cf chw-sous"><div class="chw-tete"><button class="chw-rd" id="ch-back" type="button" aria-label="'+(php?'Retour aux pièces':'Retour au chantier')+'">'+SVG(PW.back)+'</button><div class="chw-t"><small><i class="chw-dot '+e[1]+'"></i>'+(php?esc(c.n)+' · '+esc(c.v||''):esc(e[0])+' · '+esc(c.v||''))+'</small><b>'+esc(php||c.n)+'</b></div></div>'+
  '<div class="ch-pane" id="ch-pane">'+partie(c,ong)+'</div></div>';
 $('#chx').innerHTML=h;window.scrollTo(0,0);
 /* 8/12 19h06 Cyril : en-tête de la liste retiré → la flèche du bloc noir ramène de la liste aux tuiles Fournitures */
 $('#ch-back').addEventListener('click',function(){if(php){phPose(c,null);recharger('photo')}else if(ong==='mat'&&MATF){MATF=0;ouvrir(id,'four')}else if(ong==='four'&&window.flistOn){window.flistOn=false;recharger('four')}else ouvrir(id)});
 var rb=$('#ch-res');if(rb)rb.addEventListener('click',function(){ouvrir(id)});
 $$('#chx [data-ong]').forEach(function(b){b.addEventListener('click',function(){ouvrir(id,ong===b.dataset.ong?null:b.dataset.ong)})});
 lier(c);if(!ong||ong==='docs'||ong==='plan')chargerDossier(c);}
/* ---------- 7/12 Cyril : MATÉRIEL du chantier (machines et outils à emporter), comme les Fournitures, avec les icônes qui vont bien ----------
   c.mat = [{k:clé du catalogue ou 'autre', n:nom, st:'pr' à prendre | 'lo' à louer | 're' loué, réservé | 'ok' sur le chantier, q:chez qui / quand}]
   Une tuile par outil (même brique que Documents) : NOIRE tant qu'il reste quelque chose à faire, blanche quand c'est prêt.
   Toucher une tuile = fenêtre avec l'état (et Enregistrer) ; « Ajouter » (barre d'outils) = plusieurs outils d'un coup, ceux qui vont avec les travaux en premier. */
var MATC=[
 ['perfo','Perforateur','<path d="M3 8.5h11.5l2 2v2l-2 2H8.5"/><path d="M16.5 11.5H21"/><path d="M8.5 14.5L7.2 20h4.3l1.2-5.5"/><path d="M6 8.5V7"/>','percer|cheville|fixation|support|carrel|faïence|cuisine|salle de bain|électri'],
 ['visse','Visseuse','<path d="M4 7.5h10l2 2v2l-2 2H9"/><path d="M16 10.5h4.5"/><path d="M9 13.5v4"/><rect x="6" y="17.5" width="7" height="3.5" rx="1"/>','plaque|ba13|cloison|plafond|meuble|cuisine|parquet|ossature|placo'],
 ['scie','Scie circulaire','<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>','parquet|bois|plancher|lambourde|terrasse|charpente|porte'],
 ['meul','Meuleuse','<circle cx="7" cy="12" r="4.2"/><path d="M11.2 10H20v4h-8.8"/><path d="M7 7.8V5.5"/>','carrel|faïence|métal|saignée|démoli'],
 ['ponc','Ponceuse girafe','<circle cx="6.5" cy="6.5" r="3.5"/><path d="M9 9l11 11"/><path d="M16.5 14.5l3.5 3.5"/>','bandes|enduit|joint|peinture|plaque|ba13|plafond'],
 ['laser','Laser niveau','<rect x="4" y="9" width="12" height="9" rx="1.5"/><circle cx="10" cy="13.5" r="2.2"/><path d="M16 13.5h5M10 9V4"/>','plafond|cloison|ossature|carrel|cuisine|niveau|meuble'],
 ['leve','Lève-plaque','<path d="M4 4.5h16"/><path d="M12 4.5V18"/><path d="M8 21l4-3 4 3"/><path d="M9 9h6"/>','plafond|faux plafond|plaque|ba13'],
 ['echaf','Échafaudage roulant','<path d="M6 3v16M18 3v16M6 8h12M6 14h12M6 8l12 6"/><circle cx="6" cy="20.5" r="1"/><circle cx="18" cy="20.5" r="1"/>','plafond|façade|hauteur|combles|isolation|toiture|cage'],
 ['escab','Escabeau','<path d="M9 3h4l5 18M9 3L5 21M6.4 15h9.2M7.7 9h6.6"/>','plafond|peinture|électri|luminaire|spot'],
 ['malax','Malaxeur','<rect x="8" y="3" width="8" height="5" rx="1"/><path d="M12 8v7"/><path d="M8.5 15h7l-1 6h-5z"/>','enduit|chape|ragréage|carrel|mortier|colle'],
 ['aspi','Aspirateur de chantier','<rect x="4" y="9" width="10" height="11" rx="2"/><path d="M14 12h3a3 3 0 0 0 3-3V4"/><path d="M7 20v1M11 20v1"/>','ponçage|bandes|démoli|plaque|nettoyage|réception'],
 ['carre','Coupe-carreau','<path d="M3 15h18v4H3z"/><path d="M5 15l4-8h6l4 8"/><path d="M12 7v8"/>','carrel|faïence|sol|douche|salle de bain'],
 ['beton','Bétonnière','<path d="M6.5 5.5l9.5 3-2.2 8.5-9.3-3z"/><path d="M9 16l-3 5M14 17l2 4M4 21h16"/>','béton|dalle|maçonn|fondation|muret|chape'],
 ['compr','Compresseur','<rect x="3" y="8" width="13" height="9" rx="4.5"/><path d="M16 12.5h3v6"/><circle cx="6.5" cy="19.5" r="1.5"/><circle cx="12.5" cy="19.5" r="1.5"/><path d="M8 8V5h4"/>','peinture|airless|cloueur|agrafe'],
 ['deshu','Déshumidi­ficateur','<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M12 8c-1.6 2-2.6 3.3-2.6 4.6a2.6 2.6 0 0 0 5.2 0C14.6 11.3 13.6 10 12 8z"/>','chape|enduit|humid|dégât|séchage'],
 ['chauf','Chauffage de chantier','<rect x="4" y="6" width="16" height="12" rx="2.5"/><path d="M8 10c1-1 2 1 3 0s2 1 3 0M8 14c1-1 2 1 3 0s2 1 3 0"/>','hiver|séchage|chape|enduit'],
 ['groupe','Groupe électrogène','<rect x="3" y="7" width="18" height="12" rx="2.5"/><path d="M13 9.5l-3 4.5h4l-3 4"/>','sans courant|neuf|extérieur|terrass'],
 ['benne','Benne à gravats','<path d="M2.5 9h19l-3 9h-13z"/><circle cx="7" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>','démoli|gravats|dépose|évacuation'],
 ['diable','Diable','<path d="M6 3l3 14h10"/><circle cx="10" cy="19" r="2"/><rect x="10.5" y="7" width="7" height="8" rx="1"/>','livraison|sacs|plaques|manutention'],
 ['scsau','Scie sauteuse','<path d="M4 6h12a3 3 0 0 1 0 6H6z"/><path d="M6 12v3h10v-3"/><path d="M11 15v6"/>','bois|découpe|plan de travail|cuisine|évier|parquet'],
 ['plong','Scie plongeante sur rail','<path d="M2 19.5h20"/><path d="M5 16h14v3.5H5z"/><path d="M7 16a5 5 0 0 1 10 0"/><path d="M12 11V6h4"/>','porte|plan de travail|bois|panneau|parquet|agencement'],
 ['onglet','Scie à onglet','<path d="M3 20.5h18"/><path d="M6 20.5v-3h12v3"/><circle cx="12" cy="11" r="5"/><path d="M12 6V3h5"/>','plinthe|parquet|moulure|bois|lambris|chambranle'],
 ['multi','Outil multifonction','<path d="M3 8h12l2 2v2l-2 2H3z"/><path d="M17 11h2"/><path d="M19 7v8l2 1V6z"/>','découpe|joint|ajust|plinthe|huisserie'],
 ['defon','Défonceuse','<rect x="7" y="3" width="10" height="9" rx="2"/><path d="M5 12h14v3H5z"/><path d="M12 15v5"/><path d="M4 8h3M17 8h3"/>','bois|plan de travail|menuiserie|agencement'],
 ['cloue','Cloueur','<path d="M3 9h12l3 2v2H3z"/><path d="M6 13l-1 7h4l1-7"/><path d="M18 12h3"/><path d="M11 13l4 6"/>','charpente|ossature|bardage|lambris|terrasse|plancher'],
 ['rainu','Rainureuse','<rect x="3" y="4" width="13" height="9" rx="2"/><path d="M16 8.5h5"/><path d="M3 17.5h18M3 21h18M9 13v4.5"/>','saignée|électri|gaine|plomberie|encastr'],
 ['carot','Carotteuse','<path d="M4 4h12v4H4z"/><path d="M8 8v6M12 8v6"/><rect x="7" y="14" width="6" height="7" rx="1"/><path d="M16 6h4v14"/>','carott|passage|évacuation|ventilation|vmc|hotte|gaine'],
 ['piq','Marteau-piqueur','<path d="M5 4h14M7 4v6h10V4"/><rect x="9" y="10" width="6" height="5" rx="1"/><path d="M12 15v6"/>','démoli|dépose|carrelage ancien|chape|dalle|béton'],
 ['detec','Détecteur de matériaux','<rect x="7" y="3" width="10" height="18" rx="3"/><rect x="9.5" y="6" width="5" height="4" rx="1"/><circle cx="12" cy="15.5" r="2"/>','percer|cloison|électri|plomberie|fixation'],
 ['decap','Décapeur thermique','<path d="M3 6h11v6H3z"/><path d="M14 9h4"/><path d="M6 12l-1 8h4l1-8"/><path d="M19 6c1 1 1 2 0 3s-1 2 0 3"/>','décap|peinture|papier peint|vernis|rétract'],
 ['pist','Pistolet à peinture','<path d="M4 6h10v5H4z"/><path d="M14 8.5h3"/><path d="M8 11v8h3v-8"/><path d="M19 6l2-1M19 8.5h2.5M19 11l2 1"/>','peinture|airless|façade|plafond|laque'],
 ['sert','Pince à sertir','<path d="M9 3c-2 3-2 7 0 9l-4 9M15 3c2 3 2 7 0 9l4 9"/><circle cx="12" cy="9" r="2"/>','plomberie|multicouche|cuivre|chauffage|sanitaire|salle de bain'],
 ['chalu','Chalumeau','<rect x="4" y="10" width="7" height="11" rx="3"/><path d="M7.5 10V7h4l5 2"/><path d="M19 6c1.5 1.2 1.5 3.3 0 4.5-1.5-1.2-1.5-3.3 0-4.5z"/>','plomberie|cuivre|soudure|étanchéité|toiture|bitume'],
 ['hp','Nettoyeur haute pression','<rect x="3" y="10" width="9" height="9" rx="2"/><circle cx="6" cy="20.5" r="1"/><path d="M12 13h3l2-4h2"/><path d="M20 6l1.5-1.5M20 9h2M20 12l1.5 1.5"/>','façade|terrasse|toiture|nettoyage|démoussage|réception'],
 ['vibr','Plaque vibrante','<rect x="4" y="15" width="14" height="4" rx="1"/><rect x="7" y="10" width="8" height="5" rx="1"/><path d="M11 10l6-7h4"/><path d="M3 21.5h3M9 21.5h3M15 21.5h3"/>','terrasse|allée|pavé|tranchée|remblai|dalle'],
 ['pelle','Mini-pelle','<rect x="3" y="15" width="11" height="4" rx="2"/><rect x="5" y="10" width="6" height="5" rx="1"/><path d="M11 12l5-6 4 4"/><path d="M20 10l-1 4h-3"/>','terrassement|tranchée|fondation|extérieur|réseau|assainissement'],
 ['brouet','Brouette','<path d="M3 8h13l-2 6H6z"/><path d="M14 14l5 3h2"/><circle cx="9" cy="18" r="2.5"/>','gravats|béton|mortier|chape|démoli|terrasse'],
 ['nacel','Nacelle élévatrice','<path d="M4 4h16M6 4v2M18 4v2"/><path d="M7 7l10 4-10 4 10 3"/><rect x="5" y="18" width="14" height="2.5" rx="1"/>','hauteur|façade|plafond haut|entrepôt|enseigne|bardage'],
 ['echel','Échelle','<path d="M8 3v18M16 3v18M8 7h8M8 11h8M8 15h8M8 19h8"/>','toiture|gouttière|combles|hauteur|façade'],
 ['serre','Serre-joints','<path d="M5 3v18M5 4h8M5 20h8"/><path d="M13 4v3M13 20v-6"/><path d="M11 10h4M13 10v4"/>','bois|collage|menuiserie|plan de travail|agencement'],
 ['rallo','Rallonge électrique','<circle cx="11" cy="11" r="7"/><circle cx="11" cy="11" r="2.5"/><path d="M18 11c2 0 3 2 3 4v3"/><path d="M8 20.5h6"/>','électri|sans courant|extérieur|neuf'],
 ['proj','Projecteur de chantier','<rect x="4" y="4" width="16" height="11" rx="2"/><path d="M8 8h8M8 11h8"/><path d="M12 15v4M7 21l5-2 5 2"/>','sans courant|hiver|sous-sol|combles|cave|éclairage'],
 ['autre','Autre outil','<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V5.5h6V8M3 13.5h18"/>','']];
/* 10/12 base des machines (machines.js, EXEMPLE Makita + Festool) : ses types de machines qui manquaient sont rangés ici avant « Autre »,
   marqués 1 en 5e case = icône d'une machine de la base, pas proposés seuls dans la grille (on les trouve en cherchant la machine) */
if(window.PCMACH)PCMACH.types.forEach(function(t){if(!MATC.some(function(x){return x[0]===t[0]}))MATC.splice(MATC.length-1,0,[t[0],t[1],t[2],'',1])});
var MATE=[['pr','À prendre','au dépôt ou dans le camion'],['lo','À louer','pas encore réservé'],['re','Loué','réservé chez le loueur'],['ok','Sur le chantier','prêt']];
function matCat(k){return MATC.filter(function(x){return x[0]===k})[0]||MATC[MATC.length-1]}
function matIc(k){return SVG(matCat(k)[2])}
/* 8/12 0h31 Cyril : « crée les icônes courantes sur les chantiers » → 23 outils de plus (42 + Autre) */
/* démo seulement (chantier d'exemple) : les vrais chantiers commencent vides */
function matL(c){if(!c.mat&&c.id==='alpes')c.mat=[{k:'leve',n:'Lève-plaque',st:'lo',q:''},{k:'laser',n:'Laser niveau',st:'pr',q:''},{k:'echaf',n:'Échafaudage roulant',st:'re',q:'Kiloutou · jusqu\'au 14/12'},{k:'visse',n:'Visseuse',st:'ok',q:''},{k:'ponc',n:'Ponceuse girafe',st:'pr',q:''},{k:'aspi',n:'Aspirateur de chantier',st:'ok',q:''}];return c.mat||[]}
function matSt(m){var e=MATE.filter(function(x){return x[0]===m.st})[0]||MATE[0];return m.q&&m.st!=='pr'?m.q:e[1].toLowerCase()}
/* outils proposés d'après le texte des travaux et des lignes du devis */
function matSug(c){var t=[c.t,c.n].concat((c.ouv||[]).map(function(x){return x[0]})).concat(lignesDevis(c).map(function(l){return l.d||l.t||l.n||''})).join(' ').toLowerCase(),deja={};matL(c).forEach(function(m){deja[m.k]=1});
 return MATC.filter(function(x){return x[3]&&!deja[x[0]]&&new RegExp(x[3]).test(t)}).map(function(x){return x[0]})}
var MATMAX=9,MATF=0;
/* 8/12 0h41 Cyril : « Mon matériel » dans les Réglages = ce qu'on possède (combien, où). Sur les chantiers : à prendre si on l'a, à louer sinon,
   ses outils proposés en premier, et un mot quand le même outil est déjà prévu ailleurs. Gardé dans le compte (pc-mon-mat, sync.js) : tous les appareils, lu par les salariés ; seul le patron le change. */
var MM_K='pc-mon-mat',MM_OU=['Dépôt','Camion','Atelier'];
function monMat(){var o=X.lsGet(MM_K,null);if(o&&typeof o==='object')return o;
 return enVrai()?{}:{visse:{q:2,ou:'Camion'},perfo:{q:1,ou:'Camion'},laser:{q:1,ou:'Dépôt'},escab:{q:2,ou:'Dépôt'},aspi:{q:1,ou:'Dépôt'},malax:{q:1,ou:'Dépôt'},ponc:{q:1,ou:'Dépôt'},scsau:{q:1,ou:'Camion'},_mach:[{id:'mm1',mid:'makita-dhr171',k:'perfo',d:'2024-03-12',e:'ok'},{id:'mm2',mid:'festool-tsc-55-k',k:'plong',d:'2023-09-04',e:'rep'},{id:'mm3',mid:'makita-dga504',k:'meul',d:'2022-05-20',e:'hs'}]}}
/* 10/12 Cyril : chaque machine de marque a sa fiche dans Mon matériel : date d'entrée dans le stock + état
   (rond vert = fonctionne, jaune = en réparation, rouge = en panne). Gardées dans pc-mon-mat._mach (même compte, tous les appareils). */
var MM_E=[['ok','Fonctionne'],['rep','En réparation'],['hs','En panne']];
function mmMach(o){o=o||monMat();return Array.isArray(o._mach)?o._mach:[]}
function mmE(e){return (MM_E.filter(function(x){return x[0]===e})[0]||MM_E[0])[1]}
function mmJour(d){var p=String(d||'').split('-');if(p.length!==3)return '';return (+p[2])+'/'+(+p[1])+(+p[0]!==new Date().getFullYear()?'/'+p[0].slice(2):'')}
function mmAuj(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function mmDe(mid){return mmMach().filter(function(m){return m.mid===mid})}
function mmQ(k){var o=monMat(),a=o[k];return (a&&a.q>0?a.q:0)+mmMach(o).filter(function(m){return m.k===k&&m.e==='ok'}).length}
/* les autres chantiers en cours qui comptent sur le même outil (à prendre ou déjà sur place) */
function matAilleurs(c,k){return Object.keys(CH).map(function(id){return CH[id]}).filter(function(x){return x&&x.id!==c.id&&x.st!=='done'&&(x.mat||[]).some(function(m){return m.k===k&&(m.st==='pr'||m.st==='ok')})})}
function matConflit(c,m){if(m.k==='autre'||(m.st!=='pr'&&m.st!=='ok'))return null;var q=mmQ(m.k);if(!q)return null;var A=matAilleurs(c,m.k);return A.length+1>q?A:null}
/* 7/12 21h08 Cyril : « c'est pas mieux de le mettre dans Fournitures ? » → la tuile Matériel est dans la page Fournitures (la fiche ne change pas) ; Retour ramène aux Fournitures */
function matTuile(c){var L=matL(c),n=L.filter(function(m){return m.st!=='ok'}).length;return '<button type="button" class="fo-tu fo-mat" data-fotu="mat"><span class="fo-ti">'+IC.mat+'</span><b>Matériel</b><small>'+(L.length?(n?n+' à préparer':'tout est prêt')+' · '+L.length+' outil'+(L.length>1?'s':''):'machines, outils')+'</small></button>'}
function materiel(c){var L=matL(c),pr=L.filter(function(m){return m.st==='ok'}).length,cap=L.length>MATMAX?MATMAX-1:L.length;
 var tu=function(m,i){return '<button class="ch-st'+(m.st!=='ok'?' rf-dk':'')+'" type="button" data-mati="'+i+'"><span class="ch-sti">'+matIc(m.k)+'</span><b>'+esc(m.n)+'</b><small>'+esc((function(){var A=matConflit(c,m);return A?'aussi sur '+A[0].n:matSt(m)})())+'</small></button>'};
 return '<div class="ch-row ch-mat"><div class="sec-h"><h2>Matériel</h2>'+(L.length?'<span class="pill '+(pr===L.length?'ok':'grey')+'">'+pr+' / '+L.length+' prêt'+(pr>1?'s':'')+'</span>':'')+'</div>'+
  (L.length?'<div class="ch-stg">'+L.slice(0,cap).map(tu).join('')+(L.length>cap?'<button class="ch-st" type="button" data-matall><span class="ch-sti">'+IC.mat+'</span><b>Voir les '+L.length+'</b><small>tout le matériel</small></button>':'')+'</div>'
   :'<div class="ch-stg"><button class="ch-st ch-st-a" type="button" data-matadd><span class="ch-sti">'+IC.plus+'</span><b>Ajouter</b><small>machines, outils</small></button></div><p class="hint" style="margin-top:10px">Notez ici les machines et outils à emporter ou à louer pour ce chantier. Ils restent noirs tant qu\'ils ne sont pas sur place.</p>')+
  '</div>'+(c.st!=='done'?'<button type="button" class="btn go cf-go" id="ch-madd" data-outil="p" data-ol="Ajouter" data-oi="plus" hidden><span class="lab"><span class="ic">'+IC.plus+'</span><span>Ajouter</span></span></button>':'')}
/* 8/12 Cyril « pour toutes les fenêtres » : un outil du chantier en tuiles */
function matFenetre2(c,i){var L=matL(c),m=L[i];if(!m)return;var st=m.st,arm=0;
 var Af=matConflit(c,m),qf=m.k==='autre'?0:mmQ(m.k),of=(monMat()[m.k]||{}).ou,ICS={pr:IC.mat,lo:IC.fact,re:IC.coche,ok:IC.chantier};
 var info=Af?'Vous en avez '+qf+', aussi prévu sur '+Af.map(function(x){return x.n}).join(', '):qf?'Dans votre matériel : '+qf+(of?' · '+of:''):'';
 var h='<div class="iv-f"><div class="iv-p n4">'+MATE.map(function(e){return '<button type="button" class="rs-t rs-b'+(e[0]===st?' on':'')+'" data-mate="'+e[0]+'" aria-pressed="'+(e[0]===st)+'"><span class="rs-i">'+(ICS[e[0]]||IC.mat)+'</span><b>'+e[1]+'</b><small>'+e[2]+'</small></button>'}).join('')+'</div>'+
  '<div class="iv-2"><label class="rs-t iv-in"><small>Chez qui, jusqu\'à quand</small><input id="mat-q" value="'+esc(m.q||'')+'" placeholder="Facultatif" autocomplete="off"></label>'+
  '<button type="button" class="rs-t rs-b iv-icb" id="mat-del"><span class="rs-i">'+IC.croix+'</span><b>Enlever</b></button></div></div>';
 X.xopen(m.n,c.n+(info?' · '+info:''),h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="mat-ok">Enregistrer</button>',function(){
  $$('#xsheet [data-mate]').forEach(function(b){b.addEventListener('click',function(){st=b.dataset.mate;$$('#xsheet [data-mate]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))})})});
  $('#xsheet #mat-ok').addEventListener('click',function(){m.st=st;m.q=($('#xsheet #mat-q').value||'').trim();saveCH();X.xclose();recharger('mat');X.toast(m.n,matSt(m))});
  var d=$('#xsheet #mat-del');d.addEventListener('click',function(){if(!arm){arm=1;d.querySelector('b').textContent='Encore pour enlever';d.classList.add('on');setTimeout(function(){if(d.isConnected){arm=0;d.querySelector('b').textContent='Enlever';d.classList.remove('on')}},3500);return}
   L.splice(i,1);saveCH();X.xclose();recharger('mat');X.toast('Enlevé',m.n)})},!!document.querySelector('#xsheet.on'))}
function matFenetre(c,i){if(rfOn())return matFenetre2(c,i);var L=matL(c),m=L[i];if(!m)return;var st=m.st,q=m.q||'';
 var Af=matConflit(c,m),qf=m.k==='autre'?0:mmQ(m.k),of=(monMat()[m.k]||{}).ou;
 X.xopen(m.n,c.n,'<div class="mt-w"><div class="mt-h"><span class="mt-i">'+matIc(m.k)+'</span><b>Où en est-il ?</b></div>'+
  (Af?'<p class="mm-av">Vous en avez '+qf+' : '+(Af.length>1?'aussi prévu sur '+Af.length+' autres chantiers ('+Af.map(function(x){return esc(x.n)}).join(', ')+')':'aussi prévu sur '+esc(Af[0].n))+'.</p>':qf?'<p class="mm-in">Dans votre matériel : '+qf+(of?' · '+esc(of):'')+'</p>':'')+'<div class="mt-g mt-g2">'+MATE.map(function(e){return '<button class="mt-t'+(e[0]===st?' on':'')+'" type="button" data-mate="'+e[0]+'" aria-pressed="'+(e[0]===st)+'"><b>'+e[1]+'</b><small>'+e[2]+'</small></button>'}).join('')+'</div>'+
  '<input class="mt-q" id="mat-q" value="'+esc(q)+'" placeholder="Chez qui, jusqu\'à quand (facultatif)" aria-label="Chez qui, jusqu\'à quand" autocomplete="off">'+
  '<button type="button" class="mt-del" id="mat-del">Enlever de la liste</button></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="mat-ok">Enregistrer</button>',function(){
  $$('#xsheet [data-mate]').forEach(function(b){b.addEventListener('click',function(){st=b.dataset.mate;$$('#xsheet [data-mate]').forEach(function(x){var on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))})})});
  $('#mat-ok').addEventListener('click',function(){m.st=st;m.q=($('#mat-q').value||'').trim();saveCH();X.xclose();recharger('mat');X.toast(m.n,matSt(m))});
  $('#mat-del').addEventListener('click',function(){L.splice(i,1);saveCH();X.xclose();recharger('mat');X.toast('Enlevé',m.n)})})}
function matTout(c){var L=matL(c);
 X.xopen('Tout le matériel',c.n,'<div class="mt-w"><div class="mt-g mt-sc">'+L.map(function(m,i){return '<button class="mt-t'+(m.st!=='ok'?' on':'')+'" type="button" data-matx="'+i+'"><span class="mt-i">'+matIc(m.k)+'</span><b>'+esc(m.n)+'</b><small>'+esc(matSt(m))+'</small></button>'}).join('')+'</div></div>',
  '<button class="btn" data-xclose>Fermer</button>'+(c.st!=='done'?'<button class="btn go" id="mt-tadd">Ajouter</button>':''),function(){$$('#xsheet [data-matx]').forEach(function(b){b.addEventListener('click',function(){matFenetre(c,+b.dataset.matx)})});
  /* 8/12 RÈGLE Cyril : en bas, le geste principal de la fenêtre (ajouter du matériel), comme la barre de la page Matériel */
  var ad=$('#mt-tadd');if(ad)ad.addEventListener('click',function(){X.xclose();setTimeout(function(){matAjout(c)},300)})})}
/* Ajouter : plusieurs outils d'un coup ; d'abord ceux qui vont avec les travaux (marqués « conseillé ») */
function matAjout(c){var S=matSug(c),deja={},pris={},NV=[],PM={},PMo=[],MK=null,FAM=null;matL(c).forEach(function(m){deja[m.k]=1});
 var R0=MATC.filter(function(x){return x[0]!=='autre'&&!x[4]&&!deja[x[0]]}),rg=function(x){var sg=S.indexOf(x[0])>=0,mi=mmQ(x[0])>0;return sg&&mi?0:sg?1:mi?2:3};
 var A=R0.map(function(x,i){return [rg(x),i,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).map(function(y){return y[2]});
 var pt=function(x){var sg=S.indexOf(x[0])>=0,mi=mmQ(x[0])>0;return [mi?'à vous':'',sg?'conseillé':''].filter(Boolean).join(' · ')},
  tu=function(x){var on=!!pris[x[0]],t=pt(x);return '<button class="mt-t mt-c'+(on?' on':'')+'" type="button" data-matc="'+x[0]+'" aria-pressed="'+on+'"><span class="mt-i">'+SVG(x[2])+'</span><b>'+esc(x[1])+'</b>'+(t?'<small>'+t+'</small>':'')+'</button>'},
  tn=function(n,i){return '<button class="mt-t mt-c on" type="button" data-matn="'+i+'" aria-pressed="true"><span class="mt-i">'+SVG(MATC[MATC.length-1][2])+'</span><b>'+esc(n)+'</b><small>nouveau</small></button>'},
  /* 10/12 une machine de la base des marques : l'icône de son type, « Makita DHR171 » et ce que c'est */
  tm=function(x){var on=!!PM[x.id];return '<button class="mt-t mt-c mt-mq'+(on?' on':'')+'" style="--mk:'+PCMACH.couleur(x.m)+'" type="button" data-matm="'+esc(x.id)+'" aria-pressed="'+on+'"><span class="mt-i">'+matIc(x.k)+'<i class="mt-mkd"></i>'+(function(){var A=mmDe(x.id);return A.length?'<i class="mm-et mm-'+(A.some(function(m){return m.e==='ok'})?'ok':A[0].e)+'"></i>':''})()+'</span><em class="mt-mkm">'+esc(PCMACH.court?PCMACH.court(x.m):x.m)+'</em><b>'+esc(x.r)+'</b><small title="'+esc(x.p)+'">'+esc((function(){var A=mmDe(x.id);return A.length?(A.some(function(m){return m.e==='ok'})?'à vous':mmE(A[0].e)):x.c||x.p})())+'</small></button>'},
  MQ=window.PCMACH?PCMACH.liste:[],mq=function(id){return MQ.filter(function(x){return x.id===id})[0]},
  /* 10/12 Cyril « oui » (idée 3) : dans une marque, d'abord les FAMILLES de machines (icône), puis les modèles de la famille */
  FAMS=[['perc','Perçage','perfo',['perce','percu','pangl','perfo','piq','carot']],['viss','Vissage','visse',['visse','choc','boul','plaq','cliq']],['scie','Sciage','scie',['scie','plong','scsau','sabre','onglet','table','ruban','isol','tronc','decoup','carre','cisa','rainu']],['meul','Meulage','meul',['meul','mdroit','polis']],['ponc','Ponçage et rabot','exc',['exc','vibp','delta','bande','ponc','rabot']],['bois','Défonceuse et multi','defon',['defon','lamel','multi']],['fix','Fixation et sertissage','cloue',['cloue','rivet','mastic','sert','coupc']],['mes','Mesure et laser','laser',['laser','tele','detec']],['chan','Chantier','aspi',[]]],
  famDe=function(k){for(var i=0;i<FAMS.length-1;i++)if(FAMS[i][3].indexOf(k)>=0)return FAMS[i][0];return 'chan'},
  famNom=function(f){return (FAMS.filter(function(y){return y[0]===f})[0]||[])[1]||''},
  tf=function(y,n){return '<button type="button" class="mt-t mt-c mt-mq mt-fam" style="--mk:'+PCMACH.couleur(MK)+'" data-matfam="'+y[0]+'"><span class="mt-i">'+matIc(y[2])+'<i class="mt-mkd"></i></span><b>'+esc(y[1])+'</b><small>'+n+' modèle'+(n>1?'s':'')+'</small></button>'},
  trouveM=function(q){return window.PCMACH?PCMACH.cherche(q,function(k){return matCat(k)[1]}).filter(function(x){return !MK||x.m===MK}):[]};
 /* 10/12 Cyril : « choisir sa marque et après chercher dedans », « qu'il puisse cliquer directement dessus, au début ce serait la première page »
    → 1re page = une tuile par marque seulement (Cyril : « que les marques au départ et ensuite les machines-outils »), petite touche de sa couleur ;
    les outils sans marque (escabeau, échafaudage, benne…) se trouvent par la recherche dès la 1re page ;
    une tuile touchée = sa page (la recherche cherche dedans), ‹ ramène aux tuiles. La recherche marche aussi dès la 1re page (partout).
    MK : null = 1re page, 'outils', ou le nom de la marque. */
 var MKS=window.PCMACH?PCMACH.marques:[],
  tk=function(x){return '<button type="button" class="mt-t mt-c mt-mkt mt-mkn" style="--mk:'+x.c+'" data-matmk="'+esc(x.m)+'"><b>'+(x.t?'<span class="mt-mkl">'+esc(x.m)+'</span><span class="mt-mkc">'+esc(x.t)+'</span>':esc(x.m))+'</b><small>'+x.n+' machines</small></button>'},
  to=function(){var n=S.filter(function(k){return !deja[k]}).length;return '<button type="button" class="mt-t mt-c mt-mkt" data-matmk="outils"><span class="mt-i">'+SVG(MATC[MATC.length-1][2])+'</span><b>Outils</b><small>'+(n?n+' conseillé'+(n>1?'s':''):A.length+' outils')+'</small></button>'};
 /* 9/12 Cyril : « quand j'écris dans la case ça devrait rechercher dedans et non créer un matériel ; il faudrait un bouton pour ça »
    → la case CHERCHE dans la liste (fenêtre de saisie de l'Espace, la liste se filtre en direct, ce qu'elle trouve est proposé dedans) ;
    créer un outil qui n'existe pas = bouton à part « Nouvel outil ». Un outil choisi depuis la recherche ou créé passe en tête de liste. */
 var mots=function(t){return sansAc(t).split(/[^a-z0-9]+/).filter(Boolean)},va=function(x,W){var n=sansAc(x);return W.every(function(w){return n.indexOf(w)>=0})},
  trouve=function(q){var W=mots(q);return W.length?A.filter(function(x){return va(x[1],W)}):A};
 var LOUPE='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
 X.xopen('Ajouter du matériel',c.n,'<div class="mt-w"><div class="mt-g mt-g4 mt-sc" id="mat-g">'+A.map(tu).join('')+'</div>'+
  '<div class="mt-r"><button type="button" class="mt-bk" id="mat-bk" aria-label="Revenir aux marques" hidden><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="mt-s"><span class="mt-li">'+LOUPE+'</span><input id="mat-s" data-nogr data-sxq data-sxok="Chercher" data-sxvide="Aucun outil ni machine de ce nom : touchez « Nouvel outil » pour le créer" placeholder="Outil ou référence" aria-label="Chercher un outil, une marque ou une référence" autocomplete="off"><button type="button" class="mt-sx" id="mat-sx" aria-label="Effacer la recherche" hidden>'+IC.croix+'</button></div>'+
  '<button type="button" class="mt-nv" id="mat-nv"><span class="mt-li">'+IC.plus+'</span><b>Nouvel outil</b></button>'+
  '<input id="mat-n" data-nogr style="display:none" aria-label="Nom du nouvel outil" placeholder="Ex. pompe de relevage" autocomplete="off"></div></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="mat-add">Ajouter</button>',function(){
  var maj=function(){var n=Object.keys(pris).length+NV.length+PMo.length;$('#mat-add').textContent=n?'Ajouter ('+n+')':'Ajouter'};
  var grille=function(){var g=$('#mat-g');if(!g)return;var q=($('#mat-s')||{}).value||'',W=mots(q),L=trouve(q),N=NV.map(function(n,i){return [n,i]}).filter(function(y){return !W.length||va(y[0],W)});
   var nx=g.nextElementSibling;if(nx&&nx.classList.contains('iv-pg'))nx.remove();delete g.dataset.ivpg;g.style.gridTemplateRows='';
   /* les machines choisies restent en tête ; en cherchant, les machines des marques viennent après les outils trouvés */
   if(!MKS.length&&MK===null)MK='outils';if(MK&&MK!=='outils')L=[];else if(MK===null&&!W.length)L=[];
   var Mt=MK==='outils'?[]:W.length?trouveM(q):MK?MQ.filter(function(x){return x.m===MK&&FAM&&famDe(x.k)===FAM}):[],Mc=PMo.filter(function(id){return Mt.every(function(x){return x.id!==id})}).map(mq).filter(Boolean);
   g.innerHTML=N.map(function(y){return tn(y[0],y[1])}).join('')+Mc.map(tm).join('')+(MK===null&&!W.length?A.filter(function(x){return pris[x[0]]}).map(tu).join('')+MKS.map(tk).join(''):'')+(MK&&MK!=='outils'&&!FAM&&!W.length?FAMS.map(function(y){var n=MQ.filter(function(x){return x.m===MK&&famDe(x.k)===y[0]}).length;return n?tf(y,n):''}).join(''):'')+L.map(tu).join('')+Mt.map(tm).join('')+(!L.length&&!N.length&&!Mt.length&&(W.length||MK==='outils')?'<div class="mt-vide"><b>'+(MK&&MK!=='outils'?'Aucune machine '+esc(MK)+' « ':'Aucun outil « ')+esc(q.trim())+' »</b><small>Touchez « Nouvel outil » pour le créer</small></div>':'')};
  var prendM=function(id,on){if(on){if(!PM[id]){PM[id]=1;PMo.unshift(id)}}else{delete PM[id];PMo=PMo.filter(function(y){return y!==id})}};
  var devant=function(k){var i=-1;A.forEach(function(x,j){if(x[0]===k)i=j});if(i>0)A.unshift(A.splice(i,1)[0])};
  $('#mat-g').addEventListener('click',function(ev){var b=ev.target.closest('[data-matc],[data-matn],[data-matm]');if(!b)return;
   if(b.dataset.matn!=null){NV.splice(+b.dataset.matn,1);grille();maj();return}
   if(b.dataset.matm!=null){var id=b.dataset.matm,o=!PM[id];prendM(id,o);b.classList.toggle('on',o);b.setAttribute('aria-pressed',String(o));maj();return}
   var k=b.dataset.matc,on=!pris[k];if(on)pris[k]=1;else delete pris[k];b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));maj()});
  var s=$('#mat-s'),sx=$('#mat-sx');s.addEventListener('input',function(){sx.hidden=!s.value;grille()});
  var bk=$('#mat-bk'),page=function(m,f){MK=m;FAM=f||null;bk.hidden=MK===null||!MKS.length;var pt0=innerWidth<=340;s.placeholder=pt0?'Chercher':MK==='outils'?'Chercher un outil':MK?(innerWidth>=700||innerWidth>=390&&MK.length<=7?'Dans '+MK:'Chercher'):'Outil ou référence';
   /* le bloc noir dit où l'on est : la marque choisie et son nombre de machines */
   var st=$('#x-s');if(st){if(st.dataset.mk0==null)st.dataset.mk0=st.textContent;var mo=MKS.filter(function(x){return x.m===MK})[0];var nf=FAM?MQ.filter(function(x){return x.m===MK&&famDe(x.k)===FAM}).length:0;st.textContent=mo?(FAM?mo.m+' · '+famNom(FAM)+' · '+nf:mo.m+' · '+mo.n+' machines'):st.dataset.mk0}
   s.value='';sx.hidden=true;grille()};
  bk.addEventListener('click',function(){page(FAM?MK:null)});
  $('#mat-g').addEventListener('click',function(ev){var b=ev.target.closest('[data-matmk]');if(b)page(b.dataset.matmk);var f=ev.target.closest('[data-matfam]');if(f)page(MK,f.dataset.matfam)});
  page(MKS.length?null:'outils');
  sx.addEventListener('click',function(){s.value='';sx.hidden=true;grille()});
  /* ce que la recherche trouve est proposé dans la fenêtre du bas : le toucher le choisit */
  s.pcListe=function(q){if(!mots(q).length)return [];var T=MK&&MK!=='outils'?[]:trouve(q).slice(0,8).map(function(x){var t=pt(x);return {d:x[1],s:pris[x[0]]?'déjà choisi':t||'outil',k:x[0]}});
   return T.concat(MK==='outils'?[]:trouveM(q).slice(0,Math.max(4,8-T.length)).map(function(x){return {d:x.m+' '+x.r,s:PM[x.id]?'déjà choisi':x.p,k:'m:'+x.id}}))};
  s.addEventListener('pc-sxchoix',function(ev){var x=ev.detail||{};if(!x.k)return;if(x.k.indexOf('m:')===0){prendM(x.k.slice(2),1);s.value='';sx.hidden=true}else{pris[x.k]=1;devant(x.k)}grille();maj()});
  var nI=$('#mat-n'),nv=$('#mat-nv');
  nv.addEventListener('click',function(){nI.value=(s.value||'').trim();if(!(window.PCSaisie&&PCSaisie.ouvre(nI))){nI.style.display='';nI.focus()}});
  nI.addEventListener('change',function(){var t=(nI.value||'').trim();nI.value='';if(!t)return;t=t.charAt(0).toUpperCase()+t.slice(1);
   var W=mots(t),ex=A.filter(function(x){return sansAc(x[1])===W.join(' ')})[0];
   if(ex){pris[ex[0]]=1;devant(ex[0])}else if(NV.map(sansAc).indexOf(sansAc(t))<0)NV.unshift(t);
   s.value='';sx.hidden=true;grille();maj()});
  $('#mat-add').addEventListener('click',function(){var L=c.mat=matL(c).slice(),n0=L.length;
   MATC.forEach(function(x){if(pris[x[0]])L.push({k:x[0],n:x[1],st:mmQ(x[0])>0?'pr':'lo',q:''})});
   var Pn=[];PMo.slice().reverse().forEach(function(id){var x=mq(id);if(!x)return;var A=mmDe(id),ok=A.some(function(m){return m.e==='ok'});if(A.length&&!ok)Pn.push(x.m+' '+x.r+' '+mmE(A[0].e).toLowerCase()+' depuis le '+mmJour(A[0].dc||A[0].d));L.push({k:x.k,n:x.m+' '+x.r,ma:x.m,ref:x.r,st:ok||(!A.length&&mmQ(x.k)>0)?'pr':'lo',q:''})});NV.slice().reverse().forEach(function(t){L.push({k:'autre',n:t,st:'pr',q:''})});
   if(L.length===n0){X.toast('Rien de choisi','Touchez les outils à ajouter, ou « Nouvel outil ».');return}
   saveCH();X.xclose();recharger('mat');var np=L.slice(n0).filter(function(m){return m.st==='pr'}).length,nl=L.length-n0-np;X.toast((L.length-n0)>1?(L.length-n0)+' outils ajoutés':'Outil ajouté',[np?np+' à prendre':'',nl?nl+' à louer':''].filter(Boolean).join(' · '));
   /* machine à vous mais pas en état : on prévient (elle passe « à louer ») */
   if(Pn.length)setTimeout(function(){X.toast('Attention',Pn.join(' · '))},2600)})})}
function sansAc(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ­]/g,'').replace(/\s+/g,' ').trim()}
/* Réglages › Mon travail › Mon matériel */
function monMatOuvrir(){var S=JSON.parse(JSON.stringify(monMat())),sel=null,C=MATC.filter(function(x){return x[0]!=='autre'&&!x[4]});if(!Array.isArray(S._mach))S._mach=[];
 var tot=function(){return Object.keys(S).filter(function(k){return S[k]&&S[k].q>0}).concat(S._mach.map(function(m){return m.id}))},
  tu=function(x){var o=S[x[0]],q=o&&o.q>0?o.q:0;return '<button class="mt-t mt-c'+(q?' on':'')+(sel===x[0]?' mm-sel':'')+'" type="button" data-mmk="'+x[0]+'" aria-pressed="'+(q>0)+'"><span class="mt-i">'+SVG(x[2])+'</span><b>'+esc(x[1])+'</b>'+(q?'<small>× '+q+(o.ou?' · '+esc(o.ou):'')+'</small>':'')+'</button>'},
  ed=function(){var o=sel&&S[sel];if(!o)return '<p class="mm-h">Touchez les outils que vous avez. Touchez-en un coché pour dire combien et où.</p>';var x=matCat(sel);
   return '<div class="mm-ed mt-g"><span class="mt-i">'+SVG(x[2])+'</span><b class="mm-n">'+esc(x[1])+'</b><span class="mm-qt"><button type="button" class="mm-b" data-mmq="-1" aria-label="Un de moins">−</button><b>'+o.q+'</b><button type="button" class="mm-b" data-mmq="1" aria-label="Un de plus">+</button></span>'+
    '<span class="mm-ou">'+MM_OU.map(function(u){return '<button type="button" class="mm-p'+(o.ou===u?' on':'')+'" data-mmou="'+u+'" aria-pressed="'+(o.ou===u)+'">'+u+'</button>'}).join('')+'</span></div>'};
 /* 9/12 : la grille est en pages ‹ › ; avant, chaque appui la redessinait en entier (les 43 outils réapparaissaient, la 4e rangée coupée,
    ‹ › ne marchait plus) → on met à jour les tuiles en place. La recherche (fenêtre de saisie de l'Espace) refait la grille et ses pages. */
 var mmq='',mots=function(t){return sansAc(t).split(/[^a-z0-9]+/).filter(Boolean)},Cf=function(){var W=mots(mmq);return W.length?C.filter(function(x){var n=sansAc(x[1]);return W.every(function(w){return n.indexOf(w)>=0})}):C};
 var grille=function(){var g=$('#mm-g');if(!g)return;var nx=g.nextElementSibling;if(nx&&nx.classList.contains('iv-pg'))nx.remove();delete g.dataset.ivpg;g.style.gridTemplateRows='';var L=Cf();
  var W=mots(mmq),Mm=S._mach.filter(function(m){if(!W.length)return true;var x=mmX(m),n=sansAc(x?x.m+' '+x.r+' '+matCat(m.k)[1]:'');return W.every(function(w){return n.indexOf(w)>=0})});
  g.innerHTML=(W.length?'':mmTuA())+Mm.map(mmTu).join('')+L.map(tu).join('')+(L.length||Mm.length?'':'<div class="mt-vide"><b>Aucun outil « '+esc(mmq.trim())+' »</b><small>Essayez un autre mot</small></div>')};
 var peint=function(){var g=$('#mm-g'),e=$('#mm-e');if(!g||!e)return;if(!g.children.length)grille();else [].forEach.call(g.querySelectorAll('[data-mmk]'),function(b){var x=matCat(b.dataset.mmk),t=document.createElement('div');t.innerHTML=tu(x);var n=t.firstChild;b.className=n.className;b.setAttribute('aria-pressed',n.getAttribute('aria-pressed'));if(b.innerHTML!==n.innerHTML)b.innerHTML=n.innerHTML});e.innerHTML=ed();var n=tot().length,b=$('#mm-ok');if(b)b.textContent='Enregistrer'+(n?' ('+n+')':'')};
 X.xopen('Mon matériel','Ce que vous avez au dépôt ou dans le camion','<div class="mt-w mm-w"><div class="mt-g mt-g4 mt-sc" id="mm-g"></div><div class="mt-r"><div class="mt-s"><span class="mt-li"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></span><input id="mm-s" data-nogr data-sxq data-sxok="Chercher" data-sxvide="Aucun outil de ce nom" placeholder="Chercher un outil" aria-label="Chercher un outil" autocomplete="off"><button type="button" class="mt-sx" id="mm-sx" aria-label="Effacer la recherche" hidden>'+IC.croix+'</button></div></div><div id="mm-e"></div></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="mm-ok">Enregistrer</button>',function(){
  peint();
  var s=$('#mm-s'),sx=$('#mm-sx');s.addEventListener('input',function(){mmq=s.value||'';sx.hidden=!mmq;grille()});sx.addEventListener('click',function(){s.value=mmq='';sx.hidden=true;grille()});
  s.pcListe=function(q){if(!mots(q).length)return [];var W=mots(q);return C.filter(function(x){var n=sansAc(x[1]);return W.every(function(w){return n.indexOf(w)>=0})}).slice(0,8).map(function(x){var o=S[x[0]];return {d:x[1],s:o&&o.q>0?'× '+o.q+(o.ou?' · '+o.ou:''):'pas encore',k:x[0]}})};
  /* choisi dans la fenêtre de recherche : il est coché (1) et ouvert pour dire combien et où */
  s.addEventListener('pc-sxchoix',function(ev){var k=(ev.detail||{}).k;if(!k)return;if(!S[k]||!(S[k].q>0))S[k]={q:1,ou:(S[k]&&S[k].ou)||''};sel=k;mmq=s.value='';sx.hidden=true;var i=-1;C.forEach(function(x,j){if(x[0]===k)i=j});if(i>0)C.unshift(C.splice(i,1)[0]);grille();peint()});
  $('#mm-g').addEventListener('click',function(ev){var mb=ev.target.closest('[data-mmm]');if(mb){mmFiche(S,mb.dataset.mmm);return}
   if(ev.target.closest('[data-mmadd]')){mmChoisir(function(x){var m={id:'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),mid:x.id,k:x.k,d:mmAuj(),e:'ok'};S._mach.unshift(m);mmFiche(S,m.id,1)});return}
   var b=ev.target.closest('[data-mmk]');if(!b)return;var k=b.dataset.mmk;if(!S[k]||!(S[k].q>0)){S[k]={q:1,ou:(S[k]&&S[k].ou)||''};sel=k}else sel=sel===k?null:k;peint()});
  $('#mm-e').addEventListener('click',function(ev){var o=sel&&S[sel];if(!o)return;var q=ev.target.closest('[data-mmq]'),u=ev.target.closest('[data-mmou]');
   if(q){o.q=Math.max(0,Math.min(99,o.q+(+q.dataset.mmq)));if(!o.q){delete S[sel];sel=null}}
   if(u)o.ou=o.ou===u.dataset.mmou?'':u.dataset.mmou;peint()});
  $('#mm-ok').addEventListener('click',function(){var n=tot().length;X.lsSet(MM_K,S);X.xclose();mmPoser(true);X.toast('Mon matériel enregistré',n?n+(n>1?' outils':' outil')+' : ils passent « à prendre » sur vos chantiers':'Aucun outil')})})}
function mmPoser(maj){var t=$('#x-t')||{dataset:{}},tx=t.textContent;if(!(tx==='Votre espace'||(t.dataset.f2t==='Votre espace'&&tx===t.dataset.f2n)))return;if(X.lsGet('pc-membre',null))return;
 var n=Object.keys(monMat()).filter(function(k){return mmQ(k)>0}).length,sm=n?n+(n>1?' outils':' outil')+' · à prendre ou à louer sur les chantiers':'Ce que vous avez : le reste passe « à louer »',b=$('#x-in #mm-ligne');
 if(b){var s0=b.querySelector('small');if(s0&&maj)s0.textContent=sm;return}
 var c=$('#x-in .card.menu');if(!c)return;b=document.createElement('button');b.type='button';b.id='mm-ligne';
 b.innerHTML='<span class="av">'+IC.mat+'</span><span class="tx"><b>Mon matériel</b><small>'+sm+'</small></span><span class="go">›</span>';
 b.addEventListener('click',monMatOuvrir);c.appendChild(b)}
/* tuiles des machines dans Mon matériel : rond de couleur = état ; « Ajouter une machine » en premier */
function mmX(m){return window.PCMACH?PCMACH.liste.filter(function(x){return x.id===m.mid})[0]:null}
function mmTuA(){return window.PCMACH?'<button class="mt-t mt-c mm-add" type="button" data-mmadd><span class="mt-i">'+IC.plus+'</span><b>Ajouter une machine</b><small>Makita, Hilti…</small></button>':''}
function mmTu(m){var x=mmX(m);if(!x)return '';return '<button class="mt-t mt-c mt-mq on mm-m" style="--mk:'+PCMACH.couleur(x.m)+'" type="button" data-mmm="'+esc(m.id)+'"><span class="mt-i">'+matIc(x.k)+'<i class="mm-et mm-'+m.e+'"></i></span><em class="mt-mkm">'+esc(PCMACH.court(x.m))+'</em><b>'+esc(x.r)+'</b><small>'+esc(mmE(m.e))+'</small></button>'}
/* fiche d'une machine : état (3 tuiles) + date d'entrée dans le stock ; Enregistrer revient à Mon matériel */
function mmFiche(S,id,neuf){var m=S._mach.filter(function(y){return y.id===id})[0];if(!m)return;var x=mmX(m)||{m:'',r:'Machine',p:''},e=m.e,arm=0;
 var h='<div class="iv-f"><div class="iv-p n3">'+MM_E.map(function(y){return '<button type="button" class="rs-t rs-b mm-eb'+(y[0]===e?' on':'')+'" data-mme="'+y[0]+'" aria-pressed="'+(y[0]===e)+'"><span class="rs-i"><i class="mm-et mm-'+y[0]+'"></i></span><b>'+y[1]+'</b></button>'}).join('')+'</div>'+
  '<div class="iv-2"><label class="rs-t iv-in"><small>Entrée dans le stock</small><input type="date" id="mm-d" value="'+esc(m.d||mmAuj())+'" max="'+mmAuj()+'"></label>'+
  '<button type="button" class="rs-t rs-b iv-icb" id="mm-del"><span class="rs-i">'+IC.croix+'</span><b>Retirer</b></button></div></div>';
 X.xopen(x.m+' '+x.r,x.p+(m.d?' · depuis le '+mmJour(m.d):''),h,'<button class="btn" data-xclose id="mm-an">Annuler</button><button class="btn go" id="mm-fok">Enregistrer</button>',function(){
  $$('#xsheet [data-mme]').forEach(function(b){b.addEventListener('click',function(){e=b.dataset.mme;$$('#xsheet [data-mme]').forEach(function(y){var on=y===b;y.classList.toggle('on',on);y.setAttribute('aria-pressed',String(on))})})});
  /* une machine qu'on vient de choisir puis Annuler : elle n'est pas gardée */
  var an=$('#xsheet #mm-an');if(an&&neuf)an.addEventListener('click',function(){S._mach=S._mach.filter(function(y){return y.id!==id})},true);
  $('#xsheet #mm-fok').addEventListener('click',function(){var d=($('#xsheet #mm-d')||{}).value||m.d;if(e!==m.e)m.dc=mmAuj();m.e=e;m.d=d;X.xretour()});
  var dl=$('#xsheet #mm-del');dl.addEventListener('click',function(){if(!arm){arm=1;dl.querySelector('b').textContent='Encore pour retirer';dl.classList.add('on');setTimeout(function(){if(dl.isConnected){arm=0;dl.querySelector('b').textContent='Retirer';dl.classList.toggle('on',false)}},3500);return}
   S._mach=S._mach.filter(function(y){return y.id!==id});X.xretour()})},true)}
/* choisir une machine : marques → familles → modèles (comme « Ajouter du matériel »), ou la recherche */
function mmChoisir(cb){if(!window.PCMACH)return;var MKS=PCMACH.marques,MK=null,FAM=null,q='';
 var FAMS=[['perc','Perçage','perfo',['perce','percu','pangl','perfo','piq','carot']],['viss','Vissage','visse',['visse','choc','boul','plaq','cliq']],['scie','Sciage','scie',['scie','plong','scsau','sabre','onglet','table','ruban','isol','tronc','decoup','carre','cisa','rainu']],['meul','Meulage','meul',['meul','mdroit','polis']],['ponc','Ponçage et rabot','exc',['exc','vibp','delta','bande','ponc','rabot']],['bois','Défonceuse et multi','defon',['defon','lamel','multi']],['fix','Fixation et sertissage','cloue',['cloue','rivet','mastic','sert','coupc']],['mes','Mesure et laser','laser',['laser','tele','detec']],['chan','Chantier','aspi',[]]],
  famDe=function(k){for(var i=0;i<FAMS.length-1;i++)if(FAMS[i][3].indexOf(k)>=0)return FAMS[i][0];return 'chan'},LQ=PCMACH.liste;
 var tk=function(x){return '<button type="button" class="mt-t mt-c mt-mkt mt-mkn" style="--mk:'+x.c+'" data-mcmk="'+esc(x.m)+'"><b>'+(x.t?'<span class="mt-mkl">'+esc(x.m)+'</span><span class="mt-mkc">'+esc(x.t)+'</span>':esc(x.m))+'</b><small>'+x.n+' machines</small></button>'},
  tf=function(y,n){return '<button type="button" class="mt-t mt-c mt-mq mt-fam" style="--mk:'+PCMACH.couleur(MK)+'" data-mcfam="'+y[0]+'"><span class="mt-i">'+matIc(y[2])+'<i class="mt-mkd"></i></span><b>'+esc(y[1])+'</b><small>'+n+' modèle'+(n>1?'s':'')+'</small></button>'},
  tm=function(x){return '<button class="mt-t mt-c mt-mq" style="--mk:'+PCMACH.couleur(x.m)+'" type="button" data-mcm="'+esc(x.id)+'"><span class="mt-i">'+matIc(x.k)+'<i class="mt-mkd"></i></span><em class="mt-mkm">'+esc(PCMACH.court(x.m))+'</em><b>'+esc(x.r)+'</b><small>'+esc(x.c||x.p)+'</small></button>'},
  sous=function(){var st=$('#x-s');if(!st)return;var mo=MKS.filter(function(x){return x.m===MK})[0],nf=FAM?LQ.filter(function(x){return x.m===MK&&famDe(x.k)===FAM}).length:0;st.textContent=mo?(FAM?mo.m+' · '+(FAMS.filter(function(y){return y[0]===FAM})[0]||[])[1]+' · '+nf:mo.m+' · '+mo.n+' machines'):'Choisissez la marque'},
  grille=function(){var g=$('#mc-g');if(!g)return;var nx=g.nextElementSibling;if(nx&&nx.classList.contains('iv-pg'))nx.parentNode.removeChild(nx);delete g.dataset.ivpg;g.style.gridTemplateRows='';
   var h;if(q.trim())h=PCMACH.cherche(q,function(k){return matCat(k)[1]}).filter(function(x){return !MK||x.m===MK}).map(tm).join('')||'<div class="mt-vide"><b>Aucune machine « '+esc(q.trim())+' »</b><small>Essayez la référence</small></div>';
   else if(!MK)h=MKS.map(tk).join('');else if(!FAM)h=FAMS.map(function(y){var n=LQ.filter(function(x){return x.m===MK&&famDe(x.k)===y[0]}).length;return n?tf(y,n):''}).join('');
   else h=LQ.filter(function(x){return x.m===MK&&famDe(x.k)===FAM}).map(tm).join('');g.innerHTML=h},
  page=function(m,f){MK=m;FAM=f||null;q='';var s=$('#mc-s'),sx=$('#mc-sx'),bk=$('#mc-bk');if(s)s.value='';if(sx)sx.hidden=true;if(bk)bk.hidden=!MK;sous();grille()};
 X.xopen('Ajouter une machine','Choisissez la marque','<div class="mt-w"><div class="mt-g mt-sc" id="mc-g"></div><div class="mt-r"><button type="button" class="mt-bk" id="mc-bk" aria-label="Revenir" hidden><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="mt-s"><span class="mt-li"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></span><input id="mc-s" data-nogr data-sxq data-sxok="Chercher" data-sxvide="Aucune machine de ce nom" placeholder="Marque ou référence" aria-label="Chercher une machine" autocomplete="off"><button type="button" class="mt-sx" id="mc-sx" aria-label="Effacer la recherche" hidden>'+IC.croix+'</button></div></div></div>',
  '<button class="btn" data-xclose>Annuler</button>',function(){
  page(null);var s=$('#mc-s'),sx=$('#mc-sx');
  s.addEventListener('input',function(){q=s.value||'';sx.hidden=!q;grille()});sx.addEventListener('click',function(){s.value=q='';sx.hidden=true;grille()});
  s.pcListe=function(t){return t.trim()?PCMACH.cherche(t,function(k){return matCat(k)[1]}).filter(function(x){return !MK||x.m===MK}).slice(0,8).map(function(x){return {d:x.m+' '+x.r,s:x.p,k:x.id}}):[]};
  var prend=function(id){var x=LQ.filter(function(y){return y.id===id})[0];if(!x)return;X.xretour();setTimeout(function(){cb(x)},30)};
  s.addEventListener('pc-sxchoix',function(ev){var k=(ev.detail||{}).k;if(k)prend(k)});
  $('#mc-bk').addEventListener('click',function(){page(FAM?MK:null)});
  $('#mc-g').addEventListener('click',function(ev){var b=ev.target.closest('[data-mcmk],[data-mcfam],[data-mcm]');if(!b)return;
   if(b.dataset.mcmk)page(b.dataset.mcmk);else if(b.dataset.mcfam)page(MK,b.dataset.mcfam);else prend(b.dataset.mcm)})},true)}
window.PCMonMat={ouvrir:monMatOuvrir,poser:function(){mmPoser()},q:mmQ};
function lierMat(c){$$('#chx [data-mati]').forEach(function(b){b.addEventListener('click',function(){matFenetre(c,+b.dataset.mati)})});
 var a=$('#chx [data-matall]');if(a)a.addEventListener('click',function(){matTout(c)});
 [$('#ch-madd'),$('#chx [data-matadd]')].forEach(function(b){if(b)b.addEventListener('click',function(){matAjout(c)})})}
function recharger(o,sel){ouvrir(cur,o===undefined?ong:o);if(sel){var t=$(sel);if(t)t.scrollIntoView({block:'center'})}}

/* 8/12 idée 5 : la carte du chantier dit aussi ce qui reste à encaisser et la prochaine chose à faire */
function chPlus(c){if(!rfOn())return '';var f={},T=[];try{f=cfin(c)||{}}catch(e){}try{T=aFaireL(c)||[]}catch(e){}
 return (f.rest?'<i class="ch-px"><em>'+eur(f.rest)+'</em> à encaisser</i>':'')+(T.length?'<i class="ch-px">Ensuite : '+esc(T[0][2])+'</i>':'')}
function aFaireL(c){var a=avc(c),f=cfin(c);
 var T=[];var n=aPrevoir(c);if(c.st==='run'&&!c.pointSent)T.push(['trav','1','Point du jour à envoyer au client']);
 if(n)T.push(['four',n,'Fourniture'+(n>1?'s':'')+' à prévoir']);
 if(!c.fin.ht)T.push(['docs','+','Créer le devis de ce chantier']);
 else if(!c.fin.ac&&!(c.docs||[]).some(function(d){return d.ty==='ac'}))T.push(['fin','€','Facture d\'acompte à préparer']);
 if(a>=100&&f.rest&&!c.soldeCree)T.push(['fin','€','Facture de solde à préparer']);
 var P0=c.part;if(P0&&!P0.termine&&P0.ent.some(function(e){return !e.coupe})){var jf=joursAvant(accesFin(c));if(jf<=3)T.push(['equipe','!',jf<0?'Accès des entreprises dépassé : prolonger ou terminer':'Accès des entreprises jusqu\'au '+dt(accesFin(c))+' : on prolonge ?'])}
 var nl=nonLus(c);if(nl)T.push(['equipe',nl,nl>1?'Nouveaux messages des entreprises':'Nouveau message d\'une entreprise']);
 var sd=sitDu(c);if(sd)T.push(['fin','€','Facture de situation à préparer ('+sd+')']);
 var rc=resL(c).filter(function(r){return r.st==='corr'}).length;if(rc)T.push(['equipe',rc,rc>1?rc+' réserves corrigées à valider':'Une réserve corrigée à valider']);
 if(eqcOn(c)){var EJ=PCEQ.jours(c.id);if(EJ.length){var k0=EJ[0],q0=PCEQ.qui(c.id,k0),man=EJ.filter(function(k){return PCEQ.qui(c.id,k).length<PCEQ.besoin(c.id,k)});
  T.push(['agenda',q0.length||'!',PCEQ.relatif(k0)+' : '+(q0.length?q0.map(function(p){return p.n}).join(', '):'personne de l\'équipe')]);
  if(man.length)T.push(['agenda','!','Il manque du monde '+man.slice(0,3).map(PCEQ.jourCourt).join(', ')+(man.length>3?'…':'')])}}
 var Lv=liv(c).filter(function(x){return !x.passe});if(Lv.length)T.push(['four',Lv.length,'Livraison'+(Lv.length>1?'s':'')+' prévue'+(Lv.length>1?'s':'')+' · '+Lv[0].quand]);
 return T}
/* Le résumé : l'essentiel, ce qu'il reste à faire, le client */
function resume(c){var a=avc(c),f=cfin(c),o=dos(c),reel=(c.reel||[]).reduce(function(s,r){return s+num(r[1])},0);
 var T=aFaireL(c);
 var suite=c.st==='done'?'Chantier terminé.':a>=100?'Travaux finis : la facture de solde peut partir.':enCours(c);
 return '<div class="card ch-res"><span class="ring" style="--p:'+a+'"><span>'+a+'%</span></span><span class="tx"><b>Avancement</b><small>'+(typeof suite==='string'?suite:'En ce moment : '+esc(suite[0]).toLowerCase()+' ('+suite[2]+'\u00a0%)')+'</small></span></div>'+
  (c.fin.ht?'<div class="card"><div class="bar2"><span>Encaissé</span><div class="prog f"><i style="width:'+(f.ttc?Math.round((f.ttc-f.rest)/f.ttc*100):0)+'%"></i></div><b>'+eur(f.ttc-f.rest)+'</b><span>Achats</span><div class="prog f"><i style="width:'+(c.prev?Math.min(100,Math.round(reel/c.prev*100)):0)+'%"></i></div><b>'+eur(reel)+(c.prev?' / '+eur(c.prev):'')+'</b></div></div>':'')+
  (T.length?'<div><div class="sec-h"><h2>À faire</h2><span>touchez pour y aller</span></div><div class="ch-afaire">'+T.map(function(t){return '<button type="button" data-aller="'+t[0]+'"><span class="n">'+t[1]+'</span><span class="tx">'+esc(t[2])+'</span><span class="go">›</span></button>'}).join('')+'</div></div>':'')+
  dossierVrai(c)+(enVrai()&&monCh(c)&&!(o&&o.vrai)?relierHTML(c):cliCard(c,o,true));}
function cliCard(c,o,court){if(!o)return '<div class="card"><b>Client</b><p class="hint" style="margin-top:6px">Chantier importé avant ProClik : pas de fiche client.</p></div>';
 var adr=o.adr||o.v||'';
 return '<div class="card"><div class="ch-cli"><b>'+esc(o.prenom?o.prenom+' '+(o.nom||o.n):o.contact||o.n)+'</b>'+(o.contact&&!o.prenom?'<span>'+esc(o.n)+'</span>':'')+'<span>'+esc(adr)+'</span>'+(court?'':'<span>'+esc(o.tel||'')+(o.mail?' · '+esc(o.mail):'')+'</span>')+'</div>'+
  '<div class="ch-acts">'+[['tel','Appeler',IC.tel],['sms','SMS',IC.sms],['mail','E-mail',IC.mail],['route','Itinéraire',IC.route]].map(function(x){return '<button type="button" data-cact="'+x[0]+'"><span class="r">'+x[2]+'</span>'+x[1]+'</button>'}).join('')+'</div>'+
  (court?'':'<button class="btn" style="width:100%;margin-top:14px" data-chdos="'+c.dos+'">Ouvrir le dossier complet</button>')+'</div>';}

/* 7/12 20h RÈGLE Cyril : « tous les blocs noirs doivent correspondre à leur page et rien d'autre ».
   Chaque sous-page du chantier donne au bloc noir SON essentiel (lu par rf.js heroFiche via .ch-hero) ;
   data-go = le vrai bouton touché quand on appuie sur le bloc, data-cache = ce qui ferait doublon dans la page. */
function heroSous(c,o){var at=function(k,v){return v==null||v===''?'':' data-'+k+'="'+esc(String(v))+'"'},pl=function(n,m){return n>1?m+'s':m},H=function(x){return '<div class="ch-hero" hidden'+at('k',x.k)+at('n',x.n)+at('u',x.u)+at('s',x.s)+at('bar',x.bar)+at('go',x.go)+at('more',x.more)+at('cache',x.cache)+(x.mot?' data-mot="1"':'')+'></div>'};
 if(o==='trav'){var a=avc(c),su=enCours(c);return H({k:'Avancement',n:a,u:' %',s:c.st==='done'?'Chantier terminé':a>=100?'Travaux finis':su?'En ce moment : '+su[0].toLowerCase():'',bar:a,go:su?'[data-omod="'+su.i+'"]':'',cache:'#ch-trav>.trw-hd,#ch-trav>.prog'})}
 if(o==='four'){var F=c.four||[],ok=F.filter(function(x){return x[2]==='livré'||x[2]==='pris au dépôt'}).length,td=F.filter(function(x){return x[2]==='à prévoir'}).length,en=F.length-ok-td,ls=!!window.flistOn,rq=aReclamer(c).length;
  if(!F.length)return H({k:'Fournitures',n:'Aucune',mot:1,s:'Ajoutez les articles de ce chantier'});
  return H({k:ls?'Liste des fournitures':'Fournitures',n:F.length,u:' '+pl(F.length,'article'),s:[rq?rq+' à réclamer':'',td?td+' à prévoir':'',en?en+' en cours':'',ok?ok+' '+pl(ok,'prêt'):''].filter(Boolean).join(' · '),bar:Math.round(ok/F.length*100),go:ls?'':'#ch-flist',cache:ls?'#ch-four>.row':'#ch-flist,#ch-four.fo-rs>.row'})}
 if(o==='mat'){var M=matL(c),cnt=function(e){return M.filter(function(m){return m.st===e}).length},ok=cnt('ok');if(!M.length)return H({k:'Matériel du chantier',n:'Rien de prévu',mot:1,s:'Machines et outils à emporter'});
  return H({k:'Matériel du chantier',n:M.length,u:' '+pl(M.length,'outil'),s:[[cnt('pr'),'à prendre'],[cnt('lo'),'à louer'],[cnt('re'),cnt('re')>1?'loués':'loué'],[ok,'sur place']].filter(function(x){return x[0]}).map(function(x){return x[0]+' '+x[1]}).join(' · '),bar:Math.round(ok/M.length*100),cache:'.ch-mat>.sec-h'})}
 if(o==='notes'){var N=c.notes||[],l=N[N.length-1];return H({k:'Notes du chantier',n:N.length||'Aucune',u:N.length?' '+pl(N.length,'note'):'',mot:!N.length,s:l?'Dernière : '+String(l[1]).slice(0,60)+(String(l[1]).length>60?'…':''):'Touchez « Ajouter une note »'})}
 if(o==='photo'&&rfOn()&&phPiece(c)){var pp=phPiece(c),PL=(c.ph||[]).filter(function(x){return phCle(x)===pp}),qq=PL[PL.length-1],SL=phSel(c);return H({k:'Photos de la pièce',n:PL.length,u:' '+pl(PL.length,'photo'),s:SL?(SL.S.length?SL.S.length+' photo'+(SL.S.length>1?'s':'')+' choisie'+(SL.S.length>1?'s':''):'Touchez les photos à déplacer ou supprimer'):'Dernière : '+phQuand(qq[3])})}
 if(o==='photo'&&rfOn()){var P2=c.ph||[],q2=P2[P2.length-1];return H({k:'Photos du chantier',n:P2.length||'Aucune',u:P2.length?' '+pl(P2.length,'photo'):'',mot:!P2.length,s:q2?'Dernière : '+phCle(q2)+' · '+phHeure(q2[3]):'Touchez « Prendre une photo »',go:q2?'[data-php="'+esc(phCle(q2))+'"]':''})}
 if(o==='photo'){var P=c.ph||[],q=P[P.length-1];return H({k:'Photos du chantier',n:P.length||'Aucune',u:P.length?' '+pl(P.length,'photo'):'',mot:!P.length,s:q?'Dernière : '+q[0]:'Touchez « Ajouter une photo »',cache:'#ch-ph>.row',go:q?'[data-phv="'+(P.length-1)+'"]':''})}
 if(o==='plan')return H({k:'Plan du chantier',n:'Plan & cotes',mot:1,s:'Pièces, cotes et photos par mur',go:'[data-chplan],[data-openplan]'});
 if(o==='cli'){var oc=dos(c)||{},nc=oc.prenom?oc.prenom+' '+(oc.nom||oc.n||''):oc.contact||oc.n||c.n;return H({k:'Client',n:nc,mot:1,s:[oc.adr||oc.v||c.v||'',oc.tel||''].filter(Boolean).join(' · ')||c.v||''})}
 if(o==='docs'){var S=(c.scans||[]).length,D=c.docs||[],x=VD[c.dos],V=x?(x.docs||[]):[],dv=D.filter(function(d){return d.ty==='devis'||d.ty==='pre'}).length+V.filter(function(y){return y.type==='devis'}).length,fa=D.filter(function(d){return d.ty==='ac'||d.ty==='fact'||d.ty==='solde'}).length+V.filter(function(y){return y.type!=='devis'&&y.type!=='avoir'}).length,O;O=dos(c);if(!x&&O&&X.DOCS)(O.docs||[]).forEach(function(y){if(!X.DOCS[y]||y==='plan')return;if(y==='devis')dv++;else if(y==='acompte'||/fact/.test(y))fa++});var T=S+dv+fa;
  /* 7/12 21h11 Cyril « on voit que le nombre et rien d'autre » → le dernier document ajouté (appui = l'ouvrir), les comptes en dessous */
  var dr=(c.scans||[])[0],dd=D[D.length-1],der=dr?{t:[dr.t,dr.fo,String(dr.d||'').replace(/\s*·.*$/,'')].filter(Boolean).join(' · '),go:'[data-chsv="'+dr.id+'"]'}:dd?{t:[TYD[dd.ty],dd.d].filter(Boolean).join(' · '),go:'[data-cdoc="'+dd.id+'"]'}:null;
  var cpt=[S?S+' '+pl(S,'scanné'):'',dv?dv+' devis':'Pas encore de devis',fa?fa+' '+pl(fa,'facture'):''].filter(Boolean).join(' · ');
  return H({k:'Documents du chantier',n:T||'Aucun',u:T?' '+pl(T,'document'):'',mot:!T,s:der?'Dernier : '+der.t:cpt,more:der?cpt:'',go:der?der.go:T?'[data-chdos="cli"]':''})}
 if(o==='conv'){var P1=part(c),M1=P1.msgs||[],d1=M1[M1.length-1],ni1=(P1.ent||[]).length+(cliDe(c)?1:0),nl1=nonLus(c),nm1=d1?(d1.de==='moi'?'Vous':((P1.ent||[]).filter(function(e){return e.id===d1.de})[0]||{n:d1.de||''}).n):'';
  return H({k:'Conversation du chantier',n:M1.length||'Aucun',u:M1.length?' '+pl(M1.length,'message'):'',mot:!M1.length,s:(nl1?nl1+(nl1>1?' nouveaux messages':' nouveau message'):d1?'Dernier : '+nm1+(d1.h?' · '+String(d1.h).split(' · ').pop():''):'Avec les entreprises du chantier')+(ni1?' · '+ni1+(ni1>1?' personnes':' personne'):''),go:'[data-cvinv]'})}
 if(o==='equipe'){var Rq=resL(c),aR=Rq.filter(function(r){return r.st!=='val'}).length,cR=Rq.filter(function(r){return r.st==='corr'}).length,vR=resVieux(c).length;
  return H({k:'Réserves du chantier',n:aR||(Rq.length?'Toutes levées':'Aucune'),u:aR?' à reprendre':'',mot:!aR,s:[cR?cR+' à valider':'',vR?vR+' en retard':''].filter(Boolean).join(' · ')||(Rq.length?Rq.length+' '+pl(Rq.length,'réserve')+' en tout':'Un défaut ? Touchez Signaler'),go:cR?'[data-rtg="corr"]':vR?'[data-rtg="ouv"]':''})}
 if(o==='equipe-ancien'){var E=part(c).ent||[],rc=resL(c).filter(function(r){return r.st!=='ok'}).length,nl=nonLus(c);return H({k:'Chantier partagé',n:E.length||'Aucune',u:E.length?' '+pl(E.length,'entreprise'):'',mot:!E.length,s:rc?rc+' '+pl(rc,'réserve')+' en cours':'Rien à régler',go:rc?'[data-eqa]':''})}
 return ''}
function partie(c,o){return (rfOn()?heroSous(c,o):'')+partie0(c,o)}
function partie0(c,o){
 if(o==='trav')return travaux(c);
 if(o==='fin')return finances(c);
 /* 8/12 Cyril (capture d'un chantier sans fourniture) : « pas à jour avec le nouveau style » → sans fourniture, même page résumé
    (tuiles Livraisons, Matériel, Commander…) ; le bloc noir dit « Aucune » et le bouton Ajouter du bas ajoute le premier article */
 if(o==='four'&&rfOn()&&X.fourHTML&&!(c.four||[]).length)return fourVide(c)+fourDet(c,fourTuiles(c))+(c.st!=='done'?'<button type="button" id="ch-fscan" hidden data-outil data-oo="1" data-ol="Scanner" data-oi="scan">Scanner</button>':'')+'</div>';
 if(o==='four'&&rfOn()&&X.fourHTML&&(c.four||[]).length)return X.fourHTML(c)+(window.flistOn?'':fourDet(c,fourTuiles(c)))+(c.st!=='done'?'<button type="button" id="ch-fscan" hidden data-outil data-oo="1" data-ol="Scanner" data-oi="scan">Scanner</button>':'')+'</div>';
 if(o==='four')return (X.fourHTML?X.fourHTML(c)+achats(c)+'</div>':'')+(rfOn()?'<div class="ch-stg" style="margin-top:10px">'+matTuile(c).replace('fo-tu fo-mat','ch-st fo-mat').replace('fo-ti','ch-sti')+'</div>':'')+(window.PCPLAN&&PCPLAN.livHTML?PCPLAN.livHTML(c):'');
 if((o==='plan'||o==='cli'||o==='docs')&&enVrai()&&monCh(c)&&!(dos(c)&&dos(c).vrai))return relierHTML(c);
 if(o==='plan'&&dos(c)&&dos(c).vrai&&enVrai())return '<div id="ch-vplan" data-c="'+esc(c.dos)+'">'+planVraiHTML(c.dos)+'</div>';
 if(o==='mat')return materiel(c);
 if(o==='plan')return window.pcPlanCard?window.pcPlanCard(c):'<div class="card"><p class="hint">Pas de plan pour ce chantier.</p></div>';
 if(o==='agenda')return agenda(c);
 if(o==='notes')return notes(c);
 if(o==='photo')return photos(c);
 if(o==='cli')return cliCard(c,dos(c),false);
 if(o==='docs')return documents(c);
 if(o==='equipe')return equipe(c);
 if(o==='conv'){CVSEUL=1;try{return equipe(c)}finally{CVSEUL=0}}
 return '';}

/* ---------- 1/12 Cyril : le chantier en WIDGETS sur un seul écran (maquette validée) ----------
   Avancement, Finances, Fournitures, À faire, rubriques en petites tuiles, Prochains jours.
   Modifiables comme l'Accueil : appui long (ou « Modifier ») → « − » enlève, la pastille change la taille,
   glisser déplace, « + » ajoute, « OK » termine. Même disposition pour tous les chantiers (pc-chw1, suit les appareils).
   Le Scanner (en haut à droite) range bon de livraison, facture, devis fournisseur ou autre dans les Documents du chantier. */
var SVG=function(p,s){return '<svg viewBox="0 0 24 24" aria-hidden="true"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+'>'+p+'</svg>'};
var PW={cle2:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.6-.7-.7-2.6z"/>',sc:'<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',eur:'<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9"/>',
 box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
 truck:'<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
 fact:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',dev:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h3"/>',
 docs:'<path d="M8 7V3h9l3 3v11h-4"/><path d="M4 7h9l3 3v11H4z"/>',cam:'<rect x="3" y="7" width="18" height="13" rx="2.5"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8.5 7l1.5-2.5h4L15.5 7"/>',
 dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',cal:'<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',ed:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
 bulle:'<path d="M5 18.5V6.8A2.3 2.3 0 0 1 7.3 4.5h9.4A2.3 2.3 0 0 1 19 6.8v6.4a2.3 2.3 0 0 1-2.3 2.3H9z"/><path d="M9 9.5h6M9 12h4"/>',
 tool:'<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V5.5h6V8M3 13.5h18"/>',
 cle:'<circle cx="8" cy="15.5" r="4"/><path d="M10.9 12.6L19 4.5M15.5 8l2.5 2.5M13.3 10.2l2 2"/>'};
var CHWT={S:'Mini',P:'Petit',M:'Large',G:'Grand'};
function chwLarge(){try{return matchMedia('(min-width:700px)').matches}catch(e){return false}}
function chwTailles(k){var L=chwLarge();return k==='av'?['G','P','S','M']:k==='fin'||k==='four'?(L?['P','S','M','G']:['P','S','M']):k==='af'?['M','G']:k==='nx'?['G','M']:k==='conv'?['G','M','P','S']:k==='cle'?['S']:!L?['S']:(k==='r-plan'||k==='r-agenda'||k==='r-equipe'||k==='r-photo'||k==='r-notes')?['S','P','G']:['S','P']}
function chwT(C,k){var T=chwTailles(k);
 /* 7/12 23h24 Cyril (iPhone SE : « la conversation est cachée, le mieux c'est de réduire les fournitures ») : sur un petit téléphone,
    Fournitures passe en petite tuile (son chiffre reste en pastille) et la Conversation prend la largeur en bas */
 if(!chwLarge()&&rfOn()&&innerHeight<=700){if(k==='four')return innerHeight<=620?'S':'P';if(k==='conv')return innerHeight<=620?C.t[k]:'M'} /* 23h39 Cyril : SE 2/3 = Fournitures en grand (pas de case vide), petite tuile seulement sur le SE 1 */
 return T.indexOf(C.t[k])>=0?C.t[k]:T[0]}
function chwConf(){var c=X.lsGet('pc-chw1',null)||{},D=['av','fin','four'].concat(ONG.map(function(o){return 'r-'+o[0]}),['cle','conv','nx','af']);
 /* 1/12 20h16 Cyril : sans « À faire », Conversation et Prochains jours en grand, côte à côte sous les petites tuiles */
 if(c.v!==2)c={v:2,on:{af:false},t:{conv:'G',nx:'G'}};
 c.ordre=(c.ordre||[]).filter(function(k){return D.indexOf(k)>=0});
 /* 7/12 Cyril : code de la boîte à clé. Nouvelle petite tuile rangée juste après la dernière petite tuile (place libre), sans toucher au reste */
 if(c.ordre.length&&c.ordre.indexOf('cle')<0){var dr=-1;c.ordre.forEach(function(k,i){if(/^r-/.test(k))dr=i});c.ordre.splice(dr+1,0,'cle')}
 D.forEach(function(k){if(c.ordre.indexOf(k)<0)c.ordre.push(k)});
 c.on=c.on||{};c.t=c.t||{};if(!c.rg5){c.rg5=1;c.on['r-fin']=true;c.t['r-fin']='S'}D.forEach(function(k){if(c.on[k]==null)c.on[k]=!(k==='r-fin'||k==='r-four'||k==='af');if(!c.t[k])c.t[k]=chwTailles(k)[0]});return c}
function chwGarde(c){X.lsSet('pc-chw1',c);if(cur&&!ong)ouvrir(cur)}
var CHWE=false,CHWBLOQ=0;
/* icône d'un onglet ou d'un widget du chantier (tuiles des fenêtres) */
function icK(k){k=String(k).replace(/^r-/,'');var M={trav:IC.chantier,av:IC.chantier,agenda:IC.agenda,nx:IC.agenda,fin:IC.fact,four:IC.prod,plan:IC.plan,notes:IC.crayon,photo:IC.photo,cli:IC.equipe,docs:IC.docs,equipe:IC.equipe,conv:IC.sms,cle:IC.cadenas,af:IC.coche};return M[k]||IC.tout}
function chwNom(k){return k==='cle'?'Boîte à clé':k==='conv'?'Conversation':k==='av'?'Avancement':k==='fin'?'Finances':k==='four'?'Fournitures':k==='af'?'À faire':k==='nx'?'Prochains jours':(ONG.filter(function(o){return 'r-'+o[0]===k})[0]||[0,k])[1]}
function chwProchains(c){var L=[];
 if(eqcOn(c)){var en=(c.ouv||[]).filter(function(x){return x[2]<100})[0],EVC=evsCh(c),hh=function(t){t=String(t||'').split(':');return (+t[0])+' h'+(t[1]&&t[1]!=='00'?t[1]:'')};
  PCEQ.jours(c.id).slice(0,4).forEach(function(k){var q=PCEQ.qui(c.id,k),ev=EVC.filter(function(e){return e.d===k&&e.s&&e.e})[0];L.push({k:k,j:PCEQ.jourCourt(k),t:q.length?q.map(function(p){return p.n}).join(', '):'Personne de l\'équipe',s:(ev?hh(ev.s)+' – '+hh(ev.e):'8 h – 17 h')+(en?' · '+String(en[0]).toLowerCase():'')})})}
 liv(c).filter(function(x){return !x.passe}).forEach(function(x){L.push({k:(x.e&&x.e.d)||'',j:'',liv:1,t:x.t||'Livraison',s:x.quand||''})});
 return L.sort(function(a,b){return String(a.k).localeCompare(String(b.k))})}
function chwW(c,k,z,bad){var a=avc(c),f=cfin(c),n,h;
 if(k==='conv'){var P0=c.part||(c.st!=='done'?part(c):null)||{},M=P0.msgs||[],nl=nonLus(c),nomDe=function(m){return m.de==='moi'?'Vous':((P0.ent||[]).filter(function(e){return e.id===m.de})[0]||{n:m.de||''}).n};
  if(z==='S')return '<button type="button" class="chw chw-S chw-r" data-epk="conv" data-chwgo="equipe" data-chwconv><span class="chw-ri c5">'+IC.sms+'</span><span class="chw-rn">Conversation</span>'+(nl?'<i class="chw-b">'+nl+'</i>':'')+'</button>';
  var der=M[M.length-1],nbm=z==='G'?(chwLarge()?3:2):1;
  if(z==='M')return '<button type="button" class="chw chw-M chw-cv chw-cv1" data-epk="conv" data-chwgo="equipe" data-chwconv><span class="chw-l1"><b><span class="chw-cvi">'+SVG(PW.bulle)+'</span>Conversation</b>'+(nl?'<i class="chw-b chw-b2">'+nl+'</i>':'<span class="chw-tv">'+(M.length?'Lire ›':'Écrire ›')+'</span>')+'</span>'+
   (der?'<span class="chw-cvl"><b>'+esc(nomDe(der))+'</b> '+esc(der.t||'')+'</span>':'<span class="chw-cvl">Pas encore de message avec les entreprises.</span>')+'</button>';
  var cvs=z==='G'&&rfOn()&&innerHeight>620;if(cvs)nbm=12;/* 8/12 0h06 Cyril : la tuile defile si plusieurs messages, fondu haut/bas, appui = conversation en grand */
  return (cvs?'<div role="button" tabindex="0"':'<button type="button"')+' class="chw chw-'+z+' chw-cv'+(cvs?' chw-cvd':'')+'" data-epk="conv" data-chwgo="equipe" data-chwconv><span class="chw-l1"><b><span class="chw-cvi">'+SVG(PW.bulle)+'</span>Conversation</b>'+(nl?'<i class="chw-b chw-b2">'+nl+'</i>':'<span class="chw-tv">'+(M.length?'Lire ›':'Écrire ›')+'</span>')+'</span>'+
   (M.length?(cvs?'<span class="chw-cvs">':'')+M.slice(-nbm).map(function(m){var moi=m.de==='moi';return '<span class="chw-msg'+(moi?' moi':'')+'"><small>'+esc(nomDe(m))+(m.h?' · '+esc(String(m.h).split(' · ').pop()):'')+'</small><span>'+esc(m.t||'')+'</span></span>'}).join('')+(cvs?'</span><i class="chw-cvf h" aria-hidden="true"></i><i class="chw-cvf b" aria-hidden="true"></i>':''):'<p class="chw-vide">Pas encore de message avec les entreprises.</p>')+(cvs?'</div>':'</button>')}
 if(k==='cle'){var cd=String(c.cle||'').trim();return '<button type="button" class="chw chw-S chw-r chw-cle'+(cd?' on':'')+'" data-epk="cle" data-chwcle aria-label="'+(cd?'Code de la boîte à clé : '+esc(cd)+(c.cleOu?', '+esc(c.cleOu):'')+'. Touchez pour le changer':'Ajouter le code de la boîte à clé')+'"><span class="chw-ri c2">'+SVG(PW.cle)+'</span><span class="chw-rn">'+(cd?esc(cd):'Boîte à clé')+'</span></button>'}
 if(k==='av'&&z==='S')return '<button type="button" class="chw chw-S chw-r chw-avs" data-epk="av" data-chwgo="trav"><span class="chw-ri c3"><b>'+a+'%</b></span><span class="chw-rn">Avancement</span></button>';
 if(k==='av'){var suite=c.st==='done'?'Chantier terminé':a>=100?'Travaux finis':(c.ouv||[]).filter(function(x){return x[2]<100})[0];
  return '<button type="button" class="chw chw-'+z+' chw-av" data-epk="av" data-chwgo="trav"><span class="chw-cap">Avancement</span><span class="ring" style="--p:'+a+'"><span>'+a+'%</span></span><small>'+(typeof suite==='string'?esc(suite):suite?'En ce moment :<br>'+esc(suite[0]).toLowerCase():'')+'</small></button>'}
 if(k==='fin'&&z==='G'){var reel=(c.reel||[]).reduce(function(s2,r){return s2+num(r[1])},0),pe=f.ttc?Math.round((f.ttc-f.rest)/f.ttc*100):0;
  return '<button type="button" class="chw chw-G chw-gr" data-epk="fin" data-chwgo="fin"><span class="chw-l1"><b>Finances</b><span class="chw-i c4">'+SVG(PW.eur)+'</span></span>'+
   (c.fin.ht?'<span class="chw-n">'+Math.round(f.ttc-f.rest).toLocaleString('fr-FR')+'<small>€</small></span><small>encaissé sur '+eur(f.ttc).replace(/,\d\d/,'')+' TTC</small>'+
   '<span class="chw-bar"><i style="width:'+pe+'%"></i></span><span class="chw-kv"><span>À encaisser</span><b>'+eur(f.rest)+'</b></span><span class="chw-kv"><span>Achats</span><b>'+eur(reel)+(c.prev?' / '+eur(c.prev):'')+'</b></span>'+(window.PCMARGE?(function(){var m=PCMARGE.ch(c);return '<span class="chw-kv pcm-kv'+(m.reste<0?' neg':'')+'"><span>Il vous reste</span><b>'+eur(m.reste)+' HT</b></span>'})():''):'<small>Pas encore de devis</small>')+'</button>'}
 if(k==='four'&&z==='G'){var FL=((c.four||[]).concat(c.extra||[])).filter(function(x){return x[2]==='à prévoir'}),lv2=liv(c).filter(function(x){return !x.passe})[0];
  return '<button type="button" class="chw chw-G chw-gr" data-epk="four" data-chwgo="four"><span class="chw-l1"><b>Fournitures</b><span class="chw-i c2">'+SVG(PW.box)+'</span></span>'+
   (aReclamer(c).length?'<small class="chw-rq">'+aReclamer(c).length+' à réclamer</small>':'')+(FL.length?'<small>'+FL.length+' à prévoir</small>'+FL.slice(0,4).map(function(x){return '<span class="chw-kv"><span>'+esc(x[0])+'</span><b>'+esc(x[1]==null?'':String(x[1]))+'</b></span>'}).join(''):'<small>Rien à prévoir</small>')+
   (lv2?'<span class="chw-kv chw-lv">'+SVG(PW.truck,16)+'<span>'+esc(lv2.t||'Livraison')+'</span><b>'+esc(lv2.quand||'')+'</b></span>':'')+'</button>'}
 if((k==='fin'||k==='four')&&z==='S'){var nb0=k==='four'?aPrevoir(c):(function(){var Z=window.PCMARGE&&PCMARGE.detail?PCMARGE.detail(c):null;return Z&&cliky()?Z.aLire.length:0})();/* 9/12 Finances : nombre = BL / factures à lire par Cliky */
  return '<button type="button" class="chw chw-S chw-r" data-epk="'+k+'" data-chwgo="'+k+'"><span class="chw-ri '+(k==='fin'?'c4':'c2')+'">'+(k==='fin'?SVG(PW.eur):SVG(PW.box))+'</span><span class="chw-rn">'+(k==='fin'?'Finances':'Fournitures')+'</span>'+(nb0?'<i class="chw-b">'+nb0+'</i>':'')+'</button>'}
 if(k==='fin'){n=c.fin.ht?Math.round(f.ttc-f.rest):null;
  return '<button type="button" class="chw chw-'+z+'" data-epk="fin" data-chwgo="fin"><span class="chw-h"><span class="chw-i c4">'+SVG(PW.eur)+'</span><span class="chw-n">'+(n==null?'—':n.toLocaleString('fr-FR')+'<small>€</small>')+'</span></span><span><b>Finances</b><small>'+(c.fin.ht?'encaissé sur '+eur(f.ttc).replace(/,\d\d/,''):(function(){var Z=window.PCMARGE&&PCMARGE.detail?PCMARGE.detail(c):null;return Z&&Z.tot?'dépensé '+eur(Z.tot).replace(/,\d\d/,'')+' HT':'pas encore de devis'})())+'</small>'+(c.fin.ht&&window.PCMARGE?(function(){var m=PCMARGE.ch(c);return '<small class="pcm-pt'+(m.reste<0?' neg':'')+'">il vous reste <b>'+eur(m.reste).replace(/,\d\d/,'')+' HT</b></small>'})():'')+'</span></button>'}
 if(k==='four'){n=aPrevoir(c);var lv=liv(c).filter(function(x){return !x.passe})[0],rq=aReclamer(c).length;
  return '<button type="button" class="chw chw-'+z+'" data-epk="four" data-chwgo="four"'+(rq?' aria-label="Fournitures : '+rq+' à réclamer"':'')+'>'+(rq?'<i class="chw-b">'+rq+'</i>':'')+'<span class="chw-h"><span class="chw-i c2">'+SVG(PW.box)+'</span><span class="chw-n">'+(n||(c.four||[]).length)+'</span></span><span><b>Fournitures</b><small>'+(n?'à prévoir':(c.four||[]).length?'tout est prêt':'rien à prévoir')+(lv?' · livr. '+esc(String(lv.quand||'').split(' ')[0].slice(0,3))+'.':'')+'</small>'+(function(){var M=matL(c),m=M.filter(function(x){return x.st!=='ok'}).length;/* 7/12 23h Cyril : différencier fournitures et matériel → ligne à part, le grand chiffre reste celui des fournitures */return M.length?'<small class="chw-mt">'+SVG(PW.tool,12)+(m?m+' outil'+(m>1?'s':'')+' à préparer':'matériel prêt')+'</small>':''})()+'</span></button>'}
 if(k==='af'){var T=aFaireL(c),m=z==='G'?4:2;
  return '<div class="chw chw-'+z+' chw-af" data-epk="af"><span class="chw-l1"><b>À faire</b><button type="button" class="chw-tv" data-chwaf>'+(T.length>m?T.length+' · tout voir ›':T.length?'':'')+'</button></span>'+
   (T.length?T.slice(0,m).map(function(t){return '<button type="button" class="chw-li" data-aller="'+t[0]+'"><span class="k">'+t[1]+'</span><span class="tx">'+esc(t[2])+'</span><span class="go">›</span></button>'}).join(''):'<p class="chw-vide">Rien d\'urgent sur ce chantier.</p>')+'</div>'}
 if(k==='nx'){var P=chwProchains(c),m2=z==='G'?3:1;
  return '<div class="chw chw-'+z+' chw-nx" data-epk="nx"><span class="chw-l1"><b>Prochains jours</b><button type="button" class="chw-tv" data-chwgo="agenda">'+(P.length>m2?(z==='G'&&!chwLarge()?'+'+(P.length-m2)+' ›':(P.length-m2)+' de plus ›'):'Planning ›')+'</button></span>'+
   (P.length?P.slice(0,m2).map(function(p){var jj=String(p.j||'').split(' ');return '<button type="button" class="chw-pj" data-chwgo="'+(p.liv?'four':'agenda')+'"><span class="d">'+(p.liv?SVG(PW.truck,18):'<b>'+esc(jj[0]||'')+'</b>'+esc(jj[1]||''))+'</span><span class="tx"><b>'+esc(p.t)+'</b><small>'+esc(p.s)+'</small></span></button>'}).join(''):'<p class="chw-vide">Rien de prévu pour l\'instant.</p>')+'</div>'}
 var o=k.slice(2),nm=chwNom(k),b=bad[o];
 if(z==='G')return chwGrand(c,k,o,nm,b);
 if(z==='P'){var inf=chwInfo(c,o),CO2={trav:'c3',agenda:'c1',cli:'c1',docs:'c4',equipe:'c5'};
  return '<button type="button" class="chw chw-P chw-rc" data-epk="'+k+'" data-chwgo="'+o+'"><span class="chw-h"><span class="chw-i chw-ri '+(CO2[o]||'')+'">'+(IC[o]||'')+'</span><span class="chw-n">'+inf[0]+'</span></span><span><b>'+esc(nm)+'</b><small>'+esc(inf[1])+'</small></span>'+(b?'<i class="chw-b">'+b+'</i>':'')+'</button>'}
 if(o==='fin'&&rfOn()&&c.fin&&c.fin.ht&&window.PCMARGE){var mg=PCMARGE.ch(c);return '<button type="button" class="chw chw-S chw-r chw-rg" data-epk="'+k+'" data-chwgo="fin">'+rentaBarre(c,1)+'<span class="chw-rgt"><b class="chw-rgv'+(mg.reste<0?' neg':'')+'">'+(mg.reste<0?'−':'')+Math.abs(mg.pct)+' %</b><small class="chw-rgp">'+(mg.reste<0?'perte':'reste')+'</small></span></button>'}
 var CO={trav:'c3',agenda:'c1',cli:'c1',docs:'c4',equipe:'c5'};
 /* Cyril 7/12 : le nombre quand il y en a (photos, notes, documents, entreprises, jours prévus), en gris discret ; le rouge reste pour ce qui demande une action */
 var nb=!b&&/^(photo|notes|docs|equipe|agenda|mat)$/.test(o)?parseInt(chwInfo(c,o)[0],10)||0:0;
 return '<button type="button" class="chw chw-S chw-r" data-epk="'+k+'" data-chwgo="'+o+'"'+(nb?' aria-label="'+esc(nm)+' : '+nb+'"':'')+'><span class="chw-ri '+(CO[o]||'')+'">'+(IC[o]||'')+'</span><span class="chw-rn">'+esc(nm)+'</span>'+(b?'<i class="chw-b">'+b+'</i>':nb?'<i class="chw-nb">'+nb+'</i>':'')+'</button>'}
/* le chiffre et la petite phrase d'une rubrique en carte */
function chwInfo(c,o){var L,x;
 if(o==='trav'){x=(c.ouv||[]).filter(function(y){return y[2]<100})[0];return [avc(c)+'<small>%</small>',x?'en ce moment : '+String(x[0]).toLowerCase():'travaux finis']}
 if(o==='agenda'){L=chwProchains(c);x=L[0];return [L.length||'—',x?(x.liv?x.t:String(x.j||'')+' · '+x.t):'rien de prévu']}
 if(o==='plan'){L=pieceNoms(c);return [L.length||'—',L.length?(L.length>1?'pièces · ':'pièce · ')+L.slice(0,2).join(', '):'touchez pour l\'ouvrir']}
 if(o==='notes'){L=c.notes||[];x=L[L.length-1];return [L.length,x?String(Array.isArray(x)?x[1]||x[0]:x.t||''):'aucune note']}
 if(o==='mat'){L=matL(c);x=L.filter(function(m){return m.st!=='ok'}).length;return [L.length||'—',L.length?(x?x+' à préparer':'tout est prêt'):'rien de prévu']}
 if(o==='photo'){L=c.ph||[];return [L.length,L.length?(L.length>1?'photos du chantier':'photo du chantier'):'aucune photo']}
 if(o==='cli'){x=dos(c);return ['',x?(x.prenom?x.prenom+' '+(x.nom||''):x.contact||x.n||c.n)+(c.v?' · '+c.v:''):c.n]}
 if(o==='docs'){L=(c.docs||[]).length+(c.scans||[]).length;return [L,L?(L>1?'documents':'document'):'aucun document']}
 if(o==='equipe'){L=((c.part||(c.st!=='done'?part(c):null)||{}).ent||[]).length;if(rfOn()){x=resL(c).filter(function(r){return r.st==='corr'}).length;var xo=resOuv(c);return [L||'—',x?(x>1?x+' réserves à valider':'1 réserve à valider'):xo?(xo>1?xo+' réserves en cours':'1 réserve en cours'):(L>1?'entreprises sur le chantier':'entreprise sur le chantier')]}x=nonLus(c);return [L||'—',x?(x>1?x+' nouveaux messages':'1 nouveau message'):(L>1?'entreprises sur le chantier':'entreprise sur le chantier')]}
 return ['','']}
function chwGrand(c,k,o,nm,b){var h='',tete='<span class="chw-l1"><b>'+esc(o==='equipe'?'Conversation':nm)+'</b>'+(b?'<i class="chw-b chw-b2">'+b+'</i>':'<span class="chw-ri2">'+(IC[o]||'')+'</span>')+'</span>';
 if(o==='agenda'){var P=chwProchains(c);h=P.length?P.slice(0,4).map(function(p){var jj=String(p.j||'').split(' ');return '<span class="chw-pj"><span class="d">'+(p.liv?SVG(PW.truck,18):'<b>'+esc(jj[0]||'')+'</b>'+esc(jj[1]||''))+'</span><span class="tx"><b>'+esc(p.t)+'</b><small>'+esc(p.s)+'</small></span></span>'}).join(''):'<p class="chw-vide">Rien de prévu pour l\'instant.</p>'}
 else if(o==='plan'){var pc=window.pcPlanCard&&!(dos(c)&&dos(c).vrai)?window.pcPlanCard(c):'',sv=pc.match(/<svg[\s\S]*?<\/svg>/g);h=sv?'<span class="chw-plan pcplan">'+sv.join('')+'</span>':'<p class="chw-vide">Touchez pour ouvrir le plan du chantier.</p>'}
 else if(o==='equipe'){var M=(c.part&&c.part.msgs)||[];h=M.length?M.slice(-3).map(function(m){var moi=m.de==='moi';return '<span class="chw-msg'+(moi?' moi':'')+'"><small>'+esc(moi?'Vous':((c.part.ent||[]).filter(function(e){return e.id===m.de})[0]||{n:m.de||''}).n)+(m.h?' · '+esc(String(m.h).split(' · ').pop()):'')+'</small><span>'+esc(m.t||'')+'</span></span>'}).join(''):'<p class="chw-vide">Pas encore de message avec les entreprises.</p>'}
 else if(o==='photo'){var PH=(c.ph||[]).filter(function(x){return x[2]}).slice(-4);h=PH.length?'<span class="chw-phs">'+PH.map(function(x){return '<i style="background-image:url('+x[2]+')"></i>'}).join('')+'</span>':'<p class="chw-vide">Aucune photo pour l\'instant.</p>'}
 else if(o==='notes'){var N=(c.notes||[]).slice(-3);h=N.length?N.map(function(x){var t=Array.isArray(x)?x[1]||x[0]:(x.t||x.txt||'');return '<span class="chw-kv"><span>'+esc(String(t))+'</span></span>'}).join(''):'<p class="chw-vide">Aucune note pour l\'instant.</p>'}
 return '<button type="button" class="chw chw-G chw-gr" data-epk="'+k+'" data-chwgo="'+o+'">'+tete+'<span class="chw-gc">'+h+'</span></button>'}
function chwHTML(c,bad){var e=etat(c),C=chwConf();
 var h='<div class="chw-tete"><button class="chw-rd" id="ch-back" type="button" aria-label="Tous les chantiers">'+SVG(PW.back)+'</button><div class="chw-t"><small><i class="chw-dot '+e[1]+'"></i>'+esc(e[0])+' · '+esc(c.v||'')+'</small><b>'+esc(c.n)+'</b></div>'+
  (CHWE?'<button type="button" class="chw-rd" data-chwplus aria-label="Ajouter un widget">'+SVG(PW.plus)+'</button><button type="button" class="chw-ok" data-chwok>OK</button>':
   '<button type="button" class="chw-rd chw-scan" data-chscan aria-label="Scanner pour ce chantier">'+SVG(PW.sc)+'</button>')+'</div>';
 h+='<div class="chw-g'+(CHWE?' ep-edit':'')+'">'+C.ordre.filter(function(k){return C.on[k]}).map(function(k){return chwW(c,k,chwT(C,k),bad)}).join('')+'</div>';
 return h}
function chwDecore(){if(!CHWE)return;var C=chwConf();
 $$('#chx .chw-g [data-epk]').forEach(function(el,i){var k=el.getAttribute('data-epk'),T=chwTailles(k);el.style.setProperty('--ep-dl',(-(i%5)*.07)+'s');
  el.insertAdjacentHTML('beforeend','<span role="button" tabindex="0" class="ep-ed-x" data-chwx="'+k+'" aria-label="Enlever '+esc(chwNom(k))+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12h10"/></svg></span>'+
   (T.length>1?'<span role="button" tabindex="0" class="ep-ed-tz" data-chwtz="'+k+'">'+CHWT[chwT(C,k)]+'</span>':''))})}
function chwEdition(on){CHWE=!!on;document.documentElement.classList.toggle('chw-edition',CHWE);try{if(CHWE&&navigator.vibrate)navigator.vibrate(12)}catch(e){}if(cur&&!ong)ouvrir(cur)}
function chwAjouter(){var C=chwConf(),L=C.ordre.filter(function(k){return !C.on[k]});
 /* 8/12 Cyril : toutes les fenêtres en tuiles (même aspect sur SE et iPad, pages si trop de widgets) */
 if(rfOn()){var T=L.length?L.map(function(k){return '<button type="button" class="rs-t rs-b" data-chwaj="'+k+'"><span class="rs-i">'+icK(k)+'</span><b>'+esc(chwNom(k))+'</b><small>Le mettre en haut</small></button>'}):['<div class="rs-t rs-b vide"><span class="rs-i">'+IC.coche+'</span><b>Tout est déjà là</b><small>Tous les widgets sont sur la page</small></div>'];
  ivGrille('Ajouter un widget',L.length?'Touchez celui que vous voulez':'Rien à ajouter',T,function(){$$('#xsheet [data-chwaj]').forEach(function(b){b.addEventListener('click',function(){var C2=chwConf(),k=b.dataset.chwaj;C2.ordre.splice(C2.ordre.indexOf(k),1);C2.ordre.unshift(k);C2.on[k]=true;X.xclose();chwGarde(C2)})})},{keep:false});return}
 X.xopen('Ajouter un widget',L.length?'Touchez celui que vous voulez : il se met en haut':'Tous les widgets sont déjà sur la page',
  '<div class="chw-aj">'+L.map(function(k){return '<button type="button" class="btn" data-chwaj="'+k+'">'+esc(chwNom(k))+'</button>'}).join('')+'</div>','<button class="btn go" data-xclose style="width:100%">Fermer</button>',
  function(){$$('[data-chwaj]').forEach(function(b){b.addEventListener('click',function(){var C2=chwConf(),k=b.dataset.chwaj;C2.ordre.splice(C2.ordre.indexOf(k),1);C2.ordre.unshift(k);C2.on[k]=true;X.xclose();chwGarde(C2)})})})}
/* appuis : appui long = modifier ; en modification, glisser = déplacer */
var CHLP=null,CHDR=null;
function chwBloc(t){var g=t&&t.closest&&t.closest('#chx .chw-g');return g?t.closest('[data-epk]'):null}
document.addEventListener('pointerdown',function(e){if(e.button>0||ong)return;var el=chwBloc(e.target);if(!el||e.target.closest('.ep-ed-x,.ep-ed-tz'))return;var p={x:e.clientX,y:e.clientY};
 if(CHWE){CHLP={el:el,p:p,id:e.pointerId,drag:true};return}
 CHLP={el:el,p:p,id:e.pointerId,t:setTimeout(function(){if(!CHLP)return;CHLP=null;CHWBLOQ=Date.now();chwEdition(true)},480)}},true);
document.addEventListener('pointermove',function(e){var p={x:e.clientX,y:e.clientY};if(CHDR){e.preventDefault();chwBouge(p);return}if(!CHLP||e.pointerId!==CHLP.id)return;
 if(Math.abs(p.x-CHLP.p.x)+Math.abs(p.y-CHLP.p.y)>8){if(CHLP.drag)chwDebut(CHLP.el,CHLP.p,p);else clearTimeout(CHLP.t);CHLP=null}},{capture:true,passive:false});
function chwFinP(){if(CHLP&&CHLP.t)clearTimeout(CHLP.t);CHLP=null;if(CHDR)chwFinDrag()}
document.addEventListener('pointerup',chwFinP,true);document.addEventListener('pointercancel',chwFinP,true);
document.addEventListener('touchmove',function(e){if(CHDR)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',function(e){if(chwBloc(e.target))e.preventDefault()},true);
function chwDebut(el,p0,p){var r=el.getBoundingClientRect(),gh=el.cloneNode(true);$$('.ep-ed-x,.ep-ed-tz',gh).forEach(function(x){x.remove()});
 var f=document.createElement('div');f.className='chw-flot';gh.style.cssText='width:'+r.width+'px;height:'+r.height+'px;margin:0';f.appendChild(gh);f.style.cssText='left:'+r.left+'px;top:'+r.top+'px';document.body.appendChild(f);
 CHDR={k:el.getAttribute('data-epk'),f:f,dx:p0.x-r.left,dy:p0.y-r.top,cible:null,t:0};el.classList.add('ep-ed-src');chwBouge(p)}
function chwBouge(p){CHDR.f.style.left=(p.x-CHDR.dx)+'px';CHDR.f.style.top=(p.y-CHDR.dy)+'px';
 var t=chwBloc(document.elementFromPoint(p.x,p.y)),k=t&&t.getAttribute('data-epk');if(!k||k===CHDR.k){CHDR.cible=null;clearTimeout(CHDR.t);return}
 if(k===CHDR.cible)return;CHDR.cible=k;clearTimeout(CHDR.t);
 CHDR.t=setTimeout(function(){if(!CHDR||CHDR.cible!==k)return;var C=chwConf(),o=C.ordre,a=o.indexOf(CHDR.k),b=o.indexOf(k);if(a<0||b<0)return;o.splice(a,1);o.splice(o.indexOf(k)+(a<b?1:0),0,CHDR.k);CHDR.cible=null;X.lsSet('pc-chw1',C);ouvrir(cur);var s=$('#chx [data-epk="'+CHDR.k+'"]');if(s)s.classList.add('ep-ed-src')},170)}
function chwFinDrag(){var D=CHDR;CHDR=null;clearTimeout(D.t);var s=$('#chx .ep-ed-src');if(s){var r=s.getBoundingClientRect();D.f.style.left=r.left+'px';D.f.style.top=r.top+'px'}
 setTimeout(function(){D.f.remove();$$('#chx .ep-ed-src').forEach(function(x){x.classList.remove('ep-ed-src')})},s?170:0)}
document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-chwx],[data-chwtz]');
 if(x&&CHWE){e.preventDefault();e.stopPropagation();var C=chwConf();if(x.dataset.chwx){C.on[x.dataset.chwx]=false}else{var k=x.dataset.chwtz,T=chwTailles(k);C.t[k]=T[(T.indexOf(chwT(C,k))+1)%T.length]}chwGarde(C);return}
 if((CHWE||Date.now()-CHWBLOQ<600)&&chwBloc(e.target)){e.preventDefault();e.stopPropagation()}},true);
function chwLier(c){var id=c.id;
 $$('#chx [data-chwgo]').forEach(function(b){b.addEventListener('click',function(){if(CHWE)return;if(b.hasAttribute('data-chwconv')){EQT='conv';if(rfOn()){ouvrir(id,'conv');return}}ouvrir(id,b.dataset.chwgo)})});
 $$('#chx .chw-cvs').forEach(function(L){var T=L.parentNode,f=function(){var h=L.scrollHeight-L.clientHeight>2,t=h&&L.scrollTop>2,b=h&&L.scrollTop<L.scrollHeight-L.clientHeight-2;T.classList.toggle('ht',t);T.classList.toggle('hb',b);T.style.setProperty('--cvt',L.offsetTop+'px');T.style.setProperty('--cvb',(T.clientHeight-L.offsetTop-L.clientHeight)+'px')};L.scrollTop=L.scrollHeight;f();L.addEventListener('scroll',f,{passive:true});requestAnimationFrame(function(){L.scrollTop=L.scrollHeight;f()})});
 $$('#chx .chw-cvd').forEach(function(b){b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}})});
 var af=$('#chx [data-chwaf]');if(af)af.addEventListener('click',function(){var T=aFaireL(c);if(rfOn()){ivGrille('À faire',c.n,T.length?T.map(function(t){var o=ONG.filter(function(x){return x[0]===t[0]})[0];return '<button type="button" class="rs-t rs-b" data-aller2="'+t[0]+'"><span class="rs-i">'+icK(t[0])+'</span><b>'+esc(t[2])+'</b><small>'+esc(o?o[1]:'')+'</small></button>'}):['<div class="rs-t rs-b vide"><span class="rs-i">'+IC.coche+'</span><b>Rien à faire</b><small>Tout est à jour</small></div>'],function(){$$('#xsheet [data-aller2]').forEach(function(b){b.addEventListener('click',function(){X.xclose();ouvrir(id,b.dataset.aller2)})})},{keep:false});return}X.xopen('À faire',c.n,'<div class="ch-afaire">'+T.map(function(t){return '<button type="button" data-aller2="'+t[0]+'"><span class="n">'+t[1]+'</span><span class="tx">'+esc(t[2])+'</span><span class="go">›</span></button>'}).join('')+'</div>','<button class="btn go" data-xclose style="width:100%">Fermer</button>',function(){$$('[data-aller2]').forEach(function(b){b.addEventListener('click',function(){X.xclose();ouvrir(id,b.dataset.aller2)})})})});
 var m=$('#chx [data-chwmod]');if(m)m.addEventListener('click',function(){chwEdition(true)});
 var ok=$('#chx [data-chwok]');if(ok)ok.addEventListener('click',function(){chwEdition(false)});
 var pl=$('#chx [data-chwplus]');if(pl)pl.addEventListener('click',chwAjouter);
 var sc=$('#chx [data-chscan]');if(sc)sc.addEventListener('click',function(){scanDirect(c)});
 var ck=$('#chx [data-chwcle]');if(ck)ck.addEventListener('click',function(){if(!CHWE)cleFenetre(c)});
 chwDecore();chwRemplir()}
/* 7/12 Cyril : « un endroit pour mettre le code de la boîte à clé ». Une fenêtre, un champ, Enregistrer : on revient sur la page du chantier */
/* 7/12 Cyril : « un dessin style ProClik de la boîte à clé, on pourra mettre directement les numéros dedans ».
   Boîte à code en trait fin (anse en haut, molettes noires comme le bloc du haut, couvercle en bas) ; les chiffres du code
   s'écrivent dans les molettes. Le vrai champ est posé (invisible) sur les molettes : on touche les chiffres pour écrire. */
function cleDessin(cd){cd=String(cd||'');var court=/^[0-9A-Za-z]{0,6}$/.test(cd),n=court?Math.max(4,cd.length):1,W=240,
  mw=n>4?20:30,gap=n>4?5:8,tot=court?n*mw+(n-1)*gap:144,x0=(W-tot)/2,h='';
 if(court)for(var i=0;i<n;i++){var ch=cd.charAt(i),x=x0+i*(mw+gap);
  h+='<rect class="m" x="'+x+'" y="104" width="'+mw+'" height="50" rx="10"/><path class="r" d="M'+(x+6)+' 112h'+(mw-12)+'M'+(x+6)+' 146h'+(mw-12)+'"/>'+
   '<text x="'+(x+mw/2)+'" y="'+(n>4?135:137)+'" class="'+(ch?'c':'c v')+(n>4?' s':'')+'">'+(ch?esc(ch):'–')+'</text>'}
 else h='<rect class="m" x="'+x0+'" y="104" width="'+tot+'" height="50" rx="12"/><text x="'+(W/2)+'" y="136" class="c l">'+esc(cd.length>10?cd.slice(0,9)+'…':cd)+'</text>';
 return '<svg class="ch-cle-svg" viewBox="0 0 240 250" aria-hidden="true">'+
  '<path class="t" d="M84 62V44a36 36 0 0 1 72 0v18"/><path class="t" d="M96 62V46a24 24 0 0 1 48 0v16"/>'+
  '<rect class="t b" x="24" y="62" width="192" height="176" rx="34"/>'+
  '<rect class="t" x="38" y="88" width="164" height="82" rx="20"/>'+h+
  '<rect class="t" x="70" y="186" width="100" height="34" rx="12"/><path class="t" d="M110 203h20"/>'+
  '</svg>'}
function cleFenetre(c){var cd=String(c.cle||''),PL=(c.clePh||[]).slice(),MAXP=5;
 X.xopen('Boîte à clé',c.n+(c.v?' · '+c.v:''),'<div class="ch-cle"><div class="ch-cle-des"><span class="ch-cle-dz">'+cleDessin(cd)+'<input id="ch-cle-in" aria-label="Code de la boîte à clé" inputmode="tel" data-sxcode autocomplete="off" spellcheck="false" maxlength="16" value="'+esc(cd)+'"></span><span class="ch-cle-dt"><b>Code de la boîte</b><button type="button" class="ch-cle-ec" id="ch-cle-ec"><span class="v">'+(cd?'Changer le code':'Écrire le code')+'</span><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg></button></span></div>'+
  '<label class="field">Où est la boîte<input id="ch-cle-ou" autocomplete="off" placeholder="Ex. : à gauche du portail" maxlength="80" value="'+esc(String(c.cleOu||''))+'"></label>'+
  '<div class="ch-cle-ph" id="ch-cle-ph"></div>'+
  '<p class="hint">Il s\'affiche sur la page du chantier, pour vous et pour ceux qui ont accès à ce chantier. Laissez le code vide pour l\'enlever.</p></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ch-cle-ok">Enregistrer</button>',function(){
  /* 7/12 Cyril : « une tuile avec la miniature de la photo ; quand on clique dessus elle s'ouvre en grand » (plusieurs d'un coup, règle du 3/12) */
  function vue(){var z=$('#ch-cle-ph');if(!z)return;
   z.innerHTML=PL.map(function(u,k){return '<span class="ch-cle-t"><button type="button" class="ch-cle-im" data-clez="'+k+'" aria-label="Voir la photo '+(k+1)+' en grand" style="background-image:url('+u+')"></button><button type="button" class="chs-del" data-cledel="'+k+'" aria-label="Retirer la photo '+(k+1)+'">×</button></span>'}).join('')+
    (PL.length<MAXP?'<button type="button" class="ch-cle-t ch-cle-add" id="ch-cle-add"><span class="chw-ri">'+IC.photo+'</span><b>'+(PL.length?'Ajouter':'Photo de la boîte')+'</b></button>':'');
   $$('#ch-cle-ph [data-cledel]').forEach(function(b){b.addEventListener('click',function(){PL.splice(+b.dataset.cledel,1);vue()})});
   $$('#ch-cle-ph [data-clez]').forEach(function(b){b.addEventListener('click',function(){cleGrand(PL,+b.dataset.clez)})});
   var ad=$('#ch-cle-add');if(ad)boutonFichier(ad,'cle-ph','image/*',false,true,function(F){var place=MAXP-PL.length;F.slice(0,place).forEach(function(f){cleReduire(f,function(u){if(u&&PL.length<MAXP){PL.push(u);vue()}})});if(F.length>place)X.toast('5 photos au plus','Les premières sont gardées.')})}
  vue();
  var ec=$('#ch-cle-ec');if(ec)ec.addEventListener('click',function(){var i=$('#ch-cle-in');if(!i)return;if(!(window.PCSaisie&&PCSaisie.ouvre(i)))i.focus()});
  var ci=$('#ch-cle-in'),dz=$('.ch-cle-dz');if(ci&&dz){var maj=function(){var v=ci.value.trim(),sv=$('.ch-cle-svg',dz),t=$('#ch-cle-ec span');if(sv)sv.outerHTML=cleDessin(v);if(t)t.textContent=v?'Changer le code':'Écrire le code'};ci.addEventListener('input',maj);ci.addEventListener('change',maj)}
  var ok=$('#ch-cle-ok');if(ok)ok.addEventListener('click',function(){var v=String(($('#ch-cle-in')||{}).value||'').trim().slice(0,16);
   var w=String(($('#ch-cle-ou')||{}).value||'').trim().slice(0,80);
   if(v)c.cle=v;else delete c.cle;if(w)c.cleOu=w;else delete c.cleOu;if(PL.length)c.clePh=PL.slice();else delete c.clePh;saveCH();X.xclose();if(cur===c.id&&!ong)ouvrir(c.id);X.toast(v?'Code enregistré':'Code enlevé',v?'Boîte à clé : '+v+(w?' · '+w:''):c.n)})})}
/* une photo à la fois (URL.createObjectURL, sans copie de l'original : l'iPhone ne ferme plus la page), réduite à 1280 px */
var CLEQ=[],CLEQon=0;
function cleReduire(f,cb){CLEQ.push([f,cb]);cleSuite()}
function cleSuite(){if(CLEQon||!CLEQ.length)return;CLEQon=1;var x=CLEQ.shift(),f=x[0],cb=x[1],u=URL.createObjectURL(f),im=new Image();
 var fini=0,fin=function(d){if(fini)return;fini=1;CLEQon=0;cb(d);setTimeout(cleSuite,30)};
 im.onload=function(){var m=1280,s=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas'),d='';cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);
  try{cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);d=cv.toDataURL('image/jpeg',.72)}catch(e){d=''}cv.width=cv.height=0;URL.revokeObjectURL(u);im.onload=im.onerror=null;im.removeAttribute('src');
  if(!d||d.length<100){X.toast('Photo illisible','Essayez avec une autre.');d=''}fin(d)};
 im.onerror=function(){URL.revokeObjectURL(u);X.toast('Photo illisible','Essayez avec une autre.');fin('')};im.src=u}
/* la photo en grand, par-dessus la fenêtre : « Fermer » ou la croix ramènent à la fenêtre telle qu'on l'a laissée */
function cleGrand(L,k){var o=document.createElement('div');o.className='ch-cle-big';o.setAttribute('role','dialog');o.setAttribute('aria-label','Photo de la boîte à clé');
 function rendu(){o.innerHTML='<div class="ch-cle-bh"><b>Boîte à clé</b><small>'+(L.length>1?'Photo '+(k+1)+' sur '+L.length:'Photo')+'</small><button type="button" class="ch-cle-bx" data-bfin aria-label="Fermer">×</button></div>'+
  '<div class="ch-cle-bi"><img alt="" src="'+L[k]+'">'+(L.length>1?'<button type="button" class="ch-cle-nv p" data-bnv="-1" aria-label="Photo d\'avant">‹</button><button type="button" class="ch-cle-nv n" data-bnv="1" aria-label="Photo suivante">›</button>':'')+'</div>'+
  '<div class="ch-cle-bf"><button type="button" class="btn go" data-bfin>Fermer</button></div>';
  $$('[data-bfin]',o).forEach(function(b){b.addEventListener('click',function(){if(o.parentNode)o.parentNode.removeChild(o)})});
  $$('[data-bnv]',o).forEach(function(b){b.addEventListener('click',function(){k=(k+(+b.dataset.bnv)+L.length)%L.length;rendu()})})}
 rendu();document.body.appendChild(o)}
/* les widgets prennent toute la hauteur libre de l'écran (comme la maquette), sans jamais dépasser */
function chwRemplir(){var g=$('#chx .chw-g');if(!g)return;g.style.height='';g.style.alignContent='';if(chwLarge())return;
 var bar=$('.f2.f2b')||$('nav.fam'),bas=bar&&bar.getBoundingClientRect().height?bar.getBoundingClientRect().top:innerHeight,r=g.getBoundingClientRect(),libre=bas-12-r.bottom;
 if(libre>8){g.style.height=(r.height+Math.min(libre-14,110))+'px';g.style.alignContent='stretch'}}
addEventListener('resize',function(){if(cur&&!ong)chwRemplir()});

/* 3/12 (Cyril « oui » : bon de livraison comparé à la commande + lignes lues dans les Fournitures) :
   les lignes lues par Cliky sur une facture ou un bon de livraison sont rapprochées des Fournitures du chantier.
   Trouvée : passe « livré » (ou « commandé · X livrées, Y manquantes » s'il en manque). Pas trouvée : ajoutée, « livré », « lu par Cliky ». */
function motsF(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').split(' ').filter(function(w){return w.length>1&&!/^(de|du|la|le|les|en|et|pour|avec|sans|un|une|mm|cm|ml|m2|u|pce|pcs|unite|unites|lot|x)$/.test(w)})}
function procheF(a,b){var A=motsF(a),B=motsF(b);if(!A.length||!B.length)return 0;var n=0;A.forEach(function(w){if(B.some(function(v){return v===w||(w.length>3&&v.indexOf(w)===0)||(v.length>3&&w.indexOf(v)===0)}))n++});return n/Math.min(A.length,B.length)}
function qteF(t){var m=String(t||'').replace(',','.').match(/[\d.]+/);return m?+m[0]:0}
function rapproche(c,lignes){var F=c.four||[],pris={},R={ok:[],manque:[],plus:[]};
 (lignes||[]).filter(function(l){return +l.quantite>0&&!/livraison|transport|frais de port|\bport\b|eco-?participation|écoparticipation|remise|acompte/i.test(l.designation||'')}).forEach(function(l){
  var nom=l.article||l.designation,best=-1,sc=0;F.forEach(function(x,i){if(pris[i])return;var v=Math.max(procheF(nom,x[0]),procheF(l.designation,x[0]))*(x[2]==='livré'||x[2]==='pris au dépôt'?.95:1);if(v>sc){sc=v;best=i}});
  if(best>=0&&sc>=.6){pris[best]=1;var x=F[best],bes=qteF(x[1]),q=+l.quantite+fourDeja(x);if(bes&&q+1e-9<bes)R.manque.push({i:best,x:x,q:q,bes:bes,l:l});else R.ok.push({i:best,x:x,q:q,l:l})}
  else R.plus.push({l:l,q:+l.quantite})});
 return R}
function rapprocheHTML(R,bl){var n=R.ok.length+R.manque.length+R.plus.length;if(!n)return '';var h='<br><b>Fournitures</b>';
 if(R.ok.length)h+='<br>✓ '+R.ok.length+' ligne'+(R.ok.length>1?'s':'')+' de la commande '+(bl?'livrée'+(R.ok.length>1?'s':''):'reçue'+(R.ok.length>1?'s':''))+' : '+R.ok.map(function(o){return esc(o.x[0])}).join(', ');
 if(R.manque.length)h+='<br><span style="color:#B4632B">⚠ Il en manque : '+R.manque.map(function(o){return esc(o.x[0])+' ('+fr(o.q)+' sur '+fr(o.bes)+')'}).join(', ')+'</span>';
 if(R.plus.length)h+='<br>+ '+R.plus.length+' ajouté'+(R.plus.length>1?'s':'')+' aux Fournitures : '+R.plus.map(function(o){return esc(o.l.designation)}).join(', ');
 return h}
/* 9/12 « rester logique » : une 2e livraison complète la 1re (les quantités livrées s'additionnent) ; tout livré = « livré » et plus rien de manquant */
function fourDeja(x){if(x[2]==='livré'||x[2]==='pris au dépôt')return 0;var m=String(x[1]||'').replace(',','.').match(/([\d.]+)\s*livrée/);return m?+m[1]:0}
function fourComplet(x){var q=window.fourQ?fourQ(x):x[1];if(q!==x[1])x[1]=q;if(x.length>7)x.length=7}
function rapprocheFaire(c,R,doc){c.four=c.four||[];
 R.ok.forEach(function(o){o.x[2]='livré';fourComplet(o.x)});
 R.manque.forEach(function(o){var m=Math.round((o.bes-o.q)*100)/100,q0=String(o.x[1]||'').split(' · ')[0];o.x[1]=(/^\s*[\d.,]+\s*\S/.test(q0)?q0:fr(o.bes)+' u')+' · '+fr(o.q)+' livrée'+(o.q>1?'s':'')+', '+fr(m)+' manquante'+(m>1?'s':'');o.x[2]='commandé';
  /* d'où vient l'article (fournisseur, n° du bon) pour pouvoir le réclamer plus tard depuis les Fournitures */
  if(doc){while(o.x.length<7)o.x.push(null);o.x[7]={fo:doc.fo||'',num:doc.num||''}}});
 R.plus.forEach(function(o){c.four.push([o.l.designation,fr(o.q)+' '+(o.l.conditionnement&&!/^\d/.test(o.l.conditionnement)?o.l.conditionnement:'u'),'livré','cliky'])})}

/* ---------- le Scanner du chantier ---------- */
/* 8/12 23h44 Cyril : on scanne aussi la COMMANDE (prise chez le fournisseur avec la livraison), puis le BL à la réception */
var SCTY={cmd:['Bon de commande','<circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/><path d="M3 4h2.5l2.2 11h10.6l2-8H6.4"/>','pris chez le fournisseur'],bl:['Bon de livraison',PW.truck,'photo ou PDF'],ff:['Facture fournisseur',PW.fact,'va aussi dans Dépenses'],df:['Devis fournisseur',PW.dev,'prix à reporter'],autre:['Autre document',PW.docs,'PV, plan, photo…']};
var SCN=null;
/* 9/12 Cyril (« une étape en trop et des clics en plus pour pas grand chose ») : quand on vient d'un endroit qui dit déjà
   ce qu'on scanne (dossier, Livraisons, Achats, Fournitures), on ne redemande pas le type : la fenêtre ne garde que
   l'aperçu et Ranger. Seul le dossier « Commandes et BL » garde ses 2 choix (déjà choisi : rien à toucher). */
function scanChantier(c,ty,fixe){SCN={ty:ty||'bl',L:[],cid:c.id};SCQ=[];
 var TYK=fixe?(SCN.ty==='bl'||SCN.ty==='cmd')&&fixe.bl?['cmd','bl']:[]:Object.keys(SCTY);
 var DOSN={cmd:'Commandes et BL',bl:'Commandes et BL',ff:'Factures fournisseurs',df:'Devis fournisseurs',autre:'Autres'};
 X.xopen(fixe?(TYK.length?'Commande ou livraison':SCTY[SCN.ty][0]):'Scanner pour ce chantier',fixe?'Rangé dans « '+DOSN[SCN.ty]+' » · '+c.n:'Rangé dans les Documents de '+c.n,
  (TYK.length?'<div class="chs-4'+(TYK.length===2?' chs-2':'')+'">':'<div class="chs-4" hidden>')+TYK.map(function(k){var t=SCTY[k];return '<button type="button" class="chs-t" data-chst="'+k+'" aria-pressed="'+(k===SCN.ty)+'">'+SVG(t[1])+'<b>'+t[0]+'</b><i class="chs-c">'+({cmd:'Commande',bl:'BL',ff:'Facture',df:'Devis',autre:'Autre'}[k])+'</i><small>'+t[2]+'</small></button>'}).join('')+'</div>'+
  '<div id="chs-ff" class="chs-ff" hidden><label>Fournisseur<input id="chs-fo" autocomplete="off" aria-label="Fournisseur" placeholder="Fournisseur : Point P, Gedimat…"></label><label>Montant TTC<input id="chs-mt" inputmode="decimal" aria-label="Montant TTC" placeholder="Montant TTC"></label></div>'+
  '<div id="chs-ap" class="chs-ap"></div>'+
  (rfOn()?'':'<div class="chs-b"><button type="button" class="btn go chs-go" data-chsf="cam">'+SVG(PW.cam)+'<span>Prendre en photo</span></button>'+
  '<button type="button" class="btn chs-alt" data-chsf="fi">'+SVG(PW.dl)+'<span>Choisir un fichier<span class="chs-pl"> (PDF, photo)</span></span></button>'+
  '<button type="button" class="btn chs-alt" data-chspg data-chs2 hidden>'+SVG(SCIC.pg)+'<span>Page suivante du document</span></button></div>')+
  (cliky()?'<p class="hint chs-n">Avec Cliky, les prix d\'une facture, d\'un devis ou d\'un bon de livraison sont lus et mis à jour dans vos produits.</p>':'')+
  '<p class="hint chs-n">'+SVG('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6l8.5 7 8.5-7"/>',14)+' Bientôt : les envoyer par e-mail à votre adresse ProClik.</p>',
  /* 8/12 13h13 Cyril : « les boutons font ancien style » → nouveau style : barre noire en bas comme les fenêtres (Fournitures…) :
     Fichier à gauche, action principale en blanc = « Prendre en photo », puis « Ranger » dès qu'un document est ajouté
     (la photo passe alors à gauche). La croix du haut ferme (plus de bouton Annuler). */
  (rfOn()?'<div class="chs-bar"><button type="button" class="chs-o" data-chsf="fi">'+SVG(PW.dl)+'<span>Fichier</span></button>'+
   /* 10/12 Cyril : « pouvoir prendre plusieurs photos pour un document » → une fois une feuille prise, le 2e bouton de la barre
      = « Page + » : l'appareil photo s'ouvre et la photo devient la page suivante du MÊME document (BL, facture de plusieurs pages).
      Un autre document séparé : « Autre document » au-dessus de l'aperçu. */
   '<button type="button" class="chs-o" data-chspg data-chs2 hidden>'+SVG(SCIC.pg)+'<span>Page +</span></button>'+
   '<button type="button" class="chs-p" data-chsf="cam" data-chs1>'+SVG(PW.cam)+'<span>Prendre en photo</span></button>'+
   '<button type="button" class="chs-p" id="chs-ok" disabled hidden><span>Ranger</span></button></div>':
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="chs-ok" disabled>Ranger dans le chantier</button>'),function(){
  function majTy(){$$('[data-chst]').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.chst===SCN.ty))});var ff=$('#chs-ff');if(ff)ff.hidden=SCN.ty!=='ff';if(SCN.L&&SCN.L.length>1)scanListe()}
  $$('[data-chst]').forEach(function(b){b.addEventListener('click',function(){SCN.ty=b.dataset.chst;majTy()})});majTy();
  $$('[data-chsf]').forEach(scanBouton);$$('[data-chspg]').forEach(scanBoutonPage);
  $('#chs-ok').addEventListener('click',function(){scanRanger(c)});
  /* Annuler ou la croix : les documents pas rangés sont oubliés (seul un plantage les garde) */
  var xs=$('#xsheet');if(xs&&!xs._scObs){xs._scObs=new MutationObserver(function(){if(SCN&&(!xs.classList.contains('on')||!document.getElementById('chs-ap'))){scanOublie();SCN=null;SCQ=[]}});xs._scObs.observe(xs,{attributes:true,attributeFilter:['class'],childList:true,subtree:true})}
  ['#chs-fo','#chs-mt'].forEach(function(q){var i=$(q);if(i)i.addEventListener('change',scanGarde)})})}
/* 3/12 (Cyril, iPhone : « Prendre en photo » et « Choisir un fichier » n'ouvraient rien, même après la 1re correction) :
   plus de champ fichier dans un libellé. Un vrai bouton ouvre le champ fichier du téléphone DIRECTEMENT au moment où le doigt
   se lève (touchend = geste de l'utilisateur, accepté par l'iPhone), sans attendre un « clic » que l'iPhone n'envoie pas
   toujours dans les fenêtres (voir toucher-sur.js). Souris / clavier : le clic normal. */
var SCF={};
/* champ fichier du téléphone, créé une fois par sorte (k), ouvert au toucher ; cb(liste de fichiers) */
function champFichier(k,accept,cam,multi,cb){var i=SCF[k];if(!i||!i.isConnected){i=document.createElement('input');i.type='file';
 i.setAttribute('aria-hidden','true');i.tabIndex=-1;i.style.cssText='position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0';
 i.addEventListener('change',function(){var L=[].slice.call(i.files||[]);if(L.length&&i._cb)i._cb(L)});document.body.appendChild(i);SCF[k]=i}
 i.accept=accept;if(cam)i.setAttribute('capture','environment');else i.removeAttribute('capture');i.multiple=!!multi;i._cb=cb;return i}
function boutonFichier(b,k,accept,cam,multi,cb){var x0=0,y0=0,dernier=0;
 function ouvre(){var i=champFichier(k,accept,cam,typeof multi==='function'?multi():multi,cb);try{i.value=''}catch(_){}i._pcCam=b._pcCam||null;i._pcSans=b._pcSans||null;i._pcTitre=b._pcTitre||null;dernier=Date.now();i.click()}
 b.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
 b.addEventListener('touchend',function(e){var t=e.changedTouches&&e.changedTouches[0];if(!t||Math.abs(t.clientX-x0)>12||Math.abs(t.clientY-y0)>12)return;
  if(e.cancelable)e.preventDefault();ouvre()},{passive:false});
 b.addEventListener('click',function(){if(Date.now()-dernier<1500)return;ouvre()})}
window.PCFICHIER=boutonFichier;
function scanBouton(b){var k=b.getAttribute('data-chsf');
 if(k==='cam'&&scanCamOk()){boutonCam(b,function(){scanRafale(0)});return}
 boutonFichier(b,'scan-'+k,k==='cam'?'image/*':'image/*,application/pdf',k==='cam',k!=='cam',function(L){scanLot(L);L.forEach(function(f){scanLire(f)})})}
/* « Page + » : l'appareil photo, la photo devient la page suivante du dernier document */
function scanBoutonPage(b){if(scanCamOk()){boutonCam(b,function(){scanRafale(1)});return}boutonFichier(b,'scan-pg','image/*',true,false,function(L){if(SCN)SCN.lot=null;L.forEach(function(f){scanLire(f,1)})})}
/* plusieurs photos choisies d'un coup dans les fichiers : souvent les pages d'un même document → on propose « Un seul document » */
function scanLot(L){if(!SCN)return;var n=L.filter(function(f){return /^image\//.test(f.type)||(!f.type&&/\.(jpe?g|png|heic|heif|webp)$/i.test(f.name||''))}).length;
 SCN.lot=n>1&&n===L.length?{de:(SCN.L||[]).length+SCQ.length,n:n}:null}
/* 3/12 (Cyril : « on devrait pouvoir mettre plusieurs fichiers d'un coup ») : « Choisir un fichier » prend plusieurs fichiers,
   « Prendre en photo » ajoute une photo à chaque fois. Un seul document : même aperçu qu'avant. Plusieurs : une ligne par
   document (petite vue, nom, ×) ; facture fournisseur = un montant par facture sur sa ligne, chacune va dans Dépenses. */
/* 6/12 (Cyril : « après avoir rentré des fichiers avec le Scan, l'appli plante, me ramène à l'Accueil sans rien garder ») :
   1) les photos sont lues UNE PAR UNE, sans copie en texte de l'original (URL.createObjectURL) : avant, 5 photos d'iPhone
      choisies d'un coup étaient ouvertes en même temps (plusieurs centaines de Mo) et l'iPhone fermait la page ;
   2) tant qu'ils ne sont pas rangés, les documents sont gardés sur l'appareil (IndexedDB) : si la page se recharge quand même,
      le Scanner se rouvre tout seul sur le même chantier avec les mêmes documents. */
var SCQ=[],SCQon=0;
/* 10/12 Cyril (« le même style de prise de photos que dans les Photos du chantier, le système est vraiment bien et rapide ») :
   l'appareil de l'Espace reste ouvert (même écran que les Photos du chantier) : une page à chaque appui, la dernière en petit avec
   le nombre, « Terminé » revient au Scanner. Toutes les photos prises d'affilée = les pages du MÊME document.
   Photos en grande taille (jusqu'à 2400 px) pour que Cliky lise bien ; chacune passe par le scan propre comme avant.
   Sans accès à l'appareil (refusé, ordinateur) : l'appareil du téléphone, une photo à chaque appui, comme avant. */
function scanCamOk(){return !!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}
function boutonCam(b,fn){var x0=0,y0=0,der=0;
 b.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
 b.addEventListener('touchend',function(e){var t=e.changedTouches&&e.changedTouches[0];if(!t||Math.abs(t.clientX-x0)>12||Math.abs(t.clientY-y0)>12)return;if(e.cancelable)e.preventDefault();der=Date.now();fn()},{passive:false});
 b.addEventListener('click',function(){if(Date.now()-der<1500)return;fn()})}
function scanRafale(suite,direct){if(!SCN)return;var ty=(SCTY[SCN.ty]||SCTY.autre)[0];
 /* « Page + » : la 1re photo va déjà avec le dernier document ; sinon elle commence un nouveau document */
 var base=suite&&SCN.L&&SCN.L.length?scanPages(SCN.L[SCN.L.length-1]).length:0;
 /* 10/12 Cyril (« cette étape est en trop ») : ouvert directement depuis un bouton Scanner, l'appareil est la 1re chose qu'on voit ;
    « Fichier » en haut pour un PDF ; fermé sans rien prendre = on revient là d'où l'on vient (la fenêtre du Scanner se ferme aussi). */
 camDoc({titre:direct?'Scanner':ty,base:base,prise:function(f,n){if(SCN)scanLire(f,(suite||n)?1:0)},
  fichier:direct?function(b,ferme){boutonFichier(b,'scan-fi','image/*,application/pdf',false,true,function(L){ferme();if(!SCN)return;scanLot(L);L.forEach(function(f){scanLire(f)})})}:null,
  fin:function(n){if(direct&&!n&&SCN&&!(SCN.L||[]).length&&!SCQ.length)X.xclose()}})}
/* un bouton « Scanner » : la fenêtre du Scanner est préparée dessous et l'appareil s'ouvre tout de suite par-dessus
   (sans appareil photo accessible : la fenêtre du Scanner comme avant, avec le choix du type) */
function scanDirect(c,ty,fixe){scanChantier(c,ty,fixe);if(scanCamOk())setTimeout(function(){scanRafale(0,1)},60)}
/* l'appareil qui reste ouvert pour les pages d'un document, réutilisé partout où l'on prend un document en photo
   (Scanner du chantier, Scanner de l'Accueil, devis du fournisseur) : o = {titre, base (pages déjà prises), prise(fichier, n), fin(n), fichier(cb) facultatif} */
/* 12/12 Cyril (« la façon de prendre des photos de Claude… c'est top, c'est bon pour moi ») : l'appareil de l'Espace s'ouvre dans un
   panneau en bas de l'écran (la page reste visible au-dessus), la caméra le remplit, boutons posés sur l'image. La petite barre du haut :
   tirer vers le haut = plein écran (documents), vers le bas = revenir au panneau puis fermer ; toucher à côté = fermer.
   Sert à tous les appareils de l'Espace (photos du chantier, Scanner, devis du fournisseur, panneau « Ajouter des photos »). */
function camPan(el,ferme){var g=document.createElement('div');g.className='cam-grab';g.setAttribute('aria-hidden','true');el.appendChild(g);
 var dim=document.createElement('div');dim.id='ch-camdim';el.parentNode.insertBefore(dim,el);
 dim.addEventListener('click',function(){ferme()});
 var mo=new MutationObserver(function(){if(!el.isConnected){dim.remove();mo.disconnect()}});mo.observe(el.parentNode,{childList:true});
 var y0=null,t0=0;function bas(dy){if(dy<-40)el.classList.add('cam-plein');else if(dy>40){if(el.classList.contains('cam-plein'))el.classList.remove('cam-plein');else ferme()}}
 g.addEventListener('pointerdown',function(e){y0=e.clientY;t0=Date.now();try{g.setPointerCapture(e.pointerId)}catch(_){}});
 g.addEventListener('pointerup',function(e){if(y0==null)return;var dy=e.clientY-y0;y0=null;if(Math.abs(dy)<8&&Date.now()-t0<400)el.classList.toggle('cam-plein');else bas(dy)});
 g.addEventListener('pointercancel',function(){y0=null})}
function camDoc(o){
 /* 10/12 Cyril (« le scan de l'Accueil ne fonctionne pas ») : un 2e appui (ou un appui doublé par l'iPhone) rouvrait l'appareil par-dessus
    le premier, encore en train de s'allumer → sur iPhone, l'image restait noire. Un 2e appel tout de suite après est ignoré ; sinon
    l'ancien appareil est bien éteint avant d'ouvrir le nouveau. */
 var A=window.__camA;if(A&&A.el.isConnected){if(Date.now()-A.t<1500)return;A.ferme()}
 var n=0,flux=null,base=o.base||0,el=document.getElementById('ch-cam');if(el)el.remove();
 el=document.createElement('div');el.id='ch-cam';el.className='cam-scan'+(o.photo?' cam-ph':'');el.setAttribute('role','dialog');el.setAttribute('aria-label',o.photo?'Prendre des photos':'Prendre les pages du document');
 el.innerHTML='<video playsinline muted autoplay></video><div class="cam-ko" hidden><b>Appareil photo</b><small>ProClik n\'a pas accès à l\'appareil photo. Utilisez celui du téléphone : une photo à chaque appui, chacune devient une page du document.</small><button type="button" class="cam-alt">Prendre une photo</button></div>'+
  '<div class="cam-h"><button type="button" class="cam-r" data-camx aria-label="Fermer">'+SVG('<path d="M6 6l12 12M18 6L6 18"/>')+'</button><span class="cam-t"></span>'+(o.fichier?'<button type="button" class="cam-fi">'+SVG(PW.dl,18)+'<span>Fichier</span></button>':'')+'</div>'+
  '<div class="cam-b"><div class="cam-pcs cam-sc"><span class="cam-p on"></span></div><span class="cam-der" aria-live="polite"></span><button type="button" class="cam-dec" data-camdec aria-label="Prendre la page"><i></i></button><button type="button" class="cam-ok" data-camok>'+(o.photo?'Ajouter':'Terminé')+'</button></div><div class="cam-fl"></div>';
 document.body.appendChild(el);var vid=el.querySelector('video'),ko=el.querySelector('.cam-ko'),der=null,fini=0,att=0,finD=0;camPan(el,function(){fin(1)});
 function vue(){var k=base+n;el.querySelector('.cam-t').textContent=o.titre+(k?' · '+k+(o.photo?' photo':' page')+(k>1?'s':''):'');
  el.querySelector('.cam-sc .cam-p').textContent=k?'Page '+(k+1)+' : placez la feuille et touchez le bouton':'Placez la 1re page et touchez le bouton';
  var d=el.querySelector('.cam-der');d.style.backgroundImage=der?'url('+der+')':'';d.innerHTML=n?'<em>'+k+'</em>':'';d.setAttribute('aria-label',n?k+' page'+(k>1?'s':''):'')}
 function prise(f,mini){if(!o.photo&&base+n>=SCPMAX){X.toast(SCPMAX+' pages au plus','Touchez « Terminé », puis prenez la suite dans un autre document.');return}o.prise(f,n);n++;der=mini||der;vue();
  var fl=el.querySelector('.cam-fl');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
  if(o.un)setTimeout(function(){fin()},250)}
 function sansFlux(){ko.hidden=false;el.classList.add('cam-sans')}
 function stop(){if(flux)flux.getTracks().forEach(function(t){t.stop()});flux=null}
 /* « Terminé » touché pendant qu'une page est encore en préparation : on attend qu'elle soit prise (rien ne se perd) */
 function fin(force){if(fini)return;if(!force&&(att||(veut&&flux))){finD=1;return}fini=1;stop();document.removeEventListener('keydown',kb);el.remove();if(o.fin)o.fin(n)}
 function kb(e){if(e.key==='Escape')fin()}document.addEventListener('keydown',kb);
 var veut=0;vid.addEventListener('playing',function(){if(veut){veut=0;declenche()}});
 function declenche(){if(!flux||!vid.videoWidth){veut=1;return}var w=vid.videoWidth,h=vid.videoHeight,k=Math.min(1,2400/Math.max(w,h)),cv=document.createElement('canvas');cv.width=Math.round(w*k);cv.height=Math.round(h*k);
  try{cv.getContext('2d').drawImage(vid,0,0,cv.width,cv.height)}catch(_){X.toast('Page pas prise','Réessayez.');return}
  var mc=document.createElement('canvas'),mk=120/Math.max(cv.width,cv.height);mc.width=Math.round(cv.width*mk);mc.height=Math.round(cv.height*mk);mc.getContext('2d').drawImage(cv,0,0,mc.width,mc.height);var mini=mc.toDataURL('image/jpeg',.6);
  att++;cv.toBlob(function(b){att--;cv.width=cv.height=0;if(b){var f;try{f=new File([b],'page-'+(base+n+1)+'.jpg',{type:'image/jpeg'})}catch(_){f=b;f.name='page.jpg'}prise(f,mini)}else X.toast('Page pas prise','Réessayez.');if(finD&&!att)fin()},'image/jpeg',.9)}
 boutonFichier(el.querySelector('.cam-alt'),'scan-pg','image/*',true,false,function(L){L.forEach(function(f){prise(f,null)})});
 /* « Fichier » (Scanner de l'Accueil) : l'appareil se ferme, on choisit dans les fichiers à la place */
 var bf=el.querySelector('.cam-fi');if(bf)o.fichier(bf,function(){stop();document.removeEventListener('keydown',kb);fini=1;el.remove()});
 el.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;
  if(t.hasAttribute('data-camx'))fin(1);else if(t.hasAttribute('data-camok'))fin();else if(t.hasAttribute('data-camdec'))declenche()});
 el.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 vue();
 if(!scanCamOk())return sansFlux();
 window.__camA={el:el,t:Date.now(),ferme:function(){stop();document.removeEventListener('keydown',kb);fini=1;el.remove()}};
 /* l'image n'arrive pas (appareil occupé, refusé sans message) : au bout de 5 s, l'appareil du téléphone à la place, jamais un écran noir */
 vid.muted=true;
 function demarre(essai){navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:o.facing||'environment'},width:{ideal:3840},height:{ideal:2160}},audio:false}).then(function(s){if(!el.isConnected){s.getTracks().forEach(function(t){t.stop()});return}flux=s;vid.srcObject=s;var p=vid.play();if(p&&p.catch)p.catch(function(){});
  s.getVideoTracks().forEach(function(t){t.addEventListener('ended',function(){if(el.isConnected&&flux===s&&!fini){flux=null;if(essai<2)demarre(essai+1);else sansFlux()}})})},sansFlux)}
 demarre(0);setTimeout(function(){if(el.isConnected&&!fini&&!vid.videoWidth)sansFlux()},5000)}
window.PCCAMDOC={ok:scanCamOk,ouvrir:camDoc,bouton:boutonCam};
function scanLire(f,pg){if(pg)f.__pg=1;SCQ.push(f);scanSuite()}
/* 10/12 un document de plusieurs pages : la 1re page = le document lui-même (data, sd, orig, vue), les suivantes dans x.pg (mêmes champs).
   Tout ce qui existait (aperçu, doubles, Cliky, rangement) continue avec la 1re page ; les pages suivantes vont avec. */
var SCPMAX=10;
function scanPages(x){return [x].concat(x&&x.pg||[])}
function scanPage(x,i){return i?(x.pg||[])[i-1]:x}
var SCPCH=['data','sd','orig','vue','ko','f'];
function scanPageCopie(p){var o={};SCPCH.forEach(function(k){if(p[k]!=null&&p[k]!=='')o[k]=p[k]});return o}
function scanPagesMet(x,P){var p0=P[0];SCPCH.forEach(function(k){if(p0[k]!=null&&p0[k]!=='')x[k]=p0[k];else delete x[k]});var r=P.slice(1).map(scanPageCopie);if(r.length)x.pg=r;else delete x.pg}
function scanAjoutePage(x,y){var P=scanPages(x).map(scanPageCopie);if(P.length>=SCPMAX)return false;P.push(scanPageCopie(y));scanPagesMet(x,P);return true}
function scanSuite(){if(SCQon||!SCQ.length)return;if(!SCN){SCQ=[];return}SCQon=1;var f=SCQ.shift(),L=SCN.L=SCN.L||[];
 /* 8/12 13h17 (Cyril : « document illisible » après un BL, puis tout saute au 2e) : vider l'image après lecture (im.src='')
    déclenchait son onerror → faux « Image illisible » ET une 2e fin() qui relançait la file pendant qu'une autre photo était
    en lecture → plusieurs photos ouvertes en même temps → l'iPhone fermait la page. Une seule fin par document. */
 var fini=0,fin=function(x){if(fini)return;fini=1;SCQon=0;if(x&&SCN){var der=L[L.length-1];
   if(f.__pg&&der&&/^image\//.test(der.mime)&&/^image\//.test(x.mime)){if(scanAjoutePage(der,x))SCN.sel=scanPages(der).length-1;else X.toast(SCPMAX+' pages au plus','Rangez ce document, puis prenez la suite dans un autre.')}
   else{L.push(x);SCN.sel=0}scanListe();scanGarde()}setTimeout(scanSuite,30)};
 /* 8/12 (Cyril : « faire comme les applis qui scannent vraiment le document ») : chaque photo devient un scan (bords trouvés, feuille
    redressée, papier blanc, texte net : scan-doc.js, sur l'appareil, sans internet). La photo d'origine est gardée avec le scan.
    Cyril : « si le scanner ne fonctionne pas, la photo est quand même prise normalement » : feuille pas trouvée ou souci = photo gardée
    telle quelle (comme avant), avec un petit mot ; rien à refaire. */
 if(/^image\//.test(f.type)||(!f.type&&/\.(jpe?g|png|heic|heif|webp)$/i.test(f.name||''))){
  var nom=f.name||'photo',ko=function(d){return Math.round(d.length*.75/1024)};
  if(window.PCSCAN){var sc=scanMarque(1);PCSCAN.nettoyer(f,{max:1600,q:.72,orig:{max:1400,q:.7}}).then(function(r){scanMarque(0,sc);
    if(r.ok)return fin({f:f,nom:nom,mime:'image/jpeg',data:r.data,sd:r.data,orig:r.orig,vue:'scan',ko:ko(r.data),mt:''});
    if(r.orig){X.toast('Gardée en photo normale','La feuille n\'a pas été trouvée : la photo est rangée telle quelle, rien à refaire.');return fin({f:f,nom:nom,mime:'image/jpeg',data:r.orig,ko:ko(r.orig),mt:''})}
    X.toast('Image illisible','« '+nom+' » : essayez avec une autre.');fin(null)},function(){scanMarque(0,sc);X.toast('Image illisible','« '+nom+' » : essayez avec une autre.');fin(null)});return}
  var u=URL.createObjectURL(f),im=new Image();
  im.onload=function(){var m=1400,s=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas'),dt='';cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);
   try{cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);dt=cv.toDataURL('image/jpeg',.7)}catch(e){dt=''}
   cv.width=cv.height=0;URL.revokeObjectURL(u);im.onload=im.onerror=null;im.removeAttribute('src');
   if(!dt||dt.length<100){X.toast('Image illisible','« '+nom+' » : essayez avec une autre.');return fin(null)}
   fin({f:f,nom:nom,mime:'image/jpeg',data:dt,ko:ko(dt),mt:''})};
  im.onerror=function(){URL.revokeObjectURL(u);X.toast('Image illisible','« '+nom+' » : essayez avec une autre.');fin(null)};im.src=u;return}
 if(f.size>2.5e6){X.toast('PDF trop lourd','« '+(f.name||'document')+' » dépasse 2,5 Mo : prenez-le plutôt en photo.');return fin(null)}
 var r2=new FileReader();r2.onload=function(){fin({f:f,nom:f.name||'document',mime:f.type||'application/pdf',data:String(r2.result),ko:Math.round(f.size/1024),mt:''})};
 r2.onerror=function(){X.toast('Fichier illisible','« '+(f.name||'document')+' » : essayez avec un autre.');fin(null)};r2.readAsDataURL(f)}
/* pendant le scan d'une photo (moins d'une seconde) : « Scan en cours… » sous les documents déjà là */
var SCMK=0;function scanMarque(on,id){var ap=$('#chs-ap');if(on){SCMK++;if(ap&&!$('.chs-enc',ap))ap.insertAdjacentHTML('beforeend','<p class="chs-enc">Scan du document en cours…</p>');return SCMK}
 var e=ap&&$('.chs-enc',ap);if(e&&id===SCMK&&e.parentNode)e.parentNode.removeChild(e)}
/* « Tourner » (feuille prise de côté) et « Photo d'origine » / « Scan » : le scan ET la photo d'origine tournent ensemble, rien n'est perdu */
function scanTourne(x,cb){if(!window.PCSCAN||!x)return cb();
 if(!x.sd||!x.orig){PCSCAN.tourner(x.data,90).then(function(d){x.data=d;x.ko=Math.round(d.length*.75/1024);cb()},cb);return}
 Promise.all([PCSCAN.tourner(x.sd,90),PCSCAN.tourner(x.orig,90,.7)]).then(function(R){x.sd=R[0];x.orig=R[1];x.data=x.vue==='orig'?x.orig:x.sd;x.ko=Math.round(x.data.length*.75/1024);cb()},cb)}
function scanVue(x){if(!x||!x.sd||!x.orig)return;x.vue=x.vue==='orig'?'scan':'orig';x.data=x.vue==='orig'?x.orig:x.sd;x.ko=Math.round(x.data.length*.75/1024)}
var SCIC={pg:'<path d="M6 3h8l4 4v6M14 3v4h4M6 3v18h7"/><path d="M18 16v6M15 19h6"/>',doc2:'<path d="M8 3h7l4 4v11H8zM15 3v4h4"/><path d="M5 7v14h10"/>',g:'<path d="M14 6l-6 6 6 6"/>',d:'<path d="M10 6l6 6-6 6"/>',rot:'<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',ori:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><circle cx="12" cy="12.5" r="3.4"/><path d="M8.5 6l1.4-2h4.2l1.4 2"/>',scn:'<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>'};
function scanOutils(x,k,i){if(!/^image\//.test(x.mime))return '';var p=scanPage(x,i||0)||x,q=k+'.'+(i||0);
 return '<span class="chs-ot"><button type="button" class="chs-o2" data-chsrot="'+q+'">'+SVG(SCIC.rot,16)+'<span>Tourner</span></button>'+
  (p.sd&&p.orig?'<button type="button" class="chs-o2" data-chsvue="'+q+'">'+SVG(p.vue==='orig'?SCIC.scn:SCIC.ori,16)+'<span>'+(p.vue==='orig'?'Scan':'Original')+'</span></button>':'')+'</span>'}
/* « 2.1 » → la page 2 du 3e document */
function scanCible(v){var a=String(v).split('.'),x=(SCN&&SCN.L||[])[+a[0]];return x?scanPage(x,+a[1]||0):null}
/* ce que Cliky lit : la photo d'origine entière quand le document a été scanné (rien de coupé), sinon le document */
function docLu(d){var o=String(d&&d.orig||'');return /^data:image/.test(o)?o:String(d&&d.data||'')}
/* documents pas encore rangés, gardés sur l'appareil */
var SCDB=null;
function scanDB(){if(SCDB)return SCDB;SCDB=new Promise(function(ok,ko){try{var q=indexedDB.open('pc-scan',1);q.onupgradeneeded=function(){q.result.createObjectStore('s')};q.onsuccess=function(){ok(q.result)};q.onerror=function(){ko(q.error)}}catch(e){ko(e)}});SCDB.catch(function(){SCDB=null});return SCDB}
function scanIDB(mode,fn){return scanDB().then(function(db){return new Promise(function(ok,ko){var t=db.transaction('s',mode),st=t.objectStore('s'),r=fn(st);t.oncomplete=function(){ok(r&&r.result)};t.onerror=function(){ko(t.error)}})})}
function scanGarde(){if(!SCN||!SCN.cid)return;scanMt();var fo=(($('#chs-fo')||{}).value||''),mt=(($('#chs-mt')||{}).value||'');
 var o={cid:SCN.cid,ty:SCN.ty,fo:fo,mt:mt,le:Date.now(),L:(SCN.L||[]).map(function(x){var y={nom:x.nom,mime:x.mime,data:x.data,sd:x.sd||'',orig:x.orig||'',vue:x.vue||'',ko:x.ko,mt:x.mt||''};
  if(x.pg&&x.pg.length)y.pg=x.pg.map(function(p){return {data:p.data,sd:p.sd||'',orig:p.orig||'',vue:p.vue||'',ko:p.ko}});return y})};
 scanIDB('readwrite',function(st){return o.L.length?st.put(o,'en-cours'):st.delete('en-cours')}).catch(function(){})}
function scanOublie(){scanIDB('readwrite',function(st){return st.delete('en-cours')}).catch(function(){})}
function dataFichier(x){try{var p=String(x.data).split(','),b=atob(p[1]),n=b.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=b.charCodeAt(i);var bl=new Blob([u],{type:x.mime});try{return new File([bl],x.nom,{type:x.mime})}catch(e){bl.name=x.nom;return bl}}catch(e){return null}}
function scanReprendre(){scanIDB('readonly',function(st){return st.get('en-cours')}).then(function(o){
 if(!o||!o.L||!o.L.length)return;if(Date.now()-(o.le||0)>864e5){scanOublie();return}var c=CH[o.cid];if(!c){scanOublie();return}
 var nc=$('#nb-chantiers')||$('#tt-chantiers');if(nc)nc.click();
 setTimeout(function(){try{ouvrir(c.id)}catch(e){}setTimeout(function(){scanChantier(c,o.ty);
  SCN.L=o.L.map(function(x){x.f=dataFichier(x);return x});
  var fo=$('#chs-fo'),mt=$('#chs-mt');if(fo)fo.value=o.fo||'';if(mt)mt.value=o.mt||'';scanListe();
  X.toast((o.L.length>1?o.L.length+' documents gardés':'Document gardé'),'Le Scanner a été rouvert là où vous en étiez.')},350)},250)},function(){})}
function scanMt(){var L=SCN.L||[];$$('#chs-ap [data-chsmt]').forEach(function(i){var x=L[+i.dataset.chsmt];if(x)x.mt=i.value})}
function scanListe(){var L=SCN.L||[],ap=$('#chs-ap'),ok=$('#chs-ok'),plus=L.length>1,ff=SCN.ty==='ff';if(!ap)return;scanMt();
 var mtg=$('#chs-mt'),lm=mtg&&mtg.closest('label');if(lm)lm.hidden=plus;var ffb=$('#chs-ff');if(ffb)ffb.classList.toggle('un',plus);
 var np=function(x){var n=scanPages(x).length;return n>1?n+' pages':''};
 /* 10/12 en-tête de l'aperçu : combien de documents / de pages + « Autre document » (l'appareil photo, un nouveau document séparé) */
 /* 10/12 Cyril : « on devrait pouvoir supprimer les photos » → Retirer aussi quand il n'y a qu'une photo ou un fichier (deux appuis) */
 var rx=function(i,t){return '<button type="button" class="chs-o2" data-chspx="'+i+'" data-t="'+t+'">'+SVG('<path d="M6 6l12 12M18 6L6 18"/>',16)+'<span>'+t+'</span></button>'};
 var tete=function(t){return '<div class="chs-n2 chs-tt"><span>'+t+'</span><button type="button" class="chs-ad" data-chsnew>'+SVG(SCIC.doc2,15)+'<span>Autre document</span></button></div>'};
 if(!L.length)ap.innerHTML='';
 else if(!plus){var x=L[0],P=scanPages(x),n=P.length,i=Math.max(0,Math.min(n-1,SCN.sel||0)),pi=P[i];SCN.sel=i;
  if(!/^image\//.test(x.mime))ap.innerHTML=tete('1 document')+'<div class="chs-pdf">'+SVG(PW.docs,22)+'<b>'+esc(x.nom)+'</b><small>'+x.ko+' Ko</small></div><div class="chs-otl"><span class="chs-ot">'+rx(0,'Retirer le fichier')+'</span></div>';
  else ap.innerHTML=tete(n>1?'Page '+(i+1)+' sur '+n:'1 document · 1 page')+
   '<img alt="Aperçu du document'+(n>1?', page '+(i+1)+' sur '+n:'')+'" src="'+pi.data+'">'+
   /* 10/12 les pages en petit, dans l'ordre : toucher = la voir en grand ; ‹ › = la déplacer ; Retirer (deux appuis) */
   (n>1?'<div class="chs-pgs" role="group" aria-label="Pages du document">'+P.map(function(p,k){return '<button type="button" class="chs-pgv'+(k===i?' on':'')+'" data-chspi="'+k+'" aria-label="Page '+(k+1)+'"'+(k===i?' aria-current="true"':'')+'><img alt="" src="'+p.data+'"><i>'+(k+1)+'</i></button>'}).join('')+'</div>':'')+
   '<div class="chs-otl">'+scanOutils(x,0,i)+(n>1?'<span class="chs-ot"><button type="button" class="chs-o2 chs-oi" data-chspm="-1"'+(i?'':' disabled')+' aria-label="Avancer la page">'+SVG(SCIC.g,16)+'</button><button type="button" class="chs-o2 chs-oi" data-chspm="1"'+(i<n-1?'':' disabled')+' aria-label="Reculer la page">'+SVG(SCIC.d,16)+'</button>'+rx(i,'Retirer la page')+'</span>':'<span class="chs-ot">'+rx(0,'Retirer la photo')+'</span>')+'</div>'}
 else{var lot=SCN.lot&&L.length-SCN.lot.de>=2&&L.slice(SCN.lot.de).every(function(x){return /^image\//.test(x.mime)})?L.length-SCN.lot.de:0;
  ap.innerHTML=tete(L.length+' documents')+
  (lot?'<div class="chs-lot"><span>Les '+lot+' photos sont les pages d\'un même document ?</span><button type="button" data-chslot>Un seul document</button></div>':'')+
  '<div class="chs-l">'+L.map(function(x,k){var pr=k&&L[k-1],jo=pr&&/^image\//.test(pr.mime)&&/^image\//.test(x.mime);return '<div class="chs-r">'+(/^image\//.test(x.mime)?'<span class="chs-th'+(x.pg?' chs-pl2':'')+'"><img alt="" src="'+x.data+'"></span>':'<span class="chs-ic">'+SVG(PW.docs,18)+'</span>')+
   '<span class="chs-x"><b>'+esc(x.nom)+'</b><small>'+[np(x),x.sd?(x.vue==='orig'?'Photo d\'origine':'Scanné'):x.ko+' Ko'].filter(Boolean).join(' · ')+'</small>'+
   '<span class="chs-ot">'+scanOutils(x,k,0).replace(/^<span class="chs-ot">|<\/span>$/g,'')+(jo?'<button type="button" class="chs-o2" data-chsjoin="'+k+'" aria-label="Mettre en page suivante du document du dessus">'+SVG('<path d="M12 19V7M7 11l5-5 5 5"/>',16)+'<span>Page du dessus</span></button>':'')+'</span></span>'+(ff?'<input data-chsmt="'+k+'" inputmode="decimal" placeholder="€ TTC" aria-label="Montant TTC de '+esc(x.nom)+'" value="'+esc(x.mt||'')+'">':'')+
   '<button type="button" class="chs-del" data-chsdel="'+k+'" aria-label="Retirer '+esc(x.nom)+'">×</button></div>'}).join('')+'</div>'}
 $$('#chs-ap [data-chsdel]').forEach(function(b){b.addEventListener('click',function(){scanMt();SCN.lot=null;L.splice(+b.dataset.chsdel,1);SCN.sel=0;scanListe();scanGarde();scanVide()})});
 $$('#chs-ap [data-chsrot]').forEach(function(b){b.addEventListener('click',function(){if(b.disabled)return;b.disabled=true;scanMt();scanTourne(scanCible(b.dataset.chsrot),function(){scanListe();scanGarde()})})});
 $$('#chs-ap [data-chsvue]').forEach(function(b){b.addEventListener('click',function(){scanMt();scanVue(scanCible(b.dataset.chsvue));scanListe();scanGarde()})});
 $$('#chs-ap [data-chspi]').forEach(function(b){b.addEventListener('click',function(){SCN.sel=+b.dataset.chspi;scanListe()})});
 $$('#chs-ap [data-chspm]').forEach(function(b){b.addEventListener('click',function(){var x=L[0],P=scanPages(x).map(scanPageCopie),i=SCN.sel||0,j=i+(+b.dataset.chspm);if(j<0||j>=P.length)return;var t=P[i];P[i]=P[j];P[j]=t;scanPagesMet(x,P);SCN.sel=j;scanListe();scanGarde()})});
 /* retirer une page : deux appuis (rien n'est retiré sur un seul appui) */
 $$('#chs-ap [data-chspx]').forEach(function(b){b.addEventListener('click',function(){var sp=b.querySelector('span');
  if(!b.classList.contains('arm')){b.classList.add('arm');sp.textContent='Encore pour retirer';setTimeout(function(){if(b.isConnected){b.classList.remove('arm');sp.textContent=b.dataset.t}},3500);return}
  var x=L[0],P=scanPages(x).map(scanPageCopie),i=+b.dataset.chspx;P.splice(i,1);if(!P.length){L.splice(0,1);SCN.lot=null;SCN.sel=0;scanListe();scanGarde();scanVide();return}scanPagesMet(x,P);SCN.sel=Math.max(0,i-1);scanListe();scanGarde()})});
 /* « Page du dessus » : ce document devient la ou les pages suivantes du document juste au-dessus */
 $$('#chs-ap [data-chsjoin]').forEach(function(b){b.addEventListener('click',function(){scanMt();var k=+b.dataset.chsjoin,a=L[k-1],x=L[k];if(!a||!x)return;
  if(scanPages(a).length+scanPages(x).length>SCPMAX){X.toast(SCPMAX+' pages au plus','Ce document a déjà trop de pages.');return}
  var P=scanPages(a).map(scanPageCopie).concat(scanPages(x).map(scanPageCopie));scanPagesMet(a,P);if(!a.mt&&x.mt)a.mt=x.mt;L.splice(k,1);SCN.lot=null;SCN.sel=0;scanListe();scanGarde()})});
 var lb=$('#chs-ap [data-chslot]');if(lb)lb.addEventListener('click',function(){scanMt();var de=SCN.lot.de,a=L[de],P=[];L.slice(de).forEach(function(x){P=P.concat(scanPages(x).map(scanPageCopie))});
  if(P.length>SCPMAX){X.toast(SCPMAX+' pages au plus','Rangez-les en deux documents.');return}scanPagesMet(a,P);L.splice(de+1);SCN.lot=null;SCN.sel=0;scanListe();scanGarde()});
 var nb=$('#chs-ap [data-chsnew]');if(nb&&scanCamOk())boutonCam(nb,function(){scanRafale(0)});else if(nb)boutonFichier(nb,'scan-cam','image/*',true,false,function(F){if(SCN)SCN.lot=null;F.forEach(function(f){scanLire(f)})});
 var dpg=L.length&&/^image\//.test(L[L.length-1].mime);
 if(ok){ok.disabled=!L.length;var oks=ok.querySelector('span'),okt=plus?(oks?'Ranger les '+L.length:'Ranger les '+L.length+' documents'):(oks?'Ranger':'Ranger dans le chantier');if(oks)oks.textContent=okt;else ok.textContent=okt;
  if(oks){ok.hidden=!L.length;$$('[data-chs1]').forEach(function(b){b.hidden=!!L.length})}}
 /* « Page + » seulement quand le dernier document est une photo (un PDF a déjà ses pages) */
 $$('[data-chs2]').forEach(function(b){b.hidden=!dpg});
 var cl=$('#chs-ap .chs-l');if(cl){var fd=function(){var h=cl.scrollHeight-cl.clientHeight;cl.classList.toggle('chs-fb',h>4&&cl.scrollTop<h-4);cl.classList.toggle('chs-ft',h>4&&cl.scrollTop>4)};cl.addEventListener('scroll',fd,{passive:true});setTimeout(fd,30);if(plus&&cl.lastElementChild)setTimeout(function(){cl.scrollTop=cl.scrollHeight;fd()},40)}
 var pg=$('#chs-ap .chs-pgs .on');if(pg)try{pg.scrollIntoView({block:'nearest',inline:'nearest'})}catch(_){}}
/* tout retiré : l'appareil se rouvre (le fermer sans rien prendre ferme le Scanner) */
function scanVide(){if(SCN&&!(SCN.L||[]).length&&!SCQ.length&&scanCamOk())setTimeout(function(){scanRafale(0,1)},120)}
function scanRanger(c){var L=(SCN&&SCN.L)||[];if(!L.length)return;scanMt();
 var t=SCTY[SCN.ty],ty=SCN.ty,fo=(($('#chs-fo')||{}).value||'').trim(),mt1=nb2(($('#chs-mt')||{}).value),n0=Date.now(),D=L.map(function(x,k){
  var o={id:'sc'+(n0+k).toString(36),ty:ty,t:t[0],n:x.nom,fo:fo,mt:(L.length>1?nb2(x.mt):mt1)||0,d:maint(),j:auj(),mime:x.mime,data:x.data};
  /* le document rangé = ce que l'artisan voit ; l'autre version est gardée avec (orig = photo d'origine, sc = scan) */
  if(x.sd&&x.orig){if(x.data===x.orig)o.sc=x.sd;else o.orig=x.orig}
  /* 10/12 pages suivantes du même document : même règle (la version affichée + l'autre gardée avec) */
  if(x.pg&&x.pg.length)o.pg=x.pg.map(function(p){var q={data:p.data};if(p.sd&&p.orig){if(p.data===p.orig)q.sc=p.sd;else q.orig=p.orig}return q});return o});
 /* 3/12 : le même fichier exactement déjà rangé (ici ou dans un autre chantier).
    8/12 (Cyril : « Cliky doit demander quand il y a un double, valider ou non, au lieu de le faire seul ! ») : plus de refus tout seul,
    l'artisan voit le document déjà rangé et choisit. */
 var dej=[];D.forEach(function(d){var z=null;Object.keys(CH).some(function(k){return (CH[k].scans||[]).some(function(y){if(y.data===d.data){z={d:d,c:CH[k],s:y};return true}return false})});if(z)dej.push(z)});
 if(dej.length){var S=SCN;SCN=null;/* la fenêtre du Scanner est remplacée : les documents restent gardés sur l'appareil jusqu'au choix */
  dejaDemander(dej,D.length,function(garder){SCN=S;if(garder)dej.forEach(function(z){z.d.pasDouble=z.s.id});if(!garder)D=D.filter(function(d){return !dej.some(function(z){return z.d===d})});
   if(!D.length){SCN=null;scanOublie();X.xclose();X.toast(dej.length>1?'Pas rangés':'Pas rangé','Le document déjà rangé est gardé.');return}
   rangerSuite(c,L,D,t,ty,fo)});return}
 rangerSuite(c,L,D,t,ty,fo)}
function dejaDemander(dej,n,fin){var z=dej[0],fait=false,im=scImg(z.s)?'<img alt="" src="'+z.s.data+'" style="display:block;width:100%;max-height:34vh;object-fit:contain;border-radius:12px;background:var(--bg)">':'<div class="chs-pdf">'+SVG(PW.docs,22)+'<b>'+esc(z.s.n||z.s.t)+'</b></div>';
 X.xopen(dej.length>1?dej.length+' documents déjà rangés':'Document déjà rangé',dej.length>1?'Les mêmes fichiers sont déjà dans vos chantiers':'Le même fichier est déjà dans '+z.c.n+' depuis le '+z.s.d,
  im+'<p class="hint" style="margin:10px 2px 0">'+esc(dej.map(function(x){return (x.s.t||'Document')+' · '+x.c.n+' · '+x.s.d}).join(' — '))+'</p><p class="hint" style="margin:6px 2px 0">Rien n\'est rangé ni retiré sans vous.</p>',
  '<button class="btn" id="chs-dnon">Ne pas '+(dej.length>1?'les':'le')+' ranger</button><button class="btn go" id="chs-doui">Ranger quand même</button>',function(){
  $('#chs-doui').addEventListener('click',function(){if(fait)return;fait=true;fin(true)});
  $('#chs-dnon').addEventListener('click',function(){if(fait)return;fait=true;fin(false)})})}
function rangerSuite(c,L,D,t,ty,fo){
 L=L.filter(function(x){return D.some(function(d){return d.data===x.data})});
 c.scans=c.scans||[];var avant=c.scans.slice();c.scans=D.slice().reverse().concat(c.scans);
 try{saveCH()}catch(e){c.scans=avant;X.toast('Plus de place sur cet appareil',(D.length>1?'Les documents n\'ont pas pu être gardés':'Le document n\'a pas pu être gardé')+'. Supprimez d\'anciennes photos ou prenez des photos plus légères.');return}
 if(ty==='ff'&&window.PCDEP&&PCDEP.ajoute)D.forEach(function(d){PCDEP.ajoute({cat:'mat',ou:d.fo||'Facture fournisseur',ttc:d.mt,tva:20,ch:c.id,src:'photo',ph:1,doc:d.id})});
 scanOublie();var sansMt=D.filter(function(d){return !d.mt}).length,n=D.length;X.xclose();recharger('docs');
 var npg=D.length===1&&D[0].pg?D[0].pg.length+1:0;
 X.toast(n>1?n+' documents rangés dans le chantier':t[0]+' rangé'+(ty==='ff'?'e':'')+' dans le chantier'+(npg?' ('+npg+' pages)':''),ty==='ff'?(sansMt?'Ajouté'+(n>1?'es':'e')+' aussi aux Dépenses : pensez '+(sansMt>1?'aux montants':'au montant')+'.':'Ajouté'+(n>1?'es':'e')+' aussi aux Dépenses.'):'');
 /* 3/12 (Cyril : « c'est Cliky qui lit les documents, remplit pour l'artisan, il n'a plus qu'à confirmer, le chantier se remplit tout seul ») :
    avec Cliky, chaque document est lu l'un après l'autre ; le chantier est déjà choisi ; à « Valider », le montant lu remplit la dépense
    et le document (si l'artisan ne l'avait pas tapé), le fournisseur lu aussi. */
 /* 9/12 15h52 Cyril « dès que le BL ou la facture est scanné et mis sur l'Espace, Cliky le met dans les dépenses sans qu'on ait à le faire » :
    BL et factures fournisseur partent dans la file de lecture (en fond, on peut continuer ailleurs) ; plus de fenêtre « Valider ». */
 if(cliky()&&(ty==='bl'||ty==='ff')){relireFin(c,D);return}
 if(cliky()&&ty!=='autre'&&window.PCPROD&&PCPROD.lire)lireCliky(c,ty,fo,L,D)}
/* 8/12 (Cyril : « l'Espace doit fonctionner avec ou sans réseau, les documents mis en attente le temps que la connexion revienne ») :
   la lecture par Cliky est sortie dans sa propre fonction, pour la relancer plus tard sur les documents déjà rangés (d.alire) */
function lireCliky(c,ty,fo,L,D,apres){var t=SCTY[ty];
 /* 8/12 (Cyril : « document illisible » au scan d'un bon de livraison) : Cliky lit la copie déjà rangée dans le chantier (d.data),
    plus le fichier d'origine de l'appareil photo, que l'iPhone peut rendre illisible après être passé en arrière-plan. */
 /* 8/12 (Cyril : « l'important c'est qu'il ne manque aucune information ») : Cliky lit la photo d'origine ENTIÈRE, jamais le scan recadré */
 L=L.map(function(x,i){var d=D[i];if(!d||!/^data:/.test(String(docLu(d)))||(x.f&&x.f.__at))return x;var g=dataFichier({data:docLu(d),mime:d.mime||'image/jpeg',nom:d.n||'document'});if(g&&d.pg&&d.pg.length)g.__pagesP=function(){return lqPages(d)};return g?{f:g,nom:x.nom,mt:x.mt}:x});var k=0,MQ=[],DQ=[],coupe=0;(function suivant(){
 /* sans réseau : ce document et les suivants restent rangés, marqués « à lire » ; Cliky les lira au retour de la connexion */
 if(k<L.length&&(coupe||navigator.onLine===false)){var r=D.slice(k);r.forEach(function(d){d.alire=1});try{saveCH()}catch(_){}k=L.length;
  if(!coupe)X.toast('Pas de réseau pour l\'instant','Rien n\'est perdu : '+(r.length>1?'les '+r.length+' documents sont rangés':'le document est rangé')+' dans le chantier. Cliky '+(r.length>1?'les':'le')+' lira dès que la connexion revient.')}
 if(k>=L.length){var fin=function(){if(MQ.length)setTimeout(function(){manquants(c,MQ)},500);if(apres)setTimeout(apres,MQ.length?900:300)};if(DQ.length)setTimeout(function(){doublesDemander(c,DQ,fin)},500);else fin();return}var x=L[k],d=D[k];k++;
  PCPROD.lire(x.f,fo,{contact:c.dos||'',fini:suivant,
   resume:function(lu,ht){var dd=lu&&lu.document||{},four=d.fo||dd.fournisseur||'',m=montantsLu(dd,ht),dbl=doublon(c,d,dd),hz=hausse(lu);
    if(dbl){setTimeout(function(){$$('[data-bclp],[data-bcln]').forEach(function(i){i.checked=false});var a0=$('[data-bclc=""]');if(a0)a0.click()},0);return '<span style="color:#B4632B"><b>⚠ Ressemble à un document déjà rangé</b> le '+esc(dbl.s.d)+' dans '+esc(dbl.c.n)+' ('+esc(four)+' n° '+esc(dd.numero)+').</span><br>Rien n\'est retiré : à la fin, vous verrez les deux côte à côte pour choisir.';}
    return esc(t[0]+(four?' · '+four:''))+(ty==='ff'?'<br>'+(d.mt?'Dépense : '+eur(d.mt)+' TTC (votre montant)':m.ttc>0?'Dépense : <b>'+eur(m.ttc)+' TTC</b> ('+eur(m.ht)+' HT · TVA '+fr(m.tva)+' %'+(m.lu?', lus sur la facture':', TVA supposée')+')':'Montant non lu : à compléter dans Dépenses'):'')+
     (hz>0.5?'<br><span style="color:#B4632B">↗ Prix en hausse sur ce document : <b>+'+eur(hz)+' HT</b> par rapport à vos prix. Votre marge sur ce chantier baisse d\'autant.</span>':'')+
     (ty!=='df'?rapprocheHTML(rapproche(c,lu&&lu.lignes),ty==='bl'):'')+(L.length>1?'<br><small>Document '+k+' sur '+L.length+'</small>':'')},
   attente:function(){d.alire=1;coupe=1;try{saveCH()}catch(_){}},
   retire:function(){delete d.alire;try{saveCH()}catch(_){}},
   ok:function(lu,ht){delete d.alire;var dd=lu&&lu.document||{},dbl=doublon(c,d,dd);
    /* 7/12 21h14 RÈGLE Cyril : « avant de supprimer ou d'écraser quelque chose, demander à l'artisan de vérifier »
       (2 bons de livraison différents du même fournisseur : le 2e avait été retiré tout seul). Un double possible est GARDÉ ;
       à la fin, l'artisan voit les deux côte à côte et choisit ; sa lecture (montant, fournitures) n'est appliquée que s'il garde les deux. */
    if(dbl){d.adbl=1;d.dblDe=dbl.s.id;d.dblCh=dbl.c.id;try{saveCH()}catch(_){}DQ.push({d:d,dbl:dbl,go:function(){scanApplique(c,d,ty,lu,ht,MQ)}});return}
    scanApplique(c,d,ty,lu,ht,MQ)}})})()}
/* documents rangés sans réseau (d.alire) : au retour de la connexion, une bulle propose de les faire lire par Cliky,
   chantier par chantier, avec la même fenêtre « Valider » qu'au moment du scan. Rien n'est lu ni changé sans l'artisan. */
function aLire(){var G=[];Object.keys(CH).forEach(function(k){var c=CH[k];if(!c||!c.scans)return;var P={};c.scans.forEach(function(d){if(!d.alire||d.adbl||!d.data||d.ty==='bl'||d.ty==='ff')return;var g=P[d.ty];if(!g){g=P[d.ty]={c:c,ty:d.ty,fo:d.fo||'',L:[],D:[]};G.push(g)}var f=dataFichier({data:docLu(d),mime:d.mime,nom:d.n||'document'});if(f){f.__at={id:'ch:'+d.id};if(d.pg&&d.pg.length)f.__pagesP=function(){return lqPages(d)};if(LUS&&LUS['ch:'+d.id])f.__lu=LUS['ch:'+d.id];g.L.push({f:f});g.D.push(d)}})});return G.filter(function(g){return g.L.length})}
var LUS=null;/* lectures faites par Cliky en arrière-plan au retour du réseau (produits.js) : id → lecture */
function docsALire(){var R=[];Object.keys(CH).forEach(function(k){(CH[k].scans||[]).forEach(function(d){var pg=(d.pg||[]).map(docLu);if(d.alire&&!d.adbl&&d.ty!=='bl'&&d.ty!=='ff'&&/^data:/.test(String(docLu(d)))&&pg.every(function(u){return /^data:/.test(u)}))R.push({id:'ch:'+d.id,data:docLu(d),pages:pg.length?pg:null,nom:d.n||'document',fo:d.fo||''})})});return R}
function relireAttente(lus){if(!cliky()||!window.PCPROD||!PCPROD.lire)return;LUS=lus||null;var G=aLire();LUS=null;var i=0;(function suite(){if(i>=G.length||navigator.onLine===false)return;var g=G[i++];lireCliky(g.c,g.ty,g.fo,g.L,g.D,suite)})()}
/* la bulle « N documents attendent Cliky » est commune aux deux scanners (produits.js) : PCCH.aLire / PCCH.relire */
function scanApplique(c,d,ty,lu,ht,MQ,calme){var dd=lu&&lu.document||{},m=montantsLu(dd,ht);
    if(!d.fo&&dd.fournisseur)d.fo=dd.fournisseur;if(dd.numero)d.num=dd.numero;if(dd.fournisseur)d.fol=dd.fournisseur;
    if(ty==='ff'&&!d.mt&&m.ttc>0)d.mt=m.ttc;
    finLignes(d,ty,lu,m);
    var hz=hausse(lu);if(hz>0.5)d.hausse=Math.round(hz*100)/100;
    if(ty!=='df'){var R=rapproche(c,lu&&lu.lignes);if(R.ok.length||R.manque.length||R.plus.length){rapprocheFaire(c,R,{fo:d.fo||dd.fournisseur||'',num:dd.numero||''});d.four={ok:R.ok.length,manque:R.manque.length,plus:R.plus.length}}
     if(R.manque.length)MQ.push({fo:d.fo||dd.fournisseur||'',num:dd.numero||'',L:R.manque.map(function(o){return {n:o.x[0],q:Math.round((o.bes-o.q)*100)/100}})})}
    try{saveCH()}catch(_){}
    if(ty==='ff'&&window.PCDEP){var p=(PCDEP.liste()||[]).filter(function(z){return z.doc===d.id})[0];if(p){if(!p.ttc&&m.ttc>0){p.ht=m.ht;p.ttc=m.ttc;p.tva=m.tva}if(dd.fournisseur&&(!p.ou||p.ou==='Facture fournisseur'))p.ou=dd.fournisseur;if(PCDEP.garde)PCDEP.garde()}}
    if(!calme)try{recharger('docs')}catch(_){}
    if(hz>0.5)setTimeout(function(){X.toast('Prix en hausse : +'+eur(hz)+' HT','Votre marge sur '+c.n+' baisse d\'autant. Les nouveaux prix sont dans vos produits si vous les avez cochés.')},900)}
/* 9/12 Cyril : « Cliky peut dans chaque bon de livraison ou facture faire la différence entre les outils et le consommable et les ranger
   par catégorie ? » → chaque ligne lue est gardée dans le document (d.lg) : nom, quantité, unité, montant HT, famille, outil (o) ou
   consommable (c). Un BL sans prix est compté au prix de votre base (est = estimé) quand Cliky a reconnu l'article.
   Le montant HT du BL (d.ht) = son total lu, sinon la somme de ses lignes : c'est lui que les Finances comptent jusqu'à la facture. */
function finLignes(d,ty,lu,m){if(ty!=='bl'&&ty!=='ff')return;var L=(lu&&lu.lignes||[]).map(function(l){var q=+l.quantite||0,pu=+l.prix_ht||0,h=r2(pu*q),est=0;
  if(!pu&&l.avant>0&&l.q_base>0){h=r2(l.avant*l.q_base*(q<0?-1:1));est=1}
  var x={n:String(l.designation||l.article||'Article').slice(0,90),q:q,u:String(l.cond_lu||'').slice(0,30),ht:h,fam:String(l.famille||'Divers').slice(0,40)};
  x.g=window.PCMARGE&&PCMARGE.genre?PCMARGE.genre({g:l.genre==='outil'?'o':l.genre==='consommable'?'c':'',fam:x.fam,n:x.n}):(l.genre==='outil'?'o':'c');if(est)x.est=1;return x});
 d.lg=L;var s=r2(L.reduce(function(a,x){return a+x.ht},0));
 if(ty==='bl'){var h=m&&m.ht>0?m.ht:s;if(h>0){d.ht=h;if(!(m&&m.ht>0))d.est=L.some(function(x){return x.est})?1:0;if(!d.mt)d.mt=m&&m.ttc>0?m.ttc:r2(h*1.2)}}
 d.luLe=auj()}
/* 9/12 : les BL et factures rangés AVANT que Cliky garde les lignes (ou rangés sans réseau) sont relus d'un appui, depuis les Finances.
   La photo peut être déjà partie au coffre (lien) : on la récupère, puis Cliky la lit. Rien n'est remplacé : seuls les montants vides et les lignes sont remplis. */
/* 9/12 15h40 Cyril « quand Cliky calcule, je veux pouvoir faire autre chose ; si je change de page le calcul s'arrête ; il ne veut pas tout lire » :
   une FILE D'ATTENTE gardée sur le téléphone (pc-lect-q). Chaque document est retrouvé par son id à chaque tour : changer de page, la synchro
   ou un rechargement ne coupent plus rien, la lecture reprend toute seule à l'ouverture et au retour du réseau. 3 essais avant « pas pu le lire »,
   avec la vraie raison écrite sous le document. Une seule lecture Cliky par document. */
var LQK='pc-lect-q',LQon=false,LQr={ok:0,ko:0};
function lqGet(){var q=X.lsGet(LQK,[]);return Array.isArray(q)?q:[]}
function lqSet(q){X.lsSet(LQK,q)}
function lqEn(id){return lqGet().some(function(e){return e.id===id})}
function lqNb(c){return lqGet().filter(function(e){return !c||e.c===c.id}).length}
function lqDoc(e){var r=null;Object.keys(CH).some(function(k){var c=CH[k];var d=c&&(c.scans||[]).filter(function(z){return z&&z.id===e.id})[0];if(d)r={c:c,d:d};return !!r});return r}
function lqKo(d){var w=String(d&&d.luKo||'');return /image absente/.test(w)?'photo absente de ce téléphone : rescannez-le':/image 40[34]/.test(w)?'photo introuvable : rescannez-le':/image/.test(w)?'photo pas récupérée : réessayez':/opaque/i.test(w)?'photo à reprendre au service : réessayez':/r[ée]seau|fetch|load failed|network/i.test(w)?'pas de réseau : réessayez':/lourd/i.test(w)?'photo trop lourde : réessayez':/Envoyez une photo|illisible/i.test(w)?'photo illisible : rescannez-le':w&&w!=='lecture'&&w!=='service'?w.replace(/^Lecture impossible : /,'Cliky : ').slice(0,70):'Cliky n\'a pas pu le lire : réessayez'}
/* 9/12 19h40 Cyril « je n'arrive pas à faire passer le dernier BL » (07/12, rangé AVANT le scan propre du 8/12) : sa photo est celle de
   l'appareil, entière et lourde (ou au format HEIC de l'iPhone) ; Cliky refuse au-delà de 3,5 Mo et hors JPEG/PNG/WebP/PDF.
   On envoie alors la MÊME photo entière, redessinée en JPEG plus léger (rien n'est coupé, la photo gardée ne change pas). */
function lqAllege(u){var m=/^data:([^;,]+)[;,]/.exec(u),ty=m?m[1]:'';
 if(!/^image\//.test(ty)||(/^image\/(jpeg|png|webp)$/.test(ty)&&u.length<3.2e6))return Promise.resolve(u);
 return new Promise(function(ok,ko){var im=new Image();im.onload=function(){try{var M=2400,w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,M/Math.max(w,h)),cv=document.createElement('canvas');
   cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);var q=.85,r=cv.toDataURL('image/jpeg',q);
   while(r.length>3.2e6&&q>.4){q-=.15;r=cv.toDataURL('image/jpeg',q)}ok(r)}catch(e){ko(new Error('photo pas récupérée'))}};im.onerror=function(){ko(new Error('photo illisible sur ce téléphone'))};im.src=u})}
function lqB64(d){return lqB64b(d).then(lqAllege)}
function lqB64b(d){var u=docLu(d);if(/^data:/.test(u))return Promise.resolve(u);
 if(/^idb:/.test(u))return window.PCIMG&&PCIMG.prendre?PCIMG.prendre(u.slice(4)).then(function(v){if(!v)throw new Error('image absente');return v}):Promise.reject(new Error('image absente'));
 if(!/^(https?:|blob:|\/)/.test(u))return Promise.reject(new Error('image absente'));
 return fetch(u).then(function(r){if(!r.ok)throw new Error('image '+r.status);return r.blob()}).then(function(b){return new Promise(function(ok2,ko2){var f=new FileReader();f.onload=function(){ok2(String(f.result))};f.onerror=ko2;f.readAsDataURL(b)})})}
var LQD=[],LQM=[];/* doubles possibles et fournitures manquantes : demandés à l'artisan quand aucune fenêtre n'est ouverte */
function lqDep(c,d){if(d.ty!=='ff'||!c||!window.PCDEP||!PCDEP.ajoute||(PCDEP.liste()||[]).some(function(z){return z.doc===d.id}))return;
 PCDEP.ajoute({cat:'mat',ou:d.fo||'Facture fournisseur',ttc:d.mt||0,tva:20,ch:c.id,src:'photo',ph:1,doc:d.id})}
/* 10/12 document de plusieurs pages : Cliky reçoit TOUTES les pages ensemble (une seule lecture, un seul document) */
function lqPages(d){return Promise.all((d&&d.pg||[]).map(function(p){return lqB64(p)}))}
function lqLire(d,c){return Promise.all([lqB64(d),lqPages(d)]).then(function(R){var data=R[0],b={fichier:data,nom:d.n||'document',fournisseur:d.fo||''};if(R[1].length)b.pages=R[1];return window.PCV&&PCV.api?PCV.api('/espace/lire-document',{method:'POST',body:b}):Promise.reject(new Error('service'))})
  .then(function(lu){if(!lu||!lu.ok)throw new Error(lu&&lu.erreur||'lecture');var dd=lu.document||{};delete d.alire;delete d.luKo;
   /* 7/12 RÈGLE : un double possible est GARDÉ, l'artisan choisit en voyant les deux ; la lecture n'est appliquée que s'il garde les deux */
   var dbl=doublon(c,d,dd);if(dbl){d.adbl=1;d.dblDe=dbl.s.id;d.dblCh=dbl.c.id;LQD.push({c:c,q:{d:d,dbl:dbl,go:function(){var M1=[];scanApplique(c,d,d.ty,lu,0,M1,1);lqDep(c,d);lqBase(c,d,lu);LQR.push({c:c,d:d});if(M1.length)LQM.push({c:c,M:M1})}}});return}
   var M1=[];scanApplique(c,d,d.ty,lu,0,M1,1);lqDep(c,d);lqBase(c,d,lu);LQR.push({c:c,d:d});if(M1.length)LQM.push({c:c,M:M1})})}
/* 10/12 : prix et produits lus rangés en fond dans Mes produits (produits.js majAuto), visibles seulement dans Produits */
function lqBase(c,d,lu){try{if((d.ty==='bl'||d.ty==='ff')&&window.PCPROD&&PCPROD.majAuto)PCPROD.majAuto(lu,{fo:d.fo,num:d.num,ty:d.ty,ch:c.n}).catch(function(){})}catch(_){}}
/* 10/12 14h16 Cyril « Cliky a bien fait son travail mais il n'affiche plus le récap » → CHOIX « pour info » : Cliky range tout seul (9/12),
   puis une fenêtre montre ce qu'il a lu (lignes, total), avec OK et Corriger (ouvre le document). Un document à la fois. */
var LQR=[];
function lqRecap(c,d,fin){var hp='';var L=d.lg||[],o=L.filter(function(l){return l.g==='o'}).length,ti=(d.ty==='ff'?'Facture':'BL')+(d.fo?' '+d.fo:'')+(d.num?' n° '+d.num:''),tot=d.ty==='ff'?(d.ht||(d.mt?d.mt/1.2:0)):d.ht;
 var h=rfTete('Lu par Cliky',tot?eur(tot)+(d.est?' *':''):'sans prix',tot?U().trim():'',L.length+' ligne'+(L.length>1?'s':'')+(o?' · dont '+o+' outil'+(o>1?'s':''):'')+' · rangé dans les Finances')+hp+
  (hp&&L.length?'<p class="rfl-hd lqp-hd"><b>Lignes lues</b><span>'+L.length+'</span></p>':'')+
  (L.length?fnList(L.map(function(l){var qn=l.q?String(l.q).replace('.',',')+(l.u&&!/^pi[eè]ce|^u$|^unit/i.test(l.u)?' '+l.u:''):'';return {a:'data-lqrv="1"',ic:l.g==='o'?SVG(PW.cle2):SVG(PW.box),t:l.n,m:l.ht?eur(l.ht)+(l.est?' *':''):'',s:[qn,l.g==='o'?'outil':l.fam].filter(Boolean).join(' · ')}}),1):rfVide("Cliky n'a trouvé aucune ligne sur ce document."))+
  (L.some(function(l){return l.est})?'<p class="hint rf-fin-est">* sans prix sur le BL : compté au prix de votre base, jusqu’à la facture.</p>':'');
 X.xopen(ti,c.n,h,'<button class="btn" id="lqr-cor">Corriger</button><button class="btn go" id="lqr-ok">OK</button>',function(){
  var voir=function(){X.xclose();setTimeout(function(){scanVoir(c,d.id)},350)};
  $('#lqr-cor').addEventListener('click',voir);$$('#xsheet [data-lqrv]').forEach(function(b){b.addEventListener('click',voir)});
  $('#lqr-ok').addEventListener('click',function(){X.xclose();fin()});
  requestAnimationFrame(function(){rflAjuste(ti,c.n,function(){})})})}
function lqQuestions(){if(!LQD.length&&!LQM.length&&!LQR.length)return;var xs=$('#xsheet');if(xs&&(xs.classList.contains('on')||xs.classList.contains('open'))){setTimeout(lqQuestions,3000);return}
 if(LQR.length){var r=LQR.shift();if(!r.d||!(r.c.scans||[]).some(function(z){return z===r.d})){setTimeout(lqQuestions,100);return}lqRecap(r.c,r.d,function(){setTimeout(lqQuestions,600)});return}
 if(LQD.length){var g=LQD[0].c,Q=LQD.filter(function(z){return z.c===g}).map(function(z){return z.q});LQD=LQD.filter(function(z){return z.c!==g});doublesDemander(g,Q,function(){setTimeout(lqQuestions,600)});return}
 var z=LQM.shift();manquants(z.c,z.M);if(LQM.length)setTimeout(lqQuestions,3000)}
/* la page se met à jour seulement si l'artisan est sur les Finances de ce chantier (page ou fenêtre) : on ne le déplace jamais */
var LQW=null;
function lqMaj(c){try{if(!c||cur!==c.id)return;var xs=$('#xsheet'),ouv=xs&&(xs.classList.contains('on')||xs.classList.contains('open'));if(ouv){if(LQW&&LQW.c===c&&xs.querySelector('.fnl'))rentaOuvre(c,LQW.k);return}if(ong==='fin'&&$('#chx'))recharger('fin')}catch(_){}}
function lqTourne(){if(LQon)return;var q=lqGet();
 if(!q.length){if(LQr.ok||LQr.ko){var o=LQr.ok,k2=LQr.ko;LQr={ok:0,ko:0};if(!k2&&LQR.length){}else X.toast(o?(o>1?o+' documents lus par Cliky':'Document lu par Cliky'):'Rien n\'a pu être lu',k2?k2+' n\''+(k2>1?'ont':'a')+' pas pu être lu'+(k2>1?'s':'')+' : la raison est écrite sous le document.':'Les lignes sont rangées dans les Finances.')}setTimeout(lqQuestions,900);return}
 if(navigator.onLine===false||!cliky())return;
 LQon=true;var e=q[0],x=lqDoc(e),fin=function(){LQon=false;setTimeout(lqTourne,250)},
  sors=function(){lqSet(lqGet().filter(function(z){return z.id!==e.id}))};
 if(!x){sors();return fin()}
 lqLire(x.d,x.c).then(function(){LQr.ok++;sors()},function(err){var msg=String(err&&err.message||'');
   if(/image absente|image 40[34]/.test(msg)||(e.t||0)>=2){x.d.luKo=msg.slice(0,80);LQr.ko++;sors()}
   else{var q2=lqGet().filter(function(z){return z.id!==e.id});e.t=(e.t||0)+1;q2.push(e);lqSet(q2)}})
  .then(function(){try{saveCH()}catch(_){}lqMaj(x.c);fin()})}
function relireFin(c,L){var q=lqGet(),n=0;L.forEach(function(d){if(!d||!d.id||q.some(function(e){return e.id===d.id}))return;delete d.luKo;q.push({c:c.id,id:d.id,t:0});n++});lqSet(q);
 if(navigator.onLine===false)X.toast('Pas de réseau','Cliky lira '+(n>1?'ces '+n+' documents':'ce document')+' dès que la connexion revient.');
 else if(n)X.toast('Cliky lit '+(n>1?'les '+n+' documents':'le document'),'Vous pouvez continuer ailleurs : les lignes arrivent toutes seules dans les Finances.');
 try{saveCH()}catch(_){}lqMaj(c);lqTourne()}
/* 9/12 15h52 Cyril « sans avoir à le faire nous-mêmes » : tout BL ou facture pas encore lu (rangé sans réseau, lecture coupée) part tout seul
   dans la file, à l'ouverture et au retour du réseau. Ceux que Cliky n'a pas pu lire (raison écrite) attendent le bouton : jamais relus en boucle. */
function lqAuto(){try{if(!cliky()||!window.PCMARGE||!PCMARGE.detail||navigator.onLine===false)return;var q=lqGet(),n=0;
 Object.keys(CH).forEach(function(k){var c=CH[k];if(!c||!c.scans||!c.scans.length||!c.fin)return;var Z=PCMARGE.detail(c);
  (Z&&Z.aLire||[]).forEach(function(d){if(!d||!d.id||d.luKo||d.adbl||q.some(function(e){return e.id===d.id}))return;q.push({c:c.id,id:d.id,t:0});n++})});
 if(n){lqSet(q);lqMaj(CH[cur])}lqTourne()}catch(_){}}
addEventListener('online',function(){setTimeout(lqAuto,1500)});
setTimeout(lqAuto,4000);/* à l'ouverture de l'Espace : reprise de la file + documents pas encore lus */
/* les doubles possibles, un par un : les deux images côte à côte, l'artisan choisit */
function doublesDemander(c,Q,fin){if(!Q.length){fin();return}var q=Q.shift(),d=q.d,o=q.dbl.s,im=function(z){return scImg(z)?'<img alt="" src="'+z.data+'" style="display:block;width:100%;height:190px;object-fit:contain;border-radius:12px;background:var(--bg)">':'<div class="chs-pdf">'+SVG(PW.docs,22)+'<b>'+esc(z.n||z.t)+'</b></div>'};
 var fait=false,suite=function(){setTimeout(function(){doublesDemander(c,Q,fin)},350)};
 X.xopen('Même document ?','Même numéro et même fournisseur que celui rangé le '+o.d,
  '<div class="chs-dbl" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><figure style="margin:0">'+im(o)+'<figcaption style="display:grid;gap:2px;margin-top:6px"><b>Déjà rangé</b><small>'+esc([o.fo,o.d,q.dbl.c.n].filter(Boolean).join(' · '))+'</small></figcaption></figure><figure style="margin:0">'+im(d)+'<figcaption style="display:grid;gap:2px;margin-top:6px"><b>Nouveau</b><small>'+esc([d.fo,d.d].filter(Boolean).join(' · '))+'</small></figcaption></figure></div>'+
  '<p class="hint" style="margin:10px 2px 0">Rien n\'est supprimé sans vous. Si ce sont deux documents différents, on garde les deux.</p>',
  '<button class="btn" id="chs-dmeme">C\'est le même, retirer le nouveau</button><button class="btn go" id="chs-ddeux">Deux documents différents</button>',function(){
  $('#chs-ddeux').addEventListener('click',function(){if(fait)return;fait=true;delete d.adbl;delete d.dblDe;delete d.dblCh;d.pasDouble=o.id;try{q.go()}catch(_){}try{saveCH()}catch(_){}X.xclose();try{recharger('docs')}catch(_){}suite()});
  $('#chs-dmeme').addEventListener('click',function(){if(fait)return;fait=true;c.scans=(c.scans||[]).filter(function(z){return z.id!==d.id});try{saveCH()}catch(_){}if(window.PCDEP&&PCDEP.retireDoc)PCDEP.retireDoc(d.id);X.xclose();try{recharger('docs')}catch(_){}X.toast('Nouveau retiré','Le document déjà rangé est gardé.');suite()})})}
/* 3/12 (Cyril « ok pour tous ») ---------------------------------------------------------------
   TVA : le TTC et le taux lus sur la facture ; sinon taux 20 % supposé (et dit). */
function montantsLu(dd,ht){ht=+ht||+dd.total_ht||0;var ttc=+dd.total_ttc||0,tva=+dd.tva_taux||0,lu=!!(ttc&&tva);
 if(!tva&&ttc&&ht){var r=(ttc/ht-1)*100;tva=[5.5,10,20].reduce(function(a,b){return Math.abs(b-r)<Math.abs(a-r)?b:a},20);lu=true}
 if(!tva)tva=20;if(!ttc&&ht)ttc=Math.round(ht*(1+tva/100)*100)/100;if(!ht&&ttc)ht=Math.round(ttc/(1+tva/100)*100)/100;
 return {ht:ht,ttc:ttc,tva:tva,lu:lu}}
/* Doublon : même fournisseur et même numéro de facture déjà rangés (dans n'importe quel chantier) */
function doublon(c,d,dd){if(!dd||!dd.numero)return null;var n=normF2(dd.numero),f=normF2(dd.fournisseur||d.fo);if(!n)return null;var r=null;
 Object.keys(CH).some(function(k){var cc=CH[k];return (cc.scans||[]).some(function(z){if(z.id===d.id||!z.num||z.id===d.pasDouble)return false;
  if(normF2(z.num)===n&&(!f||!normF2(z.fol||z.fo)||normF2(z.fol||z.fo).indexOf(f.split(' ')[0])===0||f.indexOf(normF2(z.fol||z.fo).split(' ')[0])===0)){r={c:cc,s:z};return true}return false})});return r}
function normF2(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
/* Hausse : lignes retrouvées dans la base dont le prix lu est plus cher → combien en plus sur ce document (HT) */
function hausse(lu){return Math.round(((lu&&lu.lignes)||[]).reduce(function(s,l){var av=+l.avant,ap=+l.apres,q=+l.quantite,pu=+l.prix_ht;
 if(!(av>0&&ap>av&&q>0&&pu>0))return s;return s+q*pu*(1-av/ap)},0)*100)/100}
/* Manquants du bon de livraison : relancer le fournisseur (e-mail prêt) ou prévoir la livraison au planning */
function manquants(c,MQ){var tout=[];MQ.forEach(function(m){m.L.forEach(function(x){tout.push(x)})});var fo=MQ[0].fo,nums=MQ.map(function(m){return m.num}).filter(Boolean);
 var em=(window.PCPROD&&PCPROD.fourMail&&PCPROD.fourMail(fo))||'';
 var corps='Bonjour,\n\nSur '+(nums.length?'votre bon de livraison n° '+nums.join(', '):'votre dernière livraison')+' pour le chantier '+c.n+(c.v?' ('+c.v+')':'')+', il manque :\n'+tout.map(function(x){return '- '+x.n+' : '+fr(x.q)}).join('\n')+'\n\nPouvez-vous me dire quand ils seront livrés ?\n\nMerci,';
 X.xopen('Il manque '+tout.length+' article'+(tout.length>1?'s':''),(fo?fo+' · ':'')+c.n,
  '<div class="card lst">'+tout.map(function(x){return '<div class="it"><span class="tx"><b>'+esc(x.n)+'</b><small>'+fr(x.q)+' manquant'+(x.q>1?'s':'')+'</small></span></div>'}).join('')+'</div><p class="hint" style="margin-top:10px">Ils restent « commandé » dans les Fournitures du chantier.</p>',
  '<button class="btn" id="mq-liv">Livraison</button><a class="btn go" id="mq-mail" href="mailto:'+encodeURIComponent(em)+'?subject='+encodeURIComponent('Articles manquants · '+c.n)+'&body='+encodeURIComponent(corps)+'">Relancer '+(fo?esc(fo.replace(/\s*[(\-–].*$/,'').split(' ').slice(0,2).join(' ')||fo):'le fournisseur')+'</a>',function(){
  $('#mq-liv').addEventListener('click',function(){X.xclose();var dm=new Date(X.TODAY);dm.setDate(dm.getDate()+1);var iso=dm.getFullYear()+'-'+('0'+(dm.getMonth()+1)).slice(-2)+'-'+('0'+dm.getDate()).slice(-2);
   setTimeout(function(){if(window.PCPLAN&&PCPLAN.fiche)PCPLAN.fiche({ty:'liv',ch:c.id,d:iso,s:'08:00'})},350)});
  $('#mq-mail').addEventListener('click',function(){setTimeout(function(){X.xclose()},300)})})}
function nb2(s){var n=parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:0}
/* 5/12 nouveau style : une rangée de petites tuiles côte à côte (2 + « Voir les N » au-delà de 3) ; la liste complète s'ouvre en fenêtre */
function rfOn(){return document.documentElement.classList.contains('rfpg-on')}
function tuilesRF(c,titre,L,cle,E){E=E||[];if(!L.length&&!E.length)return '';c._rfL=c._rfL||{};c._rfL[cle]={t:titre,L:L};var cap=3-E.length,M=L.length>cap?L.slice(0,cap-1):L;
 return '<div class="ch-row"><div class="sec-h"><h2>'+titre+'</h2>'+(L.length?'<span>'+L.length+'</span>':'')+'</div><div class="ch-stg">'+E.join('')+M.map(function(x){return '<button class="ch-st" type="button" '+(x.a||'')+'><span class="ch-sti">'+x.ic+'</span><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></button>'}).join('')+
  (L.length>cap?'<button class="ch-st" type="button" data-chall="'+cle+'"><span class="ch-sti">'+SVG(PW.docs)+'</span><b>Voir les '+L.length+'</b><small>'+esc(titre.toLowerCase())+'</small></button>':'')+'</div></div>'}
function tuileRF(attr,ic,t,s2){return '<button class="ch-st ch-st-a" type="button" '+attr+'><span class="ch-sti">'+ic+'</span><b>'+t+'</b><small>'+s2+'</small></button>'}
/* le choix « Créer » en fenêtre du bas (nouveau style) ; mêmes actions que les boutons d'avant */
/* 8/12 Cyril « encore dans l'ancien style » : Créer en 4 tuiles (même aspect partout, rien sous le pli) */
function creerTuiles(c,vrai){var at=vrai?'data-chvrai':'data-chnew',x=vrai?VD[c.dos]:null,P=x&&x.dem&&x.dem.pre_devis||[],Dv=vrai?(x&&x.docs||[]).filter(function(y){return y.type==='devis'}):(c.docs||[]).filter(function(d){return d.ty==='devis'}),dv=vrai?Dv.length:(c.fin&&c.fin.ht?Math.max(1,Dv.length):0);
 var L=[['pre','Pré-devis',IC.devis,vrai?(P.length?P.length+' du formulaire':'quand le client remplit le formulaire'):'brouillon à vérifier'],
  ['devis','Devis',IC.devis,vrai?(dv?dv+' déjà · part dans VosFactures':'part dans VosFactures'):(dv?'déjà un devis · brouillon':'brouillon à vérifier')],
  ['ac','Facture d\'acompte',IC.acompte,dv?'reprend le devis':'créez d\'abord le devis'],
  ['fact','Facture',IC.fact,dv?'de fin · reprend le devis':'créez d\'abord le devis']];
 return '<div class="rs-q iv-p">'+L.map(function(q){var non=(q[0]==='ac'||q[0]==='fact')&&!dv;return '<button type="button" class="rs-t rs-b'+(non?' vide':'')+'" '+at+'="'+q[0]+'"><span class="rs-i">'+q[2]+'</span><b>'+esc(q[1])+'</b><small>'+esc(q[3])+'</small></button>'}).join('')+'</div>'}
function creerFenetre(c,vrai){X.xopen('Créer','Pour '+c.n,(rfOn()?creerTuiles(c,vrai):vrai?creerVrai(c):creerHTML(c)),'<button class="btn" data-xclose>Annuler</button>',function(){
  $$('#xsheet [data-chnew]').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.chnew;X.xclose();if((t==='ac'||t==='fact')&&!c.fin.ht){X.toast('Créez d\'abord le devis','La facture reprend les lignes du devis.');return}setTimeout(function(){preFacture(c,t==='fact'?'solde':t)},300)})});
  $$('#xsheet [data-chvrai]').forEach(function(b){b.addEventListener('click',function(){X.xclose();var t=b.dataset.chvrai;setTimeout(function(){actionVrai(c,t)},300)})})})}
/* aucune page ne défile : si la fiche dépasse au-dessus de la barre, les tuiles se resserrent pas à pas */
function chSerre(){var x=document.getElementById('chx');if(!x||!rfOn())return;['ch-s1','ch-s2','ch-s3'].forEach(function(k){x.classList.toggle(k,false)});var dep=function(){if(x.scrollHeight>x.clientHeight+1)return true;var b=x.getBoundingClientRect().bottom,m=0;[].forEach.call(x.querySelectorAll('.ch-st,.card,.sec-h'),function(e){if(e.offsetParent){var r=e.getBoundingClientRect().bottom;if(r>m)m=r}});return m>b+1};/* 5/12 #chx n'a pas d'ascenseur : on mesure aussi le bas des tuiles */
 ['ch-s1','ch-s2','ch-s3'].forEach(function(k){if(dep())x.classList.add(k)})}
function tuilesTout(c,cle,pile){var G=c._rfL&&c._rfL[cle];if(!G)return;
 /* 5/12 nouveau style : cartes séparées (plus de liste à traits) */
 X.xopen(G.t,G.L.length+' · '+c.n,rfOn()?rfCartes(G.L.map(function(x){return {a:x.a,ic:x.ic,t:x.t,s:x.s2||x.s}})):'<div class="card lst cf-l ch-docs">'+G.L.map(function(x){return '<button class="cf-li" type="button" '+x.a+'><span class="cf-av cf-doc">'+x.ic+'</span><span class="tx"><b>'+esc(x.t)+'</b><small>'+esc(x.s2||x.s)+'</small></span><span class="go">›</span></button>'}).join('')+'</div>',
  '<button class="btn" data-xclose>Fermer</button>',function(){
  $$('#xsheet [data-chsv]').forEach(function(b){b.addEventListener('click',function(){scanVoir(c,b.dataset.chsv)})});
  $$('#xsheet [data-cdoc]').forEach(function(b){b.addEventListener('click',function(){voirDoc(c,b.dataset.cdoc)})});
  $$('#xsheet [data-odoc]').forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.odoc.split('|');X.openDoc(p[0],p[1])})})},pile)}
function scansHTML(c){var L=c.scans||[];if(!L.length&&!rfOn())return '';
 /* 5/12 Cyril (« quand il y a trop de documents, le bloc du bas se cache » → « des plus petites tuiles côte à côte ») :
    nouveau style = petites tuiles 3 par ligne, une seule rangée (2 + « Voir les N » au-delà de 3), la fiche ne pousse plus le dossier du client sous la barre */
 if(rfOn())return tuilesRF(c,'Scannés',L.map(function(d){var t=SCTY[d.ty]||SCTY.autre;return {a:'data-chsv="'+d.id+'"',ic:SVG(t[1]),t:d.t,s:d.fo||String(d.d||'').replace(/^\S+\s/,''),s2:(d.num?'n° '+d.num+' · ':'')+scPg(d)+d.d+(d.mt?' · '+eur(d.mt)+' TTC':'')}}),'scans',[tuileRF('data-chscan',SVG(PW.sc),'Scanner','un document')]);
 return '<div><div class="sec-h"><h2>Scannés</h2><span>'+L.length+'</span></div><div class="card lst cf-l ch-docs">'+L.map(function(d){var t=SCTY[d.ty]||SCTY.autre;
  return '<button class="cf-li" type="button" data-chsv="'+d.id+'"><span class="cf-av cf-doc">'+SVG(t[1])+'</span><span class="tx"><b>'+esc(d.t)+(d.fo?' · '+esc(d.fo):'')+'</b><small>'+esc((d.num?'n° '+d.num+' · ':'')+scPg(d)+d.d)+(d.mt?' · '+eur(d.mt)+' TTC':'')+'</small></span><span class="go">›</span></button>'}).join('')+'</div></div>'}
/* 8/12 Cyril (captures BL) : « je ne veux pas une autre fenêtre en plus après avoir touché le document » → toucher un document
   scanné l'ouvre TOUT DE SUITE en grand (même visionneuse que les photos, validée le 7/12) ; les actions sont dedans, en bas :
   Supprimer (deux appuis : rien n'est supprimé sans que l'artisan confirme), Partager, Ouvrir. La croix revient à la liste.
   Même jour : « le vrai numéro du bon de livraison, de la facture, du devis bien visible tout le temps » → en titre, ici et dans les listes ;
   pas lu par Cliky = « Ajouter le n° ». Les photos rangées par le service (lien /espace/ph/…) s'affichent aussi (avant : seulement data:image). */
function scImg(d){var x=String(d&&d.data||'');return /^data:image/.test(x)||(/^https:\/\/[^\s"'<>]+\/espace\/ph\//.test(x))||(/^https?:/.test(x)&&/^image\//.test(d.mime||''))}
function scNum(d){return d&&d.num?'n° '+d.num:''}
/* 10/12 nombre de pages d'un document de plusieurs pages, dans les listes */
function scPg(d){return d&&d.pg&&d.pg.length?(d.pg.length+1)+' pages · ':''}
function scTitre(d){return (d.t||'Document')+(d.num?' n° '+d.num:'')}
function scBlob(d){var x=String(d.data||'');if(/^data:/.test(x)){try{var p=x.split(','),m=(p[0].match(/^data:([^;]+)/)||[])[1]||d.mime||'application/octet-stream',b=atob(p[1]),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return Promise.resolve(new Blob([u],{type:m}))}catch(e){return Promise.reject(e)}}
 return fetch(x).then(function(r){if(!r.ok)throw new Error('http '+r.status);return r.blob()})}
function scNomFichier(d,b){var e=/pdf/.test((b&&b.type)||d.mime||'')?'.pdf':'.jpg',n=[d.t,d.num?'n° '+d.num:'',d.fo].filter(Boolean).join(' ').replace(/[\\\/:*?"<>|]+/g,'-').trim();return (n||'document')+e}
function scanVoir(c,id){var d=(c.scans||[]).filter(function(x){return x.id===id})[0];if(!d)return;
 /* un document « à vérifier » : toucher = de nouveau les deux côte à côte pour choisir */
 if(d.adbl){var oc=CH[d.dblCh]||c,os=(oc.scans||[]).filter(function(z){return z.id===d.dblDe})[0];if(os){doublesDemander(c,[{d:d,dbl:{s:os,c:oc},go:function(){}}],function(){});return}delete d.adbl;try{saveCH()}catch(_){}}
 var o=document.getElementById('ch-phv');if(o)o.remove();o=document.createElement('div');o.id='ch-phv';o.className='phv-doc';o.setAttribute('role','dialog');o.setAttribute('aria-label','Document en grand');
 var img=scImg(d),url=null,PI=0,NP=1+((d.pg||[]).length),q=function(){return PI?d.pg[PI-1]:d},ICX={sup:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.9 12.5h9.2L17.5 7M10 11v5M14 11v5"/>',par:'<path d="M12 15V4M8 8l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',ouv:'<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'};
 o.innerHTML='<div class="phv-h"><span class="phv-t"><b class="phv-dt"></b><small class="phv-sb" data-phvnum role="button" tabindex="0"></small><button type="button" class="phv-no" data-phvnum aria-label="Ajouter le numéro du document">+ Ajouter le n°</button></span><button type="button" class="phv-r" data-phvx aria-label="Fermer">'+SVG('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></div>'+
  '<div class="phv-im phv-dim">'+(img?'<img alt="" draggable="false">'+(NP>1?'<div class="phv-pn" role="group" aria-label="Pages"><button type="button" data-phvpg="-1" aria-label="Page précédente">'+SVG(SCIC.g,18)+'</button><b aria-live="polite"></b><button type="button" data-phvpg="1" aria-label="Page suivante">'+SVG(SCIC.d,18)+'</button></div>':''):'<div class="phv-pdf"><iframe title="Document"></iframe><div class="phv-pdf0">'+SVG(PW.docs,28)+'<b></b><small>Touchez « Ouvrir » pour le voir en entier</small></div></div>')+'</div>'+
  '<div class="phv-act">'+(img&&window.PCSCAN?'<button type="button" class="phv-a" data-phvrot><span class="phv-r">'+SVG(SCIC.rot)+'</span><small>Tourner</small></button>'+
   (d.orig||d.sc||(d.pg||[]).some(function(p){return p.orig||p.sc})?'<button type="button" class="phv-a" data-phvvue><span class="phv-r">'+SVG(d.orig?SCIC.ori:SCIC.scn)+'</span><small>'+(d.orig?'Original':'Scan')+'</small></button>':''):'')+'<button type="button" class="phv-a" data-phvsup><span class="phv-r">'+SVG(ICX.sup)+'</span><small>Supprimer</small></button><button type="button" class="phv-a" data-phvpar><span class="phv-r">'+SVG(ICX.par)+'</span><small>Partager</small></button><button type="button" class="phv-a" data-phvouv><span class="phv-r">'+SVG(ICX.ouv)+'</span><small>Ouvrir</small></button></div>';
 document.body.appendChild(o);
 function entete(){o.querySelector('.phv-dt').textContent=(d.t||'Document')+(d.fo?' · '+d.fo:'');
  /* 8/12 10h08 Cyril : titre = type + fournisseur ; le numéro dessous, en gris, avec la date et l'heure (toucher = le corriger) ;
     pas lu = « + Ajouter le n° » */
  o.querySelector('.phv-sb').textContent=[d.num?'n° '+d.num:'',d.d].filter(Boolean).join(' · ');
  var nb=o.querySelector('button.phv-no');nb.hidden=!!d.num}
 entete();
 var im=o.querySelector('.phv-im');
 /* 10/12 document de plusieurs pages : flèches ‹ › (ou glisser) pour passer d'une page à l'autre ; Tourner, Original et Ouvrir
    agissent sur la page affichée ; Partager envoie toutes les pages */
 function page(i){PI=Math.max(0,Math.min(NP-1,i));var I=im.querySelector('img');if(I){I.src=q().data;I.alt=NP>1?'Page '+(PI+1)+' sur '+NP:''}
  var pn=o.querySelector('.phv-pn');if(pn){pn.querySelector('b').textContent=(PI+1)+' / '+NP;pn.querySelector('[data-phvpg="-1"]').disabled=!PI;pn.querySelector('[data-phvpg="1"]').disabled=PI>=NP-1}
  var bv=o.querySelector('[data-phvvue]'),x=q();if(bv){bv.hidden=!(x.orig||x.sc);bv.querySelector('.phv-r').innerHTML=SVG(x.orig?SCIC.ori:SCIC.scn);bv.querySelector('small').textContent=x.orig?'Original':'Scan'}
  im.classList.remove('zoom')}
 if(img){var I=im.querySelector('img');page(0);
  if(NP>1){var gx=null,gy=0;im.addEventListener('touchstart',function(e){var t=e.touches[0];gx=t.clientX;gy=t.clientY},{passive:true});
   im.addEventListener('touchend',function(e){if(gx==null||im.classList.contains('zoom'))return;var t=e.changedTouches[0],dx=t.clientX-gx,dy=t.clientY-gy;gx=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))page(PI+(dx<0?1:-1))},{passive:true})}
  /* zoom : deux appuis rapides (ou pincer sur ordinateur avec la molette) = agrandi, on se déplace dans le document ; deux appuis = revenir */
  var z=false,t1=0;im.addEventListener('click',function(e){var t=Date.now();if(t-t1<320){t1=0;var r=im.getBoundingClientRect(),fx=(e.clientX-r.left+im.scrollLeft)/im.scrollWidth,fy=(e.clientY-r.top+im.scrollTop)/im.scrollHeight;z=!z;im.classList.toggle('zoom',z);
    if(z)requestAnimationFrame(function(){im.scrollLeft=fx*im.scrollWidth-r.width/2;im.scrollTop=fy*im.scrollHeight-r.height/2})}else t1=t})}
 else{var fr=im.querySelector('iframe'),p0=im.querySelector('.phv-pdf0');p0.querySelector('b').textContent=d.n||scTitre(d);
  scBlob(d).then(function(b){url=URL.createObjectURL(b);fr.src=url;fr.onload=function(){im.classList.add('pret')}}).catch(function(){})}
 function ferme(){document.removeEventListener('keydown',kb);if(url){try{URL.revokeObjectURL(url)}catch(_){}}o.remove()}
 function kb(e){if(e.key==='Escape')ferme()}
 document.addEventListener('keydown',kb);
 o.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true}); /* le glisser-retour de la page ne part pas sous le document */
 var arm=0,sup=o.querySelector('[data-phvsup]');
 o.addEventListener('click',function(e){
  if(e.target.closest('[data-phvx]'))return ferme();
  var bpg=e.target.closest('[data-phvpg]');if(bpg){page(PI+(+bpg.dataset.phvpg));return}
  if(e.target.closest('[data-phvnum]')){var v=prompt('Numéro du '+(d.t||'document').toLowerCase()+' (tel qu\'écrit dessus)',d.num||'');if(v==null)return;v=v.trim();if(v)d.num=v;else delete d.num;try{saveCH()}catch(_){}entete();
   var lb=document.querySelector('#xsheet [data-chsv="'+id+'"] .rfl-t small');if(lb)lb.textContent=lb.textContent.replace(/^n° [^·]+ · /,'').replace(/^/,d.num?'n° '+d.num+' · ':'');
   try{recharger('docs')}catch(_){}return}
  if(e.target.closest('[data-phvsup]')){
   if(!arm){arm=1;sup.classList.add('arm');sup.querySelector('small').textContent='Encore pour supprimer';setTimeout(function(){if(!o.isConnected)return;arm=0;sup.classList.remove('arm');sup.querySelector('small').textContent='Supprimer'},3500);return}
   c.scans=(c.scans||[]).filter(function(x){return x.id!==id});saveCH();ferme();
   /* on revient à la liste d'où on l'a ouvert, sans ce document (vide = la liste se ferme) */
   var li=document.querySelector('#xsheet [data-chsv="'+id+'"]');if(li){var l=li.parentNode;li.remove();if(l&&!l.querySelector('[data-chsv],[data-cdoc],.rfl-c'))X.xclose()}
   recharger('docs');X.toast(scTitre(d)+' supprimé','');return}
  /* 8/12 scan propre : « Tourner » (la feuille et sa photo d'origine) et passer du scan à la photo d'origine (les deux restent gardés) */
  if(e.target.closest('[data-phvrot]')){var br=e.target.closest('[data-phvrot]');if(br.disabled)return;br.disabled=true;
   var enData=function(x){return x?scBlob({data:x}).then(function(b){return new Promise(function(ok,ko){var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=ko;r.readAsDataURL(b)})}).then(function(u){return PCSCAN.tourner(u,90,.7)}):Promise.resolve(x)};
   var x=q();Promise.all([enData(x.data),enData(x.orig),enData(x.sc)]).then(function(R){if(!/^data:image/.test(R[0]))throw new Error('photo');x.data=R[0];if(x.orig)x.orig=R[1];if(x.sc)x.sc=R[2];d.mime='image/jpeg';
    try{saveCH()}catch(_){}var I=o.querySelector('.phv-im img');if(I)I.src=x.data;br.disabled=false;try{recharger('docs')}catch(_){}})
   .catch(function(){br.disabled=false;X.toast('Pas tourné','Le document n\'a pas pu être lu. Vérifiez la connexion.')});return}
  if(e.target.closest('[data-phvvue]')){var bv=e.target.closest('[data-phvvue]');
   var x=q();if(x.orig){x.sc=x.data;x.data=x.orig;delete x.orig}else if(x.sc){x.orig=x.data;x.data=x.sc;delete x.sc}else return;
   try{saveCH()}catch(_){}page(PI);
   try{recharger('docs')}catch(_){}X.toast(x.orig?'Le scan est affiché':'La photo d\'origine est affichée','L\'autre version reste gardée.');return}
  if(e.target.closest('[data-phvpar]')){var PG=[d].concat(d.pg||[]);if(PG.length>1){Promise.all(PG.map(function(x){return scBlob(x)})).then(function(B){var F=[];B.forEach(function(b,i){try{F.push(new File([b],scNomFichier(d,b).replace(/(\.\w+)$/,' p'+(i+1)+'$1'),{type:b.type}))}catch(_){}});
     if(F.length===B.length&&navigator.canShare&&navigator.canShare({files:F}))return navigator.share({files:F,title:scTitre(d)}).catch(function(){});
     B.forEach(function(b,i){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=scNomFichier(d,b).replace(/(\.\w+)$/,' p'+(i+1)+'$1');document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)})})
    .catch(function(){X.toast('Partage impossible','Le document n\'a pas pu être lu. Vérifiez la connexion.')});return}
   scBlob(d).then(function(b){var f=null;try{f=new File([b],scNomFichier(d,b),{type:b.type})}catch(_){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f],title:scTitre(d)}).catch(function(){});
    var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=scNomFichier(d,b);document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)})
   .catch(function(){X.toast('Partage impossible','Le document n\'a pas pu être lu. Vérifiez la connexion.')});return}
  if(e.target.closest('[data-phvouv]')){var w=null;try{w=window.open('','_blank')}catch(_){}
   scBlob(q()).then(function(b){var u=URL.createObjectURL(b);if(w)w.location.href=u;else location.href=u}).catch(function(){if(w)w.close();X.toast('Ouverture impossible','Le document n\'a pas pu être lu. Vérifiez la connexion.')});return}})}

/* ---------- Travaux : avancement, avancement par ouvrage modifiable, point client, avis Google ---------- */
function travaux(c){if(supL(c).length){var sb=supBase(c);if(sb&&sb!==c.supB){c.supB=sb;saveCH()}supAvMaj(c)}var a=avc(c),run=c.st!=='done';
 var h='<div class="card trw-av" id="ch-trav"><div class="trw-hd"><b>Avancement</b><span class="trw-n">'+a+'<small>%</small></span></div><div class="prog"><i style="width:'+a+'%"></i></div>'+
 '<div class="ch-ouv trw-l">'+avL(c).map(function(x){var i=x.i,sp=x.sup;
  var ed=edit&&String(edit.i)===i,v=ed?edit.v:x[2];
  return '<div class="ch-o trw-o'+(ed?' trw-ed':'')+(v>=100?' trw-fini':'')+(sp?' trw-sup':'')+'"><span class="nm"'+(sp&&!sp.fac&&run?' role="button" tabindex="0" data-supm="'+esc(sp.id)+'" aria-label="Modifier ce travail en plus"':'')+'>'+esc(x[0])+'<small>'+(sp?(sp.ok||sp.fac?'<b class="trw-en">'+(sp.av?'Avenant signé':'En plus')+'</b>':'<span class="trw-nw"><i class="trw-pt" aria-hidden="true"></i>'+(sp.av&&sp.av.st==='rejected'?'Avenant refusé':sp.av?'Avenant envoyé':'Accord à demander')+'</span>')+' · '+eur(supHT(sp))+' HT'+(sp.fac?' · facturé':' · '+x[1]+' %'):x[1]+' % du chantier')+'</small></span><span class="pc">'+v+' %</span>'+(!ed&&run?'<span class="bt">'+(x[3]?'<button type="button" class="trw-rd trw-lk" data-odeb="'+i+'" title="Ligne validée, touchez deux fois pour la rouvrir" aria-label="Ligne validée, toucher deux fois pour débloquer">'+IC.cadenas+'<span class="trw-tip">Validée</span></button>':'<button type="button" class="trw-rd" data-omod="'+i+'" aria-label="Modifier '+esc(x[0])+'">'+IC.crayon+'</button>')+'</span>':'<span></span>')+'<div class="prog"><i style="width:'+v+'%"></i></div>'+
   (ed?'<div class="ch-ed trw-edb"><div class="v trw-big"><button type="button" class="trw-rd" data-ev="-5" aria-label="Moins 5 %">'+IC.moins+'</button><b>'+edit.v+' %</b><button type="button" class="trw-rd" data-ev="5" aria-label="Plus 5 %">'+IC.plus+'</button></div>'+
     '<input type="range" min="0" max="100" step="5" value="'+edit.v+'" id="ch-rg" class="trw-rg" style="--p:'+edit.v+'%" aria-label="Avancement de la ligne">'+
     '<div class="q">'+[0,25,50,75,100].map(function(w){return '<button type="button" class="trw-c" data-eq="'+w+'" aria-pressed="'+(edit.v===w)+'">'+w+' %</button>'}).join('')+'</div>'+
     '<div class="ok"><button type="button" class="trw-b" id="ch-eno">'+IC.croix+'Annuler</button><button type="button" class="trw-b trw-b1" id="ch-eok">'+IC.coche+'Valider</button></div></div>':
    '')+'</div>'}).join('')+'</div>'+
  '</div>';
 if(prevenir!=null)h+='<div class="card ch-prev" id="ch-prev"><b>Prévenir le client ?</b><span class="hint">Avancement passé à '+a+' %. Un point du jour est prêt avec ce changement.</span><div class="ok"><button type="button" class="btn" id="ch-pno">Non, pas cette fois</button><button type="button" class="btn go" id="ch-poui">Oui, préparer le message</button></div></div>';
 if(run)h+=pointCard(c);
 h+=avisCard(c);
 if(run)h+='<button type="button" class="btn go cf-go" id="ch-supadd" data-outil="p" data-ol="Travaux en plus" data-oi="plus"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Travaux en plus</span></span></button>';
 return h;}
/* 10/12 Cyril (capture de l'Avancement) : « on ne peut pas créer des travaux ici… qui s'ajouteraient au devis initial, et qu'on retrouvera sur la facture à la fin ».
   Travaux en plus = c.sup [{id,d,q,u,p (prix HT par unité),ok (accord du client),v (% fait),k (ligne validée),le,fac (facturé),off (retiré)}].
   La case du travail cherche dans vos produits et la base Cliky (fenêtre de saisie de l'Espace) ; on vérifie le prix.
   Ils comptent dans l'avancement (au prorata du prix), dans le point du jour et vont sur la facture de fin (pré-facture de solde, ou facture finale VosFactures).
   Retirer = demandé deux fois, et gardé en off:1 pour qu'une vieille copie ne le fasse pas revenir. */
var SPU=['u','m²','ml','h','forfait'];
/* 10/12 8h27 CHOIX Cyril « les deux, au choix » : accord noté par défaut, et pour les gros montants une tuile « Avenant »
   qui envoie au client un petit devis (VosFactures) à signer ; signé (par le client en ligne ou noté ici) = la ligne passe à D'accord.
   L'avenant n'est jamais facturé à part : ses travaux vont sur la facture de fin comme les autres travaux en plus. */
function supVrai(c){var o=dos(c);return !!(enVrai()&&c.dos&&o&&o.vrai)}
function supAvMaj(c){var D=(VD[c.dos]&&VD[c.dos].docs)||[],ch=false;supL(c).forEach(function(s){if(!s.av||s.ok)return;var d=D.filter(function(y){return String(y.id)===String(s.av.id)})[0];
 if(d&&(d.statut==='accepted'||d.statut==='paid')){s.ok=true;s.av.st='accepted';ch=true}else if(d&&d.statut==='rejected'&&s.av.st!=='rejected'){s.av.st='rejected';ch=true}});if(ch)saveCH()}
function supFen(c,sp){var nv=!sp,S=sp?{d:sp.d,q:sp.q,u:sp.u||'u',p:sp.p,ok:!!sp.ok}:{d:'',q:1,u:'u',p:'',ok:true,k:'prestation'},vr=supVrai(c),enc=false;
 var f=function(id,lab,v,ph,typ,x){return '<label class="rs-t iv-in"><small>'+lab+'</small><input id="'+id+'" value="'+esc(v==null?'':v)+'" placeholder="'+ph+'"'+(typ?' inputmode="'+typ+'"':'')+(x||'')+' autocomplete="off"></label>'};
 var tot=function(){return r2(num(S.q)*num(S.p))};
 var acc=function(){return '<span class="rs-i">'+(S.ok?IC.coche:IC.cli)+'</span><b>'+(S.ok?'D\'accord':'À demander')+'</b><small>accord du client</small>'};
 var avT=function(){var A=sp&&sp.av;if(!A)return '<span class="rs-i">'+IC.devis+'</span><b>Avenant</b><small>à faire signer</small>';
  if(A.st==='accepted'||(sp.ok&&A.st!=='rejected'))return '<span class="rs-i">'+IC.coche+'</span><b>Avenant signé</b><small>n° '+esc(A.num||'')+'</small>';
  if(A.st==='rejected')return '<span class="rs-i">'+IC.croix+'</span><b>Avenant refusé</b><small>touchez pour en refaire un</small>';
  return '<span class="rs-i">'+IC.devis+'</span><b>Avenant envoyé</b><small>touchez s\'il est signé</small>'};
 X.xopen(nv?'Travaux en plus':'Travail en plus',c.n+(c.v?' · '+c.v:''),'<div class="iv-fm sp-fm">'+
   (nv?'<label class="rs-t iv-in sp-dt"><div class="sp-dh"><small>Le travail en plus</small><span class="sp-k"><button type="button" data-spk="prestation" aria-pressed="true">Pose</button><button type="button" data-spk="produit" aria-pressed="false">Produit</button></span></div><input id="sp-d" value="" placeholder="Ex. habillage du coffre de volet" data-sxprod autocomplete="off"></label>':
    f('sp-d','Le travail en plus',S.d,'Ex. habillage du coffre de volet','',' data-sxprod'))+
   '<div class="iv-2 iv-22">'+f('sp-q','Quantité',S.q===''?'':fr(S.q),'1','decimal')+
    '<button type="button" class="rs-t rs-b" id="sp-u"><span class="rs-i">'+IC.trav+'</span><b>'+esc(S.u)+'</b><small>unité</small></button></div>'+
   '<div class="iv-2 iv-22">'+f('sp-p','Prix HT par '+(S.u==='forfait'?'forfait':S.u),S.p===''?'':fr(S.p),'0,00','decimal')+
    '<div class="rs-t sp-t"><small>Total HT</small><b id="sp-tt">'+eur(tot())+'</b></div></div>'+
   '<div class="iv-2 iv-22"><button type="button" class="rs-t rs-b'+(S.ok?' on':'')+'" id="sp-ok">'+acc()+'</button>'+
    (vr?'<button type="button" class="rs-t rs-b'+(sp&&sp.av&&sp.ok?' on':'')+'" id="sp-av">'+avT()+'</button>':
     nv?'':'<button type="button" class="rs-t rs-b" id="sp-x"><span class="rs-i">'+IC.croix+'</span><b>Retirer</b><small>du chantier</small></button>')+'</div></div>',
  (vr&&!nv?'<button class="btn" id="sp-x">Retirer</button>':'')+'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="sp-go">'+(nv?'Ajouter':'Enregistrer')+'</button>',function(){
  var d=$('#xsheet #sp-d'),q=$('#xsheet #sp-q'),p=$('#xsheet #sp-p'),u=$('#xsheet #sp-u');
  var maj=function(){S.q=q.value;S.p=p.value;var t=$('#xsheet #sp-tt');if(t)t.textContent=eur(tot())};
  q.addEventListener('input',maj);p.addEventListener('input',maj);
  /* nouvelle ligne : rangée dans Mes produits comme pose (par défaut) ou comme produit (Cyril 10/12) */
  var dt=$('#xsheet .sp-dt');if(dt)dt.addEventListener('click',function(e){var k=e.target.closest('[data-spk]');
   if(!k)return;e.preventDefault();S.k=k.getAttribute('data-spk');
   dt.querySelectorAll('[data-spk]').forEach(function(x){x.setAttribute('aria-pressed',String(x===k))})});
  var pu=function(){u.querySelector('b').textContent=S.u;var lb=p.closest('label');if(lb)lb.querySelector('small').textContent='Prix HT par '+(S.u==='forfait'?'forfait':S.u)};
  u.addEventListener('click',function(){S.u=SPU[(SPU.indexOf(S.u)+1)%SPU.length];pu()});
  /* produit choisi dans les propositions : son unité et son prix (à vérifier) */
  d.addEventListener('pc-sxprod',function(e){var x=e.detail||{};if(x.u){S.u=String(x.u).replace(/^m2$/,'m²');pu()}if(+x.p>0&&!num(p.value)){p.value=fr(x.p);maj()}});
  $('#xsheet #sp-ok').addEventListener('click',function(){S.ok=!S.ok;this.classList.toggle('on',S.ok);this.innerHTML=acc()});
  var arme=function(el,b2,s2,fin){if(el.dataset.arm)return true;var B=el.querySelector('b'),Sm=el.querySelector('small'),b0=B?B.textContent:el.textContent,s0=Sm?Sm.textContent:'';el.dataset.arm='1';
   if(B){B.textContent=b2;if(Sm)Sm.textContent=s2}else el.textContent=b2;setTimeout(function(){if(el.isConnected&&el.dataset.arm){delete el.dataset.arm;if(B){B.textContent=b0;if(Sm)Sm.textContent=s0}else el.textContent=b0}},3500);return false};
  var bx=$('#xsheet #sp-x');if(bx)bx.addEventListener('click',function(){if(!arme(bx,'Touchez encore','pour le retirer'))return;
   sp.off=1;sp.le=maint();c.pointTxt=null;saveCH();attente('sup');X.xclose();recharger('trav');X.toast('Travail en plus retiré',sp.d)});
  /* lit et garde la fenêtre ; renvoie le travail en plus, ou rien s'il manque quelque chose */
  var garder=function(){var t=(d.value||'').trim();maj();
   if(!t){X.toast('Le travail en plus','Écrivez ce qui est fait en plus.');d.focus();return null}
   if(!(num(S.q)>0)){X.toast('La quantité','Il faut au moins 1.');q.focus();return null}
   if(!(num(S.p)>0)){X.toast('Le prix HT','Il sert pour l\'avancement et la facture de fin.');p.focus();return null}
   var b=supBase(c);if(b)c.supB=b;c.sup=c.sup||[];
   var o=sp||{id:'s'+Date.now().toString(36),v:0,le:maint()};o.d=t;o.q=num(S.q);o.u=S.u;o.p=num(S.p);o.ok=S.ok;if(nv){c.sup.push(o);sp=o;nv=false;try{if(X.ajoutBase)X.ajoutBase({d:t,u:S.u,p:num(S.p),k:S.k==='produit'?'produit':'prestation',f:'Travaux en plus',x:'Ajouté depuis un chantier'})}catch(z){}}
   c.pointTxt=null;saveCH();attente('sup');var na=avc(c);if(X.updPin)X.updPin(c,na);return o};
  var av=$('#xsheet #sp-av');if(av)av.addEventListener('click',function(){if(enc)return;var A=sp&&sp.av;
   if(!en()){X.toast('Pas de réseau','L\'avenant part par internet : réessayez quand le réseau revient. Le travail en plus, lui, est gardé.');garder();return}
   /* avenant envoyé : toucher deux fois = le client l'a signé (noté aussi dans VosFactures, sans acompte) */
   if(A&&A.st!=='rejected'){if(sp.ok&&A.st==='accepted')return;if(!arme(av,'Touchez encore','le client l\'a signé'))return;enc=true;
    PCV.api('/espace/statut',{method:'POST',body:{id:+A.id,statut:'accepted',pourcentage:0}}).then(function(){A.st='accepted';sp.ok=true;S.ok=true;saveCH();X.xclose();recharger('trav');X.toast('Avenant signé',sp.d+' · d\'accord')},
     function(e){enc=false;X.toast('Pas fait',e.message)});return}
   if(!arme(av,'Touchez encore','pour l\'envoyer au client'))return;
   var o=garder();if(!o)return;enc=true;av.querySelector('b').textContent='Envoi…';
   var L=[{libelle:'Travaux en plus : '+o.d,quantite:o.q,unite:o.u==='u'?'':o.u,total:supHT(o)}];
   PCV.api('/espace/devis',{method:'POST',body:{contact:c.dos,main:true,titre:'Avenant · '+o.d,lignes:{materiaux:[],main_oeuvre:L}}}).then(function(x){
     var dv=x&&x.devis;if(!dv||!dv.id)throw new Error('L\'avenant n\'a pas été créé.');o.av={id:String(dv.id),num:dv.numero||'',st:'issued',le:maint()};o.ok=false;saveCH();
     return PCV.api('/espace/envoyer',{method:'POST',body:{id:+dv.id}}).then(function(){o.av.st='sent';saveCH();X.xclose();recharger('trav');X.toast('Avenant envoyé au client','n° '+o.av.num+' · '+eur(supHT(o))+' HT. Signé, la ligne passe à D\'accord.')},
      function(e){saveCH();X.xclose();recharger('trav');X.toast('Avenant créé, pas envoyé',e.message+' · Il est dans Devis et factures du client.')})})
    .catch(function(e){enc=false;X.toast('Avenant pas fait',e.message);var bb=av.querySelector('b');if(bb)bb.textContent='Avenant'})});
  $('#xsheet #sp-go').addEventListener('click',function(){var n0=nv,o=garder();if(!o)return;X.xclose();recharger('trav');
   X.toast(n0?'Travail en plus ajouté':'Travail en plus enregistré',eur(supHT(o))+' HT · il ira sur la facture de fin'+(o.ok?'':' · accord du client à demander'))})});}
function salut(o){if(!o)return 'Bonjour,';var n=o.prenom?(o.civ?o.civ+' ':'')+o.nom:(o.contact||o.n||'').split(',')[0];return 'Bonjour '+n.replace(/^(SCI|SARL|SAS|Cabinet|Boulangerie)\s.*/,'').trim()+','}
function pointTexte(c){var o=dos(c),LA=avL(c),fait=LA.filter(function(x){return x[2]>=100}).map(function(x){return x[0].toLowerCase()}),enc=LA.filter(function(x){return x[2]>0&&x[2]<100}),apres=LA.filter(function(x){return x[2]===0})[0];
 var t=salut(o).replace(/ ,$/,',')+'\n\nPoint du jour sur votre chantier : '+avc(c)+' % des travaux sont faits.';
 if(fait.length)t+='\nTerminé : '+fait.join(', ')+'.';
 if(enc.length)t+='\nEn cours : '+enc.map(function(x){return x[0].toLowerCase()+' ('+x[2]+' %)'}).join(', ')+'.';
 if(apres)t+='\nEnsuite : '+apres[0].toLowerCase()+'.';
 var sg=signature();return t+'\n\nBonne soirée,'+(sg?'\n'+sg:'');}
function pointCard(c){var txt=c.pointTxt||pointTexte(c);
 return '<div class="card trw-pt" id="ch-pt"><div class="trw-hd"><b>Point du jour pour le client</b>'+(c.pointSent?'<span class="pill ok">Envoyé</span>':'<span class="pill todo">À valider</span>')+'</div>'+
  '<textarea class="ch-sms" id="ch-ptt" rows="4" aria-label="Message au client, à relire avant l\'envoi">'+esc(txt)+'</textarea>'+
  '<div class="trw-act"><button type="button" class="trw-b" id="ch-ptr">'+IC.refaire+'Refaire</button><button type="button" class="trw-b trw-b1" id="ch-pts">'+IC.sms+(c.pointSent?'Renvoyer':'Envoyer le SMS')+'</button></div></div>';}
var QUAND=[['jour','Le jour de la facture finale'],['lendemain','Le lendemain (conseillé)'],['3j','3 jours après']];
function avisCard(c){var a=c.avis||(c.avis={on:true,quand:'lendemain'}),k=0;QUAND.forEach(function(q,i){if(q[0]===a.quand)k=i});var nx=QUAND[(k+1)%QUAND.length][0],lab=QUAND[k][1].replace(' (conseillé)','').replace('Le jour de la facture finale','Le jour même');
 return '<div class="card trw-avis" id="ch-avis">'+(window.PCTAG?PCTAG('avis'):'')+'<div class="ch-sw"><span>'+(window.PCTAG?'':'Demander un avis Google')+'<small>'+(c.st==='done'?(a.on?'Envoyée après la facture finale.':'Pas de demande pour ce chantier.'):(a.on?'Après la facture finale :':'Désactivé pour ce chantier.'))+(a.on&&c.st!=='done'?' <button type="button" class="trw-q" data-avq="'+nx+'">'+lab.toLowerCase()+' ›</button>':'')+'</small></span><button type="button" class="ch-tg" role="switch" aria-checked="'+!!a.on+'" id="ch-avt" aria-label="Demander un avis Google"></button></div></div>';}

/* ---------- Rappel automatique de facture de situation (Cyril 19/11 : gros chantiers ou chantiers longs), réglable ---------- */
var SITR=[['mois','Chaque fin de mois'],['quinz','Toutes les 2 semaines'],['palier','À chaque palier de 25 %'],['non','Jamais']];
var SITS=[['15j','Chantiers de plus de 15 jours'],['5000','Chantiers de plus de 5 000 € HT'],['tous','Tous les chantiers']];
function sitReg(){var r=X.lsGet('pc-sit-reg',null)||{};return {ry:r.ry||'mois',se:r.se||'15j'}}
function sitDur(c){var a=c.d1||'',b=c.d2||'';if(c.id==='alpes'){a=PCDEMO.sh('2026-10-14');b=PCDEMO.sh('2026-10-19')}if(!a||!b)return 0;return Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5)+1}
function sitPour(c){var R=sitReg();if(R.ry==='non'||c.sitOff||c.st==='done'||!c.fin||!c.fin.ht)return false;return R.se==='tous'||(R.se==='5000'&&c.fin.ht>=5000)||(R.se==='15j'&&sitDur(c)>=15)}
function finMois(d){return new Date(d.getFullYear(),d.getMonth()+1,0)}
function sitProchain(c){var R=sitReg(),t=X.TODAY||new Date(),a=avc(c);
 if(R.ry==='palier'){var p=(Math.floor(a/25)+1)*25;return p>=100?'':'à '+p+' % d\'avancement'}
 var f=finMois(t);if(R.ry==='quinz'&&t.getDate()<15)f=new Date(t.getFullYear(),t.getMonth(),15);return 'le '+dt(X.iso(f))}
function sitDu(c){if(!sitPour(c))return '';var R=sitReg(),a=avc(c),t=X.TODAY||new Date();if(a<=0||a>=100)return '';var der=c.sitPct||0;
 if(R.ry==='palier'){var p=Math.floor(a/25)*25;return p>der&&p>0?'palier de '+p+' % atteint':''}
 var fm=finMois(t).getDate()-t.getDate();if(fm<=3)return 'fin du mois';if(R.ry==='quinz'&&t.getDate()>=13&&t.getDate()<=15)return 'mi-mois';return ''}
function sitTxt(c){var R=sitReg(),lab=SITR.filter(function(x){return x[0]===R.ry})[0][1];return c.sitOff?'désactivé':R.ry==='non'?'aucun':lab.toLowerCase()}
function sitLigne(c){var R=sitReg(),ok=sitPour(c),lab=SITR.filter(function(x){return x[0]===R.ry})[0][1];
 var sub=c.sitOff?'Désactivé pour ce chantier':R.ry==='non'?'Aucun rappel':!ok?'Pas pour ce chantier ('+SITS.filter(function(x){return x[0]===R.se})[0][1].toLowerCase()+')':sitDu(c)?'À préparer maintenant : '+sitDu(c):(sitProchain(c)?'Prochain rappel '+sitProchain(c):'Plus de rappel : chantier presque fini');
 return '<button type="button" class="cp-l" id="sit-reg" style="width:100%;text-align:left" title="'+esc(sub)+'"><span class="r">'+IC.agenda+'</span><span class="tx"><b>Rappel : '+esc(lab.toLowerCase())+'</b></span><span class="sit-m">Modifier ›</span></button>'}
function sitReglages(c){if(rfOn())return sitReglages2(c);var R=sitReg();
 var h='<p class="hint" style="margin:0 0 6px">Quand vous rappeler de préparer une facture de situation ?</p><div class="cp-chs">'+SITR.map(function(x){return '<button type="button" class="cp-chp" data-sry="'+x[0]+'" aria-pressed="'+(R.ry===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'+
  '<p class="hint" style="margin:14px 0 6px">Pour quels chantiers ?</p><div class="cp-chs">'+SITS.map(function(x){return '<button type="button" class="cp-chp" data-sse="'+x[0]+'" aria-pressed="'+(R.se===x[0])+'">'+esc(x[1])+'</button>'}).join('')+'</div>'+
  '<p class="hint" style="margin:14px 0 6px">Ce chantier</p><div class="cp-chs"><button type="button" class="cp-chp" id="sit-off" aria-pressed="'+!!c.sitOff+'">Pas de rappel pour ce chantier</button></div>'+
  '<p class="hint" style="margin:14px 0 0">Le rappel arrive dans « À faire » du chantier. La pré-facture reprend l\'avancement ; vous vérifiez avant tout envoi. Ces réglages valent pour tous vos chantiers.</p>';
 X.xopen('Rappel de situation',c.n,h,'<button class="btn go" data-xclose>C\'est bon</button>',function(){
  var maj=function(k,v){var r=sitReg();r[k]=v;X.lsSet('pc-sit-reg',r);sitReglages(c);recharger(ong)};
  $$('[data-sry]').forEach(function(b){b.addEventListener('click',function(){maj('ry',b.dataset.sry)})});
  $$('[data-sse]').forEach(function(b){b.addEventListener('click',function(){maj('se',b.dataset.sse)})});
  $('#sit-off').addEventListener('click',function(){c.sitOff=!c.sitOff;saveCH();sitReglages(c);recharger(ong)})})}
/* ---------- 5/12 Cyril « dans la rentabilité je veux tout voir : facture, commande, devis, bon de livraison, coût du chantier » ----------
   Nouveau style : la page Finances devient la rentabilité du chantier. Le bloc noir garde « Il vous reste ».
   Dessous, deux rangées de tuiles : Vendu (Devis, Factures, Facturer) et Dépensé (Coût du chantier, Factures fournisseur, Commandes et livraisons).
   Chaque tuile ouvre sa fenêtre avec le détail en cartes séparées (pas de liste à traits). */
function rfCartes(L){return '<div class="rfl">'+L.map(function(x){var tag=x.a?'button':'div';return '<'+tag+(x.a?' type="button" '+x.a:'')+' class="rfl-c'+(x.dk?' rf-dk':'')+'"><span class="rfl-i">'+(x.ic||'')+'</span><span class="rfl-t"><b>'+esc(x.t)+'</b>'+(x.s?'<small>'+esc(x.s)+'</small>':'')+'</span>'+(x.m!=null?'<strong>'+esc(x.m)+'</strong>':'')+(x.a?'<i class="rfl-go" aria-hidden="true">›</i>':'')+'</'+tag+'>'}).join('')+'</div>'}
function rfSomme(L){return '<div class="rfl-s">'+L.map(function(l){return '<span>'+esc(l[0])+'</span><b'+(l[2]?' class="rfl-st"':'')+'>'+esc(l[1])+'</b>'}).join('')+'</div>'}
function rfTete(k,n,u,s){return '<div class="rf-xhd" hidden data-k="'+esc(k)+'" data-n="'+esc(n)+'" data-u="'+esc(u||'')+'" data-s="'+esc(s||'')+'"></div>'}
/* 9/12 Cyril « le TTC et le HT suivent bien l'artisan ? » : auto-entrepreneur (Ma TVA = non) → pas de « HT », dépenses comptées TTC */
function AE(){return !!(window.PCMARGE&&PCMARGE.ae&&PCMARGE.ae())}function U(){return AE()?'':' HT'}
function rentaData(c){var f=cfin(c),m=window.PCMARGE?PCMARGE.ch(c):null,D2=c.docs||[],dep=(window.PCDEP&&PCDEP.liste()||[]).filter(function(x){return c.id&&x.ch===c.id});
 var FC=D2.filter(function(d){return /^(ac|sit|solde|fact)$/.test(d.ty)}),DV=D2.filter(function(d){return d.ty==='devis'||d.ty==='pre'});
 var o=dos(c),dvo=o&&(o.docs||[]).indexOf('devis')>=0;
 var CMD=(c.four||[]).filter(function(x){return /command|livr|dépôt/.test(x[2]||'')}),BL=(c.scans||[]).filter(function(d){return d.ty==='bl'});
 var FF=(c.fact&&c.fact.length?c.fact.map(function(x,i){return {t:x.n,s:(x.ty||'Facture')+' · '+x.d,mt:x.tot,a:'data-fact="'+i+'"',ht:1}}):(c.reel||[]).map(function(r){return {t:r[0],s:'achat rangé',mt:num(r[1]),ht:1}}))
  .concat(dep.filter(function(x){return x.cat==='mat'}).map(function(x){return {t:x.ou||'Facture fournisseur',s:(x.d||'')+(x.doc?' · scannée':''),mt:x.ttc,ttc:1,a:x.doc?'data-chsv="'+x.doc+'"':''}}));
 var FFs=(c.scans||[]).filter(function(d){return d.ty==='ff'&&!dep.some(function(x){return x.doc===d.id})});
 return {f:f,m:m,FC:FC,DV:DV,dvo:dvo,CMD:CMD,BL:BL,FF:FF,FFs:FFs,dep:dep}}
/* 5/12 8h14 Cyril : « un graphique dans le bloc noir qui montre tout, qu'on verrait aussi dans une petite tuile sur la fiche chantier ».
   Une seule barre = le prix vendu HT : achats, frais, salariés, et ce qu'il vous reste (laiton). Si le coût dépasse le prix, la part en trop est marquée « perte ». */
function rentaBarre(c,mini){var Z=window.PCMARGE&&PCMARGE.detail&&c.fin?PCMARGE.detail(c):null,m=Z&&Z.m;if(!m||(!m.ht&&!Z.tot))return '';
 /* 9/12 : la barre sépare consommables et outils (lus par Cliky dans les BL et factures) ; sans devis, elle montre seulement ce qui est dépensé */
 var cout=m.ach+m.frais+m.sal,tot=Math.max(m.ht,cout)||1,pc=function(v){return Math.max(0,v)/tot*100},e0=function(v){return eur(v).replace(/,\d\d/,'')};
 var P=[['a','Consommables',Z.cons.t],['o','Outils',Z.out.t],['f','Frais',Z.frais.t],['s','Salariés',m.sal]].concat(m.ht?[[m.reste<0?'p':'r',m.reste<0?'Perte':'Il vous reste',Math.abs(m.reste)]]:[]);
 var bar='<div class="rfg-b'+(mini?' rfg-mini':'')+'">'+P.filter(function(x){return x[2]>0}).map(function(x){return '<i class="rfg-'+x[0]+'" style="width:'+pc(x[2]).toFixed(1)+'%"></i>'}).join('')+'</div>';
 if(mini)return bar;
 return bar+'<div class="rfg-l">'+P.filter(function(x){return x[2]>0||x[0]==='a'||x[0]==='r'||x[0]==='p'}).map(function(x){return '<span><i class="rfg-'+x[0]+'"></i>'+x[1]+' <b>'+e0(x[2])+'</b></span>'}).join('')+'</div>'}
/* une ligne de Finances : icône, nom, montant, curseur (part), petite phrase ; icône noire + point rouge = à lire par Cliky */
function fnLi(x){var bar=x.p!=null?'<span class="fnl-b'+(x.k?' fnl-k'+x.k:'')+(x.v?' fnl-v':'')+(x.neg?' fnl-n':'')+'"><i style="width:'+Math.max(x.p>0?2:0,Math.min(100,x.p)).toFixed(1)+'%"></i></span>':'';
 /* 9/12 13h19 CHOIX Cyril E (comme Mail, Things, Qonto) : ligne qui attend quelque chose = icône noire + point rouge, « N à lire » dans la petite phrase ; plus de nombre rouge */
 var sp=x.pt&&+x.pt>0?x.pt+' à lire par Cliky':'',sm=sp&&x.s?sp+' · '+x.s:sp||x.s||'';
 return '<button type="button" class="fnl-c'+(x.dk?' fnl-dk':'')+(x.pt?' fnl-hot':'')+'" '+(x.a||'')+'><span class="fnl-i">'+x.ic+(x.pt?'<i class="pc-pt" aria-label="'+esc(sp||'à lire')+'"></i>':'')+'</span><span class="fnl-t"><span class="fnl-l"><b>'+esc(x.t)+'</b>'+(x.m?'<strong>'+esc(x.m)+'</strong>':'')+'</span>'+bar+(sm?'<small>'+esc(sm)+'</small>':'')+'</span><i class="fnl-go" aria-hidden="true">›</i></button>'}
function fnList(L,fen){return '<div class="fnl'+(fen?' rfl':'')+'">'+L.map(fnLi).join('')+'</div>'}
function rentaRF(c){var R=rentaData(c),f=R.f,m=R.m;
 var e0=function(v){return eur(v).replace(/,\d\d/,'')};
 /* 9/12 10h30 Cyril : « pour les finances je voyais plus ça comme une liste avec des curseurs et leur petit logo pour lire d'un coup d'œil »
    → une ligne par poste : petite icône, nom, montant, et un curseur (barre) qui montre sa part ; un appui ouvre le détail.
    Ce que Cliky lit dans les BL et factures (outils / consommables par catégorie, 9/12) alimente les lignes Dépensé. */
 var Z=window.PCMARGE&&PCMARGE.detail&&c.fin?PCMARGE.detail(c):null,ht=X.venduHT?X.venduHT(c):+c.fin.ht||0,tot=Z?Z.tot:0,base=Math.max(ht,tot)||1;
 var top=function(z){return z.F.slice(0,2).map(function(x){return x.n+' '+e0(x.t)}).join(' · ')};
 var nLi=Z?Z.aLire.filter(function(d){return !lqEn(d.id)&&!d.adbl}).length:0,nQ=lqNb(c),nF=R.FF.length+R.FFs.length,nB=R.BL.length;
 /* 9/12 11h : une seule ligne pour Vendu + Encaissé (le curseur se remplit au fil des paiements) */
 /* 9/12 11h15 Cyril « regarde les concurrents… petit et simple, compris en un coup d'œil » :
    façon banques (Qonto, Revolut) et logiciels de chantier (prévu / dépensé par poste) : deux petites cartes, lignes courtes,
    une icône, un nom, un montant, un curseur fin. Consommables : curseur = dépensé sur le prévu du devis (rouge si dépassé). */
 var pv=window.PCMARGE&&PCMARGE.prevu?PCMARGE.prevu(c):0,cs=Z?Z.cons.t:0,ot=Z?Z.out.t:0,fr2=Z?Z.frais.t+Z.sal:0,pc=function(v){return ht?Math.round(v/ht*100)+' % du prix':''};
 /* 9/12 13h05 Cyril « Encaisser peut-être juste dans le bloc noir » : ligne Encaissé retirée de la page, l'encaissé est dans le bloc noir ; la fenêtre Factures s'ouvre depuis Documents.
    9/12 13h Cyril « ne mélange pas TTC et HT ; un moyen plus sympa d'afficher le prévu et l'encaissé ? » :
    une seule ligne en HT, un seul curseur : ce qui est encaissé sur ce qui est prévu au devis */
 var encH=ht&&f.ttc?Math.round((f.ttc-f.rest)/f.ttc*ht*100)/100:0;
 var LA=[{a:'data-rfr="fact"',ic:IC.fact,t:'Encaissé',m:ht?e0(encH)+' / '+e0(ht)+U():'—',s:ht?(f.rest?'reste '+e0(ht-encH)+U()+' à encaisser':'tout est encaissé'):'pas encore de devis',p:ht?encH/ht*100:0,v:1}];
 var LD=[{a:'data-rfr="cons"',ic:SVG(PW.box),t:'Consommables',m:pv?e0(cs)+' / '+e0(pv):e0(cs),s:pv?(cs>pv?e0(cs-pv)+' de plus que prévu au devis':'prévu au devis · reste '+e0(pv-cs)+' à prendre'):'',p:pv?cs/pv*100:cs/base*100,neg:pv&&cs>pv},
  {a:'data-rfr="out"',k:'o',ic:SVG(PW.cle2),t:'Outils',m:e0(ot),p:ot/base*100},
  {a:'data-rfr="frais"',k:'f',ic:SVG(PW.eur),t:'Frais',m:e0(fr2),p:fr2/base*100}];
 var LP=[{a:'data-rfr="pieces"',ic:SVG(PW.docs),t:'Documents',m:'',pt:cliky()?nLi:0,s:nQ&&cliky()?'Cliky lit '+nQ+' document'+(nQ>1?'s':'')+'…':''}];
 var grp=function(t,d,L){return '<div class="fng">'+(t?'<div class="fng-h"><b>'+esc(t)+'</b>'+(d?'<span>'+esc(d)+'</span>':'')+'</div>':'')+fnList(L)+'</div>'};
 return '<div class="rf-rg" hidden>'+(ht?/* 9/12 13h13 Cyril OUI : la barre du bloc noir = l'encaissé (comme le texte au-dessus) */'<div class="rfg-b"><i class="rfg-r" style="width:'+Math.min(100,encH/ht*100).toFixed(1)+'%"></i></div>':rentaBarre(c))+'</div><div class="fng-w">'+grp('Dépensé',e0(tot)+(ht?' · '+Math.round(tot/ht*100)+' % du prix':''),LD)+'<div class="fng fng-fin">'+fnList(LP)+'</div>'+'</div>'+'<button type="button" hidden data-rfr="cout"></button>'+
  /* bloc noir de la page : ce qui reste (avec devis) ou ce qui est dépensé (sans devis), et la barre en dessous */
  '<div class="ch-hero" hidden data-chart="1" data-go="[data-rfr=&quot;cout&quot;]" data-k="'+(m&&ht?(m.reste<0?'Perte':'Il vous reste'):'Dépensé')+'" data-n="'+esc(m&&ht?e0(Math.abs(m.reste)).replace(/\s*€$/,''):e0(tot).replace(/\s*€$/,''))+'" data-u="€'+U()+'" data-s="'+esc(m&&ht?(f.rest?'encaissé '+e0(encH)+' sur '+e0(ht)+U():'tout est encaissé · '+e0(ht)+U()):(tot?'consommables '+e0(Z.cons.t)+' · outils '+e0(Z.out.t):'Les BL et factures scannés arrivent ici'))+'"></div>'+
  '<button type="button" data-rfr="cout" hidden></button>'+
  /* barre du bas (geste principal de la page) : Scanner un BL ou une facture ; Facturer ; faire lire ce qui attend Cliky */
  '<button type="button" hidden data-chscan data-outil data-ol="Scanner" data-oi="scan"></button>'+
  (ht&&f.rest?'<button type="button" hidden data-rfr="facturer" data-outil'+(nLi?'':'="p"')+' data-ol="Facturer" data-oi="plus"></button>':'')+
  (nLi&&cliky()?'<button type="button" hidden data-finrel2 data-outil="p" data-ol="Faire lire ('+nLi+')" data-oi="doc"></button>':nQ&&cliky()?'<button type="button" hidden data-finlq data-outil data-ol="Cliky lit… ('+nQ+')" data-oi="doc"></button>':'')}
/* 8/12 Cyril « toutes les fenêtres en tuiles » : les fenêtres de Finances (Devis, Factures, Coût, Fournisseurs, Commandes)
   passent des lignes aux tuiles : montant en sous-titre, détail en plus si la tuile est grande, « Voir les N autres » si trop. */
function rfTu(L){return '<div class="rs-q iv-p">'+L.map(function(x){var tag=x.a?'button':'div';return '<'+tag+(x.a?' type="button" '+x.a:'')+(x.al?' data-pt="!"':'')+' class="rs-t rs-b'+(x.a?'':' iv-nb')+(x.dk?' on':'')+(x.al?' al':'')+'"><span class="rs-i">'+(x.ic||'')+'</span><b>'+esc(x.t)+'</b><small>'+esc(x.m!=null?x.m:(x.s||''))+'</small>'+(x.m!=null&&x.s?'<span class="iv-d"><q>'+esc(x.s)+'</q></span>':'')+'</'+tag+'>'}).join('')+'</div>'}
function rfTuS(L){return rfTu(L.map(function(l){return {ic:l[2]?SVG(PW.eur):IC.coche||SVG(PW.eur),t:l[0],m:l[1],dk:!!l[2]}}))}
function rfVide(t){return '<div class="rs-q iv-p"><div class="rs-t rs-b vide iv-nb"><span class="rs-i">'+IC.plus+'</span><b>Rien pour l\'instant</b><small>'+t+'</small></div></div>'}
function rentaOuvre(c,k){LQW={c:c,k:k};var R=rentaData(c),f=R.f,m=R.m,h='',t='',st=function(x){return x==='brouillon'?'brouillon':''},pied='';
 var Z=window.PCMARGE&&PCMARGE.detail&&c.fin?PCMARGE.detail(c):null,e0=function(v){return eur(v).replace(/,\d\d/,'')};
 /* 9/12 : relire d'un appui les BL / factures pas encore lus par Cliky (bouton dans la barre du bas de la fenêtre) */
 var mo=function(v){return (+v?'− ':'')+e0(v)};
 var aLire=function(ty){return Z?Z.aLire.filter(function(d){return (!ty||d.ty===ty)&&!lqEn(d.id)&&!d.adbl}):[]},relBtn=function(L){return L.length&&cliky()?'<button class="btn go" data-finrel="'+(k==='bl'?'bl':k==='ff'?'ff':'')+'">Faire lire par Cliky ('+L.length+')</button>':''};
 var ligneT=function(l){var qn=l.q?(String(l.q).replace('.',',')+(l.u&&!/^pi[eè]ce|^u$|^unit/i.test(l.u)?' '+l.u:'')+' · '):'';
  return {a:l.doc?'data-chsv="'+l.doc+'"':'',ic:l.ty==='bl'?SVG(PW.truck):l.dep?SVG(PW.eur):SVG(PW.fact),t:l.n,m:eur(l.ht)+(l.est?' *':''),s:qn+[l.fo,l.num?'n° '+l.num:'',String(l.d||'').split(' · ')[0]].filter(Boolean).join(' · ')}};
 if(k==='cons'||k==='out'){var z=Z?(k==='cons'?Z.cons:Z.out):{t:0,F:[]};t=k==='cons'?'Consommables':'Outils';
  var nA=z.F.reduce(function(a,x){return a+x.L.length},0),est=z.F.some(function(x){return x.L.some(function(l){return l.est})});
  h=rfTete(t,eur(z.t),U().trim(),nA?nA+' ligne'+(nA>1?'s':'')+' · '+z.F.length+' catégorie'+(z.F.length>1?'s':''):'')+
   (z.F.length?fnList(z.F.map(function(x,i){return {a:'data-finfam="'+k+'|'+i+'"',ic:k==='out'?SVG(PW.cle2):x.n==='Pas encore détaillé'?SVG(PW.docs):SVG(PW.box),t:x.n,m:e0(x.t),p:z.t?x.t/z.t*100:0,s:x.L.length+' ligne'+(x.L.length>1?'s':'')+' · '+x.L.slice(0,3).map(function(l){return l.n}).join(', ')}}),1):
    rfVide(k==='cons'?'Scannez un BL ou une facture : Cliky range chaque ligne ici, par catégorie.':'Les outils et machines achetés ou loués pour ce chantier arrivent ici.'))+
   (est?'<p class="hint rf-fin-est">* BL sans prix : compté au prix de votre base, jusqu\'à la facture.</p>':'');
  pied=relBtn(aLire())}
 else if(/^fam:/.test(k)){var p2=k.slice(4).split('|'),z2=Z?(p2[0]==='cons'?Z.cons:Z.out):null,x2=z2&&z2.F[+p2[1]];if(!x2)return;t=x2.n;
  h=rfTete(p2[0]==='out'?'Outils':'Consommables',eur(x2.t),U().trim(),x2.L.length+' ligne'+(x2.L.length>1?'s':''))+fnList(x2.L.map(function(l){var o=ligneT(l);o.p=x2.t?Math.abs(l.ht)/x2.t*100:0;return o}),1)+
   (x2.L.some(function(l){return l.est})?'<p class="hint rf-fin-est">* BL sans prix : compté au prix de votre base, jusqu\'à la facture.</p>':'')}
 else if(k==='frais'){t='Frais';var F2=Z?Z.frais:{t:0};
  h=rfTete('Frais du chantier',eur((F2.t||0)+(Z?Z.sal:0)),U().trim(),'carburant, repas, trajets, salariés')+
   (function(){var T=(F2.t||0)+(Z?Z.sal:0)||1;return fnList([{ic:SVG(PW.eur),t:'Carburant',v:F2.carb||0},{ic:SVG(PW.eur),t:'Repas',v:F2.repas||0},{ic:SVG(PW.truck),t:'Trajets',v:F2.traj||0,s:'aller-retour au chantier'},{ic:SVG(PW.eur),t:'Autres',v:F2.autre||0},{ic:IC.equipe||SVG(PW.docs),t:'Salariés',v:Z?Z.sal:0,s:'heures comptées'}].filter(function(x,i){return i<2||x.v}).map(function(x){x.m=e0(x.v);x.p=x.v/T*100;delete x.v;return x}),1)})()}
 else if(k==='pieces'){t='Documents';var nb=aLire('bl').length,nf=aLire('ff').length,ht=X.venduHT?X.venduHT(c):+c.fin.ht||0,encH=ht&&f.ttc?Math.round((f.ttc-f.rest)/f.ttc*ht*100)/100:0;
  h=rfTete('Documents du chantier',String(R.BL.length+R.FF.length+R.FFs.length),'',(aLire().length&&cliky()?aLire().length+' à lire par Cliky · ':'')+'tout ce qui prouve les dépenses')+
   fnList([{a:'data-rfr2="fact"',ic:IC.fact,t:'Devis et factures',m:ht?e0(encH)+' / '+e0(ht)+U():'',s:ht?(f.rest?'reste '+e0(ht-encH)+U()+' à encaisser':'tout est encaissé'):'pas encore de devis'},{a:'data-rfr2="bl"',ic:SVG(PW.truck),t:'Bons de livraison',m:m&&m.bl?e0(m.bl)+U():'',s:R.BL.length?R.BL.length+' bon'+(R.BL.length>1?'s':'')+(m&&m.nbl?' · '+m.nbl+' en attente de facture':''):'aucun pour l\'instant',pt:cliky()?nb:0},
    {a:'data-rfr2="ff"',ic:SVG(PW.fact),t:'Factures fournisseur',m:R.FF.length?e0(R.FF.reduce(function(a2,x){return a2+(+x.mt||0)},0)):'',s:(R.FF.length+R.FFs.length)?(R.FF.length+R.FFs.length)+' facture'+((R.FF.length+R.FFs.length)>1?'s':'')+(R.FFs.length?' · '+R.FFs.length+' pas encore lue'+(R.FFs.length>1?'s':''):''):'aucune pour l\'instant',pt:cliky()?nf:0}],1);/* 9/12 Cyril : plus de « Commandes » ici, c'est le rôle des Fournitures (commandé, livré, à réclamer) */
  pied=relBtn(aLire())}
 else if(k==='bl'){t='Bons de livraison';var Lb=aLire('bl');
  h=rfTete('Livré',eur(m?m.bl:0),U().trim(),R.BL.length+' bon'+(R.BL.length>1?'s':'')+(m&&m.nbl?' · '+m.nbl+' en attente de facture':''))+
   (R.BL.length?fnList(R.BL.map(function(d){var L=d.lg||[],o=L.filter(function(l){return l.g==='o'}).length;return {a:'data-chsv="'+d.id+'"',ic:SVG(PW.truck),t:(d.fo||d.t)+(d.num?' n° '+d.num:''),p:m&&m.bl&&d.ht?d.ht/m.bl*100:0,pt:d.lg||lqEn(d.id)?0:'!',
     m:d.lg?(d.ht?eur(d.ht)+(d.est?' *':''):'sans prix'):lqEn(d.id)?'':'à lire',s:d.lg?L.length+' ligne'+(L.length>1?'s':'')+(o?' · dont '+o+' outil'+(o>1?'s':''):'')+' · '+String(d.d||'').split(' · ')[0]:(lqEn(d.id)?'Cliky le lit…':d.luKo?lqKo(d):'pas encore lu par Cliky')+' · '+String(d.d||'').split(' · ')[0]}}),1):rfVide('Scannez un bon de livraison depuis le chantier : Cliky lit chaque ligne.'))+
   (R.BL.some(function(d){return d.est})?'<p class="hint rf-fin-est">* BL sans prix : compté au prix de votre base, jusqu\'à la facture.</p>':'');
  pied=relBtn(Lb)}
 var sous=c.n;
 if(k==='devis'){t='Devis';
  h=rfTete('Devis signé',c.fin.ht?eur(c.fin.ht):'Pas encore',c.fin.ht?U().trim():'',c.fin.ht?'TVA '+fr(c.fin.tva)+' % · '+eur(f.ttc)+' TTC':'Le devis signé apparaîtra ici.')+
   rfTu(R.DV.map(function(d){return {a:'data-cdoc="'+d.id+'"',ic:IC.devis,t:TYD[d.ty]+(d.num?' '+d.num:''),s:(d.st==='brouillon'?'brouillon · ':'')+d.d,m:eur(d.ttc)+' TTC'}})
    .concat(R.dvo?[{a:'data-odoc="'+c.dos+'|devis"',ic:IC.devis,t:'Devis'+(c.dv?' '+c.dv:''),s:'tel que le client l\'a signé',m:c.fin.ht?eur(c.fin.ht)+U():null}]:[]))+
   (R.DV.length||R.dvo?'':rfVide('Aucun devis rangé dans ce chantier.'))}
 else if(k==='sup'){t='Travaux en plus';var SL=supL(c);
  h=rfTete('Travaux en plus',eur(SL.reduce(function(a2,x){return a2+supHT(x)},0)),U().trim(),SL.length+(SL.length>1?' travaux ajoutés':' travail ajouté')+' au devis · '+(SL.every(function(x){return x.fac})?'facturés':'sur la facture de fin'))+
   fnList(SL.map(function(x){return {ic:IC.plus,t:x.d,s:fr(x.q)+' '+(x.u||'u')+' × '+eur(x.p)+(x.fac?' · facturé':x.ok?' · accord du client':' · accord à demander'),m:eur(supHT(x))+U(),pt:x.ok||x.fac?0:'!'}}),1)}
 else if(k==='fact'){t='Factures';
  h=rfTete('Encaissé',eur(f.ttc-f.rest),'TTC',c.fin.ht?'reste à encaisser '+eur(f.rest)+' sur '+eur(f.ttc):'')+
   rfTu((c.fin.ht?[{a:'data-rfr2="devis"',ic:IC.devis,t:'Devis signé',s:'TVA '+fr(c.fin.tva)+' %',m:eur(c.fin.ht)+U()}]:[]).concat(supL(c).length?[{a:'data-rfr2="sup"',ic:IC.plus,t:'Travaux en plus',s:supL(c).length+' · '+(supL(c).every(function(s){return s.fac})?'facturés':'sur la facture de fin'),m:eur(supL(c).reduce(function(a2,s){return a2+supHT(s)},0))+U()}]:[]).concat([{ic:IC.acompte,t:'Acompte reçu',m:eur(c.fin.ac||0)}]).concat(c.fin.paid?[{ic:IC.coche||SVG(PW.eur),t:'Solde réglé',m:eur(f.ttc-(c.fin.ac||0))}]:[]).concat([{ic:SVG(PW.eur),t:'À encaisser',m:eur(f.rest),dk:1}])
    .concat(R.FC.map(function(d){return {a:'data-cdoc="'+d.id+'"',ic:d.ty==='ac'?IC.acompte:IC.fact,t:TYD[d.ty]+(d.num?' '+d.num:''),s:(d.st==='brouillon'?'brouillon, à finir · ':'')+d.d,m:eur(d.ttc)+' TTC'}}))
    .concat(f.rest&&c.fin.ht?[{a:'data-rfr2="facturer"',ic:IC.plus,t:'Facturer',s:R.FC.length?'la suite':'aucune facture encore'}]:[]))}
 else if(k==='cout'){t='Coût du chantier';
  if(!m){h=rfVide('Pas encore de devis : rien à calculer.')}else{
  var cout=r2(m.ach+m.frais+m.sal);
  h=rfTete('Coût du chantier',eur(cout),U().trim(),'sur '+eur(m.ht)+' vendus · il vous reste '+eur(m.reste)+' ('+m.pct+' %)')+
   fnList([{a:'data-rfr2="cons"',ic:SVG(PW.box),t:'Consommables',s:m.nbl?'dont '+e0(m.bl)+' de BL en attente de facture':'matériaux, fournitures',m:mo(Z?Z.cons.t:m.ach),p:m.ht?(Z?Z.cons.t:m.ach)/m.ht*100:0},
    {a:'data-rfr2="out"',ic:SVG(PW.cle2),t:'Outils',s:'machines et outillage',m:mo(Z?Z.out.t:0),p:m.ht&&Z?Z.out.t/m.ht*100:0},
    {a:'data-rfr2="frais"',ic:SVG(PW.eur),t:'Frais',s:'carburant, repas, trajets, salariés',m:mo(Z?Z.frais.t+Z.sal:m.frais+m.sal),p:m.ht?(Z?Z.frais.t+Z.sal:m.frais+m.sal)/m.ht*100:0},
    {ic:SVG(PW.eur),t:m.reste<0?'Perte':'Il vous reste',s:m.pct+' % du prix',m:e0(Math.abs(m.reste)),p:m.ht?Math.abs(m.reste)/m.ht*100:0,dk:1,neg:m.reste<0}]
    .concat(c.fact&&X.coutHTML?[{a:'data-rfr2="cmp"',ic:IC.devis,t:'Comparé au devis',s:'prévu et réel, ligne par ligne'}]:[]),1)+
   ''}}
 else if(k==='cmp'){t='Comparé au devis';h='<div class="card pcm-d rfl-cmp">'+(X.coutHTML?X.coutHTML(c,true):'')+'</div>'}
 else if(k==='ff'){t='Factures fournisseur';
  h=rfTete('Achats',eur(m?m.ach:0),U().trim(),R.FF.length+' facture'+(R.FF.length>1?'s':'')+' fournisseur'+(c.prev?' · prévu au devis '+eur(c.prev):''))+
   ((R.FF.length+R.FFs.length)?fnList(R.FFs.map(function(d){return {a:'data-chsv="'+d.id+'"',ic:SVG(PW.fact),t:d.fo||d.n||d.t,m:lqEn(d.id)?'':'à lire',pt:cliky()&&!lqEn(d.id)?'!':0,s:(lqEn(d.id)?'Cliky la lit…':d.luKo?lqKo(d):'pas encore lue par Cliky')+' · '+String(d.d||'').split(' · ')[0]}})
    .concat(R.FF.map(function(x){var T=R.FF.reduce(function(a2,y){return a2+(+y.mt||0)},0);return {a:x.a||'',ic:SVG(PW.fact),t:x.t,s:x.s,m:eur(x.mt)+(x.ttc&&!AE()?' TTC':U()),p:T?(+x.mt||0)/T*100:0}})),1):'')+
   ((R.FF.length+R.FFs.length)?'':rfVide('Aucune facture fournisseur. Scannez-la depuis le chantier : elle arrive ici et dans le coût.'));pied=relBtn(aLire('ff'))}
 else if(k==='facturer'){
  if(!c.fin.ht){X.toast('Créez d\'abord le devis','La facture reprend les lignes du devis.');return}
  if(!f.rest){X.toast('Tout est facturé','Ce chantier est entièrement facturé.');return}
  var a=avc(c),D2=c.docs||[],acF=D2.some(function(d){return d.ty==='ac'}),soF=c.soldeCree||D2.some(function(d){return d.ty==='solde'});t='Facturer';
  /* 5/12 : les factures à préparer en tuiles ; celle à faire maintenant est la tuile noire */
  var T=[],tf=function(pf,t2,s2,go,d){T.push({a:'data-pf="'+pf+'"',ic:pf==='ac'?IC.acompte:IC.fact,t:t2,m:s2,s:d,dk:go})};
  if(!c.fin.ac&&!acF)tf('ac','Acompte','à préparer',1,'Une part du devis, avant de commencer.');
  if(a>0&&a<100&&!soF)tf('sit','Situation','à '+a+' %',!!sitDu(c),'Ce qui est fait à ce jour.');
  if(!soF)tf('solde','Solde','en fin de chantier',a>=100,'Le reste, quand tout est fini.');
  if(a<100&&!soF)T.push({a:'id="sit-reg"',ic:IC.agenda,t:'Rappel',m:sitTxt(c),s:'Quand vous prévenir de facturer.'});
  h=rfTete('À encaisser',eur(f.rest),'TTC','avancement '+a+' %')+(T.length?rfTu(T):rfVide('Facture de solde créée : elle est dans Documents et dans Factures.'))+
   ''}
 if(!t)return;
 var lie=function(){
  $$('#xsheet [data-chsv]').forEach(function(b){b.addEventListener('click',function(){scanVoir(c,b.dataset.chsv)})});
  $$('#xsheet [data-cdoc]').forEach(function(b){b.addEventListener('click',function(){voirDoc(c,b.dataset.cdoc)})});
  $$('#xsheet [data-odoc]').forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.odoc.split('|');X.openDoc(p[0],p[1])})});
  $$('#xsheet [data-fact]').forEach(function(b){b.addEventListener('click',function(){X.openFact(c,+b.dataset.fact)})});
  $$('#xsheet [data-rfr2]').forEach(function(b){b.addEventListener('click',function(){rentaOuvre(c,b.dataset.rfr2)})});
  $$('#xsheet [data-finfam]').forEach(function(b){b.addEventListener('click',function(){rentaOuvre(c,'fam:'+b.dataset.finfam)})});
  $$('#xsheet [data-finrel]').forEach(function(b){b.addEventListener('click',function(){if(b.disabled)return;b.disabled=true;relireFin(c,aLire(b.dataset.finrel))})});
  $$('#xsheet [data-pf]').forEach(function(b){b.addEventListener('click',function(){var t2=b.dataset.pf;X.xclose();setTimeout(function(){preFacture(c,t2)},300)})});
  var sr=$('#xsheet #sit-reg');if(sr)sr.addEventListener('click',function(){sitReglages(c)});
  $$('#xsheet [data-chall]').forEach(function(b){b.addEventListener('click',function(){tuilesTout(c,b.dataset.chall,true)})});
  var xs=$('#x-in');if(xs&&$('.ch-stg',xs)){var serre=function(){['ch-s1','ch-s2','ch-s3'].forEach(function(k){xs.classList.remove(k)});['ch-s1','ch-s2','ch-s3'].forEach(function(k){if(xs.scrollHeight>xs.clientHeight)xs.classList.add(k)})};requestAnimationFrame(serre);setTimeout(serre,450)}
  var xi=$('#x-in');if(xi&&!xi._rfa){requestAnimationFrame(function(){rflAjuste(t,sous,lie)});setTimeout(function(){rflAjuste(t,sous,lie)},450)}};
 var pile=!!document.querySelector('#xsheet.on');/* 8/12 ouverte depuis une autre fenêtre : Retour y revient */
 X.xopen(t,sous,h,'<button class="btn" data-xclose>'+(pile?'Retour':'Fermer')+'</button>'+pied,function(){var x=$('#x-in');x._rfa=0;x.classList.remove('rfl-s1','rfl-s2');lie()},pile)}
/* aucune fenêtre ne défile : les cartes se resserrent, puis la liste la plus longue se coupe avec « Voir les N » (la liste entière s'ouvre au-dessus) */
function rflAjuste(t,sous,lie){var xi=$('#x-in');if(!xi||!$('.rfl',xi)||xi._rfa)return;var dep=function(){return xi.scrollHeight>xi.clientHeight+1};
 var v0=$('.rfl-v',xi);if(v0){[].slice.call(v0.parentNode.children).forEach(function(z){z.hidden=false});v0.remove()}
 xi.classList.remove('rfl-s1','rfl-s2');if(!dep())return;xi.classList.add('rfl-s1');if(!dep())return;xi.classList.add('rfl-s2');if(!dep())return;var L=$$('.rfl',xi).sort(function(a,b){return b.children.length-a.children.length})[0];if(!L||L.children.length<2)return;var tout=L.innerHTML,n=L.children.length;
 var plus=document.createElement('button');plus.type='button';var fl=L.classList.contains('fnl');plus.className=fl?'fnl-c rfl-v':'rfl-c rfl-v';plus.innerHTML=fl?'<span class="fnl-i">'+SVG(PW.docs)+'</span><span class="fnl-t"><span class="fnl-l"><b>Voir les '+n+'</b></span></span><i class="fnl-go" aria-hidden="true">›</i>':'<span class="rfl-i">'+SVG(PW.docs)+'</span><span class="rfl-t"><b>Voir les '+n+'</b></span><i class="rfl-go" aria-hidden="true">›</i>';
 L.appendChild(plus);var C=[].slice.call(L.children).filter(function(z){return z!==plus});for(var i=C.length-1;i>0&&dep();i--)C[i].hidden=true;for(var j=0;j<C.length;j++)if(C[j].hidden){C[j].hidden=false;if(dep()){C[j].hidden=true;break}}if(C.every(function(z){return !z.hidden})){plus.remove();if(dep())C[C.length-1].hidden=true,L.appendChild(plus)}
 var hd=L.previousElementSibling,ti=hd&&hd.classList.contains('rfl-hd')?hd.firstChild.textContent:t;
 plus.addEventListener('click',function(){X.xopen(ti,n+' · '+sous,'<div class="'+(fl?'fnl ':'')+'rfl rfl-tout">'+tout+'</div>','<button class="btn" data-xclose>Fermer</button>',function(){var x2=$('#x-in');x2._rfa=1;lie();var d2=function(){return x2.scrollHeight>x2.clientHeight+1};var aj=function(){x2.classList.remove('rfl-s1','rfl-s2');if(d2())x2.classList.add('rfl-s1');if(d2())x2.classList.add('rfl-s2')};requestAnimationFrame(aj);setTimeout(aj,450)},true)})}
/* ---------- Finances : pré-factures à vérifier avant VosFactures ---------- */
function finances(c){if(rfOn())return rentaRF(c);
 var f=cfin(c),a=avc(c),D2=c.docs||[];
 var acF=D2.some(function(d){return d.ty==='ac'}),soF=c.soldeCree||D2.some(function(d){return d.ty==='solde'});
 var h=(window.PCMARGE&&c.fin.ht?PCMARGE.html(PCMARGE.ch(c),c.id,c.st==='done'?'ce que ce chantier vous a laissé':'après achats, frais et salariés, à ce jour'):'')+'<div class="card" id="ch-fin"><div class="row" style="margin-bottom:8px"><b>Finances</b><span class="pill '+(c.fin.ac?'ok':'warn')+'">'+(!c.fin.ht?'Pas encore de devis':!c.fin.ac?'Acompte à recevoir':f.rest?'Acompte reçu':'Payé')+'</span></div><div class="fin"><span>Devis signé (HT)</span><b>'+eur(c.fin.ht)+'</b><span>TVA '+fr(c.fin.tva)+' %</span><b>'+eur(f.tv)+'</b><span>Total TTC</span><b>'+eur(f.ttc)+'</b><span>Acompte reçu</span><b>− '+eur(c.fin.ac)+'</b>'+(c.fin.paid?'<span>Solde réglé</span><b>− '+eur(f.ttc-c.fin.ac)+'</b>':'')+'<span>À encaisser</span><b>'+eur(f.rest)+'</b></div>';
 if(c.fin.ht&&f.rest)h+='<div class="col cf-in" style="gap:10px">'+
  (!c.fin.ac&&!acF?'<button class="btn go" style="width:100%" data-pf="ac">Facture d\'acompte</button>':'')+
  (a>0&&a<100&&!soF?'<button class="btn'+(sitDu(c)?' go':'')+'" style="width:100%" data-pf="sit">Facture de situation · '+a+' %</button>':'')+(a<100&&!soF?sitLigne(c):'')+
  (!soF?'<button class="btn'+(a>=100?' go':'')+'" style="width:100%" data-pf="solde">Facture de solde</button>':'<p class="hint">Facture de solde créée : elle est dans Documents et dans Factures.</p>')+
  '<p class="hint">Vous voyez d\'abord une pré-facture : vous enlevez ou ajoutez des lignes, vous vérifiez, puis vous validez. Une facture ne se modifie plus une fois créée.</p></div>';
 h+='</div>';
 if(false&&c.fact&&X.coutHTML)h+='<div class="card" id="ch-cout"><div class="row" style="margin-bottom:8px"><b>Coût réel du chantier</b><span class="pill '+(c.closed?'ok':'warn')+'">'+(c.closed?'Définitif':'En cours')+'</span></div>'+X.coutHTML(c)+'</div>';
 return h;}
/* Cyril 7/12 « page fournitures trop compliquée » : résumé sans défilement, achats réels et livraisons en petites tuiles, le détail s'ouvre en fenêtre */
/* page Fournitures sans article : la même que le résumé, sans le titre ni la liste vide ; les outils (Ajouter, Dicter) restent dans la barre du bas */
function fourVide(c){var t=document.createElement('div');t.innerHTML=X.fourHTML(c)+'</div>';var f=t.querySelector('#ch-four');if(!f)return '<div class="card fo-rs" id="ch-four">';
 f.classList.add('fo-rs','fo-vide');[].forEach.call(f.querySelectorAll(':scope>.row,:scope>.lst,:scope>.hint'),function(x){x.remove()});var h=f.outerHTML;return h.slice(0,h.lastIndexOf('</div>'))}
/* 8/12 11h22 Cyril : sur tablette et PC les grandes tuiles font vide → chaque tuile montre aussi son contenu (derniers bons de livraison,
   livraisons prévues, matériel), visible seulement quand la tuile est assez grande (CSS .fo-det, écrans larges) */
function fourDet(c,h){var t=document.createElement('div');t.innerHTML=h;var li=function(a,b){return '<span class="fo-dl"><b>'+esc(a)+'</b>'+(b?'<i>'+esc(b)+'</i>':'')+'</span>'},put=function(sel,L,vide,tout){var e=t.querySelector(sel);if(!e)return;var ti=e.querySelector('.fo-ti');var d=document.createElement('span');d.className='fo-det';d.innerHTML=L.length&&tout?L.join(''):L.length?L.slice(0,4).join('')+(L.length>4?'<span class="fo-dm">+ '+(L.length-4)+' autres</span>':''):'<span class="fo-dm">'+vide+'</span>';if(ti)ti.after(d);else e.prepend(d)};
 var BL=(c.scans||[]).filter(function(d){return d.ty==='bl'}),LV=window.PCPLAN&&PCPLAN.livraisons?PCPLAN.livraisons(c.id).filter(function(x){return !x.passe}):[];
 put('[data-fotu="liv"]',LV.map(function(x){return li(x.t||x.fo||'Livraison prévue',String(x.quand||''))}).concat(BL.map(function(d){return li(d.t+(d.fo?' · '+d.fo:''),String(d.d||'').split(' · ')[0])})),'Aucune livraison prévue');
 put('[data-fotu="prix"]',(c.four||[]).filter(function(x){return x[2]==='à prévoir'}).map(function(x){return li(x[0],x[1])}),'Aucun prix à demander');
 put('[data-fotu="ach"]',(c.reel||[]).map(function(r){return li(String(r[0]).split(' · ')[0],r[1]+' €')}),'Aucun achat pour l\'instant');
 put('[data-fotu="mat"]',matL(c).map(function(m){return li(m.n,matSt(m))}),'Aucun outil prévu pour ce chantier');
 return t.innerHTML}
/* 8/12 16h58 Cyril : « dans Fournitures je veux un bloc Fournitures, c'est le plus important pour que l'artisan note ce dont il a besoin »
   → 1re tuile, pleine largeur : la liste des articles (toucher = la liste ; vide = Ajouter un article) */
/* 8/12 20h18 Cyril : nom de fourniture trop long (coupé avec « … ») → petite flèche qui déplie la ligne vers le bas et décale celles du dessous */
var FOUV={};
function fourOuv(){var L=document.querySelectorAll('#ch-four .it.fo');[].forEach.call(L,function(r){var b=r.querySelector('.tx b'),k=r.querySelector('[data-fchk]');if(!b||!k)return;k=cur+':'+k.dataset.fchk;
  var o=!!FOUV[k],bt=r.querySelector('.fo-ouv-b');r.classList.toggle('fo-ouvert',o);
  var coupe=o||b.scrollWidth>b.clientWidth+1;
  if(coupe&&!bt){bt=document.createElement('button');bt.type='button';bt.className='fo-ouv-b';bt.dataset.k=k;bt.innerHTML='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';var tx=r.querySelector('.tx');tx.parentNode.insertBefore(bt,tx.nextSibling)}
  else if(!coupe&&bt)bt.remove();
  if(bt)bt.setAttribute('aria-label',o?'Replier le nom':'Voir tout le nom')})}
document.addEventListener('click',function(e){var bt=e.target.closest&&e.target.closest('#ch-four .fo-ouv-b');if(!bt)return;e.preventDefault();e.stopPropagation();FOUV[bt.dataset.k]=!FOUV[bt.dataset.k];fourOuv()},true);
addEventListener('resize',function(){requestAnimationFrame(fourOuv)});
function fourLi(c){var F=c.four||[],td=F.filter(function(x){return x[2]==='à prévoir'}).length,rq=aReclamer(c).length;
 /* 9/12 : rond rouge avec le nombre d'articles à réclamer (il en manque à la livraison) */
 return '<button type="button" class="fo-tu fo-lst" data-fotu="liste"'+(rq?' aria-label="Fournitures : '+rq+' à réclamer"':'')+'><span class="fo-ti">'+SVG(PW.box)+'</span>'+(rq?'<i class="fo-pt">'+rq+'</i>':'')+'<b>Fournitures</b><small>'+(F.length?F.length+' article'+(F.length>1?'s':'')+(rq?' · '+rq+' à réclamer':'')+(td?' · '+td+' à prévoir':''):'Notez ce dont vous avez besoin')+'</small></button>'}
/* le bloc Fournitures montre autant d'articles entiers que la place permet (jamais une ligne coupée), puis « + N autres » */
function fourLstFit(){var t=document.querySelector('#ch-four .fo-tu.fo-lst');if(!t)return;var d=t.querySelector('.fo-det');if(!d)return;var L=[].slice.call(d.querySelectorAll('.fo-dl')),m=d.querySelector('.fo-dm'),n=L.length;if(!n)return;
 if(!m&&n){m=document.createElement('span');m.className='fo-dm';d.appendChild(m)}L.forEach(function(x){x.hidden=false});if(m)m.hidden=true;
 var bas=t.getBoundingClientRect().bottom-10,k=n;if(!d.offsetHeight)return;
 for(var i=0;i<n;i++){if(L[i].getBoundingClientRect().bottom>bas){k=i;break}}
 if(k<n){for(var j=k;j<n;j++)L[j].hidden=true;if(m){m.textContent='+ '+(n-k)+' autre'+(n-k>1?'s':'');m.hidden=false}
  if(m&&k>0&&m.getBoundingClientRect().bottom>bas+2)m.hidden=true;
  while(k>1&&m&&!m.hidden&&m.getBoundingClientRect().bottom>bas+2){k--;L[k].hidden=true;m.textContent='+ '+(n-k)+' autres'}}}
addEventListener('resize',function(){requestAnimationFrame(fourLstFit)});
function fourTuiles(c){var BLs=(c.scans||[]).filter(function(d){return d.ty==='bl'||d.ty==='cmd'}),reel=(c.reel||[]).reduce(function(s,r){return s+num(r[1])},0),L=window.PCPLAN&&PCPLAN.livraisons?PCPLAN.livraisons(c.id).filter(function(x){return !x.passe}):[],h='';
 if(c.prev)h+='<button type="button" class="fo-tu" data-fotu="ach"><span class="fo-ti">'+SVG(PW.eur)+'</span><b>Achats</b><small>'+(reel?eur(reel).replace(/,\d\d/,'')+' sur '+eur(c.prev).replace(/,\d\d/,''):'prévu '+eur(c.prev).replace(/,\d\d/,''))+'</small></button>';
 if((window.PCPLAN&&PCPLAN.livHTML)||BLs.length)h+='<button type="button" class="fo-tu" data-fotu="liv"><span class="fo-ti"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg></span><b>Livraisons</b><small>'+(!L.length&&BLs.length?BLs.length+' bon'+(BLs.length>1?'s':'')+' scanné'+(BLs.length>1?'s':''):L.length?esc(String(L[0].quand||'').split(' à ')[0].replace(/^(\S{3})\S*\s+(\d+)\s+(\S{3,4})\S*.*$/,'$1. $2 $3.'))+(L.length>1?' · +'+(L.length-1):''):'aucune prévue')+'</small></button>';
 /* 7/12 Cyril : « Demander un prix » sort de la barre d'outils (boutons trop petits) → tuile */
 var td=(c.four||[]).filter(function(x){return x[2]==='à prévoir'}).length;if(td&&c.st!=='done')h+='<button type="button" class="fo-tu" data-fotu="prix"><span class="fo-ti">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg></span><b>Prix</b><small>'+td+' à demander</small></button>';
 h+=matTuile(c);
 h=(c.st!=='done'||(c.four||[]).length?fourLi(c):'')+h;
 return h?'<div class="fo-tus">'+h+'</div>':''}
/* les dossiers de la page Documents : la liste du dossier en fenêtre (cartes), le plus récent en haut */
/* 8/12 0h23 Cyril : le dossier « Devis et factures » ne compte que les vrais devis et factures (pas la demande du formulaire ni ses pré-devis, data-vc) */
function dosVrais(){var v=document.getElementById('ch-vdos');return v?[].slice.call(v.querySelectorAll('.rfl-c')).filter(function(x){return !x.hasAttribute('data-vc')}):[]}
/* où en est l'argent avec le client : le devis ou la facture le plus récent et son état (VosFactures), sinon le pré-devis / la demande */
function cliEtat(c){var x=VD[c.dos],D=x&&x.docs||[];
 if(D.length){var d=D.filter(function(y){return y.type!=='avoir'}).sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))})[0];
  if(d)return (d.type==='devis'?'Devis':/acompte|advance/i.test(d.type)?'Facture d\'acompte':d.type==='solde'?'Facture finale':'Facture')+(d.numero?' '+d.numero:'')+((d.statut_libelle||d.statut)?' · '+(d.statut_libelle||d.statut):'')}
 var L=c.docs||[],l=L[L.length-1];if(l)return (TYD[l.ty]||'Document')+' · '+(l.st==='brouillon'?'brouillon':'créé'+(l.ty==='devis'?'':'e'))+(l.ttc?' · '+eur(l.ttc):'');
 return ''}
function dosMajCli(){var c=CH[cur];if(!c||!c._dosG)return;var g=c._dosG[0],V=dosVrais(),n=g[4].length+V.length,e=document.getElementById('ch-dcn'),sm=document.getElementById('ch-dcs');
 if(e)e.textContent=n||'';if(sm&&!sm.classList.contains('ch-dos-av')){sm.textContent=cliEtat(c)||(n?'devis, factures':'vide')}var bt=e&&e.closest('.ch-dos-t');if(bt)bt.classList.toggle('vide',!n)}
function dosOuvrir(c,k){var g=(c._dosG||[]).filter(function(x){return x[0]===k})[0];if(!g)return;var V=k==='cli'?dosVrais():[],n=g[4].length+V.length;
 X.xopen(g[1],(n?n+' document'+(n>1?'s':''):'Aucun document')+' · '+c.n,(g[4].length?rfCartes(g[4]):'')+(V.length?'<div class="rfl">'+V.map(function(x){return x.outerHTML}).join('')+'</div>':'')+(n?'':'<p class="hint" style="margin:4px 6px">'+(k==='cli'?'Pas encore de devis ni de facture. Touchez « Créer » pour en faire un.':(rfOn()?'Rien dans ce dossier pour l\'instant. Touchez « Prendre en photo » ou « Fichier » pour en ajouter.':'Rien dans ce dossier pour l\'instant. Touchez « Scanner » pour en ajouter.'))+'</p>'),
  (k!=='cli'&&rfOn()?'<div class="chs-bar"><button type="button" class="chs-o" id="ch-dfi">'+SVG(PW.dl)+'<span>Fichier</span></button><button type="button" class="chs-p" id="ch-dcam">'+SVG(PW.cam)+'<span>Prendre en photo</span></button></div>':
  '<button class="btn" data-xclose>Fermer</button>'+(k==='cli'?'<button class="btn go" id="ch-dcreer">Créer</button>':'<button class="btn go" id="ch-dscan">Scanner</button>')),function(){
  $$('#xsheet [data-chsv]').forEach(function(b){b.addEventListener('click',function(){scanVoir(c,b.dataset.chsv)})});
  $$('#xsheet [data-cdoc]').forEach(function(b){b.addEventListener('click',function(){voirDoc(c,b.dataset.cdoc)})});
  $$('#xsheet [data-odoc]').forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.odoc.split('|');X.openDoc(p[0],p[1])})});
  var cr=$('#ch-dcreer');if(cr)cr.addEventListener('click',function(){X.xclose();setTimeout(function(){creerFenetre(c,!!document.getElementById('ch-vdos'))},300)});
  var ty0=k==='autre'?'autre':k,fx={bl:k==='bl'};
  var sc=$('#ch-dscan');if(sc)sc.addEventListener('click',function(){X.xclose();setTimeout(function(){scanDirect(c,ty0,fx)},300)});
  /* 9/12 : un appui = l'appareil photo (ou les fichiers) s'ouvre tout de suite ; la fenêtre d'aperçu + Ranger arrive avec les documents pris */
  var dc=$('#ch-dcam');if(dc&&scanCamOk())boutonCam(dc,function(){X.xclose();setTimeout(function(){scanDirect(c,ty0,fx)},300)});
  [['#ch-dcam','cam'],['#ch-dfi','fi']].forEach(function(q){var b=$(q[0]);if(b&&!(q[1]==='cam'&&scanCamOk()))boutonFichier(b,'scan-'+q[1],q[1]==='cam'?'image/*':'image/*,application/pdf',q[1]==='cam',q[1]!=='cam',function(L){
   X.xclose();setTimeout(function(){scanChantier(c,ty0,fx);setTimeout(function(){L.forEach(scanLire)},60)},300)})})})}
/* 7/12 23h45 Cyril OK : la photo en grand (appui sur le bloc noir = la dernière ; appui sur une photo = celle-là), glisser ou ‹ › pour les autres */
function phVoir(c,i,OP){var P=c.ph||[],bougee=0;if(!P.length)return;var o=document.getElementById('ch-phv');if(o)o.remove();o=document.createElement('div');o.id='ch-phv';o.setAttribute('role','dialog');o.setAttribute('aria-label','Photo en grand');
 o.innerHTML='<div class="phv-h"><span class="phv-t"><b></b><small></small></span><button type="button" class="phv-r" data-phvx aria-label="Fermer">'+SVG('<path d="M6 6l12 12M18 6L6 18"/>')+'</button></div><div class="phv-im"><div class="phv-tr"><span></span><span></span><span></span></div></div><div class="phv-b"><button type="button" class="phv-r" data-phvp aria-label="Photo précédente">'+SVG('<path d="M15 5l-7 7 7 7"/>')+'</button><span class="phv-n"></span><button type="button" class="phv-r" data-phvn aria-label="Photo suivante">'+SVG('<path d="M9 5l7 7-7 7"/>')+'</button></div>'+
  (OP&&OP.c?'<div class="phv-act phv-pa"><button type="button" class="phv-a" data-phvd><span class="phv-r">'+SVG('<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5z"/><path d="M9 13h6M12.5 10.5L15 13l-2.5 2.5"/>')+'</span><small>Déplacer</small></button><button type="button" class="phv-a" data-phvs><span class="phv-r">'+SVG('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l.9 12.5h9.2L17.5 7M10 11v5M14 11v5"/>')+'</span><small>Supprimer</small></button></div>':'');
 document.body.appendChild(o);var tr=o.querySelector('.phv-tr'),S=tr.children,bouge=false;
 function m(k){return (k%P.length+P.length)%P.length}
 function pose(x,anim){tr.style.transition=anim?'transform .26s cubic-bezier(.2,.8,.2,1)':'none';tr.style.transform='translateX(calc(-100% + '+x+'px))'}
 /* 7/12 23h57 Cyril : la photo suit le doigt ; à côté, la précédente et la suivante attendent */
 function vue(){i=m(i);[-1,0,1].forEach(function(d,j){var k=m(i+d),q=P[k],e=S[j];e.style.backgroundImage=q[2]?'url('+q[2]+')':'';e.className=q[2]?'':'g'+(k%4);e.style.visibility=P.length<2&&d?'hidden':''});
  var p=P[i];o.querySelector('.phv-t b').textContent=OP&&OP.c?phCle(p):p[0]||'Photo';o.querySelector('.phv-t small').textContent=[p.length>2?p[1]:'',p.length>2?p[3]:p[1]?'Cliky : '+p[1]:''].filter(Boolean).join(' · ');
  o.querySelector('.phv-n').textContent=(i+1)+' / '+P.length;o.querySelector('[data-phvp]').hidden=o.querySelector('[data-phvn]').hidden=P.length<2;pose(0,false)}
 function va(d){if(bouge||P.length<2)return;bouge=true;var w=tr.offsetWidth;pose(-d*w,true);setTimeout(function(){i+=d;vue();bouge=false},270)}
 function ferme(){document.removeEventListener('keydown',kb);o.remove();if(bougee)recharger('photo')}
 /* 9/12 18h50 Cyril « on ne peut pas les supprimer » : Supprimer, deux appuis (rien n'est supprimé sans que l'artisan confirme) */
 var arm=0,ta=0;function supprime(){var b=o.querySelector('[data-phvs]');
  if(!arm){arm=1;b.classList.add('arm');b.querySelector('small').textContent='Encore pour supprimer';clearTimeout(ta);ta=setTimeout(function(){if(!o.isConnected)return;arm=0;b.classList.remove('arm');b.querySelector('small').textContent='Supprimer'},3500);return}
  arm=0;clearTimeout(ta);b.classList.remove('arm');b.querySelector('small').textContent='Supprimer';
  var k=OP.idx[i];phEnleve(OP.c,[k]);bougee=1;P.splice(i,1);OP.idx.splice(i,1);OP.idx=OP.idx.map(function(j){return j>k?j-1:j});X.toast('Photo supprimée','');if(!P.length){ferme();return}vue()}
 /* 9/12 Cyril : déplacer la photo vers une autre pièce d'un appui */
 function deplace(){var k=OP.idx[i],de=phCle(P[i]);phPanneau(o,OP.c,de,'Déplacer la photo vers…',function(p){if(p===de)return;phDeplace(OP.c,[k],p,de);bougee=1;P.splice(i,1);OP.idx.splice(i,1);if(!P.length){ferme();return}vue()})}
 function kb(e){if(e.key==='Escape')ferme();if(e.key==='ArrowLeft')va(-1);if(e.key==='ArrowRight')va(1)}
 document.addEventListener('keydown',kb);
 o.addEventListener('click',function(e){if(e.target.closest('.phd'))return;if(e.target.closest('[data-phvd]'))deplace();else if(e.target.closest('[data-phvs]'))supprime();else if(e.target.closest('[data-phvx]'))ferme();else if(e.target.closest('[data-phvp]'))va(-1);else if(e.target.closest('[data-phvn]'))va(1)});
 o.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true}); /* le glisser-retour de la page ne doit pas partir sous la photo */
 var x0=null,t0=0,dx=0,im=o.querySelector('.phv-im');
 im.addEventListener('pointerdown',function(e){if(bouge)return;x0=e.clientX;t0=Date.now();dx=0;try{im.setPointerCapture(e.pointerId)}catch(_){}});
 im.addEventListener('pointermove',function(e){if(x0==null)return;dx=e.clientX-x0;pose(P.length<2?dx/4:dx,false)});
 function lache(){if(x0==null)return;x0=null;var w=tr.offsetWidth,vite=Math.abs(dx)>30&&Date.now()-t0<250;if(P.length>1&&(Math.abs(dx)>w*.22||vite))va(dx<0?1:-1);else pose(0,true)}
 im.addEventListener('pointerup',lache);im.addEventListener('pointercancel',lache);
 vue()}
document.addEventListener('click',function(e){var f=e.target.closest&&e.target.closest('[data-phv]');if(!f||!cur||!CH[cur])return;phVoir(CH[cur],+f.dataset.phv)});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-chdos]');if(!b||!cur||!CH[cur])return;dosOuvrir(CH[cur],b.dataset.chdos)});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-fotu]');if(!b||!cur||!CH[cur])return;var c=CH[cur];
 if(b.dataset.fotu==='mat'){MATF=1;ouvrir(cur,'mat');return}
 if(b.dataset.fotu==='liste'){if((c.four||[]).length){window.flistOn=true;recharger('four')}else{var fa=$('#ch-fadd');if(fa)fa.click()}return}
 if(b.dataset.fotu==='prix'){var fp=$('#ch-fdp');if(fp)fp.click();return}
 if(b.dataset.fotu==='ach')X.xopen('Achats réels face au prévu',c.n,achats(c)||'<p class="hint">Pas encore d\'achat.</p>','<button class="btn" data-xclose>Fermer</button>'+(c.st!=='done'?'<button class="btn go" id="ch-achsc">Scanner une facture</button>':''),function(){/* 8/12 RÈGLE Cyril : le bas de la fenêtre = son geste principal (ranger une facture fournisseur) */
  var sc=$('#ch-achsc');if(sc)sc.addEventListener('click',function(){X.xclose();setTimeout(function(){scanDirect(c,'ff',{})},300)})});
 else{/* 7/12 Cyril : les bons de livraison scannés se retrouvent dans les Fournitures (Livraisons) */
  var BL=(c.scans||[]).filter(function(d){return d.ty==='bl'||d.ty==='cmd'}),bh=BL.length?'<div class="sec-h"><h2>Commandes et BL scannés</h2><span>'+BL.length+'</span></div>'+(rfOn()?rfCartes(BL.map(function(d){return {a:'data-chsv="'+d.id+'"',ic:SVG((SCTY[d.ty]||SCTY.bl)[1]),t:d.t+(d.fo?' · '+d.fo:''),s:(d.num?'n° '+d.num+' · ':'')+scPg(d)+d.d}})):'<div class="card lst">'+BL.map(function(d){return '<button class="cf-li" type="button" data-chsv="'+d.id+'"><span class="tx"><b>'+esc(d.fo||d.t)+'</b><small>'+esc(d.d)+'</small></span></button>'}).join('')+'</div>'):'';
  X.xopen('Livraisons et délais',c.n+' · aussi dans le planning',bh+(window.PCPLAN&&PCPLAN.livHTML?PCPLAN.livHTML(c):''),'<button class="btn" data-xclose>Fermer</button>'+(c.st!=='done'?'<button class="btn" id="ch-livbl">'+SVG(PW.truck)+'<span>Un BL</span></button><button class="btn go" id="ch-livsc">Scanner la commande</button>':''),function(){$$('#xsheet [data-chsv]').forEach(function(x){x.addEventListener('click',function(){scanVoir(c,x.dataset.chsv)})});
  /* 8/12 RÈGLE Cyril : en bas, le geste principal de la fenêtre ; 23h44 Cyril : d'abord la COMMANDE (prise chez le fournisseur), le BL à la réception */
  var sc=$('#ch-livsc');if(sc)sc.addEventListener('click',function(){X.xclose();setTimeout(function(){scanDirect(c,'cmd',{bl:1})},300)});
  var sb=$('#ch-livbl');if(sb)sb.addEventListener('click',function(){X.xclose();setTimeout(function(){scanDirect(c,'bl',{bl:1})},300)})});if(window.PCPLAN&&PCPLAN.lierLiv)PCPLAN.lierLiv(c)}});
function achats(c){if(!c.prev)return '';var reel=(c.reel||[]).reduce(function(s,r){return s+num(r[1])},0);
 return '<div style="margin-top:14px"><b style="font-size:14px">Achats réels face au prévu</b><div class="cmp" style="margin-top:6px">'+(c.reel||[]).map(function(r){return '<span>'+esc(r[0])+'</span><b>'+esc(r[1])+' €</b><span></span>'}).join('')+'<span><b style="color:var(--fg)">Total réel</b></span><b>'+eur(reel)+'</b><span class="delta '+(reel<=c.prev?'ok':'')+'">'+(reel<=c.prev?'−':'+')+eur(Math.abs(reel-c.prev))+'</span><span>Prévu au devis</span><b>'+eur(c.prev)+'</b><span></span></div></div>';}

var TYD={pre:'Pré-devis',devis:'Devis',ac:'Facture d\'acompte',sit:'Facture de situation',solde:'Facture de solde',fact:'Facture'};
var PF=null;
function preFacture(c,ty,doc){var a=avc(c),L0=lignesDevis(c),tva=c.fin.tva||10,acHT=r2((c.fin.ac||0)/(1+tva/100)),L=[],ded=[];
 if(doc){L=doc.L.map(function(l){return Object.assign({},l)});ded=(doc.ded||[]).slice();tva=doc.tva}
 else if(ty==='ac')L=[{d:'Acompte de 30 % sur le devis '+(c.dv||'')+' · '+c.t,u:'forfait',q:1,p:r2(c.fin.ht*.3)}];
 else if(ty==='sit'){var deja=(c.docs||[]).filter(function(d){return d.ty==='sit'}).reduce(function(s,d){return s+d.ht},0);
  /* 10/12 : les lignes du devis à l'avancement du devis seul, chaque travail en plus à son propre avancement */
  var aB=Math.round(c.ouv.reduce(function(z,o){return z+o[1]*o[2]/100},0));
  L=L0.map(function(l){return {d:l.d+' · '+aB+' % réalisé',u:l.u,q:r2(l.q*aB/100),p:l.p}}).concat(supL(c).filter(function(x){return aFact(x)&&+x.v>0}).map(function(x){return {d:'Travaux en plus : '+x.d+' · '+x.v+' % réalisé',u:x.u||'u',q:r2(num(x.q)*x.v/100),p:x.p}}));if(deja)ded.push(['Situations déjà facturées',-deja]);}
 else if(ty==='solde'){L=L0.map(function(l){return {d:l.d,u:l.u,q:l.q,p:l.p}}).concat(supL(c).filter(aFact).map(function(s){return {d:'Travaux en plus : '+s.d,u:s.u||'u',q:s.q,p:s.p,sup:s.id}}));if(acHT)ded.push(['Acompte déjà versé (HT)',-acHT]);
  var sits=(c.docs||[]).filter(function(d){return d.ty==='sit'}).reduce(function(s,d){return s+d.ht},0);if(sits)ded.push(['Situations déjà facturées',-sits]);}
 else if(ty==='devis'||ty==='pre')L=L0.length?L0.map(function(l){return {d:l.d,u:l.u,q:l.q,p:l.p}}):[];
 PF={c:c.id,ty:ty,L:L,ded:ded,tva:tva,doc:doc?doc.id:null,arm:false};pfOuvrir();}
function pfTot(){var ht=0;PF.L.forEach(function(l){ht+=r2(num(l.q)*num(l.p))});PF.ded.forEach(function(d){ht+=d[1]});ht=r2(ht);var tv=r2(ht*PF.tva/100);return{ht:ht,tv:tv,ttc:r2(ht+tv)}}
function pfHTML(){var t=pfTot(),fac=PF.ty!=='pre'&&PF.ty!=='devis';
 return '<div class="pf-warn">'+(fac?'Pré-facture à vérifier. Une fois validée, elle part dans VosFactures et ne se modifie plus.':PF.ty==='pre'?'Brouillon : vous pouvez y revenir quand vous voulez.':'Le devis part dans VosFactures une fois validé.')+'</div>'+
  '<div class="card"><div class="pf-l">'+(PF.L.length?PF.L.map(function(l,i){return '<div class="pf-li"><textarea data-pfd="'+i+'" aria-label="Désignation">'+esc(l.d)+'</textarea><div class="pf-nb"><label>Quantité ('+esc(l.u||'u')+')<input inputmode="decimal" data-pfq="'+i+'" value="'+fr(l.q)+'"></label><label>Prix HT<input inputmode="decimal" data-pfp="'+i+'" value="'+fr(l.p)+'"></label><div class="tt"><small>Total HT</small>'+eur(num(l.q)*num(l.p))+'</div></div><button type="button" class="x" data-pfx="'+i+'">Enlever la ligne</button></div>'}).join(''):'<p class="hint">Aucune ligne. Ajoutez-en une ci-dessous.</p>')+
  PF.ded.map(function(d,i){return '<div class="pf-li ded"><span>'+esc(d[0])+'</span><span class="tt">'+eur(d[1])+'</span><button type="button" class="x" data-pfdx="'+i+'">Enlever</button></div>'}).join('')+'</div>'+
  '<div class="chs-wrap" style="margin-top:10px"><form class="addline" id="pf-add"><input id="pf-a" autocomplete="off" placeholder="+ Ajouter une ligne" aria-label="Ajouter une ligne"><button class="btn sm go">Ajouter</button></form><div class="chs-sug" id="pf-sug" hidden></div></div></div>'+
  '<div class="card pf-tot"><span>Total HT</span><b>'+eur(t.ht)+'</b><span>TVA '+fr(PF.tva)+' %</span><b>'+eur(t.tv)+'</b><span class="ttc">Total TTC</span><b class="ttc">'+eur(t.ttc)+'</b></div>';}
function pfOuvrir(){var c=CH[PF.c],titre={pre:'Pré-devis',devis:'Devis',ac:'Pré-facture d\'acompte',sit:'Pré-facture de situation',solde:'Pré-facture de solde'}[PF.ty]+' · à vérifier';
 X.xopen(titre,c.n+' · '+c.t,'<div class="col" style="gap:12px" id="pf">'+pfHTML()+'</div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="pf-ok">'+(PF.ty==='pre'?'Enregistrer le brouillon':PF.ty==='devis'?'Valider le devis':'Valider et créer la facture')+'</button>',function(){pfLier();$('#pf-ok').addEventListener('click',pfValider)});}
function pfMaj(){var p=$('#pf');if(!p)return;var y=p.closest('.sheet-in');var s=y?y.scrollTop:0;p.innerHTML=pfHTML();pfLier();if(y)y.scrollTop=s;}
function pfLier(){
 $$('#pf [data-pfd]').forEach(function(x){x.addEventListener('input',function(){PF.L[+x.dataset.pfd].d=x.value})});
 $$('#pf [data-pfq],#pf [data-pfp]').forEach(function(x){x.addEventListener('change',function(){var i=+(x.dataset.pfq||x.dataset.pfp);PF.L[i][x.dataset.pfq!=null?'q':'p']=num(x.value);pfMaj()})});
 $$('#pf [data-pfx]').forEach(function(x){x.addEventListener('click',function(){PF.L.splice(+x.dataset.pfx,1);pfMaj()})});
 $$('#pf [data-pfdx]').forEach(function(x){x.addEventListener('click',function(){PF.ded.splice(+x.dataset.pfdx,1);pfMaj()})});
 var f=$('#pf-add');f.addEventListener('submit',function(e){e.preventDefault();var v=$('#pf-a').value.trim();if(!v)return;PF.L.push({d:v,u:'u',q:1,p:0});pfMaj();var q=$$('#pf [data-pfp]');if(q.length)q[q.length-1].focus();});
 suggerer($('#pf-a'),$('#pf-sug'),function(p){PF.L.push({d:p.d,u:p.u||'u',q:1,p:p.p||0});pfMaj();var q=$$('#pf [data-pfq]');if(q.length)q[q.length-1].focus();},true);}
function pfValider(){var b=$('#pf-ok'),c=CH[PF.c],t=pfTot();
 if(!PF.L.length){X.toast('Ajoutez au moins une ligne','Une facture vide ne peut pas partir.');return}
 if(PF.ty!=='pre'&&!PF.arm){PF.arm=true;b.classList.add('ch-arm');b.textContent='Touchez encore pour confirmer';setTimeout(function(){if(PF&&PF.arm&&b.isConnected){PF.arm=false;b.classList.remove('ch-arm');b.textContent=PF.ty==='devis'?'Valider le devis':'Valider et créer la facture'}},4000);return}
 if(PF.ty==='sit')c.sitPct=avc(c);c.docs=c.docs||[];var d={id:'d'+Date.now().toString(36),ty:PF.ty,n:TYD[PF.ty],d:jour(),L:PF.L,ded:PF.ded,tva:PF.tva,ht:t.ht,ttc:t.ttc,st:PF.ty==='pre'?'brouillon':'cree'};
 if(PF.doc){c.docs=c.docs.filter(function(x){return x.id!==PF.doc})}
 c.docs.unshift(d);
 if(PF.ty==='devis'){c.L=PF.L.map(function(l){return {d:l.d,u:l.u,q:num(l.q),p:num(l.p)}});c.fin.ht=r2(PF.L.reduce(function(s,l){return s+num(l.q)*num(l.p)},0));c.fin.tva=PF.tva;c.dv=c.dv||'(nouveau)';
  if(c.ouv.length<=1&&!c.ouv.some(function(x){return x[2]})){var tot=c.fin.ht||1,acc=0;c.ouv=c.L.map(function(l,i){var w=i===c.L.length-1?100-acc:Math.round(num(l.q)*num(l.p)/tot*100);acc+=w;return [l.d.split(/[,·(]/)[0].trim().slice(0,40),w,0]})}}
 if(PF.ty==='solde'){c.soldeCree=true;PF.L.forEach(function(l){if(!l.sup)return;var s=(c.sup||[]).filter(function(x){return x.id===l.sup})[0];if(s)s.fac=d.id})}
 if(PF.ty!=='pre'&&PF.ty!=='devis'&&X.cf&&X.cf.ajoutFacture&&c.dos){try{X.cf.ajoutFacture(c.dos,PF.L.map(function(l){return [l.d,r2(num(l.q)*num(l.p))]}).concat(PF.ded.map(function(x){return [x[0],x[1]]})),PF.tva)}catch(e){}}
 saveCH();attente('facture');var ty=PF.ty;PF=null;X.xclose();ouvrir(c.id,'docs');
 X.toast(ty==='pre'?'Brouillon enregistré':TYD[ty]+' créé'+(ty==='devis'?'':'e')+' : '+eur(t.ttc)+' TTC',ty==='pre'?'Retrouvez-le dans Documents.':en()?'Démo : dans votre Espace, VosFactures renvoie le PDF, rangé ici et dans Factures.':'Elle partira au retour du réseau.');}

/* ---------- Notes : un bouton, on écrit ou on dicte, rangées par pièce ---------- */
/* notes : un salarié écrit des notes signées de son prénom si la Direction le permet (Cyril 24/11, « Écrire des notes ») */
function peutNoter(){var m=window.PCROLE&&PCROLE.membre?PCROLE.membre():null;return !m||m.col==='dir'||!window.PCROLE.peut||PCROLE.peut('notes_ecr')}
function notes(c){var P={},ord=[];(c.notes||[]).forEach(function(n){var p=n[2]||'Tout le chantier';if(!P[p]){P[p]=[];ord.push(p)}P[p].push(n)});
 return (peutNoter()?'<button type="button" class="btn go cf-go" id="ch-nadd" data-outil="p" data-ol="Ajouter une note" data-oi="plus"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Ajouter une note</span></span></button>':'')+
  '<div class="card ch-nt" id="ch-notes">'+(ord.length?ord.map(function(p){return '<h3>'+esc(p)+'</h3>'+P[p].slice().reverse().map(function(n){return '<div class="n">'+esc(n[1])+'<small>'+esc(n[0])+(n[3]?' · '+esc(n[3]):'')+'</small></div>'}).join('')}).join(''):'<p class="hint">Aucune note pour l\'instant.</p>')+'</div>';}
var NP=null;
function choixPieces(c,sel,id){var P=pieceNoms(c);return '<div class="ch-pcs" id="'+id+'">'+['Tout le chantier'].concat(P).map(function(p){return '<button type="button" class="btn" data-pc="'+esc(p)+'" aria-pressed="'+(sel===p)+'">'+esc(p)+'</button>'}).join('')+'<button type="button" class="btn" data-pcnew>+ Autre pièce</button></div>'}
function lierPieces(c,id,cb){$$('#'+id+' [data-pc]').forEach(function(b){b.addEventListener('click',function(){$$('#'+id+' [data-pc]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});cb(b.dataset.pc)})});
 var n=$('#'+id+' [data-pcnew]');if(n)n.addEventListener('click',function(){var w=$('#'+id);if(w.querySelector('input'))return;n.insertAdjacentHTML('afterend','<input placeholder="Nom de la pièce" aria-label="Nom de la pièce" style="flex:1 1 160px;min-height:40px;border-radius:999px;padding:8px 14px">');var i=w.querySelector('input');i.focus();i.addEventListener('change',function(){var v=i.value.trim();if(!v)return;c.pieces=c.pieces||[];if(c.pieces.indexOf(v)<0)c.pieces.push(v);saveCH();cb(v);$$('#'+id+' [data-pc]').forEach(function(x){x.setAttribute('aria-pressed','false')});i.style.boxShadow='0 0 0 2px var(--acc)'})});}
/* 8/12 Cyril « toutes les fenêtres en tuiles » : Nouvelle note / Nouvelle photo (défilaient sur SE, pièces illisibles) */
function choixPc(c,cur,cb,titre){var L=phNoms(c);
 X.xopen(titre||'Où ?',c.n,'<div class="rs-q iv-p">'+L.map(function(p){var n=(c.notes||[]).filter(function(x){return x[2]===p}).length,k=(c.ph||[]).filter(function(x){return phCle(x)===p}).length;
   return '<button type="button" class="rs-t rs-b'+(cur===p?' on':'')+'" data-pcc="'+esc(p)+'"><span class="rs-i">'+(p==='Tout le chantier'?IC.chantier||IC.plan:IC.plan)+'</span><b>'+esc(p)+'</b><small>'+(n||k?[n?n+' note'+(n>1?'s':''):'',k?k+' photo'+(k>1?'s':''):''].filter(Boolean).join(' · '):'rien encore')+'</small></button>'}).join('')+
  '<button type="button" class="rs-t rs-b vide" data-pcc-new><span class="rs-i">+</span><b>Autre pièce</b><small>à nommer</small></button></div>',
  '<button class="btn" data-xclose>Retour</button>',function(){
  $$('[data-pcc]').forEach(function(b){b.addEventListener('click',function(){cb(b.dataset.pcc);X.xretour()})});
  $('[data-pcc-new]').addEventListener('click',function(){
   X.xopen('Autre pièce',c.n,'<div class="iv-fm"><label class="rs-t iv-in"><small>Nom de la pièce</small><input id="pcn-v" placeholder="Ex. : cellier" autocomplete="off"></label></div>',
    '<button class="btn" data-xclose>Retour</button><button class="btn go" id="pcn-ok">Enregistrer</button>',function(){var i=$('#pcn-v');setTimeout(function(){i.focus()},60);
    $('#pcn-ok').addEventListener('click',function(){var v=i.value.trim();if(!v){i.focus();return}c.pieces=c.pieces||[];if(c.pieces.indexOf(v)<0)c.pieces.push(v);saveCH();cb(v);X.xretour();X.xretour()})},true)})},true)}
function noteSheet2(c){var F={pc:pieceNoms(c)[0]||'Tout le chantier',t:''};
 X.xopen('Nouvelle note',c.n,'<div class="rs-f rs-nt"><div class="rs-t rs-tt"><textarea id="nt-t" placeholder="Écrivez la note…" aria-label="Note"></textarea></div>'+
  '<div class="rs-g rs-g2"><button type="button" class="rs-t rs-b" id="nt-ou"><span class="rs-i">'+IC.plan+'</span><b></b><small>Où ?</small></button>'+
  '<button type="button" class="rs-t rs-b" id="nt-d"><span class="rs-i">'+IC.micro+'</span><b>Dicter</b><small>parlez, elle s\'écrit</small></button></div></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="nt-ok">Enregistrer</button>',function(){
  var ta=$('#nt-t');ta.value=F.t;ta.addEventListener('input',function(){F.t=ta.value});$('#nt-ou b').textContent=F.pc;
  dictee2($('#nt-d'),ta);
  $('#nt-ou').addEventListener('click',function(){F.t=ta.value;choixPc(c,F.pc,function(p){F.pc=p})});
  $('#nt-ok').addEventListener('click',function(){var v=ta.value.trim();if(!v){ta.focus();X.toast('La note est vide','Écrivez ou dictez-la.');return}
   var m=window.PCROLE&&PCROLE.membre?PCROLE.membre():null,b=this,NP=F.pc;
   if(m){b.disabled=true;PCROLE.api('/espace/note',{ch:c.id,t:v,pc:NP,d:maint()}).then(function(x){b.disabled=false;if(!x||!x.ok){X.toast('Note pas ajoutée',(x&&x.erreur)||'');return}c.notes=c.notes||[];c.notes.push(x.note);X.xclose();recharger('notes');X.toast('Note ajoutée',NP+' · signée '+m.n)},function(){b.disabled=false;X.toast('Pas de réseau','Réessayez quand vous aurez du réseau.')});return}
   c.notes=c.notes||[];c.notes.push([maint(),v,NP]);saveCH();attente('note');X.xclose();recharger('notes');X.toast('Note ajoutée',NP+(en()?'':' · gardée sur le téléphone'))})})}
function photoSheet2(c,L0,pc0){var F={pc:pc0||pieceNoms(c)[0]||'Tout le chantier',t:'',L:(L0||[]).slice()};
 X.xopen('Nouvelle photo',c.n,'<div class="rs-f rs-sg"><button type="button" class="rs-t rs-ph rs-vide" id="ph-gal"></button>'+
  '<div class="rs-t rs-tt"><textarea id="ph-n" rows="2" placeholder="Une note sous la photo (facultatif)" aria-label="Note sous la photo"></textarea><button type="button" class="cp-ro pk" id="ph-mic" aria-label="Dicter">'+IC.micro+'</button></div>'+
  '<div class="rs-g rs-g2"><button type="button" class="rs-t rs-b" id="ph-ou"><span class="rs-i">'+IC.plan+'</span><b></b><small>Où ?</small></button>'+
  '<button type="button" class="rs-t rs-b" id="ph-cam"><span class="rs-i">'+IC.photo+'</span><b>Appareil photo</b><small>prendre maintenant</small></button></div></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ph-ok">Enregistrer</button>',function(){
  var pb=$('#ph-gal'),ta=$('#ph-n');
  function vue(){var n=F.L.length;if(n){pb.classList.remove('rs-vide');pb.innerHTML='<span class="rs-im" style="background-image:url('+F.L[n-1]+')"></span><small>'+(n>1?n+' photos':'1 photo')+' · en ajouter</small>'}else{pb.classList.add('rs-vide');pb.innerHTML=photoT('Choisir des photos',0)}
   $('#ph-ou b').textContent=F.pc;$('#ph-ok').textContent=n>1?'Enregistrer les '+n:'Enregistrer'}
  ta.value=F.t;ta.addEventListener('input',function(){F.t=ta.value});vue();
  function ajoute(L){var n=L.length;L.forEach(function(f){reduire(f,function(u){if(u)F.L.push(u);if(--n===0)vue()})})}
  boutonFichier(pb,'ph-gal','image/*',false,true,ajoute);boutonFichier($('#ph-cam'),'ph-cam','image/*',true,false,ajoute);
  dictee2($('#ph-mic'),ta);
  $('#ph-ou').addEventListener('click',function(){F.t=ta.value;choixPc(c,F.pc,function(p){F.pc=p})});
  $('#ph-ok').addEventListener('click',function(){if(!F.L.length){X.toast('Prenez ou choisissez une photo d\'abord','');return}
   var n=F.L.length,note=ta.value.trim(),q=maint();c.ph=c.ph||[];F.L.forEach(function(u){c.ph.push([F.pc,note,u,q])});saveCH();attente('photo');X.xclose();recharger('photo');X.toast(n>1?n+' photos ajoutées':'Photo ajoutée',F.pc+(cliky()?' · Cliky l\'analyse.':''))})})}
function noteSheet(c){if(rfOn())return noteSheet2(c);NP=pieceNoms(c)[0]||'Tout le chantier';
 X.xopen('Nouvelle note',c.n,'<div class="col" style="gap:12px"><b style="font-size:14px">Où ?</b>'+choixPieces(c,NP,'np')+
  '<p class="hint" style="margin:0">Pièces reprises du devis et du plan.</p>'+
  '<textarea class="ch-txt" id="nt-t" placeholder="Écrivez la note, ou touchez « Dicter »" aria-label="Note"></textarea>'+
  '<button type="button" class="btn ch-dic" id="nt-d">'+IC.micro+'<span>Dicter la note</span></button></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="nt-ok">Ajouter la note</button>',function(){
  lierPieces(c,'np',function(p){NP=p});
  dictee($('#nt-d'),$('#nt-t'));
  $('#nt-ok').addEventListener('click',function(){var v=$('#nt-t').value.trim();if(!v){$('#nt-t').focus();return}
   var m=window.PCROLE&&PCROLE.membre?PCROLE.membre():null,b=this;
   if(m){b.disabled=true;PCROLE.api('/espace/note',{ch:c.id,t:v,pc:NP,d:maint()}).then(function(x){b.disabled=false;if(!x||!x.ok){X.toast('Note pas ajoutée',(x&&x.erreur)||'');return}c.notes=c.notes||[];c.notes.push(x.note);X.xclose();recharger('notes');X.toast('Note ajoutée',NP+' · signée '+m.n)},function(){b.disabled=false;X.toast('Pas de réseau','Réessayez quand vous aurez du réseau.')});return}
   c.notes=c.notes||[];c.notes.push([maint(),v,NP]);saveCH();attente('note');X.xclose();recharger('notes');X.toast('Note ajoutée',NP+(en()?'':' · gardée sur le téléphone'));});});}
var REC=null;
function dictee(btn,ta){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 btn.addEventListener('click',function(){
  if(!SR){ta.focus();X.toast('Touchez le micro du clavier','Votre téléphone écrit ce que vous dites.');return}
  if(REC){REC.stop();return}
  try{REC=new SR();REC.lang='fr-FR';REC.interimResults=true;REC.continuous=true;}catch(e){ta.focus();return}
  var base=ta.value?ta.value.replace(/\s*$/,' '):'';
  REC.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;ta.value=base+t;};
  REC.onend=function(){REC=null;btn.classList.remove('on');btn.querySelector('span').textContent='Dicter la note'};
  REC.onerror=function(){X.toast('Dictée indisponible','Touchez le micro du clavier à la place.')};
  btn.classList.add('on');btn.querySelector('span').textContent='J\'écoute… touchez pour arrêter';REC.start();});}

/* ---------- Photos : prises ou choisies ici, rangées par pièce, avec une note ---------- */
/* 9/12 Cyril (« les photos ça rend très mal », choix C puis 2) : nouveau style = une tuile par pièce (photo pleine, nom, nombre, rond ›),
   « Dernière » sur la pièce de la dernière photo. Toucher une pièce = la pièce en grand (sa dernière photo en grande tuile)
   + ses autres photos en petit, « +N » sur la dernière place si tout ne tient pas (aucune page ne défile).
   Le bloc noir prend le nom de la pièce ; la flèche ramène aux pièces. Barre du bas : Choisir (plusieurs) + Prendre une photo. */
var PHP=null;try{PHP=JSON.parse(sessionStorage.getItem('pc-php')||'null')}catch(_){}
function phPiece(c){var p=PHP&&PHP.id===c.id?PHP.pc:null;return p&&(c.ph||[]).some(function(x){return phCle(x)===p})?p:null}
function phPose(c,p){PHP=p?{id:c.id,pc:p}:null;PHSEL=null;try{sessionStorage.setItem('pc-php',JSON.stringify(PHP))}catch(_){}}
function phHier(){var d=new Date();d.setDate(d.getDate()-1);return d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})}
/* « mer. 9/12 » et « mer. 09/12 » selon le téléphone : on compare sans les zéros */
function phJ(j){return String(j||'').replace(/\b0(\d)/g,'$1')}
function phQuand(h){var j=phJ(jourDe(h)),hr=String(h||'').split(' · ')[1]||'';return (j===phJ(jour())?'aujourd\'hui':j===phJ(phHier())?'hier':j)+(hr?', '+hr:'')}
function phHeure(h){var j=phJ(jourDe(h)),hr=String(h||'').split(' · ')[1]||'';return j===phJ(jour())?(hr||'aujourd\'hui'):j===phJ(phHier())?'hier':j.replace(/^\S+\s+/,'')}
/* pièces dans l'ordre de leur dernière photo (la plus récente d'abord) ; chaque photo garde son numéro dans c.ph */
function phGroupes(c){var G={},O=[];(c.ph||[]).forEach(function(p,i){var k=phCle(p);if(!G[k]){G[k]=[];O.push(k)}G[k].push(i)});
 O.sort(function(a,b){return G[b][G[b].length-1]-G[a][G[a].length-1]});return O.map(function(k){return {pc:k,L:G[k].slice().reverse()}})}
function photosRF(c){var P=c.ph||[],pc=phPiece(c),S=phSel(c);
 return (S?'<button type="button" hidden id="ch-psx" data-outil data-ol="Annuler" data-oi="x">Annuler</button>'+
  '<button type="button" hidden id="ch-psdel" data-outil data-ol="Supprimer" data-oi="del">Supprimer</button>'+
  '<button type="button" hidden id="ch-psok" data-outil="p" data-ol="Touchez les photos" data-oi="dep">Déplacer</button>':
  '<button type="button" hidden id="ch-pgal" data-outil data-ol="Choisir" data-oi="gal">Choisir des photos</button>'+
  (pc?'<button type="button" hidden id="ch-psel" data-outil data-ol="Trier" data-oi="dep" data-oo="6">Trier les photos : déplacer ou supprimer</button>':'')+
  '<button type="button" hidden id="ch-pcam" data-outil="p" data-ol="Prendre des photos" data-oi="cam">Prendre des photos</button>')+
  (P.length?'<div class="phx" id="ch-phx"'+(pc?' data-pc="'+esc(pc)+'"':'')+'></div>':'');} /* sans photo : le bloc noir le dit déjà, rien d'autre */
function phDessine(c){var box=$('#ch-phx');if(!box||!box.offsetParent)return;var P=c.ph||[],pc=phPiece(c);
 var out=document.getElementById('rfout'),top=box.getBoundingClientRect().top,bas=(out&&!out.hidden&&out.getClientRects().length?out.getBoundingClientRect().top:innerHeight-96)-14;
 var W=Math.floor(box.getBoundingClientRect().width),Hd=Math.max(120,Math.floor(bas-top)),large=W>560,h='';box.style.height=Hd+'px';
 var GO='<span class="phx-go" aria-hidden="true">'+SVG('<path d="M9 5l7 7-7 7"/>')+'</span>';
 function img(p){return p&&p[2]?' style="background-image:url('+p[2]+')"':''}
 function tuile(x,y,s,attr,fond,dedans,lab){return '<div class="phx-t'+(fond?'':' phx-sans')+'" role="button" tabindex="0" '+attr+' aria-label="'+esc(lab)+'" style="left:'+x+'px;top:'+y+'px;width:'+s+'px;height:'+s+'px;--s:'+s+'px"'+(fond?'':'')+'><span class="phx-im"'+fond+'></span>'+dedans+'</div>'}
 function legende(t1,t2){return '<span class="phx-c"><b>'+esc(t1)+'</b>'+(t2?'<small>'+esc(t2)+'</small>':'')+'</span>'}
 if(!pc){/* les pièces */
  var G=phGroupes(c),n=G.length,cols=large?Math.min(4,Math.max(3,n)):2,rows=Math.ceil(n/cols),g=large?16:12,s=Math.floor(Math.min((W-g*(cols-1))/cols,(Hd-g*(rows-1))/rows));
  /* trop de pièces pour la place : la tuile garde sa forme (jamais plus petite que 110 px), les dernières pièces passent dans « +N » */
  if(s<110){rows=Math.max(1,Math.floor((Hd+g)/(110+g)));s=Math.floor(Math.min((W-g*(cols-1))/cols,(Hd-g*(rows-1))/rows))}
  var place=cols*rows,vus=n>place?place-1:n,x0=Math.floor((W-(s*cols+g*(cols-1)))/2);
  G.slice(0,vus).forEach(function(o,j){var der=P[o.L[0]],x=x0+(j%cols)*(s+g),y=Math.floor(j/cols)*(s+g),avec=o.L.filter(function(i){return P[i][2]})[0];
   h+=tuile(x,y,s,'data-php="'+esc(o.pc)+'"',img(P[avec==null?o.L[0]:avec]),(j===0&&n>1?'<span class="phx-d">Dernière</span>':'')+GO+legende(o.pc,o.L.length+' photo'+(o.L.length>1?'s':'')),o.pc+', '+o.L.length+' photo'+(o.L.length>1?'s':''))});
  if(n>vus){var j=vus,x=x0+(j%cols)*(s+g),y=Math.floor(j/cols)*(s+g);h+=tuile(x,y,s,'data-phplus="1"','','<span class="phx-n">+'+(n-vus)+'<small>pièces</small></span>','Voir les '+(n-vus)+' autres pièces')}
 }else{/* une pièce : sa dernière photo en grand, les autres en petit */
  var SL=phSel(c),CK=SL?'<span class="phx-ck" aria-hidden="true"><i></i></span>':'';
  var L=phGroupes(c).filter(function(o){return o.pc===pc})[0].L,cols2=large?5:3,g2=large?12:8,s2=Math.floor((W-g2*(cols2-1))/cols2),rows2=Math.floor((Hd+g2)/(s2+g2));
  if(rows2<2){s2=Math.floor((Hd-g2)/2);rows2=2}
  var B=2*s2+g2,f=P[L[0]],S=[];for(var r=0;r<rows2;r++)for(var k=0;k<cols2;k++){if(r<2&&k<2)continue;S.push([k,r])}
  if(L.length===1){B=Math.min(W,Hd);S=[]}
  h+=tuile(0,0,B,'data-phk="0" data-phi="'+L[0]+'"',img(f),(SL?CK:'<span class="phx-d">Dernière · '+esc(phHeure(f[3]))+'</span>'+GO)+legende(pc,L.length+' photo'+(L.length>1?'s':'')+(f[1]?' · '+f[1]:'')),'Voir la photo en grand : '+pc);
  var R=L.slice(1),vus2=Math.min(S.length,R.length);
  for(var z=0;z<vus2;z++){var sl=S[z],plus=z===vus2-1&&R.length>vus2?'<span class="phx-n">+'+(R.length-vus2+1)+'</span>':'';
   h+=tuile(sl[0]*(s2+g2),sl[1]*(s2+g2),s2,'data-phk="'+(z+1)+'" data-phi="'+(plus?R.slice(z):[R[z]]).join(',')+'"',img(P[R[z]]),(SL?CK:'')+plus,(SL?'Choisir la photo ':'Voir la photo ')+(z+2)+' sur '+L.length)}
 }
 box.innerHTML=h;box.classList.toggle('phx-sel',!!(pc&&phSel(c)));if(pc)phSelMaj(c)}
/* autres pièces qui ne tiennent pas (beaucoup de pièces) : fenêtre en tuiles, comme les autres listes */
function phAutres(c){var G=phGroupes(c);X.xopen('Toutes les pièces',c.n,'<div class="rs-q iv-p">'+G.map(function(o){return '<button type="button" class="rs-t rs-b" data-phpc="'+esc(o.pc)+'"><span class="rs-i">'+IC.photo+'</span><b>'+esc(o.pc)+'</b><small>'+o.L.length+' photo'+(o.L.length>1?'s':'')+'</small></button>'}).join('')+'</div>',
 '<button class="btn" data-xclose>Fermer</button>',function(){$$('[data-phpc]').forEach(function(b){b.addEventListener('click',function(){phPose(c,b.dataset.phpc);X.xclose();recharger('photo')})})})}
function phLier(c){var box=$('#ch-phx'),pc=phPiece(c);
 function ajoute(L){if(!L.length)return;var F=[],n=L.length;L.forEach(function(f){reduire(f,function(u){if(u)F.push(u);if(--n===0&&F.length)photoSheet2(c,F,pc)})})}
 var bg=$('#ch-pgal'),bc=$('#ch-pcam');if(bg){bg._pcCam=function(){phRafale(c,phPiece(c)||pc)};bg._pcSans=function(u){return (c.ph||[]).some(function(f){return f[2]===u})};boutonFichier(bg,'ph-gal','image/*',false,true,ajoute)}if(bc)bc.addEventListener('click',function(){phRafale(c,pc)});
 var bs=$('#ch-psel'),bx=$('#ch-psx'),bk=$('#ch-psok');
 if(bs)bs.addEventListener('click',function(){PHSEL={id:c.id,pc:pc,S:[]};recharger('photo')});
 if(bx)bx.addEventListener('click',function(){PHSEL=null;recharger('photo')});
 var bd2=$('#ch-psdel'),arm2=0,ta2=0;
 if(bd2)bd2.addEventListener('click',function(){var S=phSel(c);if(!S||!S.S.length){X.toast('Touchez les photos à supprimer','');return}
  if(!arm2){arm2=1;bd2.setAttribute('data-ol','Confirmer');bd2.classList.add('arm');clearTimeout(ta2);ta2=setTimeout(function(){arm2=0;if(bd2.isConnected){bd2.setAttribute('data-ol','Supprimer');bd2.classList.remove('arm')}},3500);
   X.toast('Touchez encore pour supprimer',S.S.length>1?S.S.length+' photos':'1 photo');return}
  var n=S.S.length;phEnleve(c,S.S);PHSEL=null;recharger('photo');X.toast(n>1?n+' photos supprimées':'Photo supprimée','')});
 if(bk)bk.addEventListener('click',function(){var S=phSel(c);if(!S||!S.S.length){X.toast('Touchez les photos à déplacer ou supprimer','');return}
  choixPc(c,pc,function(p){if(p===pc)return;var L=S.S.slice();setTimeout(function(){phDeplace(c,L,p,pc);phPose(c,p);recharger('photo')},0)},'Déplacer vers…')});
 if(!box)return;
 /* 9/12 18h10 : comme Photos d'Apple, un appui long sur une photo commence le choix ; ensuite on glisse le doigt sur les photos
    pour en prendre (ou en enlever) plusieurs d'un seul geste */
 var GL=null,lp=0,dejaPtr=0;
 function applique(t,on){var S=phSel(c);if(!S)return;t.dataset.phi.split(',').map(Number).forEach(function(i){var j=S.S.indexOf(i);if(on&&j<0)S.S.push(i);if(!on&&j>=0)S.S.splice(j,1)});phSelMaj(c)}
 box.addEventListener('pointerdown',function(e){var t=e.target.closest('[data-phi]');if(!t)return;
  if(phSel(c)){dejaPtr=Date.now();GL={on:!t.classList.contains('phx-on'),vus:[t]};applique(t,GL.on);try{box.releasePointerCapture&&box.releasePointerCapture(e.pointerId)}catch(_){}return}
  if(!pc)return;var x0=e.clientX,y0=e.clientY;clearTimeout(lp);lp=setTimeout(function(){lp=0;dejaPtr=Date.now()+400;try{navigator.vibrate&&navigator.vibrate(10)}catch(_){}
   PHSEL={id:c.id,pc:pc,S:t.dataset.phi.split(',').map(Number)};recharger('photo')},480);
  t._lp=function(ev){if(Math.abs(ev.clientX-x0)>10||Math.abs(ev.clientY-y0)>10){clearTimeout(lp);lp=0}}});
 box.addEventListener('pointermove',function(e){if(lp){var t0=e.target.closest('[data-phi]');if(t0&&t0._lp)t0._lp(e)}
  if(!GL)return;var el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('#ch-phx [data-phi]');if(t&&GL.vus.indexOf(t)<0){GL.vus.push(t);applique(t,GL.on);try{navigator.vibrate&&navigator.vibrate(5)}catch(_){}}});
 ['pointerup','pointercancel','pointerleave'].forEach(function(k){box.addEventListener(k,function(){GL=null;if(lp){clearTimeout(lp);lp=0}})});
 box.addEventListener('contextmenu',function(e){if(e.target.closest('[data-phi]'))e.preventDefault()});
 box.addEventListener('click',function(e){if(Date.now()-dejaPtr<500){e.preventDefault();return}var t=e.target.closest('[data-php],[data-phk],[data-phplus]');if(!t)return;
  if(t.dataset.php!=null){phPose(c,t.dataset.php);recharger('photo');return}
  if(t.dataset.phplus){phAutres(c);return}
  var S=phSel(c);if(S&&t.dataset.phi){var I=t.dataset.phi.split(',').map(Number),tous=I.every(function(i){return S.S.indexOf(i)>=0});
   I.forEach(function(i){var j=S.S.indexOf(i);if(tous&&j>=0)S.S.splice(j,1);else if(!tous&&j<0)S.S.push(i)});phSelMaj(c);return}
  var L=phGroupes(c).filter(function(o){return o.pc===pc})[0];if(L)phVoir({ph:L.L.map(function(i){return c.ph[i]})},+t.dataset.phk,{c:c,idx:L.L.slice()})});
 box.addEventListener('keydown',function(e){if((e.key==='Enter'||e.key===' ')&&e.target.closest('.phx-t')){e.preventDefault();e.target.click()}});
 var re=function(){if(box.isConnected)phDessine(c)};phDessine(c);requestAnimationFrame(re);[250,700,1200,2000].forEach(function(t){setTimeout(re,t)});/* le bloc noir et la barre du bas se posent en douceur : on recale quand ils ont fini */
 var hb=document.getElementById('rfpgh');if(hb&&window.ResizeObserver){var ro2=new ResizeObserver(function(){if(!box.isConnected){ro2.disconnect();return}re()});ro2.observe(hb)}addEventListener('resize',re);
 if(window.ResizeObserver){var ro=new ResizeObserver(function(){if(!box.isConnected){ro.disconnect();return}re()});ro.observe(box.parentElement)}}
/* 9/12 17h50 Cyril (capture) : deux tuiles « Tout le chantier », la 2e coupée et qui ne s'ouvre pas.
   Les photos prises avant le 8/12 gardaient la pièce sous forme [nom,x,y,l,h] (ancienne fonction pieces()).
   On lit toujours le NOM de la pièce, sans toucher aux photos enregistrées (rien n'est réécrit tout seul). */
function phCle(p){var x=p&&p[0];if(Array.isArray(x))x=x[0];if(x&&typeof x==='object')x=x.n||x.nom||'';x=String(x==null?'':x).replace(/\s+/g,' ').trim();return !x||/^tout le chantier$/i.test(x)?'Tout le chantier':x}
/* les pièces proposées : tout le chantier, celles du chantier, celles qui ont déjà des photos */
function phNoms(c){var L=['Tout le chantier'];pieceNoms(c).concat(phGroupes(c).map(function(g){return g.pc})).forEach(function(p){if(L.indexOf(p)<0)L.push(p)});return L}
/* choisir une pièce DANS la visionneuse ou l'appareil photo (plein écran, au-dessus de tout) */
function phPanneau(host,c,cur,titre,cb){var v=host.querySelector('.phd');if(v)v.remove();v=document.createElement('div');v.className='phd';v.setAttribute('role','dialog');v.setAttribute('aria-label',titre);
 function liste(){v.innerHTML='<b class="phd-t">'+esc(titre)+'</b><div class="phd-l">'+phNoms(c).map(function(p){var n=(c.ph||[]).filter(function(x){return phCle(x)===p}).length;
   return '<button type="button" class="phd-p'+(p===cur?' on':'')+'" data-phdp="'+esc(p)+'"><span>'+esc(p)+'</span>'+(n?'<small>'+n+'</small>':'')+'</button>'}).join('')+
  '<button type="button" class="phd-p phd-new" data-phdn><span>+ Autre pièce</span></button></div><div class="phd-b"><button type="button" class="phd-x" data-phdx>Annuler</button></div>'}
 liste();host.appendChild(v);
 v.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;e.stopPropagation();
  if(t.dataset.phdp!=null){v.remove();cb(t.dataset.phdp);return}
  if(t.hasAttribute('data-phdx')){v.remove();return}
  if(t.hasAttribute('data-phdn')){v.innerHTML='<b class="phd-t">Nom de la pièce</b><input class="phd-in" placeholder="Ex. : cellier" autocomplete="off" aria-label="Nom de la pièce"><div class="phd-b"><button type="button" class="phd-x" data-phdr>Retour</button><button type="button" class="phd-ok" data-phdok>Enregistrer</button></div>';
   var i=v.querySelector('input');setTimeout(function(){i.focus()},60);i.addEventListener('keydown',function(e){if(e.key==='Enter')v.querySelector('[data-phdok]').click()});return}
  if(t.hasAttribute('data-phdr')){liste();return}
  if(t.hasAttribute('data-phdok')){var n=v.querySelector('input').value.replace(/\s+/g,' ').trim();if(!n){v.querySelector('input').focus();return}
   if(!/^tout le chantier$/i.test(n)){c.pieces=c.pieces||[];if(c.pieces.indexOf(n)<0)c.pieces.push(n);saveCH()}else n='Tout le chantier';v.remove();cb(n)}})}
/* 9/12 17h52 Cyril : « pouvoir prendre plusieurs photos à la suite pour chaque pièce » → l'appareil reste ouvert,
   chaque déclenchement range la photo tout de suite dans la pièce choisie en haut ; on change de pièce d'un appui ; Terminé à la fin.
   Sans accès à l'appareil (refusé, vieux téléphone) : l'appareil du téléphone, une photo à chaque appui, toujours dans la même fenêtre. */
function phRafale(c,pc0){var pc=pc0||'Tout le chantier',n=0,der=null,flux=null,o=document.getElementById('ch-cam');if(o)o.remove();
 o=document.createElement('div');o.id='ch-cam';o.setAttribute('role','dialog');o.setAttribute('aria-label','Prendre des photos');
 o.innerHTML='<video playsinline muted autoplay></video><div class="cam-ko" hidden><b>Appareil photo</b><small>ProClik n\'a pas accès à l\'appareil photo. Utilisez celui du téléphone : une photo à chaque appui, rangée dans la pièce choisie.</small><button type="button" class="cam-alt">Prendre une photo</button></div>'+
  '<div class="cam-h"><button type="button" class="cam-r" data-camx aria-label="Fermer">'+SVG('<path d="M6 6l12 12M18 6L6 18"/>')+'</button><span class="cam-t">'+esc(c.n)+'</span><button type="button" class="cam-pcb" data-campn aria-label="Changer de pièce"><span></span>'+SVG('<path d="M6 9l6 6 6-6"/>')+'</button></div>'+
  '<div class="cam-b"><div class="cam-pcs" role="radiogroup" aria-label="Pièce où ranger les photos"></div><span class="cam-der" aria-live="polite"></span><button type="button" class="cam-dec" data-camdec aria-label="Prendre la photo"><i></i></button><button type="button" class="cam-ok" data-camok>Ajouter</button></div><div class="cam-fl"></div>';
 document.body.appendChild(o);camPan(o,function(){fin()});var vid=o.querySelector('video'),ko=o.querySelector('.cam-ko');
 /* 9/12 18h10 Cyril « plus facile, inspire-toi des meilleurs » : les pièces sous le déclencheur, comme Photo / Vidéo / Portrait
    sur l'iPhone : on glisse (sur la bande ou sur l'image) ou on touche le nom ; la pièce choisie reste au milieu, en blanc. */
 var NOMS=[],bd=o.querySelector('.cam-pcs'),fige=0,tb=0;
 function bande(){NOMS=phNoms(c);if(NOMS.indexOf(pc)<0)NOMS.push(pc);
  bd.innerHTML=NOMS.map(function(p,i){return '<button type="button" role="radio" class="cam-p" data-campi="'+i+'">'+esc(p)+'</button>'}).join('')+'<button type="button" class="cam-p cam-pn" data-campn>+ Pièce</button>';marque(false)}
 function marque(anim){var i=NOMS.indexOf(pc),b=bd.querySelector('[data-campi="'+i+'"]'),pb=o.querySelector('.cam-pcb span');if(pb)pb.textContent=pc;$$('.cam-p',bd).forEach(function(x){var on=x===b;x.classList.toggle('on',on);if(x.dataset.campi!=null)x.setAttribute('aria-checked',String(on))});
  if(b){fige=Date.now();var l=b.offsetLeft-(bd.clientWidth-b.offsetWidth)/2;try{bd.scrollTo({left:l,behavior:anim?'smooth':'auto'})}catch(_){bd.scrollLeft=l}}}
 function choisit(i,anim){if(i<0||i>=NOMS.length||NOMS[i]===pc){marque(anim);return}pc=NOMS[i];marque(anim);vue();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}
 bd.addEventListener('scroll',function(){if(Date.now()-fige<450)return;clearTimeout(tb);tb=setTimeout(function(){var m=bd.scrollLeft+bd.clientWidth/2,best=-1,dm=1e9;
  $$('[data-campi]',bd).forEach(function(x){var d=Math.abs(x.offsetLeft+x.offsetWidth/2-m);if(d<dm){dm=d;best=+x.dataset.campi}});if(best>=0)choisit(best,true)},110)},{passive:true});
 /* glisser sur l'image = pièce d'à côté */
 var gx=null,gy=0;o.addEventListener('pointerdown',function(e){if(e.target.closest('button,.phd,.cam-pcs'))return;gx=e.clientX;gy=e.clientY});
 o.addEventListener('pointerup',function(e){if(gx==null)return;var dx=e.clientX-gx,dy=e.clientY-gy;gx=null;if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(dy))choisit(NOMS.indexOf(pc)+(dx<0?1:-1),true)});
 function vue(){var d=o.querySelector('.cam-der');d.style.backgroundImage=der?'url('+der+')':'';d.innerHTML=n?'<em>'+n+'</em>':'';d.setAttribute('aria-label',n?n+' photo'+(n>1?'s':'')+' prise'+(n>1?'s':''):'')}
 function range(u){if(!u)return;c.ph=c.ph||[];c.ph.push([pc,'',u,maint()]);saveCH();attente('photo');n++;der=u;vue();try{window.PCAJOUT&&PCAJOUT.garde(u)}catch(_){}
  var f=o.querySelector('.cam-fl');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
 function sansFlux(){ko.hidden=false;o.classList.add('cam-sans')}
 function stop(){if(flux)flux.getTracks().forEach(function(t){t.stop()});flux=null}
 function fin(){stop();document.removeEventListener('keydown',kb);o.remove();if(n){phPose(c,pc);recharger('photo');X.toast(n>1?n+' photos ajoutées':'Photo ajoutée',pc+(cliky()?' · Cliky les analyse.':''))}}
 function kb(e){if(e.key==='Escape')fin()}document.addEventListener('keydown',kb);
 var veut=0;vid.addEventListener('playing',function(){if(veut){veut=0;declenche()}});
 function declenche(){if(!flux||!vid.videoWidth){veut=1;return}/* l'appareil s'allume encore : la photo part dès qu'il est prêt */var w=vid.videoWidth,h=vid.videoHeight,s=Math.min(1,640/Math.max(w,h)),cv=document.createElement('canvas');cv.width=Math.round(w*s);cv.height=Math.round(h*s);
  cv.getContext('2d').drawImage(vid,0,0,cv.width,cv.height);try{range(cv.toDataURL('image/jpeg',.72))}catch(_){X.toast('Photo pas prise','Réessayez.')}}
 boutonFichier(o.querySelector('.cam-alt'),'ph-cam','image/*',true,false,function(L){L.forEach(function(f){reduire(f,range)})});
 o.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||t.closest('.phd'))return;
  if(t.hasAttribute('data-camx')||t.hasAttribute('data-camok'))fin();
  else if(t.hasAttribute('data-camdec'))declenche();
  else if(t.dataset.campi!=null)choisit(+t.dataset.campi,true);
  else if(t.hasAttribute('data-campn'))phPanneau(o,c,pc,'Ranger les photos dans…',function(p){pc=p;bande();vue()})});
 o.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 bande();vue();requestAnimationFrame(function(){marque(false)});
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return sansFlux();
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false}).then(function(s){if(!o.isConnected){s.getTracks().forEach(function(t){t.stop()});return}flux=s;vid.srcObject=s;var p=vid.play();if(p&&p.catch)p.catch(function(){})},sansFlux)}
/* 9/12 17h51 Cyril : « les déplacer d'un clic » → dans une pièce, Déplacer = toucher les photos puis choisir la pièce */
var PHSEL=null;
function phSel(c){return PHSEL&&PHSEL.id===c.id&&PHSEL.pc===phPiece(c)?PHSEL:null}
function phSelMaj(c){var S=phSel(c),b=document.getElementById('ch-psok');if(!S||!b)return;var k=S.S.length;b.setAttribute('data-ol',k?'Déplacer'+(k>1?' ('+k+')':''):'Touchez les photos');
 var hs=document.querySelector('#rfpgh .rf-s');if(hs)hs.textContent=k?k+' photo'+(k>1?'s':'')+' choisie'+(k>1?'s':''):'Touchez les photos à déplacer ou supprimer';
 $$('#ch-phx [data-phi]').forEach(function(t){var on=t.dataset.phi.split(',').every(function(i){return S.S.indexOf(+i)>=0});t.classList.toggle('phx-on',on)})}
function phEnleve(c,L){L.slice().sort(function(a,b){return b-a}).forEach(function(i){if(c.ph&&c.ph[i])c.ph.splice(i,1)});saveCH();attente('photo')}
function phDeplace(c,L,p,depuis){L.forEach(function(i){var x=c.ph[i];if(x)x[0]=p});saveCH();attente('photo');
 X.toast(L.length>1?L.length+' photos déplacées':'Photo déplacée',(depuis&&depuis!==p?depuis+' → ':'')+p)}
function photos(c){if(rfOn())return photosRF(c);var ck=cliky();
 return '<button type="button" class="btn go cf-go" id="ch-padd" data-outil="p" data-ol="Ajouter une photo" data-oi="cam"><span class="lab"><span class="ic">'+IC.photo+'</span><span>Ajouter une photo</span></span></button>'+
  '<div class="card" id="ch-ph"><div class="row" style="margin-bottom:10px"><b>Photos</b><span style="font-size:12px;color:var(--muted)">'+(c.ph||[]).length+' photo'+((c.ph||[]).length>1?'s':'')+'</span></div>'+
  ((c.ph||[]).length?'<div class="ch-ph">'+c.ph.map(function(p,i){var mine=p.length>2;return '<figure data-phv="'+i+'" role="button" tabindex="0" aria-label="Voir la photo en grand : '+esc(p[0])+'"><span class="im"'+(p[2]?' style="background-image:url('+p[2]+')"':'')+'></span><figcaption><b>'+esc(p[0])+'</b>'+(mine?(p[1]?'<small>'+esc(p[1])+'</small>':'')+'<small>'+esc(p[3]||'')+'</small>':ck?'<span class="ck">Cliky : '+esc(p[1])+'</span>':'')+'</figcaption></figure>'}).join('')+'</div>':'<p class="hint">Aucune photo pour l\'instant.</p>')+
  (ck?'<p class="hint" style="margin-top:10px">Avec Cliky, les photos sont aussi analysées (hauteur estimée, défauts repérés).</p>':'')+'</div>';}
var PH=null;
function photoSheet(c){if(rfOn())return photoSheet2(c);PH={L:[],pc:pieceNoms(c)[0]||'Tout le chantier'};
 X.xopen('Nouvelle photo',c.n,'<div class="col" style="gap:12px">'+
  '<div class="ch-pick"><button type="button" data-phf="cam">'+IC.photo+'Prendre une photo</button><button type="button" data-phf="gal">'+IC.docs+'Choisir des photos</button></div>'+
  '<div id="ph-ap"></div><b style="font-size:14px">Quelle pièce ?</b>'+choixPieces(c,PH.pc,'pp')+
  '<textarea class="ch-txt" id="ph-n" style="min-height:70px" placeholder="Une note sous la photo (facultatif)" aria-label="Note sous la photo"></textarea></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="ph-ok">Ajouter la photo</button>',function(){
  lierPieces(c,'pp',function(p){PH.pc=p});
  /* 3/12 (Cyril : plusieurs fichiers d'un coup, partout) : plusieurs photos à la fois, une petite vue chacune avec ×, toutes dans la même pièce */
  function vue(){var L=PH.L,ap=$('#ph-ap'),ok=$('#ph-ok');if(!ap)return;
   ap.innerHTML=L.length===1?'<div class="ph-1"><img class="ch-apercu" alt="Aperçu de la photo" src="'+L[0]+'"><button type="button" class="chs-del" data-phdel="0" aria-label="Retirer la photo">×</button></div>':
    L.length?'<div class="ph-g">'+L.map(function(u,k){return '<span><img alt="" src="'+u+'"><button type="button" class="chs-del" data-phdel="'+k+'" aria-label="Retirer la photo '+(k+1)+'">×</button></span>'}).join('')+'</div>':'';
   $$('#ph-ap [data-phdel]').forEach(function(b){b.addEventListener('click',function(){L.splice(+b.dataset.phdel,1);vue()})});
   if(ok)ok.textContent=L.length>1?'Ajouter les '+L.length+' photos':'Ajouter la photo'}
  $$('[data-phf]').forEach(function(b){var cam=b.dataset.phf==='cam';boutonFichier(b,'ph-'+b.dataset.phf,'image/*',cam,!cam,function(F){F.forEach(function(f){reduire(f,function(u){PH.L.push(u);vue()})})})});
  $('#ph-ok').addEventListener('click',function(){if(!PH.L.length){X.toast('Prenez ou choisissez une photo d\'abord','');return}
   var n=PH.L.length,note=$('#ph-n').value.trim(),q=maint();c.ph=c.ph||[];PH.L.forEach(function(u){c.ph.push([PH.pc,note,u,q])});saveCH();attente('photo');X.xclose();recharger('photo');X.toast(n>1?n+' photos ajoutées':'Photo ajoutée',PH.pc+(cliky()?' · Cliky l\'analyse.':''));});});}
function reduire(f,cb){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var m=640,s=Math.min(1,m/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);try{cb(cv.toDataURL('image/jpeg',.72))}catch(e){cb(r.result)}};im.onerror=function(){X.toast('Photo illisible','Essayez avec une autre.')};im.src=r.result};r.readAsDataURL(f);}

/* ---------- Documents : pré-devis, devis, factures d'acompte, factures ---------- */
function documents(c){var o=dos(c),L=[],vd=dossierVrai(c);
 (c.docs||[]).forEach(function(d){L.push({ic:d.ty==='pre'||d.ty==='devis'?IC.devis:d.ty==='ac'?IC.acompte:IC.fact,t:TYD[d.ty],s:(d.num?'n° '+d.num+' · ':'')+(d.st==='brouillon'?'brouillon, à finir · ':'créé'+(d.ty==='devis'?'':'e')+' '+d.d+' · ')+eur(d.ttc)+' TTC',a:'data-cdoc="'+d.id+'"'})});
 if(o)(o.docs||[]).forEach(function(x){if(X.DOCS&&X.DOCS[x])L.push({ic:x==='devis'?IC.devis:x==='acompte'?IC.acompte:x==='plan'?IC.plan:IC.docs,t:X.DOCS[x][0]+(x==='devis'&&c.dv?' '+c.dv:''),s:X.DOCS[x][1],a:'data-odoc="'+c.dos+'|'+x+'"'})});
 var G={devis:[],fact:[],autre:[]};L.forEach(function(x){(/Devis|Pré-devis/.test(x.t)?G.devis:/Facture|acompte/i.test(x.t)?G.fact:G.autre).push(x)});
 var li=function(x){return '<button class="cf-li" type="button" '+x.a+'><span class="cf-av cf-doc">'+x.ic+'</span><span class="tx"><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></span><span class="go">›</span></button>'};
 /* 7/12 21h16 Cyril : « voir dans une LISTE les documents, sur la page Documents directement » → une seule liste (scannés puis
    documents du chantier / dossier du client), qui défile dedans ; Scanner et Créer dans la barre d'outils du bas (règle des fenêtres). */
 if(rfOn()){var LS=(c.scans||[]).map(function(d){var t=SCTY[d.ty]||SCTY.autre;return {a:'data-chsv="'+d.id+'"',ic:SVG(t[1]),t:d.t+(d.fo?' · '+d.fo:''),s:(d.adbl?'À vérifier · ':'')+(d.num?'n° '+d.num+' · ':'')+scPg(d)+d.d+(d.mt?' · '+eur(d.mt)+' TTC':'')}}),
   LD=L.map(function(x){return {a:x.a,ic:x.ic,t:x.t,s:x.s}}),vide=!LS.length&&!LD.length&&!vd;
  /* 7/12 23h18 Cyril : « la liste déroulante fait un peu brouillon, les classer dans des DOSSIERS à ouvrir » → la page = 5 dossiers
     en tuiles (nombre + dernier ajouté), pleine page sans défilement ; toucher un dossier = sa liste en fenêtre, le plus récent en haut.
     Le dossier du client (formulaire, pré-devis, devis VosFactures) se charge dans #ch-vdos (caché) et entre dans « Client ». */
  var GR=[['cli','Devis et factures','devis, factures','<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6"/>',[]],['ff','Factures fournisseurs','',PW.fact,[]],['bl','Commandes et BL','',PW.truck,[]],['df','Devis fournisseurs','',PW.dev,[]],['autre','Autres','PV, plans…',PW.docs,[]]],gi=function(k){if(k==='cmd')k='bl';return GR.filter(function(g){return g[0]===k})[0]||GR[4]};
  (c.scans||[]).forEach(function(d,i){gi(d.ty)[4].push(LS[i])});LD.forEach(function(x){gi('cli')[4].push(x)});c._dosG=GR;
  /* 7/12 23h26 Cyril OK : tuile Client = où en est l'argent avec le client ; pastille rouge = documents « à vérifier » (double possible) */
  var AV={};(c.scans||[]).forEach(function(d){if(d.adbl){var k=gi(d.ty)[0];AV[k]=(AV[k]||0)+1}});
  var GH=GR.map(function(g){var n=g[4].length,der=g[4][0],av=AV[g[0]]||0,st=g[0]==='cli'?cliEtat(c):'';return '<button type="button" class="ch-dos-t'+(n?'':' vide')+'" data-chdos="'+g[0]+'">'+(av?'<i class="ch-dos-b" aria-label="'+av+' à vérifier">'+av+'</i>':'')+'<span class="ch-dos-h"><span class="ch-dos-i">'+SVG(g[3])+'</span><span class="ch-dos-n"'+(g[0]==='cli'?' id="ch-dcn"':'')+'>'+(n||'')+'</span></span><b>'+g[1]+'</b><small'+(g[0]==='cli'?' id="ch-dcs"':'')+(av?' class="ch-dos-av"':'')+'>'+esc(av?av+' à vérifier':st?st:der?der.t.replace(/^(Facture fournisseur|Bon de livraison|Devis fournisseur|Autre document)( · | (?=n° ))/,''):n?g[2]:'vide')+'</small></button>'}).join('');
  /* 7/12 23h31 Cyril : le rond « › » du bloc noir doit se voir → bouton caché du dernier document (le bloc noir le touche) */
  var d0=(c.scans||[])[0],c0=(c.docs||[])[(c.docs||[]).length-1],dern=d0?'<button type="button" hidden data-chsv="'+d0.id+'"></button>':c0?'<button type="button" hidden data-cdoc="'+c0.id+'"></button>':'';
  /* 8/12 23h16 RÈGLE Cyril : la barre du bas s'adapte VRAIMENT à la page. Ici on vient surtout ranger BL, factures et devis
     fournisseurs → Scanner = grand bouton blanc ; Créer (devis, pré-devis, facture) devient le petit bouton « Devis » à gauche. */
  return '<div class="ch-dos">'+GH+'</div>'+dern+(vd?'<div hidden>'+vd+'</div>':'')+
'<button type="button" hidden data-chscan data-outil="p" data-ol="Scanner" data-oi="scan">Scanner</button><button type="button" hidden data-chcreer="'+(vd?'v':'')+'" data-outil data-oo="1" data-ol="Devis" data-oi="doc">Devis</button>'}
 if(vd)return scanBtn()+scansHTML(c)+vd+creerVrai(c);
 if(rfOn())return scanBtn()+scansHTML(c)+tuilesRF(c,'Documents du chantier',L.map(function(x){return {a:x.a,ic:x.ic,t:x.t,s:String(x.s).split(' · ').pop(),s2:x.s}}),'docs',[tuileRF('data-chcreer=""',SVG('<path d="M12 5v14M5 12h14"/>'),'Créer','devis, facture…')])+(L.length||(c.scans||[]).length?'':'<p class="hint">Aucun document pour ce chantier.</p>');
 return scanBtn()+scansHTML(c)+vd+creerHTML(c)+
  [['Devis',G.devis],['Factures',G.fact],['Autres documents',G.autre]].map(function(g){return g[1].length?'<div><div class="sec-h"><h2>'+g[0]+'</h2><span>'+g[1].length+'</span></div><div class="card lst cf-l ch-docs">'+g[1].map(li).join('')+'</div></div>':''}).join('')+
  (L.length||vd||(c.scans||[]).length?'':'<p class="hint">Aucun document pour ce chantier.</p>');}
function creerHTML(c){return '<div class="card"><b style="font-size:14px">Créer</b><div class="ch-new" style="margin-top:10px">'+[['pre','Pré-devis',IC.devis],['devis','Devis',IC.devis],['ac','Facture d\'acompte',IC.acompte],['fact','Facture',IC.fact]].map(function(x){return '<button type="button" class="btn" data-chnew="'+x[0]+'">'+x[2]+x[1]+'</button>'}).join('')+'</div>'+
  '<p class="hint" style="margin-top:8px">Tout passe d\'abord par un brouillon que vous vérifiez. Factures et devis partent ensuite dans VosFactures.</p></div>'}
function scanBtn(){if(rfOn())return '';return '<button type="button" class="btn go cf-go" data-chscan><span class="lab"><span class="ic">'+SVG(PW.sc)+'</span><span>Scanner un document</span></span></button>'}
function pdf(c,d){var o=dos(c),t={ht:d.ht,ttc:d.ttc,tv:r2(d.ttc-d.ht)};
 return '<div class="pdf" role="document"><span class="stamp s-'+(d.st==='brouillon'?'draft':'sent')+'">'+(d.st==='brouillon'?'Brouillon':'Créé'+(d.ty==='devis'?'':'e'))+'</span><div class="pdf-h"><div><b>Dupont Rénovation</b><span>[Adresse] · SIRET [numéro]</span></div><div class="r"><span class="pdf-t">'+esc(TYD[d.ty].toUpperCase())+'</span><span>N° '+(d.st==='brouillon'?'non numéroté':'[numéro VosFactures]')+'</span><span>'+esc(d.d)+'</span></div></div>'+
  '<div class="pdf-c"><span class="pdf-k">Client</span><b>'+esc(o?o.n:c.n)+'</b><span>'+esc(o?o.adr:c.v)+'</span><span class="pdf-k" style="margin-top:6px">Chantier</span><span>'+esc(c.t)+'</span></div>'+
  '<table><thead><tr><th>Désignation</th><th class="r">Qté</th><th class="r">PU HT</th><th class="r">Total HT</th></tr></thead><tbody>'+d.L.map(function(l){return '<tr><td>'+esc(l.d)+'</td><td class="r">'+fr(num(l.q))+' '+esc(l.u||'')+'</td><td class="r">'+eur(num(l.p))+'</td><td class="r">'+eur(num(l.q)*num(l.p))+'</td></tr>'}).join('')+(d.ded||[]).map(function(x){return '<tr><td>'+esc(x[0])+'</td><td></td><td></td><td class="r">'+eur(x[1])+'</td></tr>'}).join('')+'</tbody></table>'+
  '<div class="pdf-tot"><div><span>Total HT</span><b>'+eur(t.ht)+'</b></div><div><span>TVA '+fr(d.tva)+' %</span><span>'+eur(t.tv)+'</span></div><div class="ttc"><span>Total TTC</span><b>'+eur(t.ttc)+'</b></div></div></div>';}
function voirDoc(c,id){var d=(c.docs||[]).filter(function(x){return x.id===id})[0];if(!d)return;
 if(d.st==='brouillon')return preFacture(c,d.ty,d);
 X.xopen(TYD[d.ty],c.n+' · '+d.d,pdf(c,d)+'<p class="note-demo" style="margin-top:12px">Démo : dans votre Espace, c\'est le PDF renvoyé par VosFactures qui s\'affiche ici.</p>','<button class="btn" data-xclose>Fermer</button>',null);}

/* ---------- suggestions de produits (remplace la liste du navigateur) ---------- */
function produits(q){var R=[];
 if(window.PCPROD&&PCPROD.chercher){try{R=(PCPROD.chercher(q)||[]).map(function(p){return {d:p.d,u:p.u,p:p.p,ic:p.i&&PCPROD.icone?PCPROD.icone(p.i):''}})}catch(e){R=[]}}
 if(!R.length){var vu={},use={};
  Object.keys(CH).forEach(function(k){((CH[k].four||[]).concat(CH[k].extra||[])).forEach(function(x){var n=norm(x[0]);use[n]=(use[n]||0)+1})});
  var base=(X.lsGet('pc-base1',null)||[]).map(function(p){return {d:p.d,u:p.u,p:p.p}}).concat((X.CATA||[]).map(function(a){return {d:a}}));
  var w=String(q||'').split(/\s+/).map(norm).filter(Boolean);
  base.forEach(function(p){var n=norm(p.d);if(!p.d||vu[n])return;if(w.length&&!w.every(function(x){return n.indexOf(x)>=0}))return;vu[n]=1;p.n=use[n]||0;R.push(p)});
  R.sort(function(a,b){return b.n-a.n});}
 return R.slice(0,8);}
function surligne(t,q){var w=String(q||'').trim();if(!w)return esc(t);var i=norm(t).indexOf(norm(w.split(/\s+/)[0]));if(i<0)return esc(t);
 var a=0,j=0,s=String(t);var m=[];for(var k=0;k<s.length;k++){var n=norm(s.charAt(k));m.push(j);j+=n.length}
 var st=m.indexOf(i),L=norm(w.split(/\s+/)[0]).length,en2=st;while(en2<s.length&&m[en2]<i+L)en2++;if(st<0)return esc(t);
 return esc(s.slice(0,st))+'<mark>'+esc(s.slice(st,en2))+'</mark>'+esc(s.slice(en2));}
function suggerer(inp,box,pick,prix){if(!inp||!box)return;var tm;
 function montrer(){var q=inp.value.trim(),R=produits(q);
  if(!R.length){box.hidden=true;return}
  box.innerHTML='<div class="chs-h">'+(q?'Dans vos produits':'Les plus utilisés')+'</div>'+R.map(function(p,i){return '<button type="button" data-sg="'+i+'"><span class="pi">'+(p.ic||IC.prod)+'</span><span>'+surligne(p.d,q)+'</span>'+(prix&&p.p?'<small>'+eur(p.p)+(p.u?' / '+esc(p.u):'')+'</small>':p.u?'<small>'+esc(p.u)+'</small>':'')+'</button>'}).join('');
  box.hidden=false;
  $$('[data-sg]',box).forEach(function(b){b.addEventListener('mousedown',function(e){e.preventDefault()});b.addEventListener('click',function(){var p=R[+b.dataset.sg];box.hidden=true;pick(p)})});}
 inp.addEventListener('input',montrer);inp.addEventListener('focus',montrer);
 /* fenêtre de saisie du bas (saisie.js) : le produit choisi dans ses propositions fait comme un toucher dans la liste (Cyril 7/12) */
 inp.addEventListener('pc-sxprod',function(e){clearTimeout(tm);box.hidden=true;var p=e.detail||{};if(inp.id==='pf-a')inp.value='';pick({d:p.d,u:p.u,p:p.p})});
 inp.addEventListener('keydown',function(e){if(e.key==='Escape')box.hidden=true});
 inp.addEventListener('blur',function(){clearTimeout(tm);tm=setTimeout(function(){box.hidden=true},180)});}

/* ---------- client : appeler, SMS, e-mail, itinéraire ---------- */
function action(c,a){var o=dos(c);if(!o)return;var tel=String(o.tel||'').replace(/[^\d+]/g,''),fake=/•/.test(o.tel||'')||tel.length<10;
 if(a==='tel'||a==='sms'){if(fake)return X.toast('Numéro d\'exemple','Dans votre Espace, '+(a==='tel'?'l\'appel part':'le SMS s\'ouvre')+' directement vers '+o.n+'.');location.href=(a==='tel'?'tel:':'sms:')+tel;return}
 if(a==='mail'){if(!o.mail)return X.toast('Pas d\'e-mail pour ce client','Ajoutez-le dans sa fiche.');location.href='mailto:'+o.mail;return}
 var adr=/\[/.test(o.adr||'')?(o.v||c.v)+', Isère':(o.adr||o.v||c.v),q=encodeURIComponent(adr);
 if(X.itineraire)X.itineraire(adr);else location.href='https://www.google.com/maps/dir/?api=1&destination='+q;}

/* ---------- les gestes de la page ---------- */
/* ---------- Planning du chantier (Cyril 12/11) : ses jours, visites et livraisons, et un bouton pour en ajouter ---------- */
var JC=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],MC=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
var TYC={run:'Chantier',plan:'Chantier prévu',done:'Chantier fait',visit:'Visite',liv:'Livraison',autre:'Rendez-vous',pc:'Point ProClik',st:'Sous-traitant'};
function evsCh(c){var L=(X.EV||[]).filter(function(e){if(e.k==='free'||e.k==='pc')return false;var x=e.x||{};
  return x.ch===c.id||(c.id==='alpes'&&x.ch===1)||(c.n&&String(e.t||'').indexOf(c.n)>-1)});
 return L.sort(function(a,b){return (a.d+a.s)<(b.d+b.s)?-1:1})}
/* 24/11 (Cyril : « la gestion des employés sur le chantier ») : qui de l'équipe vient, jour par jour ; toucher un jour = cocher qui vient ;
   « Prévenir l'équipe » (SMS / Espace de chacun, « ✓ vu ») ; mêmes données que Planning › Équipe (window.PCEQ, equipe.js). */
function eqcOn(c){return !!(window.PCEQ&&equipeOn()&&c.st!=='done')}
function eqcCard(c){if(!eqcOn(c))return '';var Q=PCEQ,J=Q.jours(c.id);if(!J.length)return '';var nm=0;
 var rows=J.map(function(k){var L=Q.qui(c.id,k),b=Q.besoin(c.id,k),m=Math.max(0,b-L.length),x=new Date(k+'T12:00:00');if(m)nm++;
  return '<button type="button" class="cheq-j'+(m?' manque':'')+'" data-eqj="'+k+'"><span class="ch-agd"><small>'+JC[x.getDay()]+'</small><b>'+x.getDate()+'</b><small>'+MC[x.getMonth()]+'</small></span>'+
   '<span class="tx"><b>'+(L.length?L.map(function(p){return esc(p.n)}).join(', '):'Personne de prévu')+'</b><small>'+(m?'Il manque '+m+' personne'+(m>1?'s':''):L.length+' sur '+b+' prévu'+(b>1?'s':''))+'</small>'+
   L.map(function(p){var t=Q.taches(k,p.n);return '<span class="cheq-tt"><em>'+esc(p.n)+'</em> '+(t.length?esc(t.join(', ').toLowerCase()):'<i>tâche à donner</i>')+'</span>'}).join('')+'</span>'+
   '<span class="cheq-av">'+L.map(function(p){return '<i>'+(window.PCEQ&&PCEQ.ini?PCEQ.ini(p.n):esc(p.n.charAt(0)))+'</i>'}).join('')+'</span><span class="ch-vb">Changer</span></button>'}).join('');
 var P=Q.prevenu(c.id),bas;
 if(P&&!P.change)bas='<div class="cheq-vu">'+P.qui.map(function(n){var v=P.vu.indexOf(n)>-1;return '<span class="'+(v?'cheq-v':'')+'">'+esc(n)+(v?' · a vu':' · pas encore vu')+'</span>'}).join('')+'</div><button type="button" class="cp-lien" id="cheq-prev">Renvoyer à l\'équipe</button>';
 else bas='<button type="button" class="btn go cf-go" id="cheq-prev" style="width:100%;margin-top:12px"><span class="lab"><span>'+(P?'Prévenir l\'équipe des changements':'Prévenir l\'équipe')+'</span></span></button>';
 return '<div class="card cheq" id="ch-equipe"><div class="cp-af-h"><b>Votre équipe sur ce chantier</b>'+(nm?'<span class="ch-etat pb2">Il manque du monde</span>':'<span class="ch-etat ok">Complet ✓</span>')+'</div>'+
  '<div class="cheq-l">'+rows+'</div>'+bas+'</div>'}
function eqcJour(c,k){var Q=PCEQ;
 function sous(){var n=Q.qui(c.id,k).length,b=Q.besoin(c.id,k);return n+' sur '+b+' prévu'+(b>1?'s':'')}
 function corps(){var b=Q.besoin(c.id,k);
  return '<div class="cheq-bes"><span>Il faut</span><button type="button" data-bes="-1" aria-label="Une personne de moins">−</button><b>'+b+'</b><button type="button" data-bes="1" aria-label="Une personne de plus">+</button><span>personne'+(b>1?'s':'')+'</span></div>'+
   '<p class="hint" style="margin:0 0 10px">Touchez une personne pour la mettre sur ce chantier, ou l\'enlever. Puis touchez ce qu\'elle fait ce jour-là.</p><div class="eq-choix">'+Q.EQ.map(function(p){var v=Q.get(k,p.n),ici=v===c.id,ail=v&&!ici;
   var T=Q.taches(k,p.n),O=(c.ouv||[]).map(function(o){return o[0]});T.forEach(function(t){if(O.indexOf(t)<0)O.push(t)});
   var hT=ici&&O.length?'<div class="cheq-ta"><small>Ce qu\'il fait :</small>'+O.map(function(t){var on=T.indexOf(t)>-1;return '<button type="button" class="cheq-tc'+(on?' on':'')+'" data-ta="'+esc(t)+'" data-tp="'+esc(p.n)+'" aria-pressed="'+on+'">'+esc(t)+'</button>'}).join('')+'</div>':'';
   return '<div class="cheq-pw'+(ici?' on':'')+'"><button type="button" class="eq-o'+(ici?' on':'')+'" data-pp="'+esc(p.n)+'"><span class="eq-av"><i>'+(window.PCEQ&&PCEQ.ini?PCEQ.ini(p.n):esc(p.n.charAt(0)))+'</i></span><span class="tx"><b>'+esc(p.n)+'</b><small>'+(ici?'Sur ce chantier':ail?(v==='bureau'||v==='repos'?esc(Q.nomCase(v)):'Déjà prévu : '+esc(Q.nomCase(v)))+' · il viendra ici à la place':esc(p.r)+' · libre')+'</small></span><span class="eq-ck">'+(ici?'✓':'+')+'</span></button>'+hT+'</div>'}).join('')+'</div>'}
 X.xopen(Q.jourLong(k).replace(/^./,function(x){return x.toUpperCase()}),c.n+' · '+sous(),corps(),'<button class="btn go" id="eq-ok" style="width:100%">C\'est bon</button>',lie);
 function lie(){$$('#x-in [data-pp]').forEach(function(b){b.onclick=function(){var n=b.dataset.pp;Q.set(k,n,Q.get(k,n)===c.id?'':c.id);maj()}});
  $$('#x-in [data-ta]').forEach(function(b){b.onclick=function(){Q.togTache(k,b.dataset.tp,b.dataset.ta);maj()}});
  $$('#x-in [data-bes]').forEach(function(b){b.onclick=function(){Q.setBesoin(c.id,k,Q.besoin(c.id,k)+(+b.dataset.bes));maj()}});
  var ok=$('#eq-ok');if(ok)ok.onclick=function(){X.xclose();recharger('agenda','#ch-equipe')}}
 function maj(){$('#x-in').innerHTML=corps();$('#x-s').textContent=c.n+' · '+sous();lie()}}
function eqcPrev(c){var Q=PCEQ,J=Q.jours(c.id),par={};J.forEach(function(k){Q.qui(c.id,k).forEach(function(p){var t=Q.taches(k,p.n);(par[p.n]=par[p.n]||[]).push(Q.jourCourt(k)+(t.length?' : '+esc(t.join(', ').toLowerCase()):''))})});
 var N=Object.keys(par);if(!N.length){X.toast('Personne à prévenir','Mettez d\'abord quelqu\'un sur un jour du chantier.');return}
 var h='<p class="hint" style="margin:0 0 10px">Chacun reçoit ses jours, ce qu\'il a à faire et l\'adresse du chantier'+(c.v?' ('+esc(c.v)+')':'')+', par SMS et dans son Espace.</p><div class="cp-af-l">'+N.map(function(n){
  return '<div class="cp-rel"><span class="cheq-av"><i>'+(window.PCEQ&&PCEQ.ini?PCEQ.ini(n):esc(n.charAt(0)))+'</i></span><span class="tx"><b>'+esc(n)+'</b><small>'+par[n].join('<br>')+'</small></span></div>'}).join('')+'</div>';
 X.xopen('Prévenir l\'équipe',c.n,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="cheq-ok">Envoyer</button>',function(){
  var ok=$('#cheq-ok');if(ok)ok.addEventListener('click',function(){Q.prevenir(c.id);X.xclose();recharger('agenda','#ch-equipe');agPrevTous(c,N.map(function(n){return {kind:'sal',n:n,jours:J.filter(function(k){return Q.qui(c.id,k).some(function(p){return p.n===n})})}}))})})}
/* 10/12 : plusieurs personnes d'un coup, pour de vrai (notification, e-mail/SMS auto) ; ceux qui restent = message déjà écrit à envoyer soi-même */
function agPrevTous(c,P){var A=window.PCACCES,R=window.PCROLE;
 if(!(A&&A.reel&&A.reel()&&R&&R.api)){P.forEach(function(p){agPrvMarque(c,p)});X.toast('Équipe prévenue',P.length+(P.length>1?' personnes voient leurs':' personne voit ses')+' jours dans son Espace');return}
 R.api('/espace/prevenir',{ch:c.id,chn:c.n,personnes:P}).then(function(x){var L=(x&&x.ok&&x.personnes)||[],ok=0,reste=[];
  L.forEach(function(q,i){var p=P[i];if(!p)return;if(/^(notif|sms|mail|mail\+sms)$/.test(q.etat)){agPrvMarque(c,p);ok++}else reste.push([p,q])});
  if(ok)X.toast(ok+(ok>1?' personnes prévenues':' personne prévenue'),reste.length?'Il en reste '+reste.length+' à prévenir vous-même':'Par notification, e-mail ou SMS');
  if(!reste.length)return;
  var T=reste.map(function(r,i){var e=r[1].etat;return '<button type="button" class="rs-t rs-b" data-apt="'+i+'"><span class="rs-i">'+IC.equipe+'</span><b>'+esc(r[0].n)+'</b><small>'+(e==='a-envoyer'?'Message déjà écrit':e==='sans-acces'?'Lui envoyer son lien':'Pas de numéro dans sa fiche')+'</small></button>'});
  X.xopen('À prévenir vous-même',c.n,agGrilleT(T),'<button class="btn" data-xclose style="width:100%">Plus tard</button>',function(){
   $$('#x-in [data-apt]').forEach(function(b){b.onclick=function(){var r=reste[+b.dataset.apt],p=r[0],q=r[1];
    if(q.etat==='a-envoyer')envoiFen('Prévenir '+p.n,c.n,{tel:q.tel,mail:q.mail},c.n,q.texte||'',function(){agPrvMarque(c,p)},1);
    else{X.xclose();agPrevenir(c,p)}}})})},
  function(){X.toast('Pas de réseau','Réessayez quand vous aurez du réseau.')})}
function agenda(c){if(rfOn())return agendaV(c);var T=X.iso?X.iso(X.TODAY||new Date()):'',L=evsCh(c),av=L.filter(function(e){return e.d>=T}),pa=L.filter(function(e){return e.d<T});
 function ligne(e){var d=new Date(e.d+'T12:00:00'),col=(window.PCCOUL&&PCCOUL.ev(e))||'var(--k-'+e.k+')',jour=e.x&&e.x.jour;
  return '<button type="button" class="cf-li ch-ag" data-agd="'+e.d+'" style="--c:'+col+'"><span class="ch-agd"><small>'+JC[d.getDay()]+'</small><b>'+d.getDate()+'</b><small>'+MC[d.getMonth()]+'</small></span>'+
   '<span class="tx"><b>'+esc(e.t)+'</b><small>'+(jour?'Toute la journée':e.s.replace(':','h')+' – '+e.e.replace(':','h'))+(e.w?' · '+esc(e.w):'')+'</small></span><span class="pill">'+(TYC[e.k]||'')+'</span></button>'}
 var h=eqcCard(c)+(window.PCLISTE?PCLISTE.html(c.id):'')+'<div class="card" id="ch-agenda"><div class="row" style="margin-bottom:8px"><b>À venir</b><span style="font-size:12px;color:var(--muted)">'+(av.length?av.length+' dans le planning':'rien de prévu')+'</span></div>'+
  (av.length?'<div class="lst cf-l" style="padding:0!important">'+av.map(ligne).join('')+'</div>':'<p class="hint" style="margin:4px 0 0">Aucun jour ni rendez-vous prévu pour ce chantier.</p>')+
  (c.st!=='done'?'<button type="button" class="btn go cf-go" id="ch-agadd" style="width:100%;margin-top:12px"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Ajouter au planning</span></span></button>':'')+
  '<button type="button" class="btn" id="ch-agvoir" style="width:100%;margin-top:10px">Voir dans le planning</button></div>';
 h+=sousTraitants(c,av);
 if(pa.length)h+='<div class="card"><details><summary style="cursor:pointer;font-weight:700">Déjà passés ('+pa.length+')</summary><div class="lst cf-l" style="padding:0!important;margin-top:8px">'+pa.slice().reverse().map(ligne).join('')+'</div></details></div>';
 return h}
/* 7/12 Cyril « le planning du chantier est trop compliqué » puis « savoir la semaine d'un regard, ajouter des jours quand on veut d'ici,
   d'un clic ajouter un sous-traitant ou un salarié, rentrer les dates directement dans le chantier ».
   Une page sans défilement : le bloc noir = les dates du chantier (touchez pour les changer) ; dessous la semaine, lundi → vendredi,
   un jour libre en pointillés s'ajoute d'un appui ; en bas, + Salarié, + Sous-traitant, Liste (et Prévenir s'il y a une équipe). */
var JS7=['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'],AGW={};
function agSolo(){if(/[?&]chsolo=1/.test(location.search))return true;try{if(localStorage.getItem('pc-chag-solo')==='1')return true}catch(_){}return !(window.PCEQ&&equipeOn()&&PCEQ.EQ&&PCEQ.EQ.length)}
function agIso(d){return X.iso(d)}
function agLun(k){var d=new Date(k+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return agIso(d)}
function agPlus(k,n){var d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return agIso(d)}
function agH(x){return String(x||'').replace(/^0/,'').replace(':00',' h').replace(':','h')}
function agEstCh(e){return /^(run|plan|done)$/.test(e.k)}
function agJourCh(c,k){return evsCh(c).filter(function(e){return e.d===k})}
function agBornes(c){var L=evsCh(c).filter(agEstCh).map(function(e){return e.d}).sort();return L.length?[L[0],L[L.length-1],L.filter(function(d,i){return L.indexOf(d)===i})]:null}
/* 7/12 Cyril : « de partout le numéro de la semaine » (semaine ISO, comme les calendriers en France) */
var agSemNo=function(x){var y=new Date(Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())),n=y.getUTCDay()||7;y.setUTCDate(y.getUTCDate()+4-n);var a=new Date(Date.UTC(y.getUTCFullYear(),0,1));return Math.ceil(((y-a)/864e5+1)/7)};
function agSemTxt(w){return 'semaine '+agSemNo(new Date(w+'T12:00:00'))}
function agMoisC(k){var d=new Date(k+'T12:00:00');return d.getDate()+' '+MC[d.getMonth()].replace('.','')}
function agSemaine(c){if(AGW[c.id])return AGW[c.id];var T=agIso(X.TODAY||new Date()),B=agBornes(c),k=T;if(B&&B[0]>T)k=B[0];return agLun(k)}
/* 7/12 13h52 Cyril : sous-traitant = icône de son métier + initiales ; chacun confirme sa présence dans son Espace (ou dit « pas là » tel jour) */
function agIniSt(n){return String(n||'?').replace(/\b(du|de|des|la|le|les|et|d'|l')\b/gi,' ').split(/[\s\-']+/).filter(Boolean).slice(0,2).map(function(m){return m.charAt(0).toUpperCase()}).join('')}
function agStCh(t,petit){return '<i class="st'+(petit?'':' gd')+'">'+metSvg(t.ic||metDe(t.m))+'<em>'+esc(agIniSt(t.n))+'</em></i>'}
/* présence : part.pres[qui][jour] = 'ok' (je serai là) | 'non' (pas là) ; qui = 'sal:Kevin', l'id du sous-traitant, 'cli' */
function agPres(c,qui,k){var P=(c.part||{}).pres||{};return (P[qui]||{})[k]||''}
function agBadge(s){return s==='ok'?'<b class="chag-bk ok"></b>':s==='non'?'<b class="chag-bk non"></b>':''}
function agQui(c,w){var R=[],D=[0,1,2,3,4,5].map(function(i){return agPlus(w,i)});
 if(window.PCEQ&&equipeOn()&&PCEQ.EQ)PCEQ.EQ.forEach(function(p){var j=D.filter(function(k){return PCEQ.get(k,p.n)===c.id});if(j.length)R.push({n:p.n,ini:PCEQ.ini(p.n),j:j,sal:1,qui:'sal:'+p.n})});
 var S={};evsCh(c).forEach(function(e){if(e.k==='st'&&e.x&&e.x.st&&D.indexOf(e.d)>-1){(S[e.x.st]=S[e.x.st]||[]).push(e.d)}});
 Object.keys(S).forEach(function(id){var t=window.PCPLAN&&PCPLAN.st.de(id);if(t)R.push({n:t.n,t:t,j:S[id],st:id,qui:id})});
 R.forEach(function(p){var ok=p.j.filter(function(k){return agPres(c,p.qui,k)==='ok'}).length,non=p.j.filter(function(k){return agPres(c,p.qui,k)==='non'}).length;p.etat=non?'non':ok&&ok===p.j.length?'ok':'';p.non=non});return R}
/* 7/12 21h Cyril « oui ajoute le » : « Pas prévenu » sur les ronds ; c.prv[qui] = les jours dont on l'a prévenu (notification, e-mail, SMS, ou message envoyé par l'artisan) */
function agPrvOk(c,p){if(p.etat)return true;var T=agIso(X.TODAY||new Date()),J=p.j.filter(function(k){return k>=T});if(!J.length)return true;var L=(c.prv||{})[p.qui]||[];return J.every(function(k){return L.indexOf(k)>-1})}
function agPrvMarque(c,p){var q=p.kind==='sal'?'sal:'+p.n:(p.eid||'');if(!q)return;var T=agIso(X.TODAY||new Date());c.prv=c.prv||{};var L=(c.prv[q]||[]).concat(p.jours||[]).filter(function(k,i,a){return k>=T&&a.indexOf(k)===i});c.prv[q]=L;saveCH();if(cur===c.id&&ong==='agenda')recharger('agenda')}
function agPasPrev(){var mb=moiMembre();if(mb&&mb.col!=='dir')return [];var R=[];
 Object.keys(CH).forEach(function(id){var c=CH[id];if(!c||c.st==='done')return;var N={};
  try{agQui(c,agSemaine(c)).forEach(function(p){if(!agPrvOk(c,p))N[p.st?p.n:String(p.n).split(' ')[0]]=1})}catch(_){}
  var n=Object.keys(N);if(n.length)R.push({id:id,n:c.n,qui:n})});return R}
function agPer(a,b){if(a===b)return agMoisC(a);var x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return x.getMonth()===y.getMonth()?x.getDate()+' → '+agMoisC(b):agMoisC(a)+' → '+agMoisC(b)}
var AGOK='<i class="chag-ok"></i>';
function agendaV(c){var eq=!agSolo()&&eqcOn(c),T=agIso(X.TODAY||new Date()),fini=c.st==='done',B=agBornes(c),w=agSemaine(c),hero,jr='';
 if(B)hero='<div class="chag-hero" hidden data-k="Dates du chantier" data-n="'+agPer(B[0],B[1])+'" data-s="'+B[2].length+' jour'+(B[2].length>1?'s':'')+' de chantier"></div>';
 else hero='<div class="chag-hero" hidden data-k="Dates du chantier" data-n="À fixer" data-s="Touchez pour rentrer le début et la fin"></div>';
 for(var i=0;i<5;i++){var k=agPlus(w,i),d=new Date(k+'T12:00:00'),L=agJourCh(c,k),jc=L.some(agEstCh),q=eq&&jc?PCEQ.qui(c.id,k):[];
  var sq=L.filter(function(e){return e.k==='st'&&e.x&&e.x.st}).map(function(e){return PCPLAN.st.de(e.x.st)}).filter(Boolean);
  var abs=q.filter(function(p){return agPres(c,'sal:'+p.n,k)==='non'}).length+sq.filter(function(t){return agPres(c,t.id,k)==='non'}).length;
  var man=eq&&jc?Math.max(0,PCEQ.besoin(c.id,k)-q.length)+abs:abs;
  var ch=q.slice(0,3).map(function(p){return '<i class="'+(agPres(c,'sal:'+p.n,k)==='non'?'abs':'')+'">'+PCEQ.ini(p.n)+'</i>'}).join('')+sq.slice(0,2).map(function(t){var s=agPres(c,t.id,k);return agStCh(t,1).replace('<i class="st','<i class="st'+(s==='non'?' abs':''))}).join('');
  jr+='<button type="button" class="chag-j'+(jc?' on':'')+(k===T?' tod':'')+'" data-agk="'+k+'"'+(fini?' disabled':'')+'><small>'+JS7[d.getDay()]+'</small><b>'+d.getDate()+'</b><span class="chag-js">'+(jc||sq.length?(ch?'<span class="chag-ji">'+ch+'</span>':'')+(man?'<i class="chag-rd"></i>':ch?'':AGOK):'+')+'</span></button>'}
 var Q=agQui(c,w),wf=agPlus(w,4);function np(p){return !fini&&!agPrvOk(c,p)}
 var nav='<div class="chag-nav"><button type="button" class="chag-fl" data-agw="-7" aria-label="Semaine d’avant">‹</button><b>Semaine '+agSemNo(new Date(w+'T12:00:00'))+'</b><small>'+agPer(w,wf)+'</small><button type="button" class="chag-fl" data-agw="7" aria-label="Semaine d’après">›</button></div>';
 var qui='<div class="chag-qh">Qui vient cette semaine</div><div class="chag-q">'+Q.map(function(p,i){return '<button type="button" class="chag-p" data-agq="'+i+'"><span class="chag-pa'+(p.st?' st':'')+(p.etat?' '+p.etat:'')+(np(p)?' np':'')+'">'+(p.st?agStCh(p.t):p.ini)+agBadge(p.etat)+'</span><small>'+esc(p.st?agIniSt(p.n)===''?p.n:String(p.n).split(' ')[0]:String(p.n).split(' ')[0])+'</small><small class="chag-pe'+(np(p)?' np':'')+'">'+(p.etat==='ok'?'Confirmé':p.etat==='non'?'Absent '+p.non+' j':np(p)?'Pas prévenu':'En attente')+'</small></button>'}).join('')+(fini?'':'<button type="button" class="chag-p" id="ch-agplus"><span class="chag-pa plus">+</span><small>Ajouter</small><small class="chag-pe">&nbsp;</small></button>')+'</div>';
 if(window.PCMOIS){var mk=agMois(c),QM=agQuiM(c,mk);hero=hero.replace('data-k="Dates du chantier"','data-k="Dates du chantier" data-mo="1"');return hero+'<button type="button" id="ch-agdates" hidden></button>'+agMoisV(c,mk)+agTuiles(c,QM,fini,np)}
 return hero+'<button type="button" id="ch-agdates" hidden></button>'+agBande(c,w,eq,T,fini)+agTuiles(c,Q,fini,np)}
/* 8/12 18h Cyril « je veux le même que celui qu'on a validé cet après-midi » + « surtout pas de blocs qui s'allongent » :
   le Planning du chantier = le Mois du Planning tel quel (rf.js PCMOIS, seulement ce chantier), l'équipe en petites tuiles carrées dessous */
var AGM={};
function agMois(c){if(AGM[c.id])return AGM[c.id];var w=agSemaine(c);return agPlus(w,3).slice(0,8)+'01'}
function agMoisPlus(k,n){var d=new Date(k+'T12:00:00');d.setDate(1);d.setMonth(d.getMonth()+n);return agIso(d).slice(0,8)+'01'}
function agQuiM(c,mk){var d=new Date(mk+'T12:00:00'),w=agLun(mk),R=[],I={};
 for(var i=0;i<6;i++){var wi=agPlus(w,7*i);if(wi.slice(0,7)>mk.slice(0,7))break;agQui(c,wi).forEach(function(p){if(I[p.qui]){var q=I[p.qui];q.j=q.j.concat(p.j);if(p.etat==='non'){q.etat='non';q.non=(q.non||0)+p.non}else if(q.etat==='ok'&&p.etat!=='ok')q.etat=''}else{I[p.qui]=p;R.push(p)}})}
 return R}
function agMoisV(c,mk){var d=new Date(mk+'T12:00:00'),nm=d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
 var f=function(e){var x=e.x||{};if(e.k==='free'||e.k==='pc')return false;return x.ch===c.id||(c.id==='alpes'&&x.ch===1)||(c.n&&String(e.t||'').indexOf(c.n)>-1)};
 return '<div class="chag-mo" id="chag-mo" data-mois="'+esc(nm.charAt(0).toUpperCase()+nm.slice(1))+'"><button type="button" hidden data-agmo="-1" data-rfpx="agmo-1"></button><button type="button" hidden data-agmo="1" data-rfpx="agmo1"></button>'+PCMOIS.html(mk,f)+'</div>'}
/* 8/12 18h Cyril « le planning dans le bloc noir comme sur l'accueil » : la semaine passe dans le bloc noir (même bande que l'Accueil),
   dessous les personnes de la semaine en tuiles qui remplissent la page. Toucher un jour = l'ajouter ou le retirer (comme avant). */
function agBande(c,w,eq,T,fini){var h='',bt='';
 /* 8/12 Cyril « la même forme que celle qu'on a bloquée » : exactement la bande de l'Accueil (7 jours, aujourd'hui en blanc, points dessous :
    le 1er doré = jour du chantier, gris = une personne de plus, rouge = il manque quelqu'un). Glisser la bande = semaine d'avant / d'après. */
 for(var i=0;i<7;i++){var k=agPlus(w,i),d=new Date(k+'T12:00:00'),we=i>4,L=agJourCh(c,k),jc=L.some(agEstCh),q=eq&&jc?PCEQ.qui(c.id,k):[];
  var sq=L.filter(function(e){return e.k==='st'&&e.x&&e.x.st}).map(function(e){return PCPLAN.st.de(e.x.st)}).filter(Boolean);
  var abs=q.filter(function(p){return agPres(c,'sal:'+p.n,k)==='non'}).length+sq.filter(function(t){return agPres(c,t.id,k)==='non'}).length;
  var man=eq&&jc?Math.max(0,PCEQ.besoin(c.id,k)-q.length)+abs:abs,pts='';
  if(jc){pts='<i class="rf-c"></i>';for(var j=1;j<Math.min(3,q.length+sq.length);j++)pts+='<i></i>'}if(man)pts=pts.replace(/<i><\/i>$/,'')+'<i class="rf-rd"></i>';
  var tap=!fini&&!we;
  h+='<div class="rfd'+(k===T?' rf-tod':'')+'"'+(tap?' data-rfg="px:agt'+k+'" role="button" data-pk':'')+' aria-label="'+JS7[d.getDay()]+' '+d.getDate()+(jc?' : jour de chantier':'')+'"><div class="rf-l"><span class="rf-j">'+JS7[d.getDay()].slice(0,1)+'</span><b>'+d.getDate()+'</b></div><span class="rf-pts">'+pts+'</span></div>';
  if(tap)bt+='<button type="button" hidden data-agt="'+k+'" data-rfpx="agt'+k+'"></button>'}
 return '<div class="chag-band" hidden data-sem="Semaine '+agSemNo(new Date(w+'T12:00:00'))+'"><div class="rfwk rf-agw">'+h+'</div></div>'+bt+
  '<button type="button" hidden data-agw="-7" data-rfpx="agw-7"></button><button type="button" hidden data-agw="7" data-rfpx="agw7"></button>'}
function agTuiles(c,Q,fini,np){if(window.PCMOIS&&$('#chx')){var plus=Q.length>3?Q.length-2:0,QQ=plus?Q.slice(0,2):Q;
  var t=QQ.map(function(p,i){var et=p.etat==='ok'?'Confirmé':p.etat==='non'?'Absent '+p.non+' j':np(p)?'Pas prévenu':'En attente';
   return '<button type="button" class="ch-st chag-t" data-agq="'+i+'"><span class="ch-sti chag-pa'+(p.st?' st':'')+(p.etat?' '+p.etat:'')+(np(p)?' np':'')+'">'+(p.st?agStCh(p.t):p.ini)+agBadge(p.etat)+'</span><b>'+esc(p.st?p.n:String(p.n).split(' ')[0])+'</b><small class="'+(np(p)?'chag-np':'')+'">'+et+'</small></button>'});
  if(plus)t.push('<button type="button" class="ch-st chag-t" data-agtous><span class="ch-sti">+'+plus+'</span><b>Les autres</b><small>'+plus+' personnes</small></button>');
  if(!Q.length)t.push('<div class="ch-st chag-t iv-nb"><span class="ch-sti">'+IC.plus+'</span><b>Personne</b><small>ce mois-ci</small></div>');
  if(!fini)t.push('<button type="button" class="ch-st chag-t rf-dk" id="ch-agplus"><span class="ch-sti">'+IC.plus+'</span><b>Ajouter</b><small>quelqu’un</small></button>');
  return '<div class="ch-stg chag2 chag-eq" id="chag2">'+t.join('')+'</div>'}
var t=Q.map(function(p,i){var et=p.etat==='ok'?'Confirmé':p.etat==='non'?'Absent '+p.non+' j':np(p)?'Pas prévenu':'En attente';
  return '<button type="button" class="ch-st chag-t" data-agq="'+i+'"><span class="ch-sti chag-pa'+(p.st?' st':'')+(p.etat?' '+p.etat:'')+(np(p)?' np':'')+'">'+(p.st?agStCh(p.t):p.ini)+agBadge(p.etat)+'</span><b>'+esc(p.st?p.n:String(p.n).split(' ')[0])+'</b><small class="'+(np(p)?'chag-np':'')+'">'+et+'</small></button>'});
 if(!Q.length)t.push('<div class="ch-st chag-t iv-nb"><span class="ch-sti">'+IC.plus+'</span><b>Personne</b><small>cette semaine</small></div>');
 if(!fini)t.push('<button type="button" class="ch-st chag-t rf-dk" id="ch-agplus"><span class="ch-sti">'+IC.plus+'</span><b>Ajouter</b><small>quelqu’un cette semaine</small></button>');
 return '<div class="ch-stg chag2 n'+t.length+'" id="chag2">'+t.join('')+'</div>'}
/* petit écran : les rangées se serrent */
function agCaler(){}
/* les dates du chantier : début et fin, les jours de semaine entre les deux vont dans le planning */
function agDates(c,keep){var B=agBornes(c),T=agIso(X.TODAY||new Date()),d1=B?B[0]:T,d2=B?B[1]:agPlus(T,4);
 if(rfOn())return agDates2(c,keep,d1,d2);
 X.xopen('Dates du chantier',c.n,'<p class="hint" style="margin:0 0 12px">Du lundi au vendredi entre ces deux dates. Vous pourrez ensuite ajouter ou retirer un jour d’un appui sur la semaine.</p>'+
  '<label class="chag-fd"><span>Début</span><input type="date" id="agd1" value="'+d1+'"></label><label class="chag-fd"><span>Fin</span><input type="date" id="agd2" value="'+d2+'"></label>',
  '<button class="btn" '+(keep?'id="agd-rv"':'data-xclose')+'>Annuler</button><button class="btn go" id="agd-ok">Enregistrer</button>',function(){var rv=$('#agd-rv');if(rv)rv.onclick=function(){X.xretour()};
  $('#agd-ok').addEventListener('click',function(){var a=$('#agd1').value,b=$('#agd2').value;if(!a)return;if(!b||b<a)b=a;
   var deja=agBornes(c),have=deja?deja[2]:[],n=0,dd;for(dd=a;dd<=b&&n<80;dd=agPlus(dd,1)){var wd=new Date(dd+'T12:00:00').getDay();if(wd&&wd!==6&&have.indexOf(dd)<0){PCPLAN.chantier(c,dd,dd);n++}}
   var ret=agRetirer(c,function(k){return k<a||k>b});X.xclose();AGW[c.id]=agLun(a);recharger('agenda');
   X.toast('Dates enregistrées',agMoisC(a)+' → '+agMoisC(b)+(n?' · '+n+' jour'+(n>1?'s':'')+' ajouté'+(n>1?'s':''):'')+(ret?' · '+ret+' retiré'+(ret>1?'s':''):''))})},keep)}
/* 8/12 Cyril « toutes les fenêtres en tuiles » : Dates du chantier = 2 grandes tuiles (toucher = le calendrier du téléphone) + le nombre de jours */
function agOuv(a,b){var n=0;for(var d=a;d<=b&&n<400;d=agPlus(d,1)){var w=new Date(d+'T12:00:00').getDay();if(w&&w!==6)n++}return n}
function agDates2(c,keep,d1,d2){var JL=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],F={a:d1,b:d2};
 if(window.PCMOIS)return agDates3(c,keep,d1,d2);
 var lib=function(k){var d=new Date(k+'T12:00:00');return JL[d.getDay()]+' '+agMoisC(k)};
 X.xopen('Dates du chantier',c.n,'<div class="rs-q iv-p ag-d2">'+
  '<label class="rs-t rs-b"><span class="rs-i">'+IC.agenda+'</span><span class="iv-mid" id="agd1m"></span><b id="agd1b"></b><small>Début</small><input type="date" id="agd1" value="'+d1+'" aria-label="Début"></label>'+
  '<label class="rs-t rs-b"><span class="rs-i">'+IC.agenda+'</span><span class="iv-mid" id="agd2m"></span><b id="agd2b"></b><small>Fin</small><input type="date" id="agd2" value="'+d2+'" aria-label="Fin"></label>'+
  '<div class="rs-t rs-b iv-nb on"><span class="rs-i">'+IC.chantier+'</span><span class="iv-mid iv-sem" id="agdm"></span><b id="agdn"></b><small>du lundi au vendredi</small><span class="iv-d"><q>Ensuite, un appui sur la semaine ajoute ou retire un jour.</q></span></div></div>',
  '<button class="btn" '+(keep?'id="agd-rv"':'data-xclose')+'>Annuler</button><button class="btn go" id="agd-ok">Enregistrer</button>',function(){var rv=$('#agd-rv');if(rv)rv.onclick=function(){X.xretour()};
  var i1=$('#agd1'),i2=$('#agd2');function vue(){F.a=i1.value||F.a;F.b=i2.value||F.b;if(F.b<F.a){F.b=F.a;i2.value=F.a}var JLL=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],ML=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
   /* 8/12 Cyril « blocs allongés » : la vraie info au milieu de la tuile (page de calendrier, jours travaillés), montrée quand la tuile est haute */
   [[F.a,'#agd1'],[F.b,'#agd2']].forEach(function(x){var d=new Date(x[0]+'T12:00:00');$(x[1]+'m').innerHTML='<i>'+d.getDate()+'</i><em>'+ML[d.getMonth()]+'</em>';$(x[1]+'b').textContent=lib(x[0])});
   var J=[],dd;for(dd=F.a;dd<=F.b&&J.length<40;dd=agPlus(dd,1)){var w=new Date(dd+'T12:00:00').getDay();if(w&&w!==6)J.push(dd)}
   $('#agdm').innerHTML=J.slice(0,15).map(function(k){var d=new Date(k+'T12:00:00');return '<span><small>'+JL[d.getDay()].charAt(0).toUpperCase()+'</small>'+d.getDate()+'</span>'}).join('')+(J.length>15?'<span class="pl">+'+(J.length-15)+'</span>':'');
   var n=J.length;$('#agdn').textContent=n+' jour'+(n>1?'s':'')+' de travail'}
  i1.addEventListener('change',vue);i2.addEventListener('change',vue);i1.addEventListener('input',vue);i2.addEventListener('input',vue);vue();
  $('#agd-ok').addEventListener('click',function(){var a=F.a,b=F.b;if(!a)return;if(!b||b<a)b=a;
   var deja=agBornes(c),have=deja?deja[2]:[],n=0,dd;for(dd=a;dd<=b&&n<80;dd=agPlus(dd,1)){var wd=new Date(dd+'T12:00:00').getDay();if(wd&&wd!==6&&have.indexOf(dd)<0){PCPLAN.chantier(c,dd,dd);n++}}
   var ret=agRetirer(c,function(k){return k<a||k>b});X.xclose();AGW[c.id]=agLun(a);recharger('agenda');
   X.toast('Dates enregistrées',agMoisC(a)+' → '+agMoisC(b)+(n?' · '+n+' jour'+(n>1?'s':'')+' ajouté'+(n>1?'s':''):'')+(ret?' · '+ret+' retiré'+(ret>1?'s':''):''))})},keep)}
/* 8/12 Cyril « un seul calendrier partout » : Dates du chantier = Début / Fin / jours en 3 petites tuiles, et le Mois validé dessous
   (le contour montre les jours qui seront au planning). Sur le calendrier : 1er appui = début, 2e appui = fin. */
function agDates3(c,keep,d1,d2){var JL=['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'],F={a:d1,b:d2},mk=d1.slice(0,8)+'01',sui='a';
 var lib=function(k){var d=new Date(k+'T12:00:00');return JL[d.getDay()]+' '+agMoisC(k)};
 function J(){var L=[],dd;for(dd=F.a;dd<=F.b&&L.length<80;dd=agPlus(dd,1)){var w=new Date(dd+'T12:00:00').getDay();if(w&&w!==6)L.push(dd)}return L}
 function tuiles(){var n=J().length,d=function(k){return JL[new Date(k+'T12:00:00').getDay()]+' '+agMoisC(k)};return '<div class="ag-d3">'+
  '<label class="ag-dp'+(sui==='a'?' ag-sui':'')+'"><small>Début · '+JL[new Date(F.a+'T12:00:00').getDay()]+'</small><b>'+agMoisC(F.a)+'</b><input type="date" id="agd1" value="'+F.a+'" aria-label="Début"></label>'+
  '<label class="ag-dp'+(sui==='b'?' ag-sui':'')+'"><small>Fin · '+JL[new Date(F.b+'T12:00:00').getDay()]+'</small><b>'+agMoisC(F.b)+'</b><input type="date" id="agd2" value="'+F.b+'" aria-label="Fin"></label>'+
  '<div class="ag-dp ag-dn"><small>Lun → ven</small><b>'+n+' jour'+(n>1?'s':'')+'</b></div></div>'}
 function corps(){return tuiles()+agCalH(mk,[{id:'c',n:c.n,v:c.v,jours:J()}],null,null,sui==='a'?'Touchez le premier jour sur le calendrier.':'Touchez maintenant le dernier jour.')}
 function maj(){var z=$('#x-in');if(!z)return;z.innerHTML=corps();lie()}
 function lie(){var i1=$('#agd1'),i2=$('#agd2');
  function ch(){F.a=i1.value||F.a;F.b=i2.value||F.b;if(F.b<F.a)F.b=F.a;mk=F.a.slice(0,8)+'01';maj()}
  i1.addEventListener('change',ch);i2.addEventListener('change',ch);
  agCalLie(function(m){mk=agMoisPlus(mk,m);maj()},function(k){if(sui==='a'){F.a=k;if(F.b<k)F.b=k;sui='b'}else{if(k<F.a){F.a=k}else F.b=k;sui='a'}maj()})}
 X.xopen('Dates du chantier',c.n,corps(),'<button class="btn" '+(keep?'id="agd-rv"':'data-xclose')+'>Annuler</button><button class="btn go" id="agd-ok">Enregistrer</button>',function(){var rv=$('#agd-rv');if(rv)rv.onclick=function(){X.xretour()};lie();
  $('#agd-ok').addEventListener('click',function(){var a=F.a,b=F.b;if(!a)return;if(!b||b<a)b=a;
   var deja=agBornes(c),have=deja?deja[2]:[],n=0,dd;for(dd=a;dd<=b&&n<80;dd=agPlus(dd,1)){var wd=new Date(dd+'T12:00:00').getDay();if(wd&&wd!==6&&have.indexOf(dd)<0){PCPLAN.chantier(c,dd,dd);n++}}
   var ret=agRetirer(c,function(k){return k<a||k>b});X.xclose();AGW[c.id]=agLun(a);AGM[c.id]=a.slice(0,8)+'01';recharger('agenda');
   X.toast('Dates enregistrées',agMoisC(a)+' → '+agMoisC(b)+(n?' · '+n+' jour'+(n>1?'s':'')+' ajouté'+(n>1?'s':''):'')+(ret?' · '+ret+' retiré'+(ret>1?'s':''):''))})},keep)}
/* 8/12 Rappel de situation en tuiles : Quand / Pour quels chantiers / Ce chantier ; chaque choix dans sa fenêtre, puis retour ici */
function sitReglages2(c){var R=sitReg(),q=SITR.filter(function(x){return x[0]===R.ry})[0]||SITR[0],w=SITS.filter(function(x){return x[0]===R.se})[0]||SITS[0];
 X.xopen('Rappel de situation',c.n,'<div class="rs-q iv-p">'+
  '<button type="button" class="rs-t rs-b" id="sit-q"><span class="rs-i">'+IC.agenda+'</span><b>'+esc(q[1])+'</b><small>Quand vous le rappeler</small><span class="iv-d"><q>Le rappel arrive dans « À faire » du chantier.</q></span></button>'+
  '<button type="button" class="rs-t rs-b" id="sit-w"><span class="rs-i">'+IC.chantier+'</span><b>'+esc(w[1])+'</b><small>Pour quels chantiers</small><span class="iv-d"><q>Vaut pour tous vos chantiers.</q></span></button>'+
  '<button type="button" class="rs-t rs-b'+(c.sitOff?' on':'')+'" id="sit-off"><span class="rs-i">'+(c.sitOff?IC.coche||IC.fact:IC.fact)+'</span><b>'+(c.sitOff?'Pas de rappel ici':'Rappel ici')+'</b><small>'+(c.sitOff?'touchez pour le remettre':'touchez pour l\'arrêter sur ce chantier')+'</small><span class="iv-d"><q>La pré-facture reprend l\'avancement ; vous vérifiez avant tout envoi.</q></span></button></div>',
  '<button class="btn go" data-xclose>C\'est bon</button>',function(){
  var maj=function(k,v){var r=sitReg();r[k]=v;X.lsSet('pc-sit-reg',r);recharger(ong)};
  function choix(t,L,k,cur){X.xopen(t,c.n,'<div class="rs-q iv-p">'+L.map(function(x){return '<button type="button" class="rs-t rs-b'+(x[0]===cur?' on':'')+'" data-sc="'+x[0]+'"><span class="rs-i">'+(k==='ry'?IC.agenda:IC.chantier)+'</span><b>'+esc(x[1])+'</b><small>'+(x[0]===cur?'choisi':'')+'</small></button>'}).join('')+'</div>',
   '<button class="btn" data-xclose>Retour</button>',function(){$$('#xsheet [data-sc]').forEach(function(b){b.addEventListener('click',function(){maj(k,b.dataset.sc);X.xretour();setTimeout(vue,60)})})},true)}
  $('#sit-q').addEventListener('click',function(){choix('Quand vous le rappeler',SITR,'ry',R.ry)});
  $('#sit-w').addEventListener('click',function(){choix('Pour quels chantiers',SITS,'se',R.se)});
  function vue(){var r=sitReg(),q1=SITR.filter(function(x){return x[0]===r.ry})[0]||SITR[0],w1=SITS.filter(function(x){return x[0]===r.se})[0]||SITS[0];R=r;
   var a=$('#sit-q b'),b=$('#sit-w b'),o=$('#sit-off');if(a)a.textContent=q1[1];if(b)b.textContent=w1[1];
   if(o){o.classList.toggle('on',!!c.sitOff);o.querySelector('b').textContent=c.sitOff?'Pas de rappel ici':'Rappel ici';o.querySelector('small').textContent=c.sitOff?'touchez pour le remettre':'touchez pour l\'arrêter sur ce chantier'}}
  $('#sit-off').addEventListener('click',function(){c.sitOff=!c.sitOff;saveCH();recharger(ong);vue()})},!!document.querySelector('#xsheet.on'))}
/* retirer des jours de chantier (ceux ajoutés depuis l'Espace) */
function agRetirer(c,f){var M=evsCh(c);/* 8/12 : mêmes jours que ceux qu'on affiche (avant, un jour du chantier noté autrement restait) */return PCPLAN.retire(function(e){return agEstCh(e)&&f(e.d)&&M.indexOf(e)>-1})}
/* 8/12 Cyril : « dans le planning il faudrait pouvoir supprimer en deux clics un chantier complet, ou le déplacer, ou choisir les jours qu'on supprime. Extrêmement facilement. »
   Depuis le Planning (Jour, Semaine, Mois) : toucher le chantier = cette fenêtre, trois choix. Rien n'est retiré sans que l'artisan ait vérifié (règle 7/12). */
var GSV=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'};
var GIC={dep:GSV('<path d="M4 12h15M14 7l5 5-5 5"/>'),jr:GSV('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9.5 13.5l5 4M14.5 13.5l-5 4"/>'),tout:GSV('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/>'),vue:GSV('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),go:GSV('<path d="M9 5l7 7-7 7"/>')};
function agJoursCh(c){var L=evsCh(c).filter(function(e){return agEstCh(e)&&e.x&&e.x.ch===c.id}).map(function(e){return e.d}).sort();return L.filter(function(d,i){return L.indexOf(d)===i})}
function agOuvre(k){var w=new Date(k+'T12:00:00').getDay();return w!==0&&w!==6}
/* n jours de semaine plus tard (ou plus tôt si n < 0) : le samedi et le dimanche ne comptent pas */
function agOuvPlus(k,n){var s=n<0?-1:1,r=k;for(var i=0;i<Math.abs(n);i++){r=agPlus(r,s);while(!agOuvre(r))r=agPlus(r,s)}return r}
function agJolis(L){var parM={},ord=[];L.forEach(function(k){var d=new Date(k+'T12:00:00'),m=MC[d.getMonth()].replace('.','');if(!parM[m]){parM[m]=[];ord.push(m)}parM[m].push(d.getDate())});
 return ord.map(function(m){var a=parM[m];return (a.length>1?a.slice(0,-1).join(', ')+' et '+a[a.length-1]:a[0])+' '+m}).join(', ')}
/* après un changement : « jour 3 sur 12 » renuméroté, dates du chantier à jour, tout enregistré */
function agRemet(c){var U=agJoursCh(c),N=U.length;
 (X.EV||[]).forEach(function(e){if(agEstCh(e)&&e.x&&e.x.ch===c.id&&/ · jour \d+ sur \d+/.test(e.w||''))e.w=e.w.replace(/ · jour \d+ sur \d+/,N>1?' · jour '+(U.indexOf(e.d)+1)+' sur '+N:'')});
 if(N){c.d1=U[0];c.d2=U[N-1];c.dates=dt(U[0])+(N>1?' → '+dt(U[N-1]):'')}else{c.d1='';c.d2='';c.dates='dates à fixer'}
 saveCH();if(PCPLAN.garde)PCPLAN.garde();if(cur===c.id&&ong==='agenda')try{recharger('agenda')}catch(_){}}
/* 9/12 Cyril « quand on change les jours dans le planning, ça doit se changer tout seul dans le chantier » :
   après chaque changement du planning, les dates de chaque chantier (début → fin) et « jour N sur M » suivent ses jours.
   Un chantier qui n'a plus aucun jour au planning garde ses dates (rien n'est effacé tout seul). */
/* seulement les chantiers dont les jours viennent de changer (on ne touche pas aux autres) */
var AGSIG=null;function agDatesSuivent(){var ch=false,ev=false,prem=!AGSIG;AGSIG=AGSIG||{};Object.keys(CH).forEach(function(id){var c=CH[id];if(!c)return;var U=agJoursCh(c),N=U.length,sg=U.join(),av=AGSIG[id];AGSIG[id]=sg;if(prem||!av||av===sg||!N)return;
  (X.EV||[]).forEach(function(e){if(agEstCh(e)&&e.x&&e.x.ch===c.id&&/ · jour \d+ sur \d+/.test(e.w||'')){var w=e.w.replace(/ · jour \d+ sur \d+/,N>1?' · jour '+(U.indexOf(e.d)+1)+' sur '+N:'');if(w!==e.w){e.w=w;ev=true}}});
  var dd=dt(U[0])+(N>1?' → '+dt(U[N-1]):'');if(c.d1!==U[0]||c.d2!==U[N-1]||c.dates!==dd){c.d1=U[0];c.d2=U[N-1];c.dates=dd;ch=true}});
 if(ch)saveCH();return ev}
/* les présences et « prévenu » de ces jours ne valent plus (on redemandera) */
function agOubliePres(c,K){var P=(c.part||{}).pres||{};Object.keys(P).forEach(function(q){K.forEach(function(k){delete P[q][k]})});
 if(c.prv)Object.keys(c.prv).forEach(function(q){c.prv[q]=c.prv[q].filter(function(k){return K.indexOf(k)<0})})}
function agGerer(c,o){o=o||{};var T=agIso(X.TODAY||new Date()),U=agJoursCh(c),F=U.filter(function(k){return k>=T}),P=U.length-F.length;
 var sous=U.length?agPer(U[0],U[U.length-1])+' · '+U.length+' jour'+(U.length>1?'s':''):'Pas encore de jours au planning';
 var carte=function(a,ic,t,s,x){return '<button type="button" class="rfcd agg-c'+(x||'')+'" data-agg="'+a+'"><span class="chag-pa plus agg-i">'+ic+'</span><span class="rf-x"><b>'+t+'</b><small>'+s+'</small></span><span class="rf-rb">'+GIC.go+'</span></button>'};
 /* 8/12 Cyril « toutes les fenêtres en tuiles » : mêmes choix, en tuiles ; pas encore de jours → « Mettre au planning » (avant : fenêtre vide) */
 if(rfOn()){carte=function(a,ic,t,s,x){return '<button type="button" class="rs-t rs-b'+(x===' agg-rg'?' agg-rg':'')+'" data-agg="'+a+'"><span class="rs-i">'+ic+'</span><b>'+t+'</b><small>'+s+'</small></button>'};if(!U.length)o.dates=1}
 var h='<div class="'+(rfOn()?'rs-q iv-p agg2':'chag-pp agg')+'">'+
  (o.k&&F.indexOf(o.k)>-1?carte('sui',GSV('<path d="M5 12h9M10 7l5 5-5 5M19 6v12"/>'),'Décaler la suite','La suite avance d’un jour'):'')+
  (F.length?carte('dep',GIC.dep,'Déplacer le chantier','Décaler ses jours, d’un jour ou plus'):'')+
  (F.length?carte('jr',GIC.jr,'Choisir les jours à retirer','Touchez les jours, puis Retirer'):'')+
  (U.length?carte('tout',GIC.tout,'Retirer tout le chantier','Du planning · '+(F.length||U.length)+' jour'+((F.length||U.length)>1?'s':''),' agg-rg'):'')+
  (o.dates?carte('dat',GIC.vue,U.length?'Changer le début et la fin':'Mettre au planning',U.length?'Rentrer de nouvelles dates':'Choisir le début et la fin'):'')+
  (o.equipe?carte('eq',GSV('<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.6a6 6 0 0 1 3 5.4"/>'),'L’équipe de ce jour','Placer quelqu’un, voir qui vient'):'')+
  (o.jour?carte('vue',GIC.vue,'Voir la journée',esc(o.jourLab||'')):'')+'</div>';
 X.xopen(c.n,sous,h,'<button class="btn" data-xclose style="width:100%">Fermer</button>',function(){
  $$('#x-in [data-agg]').forEach(function(b){b.onclick=function(){var a=b.dataset.agg;
   if(a==='vue'){X.xclose();o.jour();return}
   if(a==='eq'){X.xclose();o.equipe();return}
   if(a==='sui'){agSuite(c,o.k,o);return}
   if(a==='dat'){agDates(c,true);return}
   if(a==='dep')agDeplacer(c,o);else if(a==='jr')agChoisirJours(c,o);else agToutRetirer(c,o)}})},o.keep)}
/* photo avant le changement (planning, équipe de ces jours, dates et présences du chantier) → « Annuler » dans le message */
function agPhoto(c,K){var E=[];if(window.PCEQ&&PCEQ.EQ)PCEQ.EQ.forEach(function(p){K.forEach(function(k){E.push([k,p.n,PCEQ.get(k,p.n)||''])})});
 return {pl:PCPLAN.photo?PCPLAN.photo():null,eq:E,c:JSON.stringify({d1:c.d1,d2:c.d2,dates:c.dates,pres:(c.part||{}).pres||null,prv:c.prv||null})}}
function agDefait(c,P,o){if(P.pl&&PCPLAN.remet)PCPLAN.remet(P.pl);if(window.PCEQ)P.eq.forEach(function(x){if((PCEQ.get(x[0],x[1])||'')!==x[2])PCEQ.set(x[0],x[1],x[2])});
 var z=JSON.parse(P.c);c.d1=z.d1;c.d2=z.d2;c.dates=z.dates;if(z.pres){c.part=c.part||{};c.part.pres=z.pres}if(z.prv)c.prv=z.prv;
 saveCH();if(cur===c.id&&ong==='agenda')try{recharger('agenda')}catch(_){}if(o&&o.apres)o.apres();X.toast('C’est annulé','Le planning est revenu comme avant · '+c.n)}
function agFin(c,o,titre,s,P){X.xclose();agRemet(c);if(o&&o.apres)o.apres();X.toast(titre,s+(P?' · Touchez ici pour annuler':''),P?function(){agDefait(c,P,o)}:null)}
/* ---- 1. Déplacer : les jours à venir glissent ensemble (les jours passés ne bougent pas) ---- */
function agDeplacer(c,o){var T=agIso(X.TODAY||new Date()),U=agJoursCh(c),F=U.filter(function(k){return k>=T}),n=0,d0=F[0];
 var CH4=[[1,'1 jour plus tard'],[5,'1 semaine plus tard'],[-1,'1 jour plus tôt'],[-5,'1 semaine plus tôt']];
 function ok(m){return !F.length||agOuvPlus(F[0],m)>=T}
 function corps(){var a=F.length?agOuvPlus(F[0],n):'',b=F.length?agOuvPlus(F[F.length-1],n):'';
  return '<div class="agg-dp">'+CH4.map(function(x){return '<button type="button" class="agg-p'+(n===x[0]?' on':'')+'" data-agn="'+x[0]+'"'+(ok(x[0])?'':' disabled')+'>'+x[1]+'</button>'}).join('')+'</div>'+
   '<label class="chag-fd agg-fd"><span>Ou choisir le 1er jour</span><input type="date" id="agg-d" min="'+T+'" value="'+(n?a:'')+'"></label>'+
   '<div class="rfcd rf-dk agg-ap"><span class="rf-x"><small>'+(n?'Après':'Aujourd’hui')+'</small><b>'+(F.length?agPer(n?a:F[0],n?b:F[F.length-1]):'')+'</b><small>'+F.length+' jour'+(F.length>1?'s':'')+(U.length>F.length?' à venir · les '+(U.length-F.length)+' jours passés ne bougent pas':'')+'</small></span></div>'}
 function lie(){$$('#x-in [data-agn]').forEach(function(b){b.onclick=function(){var m=+b.dataset.agn;n=n===m?0:m;maj()}});
  var di=$('#agg-d');if(di)di.onchange=function(){var v=di.value;if(!v||v<T){n=0;maj();return}while(!agOuvre(v))v=agPlus(v,1);
   /* combien de jours de semaine entre l'ancien premier jour et le nouveau */
   var m=0,x=F[0];if(v>x){while(x<v){x=agOuvPlus(x,1);m++}}else{while(x>v){x=agOuvPlus(x,-1);m--}}n=m;maj()}}
 function maj(){var z=$('#x-in');if(!z)return;z.innerHTML=corps();lie();var g=$('#agg-ok');if(g)g.disabled=!n}
 X.xopen('Déplacer',c.n,corps(),'<button class="btn" id="agg-rv">Revenir</button><button class="btn go" id="agg-ok" disabled>Déplacer</button>',function(){lie();var g=$('#agg-ok');if(g)g.disabled=!n;
  $('#agg-rv').onclick=function(){X.xretour()};
  $('#agg-ok').onclick=function(){if(n)agDecale(c,F,n,o,'Chantier déplacé')}},true)}
/* décaler des jours (F) de n jours de semaine : planning, sous-traitants et équipe suivent ; message avec « Annuler » */
function agDecale(c,F,n,o,titre){if(!F.length||!n)return;var M={};F.forEach(function(k){M[k]=agOuvPlus(k,n)});var PH=agPhoto(c,F.concat(F.map(function(k){return M[k]})));
 (X.EV||[]).forEach(function(e){if(e.x&&e.x.ch===c.id&&M[e.d]&&(agEstCh(e)||e.k==='st'))e.d=M[e.d]});
 /* l'équipe suit le chantier, sans jamais écraser un jour où la personne est déjà ailleurs */
 var pris=[];if(window.PCEQ&&PCEQ.EQ)PCEQ.EQ.forEach(function(p){var J=F.filter(function(k){return PCEQ.get(k,p.n)===c.id});J.forEach(function(k){PCEQ.set(k,p.n,'')});
  J.forEach(function(k){var v=PCEQ.get(M[k],p.n);if(!v||v===c.id)PCEQ.set(M[k],p.n,c.id);else if(pris.indexOf(p.n)<0)pris.push(p.n)})});
 agOubliePres(c,F.concat(F.map(function(k){return M[k]})));
 var a=M[F[0]],b=M[F[F.length-1]];
 agFin(c,o,titre,agPer(a,b)+(pris.length?' · '+pris.join(', ')+' déjà pris ailleurs, à replacer':''),PH)}
/* 8/12 Cyril « d'accord » : un jour saute (pluie, livraison en retard…) → ce jour et tous les suivants avancent d'un jour de semaine */
function agSuite(c,k,o){var T=agIso(X.TODAY||new Date()),F=agJoursCh(c).filter(function(x){return x>=k&&x>=T});agDecale(c,F,1,o,'Suite décalée d’un jour')}
/* 8/12 Cyril « fais-le maintenant » : tirer le BOUT du chantier (son dernier jour) = l'allonger ou le raccourcir.
   Allonger : les jours de semaine jusqu'à la nouvelle fin s'ajoutent (« Annuler » après). Raccourcir : on vérifie avant de retirer. */
function agBout(c,k2,o){var T=agIso(X.TODAY||new Date()),U=agJoursCh(c),F=U.filter(function(x){return x>=T}),der=U[U.length-1];if(!F.length||k2===der)return;
 if(k2>der){var A=[],x=agPlus(der,1);while(x<=k2&&A.length<120){if(agOuvre(x))A.push(x);x=agPlus(x,1)}if(!A.length)return;var PH=agPhoto(c,A);
  A.forEach(function(k){PCPLAN.chantier(c,k,k)});
  /* les jours ajoutés prennent le même texte que les autres (« jour N sur M » renuméroté ensuite) */
  (X.EV||[]).forEach(function(e){if(agEstCh(e)&&e.x&&e.x.ch===c.id&&A.indexOf(e.d)>-1&&U.length>1&&!/ · jour \d+ sur \d+/.test(e.w||''))e.w=(e.w||c.v||'')+' · jour 1 sur 1'});
  agFin(c,o,'Chantier allongé','Fin le '+agMoisC(A[A.length-1])+' · +'+A.length+' jour'+(A.length>1?'s':''),PH);return}
 var S=F.filter(function(x){return x>k2});if(!S.length)return;
 X.xopen('Raccourcir le chantier',c.n,'<div class="rfcd rf-dk agg-ap"><span class="rf-x"><small>Vérifiez avant de retirer</small><b>'+S.length+' jour'+(S.length>1?'s':'')+'</b><small>'+esc(agJolis(S))+'</small></span></div><p class="agg-aide">Nouvelle fin : '+esc(agMoisC(F.filter(function(x){return x<=k2}).slice(-1)[0]||k2))+'. Les salariés et sous-traitants prévus ces jours-là sont retirés aussi. La fiche du chantier reste.</p>',
  '<button class="btn" data-xclose>Non, revenir</button><button class="btn go" id="agg-ok">Oui, retirer</button>',function(){
  $('#agg-ok').onclick=function(){var PH=agPhoto(c,S);S.forEach(function(k){agBasc(c,k,false)});agOubliePres(c,S);agFin(c,o,'Chantier raccourci',S.length+' jour'+(S.length>1?'s':'')+' en moins · '+c.n,PH)}})}
/* glisser (iPad, PC) : les jours à partir de k0 bougent de n jours de semaine ; aperçu = où ils arrivent */
function agApercu(c,k0,n){var T=agIso(X.TODAY||new Date());return agJoursCh(c).filter(function(x){return x>=k0&&x>=T}).map(function(x){return agOuvPlus(x,n)})}
function agGlisse(c,k0,n,o){var T=agIso(X.TODAY||new Date()),F=agJoursCh(c).filter(function(x){return x>=k0&&x>=T});if(!F.length||!n||agOuvPlus(F[0],n)<T)return false;
 agDecale(c,F,n,o,F[0]===agJoursCh(c).filter(function(x){return x>=T})[0]?'Chantier déplacé':'Suite déplacée');return true}
/* ---- 2. Choisir les jours à retirer : un mois à la fois, toucher = retirer (en pointillés), puis vérifier ---- */
function agChoisirJours(c,o){var T=agIso(X.TODAY||new Date()),U=agJoursCh(c),F=U.filter(function(k){return k>=T}),S=[],m0=F[0].slice(0,7),vu=false;
 var MO=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
 function mois(){if(window.PCMOIS)return agCalH(m0+'-01',[{id:'c',n:c.n,v:c.v,jours:F.filter(function(k){return S.indexOf(k)<0})}],null,function(k){return S.indexOf(k)>-1?'agg-r':''},'Touchez les jours à retirer'+(S.length?' · <b>'+S.length+' choisi'+(S.length>1?'s':'')+'</b>':'')+'.');
  var p=new Date(m0+'-01T12:00:00'),deb=agPlus(agIso(p),-((p.getDay()+6)%7)),n=new Date(p.getFullYear(),p.getMonth()+1,0).getDate(),nbs=Math.ceil((((p.getDay()+6)%7)+n)/7),h=['L','M','M','J','V','S','D'].map(function(j){return '<div class="rf-wd">'+j+'</div>'}).join('');
  for(var i=0;i<nbs*7;i++){var k=agPlus(deb,i),d=new Date(k+'T12:00:00'),ot=d.getMonth()!==p.getMonth(),ch=U.indexOf(k)>-1,fu=ch&&k>=T,r=S.indexOf(k)>-1;
   h+='<button type="button" class="'+(fu&&!r?'rf-on ':'')+(r?'agg-r ':'')+(ot||!fu?'rf-ot ':'')+(i%7>=5?'rf-we':'')+'"'+(fu?' data-agr="'+k+'"':' disabled')+'><span>'+d.getDate()+'</span><span class="rf-pts">'+(ch&&!fu?'<i class="rf-c"></i>':'')+'</span></button>'}
  var mp=agIso(new Date(p.getFullYear(),p.getMonth()-1,15)).slice(0,7),ms=agIso(new Date(p.getFullYear(),p.getMonth()+1,15)).slice(0,7),aP=F.some(function(k){return k.slice(0,7)<=mp}),aS=F.some(function(k){return k.slice(0,7)>=ms});
  return '<div class="agg-nav"><button type="button" class="chag-fl" data-agm="'+mp+'"'+(aP?'':' disabled')+' aria-label="Mois d’avant">‹</button><b>'+MO[p.getMonth()].replace(/^./,function(x){return x.toUpperCase()})+' '+p.getFullYear()+'</b><button type="button" class="chag-fl" data-agm="'+ms+'"'+(aS?'':' disabled')+' aria-label="Mois d’après">›</button></div>'+
   '<div class="rfmg agg-mg" data-n="'+nbs+'">'+h+'</div><p class="agg-aide">En noir : les jours du chantier. Touchez ceux à retirer'+(S.length?' · <b>'+S.length+' choisi'+(S.length>1?'s':'')+'</b>':'')+'.</p>'}
 function verif(){return '<div class="rfcd rf-dk agg-ap"><span class="rf-x"><small>Vérifiez avant de retirer</small><b>'+S.length+' jour'+(S.length>1?'s':'')+'</b><small>'+esc(agJolis(S.slice().sort()))+'</small></span></div><p class="agg-aide">Les salariés et sous-traitants prévus ces jours-là sont retirés aussi. La fiche du chantier, ses devis et ses documents restent.</p>'}
 function maj(){var z=$('#x-in');if(!z)return;z.innerHTML=vu?verif():mois();lie();var g=$('#agg-ok'),r=$('#agg-rv');if(g){g.disabled=!S.length;g.textContent=vu?'Oui, retirer':S.length?'Retirer '+S.length+' jour'+(S.length>1?'s':''):'Retirer'}if(r)r.textContent=vu?'Non, revenir':'Revenir'}
 function lie(){if(window.PCMOIS&&!vu)agCalLie(function(n){var d=new Date(m0+'-15T12:00:00');d.setMonth(d.getMonth()+n);m0=agIso(d).slice(0,7);maj()},function(k){if(F.indexOf(k)<0)return;var i=S.indexOf(k);if(i>-1)S.splice(i,1);else S.push(k);maj()});$$('#x-in [data-agr]').forEach(function(b){b.onclick=function(){var k=b.dataset.agr,i=S.indexOf(k);if(i>-1)S.splice(i,1);else S.push(k);if(navigator.vibrate)navigator.vibrate(5);maj()}});
  $$('#x-in [data-agm]').forEach(function(b){b.onclick=function(){m0=b.dataset.agm;maj()}})}
 X.xopen('Choisir les jours',c.n,mois(),'<button class="btn" id="agg-rv">Revenir</button><button class="btn go" id="agg-ok" disabled>Retirer</button>',function(){lie();maj();
  $('#agg-rv').onclick=function(){if(vu){vu=false;maj()}else X.xretour()};
  $('#agg-ok').onclick=function(){if(!S.length)return;if(!vu){vu=true;maj();return}
   var PH=agPhoto(c,S);S.forEach(function(k){agBasc(c,k,false)});agOubliePres(c,S);var n=S.length;agFin(c,o,n>1?n+' jours retirés':'Jour retiré',agJolis(S.slice().sort())+' · '+c.n,PH)}},true)}
/* ---- 3. Retirer tout le chantier du planning (les jours passés seulement si on le demande) ---- */
function agToutRetirer(c,o){var T=agIso(X.TODAY||new Date()),U=agJoursCh(c),F=U.filter(function(k){return k>=T}),P=U.filter(function(k){return k<T}),aussi=!F.length;
 function L(){return aussi?U:F}
 function corps(){var l=L();return '<div class="rfcd rf-dk agg-ap"><span class="rf-x"><small>Vérifiez avant de retirer</small><b>'+l.length+' jour'+(l.length>1?'s':'')+(l.length?' · '+agPer(l[0],l[l.length-1]):'')+'</b><small>'+(!F.length?'Les jours déjà passés':aussi?'Tous ses jours, les passés compris':'Tous les jours à venir de ce chantier')+'</small></span></div>'+
  (P.length&&F.length?'<div class="ch-sw agg-sw"><span>Aussi les '+P.length+' jour'+(P.length>1?'s':'')+' déjà passé'+(P.length>1?'s':'')+'</span><button type="button" class="ch-tg" role="switch" aria-checked="'+aussi+'" id="agg-ps" aria-label="Aussi les jours passés"></button></div>':'')+
  '<p class="agg-aide">Le chantier n’est pas supprimé : sa fiche, ses devis et ses documents restent. Seuls ses jours partent du planning, avec les salariés et sous-traitants prévus ces jours-là.</p>'}
 function lie(){var s=$('#agg-ps');if(s)s.onclick=function(){aussi=!aussi;$('#x-in').innerHTML=corps();lie()}}
 X.xopen('Retirer du planning',c.n,corps(),'<button class="btn" id="agg-rv">Non, revenir</button><button class="btn go" id="agg-ok">Oui, retirer</button>',function(){lie();
  $('#agg-rv').onclick=function(){X.xretour()};
  $('#agg-ok').onclick=function(){var l=L().slice(),PH=agPhoto(c,l);l.forEach(function(k){agBasc(c,k,false)});agOubliePres(c,l);
   agFin(c,o,'Retiré du planning',l.length+' jour'+(l.length>1?'s':'')+' · la fiche reste',PH)}},true)}
/* un jour de la semaine : qui vient (équipe), ou retirer ce jour (seul) */
function agJour(c,k){var eq=!agSolo()&&eqcOn(c);if(eq&&agJourCh(c,k).some(agEstCh)){eqcJour(c,k);return}
 var L=agJourCh(c,k),d=new Date(k+'T12:00:00');
 X.xopen(JS7[d.getDay()]+' '+agMoisC(k),c.n,'<div style="display:flex;flex-direction:column;gap:8px">'+L.map(function(e){return '<div class="rfcd"><span class="rf-x"><b>'+esc(agEstCh(e)?'Sur le chantier':e.t)+'</b><small>'+(e.x&&e.x.jour?'Toute la journée':agH(e.s)+' – '+agH(e.e))+'</small></span></div>'}).join('')+'</div>',
  (L.some(agEstCh)?'<button class="btn" id="agj-del">Retirer ce jour</button>':'')+'<button class="btn go" data-xclose>Fermer</button>',function(){var b=$('#agj-del');if(b)b.addEventListener('click',function(){agRetirer(c,function(x){return x===k});X.xclose();recharger('agenda');X.toast('Jour retiré',JS7[d.getDay()]+' '+agMoisC(k))})})}
/* 8/12 Cyril « un seul calendrier partout » : dans les fenêtres aussi, le Mois du Planning (rf.js PCMOIS.perso) :
   mêmes cases, aujourd'hui en noir, les jours choisis = le contour avec le rond aux initiales. Un mois à la fois, ‹ › ou glisser. */
function agCap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function agCalH(mk,R,f,cls,aide){var d=new Date(mk+'T12:00:00');
 return '<div class="chag-mo ag-cal"><div class="chag-mh"><button type="button" class="chag-fl" data-agcm="-1" aria-label="Mois d’avant">‹</button><b>'+esc(agCap(d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})))+'</b><button type="button" class="chag-fl" data-agcm="1" aria-label="Mois d’après">›</button></div>'+PCMOIS.perso(mk,R,f,cls)+'</div>'+(aide?'<p class="agg-aide ag-cal-a">'+aide+'</p>':'')}
function agCalJours(mk){var d=new Date(mk+'T12:00:00'),deb=agPlus(mk,-((d.getDay()+6)%7)),J=[];for(var i=0;i<42;i++)J.push(agPlus(deb,i));return J}
function agCalLie(onMois,onJour){var M=$('#x-in .ag-cal');if(!M)return;
 var cale=function(){var g=$('.rfmg',M),h=$('.chag-mh',M);if(!g||!M.isConnected)return;PCMOIS.cale(g,M.getBoundingClientRect().bottom-g.getBoundingClientRect().top-2,24);g.classList.toggle('chag-pt',parseFloat(g.style.getPropertyValue('--ch'))<70)};
 cale();setTimeout(cale,80);setTimeout(cale,420);
 $$('[data-agcm]',M).forEach(function(b){b.onclick=function(){onMois(+b.dataset.agcm)}});
 var gx=null,gy=0,gl=0;M.addEventListener('pointerdown',function(e){gx=e.clientX;gy=e.clientY});M.addEventListener('pointerup',function(e){if(gx===null)return;var dx=e.clientX-gx,dy=e.clientY-gy;gx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){gl=Date.now();onMois(dx<0?1:-1)}});
 M.addEventListener('click',function(e){if(Date.now()-gl<400)return;var b=e.target.closest('[data-rfp^="mo:"]');if(!b||b.classList.contains('rf-ot'))return;var k=b.dataset.rfp.slice(3),dd=new Date(k+'T12:00:00');if(!dd.getDay()||dd.getDay()===6)return;if(navigator.vibrate)navigator.vibrate(5);onJour(k,b)})}
function agFCh(c){return function(e){var x=e.x||{};return agEstCh(e)&&(x.ch===c.id||(c.id==='alpes'&&x.ch===1)||(c.n&&String(e.t||'').indexOf(c.n)>-1))}}
/* + Salarié : une personne, puis ses jours de la semaine sur ce chantier */
/* 8/12 Cyril : toutes les fenêtres en tuiles. Un jour de la semaine = une tuile (noire quand il est sur ce chantier) */
function agJourT(k,on,txt,attr){var dd=new Date(k+'T12:00:00');return '<button type="button" class="rs-t rs-b'+(on?' on':'')+'" '+attr+'><span class="rs-i">'+(on?IC.coche:IC.agenda)+'</span><b>'+JS7[dd.getDay()]+' '+agMoisC(k)+'</b><small>'+esc(txt)+'</small></button>'}
function agGrilleT(T){return '<div class="iv-f iv-seul"><div class="iv-p rs-q n'+Math.min(T.length,6)+'">'+T.join('')+'</div></div>'}
function agSalarie(c){var Q=window.PCEQ;if(!Q||!Q.EQ||!Q.EQ.length){X.toast('Aucun salarié','Ajoutez d’abord votre équipe dans Planning › Équipe.');return}
 var w=agSemaine(c),D=[0,1,2,3,4].map(function(i){return agPlus(w,i)}),qui=null;
 function corps(){if(rfOn()){if(!qui)return agGrilleT(Q.EQ.map(function(p){return '<button type="button" class="rs-t rs-b" data-agp="'+esc(p.n)+'"><span class="rs-i">'+IC.equipe+'</span><b>'+esc(p.n)+'</b><small>'+esc(p.r||'Salarié')+'</small></button>'}));
   return agGrilleT(D.map(function(k){var v=Q.get(k,qui),on=v===c.id;return agJourT(k,on,on?'Sur ce chantier':v&&v!=='repos'?'Ailleurs : '+Q.nomCase(v):'Libre · toucher pour l\'ajouter','data-agk="'+k+'"')}))}
  if(!qui)return '<div class="chag-pp">'+Q.EQ.map(function(p){return '<button type="button" class="rfcd" data-agp="'+esc(p.n)+'"><span class="chag-av"><i>'+Q.ini(p.n)+'</i></span><span class="rf-x"><b>'+esc(p.n)+'</b><small>'+esc(p.r||'')+'</small></span></button>'}).join('')+'</div>';
  return '<p class="hint" style="margin:0 0 10px">Touchez ses jours sur ce chantier, '+agSemTxt(w)+' (du '+agMoisC(w)+').</p><div class="chag-jj">'+D.map(function(k){var v=Q.get(k,qui),on=v===c.id,dd=new Date(k+'T12:00:00');return '<button type="button" class="'+(on?'on':'')+'" data-agk="'+k+'"><small>'+JS7[dd.getDay()]+'</small><b>'+dd.getDate()+'</b>'+(v&&!on&&v!=='repos'?'<em>'+esc(Q.nomCase(v))+'</em>':'')+'</button>'}).join('')+'</div>'}
 function lie(){$$('#x-in [data-agp]').forEach(function(b){b.onclick=function(){qui=b.dataset.agp;if(window.PCMOIS){X.xclose();agSalJours(c,qui,1);return}$('#x-in').innerHTML=corps();$('#x-s').textContent=qui+' · '+c.n;lie()}});
  $$('#x-in [data-agk]').forEach(function(b){b.onclick=function(){var k=b.dataset.agk;Q.set(k,qui,Q.get(k,qui)===c.id?'':c.id);if(Q.get(k,qui)===c.id&&!agJourCh(c,k).some(agEstCh))PCPLAN.chantier(c,k,k);$('#x-in').innerHTML=corps();lie()}})}
 X.xopen('Ajouter un salarié',c.n,corps(),'<button class="btn go" id="agsal-ok" style="width:100%">C’est bon</button>',function(){lie();$('#agsal-ok').addEventListener('click',function(){X.xclose();recharger('agenda')})})}
/* « + » : un salarié ou un sous-traitant, d'un appui */
function agAjout(c){var E=(window.PCEQ&&equipeOn()&&PCEQ.EQ)||[],S=(window.PCPLAN&&PCPLAN.st.tous())||[];
 var h='<div class="chag-pp">'+E.map(function(p){return '<button type="button" class="rfcd" data-ags="'+esc(p.n)+'"><span class="chag-pa">'+PCEQ.ini(p.n)+'</span><span class="rf-x"><b>'+esc(p.n)+'</b><small>'+esc(p.r||'Salarié')+'</small></span></button>'}).join('')+
  S.map(function(t){return '<button type="button" class="rfcd" data-agt="'+esc(t.id)+'"><span class="chag-pa st">'+agStCh(t)+'</span><span class="rf-x"><b>'+esc(t.n)+'</b><small>'+esc(t.m||'Sous-traitant')+'</small></span></button>'}).join('')+
  '<button type="button" class="rfgap rf-l" data-agt="+">+ Un nouveau sous-traitant</button></div>';
 if(rfOn())h=agGrilleT(E.map(function(p){return '<button type="button" class="rs-t rs-b" data-ags="'+esc(p.n)+'"><span class="rs-i">'+IC.equipe+'</span><b>'+esc(p.n)+'</b><small>'+esc(p.r||'Salarié')+'</small></button>'}).concat(S.map(function(t){return '<button type="button" class="rs-t rs-b" data-agt="'+esc(t.id)+'"><span class="rs-i">'+IC.chantier+'</span><b>'+esc(t.n)+'</b><small>'+esc(t.m||'Sous-traitant')+'</small></button>'}),['<button type="button" class="rs-t rs-b on" data-agt="+"><span class="rs-i">'+IC.plus+'</span><b>Un nouveau sous-traitant</b><small>Son nom et son métier</small></button>']));
 X.xopen('Qui vient ?',c.n,h,'<button class="btn" data-xclose style="width:100%">Fermer</button>',function(){
  $$('#x-in [data-ags]').forEach(function(b){b.onclick=function(){X.xclose();agSalJours(c,b.dataset.ags,1)}});
  $$('#x-in [data-agt]').forEach(function(b){b.onclick=function(){X.xclose();if(b.dataset.agt==='+')PCPLAN.fiche({ty:'st',ch:c.id,st:'+',d:agSemaine(c)});else agStJours(c,b.dataset.agt,1)}})})}
/* un salarié : ses jours de la semaine sur ce chantier (d'office les jours du chantier quand on vient de l'ajouter) */
/* 7/12 Cyril « juste une notification ? les deux en même temps ? » : on prévient pour de vrai.
   Le service envoie une notification s'il l'a activée sur son téléphone, sinon un SMS avec le lien de sa page (jamais les deux).
   Pas encore de page (aucun lien envoyé) : on propose de lui envoyer son lien. En démo : simple message. */
function agPrevenir(c,p,nouveau){var A=window.PCACCES,R=window.PCROLE,nom=p.n||'';
 if(!(A&&A.reel&&A.reel()&&R&&R.api)){agPrvMarque(c,p);X.toast(nom+' est prévenu',(nouveau?'Ajouté · ':'')+'il voit ses jours dans son Espace');return}
 R.api('/espace/prevenir',{ch:c.id,chn:c.n,personnes:[p]}).then(function(x){var e=x&&x.ok&&x.personnes&&x.personnes[0]?x.personnes[0].etat:'';
  if(/^(notif|sms|mail|mail\+sms)$/.test(e))agPrvMarque(c,p);
  if(e==='notif')X.toast(nom+' est prévenu','Par une notification sur son téléphone');
  else if(e==='sms')X.toast(nom+' est prévenu','Par SMS, avec le lien de sa page');
  else if(e==='mail+sms')X.toast(nom+' est prévenu','Par e-mail et par SMS, avec le lien de sa page');
  else if(e==='mail')X.toast(nom+' est prévenu','Par e-mail, avec le lien de sa page');
  else if(e==='a-envoyer'){var q=x.personnes[0];/* sans l'option SMS (7/12) : message déjà écrit, l'artisan l'envoie */
   X.xopen('Prévenir '+nom,c.n,'<p class="hint" style="margin:0 0 10px">'+esc(nom)+' n’a pas activé les notifications. Envoyez-lui ce message, il est déjà écrit :</p><div class="card" style="margin:0 0 12px;font-size:14px;line-height:1.45;word-break:break-word">'+esc(q.texte||'')+'</div>'+'<div id="agprv-env">'+(A.boutonsEnvoi?A.boutonsEnvoi(q.tel,q.mail||p.mail||'',c.n,q.texte||'','<button type="button" class="btn" id="agprv-cp">Copier</button>'):'')+'</div>','<button class="btn" data-xclose>Fermer</button>',function(){var z=document.getElementById('agprv-env');if(!z)return;
    /* 7/12 Cyril : Copier (WhatsApp…) n'enlève pas « Pas prévenu » ; seuls Par SMS / Par e-mail, ou la réponse de la personne */
    z.addEventListener('click',function(ev){var t=ev.target.closest('a,button');if(!t)return;if(t.id==='agprv-cp'){ev.preventDefault();var ok=function(){X.toast('Message copié','Collez-le dans WhatsApp ou ailleurs. « Pas prévenu » reste affiché tant qu’il n’a pas répondu.')};if(navigator.clipboard)navigator.clipboard.writeText(q.texte||'').then(ok,ok);else ok();return}
     if(/^(sms|mailto):/.test(t.getAttribute('href')||''))agPrvMarque(c,p)})})}
  else if(e==='sans-acces'){X.toast(nom+' n’a pas encore sa page','Envoyez-lui son lien : il verra ses jours et pourra confirmer');setTimeout(function(){if(p.kind==='sal')A.envoyer(p.n);else A.lienInvite({kind:p.kind,ch:c.id,eid:p.eid||'',n:p.n})},500)}
  else X.toast('Pas pu le prévenir',e==='sans-tel'?'Il n’a pas de numéro de portable : ajoutez-le dans sa fiche.':'Réessayez dans un instant.')},
  function(){X.toast('Pas de réseau','Réessayez quand vous aurez du réseau.')})}
function agSalJours(c,n,nouveau){var Q=PCEQ,w=agSemaine(c),D=[0,1,2,3,4].map(function(i){return agPlus(w,i)});
 if(window.PCMOIS)return agSalJours2(c,n,nouveau,w,D);
 if(nouveau){var J=D.filter(function(k){return agJourCh(c,k).some(agEstCh)});J.forEach(function(k){if(!Q.get(k,n))Q.set(k,n,c.id)})}
 var CONF=null;function corps(){if(rfOn())return agGrilleT(D.map(function(k){var v=Q.get(k,n),on=v===c.id,au=v&&!on;return agJourT(k,on,on?'Sur ce chantier':au?(CONF===k?'Touchez encore pour le mettre ici':'Ailleurs : '+Q.nomCase(v)):'Libre · toucher pour l\'ajouter','data-agk2="'+k+'"')}));var ail=D.filter(function(k){var v=Q.get(k,n);return v&&v!==c.id});return '<p class="hint" style="margin:0 0 10px">Ses jours sur ce chantier, '+agSemTxt(w)+' (du '+agMoisC(w)+').</p><div class="chag-w">'+D.map(function(k){var v=Q.get(k,n),on=v===c.id,au=v&&!on,dd=new Date(k+'T12:00:00');return '<button type="button" class="chag-j'+(on?' on':'')+(au?' ail':'')+(CONF===k?' conf':'')+'" data-agk2="'+k+'"><small>'+JS7[dd.getDay()]+'</small><b>'+dd.getDate()+'</b><span class="chag-js">'+(on?AGOK:au?'<em class="chag-ail">'+esc(CONF===k?'Ici ?':Q.nomCase(v))+'</em>':'+')+'</span></button>'}).join('')+'</div>'+(ail.length?'<p class="hint" style="margin:10px 0 0">'+(CONF?'Touchez encore pour le déplacer sur ce chantier.':'En gris : il est déjà ailleurs ce jour-là.')+'</p>':'')}
 function lie(){$$('#x-in [data-agk2]').forEach(function(b){b.onclick=function(){var k=b.dataset.agk2,v=Q.get(k,n);if(v&&v!==c.id&&CONF!==k){CONF=k;$('#x-in').innerHTML=corps();lie();return}CONF=null;Q.set(k,n,v===c.id?'':c.id);if(Q.get(k,n)===c.id&&!agJourCh(c,k).some(agEstCh))PCPLAN.chantier(c,k,k);$('#x-in').innerHTML=corps();lie()}})}
 X.xopen(n,c.n+(rfOn()?' · '+agSemTxt(w):''),corps(),'<button class="btn go" id="agsj-ok" style="width:100%">C’est bon</button>',function(){lie();$('#agsj-ok').addEventListener('click',function(){X.xclose();try{PCEQ.prevenir(c.id)}catch(_){}recharger('agenda');agPrevenir(c,{kind:'sal',n:n,jours:D.filter(function(k){return Q.get(k,n)===c.id})},nouveau)})})}
function agSalJours2(c,n,nouveau,w,D){var Q=PCEQ,mk=agMois(c),CONF=null,T=agIso(X.TODAY||new Date());
 if(nouveau){D.filter(function(k){return agJourCh(c,k).some(agEstCh)}).forEach(function(k){if(!Q.get(k,n))Q.set(k,n,c.id)})}
 function corps(){var G=agCalJours(mk);return agCalH(mk,[{id:'p',n:n,ini:PCEQ.ini(n),v:'sur ce chantier',jours:G.filter(function(k){return Q.get(k,n)===c.id})}],agFCh(c),function(k){var v=Q.get(k,n);return v&&v!==c.id&&v!=='repos'?'ag-ail'+(CONF===k?' ag-conf':''):''},CONF?'Il est déjà sur un autre chantier ce jour-là : touchez encore pour le mettre ici.':'Touchez ses jours sur ce chantier. Petit point : un jour du chantier. Pointillés : il est ailleurs.')}
 function maj(){var z=$('#x-in');if(!z)return;z.innerHTML=corps();lie()}
 function lie(){agCalLie(function(m){mk=agMoisPlus(mk,m);CONF=null;maj()},function(k){var v=Q.get(k,n);if(v&&v!==c.id&&v!=='repos'&&CONF!==k){CONF=k;maj();return}CONF=null;Q.set(k,n,v===c.id?'':c.id);if(Q.get(k,n)===c.id&&!agJourCh(c,k).some(agEstCh))PCPLAN.chantier(c,k,k);maj()})}
 function jours(){var J=[];for(var i=0;i<62;i++){var k=agPlus(T,i);if(Q.get(k,n)===c.id)J.push(k)}return J}
 X.xopen(n,c.n,corps(),'<button class="btn go" id="agsj-ok" style="width:100%">C’est bon</button>',function(){lie();$('#agsj-ok').addEventListener('click',function(){X.xclose();try{PCEQ.prevenir(c.id)}catch(_){}recharger('agenda');agPrevenir(c,{kind:'sal',n:n,jours:jours()},nouveau)})})}
function agStJours2(c,id,nouveau,t,a,ail,mettre){var mk=agMois(c),T=agIso(X.TODAY||new Date());
 function corps(){var G=agCalJours(mk);return agCalH(mk,[{id:'s',n:t.n,ini:(agIniSt(t.n)||String(t.n).slice(0,2)).toUpperCase(),v:t.m||'Sous-traitant',jours:G.filter(a)}],agFCh(c),function(k){return !a(k)&&ail(k)?'ag-ail':''},'Touchez ses jours sur ce chantier. Petit point : un jour du chantier. Pointillés : sur un autre chantier.')}
 function maj(){var z=$('#x-in');if(!z)return;z.innerHTML=corps();lie()}
 function lie(){agCalLie(function(m){mk=agMoisPlus(mk,m);maj()},function(k){if(a(k))PCPLAN.retire(function(e){return e.k==='st'&&e.x&&e.x.st===id&&e.x.ch===c.id&&e.d===k});else mettre(k);maj()})}
 function jours(){var J=[];for(var i=0;i<62;i++){var k=agPlus(T,i);if(a(k))J.push(k)}return J}
 X.xopen(t.n,c.n,corps(),'<button class="btn" id="agst-sms">Lui envoyer par SMS</button><button class="btn go" id="agst-ok">C’est bon</button>',function(){lie();
  $('#agst-sms').addEventListener('click',function(){PCPLAN.st.sms(id,c.id)});
  $('#agst-ok').addEventListener('click',function(){X.xclose();recharger('agenda');agPrevenir(c,{kind:'ent',eid:id,n:t.n,jours:jours()},nouveau)})})}
/* un sous-traitant : ses jours de la semaine sur ce chantier (comme un salarié), et ses jours par SMS */
function agStJours(c,id,nouveau){var t=PCPLAN.st.de(id);if(!t)return;var w=agSemaine(c),D=[0,1,2,3,4].map(function(i){return agPlus(w,i)});
 function a(k){return X.EV.some(function(e){return e.k==='st'&&e.x&&e.x.st===id&&e.x.ch===c.id&&e.d===k})}
 function ail(k){return X.EV.some(function(e){return e.k==='st'&&e.x&&e.x.st===id&&e.x.ch&&e.x.ch!==c.id&&e.d===k})}
 function mettre(k){PCPLAN.ajoute({d:k,s:'08:00',e:'17:00',k:'st',t:t.n+' · '+c.n,w:[c.v,'toute la journée'].filter(Boolean).join(' · '),x:{ch:c.id,st:id,jour:1}})}
 if(nouveau&&!D.some(a))D.filter(function(k){return agJourCh(c,k).some(agEstCh)}).forEach(function(k){if(!ail(k))mettre(k)});
 if(window.PCMOIS)return agStJours2(c,id,nouveau,t,a,ail,mettre);
 function corps(){if(rfOn())return agGrilleT(D.map(function(k){var on=a(k);return agJourT(k,on,on?'Sur ce chantier':ail(k)?'Sur un autre chantier':'Libre · toucher pour l\'ajouter','data-agk3="'+k+'"')}));return '<p class="hint" style="margin:0 0 10px">'+esc(t.m||'Sous-traitant')+' · ses jours sur ce chantier, '+agSemTxt(w)+' (du '+agMoisC(w)+').</p><div class="chag-w">'+D.map(function(k){var on=a(k),dd=new Date(k+'T12:00:00');return '<button type="button" class="chag-j'+(on?' on':'')+'" data-agk3="'+k+'"><small>'+JS7[dd.getDay()]+'</small><b>'+dd.getDate()+'</b><span class="chag-js">'+(on?AGOK:ail(k)?'·':'+')+'</span></button>'}).join('')+'</div>'}
 function lie(){$$('#x-in [data-agk3]').forEach(function(b){b.onclick=function(){var k=b.dataset.agk3;if(a(k))PCPLAN.retire(function(e){return e.k==='st'&&e.x&&e.x.st===id&&e.x.ch===c.id&&e.d===k});else mettre(k);$('#x-in').innerHTML=corps();lie()}})}
 X.xopen(t.n,c.n+(rfOn()?' · '+agSemTxt(w):''),corps(),'<button class="btn" id="agst-sms">Lui envoyer par SMS</button><button class="btn go" id="agst-ok">C’est bon</button>',function(){lie();
  $('#agst-sms').addEventListener('click',function(){PCPLAN.st.sms(id,c.id)});
  $('#agst-ok').addEventListener('click',function(){X.xclose();recharger('agenda');agPrevenir(c,{kind:'ent',eid:id,n:t.n,jours:D.filter(a)},nouveau)})})}
function agListe(c){X.xopen('Liste du chantier',c.n+' · tout le monde la voit',PCLISTE.html(c.id),'<button class="btn go" data-xclose style="width:100%">C’est bon</button>',function(){var z=document.querySelector('#x-in #ch-liste');if(z)PCLISTE.lier(z,c.id,function(){X.xclose();agListe(c)})})}
function agBasc(c,k,mettre){var dd=new Date(k+'T12:00:00');
 if(!mettre){agRetirer(c,function(x){return x===k});PCPLAN.retire(function(e){return e.k==='st'&&e.x&&e.x.ch===c.id&&e.d===k});if(window.PCEQ&&PCEQ.EQ)PCEQ.EQ.forEach(function(p){if(PCEQ.get(k,p.n)===c.id)PCEQ.set(k,p.n,'')})}
 else if(!agJourCh(c,k).some(agEstCh))PCPLAN.chantier(c,k,k)}
/* un appui = un jour ; glisser le doigt = plusieurs jours d'un geste (le 1er jour touché dit s'il faut ajouter ou retirer) */
function agGlisser(c){var W=$('#chx .chag-w');if(!W||c.st==='done')return;var mode=null,S=[];
 function jour(e){var el=document.elementFromPoint(e.clientX,e.clientY);return el&&el.closest&&el.closest('#chx [data-agk]')}
 W.addEventListener('pointerdown',function(e){var b=jour(e);if(!b)return;mode=!b.classList.contains('on');S=[b.dataset.agk];b.classList.add('pre');try{W.setPointerCapture(e.pointerId)}catch(_){}});
 W.addEventListener('pointermove',function(e){if(mode===null)return;var b=jour(e);if(b&&S.indexOf(b.dataset.agk)<0){S.push(b.dataset.agk);b.classList.add('pre');if(navigator.vibrate)navigator.vibrate(5)}});
 function fin(){if(mode===null)return;var m=mode;mode=null;S.forEach(function(k){agBasc(c,k,m)});var n=S.length,k0=S[0],dd=new Date(k0+'T12:00:00');S=[];recharger('agenda');
  X.toast(m?(n>1?n+' jours ajoutés':'Jour ajouté'):(n>1?n+' jours retirés':'Jour retiré'),n>1?c.n:JS7[dd.getDay()]+' '+agMoisC(k0)+' · '+c.n)}
 W.addEventListener('pointerup',fin);W.addEventListener('pointercancel',function(){mode=null;S=[];$$('#chx .chag-j.pre').forEach(function(b){b.classList.remove('pre')})});
 W.style.touchAction='none'}
function agLier(c){var id=c.id;
 agGlisser(c);
 $$('#chx [data-agt]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.agt,m=!agJourCh(c,k).some(agEstCh),dd=new Date(k+'T12:00:00');agBasc(c,k,m);recharger('agenda');X.toast(m?'Jour ajouté':'Jour retiré',JS7[dd.getDay()]+' '+agMoisC(k)+' · '+c.n)})});
 $$('#chx [data-agw]').forEach(function(b){b.addEventListener('click',function(){AGW[id]=agPlus(agSemaine(c),+b.dataset.agw);recharger('agenda')})});
 var dt=$('#ch-agdates');if(dt)dt.addEventListener('click',function(){/* 8/12 : la même fenêtre que dans le Planning (Déplacer / Choisir les jours / Retirer tout + Début et fin) */if(c.st!=='done'&&agJoursCh(c).some(function(k){return k>=agIso(X.TODAY||new Date())}))agGerer(c,{dates:1});else agDates(c)});
 var p=$('#ch-agplus');if(p)p.addEventListener('click',function(){agAjout(c)});
 $$('#chx [data-agmo]').forEach(function(b){b.addEventListener('click',function(){AGM[id]=agMoisPlus(agMois(c),+b.dataset.agmo);recharger('agenda')})});
 var tt=$('#chx [data-agtous]');if(tt)tt.addEventListener('click',function(){agAjout(c)});
 var MO=$('#chx #chag-mo');if(MO&&window.PCMOIS){var cale=function(){var g=$('.rfmg',MO);if(!g||!MO.isConnected)return;PCMOIS.cale(g,MO.getBoundingClientRect().height-2);g.classList.toggle('chag-pt',parseFloat(g.style.getPropertyValue('--ch'))<70)};cale();setTimeout(cale,60);setTimeout(cale,400);
  var gx=null,gy=0,gl=0;MO.addEventListener('pointerdown',function(e){gx=e.clientX;gy=e.clientY},true);MO.addEventListener('pointerup',function(e){if(gx===null)return;var dx=e.clientX-gx,dy=e.clientY-gy;gx=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){gl=Date.now();AGM[id]=agMoisPlus(agMois(c),dx<0?1:-1);recharger('agenda')}},true);
  MO.addEventListener('click',function(e){if(Date.now()-gl<400)return;var br=e.target.closest('.rf-br'),b=e.target.closest('[data-rfp^="mo:"]');if(!b)return;var k=b.dataset.rfp.slice(3);
   if(br||agJourCh(c,k).some(agEstCh)){agGerer(c,{keep:1});return}
   if(c.st==='done'||b.classList.contains('rf-ot'))return;var dd=new Date(k+'T12:00:00');if(!dd.getDay()||dd.getDay()===6)return;agBasc(c,k,true);recharger('agenda');X.toast('Jour ajouté',JS7[dd.getDay()]+' '+agMoisC(k)+' · '+c.n)})}
 var Q=$('#chx #chag-mo')?agQuiM(c,agMois(c)):agQui(c,agSemaine(c)),mb=moiMembre();$$('#chx [data-agq]').forEach(function(b){b.addEventListener('click',function(){var x=Q[+b.dataset.agq];
  /* un salarié connecté : son rond = « Mes jours ici » (il dit s'il sera là) ; il ne change pas les jours des autres */
  if(mb&&mb.col!=='dir'){if(x.sal&&x.n===mb.n)agMesJours(c,x.j);return}
  if(x.sal)agSalJours(c,x.n);else if(x.st)agStJours(c,x.st)})})}
/* 7/12 LE SALARIÉ DIT S'IL SERA LÀ, depuis son Espace : « Je serai là », ou toucher un jour = « Pas là » (POST /espace/presence) */
function agMesJours(c,J){var mb=moiMembre(),q='sal:'+mb.n;
 function pres(){c.part=c.part||{};c.part.pres=c.part.pres||{};var o={},a=c.part.pres[q]||{};for(var k in a)if(k!=='_r')o[k]=a[k];return o}
 function envoyer(o,msg){c.part.pres[q]=o;if(window.PCROLE&&PCROLE.api)PCROLE.api('/espace/presence',{ch:c.id,jours:o}).then(function(x){if(x&&x.ok)X.toast(msg,(PCROLE.patron||'Votre patron')+' le voit tout de suite');else X.toast('Pas enregistré',(x&&x.erreur)||'Réessayez dans un instant.')},function(){X.toast('Pas de réseau','Réessayez quand vous aurez du réseau.')});else X.toast(msg,'')}
 function corps(){var o=pres();if(rfOn())return agGrilleT([0,1,2,3,4].map(function(i){return agPlus(agSemaine(c),i)}).map(function(k){var v=o[k];if(J.indexOf(k)<0){var dd=new Date(k+'T12:00:00');return '<div class="rs-t rs-b vide"><span class="rs-i">'+IC.agenda+'</span><b>'+JS7[dd.getDay()]+' '+agMoisC(k)+'</b><small>Pas prévu ici</small></div>'}return agJourT(k,v!=='non',v==='non'?'Pas là · toucher pour revenir':v==='ok'?'Confirmé':'Prévu · toucher si absent','data-agm="'+k+'"')}));return '<p class="hint" style="margin:0 0 10px">Pas là un jour ? Touchez-le.</p><div class="chag-w">'+[0,1,2,3,4].map(function(i){return agPlus(agSemaine(c),i)}).map(function(k){var v=o[k],dd=new Date(k+'T12:00:00');if(J.indexOf(k)<0)return '<span class="chag-j"><small>'+JS7[dd.getDay()]+'</small><b>'+dd.getDate()+'</b><span class="chag-js"></span></span>';return '<button type="button" class="chag-j'+(v==='non'?' nonj':' on')+'" data-agm="'+k+'"><small>'+JS7[dd.getDay()]+'</small><b>'+dd.getDate()+'</b><span class="chag-js">'+(v==='non'?'<em class="chag-ail">Pas là</em>':v==='ok'?AGOK:'')+'</span></button>'}).join('')+'</div>'}
 function lie(){$$('#x-in [data-agm]').forEach(function(b){b.onclick=function(){var k=b.dataset.agm,o=pres();o[k]=o[k]==='non'?'ok':'non';envoyer(o,o[k]==='non'?'Noté : pas là '+agMoisC(k):'Noté : là '+agMoisC(k));$('#x-in').innerHTML=corps();lie()}})}
 X.xopen('Mes jours ici',c.n+' · '+agSemTxt(agSemaine(c)),corps(),'<button class="btn go" id="agm-ok" style="width:100%">Je serai là</button>',function(){lie();$('#agm-ok').addEventListener('click',function(){var o=pres();J.forEach(function(k){if(o[k]!=='non')o[k]='ok'});envoyer(o,'C’est confirmé');X.xclose();recharger('agenda')})})}
/* Les sous-traitants qui viennent sur ce chantier (15/11) : leurs jours, et un bouton pour les leur envoyer par SMS */
function sousTraitants(c,av){var P=window.PCPLAN&&PCPLAN.st;if(!P)return '';var ids=[];
 av.forEach(function(e){if(e.k==='st'&&e.x&&e.x.st&&ids.indexOf(e.x.st)<0)ids.push(e.x.st)});
 var h='<div class="card" id="ch-st"><div class="row" style="margin-bottom:8px"><b>Sous-traitants</b><span style="font-size:12px;color:var(--muted)">'+(ids.length?ids.length+(ids.length>1?' viennent':' vient'):'personne de prévu')+'</span></div>';
 if(!ids.length)h+='<p class="hint" style="margin:4px 0 0">Un électricien, un plombier qui vient ? Ajoutez ses jours : il les reçoit par SMS, sans appli.</p>';
 ids.forEach(function(id){var t=P.de(id),J=P.jours(id,c.id);if(!t)return;
  h+='<div style="padding:10px 0;border-bottom:1px solid var(--line,rgba(127,127,127,.18))"><div style="display:flex;gap:10px;align-items:flex-start"><span class="cp-mi" title="'+esc(t.m)+'">'+metSvg(metDe(t.m))+'</span><span style="min-width:0"><b>'+esc(t.n)+'</b><br><small style="color:var(--muted)">'+esc(t.m)+' · '+J.map(function(e){var d=new Date(e.d+'T12:00:00');return JC[d.getDay()]+' '+d.getDate()+' '+MC[d.getMonth()]}).join(', ')+'</small></span></div>'+
   '<button type="button" class="btn" data-stsms="'+esc(id)+'" style="width:100%;margin-top:8px">Lui envoyer ses jours par SMS</button></div>'});
 if(c.st!=='done')h+='<button type="button" class="btn" id="ch-stadd" style="width:100%;margin-top:12px">Faire venir un sous-traitant</button>';
 return h+'</div>'}
function voirPlanning(d){X.go('planning');try{if(X.calWeek)X.calWeek(new Date((d||X.iso(X.TODAY))+'T12:00:00'));var s=document.getElementById('seg-semaine');if(s)s.click();if(X.renderCalWeek)X.renderCalWeek()}catch(_){}}

function lier(c){var id=c.id;
 /* planning du chantier */
 $$('#chx [data-eqj]').forEach(function(b){b.addEventListener('click',function(){eqcJour(c,b.dataset.eqj)})});
 var eqp=$('#cheq-prev');if(eqp)eqp.addEventListener('click',function(){eqcPrev(c)});
 if(window.PCLISTE)PCLISTE.lier($('#ch-liste'),c.id,function(){recharger('agenda','#ch-liste')});
 var aga=$('#ch-agadd');if(aga)aga.addEventListener('click',function(){if(window.PCPLAN&&PCPLAN.fiche)PCPLAN.fiche({ty:'chantier',ch:id,d:X.iso(X.TODAY)})});
 var sta=$('#ch-stadd');if(sta)sta.addEventListener('click',function(){if(window.PCPLAN&&PCPLAN.fiche)PCPLAN.fiche({ty:'st',ch:id,d:X.iso(X.TODAY)})});
 $$('#chx [data-stsms]').forEach(function(b){b.addEventListener('click',function(){PCPLAN.st.sms(b.dataset.stsms,id)})});
 var agv=$('#ch-agvoir');if(agv)agv.addEventListener('click',function(){var L=evsCh(c),T=X.iso(X.TODAY),n=L.filter(function(e){return e.d>=T})[0];voirPlanning(n?n.d:null)});
 $$('#chx [data-agd]').forEach(function(b){b.addEventListener('click',function(){voirPlanning(b.dataset.agd)})});
 if($('#chx .chag')||$('#chx .chag2'))agLier(c);
 $$('#chx [data-aller]').forEach(function(b){b.addEventListener('click',function(){ouvrir(id,b.dataset.aller)})});
 if(ong||rfOn()){$$('#chx [data-chscan]').forEach(function(b){b.addEventListener('click',function(){scanDirect(c)})})}
 $$('#chx [data-chsv]').forEach(function(b){b.addEventListener('click',function(){scanVoir(c,b.dataset.chsv)})});
 $$('#chx [data-chall]').forEach(function(b){b.addEventListener('click',function(){tuilesTout(c,b.dataset.chall)})});
 $$('#chx [data-chcreer]').forEach(function(b){b.addEventListener('click',function(){creerFenetre(c,b.getAttribute('data-chcreer')==='v')})});
  $$('#chx [data-rfr]').forEach(function(b){b.addEventListener('click',function(){rentaOuvre(c,b.dataset.rfr)})});
 $$('#chx [data-finlq]').forEach(function(b){b.addEventListener('click',function(){var n=lqNb(c);X.toast('Cliky lit '+(n>1?n+' documents':'le document'),'Vous pouvez continuer ailleurs : les lignes arrivent toutes seules dans les Finances.')})});$$('#chx [data-finrel2]').forEach(function(b){b.addEventListener('click',function(){var Z=PCMARGE.detail(c);relireFin(c,Z?Z.aLire:[])})});
 if(rfOn()){requestAnimationFrame(chSerre);setTimeout(chSerre,600);var vdo=$('#ch-vdos');if(vdo&&window.MutationObserver)new MutationObserver(function(){requestAnimationFrame(chSerre)}).observe(vdo,{childList:true})}
 $$('#chx [data-eqt]').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.eqt==='conv'&&rfOn()){EQT='conv';ouvrir(cur,'conv');return}EQT=b.dataset.eqt;var v=$('#chx .cp-vues');if(v)v.setAttribute('data-t',EQT);$$('#chx .cp-tabs [data-eqt]').forEach(function(x){x.setAttribute('aria-selected',String(x.dataset.eqt===EQT))});
   if(!b.closest('.cp-tabs')){var tg=$('#chx .cp-v-'+EQT);if(tg)tg.scrollIntoView({behavior:'smooth',block:'start'})}})});
 var mm=$('#chx .ch-mini [aria-selected="true"]');if(mm){var pm=mm.parentNode;pm.scrollLeft=mm.offsetLeft-pm.offsetLeft-pm.clientWidth/2+mm.offsetWidth/2}
 $$('#chx [data-eqa]').forEach(function(b){b.addEventListener('click',function(){var a=b.dataset.eqa;if(a==='rel')relancer(c);else ficheRes(c,+a.split(':')[1])})});
 $$('#chx [data-eqs]').forEach(function(b){b.addEventListener('click',function(){EQSW=b.dataset.eqs;var v=$('#chx .cp-sws');if(v)v.setAttribute('data-s',EQSW);$$('#chx [data-eqs]').forEach(function(x){x.setAttribute('aria-selected',String(x===b))})})});
 $$('#chx [data-cact]').forEach(function(b){b.addEventListener('click',function(){action(c,b.dataset.cact)})});
 $$('#chx [data-chdos]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.chdos;if(X.cf&&X.cf.ficheClient)X.cf.ficheClient(k);else X.openDossier(k)})});
 /* travaux */
 var LG=function(i){i=String(i);if(i.charAt(0)==='s'){var sp=(c.sup||[]).filter(function(x){return 's'+x.id===i})[0];return sp?{v:function(){return +sp.v||0},mv:function(v){sp.v=v},lk:function(k){sp.k=k}}:null}
  var o=c.ouv[+i];return o?{v:function(){return o[2]},mv:function(v){o[2]=v},lk:function(k){o[3]=k}}:null};
 $$('#chx [data-omod]').forEach(function(b){b.addEventListener('click',function(){var i=b.dataset.omod,L=LG(i);if(!L)return;edit={i:i,v:L.v()};recharger('trav')})});
 $$('#chx [data-odeb]').forEach(function(b){b.addEventListener('click',function(){var i=b.dataset.odeb,L=LG(i);if(!L)return;if(b.dataset.arm){L.lk(false);saveCH();edit={i:i,v:L.v()};recharger('trav');return}b.dataset.arm='1';b.lastChild.textContent='Encore pour débloquer';setTimeout(function(){if(b.isConnected){delete b.dataset.arm;b.lastChild.textContent='Validée'}},3500)})});
 var setV=function(v){edit.v=Math.max(0,Math.min(100,v));var o=$('#chx .ch-ed');if(!o)return;var vb=o.querySelector('.v b');if(vb)vb.textContent=edit.v+' %';var row=o.closest('.ch-o');row.querySelector('.pc').textContent=edit.v+' %';row.querySelector('.prog i').style.width=edit.v+'%';$('#ch-rg').value=edit.v;$('#ch-rg').style.setProperty('--p',edit.v+'%');$$('#chx [data-eq]').forEach(function(x){x.setAttribute('aria-pressed',String(+x.dataset.eq===edit.v))})};
 $$('#chx [data-ev]').forEach(function(b){b.addEventListener('click',function(){setV(edit.v+(+b.dataset.ev))})});
 $$('#chx [data-eq]').forEach(function(b){b.addEventListener('click',function(){setV(+b.dataset.eq)})});
 var rg=$('#ch-rg');if(rg)rg.addEventListener('input',function(){setV(+rg.value)});
 var en1=$('#ch-eno');if(en1)en1.addEventListener('click',function(){edit=null;recharger('trav')});
 var ok=$('#ch-eok');if(ok)ok.addEventListener('click',function(){var L2=LG(edit.i);if(!L2){edit=null;return recharger('trav')}var av=L2.v(),nv=edit.v;L2.mv(nv);L2.lk(true);edit=null;c.pointTxt=null;if(nv!==av){c.pointSent=false;prevenir=1}saveCH();attente('av');var na=avc(c);if(X.updPin)X.updPin(c,na);if(c.st==='start'&&na>0){c.st='run';saveCH()}recharger('trav',prevenir!=null?'#ch-prev':null);X.toast('Avancement : '+na+' %','Ligne validée et bloquée.');});
 var pn=$('#ch-pno');if(pn)pn.addEventListener('click',function(){prevenir=null;c.pointSent=true;saveCH();recharger('trav');X.toast('Client non prévenu','Vous pourrez lui envoyer un point plus tard.');});
 var po=$('#ch-poui');if(po)po.addEventListener('click',function(){prevenir=null;c.pointTxt=null;recharger('trav','#ch-pt');var t=$('#ch-ptt');if(t)t.focus();});
 var pt=$('#ch-ptt');if(pt)pt.addEventListener('input',function(){c.pointTxt=pt.value;saveCH()});
 var pr=$('#ch-ptr');if(pr)pr.addEventListener('click',function(){c.pointTxt=null;saveCH();recharger('trav','#ch-pt')});
 var ps=$('#ch-pts');if(ps)ps.addEventListener('click',function(){var o=dos(c)||{};c.pointTxt=$('#ch-ptt').value;saveCH();
  envoiFen('Point du jour',c.n,{tel:o.tel||'',mail:o.mail||''},'Point du jour · '+c.n,c.pointTxt,function(){c.pointSent=true;saveCH();if(X.renderTodo)X.renderTodo();setTimeout(function(){recharger('trav','#ch-pt')},400)})});
 var at=$('#ch-avt');if(at)at.addEventListener('click',function(){c.avis.on=!c.avis.on;saveCH();recharger('trav','#ch-avis')});
 var sa=$('#ch-supadd');if(sa)sa.addEventListener('click',function(){supFen(c,null)});
 $$('#chx [data-supm]').forEach(function(b){var go=function(){var sp=(c.sup||[]).filter(function(x){return x.id===b.dataset.supm})[0];if(sp)supFen(c,sp)};b.addEventListener('click',go);b.addEventListener('keydown',function(e){if(e.key==='Enter')go()})});
 $$('#chx [data-avq]').forEach(function(b){b.addEventListener('click',function(){c.avis.quand=b.dataset.avq;saveCH();recharger('trav','#ch-avis');X.toast('Demande d\'avis Google',QUAND.filter(function(q){return q[0]===c.avis.quand})[0][1].replace(' (conseillé)','')+'.')})});
 /* finances */
 $$('#chx [data-pf]').forEach(function(b){b.addEventListener('click',function(){preFacture(c,b.dataset.pf)})});
 var sr=$('#sit-reg');if(sr)sr.addEventListener('click',function(){sitReglages(c)});
 $$('#chx [data-fact]').forEach(function(b){b.addEventListener('click',function(){X.openFact(c,+b.dataset.fact)})});
 $$('#chx [data-mo]').forEach(function(b){b.addEventListener('click',function(){c.mo.reel=Math.max(0,c.mo.reel+(+b.dataset.mo));saveCH();recharger('fin','#ch-cout')})});
 $$('#chx [data-addfact]').forEach(function(b){b.addEventListener('click',function(){var card=$('#ch-cout');card.insertAdjacentHTML('beforeend','<div class="airead" style="margin-top:10px"><span class="spin"></span>Lecture du bon de livraison…</div>');setTimeout(function(){c.fact.push({n:'Placo Dauphiné',ty:'Bon de livraison',ref:'[n° de BL]',d:'à l\'instant',tot:31.30,L:[['Enduit à joint · sac de 25 kg','1 u','1 u','ok'],['Bande armée d\'angle','1 rouleau','1 rouleau','ok']]});c.reel.push(['Placo Dauphiné · bon de livraison','31,30']);c.four.forEach(function(x){if(/Bande armée|Enduit/.test(x[0]))x[2]='livré'});saveCH();attente('fact');recharger('fin','#ch-cout');X.toast('Bon de livraison lu et rapproché','2 lignes livrées · coût du chantier mis à jour.');},1500)})});
 /* fournitures */
 var FST=X.FST||['à prévoir','prix demandé','commandé','livré','pris au dépôt'];
 $$('#chx [data-fchk]').forEach(function(b){b.addEventListener('change',function(){var x=c.four[+b.dataset.fchk];x[2]=b.checked?(x[2]==='pris au dépôt'?x[2]:'livré'):'à prévoir';if(b.checked)fourComplet(x);if(x[5])c.fst[x[5]]=x[2];saveCH();attente('four');recharger('four','#ch-four')})});
 $$('#chx [data-fst]').forEach(function(b){b.addEventListener('click',function(){var x=c.four[+b.dataset.fst];x[2]=FST[(FST.indexOf(x[2])+1)%FST.length];if(x[2]==='livré'||x[2]==='pris au dépôt')fourComplet(x);if(x[5])c.fst[x[5]]=x[2];saveCH();recharger('four','#ch-four')})});
 /* 9/12 : « N manquantes · à réclamer » sous l'article = relancer le fournisseur ou prévoir la livraison */
 $$('#chx [data-fmq]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();var x=c.four[+b.dataset.fmq];if(x)reclamer(c,[x])})});
 var ff=$('#ch-ff');if(ff){ff.addEventListener('submit',function(e){e.preventDefault();var a=$('#ch-fa').value.trim(),q=$('#ch-fq').value.trim();if(!a)return;var fu=(($('#ch-fq').placeholder||'').match(/\(([^)]+)\)/)||[])[1];if(q&&fu&&/^[\d\s,.]+$/.test(q))q+=' '+fu;(c.cote?(c.extra=c.extra||[]):c.four).push([a,q||'1 u','à prévoir','main']);saveCH();attente('four');recharger('four','#ch-ff');X.toast('Ajouté aux fournitures',a+(q?' · '+q:''));});
  /* 7/12 Cyril : « Ajouter » de la barre d'outils = Article (produits proposés) puis Quantité à la molette, puis ajouté */
  var fa=$('#ch-fa'),fq=$('#ch-fq'),fad=$('#ch-fadd'),fAj=false;
  if(fad&&fa&&fq){fad.addEventListener('click',function(){fAj=true;fa.value='';fq.value='';fq.placeholder='Qté';window.PCSaisie?PCSaisie.ouvre(fa):fa.focus()});
   fa.addEventListener('pc-sxferme',function(e){if(!fAj)return;if(!e.detail.garde){fAj=false;return}setTimeout(function(){if(fAj&&fa.value.trim()&&!fq.classList.contains('sx-cible')&&window.PCSaisie)PCSaisie.ouvre(fq)},60)});
   fq.addEventListener('pc-sxferme',function(e){if(!fAj)return;fAj=false;if(!e.detail.garde){fa.value='';fq.placeholder='Qté';return}setTimeout(function(){ff.requestSubmit?ff.requestSubmit():ff.dispatchEvent(new Event('submit',{cancelable:true}))},30)})}
  suggerer($('#ch-fa'),$('#ch-fsug'),function(p){$('#ch-fa').value=p.d;var q=$('#ch-fq');if(q){if(p.u&&!q.value)q.placeholder='Qté ('+p.u+')';q.focus()}});}
 var fc=$('#ch-fcalc');if(fc)fc.addEventListener('click',function(){window.fcalcOn=!window.fcalcOn;recharger('four','#ch-four')});
 requestAnimationFrame(fourLstFit);setTimeout(fourLstFit,350);
 requestAnimationFrame(fourOuv);setTimeout(fourOuv,350);
 [['#ch-flist',true],['#ch-fback',false]].forEach(function(z){var e=$(z[0]);if(e)e.addEventListener('click',function(){window.flistOn=z[1];recharger('four')})});
 var fsc=$('#ch-fscan');if(fsc)fsc.addEventListener('click',function(){scanDirect(c,'bl',{bl:1})});/* 7/12 Cyril : avec Cliky, scanner le bon de livraison depuis les Fournitures */
 var fv=$('#ch-fv');if(fv&&X.dicter)fv.addEventListener('click',function(){X.dicter(3)});
 var fdp=$('#ch-fdp');if(fdp)fdp.addEventListener('click',function(){var L=c.four.filter(function(x){return x[2]==='à prévoir'});/* 8/12 Cyril « toutes les fenêtres en tuiles » : le fournisseur en tuile noire (choix dans une fenêtre), chaque article en tuile */
  if(rfOn()){var SP=['pd','nim'],sp0=SP[0],tuF=function(k){return '<span class="rs-i">'+SVG(PW.truck)+'</span><b>'+esc((X.SUP[k]||{}).n||k)+'</b><small>Fournisseur · toucher pour changer</small><span class="iv-d"><q>Ni vos prix de vente ni votre marge. Vous relisez, puis elle part de votre adresse.</q></span>'};
   X.xopen('Demande de prix',L.length+' article'+(L.length>1?'s':'')+' · '+c.n,'<input type="hidden" id="fd-sup" value="'+sp0+'"><div class="rs-q iv-p"><button type="button" class="rs-t rs-b on" id="fd-supb">'+tuF(sp0)+'</button>'+L.map(function(x){return '<div class="rs-t rs-b iv-nb"><span class="rs-i">'+SVG(PW.box)+'</span><b>'+esc(x[0])+'</b><small>'+esc(x[1])+'</small></div>'}).join('')+'</div>',
    '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="fd-go">Envoyer</button>',function(){
    $('#fd-supb').addEventListener('click',function(){var cur=$('#fd-sup').value;X.xopen('Fournisseur',c.n,'<div class="rs-q iv-p">'+SP.map(function(k){return '<button type="button" class="rs-t rs-b'+(k===cur?' on':'')+'" data-fsp="'+k+'"><span class="rs-i">'+SVG(PW.truck)+'</span><b>'+esc((X.SUP[k]||{}).n||k)+'</b><small>'+(k===cur?'choisi':'')+'</small></button>'}).join('')+'</div>','<button class="btn" data-xclose>Retour</button>',function(){
     $$('#xsheet [data-fsp]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.fsp;X.xretour();setTimeout(function(){var h=$('#fd-sup'),t=$('#fd-supb');if(h)h.value=k;if(t)t.innerHTML=tuF(k)},60)})})},true)});
    $('#fd-go').addEventListener('click',function(){var sp=$('#fd-sup').value,DP=X.DP;DP.unshift({id:'DP-0'+(14+DP.length-3),sup:sp,dos:c.dos||'alpes',st:'wait',sent:'à l\'instant',since:'0 h',items:L.map(function(x){return[x[0],x[1]]})});L.forEach(function(x){x[2]='prix demandé';if(x[5])c.fst[x[5]]='prix demandé'});X.saveDP();saveCH();if(X.renderFour)X.renderFour();X.xclose();recharger('four');X.toast('Demande de prix envoyée',X.SUP[sp].n+' · ProClik surveille la réponse.');attente('dp')})});return}
  X.xopen('Demande de prix','Préparée à partir des fournitures de '+c.n,'<label class="field">Fournisseur<select id="fd-sup"><option value="pd">Placo Dauphiné</option><option value="nim">Négoce Isère Matériaux</option></select></label><div class="mail">'+L.map(function(x){return '• '+esc(x[0])+' · '+esc(x[1])}).join('\n')+'</div><p class="hint">Ni vos prix de vente ni votre marge. Vous relisez, puis elle part de votre adresse.</p>','<button class="btn" data-xclose>Annuler</button><button class="btn go" id="fd-go">Envoyer depuis ma messagerie</button>',function(){$('#fd-go').addEventListener('click',function(){var sp=$('#fd-sup').value,DP=X.DP;DP.unshift({id:'DP-0'+(14+DP.length-3),sup:sp,dos:c.dos||'alpes',st:'wait',sent:'à l\'instant',since:'0 h',items:L.map(function(x){return[x[0],x[1]]})});L.forEach(function(x){x[2]='prix demandé';if(x[5])c.fst[x[5]]='prix demandé'});X.saveDP();saveCH();if(X.renderFour)X.renderFour();X.xclose();recharger('four');X.toast('Demande de prix envoyée',X.SUP[sp].n+' · ProClik surveille la réponse.');attente('dp');})})});
 if(window.PCPLAN&&PCPLAN.lierLiv)PCPLAN.lierLiv(c);
 lierEquipe(c);
 /* notes, photos, documents */
 var na=$('#ch-nadd');if(na)na.addEventListener('click',function(){noteSheet(c)});
 lierMat(c);
 var pa=$('#ch-padd');if(pa)pa.addEventListener('click',function(){photoSheet(c)});if(ong==='photo'&&rfOn())phLier(c);
 $$('#chx [data-chvrai]').forEach(function(b){b.addEventListener('click',function(){actionVrai(c,b.dataset.chvrai)})});
 $$('#chx [data-chnew]').forEach(function(b){b.addEventListener('click',function(){var t=b.dataset.chnew;if((t==='ac'||t==='fact')&&!c.fin.ht){X.toast('Créez d\'abord le devis','La facture reprend les lignes du devis.');return}preFacture(c,t==='fact'?'solde':t)})});
 $$('#chx [data-cdoc]').forEach(function(b){b.addEventListener('click',function(){voirDoc(c,b.dataset.cdoc)})});
 $$('#chx [data-odoc]').forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.odoc.split('|');X.openDoc(p[0],p[1])})});}

/* ---------- Entreprises du chantier (idée de Cyril du 18/11) ----------
   Un architecte, ou une entreprise avec plusieurs salariés, invite les entreprises qui travaillent sur ce chantier.
   Elles reçoivent un lien par SMS, sans appli : elles voient leurs jours, le plan, les documents et la conversation, jamais les prix.
   Tout le monde lit la même conversation ; ce qui est décidé est épinglé en haut. Ici tout est en démonstration : rien n'est envoyé. */
function part(c){if(c.part)return c.part;
 c.part=c.id==='alpes'?{ent:[{id:'st-elec',n:'Élec Belledonne',m:'Électricien',ic:'elec',vu:'vu ce matin',code:'7K4M',par:'sms'},{id:'st-plomb',n:'Plomberie du Vercors',m:'Plombier',ic:'plomb',vu:'vu hier',code:'Q2P9',par:'mail'}],
  msgs:[{de:'moi',t:'Faux plafond : dalles 60 × 60 blanches, validé avec le client.',h:'lun. 12/10 · 9 h 05',epi:1,lu:2},
   {de:'st-elec',t:'Je passe jeudi pour les spots. Le plafond doit être fermé côté accueil avant.',h:'mer. 14/10 · 18 h 20',lu:2},
   {de:'st-plomb',t:'Rien au plafond pour moi, je viens seulement pour le lavabo de l\'accueil.',h:'jeu. 15/10 · 8 h 10',lu:2}],nl:2}
  :{ent:[],msgs:[],nl:0};
 return c.part}
/* Icône du métier (Cyril 19/11) : choisie toute seule d'après le métier tapé, modifiable ; la même partout (conversation, planning, chantier) */
var MET=[
 ['elec','Électricité',/elec|élec/i,'<path d="M13 3 6 13.5h5L10 21l7-10.5h-5z"/>'],
 ['plomb','Plomberie',/plomb|sanit/i,'<path d="M12 3.5s5.5 6.2 5.5 10.2A5.5 5.5 0 0 1 6.5 13.7C6.5 9.7 12 3.5 12 3.5z"/>'],
 ['placo','Plâtrerie',/pl[aâ]tr|placo|plaqu|isol|cloison/i,'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M10 4v16M14 4v16"/>'],
 ['peint','Peinture',/peint|d[ée]co/i,'<rect x="4" y="4" width="13" height="6" rx="1.5"/><path d="M17 7h2.5v5H11v3"/><rect x="9.5" y="15" width="3" height="6" rx="1"/>'],
 ['carre','Carrelage',/carrel|fa[iï]enc/i,'<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M4 12h16M12 4v16"/>'],
 ['menu','Menuiserie',/menuis|fen[eê]tr|porte|bois/i,'<path d="M6 21V4h12v17M3.5 21h17"/><circle cx="14.8" cy="12.5" r=".9" fill="currentColor"/>'],
 ['maco','Maçonnerie',/ma[cç]on|gros/i,'<path d="M3 8h18M3 13h18M3 18h18M8 8v5M15 8v5M11 13v5M18 13v5M5 13v5"/><path d="M3 4h18v16H3z"/>'],
 ['clim','Chauffage, clim',/clim|chauff|pompe|ventil/i,'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>'],
 ['toit','Toiture',/toit|couvr|charpent|zing/i,'<path d="M3 13 12 5l9 8"/><path d="M6 11v8h12v-8"/>'],
 ['sol','Sols',/sol|parquet|moquet|lino/i,'<path d="M3 17 9 7h12l-6 10z"/><path d="M7 10.5h12M5 14h12"/>'],
 ['archi','Architecte',/archi|ma[iî]tre|bureau/i,'<path d="M4 20 12 4l8 16"/><path d="M7.5 13h9"/>'],
 ['autre','Autre',/./,'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16v4h4l5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4z"/>']];
function metDe(m){for(var i=0;i<MET.length-1;i++)if(MET[i][2].test(m||''))return MET[i][0];return 'autre'}
function metSvg(k){var x=MET.filter(function(y){return y[0]===k})[0]||MET[MET.length-1];return I(x[3])}
function icEnt(e){return metSvg(e&&(e.ic||metDe(e.m)))}
/* Accès des entreprises : un code par entreprise, valable jusqu'à la date choisie (fin du chantier par défaut) */
function addJ(iso,n){var d=new Date(iso+'T12:00:00');d.setDate(d.getDate()+n);return X.iso(d)}
function auj(){return X.iso(X.TODAY||new Date())}
function finCh(c){return c.d2||(c.id==='alpes'?PCDEMO.sh('2026-10-19'):addJ(auj(),30))}
function accesFin(c){var P=part(c);if(!P.fin)P.fin=finCh(c);return P.fin}
function codeNeuf(){var A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r='';for(var i=0;i<4;i++)r+=A[Math.floor(Math.random()*A.length)];return r}
function joursAvant(iso){return Math.round((new Date(iso+'T12:00:00')-new Date(auj()+'T12:00:00'))/864e5)}
function nonLus(c){return c.part?c.part.nl||0:(c.id==='alpes'?2:0)}
function qui(c,de){if(de==='moi')return {n:'Vous',m:''};if(de==='cli')return entDe(c,'cli');var e=part(c).ent.filter(function(x){return x.id===de})[0];return e||{n:'Entreprise',m:''}}
function ini(n){return String(n||'?').split(/\s+/).filter(function(w){return w&&!/^(du|de|des|la|le|les|et)$/i.test(w)}).map(function(w){return w[0]}).join('').slice(0,2).toUpperCase()}
function msgHTML(c,x,i){var q=qui(c,x.de),moi=x.de==='moi',hh=String(x.h||'').split(' · '),n=part(c).ent.length,tous=n&&(x.lu||0)>=n;
 return '<div class="cp-m'+(moi?' moi':'')+'">'+(moi?'':'<span class="cp-av" title="'+esc(q.m||'')+'">'+icQ(q)+'</span>')+'<div class="cp-c">'+(moi?'':'<span class="cp-n">'+esc(q.n)+(q.m?' <small>'+esc(q.m)+'</small>':'')+'</span>')+
  '<div class="cp-r"><p class="cp-bu">'+esc(x.t)+'</p>'+(x.epi||part(c).termine?'':'<button type="button" class="cp-pin" data-cpepi="'+i+'" aria-label="Épingler comme décision" title="Épingler comme décision">'+IC.epingle+'</button>')+'</div>'+
  '<span class="cp-h">'+esc(hh[1]||hh[0]||'')+' · <span class="'+(tous?'ok':'')+'">'+(tous?'✓✓ lu par tous':x.lu?'✓ lu par '+x.lu+' sur '+n:'✓ envoyé')+'</span>'+(x.epi?' · <span class="la">épinglé</span>':'')+'</span></div></div>'}
function jourDe(h){return String(h||'').split(' · ')[0]}
var EQT=null;
/* 24/11 (Cyril : revoir le chantier partagé) : en tête ce qu'il faut faire ; puis 3 onglets (Conversation, Réserves, Entreprises) au lieu d'une longue page ;
   sur iPad couché / PC, conversation à gauche, réserves et entreprises à droite ; « Chantier terminé » tout en bas, discret. */
function eqAFaire(c,nl){var R=resL(c),P=part(c),L=[],cv=R.filter(function(r){return r.st==='corr'}),ov=R.filter(function(r){return r.st==='ouv'}),vieux=ov.filter(function(r){return resJours(r)>=7});
 if(cv.length)L.push(['val:'+R.indexOf(cv[0]),cv.length+(cv.length>1?' réserves corrigées à valider':' réserve corrigée à valider'),'Valider']);
 if(vieux.length){var mx=Math.max.apply(null,vieux.map(resJours));L.push(['rel',vieux.length+(vieux.length>1?' réserves à corriger':' réserve à corriger')+' depuis '+mx+' jours','Relancer'])}
 if(nl)L.push(['conv',nl>1?nl+' nouveaux messages':'1 nouveau message','Lire']);
 var fin=accesFin(c),jf=joursAvant(fin);if(P.ent.length&&!P.termine&&jf<=3)L.push(['ent',jf<0?'Accès des entreprises dépassé':'Accès des entreprises jusqu\'au '+dt(fin),'Prolonger']);
 return '<div class="card cp-af"><div class="cp-af-h"><b>À faire sur ce chantier partagé</b>'+(L.length?'<span class="ch-etat pb2">'+L.length+' à régler</span>':'<span class="ch-etat ok">À jour ✓</span>')+'</div>'+
  (L.length?'<div class="cp-af-l">'+L.map(function(x){return '<button type="button" '+(/^(val|rel)/.test(x[0])?'data-eqa':'data-eqt')+'="'+x[0]+'"><span class="tx">'+esc(x[1])+'</span><span class="ch-vb">'+x[2]+'</span></button>'}).join('')+'</div>':'<p class="hint" style="margin:6px 0 0">Rien à valider ni à relancer.</p>')+'</div>'}
function relancer(c){var R=resL(c).filter(function(r){return r.st==='ouv'&&resJours(r)>=7&&r.ent&&r.ent!=='moi'}),par={};
 R.forEach(function(r){(par[r.ent]=par[r.ent]||[]).push(r)});
 /* 8/12 Cyril : toutes les fenêtres en tuiles. Une tuile par entreprise à relancer ; la toucher écrit son message */
 if(rfOn()){var K0=Object.keys(par);if(!K0.length){X.toast('Personne à relancer','Aucune réserve ouverte depuis plus de 7 jours.');return}
  X.xopen('Relancer pour les réserves',c.n+' · un message déjà écrit pour chacun',agGrilleT(K0.map(function(k){var e=entDe(c,k),L=par[k],vx=Math.max.apply(null,L.map(resJours));return '<button type="button" class="rs-t rs-b" data-rsr="'+esc(k)+'"><span class="rs-i">'+icQ(e)+'</span><b>'+esc(e.n)+'</b><small>'+L.length+' réserve'+(L.length>1?'s':'')+' · depuis '+vx+' j</small><span class="iv-d"><q>'+esc(L.map(function(r){return r.t||r.q||'Réserve'}).join(', '))+'</q></span></button>'})),'<button class="btn" data-xclose>Annuler</button>',function(){
   $$('#xsheet [data-rsr]').forEach(function(b){b.addEventListener('click',function(){prevRes(c,par[b.dataset.rsr],'rel',true)})})},!!document.querySelector('#xsheet.on'));return}
 var h='<p class="hint" style="margin:0 0 10px">Un message déjà écrit pour chacun, avec la liste de ses réserves : vous l’envoyez par SMS ou par e-mail.</p><div class="cp-af-l">'+Object.keys(par).map(function(k){var e=entDe(c,k);
   return '<div class="cp-rel"><span class="cp-mini">'+icQ(e)+'</span><span class="tx"><b>'+esc(e.n)+'</b><small>'+par[k].map(function(r){return esc(r.t||r.q||'Réserve')+' · '+resJours(r)+' j'}).join('<br>')+'</small></span></div>'}).join('')+'</div>';
 X.xopen('Relancer pour les réserves',c.n,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="rel-ok">Écrire les messages</button>',function(){
  var ok=$('#rel-ok');if(ok)ok.addEventListener('click',function(){var K=Object.keys(par);if(K.length===1){prevRes(c,par[K[0]],'rel',true);return}
   X.xopen('Relancer qui ?',c.n,'<div class="rs-q iv-p">'+K.map(function(k){var e=entDe(c,k);return '<button type="button" class="rs-t rs-b" data-rsr="'+esc(k)+'"><span class="rs-i">'+icQ(e)+'</span><b>'+esc(e.n)+'</b><small>'+par[k].length+' réserve'+(par[k].length>1?'s':'')+'</small></button>'}).join('')+'</div>','<button class="btn" data-xclose>Retour</button>',function(){
    $$('[data-rsr]').forEach(function(b){b.addEventListener('click',function(){prevRes(c,par[b.dataset.rsr],'rel',true)})})},true)})})}
function equipe(c){if(rfOn()&&!CVSEUL&&!ENTSEUL)return eqTuiles(c);var P=part(c),E=P.ent,M=P.msgs,nl0=nonLus(c),ncli=(cliDe(c)||{}).nl||0;if(!ENTSEUL){P.nl=0;saveCH()}
 var h='<div class="card" id="cp-ent"><div class="row cp-ent-h" style="margin-bottom:8px"><b>Les entreprises sur ce chantier</b>'+(c.st!=='done'&&!P.termine?'<button type="button" class="cp-inv-p" id="cp-inv">'+IC.plus+'Inviter</button>':'<span style="font-size:12px;color:var(--muted)">'+(E.length?E.length+' invitée'+(E.length>1?'s':''):'aucune')+'</span>')+'</div>';
 if(!E.length)h+='<p class="hint" style="margin:4px 0 0">Invitez les entreprises qui travaillent ici. Elles reçoivent un lien par SMS, sans appli, et retrouvent tout au même endroit.</p>';
 var fin=accesFin(c),jf=joursAvant(fin);
 if(E.length&&!P.termine&&jf<=3)h+='<div class="cp-rap"><b>'+(jf<0?'L\'accès des entreprises est dépassé':'Le chantier se termine '+(jf===0?'aujourd\'hui':jf===1?'demain':dt(fin)))+'</b><small>Les entreprises gardent l\'accès jusqu\'au '+dt(fin)+'.</small><div class="cp-rb"><button type="button" class="btn" id="cp-pro">Prolonger d\'une semaine</button><button type="button" class="btn" id="cp-fin1">Chantier terminé</button></div></div>';
 E.forEach(function(e,i){var off=offE(c,e),garde=P.termine&&!e.coupe&&!off;h+='<button type="button" class="cp-e'+(off?' off':'')+'" data-cpe="'+i+'"><span class="cp-mi">'+icEnt(e)+'</span><span class="tx"><b>'+esc(e.n)+'</b><small>'+esc(e.m)+' · '+(garde?'accès gardé : '+resOuv(c,e.id)+' réserve à lever':off?'accès terminé'+(moyNote(e)?' · <span class="cp-moy">★ '+String(moyNote(e)).replace('.',',')+'</span>':P.termine?' · <span class="cp-moy">à noter</span>':''):esc(e.vu||'invitation envoyée')+' · jusqu\'au '+dt(fin))+'</small></span><span class="cp-go">›</span></button>'});
 h+=cliRow(c);
 if(P.termine)h+='<p class="hint" style="margin:10px 0 0">Chantier terminé : les accès sont coupés (sauf pour qui a encore une réserve à lever), et chaque entreprise a reçu le récapitulatif par e-mail (décisions, plans, conversation). Touchez une entreprise pour lui donner votre note, que vous seul verrez.</p>';
 
 /* Ce que les invités voient en plus (Cyril 24/11) : le plan (dessin seul, sans prix) et les photos du chantier. */
 if((E.length||P.cli)&&!P.termine){var pl=planDe(c.dos);if(pl){var sv=planSVG(pl.plan);if(sv&&sv!==P.planSvg){P.planSvg=sv;saveCH()}}
  if(E.length)h+='<p class="hint" style="margin:14px 0 0">Avec les entreprises invitées (le client a ses propres réglages, dans sa fiche) :</p><div class="cp-par" style="margin-top:8px;display:grid;gap:14px"><div class="ch-sw"><span>Partager le plan<small>'+(pl?'Le dessin seul, sans aucun prix. Lecture seule.':'Pas encore de plan pour ce chantier.')+'</small></span><button type="button" class="ch-tg" role="switch" aria-checked="'+(P.pPlan!==0)+'" id="cp-ppl" aria-label="Partager le plan avec les entreprises"></button></div>'+
   '<div class="ch-sw"><span>Partager les photos<small>'+((c.ph||[]).length?(c.ph.length+' photo'+(c.ph.length>1?'s':'')+' du chantier'):'Les photos que vous ajouterez au chantier')+'</small></span><button type="button" class="ch-tg" role="switch" aria-checked="'+(P.pPh!==0)+'" id="cp-pph" aria-label="Partager les photos avec les entreprises"></button></div></div>'}
 if(E.length&&!P.termine)h+='<button type="button" class="cp-lien" id="cp-voir">'+IC.oeil+'<span>Voir ce qu\'elles voient</span></button>';
 var finB=E.length&&!P.termine&&jf>3?'<div class="cp-finbas"><button type="button" class="cp-fin cp-lien" id="cp-fin2">Chantier terminé : couper les accès</button></div>':'';
 h+='</div>';var hEnt=h,hRes=resCard(c);h='';
 if(E.length){
  var ord=M.map(function(x,i){return [x,i]}),epi=ord.filter(function(y){return y[0].epi}),aut=ord.filter(function(y){return !y[0].epi});
  var dj='',fil=M.map(function(x,i){var j=jourDe(x.h),sep=j!==dj?'<div class="cp-j"><span>'+esc(j==='À l\'instant'||/\d+ h/.test(j)?'Aujourd\'hui':j)+'</span></div>':'';dj=j;return sep+msgHTML(c,x,i)}).join('');
  var dec=M.filter(function(x){return x.epi});
  if(window.PCOPT&&PCOPT.actif('conversation')===false)return eqVue(c,nl0,'<div class="card">'+(window.PCTAG?PCTAG('conversation'):'')+'<p class="hint" style="margin:0">Une conversation par chantier avec toutes les entreprises invitées. Déjà dans le forfait TEAM et ARCHI, en option pour PRO : dites-le à Cyril.</p></div>',hRes,hEnt,finB,cliConv(c),ncli);
  h+='<div class="card" id="cp-fil">'+(window.PCTAG?PCTAG('conversation'):'')+''+
   (dec.length?'<div class="cp-dec"><span class="cp-dk">Ce qui est décidé</span>'+dec.map(function(x){return '<p>'+esc(x.t)+'<small>'+esc(qui(c,x.de).n)+' · '+esc(jourDe(x.h))+'</small></p>'}).join('')+'</div>':'')+
   '<div class="cp-fil">'+fil+'</div>'+
   (P.termine?'<p class="hint" style="margin:0">Chantier terminé : la conversation est archivée, plus personne ne peut écrire.</p>':luPar(c)+'<div class="cp-w"><textarea id="cp-t" rows="1" placeholder="Écrire à tout le chantier…"></textarea><button type="button" class="cp-ro pk" id="cp-mic" aria-label="Dicter">'+IC.micro+'</button><button type="button" class="cp-ro go" id="cp-send" aria-label="Envoyer à tous">'+I('<path d="M5 12h13M13 6l6 6-6 6"/>')+'</button></div>')+
   (P.termine?'':'<p class="hint" style="margin:10px 2px 0">Touchez '+IC.epingle.replace('<svg','<svg class="cp-ih"')+' sur un message pour le garder dans « Ce qui est décidé ».</p>')+'</div>';}
 return eqVue(c,nl0,h,hRes,hEnt,finB,cliConv(c),ncli)}
var EQSW='ch',CVSEUL=0,ENTSEUL=0;
/* 8/12 8h03 Cyril : « le look ne me plaît pas, pas au style du nouvel Espace » + « on y fait quoi ? » → la page en tuiles :
   bloc noir = ce qui est à régler ; plan en large ; À valider / À corriger / Levées ; Signaler / Réception / Invités. Chaque tuile ouvre sa fenêtre. */
function resVieux(c){return resL(c).filter(function(r){return r.st==='ouv'&&resJours(r)>=7&&r.ent&&r.ent!=='moi'})}
function eqTuiles(c){var R=resL(c),P=part(c),n=function(k){return R.filter(function(r){return r.st===k}).length},nc=n('corr'),no=n('ouv'),nv=n('val'),vx=resVieux(c).length,cli=cliDe(c),ni=P.ent.length+(cli?1:0);
 var t=function(k,ic,b,sm,dk,cl){return '<button type="button" class="ch-st'+(dk?' rf-dk':'')+(cl?' '+cl:'')+'" data-rtg="'+k+'"><span class="ch-sti">'+ic+'</span><b>'+b+'</b><small>'+sm+'</small></button>'};
 var I3=function(p){return I(p)};
 var h='<div class="ch-stg cp-tg" id="cp-tg">'+
  (R.length&&PIECES[c.id]?'<div class="ch-st cp-tplan" id="cp-tpl">'+planRes(c)+'</div><div class="cp-pop" id="cp-pop" hidden></div>':'')+
  t('corr',I3('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),nc?nc+' à valider':'À valider',nc?'corrigée'+(nc>1?'s':'')+', à vérifier':'rien à vérifier',nc>0)+
  t('ouv',I3('<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>'),no?no+' à corriger':'À corriger',vx?vx+' en retard':no?'en attente':'rien en attente',vx>0)+
  t('val',I3('<path d="M4 12.5l4 4L20 5"/><path d="M4 19h16"/>'),nv?nv+' levée'+(nv>1?'s':''):'Levées',R.length?nv+' sur '+R.length:'aucune réserve')+
  t('rec',IC.docs,'Réception',P.recep?'signée le '+esc(dt(P.recep.d)):c.st==='done'?'chantier terminé':'avec '+esc(cli?cli.n:'le client'))+
  '</div>'+(!P.termine||no+nc?'<button type="button" class="btn go cf-go" data-rtg="sig" data-outil="p" data-ol="Signaler" data-oi="plus" hidden><span class="lab"><span class="ic">'+IC.plus+'</span><span>Signaler</span></span></button>':'');
 return h}
function resListe(c,k){var R=resL(c),T={corr:'À valider',ouv:'À corriger',val:'Levées',plan:'Toutes les réserves'},I2=R.map(function(r,i){return i}).filter(function(i){return k==='plan'||R[i].st===k}),vx=k==='ouv'?resVieux(c).length:0;
 I2.sort(function(a,b){return RORD[R[a].st]-RORD[R[b].st]||resJours(R[b])-resJours(R[a])});
 /* 8/12 Cyril : toutes les fenêtres en tuiles. Une réserve = une tuile (qui corrige, où, depuis quand) */
 if(rfOn()&&k!=='plan'){var TT=I2.map(function(i){var r=R[i],e=entDe(c,r.ent),j=resJours(r);return '<button type="button" class="rs-t rs-b" data-cprs="'+i+'"><span class="rs-i">'+icQ(e)+'</span><b>'+esc(r.t||'Réserve')+'</b><small>'+esc(e.n)+(r.pc?' · '+esc(r.pc):'')+'</small><span class="iv-d">'+(k==='ouv'&&j?'<em>depuis '+j+' jour'+(j>1?'s':'')+'</em>':'<q>'+esc(RST[r.st][0])+'</q>')+'</span></button>'});
  if(!TT.length)TT=['<div class="rs-t rs-b vide"><span class="rs-i">'+IC.coche+'</span><b>'+(k==='corr'?'Rien à vérifier':k==='ouv'?'Aucune réserve en attente':'Aucune réserve levée')+'</b><small>Pour l\'instant</small></div>'];
  X.xopen(T[k]||'Réserves',c.n+(I2.length?' · '+I2.length+' réserve'+(I2.length>1?'s':''):''),agGrilleT(TT),(vx?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rl-rel">Relancer ('+vx+')</button>':'<button class="btn go" data-xclose>Fermer</button>'),function(){
   $$('#xsheet [data-cprs]').forEach(function(b){b.addEventListener('click',function(){ficheRes(c,+b.dataset.cprs)})});
   var rl=$('#rl-rel');if(rl)rl.addEventListener('click',function(){relancer(c)})});return}
 X.xopen(T[k]||'Réserves',c.n,'<div class="cp-rl">'+(k==='plan'&&PIECES[c.id]?'<div class="cp-rlp">'+planRes(c)+'</div>':'')+
  (I2.length?'<div class="cp-rll">'+I2.map(function(i){return resRow(c,R[i],i,'etat')}).join('')+'</div>':'<p class="hint" style="margin:6px 2px">'+(k==='corr'?'Rien à vérifier pour l\'instant.':k==='ouv'?'Aucune réserve en attente.':'Aucune réserve levée pour l\'instant.')+'</p>')+'</div>',
  (vx?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rl-rel">Relancer ('+vx+')</button>':'<button class="btn go" data-xclose>Fermer</button>'),function(){
  $$('#xsheet [data-cprs]').forEach(function(b){b.addEventListener('click',function(){ficheRes(c,+b.dataset.cprs)})});
  var rl=$('#rl-rel');if(rl)rl.addEventListener('click',function(){relancer(c)})})}
/* 8/12 14h59 Cyril : même aspect sur petit téléphone que sur grand écran. Une liste de tuiles qui ne tient pas = des pages (‹ ›), jamais des tuiles rétrécies sans icône. */
function ivGrille(titre,sous,T,lier,o){o=o||{};var hd=innerHeight<=600?84:innerHeight<=700?92:104,rows=Math.max(2,Math.floor((innerHeight-(innerHeight<=600?250:300))/(hd+10))),cols=2,per=rows*cols,pg=0,np=Math.ceil(T.length/per);
 var corps=function(){return '<div class="iv-f iv-seul"><div class="iv-p iv-tous" style="grid-template-columns:repeat('+cols+',minmax(0,1fr));grid-template-rows:repeat('+Math.min(rows,Math.ceil(T.length/cols))+',minmax(0,1fr))">'+T.slice(pg*per,pg*per+per).join('')+'</div></div>'};
 var corps0=corps;corps=function(){var h=corps0(),k=Math.min(per,T.length-pg*per);return k%cols?h.replace('minmax(0,1fr))"','minmax(0,1fr));--iv-der:span '+cols+'"'):h};
 var mil=o.pied||'<button class="btn go" data-xclose>Retour</button>',pied=np>1?'<button class="btn" id="iv-pp" aria-label="Page précédente">‹</button>'+mil+'<button class="btn" id="iv-ps" aria-label="Page suivante">›</button>':mil;
 X.xopen(titre,sous+(np>1?' · page 1 sur '+np:''),corps(),pied,function(){
  var maj=function(){var x=$('#x-in');x.innerHTML=corps();var sb=$('#xsheet .xhead small,#xsheet .xhead p');if(sb&&np>1)sb.textContent=sous+' · page '+(pg+1)+' sur '+np;var a=$('#xsheet #iv-pp'),b=$('#xsheet #iv-ps');if(a)a.disabled=pg===0;if(b)b.disabled=pg>=np-1;lier()};
  var a=$('#xsheet #iv-pp'),b=$('#xsheet #iv-ps');if(a)a.addEventListener('click',function(){if(pg>0){pg--;maj()}});if(b)b.addEventListener('click',function(){if(pg<np-1){pg++;maj()}});
  if(a)a.disabled=true;lier()},o.keep===undefined?true:o.keep)}
/* 8/12 14h45 Cyril : la fenêtre Invités en tuiles, comme la fiche réserve (toutes les consignes : rien ne défile, bloc noir, boutons branchés) */
function ivDet(nr,m){return '<span class="iv-d">'+(nr>0?'<em>'+nr+' réserve'+(nr>1?'s':'')+' à lever</em>':nr===0?'<em class="ok">Aucune réserve</em>':'')+(m&&m.t?'<q>« '+esc(m.t)+' »</q>':'')+'</span>'}
function invites2(c){var P=part(c),E=P.ent,k=cliDe(c),fin=accesFin(c),jf=joursAvant(fin),fini=P.termine||c.st==='done',pl=planDe(c.dos),nph=(c.ph||[]).length;
 var T=E.map(function(e,i){var off=offE(c,e);return '<button type="button" class="rs-t rs-b'+(off?' vide':'')+'" data-cpe="'+i+'"><span class="rs-i">'+icEnt(e)+'</span><b>'+esc(e.n)+'</b><small>'+esc(e.m)+' · '+esc(off?'accès terminé':(e.vu||'invitée'))+'</small>'+ivDet(resOuv(c,e.id),P.msgs.filter(function(m){return m.de===e.id}).pop())+'</button>'});
 if(k)T.push('<button type="button" class="rs-t rs-b" id="cp-cli"><span class="rs-i">'+IC_CLI+'</span><b>'+esc(k.n)+'</b><small>Client · '+esc(k.vu||'invité')+'</small>'+ivDet(-1,(k.msgs||[]).filter(function(m){return m.de!=='moi'}).pop())+'</button>');
 else if(!fini)T.push('<button type="button" class="rs-t rs-b vide" id="cp-clinv"><span class="rs-i">'+IC_CLI+'</span><b>Inviter le client</b><small>Il suit son chantier</small></button>');
 var tout=T.slice();if(T.length>5)T=T.slice(0,4).concat('<button type="button" class="rs-t rs-b" id="iv-tous"><span class="rs-i">'+IC.equipe+'</span><b>Tout le monde</b><small>'+tout.length+' personnes</small></button>');
 if(!fini)T.push('<button type="button" class="rs-t rs-b on" id="cp-inv"><span class="rs-i">'+IC.plus+'</span><b>Inviter</b><small>une entreprise</small></button>');
 var par=E.length&&!fini?'<div class="rs-g iv-s">'+
   '<button type="button" class="rs-t rs-b'+(P.pPlan!==0&&pl?' on':'')+(pl?'':' vide')+'" id="cp-ppl" role="switch" aria-checked="'+(P.pPlan!==0)+'"><span class="rs-i">'+IC.plan+'</span><b>Le plan</b><small>'+(pl?(P.pPlan!==0?'Partagé':'Pas partagé'):'Pas encore de plan')+'</small></button>'+
   '<button type="button" class="rs-t rs-b'+(P.pPh!==0?' on':'')+'" id="cp-pph" role="switch" aria-checked="'+(P.pPh!==0)+'"><span class="rs-i">'+IC.photo+'</span><b>Les photos</b><small>'+(P.pPh!==0?'Partagées':'Pas partagées')+(nph?' · '+nph:'')+'</small></button>'+
   '<button type="button" class="rs-t rs-b" id="cp-voir"><span class="rs-i">'+IC.oeil+'</span><b>Aperçu</b><small>Ce qu\'elles voient</small></button></div>':'';
 var n=E.length+(k?1:0),sous=c.n+(n?' · '+n+(n>1?' personnes':' personne'):'')+(E.length&&!fini?' · accès jusqu\'au '+dt(fin):fini?' · chantier terminé':'');
 var f=E.length&&!fini?(jf<=3?'<button class="btn" id="cp-pro">Prolonger d\'une semaine</button>':'<button class="btn" data-xclose>Fermer</button>')+'<button class="btn go" id="cp-fin1">Chantier terminé</button>':'<button class="btn go" data-xclose>Fermer</button>';
 X.xopen('Invités',sous,'<div class="iv-f'+(par?'':' iv-seul')+'"><div class="iv-p n'+Math.min(T.length,6)+'">'+T.join('')+'</div>'+par+'</div>',f,function(){
  var re=function(){recharger(ong==='conv'?'conv':'equipe');invites2(c)};
  $$('#xsheet [data-cpe]').forEach(function(b){b.addEventListener('click',function(){ficheEnt(c,+b.dataset.cpe)})});
  var b=$('#xsheet #cp-inv');if(b)b.addEventListener('click',function(){inviter(c)});
  var v=$('#xsheet #cp-voir');if(v)v.addEventListener('click',function(){apercu(c)});
  var ts=$('#xsheet #iv-tous');if(ts)ts.addEventListener('click',function(){ivGrille('Tout le monde',c.n+' · '+tout.length+' personnes',tout,function(){
   $$('#xsheet [data-cpe]').forEach(function(x){x.addEventListener('click',function(){ficheEnt(c,+x.dataset.cpe)})});var kk=$('#xsheet #cp-cli');if(kk)kk.addEventListener('click',function(){ficheCli(c)})})});
  [['#cp-ppl','pPlan','Le plan'],['#cp-pph','pPh','Les photos']].forEach(function(x){var g=$('#xsheet '+x[0]);if(g)g.addEventListener('click',function(){if(x[1]==='pPlan'&&!pl){X.toast('Pas encore de plan','Dessinez le plan du chantier pour pouvoir le partager.');return}
   var Q=part(c);Q[x[1]]=Q[x[1]]===0?1:0;saveCH();var on=Q[x[1]]!==0;g.setAttribute('aria-checked',String(on));g.classList.toggle('on',on);
   var sm=g.querySelector('small');if(sm)sm.textContent=x[1]==='pPlan'?(on?'Partagé':'Pas partagé'):(on?'Partagées':'Pas partagées')+(nph?' · '+nph:'');
   X.toast(x[2]+(on?' : partagé':' : plus partagé'),on?'Vos invités le voient à leur prochaine ouverture.':'Vos invités ne le voient plus.')})});
  var pr=$('#xsheet #cp-pro');if(pr)pr.addEventListener('click',function(){var Q=part(c);Q.fin=addJ(accesFin(c)<auj()?auj():accesFin(c),7);saveCH();re();X.toast('Accès prolongé','Jusqu\'au '+dt(Q.fin)+'.')});
  var fb=$('#xsheet #cp-fin1');if(fb){var arm=0;fb.addEventListener('click',function(){if(!arm){arm=1;fb.textContent='Encore pour couper les accès';setTimeout(function(){if(fb.isConnected){arm=0;fb.textContent='Chantier terminé'}},3500);return}
   part(c).termine=1;saveCH();re();X.toast('Chantier terminé',resOuv(c)?'Accès coupés, sauf pour qui a encore une réserve à lever.':'Accès coupés.')})}
  var kc=$('#xsheet #cp-cli');if(kc)kc.addEventListener('click',function(){ficheCli(c)});
  var ki=$('#xsheet #cp-clinv');if(ki)ki.addEventListener('click',function(){var o=dos({dos:c.dos});part(c).cli={n:(o&&o.n)||c.n,code:codeNeuf(),vu:'',commun:0,nl:0,msgs:[],tel:(o&&o.tel)||''};saveCH();re();
   if(window.PCACCES&&PCACCES.reel()){var q=part(c).cli;setTimeout(function(){PCACCES.lienInvite({kind:'cli',ch:c.id,chn:c.n,n:q.n,tel:q.tel,mail:q.mail})},300);return}X.toast('Client invité',part(c).cli.n+' est ajouté. Son lien s\'envoie depuis sa fiche.')})})}
function invites(c){if(rfOn())return invites2(c);var P=part(c),nl=P.nl;ENTSEUL=1;var h;try{h=equipe(c)}finally{ENTSEUL=0;P.nl=nl}
 X.xopen('Invités',c.n,'<div class="cp-inw">'+h+'</div>','<button class="btn go" data-xclose>Fermer</button>',function(){
  $$('#xsheet [data-cpe]').forEach(function(b){b.addEventListener('click',function(){ficheEnt(c,+b.dataset.cpe)})});
  var b=$('#xsheet #cp-inv');if(b)b.addEventListener('click',function(){inviter(c)});
  var v=$('#xsheet #cp-voir');if(v)v.addEventListener('click',function(){apercu(c)});
  [['#cp-ppl','pPlan','Le plan'],['#cp-pph','pPh','Les photos']].forEach(function(x){var g=$('#xsheet '+x[0]);if(g)g.addEventListener('click',function(){var Q=part(c);Q[x[1]]=Q[x[1]]===0?1:0;saveCH();g.setAttribute('aria-checked',String(Q[x[1]]!==0));X.toast(x[2]+(Q[x[1]]?' : partagé':' : plus partagé'),'')})});
  var pr=$('#xsheet #cp-pro');if(pr)pr.addEventListener('click',function(){var Q=part(c);Q.fin=addJ(accesFin(c)<auj()?auj():accesFin(c),7);saveCH();X.xclose();recharger('equipe');X.toast('Accès prolongé','Jusqu\'au '+dt(Q.fin)+'.')});
  $$('#xsheet #cp-fin1,#xsheet #cp-fin2').forEach(function(f){var arm=0;f.addEventListener('click',function(){if(!arm){arm=1;f.textContent='Touchez encore : couper tous les accès';setTimeout(function(){if(f.isConnected){arm=0;f.textContent='Chantier terminé : couper les accès'}},3500);return}
   part(c).termine=1;saveCH();X.xclose();recharger('equipe');X.toast('Chantier terminé','Accès coupés.')})});
  var k=$('#xsheet #cp-cli');if(k)k.addEventListener('click',function(){ficheCli(c)});
  var ki=$('#xsheet #cp-clinv');if(ki)ki.addEventListener('click',function(){var o=dos({dos:c.dos});part(c).cli={n:(o&&o.n)||c.n,code:codeNeuf(),vu:'',commun:0,nl:0,msgs:[],tel:(o&&o.tel)||''};saveCH();X.xclose();recharger('equipe');
   if(window.PCACCES&&PCACCES.reel()){var q=part(c).cli;setTimeout(function(){PCACCES.lienInvite({kind:'cli',ch:c.id,chn:c.n,n:q.n,tel:q.tel,mail:q.mail})},300);return}X.toast('Espace de démonstration','Avec votre compte connecté, son lien part vraiment par SMS ou e-mail.')})})}
/* 8/12 8h18 Cyril : toucher une pastille du plan = le détail en un appui, le plan reste visible ; glisser = réserve suivante ;
   pièce sans pastille = Signaler dans cette pièce ; légende = filtre */
function lierPlanRes(c){var T=$('#cp-tg'),pop=$('#cp-pop');if(!T||!pop||!$('#cp-tpl'))return;var R=resL(c),cur=-1,flt='';
 var vis=function(){return R.map(function(r,i){return i}).filter(function(i){return !flt||RST[R[i].st][1]===flt})};
 var montre=function(i){var r=R[i];if(!r)return;cur=i;var e=entDe(c,r.ent),s=RST[r.st],j=resJours(r),vieux=r.st==='ouv'&&j>=7&&r.ent&&r.ent!=='moi',V=vis(),k=V.indexOf(i);
  $$('#cp-tpl [data-rpin]').forEach(function(g){g.classList.toggle('on',+g.dataset.rpin===i)});
  pop.innerHTML='<div class="cp-pop-c">'+PCPH.vg(r,i,'cp-rn '+s[1])+'<span class="tx"><b>'+esc(r.t)+'</b><small><span class="cp-mini">'+icQ(e)+'</span>'+esc(e.n)+' · '+esc(r.pc||'')+(j?' · '+j+' j':'')+'</small><em class="'+s[1]+'">'+s[0]+'</em></span>'+
   '<button type="button" class="cp-pop-x" data-ppx aria-label="Fermer">×</button></div>'+
   '<div class="cp-pop-b">'+(V.length>1?'<button type="button" class="cp-pop-n" data-ppn="-1" aria-label="Réserve précédente">‹</button>':'')+
   (r.st==='corr'?'<button type="button" class="cp-pop-a go" data-ppa="val">Valider</button>':vieux?'<button type="button" class="cp-pop-a go" data-ppa="rel">Relancer</button>':'')+
   '<button type="button" class="cp-pop-a" data-ppa="voir">Ouvrir</button>'+(V.length>1?'<button type="button" class="cp-pop-n" data-ppn="1" aria-label="Réserve suivante">›</button>':'')+'</div>';
  pop.hidden=false;T.classList.add('pop')};
 var ferme=function(){pop.hidden=true;cur=-1;T.classList.remove('pop');$$('#cp-tpl [data-rpin]').forEach(function(g){g.classList.remove('on')})};
 var suiv=function(d){var V=vis();if(!V.length)return;var k=V.indexOf(cur);montre(V[(k+d+V.length)%V.length])};
 T.addEventListener('click',function(ev){var g=ev.target.closest('[data-rpin]'),lg=ev.target.closest('[data-rlg]'),pc=ev.target.closest('[data-rpc]'),pa=ev.target.closest('[data-ppa]'),pn=ev.target.closest('[data-ppn]');
  if(ev.target.closest('[data-ppx]'))return ferme();
  if(pn)return suiv(+pn.dataset.ppn);
  if(pa){var r=R[cur];if(!r)return;if(pa.dataset.ppa==='voir')return ficheRes(c,cur);if(pa.dataset.ppa==='rel')return prevRes(c,[r],'rel');
   r.st='val';r.dv=dt(auj());saveCH();recharger('equipe');X.toast('Réserve levée',resOuv(c)?'Encore '+resOuv(c)+' en cours.':'Toutes les réserves sont levées.');return}
  if(ev.target.closest('.cp-pop'))return;
  if(g)return montre(+g.dataset.rpin);
  if(lg){flt=flt===lg.dataset.rlg?'':lg.dataset.rlg;T.dataset.flt=flt;$$('#cp-tpl [data-rlg]').forEach(function(x){x.classList.toggle('off',!!flt&&x.dataset.rlg!==flt)});
   $$('#cp-tpl [data-rpin]').forEach(function(x){var r=R[+x.dataset.rpin];x.classList.toggle('cache',!!flt&&RST[r.st][1]!==flt)});if(cur>=0&&vis().indexOf(cur)<0)ferme();return}
  if(pc&&!part(c).termine)return signaler(c,pc.dataset.rpc);
  ferme()});
 /* glisser la carte : réserve suivante / précédente */
 var x0=null;pop.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
 pop.addEventListener('touchend',function(e){if(x0==null)return;var dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40)suiv(dx<0?1:-1)},{passive:true})}
function lierEqT(c){lierPlanRes(c);$$('#chx [data-rtg]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.rtg,P=part(c);
  if(k==='sig')return signaler(c);if(k==='inv')return invites(c);if(k==='rec')return P.recep?pv(c):reception(c);resListe(c,k)})})}
/* 8/12 0h11 Cyril : la conversation en grand, ouverte depuis la tuile de la fiche */
function eqVue(c,nl,hCh,hRes,hEnt,finB,hCli,ncli){var P=part(c),nr=resOuv(c),t=EQT||(P.ent.length?'conv':'ent'),k=cliDe(c);
 if(CVSEUL&&!hCh&&!(hCli&&k))return '<div class="card cp-seul0"><p class="hint" style="margin:0 0 10px">Pas encore d\'entreprise invitée sur ce chantier. Invitez-les pour parler avec tout le monde au même endroit.</p><button type="button" class="btn go" data-cvinv>Inviter des entreprises</button></div>';
 var hConv=hCli&&k?'<div class="seg cp-sw" role="tablist" aria-label="Quelle conversation">'+[['ch','Tout le chantier',nl],['cli',k.n,ncli]].map(function(x){return '<button role="tab" data-eqs="'+x[0]+'" aria-selected="'+(EQSW===x[0])+'">'+esc(x[1])+(x[2]?'<i class="cp-pt" aria-label="nouveau"></i>':'')+'</button>'}).join('')+'</div>'+
   '<div class="cp-sws" data-s="'+EQSW+'"><div class="cp-sw-ch">'+hCh+'</div><div class="cp-sw-cli">'+hCli+'</div></div>':hCh;
 if(CVSEUL)return '<div class="cp-seul">'+hConv+'</div><button type="button" data-cvinv hidden>Invités</button>';
 if(ENTSEUL)return hEnt+finB;
 var seule=rfOn();/* 8/12 7h46 Cyril : la conversation est à part (tuile de la fiche → en grand) ; Entreprises = Réserves + Entreprises */
 if(seule&&t==='conv')t=nr?'res':'ent';
 var tabs=(seule?[]:[['conv','Conversation',nl]]).concat([['res','Réserves',nr],['ent','Entreprises',P.ent.length]]);
 return eqAFaire(c,nl)+'<div class="seg cp-tabs" role="tablist" aria-label="Chantier partagé">'+tabs.map(function(x){return '<button role="tab" data-eqt="'+x[0]+'" aria-selected="'+(t===x[0])+'">'+x[1]+(x[2]?' <i>'+x[2]+'</i>':'')+'</button>'}).join('')+'</div>'+
  '<div class="cp-vues" data-t="'+t+'">'+(seule?'':'<div class="cp-v cp-v-conv">'+hConv+'</div>')+'<div class="cp-v2"><div class="cp-v cp-v-res">'+hRes+'</div><div class="cp-v cp-v-ent">'+hEnt+'</div></div></div>'+finB}
function icPicker(sel){return '<div class="cp-ics" role="radiogroup" aria-label="Icône du métier">'+MET.map(function(x){return '<button type="button" class="cp-ic" data-cpic="'+x[0]+'" aria-pressed="'+(x[0]===sel)+'" title="'+esc(x[1])+'">'+I(x[3])+'<small>'+esc(x[1].split(',')[0])+'</small></button>'}).join('')+'</div>'}
function lierPicker(cb){$$('[data-cpic]').forEach(function(b){b.addEventListener('click',function(){$$('[data-cpic]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});cb(b.dataset.cpic)})})}
/* 8/12 Cyril « pour toutes les fenêtres » : Inviter une entreprise en tuiles. Une autre entreprise = petite fenêtre avec Enregistrer */
function inviter2(c){var P=part(c),deja=P.ent.map(function(e){return e.id}),S=(window.PCPLAN&&PCPLAN.st?PCPLAN.st.tous():[]).filter(function(t){return deja.indexOf(t.id)<0}),
  sel=S[0]?S[0].id:'',par='sms',fin=accesFin(c),A=null;
 var tA=function(){return '<button type="button" class="rs-t rs-b'+(sel==='autre'?' on':'')+'" data-cpst="autre"><span class="rs-i">'+(A?metSvg(A.ic):IC.plus)+'</span><b>'+(A?esc(A.n):'Une autre entreprise')+'</b><small>'+(A?esc(A.m)+' · toucher pour modifier':'Pas encore dans vos contacts')+'</small></button>'};
 var L=S.slice(0,S.length>5?4:5),plus=S.length>5;
 var h='<div class="iv-f"><div class="iv-p n'+Math.min(L.length+1+(plus?1:0),6)+'" id="iv-qui">'+L.map(function(t){return '<button type="button" class="rs-t rs-b'+(t.id===sel?' on':'')+'" data-cpst="'+esc(t.id)+'"><span class="rs-i">'+metSvg(metDe(t.m))+'</span><b>'+esc(t.n)+'</b><small>'+esc(t.m)+'</small></button>'}).join('')+
  (plus?'<button type="button" class="rs-t rs-b" id="iv-stous"><span class="rs-i">'+IC.equipe+'</span><b>Tous vos sous-traitants</b><small>'+S.length+' à choisir</small></button>':'')+tA()+'</div>'+
  '<div class="rs-g iv-s" style="grid-template-columns:1fr 1fr"><button type="button" class="rs-t rs-b" id="iv-par"><span class="rs-i">'+IC.sms+'</span><b>Par SMS</b><small>toucher pour l\'e-mail</small></button>'+
  '<button type="button" class="rs-t rs-b" id="iv-fin"><span class="rs-i">'+IC.agenda+'</span><b>Jusqu\'au '+fin.slice(8,10)+'/'+fin.slice(5,7)+'</b><small>fin du chantier</small></button></div></div>';
 X.xopen('Inviter une entreprise','Elle voit ses jours, le plan, les documents et la conversation. Jamais vos prix.',h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="cp-ok">Envoyer l\'invitation</button>',function(){
  var choisir=function(id){sel=id;$$('#xsheet #iv-qui [data-cpst]').forEach(function(x){x.classList.toggle('on',x.dataset.cpst===sel)})};
  var lier=function(){$$('#xsheet #iv-qui [data-cpst]').forEach(function(b){b.onclick=function(){if(b.dataset.cpst==='autre'&&(!A||sel==='autre'))return autre();choisir(b.dataset.cpst)}})};
  var autre=function(){var ic=A?A.ic:'autre',ic0=A?1:0;
   var f=function(id,lab,v,ph,typ){return '<label class="rs-t iv-in"><small>'+lab+'</small><input id="'+id+'" value="'+esc(v||'')+'" placeholder="'+ph+'"'+(typ?' inputmode="'+typ+'"':'')+'></label>'};
   X.xopen('Une autre entreprise','Pas encore dans vos contacts','<div class="iv-fm">'+f('cp-n','Nom de l\'entreprise',A&&A.n,'Ex. Carrelages du Guiers')+'<div class="iv-2">'+f('cp-m','Son métier',A&&A.m,'Ex. Carreleur')+
     '<button type="button" class="rs-t rs-b iv-icb" id="iv-ic2"><span class="rs-i">'+metSvg(ic)+'</span><b>Icône</b></button></div>'+'<div class="iv-2 iv-22">'+f('cp-tel','Portable',A&&A.tel,'06 12…','tel')+f('cp-mail','E-mail',A&&A.mail,'nom@…','email')+'</div>'+'</div>',
    '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="iv-aok">Enregistrer</button>',function(){
     var m=$('#xsheet #cp-m');m.addEventListener('input',function(){if(ic0)return;ic=metDe(m.value);$('#xsheet #iv-ic2 .rs-i').innerHTML=metSvg(ic)});
     $('#xsheet #iv-ic2').addEventListener('click',function(){icChoix('Son icône',ic,function(k){ic=k;ic0=1;var r=$('#xsheet #iv-ic2 .rs-i');if(r)r.innerHTML=metSvg(k)})});
     $('#xsheet #iv-aok').addEventListener('click',function(){var n=($('#xsheet #cp-n').value||'').trim();if(!n){X.toast('Le nom de l\'entreprise','Il manque pour l\'inviter.');$('#xsheet #cp-n').focus();return}
      A={n:n,m:(m.value||'').trim()||'Entreprise',ic:ic,tel:($('#xsheet #cp-tel').value||'').trim(),mail:($('#xsheet #cp-mail').value||'').trim()};X.xretour();
      setTimeout(function(){var o=$('#xsheet #iv-qui [data-cpst="autre"]');if(o){o.outerHTML=tA();lier()}choisir('autre')},60)})},true)};
  lier();
  var st=$('#xsheet #iv-stous');if(st)st.addEventListener('click',function(){ivGrille('Vos sous-traitants',c.n,S.map(function(t){return '<button type="button" class="rs-t rs-b'+(t.id===sel?' on':'')+'" data-ivst="'+esc(t.id)+'"><span class="rs-i">'+metSvg(metDe(t.m))+'</span><b>'+esc(t.n)+'</b><small>'+esc(t.m)+'</small></button>'}),function(){
   $$('#xsheet [data-ivst]').forEach(function(b){b.addEventListener('click',function(){var id=b.dataset.ivst,t=S.filter(function(x){return x.id===id})[0];X.xretour();setTimeout(function(){
    if(!$('#xsheet #iv-qui [data-cpst="'+id+'"]')){var f0=$('#xsheet #iv-qui [data-cpst]');if(f0)f0.outerHTML='<button type="button" class="rs-t rs-b" data-cpst="'+esc(t.id)+'"><span class="rs-i">'+metSvg(metDe(t.m))+'</span><b>'+esc(t.n)+'</b><small>'+esc(t.m)+'</small></button>';lier()}choisir(id)},60)})})})});
  var pb=$('#xsheet #iv-par');pb.addEventListener('click',function(){par=par==='sms'?'mail':'sms';pb.querySelector('.rs-i').innerHTML=par==='sms'?IC.sms:IC.mail;pb.querySelector('b').textContent=par==='sms'?'Par SMS':'Par e-mail';pb.querySelector('small').textContent=par==='sms'?'toucher pour l\'e-mail':'toucher pour le SMS'});
  var fb=$('#xsheet #iv-fin');fb.addEventListener('click',function(){X.xopen('Accès jusqu\'au','Son accès se coupe tout seul ce jour-là','<div class="iv-fm"><label class="rs-t iv-in"><small>Date de fin d\'accès</small><input type="date" id="iv-d" value="'+fin+'"></label>'+
    '<button type="button" class="rs-t rs-b" id="iv-dch"><span class="rs-i">'+IC.chantier+'</span><b>Fin du chantier</b><small>'+esc(dt(accesFin(c)))+'</small></button></div>','<button class="btn" data-xclose>Annuler</button><button class="btn go" id="iv-dok">Enregistrer</button>',function(){
    $('#xsheet #iv-dch').addEventListener('click',function(){$('#xsheet #iv-d').value=accesFin(c)});
    $('#xsheet #iv-dok').addEventListener('click',function(){var v=$('#xsheet #iv-d').value;if(v)fin=v;X.xretour();setTimeout(function(){var b=$('#xsheet #iv-fin');if(b){b.querySelector('b').textContent='Jusqu\'au '+fin.slice(8,10)+'/'+fin.slice(5,7);b.querySelector('small').textContent=fin===accesFin(c)?'fin du chantier':'date choisie'}},60)})},true)});
  $('#xsheet #cp-ok').addEventListener('click',function(){var e;
   if(!sel){X.toast('Choisissez une entreprise','Ou touchez « Une autre entreprise ».');return}
   if(sel==='autre'){if(!A)return autre();e={id:'cp'+Date.now().toString(36),n:A.n,m:A.m,ic:A.ic};if(A.tel)e.tel=A.tel;if(A.mail)e.mail=A.mail}
   else{var t=PCPLAN.st.de(sel);e={id:t.id,n:t.n,m:t.m,ic:metDe(t.m)};if(t.tel)e.tel=t.tel}
   if(par==='sms'&&!e.tel&&!e.mail){X.toast('Il manque son portable','Ajoutez son téléphone, ou choisissez l\'e-mail.');return}
   e.code=codeNeuf();e.par=par;if(fin!==accesFin(c))P.fin=fin;
   P.ent.push(e);saveCH();attente('sms');X.xclose();recharger(ong==='conv'?'conv':'equipe');
   if(window.PCACCES&&PCACCES.reel()){setTimeout(function(){PCACCES.lienInvite({kind:'ent',ch:c.id,chn:c.n,eid:e.id,n:e.n,tel:e.tel,mail:e.mail})},300);return}
   if(window.PCACCES&&PCACCES.boutonsEnvoi)setTimeout(function(){X.xopen('Envoyer son lien',e.n,PCACCES.boutonsEnvoi(e.tel||'',e.mail||'','Votre accès au chantier '+c.n,'Bonjour, voici votre lien pour le chantier '+c.n+' : '+location.origin+'/espace-depart/invite.html?e='+encodeURIComponent(e.id)+'&ch='+encodeURIComponent(c.id)),'<button class="btn go" data-xclose>Fermer</button>')},250)})})}
function inviter(c){if(rfOn())return inviter2(c);var P=part(c),deja=P.ent.map(function(e){return e.id}),S=(window.PCPLAN&&PCPLAN.st?PCPLAN.st.tous():[]).filter(function(t){return deja.indexOf(t.id)<0}),sel=S[0]?S[0].id:'autre',ic='autre',par='sms',ic0=0,fin=accesFin(c);
 var h=(S.length?'<p class="hint" style="margin:0 0 8px">Vos sous-traitants</p><div class="cp-ch">'+S.map(function(t,i){return '<button type="button" class="btn" data-cpst="'+esc(t.id)+'" aria-pressed="'+(i===0)+'"><span class="cp-mi">'+metSvg(metDe(t.m))+'</span><span><b>'+esc(t.n)+'</b><small>'+esc(t.m)+'</small></span></button>'}).join('')+'<button type="button" class="btn" data-cpst="autre" aria-pressed="false"><span class="cp-mi">'+IC.plus+'</span><span><b>Une autre entreprise</b><small>Pas encore dans vos contacts</small></span></button></div>':'')+
  '<div id="cp-autre"'+(S.length?' hidden':'')+'><label class="field">Nom de l\'entreprise<input id="cp-n" placeholder="Ex. Carrelages du Guiers"></label><label class="field">Son métier<input id="cp-m" placeholder="Ex. Carreleur"></label>'+
  '<p class="hint" style="margin:2px 0 6px">Son icône : elle se choisit d\'après le métier, touchez pour changer</p>'+icPicker(ic)+
  '<label class="field" style="margin-top:12px">Téléphone portable<input id="cp-tel" inputmode="tel" placeholder="06 12 34 56 78"></label><label class="field">E-mail<input id="cp-mail" inputmode="email" placeholder="contact@entreprise.fr"></label></div>'+
  '<p class="hint" style="margin:14px 0 6px">Envoyer son lien par</p><div class="cp-seg"><button type="button" class="btn" data-cppar="sms" aria-pressed="true"><span>SMS</span><small>sur son portable</small></button><button type="button" class="btn" data-cppar="mail" aria-pressed="false"><span>E-mail</span><small>dans sa boîte mail</small></button></div>'+
  '<p class="hint" style="margin:14px 0 6px">Accès jusqu\'au</p><div class="cp-seg"><button type="button" class="btn" data-cpfin="ch" aria-pressed="true"><span>Fin du chantier</span><small>'+esc(dt(fin))+'</small></button><button type="button" class="btn" data-cpfin="autre" aria-pressed="false"><span>Autre date</span><small>à choisir</small></button></div>'+
  '<input type="date" id="cp-d" value="'+fin+'" hidden style="margin-top:8px">'+
  '<p class="hint" style="margin:14px 0 0">Le lien contient son code personnel : elle n\'a rien à taper. Elle voit ses jours, le plan, les documents et la conversation de ce chantier, jamais vos prix ni vos autres chantiers. À la fin, son accès se coupe tout seul.</p>';
 X.xopen('Inviter une entreprise',c.n+' · '+c.v,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="cp-ok">Envoyer l\'invitation</button>',function(){
  $$('[data-cpst]').forEach(function(b){b.addEventListener('click',function(){sel=b.dataset.cpst;$$('[data-cpst]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});$('#cp-autre').hidden=sel!=='autre'})});
  lierPicker(function(k){ic=k;ic0=1});
  var m=$('#cp-m');m.addEventListener('input',function(){if(ic0)return;ic=metDe(m.value);$$('[data-cpic]').forEach(function(x){x.setAttribute('aria-pressed',String(x.dataset.cpic===ic))})});
  $$('[data-cppar]').forEach(function(b){b.addEventListener('click',function(){par=b.dataset.cppar;$$('[data-cppar]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
  $$('[data-cpfin]').forEach(function(b){b.addEventListener('click',function(){$$('[data-cpfin]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});$('#cp-d').hidden=b.dataset.cpfin!=='autre'})});
  $('#cp-ok').addEventListener('click',function(){var e,d=$('#cp-d');
   if(sel==='autre'){var n=($('#cp-n').value||'').trim();if(!n){X.toast('Le nom de l\'entreprise','Il manque pour envoyer l\'invitation.');return}e={id:'cp'+Date.now().toString(36),n:n,m:($('#cp-m').value||'').trim()||'Entreprise',ic:ic}}
   else{var t=PCPLAN.st.de(sel);e={id:t.id,n:t.n,m:t.m,ic:metDe(t.m)}}
   e.code=codeNeuf();e.par=par;if(!d.hidden&&d.value)P.fin=d.value;
   var tel=sel==='autre'?($('#cp-tel').value||'').trim():((PCPLAN.st.de(sel)||{}).tel||'');if(tel)e.tel=tel;
   P.ent.push(e);saveCH();attente('sms');X.xclose();
   /* Espace connecté : le vrai lien + code SMS (service) */
   if(window.PCACCES&&PCACCES.reel()){recharger(ong==='conv'?'conv':'equipe');setTimeout(function(){PCACCES.lienInvite({kind:'ent',ch:c.id,chn:c.n,eid:e.id,n:e.n,tel:e.tel,mail:e.mail})},300);return}
   recharger(ong==='conv'?'conv':'equipe');X.toast('Espace de démonstration','Avec votre compte connecté, son lien part vraiment par SMS ou e-mail.')})})}
/* Note privée de l'architecte sur chaque entreprise, à la fin du chantier (Cyril 19/11) : visible par lui seul, jamais par l'entreprise */
var CRIT=[['ponct','Ponctualité'],['propre','Propreté du chantier'],['trav','Qualité du travail']];
var ETO=I('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>');
function moyNote(e){var N=e.note||{},v=CRIT.map(function(k){return N[k[0]]||0}).filter(Boolean);return v.length?Math.round(v.reduce(function(a,b){return a+b},0)/v.length*10)/10:0}
function noteHTML(e){var N=e.note||{};return '<div class="cp-nt"><p class="hint" style="margin:0 0 4px">Votre note, visible par vous seul. Elle vous aide à choisir pour le prochain chantier.</p>'+
 CRIT.map(function(k){return '<div class="cp-nl"><span>'+k[1]+'</span><span class="cp-st">'+[1,2,3,4,5].map(function(i){return '<button type="button" data-cpn="'+k[0]+'" data-v="'+i+'" aria-label="'+k[1]+' : '+i+' sur 5" aria-pressed="'+(i<=(N[k[0]]||0))+'">'+ETO+'</button>'}).join('')+'</span></div>'}).join('')+'</div>'}
/* La fiche d'une entreprise du chantier : son icône, renvoyer le lien, couper son accès */
/* 8/12 Cyril « pour toutes les fenêtres » : fiche d'une entreprise en tuiles */
function icChoix(titre,sel,cb){X.xopen(titre,'Touchez l\'icône qui lui va','<div class="iv-f iv-seul"><div class="iv-p iv-ic">'+MET.map(function(x){return '<button type="button" class="rs-t rs-b'+(x[0]===sel?' on':'')+'" data-ivic="'+x[0]+'"><span class="rs-i">'+I(x[3])+'</span><b>'+esc(x[1].split(',')[0])+'</b></button>'}).join('')+'</div></div>','<button class="btn go" data-xclose>Retour</button>',function(){
  $$('#xsheet [data-ivic]').forEach(function(b){b.addEventListener('click',function(){$$('#xsheet [data-ivic]').forEach(function(x){x.classList.toggle('on',x===b)});cb(b.dataset.ivic);setTimeout(function(){X.xretour()},180)})})},true)}
function ficheEnt2(c,i){var P=part(c),e=P.ent[i];if(!e)return;var dessus=!!document.querySelector('#xsheet.on'),arm=0,off=offE(c,e),nr=resOuv(c,e.id),T=[];
 T.push('<button type="button" class="rs-t rs-b" id="iv-ic"><span class="rs-i">'+icEnt(e)+'</span><b>Son icône</b><small>'+esc(e.m)+'</small></button>');
 T.push('<div class="rs-t rs-b iv-nb"><span class="rs-i">'+IC.cadenas+'</span><b>'+(off?'Accès terminé':'Accès jusqu\'au '+esc(dt(accesFin(c))))+'</b><small>Code '+esc(e.code||'—')+' · par '+(e.par==='mail'?'e-mail':'SMS')+'</small></div>');
 T.push('<div class="rs-t rs-b iv-nb'+(nr?'':' vide')+'"><span class="rs-i">'+IC.coche+'</span><b>'+(nr?nr+' réserve'+(nr>1?'s':'')+' à lever':'Aucune réserve')+'</b><small>'+(nr?'sur ce chantier':'tout est en ordre')+'</small></div>');
 if(P.termine)T.push('<button type="button" class="rs-t rs-b" id="iv-note"><span class="rs-i">'+ETO+'</span><b>Votre note</b><small>'+(moyNote(e)?'★ '+String(moyNote(e)).replace('.',',')+' sur 5':'à donner, vous seul la voyez')+'</small></button>');
 if(!off){T.push('<button type="button" class="rs-t rs-b on" id="cp-ren"><span class="rs-i">'+IC.sms+'</span><b>Renvoyer son lien</b><small>par '+(e.par==='mail'?'e-mail':'SMS')+'</small></button>');
  T.push('<button type="button" class="rs-t rs-b" id="cp-cut"><span class="rs-i">'+IC.croix+'</span><b>Couper son accès</b><small>Il ne pourra plus ouvrir le chantier</small></button>')}
 X.xopen(e.n,e.m+' · '+c.n,'<div class="iv-f iv-seul"><div class="iv-p n'+Math.min(T.length,6)+'">'+T.join('')+'</div></div>','<button class="btn go" data-xclose>Fermer</button>',function(){
  var re=function(){recharger(ong==='conv'?'conv':'equipe')};
  $('#iv-ic').addEventListener('click',function(){icChoix('Icône de '+e.n,e.ic||metDe(e.m),function(k){e.ic=k;saveCH();re();var t=$('#xsheet #iv-ic .rs-i');if(t)t.innerHTML=metSvg(k)})});
  var nt=$('#iv-note');if(nt)nt.addEventListener('click',function(){var N0=JSON.parse(JSON.stringify(e.note||{})),N=JSON.parse(JSON.stringify(e.note||{}));
   X.xopen('Votre note',e.n+' · visible par vous seul',noteHTML(e),'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="iv-nok">Enregistrer</button>',function(){
    $$('#xsheet [data-cpn]').forEach(function(b){b.addEventListener('click',function(){N[b.dataset.cpn]=+b.dataset.v;$$('#xsheet [data-cpn="'+b.dataset.cpn+'"]').forEach(function(x){x.setAttribute('aria-pressed',String(+x.dataset.v<=+b.dataset.v))})})});
    $('#iv-nok').addEventListener('click',function(){e.note=N;saveCH();re();X.xretour();var sm=$('#xsheet #iv-note small');if(sm)sm.textContent=moyNote(e)?'★ '+String(moyNote(e)).replace('.',',')+' sur 5':'à donner, vous seul la voyez';X.toast('Note enregistrée','')})},true)});
  var r=$('#cp-ren');if(r)r.addEventListener('click',function(){if(window.PCACCES&&PCACCES.reel()){X.xclose();setTimeout(function(){PCACCES.lienInvite({kind:'ent',ch:c.id,chn:c.n,eid:e.id,n:e.n,tel:e.tel,mail:e.mail})},250);return}
   if(window.PCACCES&&PCACCES.boutonsEnvoi)X.xopen('Renvoyer son lien',e.n,'<div class="rs-tx rs-t" style="margin-bottom:10px"><span class="tx"><b>Son lien personnel</b><small>Il ouvre le chantier sans rien taper</small></span></div>'+PCACCES.boutonsEnvoi(e.tel||'',e.mail||'','Votre accès au chantier '+c.n,'Bonjour, voici votre lien pour le chantier '+c.n+' : '+location.origin+'/espace-depart/invite.html?e='+encodeURIComponent(e.id)+'&ch='+encodeURIComponent(c.id)),'<button class="btn go" data-xclose>Retour</button>',null,true)});
  if(window.PCACCES)PCACCES.codeInvite({kind:'ent',ch:c.id,eid:e.id,n:e.n},$('#x-in'));
  var k=$('#cp-cut');if(k)k.addEventListener('click',function(){var b=k.querySelector('b');if(!arm){arm=1;b.textContent='Encore pour couper';k.classList.add('on');setTimeout(function(){if(k.isConnected){arm=0;b.textContent='Couper son accès';k.classList.remove('on')}},3500);return}
   e.coupe=1;saveCH();if(window.PCACCES)PCACCES.couperInvite({kind:'ent',ch:c.id,eid:e.id});X.xretour();re();if($('#xsheet .iv-f')&&$('#xsheet #cp-inv'))invites2(c);X.toast('Accès coupé',e.n+' ne peut plus ouvrir ce chantier.')})},dessus)}
function ficheEnt(c,i){if(rfOn())return ficheEnt2(c,i);var P=part(c),e=P.ent[i];if(!e)return;var arm=0,off=offE(c,e);
 var h='<div class="cp-tete"><span class="cp-mi gros">'+icEnt(e)+'</span><div><b>'+esc(e.n)+'</b><small>'+esc(e.m)+'</small></div></div>'+
  '<p class="hint" style="margin:14px 0 6px">Icône du métier</p>'+icPicker(e.ic||metDe(e.m))+
  '<div class="cp-l" style="margin-top:14px"><span class="r">'+IC.cadenas+'</span><span class="tx"><b>'+(off?'Accès terminé':'Accès jusqu\'au '+esc(dt(accesFin(c))))+'</b><small>Code personnel '+esc(e.code||'—')+' · lien envoyé par '+(e.par==='mail'?'e-mail':'SMS')+'</small></span></div>'+
  (P.termine?'<p class="hint" style="margin:16px 0 6px">Comment s\'est passé le chantier avec '+esc(e.n)+' ?</p>'+noteHTML(e):'')+
  (off?'':'<button type="button" class="btn" id="cp-ren" style="width:100%;margin-top:10px">Renvoyer son lien</button><button type="button" class="btn cp-cut" id="cp-cut" style="width:100%;margin-top:10px">Couper son accès</button>');
 X.xopen(e.n,'Sur le chantier '+c.n,h,'<button class="btn go" data-xclose>Fermer</button>',function(){
  lierPicker(function(k){e.ic=k;saveCH();var t=$('.cp-tete .cp-mi');if(t)t.innerHTML=metSvg(k);recharger(ong==='conv'?'conv':'equipe')});
  $$('[data-cpn]').forEach(function(b){b.addEventListener('click',function(){e.note=e.note||{};e.note[b.dataset.cpn]=+b.dataset.v;saveCH();
   $$('[data-cpn="'+b.dataset.cpn+'"]').forEach(function(x){x.setAttribute('aria-pressed',String(+x.dataset.v<=+b.dataset.v))});recharger(ong==='conv'?'conv':'equipe')})});
  var r=$('#cp-ren');if(r)r.addEventListener('click',function(){if(window.PCACCES&&PCACCES.reel()){X.xclose();setTimeout(function(){PCACCES.lienInvite({kind:'ent',ch:c.id,chn:c.n,eid:e.id,n:e.n,tel:e.tel,mail:e.mail})},250);return}X.toast('Espace de démonstration','Avec votre compte connecté, son lien part vraiment par SMS ou e-mail.')});
  if(window.PCACCES)PCACCES.codeInvite({kind:'ent',ch:c.id,eid:e.id,n:e.n},$('#x-in'));
  var k=$('#cp-cut');if(k)k.addEventListener('click',function(){if(!arm){arm=1;k.textContent='Touchez encore pour couper';setTimeout(function(){if(k.isConnected){arm=0;k.textContent='Couper son accès'}},3500);return}
   e.coupe=1;saveCH();if(window.PCACCES)PCACCES.couperInvite({kind:'ent',ch:c.id,eid:e.id});X.xclose();recharger(ong==='conv'?'conv':'equipe');X.toast('Accès coupé',e.n+' ne peut plus ouvrir ce chantier.')})})}
function apercu2(c){var P=part(c),e=P.ent[0];if(!e)return;var J=window.PCPLAN&&PCPLAN.st&&PCPLAN.st.jours?PCPLAN.st.jours(e.id,c.id):[],der=P.msgs[P.msgs.length-1];
 var j=J.length?J.map(function(x){var d=new Date(x.d+'T12:00:00');return JC[d.getDay()]+' '+d.getDate()}).join(', '):'à caler avec vous';
 var t=function(ic,b,s,cl){return '<div class="rs-t rs-b iv-nb'+(cl||'')+'"><span class="rs-i">'+ic+'</span><b>'+b+'</b><small>'+esc(s)+'</small></div>'};
 var h='<div class="iv-f iv-seul"><div class="iv-p n5">'+t(IC.agenda,'Ses jours',j)+t(IC.plan,'Le plan',P.pPlan!==0?'La dernière version':'Pas partagé')+t(IC.docs,'Documents et photos',P.pPh!==0?'Ceux que vous partagez':'Photos pas partagées')+t(IC.sms,'La conversation',der?der.t:'Rien pour l\'instant')+
  t(IC.cadenas,'Ne voit jamais','Vos prix, devis, factures, autres chantiers',' on')+'</div></div>';
 X.xopen('Ce que voit '+e.n,'Son lien personnel, reçu par SMS ou e-mail',h,'<button class="btn" data-xclose>Fermer</button><a class="btn go" style="text-decoration:none;display:flex;align-items:center;justify-content:center" href="invite.html?e='+encodeURIComponent(e.id)+'&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Ouvrir sa page</a>',null,!!document.querySelector('#xsheet.on'))}
function apercu(c){if(rfOn())return apercu2(c);var P=part(c),e=P.ent[0];if(!e)return;var J=window.PCPLAN&&PCPLAN.st&&PCPLAN.st.jours?PCPLAN.st.jours(e.id,c.id):[];
 var j=J.length?J.map(function(x){var d=new Date(x.d+'T12:00:00');return JC[d.getDay()]+' '+d.getDate()+' '+MC[d.getMonth()]}).join(', '):'à caler avec vous';
 var der=P.msgs[P.msgs.length-1];
 var h='<div class="cp-ap"><div class="cp-l"><span class="r">'+IC.agenda+'</span><span class="tx"><b>Ses jours sur ce chantier</b><small>'+esc(j)+'</small></span></div>'+
  '<div class="cp-l"><span class="r">'+IC.plan+'</span><span class="tx"><b>Le plan</b><small>La dernière version, toujours</small></span></div>'+
  '<div class="cp-l"><span class="r">'+IC.docs+'</span><span class="tx"><b>Les documents et les photos</b><small>Ceux que vous choisissez de partager</small></span></div>'+
  '<div class="cp-l"><span class="r">'+IC.sms+'</span><span class="tx"><b>La conversation</b><small>'+(der?esc(der.t):'Rien pour l\'instant')+'</small></span></div>'+
  '<div class="cp-l non"><span class="r">'+IC.cadenas+'</span><span class="tx"><b>Ne voit pas</b><small>Vos prix, vos devis, vos factures, vos autres chantiers</small></span></div></div>';
 X.xopen('Ce que voit '+e.n,'Son lien personnel, reçu par SMS ou e-mail',h,'<button class="btn" data-xclose>Fermer</button><a class="btn go" style="text-decoration:none;display:flex;align-items:center;justify-content:center" href="invite.html?e='+encodeURIComponent(e.id)+'&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Ouvrir sa page</a>')}
function lierEquipe(c){lierEqT(c);lierRes(c);$$('#chx [data-cvinv]').forEach(function(b){b.addEventListener('click',function(){invites(c)})});
 $$('#chx .cp-seul .cp-fil').forEach(function(f){f.scrollTop=f.scrollHeight;requestAnimationFrame(function(){f.scrollTop=f.scrollHeight})});if(innerWidth<430)$$('#chx .cp-seul textarea[placeholder]').forEach(function(t){t.placeholder=t.id==='cp-t'?'Écrire à tous…':'Écrire…'});
 var b=$('#cp-inv');if(b)b.addEventListener('click',function(){inviter(c)});
 var v=$('#cp-voir');if(v)v.addEventListener('click',function(){apercu(c)});
 [['#cp-ppl','pPlan','Le plan'],['#cp-pph','pPh','Les photos']].forEach(function(x){var t=$(x[0]);if(t)t.addEventListener('click',function(){var P=part(c);P[x[1]]=P[x[1]]===0?1:0;saveCH();t.setAttribute('aria-checked',String(P[x[1]]!==0));X.toast(x[2]+(P[x[1]]?' : partagé':' : plus partagé'),P[x[1]]?'Vos invités le voient à leur prochaine ouverture.':'Vos invités ne le voient plus.')})});
 $$('#chx [data-cpe]').forEach(function(b){b.addEventListener('click',function(){ficheEnt(c,+b.dataset.cpe)})});
 var pr=$('#cp-pro');if(pr)pr.addEventListener('click',function(){var P=part(c);P.fin=addJ(accesFin(c)<auj()?auj():accesFin(c),7);saveCH();recharger(ong==='conv'?'conv':'equipe');X.toast('Accès prolongé','Leur lien marche jusqu\'au '+dt(P.fin)+'.')});
 $$('#chx #cp-fin1,#chx #cp-fin2').forEach(function(f){var arm=0;f.addEventListener('click',function(){if(!arm){arm=1;f.textContent='Touchez encore : couper tous les accès';setTimeout(function(){if(f.isConnected){arm=0;f.textContent='Chantier terminé'}},3500);return}
  part(c).termine=1;saveCH();recharger(ong==='conv'?'conv':'equipe');X.toast('Chantier terminé',resOuv(c)?'Accès coupés, sauf pour qui a encore une réserve à lever.':'Accès coupés.')})});
 $$('#chx [data-cpepi]').forEach(function(x){x.addEventListener('click',function(){part(c).msgs[+x.dataset.cpepi].epi=1;saveCH();recharger(ong==='conv'?'conv':'equipe','#cp-fil');X.toast('Épinglé','Le message reste en haut de la conversation.')})});
 var t=$('#cp-t'),m=$('#cp-mic');if(t&&m)dictee2(m,t);
 if(t)t.addEventListener('input',function(){t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight)+'px'});
 var s=$('#cp-send');if(s)s.addEventListener('click',function(){var v=(t.value||'').trim();if(!v){t.focus();return}
  part(c).msgs.push({de:'moi',t:v,h:maint(),lu:0});saveCH();attente('sms');recharger(ong==='conv'?'conv':'equipe','#cp-fil');X.toast('Envoyé à tous',part(c).ent.length+(part(c).ent.length>1?' entreprises le voient':' entreprise le voit')+' dans leur page du chantier.')})}
function dictee2(btn,ta){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 btn.addEventListener('click',function(){if(!SR){ta.focus();X.toast('Touchez le micro du clavier','Votre téléphone écrit ce que vous dites.');return}
  var R;try{R=new SR();R.lang='fr-FR';R.interimResults=true}catch(e){ta.focus();return}
  var base=ta.value?ta.value.replace(/\s*$/,' '):'';R.onresult=function(e){var x='';for(var i=0;i<e.results.length;i++)x+=e.results[i][0].transcript;ta.value=base+x};
  R.onend=function(){btn.classList.remove('on')};btn.classList.add('on');R.start()})}

/* ================= RÉSERVES et CLIENT CONNECTÉ (Cyril 19/11) =================
   Une réserve = une photo + une phrase + la pièce (point sur le plan) + qui corrige : une entreprise invitée OU un salarié de l'équipe.
   À corriger → Corrigée (photo « après », par l'entreprise ou le salarié) → Validée (par vous).
   Réception de fin de chantier : tour pièce par pièce avec le client, signature à l'écran, procès-verbal.
   Le client a son lien + code SMS ; il parle avec vous, et vous pouvez lui ouvrir la conversation commune (choix de Cyril).
   Marche pareil pour une entreprise sans architecte (RT2O, ERAL) : « Vous » = l'entreprise qui pilote le chantier. */
var PIECES={alpes:[['Salle d\'attente',8,8,68,46],['Accueil',76,8,76,46],['Cabinet 1',8,54,44,38],['Couloir',52,54,60,38],['Cabinet 2',112,54,40,38]]};
var EQS=[['Thomas','Chef'],['Kevin','Plaquiste'],['Mathieu','Plaquiste'],['Lucas','Apprenti']];
/* 27/11 compte sans démo : les vrais salariés (Mon équipe), pas l'équipe d'exemple */
function eqsL(){return window.PCSANSDEMO?((window.PCEQ&&PCEQ.EQ)||[]).map(function(p){return [p.n,p.r||'Salarié']}):EQS}
var IC_CLI=I('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6"/>');
function pieces(c){return PIECES[c.id]||[['Tout le chantier',8,8,144,84]]}
function resL(c){var P=part(c);if(!P.res)P.res=c.id==='alpes'?[
  {id:'r1',t:'Un spot de l\'accueil clignote',ent:'st-elec',pc:'Accueil',st:'ouv',par:'cli',d:'ven. 16/10',ph:1,notes:[['ven. 16/10 · 8 h 05','Mme Garnier : le spot juste au-dessus du comptoir.'],['ven. 16/10 · 9 h 20','Élec Belledonne passe lundi matin avec un transformateur neuf.']]},
  {id:'r2',t:'Joint du lavabo à refaire : il fuit un peu',ent:'st-plomb',pc:'Accueil',st:'corr',par:'moi',d:'mer. 14/10',ph:1,dc:'ven. 16/10',notes:[['ven. 16/10 · 10 h 40','Plomberie du Vercors : joint silicone refait, sec dans 24 h.']]},
  {id:'r3',t:'Bande de plafond qui se décolle au-dessus de la porte',ent:'sal:Kevin',pc:'Couloir',st:'ouv',par:'moi',d:'jeu. 8/10',ph:1}]:[];return P.res}
function cliDe(c){var P=part(c);if(P.cli===undefined)P.cli=c.id==='alpes'?{n:'Mme Garnier',code:'H8R3',vu:'vu hier',commun:0,nl:1,msgs:[
  {de:'cli',t:'Bonjour, les patients demandent si l\'accueil sera ouvert lundi ?',h:'jeu. 15/10 · 12 h 40'},
  {de:'moi',t:'Oui, tout sera fini lundi midi. On fait la réception ensemble à 15 h 30.',h:'jeu. 15/10 · 13 h 05'},
  {de:'cli',t:'Parfait, merci ! Un des spots de l\'accueil clignote, je l\'ai signalé.',h:'ven. 16/10 · 8 h 02'}]}:null;return P.cli}
function resOuv(c,eid){return resL(c).filter(function(r){return r.st!=='val'&&(!eid||r.ent===eid)}).length}
function offE(c,e){var P=part(c);return e.coupe||(P.termine&&!resOuv(c,e.id))}
var RST={ouv:['À corriger','al'],corr:['Corrigée, à valider','wa'],val:['Validée','ok']};
function equipeOn(){return !(window.PCOPT&&PCOPT.actif('equipe')===false)&&!(window.PC_ENT&&PC_ENT.modules&&PC_ENT.modules.equipe===false)}
function entDe(c,id){if(id==='moi')return {n:'Vous',m:'',ic:'archi'};if(id==='cli'){var k=cliDe(c);return {n:k?k.n:'Le client',m:'Client',ic:'cli'}}
 if(String(id).indexOf('sal:')===0){var s=eqsL().filter(function(x){return 'sal:'+x[0]===id})[0]||[id.slice(4),'Salarié'];return {n:s[0],m:s[1]+' · votre équipe',ic:metDe(s[1]),sal:1}}
 return part(c).ent.filter(function(x){return x.id===id})[0]||{n:'À attribuer',m:'',ic:'autre'}}
function icQ(e){return e&&e.ic==='cli'?IC_CLI:icEnt(e)}
/* plan des réserves au style du plan ProClik (Cyril 19/11 : « peaufiner le plan ») :
   murs épais aux angles arrondis, ouvertures des portes, pièces teintées selon leurs réserves, repères avec halo */
var MURS={alpes:{
 int:['M76 8V14','M76 24V54','M8 54H56','M66 54H92','M102 54H152','M52 54V62','M52 72V92','M112 54V62','M112 72V92'],
 /* portes : charnière, bout du battant, fin de l'arc */
 portes:[[56,54,56,64,66,54],[102,54,102,64,92,54],[52,72,42,72,52,62],[112,72,122,72,112,62],[76,14,66,14,76,24]],
 /* fenêtres sur les murs extérieurs : [x1,y1,x2,y2] */
 fen:[[22,8,46,8],[96,8,120,8],[8,64,8,82],[152,64,152,82],[18,92,40,92],[122,92,144,92]],
 entree:[136,8,148,8],
 /* mobilier en gris léger, pour se repérer */
 meuble:'<rect x="100" y="36" width="34" height="7" rx="1.5"/><rect x="138" y="44" width="10" height="7" rx="2"/><circle cx="143" cy="47.5" r="1.6"/>'+
  '<rect x="13" y="13" width="7" height="7" rx="1.5"/><rect x="22" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="24" width="7" height="7" rx="1.5"/><circle cx="45" cy="32" r="5"/>'+
  '<rect x="16" y="66" width="12" height="21" rx="2"/><rect x="126" y="66" width="12" height="21" rx="2"/>',
 /* ex. : réserve placée à l'endroit exact (démo) */
 xy:{r1:[117,24],r2:[143,38],r3:[97,63]}}};
function planRes(c,sel){if(!PIECES[c.id])return '';var Pz=pieces(c),R=resL(c),M=MURS[c.id]||{};
 var etat=function(pc){var L=R.filter(function(r){return r.pc===pc});return L.some(function(r){return r.st==='ouv'})?'al':L.some(function(r){return r.st==='corr'})?'wa':L.length?'ok':''};
 var h='<svg class="cp-pl" viewBox="0 0 160 100" role="img" aria-label="Plan avec les réserves">'+
  '<rect x="8" y="8" width="144" height="84" class="cp-plf"/>'+
  Pz.map(function(p){var e=etat(p[0]);return '<rect x="'+(p[1]+1)+'" y="'+(p[2]+1)+'" width="'+(p[3]-2)+'" height="'+(p[4]-2)+'" class="cp-plr '+e+(sel===p[0]?' sel':'')+'" data-rpc="'+esc(p[0])+'"/>'}).join('');
 if(M.meuble)h+='<g class="cp-plm2">'+M.meuble+'</g>';
 /* murs extérieurs avec les trous des fenêtres et de l'entrée */
 var O=(M.fen||[]).concat(M.entree?[M.entree]:[]);
 h+='<g class="cp-plw"><rect x="8" y="8" width="144" height="84" class="ext"/>'+(M.int||[]).map(function(d){return '<path d="'+d+'"/>'}).join('')+'</g>';
 h+=O.map(function(f){var hz=f[1]===f[3];return '<rect x="'+(hz?f[0]:f[0]-2.2)+'" y="'+(hz?f[1]-2.2:f[1])+'" width="'+(hz?f[2]-f[0]:4.4)+'" height="'+(hz?4.4:f[3]-f[1])+'" class="cp-plo"/>'}).join('');
 h+=(M.fen||[]).map(function(f){var hz=f[1]===f[3];return hz?'<path class="cp-plfe" d="M'+f[0]+' '+(f[1]-1.6)+'H'+f[2]+'M'+f[0]+' '+(f[1]+1.6)+'H'+f[2]+'M'+f[0]+' '+f[1]+'H'+f[2]+'"/>':'<path class="cp-plfe" d="M'+(f[0]-1.6)+' '+f[1]+'V'+f[3]+'M'+(f[0]+1.6)+' '+f[1]+'V'+f[3]+'M'+f[0]+' '+f[1]+'V'+f[3]+'"/>'}).join('');
 (M.portes||[]).concat(M.entree?[[M.entree[2],8,M.entree[2],20,M.entree[0],8]]:[]).forEach(function(d){var r=Math.abs(d[2]-d[0])+Math.abs(d[3]-d[1]),sw=((d[2]-d[0])*(d[5]-d[1])-(d[3]-d[1])*(d[4]-d[0]))>0?1:0;
  h+='<path class="cp-pldo" d="M'+d[0]+' '+d[1]+'L'+d[2]+' '+d[3]+'"/><path class="cp-plar" d="M'+d[2]+' '+d[3]+'A'+r+' '+r+' 0 0 '+sw+' '+d[4]+' '+d[5]+'"/>'});
 if(M.entree)h+='<text x="'+((M.entree[0]+M.entree[2])/2)+'" y="5" text-anchor="middle" class="cp-ple">Entrée</text>';
 h+=Pz.map(function(p){return '<text x="'+(p[1]+p[3]/2)+'" y="'+(p[2]+p[4]-5)+'" text-anchor="middle" class="cp-plt">'+esc(p[0])+'</text>'}).join('');
 h+=R.map(function(r,i){var p=Pz.filter(function(x){return x[0]===r.pc})[0];if(!p)return '';var L=R.filter(function(y){return y.pc===r.pc&&!(r.xy||(M.xy||{})[y.id])}),k=L.indexOf(r),n=L.length;
   var q=r.xy||(M.xy||{})[r.id],x=q?q[0]:p[1]+p[3]/2+(k-(n-1)/2)*15,y=q?q[1]:p[2]+p[4]/2-3;
   return '<g class="cp-pin2 '+RST[r.st][1]+(sel&&sel!==r.pc?' pale':'')+'" data-rpin="'+i+'"><circle cx="'+x+'" cy="'+(y+.8)+'" r="6.6" class="sh"/><circle cx="'+x+'" cy="'+y+'" r="5.8"/><text x="'+x+'" y="'+(y+2.3)+'" text-anchor="middle">'+(i+1)+'</text></g>'}).join('');
 h+='</svg>';
 /* légende des couleurs */
 if(R.length)h+='<div class="cp-pll"><span class="al" data-rlg="al">À corriger</span><span class="wa" data-rlg="wa">À valider</span><span class="ok" data-rlg="ok">Levée</span></div>';
 return h}
/* vignettes photo des réserves (Cyril 19/11 : coins arrondis, on touche la photo pour ouvrir la fiche) */
function photoT(lab,on,g){return '<span class="cp-ph'+(on?' on':'')+'"'+(on&&g?' style="background:'+g+'"':'')+'>'+(on?'<i></i>':IC.photo)+'<small>'+esc(lab)+'</small></span>'}
function photoT0(lab,on){return '<span class="cp-ph'+(on?' on':'')+'">'+(on?'<i></i>':IC.photo)+'<small>'+esc(lab)+'</small></span>'}
/* Réserves bien classées (Cyril 19/11 : « très important, facile à suivre ») :
   avancement en haut, classement au choix (état / pièce / qui corrige), ce qui vous attend en premier,
   ancienneté visible, réserves levées repliées. */
var RTRI=[['etat','Par état'],['piece','Par pièce'],['qui','Par entreprise']];
var RORD={corr:0,ouv:1,val:2};
var RSEC={corr:['À valider par vous','Corrigées : regardez la photo et validez','wa'],ouv:['À corriger','En attente de celui qui corrige','al'],val:['Levées','Validées, c\'est terminé','ok']};
function resJours(r){var m=/(\d{1,2})\/(\d{1,2})/.exec(r.d||'');if(!m)return 0;var d=new Date(2026,+m[2]-1,+m[1],12),t=X.TODAY?new Date(X.TODAY):new Date();return Math.max(0,Math.round((t-d)/864e5))}
function resAge(r){if(r.st==='val')return '';var j=resJours(r),lab=r.st==='corr'?'à vous de valider':j?'depuis '+j+' jour'+(j>1?'s':''):'signalée aujourd\'hui';return '<span class="cp-age'+(r.st==='ouv'&&j>=7?' tard':'')+'">'+lab+'</span>'}
function resRow(c,r,i,tri){var e=entDe(c,r.ent),s=RST[r.st];
 /* une réserve = une petite carte : le problème, qui corrige, où et depuis quand (Cyril 19/11 : « plus clair ») */
 return '<button type="button" class="cp-rc2 '+s[1]+'" data-cprs="'+i+'">'+PCPH.vg(r,i,'cp-rn '+s[1])+'<span class="tx"><b>'+esc(r.t)+'</b>'+
  (tri!=='qui'?'<span class="cp-ent"><span class="cp-mini">'+icQ(e)+'</span>'+esc(e.n)+'</span>':'')+
  '<span class="cp-l3">'+(tri!=='piece'?'<span class="pcpi cp-pc">'+PCPH.piece(r.pc)+esc(r.pc)+'</span>':'')+
  (tri==='etat'?resAge(r):'<span class="cp-st '+s[1]+'">'+s[0]+'</span>')+'</span></span>'+PCPH.mini(r)+'</button>'}
function resCard(c){var R=resL(c),P=part(c),n=resOuv(c),cli=cliDe(c),tri=X.lsGet('pc-res-tri','etat'),nv=R.filter(function(r){return r.st==='val'}).length;
 var h='<div class="card" id="cp-res"><div class="row" style="margin-bottom:6px"><b>Réserves</b><span style="font-size:12px;color:var(--muted)">'+(R.length?(n?nv+' levée'+(nv>1?'s':'')+' sur '+R.length:'toutes levées ✓'):'aucune')+'</span></div>';
 if(R.length)h+='<div class="cp-prog" role="img" aria-label="'+nv+' sur '+R.length+' levées"><i style="width:'+Math.round(nv/R.length*100)+'%"></i></div>'+
  '';
 if(R.length&&PIECES[c.id])h+='<button type="button" class="cp-plm" id="cp-plm" aria-label="Agrandir le plan">'+planRes(c)+'<span class="z">'+I('<path d="M14 4h6v6M10 20H4v-6M20 4l-6 6M4 20l6-6"/>')+'</span></button>';
 else h+=planRes(c);
 if(!R.length)h+='<p class="hint" style="margin:4px 0 0">Un défaut à reprendre ? Une photo, une phrase, et celui qui doit corriger est prévenu par SMS.</p>';
 if(R.length>1)h+='<div class="cp-tri" role="tablist">'+RTRI.map(function(t){return '<button type="button" data-rtri="'+t[0]+'" aria-pressed="'+(tri===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>';
 var I2=R.map(function(r,i){return i}),G=[];
 if(tri==='piece'){pieces(c).map(function(p){return p[0]}).concat(R.map(function(r){return r.pc})).forEach(function(pc){if(G.some(function(g){return g.k===pc}))return;var L=I2.filter(function(i){return R[i].pc===pc});if(L.length)G.push({k:pc,t:pc,L:L})})}
 else if(tri==='qui'){I2.forEach(function(i){var k=R[i].ent||'';if(!G.some(function(g){return g.k===k})){var e=entDe(c,k);G.push({k:k,t:e.n,ic:icQ(e),L:[]})}G.filter(function(g){return g.k===k})[0].L.push(i)})}
 else ['corr','ouv','val'].forEach(function(k){var L=I2.filter(function(i){return R[i].st===k});if(L.length)G.push({k:k,t:RSEC[k][0],s:RSEC[k][1],c:RSEC[k][2],L:L})});
 G.forEach(function(g){g.L.sort(function(a,b){return RORD[R[a].st]-RORD[R[b].st]||resJours(R[b])-resJours(R[a])});
  var lv=g.L.filter(function(i){return R[i].st==='val'}),vis=tri==='etat'&&g.k==='val'?[]:g.L.filter(function(i){return R[i].st!=='val'}),cach=tri==='etat'&&g.k==='val'?g.L:lv;
  h+='<div class="cp-sec'+(g.c?' '+g.c:'')+'"><div class="cp-sech'+(tri==='qui'?' ent':'')+'">'+(g.ic?'<span class="cp-mini">'+g.ic+'</span>':tri==='piece'?'<span class="cp-mini pcpi">'+PCPH.piece(g.k)+'</span>':'')+'<b>'+esc(g.t)+'</b><span class="n">'+g.L.length+'</span></div>'+
   vis.map(function(i){return resRow(c,R[i],i,tri)}).join('')+
   (cach.length?'<button type="button" class="cp-more" data-rmore>'+(vis.length?'+ '+cach.length+' levée'+(cach.length>1?'s':''):'Voir '+(cach.length>1?'les '+cach.length+' réserves levées':'la réserve levée'))+'</button><div hidden data-rmz>'+cach.map(function(i){return resRow(c,R[i],i,tri)}).join('')+'</div>':'')+'</div>'});
 h+='';
 if(!P.termine||n)h+='<button type="button" class="btn go cf-go" id="cp-sig" style="width:100%;margin-top:12px"><span class="lab"><span class="ic">'+IC.plus+'</span><span>Signaler un problème</span></span></button>';
 if(P.recep)h+='<button type="button" class="cp-l cp-pvb" id="cp-pv" style="width:100%;margin-top:10px"><span class="r">'+IC.docs+'</span><span class="tx"><b>Réception signée le '+esc(dt(P.recep.d))+'</b><small>Par '+esc(P.recep.qui)+' · '+(P.recep.n?P.recep.n+' réserve'+(P.recep.n>1?'s':'')+' notée'+(P.recep.n>1?'s':''):'sans réserve')+' · voir le procès-verbal</small></span><span class="cp-go">›</span></button>';
 else if(!P.termine&&c.st!=='done')h+='<button type="button" class="btn" id="cp-rec" style="width:100%;margin-top:10px">'+I('<path d="M5 12.5l4.5 4.5L19 7.5"/>')+'<span>Réception avec '+esc(cli?cli.n:'le client')+'</span></button>';
 return h+'</div>'}
/* qui peut corriger : entreprises invitées, salariés (module Équipe), vous */
function quiChoix(c){var L=part(c).ent.map(function(e){return [e.id,e]});if(equipeOn())eqsL().forEach(function(s){L.push(['sal:'+s[0],entDe(c,'sal:'+s[0])])});L.push(['moi',{n:'Vous',ic:'archi'}]);return L}
/* 8/12 Cyril « tous les boutons doivent être branchés » : prévenir / relancer = vrai message déjà écrit,
   envoyé par l'artisan (Par SMS / Par e-mail / Copier), comme Prévenir du Planning. */
function contactDe(c,id){var e=entDe(c,id),t=e.tel||'',m=e.mail||'';
 if(e.sal&&window.PCEQ&&PCEQ.EQ){var q=PCEQ.EQ.filter(function(x){return x.n===e.n})[0];if(q){t=t||q.tel||'';m=m||q.mail||''}}
 return {e:e,tel:t,mail:m}}
/* 10/12 Cyril (règle : aucun faux bouton) : partout où l'Espace disait « envoyé (démo) », il ouvre le message déjà écrit,
   qui part pour de vrai du téléphone de l'artisan (Par SMS / Par e-mail / Copier). fait() quand il a touché SMS ou e-mail. */
function envoiFen(titre,sous,k,sujet,txt,fait,empile){k=k||{};var A=window.PCACCES;
 var h='<p class="hint" style="margin:0 0 10px">'+(k.tel||k.mail?'Le message est déjà écrit, il part de votre téléphone :':'Pas de numéro ni d’e-mail dans sa fiche : choisissez-le dans vos contacts, le message est déjà écrit.')+'</p>'+
  '<div class="card rs-msg">'+esc(txt).replace(/\n/g,'<br>')+'</div><div id="ef-env">'+(A&&A.boutonsEnvoi?A.boutonsEnvoi(k.tel||' ',k.mail||'',sujet,txt,'<button type="button" class="btn" id="ef-cp">Copier</button>'):'')+'</div>';
 X.xopen(titre,sous,h,'<button class="btn" data-xclose>Plus tard</button>',function(){var z=$('#ef-env');if(!z)return;
  z.addEventListener('click',function(ev){var t=ev.target.closest('a,button');if(!t)return;
   if(t.id==='ef-cp'){ev.preventDefault();var ok=function(){X.toast('Message copié','Collez-le dans WhatsApp ou ailleurs.')};if(navigator.clipboard)navigator.clipboard.writeText(txt).then(ok,ok);else ok();return}
   if(/^(sms|mailto):/.test(t.getAttribute('href')||'')&&fait)fait()})},!!empile)}
function signature(){var n=window.PCPDF&&PCPDF.entreprise?PCPDF.entreprise().n:'';return n&&n!=='Votre entreprise'?n:(window.PCSANSDEMO?'':'Julien · Dupont Rénovation')}
function prevRes(c,L,mode,empile){L=(L||[]).filter(function(r){return r&&r.ent&&r.ent!=='moi'&&r.ent!=='cli'});if(!L.length)return;
 var k=contactDe(c,L[0].ent),e=k.e,n=L.length,li=L.map(function(r){return '- '+r.t+' ('+r.pc+(mode==='rel'&&resJours(r)>0?', depuis '+resJours(r)+' j':'')+')'}).join('\n');
 var txt='Bonjour '+e.n+',\n'+(mode==='rel'?'Petit rappel pour le chantier '+c.n+' : '+(n>1?'il reste '+n+' réserves à corriger':'il reste une réserve à corriger')+' :\n'+li:
  mode==='non'?'Chantier '+c.n+' : la réserve n’est pas encore bonne, merci de repasser :\n'+li:
  'Chantier '+c.n+' : '+(n>1?n+' réserves à corriger':'une réserve à corriger')+' :\n'+li)+'\nMerci de m’envoyer une photo quand c’est fait.';
 var sujet=(mode==='rel'?'Rappel réserves · ':'Réserve · ')+c.n,A=window.PCACCES;
 var h='<p class="hint" style="margin:0 0 10px">'+(k.tel||k.mail?'Le message est déjà écrit, il part de votre téléphone :':'Pas de numéro ni d’e-mail dans sa fiche : choisissez-le dans vos contacts, le message est déjà écrit.')+'</p>'+
  '<div class="card rs-msg">'+esc(txt).replace(/\n/g,'<br>')+'</div><div id="rs-env">'+(A&&A.boutonsEnvoi?A.boutonsEnvoi(k.tel||' ',k.mail,sujet,txt,'<button type="button" class="btn" id="rs-cp">Copier</button>'):'')+'</div>';
 X.xopen((mode==='rel'?'Relancer ':'Prévenir ')+e.n,c.n,h,'<button class="btn" data-xclose>Plus tard</button>',function(){var z=$('#rs-env');if(!z)return;
  z.addEventListener('click',function(ev){var t=ev.target.closest('a,button');if(!t)return;
   if(t.id==='rs-cp'){ev.preventDefault();var ok=function(){X.toast('Message copié','Collez-le dans WhatsApp ou ailleurs.')};if(navigator.clipboard)navigator.clipboard.writeText(txt).then(ok,ok);else ok();return}
   if(/^(sms|mailto):/.test(t.getAttribute('href')||'')){L.forEach(function(r){r.rel=dt(auj())});saveCH()}})},!!empile)}
/* Signaler au nouveau style : tuiles (photo, phrase, où, qui), rien ne défile ; Où et Qui s'ouvrent en tuiles */
function signaler2(c,pc0,retour){var F={pc:pc0||'',ent:'',phs:[],t:''},Pz=pieces(c);if(Pz.length===1)F.pc=Pz[0][0];
 var h='<div class="rs-f rs-sg"><button type="button" class="rs-t rs-ph rs-vide" id="rs-ph"></button>'+
  '<div class="rs-t rs-tt"><textarea id="rs-t" rows="2" placeholder="Ce qui ne va pas, en une phrase…"></textarea><button type="button" class="cp-ro pk" id="rs-mic" aria-label="Dicter">'+IC.micro+'</button></div>'+
  '<div class="rs-g rs-g2"><button type="button" class="rs-t rs-b" id="rs-ou"><span class="rs-i">'+IC.plan+'</span><b></b><small>Où ?</small></button>'+
  '<button type="button" class="rs-t rs-b" id="rs-qu"><span class="rs-i"></span><b></b><small>Qui doit corriger ?</small></button></div></div>';
 function choix(titre,L,cle,vide){X.xopen(titre,c.n,'<div class="rs-q iv-p">'+L.map(function(q){return '<button type="button" class="rs-t rs-b'+(F[cle]===q[0]?' on':'')+'" data-rsc="'+esc(q[0])+'"><span class="rs-i">'+q[2]+'</span><b>'+esc(q[1])+'</b><small>'+esc(q[3]||'')+'</small></button>'}).join('')+'</div>',
  '<button class="btn" data-xclose>Retour</button>',function(){$$('[data-rsc]').forEach(function(b){b.addEventListener('click',function(){F[cle]=b.dataset.rsc;X.xretour()})})},true)}
 X.xopen('Signaler un problème',c.n,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="rs-ok">Envoyer</button>',function(){
  var pb=$('#rs-ph'),ta=$('#rs-t');
  function vue(){if(F.phs.length){pb.classList.remove('rs-vide');pb.innerHTML='<span class="rs-im" style="background-image:url('+F.phs[0]+')"></span><small>'+(F.phs.length>1?F.phs.length+' photos':'1 photo')+' · en ajouter</small>'}else{pb.classList.add('rs-vide');pb.innerHTML=photoT('Prendre une photo',0)}
   $('#rs-ou b').textContent=F.pc||'Choisir';$('#rs-ou').classList.toggle('vide',!F.pc);
   var e=F.ent?entDe(c,F.ent):null;$('#rs-qu b').textContent=e?e.n:'Choisir';$('#rs-qu .rs-i').innerHTML=e?icQ(e):IC.equipe;$('#rs-qu').classList.toggle('vide',!F.ent)}
  ta.value=F.t;ta.addEventListener('input',function(){F.t=ta.value});vue();
  pb.addEventListener('click',function(){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;
   inp.addEventListener('change',function(){var L=[].slice.call(inp.files||[]),n=L.length;if(!n)return;L.forEach(function(fl){reduire(fl,function(u){if(u)F.phs.push(u);if(--n===0)vue()})})});inp.click()});
  dictee2($('#rs-mic'),ta);
  $('#rs-ou').addEventListener('click',function(){F.t=ta.value;choix('Où ?',Pz.map(function(p){return [p[0],p[0],IC.plan,resL(c).filter(function(r){return r.pc===p[0]&&r.st!=='val'}).length?'déjà des réserves':'']}),'pc')});
  $('#rs-qu').addEventListener('click',function(){F.t=ta.value;choix('Qui doit corriger ?',quiChoix(c).map(function(q){return [q[0],q[1].n,icQ(q[1]),q[1].m||'']}),'ent')});
  $('#rs-ok').addEventListener('click',function(){var t=(ta.value||'').trim();if(!t){ta.focus();X.toast('Une phrase suffit','Par exemple : la porte frotte en bas.');return}
   if(!F.pc){X.toast('Où est-ce ?','Touchez « Où ? ».');return}if(!F.ent){X.toast('Qui doit corriger ?','Touchez « Qui doit corriger ? ».');return}
   var r={id:'r'+Date.now().toString(36),t:t,ent:F.ent,pc:F.pc,st:'ouv',par:'moi',d:jour(),ph:F.phs.length?1:0,phav:F.phs[0],phavs:F.phs.slice(1)};resL(c).push(r);saveCH();
   X.toast('Réserve enregistrée',F.ent==='moi'?'Elle est dans votre liste.':'');
   if(retour){retour();prevRes(c,[r],'nouv',true)}else{X.xclose();recharger(ong==='conv'?'conv':'equipe');prevRes(c,[r],'nouv')}})},!!retour)}
function signaler(c,pc0,retour){if(rfOn())return signaler2(c,pc0,retour);var F={pc:pc0||'',ent:'',ph:0,phs:[]},Pz=pieces(c);if(Pz.length===1)F.pc=Pz[0][0];
 var h='<div class="ch-f"><button type="button" class="cp-phb" id="rs-ph">'+photoT('Prendre une photo',0)+'</button>'+
  '<div class="cp-w" style="margin-top:4px"><textarea id="rs-t" rows="2" placeholder="Ce qui ne va pas, en une phrase…"></textarea><button type="button" class="cp-ro pk" id="rs-mic" aria-label="Dicter">'+IC.micro+'</button></div>'+
  (Pz.length>1?'<p class="hint" style="margin:12px 0 6px">Où ?</p><div class="cp-chs">'+Pz.map(function(p){return '<button type="button" class="cp-chp" data-rspc="'+esc(p[0])+'" aria-pressed="'+(F.pc===p[0])+'">'+esc(p[0])+'</button>'}).join('')+'</div>':'')+
  '<p class="hint" style="margin:12px 0 6px">Qui doit corriger ?</p><div class="cp-chs">'+quiChoix(c).map(function(q){return '<button type="button" class="cp-chp" data-rsent="'+esc(q[0])+'" aria-pressed="false"><span class="cp-mini">'+icQ(q[1])+'</span>'+esc(q[1].n)+'</button>'}).join('')+'</div></div>';
 X.xopen('Signaler un problème',c.n,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="rs-ok">Envoyer</button>',function(){
  var pb=$('#rs-ph');function vuePh(){if(!F.phs.length){pb.innerHTML=photoT('Prendre une photo',0);return}pb.innerHTML='<span class="cp-ph on rs-sph" style="background-image:url('+F.phs[0]+')"><small>'+(F.phs.length>1?F.phs.length+' photos':'1 photo')+' · ajouter</small></span>'}
  pb.addEventListener('click',function(){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;
   inp.addEventListener('change',function(){var L=[].slice.call(inp.files||[]),n=L.length;if(!n)return;L.forEach(function(fl){reduire(fl,function(u){if(u)F.phs.push(u);if(--n===0){F.ph=F.phs.length?1:0;vuePh()}})})});inp.click()});
  dictee2($('#rs-mic'),$('#rs-t'));
  $$('[data-rspc]').forEach(function(b){b.addEventListener('click',function(){F.pc=b.dataset.rspc;$$('[data-rspc]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
  $$('[data-rsent]').forEach(function(b){b.addEventListener('click',function(){F.ent=b.dataset.rsent;$$('[data-rsent]').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})})});
  $('#rs-ok').addEventListener('click',function(){var t=($('#rs-t').value||'').trim();if(!t){$('#rs-t').focus();X.toast('Une phrase suffit','Par exemple : la porte frotte en bas.');return}
   if(!F.pc){X.toast('Où est-ce ?','Touchez la pièce.');return}if(!F.ent){X.toast('Qui doit corriger ?','Touchez une entreprise ou une personne.');return}
   resL(c).push({id:'r'+Date.now().toString(36),t:t,ent:F.ent,pc:F.pc,st:'ouv',par:'moi',d:jour(),ph:F.ph,phav:F.phs[0],phavs:F.phs.slice(1)});saveCH();var e=entDe(c,F.ent);
   if(F.ent==='moi')X.toast('Réserve ajoutée','Elle est dans votre liste.');else setTimeout(function(){var L=resL(c);prevRes(c,[L[L.length-1]])},300);if(retour)retour();else{X.xclose();recharger(ong==='conv'?'conv':'equipe','#cp-res')}})},!!retour)}
function ficheRes(c,i){if(rfOn())return ficheRes2(c,i);var r=resL(c)[i];if(!r)return;var e=entDe(c,r.ent),s=RST[r.st];
 var h=planRes(c,r.pc)+'<div class="cp-tete" style="margin-top:12px"><span class="cp-mi gros">'+icQ(e)+'</span><div><b>'+esc(r.t)+'</b><small>'+esc(e.n)+' · '+esc(r.pc)+'</small></div></div>'+
  '<p style="margin:10px 0"><span class="cp-pill '+s[1]+'">'+s[0]+'</span></p>'+
  '<div class="cp-phs">'+(r.ph?PCPH.grand(r,0,'Avant · '+r.d):photoT('Pas de photo',0))+(r.st!=='ouv'?PCPH.grand(r,1,'Après · '+(r.dc||jour())):photoT('Après : pas encore',0))+'</div>'+
  ((r.phx||[]).length?'<div class="cp-phs" style="margin-top:10px">'+r.phx.map(function(x){return PCPH.grand(r,0,'De '+x[0]+' · '+x[1])}).join('')+'</div>':'')+
  (r.ent&&r.st!=='val'?'<div class="cp-l" style="margin-top:12px"><span class="r">'+icQ(e)+'</span><span class="tx"><b>Qui s\'en occupe : '+esc(e.n)+'</b><small>'+esc(e.m||'')+'</small></span><button type="button" class="lnk" id="rf-chg">Changer</button></div><div class="cp-chs" id="rf-qui" hidden style="margin-top:8px">'+quiChoix(c).map(function(q){return '<button type="button" class="cp-chp" data-rfent="'+esc(q[0])+'" aria-pressed="'+(q[0]===r.ent)+'"><span class="cp-mini">'+icQ(q[1])+'</span>'+esc(q[1].n)+'</button>'}).join('')+'</div>':'')+
  '<p class="hint" style="margin:14px 0 6px">Notes</p>'+((r.notes||[]).length?'<div class="cp-nts">'+r.notes.map(function(n){return '<p><small>'+esc(n[0])+'</small>'+esc(n[1])+'</p>'}).join('')+'</div>':'')+
  (r.st!=='val'?'<div class="cp-w"><textarea id="rf-t" rows="1" placeholder="Ajouter une note…"></textarea><button type="button" class="cp-ro pk" id="rf-mic" aria-label="Dicter">'+IC.micro+'</button><button type="button" class="cp-ro pk" id="rf-add" aria-label="Ajouter la note">'+IC.plus+'</button></div>':'')+
  (!r.ent?'<p class="hint" style="margin:12px 0 6px">Signalée par le client : qui doit corriger ?</p><div class="cp-chs">'+quiChoix(c).map(function(q){return '<button type="button" class="cp-chp" data-rfent="'+esc(q[0])+'"><span class="cp-mini">'+icQ(q[1])+'</span>'+esc(q[1].n)+'</button>'}).join('')+'</div>':'')+
  (e.sal?'<a class="lnk" style="display:inline-block;margin-top:10px" href="invite.html?s='+encodeURIComponent(e.n)+'&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Voir la page de '+esc(e.n)+'</a>':'')+
  '<p class="hint" style="margin:10px 0 0">Signalée le '+esc(r.d)+' par '+(r.par==='cli'?esc(entDe(c,'cli').n):'vous')+'.'+(r.st==='corr'?' '+esc(e.n)+' dit que c\'est corrigé : regardez la photo, puis validez.':r.st==='val'?' Validée par vous.':'')+'</p>';
 var f=r.st==='corr'?'<button class="btn" id="rf-non">Pas encore</button><button class="btn go" id="rf-ok">Valider</button>':
  r.st==='ouv'?(!r.ent?'<button class="btn go" data-xclose>Plus tard</button>':r.ent==='moi'?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rf-fait">C\'est corrigé</button>':'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rf-rel">Relancer '+esc(e.n)+'</button>'):'<button class="btn go" data-xclose>Fermer</button>';
 X.xopen('Réserve n° '+(i+1),c.n,h,f,function(){
  var ok=$('#rf-ok');if(ok)ok.addEventListener('click',function(){r.st='val';saveCH();X.xclose();recharger(ong==='conv'?'conv':'equipe','#cp-res');X.toast('Réserve levée',resOuv(c)?'Encore '+resOuv(c)+' en cours.':'Toutes les réserves sont levées.')});
  var no=$('#rf-non');if(no)no.addEventListener('click',function(){r.st='ouv';saveCH();X.xclose();recharger(ong==='conv'?'conv':'equipe','#cp-res');setTimeout(function(){prevRes(c,[r],'non')},300)});
  var fa=$('#rf-fait');if(fa)fa.addEventListener('click',function(){r.st='val';r.dc=jour();saveCH();X.xclose();recharger(ong==='conv'?'conv':'equipe','#cp-res');X.toast('Réserve levée','')});
  var ch=$('#rf-chg');if(ch)ch.addEventListener('click',function(){$('#rf-qui').hidden=!$('#rf-qui').hidden});
  var tn=$('#rf-t');if(tn){dictee2($('#rf-mic'),tn);$('#rf-add').addEventListener('click',function(){var v=(tn.value||'').trim();if(!v){tn.focus();return}r.notes=r.notes||[];r.notes.push([maint(),v]);saveCH();ficheRes(c,i)})}
  $$('[data-rfent]').forEach(function(b){b.addEventListener('click',function(){r.ent=b.dataset.rfent;saveCH();var q=entDe(c,r.ent);X.xclose();recharger(ong==='conv'?'conv':'equipe','#cp-res');if(r.ent!=='moi')setTimeout(function(){prevRes(c,[r])},300)})});
  var rl=$('#rf-rel');if(rl)rl.addEventListener('click',function(){prevRes(c,[r],'rel')})})}
/* Fiche d'une réserve au nouveau style : photos en grand (on valide sur photo), plan en petit, qui, notes ; sans défiler */
function ficheRes2(c,i){var r=resL(c)[i];if(!r)return;var e=entDe(c,r.ent),s=RST[r.st],nn=(r.notes||[]).length;
 var ret=function(){recharger(ong==='conv'?'conv':'equipe')};
 var av=r.phav||(r.ph?1:0),ap=r.pha||(r.st!=='ouv'&&r.ph?1:0);
 function tph(k,on,lab){var u=k?r.pha:r.phav;
  if(typeof u==='string')return '<button type="button" class="rs-t rs-ph" data-rsph="'+k+'"><span class="rs-im" style="background-image:url('+u+')"></span><small>'+esc(lab)+'</small></button>';
  if(on)return '<button type="button" class="rs-t rs-ph" data-rsph="'+k+'">'+PCPH.grand(r,k,lab)+'</button>';
  return r.st==='val'?'<div class="rs-t rs-ph rs-vide">'+photoT(k?'Pas de photo après':'Pas de photo',0)+'</div>':'<button type="button" class="rs-t rs-ph rs-vide" data-rsadd="'+k+'">'+photoT(k?'Ajouter la photo après':'Ajouter une photo',0)+'</button>'}
 var h='<div class="rs-f"><div class="rs-phs">'+tph(0,av,'Avant · '+((r.phavs||[]).length?((r.phavs.length+1)+' photos'):r.d))+tph(1,ap,'Après · '+(r.dc||jour()))+'</div>'+
  '<div class="rs-t rs-tx"><div class="tx"><b>'+esc(r.t)+'</b><small>'+esc(r.pc)+' · le '+esc(r.d)+' par '+(r.par==='cli'?esc(entDe(c,'cli').n):'vous')+'</small></div><span class="cp-pill '+s[1]+'">'+s[0]+'</span></div>'+
  '<div class="rs-g">'+
   '<button type="button" class="rs-t rs-mp" id="rs-plan" aria-label="Voir le plan en grand">'+planRes(c,r.pc)+'<small>'+esc(r.pc)+'</small></button>'+
   '<button type="button" class="rs-t rs-b" id="rs-qui"><span class="rs-i">'+icQ(e)+'</span><b>'+(r.ent?esc(e.n):'À confier')+'</b><small>'+(r.ent?'S\'en occupe':'Qui doit corriger ?')+'</small></button>'+
   '<button type="button" class="rs-t rs-b" id="rs-nts"><span class="rs-i">'+IC.crayon+'</span><b>Notes</b><small>'+(nn?nn+' note'+(nn>1?'s':''):'Ajouter')+'</small></button>'+
  '</div></div>';
 var f=r.st==='corr'?'<button class="btn" id="rf-non">Pas encore</button><button class="btn go" id="rf-ok">Valider</button>':
  r.st==='ouv'?(!r.ent?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rs-qui2">Confier</button>':r.ent==='moi'?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rf-fait">C\'est corrigé</button>':'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rf-rel">Relancer '+esc(e.n)+'</button>'):'<button class="btn go" data-xclose>Fermer</button>';
 function voir(k){var L=[];if(av)L.push(['Avant',r.pc,typeof r.phav==='string'?r.phav:'',r.d]);(r.phavs||[]).forEach(function(u,j){L.push(['Avant '+(j+2),r.pc,u,r.d])});if(ap)L.push(['Après',r.pc,typeof r.pha==='string'?r.pha:'',r.dc||jour()]);if(L.length)phVoir({ph:L},k&&ap?L.length-1:0)}
 function ajoute(k){var inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.setAttribute('capture','environment');
  inp.addEventListener('change',function(){var fl=inp.files&&inp.files[0];if(!fl)return;reduire(fl,function(u){if(!u)return;if(k){r.pha=u;r.dc=jour()}else r.phav=u;saveCH();X.xclose();ficheRes2(c,i);if(k&&r.st!=='val')corrige(u);else X.toast('Photo ajoutée','')})});inp.click()}
 function corrige(u){X.xopen('C\'est corrigé ?','Réserve n° '+(i+1)+' · '+r.pc,'<div class="rs-cq"><span class="rs-im" style="background-image:url('+u+')"></span></div><p class="rs-cqt">'+esc(r.t)+'</p>','<button class="btn" data-xclose>Pas encore</button><button class="btn go" id="rs-cok">Oui, je valide</button>',function(){
  $('#rs-cok').addEventListener('click',function(){r.st='val';r.dc=jour();saveCH();X.xclose();ret();X.toast('Réserve levée',resOuv(c)?'Encore '+resOuv(c)+' en cours.':'Toutes les réserves sont levées.')})},true)}
 function plan(){X.xopen('Plan','Réserve n° '+(i+1)+' · '+r.pc,'<div class="rs-pg">'+planRes(c,r.pc)+'</div>','<button class="btn go" data-xclose>Fermer</button>',null,true)}
function qui(){var hq='<div class="rs-q iv-p">'+quiChoix(c).map(function(q){return '<button type="button" class="rs-t rs-b'+(q[0]===r.ent?' on':'')+'" data-rsq="'+esc(q[0])+'"><span class="rs-i">'+icQ(q[1])+'</span><b>'+esc(q[1].n)+'</b><small>'+esc(q[1].m||'')+'</small></button>'}).join('')+'</div>'+
   (e.sal?'<a class="lnk rs-lk" href="invite.html?s='+encodeURIComponent(e.n)+'&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Voir la page de '+esc(e.n)+'</a>':'');
  X.xopen('Qui doit corriger ?','Réserve n° '+(i+1)+' · '+r.pc,hq,'<button class="btn" data-xclose>Fermer</button>',function(){
   $$('[data-rsq]').forEach(function(b){b.addEventListener('click',function(){var k=b.dataset.rsq;if(k===r.ent){X.xclose();ficheRes2(c,i);return}r.ent=k;saveCH();var q=entDe(c,k);X.xclose();ret();ficheRes2(c,i);X.toast('Réserve confiée à '+q.n,'');prevRes(c,[r],'nouv',true)})})},true)}
 function notes(){var hn=(nn?'<div class="rs-nl">'+r.notes.map(function(n){return '<p><small>'+esc(n[0])+'</small>'+esc(n[1])+'</p>'}).join('')+'</div>':'<p class="hint" style="margin:0 0 10px">Pas encore de note.</p>')+
   (r.st!=='val'?'<div class="cp-w"><textarea id="rf-t" rows="2" placeholder="Ajouter une note…"></textarea><button type="button" class="cp-ro pk" id="rf-mic" aria-label="Dicter">'+IC.micro+'</button></div>':'');
  X.xopen('Notes','Réserve n° '+(i+1)+' · '+r.pc,hn,r.st!=='val'?'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="rf-add">Enregistrer</button>':'<button class="btn go" data-xclose>Fermer</button>',function(){
   var tn=$('#rf-t');if(!tn)return;dictee2($('#rf-mic'),tn);$('#rf-add').addEventListener('click',function(){var v=(tn.value||'').trim();if(!v){tn.focus();return}r.notes=r.notes||[];r.notes.push([maint(),v]);saveCH();X.xclose();ficheRes2(c,i);X.toast('Note enregistrée','')})},true)}
 X.xopen('Réserve n° '+(i+1),c.n,h,f,function(){
  var ok=$('#rf-ok');if(ok)ok.addEventListener('click',function(){r.st='val';saveCH();X.xclose();ret();X.toast('Réserve levée',resOuv(c)?'Encore '+resOuv(c)+' en cours.':'Toutes les réserves sont levées.')});
  var no=$('#rf-non');if(no)no.addEventListener('click',function(){r.st='ouv';saveCH();X.xclose();ret();X.toast('Renvoyée à '+e.n,'');prevRes(c,[r],'non')});
  var fa=$('#rf-fait');if(fa)fa.addEventListener('click',function(){r.st='val';r.dc=jour();saveCH();X.xclose();ret();X.toast('Réserve levée','')});
  var rl=$('#rf-rel');if(rl)rl.addEventListener('click',function(){prevRes(c,[r],'rel',true)});
  $('#rs-qui').addEventListener('click',qui);var q2=$('#rs-qui2');if(q2)q2.addEventListener('click',qui);
  $('#rs-nts').addEventListener('click',notes);$('#rs-plan').addEventListener('click',plan);
  $$('[data-rsph]').forEach(function(b){b.addEventListener('click',function(){voir(+b.dataset.rsph)})});
  $$('[data-rsadd]').forEach(function(b){b.addEventListener('click',function(){ajoute(+b.dataset.rsadd)})})})}
/* Réception : le tour du chantier avec le client, pièce par pièce, puis sa signature */
/* 8/12 Cyril « pour toutes les fenêtres » : la réception en tuiles. Une tuile par pièce : toucher = tout va bien (noir), « + » = une réserve */
function reception2(c,dessus){var P=part(c),cli=cliDe(c)||{n:'Le client'};P.rcok=P.rcok||{};var L=pieces(c);
 var tu=function(p){var n=resL(c).filter(function(r){return r.pc===p[0]&&r.st!=='val'}).length,ok=!n&&P.rcok[p[0]];
  return '<div class="rs-t rs-b iv-rc'+(ok?' on':'')+(n?' al':'')+'" role="button" tabindex="0" data-rcok="'+esc(p[0])+'"><span class="rs-i">'+(ok?I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'):n?IC.croix:IC.oeil)+'</span>'+
   '<button type="button" class="iv-plus" data-rcadd="'+esc(p[0])+'" aria-label="Une réserve dans '+esc(p[0])+'">'+IC.plus+'</button><b>'+esc(p[0])+'</b><small>'+(n?n+' réserve'+(n>1?'s':''):ok?'Tout va bien':'À vérifier')+'</small></div>'};
 var nok=L.filter(function(p){return P.rcok[p[0]]||resL(c).some(function(r){return r.pc===p[0]&&r.st!=='val'})}).length;
 ivGrille('Réception avec '+cli.n,nok+' pièce'+(nok>1?'s':'')+' vue'+(nok>1?'s':'')+' sur '+L.length,L.map(tu),function(){
  $$('#xsheet [data-rcok]').forEach(function(b){b.addEventListener('click',function(ev){if(ev.target.closest('[data-rcadd]'))return;var k=b.dataset.rcok;if(b.classList.contains('al'))return signaler(c,k,function(){reception2(c)});
   P.rcok[k]=!P.rcok[k];saveCH();var x=document.createElement('div');x.innerHTML=tu([k]);var nb=x.firstChild;b.replaceWith(nb);lierUne(nb)})});
  $$('#xsheet [data-rcadd]').forEach(function(b){b.addEventListener('click',function(){signaler(c,b.dataset.rcadd,function(){reception2(c)})})});
  var sg=$('#xsheet #rc-sig');if(sg)sg.addEventListener('click',function(){signer(c)})
  function lierUne(nb){nb.addEventListener('click',function(ev){if(ev.target.closest('[data-rcadd]'))return;var k=nb.dataset.rcok;P.rcok[k]=!P.rcok[k];saveCH();var x=document.createElement('div');x.innerHTML=tu([k]);var n2=x.firstChild;nb.replaceWith(n2);lierUne(n2)});
   var pl=nb.querySelector('[data-rcadd]');if(pl)pl.addEventListener('click',function(){signaler(c,pl.dataset.rcadd,function(){reception2(c)})})}
 },{pied:'<button class="btn go" id="rc-sig">Faire signer '+esc(cli.n)+'</button>',keep:dessus===undefined?!!document.querySelector('#xsheet.on'):dessus})}
function reception(c){if(rfOn())return reception2(c);var P=part(c),cli=cliDe(c)||{n:'Le client'};P.rcok=P.rcok||{};
 var h='<p class="hint" style="margin:0 0 10px">Faites le tour avec '+esc(cli.n)+'. Pour chaque pièce : tout va bien, ou une réserve.</p>'+pieces(c).map(function(p){var n=resL(c).filter(function(r){return r.pc===p[0]&&r.st!=='val'}).length,ok=!n&&P.rcok[p[0]];
  return '<div class="cp-rc"><span class="tx"><b>'+esc(p[0])+'</b><small>'+(n?n+' réserve'+(n>1?'s':''):ok?'Tout va bien':'À regarder')+'</small></span>'+
   (n?'':'<button type="button" class="cp-chp" data-rcok="'+esc(p[0])+'" aria-pressed="'+!!ok+'">'+I('<path d="M5 12.5l4.5 4.5L19 7.5"/>')+'Tout va bien</button>')+
   '<button type="button" class="cp-chp" data-rcadd="'+esc(p[0])+'">'+IC.plus+'Réserve</button></div>'}).join('');
 X.xopen('Réception avec '+cli.n,c.n,h,'<button class="btn" data-xclose>Plus tard</button><button class="btn go" id="rc-sig">Faire signer '+esc(cli.n)+'</button>',function(){
  $$('[data-rcok]').forEach(function(b){b.addEventListener('click',function(){P.rcok[b.dataset.rcok]=!P.rcok[b.dataset.rcok];saveCH();reception(c)})});
  $$('[data-rcadd]').forEach(function(b){b.addEventListener('click',function(){signaler(c,b.dataset.rcadd,function(){reception(c)})})});
  $('#rc-sig').addEventListener('click',function(){signer(c)})})}
function signer(c){var P=part(c),cli=cliDe(c)||{n:'Le client'},R=resL(c).filter(function(r){return r.st!=='val'});
 var h=rfOn()?'<div class="iv-f iv-sig"><div class="rs-g iv-s" style="grid-template-columns:2fr 1fr"><button type="button" class="rs-t rs-b'+(R.length?'':' iv-nb')+'" id="rc-voir"><span class="rs-i">'+(R.length?IC.croix:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'))+'</span><b>'+esc(cli.n)+' accepte les travaux</b><small>'+(R.length?'avec '+R.length+' réserve'+(R.length>1?'s':'')+' · toucher pour les voir':'sans réserve')+'</small></button>'+
  '<button type="button" class="rs-t rs-b" id="rc-eff"><span class="rs-i">'+IC.refaire+'</span><b>Effacer</b><small>la signature</small></button></div>'+
  '<div class="cp-sigz rs-t"><canvas id="rc-can" aria-label="Zone de signature"></canvas><span id="rc-hint">Signez ici avec le doigt</span></div></div>':
  '<p style="margin:0 0 8px"><b>'+esc(cli.n)+'</b> accepte les travaux de <b>'+esc(c.t)+'</b>, '+(R.length?'avec '+R.length+' réserve'+(R.length>1?'s':'')+' :':'sans réserve.')+'</p>'+
  (R.length?'<ul class="cp-rl">'+R.map(function(r){return '<li>'+esc(r.t)+' <small>('+esc(r.pc)+' · '+esc(entDe(c,r.ent).n)+')</small></li>'}).join('')+'</ul>':'')+
  '<div class="cp-sigz"><canvas id="rc-can" aria-label="Zone de signature"></canvas><span id="rc-hint">Signez ici avec le doigt</span></div><button type="button" class="lnk" id="rc-eff">Effacer</button>';
 X.xopen('Signature de '+cli.n,'Réception du chantier '+c.n,h,'<button class="btn" data-xclose>Annuler</button><button class="btn go" id="rc-ok">Valider la réception</button>',function(){
  var rv=$('#xsheet #rc-voir');if(rv&&R.length)rv.addEventListener('click',function(){ivGrille('Les réserves',R.length+' à lever après la réception',R.map(function(r){var e=entDe(c,r.ent);return '<div class="rs-t rs-b iv-nb"><span class="rs-i">'+icQ(e)+'</span><b>'+esc(r.t)+'</b><small>'+esc(r.pc)+' · '+esc(e.n)+'</small></div>'}),function(){})});
  var cv=$('#rc-can'),z=cv.parentNode,dr=0,a=0,ctx;function taille(){var r=z.getBoundingClientRect(),k=window.devicePixelRatio||1;cv.width=r.width*k;cv.height=r.height*k;ctx=cv.getContext('2d');ctx.scale(k,k);ctx.lineWidth=2.4;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=getComputedStyle(z).color}taille();
  function pt(e){var r=cv.getBoundingClientRect(),t=e.touches?e.touches[0]:e;return [t.clientX-r.left,t.clientY-r.top]}
  function go(e){dr=1;a=1;$('#rc-hint').hidden=true;var p=pt(e);ctx.beginPath();ctx.moveTo(p[0],p[1]);e.preventDefault()}
  function mv(e){if(!dr)return;var p=pt(e);ctx.lineTo(p[0],p[1]);ctx.stroke();e.preventDefault()}
  function up(){dr=0}
  cv.addEventListener('pointerdown',go);cv.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
  $('#rc-eff').addEventListener('click',function(){ctx.clearRect(0,0,cv.width,cv.height);a=0;$('#rc-hint').hidden=false});
  $('#rc-ok').addEventListener('click',function(){if(!a){X.toast('La signature manque',cli.n+' signe avec le doigt dans le cadre.');return}
   P.recep={d:auj(),qui:cli.n,n:R.length,sig:cv.toDataURL('image/png'),L:R.map(function(r){return [r.t,r.pc,entDe(c,r.ent).n]})};saveCH();if(rfOn())X.xclose();pv(c);recharger(ong==='conv'?'conv':'equipe','#cp-res')})},rfOn()?!!document.querySelector('#xsheet.on'):undefined)}
/* 8/12 Cyril « pour toutes les fenêtres » : le procès-verbal en tuiles ; la feuille complète s'ouvre depuis la tuile « Le document » */
function pv2(c){var P=part(c),R=P.recep;if(!R)return;
 var h='<div class="iv-f iv-pv"><div class="rs-t iv-pvs"><img alt="Signature de '+esc(R.qui)+'" src="'+R.sig+'"><small>'+esc(R.qui)+' · signé le '+esc(dt(R.d))+'</small></div>'+
  '<div class="rs-g iv-s" style="grid-template-columns:1fr 1fr"><button type="button" class="rs-t rs-b'+(R.n?'':' iv-nb')+'" id="pv-res"><span class="rs-i">'+(R.n?IC.croix:I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'))+'</span><b>'+(R.n?R.n+' réserve'+(R.n>1?'s':''):'Sans réserve')+'</b><small>'+(R.n?'à lever · toucher pour voir':'réception prononcée')+'</small></button>'+
  '<button type="button" class="rs-t rs-b" id="pv-doc"><span class="rs-i">'+IC.docs+'</span><b>Le document</b><small>Procès-verbal complet</small></button></div></div>';
 X.xopen('Procès-verbal de réception',c.n+' · '+(R.n?'avec '+R.n+' réserve'+(R.n>1?'s':''):'sans réserve'),h,'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="pv-env">Envoyer à tous</button>',function(){
  var r=$('#xsheet #pv-res');if(r&&R.n)r.addEventListener('click',function(){ivGrille('Les réserves',R.n+' à lever',R.L.map(function(l){return '<div class="rs-t rs-b iv-nb"><span class="rs-i">'+IC.croix+'</span><b>'+esc(l[0])+'</b><small>'+esc(l[1])+' · '+esc(l[2])+'</small></div>'}),function(){})});
  $('#xsheet #pv-doc').addEventListener('click',function(){pv(c,true)});
  pvEnvoi(c,$('#xsheet #pv-env'))},!!document.querySelector('#xsheet.on'))}
function pv(c,feuille){var P=part(c),R=P.recep;if(!R)return;if(rfOn()&&!feuille)return pv2(c);
 var h='<div class="pdf" role="document"><div class="pdf-h"><div>'+(function(){var E=window.PCPDF?PCPDF.entreprise():{n:'Dupont Rénovation'};return '<b>'+esc(E.n)+'</b><span>'+esc([E.adr,E.siret?'SIRET '+E.siret:''].filter(Boolean).join(' · '))+'</span>'})()+'</div><div class="r"><span class="pdf-t">PROCÈS-VERBAL</span><span>de réception des travaux</span><span>'+esc(dt(R.d))+'</span></div></div>'+
  '<div class="pdf-c"><span class="pdf-k">Chantier</span><b>'+esc(c.n)+' · '+esc(c.v||'')+'</b><span>'+esc(c.t)+'</span><span class="pdf-k" style="margin-top:6px">Décision</span><span>Réception prononcée '+(R.n?'avec '+R.n+' réserve'+(R.n>1?'s':''):'sans réserve')+'.</span></div>'+
  (R.n?'<table><thead><tr><th>Réserve</th><th>Pièce</th><th>À corriger par</th></tr></thead><tbody>'+R.L.map(function(l){return '<tr><td>'+esc(l[0])+'</td><td>'+esc(l[1])+'</td><td>'+esc(l[2])+'</td></tr>'}).join('')+'</tbody></table>':'')+
  '<div class="pdf-s"><p>Les réserves sont levées dans un délai convenu entre les parties. [Mentions légales de la réception]</p></div>'+
  '<div class="cp-pvsig"><span>Le client, '+esc(R.qui)+'</span><img alt="Signature" src="'+R.sig+'"></div></div>';
 X.xopen('Procès-verbal de réception',c.n,h,feuille?'<button class="btn go" data-xclose>Retour</button>':'<button class="btn" data-xclose>Fermer</button><button class="btn go" id="pv-env">Envoyer à tous</button>',function(){
  var e=$('#pv-env');if(e)pvEnvoi(c,e)},!!feuille)}
/* 8/12 (règle « aucun bouton qui fait semblant ») : « Envoyer à tous » fabrique le vrai PDF du procès-verbal dans l'appareil
   et ouvre le partage du téléphone (Mail, Messages, WhatsApp…) ; sur ordinateur, le PDF s'enregistre et la messagerie s'ouvre. */
function pvEnvoi(c,b){if(!b)return;if(window.PCPDF)PCPDF.charge().catch(function(){});
 b.addEventListener('click',function(){if(!window.PCPDF){X.toast('PDF impossible','Rechargez l\'Espace.');return}var P=part(c),R=P.recep,E=PCPDF.entreprise();
  PCPDF.envoyer(b,function(J){return {blob:pvPdf(J,c,R,E).output('blob')}},{nom:PCPDF.nomFichier('PV-reception-'+c.n),titre:'Procès-verbal · '+c.n,sujet:'Procès-verbal de réception · '+c.n,
   texte:'Bonjour,\nVoici le procès-verbal de réception du chantier '+c.n+(c.v?' ('+c.v+')':'')+', signé par '+R.qui+' le '+dt(R.d)+', '+(R.n?'avec '+R.n+' réserve'+(R.n>1?'s':''):'sans réserve')+'.\n\n'+E.n}).then(function(x){
   if(x==='partage'||x==='pc'){R.env=auj();saveCH();if(x==='partage')X.toast('Procès-verbal envoyé','Le PDF est parti.')}})})}
function pvPdf(J,c,R,E){var doc=PCPDF.page(J),W=595.28,M=40,y=56,CW=W-2*M;
 doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text(E.n,M,y);doc.setFont('helvetica','normal');doc.setFontSize(9);doc.setTextColor(120);
 var co=[E.adr,E.siret?'SIRET '+E.siret:'',E.tel,E.mail].filter(Boolean).join(' · ');if(co)doc.text(doc.splitTextToSize(co,CW*0.55),M,y+14);
 doc.setTextColor(24);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('PROCÈS-VERBAL',W-M,y,{align:'right'});doc.setFont('helvetica','normal');doc.setFontSize(9.5);doc.text('de réception des travaux',W-M,y+14,{align:'right'});doc.text(new Date(R.d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),W-M,y+27,{align:'right'});
 y+=56;doc.setFillColor(242,242,242);doc.roundedRect(M,y,CW,78,10,10,'F');doc.setFontSize(8.5);doc.setTextColor(140);doc.text('CHANTIER',M+16,y+20);doc.text('DÉCISION',M+16,y+52);
 doc.setTextColor(24);doc.setFontSize(11);doc.setFont('helvetica','bold');doc.text(doc.splitTextToSize(c.n+(c.v?' · '+c.v:'')+(c.t?' · '+c.t:''),CW-120)[0],M+90,y+20);doc.setFont('helvetica','normal');
 doc.text('Réception prononcée '+(R.n?'avec '+R.n+' réserve'+(R.n>1?'s':''):'sans réserve')+'.',M+90,y+52);y+=104;
 if(R.n){doc.setFontSize(8.5);doc.setTextColor(140);doc.text('RÉSERVE',M,y);doc.text('PIÈCE',M+CW*0.55,y);doc.text('À CORRIGER PAR',M+CW*0.75,y);y+=8;doc.setDrawColor(225);doc.line(M,y,W-M,y);y+=16;doc.setTextColor(24);doc.setFontSize(10);
  R.L.forEach(function(l){var t=doc.splitTextToSize(String(l[0]||''),CW*0.52);if(y+t.length*13>700){doc.addPage();y=56}doc.text(t,M,y);doc.text(doc.splitTextToSize(String(l[1]||''),CW*0.18)[0]||'',M+CW*0.55,y);doc.text(doc.splitTextToSize(String(l[2]||''),CW*0.25)[0]||'',M+CW*0.75,y);y+=t.length*13+6;doc.line(M,y-4,W-M,y-4);y+=8})}
 if(y>640){doc.addPage();y=56}y+=10;doc.setFontSize(9);doc.setTextColor(120);doc.text(doc.splitTextToSize('Les réserves sont levées dans un délai convenu entre les parties.',CW),M,y);y+=34;
 doc.setTextColor(24);doc.setFontSize(10);doc.text('Le client, '+R.qui,M,y);try{doc.addImage(R.sig,'PNG',M,y+8,180,72)}catch(e){}doc.setFontSize(9);doc.setTextColor(120);doc.text('Signé le '+dt(R.d),M,y+96);
 return doc}
/* le client : son lien, ce qu'il voit, et sa conversation avec vous */
function cliRow(c){var k=cliDe(c),P=part(c);if(c.st==='done'&&!k)return '';
 if(!k)return P.termine?'':'<button type="button" class="cp-e" id="cp-clinv"><span class="cp-mi">'+IC_CLI+'</span><span class="tx"><b>Inviter le client</b><small>Il suit son chantier, signale un souci, parle avec vous</small></span><span class="cp-go">›</span></button>';
 return '<button type="button" class="cp-e" id="cp-cli"><span class="cp-mi">'+IC_CLI+'</span><span class="tx"><b>'+esc(k.n)+'</b><small>Client · '+esc(k.vu||'invitation envoyée')+' · '+'parle avec '+esc(avecDe(k))+'</small></span><span class="cp-go">›</span></button>'}
function ficheCli2(c){var k=cliDe(c);if(!k)return;var V=[['vAvc','L\'avancement',IC.chantier],['vPlan','Le plan',IC.plan],['vPh','Les photos',IC.photo]];
 var T=['<div class="rs-t rs-b iv-nb"><span class="rs-i">'+IC.cadenas+'</span><b>Code '+esc(k.code)+'</b><small>Lien envoyé par SMS</small></div>',
  '<button type="button" class="rs-t rs-b" id="iv-avec"><span class="rs-i">'+IC.equipe+'</span><b>Qui lui répond</b><small>'+esc(avecDe(k))+'</small></button>'].concat(
  V.map(function(x){var on=k[x[0]]===1;return '<button type="button" class="rs-t rs-b'+(on?' on':'')+'" data-cpv="'+x[0]+'" role="switch" aria-checked="'+on+'"><span class="rs-i">'+x[2]+'</span><b>'+x[1]+'</b><small>'+(on?'Il le voit':'Il ne le voit pas')+'</small></button>'}),
  ['<button type="button" class="rs-t rs-b" id="cp-cren"><span class="rs-i">'+IC.sms+'</span><b>Renvoyer son lien</b><small>par SMS</small></button>']);
 X.xopen(k.n,'Client · '+c.n+' · jamais vos prix ni vos notes','<div class="iv-f iv-seul"><div class="iv-p n6">'+T.join('')+'</div></div>','<button class="btn" data-xclose>Fermer</button><a class="btn go" style="text-decoration:none;display:flex;align-items:center;justify-content:center" href="invite.html?c=1&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Voir sa page</a>',function(){
  var re=function(){recharger(ong==='conv'?'conv':'equipe')};
  $$('#xsheet [data-cpv]').forEach(function(t){t.addEventListener('click',function(){var f=t.dataset.cpv,on;k[f]=k[f]===1?0:1;on=k[f]===1;saveCH();t.setAttribute('aria-checked',String(on));t.classList.toggle('on',on);t.querySelector('small').textContent=on?'Il le voit':'Il ne le voit pas';X.toast(t.querySelector('b').textContent+(on?' : '+k.n+' le voit':' : '+k.n+' ne le voit plus'),on?'À sa prochaine ouverture.':'')})});
  $('#iv-avec').addEventListener('click',function(){var L0=avecL(k).slice(),L=L0.slice();
   X.xopen('Qui lui répond','Seules ces personnes lisent ses messages','<div class="iv-f iv-seul"><div class="iv-p n'+Math.min(gensAvec().length,6)+'">'+gensAvec().map(function(p){var d=p.g==='dir',on=d||L.indexOf(p.n)>=0;return '<button type="button" class="rs-t rs-b'+(on?' on':'')+'" data-cpavec="'+esc(p.n)+'"'+(d?' disabled':'')+'><span class="rs-i">'+IC_CLI+'</span><b>'+esc(p.n)+'</b><small>'+(d?'Direction · toujours':esc(p.r||''))+'</small></button>'}).join('')+'</div></div>',
    '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="iv-aok">Enregistrer</button>',function(){
    $$('#xsheet [data-cpavec]').forEach(function(b){b.addEventListener('click',function(){var n=b.dataset.cpavec,i=L.indexOf(n);if(i>=0)L.splice(i,1);else L.push(n);b.classList.toggle('on',i<0)})});
    $('#iv-aok').addEventListener('click',function(){k.avec=L;k.commun=0;saveCH();re();X.xretour();var sm=$('#xsheet #iv-avec small');if(sm)sm.textContent=avecDe(k);X.toast('Enregistré',avecDe(k)+' lisent ses messages.')})},true)});
  $('#cp-cren').addEventListener('click',function(){if(window.PCACCES&&PCACCES.reel()){X.xclose();setTimeout(function(){PCACCES.lienInvite({kind:'cli',ch:c.id,chn:c.n,n:k.n,tel:k.tel,mail:k.mail})},250);return}
   if(window.PCACCES&&PCACCES.boutonsEnvoi)X.xopen('Renvoyer son lien',k.n,PCACCES.boutonsEnvoi(k.tel||'',k.mail||'','Votre chantier '+c.n,'Bonjour, voici votre lien pour suivre votre chantier : '+location.origin+'/espace-depart/invite.html?c=1&ch='+encodeURIComponent(c.id)),'<button class="btn go" data-xclose>Retour</button>',null,true)});
  if(window.PCACCES)PCACCES.codeInvite({kind:'cli',ch:c.id,n:k.n},$('#x-in'))},!!document.querySelector('#xsheet.on'))}
function ficheCli(c){if(rfOn())return ficheCli2(c);var k=cliDe(c);if(!k)return;
 var h='<div class="cp-tete"><span class="cp-mi gros">'+IC_CLI+'</span><div><b>'+esc(k.n)+'</b><small>Client du chantier</small></div></div>'+
  '<div class="cp-l" style="margin-top:14px"><span class="r">'+IC.cadenas+'</span><span class="tx"><b>Code personnel '+esc(k.code)+'</b><small>Lien envoyé par SMS · code SMS à la 1re ouverture</small></span></div>'+
  /* LE CLIENT NE PARLE QU'À LA PERSONNE CONCERNÉE (Cyril 24/11, ex. RT2O) : une seule personne de l'entreprise, jamais au reste du chantier */
  '<p class="hint" style="margin:16px 0 6px">Dans la conversation avec '+esc(k.n)+' :</p><div class="cp-avec">'+gensAvec().map(function(p){var d=p.g==='dir',on=d||avecL(k).indexOf(p.n)>=0;return '<button type="button" class="btn" data-cpavec="'+esc(p.n)+'" aria-pressed="'+on+'"'+(d?' disabled':'')+'>'+esc(p.n)+'<small>'+(d?'Direction · toujours':esc(p.r||''))+'</small></button>'}).join('')+'</div>'+
  '<p class="hint" style="margin:8px 0 0">Les patrons y sont toujours. Touchez un prénom pour l\'ajouter ou le retirer : seules ces personnes lisent ses messages et lui répondent. Les autres salariés et les entreprises ne les voient jamais.</p>'+
  /* CE QUE LE CLIENT VOIT (Cyril 24/11 : « qu'il n'ait accès à rien à part sa conversation, ou ce qu'on lui autorise ») : tout fermé par défaut */
  '<p class="hint" style="margin:18px 0 8px"><b>Ce que '+esc(k.n)+' voit</b></p><div class="cp-l"><span class="r">'+IC.cadenas+'</span><span class="tx"><b>Toujours</b><small>Sa conversation (les patrons et les personnes ajoutées) et les problèmes qu\'il signale. Rien d\'autre.</small></span></div>'+
  '<div style="display:grid;gap:14px;margin-top:12px">'+[['vAvc','L\'avancement','Le pourcentage et l\'étape en cours, sans aucun montant'],['vPlan','Le plan','Le dessin seul, sans aucun prix, en lecture seule'],['vPh','Les photos','Les photos du chantier']].map(function(x){return '<div class="ch-sw"><span>'+x[1]+'<small>'+x[2]+'</small></span><button type="button" class="ch-tg" role="switch" aria-checked="'+(k[x[0]]===1)+'" data-cpv="'+x[0]+'" aria-label="'+esc(x[1])+' visible par le client"></button></div>'}).join('')+'</div>'+
  '<div class="cp-l" style="margin-top:12px"><span class="r">'+IC.cadenas+'</span><span class="tx"><b>Jamais</b><small>Prix, devis, factures, vos notes, le planning, les autres chantiers, les autres clients, les entreprises et leurs conversations.</small></span></div>'+
  '<button type="button" class="btn" id="cp-cren" style="width:100%;margin-top:14px">Renvoyer son lien</button>';
 X.xopen(k.n,'Sur le chantier '+c.n,h,'<button class="btn" data-xclose>Fermer</button><a class="btn go" style="text-decoration:none;display:flex;align-items:center;justify-content:center" href="invite.html?c=1&ch='+encodeURIComponent(c.id)+'" target="_blank" rel="noopener">Voir sa page</a>',function(){
  $$('[data-cpavec]').forEach(function(b){b.addEventListener('click',function(){var n=b.dataset.cpavec,L=avecL(k),i=L.indexOf(n);if(i>=0)L.splice(i,1);else L.push(n);k.avec=L;k.commun=0;saveCH();b.setAttribute('aria-pressed',String(i<0));recharger(ong==='conv'?'conv':'equipe');
   X.toast(i<0?n+' est ajouté à la conversation':n+' est retiré de la conversation',i<0?'Il lit les messages de '+k.n+' et peut lui répondre.':'Il ne voit plus ses messages.')})});
  $$('[data-cpv]').forEach(function(t){t.addEventListener('click',function(){var f=t.dataset.cpv;k[f]=k[f]===1?0:1;saveCH();t.setAttribute('aria-checked',String(k[f]===1));X.toast(t.getAttribute('aria-label').replace(' visible par le client','')+(k[f]?' : '+k.n+' le voit':' : '+k.n+' ne le voit plus'),k[f]?'À sa prochaine ouverture.':'')})});
  $('#cp-cren').addEventListener('click',function(){if(window.PCACCES&&PCACCES.reel()){X.xclose();setTimeout(function(){PCACCES.lienInvite({kind:'cli',ch:c.id,chn:c.n,n:k.n,tel:k.tel,mail:k.mail})},250);return}X.toast('Espace de démonstration','Avec votre compte connecté, son lien part vraiment par SMS ou e-mail.')});
  if(window.PCACCES)PCACCES.codeInvite({kind:'cli',ch:c.id,n:k.n},$('#x-in'))})}
/* TRÈS PRIVÉ (Cyril 19/11) : chaque conversation dit clairement qui la lit, juste au-dessus de la case où l'on écrit.
   Données séparées : la conversation du client (part.cli.msgs) n'est jamais envoyée aux entreprises ; à brancher côté service
   avec un filtre par lien (chaque code ne reçoit que SES conversations). */
var IC_LOCK=I('<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>');
function luPar(c){var P=part(c),L=P.ent.filter(function(e){return !offE(c,e)}).map(function(e){return e.n});
 return '<p class="cp-lu">'+IC_LOCK+'<span>Lu par : vous, '+esc(L.join(', '))+'</span></p>'}
/* avec qui le client parle : la personne choisie, sinon le patron */
function gensAvec(){var L=window.PCROLE&&PCROLE.pers?PCROLE.pers():[];return L.length?L:[{n:'Vous',r:'Patron'}]}
function avecL(k){return Array.isArray(k&&k.avec)?k.avec:k&&k.avec?[k.avec]:[]}
function avecDe(k){var P=(window.PCROLE&&PCROLE.patron)||'vous';return [P].concat(avecL(k).filter(function(n){return n!==P})).join(', ')}
function moiMembre(){return window.PCROLE&&PCROLE.membre?PCROLE.membre():null}
function voitCli(k){var m=moiMembre();if(m)return m.col==='dir'||avecL(k).indexOf(m.n)>=0;var r=window.PCROLE&&PCROLE.moi?PCROLE.moi():null;return !r||r.g==='dir'||avecL(k).indexOf(r.n)>=0}
/* 8/12 : renommée (même nom que la fiche du client plus haut : la tuile Client montrait la conversation au lieu de la fiche depuis le 19/11) */
function cliConv(c){var k=cliDe(c);if(!k)return '';
 if(!voitCli(k))return '<div class="card cp-priv" id="cp-cfil"><p class="cp-lu priv" style="margin:0">'+IC_LOCK+'<span>La conversation de '+esc(k.n)+' est privée : '+esc(avecDe(k))+' seulement.</span></p></div>';
 k.nl=0;
 var dj='',fil=k.msgs.map(function(x){var j=jourDe(x.h),sep=j!==dj?'<div class="cp-j"><span>'+esc(j)+'</span></div>':'';dj=j;var moi=x.de==='moi',hh=String(x.h||'').split(' · ');
  return sep+'<div class="cp-m'+(moi?' moi':'')+'">'+(moi?'':'<span class="cp-av">'+IC_CLI+'</span>')+'<div class="cp-c">'+(moi?(x.par?'<span class="cp-n">'+esc(x.par)+'</span>':''):'<span class="cp-n">'+esc(k.n)+' <small>Client</small></span>')+'<div class="cp-r"><p class="cp-bu">'+esc(x.t)+'</p></div><span class="cp-h">'+esc(hh[1]||'')+'</span></div></div>'}).join('');
 return '<div class="card cp-priv" id="cp-cfil"><div class="row" style="margin-bottom:8px"><b>Avec '+esc(k.n)+'</b><span style="font-size:12px;color:var(--muted)">conversation privée</span></div>'+
  '<p class="cp-lu priv">'+IC_LOCK+'<span>Privé : '+esc(k.n)+' et '+esc(avecDe(k))+' seulement. Ni le reste de l\'équipe ni les entreprises ne lisent ces messages.</span></p><div class="cp-fil">'+fil+'</div>'+
  (part(c).termine?'':'<div class="cp-w"><textarea id="cp-ct" rows="1" placeholder="Écrire à '+esc(k.n)+' seulement…"></textarea><button type="button" class="cp-ro go" id="cp-csend" aria-label="Envoyer">'+I('<path d="M5 12h13M13 6l6 6-6 6"/>')+'</button></div>')+'</div>'}
function lierResCard(c){
 $$('#cp-res [data-cprs]').forEach(function(b){b.addEventListener('click',function(){ficheRes(c,+b.dataset.cprs)})});
 $$('#cp-res [data-rtri]').forEach(function(b){b.addEventListener('click',function(){X.lsSet('pc-res-tri',b.dataset.rtri);var o=$('#cp-res'),y=o.getBoundingClientRect().top;o.outerHTML=resCard(c);lierResCard(c);window.scrollBy(0,$('#cp-res').getBoundingClientRect().top-y)})});
 var pm=$('#cp-plm');if(pm)pm.addEventListener('click',function(){pm.classList.toggle('grand');pm.setAttribute('aria-label',pm.classList.contains('grand')?'Réduire le plan':'Agrandir le plan')});
 $$('#cp-res [data-rmore]').forEach(function(b){b.addEventListener('click',function(){b.nextElementSibling.hidden=false;b.remove()})});
 var s=$('#cp-sig');if(s)s.addEventListener('click',function(){signaler(c)});
 var r=$('#cp-rec');if(r)r.addEventListener('click',function(){reception(c)});
 var p=$('#cp-pv');if(p)p.addEventListener('click',function(){pv(c)})}
function lierRes(c){lierResCard(c);
 var k=$('#cp-cli');if(k)k.addEventListener('click',function(){ficheCli(c)});
 var ki=$('#cp-clinv');if(ki)ki.addEventListener('click',function(){var o=dos({dos:c.dos});part(c).cli={n:(o&&o.n)||c.n,code:codeNeuf(),vu:'',commun:0,nl:0,msgs:[],tel:(o&&o.tel)||''};saveCH();recharger(ong==='conv'?'conv':'equipe');
  if(window.PCACCES&&PCACCES.reel()){var k=part(c).cli;setTimeout(function(){PCACCES.lienInvite({kind:'cli',ch:c.id,chn:c.n,n:k.n,tel:k.tel,mail:k.mail})},300);return}X.toast('Espace de démonstration','Avec votre compte connecté, son lien part vraiment par SMS ou e-mail.')});
 var t=$('#cp-ct'),se=$('#cp-csend');if(t)t.addEventListener('input',function(){t.style.height='auto';t.style.height=Math.min(140,t.scrollHeight)+'px'});
 if(se)se.addEventListener('click',function(){var v=(t.value||'').trim();if(!v){t.focus();return}var m=moiMembre(),h=maint();
  if(m){se.disabled=true;PCROLE.api('/espace/client-msg',{ch:c.id,t:v,h:h}).then(function(x){se.disabled=false;if(!x||!x.ok){X.toast('Pas envoyé',(x&&x.erreur)||'');return}cliDe(c).msgs.push({de:'moi',par:m.n,t:v,h:h});recharger(ong==='conv'?'conv':'equipe','#cp-cfil');X.toast('Envoyé à '+cliDe(c).n+' seulement','')},function(){se.disabled=false;X.toast('Pas de réseau','')});return}
  var r=window.PCROLE&&PCROLE.moi?PCROLE.moi():null;cliDe(c).msgs.push({de:'moi',par:r&&r.g!=='dir'?r.n:undefined,t:v,h:h});saveCH();recharger(ong==='conv'?'conv':'equipe','#cp-cfil');X.toast('Envoyé à '+cliDe(c).n+' seulement','Aucune entreprise ne le voit.')})}

/* ---------- créer un chantier ---------- */
var NC=null;
function nouveau(){var CC=clientsChoix(),K=CC.map(function(x){return x.k}),CI={};CC.forEach(function(x){CI[x.k]=x});NC=NC||{cli:K[0]||''};if(K.indexOf(NC.cli)<0)NC.cli=K[0]||'';
 var d0=new Date(),d1=new Date(d0.getTime()+86400000);var iso=function(d){return d.toISOString().slice(0,10)};
 /* 8/12 Cyril : toutes les fenêtres en tuiles. Le formulaire = des champs en tuiles (mêmes id, mêmes branchements) */
 var fm=rfOn()?'<div class="iv-fm"><div class="iv-2"><label class="rs-t iv-in"><small>Pour quel client</small><select id="nc-c">'+K.map(function(k){return '<option value="'+esc(k)+'"'+(NC.cli===k?' selected':'')+'>'+esc(CI[k].n)+(CI[k].v?' · '+esc(CI[k].v):'')+'</option>'}).join('')+'</select></label>'+
  '<button type="button" class="rs-t rs-b iv-nc" id="nc-nc"><span class="rs-i">'+IC.plus+'</span><b>Nouveau client</b></button></div>'+
  '<label class="rs-t iv-in"><small>Les travaux</small><input id="nc-t" placeholder="Par ex. cloison du séjour avec une porte" value="'+esc(NC.t||'')+'" autocomplete="off"></label>'+
  '<label class="rs-t iv-in"><small>Ville du chantier</small><input id="nc-v" placeholder="Ville" value="'+esc(NC.v||(CI[NC.cli]&&CI[NC.cli].v)||'')+'" autocomplete="off"></label>'+
  '<div class="iv-2 iv-22"><label class="rs-t iv-in"><small>Début</small><input type="date" id="nc-d1" value="'+(NC.d1||iso(d0))+'"></label><label class="rs-t iv-in"><small>Fin</small><input type="date" id="nc-d2" value="'+(NC.d2||iso(d1))+'"></label></div></div>':null;
 X.xopen('Créer un chantier',fm?'Ensuite : pré-devis, devis et factures dans le chantier':'Choisissez le client, puis les travaux',fm||'<div class="ch-f">'+
  '<label>Pour quel client<select id="nc-c">'+K.map(function(k){return '<option value="'+esc(k)+'"'+(NC.cli===k?' selected':'')+'>'+esc(CI[k].n)+(CI[k].v?' · '+esc(CI[k].v):'')+'</option>'}).join('')+'</select></label>'+
  '<button type="button" class="lnk" id="nc-nc">+ Nouveau client</button>'+
  '<label>Les travaux<input id="nc-t" placeholder="Par ex. cloison du séjour avec une porte" value="'+esc(NC.t||'')+'"></label>'+
  '<label>Ville du chantier<input id="nc-v" placeholder="Ville" value="'+esc(NC.v||(CI[NC.cli]&&CI[NC.cli].v)||'')+'"></label>'+
  '<div class="two"><label>Début<input type="date" id="nc-d1" value="'+(NC.d1||iso(d0))+'"></label><label>Fin<input type="date" id="nc-d2" value="'+(NC.d2||iso(d1))+'"></label></div>'+
  '<p class="hint" style="margin:0">Ensuite, dans le chantier : créez le pré-devis, le devis, les factures d\'acompte et les factures.</p></div>',
  '<button class="btn" data-xclose>Annuler</button><button class="btn go" id="nc-ok">Créer le chantier</button>',function(){
  var garder=function(){NC.cli=$('#nc-c').value;NC.t=$('#nc-t').value;NC.v=$('#nc-v').value;NC.d1=$('#nc-d1').value;NC.d2=$('#nc-d2').value};
  /* la liste complète des clients de l'Espace arrive du service : on la remet à jour si elle a bougé */
  if(enVrai()&&X.cf&&X.cf.chargerVrais)X.cf.chargerVrais(function(){var s=$('#nc-c');if(!s||!document.body.contains(s))return;garder();if(clientsChoix().length!==K.length)nouveau()});
  $('#nc-c').addEventListener('change',function(){var o=CI[this.value];if(o)$('#nc-v').value=o.v||''});
  $('#nc-nc').addEventListener('click',function(){garder();var retour=function(k){var o=k&&dos({dos:k});if(o){NC.cli=k;NC.v=o.v||NC.v}nouveau()};
   if(X.cf&&X.cf.nouveauClient)X.cf.nouveauClient(retour);else clientSecours(retour);});
  $('#nc-ok').addEventListener('click',function(){garder();if(!NC.t.trim()){$('#nc-t').focus();return}creer(NC);NC=null;});});}
function dt(s){var d=new Date(s+'T12:00:00');return isNaN(d)?'':d.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'numeric'})}
function creer(n){var o=dos({dos:n.cli}),id='c'+Date.now().toString(36);
 CH[id]={id:id,dos:n.cli,n:o?o.n:'Client',v:n.v||(o&&o.v)||'',t:n.t.trim(),st:'start',dv:'',d1:n.d1||'',d2:n.d2||n.d1||'',dates:(n.d1?dt(n.d1)+(n.d2&&n.d2!==n.d1?' → '+dt(n.d2):''):'dates à fixer'),
  ouv:[['Travaux',100,0]],fin:{ht:0,tva:10,ac:0},four:[],fst:{},prev:0,reel:[],notes:[],ph:[],docs:[],avis:{on:true,quand:'lendemain'}};
 if(o){o.k='chantier';o.ch=id}saveCH();
 if(window.PCPLAN&&PCPLAN.chantier&&n.d1)PCPLAN.chantier(CH[id],n.d1,n.d2||n.d1);
 X.xclose();vue='cours';ouvrir(id);X.toast('Chantier créé',CH[id].n+' · prochaine étape : le devis.');}
/* Petit formulaire de secours, si l'onglet Clients n'en propose pas encore (même format que clients.js) */
function clientSecours(cb){var ty='part';
 var corps=function(){return '<div class="ch-f"><div class="seg2"><button type="button" class="btn" data-ty="part" aria-pressed="'+(ty==='part')+'">Particulier</button><button type="button" class="btn" data-ty="pro" aria-pressed="'+(ty==='pro')+'">Professionnel</button></div>'+
  (ty==='pro'?'<label>Entreprise<input id="cs-e"></label><label>SIRET<input id="cs-s" inputmode="numeric"></label>':'')+
  '<div class="two"><label>Prénom<input id="cs-p" autocomplete="given-name"></label><label>Nom<input id="cs-n" autocomplete="family-name"></label></div>'+
  '<label>Téléphone<input id="cs-t" type="tel" autocomplete="tel"></label><label>E-mail<input id="cs-m" type="email" autocomplete="email"></label>'+
  '<label>Adresse<input id="cs-a" autocomplete="street-address"></label><div class="two"><label>Code postal<input id="cs-cp" inputmode="numeric" autocomplete="postal-code"></label><label>Ville<input id="cs-v" autocomplete="address-level2"></label></div></div>'};
 X.xopen('Nouveau client','Particulier ou professionnel',corps(),'<button class="btn" id="cs-x">Retour</button><button class="btn go" id="cs-ok">Enregistrer le client</button>',function(){
  var lier2=function(){$$('[data-ty]').forEach(function(b){b.addEventListener('click',function(){ty=b.dataset.ty;$('#x-in').innerHTML=corps();lier2()})})};lier2();
  $('#cs-x').addEventListener('click',function(){cb(null)});
  $('#cs-ok').addEventListener('click',function(){var v=function(s){var e=$(s);return e?e.value.trim():''};var nom=v('#cs-n'),pre=v('#cs-p'),ent=v('#cs-e');
   if(!nom&&!ent){($('#cs-e')||$('#cs-n')).focus();return}
   var k='n'+Date.now().toString(36),o={n:ty==='pro'&&ent?ent:(pre?pre+' ':'')+nom,prenom:pre,nom:nom,type:ty,entreprise:ent,siret:v('#cs-s'),v:v('#cs-v'),cp:v('#cs-cp'),adr:[v('#cs-a'),[v('#cs-cp'),v('#cs-v')].filter(Boolean).join(' ')].filter(Boolean).join(', '),tel:v('#cs-t'),mail:v('#cs-m'),t:'',k:'visite',src:'Ajouté à la main',chat:[],ph:[],docs:[],hist:[[jour(),'Client ajouté par vous']]};
   if(ty==='pro'&&pre)o.contact=pre+' '+nom;
   DOS[k]=o;var N=X.lsGet('pc-cl1',{});N[k]=o;X.lsSet('pc-cl1',N);cb(k);});});}

(function(){var st=document.createElement('style');st.textContent='.ch-pmini{display:block;width:100%;max-height:260px;margin:10px 0}';document.head.appendChild(st)})();
/* « Ouvrir le plan » / « Créer le plan » : la carte se redessine quand le plan arrive, d'où l'écoute sur la page */
document.addEventListener('click',function(e){var r=e.target.closest&&e.target.closest('[data-chrel]');if(r){e.preventDefault();var c=CH[r.getAttribute('data-chrel')],s=document.getElementById('ch-rel');if(c&&s&&s.value){c.dos=s.value;var o=dos(c);if(o){c.n=o.n;if(!c.v&&o.v)c.v=o.v}saveCH();X.toast('Chantier relié',(o?o.n:'')+' · son dossier s\'affiche.');ouvrir(c.id,ong)}return}
 var b=e.target.closest&&e.target.closest('[data-chplan]');if(!b)return;e.preventDefault();var k=b.getAttribute('data-chplan'),p=planDe(k);if(window.PCPLANS&&PCPLANS.ouvrirPour)PCPLANS.ouvrirPour(k,p&&p.plan)});
/* 8/12 15h17 Cyril « rien qui dépasse des blocs » : dans les fenêtres en tuiles, un texte trop long pour sa tuile
   rapetisse un peu (jusqu'à 10 px) au lieu d'être coupé. Recalculé à l'ouverture, au changement de page et de taille d'écran. */
(function(){var xi=document.getElementById('x-in');if(!xi)return;var t=0;
 function coupe(e){return e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1}
 /* une grille qui n'a pas la place pour toutes ses tuiles (ex. iPhone SE) : les dernières passent dans une tuile « Voir les N autres »,
    jamais de tuile écrasée ni de texte coupé */
 function tient(g){if(g.closest('#xsheet.ns-chx'))return;if(g.dataset.ivt||g.classList.contains('iv-tous')||!g.offsetParent)return;g.dataset.ivt=1;
  var T=[].slice.call(g.children),H=g.getBoundingClientRect().height,cs=getComputedStyle(g),gap=parseFloat(cs.rowGap)||10,cols=cs.gridTemplateColumns.split(' ').length,
   hmin=innerHeight<=600?96:innerHeight<=700?100:108,rows=Math.max(1,Math.floor((H+gap)/(hmin+gap))),cap=rows*cols;
  if(T.length<=cap)return;var cache=T.slice(cap-1);cache.forEach(function(t,i){t.hidden=true;t.dataset.ivk=i});
  var hd=document.querySelector('#xsheet .xhead h2'),titre=hd?hd.textContent:'La suite';
  var b=document.createElement('button');b.type='button';b.className='rs-t rs-b iv-voir';b.innerHTML='<span class="rs-i">'+IC.plus+'</span><b>Voir les '+cache.length+' autres</b><small>'+esc(cache.map(function(t){var x=t.querySelector('b');return x?x.textContent:''}).filter(Boolean).slice(0,2).join(', '))+'</small>';
  g.appendChild(b);g.className=g.className.replace(/\bn\d\b/,'n'+Math.min(cap,6));
  b.addEventListener('click',function(){ivGrille(titre,cache.length+' de plus',cache.map(function(t,i){var c=t.cloneNode(true);c.hidden=false;c.id='';c.setAttribute('data-ivc',i);return c.outerHTML}),function(){
   $$('#xsheet [data-ivc]').forEach(function(c){c.addEventListener('click',function(){var k=c.dataset.ivc;X.xretour();setTimeout(function(){var o=document.querySelector('#x-in [data-ivk="'+k+'"]');if(o)o.click()},90)})})})})}
 /* une longue grille (ex. Ajouter du matériel) : des pages ‹ › au lieu de défiler, mêmes tuiles sur tous les formats */
 function pages(g){if(g.closest('#xsheet.ns-chx'))return;if(g.dataset.ivpg||!g.offsetParent)return;var T=[].slice.call(g.children).filter(function(t){return t.nodeType===1});if(!T.length)return;
  var cs=getComputedStyle(g),cols=cs.gridTemplateColumns.split(' ').length,gap=parseFloat(cs.rowGap)||10,hmin=innerHeight<=600?92:innerHeight<=700?100:112;
  var bar=document.createElement('div');bar.className='iv-pg';bar.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';
  g.dataset.ivpg=1;g.parentNode.insertBefore(bar,g.nextSibling);var H=g.getBoundingClientRect().height;
  /* 9/12 capture Cyril (Ajouter du matériel) : les rangées se partageaient toute la hauteur → tuiles étirées en hauteur.
     RÈGLE « jamais de blocs allongés » : une tuile n'est jamais plus haute que large ni plus de 1,25 fois plus large que haute ;
     ce qui reste de place reste en bas (tant pis). Mêmes tuiles sur SE, grand iPhone et iPad. */
  var cg=parseFloat(cs.columnGap)||gap,w=(g.getBoundingClientRect().width-(cols-1)*cg)/cols,hb=Math.max(Math.min(hmin,w),w/1.25);
  var rows=Math.max(1,Math.floor((H+gap)/(hb+gap))),hr=Math.floor(Math.min(w,(H-(rows-1)*gap)/rows)),per=rows*cols,np=Math.ceil(T.length/per),pg=0;
  if(np<=1){bar.remove();g.style.gridTemplateRows='repeat('+Math.ceil(T.length/cols)+','+hr+'px)';return}
  g.style.gridTemplateRows='repeat('+rows+','+hr+'px)';
  var b=bar.querySelectorAll('button'),sp=bar.querySelector('span');
  var va=function(){T.forEach(function(t,i){t.hidden=i<pg*per||i>=pg*per+per});sp.textContent=(pg+1)+' sur '+np;b[0].disabled=pg===0;b[1].disabled=pg>=np-1};
  b[0].addEventListener('click',function(){if(pg>0){pg--;va()}});b[1].addEventListener('click',function(){if(pg<np-1){pg++;va()}});va()}
 /* 8/12 Cyril « je n'aime pas du tout les blocs allongés… même s'il y a de la place, tant pis » : les tuiles restent à peu près
    carrées (hauteur ≤ largeur, jamais plus de 1,25 fois plus large que haute). S'il reste de la place, elle reste en bas.
    Téléphone : 2 colonnes ; grand écran (≥ 600 px) : jusqu'à 3. Le même calcul sur SE et grand iPhone donne les mêmes tuiles. */
 function carre(g){if(g.closest('#xsheet.ns-chx'))return;if(g.classList.contains('iv-ic')||!g.offsetParent)return;
  if(g.dataset.gc){g.style.setProperty('grid-template-columns','repeat('+g.dataset.gc+',minmax(0,1fr))','important');g.style.setProperty('grid-template-rows','none','important');g.style.setProperty('grid-auto-rows',g.dataset.gh+'px','important');g.style.setProperty('align-content','start','important');[].forEach.call(g.children,function(t){t.style.setProperty('grid-column','auto','important')});return}
  ['grid-template-columns','grid-auto-rows','grid-template-rows','align-content'].forEach(function(k){g.style.removeProperty(k)});
  var T=[].slice.call(g.children).filter(function(t){return !t.hidden});T.forEach(function(t){t.style.removeProperty('grid-column')});
  var n=T.length;if(!n)return;var r=g.getBoundingClientRect(),gap=parseFloat(getComputedStyle(g).rowGap)||10,W=r.width,H=r.height;if(W<50||H<50)return;
  var cmax=W>=600?3:2,best=0,bh=0,ba=0;
  /* 9/12 vidéo Cyril : sur grand iPhone, 2 tuiles passaient en 1 colonne géante (« Où ? ») → 2 colonnes dès 2 tuiles, comme sur SE */
  for(var c=n>=2?2:1;c<=cmax;c++){var rows=Math.ceil(n/c),w=(W-(c-1)*gap)/c,h=Math.min(w,(H-(rows-1)*gap)/rows);if(h<84||w>1.25*h)continue;if(h*w>ba){ba=h*w;best=c;bh=h}}
  if(!best){best=Math.min(cmax,Math.max(1,n));var rw=Math.ceil(n/best);bh=Math.max(84,(H-(rw-1)*gap)/rw)}
  g.style.setProperty('grid-template-columns','repeat('+best+',minmax(0,1fr))','important');g.style.setProperty('grid-template-rows','none','important');
  g.style.setProperty('grid-auto-rows',Math.floor(bh)+'px','important');g.style.setProperty('align-content','start','important');
  T.forEach(function(t){t.style.setProperty('grid-column','auto','important')})}
 /* tuiles en groupes titrés (.iv-grp) : tuiles carrées de même taille partout ; chaque groupe a la hauteur de ses rangées ;
    si tout ne tient pas, des pages ‹ › par groupes entiers (un groupe trop long garde ce qui tient + « Voir les N autres ») */
 function grp(z){if(z&&z.closest&&z.closest('#xsheet.ns-chx'))return;if(z.dataset.ivgp||!z.offsetParent)return;z.dataset.ivgp=1;
  var K=[].slice.call(z.children),P=[];K.forEach(function(e){if(e.classList.contains('iv-gt'))P.push({t:e,g:null});else if(P.length)P[P.length-1].g=e});P=P.filter(function(x){return x.g});if(!P.length)return;
  var W=z.getBoundingClientRect().width,H=z.getBoundingClientRect().height,gap=10,c=W>=600?3:2,w=(W-(c-1)*gap)/c,th=P[0].t.getBoundingClientRect().height+6,
   R=0;P.forEach(function(x){x.r=Math.ceil(x.g.children.length/c);R+=x.r});
  var hb=58,hall=(H-hb-P.length*(th+6)-(R-P.length)*gap)/R,h=Math.floor(Math.min(w,Math.max(hall,innerHeight<=700?100:130)));
  var pagesL=[],cur=[],used=0,cap=H;
  P.forEach(function(x){var need=th+x.r*h+(x.r-1)*gap+6;if(cur.length&&used+need>cap-hb){pagesL.push(cur);cur=[];used=0}
   var room=cap-hb-used-th-6,rmax=Math.max(1,Math.floor((room+gap)/(h+gap)));if(!cur.length&&x.r>rmax&&pagesL.length===0&&P.length===1)rmax=Math.max(1,Math.floor((cap-th-6+gap)/(h+gap)));x.rr=Math.min(x.r,rmax);
   cur.push(x);used+=th+x.rr*h+(x.rr-1)*gap+6});if(cur.length)pagesL.push(cur);
  P.forEach(function(x){x.g.dataset.gc=c;x.g.dataset.gh=h;x.g.style.setProperty('flex','none','important');x.g.style.setProperty('height',(x.rr*h+(x.rr-1)*gap)+'px','important')});
  if(pagesL.length<2)return;
  var bar=document.createElement('div');bar.className='iv-pg';bar.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';z.parentNode.insertBefore(bar,z.nextSibling);
  var B=bar.querySelectorAll('button'),k=0,va=function(){pagesL.forEach(function(L,i){L.forEach(function(x){x.t.hidden=x.g.hidden=i!==k})});bar.querySelector('span').textContent=(k+1)+' sur '+pagesL.length;B[0].disabled=!k;B[1].disabled=k>=pagesL.length-1;[].forEach.call(z.querySelectorAll('.iv-p'),function(g){delete g.dataset.ivt});setTimeout(ajuste,0)};
  B[0].onclick=function(){if(k){k--;va()}};B[1].onclick=function(){if(k<pagesL.length-1){k++;va()}};va()}
 /* 8/12 21h17 RÈGLE Cyril : une tuile avec une info importante (classe al) porte un rond rouge en haut avec son nombre.
    Nombre donné par data-pt, sinon lu dans le texte (« 2 en attente », « 1 à payer », « 3 points »…), sinon « ! » */
 function pastilles(){[].forEach.call(xi.querySelectorAll('.rs-b.al:not(.on):not([data-pt])'),function(t){if(t.hidden)return;var x=(t.textContent||'').replace(/\s+/g,' '),
   m=x.match(/(\d+)\s+(?:nouvelles?|nouveaux?|en attente|à payer|à répondre|à faire|à vérifier|à valider|à corriger|à signer|à envoyer|points?|lignes? à|réserves?|manques?|retards?|alertes?|messages? non lus?)/i);
   t.setAttribute('data-pt',m?m[1]:'!')})}
 /* 11/12 RÈGLE Cyril « JAMAIS de blocs allongés » : les tuiles des pages du chantier gardent la forme de celles de l'Accueil
    (à peu près carrées) sur toutes les tailles. Si elles sont trop hautes (iPad) la grille est moins haute, si elles sont trop
    larges (PC) la grille est moins large et centrée : il reste du vide, tant pis. Les tuiles qui en couvrent plusieurs suivent. */
 function forme(){var nav=document.getElementById('rfnav'),nb=nav&&nav.offsetParent?nav.getBoundingClientRect().top-8:innerHeight;
  [].forEach.call(document.querySelectorAll('#chx .chw-g,#chx .fo-tus,#chx .ch-dos,#chx .ch-stg:not(.chag2)'),function(g){
  if(g.dataset.nsf){['height','flex','width','max-width','margin-left','margin-right','align-self','grid-template-rows','grid-auto-rows','align-content'].forEach(function(k){g.style.removeProperty(k)});delete g.dataset.nsf}
  if(!g.offsetParent||getComputedStyle(g).display!=='grid')return;
  var T=[].filter.call(g.children,function(c){return c.offsetParent&&!c.hidden&&c.offsetWidth>30&&c.offsetHeight>30});if(T.length<2)return;
  var mw=Math.min.apply(null,T.map(function(c){return c.offsetWidth})),U=T.filter(function(c){return c.offsetWidth<mw+2}),
   h=U.reduce(function(a,c){return a+c.offsetHeight},0)/U.length,r=mw/h,R=g.getBoundingClientRect();if(r>=.75&&r<=1.3)return;
  var tr=getComputedStyle(g).gridTemplateRows.split(' ').map(parseFloat).filter(function(x){return x>0}),rows=function(f){var L=tr.map(function(x){return Math.floor(x*f)+'px'}).join(' ');
   g.style.setProperty('grid-template-rows',L,'important');g.style.setProperty('grid-auto-rows',Math.floor(h*f)+'px','important');g.style.setProperty('align-content','start','important');
   g.style.setProperty('flex','none','important');g.style.setProperty('height','auto','important');g.dataset.nsf=1};
  if(!tr.length)return;
  if(r<.75){var f0=Math.max(mw/.9,Math.min(h,96))/h;if(f0<.97)rows(f0);return}/* jamais moins de 96 px de haut : les textes doivent tenir (SE) */
  /* trop larges : d'abord plus hautes, avec la place libre dessous (rien sous la barre) puis en prenant un peu sur les grandes
     rangées (plan, grande tuile) ; s'il en manque encore, la grille est moins large et centrée */
  var bas=nb,gb=R.bottom,pn=g.closest('.ch-pane')||g.parentElement;
  for(var an=g.parentElement;an&&an!==document.body;an=an.parentElement){var ac=getComputedStyle(an);if(ac.overflowY!=='visible'||(ac.webkitMaskImage||ac.maskImage||'none')!=='none'){var aq=an.getBoundingClientRect();bas=Math.min(bas,aq.bottom-parseFloat(ac.paddingBottom||0)-((ac.webkitMaskImage||ac.maskImage||'none')!=='none'?28:0))}}
  [].forEach.call(document.querySelectorAll('#rfout,#rfnav'),function(c){var q=c.getBoundingClientRect();if(q.height&&q.top>gb)bas=Math.min(bas,q.top-8)});
  [].forEach.call(pn.querySelectorAll('*'),function(c){if(!c.offsetParent||g.contains(c)||c.contains(g))return;var q=c.getBoundingClientRect();if(q.height&&q.top>=gb-1&&getComputedStyle(c).position!=='absolute')bas=Math.min(bas,q.top)});
  var free=Math.max(0,bas-gb-12),u=mw/1.1,un=tr.filter(function(x){return Math.abs(x-h)<h*.25}),bg=tr.filter(function(x){return x>=h*1.25}),sb=bg.reduce(function(a,x){return a+x},0);
  if(un.length){var take=Math.min(un.length*(u-h),free+sb*.4),fb=Math.max(0,take-free),nu=h+take/un.length,kb=sb?1-fb/sb:1;
   if(nu>h*1.05){g.style.setProperty('grid-template-rows',tr.map(function(x){return Math.floor(Math.abs(x-h)<h*.25?nu:x>=h*1.25?x*kb:x)+'px'}).join(' '),'important');
    g.style.setProperty('grid-auto-rows',Math.floor(nu)+'px','important');g.style.setProperty('align-content','start','important');g.style.setProperty('flex','none','important');g.style.setProperty('height','auto','important');g.dataset.nsf=1;h=nu;r=mw/h}}
  if(r>1.3&&mw>130){var nw=Math.floor(R.width*Math.max(h*1.1,130)/mw);/* jamais moins de 130 px de large : les noms doivent tenir */g.style.setProperty('width',nw+'px','important');g.style.setProperty('max-width',nw+'px','important');
   g.style.setProperty('margin-left','auto','important');g.style.setProperty('margin-right','auto','important');g.style.setProperty('align-self','center','important');g.dataset.nsf=1}})}
 /* 11/12 NOUVELLE CONSIGNE Cyril (fil Dépenses, pour toutes les pages) : les fenêtres qui s'ouvrent depuis une page n'ont plus
    de grandes tuiles mais des LIGNES, avec la BRIQUE COMMUNE lignes.js (classes .nsl-* de ns.css, pages ‹ › automatiques) pour
    avoir le même rendu que les autres pages. Les fenêtres de Chantiers sont nombreuses (une soixantaine) : au lieu de réécrire
    chacune, leurs tuiles (.rs-t/.rs-b, champs .iv-in, marques .mt-t…) sont remises en forme NSL à l'ouverture, en gardant les
    mêmes boutons (id, data-…, clics) : rien n'est débranché. Fenêtres concernées : celles ouvertes depuis la page Chantiers
    (#xsheet.ns-chx, posé par X.xopen). */
 function lignes(){var xs=document.getElementById('xsheet');if(!xs||!xs.classList.contains('ns-chx'))return;[].slice.call(xi.children).forEach(function(r){if(r.offsetParent&&!r.matches('.nsl,.nsl-pg,.ns-chw'))lignes1(r)})}
 function lignes1(root){var TS='.rs-t,.mt-t,.ch-cle-t,.iv-in,label.field,.ag-dp',reste=[].filter.call(root.querySelectorAll(TS),function(t){return !t.closest('.nsl')});if(root.matches(TS))reste.push(root);if(!reste.length)return;
  var mk=function(t,c){var e=document.createElement(t);if(c)e.className=c;return e},VIS=['ag-dp','ag-dn','ag-sui','iv-nb','rs-t','rs-b','mt-t','mt-c','ch-cle-t','ch-cle-add','mt-mkt','mt-mkn','iv-in','iv-icb','iv-voir','sp-t','sp-dt'];
  var zone=mk('div','nsl ns-chz');
  var CS='.iv-p,.rs-q,.rs-g,.iv-s,.mt-g,.ch-cle-ph,.iv-2,.iv-4,label.field,.ag-d3',C=[].slice.call(root.querySelectorAll(CS)).filter(function(c){return !c.parentElement.closest('.iv-p,.rs-q,.rs-g,.iv-s,.mt-g,.iv-2,.iv-4,.ag-d3')&&!c.closest('.nsl')});
  if(root.matches('.iv-fm'))C=[root];else if(root.matches(CS)){/* la grille est la fenêtre elle-même : la zone prend sa place */var wr=mk('div','ns-chw');root.parentNode.insertBefore(wr,root);wr.appendChild(root);root=wr;C=[root.firstElementChild];zone.classList.add('ns-chz0')}if(!C.length)return;
  /* une tuile → une ligne NSL (le même élément : ses clics restent) */
  var ligne=function(t){var ic=t.querySelector(':scope>.rs-i,:scope>.chw-ri'),inp=t.querySelector(':scope>input,:scope>select,:scope>textarea,:scope input,:scope select,:scope textarea'),
    b=t.querySelector(':scope>b,:scope b'),sm=t.querySelector(':scope>small,:scope small'),col='';
   if(t.matches('.mt-t')&&b){var pa=getComputedStyle(b,'::after');if(pa&&pa.content!=='none')col=pa.backgroundColor}
   var x=mk('span','nsl-x'),bt=t.matches('button,[role=button]');
   if(inp&&b&&sm&&(t.matches('.ag-dp')||getComputedStyle(inp).opacity==='0')){/* une date choisie (case invisible posée dessus) : nom à gauche, date à droite, la case reste dessus */
    sm.classList.add('ns-chb');x.appendChild(sm);var vd=mk('span','nsl-v');b.classList.add('ns-chv');vd.appendChild(b);t.innerHTML='';t.appendChild(x);t.appendChild(vd);t.appendChild(mk('span','nsl-go'));
    ['position:absolute','inset:0','opacity:0','width:100%','height:100%','z-index:2'].forEach(function(d){var kv=d.split(':');inp.style.setProperty(kv[0],kv[1],'important')});t.appendChild(inp);
    t.className='nsl-r'+(t.classList.contains('ag-sui')?' ns-chs':'');return t}
   if(inp&&t.matches('label,.iv-in')){/* un champ : nom à gauche, la case à droite */
    var nb=mk('b');nb.textContent=(sm?sm.textContent:(t.getAttribute('data-l')||[].map.call(t.childNodes,function(k){return k.nodeType===3?k.textContent:''}).join(''))).trim();x.appendChild(nb);var reste=[].slice.call(t.querySelectorAll(':scope>.sp-dh>:not(small)'));
    t.innerHTML='';if(ic)t.appendChild(ic);t.appendChild(x);reste.forEach(function(r){t.appendChild(r)});t.appendChild(inp);
    t.className='nsl-r nsl-f'+(inp.tagName==='TEXTAREA'||reste.length?' nsl-fh':'');return t}
   if(!bt&&!inp&&ic){/* une chose décrite (sans clic) : icône, nom, petite phrase */
    if(b)x.appendChild(b);if(sm)x.appendChild(sm);t.innerHTML='';ic.classList.add('nsl-i');t.appendChild(ic);t.appendChild(x);t.className='nsl-r nsl-nb';return t}
   if(!bt&&!inp){/* une information : nom à gauche, valeur à droite */
    var n2=mk('b');n2.textContent=(sm?sm.textContent:'').trim();x.appendChild(n2);var v=mk('span','nsl-v');v.textContent=b?b.textContent:'';
    t.innerHTML='';t.appendChild(x);t.appendChild(v);t.className='nsl-r nsl-nb';return t}
   var ex=[].slice.call(t.querySelectorAll(':scope>.iv-d em'));[b,sm].forEach(function(k){if(k){k.style.removeProperty('font-size');k.style.removeProperty('letter-spacing')}});if(b)x.appendChild(b);if(sm)x.appendChild(sm);
   if(!sm&&ex.length){var s2=mk('small');s2.textContent=ex.map(function(e){return e.textContent}).join(' · ');x.appendChild(s2)}
   var act=/^(Un nouveau|Une nouvelle|Nouveau|Nouvelle|Ajouter|Inviter|Voir|Tout le monde)/i.test(b?b.textContent.trim():''),
    grpN=t.parentElement?[].filter.call(t.parentElement.children,function(k){return k.matches('button,[role=button]')}).length:0,
    choix=!act&&t.classList.contains('on'),
    al=t.classList.contains('al')||t.hasAttribute('data-pt');
   [].slice.call(t.childNodes).forEach(function(k){if(k!==ic)t.removeChild(k)});if(ic){ic.classList.add('nsl-i');t.appendChild(ic)}t.appendChild(x);
   if(col){var vv=mk('span','nsl-v');var bar=mk('i');bar.style.cssText='display:inline-block;width:18px;height:3px;border-radius:2px;vertical-align:middle;background:'+col;vv.appendChild(bar);t.appendChild(vv)}
   t.appendChild(mk('span','nsl-go'));VIS.forEach(function(k){t.classList.remove(k)});if(!choix)t.classList.remove('on');t.classList.add('nsl-r');if(al)t.classList.add('al');return t};
  var place=document.createComment('nsl');C[0].parentNode.insertBefore(place,C[0]);
  C.forEach(function(c){var T=c.matches('label.field')?[c]:[].slice.call(c.querySelectorAll(TS)).filter(function(t){return !t.parentElement.closest(TS)});if(!T.length)return;
   /* une seule fiche en haut d'une fenêtre (ex. une réserve) : la carte du haut, en grand */
   if(T.length===1&&c.closest('.iv-seul')&&!c.matches('.iv-fm')&&T[0].matches('button,.rs-b')){var h=T[0],hb=h.querySelector('b'),hs=h.querySelector('small'),he=[].map.call(h.querySelectorAll('.iv-d em'),function(e){return e.textContent});
    var sp=mk('span');sp.textContent=[hs?hs.textContent:''].concat(he).filter(Boolean).join(' · ');h.innerHTML='';if(hb)h.appendChild(hb);h.appendChild(sp);VIS.forEach(function(k){h.classList.remove(k)});h.classList.add('nsl-h');zone.appendChild(h);return}
   var g=mk('div','nsl-g'),cc=mk('div','nsl-c');g.appendChild(cc);T.forEach(function(t){
    /* iPhone SE : « Lun → ven · 4 jours » passe sous la date de fin (le calendrier dessous doit tenir en entier) */
    if(t.matches('.ag-dn')&&innerHeight<=600&&cc.lastElementChild){var px=cc.lastElementChild.querySelector('.nsl-x');if(px){t.className='ns-chd';px.appendChild(t);return}}
    cc.appendChild(ligne(t))});zone.appendChild(g)});
  if(!zone.children.length){place.remove();return}
  [].forEach.call(zone.querySelectorAll('.nsl-r'),function(r){r.style.removeProperty('display')});
  if(root.matches('.iv-fm')){place.remove();root.insertBefore(zone,root.firstChild);[].slice.call(root.children).forEach(function(k){if(k!==zone&&!k.textContent.trim()&&!k.querySelector('input,select,textarea,img,canvas,svg'))k.remove()});
   var fp=root.parentNode.querySelector(':scope>.fm-pg');if(fp)fp.remove();root.classList.add('ns-chr');return}
  place.parentNode.insertBefore(zone,place);place.remove();C.forEach(function(c){if(c.parentNode&&!c.querySelector('.nsl-r,.nsl-h,input,select,textarea'))c.remove()});
  /* d'autres blocs (photo, recherche…) restent : la zone des lignes prend alors juste sa hauteur */
  var autres=[].filter.call(zone.parentNode.children,function(k){return k!==zone&&k.offsetHeight>60});if(autres.length)zone.classList.add('ns-chz0');
  root.classList.add('ns-chr')}
 function ajuste(){pastilles();forme();lignes();[].forEach.call(xi.querySelectorAll('.iv-grp'),grp);[].forEach.call(xi.querySelectorAll('.mt-sc'),pages);[].forEach.call(xi.querySelectorAll('.iv-p'),tient);[].forEach.call(xi.querySelectorAll('.iv-p'),carre);var L=[].slice.call(xi.querySelectorAll('.rs-t b,.rs-t small,.iv-d em')).concat([].slice.call(document.querySelectorAll('#chx .ch-st b,#chx .ch-st small,#chx .chw-rn,#chx .chw-l1 b')));var mi=99,red=0;
   /* 8/12 nom de tuile de la fiche chantier coupé sur SE (« Fournitur… », « Conversatio ») : il rapetisse un peu, jusqu'à 9 px
      9/12 (fluidité) : en 3 temps (tout remettre, tout mesurer, tout écrire) puis on affine seulement ce qui dépasse encore ;
      avant, chaque texte était essayé jusqu'à 12 fois en recalculant la page à chaque essai (0,4 s à chaque ouverture) */
   var rw=function(x){var r=document.createRange();r.selectNodeContents(x);return r.getBoundingClientRect().width};
   L.forEach(function(e){e.style.removeProperty('font-size');e.style.removeProperty('letter-spacing')});
      var M=[];L.forEach(function(e){if(!e.offsetParent||!e.clientWidth)return;/* 11/12 un texte de largeur 0 (bloc caché) faisait tout rapetisser à 8,5 px */var mn=/chw-/.test(e.className+e.parentElement.className)?8.5:10,f0=parseFloat(getComputedStyle(e).fontSize),w=mn===8.5?rw(e):e.scrollWidth,cw=e.clientWidth;
     M.push({e:e,mn:mn,f0:f0,f:f0,dep:(mn===8.5?w>cw-.5:w>cw+1)||e.scrollHeight>e.clientHeight+1,w:w,cw:cw})});
   M.forEach(function(m){if(!m.dep)return;if(m.mn===8.5)m.e.style.setProperty('letter-spacing','-.02em','important');if(m.w>m.cw&&m.cw>0){var g=Math.floor(m.f0*m.cw/m.w*2)/2+1;if(g<m.f0){m.f=Math.max(m.mn,g);m.e.style.setProperty('font-size',m.f+'px','important')}}});
   /* on affine tous les textes ensemble : à chaque tour, on mesure tout puis on écrit tout (un seul calcul de page par tour) */
   var A=M.filter(function(m){return m.dep}),tour=0;while(A.length&&tour<12){tour++;A=A.filter(function(m){var x=m.e;return m.f>m.mn&&(m.mn===8.5?rw(x)>x.clientWidth-.5||x.scrollHeight>x.clientHeight+1:coupe(x))});A.forEach(function(m){m.f-=.5;m.e.style.setProperty('font-size',m.f+'px','important')})}
   M.forEach(function(m){if(m.mn===8.5){mi=Math.min(mi,m.f);if(m.f<m.f0)red=1}});
  /* même taille pour tous les noms de tuiles de la fiche (le plus petit) */
  if(red&&mi<99)L.forEach(function(e){if(/chw-/.test(e.className+e.parentElement.className)&&e.offsetParent){e.style.setProperty('font-size',mi+'px','important');e.style.setProperty('letter-spacing','-.02em','important')}})}
 var t0=0;function plus(){clearTimeout(t);var n=Date.now();if(!t0)t0=n;/* 11/12 au plus tard 250 ms : une fenêtre qui bouge sans arrêt (texte d'exemple animé) ne doit pas empêcher le réglage */t=setTimeout(function(){t0=0;ajuste()},n-t0>250?0:40)}
 new MutationObserver(plus).observe(xi,{childList:true,subtree:true});addEventListener('resize',plus);
 /* 8/12 la même règle sur les pages du chantier (tuiles .ch-st) : le texte rapetisse au lieu d'être coupé */
 function accroche(){var cx=document.getElementById('chx'),z=cx&&(cx.closest('section')||cx.parentNode);if(z&&!z._aj){z._aj=1;new MutationObserver(plus).observe(z,{childList:true,subtree:true});plus()}}accroche();setInterval(accroche,1500)})();
/* 8/12 Cyril « Envoyer une pose rend très mal, les blocs sont trop petits » : un formulaire trop long pour une page se range
   en pages de 3 rangées au plus (rangées marquées data-pg), avec ‹ 1 sur 2 › dessous. Le bouton Enregistrer/Envoyer reste toujours
   visible ; tous les champs restent dans la fenêtre (rien ne se perd). X.fmPage(f,n) va à une page (ex. champ manquant). */
/* 8/12 20h50 Cyril « bien séparer » (Mes plans) et « garder le classement par niveau » (Voir l'Espace comme) : des tuiles
   rangées en groupes, chaque groupe avec son titre ; chaque groupe prend la hauteur de ses rangées, mêmes tuiles partout. */
X.ivGroupes=function(G){G=G.filter(function(g){return g[2]&&g[2].length});return '<div class="iv-f iv-seul iv-grp">'+G.map(function(g){var r=Math.ceil(g[2].length/2);
  return '<p class="iv-gt"><b>'+esc(g[0])+'</b>'+(g[1]?'<span>'+esc(g[1])+'</span>':'')+'</p><div class="iv-p rs-q n'+Math.max(2,Math.min(g[2].length,6))+'" style="flex:'+r+' 1 0px">'+g[2].join('')+'</div>'}).join('')+'</div>'};
X.fmPages=function(f){if(!f)return;var R=[].slice.call(f.children).filter(function(e){return e.hasAttribute('data-pg')}),N=0;R.forEach(function(e){N=Math.max(N,+e.getAttribute('data-pg'))});if(N<2)return;
 var bar=document.createElement('div');bar.className='iv-pg fm-pg';bar.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';f.parentNode.insertBefore(bar,f.nextSibling);
 var B=bar.querySelectorAll('button');f._va=function(n){f._pg=n;R.forEach(function(e){e.style.display=+e.getAttribute('data-pg')===n?'':'none'});bar.querySelector('span').textContent=n+' sur '+N;B[0].disabled=n<=1;B[1].disabled=n>=N};
 B[0].onclick=function(){if(f._pg>1)f._va(f._pg-1)};B[1].onclick=function(){if(f._pg<N)f._va(f._pg+1)};
 f.addEventListener('focusin',function(ev){var r=R.filter(function(e){return e.contains(ev.target)})[0];if(r&&+r.getAttribute('data-pg')!==f._pg)f._va(+r.getAttribute('data-pg'))});f._va(1)};
X.fmPage=function(el){var f=el&&el.closest('.iv-fm'),r=el&&el.closest('[data-pg]');if(f&&r&&f._va)f._va(+r.getAttribute('data-pg'))};
function aFact(s){return !s.fac&&!(s.av&&s.av.st==='rejected')}
window.PCCH={liste:function(){if(cur==null&&document.getElementById('chx'))liste()},envoiFen:function(){return envoiFen.apply(null,arguments)},estAvenant:function(id){id=String(id);return Object.keys(CH).some(function(k){return (CH[k].sup||[]).some(function(s){return s.av&&String(s.av.id)===id})})},supPour:function(k){var R=[];Object.keys(CH).forEach(function(id){var c=CH[id];if(c&&c.dos===k)supL(c).filter(aFact).forEach(function(s){R.push({c:id,id:s.id,d:s.d,q:s.q,u:s.u,p:s.p,ok:!!s.ok})})});return R},supFacture:function(L,doc){L.forEach(function(x){var c=CH[x.c],s=c&&(c.sup||[]).filter(function(y){return y.id===x.id})[0];if(s)s.fac=String(doc||'1')});saveCH()},datesSuivent:agDatesSuivent,docsALire:function(){return cliky()?docsALire():[]},relire:relireAttente,gerer:function(id,o){var c=CH[id];if(c)agGerer(c,o)},bout:function(id,k,o){var c=CH[id];if(c)agBout(c,k,o)},jours:function(id){var c=CH[id];return c?agJoursCh(c):[]},apercu:function(id,k,n){var c=CH[id];return c?agApercu(c,k,n):[]},glisse:function(id,k,n,o){var c=CH[id];return c?agGlisse(c,k,n,o):false},ouvPlus:function(k,n){return agOuvPlus(k,n)},pasPrevenus:agPasPrev,prevenir:function(id,p){var c=typeof id==="object"?id:CH[id];if(c)agPrevenir(c,p)},ici:function(){return {c:cur,o:ong}},metPath:function(e){var k=e&&(e.ic||metDe(e.m)),x=MET.filter(function(y){return y[0]===k})[0]||MET[MET.length-1];return {p:x[3],t:x[1]}},dos:function(k){return k?dos({dos:k}):null},liste:liste,ouvrir:function(id,o){ouvrir(id,o||null)},nouveau:nouveau,suggerer:suggerer,calH:agCalH,calLie:agCalLie};
if(X.setCurCh)liste();
setTimeout(scanReprendre,1200);
})();
