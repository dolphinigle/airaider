// A small editor for v5/src/engine/params.ts: finds a key's value by its path inside `export const P = { ... }` (comments, strings,
// nested literals and `as` casts skipped), replaces it, and puts the number's source in the line's trailing comment. Used by
// tools/balance-apply.mjs; it never evaluates the file, so a re-run is safe on any tree.

const isIdStart = c => /[A-Za-z_$]/.test(c), isId = c => /[\w$]/.test(c);

/** Every entry under `export const P = {`: path -> { keyStart, valueStart, valueEnd (before any `as` cast), end (its comma or the closing brace), object: {open, close} }. */
export function index(text) {
  const start = text.indexOf('export const P = {');
  if (start < 0) throw new Error('params.ts: no `export const P = {`');
  const entries = new Map();
  const skip = i => { // whitespace and comments
    for (;;) {
      while (i < text.length && /\s/.test(text[i])) i++;
      if (text.startsWith('//', i)) { i = text.indexOf('\n', i); if (i < 0) return text.length; } else if (text.startsWith('/*', i)) i = text.indexOf('*/', i) + 2; else return i;
    }
  };
  const str = i => { const q = text[i]; i++; while (text[i] !== q) { if (text[i] === '\\') i++; i++; } return i + 1; };
  // from a value's first character: the end of its literal, and the end of the entry (the top-level comma or the parent's closing bracket)
  function value(i, path) {
    let depth = 0, angle = 0, cast = -1, j = i, obj = null;
    if (text[i] === '{') { obj = object(i, path); j = obj.close + 1; }
    for (; j < text.length; j++) {
      const c = text[j];
      if (c === '\'' || c === '"' || c === '`') { j = str(j) - 1; continue; }
      if (text.startsWith('//', j)) { const n = text.indexOf('\n', j); if (depth === 0 && angle === 0) return { valueEnd: trimEnd(i, cast < 0 ? j : cast), end: j, obj, bare: true }; j = n; continue; } // a comment before any comma: the last entry of its object
      if (text.startsWith('/*', j)) { j = text.indexOf('*/', j) + 1; continue; }
      if (cast >= 0 && c === '<') { angle++; continue; }
      if (cast >= 0 && c === '>' && angle > 0) { angle--; continue; }
      if ('{[('.includes(c)) { depth++; continue; }
      if ('}])'.includes(c)) { if (depth === 0) return { valueEnd: trimEnd(i, cast < 0 ? j : cast), end: j, obj, bare: true }; depth--; continue; }
      if (c === ',' && depth === 0 && angle === 0) return { valueEnd: trimEnd(i, cast < 0 ? j : cast), end: j, obj, bare: false };
      if (depth === 0 && cast < 0 && text.startsWith(' as ', j)) cast = j;
    }
    throw new Error(`params.ts: unterminated value at ${path}`);
  }
  const trimEnd = (from, to) => { while (to > from && /\s/.test(text[to - 1])) to--; return to; };
  function object(open, path) {
    let i = skip(open + 1);
    while (text[i] !== '}') {
      const keyStart = i;
      let key;
      if (text[i] === '\'' || text[i] === '"') { const e = str(i); key = text.slice(i + 1, e - 1); i = e; } else { let e = i; while (isId(text[e]) || text[e] === '.') e++; key = text.slice(i, e); i = e; }
      if (!key) throw new Error(`params.ts: no key at offset ${i} in ${path || 'P'}`);
      i = skip(i);
      if (text[i] !== ':') throw new Error(`params.ts: expected ':' after ${path}.${key}`);
      const valueStart = skip(i + 1), p = path ? `${path}.${key}` : key, v = value(valueStart, p);
      entries.set(p, { path: p, keyStart, valueStart, valueEnd: v.valueEnd, end: v.end, bare: v.bare, object: v.obj });
      i = skip(v.bare ? v.end : v.end + 1);
    }
    return { open, close: i };
  }
  const root = object(text.indexOf('{', start), '');
  return { entries, root };
}

const keyText = k => (/^[A-Za-z_$][\w$]*$/.test(k) || /^\d+(\.\d+)?$/.test(k) ? k : `'${k.replace(/'/g, '\\\'')}'`);
/** A JS literal in the file's style: inline, single quotes; a long array of rows wraps `perLine` a line at `indent`. */
export function lit(v, { perLine = 0, indent = '' } = {}) {
  if (Array.isArray(v)) {
    if (perLine && v.length > perLine) { const rows = []; for (let i = 0; i < v.length; i += perLine) rows.push(`${indent}  ${v.slice(i, i + perLine).map(x => lit(x)).join(', ')},`); return `[\n${rows.join('\n')}\n${indent}]`; }
    return `[${v.map(x => lit(x)).join(', ')}]`;
  }
  if (v && typeof v === 'object') return `{ ${Object.entries(v).map(([k, x]) => `${keyText(k)}: ${lit(x)}`).join(', ')} }`;
  if (typeof v === 'string') return `'${v.replace(/'/g, '\\\'')}'`;
  return String(v);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const evalLit = t => { try { return Function(`"use strict"; return (${t});`)(); } catch { return undefined; } };

/**
 * Apply `ops` ({ path, value, cite, from? }) to the text. A key that exists is replaced where its value differs; a missing key is
 * added at the end of its section unless `from` names who should have made it (then it is reported and left out).
 * Returns { text, report: [{ path, state: 'same' | 'set' | 'new' | 'missing', old, value, from }] }.
 */
export function apply(text, ops) {
  const { entries, root } = index(text), edits = [], report = [], added = new Map();
  const lineIndent = i => { const s = text.lastIndexOf('\n', i) + 1; return text.slice(s).match(/^[ \t]*/)[0]; };
  for (const op of ops) {
    const e = entries.get(op.path);
    if (e) {
      const oldText = text.slice(e.valueStart, e.valueEnd), old = evalLit(oldText);
      if (old !== undefined && same(old, op.value)) {
        // the value stands; refresh a stale cite in its trailing comment (E-0378 re-audit: comments kept the old formulas)
        const eol0 = text.indexOf('\n', e.end), rest0 = text.slice(e.bare ? e.end : e.end + 1, eol0 < 0 ? text.length : eol0), m0 = rest0.match(/^\s*\/\/ (.*)$/);
        if (m0 && !oldText.includes('\n') && !m0[1].startsWith(op.cite)) { const was0 = m0[1].match(/; was .*$/)?.[0] ?? ''; edits.push({ start: e.bare ? e.end : e.end + 1, end: eol0 < 0 ? text.length : eol0, text: `${e.bare ? '' : ' '}// ${op.cite}${was0}` }); report.push({ ...op, state: 'cite' }); continue; }
        report.push({ ...op, state: 'same' }); continue; }
      const newText = lit(op.value, { perLine: op.perLine, indent: lineIndent(e.keyStart) });
      edits.push({ start: e.valueStart, end: e.valueEnd, text: newText });
      // the trailing comment, only where this entry is the last thing on its line
      const eol = text.indexOf('\n', e.end), rest = text.slice(e.bare ? e.end : e.end + 1, eol < 0 ? text.length : eol), was = oldText.length <= 60 ? `; was ${oldText.replace(/\s+/g, ' ')}` : '';
      if (/^\s*(\/\/.*)?$/.test(rest) && !newText.includes('\n')) edits.push({ start: e.bare ? e.end : e.end + 1, end: eol < 0 ? text.length : eol, text: `${e.bare ? '' : ' '}// ${op.cite}${was}` });
      report.push({ ...op, state: 'set', old: oldText.replace(/\s+/g, ' ') });
    } else if (op.from) report.push({ ...op, state: 'missing' });
    else {
      const parentPath = op.path.split('.').slice(0, -1).join('.'), key = op.path.split('.').at(-1), parent = parentPath ? entries.get(parentPath)?.object : root;
      if (!parent) { report.push({ ...op, state: 'missing', from: `no section ${parentPath}` }); continue; }
      const inline = !text.slice(parent.open, parent.close).includes('\n'), ind = `${lineIndent(parent.close)}  `;
      const list = added.get(parent.close) ?? []; added.set(parent.close, list);
      list.push(inline ? `${keyText(key)}: ${lit(op.value)}` : `${ind}${keyText(key)}: ${lit(op.value, { perLine: op.perLine, indent: ind })}, // ${op.cite}`);
      list.inline = inline; list.parent = parent;
      report.push({ ...op, state: 'new' });
    }
  }
  for (const [close, list] of added) {
    if (list.inline) { const body = text.slice(list.parent.open + 1, close).trim(); edits.push({ start: close, end: close, text: `${body && !body.endsWith(',') ? ', ' : ''}${list.join(', ')} ` }); }
    else { const at = text.lastIndexOf('\n', close) + 1; edits.push({ start: at, end: at, text: `${list.join('\n')}\n` }); }
  }
  edits.sort((a, b) => b.start - a.start || b.end - a.end);
  let out = text;
  for (const e of edits) out = out.slice(0, e.start) + e.text + out.slice(e.end);
  index(out); // the result must still parse
  return { text: out, report };
}

/** Remove whole-line entries (`paths`); returns { text, removed, kept: [[path, why]] }. An entry sharing its line with another is kept. */
export function prune(text, paths) {
  const removed = [], kept = [];
  for (const p of paths) {
    const e = index(text).entries.get(p);
    if (!e) continue;
    const ls = text.lastIndexOf('\n', e.keyStart) + 1, le = text.indexOf('\n', e.end);
    if (text.slice(ls, e.keyStart).trim() || !/^\s*(\/\/.*)?$/.test(text.slice(e.bare ? e.end : e.end + 1, le))) { kept.push([p, 'shares its line: delete by hand']); continue; }
    text = text.slice(0, ls) + text.slice(le + 1); removed.push(p);
  }
  return { text, removed, kept };
}
