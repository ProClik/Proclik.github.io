/* ProClik · Espace branché sur les vraies demandes (GHL), à travers le service sécurisé ProClik (Cloudflare).
   Aucune clé ici : l'artisan tape son code d'accès une fois, le service renvoie un jeton gardé sur l'appareil.
   Lien direct d'une demande (e-mail d'alerte) : espace/#c=<identifiant du contact GHL>.
   Sans adresse de service (config.js) ou sans connexion, l'Espace reste en mode démo. */
(function(){
'use strict';
var SERVICE=String(window.PC_SERVICE||'').replace(/\/+$/,'');
if(!/^https:\/\/[a-z0-9.-]+$/i.test(SERVICE))SERVICE='';
var KJ='pc-vrai-jeton',KA='pc-vrai-artisan',KL='pc-vrai-liste';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var lsG=function(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
var lsS=function(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
/* Aperçu par l'Admin (#apercu=…) : lecture seule, 1 heure, gardé dans cet onglet seulement (ne touche pas à la connexion de l'appareil). */
var AP=(function(){var m=/[#&]apercu=([A-Za-z0-9_.-]{20,})/.exec(location.hash);if(m){try{sessionStorage.setItem('pc-apercu','1');sessionStorage.setItem('ap:pc-vrai-jeton',JSON.stringify(m[1]));sessionStorage.removeItem('ap:pc-vrai-artisan');sessionStorage.removeItem('ap:pc-vrai-liste');history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
 try{return sessionStorage.getItem('pc-apercu')==='1'}catch(e){return false}})();
if(AP){var AK={'pc-vrai-jeton':1,'pc-vrai-artisan':1,'pc-vrai-liste':1},g0=lsG,s0=lsS;
 lsG=function(k){if(AK[k]){try{return JSON.parse(sessionStorage.getItem('ap:'+k)||'null')}catch(e){return null}}return g0(k)};
 lsS=function(k,v){if(AK[k]){try{v==null?sessionStorage.removeItem('ap:'+k):sessionStorage.setItem('ap:'+k,JSON.stringify(v))}catch(e){}return}s0(k,v)}}
/* Retouches du pré-devis gardées dans le compte (Cyril 26/11) : chaque retouche (pc-lg-…, pc-rt-…) part aussi au service,
   1,5 s après la dernière ; en ouvrant la demande sur un autre appareil, la plus récente est reprise. Rien en aperçu Admin. */
var RTS={};
(function(){var s1=lsS;lsS=function(k,v){s1(k,v);var m=/^pc-(lg|rt)-([A-Za-z0-9_-]{6,64})$/.exec(k);if(!m||AP||RTS.calme)return;var id=m[2];s1('pc-rtt-'+id,Date.now());clearTimeout(RTS[id]);RTS[id]=setTimeout(function(){rtEnvoyer(id)},1500)}})();
function rtEnvoyer(id){var lg=lsG('pc-lg-'+id),rt=lsG('pc-rt-'+id),t=lsG('pc-rtt-'+id)||Date.now();api('/espace/retouches',{method:'POST',body:{contact:id,retouches:lg||rt?{lg:lg,rt:rt,t:t}:null}}).catch(function(){/* hors ligne : repart à la prochaine retouche */})}
function rtRecevoir(d){var id=d&&d.contact&&d.contact.id;if(!id||AP||!('retouches' in d))return;var r=d.retouches,t=+lsG('pc-rtt-'+id)||0;
 if(!r){if(!t&&(lsG('pc-lg-'+id)||lsG('pc-rt-'+id)))rtEnvoyer(id);return}
 if(!(+r.t>t))return;RTS.calme=1;lsS('pc-lg-'+id,r.lg||null);lsS('pc-rt-'+id,r.rt||null);RTS.calme=0;lsS('pc-rtt-'+id,+r.t)}
function quitterApercu(){try{['pc-apercu','ap:pc-vrai-jeton','ap:pc-vrai-artisan','ap:pc-vrai-liste'].forEach(function(k){sessionStorage.removeItem(k)})}catch(e){}location.reload()}
var eur=function(n,d){return n==null?'—':Number(n).toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:d||2})+' €'};
var qte=function(n){return n==null?'':String(n).replace('.',',')};
function quand(iso){if(!iso)return '';var d=new Date(iso);if(isNaN(d))return '';var now=new Date(),j=Math.round((new Date(now.toDateString())-new Date(d.toDateString()))/864e5),h=d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':',' h ');
 return j===0?'aujourd\'hui, '+h:j===1?'hier, '+h:j<7?d.toLocaleDateString('fr-FR',{weekday:'long'})+', '+h:d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
var valider=function(nom){return /valider/i.test(nom||'')};

/* ---------- styles du mode réel ---------- */
var css=document.createElement('style');
css.textContent=[
'html.pcvrai #v-devis>.grid2{display:block}',
'html.pcvrai #v-devis>.grid2>.col>*:not(#vd),html.pcvrai #dright{display:none!important}',
'html.pcvrai #todo,html.pcvrai .today,html.pcvrai #v-accueil .pcq-h,html.pcvrai #v-accueil .pcq,html.pcvrai #v-accueil .bilan{display:none!important}',
'html.pcvrai .chip-demo{background:var(--turq-bg);color:var(--turq-ink)}',
'.vexemple{margin:0 0 12px;padding:10px 14px;border-radius:14px;background:var(--cor-bg);color:var(--cor-ink);font-size:13.5px}',
'.vco{margin:0 0 14px;padding:12px 14px;border-radius:16px;background:var(--card);box-shadow:var(--shadow);display:flex;gap:12px;align-items:center;flex-wrap:wrap}',
'.vco span{flex:1 1 200px;font-size:13.5px;color:var(--muted)}.vco b{color:var(--fg)}',
'.vl{display:grid;gap:10px}',
'.vcw{display:flex;gap:8px;align-items:stretch}.vcw>.vcard{flex:1;min-width:0}',
'.vcsup{appearance:none;flex:none;width:44px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:#C2413B;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}',
':root[data-theme="dark"] .vcsup{color:#FF8A80}',
'.vcard{appearance:none;text-align:left;width:100%;border:1.5px solid var(--line);background:var(--card);color:var(--fg);border-radius:16px;padding:12px 14px;display:grid;gap:6px;font:inherit;cursor:pointer}',
'.vcard.vav{border-color:var(--turq);box-shadow:0 0 0 3px rgba(46,230,200,.16)}',
'.vcard .r{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}',
'.vcard[disabled]{opacity:.6;cursor:default}.vp[hidden]{display:none}',
'.vcard b{font-size:15.5px}.vcard small{display:block;color:var(--muted);font-size:12.5px}',
'.vamt{font-size:20px;font-weight:800;letter-spacing:-.3px}.vamt small{display:inline;font-size:12px;margin-left:4px}',
'.vp{font-size:11.5px;font-weight:800;padding:4px 9px;border-radius:999px;white-space:nowrap;background:var(--soft);color:var(--muted)}',
'.vp.t{background:var(--turq-bg);color:var(--turq-ink)}.vp.w{background:var(--warn-bg);color:var(--warn)}',
'.vh{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:6px 0 8px}.vh h2{margin:0;font-size:18px}.vh span{font-size:12.5px;color:var(--muted)}',
'.vst{font-size:13.5px;color:var(--muted);padding:6px 2px}',
'.vbtn{appearance:none;border:0;border-radius:12px;padding:11px 16px;font:800 14.5px var(--f);cursor:pointer;background:var(--soft);color:var(--fg);min-height:44px}',
'.vbtn.go{background:var(--nuit);color:#fff}html[data-theme="dark"] .vbtn.go{background:var(--turq);color:#0B1226}',
'@media (prefers-color-scheme:dark){html:not([data-theme="light"]) .vbtn.go{background:var(--turq);color:#0B1226}}',
'.vbtn.sm{padding:8px 12px;min-height:36px;font-size:13px}.vbtn[disabled]{opacity:.5}',
'.vov .pcbody{gap:12px}.vov .card{background:var(--card);border-radius:16px;padding:14px;box-shadow:var(--shadow)}',
'.vsec h3{margin:0 0 8px;font-size:15px}.vkv{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:14px}.vkv span{color:var(--muted)}.vmp{margin:10px 0 4px}.vmp>small{color:var(--muted,#8A93A6)}.vmn{margin:4px 0;font-style:italic;color:var(--muted,#8A93A6)}.vmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:6px}.vmf{margin:0;padding:8px;border-radius:12px;background:var(--bg,#EEF0F5);color:var(--fg,#262628)}.vmf-s{width:100%;height:auto;display:block}.vmf ul{list-style:none;margin:6px 0 0;padding:0;font-size:12.5px;display:grid;gap:2px}.vmf li i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px}.vmf li small{color:var(--muted,#8A93A6)}.vph{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.vph a{display:block;aspect-ratio:1;border-radius:10px;overflow:hidden;background:var(--line,#2a3140)}.vph img{width:100%;height:100%;object-fit:cover;display:block}',
'.vli{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 0;border-top:1px solid var(--line);font-size:14px}.vli:first-child{border-top:0}',
'.vli small{grid-column:1/-1;color:var(--muted);font-size:12.5px}.vli .x{font-weight:800;white-space:nowrap}.vli.vv{background:var(--warn-bg);margin:0 -8px;padding:8px;border-radius:10px}',
'.vedit{width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:inherit;cursor:pointer}.vedit:first-of-type{border-top:0}',
'.vform{display:grid;gap:12px}.vform label{display:grid;gap:6px;font-size:13.5px;font-weight:700}.vform input,.vform select,.vform textarea{width:100%;min-height:46px;padding:10px 12px;border-radius:12px;font-family:inherit;font-size:15px;font-weight:600;color:inherit;border:1px solid var(--line)}.vrow{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
'.vbtn.arme{color:var(--cor-ink)}.vbtn.go.varm{box-shadow:0 0 0 2px var(--acc,#A8823F)}',
'details.vd>summary{cursor:pointer;font-weight:700}details.vd>.card{box-shadow:none;margin:10px 0 0;padding:0;background:none}',
'.vtot{display:grid;grid-template-columns:1fr auto;gap:4px 10px;font-size:14px}.vtot .big{font-size:18px;font-weight:800}',
'.vul{margin:0;padding-left:18px;display:grid;gap:4px;font-size:14px}',
'.vlm summary{list-style:none;display:flex;align-items:baseline;gap:10px;cursor:pointer;font-weight:700;font-size:15.5px}.vlm summary::-webkit-details-marker{display:none}.vlm summary small{color:var(--muted);font-weight:600;font-size:12.5px}.vlm-i{display:grid;grid-template-columns:auto auto 1fr;gap:10px;align-items:baseline;padding:9px 2px;border-top:1px solid var(--line);font-size:14px;cursor:pointer}.vlm-i input{width:20px;height:20px;align-self:center;accent-color:var(--acc,#262628)}.vlm-i b{white-space:nowrap}.vlm-i.ok span,.vlm-i.ok b{text-decoration:line-through;color:var(--muted)}',
'.vctl{margin-top:10px;border-radius:12px;background:color-mix(in srgb,#2E7D4F 12%,transparent);padding:8px 12px}.vctl-pb{background:color-mix(in srgb,#C2410C 12%,transparent)}.vctl summary{list-style:none;display:flex;align-items:center;gap:10px;cursor:pointer}.vctl summary::-webkit-details-marker{display:none}',
'.vctl summary i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff;background:#2E7D4F}.vctl-pb summary i{background:#C2410C}.vctl summary span{display:grid;font-weight:700;font-size:14.5px}.vctl summary small{font-weight:500;font-size:12.5px;color:var(--muted)}.vctl .vul{margin-top:8px;font-size:13px;list-style:none;padding-left:4px}',
'.vbtns{display:flex;gap:8px;flex-wrap:wrap}',
'.vpre{white-space:pre-wrap;font:13px/1.5 var(--mono);margin:0}',
'.vlog{display:grid;gap:10px}.vlog input{font:600 17px var(--f);padding:12px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--bg);color:var(--fg);width:100%}',
'.verr{color:var(--cor-ink);background:var(--cor-bg);border-radius:12px;padding:8px 12px;font-size:13.5px}.verr:empty{display:none}',
'.vfoot .vbtn.go{flex:2 1 200px}.vfoot{display:flex;gap:8px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);background:var(--card);flex-wrap:wrap}.vfoot .vbtn{flex:1 1 140px}',
'details.vd summary{cursor:pointer;font-weight:700;font-size:14px}',
/* Devis plus clair (Cyril, 2/11) : un menu en haut de la demande, des parties nettes, « Modifier » visible, alerte fournisseur */
'html.pcvrai #vd .vnew{margin:12px 0 4px}html.pcvrai #vd .vnew .ic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}',
'.vmenu{margin:0 0 2px;padding:2px 0 6px}html body .vmenu .dv-seg{display:grid;gap:4px;padding:5px}html body .vmenu .dv-seg button{padding:8px 2px 7px;font-size:11.5px;justify-content:flex-start}html body .vmenu .dv-seg button span{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.15;text-align:center;font-size:11.5px}',
'.dv-seg button i.r{background:#D9534F}.vmenu .dv-seg button svg{width:22px;height:22px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
'.vpan{display:grid;gap:12px}.vpan[hidden]{display:none}',
'.vtotc .vtot1{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.vtot1>span{font-size:13.5px;color:var(--muted);font-weight:700}.vtot1>b{font-size:26px;font-weight:800;letter-spacing:-.4px}',
'.vverif h3{display:flex;gap:8px;align-items:baseline}details.vgrp{border-top:1px solid var(--line);padding:2px 0}details.vgrp>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 0;font-weight:800;font-size:15px}details.vgrp>summary::-webkit-details-marker{display:none}.vgi{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--cx,var(--bg));box-shadow:var(--in)}.vgi svg *{fill:none!important}.vgi svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.vgn{margin-left:auto;min-width:24px;height:24px;padding:0 7px;border-radius:999px;display:grid;place-items:center;font-size:12px;font-weight:800;color:#fff;background:#C2552E}.vgn.ok{background:#2F7D5B}',
'.vq{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:start;padding:10px 0;border-top:1px dashed var(--line)}.vq label{display:grid;gap:4px;cursor:pointer}.vq label b{font-size:14.5px;font-weight:700;line-height:1.35}.vq.fait label b{color:var(--muted);text-decoration:line-through}.vchip{justify-self:start;font-size:12px;font-weight:700;color:var(--muted);border:1px solid var(--line);border-radius:999px;padding:2px 9px}.vchip.z{color:#C2552E;border-color:#C2552E}',
'.vtick{appearance:none;-webkit-appearance:none;width:26px;height:26px;margin:1px 0 0;border-radius:50%;border:1.5px solid var(--line);background:var(--cx,var(--bg));box-shadow:var(--in);cursor:pointer;display:grid;place-items:center}.vtick:checked{background:#2F7D5B;border-color:#2F7D5B}.vtick:checked::after{content:"";width:9px;height:5px;border:2.5px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}',
'.vmod2{appearance:none;cursor:pointer;min-height:36px;font:800 12.5px var(--f,inherit);padding:7px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--accx,var(--fg))}details.vmsg{padding:4px 0 10px}details.vmsg>summary{list-style:none;display:flex;justify-content:center;width:100%}details.vmsg>summary::-webkit-details-marker{display:none}details.vmsg textarea{width:100%;margin:10px 0 8px;font:500 14px var(--f,inherit);padding:10px 12px;border-radius:14px;border:1px solid var(--line);background:var(--cx,var(--bg));color:var(--fg)}',
'details.vcomm>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px}details.vcomm>summary::-webkit-details-marker{display:none}.vred{flex:none;font:800 12px var(--f,inherit);padding:7px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--fg)}.vred::after{content:"Afficher"}details.vcomm[open] .vred::after{content:"Réduire"}',
'.vtotc details.vd{margin-top:8px}.vtotc details.vd>summary{font-size:13px;color:var(--muted)}',
'.vpart-h{display:grid;gap:2px;margin:0 0 6px}.vpart-h h3{margin:0}.vpart-h small{font-size:12.5px;color:var(--muted)}',
'.vtrv-g{border-bottom:1px solid var(--line)}.vtrv-g>summary{list-style:none;display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:12px 0;cursor:pointer}.vtrv-g>summary::-webkit-details-marker{display:none}.vtrv-g>summary b{font-size:15.5px}.vtrv-g>summary>span{font-weight:800;font-size:17px;white-space:nowrap;align-self:center;grid-row:1/span 2;grid-column:2;color:var(--fg)}.vtrv-g>summary i{grid-column:1!important}.vtrv-g>summary i{font-style:normal;font-size:12.5px;color:var(--muted);grid-column:1/-1}.vtrv-g>summary b::before{content:"›";display:inline-block;width:14px;transition:transform .2s;opacity:.6}.vtrv-g[open]>summary b::before{transform:rotate(90deg)}',
'.vtrv-k{margin:2px 0 2px;font-size:12px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}.vtrv-l{display:flex;width:100%;gap:10px;align-items:baseline;text-align:left;padding:8px 0;border:0;border-top:1px dashed var(--line);background:none;color:var(--fg);font:inherit;font-size:14px;cursor:pointer}.vtrv-l>span{flex:1;min-width:0}.vtrv-l small{display:block;font-size:12px;color:var(--muted)}.vtrv-l>b{white-space:nowrap;font-size:13.5px;font-weight:500;color:var(--muted)}.vtrv-g[open]{padding-bottom:10px}.vtrv-d{display:flex;justify-content:space-between;padding:12px 0 0;font-size:14px}.vtrv-d b{font-weight:800}.vtrv-t{position:sticky;bottom:-16px;z-index:2;display:flex;justify-content:space-between;align-items:baseline;margin:12px -14px -14px;padding:12px 14px 30px;border-top:2px solid currentColor;border-radius:0 0 16px 16px;background:var(--card,#fff);box-shadow:0 -8px 16px -10px rgba(0,0,0,.25);font-size:17px;font-weight:800}.vtrv-t b{font-size:22px}',
'.vm2{font-weight:800;color:var(--fg)}',
'.vgt-h span small,.vtrv-g>summary span small{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);text-align:right;line-height:1.1}.vtot-g{display:flex;justify-content:space-between;gap:10px;margin:4px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--fg) 6%,transparent);font-size:14px;font-weight:700}.vtot-g b{font-weight:800;white-space:nowrap}',
'.vpart .vtrv-t{margin:12px -14px 10px;padding-bottom:28px;border-radius:0}.vtrv .vtrv-t{margin:12px -14px 0;padding:12px 14px 14px;border-radius:0}.vtrv .vtrv-s{margin-top:6px}.vtrv-t b{white-space:nowrap}.vtrv-t{flex-wrap:wrap}.vnw{white-space:nowrap}.vpc{margin:12px 0 0;padding:14px;border-radius:16px;background:color-mix(in srgb,var(--fg) 5%,transparent)}.vpc-h{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}.vpc-h b{font-size:15.5px}.vpc-h small{color:var(--muted);font-weight:600;font-size:13px}.vpc-b{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-top:10px}.vpc-o{min-height:44px;border:0;border-radius:12px;background:var(--card,#fff);color:var(--fg);font:inherit;font-weight:800;font-size:13.5px;box-shadow:var(--n1-pk,0 1px 3px rgba(0,0,0,.12));cursor:pointer;padding:0 2px}.vpc-o.on{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vpc-x{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;font-weight:700;font-size:14px}.vpc-x small{display:block;color:var(--muted);font-weight:600;font-size:12.5px}.vpc-x>span:last-child{white-space:nowrap}.vpc-m{display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:6px;margin-top:10px}.vpc-m>div{padding:10px;border-radius:12px;background:var(--card,#fff)}.vpc-m small{display:block;font-size:11.5px;font-weight:700;color:var(--muted);line-height:1.25}.vpc-m b{display:block;font-size:15px;font-weight:800;margin:2px 0;white-space:nowrap}.vpc-m .on{box-shadow:inset 0 0 0 2px #D4B483}.vpc-m .on b{font-size:17px}html.vfj-top #xsheet{z-index:10001}html.vfj-top #xscrim{z-index:10000}.vpc-e{position:relative;margin-top:10px;padding:6px 12px 8px;border-radius:12px;background:var(--card,#fff)}.vpc-l{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:6px 0;font-size:14.5px}.vpc-l>b{white-space:nowrap;font-weight:700}.vpc-l span small{display:block;font-size:12px;color:var(--muted);font-weight:600;line-height:1.35}.vpc-l0 .vpc-fj{flex:none}.vpc-j{margin:2px 0 0;font-size:12.5px;color:var(--muted)}.vpc-q{position:static;margin-top:4px}.vpc-q>summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px;font-size:12.5px;color:var(--muted);cursor:pointer}.vpc-q>summary i{flex:none;font-style:normal;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--line);font-weight:800;font-size:14px}.vpc-q[open]>summary i{background:var(--fg);color:var(--card,#fff);box-shadow:none}.vpc-q>summary::-webkit-details-marker{display:none}.vpc-q p{margin:6px 0 0;font-size:12.5px;color:var(--muted);line-height:1.45}.vpc-qq{margin:8px 0 0}.vpc-qq b{display:block;font-size:15px}.vpc-qq small{display:block;margin-top:2px;font-size:12.5px;color:var(--muted);line-height:1.4}.vpc-st{margin:16px 0 0;font-size:11.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.vpc>summary.vpc-h{list-style:none;display:flex;align-items:center;gap:10px;cursor:pointer}.vpc>summary::-webkit-details-marker,.vpc-fr>summary::-webkit-details-marker{display:none}.vpc>summary>span{flex:1;min-width:0}.vpc>summary small{display:block;margin-top:2px;font-size:13.5px;font-weight:700;color:var(--fg);opacity:.8}.vpc-ch{flex:none;font-style:normal;font-size:22px;color:var(--muted);transition:transform .15s}.vpc[open] .vpc-ch{transform:rotate(90deg)}.vpc-b{grid-template-columns:repeat(4,1fr)}.vpc-o{white-space:nowrap}.vpc-fr>summary{list-style:none;cursor:pointer}.vpc-fr>summary small{color:var(--muted)}.vpc-fr[open]>summary small{display:none}.vpc-fri{margin:0 0 4px 10px;padding-left:10px;border-left:2px solid var(--line)}.vpc-fri .vpc-l{font-size:13.5px}.vpa{display:grid;grid-template-columns:56px 1fr 56px;align-items:center;gap:10px;margin-top:12px}.vpa-b{height:56px;border:0;border-radius:16px;background:var(--card,#fff);color:var(--fg);font:inherit;font-size:28px;font-weight:700;box-shadow:var(--n1-pk,0 1px 3px rgba(0,0,0,.12));cursor:pointer}.vpa-v{text-align:center}.vpa-v b{display:block;font-size:30px;font-weight:800;letter-spacing:-.01em;line-height:1.1}.vpa-v small{display:block;font-size:13px;font-weight:700;color:var(--muted);margin-top:2px}.vpa-v.r b{color:#2E7D4F}.vpa-v.s b{color:#A8823F}.vpa-r{display:flex;justify-content:center;gap:6px;margin-top:10px;flex-wrap:wrap}.vpa-q{min-height:36px;padding:0 12px;border-radius:999px;border:0;background:transparent;color:var(--muted);font:inherit;font-weight:700;font-size:13px;box-shadow:inset 0 0 0 1px var(--line);cursor:pointer}.vpa-q.on{color:var(--fg);box-shadow:inset 0 0 0 1.5px var(--fg)}.vtrv-l2{align-items:center;min-height:52px}.vmd .vmd-t{display:block;font-size:15.5px}.vmd-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.vmd-b{appearance:none;border:0;background:none;padding:4px 0;display:flex;flex-direction:column;align-items:center;gap:7px;font:inherit;color:var(--fg);cursor:pointer}.vmd-b b{font-size:13px;font-weight:700}.vmd-r{width:56px;height:56px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--card);box-shadow:var(--n1-pk,0 1px 3px rgba(14,19,34,.12),0 0 0 1px var(--line))}.vmd-r svg{width:28px!important;height:28px!important;flex:none}.vmd-b:disabled{opacity:.4;cursor:default}.vck-r>.vtrv-l .vchev{font-style:normal;color:var(--muted);font-size:18px;align-self:center}.vtrv-l.fige .vchev{display:none}.vtrv-sup{appearance:none;flex:none;align-self:center;min-width:36px;height:36px;margin-left:4px;border-radius:12px;border:1.5px solid var(--line);background:var(--card);color:#C2413B;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0 6px;font:inherit;font-size:12px;font-weight:700}.vtrv-sup.arme{background:#C2413B;color:#fff;border-color:#C2413B}.vtrv-add{appearance:none;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;margin:6px 0 2px;padding:10px 0;border:0;border-top:1px dashed var(--line);background:none;color:var(--fg);font:inherit;font-size:14px;font-weight:700;cursor:pointer;text-align:left}.vtrv-add span{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;border:1.5px solid currentColor;font-size:20px;font-weight:400;line-height:1}.vtrv-l2>b{color:var(--fg);font-weight:700;font-size:14px}.vtrv-l2 .vchev{font-style:normal;color:var(--muted);font-size:18px;margin-left:-2px}.vtrv-l2.fige .vchev{display:none}.vtrv-l2.vv>span{color:var(--warn)}.vprov{font-style:normal;display:inline-block;margin-left:4px;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:700;color:var(--muted);box-shadow:inset 0 0 0 1px var(--line);vertical-align:1px}.vprov.f{color:#2E7D4F;box-shadow:inset 0 0 0 1px #2E7D4F}.vcl-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vcl-b .vbtn{width:100%;justify-content:center;text-align:center}.vdoc-n{display:flex;flex-direction:column;gap:6px;padding:12px;margin:0 0 10px;border-radius:12px;background:var(--soft,rgba(0,0,0,.04))}.vdoc-n small{color:var(--muted);font-size:13px;line-height:1.4}.vdoc-n .vbtn{align-self:flex-start;margin-top:4px}.vtab-plan.vnew{position:relative}.vtab-plan .vplus{position:absolute;top:2px;right:calc(50% - 22px);display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#A8823F;color:#fff;font-style:normal;font-weight:800;font-size:14px;line-height:1}.vfc-np{display:flex;align-items:center;gap:12px;width:100%;padding:14px 16px;border:0;text-align:left;font:inherit;color:var(--fg);cursor:pointer}.vfc-np svg{flex:none;width:28px!important;height:28px!important;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.vfc-np>span{flex:1}.vfc-np b{display:block;font-size:15.5px}.vfc-np small{display:block;font-size:13px;color:var(--muted);line-height:1.35}.vfc-np>i{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--n1-nuit,#262628);color:#fff;font-style:normal;font-weight:800;font-size:20px}:root[data-theme=dark] .vfc-np>i{background:#E8EAF2;color:#0E1322}.vfc{display:flex;flex-direction:column;gap:12px}.vfc-h{display:grid;justify-items:center;text-align:center;gap:2px;padding:8px 0 2px}.vfc-i{display:grid;place-items:center;width:72px;height:72px;border-radius:50%;background:var(--n1-nuit,#262628);color:#fff;font-weight:800;font-size:26px;letter-spacing:.02em;margin-bottom:8px}:root[data-theme=dark] .vfc-i{background:#E8EAF2;color:#0E1322}.vfc-h b{font-size:21px;font-weight:800}.vfc-h small{font-size:13.5px;color:var(--muted)}.vfc-h em{font-style:normal;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:700;box-shadow:inset 0 0 0 1px var(--line)}.vfc-acts{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.vfc-a{display:flex;flex-direction:column;align-items:center;gap:6px;background:none;border:0;padding:0;font:inherit;font-size:12.5px;font-weight:700;color:var(--fg);text-decoration:none;cursor:pointer}.vfc-a svg{width:52px!important;height:52px!important;flex:none;padding:15px;box-sizing:border-box;border-radius:50%;background:var(--z-tile,var(--card,#fff));box-shadow:var(--z-ombre-s,0 1px 3px rgba(0,0,0,.12));fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.vfc-a.off{opacity:.35;cursor:default}.vfc-c{background:var(--z-tile,var(--card,#fff));border-radius:22px;padding:6px 16px;box-shadow:var(--z-ombre,var(--shadow))}.vfc-kv>div{padding:10px 0;border-top:1px solid var(--line)}.vfc-kv>div:first-child{border-top:0}.vfc-kv small{display:block;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:1px}.vfc-kv b,.vfc-kv a{font-size:15.5px;font-weight:700;color:var(--fg);text-decoration:none;word-break:break-word}.vfc-kv a{color:var(--n1-nuit,#262628)}:root[data-theme=dark] .vfc-kv a{color:#C9D2F0}.vfc-t{margin:6px 4px -4px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.vfc-v{margin:10px 0;font-size:14px;color:var(--muted);line-height:1.45}.vfc-g{padding:4px 0 12px}.vrcq-l{padding:10px 0;border-top:1px solid var(--line)}.vrcq-l:first-of-type{border-top:0}.vrcq-l>b{display:block;font-size:15px}.vrcq-l>small{display:block;color:var(--muted);font-size:13.5px;margin:2px 0 8px}.vrcq-b{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vrcq-b .vbtn{width:100%;justify-content:center}.vrc-h{display:grid;justify-items:center;text-align:center;gap:4px;padding:22px 16px}.vrc-h small{font-size:13px;font-weight:700;color:var(--muted)}.vrc-h>b{font-size:34px;font-weight:800;letter-spacing:-.01em;line-height:1.1}.vrc-e{margin-top:4px;padding:4px 12px;border-radius:999px;font-size:13.5px;font-weight:700;box-shadow:inset 0 0 0 1px var(--line);color:var(--muted)}.vrc-e.up,.vrc-e.down{color:var(--fg);box-shadow:inset 0 0 0 1.5px var(--fg)}.vrc-r{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line)}.vrc-p h3+.vrc-r{border-top:0}.vrc-r span{font-size:15px;font-weight:700}.vrc-r small,.vrc-ul small{display:block;font-size:12.5px;font-weight:500;color:var(--muted)}.vrc-g .vrc-r .vbtn{min-width:112px;justify-content:center;flex:none}.vrc-k.on{box-shadow:inset 0 0 0 2px var(--fg);font-weight:800}.vrc-r b{font-size:15px;white-space:nowrap}.vrc-d>summary{cursor:pointer;font-weight:700;font-size:15px;list-style:none;display:flex;justify-content:space-between;align-items:center}.vrc-d>summary::-webkit-details-marker{display:none}.vrc-d>summary i{font-style:normal;font-size:12px;padding:2px 9px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--line);color:var(--muted)}.vrc-t{margin:14px 0 2px;font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}.vrc-x{margin:0 0 4px;font-size:13px;color:var(--muted)}.vrc-ul{list-style:none;margin:0;padding:0}.vrc-ul li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-top:1px solid var(--line);font-size:14px}.vrc-ul li:first-child{border-top:0}.vrc-ul b{white-space:nowrap}.vrc-n{text-align:center;font-size:13px}.vpc-in{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;font-weight:700;color:var(--fg)}.vpc-in input{width:64px;min-height:34px;padding:4px 8px;border-radius:9px;border:1px solid var(--line);background:var(--bg,#fff);color:var(--fg);font:inherit;font-size:16px;font-weight:700;text-align:right}.vpc-r{margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--card,#fff)}.vpc-r>div{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:5px 0;font-size:14px}.vpc-r>div b{white-space:nowrap}.vpc-r span small{display:block;font-size:12px;color:var(--muted);font-weight:600}.vpc-rt{border-top:1px solid var(--line);margin-top:3px;padding-top:8px!important;font-weight:800}.vpc-rt b{font-size:17px;text-align:right}.vpc-rt b small{display:block;font-size:11.5px;color:var(--muted);font-weight:700}.vpc-rt.neg b{color:#C2410C}.vpc-r0{margin:0;font-size:13.5px;line-height:1.45}.vpc-fj{display:inline-block;margin-left:4px;padding:0;border:0;background:none;font:inherit;font-weight:800;color:var(--fg);text-decoration:underline;text-underline-offset:3px;cursor:pointer;min-height:32px}.vpc-r0 .vpc-fj{display:block;margin:4px 0 0}.vpc-n{margin:8px 0 0;font-size:12.5px;color:var(--muted);line-height:1.4}.vpc-x input{width:76px;font:inherit;font-size:16px;text-align:right;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--card,#fff);color:var(--fg)}.vpc-d{margin:10px 0 0;font-size:14px}.vtrv-aj{display:block;font-size:12.5px;font-weight:700;color:#A8823F}.vbar{grid-column:1/-1;display:block;height:4px;margin-top:6px;border-radius:4px;background:color-mix(in srgb,var(--fg) 8%,transparent);position:relative;overflow:hidden}.vbar:after{content:"";position:absolute;inset:0 auto 0 0;width:var(--w);border-radius:4px;background:var(--fg);opacity:.55}.vfil{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 12px}.vfil-e{display:grid;justify-items:center;text-align:center;gap:2px;padding:10px 4px;border-radius:14px;background:var(--card,#fff);color:var(--muted)}.vfil-e i{font-style:normal;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;border:2px solid currentColor;font-weight:800;font-size:13px}.vfil-e b{font-size:13px;color:var(--fg)}.vfil-e small{font-size:12px;font-weight:600}.vfil-e.cur{color:var(--fg);box-shadow:inset 0 0 0 2px #D4B483}.vfil-e.cur i{background:var(--fg);color:var(--card,#fff);border-color:var(--fg)}.vfil-e.ok i{background:#2E7D4F;border-color:#2E7D4F;color:#fff}.vcli{margin-top:10px;border-top:1px solid var(--line);padding-top:10px}.vcli>summary{cursor:pointer;font-weight:700;font-size:14.5px}.vcli-p{margin-top:10px;padding:16px;border-radius:12px;background:#fff;color:#262628;box-shadow:0 2px 10px rgba(0,0,0,.12)}.vcli-p .vst{color:#5a6275}.vcli-h{display:flex;justify-content:space-between;gap:10px;align-items:baseline;padding-bottom:10px;margin-bottom:6px;border-bottom:2px solid #262628}.vcli-h span{font-size:13px;color:#5a6275}.vcli-l{display:flex;justify-content:space-between;gap:10px;padding:6px 0;font-size:14px;border-bottom:1px solid #e4e6ec}.vcli-l b{white-space:nowrap}.vcli-t{font-weight:800}.vcli-t b{font-size:16px}.vtrv-g>summary i{font-size:14px!important;line-height:1.5;color:color-mix(in srgb,var(--fg) 72%,transparent)!important}.vtrv-s{margin:0;padding:0 0 4px;text-align:right;font-size:13px;font-weight:600;line-height:1.5;color:var(--muted)}',
'.vgt{margin:16px 0 4px}.vgt:first-of-type{margin-top:8px}.vgt-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:0 0 6px;margin:0 0 2px;border-bottom:2px solid currentColor}.vgt-h b{font-size:15.5px}.vgt-h span{font-size:15.5px;font-weight:800;white-space:nowrap}',
'.vedit{position:relative;padding-right:96px!important}.vedit .vmod{position:absolute;right:0;top:50%;transform:translateY(-50%);appearance:none;cursor:pointer;min-height:38px;font:800 12.5px var(--f,inherit);padding:8px 12px;border-radius:999px;background:var(--card);border:1px solid var(--line);color:var(--accx,var(--fg))}.vedit.fige{padding-right:0!important}',
'.vedit .x{margin-right:0}.vli.vv.vedit{padding-right:92px!important}',
'.vadd{width:100%;margin-top:8px;border:1.5px dashed var(--line);background:transparent}',
'details.vald>summary{list-style:none;display:flex;align-items:center;gap:8px;cursor:pointer;-webkit-tap-highlight-color:transparent}details.vald>summary::-webkit-details-marker{display:none}details.vald>summary>b{flex:1;min-width:0;color:var(--warn);font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}details.vald>summary>em{flex:none;font-style:normal;font-size:12.5px;font-weight:700;color:var(--warn);padding:2px 0;min-width:22px;text-align:center;box-sizing:border-box;border-radius:999px;border:1px solid currentColor}details.vald>summary::after{content:"";flex:none;width:9px;height:9px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg) translateY(-3px);transition:transform .2s}details.vald[open]>summary::after{transform:rotate(225deg) translate(-2px,-1px)}details.vald:not([open]){gap:0}'+
'.valerte .vedit{padding-right:126px!important}.valerte{display:grid;gap:6px;background:var(--warn-bg)!important;color:var(--fg)}.valerte>b{color:var(--warn);font-size:15.5px}.valerte>span{font-size:13.5px;line-height:1.45}.valerte .vedit{border-top:1px solid rgba(0,0,0,.08)}',
'.vsug{display:grid;gap:6px}.vsug-t{font-size:12.5px;color:var(--muted);font-weight:700}',
'.vsug-i{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit;font-size:14px;cursor:pointer}',
'.vsug-i>span{flex:1;min-width:0}.vsug-i small{display:block;font-size:12px;color:var(--muted)}.vsug-i>b{white-space:nowrap;font-size:13px}.vsug-i svg{width:22px;height:22px;flex:none}',
'.vsug-new{justify-self:start}.vlav{display:grid;grid-template-columns:auto 1fr 1fr;gap:5px 10px;align-items:baseline;font-size:13px;font-weight:600;color:var(--muted)}.vlav>small{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.vlav>span:nth-child(3n+1){font-weight:700}.vlav>span,.vlav>b{min-width:0;overflow-wrap:anywhere;line-height:1.3}.vlav>b{color:var(--fg);font-weight:800}.vlav>b.vav-c{color:var(--fg);text-decoration:underline;text-decoration-color:var(--brass,#A8823F);text-decoration-thickness:2px;text-underline-offset:3px}.vchg-ch>label,.vchg-ch>.vla-s{display:none}.vsug-ok{color:var(--fg)}.vchg{display:grid;gap:8px;padding:12px;border-radius:14px;border:1px dashed var(--line)}.vchg>label{margin:0}',
'.vfg{margin-top:6px}.vfg .vh h2{font-size:15.5px;display:flex;align-items:center;gap:8px}.vfg-env{padding:10px 12px;margin:6px -4px 10px;border-radius:14px;background:var(--soft)}',
'.vrouge{display:inline-block;min-width:20px;height:20px;padding:0 6px;border-radius:10px;background:#D9534F;color:#fff;font:800 11.5px/20px var(--f,inherit);font-style:normal;text-align:center}',
'.vminis{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;margin:0 -2px 6px;scroll-snap-type:x mandatory}.vmini{appearance:none;border:0;background:none;padding:0;text-align:left;cursor:pointer;flex:0 0 auto;width:min(46%,190px);scroll-snap-align:start;color:var(--fg);font:inherit}.vminis .vmini:only-child{width:min(62%,240px)}',
'.vmp{display:block;position:relative;aspect-ratio:210/297;border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 6px 18px rgba(11,18,38,.18),0 0 0 1px var(--line);margin-bottom:6px}.vmp img{display:block;width:100%;height:100%;object-fit:cover;object-position:top;opacity:0;transition:opacity .3s}.vmini.pret .vmp img{opacity:1}.vmp i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12.5px;color:#6b7280}.vmini.pret .vmp i{display:none}.vmini.rate .vmp i::after{content:" (indisponible)"}',
'.vmini b{display:block;font-size:13.5px}.vmini small{display:block;font-size:12px;color:var(--muted)}'
,'.vla{display:grid;grid-template-columns:minmax(0,1fr);gap:12px}.vla>*{min-width:0}.vla-dk{position:relative;border-radius:26px;padding:16px 16px 14px;background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vla-cap{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.6;padding-right:100px}.vla-chg{position:absolute;top:10px;right:10px;appearance:none;border:0;height:32px;border-radius:16px;padding:0 12px;display:flex;align-items:center;gap:6px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;color:#262628;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.25)}:root[data-theme=dark] .vla-chg{background:#F2EEE4;color:#262628}.vla-dk.vla-ro{cursor:pointer}.vla-dk.vla-ro .vla-nm{cursor:pointer;-webkit-user-select:none;user-select:none;caret-color:transparent}.vla-chg svg{width:15px!important;height:15px!important;flex:none}',
'.vla-nm{display:block;width:100%;margin:6px 0 0;padding:0;border:0;background:none;resize:none;color:inherit;font:inherit;font-size:18px;font-weight:800;line-height:1.25;box-shadow:none;outline:none}.vla-nm::placeholder{color:inherit;opacity:.45}.vla-tot{font-size:40px;font-weight:300;letter-spacing:-.04em;line-height:1;margin-top:12px;font-variant-numeric:tabular-nums}.vla-eq{font-size:12.5px;font-weight:700;opacity:.65;margin-top:6px}',
'.vla .vla-c{margin:0;padding:14px 16px;border-radius:22px}.vla-c2{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}.vla-out{margin:2px 4px -4px}.vla-n{margin:8px 0 0;padding:0;font-size:12px;color:var(--muted)}',
'.vla .vla-big,.vla .vla-nm{-webkit-appearance:none;appearance:none;background:none!important;box-shadow:none!important;border-top:0!important;border-left:0!important;border-right:0!important;min-height:0}.vla .vla-nm{border-bottom:0!important;overflow:hidden}.vla .vla-big{display:block;width:100%;border:0;background:none;box-shadow:none;outline:none;padding:4px 0 0;margin:0;color:var(--fg);font:inherit;font-size:34px;font-weight:300;letter-spacing:-.03em;font-variant-numeric:tabular-nums;border-bottom:1.5px solid var(--line);border-radius:0}.vla .vla-big:focus{border-bottom-color:var(--fg)}.vla-st{display:flex;align-items:center;gap:10px;margin-top:4px}.vla-st .vla-big{flex:1;min-width:0;text-align:center}.vla-sb{appearance:none;width:44px;height:44px;flex:none;border-radius:50%;border:0;background:var(--bg);color:var(--fg);font:inherit;font-size:22px;font-weight:500;cursor:pointer;box-shadow:var(--n1-pk,0 1px 3px rgba(14,19,34,.12),0 0 0 1px var(--line))}.vla-pr{display:flex;align-items:baseline;gap:8px}.vla-pr .vla-big{flex:1;min-width:0}.vla-pr span{font-size:16px;font-weight:700;color:var(--muted);white-space:nowrap}.vla-pr i{font-style:normal}.vla-ty{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--card);border:1px solid var(--line)}.vla-ty button{appearance:none;flex:1;height:38px;border:0;border-radius:999px;background:none;color:var(--fg);font:inherit;font-size:14.5px;font-weight:800;cursor:pointer}.vla-ty button[aria-pressed=true]{background:var(--fg);color:var(--bg)}.vla-m2{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;margin-top:8px;padding-top:8px;border-top:1px solid var(--line);font-size:13px;font-weight:600;color:var(--muted)}.vla-m2 b{color:var(--fg);font-weight:800}.vla-m2 small{display:block;font-size:11.5px;font-weight:600}.vla-m2 span:last-child:not(:first-child){text-align:right}.vla-m2k,.vla-m2k b{color:var(--warn,#B4682A)!important}',
'.vla-ch{display:flex;flex-wrap:wrap;gap:7px;margin-top:12px}.vla-gr{margin-top:0}.vla-p,.vla .vla-ua{appearance:none;height:34px;border-radius:17px;padding:0 14px;border:1px solid var(--line);background:var(--card);color:var(--fg);font:inherit;font-size:13px;font-weight:800;cursor:pointer;box-shadow:none}.vla .vla-ua{width:86px;cursor:text;font-weight:700;background:var(--card)!important;box-shadow:none!important;border:1px solid var(--line)!important}.vla .vla-ua.on{background:var(--fg)!important;color:var(--bg)!important}.vla-p.on,.vla .vla-ua.on{background:var(--fg);color:var(--bg);border-color:var(--fg)}',
'.vla .vchg{border:0;gap:10px}.vla .vla-s{width:100%;height:44px;border-radius:14px;padding:0 14px;border:1px solid var(--line);background:var(--bg);color:var(--fg);font:inherit;font-size:15px}'
,'.vla-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:inherit}.vla-2>:only-child{grid-column:span 2}.vla .vla-w{box-shadow:var(--n1-pk,0 1px 2px rgba(20,24,42,.05),0 12px 26px -16px rgba(20,24,42,.22))!important;border:0!important}.vla-wh{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--fg)}.vla-ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--bg);flex:none;font-style:normal}.vla-ic svg{width:17px!important;height:17px!important}.vla-ic.c4{color:#A8823F!important}.vla-ic.c2{color:#A4552F!important}html[data-theme=dark] .vla-ic.c4{color:#D9B26A}html[data-theme=dark] .vla-ic.c2{color:#E09A72}.vla-w .vla-pr{margin-top:8px}.vla-w .vla-pr span{font-size:13px}.vla .vla-trl{flex-direction:column;align-items:stretch;gap:10px;padding:14px 16px;border-radius:22px}.vla-trl .vla-go{margin-left:auto}.vla-trl b{white-space:normal!important;font-size:15px!important;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}'
,'.vla .vla-pr .vla-u{color:var(--fg)!important;font-size:20px!important;font-weight:600!important}.vla-num{display:inline-flex;align-items:baseline;gap:6px;justify-content:center;min-width:0;max-width:100%}.vla .vla-num .vla-big{flex:none!important;width:auto;min-width:1.4ch;max-width:9ch;text-align:right!important;border-bottom:0!important}.vla-u{font-size:20px;font-weight:600;color:var(--fg);white-space:nowrap}.vla-st .vla-num{flex:1}.vla-pr{flex-direction:column;align-items:flex-start!important;gap:0!important}.vla-pr .vla-num .vla-big{text-align:left!important}.vla-pu{font-size:12.5px!important;font-weight:700;color:var(--muted)}.vla-num:focus-within{box-shadow:0 1.5px 0 var(--fg)}.vla-dk .vla-cap{opacity:.7;text-transform:none;letter-spacing:0;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
,'.vla-l2{display:flex;align-items:center;justify-content:space-between}.vla-ub{appearance:none;border:0;height:30px;border-radius:15px;padding:0 12px;background:var(--bg);color:var(--fg);font:inherit;font-size:13px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer;box-shadow:var(--n1-pk,0 0 0 1px var(--line))}.vla-ch[hidden]{display:none!important}'
,'.vla-trl{appearance:none;border:0;display:flex;align-items:center;gap:10px;width:100%;padding:12px 16px;border-radius:20px;background:var(--card);color:var(--fg);font:inherit;text-align:left;cursor:pointer;box-shadow:var(--n1-pk,0 0 0 1px var(--line))}.vla-trl b{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vla-go{color:var(--muted);font-weight:800;transition:transform .2s}.vla-trl.on .vla-go{transform:rotate(90deg)}'
,'.vla-sup{appearance:none;border:0;background:none;color:var(--muted);font:inherit;font-size:13.5px;font-weight:700;text-decoration:underline;text-underline-offset:3px;padding:10px;justify-self:center;cursor:pointer}.vla-sup.arme{color:#C0392B}.vla-ft{display:grid;grid-template-columns:1fr 2fr;gap:10px;width:100%}.vla-ft .vbtn{width:100%;margin:0}'
,'@media (max-width:600px){.vla{gap:9px}.vla-dk{padding:12px 14px 12px;border-radius:22px}.vla-chg{top:8px;right:8px;height:28px}.vla-nm{margin-top:8px!important}.vla-nm{font-size:16px;margin-top:3px}.vla-tot{font-size:30px;margin-top:6px}.vla-eq{margin-top:3px;font-size:12px}.vla .vla-c{padding:11px 14px;border-radius:20px}.vla-st{margin-top:2px}.vla-sb{width:40px;height:40px;font-size:20px}.vla .vla-big{font-size:28px;padding-top:2px}.vla-ch{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:8px -14px 0;padding:0 14px 2px}.vla-ch::-webkit-scrollbar{display:none}.vla-gr{margin:0 -16px;padding:0 16px 2px}.vla-p,.vla .vla-ua{flex:none;height:32px;padding:0 12px}.vla-n{margin-top:4px;font-size:11.5px}.vla-out{margin:0 4px -3px}.vla .vchg:not(.vla-ouv){display:none}}'].join('\n');
document.head.appendChild(css);

/* ---------- appels au service ---------- */
function api(chemin,opt){opt=opt||{};var j=lsG(KJ),h={};if(j)h.Authorization='Bearer '+j;if(opt.body)h['Content-Type']='application/json';
 return fetch(SERVICE+chemin,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store'})
  .then(function(r){return r.json().catch(function(){return{ok:false,erreur:'Réponse illisible du service ('+r.status+')'}}).then(function(x){if(r.status===401&&x&&x.reconnexion){if(AP){quitterApercu();return x}deconnecter(true);}if(r.status===402&&x&&x.suspendu)enPause(x.erreur);if(!x.ok)throw new Error(x.erreur||('Erreur '+r.status));return x})},
   function(){throw new Error(navigator.onLine===false?'Pas de réseau pour l\'instant.':'Service ProClik injoignable. Réessayez dans un instant.')});}

/* ---------- panneau plein écran (même style que le plan) ---------- */
var ov=document.createElement('div');ov.className='pcov vov';ov.hidden=true;ov.setAttribute('role','dialog');
ov.innerHTML='<div class="pcov-h"><b id="vov-t"></b><button class="pcov-r" id="vov-r" type="button" data-vretour hidden>Demande</button><button class="pcov-x" id="vov-x" type="button">Fermer</button></div><div class="pcbody" id="vov-b"></div><div class="vfoot" id="vov-f" hidden></div>';
document.body.appendChild(ov);
/* Cyril 3/12 : formulaire, plan et Vos murs tiennent en entier, sans défilement ; le retour à la demande passe en petit bouton en haut, à côté de la croix. */
function cadre(){ov.classList.add('vcadre');$('#vov-r').hidden=false;$('#vov-b').style.padding='';$('#vov-b').style.maxWidth='';$('#vov-b').scrollTop=0}
function ouvrir(titre,html,foot){ov.classList.remove('vcadre');document.documentElement.classList.remove('pdw-pl-html');$('#vov-r').hidden=true;$('#vov-b').style.padding='';$('#vov-b').style.maxWidth='';$('#vov-t').innerHTML=titre;$('#vov-b').innerHTML=html;var f=$('#vov-f');f.innerHTML=foot||'';f.hidden=!foot;ov.hidden=false;document.body.style.overflow='hidden';$('#vov-b').scrollTop=0}
function fermer(){if(planFini())return;ov.hidden=true;document.body.style.overflow='';if(/#c=/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}vdvRetour()}
/* 3/12 Cyril : « Fermer » revient à l'écran d'où on vient (ex. Modifier la ligne → l'onglet Matériaux du pré-devis), pas à l'Accueil ni au Résumé.
   S'il y a un retour sur l'écran (« ‹ Retour », « Annuler »…), la croix fait la même chose ; sinon elle ferme. */
$('#vov-x').addEventListener('click',function(){var r=$('#vov-f [data-vretour]')||$('#vov-b [data-vretour]');if(r&&!ov.classList.contains('vcadre')&&COUR){retour();return}fermer()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)fermer()});

/* ---------- connexion : e-mail + mot de passe (un seul Espace pour tous, Cyril 15/11) ----------
   E-mail vide = ancien code d'accès (BRS, ProClik Test) tant que l'artisan n'a pas choisi de mot de passe.
   Code provisoire donné par Cyril (PC-XXXX-XXXX) ou lien d'invitation (#invit=…) → « Choisissez votre mot de passe ». */
var apres=null,KM='pc-vrai-email';
/* 24/11 : un lien salarié/client ouvert sur cet appareil ne doit jamais empêcher le patron de se reconnecter */
function connecte(x){var mb=lsG('pc-membre');
 /* 27/11 compte sans démo (ProClik Test) : les exemples posés sur l'appareil avant la connexion sont retirés AVANT de partir au compte, puis l'Espace se rouvre vide */
 if(!mb&&!window.PCSANSDEMO&&window.PCSD&&PCSD.pour(x.artisan&&x.artisan.code)){lsS(KA,x.artisan);try{PCSD.nettoyer()}catch(e){}lsS(KJ,x.jeton);fermer();setTimeout(function(){location.reload()},120);return}
 lsS(KJ,x.jeton);lsS(KA,x.artisan);if(mb){['pc-membre','pc-role','pc-vrai-liste'].forEach(function(k){lsS(k,null)});setTimeout(function(){location.reload()},200);return}if(window.PCMenus)window.PCMenus.applique();fermer();demarrer();if(apres){var a=apres;apres=null;a()}}
function oeil(id,inp){$(id).addEventListener('change',function(){[].concat(inp).forEach(function(i){i.type=this.checked?'text':'password'},this)})}
function connexion(msg){
 ouvrir('Votre Espace<small>Connexion à l\'Espace ProClik</small>',
  '<div class="card vlog"><p style="margin:0">'+(msg?esc(msg):'Tapez votre e-mail et votre mot de passe. Cet appareil s\'en souvient 90 jours.')+'</p>'+
  '<input id="vmail" type="email" inputmode="email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Votre e-mail" aria-label="Votre e-mail" value="'+esc(lsG(KM)||'')+'">'+
  '<input id="vcode" type="password" inputmode="text" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Mot de passe (ou code provisoire)" aria-label="Mot de passe">'+
  '<label style="font-size:13.5px;color:var(--muted);display:flex;gap:8px;align-items:center"><input type="checkbox" id="vvoir" style="width:auto"> Afficher le mot de passe</label>'+
  '<div class="verr" id="verr"></div><button class="vbtn go" id="vgo" type="button">Se connecter</button></div>'+
  '<p class="hint vlog-h" style="margin:0;color:var(--muted);font-size:13px"><b>Mot de passe oublié ?</b> Demandez à Cyril un nouveau lien : votre Espace et vos données ne bougent pas.</p>'+
  '<p class="hint vlog-h" style="margin:0;color:var(--muted);font-size:13px"><b>Ancien code d\'accès ?</b> Laissez l\'e-mail vide et tapez votre code. Sans connexion, l\'Espace reste en démonstration (exemples fictifs).</p>');
 var inp=$('#vcode'),mail=$('#vmail');setTimeout(function(){try{(mail.value?inp:mail).focus()}catch(e){}},200);
 oeil('#vvoir',inp);
 function go(){var c=inp.value.trim(),m=mail.value.trim().toLowerCase(),b=$('#vgo');if(!c){$('#verr').textContent='Le mot de passe est vide.';return}
  b.disabled=true;b.textContent='Vérification…';$('#verr').textContent='';
  api('/espace/connexion',{method:'POST',body:m?{email:m,mdp:c}:{code:c}}).then(function(x){if(m)lsS(KM,m);if(x.changer){choisir({ticket:x.ticket},x.entreprise);return}connecte(x)},
   function(e){b.disabled=false;b.textContent='Se connecter';$('#verr').textContent=/refusé/.test(e.message)?(m?'E-mail ou mot de passe refusé. Vérifiez les majuscules (la correction automatique aime les changer).':'Code refusé. Vérifiez les majuscules et les espaces.'):e.message})}
 $('#vgo').addEventListener('click',go);inp.addEventListener('keydown',function(e){if(e.key==='Enter')go()});mail.addEventListener('keydown',function(e){if(e.key==='Enter')inp.focus()});
}
var REGLE='10 caractères au minimum, avec au moins une lettre et un chiffre.';
function choisir(o,ent){
 ouvrir('Choisissez votre mot de passe<small>'+(ent?esc(ent):'Espace ProClik')+'</small>',
  '<div class="card vlog"><p style="margin:0">C\'est vous seul qui le connaissez : ni Cyril ni personne d\'autre ne peut le lire. '+REGLE+'</p>'+
  '<input id="vn1" type="password" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Nouveau mot de passe" aria-label="Nouveau mot de passe">'+
  '<input id="vn2" type="password" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Retapez-le" aria-label="Retapez le mot de passe">'+
  '<label style="font-size:13.5px;color:var(--muted);display:flex;gap:8px;align-items:center"><input type="checkbox" id="vvoir" style="width:auto"> Afficher</label>'+
  '<div class="verr" id="verr"></div><button class="vbtn go" id="vgo" type="button">Valider et ouvrir mon Espace</button></div>');
 var a=$('#vn1'),b2=$('#vn2');setTimeout(function(){try{a.focus()}catch(e){}},200);oeil('#vvoir',[a,b2]);
 function go(){var v=a.value,b=$('#vgo');if(v!==b2.value){$('#verr').textContent='Les deux ne sont pas pareils.';return}
  if(v.length<10||!/[A-Za-zÀ-ÿ]/.test(v)||!/\d/.test(v)){$('#verr').textContent=REGLE;return}
  b.disabled=true;b.textContent='Un instant…';$('#verr').textContent='';
  api('/espace/activer',{method:'POST',body:{ticket:o.ticket,invit:o.invit,mdp:v}}).then(function(x){connecte(x);toast2('Mot de passe enregistré','Bienvenue dans votre Espace.')},
   function(e){b.disabled=false;b.textContent='Valider et ouvrir mon Espace';$('#verr').textContent=e.message})}
 $('#vgo').addEventListener('click',go);b2.addEventListener('keydown',function(e){if(e.key==='Enter')go()});
}
function toast2(t,s){try{if(window.PCX&&window.PCX.toast)window.PCX.toast(t,s)}catch(e){}}
/* Mon compte (menu ☰ « Votre espace », connecté) : mot de passe, autres appareils, se déconnecter */
function compte(){var art=lsG(KA)||{};
 ouvrir('Mon compte<small>'+esc(art.entreprise||'Espace ProClik')+'</small>',
  '<div class="card vlog"><p style="margin:0"><b>Changer mon mot de passe</b></p>'+
  '<input id="vo" type="password" autocomplete="current-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Mot de passe actuel" aria-label="Mot de passe actuel">'+
  '<input id="vn1" type="password" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Nouveau mot de passe" aria-label="Nouveau mot de passe">'+
  '<input id="vn2" type="password" autocomplete="new-password" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Retapez le nouveau" aria-label="Retapez le nouveau">'+
  '<p style="margin:0;font-size:13px;color:var(--muted)">'+REGLE+' Vos autres appareils seront déconnectés.</p>'+
  '<div class="verr" id="verr"></div><button class="vbtn go" id="vgo" type="button">Changer le mot de passe</button></div>'+
  '<div class="card vlog"><p style="margin:0"><b>Un téléphone perdu ?</b> Déconnectez tous vos autres appareils. Celui-ci reste connecté.</p><button class="vbtn" id="vpart" type="button">Déconnecter mes autres appareils</button></div>'+
  '<div class="card vlog"><button class="vbtn" type="button" id="vsort">Me déconnecter de cet appareil</button><p style="margin:0;font-size:13px;color:var(--muted)">Les demandes gardées sur cet appareil sont effacées.</p></div>');
 $('#vgo').addEventListener('click',function(){var b=this,v=$('#vn1').value;if(v!==$('#vn2').value){$('#verr').textContent='Les deux nouveaux ne sont pas pareils.';return}
  if(v.length<10||!/[A-Za-zÀ-ÿ]/.test(v)||!/\d/.test(v)){$('#verr').textContent=REGLE;return}
  b.disabled=true;$('#verr').textContent='';api('/espace/mot-de-passe',{method:'POST',body:{ancien:$('#vo').value,nouveau:v}}).then(function(x){lsS(KJ,x.jeton);fermer();toast2('Mot de passe changé','Vos autres appareils sont déconnectés.')},function(e){b.disabled=false;$('#verr').textContent=e.message})});
 $('#vpart').addEventListener('click',function(){var b=this;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Touchez encore pour confirmer';return}
  b.disabled=true;api('/espace/deconnexion-partout',{method:'POST'}).then(function(x){lsS(KJ,x.jeton);fermer();toast2('C\'est fait','Vos autres appareils sont déconnectés.')},function(e){b.disabled=false;$('#verr').textContent=e.message})});
 $('#vsort').addEventListener('click',function(){var b=this;if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Touchez encore pour vous déconnecter';return}fermer();lsS(KA,null);if(window.PCProfil)PCProfil.pose(null);deconnecter(false)});
}
(function(){var m=document.getElementById('menu');if(!m)return;
 m.addEventListener('click',function(){setTimeout(function(){var t=document.getElementById('x-t');if(!t||(t.dataset.f2t||t.textContent)!=='Votre espace'||!lsG(KJ)||document.getElementById('v-compte'))return;
  var c=document.querySelector('#x-in .card.menu');if(!c)return;var b=document.createElement('button');b.type='button';b.id='v-compte';
  b.innerHTML='<span class="av"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/></svg></span><span class="tx"><b>Mon compte</b><small>Mot de passe, appareils connectés</small></span><span class="go">›</span>';
  b.addEventListener('click',function(){if(window.PCX&&window.PCX.xclose)window.PCX.xclose();compte()});
  var o=document.getElementById('mo-opt');if(o&&o.parentNode)o.parentNode.insertBefore(b,o.nextSibling);else c.insertBefore(b,c.firstChild)},10)})})();
/* Espace en pause (abonnement) : rien n'est effacé, message poli, on peut écrire à Cyril. */
function enPause(msg){if(enPause.vu)return;enPause.vu=1;
 ouvrir('Votre Espace est en pause<small>Rien n\'est effacé</small>','<div class="card vlog"><p style="margin:0">'+esc(msg||'Votre Espace est en pause.')+'</p><p style="margin:0;color:var(--muted);font-size:13.5px">Vos clients, vos devis et vos factures sont gardés tels quels. Dès que c\'est réglé, tout se rouvre tout seul.</p>'+
  (window.PCREG&&window.PCREG.ecrire?'<button class="vbtn go" type="button" id="vpause">Écrire à Cyril</button>':'')+'</div>');
 var b=document.getElementById('vpause');if(b)b.addEventListener('click',function(){fermer();window.PCREG.ecrire('Bonjour Cyril, mon Espace est en pause. ')})}
function deconnecter(expire){lsS(KJ,null);lsS(KL,null);lsS('pc-membre',null);lsS('pc-role',null);document.documentElement.classList.remove('pcvrai');location.hash='';if(expire){setTimeout(function(){connexion('Votre connexion a expiré ou le mot de passe a changé : reconnectez-vous.')},50)}else location.reload()}

/* ---------- liste des demandes ---------- */
var LISTE=null,ETAPES=[],charge=0;
/* 27/11 (Cyril « sur chaque pré-devis ») : une petite poubelle à côté de chaque carte, sans ouvrir la demande */
function carte(d){var c=carte0(d);return AP||!d.contact?c:'<div class="vcw">'+c+'<button type="button" class="vcsup" data-vpdsupl="'+esc(d.contact)+'" aria-label="Supprimer le pré-devis de '+esc(d.client)+'" title="Supprimer">'+ICPB+'</button></div>'}
/* 3/12 Cyril : « le prix ne se met pas à jour ici ». La carte montrait le premier calcul de Cliky. Maintenant : le prix du devis créé
   (lu dans la fiche du client), sinon le total retouché sur cet appareil, et les points à vérifier qui restent. */
function memoT(p,ht){var k=COUR&&COUR.contact&&COUR.contact.id;if(!k||!p||!p.le)return;var ok=lsG(vokCle(p))||[],av=(p.a_verifier||[]).filter(function(_,i){return ok.indexOf(i)<0}).length,o=lsG('pc-lt-'+k);
 if(!o||o.le!==p.le||o.ht!==ht||o.av!==av)lsS('pc-lt-'+k,{le:p.le,ht:ht,av:av})}
function dvOk(d){return !!(d.devis&&d.devis.ht!=null&&(!d.pre_devis_le||String(d.devis.le||'')>=String(d.pre_devis_le)))}
function montant(d){if(dvOk(d))return {ht:d.devis.ht,av:0,dv:d.devis.numero};var m=d.contact&&lsG('pc-lt-'+d.contact);if(m&&m.le&&m.le===d.pre_devis_le)return {ht:m.ht,av:m.av};return {ht:d.total_ht,av:d.a_verifier}}
function carte0(d){var av=valider(d.etape),M=montant(d);
 return '<button class="vcard'+(av?' vav':'')+'" type="button" data-vc="'+esc(d.contact||'')+'"><div class="r"><span><b>'+esc(d.client)+'</b>'+(av&&window.PCNotif&&PCNotif.estNouveau(d.contact)?PCNotif.pastille():'')+'<small>'+esc(d.resume||d.titre||'')+'</small></span><span class="vp '+(av?'t':'')+'">'+esc(d.etape||'—')+'</span></div>'+
  '<div class="r"><span class="vamt">'+(M.ht!=null?eur(M.ht)+'<small>HT</small>':'<small style="margin:0">pré-devis pas encore prêt</small>')+'</span><small style="text-align:right">'+esc(quand(M.dv?d.devis.le:d.pre_devis_le||d.cree_le))+(M.dv?'<br><span class="vp t">Devis '+esc(M.dv)+'</span>':M.av?'<br><span class="vp w">'+M.av+' à vérifier</span>':'')+'</small></div></button>'}
/* 27/11 (signalement n°87, Cyril : « les icônes n'ont rien à voir avec le style ProClik ») : plus d'émojis en couleur
   dans les boutons et titres de l'onglet Devis, des icônes au trait (couleur du texte), comme le reste de l'Espace. */
var ICV={plan:'<path d="M4 4h16v16H4z"/><path d="M4 12h7v8M11 4v5M15 12h5"/>',
 liste:'<path d="M9 4h6v3H9z"/><path d="M9 5H6v16h12V5h-3"/><path d="M9 11h6M9 15h4"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
 sms:'<path d="M4 5h16v11H9l-5 4z"/>',
 doc:'<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
 image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
 crayon:'<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
 remettre:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
 recalc:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
 alerte:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>'};
function icv(n){return '<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="width:1.15em;height:1.15em;flex:none;vertical-align:-.22em;margin-right:.35em;fill:none;color:inherit!important;stroke:currentColor">'+ICV[n]+'</svg>'}
/* Onglet Devis : le même petit menu à icônes que la démo (Pré-devis · Fournisseur · Validés) */
var VSEG=null,DSEG=null,DVD=null,DVERR='',FOURN=function(e){return /fournisseur/i.test(e||'')};
var ICS={pre:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 21H6V3h8l4 4v4"/><path d="M14 3v4h4M9 9h4M9 13h3"/><path d="M19.5 13.5l-5.5 5.5-.6 2.6 2.6-.6 5.5-5.5z"/></svg>',
 four:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
 val:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 14l2 2 3.5-3.5"/></svg>',
 plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
 mat:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9.3h18M3 14.7h18M9 4v5.3M15 4v5.3M12 9.3v5.4M9 14.7V20M15 14.7V20"/></svg>',
 mo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.5 6.5a2.1 2.1 0 0 1-3-3l6.5-6.5a6 6 0 0 1 7.9-7.9z"/></svg>',
 lig:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
 cli:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
 doc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h5l4 4v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v4h4M10 12h5M10 16h5"/></svg>',
 calc:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h.01M12 11h.01M15 11h.01M9 15h.01M12 15h.01M15 15h.01"/></svg>'};
function rendre(){var L=(LISTE&&LISTE.demandes)||[],a=L.filter(function(d){return valider(d.etape)}),o=L.filter(function(d){return !valider(d.etape)});
 window.PCVD=LISTE?{a:a.length,f:o.filter(function(d){return FOURN(d.etape)}).length,v:o.filter(function(d){return !FOURN(d.etape)}).length}:null;
 var art=lsG(KA)||{},etat=LISTE?(LISTE._cache?'Hors connexion · liste du '+esc(quand(LISTE._le)):'À jour · '+esc(quand(LISTE._le))):'Chargement…';
 var f=o.filter(function(d){return FOURN(d.etape)}),v=o.filter(function(d){return !FOURN(d.etape)});var vl=L.filter(dvOk);if(VSEG!=='four'&&VSEG!=='val')VSEG='pre';
 /* Cyril 29/11 : les pré-devis ont leur propre écran (option Cliky), bien séparé des devis. Pré-devis = ce que Cliky prépare
    et que l'artisan vérifie ; Devis = ce que le client reçoit. Sans Cliky : pas d'écran Pré-devis, les demandes reçues
    restent dans Devis (« Demandes à chiffrer »). */
 var CK=!!(window.PCOPT&&PCOPT.cliky),cartes=function(L,vide){return L.length?'<div class="vl">'+L.map(carte).join('')+'</div>':'<p class="vst">'+(LISTE?vide:'…')+'</p>'};
 var G={pre:[a,'À valider','Rien à valider pour l\'instant. Le café peut rester chaud.'],four:[f,'En attente du fournisseur','Aucune demande n\'attend un fournisseur.'],val:[vl,'Validés','Pas encore de pré-devis validé. Ils arrivent ici dès que le devis est créé.']}[VSEG];
 var hp='<div class="cf pdv"><div class="row cf-top"><h2>Pré-devis</h2><span class="cf-n">'+etat+'</span></div>'+(window.PCTAG?PCTAG('cliky','Préparés par Cliky, vérifiés par vous'):'')+
  '<button class="btn go pdv-big" type="button" data-vpdnew><span class="pdv-p" aria-hidden="true">'+ICS.plus+'</span><span class="pdv-t"><b>Nouveau pré-devis</b><small>Avec le client, sur place ou au téléphone</small></span></button>'+
  '<div class="pdv-et" aria-hidden="true"><i>1</i>Les questions<span>›</span><i>2</i>Le plan<span>›</span><i>3</i>Le prix</div>'+
  '<div class="pdv-pills" role="group" aria-label="Pré-devis">'+[['pre','À valider',a.length],['four','Attente fournisseur',f.length],['val','Validés',vl.length]].map(function(x){return '<button type="button" data-vseg="'+x[0]+'" aria-pressed="'+(VSEG===x[0])+'">'+x[1]+(x[2]?' <em>'+x[2]+'</em>':'')+'</button>'}).join('')+'</div></div>'+
  cartes(G[0],G[2])+
  (LISTE&&!AP?'<button type="button" class="vcorb2'+(CORB&&CORB.length?' plein':'')+'" data-vcorb>'+ICPB+'<span>Corbeille des pré-devis</span>'+(CORB&&CORB.length?'<i>'+CORB.length+'</i>':'')+'</button>':'');
 var vpd=$('#vpd');if(vpd)vpd.innerHTML=hp;
 var bp=$('#badge-pd');if(bp){bp.textContent=a.length;bp.hidden=!a.length}
 /* l'écran Devis : les vrais devis (documents), rangés par où ils en sont */
 var DV=DVD||[],DS={env:DV.filter(function(d){return d.statut==='issued'||d.statut==='created'}),sent:DV.filter(function(d){return d.statut==='sent'}),acc:DV.filter(function(d){return d.statut==='accepted'}),ref:DV.filter(function(d){return d.statut==='rejected'})};
 if(window.PCVD&&DVD){PCVD.de=DS.env.length;PCVD.ds=DS.sent.length;PCVD.da=DS.acc.length}
 if(!DSEG||(DSEG==='ref'&&!DS.ref.length))DSEG=DS.env.length?'env':DS.sent.length?'sent':DS.acc.length?'acc':'env';
 var DG={env:['À envoyer','Aucun devis à envoyer.'],sent:['Envoyés','Aucun devis en attente de réponse.'],acc:['Acceptés','Pas encore de devis accepté.'],ref:['Refusés','']}[DSEG];
 var li=ligneFv,somD=function(L){return L.reduce(function(t,d){return t+(+d.ht||0)},0)};
 var h='<div class="cf"><div class="row cf-top"><h2>Devis</h2><span class="cf-n">'+(DVD?'Ce que vos clients reçoivent':DVERR?esc(DVERR):'Chargement…')+'</span></div>'+
  /* 1/12 Cyril : page Devis en widgets, « Créer un devis » = le bouton rond + des autres pages */
  '<button class="btn go cf-go" type="button" data-vnd aria-label="Créer un devis"><span class="lab"><span class="ic">'+ICS.plus+'</span><span>Créer un devis</span></span></button>'+
  /* 3/12 Cyril : bandeau « pré-devis attend votre vérification » retiré de la page Devis (place pour la liste) */
  /* les onglets en tuiles carrées avec leur nombre (comme la démo, Cyril 1/12) */
  (function(T){return '<div class="dvw-f" role="tablist" aria-label="Devis" style="--n:'+T.length+'">'+T.map(function(x){return '<button role="tab" type="button" class="dvw-t" data-vdseg="'+x[0]+'" aria-selected="'+(DSEG===x[0])+'"><span class="dvw-h"><span class="dvw-i">'+(ICS[{env:'pre',sent:'mail',acc:'val',ref:'pre'}[x[0]]]||'')+'</span><span class="dvw-n">'+(DVD?x[2]:'…')+'</span></span><span class="dvw-m">'+(DVD&&x[2]?eur(Math.round(somD(DS[x[0]]))).replace(/,00 €/,' €'):'')+'</span><b>'+x[1]+'</b></button>'}).join('')+'</div>'})([['env','À envoyer',DS.env.length],['sent','Envoyés',DS.sent.length],['acc','Acceptés',DS.acc.length]].concat(DS.ref.length?[['ref','Refusés',DS.ref.length]]:[]))+'</div>'+
  /* la liste dans un bloc qui défile seul jusqu'à la barre, flèche + flou (devis.js PCDVL) ; les demandes suivent dans le même bloc */
  '<div class="dvw-lw"><div class="card vsec pdv-docs dvw-l">'+(DVD?(DS[DSEG].length?DS[DSEG].map(li).join('')+'<div class="fvr-tot"><span>Total '+DG[0].toLowerCase()+'</span><b>'+eur(somD(DS[DSEG]))+' HT</b></div>':'<p class="vst">'+DG[1]+'</p>'):'<p class="vst">…</p>')+
  /* sans Cliky : les demandes reçues de vos clients, à chiffrer à la main */
  (!CK&&(a.length||f.length)?'<div class="pdv-gt"><b>Demandes à chiffrer</b><span>'+(a.length+f.length)+'</span></div>'+cartes(a.concat(f),''):'')+
  (v.length?'<div class="pdv-gt"><b>Demandes en cours</b><span>'+v.length+' · devis validés et suivantes</span></div>'+cartes(v,''):'')+
  '</div><i class="dvw-fl h" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></i><i class="dvw-fl b" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></i></div>';
 var vd=$('#vd');if(vd){vd.innerHTML=h;if(window.PCDVL)setTimeout(PCDVL,30)}
 /* Cyril 27/11 (signalement n°86) : bouton de la corbeille trop discret → vrai bouton bordé, avec le nombre de pré-devis dedans
    (lu une fois à chaque nouvelle liste) */
 if(LISTE&&!AP&&!LISTE._cache&&corbCompte.le!==LISTE._le){corbCompte.le=LISTE._le;corbCompte()}
 var va=$('#va');if(va)va.innerHTML=a.length?'<div class="vl">'+a.slice(0,4).map(carte).join('')+'</div>'+(a.length>4?'<button class="vbtn sm" type="button" data-vtab style="margin-top:8px">Voir les '+a.length+' demandes ›</button>':''):'<p class="vst">'+(LISTE?'Rien à valider. Profitez-en, ça ne durera pas.':'Chargement…')+'</p>';
 ['#badge'].forEach(function(s){var b=$(s);if(b){b.textContent=a.length;b.hidden=!a.length}});
 if(art.prenom){var hl=$('#hello');if(hl)hl.textContent='Bonjour '+art.prenom+'.';var ph=$('#phrase');if(ph)ph.textContent=a.length?(a.length===1?'Une demande attend votre validation. Le calcul est fait, il ne manque que votre œil.':a.length+' demandes attendent votre validation. Les calculs sont faits.'):'Aucune demande en attente : tout est à jour.'}
}
function charger(){if(!lsG(KJ))return;charge=Date.now();
 api('/espace/demandes').then(function(x){x._le=new Date().toISOString();LISTE=x;if(x.artisan&&x.artisan.options){var ka=lsG(KA)||{},av=JSON.stringify(ka.menus||{});ka.options=x.artisan.options;if(x.artisan.menus)ka.menus=x.artisan.menus;if(x.artisan.effectif!==undefined)ka.effectif=x.artisan.effectif;if(x.artisan.activite!==undefined)ka.activite=x.artisan.activite;if(x.artisan.profil!==undefined)ka.profil=x.artisan.profil;lsS(KA,ka);if(window.PCProfil)PCProfil.pose(ka);if(av!==JSON.stringify(ka.menus)&&window.PCMenus)window.PCMenus.applique()}ETAPES=x.etapes||[];lsS(KL,x);rendre();chargerDv()},
  function(e){var c=lsG(KL);if(c){c._cache=true;LISTE=c;ETAPES=c.etapes||[]}rendre();var vd=$('#vd');if(vd&&lsG(KJ))vd.insertAdjacentHTML('afterbegin','<div class="verr" style="margin-bottom:10px">'+esc(e.message)+'</div>')})}

/* les vrais devis (documents VosFactures) pour l'écran Devis (Cyril 29/11) */
function chargerDv(){if(!lsG(KJ))return;api('/espace/documents').then(function(x){DVD=(x.documents||[]).filter(function(d){return d.type==='devis'});DVERR='';rendre()},function(e){DVERR=/pas encore branché/i.test(e.message)?'Bientôt ici : vos devis (branchement en cours).':e.message;if(!DVD)DVD=[];rendre()})}
/* ---------- une demande ---------- */
function lignes(L,vide){return L&&L.length?L.map(function(l){return '<div class="vli'+(l.a_verifier?' vv':'')+'"><span>'+esc(l.libelle)+'</span><span class="x">'+eur(l.total)+'</span><small>'+qte(l.quantite)+' '+esc(l.unite)+' × '+eur(l.pu,4)+(l.a_verifier?' · '+icv('alerte')+'à vérifier':'')+'</small></div>'}).join(''):'<p class="vst">'+vide+'</p>'}
/* ---------- liste du matériel du chantier (promesse du site, 17/11) : tirée du pré-devis, à cocher, à envoyer au fournisseur ---------- */
function cleListe(){return 'pc-liste-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function lignesListe(p){var M={},O=[];(ED&&ED.materiaux||p.materiaux||[]).forEach(function(l){if(!(+l.quantite>0))return;var k=(l.libelle+'|'+(l.unite||'')).toLowerCase();
  if(!M[k]){M[k]={d:l.libelle,q:0,u:l.unite||'',m2:0};O.push(M[k])}M[k].q+=+l.quantite;M[k].m2+=+l.m2||0});
 var A=(p.attente||[]).map(function(a){return {d:a.libelle,q:+a.quantite||0,u:a.unite||'',att:1}});return O.map(function(x){x.q=Math.round(x.q*100)/100;return x}).concat(A)}
function uL(x){return x.q>1&&/^(barre|boîte|plaque|rouleau|sac|pièce|paquet|lot|seau|sachet|carton|botte|cartouche|tube|unité)$/.test(x.u)?x.u.replace(/^(.*)$/,'$1s'):x.u}
function texteListe(p){var k=COUR&&COUR.contact||{},L=lignesListe(p);
 return 'Liste du matériel · chantier '+(k.nom||'')+(k.ville?' ('+k.ville+')':'')+'\n\n'+L.filter(function(x){return !x.att}).map(function(x){return '- '+qte(x.q)+' '+uL(x)+(x.m2>0?' ('+qte(Math.round(x.m2*100)/100)+' m²)':'')+' · '+x.d}).join('\n')+
  (L.some(function(x){return x.att})?'\n\nÀ chiffrer à part :\n'+L.filter(function(x){return x.att}).map(function(x){return '- '+(x.q?qte(x.q)+' '+uL(x)+' · ':'')+x.d}).join('\n'):'')}
function listeMatHTML(p){var L=lignesListe(p);if(!L.length)return '';var C=lsG(cleListe())||{},n=L.filter(function(x){return C[x.d]}).length;
 var li=function(x){return '<label class="vlm-i'+(C[x.d]?' ok':'')+'"><input type="checkbox" data-vlm="'+esc(x.d)+'"'+(C[x.d]?' checked':'')+'><b>'+(x.q?esc(qte(x.q)+' '+uL(x)):'')+(x.m2>0?'<small style="display:block;font-weight:600">'+qte(Math.round(x.m2*100)/100)+' m²</small>':'')+'</b><span>'+esc(x.d)+'</span></label>'};
 return '<details class="card vsec vlm"><summary><span>'+icv('liste')+'Liste du matériel</span><small>'+L.length+' article'+(L.length>1?'s':'')+(n?' · '+n+' coché'+(n>1?'s':''):'')+'</small></summary>'+
  '<p class="vst" style="padding:6px 0 4px">Tout ce qu\'il faut acheter pour ce chantier, en boîtes et rouleaux entiers. Cochez au fur et à mesure.</p>'+
  L.filter(function(x){return !x.att}).map(li).join('')+
  (L.some(function(x){return x.att})?'<p class="vst" style="padding:10px 0 2px"><b>À chiffrer à part</b> (prix demandé au fournisseur)</p>'+L.filter(function(x){return x.att}).map(li).join(''):'')+
  '<div class="vbtns" style="margin-top:12px"><button class="vbtn sm" type="button" data-vlmenv>'+icv('mail')+'Envoyer</button><button class="vbtn sm" type="button" data-vlmcp>Copier</button><button class="vbtn sm" type="button" data-vlmimp>Imprimer</button></div></details>'}
document.addEventListener('change',function(e){var c=e.target;if(!c||!c.hasAttribute||!c.hasAttribute('data-vlm'))return;var C=lsG(cleListe())||{},k=c.getAttribute('data-vlm');if(c.checked)C[k]=1;else delete C[k];lsS(cleListe(),C);var l=c.closest('.vlm-i');if(l)l.classList.toggle('ok',c.checked)});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vlmenv],[data-vlmcp],[data-vlmimp]');if(!b)return;e.preventDefault();var p=COUR&&COUR.pre_devis[0];if(!p)return;var t=texteListe(p);
 if(b.hasAttribute('data-vlmcp')){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){toast2('Liste copiée','Collez-la dans un message ou un e-mail.')},function(){toast2('Copie impossible','Utilisez « Envoyer ».')})}
 else if(b.hasAttribute('data-vlmenv')){if(navigator.share)navigator.share({title:'Liste du matériel',text:t}).catch(function(){});else location.href='mailto:?subject='+encodeURIComponent('Liste du matériel')+'&body='+encodeURIComponent(t)}
 else{var w=window.open('','_blank');if(!w){toast2('Fenêtre bloquée','Autorisez les fenêtres pour imprimer.');return}
  w.document.write('<!doctype html><meta charset="utf-8"><title>Liste du matériel</title><style>body{font:15px/1.5 system-ui,sans-serif;margin:32px;color:#111}h1{font-size:20px}li{margin:6px 0;list-style:none}li::before{content:"☐  "}</style><h1>'+esc(t.split('\n')[0])+'</h1><ul>'+t.split('\n').slice(2).map(function(x){return x.indexOf('- ')===0?'<li>'+esc(x.slice(2))+'</li>':x?'<h3>'+esc(x)+'</h3>':''}).join('')+'</ul>');
  w.document.close();setTimeout(function(){w.print()},300)}});
function liste(t,L,cl){return L&&L.length?'<div class="card vsec"><h3>'+t+'</h3><ul class="vul">'+L.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':''}
var LIB={delai:'Délai',msg:'Message',budget:'Budget',message:'Message',objectif:'Objectif',aides:'Aides',disponibilites:'Disponibilités',visite:'Visite'};
var TRAV={cloison:'Cloison',doublage:'Doublage / isolation des murs',plafond:'Plafond',rampants:'Rampants',combles:'Combles',fenetres:'Fenêtres',portes:'Portes',sols:'Sols',autre:'Autre'};
/* Fiche client du pré-devis (Cyril 25/11 « rien à voir avec l'Espace, trop vieux ») : même forme que les fiches Clients du nouvel Espace :
   initiales + nom, 4 ronds d'action (Appeler, SMS, E-mail, Itinéraire), coordonnées dans une tuile, puis sa demande. */
var ICF={tel:'<path d="M5 4h3l2 5-2 1.5a11 11 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',sms:'<path d="M4 5h16v11H9l-5 4z"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',route:'<path d="M3 11l18-8-8 18-2-8z"/>'};
function icF(n){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICF[n]+'</svg>'}
function ficheCliHTML(k,o,d,aP){var nom=String(k.nom||'Client'),ini=nom.split(/\s+/).filter(Boolean).slice(0,2).map(function(x){return x.charAt(0).toUpperCase()}).join('')||'?',adr=[k.adresse,k.cp,k.ville].filter(Boolean).join(' ');
 var A=function(href,ic,t,gps){return href?(gps?'<button type="button" class="vfc-a" data-gps="'+esc(href)+'">':'<a class="vfc-a" href="'+esc(href)+'">')+icF(ic)+'<span>'+t+'</span>'+(gps?'</button>':'</a>'):'<span class="vfc-a off">'+icF(ic)+'<span>'+t+'</span></span>'};
 var L=function(t,v,href){return v?'<div><small>'+t+'</small>'+(href?'<a href="'+esc(href)+'">'+esc(v)+'</a>':'<b>'+esc(v)+'</b>')+'</div>':''};
 return '<div class="vfc"><div class="vfc-h"><span class="vfc-i">'+esc(ini)+'</span><b>'+esc(nom)+'</b><small>'+esc([k.ville,quand(k.cree_le)?'demande du '+quand(k.cree_le):''].filter(Boolean).join(' · '))+'</small>'+(o&&o.etape?'<em>'+esc(o.etape)+'</em>':'')+'</div>'+
  '<div class="vfc-acts">'+A(k.telephone?'tel:'+k.telephone:'','tel','Appeler')+A(k.telephone?'sms:'+k.telephone:'','sms','SMS')+A(k.email?'mailto:'+k.email:'','mail','E-mail')+A(adr,'route','Itinéraire',1)+'</div>'+
  '<div class="vfc-c vfc-kv">'+L('Téléphone',k.telephone,k.telephone?'tel:'+k.telephone:'')+L('E-mail',k.email,k.email?'mailto:'+k.email:'')+L('Adresse',adr||'non renseignée')+'</div>'+
  (aP?'':'<button type="button" class="vfc-c vfc-np" data-vplannew>'+ICPLAN+'<span><b>Créer le plan</b><small>Pas de plan pour ce client. Dessinez-le, par exemple pendant la visite.</small></span><i aria-hidden="true">+</i></button>')+
  demandeHTML(d.demande)+'</div>'}
function demandeHTML(D){if(!D)return '<p class="vfc-t">Sa demande</p><div class="vfc-c"><p class="vfc-v">Les réponses du formulaire ne sont pas encore rangées ici. Le pré-devis en tient déjà compte.</p></div>';
 var r=[];if(D.travaux&&D.travaux.length)r.push(['Travaux',D.travaux.map(function(t){return TRAV[t]||t}).join(', ')]);
 var lg=D.logement||{};var lo=[lg.type,[lg.cp,lg.commune].filter(Boolean).join(' '),Array.isArray(lg.ou)&&lg.ou.length?lg.ou.join(', '):null,lg.niveau!=null&&lg.niveau!==''?(+lg.niveau?'étage '+lg.niveau:'rez-de-chaussée'):null,lg.ascenseur?'ascenseur : '+lg.ascenseur:null].filter(Boolean).join(' · ');if(lo)r.push(['Logement',lo]);if(lg.age)r.push(['Plus de 2 ans',lg.age]);if(lg.occupe)r.push(['Habité pendant les travaux',lg.occupe]);if(Array.isArray(lg.pcs)&&lg.pcs.length)r.push(['Pièces en travaux',lg.pcs.join(', ')]);if(lg.mur)r.push(['Murs',lg.mur+(lg.isocote?' · isolation '+String(lg.isocote).toLowerCase():'')]);if(lg.cuis)r.push(['Cuisine',lg.cuis]);if(lg.sdb)r.push(['Salle de bain',lg.sdb+(Array.isArray(lg.sdbeq)&&lg.sdbeq.length?' : '+lg.sdbeq.join(', '):'')]);if(lg.elec)r.push(['Électricité',lg.elec]);if(lg.plomb)r.push(['Plomberie',lg.plomb]);if(lg.chauf)r.push(['Chauffage',lg.chauf]);
 var p=D.details&&D.details.plan;if(p){var np=0;(p.floors||[]).forEach(function(f){np+=(f.rooms||[]).length});r.push(['Plan dessiné',(np?np+' pièce'+(np>1?'s':'')+' · ':'')+(p.surface_totale_m2?qte(p.surface_totale_m2)+' m² au sol':'')]);if(p.aide_demandee)r.push(['Plan à vérifier',p.aide_demandee])}
 var pj=D.projet||{};Object.keys(pj).forEach(function(k){var v=pj[k];if(v!==''&&v!=null&&typeof v!=='object')r.push([LIB[k]||k.charAt(0).toUpperCase()+k.slice(1).replace(/_/g,' '),String(v)])});
 var F=D.fichiers||{},ph=(F.photos_liens||[]).filter(okLien),pl=(F.plans_liens||[]).filter(okLien);
 if(!ph.length&&F.photos&&F.photos.length)r.push(['Photos',F.photos.length+' envoyée(s) avec la demande (pas rangées dans la fiche)']);
 var g='';if(p&&(p.floors||[]).some(function(f){return (f.pieces||[]).length}))g+='<button class="vbtn go" type="button" data-vplan style="width:100%;margin-top:12px">'+icv('plan')+'Voir le plan dessiné par le client</button>';
 g+=mursHTML(D.murs);
 if(ph.length)g+='<h3 style="margin-top:12px">Photos du client ('+ph.length+')</h3><div class="vph">'+ph.map(function(x,i){return '<a href="'+esc(x.url)+'" target="_blank" rel="noopener"><img src="'+esc(x.url)+'" alt="Photo '+(i+1)+'" loading="lazy"></a>'}).join('')+'</div>';
 if(pl.length)g+='<h3 style="margin-top:12px">Plans joints ('+pl.length+')</h3><ul class="vul">'+pl.map(function(x,i){return '<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener">'+icv(/\.pdf$/i.test(x.nom||'')?'doc':'image')+'Plan '+(i+1)+'</a></li>'}).join('')+'</ul>';
 return '<p class="vfc-t">Sa demande</p><div class="vfc-c"><div class="vfc-kv">'+r.map(function(x){return '<div><small>'+esc(x[0])+'</small><b>'+esc(x[1])+'</b></div>'}).join('')+'</div>'+(g?'<div class="vfc-g">'+g+'</div>':'')+'</div>'}
/* Murs vus de face par le client (formulaire, « Vos murs », 18/11) : un dessin par mur, ce qui est à créer / à changer / en place. */
var MCOUL={'À créer':['#A8823F','À créer'],'À changer':['#C2410C','À changer'],'Déjà en place':['#8A93A6','En place'],'Je ne sais pas':['#5B6478','?']};
/* Cyril 28/11 : « avoir accès avec le plan aux vues de face aussi, pour les voir et les modifier » : les murs vus de face du client (Vos murs)
   et ses lumières du plafond sont posés dans « Murs et plafond » du plan de l'artisan, seulement là où l'artisan n'a encore rien enregistré. */
var VFT={'Prise':'pc','Prise plan de travail':'pc','Prise double':'pc2','Prise triple':'pc3','Prise quadruple':'pc4','Prise TV':'tv','Prise internet (RJ45)':'rj','Prise TV / internet':'tv','Interrupteur':'int','Va-et-vient':'vv','Applique':'app','Interphone':'iph','Tableau électrique':'tab','Chauffe-eau':'cee','Radiateur':'rad','Sèche-serviettes':'ss'};
var VFN={pc:'Prise 16 A',pc2:'Prise double',pc3:'Prise triple',pc4:'Prise quadruple',tv:'Prise TV',rj:'Prise internet (RJ45)',int:'Interrupteur',vv:'Va-et-vient',app:'Applique',iph:'Interphone',tab:'Tableau électrique',cee:'Chauffe-eau',rad:'Radiateur',ss:'Sèche-serviettes'};
function vfPlan(D){var P=D&&D.details&&D.details.plan;if(!P||!P.floors)return P;try{P=JSON.parse(JSON.stringify(P))}catch(e){return P}
 var area=function(Q){var s=0;for(var i=0;i<Q.length;i++){var a=Q[i],b=Q[(i+1)%Q.length];s+=a[0]*b[1]-b[0]*a[1]}return s},
  inP=function(Q,x,y){var c=false;for(var i=0,j=Q.length-1;i<Q.length;j=i++){var a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 /* les murs de chaque étage : bords des pièces et cloisons à créer, avec ce que l'artisan a déjà enregistré (jamais écrasé) */
 var SEG=P.floors.map(function(f){var L=[];(f.pieces||[]).forEach(function(pe){var Q=pe.points||[],sg=area(Q)>=0?1:-1;pe.murs=pe.murs||[];
   Q.forEach(function(a,i){var b=Q[(i+1)%Q.length];if(!pe.murs[i])return;L.push({a:a,b:b,Q:Q,fromA:sg>0,deja:!!pe.murs[i].equipements,put:function(E){pe.murs[i].equipements=(pe.murs[i].equipements||[]).concat(E)}})});
   (pe.cloisons_a_creer||[]).forEach(function(c){var C=c.points||[];var deja=!!c.equipements_par_longueur;for(var k=0;k<C.length-1;k++)(function(k){L.push({a:C[k],b:C[k+1],fromA:true,deja:deja,put:function(E){var T=c.equipements_par_longueur||(c.equipements_par_longueur=[]);while(T.length<C.length)T.push(null);T[k]=(T[k]||[]).concat(E)}})})(k)})});return L});
 (Array.isArray(D.murs)?D.murs:[]).forEach(function(pc){var fi=pc.fi!=null?pc.fi:pc.niveau_i||0,S=SEG[fi];if(!S)return;
  (pc.murs||[]).forEach(function(m){if(!m.a_m||!m.b_m)return;var A=m.a_m,B=m.b_m,Lc=Math.hypot(B[0]-A[0],B[1]-A[1])*100||+m.longueur_cm||1,ux=(B[0]-A[0]),uy=(B[1]-A[1]),ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;
   (m.elements||[]).forEach(function(e){var t=VFT[e.type];if(!t)return;var w=+e.largeur_cm||0,tt=Math.max(0,Math.min(1,((+e.x_cm||0)+w/2)/Lc)),p=[A[0]+(B[0]-A[0])*tt,A[1]+(B[1]-A[1])*tt],q=[p[0]-uy*.15,p[1]+ux*.15],best=null;
    S.forEach(function(sg){var dx=sg.b[0]-sg.a[0],dy=sg.b[1]-sg.a[1],L=Math.hypot(dx,dy)||1;if(Math.abs((dx/L)*uy-(dy/L)*ux)>.05)return;var c=((p[0]-sg.a[0])*dx+(p[1]-sg.a[1])*dy)/L;if(c<-.02||c>L+.02)return;var d=Math.abs((p[0]-sg.a[0])*dy/L-(p[1]-sg.a[1])*dx/L);if(sg.Q&&!inP(sg.Q,q[0],q[1]))d+=.5;if(d<.12&&(!best||d<best.d))best={sg:sg,d:d,c:c,L:L}});
    if(!best||best.sg.deja)return;var c=Math.max(0,Math.min(best.L,best.c))*100,x=Math.round(best.sg.fromA?c:best.L*100-c);
    best.sg.put([{t:t,n:VFN[t],x:x,h:Math.round((+e.hauteur_du_sol_cm||0)+(+e.hauteur_cm||0)/2),st:/créer|changer/i.test(e.etat||'')?'faire':'exist',ch:/changer/i.test(e.etat||'')?1:undefined,client:1}])})})});
 /* lumières du plafond : dans la pièce du plan qui les contient */
 (Array.isArray(D.lumieres)?D.lumieres:[]).forEach(function(l){(l.positions_m||[]).forEach(function(o){if(!o.pos_m)return;var x=o.pos_m[0],y=o.pos_m[1],t=/spot/i.test(o.type)?'spot':'pl';
  P.floors.some(function(f,fi){var pc=(D.murs||[]).filter(function(m){return m.piece===l.piece})[0];if(pc&&(pc.fi!=null?pc.fi:pc.niveau_i||0)!==fi)return false;return(f.pieces||[]).some(function(pe){if(!pe.points||!inP(pe.points,x,y))return false;if(pe._lumDeja==null)pe._lumDeja=!!pe.plafond_equipements;if(pe._lumDeja)return true;
   (pe.plafond_equipements||(pe.plafond_equipements=[])).push({t:t,n:t==='spot'?'Spot encastré':'Point lumineux (plafonnier)',x:x,y:y,st:'faire',client:1});return true})})})});
 P.floors.forEach(function(f){(f.pieces||[]).forEach(function(pe){delete pe._lumDeja})});
 return P}
function murFace(m,H){var L=Math.max(50,+m.longueur_cm||0),E=m.elements||[],W=300,k=W/L,Hh=Math.round(H*k),sv='<svg viewBox="-2 -2 '+(W+4)+' '+(Hh+22)+'" class="vmf-s" role="img" aria-label="Mur '+m.mur+'"><rect x="0" y="0" width="'+W+'" height="'+Hh+'" fill="var(--surface,#fff)" stroke="currentColor" stroke-width="1.5" rx="2"/>';
 E.forEach(function(e){var c=MCOUL[e.etat]||MCOUL['Je ne sais pas'],w=Math.max(5,(+e.largeur_cm||10)*k),h=Math.max(5,(+e.hauteur_cm||10)*k),x=(+e.x_cm||0)*k,y=Hh-((+e.hauteur_du_sol_cm||0)*k)-h;sv+='<rect x="'+x.toFixed(1)+'" y="'+Math.max(0,y).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+h.toFixed(1)+'" rx="1.5" fill="'+c[0]+'" fill-opacity=".22" stroke="'+c[0]+'" stroke-width="1.3"'+(e.etat==='Je ne sais pas'?' stroke-dasharray="3 2"':'')+'><title>'+esc(e.type+' · '+e.etat)+'</title></rect>'});
 sv+='<text x="'+(W/2)+'" y="'+(Hh+17)+'" text-anchor="middle" font-size="15" fill="currentColor">Mur '+m.mur+' · '+qte(L/100)+' m</text></svg>';
 var cpt={};E.forEach(function(e){if(e.etat==='Déjà en place'||/^(Porte|Fenêtre)$/.test(e.type))return;var key=e.type+'|'+e.etat;cpt[key]=(cpt[key]||0)+1});
 var li=Object.keys(cpt).map(function(key){var p=key.split('|'),c=MCOUL[p[1]]||MCOUL['Je ne sais pas'];return '<li><i style="background:'+c[0]+'"></i>'+cpt[key]+' × '+esc(p[0])+' <small>'+esc(c[1])+'</small></li>'}).join('');
 return '<figure class="vmf">'+sv+(li?'<ul>'+li+'</ul>':'')+'</figure>'}
function mursHTML(M){if(!Array.isArray(M)||!M.length)return '';
 return '<h3 style="margin-top:12px">Murs vus de face par le client</h3><p class="vst" style="padding:0;margin:0 0 6px">Ce que le client a montré mur par mur : <b style="color:#A8823F">à créer</b>, <b style="color:#C2410C">à changer</b>, en place, ou « je ne sais pas » (pointillés). À vérifier au rendez-vous.</p>'+M.map(function(p){var H=+p.hauteur_cm||250;return '<div class="vmp"><b>'+esc(p.piece||'Pièce')+'</b>'+(p.niveau?' <small>· '+esc(p.niveau)+'</small>':'')+(p.photos?' <small>· '+p.photos+' photo'+(p.photos>1?'s':'')+'</small>':'')+(p.note?'<p class="vmn">« '+esc(p.note)+' »</p>':'')+'<div class="vmg">'+(p.murs||[]).map(function(m){return murFace(m,H)}).join('')+'</div></div>'}).join('')}
function okLien(x){return x&&typeof x.url==='string'&&/^https:\/\/[^\s"'<>]+$/.test(x.url)}
function ouvrirDemande(c,fin){if(!c)return;
 if(!lsG(KJ)){apres=function(){ouvrirDemande(c,fin)};connexion();return}
 ouvrir('Demande<small>Chargement…</small>','<p class="vst">Lecture de la fiche du client…</p>');
 api('/espace/demande?c='+encodeURIComponent(c)).then(function(x){afficher(x.demande);if(typeof fin==='function')try{fin()}catch(e){}},function(e){if(!lsG(KJ))return;ouvrir('Demande<small>Impossible de l\'ouvrir</small>','<div class="verr">'+esc(e.message)+'</div>','<button class="vbtn" type="button" data-vfermer>Fermer</button><button class="vbtn go" type="button" data-vc="'+esc(c)+'">Réessayer</button>')})}
var COUR=null;
/* Plan dessiné par le client : le module Plan s'ouvre en mode artisan et reçoit le plan de la demande.
   Les retouches de l'artisan restent sur cet appareil (une sauvegarde par client). */
var VPNEW=false;
function voirPlan(nouveau){var D=COUR&&COUR.demande,P=D&&D.details&&D.details.plan,pm=lsG(clePm());if(!P&&!pm&&!nouveau)return;var k=COUR.contact||{},nom=k.nom||'le client',moi=!P;VPNEW=moi;
 VPOUV=1;VPMOD=0;ouvrir(icv('plan')+'Plan de '+esc(nom)+(moi?'<small>Dessiné par vous · le pré-devis le reprend quand vous recalculez</small>':'<small>Dessiné par le client avec sa demande · tailles à confirmer à la visite</small>'),'<iframe id="vplanf" title="Plan du client" allow="microphone" style="width:100%;border:0;border-radius:14px;background:var(--card)" src="plan.html?embed=1&attendre=1&barre=1&v=85&chantier=c-'+encodeURIComponent(k.id||'')+'&cn='+encodeURIComponent(nom||'')+'"></iframe>');cadre();
 }
addEventListener('message',function(e){var f=document.getElementById('vplanf');if(!f||e.source!==f.contentWindow)return;var d=e.data||{};
 if(d.type==='proclik-plan-ready'){var D=COUR&&COUR.demande,k=COUR&&COUR.contact||{};f.contentWindow.postMessage({type:'proclik-plan-load',plan:vfPlan(D),prenom:k.prenom||'',nouveau:VPNEW},'*')}
 /* Plan retouché par l'artisan : gardé ici jusqu'au recalcul (sauf s'il est identique au plan déjà recalculé) */
 if(d.type==='proclik-plan-modifie'&&d.plan&&COUR&&COUR.contact){var D2=COUR.demande,P2=D2&&D2.plan_corrige_le&&D2.details&&D2.details.plan;if(P2&&JSON.stringify(P2)===JSON.stringify(d.plan))lsS(clePm(),null);else{pmGarder(clePm(),d.plan);VPMOD=1}}});
/* Appareil plein (22/11) : on garde le plan sans ses photos et on le dit, au lieu de tout perdre sans rien dire */
function pmSansPh(k,v){if(typeof v==='string'&&/^data:image/.test(v))return undefined;if(Array.isArray(v)&&v.length&&v.every(function(x){return x&&typeof x.u==='string'&&/^data:image/.test(x.u)}))return undefined;return v}
var pmAv=0;function pmGarder(k,plan){var o={t:Date.now(),plan:plan},n=0;try{localStorage.setItem(k,JSON.stringify(o))}catch(e){try{localStorage.setItem(k,JSON.stringify(o,pmSansPh));n=1}catch(e2){n=2}}if(n&&Date.now()-pmAv>90000&&window.PCX&&PCX.toast){pmAv=Date.now();PCX.toast(n===2?'Plan pas gardé':'Photos du plan pas gardées',n===2?'Plus de place sur cet appareil. Ne fermez pas la page et libérez de la place.':'Plus de place sur cet appareil. Le plan est gardé, mais pas ses photos : gardez-les aussi dans votre galerie.')}}
/* Le pré-devis à valider, comme un devis qu'on travaille (Cyril, 31/10) : le total, le plan, les lignes modifiables d'un appui,
   « + Ajouter une ligne », puis un seul gros bouton en bas, en deux appuis. Plus de « Changer d'étape » : l'étape suit les validations.
   Les retouches restent sur cet appareil jusqu'à la création du devis, qui les envoie (mêmes taux de marge et de frais généraux). */
var ED=null,VTAB='devis',MODE='pre',ND=null;
function T(){return MODE==='nd'?ND:ED}
function retour(){if(planFini())return;var r=MODE==='nd'?rendreND():afficher(COUR);vdvRetour();return r}
/* 4/12 : une ligne ouverte depuis le pré-devis en grand (vue-devis.js) : en sortant de l'éditeur, on revient dans la fenêtre, sur le même travail */
function vdvRetour(){var f=window.__vdvR;if(!f)return;window.__vdvR=null;setTimeout(function(){try{f()}catch(e){console.error(e)}},0)}
/* 4/12 Cyril (pré-devis v2) : changer la quantité ou le prix d'une ligne depuis la fenêtre du bas ; mêmes règles que l'éditeur de ligne */
function lgRef(ref){var r=String(ref||'').split('|'),c=r[0],i=+r[1];if(!ED||!ED[c]||!ED[c][i])return null;return {c:c,i:i,l:ED[c][i]}}
function lgApp(l,champ,v){if(champ==='q'){if(+l.m2>0&&+l.quantite>0)l.m2=Math.round(l.m2*v/l.quantite*100)/100;l.quantite=v}else l.pu=v;l.total=Math.round((+l.quantite||0)*(+l.pu||0)*100)/100}
function lgMod(ref,champ,v){var R=lgRef(ref);if(!R||!(v>0))return false;var av=JSON.parse(JSON.stringify(R.l));lgApp(R.l,champ,v);if(R.l.a_verifier)delete R.l.a_verifier;garderEd();
 try{if(champ==='pu')document.dispatchEvent(new CustomEvent('pcv-ligne',{detail:{avant:av,apres:R.l,cle:R.c}}))}catch(e){}
 try{if($('#vov-b'))refaireResume(ajC())}catch(e){}return true}
function lgSim(ref,champ,v){var R=lgRef(ref);if(!R||!(v>0))return null;var sv=JSON.stringify(R.l);lgApp(R.l,champ,v);var d=null;try{d=devisDonnees()}catch(e){}ED[R.c][R.i]=JSON.parse(sv);return d}
function creerDepuisVue(){var k=COUR&&COUR.contact,pd=COUR&&COUR.pre_devis[0];if(!k||!pd)return Promise.reject(new Error('Pas de pré-devis ouvert.'));
 if(manque(pd).length)return Promise.reject(new Error('Il manque le prix du fournisseur.'));var c=k.id,lg=ED&&ED.touche?{materiaux:ED.materiaux,main_oeuvre:ED.main_oeuvre}:undefined;
 return api('/espace/devis',{method:'POST',body:{contact:c,lignes:lg,forcer:!!(pd.attente&&pd.attente.length),ajustement:ajC()||undefined,marge:mgO()==null?undefined:mgO(),fg:fgO()==null?undefined:fgO(),achatTtc:kM()>1||undefined}}).then(function(x){
  if(!x.deja)lsS(cleLg(),null);if(x.devis&&!x.deja)COUR.devis_pd={id:x.devis.id,le:pd.le};avancer('creer');try{chargerDocs(c);chargerFa()}catch(e){}return x})}
/* Recalcul tout seul (Cyril 26/11) : en sortant du plan qu'il vient de modifier, l'artisan arrive directement sur le nouveau calcul
   (nouveau total, d'où vient l'écart, lignes à garder), sans chercher « ↻ Recalculer ». Rien n'est enregistré sans « Garder ce calcul ». */
var VPOUV=0,VPMOD=0;
function planFini(){if(!VPOUV)return false;var m=VPMOD;VPOUV=0;VPMOD=0;var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];
 if(!m||!lsG(clePm())||!p||!p.lue||MODE!=='pre')return false;afficher(COUR);recalc();return true}
function cleLg(){return 'pc-lg-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
/* 4/12 Cyril : « le nombre de jours, et pouvoir modifier le prix par jour, qui se répercute sur le prix final automatiquement ».
   Les jours restent ceux du calcul (Mes cadences) ; le prix par jour choisi pour ce client (pc-pj-<contact>) fait monter ou baisser
   chaque ligne de main-d'œuvre d'autant. Chaque ligne garde son facteur (l.pj) : il est retiré pour reconnaître les vraies retouches
   et remis après un recalcul. */
/* 4/12 Cyril : « possible de modifier le pourcentage de marge pris sur le matériel ? » — marge choisie pour ce client (pc-mg-<contact>, en %),
   à la place de celle des tarifs ; les frais généraux gardent leur taux. Envoyée au vrai devis (service : lignesDevis, marge). */
/* 4/12 Cyril : « en auto-entreprise on achète le matériel TTC ». Sans TVA (Réglages > Ma TVA = je ne facture pas la TVA),
   l'artisan ne récupère pas la TVA de ses achats : son vrai coût est le TTC. Le matériel compte donc TVA comprise (20 %),
   la marge s'applique là-dessus, et le devis suit (service : achatTtc). */
var TVA_ACHAT=20;
function kM(){return lsG('pc-form-tva')==='non'?1+TVA_ACHAT/100:1}
function cleMg(){return 'pc-mg-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function mgO(){var v=lsG(cleMg());return v==null||v===''||!isFinite(+v)?null:Math.max(0,Math.min(200,+v))}
function mgT(tm0){var o=mgO();return o==null?tm0:o/100}
function mgBase(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p)return 0;var t=p.totaux||{},sm=(p.materiaux||[]).reduce(function(a,l){return a+(l.off?0:+l.total||0)},0);return sm>0&&t.marge?Math.round(t.marge/sm*1000)/10:0}
function mgC(){var o=mgO();return o==null?mgBase():o}
/* 4/12 Cyril « oui fais ça » : les frais généraux se règlent aussi pour ce client (comme la marge) ; envoyés au vrai devis (service : fg) */
function cleFg(){return 'pc-fg-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function fgO(){var v=lsG(cleFg());return v==null||v===''||!isFinite(+v)?null:Math.max(0,Math.min(50,+v))}
function fgT(tf0){var o=fgO();return o==null?tf0:o/100}
function fgBase(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p)return 0;var t=p.totaux||{},s=function(L){return (L||[]).reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)},sm=s(p.materiaux),so=s(p.main_oeuvre),tm0=sm>0&&t.marge?t.marge/sm:0,b0=sm*(1+tm0)+so+(t.deplacement||0);return b0>0&&t.frais_generaux?Math.round(t.frais_generaux/b0*1000)/10:0}
function fgC(){var o=fgO();return o==null?fgBase():o}
function fgSet(n){var b=fgBase();n=n==null||n==='m'?null:Math.round(+n*10)/10;if(n!=null&&(!isFinite(n)||n<0||n>50))return;if(n!=null&&Math.abs(n-b)<.05)n=null;lsS(cleFg(),n);if(ED)refaireResume(ajC())}
function mgSet(n){var b=mgBase();n=n==null||n==='m'?null:Math.round(+n*10)/10;if(n!=null&&(!isFinite(n)||n<0||n>200))return;if(n!=null&&Math.abs(n-b)<.05)n=null;lsS(cleMg(),n);if(ED)refaireResume(ajC())}
function pc(v){return String(Math.round(v*10)/10).replace('.',',')+'\u00a0%'}
function mgHTML(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p||!ED)return '';var b=mgBase(),c=mgC(),o=mgO(),r5=function(v){return Math.max(0,Math.round(v/5)*5)};
 var sm=ED.materiaux.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)*kM(),Q=[r5(b-5),b,r5(b+5),r5(b+10)].filter(function(v,i,A){return A.indexOf(v)===i});
 return '<p class="vpc-st">Marge sur le matériel pour ce client</p><div class="vpa"><button type="button" class="vpa-b" data-vmg="'+Math.max(0,Math.round(c)-1)+'" aria-label="Baisser de 1 %">−</button><div class="vpa-v'+(o!=null?(c<b?' r':' s'):'')+'"><b>'+pc(c)+'</b><small>'+(o!=null?'pour ce client':'mes tarifs')+'</small></div><button type="button" class="vpa-b" data-vmg="'+(Math.round(c)+1)+'" aria-label="Monter de 1 %">+</button></div>'+
  '<div class="vpa-r">'+Q.map(function(v){var base=v===b;return '<button type="button" class="vpa-q'+((base?o==null:o===v)?' on':'')+'" data-vmg="'+(base?'m':v)+'">'+(base?'Normal':pc(v))+'</button>'}).join('')+'</div>'+
  '<p class="vpc-d">Sur <b>'+eur(sm)+'</b> de matériel acheté'+(kM()>1?' TTC':'')+', votre marge est de <b>'+eur(sm*c/100)+'</b> (avant frais généraux). Le prix final suit tout seul.</p>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vmg]');if(!b||!ED)return;mgSet(b.getAttribute('data-vmg'))});
function clePj(){return 'pc-pj-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function pjO(){var v=+lsG(clePj());return v>0?v:null}
function pjC(){return pjO()||pjBase()}
function pjF(){var b=pjBase(),o=pjO();return o&&b>0?o/b:1}
/* prix d'origine de la ligne (l.b) gardé pour revenir pile au centime ; si l'artisan a retouché la ligne entre-temps, on repart de sa retouche */
function pjB(l){var c=+l.pj||1;if(c===1)return [+l.pu||0,+l.total||0];var b=l.b;if(b&&Math.abs(Math.round(b[1]*c*100)/100-(+l.total||0))<.011&&Math.abs(Math.round(b[0]*c*10000)/10000-(+l.pu||0))<.0002)return b;return [(+l.pu||0)/c,(+l.total||0)/c]}
function pjAppl(E,F){if(!E||!E.main_oeuvre)return E;(E.main_oeuvre||[]).forEach(function(l){var c=+l.pj||1;if(Math.abs(F-c)<1e-6)return;var b=pjB(l);
  if(Math.abs(F-1)<1e-6){l.pu=Math.round(b[0]*10000)/10000;l.total=Math.round(b[1]*100)/100;delete l.pj;delete l.b}else{l.b=b;l.pu=Math.round(b[0]*F*10000)/10000;l.total=Math.round(b[1]*F*100)/100;l.pj=F}});return E}
function pjInv(l){if(!l.pj)return l;var o=Object.assign({},l),b=pjB(l);o.pu=Math.round(b[0]*10000)/10000;o.total=Math.round(b[1]*100)/100;delete o.pj;delete o.b;return o}
function edition(p){var s=lsG(cleLg());if(s&&s.le===p.le){s.four=s.four||{};return s}var c=function(L){return L.map(function(l){var o={libelle:l.libelle,quantite:l.quantite,unite:l.unite,pu:l.pu,total:l.total,a_verifier:l.a_verifier};if(l.off)o.off=true;if(l.groupe)o.groupe=l.groupe;if(l.m2)o.m2=l.m2;if(l.besoin)o.besoin=l.besoin;return o})};
 var e={le:p.le,materiaux:c(p.materiaux),main_oeuvre:c(p.main_oeuvre),touche:0,four:{}},R=lsG(cleRt());
 /* Après un recalcul : les retouches de l'artisan sont remises par-dessus le nouveau calcul */
 if(R&&R.avant!==p.le){e.materiaux=appliquerRt(e.materiaux,R.materiaux,R.choix,'materiaux');e.main_oeuvre=appliquerRt(e.main_oeuvre,R.main_oeuvre,R.choix,'main_oeuvre');e.touche=1;if(R.att===JSON.stringify((p.attente||[]).map(function(a){return a.libelle})))e.four=R.four||{};lsS(cleRt(),null);lsS(cleLg(),e)}
 var F=pjF();if(Math.abs(F-1)>1e-6){pjAppl(e,F);e.touche=1;lsS(cleLg(),e)}
 return e}
function cleRt(){return 'pc-rt-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function clePm(){return 'pc-planmod-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
/* Retouches de l'artisan = ce qui diffère du calcul de Cliky (lignes changées ou ajoutées, lignes enlevées) */
function retouches(p){if(!ED||!ED.touche||!p)return null;var R={n:0};['materiaux','main_oeuvre'].forEach(function(k){var o=(p[k]||[]).slice(),ch=[];(ED[k]||[]).map(pjInv).forEach(function(l){var i=-1;for(var j=0;j<o.length;j++)if(o[j]&&o[j].libelle===l.libelle&&o[j].quantite===l.quantite&&o[j].pu===l.pu&&o[j].total===l.total){i=j;break}if(i>=0)o[i]=null;else ch.push(l)});
  var pris={};ch=ch.map(function(l){for(var j=0;j<o.length;j++)if(o[j]&&!pris[j]&&o[j].libelle===l.libelle){pris[j]=1;return Object.assign({},l,{oq:o[j].quantite,opu:o[j].pu})}return l});
  var sup=o.filter(Boolean).map(function(x){return x.libelle});R[k]={ch:ch,sup:sup};R.n+=ch.length+sup.filter(function(x){return !ch.some(function(l){return l.libelle===x})}).length});return R.n?R:null}
function uPl(u,n){u=String(u||'');if(!(n>1)||/[sx]$/i.test(u)||/\s/.test(u)||u.length<3)return u;return /eau$|au$/i.test(u)?u+'x':u+'s'}
function rtFus(n,l,k,choix,cf){/* une retouche faite avant les titres par travaux reprend le travail de la ligne qu'elle remplace (sinon « Autres travaux ») */if(!l.groupe&&n.groupe)l=Object.assign({},l,{groupe:n.groupe});if(l.oq==null||n.quantite===l.oq)return l;
 var pl=Object.assign({},l,{quantite:n.quantite,total:R2(n.quantite*l.pu)});if(n.m2)pl.m2=n.m2;else delete pl.m2;
 if(l.quantite===l.oq){if(cf)cf.push({p:1});return pl}
 var c=(choix||{})[k+'|'+l.libelle];if(cf)cf.push({k:k,lib:l.libelle,plan:n.quantite,moi:l.quantite,u:l.unite||'',c:c==='moi'?'moi':'plan'});return c==='moi'?l:pl}
function appliquerRt(L,r,choix,k,cf){if(!r)return L;L=L.slice();var fait={};r.ch.forEach(function(l){var i=-1;for(var j=0;j<L.length;j++)if(!fait[j]&&L[j].libelle===l.libelle){i=j;break}if(i>=0){L[i]=rtFus(L[i],l,k,choix,cf);fait[i]=1}else{L.push(l);fait[L.length-1]=1}});
 r.sup.forEach(function(x){for(var j=0;j<L.length;j++)if(L[j]&&!fait[j]&&L[j].libelle===x){L[j]=null;break}});return L.filter(Boolean)}
/* Recalcul du pré-devis après une modification du plan (ou des prix) : fait par le programme, sans frais */
var RC=null;
/* garder (Cyril 26/11 « ne rien supprimer en recalculant ») : lignes retirées que l'artisan choisit de garder ; on redemande l'aperçu avec elles */
function recalc(re){var k=COUR&&COUR.contact;if(!k)return;var pm=lsG(clePm()),rm=lsG(cleRm()),old=re&&RC;if(!old)ouvrir(icv('recalc')+'Recalcul<small>Un instant…</small>','<p class="vst">Le calcul est refait avec '+(pm||rm?'vos modifications':'vos prix à jour')+'…</p>');
 api('/espace/recalcul',{method:'POST',body:{contact:k.id,plan:pm&&pm.plan||undefined,reponses:rm&&rm.rep||undefined,garder:old?old.garder:undefined}}).then(function(x){RC=x;RC.pm=!!(pm||rm);if(old){RC.ret=old.ret;RC.garder=old.garder;RC.choix=old.choix}else{RC.ret=(x.changements&&x.changements.retirees)||[];RC.garder=[]}rendreRc()},function(e){ouvrir(icv('recalc')+'Recalcul<small>Impossible pour l\'instant</small>','<div class="verr">'+esc(e.message)+'</div>','<button class="vbtn" type="button" data-vretour>← Retour</button>')})}
function rendreRc(){var x=RC,ch=x.changements||{},R=retouches(COUR.pre_devis[0]),np=x.pre_devis,
 /* Avec des retouches : on compare ce que l'artisan voit (ses retouches comprises), avant et après */
 cf=[],pg=0,TA=R&&ED?totauxEd(COUR.pre_devis[0]):(COUR.pre_devis[0].totaux||{}),TP=R&&np?totauxEd(np,{materiaux:appliquerRt(np.materiaux,R.materiaux,x.choix,'materiaux',cf),main_oeuvre:appliquerRt(np.main_oeuvre,R.main_oeuvre,x.choix,'main_oeuvre',cf)}):(np&&np.totaux||{}),av=R&&ED?TA.total_ht:x.avant.total_ht,ap=R&&np?TP.total_ht:x.apres.total_ht,d=ap-av,q=function(n){return String(n).replace('.',',')};
 /* Écran du recalcul (Cyril 26/11 « brouillon, clair au premier coup d'œil ») : le nouveau total en grand, puis d'où vient l'écart
    (par partie du prix), puis seulement ce qui demande un choix ; le détail des lignes est replié. */
 var sg=function(v){return Math.abs(v)<0.005?'=':(v>0?'+ ':'− ')+eur(Math.abs(v))},
  P=[['materiaux','Matériaux (achat)'],['marge','Marge sur matériaux'],['main_oeuvre','Main-d\'œuvre'],['deplacement','Déplacement'],['frais_generaux','Frais généraux']].map(function(p){var a=+TA[p[0]]||0,b=+TP[p[0]]||0;return {t:p[1],a:a,b:b,e:Math.round((b-a)*100)/100}}).filter(function(p){return Math.abs(p.e)>=0.005});
 var li=function(L,f){return '<ul class="vrc-ul">'+L.map(f).join('')+'</ul>'},l2=function(l){return '<li><span>'+esc(nomLigne(l).n)+'</span><b>'+eur(l.total)+'</b></li>'},
  gl=(x.gardees_lignes||[]).filter(function(l){return !(x.garder||[]).some(function(g){return g===l.libelle})}),nL=(ch.modifiees||[]).length+(ch.ajoutees||[]).length+gl.length;
 var h='<div class="card vsec vrc-h"><small>Nouveau total HT</small><b>'+eur(ap)+'</b><span class="vrc-e'+(Math.abs(d)<0.005?'':d>0?' up':' down')+'">'+(Math.abs(d)<0.005?'Le total ne change pas':sg(d)+' par rapport à avant ('+eur(av)+')')+'</span></div>'+
  (P.length?'<div class="card vsec vrc-p"><h3>D\'où vient l\'écart</h3>'+P.map(function(p){return '<div class="vrc-r"><span>'+p.t+'<small>'+eur(p.a)+' → '+eur(p.b)+'</small></span><b>'+sg(p.e)+'</b></div>'}).join('')+'</div>':'')+
  (x.ret&&x.ret.length?'<div class="card vsec vrc-g"><h3>'+(x.ret.length>1?x.ret.length+' lignes ne sont plus comptées':'Une ligne n\'est plus comptée')+'</h3><p class="vrc-x">'+(x.ret.length>1?'Le nouveau calcul ne les compte plus. Touchez « Garder » pour celles qui doivent rester.':'Le nouveau calcul ne la compte plus. Touchez « Garder » si elle doit rester.')+'</p>'+x.ret.map(function(l,i){var on=x.garder.indexOf(l.libelle)>=0,dj=np&&[].concat(np.materiaux||[],np.main_oeuvre||[]).filter(function(m){return m.libelle===l.libelle});return '<div class="vrc-r"><span>'+esc(nomLigne(l).n)+'<small>'+eur(l.total)+(dj&&dj.length?' · <b class="vrc-dj">déjà dans le nouveau calcul ('+qte(dj.reduce(function(a,m){return a+(+m.quantite||0)},0))+' '+esc(dj[0].unite||'')+') : le garder le compterait 2 fois</b>':'')+'</small></span><button type="button" class="vbtn vrc-k'+(on?' on':'')+'" data-vrcg="'+i+'">'+(on?'✓ Gardée':'Garder')+'</button></div>'}).join('')+'</div>':'')+
  ((pg=cf.filter(function(c){return c.p}).length,cf=cf.filter(function(c){return !c.p})).length?'<div class="card vsec vrcq"><h3>'+(cf.length>1?cf.length+' quantités à choisir':'Une quantité à choisir')+'</h3><p class="vst" style="padding:0 0 6px">Vous aviez changé '+(cf.length>1?'ces quantités':'cette quantité')+' à la main, et le plan donne maintenant autre chose.</p>'+cf.map(function(c,i){RC.cf=cf;var u=function(n){return c.u?' '+esc(uPl(c.u,n)):''};return '<div class="vrcq-l"><b>'+esc(nomLigne({libelle:c.lib}).n)+'</b><small>Le plan donne '+qte(c.plan)+u(c.plan)+' · vous aviez mis '+qte(c.moi)+u(c.moi)+'</small><div class="vrcq-b"><button type="button" class="vbtn'+(c.c==='plan'?' go':'')+'" data-vrcq="'+i+'|plan">Prendre '+qte(c.plan)+'</button><button type="button" class="vbtn'+(c.c==='moi'?' go':'')+'" data-vrcq="'+i+'|moi">Garder '+qte(c.moi)+'</button></div></div>'}).join('')+'</div>':'')+
  (nL?'<details class="card vsec vrc-d"><summary>Voir les lignes en détail <i>'+nL+'</i></summary>'+
   ((ch.modifiees||[]).length?'<p class="vrc-t">Quantités qui changent</p>'+li(ch.modifiees,function(l){return '<li><span>'+esc(nomLigne(l).n)+'<small>'+qte(l.avant.quantite)+' → '+qte(l.apres.quantite)+' '+esc(l.unite||'')+'</small></span><b>'+sg(Math.round((l.apres.total-l.avant.total)*100)/100)+'</b></li>'}):'')+
   ((ch.ajoutees||[]).length?'<p class="vrc-t">Ajoutées par le calcul d\'aujourd\'hui</p><p class="vrc-x">Le programme compte maintenant ces lignes, qui n\'étaient pas dans l\'ancien pré-devis.</p>'+li(ch.ajoutees,l2):'')+
   (gl.length?'<p class="vrc-t">Gardées telles quelles</p><p class="vrc-x">Lignes que le programme ne sait pas refaire (travaux « Autre »…) : reprises avec leur prix.</p>'+li(gl,l2):'')+'</details>':'')+
  '<p class="vst vrc-n">'+(R?(R.n>1?'Vos '+R.n+' retouches à la main sont remises':'Votre retouche à la main est remise')+' par-dessus. ':'')+(pg?(pg>1?pg+' lignes gardent votre prix':'Une ligne garde votre prix')+' avec la nouvelle quantité du plan. ':'')+'Rien ne change tant que vous ne touchez pas « Garder ce calcul ». L\'ancien pré-devis reste dans l\'historique.</p>';
 ouvrir(icv('recalc')+'Recalcul du pré-devis<small>'+(x.pm?'Avec vos modifications':'Avec vos prix à jour')+'</small>',h,'<button class="vbtn" type="button" data-vretour>← Annuler</button><button class="vbtn go" type="button" data-vrecalcok>Garder ce calcul</button>')}
function recalcOk(b){var k=COUR&&COUR.contact;if(!k)return;var id=k.id,pm=lsG(clePm()),rm=lsG(cleRm()),p=COUR.pre_devis[0],R=retouches(p),aDv=!!(DOCC===id&&DOCS&&DOCS.some(function(d){return d.type==='devis'&&d.statut!=='rejected'&&!estAv(d)}));b.disabled=true;b.textContent='Enregistrement…';
 api('/espace/recalcul',{method:'POST',body:{contact:id,plan:pm&&pm.plan||undefined,reponses:rm&&rm.rep||undefined,garder:RC&&RC.garder&&RC.garder.length?RC.garder:undefined,enregistrer:true}}).then(function(x){
  if(R){R.choix=RC&&RC.choix||{};R.avant=p.le;R.att=JSON.stringify((p.attente||[]).map(function(a){return a.libelle}));R.four=ED&&ED.four;lsS(cleRt(),R)}
  lsS(clePm(),null);lsS(cleRm(),null);lsS(cleLg(),null);if(aDv)lsS('pc-pdmaj-'+id,Date.now());toastV('Pré-devis recalculé',eur(x.apres.total_ht)+' HT'+(aDv?' · le devis est à mettre à jour':''));
  return api('/espace/demande?c='+encodeURIComponent(id)).then(function(y){if(COUR&&COUR.contact&&COUR.contact.id===id)afficher(y.demande)})
 }).catch(function(e){b.disabled=false;b.textContent='Garder ce calcul';toastV('Pas enregistré',e.message)})}
function garderEd(){ED.touche=1;lsS(cleLg(),ED)}
/* Étape C (Cyril, 17/11) : le calcul normal, puis le même avec la vraie cadence de l'artisan (espace/journee.js, « Mes cadences »).
   Il compare les deux totaux et applique, ou non. Rien ne change sans son geste. */
function cadR(){return window.PCJR&&PCJR.cadences?PCJR.cadences():{}}
function cadLigne(l,r){var q=+l.quantite||0,pu=+l.pu||0,n={},k;for(k in l)n[k]=l[k];if(/^h/.test(l.unite||'')){n.quantite=Math.round(q*r*100)/100}else{n.pu=Math.round(pu*r*100)/100}n.total=Math.round((+n.quantite||0)*(+n.pu||0)*100)/100;n.cad=r;n.q0=l.quantite;n.pu0=l.pu;n.t0=l.total;return n}
function cadInv(l){var n={},k;for(k in l)if(!/^(cad|q0|pu0|t0)$/.test(k))n[k]=l[k];n.quantite=l.q0;n.pu=l.pu0;n.total=l.t0;return n}
function cadLignes(){var C=cadR(),o=[];if(!ED||!window.PCJR)return o;ED.main_oeuvre.forEach(function(l,i){if(l.cad)return;var t=PCJR.typeLigne(l.libelle);if(t&&C[t])o.push({i:i,t:t,c:C[t]})});return o}
function cadCle(p){return 'pc-cadx-'+(COUR&&COUR.contact&&COUR.contact.id||'')+'-'+(p&&p.le||'')}
function cadPct(r){var x=Math.round((r-1)*100);return (x>0?'+':x<0?'−':'')+Math.abs(x)+' %'}
function cadHTML(p){if(!ED||!window.PCJR)return '';var tag=window.PCTAG?PCTAG('cliky','connaît votre cadence'):'';
 var faite=ED.main_oeuvre.filter(function(l){return l.cad});
 if(faite.length){var t0=totauxEd(p,{materiaux:ED.materiaux,main_oeuvre:ED.main_oeuvre.map(function(l){if(!l.cad)return l;return cadInv(l)})});
  return '<div class="card vsec vcad ok">'+tag+'<b>✓ Votre cadence est appliquée</b><p class="vst" style="padding:4px 0 0">'+faite.length+' ligne'+(faite.length>1?'s':'')+' de main-d\'œuvre. Calcul normal : '+eur(t0.total_ht)+' HT. <a href="#" data-vcad="raz">Revenir au calcul normal</a></p></div>'}
 var L=cadLignes();if(!L.length||lsG(cadCle(p)))return '';var k=cadCle(p);if(CADSEL.k!==k)CADSEL={k:k,non:{}};var oui=function(i){return !CADSEL.non[i]},nOui=L.filter(function(x){return oui(x.i)}).length;
 var E2={materiaux:ED.materiaux,main_oeuvre:ED.main_oeuvre.map(function(l,i){var x=L.filter(function(y){return y.i===i})[0];return x&&oui(i)?cadLigne(l,x.c.r):l})},t1=totauxEd(p),t2=totauxEd(p,E2),d=t2.total_ht-t1.total_ht;
 return '<div class="card vsec vcad">'+tag+'<h3>Avec votre cadence</h3><p class="vst" style="padding:0 0 10px">Cliky a fait son calcul normal. Le voici refait avec votre vrai rythme, appris sur vos chantiers.</p>'+
  '<div class="vcad-2"><div><span>Calcul normal</span><b>'+eur(t1.total_ht)+'</b><small>HT</small></div><div class="on"><span>Avec votre cadence</span><b>'+eur(t2.total_ht)+'</b><small>HT · '+(d>=0?'+':'−')+eur(Math.abs(d))+'</small></div></div>'+
  '<p class="vcad-q">Ligne par ligne : ma cadence ?</p><ul class="vcad-l">'+L.map(function(x){var l=ED.main_oeuvre[x.i],n=cadLigne(l,x.c.r),o=oui(x.i);return '<li class="'+(o?'':'non')+'"><span>'+esc(l.libelle)+'<small>'+esc(PCJR.nomType(x.t))+' '+cadPct(x.c.r)+' · appris sur '+x.c.n+' chantiers</small><b>'+(o?'<s>'+eur(l.total)+'</s> '+eur(n.total):eur(l.total)+' <s>'+eur(n.total)+'</s>')+'</b></span>'+
   '<span class="vcad-on" role="group" aria-label="Ma cadence sur cette ligne"><button type="button" data-vcadl="'+x.i+'|0" aria-pressed="'+!o+'">Non</button><button type="button" data-vcadl="'+x.i+'|1" aria-pressed="'+o+'">Oui</button></span></li>'}).join('')+'</ul>'+
  '<div class="vbtns vcad-b"><button type="button" class="vbtn" data-vcad="non">Garder le calcul normal</button>'+(nOui?'<button type="button" class="vbtn go" data-vcad="ok">Appliquer sur '+(nOui===L.length?(L.length>1?'les '+L.length+' lignes':'cette ligne'):nOui+' ligne'+(nOui>1?'s':''))+'</button>':'')+'</div></div>'}
var CADSEL={k:null,non:{}};
function cadLigneChoix(v){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0],a=v.split('|'),c=document.querySelector('.vcad');if(!p||!c)return;if(a[1]==='1')delete CADSEL.non[a[0]];else CADSEL.non[a[0]]=1;var h=cadHTML(p);if(h)c.outerHTML=h}
function cadAction(a){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p||!ED)return;
 if(a==='non'){lsS(cadCle(p),1);toastV('Calcul normal gardé','Vous pourrez toujours modifier une ligne à la main.');return retour()}
 if(a==='ok'){var L=cadLignes().filter(function(x){return !CADSEL.non[x.i]});L.forEach(function(x){ED.main_oeuvre[x.i]=cadLigne(ED.main_oeuvre[x.i],x.c.r)});garderEd();toastV('Votre cadence est appliquée',L.length+' ligne'+(L.length>1?'s':'')+' de main-d\'œuvre recalculée'+(L.length>1?'s':'')+'.');return retour()}
 if(a==='raz'){ED.main_oeuvre=ED.main_oeuvre.map(function(l){if(!l.cad)return l;return cadInv(l)});lsS(cadCle(p),1);garderEd();toastV('Calcul normal remis','Pour la main-d\'œuvre de votre cadence.');return retour()}}
/* Ce qui manque encore du fournisseur : on ne valide pas tant que tous les prix ne sont pas là (Cyril, 2/11) */
/* 3/12 Cyril : « j'ai rempli les prix manquants, et à la fin il me propose encore de rentrer les prix ». Un prix tapé directement sur la ligne
   (Fenêtre aluminium, Parquet…) compte aussi : la ligne chiffrée dont les mots se retrouvent dans le poste en attente le règle. */
function motsF(t){return sans(t).split(/[^a-z0-9]+/).filter(function(w){return w.length>=4&&!/^(pose|avec|sans|pour|fourniture|combles|etage|chutes|piece|flottante|standard|ouvrant|fixe)$/.test(w)})}
function reglesParLigne(p){var A=p.attente||[],R={},L=(ED.materiaux||[]).filter(function(l){return !l.off&&+l.pu>0&&l.four==null}).map(function(l){return {m:motsF(l.libelle),n:/^(u|unité|unités|pièce|pièces)$/i.test(l.unite||'')?Math.max(1,Math.round(+l.quantite||1)):1}});
 A.forEach(function(a,i){if(ED.four[i])return;var at=' '+motsF(a.libelle).join(' ')+' ';for(var k=0;k<L.length;k++){var x=L[k];if(!x.n||!x.m.length)continue;var ok=x.m.filter(function(w){return at.indexOf(' '+w+' ')>=0});
  if(ok.length&&ok.some(function(w){return w.length>=5})&&ok.length*2>=x.m.length){R[i]=1;x.n--;break}}});return R}
function manque(p){p=p||(COUR&&COUR.pre_devis[0]);if(!p||!p.lue||!ED)return [];var R=reglesParLigne(p);return (p.attente||[]).map(function(a,i){return [a,i]}).filter(function(x){return !ED.four[x[1]]&&!R[x[1]]})}
/* Mêmes taux que le serveur (calcul/vosfactures.js, lignesDevis) : marge sur les matériaux, frais généraux sur tout */
function totauxEd(p,E){E=E||ED;var t=p.totaux||{},s=function(L){return L.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)},sm0=s(p.materiaux),so0=s(p.main_oeuvre),tm0=sm0>0&&t.marge?t.marge/sm0:0,b0=sm0*(1+tm0)+so0+(t.deplacement||0),tf=fgT(b0>0&&t.frais_generaux?t.frais_generaux/b0:0),tm=mgT(tm0);
 var sm=s(E.materiaux)*kM(),so=s(E.main_oeuvre),mg=sm*tm,b=sm+mg+so+(t.deplacement||0),fg=b*tf,r=function(x){return Math.round(x*100)/100};
 return {materiaux:r(sm),marge:r(mg),main_oeuvre:r(so),deplacement:t.deplacement||0,frais_generaux:r(fg),total_ht:r(b+fg)}}
/* Une partie du pré-devis : on voit tout de suite que chaque ligne se modifie, et chaque partie a son « + Ajouter » */
/* Résumé par travaux (Cyril 25/11) : pour chaque travail, la fourniture ET la pose ensemble, au prix HT pour le client
   (marge et frais généraux compris, comme le total). Le déplacement reste à part. Toucher une ligne = la modifier. */
/* Point 1 : une seule prochaine étape (fil en 3 étapes). */
function filEtapes(p){var m=manque(p).length,ok=lsG(vokCle(p))||[],r=(p.a_verifier||[]).filter(function(_,i){return ok.indexOf(i)<0}).length;
 var E=[['Prix fournisseur',m?m+' à saisir':'faits',!m],['Vérification',r?r+' point'+(r>1?'s':''):'faite',!r],['Devis','prêt à créer',false]],cur=E.findIndex(function(e){return !e[2]});
 return '<div class="vfil">'+E.map(function(e,i){return '<div class="vfil-e'+(e[2]?' ok':i===cur?' cur':'')+'"><i>'+(e[2]?'✓':i+1)+'</i><b>'+e[0]+'</b><small>'+(i===2&&cur<2?'ensuite':e[1])+'</small></div>'}).join('')+'</div>'}
/* Point 4 : « Voir comme le client » (aperçu simple du devis, rien n'est envoyé). */
function vueClient(p){grpFour();var art=lsG(KA)||{},k=COUR&&COUR.contact||{},L=[];['materiaux','main_oeuvre'].forEach(function(c){ED[c].forEach(function(l){if(!l.off)L.push({l:l,c:c})})});
 var t=p.totaux||{},s=function(A){return A.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)},sm0=s(p.materiaux),so0=s(p.main_oeuvre),tm0=sm0>0&&t.marge?t.marge/sm0:0,b0=sm0*(1+tm0)+so0+(t.deplacement||0),tf=fgT(b0>0&&t.frais_generaux?t.frais_generaux/b0:0),tm=mgT(tm0);
 var G=[],M={};L.forEach(function(x){var g=x.l.groupe||AUTRE_G,v=(+x.l.total||0)*(x.c==='materiaux'?kM()*(1+tm):1)*(1+tf);if(!M[g]){M[g]={t:g,v:0};G.push(M[g])}M[g].v+=v});
 var rg=function(g){var k=ORDRE_G.indexOf(g.t);return g.t===AUTRE_G?999:k<0?500:k};G.sort(function(a,b){return rg(a)-rg(b)});
 var K=1+ajC()/100;G.forEach(function(g){g.v*=K});var ht=Math.round((G.reduce(function(a,g){return a+g.v},0)+(t.deplacement||0)*(1+tf)*K)*100)/100,tv=tvaCalc(G.map(function(g){return [g.t,g.v]}).concat([['Déplacement',(t.deplacement||0)*(1+tf)*K]])).tva;
 return '<details class="vcli"><summary><span class="vcli-ent"><span>Voir comme le client</span><span class="vcli-art" data-vcli-art role="button">Ma version complète</span></span></summary><div class="vcli-p"><div class="vcli-h"><b>'+esc(art.entreprise||'Votre entreprise')+'</b><span>Devis pour '+esc(k.nom||'le client')+'</span></div>'+
  G.map(function(g){return '<div class="vcli-l"><span>'+esc(g.t)+'</span><b>'+eur(Math.round(g.v*100)/100)+'</b></div>'}).join('')+
  '<div class="vcli-l vcli-t"><span>Total HT</span><b>'+eur(ht)+'</b></div><div class="vcli-l"><span>'+VTV.txt+'</span><b>'+eur(tv)+'</b></div><div class="vcli-l vcli-t"><span>'+(VTV.sans?'Total':'Total TTC')+'</span><b>'+eur(Math.round((ht+tv)*100)/100)+'</b></div>'+
  '<p class="vst" style="padding:8px 0 0">Aperçu seulement : le vrai devis se crée à la validation. Rien n\'est envoyé.</p></div></details>'}
/* 4/12 Cyril « Ça je le veux maintenant dans l'Espace, et la même chose pour l'artisan avec tous les détails, téléchargeable » :
   les chiffres du pré-devis pour la fenêtre « Voir comme le client » et son PDF (vue-devis.js). Mêmes calculs que « Pré-devis par travaux » :
   prix client = achat (+ marge sur les matériaux) + frais généraux, × la remise ou le supplément du client. Côté artisan : achats, marge, pose,
   jours, frais de chantier et « Il vous reste ». */
function devisDonnees(){var d=COUR,p=d&&d.pre_devis&&d.pre_devis[0];if(!p||!p.lue||!ED)return null;grpFour();
 var k=d.contact||{},o=d.opportunites&&d.opportunites[0]||{},art=lsG(KA)||{},idt=(lsG('pc-vrai-jeton',null)?art.identite:lsG('pc-identite',{}))||{};
 var t=p.totaux||{},s=function(A){return A.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)},sm0=s(p.materiaux),so0=s(p.main_oeuvre),tm0=sm0>0&&t.marge?t.marge/sm0:0,b0=sm0*(1+tm0)+so0+(t.deplacement||0),tf=fgT(b0>0&&t.frais_generaux?t.frais_generaux/b0:0),tm=mgT(tm0);
 var aj=ajC(),K=1+aj/100,r=function(n){return Math.round(n*100)/100};
 var JP=window.PCJR&&PCJR.joursPose?PCJR.joursPose():{m:'h',h:0,hj:8,j:0},prixJour=pjC();
 var jrs=function(po){if(!(prixJour>0)||!po.length)return 0;return Math.max(.5,Math.round(po.reduce(function(a,l){return a+(+l.total||0)},0)/prixJour*2)/2)};
 var G=[],M={};['materiaux','main_oeuvre'].forEach(function(c){ED[c].forEach(function(l,ix){if(l.off)return;var g=l.groupe||AUTRE_G;if(!M[g]){M[g]={t:g,L:[]};G.push(M[g])}
  var v=(+l.total||0)*(c==='materiaux'?kM()*(1+tm):1)*(1+tf),b=c==='materiaux'?besoinL(l,c):null;
  M[g].L.push({lib:l.libelle||'',q:+l.quantite||0,u:l.unite||'',m2:+l.m2||0,pu:+l.pu||0,achat:r((+l.total||0)*(c==='materiaux'?kM():1)),vente:r(v*K),v0:v,cat:c==='materiaux'?'f':'p',av:!!l.a_verifier,ref:c+'|'+ix,besoin:b&&b.v>0?{v:b.v,u:b.u}:null})})});
 var rg=function(g){var i=ORDRE_G.indexOf(g.t);return g.t===AUTRE_G?999:i<0?500:i};G.sort(function(a,b){return rg(a)-rg(b)});
 var m2g=function(po){var S={};po.forEach(function(x){if(/m²|m2/.test(x.u)){var n=x.lib.replace(/\s*\(.*$/,'');S[n]=(S[n]||0)+x.q}});var m=0;for(var n in S)m=Math.max(m,S[n]);return m};
 G.forEach(function(g){var f=g.L.filter(function(x){return x.cat==='f'}),po=g.L.filter(function(x){return x.cat==='p'}),sum=function(A,k){return r(A.reduce(function(a,x){return a+x[k]},0))};
  g.v0=g.L.reduce(function(a,x){return a+x.v0},0);g.v=r(g.v0*K);g.fv=sum(f,'vente');g.pv=sum(po,'vente');g.fa=sum(f,'achat');g.pa=sum(po,'achat');
  var pm=m2g(po),u='m²';if(!pm)f.forEach(function(x){if(x.besoin&&x.besoin.u==='m²')pm=Math.max(pm,x.besoin.v)});if(!pm){u='ml';po.forEach(function(x){if(x.u==='ml')pm+=x.q});if(!pm)f.forEach(function(x){if(x.besoin&&x.besoin.u==='ml')pm=Math.max(pm,x.besoin.v)})}
  g.mes=pm?{v:r(pm),u:u}:null;g.jours=jrs(ED.main_oeuvre.filter(function(l){return !l.off&&(l.groupe||AUTRE_G)===g.t}))});
 G=G.filter(function(g){return g.v>0});
 var dep=r((t.deplacement||0)*(1+tf)*K),ht0=r(G.reduce(function(a,g){return a+g.v0},0)+(t.deplacement||0)*(1+tf)),ht=r(ht0*K),VT=tvaCalc(G.map(function(g){return [g.t,g.v]}).concat([['Déplacement',dep]])),tva=VT.tva,ach=r(s(ED.materiaux)*kM());
 var jN=jrs(ED.main_oeuvre.filter(function(l){return !l.off})),rc=resteCalc(ht,ach,jN),te=totauxEd(p);
 var ok=lsG(vokCle(p))||[],av=(p.a_verifier||[]).map(function(x,i){return ok.indexOf(i)<0?vcourt(x).q:null}).filter(Boolean);
 return {entreprise:art.entreprise||'Votre entreprise',artisan:{prenom:art.prenom||'',nom:art.nom||'',tel:idt.telephone||idt.tel||art.tel||'',email:idt.email||art.email||'',adresse:[idt.adresse,idt.cp||idt.codePostal,idt.ville].filter(Boolean).join(' '),siret:idt.siret||''},
  client:{nom:k.nom||'',prenom:k.prenom||'',ville:k.ville||'',adresse:[k.adresse,k.cp,k.ville].filter(Boolean).join(' '),tel:k.telephone||k.tel||'',email:k.email||''},
  titre:o.titre||'',le:p.le||'',date:new Date(),travaux:G,deplacement:dep,ht:ht,ht0:ht0,aj:aj,tva:tva,ttc:r(ht+tva),tauxTva:VT.sans?0:1,achatTtc:kM()>1,tvaTxt:VT.txt,tvaL:VT.L,
  artisanDetail:{achats:ach,marge:r(te.marge*K+(ht-ht0)),pose:te.main_oeuvre,frais_generaux:te.frais_generaux,deplacement:te.deplacement,jours:jN,reste:rc,prixJour:prixJour,tf:tf,tm:tm,av:av,hyp:(p.hypotheses||[]).slice(0,12)},
  plan:PCV.planCharge()}}
/* Prix pour ce client (Cyril 25/11) : l'artisan choisit son prix final par rapport au prix calculé (habitués, nouveaux clients, petits chantiers).
   Même réglage que « Prix pour ce client » à la création du devis (garderAj : gardé sur l'appareil et envoyé au service). */
function fraisJ(){return window.PCHabitudes&&PCHabitudes.fraisJour?PCHabitudes.fraisJour():{total:0}}
/* « Il vous reste » (Cyril 25/11) : une seule échelle, prix HT − matériaux − frais de chantier (− salariés) = ce qui reste
   pour la main-d'œuvre de l'artisan et son bénéfice. jN = jours de travail d'une personne (main-d'œuvre ÷ prix d'une journée).
   Repas : par personne et par jour de travail ; carburant et autres frais : par jour de chantier (jours ÷ équipe). Simple estimation. */
/* Péage et parking (Cyril 25/11 « une moyenne suffira ») : MOYENNES PROVISOIRES, sourcées, réglables chantier par chantier.
   Péage : environ 0,09 € par km d'autoroute en voiture (classe 1), tolltickets.com « Péage en France : guide complet 2026 » ;
   pas de moyenne trouvée pour la classe 2 (fourgons de plus de 2 m). Compté sur tout le trajet aller-retour, seulement si l'artisan dit « autoroute ».
   Parking : Grenoble, voirie zone verte 8 h = 10,50 € (grille de la Ville, 1er mars 2022 ; même chiffre chez Zenpark) ; mis d'office si le client est à Grenoble. */
var PEAGE_KM=0.09,PARKINGS={grenoble:[10.5,'zone verte, 8 h, tarif de la Ville 2022']};
function chF(){var k=COUR&&COUR.contact;return k&&k.id?(lsG('pc-frais-ch',{})||{})[k.id]||{}:{}}
function chFset(o){var k=COUR&&COUR.contact;if(!k||!k.id)return;var A=lsG('pc-frais-ch',{})||{};A[k.id]=Object.assign(A[k.id]||{},o);lsS('pc-frais-ch',A);refaireResume(ajC())}
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-vfv'))return;var k=t.getAttribute('data-vfv'),v=parseFloat(String(t.value||'').replace(/\s/g,'').replace(',','.'));
 var o={};if(!isFinite(v)||v<0||String(t.value).trim()===''){o[k+'Prix']=null}else{if(v>500){toastV('Par jour, au plus 500 €','');return}o[k+'Prix']=Math.round(v*100)/100;o[k==='park'?'park':'auto']=true}chFset(o)});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vfch]');if(!b)return;var x=b.getAttribute('data-vfch').split('=');var o={};o[x[0]]=x[1]==='1';chFset(o)});
function parkCour(){var k=COUR&&COUR.contact,v=k&&String(k.ville||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();return v&&PARKINGS[v]?{ville:k.ville,p:PARKINGS[v]}:null}
function carbCour(){var k=COUR&&COUR.contact;if(!k||!window.PCJR||!PCJR.carbChantier)return null;return PCJR.carbChantier([k.adresse,k.cp,k.ville].filter(Boolean).join(' '))}
function resteCalc(ht,ach,jN){var f=fraisJ(),eq=Math.max(1,Math.round(+f.equipe||1)),jC=jN?Math.max(.5,Math.round(jN/eq*2)/2):0,R=function(v){return Math.round(v*100)/100},cb=carbCour();
 var o={eq:eq,jN:jN,jC:jC,cb:cb,regle:!!(f.repas||f.carbu||f.autres||cb),repas:R((+f.repas||0)*jN),carb:R((cb?cb.eur:(+f.carbu||0))*jC),autres:R((+f.autres||0)*jC),sal:eq>1?R((+f.salarie||0)*(eq-1)*jC):0,f:f};var ch=chF(),pk=parkCour();o.pk=pk;o.auto=!!ch.auto;o.parkOn=pk&&ch.park!==false;
 o.parkOn=pk?ch.park!==false:!!ch.park;o.peJ=ch.peagePrix>0?ch.peagePrix:cb?R(cb.km*2*PEAGE_KM):0;o.pkJ=ch.parkPrix>0?ch.parkPrix:pk?pk.p[0]:0;o.peM=!(ch.peagePrix>0);o.pkM=!(ch.parkPrix>0);
 o.peage=cb&&o.auto?R(o.peJ*jC):0;o.park=o.parkOn?R(o.pkJ*jC):0;if(o.peage||o.park)o.regle=true;
 o.route=R(o.carb+o.autres+o.peage+o.park);
 o.frais=R(o.repas+o.route);o.reste=R(ht-ach-o.frais-o.sal);return o}
function vfIn(k,v){return '<span class="vpc-in"><input type="text" inputmode="decimal" data-vfv="'+k+'" value="'+(v?(Math.round(v*100)/100).toFixed(2).replace('.',',').replace(/,00$/,''):'')+'" placeholder="0" aria-label="Prix par jour"> €</span>'}
function R2(v){return Math.round(v*100)/100}
function vj(n){return String(n).replace('.',',')+' jour'+(n>1?'s':'')}
var VFR=false,VPC=false,VAUT=false;
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.classList){if(t.classList.contains('vpc-fr'))VFR=t.open;if(t.classList.contains('vpc'))VPC=t.open}},true);
function echelle(ht,ach,jN,a,ht0){var c=resteCalc(ht,ach,jN),f=c.f,L=function(t,sm,v,cl){return '<div class="vpc-l'+(cl?' '+cl:'')+'"><span>'+t+(sm?'<small>'+sm+'</small>':'')+'</span><b>'+v+'</b></div>'};
 var dt=[],e0=function(v){return eur(v).replace(/,00(?=\s*€)/,'')};if(f.repas)dt.push('repas '+e0(+f.repas)+' × '+vj(c.jN));if(!c.cb&&(f.carbu||f.autres))dt.push('trajet et autres '+e0((+f.carbu||0)+(+f.autres||0))+' × '+vj(c.jC));else if(c.cb&&f.autres)dt.push('autres '+e0(+f.autres)+' × '+vj(c.jC));
 return '<div class="vpc-e">'+L('Prix HT',a?'calculé '+eur(ht0)+', '+(a<0?'remise ':'supplément ')+String(Math.abs(a)).replace('.',',')+' %':'',eur(ht))+
  L('Achat des matériaux','','−'+eur(Math.round(ach*100)/100))+
  (!jN?'':!c.regle?'<div class="vpc-l vpc-l0"><span>Frais de chantier<small>repas, carburant… pas encore réglés</small></span><button type="button" class="vpc-fj" data-vfj>Régler</button></div>':'<details class="vpc-fr"'+(VFR?' open':'')+'><summary class="vpc-l"><span>Frais de chantier<small>'+[c.carb?'carburant':'',c.peage?'péage':'',c.park?'parking':'',c.repas?'repas':'',c.autres||(!c.cb&&f.carbu)?'autres':''].filter(Boolean).join(', ')+' · toucher pour voir</small></span><b>−'+eur(c.frais)+'</b></summary><div class="vpc-fri">'+
  (c.cb&&jN?L('Carburant',c.cb.km+' km jusqu\'au client · '+esc(c.cb.veh)+' · '+e0(c.cb.eur)+' par jour × '+vj(c.jC),'−'+eur(c.carb)):'')+
  (c.cb&&jN?(c.auto?L('Péage',vfIn('peage',c.peJ)+' par jour × '+vj(c.jC)+(c.peM?' · moyenne '+String(PEAGE_KM).replace('.',',')+' € par km × '+(c.cb.km*2)+' km':' · votre prix')+' <button type="button" class="vpc-fj" data-vfch="auto=0">Pas d\'autoroute</button>','−'+eur(c.peage)):'<div class="vpc-l vpc-l0"><span>Péage<small>trajet sans autoroute</small></span><button type="button" class="vpc-fj" data-vfch="auto=1">Autoroute ?</button></div>'):'')+
  (jN&&(c.pk||c.parkOn)?(c.parkOn?L('Parking'+(c.pk?' à '+esc(c.pk.ville):''),vfIn('park',c.pkJ)+' par jour × '+vj(c.jC)+(c.pkM&&c.pk?' · moyenne, '+c.pk.p[1]:' · votre prix')+' <button type="button" class="vpc-fj" data-vfch="park=0">Garé gratuitement</button>','−'+eur(c.park)):'<div class="vpc-l vpc-l0"><span>Parking<small>garé gratuitement</small></span><button type="button" class="vpc-fj" data-vfch="park=1">Parking payant ?</button></div>'):(jN&&c.cb?'<div class="vpc-l vpc-l0"><span>Parking<small>pas de parking payant connu ici</small></span><button type="button" class="vpc-fj" data-vfch="park=1">Parking payant ?</button></div>':''))+
  (!jN?'':((c.repas||(!c.cb&&(c.f.carbu||c.f.autres))||(c.cb&&c.autres))?L(c.cb?'Repas et autres frais':'Frais de chantier',dt.join(' · '),'−'+eur(c.cb?R2(c.repas+c.autres):R2(c.frais-c.park))):''))+
'</div></details>')+
  (c.sal?L('Salarié'+(c.eq>2?'s':''),(c.eq-1)+' × '+e0(+f.salarie)+' × '+vj(c.jC),'−'+eur(c.sal)):'')+
  '<div class="vpc-l vpc-rt'+(c.reste<0?' neg':'')+'"><span>Il vous reste<small>pour votre main-d\'œuvre et votre bénéfice</small></span><b>'+eur(c.reste)+'<small>'+Math.round(c.reste/(ht||1)*100)+' % du prix</small></b></div>'+
  '<details class="vpc-q"><summary><span>'+(jN?'Environ '+vj(c.jN)+' de travail'+(c.eq>1?', soit '+vj(c.jC)+' de chantier à '+c.eq:''):'Comment c\'est calculé')+'</span><i aria-label="Comment c\'est calculé">?</i></summary><p>Prix HT − matériaux − frais de chantier'+(c.sal?' − salariés':'')+'. Les jours viennent de la main-d\'œuvre du pré-devis (Mes cadences), les frais de Mes habitudes. C\'est une estimation.'+(jN?' <button type="button" class="vpc-fj" data-vfj>Changer les frais</button>':'')+'</p></details></div>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vfj]');if(!b||!window.PCHabitudes)return;var h=document.documentElement;h.classList.add('vfj-top');PCHabitudes.ouvrir('frais');var xs=document.getElementById('xsheet');if(xs&&window.MutationObserver){var mo=new MutationObserver(function(){if(!xs.classList.contains('on')){h.classList.remove('vfj-top');mo.disconnect()}});mo.observe(xs,{attributes:true,attributeFilter:['class']})}});
window.addEventListener('pc-frais-jour',function(){if(typeof COUR!=='undefined'&&COUR&&$('#vov-b'))refaireResume(ajC())});
/* Choix du % (Cyril 25/11, choix A) : gros chiffre au centre, − / + de 1 en 1 (comme la fiche taille des fenêtres), raccourcis discrets. */
function choixPct(a,P,f){var nom=a?(a<0?'Remise de ':'Supplément de ')+String(Math.abs(a)).replace('.',',')+' %':'Prix normal';
 return '<div class="vpa"><button type="button" class="vpa-b" data-vajr="'+Math.max(-50,Math.round(a)-1)+'" aria-label="Baisser de 1 %">−</button><div class="vpa-v'+(a<0?' r':a>0?' s':'')+'"><b>'+(a?f(a):'0 %')+'</b><small>'+nom+'</small></div><button type="button" class="vpa-b" data-vajr="'+Math.min(50,Math.round(a)+1)+'" aria-label="Monter de 1 %">+</button></div>'+
  '<div class="vpa-r">'+[-10,-5,0,5].map(function(v){return '<button type="button" class="vpa-q'+(v===a?' on':'')+'" data-vajr="'+v+'">'+(v?f(v):'Normal')+'</button>'}).join('')+'</div>'}
function prixClient(ht0,a,mb0,mb,ht,jN){var f=function(v){return (v>0?'+':v<0?'−':'')+String(Math.abs(v)).replace('.',',')+' %'},P=[-15,-10,-5,0,5,10],rc=resteCalc(ht,ht-mb,jN),aut=VAUT||P.indexOf(a)<0;
 /* Cyril 25/11 : « on ne sait pas ce que touche ce pourcentage » → la question d'abord, ce qu'elle change ensuite, puis ce qu'il reste.
    « Trop chargé » → carte repliée sur une ligne (prix + ce qu'il reste), frais regroupés, « Autre… » à la demande. */
 return '<details class="vpc"'+(VPC?' open':'')+'><summary class="vpc-h"><span><b>Prix pour ce client</b><small>'+(a?(a<0?'Remise ':'Supplément ')+f(a).replace(/^[+−]/,''):'Prix normal')+' · '+(VTV?VTV.txt:'')+' · il vous reste '+eur(rc.reste)+' <span class="vnw">('+Math.round(rc.reste/(ht||1)*100)+' %)</span></small></span><i class="vpc-ch">›</i></summary>'+
  '<p class="vpc-qq"><b>Une remise ou un supplément ?</b><small>Le pourcentage s\'applique à tout le devis : chaque ligne baisse ou monte d\'autant. Le client voit seulement les prix, jamais le pourcentage.</small></p>'+choixPct(a,P,f)+
  '<p class="vpc-d">'+(a?'Le client paiera <b>'+eur(ht)+' HT</b> au lieu de '+eur(ht0)+' ('+(a<0?'remise ':'supplément ')+(a<0?'−':'+')+eur(Math.abs(Math.round(ht0*a)/100))+').':'Prix normal : le client paiera <b>'+eur(ht0)+' HT</b>, le prix calculé par Cliky.')+'</p>'+
  pjHTML(jN)+mgHTML()+'<p class="vpc-st">TVA pour ce client</p><div class="vpa-r vtva-r">'+[['m','Mes taux'],[10,'10 %'],[20,'20 %'],[5.5,'5,5 %'],[0,'Sans TVA']].map(function(x){var o=tvaO();return '<button type="button" class="vpa-q'+((x[0]==='m'?o==null:x[0]===o)?' on':'')+'" data-vtvar="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div><p class="vpc-d">'+(!VTV||VTV.sans?'Pas de TVA : le client paiera <b>'+eur(ht)+'</b> (TVA non applicable, art. 293 B du CGI).':'Le client paiera <b>'+eur(Math.round((ht+VTV.tva)*100)/100)+' TTC</b> : '+VTV.L.filter(function(x){return x.t>0}).map(function(x){return 'TVA '+frT(x.t)+' % sur '+eur(x.base)}).join(', ')+(VTV.L.some(function(x){return !x.t})?', sans TVA sur le reste':'')+'.')+(tvaO()==null?' <small>Taux par travail réglés dans Réglages > Ma TVA.</small>':'')+'</p>'+(VTV&&VTV.B&&VTV.B.length?'<div class="vtva-g">'+VTV.B.map(function(x){return '<button type="button" class="vtva-gl" data-vtvag="'+esc(x.g)+'"><span>'+esc(x.g)+(x.perso?'<small>changé pour ce client</small>':'')+'</span><b class="'+(x.perso?'on':'')+'">'+(x.t?frT(x.t)+' %':'Sans')+'</b></button>'}).join('')+'<p class="vtva-gn">Touchez un taux pour le changer sur ce travail.</p></div>':'')+'<p class="vpc-st">Ce qu\'il vous reste</p>'+echelle(ht,ht-mb,jN,a,ht0)+'</details>'}
function pjHTML(jN){var b=pjBase(),c=pjC(),o=pjO();if(!(b>0))return '';var r10=function(v){return Math.max(10,Math.round(v/10)*10)},e0=function(v){return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f')+'\u00a0€'};
 var so=ED?ED.main_oeuvre.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0):0,Q=[r10(b-50),r10(b),r10(b+50),r10(b+100)].filter(function(v,i,A){return A.indexOf(v)===i});
 return '<p class="vpc-st">Prix par jour pour ce client</p><div class="vpa"><button type="button" class="vpa-b" data-vpj="'+r10(c-10)+'" aria-label="Baisser de 10 €">−</button><div class="vpa-v'+(o?(c<b?' r':' s'):'')+'"><b>'+e0(c)+'</b><small>'+(o?'par jour · pour ce client':'par jour · Mes cadences')+'</small></div><button type="button" class="vpa-b" data-vpj="'+r10(c+10)+'" aria-label="Monter de 10 €">+</button></div>'+
  '<div class="vpa-r">'+Q.map(function(v){var base=v===r10(b);return '<button type="button" class="vpa-q'+((base?!o:o===v)?' on':'')+'" data-vpj="'+(base?'m':v)+'">'+(base?'Normal':e0(v))+'</button>'}).join('')+'</div>'+
  '<p class="vpc-d">'+(jN?'Environ <b>'+String(jN).replace('.',',')+' jour'+(jN>1?'s':'')+'</b> de travail × '+e0(c)+' = main-d\'œuvre <b>'+eur(so)+'</b> (avant frais généraux). Le prix final suit tout seul.':'Le prix de la main-d\'œuvre suit ce prix par jour.')+'</p>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vpj]');if(!b||!ED)return;var v=b.getAttribute('data-vpj'),n=v==='m'?null:+v;if(n!=null&&!(n>0))return;
 var bs=pjBase();if(n!=null&&Math.abs(n-bs)<.005)n=null;lsS(clePj(),n);pjAppl(ED,pjF());garderEd();refaireResume(ajC())});
function refaireResume(v){garderAj(v);var b=$('#vov-b'),y=b?b.scrollTop:0;afficher(COUR);if(b)b.scrollTop=y}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vajr]');if(!b)return;refaireResume(+b.getAttribute('data-vajr'))});
document.addEventListener('change',function(e){if(!e.target||e.target.id!=='vajr')return;var v=parseFloat(String(e.target.value||'0').replace(',','.').replace('−','-'));if(!isFinite(v))v=0;if(v<-50||v>50){toastV('Entre −50 % et +50 %','');return}refaireResume(Math.round(v*10)/10)});
function travauxHTML(p,haut,bas){if(!ED)return '';grpFour();var L=[];['materiaux','main_oeuvre'].forEach(function(c){ED[c].forEach(function(l,i){L.push({l:l,c:c,i:i})})});
 if(!L.some(function(x){return x.l.groupe}))return '';
 var t=p.totaux||{},s=function(A){return A.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)},sm0=s(p.materiaux),so0=s(p.main_oeuvre),tm0=sm0>0&&t.marge?t.marge/sm0:0,b0=sm0*(1+tm0)+so0+(t.deplacement||0),tf=fgT(b0>0&&t.frais_generaux?t.frais_generaux/b0:0),tm=mgT(tm0);
 var vente=function(x){return x.l.off?0:(+x.l.total||0)*(x.c==='materiaux'?kM()*(1+tm):1)*(1+tf)},venteL=function(x){return (+x.l.total||0)*(x.c==='materiaux'?kM()*(1+tm):1)*(1+tf)},G=[],M={};
 L.forEach(function(x){var g=x.l.groupe||AUTRE_G;if(!M[g]){M[g]={t:g,L:[],v:0};G.push(M[g])}M[g].L.push(x);M[g].v+=vente(x)});
 var rg=function(g){var k=ORDRE_G.indexOf(g.t);return g.t===AUTRE_G?999:k<0?500:k};G.sort(function(a,b){return rg(a)-rg(b)});
 var dep=(t.deplacement||0)*(1+tf),r=function(n){return Math.round(n*100)/100};
 /* Jours estimés (Cyril 25/11) : main-d'œuvre du travail au prix de l'artisan ÷ prix d'une journée, arrondi à la demi-journée.
    Réglable dans Mes cadences : à l'heure (taux horaire, celui du pré-devis par défaut, × heures par jour, 8 par défaut) ou à la journée (€ HT la journée). */
 /* Point 3 : poids du travail dans le total (petite barre) ; point 5 : prix au m² quand la pose est comptée en m². */
 var TOT=0;G.forEach(function(g){TOT+=g.v});TOT=TOT||1;
 /* m² du travail : une pose coupée mur par mur (« Pose doublage (Mur 1) », « (Mur 2) »…) est additionnée ; entre poses différentes, la plus grande
    (Cyril 26/11 : doublage affiché à 189,79 €/m² car un seul mur comptait).
    3/12 : avec le plan, le mur porte le nom de sa pièce entre parenthèses, d'où la coupe dès la 1re parenthèse. */
 var m2g=function(po){var S={};po.forEach(function(x){if(!x.l.off&&/m²|m2/.test(x.l.unite||'')){var k=String(x.l.libelle||'').replace(/\s*\(.*$/,'');/* 3/12 Cyril « 15 m² alors que c'est beaucoup plus » : « Pose doublage (Mur 1 du plan (Salon)) » a 2 parenthèses, tout ce qui suit la 1re est retiré */S[k]=(S[k]||0)+(+x.l.quantite||0)}});var m=0;for(var k in S)m=Math.max(m,S[k]);return m};
 var mesG=function(po,f){var pm=m2g(po),un='m²';if(!pm)f.forEach(function(x){var b=!x.l.off&&besoinL(x.l,'materiaux');if(b&&b.u==='m²')pm=Math.max(pm,b.s)});
    /* 3/12 Cyril « Plinthes : il n'y a pas de ml » : un travail au mètre affiche ses ml */
    if(!pm){un='ml';po.forEach(function(x){if(!x.l.off&&x.l.unite==='ml')pm+=+x.l.quantite||0});if(!pm)f.forEach(function(x){var b=!x.l.off&&besoinL(x.l,'materiaux');if(b&&b.u==='ml')pm=Math.max(pm,b.s)})}
    /* 3/12 Cyril « enlève ces unités, ça veut rien dire » : plus de « · 10 u » dans le titre d'un travail, seulement m² ou ml */
    return {v:pm,u:un}};
 var JP=window.PCJR&&PCJR.joursPose?PCJR.joursPose():{m:'h',h:0,hj:8,j:0},prixJour=pjC();
 var joursN=function(po){po=po.filter(function(x){return !x.l.off});if(!(prixJour>0)||!po.length)return 0;return Math.max(.5,Math.round(po.reduce(function(a,x){return a+(+x.l.total||0)},0)/prixJour*2)/2)};
 var jours=function(po){var j=joursN(po);if(!j)return '';return 'Pose : environ '+String(j).replace('.',',')+' jour'+(j>1?'s':'')};
 return '<div class="card vsec vtrv">'+(window.PCTAG?PCTAG('cliky','a préparé ce pré-devis'):'')+'<div class="vpart-h"><h3>Pré-devis par travaux'+(ED.touche?' · <span class="vp t">retouché par vous</span>':'')+'</h3><small>prix HT pour le client · touchez un travail pour voir le détail</small></div>'+(haut||'')+
  G.map(function(g){var f=g.L.filter(function(x){return x.c==='materiaux'}),po=g.L.filter(function(x){return x.c!=='materiaux'});
   /* 3/12 Cyril « affiche les prix à l'unité et au ml » : prix de vente HT par unité, et au ml pour une barre ou un rouleau « 2,44 m » */
   var puL=function(x){var q=+x.l.quantite||0,v=venteL(x);if(!(q>0)||!(v>0))return '';var u=x.l.unite||'u',pu=v/q,t=' · <span class="vnw">'+eur(r(pu))+'/'+esc(u)+'</span>';
    if(!/^(m²|ml|m)$/.test(u)){var ml=/(\d+(?:[.,]\d+)?)\s*m(?![a-zà-ÿ²³l])/i.exec(x.l.libelle||''),L=ml?+ml[1].replace(',','.'):0;if(+x.l.m2>0)t+=' <span class="vnw">('+eur(r(v/x.l.m2))+'/m²)</span>';else if(L>0&&L<20)t+=' <span class="vnw">('+eur(r(pu/L))+'/ml)</span>'}return t};
   var li=function(x){return vck(x.c,x.i,x.l)+'<button type="button" class="vtrv-l'+(x.l.off?' voff':'')+'" data-vlg="'+x.c+'|'+x.i+'"><span>'+esc(x.l.libelle)+'<small>'+qte(x.l.quantite)+' '+esc(x.l.unite||'')+m2t(x.l)+puL(x)+(x.l.a_verifier?' · '+icv('alerte')+'à vérifier':'')+(x.l.off?' · pas compté':'')+'</small></span><b>'+eur(r(venteL(x)))+'</b><i class="vchev" aria-hidden="true">›</i></button><button type="button" class="vtrv-sup" data-vlsup="'+x.c+'|'+x.i+'" aria-label="Enlever '+esc(x.l.libelle)+'" title="Enlever">'+ICPB+'</button></div>'};/* 1/12 Cyril : flèche › + corbeille sur chaque ligne, « + » en bas de chaque travail */
   return '<details class="vtrv-g'+(vgEtat(g.L.map(function(x){return x.l}))==='non'?' off':'')+'"><summary class="vg3">'+vgck(g.t,g.L.map(function(x){return x.l}))+'<b>'+esc(g.t)+(function(){var M=mesG(po,f);return M.v?'<span class="vg-m2"> · '+qte(Math.round(M.v*100)/100)+' '+M.u+'</span>':''})()+'</b><span>'+(vgEtat(g.L.map(function(x){return x.l}))==='non'?'<s>'+eur(r(g.L.reduce(function(a,x){return a+venteL(x)},0)))+'</s>':eur(r(g.v)))+'</span><i>'+[f.length?'Fourniture '+eur(r(f.reduce(function(a,x){return a+vente(x)},0)))+' HT':'',po.length?'Pose '+eur(r(po.reduce(function(a,x){return a+vente(x)},0)))+' HT':''].filter(Boolean).map(function(x){return '<span class="vnw">'+x+'</span>'}).join(' · ')+(function(){var x=[];var jp=jours(po);if(jp)x.push(jp);var MG=mesG(po,f);if(MG.v&&g.v>0)x.push('<span class="vnw">'+eur(r(g.v/MG.v))+' HT/'+MG.u+'</span>');var mg=f.reduce(function(a,y){return a+(+y.l.total||0)*tm},0);if(mg>0.005&&g.v>0)x.push('<span class="vnw">marge '+eur(r(mg))+' ('+Math.round(mg/g.v*100)+' %)</span>');return x.length?'<br>'+x.join(' · '):''})()+'</i><em class="vbar" style="--w:'+Math.max(2,Math.round(g.v/TOT*100))+'%"></em></summary>'+
    (f.length?'<p class="vtrv-k">Fourniture</p>'+f.map(li).join(''):'')+(po.length?'<p class="vtrv-k">Pose</p>'+po.map(li).join(''):'')+'<button type="button" class="vtrv-add" data-vlg="+materiaux" data-vgrp="'+esc(g.t)+'" aria-label="Ajouter un produit à '+esc(g.t)+'"><span aria-hidden="true">+</span>Ajouter</button><div class="vtot-g"><span>Total '+esc(g.t.toLowerCase())+'</span><b>'+eur(r(g.v))+'</b></div></details>'}).join('')+
  (dep>0?'<div class="vtrv-d"><span>Déplacement</span><b>'+eur(r(dep))+'</b></div>':'')+(function(){var ht0=r(G.reduce(function(a,g){return a+g.v},0)+dep),aj=ajC(),ht=r(ht0*(1+aj/100)),mg=r(s(ED.materiaux)*tm+(ht-ht0));var ach=s(ED.materiaux),mb=r(ht-ach),mb0=r(ht0-ach),poT=[];G.forEach(function(g){g.L.forEach(function(x){if(x.c!=='materiaux')poT.push(x)})});var jN=joursN(poT),fjT=fraisJ().total||0,mr=r(mb-fjT*jN);memoT(p,ht);tvaCalc(G.map(function(g){return [g.t,g.v*(1+aj/100)]}).concat([['Déplacement',dep*(1+aj/100)]]));return (bas||'')+prixClient(ht0,aj,mb0,mb,ht,jN)+'<div class="vtrv-t"><span>Total HT'+(aj?'<small class="vtrv-aj">'+(aj<0?'remise ':'supplément ')+String(Math.abs(aj)).replace('.',',')+' %</small>':'')+'</span><b>'+eur(ht)+'</b></div><p class="vtrv-s">'+(VTV.sans?'Sans TVA':'TTC ('+VTV.txt.replace(/^TVA /,'TVA ')+') : '+eur(r(ht+VTV.tva)))+' · il vous reste environ '+eur(resteCalc(ht,ach,jN).reste)+(jN?' · '+vj(jN)+' de travail':'')+'</p>'})()+'</div>'}
/* Rangé par travaux (Cyril 25/11) : un titre par travail (Isolation des rampants, Doublage, Fenêtres…) avec son sous-total.
   Le titre vient du calcul (note « — Travail — ») ; une ligne ajoutée à la main va dans le travail choisi. */
var AUTRE_G='Autres travaux';
/* m² achetés (Cyril 25/11) : sous les rouleaux, plaques, paquets de laine ou de parquet */
function m2t(l){return l&&+l.m2>0?' · soit <b class="vm2">'+qte(l.m2)+' m²</b>':''}
/* même ordre que le calcul (proclik-cliky calcul/groupes.js) */
var ORDRE_G=['Isolation des rampants','Isolation des combles',"Trappe d'accès",'Doublage et isolation des murs','Cloisons','Plafonds','Caissons, retombées et habillages','Fenêtres','Fenêtres de toit','Portes','Verrières','Escaliers et trémies','Sols','Plinthes','Électricité, plomberie et équipements','Joints (bandes et enduit)','Protection, nettoyage et évacuation'];
/* 30/11 Cyril « choisir les lignes qu'on laisse au devis ou non… qu'on puisse la récupérer plus tard, juste la décocher pour qu'elle ne soit pas comptée » :
   une case devant chaque ligne ; décochée = grisée, hors des totaux et jamais sur le devis, recochable à tout moment. */
function vck(c,i,l){return '<div class="vck-r'+(l.off?' off':'')+'"><label class="vck" title="Compter cette ligne"><input type="checkbox" data-vlck="'+c+'|'+i+'"'+(l.off?'':' checked')+' aria-label="Compter cette ligne au devis"><span class="vck-b" aria-hidden="true"></span></label>'}
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.hasAttribute||!t.hasAttribute('data-vlck')||MODE==='nd'||!ED)return;var r=t.getAttribute('data-vlck').split('|'),l=ED[r[0]]&&ED[r[0]][+r[1]];if(!l)return;
 if(t.checked)delete l.off;else l.off=true;garderEd();
 reAff(t);
 toastV(t.checked?'Ligne comptée':'Ligne pas comptée',l.libelle)});
/* re-dessine la demande sans perdre la place : même défilement, mêmes travaux ouverts */
function reAff(t){var sc=null,n=t.parentNode;while(n&&n!==document.body){if(n.scrollHeight>n.clientHeight+2&&/(auto|scroll)/.test(getComputedStyle(n).overflowY)){sc=n;break}n=n.parentNode}sc=sc||document.scrollingElement;var top=sc.scrollTop,ouv=[].map.call(document.querySelectorAll('details.vtrv-g[open] > summary b'),function(b){return b.textContent});
 retour();[].forEach.call(document.querySelectorAll('details.vtrv-g > summary b'),function(b){if(ouv.indexOf(b.textContent)>=0)b.closest('details').open=true});sc.scrollTop=top}
/* 30/11 Cyril « garder ou décocher les travaux complets aussi » : une case sur chaque travail (toutes ses lignes d'un coup) */
function vgEtat(L){var n=L.filter(function(l){return l.off}).length;return !n?'oui':n===L.length?'non':'mix'}
function vgck(g,L){var e=vgEtat(L);return '<span class="vck vgck '+e+'" role="checkbox" tabindex="0" aria-checked="'+(e==='oui'?'true':e==='non'?'false':'mixed')+'" aria-label="Compter tout ce travail" data-vgck="'+esc(g)+'"><span class="vck-b" aria-hidden="true"></span></span>'}
function vgBasc(el){if(MODE==='nd'||!ED)return;var g=el.getAttribute('data-vgck'),L=[];['materiaux','main_oeuvre'].forEach(function(c){ED[c].forEach(function(l){if((l.groupe||AUTRE_G)===g)L.push(l)})});if(!L.length)return;
 var off=L.some(function(l){return !l.off});L.forEach(function(l){if(off)l.off=true;else delete l.off});garderEd();reAff(el);toastV(off?'Travail pas compté':'Travail compté',g)}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vgck]');if(!b)return;e.preventDefault();e.stopPropagation();vgBasc(b)},true);
document.addEventListener('keydown',function(e){var b=e.target.closest&&e.target.closest('[data-vgck]');if(!b||(e.key!==' '&&e.key!=='Enter'))return;e.preventDefault();e.stopPropagation();vgBasc(b)},true);
(function(){var c=document.createElement('style');c.textContent='.vtrv-g>summary.vg3 .vg-m2{font:inherit;font-weight:800;color:inherit;white-space:nowrap}.vtrv-g>summary.vg3{grid-template-columns:auto 1fr auto}.vtrv-g>summary.vg3>.vgck{grid-column:1;grid-row:1/span 2;align-self:center;margin-left:-6px}.vtrv-g>summary.vg3>b{grid-column:2}.vtrv-g>summary.vg3>span{grid-column:3}.vtrv-g>summary.vg3>i{grid-column:2/-1!important}.vtrv-g>summary.vg3>.vbar{grid-column:2/-1}.vgck.oui .vck-b,.vgck.mix .vck-b{background:var(--n1-nuit,#262628)}.vgck.oui .vck-b::after{content:"";width:6px;height:11px;border:solid var(--n1-fond,#fff);border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.vgck.mix .vck-b::after{content:"";width:11px;height:2.5px;border-radius:2px;background:var(--n1-fond,#fff)}:root[data-theme="dark"] .vgck.oui .vck-b,:root[data-theme="dark"] .vgck.mix .vck-b{background:#E9E4D8}:root[data-theme="dark"] .vgck.oui .vck-b::after{border-color:#262628}:root[data-theme="dark"] .vgck.mix .vck-b::after{background:#262628}.vtrv-g.off>summary>b,.vtrv-g.off>summary>span,.vtrv-g.off>summary>i{opacity:.5}';document.head.appendChild(c)})();
(function(){var c=document.createElement('style');c.textContent='.vck-r{display:flex;align-items:center;gap:6px}.vck-r>.vtrv-l{flex:1;min-width:0}.vck{flex:none;position:relative;display:grid;place-items:center;width:38px;height:44px;cursor:pointer;-webkit-tap-highlight-color:transparent}.vck input{position:absolute;opacity:0;width:1px;height:1px}.vck-b{width:24px;height:24px;border-radius:8px;border:2px solid var(--n1-nuit,#262628);display:grid;place-items:center;box-sizing:border-box}.vck input:checked+.vck-b{background:var(--n1-nuit,#262628)}.vck input:checked+.vck-b::after{content:"";width:6px;height:11px;border:solid var(--n1-fond,#fff);border-width:0 2.5px 2.5px 0;transform:translateY(-1px) rotate(45deg)}.vck input:focus-visible+.vck-b{outline:2px solid var(--n1-laiton,#A8823F);outline-offset:2px}:root[data-theme="dark"] .vck-b{border-color:#E9E4D8}:root[data-theme="dark"] .vck input:checked+.vck-b{background:#E9E4D8}:root[data-theme="dark"] .vck input:checked+.vck-b::after{border-color:#262628}.vck-r.off .vtrv-l>span,.vck-r.off .vtrv-l>b{opacity:.5}.vck-r.off .vtrv-l>b{text-decoration:line-through}';document.head.appendChild(c)})();
/* 3/12 23h11 Cyril « le prix fournisseur d'une fenêtre ne va pas dans les lignes fenêtres du Résumé » : la ligne du prix fournisseur
   prend le travail de l'article attendu (« Fenêtre F1 … » → Fenêtres, comme « Pose fenêtre F1 »), au lieu d'« Autres travaux ».
   Les prix déjà saisis sans travail sont rangés de la même façon. */
function grpAtt(fo){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0],a=p&&p.attente&&p.attente[fo];if(!a||!ED)return '';if(a.groupe)return a.groupe;
 var m=motsF(a.libelle),best='',sc=0;['materiaux','main_oeuvre'].forEach(function(c){(ED[c]||[]).forEach(function(l){if(!l.groupe||l.four!=null)return;var w=motsF(l.libelle),n=m.filter(function(x){return w.indexOf(x)>=0}).length;if(n>sc){sc=n;best=l.groupe}})});
 if(best)return best;return grpMot(a.libelle)}
/* 3/12 23h23 Cyril « la fenêtre se met dans Autres travaux » : sur ce pré-devis, même la pose et la dépose de la fenêtre n'avaient pas de travail.
   Une ligne sans travail est rangée d'après ses mots : dans le travail du même nom s'il existe, sinon dans un nouveau (Fenêtres, Sols…). */
var MOTS_G=[[/fen[eê]tre de toit|velux|tabatière/i,/toit/i,'Fenêtres de toit'],[/fen[eê]tre|porte-fen[eê]tre|baie vitr|ch[aâ]ssis|oscillo|volet/i,/fen[eê]tre(?!s? de toit)/i,'Fenêtres'],[/\bporte|bloc-porte|huisserie/i,/porte/i,'Portes'],[/plinthe/i,/plinthe/i,'Plinthes'],[/parquet|carrelage|stratifi|sous-couche|ragr[ée]age|\bsols?\b|lino|vinyle/i,/\bsols?\b|parquet|carrelage/i,'Sols'],[/nettoyage|protection|[ée]vacuation|benne|d[ée]chets|gravats/i,/nettoyage|protection|[ée]vacuation/i,'Protection, nettoyage et évacuation']];
function grpMot(lib){var T=titresGroupes();for(var i=0;i<MOTS_G.length;i++)if(MOTS_G[i][0].test(lib||'')){var t=T.filter(function(g){return MOTS_G[i][1].test(g)})[0];return t||MOTS_G[i][2]}return ''}
function grpFour(){if(!ED||!titresGroupes().length)return;['materiaux','main_oeuvre'].forEach(function(c){(ED[c]||[]).forEach(function(l){if(l.groupe&&l.groupe!==AUTRE_G)return;var g=l.four!=null?grpAtt(l.four):grpMot(l.libelle);if(g)l.groupe=g})})}
function groupes(L){grpFour();var G=[],M={};L.forEach(function(l,i){var g=l.groupe||AUTRE_G;if(!M[g]){M[g]={t:g,L:[],s:0};G.push(M[g])}M[g].L.push([l,i]);M[g].s+=l.off?0:+l.total||0});
 var a=G.filter(function(g){return g.t===AUTRE_G});return G.filter(function(g){return g.t!==AUTRE_G}).concat(a)}
function titresGroupes(){if(!ED)return [];var v={},o=[];['materiaux','main_oeuvre'].forEach(function(c){(ED[c]||[]).forEach(function(l){if(l.groupe&&!v[l.groupe]){v[l.groupe]=1;o.push(l.groupe)}})});return o}
/* Onglets Matériaux et Main-d'œuvre (Cyril 25/11 « à mettre à niveau ») : même présentation que le Résumé.
   Toute la ligne se touche (plus de bouton « Modifier » par ligne), travaux repliés avec leur total (un seul),
   « (prix moyen, provisoire) » devient une petite étiquette, jours de pose estimés sous chaque travail de main-d'œuvre. */
function pjBase(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0],t=p&&p.totaux||{},JP=window.PCJR&&PCJR.joursPose?PCJR.joursPose():{m:'h',h:0,hj:8,j:0};return JP.m==='j'?JP.j:(JP.h||+t.taux_horaire||0)*(JP.hj||8)}
function prixJourCour(){return pjC()}
function nomLigne(l){var x=String(l.libelle||''),pv=/\((?:prix moyen(?:,\s*provisoire)?|provisoire)\)/i.test(x);return {n:x.replace(/\s*\((?:prix moyen(?:,\s*provisoire)?|provisoire)\)/gi,'').trim(),pv:pv}}
function lignesEd(cle,titre,aide,ajout){var L=ED[cle],mo=cle==='main_oeuvre',pj=mo?prixJourCour():0,
  li=function(x){var l=x[0],i=x[1],nm=nomLigne(l);return vck(cle,i,l)+'<button type="button" class="vtrv-l vtrv-l2'+(l.a_verifier?' vv':'')+(l.off?' voff':'')+'" data-vlg="'+cle+'|'+i+'"><span>'+esc(nm.n)+(nm.pv?' <em class="vprov">provisoire</em>':'')+(l.four!=null?' <em class="vprov f">prix fournisseur</em>':'')+'<small>'+qte(l.quantite)+' '+esc(l.unite)+' × '+eur(l.pu,4)+m2t(l)+(l.a_verifier?' · '+icv('alerte')+'à vérifier':'')+(l.off?' · pas compté':'')+'</small></span><b>'+eur(l.total)+'</b><i class="vchev" aria-hidden="true">›</i></button></div>'},
  G=groupes(L),par=L.some(function(l){return l.groupe}),tot=Math.round(L.reduce(function(a,l){return a+(l.off?0:+l.total||0)},0)*100)/100;
 var sous=function(g){var x=[g.L.length+' ligne'+(g.L.length>1?'s':'')],nv=g.L.filter(function(y){return y[0].a_verifier}).length;
  if(mo&&pj>0){var j=Math.max(.5,Math.round(g.s/pj*2)/2);x.push('environ '+String(j).replace('.',',')+' jour'+(j>1?'s':''))}if(nv)x.push(icv('alerte')+nv+' à vérifier');return x.join(' · ')};
 return '<div class="card vsec vpart vtrv"><div class="vpart-h"><h3>'+titre+'</h3><small>'+aide+'</small></div>'+(L.length?(par?G.map(function(g){return '<details class="vtrv-g'+(vgEtat(g.L.map(function(x){return x[0]}))==='non'?' off':'')+'"><summary class="vg3">'+vgck(g.t,g.L.map(function(x){return x[0]}))+'<b>'+esc(g.t)+'</b><span>'+eur(Math.round(g.s*100)/100)+'</span><i>'+sous(g)+'</i></summary>'+g.L.map(li).join('')+'</details>'}).join('')+'<div class="vtrv-t"><span>'+(cle==='materiaux'?'Total matériaux':'Total main-d\'œuvre')+'</span><b>'+eur(tot)+'</b></div>':L.map(function(l,i){return li([l,i])}).join('')):'<p class="vst">Aucune ligne pour l\'instant.</p>')+
  '<button class="vbtn vadd" type="button" data-vlg="+'+cle+'">＋ '+ajout+'</button></div>'}
/* ---------- À vérifier : rangé par qui répond (option Cliky). Une case « c'est bon » par question,
   « Modifier » quand la question touche une ligne qu'on retrouve, questions du client envoyées en un message. ---------- */
function vokCle(p){return 'pc-vok-'+(COUR&&COUR.contact&&COUR.contact.id||'')+'-'+(p&&p.le||'')}
function vcap(x){x=String(x||'').trim();return x.charAt(0).toUpperCase()+x.slice(1)}
function vcourt(s){s=String(s||'').trim();var r='',g='vis',m;
 if(/mis à 0 €/i.test(s))return {g:'prix',q:vcap(s.replace(/\s*:?\s*mis à 0 €.*$/i,'')),r:'0 € pour l\'instant'};
 if(/client|à changer ou à garder|sens d'ouverture|poignée|à choisir|plaque hydro|phonique|finition|grand format|renforcée/i.test(s))g='cli';
 m=s.match(/\s*\(([^()]*(?:retenu|chiffr|dépose)[^()]*)\)/i);if(m){r=m[1];s=s.replace(m[0],'')}
 if(!r){m=s.match(/([,?])\s*((?:chiffrée?s?|considérée?s?|réponses détaillées retenues|doublage sur)[^,?]*)/i);if(m){r=m[2];s=s.replace(m[0],m[1]==='?'?' ?':'')}}
 s=s.replace(/,\s*à valider\s*$/i,'').replace(/,?\s*à (?:confirmer|valider) avec le client/ig,'').replace(/\s*,\s*$/,'').replace(/\s+\?/,' ?').trim();
 if(r){r=r.trim().replace(/\s*\bretenue?s?\b/i,'').replace(/^chiffrée?s? /i,'chiffré ');r='Retenu : '+r}
 return {g:g,q:vcap(s),r:r}}
/* la ligne du pré-devis que touche la question, quand on la retrouve sans hésiter */
function vligne(x){if(!ED)return null;var C=[];['materiaux','main_oeuvre'].forEach(function(c){(ED[c]||[]).forEach(function(l,i){C.push([c,i,String(l.libelle||'').toLowerCase()])})});
 var q=x.q.toLowerCase(),A=C.filter(function(c){return c[2]&&(c[2].indexOf(q)===0||q.indexOf(c[2])===0)});if(A.length===1)return {lg:A[0][0]+'|'+A[0][1]};
 var suj=q.split(' : ')[0].split(/[\s()']+/).filter(function(w){return w.length>=5}).map(function(w){return w.replace(/s$/,'')});if(!suj.length)return null;
 A=C.filter(function(c){return suj.every(function(w){return c[2].indexOf(w)>=0})});if(A.length===1)return {lg:A[0][0]+'|'+A[0][1]};
 if(A.length>1&&A.every(function(c){return c[0]===A[0][0]}))return {tab:A[0][0]==='materiaux'?'mat':'mo'};return null}
var VGR=[['cli','À demander au client','<path d="M4 5h16v11H9l-5 4z"/>'],['vis','À voir à la visite','<path d="M3 17 17 3l4 4L7 21H3z"/><path d="m12 8 2 2m-5 1 2 2m-5 1 2 2"/>'],['prix','À chiffrer','<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3.5 3.5 0 1 0 0 5M7.5 11h5m-5 2h5"/>']];
/* Contrôle n° 1 (fait par le programme avant l'arrivée du pré-devis) : badge vert, ou le nombre de points à regarder */
function controleHTML(p){var v=p&&p.verification;if(!v)return '';var n=v.points||0;
 return '<details class="vctl'+(n?' vctl-pb':'')+'"><summary><i>'+(n?'!':'✓')+'</i><span>'+(n?n+' point'+(n>1?'s':'')+' à regarder<small>relevé'+(n>1?'s':'')+' par la vérification, dans « À vérifier »</small>':'Vérifié par le programme<small>'+v.ok.length+' contrôle'+(v.ok.length>1?'s':'')+' passé'+(v.ok.length>1?'s':'')+'</small>')+'</span></summary><ul class="vul">'+v.ok.map(function(x){return '<li>✓ '+esc(x)+'</li>'}).join('')+'</ul></details>'}
function verifHTML(p){var L=(p.a_verifier||[]);if(!L.length)return '';var tag=(window.PCOPT&&!PCOPT.cliky&&window.PCTAG)?PCTAG('cliky','a relevé ces points'):'';
 if(window.PCOPT&&!PCOPT.cliky)return '<div class="card vsec">'+tag+'<p class="vst" style="padding:0">Avec l\'option Cliky, les points à vérifier de chaque demande sont rangés ici : à demander au client, à voir à la visite, à chiffrer.</p></div>';
 var ok=lsG(vokCle(p))||[],Q=L.map(vcourt),k=COUR&&COUR.contact||{};
 return '<div class="card vsec vverif">'+tag+'<h3 style="margin:0 0 2px">À vérifier</h3>'+(function(){var r=L.map(function(_,i){return i}).filter(function(i){return ok.indexOf(i)<0}).length;return r?'<button type="button" class="vbtn vwz-go" data-vwzgo="1">▶ Vérifier un par un ('+r+')</button>':''})()+
  VGR.map(function(G){var I=[];Q.forEach(function(x,i){if(x.g===G[0])I.push(i)});if(!I.length)return '';var reste=I.filter(function(i){return ok.indexOf(i)<0}).length;
   return '<details class="vgrp" data-vgrp="'+G[0]+'"><summary><span class="vgi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+G[2]+'</svg></span>'+G[1]+'<span class="vgn'+(reste?'':' ok')+'">'+(reste||'✓')+'</span></summary>'+
    I.map(function(i){var x=Q[i],li=vligne(x),fait=ok.indexOf(i)>=0;
     return '<div class="vq'+(fait?' fait':'')+'"><input type="checkbox" class="vtick" id="vq'+i+'" data-vok="'+i+'"'+(fait?' checked':'')+' aria-label="C\'est bon"><label for="vq'+i+'"><b>'+esc(x.q)+'</b>'+(x.r?'<span class="vchip'+(G[0]==='prix'?' z':'')+'">'+esc(x.r)+'</span>':'')+'</label>'+
      (li?'<button type="button" class="vmod2" '+(li.lg?'data-vlg="'+li.lg+'"':'data-vtabd="'+li.tab+'"')+'>Modifier</button>':'')+'</div>'}).join('')+
    (G[0]==='cli'&&(k.telephone||k.email)?'<details class="vmsg"><summary class="vbtn sm">Envoyer ces questions au client</summary><textarea id="vmsg-t" rows="7" aria-label="Message au client">'+esc(vmsgTexte(p))+'</textarea><div class="vbtns">'+
     (k.telephone?'<a class="vbtn sm" id="vmsg-sms" href="#" style="text-decoration:none">'+icv('sms')+'Par SMS</a>':'')+(k.email?'<a class="vbtn sm" id="vmsg-mail" href="#" style="text-decoration:none">'+icv('mail')+'Par e-mail</a>':'')+'<button type="button" class="vbtn sm" id="vmsg-cp">Copier</button></div><p class="vst" style="padding:4px 0 0;font-size:12px">Le message s\'ouvre dans votre appli SMS ou e-mail : vous le relisez avant de l\'envoyer.</p></details>':'')+
   '</details>'}).join('')+'</div>'}
function vmsgTexte(p){var ok=lsG(vokCle(p))||[],k=COUR&&COUR.contact||{},art=lsG(KA)||{};
 var Q=(p.a_verifier||[]).map(vcourt).map(function(x,i){return [x,i]}).filter(function(z){return z[0].g==='cli'&&ok.indexOf(z[1])<0}).map(function(z){return '- '+z[0].q.replace(/^([^:]+) : (.+)$/,'$1 : $2')});
 return 'Bonjour'+(k.prenom?' '+k.prenom:'')+',\nPour finaliser votre devis, j\'ai besoin de quelques précisions :\n'+Q.join('\n')+'\nMerci !\n'+(art.prenom||'')+(art.entreprise?' · '+art.entreprise:'')}
function vverifMaj(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p)return;var ok=lsG(vokCle(p))||[];
 $$('#vov-b .vgrp').forEach(function(g){var I=$$('.vtick',g),r=I.filter(function(c){return !c.checked}).length,n=$('.vgn',g);n.textContent=r||'✓';n.classList.toggle('ok',!r)});
 $$('#vov-b .vtick').forEach(function(c){c.parentNode.classList.toggle('fait',c.checked)});
 var t=$('#vmsg-t');if(t&&!t._touche)t.value=vmsgTexte(p);
 var r=$$('#vov-b .vtick').filter(function(c){return !c.checked}).length;$$('#vov-b [data-vwzgo]').forEach(function(b){b.hidden=!r;b.textContent='▶ Vérifier un par un ('+r+')'})}
document.addEventListener('change',function(e){var c=e.target;if(!c||!c.hasAttribute||!c.hasAttribute('data-vok'))return;var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p)return;
 var ok=lsG(vokCle(p))||[],i=+c.getAttribute('data-vok');ok=ok.filter(function(x){return x!==i});if(c.checked)ok.push(i);lsS(vokCle(p),ok.length?ok:null);vverifMaj()});
document.addEventListener('input',function(e){if(e.target&&e.target.id==='vmsg-t')e.target._touche=true});
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('#vmsg-sms,#vmsg-mail,#vmsg-cp');if(!a)return;e.preventDefault();var t=$('#vmsg-t'),k=COUR&&COUR.contact||{},txt=t?t.value:'';
 if(a.id==='vmsg-cp'){var f=function(){t.select();try{document.execCommand('copy')}catch(x){}};if(navigator.clipboard)navigator.clipboard.writeText(txt).then(function(){a.textContent='Copié ✓'},f);else f();return}
 if(a.id==='vmsg-sms')location.href='sms:'+String(k.telephone||'').replace(/\s/g,'')+'?&body='+encodeURIComponent(txt);
 else location.href='mailto:'+(k.email||'')+'?subject='+encodeURIComponent('Votre demande de devis')+'&body='+encodeURIComponent(txt)});
function alerteFour(p){var M=manque(p);if(!M.length)return '';
 /* 3/12 Cyril : « Il manque le devis fournisseur devrait être sur une ligne dépliable » : une ligne (titre + nombre de prix), un toucher l'ouvre */
 return '<details class="card valerte vald"><summary><b>'+icv('alerte')+'Il manque le devis du fournisseur</b><em aria-label="'+M.length+' prix à saisir">'+M.length+'</em></summary><span>Tapez ses prix ici pour pouvoir valider.</span>'+
  M.map(function(x){return '<div class="vli vedit"><span>'+esc(x[0].libelle.replace(/\s*\((fourniture)\)\s*$/i,''))+'</span><button type="button" class="vmod" data-vlg="f|'+x[1]+'">Saisir le prix</button></div>'}).join('')+'</details>'}
var ONG=[['devis','Résumé','lig'],['mat','Matériaux','mat'],['mo','Pose','mo'],['client','Client','cli'],['docs','Docs','doc']];
/* Cyril 1/12 : « Sur le pré-devis, une fois validé, on devrait pouvoir reprendre le formulaire / le plan / Vos murs comme on le souhaite
   et ensuite recalculer le pré-devis ». Une carte, trois ronds, puis « Recalculer ». Les changements restent sur l'appareil jusqu'au
   recalcul gardé (comme le plan modifié) ; devis déjà fait : mis à jour s'il n'est pas encore envoyé, sinon nouveau devis. */
function cleRm(){return 'pc-repmod-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function demR(){var D=COUR&&COUR.demande||{},rm=lsG(cleRm());return Object.assign({},D,rm&&rm.rep||{})}
function garderRm(rep){var rm=lsG(cleRm())||{rep:{}};rm.rep=Object.assign(rm.rep||{},rep);rm.t=Date.now();lsS(cleRm(),rm)}
var ICMD={form:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>',murs:'<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6.5" y="8" width="5" height="5"/><path d="M14.5 20v-7h3.5v7"/>'};
function svgMd(p){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'}
function modListe(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1]}
function recalcHTML(d){var D=d&&d.demande,p=d&&d.pre_devis&&d.pre_devis[0];if(!D||!p||!p.lue)return '';
 var pm=lsG(clePm()),rm=lsG(cleRm()),R=rm&&rm.rep||{},P=(pm&&pm.plan)||(D.details&&D.details.plan),aP=!!(P&&(P.floors||[]).some(function(f){return (f.pieces||[]).length})),
  ch=[R.travaux||R.details||R.logement?'les réponses':'',R.murs||R.lumieres?'Vos murs':'',pm?'le plan':''].filter(Boolean),
  b=function(k,t,ic,off){return '<button type="button" class="vmd-b" data-vmd="'+k+'"'+(off?' disabled':'')+'><span class="vmd-r">'+svgMd(ic)+'</span><b>'+t+'</b></button>'};
 return '<div class="card vsec vmd"><b class="vmd-t">Modifier la demande</b><p class="vst" style="padding:2px 0 12px">'+(ch.length?'Vous avez modifié '+modListe(ch)+'. Le pré-devis n\'en tient pas encore compte.':'Reprenez les réponses, le plan ou les murs, puis recalculez le pré-devis.')+'</p>'+
  '<div class="vmd-l">'+b('form','Formulaire',ICMD.form)+b(aP?'plan':'plannew','Plan',ICV.plan)+b('murs','Vos murs',ICMD.murs,!aP)+'</div>'+
  (ch.length?'<button class="vbtn go" type="button" data-vrecalc style="width:100%;margin-top:14px">'+icv('recalc')+'Recalculer le pré-devis</button>':'')+'</div>'}
function modOuvrir(t,id,src){ouvrir(t,'<iframe id="'+id+'" title="'+esc(t.replace(/<[^>]*>/g,''))+'" allow="camera; microphone" style="width:100%;border:0;border-radius:14px;background:var(--card)" src="'+src+'"></iframe>');cadre();
 }
function modDemande(k){if(!COUR)return;var nom=(COUR.contact&&COUR.contact.nom)||'ce client';
 if(k==='plan')return voirPlan();if(k==='plannew')return voirPlan(true);
 if(k==='form'){var D=COUR.demande||{},R=demR(),det=R.details||{},c=D.contact||{},kc=COUR.contact||{},cp=function(x){try{return JSON.parse(JSON.stringify(x))}catch(e){return x}};
  var S={travaux:(R.travaux||[]).slice(),logement:cp(R.logement||{}),contact:{prenom:c.prenom||kc.prenom||'',nom:c.nom||'',tel:c.telephone||kc.telephone||'',email:c.email||kc.email||''},projet:cp(D.projet||{}),simple:cp(det.simple||{})};
  Object.keys(det).forEach(function(x){if(x!=='plan'&&x!=='simple'&&det[x]&&typeof det[x]==='object')S[x]=cp(det[x])});
  FREP=S;
  return modOuvrir(icv('liste')+'Réponses de '+esc(nom)+'<small>Touchez une partie pour la changer, puis « Enregistrer les réponses »</small>','vformf','../devis/index.html?pro=1&reprise=1&v=2')}
 if(k==='murs'){var pm=lsG(clePm()),P=(pm&&pm.plan)||vfPlan(COUR.demande);if(!P||!P.floors){toastV('Pas de plan','Dessinez d\'abord le plan : les murs se posent dessus.');return}
  MUV={P:P,P2:null,murs:null,sols:null};
  return modOuvrir(icv('plan')+'Vos murs · '+esc(nom)+'<small>Les murs vus de face, avec ce que le client a déjà mis</small>','vmursf','../devis/murs.html?embed=1&esp=1&v=65')}}
/* Le plan passe par le plan du formulaire (caché) : il donne la forme des pièces pour « Vos murs » et y range les sols et plafonds répondus. */
function planVia(P,sols){return new Promise(function(ok){var f=document.createElement('iframe'),fin=0,env=0,t=setTimeout(function(){done(null)},9000);
 f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;left:-10000px;top:0;width:1000px;height:700px;opacity:0;pointer-events:none;border:0';
 function done(x){if(fin)return;fin=1;clearTimeout(t);removeEventListener('message',on);f.remove();ok(x)}
 function on(e){if(e.source!==f.contentWindow)return;var m=e.data||{};
  if(m.type==='proclik-plan-ready'){f.contentWindow.postMessage({type:'proclik-plan-load',plan:P,travaux:demR().travaux||[],prenom:''},'*');setTimeout(function(){env=1;f.contentWindow.postMessage({type:'proclik-plan-sols',sols:sols||[]},'*')},400)}
  if(m.type==='proclik-plan'&&env&&m.plan&&m.plan.floors)done(m.plan)}
 addEventListener('message',on);f.src='../devis/plan.html?embed=1&client=1&leger=1&esp=1&v=131';document.body.appendChild(f)})}
/* Sols, plafonds et faïence repris du plan passé par le formulaire ; le reste du plan (celui de l'Espace) ne bouge pas. */
var SOLK=['sol','plafond','zones','faience'];
function solsSig(P){try{return JSON.stringify((P.floors||[]).map(function(f){return (f.pieces||[]).map(function(pc){return SOLK.map(function(k){return pc[k]||null})})}))}catch(e){return ''}}
function solsFusion(P,P3){if(P&&P._g)return P3;var o=JSON.parse(JSON.stringify(P));(o.floors||[]).forEach(function(f,fi){var g=P3.floors&&P3.floors[fi];if(!g)return;(f.pieces||[]).forEach(function(pc,ri){var q=g.pieces&&g.pieces[ri];if(!q)return;SOLK.forEach(function(k){if(q[k]!==undefined)pc[k]=q[k];else delete pc[k]})})});if(P3.geo)o.geo=P3.geo;return o}
var MUV=null,FREP=null;
addEventListener('message',function(e){var f=document.getElementById('vmursf'),g=document.getElementById('vformf'),m=e.data||{};
 if(g&&e.source===g.contentWindow&&m.type==='proclik-reprise-ready'&&FREP){g.contentWindow.postMessage({type:'proclik-reprise-load',s:FREP},'*');return}
 if(g&&e.source===g.contentWindow&&m.type==='proclik-pro-demande'&&m.fin&&m.payload){var x=m.payload,det=Object.assign({},x.details||{});delete det.plan;
  garderRm({travaux:x.travaux||[],logement:x.logement||{},details:det});FREP=null;
  toastV('Réponses gardées','Recalculez le pré-devis pour en tenir compte.');afficher(COUR);return}
 if(!f||e.source!==f.contentWindow||!MUV)return;
 if(m.type==='proclik-murs-ready'){var R=demR(),L=R.logement||{},go=function(P2){if(P2&&P2.geo)MUV.P2=P2;f.contentWindow.postMessage({type:'proclik-murs-load',plan:P2||MUV.P,rep:Object.assign({},L,{type:L.type||'',trav:R.travaux||[]}),murs:R.murs||null,lumieres:R.lumieres||null},'*')};
  if(MUV.P.geo)go(MUV.P);else planVia(MUV.P,[]).then(go)}
 if(m.type==='proclik-murs'){MUV.murs=m.murs||null;if(m.sols)MUV.sols=m.sols}
 if(m.type==='proclik-murs-finish'){var U=MUV;MUV=null;var lum=(U.sols||[]).filter(function(x){return x&&x.lumieres}).map(function(x){return Object.assign({piece:x.piece},x.lumieres)});
  if(U.murs)garderRm({murs:U.murs,lumieres:lum});
  var fini=function(){toastV('Vos murs gardés','Recalculez le pré-devis pour en tenir compte.');afficher(COUR)};
  if(!(U.sols||[]).some(function(x){return x&&(x.sol||x.pf||x.fai)}))return fini();
  ouvrir(icv('plan')+'Vos murs<small>Un instant…</small>','<p class="vst">Les sols et plafonds sont rangés dans le plan…</p>');
  planVia(U.P2||U.P,U.sols).then(function(P3){if(P3){var F=solsFusion(U.P,P3);if(solsSig(F)!==solsSig(U.P))pmGarder(clePm(),F)}fini()})}});

/* « Plan » dans la barre du haut de la demande (Cyril 17/11) : ouvre le plan d'un appui.
   Pas de plan : bouton plus clair, avec une petite croix en haut à droite. */
/* Sans plan (Cyril 25/11) : l'onglet devient « Plan + » et crée le plan d'un toucher (même plan que Mes plans, rattaché au client). */
function boutonPlan(a){if(!a)return '<button type="button" class="vtab-plan vnew" data-vplannew aria-label="Créer un plan pour ce client">'+ICPLAN+'<span>Plan</span><i class="vplus" aria-hidden="true">+</i></button>';return '<button type="button" class="vtab-plan'+(a?'':' vsans')+'" '+(a?'data-vplan':'data-vnoplan')+' aria-label="'+(a?'Voir le plan':'Pas de plan dessiné')+'">'+ICPLAN+'<span>Plan</span>'+(a?'':'<i class="vx" aria-hidden="true">×</i>')+'</button>'}
var ICPLAN='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 12h7v8M11 4v5M15 12h5"/></svg>';
(function(){var s=document.createElement('style');s.textContent='html body .cf .dv-seg button.vtab-plan.vsans{opacity:.5;box-shadow:none}html body .cf .dv-seg button.vtab-plan .vx{position:absolute;top:3px;right:calc(50% - 24px);width:17px;height:17px;min-width:0;padding:0;border-radius:50%;background:var(--muted,#8A90A0);color:#fff;font:700 13px/17px var(--f,inherit);text-align:center}';document.head.appendChild(s)})();
function afficher(d){rtRecevoir(d);MODE='pre';if(COUR!==d)VTAB='devis';COUR=d;var k=d.contact,p=d.pre_devis[0],o=d.opportunites[0],P=d.demande&&d.demande.details&&d.demande.details.plan,aPlan=P&&(P.floors||[]).some(function(f){return (f.pieces||[]).length});if(!aPlan){var pm0=lsG(clePm());aPlan=!!(pm0&&pm0.plan&&(pm0.plan.floors||[]).some(function(f){return (f.pieces||[]).length}))}
 var plan=aPlan?'<button class="vbtn" type="button" data-vplan style="width:100%">'+icv('plan')+(d.demande.plan_corrige_le?'Voir le plan (retouché par vous)':'Voir le plan dessiné par le client')+'</button>':'';
 /* Le client : ses coordonnées, ses réponses, ses photos, son plan */
 var cl=ficheCliHTML(k,o,d,aPlan);
 /* Le devis : l'alerte fournisseur, le total, les deux parties modifiables */
 var dv='',calc='',mat='',mo='';
 if(!p){ED=null;dv='<div class="card"><b>Pas encore de pré-devis Cliky</b><p class="vst" style="padding:4px 0 0">Si la demande vient d\'arriver, patientez une minute : il s\'affiche tout seul.</p></div>';}
 else if(!p.lue){ED=null;dv='<div class="card vsec"><h3>Pré-devis Cliky · '+esc(quand(p.le))+'</h3><p class="vst" style="padding:0 0 8px">Ancienne présentation : affichée telle quelle.</p><pre class="vpre">'+esc(p.texte)+'</pre></div>';}
 else{ED=edition(p);var t=totauxEd(p);
  var comment='<details class="vd vcomm"><summary>Comment ce total est fait<span class="vred"></span></summary><div class="vtot" style="margin-top:8px"><span>Matériaux (achat'+(kM()>1?' TTC':'')+')</span><b>'+eur(t.materiaux)+'</b><span>'+esc(mgO()!=null?'Marge sur le matériel ('+pc(mgO())+')':((p.totaux||{}).marge_libelle||'Marge'))+'</span><b>'+eur(t.marge)+'</b><span>Main-d\'œuvre</span><b>'+eur(t.main_oeuvre)+'</b><span>Déplacement</span><b>'+eur(t.deplacement)+'</b><span>'+esc((p.totaux||{}).frais_generaux_libelle||'Frais généraux')+'</span><b>'+eur(t.frais_generaux)+'</b></div>'+(p.resume?'<p class="vst" style="padding:6px 0 0">'+esc(p.resume)+'</p>':'')+'</details>';
  /* Résumé épuré (Cyril 25/11 « beaucoup trop brouillon ») : un seul total (celui collé en bas de « Par travaux »), la vérification et « Comment ce total est fait » rangés dedans, fermés. */
  var trv=travauxHTML(p,'',vueClient(p)+comment);
  if(trv)dv=filEtapes(p)+alerteFour(p)+trv+cadHTML(p)+recalcHTML(d)+verifHTML(p)+'<div id="vsuivi"></div>'+(ED.touche?'<p class="vst" style="padding:0">Vos retouches sont gardées dans votre compte jusqu\'à la création du devis. <a href="#" data-vlg="raz">Revenir au calcul de Cliky</a></p>':'')+plan;
  else dv=alerteFour(p)+'<div class="card vsec vtotc">'+(window.PCTAG?PCTAG('cliky','a préparé ce pré-devis'):'')+'<div class="vtot1"><span>Total HT'+(ED.touche?' · <span class="vp t">retouché par vous</span>':'')+'</span><b>'+eur(t.total_ht)+'</b></div>'+(p.resume?'<p class="vst" style="padding:4px 0 0">'+esc(p.resume)+'</p>':'')+controleHTML(p)+
   '<details class="vd vcomm"'+(lsG('pc-calc-ferme')?'':' open')+'><summary>Comment ce total est fait<span class="vred"></span></summary><div class="vtot" style="margin-top:8px"><span>Matériaux (achat'+(kM()>1?' TTC':'')+')</span><b>'+eur(t.materiaux)+'</b><span>'+esc(mgO()!=null?'Marge sur le matériel ('+pc(mgO())+')':((p.totaux||{}).marge_libelle||'Marge'))+'</span><b>'+eur(t.marge)+'</b><span>Main-d\'œuvre</span><b>'+eur(t.main_oeuvre)+'</b><span>Déplacement</span><b>'+eur(t.deplacement)+'</b><span>'+esc((p.totaux||{}).frais_generaux_libelle||'Frais généraux')+'</span><b>'+eur(t.frais_generaux)+'</b></div><p class="vst" style="padding:6px 0 0">TVA non comprise : c\'est vous qui la fixez.</p></details></div>'+
   cadHTML(p)+recalcHTML(d)+verifHTML(p)+'<div id="vsuivi"></div>'+
   (ED.touche?'<p class="vst" style="padding:0">Vos retouches sont gardées dans votre compte jusqu\'à la création du devis. <a href="#" data-vlg="raz">Revenir au calcul de Cliky</a></p>':'')+plan;
  var raz=ED.touche?'<p class="vst" style="padding:0">Vos retouches sont gardées dans votre compte jusqu\'à la création du devis. <a href="#" data-vlg="raz">Revenir au calcul de Cliky</a></p>':'';
  /* Point 7 : la liste du matériel part au fournisseur en un geste (même envoi que dans « Liste du matériel »). */
  mat=(lignesListe(p).length?'<button type="button" class="vbtn go" data-vlmenv style="width:100%;margin:0 0 12px">'+icv('mail')+'Envoyer la liste au fournisseur</button>':'')+listeMatHTML(p)+lignesEd('materiaux','Matériaux','prix d\'achat HT · touchez un travail, puis une ligne pour la changer','Ajouter un matériau')+raz;
  mo=lignesEd('main_oeuvre','Main-d\'œuvre','prix HT · touchez un travail, puis une ligne pour la changer','Ajouter de la main-d\'œuvre')+raz;
  calc=liste('Alertes',p.alertes)+liste('Hypothèses de Cliky',p.hypotheses)+(p.controles.length?'<div class="card vsec"><h3>Contrôles du calcul</h3><ul class="vul">'+p.controles.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>':'');
 }
 if(d.pre_devis.length>1)calc+='<details class="card vd"><summary>'+(d.pre_devis.length-1)+' pré-devis plus ancien'+(d.pre_devis.length>2?'s':'')+'</summary>'+d.pre_devis.slice(1).map(function(x){return '<p class="vst">'+esc(quand(x.le))+(x.totaux&&x.totaux.total_ht!=null?' · '+eur(x.totaux.total_ht)+' HT':'')+'</p><pre class="vpre">'+esc(x.texte)+'</pre>'}).join('')+'</details>';
 if(p&&p.lue)calc+='<p class="vst vrc"><a href="#" data-vrecalc>'+icv('recalc')+'Recalculer avec vos prix à jour</a> · sans frais</p>';
 if(calc)dv+='<details class="card vd"><summary>Le détail du calcul de Cliky</summary>'+calc+'</details>';
 var Z={devis:dv,mat:mat,mo:mo,client:cl,docs:'<div class="card vsec" id="vdocs"><h3>Devis et factures</h3><p class="vst" style="padding:0">Chargement…</p></div>'};
 var O=ONG.filter(function(x){return Z[x[0]]});if(!Z[VTAB])VTAB='devis';
 var h='<div class="cf vmenu"><div class="seg cf-seg dv-seg" role="tablist" aria-label="La demande" style="grid-template-columns:repeat('+(O.length+1)+',minmax(0,1fr))">'+O.map(function(x){var n=x[0]==='devis'?manque(p).length:0;return '<button role="tab" type="button" data-vtabd="'+x[0]+'" aria-selected="'+(VTAB===x[0])+'">'+ICS[x[2]]+'<span>'+x[1]+'</span>'+(n?'<i class="r">'+n+'</i>':'')+'</button>'+(x[0]==='client'?boutonPlan(aPlan):'')}).join('')+(O.some(function(x){return x[0]==='client'})?'':boutonPlan(aPlan))+'</div></div>'+
  O.map(function(x){return '<div class="vpan" data-vpan="'+x[0]+'"'+(VTAB===x[0]?'':' hidden')+'>'+Z[x[0]]+'</div>'}).join('')+
  '<p class="vst" style="font-size:12.5px">Rien n\'est envoyé au client sans votre confirmation. Les montants viennent de votre base de prix.</p>'+
  (o&&!AP?'<button type="button" class="cl-sup" data-vpdsup>'+ICPB+'<span>Supprimer ce pré-devis</span></button>':'');
 ouvrir(esc(k.nom)+'<small>'+esc([o&&o.titre,k.ville].filter(Boolean).join(' · '))+'</small>',h,'<button class="vbtn" type="button" data-vfermer>Fermer</button>');
 if(DOCC===k.id&&DOCS)rendreDocs();else chargerDocs(k.id);
 try{document.dispatchEvent(new CustomEvent('pcv-afficher',{detail:{d:d,p:p&&p.lue?p:null,t:p&&p.lue?totauxEd(p):null,etape:o&&o.etape||''}}))}catch(e){}}
/* ---------- supprimer un pré-devis (Cyril 27/11) ----------
   Toujours avec une confirmation. « Supprimer » range la demande dans la corbeille (en bas de l'onglet Devis) :
   elle sort de la liste sur tous les appareils et se remet d'un appui. Le client, ses photos, son plan et ses devis/factures restent.
   « Effacer pour de bon » n'existe que dans la corbeille, avec une deuxième confirmation. */
var ICPB='<svg viewBox="0 0 24 24" aria-hidden="true" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;flex:none"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/></svg>';
var SUP=null;
function pdSupDemander(c){var nom,t=null,liste=!!c;
 if(liste){var d=((LISTE&&LISTE.demandes)||[]).filter(function(x){return x.contact===c})[0];if(!d)return;nom=d.client;t=d.total_ht}
 else{var D=COUR;if(!D||!D.contact)return;c=D.contact.id;nom=D.contact.nom;var p=D.pre_devis&&D.pre_devis[0];t=p&&p.lue?totauxEd(p).total_ht:null}
 SUP={c:c,nom:nom,liste:liste};
 ouvrir('Supprimer ce pré-devis ?<small>'+esc(nom)+'</small>','<div class="cl-sup-p">'+
  '<div class="card cl-sup-c"><b>Ce qui part</b><p>La demande de '+esc(nom)+(t!=null?' ('+eur(t)+' HT)':'')+' sort de votre liste de devis, sur tous vos appareils.</p></div>'+
  '<div class="card cl-sup-c"><b>Ce qui reste</b><p>Le client et sa fiche, ses réponses, ses photos et son plan. Les devis et factures déjà faits ne bougent pas.</p></div>'+
  '<div class="card cl-sup-c"><b>Vous changez d\'avis ?</b><p>Il attend dans la corbeille, en bas de l\'onglet Devis. Un appui sur « Remettre » et il revient.</p></div></div>',
  '<button class="vbtn" type="button" '+(liste?'data-vfermer':'data-vretour')+'>Annuler</button><button class="vbtn cl-sup-go" type="button" data-vpdsupok>'+ICPB+'<span>Supprimer</span></button>')}
function pdSupOk(b){if(!SUP)return;var c=SUP.c,nom=SUP.nom;b.disabled=true;b.lastChild.textContent='Suppression…';
 api('/espace/pre-devis/supprimer',{method:'POST',body:{contact:c}}).then(function(){SUP=null;
  if(LISTE&&LISTE.demandes){LISTE.demandes=LISTE.demandes.filter(function(x){return x.contact!==c});lsS(KL,LISTE)}
  if(COUR&&COUR.contact&&COUR.contact.id===c)COUR=null;ov.hidden=true;document.body.style.overflow='';rendre();try{document.dispatchEvent(new CustomEvent('pc-notifs'))}catch(e){}/* Accueil (accueil-forme.js) */
  toast2('Pré-devis supprimé',(nom?nom+' : ':'')+'il attend dans la corbeille, en bas de l\'onglet Devis.')},
  function(e){b.disabled=false;b.lastChild.textContent='Réessayer';var z=$('#vov-b .cl-sup-p'),v=z&&z.querySelector('.cl-sup-err');if(v)v.remove();if(z)z.insertAdjacentHTML('afterbegin','<div class="card cl-sup-c cl-sup-err"><b>Pas supprimé</b><p>'+esc(e.message)+'</p></div>')})}
var CORB=null;
function corbCompte(){api('/espace/pre-devis/corbeille').then(function(x){var n=(x.demandes||[]).length,av=CORB?CORB.length:-1;CORB=x.demandes||[];if(n!==av)rendre()},function(){})}
function corbeille(){ouvrir('Corbeille des pré-devis<small>Chargement…</small>','<p class="vst">Lecture de la corbeille…</p>','<button class="vbtn" type="button" data-vfermer>Fermer</button>');
 api('/espace/pre-devis/corbeille').then(function(x){CORB=x.demandes||[];rendreCorb()},function(e){ouvrir('Corbeille des pré-devis<small>Impossible de l\'ouvrir</small>','<div class="verr">'+esc(e.message)+'</div>','<button class="vbtn" type="button" data-vfermer>Fermer</button><button class="vbtn go" type="button" data-vcorb>Réessayer</button>')})}
function rendreCorb(msg){var L=CORB||[];
 ouvrir('Corbeille des pré-devis<small>'+(L.length?L.length+' pré-devis supprimé'+(L.length>1?'s':''):'Vide')+'</small>',(msg||'')+
  (L.length?'<p class="vst" style="padding:0 0 8px">« Remettre » le fait revenir dans votre liste de devis. « Effacer » le retire pour de bon (le client reste dans Clients).</p><div class="cl-sup-p">'+L.map(function(d,i){
   return '<div class="card cl-sup-c"><b>'+esc(d.client)+'</b><p>'+esc([d.titre,d.etape].filter(Boolean).join(' · '))+(d.supprime_le?'<br>Supprimé '+esc(quand(d.supprime_le)):'')+'</p>'+
    '<div class="vbtns" style="margin-top:10px"><button class="vbtn sm go" type="button" data-vcorbre="'+i+'">'+icv('remettre')+'Remettre</button><button class="vbtn sm" type="button" data-vcorbef="'+i+'" style="color:#C2413B">'+(d._ef?'Sûr ? Effacer pour de bon':'Effacer')+'</button></div></div>'}).join('')+'</div>'
  :'<p class="vst">Aucun pré-devis supprimé. Rien à ranger, c\'est propre.</p>'),
  '<button class="vbtn" type="button" data-vfermer>Fermer</button>')}
function corbAction(b,re){var i=+b.getAttribute(re?'data-vcorbre':'data-vcorbef'),d=CORB&&CORB[i];if(!d)return;
 if(!re&&!d._ef){d._ef=1;CORB.forEach(function(x,j){if(j!==i)delete x._ef});rendreCorb();return}
 b.disabled=true;b.textContent=re?'Remise…':'Effacement…';
 api('/espace/pre-devis/'+(re?'remettre':'effacer'),{method:'POST',body:{opportunite:d.opportunite}}).then(function(){CORB.splice(i,1);try{rendre()}catch(x){}
  rendreCorb('<div class="card" style="margin-bottom:10px"><b>'+esc(d.client)+(re?' est revenu dans vos devis.':' est effacé pour de bon.')+'</b></div>');if(re)charger()},
  function(e){delete d._ef;rendreCorb('<div class="verr" style="margin-bottom:10px">'+esc(e.message)+'</div>')})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vpdsup],[data-vpdsupl],[data-vpdsupok],[data-vcorb],[data-vcorbre],[data-vcorbef]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.hasAttribute('data-vpdsup'))pdSupDemander();
 else if(b.hasAttribute('data-vpdsupl'))pdSupDemander(b.getAttribute('data-vpdsupl'));
 else if(b.hasAttribute('data-vpdsupok'))pdSupOk(b);
 else if(b.hasAttribute('data-vcorb'))corbeille();
 else if(b.hasAttribute('data-vcorbre'))corbAction(b,1);
 else corbAction(b,0)});
function onglet(t){VTAB=t;$$('#vov-b [data-vtabd]').forEach(function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-vtabd')===t))});$$('#vov-b [data-vpan]').forEach(function(z){z.hidden=z.getAttribute('data-vpan')!==t});$('#vov-b').scrollTop=0}

/* ---------- ajouter ou modifier une ligne : le libellé propose votre base (les plus utilisés d'abord) ---------- */
function base(){var B=[];try{B=(window.PCX&&window.PCX.base&&window.PCX.base())||[]}catch(e){}return B}
function usage(){return lsG('pc-base-usage')||{}}
/* Changer de produit (Cyril 25/11) : on cherche dans ses produits ET dans la base Cliky, par mots (« laine 160 »),
   sans tenir compte des accents ; à l'ouverture d'une ligne, on propose déjà les produits du même genre. */
function sans(x){return String(x||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function motsCle(lib,cle){var M=sans(String(lib||'').split(/[(:,]/)[0]).split(/[^a-z0-9]+/).filter(function(w){return w.length>=3&&!/^(les|des|une|pour|avec|sur|dans|standard)$/.test(w)});return M.slice(0,cle==='materiaux'?1:2).join(' ')}
function suggestions(q,cle,exclu){var U=usage(),B=base().filter(function(b){return b&&b.d}).map(function(b){return {d:b.d,u:b.u,p:cle==='materiaux'&&b.ach?b.ach:b.p,t:b.f||b.t,i:b.i,n:U[b.d.toLowerCase()]||0,src:'moi'}});
 /* les lignes déjà vues dans ce pré-devis comptent aussi : l'artisan retrouve ce qu'il vient de taper */
 if(T())T()[cle==='materiaux'?'materiaux':'main_oeuvre'].forEach(function(l){if(!B.some(function(b){return b.d.toLowerCase()===l.libelle.toLowerCase()}))B.push({d:l.libelle,u:l.unite,p:l.pu,t:'Dans ce pré-devis',n:U[l.libelle.toLowerCase()]||0,src:'ici'})});
 var W=sans(q).split(/\s+/).filter(Boolean),ex=sans(exclu||'').trim(),m=function(txt){txt=sans(txt);return W.every(function(w){return txt.indexOf(w)>=0})};
 var R=B.filter(function(b){return sans(b.d).trim()!==ex&&m(b.d+' '+(b.t||''))}).sort(function(a,b){return b.n-a.n}).slice(0,W.length?5:5);
 /* puis la base de Cliky (prix de son fournisseur, ou le sien s'il l'a changé dans Produits) */
 if(W.length&&sans(q).trim().length>1&&window.PCPROD&&PCPROD.cliky){var k=cle==='materiaux'?'produit':'prestation',n=0;
  (PCPROD.cliky()||[]).forEach(function(a){if(a.k===k&&n<6&&sans(a.d).trim()!==ex&&!R.some(function(b){return b.d.toLowerCase()===a.d.toLowerCase()})&&m(a.d+' '+(a.c||'')+' '+(a.f||''))){R.push({d:a.d,u:PCPROD.parCond(a),p:a.pc,t:a.cond,n:0,src:'cliky'});n++}})}
 return R}
var SRC=[['moi','Dans mes produits'],['ici','Déjà dans ce pré-devis'],['cliky','Dans la base Cliky']];
function sugHTML(cle){var q=(($('#vl-s')||{}).value||'').trim(),L=SUG,h='';
 SRC.forEach(function(S){var I=[];L.forEach(function(b,i){if(b.src===S[0])I.push(i)});if(!I.length)return;
  h+='<small class="vsug-t">'+S[1]+'</small>'+I.map(function(i){var b=L[i];return '<button type="button" class="vsug-i" data-vsug="'+i+'">'+((window.PCPROD&&window.PCPROD.icone&&b.i&&window.PCPROD.icone(b.i))||'')+'<span>'+esc(b.d)+'<small>'+esc(b.t||'')+(b.n?' · utilisé '+b.n+' fois':'')+'</small></span><b>'+eur(b.p)+' / '+esc(b.u||'u')+'</b></button>'}).join('')});
 if(!h)h='<small class="vsug-t">'+(q?'Rien trouvé pour « '+esc(q)+' ». Essayez un autre mot, ou créez le produit.':'Tapez un mot pour chercher.')+'</small>';
 return h+'<button type="button" class="vbtn sm vsug-new" data-vsugnew>＋ Créer un nouveau produit</button>'}
var SUG=[],NOUVP=false;
var SUGEX='',SUGC='materiaux';function majSug(cle){var z=$('#vl-sug');if(!z)return;SUGC=cle;SUG=suggestions(($('#vl-s')||{}).value,cle,SUGEX);z.innerHTML=sugHTML(cle)}
/* 3/12 Cyril : « quand on change de produit (laine plus épaisse, moins de m² par rouleau), la quantité se calcule toute seule par rapport
   aux m² / ml, et rien d'autre ; je veux voir les m² calculés ». Le besoin vient du calcul de Cliky (« 34,5 m² + 5 % »), sinon des m² achetés. */
var VLB=null,VLPU=0,VLAV=null;
function besoinL(l,c){if(!l)return null;if(l.besoin&&l.besoin.v>0)return l.besoin;var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0],o=null;
 if(p)(p[c==='main_oeuvre'?'main_oeuvre':'materiaux']||[]).forEach(function(x){if(!o&&x.libelle===l.libelle)o=x});
 var j=o&&o.justification||l.justification||'',m=/(\d+(?:[.,]\d+)?)\s*(m²|ml)(?:\s*\+\s*(\d+)\s*%)?/.exec(j);
 if(m){var S=+m[1].replace(',','.'),k=m[3]?+m[3]:0;return {v:Math.round(S*(1+k/100)*100)/100,u:m[2],s:S,k:k}}
 /* longueur écrite « 24,3 m de tour moins les portes + 10 % » (plinthes, rails…) */
 var m3=/(\d+(?:[.,]\d+)?)\s*m(?![a-zà-ÿ²³])[^+÷]*?(?:\+\s*(\d+)\s*%)?(?=\s*(?:÷|$|·))/.exec(j);if(m3){var S3=+m3[1].replace(',','.'),k3=m3[2]?+m3[2]:0;return {v:Math.round(S3*(1+k3/100)*100)/100,u:'ml',s:S3,k:k3}}
 if(c!=='main_oeuvre'&&+l.m2>0)return {v:+l.m2,u:'m²',s:+l.m2,k:0};
 if(c==='main_oeuvre'&&/^(m²|ml)$/.test(l.unite||'')&&+l.quantite>0)return {v:+l.quantite,u:l.unite,s:+l.quantite,k:0};return null}
function parU(txt,u){txt=String(txt||'');var m=u==='ml'?/(\d+(?:[.,]\d+)?)\s*(?:ml|m)(?![a-zà-ÿ²³])/i.exec(txt):/(\d+(?:[.,]\d+)?)\s*(?:m²|m2)/i.exec(txt);return m?+m[1].replace(',','.'):0}
var NOUVG=null;function ligneV(ref){var p=MODE==='nd'?{attente:[]}:COUR&&COUR.pre_devis[0];if(MODE!=='nd'&&(!p||!ED))return;
 if(ref==='raz'){lsS(cleLg(),null);toastV('Calcul de Cliky remis','Vos retouches sont effacées.');return retour()}
 var fo=/^f\|/.test(ref)?+ref.slice(2):null,nv=ref.charAt(0)==='+'||fo!=null,c,i,l;NOUVP=false;SUGM2=null;
 if(fo!=null){var a=p.attente[fo];if(!a)return;c='materiaux';i=-1;l={libelle:a.libelle,quantite:a.quantite!=null?a.quantite:1,unite:a.unite||'u',pu:0}}
 else if(nv){c=ref.slice(1)==='materiaux'?'materiaux':'main_oeuvre';i=-1;l={libelle:'',quantite:1,unite:'u',pu:0};if(NOUVG)l.groupe=NOUVG}
 else{c=ref.split('|')[0];i=+ref.split('|')[1];l=T()[c][i]}
 if(!l)return;VLAV=null;VLB=fo!=null?null:besoinL(l,c);VLPU=VLB?(VLB.u==='m²'&&+l.m2>0&&+l.quantite>0?Math.round(l.m2/l.quantite*1000)/1000:/^(m²|ml)$/.test(l.unite||'')&&l.unite===VLB.u?1:parU(l.libelle,VLB.u)):0;VLAV={d:l.libelle,q:+l.quantite||0,u:l.unite||'',p1:VLPU,pu:+l.pu||0,chg:false};
 /* 1/12 Cyril : « Modifier la ligne » au style A (carte sombre : produit + total ; quantité en grand, unité et travail en pastilles). Mêmes champs, mêmes id. */
 var UN=['m²','ml','u','h','forfait'],GR=fo!=null||MODE==='nd'||!titresGroupes().length?[]:titresGroupes().concat(titresGroupes().indexOf(AUTRE_G)<0?[AUTRE_G]:[]),gc=l.groupe||AUTRE_G;
 var h='<div class="vla">'+
  '<div class="vla-dk'+(nv||fo!=null?'':' vla-ro')+'">'+(fo!=null?'':'<button type="button" class="vla-chg" data-vlachg>'+svgMd('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>')+'Changer</button>')+'<span class="vla-cap" id="vl-cap">'+(c==='materiaux'?'Matériau':'Main-d\'œuvre')+'</span>'+
   '<textarea id="vl-l" class="vla-nm" rows="1" autocomplete="off"'+(nv||fo!=null?'':' readonly')+' placeholder="'+(c==='materiaux'?'Tapez : ba13, rail, laine…':'Tapez : pose, cloison, joints…')+'">'+esc(l.libelle)+'</textarea>'+
   '<div class="vla-tot" id="vl-t">'+eur((+l.quantite||0)*(+l.pu||0))+'</div><div class="vla-eq"><span id="vl-eq"></span> · HT</div>'+
  '</div>'+
  (fo!=null?'<p class="vst vla-n">Recopiez le prix d\'achat HT écrit sur le devis du fournisseur, ou laissez Cliky le lire :</p>'+lirePrixHTML():'')+
  /* 3/12 Cyril « on devrait pouvoir choisir une pose aussi » : en ajoutant une ligne, Matériau ou Pose */
  (nv&&fo==null&&MODE!=='nd'?'<div class="vla-ty" role="group" aria-label="Type de ligne"><button type="button" data-vlty="+materiaux" aria-pressed="'+(c==='materiaux')+'">Matériau</button><button type="button" data-vlty="+main_oeuvre" aria-pressed="'+(c!=='materiaux')+'">Pose</button></div>':'')+
  '<div class="card vla-c vla-w"><span class="vla-l2"><span class="vla-wh"><i class="vla-ic">'+svgMd('<path d="M3 17l14-14 4 4L7 21H3z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>')+'</i>Quantité</span><button type="button" class="vla-ub" data-vlauo aria-label="Changer l\'unité"><span id="vl-ub"></span> ›</button></span><div class="vla-st"><button type="button" class="vla-sb" data-vlaq="-1" aria-label="Moins">−</button><span class="vla-num"><input id="vl-q" class="vla-big" inputmode="decimal" value="'+qte(l.quantite)+'" aria-label="Quantité"><span class="vla-u" id="vl-qu"></span></span><button type="button" class="vla-sb" data-vlaq="1" aria-label="Plus">+</button></div><div class="vla-m2" id="vl-m2" hidden></div>'+
   '<div class="vla-ch vla-un" hidden>'+UN.map(function(x){return '<button type="button" class="vla-p" data-vlau="'+x+'">'+x+'</button>'}).join('')+'<input id="vl-ua" class="vla-ua" placeholder="autre" aria-label="Autre unité"><input id="vl-u" type="hidden" value="'+esc(l.unite||'')+'"></div></div>'+
  '<div class="vla-2"><div class="card vla-c vla-w"><span class="vla-wh"><i class="vla-ic c4">'+svgMd('<path d="M17 6.5A6.5 6.5 0 1 0 17 17.5M4 10h9M4 14h9"/>')+'</i>Prix HT'+(c==='materiaux'?' (achat)':MODE==='nd'?' (vente)':'')+'</span><div class="vla-pr"><span class="vla-num"><input id="vl-p" class="vla-big" inputmode="decimal" value="'+(l.pu?String(Math.round(l.pu*10000)/10000).replace('.',','):'')+'" placeholder="0,00" aria-label="Prix unitaire HT"><span class="vla-u">€</span></span><span class="vla-pu"><i id="vl-pu"></i> HT</span></div>'+
   '</div>'+
  (GR.length?'<button type="button" class="card vla-c vla-w vla-trl" data-vlago><span class="vla-wh"><i class="vla-ic c2">'+svgMd('<path d="M3 20h18M6 20V10l6-4 6 4v10"/><path d="M9 14l2 2 4-4"/>')+'</i>Travail<span class="vla-go">›</span></span><b id="vl-gb"></b></button>':'')+'</div>'+
  (GR.length?'<div class="vla-ch vla-gr" hidden>'+GR.map(function(g){return '<button type="button" class="vla-p" data-vlag="'+esc(g)+'">'+esc(g)+'</button>'}).join('')+'</div>'+
   '<select id="vl-g" hidden>'+GR.map(function(g){return '<option'+(gc===g?' selected':'')+'>'+esc(g)+'</option>'}).join('')+'</select>':'')+
  (fo!=null?'':'<div class="card vla-c vchg'+(nv?' vla-ouv':'')+'"><label class="vla-c2" for="vl-s">'+(nv?'Chercher un produit':'Changer de produit')+'</label><input id="vl-s" class="vla-s" type="search" autocomplete="off" enterkeyhint="search" placeholder="'+(c==='materiaux'?'Un mot : laine, rail, ba13…':'Un mot : pose, joints, dépose…')+'" value="'+esc(nv?'':motsCle(l.libelle,c))+'"><div class="vsug" id="vl-sug"></div></div>')+
  (nv?'':'<button type="button" class="vla-sup" data-vlsup="'+c+'|'+i+'">Enlever cette ligne</button>')+
  '</div>';
 var r=fo!=null?'f|'+fo:nv?'+'+c:c+'|'+i;
 ouvrir((MODE==='nd'&&nv?'Ajouter une ligne':fo!=null?'Prix du fournisseur':nv?(c==='materiaux'?'Ajouter un matériau':'Ajouter de la main-d\'œuvre'):'Modifier la ligne')+'<small>'+esc(MODE==='nd'?'Nouveau devis':k0())+'</small>',h,'<div class="vla-ft"><button class="vbtn" type="button" data-vretour>‹ Retour</button><button class="vbtn go" type="button" data-vlok="'+r+'">Enregistrer</button></div>');
 ['#vl-q','#vl-p','#vl-l'].forEach(function(s){$(s).addEventListener('input',vlMaj)});$('#vl-ua').addEventListener('input',function(){$('#vl-u').value=this.value.trim();vlMaj(1)});vlMaj();
 if(fo==null){SUGEX=nv?'':l.libelle;var vs=$('#vl-s');vs.addEventListener('input',function(){vs._touche=1;majSug(c)});$('#vl-l').addEventListener('input',function(){if(!vs._touche){vs.value=nv?$('#vl-l').value:motsCle($('#vl-l').value,c);majSug(c)}});majSug(c)
  /* la base Cliky arrive du service la 1re fois : on remet la liste à jour quand elle est là */
  if(window.PCPROD&&PCPROD.cliky&&!(PCPROD.cliky()||[]).length)[900,2500].forEach(function(t){setTimeout(function(){if($('#vl-s')&&SUGC===c&&!document.querySelector('.vchg-ch'))majSug(c)},t)})}
 if(fo!=null)lirePrixBrancher(a);
 if(fo!=null)setTimeout(function(){try{$('#vl-p').focus()}catch(e){}},200);}
/* 3/12 23h15 Cyril « quand on entre un prix fournisseur, pouvoir utiliser le scan, un fichier ou une photo » :
   Cliky lit le devis du fournisseur (même lecture que le Scanner) et met le prix de la bonne ligne ; l'artisan vérifie puis Enregistrer. */
function lirePrixHTML(){if(!window.PCFICHIER||!window.PCPROD||!PCPROD.b64)return '';var ic=function(d){return svgMd(d)};
 return '<div class="vla-lu" role="group" aria-label="Lire le devis du fournisseur"><button type="button" data-vlsc="cam">'+ic('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/>')+'Scanner</button><button type="button" data-vlsc="img">'+ic('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>')+'Photo</button><button type="button" data-vlsc="pdf">'+ic('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>')+'Fichier</button></div><div class="vla-lr" id="vl-lr" hidden></div>'}
function lirePrixBrancher(a){if(!window.PCFICHIER)return;
 /* 10/12 « Scanner » = l'appareil de l'Espace qui reste ouvert (une page à chaque appui), toutes les pages lues ensemble par Cliky */
 var bs=$('[data-vlsc="cam"]');if(bs&&window.PCCAMDOC&&PCCAMDOC.ok()){PCCAMDOC.bouton(bs,function(){var F=[];PCCAMDOC.ouvrir({titre:'Devis du fournisseur',prise:function(f){F.push(f)},fin:function(){if(F.length)lirePrix(a,F[0],F.slice(1))}})});bs.setAttribute('data-vlcam','1')}[['cam','image/*',true],['img','image/*',false],['pdf','image/*,application/pdf',false]].forEach(function(x){var b=$('[data-vlsc="'+x[0]+'"]');if(b&&!b.hasAttribute('data-vlcam'))PCFICHIER(b,'vlsc-'+x[0],x[1],x[2],x[0]==='img',function(L){lirePrix(a,L[0],L.slice(1).filter(function(g){return /^image\//.test(g.type)}))})})}
/* 10/12 (Cyril : « plusieurs photos pour un document ») : plusieurs photos choisies = les pages du même devis, lues ensemble */
function lirePrix(a,f,R){var z=$('#vl-lr');if(!z||!f)return;R=(R||[]).slice(0,9);z.hidden=false;z.innerHTML='<p class="vst"><span class="vla-sp"></span>Cliky lit le devis du fournisseur… comptez une demi-minute.</p>';
 Promise.all([PCPROD.b64(f)].concat(R.map(function(g){return PCPROD.b64(g)}))).then(function(D){var b={fichier:D[0],nom:f.name||'devis'};if(D.length>1)b.pages=D.slice(1);return api('/espace/lire-document',{method:'POST',body:b})}).then(function(x){if(!$('#vl-lr'))return;
  var L=((x&&x.lignes)||[]).filter(function(l){return +l.prix_ht>0}),m=motsF(a.libelle),sc=function(l){var w=motsF((l.designation||'')+' '+(l.reference||''));return m.filter(function(v){return w.some(function(u){return u===v||(v.length>4&&u.indexOf(v)===0)||(u.length>4&&v.indexOf(u)===0)})}).length};
  if(!L.length){z.innerHTML='<p class="vst">Cliky n\'a pas trouvé de prix sur ce document. Recopiez-le dans « Prix HT ».</p>';return}
  L=L.map(function(l){return {l:l,s:sc(l)}}).sort(function(u,v){return v.s-u.s});
  var fo=(x.document&&x.document.fournisseur)||x.fournisseur||'',un=L.length===1||(L[0].s>0&&L[0].s>(L[1]?L[1].s:0));
  z._L=L.map(function(o){return o.l});
  if(un){prendrePrixLu(L[0].l,fo);return}
  z.innerHTML='<p class="vst"><b>Quelle ligne correspond à « '+esc(a.libelle)+' » ?</b>'+(fo?' ('+esc(fo)+')':'')+'</p>'+L.slice(0,8).map(function(o,i){return '<button type="button" class="vla-lch" data-vlsl="'+i+'"><span>'+esc(o.l.designation||'Ligne '+(i+1))+'</span><b>'+eur(+o.l.prix_ht)+'</b></button>'}).join('')},
  function(e){var y=$('#vl-lr');if(y)y.innerHTML='<p class="vst">'+esc(e.message||'Lecture impossible')+'. Recopiez le prix dans « Prix HT ».</p>'})}
function prendrePrixLu(l,fo){var p=$('#vl-p'),z=$('#vl-lr');if(!p)return;p.value=(+l.prix_ht).toFixed(2).replace('.',',');if(+l.quantite>0){var q=$('#vl-q');if(q&&!(nb(q.value)>0))q.value=qte(+l.quantite)}vlMaj(1);
 if(z){z.hidden=false;z.innerHTML='<p class="vst vla-ok">✓ Cliky a lu <b>'+esc(l.designation||'la ligne')+'</b>'+(fo?' chez '+esc(fo):'')+' : <b>'+eur(+l.prix_ht)+' HT</b>. Vérifiez, puis « Enregistrer ».</p>'}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vlsl]');if(!b)return;var z=$('#vl-lr'),l=z&&z._L&&z._L[+b.getAttribute('data-vlsl')];if(l)prendrePrixLu(l,'')});
(function(){var c=document.createElement('style');c.textContent='.vla-lu{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 10px}.vla-lu button{appearance:none;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:6px 4px;border-radius:16px;border:1px solid var(--pdw-line,rgba(20,24,42,.1));background:var(--surface,#fff);color:inherit;font:700 13px var(--f);cursor:pointer}.vla-lu button svg,.vla-lu button .pci,.vla-lu button i{width:18px!important;height:18px!important;flex:none}.vla-lr{margin:0 0 10px}.vla-lr .vst{padding:0}.vla-ok{color:var(--ok,#2F7D4F)}.vla-lch{appearance:none;display:flex;justify-content:space-between;gap:10px;width:100%;text-align:left;padding:10px 12px;margin-top:6px;border-radius:12px;border:1px solid var(--pdw-line,rgba(20,24,42,.1));background:var(--surface,#fff);color:inherit;font:600 13.5px var(--f);cursor:pointer}.vla-lch span{min-width:0}.vla-sp{display:inline-block;width:12px;height:12px;margin-right:6px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:vlasp .8s linear infinite;vertical-align:-1px}@keyframes vlasp{to{transform:rotate(360deg)}}:root[data-theme="dark"] .vla-lu button,:root[data-theme="dark"] .vla-lch{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}';document.head.appendChild(c)})();
function vlMaj(tape){var q=$('#vl-q'),p=$('#vl-p'),u=$('#vl-u'),ua=$('#vl-ua'),nm=$('#vl-l');if(!q||!p)return;var uv=(u&&u.value.trim())||'',std=['m²','ml','u','h','forfait'].indexOf(uv)>=0;
 if(nm){nm.style.height='auto';nm.style.height=nm.scrollHeight+'px'}
 if(ua&&tape!==1)ua.value=std?'':uv;
 $('#vl-t').textContent=eur(nb(q.value)*nb(p.value));var e=$('#vl-eq');if(e)e.textContent=(q.value||'0')+(uv?' '+uv:'')+' × '+(p.value||'0')+' €';
 var pu=$('#vl-pu');if(pu)pu.textContent=uv?'/ '+uv:'';var qu=$('#vl-qu');if(qu)qu.textContent=uv==='forfait'?'':uv;
 [q,p].forEach(function(x){x.style.width=Math.max(1,(x.value||x.placeholder||'').length)+.4+'ch'});
 var cp=$('#vl-cap'),g0=$('#vl-g');if(cp)cp.textContent=(cp.textContent.split(' · ')[0])+(g0&&g0.value?' · '+g0.value:'');var ub=$('#vl-ub');if(ub)ub.textContent=uv?'en '+uv:'unité';
 document.querySelectorAll('[data-vlau]').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-vlau')===uv)});
 if(ua)ua.classList.toggle('on',!!uv&&!std);
 var vm=$('#vl-m2');if(vm){var bb=VLB,pu1=uv===(bb&&bb.u)?1:VLPU,qq=nb(q.value);vm.hidden=!bb;if(bb){var tot=Math.round(qq*pu1*100)/100,ok=!pu1||tot>=bb.v-.01;
  vm.innerHTML='<span>À couvrir <b>'+qte(bb.v)+' '+bb.u+'</b>'+(bb.k?'<small>'+qte(bb.s)+' '+bb.u+' + '+bb.k+' % de chutes</small>':'')+'</span>'+(pu1&&uv!==bb.u?'<span class="'+(ok?'':'vla-m2k')+'">'+qte(qq)+' '+esc(qq>1&&!/^(m²|ml|m|h|kg|forfait)$|[sx]$/.test(uv)?uv+(/(eau|eu)$/.test(uv)?'x':'s'):uv)+' × '+qte(pu1)+' '+bb.u+' = <b>'+qte(tot)+' '+bb.u+'</b>'+(ok?'':'<small>Il en manque</small>')+'</span>':!pu1?'<span class="vla-m2k"><small>Surface par '+esc(uv||'unité')+' inconnue : comptez à la main</small></span>':'')}}
 var av=$('#vl-av');if(av&&VLAV&&VLAV.chg){var pl=function(n,u){return qte(n)+' '+esc(n>1&&!/^(m²|ml|m|h|kg|forfait)$|[sx]$/.test(u)?u+(/(eau|eu)$/.test(u)?'x':'s'):u)},A=VLAV,nq=nb(q.value),np=nb(p.value),bu=VLB&&VLB.u,ap=bu&&A.p1?Math.round(A.q*A.p1*100)/100:0,pp=bu?(uv===bu?1:VLPU):0,am=pp?Math.round(nq*pp*100)/100:0;
  var row=function(k,a,b2){return '<span>'+k+'</span><span>'+a+'</span><b'+(a!==b2?' class="vav-c"':'')+'>'+b2+'</b>'};
  av.innerHTML='<span></span><small>Avant</small><small>Après</small>'+row('Produit',esc(A.d),esc(($('#vl-l')||{}).value||''))+row('Quantité',pl(A.q,A.u),pl(nq,uv))+(bu?row(bu==='m²'?'Surface':'Longueur',ap?qte(ap)+' '+bu:'?',am?qte(am)+' '+bu:'?'):'')+row('Prix',eur(A.q*A.pu),eur(nq*np))}
 var g=$('#vl-g'),gb=$('#vl-gb');if(gb&&g)gb.textContent=g.value;document.querySelectorAll('[data-vlag]').forEach(function(b){b.classList.toggle('on',!!g&&b.getAttribute('data-vlag')===g.value)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vlau],[data-vlag],[data-vlachg],[data-vlaq],[data-vlauo],[data-vlago],[data-vlty],.vla-dk.vla-ro');if(!b)return;
 if(b.classList&&b.classList.contains('vla-ro')){if(!e.target.closest('button'))b.querySelector('[data-vlachg]').click();return}
 if(b.hasAttribute('data-vlty')){if(b.getAttribute('aria-pressed')!=='true')ligneV(b.getAttribute('data-vlty'));return}
 if(b.hasAttribute('data-vlauo')||b.hasAttribute('data-vlago')){var zz=document.querySelector(b.hasAttribute('data-vlauo')?'.vla-un':'.vla-gr');if(zz){zz.hidden=!zz.hidden;b.classList.toggle('on',!zz.hidden)}return}
 if(b.hasAttribute('data-vlaq')){var q=$('#vl-q');q.value=qte(Math.max(0,Math.round((nb(q.value)+(+b.getAttribute('data-vlaq')))*100)/100));vlMaj()}
 else if(b.hasAttribute('data-vlau')){$('#vl-u').value=b.getAttribute('data-vlau');vlMaj();var un=document.querySelector('.vla-un');if(un)un.hidden=true}
 else if(b.hasAttribute('data-vlag')){var g=$('#vl-g');if(g){g.value=b.getAttribute('data-vlag');vlMaj()}var gr=document.querySelector('.vla-gr');if(gr)gr.hidden=true}
 else{var z=$('#vl-s');if(z){z.closest('.vchg').classList.add('vla-ouv');z.closest('.vchg').scrollIntoView({behavior:'smooth',block:'start'});setTimeout(function(){try{z.focus({preventScroll:true});z.select()}catch(x){}},350)}}});
var SUGM2=null;function choisirSug(i){var b=SUG[i];if(!b)return;var mm=/([\d]+(?:[.,]\d+)?)\s*m²/.exec(b.t||'')||/([\d]+(?:[.,]\d+)?)\s*m²/.exec(b.d||'');SUGM2=mm?parseFloat(mm[1].replace(',','.')):0;$('#vl-l').value=b.d;$('#vl-u').value=b.u||'u';if(b.p)$('#vl-p').value=String(b.p).replace('.',',');
 /* la quantité suit les m² (ou ml) à couvrir : nouveau produit = nouvelle surface par rouleau, plaque, barre… */
 var qa=false;if(VLB){var u1=(b.u||'')===VLB.u?1:parU((b.t||'')+' '+b.d,VLB.u)||(VLB.u==='m²'?SUGM2:0);VLPU=u1;if(u1>0){$('#vl-q').value=qte(u1===1?VLB.v:Math.ceil(VLB.v/u1-1e-9));qa=true}}
 if(VLAV)VLAV.chg=true;var z=$('#vl-sug');if(z)z.innerHTML='<div class="vlav" id="vl-av"></div><small class="vsug-t vsug-ok">✓ '+(b.src==='cliky'?'Repris de la base Cliky':b.src==='ici'?'Repris de ce pré-devis':'Repris de vos produits')+(qa?' · quantité recalculée pour '+qte(VLB.v)+' '+VLB.u:' · vérifiez la quantité')+' · vérifiez le prix</small><button type="button" class="vbtn sm vsug-new" data-vsugre>Choisir un autre produit</button>';var cg=z.closest('.vchg');if(cg)cg.classList.add('vchg-ch');vlMaj()}
function k0(){return COUR&&COUR.contact?COUR.contact.nom:''}
function nb(s){var n=parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:0}
function ligneVok(ref){var lib=$('#vl-l').value.trim(),q=nb($('#vl-q').value),pu=nb($('#vl-p').value);
 if(!lib){toastV('Il manque la description','Une ligne suffit.');return $('#vl-l').focus()}
 if(!(q>0)||!(pu>0)){toastV('Il manque la quantité ou le prix','Hors taxes, en euros.');return}
 var l={libelle:lib,quantite:q,unite:$('#vl-u').value.trim(),pu:pu,total:Math.round(q*pu*100)/100},vg=$('#vl-g');
 var av0=/^[f+]/.test(ref)?null:T()[ref.split('|')[0]][+ref.split('|')[1]];
 if(vg&&vg.value)l.groupe=vg.value;else if(av0&&av0.groupe)l.groupe=av0.groupe;
 /* 3/12 Cyril « c'est moi qui l'ai ajoutée » : une ligne ajoutée à la main sans travail choisi va dans le travail de ses mots (Pose fenêtre → Fenêtres) */
 if((!l.groupe||l.groupe===AUTRE_G)&&!av0){var gm=grpMot(lib);if(gm)l.groupe=gm}
 /* m² : produit choisi dans la base Cliky (rouleau de x m²), sinon même produit qu'avant à la même surface par unité */
 if(VLB)l.besoin=VLB;
 var pm=VLB&&VLB.u==='m²'&&VLPU>0&&l.unite!=='m²'?VLPU:SUGM2!=null?SUGM2:(av0&&av0.m2&&av0.quantite&&av0.libelle===lib&&av0.unite===l.unite?av0.m2/av0.quantite:0);if(pm>0)l.m2=Math.round(q*pm*100)/100;
 if(/^f\|/.test(ref)){var fo=+ref.slice(2);l.four=fo;if(!l.groupe){var g0=grpAtt(fo);if(g0)l.groupe=g0}ED.four[fo]=1;ED.materiaux.push(l)}
 else if(ref.charAt(0)==='+')T()[ref.slice(1)==='materiaux'?'materiaux':'main_oeuvre'].push(l);
 else{var c=ref.split('|')[0],i=+ref.split('|')[1],av=T()[c][i];if(av&&av.four!=null)l.four=av.four;T()[c][i]=l}
 var U=usage(),kk=lib.toLowerCase();U[kk]=(U[kk]||0)+1;lsS('pc-base-usage',U);
 if(NOUVP)try{var np={d:lib,u:l.unite||'u',p:pu,t:'Ajouté par vous',k:c==='materiaux'?'produit':'prestation'};if(c==='materiaux')np.ach=pu;if(window.PCPROD&&window.PCPROD.ajouter)window.PCPROD.ajouter(np);else if(window.PCX&&window.PCX.ajoutBase)window.PCX.ajoutBase(np)}catch(e){}
 if(MODE!=='nd')garderEd();var m=MODE==='nd'?0:manque().length;retour();
 toastV(/^f\|/.test(ref)?(m?'Prix reçu, il en manque '+m:'Tous les prix du fournisseur sont là'):ref.charAt(0)==='+'?'Ligne ajoutée':'Ligne modifiée',/^f\|/.test(ref)&&!m?'Vous pouvez valider le pré-devis.':lib+(NOUVP?' · rangé dans vos produits':''));
 /* « Je retiens ? » (suivi.js) : un prix changé à la main peut devenir le prix de la base */
 if(av&&MODE!=='nd')try{document.dispatchEvent(new CustomEvent('pcv-ligne',{detail:{avant:av,apres:l,cle:c}}))}catch(e){}}
function ligneVsup(b){if(!b.classList.contains('arme')){b.classList.add('arme');b.textContent='Oui, l\'enlever';return}
 var r=b.getAttribute('data-vlsup').split('|'),x=T()[r[0]].splice(+r[1],1)[0];if(x&&x.four!=null)delete ED.four[x.four];if(MODE!=='nd')garderEd();retour();toastV('Ligne enlevée',x&&x.libelle)}
/* ---------- créer un devis directement (sans pré-devis) : le client, les lignes au prix de vente, un gros bouton en deux appuis ---------- */
function clientsListe(){var L=(LISTE&&LISTE.demandes)||[],vu={};var R=L.filter(function(d){if(!d.contact||vu[d.contact])return false;vu[d.contact]=1;return true}).map(function(d){return {id:d.contact,n:d.client,t:d.resume||d.titre||''}});
 /* + les clients créés dans l'Espace ou venus de VosFactures (Cyril 17/11 : tout doit être raccordé) */
 try{var X=window.PCX,V=X&&X.cf&&X.cf.vrais?X.cf.vrais():[];V.forEach(function(c){if(c.contact&&!vu[c.contact]){vu[c.contact]=1;R.push({id:c.contact,n:c.nom||'Client',t:c.demande||''})}})}catch(e){}
 return R.sort(function(a,b){return String(a.n).localeCompare(String(b.n),'fr')})}
/* Nouveau devis simple (devis-simple.js, Cyril 26/11) : client → toute la base par fournisseur → « Combien ? » → créer */
function nouveauDevis(k,t){if(window.PCDS&&PCDS.ouvrir){fermer();return PCDS.ouvrir(k,t)}MODE='nd';ND={contact:typeof k==='string'?k:'',titre:typeof t==='string'?t.slice(0,120):'',materiaux:[],main_oeuvre:[],arme:0};var C=clientsListe();if(!ND.contact&&C.length===1)ND.contact=C[0].id;rendreND()}
function rendreND(){MODE='nd';var C=clientsListe(),t=ND.main_oeuvre.reduce(function(a,l){return a+(+l.total||0)},0);
 var h='<div class="card vform"><label>Pour quel client<select id="vnd-c"><option value="">Choisissez…</option>'+C.map(function(c){return '<option value="'+esc(c.id)+'"'+(c.id===ND.contact?' selected':'')+'>'+esc(c.n)+'</option>'}).join('')+'</select></label>'+
  '<p class="vst" style="padding:0">Le client n\'est pas dans la liste ? Ajoutez-le d\'abord dans Clients.</p>'+
  '<label>Les travaux, en une ligne<input id="vnd-t" autocomplete="off" value="'+esc(ND.titre)+'" placeholder="Ex. : cloison du bureau"></label></div>'+
  '<div class="card vsec vtotc"><div class="vtot1"><span>Total HT</span><b>'+eur(Math.round(t*100)/100)+'</b></div><p class="vst" style="padding:4px 0 0">La TVA s\'ajoute dans le devis, à votre taux habituel.</p></div>'+
  '<div class="card vsec vpart"><div class="vpart-h"><h3>Les lignes</h3><small>prix de vente HT · touchez « Modifier » pour changer une ligne</small></div>'+(ND.main_oeuvre.length?ND.main_oeuvre.map(function(l,i){return '<div class="vli vedit"><span>'+esc(l.libelle)+'</span><span class="x">'+eur(l.total)+'</span><small>'+qte(l.quantite)+' '+esc(l.unite)+' × '+eur(l.pu,4)+'</small><button type="button" class="vmod" data-vlg="main_oeuvre|'+i+'">Modifier</button></div>'}).join(''):'<p class="vst">Pas encore de ligne : ajoutez la première, votre base vous propose vos produits.</p>')+
  '<button class="vbtn vadd" type="button" data-vlg="+main_oeuvre">＋ Ajouter une ligne</button></div>'+
  '<p class="vst" style="font-size:12.5px">Le devis est créé dans vos documents. Il ne part pas chez le client tant que vous ne l\'envoyez pas.</p>';
 ouvrir('Nouveau devis<small>Fait par vous, sans pré-devis</small>',h,'<button class="vbtn" type="button" '+(ND.arme?'data-vnd>Annuler':'data-vfermer>Fermer')+'</button><button class="vbtn go'+(ND.arme?' varm':'')+'" type="button" data-vndok>'+(ND.arme?'Oui, créer le devis':'Créer le devis')+'</button>');
 var sc=$('#vnd-c'),ti=$('#vnd-t');sc.addEventListener('change',function(){ND.contact=sc.value});ti.addEventListener('input',function(){ND.titre=ti.value})}
function ndOk(b){if(!ND)return;if(!ND.contact){toastV('Pour qui ?','Choisissez le client.');return}
 if(!ND.main_oeuvre.length){toastV('Il manque les lignes','Ajoutez au moins une ligne.');return}
 if(!ND.arme){ND.arme=1;rendreND();return}
 b.disabled=true;b.textContent='En cours…';var c2=ND.contact,nom=(clientsListe().filter(function(x){return x.id===c2})[0]||{}).n||'';
 api('/espace/devis',{method:'POST',body:{contact:c2,main:true,titre:ND.titre,lignes:{materiaux:[],main_oeuvre:ND.main_oeuvre.map(function(l){return {libelle:l.libelle,quantite:l.quantite,unite:l.unite,total:l.total}})}}}).then(function(x){
  ND=null;MODE='pre';fermer();toastV('Devis'+(x.devis&&x.devis.numero?' n° '+x.devis.numero:'')+' créé',nom+' · il vous attend dans ses documents, envoyez-le quand vous voulez.');DSEG='env';charger();chargerFa()},
  function(err){ND.arme=0;rendreND();toastV('Pas fait',err.message)})}
/* L'étape suit les validations : on range la demande dans l'étape qui porte le bon nom, si elle existe */
var AVANCE={creer:/devis.*(cr[ée]|pr[eê]t|à envoyer)/i,envoyer:/devis.*envoy/i,accepted:/(accept|gagn|sign)/i,rejected:/(refus|perdu)/i,paid:/(pay|termin)/i,acompte:/chantier/i};
function avancer(a){var d=COUR,o=d&&d.opportunites[0],re=AVANCE[a];if(!o||!re)return;var e=(d.etapes||ETAPES).filter(function(x){return re.test(x.nom)})[0];if(!e||e.id===o.etape_id)return;
 api('/espace/etape',{method:'POST',body:{opportunite:o.opportunite,etape:e.id}}).then(function(){o.etape=e.nom;o.etape_id=e.id;charger()},function(){})}
function etapes(){var d=COUR,o=d&&d.opportunites[0];if(!o)return;var L=d.etapes||ETAPES,i=L.findIndex(function(e){return e.id===o.etape_id});
 var h='<div class="card"><p style="margin:0 0 10px">La demande de <b>'+esc(d.contact.nom)+'</b> est à l\'étape <b>'+esc(o.etape||'—')+'</b>. Choisissez où la ranger :</p><div class="vl">'+
  L.map(function(e,j){var tag=e.id===o.etape_id?'actuelle':j===i+1?'suivante':'';return '<button class="vcard'+(j===i+1?' vav':'')+'" type="button" data-vset="'+esc(e.id)+'"'+(e.id===o.etape_id?' disabled':'')+'><div class="r"><b>'+esc(e.nom)+'</b><span class="vp'+(j===i+1?' t':'')+'"'+(tag?'':' hidden')+'>'+tag+'</span></div>'+(/envoy/i.test(e.nom)?'<small>'+icv('alerte')+'Les relances automatiques au client partent de cette étape (e-mail après 3 jours).</small>':'')+'</button>'}).join('')+
  '</div></div><p class="vst">Le changement se voit tout de suite dans GHL et une ligne est ajoutée à la fiche du client. Vous pourrez revenir en arrière.</p>';
 ouvrir('Changer d\'étape<small>'+esc(d.contact.nom)+'</small>',h,'<button class="vbtn" type="button" data-vretour>‹ Retour</button>');}
function changer(id){var d=COUR,o=d&&d.opportunites[0],e=(d.etapes||ETAPES).filter(function(x){return x.id===id})[0];if(!o||!e)return;
 var b=document.querySelector('[data-vset="'+id+'"]');var bp=b&&b.querySelector('.vp');if(b){b.disabled=true;bp.hidden=false;bp.textContent='en cours…'}
 api('/espace/etape',{method:'POST',body:{opportunite:o.opportunite,etape:id}}).then(function(){o.etape=e.nom;o.etape_id=e.id;afficher(d);charger();toastV('Rangée dans « '+e.nom+' »',d.contact.nom)},function(err){if(b){b.disabled=false;bp.textContent='erreur'}toastV('Étape non changée',err.message)})}
function toastV(t,s){var tt=$('#tt'),ts=$('#ts'),to=$('#toast');if(!to)return;tt.textContent=t;ts.textContent=s||'';to.classList.add('on');clearTimeout(toastV.t);toastV.t=setTimeout(function(){to.classList.remove('on')},3400)}

/* ---------- devis et factures (VosFactures en coulisses, routes /espace/documents… du service) ---------- */
// Un seul gros bouton : l'étape suivante. Rien ne part chez le client sans une confirmation de l'artisan.
function pctDef(){var v=lsG('pc-acompte');return v!=null&&v>=0&&v<100?v:30}
var TYP={devis:'Devis',facture:'Facture',acompte:'Facture d\'acompte',solde:'Facture finale',avoir:'Avoir'},DOCS=null,DOCC=null,ARME='',ERRDOC='';
function pillDoc(d){var c=d.statut==='paid'||d.statut==='accepted'?'t':d.statut==='rejected'||d.statut==='issued'?'w':'';return '<span class="vp '+c+'">'+esc(d.statut_libelle||d.statut)+'</span>'}
function jourDoc(s){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(s||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''}
/* Devis pas encore accepté : « Modifier » rouvre le devis DÉTAILLÉ (gardé dans l'Espace) ; le devis du client suit (Cyril 26/11). */
function ligneDoc(d){var md=d.type==='devis'&&(d.statut==='issued'||d.statut==='sent')&&window.PCDS&&PCDS.modifier;return '<div class="vli"><span>'+esc(TYP[d.type]||d.type)+' n° '+esc(d.numero)+'</span><span class="x">'+eur(d.ht)+' HT</span><small>'+esc(jourDoc(d.date))+' · '+pillDoc(d)+' · <a href="#" style="color:inherit;font-weight:800" data-vdoc="pdf" data-id="'+d.id+'">'+icv('doc')+'Voir le PDF</a>'+(md?' · <a href="#" style="color:inherit;font-weight:800" data-vdoc="mdet" data-id="'+d.id+'" data-num="'+esc(d.numero)+'">'+icv('crayon')+'Modifier</a>':'')+'</small></div>'}
/* 10/12 : un avenant (travaux en plus, chantiers.js) n'est pas le devis du dossier : il ne guide ni la suite, ni la facture finale */
function estAv(d){return !!(d&&window.PCCH&&PCCH.estAvenant&&PCCH.estAvenant(d.id))}
function suite(L,pre){var dv=L.filter(function(d){return d.type==='devis'&&d.statut!=='rejected'&&!estAv(d)})[0],F=L.filter(function(d){return d.type!=='devis'&&d.type!=='avoir'});
 var aEnv=F.filter(function(d){return d.statut==='issued'})[0],aPay=F.filter(function(d){return d.statut==='sent'||d.statut==='partial'})[0],solde=F.filter(function(d){return d.type==='solde'||d.type==='facture'})[0],ac=F.filter(function(d){return d.type==='acompte'})[0];
 if(!dv)return pre?{t:'Valider le pré-devis et créer le devis',a:'creer',s:'Le devis est créé dans vos documents. Il ne part pas chez le client tant que vous ne l\'envoyez pas.'}:null;
 if(dv.statut==='issued')return {t:'Envoyer le devis n° '+dv.numero+' au client',a:'envoyer',id:dv.id,s:'Vérifiez le PDF avant : le client le reçoit par e-mail.'};
 if(dv.statut==='sent')return {t:'Le client a accepté le devis',a:'accepted',id:dv.id,b:{t:'Refusé',a:'rejected',id:dv.id}};
 if(aEnv)return {t:'Envoyer la '+(TYP[aEnv.type]||'facture').toLowerCase()+' n° '+aEnv.numero,a:'envoyer',id:aEnv.id,s:'Vérifiez le PDF avant : le client la reçoit par e-mail.'};
 if(dv.statut==='accepted'&&!solde)return ac?{t:'Fin de chantier : créer la facture finale',a:'finale',id:dv.id,s:'L\'acompte déjà facturé est déduit tout seul.'}:{t:'Créer la facture d\'acompte',a:'acompte',id:dv.id,b:{t:'Pas d\'acompte : facture finale',a:'finale',id:dv.id}};
 if(aPay)return {t:'Facture n° '+aPay.numero+' payée',a:'paid',id:aPay.id};
 return null}
// Miniature de la 1re page du vrai PDF (pdf.js chargé à la demande) : le devis saute aux yeux, un appui l'ouvre en grand.
var PDFJS='/lib/pdfjs-3.11.174/',MINI={},pdfjsP=null;
function chargerPdfjs(){if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);if(pdfjsP)return pdfjsP;
 pdfjsP=new Promise(function(ok,ko){var s=document.createElement('script');s.crossOrigin='anonymous';s.src=PDFJS+'pdf.min.js';s.onload=function(){if(!window.pdfjsLib)return ko(new Error('pdf.js'));window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';ok(window.pdfjsLib)};s.onerror=function(){pdfjsP=null;ko(new Error('pdf.js'))};document.head.appendChild(s)});return pdfjsP}
function miniature(id){if(MINI[id])return MINI[id];var j=lsG(KJ);
 MINI[id]=fetch(SERVICE+'/espace/document/pdf?id='+encodeURIComponent(id),{headers:j?{Authorization:'Bearer '+j}:{}}).then(function(r){if(!r.ok)throw new Error(r.status);return r.arrayBuffer()})
  .then(function(buf){return chargerPdfjs().then(function(L){return L.getDocument({data:buf}).promise})}).then(function(doc){return doc.getPage(1)})
  .then(function(pg){var v=pg.getViewport({scale:1}),k=Math.min(3,(window.devicePixelRatio||1))*320/v.width,vv=pg.getViewport({scale:k}),c=document.createElement('canvas');c.width=vv.width;c.height=vv.height;
   return pg.render({canvasContext:c.getContext('2d'),viewport:vv}).promise.then(function(){return c.toDataURL('image/jpeg',.82)})})
  .catch(function(e){delete MINI[id];throw e});return MINI[id]}
function poserMinis(){$$('#vdocs [data-vmini]').forEach(function(b){var id=b.getAttribute('data-id');miniature(id).then(function(u){var i=b.querySelector('img');if(i){i.src=u;b.classList.add('pret')}},function(){b.classList.add('rate')})})}
function blocMinis(L){L=L.slice(0,4);if(!L.length)return '';return '<div class="vminis">'+L.map(function(d){return '<button type="button" class="vmini" data-vmini data-vdoc="pdf" data-id="'+d.id+'"><span class="vmp"><img alt=""><i>Aperçu…</i></span><b>'+esc(TYP[d.type]||d.type)+' n° '+esc(d.numero)+'</b><small>'+eur(d.ht)+' HT · toucher pour ouvrir</small></button>'}).join('')+'</div>'}
/* Pré-devis plus récent que le devis (demande reprise et recalculée, Cyril 1/12) : devis pas encore envoyé = mis à jour, sinon nouveau devis. */
function dvAMaj(p){if(!DOCS||!p||!p.lue||!COUR)return null;var L=DOCS.filter(function(d){return d.type==='devis'&&d.statut!=='rejected'&&!estAv(d)}).sort(function(a,b){return (+b.id||0)-(+a.id||0)}),dv=L[0];if(!dv||dv.statut==='accepted'||dv.statut==='paid')return null;
 var pd=COUR.devis_pd,le=Date.parse(p.le||'')||0;
 if(pd&&String(pd.id)===String(dv.id))return le>(Date.parse(pd.le||'')||0)?dv:null;
 return lsG('pc-pdmaj-'+COUR.contact.id)||(dv.date&&le>Date.parse(dv.date+'T23:59:59'))?dv:null}
function rendreDocs(){var z=$('#vdocs');if(!z||!DOCS)return;var p=COUR&&COUR.pre_devis[0],am=dvAMaj(p),n=am?{t:am.statut==='issued'?'Mettre à jour le devis n° '+am.numero:'Faire un nouveau devis',a:am.statut==='issued'?'majdv':'nouvdv',id:am.id,s:am.statut==='issued'?'Le pré-devis a changé depuis le devis n° '+am.numero+'. Il n\'est pas encore envoyé : il prend les nouvelles lignes.':'Le pré-devis a changé, et le devis n° '+am.numero+' est déjà envoyé : un nouveau devis est créé, l\'ancien reste dans les documents.'}:suite(DOCS,p&&p.lue),h='<h3>Devis et factures</h3>';
 if(n&&(n.a==='majdv'||n.a==='nouvdv')&&manque(p).length)n={t:'',a:'creer'};
 /* 10/12 Cyril : les travaux en plus notés dans l'Avancement du chantier vont sur la facture finale */
 var SPf=window.PCCH&&PCCH.supPour?PCCH.supPour(DOCC):[];if(n&&n.a==='finale'&&SPf.length){var spT=SPf.reduce(function(a2,x){return a2+(+x.q||0)*(+x.p||0)},0);n.s=(n.s?n.s+' ':'')+(SPf.length>1?'Les '+SPf.length+' travaux en plus':'Le travail en plus')+' du chantier ('+eur(Math.round(spT*100)/100)+' HT) '+(SPf.length>1?'sont ajoutés':'est ajouté')+' à la facture.'}
 if(!am&&DOCS.some(function(d){return d.type==='devis'&&d.statut!=='rejected'&&!estAv(d)})){$$('#vov-b [data-vlg],#vov-b .vrc,#vov-b .vtrv-sup').forEach(function(b){if(b.classList.contains('vtrv-l')){b.removeAttribute('data-vlg');b.disabled=true;b.classList.add('fige')}else b.remove()});$$('#vov-b .vedit').forEach(function(b){b.classList.add('fige')});$$('#vov-b .vpart-h small').forEach(function(x){x.textContent='Le devis est créé : ces lignes ne se changent plus ici.'});var rt=$('#vov-b .vp.t');if(rt)rt.textContent='devis créé'}
 if(!n){var f0=$('#vov-f');if(f0)f0.innerHTML='<button class="vbtn" type="button" data-vfermer>Fermer</button>'}
 var M=n&&n.a==='creer'?manque(p):[];
 if(M.length){var fz=$('#vov-f');if(fz){fz.innerHTML='<button class="vbtn" type="button" data-vfermer>Fermer</button><button class="vbtn go" type="button" data-vlg="f|'+M[0][1]+'">Saisir '+(M.length>1?'les '+M.length+' prix fournisseur':'le prix fournisseur')+'</button>';fz.hidden=false}
  h+='<div class="vdoc-n"><b>Prochaine étape : '+(M.length>1?'les '+M.length+' prix fournisseur':'le prix fournisseur')+'</b><small>Dès qu\'ils sont tapés, vous pouvez valider : le devis se crée tout seul.</small><button type="button" class="vbtn go" data-vlg="f|'+M[0][1]+'">Saisir '+(M.length>1?'les prix':'le prix')+'</button></div>';n=null}
 if(n){var arm=ARME===n.a+(n.id||'');
  var C={majdv:['Mettre à jour le devis','Oui, le mettre à jour'],nouvdv:['Faire un nouveau devis','Oui, nouveau devis'],creer:['Valider le pré-devis','Oui, créer le devis'],envoyer:['Envoyer au client','Oui, envoyer'],accepted:['Le client a accepté','Oui, accepté'],acompte:['Créer l\'acompte','Créer l\'acompte'],finale:['Créer la facture finale','Oui, la créer'],paid:['Marquer payée','Oui, payée']}[n.a]||[n.t,'Oui, '+n.t.charAt(0).toLowerCase()+n.t.slice(1)];
  var f=$('#vov-f');if(f){f.innerHTML='<button class="vbtn" type="button" '+(arm?'data-vdoc="annuler">Annuler':'data-vfermer>Fermer')+'</button><button class="vbtn go'+(arm?' varm':'')+'" type="button" data-vdoc="'+n.a+'" data-id="'+(n.id||'')+'">'+esc(arm?C[1]:C[0])+'</button>';f.hidden=false}
  if(ERRDOC)h+='<p class="vst" style="padding:8px 10px;margin:0 0 8px;border-radius:10px;background:var(--warn-bg);color:var(--warn)"><b>Pas fait :</b> '+esc(ERRDOC)+'</p>';
  if(n.a==='creer'||n.a==='majdv'||n.a==='nouvdv')h+=blocAj(p);
  if(!arm&&n.a!=='creer')h+='<p style="margin:0 0 6px;font-weight:700">'+esc(n.t)+'</p>';
  if(arm)h+='<p class="vst" style="padding:0 0 6px"><b>Touchez encore le bouton du bas pour confirmer'+(n.a==='envoyer'?' l\'envoi au client':'')+'.</b></p>';
  else if(n.s)h+='<p class="vst" style="padding:0 0 6px">'+esc(n.s)+'</p>';
  if(n.b)h+='<button class="vbtn sm" type="button" style="margin-bottom:8px" data-vdoc="'+n.b.a+'" data-id="'+n.b.id+'">'+esc(n.b.t)+'</button>';
  var champ='<div class="vli" style="align-items:center"><span>Acompte demandé<small style="display:block">0 = pas d\'acompte</small></span><span class="x"><input id="vpct" type="number" inputmode="decimal" min="0" max="99" value="'+pctDef()+'" style="width:70px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)"> %</span></div>';
  if(arm&&n.a==='accepted')h+=champ+'<p class="vst" style="padding:0 0 6px">La facture d\'acompte se crée toute seule. Elle ne part pas sans vous.</p>';
  if(ARME==='acompte'+n.id)h+=champ+'<button class="vbtn go sm" type="button" data-vdoc="acompte-ok" data-id="'+n.id+'">Créer l\'acompte</button>';
 }
 h+=blocMinis(DOCS);
 h+=DOCS.length?DOCS.map(ligneDoc).join(''):'<p class="vst" style="padding:0">Aucun devis ni facture pour ce client.</p>';
 z.innerHTML=h;poserMinis();
 var ax=$('#vajx');if(ax)ax.onchange=function(){var v=parseFloat(String(ax.value||'0').replace(',','.').replace('−','-'));if(!isFinite(v))v=0;if(v<-50||v>50){toastV('Entre −50 % et +50 %','');return}garderAj(Math.round(v*10)/10);rendreDocs()}}
/* Prix pour ce client (BRS, 16/11) : un client fidèle n'a pas le prix d'un client « lambda ». Choisi à la fin, sur tout le devis ; gardé pour ce client. */
function cleAj(){return 'pc-aj-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function garderAj(v){lsS(cleAj(),v);var c=COUR&&COUR.contact&&COUR.contact.id;if(c)api('/espace/prix-client',{method:'POST',body:{contact:c,ajustement:v}}).catch(function(){toastV('Pas enregistré','Vérifiez la connexion.')})}
function ajC(){var v=+lsG(cleAj());return isFinite(v)?v:0}
/* 4/12 Cyril « où changer la TVA du pré-devis ? » : le taux se choisit client par client dans « Prix pour ce client ».
   Sans choix : « Ma TVA » des Réglages (je ne facture pas la TVA = sans TVA), sinon 10 % comme avant. */
function cleTva(){return 'pc-tva-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
/* 4/12 Cyril « régler dans l'Espace la TVA pour tel et tel travaux… pour ne plus y toucher » : Réglages > Ma TVA donne un taux par famille
   de travaux (pc-tva-taux), pré-rempli selon les règles habituelles (impots.gouv.fr / service-public : 5,5 % rénovation énergétique,
   10 % autres travaux dans un logement de plus de 2 ans, 20 % sinon). Auto-entrepreneur (pc-form-tva = non) : sans TVA.
   « Prix pour ce client » garde une exception pour un client (pc-tva-<contact>) : 10, 20, 5,5 % ou sans TVA ; « Mes taux » = Réglages. */
var TVA_FAM=[['iso','Isolation',5.5,/isolation|trappe|doublage/i],['plat','Cloisons, plafonds, joints',10,/cloison|plafond|caisson|habillage|joint|bande/i],['men','Fenêtres et portes',10,/fen[êe]tre|porte|verri/i],['sol','Sols et plinthes',10,/\bsols?\b|plinthe|parquet|carrel/i],['elec','Électricité, plomberie',10,/[ée]lectri|plomb|[ée]quip|clim/i],['aut','Autres travaux',10,/./]];
window.PCTVA_FAM=TVA_FAM;
(function(){var c=document.createElement('style');c.textContent='.vtva-g{margin:4px 0 10px;border:1px solid var(--pdw-line,rgba(20,24,42,.1));border-radius:14px;overflow:hidden}.vtva-gl{appearance:none;display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;background:none;border:0;border-bottom:1px solid var(--pdw-line,rgba(20,24,42,.08));color:inherit;font:600 13.5px var(--f);text-align:left;cursor:pointer}.vtva-gl span{min-width:0}.vtva-gl small{display:block;font-size:11.5px;color:var(--n1-laiton,#A8823F);font-weight:700}.vtva-gl b{flex:none;min-width:58px;text-align:center;padding:6px 10px;border-radius:999px;border:1px solid var(--line,rgba(20,24,42,.15));font:700 12.5px var(--f)}.vtva-gl b.on{background:var(--n1-nuit,#262628);color:#fff;border-color:transparent}.vtva-gn{margin:0;padding:8px 12px;font-size:12px;color:var(--muted)}:root[data-theme="dark"] .vtva-gl b.on{background:#E9E4D8;color:#262628}';document.head.appendChild(c)})();
var VTV=null;
function tvaO(){var v=lsG(cleTva());return v!=null&&v!=='m'&&isFinite(+v)&&[0,5.5,10,20].indexOf(+v)>=0?+v:null}
/* 4/12 Cyril « sur le total et sur chaque travail » : un taux peut aussi être changé travail par travail pour ce client (pc-tvag-<contact>) */
function cleTvaG(){return 'pc-tvag-'+(COUR&&COUR.contact&&COUR.contact.id||'')}
function tvaGO(g){var o=lsG(cleTvaG())||{},v=o[g];return v!=null&&[0,5.5,10,20].indexOf(+v)>=0?+v:null}
function tauxG(g){var og=tvaGO(g);if(og!=null)return og;var o=tvaO();if(o!=null)return o;if(lsG('pc-form-tva')==='non')return 0;var T=lsG('pc-tva-taux')||{};for(var i=0;i<TVA_FAM.length;i++){var f=TVA_FAM[i];if(f[3].test(g||''))return T[f[0]]!=null&&isFinite(+T[f[0]])?+T[f[0]]:f[2]}return 10}
function frT(t){return String(t).replace('.',',')}
/* B = [[travail, montant HT]] → une ligne de TVA par taux */
function tvaCalc(B){var M={},L=[],BB=[];B.forEach(function(b){if(!(b[1]>0))return;var t=tauxG(b[0]);BB.push({g:b[0],t:t,base:b[1],perso:tvaGO(b[0])!=null});if(!M[t]){M[t]={t:t,base:0};L.push(M[t])}M[t].base+=b[1]});L.sort(function(a,b){return a.t-b.t});
 var tv=0;L.forEach(function(x){x.base=Math.round(x.base*100)/100;x.tva=Math.round(x.base*x.t)/100;tv+=x.tva});var ts=L.filter(function(x){return x.t>0});
 VTV={B:BB,L:L,tva:Math.round(tv*100)/100,sans:!ts.length,txt:ts.length?'TVA '+ts.map(function(x){return frT(x.t)+' %'}).join(' et '):'Sans TVA'};return VTV}
function tvaNom(t){return t?'TVA '+frT(t)+' %':'Sans TVA'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vtvag]');if(!b||!VTV)return;var g=b.getAttribute('data-vtvag'),x=(VTV.B||[]).filter(function(y){return y.g===g})[0],C=[5.5,10,20,0],n=C[(C.indexOf(x?x.t:10)+1)%C.length],o=lsG(cleTvaG())||{};o[g]=n;lsS(cleTvaG(),o);refaireResume(ajC());toastV(g,tvaNom(n))});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vtvar]');if(!b)return;var v=b.getAttribute('data-vtvar');lsS(cleTva(),v==='m'?null:+v);lsS(cleTvaG(),{});refaireResume(ajC());toastV('TVA pour ce client',v==='m'?'Mes taux (Réglages)':tvaNom(+v))});
function blocAj(p){var a=ajC(),t=p&&p.lue?(ED&&ED.touche?totauxEd(p).total_ht:(p.totaux||{}).total_ht):null,f=function(v){return (v>0?'+':v<0?'−':'')+String(Math.abs(v)).replace('.',',')+' %'};
 return '<div style="margin:0 0 10px"><p style="margin:0 0 6px;font-weight:700">Prix pour ce client</p><div style="display:flex;flex-wrap:wrap;gap:6px">'+
  [-15,-10,-5,0,5,10].map(function(v){return '<button type="button" class="vbtn sm'+(v===a?' go':'')+'" style="flex:1 1 56px;min-width:56px" data-vdoc="aj" data-id="'+v+'">'+(v?f(v):'Normal')+'</button>'}).join('')+'</div>'+
  '<div class="vli" style="align-items:center;margin-top:6px"><span>Autre pourcentage<small style="display:block">− pour une remise, + pour un supplément</small></span><span class="x"><input id="vajx" type="text" inputmode="decimal" value="'+([-15,-10,-5,0,5,10].indexOf(a)<0?String(a).replace('.',','):'')+'" placeholder="0" style="width:70px;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)"> %</span></div>'+
  (t!=null?'<p class="vst" style="padding:4px 0 0">Total du devis : <b>'+eur(Math.round(t*(1+a/100)*100)/100)+' HT</b>'+(a?' (au lieu de '+eur(t)+')':'')+'</p>':'')+'</div>'}
function chargerDocs(c){DOCC=c;DOCS=null;ARME='';ERRDOC='';var z=$('#vdocs');
 api('/espace/documents?c='+encodeURIComponent(c)).then(function(x){if(DOCC!==c)return;DOCS=x.documents||[];if(typeof x.prix_client==='number')lsS(cleAj(),x.prix_client);rendreDocs()},function(err){if(z)z.innerHTML='<h3>Devis et factures</h3><p class="vst" style="padding:0">'+esc(err.message)+'</p>'})}
function pdfDoc(id){var w=null;try{w=window.open('','_blank')}catch(e){}var j=lsG(KJ);
 fetch(SERVICE+'/espace/document/pdf?id='+encodeURIComponent(id),{headers:j?{Authorization:'Bearer '+j}:{}}).then(function(r){if(!r.ok)throw new Error('PDF indisponible ('+r.status+')');return r.blob()})
  .then(function(b){var u=URL.createObjectURL(b);if(w)w.location=u;else location.href=u},function(err){if(w)w.close();toastV('PDF non ouvert',err.message)})}
function actionDoc(a,id){var c=DOCC,k=COUR&&COUR.contact;
 /* 2/12 : le PDF s'ouvre aussi depuis les pages Devis et Factures (aucune demande ouverte) */
 if(a==='pdf')return pdfDoc(id);if(!c)return;
 if(a==='annuler'){ARME='';return rendreDocs()}
 if(a==='pdf')return pdfDoc(id);
 if(a==='mdet'){var nu=(DOCS||[]).filter(function(d){return d.id==id})[0];if(window.PCDS&&PCDS.modifier)PCDS.modifier(id,nu&&nu.numero,c);return}
 if(a==='aj'){garderAj(+id);if(ARME==='creer')ARME='';return rendreDocs()}
 if(a==='acompte'){ARME='acompte'+id;rendreDocs();var i=$('#vpct');if(i)i.focus();return}
 if((a==='envoyer'||a==='creer'||a==='majdv'||a==='nouvdv'||a==='accepted'||a==='rejected'||a==='paid'||a==='finale')&&ARME!==a+(id||'')){ARME=a+(id||'');return rendreDocs()}
 var p;
 var lg=ED&&ED.touche?{materiaux:ED.materiaux,main_oeuvre:ED.main_oeuvre}:undefined;
 var pd=COUR&&COUR.pre_devis[0];
 if(a==='creer'&&manque(pd).length){toastV('Pas encore','Il manque le prix du fournisseur.');return rendreDocs()}
 if((a==='majdv'||a==='nouvdv')&&manque(pd).length){toastV('Pas encore','Il manque le prix du fournisseur.');return rendreDocs()}
 if(a==='creer')p=api('/espace/devis',{method:'POST',body:{contact:c,lignes:lg,forcer:!!(pd&&pd.attente&&pd.attente.length),ajustement:ajC()||undefined,marge:mgO()==null?undefined:mgO(),fg:fgO()==null?undefined:fgO(),achatTtc:kM()>1||undefined}});
 else if(a==='majdv'||a==='nouvdv')p=api('/espace/devis',{method:'POST',body:{contact:c,lignes:lg,forcer:!!(pd&&pd.attente&&pd.attente.length),ajustement:ajC()||undefined,marge:mgO()==null?undefined:mgO(),fg:fgO()==null?undefined:fgO(),achatTtc:kM()>1||undefined,remplacer:+id}});
 else if(a==='envoyer')p=api('/espace/envoyer',{method:'POST',body:{id:+id}});
 else if(a==='finale'){var SPF=window.PCCH&&PCCH.supPour?PCCH.supPour(c):[];p=api('/espace/facture',{method:'POST',body:{devis:+id,type:'finale',supplements:SPF.length?SPF.map(function(x){return {libelle:'Travaux en plus : '+x.d,quantite:+x.q||1,unite:x.u||'',prix:+x.p||0}}):undefined}});
  /* facture faite avec les travaux en plus : ils sont marqués facturés (ils ne repartent pas sur une autre facture) */
  p=p.then(function(x){if(SPF.length&&x&&x.facture&&!x.deja&&x.supplements&&window.PCCH&&PCCH.supFacture)PCCH.supFacture(SPF,x.facture.id);return x})}
 else if(a==='acompte-ok'){var v=parseFloat(String(($('#vpct')||{}).value||'').replace(',','.'));if(!(v>0&&v<100)){toastV('Il manque le pourcentage','Par exemple celui écrit sur votre devis.');return}lsS('pc-acompte',v);p=api('/espace/facture',{method:'POST',body:{devis:+id,type:'acompte',pourcentage:v}})}
 else if(a==='accepted'){var w=parseFloat(String(($('#vpct')||{}).value||'').replace(',','.'));if(!(w>=0&&w<100)){toastV('Pourcentage d\'acompte illisible','Entre 0 et 99 %.');return}lsS('pc-acompte',w);p=api('/espace/statut',{method:'POST',body:{id:+id,statut:a,pourcentage:w}})}
 else p=api('/espace/statut',{method:'POST',body:{id:+id,statut:a}});
 ARME='';ERRDOC='';var z=$('#vdocs');if(z)z.querySelectorAll('button').forEach(function(b){b.disabled=true});var fb=$('#vov-f .vbtn.go');if(fb){fb.disabled=true;fb.textContent='En cours…'}
 p.then(function(x){toastV(a==='envoyer'?'Envoyé au client':x.deja?'Déjà fait':a==='majdv'&&x.maj?'Devis mis à jour':a==='nouvdv'||a==='majdv'?'Nouveau devis créé':'C\'est fait',k?k.nom:'');if(a==='majdv'||a==='nouvdv'){lsS(cleLg(),null);lsS('pc-pdmaj-'+c,null);if(COUR&&x.devis)COUR.devis_pd={id:x.devis.id,le:pd&&pd.le};if(!x.maj)avancer('creer')}else if(a==='creer'){if(!x.deja)lsS(cleLg(),null);if(COUR&&x.devis&&!x.deja)COUR.devis_pd={id:x.devis.id,le:pd&&pd.le};avancer('creer')}else if(a==='envoyer'){var dv=(DOCS||[]).filter(function(d){return d.id==id})[0];if(dv&&dv.type==='devis')avancer('envoyer')}else if(a==='paid'){var fp=(DOCS||[]).filter(function(d){return d.id==id})[0];avancer(fp&&fp.type==='acompte'?'acompte':'paid')}else avancer(a);chargerDocs(c);chargerFa()},
  function(err){toastV('Pas fait',err.message);ERRDOC=err.message;rendreDocs();var zz=$('#vdocs');if(zz&&zz.scrollIntoView)zz.scrollIntoView({block:'center',behavior:'smooth'})})}
// Onglet « Factures » : les vraies factures en haut (les devis ont leur onglet), l'exemple en dessous.
/* Factures du vrai Espace en widgets (Cyril 1/12) : À envoyer / En attente / Payées en tuiles, la liste choisie dans un bloc qui défile seul */
/* une ligne de document (Devis, Factures) : icône de couleur, client, numéro · date, montant, PDF ; toute la ligne ouvre le PDF (Cyril 1-2/12) */
var ligneFv=function(d){return '<button type="button" class="fvr" data-vdoc="pdf" data-id="'+d.id+'"><span class="fvr-i">'+(ICS.pre)+'</span><span class="fvr-t"><b>'+esc(d.client||'')+'</b><small>'+esc({acompte:'Acompte',solde:'Finale',facture:'Facture',avoir:'Avoir'}[d.type]||TYP[d.type]||d.type)+' '+esc(d.numero)+' · '+esc(jourDoc(d.date).slice(0,5))+'</small></span><span class="fvr-m"><b>'+eur(d.ht)+'</b>'+(d.statut==='partial'?'<em class="fvr-p">En partie</em>':'')+'</span><span class="fvr-pdf" aria-label="Voir le PDF"><svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg><i>PDF</i></span></button>'};
var FAL=null,FSEG='';
function rendreFa(){var z=$('#vfa');if(!z||!FAL)return;
 /* 1/12 23h45 : une ligne = icône de couleur, client en gros, montant à droite ; toute la ligne ouvre le PDF */
 var somme=function(L){return L.reduce(function(t,d){return t+(+d.ht||0)},0)},
 li=nsFa()?ligneFa2:ligneFv; /* 11/12 nouveau style : rangées blanches comme les autres pages */
 if(!FSEG||!FAL.some(function(g){return g[0]===FSEG}))FSEG=(FAL.filter(function(g){return g[2].length})[0]||FAL[0])[0];
 var g=FAL.filter(function(x){return x[0]===FSEG})[0],IFA={env:ICS.mail,att:ICS.pre,pay:ICS.val,aut:ICS.pre};
 z.className='vsec fvw';
 z.innerHTML='<div class="dvw-f" role="tablist" aria-label="Vos factures" style="--n:'+FAL.length+'">'+FAL.map(function(x){return '<button type="button" role="tab" class="dvw-t" data-vfseg="'+x[0]+'" aria-selected="'+(FSEG===x[0])+'"><span class="dvw-h"><span class="dvw-i">'+IFA[x[0]]+'</span><span class="dvw-n">'+x[2].length+'</span></span><span class="dvw-m">'+(x[2].length?eur(Math.round(somme(x[2]))).replace(/,00 €/,' €'):'')+'</span><b>'+x[1]+(x[3]&&x[2].length?' <i class="rouge">'+x[2].length+'</i>':'')+'</b></button>'}).join('')+'</div>'+
  '<div class="dvw-lw"><div class="card vsec dvw-l">'+(FAL.some(function(x){return x[2].length})?(g[2].length?g[2].map(li).join('')+'<div class="fvr-tot"><span>Total '+g[1].toLowerCase()+'</span><b>'+eur(somme(g[2]))+' HT</b></div>':'<p class="vst">'+{env:'Rien à envoyer. Tout est parti.',att:'Aucune facture en attente de paiement.',pay:'Pas encore de facture payée.',aut:''}[FSEG]+'</p>'):'<p class="vst">Pas encore de facture. Elles se créent depuis la fiche d\'une demande, ou toutes seules quand le client signe.</p>')+'</div>'+
  '<i class="dvw-fl h" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></i><i class="dvw-fl b" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></i></div>';
 if(window.PCFAF)setTimeout(PCFAF,30)}
/* ---------- 11/12 NOUVEAU STYLE : page Factures du compte connecté (fil « Passer Factures au nouveau style ») ----------
   Cyril 11/12 : « page par page, tout ce qui s'ouvre, en gardant tout ce qui est branché ».
   - une vraie facture = une rangée comme les autres listes (icône noire, point rouge si à envoyer, montant + où elle en est) ;
   - la toucher ouvre SA fenêtre dans l'Espace (avant : le PDF partait dans un autre onglet, sans retour) : bloc noir avec
     l'essentiel, Voir la facture (le vrai PDF VosFactures), Partager le PDF, et le geste du moment en bas :
     Envoyer au client (à envoyer), Relancer / Marquer payée (en attente). Mêmes routes que la fiche d'une demande
     (/espace/envoyer, /espace/statut) ; rien ne part sans un 2e appui de confirmation. */
function nsFa(){return document.documentElement.classList.contains('ns')}
var ICFA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h11v17l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.3-1.4z"/><path d="M14.2 9.3a2.8 2.8 0 1 0 0 3.6M8.6 10.3h4.2M8.6 12h4.2"/></svg>',
 ICPART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8"/><path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>',
 ICREL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/><path d="M12 8v4.2l2.8 1.8"/></svg>';
function isoJ(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function faRetard(d){return (d.statut==='sent'||d.statut==='partial')&&!!d.echeance&&d.echeance<isoJ()}
var TYPF={acompte:'Acompte',solde:'Finale',facture:'Facture',avoir:'Avoir'},TYPL={acompte:'Facture d’acompte',solde:'Facture finale',facture:'Facture',avoir:'Avoir'};
function ligneFa2(d){var p=d.statut==='issued'?'<span class="pill todo">À envoyer</span>':faRetard(d)?'<span class="pill late">En retard</span>':d.statut==='partial'?'<span class="pill">En partie</span>':d.statut==='sent'?'<span class="pill">Envoyée</span>':d.statut==='paid'?'<span class="pill">Payée</span>':'';
 return '<button type="button" class="cf-li fv2" data-vfac="'+esc(d.id)+'"><span class="cf-av cf-doc">'+ICFA+'</span><span class="tx"><b>'+esc(d.client||'Client')+'</b><small>'+esc((TYPF[d.type]||TYP[d.type]||d.type||'')+(d.numero?' '+d.numero:'')+(d.date?' · '+jourDoc(d.date).slice(0,5):''))+'</small></span><span class="cf-m"><b>'+eur(d.ht)+'</b>'+p+'</span></button>'}
var FVB={},FVARME='';
function faDoc(id){return ((window.PCV&&PCV.factures)||[]).filter(function(x){return String(x.id)===String(id)})[0]}
function faPdf(id){if(FVB[id])return FVB[id];var j=lsG(KJ);
 FVB[id]=fetch(SERVICE+'/espace/document/pdf?id='+encodeURIComponent(id),{headers:j?{Authorization:'Bearer '+j}:{}}).then(function(r){if(!r.ok)throw new Error('PDF indisponible ('+r.status+')');return r.blob()});
 FVB[id].catch(function(){delete FVB[id]});return FVB[id]}
function faTu(at,ic,b,sm){return '<button type="button" class="rs-t rs-b" '+at+'><span class="rs-i">'+ic+'</span><b>'+esc(b)+'</b>'+(sm?'<small>'+esc(sm)+'</small>':'')+'</button>'}
/* 11/12 consigne Cyril (toutes les fenêtres) : plus de tuiles dans les fenêtres, des LIGNES comme les listes des pages :
   groupes arrondis en carte blanche, icône carrée noire à gauche (point rouge = problème), nom en gras + petite phrase grise,
   valeur ou chevron à droite. Trop de lignes pour l'écran = pages ‹ 1 / 2 › (rien ne défile, rien sous la barre). */
var FGI={cal:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
 eur:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.5 6.5A7 7 0 1 0 17.5 17.5"/><path d="M4.5 10.5h9M4.5 13.5h9"/></svg>',
 pers:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
 ok:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 5-5.2"/></svg>',
 ch:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/></svg>',
 colis:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4M12 11v10"/></svg>'};
function fgL(o){var t=o.at?'button':'div';return '<'+t+(o.at?' type="button" '+o.at:'')+' class="fg-r'+(o.al?' al':'')+'"><span class="fg-i">'+(o.ic||'')+'</span><span class="tx"><b>'+esc(o.b)+'</b>'+(o.s?'<small>'+esc(o.s)+'</small>':'')+'</span>'+(o.v!=null&&o.v!==''?'<span class="fg-v">'+esc(o.v)+'</span>':'')+(o.at?'<span class="fg-c" aria-hidden="true"></span>':'')+'</'+t+'>'}
function fgG(L,tit){L=L.filter(Boolean);return L.length?'<div class="fg-s">'+(tit?'<h3 class="fg-t">'+esc(tit)+'</h3>':'')+'<div class="fg-g">'+L.map(fgL).join('')+'</div></div>':''}
/* pages ‹ 1 / 2 › quand les lignes ne tiennent pas au-dessus de la barre du bas */
function fgTient(){var xi=document.getElementById('x-in'),w=xi&&xi.querySelector('.fg-w');if(!w)return;var R=[].slice.call(w.querySelectorAll('.fg-r')),S=[].slice.call(w.querySelectorAll('.fg-s')),bar=w.querySelector('.fg-pg'),ft=document.getElementById('x-foot');
 var vis=function(){S.forEach(function(s){var on=[].some.call(s.querySelectorAll('.fg-r'),function(r){return r.style.display!=='none'});if(on)s.style.removeProperty('display');else s.style.setProperty('display','none','important');
   var g=s.querySelector('.fg-g'),v=[].filter.call(s.querySelectorAll('.fg-r'),function(r){return r.style.display!=='none'});[].forEach.call(s.querySelectorAll('.fg-r'),function(r){r.classList.remove('fg-1','fg-n')});if(v.length){v[0].classList.add('fg-1');v[v.length-1].classList.add('fg-n')}})};
 var trop=function(){var r=ft&&ft.getBoundingClientRect(),lim=r&&r.height?r.top-8:xi.getBoundingClientRect().bottom,k=[].filter.call(w.children,function(e){return e.getClientRects().length}),last=k[k.length-1];return !!last&&last.getBoundingClientRect().bottom>lim+1};
 R.forEach(function(r){r.style.removeProperty('display')});if(bar)bar.hidden=true;vis();if(!trop()||R.length<2)return;
 if(!bar){bar=document.createElement('div');bar.className='fg-pg';bar.innerHTML='<button type="button" class="fg-pp" aria-label="Lignes précédentes">‹</button><span></span><button type="button" class="fg-ps" aria-label="Lignes suivantes">›</button>';w.appendChild(bar);
  bar.addEventListener('click',function(e){var k=e.target.closest('button');if(!k||k.disabled)return;e.stopPropagation();w._pg=(w._pg||0)+(k.classList.contains('fg-ps')?1:-1);fgTient()})}
 bar.hidden=false;var per=R.length;while(per>1){per--;R.forEach(function(x,i){if(i<per)x.style.removeProperty('display');else x.style.setProperty('display','none','important')});vis();if(!trop())break}
 var np=Math.ceil(R.length/per),p=Math.max(0,Math.min(np-1,w._pg||0));w._pg=p;
 R.forEach(function(x,i){if(i>=p*per&&i<p*per+per)x.style.removeProperty('display');else x.style.setProperty('display','none','important')});vis();
 bar.querySelector('span').textContent=(p+1)+' / '+np;bar.querySelector('.fg-pp').disabled=p===0;bar.querySelector('.fg-ps').disabled=p>=np-1}
function fgApres(){setTimeout(fgTient,60);setTimeout(fgTient,400);setTimeout(fgTient,800)}
window.PCFG={L:fgL,G:fgG,tient:fgTient,apres:fgApres,I:FGI};
addEventListener('resize',function(){clearTimeout(fgApres.t);fgApres.t=setTimeout(fgTient,120)});
function ficheFa2(id,garde){var d=faDoc(id),X=window.PCX;if(!d||!X||!X.xopen)return pdfDoc(id);FVARME='';
 var j5=function(s){return jourDoc(s).slice(0,5)},ret=faRetard(d),ty=TYPL[d.type]||'Facture',
  st=d.statut==='issued'?'prête, pas encore envoyée':d.statut==='paid'?'payée'+(d.paye_le?' le '+j5(d.paye_le):''):ret?'en retard depuis le '+j5(d.echeance):d.statut==='partial'?'payée en partie'+(d.paye!=null?' · '+eur(d.paye)+' reçus':''):d.statut==='sent'?'envoyée'+(d.echeance?' · à payer avant le '+j5(d.echeance):''):(d.statut_libelle||d.statut||'');
 var ttc=d.ttc!=null?d.ttc:d.ht,reste=d.statut==='partial'&&d.paye!=null?ttc-d.paye:null;
 var h=fgG([{at:'data-vfpdf="'+esc(d.id)+'"',ic:ICS.pre,b:'Voir la facture',s:'Le PDF que reçoit le client'},
   {at:'data-vfpart="'+esc(d.id)+'"',ic:ICPART,b:'Partager le PDF',s:'Mail, Messages, Fichiers…'}])+
  fgG([d.client?{ic:FGI.pers,b:d.client,s:'Le client',v:''}:null,
   {ic:FGI.cal,b:'Faite le',s:d.statut==='issued'?'Pas encore envoyée':'Envoyée au client',v:d.date?jourDoc(d.date):''},
   d.echeance&&d.statut!=='paid'?{ic:FGI.cal,al:ret,b:'À payer avant',s:ret?'En retard : à relancer':'Échéance',v:jourDoc(d.echeance)}:null,
   {ic:FGI.eur,b:'Montant',s:d.ttc!=null?eur(d.ht)+' HT':'Hors taxes',v:eur(ttc)},
   reste!=null?{ic:FGI.eur,b:'Reste à payer',s:eur(d.paye)+' déjà reçus',v:eur(reste)}:null,
   d.statut==='paid'?{ic:FGI.ok,b:'Payée',s:d.paye_le?'le '+jourDoc(d.paye_le):'Rien à faire',v:''}:null],'Détails');
 var foot=d.statut==='issued'?'<button class="btn" data-xclose>Plus tard</button><button class="btn go" data-vfenv="'+esc(d.id)+'">Envoyer au client</button>':
  (d.statut==='sent'||d.statut==='partial')?'<button class="btn" data-vfrel="'+esc(d.id)+'">Relancer</button><button class="btn go" data-vfpay="'+esc(d.id)+'">Marquer payée</button>':
  '<button class="btn go" data-xclose>Fermer</button>';
 X.xopen(ty,(d.client||'')+' · '+eur(d.ht)+' HT',
  '<div class="rf-xhd" hidden data-k="'+esc(d.numero?'N° '+d.numero:ty)+'" data-n="'+esc(eur(ttc))+'" data-u="'+(d.ttc!=null?'TTC':'HT')+'" data-s="'+esc((d.client||'')+' · '+st)+'"></div>'+
  '<div class="fg-w fv2-w fa-w">'+h+'</div>',foot,fgApres,!!garde);fgApres();
 faPdf(d.id)}/* le PDF est déjà prêt quand on touche « Partager » (Safari refuse le partage s'il arrive trop tard après l'appui) */
/* vrai.js passe avant rf.js : si la liste s'est dessinée avant le nouveau style, on la redessine une fois qu'il est posé */
try{new MutationObserver(function(){if(nsFa()&&FAL&&$('#vfa .fvr'))rendreFa()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']})}catch(e){}
function faGeste(b,a,id){var d=faDoc(id),k=a+id;
 if(FVARME!==k){FVARME=k;b.dataset.t0=b.dataset.t0||b.textContent;b.textContent=a==='env'?'Touchez encore pour envoyer':a==='rel'?'Touchez encore pour relancer':'Touchez encore : payée';b.classList.add('varm');
  clearTimeout(faGeste.t);faGeste.t=setTimeout(function(){if(FVARME===k){FVARME='';b.textContent=b.dataset.t0;b.classList.remove('varm')}},5000);return}
 FVARME='';b.disabled=true;b.textContent='En cours…';
 var p=a==='pay'?api('/espace/statut',{method:'POST',body:{id:+id,statut:'paid'}}):api('/espace/envoyer',{method:'POST',body:{id:+id}});
 p.then(function(x){toastV(a==='env'?'Envoyée au client':a==='rel'?'Relance envoyée':x&&x.deja?'Déjà fait':'Facture payée',d?d.client:'');if(window.PCX&&PCX.xclose)PCX.xclose();chargerFa()},
  function(err){b.disabled=false;b.textContent=b.dataset.t0||'Réessayer';b.classList.remove('varm');toastV('Pas fait',err.message)})}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vfac],[data-vfpdf],[data-vfpart],[data-vfenv],[data-vfrel],[data-vfpay]');if(!b)return;e.preventDefault();e.stopPropagation();
 var g=function(n){return b.getAttribute(n)};
 if(b.hasAttribute('data-vfac'))ficheFa2(g('data-vfac'),b.closest('#xsheet'));
 else if(b.hasAttribute('data-vfpdf'))pdfDoc(g('data-vfpdf'));
 else if(b.hasAttribute('data-vfpart')){var d=faDoc(g('data-vfpart')),id=g('data-vfpart'),nom=(TYPL[d&&d.type]||'Facture')+' '+(d&&d.numero||'');
  faPdf(id).then(function(bl){if(!window.PCPDF)throw new Error('Partage indisponible');return PCPDF.partager(bl,{nom:PCPDF.nomFichier(nom),titre:nom,texte:nom+(d&&d.client?' · '+d.client:'')})})
   .then(function(r){if(r==='refuse')toastV('Le PDF est prêt','Touchez encore « Partager le PDF ».')},function(err){toastV('PDF non partagé',err.message)})}
 else if(b.hasAttribute('data-vfenv'))faGeste(b,'env',g('data-vfenv'));
 else if(b.hasAttribute('data-vfrel'))faGeste(b,'rel',g('data-vfrel'));
 else if(b.hasAttribute('data-vfpay'))faGeste(b,'pay',g('data-vfpay'));
},true);
function chargerFa(){var v=$('#v-factures');if(!v)return;var z=$('#vfa');if(!z){z=document.createElement('div');z.id='vfa';z.className='card vsec';var b=v.querySelector('.vexemple');v.insertBefore(z,b?b.nextSibling:v.firstChild)}
 api('/espace/documents').then(function(x){var L=(x.documents||[]).filter(function(d){return d.type!=='devis'}).slice(0,60),li=function(d){return ligneDoc(d).replace('<span>','<span>'+esc(d.client)+' · ')};
  /* Trois groupes, celles à envoyer en premier avec la pastille rouge (Cyril, 2/11) ; 1/12 : en tuiles carrées + une liste dans son bloc */
  var G=[['env','À envoyer',L.filter(function(d){return d.statut==='issued'}),1],['att','En attente',L.filter(function(d){return d.statut==='sent'||d.statut==='partial'}),0],['pay','Payées',L.filter(function(d){return d.statut==='paid'}),0]];
  var R=L.filter(function(d){return !/^(issued|sent|partial|paid)$/.test(d.statut)});if(R.length)G.push(['aut','Autres',R,0]);
  FAL=G;rendreFa(li);
  if(window.PCV)window.PCV.factures=L;var bf=$('#badge-f'),ne=G[0][2].length;if(bf){bf.textContent=ne;bf.hidden=!ne}},
  function(err){z.innerHTML='<h3>Vos vraies factures</h3><p class="vst" style="padding:0">'+esc(/pas encore branché/i.test(err.message)?'Bientôt ici : vos vraies factures (branchement en cours).':err.message)+'</p>'})}

/* ---------- clics ---------- */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-vc],[data-vrcq],[data-vrcg],[data-vfermer],[data-vetapes],[data-vset],[data-vretour],[data-vplan],[data-vnoplan],[data-vplannew],[data-vrefresh],[data-vout],[data-vtab],[data-vlogin],[data-vdoc],[data-vseg],[data-vdseg],[data-vfseg],[data-vpdnew],[data-vpdgo],[data-vlg],[data-vlok],[data-vlsup],[data-vtabd],[data-vsug],[data-vsugnew],[data-vsugre],[data-vnd],[data-vndok],[data-vrecalc],[data-vrecalcok],[data-vcad],[data-vcadl],[data-vmd]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.hasAttribute('data-vc'))ouvrirDemande(b.getAttribute('data-vc'));
 else if(b.hasAttribute('data-vfermer'))fermer();
 else if(b.hasAttribute('data-vetapes'))etapes();
 else if(b.hasAttribute('data-vset'))changer(b.getAttribute('data-vset'));
 else if(b.hasAttribute('data-vretour'))retour();
 else if(b.hasAttribute('data-vplan'))voirPlan();
 else if(b.hasAttribute('data-vnoplan'))ouvrir(icv('plan')+'Pas de plan<small>'+esc((COUR&&COUR.contact&&COUR.contact.nom)||'Le client')+' n\'a pas dessiné de plan avec sa demande</small>','<div class="card vsec"><p class="vst" style="padding:0">Vous pouvez le dessiner vous-même, par exemple pendant la visite. Ensuite, un appui sur « Recalculer » et le pré-devis le reprend.</p></div>','<button class="vbtn" type="button" data-vretour>← Retour</button><button class="vbtn go" type="button" data-vplannew>'+icv('plan')+'Créer le plan</button>');
 else if(b.hasAttribute('data-vplannew'))voirPlan(true);
 else if(b.hasAttribute('data-vrecalc'))recalc();
 else if(b.hasAttribute('data-vmd'))modDemande(b.getAttribute('data-vmd'));
 else if(b.hasAttribute('data-vcadl'))cadLigneChoix(b.getAttribute('data-vcadl'));
 else if(b.hasAttribute('data-vcad'))cadAction(b.getAttribute('data-vcad'));
 else if(b.hasAttribute('data-vrecalcok'))recalcOk(b);
 else if(b.hasAttribute('data-vrcg')){var l=RC&&RC.ret&&RC.ret[+b.getAttribute('data-vrcg')];if(l){var g=RC.garder,j=g.indexOf(l.libelle);if(j>=0)g.splice(j,1);else g.push(l.libelle);b.disabled=true;b.textContent='…';recalc(1)}}
 else if(b.hasAttribute('data-vrcq')){var z=b.getAttribute('data-vrcq').split('|'),c=RC&&RC.cf&&RC.cf[+z[0]];if(c){RC.choix=RC.choix||{};RC.choix[c.k+'|'+c.lib]=z[1];rendreRc()}}
 else if(b.hasAttribute('data-vrefresh'))charger();
 else if(b.hasAttribute('data-vout')){deconnecter(false)}
 else if(b.hasAttribute('data-vtab')){var t=$('#nb-devis')||$('#tt-devis');if(t)t.click()}
 else if(b.hasAttribute('data-vlogin'))connexion();
 else if(b.hasAttribute('data-vdoc'))actionDoc(b.getAttribute('data-vdoc'),b.getAttribute('data-id'));
 else if(b.hasAttribute('data-vseg')){VSEG=b.getAttribute('data-vseg');rendre();}
 else if(b.hasAttribute('data-vdseg')){DSEG=b.getAttribute('data-vdseg');rendre();}
 else if(b.hasAttribute('data-vfseg')){FSEG=b.getAttribute('data-vfseg');rendreFa();}
 else if(b.hasAttribute('data-vpdnew')){if(window.PCND)PCND.ouvrir();}
 else if(b.hasAttribute('data-vpdgo')){var np=$('#nb-predevis');if(np)np.click();}
 else if(b.hasAttribute('data-vlg')){NOUVG=b.getAttribute('data-vgrp')||null;ligneV(b.getAttribute('data-vlg'))}
 else if(b.hasAttribute('data-vlok'))ligneVok(b.getAttribute('data-vlok'));
 else if(b.hasAttribute('data-vlsup'))ligneVsup(b);
 else if(b.hasAttribute('data-vtabd'))onglet(b.getAttribute('data-vtabd'));
 else if(b.hasAttribute('data-vsug'))choisirSug(+b.getAttribute('data-vsug'));
 else if(b.hasAttribute('data-vsugre')){var cg2=document.querySelector('.vchg-ch');if(cg2)cg2.classList.remove('vchg-ch');majSug(SUGC);try{$('#vl-s').focus()}catch(e){}}
 else if(b.hasAttribute('data-vsugnew')){NOUVP=true;var tl0=$('#vl-l');if(tl0){tl0.readOnly=false;var dk0=tl0.closest('.vla-ro');if(dk0)dk0.classList.remove('vla-ro')}var sz=$('#vl-sug');if(sz)sz.innerHTML='<small class="vsug-t vsug-ok">✓ Nouveau produit : écrivez son nom en haut, puis la quantité, l\'unité et le prix. Il sera rangé dans vos produits à l\'enregistrement.</small>';var ok=$('#vov-f [data-vlok]');if(ok)ok.textContent='Enregistrer et ranger';try{var tl=$('#vl-l');tl.focus();tl.select()}catch(e){}}
 else if(b.hasAttribute('data-vnd')){if(ND&&ND.arme){ND.arme=0;rendreND()}else nouveauDevis()}
 else if(b.hasAttribute('data-vndok'))ndOk(b);
},true);

/* ---------- démarrage ---------- */
function bandeauExemple(sel,txt){var s=$(sel);if(!s||s.querySelector('.vexemple'))return;var d=document.createElement('div');d.className='vexemple';d.innerHTML=txt;s.insertBefore(d,s.firstChild)}
function demarrer(){var art=lsG(KA)||{};document.documentElement.classList.add('pcvrai');var vco=$('#vco');if(vco)vco.remove();
 var chip=$('.chip-demo');if(chip)chip.textContent='EN DIRECT';
 var br=$('.brand small');if(br&&art.entreprise)br.textContent='Devis & Chantiers · '+art.entreprise;if(window.PCProfil)PCProfil.pose(art);
 var col=$('#v-devis .grid2 .col');if(col&&!$('#vd')){var v=document.createElement('div');v.id='vd';col.insertBefore(v,col.firstChild)}
 var td=$('#todo');if(td&&!$('#va')){var a=document.createElement('div');a.id='va';td.parentNode.insertBefore(a,td)}
 var ex='<b>Exemple de démonstration.</b> Ici rien n\'est encore branché : seules vos demandes (Accueil, Clients et Devis) sont réelles.';
 if(!window.PCSANSDEMO){['#v-planning','#v-chantiers','#v-prix'].forEach(function(s){bandeauExemple(s,ex)});
 bandeauExemple('#v-factures','<b>En dessous : exemple de démonstration.</b> Vos vrais devis et factures sont dans le premier cadre.')}/* 27/11 compte sans démo : rien d'exemple, donc pas de bandeau */if(!lsG('pc-membre'))chargerFa();
 var ag=$('#v-accueil .agenda');if(ag&&!window.PCSANSDEMO&&!ag.previousElementSibling.classList.contains('vexemple')){var d=document.createElement('div');d.className='vexemple';d.innerHTML='<b>Agenda : exemple.</b> Le vrai planning arrive plus tard.';ag.parentNode.insertBefore(d,ag)}
 // Le message de démonstration « Nouvelle demande : Mme Durand » ne doit pas apparaître ici.
 setTimeout(function(){var t=$('#toast'),tt=$('#tt');if(t&&tt&&/Nouvelle demande de devis/.test(tt.textContent))t.classList.remove('on')},2200);
 var c=lsG(KL);if(c){c._cache=true;LISTE=c;ETAPES=c.etapes||[]}rendre();if(!lsG('pc-membre'))charger();}/* salarié (lien personnel) : ni demandes ni factures du service */
function proposer(){if(!SERVICE)return;var ph=$('#phrase');if(!ph||$('#vco'))return;var d=document.createElement('div');d.className='vco';d.id='vco';
 d.innerHTML='<span><b>Mode démo.</b> C\'est votre Espace ? Connectez-vous pour voir vos vraies demandes.</span><button class="vbtn go sm" type="button" data-vlogin>Se connecter</button>';ph.parentNode.insertBefore(d,ph.nextSibling)}
// Lien collé à la main : espaces, guillemets ou %20 autour de l'identifiant sont ignorés.
function lienDirect(){var h=location.hash;try{h=decodeURIComponent(h)}catch(e){}var m=/[#&]c=[\s"'<>]*([A-Za-z0-9_-]{6,64})/.exec(h);return m?m[1]:null}

if(!SERVICE){if(lienDirect())setTimeout(function(){ouvrir('Espace pas encore branché','<div class="card"><p style="margin:0">Ce lien ouvre une vraie demande, mais l\'adresse du service ProClik n\'est pas encore réglée dans l\'Espace. Prévenez Cyril : c\'est une ligne à ajouter.</p></div>','<button class="vbtn" type="button" data-vfermer>Fermer</button>')},1500);return}
/* Pour l'onglet Clients (clients.js) : appels au service, ouverture d'une demande, PDF d'un document */
(function(){var c=document.createElement('style');c.textContent='.vcad h3{margin:0 0 4px}.vcad-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.vcad-2>div{border-radius:14px;padding:10px 12px;background:var(--soft,#EEF1F6);display:grid;gap:2px}.vcad-2 span{font-size:12.5px;font-weight:700;color:var(--muted)}.vcad-2 b{font-size:20px}.vcad-2 small{font-size:12.5px;color:var(--muted);font-weight:600}.vcad-2 .on{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vcad-2 .on span,.vcad-2 .on small{color:inherit;opacity:.8}.vcad-l{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.vcad-q{margin:12px 0 0;font-size:13px;font-weight:800;color:var(--muted)}.vcad-l li{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13.5px;border-top:1px solid var(--line);padding-top:8px}.vcad-l small{display:block;color:var(--muted);font-size:12.5px}.vcad-l li>span:first-child b{display:block;margin-top:2px}.vcad-l s{color:var(--muted);font-weight:600}.vcad-l li.non>span:first-child{opacity:.75}.vcad-on{flex:none;display:inline-flex;padding:3px;border-radius:999px;background:var(--soft,#EEF1F6)}.vcad-on button{appearance:none;border:0;background:none;font:800 13.5px var(--f,inherit);color:var(--muted);min-width:48px;min-height:38px;border-radius:999px;cursor:pointer}.vcad-on button[aria-pressed=true]{background:var(--card,#fff);color:var(--fg);box-shadow:0 1px 3px rgba(14,19,34,.18)}.vcad-on button[data-vcadl$="|1"][aria-pressed=true]{background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff)}.vcad-b{margin-top:12px}.vcad-b .vbtn{flex:1 1 150px}.vcad.ok{border-left:4px solid var(--n1-laiton,#A8823F)}';document.head.appendChild(c)})();
/* 3/12 Cyril : « Vos prix ont augmenté » partait du premier calcul de Cliky (sans vos retouches) alors que le total en haut les compte.
   Même base que le total du haut : retouches + prix client, avant et après les prix d'aujourd'hui (comme l'écran du recalcul). */
/* 3/12 22h59 Cyril « toujours le même problème » (11 686,91 → 14 672,81, +25,5 %, aucune ligne dont le prix change) :
   le recalcul complet refait aussi les QUANTITÉS avec le calcul d'aujourd'hui. « Vos prix ont augmenté » ne compte plus que les PRIX :
   vos lignes actuelles (retouches comprises, mêmes quantités), chacune au prix d'aujourd'hui du même article. */
function prixJour(np){var P={};[(np&&np.materiaux)||[],(np&&np.main_oeuvre)||[]].forEach(function(L){L.forEach(function(l){if(+l.pu>0&&!(l.libelle in P))P[l.libelle]=+l.pu})});return P}
function auxPrixJour(L,P){return (L||[]).map(function(l){var o={};for(var k in l)o[k]=l[k];var pu=P[l.libelle];if(pu>0&&Math.abs(pu-(+l.pu||0))>0.004){o.pu=pu;o.total=Math.round((+l.quantite||0)*pu*100)/100;o._av=+l.total||0}return o})}
function hausseVue(x){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0],np=x&&x.pre_devis,K=1+ajC()/100,r2=function(v){return Math.round(v*K*100)/100};if(!p||!np)return null;
 var P=prixJour(np),E0=ED||{materiaux:p.materiaux,main_oeuvre:p.main_oeuvre},E1={materiaux:auxPrixJour(E0.materiaux,P),main_oeuvre:auxPrixJour(E0.main_oeuvre,P)};
 var L=[];E1.materiaux.concat(E1.main_oeuvre).forEach(function(l){if('_av' in l&&!l.off)L.push({libelle:l.libelle,avant:{total:l._av},apres:{total:l.total}})});
 L.sort(function(u,v){return Math.abs(v.apres.total-v.avant.total)-Math.abs(u.apres.total-u.avant.total)});
 return {a:r2(totauxEd(p,E0).total_ht),n:r2(totauxEd(p,E1).total_ht),L:L,E:E1}}
/* « Mettre vos prix d'aujourd'hui » : seuls les prix changent, vos quantités et vos retouches restent */
function prendrePrix(np){if(!ED||!COUR||!np)return false;var P=prixJour(np),n=0;['materiaux','main_oeuvre'].forEach(function(k){ED[k]=auxPrixJour(ED[k],P).map(function(l){if('_av' in l){n++;delete l._av}return l})});if(!n)return false;garderEd();afficher(COUR);return n}
window.PCV={ligneMod:function(r,c,v){return lgMod(r,c,v)},ligneSim:function(r,c,v){return lgSim(r,c,v)},
 ligneEditer:function(r){NOUVG=null;ligneV(r)},ligneAjouter:function(g){NOUVG=g||null;ligneV('+materiaux')},
 devisEtat:function(){var pd=COUR&&COUR.pre_devis&&COUR.pre_devis[0],dv=(DOCS||[]).filter(function(d){return d.type==='devis'&&d.statut!=='rejected'&&!estAv(d)}).sort(function(a,b){return (+b.id||0)-(+a.id||0)})[0];return {fait:dv?{numero:dv.numero,maj:!!dvAMaj(pd)}:null,manque:pd?manque(pd).length:0}},
 verifPoints:function(){var P=vwzPts();if(!P)return [];return P.R.map(function(i){var x=P.Q[i],lg=null;try{lg=vligne(x)}catch(e){}var G=VGR.filter(function(G){return G[0]===x.g})[0];return {i:i,q:x.q,r:x.r||'',g:G?G[1]:'',ref:lg&&lg.lg||null}})},
 verifOk:function(i){var P=vwzPts();if(!P)return;var ok=P.ok.filter(function(z){return z!==i});ok.push(i);lsS(vokCle(P.p),ok);try{vverifMaj()}catch(e){}},
 ligneOk:function(r){var R=lgRef(r);if(R&&R.l.a_verifier){delete R.l.a_verifier;garderEd()}},
 voirDevis:function(){var z=$('#vdocs');if(z&&z.scrollIntoView)z.scrollIntoView({block:'center',behavior:'smooth'})},
 creerDevis:function(){return creerDepuisVue()},verifier:function(){var b=document.createElement('button');b.setAttribute('data-vwzgo','1');b.hidden=true;document.body.appendChild(b);b.click();b.remove()},achatTtc:function(){return kM()>1},marge:function(n){mgSet(n)},mgBase:function(){return mgBase()},mgO:function(){return mgO()},mgC:function(){return mgC()},fg:function(n){fgSet(n)},fgBase:function(){return fgBase()},fgO:function(){return fgO()},fgC:function(){return fgC()},ficheLien:function(corps){/* 4/12 : la fiche envoyée par lien (service fiche-lien.js) */if(!SERVICE)return Promise.reject(new Error('Le lien se crée seulement depuis votre Espace connecté.'));return api('/espace/fiche-lien',{method:'POST',body:Object.assign({ref:String(COUR&&COUR.contact&&COUR.contact.id||'')},corps)})},prixJour:function(n){if(!ED)return;var bs=pjBase();n=n==null||n==='m'?null:+n;if(n!=null&&(!(n>0)||Math.abs(n-bs)<.005))n=null;lsS(clePj(),n);pjAppl(ED,pjF());garderEd();refaireResume(ajC())},pjBase:function(){return pjBase()},pjO:function(){return pjO()},devisDonnees:function(){try{return devisDonnees()}catch(e){console.error('devisDonnees',e);return null}},nouveauDevis:function(k,t){nouveauDevis(k,t)},planCharge:function(){var D=COUR&&COUR.demande,k=COUR&&COUR.contact||{};return {plan:vfPlan(D),prenom:k.prenom||'',id:k.id||'',nom:k.nom||''}},planCour:function(){var D=COUR&&COUR.demande,P=D&&D.details&&D.details.plan,pm=lsG(clePm());return {plan:(pm&&pm.plan)||P||null,modif:!!(pm&&pm.plan),corrige:!!(D&&D.plan_corrige_le),client:!!(D&&D.details&&D.details.plan_client)}},hausseVue:hausseVue,prendrePrix:prendrePrix,clients:function(){return clientsListe()},apresDevis:function(){DSEG='env';charger();chargerFa()},api:function(c,o){return SERVICE?api(c,o):Promise.reject(new Error('Service ProClik pas encore réglé.'))},ouvrirDemande:ouvrirDemande,pdf:pdfDoc,
 /* 30/11 Cyril « modifier les produits ou la pose quand on veut » depuis le pré-devis du plan : ouvre la demande puis « Modifier la ligne » (changer de produit, base, nouveau produit) */
 modifierLigne:function(c,lib){ouvrirDemande(c,function(){if(!ED)return;var r=null;['materiaux','main_oeuvre'].forEach(function(k){ED[k].forEach(function(l,i){if(!r&&l.libelle===lib)r=k+'|'+i})});if(r)ligneV(r)})},
 planClient:function(c){if(!c)return;if(!lsG(KJ)){connexion();return}ouvrir(icv('plan')+'Plan du client<small>Chargement…</small>','<p class="vst">Lecture du plan dessiné par le client…</p>');api('/espace/demande?c='+encodeURIComponent(c)).then(function(x){afficher(x.demande);voirPlan()},function(e){ouvrir('Plan du client<small>Impossible de l\'ouvrir</small>','<div class="verr">'+esc(e.message)+'</div>','<button class="vbtn" type="button" data-vfermer>Fermer</button>')})},
 demandes:function(){return (LISTE&&LISTE.demandes)||[]},cour:function(){return COUR},recalc:function(){recalc()},toast:function(a,b){toastV(a,b)},
 questionsClient:function(p){var ok=lsG(vokCle(p))||[];return (p.a_verifier||[]).map(vcourt).map(function(x,i){return [x,i]}).filter(function(z){return z[0].g==='cli'&&ok.indexOf(z[1])<0}).map(function(z){return z[0].q})},artisan:function(){return lsG(KA)||{}},
 prendre:function(np){if(!ED||!COUR||!np)return;var c=function(L){return (L||[]).map(function(l){var o={libelle:l.libelle,quantite:l.quantite,unite:l.unite,pu:l.pu,total:l.total,a_verifier:l.a_verifier};if(l.off)o.off=true;if(l.groupe)o.groupe=l.groupe;if(l.m2)o.m2=l.m2;return o})};ED.materiaux=c(np.materiaux);ED.main_oeuvre=c(np.main_oeuvre);garderEd();afficher(COUR)}};
if(AP){var bd=document.createElement('div');bd.id='vapercu';bd.setAttribute('role','status');bd.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;justify-content:space-between;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--n1-nuit,#262628);color:var(--n1-nuit-fg,#fff);padding:8px 8px 8px 14px;border-radius:14px;font:600 13px var(--f);display:flex;gap:10px;align-items:center;box-shadow:0 8px 20px -8px rgba(0,0,0,.4);max-width:calc(100% - 24px)';
 bd.innerHTML='<span id="vapn" style="overflow:hidden;text-overflow:ellipsis">Aperçu (lecture seule)</span><button type="button" style="flex:none;border:0;border-radius:10px;padding:6px 10px;font:700 13px var(--f);background:rgba(255,255,255,.18);color:inherit;cursor:pointer">Quitter</button>';
 document.body.appendChild(bd);bd.querySelector('button').addEventListener('click',quitterApercu);
 api('/espace/moi').then(function(x){if(!x||!x.artisan)return;lsS(KA,x.artisan);if(window.PCProfil)PCProfil.pose(x.artisan);document.getElementById('vapn').textContent='Aperçu : '+x.artisan.entreprise+' (lecture seule)';if(window.PCMenus)window.PCMenus.applique()}).catch(function(){})}
if(lsG(KJ))demarrer();else proposer();
(function(){var m=/[#&]invit=([A-Za-z0-9_-]{20,80})/.exec(location.hash);if(!m)return;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 setTimeout(function(){choisir({invit:m[1]})},lsG(KJ)?300:1200)})();
var c0=lienDirect();if(c0)setTimeout(function(){ouvrirDemande(c0)},lsG(KJ)?300:1500);
window.addEventListener('hashchange',function(){var c=lienDirect();if(c)ouvrirDemande(c)});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[role=tab][data-v="devis"]');if(t&&lsG(KJ)&&Date.now()-charge>30000)charger()});
document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('vcomm'))lsS('pc-calc-ferme',d.open?null:1)},true);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&lsG(KJ)&&Date.now()-charge>60000)charger()});
/* 25/11 (Cyril) : un nouveau pré-devis arrive aussi pendant que l'Espace reste ouvert (toutes les 5 min, écran allumé) */
setInterval(function(){if(!document.hidden&&lsG(KJ)&&!lsG('pc-membre')&&Date.now()-charge>300000)charger()},60000);
document.addEventListener('pc-notifs',function(){if(LISTE)rendre()});
/* « Vérifier un par un » (Cyril 12/11) : les points à vérifier du pré-devis en un seul parcours, une question à la fois,
   dans la même petite fenêtre que le plan ; à la fin, on rappelle les points du plan (bouton « À vérifier » du plan). */
var PLANCHK=0,VWZ=null;window.addEventListener('message',function(e){var d=e.data;if(d&&d.type==='proclik-plan-chk')PLANCHK=+d.n||0});
function vwzPts(){var p=COUR&&COUR.pre_devis&&COUR.pre_devis[0];if(!p)return null;var ok=lsG(vokCle(p))||[],Q=(p.a_verifier||[]).map(vcourt);return {p:p,ok:ok,Q:Q,R:Q.map(function(x,i){return i}).filter(function(i){return ok.indexOf(i)<0})}}
function vwzShow(){var o=$('#vwz');if(!o){o=document.createElement('div');o.id='vwz';o.setAttribute('role','dialog');(document.querySelector('.vov')||document.body).appendChild(o)}var P=vwzPts();if(!VWZ||!P){o.hidden=true;return}o.hidden=false;
 var I=VWZ.I,n=I.length,k=VWZ.k,x='<button type="button" class="vwz-x" data-vwz="x" aria-label="Fermer">✕</button>',h;
 if(k>=n){var reste=P.R.length,cli=P.R.some(function(i){return P.Q[i].g==='cli'}),c=COUR&&COUR.contact||{};
  h='<div class="vwz-h"><div><b>À vérifier</b><small>Pré-devis</small></div>'+x+'</div><div class="vwz-q vwz-in"><h3>'+(reste?'C\'est passé en revue':'Tout est vérifié ✓')+'</h3>'+(reste?'<p>'+reste+' point'+(reste>1?'s':'')+' laissé'+(reste>1?'s':'')+' pour plus tard : ils restent dans la liste « À vérifier ».</p>':'<p>Plus rien à regarder dans le pré-devis.</p>')+(PLANCHK?'<p><b>Le plan a encore '+PLANCHK+' point'+(PLANCHK>1?'s':'')+'</b> : ouvrez le plan et touchez « À vérifier » en haut.</p>':'')+'</div><div class="vwz-f">'+(cli&&(c.telephone||c.email)?'<button type="button" class="vwz-l" data-vwz="cli">Envoyer les questions au client</button>':'<span></span>')+'<button type="button" class="vwz-s" data-vwz="x">Fermer</button></div>'}
 else{var i=I[k],q=P.Q[i],G=VGR.filter(function(g){return g[0]===q.g})[0]||VGR[1],li=vligne(q),fait=P.ok.indexOf(i)>=0;
  h='<div class="vwz-h"><div><b>À vérifier · '+(k+1)+' sur '+n+'</b><small>'+esc(G[1])+'</small></div>'+x+'</div><div class="vwz-p">'+I.map(function(_,j){return '<i class="'+(j<k?'ok':j===k?'cur':'')+'"></i>'}).join('')+'</div>'+
   '<div class="vwz-q '+(VWZ.d<0?'vwz-bk':'vwz-in')+'"><h3>'+esc(q.q)+'</h3>'+(q.r?'<span class="vchip'+(q.g==='prix'?' z':'')+'">'+esc(q.r)+'</span>':'')+(fait?'<p>✓ Déjà marqué « C\'est bon ».</p>':'')+
   '<div class="vwz-b"><button type="button" class="vwz-s" data-vwz="ok">✓ C\'est bon</button>'+(li?'<button type="button" class="vwz-m" data-vwz="mod">Modifier la ligne</button>':'')+'</div></div>'+
   '<div class="vwz-f">'+(k>0?'<button type="button" class="vwz-l" data-vwz="prev">← Retour</button>':'<span></span>')+'<button type="button" class="vwz-l" data-vwz="next">Plus tard →</button></div>'}
 o.innerHTML=h;VWZ.d=0}
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-vwzgo],[data-vwz]');if(!t)return;var P=vwzPts();if(!P)return;
 if(t.hasAttribute('data-vwzgo')){e.preventDefault();if(!P.R.length)return;VWZ={I:P.R.slice(),k:0,d:1};vwzShow();return}
 var a=t.getAttribute('data-vwz');if(!VWZ)return;
 if(a==='x'){VWZ=null;vwzShow();vdvRetour();return}
 if(a==='prev'){VWZ.k=Math.max(0,VWZ.k-1);VWZ.d=-1;vwzShow();return}
 if(a==='next'){VWZ.k++;VWZ.d=1;vwzShow();return}
 if(a==='ok'){var i=VWZ.I[VWZ.k],ok=P.ok.filter(function(z){return z!==i});ok.push(i);lsS(vokCle(P.p),ok);var c=$('#vov-b [data-vok="'+i+'"]');if(c)c.checked=true;vverifMaj();VWZ.k++;VWZ.d=1;setTimeout(vwzShow,160);return}
 if(a==='mod'){var j=VWZ.I[VWZ.k],r=$('#vov-b [data-vok="'+j+'"]'),m=r&&r.parentNode.querySelector('.vmod2');VWZ=null;vwzShow();if(m)m.click();return}
 if(a==='cli'){VWZ=null;vwzShow();var g=$('#vov-b details.vgrp[data-vgrp="cli"]'),d=$('#vov-b details.vmsg');if(g)g.open=true;if(d){d.open=true;d.scrollIntoView({block:'center',behavior:'smooth'})}return}});
(function(){var s=document.createElement('style');s.textContent='#vwz{position:fixed;z-index:9000;left:50%;bottom:12px;transform:translateX(-50%);width:min(420px,calc(100% - 24px));max-height:min(80vh,620px);overflow:auto;display:grid;gap:10px;padding:14px 16px;border-radius:22px;background:var(--bg,#ECEEF2);color:var(--fg);border:1px solid var(--line);box-shadow:0 18px 44px -12px rgba(11,18,38,.4)}#vwz[hidden]{display:none}@media (min-width:900px){#vwz{left:auto;right:20px;transform:none;bottom:20px}}'+
 '.vwz-h{display:flex;align-items:center;gap:10px}.vwz-h>div{flex:1;min-width:0}.vwz-h b{display:block;font:800 15px var(--f)}.vwz-h small{display:block;font:600 12px var(--f);color:var(--muted)}.vwz-x{flex:none;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--muted);font:700 16px var(--f);cursor:pointer}'+
 '.vwz-p{display:flex;gap:4px}.vwz-p i{flex:1;height:4px;border-radius:2px;background:var(--line)}.vwz-p i.ok{background:var(--acc,#262628)}.vwz-p i.cur{background:var(--laiton,#A8823F)}'+
 '.vwz-q{display:grid;gap:10px}.vwz-q h3{margin:2px 0 0;font:800 19px/1.25 var(--f)}.vwz-q p{margin:0;color:var(--muted);font:600 14px/1.4 var(--f)}.vwz-q .vchip{justify-self:start}'+
 '.vwz-b{display:grid;gap:8px}.vwz-s,.vwz-m{appearance:none;cursor:pointer;min-height:48px;border-radius:14px;font:800 15px var(--f);padding:0 18px}.vwz-s{border:0;background:var(--acc,#262628);color:var(--bg,#fff)}.vwz-m{border:1px solid var(--line);background:var(--card);color:var(--fg)}'+
 '.vwz-f{display:flex;justify-content:space-between;align-items:center;gap:10px}.vwz-l{appearance:none;border:0;background:none;color:var(--fg);font:700 14px var(--f);text-decoration:underline;cursor:pointer;padding:8px 2px}.vwz-f .vwz-s{min-height:44px}'+
 '.vwz-in>*{animation:vwzi .4s cubic-bezier(.22,1,.36,1) both}.vwz-bk>*{animation:vwzb .4s cubic-bezier(.22,1,.36,1) both}@keyframes vwzi{from{opacity:0;transform:translateX(24px)}}@keyframes vwzb{from{opacity:0;transform:translateX(-24px)}}@media (prefers-reduced-motion:reduce){.vwz-in>*,.vwz-bk>*{animation:none}}'+
 '.vwz-go{width:100%;margin:6px 0 4px;min-height:48px;background:var(--acc,#262628)!important;color:var(--bg,#fff)!important}';document.head.appendChild(s)})();
})();
