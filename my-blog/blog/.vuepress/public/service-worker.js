// Retire the previous VuePress PWA worker so returning readers receive the new site.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name.startsWith('workbox-precache')).map(name => caches.delete(name)))
    await self.registration.unregister()
    const tabs = await self.clients.matchAll({ type: 'window' })
    await Promise.all(tabs.map(tab => tab.navigate(tab.url)))
  })())
})
