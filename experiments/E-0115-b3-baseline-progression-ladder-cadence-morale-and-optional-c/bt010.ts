// E-0115 (BT-010): what waiting for a stronger forger buys, read off the engine's forgePreview (the shown expected Craftsmanship and its sd).
// For a Material of each star, the roster's best Smithing set from threshold - 4 to threshold + 6, three drafts: unaimed into an
// affinity Type (the auto-player's usual forge), aimed at a leaning Skill 1 star, and off-affinity aimed at a non-leaning Skill 2 stars.
// From v5/: npx tsx ../experiments/E-0115-…/bt010.ts
import { newGame, forgePreview, P } from '../../v5/src/engine/index';
import type { GameState } from '../../v5/src/engine/types';
const s0: GameState = newGame({ seed: 1 });
const m = s0.roster.mercs[0]!;
const out: string[] = [];
for (const star of [2, 3, 4, 5]) {
  const th = Math.min(P.forge.threshold.max, Math.round(P.forge.threshold.perStar * star + P.forge.threshold.plus));
  for (const draft of [
    { name: 'unaimed, affinity Type', type: 'Tool', skill: null, stars: 1 },
    { name: 'aimed at a leaning Skill 1*', type: 'Tool', skill: 'Smithing', stars: 1 },
    { name: 'off-affinity, non-leaning Skill 2*', type: 'Equipment', skill: 'Doctor', stars: 2 },
  ] as const) {
    const row: string[] = [];
    for (let d = -4; d <= 6; d += 2) {
      const lv = Math.max(1, th + d);
      const s = structuredClone(s0) as GameState;
      s.roster.materials = [{ id: 'g1', name: 'test', star, level: 10, qualities: [], affinities: ['Tool'], leans: ['Smithing'], text: '' } as never];
      const mm = s.roster.mercs.find(x => x.id === m.id)!;
      for (const x of s.roster.mercs) for (const k of ['Smithing', 'Tailoring'] as const) if (x.skills[k]) x.skills[k]!.level = 1;
      mm.skills.Smithing = { ...(mm.skills.Smithing ?? { star: 1, xp: 0 }), level: lv } as never;
      mm.skills.Tailoring = { ...(mm.skills.Tailoring ?? { star: 1, xp: 0 }), level: lv } as never;
      const p = forgePreview(s, { material: 'g1', type: draft.type, skill: draft.skill, stars: draft.stars } as never);
      row.push(p ? `${d >= 0 ? '+' : ''}${d}: ${p.expected.toFixed(2)}±${p.sd.toFixed(2)}` : `${d}: -`);
    }
    out.push(`${star}* (threshold ${th}) ${draft.name.padEnd(36)} ${row.join('  ')}`);
  }
}
console.log('best skill minus threshold: expected Craftsmanship ± sd\n' + out.join('\n'));
