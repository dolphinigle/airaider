// `bench --baseline <commit>` (bench.ts header): the bench of another commit's v5/, run once and cached. The key is the commit's
// v5 tree hash (commits that leave v5/ alone share it) plus the run's args; the cache is experiments/.bench-cache/ in the main
// checkout (shared by every worktree; gitignored; BENCH_CACHE overrides it). A miss extracts `git archive <commit> v5` beside it,
// links this tree's node_modules, runs that tree's own bench (with --jobs when it has them), keeps report.txt and dump.json.
import { execSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { QUICK } from './bench';

const V5 = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const git = (args: string): string => execSync(`git ${args}`, { cwd: V5, encoding: 'utf8' }).trim();

export interface BenchArgs { seeds: number; from: number; weeks: number; sets?: string; profile?: string; ignore: boolean; jobs: number; quick: boolean }

export function baselineBench(commit: string, a: BenchArgs, dump?: string): void {
  const root = process.env.BENCH_CACHE ?? join(dirname(resolve(V5, git('rev-parse --git-common-dir'))), 'experiments/.bench-cache');
  const sha = git(`rev-parse --verify ${commit}^{commit}`), tree = git(`rev-parse ${sha}:v5`);
  // --quick is its parts, each cached on its own (an old tree knows no --quick); the reports print in a row, the dumps join
  const parts = (a.quick ? QUICK : [a]).map(p => cached(root, sha, tree, ['--seeds', String(p.seeds), '--from', String(p.from), '--weeks', String(p.weeks), ...(a.sets ? ['--set', a.sets] : []), ...(a.profile ? ['--profile', a.profile] : []), ...(a.ignore ? ['--ignore'] : [])], a.jobs));
  console.log(`baseline ${sha.slice(0, 8)} (v5 tree ${tree.slice(0, 8)}), cached in ${parts.join(' ')}`);
  console.log(parts.map(d => readFileSync(join(d, 'report.txt'), 'utf8').trimEnd()).join('\n\n'));
  if (dump) writeFileSync(dump, JSON.stringify(parts.flatMap(d => JSON.parse(readFileSync(join(d, 'dump.json'), 'utf8')) as unknown[])));
}

/** One bench run of a commit, from the cache or run now (--jobs left out of the key: the output is the same at any --jobs). */
function cached(root: string, sha: string, tree: string, args: string[], jobs: number): string {
  const dir = join(root, `${tree.slice(0, 12)}-${createHash('sha1').update(args.join(' ')).digest('hex').slice(0, 8)}`);
  if (existsSync(join(dir, 'dump.json'))) return dir;
  const work = `${dir}.work-${process.pid}`;
  mkdirSync(work, { recursive: true });
  try {
    execSync(`git archive ${sha} v5 | tar -x -C ${JSON.stringify(work)}`, { cwd: resolve(V5, "..") }); // the pathspec is from the repo root
    symlinkSync(realpathSync(join(V5, 'node_modules')), join(work, 'v5/node_modules'));
    const j = readFileSync(join(work, 'v5/src/cli/main.ts'), 'utf8').includes('flags.jobs') ? ['--jobs', String(jobs)] : [];
    console.error(`baseline: cache miss, running ${sha.slice(0, 8)}'s bench ${[...args, ...j].join(' ')} (once)`);
    const r = spawnSync(process.execPath, [...process.execArgv, 'src/cli/main.ts', 'bench', ...args, ...j, '--dump', join(work, 'dump.json')], { cwd: join(work, 'v5'), encoding: 'utf8', maxBuffer: 1 << 28 });
    if (r.status !== 0) throw new Error(`baseline bench failed (${r.status}): ${r.stderr || r.stdout}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'report.txt'), r.stdout);
    writeFileSync(join(dir, 'meta.json'), JSON.stringify({ commit: sha, tree, args, made: new Date().toISOString() }, null, 1));
    renameSync(join(work, 'dump.json'), join(dir, 'dump.json'));
  } finally { rmSync(work, { recursive: true, force: true }); }
  return dir;
}
