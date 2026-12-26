/* Rassemble les résultats de toutes les tailles d'écran en un seul compte rendu lisible (résumé de la PR). node resume.js DOSSIER */
const fs=require('fs'),path=require('path');const D=process.argv[2];
const J=[];(function lire(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory())lire(p);else if(/\.json$/.test(f))J.push(JSON.parse(fs.readFileSync(p,'utf8')))}})(D);
J.sort((a,b)=>a.config.localeCompare(b.config,undefined,{numeric:true}));
const NOMS={'defile':'défile','deborde-ecran':'sort de l’écran','deborde-bloc':'dépasse de son bloc','chevauche':'se chevauchent','pas-charge':'Espace pas chargé'};
let L=['# Contrôle du nouvel Espace',''],mauvais=0;
L.push('| Écran | Écrans vus | Style qui change | Contenu qui change | Ouverture (images en 3,5 s, en ligne → PR) | Fautes nouvelles | Erreurs JS nouvelles |','|---|---|---|---|---|---|---|');
for(const R of J){const ch=Object.entries(R.ecrans).filter(([,v])=>v.changements).map(([k])=>k);mauvais+=R.nouvelles.length+R.erreursNouvelles.length;
  const co=Object.keys(R.contenu||{}),ou=R.ouverture?`${R.ouverture.base.images} → ${R.ouverture.tete.images} (gel ${R.ouverture.base.gel} → ${R.ouverture.tete.gel} ms)`:'';
  L.push(`| ${R.config} | ${Object.keys(R.ecrans).length} | ${ch.length?ch.length+' : '+ch.slice(0,6).join(', ')+(ch.length>6?'…':''):'aucun'} | ${co.length?co.length+' : '+co.slice(0,6).join(', '):'aucun'} | ${ou} | ${R.nouvelles.length?'❌ '+R.nouvelles.length:'✅ 0'} | ${R.erreursNouvelles.length?'❌ '+R.erreursNouvelles.length:'✅ 0'} |`)}
L.push('',mauvais?'**Il y a des fautes nouvelles : à corriger avant la mise en ligne.**':'**Aucune faute nouvelle.** Les écrans qui changent sont photographiés avant / après dans « controle-espace » (Artifacts du contrôle) : à regarder si le changement n’était pas voulu.','');
for(const R of J){if(!R.nouvelles.length&&!R.erreursNouvelles.length)continue;L.push(`### ${R.config}`);
  R.nouvelles.slice(0,25).forEach(f=>L.push(`- ${f.ecran} · **${NOMS[f.r]||f.r}** · \`${f.el}\` « ${f.t} » ${f.d}`));R.erreursNouvelles.forEach(e=>L.push('- erreur JS : `'+e+'`'));L.push('')}
const anc=J.reduce((n,R)=>n+R.anciennes.length,0);if(anc)L.push(`<details><summary>${anc} faute(s) déjà présentes dans la version en ligne (pas bloquantes)</summary>`,'',...J.flatMap(R=>R.anciennes.slice(0,15).map(f=>`- ${R.config} · ${f.ecran} · ${NOMS[f.r]||f.r} · \`${f.el}\` ${f.d}`)),'','</details>');
console.log(L.join('\n'));
