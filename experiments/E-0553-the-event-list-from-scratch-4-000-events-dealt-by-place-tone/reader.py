# E-0553 (D-1103 point 1690): a reader who knows nothing of the brief or the places reads each telling as the player sees it
# (the trigger, the title, the text, the effect) and names the ones that make no sense. write.py adds its notes to the faults.
import json, re
from llm import ask, lines
ROW = {1: 'goods into the stores', 2: 'gold won', 32: 'gold lost', 3: 'a building makes more or less', 4: 'a building works better or worse', 5: 'somebody works better or worse', 6: 'a group works better or worse',
       7: 'a need met free', 8: 'a need used up faster or slower', 10: "the week's quest pays more or less gold", 11: "the week's quest pays more or less", 14: 'a healing potion', 15: 'a lesson book', 17: 'somebody learns a skill',
       18: 'somebody gains experience', 19: 'a lesson goes faster or slower', 20: 'a recruit or a relic', 22: 'a locked strongbox', 24: 'favour with a faction', 31: 'goods lost', 34: 'captives in training obey better or worse',
       36: 'Morale up or down', 37: 'Terror up or down', 38: 'two people closer or further apart', 40: 'an extra quest'}
SYS = 'You are a player of a fantasy mercenary-company game. Each week an event card shows: what it needs (its trigger), a title, two short sentences, and the effect. {A} and {B} stand for names of the company\'s people.'
def chip(e, d):
    xs = d.get('effects') or e.get('effects') or []
    return '; '.join(x.get('text') or f'{ROW.get(x.get("row"), "?")} ({x.get("what", "")} {x.get("sign", "")})' for x in xs)
def read(events, D):  # {id: {k: why}}
    cards = []
    for e in events:
        d = D[e['id']]
        for k, t in enumerate(e['tellings'], 1):
            if t: cards.append(f'[{e["id"]} {k}] needs: {d.get("trigger") or "nothing"} | effect: {chip(e, d)}\n{t["title"]}: {t["text"]}')
    q = ('Read each card as a player who sees only that card. Be strict: a player shrugs at a card that needs explaining. A card fails if what happened, or why it led to the effect, is not plain from the card; '
         'if it brings in a thing from nowhere (the chalk circles, the colossus, the wax man: the player has never heard of them) or rests on a custom, saying, omen or sign that the card does not explain (as "rain washed the chalk circles off the yard, and the captives obey less": why would they?); if any step has no cause a player can see, so it does not make sense (a prisoner becomes ours because he swore to fight us; a gift with no reason; somebody does a strange thing nobody would do); if it is absurd rather than uncanny or funny; if what makes it interesting is an odd place, prop or twist rather than who the people are; if the place or the people in it are there only to be different and the story bends to fit them (bookbinders stitching a harness, a lesson on a clock pendulum); '
         'if a sentence is clumsy or unclear, so that a player would read it twice (as "he named it for him, and every other plant on the barge"); or if it needs something the card\'s "needs" does not give; or if the card\'s "needs" is not plainly why it happened: a player must see at once, from the words, why this card came (for "somebody is Handsome" the text says how handsome {A} is; "wanted {A} as his model" leaves the player guessing). Answer with one JSON line for every card, in order: {"card":"<the id and number in the brackets>","ok":true or false,"why":"a few words when false"}.\n\n' + '\n\n'.join(cards))
    text, k = ask(SYS, q, effort='low', writes=False); out = {}  # point 1706: low is enough for the reader
    for x in lines(text):
        c = str(x.get('card', '')).split()
        if x.get('ok') is False and len(c) == 2 and c[1].isdigit(): out.setdefault(c[0], {})[int(c[1])] = x.get('why', '')
    return out, k
