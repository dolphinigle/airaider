#!/usr/bin/env node
// The gate before drawing (docs/design/tables.md "Before anything is drawn"; D-1103 point 2831 and the one after it).
// Every script that draws from a table calls it first and stops when it fails:  node tools/art-gate.mjs <experiment folder> <picture id>
// It reads <folder>/art-table.json:
//   { "table": "file.json",                       a JSON list: EVERY row of the table, each { id, concept, artConcept }
//     "reader": "who read it, when, what was mended",
//     "approved": { "point": 1234, "words": "the designer's own words" },          the designer saw the full table
//     "pilot": { "ids": ["a", "b"], "point": 1234, "words": "..." } }               only these may be drawn before that; at most 30
//     "part": { "ids": [...], "point": 1234, "words": "..." }                      a part the designer ordered by name once the FULL table is written and read; nothing outside it
// The words must stand in that point of D-1103, so an approval cannot be made up.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
const [dir, id] = process.argv.slice(2), root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const stop = why => { console.error(`ART GATE, not drawn (${id ?? 'no id'}): ${why}. See docs/design/tables.md "Before anything is drawn".`); process.exit(1) }
if (!dir || !id) stop('usage: art-gate.mjs <experiment folder> <picture id>')
const file = path.join(dir, 'art-table.json'); if (!fs.existsSync(file)) stop('there is no art-table.json, so no art concept table')
const g = JSON.parse(fs.readFileSync(file, 'utf8')), dec = path.join(root, 'docs/decisions')
const log = fs.readFileSync(path.join(dec, fs.readdirSync(dec).find(f => f.startsWith('D-1103-'))), 'utf8')
const said = (a, what) => {
  if (!a?.point || !(a.words?.trim().length > 1)) stop(`${what} has no words of the designer`)
  const p = log.split(/\n(?=\d+\. )/).find(t => t.startsWith(`${a.point}. `)); if (!p?.includes(a.words)) stop(`${what}: the words are not in D-1103 point ${a.point}`)
}
if (g.pilot?.ids?.includes(id)) { if (g.pilot.ids.length > 30) stop('a pilot is at most 30 pictures'); said(g.pilot, 'the pilot'); process.exit(0) }
if (!g.table) stop('the full table is not there and this picture is not in a pilot')
const rows = JSON.parse(fs.readFileSync(path.join(dir, g.table), 'utf8')), empty = rows.filter(r => !r.concept?.trim() || !r.artConcept?.trim())
if (!rows.length || empty.length) stop(`${empty.length} of ${rows.length} rows have no art concept`)
if (!g.reader?.trim()) stop('nobody has read the art concepts')
if (g.part?.ids?.includes(id)) { said(g.part, 'this part of the table'); process.exit(0) }
said(g.approved, 'the full table')
