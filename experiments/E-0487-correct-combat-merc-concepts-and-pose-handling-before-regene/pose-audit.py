"""Count current pose variety and classify concrete text-level conflicts in the rendered combat audit."""
from collections import Counter, defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
stage = 'before' if len(sys.argv) > 1 and sys.argv[1] == 'before' else 'after'
source = HERE / f'raw/pose-{stage}.jsonl'
rows = [json.loads(line) for line in source.read_text().splitlines()]
by_group = defaultdict(list)
for row in rows:
    by_group[row['raceGender'], row['skill'], row['style']].append(row)
assert len(by_group) == 504 and all(len(g) == 6 for g in by_group.values())
assert len(rows) == 3024

slots = ('serious','hurt','victory','leisure','rest','work','windup','attack')


def family(row, slot):
    pose = row['poses'].get(slot)
    if slot == 'work':
        # Endpoints describe the repeated action. Exclude idle posture and unused battle kit.
        pose = {key: pose.get(key) for key in ('trade','a','b')}
    text = json.dumps(pose, ensure_ascii=False, sort_keys=True).casefold()
    primary = row['primary'].casefold()
    if primary and primary != 'empty hands':
        text = re.sub(r'(?<!\w)'+re.escape(primary)+r'(?!\w)', '<kit>', text)
    return text


def distribution(subset, mode):
    table = {}
    for slot in slots:
        variant_counts = Counter(len({family(row,slot) if mode == 'kit-normalized' else
                                      json.dumps(row['poses'].get(slot),sort_keys=True)
                                      for row in group if subset(row)})
                                 for group in by_group.values())
        table[slot] = dict(sorted(variant_counts.items()))
    return table


def ids_where(predicate):
    return [row['id'] for row in rows if not row['stock'] and predicate(row)]


def word(pattern, text):
    return bool(re.search(pattern, text, re.I))


def work_direction(row):
    return next(line for line in row['sheet'] if line.startswith('Middle row')).split('9 work A', 1)[1]


def sprite_subject(row):
    return next(line for line in row['prompts']['sheet'].splitlines() if line.startswith('Subject:'))


# Explicit positive directions, excluding labels and words merely present in a kit name.
width_words = r'\b(?:overhead|above (?:the|his|her) head|held high above|raised high above)\b'
released = r'\b(?:sends? a bolt|arrow just loosed|shot just leaving|thrown piece just leaving)\b'
worn_as_held = {'Spark-glove showman', 'Crimson-thread puppeteer'}
launcher_as_thrown = {'Fireworks rocketeer','Blowpipe herbalist'}
floating_as_held = {'Ghost-ledger accountant','Chaos-cauldron witch'}
gear_fx = r'\b(?:burning-edged|wreathed in shadow|crackling lightning|cauldron bubbling|glowing lily staff)\b'
conflicts = {
    'explicit_overhead_windup': ids_where(lambda r: word(width_words,r['poses']['windup'])),
    'explicit_released_projectile': ids_where(lambda r: word(released,r['poses']['attack'])),
    'worn_kit_used_as_held_prop': ids_where(lambda r: r['seed'] in worn_as_held and word(r'hold(?:ing)?|held|drives|thrust out', r['poses']['windup']+' '+r['poses']['attack'])),
    'launcher_acted_as_thrown_object': ids_where(lambda r: r['seed'] in launcher_as_thrown and word(r'\bthrow',r['poses']['windup']+' '+r['poses']['attack'])),
    'floating_kit_used_as_held_prop': ids_where(lambda r: r['seed'] in floating_as_held and word(r'hold(?:ing)?|held|drives|thrust out',r['poses']['windup']+' '+r['poses']['attack'])),
    'effect_wording_in_sprite_subject': ids_where(lambda r: word(gear_fx,sprite_subject(r))),
    'lowering_to_strengthen_narrow_windup_clearance': ids_where(lambda r: word(r'crouch|kneel|knees bent|dropped onto one knee|low fighting stance',r['poses']['windup'])),
    'head_and_eyes_only_rest_pair': ids_where(lambda r: 'snapping awake, blinking hard' in r['poses']['rest']['b']),
    'work_endpoint_has_no_person_motion': ids_where(lambda r: r['workSlot'] == 'weighing-coins' and 'beam settled level' in r['poses']['work']['b']),
    'identical_work_endpoint_text': ids_where(lambda r: r['poses']['work']['a'].strip() == r['poses']['work']['b'].strip()),
    'work_airborne_effect_wording': ids_where(lambda r: word(
        r'a drop falling|a thin stream|the stream running|a long stream|water sprinkling|in a spray|oil dripping|a puff of air|green dust puffing|dust drifting|a curl of shaving rising|a shaving curling off the spoon|scrapings falling',
        work_direction(r))),
    'compact_work_prop_review': ids_where(lambda r: r['workSlot'] in {'hammer-on-the-anvil','pumping-bellows','small-oil-press','stacking-the-woodpile'}),
}
# Inspect the resolved attack regardless of which prepare override produced it.
ranged = [r for r in rows if r['skill'] == 'ranged' and not r['stock']]
launchers = r'\b(?:blowpipe|shoulder tube|slingstaff|short braided sling|bow|crossbow|arbalest|longbow|warbow|musket|rifle|blunderbuss|hand cannon|flintlock pistols)\b'
hand_throw = r'\b(?:throw(?:ing)? arm|overhand throw|sidearm throw|throwing hand drawn back|one piece of)\b'
conflicts['ranged_launchers_given_hand_throw'] = [r['id'] for r in ranged if word(launchers,r['primary']) and
    word(hand_throw,r['poses']['windup']+' '+r['poses']['attack'])]
conflicts['ranged_piece_of_gear_windup'] = [r['id'] for r in ranged if 'one piece of' in r['poses']['windup']]
conflicts['slingstaff_attack_without_held_shaft'] = [r['id'] for r in ranged if 'slingstaff' in r['primary']
    and not word(r'\bboth hands\b.*\b(?:shaft|slingstaff)\b', r['poses']['attack'])]
conflicts['bolas_windup_without_joined_cords'] = [r['id'] for r in ranged if 'bolas' in r['primary']
    and 'joined cords' not in r['poses']['windup']]
groups_low = {}
for slot in slots:
    groups_low[slot] = [
        {'group':'/'.join(key),
         'families':list(dict.fromkeys(family(r,slot) for r in group if not r['stock'])),
         'ids':[r['id'] for r in group if not r['stock']]}
        for key,group in by_group.items()
        if len({family(r,slot) for r in group if not r['stock']}) <= 2
    ]
features = {}
for slot,pattern in {
    'leisure':r'\b(?:staff|pike|spear|halberd|glaive|trident|scythe|zweihänder|nodachi|rifle|greatsword|warbow|longbow|maul)\b[^.;]{0,115}\bsecured at the hip',
    'rest':r'\b(?:staff|pike|spear|halberd|glaive|trident|scythe|zweihänder|nodachi|rifle|greatsword|warbow|longbow|maul)\b[^.;]{0,115}\bsecured at the hip',
    'work':r'\b(?:staff|pike|spear|halberd|glaive|trident|scythe|zweihänder|nodachi|rifle|greatsword|warbow|longbow|maul)\b[^.;]{0,115}\bsecured at the hip',
}.items():
    features[f'long_kit_at_hip_{slot}'] = ids_where(lambda r: word(pattern,
        json.dumps(r['poses'][slot]) if slot in ('rest','work') else r['poses'][slot]))
for slot in ('leisure','rest','work'):
    features[f'long_launcher_at_hip_{slot}'] = ids_where(lambda r: word(
        r'\b(?:blowpipe|shoulder tube|slingstaff|arbalest|musket|harpoon|javelins?)\b[^.;]{0,115}\bsecured at the hip',
        json.dumps(r['poses'][slot]) if slot in ('rest','work') else r['poses'][slot]))
retained = Counter((a['label'], 'native' if a['native'] else 'candidate',
                    bool(a['differs']), a['promptMatches']) for r in rows for a in r['retained'])
retained_axes = Counter((a['label'],slot) for r in rows for a in r['retained'] for slot in a['differs'])
report = {
    'method': 'Distinct exact text and kit-normalized directions; counts measure phrasing families, not image silhouettes. Stock uses archived authored E-0354 specs; other slots use current renderer. Work normalized by trade and both endpoints.',
    'ranged_generation_paths':dict(Counter(('authored override' if r.get('authoredStrike') else 'style' if r.get('styleLook') else 'inherited or baseline without path metadata') for r in ranged)),
    'groups':len(by_group),'slots':len(rows),'stock':sum(r['stock'] for r in rows),
    'inherited_non_stock':sum(r['inherited'] and not r['stock'] for r in rows),
    'current_additions':sum(not r['inherited'] for r in rows),
    'exact_all_six':distribution(lambda r:True,'exact'),
    'normalized_all_six':distribution(lambda r:True,'kit-normalized'),
    'normalized_five_non_stock':distribution(lambda r:not r['stock'],'kit-normalized'),
    'normalized_old_non_stock':distribution(lambda r:not r['stock'] and r['inherited'],'kit-normalized'),
    'normalized_three_additions':distribution(lambda r:not r['inherited'],'kit-normalized'),
    'low_normalized_nonstock_groups':groups_low,
    'work_building_families':dict(Counter(r['workSlot'] for r in rows if not r['stock'] and r['workSlot'])),
    'nonstock_without_named_work_family':sum(not r['stock'] and not r['workSlot'] for r in rows),
    'retained_receipts':[{ 'record':label,'source':kind,'pose_changed':changed,'prompt_equal':equal,'count':count}
                         for (label,kind,changed,equal),count in sorted(retained.items())],
    'retained_pose_changes':[{ 'record':label,'role':slot,'count':count}
                             for (label,slot),count in sorted(retained_axes.items())],
    'conflicts':{**conflicts,**features},
    'sheet_no_fx_required':sum(any(line.startswith('Effects: every cell shows ') for line in r['sheet'] or []) for r in rows),
    'movement_common':sum(not r['stock'] and 'a ready stance on the same planted feet' in r['sheet'][0] and
                          'mid-stride walking' in r['sheet'][2] and 'legs together under the body' in r['sheet'][2] for r in rows),
    'prompt_snapshot_sha256':sha256(source.read_bytes()).hexdigest(),
    'current_worktree_files_sha256':{str(p.relative_to(REPO)):sha256(p.read_bytes()).hexdigest() for p in [
        REPO/'v6/tools/merc-looks/looks.json',REPO/'v6/tools/merc-looks/style-mapping.json',
        REPO/'v6/tools/merc-looks/prepare.ts',REPO/'v6/tools/merc-looks/work-poses.ts',
        REPO/'v5/src/unitart/prompts.ts',REPO/'v5/src/unitart/data/poses.json']},
}
with (HERE/f'raw/pose-audit-{stage}.json').open('w') as out:
    json.dump(report,out,indent=2)
    out.write('\n')
for label in ('normalized_all_six','normalized_five_non_stock','normalized_three_additions','retained_receipts'):
    print(label,report[label])
print('conflicts',{k:len(v) for k,v in report['conflicts'].items()})
