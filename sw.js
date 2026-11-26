/* SONORA 7 PWA — © R.Dada Saronambola */
const VERSION='7.0.1';
const BASE=new URL('./',self.location.href);
const PREFIX='sonora-'+BASE.pathname+'-';
const SHELL=PREFIX+'shell-'+VERSION, LIBS=PREFIX+'libs-'+VERSION;
const CORE=['./','./index.html','./pwa.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png','./icons/apple-touch-icon.png'].map(x=>new URL(x,BASE).href);
const CDN=new Set([
'https://cdn.jsdelivr.net/npm/mammoth@1.9.1/mammoth.browser.min.js',
'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs',
'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs',
'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.22.0/dist/tf.min.js',
'https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js']);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(SHELL);await c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})));})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==SHELL&&k!==LIBS).map(k=>caches.delete(k)));await self.clients.claim();})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
 if(r.mode==='navigate'&&u.origin===BASE.origin&&u.pathname.startsWith(BASE.pathname)&&(u.pathname===BASE.pathname||u.pathname===BASE.pathname+'index.html')){
  e.respondWith((async()=>{const c=await caches.open(SHELL);return await c.match(new URL('./index.html',BASE).href)||fetch(r)})());return;
 }
 if(CORE.includes(u.href)) {e.respondWith((async()=>{const c=await caches.open(SHELL);return await c.match(r)||fetch(r)})());return;}
 if(CDN.has(u.href)) {e.respondWith((async()=>{const c=await caches.open(LIBS);const cached=await c.match(r);if(cached)return cached;const response=await fetch(r);if(response.ok||response.type==='opaque'){try{await c.put(r,response.clone())}catch{}}return response})());}
});
