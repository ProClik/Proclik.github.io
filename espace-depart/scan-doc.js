/* 8/12 (Cyril : « on arrive à faire comme des applis qui scannent vraiment le document, pour qu'il soit plus joli dans l'Espace ? »)
   Scan propre d'une photo de document, sur l'appareil, sans internet et sans bibliothèque :
   1) trouve la feuille (zone claire la plus grande, ses 4 coins),
   2) la redresse (perspective) et coupe le fond,
   3) la remet droite si elle a été prise de côté,
   4) blanchit le papier (ombres et lumière jaune retirées) et rend le texte net, en gardant les couleurs (logos, tampons).
   Règle Cyril : si la feuille n'est pas trouvée (ou en cas de souci), la photo est gardée telle quelle, rien n'est perdu.
   PCSCAN.nettoyer(fichier ou image, {max}) -> Promise {ok, data (JPEG), w, h, coins, pourquoi} ; ok=false = garder la photo normale.
   Une seule photo à la fois, image réduite à 2400 px avant tout calcul (l'iPhone ferme la page si on ouvre trop grand). */
(function(){
'use strict';
var SRC_MAX=2400,PETIT=360;

function charger(f){return new Promise(function(ok,ko){
 if(f&&f.tagName==='IMG'&&f.complete)return ok({im:f,fin:function(){}});
 var u=URL.createObjectURL(f),im=new Image();
 im.onload=function(){ok({im:im,fin:function(){URL.revokeObjectURL(u);im.onload=im.onerror=null;im.removeAttribute('src')}})};
 im.onerror=function(){URL.revokeObjectURL(u);ko(new Error('Photo illisible'))};im.src=u})}

function canvas(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}

/* ---------- 1. trouver la feuille ---------- */
function otsu(v){var h=new Array(256).fill(0),n=v.length,i;for(i=0;i<n;i++)h[v[i]]++;
 var s=0;for(i=0;i<256;i++)s+=i*h[i];var sB=0,wB=0,best=0,t=128;
 for(i=0;i<256;i++){wB+=h[i];if(!wB)continue;var wF=n-wB;if(!wF)break;sB+=i*h[i];var mB=sB/wB,mF=(s-sB)/wF,b=wB*wF*(mB-mF)*(mB-mF);if(b>best){best=b;t=i}}return t}

function flou(a,w,h,r){/* flou boîte séparable, rayon r */var b=new Float32Array(w*h),o=new Float32Array(w*h),x,y,s,k=2*r+1;
 for(y=0;y<h;y++){s=0;for(x=-r;x<=r;x++)s+=a[y*w+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){b[y*w+x]=s/k;s+=a[y*w+Math.min(w-1,x+r+1)]-a[y*w+Math.max(0,x-r)]}}
 for(x=0;x<w;x++){s=0;for(y=-r;y<=r;y++)s+=b[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){o[y*w+x]=s/k;s+=b[Math.min(h-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x]}}
 return o}

function enveloppe(P){/* enveloppe convexe (chaîne monotone) */P.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
 var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])},L=[],U=[],i;
 for(i=0;i<P.length;i++){while(L.length>=2&&cr(L[L.length-2],L[L.length-1],P[i])<=0)L.pop();L.push(P[i])}
 for(i=P.length-1;i>=0;i--){while(U.length>=2&&cr(U[U.length-2],U[U.length-1],P[i])<=0)U.pop();U.push(P[i])}
 U.pop();L.pop();return L.concat(U)}

function aire(Q){var s=0;for(var i=0;i<Q.length;i++){var a=Q[i],b=Q[(i+1)%Q.length];s+=a[0]*b[1]-b[0]*a[1]}return Math.abs(s)/2}

function quad(H){/* 4 points de l'enveloppe qui couvrent la plus grande aire (départ : les extrêmes, puis on améliore coin par coin) */
 var ext=function(f){var m=-1e9,p=H[0];H.forEach(function(q){var v=f(q);if(v>m){m=v;p=q}});return p};
 var Q=[ext(function(p){return -p[0]-p[1]}),ext(function(p){return p[0]-p[1]}),ext(function(p){return p[0]+p[1]}),ext(function(p){return -p[0]+p[1]})];
 for(var it=0;it<4;it++)for(var k=0;k<4;k++){var best=aire(Q),bp=Q[k];H.forEach(function(p){var R=Q.slice();R[k]=p;var a=aire(R);if(a>best){best=a;bp=p}});Q[k]=bp}
 return Q}

function ordonner(Q){/* haut-gauche, haut-droite, bas-droite, bas-gauche */var cx=0,cy=0;Q.forEach(function(p){cx+=p[0]/4;cy+=p[1]/4});
 Q=Q.slice().sort(function(a,b){return Math.atan2(a[1]-cy,a[0]-cx)-Math.atan2(b[1]-cy,b[0]-cx)});
 var i0=0,m=1e18;Q.forEach(function(p,i){var v=p[0]+p[1];if(v<m){m=v;i0=i}});return [0,1,2,3].map(function(k){return Q[(i0+k)%4]})}

function angleOk(Q){for(var i=0;i<4;i++){var a=Q[(i+3)%4],b=Q[i],c=Q[(i+1)%4],u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]];
 var cs=(u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])||1);if(Math.abs(cs)>0.6)return false}return true}

/* gradient (Sobel) de l'image réduite */
function gradient(v,w,h){var G=new Float32Array(w*h),A=new Float32Array(w*h);
 for(var y=1;y<h-1;y++)for(var x=1;x<w-1;x++){var i=y*w+x,
  gx=-v[i-w-1]-2*v[i-1]-v[i+w-1]+v[i-w+1]+2*v[i+1]+v[i+w+1],gy=-v[i-w-1]-2*v[i-w]-v[i-w+1]+v[i+w-1]+2*v[i+w]+v[i+w+1];G[i]=Math.hypot(gx,gy);A[i]=Math.atan2(gy,gx)}
 return {G:G,A:A}}
function inter(l1,l2){/* droites (rho, theta) */var c1=Math.cos(l1[1]),s1=Math.sin(l1[1]),c2=Math.cos(l2[1]),s2=Math.sin(l2[1]),d=c1*s2-s1*c2;if(Math.abs(d)<1e-6)return null;
 return [(l1[0]*s2-l2[0]*s1)/d,(c1*l2[0]-c2*l1[0])/d]}
/* part de chaque côté du quadrilatère posée sur un vrai bord (ou sur le bord de la photo si la feuille est coupée) */
function appui(Q,gr,w,h,seuil){var mins=1,tot=0;
 for(var k=0;k<4;k++){var a=Q[k],b=Q[(k+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,N=Math.max(12,Math.round(L/3)),ok=0;
  var bordPhoto=(Math.max(a[0],b[0])<3)||(Math.min(a[0],b[0])>w-4)||(Math.max(a[1],b[1])<3)||(Math.min(a[1],b[1])>h-4);
  for(var j=0;j<N;j++){var t=(j+.5)/N,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,hit=0;
   for(var o=-2;o<=2&&!hit;o++){var X=Math.round(x+nx*o),Y=Math.round(y+ny*o);if(X<1||Y<1||X>=w-1||Y>=h-1)continue;var i=Y*w+X;
    if(gr.G[i]>seuil&&Math.abs(Math.cos(gr.A[i])*nx+Math.sin(gr.A[i])*ny)>0.85)hit=1}
   if(hit)ok++}
  var f=bordPhoto?0.9:ok/N;tot+=f;if(f<mins)mins=f}
 return {min:mins,moy:tot/4}}
function dedans(Q,w,h){var m=0.04;return Q.every(function(p){return p[0]>-w*m&&p[1]>-h*m&&p[0]<w*(1+m)&&p[1]<h*(1+m)})}
function serrer(Q,w,h){return Q.map(function(p){return [Math.min(w,Math.max(0,p[0])),Math.min(h,Math.max(0,p[1]))]})}

/* 10/12 Cyril (« le scan cadre mal, qu'il prenne vraiment toute la page, parfaitement ») : un BL avec une bande noire en haut et en bas
   (en-tête et pied de page foncés) sur un fond sombre : le haut ou le bas de la feuille était pris trop loin (fond gardé) ou trop court.
   Les bords gauche et droit de la feuille, eux, se voient bien : on les suit dans les deux sens tant qu'il y a un vrai bord,
   et la feuille s'arrête là où ils s'arrêtent tous les deux (ou au bord de la photo si la feuille dépasse). Même chose dans l'autre sens. */
function suivre(a,b,gr,w,h,seuil){/* bord a→b prolongé : où il commence et finit vraiment (t : 0 = a, 1 = b) */
 var L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<20)return null;var nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,st=1/L,gap=Math.max(6,Math.round(L*0.035));
 function hit(t){var x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(x<1||y<1||x>w-2||y>h-2)return -1;
  for(var o=-2;o<=2;o++){var X=Math.round(x+nx*o),Y=Math.round(y+ny*o);if(X<1||Y<1||X>=w-1||Y>=h-1)continue;var i=Y*w+X;
   if(gr.G[i]>seuil&&Math.abs(Math.cos(gr.A[i])*nx+Math.sin(gr.A[i])*ny)>0.85)return 1}return 0}
 var n=0,ok=0,t;for(t=0.3;t<=0.7;t+=st){n++;if(hit(t)===1)ok++}if(!n||ok<n*0.5)return null;
 function fin(dir){var der=0.5,bord=false;for(t=0.5;Math.abs(t-0.5)<=0.9;t+=dir*st){var v=hit(t);if(v<0){bord=true;der=t-dir*st;break}if(v===1)der=t;else if(Math.abs(t-der)*L>gap)break}return {t:der,bord:bord}}
 /* part de vrai bord entre deux positions (pour un prolongement : un bord de feuille est continu, un pli du fond ne l'est pas) */
 function part(t0,t1){var a0=Math.min(t0,t1),a1=Math.max(t0,t1),m=0,k=0;for(var u=a0;u<=a1;u+=st){var v=hit(u);if(v<0)continue;m++;if(v===1)k++}return m?k/m:1}
 return {d:fin(-1),f:fin(1),part:part}}
function bords(Q,gr,w,h,seuil){var R=Q.map(function(p){return p.slice()}),pt=function(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
 /* paire 1 : gauche (0→3) et droite (1→2) règlent le haut et le bas ; paire 2 : haut (0→1) et bas (3→2) règlent la gauche et la droite */
 [[0,3,1,2],[0,1,3,2]].forEach(function(P){var a1=R[P[0]],b1=R[P[1]],a2=R[P[2]],b2=R[P[3]],s1=suivre(a1,b1,gr,w,h,seuil),s2=suivre(a2,b2,gr,w,h,seuil);if(!s1||!s2)return;
  [['d',P[0],P[2]],['f',P[1],P[3]]].forEach(function(z){var e1=s1[z[0]],e2=s2[z[0]],n1=pt(a1,b1,e1.t),n2=pt(a2,b2,e2.t);
   var L1=Math.hypot(b1[0]-a1[0],b1[1]-a1[1]),L2=Math.hypot(b2[0]-a2[0],b2[1]-a2[1]),o1=z[0]==='d'?0:1;
   /* les deux bords doivent s'arrêter à peu près au même endroit (sinon : un objet devant, on garde le côté trouvé avant) */
   if(e1.bord!==e2.bord||(!e1.bord&&Math.abs((e1.t-o1)*L1-(e2.t-o1)*L2)>Math.max(3,0.012*Math.hypot(a2[0]-a1[0],a2[1]-a1[1]))))return;
   if(Math.abs(e1.t-o1)*L1<3&&Math.abs(e2.t-o1)*L2<3)return;
   /* prolonger au-delà de l'ancien côté : seulement si les deux bords continuent vraiment jusque-là */
   if(((o1===0&&e1.t<0)||(o1===1&&e1.t>1))&&s1.part(o1,e1.t)<0.6)return;
   if(((o1===0&&e2.t<0)||(o1===1&&e2.t>1))&&s2.part(o1,e2.t)<0.6)return;
   var C=R.slice();C[z[1]]=n1;C[z[2]]=n2;if(!angleOk(C)||aire(C)<aire(Q)*0.55)return;
   /* le nouveau côté doit être un vrai bord (ou le bord de la photo) */
   var bordPhoto=e1.bord&&e2.bord;if(!bordPhoto){var s=appui([n1,n2,n2,n1],gr,w,h,seuil);if(s.moy<0.3)return;
    var L3=Math.hypot(n2[0]-n1[0],n2[1]-n1[1]),nx=-(n2[1]-n1[1])/L3,ny=(n2[0]-n1[0])/L3,N=Math.max(12,Math.round(L3/3)),ok=0;
    for(var j=0;j<N;j++){var tt=(j+.5)/N,x=n1[0]+(n2[0]-n1[0])*tt,y=n1[1]+(n2[1]-n1[1])*tt,hh=0;for(var o=-2;o<=2&&!hh;o++){var X=Math.round(x+nx*o),Y=Math.round(y+ny*o);if(X<1||Y<1||X>=w-1||Y>=h-1)continue;var i=Y*w+X;if(gr.G[i]>seuil&&Math.abs(Math.cos(gr.A[i])*nx+Math.sin(gr.A[i])*ny)>0.85)hh=1}if(hh)ok++}
    if(ok<N*0.5)return}
   R[z[1]]=n1;R[z[2]]=n2})});
 return serrer(R,w,h)}
function trouver(im){var W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,k=PETIT/Math.max(W,H),w=Math.max(8,Math.round(W*k)),h=Math.max(8,Math.round(H*k));
 var c=canvas(w,h),g=c.getContext('2d');g.drawImage(im,0,0,w,h);var d=g.getImageData(0,0,w,h).data,n=w*h,v=new Float32Array(n),lum=new Float32Array(n),i;c.width=c.height=0;
 for(i=0;i<n;i++){var r=d[4*i],gg=d[4*i+1],b=d[4*i+2],mx=Math.max(r,gg,b),mn=Math.min(r,gg,b);lum[i]=0.299*r+0.587*gg+0.114*b;v[i]=Math.max(0,Math.min(255,lum[i]-(mx-mn)*0.6))}
 var C=[];
 /* A) la plus grande zone claire (papier clair sur fond plus sombre) */
 (function(){var f=flou(v,w,h,Math.max(2,Math.round(PETIT/90))),u8=new Uint8Array(n);for(i=0;i<n;i++)u8[i]=f[i];
  var t=otsu(u8),m=new Uint8Array(n);for(i=0;i<n;i++)m[i]=u8[i]>t?1:0;
  var lab=new Int32Array(n),best=0,bestN=0,id=0,pile=new Int32Array(n);
  for(i=0;i<n;i++){if(!m[i]||lab[i])continue;id++;var sp=0,cnt=0;pile[sp++]=i;lab[i]=id;
   while(sp){var p=pile[--sp];cnt++;var x=p%w,y=(p/w)|0;
    if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;pile[sp++]=p-1}if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;pile[sp++]=p+1}
    if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;pile[sp++]=p-w}if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;pile[sp++]=p+w}}
   if(cnt>bestN){bestN=cnt;best=id}}
  if(!best||bestN<n*0.12)return;
  var P=[];for(var y=0;y<h;y++){var x0=-1,x1=-1;for(var x=0;x<w;x++)if(lab[y*w+x]===best){if(x0<0)x0=x;x1=x}if(x0>=0){P.push([x0,y]);P.push([x1+1,y+1])}}
  var Hh=enveloppe(P);if(Hh.length<4)return;var Q=ordonner(quad(Hh));if(aire(Q)>=aire(Hh)*0.88&&bestN>=aire(Q)*0.8)C.push(Q)})();
 /* B) les grands traits droits de la photo (bords de la feuille), 2 + 2 */
 var lf=flou(lum,w,h,1),gr=gradient(lf,w,h),gs=[];for(i=0;i<n;i+=3)gs.push(gr.G[i]);gs.sort(function(a,b){return a-b});
 var seuil=Math.max(40,gs[Math.floor(gs.length*0.90)]);
 (function(){var NT=180,diag=Math.ceil(Math.hypot(w,h)),NR=2*diag+1,acc=new Float32Array(NT*NR),cs=[],sn=[],t;
  for(t=0;t<NT;t++){cs.push(Math.cos(t*Math.PI/NT));sn.push(Math.sin(t*Math.PI/NT))}
  for(var y=2;y<h-2;y++)for(var x=2;x<w-2;x++){i=y*w+x;if(gr.G[i]<seuil*0.4)continue;var a=gr.A[i];if(a<0)a+=Math.PI;var t0=Math.round(a/Math.PI*NT);
   for(var dt=-6;dt<=6;dt++){t=(t0+dt+NT)%NT;var rho=Math.round(x*cs[t]+y*sn[t])+diag;acc[t*NR+rho]+=1}}
  /* 14 traits les plus forts, pas deux fois le même */
  var Ls=[];for(var it=0;it<22;it++){var bi=-1,bv=0;for(i=0;i<acc.length;i++)if(acc[i]>bv){bv=acc[i];bi=i}
   if(bi<0||bv<Math.min(w,h)*0.15)break;var tt=(bi/NR)|0,rr=bi%NR;Ls.push([rr-diag,tt*Math.PI/NT,bv]);
   for(var u=-10;u<=10;u++)for(var q=-Math.round(diag*0.04)-2;q<=Math.round(diag*0.04)+2;q++){var T=tt+u,R=rr+q;if(T<0){T+=NT;R=NR-1-R}if(T>=NT){T-=NT;R=NR-1-R}if(R>=0&&R<NR)acc[T*NR+R]=0}}
  var dang=function(a,b){var x=Math.abs(a-b)%Math.PI;return Math.min(x,Math.PI-x)},P2=[];
  for(var a1=0;a1<Ls.length;a1++)for(var a2=a1+1;a2<Ls.length;a2++)if(dang(Ls[a1][1],Ls[a2][1])<0.35)P2.push([Ls[a1],Ls[a2]]);
  for(var p1=0;p1<P2.length;p1++)for(var p2=p1+1;p2<P2.length;p2++){var A1=P2[p1],B1=P2[p2];if(dang(A1[0][1],B1[0][1])<1.0)continue;
   var X=[inter(A1[0],B1[0]),inter(A1[0],B1[1]),inter(A1[1],B1[1]),inter(A1[1],B1[0])];if(X.some(function(z){return !z}))continue;
   var Q=ordonner(X);if(!dedans(Q,w,h))continue;C.push(serrer(Q,w,h))}})();
 /* C) la feuille remplit toute la photo */
 C.push([[0,0],[w,0],[w,h],[0,h]]);
 /* comme les applis de scan : la plus grande feuille bien bordée sur ses 4 côtés ; sinon la mieux bordée ; sinon toute la photo */
 var best=null,bs=-1,V=[];
 C.forEach(function(Q,ix){var a=aire(Q);if(a<n*0.18||!angleOk(Q))return;var s=appui(Q,gr,w,h,seuil*0.45),plein=ix===C.length-1;
  if(plein)return;if(s.min>=0.7&&s.moy>=0.85)V.push([Q,a,s.min+s.moy]);
  if(s.min<0.45)return;var sc=s.moy*0.7+s.min*0.3+0.35*a/n;if(sc>bs){bs=sc;best=Q}});
 if(V.length){var am=Math.max.apply(null,V.map(function(x){return x[1]})),vb=-1;V.forEach(function(x){if(x[1]>=am*0.95&&x[2]>vb){vb=x[2];best=x[0]}})}
 var plein=!best;best=best||C[C.length-1];
 /* pas de bords trouvés : on ne « scanne » toute la photo que si c'est bien une feuille vue de près (surtout du papier clair) */
 if(plein){var pap=0;for(i=0;i<n;i++){var j4=4*i,mx2=Math.max(d[j4],d[j4+1],d[j4+2]),mn2=Math.min(d[j4],d[j4+1],d[j4+2]);if(lum[i]>140&&mx2-mn2<45)pap++}
  if(pap<n*0.55)return {ok:false,pourquoi:'feuille pas trouvée'}}
 if(!best)return {ok:false,pourquoi:'feuille pas trouvée'};
 if(!plein){try{best=bords(best,gr,w,h,seuil*0.45)}catch(_){}}
 return {ok:true,plein:plein,coins:best.map(function(p){return [p[0]/k,p[1]/k]}),W:W,H:H}}

/* ---------- 2. redresser ---------- */
function resoudre(A,b){/* Gauss 8x8 */var n=8,i,j,k;for(i=0;i<n;i++){A[i].push(b[i])}
 for(i=0;i<n;i++){var p=i;for(j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;var t=A[i];A[i]=A[p];A[p]=t;
  for(j=i+1;j<n;j++){var f=A[j][i]/A[i][i];for(k=i;k<=n;k++)A[j][k]-=f*A[i][k]}}
 var x=new Array(n);for(i=n-1;i>=0;i--){var s=A[i][n];for(j=i+1;j<n;j++)s-=A[i][j]*x[j];x[i]=s/A[i][i]}return x}
function homographie(D,S){/* matrice qui envoie les points D (sortie) sur S (photo) */var A=[],b=[];
 for(var i=0;i<4;i++){var x=D[i][0],y=D[i][1],u=S[i][0],v=S[i][1];A.push([x,y,1,0,0,0,-x*u,-y*u]);b.push(u);A.push([0,0,0,x,y,1,-x*v,-y*v]);b.push(v)}
 var h=resoudre(A,b);h.push(1);return h}
function dist(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1])}

function redresser(im,Q,W,H,max){var s=Math.min(1,SRC_MAX/Math.max(W,H)),sw=Math.round(W*s),sh=Math.round(H*s);
 var cs=canvas(sw,sh),gs=cs.getContext('2d');gs.drawImage(im,0,0,sw,sh);var S=gs.getImageData(0,0,sw,sh).data;cs.width=cs.height=0;
 var q=Q.map(function(p){return [p[0]*s,p[1]*s]});
 var ow=Math.max(dist(q[0],q[1]),dist(q[3],q[2])),oh=Math.max(dist(q[0],q[3]),dist(q[1],q[2])),k=Math.min(1,max/Math.max(ow,oh));ow=Math.round(ow*k);oh=Math.round(oh*k);
 var M=homographie([[0,0],[ow,0],[ow,oh],[0,oh]],q),co=canvas(ow,oh),go=co.getContext('2d'),O=go.createImageData(ow,oh),o=O.data;
 for(var y=0;y<oh;y++){var yy=y+.5;for(var x=0;x<ow;x++){var xx=x+.5,z=M[6]*xx+M[7]*yy+1,u=(M[0]*xx+M[1]*yy+M[2])/z-.5,v=(M[3]*xx+M[4]*yy+M[5])/z-.5;
  if(u<0)u=0;if(v<0)v=0;if(u>sw-1.001)u=sw-1.001;if(v>sh-1.001)v=sh-1.001;
  var x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,i00=(y0*sw+x0)*4,i10=i00+4,i01=i00+sw*4,i11=i01+4,j=(y*ow+x)*4;
  for(var c=0;c<3;c++)o[j+c]=(S[i00+c]*(1-fx)+S[i10+c]*fx)*(1-fy)+(S[i01+c]*(1-fx)+S[i11+c]*fx)*fy;o[j+3]=255}}
 return {w:ow,h:oh,d:O,c:co,g:go}}

/* ---------- 3. tourner (bouton « Tourner » : sans lire le texte, l'appareil ne sait pas toujours dans quel sens est la feuille) ---------- */
function tourner(src,deg,q){/* image (data:) tournée d'un quart de tour (90 = sens des aiguilles) -> Promise data: */
 return new Promise(function(ok){var im=new Image();im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,c=canvas(h,w),g=c.getContext('2d');
  g.translate(h/2,w/2);g.rotate((deg||90)*Math.PI/180);g.drawImage(im,-w/2,-h/2);var d='';try{d=c.toDataURL('image/jpeg',q||0.72)}catch(e){}c.width=c.height=0;im.onload=null;ok(d.length>100?d:src)};
  im.onerror=function(){ok(src)};im.src=src})}

/* ---------- 4. papier blanc, texte net ---------- */
function blanchir(R){var w=R.w,h=R.h,d=R.d.data,n=w*h,i,c;
 /* 10/12 Cyril (« quand il y a de la couleur, qu'il la garde bien ») : avant, la lumière du papier était cherchée couleur par couleur
    dans chaque petit bloc ; dans un logo jaune, le bleu le plus clair restait faible et était poussé vers le blanc → couleurs délavées.
    Maintenant : UNE lumière (ombres, lampe) cherchée sur la clarté, et la teinte du papier (lumière jaune) corrigée pour toute la feuille.
    Les couleurs gardent leur teinte : seul le papier devient blanc. */
 var B=Math.max(8,Math.round(Math.max(w,h)/72)),bw=Math.ceil(w/B),bh=Math.ceil(h/B),F=[],PC=[0,0,0],nP=0;
 var bl=new Float32Array(bw*bh);
 for(var by=0;by<bh;by++)for(var bx=0;bx<bw;bx++){var hs=new Uint16Array(64),cnt=0,sr=0,sg=0,sb=0,ns=0;
  for(var y=by*B;y<Math.min(h,by*B+B);y+=2)for(var x=bx*B;x<Math.min(w,bx*B+B);x+=2){var q4=(y*w+x)*4,lu=0.299*d[q4]+0.587*d[q4+1]+0.114*d[q4+2];hs[lu>>2]++;cnt++}
  var lim=cnt*0.1,acc=0,v=63;for(;v>0;v--){acc+=hs[v];if(acc>=lim)break}bl[by*bw+bx]=v*4+2;
  /* teinte du papier : moyenne des points les plus clairs et peu colorés du bloc */
  for(y=by*B;y<Math.min(h,by*B+B);y+=2)for(x=bx*B;x<Math.min(w,bx*B+B);x+=2){q4=(y*w+x)*4;lu=0.299*d[q4]+0.587*d[q4+1]+0.114*d[q4+2];
   if(lu>=v*4-6&&Math.max(d[q4],d[q4+1],d[q4+2])-Math.min(d[q4],d[q4+1],d[q4+2])<60){sr+=d[q4];sg+=d[q4+1];sb+=d[q4+2];ns++}}
  if(ns&&v*4>120){PC[0]+=sr/ns/(v*4+2);PC[1]+=sg/ns/(v*4+2);PC[2]+=sb/ns/(v*4+2);nP++}}
 if(nP){PC=PC.map(function(x){return x/nP})}else PC=[1,1,1];
 var bm=new Float32Array(bw*bh);for(by=0;by<bh;by++)for(bx=0;bx<bw;bx++){var V9=[];for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){var X=bx+dx,Y=by+dy;if(X>=0&&Y>=0&&X<bw&&Y<bh)V9.push(bl[Y*bw+X])}V9.sort(function(a,b){return a-b});bm[by*bw+bx]=Math.max(bl[by*bw+bx],V9[Math.floor(V9.length/2)])}
 var tri=Array.prototype.slice.call(bm).sort(function(a,b){return a-b}),papier=tri[Math.floor(tri.length*0.75)]||230;
 /* une zone imprimée foncée (bandeau noir d'un bon, aplat de couleur) n'est pas une ombre : une ombre assombrit rarement de plus de moitié.
    Très foncé = encre : rien n'est éclairci (le noir reste noir, la couleur reste la couleur) ; entre les deux, on passe en douceur. */
 for(i=0;i<bm.length;i++){var r=bm[i]/papier,om=Math.max(bm[i],papier/1.7);if(r<0.45)bm[i]=papier;else if(r<0.6){var fz=(r-0.45)/0.15;bm[i]=papier*(1-fz)+om*fz}else bm[i]=om}
 var bf=flou(bm,bw,bh,1);
 for(c=0;c<3;c++){var fc=new Float32Array(bf.length),k=Math.max(0.6,Math.min(1.4,PC[c]));for(i=0;i<bf.length;i++)fc[i]=bf[i]*k;F.push(fc)}
 var L=new Float32Array(n);
 for(var y2=0;y2<h;y2++){var fy=Math.min(bh-1.001,Math.max(0,y2/B-.5)),y0=fy|0,ty=fy-y0;
  for(var x2=0;x2<w;x2++){var fx=Math.min(bw-1.001,Math.max(0,x2/B-.5)),x0=fx|0,tx=fx-x0,k0=y0*bw+x0;i=(y2*w+x2)*4;
   for(c=0;c<3;c++){var f=F[c],bg=(f[k0]*(1-tx)+f[k0+1]*tx)*(1-ty)+(f[k0+bw]*(1-tx)+f[k0+bw+1]*tx)*ty;if(bg<40)bg=40;
    /* niveaux : papier blanc franc, encre plus foncée */
    var val=(d[i+c]*255/bg-28)/(236-28);val=val<0?0:val>1?1:val;d[i+c]=Math.pow(val,1.35)*255}
   L[y2*w+x2]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]}}
 /* netteté légère (masque flou) + presque blanc = blanc */
 var Lf=flou(L,w,h,2);
 for(i=0;i<n;i++){var j=i*4,dl=(L[i]-Lf[i])*0.9;if((L[i]>232||(L[i]>196&&Lf[i]>222))&&Math.max(d[j],d[j+1],d[j+2])-Math.min(d[j],d[j+1],d[j+2])<40){d[j]=d[j+1]=d[j+2]=255;continue}
  for(var c2=0;c2<3;c2++){var t=d[j+c2]+dl;d[j+c2]=t<0?0:t>255?255:t}}
 R.g.putImageData(R.d,0,0);return R}

/* opt.max / opt.q : taille et qualité du scan ; opt.orig = {max,q} : rend aussi la photo d'origine réduite (gardée avec le scan,
   ou gardée seule si le scan n'a pas marché), à partir de la même image ouverte une seule fois. */
function reduite(im,W,H,m,q){var k=Math.min(1,m/Math.max(W,H)),c=canvas(Math.round(W*k),Math.round(H*k)),d='';
 try{c.getContext('2d').drawImage(im,0,0,c.width,c.height);d=c.toDataURL('image/jpeg',q)}catch(e){d=''}c.width=c.height=0;return d.length>100?d:''}
function nettoyer(f,opt){opt=opt||{};var max=opt.max||1600,q=opt.q||0.72,O=opt.orig;
 return charger(f).then(function(x){var fin=x.fin,W=x.im.naturalWidth||x.im.width,H=x.im.naturalHeight||x.im.height,orig='';try{
  var t=trouver(x.im);
  if(O)orig=reduite(x.im,W,H,t.ok?(O.avec||O.max):O.max,t.ok?(O.qa||O.q):O.q);
  if(!t.ok){fin();return {ok:false,orig:orig,pourquoi:t.pourquoi}}
  var cx=0,cy=0;t.coins.forEach(function(p){cx+=p[0]/4;cy+=p[1]/4});var Qi=t.plein?t.coins:t.coins.map(function(p){return [p[0]+(cx-p[0])*0.008,p[1]+(cy-p[1])*0.008]});
  var R=redresser(x.im,Qi,t.W,t.H,max);fin();
  blanchir(R);var data=R.c.toDataURL('image/jpeg',q),out={ok:data.length>100,data:data,orig:orig,w:R.w,h:R.h,coins:t.coins,plein:!!t.plein,pourquoi:''};
  R.c.width=R.c.height=0;if(!out.ok)out.pourquoi='image vide';return out}
  catch(e){if(O&&!orig)orig=reduite(x.im,W,H,O.max,O.q);fin();return {ok:false,orig:orig,pourquoi:String(e&&e.message||e)}}},function(e){return {ok:false,orig:'',pourquoi:String(e&&e.message||e)}})}

window.PCSCAN={nettoyer:nettoyer,tourner:tourner,_trouver:trouver};
})();
