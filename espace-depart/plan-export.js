/* ProClik · Dessins du plan pour « Voir comme le client » et le PDF (4/12, Cyril : « Ça je le veux maintenant dans l'Espace »).
   plan.html?…&export=1 (caché, dans l'Espace) : le vrai plan du client est chargé comme d'habitude, puis on copie les VRAIS dessins
   de l'appli, avec leurs couleurs écrites dedans pour qu'ils s'affichent seuls (dans la fenêtre et dans le PDF) :
   la maison en 3D, le toit et ses fenêtres de toit, chaque étage vu de dessus (le sol), chaque mur de face (prises, interrupteurs,
   fenêtres), les murs avec ce qui passe dedans (électricité, plomberie) et les plafonds (spots, éclairage).
   Rien n'est enregistré : le plan est chargé sous un nom à part, effacé à la fin. */
(function(){
"use strict";
if(!/[?&]export/.test(location.search))return;
const $=id=>document.getElementById(id);
/* les dessins sortent toujours en jour (le PDF et les cartes claires), même si l'Espace est en nuit */
const jour=()=>{const r=document.documentElement;if(r.getAttribute("data-theme")!=="light")r.setAttribute("data-theme","light")};jour();
try{new MutationObserver(jour).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]})}catch(e){}
const PROPS=["fill","fill-opacity","fill-rule","stroke","stroke-width","stroke-opacity","stroke-dasharray","stroke-dashoffset","stroke-linecap","stroke-linejoin","opacity","font-family","font-size","font-weight","font-style","letter-spacing","text-anchor","dominant-baseline","paint-order","vector-effect","mix-blend-mode"];
let N=0;
/* copie du dessin : chaque élément reçoit ses couleurs calculées, les éléments cachés partent, les noms internes deviennent uniques */
function copie(svg,o){if(!svg)return null;o=o||{};const c=svg.cloneNode(true),A=[svg,...svg.querySelectorAll("*")],B=[c,...c.querySelectorAll("*")],out=[];
 A.forEach((e,i)=>{const d=B[i];if(!d)return;let cs;try{cs=getComputedStyle(e)}catch(x){return}
  if(i&&(cs.display==="none"||cs.visibility==="hidden")&&!e.closest("defs")){out.push(d);return}
  if(i&&o.sans&&e.matches&&e.matches(o.sans)){out.push(d);return}
  const st=PROPS.map(p=>{const v=cs.getPropertyValue(p);return v&&v!=="normal"&&v!=="auto"?p+":"+v.replace(/"/g,"'"):""}).filter(Boolean).join(";");
  if(i)d.setAttribute("style",st);d.removeAttribute("class")});
 out.forEach(d=>d.remove());
 c.querySelectorAll("style,script,foreignObject,title").forEach(x=>x.remove());
 if(o.sansFiltre)c.querySelectorAll("[filter]").forEach(x=>x.removeAttribute("filter"));
 c.removeAttribute("style");c.removeAttribute("hidden");c.removeAttribute("class");c.setAttribute("xmlns","http://www.w3.org/2000/svg");c.setAttribute("xmlns:xlink","http://www.w3.org/1999/xlink");
 if(o.vb)c.setAttribute("viewBox",o.vb);const vb=(c.getAttribute("viewBox")||"0 0 100 100").split(/[\s,]+/).map(Number);
 c.setAttribute("width",Math.round(vb[2]*100)/100);c.setAttribute("height",Math.round(vb[3]*100)/100);c.removeAttribute("id");
 c.setAttribute("font-family","Manrope, -apple-system, Helvetica, Arial, sans-serif");
 const k="x"+(++N)+"_";let h=new XMLSerializer().serializeToString(c),ids=[];h.replace(/\sid="([^"]+)"/g,(m,i)=>{ids.push(i);return m});
 ids.forEach(i=>{const r=i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");h=h.replace(new RegExp(`id="${r}"`,"g"),`id="${k}${i}"`).replace(new RegExp(`url\\(#${r}\\)`,"g"),`url(#${k}${i})`).replace(new RegExp(`url\\(&quot;#${r}&quot;\\)`,"g"),`url(#${k}${i})`).replace(new RegExp(`href="#${r}"`,"g"),`href="#${k}${i}"`)});
 h=h.replace(/var\(--[^)]*\)/g,"#888");
 return {svg:h,w:vb[2],h:vb[3],vx:vb[0],vy:vb[1],lab:etiquettes(svg,o)}}
/* 4/12 Cyril (PDF sur iPhone : « il manque beaucoup de détail ») : Safari perd les textes d'un dessin SVG quand on le passe en image
   pour le PDF. On relève donc chaque texte visible (position, taille, couleur, rotation) pour que le PDF les réécrive lui-même. */
function etiquettes(svg,o){const L=[];let R;try{R=svg.getScreenCTM()}catch(e){}if(!R)return L;const Ri=R.inverse();
 /* un texte caché derrière une forme dessinée après lui (ex. lettres sous le toit en 3D) reste caché */
 const tous=[...svg.querySelectorAll("*")],rang=new Map(tous.map((e,i)=>[e,i]));let F=null;
 const formes=()=>F||(F=tous.map((e,i)=>{if(!e.isPointInFill||e.closest("defs,text,clipPath,mask,pattern,marker"))return null;if(!e.getClientRects().length)return null;
   const c=getComputedStyle(e);if(c.visibility==="hidden"||c.fill==="none")return null;let a=(+c.fillOpacity||0)*+((/rgba\([^)]*,\s*([\d.]+)\)/.exec(c.fill)||[0,1])[1]);for(let x=e;x&&x!==svg.parentNode&&x.getAttribute;x=x.parentNode)a*=+getComputedStyle(x).opacity||0;if(a<.05)return null;
   let C;try{C=e.getScreenCTM()}catch(z){}return C?{i,e,a,Mi:Ri.multiply(C).inverse()}:null}).filter(Boolean));
 /* ce qui reste visible du texte (1 = rien devant, 0 = caché ; un voile à moitié transparent le pâlit comme dans l'appli) */
 const reste=(t,X,Y)=>{const k=rang.get(t);let v=1;formes().forEach(f=>{if(f.i<=k||v<.02)return;const q=new DOMPoint(X,Y).matrixTransform(f.Mi);let r=false;try{r=f.e.isPointInFill(q)}catch(z){}if(r)v*=1-f.a});return v};
 svg.querySelectorAll("text").forEach(t=>{if(o.sans&&t.closest(o.sans))return;if(!t.getClientRects().length)return;
  const cs=getComputedStyle(t);if(cs.visibility==="hidden"||cs.display==="none")return;let op=1;for(let e=t;e&&e!==svg.parentNode;e=e.parentNode){if(!e.getAttribute)break;const c=getComputedStyle(e);op*=+c.opacity||0}
  op*=+(cs.fillOpacity||1);if(op<.05)return;let C;try{C=t.getScreenCTM()}catch(e){}if(!C)return;const M=Ri.multiply(C);
  const parts=[...t.querySelectorAll("tspan")].filter(x=>x.textContent.trim()&&!x.querySelector("tspan"));
  (parts.length>1?parts:[t]).forEach(x=>{const tx=x.textContent.replace(/\s+/g," ").trim(),n=x.getNumberOfChars&&x.getNumberOfChars();if(!tx||!n)return;
   let a,b,e;try{a=x.getStartPositionOfChar(0);b=x.getEndPositionOfChar(n-1);e=x.getExtentOfChar(0)}catch(z){return}
   const cx=(a.x+b.x)/2,cy=e.y+e.height/2,P=new DOMPoint(cx,cy).matrixTransform(M);const vu=reste(t,P.x,P.y);if(vu<.1)return;
   const xs=getComputedStyle(x);L.push({m:[M.a,M.b,M.c,M.d,M.e,M.f].map(v=>+v.toFixed(4)),x:+((a.x+b.x)/2).toFixed(2),y:+(e.y+e.height/2).toFixed(2),w:+(b.x-a.x).toFixed(2),
    s:parseFloat(xs.fontSize)||10,g:xs.fontWeight||"500",f:xs.fill&&xs.fill!=="none"?xs.fill:"#111",o:+(op*vu).toFixed(2),t:tx,i:xs.fontStyle==="italic"?1:0})})});
 return L}
/* cadre resserré sur ce qui est dessiné (sans le grand fond quadrillé) */
function serre(svg){try{const vb=svg.viewBox.baseVal,Ar=vb.width*vb.height;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 [...svg.children].forEach(c=>{if(!c.getBBox||/^(defs|style)$/i.test(c.tagName))return;const cs=getComputedStyle(c);if(cs.display==="none"||cs.visibility==="hidden")return;let b;try{b=c.getBBox()}catch(e){return}if(!b.width&&!b.height)return;if(b.width*b.height>Ar*.8)return;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height)});
 if(x1<=x0)return null;const m=Math.max(x1-x0,y1-y0)*.04;return [x0-m,y0-m,x1-x0+2*m,y1-y0+2*m].map(v=>+v.toFixed(3)).join(" ")}catch(e){return null}}
const aire=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(a/2)};
const m2=v=>String(Math.round(v*10)/10).replace(".",",");
const att=ms=>new Promise(r=>setTimeout(r,ms));
/* cache le temps de la copie ce qui sert à modifier (étiquettes à toucher, crayons) */
function cache(svg,sel){const L=[];if(!svg)return ()=>{};svg.querySelectorAll(sel).forEach(e=>{L.push([e,e.style.display]);e.style.display="none"});
 svg.querySelectorAll("text").forEach(t=>{if(/✏|›\s*$/.test(t.textContent)){const g=t.closest("g")||t;if(g!==svg){L.push([g,g.style.display]);g.style.display="none"}}});
 return ()=>L.forEach(([e,d])=>e.style.display=d)}
const visible=()=>[...document.querySelectorAll("#board>svg")].find(s=>!s.hidden&&getComputedStyle(s).display!=="none");
async function construire(){const P=window.PKPLAN,FX=window.PKFACES;if(!P||!FX)return [];const ST=P.ST,V=[],fi0=ST.fi,ri0=ST.ri;
 const pousse=(k,t,s,r)=>{if(r&&r.svg)V.push(Object.assign({k,t,s},r))};
 const fl=ST.floors.map((f,fi)=>({f,fi})).filter(x=>(x.f.rooms||[]).length);
 /* 1. la maison en 3D (dernier étage, comme dans l'appli) */
 try{const b3=$("v-3d");if(b3){ST.fi=fl.length?fl[fl.length-1].fi:0;b3.click();await att(500);const s3=$("s3");if(s3&&!s3.hidden){
   const rv=cache(s3,"[data-hs],#fc,#fd");pousse("3d","La maison en 3D",fl.length>1?fl.length+" étages":"",copie(s3,{vb:serre(s3)}));rv()}
  const b2=$("v-2d");if(b2)b2.click();await att(200)}}catch(e){console.warn("export 3d",e)}
 /* 2. le toit et ses fenêtres de toit */
 try{const bt=$("v-toit");if(bt&&!bt.hidden){ST.fi=fl.length?fl[fl.length-1].fi:0;bt.click();await att(400);const sv=visible();const nf=((ST.comb&&ST.comb.ft)||[]).length,rv=cache(sv,"[data-hfto]");
   pousse("toit","Le toit",nf?nf+" fenêtre"+(nf>1?"s":"")+" de toit":"vu d'en haut",copie(sv,{vb:serre(sv),sansFiltre:1}));rv();ST.rv=false;const b2=$("v-2d");if(b2)b2.click();await att(200)}}catch(e){console.warn("export toit",e)}
 /* 3. chaque étage vu de dessus (le sol) */
 for(const {f,fi} of fl){try{ST.fi=fi;ST.ri=0;ST.cam=null;ST.rv=false;ST.view="2d";try{P.all()}catch(e){}await att(80);const sv=visible();
  pousse("sol",f.nom||("Étage "+(fi+1)),"vu de dessus · "+m2(f.rooms.reduce((t,r)=>t+aire(r.pts||[]),0))+" m²",copie(sv,{vb:sv&&serre(sv),sansFiltre:1}))}catch(e){console.warn("export étage",e)}}
 /* 4. les murs de face, puis ce qui passe dedans, puis les plafonds */
 let met=null;try{met=FX.metiers&&FX.metiers()}catch(e){}
 try{FX.setMetiers(["el","eau","clim","placo","menu","peint","carre","macon"])}catch(e){}
 const murs=[],dans=[],plaf=[];
 for(const {f,fi} of fl){for(let ri=0;ri<f.rooms.length;ri++){const r=f.rooms[ri];ST.fi=fi;ST.ri=ri;
  try{FX.open({ri,tab:"mur"})}catch(e){continue}await att(60);
  const fx=$("fx");if(!fx)continue;const nav=fx.querySelector(".nav span"),n=nav?+((nav.textContent.match(/sur (\d+)/)||[])[1]||0):1,nom=(r.nom||"Pièce");
  for(let w=0;w<Math.max(1,n);w++){const sv=$("fx-esvg");if(sv)murs.push(Object.assign({k:"mur",t:nom+" · mur "+(w+1),s:"de face"},copie(sv)||{}));
   const net=fx.querySelector('[data-a="net"]');if(net){net.click();await att(40);const s2=$("fx-esvg");if(s2)dans.push(Object.assign({k:"elec",t:nom+" · mur "+(w+1),s:"dans le mur"},copie(s2)||{}));const fc=fx.querySelector('[data-a="face"]');if(fc){fc.click();await att(30)}}
   const nx=fx.querySelector('[data-a="next"]');if(nx&&w<n-1){nx.click();await att(40)}}
  const e=(r.eqp||[]);try{FX.open({ri,tab:"plaf"})}catch(x){}await att(60);const ps=$("fx-psvg")||$("fx-esvg");if(ps)plaf.push(Object.assign({k:"plaf",t:nom+" · plafond",s:e.length?e.length+" élément"+(e.length>1?"s":""):"vu d'en bas"},copie(ps)||{}))}}
 [murs,dans,plaf].forEach(L=>L.forEach(x=>{if(x.svg)V.push(x)}));
 try{if(met&&met.length)FX.setMetiers(met);else localStorage.removeItem("pk-metiers")}catch(e){}
 try{FX.close&&FX.close()}catch(e){}
 ST.fi=fi0;ST.ri=ri0;return V}
let FAIT=0;
const go=()=>{if(FAIT)return;FAIT=1;setTimeout(async()=>{let V=[];try{V=await construire()}catch(x){console.error("plan-export",x)}
 try{localStorage.removeItem("proclik-plan-"+(new URLSearchParams(location.search).get("chantier")||""))}catch(e){}
 try{parent.postMessage({type:"proclik-plan-export",vues:V},"*")}catch(e){}},400)};
/* le plan arrive de l'Espace (parfois avant ce fichier) : on attend qu'il ait ses pièces ; sans pièces au bout de 8 s, on répond « rien » */
let essais=0;const tic=setInterval(()=>{const P=window.PKPLAN;if(FAIT)return clearInterval(tic);if(P&&window.PKFACES&&P.ST.floors.some(f=>(f.rooms||[]).length)){clearInterval(tic);setTimeout(go,500)}else if(++essais>40){clearInterval(tic);FAIT=1;try{parent.postMessage({type:"proclik-plan-export",vues:[]},"*")}catch(x){}}},200);
})();
