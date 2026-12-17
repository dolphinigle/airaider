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
    q = ('Read each card as a player. Flag a card only if you would not understand it: what happened, or why it led to the effect, is unclear; it hangs on a custom, saying, omen or object that is never explained; '
         'it is absurd rather than uncanny or funny; or it needs something the card\'s "needs" does not give. Answer with JSON lines only, one per flagged card: {"id":"...","telling":1,"why":"a few words"}. Nothing for the cards that are fine.\n\n' + '\n\n'.join(cards))
    text, k = ask(SYS, q); out = {}
    for x in lines(text):
        if x.get('id') and x.get('telling'): out.setdefault(x['id'], {})[int(x['telling'])] = x.get('why', '')
    return out, k
