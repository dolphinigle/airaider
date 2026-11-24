// node stats.mjs > stats.md : the designer's summary of the enemy table (D-1103 point 293: statistics and a few samples, not the whole table)
import fs from 'node:fs'
import path from 'node:path'
const dir = path.dirname(new URL(import.meta.url).pathname)
const q = JSON.parse(fs.readFileSync(path.join(dir, 'quotas.json'), 'utf8'))
const types = q.types || q
const tdir = path.join(dir, 'table')
const tally = (rows, f) => { const m = {}; for (const r of rows) { const k = f(r); if (k == null || k === '') continue; m[k] = (m[k] || 0) + 1 } return Object.entries(m).sort((a, b) => b[1] - a[1]) }
const fmt = (e, n) => e.map(([k, v]) => `${k} ${v}`).slice(0, n || 99).join(', ')
const pct = (e, tot) => e.map(([k, v]) => `${k} ${Math.round(100 * v / tot)}%`).join(', ')
const all = []
const out = []
out.push('# Enemy table statistics (E-0403)', '')
out.push('| type | rows | members (normal+boss) | people / monsters | men / women | peoples | top persona families |', '|---|---|---|---|---|---|---|')
for (const slug of Object.keys(types)) {
  const f = path.join(tdir, slug + '.json')
  if (!fs.existsSync(f)) { out.push(`| ${slug} | missing | | | | | |`); continue }
  const rows = JSON.parse(fs.readFileSync(f, 'utf8'))
  rows.forEach(r => (r._slug = slug)); all.push(...rows)
  const mem = (types[slug].members || []).map(m => { const n = m[0]; const a = rows.filter(r => r.member === n); return `${n} ${a.filter(r => r.rank === 'normal').length}+${a.filter(r => r.rank === 'boss').length}` }).join('; ')
  const ppl = rows.filter(r => r.people)
  const men = ppl.filter(r => r.gender === 'man').length
  out.push(`| ${types[slug].name || slug} | ${rows.length} | ${mem} | ${ppl.length} / ${rows.length - ppl.length} | ${men} / ${ppl.length - men} | ${fmt(tally(ppl, r => r.race), 5)} | ${fmt(tally(rows, r => r.archetype_family), 3)} |`)
}
const ppl = all.filter(r => r.people), mon = all.filter(r => !r.people)
const men = ppl.filter(r => r.gender === 'man'), wom = ppl.filter(r => r.gender === 'woman')
out.push('', `## The whole table: ${all.length} rows`, '')
out.push(`- People ${ppl.length} (${men.length} men, ${wom.length} women), monsters ${mon.length}.`)
out.push(`- Men's builds: ${pct(tally(men, r => r.build), men.length)} (mercs: hunk 35, bara 31, musclegut 13, bear 8, lean 5, mature 4, slender 3).`)
out.push(`- Women's builds: ${pct(tally(wom, r => r.build), wom.length)} (mercs: curvy 37, slender 27, voluptuous 23, athletic 10, thick 2).`)
out.push(`- Peoples: ${fmt(tally(ppl, r => r.race), 30)}.`)
out.push(`- People's persona families: ${fmt(tally(ppl, r => r.archetype_family))}.`)
out.push(`- Monsters' persona families: ${fmt(tally(mon, r => r.archetype_family))}.`)
out.push(`- Monster tones: ${fmt(tally(mon, r => r.tone))}.`)
out.push(`- Clothing families (people): ${fmt(tally(ppl, r => r.clothing_family))}.`)
const smiles = all.filter(r => /smil|grin/i.test(r.expression || ''))
out.push(`- Smiles and grins in the expression: ${smiles.length} (${smiles.map(r => `${r._slug} ${r.archetype} ${r.rank}: "${r.expression}"`).join('; ')}).`)
const h = (rk) => { const a = all.filter(r => r.rank === rk).map(r => r.height_cm).sort((x, y) => x - y); return `${a[0]}-${a[a.length - 1]} cm, median ${a[a.length >> 1]}` }
out.push(`- Heights: normal ${h('normal')}; boss ${h('boss')}.`)
const ratios = []
for (const r of all.filter(r => r.rank === 'boss')) { const n = all.find(x => x._slug === r._slug && x.archetype === r.archetype && x.rank === 'normal'); if (n) ratios.push(r.height_cm / n.height_cm) }
ratios.sort((a, b) => a - b)
out.push(`- Boss / normal height: ${ratios[0]?.toFixed(2)}-${ratios[ratios.length - 1]?.toFixed(2)}, median ${ratios[ratios.length >> 1]?.toFixed(2)}.`)
out.push(`- Expressions, most common words: ${fmt(tally(all.flatMap(r => (r.expression || '').toLowerCase().match(/[a-z]{4,}/g) || []).map(w => ({ w })), r => r.w), 15)}.`)
fs.writeFileSync(path.join(dir, 'stats.md'), out.join('\n') + '\n')
console.log(out.join('\n'))
