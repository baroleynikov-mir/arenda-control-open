const fc=require('fast-check')
const assert=require('node:assert/strict')
const {audit,example}=require('./month.cjs')
const count=Number(process.env.CASES||3000)
if (!Number.isSafeInteger(count)||count<=0) throw Error('Invalid run count')
const positive=fc.integer({min:1,max:100000})
fc.assert(fc.property(positive,positive,positive,fc.array(positive,{minLength:2,maxLength:8}),fc.boolean(),fc.boolean(),
  (rent,usage,rate,parts,prior,refund)=>{
    const d=example(), r=d.rows[0]
    const charge=rent+Math.round(usage*rate/1000)
    const payments=parts.map((n,i)=>({key:r.key,id:'id'+i,amount:i===1&&refund?-Math.min(parts[0],n):n}))
    Object.assign(r,{period:prior?'2026-12':d.month,rent,charge,balance:charge-payments.reduce((s,t)=>s+t.amount,0),
      meters:[{start:0,end:usage,reported:usage,rate}]})
    d.bank=payments
    d.app=structuredClone(payments).reverse()
    d.book=structuredClone(payments)
    assert.deepEqual(audit(d),[])
    const bad=(code,change)=>{
      const copy=structuredClone(d)
      change(copy)
      assert.deepEqual(audit(copy).map(x=>x.code),[code])
    }
    bad('balance',x=>x.rows[0].balance++)
    bad('missing_app',x=>x.app.pop())
    bad('duplicate_bank',x=>x.bank.push(x.bank[0]))
    bad('mismatch_book',x=>x.book[0].amount++)
    bad('reading',x=>x.rows[0].meters[0].end=null)
  }),{numRuns:count,...(process.env.FC_SEED?{seed:Number(process.env.FC_SEED)}:{})})
console.log('PASS fast-check:',count,'generated ledgers, five independent faults each')
