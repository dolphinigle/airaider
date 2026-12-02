#!/usr/bin/env python3
"""E-0432: rebuild the Enemy Concepts page (docs/design/enemy-concepts.artifact.html) from the enemy table: E-0403's 22 types and this
folder's new ones (D-1218), every row with its poses. The page keeps its look (its <style> block is reused) and loads its data from
docs/design/enemy-concepts-data.json (published beside it).
  python3 build-concepts.py        -> writes both files; a type whose table is not written yet shows as "being written"."""
import json, re, glob, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OLD = glob.glob(os.path.join(ROOT, 'experiments', 'E-0403-*'))[0]
PAGE = os.path.join(ROOT, 'docs', 'design', 'enemy-concepts.artifact.html')
DATA = os.path.join(ROOT, 'docs', 'design', 'enemy-concepts-data.json')
FOE = os.path.join(ROOT, 'docs', 'design', 'foe-archetypes.artifact.html')

src = open(PAGE).read()
style = re.search(r'<style>.*?</style>', src, re.S).group(0)
style = style if '.tabs .grp' in style else style.replace('</style>', """
.tabs .grp { flex-basis: 100%; font-family: var(--mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-top: 4px; }
.tabs button { font-size: 16px; padding: 4px 12px; }
.tabs button.new::after { content: " new"; font-family: var(--mono); font-size: 10px; color: var(--gold); }
.swatches { display: flex; gap: 4px; flex-wrap: wrap; } .swatches span { width: 22px; height: 22px; border-radius: 5px; border: 1px solid var(--line); display: inline-block; }
.card .cols { display: flex; gap: 3px; } .card .cols span { width: 14px; height: 14px; border-radius: 3px; border: 1px solid var(--line); }
.card .sig { font-size: 12.5px; color: var(--boss); }
.card .ln { font-size: 13px; line-height: 1.45; } .card .ln b { font-weight: 600; color: var(--muted); font-size: 11px; font-family: var(--mono); text-transform: uppercase; letter-spacing: .05em; }
.card details { font-size: 12.5px; line-height: 1.45; border-top: 1px dashed var(--line); padding-top: 6px; }
.card summary { cursor: pointer; font-family: var(--mono); font-size: 11px; color: var(--info); }
.card dl { display: grid; grid-template-columns: max-content minmax(0, 1fr); gap: 3px 8px; margin: 6px 0 0; } .card dt { font-family: var(--mono); font-size: 10.5px; color: var(--muted); } .card dd { margin: 0; }
.pending { padding: 18px; border: 1px dashed var(--line); border-radius: 12px; color: var(--muted); }
</style>""")

ARCH = [['Melee', 'Guardian', 'tank: holds the front'], ['Melee', 'Heavyweight', 'slow, big hits'], ['Melee', 'Rogue', 'fast hits, dies fast'], ['Melee', 'Balanced Fighter', 'the plain fighter'],
        ['Ranged', 'Sniper', 'slow big shots from the back'], ['Ranged', 'Shooter', 'steady fast shots'], ['Ranged', 'Thrower', 'throws from the front'], ['Ranged', 'Alchemist', 'bombs, poison, brews'],
        ['Magic', 'Hexer', 'weakens and slows the squad'], ['Magic', 'Area Damage Wizard', 'hits every merc at once'], ['Magic', 'Single Target Wizard', 'one big bolt'], ['Magic', 'Frontline Mage', 'an elemental blade in front'],
        ['Spirit', 'Support Mage', 'buffs, shields, small heals'], ['Spirit', 'Witch', 'marks, burns, curses'], ['Spirit', 'Paladin', 'tank who lifts the line'], ['Spirit', 'Animal Master', 'fights through its animal']]

foe = json.loads(re.search(r'const TYPES = (\[.*?\]);', open(FOE).read()).group(1))
slug = lambda n: re.sub(r'[^a-z]+', '-', n.lower()).strip('-')
quotas = json.load(open(os.path.join(OLD, 'quotas.json')))['types']
for f in sorted(glob.glob(os.path.join(HERE, 'quotas-*.json'))): quotas.update(json.load(open(f)))
NEW = {'Northern Jarldom', 'Western Kingdom', 'Eastern Empire', 'Southern Isles', 'Wolfkin Tribes', 'Catfolk Bazaar', 'Elven Woods', 'Dragon Throne', 'Orc Horde', 'Zombies', 'Devils', 'Celestials', 'Golems'}
KEEP = ['type', 'archetype', 'rank', 'name', 'member', 'people', 'race', 'gender', 'heritage', 'skin', 'height_cm', 'build', 'body', 'face', 'expression', 'archetype_family', 'twist', 'personality',
        'clothing_family', 'clothes', 'details', 'gear', 'item', 'colors', 'look', 'tone', 'signature']

types, counts = [], {'rows': 0, 'poses': 0}
for t in foe:
    if t['name'] == 'Unknown': continue
    s = slug(t['name'])
    if s == 'ensorcelled-thralls' or t['name'] == 'Ensorcelled thralls': s = 'ensorcelled-thralls'
    folder = HERE if t['name'] in NEW else OLD
    tf, pf = os.path.join(folder, 'table', s + '.json'), os.path.join(folder, 'poses', s + '.json')
    rows = json.load(open(tf)) if os.path.exists(tf) else []
    poses = {(p['archetype'], p['rank']): p['poses'] for p in json.load(open(pf))} if os.path.exists(pf) else {}
    out = []
    for r in rows:
        o = {k: r[k] for k in KEEP if r.get(k) not in (None, '', [])}
        o['poses'] = poses.get((r['archetype'], r['rank']))
        counts['rows'] += 1; counts['poses'] += o['poses'] is not None
        out.append(o)
    q = quotas.get(s, {})
    types.append({'id': s, 'name': t['name'], 'new': t['name'] in NEW, 'faction': t.get('faction'), 'resist': t['resist'], 'weak': t['weak'],
                  'look': t['look'], 'lean': [t['lean'][a[1]] for a in ARCH], 'members': q.get('members', []), 'palette': q.get('palette', []),
                  'cast': q.get('cast'), 'rows': out})
json.dump({'arch': ARCH, 'types': types}, open(DATA, 'w'), ensure_ascii=False, separators=(',', ':'))

ntypes = len(types); written = sum(1 for t in types if len(t['rows']) == 32)
page = f"""<title>Enemy Concepts</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">
{style}

<div class="wrap">
<header>
  <div class="eyebrow">airaider v5 · enemy presentation · D-1103 points 272-300, 874-879 · D-1218 · 2026-12-02</div>
  <h1>Enemy Concepts</h1>
  <p class="lede">Every (enemy type, archetype, rank) the art draws, rank normal or boss, with its look and its poses: {ntypes} drawn types (Unknown borrows the others' sheets) × 16 archetypes × 2 = {ntypes * 32} concepts. The first 22 types are E-0403's table; the 13 new types of D-1218 (marked new) are E-0432's. Tap a card's poses to read the nine boxes its sheet draws.</p>
</header>

<section>
  <div class="sec-head"><div class="eyebrow">1</div><h2>The rules every concept follows</h2></div>
  <ul class="rules">
    <li><b>The role reads the same at both ranks.</b> A rank keeps its archetype's weapon family and stance: a Heavyweight always swings something big and slow, a Sniper always has the long launcher.</li>
    <li><b>Normal and boss only</b> (point 273): an elite fights on its normal sheet. A boss is a titled champion, 20-40% taller, with a signature no common has (an outsized weapon, a crown, armour no common wears), never a mount (point 289). Boss titles are stand-ins the AI renames.</li>
    <li><b>Types are factions with members</b> (point 287): a type's rows draw from its members, a main member carrying it and a minor one about a tenth. <b>The nine faction types are that faction's own forces, all of its race</b> (point 875), used above all in faction conflict quests and rarely as ordinary enemies (D-1219).</li>
    <li><b>Enemies feel good to defeat</b> (point 288): menacing, evil, cool, drawn well, never goofy (point 276); personas from a short evil list; smiles rare and cruel.</li>
    <li><b>The art rules are the mercs'</b>: people hot but SFW, adults only, the mercs' body words as an inspiration; no bulge; no dogs or hounds outside the Beasts; no riders; never the word "slave".</li>
    <li><b>The sheet draws no effects</b> (point 261): each card's last line names the item the effects read will find and where a cast leaves from. Each type has a cast colour of its own, never its Weakness's colour.</li>
    <li><b>Poses</b> (points 299-300): nine boxes a sheet (idle, hurt, cry, kneel, wind-up, attack, corpse, cast wind-up, cast), the attack and cast at most a short burst at the hand or weapon (point 864).</li>
  </ul>
</section>

<nav class="tabs" role="tablist" aria-label="Enemy type" id="tabs"></nav>
<div id="type"></div>

<section>
  <div class="sec-head"><div class="eyebrow">3</div><h2>The count</h2></div>
  <div class="scroll"><table>
    <thead><tr><th>What</th><th>How many</th><th>Why</th></tr></thead>
    <tbody>
      <tr><td>Normal sheets</td><td>{ntypes * 16}</td><td>{ntypes} drawn types × 16 archetypes (E-0403 draws a boss on its archetype's normal sheet); 352 drawn, {(ntypes - 22) * 16} for the new types</td></tr>
      <tr><td>Boss concepts</td><td>{ntypes * 16}</td><td>one per (type, archetype); a boss's own splash and sheet wait (presentation.md)</td></tr>
      <tr><td>Written so far</td><td>{written} of {ntypes} types</td><td>{counts['rows']} rows, {counts['poses']} with poses</td></tr>
      <tr><td>Real game, later</td><td>× 2</td><td>two versions of every concept: male and female when gendered, two distinct ones when not (FT-034)</td></tr>
    </tbody>
  </table></div>
  <p class="note">The type's leaning (1 rare to 3 common, Foe Archetypes section 6) is shown beside each archetype: a rare one is still drawn, since every combination can be dealt.</p>
</section>
</div>

<script>
const CLS = {{ Melee: '--melee', Ranged: '--ranged', Magic: '--magic', Spirit: '--spirit' }};
const SLOTS = ['idle', 'hurt', 'cry', 'kneel', 'windup', 'attack', 'corpse', 'castWindup', 'cast'];
const tabs = document.getElementById('tabs'), host = document.getElementById('type');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({{ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }})[c]);
const hex = h => /^#[0-9a-fA-F]{{6}}$/.test(h) ? h : '#888888';
let D = null;
function card(r) {{
  if (!r) return '<div class="card pending">being written</div>';
  const who = [r.member, r.people ? [r.race, r.gender, r.build].filter(Boolean).join(' ') : [r.race, r.build, r.tone].filter(Boolean).join(' · ')].filter(Boolean).join(' · ');
  const ln = (k, v) => v ? `<div class="ln"><b>${{k}}</b> ${{esc(v)}}</div>` : '';
  const poses = r.poses ? `<details><summary>poses</summary><dl>${{SLOTS.filter(k => r.poses[k]).map(k => `<dt>${{k}}</dt><dd>${{esc(r.poses[k])}}</dd>`).join('')}}</dl></details>` : '';
  return `<div class="card ${{r.rank === 'boss' ? 'boss' : 'common'}}"><div class="rk">${{r.rank}}</div>
    <div class="top"><span class="nm">${{esc(r.name)}}</span><span class="h">${{esc(r.height_cm)}} cm</span></div>
    <div class="who">${{esc(who)}}</div>
    ${{r.look ? `<div class="look">${{esc(r.look)}}</div>` : ''}}
    ${{ln('body', r.body)}}${{ln('face', (r.face ?? '') + (r.expression ? '; ' + r.expression : ''))}}${{ln('wears', r.clothes)}}${{ln('gear', r.gear)}}${{ln('marks', r.details)}}
    ${{r.signature ? `<div class="sig">★ ${{esc(r.signature)}}</div>` : ''}}
    <div class="ln"><b>persona</b> ${{esc(r.archetype_family)}}: ${{esc(r.twist)}}</div>
    <div class="cols">${{(r.colors ?? []).map(c => `<span style="background:${{hex(Array.isArray(c) ? c[1] : c)}}" title="${{esc(Array.isArray(c) ? c[0] : c)}}"></span>`).join('')}}</div>
    <div class="fx">${{esc(r.item)}}</div>${{poses}}</div>`;
}}
function render(id) {{
  const t = D.types.find(x => x.id === id) || D.types[0];
  [...tabs.querySelectorAll('button')].forEach(b => b.setAttribute('aria-selected', b.dataset.id === t.id));
  const chips = t.resist ? `<span class="chip res">resists ${{esc(t.resist)}}</span><span class="chip weak">weak to ${{esc(t.weak)}}</span>` : '<span class="chip">neutral: no Resist or Weakness</span>';
  let html = `<section><div class="sec-head"><div class="eyebrow">2 · ${{D.types.indexOf(t) + 1}} of ${{D.types.length}}${{t.new ? ' · new (D-1218)' : ''}}</div><h2>${{esc(t.name)}}</h2></div>
  <div class="typehead"><dl class="facts">
    <dt>Matchup</dt><dd class="chips">${{chips}}</dd>
    <dt>Look</dt><dd>${{esc(t.look)}}${{t.faction ? ` · all ${{esc(t.faction)}}` : ''}}</dd>
    <dt>Members</dt><dd>${{t.members.map(m => `<b>${{esc(m[0])}}</b> (${{esc(m[1])}}): ${{esc(m[2])}}`).join('<br>') || '<span class="note">being written</span>'}}</dd>
  </dl><dl class="facts">
    <dt>Palette</dt><dd><div class="swatches">${{t.palette.map(c => `<span style="background:${{hex(c[1])}}" title="${{esc(c[0])}}"></span>`).join('')}}</div><div class="note">${{t.palette.map(c => esc(c[0])).join(', ')}}</div></dd>
    <dt>Cast colour</dt><dd>${{t.cast ? `<div class="swatches"><span style="background:${{hex(t.cast[1])}}"></span></div><div class="note">${{esc(t.cast[0])}}</div>` : ''}}</dd>
  </dl></div>
  <div class="colheads"><div>Archetype</div><div>Normal</div><div class="b">Boss</div></div>`;
  let cls = '';
  D.arch.forEach(([c, a, role], i) => {{
    if (c !== cls) {{ cls = c; html += `<div class="classhead" style="--c:var(${{CLS[c]}})"><h3>${{c}}</h3></div>`; }}
    const L = t.lean[i], n = t.rows.find(r => r.archetype === a && r.rank === 'normal'), b = t.rows.find(r => r.archetype === a && r.rank === 'boss');
    html += `<div class="row" style="--c:var(${{CLS[c]}})"><div class="arch"><b>${{a}}</b><span class="role">${{role}}</span>
      <span class="lean">lean <i>${{'●'.repeat(L)}}${{'○'.repeat(3 - L)}}</i></span></div>${{card(n)}}${{card(b)}}</div>`;
  }});
  host.innerHTML = html + '</section>';
}}
fetch('enemy-concepts-data.json').then(r => r.json()).then(d => {{
  D = d;
  for (const [label, pick] of [['The first 22 (E-0403)', t => !t.new], ['New (D-1218, E-0432)', t => t.new]]) {{
    const g = document.createElement('div'); g.className = 'grp'; g.textContent = label; tabs.appendChild(g);
    D.types.filter(pick).forEach(t => {{ const b = document.createElement('button'); b.textContent = t.name; b.dataset.id = t.id; b.setAttribute('role', 'tab'); if (t.new) b.className = 'new';
      b.onclick = () => {{ history.replaceState(null, '', '#' + t.id); render(t.id); }}; tabs.appendChild(b); }});
  }}
  addEventListener('hashchange', () => render(location.hash.slice(1)));
  render(location.hash.slice(1));
}}).catch(() => {{ host.innerHTML = '<p class="pending">The concepts data did not load.</p>'; }});
</script>
"""
open(PAGE, 'w').write(page)
print(f'{ntypes} types, {written} written, {counts["rows"]} rows, {counts["poses"]} with poses; data {os.path.getsize(DATA) // 1024} KB')
