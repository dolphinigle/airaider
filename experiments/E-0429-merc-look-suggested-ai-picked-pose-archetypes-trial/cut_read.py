"""E-0429: cut each sheet with the merc cutter (v5/scripts/cut-unit-v3.py `cut`, imported read only, output redirected to raw/cut/),
then the E-0422 / D-1208 scale read: gpt-6-luna at medium effort on the idle montage (tools/fx-read.py's montage and prompt with
E-0422's "stand" and "pose" lines) plus the idle head on a full-size ruler ("skull_top"). The read is kept only when it agrees with
its own coarse idle "stand" within 12 cm and lies within 30 cm of the template's head line; otherwise the line is used. One scale for
the sheet; the ground from the pixels.
  python3 cut_read.py <tag> ...   -> raw/cut/<tag>-*.webp, raw/reads/<tag>.json, looks/<tag>.json gains "cut" and "scale" """
import importlib.util, json, os, re, sys, time
import numpy as np
from PIL import Image
from common import *
import cost

OUT = os.path.join(HERE, 'raw', 'cut'); os.makedirs(OUT, exist_ok=True)
os.environ['OUT_DIR'] = OUT  # the cutter writes there instead of v5/public
def load(name, path):
    s = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
cutter = load('cutv3', os.path.join(REPO, 'v5/scripts/cut-unit-v3.py'))
R = load('e0422read', os.path.join(EXP, 'E-0422-sprite-lines-read', 'read.py'))  # its fx-read montage, prompt, ruler and OpenAI call
GROUND, PPC = 501, 2.2773  # cut-unit-v3: 220 cm on 501 px, feet on row 501 of a 512-tall canvas
G0 = ['idle', 'idle-b', 'windup', 'attack', 'hurt', 'celebrate']


def hint(m):
    who = f"a {m['race']} {m['gender']}"
    if m.get('battle'): return f"{who} whose fight style is {m['fight_style']} ({m['weapon']})"
    return f"{who} with no weapon who fights with a {m['work_skills'][0].lower()} tool"


def one(tag, m):
    lp = os.path.join(HERE, 'looks', tag + '.json'); L = json.load(open(lp)); sp = L.get('spec_drawn') or L['spec']
    art = os.path.join(HERE, 'raw', 'art')
    rep = cutter.cut(tag, os.path.join(art, f'{tag}-splash.png'), os.path.join(art, f'{tag}-sheet.png'))
    L['cut'] = {'report': rep}
    group = [(r, os.path.join(OUT, f'{tag}-{r}.webp')) for r in G0]
    mont = os.path.join(HERE, 'raw', 'reads', f'{tag}-g0.jpg'); rul = os.path.join(HERE, 'raw', 'reads', f'{tag}-ruler.jpg')
    os.makedirs(os.path.dirname(mont), exist_ok=True)
    R.fx.montage(group, mont); R.ruler_image(group[0][1], rul)
    text = R.prompt_for(G0, hint(m)).replace('Answer with only JSON:', R.RULER + '\n\nAnswer with only JSON:', 1)
    rp = os.path.join(HERE, 'raw', 'reads', tag + '.json')
    if os.path.exists(rp): d = json.load(open(rp))
    else:
        cost.guard(0.01, 'read ' + tag); os.environ['EFFORT'] = 'medium'
        t0 = time.time(); raw, tin, tout, u = R.ask_openai_n('luna', [mont, rul], text)
        usd = (tin * 0.10 + tout * 0.50) / 1e6
        cost.add(run='read', tag=tag, model='gpt-6-luna', effort='medium', usage=u, seconds=round(time.time() - t0, 1), cost=round(usd, 6))
        d = {'answer': json.loads(re.search(r'\{[\s\S]*\}', raw).group(0)), 'tokens_in': tin, 'tokens_out': tout, 'usd': round(usd, 6), 'seconds': round(time.time() - t0, 1)}
        json.dump(d, open(rp, 'w'), indent=1)
    a = d['answer']; cm = sp['height_cm']; line = GROUND - cm * PPC
    skull = a.get('skull_top'); stand = next((c.get('stand') for c in a.get('cells', []) if c.get('cell') == 'idle'), None)
    stand_px = stand[1] * 512 if isinstance(stand, list) and len(stand) == 2 else None
    alpha = np.asarray(Image.open(group[0][1]).convert('RGBA'))[..., 3] > 40
    ground = int(np.where(alpha.any(1))[0].max())
    ok_line = isinstance(skull, (int, float)) and abs(skull - line) / PPC <= 30
    ok_coarse = isinstance(skull, (int, float)) and stand_px is not None and abs(skull - stand_px) / PPC <= 12
    used = skull if ok_line and ok_coarse else line
    k = cm * PPC / (ground - used)
    L['scale'] = {'height_cm': cm, 'template_line_px': round(line, 1), 'skull_top_read_px': skull, 'idle_stand_px': None if stand_px is None else round(stand_px, 1),
                  'kept': bool(ok_line and ok_coarse), 'why': 'read agrees with its coarse read and the line' if ok_line and ok_coarse else
                  ('no read' if not isinstance(skull, (int, float)) else 'more than 30 cm off the line' if not ok_line else 'disagrees with its own coarse read by more than 12 cm'),
                  'read_vs_line_cm': None if not isinstance(skull, (int, float)) else round((line - skull) / PPC, 1),
                  'ground_px': ground, 'skull_used_px': round(used, 1), 'scale': round(k, 4), 'read_usd': d['usd'], 'read_seconds': d.get('seconds')}
    json.dump(L, open(lp, 'w'), indent=1)
    print(tag, 'cut', rep or 'ok', '| scale', L['scale'])


if __name__ == '__main__':
    M = {m['id']: m for m in json.load(open(os.path.join(HERE, 'mercs.json')))}
    for tag in sys.argv[1:]:
        try: one(tag, M[tag.split('-')[0]])
        except SystemExit as e: print(tag, 'FAILED', e)
