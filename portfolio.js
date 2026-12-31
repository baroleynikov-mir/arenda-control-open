// Shared by the browser and the Worker. Prices and balances use integer kopecks.
const Portfolio = (() => {
  const month = x => typeof x==='string' && /^(19|20)\d\d-(0[1-9]|1[012])$/.test(x)
  const date = x => typeof x==='string' && /^\d{4}-\d\d-\d\d$/.test(x) &&
    Number.isFinite(Date.parse(x)) && new Date(x).toISOString().slice(0,10)===x
  const label = s => typeof s==='string' && s.trim().length>0 && s.length<=100
  const record = x => !!x && typeof x==='object' && !Array.isArray(x)
  const valid = (x,limit=1e11) => Number.isSafeInteger(x) && x>=0 && x<=limit
  const active = (u,m) => m>=u.start && (!u.end || m<=u.end)
  const shift = (m,n) => {
    const d=new Date(m+'-01T00:00:00Z')
    d.setUTCMonth(d.getUTCMonth()+n)
    return d.toISOString().slice(0,7)
  }
  function parse(text,places=2){
    const s=String(text).trim().replace(',','.')
    const [whole,fraction='']=s.split('.')
    if(!/^\d+([.]\d+)?$/.test(s)||fraction.length>places)throw Error('Проверьте число и количество знаков после запятой.')
    const result=Number(whole+fraction.padEnd(places,'0'))
    if(!valid(result))throw Error('Слишком большое значение.')
    return result
  }
  function rounded(a,b,scale){
    const n=Number((BigInt(a)*BigInt(b)+BigInt(scale/2))/BigInt(scale))
    if(!valid(n))throw Error('Слишком большая сумма начисления.')
    return n
  }
  function line(u,m){
    const r=u.records[m]||{}
    const rule=u.rules.findLast(x=>x.from<=m)
    const previous=u.records[shift(m,-1)]?.reading
    const start=m===u.start?u.initial:previous
    let extra=0, issue=''
    if(u.mode==='meter'){
      if(start==null) issue='Нет показания за прошлый месяц'
      else if(r.reading==null) issue='Нужно показание'
      else if(r.reading<start) issue='Показание уменьшилось. Проверьте замену прибора'
      else extra=rounded(r.reading-start,rule.rate,1000)
    }else if(u.mode==='share'){
      if(r.base==null)issue='Нужна сумма поставщика'
      else extra=rounded(r.base,rule.rate,10000)
    }else if(u.mode==='fixed')extra=rule.rate
    const paid=(r.payments||[]).reduce((s,p)=>s+p.value,0)
    const last=new Date(Date.parse(shift(m,1)+'-01T00:00:00Z')-86400000).getUTCDate()
    const due=m+'-'+String(Math.min(last,u.day)).padStart(2,'0')
    return {start,issue,extra,paid,due,rent:rule.rent,total:rule.rent+extra,left:rule.rent+extra-paid}
  }
  function summary(book,m){
    const rows=book.units.filter(u=>active(u,m)).map(u=>({unit:u,...line(u,m)}))
    const sum=fn=>rows.reduce((s,x)=>s+fn(x),0)
    return {rows,charged:sum(x=>x.total),paid:sum(x=>x.paid),pending:sum(x=>Math.max(0,x.left)),
      credit:sum(x=>Math.max(0,-x.left)),missing:rows.filter(x=>x.issue).length}
  }
  function validate(b){
    if(!record(b)||b.version!==1||!label(b.owner)||!Array.isArray(b.units)||!b.units.length||
       b.units.length>500||!record(b.closed))return false
    const ids=new Set()
    for(const u of b.units){
      if(!record(u)||!label(u.place)||!label(u.tenant)||!month(u.start)||
        !(u.end===''||(month(u.end)&&u.end>=u.start))||!valid(u.day,31)||!u.day||
        !['none','fixed','meter','share'].includes(u.mode)||!valid(u.initial)||
        !record(u.records)||!Array.isArray(u.rules)||u.rules[0]?.from!==u.start)return false
      for(const [i,t] of u.rules.entries()){
        if(!record(t)||!month(t.from)||!active(u,t.from)||(i&&t.from<=u.rules[i-1].from)||
          !valid(t.rent)||!t.rent||!valid(t.rate,u.mode==='share'?10000:1e11)||
          (u.mode==='none'?t.rate!==0:!t.rate))return false
      }
      for(const [m,r] of Object.entries(u.records)){
        if(!month(m)||!active(u,m)||!record(r)||!Array.isArray(r.payments)||
           ('reading' in r&&(u.mode!=='meter'||!valid(r.reading)))||
           ('base' in r&&(u.mode!=='share'||!valid(r.base))))return false
        for(const p of r.payments){
          if(!record(p)||!label(p.id)||ids.has(p.id)||!date(p.date)||!valid(p.value)||!p.value)return false
          ids.add(p.id)
        }
        const x=line(u,m)
        if(!Number.isSafeInteger(x.paid)||x.paid>1e12||
           (r.reading!=null&&x.start!=null&&r.reading<x.start))return false
      }
    }
    for(const [m,stamp] of Object.entries(b.closed)){
      if(!month(m)||!date(stamp)||m>stamp.slice(0,7))return false
      const x=summary(b,m)
      if(!x.rows.length||x.missing)return false
    }
    return true
  }
  function validBook(b){try{return validate(b)}catch{return false}}
  return {parse,month,shift,active,line,summary,validBook}
})()
