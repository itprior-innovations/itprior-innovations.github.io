const V='scroll-v2-25';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('scroll-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(/\.(mp4|mp3|woff2)(\?|$)/.test(r.url))return;
 const nav=r.mode==='navigate';
 e.respondWith((async()=>{
  const c=await caches.open(V);
  if(nav){const P=new URL(r.url).pathname;try{const n=await fetch(r);if(P==='/')c.put('/',n.clone());return n}catch(_){return (await c.match(P))||(await c.match('/'))||Response.error()}}
  const hit=await c.match(r);if(hit){fetch(r).then(n=>{if(n.ok)c.put(r,n)}).catch(()=>{});return hit}
  try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}catch(_){return Response.error()}
 })());
});
