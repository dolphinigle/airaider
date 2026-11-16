// E-0355: the manpower opening and the playstyle lines from bench --dump files: node manpower-sum.mjs label=file.json ...
// Per run: mercs at weeks 5 / 10 / 15 / 20 (median over seeds), the longest run of weeks from week 3 with no merc added (median, max),
// weeks at the limit in 1-20 / 21-60 / 61-120 / 121+ (share of seed-weeks), weeks a met recruit waited at the limit (needs `mp`),
// the first such week (median), rungs at 20 / 60, thralls and masters at 60 / 120, the lowest seed's rungs at the end.
import { readFileSync } from 'node:fs';
const med = xs => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : '-'; };
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');
for (const arg of process.argv.slice(2)) {
  const [label, file] = arg.split('=');
  const runs = JSON.parse(readFileSync(file, 'utf8'));
  const at = (r, k) => r.weeks[k - 1];
  const flat = runs.map(r => { let best = 0, cur = 0; for (let i = 3; i < Math.min(40, r.weeks.length); i++) { if (r.weeks[i].m <= r.weeks[i - 1].m) cur++; else cur = 0; best = Math.max(best, cur); } return best; });
  const band = (a, b, f) => { const ws = runs.flatMap(r => r.weeks.filter(w => w.w >= a && w.w <= b)); return ws.length ? pct(ws.filter(f).length, ws.length) : '-'; };
  const full = w => w.mp ? w.mp[2] === 1 : false, blocked = w => w.mp ? w.mp[3] === 1 : false;
  const firstBlocked = runs.map(r => r.weeks.find(blocked)?.w).filter(x => x != null);
  const line = k => [5, 10, 15, 20].filter(x => x <= runs[0].weeks.length).map(x => `wk${x} ${med(runs.map(r => at(r, x)?.m ?? 0))}`).join(' ');
  console.log(`${label}: ${runs.length} seeds · mercs (median) ${line()} · longest no-merc-added run from wk 3 (to wk 40) median ${med(flat)} max ${Math.max(...flat)} (${flat.join(' ')})`);
  console.log(`  at the limit: wk 1-20 ${band(1, 20, full)} · 21-60 ${band(21, 60, full)} · 61-120 ${band(61, 120, full)} · 121+ ${band(121, 999, full)} · a met recruit blocked: wk 1-20 ${band(1, 20, blocked)} · 21-60 ${band(21, 60, blocked)} · 61+ ${band(61, 999, blocked)} · first blocked wk median ${med(firstBlocked)} (${firstBlocked.length}/${runs.length} seeds)`);
  const mk = k => runs.map(r => at(r, k)).filter(Boolean);
  console.log(`  rungs wk20 ${med(mk(20).map(w => w.r))} wk60 ${med(mk(60).map(w => w.r))} wk120 ${mk(120).length ? med(mk(120).map(w => w.r)) : '-'} · lowest at the end ${Math.min(...runs.map(r => r.weeks.at(-1).r))} · thralls/masters wk60 ${mk(60).map(w => w.mp ? `${w.mp[4]}/${w.mp[5]}` : '-').join(' ')}${mk(120).length ? ` · wk120 ${mk(120).map(w => w.mp ? `${w.mp[4]}/${w.mp[5]}` : '-').join(' ')}` : ''} · mercs at the end ${runs.map(r => r.weeks.at(-1).m).join(' ')}`);
}
