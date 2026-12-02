// Run the original enemy concept and pose checkers on the live three-rank table.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';

const root = fileURLToPath(new URL('../', import.meta.url));
const experiments = path.join(root, 'experiments');
const experiment = (id) => fs.readdirSync(experiments).find(name => name.startsWith(id + '-'));
const old = experiment('E-0403');
const newer = experiment('E-0432');
const source = path.join(experiments, newer);
const data = JSON.parse(fs.readFileSync(path.join(root, 'docs/design/enemy-concepts-data.json'), 'utf8'));

function updateRosterSize(checks) {
  // The old tool expects two ranks and uses 32 as the unrestricted member cap.
  const substitutions = [
    ['rows.length !== 32', 'rows.length !== 48'],
    ['rows, want 32', 'rows, want 48'],
    ["['normal', 'boss']", "['normal', 'elite', 'boss']"],
    ["role === 'minor' ? 5 : 32", "role === 'minor' ? 5 : 48"],
  ];
  for (const [before, after] of substitutions) {
    assert.equal(checks.split(before).length, 2, `E-0432 checker changed at ${before}`);
    checks = checks.replace(before, after);
  }
  return checks;
}

assert.equal(data.types.length, 35);
assert.equal(data.arch.length, 16);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'airaider-enemy-check-'));
try {
  const verify = path.join(tmp, newer);
  const original = path.join(tmp, old);
  for (const dir of [path.join(verify, 'table'), path.join(verify, 'poses'), path.join(original, 'table')])
    fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(experiments, old, 'quotas.json'), path.join(original, 'quotas.json'));
  for (const file of ['quotas-g1.json', 'quotas-g2.json', 'quotas-g3.json', 'd1218-pairs.json', 'pose-check.mjs'])
    fs.copyFileSync(path.join(source, file), path.join(verify, file));
  fs.writeFileSync(path.join(verify, 'check.mjs'), updateRosterSize(fs.readFileSync(path.join(source, 'check.mjs'), 'utf8')));

  for (const { id, rows } of data.types) {
    const concepts = [], poses = [];
    for (const { held, poses: pose, splash, ...row } of rows) {
      concepts.push(row);
      poses.push({ name: row.name, rank: row.rank, archetype: row.archetype, held, poses: pose, ...(splash && { splash }) });
    }
    for (const elite of concepts.filter(row => row.rank === 'elite')) {
      const normal = concepts.find(row => row.rank === 'normal' && row.archetype === elite.archetype);
      const boss = concepts.find(row => row.rank === 'boss' && row.archetype === elite.archetype);
      assert(normal && boss, `${id}/${elite.archetype}: missing another rank`);
      assert(normal.height_cm < elite.height_cm && elite.height_cm < boss.height_cm, `${elite.name}: elite height outside the other ranks`);
      for (const other of [normal, boss]) {
        assert.notEqual(elite.people ? elite.clothes : elite.details, elite.people ? other.clothes : other.details,
          `${elite.name}: repeats the ${other.rank} silhouette details`);
      }
    }
    fs.writeFileSync(path.join(verify, 'table', id + '.json'), JSON.stringify(concepts));
    fs.writeFileSync(path.join(verify, 'poses', id + '.json'), JSON.stringify(poses));
  }
  for (const [label, file] of [['Concepts', 'check.mjs'], ['Poses', 'pose-check.mjs']]) {
    const worker = new Worker(path.join(verify, file), { stdout: true });
    let output = '';
    worker.stdout.setEncoding('utf8').on('data', chunk => { output += chunk; });
    const [status] = await once(worker, 'exit');
    if (status !== 0) {
      process.stderr.write(output);
      process.exitCode = 1;
    } else {
      console.log(`${label} passed across 35 types and all 1,680 rows`);
      if (label === 'Concepts') console.log(output.split('\n').filter(line => line.startsWith('info ')).join('\n'));
    }
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
