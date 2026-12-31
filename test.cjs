function runChecks(calc){
  let count=0
  function check(test){if(!test) throw Error('Failed check '+(count+1));count++}
  const row={name:'Water',main:['10','20'],meters:[[1,3],[4,5]],rate:'25,50'}
  const bill=(patch={},side='remainder')=>calc([{...row,...patch}],'100','130','10',side)
  const a=bill(), b=bill({},'inside')
  check(a.items[0].quantity===7000n);check(b.utilities===7650n);check(a.utilities===17850n)
  check(a.credit===3000n && a.due===16850n);check(a.utilities+b.utilities===a.items[0].full)
  check(bill({rate:0}).utilities===0n)
  for(const patch of [{main:[2,1]},{main:[1,2]},{rate:'-1'},{rate:''},{meters:[[2,1]]},{main:['0.0001',9]}]){
    let rejected=false;try{bill(patch)}catch{rejected=true}check(rejected)
  }
  for(let i=0;i<=100;i++){
    const patch={main:[0,'0.100'],meters:[[0,(i/1000).toFixed(3)]],rate:'5.004237'}
    const x=bill(patch),y=bill(patch,'inside');check(x.utilities+y.utilities===50n)
  }
  return count
}
console.log(runChecks(require('./calculator.js')), 'checks passed')
