// D-1103 point 1335 (the designer: "put the core balancing table, balancing rules, efficinety table, efverything into one nice artifact,
// link it, and use it for balancing"): the Balance Book, one page built from docs/design/balance.md (its rules, the Core Balancing Table,
// the Effectiveness split, every derived block, the method, the open questions), so it can never drift from the paper. Every balance pass
// ends with `node tools/balance-table.mjs --doc`, then this script, then a republish of the artifact (balance.md section 1, step 6).
//   node tools/balance-artifact.mjs        -> docs/design/balance.artifact.html
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SRC = path.join(ROOT, 'docs/design/balance.md'), OUT = path.join(ROOT, 'docs/design/balance.artifact.html');
const md = fs.readFileSync(SRC, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const commit = (() => { try { return execSync('git log -1 --format=%h -- docs/design/balance.md', { cwd: ROOT }).toString().trim(); } catch { return '?'; } })();
const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ------------------------------------------------------------ a small markdown converter (headings, tables, lists, paragraphs, inline)
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
function inline(s) {
  const codes = [];
  let t = s.replace(/`([^`]+)`/g, (_, c) => { codes.push(`<code>${esc(c)}</code>`); return `\u0000${codes.length - 1}\u0000`; });
  t = esc(t)
    .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,;:]|$)/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, u) => /^https?:/.test(u) ? `<a href="${u}">${a}</a>` : `<span class="ref">${a}</span>`)
    .replace(/\b(R\d{1,3})\b(?![^<]*>)/g, '<a class="rl" href="#$1">$1</a>');
  return t.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
}
const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
function render(text) {
  const L = text.split('\n'), out = [];
  for (let i = 0; i < L.length;) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    const h = /^(#{3,5}) (.*)$/.exec(l);
    if (h) { const n = h[1].length; out.push(`<h${n} id="${slug(h[2])}">${inline(h[2])}</h${n}>`); i++; continue; }
    if (/^\|/.test(l) && /^\|[\s:|-]+\|$/.test(L[i + 1] ?? '')) {
      const head = cells(l), rows = [];
      i += 2;
      while (i < L.length && /^\|/.test(L[i])) rows.push(cells(L[i++]));
      const num = head.map((_, k) => rows.length && rows.every(r => /^[-+−]?[\d.,]+\s*(%|x|★)?$|^$/.test(r[k] ?? '')));
      const lvCol = /^(Lv|Level)$/.test(head[0]); // the macro levels (the designer: "do highlithg the level 1, 6, 11, 16, 21 row")
      out.push(`<div class="scroll"><table><thead><tr>${head.map((c, k) => `<th${num[k] ? ' class="n"' : ''}>${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${lvCol && [1, 6, 11, 16, 21].includes(+r[0]) && /^\d+$/.test(r[0]) ? ' class="peak"' : ''}>${r.map((c, k) => `<td${num[k] ? ' class="n"' : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.) /.test(l)) {
      const items = [];
      while (i < L.length && (/^\s*([-*]|\d+\.) /.test(L[i]) || (/^\s{2,}\S/.test(L[i]) && items.length))) {
        const m = /^(\s*)([-*]|\d+\.) (.*)$/.exec(L[i]);
        if (m) items.push({ depth: Math.floor(m[1].length / 2), ord: /\d/.test(m[2]), text: m[3] }); else items[items.length - 1].text += ' ' + L[i].trim();
        i++;
      }
      let html = '', stack = [];
      for (const it of items) {
        while (stack.length > it.depth + 1) html += `</li></${stack.pop()}>`;
        if (stack.length === it.depth + 1) html += '</li>';
        while (stack.length < it.depth + 1) { const tg = it.ord ? 'ol' : 'ul'; html += `<${tg}>`; stack.push(tg); }
        html += `<li>${inline(it.text)}`;
      }
      while (stack.length) html += `</li></${stack.pop()}>`;
      out.push(html);
      continue;
    }
    if (/^> /.test(l)) { const q = []; while (i < L.length && /^> /.test(L[i])) q.push(L[i++].slice(2)); out.push(`<blockquote>${inline(q.join(' '))}</blockquote>`); continue; }
    const p = [];
    while (i < L.length && L[i].trim() && !/^(#{3,5} |\||\s*([-*]|\d+\.) |> )/.test(L[i])) p.push(L[i++]);
    if (!p.length) { out.push(`<p>${inline(L[i++])}</p>`); continue; }
    out.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return out.join('\n');
}

// ------------------------------------------------------------ the sections and the rules
const sec = {};
for (const part of md.split(/^## /m).slice(1)) { const nl = part.indexOf('\n'); sec[part.slice(0, nl).trim()] = part.slice(nl + 1); }
const find = k => Object.entries(sec).find(([t]) => t.includes(k))?.[1] ?? '';
const S = { start: find('Start here'), principles: find('Core principles'), rules: find('The rules'), table: find('Core Balancing Table'), derived: find('Derived blocks'), open: find('Open questions') };

// each rule: "**Rnn. title**" and what follows up to the next rule or heading, as a <details>
function rulesHtml(text) {
  const parts = text.split(/\n(?=\*\*R\d+\. |#{3} )/);
  return parts.map(p => {
    const m = /^\*\*(R\d+)\. ([\s\S]*?)\*\*/.exec(p);
    if (!m) return render(p);
    const body = p.slice(m[0].length), st = /\*\*Status:\*\*\s*([^\s(.:,;]+)/.exec(body)?.[1] ?? '';
    const tone = /broken|breaks|fails|short/i.test(st) ? 'bad' : /holds|holding|clean/i.test(st) ? 'ok' : 'mid';
    return `<details class="rule" id="${m[1]}" data-tone="${tone}"><summary><span class="rn">${m[1]}</span><span class="rt">${inline(m[2])}</span>${st ? `<span class="st ${tone}">${esc(st)}</span>` : ''}</summary><div class="rb">${render(body)}</div></details>`;
  }).join('\n');
}
const ruleCount = (S.rules.match(/^\*\*R\d+\. /gm) ?? []).length;

// ------------------------------------------------------------ data for the summary: the key table and the Effectiveness split
const tableRows = (block) => { const L = block.split('\n').filter(l => /^\|/.test(l)); return L.length < 3 ? [] : [cells(L[0]), ...L.slice(2).map(cells)]; };
// section 4 holds two tables (the key rows, then what is computed from them): joined row by row on the level
const tablesIn = text => { const out = [[]]; for (const l of text.split('\n')) { if (/^\|/.test(l)) out[out.length - 1].push(l); else if (out[out.length - 1].length) out.push([]); } return out.filter(b => b.length).map(b => tableRows(b.join('\n'))).filter(t => t.length); };
const [kt = [], dt = []] = tablesIn(S.table);
const keyT = kt.map((r, i) => [...r, ...(dt[i] ?? []).slice(1)]), H = keyT[0] ?? [], col = name => H.findIndex(h => h.startsWith(name));
const num = s => parseFloat(String(s).replace(/[^\d.-]/g, ''));
const key = keyT.slice(1).filter(r => /^\d+$/.test(r[0])).map(r => ({ lv: +r[0], tier: r[1], eff: num(r[col('Effectiveness')]), wp: num(r[col('Merc WP')]), mp: num(r[col('Manpower')]), co: num(r[col('Company WP')]), wk: num(r[col('Week reached')]) }));
const effBlock = S.derived.split(/^### /m).find(b => b.startsWith('Effectiveness')) ?? '';
const split = effBlock.split('\n').filter(l => /^\| (6|11|16|21) \| \d+% \|/.test(l)).map(cells).filter(r => r.length === 8 && r[7].includes('+')).map(r => ({ lv: +r[0], target: num(r[1]), steps: num(r[2]), toggles: num(r[3]), relics: num(r[4]), gold: num(r[5]), traits: num(r[6]) }));
const ind = (/\*\*What `--check` finds today\*\*[\s\S]*?(?=\n## |$)/.exec(S.table)?.[0] ?? '');
const flags = (ind.split('Left open')[0].match(/^- \*\*([A-Za-z0-9]+)\*\*: (.*)$/gm) ?? []).map(l => { const m = /^- \*\*([A-Za-z0-9]+)\*\*: (.*)$/.exec(l); return { id: m[1], text: m[2] }; });
const openQ = (S.open.match(/^\d+\. /gm) ?? []).length, settledQ = (S.open.match(/^\d+\. \*\(settled/gm) ?? []).length;

const derivedNav = (S.derived.match(/^### (.*)$/gm) ?? []).map(h => h.slice(4)).map(t => `<a href="#d-${slug(t)}">${esc(t)}</a>`).join('');
const derivedHtml = S.derived.split(/^### /m).map((b, i) => { if (!i) return render(b); const nl = b.indexOf('\n'), t = b.slice(0, nl); return `<section class="blk" id="d-${slug(t)}"><h3>${inline(t)}</h3>${render(b.slice(nl + 1))}</section>`; }).join('\n');
const rulesNav = (S.rules.match(/^### (.*)$/gm) ?? []).map(h => h.slice(4)).map(t => `<a href="#${slug(t)}">${esc(t.replace(/^\d+\.\d+ /, ''))}</a>`).join('');

const DATA = JSON.stringify({ key, split, flags });
const flagText = flags.length ? `${flags.length} flag${flags.length > 1 ? 's' : ''} open: ${flags.map(f => f.id).join(', ')}` : 'no flags';
const html = fs.readFileSync(path.join(ROOT, 'tools/balance-artifact.template.html'), 'utf8')
  .replace('{{STAMP}}', `Built ${today} from docs/design/balance.md at ${commit} by <code>node tools/balance-artifact.mjs</code>`)
  .replace('{{FLAGTEXT}}', esc(flagText))
  .replace('{{FLAGS}}', flags.map(f => `<li><a class="rl" href="#${f.id}">${f.id}</a> ${inline(f.text)}</li>`).join('') || '<li>The paper and the game agree, and every rule passes.</li>')
  .replace('{{RULECOUNT}}', String(ruleCount)).replace('{{OPENQ}}', String(openQ - settledQ)).replace('{{SETTLEDQ}}', String(settledQ))
  .replace('{{START}}', render(S.start)).replace('{{PRINCIPLES}}', render(S.principles))
  .replace('{{TABLE}}', render(S.table)).replace('{{EFF}}', render(effBlock.slice(effBlock.indexOf('\n') + 1)))
  .replace('{{RULESNAV}}', rulesNav).replace('{{RULES}}', rulesHtml(S.rules))
  .replace('{{DERIVEDNAV}}', derivedNav).replace('{{DERIVED}}', derivedHtml).replace('{{OPEN}}', render(S.open))
  .replace('{{DATA}}', DATA.replace(/</g, '\\u003c'));
fs.writeFileSync(OUT, html);
console.log(`${path.relative(ROOT, OUT)}: ${(html.length / 1024).toFixed(0)} KB, ${ruleCount} rules, ${key.length} table rows, ${split.length} split rows, ${flagText}`);
