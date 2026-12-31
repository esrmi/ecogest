// ECOGEST - notifications sur l'appareil. Aucun fichier n'est mis en cache.
// v3.1516 : un clic sur la notification ouvre ECOGEST, ou le remet au premier plan, et le prévient
// du clic : l'application ouvre alors l'annonce non lue la plus récente, s'il y en a une.
// v3.1539 : la notification reçoit seulement un TYPE d'événement (chiffré pour cet appareil),
// jamais de contenu. Si ECOGEST est ouvert, le titre de l'annonce lui est demandé (calculé
// sur l'appareil). Sans type (ancien service), le texte neutre habituel s'affiche.
// v3.1595 : le clic transmet le type, l'heure et (si ECOGEST l'a donné) l'identifiant de l'annonce,
// pour ouvrir la source exacte. Une notification par type : elles ne se remplacent plus entre elles.
const TEXTES = {
  annonce: ["📢 Nouvelle annonce", "Touchez pour la lire dans ECOGEST."],
  rappel: ["📢 Annonce à lire", "Une annonce attend encore votre lecture."],
  guichet: ["💬 Guichet en ligne", "Nouvelle demande, réponse ou livrable."],
  examen: ["📝 Examens", "Nouvelle information sur un examen ou un sujet."],
  pointage: ["🕛 Pointage", "Mise à jour d'une fiche de pointage ou d'une séance."],
  paiement: ["💰 Paiements", "Mise à jour d'un paiement ou d'un versement."],
  info: ["ECOGEST", "Vous avez une nouvelle annonce ou un nouveau message."],
};
const PAGES = { guichet: "demandes", pointage: "pointage" };
const lireType = (e) => {
  try {
    const d = e.data ? e.data.json() : null;
    return d && TEXTES[d.t] ? d.t : "";
  } catch (err) {
    return "";
  }
};
const fenetreEcogest = async () => (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).find((f) => f.url.includes("/ECOGEST"));
function demanderDetail(fenetre, t) {
  return new Promise((ok) => {
    const canal = new MessageChannel();
    const minuterie = setTimeout(() => ok(null), 8000);
    canal.port1.onmessage = (m) => {
      clearTimeout(minuterie);
      ok(m.data || null);
    };
    try {
      fenetre.postMessage({ type: "ecogest-detail-notification", t }, [canal.port2]);
    } catch (err) {
      clearTimeout(minuterie);
      ok(null);
    }
  });
}
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  const t = lireType(e);
  e.waitUntil(
    (async () => {
      let [titre, corps] = TEXTES[t] || TEXTES.info;
      let id = "";
      const du = Date.now();
      if (t === "annonce" || t === "rappel") {
        try {
          const f = await fenetreEcogest();
          const d = f ? await demanderDetail(f, t) : null;
          if (d && d.titre) {
            titre = String(d.titre).slice(0, 120);
            corps = String(d.corps || corps).slice(0, 200);
            id = String(d.id || "");
          }
        } catch (err) {}
      }
      await self.registration.showNotification(titre, {
        body: corps,
        icon: "ecogest-192.png",
        badge: "ecogest-192.png",
        tag: `ecogest-${t || "info"}`,
        renotify: true,
        data: { t, id, du },
      });
    })()
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const { t = "", id = "", du = 0 } = e.notification.data || {};
  e.waitUntil(
    fenetreEcogest().then((ouverte) => {
      if (ouverte) {
        try {
          ouverte.postMessage({ type: "ecogest-notification-cliquee", t, id, du });
        } catch (err) {}
        return ouverte.focus();
      }
      return self.clients.openWindow(`./ECOGEST.html?notif=1&type=${t}&id=${encodeURIComponent(id)}&du=${du}${PAGES[t] ? `&page=${PAGES[t]}` : ""}`);
    })
  );
});
