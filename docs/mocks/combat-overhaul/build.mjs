import fs from 'node:fs';
const core = fs.readFileSync('core.js', 'utf8').replace(/^if \(typeof module.*$/m, '');
const research = fs.existsSync('research.html') ? fs.readFileSync('research.html', 'utf8') : '<p class="soft">Survey pending.</p>';
const page = fs.readFileSync('page.src.html', 'utf8').replace('/*CORE*/', () => core).replace('<!--RESEARCH-->', () => research).replace('/*UI*/', () => fs.readFileSync('ui.js', 'utf8'));
fs.writeFileSync('four-fighters.html', page);
fs.writeFileSync('test.html', '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:14px system-ui}[hidden]{display:none!important}</style></head><body>' + page + '</body></html>');
