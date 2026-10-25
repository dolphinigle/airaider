// CLI AI tools (step 4): `ailog` reads saves/ai-calls.jsonl (calls, tokens, cost, fallbacks; --full prints prompts and answers),
// `recruits` pulls n recruits on fixed seeds and prints them, to compare the recruit-skill switch side by side (v4-scope owed item 1).

import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { aiRequests, choices, newGame, skinned, step } from '../engine/index';
import type { AiRequest, GameEvent, GameState, Unit } from '../engine/types';
import { kitRequest } from '../engine/text/ai';
import { makeTicket } from '../engine/campaign/board';
import { pull } from '../engine/base/recruit';
import { PLACES } from '../engine/text';
import { promptFor, settle, type AiOptions } from '../ai/index';
import { V4_ROOT, readLog } from '../ai/node';

export function ailog(flags: Record<string, string>): void {
  let recs = readLog();
  if (flags.kind) recs = recs.filter(r => r.kind === flags.kind);
  if (flags.provider) recs = recs.filter(r => (r.provider ?? 'luna') === flags.provider);
  const n = Number(flags.n ?? 20), shown = recs.slice(-n);
  const costText = (r: typeof recs[number]): string => (typeof r.cost === 'number' ? `$${r.cost.toFixed(5)}` : `sub (list $${(r.listUsd ?? 0).toFixed(4)})`);
  for (const r of shown) {
    console.log(`${r.at.slice(0, 19)} ${(r.provider ?? 'luna').padEnd(6)} ${r.kind.padEnd(8)} ${r.id.padEnd(14)} ${String(r.ms).padStart(6)}ms ${String(r.tokensIn).padStart(5)}/${String(r.tokensOut).padStart(4)} tok ${costText(r)} ${r.status}${r.mode ? ' [' + r.mode + ']' : ''}${r.rejected ? ' rejected: ' + r.rejected.join(', ') : ''}${r.error ? ' ERROR ' + r.error : ''}`);
    if (flags.full === 'true') console.log(`--- system\n${r.prompt.system}\n--- user\n${r.prompt.user}\n--- answer\n${r.raw}\n`);
  }
  const sum = (f: (r: typeof recs[number]) => number) => recs.reduce((s, r) => s + f(r), 0);
  const by = (st: string) => recs.filter(r => r.status === st).length;
  const sub = recs.filter(r => r.cost === 'subscription');
  const subText = sub.length ? ` (+ ${sub.length} on the subscription, list $${sum(r => r.listUsd ?? 0).toFixed(4)})` : '';
  console.log(`=== ${recs.length} calls · ${sum(r => r.tokensIn)} in / ${sum(r => r.tokensOut)} out tokens · $${sum(r => (typeof r.cost === 'number' ? r.cost : 0)).toFixed(4)}${subText} · ok ${by('ok')} · partial ${by('partial')} · fallback ${by('fallback')} · mean ${Math.round(sum(r => r.ms) / Math.max(1, recs.length))}ms`);
}

const stars = (n: number): string => `${'★'.repeat(Math.floor(n))}${n % 1 ? '½' : ''}`;
function recruitText(u: Unit, found: string): string[] {
  const c = u.career!, i = c.info;
  const sk = (k: { name: string; star: number }) => `${skinned(u, k.name)} ${stars(k.star)}`;
  return [
    `${u.name} · ${stars(u.star ?? 1)} ${i.gender} ${i.people ?? ''} ${i.race} · ex-${i.background.toLowerCase()} · traits ${i.traits.filter(t => t !== i.background).join(', ')}`,
    `  found: ${found}`,
    `  "${c.line ?? ''}"`,
    `  battle: ${i.battle.map(sk).join(' · ')} | Lv 3 offer: ${(i.lv3Rolled ?? []).map(sk).join(' · ')}`,
    `  checks: ${i.checks.map(sk).join(' · ')} | Lv 5 offer: ${(i.lv5Rolled ?? []).map(sk).join(' · ')}`,
    `  deal: ${i.deal?.battle.join(', ')} / ${i.deal?.check.join(', ')}`,
    `  first cards: ${u.abilities.filter(a => u.equipped.includes(a.id)).map(a => a.name).join(', ')}`,
    `  image: ${c.image ?? '—'}`,
  ];
}

/** n recruits from quest-style tickets on seeds seed..seed+n-1 (the same facts and deals for either switch value) */
export async function recruitLab(flags: Record<string, string>, ai: AiOptions | null): Promise<void> {
  const n = Number(flags.n ?? 12), seed0 = Number(flags.seed ?? 1);
  console.log(`recruit skills: ${ai ? ai.recruitSkills ?? 'ai (default)' : 'engine (no AI)'}`);
  for (let k = 0; k < n; k++) {
    let s = newGame({ seed: seed0 + k, mode: 'campaign' });
    s.campaign!.ai = []; // only this recruit's request
    const camp = s.campaign!, t = makeTicket(s.rng, 'recruit', 1, 1, PLACES[k % PLACES.length]!.name), ev: GameEvent[] = [];
    camp.tickets = [t];
    pull(s.rng, camp, 0, ev);
    if (ai) s = (await settle(s, ai)).state;
    const u = s.campaign!.pending!.at(-1)!.unit!;
    console.log(`#${k + 1} ` + recruitText(u, t.line).join('\n'));
    const named = [...u.career!.info.battle, ...(u.career!.info.lv3Rolled ?? [])].flatMap(sk => (sk.abilities ?? []).map(pa => `${pa.id.split('|')[1]} → ${pa.name ?? '(base)'}`));
    if (named.length) console.log(`  moves: ${named.join(' · ')}`);
  }
}

/** `prompts [--seed 7]`: render one prompt of every call kind to test/prompts/*.txt (for the context-free verifier and for reading) */
export function renderPrompts(flags: Record<string, string>): void {
  const seed = Number(flags.seed ?? 7), out: [string, AiRequest, 'ai' | 'engine'][] = [];
  const go = (s: GameState, id: string): GameState => step(s, choices(s).find(c => c.id === id)!.cmd).state;
  let s = newGame({ seed, mode: 'campaign' });
  const q = aiRequests(s).find(r => r.kind === 'quest')!;
  out.push(['quest', q, 'ai']);
  for (const id of ['q1', 'fill', 'go']) s = go(s, id);
  out.push(['run', aiRequests(s).find(r => r.kind === 'run')!, 'ai']);
  let t = newGame({ seed, mode: 'campaign' });
  const k = t.campaign!;
  k.tickets = [makeTicket(t.rng, 'recruit', 1, 2, 'Crypt'), makeTicket(t.rng, 'material', 1, 2, 'Mine')];
  pull(t.rng, k, 0, []); pull(t.rng, k, 0, []);
  const rec = aiRequests(t).find(r => r.kind === 'recruit' && !r.fixed)!, mat = aiRequests(t).find(r => r.kind === 'material')!;
  out.push(['recruit-ai', rec, 'ai'], ['recruit-engine', rec, 'engine'], ['material', mat, 'ai']);
  const u = k.roster[0]!;
  kitRequest(k, u, { id: 'k99', name: 'Lucky iron kit', level: 1, star: 2, mods: [], traits: ['Lucky', 'Sturdy'] }, 'Lucky Sturdy iron');
  out.push(['kit', aiRequests(t).find(r => r.kind === 'kit')!, 'ai']);
  const info = u.career!.info; // the abilities call (the recruit's second call): u's moves, as the engine would ask after the recruit call
  out.push(['abilities', { id: `abilities:${u.id}`, kind: 'abilities', merc: u.id, name: u.name, who: `${info.race} ${info.gender}, ex-${info.background.toLowerCase()}`,
    moves: [...info.battle, ...(info.lv3Rolled ?? [])].flatMap(sk => (sk.abilities ?? []).map(pa => ({ id: pa.id, base: pa.id.split('|')[1]!, skill: u.career?.skins?.[sk.name] ?? sk.name }))) }, 'ai']);
  for (const [name, r, mode] of out) {
    const p = promptFor(r, mode);
    const text = `# ${p.name} prompt · request ${r.id} · seed ${seed}${r.kind === 'recruit' ? ' · recruitSkills=' + mode : ''} (this header is not sent)\n\n=== system\n${p.system}\n\n=== user\n${p.user}\n\n=== response_format json_schema (strict)\n${JSON.stringify(p.schema, null, 2)}\n`;
    writeFileSync(resolve(V4_ROOT, `test/prompts/${name}.txt`), text);
    console.log(`--- ${name}\n${p.user}\n`);
  }
}
