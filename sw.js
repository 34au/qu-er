const C='quer-v1';
const FILES=['./','index.html','manifest.json','icon.png'];
const LIBS=['https://cdn.tailwindcss.com','https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
  await c.addAll(FILES);
  await Promise.all(LIBS.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
})));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
    const copy=res.clone(); caches.open(C).then(c=>c.put(e.request,copy)); return res;
  })));
});
