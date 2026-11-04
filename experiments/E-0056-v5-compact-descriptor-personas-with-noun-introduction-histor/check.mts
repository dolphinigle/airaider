// Render all touched recruit variants; --live additionally checks three fresh artifacts on Codex Luna.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { aiRequests, checkReply, choices, newGame, step } from '../../v5/src/engine/index';
import { newMerc } from '../../v5/src/engine/roster';
import { recruitRequest } from '../../v5/src/engine/text';
import { recruitPrompt } from '../../v5/src/ai/prompts/recruit';
import { callCodex } from '../../v5/src/ai/codex';
import type { RecruitReq } from '../../v5/src/engine/types';

const folder = new URL('./', import.meta.url), prompts = new URL('prompts/', folder), samples = new URL('samples/', folder);
for (const dir of [prompts, samples, new URL('raw/', folder)]) mkdirSync(dir, { recursive: true });
const seedAt = process.argv.indexOf('--seed'), seed = seedAt < 0 ? 135496 : Number(process.argv[seedAt + 1]);
const caseAt = process.argv.indexOf('--case'), onlyCase = caseAt < 0 ? null : process.argv[caseAt + 1];
const starter = newGame({ seed }), state = newGame({ seed: 7 });
const requests: [string, RecruitReq][] = [['starter', aiRequests(starter).find(r => r.kind === 'recruit') as RecruitReq]];
for (const captive of [false, true]) {
  const merc = newMerc(state, { star: 3, captive });
  state.roster.met.push(merc); recruitRequest(state, merc, false);
  requests.push([captive ? 'captive' : 'recruit', aiRequests(state).find(r => r.kind === 'recruit' && r.ref === merc.id) as RecruitReq]);
}
const fixedCaptive = { ...requests[2]![1], fixed: true, work: { deal: requests[2]![1].work.deal.slice(0, 2), n: 0 }, battle: { deal: requests[2]![1].battle.deal.slice(0, 1), n: 0 } };
const fighter = newMerc(state, { star: 3, battle: 2 });
state.roster.met.push(fighter); recruitRequest(state, fighter, false);
const fighterReq = aiRequests(state).find(r => r.kind === 'recruit' && r.ref === fighter.id) as RecruitReq;
for (const [name, req] of [...requests, ['captive-fixed', fixedCaptive] as [string, RecruitReq], ['recruit-fighter', fighterReq] as [string, RecruitReq]]) {
  const prompt = recruitPrompt(req);
  writeFileSync(new URL(`${name}.json`, prompts), JSON.stringify(prompt, null, 2) + '\n');
  console.log(`${name}: ${req.race} ${req.gender}; ${prompt.system.length + prompt.user.length} prompt chars`);
}
if (process.argv.includes('--live')) {
  const results = [];
  for (const [name, req] of requests.filter(([name]) => !onlyCase || onlyCase.split(',').includes(name))) {
    const reply = await callCodex(recruitPrompt(req), 'codex-luna');
    const out = JSON.parse(reply.text), checked = checkReply(req, out);
    results.push({ name, req, out, bad: checked.bad, tokensIn: reply.tokensIn, tokensOut: reply.tokensOut });
    writeFileSync(new URL(`live-${seed}.json`, samples), JSON.stringify(results, null, 2) + '\n');
    console.log(`${name}: Persona: ${out.persona}\nBio: ${out.bio}${checked.bad.length ? `\nRejected: ${checked.bad}` : ''}`);
    assert(!checked.bad.some(k => k === 'persona' || k === 'bio'));
    assert(!/^(A|An) /.test(out.persona) && out.persona.includes(','), 'Persona uses a descriptor phrase');
    assert(/^(A|An) /.test(out.bio), 'History keeps its noun introduction');
    if (name === 'starter') {
      const next = step(starter, { t: 'aiText', id: req.id, out }).state;
      assert.equal(next.roster.mercs[0]!.persona, out.persona);
      assert.equal(next.roster.mercs[0]!.backstory, out.bio);
      writeFileSync(new URL('raw/profile-save.json', folder), JSON.stringify(next));
      assert(choices(next).some(c => c.id === 'm1'));
    }
  }
}
