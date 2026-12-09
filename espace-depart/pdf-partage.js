/* ProClik · un PDF fabriqué dans l'appareil (jsPDF, lib/jspdf-4.2.1, licence MIT) puis envoyé avec le partage du téléphone.
   8/12 Cyril (règle : « tous les boutons doivent être branchés ») : « Envoyer à tous » du procès-verbal et « Envoyer au comptable »
   des Dépenses faisaient semblant. Maintenant :
   - iPhone / iPad / Android : la feuille de partage s'ouvre avec le PDF (Mail, Messages, WhatsApp, Enregistrer dans Fichiers…) ;
   - ordinateur : le PDF s'enregistre et la messagerie s'ouvre avec le message déjà écrit (le PDF est à glisser dedans).
   La bibliothèque est chargée en avance (et gardée par la copie de l'appareil) : le PDF se fait tout de suite, même sans internet. */
(function(){
'use strict';
var d=document,LIB='../lib/jspdf-4.2.1/jspdf.umd.min.js',P=null;
function charge(){if(window.jspdf)return Promise.resolve();if(P)return P;
 P=new Promise(function(ok,ko){var s=d.createElement('script');s.src=LIB;s.onload=function(){ok()};s.onerror=function(){P=null;ko(new Error('PDF indisponible'))};d.head.appendChild(s)});return P}
function mobile(){return /iP(hone|ad|od)|Android/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)}
function toast(a,b){if(window.PCX&&PCX.toast)PCX.toast(a,b||'')}
/* o = {nom, titre, texte, mail, sujet} ; renvoie une promesse : 'partage' | 'annule' | 'pc' | 'refuse' (Safari refuse si trop tard après l'appui) */
function partager(blob,o){var f=null;try{f=new File([blob],o.nom,{type:'application/pdf'})}catch(e){}
 if(f&&mobile()&&navigator.canShare&&navigator.canShare({files:[f]}))
  return navigator.share({files:[f],title:o.titre||o.nom,text:o.texte||''}).then(function(){return 'partage'},function(e){return e&&e.name==='AbortError'?'annule':'refuse'});
 var u=URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=o.nom;d.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},60000);
 if(o.mail!==false)setTimeout(function(){location.href='mailto:'+encodeURIComponent(o.mail||'').replace(/%40/g,'@')+'?subject='+encodeURIComponent(o.sujet||o.titre||'')+'&body='+encodeURIComponent((o.texte||'')+'\n\n(PDF joint : '+o.nom+')')},400);
 return Promise.resolve('pc')}
/* fabrique puis partage ; si Safari refuse (préparation trop longue), le bouton garde le PDF : un 2e appui l'envoie */
function envoyer(bouton,fabrique,o){if(bouton&&bouton._pdf){var g=bouton._pdf;bouton._pdf=null;return partager(g.b,g.o).then(fin)}
 if(bouton)bouton.disabled=true;
 return charge().then(function(){return fabrique(window.jspdf.jsPDF)}).then(function(r){var oo=Object.assign({},o,r.o||{});return partager(r.blob,oo).then(function(x){if(x==='refuse'&&bouton){bouton._pdf={b:r.blob,o:oo};toast('Le PDF est prêt','Touchez encore le bouton pour l\'envoyer.')}return fin(x)})},
  function(){toast('PDF impossible','Réessayez dans un instant.');return 'erreur'}).then(function(x){if(bouton)bouton.disabled=false;return x});
 function fin(x){if(x==='pc')toast('PDF enregistré','Votre messagerie s\'ouvre : glissez-y le PDF.');return x}}
/* outils de mise en page communs (A4, police Helvetica, gris de l'Espace) */
function page(J){var doc=new J({unit:'pt',format:'a4',compress:true});doc.setFont('helvetica','normal');return doc}
window.PCPDF={charge:charge,partager:partager,envoyer:envoyer,page:page,nomFichier:function(t){return String(t||'document').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.pdf'},
 entreprise:function(){var a={},j=null,i={};try{a=JSON.parse(localStorage.getItem('pc-vrai-artisan')||'null')||{};j=localStorage.getItem('pc-vrai-jeton');i=(j&&j!=='null'?a.identite:JSON.parse(localStorage.getItem('pc-identite')||'null'))||{}}catch(e){}
  return {n:a.entreprise||i.entreprise||(window.PCSANSDEMO?'Votre entreprise':'Dupont Rénovation'),adr:[i.adresse,i.cp||i.codePostal,i.ville].filter(Boolean).join(' '),siret:i.siret||'',tel:i.telephone||i.tel||a.tel||'',mail:i.email||a.email||''}}};
/* chargée en avance, sans gêner l'ouverture de l'Espace */
setTimeout(function(){(window.requestIdleCallback||setTimeout)(function(){charge().catch(function(){})})},8000);
})();
