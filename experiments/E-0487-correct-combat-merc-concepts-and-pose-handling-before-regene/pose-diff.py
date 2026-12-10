"""Compare fully rendered per-ID prompts and keep a read-only re-preparation manifest."""
from collections import Counter
from hashlib import sha256
from pathlib import Path
import json
import re

HERE = Path(__file__).resolve().parent
RAW = HERE/'raw'
slots = ('idle','windup','attack','serious','hurt','victory','leisure','rest','work','splash')
roles = ('splash','sheet')


def table(stage):
    rows = [json.loads(line) for line in (RAW/f'pose-{stage}.jsonl').read_text().splitlines()]
    ids = {row['id']:row for row in rows}
    assert len(rows) == len(ids) == 3024
    return ids


def sha(text):
    return sha256((text+chr(10)).encode()).hexdigest()


def styles(text):
    return tuple(line for line in text.splitlines()
                 if line.startswith(('Style:','Rendering:','Ink and paint:','Sharpness:','Background:')))


def sheet_design(text):
    return tuple(line.split(' Keep named equipment and materials')[0]
                      .split(' The leisure, rest and work cells show only')[0]
                      .replace('the other end of the same task with the same gear and materials (the acting limb or tool visibly moves, supported gear stays steady)', 'work endpoint')
                      .replace('the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face)', 'work endpoint')
                 for line in text.splitlines()
                 if line.startswith(('Subject:', 'Top row,', 'Middle row,', 'Bottom row,')))


def scope(change):
    return 'splash-and-sheet' if 'splash' in change else 'sheet-only' if 'sheet' in change else 'unchanged'


before, after = table('before'), table('after')
assert before.keys() == after.keys()
manifest = []
role_counts = Counter()
scopes = Counter()
design_scopes = Counter()
words = {role:{stage:[] for stage in ('before','after')} for role in roles}
for id, now in after.items():
    prior = before[id]
    if now['stock']:
        assert prior['stock']
        continue
    changes = [role for role in roles if now['prompts'][role] != prior['prompts'][role]]
    changed_slots = [slot for slot in slots if prior['poses'].get(slot) != now['poses'].get(slot)]
    role_counts.update(changed_slots)
    scopes[scope(changes)] += 1
    design = (['splash'] if 'splash' in changes else []) + (
        ['sheet'] if sheet_design(prior['prompts']['sheet']) != sheet_design(now['prompts']['sheet']) else [])
    design_scopes[scope(design)] += 1
    hashes = {}
    for role in roles:
        a,b = prior['prompts'][role],now['prompts'][role]
        assert styles(a) == styles(b), id
        for stage,text in (('before', a), ('after', b)):
            count = len(text.split())
            words[role][stage].append(count)
        hashes[role] = {stage:{'sha256':sha(text),'words':len(text.split())}
                        for stage,text in (('before',a),('after',b))}
    splash, sheet = (now['prompts'][role] for role in roles)
    assert not any(line.startswith('Ink and paint:') for line in splash.splitlines()), id
    assert splash.splitlines()[-1].startswith('Background: fully transparent'), id
    assert sum(line.startswith('Ink and paint:') for line in sheet.splitlines()) == 1, id
    assert sheet.splitlines()[-1].startswith("Background: every cell's background is one plain, flat, pure magenta"), id
    assert 'Effects: every cell shows the character with their named gear and materials.' in sheet, id
    assert "Draw no spell, magic, glow" in sheet, id
    assert "wide-cell burst guides aim and placement" in sheet, id
    assert "common ground anchor" in sheet and "attacker is positioned" in sheet, id
    assert "one small optional prop" in sheet and "stowed, leaning or grounded" in sheet, id
    assert "supporting feet, knees, seat or objects on the cell baseline" in sheet and "Lifted feet stay clear" in sheet, id
    assert "acting limb or tool visibly moves, supported gear stays steady" in sheet and "including worn pouches" in sheet, id
    assert "the arms, hands and tool clearly moved" not in sheet and "the feet stand on it" not in sheet, id
    assert 'body in the same spot inside its cell' not in sheet, id
    if re.search(r'gauntlets|spools? .*fingers?',now['primary'],re.I):
        assert '; wearing ' + now['kit'] in splash, id
    if 'with a floating stone' in now['kit']:
        assert 'solid stone resting at the staff head' in sheet, id
    if 'a brass dial box' in now['kit']:
        assert 'a brass dial box clipped to the belt' in sheet, id
    assert not re.search(r'\b(?:overhead|above (?:the|his|her) head)\b', now['poses']['windup'], re.I), id
    assert not re.search(r'\b(?:sends? a bolt|arrow just loosed|shot just leaving|thrown piece just leaving)\b',
                         now['poses']['attack'], re.I), id
    assert now['poses']['work']['a'] != now['poses']['work']['b'], id
    saved = []
    for archive in now['retained']:
        receipts = archive.get('receipt', {})
        splash_reusable = archive.get('hasSplash') and receipts.get('splash') == hashes['splash']['after']['sha256']
        sheet_current = archive['native'] and receipts.get('sheet') == hashes['sheet']['after']['sha256']
        next_prep = 'splash-and-sheet' if not splash_reusable else (
            'unchanged' if sheet_current else 'sheet-only')
        saved.append({**archive,'next_prep_if_updating_this_receipt':next_prep})
    manifest.append({'id':id,'now_prompt_changes':scope(changes),'design_changes_excluding_shared_scaffold':scope(design),'changed_roles':changed_slots,
                     'prompt_receipts':hashes,'existing_receipts':saved})
summary = {
    'scopes':dict(scopes),'design_scopes_excluding_shared_scaffold':dict(design_scopes),'changed_pose_roles':dict(role_counts),
    'word_count_ranges':{role:{stage:[min(counts),max(counts)] for stage,counts in values.items()}
                         for role,values in words.items()},
    'checks':'same style lines, transparent splash, one ink line and opaque magenta on sheet, effect-free attack wording, no explicit overhead wind-up, distinct work endpoints',
}
(RAW/'pose-change-manifest.json').write_text(json.dumps({'summary':summary,'looks':manifest},indent=2)+chr(10))
print(json.dumps(summary,indent=2))
