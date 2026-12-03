// E-0441: every recipe key of every multi-recipe good resolves (look.ts tileImg) to a file. cd v5 && npx tsx ../experiments/E-0441-*/check.mts
import { existsSync } from 'node:fs';
import { JOBS, GOODS } from '../../v5/src/engine/data';
import { tileKeys } from '../../v5/src/engine/base/tiles';
import { tileImg } from '../../v5/src/web/look';
let n = 0, miss = 0;
for (const b of Object.keys(JOBS)) for (const g of Object.keys(GOODS)) {
  const ks = tileKeys(b, g); if (ks.length < 2) continue;
  for (const k of ks) { n++; const p = tileImg(b, k); const ok = !!p && p.includes('--') && existsSync(`public/${p}`); if (!ok) { miss++; console.log('MISSING', b, k, p); } }
}
console.log(`${n} recipe keys, ${miss} without their own picture`);
