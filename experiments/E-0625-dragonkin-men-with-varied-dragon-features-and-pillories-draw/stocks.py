"""E-0625: every thrall in a pillory, said so it draws right (tested on five pictures, read by Haiku). One Opus low call; the wording of the board is fixed, the pose and the kit are fitted to it.  python3 stocks.py -> stocks.json {TABLE/ID: old and new}, written into the batches"""
import glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, glob.glob(H + '/../E-0621-*')[0]); sys.argv = ['x']; import cross as c
sys.argv = ['x', 'orc-man', 'merc']; sys.path.insert(0, c.W); import write as w; P = w.P
def board(he, his, m): return f'a heavy {m} plank that {he} carries on {his} shoulders: one flat, level board with {his} neck through a round hole in its middle, like a very wide collar, {his} left wrist through a round hole at its left end and {his} right wrist through a round hole at its right end, so both fists show beside {his} face'
def cuff(he, his, m): return f'both {his} forearms pushed through two round holes, side by side, in one short thick {m} plank that sits across {his} wrists like a pair of heavy handcuffs, {his} open hands sticking out beyond it, holding nothing'
J = {}
for g in ('man', 'woman'):
    for r in c.RACES:
        t = f'{r}-{g}'; R = c.rows(t); L = c.lines(t, 'thrall')
        for i, x in R.items():
            a = x.get('restraint') or ''
            if x['kind'] == 'thrall' and re.search(r'\bstocks?\b|pillory', a) and not re.search('cream stock', L[i]['res']):
                neck = bool(re.search(r'neck-and-wrist|neck and|round (?:his|her) neck and|throat and', a)) and i != 'thrall-athletics-3' or bool(re.search('neck and both|throat and both', L[i]['res'])); J[f'{t}/{i}'] = dict(neck=neck, x=x, l=L[i], g=g)
s = '''Some captives in a game's pictures wear a wooden pillory board. A painter keeps getting it wrong when the hands also hold things. Fix the lines of each.
There are two boards, and the words for the board itself are already written:
- NECK: a plank carried on the shoulders, closed round the neck, both wrists locked in it beside the face. Both fists are empty.
- WRIST: a short plank with both forearms through it in front, like handcuffs. Both open hands are empty.
For each give:
- "rest": the other restraints from "res", without the board, as they stand, under 16 words, or "".
- "kit": the same thing as in "kit", under 14 words, but never in the hands: hanging at the belt, on a cord, across the back, lying close by, floating, standing beside. A weapon stands or lies beside.
- "pose": the same moment, humour, look and direction of the eyes as in "pose", 12 to 24 words, changed only as far as the board needs. The board is worn the whole time and he or she can only do what it allows: walk, charge, ram, turn, kick, kneel, sit, lean, shout, rest the board on something. No holding, lifting, throwing, writing, catching. Name it "the plank".
- "faces": the four portraits as they stand.
Everyone is a grown adult. One JSON object per person, in this order, each on ONE line: {"id", "rest", "kit", "pose", "faces"}.'''
m = '\n'.join(json.dumps(dict(id=i, board='NECK' if v['neck'] else 'WRIST', who=('he' if v['g'] == 'man' else 'she') + ', ' + v['x']['name'], res=v['l']['res'], kit=v['l']['kit'], pose=v['l']['pose'], place=v['l']['place'], faces=v['l']['faces']), ensure_ascii=False) for i, v in J.items())
def go():
    r = P.lastjson(P.ask(s, m, effort='low', writes=False)[0], len(J)); assert [x['id'] for x in r] == list(J)
    for x in r: assert len(x['pose'].split()) <= 28 and not re.search(r'\b(holding|holds|grips|gripping|clutch\w*|in (?:his|her|one|both) (?:\w+ )?(?:hand|fist)s?)\b', x['pose'] + x['kit']), x
    return r
if __name__ == '__main__':
    r = P.tries(go, f'stocks {len(J)}'); out = {}
    for x in r:
        t, i = x['id'].split('/'); v = J[x['id']]; he, his = ('he', 'his') if v['g'] == 'man' else ('she', 'her'); m_ = 'iron' if re.search('iron (?:neck-and-)?wrist stock|dark iron neck-and-wrist', v['x']['restraint']) and 'wood' not in v['x']['restraint'].split('stock')[0] else 'wooden'
        res = (board if v['neck'] else cuff)(he, his, m_) + (('; ' + x['rest'].strip().rstrip('.')) if x['rest'] else ''); out[x['id']] = dict(old={f: v['l'][f] for f in ('res', 'kit', 'pose')}, new=dict(res=res, kit=x['kit'], pose=x['pose']))
        for f in glob.glob(c.where(t, 'thrall') + '/batches/*.json'):
            B = json.load(open(f)); hit = [b for b in B if b['id'] == i]
            if hit: hit[0].update(out[x['id']]['new']); json.dump(B, open(f, 'w'), indent=1, ensure_ascii=False)
        print('NECK ' if v['neck'] else 'WRIST', m_, x['id'], '|', x['kit'], '|', x['pose'], '|', x['rest'])
    json.dump(out, open(H + '/stocks.json', 'w'), indent=1, ensure_ascii=False)
