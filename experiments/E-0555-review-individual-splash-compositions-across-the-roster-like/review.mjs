import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { splashReview, stageSplashDirections } from '../../v6/tools/merc-looks/splash-variety.mjs';

const local = name => new URL('./' + name, import.meta.url);
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const targets = new Set(readFileSync(local('targets.txt'), 'utf8').trim().split('\n'));
const drafts = ['south','west','wolf'].map(name=>read(local(name+'.json')));
const rows = Object.assign({}, ...drafts);
assert.equal(Object.keys(rows).length, drafts.reduce((n,t)=>n+Object.keys(t).length,0));
assert.deepEqual(new Set(Object.keys(rows)),targets);
for (const name of ['jobs','roster']) {
  const source = local(name+'-review.json');
  if (!existsSync(source)) continue;
  for (const {id,why,plan,action,posture} of read(source)) {
    assert.ok(rows[id] && why && plan && action,id);
    rows[id]={plan,action,...(posture && {posture})};
  }
}
const looks = read('v6/tools/thrall-looks/looks.json');
stageSplashDirections(looks,looks,rows);
const {jobs,tables} = splashReview(looks,targets);
for (const [label, groups] of Object.entries({jobs,tables})) {
  const lines = [];
  for (const [key,entries] of Object.entries(groups)) {
    lines.push('\n# '+key);
    const prior = new Set();
    for (const [id,line] of entries) {
      const action=line.split(';')[0];
      if (targets.has(id)) lines.push('* '+id+' '+line);
      else if (!prior.has(action)) lines.push('  '+id+' '+action);
      prior.add(action);
    }
  }
  writeFileSync(local('raw/'+label+'.txt'),lines.join('\n')+'\n');
}
if (process.argv.includes('--write')) {
  for (const name of ['jobs','roster']) assert.ok(existsSync(local(name+'-review.json')));
  writeFileSync('v6/tools/thrall-looks/splash-directions.json',JSON.stringify(Object.fromEntries([...targets].map(id=>[id,rows[id]])),null,2)+'\n');
}
console.log(targets.size, 'drawings in',Object.keys(tables).length,'tables and',Object.keys(jobs).length,'jobs');
