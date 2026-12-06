/* 3/12 Cyril (plan d'une demande) : « la disposition des boutons fait trop brouillon, on ne peut pas voir les murs de face ».
   Choix A : une barre en bas (Murs de face, Pièce, Fenêtre, Porte, Plus) ; le cadenas et « À vérifier » au bout de la ligne des étages ;
   plus de consigne par-dessus ni de bouton « Outils » (ses outils restent dans « Plus »). Seulement quand le plan est ouvert depuis une demande (?barre=1). */
(()=>{const H=document.documentElement;if(!H.classList.contains("pro")||!/[?&]barre=1/.test(location.search))return;H.classList.add("pzb");
const $=i=>document.getElementById(i);
const st=document.createElement("style");st.textContent=`html.pzb #pl-bul,html.pzb #clbanner,html.pzb #clb-open{display:none!important}
html.pzb #plinfo:not(:has(> :not(#clbanner):not(#clb-open))){display:none!important}
html.pzb #floors{display:flex!important;align-items:center;flex-wrap:wrap;row-gap:6px}
html.pzb #pz-bout{margin-left:auto;display:inline-flex;align-items:center;gap:6px;flex:none}
html.pzb #pz-bout #p-lock{width:34px;height:34px;min-height:0;padding:0;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;border:1.3px solid var(--line,#d9dbe1);background:transparent;box-shadow:none;color:var(--fg,#262628)}
html.pzb #pz-bout #p-lock svg{width:19px;height:19px}
html.pzb #pz-bout #chk-btn{position:static!important;inset:auto!important;transform:none!important;margin:0!important;height:30px;min-height:0;padding:0 10px;font-size:13px;box-shadow:none}
html.pzb #pz-bar{position:absolute;z-index:8;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;justify-content:space-around;gap:2px;padding:5px;border-radius:22px;background:var(--surface,#fff);border:1px solid var(--line,#e2e4ea);box-shadow:0 8px 24px -10px rgba(14,19,34,.35);max-width:520px;margin:0 auto}
html.pzb #pz-bar button{appearance:none;flex:1 1 0;min-width:0;border:0;background:none;color:var(--fg,#262628);display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:16px;font:700 11.5px var(--f,Manrope,system-ui);white-space:nowrap;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
html.pzb #pz-bar button svg{width:23px;height:23px}
html.pzb #pz-bar button[aria-pressed="true"]{background:var(--n1-nuit,#262628);color:#fff}
:root[data-theme="dark"].pzb #pz-bar button[aria-pressed="true"]{background:#F2EEE4;color:#262628}
html.pzb #pl-box{bottom:calc(82px + env(safe-area-inset-bottom,0px))!important}
@media (orientation:landscape) and (max-height:520px){html.pzb #pz-bar{left:auto;right:8px;top:8px;bottom:8px;flex-direction:column;width:76px;padding:4px}html.pzb #pz-bar button{font-size:10.5px}html.pzb #pl-box{right:92px!important;bottom:8px!important}}
`;document.head.appendChild(st);
const I={face:'<rect x="3" y="6" width="18" height="12" rx="1.5"/><rect x="7" y="9" width="5" height="5"/><circle cx="16.5" cy="15" r="1.3"/>',
 room:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h8V4"/>',
 win:'<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M12 4v16M5 12h14"/>',
 door:'<path d="M6 21V4h12v17M3 21h18"/><circle cx="15" cy="13" r=".8"/>',
 plus:'<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>'};
const sv=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>';
const B=[["face","Murs de face"],["room","Pièce"],["win","Fenêtre"],["door","Porte"],["plus","Plus"]];
function en2D(){const v=$("v-2d");if(v&&v.getAttribute("aria-pressed")!=="true")v.click()}
function debloque(){const l=$("p-lock");if(l&&H.classList.contains("bloque"))l.click()}
function maj(){const bar=$("pz-bar");if(!bar)return;const box=$("pl-box");
 bar.querySelectorAll("[data-pz]").forEach(b=>{const k=b.getAttribute("data-pz"),t=document.querySelector('#cltools .cltool[data-cl="'+k+'"]');
  b.setAttribute("aria-pressed",k==="plus"?String(!!box&&!box.hidden):String(!!t&&t.getAttribute("aria-pressed")==="true"))})}
let OUV=false;/* le menu « Plus » se ferme au premier appui hors de lui : on retient s'il était ouvert pour que « Plus » le referme */
addEventListener("pointerdown",e=>{if(e.target.closest&&e.target.closest("#pz-bar")){const x=$("pl-box");OUV=!!x&&!x.hidden}},true);
function go(){const bd=$("board"),fl=$("floors");if(!bd||!fl||$("pz-bar"))return;
 const bar=document.createElement("nav");bar.id="pz-bar";bar.setAttribute("aria-label","Outils du plan");
 bar.innerHTML=B.map(([k,t])=>'<button type="button" data-pz="'+k+'" aria-pressed="false">'+sv(k)+'<span>'+t+'</span></button>').join("");
 bd.appendChild(bar);
 /* cadenas + « À vérifier » au bout de la ligne des étages */
 const bout=document.createElement("span");bout.id="pz-bout";fl.appendChild(bout);
 const range=()=>{const l=$("p-lock"),c=$("chk-btn");if(c&&c.parentNode!==bout)bout.appendChild(c);if(l&&l.parentNode!==bout)bout.appendChild(l);if(bout.parentNode!==fl)fl.appendChild(bout)};range();
 new MutationObserver(range).observe(fl,{childList:true});[$("plinfo"),$("clbanner")].forEach(x=>{if(x)new MutationObserver(range).observe(x,{childList:true})});setTimeout(range,800);setTimeout(range,2500);
 bar.addEventListener("click",e=>{const b=e.target.closest("[data-pz]");if(!b)return;e.stopPropagation();const k=b.getAttribute("data-pz");
  if(k==="face"){if(window.PKFACES)PKFACES.open();return}
  if(k==="plus"){const p=$("pl-bul");if(p&&!OUV)p.click();setTimeout(maj,80);return}
  en2D();debloque();const t=document.querySelector('#cltools .cltool[data-cl="'+k+'"]');if(!t)return;
  /* toucher l'outil déjà choisi = revenir à « Regarder » */
  if(t.getAttribute("aria-pressed")==="true"){const r=document.querySelector('#cltools .cltool[data-cl="plan"]');if(r)r.click()}else t.click();setTimeout(maj,80)});
 const ct=$("cltools");if(ct)new MutationObserver(maj).observe(ct,{attributes:true,subtree:true,attributeFilter:["aria-pressed"]});
 const box=$("pl-box");if(box)new MutationObserver(maj).observe(box,{attributes:true,attributeFilter:["hidden"]});maj()}
function wait(n){if($("board")&&$("floors")&&$("pl-bul"))return go();if(n<80)setTimeout(()=>wait(n+1),100)}
if(document.readyState==="loading")addEventListener("DOMContentLoaded",()=>wait(0));else wait(0)})();
