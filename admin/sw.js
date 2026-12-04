/* Admin ProClik : reçoit les notifications du service (proclik-cliky, push.js, compte « _admin ») et les affiche,
   même Admin fermé, avec le chiffre sur l'icône de l'écran d'accueil (Cyril 2/12).
   Aucune copie de fichiers ici : l'Admin se charge toujours par internet. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var m = {};
  try { m = e.data ? e.data.json() : {}; } catch (x) { m = { titre: 'Admin ProClik', texte: e.data ? e.data.text() : '' }; }
  var url = m.url || self.registration.scope;
  var pastille = Promise.resolve();
  try {
    var nav = self.navigator;
    if (typeof m.badge === 'number' && nav && nav.setAppBadge) pastille = (m.badge > 0 ? nav.setAppBadge(m.badge) : nav.clearAppBadge()).catch(function () {});
  } catch (x) {}
  var prevenir = self.clients.matchAll({ type: 'window' }).then(function (L) { L.forEach(function (c) { try { c.postMessage({ pcNouvelle: 1 }); } catch (x) {} }); }).catch(function () {});
  e.waitUntil(Promise.all([pastille, prevenir, self.registration.showNotification(m.titre || 'Admin ProClik', {
    body: m.texte || '', tag: m.tag || undefined, renotify: !!m.tag,
    icon: 'icone-192.png?v=5', badge: 'icone-192.png?v=5', data: { url: url }
  })]));
});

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
