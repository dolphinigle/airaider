# E-0553: five pictures from the event table's pilot 2 (the designer, 2026-12-18: "pick a few and generate images for me to read, like 5").
# Phase 2's art row written here by hand (plain place, people by the version, mood, hour, view); the prompt is way D (points 1759, 1762).
#   python3 table_pics.py -> prompts/tp-*.txt ; then ./draw.sh tp-1 ...
import json, os, sys
sys.argv = ['x', 'none']; import art_pilot as AP
here = os.path.dirname(os.path.abspath(__file__))
THRALL = 'torn rags and an iron collar'
NEVER = 'A thrall is a captive worker and is never shown in a sexual way. '  # pending since point 1759's pilot: C drew a thrall in a revealing tunic
CARDS = {  # id: (event, variation, names, place, people [(role, race, gender, build, extra)], mood, hour, view)
    'tp-1': ('people-1', 3, {'A': 'Varek'}, "a fort's smithy", [('Varek', 'dragonkin', 'man', 'burly', 'a smith'), ('a smith', 'westerner', 'woman', 'athletic', ''), ('a smith', 'orc', 'man', 'muscular', '')],
             'funny', 'afternoon, the smithy lit by the forge glow', 'full figures, the place around them'),
    'tp-2': ('pair-2', 3, {'A': 'Lorin', 'B': 'Mei'}, "a fort's barracks yard below an upstairs window", [('Lorin', 'elf', 'man', 'lean', ''), ('Mei', 'easterner', 'woman', 'curvy', '')],
             'funny', 'night, lantern light, a clear starry sky', 'from the side, the window above and him below'),
    'tp-3': ('thrall-3', 1, {'A': 'Dumo'}, 'a mine tunnel', [('Dumo', 'southerner', 'man', 'muscular', 'a thrall in ' + THRALL)],
             'tense', 'night, one lantern on the tunnel floor', 'full figure, close'),
    'tp-4': ('rare-2', 3, {'A': 'Kael'}, 'a dusty country road', [('Kael', 'wolfkin', 'man', 'athletic', 'a mercenary'), ('the bandit chief', 'westerner', 'man', 'beefy', "in a monk's plain robe, the hood thrown back"), ('a squadmate', 'catfolk', 'woman', 'slender', 'a mercenary')],
             'fierce', 'midday, bright sun, dust in the air', 'low angle, close on the struggle'),
    'tp-5': ('rare-3', 4, {}, 'a broken fort gate in deep snow', [('a guard', 'northerner', 'woman', 'thick', ''), ('a guard', 'orc', 'man', 'hunk', ''), ('a guard', 'elf', 'woman', 'slender', '')],
             'menacing', 'night, snow falling, torchlight', 'from behind the guards, looking out through the gap at the wolves'),
}
def card(k):
    ev, n, names, place, ppl, mood, hour, view = CARDS[k]
    e = next(json.loads(l) for l in open(f'{here}/table/pilot2/{ev.split("-")[0]}.jsonl') if json.loads(l)['id'] == ev); v = e['variations'][n - 1]
    return dict(title=v['title'], text=v['text'], names=names, roles={}, people=ppl, mood=mood, hour=hour, view=view, place=place, ev=e)
if __name__ == '__main__':
    for k in CARDS:
        c = card(k)
        open(f'{here}/prompts/{k}.txt', 'w').write('\n\n'.join([AP.FRAME, AP.text(c), f"The place: {c['place']}.", AP.people(c) + (NEVER if any('thrall' in (p[4] if len(p) > 4 else '') for p in c['people']) else '') + AP.look(c), AP.STYLE]) + '\n')
    print(open(f'{here}/prompts/tp-3.txt').read())
