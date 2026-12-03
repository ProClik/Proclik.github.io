/* Pré-devis en widgets (Cyril 2/12 : « On peut la faire avec le nouveau style widgets ? » puis « Tout doit toujours rentrer dans une page »).
   vrai.js dessine la page comme avant (rien n'y change, la barre d'onglets validée non plus) ; ce fichier range ce qui est dessiné :
   - Résumé : en haut le widget Total (total HT, TTC, ce qui reste, les 3 étapes en petit), au milieu un bloc qui défile seul
     (les travaux, puis le reste : prix pour ce client, comment ce total est fait, à vérifier, outils, détail de Cliky, supprimer),
     en bas 3 tuiles : Formulaire, Vos murs, Vue client.
   - Matériaux, Pose, Client, Docs : la page tient à l'écran, le contenu défile dans son bloc (flèche + léger flou).
   Les boutons gardent leurs actions d'origine (on déplace les éléments, on ne les recopie pas). */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var TD='',TM='',B=null,MEM={id:'',tab:'',top:{}};
var SV=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var IC={form:SV('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
 murs:SV('<rect x="3" y="4" width="18" height="16" rx="1.5"/><rect x="6.5" y="8" width="5" height="5" rx=".5"/><path d="M14.5 20v-7h3.5v7"/>'),
 cli:SV('<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>')};
var FL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function cid(){var t=$('#vov-t');return t?t.textContent:''}
function bloc(z){var w=document.createElement('div');w.className='pdw-lw';var l=document.createElement('div');l.className='pdw-l';
 while(z.firstChild)l.appendChild(z.firstChild);w.appendChild(l);
 w.insertAdjacentHTML('beforeend','<i class="pdw-fl h">'+FL.replace('M6 9l6 6 6-6','M6 15l6-6 6 6')+'</i><i class="pdw-fl b">'+FL+'</i>');
 z.appendChild(w);l.addEventListener('scroll',function(){fl(w);MEM.top[z.getAttribute('data-vpan')]=l.scrollTop},{passive:true});return l}
function fl(w){var l=w.firstChild;w.classList.toggle('peut-h',l.scrollTop>4);w.classList.toggle('peut-b',l.scrollTop+l.clientHeight<l.scrollHeight-4)}
function tuile(k,t,ic,off,cl){return '<button type="button" class="pdw-t '+cl+'" data-pdw="'+k+'"'+(off?' disabled':'')+'><span class="pdw-i">'+ic+'</span><b>'+t+'</b></button>'}
/* une ligne par travail : titre + prix, détail (fourniture / pose ou lignes, à vérifier), barre de sa part du total */
function rangs(G){return '<span class="pdw-ap-l">'+G.map(function(d){var sm=$(':scope > summary',d),b=sm&&$(':scope > b',sm),pr=sm&&$(':scope > span:not(.vgck)',sm);
  /* 3/12 10h55 Cyril « prends toute la page et mets plus de détail » : sous chaque travail, fourniture / pose, jours, prix au m², marge, la barre de sa part du total et les points à vérifier */
  var it=sm&&$(':scope > i',sm),bar=sm&&$(':scope > .vbar',sm),nv=$$('.vtrv-l',d).filter(function(x){return /à vérifier/.test(x.textContent)}).length,P=it?it.innerHTML.split(/<br\s*\/?>/i):[];if(it&&/à vérifier/.test(it.textContent))nv=0;
  return '<span class="pdw-ap-r'+(d.classList.contains('off')?' off':'')+'"><span class="pdw-ap-t"><span>'+(b?b.innerHTML:'')+'</span><b>'+(pr?pr.innerHTML:'')+'</b></span>'+(it?'<small class="pdw-ap-d"><span class="pdw-ap-d1">'+P[0]+(nv?' · <em class="pdw-ap-v">'+nv+' à vérifier</em>':'')+'</span>'+(P[1]?'<span class="pdw-ap-d2">'+P[1]+'</span>':'')+'</small>':'')+(bar?bar.outerHTML:'')+'</span>'}).join('')+'<span class="pdw-ap-plus" hidden></span></span>'}
var NOMS={devis:'Pré-devis',mat:'Matériaux',mo:'Pose',client:'Client',docs:'Documents'};
/* 3/12 11h24 Cyril (« oui ») : Matériaux et Pose comme le Résumé : le total + un bouton pour tout voir et modifier en grand, la liste des travaux sans défiler */
function partie(z,k,l){var lw=l.parentNode,G=$$('details.vtrv-g',l),tt=$$('.vtrv-t',l).pop(),env=$('[data-vlmenv]',l);if(!G.length&&!tt)return;
 lw.classList.add('pdw-mini');var L=$$('.vtrv-l',l),nv=L.filter(function(x){return /à vérifier/.test(x.textContent)}).length;
 var h=document.createElement('div');h.className='card pdw-h pdw-h2';
 h.innerHTML='<div class="vtrv-t"><span>'+(tt&&$('span',tt)?$('span',tt).textContent:'Total')+'</span><b>'+(tt&&$('b',tt)?$('b',tt).textContent:'')+'</b></div><p class="vtrv-s">'+L.length+' ligne'+(L.length>1?'s':'')+' · '+G.length+' travau'+(G.length>1?'x':'')+(nv?' · <em class="pdw-ap-v">'+nv+' à vérifier</em>':'')+'</p>'+
  '<button type="button" class="pdw-vm" data-pdw="plein"><span>'+(k==='mat'?'Voir et modifier les matériaux':'Voir et modifier la pose')+'</span><i aria-hidden="true">›</i></button>';
 if(env){env.classList.add('pdw-env');z.insertBefore(env,lw)}z.insertBefore(h,lw);
 if(G.length){var ap=document.createElement('button');ap.type='button';ap.className='card pdw-ap';ap.setAttribute('data-pdw','plein');ap.setAttribute('aria-label','Voir et modifier');ap.innerHTML=rangs(G);z.insertBefore(ap,lw)}}
/* 3/12 12h32 Cyril « Et plan ? » : l'onglet Plan a sa page sous les menus, comme les autres : le plan en petit (étage par étage),
   pièces / m² au sol / fenêtres / portes, « Ouvrir le plan » et « Vos murs ». Toucher le dessin ouvre aussi le plan. */
function aire(P){var a=0;for(var i=0;i<P.length;i++){var p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a)/2}
function dessin(f){var X=[],Y=[];(f.pieces||[]).forEach(function(pc){(pc.points||[]).forEach(function(p){X.push(p[0]);Y.push(p[1])})});if(!X.length)return '';
 var x0=Math.min.apply(0,X),y0=Math.min.apply(0,Y),w=Math.max.apply(0,X)-x0||1,h=Math.max.apply(0,Y)-y0||1,m=Math.max(w,h)*.04,e=function(n){return Math.round(n*100)/100};
 return '<svg class="pdw-pm" viewBox="'+e(x0-m)+' '+e(y0-m)+' '+e(w+2*m)+' '+e(h+2*m)+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+(f.pieces||[]).map(function(pc){var P=pc.points||[];if(P.length<3)return '';var cx=0,cy=0;P.forEach(function(p){cx+=p[0];cy+=p[1]});cx/=P.length;cy/=P.length;var A=aire(P),fs=Math.max(w,h)*.035;
  return '<polygon points="'+P.map(function(p){return e(p[0])+','+e(p[1])}).join(' ')+'"/>'+(A>Math.max(w,h)*Math.max(w,h)*.02?'<text x="'+e(cx)+'" y="'+e(cy)+'" font-size="'+e(fs)+'">'+String(pc.nom||'').replace(/[&<>]/g,'')+'</text><text class="m2" x="'+e(cx)+'" y="'+e(cy+fs*1.25)+'" font-size="'+e(fs*.8)+'">'+String(Math.round(A*10)/10).replace('.',',')+' m²</text>':'')}).join('')+'</svg>'}
/* 3/12 12h34 Cyril « voir le plan d'un coup d'œil et faire défiler toutes les vues, juste la visualisation, rien d'autre ici » :
   on glisse d'une vue à l'autre : chaque étage vu de dessus, puis les murs de chaque pièce vus de face. Toucher un dessin ouvre le plan. */
function murs(pc,H){var P=pc.points||[],M=pc.murs||[],L=[];for(var i=0;i<P.length;i++){var a=P[i],b=P[(i+1)%P.length];L.push({l:Math.hypot(b[0]-a[0],b[1]-a[1]),o:(M[i]&&M[i].ouvertures)||[],n:String.fromCharCode(65+i)})}
 /* 2 rangées de murs (A B / C D) pour qu'ils soient grands à l'écran */
 var k=L.length>=4?Math.ceil(L.length/2):L.length,Rg=[L.slice(0,k),L.slice(k)].filter(function(r){return r.length}),g=.6,h=H||2.5,rh=h+1.3,e=function(n){return Math.round(n*100)/100};
 var W=Math.max.apply(0,Rg.map(function(r){return r.reduce(function(t,m){return t+m.l},0)+g*(r.length-1)})),HT=Rg.length*rh-.5,fs=Math.max(.22,Math.min(W,HT)*.07);
 var out='';Rg.forEach(function(r,ri){var x=0,y=ri*rh;r.forEach(function(m){out+='<rect x="'+e(x)+'" y="'+e(y)+'" width="'+e(m.l)+'" height="'+e(h)+'"/>'+
  m.o.map(function(o){var w=+o.w||.9,oh=+o.h||1,al=+o.al||0,px=x+Math.max(0,Math.min(m.l-w,(+o.p||0)));return '<rect class="'+(/porte/i.test(o.k||'')?'po':'fe')+'" x="'+e(px)+'" y="'+e(y+h-al-oh)+'" width="'+e(w)+'" height="'+e(oh)+'"/>'}).join('')+
  '<text class="m2" x="'+e(x+m.l/2)+'" y="'+e(y+h+fs*1.3)+'" font-size="'+e(fs)+'">'+m.n+' · '+String(Math.round(m.l*100)/100).replace('.',',')+' m</text>';x+=m.l+g})});
 return '<svg class="pdw-pm" viewBox="-0.3 -0.3 '+e(W+.6)+' '+e(HT+.6)+'" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'+out+'</svg>'}
function pagePlan(){var V=window.PCV&&PCV.planCour?PCV.planCour():{},P=V.plan,F=(P&&P.floors||[]).filter(function(f){return (f.pieces||[]).length});
 var z=$('.vpan[data-vpan="plan"]',B);if(!z){z=document.createElement('div');z.className='vpan pdw-plan';z.setAttribute('data-vpan','plan');z.hidden=true;var last=$$(':scope > .vpan',B).pop();if(last)last.after(z);else B.appendChild(z)}
 if(!F.length){z.innerHTML='<button type="button" class="card pdw-pc pdw-vide" data-pdwp="ouvrir"><b>Pas encore de plan</b><span>Touchez pour le dessiner</span></button>';return z}
 var nm=function(x){return String(x||'').replace(/[&<>]/g,'')},S=[];
 F.forEach(function(f,i){var sf=(f.pieces||[]).reduce(function(t,pc){return t+aire(pc.points||[])},0);S.push({t:nm(f.nom||('Étage '+(i+1))),s:'vu de dessus · '+String(Math.round(sf*10)/10).replace('.',',')+' m²',d:dessin(f)})});
 F.forEach(function(f){(f.pieces||[]).forEach(function(pc){if((pc.points||[]).length>2)S.push({t:nm(pc.nom||'Pièce'),s:'murs vus de face'+(F.length>1?' · '+nm(f.nom):''),d:murs(pc,+f.hauteur_m||2.5)})})});
 z.innerHTML='<div class="pdw-car">'+S.map(function(v){return '<button type="button" class="card pdw-pc" data-pdwp="ouvrir" aria-label="'+v.t+' : ouvrir le plan"><span class="pdw-vt"><b>'+v.t+'</b><small>'+v.s+'</small></span>'+v.d+'</button>'}).join('')+'</div>'+
  '<div class="pdw-pts" aria-hidden="true">'+S.map(function(_,i){return '<i'+(i===(MEM.vue||0)?' class="on"':'')+'></i>'}).join('')+'</div>';
 var c=$('.pdw-car',z);c.addEventListener('scroll',function(){var n=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));if(n!==MEM.vue){MEM.vue=n;$$('.pdw-pts i',z).forEach(function(d,k){d.classList.toggle('on',k===n)})}},{passive:true});
 if(MEM.vue)requestAnimationFrame(function(){c.scrollLeft=MEM.vue*c.clientWidth});return z}
function montrePlan(){var z=pagePlan();$$(':scope > .vpan',B).forEach(function(x){x.hidden=x!==z});$$('.vmenu [data-vtabd]',B).forEach(function(b){b.setAttribute('aria-selected','false')});var bt=$('.vmenu .vtab-plan',B);if(bt)bt.setAttribute('aria-selected','true');MEM.plan=1;ajuster()}
function resume(z){
 var trv=$('.vtrv',z);
 var hero=document.createElement('div');hero.className='card pdw-h';
 var tot=trv&&$('.vtrv-t',trv),sous=trv&&$('.vtrv-s',trv),fil=$('.vfil',z);
 /* 3/12 Cyril : « le nom du client prend trop de place, le regrouper avec le prix » : le nom (+ travaux · ville sur une ligne) passe en haut du widget Total,
    l'en-tête de la fenêtre disparaît (on ferme avec « Fermer » en bas) */
 var vt=$('#vov-t'),nm=vt&&vt.firstChild&&vt.firstChild.nodeType===3?vt.firstChild.textContent.trim():(vt?vt.textContent:''),sm=vt&&$('small',vt);
 if(tot&&nm){var no=document.createElement('div');no.className='pdw-nom';var st=sm?sm.textContent.replace(new RegExp('^\\s*'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*[–-]\\s*'),''):'';
  no.innerHTML='<b></b><small></small>';no.firstChild.textContent=nm;no.lastChild.textContent=st;hero.appendChild(no);hero.classList.add('pdw-h-nom');if(B&&B.parentNode)B.parentNode.classList.add('pdw-sans-t')}
 if(tot)hero.appendChild(tot);if(sous)hero.appendChild(sous);
 /* 2/12 Cyril : « la marge finale après tout déduit clairement affichée et visible, très important » → ligne « Il vous reste » en grand
    sous le total (même calcul que « Ce qu'il vous reste » : prix HT − matériaux − frais de chantier − salariés). Un toucher ouvre le détail. */
 var rt=$('.vpc .vpc-rt',z);
 if(rt&&tot){var v=$('b',rt),pc=v&&$('small',v),val=v?v.firstChild.textContent:'',neg=rt.classList.contains('neg');
  if(sous)sous.innerHTML=sous.innerHTML.replace(/\s*·\s*il vous reste environ [^·]*?(?=\s*·|$)/,'');
  var r=document.createElement('button');r.type='button';r.className='pdw-reste'+(neg?' neg':'');r.setAttribute('data-pdw','reste');
  r.innerHTML='<span><b>Il vous reste</b><small>après matériaux'+(/Salari/.test(($('.vpc-e',z)||{}).textContent||'')?', frais, salariés':' et frais')+'</small></span><strong><span>'+val+' <em>HT</em></span><small>'+(pc?pc.textContent.replace(' du prix',' du prix HT'):'')+'</small></strong><i aria-hidden="true">›</i>';
  hero.appendChild(r)}
 /* 3/12 Cyril : « gagner de la place... enlever ou rapetisser la chronologie » : une petite ligne en haut à droite du widget, 3 traits + l'étape en cours */
 if(fil){var E=$$('.vfil-e',fil),ci=E.findIndex(function(e){return e.classList.contains('cur')}),et=document.createElement('div');et.className='pdw-et';
  var lab=ci>=0?($('b',E[ci])||{}).textContent||'':'Terminé';
  et.innerHTML='<span class="pdw-et-d" aria-hidden="true">'+E.map(function(e,i){return '<i class="'+(e.classList.contains('ok')?'ok':i===ci?'cur':'')+'"></i>'}).join('')+'</span><span>'+lab+'</span>';
  fil.hidden=true;fil.classList.add('pdw-cache');hero.appendChild(fil);hero.appendChild(et);hero.classList.add('pdw-h-et')}
 /* 2/12 Cyril : « le pré-devis en entier sur une fenêtre qui s'ouvre en cliquant sur un bouton, et que ça » → bouton agrandir */
 var vh=trv&&$('.vpart-h',trv),bx=null;if(vh&&tot){bx=document.createElement('button');bx.type='button';bx.className='pdw-ag';bx.setAttribute('data-pdw','plein');bx.setAttribute('aria-label','Voir le pré-devis en entier');
  bx.innerHTML=SV('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>')+'<span>Agrandir</span>'}
 if(!tot){var t1=$('.vtotc',z);if(t1)hero=null}
 /* « Modifier la demande » : la carte part, ses boutons restent (cachés) et les tuiles les touchent */
 var md=$('.vmd',z),rec=md&&$('[data-vrecalc]',md),fm=md&&$('[data-vmd="form"]',md),mu=md&&$('[data-vmd="murs"]',md),vc=$('details.vcli',z);
 var note=md&&$('.vst',md);
 var bas=document.createElement('div');bas.className='pdw-b';
 var T='';if(fm)T+=tuile('form','Formulaire',IC.form,false,'c-b');if(mu)T+=tuile('murs','Vos murs',IC.murs,mu.disabled,'c-l');/* 3/12 11h04 Cyril (choix « dans les onglets qui vont avec ») : Formulaire et Vos murs vont dans l'onglet Client (la demande du client),
    Vue client reste dans la grande fenêtre du pré-devis ; le Résumé n'a plus de tuiles en bas */
 TD=T;T='';
 
 if(rec){rec.classList.add('pdw-rec');if(note&&/modifié/.test(note.textContent)){note.classList.add('pdw-mod');bas.insertBefore(note,bas.firstChild)}bas.insertBefore(rec,bas.firstChild)}
 if(md){md.hidden=true;md.classList.add('pdw-cache')}
 /* le reste de la page (note, supprimer) rejoint le bloc */
 var l=bloc(z);
 /* 3/12 Cyril : « le défilement dans la petite carte est impossible et incompréhensible » : plus de bloc qui défile sur le Résumé.
    À la place, la carte « Le pré-devis » (les travaux et leur prix, sans défiler) ; un toucher ouvre tout le pré-devis en grand,
    pour le voir et le modifier (le bloc reste dans la page, caché, et passe devant tout quand on l'ouvre). */
 var lw=l.parentNode,G=$$('details.vtrv-g',l);lw.classList.add('pdw-mini');
 /* 3/12 10h47 Cyril : « dans le même bloc que le prix pour gagner de la place » : le bouton va dans le widget du prix (il remplace « Agrandir ») */
 var vm=null;if(G.length&&hero){vm=document.createElement('button');vm.type='button';vm.className='pdw-vm';vm.setAttribute('data-pdw','plein');
  vm.innerHTML='<span>Voir et modifier le pré-devis</span><small>'+G.length+' travau'+(G.length>1?'x':'')+'</small><i aria-hidden="true">›</i>';hero.appendChild(vm)}
 /* 3/12 10h50 Cyril « pourquoi tu as enlevé les lignes du pré-devis ? » : les travaux et leur prix restent sous le bloc du prix,
    sans défiler (ce qui ne tient pas = « + N autres travaux ») ; un toucher ouvre aussi tout le pré-devis */
 if(G.length){var ap=document.createElement('button');ap.type='button';ap.className='card pdw-ap';ap.setAttribute('data-pdw','plein');ap.setAttribute('aria-label','Voir et modifier le pré-devis');
  ap.innerHTML=rangs(G);
  z.insertBefore(ap,lw)}
 /* 3/12 Cyril : « je ne vois pas le bouton » (il était sur le titre des travaux, parti plus bas) : il passe dans le widget Total, à droite du montant, toujours visible */
 if(bx&&!vm){bx.classList.add('pdw-ag-f');if(hero)hero.appendChild(bx);else l.parentNode.appendChild(bx)}
 $$('#vov-b > p.vst, #vov-b > .cl-sup').forEach(function(x){l.appendChild(x)});
 if(vc)l.insertBefore(vc,l.firstChild);
 if(hero)z.insertBefore(hero,z.firstChild);
 if(T||rec)z.appendChild(bas);
 if(md)z.appendChild(md);
}
/* plein écran : le bloc des travaux reste à sa place (les boutons gardent leurs actions), il passe juste devant tout, tous les travaux ouverts */
var PL=null;
/* 3/12 Cyril : « chacun puisse s'ouvrir dans une fenêtre séparée pour n'avoir que ça sur la page » : chaque bloc dépliable du Résumé
   (Il manque le devis du fournisseur, Le détail du calcul…) s'ouvre aussi en plein écran, seul, avec son titre et la croix. */
var REOUV=false;function titreG(d){var b=$(':scope > summary b',d);return b&&b.firstChild?String(b.firstChild.textContent).trim():''}
/* on retient ce que l'artisan replie ou déplie lui-même */
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('details.vtrv-g > summary');if(!s||e.target.closest('.vgck'))return;var d=s.parentNode;setTimeout(function(){MEM.gf=MEM.gf||{};MEM.gf[titreG(d)]=d.open},0)},true);
function titre(t){var s=$(':scope > summary',t),b=s&&($('b',s)||s);return b?b.textContent.replace(/\s+/g,' ').trim():''}
function lres(){return B&&$('.vpan[data-vpan="devis"] .pdw-l',B)}
function cle(t){var v=t&&t.closest&&t.closest('.vpan');return v?v.getAttribute('data-vpan'):'devis'}
function plein(on,el){var trv=B&&$('.vpan[data-vpan="devis"] .vtrv',B);
 if(on){var t=el||lres()||trv;if(!t||t.classList.contains('pdw-pl-on'))return;var tot=$('.pdw-h .vtrv-t b',t.closest('.vpan')||B),est=t===trv||t.classList.contains('pdw-l');
  var h=document.createElement('div');h.className='pdw-pl-h';h.innerHTML='<span><b>'+(est?NOMS[cle(t)]||'Pré-devis':titre(t))+'</b><small>'+(tot?'Total HT '+tot.textContent:'')+'</small></span><button type="button" class="pdw-pl-x" data-pdw="plein-x" aria-label="Fermer">'+SV('<path d="M6 6l12 12M18 6L6 18"/>')+'</button>';
  /* 3/12 Cyril : « les travaux se redéplient » : un travail qu'on a replié reste replié (MEM.gf), et on retrouve la même position */
  var g=[];if(est)$$('details.vtrv-g',t).forEach(function(d){var w=!(MEM.gf&&MEM.gf[titreG(d)]===false);if(d.open!==w){g.push({d:d,o:d.open});d.open=w}});
  var avant=t.tagName==='DETAILS'?t.open:null;if(avant!==null)t.open=true;
  var s=$(':scope > summary',t);if(s)s.after(h);else t.insertBefore(h,t.firstChild);
  PL={t:t,g:g,o:avant};MEM.pl=est?'pan:'+cle(t):titre(t);t.classList.add('pdw-pl-on');document.documentElement.classList.add('pdw-pl-html');t.scrollTop=REOUV&&MEM.plTop||0;MEM.plTop=t.scrollTop;if(!t._pz){t._pz=1;t.addEventListener('scroll',function(){if(PL&&PL.t===t)MEM.plTop=t.scrollTop},{passive:true})}}
 else{if(!PL)return;var u=PL.t,h2=$(':scope > .pdw-pl-h',u);if(h2)h2.remove();PL.g.forEach(function(x){x.d.open=x.o});if(PL.o!==null)u.open=PL.o;u.classList.remove('pdw-pl-on');PL=null;MEM.pl=null;MEM.plTop=0;document.documentElement.classList.remove('pdw-pl-html')}}
/* un toucher sur le titre d'un bloc dépliable du Résumé l'ouvre en plein écran (au lieu de le déplier dans la liste) */
document.addEventListener('click',function(e){var s=e.target.closest&&e.target.closest('summary');if(!s||!B)return;var d=s.parentNode;
 if(PL||!d||d.tagName!=='DETAILS'||d.classList.contains('vcli')||d.closest('.vtrv')||!d.parentNode)return;var L=d.parentNode.matches('.vpan[data-vpan="devis"] .pdw-l')?d.parentNode:d.parentNode.parentNode;
 if(!L||!L.matches||!L.matches('.vpan[data-vpan="devis"] .pdw-l'))return;
 e.preventDefault();if(!d.classList.contains('pdw-pl-on'))plein(true,d)},true);
document.addEventListener('pcv-afficher',function(){document.documentElement.classList.remove('pdw-pl-html');PL=null});
/* « Agrandir » aligné sur le montant, quelle que soit la hauteur du nom au-dessus */
function placeAg(){var b=B&&$('.pdw-h .vtrv-t>b',B),x=B&&$('.pdw-h>.pdw-ag-f',B);if(b&&x&&b.offsetParent===x.offsetParent)x.style.top=(b.offsetTop+Math.round((b.offsetHeight-x.offsetHeight)/2))+'px'}
/* lignes de la carte : on garde celles qui tiennent, « + N autres travaux » pour le reste */
function apFit(){if(!B)return;$$('.vpan:not([hidden]) .pdw-lw.pdw-cut',B).forEach(function(w){var l=w.firstChild,b=$('.pdw-tout',w);if(b)b.hidden=!(l.scrollHeight>l.clientHeight+4)});$$('.vpan:not([hidden]) .pdw-ap',B).forEach(apFit1)}
function apFit1(a){var L=$('.pdw-ap-l',a),R=$$('.pdw-ap-r',a),pl=$('.pdw-ap-plus',a);a.classList.toggle('pdw-ap-vide',false);R.forEach(function(r){r.hidden=false});pl.hidden=true;
 var bas=L.getBoundingClientRect().bottom+.5,trop=function(){var x=pl.hidden?R[R.length-1]:pl;return x.getBoundingClientRect().bottom>bas},n=0;
 for(var i=R.length-1;i>=0&&trop();i--){R[i].hidden=true;n++;pl.hidden=false;pl.textContent=n===R.length?'Touchez pour voir les '+n+' travaux':'+ '+n+' autre'+(n>1?'s travaux':' travail')}if(trop())pl.hidden=true;a.classList.toggle('pdw-ap-vide',R.every(function(r){return r.hidden}))}
function ajuster(){if(!B||!B.classList.contains('pdw-on'))return;placeAg();var m=$('.vmenu',B);if(!m)return;
 var cs=getComputedStyle(B),H=B.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom)-m.offsetHeight-parseFloat(getComputedStyle(m).marginBottom||0)-12;
 $$('.vpan',B).forEach(function(z){z.style.height=Math.max(260,H)+'px';var w=$('.pdw-lw',z);if(w)fl(w)});apFit()}
function ranger(){B=$('#vov-b');if(!B)return;var pans=$$(':scope > .vpan',B);
 var ov=B.parentNode;if(!$(':scope > .vmenu',B)||!pans.length){B.classList.remove('pdw-on');if(ov)ov.classList.remove('pdw-ov','pdw-sans-t');return}if(ov)ov.classList.add('pdw-ov');
 if(B.getAttribute('data-pdw')==='1')return;B.setAttribute('data-pdw','1');B.classList.add('pdw-on');
 var id=cid();if(id!==MEM.id){MEM={id:id,top:{}}}
 TD='';pans.forEach(function(z){var k=z.getAttribute('data-vpan');if(k==='devis')resume(z);else{var l0=bloc(z);if(k==='mat'||k==='mo')partie(z,k,l0);else{l0.parentNode.classList.add('pdw-cut');l0.parentNode.insertAdjacentHTML('beforeend','<button type="button" class="pdw-tout" data-pdw="plein" hidden>Tout voir<i aria-hidden="true">›</i></button>')}}});
 var zc=TD&&$('.vpan[data-vpan="client"]',B);if(zc){var dt=document.createElement('div');dt.className='pdw-tr pdw-tr-cli';dt.innerHTML='<b class="pdw-tr-t">La demande du client</b>'+TD;zc.insertBefore(dt,zc.firstChild)}
 /* ce qui reste sous les onglets (pas de Résumé) rejoint le 1er bloc */
 var l1=$('.vpan .pdw-l',B);$$('#vov-b > p.vst, #vov-b > .cl-sup').forEach(function(x){if(l1)l1.appendChild(x)});
 /* « + Ajouter un matériau / de la main-d'œuvre » : rond cerclé avec la croix + le texte (Cyril 2/12) */
 $$('.vbtn.vadd',B).forEach(function(b){var t=b.textContent.replace(/^\s*[＋+]\s*/,'');b.innerHTML='<span class="pdw-pl" aria-hidden="true">+</span>'+t});
 ajuster();
 pans.forEach(function(z){var l=$('.pdw-l',z),t=MEM.top[z.getAttribute('data-vpan')];if(l&&t)l.scrollTop=t});
 /* 3/12 Cyril « Fermer revient d'où on vient » : après une ligne modifiée depuis un bloc en plein écran, on retrouve ce bloc en plein écran */
 if(MEM.pl){var R=$('.vpan[data-vpan="devis"]',B),cible=null,tv=R&&$('.vtrv',R);if(/^pan:/.test(MEM.pl)){var R2=$('.vpan[data-vpan="'+MEM.pl.slice(4)+'"]',B);if(R2&&!R2.hidden)cible=$('.pdw-l',R2)}else if(R&&!R.hidden){if(MEM.pl==='trv')cible=$('.pdw-l',R)||tv;else $$('.pdw-l details',R).forEach(function(d){if(!cible&&!d.closest('.vtrv')&&titre(d)===MEM.pl)cible=d})}
  var k=MEM.pl;MEM.pl=null;REOUV=true;if(cible)plein(true,cible===tv?null:cible);else MEM.pl=k;REOUV=false}
 if(MEM.plan&&!$('.pdw-pl-on',B))montrePlan();
 requestAnimationFrame(ajuster)}
function go(){var b=$('#vov-b');if(!b){return setTimeout(go,300)}
 new MutationObserver(function(){if(b.getAttribute('data-pdw')==='1'&&!$(':scope > .vmenu',b)){b.removeAttribute('data-pdw');b.classList.remove('pdw-on');b.parentNode.classList.remove('pdw-ov','pdw-sans-t')}
  if(b.getAttribute('data-pdw')!=='1')ranger()}).observe(b,{childList:true});
 /* vrai.js remplace tout le contenu à chaque retouche : on repart à zéro */
 document.addEventListener('pcv-afficher',function(){b.removeAttribute('data-pdw');setTimeout(ranger,0)});
 ranger()}
window.addEventListener('click',function(e){if(!B||!B.classList.contains('pdw-on'))return;var pb=e.target.closest&&e.target.closest('.vmenu .vtab-plan');
 if(pb&&!pb._pdwGo){e.preventDefault();e.stopPropagation();montrePlan();return}
 var po=e.target.closest&&e.target.closest('[data-pdwp="ouvrir"]');if(po){var o=$('.vmenu .vtab-plan',B);if(o){o._pdwGo=1;o.click();o._pdwGo=0}return}
 if(e.target.closest&&e.target.closest('[data-vtabd]'))MEM.plan=0},true);
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-pdw]');
 if(t&&B){var k=t.getAttribute('data-pdw');
  if(k==='form'||k==='murs'){var x=$('.pdw-cache [data-vmd="'+k+'"]',B);if(x)x.click();return}
  if(k==='plein'||k==='plein-x'){var vp=t.closest('.vpan');plein(k==='plein',k==='plein'&&vp?$('.pdw-l',vp):null);return}
  if(k==='reste'){var pc=$('details.vpc',B),l2=$('.vpan[data-vpan="devis"] .pdw-l',B);if(!pc||!l2)return;if(!PL)plein(true,l2);pc.open=true;var st=$('.vpc-st',pc)||pc;setTimeout(function(){l2.scrollTo({top:Math.max(0,st.getBoundingClientRect().top-l2.getBoundingClientRect().top+l2.scrollTop-8),behavior:'smooth'})},30);return}
  if(k==='cli'){var d=$('details.vcli',B),l=$('.vpan[data-vpan="devis"] .pdw-l',B);if(!d||!l)return;if(!PL)plein(true,l);d.open=!d.open;t.setAttribute('aria-pressed',String(d.open));l.scrollTo({top:0,behavior:'smooth'});return}}
 if(e.target.closest&&e.target.closest('[data-vtabd]'))setTimeout(function(){ajuster()},30)});
addEventListener('resize',function(){ajuster()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
