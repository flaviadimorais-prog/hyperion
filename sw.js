// Hyperion — service worker: abre o app sem internet e pega atualizações quando há conexão.
const V='hyperion-v25';
const MEDIA=['media/crucifixo-inverso.webp','media/puxada-frontal.webp','media/remada-baixa-triangulo.webp'];
const SHELL=[...MEDIA,'./','index.html','supabase.js','manifest.json',
  ...['lime','dark','white','blue','lilac','orange'].flatMap(k=>[`icons/${k}-180.png`,`icons/${k}-192.png`])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(/supabase\.co$/.test(u.hostname))return; // dados: sempre pela rede
  const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!fonts)return;
  const page=r.mode==='navigate'||u.pathname.endsWith('/index.html');
  e.respondWith(caches.open(V).then(async c=>{
    const key=page?'index.html':r;
    const hit=await c.match(key,{ignoreSearch:page});
    const net=fetch(r,page?{cache:'no-store'}:undefined).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(key,res.clone());return res});
    if(page){ // a página: tenta a versão nova por até 3 s; sem internet, abre a guardada
      const t=new Promise(ok=>setTimeout(()=>ok(null),3000));
      const fresh=await Promise.race([net.catch(()=>null),t]);
      return fresh||hit||net;
    }
    if(hit){net.catch(()=>{});return hit}
    return net;
  }));
});
