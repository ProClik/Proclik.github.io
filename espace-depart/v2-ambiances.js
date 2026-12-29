/* PALETTES DES AMBIANCES du nouvel Espace (Mon compte › Ambiance) — fait partie du TABLEAU DES RÉGLAGES (voir v2-reglages.css).
   Sorti de v2.js le 26/12 (sans rien changer aux valeurs) pour que les couleurs se règlent à un seul endroit et que le catalogue
   (catalogue-v2.html) montre les briques dans les vraies ambiances. v2.js lit tout ici (PCAMB).
   Jour = couleur d'accent au choix (JCL) ; Graphite / Bleu nuit / Pétrole = NUI ; Sauge / Ardoise / Lavande / Mauve = MAT ; Liseuse = traits fins. */
(function(){
var AMBL=[["auto","Auto"],["jour","Jour"],["sep","Sépia"],["g","Graphite"],["b","Bleu nuit"],["p","Pétrole"],["sauge","Sauge"],["ardoise","Ardoise"],["lavande","Lavande"],["mauve","Mauve"],["min","Minuit"],["lis","Liseuse"]],
 JCL=[["acier","Bleu acier","#4a6076"],["graphite","Graphite","#2c2e33"],["encre","Encre bleu nuit","#2c3a56"],["petrole","Pétrole doux","#2f5558"],["sauge","Sauge profond","#56695a"],["taupe","Taupe","#6a5f57"],["prune","Prune","#5a4a5e"],
  ["brume","Brume","#b9c6d3",1],["lavande","Lavande","#c3c2dc",1],["rose","Rose poudré","#dcbfc4",1],["pierre","Pierre","#cbc4ba",1]],
 NUI={g:{bg:"#1d1e21",cd:"#2c2d30",hd:"#333437",band:"#2a2b2e",tu:"#47484a",pil:"#343437",alt:"#242528",l1:"#2a2b2e",g1:"#353638",g2:"#36373a",plc:"#4c4d4e"},
  b:{bg:"#142036",cd:"#242f44",hd:"#2b364a",band:"#212d41",tu:"#404a5b",pil:"#2b364a",alt:"#1c273d",l1:"#212d41",g1:"#2d374c",g2:"#2e394c",plc:"#454f5f"},
  p:{bg:"#0d262b",cd:"#1e3539",hd:"#253c3f",band:"#1b3237",tu:"#3a4e52",pil:"#253c40",alt:"#152d32",l1:"#1b3237",g1:"#273d42",g2:"#283e42",plc:"#405356"}},
 MAT={sauge:"#4f5850",ardoise:"#57707a",lavande:"#979dab",mauve:"#c5bac4"};
function hx(c){c=c.replace("#","");return [0,2,4].map(function(i){return parseInt(c.substr(i,2),16)})}
function xh(a){return "#"+a.map(function(v){v=Math.max(0,Math.min(255,Math.round(v)));return (v<16?"0":"")+v.toString(16)}).join("")}
function mix(c,d2,t){var a=hx(c),b=hx(d2);return xh(a.map(function(v,i){return v+(b[i]-v)*t}))}
function deep(c){var a=hx(c).map(function(v){return v/255}),mx=Math.max.apply(0,a),mn=Math.min.apply(0,a),l=(mx+mn)/2,s=0,h=0,dd=mx-mn;
  if(dd){s=l>.5?dd/(2-mx-mn):dd/(mx+mn);h=mx===a[0]?(a[1]-a[2])/dd+(a[1]<a[2]?6:0):mx===a[1]?(a[2]-a[0])/dd+2:(a[0]-a[1])/dd+4;h/=6}
  l=Math.max(0,l-.2);s=Math.min(1,s*1.3);var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=function(t){t<0&&(t+=1);t>1&&(t-=1);return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
  return xh([f(h+1/3),f(h),f(h-1/3)].map(function(v){return v*255}))}
function vars(A,nuit){var a=A.a==="auto"?(nuit?"g":"jour"):A.a,V={},cls="";
  /* 29/12 Cyril : la 4e couleur de son image n'est PAS la Liseuse (Liseuse refaite plus tard) → ambiance à part « Minuit » (base encre sombre + habit de l'image) */
  if(a==="min"){var o=vars({a:"lis",lc:"encre"},nuit);o.cls="lis lisd";return o}
  /* 29/12 Cyril : Sépia = nouvelle ambiance claire (papier), d'après son image des 4 thèmes (couleurs mesurées) */
  if(a==="sep"){V={"--v-ac":"#2E2822","--v-act":"#FAF8F3","--v-hd":"#EFE9DF","--v-band":"transparent","--v-pl":"#2E2822","--v-plc":"#FAF8F3","--v-rd":"#2E2822"};return {V:V,cls:"jour sep",dk:false}}
  if(a==="jour"){var j=JCL.filter(function(x){return x[0]===A.jc})[0]||JCL[0],c=j[2],cl=!!j[3];
    V={"--v-ac":c,"--v-act":cl?"#141518":"#fff","--v-hd":mix(c,"#ffffff",cl?.64:.88),"--v-band":A.js==="b"?"#e6e7e8":"transparent","--v-pl":cl?deep(c):c,"--v-plc":"#fff","--v-rd":cl?mix(c,"#000000",.5):c};cls="jour alb"}
  else if(NUI[a]){var n=NUI[a];V={"--v-bg":n.bg,"--v-cd":n.cd,"--v-hd":n.hd,"--v-band":A.ns==="n"?"transparent":n.band,"--v-ac":n.tu,"--v-act":"#fff","--v-pil":n.pil,"--v-alt":n.alt,
    "--v-g1":n.g1,"--v-g2":n.g2,"--v-g3":n.g2,"--v-g4":n.g2,"--v-hs":"#f2f2f0","--v-hst":n.bg,"--v-pl":"#f2f2f0","--v-plc":n.plc,"--v-rd":"#f2f2f0","--v-rdc":n.bg,"--v-pg":n.bg};cls=a==="g"?"nuit cha":"nuit"}
  else if(MAT[a]){var m=MAT[a],ve=(A.bl||(a==="sauge"||a==="ardoise"?"verre":"blanc"))==="verre",bg=m;
    if(A.fd==="ombre")bg="linear-gradient(180deg,"+m+" 0 30%,"+mix(m,"#000000",.39)+" 50% 100%)";
    else if(A.fd==="fume")bg="radial-gradient(130% 70% at 50% 0%,"+mix(m,"#ffffff",.22)+","+m+" 45%,"+mix(m,"#000000",.28)+")";
    V={"--v-pg":bg,"--v-bg":m,"--v-cd":ve?mix(m,"#ffffff",.4):"#fff","--v-hd":ve?mix(m,"#ffffff",.53):"#f3f3f1","--v-alt":ve?mix(m,"#ffffff",.36):"#fbfaf8","--v-band":ve?mix(m,"#ffffff",.4):"#fff",
      "--v-g1":ve?mix(m,"#ffffff",.52):"#e7e8ea","--v-g2":ve?mix(m,"#ffffff",.58):"#edeeef","--v-g3":ve?mix(m,"#ffffff",.62):"#eff0f1","--v-g4":ve?mix(m,"#ffffff",.66):"#f2f3f4",
      "--v-ac":"#fff","--v-act":"#141518","--v-pil":"#f1f1f1","--v-hs":"#1b1e19","--v-hst":"#fff","--v-pl":"#111111","--v-plc":"#fff","--v-rd":"#1b1e19","--v-mu":ve?"#3d423e":"#8B8C8F","--v-pa":ve?"#555b56":"#A9AAAD"};cls="mat"}
  else if(a==="lis"){var L=JCL.filter(function(x){return x[0]===A.lc})[0]||JCL[3],lc=!!L[3],b0=lc?L[2]:mix(L[2],"#000000",.28),ink=lc?"#26282b":"#ece7da",k=mix(b0,ink,.55);
    V={"--v-pg":b0,"--v-bg":b0,"--v-cd":"transparent","--v-hd":"transparent","--v-alt":"transparent","--v-band":"transparent","--v-pil":"transparent","--v-tx":ink,"--v-sb":mix(b0,ink,.8),"--v-mu":mix(b0,ink,.64),"--v-pa":mix(b0,ink,.5),"--v-ic":ink,"--v-ro":ink,"--v-rl":ink,
      "--v-ac":"transparent","--v-act":ink,"--v-acs":"inset 0 0 0 1.4px "+k,"--v-sh":"inset 0 0 0 1.4px "+k,"--v-g1":"transparent","--v-g2":"transparent","--v-g3":"transparent","--v-g4":"transparent","--v-k":k,"--v-hs":"transparent","--v-hst":ink,
      "--v-pl":"transparent","--v-plc":ink,"--v-rd":"transparent","--v-rdc":ink,"--v-ln":k,"--v-sel":"transparent","--v-hb":"transparent"};cls=lc?"lis lisc":"lis lisd lie"}
  return {V:V,cls:cls,dk:/^nuit/.test(cls)||(/^lis/.test(cls)&&cls.indexOf("lisc")<0)}}
window.PCAMB={AMBL:AMBL,JCL:JCL,NUI:NUI,MAT:MAT,hx:hx,xh:xh,mix:mix,deep:deep,vars:vars};
})();
