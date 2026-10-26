// Seed search (designer, 2026-10-27): campaign seeds whose starting squad has a merc matching every filter; rolls only the squad, not the campaign.

import { startingSquad } from '../engine/index';

const list = (v?: string): string[] => (v ? v.split(',').map(x => x.trim().toLowerCase()).filter(Boolean) : []);

/** seeds --star 4 --race wolfkin --gender man --skill Two-handed --talent STR --trait Strong [--from 1] [--to 1000000] [--n 10] */
export function seedSearch(flags: Record<string, string>): void {
  const star = Number(flags.star ?? 0), race = flags.race?.toLowerCase(), gender = flags.gender?.toLowerCase();
  const skills = list(flags.skill), talents = list(flags.talent), traits = list(flags.trait);
  const from = Number(flags.from ?? 1), to = Number(flags.to ?? 1_000_000), want = Number(flags.n ?? 10);
  let found = 0, seed = from;
  const t0 = Date.now();
  for (; seed <= to && found < want; seed++) {
    for (const u of startingSquad(seed)) {
      const i = u.career!.info, battle = i.battle.filter(b => b.from === 1);
      if (i.star < star || (race && i.race !== race) || (gender && i.gender !== gender)) continue;
      if (!skills.every(s => battle.some(b => b.name.toLowerCase() === s))) continue;
      if (!talents.every(t => i.talents.some(x => x.toLowerCase() === t))) continue;
      if (!traits.every(t => i.traits.some(x => x.toLowerCase() === t))) continue;
      found++;
      console.log(`seed ${seed}: ${u.name} ${i.star}★ ${i.gender} ${i.race} · ${battle.map(b => `${b.name} ${b.star}★`).join(' / ')} · talents ${i.talents.join('+')} · ${Object.entries(u.stats ?? {}).map(([k, v]) => `${k} ${v}`).join(' ')} · ${i.traits.join(', ')}`);
    }
  }
  console.log(`${found} found in seeds ${from}–${seed - 1} (${Math.round((Date.now() - t0) / 1000)}s)`);
}
