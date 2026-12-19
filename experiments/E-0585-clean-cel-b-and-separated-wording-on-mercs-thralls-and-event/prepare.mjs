import fs from 'node:fs'
import assert from 'node:assert/strict'
const previous=id=>'../'+fs.readdirSync('..').find(s=>s.startsWith('E-'+id+'-'))
const text=file=>fs.readFileSync(file,'utf8').trimEnd()
const B=text(previous('0577')+'/prompts/splash01-with.txt').split('\n').at(-1)
const trial=`Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights.
Characters: Expressive anime eyes, bold simple shapes in the hair and fur.
Setting: Textured materials, lived-in surfaces, layered depth and small props that tell whose place this is.
Lighting: Layered light and shadow, clear rim lighting. Light and colours match the scene's mood, weather and hour.
No text, letters or numbers anywhere.`
fs.mkdirSync('prompts',{recursive:true})
fs.mkdirSync('raw/pics',{recursive:true})
for(const id of ['01','03','04','05','06','07','08','09','10','12']){
 const unit=Number(id)<8
 const src=unit?previous('0566')+'/prompts/'+id+'C.txt':previous('0565')+'/prompts/'+id+'B.txt'
 const base=text(src).replace(/^Style: .+$/m,B)
 assert(base.endsWith(B))
 const candidate=base.slice(0,-B.length)+trial
 assert.equal(base,candidate.replace(trial,B))
 assert.equal(unit,base.includes('transparent (real alpha)'))
 assert(!base.includes('simple background'))
 if(id==='01'||id==='09'){
   const name=id==='01'?'splash01':'event09'
   assert.equal(base,text(previous('0577')+'/prompts/'+name+'-with.txt'))
   fs.copyFileSync(id==='01'?previous('0575')+'/raw/pics/splash01-codex.png':previous('0577')+'/raw/event09-with.png','raw/pics/'+id+'B.png')
 }
 for(const [variant,prompt] of [['B',base],['N',candidate]])fs.writeFileSync('prompts/'+id+variant+'.txt',prompt+'\n')
}
