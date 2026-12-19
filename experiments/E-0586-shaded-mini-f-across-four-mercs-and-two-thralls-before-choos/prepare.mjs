import fs from 'node:fs'
import assert from 'node:assert/strict'
const source=n=>'../'+fs.readdirSync('..').find(s=>s.startsWith('E-'+n+'-'))
const old=JSON.parse(fs.readFileSync(source('0570')+'/prompts.json'))
const F=fs.readFileSync(source('0584')+'/prompt.txt','utf8').trimEnd().split('\n')
fs.mkdirSync('prompts',{recursive:true})
fs.mkdirSync('raw/pics',{recursive:true})
for(const i of [1,3,4,5,6,7]){
 const lines=old[i-1].trimEnd().split('\n')
 for(const j of [2,5,lines.length-4])lines[j]=F[j]
 assert.equal(lines.length,F.length)
 if(i===1)assert.deepEqual(lines,F)
 assert(!lines.join(' ').includes('inhale deeply'))
 fs.writeFileSync('prompts/0'+i+'F.txt',lines.join('\n')+'\n')
}
