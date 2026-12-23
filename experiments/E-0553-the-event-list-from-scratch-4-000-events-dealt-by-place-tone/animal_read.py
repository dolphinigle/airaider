# E-0553: every finished story in which an animal dies (the designer: "just rewrite all that involves animals dying into escaping or something"; "getting hurt is fine, just no death"). python3 animal_read.py
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
import llm, sad_read as s
SYS = '''You read short event stories from a fantasy game about a mercenary company, and list every story in which an animal dies or is dead: told, or plainly meant ("the beasts were lost to the flood", "most were swept away", "the wolves got the sheep", "sold to an innkeeper for his oven").
kind: "ours" = animals of our herd, pasture, zoo, stables, or a merc's or thrall's own; "pet" = somebody else's pet, mount or farm animal, or a tame or gentle creature people care about (a songbird, the last phoenix); "food" = hunted game, fish, or animals slaughtered or cooked as ordinary food or hides; "beast" = a dangerous wild beast or monster killed in a fight, or vermin.
No line for: animals only hurt, ill, frightened, sold, stolen, escaped or taken away; meat, hides or bones with no animal dying in the story; undead.
Answer with one JSON line per story found and nothing else: {"id":"...","kind":"ours","why":"three to six words"}. If there is none, answer NONE.'''
def one(i):
    p = f'raw/sad/animal{s.PASS}-{i:03d}.txt'
    if not os.path.exists(p): open(p, 'w').write(llm.ask(SYS, '\n'.join(f'{a} | {b} | {c}' for a, b, c in s.B[i]), effort='low', writes=False)[0])
    return llm.lines(open(p).read())
if __name__ == '__main__':
    with ThreadPoolExecutor(6) as ex: R = [r for x in ex.map(one, range(len(s.B))) for r in x]
    json.dump(R, open(f'raw/animal{s.PASS}.json', 'w'), ensure_ascii=False); print(len(R))
