// Generate a self-contained Bash script for a Windmill worker with Node.js 24.
const fs=require('node:fs')
const read=name=>fs.readFileSync(__dirname+'/'+name+'.cjs','utf8')
console.log(`set -eu
node <<'END_NODE'
`+read('month').split('module.exports=')[0]+read('report').split('\n').slice(1).join('\n')+'\nEND_NODE')
