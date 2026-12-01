"""E-0429: the one gpt-6-luna call per merc (reasoning effort medium) that turns the merc's game facts, the engine's deal and its
suggestions into the stored look and the art spec (E-0206 SPEC_FIELDS) with every pose slot.
  python3 write.py render <id> [deal.json]     -> prints the rendered prompt (for the context-free reader)
  python3 write.py run <id> [deal.json] [tag]  -> raw/luna/<tag>.json (the answer, usage, cost) and looks/<tag>.json (the stored look + spec)
The answer: each suggested field is a number (that suggestion) or a string (its own); each pose names the idea it built on (1-3) or "own"."""
import json, os, re, sys, time, urllib.request
from common import *
import cost

SYSTEM = 'You design how a character in a fantasy mercenary game looks and poses in its art. You answer with JSON only.'
PEOPLE = {'northerner': '"a Nordic face" or "a Slavic face"', 'westerner': '"a European face" or "a Roman face"', 'easterner': '"a Japanese face", "a Chinese face" or "a Korean face"',
          'southerner': '"a Persian face", "an Indian face", "a Bedouin desert face", "a Polynesian islander face" or "a Mediterranean face"'}
RACE_WORD = {'catfolk': 'catfolk', 'northerner': 'Northerner human', 'westerner': 'Westerner human', 'easterner': 'Easterner human', 'southerner': 'Southerner human'}
BULGE = 'whose crotch area bulges, hiding a large genital inside it, smooth and rounded, never outlining its shape'
BODY_GLOSS = {'hunk': 'hunk (tall, broad shoulders, sculpted muscles)', 'bara': 'bara (huge thick muscles, a massive chest)', 'musclegut': 'musclegut (big muscles with a big round belly)',
              'bear': 'bear (big and heavy, a broad soft-muscled chest and belly)', 'lean': 'lean (slim, wiry muscle)', 'mature': 'mature (an older, solid build)',
              'slender': 'slender (slim and graceful)', 'curvy': 'curvy (an hourglass figure)', 'voluptuous': 'voluptuous (a full bust and wide hips)',
              'athletic': 'athletic (toned, sporty muscle)', 'thick': 'thick (heavy-set, a soft round belly, wide hips and thighs)'}
art = lambda w: ('an ' if w[0].lower() in 'aeiou' else 'a ') + w
SLOTS = ['splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work']
BOX = {'splash': 'the big full-body splash art, face turned to the viewer', 'idle': 'battle stance, facing right', 'windup': 'the moment before the attack',
       'attack': 'the signature attack to the right, in a box twice as wide', 'hurt': 'hit by a blow from the right', 'victory': 'the win pose',
       'serious': 'a hard, held pose', 'leisure': 'their own off-duty moment, held', 'rest': 'an off-duty rest, two frames A and B',
       'work': 'their trade, two frames A and B at the two ends of one motion'}


def fur_line(m, d):
    f = d['dealt']['furry']
    if f == 'furry': return f"a furry anthro {'wolf' if m['race'] == 'wolfkin' else 'cat'}: fur all over the body, a {'wolf' if m['race'] == 'wolfkin' else 'cat'} muzzle, a tail"
    if f == 'ears': return f"human-skinned, with {'wolf' if m['race'] == 'wolfkin' else 'cat'} ears and a tail"
    if f == 'scales': return 'a scaled anthro dragon: scales all over, a dragon snout, horns and a thick tail'
    if m['race'] in ('wolfkin', 'catfolk'): return f"human-skinned, with {'wolf' if m['race'] == 'wolfkin' else 'cat'} ears and a tail"
    if m['race'] == 'dragonkin': return 'human-skinned, with horns, a few scales and a dragon tail'
    return None


def render(m, d):
    g = m['gender']; s = d['suggest']; he, his = ('he', 'his') if g == 'man' else ('she', 'her')
    weapon = m['weapon'] if m.get('battle') else None
    fight = f"{', '.join(m['battle'])}; style {m['fight_style']}; game weapon \"{weapon}\"" if weapon else f"no combat skill: {he} fights with {his} {m['work_skills'][0]} skill and its tool"
    facts = [f"Name: {m['name']}. {art(RACE_WORD.get(m['race'], m['race'])).capitalize()} {g}, once {art(m['background'].lower())}.",
             f"Traits: {', '.join(m['personality'] + m['body_traits'] + m['mark'])}.",
             f"Archetypes: {', '.join(m['archetypes'])} (persona \"{m['persona']}\").",
             f"Lore: {m['bio']}" + (f" {m['lore']}" if m.get('lore') else ''),
             f"Fights with: {fight}." + (' Where the lore names another weapon, the game weapon is the one drawn.' if weapon else ''),
             f"Work skills: {', '.join(m['work_skills'])}."]
    dl = d['dealt']; fl = fur_line(m, d)
    dealt = [f"Body type for the art: {BODY_GLOSS.get(dl['body'], dl['body'])}. Height: {dl['height_cm']} cm." + (f" Species look: {fl}." if fl else ''),
             f"Work trade: {dl['work']} (the work pose is this trade's job)."]
    if m['race'] in PEOPLE: dealt.append(f"People: the \"face\" field opens with one of {PEOPLE[m['race']]}, followed by a colon, and names the skin colour; the \"body\" field names the skin colour too.")
    if dl['bulge'] == 'large': dealt.append('Lower garment: fitted trousers, breeches or a loincloth with nothing hanging over the front.')
    sug = ['look (a character concept the art plays up: a short family label, a colon, one line about them):'] + [f"  {i}. {x['family']}: {x['twist']}" for i, x in enumerate(s['look'], 1)]
    sug += ['clothes (the outfit, top to boots):'] + [f"  {i}. {x['line']}" for i, x in enumerate(s['clothes'], 1)]
    sug += ['colours (choose three, main colour first; add your own "name #hex" where it fits better):'] + ['  ' + '; '.join(f"{i}. {c['name']} {c['hex']}" for i, c in enumerate(s['colours'], 1))]
    gw = (f"the full line of what {he} carries, built around {his} game weapon \"{weapon}\": pick a suggestion when it fits that weapon, else write your own around it"
          if weapon else f"the {m['work_skills'][0].lower()} tool {he} carries, since {he} has no weapon")
    sug += [f'gear ({gw}):'] + [f"  {i}. {x['line']}" for i, x in enumerate(s['gear'], 1)]
    pz = []
    for slot in SLOTS + ['face-neutral', 'face-happy', 'face-serious', 'face-shocked']:
        opts = d['poses'].get(slot) or []
        label = BOX.get(slot) or f"portrait, {slot[5:]} mood"
        pz.append(f"{slot} ({label}):")
        # the hurt ideas end with both genders' tears ("; his top bursts open, her sleeves tear"): the rules below give this merc's own
        pz += [f"  {i}. {a['name']}: {a['line'].split(';')[0] if slot == 'hurt' else a['line']}" for i, a in enumerate(opts, 1)]
    hurt = ('his top bursts open on the chest' + (' (fur under it)' if dl['furry'] == 'furry' else ' (scales under it)' if dl['furry'] == 'scales' else '') + ' (if he is bare-chested, his straps and cords tear instead), tears on sleeves and trouser legs; the lower garment stays on and whole'
            if g == 'man' else 'tears on her sleeves, outer layer (coat, cloak, sash) and stockings or trouser legs below the knee; her top and skirt stay whole')
    body_weapon = m.get('fight_style') in ('Natural weapons', 'Unarmed')
    noun = f'{his} {weapon}' if body_weapon else f'the {weapon}' if weapon else f'{his} tool'
    place = (f"Show {noun} in every pose, bared, curled or flexed: they are part of {his} body." if body_weapon else
             f"Name {noun} and its place in every pose: in hand, at the hip, slung on the back, or leaning upright against the body." + ('' if weapon else f" {his.capitalize()} tool is both {his} weapon and {his} work tool."))
    rules = [
        f"Each pose line is 15 to 30 words and says the stance with the feet, where each hand is, where {noun} {'are' if body_weapon else 'is'}, and the look on the face.",
        f"The ideas say \"the weapon\" or \"the focus\" for whatever is carried: write {noun} there, and leave out any part of an idea that does not fit {'them' if body_weapon else 'it'}.",
        f"The figure faces right; blows come from the right. {he.capitalize()} is alone in every box; a companion (an animal or spirit that moves on its own) appears only if the gear names one.",
        'The splash is its own big panel. Every other box except the attack is narrow, taller than wide: long weapons stand upright close to the body, and hands, weapons and effects stay at head height or lower.',
        place,
        f"The same outfit in every pose. Only hurt changes it, and the hurt line says what tears: {hurt}.",
        'splash: a big dynamic full-body pose, moving across or to the side, the face to the viewer, no scenery.',
        'attack and windup are one pair: choose the attack first (the body on the left, the strike or shot reaching right; any spell or weapon effect only a short burst just leaving the hand or weapon, as the game adds the big effects), then a windup in the same stance with the weapon or spell drawn back upright or across the body.',
        'rest: a compact sitting, kneeling, leaning or standing rest about as wide as standing; frame A and frame B are one small change each (a sip, then a sigh). In a skirt: seiza or legs folded to one side.',
        'work: the trade\'s real job with one tool and at most one small object; frame A and frame B are the two ends of one motion, each naming the tool and the object.',
        'For rest and work, "line" holds the pose, and the two frames go in "a" and "b".',
        'leisure: one held moment from what they probably like, going by their lore and traits, with the count of what they hold ("one cup").',
        'faces: one short expression each (8 to 16 words), in their own manner.',
        'A grown adult, attractive and confident, safe for work. Props carry no readable writing. A tongue out in one pose at most.',
    ]
    carried = (f'["<the noun of {his} tool, e.g. pickaxe>"]' if not weapon else '[]' if body_weapon else '["<the noun of the weapon carried in every pose, e.g. staff>"]')
    P = lambda k, extra='': f'  "{k}": {{"from": <idea number> or "own", "line": "<your pose for this merc, adapted from the idea, 15-30 words>"{extra}}}'
    ab = ', "a": "<frame A, 3-10 words>", "b": "<frame B, 3-10 words>"'
    shape = '\n'.join(['{',
        ' "look": <number> or "<your own: a family label, a colon, one line about them, 10-25 words>",',
        ' "clothes": <number> or "<your own outfit, top to boots, 25-45 words>",',
        ' "colours": [<first>, <second>, <third>]   (each a number or your own "name #hex"),',
        ' "gear": <number> or "<your own line, 5-15 words>",',
        f' "carried": {carried},',
        ' "name": "<the art label: race and fighting role in three or four words, e.g. Southerner brass stargazer; not the merc\'s own name>",',
        ' "body": "<the build, 12-25 words, adult>",',
        ' "face": "<hair or fur, skin, eyes and the features that make the face theirs, 20-35 words>",',
        ' "details": "<one or two small marks or trinkets on the body, e.g. a scar, an earring; 5-12 words>",',
        ' "expression": "<the look on the face in the splash, 5-10 words>",',
        ' "posture": "" for a standing, leaping or lunging splash, or "kneeling", "crouching" or "sitting" for a low one,',
        ' "poses": {', *[P(k) + ',' for k in SLOTS if k not in ('rest', 'work')], P('rest', ab) + ',', P('work', ab), ' },',
        ' "faces": {', *[f'  "{k}": {{"from": <idea number> or "own", "line": "<8-16 words>"}}' + (',' if k != 'shocked' else '') for k in ['neutral', 'happy', 'serious', 'shocked']], ' }', '}'])
    return '\n'.join([
        'Design the art of this mercenary. The game already decided who they are. You decide how they look and pose, by their traits, archetypes, lore and fighting.',
        'For look, clothes, colours and gear: pick a suggestion by its number, or write your own text when your own fits this merc better. For each pose: build it on one of its ideas (say which number in "from") and adapt the words to this merc, or write your own ("from": "own").',
        '', 'THE MERC', *facts,
        '', 'DEALT BY THE GAME (use as given)', *dealt,
        '', 'SUGGESTIONS', *sug,
        '', 'POSE IDEAS', *pz,
        '', 'HOW TO WRITE THE POSES', *[f'- {r}' for r in rules],
        '', 'ANSWER with JSON in this shape. Replace each <...> with your answer. A pick is a bare number without quotes; your own text goes in quotes. Example values: "look": 3; "look": "brawler: one line about them"; "colours": [3, 7, "sea teal #2a8f88"]; "from": 2; "from": "own".', shape])


def ask(text):
    body = {'model': 'gpt-6-luna', 'reasoning_effort': 'medium', 'response_format': {'type': 'json_object'},
            'messages': [{'role': 'system', 'content': SYSTEM}, {'role': 'user', 'content': text}]}
    req = urllib.request.Request('https://api.openai.com/v1/chat/completions', data=json.dumps(body).encode(),
                                 headers={'content-type': 'application/json', 'authorization': 'Bearer ' + cost.key()})
    t0 = time.time(); j = json.load(urllib.request.urlopen(req, timeout=600)); u = j.get('usage', {})
    return j['choices'][0]['message']['content'], u, time.time() - t0


def pick(v, opts, key):
    """(value, 'dealt' index or 'own') for a number-or-string answer."""
    if isinstance(v, bool): v = None
    if isinstance(v, (int, float)) or (isinstance(v, str) and v.strip().isdigit()):
        i = int(v)
        if 1 <= i <= len(opts): return opts[i - 1] if key is None else opts[i - 1][key], i
    if isinstance(v, str) and v.strip(): return v.strip(), 'own'
    return (opts[0] if key is None else opts[0][key]), 'missing'


def add_bulge(clothes):
    m = re.search(r'\b(trousers|breeches|pants|loincloth|breechclout|fundoshi|britches|leggings|shorts|chaps)\b', clothes, re.I)
    if not m or BULGE in clothes: return clothes, bool(m)
    rest = clothes[m.end():]
    return clothes[:m.end()] + ' ' + BULGE + ('' if rest.lstrip().startswith((',', ';', '.')) or not rest.strip() else ',') + rest, True  # no doubled comma (Veylan's run drew with ",,")


def tidy(v):
    """E-0429 v76: a field that starts with a capital article or ends with a full stop breaks prompt-final's sentences ("with A tall adult",
    "bursts.."): lower-case the leading article, drop trailing full stops and semicolons (tidy.mjs does the same for specs already written)."""
    if not isinstance(v, str): return v
    v = re.sub(r'[.;\s]+$', '', v.strip()); return re.sub(r'^(A|An|The)\b', lambda m: m.group(0).lower(), v)


def build(m, d, a):
    """The stored look (each field with its source) and the E-0206 spec."""
    s = d['suggest']; dl = d['dealt']; look = {}
    lv, lsrc = pick(a.get('look'), s['look'], None)
    look['look'] = {'value': lv if isinstance(lv, str) else f"{lv['family']}: {lv['twist']}", 'source': lsrc}
    cv, csrc = pick(a.get('clothes'), s['clothes'], 'line'); look['clothes'] = {'value': cv, 'source': csrc}
    gv, gsrc = pick(a.get('gear'), s['gear'], 'line'); look['gear'] = {'value': gv, 'source': gsrc}
    cols = []
    for c in (a.get('colours') or [])[:3]:
        v, src = pick(c, s['colours'], None)
        if isinstance(v, dict): cols.append({'name': v['name'], 'hex': v['hex'], 'source': src})
        else:
            hx = re.search(r'#[0-9a-fA-F]{6}', v); nm = re.sub(r'^own:\s*', '', v.replace(hx.group(0), '') if hx else v).strip(' ,;:')
            cols.append({'name': nm, 'hex': hx.group(0).lower() if hx else None, 'source': 'own'})
    look['colours'] = cols
    twist = look['look']['value'].split(':', 1)[-1].strip()
    clothes, anchored = add_bulge(cv) if dl['bulge'] == 'large' else (cv, None)
    P = a.get('poses') or {}; poses, src = {}, {}
    for slot in SLOTS:
        p = P.get(slot) or {}
        p = p if isinstance(p, dict) else {'line': str(p), 'from': 'own'}
        fr = p.get('from'); opts = d['poses'].get(slot) or []
        fr = int(fr) if (isinstance(fr, (int, float)) and not isinstance(fr, bool)) or (isinstance(fr, str) and fr.strip().isdigit()) else 'own'
        src[slot] = {'from': fr, 'archetype': opts[fr - 1]['name'] if isinstance(fr, int) and 1 <= fr <= len(opts) else 'own'}
        line = (p.get('line') or '').strip()
        if slot == 'rest': poses['rest'] = {'pose': line, 'a': (p.get('a') or '').strip(), 'b': (p.get('b') or '').strip()}
        elif slot == 'work': poses['work'] = {'trade': dl['work'], 'pose': line, 'a': (p.get('a') or '').strip(), 'b': (p.get('b') or '').strip()}
        else: poses[slot] = line
    faces = {}
    for mood in ['neutral', 'happy', 'serious', 'shocked']:
        f = (a.get('faces') or {}).get(mood) or {}
        f = f if isinstance(f, dict) else {'line': str(f), 'from': 'own'}
        fr = f.get('from'); opts = d['poses'].get('face-' + mood) or []
        fr = int(fr) if (isinstance(fr, (int, float)) and not isinstance(fr, bool)) or (isinstance(fr, str) and fr.strip().isdigit()) else 'own'
        src['face-' + mood] = {'from': fr, 'archetype': opts[fr - 1]['name'] if isinstance(fr, int) and 1 <= fr <= len(opts) else 'own'}
        if (f.get('line') or '').strip(): faces[mood] = f['line'].strip()
    race = {'catfolk': 'catkin'}.get(m['race'], m['race'])
    spec = {'_sheet': {'body': dl['body'], 'bulge': dl['bulge'] or 'none', 'body_hair': 'no', 'look_family': look['look']['value']},
            'name': (a.get('name') or '').strip(), 'race': race, 'gender': m['gender'], 'skill': m.get('fight_style') or m['work_skills'][0],
            'furry': True if dl['furry'] == 'furry' else 'scales' if dl['furry'] == 'scales' else False,
            'body': tidy(a.get('body') or ''), 'face': tidy(a.get('face') or ''), 'details': tidy(a.get('details') or ''),
            'clothes': clothes, 'gear': gv, 'colors': [[c['name'], c['hex']] for c in cols], 'persona': m['persona'],
            'personality': ', '.join(t.lower() for t in m['personality']) + '; ' + twist, 'expression': (a.get('expression') or '').strip(),
            'height_cm': dl['height_cm'], **({'posture': a['posture']} if a.get('posture') in ('kneeling', 'crouching', 'sitting') else {}),
            'faces': faces, 'poses': poses, '_kit': [k for k in (a.get('carried') or []) if isinstance(k, str) and k.strip()][:1]}  # the one carried noun asked for
    return {'merc': m['id'], 'look': look, 'pose_sources': src, 'bulge_anchored': anchored, 'spec': spec}


if __name__ == '__main__':
    mode, mid = sys.argv[1], sys.argv[2]
    M = {m['id']: m for m in json.load(open(os.path.join(HERE, 'mercs.json')))}
    dpath = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, 'deals', mid + '.json')
    d = json.load(open(dpath)); m = M[mid] | d.get('merc_edit', {})
    text = render(m, d)
    if mode == 'render': print(SYSTEM + '\n\n' + text); sys.exit()
    tag = sys.argv[4] if len(sys.argv) > 4 else mid
    out = os.path.join(HERE, 'raw', 'luna', tag + '.json'); os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.exists(out): a = json.load(open(out))['answer']; print('cached', tag)
    else:
        cost.guard(0.01, 'luna write ' + tag)
        raw, u, secs = ask(text)
        usd = (u.get('prompt_tokens', 0) * 0.10 + u.get('completion_tokens', 0) * 0.50) / 1e6
        cost.add(run='write', tag=tag, model='gpt-6-luna', effort='medium', usage=u, seconds=round(secs, 1), cost=round(usd, 6))
        a = json.loads(raw)
        json.dump({'tag': tag, 'prompt': text, 'answer': a, 'usage': u, 'seconds': round(secs, 1), 'usd': round(usd, 6)}, open(out, 'w'), indent=1)
        print(tag, f'{u.get("prompt_tokens")}/{u.get("completion_tokens")} tok ${usd:.5f} {secs:.0f}s')
    look = build(m, d, a)
    os.makedirs(os.path.join(HERE, 'looks'), exist_ok=True)
    json.dump(look, open(os.path.join(HERE, 'looks', tag + '.json'), 'w'), indent=1)
