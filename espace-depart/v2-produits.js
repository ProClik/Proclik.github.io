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
  function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  var MOTS = ['rouleau', 'sac', 'boîte', 'seau', 'pot', 'bidon', 'carton', 'paquet', 'couronne', 'plaque', 'panneau', 'barre', 'lot', 'sachet', 'cartouche', 'dalle', 'botte', 'palette'];
  /* « Rouleau 7,2 m² · 29,52 € » ou « Barre 3 m · 1,40 €/ml » : d'après l'emballage enregistré, sinon le nom du produit */
  function emballage(n, p) {
    var c = String(p.cond || ''), src = c || n, m, q = 0, mu = '', mot = '';
    m = /(\d+(?:[.,]\d+)?)\s*(m²|m2|m³|kg|ml|l|m)(?![a-zà-ÿ²³0-9])/i.exec(src);
    if (m) { q = +m[1].replace(',', '.'); mu = m[2].toLowerCase(); if (mu === 'm') mu = 'ml'; if (mu === 'm2') mu = 'm²'; }
    else if ((m = /(\d{2,3})\s*[×x]\s*(\d{2,3})(?!\d)/.exec(src)) && /plaque|panneau|dalle|ba\s?13|osb/i.test(src)) { q = Math.round(m[1] * m[2] / 100) / 100; mu = 'm²'; }
    else if ((m = /(?:boîte|boite|sachet|lot|paquet|carton|seau)\s+de\s+([\d\s\u00a0\u202f]+)(?![\d,.]*\s*(?:kg|l|m))/i.exec(src))) {
      q = +m[1].replace(/\D/g, ''); var w = /^(vis|cheville|agrafe|clou|pointe|suspente|rivet)/i.exec(n); mu = w ? w[1].toLowerCase() : 'pièce';
    }
    if (!(q > 0) || q === 1) return '';
    var k = sansAcc(c.split(/ de | \(|\s\d/)[0]).trim();
    mot = MOTS.filter(function (x) { return sansAcc(x) === k; })[0] || MOTS.filter(function (x) { return new RegExp('\\b' + sansAcc(x) + '\\b').test(sansAcc(src)); })[0] || (mu === 'ml' ? 'barre' : mu === 'm²' ? 'plaque' : '');
    if (!mot) return '';
    var u = String(p.u || '').toLowerCase(), qq = (q % 1 ? nb(q, 2).replace(/0$/, '') : q.toLocaleString('fr-FR')) + (/^(ml|m²|m³|kg|l)$/.test(mu) ? ' ' + (mu === 'ml' ? 'm' : mu) : '');
    if (!(p.p > 0)) return esc(cap(mot) + ' ' + qq);
    if (u === mu || (mu === 'ml' && /^(m|ml)$/.test(u))) return esc(cap(mot) + ' ' + qq + ' · ') + '<strong>' + esc(eu(p.p * q)) + '</strong>';
    return esc(cap(mot) + ' ' + qq + ' · ') + '<strong>' + esc(eu(p.p / q) + '/' + mu) + '</strong>';
  }
  function prixH(v, u) {
    var m = /^(.*?)(,\d+)\s?€$/.exec(String(v || '').trim());
    var pv = m ? esc(m[1]) + '<small>' + esc(m[2]) + ' €</small>' : esc(v || '');
    return '<span class="pdl-pv"><span class="pdl-pn">' + pv + '</span><u>HT' + (u ? ' / ' + esc(u) : '') + '</u></span>';
  }
  function actif(el) { return !R.classList.contains('v2-tab') && !R.classList.contains('v2-grand'); }

  V.RENDU.produits = function (v, el) {
    var h = r0(v, el);
    var A = null; try { A = window.PCPROD && PCPROD.v2 && PCPROD.v2(); } catch (e) {}
    if (!actif(el) || !A || A.seg !== 'produit' || h == null || h.indexOf('v2-cartes') < 0) { el.classList.remove('v2-pdx', 'pdl-rep', 'pdl-f'); return h; }
    var Ls = el._L || [], P = A.L || [], t = d.createElement('template'); t.innerHTML = h;
    var li = t.content.querySelector('.v2-cartes'); if (!li || P.length !== Ls.length) { el.classList.remove('v2-pdx'); return h; }
    /* 1/1 Cyril (planches 284 à 287) : plus de titre ni de cases de chiffres ; en haut une barre « Chercher un produit », les onglets dessous.
       La barre est la seule entrée de la recherche : on écrit dans la case du clavier de l'Espace, la barre montre ensuite « mot · N trouvés × ». */
    var tt = t.content.querySelector('.v2-tt');
    if (tt) {
      tt.classList.add('pdl-tt');
      tt.innerHTML = '<button type="button" class="pdl-sb" data-pdlq="1" aria-label="Chercher un produit">' + V.ic('loupe', 1.8) +
        '<span class="pdl-sbt">Chercher un produit</span><i class="pdl-sbx" data-pdlq="0" role="button" aria-label="Enlever la recherche">' + V.ic('croix', 2) + '</i></button>' +
        '<input type="search" class="pdl-in" data-pdli="1" aria-label="Chercher un produit" placeholder="Chercher un produit" enterkeyhint="search" autocomplete="off" value="' + esc(Q) + '">';
    }
    var tete = '', G = [], GI = {};
    P.forEach(function (o, i) {
      var p = o.pd, row;
      if (!p) { tete += '<button type="button" class="pdl-r pdl-a" data-v2l="' + i + '"><span class="ic">' + V.ic('eclair', 1.5) + '</span><span class="x"><b>' + esc(o.t) + '</b><em>' + esc(o.s || '') + '</em></span>' + (o.r ? '<i class="pdl-pt"></i>' : '') + '</button>'; return; }
      var po = p.g === 'prestation', em = emballage(o.t, p) || (p.x ? esc(p.x) : '');
      /* 1/1 Cyril : on peut de nouveau ouvrir le bloc pour en voir plus (planches 288-291) ; Modifier y ouvre la fiche (data-v2l, v2.js) */
      var emx = !!p.x && em === esc(p.x); /* la ligne sous le nom est le détail (pose) : entier quand le bloc est ouvert */
      var det = [o.t.length > 34 ? '<p class="pdl-det">' + esc(o.t) + '</p>' : '', p.x ? '<p class="pdl-det">' + esc(p.x) + '</p>' : ''].join('');
      var li2 = [p.n > 0 ? ['Devis', 'Ajouté <b>' + p.n + ' fois</b> dans vos devis'] : ['Devis', 'Pas encore dans un devis']];
      row = '<div class="pdl-c' + (el._pdlO === i ? ' on' : '') + '" data-pdlt="' + esc(sansAcc(o.t + ' ' + p.f + ' ' + p.x)) + '">' +
        '<button type="button" class="pdl-r" data-pdlo="' + i + '" aria-expanded="' + (el._pdlO === i) + '"><span class="ic">' + (p.i || V.ic('Produits', 1.5)) + '</span>' +
        '<span class="x"><b>' + esc(o.t) + '</b>' + (em ? '<em' + (emx ? ' class="pdl-emx"' : '') + '>' + em + '</em>' : '') + '</span>' +
        '<span class="p">' + prixH(o.v, p.u) + (po ? '<i class="pdl-tag po">Pose</i>' : '') + '</span></button>' +
        '<div class="pdl-p"><div class="pdl-pi"><i class="pdl-chv" data-pdlo="' + i + '" role="button" aria-label="Refermer">' + V.ic('chev', 2) + '</i>' + det + li2.map(function (l) { return '<div class="pdl-l"><i>' + V.ic(l[0], 1.6) + '</i><span>' + l[1] + '</span></div>'; }).join('') +
        '<div class="pdl-b"><button type="button" data-v2l="' + i + '">' + V.ic('crayon', 1.7) + 'Modifier</button></div></div></div></div>';
      if (!GI[p.f]) { GI[p.f] = { f: p.f, r: [] }; G.push(GI[p.f]); } GI[p.f].r.push(row);
    });
    var L = '<div class="pdl-list" data-pdll="1">' + (tete ? '<section class="pdl-s0">' + tete + '</section>' : '') +
      G.map(function (g) { return '<section class="pdl-s"><div class="pdl-ft"><span>' + esc(g.f) + '</span><em>' + g.r.length + '</em></div>' + g.r.join('') + '</section>'; }).join('') +
      '<div class="pdl-rien" hidden>Aucun produit ne correspond</div></div><button type="button" class="pdl-grip" data-pdlg="1" aria-label="Afficher le haut de la page"></button>';
    li.outerHTML = L;
    el.classList.add('v2-pdx');
    var o = d.createElement('div'); o.appendChild(t.content.cloneNode(true));
    setTimeout(function () { pose(el); }, 0);
    return o.innerHTML;
  };

  /* ---------- mise en place après le dessin : place de la liste, défilement, haut rangé ---------- */
  function plusTop() { var p = d.getElementById('v2-plus'); var r = p && p.getBoundingClientRect(); return r && r.height ? r.top : innerHeight - 90; }
  function place(el, anim) {
    var L = el.querySelector('.pdl-list'), on = el.querySelector('.v2-ong'), g = el.querySelector('.pdl-grip'); if (!L || !on) return;
    var pr = el.getBoundingClientRect(), ob = on.getBoundingClientRect().bottom - pr.top, tt = el.querySelector('.v2-tt'), tr = tt && tt.getBoundingClientRect();
    var voitG = el.classList.contains('pdl-rep') || (L.scrollTop > 2 && el.classList.contains('pdl-tire'));
    var top = ob + (voitG ? 22 : 12), bas = plusTop() - pr.top - 12;
    L.style.transition = anim ? '' : 'none'; g.style.transition = anim ? '' : 'none';
    if (tr && tr.width) { L.style.left = (tr.left - pr.left) + 'px'; L.style.right = (pr.right - tr.right) + 'px'; }
    L.style.top = top + 'px'; L.style.height = Math.max(80, bas - top) + 'px';
    g.style.top = (ob + 8) + 'px'; g.classList.toggle('on', voitG);
    if (!anim) { void L.offsetHeight; L.style.transition = ''; g.style.transition = ''; }
  }
  function range(el, oui) {
    if (el.classList.contains('pdl-rep') === oui) return;
    var tt = el.querySelector('.v2-tt'); if (!tt) return;
    if (oui) { tt.style.maxHeight = tt.scrollHeight + 'px'; void tt.offsetHeight; el.classList.add('pdl-rep'); el.classList.remove('pdl-tire'); }
    else { el.classList.remove('pdl-rep'); tt.style.maxHeight = tt.scrollHeight + 'px'; el.classList.add('pdl-tire'); }
    el._pdlR = oui; var t0 = performance.now();
    (function suit() { place(el, true); if (performance.now() - t0 < 360) requestAnimationFrame(suit); else { if (!oui) tt.style.maxHeight = ''; place(el, false); } })();
  }
  function filtre(el) {
    var q = sansAcc(Q).trim(), n = 0;
    el.querySelectorAll('.pdl-s').forEach(function (s) {
      var k = 0; s.querySelectorAll('.pdl-c').forEach(function (r) { var ok = !q || r.getAttribute('data-pdlt').indexOf(q) >= 0; r.hidden = !ok; if (ok) k++; });
      s.hidden = !k; n += k; var e = s.querySelector('.pdl-ft em'); if (e) e.textContent = k;
    });
    var s0 = el.querySelector('.pdl-s0'); if (s0) s0.hidden = !!q;
    var z = el.querySelector('.pdl-rien'); if (z) z.hidden = n > 0;
    var sb = el.querySelector('.pdl-sbt'); if (sb) sb.innerHTML = q ? '<b>' + esc(Q.trim()) + '</b> · ' + (n ? n + ' trouvé' + (n > 1 ? 's' : '') : 'aucun') : 'Chercher un produit';
    el.classList.toggle('pdl-f', !!q);
  }
  function pose(el) {
    var L = el.querySelector('.pdl-list'); if (!L) return;
    var tt = el.querySelector('.v2-tt');
    if (el._pdlR) { el.classList.add('pdl-rep'); if (tt) tt.style.maxHeight = '0px'; }
    if (Q) filtre(el);
    place(el, false);
    if (el._pdlS) L.scrollTop = el._pdlS;
    var y0 = L.scrollTop;
    L.addEventListener('scroll', function () {
      var y = L.scrollTop; el._pdlS = y;
      if (!el.classList.contains('pdl-rep') && y - y0 > 24 && y > 30) { range(el, true); y0 = y; }
      else if (el.classList.contains('pdl-rep') && y <= 0) { range(el, false); y0 = 0; }
      else if (y < y0) y0 = y;
      if (!el.classList.contains('pdl-rep')) el.querySelector('.pdl-grip').classList.toggle('on', y > 2 && el.classList.contains('pdl-tire'));
    }, { passive: true });
  }

  /* bloc qui s'ouvre (un seul à la fois), retenu au retour sur la page */
  function ouvre(el, c) {
    if (!el || !c) return; var L = el.querySelector('.pdl-list'), on = !c.classList.contains('on');
    el.querySelectorAll('.pdl-c.on').forEach(function (x) { if (x !== c) { x.classList.remove('on'); x.firstChild.setAttribute('aria-expanded', 'false'); } });
    c.classList.toggle('on', on); c.firstChild.setAttribute('aria-expanded', String(on));
    el._pdlO = on ? +c.firstChild.getAttribute('data-pdlo') : null;
    if (on && L) setTimeout(function () { var r = c.getBoundingClientRect(), lr = L.getBoundingClientRect(); if (r.bottom > lr.bottom - 14) L.scrollBy({ top: Math.min(r.bottom - lr.bottom + 14, r.top - lr.top - 34), behavior: 'smooth' }); }, 320);
  }

  /* trait : toucher ou tirer vers le bas = le haut revient (et pousse la liste) */
  var g0 = null;
  d.addEventListener('touchstart', function (e) { var g = e.target.closest && e.target.closest('.pdl-grip'); g0 = g ? { y: e.touches[0].clientY, el: g.closest('.v2-pg') } : null; }, { passive: true });
  d.addEventListener('touchmove', function (e) { if (g0 && e.touches[0].clientY - g0.y > 18) { range(g0.el, false); g0 = null; } }, { passive: true });
  d.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var g = t.closest('[data-pdlg]'); if (g) { e.stopPropagation(); var el = g.closest('.v2-pg'); range(el, false); return; }
    var oc = t.closest('[data-pdlo]'); if (oc) { e.stopPropagation(); ouvre(oc.closest('.v2-pg'), oc.closest('.pdl-c')); return; }
    var q = t.closest('[data-pdlq]'); if (q) {
      e.stopPropagation(); var pg = q.closest('.v2-pg'), inp = pg.querySelector('.pdl-in');
      if (q.getAttribute('data-pdlq') === '0') { Q = ''; if (inp) inp.value = ''; filtre(pg); var L0 = pg.querySelector('.pdl-list'); if (L0) L0.scrollTop = 0; return; }
      if (pg.classList.contains('pdl-rep')) range(pg, false); pg.classList.add('pdl-tape'); if (inp) inp.focus();
    }
  }, true);
  d.addEventListener('pc-sxferme', function (e) { var i = e.target; if (i && i.matches && i.matches('[data-pdli]')) { Q = i.value || ''; var pg = i.closest('.v2-pg'); pg.classList.remove('pdl-tape'); filtre(pg); } }, true);
  d.addEventListener('input', function (e) { var i = e.target; if (!i.matches || !i.matches('[data-pdli]')) return; Q = i.value; var pg = i.closest('.v2-pg'); filtre(pg); var L = pg.querySelector('.pdl-list'); if (L) L.scrollTop = 0; });
  addEventListener('resize', function () { d.querySelectorAll('.v2-pg.v2-pdx').forEach(function (el) { place(el, false); }); });
})();
