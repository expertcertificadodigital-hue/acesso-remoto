// Liberações Expert — recebe o aviso do caixa mesmo com a página fechada (Web Push).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) {}
  const pedido = d.tipo === "pedido";
  const resumo = d.tipo === "resumo";     // v1.80.58: "Resumo do dia pronto" (abre a aba Resumo)
  const titulo = d.titulo || "Pedido de senha";
  const opcoes = {
    body: d.corpo || "Toque para abrir",
    tag: d.ped || "liberacao",            // o aviso de "liberado/negado" substitui o do pedido
    renotify: pedido || resumo,
    silent: !(pedido || resumo),
    requireInteraction: pedido,
    vibrate: pedido ? [300, 120, 300, 120, 300] : undefined,
    icon: "icone-192.png",
    badge: "icone-192.png",
    timestamp: Date.now(),
    // v1.80.94: o aviso de desconto da Força de Vendas abre o painel do gerente no servidor da loja (endereço completo)
    data: { url: (typeof d.abrir === "string" && /^https?:\/\/[\w.\-]+(:\d+)?\/vendas\/gerente\.html$/.test(d.abrir)) ? d.abrir : self.registration.scope + (d.url || "") }
  };
  e.waitUntil(self.registration.showNotification(titulo, opcoes));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil((async () => {
    if (!url.startsWith(self.registration.scope)) return self.clients.openWindow(url);   // painel da Força de Vendas
    const abertas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of abertas) {
      if (c.url.startsWith(self.registration.scope) && "focus" in c) {
        if (url.includes("#") && c.url !== url && "navigate" in c) { try { await c.navigate(url); } catch (_) {} }
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
