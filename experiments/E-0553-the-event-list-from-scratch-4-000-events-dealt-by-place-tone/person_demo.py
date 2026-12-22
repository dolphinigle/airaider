# Ten personality events in full from the idea table (the designer: "demo like 5 single unit event, 5 two unit event. vary merc/thralls") -> table/person/person.jsonl
import json, os, concurrent.futures as cf
os.environ.update(TABLE_RUN='person', TABLE_PLAN='slice', TABLE_FREE='1', TABLE_CALLS='4')
import table; from llm import lines; from mix import MIX
I = [  # star, who, seed, the idea, the variation that tells it
 (1, 'A merc', 'Gregarious', 'goes into town for nails and comes back at midnight with no nails, eleven new friends and a drinking song the whole fort is still singing at dawn', 3),
 (1, 'A thrall', 'Lazy', 'sent to scrub the great cauldron, climbs inside to reach the bottom, finds it still warm and sleeps there until supper', 1),
 (1, 'A merc', 'Lustful', 'the visiting swordmaster offers a lesson; by the third bout they are both out of breath, standing much too close, and nobody is keeping score', 1),
 (3, 'A merc', 'Brave', 'on the quest the bridge is about to be lost; {A} walks out alone and holds the narrow span until the whole squad is across', 4),
 (2, 'A thrall', 'Diligent', "rebuilds the fort's ruined old forge stone by stone after each day's work; tonight the smith lights it and hands {A} the first hammer", 4),
 (1, 'A merc, B thrall', 'Cruel', 'the thrall drops one plate; {A} makes {B} stand out in the snow holding the pieces until the evening bell', 4),
 (1, 'A merc, B merc', 'Honest (A) and Deceitful (B)', '{B} has almost sold a merchant a lame horse as a champion racer, then turns to {A} and asks if the horse is sound', 3),
 (1, 'A merc, B merc', 'Kind (A) and Wrathful (B)', '{B} comes back from the quest raging and nobody dares go near; {A} starts washing the blood off {B}\'s hands, and {B} begins to cry', 2),
 (1, 'A thrall, B thrall', 'Diligent (A) and Humble (B)', 'the two work all night clearing snow off the hall roof, and see the northern lights open above them', 3),
 (2, 'A merc, B thrall', 'Kind (A) and Stubborn (B)', '{B}, newly taken, has refused all food for four days; {A} stops ordering, sits down and asks what {B}\'s mother used to cook', 1)]
def one(part):
    q = ('Category: personalities.\n\nThe ideas are already chosen; write each one up as a full event. The variation named tells the idea itself; the other three are other incidents from the same people, cause and effect. The feel we want is a classic fantasy RPG. '
         'Use only effects the reward list has, and pick the one the idea would really bring. If a row does not follow plainly from the story, choose another.\n\n'
         + '\n'.join(f'{n}. {I[n-1][0]}★ | {I[n-1][1]} | {I[n-1][2]} | {I[n-1][3]} | the idea is variation {I[n-1][4]}' for n in part)
         + '\n\nAtmosphere words, chosen once the event is written: ' + ', '.join(MIX) + '.\n\nOne JSON line an event, `slot` the number above, and nothing else.')
    return lines(table.gated(table.brief(), q, effort='medium')[0])
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(4) as x: E = sorted((e for r in x.map(one, [(1, 2, 3), (4, 5, 6), (7, 8), (9, 10)]) for e in r), key=lambda e: e['slot'])
    for e in E: e['id'] = f'person-{e["slot"]}'; e['cat'] = 'person'; e['show'] = I[e['slot'] - 1][4]
    open('table/person/person.jsonl', 'w').write(''.join(json.dumps(e, ensure_ascii=False) + '\n' for e in E)); K = table.known()
    for e in E:
        print(f'\n## {e["slot"]} {e["star"]} {e["side"]} {e.get("atmosphere")} show v{e["show"]} | {e["needs"]} | {[x["what"] for x in e["effects"]]} {table.faults(e, K) or ""}')
        for n, v in enumerate(e['variations'], 1): print('  *' if n == e['show'] else '  -', v['title'] + ':', v['text'])
