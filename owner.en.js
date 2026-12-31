'use strict'
const $=q=>document.querySelector(q), core=Portfolio, main=$('main'), dialog=$('dialog')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10)
const money=n=>(n/100).toLocaleString('en-US',{maximumFractionDigits:2})+' ₽'
const num=(n,scale=100)=>n==null?'':String(n/scale)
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
  if(!core.validBook(value))throw Error('Invalid backup. Check its format and amounts.')
  return value
}
async function load(){
  $('#versions').disabled=true
  try{
    const row=await request()
    if(!Number.isSafeInteger(row.rev)||row.rev<0||(!row.rev&&row.body!=null))throw Error('Could not verify the version.')
    const next=row.rev?decode(row.body):null
    book=next; rev=row.rev; pending=null
    if(book&&!book.units.some(u=>core.active(u,period)))period=book.units[0].start
    render()
  }catch(e){
    status('Storage unavailable. '+e.message,true)
    main.innerHTML=btn('retryLoad','Retry')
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
  if(!core.validBook(next))throw Error('Check dates, rates, readings and duplicate transaction IDs.')
  const body=JSON.stringify(next)
  if(new TextEncoder().encode(body).length>1500000)throw Error('Portfolio size limit exceeded.')
  pending=next;busy=true;dialog.close();$('#versions').disabled=true
  status('Saving changes…');main.replaceChildren()
  try{
    const row=await request('',{rev,body})
    if(row.rev!==rev+1)throw Error('Unknown write result.')
    rev=row.rev;book=next;pending=null;render()
  }catch(e){
    status('Save was not confirmed. '+e.message,true)
    main.innerHTML='<section><h2>Draft in this tab</h2><p>Save it to your device before leaving.</p>'+
      btn('draft','Download draft','wide')+btn('text','Show JSON for copying','wide')+btn('resend','Retry save','wide primary')+btn('refresh','Reload from browser','wide')+'</section>'
  }finally{busy=false}
}
function form(title,body,submit,accept='Save'){
  const f=$('form')
  f.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('cancel','Cancel')+'</div>'+body+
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
const rates={none:'Rent only',fixed:'Monthly fee, ₽',meter:'Unit price, ₽',share:'Share of bill, %'}
function setup(){
  form(book?'New lease':'First lease',
    (book?'':field('owner','Owner or organization'))+field('place','Property / unit')+field('tenant','Tenant')+
    field('start','First month',period,'month')+field('end','Last month (optional)','','month',true)+
    field('day','Payment due day','5','number')+field('rent','Monthly rent, ₽','','decimal')+
    '<label>Utilities<select name="mode"><option value="none">None</option><option value="fixed">Fixed amount</option><option value="meter">Metered</option><option value="share">Share of bill</option></select></label><div id="options"></div>',
    async d=>{
      const next=book?structuredClone(book):{version:1,owner:d.owner.trim(),units:[],closed:{}}
      const u={place:d.place.trim(),tenant:d.tenant.trim(),start:d.start,end:d.end,day:Number(d.day),
        mode:d.mode,initial:core.parse(d.initial??'0',3),records:{},
        rules:[{from:d.start,rent:core.parse(d.rent),rate:core.parse(d.rate??'0')}]}
      if(Object.keys(next.closed).some(m=>core.active(u,m)))throw Error('Reopen the affected months first.')
      next.units.push(u)
      if(!core.validBook(next))throw Error('Check names, months, day 1–31, positive rate and share up to 100%.')
      period=u.start;await save(next)
    },'Add lease')
  $('select').onchange=e=>{
    const mode=e.target.value
    $('#options').innerHTML=mode==='none'?'':field('rate',rates[mode],'','decimal')+
      (mode==='meter'?field('initial','Initial reading','','decimal'):'')
  }
}
function render(){
  $('#versions').disabled=false
  status(rev?('Local · version ')+rev:'New portfolio')
  if(!book){
    main.innerHTML='<section><h1>Your first property</h1><p>Enter a lease once. Charges appear in every active month.</p>'+btn('setup','Add lease','primary wide')+btn('copies','Load backup','wide')+'</section>'
    return
  }
  const s=core.summary(book,period),closed=book.closed[period],future=period>today().slice(0,7)
  const metric=(title,x)=>'<div><small>'+title+'</small><b>'+money(x)+'</b></div>'
  main.innerHTML='<div class="row"><h1>'+esc(book.owner)+'</h1>'+btn('setup','+ Lease')+'</div>'+
    '<div class="month">'+btn('prev','‹')+'<input aria-label="Month" type="month" min="1900-01" max="2099-12" value="'+period+'">'+btn('next','›')+'</div>'+
    '<section class="hero"><small>'+(future?'Expected':s.missing?'Balance excluding missing data':'Outstanding')+'</small><strong>'+money(s.pending)+'</strong><div class="grid">'+
    metric('Billed',s.charged)+metric('Applied',s.paid-s.credit)+metric('Payments this period',s.paid)+metric('Credit',s.credit)+'</div></section>'+
    (s.missing?'<p class="warn">Leases missing data: '+s.missing+'. Provisional total.</p>':'')+
    (closed?'<p>Reconciled '+esc(closed)+'</p>':'')+
    insights(book,period,today())+
    s.rows.map(x=>{
      const u=x.unit,i=book.units.indexOf(u)
      const late=!future&&today()>x.due&&x.left>0
      return '<article class="'+(x.left<=0&&!x.issue?'settled':'attention')+'"><small>'+esc(u.place)+'</small><h2>'+esc(u.tenant)+'</h2>'+
        '<div class="row"><b class="amt">'+(x.left<0?'Credit '+money(-x.left):x.left===0?'Paid in full':(late?'Overdue · ':'Balance ')+money(x.left))+'</b><small>Due '+x.due+'</small></div>'+
        (x.issue?'<p class="warn">'+x.issue+'</p>':'')+
        '<div class="row">'+(closed?'':(['share','meter'].includes(u.mode)?btn('reading:'+i,u.mode==='meter'?(x.start==null?'Complete previous month':'Reading'):'Supplier bill'):'')+btn('pay:'+i,'Record payment','primary'))+'</div>'+
        '<details><summary>Charges and payments</summary><p>Rent '+money(x.rent)+' · Utilities '+(x.issue?'check':money(x.extra))+'</p>'+
        (u.records[period]?.payments||[]).map((p,j)=>'<p>'+p.date+' · '+money(p.value)+' · '+esc(p.id)+'</p>'+(closed?'':btn('undo:'+i+':'+j,'Reverse payment'))).join('')+
        (closed?'':btn('rate:'+i,'Rates from this month'))+'</details></article>'
    }).join('')+
    (!s.rows.length?'<p>No active leases this month.</p>':'')+
    (!future&&s.rows.length&&!s.missing?btn('close',closed?'Reopen for corrections':'Reconcile and close month','wide'):'')
  $('.month input').onchange=e=>move(e.target.value)
}
function move(m){if(core.month(m))period=m;render()}
function edit(action,index){
  if(book.closed[period])return
  const next=structuredClone(book),u=next.units[index],x=core.line(u,period)
  const r=u.records[period]??={payments:[]}
  if(action==='rate'){
    const current=u.rules.findLast(t=>t.from<=period)
    form('Rates from '+period,field('rent','Rent, ₽',num(x.rent),'decimal')+
      (u.mode==='none'?'':field('rate',rates[u.mode],num(current.rate),'decimal'))+
      '<p>Applies until the next scheduled rate.</p>',d=>{
        const stop=u.rules.find(t=>t.from>period)?.from
        if(Object.keys(book.closed).some(m=>core.active(u,m)&&m>=period&&(!stop||m<stop)))throw Error('This change affects a closed month.')
        u.rules=u.rules.filter(t=>t.from!==period).concat({from:period,rent:core.parse(d.rent),rate:core.parse(d.rate??'0')}).sort((a,b)=>a.from.localeCompare(b.from))
        return save(next)
      })
  }else if(action==='pay'){
    form(u.tenant,field('value','Payment for '+period+', ₽',x.left>0?num(x.left):'','decimal')+
      field('date','Date received',today(),'date')+field('id','Unique transaction ID'),d=>{
        const value=core.parse(d.value),id=d.id.trim()
        if(!value||d.date>today())throw Error('Use a positive amount and a date no later than today.')
        if(book.units.some(unit=>Object.values(unit.records).some(row=>row.payments.some(p=>p.id===id))))throw Error('This ID has already been recorded.')
        if(value>x.left&&!confirm('This creates a credit. Continue?'))return
        r.payments=[...(book.units[index].records[period]?.payments||[]),{id,date:d.date,value}]
        return save(next)
      })
  }else{
    const meter=u.mode==='meter'
    if(meter&&x.start==null){move(core.shift(period,-1));return}
    const key=meter?'reading':'base'
    form(u.place,(meter?'<p>Opening reading · '+num(x.start,1000)+'</p>':'')+
      field('value',meter?'Closing reading':'Supplier amount, ₽',num(r[key],meter?1000:100),'decimal'),d=>{
        if(meter&&book.closed[core.shift(period,1)])throw Error('Reopen the following month first.')
        r[key]=core.parse(d.value,meter?3:2)
        return save(next)
      })
  }
}
async function copies(){
  const history=await request('/history')
  form('Backups',(book?btn('export','Download JSON','wide')+btn('text','Show JSON for copying','wide'):'')+
    '<label>Validate backup<input type="file" accept=".json" id="file"></label><p>Restoring creates a new version. The previous version stays in history.</p>'+
    history.map(h=>btn('restore:'+h.rev,'Version '+h.rev+' · '+new Date(h.stamp).toLocaleString('en-US'),'wide')).join(''))
  $('#file').onchange=async e=>{
    try{
      const f=e.target.files[0];if(!f)return
      if(f.size>1500000)throw Error('File too large.')
      await restore(decode(await f.text()))
    }catch(err){$('form [role=alert]').textContent=err.message}
  }
}
function restore(value){
  if(confirm('Restore the full portfolio «'+value.owner+'»? Leases: '+value.units.length+'. This also replaces reconciliation marks.'))return save(value)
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
      form('Backup JSON','<p>If the download failed, copy all text and save it as a .json.</p><textarea readonly aria-label="Data JSON" rows="8"></textarea>')
      $('textarea').value=JSON.stringify(pending||book)
      $('textarea').select()
    }
    else if(a==='resend')await save(pending)
    else if(a==='retryLoad'||(a==='refresh'&&confirm('Replace the draft with browser data?')))await load()
    else if(a==='undo'&&!book.closed[period]){
      const next=structuredClone(book),payments=next.units[n].records[period].payments
      const payment=payments[j]
      if(confirm('Reverse payment '+payment.id+' for '+period+' of '+money(payment.value)+'? The previous version stays in history.')){
        payments.splice(Number(j),1)
        await save(next)
      }
    }else if(a==='close'){
      const next=structuredClone(book),closed=next.closed[period],s=core.summary(book,period)
      if(!confirm(closed?'Allow corrections?':'Balance '+money(s.pending)+'. Credit '+money(s.credit)+'. Close month without writing off the balance?'))return
      if(closed)delete next.closed[period];else next.closed[period]=today()
      await save(next)
    }else if(n!=null)edit(a,Number(n))
  }catch(err){status(err.message,true)}
})
addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=true}})
load()
