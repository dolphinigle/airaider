import fs from 'node:fs';
const d = 'assets/', m = { jpg: 'image/jpeg', webp: 'image/webp' }, o = {};
for (const f of fs.readdirSync(d)) { const [n, e] = [f.replace(/\.[a-z]+$/, ''), f.split('.').pop()]; o[n] = `data:${m[e]};base64,` + fs.readFileSync(d + f).toString('base64'); }
const src = fs.readFileSync('mock.src.html', 'utf8').replace('/*ASSETS*/', 'var IMG = ' + JSON.stringify(o) + ';');
fs.writeFileSync('mock.html', src); console.log(Object.keys(o).length, 'assets', (src.length / 1e6).toFixed(2), 'MB');
