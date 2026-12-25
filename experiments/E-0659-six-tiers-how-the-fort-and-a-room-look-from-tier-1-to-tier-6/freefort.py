"""The whole fort at tiers 5 and 6, from words alone (no picture attached): the people and style paragraphs of the accepted fort brief (E-0605 X4), everything else new and short."""
import pathlib, re
H = pathlib.Path(__file__).resolve().parent; X = (next(H.parent.glob('E-0605-*'))/'prompts/final/X4.txt').read_text()
people = X[X.index('Every room but the Gate holds'):X.index('Behind the fort the land')].replace('The Infirmary\'s healer wears a plain white apron. ', '').strip().replace('Captives stand behind the bars in the prisons, each in a plain knee-length linen shift.', 'The captives behind the bars in the prison are all men, each in a plain knee-length linen shift. There is no infirmary and no healer in this picture.'); style = X[X.index('Style: Richly detailed'):].strip()
T = """The whole home base of a mercenary company that keeps some thralls, game scene art from a finished 2D side-view fantasy management game, the scene only, no interface. The view is zoomed all the way out: the whole fort stands in the frame with its land open on both sides. 16:9 landscape, 1920 × 1080.

{who} Invent its outline, its towers and its roofs yourself; it should look like nothing the company ever lived in before.

What the game needs: the fort is cut open and seen straight from the side, so that every room shows, each wide and low, about twice as wide as tall, lit, and its job plain at a glance (a forge, a library, a feast hall, a garden, a treasury, a throne room, an arena, a kitchen, dormitories and more). About five rooms side by side and up to five storeys, with an open walkway and a low rail along the foot of every storey and a few stairs between them. The Gate is an open arch on the ground floor, a road winding away over the land behind it. Below the ground line the earth is cut away, and two storeys of finished basement rooms are dug into it, a prison and a mine among them. The company's banner, blue with a silver stag, hangs on two of the bays.

{people}

{land}

{style}
"""
W = {5: ("The fort is at the fifth of its six stages: a king's palace, everything in it the best there is. White marble and gold, tall columns, domes, royal blue.", 'It is a bright day in early summer: white clouds, blossom, green hills, far blue mountains.'),
     6: ('The fort is at its sixth and last stage: a wonder out of legend, enchanted, its magic plain to see. Deep emerald-green marble, silver and glowing crystal, pale-blue light running through its walls; parts of it may float in the air.', 'It is a luminous early morning in spring: the sky wide in rose, gold and turquoise, the land bright green and full of blossom.')}
for n, (w, l) in W.items(): (H/f'prompts/free/fort-T{n}b.txt').write_text(T.format(who=w, people=people, land=l, style=style.replace("Light and colours match the scene's mood, weather and hour.", 'The whole picture is brightly and clearly lit, its colours strong and clean.')))
