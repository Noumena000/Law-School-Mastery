const cacheName='lsat-mastery-course-v4-20261207-2';
const shell=['./','./index.html','./styles/textbook.css','./styles/course.css','./scripts/app.mjs',
  './scripts/textbook.mjs','./scripts/ui.mjs','./scripts/logic.mjs','./scripts/state.mjs','./scripts/practice.mjs',
  './scripts/workshops.mjs','./scripts/export.mjs','./content/index.json','./manifest.webmanifest','./assets/lsat-mastery-192.png','./assets/lsat-mastery-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('lsat-mastery-course-')&&key!==cacheName).map(key=>caches.delete(key))))));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  const scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    try {
      const response=await fetch(event.request);
      if(response.ok)try {await cache.put(event.request,response.clone())} catch {}
      return response;
    }catch{
      return (await cache.match(event.request))||(event.request.mode==='navigate'&&await cache.match('./'))||Response.error();
    }
  }));
});
