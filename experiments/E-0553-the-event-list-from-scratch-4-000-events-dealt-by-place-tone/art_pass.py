"""The second pass (D-1103 point 2022): the art row of a finished event, from its text and its one-sentence concept. python3 art_pass.py NAME [N SEED] : N events of table/p100/NAME-final.jsonl at random -> NAME-art.json,
which table_pics.py turns into prompts (prefix te). Opus medium with the art rules; it writes pictures, not events."""
import json, random, re, sys
from llm import ask, lines
import pilot_all_art as X
A = open('../../docs/design/art.md').read(); sec = lambda n: re.search(rf'^## {n}\. .*?(?=^## )', A, re.M | re.S)[0]
SYS = 'You write the pictures of a fantasy RPG: one row a picture, from which a script builds the prompt for an image model. The style, the frame and what each people looks like are added by the script.\n\nThe art rules:\n\n' + sec(3) + '\n' + sec(5)
def run(name, n, seed):
    E = [json.loads(l) for l in open(f'table/p100/{name}-final.jsonl')]
    if name.startswith('demo'): seed = None  # already picked by demo_pick.py: cards of the full writing, which have no concept: "who" says who is in it
    if 'cards' in E[0]:  # events with four variants: any of their cards, with who is in it
        from four import sexes
        W = {s['n']: s for s in json.load(open(f'table/p100/{name}-deal.json'))}; E = [dict(c, n=c['n'] * 10 + c['v'], concept=c['concept'] + f" ({sexes(W[c['n']])[c['v'] - 1]})") for e in E for c in e['cards']]
    if seed is not None: E = sorted(random.Random(seed).sample(E, n), key=lambda e: e['n'])
    ex = '\n'.join(json.dumps(dict(title=t, names=nm, place=pl, people=pp, mood=m, hour=h, view=v), ensure_ascii=False) for t, nm, pl, pp, m, h, v in X.CARDS.values())
    q = ('Write the art row of each event below. The picture shows the event\'s one clear moment, read at a glance, the main thing big in the middle, and it agrees with every fact of the text and the concept.\n- "names": a fitting name for {A} and {B} when the text has them, else {}.\n- "place": the place in plain words and the one or two things in it that the story needs. The ground runs to the bottom edge.\n- "people": at most three, each [who they are, people, man or woman, build, "what they wear, what the body does, the face"]. Peoples: northerner, westerner, easterner, southerner, wolfkin, catfolk, elf, dragonkin, orc; builds: hunk, muscular, beefy, burly, chubby, lean, slender, curvy, voluptuous, athletic, thick, plump. The sex and people the text or concept gives, else mixed over the ten pictures. Everyone is an adult. A thrall wears torn rags and an iron collar and is never shown in a sexual way. Others may stand small in the background: put them in "view". For a picture with no people, a string: "No people in the picture: only ...".\n- "mood", "hour" (the time of day, weather and light), "view" (how near, from where, what is in front and behind).\nEvery word is something an eye can see; one action a person; no text to read in the picture; no gore. Ten different pictures: places, light, distance and people differ.\n\nThe form, by rows made before:\n' + ex
         + '\n\nThe events:\n' + '\n'.join(f"{e['n']}. {e['title']}: {e['text']} " + (f"Concept: {e['concept']}" if 'concept' in e else f"Who is in it: {e['who']}") for e in E) + '\n\nOne JSON line an event, in this order, and nothing else: {"n":1,"title":"...","names":{},"place":"...","people":[["who","people","man","build","wears, does, face"]],"mood":"...","hour":"...","view":"..."}')
    t, k = ask(SYS, q, 'medium', writes=False); R = lines(t); assert [r['n'] for r in R] == [e['n'] for e in E], (len(R), t[-400:])
    for r, e in zip(R, E): r['title'] = e['title']
    json.dump(R, open(f'table/p100/{name}-art.json', 'w'), ensure_ascii=False, indent=1); print(k, 'tokens'); [print(e['text'], '\n  ', json.dumps(r, ensure_ascii=False)) for r, e in zip(R, E)]
if __name__ == '__main__': run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 10, int(sys.argv[3]) if len(sys.argv) > 3 else 2029)
