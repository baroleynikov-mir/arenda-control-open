// Included only in the standalone, synthetic-data demo. No server calls.
const localPortfolio=(()=>{
  let memory=[],db
  const opened=new Promise(resolve=>{
    try{
      const req=indexedDB.open('arenda-control-open-v1',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('history',{keyPath:'rev'})
      req.onsuccess=()=>{db=req.result;resolve()}
      req.onerror=req.onblocked=()=>resolve()
    }catch{resolve()}
  })
  function update(latest,payload){
    if(payload.rev!==latest.rev){
      if(payload.rev+1===latest.rev&&payload.body===latest.body)return latest
      throw Error('Есть более новая версия в другой вкладке.')
    }
    return {rev:latest.rev+1,body:payload.body,stamp:Date.now()}
  }
  return async(path,payload)=>{
    if(payload&&path)throw Error('Запись доступна только в портфель.')
    await opened
    const history=path==='/history',key=Number(new URLSearchParams(path).get('rev'))
    if(!db){
      const footer=document.querySelector('footer')
      if(footer)footer.textContent='Хранилище недоступно. Данные только в этой вкладке. Скачайте JSON до выхода.'
      const latest=memory.at(-1)||{rev:0}
      if(payload){
        const row=update(latest,payload)
        if(row!==latest)memory.push(row)
        return row
      }
      return history?memory.slice(-30).reverse():key?memory[key-1]:latest
    }
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('history',payload?'readwrite':'readonly')
      const store=tx.objectStore('history')
      let result=history?[]:{rev:0}
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(Error('Браузер не записал данные. Скачайте копию.'))
      const req=store.openCursor(key||null,'prev')
      req.onsuccess=()=>{
        const cursor=req.result
        if(history){
          if(cursor){result.push({rev:cursor.value.rev,stamp:cursor.value.stamp});if(result.length<30)cursor.continue()}
          return
        }
        const latest=cursor?.value||{rev:0}
        try{
          result=payload?update(latest,payload):latest
          if(payload&&result!==latest)store.add(result)
        }catch(e){reject(e);tx.abort()}
      }
    })
  }
})()
