// `--set a.b=1.5,c=2`: override params in memory for a sweep (the runner and the bench import this first). Never saved.
import { P } from '../../src/engine/params';
const i = process.argv.indexOf('--set');
export const SET = i > 0 ? process.argv[i + 1]! : '';
for (const kv of SET ? SET.split(',') : []) {
  const [path, v] = kv.split('=') as [string, string];
  const keys = path.split('.'), last = keys.pop()!;
  let o: Record<string, unknown> = P as unknown as Record<string, unknown>;
  for (const k of keys) o = o[k] as Record<string, unknown>;
  if (!(last in o)) throw new Error(`--set: no param ${path}`);
  o[last] = Number(v);
}
if (SET) console.log(`params overridden: ${SET}`);
