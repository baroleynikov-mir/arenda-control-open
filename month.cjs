'use strict'
// All amounts are signed integer kopecks, meter readings are thousandths of a unit.
const monthOK = x => typeof x === 'string' && /^\d{4}-(0[1-9]|1[012])$/.test(x)
const integer = Number.isSafeInteger
const natural = x => integer(x) && x >= 0
function audit({month, rows, bank, book, app}) {
  if (!monthOK(month) || ![rows,bank,book,app].every(Array.isArray)) throw Error('Неполный набор источников')
  const issues = []
  const flag = (code,key,expected,actual) => issues.push({code,key,expected,actual})
  const bills = new Map(), transfers = new Map(), totals = new Map()
  const id = s => typeof s === 'string' && s.trim().length > 0
  for (const r of rows) {
    if (!id(r.key) || bills.has(r.key) || !monthOK(r.period)) throw Error('Неверный или повторный ключ начисления')
    bills.set(r.key,r)
  }
  for (const [source,list] of [['bank',bank],['book',book],['app',app]]) {
    const seen = new Set()
    for (const t of list) {
      if (!id(t.id) || !id(t.key) || !integer(t.amount) || !t.amount) throw Error('Неверная операция')
      if (seen.has(t.id)) { flag('duplicate_'+source,t.id); continue }
      seen.add(t.id)
      if (!bills.has(t.key)) flag('unallocated_'+source,t.id)
      if (source==='bank') {
        transfers.set(t.id,t)
        const sum = (totals.get(t.key)??0)+t.amount
        if (!integer(sum)) throw Error('Переполнение суммы')
        totals.set(t.key,sum)
      } else {
        const ref = transfers.get(t.id)
        if (!ref) flag('unconfirmed_'+source,t.id)
        else if (ref.key!==t.key || ref.amount!==t.amount) flag('mismatch_'+source,t.id,ref,t)
      }
    }
    if (source!=='bank') for (const key of transfers.keys()) if (!seen.has(key)) flag('missing_'+source,key)
  }
  if (!rows.length) flag('empty',month)
  for (const r of rows) {
    const {key,period,rent,meters}=r
    if (period>month) continue
    if (!natural(rent) || !Array.isArray(meters)) {flag('incomplete',key);continue}
    let charge=BigInt(rent), valid=true
    for (const [i,m] of meters.entries()) {
      const meter=key+'/'+i
      if (!natural(m.start)||!natural(m.end)) {flag('reading',meter);valid=false;continue}
      if (m.end<m.start || m.replaced) {flag('replacement_review',meter);valid=false;continue}
      if (!natural(m.rate)||!m.rate) {flag('tariff',meter);valid=false;continue}
      const usage=m.end-m.start
      if (usage!==m.reported) flag('usage',meter,usage,m.reported)
      charge+=(BigInt(usage)*BigInt(m.rate)+500n)/1000n
    }
    if (!valid) continue
    const due=Number(charge-BigInt(totals.get(key)??0))
    if (!integer(due)||!integer(Number(charge))) throw Error('Переполнение начисления')
    if (r.charge!==Number(charge)) flag('charge',key,Number(charge),r.charge)
    if (r.balance!==due) flag('balance',key,due,r.balance)
  }
  return issues
}
function example(){
  const payment={id:'TX-17',key:'A/01',amount:10200}
  return {month:'2027-01',rows:[{key:'A/01',period:'2027-01',rent:10000,meters:[
    {start:1000,end:3000,rate:100,reported:2000}],charge:10200,balance:0}],
    bank:[{...payment}],book:[{...payment}],app:[{...payment}]}
}
module.exports={audit,example}
