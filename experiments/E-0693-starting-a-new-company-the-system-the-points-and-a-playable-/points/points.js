// The Points tab: every number comes from ../page/roll.js, so a changed price changes the page and the try-out together.
{ const n = c => c < 0 ? `<b class="y">gives ${-c}</b>` : c ? `<b>${c}</b>` : 'free', row = (h, a) => `<tr><th>${h}</th>${a.map(x => `<td>${x}</td>`).join('')}</tr>`
const steps = (P, ks, from) => ks.map((k, i) => { const d = P[k] - (i ? P[ks[i - 1]] : from); return d ? (d > 0 ? '+' : '−') + Math.abs(d) : '' }), stT = s => (s % 1 ? Math.floor(s) + '½' : s) + '★'
$('#pskill').innerHTML = row('A skill at', STARS.map(stT)) + row('This half star', steps(SPRICE, STARS, 0)) + row('In all', STARS.map(s => n(SPRICE[s])))
const up = [10, 11, 12, 13, 14, 15], dn = [9, 8, 7, 6, 5]
$('#pup').innerHTML = row('An attribute at', up) + row('This step', steps(APRICE, up, 0)) + row('In all', up.map(k => n(APRICE[k])))
$('#pdn').innerHTML = row('An attribute at', dn) + row('Gives back', dn.map(k => `<b class="y">${-APRICE[k]}</b>`))
const T = l => l.map(t => `<tr><td><b>${t}</b></td><td>${MK.fx(t)}</td><td>${n(tp(t))}</td></tr>`).join('')
$('#pbody').innerHTML = T(['Strong', 'Tough', 'Nimble', 'Clever', 'Good-looking', 'Very good-looking']); $('#pbad').innerHTML = T(['Weak', 'Frail', 'Clumsy', 'Dim', 'Ugly', 'Very ugly']); $('#pmood').innerHTML = T(MOOD)
$('#pchar').innerHTML = PAIRS.map(p => `<tr>${p.map(t => `<td><b>${t}</b><br>${MK.fx(t).replace('<br>', ', ')}</td>`).join('')}</tr>`).join('')
const A = (o = {}) => ({ STR: 10, DEX: 10, INT: 10, CHA: 10, CON: 10, ...o }), EX = [
  [40, 'the start', { skills: { Melee: 5 }, attrs: A({ STR: 11 }), traits: [] }],
  [100, 'the target', { skills: { Melee: 5, Leadership: 4, Survival: 3 }, attrs: A({ STR: 13, DEX: 11, CON: 11 }), traits: ['Strong'] }],
  [193, 'every goal', { skills: { Melee: 5, Leadership: 5, Smithing: 5, Survival: 3.5 }, attrs: A({ STR: 14, DEX: 11, CON: 11 }), traits: ['Sanguine'] }],
  [299, 'every goal and achievement', { skills: { Melee: 5, Leadership: 5, Smithing: 5, Doctor: 5, Cooking: 4.5 }, attrs: A({ STR: 15, CON: 11 }), traits: ['Sanguine', 'Strong', 'Brave'] }]]
$('#pex').replaceChildren(...EX.map(([b, w, m]) => { const e = el(`<div class="ex"><div class="n">${b}</div><div><b>${w[0].toUpperCase() + w.slice(1)}</b><p>${Object.entries(m.skills).map(([k, s]) => k + ' ' + stT(s)).join(', ')}. ${ATTRS.filter(a => m.attrs[a] !== 10).map(a => a + ' ' + m.attrs[a]).join(', ')}.${m.traits.length ? ' ' + m.traits.join(', ') + '.' : ''} <span class="so">${worth(m)} spent</span></p></div><button class="big">Open it</button></div>`); e.querySelector('button').onclick = () => { MK.budget(b); MK.set(x => { x.skills = { ...m.skills }; x.attrs = { ...m.attrs }; x.traits = [...m.traits] }); show(1); scrollTo(0, 0) }; return e }))
document.querySelectorAll('[data-has]').forEach(b => b.addEventListener('click', () => MK.paint())) }
