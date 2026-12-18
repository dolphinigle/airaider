# E-0553: five pictures from the event table's pilot 2 (the designer, 2026-12-18: "pick a few and generate images for me to read, like 5").
# Phase 2's art row written here by hand (plain place, people by the version, mood, hour, view); the prompt is way D (points 1759, 1762).
#   python3 table_pics.py [tp|tq] -> prompts/tp-*.txt or tq-*.txt ; then ./draw.sh tp-1 ...
import json, os, sys
ARGS = sys.argv[1:]; sys.argv = ['x', 'none']; import art_pilot as AP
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
# Six from the full run's first 106 (the designer, 2026-12-18: "do the 100 first to see the final qualities. pick like 5-6 random ones generate image put in artifact"); picked at random, one a category.
CARDS.update({
    'tq-1': ('job-1', 2, {'A': 'Asha'}, 'a misty pine forest', [('Asha', 'southerner', 'woman', 'athletic', 'a hunter with a bow, kneeling by the great dead bull elk she tracked')],
             'quiet, proud', 'dawn, mist between the trees', 'full figure, the elk beside her'),
    'tq-2': ('none-1', 3, {'A': 'Bram', 'B': 'Yuki'}, "a fort's mess hall", [('Bram', 'orc', 'man', 'burly', 'telling a story with his hands'), ('Yuki', 'easterner', 'woman', 'slender', 'smiling at him, relieved'),
             ('a laughing merc', 'catfolk', 'woman', 'curvy', ''), ('a laughing merc', 'northerner', 'man', 'chubby', '')], 'warm, funny', 'evening, lamplight', 'across the long table, the four of them'),
    'tq-3': ('pair-5', 4, {'A': 'Lirael', 'B': 'Tomas'}, "a fort's dormitory", [('Lirael', 'elf', 'woman', 'thick', 'asleep in a bunk under a blanket'), ('Tomas', 'westerner', 'man', 'muscular', 'carrying two buckets out quietly')],
             'gentle, quiet', 'morning, sunlight through a small window', 'from the doorway, her asleep and him going out'),
    'tq-4': ('rare-2', 4, {'A': 'Kesh'}, 'a rotten wooden bridge over a fast river', [('Kesh', 'dragonkin', 'woman', 'athletic', 'a mercenary leaping clear'), ('a squadmate', 'wolfkin', 'man', 'hunk', 'shouting from the bank'),
             ('a squadmate', 'westerner', 'woman', 'thick', 'on the bank, hands to her head')], 'chaotic', 'afternoon, grey sky', 'wide, the loot wagon falling through the bridge'),
    'tq-5': ('factions-3', 4, {}, "a fort's courtyard with long tables", [('a village cook', 'southerner', 'woman', 'plump', 'carrying a steaming pot'), ('a village cook', 'westerner', 'man', 'beefy', 'at a cooking fire'),
             ('a merc', 'catfolk', 'man', 'lean', 'eating'), ('a merc', 'northerner', 'woman', 'athletic', 'eating')], 'warm, festive', 'evening, cooking fires', 'wide, the tables and the fires'),
    'tq-6': ('mercthrall-3', 4, {'A': 'Rhea', 'B': 'Okoro'}, 'a stone quarry', [('Rhea', 'northerner', 'woman', 'muscular', 'a mercenary hauling a big stone'), ('Okoro', 'southerner', 'man', 'beefy', 'a thrall in ' + THRALL + ', hauling a stone beside her'),
             ('an onlooker', 'elf', 'man', 'lean', 'a guard watching')], 'tense, stubborn', 'dusk, red light', 'from the side, the two of them straining'),
})
def card(k):
    ev, n, names, place, ppl, mood, hour, view = CARDS[k]; run = 'full' if k.startswith('tq') else 'pilot2'
    e = next(json.loads(l) for l in open(f'{here}/table/{run}/{ev.split("-")[0]}.jsonl') if json.loads(l)['id'] == ev); v = e['variations'][n - 1]
    return dict(title=v['title'], text=v['text'], names=names, roles={}, people=ppl, mood=mood, hour=hour, view=view, place=place, ev=e)
if __name__ == '__main__':
    for k in [k for k in CARDS if k.startswith(ARGS[0] if ARGS else 'tp')]:
        c = card(k)
        open(f'{here}/prompts/{k}.txt', 'w').write('\n\n'.join([AP.FRAME, AP.text(c), f"The place: {c['place']}.", AP.people(c) + (NEVER if any('thrall' in (p[4] if len(p) > 4 else '') for p in c['people']) else '') + AP.look(c), AP.STYLE]) + '\n')
    print(open(f'{here}/prompts/{k}.txt').read())
