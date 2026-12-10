const cacheName='law-school-mastery-course-v5-20-reading-foundations-rc31-44';
const shell=['./','./index.html','./styles/textbook.css','./styles/course.css','./scripts/app.mjs','./scripts/mobile-symbols.mjs','./scripts/section-checks.mjs',
  './scripts/jd-next.mjs','./scripts/tracks.mjs','./scripts/law-foundations.mjs','./scripts/cumulative-review.mjs','./data/cumulative-review.json','./data/law-foundations/lessons.json','./scripts/textbook.mjs','./scripts/ui.mjs','./scripts/logic.mjs','./scripts/predicate.mjs','./data/predicate-derivations.json','./scripts/state.mjs','./scripts/practice.mjs',
  './scripts/workshops.mjs','./scripts/export.mjs','./data/jd-next/chapters.json','./data/jd-next/cases.json','./data/jd-next/sources.json','./data/jd-next/questions.json','./data/jd-next/format.json','./data/jd-next/variations.json','./data/jd-next/flashcards.json','./content/index.json','./data/logical.json','./data/legacy-lr.json','./data/reading.json','./data/legacy-rc.json','./data/assessments.json','./data/lesson-practice.json','./data/flashcards.json','./data/writing.json','./data/exam-formats.json','./data/exam-forms.json',...Array.from({length:30},(_,i)=>'./content/chapters/'+(31+i)+'.txt'),'./manifest.webmanifest','./assets/lsat-mastery-192.png','./assets/lsat-mastery-512.png'];
self.addEventListener('message',event=>{if(event.data?.type==='offline-status'&&event.ports[0])event.waitUntil(caches.open(cacheName).then(async cache=>{const results=await Promise.all(shell.map(path=>cache.match(new URL(path,self.registration.scope))));event.ports[0].postMessage({total:shell.length,available:results.filter(Boolean).length});}));});
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('law-school-mastery-course-v5-')&&key!==cacheName).map(key=>caches.delete(key))))));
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
