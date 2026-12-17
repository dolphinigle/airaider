import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare.ts';
import { directSplash } from '../../v6/tools/merc-looks/splash-direction.mjs';
import { checkSplashVariety, stageSplashDirections } from '../../v6/tools/merc-looks/splash-variety.mjs';
import { specFor } from '../../v6/tools/merc-looks/prepare.ts';
import { offlinePrompts, INSET_LAYOUT } from '../../v6/tools/merc-looks/prompts.ts';
import { OPAQUE_SPLASH } from '../../v5/src/unitart/prompts.ts';

const path = 'v6/tools/thrall-looks/looks.json';
const previous = JSON.parse(execFileSync('git', ['show', '4e2b9a492:' + path], { encoding: 'utf8', maxBuffer: 16 * 1024 ** 2 }));
const now = JSON.parse(readFileSync(path,'utf8'));
const ids = readFileSync(new URL('./targets.txt',import.meta.url),'utf8').trim().split('\n');
assert.equal(ids.length,190);
assert.deepEqual(Object.keys(now),Object.keys(previous));
assert.deepEqual(Object.keys(now).filter(id => JSON.stringify(now[id]) !== JSON.stringify(previous[id])).sort(), ids);
const words = (s: string) => s.trim().split(/\s+/).length;
const runtime = resolve('experiments', readdirSync('experiments').find(p=>p.startsWith('E-0548-'))!,
  'raw/recovery-v2/runtime/v6/tools/thrall-looks/prepare.ts');
const frozen = process.argv.includes('--frozen') ? await import(pathToFileURL(runtime).href) : undefined;
const prompts = ids.map(id => {
  const before = previous[id], row = now[id];
  assert.deepEqual({...before, splash: row.splash, splashScene: row.splashScene},row);
  assert.equal(before.splash.slice(before.splash.indexOf(';')),row.splash.slice(row.splash.indexOf(';')));
  assert.equal(before.splashScene?.location, row.splashScene.location);
  const old = render(before, THRALL_GEAR), {splash,sheet} = render(row, THRALL_GEAR);
  assert.equal(sheet, old.sheet, id);
  assert.ok(splash.includes('Splash: ' + row.splash + '.') && !splash.includes('camera near chest height'),id);
  const other = (s: string) => s.split('\n').filter(l=>!l.startsWith('Splash: '));
  assert.deepEqual(other(old.splash),other(splash),id);
  assert.match(splash,/square 1024 × 1024 pixel canvas.*768 × 1024 pixels/);
  if (frozen) {
    const prior = frozen.render(row,frozen.THRALL_GEAR);
    assert.equal(directSplash(row,prior.splash),splash,id);
    assert.equal(prior.sheet,sheet,id);
  }
  return {id,splash,sheet,before:words(old.splash),after:words(splash)};
});
const summary = checkSplashVariety(ids.map(id=>now[id]));
const stats = (values:number[]) => {
  values.sort((a,b)=>a-b);
  return [values[0],(values[94]+values[95])/2,values.at(-1)];
};
console.log({ ...summary, before: stats(prompts.map(r=>r.before)), after: stats(prompts.map(r=>r.after)),
  sheet: stats(prompts.map(r=>words(r.sheet))) });
const pair = ids.filter(id=>id.startsWith('orc-woman/thrall-animal-handling-')).map(id=>now[id]);
assert.equal(pair.length,2);
for (const field of ['shape','view']) {
  const [a,b] = structuredClone(pair);
  b.splashScene[field] = a.splashScene[field];
  assert.throws(()=>checkSplashVariety([a,b]),/Repeated splash shape or view/);
}
const [a,b] = structuredClone(pair);
b.splash = a.splash.split(';')[0] + '; different expression';
assert.throws(()=>checkSplashVariety([a,b]),/Repeated splash action/);
const mercs = JSON.parse(readFileSync('v6/tools/merc-looks/looks.json','utf8'));
const id = Object.keys(mercs).find(key=>!mercs[key].legacyKey && !mercs[key].designerApproved && mercs[key].skill==='Smithing')!;
const merc = structuredClone(mercs[id]);
const draw = () => offlinePrompts({...specFor(id,merc),_offlineSplashDelivery:OPAQUE_SPLASH,_offlineArtLayout:INSET_LAYOUT});
const first = draw();
assert.throws(()=>stageSplashDirections({[id]:merc},{}),/Author a splash/);
stageSplashDirections({[id]:merc},{},{[id]:{action:'Ducks as a spark streaks past the lifted hammer',kind:'work',shape:'crouch',view:'low-right'}});
const last = draw();
assert.equal(first.sheet,last.sheet);
assert.ok(last.splash.includes('Splash: Ducks as a spark') && last.splash.includes('looking slightly up from the right'));
if (process.argv.includes('--save')) {
  writeFileSync(new URL('./raw/prompts.json',import.meta.url),JSON.stringify(prompts));
  writeFileSync(new URL('./raw/reader.txt',import.meta.url),[
    ...['orc-woman/thrall-animal-handling-4','westerner-woman/thrall-melee-5'].map(id=>prompts.find(p=>p.id===id)!.splash),
    last.splash].join('\n\n'));
}
