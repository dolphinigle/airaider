# E-0553: the picture prompts of the pilot (docs/design/scene-art.md, E-0551's version G). python3 prompts.py ID-TELLING ... -> prompts/<id>.txt
import json, sys, os, glob
here = os.path.dirname(os.path.abspath(__file__)); D = {x['id']: x for f in ('deals.jsonl', 'deals-gifts.jsonl') for x in map(json.loads, open(f'{here}/{f}'))}
E = {x['id']: x for f in glob.glob(here + '/out/*.jsonl') for x in map(json.loads, open(f))}
STYLE = "Style: a polished, high-quality, finished game illustration, richly detailed: textured materials, worn and lived-in surfaces, layered light and shadow, depth behind the figures and small props that tell whose place this is; crisp dark lineart with soft shading, the light and colours fitting this scene's mood, weather and hour, like the key art of a fantasy anime game. No text, letters or numbers anywhere."
PEOPLE = "Every person is a striking, attractive adult like the cast of a popular fantasy gacha game, dressed for the weather and the work in worn leather, wool and linen, each with their own expression. "
for a in sys.argv[1:]:
    i, k = a.split('-'); d, t = D[i]['tellings'][int(k) - 1], E[i]['tellings'][int(k) - 1]
    open(f'{here}/prompts/{a}.txt', 'w').write('\n\n'.join(['A wide landscape event illustration (3:2, wider than tall) for a fantasy mercenary-company management game, shown on the event\'s card: one clear moment, read at a glance, the main action in the middle third.', t['scene'], (PEOPLE if d['people'] else '') + f"The mood is {d['tone']}.", STYLE]) + '\n')
