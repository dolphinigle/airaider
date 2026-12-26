// what each good is made of, from v5 -> mock/recipes.json. From v5/: npx tsx ../experiments/E-0687-*/mock/recipes.mts
import * as D from '../../../v5/src/engine/data'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const o: any = {}; for (const [k, v] of Object.entries((D as any).GOODS) as any) { const r = v.sources?.[0]?.recipes?.[0]; if (r) o[k] = r; } fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'recipes.json'), JSON.stringify(o)); console.log(Object.keys(o).length);
