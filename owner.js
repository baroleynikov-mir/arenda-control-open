'use strict'
const $=q=>document.querySelector(q), core=Portfolio, main=$('main'), dialog=$('dialog')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const money=n=>(n/100).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
const num=(n,scale=100)=>n==null?'':String(n/scale).replace('.',',')
let book=null,rev=0,period=today().slice(0,7),pending=null,busy=false

const btn=(action,title,cls='')=>`<button type="button" class="${cls}" data-action="${action}">${title}</button>`
const field=(key,title,value='',type='text',optional=false)=>`<label>${title}<input name="${key}" value="${esc(value)}" ${type==='decimal'?'inputmode="decimal"':'type="'+type+'"'} maxlength="100" ${optional?'':'required'}></label>`
function status(text,error=false){
  const node=$('#status')
  node.className=error?'error':''
  node.textContent=text
}
const request=(path='',payload)=>localPortfolio(path,payload)
function decode(body){
  const value=JSON.parse(body)
  if(!core.validBook(value))throw Error('Копия не подходит. Проверьте формат и суммы.')
  return value
}
async function load(){
  $('#versions').disabled=true
  try{
    const row=await request()
    if(!Number.isSafeInteger(row.rev)||row.rev<0||(!row.rev&&row.body!=null))throw Error('Не удалось проверить версию.')
    const next=row.rev?decode(row.body):null
    book=next; rev=row.rev; pending=null
    if(book&&!book.units.some(u=>core.active(u,period)))period=book.units[0].start
    render()
  }catch(e){
    status('База недоступна. '+e.message,true)
    main.innerHTML=btn('retryLoad','Повторить загрузку')
  }
}
function download(value){
  const link=document.createElement('a')
  link.download='portfolio-'+today()+'-v'+rev+(pending?'-draft':'')+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
async function save(next){
  if(busy)return
  if(!core.validBook(next))throw Error('Проверьте даты, ставки, показания и повторяющиеся номера платежей.')
  const body=JSON.stringify(next)
  if(new TextEncoder().encode(body).length>1500000)throw Error('Превышен размер портфеля.')
  pending=next;busy=true;dialog.close();$('#versions').disabled=true
  status('Сохраняем изменения…');main.replaceChildren()
  try{
    const row=await request('',{rev,body})
    if(row.rev!==rev+1)throw Error('Неизвестный результат записи.')
    rev=row.rev;book=next;pending=null;render()
  }catch(e){
    status('Сохранение не подтверждено. '+e.message,true)
    main.innerHTML='<section><h2>Черновик в этой вкладке</h2><p>Перед выходом сохраните его на устройстве.</p>'+
      btn('draft','Скачать черновик','wide')+btn('text','Показать JSON для копирования','wide')+btn('resend','Повторить отправку','wide primary')+btn('refresh','Загрузить из браузера','wide')+'</section>'
  }finally{busy=false}
}
function form(title,body,submit,accept='Сохранить'){
  const f=$('form')
  f.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('cancel','Отмена')+'</div>'+body+
    '<div role="alert"></div>'+(submit?'<button class="primary wide">'+accept+'</button>':'')
  f.onsubmit=async e=>{
    e.preventDefault()
    if(!submit)return
    try{await submit(Object.fromEntries(new FormData(f)))}
    catch(err){f.querySelector('[role=alert]').textContent=err.message}
  }
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
const rates={none:'Только аренда',fixed:'Доплата в месяц, ₽',meter:'Тариф за единицу, ₽',share:'Доля от счёта, %'}
function setup(){
  form(book?'Новый договор':'Первый договор',
    (book?'':field('owner','Собственник или организация'))+field('place','Объект / помещение')+field('tenant','Арендатор')+
    field('start','Первый месяц',period,'month')+field('end','Последний месяц (необязательно)','','month',true)+
    field('day','Срок оплаты · день месяца','5','number')+field('rent','Аренда в месяц, ₽','','decimal')+
    '<label>Коммунальные услуги<select name="mode"><option value="none">Не начислять</option><option value="fixed">Фиксированная сумма</option><option value="meter">По счётчику</option><option value="share">Доля от счёта</option></select></label><div id="options"></div>',
    async d=>{
      const next=book?structuredClone(book):{version:1,owner:d.owner.trim(),units:[],closed:{}}
      const u={place:d.place.trim(),tenant:d.tenant.trim(),start:d.start,end:d.end,day:Number(d.day),
        mode:d.mode,initial:core.parse(d.initial??'0',3),records:{},
        rules:[{from:d.start,rent:core.parse(d.rent),rate:core.parse(d.rate??'0')}]}
      if(Object.keys(next.closed).some(m=>core.active(u,m)))throw Error('Сначала откройте затронутые месяцы.')
      next.units.push(u)
      if(!core.validBook(next))throw Error('Нужны названия, верные месяцы, день 1–31, положительная ставка и доля до 100%.')
      period=u.start;await save(next)
    },'Добавить договор')
  $('select').onchange=e=>{
    const mode=e.target.value
    $('#options').innerHTML=mode==='none'?'':field('rate',rates[mode],'','decimal')+
      (mode==='meter'?field('initial','Начальное показание','','decimal'):'')
  }
}
function render(){
  $('#versions').disabled=false
  status(rev?('Локально · версия ')+rev:'Новый портфель')
  if(!book){
    main.innerHTML='<section><h1>Ваш первый объект</h1><p>Добавьте договор один раз. Начисления появятся во всех месяцах его действия.</p>'+btn('setup','Добавить договор','primary wide')+btn('copies','Загрузить копию','wide')+'</section>'
    return
  }
  const s=core.summary(book,period),closed=book.closed[period],future=period>today().slice(0,7)
  const metric=(title,x)=>'<div><small>'+title+'</small><b>'+money(x)+'</b></div>'
  main.innerHTML='<div class="row"><h1>'+esc(book.owner)+'</h1>'+btn('setup','+ Договор')+'</div>'+
    '<div class="month">'+btn('prev','‹')+'<input aria-label="Месяц" type="month" min="1900-01" max="2099-12" value="'+period+'">'+btn('next','›')+'</div>'+
    '<section class="hero"><small>'+(future?'План к получению':s.missing?'Остаток без недостающих данных':'К получению')+'</small><strong>'+money(s.pending)+'</strong><div class="grid">'+
    metric('Начислено',s.charged)+metric('Зачтено',s.paid-s.credit)+metric('Оплаты за период',s.paid)+metric('Переплата',s.credit)+'</div></section>'+
    (s.missing?'<p class="warn">Не хватает данных по договорам: '+s.missing+'. Итог предварительный.</p>':'')+
    (closed?'<p>Сверено '+esc(closed)+'</p>':'')+
    insights(book,period,today())+
    s.rows.map(x=>{
      const u=x.unit,i=book.units.indexOf(u)
      const late=!future&&today()>x.due&&x.left>0
      return '<article class="'+(x.left<=0&&!x.issue?'settled':'attention')+'"><small>'+esc(u.place)+'</small><h2>'+esc(u.tenant)+'</h2>'+
        '<div class="row"><b class="amt">'+(x.left<0?'Переплата '+money(-x.left):x.left===0?'Зачтено полностью':(late?'Срок прошёл · ':'Остаток ')+money(x.left))+'</b><small>До '+x.due+'</small></div>'+
        (x.issue?'<p class="warn">'+x.issue+'</p>':'')+
        '<div class="row">'+(closed?'':(['share','meter'].includes(u.mode)?btn('reading:'+i,u.mode==='meter'?(x.start==null?'Заполнить прошлый месяц':'Показание'):'Счёт поставщика'):'')+btn('pay:'+i,'Внести оплату','primary'))+'</div>'+
        '<details><summary>Расчёт и платежи</summary><p>Аренда '+money(x.rent)+' · ЖКУ '+(x.issue?'уточнить':money(x.extra))+'</p>'+
        (u.records[period]?.payments||[]).map((p,j)=>'<p>'+p.date+' · '+money(p.value)+' · '+esc(p.id)+'</p>'+(closed?'':btn('undo:'+i+':'+j,'Отменить платёж'))).join('')+
        (closed?'':btn('rate:'+i,'Ставки с этого месяца'))+'</details></article>'
    }).join('')+
    (!s.rows.length?'<p>В этом месяце нет активных договоров.</p>':'')+
    (!future&&s.rows.length&&!s.missing?btn('close',closed?'Открыть для исправления':'Сверить и закрыть месяц','wide'):'')
  $('.month input').onchange=e=>move(e.target.value)
}
function move(m){if(core.month(m))period=m;render()}
function edit(action,index){
  if(book.closed[period])return
  const next=structuredClone(book),u=next.units[index],x=core.line(u,period)
  const r=u.records[period]??={payments:[]}
  if(action==='rate'){
    const current=u.rules.findLast(t=>t.from<=period)
    form('Ставки с '+period,field('rent','Аренда, ₽',num(x.rent),'decimal')+
      (u.mode==='none'?'':field('rate',rates[u.mode],num(current.rate),'decimal'))+
      '<p>Изменит расчёты до следующей установленной ставки.</p>',d=>{
        const stop=u.rules.find(t=>t.from>period)?.from
        if(Object.keys(book.closed).some(m=>core.active(u,m)&&m>=period&&(!stop||m<stop)))throw Error('Изменение затронет закрытый месяц.')
        u.rules=u.rules.filter(t=>t.from!==period).concat({from:period,rent:core.parse(d.rent),rate:core.parse(d.rate??'0')}).sort((a,b)=>a.from.localeCompare(b.from))
        return save(next)
      })
  }else if(action==='pay'){
    form(u.tenant,field('value','Оплата за '+period+', ₽',x.left>0?num(x.left):'','decimal')+
      field('date','Дата поступления',today(),'date')+field('id','Уникальный номер операции'),d=>{
        const value=core.parse(d.value),id=d.id.trim()
        if(!value||d.date>today())throw Error('Нужны положительная сумма и дата не позднее сегодняшней.')
        if(book.units.some(unit=>Object.values(unit.records).some(row=>row.payments.some(p=>p.id===id))))throw Error('Этот номер уже учтён.')
        if(value>x.left&&!confirm('Появится переплата. Продолжить?'))return
        r.payments=[...(book.units[index].records[period]?.payments||[]),{id,date:d.date,value}]
        return save(next)
      })
  }else{
    const meter=u.mode==='meter'
    if(meter&&x.start==null){move(core.shift(period,-1));return}
    const key=meter?'reading':'base'
    form(u.place,(meter?'<p>Начало периода · '+num(x.start,1000)+'</p>':'')+
      field('value',meter?'Конечное показание':'Сумма поставщика, ₽',num(r[key],meter?1000:100),'decimal'),d=>{
        if(meter&&book.closed[core.shift(period,1)])throw Error('Сначала откройте следующий месяц.')
        r[key]=core.parse(d.value,meter?3:2)
        return save(next)
      })
  }
}
async function copies(){
  const history=await request('/history')
  form('Резервные копии',(book?btn('export','Скачать JSON','wide')+btn('text','Показать JSON для копирования','wide'):'')+
    '<label>Проверить копию<input type="file" accept=".json" id="file"></label><p>Восстановление создаёт новую версию. Предыдущая остаётся в истории.</p>'+
    history.map(h=>btn('restore:'+h.rev,'Версия '+h.rev+' · '+new Date(h.stamp).toLocaleString('ru-RU'),'wide')).join(''))
  $('#file').onchange=async e=>{
    try{
      const f=e.target.files[0];if(!f)return
      if(f.size>1500000)throw Error('Файл слишком большой.')
      await restore(decode(await f.text()))
    }catch(err){$('form [role=alert]').textContent=err.message}
  }
}
function restore(value){
  if(confirm('Восстановить весь портфель «'+value.owner+'»? Договоров: '+value.units.length+'. Это заменит также отметки сверки.'))return save(value)
}
$('#versions').onclick=()=>copies().catch(e=>status(e.message,true))
document.addEventListener('click',async e=>{
  const code=e.target.closest('[data-action]')?.dataset.action
  if(!code||busy)return
  const [a,n,j]=code.split(':')
  try{
    if(a==='cancel')dialog.close()
    else if(a==='setup')setup()
    else if(a==='prev'||a==='next')move(core.shift(period,a==='next'?1:-1))
    else if(a==='copies')await copies()
    else if(a==='restore')await restore(decode((await request('?rev='+n)).body))
    else if(a==='draft'||a==='export')download(pending||book)
    else if(a==='text'){
      form('Копия JSON','<p>Если браузер не скачал файл, скопируйте весь текст и сохраните его в файл .json.</p><textarea readonly aria-label="Данные JSON" rows="8"></textarea>')
      $('textarea').value=JSON.stringify(pending||book)
      $('textarea').select()
    }
    else if(a==='resend')await save(pending)
    else if(a==='retryLoad'||(a==='refresh'&&confirm('Заменить черновик данными браузера?')))await load()
    else if(a==='undo'&&!book.closed[period]){
      const next=structuredClone(book),payments=next.units[n].records[period].payments
      const payment=payments[j]
      if(confirm('Отменить платёж '+payment.id+' за '+period+' на '+money(payment.value)+'? Предыдущая версия останется в истории.')){
        payments.splice(Number(j),1)
        await save(next)
      }
    }else if(a==='close'){
      const next=structuredClone(book),closed=next.closed[period],s=core.summary(book,period)
      if(!confirm(closed?'Разрешить исправления?':'Остаток '+money(s.pending)+'. Переплата '+money(s.credit)+'. Закрыть месяц без списания долга?'))return
      if(closed)delete next.closed[period];else next.closed[period]=today()
      await save(next)
    }else if(n!=null)edit(a,Number(n))
  }catch(err){status(err.message,true)}
})
addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=true}})
load()
