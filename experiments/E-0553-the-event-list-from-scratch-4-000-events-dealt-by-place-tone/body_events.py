"""The events of the body types after the women's new list (D-1103 points 3574, 3575, 3587; docs/design/body-types.md): Athletic is gone. Run by finalize.py; safe to run twice.
e0020 is Toned (all four women now), e4163 Muscular, a woman's; e0913 was written for a round, heavy woman and is Plump; e3118 stays Thick, by hips and thighs.
python3 body_events.py plans   the same in the image concepts: the two men of e0020 become women, the lead of every body event has the body it asks for"""
import glob, json, os, sys
F = 'table/final/four.jsonl'; WOMAN = '{A} a woman'
NEW = {
 'e0020': dict(thing='Toned', needs='{A} is a merc with a toned body', body='toned', general='A toned merc is fit and quick on her feet, and we get wine.', cards={
  1: 'A wine cart rolled off down the hill without its driver. {A} is toned and quick, so she ran it down, jumped on and pulled the brake. The driver thanked us with two casks of wine.',
  2: 'A village held its yearly race up the hill and back. {A}, toned from running every morning, was down again before the others had reached the top. She won a cask of wine.',
  3: "A winemaker's wife had a dangerous fever, and no horse can take the steep path to the healer. {A}, light and toned, ran it both ways. The wife recovered, and her husband sent us wine.",
  4: 'A winemaker was locked out of his own cellar, and the only open window was high in the wall. {A}, slim and toned, climbed up and let him in. He thanked her with good wine.'}),
 'e4163': dict(thing='Muscular', needs='{A} is a woman and a muscular merc', body='muscular', general='One merc is far stronger than the others, they try to keep up, and it wears them out.', cards={
  1: '{A} is all muscle. She carried two sacks of flour home from town before breakfast, and said that it was easy. The next morning half the company tried it too. They came home limping, and can hardly work now.',
  2: "Our captain admired {A}'s muscles, and ordered her morning exercises for the whole company. She finished them with a smile. Everybody else is so sore that little work gets done.",
  3: '{A} showed the others a short way home, straight up a cliff. With her muscular arms it was easy, but they clung to it until dark. Their arms are too sore for much work.',
  4: 'One after another, our mercs tried to beat {A} at wrestling in the yard. She is all muscle, and threw every one of them. This week they groan more than they work.'}),
 'e0913': dict(thing='Plump', needs='{A} is a merc with a plump body', body='plump', general='A merc with a plump body gets some attention for it, and she enjoys it.', cards={
  1: 'A baker wanted a new shop sign that would make people hungry. He asked to have {A} painted on it, because she is so plump and pretty. She walks past the bakery every day now, smiling.',
  2: 'A thief ran down a narrow lane and tried to push past {A}. She is so plump that he bounced off her and landed in the mud. The whole street cheered, and {A} was in a wonderful mood.',
  3: 'Our mercs put {A} last on the rope in a tug of war against the village. She is plump and heavy, and nobody could move her. They cheered her all evening, and she loved it.',
  4: "No dress in the shop would close around {A}'s plump body, so the dressmaker sewed her one that did. The mercs stopped talking when she crossed the yard in it. She crossed it twice more, smiling."}),
 'e3118': dict(thing='Thick', needs='{A} is a merc with a thick body', body='thick', cards={3: 'A bride ran off and left all her new dresses with the dressmaker. They were cut for wide hips and full thighs, and only thick {A} could fill them. She got them all for a few coins.'})}
KEY = {'man': {'muscular': 'bara', 'beefy': 'musclegut', 'burly': 'bear'}, 'woman': {}}  # the trigger's word -> the body's key
def put_in():
    L = [json.loads(l) for l in open(F)]; n = 0
    for e in L:
        x = NEW.get(e['id'])
        if not x: continue
        assert e['row'] == 'Build', e['id']; e.update(thing=x['thing'], needs=x['needs'], when=[{'t': 'body', 'u': 'A', 'is': x['body']}]); e['general'] = x.get('general', e['general'])
        for c in e['cards']: c['who'] = WOMAN; c['text'] = x['cards'].get(c['v'], c['text']); n += 1
    open(F, 'w').writelines(json.dumps(e, ensure_ascii=False) + '\n' for e in L); print(len(NEW), 'body events,', n, 'stories')
def lead(shares):  # {story: the body its lead must have}
    return {f"{e['id']}-{c['v']}": KEY['man' if c['who'].startswith('{A} a man') else 'woman'].get(w['is'], w['is']) for e in map(json.loads, open(F)) for w in e.get('when') or [] if w['t'] == 'body' and w.get('u') == 'A' and w['is'] in shares for c in e['cards']}
if __name__ == '__main__':
    if sys.argv[1:] != ['plans']: put_in(); sys.exit()
    WHO = {'e0020-1': ('Brisa', ['Brisa, the merc', 'dragonkin', 'woman', 'toned', 'short black hair, dark dragon horns and a thick black dragon tail covered in scales, with bony plates along the top']), 'e0020-3': ('Zola', ['Zola, the merc', 'catfolk', 'woman', 'toned', 'black panther, long braided black hair'])}
    D = json.load(open('table/art/drawn.json')); T = {f"{e['id']}-{c['v']}": c for e in map(json.loads, open(F)) for c in e['cards'] if e['id'] in NEW}
    for f in sorted(glob.glob('table/art/run/*.jsonl') + glob.glob('table/art/rest/*.jsonl')):
        L = [json.loads(l) for l in open(f)]; H = [r for r in L if r['id'] in T]
        if not H: continue
        for r in H:
            if r['id'] in WHO and r['id'] not in D: r['names']['A'], p = WHO[r['id']]; r['people'] = [p, *r['people'][1:]]
        open(f, 'w').writelines(json.dumps(r, ensure_ascii=False) + '\n' for r in L); i = f.replace('.jsonl', '-in.json'); I = json.load(open(i))
        for r in I:
            if r['id'] in T: r.update(who=T[r['id']]['who'], title=T[r['id']]['title'], text=T[r['id']]['text'], why=f"Build. {NEW[r['id'][:5]]['thing']}. {NEW[r['id'][:5]]['needs']}")
        json.dump(I, open(i, 'w'), ensure_ascii=False, indent=1); print(f, [r['id'] for r in H])
