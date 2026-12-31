const version='arenda-open-0.2.0'
const assets='index.html overview.css overview.js audit-browser.js ui.css ui.js app.webmanifest mark.svg app192.png app512.png rooms.webp owner.css metrics.js'.split(' ')
for(const language of ['', '.en']){
  for(const name of ['owner','calc'])assets.push(name+language+'.html')
  for(const name of ['owner','portfolio','local-store','calculator'])assets.push(name+language+'.js')
}
const base=self.registration.scope
const urls=new Set(assets.map(x=>new URL(x,base).href))
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(c=>c.addAll([...urls]))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('arenda-open-')&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  url.search='';url.hash=''
  const key=url.href===base?base+'index.html':url.href
  if(!urls.has(key))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(key,{cache:'no-cache'})
      if(response.ok&&!response.redirected){await cache.put(key,response.clone()).catch(()=>{});return response}
      return (await cache.match(key))||response
    }catch{ return (await cache.match(key))||Response.error() }
  })())
})
