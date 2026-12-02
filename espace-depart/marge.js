/* 2/12 Cyril : « la marge finale après tout déduit, clairement affichée et visible, ici dans le pré-devis et de partout ».
   PCMARGE.ch(c) : ce qu'il reste à l'artisan sur un chantier = vendu HT − achats (factures fournisseur + dépenses matériaux du chantier)
   − frais (carburant, repas, outils… rattachés au chantier, trajets) − salariés (si connus). Tout en HT.
   PCMARGE.html(m) : la ligne verte « Il vous reste », comme sur le pré-devis ; la toucher ouvre le détail. */
(function(){'use strict';var X=window.PCX||{};
var r2=function(v){return Math.round(v*100)/100},num=function(s){return typeof s==='number'?s:parseFloat(String(s||'').replace(/\s/g,'').replace(',','.'))||0};
var eur=function(v){return (X.eur?X.eur(v):r2(v).toFixed(2).replace('.',',')+' €')};
function depHT(x){return x&&x.ttc?r2(x.ttc/(1+(+x.tva||0)/100)):0}
function ch(c){if(!c||!c.fin)return null;var id=c.id,D=(window.PCDEP&&PCDEP.liste()||[]).filter(function(x){return id&&x.ch===id});
 var fact=(c.reel||[]).reduce(function(s,r){return s+num(r[1])},0),dm=D.filter(function(x){return x.cat==='mat'}).reduce(function(s,x){return s+depHT(x)},0);
 var df=D.filter(function(x){return x.cat!=='mat'}).reduce(function(s,x){return s+depHT(x)},0),tr=(c.trajets||[]).reduce(function(s,t){return s+(+t.eur||0)},0);
 var sal=+c.sal||0,ht=+c.fin.ht||0,ach=r2(fact+dm),fr=r2(df+tr),reste=r2(ht-ach-fr-sal);
 return {ht:ht,ach:ach,frais:fr,sal:sal,reste:reste,pct:ht?Math.round(reste/ht*100):0,n:D.length,fini:c.st==='done'||!!c.closed}}
function somme(L){var m={ht:0,ach:0,frais:0,sal:0,reste:0,n:0};L.forEach(function(x){if(!x)return;['ht','ach','frais','sal','reste','n'].forEach(function(k){m[k]=r2(m[k]+x[k])})});m.pct=m.ht?Math.round(m.reste/m.ht*100):0;return m}
function cli(dos){var C=X.CH||{};return somme(Object.keys(C).filter(function(k){return C[k]&&C[k].dos===dos&&C[k].fin&&C[k].fin.ht}).map(function(k){return ch(C[k])}))}
function html(m,cle,sous){if(!m||!m.ht)return '';var neg=m.reste<0;
 return '<button type="button" class="pcm-reste'+(neg?' neg':'')+'" data-pcm="'+(cle||'')+'"><span><b>Il vous reste</b><small>'+(sous||'après achats, frais et salariés')+'</small></span>'+
  '<strong><span>'+eur(m.reste)+' <em>HT</em></span><small>'+m.pct+' % du prix HT</small></strong><i aria-hidden="true">›</i></button>'}
function detail(m,titre,c){var L=[['Vendu HT',m.ht,1],['Achats (matériaux, factures fournisseur)',-m.ach],['Frais (carburant, repas, outils, trajets)',-m.frais],['Salariés',-m.sal]];
 return '<div class="card pcm-d">'+L.map(function(l){return '<div class="pcm-l"><span>'+l[0]+'</span><b>'+(l[2]?'':'− ')+eur(Math.abs(l[1]))+'</b></div>'}).join('')+
  '<div class="pcm-l pcm-t'+(m.reste<0?' neg':'')+'"><span>Il vous reste</span><b>'+eur(m.reste)+' HT · '+m.pct+' %</b></div></div>'+
  (c&&c.fact&&X.coutHTML?'<h3 class="pcm-h">Comparé au devis</h3><div class="card pcm-d">'+X.coutHTML(c,true)+'</div>':'')+'<p class="hint">Tout en HT. Les achats et les frais sont ceux rangés dans ce chantier (Dépenses et factures fournisseur) : '+(m.fini?'chiffre définitif.':'le chiffre se met à jour à chaque nouvelle dépense.')+(m.sal?'':' Salariés : rien de compté pour l\'instant.')+'</p>'}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pcm]');if(!b||!X.xopen)return;var k=b.getAttribute('data-pcm'),m,t;
 var c=null;if(/^cli:/.test(k)){m=cli(k.slice(4));t='Tous ses chantiers'}else{c=(X.CH||{})[k];m=ch(c);t=c?c.n:''}
 if(!m)return;X.xopen('Il vous reste',t,detail(m,t,c),'<button class="btn go" data-xclose>Fermer</button>',null,!!(document.getElementById('xsheet')||{classList:{contains:function(){}}}).classList.contains('on'))});
window.PCMARGE={ch:ch,cli:cli,somme:somme,html:html};})();
