const FOE = { wolf: 'orc', orc: 'wolf', sabre: 'orc' }, KIND = { wolf: 'strike', orc: 'slow', sabre: 'slow' };
async function loadUnit(u) { const M = MARKS[u], S = { kind: KIND[u] }; await Promise.all(Object.keys(M).map(async f => S[f] = await loadFrame(`grid/${M[f].file}`, M[f])));
  const tip = f => (S[f].m.tools || []).filter(t => t.tip).map(t => t.tip), a = tip('windup'), b = tip('attack'); S.trails = b.map((p, i) => [a[i] || a[0], p]); S.reach = Math.max(...b.map(p => p[0])); S.hitY = b.reduce((z, p) => z + p[1], 0) / b.length;
  if (S.kind === 'strike') { S.tipA = tip('work')[0]; S.tipB = tip('work-b')[0]; } return S; }
