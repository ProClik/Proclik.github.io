/* ProClik · Plan en vues à faire glisser (3/12, Cyril : « voir le plan d'un coup d'œil et faire défiler toutes les vues,
   juste la visualisation », « avec les vrais plans bien sûr »).
   plan.html?…&vues=1 : le vrai plan est chargé comme d'habitude (bloqué, rien n'est enregistré), puis on copie les VRAIS dessins
   de l'appli : chaque étage vu de dessus (le plan), puis chaque mur de chaque pièce vu de face (l'écran « Murs de face »).
   On les fait glisser d'un doigt ; toucher un dessin demande à l'Espace d'ouvrir le plan complet. */
(function(){
"use strict";
if(!/[?&]vues/.test(location.search))return;
document.documentElement.classList.add("vues");
const $=id=>document.getElementById(id),esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const st=document.createElement("style");
st.textContent=`
html.vues,html.vues body{overflow:hidden!important;height:100%;background:transparent!important}
html.vues body>*:not(#fx):not(script):not(style){visibility:hidden!important;pointer-events:none!important}
html.vues #fx{position:fixed;inset:0;padding:0!important;overflow:hidden!important;background:transparent!important;animation:none!important}
#pv{position:absolute;inset:0;display:flex;flex-direction:column}
#pv .car{flex:1 1 auto;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;scrollbar-width:none;overscroll-behavior-x:contain}
#pv .car::-webkit-scrollbar{display:none}
#pv .sl{flex:0 0 100%;min-width:0;scroll-snap-align:center;display:flex;flex-direction:column;gap:6px;padding:2px 4px 0;box-sizing:border-box;cursor:pointer}
#pv .vt{flex:none;display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:0 4px}
#pv .vt b{font:800 16px var(--f);color:var(--fg)}
#pv .vt b,#pv .vt small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#pv .vt small{font:600 12.5px var(--f);color:var(--muted);flex:none}
#pv .dz{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
#pv .dz>svg{width:100%!important;height:100%!important;max-width:100%;max-height:100%;aspect-ratio:auto!important;margin:0!important}
#pv .pts{flex:none;display:flex;justify-content:center;gap:6px;padding:8px 0 2px}
#pv .pts i{width:7px;height:7px;border-radius:50%;background:rgba(20,24,42,.18);transition:width .2s}
#pv .pts i.on{background:var(--fg,#1B2440);width:18px;border-radius:4px}
:root[data-theme="dark"] #pv .pts i{background:rgba(242,238,228,.25)}:root[data-theme="dark"] #pv .pts i.on{background:#F2EEE4}
#pv #svg .pl{stroke:none}
#pv .att{margin:auto;font:600 14px var(--f);color:var(--muted)}
`;
document.head.appendChild(st);
/* une copie du dessin, avec ses noms internes rendus uniques (motifs, dégradés) pour qu'elle s'affiche seule */
let N=0;
/* le dessin du plan resserré sur la maison (sans le grand fond quadrillé autour) */
function serre(svg){try{const vb=svg.viewBox.baseVal,A=vb.width*vb.height;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 [...svg.children].forEach(c=>{if(!c.getBBox||/^(defs|style)$/i.test(c.tagName))return;let b;try{b=c.getBBox()}catch(e){return}if(!b.width&&!b.height)return;if(b.width*b.height>A*.8)return;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height)});
 if(x1<=x0)return null;const m=Math.max(x1-x0,y1-y0)*.04;return [x0-m,y0-m,x1-x0+2*m,y1-y0+2*m].map(v=>+v.toFixed(3)).join(" ")}catch(e){return null}}
function copie(svg,vb,dessus){if(!svg)return"";const k="v"+(++N)+"_";let h=svg.outerHTML,ids=[];h.replace(/\sid="([^"]+)"/g,(m,i)=>{if(i!==svg.id)ids.push(i);return m});
 ids.forEach(i=>{const r=i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");h=h.replace(new RegExp(`id="${r}"`,"g"),`id="${k}${i}"`).replace(new RegExp(`url\\(#${r}\\)`,"g"),`url(#${k}${i})`).replace(new RegExp(`href="#${r}"`,"g"),`href="#${k}${i}"`)});
 h=h.replace(/^<svg([^>]*?)\sstyle="[^"]*"/,"<svg$1");
 /* plan vu de dessus : sans les ombres des étiquettes (elles sortent en noir une fois copiées) */
 if(vb)h=h.replace(/^(<svg[^>]*?\sviewBox=")[^"]*"/,"$1"+vb+'"');if(dessus)h=h.replace(/\sfilter="url\(#[^)]*\)"/g,"");
 return h}
const aire=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return Math.abs(a/2)};
const m2=v=>String(Math.round(v*10)/10).replace(".",",");
let VUE=0;
function construire(){const P=window.PKPLAN,FX=window.PKFACES;if(!P||!FX)return;const ST=P.ST,fi0=ST.fi,ri0=ST.ri,S=[];
 ST.floors.forEach((f,fi)=>{if(!(f.rooms||[]).length)return;ST.fi=fi;ST.ri=0;ST.cam=null;ST.rv=false;ST.view="2d";try{P.all()}catch(e){}
  const sv=[...document.querySelectorAll("#board>svg")].find(s=>!s.hidden);
  S.push({t:f.nom||("Étage "+(fi+1)),s:"vu de dessus · "+m2(f.rooms.reduce((t,r)=>t+aire(r.pts||[]),0))+" m²",d:copie(sv,sv&&serre(sv),1)})});
 const sansM=!(FX.metiers&&FX.metiers());if(sansM)FX.setMetiers([]);
 ST.floors.forEach((f,fi)=>{(f.rooms||[]).forEach((r,ri)=>{ST.fi=fi;ST.ri=ri;try{FX.open({ri,tab:"mur"})}catch(e){return}
  const fx=$("fx");if(!fx)return;const nav=fx.querySelector(".nav span"),n=nav?+((nav.textContent.match(/sur (\d+)/)||[])[1]||0):0;
  for(let w=0;w<Math.max(1,n);w++){const sv=$("fx-esvg");if(sv)S.push({t:(r.nom||"Pièce")+" · Mur "+(w+1),s:"de face"+(n?" · "+(w+1)+" sur "+n:""),d:copie(sv)});
   const nx=fx.querySelector('[data-a="next"]');if(nx&&w<n-1)nx.click()}})});
 ST.fi=fi0;ST.ri=ri0;if(sansM)try{localStorage.removeItem("pk-metiers")}catch(e){}
 const fx=$("fx");if(!fx)return;fx.hidden=false;
 fx.innerHTML=`<div id="pv">${S.length?`<div class="car">${S.map((v,i)=>`<div class="sl" data-i="${i}" role="button" aria-label="${esc(v.t)} : ouvrir le plan"><div class="vt"><b>${esc(v.t)}</b><small>${esc(v.s)}</small></div><div class="dz">${v.d}</div></div>`).join("")}</div><div class="pts" aria-hidden="true">${S.map((_,i)=>`<i${i===VUE?' class="on"':""}></i>`).join("")}</div>`:`<p class="att">Pas encore de plan</p>`}</div>`;
 const c=fx.querySelector(".car");if(!c)return;
 c.addEventListener("scroll",()=>{const n=Math.round(c.scrollLeft/Math.max(1,c.clientWidth));if(n!==VUE){VUE=n;fx.querySelectorAll(".pts i").forEach((d,k)=>d.classList.toggle("on",k===n));try{parent.postMessage({type:"proclik-plan-vue",vue:n},"*")}catch(e){}}},{passive:true});
 c.addEventListener("click",e=>{if(e.target.closest(".sl"))try{parent.postMessage({type:"proclik-plan-ouvrir"},"*")}catch(x){}});
 if(VUE)requestAnimationFrame(()=>{c.scrollLeft=VUE*c.clientWidth});
 try{parent.postMessage({type:"proclik-plan-vues",n:S.length},"*")}catch(e){}}
const v0=+(new URLSearchParams(location.search).get("vue")||0);if(v0>0)VUE=v0;
/* le plan arrive de l'Espace (parfois avant ce fichier) : on attend qu'il ait ses pièces, puis on dessine les vues une fois */
let FAIT=0;const go=()=>{if(FAIT)return;FAIT=1;setTimeout(()=>{try{construire()}catch(x){console.error("plan-vues",x)}},350)};
addEventListener("message",e=>{const d=e.data||{};if(e.source===parent&&d.type==="proclik-plan-load")go()});
let essais=0;const tic=setInterval(()=>{const P=window.PKPLAN;if(FAIT||++essais>60)return clearInterval(tic);if(P&&window.PKFACES&&P.ST.floors.some(f=>(f.rooms||[]).length))go()},200);
})();
