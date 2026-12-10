// Liberações Expert — recebe o aviso do caixa mesmo com a página fechada (Web Push).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const pedido = d.tipo === "pedido";
  const titulo = d.titulo || "Pedido de senha";
  const opcoes = {
    body: d.corpo || "Toque para abrir",
    tag: d.ped || "liberacao",            // o aviso de "liberado/negado" substitui o do pedido
    renotify: pedido,
    silent: !pedido,
    requireInteraction: pedido,
    vibrate: pedido ? [300, 120, 300, 120, 300] : undefined,
    icon: "icone-192.png",
    badge: "icone-192.png",
    timestamp: Date.now(),
    data: { url: self.registration.scope }
  };
  e.waitUntil(self.registration.showNotification(titulo, opcoes));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertas) {
      if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus();
    }
    return self.clients.openWindow(url);
  })());
});
