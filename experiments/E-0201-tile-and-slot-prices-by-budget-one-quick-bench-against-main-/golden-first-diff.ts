import { readFileSync } from 'node:fs';
import { P } from '../../v5/src/engine';
import { KINDS, hashOf, playGolden } from '../../v5/test/wp-golden-gen';
const golden = JSON.parse(readFileSync('../../v5/test/wp-golden.json', 'utf8'));
const NEW = { start: P.base.tile.start, gold: [...P.base.tile.gold], growth: P.base.tile.growth, slot: P.base.slotCopyGrowth };
const set = (o: { start: number; gold: number[]; growth: number; slot: number }) => { P.base.tile.start = o.start; (P.base.tile as any).gold = o.gold; P.base.tile.growth = o.growth; P.base.slotCopyGrowth = o.slot; };
const OLD = { start: 3, gold: [20, 20, 20, 20], growth: 1.25, slot: 1.5 };
function diff(a: any, b: any, path = '', out: string[] = []): string[] {
  if (out.length >= 25) return out;
  const isObj = (x: any) => !!x && typeof x === 'object' && !Array.isArray(x);
  if (isObj(a) && isObj(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], path ? `${path}.${k}` : k, out); }
  else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return out;
}
const variant = process.argv[2] ?? 'new';
for (const seed of (process.argv[3] ?? '1,2,3,4,5,6').split(',').map(Number)) {
  set(OLD); const old = playGolden(seed, 60);
  // proof: OLD params reproduce the golden
  let ok = true; for (const [w, rec] of Object.entries<any>(golden.seeds[seed].weeks)) for (const k of KINDS) if (hashOf(old.snaps[+w]?.[k]) !== rec.hash[k]) ok = false;
  set(variant === 'start' ? { ...OLD, start: 2 } : variant === 'prices' ? { ...NEW, start: 3 } : NEW);
  const nu = playGolden(seed, 60);
  let first = '';
  outer: for (let w = 1; w <= 60; w++) for (const k of KINDS) { const a = old.snaps[w]?.[k], b = nu.snaps[w]?.[k]; if (hashOf(a) !== hashOf(b)) { first = `week ${w} ${k}\n    ` + diff(a, b).join('\n    '); break outer; } }
  console.log(`seed ${seed} [${variant}] old params reproduce golden: ${ok}; stuck ${nu.stuck}; first diff: ${first || 'none'}`);
}
