import fs from 'node:fs';
import assert from 'node:assert/strict';
const get=(id,name)=>fs.readFileSync('../'+fs.readdirSync('..').find(n=>n.startsWith('E-'+id+'-'))+'/prompts/'+name+'.txt','utf8').trimEnd();
fs.mkdirSync('prompts',{recursive:true});
for(const [name,id] of [['splash01','01'],['event09','09']]){
 const styleB=get('0565',id+'B').split('bright Japanese')[1];
 const styleC=get('0565',id+'C').split('bright Japanese')[1];
 const baseline=get(id==='01'?'0566':'0565',id+'C');
 const prompt=baseline.replace(styleC,styleB);
 assert.equal(prompt.replace(styleB,styleC),baseline);
 assert.equal(prompt,get('0565',id+'B').replace('The background behind them is flat magenta (#FF00FF).','Only the background behind the four portraits is transparent (real alpha). The entire painted scene on the left stays fully opaque to every edge.'));
 assert(prompt.includes('Expressive anime eyes'));
 fs.writeFileSync('prompts/'+name+'.txt',prompt+'\n');
}
