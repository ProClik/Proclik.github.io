/* 1/1 17h20 Cyril (planche 331, « ok pour tous ») : importer une liste de prix (Excel .xlsx ou .csv) SANS Cliky.
   - Tout se lit dans le téléphone (aucun envoi, marche hors ligne) : petit lecteur de .xlsx maison (un .xlsx est un zip
     de fichiers XML ; DecompressionStream du navigateur), et lecteur .csv (; , ou tabulation, UTF-8 ou Windows).
   - Les colonnes sont reconnues à leur titre (Désignation, Réf., Prix net HT, Unité, Famille) ; on peut les changer.
   - Ce qui est déjà dans Mes produits (même nom ou même référence) n'est JAMAIS remplacé tout seul : l'artisan choisit
     « Garder mes prix » (par défaut) ou « Prendre les nouveaux prix ».
   Enregistrement : PCPROD.importer (produits.js). Briques : v2-briques.css. */
(function () {
  var V = window.PCV2; if (!V) return;
  var d = document, R = d.documentElement, esc = V.esc;
  function nb(n, k) { return (+n).toLocaleString('fr-FR', { minimumFractionDigits: k, maximumFractionDigits: k }); }
  function eu(n) { return nb(n, 2) + ' €'; }
  function sa(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/×/g, 'x').replace(/\s+/g, ' ').trim(); }
  function svg(p) { return '<svg viewBox="0 0 24 24">' + p + '</svg>'; }
  function toast(a, b) { try { if (window.PCX && PCX.toast) PCX.toast(a, b); } catch (e) {} }
  var MAX = 3000;

  /* ---------- lire un .xlsx : zip (répertoire central) puis XML ---------- */
  function u16(b, o) { return b[o] | b[o + 1] << 8; }
  function u32(b, o) { return (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0; }
  function unzip(buf) {
    var b = new Uint8Array(buf), e = -1, td = new TextDecoder();
    for (var i = b.length - 22; i >= Math.max(0, b.length - 66000); i--) if (u32(b, i) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new Error('zip');
    var n = u16(b, e + 10), o = u32(b, e + 16), F = Object.create(null);
    for (var k = 0; k < n && o + 46 <= b.length; k++) {
      if (u32(b, o) !== 0x02014b50) break;
      var nl = u16(b, o + 28), nm = td.decode(b.subarray(o + 46, o + 46 + nl));
      F[nm] = { me: u16(b, o + 10), cs: u32(b, o + 20), lo: u32(b, o + 42) };
      o += 46 + nl + u16(b, o + 30) + u16(b, o + 32);
    }
    return function (nm) {
      var f = F[nm]; if (!f) return Promise.resolve(null);
      var st = f.lo + 30 + u16(b, f.lo + 26) + u16(b, f.lo + 28), raw = b.subarray(st, st + f.cs);
      if (f.me === 0) return Promise.resolve(td.decode(raw));
      if (f.me !== 8 || typeof DecompressionStream === 'undefined') return Promise.reject(new Error('zip'));
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
  }
  function col(r) { var m = /^([A-Z]+)/.exec(r || ''); if (!m) return -1; var n = 0; for (var i = 0; i < m[1].length; i++) n = n * 26 + m[1].charCodeAt(i) - 64; return n - 1; }
  function tags(x, t) { return Array.prototype.slice.call(x.getElementsByTagName(t)); }
  function xlsx(buf) {
    var z = unzip(buf), P = new DOMParser(), ss = [], sh = 'xl/worksheets/sheet1.xml';
    function xml(t) { return P.parseFromString(t || '<x/>', 'application/xml'); }
    return z('xl/sharedStrings.xml').then(function (s) {
      if (s) tags(xml(s), 'si').forEach(function (si) { ss.push(tags(si, 't').map(function (n) { return n.textContent; }).join('')); });
      return Promise.all([z('xl/workbook.xml'), z('xl/_rels/workbook.xml.rels')]);
    }).then(function (w) { /* la 1re feuille du classeur */
      try {
        var s1 = tags(xml(w[0]), 'sheet')[0], rid = s1 && (s1.getAttribute('r:id') || s1.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'));
        tags(xml(w[1]), 'Relationship').forEach(function (r) { if (rid && r.getAttribute('Id') === rid) { var t = r.getAttribute('Target') || ''; sh = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); } });
      } catch (e) {}
      return z(sh);
    }).then(function (t) {
      if (!t) throw new Error('feuille');
      var L = [];
      tags(xml(t), 'row').slice(0, MAX + 20).forEach(function (r) {
        var a = [];
        tags(r, 'c').forEach(function (c) {
          var k = col(c.getAttribute('r')), ty = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], x = '';
          if (ty === 's') x = ss[+(v && v.textContent)] || '';
          else if (ty === 'inlineStr') x = tags(c, 't').map(function (n) { return n.textContent; }).join('');
          else x = v ? v.textContent : '';
          a[k < 0 ? a.length : k] = x;
        });
        for (var i = 0; i < a.length; i++) if (a[i] == null) a[i] = '';
        L.push(a);
      });
      return L;
    });
  }
  /* ---------- lire un .csv ---------- */
  function csv(buf) {
    var t = new TextDecoder('utf-8').decode(buf); if (t.indexOf('\uFFFD') >= 0) try { t = new TextDecoder('windows-1252').decode(buf); } catch (e) {}
    t = t.replace(/^\uFEFF/, ''); var l1 = t.split(/\r?\n/)[0] || '', sep = [';', '\t', ','].sort(function (a, b) { return l1.split(b).length - l1.split(a).length; })[0];
    var L = [], row = [], cell = '', q = false;
    for (var i = 0; i < t.length && L.length < MAX + 20; i++) {
      var ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); L.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); L.push(row); }
    return L;
  }

  /* ---------- comprendre le tableau ---------- */
  var CH = [ /* l'ordre compte : « Code article » est une référence, pas un nom */
    ['ref', 'Référence', /r[ée]f|code|ean|gencod|sku/i],
    ['nom', 'Nom sur vos devis', /d[ée]signation|libell|description|article|produit|intitul|\bnom\b/i],
    ['prix', 'Prix d’achat HT', /prix|tarif|\bp\.?u\b|net|montant|\bht\b|€/i],
    ['u', 'Unité', /unit|\bu\.?v\b|\budv\b|^u$|conditionn/i],
    ['fa', 'Rangé dans', /famille|cat[ée]gorie|rayon|gamme/i]
  ];
  function num(v) { var s = String(v == null ? '' : v).replace(/\s|\u00a0|€/g, ''); if (/^\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, ''); s = s.replace(',', '.'); var n = parseFloat(s); return isFinite(n) && n > 0 ? Math.round(n * 1000) / 1000 : 0; }
  function unite(v) { var s = sa(v); if (!s) return 'u'; if (/^m2|m²|m\^2|metre carre/.test(s)) return 'm²'; if (/^ml$|^m$|metre lineaire|^ml /.test(s)) return 'ml'; if (/^kg/.test(s)) return 'kg';
    if (/^(u|un|unite|pce|piece|pc|p)\b/.test(s)) return 'u'; if (/boite|bte/.test(s)) return 'boîte'; if (/sac/.test(s)) return 'sac'; if (/rouleau|rlx|rl\b/.test(s)) return 'rouleau'; if (/^h$|heure/.test(s)) return 'h'; return 'u'; }
  function entete(L) { /* la ligne des titres : la 1re (parmi les 15 premières) où 2 titres au moins sont reconnus */
    for (var i = 0; i < Math.min(15, L.length); i++) { var n = 0, vu = {}; L[i].forEach(function (c) { CH.forEach(function (h) { if (!vu[h[0]] && c && String(c).length < 40 && h[2].test(c)) { vu[h[0]] = 1; n++; } }); }); if (n >= 2) return i; }
    return -1;
  }
  function devineCols(L, h) {
    var M = { ref: -1, nom: -1, prix: -1, u: -1, fa: -1 }, pris = {};
    if (h >= 0) CH.forEach(function (c) { L[h].forEach(function (t, k) { if (M[c[0]] < 0 && !pris[k] && t && String(t).length < 40 && c[2].test(t)) { M[c[0]] = k; pris[k] = 1; } }); });
    if (M.nom < 0 || M.prix < 0) { /* sans titres : le nom = la colonne au texte le plus long, le prix = la plus souvent un nombre */
      var n = (L[h + 1] || L[0] || []).length, T = [], Nb = [];
      for (var k = 0; k < n; k++) { T[k] = 0; Nb[k] = 0; }
      L.slice(h + 1, h + 60).forEach(function (r) { r.forEach(function (c, k) { if (num(c) > 0 && /^[\d\s.,€]+$/.test(String(c).trim())) Nb[k]++; else T[k] += String(c || '').length; }); });
      if (M.nom < 0) M.nom = T.indexOf(Math.max.apply(null, T.filter(function (x, k) { return !pris[k]; }).concat([0])));
      if (M.prix < 0) { var b = -1, bk = -1; Nb.forEach(function (x, k) { if (k !== M.nom && k !== M.ref && x > b) { b = x; bk = k; } }); M.prix = bk; }
    }
    return M;
  }

  /* ---------- l'état et la page ---------- */
  var W = null, I = null;
  function page() {
    W = d.querySelector('#v2>.vf.vf-im'); if (W) return W;
    W = d.createElement('div'); W.className = 'vf vf-im'; W.hidden = true; W._ferme = function () { ferme(); }; d.getElementById('v2').appendChild(W);
    W.addEventListener('click', clic); W.addEventListener('change', change);
    return W;
  }
  function montre() { W.hidden = false; R.classList.add('vf-ouv'); void W.offsetHeight; requestAnimationFrame(function () { W.classList.add('on'); }); }
  function ferme() { if (!W) return; W.classList.remove('on'); I = null; setTimeout(function () { if (!I) { W.hidden = true; W.innerHTML = ''; if (!d.querySelector('#v2>.vf.on')) R.classList.remove('vf-ouv'); } }, 430); }
  function mesProduits() { try { return (PCPROD.liste() || []).filter(function (x) { return !x.ex; }); } catch (e) { return []; } }
  function lignes() { /* le tableau → des produits, avec ceux déjà dans la liste */
    var M = I.M, mes = mesProduits(), parNom = {}, parRef = {}, out = { neufs: [], deja: [] }, vu = {};
    mes.forEach(function (x) { parNom[sa(x.d)] = x; if (x.ref) parRef[sa(x.ref)] = x; });
    I.L.slice(I.h + 1, I.h + 1 + MAX).forEach(function (r) {
      var nom = String(r[M.nom] == null ? '' : r[M.nom]).replace(/\s+/g, ' ').trim(), p = num(r[M.prix]);
      if (!nom || !(p > 0) || nom.length > 160) return;
      var k = sa(nom); if (vu[k]) return; vu[k] = 1;
      var o = { d: nom.charAt(0).toUpperCase() + nom.slice(1), p: p, u: M.u >= 0 ? unite(r[M.u]) : 'u', ref: M.ref >= 0 ? String(r[M.ref] || '').trim() : '', fa: M.fa >= 0 ? String(r[M.fa] || '').trim() : '' };
      var x = (o.ref && parRef[sa(o.ref)]) || parNom[k];
      if (x) { if (Math.abs((+x.p || 0) - p) > 0.004) out.deja.push({ x: x, o: o }); } else out.neufs.push(o);
    });
    return out;
  }
  function pills(nom, L, on, lab) { return '<div class="vb-ch">' + L.map(function (x) { var o = on === x; return '<button type="button" data-vic="' + esc(nom) + '" data-v="' + esc(x) + '"' + (o ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + '>' + esc(lab ? lab(x) : x) + '</button>'; }).join('') + '</div>'; }
  function champ(ic, l, h) { return '<div class="vb-f"><small>' + svg(ic) + esc(l) + '</small>' + h + '</div>'; }
  var IC = { fo: '<path d="M2 7h11v9H2zM13 10h4l4 3v3h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>', cf: '<path d="M4 20h16M6 20V10M10 20V6M14 20v-8M18 20V4"/>', ty: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    i: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>' };
  function marge() { try { var v = PCDS.vente({ c: 'x', d: 'x', p: 100, k: 'produit' }); return v && v.m > 0 ? v.m : 0; } catch (e) { return 0; } }
  function fournisseurs() { var vu = {}, L = []; mesProduits().forEach(function (p) { var f = String(p.fo || '').trim(); if (f && !vu[f.toLowerCase()]) { vu[f.toLowerCase()] = 1; L.push(f); } }); return L.slice(0, 4); }
  function dessine() {
    var G = lignes(), hdr = I.h >= 0 ? I.L[I.h] : (I.L[0] || []).map(function (x, k) { return 'Colonne ' + String.fromCharCode(65 + k % 26); }), mC = marge(), fo = fournisseurs();
    if (I.fo && fo.indexOf(I.fo) < 0) fo.unshift(I.fo);
    var h = V.nav ? '' : '';
    h += (window.PCFICHE && PCFICHE.nav ? PCFICHE.nav(['x', 'Annuler'], 'Importer vos prix', '') : '<div class="vf-nv"><button type="button" data-vf="x">Annuler</button><b>Importer vos prix</b><i></i></div>');
    h += '<div class="vf-bd">';
    h += '<div class="vb-cd"><div class="vb-fi"><i>' + esc(I.ext.toUpperCase()) + '</i><span><b>' + esc(I.nom) + '</b><small>' + nb(Math.max(0, I.L.length - I.h - 1), 0) + ' lignes lues · dans votre téléphone</small></span><button type="button" data-vf="autre">Changer</button></div></div>';
    h += '<div class="vb-cd"><div class="vb-t"><b>Colonnes reconnues</b><small>touchez pour changer</small></div>' + CH.map(function (c) {
      var k = I.M[c[0]], opt = '<option value="-1">' + (c[0] === 'nom' || c[0] === 'prix' ? 'Choisir…' : 'Aucune') + '</option>' + hdr.map(function (t, j) { return '<option value="' + j + '"' + (j === k ? ' selected' : '') + '>' + esc(String(t || 'Colonne ' + (j + 1)).slice(0, 30)) + '</option>'; }).join('');
      return '<label class="vb-col"><span class="a">' + esc(c[1]) + '</span><span class="b"><select data-vim="' + c[0] + '">' + opt + '</select>' + (k >= 0 ? '<em class="ok"></em>' : (c[0] === 'nom' || c[0] === 'prix' ? '<em class="no"></em>' : '')) + '</span></label>';
    }).join('') + '</div>';
    h += '<div class="vb-cd"><div class="vb-t"><b>Pour tous ces produits</b></div>' +
      champ(IC.fo, 'Fournisseur', (fo.length ? pills('fo', fo.concat(['Autre']), I.foA ? 'Autre' : I.fo) : '') + (I.foA || !fo.length ? '<input class="vb-in" style="margin-top:8px" data-vif="1" placeholder="Ex. : Point P Grenoble" value="' + esc(I.foA ? I.fo : '') + '" autocomplete="off">' : '')) +
      champ(IC.ty, 'Ce sont', pills('k', ['produit', 'prestation'], I.k, function (x) { return x === 'produit' ? 'Des fournitures' : 'Des poses, main-d’œuvre'; })) +
      (I.k === 'produit' ? champ(IC.cf, 'Prix de vente dans vos devis', pills('co', ['m', '1.3', '1.5', '1.8'], I.co, function (c) { return c === 'm' ? (mC > 0 ? 'Ma marge · ' + nb(mC, mC % 1 ? 1 : 0) + ' %' : 'Au prix d’achat') : '× ' + c.replace('.', ','); })) : '') + '</div>';
    if (G.neufs.length) h += '<div class="vb-sec"><span>Aperçu · ' + nb(G.neufs.length, 0) + ' nouveau' + (G.neufs.length > 1 ? 'x' : '') + '</span></div><div class="v2-pdx vf-ty">' + G.neufs.slice(0, 3).map(function (o) {
      var m = /^(.*?)(,\d+)\s?€$/.exec(eu(o.p));
      return '<div class="pdl-c"><div class="pdl-r"><span class="x"><b>' + esc(o.d) + '</b><em>' + esc([I.fo, o.ref ? 'Réf. ' + o.ref : ''].filter(Boolean).join(' · ') || (I.k === 'produit' ? 'Fourniture' : 'Main-d’œuvre')) + '</em><i class="pdl-et n">' + esc(o.fa || 'Nouveau') + '</i></span><span class="p"><span class="pdl-pv"><span class="pdl-pn">' + esc(m[1]) + '<small>' + esc(m[2]) + ' €</small></span><u>HT / ' + esc(o.u) + '</u></span></span></div></div>';
    }).join('') + '</div>';
    if (G.deja.length) h += '<div class="vb-cd"><div class="vb-t"><b>Déjà dans vos produits · ' + nb(G.deja.length, 0) + '</b></div>' +
      '<div class="vb-nt">' + svg(IC.i) + '<span>Leur prix est différent dans le fichier. Rien n’est remplacé tout seul : vous choisissez.</span></div>' +
      G.deja.slice(0, 3).map(function (z) { return '<div class="vb-cl"><span class="x"><b>' + esc(z.x.d) + '</b><small>Vous : ' + esc(eu(z.x.p)) + ' · fichier : ' + esc(eu(z.o.p)) + '</small></span></div>'; }).join('') +
      champ(IC.cf, G.deja.length > 1 ? 'Pour ces ' + nb(G.deja.length, 0) : 'Pour ce produit', pills('maj', ['0', '1'], I.maj ? '1' : '0', function (x) { return x === '1' ? 'Prendre les nouveaux prix' : 'Garder mes prix'; })) + '</div>';
    if (!G.neufs.length && !G.deja.length) h += '<div class="vb-cd"><div class="vb-t"><b>Aucun produit trouvé</b></div><div class="vb-nt">' + svg(IC.i) + '<span>Choisissez la colonne du nom et celle du prix ci-dessus. Les lignes sans nom ou sans prix sont laissées de côté.</span></div></div>';
    h += '</div>';
    var n = G.neufs.length, m = I.maj ? G.deja.length : 0;
    h += '<div class="vf-ft"><button type="button" class="vb-b go" data-vf="ok"' + (n || m ? '' : ' disabled') + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.8 2.8L16.5 9.5"/></svg>' +
      esc(n ? 'Ajouter ' + nb(n, 0) + ' produit' + (n > 1 ? 's' : '') + (m ? ' · mettre à jour ' + nb(m, 0) : '') : m ? 'Mettre à jour ' + nb(m, 0) + ' prix' : 'Rien à ajouter') + '</button></div>';
    var y = (W.querySelector('.vf-bd') || {}).scrollTop || 0; W.innerHTML = h; if (y) W.querySelector('.vf-bd').scrollTop = y;
  }
  function clic(e) {
    var b = e.target.closest('[data-vf],[data-vic]'); if (!b || !I) return;
    if (b.hasAttribute('data-vic')) {
      var k = b.getAttribute('data-vic'), v = b.getAttribute('data-v');
      if (k === 'fo') { if (v === 'Autre') { I.foA = 1; I.fo = ''; } else { I.foA = 0; I.fo = I.fo === v ? '' : v; } }
      else if (k === 'k') I.k = v; else if (k === 'co') I.co = v; else if (k === 'maj') I.maj = v === '1';
      dessine(); return;
    }
    var a = b.getAttribute('data-vf');
    if (a === 'x') ferme(); else if (a === 'autre') choisir(); else if (a === 'ok') enregistre();
  }
  function change(e) {
    var t = e.target;
    if (t.matches('[data-vim]')) { I.M[t.getAttribute('data-vim')] = +t.value; dessine(); }
    else if (t.matches('[data-vif]')) { I.fo = t.value.trim(); }
  }
  function enregistre() {
    var G = lignes(), co = I.k === 'produit' && I.co !== 'm' ? +I.co : 0;
    var L = G.neufs.map(function (o) { return { d: o.d, p: o.p, u: o.u, ref: o.ref, fa: o.fa, k: I.k, fo: I.k === 'produit' ? I.fo : '', pv: co ? Math.round(o.p * co * 100) / 100 : 0 }; });
    var M = I.maj ? G.deja.map(function (z) { return { c: z.x.c, p: z.o.p }; }) : [];
    if (!window.PCPROD || !PCPROD.importer) return;
    var r = PCPROD.importer(L, M); ferme();
    toast(r.n ? nb(r.n, 0) + ' produit' + (r.n > 1 ? 's' : '') + ' ajouté' + (r.n > 1 ? 's' : '') : 'Prix mis à jour', (r.m ? nb(r.m, 0) + ' prix mis à jour. ' : '') + 'Vous les retrouvez dans Mes produits.');
  }
  function lit(f) {
    var ext = (/\.([a-z0-9]+)$/i.exec(f.name || '') || [, ''])[1].toLowerCase();
    if (ext !== 'xlsx' && ext !== 'csv' && ext !== 'txt') { toast('Fichier non lu', ext === 'xls' ? 'Ce fichier est un ancien Excel (.xls) : enregistrez-le en .xlsx ou en .csv, puis réessayez.' : 'Choisissez un fichier Excel (.xlsx) ou .csv.'); return; }
    f.arrayBuffer().then(function (buf) { return ext === 'xlsx' ? xlsx(buf) : csv(buf); }).then(function (L) {
      L = L.filter(function (r) { return r.some(function (c) { return String(c || '').trim(); }); });
      if (L.length < 1) throw new Error('vide');
      var h = entete(L);
      I = { nom: f.name, ext: ext === 'txt' ? 'csv' : ext, L: L, h: h, M: devineCols(L, h), fo: '', foA: 0, k: 'produit', co: 'm', maj: false };
      var fo = fournisseurs(); if (!fo.length) I.foA = 1;
      if (window.PCFICHE && PCFICHE.ferme) PCFICHE.ferme();
      page(); dessine(); montre();
    }).catch(function () { toast('Fichier non lu', 'Ce fichier n’a pas pu être ouvert. Enregistrez-le en .xlsx ou en .csv depuis Excel, puis réessayez.'); });
  }
  function choisir() { /* appelé pendant le toucher (Safari n'ouvre le choix de fichier que dans un geste) */
    var i = d.createElement('input'); i.type = 'file'; i.accept = '.xlsx,.csv,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    i.style.cssText = 'position:fixed;left:-9999px;opacity:0'; d.body.appendChild(i);
    i.addEventListener('change', function () { var f = i.files && i.files[0]; i.remove(); if (f) lit(f); });
    i.click();
  }
  window.PCIMPORT = { choisir: choisir, lit: lit, ferme: ferme, _xlsx: xlsx, _csv: csv };
})();
