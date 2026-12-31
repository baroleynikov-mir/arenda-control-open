function insights(data,month,now){
  const txt=(ru,en)=>document.documentElement.lang==='ru'?ru:en
  const series=[]
  for(let i=5;i>=0;i--){
    const m=Portfolio.shift(month,-i)
    if(Portfolio.month(m))series.push({m,...Portfolio.summary(data,m)})
  }
  const s=series.at(-1), max=Math.max(1,...series.map(v=>v.charged))
  const due=s.rows.filter(x=>x.left>0&&x.due<now)
  const late=due.reduce((sum,x)=>sum+x.left,0)
  const applied=s.paid-s.credit
  const ratio=s.charged?Math.round(applied/s.charged*100)+'%':'—'
  const extra=s.rows.reduce((sum,x)=>sum+x.extra,0)
  const action=s.missing?txt('Проверьте исходные данные','Check incomplete records'):late?txt('Проверьте просрочку','Review overdue balances'):txt('Нет просроченных платежей','No overdue balances')
  return `<section class="insights">
    <div class="row"><h2>${txt('Собрано','Collected')} · ${ratio}${s.missing?' *':''}</h2><small>${month}</small></div>
    <p>${txt('Аренда','Rent')} ${money(s.charged-extra)} · ${txt('ЖКУ','Utilities')} ${money(extra)}</p>
    <div class="trend">${series.map(v=>`<button type="button" data-period="${v.m}" aria-pressed="${v.m===month}" aria-label="${v.m} · ${money(v.paid-v.credit)} / ${money(v.charged)}${v.missing?' *':''}">
      <i style="height:${Math.max(3,68*v.charged/max)}%"><b style="height:${v.charged?100*(v.paid-v.credit)/v.charged:0}%"></b></i>${v.m.slice(5)}${v.missing?'*':''}</button>`).join('')}</div>
    <small>${txt('Зачтено / начислено · нажмите на месяц','Applied / billed · select a month')}${series.some(v=>v.missing)?txt(' · * неполные данные',' · * incomplete'):''}</small>
    <div class="notice"><b>${action}</b><br>${txt('Просрочено за период','Overdue this period')} · ${money(late)} · ${due.length}</div>
    ${s.rows.length?`<button type="button" class="wide" id="focusRows" aria-pressed="false">${txt('Только остатки и пропуски','Outstanding or incomplete only')} (${s.rows.filter(x=>x.left>0||x.issue).length})</button>`:''}
  </section>`
}
document.addEventListener('click',event=>{
  const target=event.target.closest('button')
  if(target?.dataset.period){
    move(target.dataset.period)
    document.querySelector('.trend [aria-pressed=true]')?.focus({preventScroll:true})
  }
  if(target?.id==='focusRows'){
    const active=target.getAttribute('aria-pressed')!=='true'
    target.setAttribute('aria-pressed',String(active))
    document.querySelectorAll('article.settled').forEach(row=>row.hidden=active)
  }
})
