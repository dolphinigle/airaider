#!/usr/bin/env python3
"""E-0676, every skill twice and every kind of find twice (the designer, 2026-12-26): what demo3.js needs -> raw/round3/pilot (d3-*.webp, sounds3.json) and the scenes' data.
A row: skill, curio, kit (how demo3.js plays it), what it is made of, more. The scene is laid out as stills.py does; the touch points are Haiku's (points3.py). The words are samples."""
import base64, glob, html, json, os, sys
import numpy as np
import stills as S, points3 as P3
PUB = '/mnt/work/airaider/1/v5/public/'; RELIC = '/mnt/work/airaider/assets/v6/relics/'
SKILLS = [
 ('Alchemy', 'caves-c5-1', 'pour', 'pot', dict(col='#ff9d3c')), ('Alchemy', 'p10-w4', 'acid', 'metal', dict(col='#8fe04a')),
 ('Animal Handling', 't16-w6', 'talk', 'animal', dict(more='heart', says="What a fine horn!|The finest in the whole forest.", voice='flatterer--woman')), ('Animal Handling', 'fest-w1', 'talk', 'plant', dict(more='heart', says="Easy, big fellow.|We're only passing through.", voice='gentle-giant--man')),
 ('Artistry', 't16-w2', 'juggle', 'animal', {}), ('Artistry', 't16-w7', 'music', 'animal', {}),
 ('Athletics', 't16-w4', 'heave', 'metal', {}), ('Athletics', 't16-w14', 'heave', 'stone', dict(icon='goods/jewelry')),
 ('Cooking', 'p10-c1-2', 'cook', 'pot', dict(col='#f2c14e', icon='goods/beer')), ('Cooking', 't16-w16', 'cook', 'plant', dict(col='#5ab8ff', icon='goods/honey')),
 ('Crafting', 't16-w1', 'snip', 'machine', dict(col='#8a5a2e')), ('Crafting', 't16-w3', 'chisel', 'metal', {}),
 ('Doctor', 'caves-c4-1', 'tend', 'cloth', {}), ('Doctor', 'doc-w1', 'tend', 'plant', {}),
 ('Intimidation', 't16-w5', 'shout', 'water', dict(says='Get back in there!', voice='bully--man')), ('Intimidation', 'caves-w4', 'shout', 'metal', dict(says='Hands up! Now!', voice='bully--woman')),
 ('Leadership', 'caves-c2-1', 'talk', 'person', dict(more='gold', says='You got this far alone.|Come the rest of the way with us.', voice='born-leader--man')), ('Leadership', 'fest-c1-1', 'talk', 'person', dict(more='gold', says='Last month nine of us held a fort.|Come and be number ten.', voice='born-leader--woman')),
 ('Lore', 't16-w15', 'read', 'pot', dict(icon='goods/wine')), ('Lore', 'p10-w8', 'read', 'stone', dict(col='#ff6a4a')),
 ('Magic', 'fest-w3', 'spell', 'plant', dict(el='fire')), ('Magic', 'caves-c4-2', 'spell', 'plant', dict(el='frost', arch='frost')),
 ('Melee', 'p10-w1', 'hit', 'wood', dict(arm='blunt')), ('Melee', 'p10-w2', 'hit', 'ice', dict(arm='spear', arch='polearm')),
 ('Mining', 'p10-c2-2', 'mine', 'stone', dict(icon='goods/jewelry')), ('Mining', 'caves-w2', 'mine', 'metal', dict(icon='goods/gems')),
 ('Nature', 't16-w12', 'wither', 'plant', {}), ('Nature', 't16-w11', 'flowers', 'person', {}),
 ('Negotiation', 't16-w10', 'talk', 'person', dict(more='coin', says="Between us two: I'll pay|a thousand gold for the lot.", voice='smooth-talker--man')), ('Negotiation', 't16-w9', 'talk', 'person', dict(more='coin', says="I'll buy every fish you have,|if you do that to the other guards too.", voice='smooth-talker--woman')),
 ('Ranged', 'caves-c5-2', 'shot', 'shell', {}), ('Ranged', 'fest-w2', 'shot', 'fire', dict(arch='bow')),
 ('Roguery', 'fest-w4', 'sneak', 'metal', {}), ('Roguery', 'p10-c1-1', 'swap', 'pot', dict(icon='goods/jewelry')),
 ('Smithing', 't16-w13', 'hammer', 'metal', {}), ('Smithing', 'p10-w5', 'chain', 'metal', {}),
 ('Spirit', 't16-w8', 'bless', 'water', dict(says='Lady, we ask for your blessing.', voice='gentleman--man')), ('Spirit', 'caves-c2-2', 'holy', 'bone', dict(box=1)),
 ('Survival', 'fest-c5-2', 'torch', 'fire', {}), ('Survival', 'caves-c1-1', 'snip', 'silk', {}),
 ('Tailoring', 'p10-w3', 'sew', 'cloth', dict(col='#e8e4da')), ('Tailoring', 'p10-w7', 'sew', 'cloth', dict(col='#8fb4d8'))]
THINGS = [
 ('Loot box', 'Crafting', 'fest-c2-2', 'chisel', 'wood', dict(box=1)), ('Loot box', 'Athletics', 'caves-c2-2', 'heave', 'bone', dict(box=1)),
 ('Gold', 'Melee', 'fest-c2-1', 'hit', 'wood', dict(arm='blunt', gold=1)), ('Gold', 'Roguery', 'caves-c1-2', 'lock', 'wood', dict(gold=1)),
 ('Goods', 'Cooking', 'fest-c3-2', 'cook', 'cloth', dict(col='#ffd84a', cut=1, icon='goods/cheese')), ('Goods', 'Tailoring', 'caves-c3-2', 'snip', 'silk', dict(icon='goods/silk')),
 ('Material', 'Alchemy', 'fest-c3-1', 'pour', 'magic', dict(col='#9fd8ff', icon='goods/spirit-essence')), ('Material', 'Smithing', 'caves-w2', 'hammer', 'metal', dict(icon='goods/gems')),
 ('Valuable item', 'Artistry', 'fest-c4-1', 'music', 'cloth', dict(icon='goods/art')), ('Valuable item', 'Crafting', 't16-w14', 'chisel', 'stone', dict(icon='goods/jewelry')),
 ('Heals the squad', 'Cooking', 'fest-c4-2', 'cook', 'fire', dict(col='#ffb35c', heal=1)), ('Heals the squad', 'Survival', 'caves-c4-1', 'tend', 'cloth', {})]
ARCH = {'Magic': 'fire', 'Melee': 'two-handed-heavy', 'Ranged': 'crossbow', 'Spirit': 'holy'}
RACE = 'elf-woman orc-man easterner-woman catkin-man northerner-woman dragonkin-man southerner-woman wolfkin-man westerner-woman elf-man orc-woman easterner-man catkin-woman northerner-man dragonkin-woman southerner-man wolfkin-woman westerner-man'.split()
POSE = {'hit': 'windup attack', 'shot': 'windup attack', 'spell': 'windup attack', 'holy': 'windup attack', 'wither': 'windup attack', 'talk': 'talk', 'bless': 'talk', 'shout': 'angry', 'sneak': 'walk walk-b'}
SND = {f'{k}{n}': f'v6-act-{k}-{n}' for k in 'burn chisel cut hammer heave music pick pour pray read sneak tend'.split() for n in (1, 2)}
SND |= {f'open-{m}': f'v6-open-{m}-1' for m in 'animal bone cloth fire machine magic metal plant pot stone water wood'.split()} | {f'swing-{a}': f'v6-swing-{a}-1' for a in ('blunt', 'spear', 'crossbow', 'bow')} | {f'land-{a}': f'v6-land-{a}-1' for a in ('blunt', 'spear', 'crossbow', 'bow')}
SND |= {'cast-fire': 'cast-fire-1', 'cast-frost': 'cast-frost-1', 'cast-spirit': 'cast-spirit-1', 'land-fire': 'v6-land-spell-fire-1', 'land-frost': 'v6-land-spell-frost-1', 'land-spirit': 'v6-land-spell-spirit-1', 'coins': 'coins-pile-1', 'coin': 'coins-few-1', 'take': 'pick-up-1', 'loot': 'loot-rare-1', 'heal': 'heal-1', 'pass': 'pass-1', 'throw': 'throw-1', 'unlock': 'lock-open-1', 'stone': 'hit-stone-1', 'rustle': 'rustle-1', 'sew': 'v6-step-cloth-1', 'melt': 'v6-land-flask-1', 'captive': 'v6-captive'}
HAND = {'Doctor', 'Roguery'}   # every one of them has a dark second figure (patient, victim) in the Work pictures (solo.py): on a curio they reach out a hand, their Talk picture
def poses(kit, skill): return POSE.get(kit) or ('idle talk' if skill in HAND else 'work work-b')
def scenes(): return [(f's{i}', None, *r) for i, r in enumerate(SKILLS)] + [(f'f{i}', *r) for i, r in enumerate(THINGS)]
def cast():   # the merc of each scene: stills.py's own when it has this skill, else a new one of the right archetype, no race twice in a row
    out, used, n = {}, set(), 0
    for key, _, skill, id, kit, mat, m in scenes():
        room, s, u = S.CAST[id]
        if s != skill or 'arch' in m or u in used:
            arch = m.get('arch') or ARCH.get(skill) or skill.lower().replace(' ', '-')
            while True:
                n += 1; c = [x for x in sorted(glob.glob(S.FX + f'data/{RACE[n % 18]}--{arch}-*.json')) if os.path.basename(x)[:-5] not in used]
                if c: u = os.path.basename(c[0])[:-5]; break
        used.add(u); out[key] = u
    return out
def data(PUBDIR, new=None):   # the pictures go into one pack for every six scenes: pilot/d3-p<n>.json
    PD = 'raw/play/d3pics'; os.makedirs(PD, exist_ok=True)
    A = cast(); need = {}; sc = {}; from_ = S.Image; W, H, FL = S.W, S.H, S.FL
    save = lambda im, n, q=88: im.save(f'{PD}/{n}.webp', quality=q)
    for key, _, skill, id, kit, mat, m in scenes():
        for p in 'idle walk walk-b celebrate rest'.split() + poses(kit, skill).split(): need.setdefault(A[key], {})[p] = 1
    M, names = {}, {}
    for n, u in enumerate(sorted(need)):   # one strip a merc, all its pictures in a row
        d = json.load(open(S.FX + f'data/{u}.json')); im = from_.open(S.FX + f'cut/{u}.png').convert('RGBA'); fs = {p: d['frames'][p] for p in need[u]}; strip = from_.new('RGBA', (sum(f['size'][0] + 4 for f in fs.values()), max(f['size'][1] for f in fs.values()))); x = 0; F = {}
        for p, f in fs.items():
            (ax, ay), (w, h) = f['at'], f['size']; strip.paste(im.crop((ax, ay, ax + w, ay + h)), (x, 0)); it = next((i['emit'] for i in f.get('items', []) if i.get('emit')), None); F[p] = dict(x=x, w=w, h=h, a=f['anchor'], mouth=f['points'].get('mouth') or f['points']['head'], crown=f['points']['crown'], hand=f['points'].get('handF') or f['points']['chest'], tip=it or f['points'].get('handF') or f['points']['chest'], front=f['front']); x += w + 4
        names[u] = f'd3-m{n}'; save(strip, names[u]); M[names[u]] = dict(k=S.CM / d['px_per_cm'], f=F)
    icons, cur = {}, {}
    acts = list(A.values())
    for i, (key, group, skill, id, kit, mat, m) in enumerate(scenes()):
        q, d = S.CUR[id]; room = next(r for r in d['rooms'] if r['name'] == S.CAST[id][0]); assert room['name'] in q['rooms']; a, b, left, far, dy = S.layout(id); pose = next(p for s, _, p in q['skills'] if s == skill); text = next(t for s, t, _ in q['skills'] if s == skill)
        cx = left + a.width / 2; at = lambda c: [round(max(0, min(W - c.width, cx - c.width / 2))), FL - c.height + 6 + dy]
        if id not in cur: cur[id] = 1; save(a, f'd3-{id}-a', 90); save(b, f'd3-{id}-b', 90)
        J = json.load(open(P3.file(id))); hit = next(([h['x'], h['y']] for h in J['hits'] if h['skill'] == skill), None); assert hit, (id, skill); (ax, ay) = at(a); hx, hy = hit[0] * a.width, hit[1] * a.height
        al = a.split()[3]; row = al.crop((0, max(0, int(hy) - 8), a.width, min(a.height, int(hy) + 8))).point(lambda v: 255 * (v > 128)).getbbox(); edge = row[0] if row else 0
        fr = M[names[A[key]]]; K, f = fr['k'], fr['f'][poses(kit, skill).split()[-1]]; reach = (f['front'] - f['a'][0]) * K; tool = kit in ('snip', 'chisel', 'hammer', 'mine', 'lock', 'cook', 'pour', 'heave', 'torch', 'tend', 'swap', 'hit', 'sew')
        c = [ax + min(hx, edge + (150 if kit == 'hit' else 100)), ay + hy] if tool else [ax + hx, ay + hy]; feet = left + far
        x = min(c[0] - reach + 26, feet + 30) if tool else feet - reach - (150 if kit in ('shot', 'spell', 'holy', 'wither', 'acid') else 60)
        if kit == 'sneak': x = feet - 40
        x = max(x, 430)
        U = from_.open(f"{PD}/{names[A[key]]}.webp").convert('RGBA'); ends = [(f, a), (fr['f']['rest' if 'Rest' in pose else 'celebrate'], b)]
        def cover(f, c):   # how much of the thing the merc hides
            m = from_.new('L', (W + 400, H + 200)); t = m.copy(); p = U.crop((f['x'], 0, f['x'] + f['w'], f['h'])).resize((round(f['w'] * K), round(f['h'] * K))).split()[3]; m.paste(p, (round(x - f['a'][0] * K), round(FL - f['a'][1] * K))); t.paste(c.split()[3], tuple(at(c))); m, t = [np.asarray(v) > 128 for v in (m, t)]; return (m & t).sum() / t.sum()
        while x > 430 and max(cover(*e) for e in ends) > .1 and (not tool or edge + ax - (x + reach) < 60): x -= 12
        if tool: c[0] = max(ax + edge + 8, min(c[0], x + reach + 60))
        if kit == 'torch': c = [ax + .2 * a.width, ay + hy]
        x = round(x); pals = [names[acts[i // 6 * 6 + (i + n) % 6]] for n in (2, 4)]
        for k in [m.get('icon')] + (['box'] if m.get('box') else []):
            if k and k not in icons: src = PUB + ('img/prop-chest.webp' if k == 'box' else f'img/{k}.png'); im = from_.open(src).convert('RGBA'); im = im.crop(im.getbbox()); im.thumbnail((150, 150)); icons[k] = f"d3-i-{k.split('/')[-1]}"; save(im, icons[k])
        holds = q['holds']; o = dict(skill=skill, name=q['name'], text=text, after=q['after'], group=group, kit=kit, mat=mat, room=room['picture'], cur=f'd3-{id}', a=at(a) + [a.width, a.height], b=at(b) + [b.width, b.height], feet=round(cx), low=FL + dy, laid=bool(far), act=names[A[key]], x=x, pals=pals, c=[round(v) for v in c], hit=[round(ax + hx), round(ay + hy)], src=J['sources'], rest='Rest' in pose, heal=bool(m.get('heal') or 'heals the squad' in holds), join='recruit' in holds, wild=any(h.endswith(('hurt', 'injury')) for h in holds), captive='captive' in holds, icon=icons.get('box' if m.get('box') else m.get('icon')), **{k: v for k, v in m.items() if k in ('col', 'more', 'says', 'arm', 'el', 'gold', 'box', 'cut')})
        if skill in HAND and kit not in POSE: o['p'] = ['idle', 'talk']
        if 'voice' in m: o['voice'] = m['voice']
        if kit == 'shot': o['arm'] = 'bow' if m.get('arch') == 'bow' else 'crossbow'
        sc[key] = o
    snd = {k: PUB + f'sound/{v}.ogg' for k, v in SND.items()} | {o['voice']: PUB + f"audio/voice/{o['voice']}/{'angry' if o['kit'] == 'shout' else 'base'}.ogg" for o in sc.values() if 'voice' in o}
    json.dump({k: base64.b64encode(open(f, 'rb').read()).decode() for k, f in snd.items()}, open(PUBDIR + '/sounds3.json', 'w')); O = list(sc.values()); b64 = lambda f: base64.b64encode(open(f, 'rb').read()).decode()
    for n in range(0, len(O), 6): json.dump({f: b64(f'{PD}/{f}.webp') for f in sorted({f for o in O[n:n + 6] for f in [o['cur'] + '-a', o['cur'] + '-b', o['act'], *o['pals'], o['icon']] if f})}, open(f'{PUBDIR}/d3-p{n // 6}.json', 'w'))
    for n, o in enumerate(O): o['pack'] = n // 6
    return json.dumps(dict(mercs=M, scenes=sc, F=FL, W=W, H=H), ensure_ascii=False)
def buttons():
    e = html.escape; out, last = [], None
    for key, group, skill, id, *_ in scenes():
        h = group or skill
        if h != last: out.append([h, 1 if group else 0, []]); last = h
        out[-1][2].append(f'<button data-demo3="{key}" aria-pressed="false">{e(S.CUR[id][0]["name"])}</button>')
    row = lambda g: ''.join(f'<div class="d3r"><b>{e(h)}</b>{"".join(b)}</div>' for h, t, b in out if t == g)
    return f'<h3>The 21 skills</h3><div class="d3g">{row(0)}</div><h3>Treasure and other finds</h3><div class="d3g">{row(1)}</div>'
if __name__ == '__main__':
    PD = 'raw/round3/pilot'; j = json.loads(data(PD)); print(len(j['scenes']), 'scenes', len(j['mercs']), 'mercs', os.path.getsize(PD + '/sounds3.json') // 1024, 'KB sounds'); L = glob.glob(PD + '/d3-*'); print(len(L), 'pictures', sum(map(os.path.getsize, L)) // 1024, 'KB'); print({k: (o['x'], o['c'], o['a'][:1]) for k, o in j['scenes'].items()})
