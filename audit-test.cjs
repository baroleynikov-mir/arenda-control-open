const assert=require('node:assert/strict')
const {audit,example}=require('./month.cjs')
const checks=[
  [d=>d.app.push({...d.app[0]}),'duplicate_app'],
  [d=>d.rows[0].meters[0].end=null,'reading'],
  [d=>d.rows[0].balance=10200,'balance'],
  [d=>d.rows[0].meters[0].reported=0,'usage'],
  [d=>d.rows[0].meters[0].replaced=true,'replacement_review'],
  [d=>d.rows[0].charge++,'charge'],
  [d=>d.app.pop(),'missing_app'],
  [d=>d.book[0].amount--,'mismatch_book'],
  [d=>d.rows[0].meters[0].rate=0,'tariff'],
  [d=>d.bank.push({...d.bank[0]}),'duplicate_bank']
]
for (let i=0;i<1000;i++){
  const d=example(),r=d.rows[0],m=r.meters[0]
  r.period=i%2?'2026-12':'2027-01'
  r.rent+=i*7
  m.end+=i*13
  m.reported+=i*13
  m.rate+=i
  r.charge=r.rent+Math.round(m.reported*m.rate/1000)
  const amount=[r.charge,r.charge-99,r.charge+99][i%3]
  r.balance=r.charge-amount
  for (const a of [d.bank,d.book,d.app]) {
    a[0].amount=amount-200
    a.push({key:r.key,id:'part',amount:300},{key:r.key,id:'refund',amount:-100})
  }
  assert.deepEqual(audit(d),[])
  const [change,code]=checks[i%checks.length]
  change(d)
  assert.deepEqual(audit(d).map(x=>x.code),[code])
}
const future=example()
future.rows[0].period='2027-02'
future.rows[0].balance=999
assert.deepEqual(audit(future),[])
assert.throws(()=>audit({...example(),bank:null}))
console.log('PASS 1000 clean and 1000 altered cases')
