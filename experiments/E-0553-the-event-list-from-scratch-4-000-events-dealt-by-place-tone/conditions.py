# E-0553, D-1103 point 3971: which existing events could carry a quest condition (Blood Moon, Dread Fog, a land in danger, a land's good week).
# python3 conditions.py read [JOBS] | show
import json, sys, os, time
from concurrent.futures import ThreadPoolExecutor
import llm
SKIP = {'Two mercs, any mix that makes a good story', 'A merc and a thrall, any mix', 'Ordinary and bigger days at a job', 'Two traits together', 'What they were before', 'Two thralls, any mix', 'Personality', 'One thrall, by disposition',
 'A lootbox or an unknown relic', 'An item: a healing potion, or one that teaches or improves a skill', 'What two units are to each other', 'All the thralls', 'Body and looks', 'Build', 'Family', 'Temper', 'Opposite personalities', 'Each location',
 "A merc and a thrall, by the thrall's disposition", "A merc and a thrall, by the merc's personality", 'One thrall, by people', 'One thrall, by background', 'Where they are in life', 'Their customs, food and home'}
def events(): return [json.loads(l) for l in open('table/final/four.jsonl')]
def pool(): return [e for e in events() if e['slot'] == 'random' and e['star'] >= 2 and e['row'] not in SKIP]
SYS = '''You check a list of events of a game. The player leads a company of mercenaries in a fort. Each week a squad may go on a quest, picked from a board of several quests in different lands. An event is a short news story with an effect; it has four versions of its story, and all four have the same effect.

There are four new effects. All last for the coming week:
- MOON: on ALL quests the enemies are much stronger, and all quests pay more for it.
- FOG: on ALL quests our squad is already worn out or hurt before the first fight, and all quests pay double for it.
- DANGER: in ONE kind of land (forest, desert, mountains, river country, snow country, plains...) the enemies are stronger, and quests there pay more for it.
- BOON: in ONE kind of land, quests pay more this week.

Find the events whose stories would truthfully bring one of these effects INSTEAD of the effect they have now. The cause must be in the story itself: something out in the world that would make enemies stronger, squads weary, a land dangerous, or a land's people pay more, for everybody who goes on a quest there, not for one client or one finished quest. Be strict: a player must find the new effect obvious. Say what the first three sentences of each version would lead to if only the last sentence were changed. An event counts only if at least three of its four versions fit; most events do not fit at all, and an empty answer is fine.

Answer with one JSON line for each event that fits, nothing else:
{"id":"e0000","effect":"MOON|FOG|DANGER|BOON","land":"for DANGER and BOON the land the stories name or need, else empty","versions":[1,2,3,4],"change":"none|last sentence|more","sure":1-5,"why":"one short sentence"}'''
def read(jobs):
    P = pool(); B = [P[i:i+70] for i in range(0, len(P), 70)]; print(len(P), 'events', len(B), 'calls', flush=True)
    def one(k):
        f = f'raw/conditions/read-{k:02}.txt'
        if os.path.exists(f): return
        t = '\n\n'.join(f"{e['id']} ({e['star']} stars, {e['side']}) when: {e.get('needs') or 'any week'}; effect now: {e['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for c in e['cards']) for e in B[k])
        r, n = llm.ask(SYS, t, 'medium', writes=False); open(f + '.tmp', 'w').write(r); os.rename(f + '.tmp', f); print(time.strftime('%H:%M:%S'), k, len(llm.lines(r)), 'fit', flush=True)
    with ThreadPoolExecutor(jobs) as x: list(x.map(one, range(len(B))))
def show():
    E = {e['id']: e for e in events()}; F = [r for f in sorted(os.listdir('raw/conditions')) if f.endswith('.txt') for r in llm.lines(open('raw/conditions/' + f).read())]
    F = [r for r in F if r.get('id') in E]; json.dump(F, open('table/conditions/fit.json', 'w'), indent=1, ensure_ascii=False)
    for r in sorted(F, key=lambda r: (r['effect'], -r['sure'])):
        e = E[r['id']]; print(f"\n## {r['effect']} sure {r['sure']} {r['id']} {e['star']}* {e['side']} [{e['row']}] {r['land']} | when: {e.get('needs')} | now: {e['effect']} | {r['versions']} {r['change']} | {r['why']}")
        for c in e['cards']: print('  ', c['v'], c['title'], ':', c['text'])
WIDE = '''You check a list of events of a game. The player leads a company of mercenaries in a fort. Each week one squad goes on one quest, picked from a board of quests in different lands. An event is a short news story with an effect; it has four versions of its story, and all four share the effect.

Four other effects exist, each for one week:
- STRONGER: the enemies on this week's quest are clearly stronger, and the quest pays more for it.
- WEARY: our squad starts its fights at half health (tired, sick, sore, poisoned, hungover, frightened, badly fed, sleepless, freezing...), and this week's quest pays much more.
- DANGER: in one kind of land the enemies are stronger this week, and quests there pay more.
- BOON: in one kind of land quests pay more this week.

Find every event that could carry one of these effects instead of its own, if only the LAST SENTENCE of each version were written new. The first sentences and the picture stay. The new last sentence must follow naturally from the story, and a player must believe it. Good signs: enemies who gain weapons, friends, warning, courage or magic; something that leaves all our mercs or the squad worn out; trouble or new wealth in a whole land. Not good: only one unnamed worker or {A} alone is tired; the trouble is over by the end; the event is about one finished quest; the extra pay has no believable reason. At least three of the four versions must fit.

Answer with one JSON line for each event that fits, nothing else; an empty answer is fine:
{"id":"e0000","effect":"STRONGER|WEARY|DANGER|BOON","land":"only if the stories need a certain land","versions":[1,2,3,4],"sure":1-5,"last":"the new last sentence for the first fitting version","pay":"why the quest pays more, in a few words"}'''
def wide(jobs):
    P = [e for e in events() if e['slot'] == 'random' and e['star'] >= 2]; B = [P[i:i+60] for i in range(0, len(P), 60)]; print(len(P), 'events', len(B), 'calls', flush=True)
    def one(k):
        f = f'raw/conditions/wide/{k:02}.txt'
        if os.path.exists(f): return
        t = '\n\n'.join(f"{e['id']} ({e['star']} stars, {e['side']}) when: {e.get('needs') or 'any week'}; effect now: {e['effect']}\n" + '\n'.join(f"  {c['v']}. {c['title']}: {c['text']}" for c in e['cards']) for e in B[k])
        r, n = llm.ask(WIDE, t, 'medium', writes=False); open(f + '.tmp', 'w').write(r); os.rename(f + '.tmp', f)
    with ThreadPoolExecutor(jobs) as x: list(x.map(one, range(len(B))))
    print('read', len(B), 'of', len(B), flush=True)
def wideshow():
    import collections; E = {e['id']: e for e in events()}; F = [r for f in sorted(os.listdir('raw/conditions/wide')) if f.endswith('.txt') for r in llm.lines(open('raw/conditions/wide/' + f).read()) if r.get('id') in E]
    json.dump(F, open('table/conditions/fit-wide.json', 'w'), indent=1, ensure_ascii=False); print(len(F), sorted(collections.Counter((r['effect'], E[r['id']]['star'], E[r['id']]['side'], r['sure']) for r in F).items()))
    for r in sorted(F, key=lambda r: (r['effect'], -r['sure'], E[r['id']]['star'])):
        e = E[r['id']]
        if r['sure'] < 4: continue
        print(f"\n## {r['effect']} {r['sure']} {e['id']} {e['star']}* {e['side']} [{e['row']}] {r.get('land','')} | when: {e.get('needs')} | now: {e['effect']} | {r['versions']} | NEW: {r['last']} | PAY: {r['pay']}")
        for c in e['cards']: print('  ', c['v'], c['title'], ':', c['text'])
if __name__ == '__main__' and sys.argv[1] in ('wide', 'wideshow'): wide(int(sys.argv[2])) if sys.argv[1] == 'wide' else wideshow()
elif __name__ == '__main__': read(int(sys.argv[2]) if len(sys.argv) > 2 else 4) if sys.argv[1] == 'read' else show()
