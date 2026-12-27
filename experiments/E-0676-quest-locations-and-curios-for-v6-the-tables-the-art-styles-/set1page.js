{
const $ = i => document.getElementById(i), S = $('s-e'), B = $('s-b'), el = (t, x) => { const e = document.createElement(t); if (x != null) e.textContent = x; return e }
let turn = 0
const pic = ([k, n, w, src]) => { const f = el('figure'), b = el('button'), i = el('img'), c = el('figcaption'); b.className = 'pb'; b.setAttribute('aria-label', 'Enlarge: ' + n); i.src = src; i.alt = n; b.append(i); b.onclick = () => { const D = $('big'); D.firstChild.src = src; D.firstChild.alt = n; D.showModal() }; c.append(el('b', k + ': ' + n + '. '), w); f.append(b, c); return f }
const pair = (...x) => { const d = el('div'); d.className = 'pair'; d.append(...x.map(pic)); return d }
fetch('sample2.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(L => { for (let i = 0; i < L.length; i += 2) $('r-b').append(pair(...L.slice(i, i + 2).map(([d, n, w, s]) => [d, n, w, s]))) }).catch(e => $('r-b').append(el('p', 'The pictures did not load: ' + e.message)))
fetch('sample3.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() }).then(L => { for (let i = 0; i < L.length; i += 2) $('r-c').append(pair(...L.slice(i, i + 2).map(([d, n, w, s]) => [d, n, w, s]))) }).catch(e => $('r-c').append(el('p', 'The pictures did not load: ' + e.message)))
const show = async () => {
  const t = ++turn; B.replaceChildren(el('p', 'Loading the pictures…'))
  try { const r = await fetch('set1-' + S.value + '.json'); if (!r.ok) throw Error(r.status); const d = await r.json(); if (t == turn) B.replaceChildren(...d.flatMap(x => [el('h3', x.n), el('p', x.c), pair(x.p[0], x.p[1]), pair(x.p[2], x.p[3])])) }
  catch (e) { if (t == turn) B.replaceChildren(el('p', 'The pictures did not load: ' + e.message + '. Pick the enemy again.')) }
}
const go = (k, up) => { S.selectedIndex = (S.selectedIndex + k + S.length) % S.length; show(); if (up) $('set1').scrollIntoView() }
S.onchange = show; $('s-p').onclick = () => go(-1); $('s-n').onclick = () => go(1); $('s-m').onclick = () => go(1, 1); show()
}
