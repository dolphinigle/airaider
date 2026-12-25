"""The new stories of point 2468: the moments that no longer fit their building, told anew. The whole table at once, two ideas a story (Opus medium with the guide).
python3 buildings_new.py class|rest  -> table/buildings/NAME-raw.jsonl"""
import json, os, re, sys, time
import buildings as Z, guide
from buildings_edit import about, E
from full import SPRITES
from llm import ask, lines
CLASS = 'e1657-1234 e1824-1234 e1998-1234 e3444-1234 e3621-1234 e4220-24 e4432-23 e4578-1234 e4651-1234 e4908-23 n0646-1'
REST = 'e0364-2 e0853-2 e1026-4 e1206-2 e1363-2 e1636-234 e1703-2 e2355-2 e2379-1234 e2398-3 e3345-2 e4038-4 e4155-4 e4197-1 e4348-4 e4679-3 e4701-4 e4845-14 e5107-14 e5228-1234'
WHAT = {'class': '''The Broker's Hall, a trading room where buyers bargained over captives, is gone. In its place stands {obedience classroom} = [Obedience Classroom/Obedience School]: a real classroom for grown captives. Handlers (mercs who are good at intimidating people) teach captives to obey here: to kneel, bow, carry, serve, stand still, answer politely. The teaching leads: a blackboard with chalk drawings (never letters), desks, lessons, a strict teacher, good and bad pupils, practice, punishments like in a harsh school, tests. It is a hard place too: chains on the desks, a cage in the corner for bad pupils. A captive who has learned to obey sells for more gold, and that is how the room earns. People from outside may come: a noble whose own unruly captive is to be taught, somebody who comes to watch a lesson, somebody who takes home a well-taught captive and pays. But nobody bargains, bids or trades in the room: what happens is teaching. Its upgrades: Desk Shackles (a chain on every desk), Detention Cages (cages for bad pupils), Opium Burner (a burner smoking on the teacher's desk). The pupils are grown men and women, and nothing here is ever sexual.
Because the place is new, so is what comes of the day. For each event below that is wholly told anew you may give it a new general line and a new effect if the old ones no longer make sense; the trigger, the star and the good or bad side stay. The effect comes from the game's list: a good up or down, gold up or down, the work of {A} or of the thralls up or down, "the captives in training obey sooner" or "later" (only at 1 or 2 stars), Terror up or down for the thralls, mercs' Morale up or down, favour up or down with one faction, one merc gains XP, an extra quest that brings a captive. Where a story shows our own captives in class, the trigger "captives in training" may be added.''',
 'rest': 'Some buildings changed a little with their new names, and these stories no longer fit. What each building is now is told with its cards. The rooms\' looks are not decided yet: let nothing hang on what a room looks like, only on what the place is for, where it is and what its upgrade is. If the old moment can be kept by changing a few words, keep it (that is one of the two answers); else tell a new moment. The trigger, the star, the side, the effect and the general line stay, unless the general line names something that is gone: then give a new one.'}
RULES = '''

---
You write event cards for this game. The fort's buildings have new names, and these stories no longer fit. Tell each story marked TELL ANEW again as a new moment that belongs to the place as it is now. The other stories of the same event stay: make the new ones four really different incidents together with them, with the same cause and effect. You see the whole table at once: vary the moments across it; never two stories that turn on the same trick.
''' + '%s' + '''

- A text has 15 to 38 words, two or three short plain sentences; a title of two to five words, a plain name for what happened. The last sentence says what came of it. The effect plainly follows, and is as big as the star.
- Who is in it is given: "{A} a man" is he, "{A} a woman" is she; nobody named: our people, "men", "women" or "men and women" (never say "the men and women"). {A} is always said to be what the trigger says (our handler).
- Write a building's name as its slot, {obedience classroom}; the game shows its first or its second name there, so the sentence must read right with both. Use the slot once in a text, at most.
- "sprites": for {A}, or "all" where nobody is named, one of: ''' + ', '.join(SPRITES) + '''.
Think of several moments for each story and give the TWO best, really different from each other. One JSON line each, first the event lines where you change something, then the stories, and nothing else:
{"event":"e0001","general":"6 to 18 words","effect":"+ gold","needs":"only if the trigger changes: the whole trigger"}
{"id":"e0001-2","idea":1,"title":"...","text":"...","sprites":{"A":"talk"}}

The table:
'''
PIT = 'e0026-1234 e0901-2 e2410-1234 e2908-1234 e3934-2 e3987-1234 e4346-1234 e5235-4 n0038-1'
WHAT['pit'] = 'Our THRALLS are trained in {thrall exercise yard}, never our mercs: the mercs have a training hall of their own. These stories wrongly tell of mercs who train there. Keep each moment and change only who it happens to: the one who is taught, fights or practises is a thrall (or the thralls), the trainer {A} stays, and mercs may watch. A thrall is a captive worker with a hard life; a small pride or a laugh is allowed. Let the wording fit that: thralls do not decide, bet their own things or call the captain a friend; the trainer orders. What came of it belongs to the thralls too (a thrall learned a lot; the thralls get more done), except where the whole company enjoys watching. Give each event its new general line and effect (a thrall gains XP; the thralls work more this week; our leisure is met for free this week, because the mercs watch), and its trigger with "we have at least one thrall" added. For each story give the two best wordings; the second may be a new moment.'
def main(name):
    ids = {}
    for x in dict(**{'class': CLASS}, rest=REST, pit=PIT)[name].split(): e, k = x.split('-'); ids[e] = [int(c) for c in k]
    q = []; seen = set()
    for e in E:
        if e['id'] in ids:
            L = Z.linked(e) | {Z.K[w[k]]['v5'] for w in e.get('when', []) + e.get('does', []) for k in ('is', 'b') if w.get(k) in Z.K} | {Z.K[m[1]]['v5'] for c in e['cards'] for m in Z.SLOT.finditer(c['text'])}
            b = '' if name == 'class' else '\n'.join(about(x) for x in sorted(L - seen)); seen |= L
            q.append(('\n' + b if b else '') + f"\nEVENT {e['id']} ({e['star']} stars, {e.get('side') or 'no side'}). Trigger: {e.get('needs') or e['row'] + ': ' + e['thing']}. General line: {e.get('general') or '-'} Effect: {e.get('effect') or 'none, a small line of news'}")
            q += [f"  {'TELL ANEW' if k in ids[e['id']] else 'stays'} {e['id']}-{k} (who: {c['who']}) {Z.both(c['title'])}: {Z.both(c['text'])}" for k, c in enumerate(e['cards'], 1)]
    if name == 'class': q.append('\nOther stories of this place that stay (never tell them again):'); q += [f"  {Z.both(c['title'])}: {Z.both(c['text'])}" for e in E if e['id'] in ('e0355', 'e1050', 'e2704') for c in e['cards']]
    t = time.time(); r, tok = ask(guide.text() + RULES.replace('%s', WHAT[name]), '\n'.join(q), 'medium', 580); os.makedirs('table/buildings', exist_ok=True); A = lines(r)
    open(f'table/buildings/{name}-raw.jsonl', 'w').write(''.join(json.dumps(x, ensure_ascii=False) + '\n' for x in A)); print(name, len(A), 'lines', tok, 'tokens', round(time.time() - t), 's')
if __name__ == '__main__': main(sys.argv[1])
