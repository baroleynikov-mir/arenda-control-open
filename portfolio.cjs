const assert=require('node:assert/strict')
const fs=require('node:fs')
const core=require('node:vm').runInNewContext(fs.readFileSync('portfolio.js','utf8')+'\nPortfolio')
const u={place:'Shop',tenant:'Example',day:31,start:'2028-01',end:'',mode:'meter',initial:1000,
  rules:[{from:'2028-01',rent:500,rate:125},{from:'2028-02',rent:600,rate:150}],
  records:{'2028-01':{reading:1500,payments:[{id:'one',date:'2028-01-03',value:700}]},
    '2028-02':{reading:2500,payments:[]}}}
const b={version:1,owner:'Example',closed:{},units:[u]}
assert(core.validBook(b))
assert.equal(core.line(u,'2028-01').total,563)
assert.equal(core.line(u,'2028-02').total,750)
assert.equal(core.line(u,'2028-02').due,'2028-02-29')
assert.equal(core.line(u,'2028-03').start,2500)
assert(core.line(u,'2028-03').issue)
assert.equal(core.parse('10,025',3),10025)
assert.throws(()=>core.parse('1.111'))
assert.throws(()=>core.parse('-2'))
b.units.push({...u,mode:'share',rules:[{from:u.start,rent:200,rate:3333}],records:{'2028-01':{base:10000,payments:[]}}})
const s=core.summary(b,'2028-01')
assert.equal(s.credit,137)
assert.equal(s.pending,3533)
assert(core.validBook(b))
b.units[1].records['2028-01'].payments.push({...u.records['2028-01'].payments[0]})
assert(!core.validBook(b))
b.units.pop()
u.records={}
u.mode='fixed'
assert.equal(core.line(u,u.start).total,625)
u.mode='none'
u.rules.forEach(t=>t.rate=0)
assert.equal(core.line(u,u.start).total,500)
u.end='2028-02'
assert.equal(core.summary(b,'2028-03').rows.length,0)
console.log('PASS portfolio modes, dated rates, leap year, rounding, credit separation and duplicate ID')
