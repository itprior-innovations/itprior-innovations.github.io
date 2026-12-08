const V='menu-v60';const BASE=new URL('./',location).pathname;
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('menu-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const fresh=r.mode==='navigate'||/\.(html|js|css)$/.test(u.pathname)||u.pathname===BASE;
 e.respondWith((async()=>{
  const c=await caches.open(V);
  if(fresh){try{const n=await fetch(r,{cache:'no-store'});if(n.ok)c.put(r,n.clone());return n}catch(_){return (await c.match(r))||(await c.match(BASE))||Response.error()}}
  const hit=await c.match(r);if(hit)return hit;
  try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}catch(_){return Response.error()}
 })());
});
