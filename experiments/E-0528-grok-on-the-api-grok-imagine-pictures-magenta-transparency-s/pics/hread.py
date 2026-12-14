"""E-0528 part A: Haiku reads (the cheap vision rule): each Grok splash on grey beside the merc's GPT set splash; each sheet with its splash.
  python3 hread.py splash <run> <gpt_webp> <tag>   |   python3 hread.py sheet <run> <tag>"""
import json, os, subprocess, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); RD = os.path.join(HERE, 'reads')
SCR = '/tmp/claude-1000/-home-irvan-airaider-1/8f3b2ebd-0084-4106-a6ee-1689b2d2aa51/scratchpad'

def grey(src, dst, h=None):
    im = Image.open(src).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    out = bg.convert('RGB')
    if h: out = out.resize((round(out.width * h / out.height), h))
    out.save(dst, quality=92); return dst

def haiku(prompt):
    r = subprocess.run(['claude', '-p', '--model', 'haiku', '--allowedTools', 'Read', '--add-dir', HERE, '--', prompt], cwd=SCR,
                       capture_output=True, text=True, stdin=subprocess.DEVNULL, timeout=300)
    return r.stdout.strip()

def look_text(run):
    p = open(os.path.join(run, 'prompts.txt')).read()
    return p.split('== splash', 1)[-1][:1400]

if sys.argv[1] == 'splash':
    run, gpt, tag = sys.argv[2:5]; fn = sys.argv[5] if len(sys.argv) > 5 else 'splash.png'
    a = grey(os.path.join(run, fn), os.path.join(RD, f'{tag}-grok.jpg'))
    b = grey(gpt, os.path.join(RD, f'{tag}-gpt.jpg'), h=1024)
    q = f"""Read these two images with the Read tool: {a} (A: a new character picture, cut out of a magenta background and shown on grey) and {b} (B: the same character drawn earlier by another tool, the style reference, on grey).
The description picture A was drawn from:
---
{look_text(run)}
---
Answer about picture A, plainly and strictly, as JSON with these keys:
"full_body": is the whole figure in frame from the top of the head to the feet, nothing cut off by the frame? (yes/no + what is cut)
"on_model": does A match the description (clothes, gear, weapon, colours, race features)? (score 1-5 + what is off)
"edge": against the grey, is the outline clean, or is there a pink/magenta halo, magenta patches left, or jagged/blocky edges? (clean/minor/bad + where)
"missing_parts": any part of the body, clothes or weapon eaten away (holes, a weapon cut through, see-through patches)? (none or what)
"anatomy": hands, fingers, face, limbs: any faults? (none or what)
"style_match": how close is A's art style to B's (rendering, line work, shading, proportions)? (score 1-5 + the main difference)
"quality": overall, is A good enough to ship as a game character portrait next to B? (score 1-5 + one line why)"""
    ans = haiku(q); open(os.path.join(RD, f'{tag}.txt'), 'w').write(ans); print(tag, ans[-900:])
else:
    run, tag = sys.argv[2:4]
    a = grey(os.path.join(run, 'sheet.png'), os.path.join(RD, f'{tag}-sheet.jpg'))
    raw = [f for f in os.listdir(run) if f.startswith('sheet.png.raw')]
    b = grey(os.path.join(run, 'splash.png'), os.path.join(RD, f'{tag}-splash.jpg'), h=1024)
    rep = json.load(open(os.path.join(run, 'report.json'))) if os.path.exists(os.path.join(run, 'report.json')) else {}
    q = f"""Read these two images with the Read tool: {a} (A: a sprite sheet: one character drawn in several poses, one pose per cell of a grid separated by cyan lines, on its flat magenta background, which the game keys out later) and {b} (B: the character's portrait, the reference).
The poses asked for:
---
{open(os.path.join(run, 'prompts.txt')).read()[:1600]}
---
Answer about sheet A, plainly and strictly, as JSON with these keys:
"cells": how many separate poses are there, is each in its own cell, any empty cells or poses merged/overlapping across cells? (counts + what)
"same_character": is it the same character as B in every pose (face, hair, clothes, colours, weapon)? (score 1-5 + what drifts)
"poses_match": do the poses match the list asked? (score 1-5 + which are wrong)
"full_body": every pose fully in its cell, head to feet? (yes/no + which not)
"background": is the background one flat magenta with clean bold outlines round each figure, so it will key out cleanly? (clean/minor/bad + what)
"anatomy": faults (hands, limbs, faces)? (none or what)
"quality": overall, good enough to cut into game sprites? (score 1-5 + one line why)"""
    ans = haiku(q); open(os.path.join(RD, f'{tag}.txt'), 'w').write(ans); print(tag, ans[-900:])
