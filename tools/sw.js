const cacheName="rusttrail-VERSION"
self.addEventListener('notificationclick', event=>{
 event.notification.close()
 event.waitUntil((async()=>{
   const windows=await self.clients.matchAll({type:'window'})
   return windows.length ? windows[0].focus() : self.clients.openWindow('/#learn')
 })())
})
const assets=/*FILES*/
self.addEventListener('install', e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('rusttrail-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch', e=>{
 const url=new URL(e.request.url)
 if(url.origin!==self.location.origin||e.request.method!=='GET')return
 const path=url.pathname==='/'?'/index.html':url.pathname
 // The compiler manages its own integrity-checked cache, independent of app upgrades.
 if(assets.includes(path))e.respondWith(caches.open(cacheName).then(async c=>(await c.match(path))||fetch(e.request)))
})
