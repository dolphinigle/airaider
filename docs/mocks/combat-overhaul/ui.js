(function () {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // [verdict, reason] by quest, first by class, then overridden by style
  const MATCH = {
    plain: {},
    swarm: { black: [1, 'hits all five'], melee: [-1, 'one at a time'], worker: [-1, 'one at a time'], cleave: [0, 'two at a time'], fan: [1, 'two at a time'] },
    big: { melee: [1, 'full damage on one'], ranged: [1, 'full damage on one'], black: [-1, 'hit-all is wasted'], cleave: [-1, 'second hit wasted'], fan: [-1, 'second shot wasted'] },
    evasive: { ranged: [1, 'never dodged'], black: [-1, 'every cast shrugged off'], melee: [-1, 'half its swings shrugged off'], white: [-1, 'shrugged off'], worker: [-1, 'shrugged off'], flurry: [0, 'fast swings wear the dodge down'] },
    thorns: { ranged: [1, 'never touches'], black: [1, 'never touches'], white: [1, 'never touches'], melee: [-1, 'hurt on every swing'], worker: [-1, 'hurt on every swing'], flurry: [-1, 'hurt twice as often'], counter: [-1, 'hurt on every strike back too'] },
    regen: { melee: [1, 'focused damage outruns it'], ranged: [1, 'focused damage outruns it'], black: [-1, 'spread thin, healed back'], dark: [1, 'stops their healing'] },
  };
  const POS = { merc: [[39, 52], [25, 30], [11, 72]], 1: [[68, 52]], 3: [[61, 52], [75, 30], [89, 72]], 5: [[60, 52], [71, 26], [71, 78], [86, 34], [88, 72]] };
  const squad = [{ k: 'melee', style: 'guard' }, { k: 'ranged', style: 'rapid' }, { k: 'black', style: 'fire' }];
  let quest = 'plain', speed = 1, paused = false, S = null, el = {}, last = 0, token = 0;

  function fillStyles(i) {
    const st = $('st' + i), k = squad[i].k; st.textContent = ''; st.hidden = !k;
    if (!k) return;
    for (const key in STYLES[k]) st.add(new Option(STYLES[k][key].name, key));
    if (!STYLES[k][squad[i].style]) squad[i].style = Object.keys(STYLES[k])[0];
    st.value = squad[i].style; st.disabled = k === 'worker';
  }
  for (let i = 0; i < 3; i++) {
    const s = $('sq' + i);
    if (i) s.add(new Option('(empty)', ''));
    for (const k in CLS) s.add(new Option(CLS[k].glyph + ' ' + CLS[k].name, k));
    s.value = squad[i].k; fillStyles(i);
    s.addEventListener('change', () => { squad[i].k = s.value; fillStyles(i); start(); });
    $('st' + i).addEventListener('change', e => { squad[i].style = e.target.value; start(); });
  }
  for (const k in QUESTS) {
    const b = document.createElement('button'); b.textContent = QUESTS[k].name; b.dataset.q = k; b.title = QUESTS[k].note;
    b.addEventListener('click', () => { quest = k; start(); }); $('quests').append(b);
  }
  for (const n of [1, 2, 4]) {
    const b = document.createElement('button'); b.textContent = n + '×'; b.dataset.s = n;
    b.addEventListener('click', () => { speed = n; marks(); }); $('speeds').append(b);
  }
  $('go').addEventListener('click', start);
  $('pause').addEventListener('click', () => { paused = !paused; marks(); });
  function marks() {
    for (const b of $('quests').children) b.setAttribute('aria-pressed', b.dataset.q === quest);
    for (const b of $('speeds').children) b.setAttribute('aria-pressed', +b.dataset.s === speed);
    $('pause').setAttribute('aria-pressed', paused); $('pause').textContent = paused ? 'Resume' : 'Pause';
  }
  // the style table in the page, from the same data the toy runs on
  const tb = $('styles');
  if (tb) for (const k of ['melee', 'ranged', 'black', 'white']) Object.keys(STYLES[k]).forEach((key, i, all) => {
    const st = STYLES[k][key], tr = document.createElement('tr');
    if (!i) { const td = document.createElement('td'); td.rowSpan = all.length; td.className = 'cname k-' + k; td.textContent = CLS[k].glyph + ' ' + CLS[k].name; tr.append(td); }
    for (const t of [st.name, st.rule, st.skins]) { const td = document.createElement('td'); td.textContent = t; tr.append(td); }
    tr.children[i ? 0 : 1].style.fontWeight = 600; tb.append(tr);
  });

  function unitEl(u, x, y, big) {
    const d = document.createElement('div');
    d.className = 'u ' + u.side + ' k-' + (u.side === 'foe' ? 'foe' : u.k) + (big ? ' big' : '');
    d.style.left = x + '%'; d.style.top = y + '%';
    d.innerHTML = '<div class="tok"><span></span></div><div class="bar hp"><b></b></div><div class="bar atk"><b></b></div><small></small>';
    d.querySelector('span').textContent = u.side === 'foe' ? (big ? '👹' : '🐺') : u.c.glyph;
    d.querySelector('small').textContent = u.side === 'foe' ? '' : u.c.name;
    stage.append(d); return d;
  }
  function start() {
    token++; marks();
    const sq = squad.filter(x => x.k); if (!sq.length) { squad[0].k = 'melee'; $('sq0').value = 'melee'; fillStyles(0); return start(); }
    S = makeFight(sq.map(x => ({ k: x.k, style: x.style })), quest); el = {}; stage.textContent = ''; $('recap').hidden = true;
    S.mercs.forEach((m, i) => { el[m.id] = unitEl(m, POS.merc[i][0], POS.merc[i][1]); });
    S.foes.forEach((f, i) => { const p = POS[S.foes.length][i]; el[f.id] = unitEl(f, p[0], p[1], S.foes.length === 1); });
    $('match').textContent = '';
    for (const m of S.mercs) {
      const r = MATCH[quest][m.st] || MATCH[quest][m.k], c = document.createElement('span'); c.className = 'chip k-' + m.k; c.title = m.c.rule;
      c.innerHTML = '<b></b><span></span>'; c.firstChild.textContent = m.c.glyph + ' ' + m.c.name;
      c.lastChild.textContent = r ? (r[0] > 0 ? '✓ ' : r[0] < 0 ? '✗ ' : '· ') + r[1] : '· no edge'; c.lastChild.className = r && r[0] ? (r[0] > 0 ? 'yes' : 'no') : 'soft';
      $('match').append(c);
    }
    paint(); last = 0; const my = token; requestAnimationFrame(function loop(now) {
      if (my !== token) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
      if (!paused && !S.over) { let left = dt * speed; while (left > 0 && !S.over) { const d = Math.min(0.05, left); left -= d; show(S.step(d)); } paint(); }
      if (!S.over) requestAnimationFrame(loop);
    });
  }
  function paint() {
    for (const u of [...S.mercs, ...S.foes]) {
      const d = el[u.id];
      d.querySelector('.hp b').style.transform = 'scaleX(' + (u.hp / u.max) + ')';
      d.querySelector('.atk b').style.transform = 'scaleX(' + (u.out ? 0 : Math.min(1, u.t / u.cd)) + ')';
      d.classList.toggle('out', u.out); d.classList.toggle('shield', !!u.shield && !u.out);
    }
    const c = $('clock'); c.textContent = S.time.toFixed(1) + ' s' + (S.enrage > 0 ? ' · foes enraged +' + Math.round(S.enrage * 100) + '%' : ''); c.classList.toggle('hot', S.enrage > 0);
  }
  const dur = ms => ms / Math.sqrt(speed);
  function centre(id) { const r = el[id].querySelector('.tok').getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top + r.height / 2]; }
  function pop(id, text, cls, dy) {
    const [x, y] = centre(id), p = document.createElement('div'); p.className = 'pop ' + (cls || ''); p.textContent = text;
    p.style.left = (x + (Math.random() * 20 - 10)) + 'px'; p.style.top = (y - 34 + (dy || 0)) + 'px'; stage.append(p);
    p.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: 'translate(-50%,-190%)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-230%)', opacity: 0 }], { duration: dur(900), easing: 'ease-out' }).onfinish = () => p.remove();
  }
  function pulse(id, sel) { if (!reduce) el[id].querySelector(sel).animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(2.6)' }, { transform: 'scaleY(1)' }], { duration: 360 }); }
  function show(acts) {
    for (const a of acts) {
      if (a.t === 'swing' && !reduce) {
        const [x0, y0] = centre(a.from), [x1, y1] = centre(a.to), k = 0.45;
        el[a.from].querySelector('.tok').animate([{ transform: 'none' }, { transform: `translate(${(x1 - x0) * k}px,${(y1 - y0) * k}px)`, offset: 0.4 }, { transform: 'none' }], { duration: dur(320), easing: 'ease-in-out' });
      } else if (a.t === 'bolt' && !reduce) {
        const [x0, y0] = centre(a.from), [x1, y1] = centre(a.to), b = document.createElement('i'); b.className = 'bolt k-' + a.kind;
        b.style.left = x0 + 'px'; b.style.top = y0 + 'px'; stage.append(b);
        b.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${x1 - x0}px,${y1 - y0}px)` }], { duration: dur(200), easing: 'linear' }).onfinish = () => b.remove();
      } else if (a.t === 'wave') {
        const w = document.createElement('i'); w.className = 'wave w-' + a.style; stage.append(w);
        w.animate([{ opacity: 0, transform: 'scaleX(0.2)' }, { opacity: 0.45, transform: 'scaleX(1)', offset: 0.35 }, { opacity: 0 }], { duration: dur(520), easing: 'ease-out' }).onfinish = () => w.remove();
        if (!reduce) el[a.from].querySelector('.tok').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: dur(400) });
      } else if (a.t === 'hit') {
        const to = [...S.mercs, ...S.foes].find(u => u.id === a.to), share = a.dmg / to.max;
        pop(a.to, String(Math.round(a.dmg)), a.down || share > 0.25 ? 'lg' : share < 0.06 ? 'sm' : '');
        if (a.cut) pop(a.to, 'shrugged off', 'tag', 18); else if (a.warded >= 1) pop(a.to, 'blocked ' + Math.round(a.warded), 'tag', 18); else if (a.tough && share >= 0.06) pop(a.to, 'tough', 'tag', 18);
        if (!reduce) el[a.to].querySelector('.tok').animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], { duration: 220 });
      } else if (a.t === 'thorn') pop(a.to, Math.round(a.dmg) + ' thorns', 'sm', 14);
      else if (a.t === 'heal' && a.amt >= 0.5) pop(a.to, '+' + Math.round(a.amt), 'heal', 14);
      else if (a.t === 'capped') pop(a.to, 'no more healing', 'tag', 30);
      else if (a.t === 'push' || a.t === 'rally') pulse(a.to, '.atk');
      else if (a.t === 'ward') pulse(a.to, '.hp');
      else if (a.t === 'end') finish(a);
    }
  }
  function finish(a) {
    paint();
    const b = document.createElement('div'); b.className = 'banner ' + a.result;
    const dn = S.mercs.filter(m => m.out).length;
    b.textContent = a.result === 'win' ? 'Won in ' + a.time.toFixed(0) + ' s' + (dn ? ' · ' + dn + ' down (an injury each)' : '') : 'The squad is down at ' + a.time.toFixed(0) + ' s'; stage.append(b);
    const top = Math.max(1, ...S.mercs.map(m => m.dealt)), r = $('recap');
    r.innerHTML = '<table><thead><tr><th>Merc</th><th>Damage dealt</th><th>Taken</th><th>Healed or blocked for others</th><th>Help received</th><th>HP left</th></tr></thead><tbody></tbody></table>';
    for (const m of S.mercs) {
      const tr = document.createElement('tr'); tr.className = 'k-' + m.k;
      tr.innerHTML = '<td class="cname"></td><td class="n"><span class="meter"></span><span></span></td><td class="n"></td><td class="n"></td><td class="n"></td><td class="n"></td>';
      tr.children[0].textContent = m.c.glyph + ' ' + m.c.name;
      tr.querySelector('.meter').style.width = Math.round(90 * m.dealt / top) + 'px'; tr.children[1].lastChild.textContent = Math.round(m.dealt);
      tr.children[2].textContent = Math.round(m.taken); tr.children[3].textContent = m.healed >= 0.5 ? Math.round(m.healed) : '';
      tr.children[4].textContent = m.got >= 0.5 ? Math.round(m.got) + (m.help <= 0.01 ? ' (the most allowed)' : '') : '';
      tr.children[5].textContent = m.out ? 'down' : Math.round(m.hp);
      r.querySelector('tbody').append(tr);
    }
    r.hidden = false;
  }
  start();
})();
