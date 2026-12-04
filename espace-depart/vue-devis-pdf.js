/* ProClik · PDF de « Voir comme le client » (style v3 validé par Cyril le 3/12) et de « Ma version complète » (pour l'artisan).
   Fabriqué dans l'appareil avec jsPDF (lib/jspdf-4.2.1, licence MIT) et la police Geist (fonts/pdf, licence OFL) : textes nets,
   dessins = les vrais dessins du plan du client (plan.html?export=1). Appelé par vue-devis.js : PDFDEVIS(données, 'cli'|'art', images, polices). */
(function(){
'use strict';
var W=595.28,H=841.89,M=34,CW=W-2*M;
/* 4/12 : nouveau style de l'Espace (gris neutre, noir, blanc ; plus de laiton hors « maintenant ») */
var C={bg:'#F2F2F2',w:'#FFFFFF',ink:'#18181A',i2:'#2C2C30',mut:'#8E8E93',mut2:'#B5B5BA',lai:'#55555B',line:'#ECECEE',dk2:'#9A9CA2',dk3:'#6E7077',red:'#C2410C'};
var SP=' ';
function nb(v){return PCVueDevis.nb(v,true,SP)}
function eur(v){return nb(v)+SP+'€'}
var q=function(v){return PCVueDevis.q(v)};
/* TVA choisie pour ce client (4/12) : « Sans TVA » = auto-entrepreneur, mention art. 293 B */
function tvaL(D){return D.tauxTva?(D.tvaL||[]).filter(function(x){return x.t>0}).map(function(x){return 'TVA '+q(x.t)+' % '+eur(x.tva)}).join(' · '):'TVA non applicable, art. 293 B du CGI'}
function ttcN(D){return D.tauxTva?'Total TTC':'Total'}
window.PDFDEVIS=function(D,MODE,IMG,POL){
 var J=window.jspdf.jsPDF,doc=new J({unit:'pt',format:'a4',compress:true}),art=MODE==='art';
 [['300','light'],['500','normal'],['600','bold']].forEach(function(f,i){doc.addFileToVFS('Geist-'+f[0]+'.ttf',POL[i]);doc.addFont('Geist-'+f[0]+'.ttf','Geist',f[1])});
 var F=function(st,sz,col){doc.setFont('Geist',st||'normal');doc.setFontSize(sz||10);doc.setTextColor(col||C.ink)};
 var T=function(s,x,y,o){o=o||{};doc.text(String(s),x,y,{baseline:'top',align:o.a||'left',maxWidth:o.mw})};
 var tw=function(s){return doc.getTextWidth(String(s))};
 var RR=function(x,y,w,h,r,col,st){doc.setFillColor(col);if(st){doc.setDrawColor(st);doc.setLineWidth(.8)}doc.roundedRect(x,y,w,h,r,r,st?'FD':'F')};
 var coupe=function(s,w,n){var L=doc.splitTextToSize(String(s),w);if(n&&L.length>n){L=L.slice(0,n);var d=L[n-1];while(d.length&&tw(d+'…')>w)d=d.slice(0,-1);L[n-1]=d.replace(/\s+$/,'')+'…'}return L};
 var un=function(s,w){return coupe(s,w,1)[0]||''};
 /* gros montant : euros en noir, centimes gris */
 var gros=function(v,x,y,sz,col,col2,a,suf){var t=nb(v),i=t.lastIndexOf(','),A=t.slice(0,i),B=t.slice(i)+SP+'€'+(suf||'');F('normal',sz,col);var w1=tw(A),w2=tw(B),x0=a==='right'?x-w1-w2:x;T(A,x0,y);doc.setTextColor(col2);T(B,x0+w1,y);return w1+w2};
 var cn=[D.client.prenom,D.client.nom].filter(Boolean).join(' ')||'Client',ini=(D.entreprise.match(/\b[A-Za-zÀ-ÿ0-9]/g)||['P']).slice(0,2).join('').toUpperCase();
 var dt=PCVueDevis.dateFr(D.date),pied=[D.entreprise,D.artisan.siret?'SIRET '+D.artisan.siret:'',D.artisan.adresse,D.artisan.tel,D.artisan.email].filter(Boolean).join(' · ');
 var img=function(k){return IMG.filter(function(x){return x.k===k})};
 var pose=function(im,x,y,w,h){if(!im||!im.img)return;var r=im.img.h/im.img.w,iw=w,ih=w*r;if(ih>h){ih=h;iw=h/r}doc.addImage(im.img.d,'JPEG',x+(w-iw)/2,y+(h-ih)/2,iw,ih,undefined,'FAST')};
 var n=0;
 var page=function(){if(n++)doc.addPage();RR(0,0,W,H,0,C.bg)};
 var pill=function(){RR(M,M,0,0,0,C.bg);F('bold',9.5);var w=tw(D.entreprise)+40;RR(M,M,w,26,13,C.w);doc.setFillColor(C.ink);doc.circle(M+13.5,M+13,8.5,'F');F('bold',6.5,'#FFFFFF');T(ini,M+13.5,M+10,{a:'center'});F('bold',9.5);T(D.entreprise,M+27,M+7.5)};
 var titre=function(a,b,y,lead){F('normal',30);T(a,M,y);F('bold',30);var y2=y+33;if(b)T(b,M,y2);var yy=(b?y2:y)+40;if(lead){F('normal',10,C.mut);var L=coupe(lead,380,3);L.forEach(function(l,i){T(l,M,yy+i*15)});yy+=L.length*15+16}return yy};
 var bas=H-M-24;
 /* ---------- couverture ---------- */
 page();pill();F('normal',9);var pt=(art?'Pour vous · pas pour le client · ':'Proposition · ')+dt,pw=tw(pt)+24;RR(W-M-pw,M,pw,26,13,art?C.ink:C.bg,art?null:'#DCDCDF');F('normal',9,art?'#FFFFFF':C.mut);T(pt,W-M-12,M+8,{a:'right'});
 var tt=(D.titre||'Votre projet').trim(),mw=tt.split(/\s+/),l1=mw.shift(),l2=mw.join(' ');
 F('light',54);T(l1,M,M+60);F('bold',54);var L2=coupe(l2,CW,2);L2.forEach(function(l,i){T(l,M,M+116+i*56)});
 var yw=M+116+Math.max(1,L2.length)*56+12;F('normal',11,C.mut);T(art?'Chantier de':'Pour',M,yw);var pw2=tw(art?'Chantier de ':'Pour ');F('bold',11,C.ink);T(cn,M+pw2,yw);F('normal',11,C.mut);if(D.client.ville)T(D.client.ville,M,yw+17);
 var cb=H-M-120,h3=cb-(yw+44)-14;var i3=img('3d')[0];if(i3&&i3.imgG)pose({img:i3.imgG},-20,yw+44,W+40,h3);else if(i3)pose(i3,0,yw+44,W,h3);
 var bw=CW*.58;RR(M,cb,bw,120,26,C.ink);F('normal',8.5,C.dk2);T(art?'Il vous reste':ttcN(D),M+20,cb+20);
 if(art){gros(D.artisanDetail.reste.reste,M+20,cb+44,30,D.artisanDetail.reste.reste<0?'#FF8A7A':'#FFFFFF',C.dk3);F('normal',8.5,C.dk2);T('sur '+eur(D.ht)+' HT · '+Math.round(D.artisanDetail.reste.reste/(D.ht||1)*100)+' % du prix',M+20,cb+92)}
 else{gros(D.ttc,M+20,cb+44,30,'#FFFFFF',C.dk3);F('normal',8.5,C.dk2);T(D.tauxTva?eur(D.ht)+' HT · '+D.tvaTxt:'TVA non applicable, art. 293 B du CGI',M+20,cb+92)}
 var ks=art?[['Prix HT',eur(D.ht)],['Achats',eur(D.artisanDetail.achats)],['Travail',D.artisanDetail.jours?PCVueDevis.jours(D.artisanDetail.jours):'–']]:PCVueDevis.cles(D).map(function(k){return [k.t.charAt(0).toUpperCase()+k.t.slice(1),k.v]});
 var kx=M+bw+10,kw=CW-bw-10,kh=(120-12)/3;ks.slice(0,3).forEach(function(k,i){var y=cb+i*(kh+6);RR(kx,y,kw,kh,18,C.w);F('normal',9,C.mut);T(un(k[0],kw*.5),kx+14,y+kh/2-5);F('bold',12.5,C.ink);T(k[1],kx+kw-14,y+kh/2-7,{a:'right'})});
 /* ---------- en un coup d'œil ---------- */
 var G=D.travaux.slice().sort(function(a,b){return b.v-a.v}),tot=G.reduce(function(a,g){return a+g.v},0)||1;
 var PAL=['#0E0F11','#2B2D32',C.lai,'#5B5E66','#8A8D94','#B4B6BB','#CFD0D3','#DEDFE1'];var coul=function(i){return PAL[Math.min(i,PAL.length-1)]};
 page();var y=titre(art?'Le chantier':'Votre projet',art?'en un coup d\'œil':'en un coup d\'œil',M+56,art?'Prix client HT par travail, ce que vous achetez et ce qu\'il vous reste.':D.travaux.length+' travau'+(D.travaux.length>1?'x':'')+', fourniture et pose comprises. Les quantités viennent du plan et des mesures.');
 RR(M,y,CW,150,24,C.w);F('normal',9,C.mut);T(art?'Prix HT':ttcN(D),M+22,y+22);gros(art?D.ht:D.ttc,M+22,y+42,44,C.ink,C.mut2);F('normal',9.5,C.mut);T(art?(D.tauxTva?'TTC '+eur(D.ttc):'Sans TVA')+' · il vous reste '+eur(D.artisanDetail.reste.reste):(D.tauxTva?eur(D.ht)+' HT · ':'')+tvaL(D),M+22,y+98);
 var bx=M+22,bwid=CW-44;G.forEach(function(g,i){var w=Math.max(3,bwid*g.v/tot)-2;doc.setFillColor(coul(i));doc.roundedRect(bx,y+122,w,9,i===0?4.5:0,i===0?4.5:0,'F');bx+=w+2});
 y+=160;var rh=Math.min(34,(H-M-110-y)/Math.max(1,G.length));RR(M,y,CW,rh*G.length+12,24,C.w);
 G.forEach(function(g,i){var yy=y+6+i*rh;doc.setFillColor(coul(i));doc.circle(M+24,yy+rh/2,3.8,'F');F('bold',10.5,C.ink);T(un(g.t,CW-200),M+38,yy+rh/2-6);F('bold',8.5,C.mut);T(Math.round(g.v/tot*100)+' %',W-M-110,yy+rh/2-5,{a:'right'});F('bold',10.5,C.ink);T(eur(g.v),W-M-18,yy+rh/2-6,{a:'right'});
  if(i<G.length-1){doc.setDrawColor(C.line);doc.setLineWidth(.8);doc.line(M+18,yy+rh,W-M-18,yy+rh)}});
 y+=rh*G.length+22;var K=art?[['Achat des matériaux',eur(D.artisanDetail.achats)],['Marge',eur(D.artisanDetail.marge)],['Jours de travail',D.artisanDetail.jours?q(D.artisanDetail.jours):'–']]:PCVueDevis.cles(D).map(function(k){return [k.t.charAt(0).toUpperCase()+k.t.slice(1),k.v]});
 if(y+56<H-M-20){var kw3=(CW-16)/3;K.forEach(function(k,i){var x=M+i*(kw3+8);RR(x,y,kw3,52,20,C.w);F('normal',8,C.mut);T(un(k[0],kw3-28),x+14,y+13);F('bold',12,C.ink);T(k[1],x+14,y+28)})}
 /* ---------- ce qui est compris (client) / vos chiffres puis ligne par ligne (artisan) ---------- */
 if(!art){var parP=D.travaux.length<=10?10:8,cw2=(CW-8)/2;for(var s=0;s<D.travaux.length;s+=parP){page();var y0=titre('Ce qui est','compris',M+56,s?'':'Chaque travail, avec ce qui sera fourni et posé.'),R=D.travaux.slice(s,s+parP),rows=Math.ceil(R.length/2)||1,ch=Math.min(190,(H-M-30-y0-(rows-1)*8)/Math.max(rows,2));
   R.forEach(function(g,i){var x=M+(i%2)*(cw2+8),yy=y0+Math.floor(i/2)*(ch+8);RR(x,yy,cw2,ch,20,C.w);doc.setFillColor(C.bg);doc.circle(x+24,yy+24,10,'F');F('bold',8,C.ink);var no=String(s+i+1);T(no.length<2?'0'+no:no,x+24,yy+20.5,{a:'center'});
    var dense=rows>4;F('bold',10.5,C.ink);var tl=coupe(g.t,cw2-(dense?150:60),2);tl.forEach(function(l,k){T(l,x+42,yy+17+k*13)});var ly=yy+17+tl.length*13+3;
    if(g.mes){F('bold',8,C.lai);T(q(Math.round(g.mes.v*10)/10)+' '+g.mes.u,x+42,ly);ly+=13}ly+=3;
    var Lg=g.L,mx=Math.max(1,Math.floor((yy+ch-(dense?12:42)-ly)/11.5)),vis=Lg.length>mx?Lg.slice(0,mx-1):Lg;
    vis.forEach(function(l){F('normal',8,'#55585F');T(un(l.lib,cw2-130),x+42,ly);F('normal',8,C.mut2);T(l.m2&&!/m²/.test(l.u)?q(l.m2)+' m²':q(l.q)+' '+l.u,x+cw2-16,ly,{a:'right'});ly+=11.5});
    if(vis.length<Lg.length){F('normal',8,C.mut2);T('et '+(Lg.length-vis.length)+' autre'+(Lg.length-vis.length>1?'s':''),x+42,ly)}
    if(dense)gros(g.v,x+cw2-16,yy+15,11,C.ink,C.mut2,'right',' HT');else gros(g.v,x+42,yy+ch-30,13,C.ink,C.mut2,null,' HT')})}}
 else{/* vos chiffres */page();var yv=titre('Vos','chiffres',M+56,'Ce que le client paie, ce que vous dépensez, ce qu\'il vous reste. Une estimation d\'après vos habitudes.'),A=D.artisanDetail,R2=A.reste;
  var lig=[['Prix HT',D.aj?(D.aj<0?'remise ':'supplément ')+q(Math.abs(D.aj))+' % compris':'',eur(D.ht)],['Achat des matériaux','','−'+eur(A.achats)]];
  if(R2.carb)lig.push(['Carburant',R2.cb?R2.cb.km+' km · '+PCVueDevis.jours(R2.jC):'','−'+eur(R2.carb)]);if(R2.peage)lig.push(['Péage','','−'+eur(R2.peage)]);if(R2.park)lig.push(['Parking','','−'+eur(R2.park)]);if(R2.repas)lig.push(['Repas',PCVueDevis.jours(R2.jN),'−'+eur(R2.repas)]);if(R2.autres)lig.push(['Autres frais','','−'+eur(R2.autres)]);if(R2.sal)lig.push(['Salariés',(R2.eq-1)+' × '+PCVueDevis.jours(R2.jC),'−'+eur(R2.sal)]);
  var lh=30,hh=lig.length*lh+70;RR(M,yv,CW,hh,24,C.w);lig.forEach(function(l,i){var yy=yv+10+i*lh;F('normal',10.5,C.i2);T(l[0],M+20,yy+8);if(l[1]){F('normal',8,C.mut);T(l[1],M+20+tw(l[0])*1.05+60,yy+10)}F('bold',10.5,C.ink);T(l[2],W-M-20,yy+8,{a:'right'});doc.setDrawColor(C.line);doc.setLineWidth(.8);doc.line(M+16,yy+lh,W-M-16,yy+lh)});
  var yr=yv+10+lig.length*lh+14;F('bold',12,C.ink);T('Il vous reste',M+20,yr);F('normal',8.5,C.mut);T('pour votre main-d\'œuvre et votre bénéfice · '+Math.round(R2.reste/(D.ht||1)*100)+' % du prix',M+20,yr+17);gros(R2.reste,W-M-20,yr-4,20,R2.reste<0?C.red:C.lai,C.mut2,'right');
  yv+=hh+12;var cp=[['Matériaux (achat)',eur(A.achats)],['Marge sur les matériaux',eur(A.marge)],['Main-d\'œuvre',eur(A.pose)],['Déplacement',eur(A.deplacement)],['Frais généraux',eur(A.frais_generaux)],['Total HT',eur(D.ht)],[D.tauxTva?D.tvaTxt:'Sans TVA (art. 293 B)',eur(D.tva)],[ttcN(D),eur(D.ttc)]];
  var ch2=cp.length*22+44;RR(M,yv,CW,ch2,24,C.w);F('bold',10.5,C.ink);T('Comment le prix est fait',M+20,yv+16);cp.forEach(function(c,i){var yy=yv+40+i*22,g=/^Total/.test(c[0]);F(g?'bold':'normal',9.5,g?C.ink:C.i2);T(c[0],M+20,yy);T(c[1],W-M-20,yy,{a:'right'})});
  /* 4/12 Cyril : matériel et main-d'œuvre séparés, et la pose « moins le reste » pour voir ce que rapporte une journée */
  yv+=ch2+12;var fv=0,pv=0;D.travaux.forEach(function(g){fv+=+g.fv||0;pv+=+g.pv||0});var cw=(CW-12)/2,jr=A.jours||0;
  var bloc=function(x,tt,L){var bh=26+L.length*21+20;if(yv+bh>H-M-20)return;RR(x,yv,cw,bh,20,C.w);F('bold',10.5,C.ink);T(tt,x+18,yv+14);
   L.forEach(function(l,i){var yy=yv+38+i*21;if(l[2]){RR(x+10,yy-5,cw-20,19,9.5,C.ink);F('bold',9.5,'#FFFFFF');T(l[0],x+18,yy);T(l[1],x+cw-18,yy,{a:'right'})}else{F('normal',9.5,C.i2);T(l[0],x+18,yy);F('bold',9.5,C.ink);T(l[1],x+cw-18,yy,{a:'right'})}})};
  bloc(M,'Matériel',[['Prix client',eur(fv)],['Acheté','−'+eur(A.achats)],['Reste sur le matériel',eur(fv-A.achats),1]]);
  bloc(M+cw+12,'Main-d\'œuvre',[['Pose',eur(pv)],['Temps',jr?'environ '+PCVueDevis.jours(jr)+(R2.eq>1?' ('+PCVueDevis.jours(R2.jC)+' à '+R2.eq+')':''):'–'],['Il vous reste par jour',jr?eur(R2.reste/jr):'–',1]]);
  /* par travail */
  page();var yt=titre('Par','travail',M+56,'Fourniture au prix d\'achat et au prix client, pose, total HT et jours estimés.');
  var cols=[['Travail',M+16,'left'],['Achat',M+268,'right'],['Fourniture',M+338,'right'],['Pose',M+400,'right'],['Total HT',M+470,'right'],['Jours',W-M-14,'right']];
  var th=26,tn=D.travaux.length+2;RR(M,yt,CW,th*tn+10,22,C.w);F('bold',8,C.mut);cols.forEach(function(c){T(c[0],c[1],yt+12,{a:c[2]})});
  D.travaux.forEach(function(g,i){var yy=yt+12+(i+1)*th;doc.setDrawColor(C.line);doc.line(M+12,yy-8,W-M-12,yy-8);F('bold',9,C.ink);T(un(g.t,200),cols[0][1],yy);F('normal',9,C.i2);T(g.fa?nb(g.fa):'–',cols[1][1],yy,{a:'right'});T(g.fv?nb(g.fv):'–',cols[2][1],yy,{a:'right'});T(g.pv?nb(g.pv):'–',cols[3][1],yy,{a:'right'});F('bold',9,C.ink);T(nb(g.v),cols[4][1],yy,{a:'right'});F('normal',9,C.mut);T(g.jours?q(g.jours):'–',cols[5][1],yy,{a:'right'})});
  var yz=yt+12+(D.travaux.length+1)*th,sm=function(k){return D.travaux.reduce(function(a,g){return a+(g[k]||0)},0)};doc.setDrawColor(C.ink);doc.line(M+12,yz-8,W-M-12,yz-8);F('bold',9,C.ink);T('Total'+(D.deplacement>0?' (+ déplacement '+eur(D.deplacement)+')':''),cols[0][1],yz);T(nb(sm('fa')),cols[1][1],yz,{a:'right'});T(nb(sm('fv')),cols[2][1],yz,{a:'right'});T(nb(sm('pv')),cols[3][1],yz,{a:'right'});T(nb(D.ht),cols[4][1],yz,{a:'right'});T(A.jours?q(A.jours):'–',cols[5][1],yz,{a:'right'});
  /* ligne par ligne */
  var yl=0,ligne=function(h){if(!yl||yl+h>H-M-30){page();yl=titre('Ligne','par ligne',M+56,yl?'':'Chaque produit et chaque pose : quantité, prix d\'achat unitaire, achat HT et prix client HT.')}};
  var c2=[['Qté',M+330],['PU achat',M+396],['Achat HT',M+458],['Client HT',W-M-12]];
  D.travaux.forEach(function(g){ligne(70);RR(M,yl,CW,24,12,C.ink);F('bold',9.5,'#FFFFFF');T(un(g.t,300),M+14,yl+7.5);T(eur(g.v),W-M-12,yl+7.5,{a:'right'});yl+=30;F('bold',7.5,C.mut);T('Produit ou pose',M+14,yl);c2.forEach(function(c){T(c[0],c[1],yl,{a:'right'})});yl+=14;
   g.L.forEach(function(l){F('normal',8.5,C.i2);var L=coupe(l.lib,260,3),h=L.length*11+(l.av?10:0)+7;ligne(h);L.forEach(function(t,k){T(t,M+14,yl+k*11)});if(l.av){F('bold',7.5,C.red);T('à vérifier',M+14,yl+L.length*11)}
    F('normal',8.5,C.i2);T(q(l.q)+' '+l.u,c2[0][1],yl,{a:'right'});T(l.pu?nb(l.pu):'–',c2[1][1],yl,{a:'right'});T(nb(l.achat),c2[2][1],yl,{a:'right'});F('bold',8.5,C.ink);T(nb(l.vente),c2[3][1],yl,{a:'right'});
    yl+=h;doc.setDrawColor('#DCDBD6');doc.setLineWidth(.5);doc.line(M+14,yl-4,W-M-12,yl-4)});yl+=10});
  /* à vérifier et hypothèses */
  if(A.av.length||A.hyp.length){page();var ya=titre('À vérifier','avant d\'envoyer',M+56,'Les points que Cliky n\'a pas pu confirmer, et ce qu\'il a supposé.');
   [['À vérifier',A.av,C.red],['Hypothèses de Cliky',A.hyp,C.lai]].forEach(function(b){if(!b[1].length)return;var L=[];b[1].forEach(function(t){coupe(String(t),CW-60).forEach(function(x,i){L.push([x,i===0])})});var hb=L.length*13+48;if(ya+hb>H-M-30)return;RR(M,ya,CW,hb,22,C.w);F('bold',10.5,C.ink);T(b[0],M+20,ya+16);
    L.forEach(function(x,i){if(x[1]){doc.setFillColor(b[2]);doc.circle(M+24,ya+42+i*13+3.5,2.5,'F')}F('normal',9,C.i2);T(x[0],M+34,ya+38+i*13)});ya+=hb+10})}}
 /* ---------- les plans ---------- */
 var carte=function(im,x,y,w,h,no,cap){RR(x,y,w,h,20,C.w);doc.setFillColor(C.ink);doc.circle(x+20,y+19,8,'F');F('bold',7,'#FFFFFF');T(no,x+20,y+16,{a:'center'});F('bold',9.5,C.ink);T(un(im.t,w-120),x+33,y+13.5);
  if(im.s){F('normal',7.5,C.mut);var sw=tw(im.s)+14;if(sw<w*.45){RR(x+w-12-sw,y+10,sw,17,8.5,C.bg);T(im.s,x+w-12-sw/2,y+14.5,{a:'center'})}}pose(im,x+10,y+36,w-20,h-46)};
 var v3=img('3d')[0],vt=img('toit')[0],vs=img('sol');
 if(v3||vt||vs.length){page();var yp=titre(vt?'Le toit':'Votre maison',vt?'et le sol':'vue du dessus',M+56,'Dessinés à partir du plan, avec ce qui sera fait.'),nb2=0,hb=H-M-30-yp,b2=[vt].concat(vs).filter(Boolean),deux=b2.slice(0,2);
  if(v3){carte(v3,M,yp,CW,deux.length?hb*.55:hb,String(++nb2));yp+=hb*.55+8}
  var hb2=H-M-30-yp,wb=deux.length>1?(CW-8)/2:CW;deux.forEach(function(v,i){carte(v,M+i*(wb+8),yp,wb,hb2,String(++nb2))});vs=vs.filter(function(v){return deux.indexOf(v)<0})}
 var reste=vs.concat(img('mur'),art?img('elec'):[],img('plaf'));
 for(var r0=0;r0<reste.length;r0+=6){page();var yq=titre(r0?'Les plans':'Murs, électricité',r0?'(suite)':'et plafond',M+56,r0?'':'Chaque mur vu de face avec les prises, interrupteurs et fenêtres à leur place'+(art?', puis ce qui passe dans les murs':'')+'. Cotes en cm.'),P6=reste.slice(r0,r0+6),cw3=(CW-8)/2,rh3=(H-M-30-yq-16)/3;
  P6.forEach(function(v,i){carte(v,M+(i%2)*(cw3+8),yq+Math.floor(i/2)*(rh3+8),cw3,rh3,String(r0+i+1+(v3||vt?0:0)))})}
 /* ---------- bon pour accord (client) ---------- */
 if(!art){page();var yb=titre('Bon','pour accord',M+56,'Pour accepter cette proposition, datez et signez ci-dessous.');RR(M,yb,CW,146,26,C.ink);F('normal',9,C.dk2);T('Montant à accepter',M+22,yb+22);gros(D.ttc,M+22,yb+44,40,'#FFFFFF',C.dk3,null,D.tauxTva?' TTC':'');F('normal',9.5,C.dk2);T((D.tauxTva?eur(D.ht)+' HT · ':'')+tvaL(D),M+22,yb+104);
  yb+=158;var c2w=(CW-8)/2,inf=[['Proposition du',dt],['Votre contact',[D.artisan.prenom,D.artisan.nom].filter(Boolean).join(' ')||D.entreprise]];if(D.artisan.tel||D.artisan.email)inf[1][1]+=' · '+(D.artisan.tel||D.artisan.email);
  inf.forEach(function(x,i){var xx=M+i*(c2w+8);RR(xx,yb,c2w,52,20,C.w);F('normal',8,C.mut);T(x[0],xx+16,yb+13);F('bold',10,C.ink);T(un(x[1],c2w-32),xx+16,yb+28)});
  yb+=62;var sh=H-M-30-yb;[['L\'entreprise',D.entreprise,'Date et signature'],['Le client',cn,'« Bon pour accord », date et signature']].forEach(function(x,i){var xx=M+i*(c2w+8);RR(xx,yb,c2w,sh,20,C.w);F('bold',11,C.ink);T(x[0],xx+16,yb+18);F('normal',8.5,C.mut);T(un(x[1],c2w-32),xx+16,yb+34);
   doc.setDrawColor('#CFCDC8');doc.setLineDashPattern([2,2],0);doc.line(xx+16,yb+sh-36,xx+c2w-16,yb+sh-36);doc.setLineDashPattern([],0);F('normal',7.5,C.mut2);T(x[2],xx+16,yb+sh-28)})}
 /* ---------- en-têtes et pieds ---------- */
 var N=doc.getNumberOfPages();for(var p=2;p<=N;p++){doc.setPage(p);pill();F('normal',9,C.mut);T(cn+' · '+p+' / '+N,W-M,M+8,{a:'right'})}
 for(p=1;p<=N;p++){doc.setPage(p);F('normal',7,C.mut2);T(un(pied+(art?' · document interne, ne pas envoyer au client':''),CW-60),M,H-22);T('proclik',W-M,H-22,{a:'right'})}
 doc.setProperties({title:(art?'Détail complet · ':'Proposition · ')+cn,author:D.entreprise,creator:'ProClik'});
 return doc};
})();
