/* 25/12 (Cyril : « beaucoup trop lent, tout ») : mesuré, 15 conditions de style écrites avec :has() faisaient
   recalculer le style de TOUT l'Espace à chaque petit changement de la page (ajouter un seul élément : ~9 ms sur
   ordinateur, plusieurs dizaines sur téléphone ; ça arrive des dizaines de fois à chaque ouverture, changement de page
   ou fenêtre). Les mêmes conditions sont lues ici, une fois par lot de changements, et posées en classes pcm-… ;
   les règles CSS (rf.css, chantiers.css, depenses.css) lisent ces classes. Même rendu, même priorité des règles. */
(function(){
"use strict";
var d=document,H=d.documentElement;
/* [classe posée, condition complète (avec :has), repère pour trouver vite les éléments concernés (#id, .classe ou BALISE), 1 si la condition regarde les éléments qui suivent] */
var T=[
 ["pcm-xhb", ".xhead:has(> div > button:not([hidden]):not(.xclose))", ".xhead", 0, [".xclose", ".xhead", "@hidden", "BUTTON", "DIV"]],
 ["pcm-fo3", ".fo-tus:has(.fo-tu:nth-child(3))", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pcm-fo4", ".fo-tus:has(.fo-tu:nth-child(4))", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pcm-fo5", ".fo-tus:has(.fo-tu:nth-child(5))", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pcm-fo6", ".fo-tus:has(.fo-tu:nth-child(6))", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pcm-fo2l", ".fo-tus:has(.fo-tu:nth-child(2):last-child)", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pcm-apv", "#x-in:has(> .chs-ap:empty)", "#x-in", 0, ["#x-in", ".chs-ap", "~struct"]],
 ["pcm-apo", "#x-in:has(> .chs-ap:not(:empty))", "#x-in", 0, ["#x-in", ".chs-ap", "~struct"]],
 ["pcm-ro3", "#rfout:has(.rfo-s:nth-child(3))", "#rfout", 0, ["#rfout", ".rfo-s", "~struct"]],
 ["pcm-ph5", ".phv-act:has(> .phv-a:nth-child(5))", ".phv-act", 0, [".phv-a", ".phv-act", "~struct"]],
 ["pcm-chk", ".dp-tg:has(input:checked)", ".dp-tg", 0, [".dp-tg", "INPUT"]],
 ["pcm-vla", "html:has(.vov:not([hidden]) #vov-f:not([hidden]) .vla-ft)", "HTML", 0, ["#vov-f", ".vla-ft", ".vov", "@hidden", "HTML"]],
 ["pcm-pj", "body:has(#f2pj.rfj:not([hidden]))", "BODY", 0, ["#f2pj", ".rfj", "@hidden", "BODY"]],
 ["pcm-f2sc", "#xsheet:has(.f2sc)", "#xsheet", 0, ["#xsheet", ".f2sc"]],
 ["pcm-sfx", ".sheet-foot:has([data-xclose]:only-child)", ".sheet-foot", 0, [".sheet-foot", "@data-xclose", "~struct"]],
 ["pch-0", ".f2ep:has(.ep-e.rc1)", ".f2ep", 0, [".ep-e", ".f2ep", ".rc1"]],
 ["pch-1", ".f2ep:has(.ep-e.da1)", ".f2ep", 0, [".da1", ".ep-e", ".f2ep"]],
 ["pch-2", ".app:has(.ep-e)", ".app", 0, [".app", ".ep-e"]],
 ["pch-3", ".ep-mini:has(b)", ".ep-mini", 0, [".ep-mini", "B"]],
 ["pch-4", ".vov:has(.vlog)", ".vov", 0, [".vlog", ".vov"]],
 ["pch-5", ".app:has(#v-devis:not([hidden]) .dvw-lw.dvfx)", ".app", 0, ["#v-devis", ".app", ".dvfx", ".dvw-lw", "@hidden"]],
 ["pch-6", "#x-in:has(>.chs-4)", "#x-in", 0, ["#x-in", ".chs-4"]],
 ["pch-7", "#x-in:has(>#chs-ff:not([hidden]))", "#x-in", 0, ["#chs-ff", "#x-in", "@hidden"]],
 ["pch-8", "#ch-pane:has(>.cp-seul)", "#ch-pane", 0, ["#ch-pane", ".cp-seul"]],
 ["pch-9", "#ch-pane:has(>.cp-tg)", "#ch-pane", 0, ["#ch-pane", ".cp-tg"]],
 ["pch-10", ".rs-ph:has(>.rs-im)", ".rs-ph", 0, [".rs-im", ".rs-ph"]],
 ["pch-11", ".chw-sous:has(#ch-four.fo-vide)", ".chw-sous", 0, ["#ch-four", ".chw-sous", ".fo-vide"]],
 ["pch-12", "#ch-pane:has(#ch-four.fo-vide)", "#ch-pane", 0, ["#ch-four", "#ch-pane", ".fo-vide"]],
 ["pch-13", ".chw-sous:has(#ch-four.fo-rs)", ".chw-sous", 0, ["#ch-four", ".chw-sous", ".fo-rs"]],
 ["pch-14", "#ch-pane:has(#ch-four.fo-rs)", "#ch-pane", 0, ["#ch-four", "#ch-pane", ".fo-rs"]],
 ["pch-15", "#x-in:has(>.rs-msg)", "#x-in", 0, ["#x-in", ".rs-msg"]],
 ["pch-16", ".sheet-foot:has(.chs-bar)", ".sheet-foot", 0, [".chs-bar", ".sheet-foot"]],
 ["pch-17", ".ch-pane:has(>.rf-rg)", ".ch-pane", 0, [".ch-pane", ".rf-rg"]],
 ["pch-18", "#ch-pane:has(>.chag2)", "#ch-pane", 0, ["#ch-pane", ".chag2"]],
 ["pch-19", "button.rf-mb:has(.rf-br.l0:not(.d))", ".rf-mb", 0, [".d", ".l0", ".rf-br", ".rf-mb", "BUTTON"]],
 ["pch-20", "button.rf-mb:has(.rf-br.l0:not(.f))", ".rf-mb", 0, [".f", ".l0", ".rf-br", ".rf-mb", "BUTTON"]],
 ["pch-21", "button.rf-mb:has(.rf-br.l0)", ".rf-mb", 0, [".l0", ".rf-br", ".rf-mb", "BUTTON"]],
 ["pch-22", "button.rf-mb.rf-on:has(.rf-br.l0)", ".rf-mb", 0, [".l0", ".rf-br", ".rf-mb", ".rf-on", "BUTTON"]],
 ["pch-23", "#ch-pane:has(>.chag-mo)", "#ch-pane", 0, ["#ch-pane", ".chag-mo"]],
 ["pch-24", "#x-in:has(>.ag-cal)", "#x-in", 0, ["#x-in", ".ag-cal"]],
 ["pch-25", ".iv-fm:has(>.fo-rel)", ".iv-fm", 0, [".fo-rel", ".iv-fm"]],
 ["pch-26", ".rs-i:has(>.ch-case)", ".rs-i", 0, [".ch-case", ".rs-i"]],
 ["pch-27", ".phx-t:has(.phx-n)", ".phx-t", 0, [".phx-n", ".phx-t"]],
 ["pch-28", "html.rf.rfpg-on:has(#chx .ch-pane>.rf-rg)", ".rf", 0, ["#chx", ".ch-pane", ".rf", ".rf-rg", ".rfpg-on", "HTML"]],
 ["pch-29", ".cp-tg:has(>.cp-tplan)", ".cp-tg", 0, [".cp-tg", ".cp-tplan"]],
 ["pch-30", ".mt-s:has(input.sx-cible)", ".mt-s", 0, [".mt-s", ".sx-cible", "INPUT"]],
 ["pch-31", "button:has(small)", "BUTTON", 0, ["BUTTON", "SMALL"]],
 ["pch-32", ".clw-ou:has(+.ent-bloc)", ".clw-ou", 1, [".clw-ou", ".ent-bloc"]],
 ["pch-33", "button:has(>svg)", "BUTTON", 0, ["BUTTON", "SVG"]],
 ["pch-34", "button:has(>svg.pic)", "BUTTON", 0, [".pic", "BUTTON", "SVG"]],
 ["pch-35", ".ph-h:has(+ nav.secs)", ".ph-h", 1, [".ph-h", ".secs", "NAV"]],
 ["pch-36", "nav.secs:has(+ .rfd)", ".secs", 1, [".rfd", ".secs", "NAV"]],
 ["pch-37", ".cf-li:has(+.fvw-gt)", ".cf-li", 1, [".cf-li", ".fvw-gt"]],
 ["pch-38", "#v-devis:has([data-dvseg=pre][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-dvseg"]],
 ["pch-39", "#v-devis:has([data-dvseg=four][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-dvseg"]],
 ["pch-40", "#v-devis:has([data-dvseg=val][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-dvseg"]],
 ["pch-41", "#v-factures:has([data-cseg=fa][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-cseg"]],
 ["pch-42", "#v-factures:has([data-cseg=ac][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-cseg"]],
 ["pch-43", "#v-factures:has([data-cseg=rc][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-cseg"]],
 ["pch-44", "#v-factures:has([data-vfseg=env][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-vfseg"]],
 ["pch-45", "#v-factures:has([data-vfseg=att][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-vfseg"]],
 ["pch-46", "#v-factures:has([data-vfseg=pay][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-vfseg"]],
 ["pch-47", "#v-factures:has([data-vfseg=aut][aria-selected=true])", "#v-factures", 0, ["#v-factures", "@aria-selected", "@data-vfseg"]],
 ["pch-48", "#v-devis:has([data-vdseg=env][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-vdseg"]],
 ["pch-49", "#v-devis:has([data-vdseg=sent][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-vdseg"]],
 ["pch-50", "#v-devis:has([data-vdseg=acc][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-vdseg"]],
 ["pch-51", "#v-devis:has([data-vdseg=ref][aria-selected=true])", "#v-devis", 0, ["#v-devis", "@aria-selected", "@data-vdseg"]],
 ["pch-52", ".jr-ok:has(>[data-cadfin]:only-child)", ".jr-ok", 0, [".jr-ok", "@data-cadfin", "~struct"]],
 ["pch-53", ".pi-w:has(.ce)", ".pi-w", 0, [".ce", ".pi-w"]],
 ["pch-54", ".sheet-foot:has(.btn:not([data-pllist]))", ".sheet-foot", 0, [".btn", ".sheet-foot", "@data-pllist"]],
 ["pch-55", ".jr-row:has(>[data-vhd])", ".jr-row", 0, [".jr-row", "@data-vhd"]],
 ["pch-56", "#clbanner:has(>#clb-b:not([hidden]))", "#clbanner", 0, ["#clb-b", "#clbanner", "@hidden"]],
 ["pch-57", "body:has(#opp:not([hidden]))", "BODY", 0, ["#opp", "@hidden", "BODY"]],
 ["pch-58", "body:has(#sheet:not([hidden]))", "BODY", 0, ["#sheet", "@hidden", "BODY"]],
 ["pch-59", "g:has(>.pcm-peak)", "G", 0, [".pcm-peak", "G"]],
 ["pch-60", ".plw-w:has(>.pv[hidden])", ".plw-w", 0, [".plw-w", ".pv", "@hidden"]],
 ["pch-61", ".sec-h.pr-fam:has(+.cf-l:last-of-type)", ".sec-h", 1, [".cf-l", ".pr-fam", ".sec-h", "~struct"]],
 ["pch-62", ".pr-cont:has(+.prf-soit)", ".pr-cont", 1, [".pr-cont", ".prf-soit"]],
 ["pch-63", ".courbe:has(.pt.on)", ".courbe", 0, [".courbe", ".on", ".pt"]],
 ["pch-64", "div:has(>h1)", "DIV", 0, ["DIV", "H1"]],
 ["pch-65", "body:has(.view.rfpg.rf-act)", "BODY", 0, [".rf-act", ".rfpg", ".view", "BODY"]],
 ["pch-66", ".col:has(.chrow)", ".col", 0, [".chrow", ".col"]],
 ["pch-67", ".view.rfpg.rf-act:has(#rfpgc)", ".view", 0, ["#rfpgc", ".rf-act", ".rfpg", ".view"]],
 ["pch-68", "span:has(svg)", "SPAN", 0, ["SPAN", "SVG"]],
 ["pch-69", ".vov:has(.vla)", ".vov", 0, [".vla", ".vov"]],
 ["pch-70", "#vov-f:has(.vla-ft)", "#vov-f", 0, ["#vov-f", ".vla-ft"]],
 ["pch-71", "#v-devis.view.rfpg.rf-act:has(#vd .dvw-lw)", "#v-devis", 0, ["#v-devis", "#vd", ".dvw-lw", ".rf-act", ".rfpg", ".view"]],
 ["pch-72", ".bc-lu:has(.bc-ck)", ".bc-lu", 0, [".bc-ck", ".bc-lu"]],
 ["pch-73", ".card:has(>.ch-new)", ".card", 0, [".card", ".ch-new"]],
 ["pch-74", "#x-in.rg-rf:has(.rg-home)", "#x-in", 0, ["#x-in", ".rg-home", ".rg-rf"]],
 ["pch-75", ".xhead:has(#x-back:not([hidden]))", ".xhead", 0, ["#x-back", ".xhead", "@hidden"]],
 ["pch-76", "#vov-b:has(.vlog)", "#vov-b", 0, ["#vov-b", ".vlog"]],
 ["pch-77", ".pcov:has(.vlog)", ".pcov", 0, [".pcov", ".vlog"]],
 ["pch-78", "#xsheet:has(.dp-cpt)", "#xsheet", 0, ["#xsheet", ".dp-cpt"]],
 ["pch-79", "#x-in:has(.dp-cpt)", "#x-in", 0, ["#x-in", ".dp-cpt"]],
 ["pch-80", "#x-in:has(.mo-ul)", "#x-in", 0, ["#x-in", ".mo-ul"]],
 ["pch-81", ".card:has(>.mo-ul)", ".card", 0, [".card", ".mo-ul"]],
 ["pch-82", ".card:has(>.mo-p)", ".card", 0, [".card", ".mo-p"]],
 ["pch-83", "div:has(h1)", "DIV", 0, ["DIV", "H1"]],
 ["pch-84", ".chw-sous:has(.chag)", ".chw-sous", 0, [".chag", ".chw-sous"]],
 ["pch-85", ".fo-tus:has(.fo-tu:only-child)", ".fo-tus", 0, [".fo-tu", ".fo-tus", "~struct"]],
 ["pch-86", "#ch-pane:has(.ch-dl)", "#ch-pane", 0, ["#ch-pane", ".ch-dl"]],
 ["pch-87", "#ch-pane:has(.ch-dos)", "#ch-pane", 0, ["#ch-pane", ".ch-dos"]],
 ["pch-88", "#x-in.rg-rf:has(>.rg-home:not([data-o]))", "#x-in", 0, ["#x-in", ".rg-home", ".rg-rf", "@data-o"]],
 ["pch-89", "#x-in:has(>.f2ep>#ep-creer)", "#x-in", 0, ["#ep-creer", "#x-in", ".f2ep"]],
 ["pch-90", ".f2ep:has(>#ep-creer)", ".f2ep", 0, ["#ep-creer", ".f2ep"]],
 ["pch-91", "button.rf-mb.rf-on:has(.rf-br)", ".rf-mb", 0, [".rf-br", ".rf-mb", ".rf-on", "BUTTON"]],
 ["pch-92", "#x-in:has(>.pl-tu)", "#x-in", 0, ["#x-in", ".pl-tu"]],
 ["pch-93", ".sheet-foot.rf-pied:has(>.rfpd-s:nth-of-type(3))", ".sheet-foot", 0, [".rf-pied", ".rfpd-s", ".sheet-foot", "~struct"]],
 ["pch-94", "#xsheet:has(>.sheet-foot .chs-bar)", "#xsheet", 0, ["#xsheet", ".chs-bar", ".sheet-foot"]],
 ["pch-95", ".rfd:has(~.rf-bmr.l1)", ".rfd", 1, [".l1", ".rf-bmr", ".rfd"]],
 ["pch-96", ".rf-bm:has(.rf-bmr.l1)", ".rf-bm", 0, [".l1", ".rf-bm", ".rf-bmr"]],
 ["pch-97", ".ch-pane:has(>.trw-av)", ".ch-pane", 0, [".ch-pane", ".trw-av"]],
 ["pch-98", ".rf-sm:has(.pc-optm)", ".rf-sm", 0, [".pc-optm", ".rf-sm"]],
 ["pch-99", "button.pk:has(~button[hidden]:last-child)", ".pk", 1, [".pk", "@hidden", "BUTTON", "~struct"]],
 ["pch-100", "button.pk:has(~button:not([hidden]))", ".pk", 1, [".pk", "@hidden", "BUTTON"]],
 ["pch-101", ".chrow:has(.pill.ok)", ".chrow", 0, [".chrow", ".ok", ".pill"]],
 ["pch-102", ".chrow:has(.pill.grey)", ".chrow", 0, [".chrow", ".grey", ".pill"]],
 ["pch-103", ".col:has(>.chrow)", ".col", 0, [".chrow", ".col"]],
 ["pch-104", "html:has(.v2-ndw)", "HTML", 0, [".v2-ndw", "HTML"]]];
var IDX={};T.forEach(function(t){(IDX[t[2]]=IDX[t[2]]||[]).push(t)});
/* 25/12 bulle du nouvel Espace : ses éléments ne reçoivent jamais les marques de l'ancien (aucune de ses règles n'est pour eux) */
var BUL="#v2,.v2-mc";function cl(e,c,on){if(on&&e!==H&&e.closest&&e.closest(BUL))on=false;if(e.classList.contains(c)!==on)e.classList.toggle(c,on)}
function regle(e,t){var on=false;try{on=e.matches(t[1])}catch(_){}cl(e,t[0],on)}
function pour(e,f){if(e.id&&IDX["#"+e.id])f(IDX["#"+e.id]);var c=e.classList;for(var i=0;i<c.length;i++)if(IDX["."+c[i]])f(IDX["."+c[i]]);if(IDX[e.tagName])f(IDX[e.tagName])}
/* tout l'Espace (au départ) */
function tout(){for(var i=0;i<T.length;i++){var t=T[i],L;try{L=d.querySelectorAll(t[1])}catch(_){continue}var A=d.getElementsByClassName(t[0]);for(var j=A.length-1;j>=0;j--)if([].indexOf.call(L,A[j])<0)A[j].classList.remove(t[0]);for(var k=0;k<L.length;k++)cl(L[k],t[0],true)}}
/* après des changements : seulement les conditions qui parlent de ce qui a changé (ses classes, son id, sa balise, l'attribut touché) */
var AT={};T.forEach(function(t){t[4].forEach(function(k){(AT[k]=AT[k]||[]).push(t)})});
var K=new Set(),AN=new Map(),AD=new Map(),prevu=false,SANS=T.filter(function(t){return !t[4].length});
function veut(k){var L=AT[k];if(L)for(var i=0;i<L.length;i++)K.add(L[i])}
function de(e){if(!e||e.nodeType!==1)return;if(e.id)veut("#"+e.id);var c=e.classList;for(var i=0;i<c.length;i++)veut("."+c[i]);veut(e.tagName.toUpperCase());var A=e.attributes;for(var j=0;j<A.length;j++)if(AT["@"+A[j].name])veut("@"+A[j].name)}
function arbre(n){if(n.nodeType!==1)return;de(n);if(n.firstElementChild){var L=n.getElementsByTagName("*");for(var i=0;i<L.length;i++)de(L[i])}}
/* les conditions trouvées sont rattachées à l'élément touché : on ne regarde que lui et ses parents */
function ici(e){if(!K.size||!e||e.nodeType!==1){K=new Set();return}var S=AN.get(e);if(!S)AN.set(e,K);else K.forEach(function(t){S.add(t)});K=new Set();if(!prevu){prevu=true;Promise.resolve().then(passe)}}
/* éléments ajoutés : eux et tout ce qu'ils contiennent, plus leurs frères d'avant pour les règles « + » et « ~ » */
function neuf(a,S){if(!a||a.nodeType!==1||!S.size)return;var X=AD.get(a);if(!X)AD.set(a,new Set(S));else S.forEach(function(t){X.add(t)})}
function teste(e,t){var m;try{m=e.matches(t[1])}catch(_){return}cl(e,t[0],m)}
/* 25/12 sous le nouvel Espace (html.v2 sans fenêtre d'avant), les pages d'avant (.app .view) sont cachées : leurs marques attendent
   (moins de travail à chaque changement de page sur un téléphone lent) et sont posées dès qu'une fenêtre d'avant s'affiche (v2-fen) */
var DN=new Map(),DA=new Map();function cache(){var c=H.classList;return c.contains("v2")&&!c.contains("v2-fen")}
function garde(Q,a,S){var X=Q.get(a);if(!X)Q.set(a,new Set(S));else S.forEach(function(t){X.add(t)})}
function rattrape(){if(!DN.size&&!DA.size)return;DN.forEach(function(S,a){garde(AN,a,S)});DA.forEach(function(S,a){garde(AD,a,S)});DN=new Map();DA=new Map();if(!prevu){prevu=true;Promise.resolve().then(passe)}}
function dansVue(a){return a.closest&&!!a.closest("body>.app .view")}
function passe(){prevu=false;var M=AN;AN=new Map();var vu=new Map(),CA=cache();
  if(CA){var HA=new Map();M.forEach(function(S,a){if(dansVue(a)){garde(DN,a,S);M.delete(a);var up=a.closest(".view").parentElement;if(up)garde(HA,up,S)}});HA.forEach(function(S,a){garde(M,a,S)});/* les parents hors de la page (body, html) sont faits tout de suite */AD.forEach(function(S,a){if(dansVue(a)){garde(DA,a,S);AD.delete(a)}})}
  M.forEach(function(S,a){if(!a.isConnected)return;var L=[];S.forEach(function(t){L.push(t)});for(var x=0;x<SANS.length;x++)L.push(SANS[x]);
    for(var e=a,n=0;e&&e.nodeType===1;e=e.parentElement,n++){var V=vu.get(e);if(!V)vu.set(e,V=new Set());
      for(var i=0;i<L.length;i++){var t=L[i];if(V.has(t))continue;V.add(t);teste(e,t);
        if(t[3]&&n<2)for(var p=e.previousElementSibling,k=0;p&&k<40;p=p.previousElementSibling,k++)teste(p,t)}}});
  AD.forEach(function(S,a){if(!a.isConnected)return;S.forEach(function(t){var Q;try{Q=a.querySelectorAll(t[1])}catch(_){return}var A=a.getElementsByClassName(t[0]),Z=new Set(Q);
    for(var j=A.length-1;j>=0;j--)if(!Z.has(A[j]))A[j].classList.remove(t[0]);for(var k=0;k<Q.length;k++)cl(Q[k],t[0],true);teste(a,t);
    if(t[3])for(var p=a.previousElementSibling,k2=0;p&&k2<40;p=p.previousElementSibling,k2++)teste(p,t)})});AD=new Map()}
window.PCHASM=tout;window.PCHASR=rattrape;window.PCHAST=T;
var MO=window.PCMutationObserverOrig||window.MutationObserver;
/* 31/12 nouvel Espace détaché : ce qui change DANS le nouvel Espace (#v2) n'est jamais marqué (bulle) ; seules les conditions
   qui parlent du nouvel Espace (une seule : html:has(.v2-ndw), posée sur <html>) sont regardées, sur <html> : plus de travail de l'ancien à chaque geste */
var V2R=T.filter(function(t){return t[4].some(function(k){return /v2/.test(k)})}),V2E=null;
function dansV2(t){if(!V2E||!V2E.isConnected)V2E=d.getElementById("v2");return !!(V2E&&t&&V2E!==t&&V2E.contains(t))}
var mo=new MO(function(R){if((DN.size||DA.size)&&!cache())rattrape();for(var i=0;i<R.length;i++){var r=R[i],t=r.target;
  if(dansV2(t)){if(V2R.length&&(r.type==="childList"||(r.type==="attributes"&&r.attributeName==="class"))){for(var w=0;w<V2R.length;w++)K.add(V2R[w]);ici(H)}continue}
  if(r.type==="attributes"){var an=r.attributeName;if(an==="style")continue;
    if(an==="class"){var o=String(r.oldValue||"").split(/\s+/),c=t.classList,ch=false;o.forEach(function(x){if(x&&!/^pc[mh]-/.test(x)&&!c.contains(x)){veut("."+x);ch=true}});for(var q=0;q<c.length;q++)if(!/^pc[mh]-/.test(c[q])&&o.indexOf(c[q])<0){veut("."+c[q]);ch=true}if(!ch)continue;de(t);neuf(t,K)}
    else{veut("@"+an);de(t)}neuf(t,K);ici(t)}
  else if(r.type==="characterData"){var p=t.parentElement;if(p){de(p);veut("~struct");ici(p)}}
  else{de(t);if(r.addedNodes.length||r.removedNodes.length)veut("~struct");for(var j=0;j<r.addedNodes.length;j++)arbre(r.addedNodes[j]);for(var k=0;k<r.removedNodes.length;k++)arbre(r.removedNodes[k]);
    if(K.size){for(var j2=0;j2<r.addedNodes.length;j2++)neuf(r.addedNodes[j2],K);var ps=r.previousSibling;while(ps&&ps.nodeType!==1)ps=ps.previousSibling;if(ps)neuf(ps,K)}ici(t)}}});
/* pendant la lecture de la page, rien à suivre : tout est marqué d'un coup quand elle est lue, puis on suit les changements */
function suit(){mo.observe(H,{childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true})}
/* une case cochée ne change pas la page : on la regarde quand on touche */
function ev(e){var t=e.target;if(t&&t.nodeType===1){de(t);veut("INPUT");ici(t)}}d.addEventListener("change",ev,true);d.addEventListener("click",ev,true);d.addEventListener("input",ev,true);
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",function(){tout();suit()});else{tout();suit()}
})();
