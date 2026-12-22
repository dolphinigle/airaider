import { writeFileSync, readdirSync } from 'node:fs';
const V = '/home/irvan/airaider/3/v5/';
const { e0429Input, json, RAW } = await import(V + 'test/unitart/helpers.ts');
const { dealSuggestions } = await import(V + 'src/unitart/deal.ts');
const { renderWrite, renderPoses } = await import(V + 'src/unitart/write.ts');
const d0 = json('deals/firoz.json'), base = e0429Input('firoz', d0), out: Record<string, unknown> = {};
const cases = { bow: { styles: ['Bow'], weapon: 'yew longbow', battle: ['Ranged'] }, gun: { styles: ['Firearm'], weapon: 'brass blunderbuss', battle: ['Ranged'] }, hammer: { styles: ['Two-handed heavy'], weapon: 'iron maul', battle: ['Melee'] }, wolf: { styles: ['Natural weapons'], weapon: 'claws and fangs', battle: ['Melee'] }, holy: { styles: ['Holy'], weapon: 'sun censer', battle: ['Spirit'] }, whip: { styles: ['Single weapon'], weapon: 'bullwhip', battle: ['Melee'] } };
for (const [k, v] of Object.entries(cases)) { const inp = { ...base, ...v }, d = dealSuggestions(inp, 7); out[k + '-look'] = renderWrite(inp, d); out[k + '-pose'] = renderPoses(inp, d, { look: 'warm rogue: a grinning caravan guard', body: 'a lean build', clothes: k === 'hammer' ? 'a dented steel breastplate over a red shirt, grey trousers' : 'a loose indigo robe, a sash, sandals', gear: `a ${v.weapon}` }); }
writeFileSync(process.argv[2]!, JSON.stringify(out, null, 1)); console.log(Object.keys(out));
