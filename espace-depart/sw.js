/* Espace ProClik : reçoit les notifications du service (proclik-cliky, push.js) et les affiche, même Espace fermé.
   (Cyril 25/11, notifications iPhone/iPad/Android)

   26/11 (Cyril, « go » pour la copie sur l'appareil) : quand l'iPad a fermé l'appli en arrière-plan, l'Espace se rechargeait
   entièrement par internet (~60 fichiers) → écran blanc de plusieurs secondes. Une copie des fichiers de l'Espace est gardée ici :
   - la page elle-même : d'abord internet (nouvelle version prise tout de suite), la copie seulement si internet tarde plus de 1,5 s ;
   - les fichiers avec ?v= : la copie directement (une nouvelle version change le ?v=, donc une nouvelle adresse) ;
   - les autres fichiers du site : la copie tout de suite, mise à jour en arrière-plan.
   Les données (service proclik-calcul, GHL, cartes…) ne passent JAMAIS par la copie : seulement les fichiers de ce site. */
var COPIE = 'pc-espace-548'; /* 2/1 écran d'attente aussi sur l'Accueil (À faire) et Clients, et sur Chantiers/Dépenses à la 1re ouverture d'un nouveau téléphone (v2.js 174) */ /* 2/1 écran d'attente : blocs gris de leur taille + reflet, façon Uber Eats (v2.js 173, v2-briques 4) */ /* 2/1 iPad : liste des devis plus écrasée à l'arrivée ; Accueil : points d'À faire dans leur carte */ /* 2/1 Produits : onglets Fournitures · Poses (+ Base Cliky avec l'option Cliky), nouveaux prix en tête de Fournitures, familles par métier, rayons d'abord, Vos habituels, plus de trait (v2-produits 19, css 12, produits 47) */ /* 2/1 Produits : plus de trait sous les onglets (v2-produits 17, css 10) */ /* 2/1 Produits : la liste tout en haut du rendu (compte de Cyril) se remplace sans erreur, plus d'ancien rendu (v2-produits 16) */ /* 2/1 compte d'essai : le rapport Produits part aussi par Signaler (signaler.js 4) */ /* 2/1 Produits : si la page retombe sur l'ancien rendu ou s'affiche sans le nouveau style, la raison part avec les bugs anonymes (v2.js 169, v2-produits 15, bugs 3) */ /* 2/1 Base Cliky : pastilles des fournisseurs visibles en haut de la liste (v2-produits.css 9) */ /* 2/1 Produits : mini-icône dans Mes prix et Base Cliky, ligne grise de la Base Cliky comme la 326 (v2-produits.js 14) */ /* 2/1 Produits : un article de la Base Cliky ou un produit d'un format inattendu ne fait plus revenir l'ancienne page (v2-produits.js 13, produits.js 46) */ /* 2/1 Véhicules, Équipe, Mes plans sans l'ancienne fenêtre cachée */ /* 2/1 Cyril : plus jamais l'ancienne page derrière (Produits, Chantiers, Clients, Factures, Devis, Pré-devis, Dépenses, Achats, Cotes) */ /* 2/1 Produits au nouveau style aussi sur les vrais comptes (v2-produits.js 11) */ /* 2/1 Produits : un produit sans nom ne fait plus tomber la page sur « en train d'être refaite » (v2-produits.js 10, produits.js 45) */ /* 2/1 : le haut de l'Accueil B ne passe plus par-dessus l'éditeur de devis (v2-b.css 2) */ /* 2/1 fenêtres qui montent du bas jusque sous l'heure */ /* 2/1 Produits (#587) fusionnée avec main */ /* 2/1 fenêtre du devis : note TVA avec marges */ /* 1/1 TVA par ligne du devis */ /* 1/1 Produits : prix de vente à soi, poses composées, import Excel */ /* 1/1 loupe sans fond gris */ /* 1/1 Produits : création guidée + Modifier en page pleine (v2-fiche.js, v2-briques.css) */ /* 1/1 Produits : mini-icône avant le nom */ /* 1/1 Produits : Supprimer en rouge */ /* 1/1 Produits : blocs remplis (gris, vert, rouge), Modifier · Dupliquer · Supprimer, Supprimés, fournisseur */ /* 1/1 Produits : Ajouter à un devis, marge */ /* 1/1 Produits : recherche en haut, bloc qui s'ouvre, Pose seule, sans loupe du haut */ /* 31/12 recherche Produits : une seule case (clavier de l'Espace) */ /* 2/1 détacher, étape 2 : Dépenses sans fenêtre d'avant cachée, Chantiers/Clients/Factures sans relecture */ /* 2/1 Accueil B : barre du bas, haut avec la recherche de la page, retouches de l'Accueil (v2-b.js/.css) */ /* 31/12 nouvelle page Produits (blocs même hauteur, familles, haut qui se range sous un trait, unité + emballage) */ /* 31/12 nouvel Espace détaché de l'ancien (étape 1 : Accueil + Devis) */ /* 31/12 13h vidéo Cyril : pages voisines remises à jour quand les vraies données arrivent (plus de Devis à 0 € qui entre puis change) */
// 510 : /* 31/12 12h46 Cyril : l'en-tête de la carte de devis (nom, icône, montant) ne saute plus à l'ouverture/fermeture */
// 509 : /* 31/12 12h28 vidéo Cyril : plus d'écran gelé puis fondu à chaque appui dans le nouvel Espace (fluide.js), animations qui ne sautent plus d'images, carte du lien sans fondu répété */
// 508 : /* 31/12 vidéo Cyril : carte de devis qui ne saute plus, appui léger, tuile Demain stable ; 31/12 carte de devis dépliée : plus d'infos (adresse, postes, acompte, Envoyer) + ouverture/fermeture en glissant ; 31/12 menus non choisis remis dans leur couleur d'avant ; 31/12 haut des pages comme l'image version 3 (menu gris, trait sous le choisi, 5 menus sur la largeur) ; 30/12 carte dépliée gardée à sa hauteur quand la page se recale ; 30/12 carte dépliée : haut identique à la carte fermée (nom sur une ligne) ; 30/12 tiroir des cartes caché hors carte dépliée ; 30/12 haut des pages en une carte coupée par un trait fin, noir plus profond en Jour ; 30/12 iPad : cartes de Devis sans tiroir (comme avant) ; 30/12 cases du haut en 3 lignes (icône, donnée, précision), cartes qui se déplient d'un appui, + 56 px ; 30/12 mise à jour avec le chiffre de notification façon iPhone (rond rouge qui rogne l'icône, roue, cloche, Accueil) ; 30/12 haut de Chantiers en 2 cases, textes qui tiennent (2 lignes, chiffres qui se réduisent) ; 30/12 iPad : listes des autres pages en lignes comme avant ; 30/12 couleurs des statuts de Devis sur les autres pages ; 30/12 listes des pages en cartes comme Devis ; 30/12 style de la page Devis commun aux autres pages (titre, cases du haut, onglets, étiquettes) ; 30/12 bas de la page Devis : carte du lien de demande à la place des raccourcis ; 30/12 page Devis d'après les images de Cyril (cases, onglets, cartes, page vide illustrée) ; 30/12 icônes du menu choisi détaillées (traits découpés dans le plein) ; 30/12 barre des menus un peu moins retenue ; 30/12 glisser la barre des menus = glisser la page (même geste) ; 30/12 roue qui glisse comme les pages (un menu par geste vif) ; 30/12 changement de menu net (plus d'icône coupée, remplissage en 0,15 s au centre) ; 30/12 barre des menus sans bloc noir (icône choisie en couleur), icônes même taille, logo plus fin, Mon compte en rond fin ; */ /* 30/12 bande de l'heure à la couleur des blocs dès la 1re ouverture ; */ /* 30/12 tuiles vides : capsule verte, Ensuite fantôme, courbe fantôme ; */ /* 29/12 23h31 haut plus bas, loupe/cloche en trait, bande de l'heure couleur des blocs, drapeau Signaler retiré ; */ /* 29/12 jour calme : Journée dégagée (image), Tout est sous contrôle, prochain rdv, Potentiel, tuiles jusqu'au +, haut couleur des blocs ; */ /* 29/12 Accueil copié sur l'image 2 de Cyril (4 thèmes, Sépia en plus) ; */ /* 29/12 menu « Cotes » au lieu de « Prise de cotes » ; */ /* 29/12 nouvel Accueil téléphone d'après l'image de Cyril (v2-accueil-image.css/js) ; */ /* 28/12 Accueil téléphone : jour B, À faire jusqu'au +, tuiles C2 ; /* 27/12 bande des fenêtres 0,5 s + voile sous l'heure ; 27/12 bande de l'heure relue à l'ouverture des fenêtres + liseré du haut seulement ; 27/12 bande assombrie comme la page derrière ; 27/12 bande couleur page en haut des fenêtres ; 27/12 fenêtres : flou en dégradé derrière, haut net, liseré Liseuse ; 27/12 logo de départ 1,4 s ; 27/12 logo de départ au moins 0,8 s ; 27/12 écran de départ à la couleur de l'ambiance (comme Spotify) ; 27/12 bande de l'heure qui change dès le début du fondu ; 27/12 bande de l'heure qui reprend l'ambiance après l'écran de démarrage ; 27/12 écran de démarrage fixe (logo + PROCLIK sur bleu acier) sous le nouvel Espace ; 27/12 vidéo de Cyril : plus de bande noire en haut à l'ouverture de Mon compte, ouverture à la couleur de l'ambiance, plus de tache sous Mon compte ; 27/12 bande de l'heure qui suit plus vite ; 27/12 bande de l'heure relue par l'iPhone au changement d'ambiance ; 27/12 bande de l'heure qui suit le changement d'ambiance ; 27/12 bande de l'heure posée dès l'ouverture à la couleur de l'ambiance ; 27/12 bandeau sous l'heure à la couleur des ambiances sombres ; 27/12 bande de l'heure à la couleur de l'ambiance sous le nouvel Espace ; 27/12 Mon matériel au nouveau style (feuille du bas, marques, familles, états) ; 27/12 logo joué par le navigateur (plus de saccades) ; 27/12 logo d'ouverture 2 fois plus rapide sous le nouvel Espace ; 26/12 nuit : ouverture encore plus fluide (Accueil et couleurs du planning d'avant attendent la fin du logo sous le nouvel Espace) ; /* 26/12 nuit : ouverture plus fluide sous le nouvel Espace (Accueil d'avant dessiné après le logo, semaine d'avant plus mesurée quand elle est cachée) ; /* 26/12 nuit : tableau des réglages du style (v2-reglages.css), palettes des ambiances (v2-ambiances.js), feuille du bas en une seule fois, catalogue des briques — rien ne change à l'écran ; 26/12 proposition : questions de la prise de cotes et Photo d'un plan au nouveau style, titre du récap des cotes ; 26/12 soir facture reçue, commandes fournisseur, Pour votre comptable, Planning › Équipe au nouveau style, boutons et roue sur iPhone SE ; 26/12 soir Planning et Plan du chantier, Plans de la fiche client au nouveau style, croix du plan en grand ; 26/12 soir Mon compte au nouveau style (réglages en feuilles, mot de passe, Mes options, interrupteurs) ; 26/12 dictée (vrai micro), fiche facture du vrai compte, Nouveau devis Plan et Un modèle, Conditions et Mentions du devis, présentation de bienvenue ; 26/12 nouveau logo : icône bleu acier, anneau partout ; 26/12 Réseaux : Messages reçus, Vos comptes, Écrire un post et Répondre au nouveau style ; 26/12 vrai compte : Devis, Pré-devis, Factures sans ouvrir l'ancienne page ; Véhicules, Équipe, Mes plans, Réseaux et liste des Chantiers lus sans ouvrir l'ancienne page ; Devis, Pré-devis, Factures (démo) lus sans ouvrir l'ancienne page ; Dépenses, Achats, Produits, Prise de cotes, Clients lus sans ouvrir l'ancienne page ; clavier visible, Mes prix, nuit ; 25/12 bulle du nouvel Espace (poussoir/has-marques ne le touchent plus, effet d'appui à lui) ; menus de la roue qui restaient sur place au glissé ; démo : tous les menus dans la roue ; Pré-devis, Cotes, Achats, Chantiers aussi sans changer de page dessous ; fenêtres d'avant calées seulement quand une est ouverte ; négoce sans liste ; Accueil et Planning tout seuls, Dépenses/Devis/Produits/Réseaux/Clients/Factures mis à jour sans changer de page dessous ; présentation de bienvenue chargée tout de suite à la 1re ouverture ; changements de page plus légers sous le nouvel Espace (marques et tête de l'ancienne page cachée faites plus tard) ; ouverture du nouvel Espace plus rapide (scripts de dessin de l'Espace d'avant chargés au repos) ; gestes de la maquette : tirer vers le bas pour fermer, bande des jours qui suit le doigt, appui long sur le + (Dicter / Scanner), appui long sur le menu du milieu (Tous les menus, ranger la roue) ; 25/12 vitesse sur téléphone (règles « :has » remplacées par des marques, page cachée sous le nouvel Espace plus dessinée) ; 25/12 fluidité du nouvel Espace (boucle au repos coupée, ancien Espace caché qui ne se redessine plus, arrivée des pages sans arrêt) ; 25/12 fiche client en liste, confirmations Supprimer en feuille ; 25/12 Tout le détail du pré-devis en feuille ; 25/12 sous-pages du chantier en lignes ; 25/12 Fournitures du chantier en lignes ; 25/12 documents d'un client ; 25/12 plan en grand comme la maquette ; 25/12 fenêtres de saisie en feuille de la maquette ; 25/12 feuille Travail du pré-devis ; 25/12 Modifier la ligne comme la maquette ; 23/12 la roue de la maquette (roue.js, roue.css) + nouvelle ouverture (ouverture-roue.js) ; 12/12 appareil gardé en pause (plus de question d'autorisation à chaque fois), plein écran sous le titre des fenêtres ; 12/12 appareil et panneau photos qui suivent le doigt, mouvements doux ; 12/12 Ajouter des photos façon Claude (panneau du bas, appareil dans le panneau, photos nettes, notes dictées, photo en grand) ; 10/12 récap de ce que Cliky a lu (BL, factures) ; prix et produits rangés en fond, montrés dans Produits ; 10/12 machines de Mon matériel : date d'entrée + état (vert, jaune, rouge) ; 10/12 précision courte des machines ; 10/12 marque en petit sur chaque machine ; 10/12 nom des marques en grand ; 10/12 machines : familles dans une marque ; 10/12 base des 9 grandes marques (537 machines) ; 10/12 Tout l'Espace : l'essentiel sur les grandes tuiles + « ‹ » sur les pages ouvertes depuis Tout, ✕ des fenêtres y ramène, petits chiffres des petites tuiles ; 10/12 toucher le chantier du bloc noir : la bande ne clignote plus ; 10/12 boutons du bloc noir de l'Accueil (Scanner…) qui ne répondaient pas ; 10/12 appareil du Scanner : appui doublé ignoré, jamais d'écran noir ; 10/12 Terminé attend la page en cours ; 10/12 Scan : toute la page (bandes noires en haut/bas), couleurs gardées ; 10/12 Scanner : « BL » au lieu de « Livraison » ; 10/12 Scanner : appareil ouvert tout de suite (sans l'écran des types), Retirer la photo ; 10/12 Scanner : appareil qui reste ouvert partout où on scanne (Scanner, dossier, devis fournisseur), plusieurs photos pour un document (pages) ; 10/12 fenêtre de saisie collée en bas (sans angles en bas), angles du haut refaits ; 10/12 travaux en plus dans l'Avancement (facture de fin) ; 9/12 ouverture : boucles coupées ; 10/12 toutes les recherches au clavier de l'Espace ; 9/12 Ajouter du matériel : case = recherche (fenêtre de saisie de l'Espace) + Nouvel outil, tuiles carrées ; 9/12 bloc noir blanc entre deux onglets ; 9/12 Réserves SE grand plan + icônes, sans tuiles étirées ; 9/12 Commandes rangées dans les Fournitures (à réclamer) ; 9/12 fluidité de base (sans bouton) ; 9/12 Réglages iPhone SE ; 9/12 interrupteur Mouvements fluides ; 9/12 fluidité (démo ?fluide=1, deux boucles sans fin coupées) ; 9/12 initiales + En même temps ; 9/12 Photos par pièce ; 26/11 : + pastille de l'icône (push) ; 5/12 : nouvelle copie, les téléphones gardaient une ancienne version (plantage du scan) */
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
    /* la page : internet d'abord ; si internet tarde (0,9 s, 24/12 connexion faible) ou manque, la copie */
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
      }, 900);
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
    icon: 'icone-192.png?v=7', badge: 'icone-192.png?v=7', data: { url: url }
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
