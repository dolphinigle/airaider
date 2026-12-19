import fs from 'node:fs';
import assert from 'node:assert/strict';
const source='../'+fs.readdirSync('..').find(n=>n.startsWith('E-0575-'))+'/prompts/';
// Keep the original control fixed when the shared production wording changes.
const style=fs.readFileSync(source+'splash01.txt','utf8').trimEnd().split('\n').at(-1);
fs.mkdirSync('prompts',{recursive:true});
for(const name of ['splash01','event09']){
 const base=fs.readFileSync(source+name+'.txt','utf8').trimEnd();
 const control=base.replace(/^Style: .+$/m,style);
 if(name==='splash01')assert.equal(control,base);
 const variant=control.replace(', richly detailed:',':');
 assert.equal(control.length-variant.length,', richly detailed'.length);
 for(const [suffix,text] of [['with',control],['without',variant]])fs.writeFileSync('prompts/'+name+'-'+suffix+'.txt',text+'\n');
}
