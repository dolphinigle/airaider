const FOE = { wolf: 'orc', orc: 'wolf', sabre: 'orc' }, KIND = { wolf: 'strike', orc: 'slow', sabre: 'slow' };
async function loadUnit(u) { const M = MARKS[u], S = { kind: KIND[u] }; await Promise.all(Object.keys(M).map(async f => S[f] = await loadFrame(IMGS[M[f].file], M[f])));
  const tip = f => (S[f].m.tools || []).filter(t => t.tip).map(t => t.tip), a = tip('windup'), b = tip('attack'); S.trails = b.map((p, i) => [a[i] || a[0], p]); S.reach = Math.max(...b.map(p => p[0])); S.hitY = b.reduce((z, p) => z + p[1], 0) / b.length;
  if (S.kind === 'strike') { S.tipA = tip('work')[0]; S.tipB = tip('work-b')[0]; } return S; }

const V = k => 'v2-' + k, UN = { orc: 'orc-man--thrall-cooking-1', wolf: 'wolfkin-man--two-handed-heavy-2', elf: 'elf-woman--mining-1', cat: 'catkin-woman--thrall-magic-2', dragon: 'dragonkin-man--bow-1', sabre: 'easterner-woman--dual-wield-2' };
const FOE2 = { orc: 'wolf', wolf: 'orc', elf: 'orc', cat: 'orc', dragon: 'orc', sabre: 'orc' }, KIND2 = { wolf: 'strike', elf: 'strike', orc: 'slow', cat: 'slow', dragon: 'slow', sabre: 'slow' };
async function loadUnit2(u) { const M = MARKS[V(UN[u])], S = { kind: KIND2[u] }; const src = f => IMGS[f];
  await Promise.all(Object.keys(M).map(async f => S[f] = await loadFrame(src(M[f].file), M[f])));
  const m = f => S[f].m, tip = f => (m(f).tools || []).filter(t => t.tip).map(t => t.tip), hand = f => [m(f).nearHand, m(f).farHand].filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 1), T = f => tip(f).length ? tip(f) : hand(f), a = T('windup'), b = T('attack');
  S.trails = tip('attack').map((p, i) => [a[i] || a[0], p]); S.reach = Math.max(...b.map(p => p[0])); S.hitY = b.reduce((z, p) => z + p[1], 0) / b.length;
  const sa = m('work').still, sb = m('work-b').still; if (!sa.length || !sb.length) S.workOff = gap(m('work'), m('work-b'))[0];
  if (S.kind === 'strike') { if (tip('work')[0] && tip('work-b')[0]) { S.tipA = tip('work')[0]; S.tipB = tip('work-b')[0]; } else S.kind = 'slow'; } return S; }
