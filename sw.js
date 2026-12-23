// Hyperion — service worker: abre o app sem internet.
const V='hyperion-v1';
const SHELL=['./','index.html','supabase.js','manifest.json',
  ...['lime','dark','white','blue','lilac','orange'].flatMap(k=>[`icons/${k}-180.png`,`icons/${k}-192.png`])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(/supabase\.co$/.test(u.hostname))return; // dados: sempre pela rede
  const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!fonts)return;
  // cache primeiro (abre na hora, até offline) e atualiza em segundo plano
  e.respondWith(caches.open(V).then(async c=>{
    const key=r.mode==='navigate'?'index.html':r;
    const hit=await c.match(key,{ignoreSearch:r.mode==='navigate'});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(key,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
