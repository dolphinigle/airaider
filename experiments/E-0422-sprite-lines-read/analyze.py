"""E-0422: score the reads. Truth from the line system's own geometry: every frame of a set is drawn on one scale with the feet on
GROUND, so the standing head line the template asked for is at GROUND - line_cm * PPC in EVERY frame (the mercs' E-0213 boxes, 220 cm on
501 px; E-0391's foes the same, their line capped at 200 cm). Errors in cm (1 cm = 2.2773 px). The line system's own error is the drawn
head against that line (the cutter's measure: the alpha top on standing frames, which counts horns and plumes, and E-0391's report).

  python3 analyze.py            -> out/summary.json, prints the tables
"""
import glob, json, os, statistics as st
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SETS = json.load(open(os.path.join(HERE, 'sets.json')))
STANDING = {'idle', 'idle-b', 'walk', 'walk-b', 'victory', 'celebrate'}  # frames drawn upright on the template (the line touches the head)
alpha_cache = {}


def info(kind, name):
    K = SETS[kind]; s = K['sets'][name]
    line_cm = min(s['cm'], K.get('cap', 999))
    return K, s, K['ground'] - line_cm * K['ppc'], K['ppc']


def frame_path(kind, name, role):
    K = SETS[kind]; d = os.path.join(HERE, K['dir'], *name.split('/')[:-1])
    return os.path.join(d, f'{name.split("/")[-1]}-{role}.webp')


def alpha(kind, name, role):
    k = (kind, name, role)
    if k not in alpha_cache:
        a = np.array(Image.open(frame_path(kind, name, role)).convert('RGBA'))[..., 3] > 40
        alpha_cache[k] = a
    return alpha_cache[k]


def feet_y(kind, name, role):
    a = alpha(kind, name, role); ys = np.where(a.any(1))[0]
    return int(ys.max()) if len(ys) else None


def top_y(kind, name, role):
    a = alpha(kind, name, role); ys = np.where(a.any(1))[0]
    return int(ys.min()) if len(ys) else None


def load(model):
    out = {}
    for f in glob.glob(os.path.join(HERE, 'reads', model, '*.json')):
        d = json.load(open(f)); rep = d['rep']
        for c in d['answer'].get('cells', []):
            role = c.get('cell')
            if role not in d['roles']: continue
            out[(d['set'], role, rep)] = (d['kind'], c)
    return out


def usage(model):
    rows = [json.load(open(f)) for f in glob.glob(os.path.join(HERE, 'reads', model, '*.json'))]
    return rows


def score(model):
    R = load(model)
    stand_err, stand_err_standing, stand_err_bent, ground_err, jitter, missing, poses = [], [], [], [], [], 0, {}
    per_set = {}
    for (name, role, rep), (kind, c) in R.items():
        K, s, line_y, ppc = info(kind, name)
        W, H = Image.open(frame_path(kind, name, role)).size
        g = (c.get('points') or {}).get('ground'); sd = c.get('stand')
        fy = feet_y(kind, name, role)
        if g and fy is not None and role != 'corpse':
            ground_err.append((g[1] * H - fy) / ppc)
        if not sd: missing += 1; continue
        e = (sd[1] * H - line_y) / ppc  # + = the read line is under the template line (reads the figure shorter)
        if role == 'corpse': continue
        stand_err.append(e)
        (stand_err_standing if role in STANDING else stand_err_bent).append(e)
        per_set.setdefault(name, []).append(e)
        poses[c.get('pose')] = poses.get(c.get('pose'), 0) + 1
    # jitter: the same frame read twice
    for (name, role, rep), (kind, c) in R.items():
        if rep != 1 or role == 'corpse': continue
        o = R.get((name, role, 2))
        if not o: continue
        K, s, line_y, ppc = info(kind, name); H = Image.open(frame_path(kind, name, role)).size[1]
        if c.get('stand') and o[1].get('stand'): jitter.append(abs(c['stand'][1] - o[1]['stand'][1]) * H / ppc)
    rows = usage(model)
    def mabs(v): return round(st.mean(abs(x) for x in v), 1) if v else None
    def bias(v): return round(st.mean(v), 1) if v else None
    return {
        'model': model, 'calls': len(rows), 'fails': 0,
        'usd_per_call': round(st.mean(r['usd'] for r in rows), 5) if rows else None,
        'tokens_in': round(st.mean(r['tokens_in'] for r in rows)) if rows else None, 'tokens_out': round(st.mean(r['tokens_out'] for r in rows)) if rows else None,
        'seconds': round(st.mean(r['seconds'] for r in rows), 1) if rows else None,
        'stand_mae_cm': mabs(stand_err), 'stand_bias_cm': bias(stand_err),
        'standing_mae_cm': mabs(stand_err_standing), 'standing_bias_cm': bias(stand_err_standing),
        'bent_mae_cm': mabs(stand_err_bent), 'bent_bias_cm': bias(stand_err_bent),
        'stand_within_5cm': round(sum(abs(x) <= 5 for x in stand_err) / max(1, len(stand_err)), 2),
        'stand_within_10cm': round(sum(abs(x) <= 10 for x in stand_err) / max(1, len(stand_err)), 2),
        'ground_mae_cm': mabs(ground_err), 'ground_bias_cm': bias(ground_err),
        'repeat_jitter_cm': mabs(jitter), 'missing_stand': missing, 'poses': poses,
        'per_set_bias_cm': {k: bias(v) for k, v in sorted(per_set.items())},
        'per_set_mae_cm': {k: mabs(v) for k, v in sorted(per_set.items())},
    }


def line_system():
    """The line system's own error: on standing frames, the drawn alpha top against the template line (+ = drawn under the line)."""
    errs, per = [], {}
    for kind, K in SETS.items():
        for name in K['sets']:
            _, s, line_y, ppc = info(kind, name)
            for role in STANDING:
                if not os.path.exists(frame_path(kind, name, role)): continue
                e = (top_y(kind, name, role) - line_y) / ppc
                errs.append(e); per.setdefault(name, []).append(e)
    return {'standing_mae_cm': round(st.mean(abs(x) for x in errs), 1), 'standing_bias_cm': round(st.mean(errs), 1),
            'per_set_bias_cm': {k: round(st.mean(v), 1) for k, v in sorted(per.items())}}


if __name__ == '__main__':
    out = {'line_system_alpha_top': line_system()}
    for m in ['haiku', 'luna', 'sol']:
        if glob.glob(os.path.join(HERE, 'reads', m, '*.json')): out[m] = score(m)
    json.dump(out, open(os.path.join(HERE, 'out', 'summary.json'), 'w'), indent=1)
    print(json.dumps(out, indent=1))
