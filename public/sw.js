// Service worker minimal : permet l'installation de l'appli, ne met rien en cache (données privées).
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',()=>{});
