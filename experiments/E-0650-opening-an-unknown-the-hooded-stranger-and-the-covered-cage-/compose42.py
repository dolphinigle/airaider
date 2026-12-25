# Round 42 as pictures (pt 2362): the talking card of a 4 and a 5 star person with every fact, and the end with an info card under each, over the layouts of frames42.cjs. Writes prompts/c42-*.txt, raw/refs/r42/*-big.png and jobs42.txt
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); L = 'raw/refs/r42/'; os.chdir(H); M = json.load(open('mock/met.json')); M = {u['n']: u for u in M['captive'] + M['recruit'] if u.get('pid')}; W = 'one two three four five'.split()
S = {'Ilyra': 3, 'Runa': 3, 'Silvan': 5, 'Odile': 4}; AT = ['strength (a flexed arm)', 'dexterity', 'intelligence', 'charisma', 'constitution']; KO = ['background', 'personality', 'style', 'body', 'mark', 'mood']
num = lambda v: f'{v:.1f}'.replace('.0', '')
tr = lambda u: ', '.join(b for a, b in sorted(u['traits'], key=lambda t: KO.index(t[0])))
HEAD = '''A screenshot of a finished desktop game, 16:9 landscape: {what}, in a fantasy mercenary company management game.

The first attached picture is a working mockup of this very screen. It decides what is on the screen and where: every place, size, person, pose and clothes, every number and every word. Its panels, light effects and lettering are only placeholders; paint them as the finished, polished game.

The second attached picture shows the mockup's facts enlarged: copy every word, number, star and icon from it.

The third attached picture is a finished screen of the same game: take its finish from it, the richness of the painting, the dark panels with a thin warm gold line, the bold serif names, the clear lettering, the glossy painted icons. What is on the screen comes from the mockup alone.'''
END = '''Every person is a grown adult with a mature face and an adult build. The small figures are the game's sprites, chunky little cel-shaded figures with bold dark outlines, exactly as in the mockup, each standing on the floor. All lettering is horizontal, sharp and easy to read; stars are plain gold five-pointed stars. The only words and numbers are those of the mockup. No headings, no buttons{but}, no mouse pointer.

Background: opaque, painted to every edge.'''
def one(n, u, cap, col, burst): return f'''Behind, the entrance hall of the company's stone fort at night, dark and softly out of focus, filled by {burst}.

At the left, large, exactly the framed painting of the mockup: {n}, the same picture, pose, face and clothes, a finely drawn illustration in a broad matte painted border band in {col} with a fine inner line.

At the right, above, the same {n} as a small sprite, exactly as in the mockup, saying a line{", a small iron cuff with a few broken links on one ankle" if cap else ""}; over the head a cream parchment speech bubble with its tail pointing down at the head: "{u['say']}"

Under the sprite a wide dark panel edged in {col.split(' with')[0]}, laid out as in the mockup. On top: a round badge with {"iron cuffs on steel blue" if cap else "crossed swords on gold"}, the name "{u['full']}" in large serif letters, {W[S[n] - 1]} big gold stars, and two small icons for people and gender. Below, the traits as small rounded tags, each with its icon: {tr(u)}. Below, the main skill lit in gold, "{u['sk'][0][0]}" with {W[u['sk'][0][1] - 1]} stars, and beside it the others: {", ".join(f'"{k}" {v}' for k, v in u['sk'][1:])}. Below, five attributes with their icons: {", ".join(num(v) for v in u['at'])}; the {["STR", "DEX", "INT", "CHA", "CON"].index(u['attr']) + 1}{["st", "nd", "rd", "th", "th"][["STR", "DEX", "INT", "CHA", "CON"].index(u['attr'])]} one is lit in gold. At the bottom the attack: "{u['atk']['name']}", "{u['atk']['hit']}", {", ".join(f'"{m}"' for m in u['atk']['mods'])}.'''
def card(n): u = M[n]; return f'''"{u['full']}", {W[S[n] - 1]} stars; tags {tr(u)}; main skill lit in gold "{u['sk'][0][0]}" with {W[u['sk'][0][1] - 1]} stars; the other skills as icons with {", ".join(str(v) for k, v in u['sk'][1:])}; attributes {", ".join(num(v) for v in u['at'])}; line "{u['say']}"'''
P = {'four': ('odile-talk', (700, 480, 1580, 880), 'the great moment when a four-star captive is uncovered', one('Odile', M['Odile'], 1, 'deep purple', 'a great burst of violet light with clean rays from behind the painting; violet sparks and a few broken cage splinters whirl at the edges'), ''),
 'five': ('silvan-talk', (700, 480, 1580, 880), 'the greatest moment, when a five-star recruit is uncovered', one('Silvan', M['Silvan'], 0, 'amber gold with gold leaf flourishes at the corners', 'a huge burst of golden light with clean rays from behind the painting; gold leaf flakes rain down through the whole hall'), ''),
 'end': ('end-full', (0, 500, 1600, 900), 'the end, all five new arrivals uncovered, each with the facts', '''The place: the entrance hall of the company's stone fort at night, as in the mockup, dim and calm. Four people and a relic in one row, each a small sprite standing on the floor exactly as in the mockup, a thin outline of light in their star colour round them and a soft pool of it under them: three stars blue, four purple, five gold. The captives Runa and Odile wear a small iron cuff with a few broken links on one ankle. Over each person's head a cream parchment speech bubble with its tail pointing down at the head.

The hangings on the walls are plain dark blue cloth without any sign. Under each a dark info card. Its whole edge is one clear line in their star colour, never gold unless they have five stars: Ilyra blue, the axe purple, Runa blue, Silvan gold, Odile purple. It is laid out as in the mockup: the name in serif letters; a round badge (crossed swords on gold for the recruits Ilyra and Silvan, iron cuffs on steel blue for the captives Runa and Odile), the gold stars, two small icons for people and gender; the traits as small rounded tags with icons; the main skill lit in gold; the other skills; the five attributes, the one of the main skill lit in gold. From the left: ''' + card('Ilyra') + '. The relic, no bubble, a short card: "Captain\'s Axe", four stars, "Melee" +2, "Strong" +1½. ' + card('Runa') + '. ' + card('Silvan') + '. ' + card('Odile') + '.', ' but the round back arrow at the top left')}
J = []
for k, (lay, box, what, body, but) in P.items():
    im = Image.open(f'{L}{lay}.png').convert('RGB').crop(box); im.resize((im.width * 2, im.height * 2), Image.LANCZOS).save(f'{L}{k}-big.png')
    open(f'prompts/c42-{k}.txt', 'w').write('\n\n'.join([HEAD.format(what=what), body, END.format(but=but)]) + '\n'); J.append(f'c42-{k} {L}{lay}.png {L}{k}-big.png raw/pics/c40-{"captive" if k == "four" else "recruit-c"}.png')
open('jobs42.txt', 'w').write('\n'.join(J) + '\n')
