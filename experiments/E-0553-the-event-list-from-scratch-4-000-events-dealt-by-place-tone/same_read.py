"""A fresh reader over the 270 stories of same-sex couples (family/same-rituals|births|birthdays.txt), a third each. python3 same_read.py -> table/family/same-read.json"""
import json; from concurrent.futures import ThreadPoolExecutor; import guide; from llm import ask, lines
K = {n: {l.split(' | ')[0]: l.strip().split(' | ') for l in open(f'table/family/same-{n}.txt') if l[0].isdigit()} for n in ('rituals', 'births', 'birthdays')}; P = json.load(open('table/family/ritual-pairs.json')); ids = list(K['rituals'])
SYS = '''You read finished stories of a fantasy game about a company of mercenaries, before players see them on small cards. English is a second language for many of them. Each couple of one sex has three: a ritual, by which they ask for a child (sexy, never crude); nine weeks later the birth, which goes on with the ritual; and the first birthday, when the child is sent away. Report only real faults, and few:
- a sentence that somebody would not understand at once, or where "he", "she" or "they" could be the wrong person;
- something clever, riddling or sugary instead of plain;
- the birth or the birthday contradicts an earlier story of the couple, or names something that the player cannot know;
- the birth or the birthday says or shows of what people the child is (the child is never described as anything but a baby);
- a birthday that leaves out: one year old, why the child goes (danger here, safe there), that time runs faster there, back in a few years, grown up;
- two stories of the whole list that tell the same incident;
- wrong English.
A good story is no fault; most are good. {A} and {B} are the two, {C} the child. Two husbands have a son, two wives a daughter.
Answer with JSON lines only: {"id": "12h", "kind": "ritual|birth|birthday", "fault": "...", "text": "the whole mended story, as little changed as possible"}'''
def go(part): return lines(ask(SYS, '\n\n'.join(f"{i} ({' and '.join(P[int(i[:-1]) - 1]['pair'])})\nritual: {K['rituals'][i][1]} | {K['rituals'][i][2]}\nbirth: {K['births'][i][1]} | {K['births'][i][2]}\nbirthday: {K['birthdays'][i][1]} | {K['birthdays'][i][2]}" for i in part), 'medium', writes=False)[0])
with ThreadPoolExecutor(3) as ex: R = [x for p in ex.map(go, (ids[:30], ids[30:60], ids[60:])) for x in p]
json.dump(R, open('table/family/same-read.json', 'w'), ensure_ascii=False, indent=1); print(len(R), 'faults')
