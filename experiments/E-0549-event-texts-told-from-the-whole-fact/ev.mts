// The report call's event and story parts, on the game's own code, for given event ids and random ones. From v5: npx tsx <this> <out.json> <seed> <nRandom> [ids...]
import { writeFileSync } from 'node:fs';
const R = `${process.cwd()}/src`;
const { newGame, step, choices } = await import(`${R}/engine/index`) as any;
const { autoPick } = await import(`${R}/cli/policy`) as any;
const { fireList, newsLine } = await import(`${R}/engine/events/list/fire`) as any;
const { LIST_EVENTS, LIST_BY_ID } = await import(`${R}/engine/events/list/when`) as any;
const { listEventAsk } = await import(`${R}/engine/text/ai`) as any;
const { reportPrompt } = await import(`${R}/ai/prompts/report`) as any;
const [out, seed, n, ...ids] = process.argv.slice(2);
let s = newGame({ seed: Number(seed) });
for (let i = 0; i < 9000 && !(s.week === 20 && s.phase === 'plan'); i++) s = step(s, autoPick(s, choices(s))!.cmd).state;
const pool = LIST_EVENTS.filter((e: any) => !/Captive|captive/.test(JSON.stringify(e.cast)));
const pick = [...ids.map((i: string) => LIST_BY_ID[i]), ...Array.from({ length: Number(n) }, (_, i) => pool[(i * 7919 + Number(seed) * 131) % pool.length])];
const res: unknown[] = [];
pick.forEach((e: any, i: number) => {
  const t = structuredClone(s), ms = t.roster.mercs, ks = Object.keys(e.cast ?? {}), j = JSON.stringify([e.when, e.give]);
  const roleIs = (r: string) => e.when.find((w: any) => w.k === 'unit' && w.role === r)?.unit === 'thrall' && t.roster.thralls.length ? t.roster.thralls : ms;
  const b: any = {};
  if (typeof e.cast === 'object' && ('A' in e.cast || 'B' in e.cast)) { b.A = roleIs('A')[i % roleIs('A').length].id; if ('B' in e.cast || /"role":"(AB|B)"|"both"/.test(j)) { const p = roleIs('B').filter((m: any) => m.id !== b.A); b.B = p[(i + 1) % p.length].id; } }
  if (j.includes('{faction}')) b.faction = 'isles'; if (j.includes('{other}')) b.other = 'woods';
  let post: any; try { post = fireList(t, e, b, []); } catch (x) { console.log(e.id, String(x).slice(0, 120)); return; }
  post.paper = t.week + 1; t.events.log = [post]; if (t.prep) t.prep = undefined;
  const ev = listEventAsk(t); if (!ev) { console.log('no ask', e.id); return; }
  const m = ms[(i * 3) % ms.length], at = ['Farm', 'Garden', 'Salon', 'Torture Chamber', "Hunter's Lodge", 'Smithy'][i % 6];
  const p = reportPrompt({ speakers: [], story: { unit: m.id, who: `${m.name} (${'plain'})`, at, up: i % 2 === 0 }, event: ev } as any);
  res.push({ id: e.id, gave: post.gave, why: post.why, news: post.line, ...p });
});
writeFileSync(out!, JSON.stringify(res, null, 1)); console.log(res.length);
