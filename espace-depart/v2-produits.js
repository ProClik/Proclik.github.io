/* 31/12 Cyril (go 20h39) : nouvelle page Produits du nouvel Espace (téléphone), validée en maquette (planches 267 à 280).
   - un bloc par produit, tous de la même hauteur : icône de sa famille, nom (2 lignes max), emballage + prix utile,
     prix avec « HT / unité » dessous, étiquette Fourniture ou Pose ;
   - produits rangés par famille, titre de famille collant, la liste se cale sur le début d'un produit ;
   - en descendant, le haut (titre + chiffres) se range et laisse un trait ; les onglets restent ; tirer ou toucher le trait le fait revenir
     et il pousse la liste ; loupe dans le titre pour chercher.
   Seulement « Mes produits » sur téléphone (iPad, « en grand », Mes prix et Base Cliky : comme avant). Les clics passent par data-v2l (v2.js). */
(function () {
  var V = window.PCV2; if (!V || !V.RENDU || !V.RENDU.produits) return;
  var d = document, R = d.documentElement, r0 = V.RENDU.produits, esc = V.esc;
  var Q = ''; /* texte de la loupe */
  function sansAcc(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function nb(n, k) { return n.toLocaleString('fr-FR', { minimumFractionDigits: k, maximumFractionDigits: k }); }
  function eu(n) { return nb(n, n < 0.1 ? 3 : 2) + ' €'; }
  function cap(t) { t = S(t); return t.charAt(0).toUpperCase() + t.slice(1); }
  /* 2/1 : les données d'un vrai compte (Base Cliky du service, produits importés) ne sont pas toujours du texte : on les lit toujours en texte */
  function S(x) { return typeof x === 'string' ? x : typeof x === 'number' && isFinite(x) ? String(x) : ''; }
  var MOTS = ['rouleau', 'sac', 'boîte', 'seau', 'pot', 'bidon', 'carton', 'paquet', 'couronne', 'plaque', 'panneau', 'barre', 'lot', 'sachet', 'cartouche', 'dalle', 'botte', 'palette'];
  /* « Rouleau 7,2 m² · 29,52 € » ou « Barre 3 m · 1,40 €/ml » : d'après l'emballage enregistré, sinon le nom du produit */
  function emballage(n, p) {
    var e = paquet(n, p); if (!e) return ''; var q = e.q, mu = e.mu, mot = e.mot;
    var u = String(p.u || '').toLowerCase(), qq = (q % 1 ? nb(q, 2).replace(/0$/, '') : q.toLocaleString('fr-FR')) + (/^(ml|m²|m³|kg|l)$/.test(mu) ? ' ' + (mu === 'ml' ? 'm' : mu) : '');
    if (!(p.p > 0)) return esc(cap(mot) + ' ' + qq);
    if (u === mu || (mu === 'ml' && /^(m|ml)$/.test(u))) return esc(cap(mot) + ' ' + qq + ' · ') + '<strong>' + esc(eu(p.p * q)) + '</strong>';
    return esc(cap(mot) + ' ' + qq + ' · ') + '<strong>' + esc(eu(p.p / q) + '/' + mu) + '</strong>';
  }
  /* l'emballage lu : contenance q en mu (« rouleau » de 7,2 m²) */
  function paquet(n, p) {
    var c = String(p.cond || ''), src = c || n, m, q = 0, mu = '', mot = '';
    m = /(\d+(?:[.,]\d+)?)\s*(m²|m2|m³|kg|ml|l|m)(?![a-zà-ÿ²³0-9])/i.exec(src);
    if (m) { q = +m[1].replace(',', '.'); mu = m[2].toLowerCase(); if (mu === 'm') mu = 'ml'; if (mu === 'm2') mu = 'm²'; }
    else if ((m = /(\d{2,3})\s*[×x]\s*(\d{2,3})(?!\d)/.exec(src)) && /plaque|panneau|dalle|ba\s?13|osb/i.test(src)) { q = Math.round(m[1] * m[2] / 100) / 100; mu = 'm²'; }
    else if ((m = /(?:boîte|boite|sachet|lot|paquet|carton|seau)\s+de\s+([\d\s\u00a0\u202f]+)(?![\d,.]*\s*(?:kg|l|m))/i.exec(src))) {
      q = +m[1].replace(/\D/g, ''); var w = /^(vis|cheville|agrafe|clou|pointe|suspente|rivet)/i.exec(n); mu = w ? w[1].toLowerCase() : 'pièce';
    }
    if (!(q > 0) || q === 1) return null;
    var k = sansAcc(c.split(/ de | \(|\s\d/)[0]).trim();
    mot = MOTS.filter(function (x) { return sansAcc(x) === k; })[0] || MOTS.filter(function (x) { return new RegExp('\\b' + sansAcc(x) + '\\b').test(sansAcc(src)); })[0] || (mu === 'ml' ? 'barre' : mu === 'm²' ? 'plaque' : '');
    return mot ? { q: q, mu: mu, mot: mot } : null;
  }
  function prixH(v, u) {
    var m = /^(.*?)(,\d+)\s?€$/.exec(String(v || '').trim());
    var pv = m ? esc(m[1]) + '<small>' + esc(m[2]) + ' €</small>' : esc(v || '');
    return '<span class="pdl-pv"><span class="pdl-pn">' + pv + '</span><u>HT' + (u ? ' / ' + esc(u) : '') + '</u></span>';
  }
  function vente(p) { try { return window.PCDS && PCDS.vente ? PCDS.vente(prod(p)) : null; } catch (e) { return null; } }
  function prod(p) { return { c: p.c, d: p.d, u: p.u, p: p.p, pv: p.pv, k: p.g === 'prestation' ? 'prestation' : 'produit', f: p.f }; }
  /* « aujourd'hui », « hier », « le 12/12 » */
  function quand(iso) {
    var t = Date.parse(iso || ''); if (!t) return ''; var j = new Date(t), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime();
    if (t >= d0) return 'aujourd’hui'; if (t >= d0 - 864e5) return 'hier';
    return 'le ' + ('0' + j.getDate()).slice(-2) + '/' + ('0' + (j.getMonth() + 1)).slice(-2) + (j.getFullYear() !== n.getFullYear() ? '/' + j.getFullYear() : '');
  }
  var SV = {
    du: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
    tr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    re: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>'
  };
  /* « Supprimés » en bas de la liste : rien n'est effacé, on peut tout remettre (règle de l'Espace : il ne supprime jamais rien tout seul) */
  function supHTML(el) {
    var S = []; try { S = window.PCPROD && PCPROD.supprimes ? PCPROD.supprimes() : []; } catch (e) {} if (!S.length) return '';
    var on = !!el._pdlSx, n = S.length;
    return '<section class="pdl-s pdl-sx"><div class="pdl-ft"><span>Supprimés</span><em>' + n + '</em></div>' +
      '<div class="pdl-c" data-pdlt=""><button type="button" class="pdl-r" data-pdls="voir" aria-expanded="' + on + '"><span class="x"><b>' + n + ' produit' + (n > 1 ? 's' : '') + ' mis de côté</b><em>Vos devis déjà faits ne changent pas</em><i class="pdl-et n">' + (on ? 'Appuyez pour les cacher' : 'Appuyez pour les voir et les remettre') + '</i></span><span class="p pdl-sxc' + (on ? ' on' : '') + '">' + V.ic('chev', 2) + '</span></button></div>' +
      (on ? S.map(function (e) { var p = e.p || {};
        return '<div class="pdl-c" data-pdlt=""><div class="pdl-r pdl-rs"><span class="x"><b>' + esc(p.d || '') + '</b><em>' + (e.g === 'prestation' ? 'Main-d’œuvre' : 'Fourniture') + (e.prix > 0 ? ' · ' + esc(eu(e.prix)) + ' HT / ' + esc(e.u) : '') + '</em><i class="pdl-et n">Supprimé ' + esc(quand(e.le) || '') + '</i></span>' +
          '<button type="button" class="pdl-rm" data-pdls="rem" data-c="' + esc(p.c || '') + '">' + SV.re + 'Remettre</button></div></div>'; }).join('') : '') + '</section>';
  }
  /* petite carte au centre, comme les grandes applis : « Supprimer ce produit ? » Garder / Supprimer */
  function carte(o, el) {
    var p = o.pd, W = d.createElement('div'); W.className = 'pdl-dlw';
    W.innerHTML = '<i class="pdl-dlv" data-pdls="non"></i><div class="pdl-dl" role="dialog" aria-modal="true"><b>Supprimer ce produit ?</b><p><strong>' + esc(o.t) + '</strong> ne sera plus proposé dans vos nouveaux devis. Vos devis déjà faits ne changent pas. Vous pouvez le remettre quand vous voulez, dans « Supprimés » en bas de la liste.</p>' +
      '<div class="pdl-dlb"><button type="button" data-pdls="non">Garder</button><button type="button" class="go" data-pdls="oui">Supprimer</button></div></div>';
    W._c = p.c; W._el = el; d.getElementById('v2').appendChild(W); requestAnimationFrame(function () { W.classList.add('on'); });
  }
  function refait() { setTimeout(function () { try { V.remplir('produits'); } catch (e) {} }, 30); }
  function actif(el) { return !R.classList.contains('v2-tab') && !R.classList.contains('v2-grand'); }

  /* 2/1 Cyril (capture 10h49) : un produit sans nom (ex. ligne importée vide) faisait planter toute la page, qui tombait sur
     « Cette page est en train d'être refaite ». Maintenant un nom vide devient « Sans nom », et si une erreur reste, on garde la liste simple. */
  V.RENDU.produits = function (v, el) {
    var h = r0(v, el), x;
    try { x = rendu(v, el, h); } catch (e) { try { console.error(e); } catch (_) {} el.classList.remove('v2-pdx', 'pdl-rep', 'pdl-f'); repli(el, h, e); return h; }
    if (x === h && !el.classList.contains('v2-pdx')) repli(el, h, null);
    return x;
  };
  V.RENDU.produits._pdx = 1; window.PCV2PDX = 20;
  /* 2/1 Cyril (14h20 : toujours l'ancien rendu sur son téléphone, pas reproduit ici) : si la page retombe sur l'ancien rendu,
     on envoie POURQUOI avec les bugs anonymes (bugs.js : copie, appareil) : l'erreur, l'onglet, la taille des listes. Jamais de nom ni de prix. */
  function repli(el, h, e) {
    try {
      if (!window.PCBUG || R.classList.contains('v2-tab') || h == null) return; var A = null; try { A = window.PCPROD && PCPROD.v2 && PCPROD.v2(); } catch (_) {}
      var L = A && A.L, st = e && e.stack ? String(e.stack).split('\n').slice(0, 3).join(' < ').replace(/https?:\/\/[^\s)]*\//g, '') : '';
      var info = 'Produits ancien rendu · ' + (e ? 'erreur ' + (e.message || e) : 'sans erreur') + ' · onglet ' + (A ? A.seg : 'liste pas prête') +
        ' · tab ' + R.classList.contains('v2-tab') + ' grand ' + R.classList.contains('v2-grand') + ' · h ' + (h == null ? 'vide' : (/v2-cartes/.test(h) ? 'cartes' : /v2-vd/.test(h) ? 'vd' : 'autre')) +
        ' · ' + (L ? L.length : '?') + ' lignes / ' + ((el._L || []).length) + (st ? ' · ' + st : '');
      PCBUG(info.slice(0, 300), 'v2-produits.js');
    } catch (_) {}
  }
  /* 2/1 (rapport du téléphone de Cyril, proclik-cliky#201) : sur son compte la liste est tout en haut du rendu (sans parent),
     et « outerHTML = » refuse alors de la remplacer (« its parent is not an Element ») : page retombée sur l'ancien rendu. */
  function remplace(li, html) { var z = d.createElement('template'); z.innerHTML = html; li.parentNode.replaceChild(z.content, li); }
  function ouvreA(a) {
    if (!a) return; var x = d.createElement('button'); x.type = 'button'; x.hidden = true; x.setAttribute(a[0], a[1] == null ? '' : a[1]);
    d.body.appendChild(x); try { x.click(); } catch (e) {} x.remove();
    [20, 90, 200, 450].forEach(function (ms) { setTimeout(function () { if (V.courant && V.courant() === 'produits') V.remplir('produits'); }, ms); });
  }
  function rendu(v, el, h) {
    el._pdlRay = 0; el.classList.remove('pdl-ry0', 'pdl-ry1');
    var A = null; try { A = window.PCPROD && PCPROD.v2 && PCPROD.v2(); } catch (e) {}
    /* 2/1 Cyril : jamais l'ancien style, même quand la liste n'est pas prête (Base Cliky qui charge sur un vrai compte) : on garde la dernière */
    if (A) { el._pA = A; el._sk = 0; } else A = el._pA || null;
    if (actif(el) && A && h != null && (A.seg === 'prix' || A.seg === 'cliky') && /v2-cartes|v2-vd/.test(h)) return autres(A, h, el);
    /* Base Cliky encore en chargement (PCPROD.v2 rend null) : le nouveau style avec « La Base Cliky se charge… », plus l'ancienne page */
    if (actif(el) && !A && h != null && /v2-cartes|v2-vd/.test(h)) return autres({ seg: 'cliky' }, h, el);
    if (!actif(el) || !A || h == null || h.indexOf('v2-cartes') < 0) { el.classList.remove('v2-pdx', 'pdl-rep', 'pdl-f'); return h; }
    if (A.seg !== 'produit' && A.seg !== 'pose') { el.classList.remove('v2-pdx', 'pdl-rep', 'pdl-f'); return h; }
    var Ls = el._L || [], P = A.L || [], t = d.createElement('template'); t.innerHTML = h;
    var li = t.content.querySelector('.v2-cartes'); if (!li) { el.classList.remove('v2-pdx'); return h; }
    /* 2/1 Cyril (capture 11h11) : sur un vrai compte, la liste lue dans l'ancienne page n'a pas toujours autant de lignes que la liste
       des produits (ligne « Prix changés par Cliky », produit ajouté depuis la Base Cliky…) : la page restait à l'ancien style.
       Maintenant on refait les lignes d'après la liste des produits, pour que Modifier ouvre toujours le bon. */
    if (P.length !== Ls.length) el._L = P.map(function (o) { return { t: o.t, s: o.s, v: o.v, go: function () { ouvreA(o.a); } }; });
    /* 1/1 Cyril (planches 284 à 287) : plus de titre ni de cases de chiffres ; en haut une barre « Chercher un produit », les onglets dessous.
       La barre est la seule entrée de la recherche : on écrit dans la case du clavier de l'Espace, la barre montre ensuite « mot · N trouvés × ». */
    var tt = t.content.querySelector('.v2-tt');
    if (tt) {
      tt.classList.add('pdl-tt');
      tt.innerHTML = '<button type="button" class="pdl-sb" data-pdlq="1" aria-label="Chercher un produit">' + V.ic('loupe', 1.8) +
        '<span class="pdl-sbt">Chercher un produit</span><i class="pdl-sbx" data-pdlq="0" role="button" aria-label="Enlever la recherche">' + V.ic('croix', 2) + '</i></button>' +
        '<input type="search" class="pdl-in" data-pdli="1" aria-label="Chercher un produit" placeholder="Chercher un produit" enterkeyhint="search" autocomplete="off" value="' + esc(Q) + '">';
    }
    /* 2/1 Cyril (choix A, planche 18) : onglet Fournitures = les fournitures, onglet Poses = les poses ; en tête de Fournitures,
       « N nouveaux prix à vérifier › » (point rouge) seulement s'il y en a : elle ouvre les nouveaux prix des fournisseurs (ancien onglet Mes prix) */
    var SP = A.seg === 'pose', tete = '', G = [], GI = {}, nP = 0, HB = [];
    if (!SP && A.nU > 0) tete += '<button type="button" class="pdl-r pdl-a" data-pdlpx="prix"><span class="ic">' + V.ic('eclair', 1.5) + '</span><span class="x"><b>' + A.nU + ' nouveau' + (A.nU > 1 ? 'x' : '') + ' prix à vérifier</b><em>Vos fournisseurs ont changé des prix</em></span><i class="pdl-pt"></i></button>';
    P.forEach(function (o, i) { try {
      o.t = S(o.t) || 'Sans nom';
      var p = o.pd, row;
      if (p ? (p.g === 'prestation') !== SP : SP) return;
      if (p) { p.f = S(p.f) || 'Autres'; p.x = S(p.x); p.fo = S(p.fo); p.u = S(p.u); p.cond = S(p.cond); p.p = typeof p.p === 'number' ? p.p : parseFloat(S(p.p).replace(',', '.')) || 0; }
      if (!p) { tete += '<button type="button" class="pdl-r pdl-a" data-v2l="' + i + '"><span class="ic">' + V.ic('eclair', 1.5) + '</span><span class="x"><b>' + esc(o.t) + '</b><em>' + esc(o.s || '') + '</em></span>' + (o.r ? '<i class="pdl-pt"></i>' : '') + '</button>'; return; }
      var po = p.g === 'prestation', emb = emballage(o.t, p);
      /* 1/1 Cyril (planches 300, 308, 309) : chaque bloc toujours rempli, même hauteur : nom en gras, ligne grise (fournisseur · emballage,
         ou ce que comprend la pose), puis une ligne d'état : verte quand tout va bien, grise pour un produit neuf, rouge s'il manque quelque chose */
      var gris = po ? (p.x ? esc(p.x) : 'Main-d’œuvre') : ([p.fo ? esc(p.fo) : '', emb].filter(Boolean).join(' · ') || 'Fourniture');
      var et = !(p.p > 0) ? ['r', 'Pas de prix · à compléter'] : p.n > 0 ? ['v', 'Dans ' + p.n + ' devis' + (quand(p.le) ? ' · ' + (p.n > 1 ? 'le dernier ' : '') + quand(p.le) : '')] : ['n', 'Pas encore utilisé'];
      /* 1/1 (planche 331) : une pose composée suit les prix de ses produits ; rouge si elle fait perdre de l'argent ou si sa marge a baissé */
      var mq = po && window.PCFICHE && PCFICHE.marge ? PCFICHE.marge({ cm: p.cm, h: p.h, th: p.th, p: p.p, mg: p.mg }) : null;
      if (mq && mq.m < 0) et = ['r', 'Vendu à perte · revient ' + eu(mq.rv)];
      else if (mq && mq.m0 != null && mq.m < mq.m0 - 1) et = ['r', 'Marge en baisse · ' + nb(mq.m, 0) + ' % au lieu de ' + nb(mq.m0, 0) + ' %'];
      var det = [o.t.length > 34 ? '<p class="pdl-det">' + esc(o.t) + '</p>' : '', p.x ? '<p class="pdl-det">' + esc(p.x) + '</p>' : ''].join('');
      var li2 = [];
      /* fournitures : dans un devis, le prix reçoit votre marge sur le matériel (devis-simple.js) */
      var vt = vente(p); if (vt && vt.m > 0 && vt.pv > 0) li2.push(['eur', 'Vendu <b>' + esc(eu(vt.pv)) + ' HT</b> dans vos devis <em class="pdl-mg">Marge ' + nb(vt.m, vt.m % 1 ? 1 : 0) + ' %</em>']);
      row = '<div class="pdl-c' + (el._pdlO === i ? ' on' : '') + '" data-pdlt="' + esc(sansAcc(o.t + ' ' + p.f + ' ' + p.x + ' ' + (p.fo || ''))) + '">' +
        '<button type="button" class="pdl-r" data-pdlo="' + i + '" aria-expanded="' + (el._pdlO === i) + '">' +
        '<span class="x"><b>' + (p.i ? '<i class="pdl-mi">' + p.i + '</i>' : miniIc(o.t, p.g === 'prestation' ? "Main-d'œuvre" : p.f)) + esc(o.t) + '</b><em>' + gris + '</em><i class="pdl-et ' + et[0] + '">' + esc(et[1]) + '</i></span>' +
        '<span class="p">' + prixH(o.v, p.u) + '</span></button>' +
        '<div class="pdl-p"><div class="pdl-pi"><i class="pdl-chv" data-pdlo="' + i + '" role="button" aria-label="Refermer">' + V.ic('chev', 2) + '</i>' + det + li2.map(function (l) { return '<div class="pdl-l"><i>' + V.ic(l[0], 1.6) + '</i><span>' + l[1] + '</span></div>'; }).join('') +
        '<div class="pdl-b3"><button type="button" data-v2l="' + i + '">' + V.ic('crayon', 1.7) + 'Modifier</button>' +
        '<button type="button" data-pdls="dup" data-pdli2="' + i + '">' + SV.du + 'Dupliquer</button>' +
        '<button type="button" data-pdls="sup" data-pdli2="' + i + '">' + SV.tr + 'Supprimer</button></div>' +
        (window.PCDS && PCDS.ajoutProduit ? '<button type="button" class="pdl-aj" data-pdla="ouvre" data-pdli2="' + i + '">' + V.ic('Devis', 1.7) + 'Ajouter à un devis</button>' : '') + '</div></div></div>';
      if (!GI[p.f]) { GI[p.f] = { f: p.f, r: [], mi: p.i ? '<i class="pdl-mi">' + p.i + '</i>' : miniIc(o.t, p.g === 'prestation' ? "Main-d'œuvre" : p.f) }; G.push(GI[p.f]); } GI[p.f].r.push(row); nP++; if (p.n > 0) HB.push({ n: p.n, r: row });
    } catch (e) {
      /* un produit illisible ne fait plus revenir l'ancienne page : il reste dans la liste, en bloc simple */
      try { console.error(e); } catch (_) {}
      if (!GI.Autres) { GI.Autres = { f: 'Autres', r: [] }; G.push(GI.Autres); }
      GI.Autres.r.push('<div class="pdl-c" data-pdlt="' + esc(sansAcc(S(o.t))) + '"><button type="button" class="pdl-r" data-v2l="' + i + '"><span class="x"><b>' + esc(S(o.t) || 'Sans nom') + '</b><em>À vérifier</em><i class="pdl-et r">Fiche incomplète · à compléter</i></span><span class="p"></span></button></div>');
    } });
    var RY = rayons(el, A.seg, G, nP, HB.sort(function (x, y) { return y.n - x.n; }).slice(0, 5).map(function (o) { return o.r; }));
    var L = '<div class="pdl-list" data-pdll="1">' + (tete ? '<section class="pdl-s0">' + tete + '</section>' : '') +
      RY.h + secs(G, RY.on) +
      (nP ? '' : '<div class="pdl-rien">' + (SP ? 'Pas encore de pose. Avec + vous créez votre première pose.' : 'Pas encore de fourniture. Avec + vous créez votre premier produit.') + '</div>') +
      supHTML(el) + '<div class="pdl-rien" hidden>' + (SP ? 'Aucune pose ne correspond' : 'Aucun produit ne correspond') + '</div></div>';
    remplace(li, L);
    el.classList.add('v2-pdx'); el._pdlP = P;
    var o = d.createElement('div'); o.appendChild(t.content.cloneNode(true));
    setTimeout(function () { pose(el); }, 0);
    return o.innerHTML;
  }

  /* ---------- 1/1 Cyril (planche 326) : Mes prix et Base Cliky avec les mêmes blocs que Mes produits, sans les cases de chiffres du haut ---------- */
  function barre(t, ph) {
    t.classList.add('pdl-tt');
    t.innerHTML = '<button type="button" class="pdl-sb" data-pdlq="1" aria-label="' + esc(ph) + '">' + V.ic('loupe', 1.8) + '<span class="pdl-sbt">' + esc(ph) + '</span><i class="pdl-sbx" data-pdlq="0" role="button" aria-label="Enlever la recherche">' + V.ic('croix', 2) + '</i></button>' +
      '<input type="search" class="pdl-in" data-pdli="1" aria-label="' + esc(ph) + '" placeholder="' + esc(ph) + '" enterkeyhint="search" autocomplete="off" value="' + esc(Q) + '">';
  }
  function txt(e) { return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  /* 2/1 Cyril (planches 313 et 326) : la mini-icône grise devant le nom, aussi dans Mes prix et la Base Cliky */
  function miniIc(nom, fam) {
    var P = window.PCPROD, k = '';
    try { if (S(fam) && P && P.icones) P.icones().some(function (o) { if (o.famille === fam) { k = o.i; return true; } return false; }); } catch (e) {}
    var n = sansAcc(nom + ' ' + fam);
    if (!k) k = /fenetre|porte|menuis|volet/.test(n) ? 'fenetre' : /parquet|sol|carrel/.test(n) ? 'parquet' : /rail|montant|ossature|fourrure/.test(n) ? 'ossature' : /pose|main.d.oeuvre|deplacement|heure/.test(n) ? 'casque' : /plaque|ba1[0358]|placo|cloison/.test(n) ? 'ba13' : /enduit|bande/.test(n) ? 'enduit' : /laine|isol/.test(n) ? 'laine' : /vis\b|cheville/.test(n) ? 'vis' : 'colis';
    var h = ''; try { h = k && P && P.icone ? P.icone(k) : ''; } catch (e) {}
    return h ? '<i class="pdl-mi">' + h + '</i>' : '';
  }
  function blocP(i, t, gris, et, pv, u, av, ex, key, mi) {
    return '<div class="pdl-c' + (ex ? '' : ' pdl-nx') + '" data-pdlt="' + esc(sansAcc(key || t)) + '"><button type="button" class="pdl-r" data-pdlo="' + i + '" aria-expanded="false"><span class="x"><b>' + (mi || '') + esc(t) + '</b><em>' + esc(gris) + '</em><i class="pdl-et ' + et[0] + '">' + esc(et[1]) + '</i></span>' +
      '<span class="p">' + prixH(pv, u) + (av ? '<s class="pdl-av">' + esc(av) + '</s>' : '') + '</span></button>' + (ex ? '<div class="pdl-p"><div class="pdl-pi"><i class="pdl-chv" data-pdlo="' + i + '" role="button" aria-label="Refermer">' + V.ic('chev', 2) + '</i>' + ex + '</div></div>' : '') + '</div>';
  }
  function autres(A, h, el) {
    el._sk = 0;
    var t = d.createElement('template'); t.innerHTML = h; var li = t.content.querySelector('.v2-cartes') || t.content.querySelector('.v2-vd'), tt = t.content.querySelector('.v2-tt'); if (!li) return h;
    if (tt) barre(tt, A.seg === 'cliky' ? 'Chercher dans la Base Cliky' : 'Chercher un prix');
    var L = '', n = 0;
    if (A.seg === 'prix') {
      var Wp = d.getElementById('pr-prix'); if (!Wp || !Wp.querySelector('.upd')) Wp = d.getElementById('a-prix');
      var U = Wp ? [].slice.call(Wp.querySelectorAll('.upd')).filter(function (u) { return !u.closest('#v2') && !u.hidden; }) : [];
      var RP = []; el._pdlU = U; var rest = U.filter(function (u) { return !u.classList.contains('done'); }).length;
      L = U.map(function (u, i) { try {
        var b = u.querySelector('div>b') || u.querySelector('b'), sm = u.querySelector('small'), ch = u.querySelector('.ch'), nv = ch && ch.querySelector('b'), av = ch && ch.querySelector('s'), up = ch && ch.querySelector('.up'), u2 = ch && ch.querySelector('small'),
          ok = u.querySelector('[data-ok]'), no = u.querySelector('[data-no]'), fait = u.classList.contains('done'), pl = u.querySelector('.pill');
        var nom = cap(txt(b).replace(/^nouvel article\s*:\s*/i, '')), nouv = /^nouvel article/i.test(txt(b)), gris = sm ? txt(sm).split(' · ').slice(0, 2).join(' · ').replace(/\s*⚠.*$/, '') : '';
        if (nouv) gris = gris.replace(/référence absente de votre base/i, 'pas dans vos produits');
        var pc = up ? txt(up) : '', baisse = /^[-−]/.test(pc);
        var et = fait ? ['n', pl ? txt(pl) : 'Fait'] : nouv ? ['v', 'Nouvel article'] : pc ? (baisse ? ['v', 'Prix en baisse ' + pc] : ['r', 'Prix en hausse ' + pc + ' · à vérifier']) : ['n', 'Nouveau prix'];
        var uu = u2 ? txt(u2).replace(/^le\s+/i, '').replace(/^mètre$/, 'ml') : 'u';
        var ex = fait ? '' : '<div class="pdl-b3">' + (no ? '<button type="button" data-pdlu="no" data-k="' + i + '">' + esc(txt(no)) + '</button>' : '') + (ok ? '<button type="button" class="pdl-go" data-pdlu="ok" data-k="' + i + '">' + esc(/accepter/i.test(txt(ok)) && nv ? 'Prendre ' + txt(nv) : txt(ok)) + '</button>' : '') + '</div>';
        n++; var rw = blocP(i, nom, gris, et, nv ? txt(nv) : '', uu, av ? 'avant ' + txt(av) : '', ex, nom + ' ' + gris, miniIc(nom, '')); RP.push({ f: metier('', nom), r: rw, mi: miniIc(nom, '') }); return rw;
      } catch (e) { try { console.error(e); } catch (_) {} return ''; } }).join('');
      var tout = rest > 1 ? '<button type="button" class="pdl-tout" data-pdlu="tout">Tout accepter</button>' : '';
      var GP = [], GPI = {}; RP.forEach(function (o) { if (!GPI[o.f]) { GPI[o.f] = { f: o.f, r: [], mi: o.mi }; GP.push(GPI[o.f]); } GPI[o.f].r.push(o.r); });
      GP.sort(function (x, y) { return ordreM(x.f) - ordreM(y.f); });
      var RY = rayons(el, 'prix', GP, RP.length, null);
      L = '<div class="pdl-list" data-pdll="1"><button type="button" class="pdl-rb pdl-rbx" data-pdlpx="produit">' + V.ic('chev', 2) + 'Fournitures</button>' + (el._pdlRay ? '<div class="pdl-s0"><div class="pdl-ft"><span>Nouveaux prix de vos fournisseurs</span><em>' + rest + '</em>' + tout + '</div></div>' + RY.h + secs(GP, RY.on) :
        '<section class="pdl-s"><div class="pdl-ft"><span>Nouveaux prix de vos fournisseurs</span><em>' + rest + '</em>' + tout + '</div>' + (L || '<div class="pdl-rien">Tous vos prix sont à jour</div>') + '</section>') + '<div class="pdl-rien" hidden>Aucun prix ne correspond</div></div>';
    } else {
      var B = null; try { B = window.PCPROD && PCPROD.bcListe ? PCPROD.bcListe() : null; } catch (e) {}
      if (B) B = B.filter(function (a) { return a && typeof a === 'object'; }).map(function (a) {
        return { c: a.c, d: S(a.d) || 'Sans nom', f: metier(S(a.f), S(a.d)), cond: S(a.cond), four: S(a.four), pc: typeof a.pc === 'number' ? a.pc : parseFloat(S(a.pc).replace(',', '.')) || 0, par: S(a.par), mes: S(a.mes), etat: S(a.etat), dans: !!a.dans };
      });
      el._pdlB = B || [];
      var G = [], GI = {}, FO = {}, ROWS = {}; (B || []).forEach(function (a, i) {
        if (a.four) FO[a.four] = 1; if (S4 && a.four !== S4) return;
        /* 326 : « ERAL · Plaque 3 m² · 2,63 €/m² » (fournisseur, emballage, prix utile) */
        var emb = a.cond ? cap(a.cond.replace(/\s*\(([^)]*)\)/, ' $1')) : '';
        var utile = a.mes.replace(/^soit\s+/i, '').replace(/(\d+),(\d{3})/, function (m, e, c) { return nb(parseFloat(e + '.' + c), 2); }).replace(/\s*€\s*\/\s*/, ' €/');
        var gris = [a.four, emb, utile].filter(Boolean).join(' · ');
        var et = a.dans ? ['v', 'Dans vos produits'] : a.etat ? ['n', cap(a.etat)] : ['n', 'Ajouter à mes produits'];
        if (!(a.pc > 0)) et = ['r', 'Pas de prix · à vérifier'];
        var row = blocP(i, a.d, gris || 'Base Cliky', et, a.pc > 0 ? eu(a.pc) : '—', a.par, '', '', a.d + ' ' + gris, miniIc(a.d, a.f)).replace('</button>', '</button>').replace('<span class="p">', '<span class="p pdl-bcp">').replace(/<\/span><\/button>/, '</span><i class="pdl-bca' + (a.dans ? ' ok' : '') + '" role="button" ' + (a.dans ? 'aria-label="Déjà dans vos produits"' : 'data-pdlb="' + i + '" aria-label="Ajouter à mes produits"') + '>' + (a.dans ? '' : '+') + '</i></button>');
        var f = a.f || 'Autres'; if (!GI[f]) { GI[f] = { f: f, r: [], mi: miniIc(a.d, a.f) }; G.push(GI[f]); } GI[f].r.push(row); ROWS[i] = row; n++;
      });
      var fos = Object.keys(FO);
      /* 2/1 Cyril (planche 17, « 1 et 3 ») : les familles dans l'ordre d'un chantier, la liste des rayons d'abord, un appui ouvre le rayon ;
         « Vos habituels » en haut = les articles les plus mis en devis (compteurs de l'appareil). La recherche cherche toujours partout. */
      G.sort(function (x, y) { return ordreM(x.f) - ordreM(y.f); });
      var hab = [];
      if (B && B.length) { var U1 = lsJ('pc-base-usage'), U2 = lsJ('pc-ds-usage');
        hab = B.map(function (a, i) { return { i: i, n: (+U1[a.d.toLowerCase()] || 0) + (+U2[a.c] || 0) + (+U2['V-' + a.c] || 0) }; })
          .filter(function (o) { return o.n > 0 && ROWS[o.i]; }).sort(function (x, y) { return y.n - x.n; }).slice(0, 5).map(function (o) { return ROWS[o.i]; }); }
      var RY = rayons(el, 'cliky', B && B.length ? G : [], n, hab);
      L = '<div class="pdl-list" data-pdll="1">' + (fos.length > 1 ? '<div class="vb-ch pdl-fo">' + ['Tous'].concat(fos).map(function (f) { var on = f === 'Tous' ? !S4 : S4 === f; return '<button type="button" data-pdlf="' + esc(f) + '"' + (on ? ' class="on"' : '') + '>' + esc(f) + '</button>'; }).join('') + '</div>' : '') +
        (B == null ? (el._sk = 1, [0, 1, 2, 3, 4, 5].map(function (k) { return blocP(k, 'Chargement en cours', 'Base Cliky', ['n', 'Un instant'], '0,00 €', 'u', '', '', ''); }).join('')) : !B.length ? '<div class="vb-cd pdl-vide"><div class="vb-t"><b>Base Cliky</b></div><p>Les prix de vos fournisseurs que Cliky utilise pour vos pré-devis s’afficheront ici. Avec + vous les ajoutez à vos produits.</p></div>' :
          RY.h + secs(G, RY.on)) +
        '<div class="pdl-rien" hidden>Aucun article ne correspond</div></div>';
    }
    remplace(li, L);
    el.classList.add('v2-pdx'); el._pdlP = [];
    var o = d.createElement('div'); o.appendChild(t.content.cloneNode(true));
    setTimeout(function () { pose(el); }, 0);
    return o.innerHTML;
  }
  var S4 = ''; /* fournisseur choisi dans la Base Cliky */
  var RAYS = {}; /* rayon ouvert par onglet ('' = la liste des rayons) */
  /* 2/1 Cyril (planche 17 « 1 et 3 », puis « dans Mes produits et Mes prix aussi ») : dès qu'une liste est longue (12 articles et 3 familles),
     la liste des rayons d'abord, un appui ouvre le rayon, « ‹ Rayons » pour revenir ; « Vos habituels » au-dessus. La recherche cherche partout. */
  function rayons(el, seg, G, n, hab) {
    el._pdlRay = 0; el._pdlSeg = seg; el.classList.remove('pdl-ry0', 'pdl-ry1');
    if (n < 12 || G.length < 3) return { h: '', on: '' };
    var R0 = RAYS[seg] || ''; if (R0 && !G.some(function (g) { return g.f === R0; })) R0 = RAYS[seg] = '';
    el._pdlRay = 1; var q = !!Q.trim(); el.classList.toggle('pdl-ry0', !q && !R0); el.classList.toggle('pdl-ry1', !q && !!R0);
    return { on: R0, h: (hab && hab.length ? '<div class="pdl-s0 pdl-hab"><div class="pdl-ft"><span>Vos habituels</span><em>' + hab.length + '</em></div>' + hab.join('') + '</div>' : '') +
      '<div class="pdl-ray"><div class="pdl-ft"><span>Rayons</span><em>' + n + ' article' + (n > 1 ? 's' : '') + '</em></div><div class="pdl-rc">' +
      G.map(function (g) { return '<button type="button" class="pdl-rr" data-pdlry="' + esc(g.f) + '"><span class="ic">' + (g.mi || '') + '</span><b>' + esc(g.f) + '</b><em>' + g.r.length + '</em><s>' + V.ic('chev', 2) + '</s></button>'; }).join('') + '</div></div>' +
      '<button type="button" class="pdl-rb" data-pdlry="">' + V.ic('chev', 2) + 'Rayons</button>' };
  }
  function secs(G, on) { return G.map(function (g) { return '<section class="pdl-s' + (on && g.f === on ? ' on' : '') + '"><div class="pdl-ft"><span>' + esc(g.f) + '</span><em>' + g.r.length + '</em></div>' + g.r.join('') + '</section>'; }).join(''); }
  function lsJ(k) { try { var x = JSON.parse(localStorage.getItem(k) || 'null'); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
  /* 2/1 Cyril (« vraiment brouillon », planche 15) : 79 rubriques brutes (« Plaques de plâtre — prix remisé ERAL »…) → 11 familles par métier */
  var METIERS = [[/clim/, 'Clim'], [/plomberie|etancheite . sel/, 'Plomberie'], [/sanitaire/, 'Sanitaire'], [/electricit/, 'Électricité'],
    [/main.d.oeuvre|^pose|prestation/, 'Main-d’œuvre'], [/plaque|complexe|trappe|cloison/, 'Plaques et cloisons'], [/ossature|suspente|appuis|rail|montant|fourrure/, 'Ossature'],
    [/laine|isol|soufflage|pare.vapeur/, 'Isolation'], [/mousse|mastic|\bvis\b|bande|enduit|colle|fixation|protection|outillage|cloueur|consommable/, 'Fixations et consommables'],
    [/porte|chassis|menuiserie|quincaillerie|plinthe|escalier|fenetre/, 'Menuiserie'], [/\bsols?\b|plancher|carrelage|faience|parquet|ragreage|joints et/, 'Sols et carrelage']];
  var ORDRE = ['Plaques et cloisons', 'Ossature', 'Isolation', 'Menuiserie', 'Fixations et consommables', 'Sols et carrelage', 'Électricité', 'Plomberie', 'Sanitaire', 'Clim', 'Main-d’œuvre', 'Autres'];
  function metier(f, nom) { var x = sansAcc(f.split(' — ')[0] || f).toLowerCase(); for (var i = 0; i < METIERS.length; i++) if (METIERS[i][0].test(x)) return METIERS[i][1];
    var y = sansAcc(nom).toLowerCase(); for (var j = 0; j < METIERS.length; j++) if (METIERS[j][0].test(y)) return METIERS[j][1]; return 'Autres'; }
  function ordreM(f) { var k = ORDRE.indexOf(f); return k < 0 ? 99 : k; }

  /* ---------- mise en place après le dessin : place de la liste, défilement, haut rangé ---------- */
  function plusTop() { var p = d.getElementById('v2-plus'); var r = p && p.getBoundingClientRect(); return r && r.height ? r.top : innerHeight - 90; }
  function place(el, anim) {
    var L = el.querySelector('.pdl-list'), on = el.querySelector('.v2-ong'); if (!L || !on) return;
    var pr = el.getBoundingClientRect(), ob = on.getBoundingClientRect().bottom - pr.top, tt = el.querySelector('.v2-tt'), tr = tt && tt.getBoundingClientRect();
    /* 2/1 Cyril : le haut et les onglets restent toujours en place (plus de trait ni de haut qui se range) */
    var top = ob + 12, bas = plusTop() - pr.top - 12;
    L.style.transition = anim ? '' : 'none';
    if (tr && tr.width) { L.style.left = (tr.left - pr.left) + 'px'; L.style.right = (pr.right - tr.right) + 'px'; }
    L.style.top = top + 'px'; L.style.height = Math.max(80, bas - top) + 'px';
    if (!anim) { void L.offsetHeight; L.style.transition = ''; }
  }
  function filtre(el) {
    var q = sansAcc(Q).trim(), n = 0;
    el.querySelectorAll('.pdl-s').forEach(function (s) {
      var k = 0; s.querySelectorAll('.pdl-c').forEach(function (r) { var ok = !q || r.getAttribute('data-pdlt').indexOf(q) >= 0; r.hidden = !ok; if (ok) k++; });
      s.hidden = !k; n += k; var e = s.querySelector('.pdl-ft em'); if (e) e.textContent = k;
    });
    var s0 = el.querySelector('.pdl-s0'); if (s0) s0.hidden = !!q;
    if (el._pdlRay) { var r0 = RAYS[el._pdlSeg] || ''; el.classList.toggle('pdl-ry0', !q && !r0); el.classList.toggle('pdl-ry1', !q && !!r0); }
    var z = el.querySelector('.pdl-rien'); if (z) z.hidden = n > 0;
    var sb = el.querySelector('.pdl-sbt'); if (sb) sb.innerHTML = q ? '<b>' + esc(Q.trim()) + '</b> · ' + (n ? n + ' trouvé' + (n > 1 ? 's' : '') : 'aucun') : 'Chercher un produit';
    el.classList.toggle('pdl-f', !!q);
  }
  function pose(el) {
    var L = el.querySelector('.pdl-list'); if (!L) return;
    if (Q) filtre(el);
    place(el, false);
    /* 2/1 : chaque onglet garde sa propre position (changer d'onglet ne reprend plus la position de l'autre, rayon coupé en haut) */
    var SS = el._pdlSS = el._pdlSS || {}, k = (el._pdlRay ? el._pdlSeg + ':' + (RAYS[el._pdlSeg] || '') : el._pdlSeg) || 'x';
    if (el._pdlS === 0) SS[k] = 0; el._pdlS = null;
    if (SS[k]) L.scrollTop = SS[k];
    L.addEventListener('scroll', function () { SS[k] = L.scrollTop; }, { passive: true });
  }

  /* bloc qui s'ouvre (un seul à la fois), retenu au retour sur la page */
  function ouvre(el, c) {
    if (!el || !c) return; var L = el.querySelector('.pdl-list'), on = !c.classList.contains('on');
    el.querySelectorAll('.pdl-c.on').forEach(function (x) { if (x !== c) { x.classList.remove('on'); x.firstChild.setAttribute('aria-expanded', 'false'); } });
    c.classList.toggle('on', on); c.firstChild.setAttribute('aria-expanded', String(on));
    el._pdlO = on ? +c.firstChild.getAttribute('data-pdlo') : null;
    if (on && L) setTimeout(function () { var r = c.getBoundingClientRect(), lr = L.getBoundingClientRect(); if (r.bottom > lr.bottom - 14) L.scrollBy({ top: Math.min(r.bottom - lr.bottom + 14, r.top - lr.top - 34), behavior: 'smooth' }); }, 320);
  }

  d.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var px = t.closest('[data-pdlpx]'); if (px) { e.stopPropagation(); var pgx = px.closest('.v2-pg'), Ax = pgx && pgx._pA; if (pgx) { pgx._pdlS = 0; pgx._pdlO = null; } if (Ax && Ax.seg2) Ax.seg2(px.getAttribute('data-pdlpx')); refait(); return; }
    var aj = t.closest('[data-pdla="ouvre"]'); if (aj) { e.stopPropagation(); var pg0 = aj.closest('.v2-pg'), o0 = pg0 && pg0._pdlP && pg0._pdlP[+aj.getAttribute('data-pdli2')]; if (o0 && o0.pd) AJ.ouvre(o0, +aj.getAttribute('data-pdli2')); return; }
    var ps = t.closest('[data-pdls]'); if (ps) {
      e.stopPropagation(); var k = ps.getAttribute('data-pdls'), w = ps.closest('.pdl-dlw'), pg1 = ps.closest('.v2-pg') || (w && w._el), o1 = pg1 && pg1._pdlP && pg1._pdlP[+ps.getAttribute('data-pdli2')];
      if (k === 'sup' && o1 && o1.pd) carte(o1, pg1);
      else if (k === 'dup' && o1 && o1.pd && window.PCPROD && PCPROD.dupliquer) { var np = PCPROD.dupliquer(o1.pd.c); pg1._pdlO = null; refait(); if (np && PCPROD.modifier) setTimeout(function () { PCPROD.modifier(np.c); }, 80); }
      else if (k === 'non' && w) { w.classList.remove('on'); setTimeout(function () { w.remove(); }, 200); }
      else if (k === 'oui' && w) { if (window.PCPROD && PCPROD.supprimer) PCPROD.supprimer(w._c); if (w._el) w._el._pdlO = null; w.remove(); refait(); }
      else if (k === 'voir' && pg1) { pg1._pdlSx = !pg1._pdlSx; refait(); }
      else if (k === 'rem' && window.PCPROD && PCPROD.remettre) { PCPROD.remettre(ps.getAttribute('data-c')); refait(); }
      return;
    }
    var pu = t.closest('[data-pdlu]'); if (pu) { e.stopPropagation(); var pgu = pu.closest('.v2-pg'), ku = pu.getAttribute('data-pdlu');
      if (ku === 'tout') { var ta = d.getElementById('okall'); if (ta) ta.click(); } else { var uu = pgu && pgu._pdlU && pgu._pdlU[+pu.getAttribute('data-k')], bb = uu && uu.querySelector(ku === 'ok' ? '[data-ok]' : '[data-no]'); if (bb) bb.click(); }
      if (pgu) pgu._pdlO = null; refait(); setTimeout(refait, 300); return; }
    var pb = t.closest('[data-pdlb]'); if (pb) { e.stopPropagation(); var pgb = pb.closest('.v2-pg'), ab = pgb && pgb._pdlB && pgb._pdlB[+pb.getAttribute('data-pdlb')]; if (ab && window.PCPROD && PCPROD.bcAjoute) PCPROD.bcAjoute(ab.c); refait(); return; }
    var pr = t.closest('[data-pdlry]'); if (pr) { e.stopPropagation(); var pgr = pr.closest('.v2-pg'); RAYS[(pgr && pgr._pdlSeg) || 'cliky'] = pr.getAttribute('data-pdlry') || ''; if (pgr) pgr._pdlS = 0; refait(); return; }
    var pf = t.closest('[data-pdlf]'); if (pf) { e.stopPropagation(); S4 = pf.getAttribute('data-pdlf') === 'Tous' ? '' : pf.getAttribute('data-pdlf'); refait(); return; }
    var pn = t.closest('.pdl-nx [data-pdlo]'); if (pn) { e.stopPropagation(); var pgn = pn.closest('.v2-pg'), an = pgn && pgn._pdlB && pgn._pdlB[+pn.getAttribute('data-pdlo')]; if (an) { var x = d.createElement('button'); x.hidden = true; x.setAttribute('data-bc', an.c); d.body.appendChild(x); try { x.click(); } catch (_) {} x.remove(); } return; }
    var oc = t.closest('[data-pdlo]'); if (oc) { e.stopPropagation(); ouvre(oc.closest('.v2-pg'), oc.closest('.pdl-c')); return; }
    var q = t.closest('[data-pdlq]'); if (q) {
      e.stopPropagation(); var pg = q.closest('.v2-pg'), inp = pg.querySelector('.pdl-in');
      if (q.getAttribute('data-pdlq') === '0') { Q = ''; if (inp) inp.value = ''; filtre(pg); var L0 = pg.querySelector('.pdl-list'); if (L0) L0.scrollTop = 0; return; }
      pg.classList.add('pdl-tape'); if (inp) inp.focus();
    }
  }, true);
  d.addEventListener('pc-sxferme', function (e) { var i = e.target; if (i && i.matches && i.matches('[data-pdli]')) { Q = i.value || ''; var pg = i.closest('.v2-pg'); pg.classList.remove('pdl-tape'); filtre(pg); } }, true);
  d.addEventListener('input', function (e) { var i = e.target; if (!i.matches || !i.matches('[data-pdli]')) return; Q = i.value; var pg = i.closest('.v2-pg'); filtre(pg); var L = pg.querySelector('.pdl-list'); if (L) L.scrollTop = 0; });
  /* ---------- « Ajouter à un devis » (1/1 Cyril, planches 289-292) : quel devis (en cours ou nouveau), combien, total ;
     le devis s'ouvre ensuite avec la ligne ajoutée, l'artisan le relit et le met à jour (rien ne part chez le client). ---------- */
  var AJ = (function () {
    var S = null, W = null, DOCS = null, ERR = '', CK = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6.5"/></svg>';
    function nbq(v) { var n = +String(v).replace(',', '.').replace(/[^\d.]/g, ''); return n > 0 ? Math.round(n * 100) / 100 : 0; }
    function tete(cap, t, s) { return '<i class="vl-veil" data-v2rsw="x"></i><div class="vl-sh"><i class="vl-grab"></i><button type="button" class="vl-x" data-v2rsw="x" aria-label="Fermer">' + V.ic('croix', 1.8) + '</button><span class="vl-cap">' + esc(cap) + '</span><b class="vl-t">' + esc(t) + '</b><span class="vl-s">' + esc(s || '') + '</span><div class="fm-z">'; }
    function charge() {
      if (DOCS || !window.PCV || !PCV.api) { if (!window.PCV || !PCV.api) ERR = 'Vos devis s’affichent ici avec votre compte.'; return; }
      PCV.api('/espace/documents').then(function (x) {
        DOCS = (x.documents || []).filter(function (dd) { return dd.type === 'devis' && (dd.statut === 'issued' || dd.statut === 'sent'); })
          .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); }).slice(0, 60);
        if (S && S.dv == null && DOCS.length) S.dv = 0; rendu();
      }, function (e) { ERR = /branch|compte|jeton|401|403/i.test(e && e.message || '') ? 'Vos devis s’affichent ici avec votre compte.' : 'Vos devis ne se chargent pas (pas de connexion ?).'; rendu(); });
    }
    /* 1/1 Cyril (planches 326-328) : en page pleine comme « Nouveau produit » : le menu est caché, Annuler en haut, le bloc du produit
       tel qu'il est dans la liste, 4 devis en cours (+ Chercher), Nouveau devis, la quantité − / +, le total, un seul bouton en bas. */
    function rendu() {
      if (!W || !S) return; var p = S.o.pd, vt = vente(p) || { pv: p.p }, pv = vt.pv || p.p, u = p.u || 'u', e = paquet(S.o.t, p), q = S.q;
      var bd = W.querySelector('.vf-bd'), y = bd ? bd.scrollTop : 0, qs = sansAcc(S.qs || '').trim();
      var DL = DOCS ? DOCS.map(function (x, k) { return { x: x, k: k }; }).filter(function (o) { return !qs || sansAcc((o.x.client || '') + ' ' + (o.x.numero || '') + ' ' + (o.x.titre || o.x.objet || '')).indexOf(qs) >= 0; }) : null;
      var tous = S.tous || qs, vus = DL ? (tous ? DL : DL.slice(0, 4)) : null;
      var lig = vus ? vus.map(function (o) { var x = o.x; return '<div class="vb-rl' + (S.dv === o.k ? ' on' : '') + '" role="button" data-pdla="dv" data-k="' + o.k + '"><span class="vb-rd"></span><span class="x"><b>' + esc(x.client || 'Client') + '</b><small>' + esc([x.titre || x.objet || ('Devis' + (x.numero ? ' n° ' + x.numero : '')), x.ht != null ? eu(+x.ht) + ' HT' : ''].filter(Boolean).join(' · ')) + '</small></span></div>'; }).join('') +
          (DL && !tous && DL.length > 4 ? '<div class="vb-rl" role="button" data-pdla="tous"><span class="vb-pl">' + V.ic('chev', 2) + '</span><span class="x"><b>Voir les ' + DL.length + ' devis</b></span></div>' : '') +
          (qs && !DL.length ? '<div class="vb-rl"><span class="x"><small>Aucun devis pour « ' + esc(S.qs) + ' »</small></span></div>' : '')
        : '<div class="vb-rl"><span class="x"><small>' + esc(ERR || 'Chargement de vos devis…') + '</small></span></div>';
      var soit = e && /^(ml|m²|m³|kg|l)$/.test(e.mu) && q > 0 && (u === e.mu || (e.mu === 'ml' && /^(m|ml)$/.test(u))) ? Math.ceil(q / e.q - 1e-9) : 0;
      var blk = ''; try { var pg = d.querySelector('#v2 .v2-pg.v2-pdx'), b0 = pg && pg.querySelector('.pdl-r[data-pdlo="' + S.i + '"]'); if (b0) { var c0 = b0.cloneNode(true); c0.removeAttribute('data-pdlo'); blk = c0.outerHTML.replace(/^<button/, '<div').replace(/<\/button>$/, '</div>'); } } catch (x) {}
      W.innerHTML = (window.PCFICHE ? PCFICHE.nav(['x', 'Annuler'], 'Ajouter à un devis', '') : '') + '<div class="vf-bd">' +
        (blk ? '<div class="vb-sec"><span>Le produit</span><span>' + esc(eu(pv)) + ' HT / ' + esc(u) + ' dans vos devis</span></div><div class="v2-pdx vf-ap"><div class="pdl-c">' + blk + '</div></div>' : '') +
        '<div class="vb-cd"><div class="vb-t"><b>Dans quel devis ?</b>' + (DOCS && DOCS.length > 1 ? '<button type="button" data-pdla="cher">' + V.ic('loupe', 1.8) + 'Chercher</button>' : '') + '</div>' +
        (S.cher ? '<input class="vb-in" data-pdlqs="1" style="margin:8px 0 4px" placeholder="Nom du client, n° du devis" value="' + esc(S.qs || '') + '" autocomplete="off" enterkeyhint="search">' : '') + lig +
        '<div class="vb-rl' + (S.dv === -1 ? ' on' : '') + '" role="button" data-pdla="dv" data-k="-1"><span class="vb-pl">+</span><span class="x"><b>Nouveau devis</b><small>Pour un autre client</small></span></div></div>' +
        '<div class="vb-cd"><div class="vb-t"><b>Quantité</b>' + (soit ? '<a>soit ' + soit + ' ' + esc(e.mot) + (soit > 1 ? (/eau$/.test(e.mot) ? 'x' : 's') : '') + '</a>' : '') + '</div><div class="vb-qt"><div class="q"><button type="button" data-pdla="m" aria-label="Moins"><svg viewBox="0 0 16 16"><path d="M3 8h10"/></svg></button>' +
        '<input data-pdlq2 inputmode="decimal" enterkeyhint="done" aria-label="Quantité" value="' + esc(nb(q, q % 1 ? 2 : 0).replace(/,?0+$/, '') || '0') + '"><small>' + esc(u === 'u' ? '' : u) + '</small>' +
        '<button type="button" data-pdla="p" aria-label="Plus"><svg viewBox="0 0 16 16"><path d="M3 8h10M8 3v10"/></svg></button></div><div class="t"><b>' + esc(eu(pv * q)) + '</b><small>HT · ajouté au devis</small></div></div></div>' +
        '</div><div class="vf-ft"><button type="button" class="vb-b go" data-pdla="ok"' + (S.dv == null || !(q > 0) ? ' disabled' : '') + '>' + V.ic('Devis', 1.7) + 'Ajouter au devis</button></div>';
      var b2 = W.querySelector('.vf-bd'); if (b2 && y) b2.scrollTop = y;
      var qi = W.querySelector('[data-pdlqs]'); if (qi && S.focQ) { S.focQ = 0; qi.focus(); try { qi.setSelectionRange(qi.value.length, qi.value.length); } catch (x) {} }
    }
    function ferme() { S = null; if (W) { W.classList.remove('on'); setTimeout(function () { if (!S && W) { W.hidden = true; W.innerHTML = ''; if (!d.querySelector('#v2>.vf.on')) R.classList.remove('vf-ouv'); } }, 430); } }
    function clic(e) {
      var b = e.target.closest('[data-pdla],[data-v2rsw],[data-vf]'); if (!b || !S || b.disabled) return; var k = b.getAttribute('data-pdla');
      if (!k) { ferme(); return; }
      if (k === 'tous') { S.tous = 1; rendu(); return; }
      if (k === 'cher') { S.cher = !S.cher; if (!S.cher) S.qs = ''; S.focQ = S.cher; rendu(); return; }
      if (k === 'dv') { S.dv = +b.getAttribute('data-k'); rendu(); return; }
      if (k === 'm' || k === 'p') { var st = S.q % 1 ? 0.5 : 1; S.q = Math.max(0, Math.round((S.q + (k === 'p' ? st : -st)) * 100) / 100); rendu(); return; }
      if (k === 'ok') {
        var x = S.dv >= 0 && DOCS ? DOCS[S.dv] : null, p = prod(S.o.pd), q = S.q; ferme();
        PCDS.ajoutProduit(x ? x.id : null, x ? x.numero : '', p, q);
      }
    }
    return {
      ouvre: function (o, i) {
        W = d.querySelector('#v2>.pdl-aw'); if (!W) { W = d.createElement('div'); W.className = 'vf pdl-aw'; W.hidden = true; W._ferme = function () { ferme(); }; d.getElementById('v2').appendChild(W); W.addEventListener('click', clic);
          W.addEventListener('input', function (e) { if (e.target.matches('[data-pdlqs]') && S) { S.qs = e.target.value; S.focQ = 1; rendu(); } });
          W.addEventListener('change', function (e) { if (e.target.matches('[data-pdlq2]') && S) { S.q = nbq(e.target.value); rendu(); } });
          d.addEventListener('pc-sxferme', function (e) { if (e.target && e.target.matches && e.target.matches('[data-pdlq2]') && S) { S.q = nbq(e.target.value); rendu(); } }, true); }
        S = { o: o, i: i, q: 1, dv: DOCS && DOCS.length ? 0 : null }; charge(); rendu(); W.hidden = false; R.classList.add('vf-ouv'); void W.offsetHeight; requestAnimationFrame(function () { W.classList.add('on'); });
      }
    };
  })();

  addEventListener('resize', function () { d.querySelectorAll('.v2-pg.v2-pdx').forEach(function (el) { place(el, false); }); });
})();
