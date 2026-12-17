# E-0553: the picture prompts of the pilot (docs/design/scene-art.md, E-0551's version G). python3 prompts.py ID-TELLING ... -> prompts/<id>.txt
import json, sys, os, glob
here = os.path.dirname(os.path.abspath(__file__)); D = {x['id']: x for f in ('deals.jsonl', 'deals-gifts.jsonl', 'out-thralls/deals-t.jsonl') for x in map(json.loads, open(f'{here}/{f}'))}
E = {x['id']: x for f in glob.glob(here + '/out/*.jsonl') + glob.glob(here + '/out-thralls/t*.jsonl') for x in map(json.loads, open(f))}
STYLE = "Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; crisp dark lineart with soft shading, the light and colours fitting this scene's mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere."
# "like the cast of a gacha game" drew a cast: 5-6 strangers behind a lone cook (12 of the first 20); so the line closes the list of people.
PEOPLE = "The only people in the picture are the ones described above; the rest of the place is empty. They are striking, attractive adults, drawn as appealingly as the heroes of a popular fantasy gacha game, dressed for the weather and the work in worn leather, wool and linen, and every face shows plainly what that person feels about what is happening to them at this very moment. "
DARK = " Staged as dark fantasy: a bold, dynamic pose, deep shadows, one hard light cutting the figures out of the dark, real danger in the air."  # point 1663: dark is the look
BEAST = {'man': {'wolfkin': 'a furry wolfman', 'catfolk': 'a furry catman', 'dragonkin': 'a scaled dragonman'}, 'woman': {'wolfkin': 'a wolf-eared woman', 'catfolk': 'a catgirl', 'dragonkin': 'a horned woman'}}
BEASTS = "Wolfkin and catfolk men are furry anthro beast men (kemono): a real wolf's or cat's head with a muzzle, fur over the whole body; never a mask, a hood or a pelt worn by a human. Dragonkin men are scaled anthro dragons with a dragon's head. Wolfkin, catfolk and dragonkin women are human women with animal ears and a tail, like catgirls, or with small horns and a few scales; never furry. "  # D-1103 point 1696: a \"wolf's head\" alone was drawn as a mask
def prompt(d, t, dark):  # d: the dealt telling, t: the written one, dark: a thrall event
    return '\n\n'.join(['A wide landscape event illustration (3:2, wider than tall) for a fantasy mercenary-company management game, shown on the event\'s card: one clear moment, read at a glance, the main action in the middle third.', t['scene'], (PEOPLE if d['people'] else '') + (BEASTS if any(p['race'] in BEAST['man'] for p in d['people']) else '') + f"The mood of the place and the light is {d['tone']}." + (DARK if d['tone'] in ('menacing', 'fierce', 'tense', 'eerie', 'cool', 'strange') or dark else ''), STYLE]) + '\n'
if __name__ == '__main__':
    for a in sys.argv[1:]:
        i, k = a.split('-'); d, t = D[i]['tellings'][int(k) - 1], E[i]['tellings'][int(k) - 1]
        open(f'{here}/prompts/{a}.txt', 'w').write(prompt(d, t, D[i].get('source') in ('thrall', 'merc and thrall')))
