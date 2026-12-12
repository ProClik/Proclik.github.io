/* Espace ProClik : reçoit les notifications du service (proclik-cliky, push.js) et les affiche, même Espace fermé.
   (Cyril 25/11, notifications iPhone/iPad/Android)

   26/11 (Cyril, « go » pour la copie sur l'appareil) : quand l'iPad a fermé l'appli en arrière-plan, l'Espace se rechargeait
   entièrement par internet (~60 fichiers) → écran blanc de plusieurs secondes. Une copie des fichiers de l'Espace est gardée ici :
   - la page elle-même : d'abord internet (nouvelle version prise tout de suite), la copie seulement si internet tarde plus de 1,5 s ;
   - les fichiers avec ?v= : la copie directement (une nouvelle version change le ?v=, donc une nouvelle adresse) ;
   - les autres fichiers du site : la copie tout de suite, mise à jour en arrière-plan.
   Les données (service proclik-calcul, GHL, cartes…) ne passent JAMAIS par la copie : seulement les fichiers de ce site. */
var COPIE = 'pc-espace-237'; /* 12/12 appareil gardé en pause (plus de question d'autorisation à chaque fois), plein écran sous le titre des fenêtres ; 12/12 appareil et panneau photos qui suivent le doigt, mouvements doux ; 12/12 panneau photos : couleurs de secours hors nouveau style ; 12/12 panneau Ajouter des photos aussi dans le plan, la prise de cotes et la page de l'invité (ajout.css à part) ; 12/12 photo en grand : vrais angles de la photo ; 12/12 Note dans la photo en grand (écrire ou dicter) ; 12/12 bouton micro pour la note de la dernière photo ; 12/12 photos nettes 1600 px, copies du téléphone limitées, documents en grand, note dictée, photos du chantier en premier ; 12/12 plein écran de l'appareil sous le titre de la page ; 12/12 plus de carré noir Appareil, plein écran qui laisse le haut ; 12/12 appareil sans accès dans le panneau : texte qui tient, Terminé visible ; 12/12 Ajouter des photos façon Claude : panneau du bas + appareil dans le panneau ; 12/12 plus de carrés noirs : ronds gris partout ; 11/12 lignes.js ne relance plus sa recherche toutes les 300 ms ; 11/12 brique lignes aussi dans le pré-devis et Créer un devis (repris du fil Devis) ; 11/12 un message d'erreur en haut d'une fenêtre ne monte plus dans le sous-titre ; 11/12 lignes : choix sur deux étages, heures sans horloge ; 11/12 lignes : pages recoupées quand la place change (SE), lignes hors des arrondis automatiques ; 11/12 brique commune des fenêtres en lignes (lignes.js + .nsl-*) ; 11/12 fenêtres : carte du haut alignée sur les tuiles, plus de bande vide en bas sans bouton ; 11/12 nouveau style iPad / PC (Accueil : jours suivants, chantiers en cours, mon argent ; listes en colonnes arrondies) ; 11/12 nouveau style (téléphone) : haut de toutes les pages (Devis, Chantiers, Factures…), Planning Jour, Semaine, Mois, Carte, Équipe jour/semaine/mois ; Accueil Ma journée + À faire, barre en verre ; 10/12 récap de ce que Cliky a lu (BL, factures) ; prix et produits rangés en fond, montrés dans Produits ; 10/12 machines de Mon matériel : date d'entrée + état (vert, jaune, rouge) ; 10/12 précision courte des machines ; 10/12 marque en petit sur chaque machine ; 10/12 nom des marques en grand ; 10/12 machines : familles dans une marque ; 10/12 base des 9 grandes marques (537 machines) ; 10/12 Tout l'Espace : l'essentiel sur les grandes tuiles + « ‹ » sur les pages ouvertes depuis Tout, ✕ des fenêtres y ramène, petits chiffres des petites tuiles ; 10/12 toucher le chantier du bloc noir : la bande ne clignote plus ; 10/12 boutons du bloc noir de l'Accueil (Scanner…) qui ne répondaient pas ; 10/12 appareil du Scanner : appui doublé ignoré, jamais d'écran noir ; 10/12 Terminé attend la page en cours ; 10/12 Scan : toute la page (bandes noires en haut/bas), couleurs gardées ; 10/12 Scanner : « BL » au lieu de « Livraison » ; 10/12 Scanner : appareil ouvert tout de suite (sans l'écran des types), Retirer la photo ; 10/12 Scanner : appareil qui reste ouvert partout où on scanne (Scanner, dossier, devis fournisseur), plusieurs photos pour un document (pages) ; 10/12 fenêtre de saisie collée en bas (sans angles en bas), angles du haut refaits ; 10/12 travaux en plus dans l'Avancement (facture de fin) ; 9/12 ouverture : boucles coupées ; 10/12 toutes les recherches au clavier de l'Espace ; 9/12 Ajouter du matériel : case = recherche (fenêtre de saisie de l'Espace) + Nouvel outil, tuiles carrées ; 9/12 bloc noir blanc entre deux onglets ; 9/12 Réserves SE grand plan + icônes, sans tuiles étirées ; 9/12 Commandes rangées dans les Fournitures (à réclamer) ; 9/12 fluidité de base (sans bouton) ; 9/12 Réglages iPhone SE ; 9/12 interrupteur Mouvements fluides ; 9/12 fluidité (démo ?fluide=1, deux boucles sans fin coupées) ; 9/12 initiales + En même temps ; 9/12 Photos par pièce ; 26/11 : + pastille de l'icône (push) ; 5/12 : nouvelle copie, les téléphones gardaient une ancienne version (plantage du scan) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  var maj = false;
  e.waitUntil(caches.keys().then(function (L) {
    var vieilles = L.filter(function (k) { return k.indexOf('pc-espace-') === 0 && k !== COPIE; });
    maj = vieilles.length > 0;
    /* 8/12 (Cyril : au 2e scan « tout saute » et l'ancien affichage revient) : avant, la copie était VIDÉE à chaque nouvelle
       version (3 fois ce jour-là) ; avec un internet faible, la page rechargée n'avait plus ses fichiers → page à moitié = ancien
       style. Maintenant les fichiers de l'ancienne copie passent dans la nouvelle (même adresse ?v= = même fichier), puis seulement
       l'ancienne est retirée. */
    return caches.open(COPIE).then(function (neuve) {
      return vieilles.reduce(function (p, k) {
        return p.then(function () { return caches.open(k).then(function (c) { return c.keys().then(function (R) {
          return Promise.all(R.map(function (r) { return neuve.match(r).then(function (x) { if (x) return; return c.match(r).then(function (v) { if (v) return neuve.put(r, v); }); }); }));
        }); }); }).catch(function () {});
      }, Promise.resolve());
    }).then(function () { return Promise.all(vieilles.map(function (k) { return caches.delete(k); })); });
  }).then(function () { return self.clients.claim(); }).then(function () { if (maj) vieillesPages(); }));
});

/* 8/12 (Cyril : « l'ancienne version s'ouvre encore ») : un iPhone qui n'avait pas ouvert l'appli depuis longtemps gardait une
   ancienne copie (avant le nouveau style), servie par l'ancienne version de ce fichier quand internet tardait. La nouvelle version
   de ce fichier s'installe pendant ce temps : elle demande à chaque page ouverte « qui es-tu ? ». Une page à jour répond tout de suite
   (index.html, tout en haut) ; une vieille page ne sait pas répondre : elle est rechargée par internet, donc à la dernière version. */
function vieillesPages() {
  return self.clients.matchAll({ type: 'window' }).then(function (L) {
    return Promise.all(L.map(function (c) {
      if (!c.url || c.url.indexOf(self.registration.scope) !== 0) return;
      /* 8/12 : une page cachée (appareil photo ouvert, choix d'un fichier, appli en arrière-plan) ne peut pas répondre :
         avant, elle était rechargée → le scan en cours sautait. Elle n'est plus jamais rechargée en arrière-plan ;
         on lui reposera la question quand elle redemandera un fichier en étant devant (voir fetch). */
      if (c.visibilityState && c.visibilityState !== 'visible') { PLUSTARD[c.id] = 1; return; }
      return demander(c);
    }));
  }).catch(function () {});
}
var PLUSTARD = {};
function demander(c) {
      return new Promise(function (fin) {
        var ch = new MessageChannel(), repondu = false;
        ch.port1.onmessage = function () { repondu = true; fin(); };
        try { c.postMessage({ pcQui: 1 }, [ch.port2]); } catch (x) {}
        setTimeout(function () {
          if (repondu) return;
          /* encore devant ? (sinon on ne recharge rien : on reposera la question plus tard) */
          self.clients.get(c.id).then(function (w) {
            if (!w || (w.visibilityState && w.visibilityState !== 'visible')) { if (w) PLUSTARD[w.id] = 1; return fin(); }
            try { if (w.navigate) w.navigate(w.url).then(fin, fin); else { w.postMessage({ pcNouvelleVersion: 1 }); fin(); } } catch (x) { fin(); }
          }, fin);
        }, 2500);
      });
}

function garder(req, rep) {
  if (!rep || !rep.ok || rep.type !== 'basic') return;
  var u = new URL(req.url), cp = rep.clone();
  caches.open(COPIE).then(function (c) {
    /* une seule version par fichier : l'ancienne (autre ?v=) est retirée */
    return c.keys().then(function (L) {
      L.forEach(function (r) { var x = new URL(r.url); if (x.pathname === u.pathname && x.search !== u.search) c.delete(r); });
    }).then(function () { return c.put(req, cp); });
  }).catch(function () {});
}
function reseau(req) { return fetch(req).then(function (rep) { garder(req, rep); return rep; }); }
/* 8/12 : quand la page arrive par internet, tous ses fichiers (ceux avec ?v=) sont mis de côté tout de suite, en arrière-plan.
   Ainsi, si internet faiblit à l'ouverture suivante, aucun fichier ne manque (avant : page à moitié construite, ancien style). */
function completer(rep) {
  if (!rep || !rep.ok || rep.type !== 'basic') return;
  return rep.clone().text().then(function (h) {
    var L = [], re = /(?:src|href)="([^"#:]+\?v=[^"]+)"/g, m;
    while ((m = re.exec(h))) L.push(new URL(m[1], rep.url || self.registration.scope).href);
    return caches.open(COPIE).then(function (c) {
      return L.reduce(function (p, u) {
        return p.then(function () { return c.match(u).then(function (x) { if (!x) return fetch(u).then(function (r) { garder(new Request(u), r); }).catch(function () {}); }); });
      }, Promise.resolve());
    });
  }).catch(function () {});
}

/* 12/12 Cyril (« pas de problème de stockage, surtout pour les entreprises avec beaucoup de chantiers et de salariés ? ») :
   les photos nettes (1600 px) sont sur le service ; le téléphone n'en garde en copie que les 400 dernières vues (environ 120 Mo au plus).
   Les plus anciennes sont retirées de la copie seulement : elles restent sur le service et se rechargent dès qu'on les ouvre.
   Les photos pas encore envoyées ne sont jamais concernées (elles attendent dans la grande mémoire, stock-img.js). */
var PHMAX = 400;
function limitePh(c) { return c.keys().then(function (K) { var n = K.length - PHMAX; if (n <= 0) return; return Promise.all(K.slice(0, n).map(function (k) { return c.delete(k); })); }); }
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  /* 8/12 soir (Cyril : chaque photo part tout de suite au service) : les photos et documents du service (/espace/ph/…) sont
     gardés dans le cache « pc-ph » (stock-img.js y met aussi la photo au moment de l'envoi) → ils s'affichent sans réseau. */
  if (/\/espace\/ph\//.test(u.pathname)) {
    e.respondWith(caches.open('pc-ph').then(function (c) {
      return c.match(req.url).then(function (x) {
        /* 9/12 20h (BL du 07/12 que Cliky ne pouvait pas relire : « Response served by service worker is opaque ») : une photo gardée
           depuis une image affichée est « opaque » (illisible par le code) ; quand l'Espace veut LIRE la photo (envoi à Cliky),
           on la reprend au service et on garde cette version lisible à la place. Sans réseau, on rend celle qu'on a. */
        if (x && !(x.type === 'opaque' && req.mode !== 'no-cors')) return x;
        return fetch(req.url, { mode: req.mode === 'no-cors' ? 'no-cors' : 'cors', credentials: 'omit' }).then(function (r) { if (r && (r.ok || (r.type === 'opaque' && !x))) c.put(req.url, r.clone()).then(function () { return limitePh(c); }).catch(function () {}); return r; }, function (er) { if (x) return x; throw er; });
      });
    }).catch(function () { return fetch(req); }));
    return;
  }
  if (u.origin !== self.location.origin) return;            /* service, GHL, cartes, polices Google… : jamais en copie */
  if (/\.(json|webmanifest)$/.test(u.pathname) && !/[?&]v=/.test(u.search)) return;
  if (e.clientId && PLUSTARD[e.clientId]) {
    delete PLUSTARD[e.clientId];
    self.clients.get(e.clientId).then(function (w) { if (w && (!w.visibilityState || w.visibilityState === 'visible')) demander(w); else if (w) PLUSTARD[w.id] = 1; }).catch(function () {});
  }
  var page = req.mode === 'navigate';
  if (page) {
    /* la page : internet d'abord ; si internet tarde (1,5 s) ou manque, la copie */
    e.respondWith(new Promise(function (ok, ko) {
      var fini = false, net = reseau(req);
      /* les fichiers de la page d'abord (chargés par la page elle-même), puis ce qui manque encore, 4 s après */
      e.waitUntil(net.then(function (r) { return new Promise(function (z) { setTimeout(z, 4000); }).then(function () { return completer(r); }); }, function () {}));
      /* 7/12 (cliky#181) : un iPhone a rouvert une copie du 28/11 (internet lent), avec un bug déjà corrigé.
         - une copie de plus de 2 jours ne sert plus quand internet est juste lent (seulement sans internet du tout) ;
         - si la copie servie n'est pas la dernière version, la page se recharge dès que la nouvelle est arrivée. */
      var servie = null;
      var t = setTimeout(function () {
        caches.match(req, { ignoreSearch: true }).then(function (c) {
          var age = c ? Date.now() - (Date.parse(c.headers.get('date') || '') || 0) : 0;
          if (c && !fini && age < 2 * 864e5) { fini = true; servie = c; ok(c); }
        });
      }, 1500);
      net.then(function (rep) {
        clearTimeout(t);
        if (!fini) { fini = true; ok(rep); return; }
        var lm = function (r) { return r && (r.headers.get('last-modified') || r.headers.get('etag')) || ''; };
        if (servie && lm(rep) && lm(rep) !== lm(servie)) {
          setTimeout(function () {
            self.clients.matchAll({ type: 'window' }).then(function (L) { L.forEach(function (w) { w.postMessage({ pcNouvelleVersion: 1 }); }); });
          }, 300);
        }
      }, function (err) {
        clearTimeout(t);
        caches.match(req, { ignoreSearch: true }).then(function (c) { if (fini) return; fini = true; c ? ok(c) : ko(err); });
      });
    }));
    return;
  }
  if (/[?&]v=/.test(u.search)) {
    e.respondWith(caches.match(req).then(function (c) { return c || reseau(req); }));
    return;
  }
  /* autres fichiers du site : la copie tout de suite, mise à jour derrière */
  e.respondWith(caches.match(req).then(function (c) {
    var n = reseau(req).catch(function () { return c; });
    return c || n;
  }));
});

self.addEventListener('push', function (e) {
  var m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { titre: 'ProClik', texte: e.data ? e.data.text() : '' }; }
  var url = m.url || self.registration.scope;
  /* 26/11 (Cyril) : le nombre de nouvelles sur l'icône de l'écran d'accueil, même Espace fermé (calculé par le service) */
  var pastille = Promise.resolve();
  try {
    var nav = self.navigator;
    if (typeof m.badge === 'number' && nav && nav.setAppBadge) pastille = (m.badge > 0 ? nav.setAppBadge(m.badge) : nav.clearAppBadge()).catch(function () {});
  } catch (x) {}
  /* Espace ouvert devant : il relit ses nouvelles (bandeau) et remet la pastille au bon chiffre */
  var prevenir = self.clients.matchAll({ type: 'window' }).then(function (L) { L.forEach(function (c) { try { c.postMessage({ pcNouvelle: 1 }); } catch (x) {} }); }).catch(function () {});
  e.waitUntil(Promise.all([pastille, prevenir, self.registration.showNotification(m.titre || 'ProClik', {
    body: m.texte || '', tag: m.tag || undefined, renotify: !!m.tag,
    icon: 'icone-192.png?v=5', badge: 'icone-192.png?v=5', data: { url: url }
  })]));
});

/* toucher la notification : l'Espace s'ouvre (ou revient devant) à la bonne demande / au bon écran */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) {
      var c = L[i];
      if (c.url.indexOf(self.registration.scope) === 0) { c.postMessage({ pcUrl: url }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
