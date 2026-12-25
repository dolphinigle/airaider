// v5's own ladder for the mock -> play/ladder.js. Run: ~/airaider/1/v5/node_modules/.bin/tsx mock/ladder.mts
import { rung, rungManpower, boxRungs } from '../../../v5/src/engine/base/ladder.ts';
import { P } from '../../../v5/src/engine/params.ts';
import { itemLabel } from '../../../v5/src/engine/inventory/index.ts';
import fs from 'node:fs';
const S = P.prestige.standings, card = (label: string, kind: string, star: number) => ({ label: label.replace(/ \d½?★.*| ½★.*| \((?!.*skill).*$/, '').replace(/ \(.*$/, ''), rar: /\((\w+\+*),/.exec(label)?.[1] ?? null, kind, star });
const starOf = (t: string) => { const m = /(\d)(½)?★/.exec(t); return m ? Number(m[1]) + (m[2] ? .5 : 0) : 0; };
const steps = P.prestige.ladder.rungs.map((_, k) => {
  const r = rung(k), t = S.findIndex(x => x[0] === k + 1), main = r.item ? itemLabel(r.item) : r.text.split(' + ')[0]!;
  const cards = [r.kind === 'item' ? card(main, r.item!.kind + (('form' in r.item! && r.item!.form) ? ':' + r.item!.form : ''), starOf(main)) : { label: r.kind === 'box' ? 'Lootbox' : r.kind === 'relicUnknown' ? 'Relic' : r.kind === 'captive' ? 'Captive' : 'Recruit', rar: null, kind: r.kind, star: r.star }, ...(r.extra ?? []).map(x => { const l = itemLabel(x); return card(l, x.kind + ('form' in x && x.form ? ':' + x.form : ''), starOf(l)); })];
  return { at: r.at, mp: rungManpower(k) ? 1 : 0, tier: t > 0 ? t + 1 : 0, cards };
});
for (const b of boxRungs()) { const c = { label: 'Lootbox', rar: null, kind: 'box', star: b.star }, x = steps.find(q => q.at === b.at); if (x) x.cards.push(c); else steps.push({ at: b.at, mp: 0, tier: 0, cards: [c] }); }
steps.sort((a, b) => a.at - b.at);
fs.writeFileSync(new URL('play/ladder.js', import.meta.url), `const NAMES=${JSON.stringify(S.map(x => x[1]))},LOCKED=${JSON.stringify(P.prestige.ladder.lockedTiers ?? P.prestige.lockedTiers)},STEPS=${JSON.stringify(steps)};\n`);
const kinds = new Map(); for (const s of steps) for (const c of s.cards) kinds.set(c.kind + '|' + c.label, [c.rar, c.star]); console.log([...kinds]);
