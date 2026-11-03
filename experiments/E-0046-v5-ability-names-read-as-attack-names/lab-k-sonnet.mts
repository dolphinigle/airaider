// E-0046: re-run logged abilities prompts with a new name line (Haiku stand-in, never Luna). Run from v5/: npx tsx ../experiments/E-0046-*/lab.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { nodeTransport, CALL_LOG } from '../../v5/src/ai/node';
const NEW = process.argv[2] ?? 'new';
const recs = readFileSync(CALL_LOG, 'utf8').split('\n').filter(l => l.includes('"kind":"abilities"')).map(l => JSON.parse(l)).filter(r => r.status === 'ok' && r.raw);
const seen = new Set<string>(), pick = recs.reverse().filter(r => { const k = r.prompt.user.split('\n')[0]; if (seen.has(k + r.id)) return false; seen.add(k + r.id); return true; }).slice(0, 24);
const t = nodeTransport('sonnet'); if (!('transport' in t)) throw new Error(t.missing);
// J (designer 2026-11-03): named after what the move does; the merc picks among candidates by personality. The lab adds two
// personality traits per merc (hash-dealt; the logged prompts carry none) as an input line.
const PAIRS = [['Brave', 'Craven'], ['Calm', 'Wrathful'], ['Humble', 'Proud'], ['Patient', 'Reckless'], ['Gregarious', 'Quiet'], ['Kind', 'Cruel'],
  ['Stubborn', 'Fickle'], ['Zealous', 'Cynical'], ['Chaste', 'Lustful'], ['Honest', 'Deceitful'], ['Temperate', 'Greedy'], ['Diligent', 'Lazy']];
const hh = (x: string): number => { let v = 2166136261; for (const c of x) { v ^= c.charCodeAt(0); v = Math.imul(v, 16777619); } return v >>> 0; };
const persona = (key: string): string => { const i = hh(key) % 12, j = (i + 1 + (hh(key + 'b') % 11)) % 12; return [PAIRS[i]![hh(key + 'x') % 2], PAIRS[j]![hh(key + 'y') % 2]].join(', '); };
const line = (u: string): string => {
  const touch = /^mods:/m.test(u) ? ' Its mods can show in the name too.' : '';
  return `name: a fantasy-skill name for the move, named after what the move does, so someone who reads only the name gets a rough idea of it ("Great Cleave", "Cleave of the Sea"). The mercenary names their own skills: think of a few names, then pick the one this merc, with their personality, would choose. Make it sound cool, like a signature move in a polished fantasy RPG: grand and stylish, taking the merc's flavor (homeland, beast, element, temper) and leaving chores and household things out.${touch}`;
};
const out: string[] = [];
await Promise.all(pick.map(async (r, i) => {
  const user = r.prompt.user.replace(/^name: .*$/m, line(r.prompt.user)).replace(/^(.*, a mercenary: .*)$/m, (l: string) => `${l}\nPersonality: ${persona(r.id)}.`);
  const deal = [...user.matchAll(/^- ([^:]+):/gm)].map(x => x[1]);
  const schema = { type: 'object', additionalProperties: false, required: ['ability', 'name', ...(/^mods:/m.test(user) ? ['mods'] : [])], properties: { ability: { type: 'string', enum: deal }, name: { type: 'string' }, ...(/^mods:/m.test(user) ? { mods: { type: 'array', items: { type: 'string' } } } : {}) } };
  const rep = await t.transport({ name: 'abilities', system: r.prompt.system, user, schema } as any, 'sonnet', 'sonnet');
  let nw = '?'; try { nw = JSON.parse(rep.text).name; } catch { nw = String(rep.text).slice(0, 60); }
  const style = r.prompt.user.split('\n')[1].replace(/ The moves to pick from:$/, '').slice(0, 90);
  out[i] = `${JSON.parse(r.raw).ability} | old (${r.provider}): ${JSON.parse(r.raw).name} | new: ${nw} | ${style}`;
}));
writeFileSync(`${new URL(".", import.meta.url).pathname}/raw/${NEW}.txt`, out.join('\n') + '\n');
console.log(out.join('\n'));
console.log('\nsample prompt:\n' + pick[0].prompt.user.replace(/^name: .*$/m, line(pick[0].prompt.user)));
