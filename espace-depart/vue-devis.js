/* ProClik · « Voir comme le client » et « Ma version complète » (4/12, Cyril : « Ça je le veux maintenant dans l'Espace, et la même chose
   mais pour l'artisan avec tous les détails, et téléchargeable »).
   Une fenêtre plein écran qui ne défile pas (maquette v2 validée) : Résumé (la maison en 3D, le total), Détail (chaque travail ; le toucher
   ouvre ce qui est compris), Plans (les VRAIS dessins du plan du client : 3D, toit, sol, murs, électricité, plafond).
   « Client » = ce que le client verra (prix HT par travail, total TTC, jamais d'achat ni de marge).
   « Vous » = tout le détail pour l'artisan (achats, marge, pose, jours, frais de chantier, il vous reste, lignes une à une, à vérifier).
   « Télécharger le PDF » fabrique le PDF de la vue choisie (style v3), dans l'appareil, rien n'est envoyé.
   Les chiffres viennent de vrai.js (PCV.devisDonnees : mêmes calculs que « Pré-devis par travaux »), les dessins de plan.html?export=1. */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
/* 12 345,67 € (espace fine insécable comme dans l'appli) */
function nb(v,dec,sep){v=Math.round((+v||0)*100)/100;var n=Math.abs(v),e=Math.floor(n+1e-9),c=Math.round((n-e)*100);if(c===100){e++;c=0}
 var s=String(e).replace(/\B(?=(\d{3})+(?!\d))/g,sep||' ');return (v<0?'−':'')+s+(dec===false?'':','+(c<10?'0':'')+c)}
function eur(v,sep){return nb(v,true,sep)+(sep||' ')+'€'}
function eurC(v){var t=nb(v),i=t.lastIndexOf(',');return esc(t.slice(0,i))+'<s>'+esc(t.slice(i))+' €</s>'}
function q(v){v=Math.round((+v||0)*100)/100;return String(v).replace('.',',')}
function jours(j){return j?q(j)+' jour'+(j>1?'s':''):''}
function dateFr(d){try{return d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}catch(e){return ''}}
var IC={x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',dl:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>'};
var D=null,MODE='cli',TAB='res',VK='3d',VI={},OV=null,SH=null,VUES=null,VKEY='',ATTENTE=[],PDFV=false,MEM={};
/* ---------- dessins du plan : plan.html?export=1 caché, une fois par plan ---------- */
function planVues(cb){var C=D&&D.plan||{},P=C.plan,ok=P&&(P.floors||[]).some(function(f){return (f.pieces||[]).length});
 if(!ok){VUES=[];return cb&&cb(VUES)}
 var k=(C.id||'')+'|'+JSON.stringify(P).length+'|'+JSON.stringify(P).slice(0,200);if(VUES&&VKEY===k)return cb&&cb(VUES);
 if(cb)ATTENTE.push(cb);if(planVues.f&&VKEY===k)return;VKEY=k;VUES=null;
 if(planVues.f)planVues.f.remove();var f=document.createElement('iframe');planVues.f=f;f.setAttribute('aria-hidden','true');f.tabIndex=-1;
 f.style.cssText='position:fixed;left:-12000px;top:0;width:820px;height:700px;border:0;visibility:hidden;pointer-events:none';
 f.src='plan.html?embed=1&attendre=1&export=1&v=2&chantier=vue-export&cn='+encodeURIComponent(C.nom||'');
 var fin=function(V){if(planVues.f!==f)return;VUES=V||[];clearTimeout(f._t);setTimeout(function(){if(planVues.f===f){f.remove();planVues.f=null}},50);var A=ATTENTE;ATTENTE=[];A.forEach(function(c){try{c(VUES)}catch(e){console.error(e)}})};
 f._fin=fin;f._t=setTimeout(function(){fin([])},25000);document.body.appendChild(f)}
addEventListener('message',function(e){var f=planVues.f;if(!f||e.source!==f.contentWindow)return;var d=e.data||{};
 if(d.type==='proclik-plan-ready'){var C=D&&D.plan||{};f.contentWindow.postMessage({type:'proclik-plan-load',plan:C.plan,prenom:C.prenom||'',nouveau:false},'*')}
 else if(d.type==='proclik-plan-export')f._fin(d.vues)});
function srcV(v){return v&&v.svg?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg):''}
var NOMS={'3d':'3D',toit:'Toit',sol:'Sol',mur:'Murs',elec:'Électricité',plaf:'Plafond'},ORD=['3d','toit','sol','mur','elec','plaf'];
function sortes(){var S={};(VUES||[]).forEach(function(v){S[v.k]=1});return ORD.filter(function(k){return S[k]})}
function deSorte(k){return (VUES||[]).filter(function(v){return v.k===k})}
/* le dessin qui va avec un travail */
function sortePour(t){t=String(t||'').toLowerCase();var k=/rampant|toit|combles|trappe/.test(t)?'toit':/sol|plinthe|parquet|carrel/.test(t)?'sol':/électr|electr|plomb|équip|equip|clim/.test(t)?'elec':/plafond/.test(t)?'plaf':/doublage|cloison|mur|fenêtre|fenetre|porte|joint|bande|verri/.test(t)?'mur':'3d';
 var S=sortes();if(S.indexOf(k)<0){if(k==='elec'&&S.indexOf('mur')>=0)k='mur';else k=S[0]||'3d'}return k}
/* ---------- ce que montre chaque dessin (lu dans le plan du client) ---------- */
function aire(p){var a=0;for(var i=0;i<p.length;i++){var n=p[(i+1)%p.length];a+=p[i][0]*n[1]-n[0]*p[i][1]}return Math.abs(a/2)}
function legende(k){var P=D&&D.plan&&D.plan.plan;if(!P)return [];var L=[],C={},add=function(n,v,cl){if(!C[n]){C[n]={n:n,v:0,cl:cl};L.push(C[n])}C[n].v+=v};
 var pcs=[];(P.floors||[]).forEach(function(f){(f.pieces||[]).forEach(function(p){pcs.push(p)})});
 if(k==='toit'){var c=P.toit&&P.toit._c||{};(c.ft||[]).forEach(function(x){add('Fenêtres de toit'+(x.t?' '+x.t:'')+(x.etat?', '+String(x.etat).toLowerCase():''),1)});if(c.hf)L.push({n:'Du sol au faîtage',t:q(c.hf)+' m',cl:'n'});if(c.forme)L.push({n:'Toit',t:String(c.forme),cl:'n'})}
 else if(k==='sol'){pcs.forEach(function(p){var s=p.sol||{},r=[s.revetement,s.parquet||s.carrelage].filter(Boolean).join(' ');L.push({n:(p.nom||'Pièce')+(r?' · '+r.toLowerCase():''),t:q(Math.round(aire(p.points||[])*10)/10)+' m²'})})}
 else if(k==='mur'||k==='elec'){pcs.forEach(function(p){(p.murs||[]).forEach(function(m){(m.ouvertures||[]).forEach(function(o){if(k==='mur')add(/porte/i.test(o.k)?'Portes':'Fenêtres',1,'n')});(m.equipements||[]).forEach(function(e){add(e.n||e.t||'Équipement',1)})})});
  if(k==='elec')pcs.forEach(function(p){(p.plafond_equipements||[]).forEach(function(e){add((e.n||e.t||'Plafond')+' (plafond)',1)})})}
 else if(k==='plaf'){pcs.forEach(function(p){(p.plafond_equipements||[]).forEach(function(e){add(e.n||e.t||'Élément',1)})})}
 else{var n=0;pcs.forEach(function(p){n+=aire(p.points||[])});L.push({n:pcs.length+' pièce'+(pcs.length>1?'s':''),t:q(Math.round(n*10)/10)+' m²',cl:'n'});var fl=(P.floors||[]).filter(function(f){return (f.pieces||[]).length});if(fl.length>1)L.push({n:'Étages',t:String(fl.length),cl:'n'})}
 return L.map(function(x){return x.t!=null?x:{n:x.n,t:String(x.v),cl:x.cl}})}
/* ---------- chiffres clés ---------- */
function solM2(){var P=D&&D.plan&&D.plan.plan,n=0;if(P)(P.floors||[]).forEach(function(f){(f.pieces||[]).forEach(function(p){n+=aire(p.points||[])})});return Math.round(n*10)/10}
function cles(){var K=[],s=solM2();if(s)K.push({v:q(s)+' m²',t:'de sol'});
 D.travaux.filter(function(g){return g.mes&&g.mes.u==='m²'&&!/sol|protection|nettoyage|joint|bande|plinthe/i.test(g.t)}).sort(function(a,b){return b.v-a.v}).slice(0,s?1:2).forEach(function(g){K.push({v:q(Math.round(g.mes.v*10)/10)+' m²',t:court(g.t)})});
 K.push({v:String(D.travaux.length),t:'travau'+(D.travaux.length>1?'x':'')});return K.slice(0,3)}
function court(t){t=String(t||'');var m=/^isolation des (.+)$/i.exec(t);if(m)return m[1];m=/^doublage/i.test(t);if(m)return 'de murs';return t.toLowerCase()}
function sousT(g){var x=[];if(g.mes)x.push(q(Math.round(g.mes.v*10)/10)+' '+g.mes.u);
 if(MODE==='art'){if(g.fa)x.push('achat '+eur(g.fa));if(g.jours)x.push('≈ '+jours(g.jours))}
 else{var f=g.L.filter(function(l){return l.cat==='f'}),p=g.L.some(function(l){return l.cat==='p'});x.push(f.length&&p?'fourni et posé':f.length?'fourniture':'pose')}
 return x.join(' · ')}
/* ---------- la fenêtre ---------- */
function haut(){var art=MODE==='art',ini=(D.entreprise.match(/\b[A-Za-zÀ-ÿ0-9]/g)||['P']).slice(0,2).join('').toUpperCase();
 var mode='<div class="vdv-mode" role="group" aria-label="Version"><button type="button" data-vdv-mode="cli" aria-pressed="'+!art+'">Client</button><button type="button" data-vdv-mode="art" aria-pressed="'+art+'">Vous</button></div>',x='<button type="button" class="vdv-x" data-vdv="fermer" aria-label="Fermer">'+IC.x+'</button>';
 if(TAB!=='res'){var T=TAB==='det'?['Le détail',art?'Achats, pose et jours · touchez un travail':'Touchez un travail pour voir le détail']:['Les plans','Glissez pour voir chaque vue'];
  return '<div class="vdv-top"><div class="vdv-r1"><div class="vdv-ttl"><h1>'+T[0]+'</h1><p>'+T[1]+'</p></div>'+mode+x+'</div></div>'}
 var cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'Votre client',sub=[D.client.ville,dateFr(D.date)].filter(Boolean).join(' · ');
 var R=D.artisanDetail.reste,tot=art?'<div><small>Il vous reste</small><b class="'+(R.reste<0?'neg':'l')+'">'+eurC(R.reste)+'</b></div><span>sur '+esc(eur(D.ht))+' HT<br>'+Math.round(R.reste/(D.ht||1)*100)+' % du prix</span>'
  :'<div><small>'+(D.tauxTva?'Total TTC':'Total')+'</small><b>'+eurC(D.ttc)+'</b></div><span>'+(D.tauxTva?esc(eur(D.ht))+' HT<br>TVA '+q(D.tauxTva)+' % · '+esc(eur(D.tva)):'Sans TVA<br>art. 293 B du CGI')+'</span>';
 return '<div class="vdv-top noir"><div class="vdv-r1"><div class="vdv-ent"><i>'+esc(ini)+'</i><b>'+esc(D.entreprise)+'</b></div>'+mode+x+'</div>'+
  '<p class="vdv-kick">'+(art?'Pour vous · pas pour le client':'Proposition')+(D.titre?' · '+esc(D.titre):'')+'</p><p class="vdv-cn">'+esc(cn)+'</p><p class="vdv-sub">'+esc(sub)+'</p><div class="vdv-tot">'+tot+'</div></div>'}
function img3d(){var v=deSorte('3d')[0];return v?'<img alt="La maison en 3D" src="'+srcV(v)+'">':VUES?'<p class="vdv-att">Pas encore de plan dessiné</p>':'<p class="vdv-att">Préparation des dessins…</p>'}
function pageRes(){var art=MODE==='art',h='';
 if(art){var A=D.artisanDetail,R=A.reste,L=function(t,s,v,c){return '<div class="vdv-el'+(c?' '+c:'')+'"><span>'+t+(s?'<small>'+s+'</small>':'')+'</span><b>'+v+'</b></div>'};
  h+='<div class="vdv-card vdv-ech">'+L('Prix HT',D.aj?(D.aj<0?'remise ':'supplément ')+q(Math.abs(D.aj))+' % compris':'',esc(eur(D.ht)))+L('Achat des matériaux','','−'+esc(eur(A.achats)))+
   (R.frais?L('Frais de chantier',[R.carb?'carburant':'',R.peage?'péage':'',R.park?'parking':'',R.repas?'repas':'',R.autres?'autres':''].filter(Boolean).join(', '),'−'+esc(eur(R.frais))):'')+(R.sal?L('Salariés','','−'+esc(eur(R.sal))):'')+
   L('Il vous reste','pour votre main-d\'œuvre et votre bénéfice',esc(eur(R.reste)),'rt')+'</div>';
  h+='<div class="vdv-card vdv-3d">'+img3d()+'</div>';
  h+='<div class="vdv-card vdv-kp"><div><b>'+(A.jours?esc(q(A.jours)):'–')+'</b><small>jours de travail</small></div><div><b>'+esc(eur(A.marge))+'</b><small>marge matériaux</small></div><div><b>'+(A.av.length||'0')+'</b><small>à vérifier</small></div></div>'}
 else{h+='<div class="vdv-card vdv-3d"><span class="vdv-tag">Votre projet en 3D</span>'+img3d()+'</div>';
  var K=cles();h+='<div class="vdv-card vdv-kp" style="grid-template-columns:repeat('+K.length+',1fr)">'+K.map(function(k){return '<div><b>'+esc(k.v)+'</b><small>'+esc(k.t)+'</small></div>'}).join('')+'</div>'}
 return h}
function pageDet(){var art=MODE==='art';
 var h='<div class="vdv-card vdv-lst">'+D.travaux.map(function(g,i){return '<button type="button" class="vdv-li" data-vdv-g="'+i+'"><span class="t"><b>'+esc(g.t)+'</b><small>'+esc(sousT(g))+'</small></span><span class="p">'+esc(eur(g.v))+'</span><span class="c" aria-hidden="true">›</span></button>'}).join('')+
  (D.deplacement>0?'<div class="vdv-li"><span class="t"><b>Déplacement</b></span><span class="p">'+esc(eur(D.deplacement))+'</span><span class="c"></span></div>':'')+'</div>';
 if(art){var R=D.artisanDetail.reste;h+='<div class="vdv-card vdv-sum"><span><b>Total HT</b><small>il vous reste '+esc(eur(R.reste))+(D.artisanDetail.jours?' · '+esc(jours(D.artisanDetail.jours))+' de travail':'')+'</small></span><em>'+esc(eur(D.ht))+'</em></div>'}
 else h+='<div class="vdv-card vdv-sum"><span><b>'+(D.tauxTva?'Total TTC':'Total')+'</b><small>'+(D.tauxTva?esc(eur(D.ht))+' HT · TVA '+q(D.tauxTva)+' % '+esc(eur(D.tva)):'Sans TVA (art. 293 B du CGI)')+'</small></span><em>'+esc(eur(D.ttc))+'</em></div>';
 return h}
function pagePla(){if(!VUES)return '<div class="vdv-card vdv-pl"><p class="vdv-att" style="margin:auto">Préparation des dessins du plan…</p></div>';
 var S=sortes();if(!S.length)return '<div class="vdv-card vdv-pl"><p class="vdv-att" style="margin:auto">Pas encore de plan dessiné pour ce client.</p></div>';
 if(S.indexOf(VK)<0)VK=S[0];var V=deSorte(VK),i=Math.min(VI[VK]||0,V.length-1),Lg=legende(VK);
 return '<div class="vdv-vch" role="group" aria-label="Vues">'+S.map(function(k){return '<button type="button" data-vdv-vk="'+k+'" aria-pressed="'+(k===VK)+'">'+NOMS[k]+'</button>'}).join('')+'</div>'+
  '<div class="vdv-card vdv-pl"><div class="car">'+V.map(function(v){return '<div class="sl"><div class="vt"><b>'+esc(v.t)+'</b><small>'+esc(v.s||'')+'</small></div><div class="im"><img alt="'+esc(v.t)+'" src="'+srcV(v)+'"></div></div>'}).join('')+'</div>'+
  (V.length>1?'<div class="vdv-pts" aria-hidden="true">'+V.map(function(_,j){return '<i'+(j===i?' class="on"':'')+'></i>'}).join('')+'</div>':'')+'</div>'+
  (Lg.length?'<div class="vdv-card vdv-leg">'+Lg.slice(0,4).map(function(x){return '<i class="'+(x.cl||'')+'"></i><span>'+esc(x.n)+'</span><em>'+esc(x.t)+'</em>'}).join('')+'</div>':'')}
function dessiner(){if(!OV)return;var bd=TAB==='det'?pageDet():TAB==='pla'?pagePla():pageRes();
 OV.innerHTML=haut()+'<div class="vdv-bd">'+bd+'</div><div class="vdv-ft"><div class="vdv-tabs" role="tablist">'+[['res','Résumé'],['det','Détail'],['pla','Plans']].map(function(t){return '<button type="button" role="tab" data-vdv-tab="'+t[0]+'" aria-selected="'+(t[0]===TAB)+'">'+t[1]+'</button>'}).join('')+'</div>'+
  '<div class="vdv-btns"><button type="button" class="vdv-b1" data-vdv="pdf"'+(PDFV?' disabled':'')+'>'+IC.dl+(PDFV?'Préparation…':PRET?'Enregistrer le PDF':'Télécharger le PDF')+'</button><button type="button" class="vdv-b2" data-vdv="fermer">Fermer</button></div></div>';
 if(SH!=null)feuille(SH,true);
 requestAnimationFrame(ajuster)}
/* rien ne dépasse : la liste se resserre, et ne défile seule qu'en dernier recours */
function ajuster(){var l=OV&&$('.vdv-lst',OV);if(l){l.classList.remove('serre','defile');if(l.scrollHeight>l.clientHeight+1){l.classList.add('serre');if(l.scrollHeight>l.clientHeight+1)l.classList.add('defile')}}
 var c=OV&&$('.vdv-pl .car',OV);if(c){var i=VI[VK]||0;c.scrollLeft=i*c.clientWidth;c.onscroll=function(){var n=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));if(n!==VI[VK]){VI[VK]=n;$$('.vdv-pts i',OV).forEach(function(d,k){d.classList.toggle('on',k===n)})}}}}
function feuille(i,re){var g=D.travaux[i];if(!g)return;SH=i;var old=OV&&$('.vdv-shw',OV);if(old)old.remove();var art=MODE==='art';
 var f=g.L.filter(function(l){return l.cat==='f'}),p=g.L.filter(function(l){return l.cat==='p'});
 var ch=[];if(g.mes)ch.push(['',q(Math.round(g.mes.v*10)/10)+' '+g.mes.u]);
 if(art){if(g.jours)ch.push(['','≈ '+jours(g.jours)]);if(f.length)ch.push(['','Achat '+eur(g.fa)]);if(f.length)ch.push(['','Fourniture client '+eur(g.fv)]);if(p.length)ch.push(['','Pose '+eur(g.pv)]);if(g.mes&&g.v>0)ch.push(['','Client '+eur(g.v/g.mes.v)+'/'+g.mes.u])}
 else{if(f.length)ch.push(['','Fourniture '+eur(g.fv)]);if(p.length)ch.push(['','Pose '+eur(g.pv)]);if(g.mes&&g.v>0)ch.push(['l',eur(g.v/g.mes.v)+' HT/'+g.mes.u])}
 var it=function(l){var qu=l.m2&&!/m²/.test(l.u)?q(l.m2)+' m²':q(l.q)+' '+l.u;
  if(!art)return '<div class="vdv-it"><i class="'+(l.cat==='p'?'p':'')+'"></i><span class="tx">'+esc(l.lib)+'</span><em>'+esc(qu)+'</em></div>';
  return '<div class="vdv-it"><i class="'+(l.cat==='p'?'p':'')+'"></i><span class="tx">'+esc(l.lib)+'<small>'+esc(q(l.q)+' '+l.u+(l.pu?' × '+eur(l.pu):'')+(l.m2&&!/m²/.test(l.u)?' · soit '+q(l.m2)+' m²':''))+'</small>'+(l.av?'<small class="av">à vérifier</small>':'')+'</span><em><b>'+esc(eur(l.vente))+'</b>achat '+esc(eur(l.achat))+'</em></div>'};
 var k=sortePour(g.t),v=deSorte(k)[0];
 var h='<div class="vdv-shw"><div class="vdv-dim" data-vdv="sh-x"></div><div class="vdv-sh" role="dialog" aria-label="'+esc(g.t)+'"><div class="vdv-grab"></div><div class="vdv-shh"><h2>'+esc(g.t)+'</h2><b>'+esc(eur(g.v))+'</b></div>'+
  '<div class="vdv-chips">'+ch.map(function(c){return '<span class="'+c[0]+'">'+esc(c[1])+'</span>'}).join('')+'</div>'+
  '<p class="vdv-inc">'+(art?'Ligne par ligne · prix client et achat HT':'Ce qui est compris')+'</p><div class="vdv-its">'+(art&&f.length&&p.length?'<p class="vdv-inc" style="margin-top:6px">Fourniture</p>':'')+f.map(it).join('')+(art&&f.length&&p.length?'<p class="vdv-inc" style="margin-top:10px">Pose</p>':'')+p.map(it).join('')+'</div>'+
  (v?'<button type="button" class="vdv-mini" data-vdv-voir="'+k+'"><span class="i"><img alt="" src="'+srcV(v)+'"></span><span><b>Voir sur le plan</b><small>'+esc(NOMS[k]==='3D'?'La maison en 3D':v.t)+'</small></span></button>':'')+
  '<button type="button" class="vdv-b2" data-vdv="sh-x">Fermer</button></div></div>';
 OV.insertAdjacentHTML('beforeend',h)}
function fermerFeuille(){SH=null;var w=OV&&$('.vdv-shw',OV);if(w)w.remove()}
function toast(t){if(!OV)return;var o=$('.vdv-toast',OV);if(o)o.remove();OV.insertAdjacentHTML('beforeend','<div class="vdv-toast" role="status">'+esc(t)+'</div>');setTimeout(function(){var x=OV&&$('.vdv-toast',OV);if(x)x.remove()},2600)}
/* ouvrir : la fenêtre se souvient de l'onglet, de la vue et de la version pour ce client */
function ouvrir(mode){D=window.PCV&&PCV.devisDonnees?PCV.devisDonnees():null;
 if(!D||!D.travaux.length){var t=document.getElementById('toast');if(!t)return;try{var tt=$('#tt'),ts=$('#ts');tt.textContent='Pas encore de pré-devis à montrer';ts.textContent='';t.classList.add('on');setTimeout(function(){t.classList.remove('on')},2500)}catch(e){}return}
 var id=D.plan&&D.plan.id||'';var m=MEM[id]||{};MODE=mode||m.mode||'cli';TAB=m.tab||'res';VK=m.vk||'3d';VI=m.vi||{};SH=null;
 if(OV)OV.remove();OV=document.createElement('div');OV.className='vdv';OV.setAttribute('role','dialog');OV.setAttribute('aria-modal','true');OV.setAttribute('aria-label',MODE==='art'?'Ma version complète':'Voir comme le client');OV._id=id;
 document.body.appendChild(OV);document.documentElement.classList.add('vdv-on');dessiner();
 planVues(function(){if(OV){var y=SH;dessiner();if(y!=null)feuille(y)}})}
function fermer(){if(!OV)return;MEM[OV._id]={mode:MODE,tab:TAB,vk:VK,vi:VI};OV.remove();OV=null;SH=null;document.documentElement.classList.remove('vdv-on')}
document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
 /* entrée depuis le pré-devis (« Voir comme le client » et « Ma version complète ») */
 var s=t.closest('details.vcli > summary');if(s){e.preventDefault();e.stopPropagation();ouvrir(t.closest('[data-vcli-art]')?'art':'cli');return}
 if(!OV||!OV.contains(t))return;var b;
 if((b=t.closest('[data-vdv]'))){var a=b.getAttribute('data-vdv');if(a==='fermer')fermer();else if(a==='sh-x')fermerFeuille();else if(a==='pdf')telecharger();return}
 if((b=t.closest('[data-vdv-mode]'))){MODE=b.getAttribute('data-vdv-mode');PRET=null;dessiner();return}
 if((b=t.closest('[data-vdv-tab]'))){TAB=b.getAttribute('data-vdv-tab');SH=null;dessiner();return}
 if((b=t.closest('[data-vdv-vk]'))){VK=b.getAttribute('data-vdv-vk');dessiner();return}
 if((b=t.closest('[data-vdv-g]'))){feuille(+b.getAttribute('data-vdv-g'));return}
 if((b=t.closest('[data-vdv-voir]'))){VK=b.getAttribute('data-vdv-voir');VI[VK]=0;TAB='pla';SH=null;dessiner();return}},true);
document.addEventListener('keydown',function(e){if(OV&&e.key==='Escape'){if(SH!=null)fermerFeuille();else fermer()}});
addEventListener('resize',function(){if(OV)requestAnimationFrame(ajuster)});
/* ---------- PDF ---------- */
function charger(src){return new Promise(function(ok,ko){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){ko(new Error('Chargement impossible : '+src))};document.head.appendChild(s)})}
function b64(buf){var b=new Uint8Array(buf),s='',n=0x8000;for(var i=0;i<b.length;i+=n)s+=String.fromCharCode.apply(null,b.subarray(i,i+n));return btoa(s)}
var POL=null;
function polices(){if(POL)return Promise.resolve(POL);return Promise.all(['300','500','700'].map(function(w){return fetch('../fonts/pdf/Manrope-'+w+'.ttf').then(function(r){if(!r.ok)throw new Error('police');return r.arrayBuffer()}).then(b64)})).then(function(A){POL=A;return A})}
/* un dessin SVG → image PNG pour le PDF */
function png(v,maxW,bg){return new Promise(function(ok){if(!v||!v.svg)return ok(null);var im=new Image();im.onload=function(){try{var r=v.h/v.w,W=Math.min(maxW||1400,2000),H=Math.round(W*r);if(H>2000){H=2000;W=Math.round(H/r)}
  var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle=bg||'#fff';x.fillRect(0,0,W,H);x.drawImage(im,0,0,W,H);if(bg){/* couverture : le fond blanc du dessin prend la couleur de la page */var px=x.getImageData(0,0,W,H),d=px.data,R=parseInt(bg.slice(1,3),16),G=parseInt(bg.slice(3,5),16),B=parseInt(bg.slice(5,7),16);for(var i=0;i<d.length;i+=4){var m=Math.min(d[i],d[i+1],d[i+2]);if(m>238){var k=(m-238)/17;d[i]=Math.round(d[i]*(1-k)+R*k);d[i+1]=Math.round(d[i+1]*(1-k)+G*k);d[i+2]=Math.round(d[i+2]*(1-k)+B*k)}}x.putImageData(px,0,0)}ok({d:c.toDataURL('image/jpeg',.9),w:W,h:H})}catch(e){ok(null)}};im.onerror=function(){ok(null)};im.src=srcV(v)})}
function telecharger(){if(PRET){var p=PRET;PRET=null;enregistrer(p.b,p.n);return}if(PDFV||!D)return;PDFV=true;dessiner();
 var go=function(){return Promise.all([window.jspdf?0:charger('../lib/jspdf-4.2.1/jspdf.umd.min.js'),window.PDFDEVIS?0:charger('vue-devis-pdf.js?v=1'),polices()]).then(function(){
   return new Promise(function(ok){planVues(ok)})}).then(function(V){var L=V||[];var v3=L.filter(function(v){return v.k==='3d'})[0];return Promise.all(L.map(function(v){return png(v,v.k==='3d'?1800:1300)}).concat([png(v3,1800,'#EFEFEC')])).then(function(I){var g=I.pop();return L.map(function(v,i){return {k:v.k,t:v.t,s:v.s,img:I[i],imgG:v===v3?g:null}}).filter(function(x){return x.img})})})
  .then(function(I){var doc=window.PDFDEVIS(D,MODE,I,POL),cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'client',nom=(MODE==='art'?'Detail-complet-':'Proposition-')+cn.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.pdf';
   var blob=doc.output('blob');enregistrer(blob,nom)})};
 go().catch(function(e){console.error('PDF',e);toast('Le PDF n\'a pas pu être préparé. Réessayez.')}).then(function(){PDFV=false;if(OV){var y=SH;dessiner();if(y!=null)feuille(y)}})}
/* iPhone : la feuille de partage (Enregistrer dans Fichiers, Mail, WhatsApp…). Si Safari la refuse parce que la préparation a pris
   du temps, le bouton devient « Enregistrer le PDF » : un toucher de plus et elle s'ouvre. Ailleurs : téléchargement classique. */
var PRET=null;
function enregistrer(blob,nom){var f=null;try{f=new File([blob],nom,{type:'application/pdf'})}catch(e){}
 var mobile=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 if(f&&mobile&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:nom}).then(function(){PRET=null},function(e){if(e&&e.name==='AbortError'){PRET=null;return}PRET={b:blob,n:nom};if(OV){var b=$('[data-vdv="pdf"]',OV);if(b)b.lastChild.textContent='Enregistrer le PDF'}toast('Le PDF est prêt : touchez « Enregistrer le PDF »')});return}
 var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=nom;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},60000);PRET=null;toast('PDF enregistré')}
window.PCVueDevis={ouvrir:ouvrir,fermer:fermer,eur:eur,nb:nb,q:q,jours:jours,dateFr:dateFr,legende:function(k,d){var o=D;D=d||D;var r=legende(k);D=o;return r},cles:function(d){var o=D;D=d||D;var r=cles();D=o;return r}};
})();
