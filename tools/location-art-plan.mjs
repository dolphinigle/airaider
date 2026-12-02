// Retable the LOCATION image definitions and render the existing room/curio prompts for Codex.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const design = path.join(root, 'docs/design');
const run = path.join(root, '.enemy-art-run', 'locations');
const load = (f) => JSON.parse(readFileSync(f, 'utf8'));
const findExp = (id) => {
  const dir = readdirSync(path.join(root, 'experiments')).find((d) => d.startsWith(id + '-'));
  assert(dir, `Missing experiment ${id}`);
  return path.join(root, 'experiments', dir);
};
const e398 = findExp('E-0398');
const { roomPrompt, curioSheetPrompt, sheetHasCharacter } = await import(path.join(e398, 'prompts3.mjs'));
const styleStrip = path.join(findExp('E-0393'), 'style-ref.png');
const coverage = load(path.join(design, 'location-coverage.json'));
const input = load(path.join(e398, 'curios', 'input.json'));
const preview = process.argv.includes('--preview');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[c]);

const restore = new Set(['wilderness/bandits', 'stronghold/vampires']);
const scopes = [];
const tasks = [];
for (const row of coverage.locations) {
  const isDraft = row.status === 'draft';
  if (!isDraft && !restore.has(row.id)) continue;
  const relative = isDraft ? `location-concepts/${row.id}.json` : `curios/out/${row.id}.json`;
  const source = path.join(isDraft ? design : e398, relative);
  if (preview && !existsSync(source)) continue;
  const definition = load(source);
  const hints = isDraft ? definition : input[row.type].find((candidate) => candidate.enemy === row.enemy);
  assert(hints, `No room hints for ${row.id}`);
  assert.equal(definition.enemy, row.enemy);
  assert.equal(definition.locationType, row.type);

  const start = tasks.length;
  for (const [i, room] of definition.rooms.entries()) {
    const name = `room-${slug(room.name)}`;
    tasks.push({ cell: row.id, kind: 'room', id: `${row.id}/${name}`, name, cover: room.cover, refs: [],
      prompt: 'Wide 16:9 landscape room background. ' + roomPrompt(definition, room, i === 0, hints.signs, hints.line, i),
      output: [name + '.png'] });
  }
  for (let i = 0; i < definition.curios.length; i += 2) {
    const a = definition.curios[i], b = definition.curios[i + 1];
    const name = `curios-${String(i / 2 + 1).padStart(2, '0')}`;
    tasks.push({ cell: row.id, kind: 'curios', id: `${row.id}/${name}`, name,
      refs: sheetHasCharacter(a, b) ? [styleStrip] : [],
      prompt: 'Square sheet with four equal cells. ' + curioSheetPrompt(a, b, row.type),
      output: [a, b].filter(Boolean).flatMap((item) =>
        ['closed', 'open'].map((state) => `curio-${slug(item.name)}-${state}.png`)) });
  }
  const images = tasks.length - start;
  scopes.push({ ...row, definition, hints, images, path: path.relative(design, source) });
}
const draftCount = scopes.filter((s) => s.status === 'draft').length;
if (!preview) assert.equal(draftCount, 130, 'Check all 130 concept drafts before making the image manifest');
assert.equal(new Set(tasks.map((j) => j.id)).size, tasks.length, 'Repeated image job id');

function card(row) {
  const { definition: d, hints, type, enemy, images } = row;
  const cells = [
    ['Terrain', type], ['Founder', enemy], ['Look', hints.line], ['Signs', hints.signs], ['Lair', hints.lair],
    ['Biome', d.biome ?? row.biome], ['Hosts', (d.enemies ?? row.hosts ?? []).join(', ')],
  ];
  return `<details><summary><strong>${html(d.location)}</strong> <span>${html(enemy)} · ${d.rooms.length} rooms · ${d.curios.length} curios · ${images} images</span></summary>
    <dl>${cells.filter(([, value]) => value).map(([label, value]) => `<dt>${label}</dt><dd>${html(value)}</dd>`).join('')}</dl>
    <details><summary>Room images</summary><table><thead><tr><th>Room</th><th>Art direction</th><th>Cover and roles</th></tr></thead><tbody>${d.rooms.map((r) =>
      `<tr><td>${html(r.name)}</td><td>${html(r.look)}</td><td>${html([r.cover, ...r.hosts].join(' · '))}</td></tr>`).join('')}</tbody></table></details>
    <details><summary>Curio images</summary><table><thead><tr><th>Curio</th><th>Unopened</th><th>Opened</th><th>Holds and skills</th></tr></thead><tbody>${d.curios.map((c) =>
      `<tr><td>${html(c.name)}</td><td>${html(c.look)}</td><td>${html(c.opened)}</td><td>${html([...c.holds, ...c.skills].join(' · '))}</td></tr>`).join('')}</tbody></table></details>
    </details>`;
}
const sections = coverage.locationTypes.map(({ name, slug: key }) => {
  const cells = scopes.filter((x) => x.type === name && x.status === 'draft');
  return cells.length ? `<section id="${key}"><h2>${html(name)}</h2>${cells.map(card).join('')}</section>` : '';
});
const nav = coverage.locationTypes.filter(({ name }) => scopes.some((x) => x.status === 'draft' && x.type === name))
  .map(({ name, slug: key }) => `<a href="#${key}">${html(name)}</a>`).join('');
const page = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quest LOCATION image concepts</title><style>
:root{color-scheme:light dark}body{font:16px/1.5 system-ui;background:Canvas;color:CanvasText;max-width:1250px;margin:30px auto;padding:0 18px}
h1,h2{line-height:1.14}nav{display:flex;flex-wrap:wrap;gap:8px 16px}section{margin:1.9rem 0}
details{border:1px solid GrayText;border-radius:7px;margin:.5rem 0;padding:.5rem .7rem}
summary{cursor:pointer}summary span{color:GrayText;margin-left:.35rem}dl{display:grid;grid-template-columns:auto 1fr;gap:.15rem .75rem}
dd{margin:0}dt{font-weight:650}table{border-collapse:collapse}td,th{padding:.5rem;text-align:left;border-bottom:1px solid GrayText;vertical-align:top}
@media(max-width:650px){td,th{font-size:.84rem;padding:.25rem}}
</style><main>
<h1>Quest LOCATION image concepts</h1>
<p>${draftCount} of 130 new sites · ${tasks.filter(t=>t.kind==='room').length} room images · ${tasks.filter(t=>t.kind==='curios').length} curio sheets, including two existing site restorations.</p>
<nav>${nav}</nav>${sections.join('')}
<section><h2>Existing sites with missing art</h2>${scopes.filter((s)=>s.status!=='draft').map(card).join('')}</section>
</main></html>`;
mkdirSync(run, { recursive: true });
if (preview) {
  writeFileSync(path.join(run, 'concept-preview.html'), page);
} else {
  writeFileSync(path.join(design, 'location-image-plan.artifact.html'), page);
  const pending = path.join(run, `jobs-${randomUUID()}.json`);
  writeFileSync(pending, JSON.stringify(tasks) + '\n');
  renameSync(pending, path.join(run, 'jobs.json'));
}
console.log(`${draftCount} new LOCATIONs, ${scopes.length - draftCount} restorations, ${tasks.length} image prompts`);
if (tasks.length) {
  const words = tasks.map((t) => t.prompt.split(/\s+/).length);
  console.log(`${Math.min(...words)}–${Math.max(...words)} words per prompt`);
}
