# The idea table (the designer, 2026-12-22: "IDEA FIRST. you CAN suggest seeds for the idea ... but nothing that forces the event to be weird"; "the event writer should write in batch / the entire table yea so it is varied").
# One Opus medium call plans every idea of a group side by side, one line each; cards are written from it later. -> table/ideas/personality.jsonl
import json, os, collections as C
from llm import ask, lines
from mix import MIX
PAIRS = 'Brave–Craven, Calm–Wrathful, Humble–Proud, Patient–Reckless, Gregarious–Quiet, Kind–Cruel, Stubborn–Fickle, Zealous–Cynical, Chaste–Lustful, Honest–Deceitful, Temperate–Greedy, Diligent–Lazy'
SYS = '''You plan the events of a fantasy mercenary-company game. The player runs a fort, hires mercs, keeps thralls and sends a squad on a quest each week. About one event comes a week and simply happens; it shows as a card with a painted picture and two short sentences. This is the idea table: one line an event, no card texts yet.

The feel is a classic fantasy RPG. Start from the idea: a moment worth seeing between these people in this world, something a player would tell a friend about, that belongs to exactly these people. It is plain, believable and makes sense at once; interest comes from who they are, never from odd props or strange coincidences. The seed (a personality, or two) says where to look. If a seed only gives you something bent or weird, write fewer events for it.

The test is that it makes sense: everything follows from who these people are and what they want, and every detail matters. Humour is welcome when it comes from that (a liar selling a lame horse asks an honest friend to vouch for it); never add a punchline, a gag or a comic twist to be funny.

What it changes is something the game has: a unit's work this week, its Morale, a thrall's Terror, a friendship or rivalry, a building's output, goods, gold, or the quest's rewards. Nobody dies, joins or leaves.

Then read off the rest from the idea: its star (how much is at stake), whether it is good or bad news, what it changes for the company, and last what it feels like. A 1★ event is a slice of life: low stakes, an everyday moment, in any mood, warm or cold (a cruel merc watching a thrall scrub all evening is one). 2★ and 3★ have more at stake. Thralls live in a hard world: their ordinary days are mostly hard. Realistic cruelty is fine, never gore, never sexual. Everyone is an adult.

You see the whole table as you write it, so make it varied: read back over it, and never use the same kind of moment twice (being watched, a bet, a card game, a supper joke, a prank, a kind gift each belong to one event at most). Vary who else is there (alone, a friend, a thrall, the squad, a stranger, a townsman, an enemy), where life happens (in the fort, on the road, on a quest, in town) and what the moment is about.'''
import guide; SYS += "\n\n" + guide.text()  # it had only its own short prompt: all 112 ideas rejected (point 1940)
PART = {'one': 'for each of the 24 personalities, one to three events about a merc or thrall {A} with it, ideally two of them 1★',
        'clash': 'for each of the 12 opposite pairs, one or two events, ideally at 1★, about {A} with the first and {B} with the second: what happens because they are opposites. seed: "Brave–Craven"',
        'two': '24 events, most of them 1★, about {A} and {B} with two different personalities that are not opposites, the pairings that give the best ideas. seed: "Kind–Wrathful"'}
def plan(g, prior):  # one call a group, seeing every idea already on the table
    q = ('The personalities, in opposite pairs: ' + PAIRS + '.\n\n' + ('Already on the table (never use these moments again):\n' + '\n'.join(f'- {e["seed"]}: {e["idea"]}' for e in prior) + '\n\n' if prior else '')
         + f'Write group "{g}": {PART[g]}.\n\nMix mercs and thralls. One JSON line an event and nothing else:\n{{"group":"{g}","seed":"...","who":"merc or thrall, for each of them","idea":"15 to 30 plain words: what happens","star":1,"side":"good","effect":"what it changes, a few words","atmosphere":"one word from the list"}}\n\nAtmosphere words, chosen after the idea:\n'
         + '\n'.join(f'- {k}: {v[1]}' for k, v in MIX.items()))
    E = lines(ask(SYS, q, 'medium')[0]); print(g, len(E), flush=True); return E
if __name__ == '__main__':
    import concurrent.futures as cf
    one = plan('one', [])
    with cf.ThreadPoolExecutor(2) as x: E = one + [e for r in x.map(lambda g: plan(g, one), ('clash', 'two')) for e in r]
    open('table/ideas/personality-2.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E))
    print(len(E), C.Counter((e['group'], e['star']) for e in E), C.Counter(e['side'] for e in E)); print(C.Counter(e['atmosphere'] for e in E).most_common())
    for e in E: print(f'{e["group"]} | {e["seed"]} | {e.get("who")} | {e["star"]}{e["side"][0]} {e["atmosphere"]} | {e["idea"]} | {e["effect"]}')
