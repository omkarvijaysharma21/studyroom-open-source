
const prefix='studyroom-'+self.registration.scope+'-',name=prefix+'058a41c5172cd994'
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(c=>c.addAll(["./","./LICENSE.txt","./THIRD_PARTY_NOTICES.txt","./assets/dm-sans-latin-wght-normal-Xz1IZZA0.woff2","./assets/index-B2895oA0.js","./assets/index-DNAmGqEj.css","./assets/source-serif-4-latin-wght-normal-DMe4EKeb.woff2","./icon.svg","./index.html","./manifest.webmanifest"]))))
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k))))))
self.addEventListener('fetch',event=>{
if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope))
event.respondWith(caches.open(name).then(async c=>await c.match(event.request,{ignoreVary:true})||fetch(event.request)))
})
