// npm run port-data: port the v5 design pages' data into clean JSON for the engine.
//   docs/production-chains.html → src/engine/data/ledger.json   (goods, needs, dreads, Prestige toggles, building cards)
//   docs/battle-abilities.html  → src/engine/data/abilities.json (battle skills and their abilities)
//   docs/research-mock.html     → src/engine/data/research.json  (research tree, building trees)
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

// ---------- production-chains.html → ledger.json ----------
const P = plain(load('production-chains.html', ['GATHER', 'MAKE', 'BUILD_MATERIALS', 'GOOD_TIER', 'NEEDS', 'TERROR', 'PRESTIGE', 'job', 'needCard', 'BUILDINGS']));
const PC = 'production-chains.html';

const gather = P.GATHER.map(([building, skill, list]) => ({
  building, skill,
  goods: list.map(([name, note, flagged, recipes]) => ({ name, recipes: recipes ?? [], note: note ?? '', flagged: !!flagged })),
}));
const make = P.MAKE.map(([building, skill, list]) => ({
  building, skill,
  goods: list.map(([name, recipes, note, flagged]) => ({ name, recipes: recipes ?? [], note: note ?? '', flagged: !!flagged })),
}));

// the goods index, merged the way the page merges them: one entry per good, every building that makes it
const goodsMap = new Map();
for (const [list, gathered] of [[gather, true], [make, false]]) for (const b of list) for (const g of b.goods) {
  const x = goodsMap.get(g.name) ?? { name: g.name, tier: P.GOOD_TIER[g.name] ?? null, raw: false, sources: [] };
  if (gathered && !g.recipes.length) x.raw = true;
  x.sources.push({ building: b.building, gathered, recipes: g.recipes, note: g.note, flagged: g.flagged });
  goodsMap.set(g.name, x);
}
const goods = [...goodsMap.values()];
const known = new Set(goodsMap.keys());

const tierList = (tiers, owner) => Object.entries(tiers).flatMap(([t, items]) =>
  items.map(([label, gs]) => ({ tier: +t, label, goods: gs })));
const needs = Object.fromEntries(Object.entries(P.NEEDS).map(([k, v]) => [k, tierList(v, k)]));
const dreads = Object.fromEntries(Object.entries(P.TERROR).map(([k, v]) => [k, tierList(v, k)]));
const prestige = Object.fromEntries(Object.entries(P.PRESTIGE).map(([b, tiers]) =>
  [b, Object.entries(tiers).map(([t, [label, good]]) => ({ tier: +t, label, goods: [good] }))]));

const UPGRADE = { y: 'yield', t: 'toggle', s: 'special' };
const normJob = j => ({ name: j.name, skill: j.skill, slots: j.max === 0 ? null : j.max, note: j.at || '' });
const categories = [], buildings = [];
for (const [category, note, list] of P.BUILDINGS) {
  categories.push({ name: category, note });
  for (const [name, status, j, base, baseText, ups, bonus, cardNote] of list) {
    buildings.push({
      category, name, status,
      jobs: (Array.isArray(j) ? j : j ? [j] : []).map(normJob),
      base: { goods: base, text: baseText },
      upgrades: ups.map(u => {
        const kind = UPGRADE[u[0]];
        if (!kind) warn(PC, `${name}: unknown upgrade kind ${u[0]}`);
        if (kind === 'yield') return { kind, name: u[1], tier: u[2], good: u[1] };
        if (kind === 'toggle') return { kind, name: u[1], tier: u[2], consumes: u[3] };
        return { kind, name: u[1], tier: u[2] };
      }),
      prestigeBonus: bonus || '',
      note: cardNote || '',
    });
  }
}

// checks (the page's own, plus cross-checks between its tables)
const refs = [
  ...goods.flatMap(g => g.sources.flatMap(s => s.recipes.flat().map(i => [i, `recipe of ${g.name}`]))),
  ...Object.entries({ ...needs, ...dreads, ...prestige }).flatMap(([k, rows]) => rows.flatMap(r => r.goods.map(g => [g, `${k} T${r.tier} ${r.label}`]))),
  ...buildings.flatMap(b => [...b.base.goods.map(g => [g, `${b.name} base`]),
    ...b.upgrades.flatMap(u => u.kind === 'yield' ? [[u.good, `${b.name} yield`]] : u.kind === 'toggle' ? u.consumes.map(g => [g, `${b.name} toggle ${u.name}`]) : [])]),
  ...Object.keys(P.BUILD_MATERIALS).map(g => [g, 'BUILD_MATERIALS']),
  ...Object.keys(P.GOOD_TIER).map(g => [g, 'GOOD_TIER']),
];
for (const [g, where] of refs) if (!known.has(g)) warn(PC, `"${g}" (${where}) is not a defined good`);
for (const g of goods) if (g.tier == null) warn(PC, `good "${g.name}" has no GOOD_TIER`);
for (const b of buildings) for (const u of b.upgrades) if (u.kind === 'toggle') for (const g of u.consumes)
  if ((P.GOOD_TIER[g] ?? 0) > u.tier) warn(PC, `${b.name} T${u.tier} toggle ${u.name} consumes ${g} (T${P.GOOD_TIER[g]})`);
// a producing building's goods (GATHER/MAKE) vs its card (base + yield upgrades)
const cardOf = new Map(buildings.map(b => [b.name, b]));
for (const p of [...gather, ...make]) {
  const card = cardOf.get(p.building);
  if (!card) { warn(PC, `GATHER/MAKE building ${p.building} has no card`); continue; }
  const onCard = new Set([...card.base.goods, ...card.upgrades.filter(u => u.kind === 'yield').map(u => u.good)]);
  const inTable = new Set(p.goods.map(g => g.name));
  const onlyTable = [...inTable].filter(g => !onCard.has(g)), onlyCard = [...onCard].filter(g => !inTable.has(g));
  if (onlyTable.length) warn(PC, `${p.building}: makes ${onlyTable.join(', ')} in GATHER/MAKE but not on its card`);
  if (onlyCard.length) warn(PC, `${p.building}: card yields ${onlyCard.join(', ')} not in GATHER/MAKE`);
}
for (const b of buildings) for (const u of b.upgrades) if (u.kind === 'yield' && (P.GOOD_TIER[u.good] ?? 0) !== u.tier)
  warn(PC, `${b.name}: yield ${u.good} unlocks at T${u.tier}, GOOD_TIER says T${P.GOOD_TIER[u.good]}`);
for (const [g, t] of Object.entries(P.BUILD_MATERIALS)) if (P.GOOD_TIER[g] !== t)
  warn(PC, `BUILD_MATERIALS ${g} T${t} vs GOOD_TIER T${P.GOOD_TIER[g]} (different frames: build-cost guide vs first use)`);

const ledger = {
  source: 'docs/production-chains.html',
  goods, gather, make,
  buildMaterials: P.BUILD_MATERIALS,
  needs, dreads, prestige,
  categories, buildings,
};

// ---------- battle-abilities.html → abilities.json ----------
const A = plain(load('battle-abilities.html', ['MODS', 'DMG', 'SKILLS']));
const BA = 'battle-abilities.html';
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const modOf = shape => { const m = A.MODS.find(x => x.key === shape); if (!m) warn(BA, `shape "${shape}" has no foe mod`); return m?.mod ?? null; };
const skills = A.SKILLS.map(([skill, damageType, passive, abs]) => {
  if (!(damageType in A.DMG)) warn(BA, `${skill}: damage type ${damageType} unknown`);
  return {
    id: slug(skill), skill, damageType, passive,
    abilities: abs.map(([name, effect, cooldown, worth, shapes, tags]) => {
      const pct = parseFloat(effect);
      if (Number.isNaN(pct)) warn(BA, `${skill} / ${name}: effect does not start with a %/s number`);
      return {
        id: `${slug(skill)}/${slug(name)}`, name, effect, cooldown, worth,
        pctPerSec: pct, pctPerUse: Math.round(pct * cooldown),
        shapes, answeredBy: [...new Set(shapes.map(modOf).filter(Boolean))], tags,
      };
    }),
  };
});
for (const s of skills) {
  const want = s.skill === 'Animal Companion' ? 5 : 3;
  if (s.abilities.length !== want) warn(BA, `${s.skill} has ${s.abilities.length} abilities (expected ${want})`);
  const dup = s.abilities.map(a => a.id).filter((x, i, xs) => xs.indexOf(x) !== i);
  if (dup.length) warn(BA, `${s.skill}: duplicate ability ids ${dup.join(', ')}`);
}
const abilities = {
  source: 'docs/battle-abilities.html',
  damageTypes: Object.keys(A.DMG),
  shapeMods: A.MODS.map(m => ({ shape: m.key, mod: m.mod })),
  skills,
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
  nodes: s.nodes.map(([id, parent, subtitle, start]) => ({ id, parents: parent == null ? [] : [].concat(parent), subtitle, start: !!start })),
}));
const trees = Object.fromEntries(Object.keys(RF.BTREE).map(b => [b, plain(RF.withPrestige(RF.BTREE[b])).map(normNode)]));
const genericTree = plain(RF.withPrestige(RF.genericTree('{building}', '{subtitle}'))).map(normNode);

const rIds = sections.flatMap(s => s.nodes.map(n => n.id));
for (const s of sections) for (const n of s.nodes) for (const p of n.parents) if (!s.nodes.some(x => x.id === p)) warn(RM, `${s.name}: ${n.id}'s parent ${p} is not in the section`);
for (const id of rIds) if (!cardOf.has(id)) warn(RM, `research node ${id} has no building card in production-chains`);
for (const b of buildings) if (!rIds.includes(b.name)) warn(RM, `building ${b.name} has no research node`);
for (const [b, t] of Object.entries(trees)) {
  for (const n of t) if (n.parent && !t.some(x => x.id === n.parent)) warn(RM, `${b} tree: ${n.id}'s parent ${n.parent} missing`);
  for (const n of t) if (n.cost == null && n.costText) warn(RM, `${b} tree: cost "${n.costText}" not parsed (kept as costText)`);
}
const research = { source: 'docs/research-mock.html', sections, trees, genericTree };

// ---------- write ----------
mkdirSync(OUT, { recursive: true });
const write = (f, j) => writeFileSync(resolve(OUT, f), JSON.stringify(j, null, 1) + '\n');
write('ledger.json', ledger);
write('abilities.json', abilities);
write('research.json', research);

const nAb = skills.reduce((a, s) => a + s.abilities.length, 0);
console.log(`ledger.json    ${buildings.length} buildings in ${categories.length} categories · ${goods.length} goods (${goods.filter(g => g.raw).length} gathered) · ${Object.keys(needs).length} needs · ${Object.keys(dreads).length} dreads · ${Object.keys(prestige).length} Prestige buildings`);
console.log(`abilities.json ${skills.length} skills · ${nAb} abilities · ${abilities.shapeMods.length} shape→mod pairs`);
console.log(`research.json  ${sections.length} sections · ${rIds.length} research nodes · ${Object.keys(trees).length} building trees (${Object.values(trees).reduce((a, t) => a + t.length, 0)} nodes) + generic tree (${genericTree.length})`);
if (warnings.length) { console.log(`\n${warnings.length} data notes:`); for (const w of warnings) console.log('  - ' + w); }
