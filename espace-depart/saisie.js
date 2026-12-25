/* FENÊTRE DU BAS POUR TOUTES LES SAISIES (Cyril, validée le 3/12 à 21h40 ; « de partout », rappelé le 4/12 : « clavier numéro et numérique »).
   Sur téléphone, au nouveau style : toucher un champ ouvre une fenêtre qui monte du bas.
   - chiffres (montants, cotes en mm, quantités, téléphone) : le chiffre en grand + pavé 1-9 maison, sans le clavier de l'iPhone ;
   - texte : le texte en grand, le micro pour dicter, puis Enregistrer.
   La valeur repart dans le vrai champ (mêmes évènements que si on avait tapé), donc l'appli fonctionne comme avant.
   Les recherches (qui filtrent en direct), les dates, les heures et les listes gardent leur comportement. */
(function(){"use strict";
var d=document,R=d.documentElement;
/* en attendant le go de Cyril : seulement avec les autres pages au nouveau style (?rfpg=1) */
function pg(){return true}
function actif(){if(/[?&]rf=1\b/.test(location.search))return true;return R.classList.contains("rf")&&pg()}
var NUM=/^(number|tel)$/,TXT=/^(text|email|url|)$/;
/* Cyril 7/12 : code postal, ville et adresse gardent l'aide du formulaire (communes, codes postaux, adresses), dans la fenêtre du bas */
var ROLES={prod:/^(ch-fa|pf-a)$/,cp:/^(cf-cp|cs-cp|jr-vcp)$/,ville:/^(cf-v|cs-v)$/,adr:/^(cf-a|cs-a|jr-vdep|fo-a)$/},AUTO={cp:"postal-code",ville:"address-level2",adr:"street-address"};
function role(e){if(!e||e.tagName!=="INPUT")return null;var id=e.id||"",k=e.getAttribute("data-idk")||"",ac=(e.getAttribute("autocomplete")||"").toLowerCase();
 if(e.hasAttribute("data-sxprod"))return "prod";if(estQ(e))return "q";for(var r in ROLES){if(ROLES[r].test(id)||ac===AUTO[r]||k===(r==="adr"?"adresse":r))return r}return null}
/* 10/12 CHOIX Cyril « Oui, toutes les recherches » : chaque recherche de l'Espace (case type search, data-sxq, recherche du bloc noir,
   case avec liste de propositions) passe par la fenêtre du bas, comme les autres saisies. Elle filtre en direct pendant qu'on écrit. */
function estQ(e){if(!e||e.tagName!=="INPUT")return false;var t=(e.getAttribute("type")||"").toLowerCase();
 return e.hasAttribute("data-sxq")||t==="search"||!!e.closest("#rfpgh")||/cherche|search/i.test(e.className)||e.getAttribute("role")==="combobox"||!!e.list}
/* l'écran redessine parfois sa case de recherche à chaque lettre : on retrouve la nouvelle (même id ou mêmes attributs data-) */
function selDe(e){if(e.id)return "#"+CSS.escape(e.id);var a=[].filter.call(e.attributes,function(x){return /^data-(?!sx)/.test(x.name)});return a.length?"input"+a.map(function(x){return "["+x.name+'="'+CSS.escape(x.value)+'"]'}).join(""):null}
var cSel=null,dernierQ=0;
function vraie(){if(cible&&!cible.isConnected&&cSel){var n=d.querySelector(cSel);if(n){cible=n;n.classList.add("sx-cible")}}return cible}
function frere(e,r){var a=e.parentNode;for(var n=0;n<6&&a&&a!==d.body;n++,a=a.parentNode){var L=a.querySelectorAll("input");for(var i=0;i<L.length;i++)if(L[i]!==e&&role(L[i])===r)return L[i]}return null}
function genre(e){if(!e||e.disabled||e.readOnly||e.closest("[data-nosx],#sx"))return null;
 if(e.tagName==="TEXTAREA")return "t";if(e.tagName==="SELECT")return e.multiple||e.size>1||e.options.length<2?null:"l";if(e.tagName!=="INPUT")return null;var t=(e.getAttribute("type")||"").toLowerCase(),im=(e.getAttribute("inputmode")||"").toLowerCase();
 /* 9/12 Cyril « il devrait pas y avoir le clavier de l'Espace ? » : une recherche marquée data-sxq passe par la fenêtre du bas
    (elle filtre en direct et propose ce qu'elle trouve). Avant, toute case dont la classe finissait par « -q » (mt-q, cm-q) était prise
    pour une recherche : « Autre outil », « Chez qui » et « Qté » ouvraient le clavier de l'iPhone et la fenêtre défilait. */
 /* 10/12 Cyril « ça ne fonctionne pas » : une recherche ne prend plus de case de texte (elle ouvrait le clavier de l'iPhone par-dessus la fenêtre) : elle a son propre clavier, celui de l'Espace */
 if(estQ(e))return "q";
 if(t==="search"||e.closest("#rfpgh")||/cherche|search/i.test(e.className)||e.getAttribute("role")==="combobox"||e.list)return null;
 if(role(e)==="cp")return "cp";
 if(e.hasAttribute("data-sxcode"))return "code";if(e.hasAttribute("data-sxroue"))return "roue";
 if(NUM.test(t)||im==="numeric"||im==="decimal"||im==="tel")return t==="tel"||im==="tel"?"tel":"n";
 /* un montant écrit en texte (placeholder « 0,00 », « 38000 »…) se tape au pavé */
 if(TXT.test(t)&&/^\s*[\d][\d\s.,]*\s*(€|mm|%)?\s*$/.test(e.placeholder||"")&&!/tel|mail|nom|name/i.test((e.name||"")+(e.id||"")))return /^\d{5}$/.test((e.placeholder||"").trim())?"tel":"n";
 if(TXT.test(t))return "t";return null}
function lib(e){var l="";if(estQ(e)&&!e.list){l=(e.getAttribute("aria-label")||e.placeholder||"Chercher").replace(/\s*[…:]+\s*$/,"").replace(/^(Chercher|Rechercher)\s*:.*$/,"$1");if(!/^(re)?cherch/i.test(l))l="Chercher : "+l;return l.length>48?l.slice(0,46)+"…":l}if(e.id){var x=d.querySelector('label[for="'+CSS.escape(e.id)+'"]');if(x)l=x.textContent}
 if(!l){var p=e.closest("label");if(p){var cl=p.cloneNode(true);[].forEach.call(cl.querySelectorAll("select,input,textarea,option"),function(z){z.remove()});l=cl.textContent}}
 if(!l)l=e.getAttribute("aria-label")||"";
 /* sinon : le dernier petit titre écrit juste avant le champ (ex. « Montant payé, hors taxes ») */
 if(!l||!/[a-zà-ü]{3}/i.test(l)){var a=e.parentNode;for(var n=0;n<4&&a&&!l2;n++,a=a.parentNode){var l2="";[].forEach.call(a.querySelectorAll("b,strong,label,span,small,p,h3,h4,div"),function(x){if(x.children.length>1||x.contains(e))return;if(!(x.compareDocumentPosition(e)&4))return;var t=x.textContent.replace(/\s+/g," ").trim();if(/[a-zà-ü]{2}/i.test(t)&&!/^(€|mm|%)?\s*(HT|TTC)?$/i.test(t)&&t.length<60&&!/facultatif/i.test(t))l2=t});if(l2){l=l2;break}}}
 if(!l)l=e.placeholder||"";l=l.replace(/\s+/g," ").trim();return l.length>48?l.slice(0,46)+"…":l}
function unite(e){var s=((e.placeholder||"")+" "+(e.parentNode?e.parentNode.textContent:"")).toLowerCase();if(/\bmm\b/.test(s))return "mm";if(/€/.test(s))return "€";if(/\bm²|m2\b/.test(s))return "m²";if(/%/.test(s))return "%";return ""}
var st=d.createElement("style");st.textContent=
/* Cyril 4/12 9h47 : on doit voir ce qu'on fait au-dessus de la fenêtre → plus de voile ni de flou ; le champ est entouré et se remplit en direct */
'#sxo{position:fixed;inset:0;z-index:2147483000;background:transparent;opacity:0}'+
'.sx-cible{box-shadow:0 0 0 2px #D2AE72!important;border-radius:12px!important;transition:box-shadow .2s}'+
'.sx-monte{transition:transform .32s cubic-bezier(.22,1,.36,1)!important}'+
'#sxo.on{opacity:1}'+
'#sx{position:fixed;left:0;right:0;bottom:0;z-index:2147483001;background:#fff;color:#111;border-radius:28px 28px 0 0;padding:12px 20px calc(16px + env(safe-area-inset-bottom,0px));text-align:center;box-shadow:0 -8px 28px rgba(0,0,0,.12);transform:translateY(110%);transition:transform .32s cubic-bezier(.22,1,.36,1);font-family:inherit;max-width:none;margin:0}'+
'#sx.on{transform:none}'+
/* 10/12 Cyril : sur iPad la fenêtre et le clavier prennent toute la largeur */
'@media (min-width:701px){#sx{border-radius:34px 34px 0 0}#sx .sxlet button{max-width:none!important;font-size:24px}#sx.sxq .sxlet .rw{height:54px}#sx .sxlet .rw{gap:8px}#sx.sxq .sxlet button.sxmk{max-width:90px!important}#sx .sxpad button{font-size:30px;padding:12px 0}}'+
'#sx,#sx *{box-sizing:border-box}#sx .sxbig,#sx .sxt,#sx .sxf{display:block!important;text-align:center!important}#sx .sxbig span{display:inline-block!important}'+
'#sx:before{content:"";display:block;width:40px;height:5px;border-radius:3px;background:#DDDDE0;margin:0 auto 10px}'+
'#sx .sxt{font-size:13px;color:#77777C;min-height:16px}'+
'#sx .sxbig{font-size:48px;font-weight:600;letter-spacing:-.04em;line-height:1.05;margin-top:8px;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#sx.sxch .sxbig{position:relative;background:#F2F2F4;border-radius:18px;padding:12px 46px;font-size:40px;text-align:center}#sx.sxch .sxbig .sxph{font-size:22px;font-weight:500;letter-spacing:-.01em;vertical-align:.4em}'+
'#sx .sxpen{position:absolute;right:16px;top:50%;margin-top:-10px;width:20px;height:20px;fill:none;stroke:#111;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
'#sx.sxch textarea{background:#F2F2F4!important;border-radius:18px!important;padding:12px 44px 12px 16px!important}#sx .sxtw{position:relative}'+
'#sx .sxbig .sxu{color:#B5B5BA;font-size:.55em;margin-left:6px;letter-spacing:0}#sx .sxbig .sxph{color:#C9C9CE}'+
'#sx .sxbig .sxcur{display:inline-block;width:3px;height:.8em;background:#111;vertical-align:-.06em;margin-left:2px;animation:sxc 1s steps(1) infinite}@keyframes sxc{50%{opacity:0}}'+
'#sx .sxpad{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:12px}'+
'#sx .sxpad .sxabc span{font-size:17px;font-weight:600;background:#F2F2F4;border-radius:14px;padding:8px 12px}'+
'#sx .sxlet{display:none;flex-direction:column;justify-content:space-between;gap:6px;margin-top:12px}#sx.sxl2 .sxlet{display:flex}#sx.sxl2 .sxpad{display:none}'+
'#sx .sxlet .rw{display:flex;gap:5px;justify-content:center;flex:1}#sx .sxlet button{flex:1;max-width:34px;border:0;border-radius:12px;background:#F2F2F4;font:500 20px/1 inherit;font-family:inherit;color:#111;display:grid;place-items:center;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
'#sx .sxlet button:active{background:#E2E2E6}#sx .sxlet button.w{max-width:none;flex:1.7;font-size:15px;font-weight:600}#sx .sxlet button.sp{max-width:none;flex:5;font-size:14px;color:#8E8E93}'+
'#sx.sxq .sxlet.qa,#sx.sxq.sxqn .sxlet.qn{display:flex}#sx.sxq.sxqn .sxlet.qa{display:none}#sx.sxq .sxlet .rw{flex:none;height:42px}#sx.sxq .sxlet button{font-size:21px;font-weight:400}#sx.sxq .sxlet button.w{font-size:15px;font-weight:600}#sx.sxq .sxlet button.sxmk{flex:1.3;max-width:56px}#sx.sxq .sxlet button.sxmk.on{background:#D2AE72}'+
'#sx.sxtx .sxlet button.lt{text-transform:none}#sx.sxtx.sxmaj .sxlet button.lt{text-transform:uppercase}#sx.sxtx.sxmaj [data-k=maj]{background:#111;color:#fff}'+
'#sx.sxch.sxtx .sxbig{align-items:flex-start!important;padding-right:44px;min-height:76px}#sx.sxtx .sxbig .sxv{white-space:pre-wrap!important;overflow-wrap:anywhere;max-height:min(22vh,150px);overflow-y:auto!important;line-height:1.3}#sx.sxtx .sxbig .sxph{display:inline!important;margin-left:-3px}#sx.sxtx .sxpen{top:24px}'+
'#sx.sxch.sxq .sxbig{display:flex!important;align-items:center;gap:10px;font-size:22px;font-weight:500;letter-spacing:-.01em;text-align:left!important;padding:13px 16px;margin-top:10px;min-height:52px}#sx.sxq .sxbig .sxph{font-size:22px;vertical-align:0}#sx.sxq .sxbig .sxcur{height:1em;margin:0 0 0 1px;vertical-align:-.12em}'+
'#sx.sxq .sxbig .sxv{display:block!important;flex:1;min-width:0;white-space:nowrap;overflow:hidden}#sx .sxlp{width:20px;height:20px;flex:none;fill:none;stroke:#8E8E93;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#sx.sxq .sxs{min-height:46px;margin-top:10px}'+
'#sx .sxlet svg{width:22px;height:22px;fill:none;stroke:#111;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}'+
'#sx .sxpad button{font-size:26px;font-weight:500;font-family:inherit;line-height:1.2;color:#111;background:none;border:0;padding:8px 0;border-radius:18px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
'#sx .sxpad button:active{background:#F2F2F4}#sx .sxpad svg{width:26px;height:26px;fill:none;stroke:#111;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;vertical-align:middle}'+
'#sx textarea{appearance:none!important;-webkit-appearance:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;background:none!important;padding:0!important;height:auto!important;display:block;width:100%;box-sizing:border-box;border:0;outline:0;resize:none;background:none;color:#111;font-size:22px;font-weight:500;line-height:1.3;font-family:inherit;letter-spacing:-.01em;text-align:left;margin-top:12px;min-height:64px;max-height:24vh;padding:0}'+
'#sx textarea::placeholder{color:#C9C9CE}'+
'#sx .sxmic{width:64px;height:64px;border-radius:50%;background:#111;border:0;display:grid;place-items:center;margin:10px auto 0}'+
'#sx .sxmic svg{width:28px;height:28px;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round}#sx .sxmic.on{background:#D2AE72}'+
'#sx .sxf{font-size:13px;color:#AEAEB2;margin-top:6px}'+
'#sx .sxft{display:flex;gap:8px;margin-top:12px}#sx .sxft button{flex:1;border:0;border-radius:999px;padding:15px;font-size:16px;font-weight:600;font-family:inherit;background:#F2F2F4;color:#111}#sx .sxft .sxok{background:#111;color:#fff;flex:2}'+
':root[data-theme=dark] #sx{background:#1C1C1E;color:#fff}:root[data-theme=dark] #sx .sxpad button,:root[data-theme=dark] #sx textarea{color:#fff}:root[data-theme=dark] #sx .sxpad svg{stroke:#fff}:root[data-theme=dark] #sx.sxch .sxbig,:root[data-theme=dark] #sx.sxch textarea{background:#2C2C2E!important}:root[data-theme=dark] #sx .sxpen{stroke:#fff}'+
':root[data-theme=dark] #sx .sxlet button,:root[data-theme=dark] #sx .sxpad .sxabc span{background:#2C2C2E;color:#fff}:root[data-theme=dark] #sx .sxlet button:active{background:#3A3A3C}:root[data-theme=dark] #sx .sxlet svg{stroke:#fff}'+
':root[data-theme=dark] #sx .sxbig .sxcur{background:#fff}:root[data-theme=dark] #sx .sxpad button:active{background:#2C2C2E}:root[data-theme=dark] #sx:before{background:#3A3A3C}'+
'#sx .sxs{display:flex;gap:6px;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:none;margin:12px -20px 0;padding:0 20px;min-height:50px;align-items:stretch;text-align:left;-webkit-overflow-scrolling:touch}#sx .sxs::-webkit-scrollbar{display:none}'+
'#sx .sxs button{flex:none;display:flex;flex-direction:column;justify-content:center;gap:1px;max-width:78%;border:0;border-radius:16px;padding:7px 14px;background:#F2F2F4;color:#111;font-family:inherit;text-align:left;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
'#sx .sxs button:active{background:#E5E5EA}#sx .sxs b{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#sx .sxs small{font-size:12.5px;color:#8E8E93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#sx .sxs .sxsv{align-self:center;font-size:13px;color:#AEAEB2}'+
':root[data-theme=dark] #sx .sxs button{background:#2C2C2E;color:#fff}:root[data-theme=dark] #sx .sxs button:active{background:#3A3A3C}'+
'#sx .sxroue{position:relative;height:220px;margin:8px 0 0}#sx .sxroue:before{content:"";position:absolute;left:0;right:0;top:88px;height:44px;border-radius:14px;background:#F2F2F4;pointer-events:none}'+
'#sx .sxr-l{position:relative;height:220px;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;padding:88px 0;box-sizing:border-box;-webkit-mask:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask:linear-gradient(transparent,#000 30%,#000 70%,transparent)}#sx .sxr-l::-webkit-scrollbar{display:none}'+
'#sx .sxr-i{height:44px;line-height:44px;scroll-snap-align:center;font-size:26px;font-weight:500;font-variant-numeric:tabular-nums;color:#111;cursor:pointer}#sx .sxr-i.on{font-weight:600}'+
'#sx .sxr-u{position:absolute;top:88px;right:22%;line-height:44px;font-size:17px;color:#8E8E93;pointer-events:none}'+
':root[data-theme=dark] #sx .sxroue:before{background:#2C2C2E}:root[data-theme=dark] #sx .sxr-i{color:#fff}'+
'#sx .sxl{display:flex;flex-direction:column;gap:4px;margin-top:12px;max-height:46vh;overflow-y:auto;overscroll-behavior:contain;text-align:left}'+
'#sx .sxl button{display:flex;align-items:center;justify-content:space-between;gap:10px;border:0;border-radius:18px;padding:14px 16px;font-size:17px;font-weight:500;font-family:inherit;background:#F2F2F4;color:#111;text-align:left;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
'#sx .sxl button[aria-pressed=true]{background:#111;color:#fff;font-weight:600}#sx .sxl button[aria-pressed=true]:after{content:"";width:10px;height:6px;border:2px solid currentColor;border-top:0;border-right:0;transform:rotate(-45deg) translateY(-2px);flex:none}'+
'#sx .sxl .sxg{font-size:12px;color:#8E8E93;padding:8px 6px 2px;font-weight:500}'+
':root[data-theme=dark] #sx .sxl button{background:#2C2C2E;color:#fff}:root[data-theme=dark] #sx .sxl button[aria-pressed=true]{background:#fff;color:#111}'+
':root[data-theme=dark] #sx .sxft button{background:#2C2C2E;color:#fff}:root[data-theme=dark] #sx .sxft .sxok{background:#fff;color:#111}:root[data-theme=dark] #sx .sxmic{background:#fff}:root[data-theme=dark] #sx .sxmic svg{stroke:#111}';
st.textContent+='html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) input.sx-gr,html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) textarea.sx-gr{background-color:#F2F2F4!important;border:0!important;box-shadow:none!important;border-radius:12px!important;padding:6px 10px!important;margin-top:3px!important;box-sizing:border-box!important;max-width:100%}'+
'html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) input.sx-gr.sx-pn,html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) textarea.sx-gr.sx-pn{padding-right:36px!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23111%27 stroke-width=%271.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M4 20h4L19 9l-4-4L4 16z%27/%3E%3Cpath d=%27M13.5 6.5l4 4%27/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 11px center!important;background-size:17px 17px!important}'+
'html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) select.sx-gr{background-color:#F2F2F4!important;border:0!important;box-shadow:none!important;border-radius:12px!important;padding-left:10px!important;margin-top:3px!important}:root[data-theme=dark].rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) select.sx-gr{background-color:#2C2C2E!important}'+
'html.rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) textarea.sx-gr.sx-pn{background-position:right 11px top 9px!important}'+
':root[data-theme=dark].rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) input.sx-gr,:root[data-theme=dark].rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) textarea.sx-gr{background-color:#2C2C2E!important}:root[data-theme=dark].rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) input.sx-gr.sx-pn,:root[data-theme=dark].rf body:not(#z):not(#y):not(#x):not(#w):not(#v):not(#u):not(#t):not(#s) textarea.sx-gr.sx-pn{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23fff%27 stroke-width=%271.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M4 20h4L19 9l-4-4L4 16z%27/%3E%3Cpath d=%27M13.5 6.5l4 4%27/%3E%3C/svg%3E")!important}';
d.head.appendChild(st);
var ouvertA=0,avant="",monte=null,cible=null,val="",kind="",ov=null,sh=null,dernier=0,rec=null;
function fmt(v,k){if(k==="cp"||k==="code")return v;if(k==="tel")return v.replace(/(\d{2})(?=\d)/g,"$1 ");var p=v.split(",");p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g," ");return p.join(",")}
function apercu(v){if(!vraie())return;cible.value=cible.type==="number"?v.replace(",","."):(kind==="n"?fmt(v,kind):v);if(estQ(cible))filtre()}
/* la recherche filtre en direct ; si l'écran remet le curseur dans sa case, on le rend à la fenêtre (le clavier reste celui de la fenêtre) */
function filtre(){var ta=sh&&sh.querySelector("textarea"),c=cible;c.dispatchEvent(new Event("input",{bubbles:true}));vraie();
 if(!ta){lache();return}if(d.activeElement!==ta){try{if(d.activeElement&&d.activeElement!==d.body)d.activeElement.blur();ta.focus({preventScroll:true})}catch(x){}}}
function dessine(){if(kind==="q"||kind==="t")return dessQ();apercu(val);if(kind==="cp")propose();var b=sh.querySelector(".sxbig"),u=unite(cible);
 b.innerHTML=(val?fmt(val,kind):'<span class="sxph">'+(kind==="code"?"Écrire le code":cible.placeholder&&!/^\D+$/.test(cible.placeholder)?cible.placeholder:"0")+"</span>")+'<span class="sxcur"></span>'+(u?'<span class="sxu">'+u+"</span>":"")+(sh.classList.contains("sxch")?'<svg class="sxpen" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>':"")}
function ferme(garde){if(!sh)return;var fc=cible;if(fc)setTimeout(function(){try{fc.dispatchEvent(new CustomEvent("pc-sxferme",{detail:{garde:!!garde}}))}catch(x){}},0);if(!garde&&vraie()){cible.value=avant;if(estQ(cible)){dernierQ=Date.now();cible.dispatchEvent(new Event("input",{bubbles:true}));lache()}}if(cible)cible.classList.remove("sx-cible");if(monte){monte.style.transform="";var m=monte;setTimeout(function(){m.classList.remove("sx-monte")},350);monte=null}var a=sh,o=ov;sh=ov=null;a.classList.remove("on");o.classList.remove("on");setTimeout(function(){a.remove();o.remove()},320);if(rec)try{rec.stop()}catch(e){}rec=null}
function lache(){var a=d.activeElement;if(a&&a!==d.body&&estQ(a))try{a.blur()}catch(x){}}
function pose(v){var e=vraie();if(!e)return;var w=e.type==="number"?v.replace(",","."):v;
 var setter=Object.getOwnPropertyDescriptor(e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,"value").set;setter.call(e,w);
 if(estQ(e))dernierQ=Date.now();e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));if(estQ(e)){lache();return}dernier=Date.now();
 /* comme « Entrée » sur le clavier : les écrans qui avancent à la validation (ex. cotes) avancent */
 if(e.closest(".meas"))e.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:true}))}
function dessQ(){apercu(val);propose();var b=sh.querySelector(".sxbig");if(!b)return;var q=kind==="q",ph=cible.placeholder&&!/^\s*$/.test(cible.placeholder)?cible.placeholder:q?"Chercher":"Écrivez ici";
 b.innerHTML=(q?IC.loupe:"")+'<span class="sxv">'+(val?esc(val):"")+'<span class="sxcur"></span>'+(val?"":'<span class="sxph">'+esc(ph)+"</span>")+"</span>"+(q?"":IC.pen);var v=b.querySelector(".sxv");if(v){v.scrollLeft=v.scrollWidth;v.scrollTop=v.scrollHeight}
 /* majuscule toute seule au début et après un point (pas pour une recherche ni un e-mail) */
 if(!majM)sh.classList.toggle("sxmaj",!q&&!mail()&&(!val||/[.!?]\s+$|\n$/.test(val)))}
function mail(){var t=(cible.getAttribute("type")||"").toLowerCase();return t==="email"||t==="url"||/mail/i.test((cible.name||"")+(cible.id||"")+(cible.getAttribute("autocomplete")||""))}
var majM=0;
/* le clavier de l'Espace pour chercher : lettres (azerty) ; « 123 » = chiffres et lettres accentuées ; micro si l'appareil sait dicter */
/* 10/12 Cyril « je veux le clavier de l'Espace de partout, chaque endroit où on doit écrire » : le même clavier pour écrire un texte
   (⇧ majuscule, « 123 » = chiffres, accents et ponctuation, @ pour un e-mail, ↵ pour aller à la ligne dans une note) */
function clavierQ(t){var b=function(c){return '<button type="button" class="'+(/[a-z]/.test(c)?"lt":"")+'" data-k="'+c+'">'+c+"</button>"},w=function(k,x,l){return '<button type="button" class="w" data-k="'+k+'"'+(l?' aria-label="'+l+'"':"")+">"+x+"</button>"},
  ml=t&&mail(),nl=t&&cible.tagName==="TEXTAREA",
  bas=function(g){return '<div class="rw">'+g+(SR?'<button type="button" class="w sxmk" data-k="mic" aria-label="Dicter">'+IC.mic+"</button>":"")+'<button type="button" class="sp" data-k=" ">espace</button>'+(t?(ml?b("@"):"")+b(".")+(nl?w("\n","↵","À la ligne"):""):"")+"</div>"},
  pg=function(cl,R,g3,g4){return '<div class="sxlet '+cl+'">'+R.map(function(r,i){var h=r.split("").map(b).join("");if(i===2)h=g3+h+w("del",IC.del,"Effacer");return '<div class="rw">'+h+"</div>"}).join("")+bas(g4)+"</div>"};
 if(!t)return pg("qa",["azertyuiop","qsdfghjklm","wxcvbn'"],w("qn","123","Chiffres"),"")+pg("qn",["1234567890","éèêàâçùôîë","-/.&"],w("ql","abc","Lettres"),"");
 return pg("qa",["azertyuiop","qsdfghjklm","wxcvbn'"],w("maj","⇧","Majuscule"),w("qn","123","Chiffres"))+pg("qn",["1234567890","éèêàâçùôîë","-/:@,?!€"],w("&","&"),w("ql","abc","Lettres"))}
function lettres(){var b=function(c){return '<button type="button" data-k="'+c+'">'+c+"</button>"};
 return '<div class="sxlet">'+["AZERTYUIOP","QSDFGHJKLM","WXCVBN"].map(function(r,i){var h=r.split("").map(b).join("");if(i===2)h='<button type="button" class="w" data-k="123">123</button>'+h+'<button type="button" class="w" data-k="del" aria-label="Effacer">'+IC.del+"</button>";return '<div class="rw">'+h+"</div>"}).join("")+'<div class="rw"><button type="button" class="sp" data-k=" ">espace</button></div></div>'}
var IC={pen:'<svg class="sxpen" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',loupe:'<svg class="sxlp" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.6-4.6"/></svg>',del:'<svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>'};
function ouvre(e){var k=genre(e);if(!k)return false;cible=e;cSel=selDe(e);kind=k;val=String(e.value||"").replace(".",",");if(k==="tel")val=val.replace(/\s/g,"");if(k==="code"||k==="q"||k==="t")val=String(e.value||"");majM=0;
 if(sh){sh.remove();ov.remove()}
 ov=d.createElement("div");ov.id="sxo";sh=d.createElement("div");sh.id="sx";sh.setAttribute("role","dialog");sh.classList.add("sxch");if(k==="q"||k==="t")sh.classList.add("sxq");if(k==="t")sh.classList.add("sxtx");sh.setAttribute("aria-label",lib(e)||"Saisie");
 var h='<div class="sxt">'+esc(lib(e))+"</div>";
 if(k==="t")h+='<div class="sxbig"></div>'+(role(e)&&(role(e)!=="q"||e.pcListe||e.list)?'<div class="sxs" role="listbox"></div>':'')+clavierQ(1);
 else if(k==="q")h+='<div class="sxbig"></div>'+(e.pcListe||e.list?'<div class="sxs" role="listbox"></div>':"")+clavierQ();
 else if(k==="roue"){/* Cyril 7/12 : une quantité se choisit à la molette, dans une petite fenêtre */var R=[];for(var ri=1;ri<=100;ri++)R.push(ri);for(ri=110;ri<=500;ri+=10)R.push(ri);var un=(((e.placeholder||"").match(/\(([^)]+)\)/)||[])[1])||"";
  h+='<div class="sxroue"><div class="sxr-l">'+R.map(function(n){return '<div class="sxr-i" data-v="'+n+'">'+n+'</div>'}).join("")+'</div>'+(un?'<span class="sxr-u">'+esc(un)+'</span>':'')+'</div>'}
 else if(k==="l"){h+='<div class="sxl" role="listbox">';var og=null;[].forEach.call(e.options,function(o,i){if(o.hidden||o.disabled&&!o.value)return;var g=o.parentNode.tagName==="OPTGROUP"?o.parentNode.label:null;if(g&&g!==og){h+='<div class="sxg">'+esc(g)+"</div>";og=g}h+='<button type="button" role="option" data-i="'+i+'" aria-pressed="'+(i===e.selectedIndex)+'"'+(o.disabled?" disabled":"")+">"+esc(o.textContent.trim())+"</button>"});h+="</div>"}
 else h+='<div class="sxbig"></div>'+(k==="cp"?'<div class="sxs" role="listbox"></div>':'')+'<div class="sxpad">'+["1","2","3","4","5","6","7","8","9",k==="code"?"abc":k==="tel"||k==="cp"?"":",","0","del"].map(function(x){return x==="abc"?'<button type="button" class="sxabc" data-k="abc" aria-label="Lettres"><span>ABC</span></button>':'<button type="button" data-k="'+x+'"'+(x?"":' style="visibility:hidden"')+">"+(x==="del"?IC.del:x)+"</button>"}).join("")+"</div>"+(k==="code"?lettres():"");
 h+='<div class="sxft"><button type="button" class="sxno">'+(k==="l"?"Fermer":"Annuler")+'</button>'+(k==="l"?"":'<button type="button" class="sxok">'+esc(e.getAttribute("data-sxok")||(estQ(e)&&!e.list?"Chercher":"Enregistrer"))+'</button>')+'</div>';
 sh.innerHTML=h;var box=e.closest("dialog[open]")||(e.closest("#v2,.v2-mc")?d.documentElement:d.body); /* 26/12 : le nouvel Espace est hors de body (au-dessus) : son clavier doit y être aussi, sinon il reste caché dessous */box.appendChild(ov);box.appendChild(sh);if(box===d.documentElement){var bs=getComputedStyle(d.body);sh.style.fontFamily=bs.fontFamily;sh.style.lineHeight=bs.lineHeight;sh.style.fontSize=bs.fontSize}
 if(k==="t")dessine();
else if(k==="l"){setTimeout(function(){var c=sh&&sh.querySelector('.sxl [aria-pressed=true]');if(c)c.scrollIntoView({block:"center"})},20)}
 else if(k==="roue")roue(e);
 else dessine();
 propose();
 if(k==="code"){var pd=sh.querySelector(".sxpad"),lt=sh.querySelector(".sxlet");if(pd&&lt)lt.style.height=pd.getBoundingClientRect().height+"px"}
 avant=e.value;e.classList.add("sx-cible");setTimeout(function(){try{if(d.activeElement===e)e.blur();var se=getSelection();se&&se.removeAllRanges()}catch(x){}},60);
 /* une recherche (data-sxq) ne remonte pas l'écran : le bloc noir et le haut de la liste restent visibles et se filtrent en direct au-dessus de la fenêtre */
 /* le champ reste visible au-dessus de la fenêtre : si elle le cache, on remonte l'écran (ou la fenêtre d'ajout) juste ce qu'il faut */
 setTimeout(function(){if(!sh||estQ(e))return;var hb=sh.getBoundingClientRect().height+16,r=e.getBoundingClientRect(),lim=innerHeight-hb-12;
  if(r.bottom>lim){var c=e.closest(".sheet.on,#xsheet,.view,.app,#phone")||d.body;var dy=Math.min(r.bottom-lim,Math.max(0,r.top-70));if(dy>0){monte=c;c.classList.add("sx-monte");c.style.transform="translateY("+(-dy)+"px)"}
   /* une longue liste de choix : elle raccourcit (et défile dedans) pour que le champ reste visible au-dessus */
   var re=r.bottom-Math.max(0,dy)-lim;if(re>0&&kind==="l"){var L=sh.querySelector(".sxl");if(L)L.style.maxHeight=Math.max(150,L.getBoundingClientRect().height-re)+"px"}}},Date.now()-dernier<900?380:30);
 ov.addEventListener("pointerdown",function(){this._pd=1}); var o1=ov,s1=sh;ouvertA=Date.now();requestAnimationFrame(function(){o1.classList.add("on");s1.classList.add("on")});return true}
function roue(e){var L=sh.querySelector(".sxr-l"),I=[].slice.call(L.children),H=44,n=parseFloat(String(e.value||"").replace(",","."))||1,ix=0;
 I.forEach(function(x,i){if(Math.abs(+x.dataset.v-n)<Math.abs(+I[ix].dataset.v-n))ix=i});val=I[ix].dataset.v;
 var mark=function(){var i=Math.max(0,Math.min(I.length-1,Math.round(L.scrollTop/H)));I.forEach(function(x,j){x.classList.toggle("on",j===i);x.style.opacity=Math.max(.18,1-Math.abs(j-i)*.28)});if(val!==I[i].dataset.v){val=I[i].dataset.v;apercu(val);if(navigator.vibrate)try{navigator.vibrate(3)}catch(z){}}};
 requestAnimationFrame(function(){L.scrollTop=ix*H;mark()});L.addEventListener("scroll",mark,{passive:true});
 L.addEventListener("click",function(ev){var x=ev.target.closest(".sxr-i");if(x)L.scrollTo({top:I.indexOf(x)*H,behavior:"smooth"})})}
function ok(){if(!sh)return;var v=val,e=cible,S=props;ferme(true);pose(v);
 /* une seule commune pour ce code postal et la ville est vide : elle se remplit seule (comme le formulaire) */
 if(role(e)==="cp"&&S.length===1&&S[0].cp===v){var fv=frere(e,"ville");if(fv&&!fv.value.trim())poseDans(fv,S[0].ville)}}
var props=[],pmin=null,pnum=0;
function poseDans(el,v){if(!el)return;var st=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;st.call(el,v);el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}))}
function sxs(L,vide){var b=sh&&sh.querySelector(".sxs");if(!b)return;props=L||[];
 b.innerHTML=props.length?props.map(function(x,i){return '<button type="button" role="option" data-s="'+i+'"><b>'+esc(x.d||x.rue||x.ville)+'</b><small>'+esc(x.d?x.s:x.rue?[x.cp,x.ville].filter(Boolean).join(" "):x.cp)+'</small></button>'}).join(""):'<span class="sxsv">'+esc(vide||"")+'</span>';b.scrollLeft=0}
function propose(){var r=role(cible),A=window.PCAdr;if(!r||!sh||!sh.querySelector(".sxs"))return;clearTimeout(pmin);var n=++pnum;
 var q=kind==="t"?val.trim():val,fini=function(L){if(n===pnum&&sh)sxs(L,"Aucune proposition : vous pouvez écrire librement")};
 /* une recherche (data-sxq) : l'écran donne ce qu'il trouve (cible.pcListe), toucher = le choisir */
 if(r==="q"){var Lq=[];try{if(cible.pcListe)Lq=cible.pcListe(q)||[];else if(cible.list){var nq=sansA(q).trim();Lq=[].map.call(cible.list.options,function(o){return {d:o.value,s:o.label&&o.label!==o.value?o.label:"",l:1}}).filter(function(x){return x.d&&(!nq||sansA(x.d).indexOf(nq)>=0)}).slice(0,12)}}catch(x){}return sxs(Lq,q?(cible.getAttribute("data-sxvide")||(cible.list?"Aucune proposition : vous pouvez écrire librement":"Rien trouvé")):"")}
 if(r==="prod")return sxs(produits(q),q?"Rien dans vos produits ni dans la base Cliky : vous pouvez écrire librement":"");
 if(r==="cp"){if(!/^\d{5}$/.test(q))return sxs([],"Les communes apparaissent ici dès le 5e chiffre");if(!A)return;return A.communesCp(q).then(fini)}
 if(r==="ville"){if(A&&A.norm(q).length<2)return sxs([],"Commencez à écrire : les communes apparaissent ici");if(!A)return}
 if(r==="adr"){if(q.length<4||!/[a-zà-ÿ]{2}/i.test(q))return sxs([],"Commencez par le numéro et la rue : les adresses apparaissent ici");if(!A)return;
  var fcp=frere(cible,"cp"),fv=frere(cible,"ville");if(fcp&&/^\d{5}$/.test(fcp.value.trim()))q+=" "+fcp.value.trim();else if(fv&&fv.value.trim())q+=" "+fv.value.trim()}
 pmin=setTimeout(function(){(r==="ville"?A.communesNom(q):A.adresses(q)).then(fini)},250)}
/* Cyril 7/12 : en tapant un article, les produits de l'Espace (les plus utilisés d'abord) puis ceux de la base Cliky */
function sansA(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function prixTxt(p,u){if(!(+p>0))return u?"/ "+u:"";return (+p).toFixed(2).replace(".",",")+" €"+(u?" / "+u:"")}
function produits(q){var P=window.PCPROD,R=[],vu={},W=sansA(q).split(/[^a-z0-9]+/).filter(Boolean),m=function(t){t=sansA(t);return W.every(function(w){return t.indexOf(w)>=0})};if(!P)return R;
 try{(P.chercher?P.chercher(q)||[]:[]).forEach(function(p){var k=sansA(p.d).trim();if(!p.d||vu[k]||R.length>=4)return;vu[k]=1;R.push({d:p.d,u:p.u,p:p.p,s:"Mes produits"+(p.u?" · "+p.u:"")})})}catch(x){}
 if(W.length&&sansA(q).trim().length>1&&P.cliky)try{var n=0;(P.cliky()||[]).forEach(function(a){var k=sansA(a.d).trim();if(!a.d||vu[k]||n>=6||!m(a.d+" "+(a.c||"")+" "+(a.f||"")))return;vu[k]=1;n++;var u=P.parCond?P.parCond(a):a.u;R.push({d:a.d,u:u,p:a.pc,s:"Cliky · "+prixTxt(a.pc,u)})})}catch(x){}
 return R}
function choisit(x){var e=cible,r=role(e),fcp=frere(e,"cp"),fv=frere(e,"ville");if(!x||!e)return;
 if(r==="q"&&x.l){val=x.d;ok();return}
 if(r==="q"){val="";ok();try{e.dispatchEvent(new CustomEvent("pc-sxchoix",{bubbles:true,detail:x}))}catch(z){}return}
 if(r==="prod"){val=x.d;ok();try{e.dispatchEvent(new CustomEvent("pc-sxprod",{bubbles:true,detail:{d:x.d,u:x.u,p:x.p}}))}catch(z){}return}
 var v=r==="cp"?x.cp:r==="ville"?x.ville:(fv||fcp?x.rue:(x.label||x.rue));
 val=v;ok();
 if(r!=="cp"&&fcp&&x.cp)poseDans(fcp,x.cp);if(r!=="ville"&&fv&&x.ville)poseDans(fv,x.ville)}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
d.addEventListener("click",function(ev){if(!sh||!sh.contains(ev.target)&&ev.target!==ov)return;
 if(ev.target===ov){if(ov._pd&&Date.now()-ouvertA>450)ferme();return}var b=ev.target.closest("button");if(!b)return;
 if(b.dataset.s!=null){choisit(props[+b.dataset.s]);return}
 if(b.classList.contains("sxno")){ferme();return}if(b.classList.contains("sxok")){ok();return}
 if((b.classList.contains("sxmic")||b.dataset.k==="mic")&&SR){if(rec){try{rec.stop()}catch(x){}return}rec=new SR();rec.lang="fr-FR";rec.interimResults=true;var ta=sh.querySelector("textarea"),v0=ta?ta.value:val,dep=v0?v0.replace(/\s*$/," "):"";b.classList.add("on");
  rec.onresult=function(r){var t="";for(var i=0;i<r.results.length;i++)t+=r.results[i][0].transcript;if(ta){ta.value=dep+t;apercu(ta.value)}else{val=dep+t;dessine()}};rec.onend=function(){b.classList.remove("on");rec=null};try{rec.start()}catch(x){}return}
 if(b.dataset.i!=null&&kind==="l"){var se=cible,ix=+b.dataset.i;[].forEach.call(sh.querySelectorAll(".sxl button"),function(x){x.setAttribute("aria-pressed",x===b)});ferme(true);if(se.selectedIndex!==ix){se.selectedIndex=ix;se.dispatchEvent(new Event("input",{bubbles:true}));se.dispatchEvent(new Event("change",{bubbles:true}))}dernier=Date.now();return}
 var k=b.dataset.k;if(k==null)return;if(k==="abc"||k==="123"){sh.classList.toggle("sxl2",k==="abc");return}
 if(kind==="q"||kind==="t"){var mx=kind==="t"?(cible.maxLength>0?cible.maxLength:5000):60;if(k==="qn"||k==="ql"){sh.classList.toggle("sxqn",k==="qn");return}if(k==="maj"){majM=1;sh.classList.toggle("sxmaj");return}if(k==="del")val=val.slice(0,-1);else if(val.length<mx&&!(k===" "&&(!val||/ $/.test(val)))){if(/^[a-zà-ÿ]$/.test(k)&&sh.classList.contains("sxmaj"))k=k.toUpperCase();val+=k;if(majM){majM=0;sh.classList.remove("sxmaj")}}if(navigator.vibrate)try{navigator.vibrate(5)}catch(x){}dessine();return}
 if(kind==="code"){var mx=cible.maxLength>0?cible.maxLength:16;if(k==="del")val=val.slice(0,-1);else if(val.length<mx&&!(k===" "&&(!val||/ $/.test(val))))val+=k}else if(k==="del")val=val.slice(0,-1);else if(k===","){if(kind!=="cp"&&val.indexOf(",")<0)val=(val||"0")+","}else{if(val.replace(/\D/g,"").length<(kind==="cp"?5:12))val=(val==="0"&&kind==="n"?"":val)+k}
 if(navigator.vibrate)try{navigator.vibrate(5)}catch(x){}dessine()},true);
/* on intercepte le toucher avant que l'iPhone ouvre son clavier */
d.addEventListener("pointerdown",function(ev){if(!actif()||sh)return;var e=ev.target.closest&&ev.target.closest("input,textarea,select");if(!e||!genre(e))return;ev.preventDefault();ev.stopPropagation();ouvre(e)},true);
d.addEventListener("click",function(ev){if(!actif()||sh)return;var e=ev.target.closest&&ev.target.closest("input,textarea,select");if(e&&genre(e)){ev.preventDefault()}},true);
/* un écran qui passe tout seul au champ suivant (ex. cotes : gauche → milieu → droite) rouvre la fenêtre sur ce champ */
d.addEventListener("focusin",function(ev){if(!actif()||sh)return;var e=ev.target;if(!genre(e))return;
 /* une recherche qui prend le curseur toute seule (fenêtre de recherche qui s'ouvre, écran redessiné) : jamais le clavier de l'iPhone.
    Juste après une recherche faite dans la fenêtre, on ne la rouvre pas ; sinon la fenêtre du bas s'ouvre, prête à écrire. */
 if(estQ(e)){try{e.blur()}catch(x){}if(Date.now()-dernierQ>900&&Date.now()-ouvertA>900)setTimeout(function(){if(!sh&&e.isConnected&&e.offsetParent)ouvre(e)},0);return}
 if(Date.now()-dernier<900){e.blur();ouvre(e)}},true);
/* iPhone : la roue native des listes ne doit pas s'ouvrir par-dessus notre fenêtre */
d.addEventListener("focusin",function(ev){if(sh&&kind==="l"&&ev.target===cible)try{cible.blur()}catch(x){}},true);
d.addEventListener("mousedown",function(ev){if(!actif())return;var e=ev.target.closest&&ev.target.closest("select");if(e&&genre(e))ev.preventDefault()},true);
d.addEventListener("keydown",function(ev){if(!sh)return;if(ev.key==="Escape"){ferme();return}if((kind==="q"||kind==="t")&&!ev.ctrlKey&&!ev.metaKey){if(ev.key==="Enter"&&kind==="t"&&cible.tagName==="TEXTAREA")val+="\n";else if(ev.key==="Enter")ok();else if(ev.key==="Backspace")val=val.slice(0,-1);else if(ev.key.length===1&&val.length<(kind==="t"?5000:60))val+=ev.key;else return;if(ev.key!=="Enter")dessine();ev.preventDefault();return}if(kind==="t"||kind==="l")return;
 if(kind==="code"&&/^[a-zA-Z ]$/.test(ev.key)){val+=ev.key.toUpperCase();dessine();ev.preventDefault();return}
 if(/^[0-9]$/.test(ev.key)){if(kind!=="cp"||val.length<5)val+=ev.key;dessine();ev.preventDefault()}else if((ev.key===","||ev.key===".")&&kind!=="cp"&&kind!=="tel"){if(val.indexOf(",")<0)val=(val||"0")+",";dessine();ev.preventDefault()}else if(ev.key==="Backspace"){val=val.slice(0,-1);dessine();ev.preventDefault()}else if(ev.key==="Enter"){ok();ev.preventDefault()}},true);
function marque(){if(!actif())return;[].forEach.call(d.querySelectorAll("input:not(.sx-gr):not([data-nogr]),textarea:not(.sx-gr):not([data-nogr]),select:not(.sx-gr):not([data-nogr])"),function(e){var k=genre(e)||((/^(date|time|datetime-local|month)$/.test(e.type)||e.tagName==="SELECT"&&!e.multiple)&&!e.disabled?"dt":null);if(!k||k==="code"||estQ(e)||e.offsetWidth===0||e.closest(".meas,#sx,[data-nogr]"))return;var cs=getComputedStyle(e);if(parseFloat(cs.fontSize)>26)return;e.classList.add("sx-gr");if(k!=="dt"&&e.offsetWidth>=110)e.classList.add("sx-pn")})}
var mq=0;new MutationObserver(function(){if(mq)return;mq=requestAnimationFrame(function(){mq=0;marque()})}).observe(d.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:["class","style","open"]});
if(d.readyState!=="loading")marque();else d.addEventListener("DOMContentLoaded",marque);
window.PCSaisie={ouvre:ouvre,ferme:ferme,marque:marque};
})();
