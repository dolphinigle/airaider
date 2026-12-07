// E-0469: one question about one or more images to Haiku (tools/particles-read.mjs's lean call: the image inline as a stream-json message,
// no tools, settings or MCP, run outside the repo). Opus never reads the images (D-1103 point 807).
//   node ask.mjs "<question>" <image>...      prints Haiku's answer and the cost
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
const [q, ...imgs] = process.argv.slice(2);
if (!q || !imgs.length) { console.error('usage: node ask.mjs "<question>" <image>...'); process.exit(2); }
const type = f => (/\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : 'image/jpeg');
const content = [...imgs.flatMap((f, i) => [{ type: 'text', text: `Image ${i + 1}:` },
  { type: 'image', source: { type: 'base64', media_type: type(f), data: fs.readFileSync(path.resolve(f)).toString('base64') } }]), { type: 'text', text: q }];
const msg = { type: 'user', message: { role: 'user', content } };
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'e0469-ask-'));
const ch = execFile('claude', ['-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
  '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You look at game UI images and art and answer plainly and concretely.'],
  { cwd: work, encoding: 'utf8', timeout: 240000, maxBuffer: 1 << 25 }, (err, out) => {
    if (err) { console.error('error', String(err.message || err).slice(0, 300)); process.exit(1); }
    const res = out.trim().split('\n').map(l => { try { return JSON.parse(l); } catch { return {}; } }).filter(o => o.type === 'result').at(-1);
    console.log(res?.result ?? out.slice(-500));
    console.log(`[haiku $${(res?.total_cost_usd ?? 0).toFixed(4)}]`);
  });
ch.stdin.on('error', () => {}); ch.stdin.end(JSON.stringify(msg) + '\n');
