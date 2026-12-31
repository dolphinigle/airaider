"""The fixed wording (the designer, 2026-12-23: "fixed wording is w/e., can just sonnet them into proper order later"): every trigger condition and every effect, written in free words, becomes parts the game can read, by Sonnet, checked by code against the game's own names.
python3 words.py -> table/run/words.json {"needs": {free words: [parts]}, "effects": {...}}; run again to go on with what failed."""
import collections, glob, json, os, re, sys
from concurrent.futures import ThreadPoolExecutor
import plan, pilot100
from full_check import GOODS
from full_deal import B
from llm import ask, lines
OUT = 'table/run/words.json'; low = lambda s: re.sub(r'\s+', ' ', str(s)).strip().lower(); sp = lambda s: [low(x) for x in s.split(',')]
EV = [e for f in sorted(glob.glob('table/run/f??-events.jsonl')) for e in map(json.loads, open(f))] + [json.loads(l) for l in open('table/p100/six-final.jsonl')]; ON = [e for f in sorted(glob.glob('table/run/o??.jsonl')) + ['table/p100/five-final.jsonl'] for e in map(json.loads, open(f))]
split = lambda s: [c.strip() for c in (s or '').split(';') if c.strip()]
DEAL = [s for f in sorted(glob.glob('table/run/f??-deal.json')) for s in json.load(open(f))]; things = lambda *rows: sorted({low(s['thing'].split(' / ')[0]) for s in DEAL if s['row'] in rows})
FAC = ['wolfkin tribes', 'catfolk bazaar', 'elven woods', 'dragon throne', 'orc horde', 'northern jarldom', 'western kingdom', 'eastern empire', 'southern isles']; PEO = ['northerner', 'westerner', 'easterner', 'southerner', 'wolfkin', 'catfolk', 'elf', 'dragonkin', 'orc']
SHAPE = ['war', 'cold war', 'trade war', 'trade alliance', 'military alliance', 'spy alliance']; NEED = ['food', 'drink', 'hygiene', 'clothing', 'medicine', 'leisure', 'quarters', 'care', 'discipline']; U = ['A', 'B']
BOND = ['friends', 'best friends', 'rivals', 'sworn enemies', 'lovers', 'engaged', 'married', 'exes', 'siblings', 'parent and grown child', 'cousins']; GO = sorted({low(g) for g in GOODS}); BU = [low(b) for b in B] + ['brewery']
FOE = sorted(set(things('The enemy they met') + things('Raiders are coming', 'The raid hit us') + ['tribesmen', 'dragons', 'spirits', 'giant insects', 'monsters'])); WHO = ['A', 'B', 'A and B', 'squad', 'mercs', 'thralls', 'everybody', 'guards']
PLACE = things('Each location')
N = dict(kind=dict(u=U, is_=['merc', 'thrall', 'captive']), past=dict(u=U, is_=sp(plan.BACK)), personality=dict(u=U, is_=sp(plan.PERS)), body=dict(u=U, is_='strong weak tough frail nimble clumsy clever dim handsome ugly tall short sharp-eyed scarred hunk muscular beefy burly chubby lean mature slender curvy voluptuous athletic thick'.split()), temper=dict(u=U, is_=['depressive', 'pessimist', 'optimist', 'sanguine']), people=dict(u=U, is_=PEO), disposition=dict(u=U, is_=sp(plan.DISP)),
         job=dict(u=U, is_=BU), life=dict(u=U, is_=['in the squad', 'knocked down on the quest', 'stood out on the quest', 'newcomer', 'a year with us', 'no work this week', 'on a loan', 'in a lesson', 'levelled up', 'five stars', 'master of a skill', 'first kill', 'low spirits', 'high spirits', 'only one of their people', 'escaped', 'badly hurt', 'recovering']), bond=dict(is_=BOND),
         building=dict(is_=BU), opens=dict(is_=BU), switch=dict(b=BU, is_=None), season=dict(is_=['spring', 'summer', 'autumn', 'winter']), day=dict(is_=['holy day', 'feast', 'fight night']), land=dict(is_=things('The land around the fort') + ['wasteland']), region=dict(f=FAC), stock=dict(is_=['low', 'high'], good=GO), need=dict(who=['mercs', 'thralls'], need=NEED, is_=['good', 'bad']), use=dict(who=['mercs', 'thralls'], need=NEED, is_=None), have_people=dict(is_=PEO),
         many_thralls={}, have_thralls={}, captives_in_training={}, gold=dict(is_=['rich', 'nearly broke']), famous={}, favour=dict(f=FAC, is_=['hates us', 'cold', 'friendly', 'trusts us', 'honours us']), relation=dict(f=FAC, is_=SHAPE), brewing=dict(f=FAC, g=FAC, is_=SHAPE), debt=dict(f=FAC), envoy=dict(f=FAC), quest_at=dict(is_=PLACE), quest_against=dict(is_=FOE), quest=dict(is_=['this week', 'won', 'lost']), weather=dict(is_=things('The weather there')), raid_coming=dict(is_=FOE), raid_lost=dict(is_=FOE), has_thralls={})
UD = ['up', 'down']
X = dict(good=dict(is_=GO, by=UD), gold=dict(by=UD), work=dict(who=WHO, by=UD), output=dict(is_=BU, by=UD), xp=dict(who=WHO), need=dict(who=['mercs', 'thralls'], need=NEED, is_=['free', 'faster', 'slower']), need_goods=dict(who=['mercs', 'thralls'], need=NEED, by=['down']), building_goods=dict(is_=BU, by=['down']), quest_pay=dict(by=UD), quest_harder={}, quests_harder={}, quests_weary={}, land_harder={}, land_pay={}, recruit={}, captive={}, relic={}, potion={}, lootbox={}, skill_item={}, recovery=dict(who=WHO, by=['sooner', 'later']), favour=dict(f=FAC, by=UD), extra_quest=dict(reward=None), training=dict(by=['sooner', 'later']), morale=dict(who=WHO, by=UD), terror=dict(who=['thralls', 'A', 'B', 'A and B'], by=UD), bond=dict(is_=BOND), escape=dict(who=U), raid_quest={}, blueprint=dict(is_=None), may_raid=dict(f=FAC), none={})
def ok(p, T):
    if p.get('t') not in T: return f"no type {p.get('t')}"
    for k, v in T[p['t']].items():
        k = k.rstrip('_'); x = p.get(k)
        if x is None: return f'{p["t"]} without "{k}"'
        if v and low(x) not in [low(y) for y in v]:
            y = [w for w in v if low(w).removeprefix('the ') == low(x).removeprefix('the ')]
            if not y: return f'{k}="{x}" is not one of its names'
            p[k] = y[0]
def form(T): return '\n'.join('- {"t":"' + t + '"' + ''.join(f', "{k.rstrip("_")}": ' + ('free words' if v is None else 'a place from the list' if v is PLACE else 'a good from the list' if v is GO else 'a building from the list' if v is BU else 'a foe from the list' if v is FOE else 'a faction from the list' if v is FAC else ' | '.join(v)) for k, v in d.items()) + '}' for t, d in T.items())
HEAD = {'needs': 'Each line is one condition that must be true before an event of a fantasy RPG can come up, in free words. "We" are a mercenary company in a fort; {A} and {B} are its units. Turn each into one or more parts of these forms; a condition that says two things becomes two parts ("{A} is a brave merc" = kind merc + personality brave; "the smith {A}" at our Smithy = job). A unit "who was" something is a past. "Switched on", "has ... in use" at a building is a switch. A thing that the mercs or thralls use for a need is a use.',
        'effects': 'Each line is what an event of a fantasy RPG does, in free words. "We" are a mercenary company in a fort; {A} and {B} are its units. Turn each into one or more parts of these forms. How much is not needed: the game works it out. "+ gems" is good gems up. A sealed gift, chest or treasure is a lootbox. A merc of ours who loses or gains good mood: morale; a thrall: terror up is fear.'}
def run():
    R = json.load(open(OUT)) if os.path.exists(OUT) else dict(needs={}, effects={}); J = dict(needs=collections.Counter(c for e in EV for c in split(e['needs'])), effects=collections.Counter(c for e in EV + ON for c in split(e['effect'])))
    names = '\n\nThe names, use them exactly:\n- buildings: ' + ', '.join(BU) + '\n- factions: ' + ', '.join(FAC) + '\n- foes: ' + ', '.join(FOE) + '\n- goods: ' + ', '.join(GO)
    for w, T in (('needs', N), ('effects', X)):
        for again in range(3):
            todo = [c for c in J[w] if c not in R[w]]; print(w, len(J[w]), 'different,', len(todo), 'to do', flush=True)
            if not todo: break
            L = [todo[i:i + 110] for i in range(0, len(todo), 110)]
            def one(P):
                q = HEAD[w] + '\n\nThe forms ("a | b" means one of them):\n' + form(T) + names + ('\n- places: ' + ', '.join(PLACE) if w == 'needs' else '') + '\n\nIf nothing fits, answer [{"t":"other"}]. One JSON line each and nothing else: {"i":0,"p":[{...}]}\n\n' + '\n'.join(f'{i}. {c}' for i, c in enumerate(P))
                return {P[r['i']]: r['p'] for r in lines(ask('You turn free words into data. Answer only with JSON lines.', q, 'low', model='sonnet' , writes=False)[0]) if r.get('i', 9999) < len(P)}
            with ThreadPoolExecutor(4) as ex:
                for r in ex.map(one, L):
                    for c, p in r.items():
                        f = [y for x in p if (y := ok(x, T))] if p else ['empty']
                        if f:
                            if again == 2: print('  left:', c, '|', f, p)
                        else: R[w][c] = p
            json.dump(R, open(OUT, 'w'), ensure_ascii=False, indent=0)
if __name__ == '__main__': run()
