"""the looks of the dead written again so nobody takes them for the living (the designer: "it looks like a person not a ghost"): python3 -B undead.py ghosts zombies -> table/ghosts.json, zombies.json; the looks before -> notes/looks-before-*.json"""
import concurrent.futures as cf, re, sys, faction as F
LIVE = re.compile(r'^(Western|Eastern|Southern|Northern) human$|^(elf|orc|wolfkin|catfolk|dragonkin)$')
WHAT = {'ghosts': 'a ghost: see-through, glowing faintly in its own cold or eerie colour, parts of it trailing off into mist or smoke. Eerie and sad, some beautiful', 'zombies': 'a rotting undead monster that was once a person, and never someone who could pass for sick or painted. Scary and grim'}
FACE = {'ghosts': '', 'zombies': ''' Every one has the face of a corpse, and the row says which: a skull-like face with no nose and lips rotted off long bare teeth, or half the face bare skull, or a jaw hanging by its sinews, or a head swollen shut with rot, or skin shrunk black over the skull; burning or milky eyes sunk deep in the sockets. And every one has bone, growths or decay that change the body's outline: bare ribs, a shoulder of bare bone, a hump of fungus, knobbed joints, clawed hands of bone, rot-sacs. Flesh is a strong dead colour (moss green, bile yellow, slate, bog black, corpse blue). No word of beauty, bust, muscles or a living face.
Also write "expression" again: what a corpse's face does (jaw hanging, teeth bared, head lolling), at most 5 words.'''}
KEYS = {'ghosts': ('id', 'look'), 'zombies': ('id', 'look', 'expression')}
def go(i):
    f = f'table/{i}.json'; R = F.J(f'{F.HERE}/{f}'); K = [x for x in R if x['sex'] != 'monster' and not LIVE.search(x['people'])]; ids = [x['id'] for x in K]
    s = f'''These are enemies of a medieval-fantasy RPG. Each is {WHAT[i]}. The pictures came back looking like living people, because "look" describes a living person. Write "look" again for each, so that anyone sees at a glance what it is.
Put the one or two signs of death that suit how this one died or was buried first, and vary them from row to row.{FACE[i]} Skin is never warm, rosy, tanned, healthy or shining, and a face is never just handsome or beautiful: say what death did to it. Keep what tells this one apart (hair, build, race, the eyes' colour, the odd detail). Leave out clothes and weapons. Plain words, 14 to 24 words, no full sentences. Everyone is a grown adult with all limbs. No fresh blood, no guts.'''
    def one():
        r = F.P.lastjson(F.P.ask(s, '\n'.join(F.json.dumps({k: x[k] for k in ('id', 'who', 'people', 'sex', 'look', 'expression', 'clothes')}, ensure_ascii=False) for x in K) + '\n\nReply with one JSON object per enemy, in this order, each on ONE line: ' + str(KEYS[i]), effort='medium', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        bad = [(x['id'], b) for x, y in zip(r, K) if (b := F.flaws({**y, **x}, i, True))]; assert not bad, bad[:5]; return {x['id']: {k: x[k] for k in KEYS[i]} for x in r}
    N = F.P.tries(one, i + ' looks'); F.save([{**x, **N.get(x['id'], {})} for x in R], f); return i, len(N)
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as e: print(list(e.map(go, sys.argv[1:])))
