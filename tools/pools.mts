// The sample pools' writer (docs/design/samples.md, section 3; E-0478): one Sonnet call per key through the local claude CLI on the
// designer's subscription, plain text out (one item per line), low effort, four calls at once, no AI review pass (the designer,
// 2026-12-09: "just dont have reviews etc"). The specs, one per pool, are in tools/pools/specs.mts. Run from v5:
//   npx tsx ../tools/pools.mts list                          every pool: keys, size, written, merged
//   npx tsx ../tools/pools.mts write <pool|all> [keyRegex] [--tag main] [--effort low] [--first] [--force]
//                                                           --first: only the pool's first key (the pilot)
//   npx tsx ../tools/pools.mts merge <pool|all> [--tag main]  code checks, dedupe, the first `size` kept per key, into the pool's data file
//                                                           (keys with no raw answer keep what the file already holds)
//   npx tsx ../tools/pools.mts show <pool> [n] [keyRegex] [--tag main]   n items per key, spread through the list
//   npx tsx ../tools/pools.mts cost [--tag main]              tokens and the API-price dollars per pool
//   npx tsx ../tools/pools.mts dump <pool> [--tag main] [--uncapped]   every kept item a key as JSON (--uncapped: before the size cap)
// A spec's `drop` file (a reader's drop list) is read before the cap, by show, merge and dump alike.
// Adding a key later (a new archetype, background, foe type…): add it to its data file, then `write <pool> '^<key>$'` and `merge <pool>`
// for every pool keyed by that kind (section 4b).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POOLS, type PoolSpec } from './pools/specs.mts';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RAW0 = 'E-0478-sample-pools-for-v6-every-short-everyday-and-long-pool-writt'; // a spec's `exp` names a later experiment's folder
const args = process.argv.slice(2), flag = (f: string): string | undefined => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const has = (f: string): boolean => args.includes(f);
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--tag', '--effort'].includes(args[i - 1]!)));
const TAG = flag('--tag') ?? 'main', EFFORT = flag('--effort') ?? 'low', NOTHINK = has('--nothink');
const slug = (k: string): string => k.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
const rawDir = (p: PoolSpec): string => join(REPO, 'experiments', p.exp ?? RAW0, 'raw', p.name);
const rawFile = (p: PoolSpec, key: string, tag = TAG): string => join(rawDir(p), tag, `${slug(key)}.json`);
const pools = (name: string | undefined): PoolSpec[] => {
  if (!name) throw new Error('name a pool, or all');
  const xs = name === 'all' ? POOLS : POOLS.filter(p => p.name === name);
  if (!xs.length) throw new Error(`no pool ${name}; pools: ${POOLS.map(p => p.name).join(', ')}`);
  return xs;
};

// ------------------------------------------------------------ the claude CLI (as v5/src/ai/claude.ts, but plain text and no schema)

function claudeBin(): string {
  const local = resolve(homedir(), '.local/bin/claude');
  return process.env.CLAUDE_BIN ?? (existsSync(local) ? local : 'claude');
}
interface Reply { text: string; tokensIn: number; tokensOut: number; ms: number }
function callClaude(system: string, user: string, effort: string, timeoutMs = 1_200_000): Promise<Reply> {
  return new Promise((ok, no) => {
    const env = { ...process.env };
    delete env.ANTHROPIC_API_KEY; // the subscription login, never a paid key
    if (NOTHINK) env.MAX_THINKING_TOKENS = '0';
    const t0 = Date.now();
    const child = spawn(claudeBin(), ['-p', '--model', 'sonnet', '--effort', effort, '--system-prompt', system, '--output-format', 'json', '--tools', '',
      '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'], { cwd: tmpdir(), env, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    const timer = setTimeout(() => { child.kill('SIGTERM'); no(new Error('timed out')); }, timeoutMs);
    child.stdout.on('data', c => { out += c; });
    child.stderr.on('data', c => { err = (err + c).slice(-1500); });
    child.on('close', code => {
      clearTimeout(timer);
      try {
        const j = JSON.parse(out) as { is_error?: boolean; result?: string; usage?: Record<string, number> };
        if (j.is_error || code !== 0) return no(new Error(`claude: ${String(j.result ?? code).slice(0, 300)}`));
        const u = j.usage ?? {};
        ok({ text: j.result ?? '', tokensIn: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), tokensOut: u.output_tokens ?? 0, ms: Date.now() - t0 });
      } catch { no(new Error(`claude: exit ${code} ${err.slice(-300)}`)); }
    });
    child.stdin.end(user);
  });
}

// ------------------------------------------------------------ the code checks (section 3; the review pass's known faults, in code)

/** spoken lines: the figures of speech and the forms of address the E-0477 review dropped most (a rope "bites", "my lord") */
const FIGURATIVE = /\b(bites?|biting|bit me|stings? (?:me|you)|howls? at|whispers? to me|screams? at|sings? to me|groans? at|creaks? at|calling my name|kicked the bucket)\b/i;
const ADDRESS = /\b(my lord|my lady|milord|milady|sir|ma'am|madam|captain|commander|boss)\b/i;
export const norm = (s: string): string => s.toLowerCase().replace(/[^a-z{} ]/g, '').replace(/\s+/g, ' ').trim();

/** one raw line → the clean item, or null with nothing kept */
function clean(p: PoolSpec, key: string, raw: string): { key: string; item: string } | null {
  let l = raw.trim().replace(/^(?:\d+[.)]|[-*•])\s+/, '').trim();
  if (!l || /^#|^```/.test(l)) return null;
  let k = key;
  if (p.tags) { // "tag | item": the item is filed under key/tag
    const m = /^([^|]+?)\s*\|\s*(.+)$/.exec(l);
    if (!m) return null;
    const tag = p.tags(key).find(t => t.toLowerCase() === m[1]!.trim().toLowerCase());
    if (!tag) return null;
    k = `${key}/${tag}`; l = m[2]!.trim();
  }
  if (p.explained) {
    const m = /^(.+?)\s*\|\s*\S.*$/.exec(l);
    if (!m) return null;
    l = m[1]!.trim();
  }
  if (p.json) {
    try {
      const o0 = JSON.parse(l) as Record<string, unknown>, o = p.fields ? Object.fromEntries(p.fields.map(f => [f, o0[f]])) : o0; // stray keys dropped
      return p.check!(o as never, key) ? { key: k, item: JSON.stringify(o) } : null;
    } catch { return null; }
  }
  if (p.unwrap) l = l.replace(p.unwrap(key), '$1').trim();
  l = l.replace(/^["“](.*)["”]$/, '$1').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ');
  const words = l.split(' ').length, [lo, hi] = p.words;
  if (words < lo || words > hi || l.length > p.chars) return null;
  if (/[\d<>*_`\\[\]]/.test(l)) return null;
  for (const s of p.slots ?? []) if (!l.includes(s)) return null;
  if (/\{(?!a\}|b\}|at\}|building\}|region\})[^}]*\}/.test(l)) return null;
  if (p.spoken && (FIGURATIVE.test(l) || ADDRESS.test(l))) return null;
  if (p.check && !p.check(l as never, key)) return null;
  return { key: k, item: l };
}

/** the kept items of one key's raw answer, by item key (a tagged pool files each under key/tag) */
function keptOf(p: PoolSpec, key: string, tag = TAG): { by: Record<string, string[]>; raw: number } | null {
  return keptOfFile(p, key, rawFile(p, key, tag));
}
function keptOfFile(p: PoolSpec, key: string, f: string): { by: Record<string, string[]>; raw: number } | null {
  if (!existsSync(f)) return null;
  const r = JSON.parse(readFileSync(f, 'utf8')) as Reply, by: Record<string, string[]> = {}, seen = new Set<string>();
  const lines = r.text.split('\n').filter(x => x.trim());
  for (const raw of lines) {
    const c = clean(p, key, raw);
    if (!c) continue;
    const n = norm(c.item);
    if (seen.has(n)) continue;
    seen.add(n);
    (by[c.key] ??= []).push(c.item);
  }
  const drop = dropsOf(p); // a reader's drop list (E-0496: the clever lines), read before the cap so the next lines fill in
  for (const k of Object.keys(by)) by[k] = by[k]!.filter(x => !drop.get(k)?.has(norm(x)));
  const cap = p.tags ? Math.ceil(p.size / p.tags(key).length) : p.size;
  if (!has('--uncapped')) for (const k of Object.keys(by)) by[k] = by[k]!.slice(0, cap);
  return { by, raw: lines.length };
}
/** a spec's drop list (`drop`: a JSON file `{ "<item key>": ["line", …] }` in the repo), by item key, the lines normalised */
const DROPS = new Map<string, Map<string, Set<string>>>();
function dropsOf(p: PoolSpec): Map<string, Set<string>> {
  if (!p.drop) return new Map();
  if (!DROPS.has(p.name)) {
    const f = join(REPO, p.drop), j = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) as Record<string, string[]> : {};
    DROPS.set(p.name, new Map(Object.entries(j).map(([k, xs]) => [k, new Set(xs.map(norm))])));
  }
  return DROPS.get(p.name)!;
}

// ------------------------------------------------------------ commands

const cmd = pos[0];
if (cmd === 'list') {
  for (const p of POOLS) {
    const ks = p.keys(), w = ks.filter(k => existsSync(rawFile(p, k.key))).length;
    console.log(`${p.name.padEnd(16)} ${p.kind.padEnd(8)} ${String(ks.length).padStart(4)} keys × ${p.size}  written ${w}  → ${p.out}`);
  }
} else if (cmd === 'write') {
  const only = pos[2] ? new RegExp(pos[2], 'i') : null;
  const jobs = pools(pos[1]).flatMap(p => (has('--first') ? p.keys().slice(0, 1) : p.keys())
    .filter(k => (!only || only.test(k.key)) && (has('--force') || !existsSync(rawFile(p, k.key)))).map(k => ({ p, k })));
  console.log(`${jobs.length} calls, effort ${EFFORT}, tag ${TAG}`);
  let next = 0, done = 0;
  const work = async (): Promise<void> => {
    while (next < jobs.length) {
      const { p, k } = jobs[next++]!, f = rawFile(p, k.key), ask = Math.ceil(p.size * (p.over ?? 1.15));
      mkdirSync(dirname(f), { recursive: true });
      // a writer that stops short (it happens with thinking off: "I realize I'm drifting…") is asked again, up to three times; the fullest answer stays
      const had = existsSync(f) ? Object.values(keptOfFile(p, k.key, f)!.by).reduce((a, x) => a + x.length, 0) : -1; // --force never swaps a fuller answer for a worse one
      let best = had, spent = { tokensIn: 0, tokensOut: 0 };
      for (let tries = 0; tries < 3; tries++) {
        try {
          const r = await callClaude(p.system, p.user(k, ask), EFFORT), tmp = `${f}.try`;
          spent = { tokensIn: spent.tokensIn + r.tokensIn, tokensOut: spent.tokensOut + r.tokensOut };
          writeFileSync(tmp, JSON.stringify({ pool: p.name, key: k.key, effort: NOTHINK ? 'none' : EFFORT, ask, user: p.user(k, ask), ...r }));
          const kept = keptOfFile(p, k.key, tmp)!, n = Object.values(kept.by).reduce((a, x) => a + x.length, 0);
          if (n > best) { best = n; renameSync(tmp, f); }
          console.log(`${p.name} ${k.key}: ${n} kept of ${kept.raw} (asked ${ask}); ${r.tokensIn} in, ${r.tokensOut} out, ${Math.round(r.ms / 1000)} s${tries ? ` (try ${tries + 1})` : ''} (${done + 1}/${jobs.length})`);
          if (best >= p.size * 0.6) break;
        } catch (e) { console.log(`${p.name} ${k.key} failed: ${String(e).slice(0, 200)}`); }
      }
      if (best >= 0 && existsSync(f)) { const r = JSON.parse(readFileSync(f, 'utf8')) as Record<string, unknown>; writeFileSync(f, JSON.stringify({ ...r, spentIn: spent.tokensIn, spentOut: spent.tokensOut })); }
      done++;
    }
  };
  await Promise.all(Array.from({ length: 4 }, work));
} else if (cmd === 'merge') {
  for (const p of pools(pos[1])) {
    const file = join(REPO, p.out), pool: Record<string, string[] | unknown[]> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
    let changed = 0;
    const short: string[] = [];
    for (const k of p.keys()) {
      const kept = keptOf(p, k.key);
      if (!kept) continue;
      for (const [ik, xs] of Object.entries(kept.by)) {
        pool[ik] = p.json ? xs.map(x => JSON.parse(x) as unknown) : xs;
        const want = p.tags ? Math.ceil(p.size / p.tags(k.key).length) : p.size;
        if (xs.length < want * 0.9) short.push(`${ik} ${xs.length}`);
      }
      changed++;
    }
    const order = p.keys().flatMap(k => Object.keys(pool).filter(x => x === k.key || x.startsWith(`${k.key}/`)));
    const sorted = Object.fromEntries([...order, ...Object.keys(pool).filter(x => !order.includes(x))].map(x => [x, pool[x]]));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(sorted, null, 1) + '\n');
    console.log(`${p.name}: ${changed} keys merged, ${Object.keys(sorted).length} in ${p.out}${short.length ? `; under 90%: ${short.join(', ')}` : ''}`);
  }
} else if (cmd === 'show') {
  const p = pools(pos[1])[0]!, n = Number(pos[2] ?? 20), only = pos[3] ? new RegExp(pos[3], 'i') : null;
  for (const k of p.keys().filter(k => !only || only.test(k.key))) {
    const kept = keptOf(p, k.key);
    if (!kept) continue;
    for (const [ik, xs] of Object.entries(kept.by)) {
      console.log(`\n## ${ik} (${xs.length} kept of ${kept.raw} lines)`);
      const step = Math.max(1, Math.floor(xs.length / n));
      for (let i = 0; i < xs.length && i / step < n; i += step) console.log(`- ${xs[i]}`);
    }
  }
} else if (cmd === 'dump') { // every kept item a key as JSON (with --uncapped: before the size cap; what a reader is given)
  const p = pools(pos[1])[0]!, all: Record<string, string[]> = {};
  for (const k of p.keys()) Object.assign(all, keptOf(p, k.key)?.by ?? {});
  console.log(JSON.stringify(all, null, 1));
} else if (cmd === 'cost') {
  let ti = 0, to = 0;
  for (const p of POOLS) {
    const dir = join(rawDir(p), TAG);
    if (!existsSync(dir)) continue;
    let i = 0, o = 0, items = 0, calls = 0;
    for (const f of readdirSync(dir)) {
      if (!f.endsWith('.json')) continue;
      const r = JSON.parse(readFileSync(join(dir, f), 'utf8')) as Reply & { key: string; spentIn?: number; spentOut?: number };
      i += r.spentIn ?? r.tokensIn; o += r.spentOut ?? r.tokensOut; calls++;
      items += Object.values(keptOf(p, r.key)?.by ?? {}).reduce((a, x) => a + x.length, 0);
    }
    ti += i; to += o;
    const usd = (i * 2 + o * 10) / 1e6, all = p.keys().length;
    console.log(`${p.name.padEnd(16)} ${calls} calls, ${items} kept, ${i} in, ${o} out, ${(o / Math.max(items, 1)).toFixed(1)} out/item, $${usd.toFixed(2)}; all ${all} keys ≈ $${(usd / calls * all).toFixed(2)}`);
  }
  console.log(`total ${ti} in, ${to} out, $${((ti * 2 + to * 10) / 1e6).toFixed(2)} (Sonnet at $2 / $10 per million)`);
} else console.log('commands: list, write, merge, show, cost (see the head of this file)');
