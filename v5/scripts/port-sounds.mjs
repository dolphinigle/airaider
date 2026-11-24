// Port E-0405's sound effects (D-1103 points 294-305) into the GUI: node scripts/port-sounds.mjs
// Reads experiments/E-0405-*/sounds.json (75 events, one take each) and writes src/web/audio/sounds.json (compact; never hand-edit it):
// per event its file, its pitch and volume ranges and whether it loops. The place beds and weather loops need no table: ambience.json's
// files are amb/<LOCATION dir>/1.ogg and amb/<weather kind>/1.ogg, so the names amb:<dir> and wx:<kind> find them (audio/table.ts).
// The audio itself stays outside git (/home/irvan/airaider-assets/sound/picked; the GUI serves it at sound/, v5/public/sound).

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), REPO = join(HERE, '..', '..');
const exp = readdirSync(join(REPO, 'experiments')).find(d => d.startsWith('E-0405-'));
if (!exp) throw new Error('E-0405 not found');
const rows = JSON.parse(readFileSync(join(REPO, 'experiments', exp, 'sounds.json'), 'utf8'));
const out = {};
for (const r of rows) {
  if (out[r.event]) throw new Error(`${r.event}: more than one take (the game plays one take per event)`);
  out[r.event] = { file: r.file, pitch: r.vary.pitch, volume: r.vary.volume, ...(r.loop ? { loop: true } : {}) };
}
const text = '{\n' + Object.entries(out).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}\n';
writeFileSync(join(HERE, '..', 'src', 'web', 'audio', 'sounds.json'), text);
console.log(`${Object.keys(out).length} events -> src/web/audio/sounds.json`);
