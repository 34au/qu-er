const C='quer-v4';
const FILES=['./','index.html','manifest.json','icon.png'];
const LIBS=['https://cdn.tailwindcss.com','https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
  await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));
  await Promise.all(LIBS.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
  await self.skipWaiting();
})));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('quer-')&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
function fromNetwork(req,url){
  return fetch(url,url===req?undefined:{cache:'no-cache'}).then(res=>{
    if(res.ok||res.type==='opaque'){const copy=res.clone(); caches.open(C).then(c=>c.put(req,copy));}
    return res;
  });
}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  if(new URL(req.url).origin===location.origin){
    // your own files: open the saved copy at once, update it in the background
    const fresh=fromNetwork(req,req.url);
    e.waitUntil(fresh.catch(()=>{}));
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fresh));
  }else{
    e.respondWith(caches.match(req).then(hit=>hit||fromNetwork(req,req)));
  }
});
