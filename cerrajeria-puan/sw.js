// Avisos al celular del técnico (Cerrajería Puán · urgencias 24 h).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { titulo: 'Urgencia nueva', cuerpo: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Urgencia nueva', {
    body: d.cuerpo || '', tag: d.tag || 'puan', renotify: true, requireInteraction: true, vibrate: [400, 200, 400, 200, 400],
    icon: self.registration.scope + 'static/icono-192.png?v=2', badge: self.registration.scope + 'static/icono-192.png?v=2', data: { url: d.url || self.registration.scope + 't/' }
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => {
    const w = ws.find((x) => x.url.includes('/t/')); if (w) { w.focus(); return w.navigate ? w.navigate(url) : null; }
    return self.clients.openWindow(url);
  }));
});
