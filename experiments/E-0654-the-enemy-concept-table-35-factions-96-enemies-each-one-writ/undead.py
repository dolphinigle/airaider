"""the looks of the dead written again so nobody takes them for the living (the designer: "it looks like a person not a ghost"): python3 -B undead.py -> table/ghosts.json, zombies.json; the looks before -> notes/looks-before-*.json"""
import concurrent.futures as cf, re, faction as F
LIVE = re.compile(r'^(Western|Eastern|Southern|Northern) human$|^(elf|orc|wolfkin|catfolk|dragonkin)$')
WHAT = {'ghosts': 'a ghost: see-through, glowing faintly in its own cold or eerie colour, parts of it trailing off into mist or smoke. Eerie and sad, some beautiful', 'zombies': 'a walking corpse: rot, sunken cheeks, grey, green or mottled flesh, torn skin, bone, stitches, mould or grave dirt, dead eyes. Scary and grim; the build stays strong or shapely, and some keep a ruined beauty'}
def go(i):
    f = f'table/{i}.json'; R = F.J(f'{F.HERE}/{f}'); F.save([{'id': x['id'], 'look': x['look']} for x in R], f'notes/looks-before-{i}.json'); K = [x for x in R if x['sex'] != 'monster' and not LIVE.search(x['people'])]; ids = [x['id'] for x in K]
    s = f'''These are enemies of a medieval-fantasy RPG. Each is {WHAT[i]}. The pictures came back looking like living people, because "look" describes a living person. Write "look" again for each, so that anyone sees at a glance what it is.
Put the one or two signs of death that suit how this one died or was buried first, and vary them from row to row. Skin is never warm, rosy, tanned, healthy or shining, and a face is never just handsome or beautiful: say what death did to it. Keep what tells this one apart (hair, build, race, the eyes' colour, the odd detail). Leave out clothes and weapons. Plain words, 14 to 24 words, no full sentences. Everyone is a grown adult with all limbs. No fresh blood, no guts.'''
    def one():
        r = F.P.lastjson(F.P.ask(s, '\n'.join(F.json.dumps({k: x[k] for k in ('id', 'who', 'people', 'sex', 'look', 'clothes')}, ensure_ascii=False) for x in K) + '\n\nReply with one JSON object per enemy, in this order, each on ONE line: {"id", "look"}.', effort='medium', writes=False)[0], len(ids)); assert [x['id'] for x in r] == ids
        bad = [(x['id'], b) for x, y in zip(r, K) if (b := F.flaws({**y, 'look': x['look']}, i, True))]; assert not bad, bad[:5]; return {x['id']: x['look'] for x in r}
    N = F.P.tries(one, i + ' looks'); F.save([{**x, 'look': N.get(x['id'], x['look'])} for x in R], f); return i, len(N)
if __name__ == '__main__':
    with cf.ThreadPoolExecutor(2) as e: print(list(e.map(go, WHAT)))
