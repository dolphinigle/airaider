"""E-0429: six real mercs from the designer's v5 games, read only from v5/saves/ai-calls.jsonl (the recruit call: the engine's card
facts in the prompt, the AI's name, background, archetypes, persona and bio in the reply; the abilities call: the fight style and weapon).
Writes mercs.json."""
import json, os, re
from common import *
CALLS = os.path.join(REPO, 'v5/saves/ai-calls.jsonl')
PICK = {2194: 'veylan', 2522: 'hedran', 2261: 'firoz', 2213: 'gordana', 2337: 'nozomi', 2266: 'arda'}  # line index in the log
RACE = {'European or Greco-Roman human': 'westerner', 'Nordic or Slavic human': 'northerner', 'East Asian human': 'easterner', 'Persian or Polynesian human': 'southerner'}
BODY = {'Strong', 'Weak', 'Tough', 'Frail', 'Nimble', 'Clumsy', 'Clever', 'Dim', 'Tall', 'Short', 'Fat', 'Skinny', 'Handsome', 'Very Handsome', 'Beautiful', 'Very Beautiful', 'Ugly', 'Very Ugly'}
MARKS = {'Sharp-eyed', 'Scarred'}; MOODS = {'Depressive', 'Pessimist', 'Optimist', 'Sanguine'}
rs = [json.loads(l) for l in open(CALLS)]
out = []
for i, mid in PICK.items():
    r = rs[i]; u = r['prompt']['user']; raw = json.loads(r['raw'])
    m = re.search(r"A character's card: an? (.+?) (man|woman), once an? ([^.]+)\.", u)
    traits = [t.strip() for t in re.search(r'Traits: ([^\n]+)', u).group(1).rstrip('.').split(',')]
    know = [k for l in re.findall(r'They (?:already|also) know ([^\n]+)', u) for k in re.findall(r'([A-Z][\w ]+?) \(', l)]
    work = know + [w for w in (raw.get('work') or []) if w not in know]
    fight = re.search(r'They fight with ([^\n]+)\.', u)
    battle = raw.get('battle') or ([b.split(' (')[0] for b in re.split(r'\), ', fight.group(1))] if fight else [])
    ab, ab_id = None, None
    for j in range(i + 1, i + 30):
        if rs[j]['kind'] == 'abilities' and rs[j]['id'].split(':')[1] == r['id'].split(':')[1]:
            ab = json.loads(rs[j]['raw']); ab_id = rs[j]['id']; break
    quirk = re.search(r'Speech quirk: ([^\n]+)', u)
    out.append({
        'id': mid, 'source': {'log': 'v5/saves/ai-calls.jsonl', 'line': i + 1, 'recruit_call': r['id'], 'at': r['at'], 'model': r['model'], 'abilities_call': ab_id},
        'name': raw.get('name'), 'race': RACE.get(m.group(1), m.group(1)), 'gender': m.group(2), 'background': raw.get('background'), 'background_kind': m.group(3),
        'body_traits': [t for t in traits if t in BODY], 'mark': [t for t in traits if t in MARKS], 'personality': [t for t in traits if t not in BODY | MARKS | MOODS],
        'mood': [t for t in traits if t in MOODS], 'work_skills': work, 'battle': battle,
        'fight_style': (ab or {}).get('style') if battle else None, 'weapon': (ab or {}).get('weapon') if battle else None,
        'improvised': None if battle else f'fights with its {work[0]} skill (no combat skill)',
        'move': (ab or {}).get('name'), 'archetypes': raw.get('archetypes'), 'persona': raw.get('persona'), 'voice': raw.get('voice'),
        'speech': raw.get('speech'), 'quirk': quirk.group(1) if quirk else None, 'bio': raw.get('bio'), 'room': raw.get('room'),
    })
json.dump(out, open(os.path.join(HERE, 'mercs.json'), 'w'), indent=1)
for o in out: print(o['id'], o['race'], o['gender'], o['body_traits'], o['personality'], o['work_skills'], o['battle'], o['fight_style'], o['weapon'], o['archetypes'])
