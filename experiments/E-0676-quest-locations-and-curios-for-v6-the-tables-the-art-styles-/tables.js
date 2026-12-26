{
const $ = i => document.getElementById(i), el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e }
const S = $('t-e'), L = $('t-l'), Q = $('t-s'), P = $('t-p'), B = $('tb'); let D = [], cur = null
const uniq = k => [...new Set(D.map(d => d[k]))]
const table = (cls, head, rows) => { const w = el('div', null, 'scroll'), t = el('table', null, 'stack ' + cls), h = t.createTHead().insertRow(), b = t.createTBody(); head.forEach(x => h.append(el('th', x))); rows.forEach(r => { const tr = b.insertRow(); r.forEach((cell, i) => { const td = tr.insertCell(); td.dataset.l = head[i]; td.append(...cell) }) }); w.append(t); return w }
const show = d => {
  cur = d; B.replaceChildren(el('h3', d.n), el('p', d.c + ' ' + d.e + ', ' + d.l + '.'))
  B.append(el('h3', 'Rooms'), table('r', ['Room', 'Art concept: what is drawn', 'Squad stands on', 'Curios that can stand here'], d.r.map(r => [[el('span', r[0], 'nm'), r[1]], r[6] ? [r[5], el('p', 'Its own light: ' + r[6], 'lt')] : [r[5]], [r[2] + ', ' + r[3]], r[4] ? [el('b', 'Boss'), ' or a fight'] : [d.q.filter(q => q[5].includes(r[0])).map(q => q[0]).join(', ') + ', or a fight']])))
  B.append(el('h3', 'Curios'), table('c', ['Curio', 'Art concept: what is drawn', 'What a merc can do', 'Holds'], d.q.map(q => [[el('span', q[0], 'nm'), q[1], el('p', 'Afterwards: ' + q[4], 'lt')], [['Before: ', q[6]], ['After: ', q[7]]].map(x => { const p = el('p'); p.append(el('b', x[0]), x[1]); return p }), q[3].map(s => { const p = el('p'); p.append(el('b', s[0] + ': '), s[1] + '. ', el('i', s[2])); return p }), q[2].map(h => el('span', h, 'has'))])))
  P.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id == d.id))
}
const list = () => {
  const w = Q.value.trim().toLowerCase(), hit = d => { if (!w) return ''; for (const x of d.q) if ((x[0] + ' ' + x[1] + ' ' + x[2] + ' ' + x[3].map(s => s[0] + ' ' + s[1]) + ' ' + x[4] + ' ' + x[6] + ' ' + x[7]).toLowerCase().includes(w)) return x[0]; for (const r of d.r) if ((r[0] + ' ' + r[1] + ' ' + r[5]).toLowerCase().includes(w)) return r[0]; return (d.n + ' ' + d.c).toLowerCase().includes(w) ? 'The place itself' : null }
  const all = D.filter(d => (!S.value || d.e == S.value) && (!L.value || d.l == L.value)).map(d => [d, hit(d)]).filter(x => x[1] !== null)
  P.replaceChildren(...all.slice(0, 60).map(([d, h]) => { const b = el('button', d.n); b.type = 'button'; b.dataset.id = d.id; b.append(el('small', h || (S.value ? d.l : d.e))); b.setAttribute('aria-pressed', d == cur); b.addEventListener('click', () => { history.replaceState(null, '', '#' + d.id); show(d) }); return b }))
  if (all.length > 60) P.append(el('p', 'and ' + (all.length - 60) + ' more. Pick an enemy or a land.')); if (!all.length) P.append(el('p', 'Nothing found. Try another word, or all enemies.'))
  return all
}
const fromHash = () => { const d = D.find(x => '#' + x.id == location.hash); if (!d) return false; Q.value = ''; L.value = ''; S.value = d.e; list(); show(d); $('all').scrollIntoView(); return true }
fetch('tables.json').then(r => r.json()).then(d => {
  D = d; S.append(new Option('All 36 enemies', '')); uniq('e').sort().forEach(e => S.append(new Option(e, e))); uniq('l').forEach(e => L.append(new Option(e, e)))
  const pick = () => { const a = list(); if (a.length && !a.some(x => x[0] == cur)) show(a[0][0]) }
  S.addEventListener('change', () => { L.value = ''; Q.value = ''; pick() }); L.addEventListener('change', pick); Q.addEventListener('input', () => { if (Q.value && S.value) S.value = ''; pick() }); addEventListener('hashchange', fromHash)
  if (!fromHash()) { S.value = D[0].e; pick() }
}).catch(e => B.replaceChildren(el('p', 'The tables did not load: ' + e.message + '. Reload the page.')))
}
