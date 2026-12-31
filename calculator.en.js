function rentStatement(rows,rent,paidRent,paidUtilities,side){
  // Thousandths of a unit and kopecks, with exact decimal input.
  function read(value,digits){
    const s=String(value).trim().replace(',','.')
    if(!/^\d{1,12}(\.\d+)?$/.test(s)) throw Error('Enter a nonnegative value with up to 12 integer digits')
    const [whole,fraction='']=s.split('.')
    if(fraction.length>digits) throw Error('Maximum decimal places — '+digits)
    return BigInt(whole+fraction.padEnd(digits,'0'))
  }
  if(!['inside','remainder'].includes(side)) throw Error('Choose a consumption share')
  const items=rows.map(({name,main,meters,rate})=>{
    function delta([start,end]){
      const diff=read(end,3)-read(start,3)
      if(diff<0n) throw Error(name+' — reading decreased. Check dates or meter replacement')
      return diff
    }
    const total=delta(main), inside=meters.reduce((sum,pair)=>sum+delta(pair),0n)
    if(inside>total) throw Error(name+' — submeter usage exceeds main meter usage')
    const price=read(rate,6), cost=q=>(q*price+5000000n)/10000000n
    const full=cost(total), first=cost(inside)
    return {name,total,inside,full,quantity:side==='inside'?inside:total-inside,amount:side==='inside'?first:full-first}
  })
  const fixed=read(rent,2), utilities=items.reduce((sum,x)=>sum+x.amount,0n)
  const fixedDue=fixed-read(paidRent,2), utilityDue=utilities-read(paidUtilities,2)
  const positive=x=>x>0n?x:0n
  return {items,fixed,utilities,fixedDue,utilityDue,due:positive(fixedDue)+positive(utilityDue),credit:positive(-fixedDue)+positive(-utilityDue)}
}
if(typeof module!=="undefined") module.exports=rentStatement
