"""E-0429: spec-check.mjs (E-0354's, the latest) on a Luna-written spec; each failing pose slot falls back to the default (no re-roll):
the wind-up and the faces to the template's own lines (prompt-final.mjs WINDUP, DEFAULT_FACES), every other slot to the first dealt pose
archetype's line with the carried noun put in. Field errors (face, body, gear) are recorded, not fixed.
  python3 check.py <tag> [deal.json]   -> specs/<tag>.json (the spec drawn), looks/<tag>.json gains "check" """
import json, os, re, subprocess, sys
from common import *

SLOTS = ['splash', 'idle', 'windup', 'attack', 'hurt', 'victory', 'serious', 'leisure', 'rest', 'work']
MOODS = ['neutral', 'happy', 'serious', 'shocked']


def run_check(tag, spec):
    os.makedirs(os.path.join(HERE, 'specs'), exist_ok=True)
    json.dump({tag: spec}, open(os.path.join(HERE, 'specs', tag + '.json'), 'w'), indent=1)
    out = subprocess.run(['node', os.path.join(HERE, 'spec-check.mjs'), tag], capture_output=True, text=True).stdout
    errs = [l[5:].split(' ', 1)[1] for l in out.splitlines() if l.startswith('ERR ')]
    warns = [l[5:].split(' ', 1)[1] for l in out.splitlines() if l.startswith('WARN')]
    return errs, warns


def slot_of(msg, spec):
    m = re.match(r'(?:empty pose |empty )?(splash|idle|windup|attack|hurt|victory|serious|leisure|rest|work)\b', msg)
    if m: return m.group(1)
    m = re.match(r'empty (rest|work)\.', msg)
    if m: return m.group(1)
    if msg.startswith('large bulge: the splash'): return 'splash'
    if msg.startswith('beast-form splash'): return 'splash'
    if msg.startswith('faces.'): return 'face-' + msg.split('.')[1].split()[0]
    m = re.match(r'expression is flushed but (faces\.)?(\w+)', msg)
    if m: return ('face-' if m.group(1) else '') + m.group(2)
    return None


def fallback_line(slot, deal, kit):
    a = (deal['poses'].get(slot) or [{}])[0].get('line', '')
    noun = kit[0] if kit else None
    if noun:
        a = re.sub(r'\bthe (weapon|focus|tool|throwing weapon)\b', f'the {noun}', a)
        if noun not in a: a = a.replace('. A:', f', the {noun} slung on the back. A:') if '. A:' in a else a + f', the {noun} at the hip'
    if slot in ('rest', 'work'):
        m = re.match(r'(.*?)\s*A:\s*(.*?)\s*/\s*B:\s*(.*)', a)
        pose, A, B = (m.group(1).rstrip(' .'), m.group(2), m.group(3)) if m else (a, 'the start of the motion', 'the end of the motion')
        return {'pose': pose[0].lower() + pose[1:], 'a': A.rstrip('.'), 'b': B.rstrip('.')}
    return a


def check(tag, deal):
    lp = os.path.join(HERE, 'looks', tag + '.json'); L = json.load(open(lp)); sp = json.loads(json.dumps(L['spec']))
    first, warns = run_check(tag, sp)
    fails = {}
    for e in first:
        s = slot_of(e, sp)
        if s is None and e.startswith('tongue in'):  # keep the first tongue pose, fall back the rest
            hits = [k for k in SLOTS if re.search(r'\btongue\b', json.dumps(sp['poses'].get(k, '')))] + [f'face-{m}' for m in MOODS if re.search(r'\btongue\b', sp['faces'].get(m, ''))]
            for k in hits[1:]: fails.setdefault(k, []).append(e)
            continue
        if s is None and 'changes the clothes' in e:
            for k in SLOTS:
                if re.search(r'\b(takes? off|shrug\w* off|rolled up|rolls up|set aside)', json.dumps(sp['poses'].get(k, ''))): fails.setdefault(k, []).append(e)
            continue
        fails.setdefault(s or 'field', []).append(e)
    fell = []
    for s in fails:
        if s == 'field': continue
        fell.append(s)
        if s == 'windup': sp['poses'].pop('windup', None)
        elif s.startswith('face-'): sp['faces'].pop(s[5:], None)
        elif s == 'work': sp['poses']['work'] = {'trade': sp['poses']['work']['trade'], **fallback_line('work', deal, sp['_kit'])}
        else: sp['poses'][s] = fallback_line(s, deal, sp['_kit'])
    after, warns2 = run_check(tag, sp) if fell else (first, warns)
    if 'windup' in fell: after = [e for e in after if not e.startswith(('empty pose windup', 'windup does not place'))]  # left out: the template's own wind-up line
    L['check'] = {'errors_first': first, 'warnings': warns, 'by_slot': fails, 'fallback': fell, 'errors_after': after, 'warnings_after': warns2,
                  'slots_total': len(SLOTS) + len(MOODS), 'slots_passed_first': len(SLOTS) + len(MOODS) - len([s for s in fails if s != 'field'])}
    L['spec_drawn'] = sp
    json.dump(L, open(lp, 'w'), indent=1)
    print(tag, 'first errors', len(first), 'fallback', fell, 'field', fails.get('field', []), 'after', len(after))
    return L


if __name__ == '__main__':
    tag = sys.argv[1]; deal = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'deals', tag + '.json')))
    check(tag, deal)
