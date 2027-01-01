"""Couples of one people (pairs 1 to 9): the child is of that people, so it is seen (D-1103 point 4311). RUN=1 python3 same_child.py write | put"""
import json, os, re, sys; from concurrent.futures import ThreadPoolExecutor; from llm import ask, lines
F = 'table/art/ritual/samples.json'; N = 'table/family/same-child.json'
SYS = '''You mend scenes for the event pictures of a fantasy game: the birth and the first birthday of a married couple's child. Until now blanket, hood and mittens hid the child, because nobody was to see of what people it is. In these couples both parents are of one people, so the child is of that people too and is seen. Change only what hides the child (hood over the face, face turned away, seen only from behind): now its small face is turned to us or in profile, sweet, sleepy, curious or laughing, as the story has it. Everything else stays word for word, and everybody else too. Nobody cries.
The newborn is snugly wrapped in its blanket, the face free. The one-year-old is a toddler in a warm little coat, trousers and boots, the hood down.
How the child looks: a human of the parents' people like them in skin and hair; an elf with small pointed ears; an orc with green skin and two tiny tusks; a wolfkin, catfolk or dragonkin boy (the child of two husbands) is wholly a little animal child like his fathers: a wolf pup, a kitten or cub, a little dragon with soft scales, in the colour of one father; a wolfkin, catfolk or dragonkin girl (the child of two wives) is a human-looking little girl with the small ears and tail, or the tiny horns and tail, of her mothers.
Answer with JSON lines only: {"id": "...", "scene": "the whole scene", "child": "the child in at most 20 words, such as: a newborn elf boy with small pointed ears and a little silver hair"}'''
def rows(): return [r for r in json.load(open(F)) if r.get('kind') and r['id'][0] == 's' and int(re.match(r's(\d+)', r['id'])[1]) <= 9 and r['id'] not in ('s3w-birthday', 's9h-birth', 's9w-birth')]
def write():
    R = rows(); P = [R[i::3] for i in range(3)]; print(len(R), 'scenes', flush=True)
    def go(p): return lines(ask(SYS, '\n\n'.join(f"{r['id']} ({r['kind']}; the parents: {'; '.join(', '.join(filter(None, [q[1], q[2], q[4]])) for q in r['people'])})\nstory: {r['title']} | {r['text']}\nscene: {r['scene']}" for r in p), 'low', writes=False)[0])
    with ThreadPoolExecutor(3) as ex: L = [x for p in ex.map(go, P) for x in p]
    json.dump(L, open(N, 'w'), ensure_ascii=False, indent=1); print(len(L), 'back, missing', sorted({r['id'] for r in R} - {x['id'] for x in L}))
def put():
    S = json.load(open(F)); L = {x['id']: x for x in json.load(open(N))}
    for r in S:
        if r['id'] in L: r.update(scene=L[r['id']]['scene'], child=L[r['id']]['child']); r['others'] = '. '.join(p for p in re.split(r'[;.] ?', r['others']) if p and not re.search(r'hidden|hooded|from behind in', p)) + '.' if re.search(r'hidden|hooded coat', r['others']) else r['others']
    json.dump(S, open(F, 'w'), ensure_ascii=False, indent=1); print(len(L), 'put in')
if __name__ == '__main__': globals()[sys.argv[1]]()
