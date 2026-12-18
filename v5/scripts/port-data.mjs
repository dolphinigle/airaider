// npm run port-data: port the v5 design pages' data into clean JSON for the engine.
//   docs/production-chains.html → src/engine/data/ledger.json   (PLAN, DEFAULT, BLD: goods, needs, dreads, Quarters, toggles, materials, building cards)
//   docs/research-mock.html     → src/engine/data/research.json  (research tree, building trees)
//   docs/design/foe-archetypes.artifact.html → src/engine/data/foes.json (foe abilities, archetypes, enemy types)
// How: take each page's inline <script>, cut out the top-level declarations we need (consts and the helpers they call,
// found by name and ended by a bracket scanner that skips strings and comments), evaluate only those in a node:vm
// sandbox with a stub document/window (no render code runs), then normalize positional arrays into named fields.
// Field meanings: src/engine/data/README.md. The pages stay the source; rerun this after they change.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const DOCS = resolve(here, '../../docs');
const OUT = resolve(here, '../src/engine/data');
const warnings = [];
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

// ---------- extraction ----------
function scriptOf(file) {
  const html = readFileSync(resolve(DOCS, file), 'utf8');
  const m = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(x => !/\bsrc=/.test(x[0]));
  if (!m.length) throw new Error(`${file}: no inline <script>`);
  return m.map(x => x[1]).join('\n;\n');
}

/** Index just past the end of the statement starting at `start`: balanced brackets, strings, template literals and comments skipped. */
function statementEnd(src, start) {
  let depth = 0, i = start;
  const isFn = /^function\b/.test(src.slice(start));
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) return src.length; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i) + 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      const q = c; i++;
      while (i < src.length && src[i] !== q) { if (src[i] === '\\') i++; i++; } // template ${} with nested backticks is not expected in data
      i++; continue;
    }
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') { depth--; if (depth === 0 && isFn && c === '}') return i + 1; }
    else if (depth === 0 && c === ';') return i + 1;
    else if (depth === 0 && c === '\n' && !isFn) {
      // ASI: a top-level line break ends `const X = ...` when the next non-blank line doesn't continue the expression
      const rest = src.slice(i + 1).trimStart();
      if (/^(const|let|var|function|class|\/\/|\/\*|$)/.test(rest) || /^[A-Za-z_$][\w$]*\s*(\(|\.|=[^=>])/.test(rest)) {
        const before = src.slice(start, i).trimEnd();
        if (!/[,([{=+\-*/?:.&|]$/.test(before)) return i;
      }
    }
    i++;
  }
  return src.length;
}

/** The source of the named top-level declarations (const/let/var/function), in page order. */
function declarations(src, names, page) {
  const found = [];
  for (const name of names) {
    const re = new RegExp(`^(?:const|let|var)\\s+${name}\\s*=|^function\\s+${name}\\s*\\(`, 'm');
    const m = re.exec(src);
    if (!m) { warn(page, `declaration ${name} not found`); continue; }
    found.push({ name, at: m.index, text: src.slice(m.index, statementEnd(src, m.index)) });
  }
  return found.sort((a, b) => a.at - b.at);
}

function stubDom() {
  const any = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => '' : any), apply: () => any, construct: () => any, set: () => true });
  return { document: any, window: any, location: { hash: '' }, history: any };
}

/** Evaluate the named declarations of a page; returns { name: value }. */
function load(file, names) {
  const src = scriptOf(file);
  const decls = declarations(src, names, file);
  const code = decls.map(d => d.text).join('\n') + `\n;({ ${decls.map(d => d.name).join(', ')} })`;
  return vm.runInNewContext(code, stubDom(), { filename: file, timeout: 2000 });
}
// vm values come from another realm: JSON round-trip makes them plain (and turns Infinity into null, handled below)
const plain = v => JSON.parse(JSON.stringify(v, (_, x) => (x === Infinity ? 'Infinity' : x)));

// ---------- production-chains.html → ledger.json (D-1135, D-1136: the page's real-game tables PLAN, DEFAULT and BLD) ----------
// PLAN: every good, its tier, its recipes (OR of AND lists; null = gathered) and its maker. DEFAULT: the default company's need goods,
// Quarters' fixed goods and pools, the toggles, the building materials and their lines, notMade. BLD: every building card (D-1135).
const P = plain(load('production-chains.html', ['PLAN', 'PERISHABLE', 'DEFAULT', 'BLD']));
const PC = 'production-chains.html';
// D-1103 point 1786: the buildings the page designs ahead of the game (DEFAULT.notBuilt) stay out, with their toggles
{ const off = new Set(P.DEFAULT.notBuilt ?? []); P.DEFAULT.toggles = P.DEFAULT.toggles.filter(x => !off.has(x[0])); for (const g of P.BLD) g[2] = g[2].filter(c => !off.has(c[0])); }
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);

// the goods: one entry a good, its one maker (PLAN lists each good once)
const goods = [], known = new Set(), tierOf = {}, makerOf = {};
for (const [building, , list] of P.PLAN) for (const [name, tier, recipes, why] of list) {
  if (known.has(name)) warn(PC, `good "${name}" listed twice in PLAN`);
  known.add(name); tierOf[name] = tier; makerOf[name] = building;
  goods.push({
    name, tier, raw: !recipes, ...(P.PERISHABLE.includes(name) ? { perishable: true } : {}), ...(P.DEFAULT.notMade.includes(name) ? { notMade: true } : {}),
    // gathered: a gatherer's good (fed or not: the Pasture's milk eats vegetables or grain); a workshop's good is made
    sources: [{ building, gathered: false, recipes: recipes ?? [], note: why ?? '', flagged: false }],
  });
}
const BLD_CARDS = P.BLD.flatMap(([category, , list]) => list.map(c => [category, ...c]));
const GATHERERS = new Set(BLD_CARDS.filter(c => c[0] === 'Gatherers').map(c => c[1]));
for (const g of goods) g.sources[0].gathered = GATHERERS.has(g.sources[0].building);
for (const g of P.PERISHABLE) if (!known.has(g)) warn(PC, `PERISHABLE "${g}" is not a good`);

// the needs (D-1103 points 590-596): merc needs 1/3/3/3 (Quarters its four fixed goods), thrall needs 2/4/4/4; a row [good, label?]
const needRows = tiers => Object.entries(tiers).flatMap(([t, items]) => items.map(([good, label]) => ({ tier: +t, label: cap(label ?? good), goods: [good] })));
const needs = {}, dreads = {};
for (const [k, tiers] of Object.entries(P.DEFAULT.needs)) {
  if (k.startsWith("Thralls' ")) dreads[k.slice("Thralls' ".length)] = needRows(tiers);
  else needs[k] = needRows(tiers);
}
// Quarters' pools (points 538-540, 594-595): each merc's own 2 goods a tier at T2-T4, picked from the tier's fixed pool
const quarters = { picks: 1, // D-1103 point 982: one own pick a tier (was 2)
  pools: Object.fromEntries(Object.entries(P.DEFAULT.luxPool).map(([t, gs]) => [t, gs])) };
const toggles = P.DEFAULT.toggles.map(([building, tier, label, good]) => ({ building, tier, label, good }));

// the need buildings (the page's NEED_OF): their T1 goods come with Build, every later need good is a toggle at its tier
const NEED_OF = { 'Mess Hall': 'Food', Tavern: 'Drink', Bathhouse: 'Hygiene', Laundry: 'Clothing', Infirmary: 'Medicine', 'Common Room': 'Entertainment',
  Dormitory: 'Quarters', 'Thrall Mess': 'Food', 'Discipline Yard': 'Discipline', 'Captive Yard': 'Wellbeing' };
const THRALL_BLD = new Set(['Thrall Mess', 'Discipline Yard', 'Captive Yard']);

const categories = [], buildings = [];
for (const [category, note] of P.BLD) categories.push({ name: category, note });
for (const [category, name, status, jobs, build, opens, specials, bonus, cardNote] of BLD_CARDS) {
  const made = P.PLAN.find(([b]) => b === name)?.[2] ?? null;
  const needKey = NEED_OF[name], rows = needKey ? (THRALL_BLD.has(name) ? dreads : needs)[needKey] : null;
  if (needKey && !rows) warn(PC, `${name}: no goods for its need ${needKey}`);
  if (made && !known.has(build)) warn(PC, `${name}: its Build good "${build}" is not one of its goods`);
  const upgrades = [];
  if (made) for (const [g, t] of [...made].sort((x, y) => x[1] - y[1])) if (g !== build) upgrades.push({ kind: 'yield', name: g, tier: t, good: g });
  // D-1103 points 1349, 1356: a merc need's second T1 item opens by a T1 purchase at its building, Food's fruit too (point 1361, the designer:
  // "no its bought by default, it shouldnt be"; was both with the Mess Hall's Build, point 1356)
  const withBuild = r => r.tier > 1 ? false : THRALL_BLD.has(name) || rows.filter(x => x.tier === 1).indexOf(r) === 0;
  if (rows) for (const r of rows) if (!withBuild(r)) upgrades.push({ kind: 'toggle', name: r.label, tier: r.tier, consumes: r.goods });
  for (const x of toggles.filter(x => x.building === name)) upgrades.push({ kind: 'toggle', name: x.label, tier: x.tier, consumes: [x.good] });
  for (const [label, t] of specials) upgrades.push({ kind: 'special', name: label, tier: t });
  upgrades.sort((x, y) => x.tier - y.tier); // each tier's upgrades together, the page's order within a tier
  buildings.push({
    category, name, status,
    jobs: jobs.map(([n, skill, max, at]) => ({ name: n, skill, slots: max === 0 ? null : max, note: at || '' })),
    base: { goods: made ? [build] : rows ? rows.filter(withBuild).flatMap(r => r.goods) : [], text: made ? '' : build },
    opens: opens ?? null,
    upgrades,
    prestigeBonus: bonus || '',
    note: cardNote || '',
  });
}

// the building materials (FT-048, D-1136): by line and half-tier (D-1165: T1, T1.5 ... T4.5), every listed material required, the WP split evenly
const materialLines = Object.fromEntries(Object.entries(P.DEFAULT.materialLines).map(([line, l]) => [line, { buildings: l.buildings, halves: l.halves }]));
const buildMaterials = Object.fromEntries(P.DEFAULT.materials);

// checks (the page's own, plus the port's)
const cardOf = new Map(buildings.map(b => [b.name, b]));
const refs = [
  ...goods.flatMap(g => g.sources.flatMap(s => s.recipes.flat().map(i => [i, `recipe of ${g.name}`]))),
  ...Object.entries({ ...needs, ...Object.fromEntries(Object.entries(dreads).map(([k, v]) => [`Thralls' ${k}`, v])) }).flatMap(([k, rows]) => rows.flatMap(r => r.goods.map(g => [g, `${k} T${r.tier} ${r.label}`]))),
  ...Object.values(quarters.pools).flat().map(g => [g, 'Quarters pool']),
  ...toggles.map(x => [x.good, `${x.building} T${x.tier} ${x.label}`]),
  ...Object.keys(buildMaterials).map(g => [g, 'materials']),
  ...Object.values(materialLines).flatMap(l => l.halves.flat().map(g => [g, 'materialLines'])),
];
for (const [g, where] of refs) if (!known.has(g)) warn(PC, `"${g}" (${where}) is not a defined good`);
for (const x of toggles) if (!cardOf.has(x.building)) warn(PC, `toggle ${x.label}: no building ${x.building}`);
for (const l of Object.values(materialLines)) for (const b of l.buildings ?? []) if (!cardOf.has(b)) warn(PC, `materialLines: no building ${b}`);
for (const g of goods) for (const r of g.sources[0].recipes) for (const i of r) if (tierOf[i] > g.tier && !(g.name === 'iron' && i === 'coal'))
  warn(PC, `${g.name} (T${g.tier}) has input ${i} (T${tierOf[i]})`); // point 596: iron's ore + coal recipe is the one exception
for (const b of buildings) for (const u of b.upgrades) if (u.kind === 'toggle') for (const g of u.consumes)
  if ((tierOf[g] ?? 0) > u.tier) warn(PC, `${b.name} T${u.tier} toggle ${u.name} consumes ${g} (T${tierOf[g]})`);

const ledger = {
  source: 'docs/production-chains.html',
  goods, needs, dreads, quarters, toggles, buildMaterials, materialLines, notMade: P.DEFAULT.notMade,
  categories, buildings,
};

// ---------- research-mock.html → research.json ----------
// withPrestige / genericTree are the page's functions: run them, so the port matches what the page shows (D-0307)
const RF = load('research-mock.html', ['RESEARCH', 'BTREE', 'withPrestige', 'genericTree']);
const R = plain({ RESEARCH: RF.RESEARCH });
const RM = 'research-mock.html';
const unInf = v => (v === 'Infinity' ? null : v);
function parseCost(text) {
  const out = { gold: 0, prestige: 0, goods: {} };
  let parsed = !!text;
  for (const part of String(text).split(/\s*[+·]\s*/).filter(Boolean)) {
    let m;
    if ((m = /^(\d+)g$/.exec(part))) out.gold += +m[1];
    else if ((m = /^◆\s*(\d+)\s*Prestige$/.exec(part))) out.prestige += +m[1];
    else if ((m = /^(\d+)\s+(.+)$/.exec(part))) { out.goods[m[2]] = +m[1]; if (!known.has(m[2])) warn(RM, `cost good "${m[2]}" is not a defined good`); }
    else parsed = false;
  }
  return parsed ? out : null;
}
const normNode = ([id, parent, label, subtitle, kind, cost, x = {}]) => {
  x = x ?? {};
  const node = {
    id, parent, label, subtitle, kind,
    costText: cost, cost: parseCost(cost),
    prestigeBase: x.pbase ?? null, // D-0307: the Prestige a non-Build node uses (tier 6, slot 2, other 3); costText is then its materials
    owned: !!x.owned, count: x.count ?? null, max: x.max === undefined ? 1 : unInf(x.max), step: x.step ?? null, // max: null = unlimited
    prestige: !!x.prestige, note: x.note ?? '',
  };
  return node;
};
const sections = Object.entries(R.RESEARCH).map(([name, s]) => ({
  name, note: s.note, ramp: !!s.ramp,
  nodes: s.nodes.map(([id, parent, subtitle, start, any]) => ({ id, parents: parent == null ? [] : [].concat(parent), subtitle, start: !!start, ...(any === 'any' ? { anyParent: true } : {}) })),
}));
const trees = Object.fromEntries(Object.keys(RF.BTREE).map(b => [b, plain(RF.withPrestige(RF.BTREE[b])).map(normNode)]));
const genericTree = plain(RF.withPrestige(RF.genericTree('{building}', '{subtitle}'))).map(normNode);

const rIds = sections.flatMap(s => s.nodes.map(n => n.id));
for (const s of sections) for (const n of s.nodes) for (const p of n.parents) if (!s.nodes.some(x => x.id === p) && !(n.anyParent && rIds.includes(p))) warn(RM, `${s.name}: ${n.id}'s parent ${p} is not in the section`);
for (const id of rIds) if (!cardOf.has(id)) warn(RM, `research node ${id} has no building card in production-chains`);
for (const b of buildings) if (!rIds.includes(b.name)) warn(RM, `building ${b.name} has no research node`);
for (const [b, t] of Object.entries(trees)) {
  for (const n of t) if (n.parent && !t.some(x => x.id === n.parent)) warn(RM, `${b} tree: ${n.id}'s parent ${n.parent} missing`);
  for (const n of t) if (n.cost == null && n.costText) warn(RM, `${b} tree: cost "${n.costText}" not parsed (kept as costText)`);
}
const research = { source: 'docs/research-mock.html', sections, trees, genericTree };

// ---------- design/foe-archetypes.artifact.html → foes.json (D-1103 points 89-152; the build spec E-0387) ----------
// AB: the abilities (each part [label, %/s, worth]); CLS: the sixteen archetypes by class; MERC: the mercs' pools by class; TYPES: the 36 enemy types (D-1218) and their leanings.
// Where a part's %/s is per archetype (Mark "77 / 76", Rally's damage in its rule text), the page names each archetype's number in
// words ("a Witch 77, a Hexer 76"): read them as `byArch` (the archetype's damage %/s), so no number is typed here.
const FA = 'design/foe-archetypes.artifact.html';
const F = plain(load(FA, ['AB', 'CLS', 'TYPES', 'MERC']));
const perArch = text => Object.fromEntries([...String(text).matchAll(/\ban? ([A-Z][A-Za-z ]+?) (\d+(?:\.\d+)?)\b/g)].map(m => [m[1], +m[2]]));
const abilities = Object.fromEntries(Object.entries(F.AB).map(([id, a]) => {
  const parts = a.p.map(([label, pct, worth]) => ({ label, pct: typeof pct === 'number' ? pct : null, worth: typeof worth === 'number' ? worth : null }));
  const byArch = typeof a.p[0][1] === 'string' ? perArch(a.p[0][0]) : /an? [A-Z][A-Za-z ]+ \d+ damage/.test(a.r) ? perArch(a.r) : null;
  const scale = /× \(1 \+ ([\d.]+) ×/.exec(a.r); // Berserk and Execute: × (1 + 0.9 × the share of HP lost)
  if (parts[0].pct == null && !byArch) warn(FA, `${id}: no damage %/s`);
  return [id, { name: a.n, rule: a.r, parts, ...(byArch ? { byArch } : {}), ...(scale ? { scale: +scale[1] } : {}) }];
}));
const CLASS = { melee: 'Melee', ranged: 'Ranged', magic: 'Magic', spirit: 'Spirit' };
const archetypes = F.CLS.flatMap(c => c.a.map(a => ({ name: a.n, cls: CLASS[c.k], role: a.role, ranks: a.rk, hp: a.hp, pool: a.pool, job: a.job })));
for (const a of archetypes) for (const id of a.pool) if (!abilities[id]) warn(FA, `${a.name}: pool ability ${id} not in AB`);
for (const t of F.TYPES) for (const a of archetypes) if (!(t.lean[a.name] >= 1)) warn(FA, `${t.name}: no lean for ${a.name}`);
// MERC: the mercs' pools by class (D-1103 point 166); a merc's own per-user worths (Rally, Inspire) are `byArch.Merc`
for (const [cls, pool] of Object.entries(F.MERC)) for (const id of pool) if (!abilities[id]) warn(FA, `${cls} mercs: pool ability ${id} not in AB`);
for (const [id, a] of Object.entries(abilities)) if (a.byArch && Object.values(F.MERC).some(p => p.includes(id)) && a.byArch.Merc == null) warn(FA, `${id}: a merc pool ability priced by user, with no "a Merc N"`);
const foes = { source: `docs/${FA}`, abilities, archetypes, mercPools: F.MERC, types: F.TYPES };

// ---------- write ----------
// The pages cite their records ("(D-0427)", "upgrade (D-0799):"); the game shows this text to the player, who never sees a record
// id, so every string value loses its ids here: an id alone in brackets drops with the brackets, "(D-0574: the one Magic building)"
// keeps its words, a bare id drops. Keys never change.
const ID = String.raw`\b[DE]-\d{4}(?:\s*(?:\.\.|to)\s*[DE]-\d{4})?(?:\s+items?\s+\d+(?:\s*(?:,|and)\s*\d+)*)?\b`;
// D-1103's points cited in brackets ("(points 290, 876)", "(point 557)") are record ids too; a bare "point" in a sentence is left
const IN_BRACKETS = String.raw`(?:${ID}|\bpoints?\s+\d+(?:\s*(?:,|and|-|–)\s*\d+)*\b)`;
function noRecordIds(t) {
  if (!/\b[DE]-\d{4}\b|\(([^()]*\s)?points?\s+\d/.test(t)) return t;
  return t
    .replace(/\s*\(([^()]*)\)/g, (all, inner) => {
      if (!new RegExp(IN_BRACKETS).test(inner)) return all;
      const rest = inner.replace(new RegExp(`${IN_BRACKETS}\\s*:\\s*`, 'g'), '').replace(new RegExp(`(?:\\s*[,;]\\s*)?${IN_BRACKETS}`, 'g'), '').replace(/^\s*[,;]\s*/, '').trim();
      return rest ? ` (${rest})` : '';
    })
    .replace(new RegExp(`\\s*${ID}`, 'g'), '');
}
const clean = v => (typeof v === 'string' ? noRecordIds(v) : Array.isArray(v) ? v.map(clean) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)])) : v);
mkdirSync(OUT, { recursive: true });
const write = (f, j) => writeFileSync(resolve(OUT, f), JSON.stringify(clean(j), null, 1) + '\n');
write('ledger.json', ledger);
write('research.json', research);
write('foes.json', foes);

console.log(`ledger.json    ${buildings.length} buildings in ${categories.length} categories · ${goods.length} goods (${goods.filter(g => g.raw).length} gathered) · ${Object.keys(needs).length} needs · ${Object.keys(dreads).length} dreads · ${toggles.length} toggles`);
console.log(`research.json  ${sections.length} sections · ${rIds.length} research nodes · ${Object.keys(trees).length} building trees (${Object.values(trees).reduce((a, t) => a + t.length, 0)} nodes) + generic tree (${genericTree.length})`);
console.log(`foes.json      ${Object.keys(abilities).length} abilities · ${archetypes.length} archetypes · ${F.TYPES.length} enemy types`);
if (warnings.length) { console.log(`\n${warnings.length} data notes:`); for (const w of warnings) console.log('  - ' + w); }
