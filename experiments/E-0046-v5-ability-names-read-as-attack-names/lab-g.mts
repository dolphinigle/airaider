// E-0046: re-run logged abilities prompts with a new name line (Haiku stand-in, never Luna). Run from v5/: npx tsx ../experiments/E-0046-*/lab.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { nodeTransport, CALL_LOG } from '../../v5/src/ai/node';
const NEW = process.argv[2] ?? 'new';
const recs = readFileSync(CALL_LOG, 'utf8').split('\n').filter(l => l.includes('"kind":"abilities"')).map(l => JSON.parse(l)).filter(r => r.status === 'ok' && r.raw);
const seen = new Set<string>(), pick = recs.reverse().filter(r => { const k = r.prompt.user.split('\n')[0]; if (seen.has(k + r.id)) return false; seen.add(k + r.id); return true; }).slice(0, 24);
const t = nodeTransport('haiku'); if (!('transport' in t)) throw new Error(t.missing);
// F (designer 2026-11-03): three words dealt per move as an "e.g." in the INPUT (the deal line), never forced; the rule text stays fixed
const POOLS: Record<string, string[]> = {
  heavy: ['Smash', 'Sunder', 'Crush', 'Slam', 'Break', 'Maul'], quick: ['Jab', 'Flick', 'Snap', 'Cut', 'Lash', 'Nick'],
  all: ['Sweep', 'Whirl', 'Reap', 'Storm', 'Arc', 'Cyclone'], random: ['Volley', 'Hail', 'Scatter', 'Barrage', 'Flurry', 'Rain'],
  cleave: ['Cleave', 'Rend', 'Crash', 'Carve', 'Hew'], sure: ['Pierce', 'Lunge', 'Shot', 'Snipe', 'Lance'],
  token: ['Cry', 'Roar', 'Hex', 'Bane', 'Rot', 'Blessing'], spell: ['Bolt', 'Burst', 'Nova', 'Lance', 'Flare', 'Surge'],
};
const shape = (n: string): string => /All|Rallying/.test(n) ? 'all' : /Random Hits/.test(n) ? 'random' : /Heavy/.test(n) ? 'heavy' : /Quick/.test(n) ? 'quick'
  : /Splash|Two-Foe/.test(n) ? 'cleave' : /Sure|Back-Line|Evasive/.test(n) ? 'sure' : 'token';
const h = (x: string): number => { let v = 2166136261; for (const c of x) { v ^= c.charCodeAt(0); v = Math.imul(v, 16777619); } return v >>> 0; };
const deal3 = (pool: string[], key: string): string[] => [...pool].sort((p, q) => h(key + p) - h(key + q)).slice(0, 3);
const hints = (u: string, key: string): string => u.replace(/^- ([^:]+): (.*)$/gm, (_l, n: string, t: string) =>
  `- ${n}: ${t} (e.g. ${deal3([...POOLS[shape(n)]!, ...(/Magic/.test(u.split('\n')[1] ?? '') ? POOLS.spell! : [])], key + n).join(', ')})`);
const line = (u: string): string => {
  const touch = /^mods:/m.test(u) ? ' If it has mods, you can use them in the name too.' : '';
  return `name: name it as a fantasy-skill name: something the character could reasonably shout, and intuitive. You can include a word like the e.g. ones by the move.${touch}`;
};
const out: string[] = [];
await Promise.all(pick.map(async (r, i) => {
  const user = hints(r.prompt.user.replace(/^name: .*$/m, line(r.prompt.user)), r.id)
    .replace(/^([^\n]*, a mercenary: [^,.]+), once [^\n]*$/m, '$1.'); // G: F without the trade and backstory
  const deal = [...user.matchAll(/^- ([^:]+):/gm)].map(x => x[1]);
  const schema = { type: 'object', additionalProperties: false, required: ['ability', 'name', ...(/^mods:/m.test(user) ? ['mods'] : [])], properties: { ability: { type: 'string', enum: deal }, name: { type: 'string' }, ...(/^mods:/m.test(user) ? { mods: { type: 'array', items: { type: 'string' } } } : {}) } };
  const rep = await t.transport({ name: 'abilities', system: r.prompt.system, user, schema } as any, 'haiku', 'haiku');
  let nw = '?'; try { nw = JSON.parse(rep.text).name; } catch { nw = String(rep.text).slice(0, 60); }
  const style = r.prompt.user.split('\n')[1].replace(/ The moves to pick from:$/, '').slice(0, 90);
  out[i] = `${JSON.parse(r.raw).ability} | old (${r.provider}): ${JSON.parse(r.raw).name} | new: ${nw} | ${style}`;
}));
writeFileSync(`${new URL(".", import.meta.url).pathname}/raw/${NEW}.txt`, out.join('\n') + '\n');
console.log(process.env.SHOW ? "" : out.join("\n"));
console.log('\nsample prompt:\n' + hints(pick[0].prompt.user.replace(/^name: .*$/m, line(pick[0].prompt.user)), pick[0].id).replace(/^([^\n]*, a mercenary: [^,.]+), once [^\n]*$/m, '$1.'));
