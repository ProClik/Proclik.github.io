/* CONTRÔLE AUTOMATIQUE du nouvel Espace (?v2=1) — Cyril 26/12 : « que l'amélioration de l'Espace soit plus rapide et plus fiable,
   comme les grandes applis ». Lancé par .github/workflows/controle-espace.yml à chaque PR qui touche espace-depart/.

   Pour UNE taille d'écran et UNE ambiance :
   A. ce qui CHANGE à l'écran : on ouvre la version de la PR (TETE), et sur chaque écran du parcours on compare les styles
      calculés de chaque élément avec les feuilles de style de la PR puis avec celles en ligne (BASE), sur la même page.
      Les écrans qui changent sont photographiés avant / après (dossier de sortie).
   C. ce que le CODE change : sur chaque écran, les textes visibles du nouvel Espace et leur place (à 4 px près), PR contre en ligne.
      Les écrans dont le contenu change sont photographiés avant / après (« contenu »). Pas bloquant : à regarder.
   D. l'ouverture : images pendant les 3,5 premières secondes (téléphone moyen simulé), en ligne contre PR. Pour information.
   B. les RÈGLES de Cyril : sur chaque écran, version en ligne ET version de la PR :
      - « defile »         une page ou une feuille qui défile (aucune page ne défile)
      - « deborde-ecran »  quelque chose qui sort de l'écran sur le côté
      - « deborde-bloc »   un texte, une icône ou un bouton qui dépasse de son bloc
      - « chevauche »      deux textes d'une même ligne qui se chevauchent
      - « pas-charge »     l'Espace ne s'est pas chargé (écran « Connexion trop faible »)
      - « erreur »         une erreur JavaScript
      Seules les fautes NOUVELLES (absentes de la version en ligne) font échouer le contrôle : les anciennes sont listées à part.

   node controle.js LARGEUR HAUTEUR AMBIANCE DOSSIER       (BASE=http://localhost:8101 TETE=http://localhost:8102) */
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path');
const [W,H,AMB,OUT]=process.argv.slice(2);
const BASE=process.env.BASE||'http://localhost:8101',TETE=process.env.TETE||'http://localhost:8102';
const NOM=`${W}x${H}-${AMB}`;fs.mkdirSync(OUT,{recursive:true});
const HEURE=new Date('2026-12-26T09:00:00');

const PROPS=['font-size','font-weight','line-height','letter-spacing','font-family','border-top-left-radius','border-top-right-radius','border-bottom-left-radius','border-bottom-right-radius','box-shadow','color','background-color','background-image','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-bottom','margin-left','margin-right','width','height','gap','border-top-width','border-top-color','border-bottom-color','opacity','filter','stroke-width','stroke','fill','top','left','transform','backdrop-filter','text-shadow','display','visibility'];

/* ---------- les règles de Cyril, calculées dans la page ---------- */
function regles(){
  const vw=innerWidth,vh=innerHeight,F=[];
  const vu=e=>{if(!e.isConnected)return false;const r=e.getBoundingClientRect();if(r.width<1||r.height<1)return false;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0)return false;
    return r.right>0&&r.left<vw&&r.bottom>0&&r.top<vh};
  const nom=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;const c=typeof e.className==='string'?e.className.trim().split(/\s+/).filter(x=>x&&!/^pch-/.test(x)).slice(0,2).join('.'):'';if(c)s+='.'+c;
    const p=e.closest('[class*="v2-"]');if(p&&p!==e){const pc=(p.className||'').split(/\s+/).find(x=>/^v2-/.test(x));if(pc)s=pc+' › '+s}return s};
  const txt=e=>(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,40);
  const add=(r,e,d)=>F.push({r,el:nom(e),t:txt(e),d});
  /* ce qui est montré : la page du milieu et les fenêtres ouvertes du nouvel Espace */
  const zones=[...document.querySelectorAll('#v2 .v2-pg:not([hidden]),#v2 .v2-rsw,#v2 .v2-lgw,#v2 .v2-fmw,#v2 .v2-tvw,#v2 .v2-pdw:not([hidden]),#v2 .v2-cfw:not([hidden]),.v2-mc.on,#v2 .vl-sh')].filter(z=>{const r=z.getBoundingClientRect();return vu(z)&&r.left>-2&&r.right<vw+2});
  /* 0. l'Espace s'est bien chargé (sinon l'écran « Connexion trop faible » le cache) */
  const casse=document.getElementById('pc-casse');if(casse&&vu(casse))add('pas-charge',casse,'l\'Espace ne s\'est pas chargé : '+(window.PCMANQUE||[]).join(', '));
  /* 1. rien ne défile */
  if(document.scrollingElement.scrollHeight>vh+2)add('defile',document.documentElement,'la page entière : '+document.scrollingElement.scrollHeight+' px pour '+vh);
  zones.forEach(z=>{[z,...z.querySelectorAll('*')].forEach(e=>{const s=getComputedStyle(e);if(!/(auto|scroll)/.test(s.overflowY))return;if(e.scrollHeight-e.clientHeight>2&&vu(e))add('defile',e,(e.scrollHeight-e.clientHeight)+' px de trop')})});
  /* 2. rien ne sort de l'écran, 3. rien ne dépasse de son bloc */
  zones.forEach(z=>z.querySelectorAll('b,span,small,i,em,strong,svg,button,input,textarea,label,p,h1,h2,h3').forEach(e=>{
    if(!vu(e))return;const r=e.getBoundingClientRect();
    if(r.right>vw+1||r.left<-1)add('deborde-ecran',e,Math.round(r.left)+' → '+Math.round(r.right)+' px');
    const bloc=e.parentElement&&e.parentElement.closest('.v2-cd,.v2-l,.v2-o,.vl-r,.fm-r,.fm-c,.fm-f,.vl-b,.vl-card,.fm-card,.vl-seg>button,.v2-hd');
    if(!bloc||bloc===e)return;let clip=false;for(let a=e.parentElement;a&&a!==bloc.parentElement;a=a.parentElement){const s=getComputedStyle(a);if(a!==bloc&&/(hidden|clip)/.test(s.overflowX+s.overflowY)){clip=true;break}}
    if(clip)return;const B=bloc.getBoundingClientRect();
    /* 2/1/2027 : une ligne d'une liste qui défile dans son bloc (overflow auto/scroll) n'en « dépasse » pas en hauteur : elle est juste plus bas dans le défilement, cachée par le bloc.
       On continue de signaler ce qui sort sur les côtés, et tout débordement d'un bloc qui ne défile pas. */
    const sb=getComputedStyle(bloc);if(/(auto|scroll)/.test(sb.overflowY)&&r.left>=B.left-1.5&&r.right<=B.right+1.5)return;
    if(r.left<B.left-1.5||r.right>B.right+1.5||r.top<B.top-1.5||r.bottom>B.bottom+1.5)add('deborde-bloc',e,'sort de '+nom(bloc)+' de '+Math.round(Math.max(B.left-r.left,r.right-B.right,B.top-r.top,r.bottom-B.bottom))+' px')}));
  /* 4. deux textes d'une même ligne ne se chevauchent pas */
  const boite=n=>{const g=document.createRange();g.selectNodeContents(n);const L=[...g.getClientRects()].filter(r=>r.width>0&&r.height>0);if(!L.length)return null;
    let b=L.reduce((a,r)=>({left:Math.min(a.left,r.left),right:Math.max(a.right,r.right),top:Math.min(a.top,r.top),bottom:Math.max(a.bottom,r.bottom)}));
    /* un texte coupé par « … » ou caché par son bloc : on ne garde que la partie visible */
    for(let a=n;a&&a!==document.body;a=a.parentElement){const s=getComputedStyle(a);if(/(hidden|clip)/.test(s.overflowX+s.overflowY)){const c=a.getBoundingClientRect();
      b={left:Math.max(b.left,c.left),right:Math.min(b.right,c.right),top:Math.max(b.top,c.top),bottom:Math.min(b.bottom,c.bottom)}}}
    return b.right-b.left>0&&b.bottom-b.top>0?b:null};
  zones.forEach(z=>z.querySelectorAll('.v2-l,.v2-hd,.v2-hero,.vl-r,.fm-r,.v2-ong,.vl-seg,.vl-ft,.v2-haut,.v2-5j').forEach(l=>{
    if(!vu(l))return;const T=[...l.querySelectorAll('*')].filter(e=>vu(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>({e,b:boite(e)})).filter(x=>x.b);
    for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i],c=T[j];if(a.e.contains(c.e)||c.e.contains(a.e))continue;
      const w=Math.min(a.b.right,c.b.right)-Math.max(a.b.left,c.b.left),h=Math.min(a.b.bottom,c.b.bottom)-Math.max(a.b.top,c.b.top);
      /* les boîtes de texte comptent un peu d'air au-dessus et au-dessous des lettres : il faut qu'elles se mangent pour de vrai */
      const hm=Math.min(a.b.bottom-a.b.top,c.b.bottom-c.b.top);if(w>2&&h>Math.max(2,hm*.5))add('chevauche',a.e,'« '+txt(a.e)+' » sur « '+txt(c.e)+' »')}}));
  return F;
}

/* ---------- C. le contenu du nouvel Espace (textes et places), pour voir ce que le CODE change, pas seulement les styles ---------- */
function contenu(){
  const vw=innerWidth,vh=innerHeight,L=[];
  const vu=e=>{const r=e.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<0||r.top>vh||r.right<0||r.left>vw)return null;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity===0)return null;return r};
  document.querySelectorAll('#v2 *, .v2-mc *, .vl-sh *').forEach(e=>{const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').replace(/\s+/g,' ').trim();
    if(!t&&e.tagName!=='svg'&&e.tagName!=='BUTTON')return;const r=vu(e);if(!r)return;
    L.push((t||e.tagName.toLowerCase())+' @'+Math.round(r.left/4)*4+','+Math.round(r.top/4)*4+' '+Math.round(r.width/4)*4+'x'+Math.round(r.height/4)*4)});
  return L;
}

/* ---------- le parcours : les mêmes écrans, dans le même ordre, pour la version en ligne et celle de la PR ---------- */
async function parcours(p,etat){
  const clic=(sel,t)=>p.evaluate(([sel,t])=>{const b=[...document.querySelectorAll(sel)].find(b=>b.getClientRects().length&&(!t||b.textContent.includes(t)||(b.getAttribute('aria-label')||'').includes(t)));if(b){b.click();return true}return false},[sel,t]);
  const ferme=async()=>{for(let k=0;k<3;k++){await clic('button[aria-label="Fermer"],button[aria-label="Réduire"],button[aria-label="Retour"],button[aria-label="Revenir"]');await p.waitForTimeout(300)}await p.keyboard.press('Escape').catch(()=>{})};
  const va=n=>p.evaluate(n=>{try{PCV2.aller(n);return true}catch(e){return false}},n);
  await etat('depart');
  for(const n of ['accueil','planning','devis','predevis','chantiers','clients','factures','depenses','produits','prix','cotes','plans','equipe','vehicules','reseaux']){await va(n);await etat('page-'+n)}
  for(const n of ['planning','devis','chantiers','clients','factures','reseaux']){
    await va(n);await p.waitForTimeout(400);
    if(await clic('#v2 button','Ouvrir en grand')||await clic('#v2 button','Agrandir'))await etat('grand-'+n);await ferme();
    await va(n);await p.waitForTimeout(300);if(await clic('#v2 .v2-l'))await etat('fiche-'+n);await ferme();
    await va(n);await p.waitForTimeout(300);if(await clic('#v2-plus'))await etat('plus-'+n);await ferme();
  }
  await va('reseaux');await p.waitForTimeout(400);
  if(await clic('#v2 .v2-l','Messages reçus')){await etat('reseaux-messages');if(await clic('#v2 .v2-l'))await etat('reseaux-message')}await ferme();
  await va('accueil');await p.waitForTimeout(300);
  if(await clic('#v2 .v2-ju'))await etat('mon-compte');await ferme();
}

/* D. l'ouverture : combien d'images pendant les 3,5 premières secondes sur un téléphone moyen (processeur ralenti 4 fois),
   version en ligne contre PR. Pour information (la machine de GitHub n'est pas un iPhone) : on compare les deux, pas le chiffre seul. */
async function ouverture(b,url){const R=[];
  for(let n=0;n<3;n++){const c=await b.newContext({viewport:{width:+W,height:+H}});const p=await c.newPage();
    const s=await c.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:4});
    await p.addInitScript(()=>{window.__F=[];const f=t=>{__F.push(t);if(t<4000)requestAnimationFrame(f)};requestAnimationFrame(f)});
    await p.goto(url+'/espace-depart/?v2=1');await p.waitForTimeout(5000);
    const F=await p.evaluate(()=>__F);let gel=0;for(let i=1;i<F.length;i++)if(F[i]<3500)gel=Math.max(gel,F[i]-F[i-1]);
    R.push({images:F.filter(t=>t<3500).length,gel:Math.round(gel)});await c.close()}
  const med=k=>R.map(x=>x[k]).sort((a,b)=>a-b)[1];return {images:med('images'),gel:med('gel')}}

async function ouvre(b,url,err){
  const p=await b.newPage({viewport:{width:+W,height:+H},deviceScaleFactor:1});
  p.on('pageerror',e=>{if(!/ResizeObserver/.test(e.message))err.push(e.message.slice(0,200))});
  await p.clock.setFixedTime(HEURE);
  await p.addInitScript(([a])=>{let x=12345;Math.random=()=>{x=(x*16807)%2147483647;return (x-1)/2147483646};
    try{localStorage.setItem('pc@proclik-test:pc-v2-amb',JSON.stringify({a}))}catch(e){}},[AMB]);
  await p.goto(url+'/espace-depart/?v2=1',{waitUntil:'load'});await p.waitForTimeout(3500);
  for(let k=0;k<3;k++){await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Passer'&&b.offsetParent);b&&b.click()});await p.waitForTimeout(500)}
  await p.addStyleTag({content:'*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}'});
  return p;
}

/* compare, sur la même page, les styles calculés avec les feuilles de la PR puis avec celles en ligne */
async function changements(p,photo){
  return p.evaluate(async([PROPS,BASE,photo])=>{
    const E=[...document.querySelectorAll('html, html *')].filter(e=>!['SCRIPT','STYLE','LINK','META','HEAD','TITLE','NOSCRIPT'].includes(e.tagName));
    const grab=()=>E.map(e=>{const a=getComputedStyle(e),b=getComputedStyle(e,'::before'),c=getComputedStyle(e,'::after');
      return PROPS.map(q=>a.getPropertyValue(q)).join('|')+'§'+['content','font-size','border-top-left-radius','box-shadow','background-color','width','height'].map(q=>b.getPropertyValue(q)+'/'+c.getPropertyValue(q)).join('|')});
    const L=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>l.href.startsWith(location.origin)&&!l.disabled);
    const n1=grab(),C=[];
    await Promise.all(L.map(l=>new Promise(res=>{const u=new URL(l.href);const c=document.createElement('link');c.rel='stylesheet';c.href=BASE+u.pathname+u.search;c.onload=res;c.onerror=()=>{c.remove();res()};l.after(c);C.push(c)})));
    L.forEach(l=>l.disabled=true);await document.fonts.ready;
    const a=grab();
    L.forEach(l=>l.disabled=false);C.forEach(c=>c.remove());await document.fonts.ready;
    const n2=grab();const out=[];
    E.forEach((e,i)=>{if(!e.isConnected||n1[i]===a[i]||n2[i]===a[i])return;const A=n1[i].split(/[|§]/),B=a[i].split(/[|§]/),d=[];
      A.forEach((v,j)=>{if(v!==B[j])d.push(v+' (avant '+B[j]+')')});out.push(e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+'.'+(typeof e.className==='string'?e.className.trim().split(/\s+/).slice(0,2).join('.'):'')+' : '+d.slice(0,3).join(' ; '))});
    return out;
  },[PROPS,BASE,photo]);
}
async function photoAvant(p,fichier){
  await p.evaluate(async BASE=>{const L=[...document.querySelectorAll('link[rel=stylesheet]')].filter(l=>l.href.startsWith(location.origin)&&!l.disabled);window.__L=L;window.__C=[];
    await Promise.all(L.map(l=>new Promise(res=>{const u=new URL(l.href);const c=document.createElement('link');c.rel='stylesheet';c.href=BASE+u.pathname+u.search;c.onload=res;c.onerror=()=>{c.remove();res()};l.after(c);__C.push(c)})));
    L.forEach(l=>l.disabled=true);await document.fonts.ready},BASE);
  await p.waitForTimeout(150);await p.screenshot({path:fichier});
  await p.evaluate(async()=>{__L.forEach(l=>l.disabled=false);__C.forEach(c=>c.remove());await document.fonts.ready});await p.waitForTimeout(100);
}

(async()=>{
  const b=await chromium.launch();const SIG={tete:{},base:{}},PHOTO={};const R={config:NOM,contenu:{},ecrans:{},fautes:{tete:[],base:[]},erreurs:{tete:[],base:[]}};
  /* A + B pour la version de la PR */
  const pt=await ouvre(b,TETE,R.erreurs.tete);
  await parcours(pt,async nom=>{
    await pt.waitForTimeout(650);
    let ch=await changements(pt);
    if(ch.length){await pt.waitForTimeout(800);const ch2=new Set(await changements(pt));ch=ch.filter(x=>ch2.has(x))}  /* seulement ce qui change pour de vrai, deux fois de suite */
    const f=await pt.evaluate(regles);SIG.tete[nom]=await pt.evaluate(contenu);
    f.forEach(x=>R.fautes.tete.push({ecran:nom,...x}));
    R.ecrans[nom]={changements:ch.length,exemples:ch.slice(0,8)};
    PHOTO[nom]=await pt.screenshot();
    if(ch.length){await pt.screenshot({path:path.join(OUT,`${NOM}-${nom}-apres.png`)});await photoAvant(pt,path.join(OUT,`${NOM}-${nom}-avant.png`))}
    else if(f.length)await pt.screenshot({path:path.join(OUT,`${NOM}-${nom}-faute.png`)});
  });
  await pt.close();
  /* B pour la version en ligne (pour ne signaler que les fautes nouvelles) */
  const pb=await ouvre(b,BASE,R.erreurs.base);
  await parcours(pb,async nom=>{await pb.waitForTimeout(650);(await pb.evaluate(regles)).forEach(x=>R.fautes.base.push({ecran:nom,...x}));
    const sb=await pb.evaluate(contenu);SIG.base[nom]=sb;const st=SIG.tete[nom];
    if(st){const A=new Set(sb),B=new Set(st),moins=sb.filter(x=>!B.has(x)),plus=st.filter(x=>!A.has(x));
      if(moins.length||plus.length){R.contenu[nom]={avant:moins.slice(0,6),apres:plus.slice(0,6),n:moins.length+plus.length};await pb.screenshot({path:path.join(OUT,`${NOM}-${nom}-contenu-avant.png`)})}}});
  await pb.close();
  for(const nom of Object.keys(R.contenu))if(PHOTO[nom])fs.writeFileSync(path.join(OUT,`${NOM}-${nom}-contenu-apres.png`),PHOTO[nom]);
  R.ouverture={base:await ouverture(b,BASE),tete:await ouverture(b,TETE)};
  /* catalogue des briques : photo de la PR (et d'avant s'il existe en ligne) */
  for(const [u,s] of [[TETE,'apres'],[BASE,'avant']]){const p=await b.newPage({viewport:{width:+W,height:+H}});
    const r=await p.goto(`${u}/espace-depart/catalogue-v2.html?cadre=1&amb=${AMB==='jour'?'jour':AMB}`).catch(()=>null);
    if(r&&r.ok()){await p.waitForTimeout(1200);await p.screenshot({path:path.join(OUT,`${NOM}-catalogue-${s}.png`),fullPage:true})}await p.close()}
  await b.close();
  const cle=f=>f.ecran+'|'+f.r+'|'+f.el+'|'+f.t;const vieux=new Set(R.fautes.base.map(cle));
  R.nouvelles=R.fautes.tete.filter(f=>!vieux.has(cle(f)));
  R.anciennes=R.fautes.tete.filter(f=>vieux.has(cle(f)));
  const ve=new Set(R.erreurs.base);R.erreursNouvelles=[...new Set(R.erreurs.tete)].filter(e=>!ve.has(e));
  fs.writeFileSync(path.join(OUT,`${NOM}.json`),JSON.stringify(R,null,1));
  const nch=Object.values(R.ecrans).filter(e=>e.changements).length;
  console.log(`${NOM} : ouverture ${R.ouverture.base.images} → ${R.ouverture.tete.images} images (gel ${R.ouverture.base.gel} → ${R.ouverture.tete.gel} ms), ${Object.keys(R.ecrans).length} écrans, ${nch} qui changent de style, ${Object.keys(R.contenu).length} de contenu, ${R.nouvelles.length} faute(s) nouvelle(s), ${R.anciennes.length} ancienne(s), ${R.erreursNouvelles.length} erreur(s) JS nouvelle(s)`);
  R.nouvelles.slice(0,20).forEach(f=>console.log('  NOUVELLE',f.ecran,f.r,f.el,f.t,f.d));
  process.exitCode=(R.nouvelles.length||R.erreursNouvelles.length)?1:0;
})().catch(e=>{console.error(e);process.exitCode=2});
