"""The homes of the retired: homes.txt -> prompts/<home>.txt, raw/plan/person.png (the one picture the artist gets), table.json (the art gate).  python3 make.py
The words are the fort rooms' own (E-0691 one_room.py), the style line taken from there; what differs: one person in the middle, everything named close round them, the sky painted."""
import glob, json, os, re, sys; H = os.path.dirname(os.path.abspath(__file__)); X = lambda n: glob.glob(f'{H}/../E-{n}-*')[0]; sys.path[:0] = [X('0691'), X('0648')]
import one_room as O, cast as C; from PIL import Image
STYLE = O.T.STYLES['sprite'][2]; W, HH = 1774, 887; TALL, FEET = 74, 96   # a person of 190 cm, % of the picture's height; where the feet stand
OLD = {}
for l in open(X('0778')+'/homes.txt'):
    if l[0] not in '#=\n': a, b, _ = l.split(' | '); OLD[a] = b
slug = lambda n: re.sub('[^a-z]+', '-', n.lower().replace('’', '')).strip('-'); up = lambda s: s[0].upper()+s[1:]
def rows(): return [dict(zip(('home', 'at', 'space', 'big', 'walls', 'mood', 'things'), (c.strip() for c in l.split(' | ')))) for l in open(H+'/homes.txt') if l[0] not in '#\n']
def text(r):
    inn = r['at'] == 'in'; cave = 'rock' in r['walls']; room = 'cave' if cave else 'room'
    a, b = r['big'].split(' ; '); *t, z = r['things'].split(', '); plain = re.search('flag|banner', r['space']+r['big']+r['things'])
    return f"""Background art for a medieval fantasy game: {r['home']}, the new home of a retired mercenary, {'nobody near' if 'crowd' in r['space'] else 'with nobody in it'}. Landscape, 1774 × 887 pixels (2:1), filled edge to edge. A close view of one small spot, seen straight on from only a few steps away{', as if the front wall were taken away' if inn and not cave else ''}: a place for one person, not a wide view.

{up(r['space'])}.

The focal point: {a}. The eye goes to it first: its colors are strong and it is clear even in a tiny picture. Everything else is quieter.

{b}. {'The '+room if inn else 'It'} is full of things that belong there; {', '.join(t)} and {z} are only a few of them. {f"The walls: {r['walls']}. " if inn else ''}The mood: {r['mood']}.

{('It lies inside a cave: rock all round, no built walls. The cave' if cave else 'It is indoors. The room')+' runs on past both edges.' if inn else 'It is outdoors, all of it painted, the land and the sky too. The ground runs on past both edges.'} {'Dark in tone: black, slate and cold blue all over, only the small lights glowing; every thing can still be made out.' if 'grim' in r['mood'] else 'Clearly lit.'}

The attached picture is only a measure. Its pale figure shows how big a person is and where one will stand: in the exact middle, filling three quarters of the picture's height. Everything is drawn at that size: a table reaches the figure's hip, a door is a little taller than the figure. The two things named above stand right beside and behind the figure, within arm's reach, so large that the edges of the picture cut them off. The small things stand close round its feet. Keep only the figure's own place free: bare {'floor' if inn else 'ground'} under it, and a calm, plain part of the {room if inn else 'view'} behind its head. Leave out the figure.

Style: {STYLE}

No text, letters or numbers{', no coats of arms: flags and banners are plain cloth' if plain else ', no banners, flags or coats of arms'}.
"""
def plan():
    im = Image.new('RGB', (W, HH), (185, 185, 185)); q, _ = C.sprite(*C.unit(O.PLAIN[0])); q = q.crop(q.getchannel('A').point(lambda v: 255*(v > 60)).getbbox()); k = HH*TALL/100/q.height; g, p = O.ghost(q.resize((round(q.width*k), round(q.height*k)), Image.LANCZOS)); im.paste(g, (round(W/2-g.width/2), round(HH*FEET/100-g.height+p)), g); im.save(H+'/raw/plan/person.png')
if __name__ == '__main__':
    R = rows(); assert [r['home'] for r in R] == list(OLD), 'not the 43 homes in their order'; plan(); n = []
    for r in R:
        assert re.search(r'\bleft\b', r['big']) and re.search(r'\bright\b', r['big']) and len(r['things'].split(', ')) == 4 and len(r['big'].split(' ; ')) == 2 and (r['at'] == 'in') == (r['walls'] != '-'), r['home']
        x = text(r); open(f"{H}/prompts/{slug(r['home'])}.txt", 'w').write(x); n.append(len(x.split()))
    json.dump([dict(id=slug(r['home']), concept=OLD[r['home']], artConcept=f"{r['space']}. {r['big'].replace(' ; ', '. ')}. {'' if r['walls'] == '-' else 'Walls: '+r['walls']+'. '}{up(r['things'])}. {up(r['mood'])}.") for r in R], open(H+'/table.json', 'w'), indent=1, ensure_ascii=False); print(len(R), 'homes,', min(n), 'to', max(n), 'words')
