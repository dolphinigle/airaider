"""The rituals of same-sex couples: samples with pictures (D-1103 points 4257 to 4290). table/art/ritual/samples.json (story, scene, cast) -> prompts raw/ritual/prompts/ID.txt and the gate.
python3 ritual_art.py prompts ; python3 ritual_art.py words      drawn by ritual_draw.sh ID..
The painter gets the scene, not the story: the story's words are for the player, the scene says what is seen and what covers them."""
import json, os, re, sys
import art_lean as A
O = A.D + 'ritual/'; P = 'raw/ritual/prompts/'; R = json.load(open(O + 'samples.json'))
def look(p):  # southerners and westerners by unit-art.md (4295)
    if p[1] == 'southerner': return f"{'an olive-skinned' if 'editerranean' in p[4] else 'a brown-skinned'} southern {p[2]}" + (f', {p[4]}' if p[4] else '')
    if p[1] == 'westerner': return f'a fair-skinned European {p[2]}' + (f', {p[4]}' if p[4] else '')
    return A.beast(p[1], p[2], p[4]) if p[1] in A.ANIMAL else A.AP.SEEN[p[1]].format(g=p[2]) + (f', {p[4]}' if p[4] else '')
# sexy and artistic (the designer, 1 January): the shared style's setting and light lines, which bring banners, maps and helmets, give way to an intimate place, for these pictures only
STYLE = re.sub(r'Setting:.*\nLighting:.*', 'Setting: An intimate, uncluttered place, rich dark colours, soft out of focus behind the couple.\nLighting: Sensual low light: a warm glow sliding over skin and muscle, a bright rim along the bodies, deep velvety shadows, a little haze in the air.', A.AP.STYLE); assert 'Sensual low light' in STYLE
TONE = 'They are a married couple, two grown adults in their thirties, very attractive and deeply in love: a hot, sensual and artistic picture, composed like a fine art painting of two lovers: long flowing lines through both bodies, still safe for work. Nothing explicit: what must be covered is covered, as the scene says.'
WARM = 'Two married, grown adults, very attractive and deeply in love with each other and with their child. Looking at them warms the heart: it shows in their faces, in how near they are and how they turn to each other and to the baby. The baby is a small wrapped-up bundle: blanket and hood hide it wholly, no face, ear, hand or hair of it is seen. They are fully dressed, in clothes that flatter them.'  # births and birthdays (4279)
def prompt(r):
    if r.get('kind'):
        who = '; '.join(f"{p[0]}: {look(p)}, {A.body(p)}" for p in r['people'])
        return '\n\n'.join([A.AP.FRAME, f"The event: \"{r['title']}\". The scene: {r['scene']} Every person has exactly two arms and two legs. Only the one who holds the child has both hands on it; whoever stands beside touches it with one hand at most, and that arm is seen whole, from the shoulder to the hand.", 'Any flag, banner or shield in the picture is plain coloured cloth or metal, without any symbol on it.', f"The people: {who}. {WARM if not r.get('child') else WARM.split(' The baby is a small')[0] + ' The child: ' + r['child'] + '; it is a small child, sweet and well looked after, and its face is clearly seen. The parents are fully dressed, in clothes that flatter them.'} {r.get('others') or 'Nobody else is in the picture.'} {A.AP.look(r)}", A.AP.STYLE]) + '\n'
    who = '; '.join(f"{p[0]}: {look(p)}, {A.body(p)}" for p in r['people'])
    return '\n\n'.join([A.AP.FRAME.replace('the main action in the middle third', 'the two bodies fill the picture, both seen whole from head to feet'), 'The scene: ' + r['scene'], f"The people: {who}. {TONE} {r.get('others') or 'Nobody else is in the picture.'} {A.AP.look(r)}", STYLE]) + '\n'
if __name__ == '__main__':
    if sys.argv[1] == 'words':
        for r in R: print(r['id'], len(r['text'].split()), 'story', len(r['scene'].split()), 'scene', r['title'])
    else:
        os.makedirs(P, exist_ok=True); [open(f"{P}{r['id']}.txt", 'w').write(prompt(r)) for r in R]
        json.dump([dict(id=r['id'], concept=f"{r['title']}: {r['text']}", artConcept=f"{r['scene']} {'; '.join(', '.join(filter(None, p)) for p in r['people'])}; {r['hour']}; {r['view']}") for r in R], open(O + 'gate.json', 'w'), ensure_ascii=False, indent=1)
        json.dump(dict(table='gate.json', reader="Claude. The designer saw all stories and twelve pictures, not this table of scenes: asked 'Are these four good, apart from redrawing the birth? If so, I'll write the scenes for the other 258 pictures and draw them', they answered with the words below (point 4303)", approved=dict(point=4303, words='the rest looks fine')), open(O + 'art-table.json', 'w')); print(len(R), 'prompts')
