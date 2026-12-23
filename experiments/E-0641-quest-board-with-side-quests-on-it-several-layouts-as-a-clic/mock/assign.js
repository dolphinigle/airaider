// E-0641 mock: filling side quests on the squad assignment screen. The panels are cut from the accepted squad assignment picture (1672 x 941).
{
const K = 1600 / 1672, box4 = (x, y, w, h) => `left:${x * K}px;top:${y * K}px;width:${w * K}px;height:${h * K}px`;
// a piece of the accepted picture, at its own place or at (tx, ty)
const cut = (x0, y0, x1, y1, tx = x0, ty = y0, cls = '', attr = '', tag = 'div') => `<${tag} class="cut ${cls}" ${attr} style="${box4(tx, ty, x1 - x0, y1 - y0)};background-image:url(${P('assign')});background-size:1600px 900px;background-position:${-x0 * K}px ${-y0 * K}px"></${tag}>`;
const UNITS = [['rusk', 'Rusk', 6, 'squad'], ['mira', 'Mira', 5], ['hesk', 'Hesk', 5], ['nia', 'Nia', 4], ['torv', 'Torv', 4], ['sigrid', 'Sigrid', 3, 'squad'], ['ama', 'Ama', 3], ['odo', 'Odo', 2], ['kell', 'Kell', 2], ['bram', 'Bram', 2, 'hurt'], ['tamsin', 'Tamsin', 1], ['garrow', 'Garrow', 1]];
const CAPS = [['mako', 'Mako', 'cooking', 2, 0], ['mags', 'Mags', 'cooking', 2.5, 0], ['grond', 'Grond', 'melee', 2.5, 2], ['dorn', 'Dorn', 'mining', 2, 4]];
const caps = () => ['cook', 'orc'].includes(sel), away = u => Object.values(done).find(d => d.u === u);
const TABS = [[181, 426], [430, 663], [665, 907], [917, 1146], [1152, 1383], [1390, 1607]];
function selector() { // the game's one unit selector; units that fit the picked side quest are lit
  const s = SQ[sel], cw = 124, ch = 212; let h = cut(1132, 107, 1672, 935);
  if (caps()) h += `<div class="cover" style="${box4(1144, 212, 506, 712)}"></div>` + CAPS.map(([id, n, sk, st, wk], i) => { const fit = sk === s.skill && st >= s.star, mine = done[sel] && done[sel].u === id; return `<button class="cap${fit ? ' fit' : ' dim'}${mine ? ' in' : ''}" ${fit && !done[sel] ? `data-do="${sel}" data-u="${id}" data-n="${n}" data-pay="${s.pay}"` : ''} style="${box4(1150 + i * 125, 219, 118, 206)}"><img src="${P('u/' + id)}" alt=""><b>${n}</b><span><img src="${P('s/' + (sk === 'mining' ? 'nature' : sk))}" alt="${sk}" ${sk === 'mining' ? 'hidden' : ''}>${stars(st)}</span>${wk ? `<span class="wk">${chain}${wk}</span>` : `<span class="wk">${chain}</span>`}</button>`; }).join('');
  else h += UNITS.map(([id, n, lv, st], i) => { const x = 1150 + (i % 4) * cw, y = 217 + Math.floor(i / 4) * ch, fit = s.skill === 'survival' && lv >= s.lv && !st, a = away(id); return `<button class="ucard${s.skill === 'survival' ? (fit ? ' fit' : ' dim') : ''}${a ? ' in' : ''}" aria-label="${n}" ${fit && !done[sel] ? `data-do="${sel}" data-u="${id}" data-n="${n}" data-pay="${s.pay}"` : ''} style="${box4(x, y, 120, 206)}"></button>`; }).join('');
  return h; }
const IDS = ['beer', 'loan', 'cook', 'orc'];
window.ASSIGN = {
  // the squad screen itself, with the side quests under the quest's notice: one screen for the whole week
  S3() { return cut(0, 0, 1672, 106) + cut(402, 107, 1131, 935) + `<div class="wood" style="${box4(0, 106, 402, 835)}"></div><img class="snowp" src="${P('snowp')}" alt="Snow Wastes" style="${box4(38, 112, 330, 404)}">` + IDS.map((id, i) => `<span class="slot${sel === id ? ' on' : ''}" style="${box4(14, 530 + i * 101, 376, 92)}">${note(id, 'line')}</span>`).join('') + selector() + (SQ[sel].good && !done[sel] ? `<button class="act go2 float" data-do="${sel}" data-u="" data-n="" data-pay="${SQ[sel].pay}" style="${box4(224, 530 + IDS.indexOf(sel) * 101 + 50, 0, 0)};width:auto;height:auto">Deliver</button>` : ''); },
};
}
