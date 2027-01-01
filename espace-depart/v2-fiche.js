/* 1/1 Cyril (planches 316 à 328, go 13h17) : créer et modifier un produit dans le nouvel Espace (téléphone).
   - FENÊTRE pleine page : le menu de l'Espace est caché, barre fine « Annuler · titre · étape », un seul bouton en bas.
   - Création GUIDÉE : on choisit ce que c'est (plaque, rail, isolant…), puis on touche des pastilles ; le nom s'écrit tout seul
     (on peut le changer), l'aperçu du bloc de la liste est en haut et dit ce qui manque (rouge) ou « Prêt à enregistrer » (vert).
   - Modifier = la même page, remplie (sans « Changer » de type). Un produit d'avant, sans type, s'ouvre en « Autre chose ».
   Les briques (pastilles, boutons, cartes) sont dans v2-briques.css. L'enregistrement passe par PCPROD.sauver (produits.js). */
(function () {
  var V = window.PCV2; if (!V) return;
  var d = document, R = d.documentElement, esc = V.esc;
  function nb(n, k) { return (+n).toLocaleString('fr-FR', { minimumFractionDigits: k, maximumFractionDigits: k }); }
  function eu(n) { return nb(n, n < 0.1 ? 3 : 2) + ' €'; }
  function num(v) { var n = +String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, ''); return n > 0 ? Math.round(n * 1000) / 1000 : 0; }
  function low(t) { return String(t || '').charAt(0).toLowerCase() + String(t || '').slice(1); }
  function svg(p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; }
  var CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>';
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;color:#9C9DA2"><path d="M9 6l6 6-6 6"/></svg>';
  /* petites icônes grises devant le titre de chaque champ */
  var FI = {
    ep: '<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4"/><path d="M3 16l9 4 9-4"/>',
    ty: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    fm: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v3"/>',
    px: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7 11h6M7 13.5h6"/>',
    fo: '<path d="M2 7h11v9H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    ou: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M4 9h16M4 15h16M10 3v6M14 9v6M10 15v6"/>',
    pa: '<path d="M6 3v18M12 3v18M16 3v18"/>',
    os: '<path d="M5 3v18M19 3v18M5 7h14M5 17h14"/>',
    cp: '<path d="M4 12l5 5L20 6"/>',
    un: '<path d="M4 20h16M6 20V10M10 20V6M14 20v-8M18 20V4"/>',
    nm: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13 7l4 4"/>',
    fa: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    ma: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',
    co: '<path d="M6 8h12l-1 12H7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'
  };
  /* ---------- les types guidés : les pastilles à toucher, et le nom qui s'en écrit tout seul ---------- */
  function fmtM2(s) { var m = /(\d{2,3})\s*[×x]\s*(\d{2,3})/.exec(s || ''); return m ? Math.round(m[1] * m[2] / 100) / 100 : 0; }
  function metres(s) { var m = /(\d+(?:[.,]\d+)?)\s*m\b/.exec(s || ''); return m ? +m[1].replace(',', '.') : 0; }
  var T = {
    plaque: { n: 'Plaque de plâtre', ex: 'BA13, BA18, hydro, feu, phonique…', dem: 'Épaisseur, type, format', i: 'ba13', f: 'Plaques et cloisons', k: 'produit', u: 'u', pl: 'Prix HT de la plaque',
      c: [{ id: 'ep', l: 'Épaisseur', o: ['BA10', 'BA13', 'BA15', 'BA18', 'BA25'], v: 'BA13' }, { id: 'ty', l: 'Type', o: ['Standard', 'Hydro', 'Feu', 'Phonique', 'Haute dureté'], v: 'Standard' },
        { id: 'fm', l: 'Format (cm)', o: ['120 × 250', '120 × 260', '120 × 270', '120 × 280', '120 × 300', 'Autre'], v: '120 × 250' }],
      nom: function (o) { return 'Plaque ' + o.ep + ' ' + low(o.ty) + (o.fm ? ' ' + o.fm : ''); },
      cond: function (o) { var q = fmtM2(o.fm); return q ? 'plaque ' + nb(q, q % 1 ? 2 : 0) + ' m²' : ''; } },
    rail: { n: 'Rail, montant', ex: 'R48, M48, M70 · barre de 3 m…', dem: 'Largeur, longueur', i: 'ossature', f: 'Ossature', k: 'produit', u: 'u', pl: 'Prix HT de la barre',
      c: [{ id: 'ty', l: 'Type', o: ['Rail', 'Montant', 'Fourrure', 'Cornière'], v: 'Rail' }, { id: 'la', l: 'Largeur', o: ['48', '70', '90'], v: '48', si: function (o) { return o.ty === 'Rail' || o.ty === 'Montant'; } },
        { id: 'lo', l: 'Longueur', o: ['2,50 m', '2,60 m', '2,80 m', '3 m', '3,60 m', 'Autre'], v: '3 m' }],
      nom: function (o) { return (o.ty === 'Rail' ? 'Rail R' + o.la : o.ty === 'Montant' ? 'Montant M' + o.la : o.ty) + (o.lo ? ' · ' + o.lo : ''); },
      cond: function (o) { var q = metres(o.lo); return q ? 'barre ' + nb(q, q % 1 ? 2 : 0) + ' m' : ''; } },
    isolant: { n: 'Isolant', ex: 'Laine de verre, de roche…', dem: 'Épaisseur, rouleau ou panneau', i: 'laine', f: 'Isolation', k: 'produit', u: 'm²', pl: 'Prix HT', un: ['m²', 'rouleau', 'u'],
      c: [{ id: 'ma', l: 'Matière', o: ['Laine de verre', 'Laine de roche', 'Polystyrène', 'Fibre de bois', 'Autre'], v: 'Laine de verre' }, { id: 'ep', l: 'Épaisseur', o: ['45 mm', '60 mm', '100 mm', '120 mm', '200 mm', 'Autre'], v: '45 mm' },
        { id: 'fm', l: 'Vendu en', o: ['Rouleau', 'Panneau'], v: 'Rouleau' }],
      nom: function (o) { return o.ma + ' ' + o.ep + ' · ' + low(o.fm); } },
    vis: { n: 'Vis, fixation', ex: 'TTPC, chevilles…', dem: 'Longueur, boîte de…', i: 'vis', f: 'Visserie et fixations', k: 'produit', u: 'boîte', pl: 'Prix HT', un: ['boîte', 'u'],
      c: [{ id: 'ty', l: 'Type', o: ['Vis TTPC', 'Vis TRPF', 'Cheville', 'Cheville métal', 'Suspente', 'Autre'], v: 'Vis TTPC' }, { id: 'lo', l: 'Longueur', o: ['25 mm', '35 mm', '45 mm', '55 mm', 'Autre'], v: '25 mm' },
        { id: 'bt', l: 'Vendu par', o: ['Boîte de 100', 'Boîte de 500', 'Boîte de 1000', 'À l’unité'], v: 'Boîte de 1000' }],
      nom: function (o) { return o.ty + ' ' + o.lo + (o.bt && o.bt !== 'À l’unité' ? ' · ' + low(o.bt) : ''); },
      cond: function (o) { return o.bt && o.bt !== 'À l’unité' ? low(o.bt) : ''; } },
    enduit: { n: 'Enduit, bande', ex: 'Sac de 25 kg, rouleau de 150 m…', dem: 'Sac, seau ou rouleau', i: 'enduit', f: 'Enduits et bandes', k: 'produit', u: 'u', pl: 'Prix HT',
      c: [{ id: 'ty', l: 'Type', o: ['Enduit joint', 'Enduit de finition', 'Bande à joint', 'Bande armée', 'Autre'], v: 'Enduit joint' },
        { id: 'co', l: 'Vendu en', o: ['Sac 5 kg', 'Sac 25 kg', 'Seau 20 kg', 'Rouleau 30 m', 'Rouleau 150 m', 'Autre'], v: 'Sac 25 kg' }],
      nom: function (o) { return o.ty + ' · ' + low(o.co); },
      cond: function (o) { return low(o.co); } },
    sol: { n: 'Sol', ex: 'Parquet, carrelage…', dem: 'Format, prix au m²', i: 'parquet', f: 'Sols', k: 'produit', u: 'm²', pl: 'Prix HT', un: ['m²', 'u'],
      c: [{ id: 'ty', l: 'Type', o: ['Parquet', 'Stratifié', 'Carrelage', 'Sol PVC', 'Autre'], v: 'Parquet' }, { id: 'fm', l: 'Format (cm)', o: ['30 × 60', '60 × 60', '20 × 120', '19 × 138', 'Autre'], v: '60 × 60' }],
      nom: function (o) { return o.ty + ' ' + o.fm; } },
    menuiserie: { n: 'Menuiserie', ex: 'Fenêtre, porte, bâti…', dem: 'Dimensions, matière', i: 'fenetre', f: 'Menuiserie', k: 'produit', u: 'u', pl: 'Prix HT',
      c: [{ id: 'ty', l: 'Type', o: ['Fenêtre', 'Porte-fenêtre', 'Porte intérieure', 'Bâti', 'Fenêtre de toit', 'Autre'], v: 'Fenêtre' }, { id: 'ma', l: 'Matière', o: ['PVC', 'Alu', 'Bois'], v: 'PVC' },
        { id: 'fm', l: 'Dimensions (cm)', o: ['80 × 215', '100 × 125', '120 × 135', 'Autre'], v: '120 × 135' }],
      nom: function (o) { return o.ty + ' ' + o.ma + ' ' + o.fm; } },
    pose: { n: 'Pose, main-d’œuvre', ex: 'Cloison, doublage, plafond…', dem: 'Ouvrage, ce qui est compris', i: 'casque', f: 'Main-d\'œuvre', k: 'prestation', u: 'm²', pl: 'Prix HT', un: ['m²', 'ml', 'u', 'h', 'forfait'],
      c: [{ id: 'ou', l: 'Ouvrage', o: ['Cloison', 'Doublage', 'Plafond', 'Bandes et joints', 'Isolation', 'Autre'], v: 'Cloison' },
        { id: 'pa', l: 'Parement', o: ['Simple peau', 'Double peau'], v: 'Simple peau', si: function (o) { return /^(Cloison|Doublage|Plafond)$/.test(o.ou); } },
        { id: 'os', l: 'Ossature', o: ['M48', 'M70', 'M90'], v: 'M48', si: function (o) { return o.ou === 'Cloison'; } },
        { id: 'cp', l: 'Comprend', o: ['Plaque', 'Rail', 'Laine', 'Bandes'], v: ['Plaque', 'Rail'], multi: 1 }],
      nom: function (o) { return 'Pose ' + low(o.ou) + (o.pa && /^(Cloison|Doublage|Plafond)$/.test(o.ou) ? ' ' + low(o.pa) : '') + (o.os && o.ou === 'Cloison' ? ' · ' + o.os : ''); },
      x: function (o) { return (o.cp || []).length ? (o.cp || []).map(function (x, k) { return k ? low(x) : x; }).join(' + ') : ''; } },
    autre: { n: 'Autre chose', ex: 'Juste un nom et un prix', dem: 'Nom, prix, unité', i: '', f: 'Divers', k: 'produit', u: 'u', pl: 'Prix HT', un: ['u', 'm²', 'ml', 'm³', 'h', 'forfait', 'kg', 'boîte', 'sac', 'rouleau'], c: [] }
  };
  var ORD = ['plaque', 'rail', 'isolant', 'vis', 'enduit', 'sol', 'menuiserie', 'pose', 'autre'];
  var FAMS = ['Plaques et cloisons', 'Ossature', 'Isolation', 'Visserie et fixations', 'Enduits et bandes', 'Menuiserie', 'Sols', 'Peinture', 'Électricité', 'Plomberie', 'Outillage', 'Main-d\'œuvre', 'Divers'];
  function ico(i) { try { return window.PCPROD && PCPROD.icone ? PCPROD.icone(i) || '' : ''; } catch (e) { return ''; } }
  function fournisseurs() {
    var vu = {}, L = [];
    try { (PCPROD.liste() || []).forEach(function (p) { var f = String(p.fo || '').trim(); if (f && !vu[f.toLowerCase()]) { vu[f.toLowerCase()] = 1; L.push(f); } }); } catch (e) {}
    try { (JSON.parse(localStorage.getItem('pc@' + (window.PC_ENT && PC_ENT.id || '') + ':pc-cliky-four') || localStorage.getItem('pc-cliky-four') || '[]') || []).forEach(function (f) { var n = String(f && (f.nom || f.n) || '').trim(); if (n && !vu[n.toLowerCase()]) { vu[n.toLowerCase()] = 1; L.push(n); } }); } catch (e) {}
    return L.slice(0, 5);
  }

  /* ---------- la coquille : fenêtre pleine page ---------- */
  var W = null, S = null;
  function coque() {
    W = d.querySelector('#v2>.vf.vf-pr'); if (W) return W;
    W = d.createElement('div'); W.className = 'vf vf-pr'; W.hidden = true; d.getElementById('v2').appendChild(W);
    W.addEventListener('click', clic); W.addEventListener('input', saisie); W.addEventListener('change', saisie);
    d.addEventListener('pc-sxferme', function (e) { if (S && e.target && W.contains(e.target)) saisie(e); }, true);
    return W;
  }
  function montre() { W.hidden = false; R.classList.add('vf-ouv'); void W.offsetHeight; requestAnimationFrame(function () { W.classList.add('on'); }); }
  function ferme() { if (!W) return; W.classList.remove('on'); S = null; setTimeout(function () { if (!S) { W.hidden = true; W.innerHTML = ''; if (!d.querySelector('#v2>.vf.on')) R.classList.remove('vf-ouv'); } }, 430); }

  /* ---------- état ---------- */
  function choixDe(ty, o) { var t = T[ty], r = {}; t.c.forEach(function (c) { r[c.id] = o && o[c.id] != null ? o[c.id] : (c.multi ? c.v.slice() : c.v); }); return r; }
  function vals(s) { /* les choix, « Autre » remplacé par ce qu'on a écrit */
    var r = {}; T[s.ty].c.forEach(function (c) { var v = s.o[c.id]; r[c.id] = v === 'Autre' ? String(s.a[c.id] || '').trim() : v; }); return r;
  }
  function visible(s, c) { return !c.si || c.si(vals(s)); }
  function nomAuto(s) { var t = T[s.ty]; return t.nom ? t.nom(vals(s)).replace(/\s+/g, ' ').replace(/ ·\s*$/, '').trim() : ''; }
  function nomDe(s) { return s.nm ? s.d : nomAuto(s); }
  function condDe(s) { var t = T[s.ty]; return t.cond ? t.cond(vals(s)) : (s.cond || ''); }
  function xDe(s) { var t = T[s.ty]; return t.x ? t.x(vals(s)) : (s.x || ''); }
  function parUtile(s) { /* « soit 3,80 €/m² » quand l'emballage le permet */
    if (!(s.p > 0)) return ''; var c = condDe(s), m = /(\d+(?:[.,]\d+)?)\s*(m²|kg|m)(?![a-zà-ÿ²0-9])/.exec(c); if (m) { var q = +m[1].replace(',', '.'); if (q > 0 && q !== 1) return 'soit ' + eu(s.p / q) + '/' + (m[2] === 'm' ? 'ml' : m[2]); }
    var b = /de (\d+)/.exec(c); if (b && +b[1] > 1) return 'soit ' + eu(s.p / +b[1]) + ' pièce'; return '';
  }

  /* ---------- dessin ---------- */
  function nav(g, t, e) { return '<div class="vf-nv"><button type="button" data-vf="' + g[0] + '">' + (g[0] === 'type' ? svg('<path d="M15 5l-7 7 7 7"/>') : '') + esc(g[1]) + '</button><b>' + esc(t) + '</b><i>' + esc(e || '') + '</i></div>'; }
  function apercu(s) {
    var nom = nomDe(s), po = s.k === 'prestation', c = condDe(s), x = xDe(s);
    var gris = po ? (x || 'Main-d’œuvre') : ([s.fo, c ? c.charAt(0).toUpperCase() + c.slice(1) + (parUtile(s) ? ' · ' + parUtile(s).replace(/^soit /, '') : '') : ''].filter(Boolean).join(' · ') || 'Fourniture');
    var et = !nom ? ['r', 'Il manque le nom'] : !(s.p > 0) ? ['r', 'Il manque le prix'] : ['v', 'Prêt à enregistrer'];
    var pv = s.p > 0 ? eu(s.p) : '—', m = /^(.*?)(,\d+)\s?€$/.exec(pv);
    return '<div class="vb-sec"><span>' + (s.ajout ? 'Le produit' : 'Dans votre liste') + '</span></div><div class="v2-pdx vf-ap"><div class="pdl-c"><div class="pdl-r"><span class="x"><b>' + (T[s.ty].i || s.i ? '<i class="pdl-mi">' + ico(s.i || T[s.ty].i) + '</i>' : '') + esc(nom || 'Nouveau produit') + '</b><em>' + esc(gris) + '</em><i class="pdl-et ' + et[0] + '">' + esc(et[1]) + '</i></span>' +
      '<span class="p"><span class="pdl-pv"><span class="pdl-pn">' + (m ? esc(m[1]) + '<small>' + esc(m[2]) + ' €</small>' : esc(pv)) + '</span><u>HT / ' + esc(s.u) + '</u></span></span></div></div></div>';
  }
  function champ(id, l, h) { return '<div class="vb-f"><small>' + svg(FI[id] || FI.ty) + esc(l) + '</small>' + h + '</div>'; }
  function pastilles(nom, L, on, lab) { return '<div class="vb-ch">' + L.map(function (x) { var o = Array.isArray(on) ? on.indexOf(x) >= 0 : on === x; return '<button type="button" data-vfc="' + esc(nom) + '" data-v="' + esc(x) + '"' + (o ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(lab ? lab(x) : x) + '</button>'; }).join('') + '</div>'; }
  function etape1() {
    return nav(['x', 'Annuler'], 'Nouveau produit', '1 / 2') + '<div class="vf-bd"><div class="vb-sec"><span>Qu’est-ce que c’est ? On vous guide pour le reste.</span></div><div class="v2-pdx vf-ty">' +
      ORD.map(function (k) { var t = T[k]; return '<div class="pdl-c"><button type="button" class="pdl-r" data-vft="' + k + '"><span class="x"><b>' + (t.i ? '<i class="pdl-mi">' + ico(t.i) + '</i>' : '<i class="pdl-mi">' + ico('colis') + '</i>') + esc(t.n) + '</b><em>' + esc(t.ex) + '</em><i class="pdl-et n">' + esc(t.dem) + '</i></span><span class="p">' + CHEV + '</span></button></div>'; }).join('') + '</div></div>';
  }
  function etape2(s) {
    var t = T[s.ty], h = '', po = s.k === 'prestation';
    if (t.c.length) h += '<div class="vb-cd"><div class="vb-t"><b>' + esc(t.n) + '</b>' + (s.neuf ? '<button type="button" data-vf="type">Changer</button>' : '') + '</div>' +
      t.c.filter(function (c) { return visible(s, c); }).map(function (c) {
        return champ(c.id, c.l, pastilles(c.id, c.o, s.o[c.id]) + (s.o[c.id] === 'Autre' ? '<input class="vb-in" style="margin-top:8px" data-vfa="' + c.id + '" placeholder="Écrivez-le" value="' + esc(s.a[c.id] || '') + '" autocomplete="off">' : ''));
      }).join('') + '</div>';
    var nomC = '<div class="vb-cd"><div class="vb-t"><b>Nom sur vos devis</b>' + (s.nm && t.nom ? '<button type="button" data-vf="auto">Nom automatique</button>' : '') + '</div>' +
      champ('nm', t.nom ? 'S’écrit tout seul, vous pouvez le changer' : 'Tel qu’il apparaîtra sur le devis', '<input class="vb-in" data-vfn="1" value="' + esc(nomDe(s)) + '" placeholder="Ex. : Cornière d’angle alu 3 m" autocomplete="off">') + '</div>';
    if (!t.nom) h = nomC + h;
    if (s.ty === 'autre') h += '<div class="vb-cd"><div class="vb-t"><b>C’est…</b></div>' + champ('ty', 'Genre', pastilles('k', ['produit', 'prestation'], s.k, function (x) { return x === 'produit' ? 'Une fourniture' : 'Une pose, main-d’œuvre'; })) +
      champ('fa', 'Rangé dans', pastilles('f', FAMS, s.f)) + '</div>';
    var par = parUtile(s), fo = fournisseurs(); if (s.fo && fo.indexOf(s.fo) < 0) fo.unshift(s.fo);
    h += '<div class="vb-cd"><div class="vb-t"><b>' + (po ? 'Prix' : 'Prix et fournisseur') + '</b></div>' +
      champ('px', t.pl + (t.un ? '' : ' (HT / ' + s.u + ')'), '<div class="vb-pr"><input class="vb-in" data-vfp="1" inputmode="decimal" enterkeyhint="done" placeholder="0,00" value="' + (s.p > 0 ? nb(s.p, 2) : '') + '" autocomplete="off"><span>€ HT</span><span class="v" data-vfs>' + esc(par) + '</span></div>') +
      (t.un ? champ('un', 'Par', pastilles('u', t.un, s.u, function (u) { return u === 'u' ? 'l’unité' : u; })) : '') +
      (!po ? champ('fo', 'Fournisseur (facultatif)', (fo.length ? pastilles('fo', fo.concat(['Autre']), s.foA ? 'Autre' : s.fo) : '') + (s.foA || !fo.length ? '<input class="vb-in" style="margin-top:8px" data-vff="1" placeholder="Ex. : Point P Grenoble" value="' + esc(s.foA ? s.fo : '') + '" autocomplete="off">' : '')) : '') +
      (po && s.ty === 'autre' ? champ('cp', 'Comprend (facultatif)', '<input class="vb-in" data-vfx="1" value="' + esc(s.x || '') + '" placeholder="Ex. : plaque + rail + laine 45 mm" autocomplete="off">') : '') + '</div>';
    if (t.nom) h += nomC;
    return nav(s.neuf && s.ty !== 'autre' || s.neuf && s.etape ? ['type', 'Type'] : ['x', 'Annuler'], s.neuf ? 'Nouveau produit' : 'Modifier', s.neuf ? '2 / 2' : '') +
      '<div class="vf-bd">' + apercu(s) + h + '</div><div class="vf-ft"><button type="button" class="vb-b go" data-vf="ok">' + CK + 'Enregistrer</button></div>';
  }
  function dessine(garde) {
    if (!W || !S) return; var b = W.querySelector('.vf-bd'), y = garde && b ? b.scrollTop : 0;
    W.innerHTML = S.etape === 1 ? etape1() : etape2(S);
    if (y) { var b2 = W.querySelector('.vf-bd'); if (b2) b2.scrollTop = y; }
  }
  function majApercu() { var a = W && W.querySelector('.vf-ap'); if (!a || !S) return; var t = d.createElement('div'); t.innerHTML = apercu(S); a.replaceWith(t.querySelector('.vf-ap'));
    var sp = W.querySelector('[data-vfs]'); if (sp) sp.textContent = parUtile(S); var n = W.querySelector('[data-vfn]'); if (n && !S.nm && d.activeElement !== n) n.value = nomAuto(S); }

  /* ---------- gestes ---------- */
  function clic(e) {
    var b = e.target.closest('[data-vf],[data-vft],[data-vfc]'); if (!b || !S) return;
    if (b.hasAttribute('data-vft')) { var ty = b.getAttribute('data-vft'), t = T[ty]; S.ty = ty; S.etape = 2; S.o = choixDe(ty); S.a = {}; S.k = t.k; S.u = t.u; S.f = t.f; S.i = t.i; if (ty !== 'autre') S.nm = 0; dessine(); return; }
    if (b.hasAttribute('data-vfc')) {
      var k = b.getAttribute('data-vfc'), v = b.getAttribute('data-v'), c = T[S.ty].c.filter(function (x) { return x.id === k; })[0];
      if (c) { if (c.multi) { var L = S.o[k] || []; S.o[k] = L.indexOf(v) >= 0 ? L.filter(function (x) { return x !== v; }) : L.concat([v]); } else S.o[k] = v; }
      else if (k === 'u') S.u = v; else if (k === 'k') { S.k = v; if (v === 'prestation' && S.f === 'Divers') S.f = 'Main-d\'œuvre'; } else if (k === 'f') S.f = v;
      else if (k === 'fo') { if (v === 'Autre') { S.foA = 1; S.fo = ''; } else { S.foA = 0; S.fo = S.fo === v ? '' : v; } }
      dessine(true); return;
    }
    var a = b.getAttribute('data-vf');
    if (a === 'x') ferme();
    else if (a === 'type') { S.etape = 1; dessine(); }
    else if (a === 'auto') { S.nm = 0; dessine(true); }
    else if (a === 'ok') enregistre();
  }
  function saisie(e) {
    var i = e.target; if (!S || !i.matches) return;
    if (i.matches('[data-vfp]')) S.p = num(i.value);
    else if (i.matches('[data-vfn]')) { S.d = i.value; S.nm = T[S.ty].nom ? (i.value.trim() !== nomAuto(S)) : 1; }
    else if (i.matches('[data-vff]')) S.fo = i.value.trim();
    else if (i.matches('[data-vfx]')) S.x = i.value;
    else if (i.matches('[data-vfa]')) S.a[i.getAttribute('data-vfa')] = i.value;
    else return;
    majApercu();
  }
  function enregistre() {
    var nom = nomDe(S).trim(); if (!nom) { var n = W.querySelector('[data-vfn]'); if (n) n.focus(); secoue(); return; }
    if (!(S.p > 0)) { var p = W.querySelector('[data-vfp]'); if (p) p.focus(); secoue(); return; }
    var o = { c: S.c, ex: S.ex, d: nom, u: S.u, p: S.p, f: S.f, k: S.k, i: S.i || '', x: xDe(S), fo: S.k === 'prestation' ? '' : S.fo, cond: condDe(S) };
    if (S.ty !== 'autre') { o.ty = S.ty; o.o = S.o; o.a = S.a; }
    var rap = S.rap; ferme();
    if (window.PCPROD && PCPROD.sauver) PCPROD.sauver(o, rap);
  }
  function secoue() { var a = W.querySelector('.vf-ap .pdl-r'); if (!a) return; try { a.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 260 }); } catch (e) {} if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) {} }

  /* un produit d'avant (sans type) : son icône dit ce que c'est, son nom donne les pastilles (BA13, hydro, 120 × 250…) */
  var PARI = { ba13: 'plaque', ossature: 'rail', laine: 'isolant', vis: 'vis', enduit: 'enduit', parquet: 'sol', fenetre: 'menuiserie', casque: 'pose' };
  function sa(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' '); }
  function devineType(x) {
    var ty = PARI[x.i] || ''; if (!ty || !T[ty]) return 'autre'; if ((x.k === 'prestation') !== (T[ty].k === 'prestation')) return 'autre';
    var n = ' ' + sa(x.d) + ' ', o = {};
    T[ty].c.forEach(function (c) {
      if (c.multi) { o[c.id] = c.o.filter(function (v) { return n.indexOf(sa(v)) >= 0; }); if (!o[c.id].length) o[c.id] = c.v.slice(); return; }
      var v = c.o.filter(function (v) { return v !== 'Autre' && (new RegExp('[^a-z0-9]' + sa(v).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^a-z0-9]')).test(n); })[0];
      if (!v && c.id === 'la') { var m = /[rm](48|70|90)/.exec(n); if (m) v = m[1]; }
      o[c.id] = v || c.v;
    });
    x.o = o; return ty;
  }
  window.PCFICHE = {
    actif: function () { return !!d.getElementById('v2') && R.classList.contains('v2') !== false && !R.classList.contains('v2-tab') && !R.classList.contains('v2-grand') && !!window.PC_V2; },
    /* x = le produit à modifier (ou null pour en créer un) ; nom = nom déjà tapé ailleurs (pré-devis) ; rap = rappel après enregistrement */
    produit: function (x, nom, rap) {
      coque();
      if (x) {
        var ty = x.ty && T[x.ty] ? x.ty : devineType(x), t = T[ty];
        S = { c: x.c, ex: x.ex, neuf: 0, etape: 2, ty: ty, o: choixDe(ty, x.o), a: x.a || {}, k: x.k || t.k, u: x.u || t.u, f: x.f || t.f, i: x.i || t.i, p: +x.p || 0, fo: x.fo || '', x: x.x || '', cond: x.cond || '', d: x.d || '', rap: rap };
        S.nm = ty === 'autre' ? 1 : (String(x.d || '').trim() !== nomAuto(S) ? 1 : 0);
        S.foA = 0;
      } else {
        S = { neuf: 1, etape: 1, ty: 'autre', o: {}, a: {}, k: 'produit', u: 'u', f: 'Divers', i: '', p: 0, fo: '', x: '', d: nom || '', nm: nom ? 1 : 0, rap: rap };
        if (nom) { S.etape = 2; S.nm = 1; }
      }
      dessine(); montre();
    },
    ferme: ferme,
    /* la coquille pour les autres fenêtres (Ajouter au devis…) */
    nav: nav
  };
})();
