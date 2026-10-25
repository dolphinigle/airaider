// npm run gui: the AI proxy (server/main.ts, port 3211) and the Vite dev server (port 5174) together; Ctrl-C stops both.
// npm run gui:lan: the same, reachable from other machines on the network (http://<this machine>:5174); the AI proxy stays local, reached through Vite.
import { spawn } from 'node:child_process';

const run = (cmd, args) => spawn(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' });
const kids = [run('npx', ['tsx', 'server/main.ts']), run('npx', ['vite', ...process.argv.slice(2)])];
const stop = () => { for (const k of kids) if (!k.killed) k.kill('SIGTERM'); };
for (const k of kids) k.on('exit', code => { stop(); process.exitCode = code ?? 0; });
process.on('SIGINT', stop); process.on('SIGTERM', stop);
