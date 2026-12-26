/* 12/12 Cyril (« J'aime bien la façon de prendre des photos qu'il y a sur Claude… c'est top, c'est bon pour moi »)
   BRIQUE COMMUNE « Ajouter des photos » : partout où l'Espace ouvre le choix des fichiers pour des images, un panneau monte du bas :
   - une rangée (seulement s'il y en a) : les dernières photos prises avec l'Espace (à cocher, plusieurs d'un coup) ;
     une page web ne peut pas lire la galerie du téléphone (iPhone, Android, PC) : seulement ce que l'Espace a pris lui-même ;
   - Appareil photo : l'appareil de l'Espace dans le panneau (reste ouvert, plusieurs photos de suite) ;
   - Photos : le choix du téléphone (plusieurs d'un coup) ; Fichiers : PDF, documents (si l'endroit les accepte) ;
   - sur ordinateur : on peut glisser les fichiers dans le panneau ; sans appareil photo, la ligne Appareil photo n'est pas montrée.
   Rien ne change pour la page qui a demandé les fichiers : elle reçoit les fichiers comme avant (événement change sur son champ),
   donc l'envoi au serveur et la mise en attente hors ligne restent les siens. */
(function(){
var d=document,W=window,CLE='pc-recents',MAX=6,camDispo=null,OUV=null;
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function S(p){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'}
var IC={cam:S('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.3-2h5.2l1.3 2h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.4"/>'),
 pho:S('<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 15.5l-5-5-8.5 9"/>'),
 fic:S('<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4l2 2h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
 x:S('<path d="M6 6l12 12M18 6L6 18"/>'),go:S('<path d="M9 5l7 7-7 7"/>')};

/* ---- dernières photos prises avec l'Espace (gardées sur l'appareil, 8 au plus) ---- */
function lire(){try{return JSON.parse(localStorage.getItem(CLE)||'[]')||[]}catch(_){return []}}
function ecrire(L){for(var k=L.length;k>0;k--){try{localStorage.setItem(CLE,JSON.stringify(L.slice(0,k)));return}catch(_){}}}
/* 12/12 : chaque photo garde le chantier d'où elle vient (rangée : « Ce chantier » d'abord) ; copie réduite à 1024 px pour rester léger */
function chCourant(){try{return W.PCCH&&PCCH.cur&&PCCH.cur()}catch(_){return null}}
function garde(u,ch,n){if(!u||typeof u!=='string'||u.indexOf('data:image')!==0)return;if(ch==null){var k=chCourant();if(k){ch=k.id;n=k.n}}
 var im=new Image();im.onload=function(){var s=Math.min(1,1024/Math.max(im.width,im.height)),c=d.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  var v;try{v=c.toDataURL('image/jpeg',.78)}catch(_){return}var L=lire().filter(function(x){return x.o!==u&&x.u!==v});L.unshift({u:v,o:u.length<200?u:u.slice(-120),t:Date.now(),ch:ch==null?null:String(ch),n:n||''});ecrire(L.slice(0,MAX))};im.src=u}
function gardeFichier(f){if(!f||!/^image\//.test(f.type||''))return;var k=chCourant(),r=new FileReader();r.onload=function(){garde(r.result,k?k.id:null,k?k.n:'')};r.readAsDataURL(f)}
function enFichier(u,i){var p=u.split(','),b=atob(p[1]),n=b.length,a=new Uint8Array(n);while(n--)a[n]=b.charCodeAt(n);var t=(p[0].match(/:(.*?);/)||[])[1]||'image/jpeg';
 try{return new File([a],'photo-'+(i+1)+'.jpg',{type:t})}catch(_){var bl=new Blob([a],{type:t});bl.name='photo-'+(i+1)+'.jpg';return bl}}

/* ---- un appareil photo est-il là ? (ordinateur sans caméra : pas de ligne Appareil photo) ---- */
function verifCam(){if(camDispo!==null)return;camDispo=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
 try{navigator.mediaDevices.enumerateDevices().then(function(L){var v=L.some(function(x){return x.kind==='videoinput'});if(!v&&L.length)camDispo=false})}catch(_){}}

/* ---- donner les fichiers au champ de la page, comme si on les avait choisis ---- */
function livre(inp,F){if(!F.length)return;var ok=false;try{var dt=new DataTransfer();F.forEach(function(f){dt.items.add(f)});inp.files=dt.files;ok=true}catch(_){}
 if(!ok){try{Object.defineProperty(inp,'files',{configurable:true,get:function(){return F}})}catch(_){}}
 inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));
 setTimeout(function(){try{inp.value=''}catch(_){}},0)}
function passe(inp,accept,cap){var a0=inp.accept,c0=inp.getAttribute('capture');inp.accept=accept;if(cap)inp.setAttribute('capture',cap);else inp.removeAttribute('capture');
 inp._pcPasse=1;try{inp.click()}finally{inp._pcPasse=0}setTimeout(function(){inp.accept=a0;if(c0!=null)inp.setAttribute('capture',c0);else inp.removeAttribute('capture')},400)}

/* ---- l'appareil de l'Espace, dans le panneau ---- */
function appareil(inp,titre){if(inp._pcCam){fermer();inp._pcCam();return}
 if(!W.PCCAMDOC||!PCCAMDOC.ok()){passe(inp,'image/*',inp.getAttribute('capture')||'environment');return}
 var F=[],un=!inp.multiple,fac=inp.getAttribute('capture')==='user'?'user':'environment';fermer();
 PCCAMDOC.ouvrir({titre:titre||'Photos',photo:true,un:un,facing:fac,prise:function(f){F.push(f);gardeFichier(f)},fin:function(){if(F.length)livre(inp,F)}})}

function fermer(){if(!OUV)return;var o=OUV;OUV=null;d.removeEventListener('keydown',o.kb);
 /* 12/12 19h10 : le panneau redescend en douceur (comme dans Claude) au lieu de disparaître d'un coup */
 var gd=innerWidth>700;o.el.style.pointerEvents=o.dim.style.pointerEvents='none';o.el.style.transition='transform .32s cubic-bezier(.32,.72,0,1),opacity .2s';o.dim.style.transition='opacity .3s';
 o.el.style.transform=gd?'':'translateY(100%)';if(gd)o.el.style.opacity='0';o.dim.style.opacity='0';setTimeout(function(){o.el.remove();o.dim.remove()},330)}
function trucs(a){a=(a||'').toLowerCase();var img=!a||/image|\.jpe?g|\.png|\.heic/.test(a),aut=!a||a.split(',').some(function(x){x=x.trim();return x&&!/^image\//.test(x)&&!/^\.(jpe?g|png|heic|heif|webp|gif)$/.test(x)});return {img:img,aut:aut}}

function ouvrir(inp){verifCam();fermer();
 /* un champ « prendre une photo » (capture) : l'appareil de l'Espace tout de suite, dans le panneau, sans étape en plus */
 if(inp.hasAttribute('capture')&&camDispo!==false&&!inp._pcCam&&W.PCCAMDOC&&PCCAMDOC.ok()){appareil(inp,inp._pcTitre||'Prendre une photo');return}
var acc=inp.getAttribute('accept')||'',T=trucs(acc),multi=!!inp.multiple,titre=inp._pcTitre||(T.img?'Ajouter des photos':'Ajouter des fichiers');
 var cam=T.img&&camDispo!==false,R=T.img?lire().filter(function(x){return !(inp._pcSans&&inp._pcSans(x.o||x.u))&&!(inp._pcSansCh!=null&&x.ch===String(inp._pcSansCh))}):[],sel=[];
 /* 12/12 Cyril : les photos du chantier ouvert en premier, puis les autres */
 var K=chCourant(),R1=K?R.filter(function(x){return x.ch===String(K.id)}):[],R2=R.filter(function(x){return R1.indexOf(x)<0});R=R1.concat(R2);
 function vig(x){var i=R.indexOf(x);return '<button type="button" class="aj-v" data-aji="'+i+'" aria-pressed="false" aria-label="Photo '+(i+1)+'"><img src="'+x.u+'" alt=""><span class="aj-ck"></span></button>'}
 var RANG=R1.length?'<div class="aj-t">Ce chantier · '+esc(K.n)+'</div><div class="aj-s">'+R1.map(vig).join('')+'</div>'+(R2.length?'<div class="aj-t">Autres chantiers</div><div class="aj-s">'+R2.map(vig).join('')+'</div>':''):
  (R.length?'<div class="aj-t">Dernières photos prises avec l’Espace</div><div class="aj-s">'+R.map(vig).join('')+'</div>':'');
 var dim=d.createElement('div');dim.id='aj-dim';var el=d.createElement('div');el.id='aj-m';el.setAttribute('role','dialog');el.setAttribute('aria-label',titre);
 var pc=!('ontouchstart' in W)&&matchMedia('(pointer:fine)').matches;
 el.innerHTML='<div class="aj-gr" aria-hidden="true"></div><div class="aj-hd"><b>'+esc(titre)+'</b><button type="button" class="aj-x" aria-label="Fermer">'+IC.x+'</button></div>'+
  RANG+
  '<div class="aj-g">'+(cam?'<button type="button" class="aj-r" data-ajcam><span class="aj-i">'+IC.cam+'</span><span class="aj-tx"><b>Appareil photo</b><small>'+(!(W.PCCAMDOC&&PCCAMDOC.ok())?'Avec l’appareil du téléphone':multi?'Plusieurs photos de suite':'Prendre la photo')+'</small></span>'+IC.go+'</button>':'')+
  (T.img?'<button type="button" class="aj-r" data-ajpho><span class="aj-i">'+IC.pho+'</span><span class="aj-tx"><b>Photos</b><small>'+(multi?'Celles de l’appareil, plusieurs d’un coup':'Celles de l’appareil')+'</small></span>'+IC.go+'</button>':'')+
  (T.aut?'<button type="button" class="aj-r" data-ajfic><span class="aj-i">'+IC.fic+'</span><span class="aj-tx"><b>Fichiers</b><small>'+(pc?'PDF, documents… ou glissez-les ici':'PDF, documents reçus par mail')+'</small></span>'+IC.go+'</button>':'')+'</div>'+
  '<button type="button" class="aj-ok" hidden></button>';
 /* 26/12 nouvel Espace (?v2=1) : il est hors de body, au-dessus : le panneau s'y pose aussi, sinon il reste caché dessous */
 var R0=d.documentElement,box=R0.classList.contains('v2')&&!R0.classList.contains('v2-fen')?R0:d.body;if(box!==d.body){try{el.style.fontFamily=getComputedStyle(d.body).fontFamily}catch(_){}}
 box.appendChild(dim);box.appendChild(el);
 function maj(){var b=el.querySelector('.aj-ok'),k=sel.length;b.hidden=!k;b.textContent='Ajouter '+k+' photo'+(k>1?'s':'')}
 function kb(e){if(e.key==='Escape')fermer()}d.addEventListener('keydown',kb);OUV={el:el,dim:dim,kb:kb};
 dim.addEventListener('click',fermer);
 /* les choix qui ouvrent le choix du téléphone doivent partir du doigt lui-même (iPhone) : touchend, sinon clic */
 function act(t){if(!t)return;
  if(t.classList.contains('aj-x')){fermer();return}
  if(t.hasAttribute('data-ajcam')){appareil(inp,inp._pcTitre||titre);return}
  if(t.hasAttribute('data-ajpho')){fermer();passe(inp,'image/*',null);return}
  if(t.hasAttribute('data-ajfic')){fermer();passe(inp,acc||'*/*',null);return}
  if(t.hasAttribute('data-aji')){var i=+t.dataset.aji,p=sel.indexOf(i);if(p<0){if(!multi)sel=[];sel.push(i)}else sel.splice(p,1);
   [].forEach.call(el.querySelectorAll('[data-aji]'),function(x){var on=sel.indexOf(+x.dataset.aji)>=0;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});maj();return}
  if(t.classList.contains('aj-ok')){var F=sel.map(function(i){return enFichier(R[i].u,i)});fermer();livre(inp,F)}}
 var x0=0,y0=0,der=0;
 el.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
 el.addEventListener('touchend',function(e){var t=e.changedTouches&&e.changedTouches[0],b=e.target.closest('button');if(!b||!t||Math.abs(t.clientX-x0)>12||Math.abs(t.clientY-y0)>12)return;if(e.cancelable)e.preventDefault();der=Date.now();act(b)},{passive:false});
 el.addEventListener('click',function(e){if(Date.now()-der<1500)return;act(e.target.closest('button'))});
 /* glisser la petite barre vers le bas = fermer */
 var g=el.querySelector('.aj-gr'),gy=null,gp=[];g.addEventListener('pointerdown',function(e){gy=e.clientY;gp=[[gy,Date.now()]];el.style.transition='none';try{g.setPointerCapture(e.pointerId)}catch(_){}});
 /* 12/12 19h10 : le panneau suit le doigt, puis se ferme ou revient en place selon la distance et l'élan */
 g.addEventListener('pointermove',function(e){if(gy==null||innerWidth>700)return;var dy=e.clientY-gy;el.style.transform='translateY('+(dy>0?dy:-Math.pow(-dy,.7))+'px)';dim.style.opacity=String(Math.max(0,1-Math.max(0,dy)/el.offsetHeight));gp.push([e.clientY,Date.now()]);if(gp.length>6)gp.shift()});
 function gfin(e){if(gy==null)return;var dy=e.clientY-gy,a=gp[0],v=(e.clientY-a[0])/Math.max(1,Date.now()-a[1]);gy=null;
  if(dy>el.offsetHeight*.45||v>.5||(innerWidth>700&&dy>40))return fermer();el.style.transition='transform .42s cubic-bezier(.32,.72,0,1)';el.style.transform='';dim.style.transition='opacity .3s';dim.style.opacity=''}
 g.addEventListener('pointerup',gfin);g.addEventListener('pointercancel',function(e){if(gy!=null){gp=[[gy,Date.now()]];e={clientY:gy};gfin(e)}});
 /* ordinateur : glisser des fichiers dans le panneau */
 el.addEventListener('dragover',function(e){e.preventDefault();el.classList.add('aj-dep')});el.addEventListener('dragleave',function(){el.classList.remove('aj-dep')});
 el.addEventListener('drop',function(e){e.preventDefault();el.classList.remove('aj-dep');var F=[].slice.call(e.dataTransfer&&e.dataTransfer.files||[]);if(!multi)F=F.slice(0,1);if(F.length){fermer();livre(inp,F)}})}

/* ---- on prend la main sur tous les champs fichier d'images de l'Espace ----
   - un champ ouvert par le code (input.click(), ex. boutonFichier) ;
   - un champ touché directement ou par son étiquette (label). */
function pourNous(inp){if(!inp||inp.type!=='file'||inp._pcPasse||inp.hasAttribute('data-direct'))return false;if(inp.closest&&inp.closest('#ch-cam,#aj-m'))return false;
 /* pages à part sans l'appareil de l'Espace : un champ « prendre une photo » ouvre l'appareil du téléphone directement (pas d'étape en plus) */
 if(inp.hasAttribute('capture')&&!(W.PCCAMDOC&&PCCAMDOC.ok()))return false;
 var a=(inp.getAttribute('accept')||'').toLowerCase();return !a||/image/.test(a)}
var clic0=HTMLInputElement.prototype.click;
HTMLInputElement.prototype.click=function(){if(pourNous(this)){ouvrir(this);return}return clic0.apply(this,arguments)};
d.addEventListener('click',function(e){var t=e.target,inp=null;if(t&&t.tagName==='INPUT')inp=t;else{var l=t&&t.closest&&t.closest('label');if(l)inp=l.control||l.querySelector('input[type=file]')}
 if(inp&&pourNous(inp)){e.preventDefault();e.stopPropagation();ouvrir(inp)}},true);

W.PCAJOUT={ouvrir:ouvrir,fermer:fermer,garde:garde,gardeFichier:gardeFichier};
})();
