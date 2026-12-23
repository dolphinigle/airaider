# E-0553: every finished story in which one of OUR people dies (the designer: death is fine "as long as its not something the player can get attached too"; "same rule for people too"). python3 people_read.py
import json, os
from concurrent.futures import ThreadPoolExecutor
import llm, sad_read as s
SYS = '''You read short event stories from a fantasy game about a mercenary company ("we"), its mercs, thralls and captives, and list every story in which one of the company's own people dies or is dead: told, or plainly meant. {A} and {B} are always the company's own.
kind: "ours" = a merc, thrall, captive, guard, cook or other person of our company dies in this story, or is said to have died (also "our fallen friends", "we buried three mercs"); "close" = somebody dear to {A} or {B} dies or is found dead in this story (a parent, a child, a lover, an old friend).
No line for: strangers, villagers, soldiers, enemies, rulers or legends dying; people only hurt, ill, sad, missing, sold or gone away; ghosts of strangers; people who only might die; a death long ago only mentioned in passing.
Answer with one JSON line per story found and nothing else: {"id":"...","kind":"ours","why":"three to six words"}. If there is none, answer NONE.'''
def one(i):
    p = f'raw/sad/people{s.PASS}-{i:03d}.txt'
    if not os.path.exists(p): open(p, 'w').write(llm.ask(SYS, '\n'.join(f'{a} | {b} | {c}' for a, b, c in s.B[i]), effort='low', writes=False)[0])
    return llm.lines(open(p).read())
if __name__ == '__main__':
    with ThreadPoolExecutor(6) as ex: R = [r for x in ex.map(one, range(len(s.B))) for r in x]
    json.dump(R, open(f'raw/people{s.PASS}.json', 'w'), ensure_ascii=False); print(len(R))
