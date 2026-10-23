// E-0013 B runner: card call once per seed, then the run call per arm (E, A, C) on the same card. gpt-6-luna (the v4 game model, D-0124).
//   node run.mjs 1-12 [model]   → raw/out-<model>.json + samples printed
import fs from 'node:fs';
import { deal } from './deal.mjs';
const key = (fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/OPENAI_API_KEY=(\S+)/) || [])[1];
const [a, b] = (process.argv[2] || '1-12').split('-').map(Number), model = process.argv[3] || 'gpt-6-luna', ARMS = (process.argv[4] || 'E,A,C').split(','), tagOut = process.argv[5] || model;
async function call(system, user) {
  for (let t = 0; t < 3; t++) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, reasoning_effort: 'low', response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }) });
    const j = await res.json(); if (j.choices) return { text: j.choices[0].message.content, usage: j.usage };
    console.error('retry', j.error?.message);
  }
  throw new Error('call failed');
}
const out = [];
await Promise.all(Array.from({ length: b - a + 1 }, (_, k) => a + k).map(async seed => {
  const d0 = deal(seed, 'E'), card = await call(d0.cardSystem, d0.cardUser);
  const runs = {};
  for (const arm of ARMS) { const d = deal(seed, arm); runs[arm] = { user: d.runUser(JSON.parse(card.text)), route: d.route, ...(await call(d.runSystem, d.runUser(JSON.parse(card.text)))) }; }
  out.push({ seed, quest: d0.quest, squad: d0.squad, engineRoute: d0.route, card: card.text, runs });
}));
out.sort((x, y) => x.seed - y.seed);
fs.mkdirSync('raw', { recursive: true });
fs.writeFileSync(`raw/out-${tagOut}.json`, JSON.stringify(out, null, 1));
const tok = out.reduce((s, o) => s + Object.values(o.runs).reduce((t, r) => t + r.usage.total_tokens, 0), 0);
console.log(`done ${out.length} quests, run-call tokens ${tok}`);
