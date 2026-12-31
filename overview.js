'use strict'
const query=new URLSearchParams(location.search)
const en=query.has('lang')?query.get('lang')==='en':!navigator.language.startsWith('ru')
const t=(ru,eng)=>en?eng:ru
document.documentElement.lang=t('ru','en')
const rub=n=>n.toLocaleString(t('ru-RU','en-US'))+' ₽'
const repo='https://github.com/baroleynikov-mir/arenda-control-open'
const root=document.querySelector('#root'), popup=document.querySelector('dialog')
let selected=/^[0-5]$/.test(query.get('m'))?Number(query.get('m')):5
const months=t('Янв Фев Мар Апр Май Июн','Jan Feb Mar Apr May Jun').split(' ')
const names=t(['Студия','Мастерская','Кофейня','Офис'],['Studio','Workshop','Coffee shop','Office'])
const tenants=t(['Лён','Глина','Зёрна','Перо'],['Flax','Clay','Beans','Quill'])
const samples=[
  [38,22,32,12],[40,24,34,19],[38,27,35,15],
  [42,26,38,24],[44,28,40,25],[46,30,42,29]
].map((r,i)=>{
  const left=[[0,4,0,9],[0,0,1,7],[0,0,0,0],[0,8,0,4],[0,0,0,9],[0,6,0,12]][i]
  const units=r.map((v,j)=>({key:'A0'+(j+1),rent:v*1000,paid:(v-left[j])*1000}))
  const sum=k=>units.reduce((s,u)=>s+u[k],0)
  return {units,total:sum('rent'),paid:sum('paid'),period:'2026-0'+(i+1)}
})
function draw(){
  const s=samples[selected], pct=Math.round(100*s.paid/s.total)
  document.querySelector('#links').innerHTML=
    '<a href="'+t('calc','calc.en')+'.html">'+t('Калькулятор','Calculator')+'</a>'+
    '<a class="primary" href="'+t('owner','owner.en')+'.html">'+t('Свой портфель','My portfolio')+'</a>'+
    '<a href="?lang='+t('en','ru')+'&m='+selected+'">'+t('EN','RU')+'</a>'
  root.innerHTML=`
    <div class="intro"><h1>${t('Обзор аренды','Rental overview')}</h1>
      <p>${t('Демо · 4 помещения · вымышленные данные','Demo · 4 units · fictional data')}</p></div>
    <div class="summarystrip">
      <div><small>${t('Начислено','Billed')}</small><b>${rub(s.total)}</b></div>
      <div><small>${t('Получено','Collected')}</small><b>${rub(s.paid)}</b></div>
      <div><small>${t('Остаток','Due')}</small><b>${rub(s.total-s.paid)}</b></div>
    </div><div class="cards">
    <section class="chart">
      <small>${t('Получено','Collected')} · ${months[selected]} 2026</small>
      <strong aria-live="polite">${rub(s.paid)}</strong>
      <div class="legend"><span>${t('Оплачено','Collected')}</span><span>${t('Остаток','Outstanding')}</span></div>
      <div class="bars">${samples.map((v,i)=>`<button data-index="${i}" aria-pressed="${selected===i}" aria-label="${months[i]} · ${rub(v.paid)} / ${rub(v.total)}">
        <i style="height:${v.total/2000}%"><b style="height:${100*v.paid/v.total}%"></b></i><span>${months[i]}</span></button>`).join('')}</div>
    </section>
    <section class="check"><h2>${t('Собрано за месяц','Monthly collection')}</h2>
      <div class="row balance"><div class="ring" style="--pct:${pct}%"><b>${pct}%</b></div>
      <div><small>${t('Начислено','Billed')}</small><strong>${rub(s.total)}</strong>
      <small>${t('К получению','Outstanding')}</small><strong>${rub(s.total-s.paid)}</strong></div></div>
      <button id="review" class="primary full">${t('Проверить месяц','Check month')} →</button>
      <p>${t('Сверка платежей и показаний','Compare payments and readings')}</p>
    </section></div>
    <section class="units"><div class="row"><h2>${t('Помещения','Units')} · ${months[selected]}</h2><button id="unpaid" aria-pressed="false">${t('Не оплачено','Unpaid')} · ${s.units.filter(u=>u.rent>u.paid).length}</button></div>
    ${s.units.map((u,j)=>`<details class="${u.rent===u.paid?'settled':'attention'}"><summary>
      <span class="unit"><i class="photo pic${j}" aria-hidden="true"></i><span>${names[j]}<small>${u.key} · ${tenants[j]}</small></span></span>
      <span class="amount">${rub(u.paid)}<small class="${u.paid<u.rent?'due':''}">${u.paid<u.rent?t('Осталось ','Due ')+rub(u.rent-u.paid):t('Оплачено','Paid in full')}</small></span>
      </summary><p>${tenants[j]} · ${t('Начислено','Billed')} ${rub(u.rent)} · ${t('Платёж','Payment')} TX-${selected+1}-${j+1} · ${rub(u.paid)}</p></details>`).join('')}</section>
    <footer><span>${t('Демо не читает ваш портфель','Demo does not read your portfolio')}</span>
    <div class="actions"><a href="${repo}">GitHub</a><a href="${repo}/issues/1">${t('Оставить отзыв','Give feedback')}</a></div></footer>`
}
function check(clean=false){
  const {units,period}=samples[selected]
  const bank=units.map((u,j)=>({key:u.key,id:'TX-'+(selected+1)+'-'+(j+1),amount:u.paid*100}))
  const rows=units.map(u=>({key:u.key,period,rent:u.rent*100,charge:u.rent*100,balance:(u.rent-u.paid)*100,meters:[]}))
  const app=bank.slice()
  // Zero consumption in the corrected example. Only the demo copies change.
  rows[2].meters.push({start:4000,end:clean?4000:null,reported:0,rate:300})
  if(!clean){app.push(bank[0]);rows[0].balance=rows[0].rent}
  const issues=audit({month:period,bank,book:bank.slice(),app,rows})
  const labels={
    duplicate_app:t('Повтор платежа в приложении','Duplicate payment in app'),
    balance:t('Оплата есть, долг не снят','Paid, but balance still open'),
    reading:t('Нет конечного показания','Missing closing reading')
  }
  popup.innerHTML=`<div class="row"><h2 id="heading">${t('Сверка','Review')} · ${period}</h2><button aria-label="${t('Закрыть','Close')}" id="dismiss">×</button></div>
    <p>${t('Банк, таблица и приложение смоделированы. В демо намеренно внесены три ошибки.','Simulated bank, ledger and app. Three errors were deliberately introduced.')}</p>
    <div role="status">${issues.map(x=>`<article><b>${labels[x.code]}</b><small>${x.key}${x.code==='balance'?' · '+rub(x.actual/100)+' → '+rub(x.expected/100):''}</small></article>`).join('')||
      t('Расхождений нет. Убрали повтор, зачли оплату и внесли показание 4.','No discrepancies. Duplicate removed, payment credited and reading 4 entered.')}</div>
    <button class="full primary" id="again">${clean?t('Вернуть ошибки','Reset example'):t('Исправить пример и сверить','Fix example and recheck')}</button>`
  popup.querySelector('#dismiss').onclick=()=>popup.close()
  popup.querySelector('#again').onclick=()=>check(!clean)
  if(!popup.open)popup.showModal()
  else popup.querySelector('#again').focus()
}
root.onclick=e=>{
  const btn=e.target.closest('button')
  if(!btn||btn.closest('dialog'))return
  if(btn.id==='unpaid'){
    const active=btn.getAttribute('aria-pressed')!=='true'
    btn.setAttribute('aria-pressed',String(active))
    root.querySelectorAll('.settled').forEach(el=>el.hidden=active)
    return
  }
  if(btn.id==='review')return check()
  selected=Number(btn.dataset.index);draw()
  root.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
draw()
