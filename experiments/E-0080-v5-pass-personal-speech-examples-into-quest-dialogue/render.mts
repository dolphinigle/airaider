import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, newGame, type RunReq } from '../../v5/src/engine';
import { startRun } from '../../v5/src/engine/quest';
import { promptFor } from '../../v5/src/ai';
const root = new URL('./prompts/', import.meta.url); mkdirSync(root, { recursive: true });
for (const count of [1, 3]) {
  const s = newGame({ seed:179772 }), m = s.roster.mercs[0]!;
  m.persona = 'Plays the good-natured lout and lets people underestimate how much he notices.';
  m.speech = 'Loud and familiar; turns brief and precise when danger is close.';
  m.speechExample = 'Stay back from the edge.';
  s.quest.plan = { quest:s.quest.board[2]!.id, squad:s.roster.mercs.slice(0,count).map(m=>m.id) };
  const rng = [...s.rng]; startRun(s, []);
  const r = aiRequests(s).find(r=>r.kind==='run') as RunReq;
  assert.deepEqual(s.rng,rng);
  assert.equal(r.party![0]!.speechExample,m.speechExample);
  const prompt = promptFor(r);
  assert.ok(prompt.user.includes(m.speechExample));
  assert.ok(prompt.user.includes(m.persona));
  assert.ok(prompt.user.includes(m.speech));
  writeFileSync(new URL(`run-${count}.json`,root),JSON.stringify(prompt,null,2)+'\n');
  console.log(JSON.stringify(prompt,null,2));
  if(count===1) {
    const old = structuredClone(r); old.party!.forEach(m=>delete m.speechExample);
    const p = promptFor(old); writeFileSync(new URL('run-old.json',root),JSON.stringify(p,null,2)+'\n');
    console.log(JSON.stringify(p,null,2));
  }
}
console.log('Personal sample/Persona/speech survive actual engine requests; old optional-field request renders; RNG unchanged.');
