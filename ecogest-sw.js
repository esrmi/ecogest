// ECOGEST - notifications sur l'appareil. Aucun fichier n'est mis en cache.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  e.waitUntil(
    self.registration.showNotification("ECOGEST", {
      body: "Vous avez une nouvelle annonce ou un nouveau message.",
      icon: "ecogest-192.png",
      badge: "ecogest-192.png",
      tag: "ecogest",
      renotify: true,
    })
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((fenetres) => {
      const ouverte = fenetres.find((f) => f.url.includes("/ECOGEST"));
      return ouverte ? ouverte.focus() : self.clients.openWindow("./ECOGEST.html");
    })
  );
});
