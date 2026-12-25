// cd ~/airaider/1/v5 && npx tsx <here>/items.mts > <here>/mock/items.json : every item of every need (tier, v6's name from E-0648 upgrades.txt, its goods, comes with the building or is bought), and v5's tables
import fs from 'node:fs'; import path from 'node:path';
const R = path.resolve(import.meta.dirname, '../..'), E: any = await import(R + '/v5/src/engine/index.ts'), D: any = await import(R + '/v5/src/engine/data/index.ts'), PP: any = await import(R + '/v5/src/engine/params.ts');
const up = fs.readFileSync(path.join(R, 'experiments', fs.readdirSync(R + '/experiments').find(x => x.startsWith('E-0648'))!, 'upgrades.txt'), 'utf8'), V6: any = {}; let b = '';
for (const l of up.split('\n')) { if (l.startsWith('= ')) b = l.slice(2).trim(); else { const c = l.split('|').map(x => x.trim()); if (c.length === 4 && c[0] !== 'gold') V6[`${b}|${c[1].toLowerCase()}`] = c[2] === '=' ? c[1] : c[2]; } }
const out: any = { needs: {}, dreads: {}, morale: E.P.morale.forLevel, terror: PP.terrorTable(), defiance: E.P.captives?.defiance ?? null, names: V6 };
for (const [k, L] of [['needs', D.NEEDS], ['dreads', D.DREADS]] as any) for (const n of L) out[k][n] = { building: D.NEED_BUILDING[n], items: E.needItems(n).map((i: any) => ({ t: i.tier, n: i.label, node: i.node, goods: i.goods })) };
console.log(JSON.stringify(out));
