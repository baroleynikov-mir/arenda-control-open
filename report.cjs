const {audit,example}=require('./month.cjs')
const data=example()
data.app.push({...data.app[0]})
data.rows[0].balance=10200
data.rows.push({period:data.month,key:'B/01',rent:0,meters:[{start:0,end:null,rate:100}]})
const issues=audit(data)
require('node:assert/strict').deepEqual(issues.map(x=>x.code),['duplicate_app','balance','reading'])
const names={duplicate_app:'Повтор записи в приложении',balance:'Неверный остаток',reading:'Нет показания'}
const lines=['### Проверить месяц · ДЕМО · '+data.month,'','Найдено 3 из 3 специально внесённых ошибок. Рабочие данные не подключены.','']
for(const x of issues) lines.push('- '+x.key+' — '+names[x.code]+(x.code==='balance'?' (ожидалось '+x.expected/100+' ₽, указано '+x.actual/100+' ₽)':''))
console.log(process.env.WM_JOB_ID ? JSON.stringify({demo:true,month:data.month,issues,report:lines.join('\n')}) : lines.join('\n'))
