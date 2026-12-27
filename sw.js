// Only the game's own static assets are cached, and no user record is fetched by this worker.
const APP_SCOPE=new URL('./',self.location.href).href;
const cachePrefix='gui-chao:'+APP_SCOPE+':';
const current=cachePrefix+'3e36f1643ad1ce';
const list=["./","app-180.png","app-192.png","app-512.png","app.webmanifest"].map(name=>new URL(name,APP_SCOPE).href);
const paths=new Set(list);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(current);
 let i=0;
 const add=async()=>{
  while(i<list.length){
   const name=list[i++];
   const download=()=>fetch(name,{credentials:'same-origin',cache:'force-cache'});
   let response;
   try{response=await download()}catch{response=null}
   if(name===APP_SCOPE&&response&&response.ok&&!(await response.clone().text()).includes('content="3e36f1643ad1ce"'))response=null;
   if(!response||!response.ok)response=await fetch(name,{credentials:'same-origin',cache:'reload'});
   if(name===APP_SCOPE&&!(await response.clone().text()).includes('content="3e36f1643ad1ce"'))throw Error('New page not live yet');
   if(!response.ok||response.redirected||response.type==='opaque')throw Error('Resource not available');
   const mime=response.headers.get('Content-Type')||'';
   if(name.includes('.webp')&&/text\/html/.test(mime))throw Error('Unexpected image');
   await cache.put(name,response);
  }
 };
 await Promise.all([add(),add(),add()]);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const id of await caches.keys())if(id.startsWith(cachePrefix)&&id!==current)await caches.delete(id);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin)return;
 const doc=req.mode==='navigate'&&(u.pathname===new URL(APP_SCOPE).pathname||u.pathname===new URL('index.html',APP_SCOPE).pathname);
 if(!doc&&!paths.has(u.href))return;
 const key=doc?APP_SCOPE:u.href;
 event.respondWith((async()=>{
  const cache=await caches.open(current);
  return await cache.match(key)||fetch(req)
 })())
});
