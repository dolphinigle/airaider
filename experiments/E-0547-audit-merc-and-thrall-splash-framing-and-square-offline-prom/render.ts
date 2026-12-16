import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { specFor } from '../../v6/tools/merc-looks/prepare.ts';
import { INSET_LAYOUT, offlinePrompts } from '../../v6/tools/merc-looks/prompts.ts';
import { render, THRALL_GEAR } from '../../v6/tools/thrall-looks/prepare.ts';
import { OPAQUE_SPLASH, splashPrompt } from '../../v5/src/unitart/prompts.ts';
const out = join(dirname(fileURLToPath(import.meta.url)), 'raw');
const mercs = JSON.parse(readFileSync('v6/tools/merc-looks/looks.json', 'utf8'));
const thralls = JSON.parse(readFileSync('v6/tools/thrall-looks/looks.json', 'utf8'));
const mercId = 'northerner-man/nature-2';
const thrallId = 'catkin-man/thrall-melee-2';
const merc = specFor(mercId, mercs[mercId]);
const inset = { ...merc, _offlineArtLayout: INSET_LAYOUT } as const;
const stage = process.argv[2];
for (const [kind, prompt] of Object.entries({
  merc: offlinePrompts({ ...inset, _offlineSplashDelivery: OPAQUE_SPLASH }),
  thrall: render(thralls[thrallId], THRALL_GEAR),
  live: { splash: splashPrompt(merc) },
  historical: offlinePrompts(inset),
})) {
  for (const part of ['splash', 'sheet'] as const) {
    if (!(part in prompt)) continue;
    const value = (prompt as Record<string, string>)[part]!;
    const filename = join(out, `${kind}-${part}-${stage}.txt`);
    writeFileSync(filename, value + '\n');
    console.log(filename, value.trim().split(/\s+/u).length);
  }
}
