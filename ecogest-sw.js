// ECOGEST - notifications sur l'appareil. Aucun fichier n'est mis en cache.
// v3.1516 : un clic sur la notification ouvre ECOGEST, ou le remet au premier plan, et le prévient
// du clic : l'application ouvre alors l'annonce non lue la plus récente, s'il y en a une.
// La notification reste sans aucun contenu : c'est l'application qui cherche ce qui est nouveau.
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
      if (ouverte) {
        try {
          ouverte.postMessage({ type: "ecogest-notification-cliquee" });
        } catch (err) {}
        return ouverte.focus();
      }
      return self.clients.openWindow("./ECOGEST.html?notif=1");
    })
  );
});
