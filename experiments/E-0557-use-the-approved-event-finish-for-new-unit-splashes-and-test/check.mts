import assert from 'node:assert/strict';
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {render,renderBeforeEventFinish,THRALL_GEAR} from '../../v6/tools/thrall-looks/prepare.ts';
import {specFor} from '../../v6/tools/merc-looks/prepare.ts';
import {eventFinish, EVENT_STYLE} from '../../v6/tools/merc-looks/event-finish.mjs';
import {offlinePrompts,INSET_LAYOUT} from '../../v6/tools/merc-looks/prompts.ts';
import {FULL_SPLASH_BACKGROUND, OPAQUE_SPLASH} from '../../v5/src/unitart/prompts.ts';
import {directSplash} from '../../v6/tools/merc-looks/splash-composition.mjs';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const raw=(f:string)=>new URL('./raw/'+f,import.meta.url);
const words=(s:string)=>s.trim().split(/\s+/).length;
const hash=(s:string)=>createHash('sha256').update(s+'\n').digest('hex');
const check=(id:string,old:any,current:any)=>{
  assert.equal(old.sheet,current.sheet,id);
  assert.equal(current.splash,eventFinish(old.splash,'alpha'),id);
  assert.equal(current.splash.split('\n').at(-1),FULL_SPLASH_BACKGROUND);
  assert.ok(current.splash.includes(EVENT_STYLE));
  assert.doesNotMatch(current.splash,/Flat color blocks|Rendering:|Background: fully transparent|Ink and paint:|plain magenta on all four sides|magenta space above|fading at the sides/i);
  assert.match(current.splash,/square 1024 × 1024 pixel canvas.*768 × 1024 pixels/);
  return {id,before:words(old.splash),after:words(current.splash),splash:current.splash,sheet:current.sheet};
};
const rows=read('v6/tools/thrall-looks/looks.json');
const mercs=read('v6/tools/merc-looks/looks.json');
assert.equal(Object.values(read('v5/src/unitart/illustration-style.json')).join('\n'),EVENT_STYLE);
const summary=(set:any[])=>[set.length,...['before','after'].map(k=>[Math.min(...set.map(r=>r[k])),Math.max(...set.map(r=>r[k]))])];
const all=new Map();
for(const [id,row] of Object.entries<any>(rows)){
  if(row.origin!=='new'||row.legacyKey||row.designerApproved) continue;
  const current=render(row,THRALL_GEAR);
  all.set(id,check(id,renderBeforeEventFinish(row,THRALL_GEAR),current));
}
console.log('Thralls',summary([...all.values()]));
const merc=[];
for(const [id,row] of Object.entries<any>(mercs)){
  if(row.legacyKey||row.designerApproved)continue;
  const spec={...specFor(id,row),_offlineSplashDelivery:OPAQUE_SPLASH,_offlineArtLayout:INSET_LAYOUT};
  const full=check(id,offlinePrompts(spec,undefined,'legacy'),offlinePrompts(spec));
  merc.push(full);
}
console.log('Mercs',summary(merc));
if(process.argv.includes('--runtime')){
  const run=resolve('experiments',readdirSync('experiments').find(n=>n.startsWith('E-0548-'))!,'raw/recovery-v2');
  const frozen=await import(pathToFileURL(resolve(run,'runtime/v6/tools/thrall-looks/prepare.ts')).href);
  const v4=read(run+'/thrall-splashes-v4.json');
  const policy=process.argv.includes('--policy')?read(run+'/thrall-style-v5.json'):undefined;
  const ids=policy?.keys??Object.keys(v4.rows);
  for(const key of ids){
    const row=v4.rows[key],id=row.id;
    const old=frozen.render(row,frozen.THRALL_GEAR),entry=all.get(id);
    assert.equal(entry.splash,eventFinish(directSplash(row,old.splash),'alpha'),key);
    assert.equal(entry.sheet,old.sheet,key);
    if(policy)assert.deepEqual(policy.prompts[id],{'splash-prompt.txt':hash(entry.splash),'sheet-prompt.txt':hash(entry.sheet)});
  }
  console.log('Matched runtime',ids.length);
}
if(process.argv.includes('--save')){
  const selected=[all.get('southerner-woman/thrall-animal-handling-5'),merc[0],merc.find(m=>m.id.includes('wolfkin-man/'))];
  writeFileSync(raw('offline-prompts.txt'),selected.map(s=>s.splash).join('\n\n'));
}
