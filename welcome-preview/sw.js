const previewURL = new URL("./", self.location.href).href;

self.addEventListener("push", event => {
  event.waitUntil((async () => {
    const { id, title, body } = event.data.json();
    const receivedAt = Date.now();
    await self.registration.showNotification(title, {
      body,
      icon: "/assets/v2-app-icon-192.png",
      tag: id
    });
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(previewURL)) {
        client.postMessage({ type: "welcome-preview-received", id, receivedAt });
      }
    }
  })());
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const preview = windows.find(client => client.url.startsWith(previewURL));
    if (preview) return preview.focus();
    return self.clients.openWindow(previewURL);
  })());
});
