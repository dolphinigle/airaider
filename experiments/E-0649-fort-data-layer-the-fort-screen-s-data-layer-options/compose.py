# E-0649 round 1: four options for the fort's data view (D-1103 point 2214), over the accepted fort-4-one-row. Writes prompts/f1-*.txt and jobs.txt
import os
H = os.path.dirname(os.path.abspath(__file__))
RM = {2: ('green', 'II'), 3: ('blue', 'III')}
R = [ # name, tier, workers of places, main icon and number, extra
 ('Kitchen', 3, 'four faces', 'a loaf "+14"', 'a bowl of stew "+9" and a cheese with a red "0"', 'green'),
 ('Smithy', 3, 'three faces and one empty place', 'an iron ingot "+5"', 'an iron tool "+2" with a tiny amber warning triangle', 'amber'),
 ('Dormitory', 2, 'one face and one empty place', 'a smiling face "+6.9"', 'a bed "12/14"', 'amber'),
 ('Tavern', 3, 'two faces', 'a smiling face "+9.3"', 'a beer mug "−7"', 'green'),
 ('Library', 3, 'one face', 'a purple gem "+64"', 'a book "−3"', 'green'),
 ('Mess Hall', 2, 'two faces', 'a smiling face "+8.1"', 'a loaf "−12"', 'green'),
 ('Infirmary', 2, 'one face', 'a red heart "1/3"', 'a herb "−2"', 'green'),
 ('Scriptorium', 3, 'two faces', 'a book "+6"', 'paper "−8"', 'green'),
 ('Warehouse', 2, None, 'a crate "110%"', None, 'none'),
 ('Prison', 2, None, 'iron bars "8/10"', 'an iron collar "3/4"', 'none'),
 ('Training Pit', 3, 'one face', 'an hourglass "2"', 'an arrow up beside a small face', 'green'),
 ('Cellar', 2, 'two empty places', 'a barrel with a grey "0"', 'a small round blue badge "Zz"', 'grey')]
def rooms(f): return '\n'.join(f'{s}: ' + ' '.join(f(*r) for r in R[i:i+4]) for s, i in (('Top storey, left to right', 0), ('Middle storey', 4), ('Basement', 8)))
def ban(t): return f'a small hanging banner, {RM[t][0]}, with a white "{RM[t][1]}"'
full = lambda n, t, w, m, x, c: f'"{n}" with {ban(t)}; {m}' + (f'; {x}' if x else '') + (f'; {w}.' if w else '; no worker places.')
HEAD = """A screenshot of a finished desktop game, 16:9 landscape, 1672 x 941: the home screen of a fantasy mercenary company management game, a fort seen from the side with its rooms open.

The first attached picture is this very screen in its ordinary view, the pretty one. The player has just pressed the button for the data view, as in Civilization, where one key turns the pretty map into a clear board of facts and back. Only the fort in the middle changes. Everything round it stays exactly as in the first picture, in place, size, words and numbers: the top bar, the icon menus down the left edge, the goods column down the right edge and the row of unit cards along the bottom. The round buttons at the fort's top right are now three: a house, then a small bar chart lit with a warm gold glow, then a trophy. The fort's rooms keep their places: three storeys, four rooms each.

The second attached picture is another finished screen of the same game: take its dark see-through panels with a thin warm gold edge, its bold serif lettering, its small level discs, its toggles and glossy painted icons with a dark outline.

"""
FACE = 'A face is a small square portrait of one of the people on the cards below, in its coloured frame, with the level on a small dark disc; an empty place is a dashed square of the same size.'
J = {
 'a-plates': HEAD + f"""In the data view the painted fort stays, but sinks back: darker, softer and nearly without colour, its small people gone, so the facts stand out on top. On every room lies one data plate of the same size and the same layout, a dark see-through panel filling most of the room: along its top the room's name and its tier banner; in the middle, big, the main icon and its number, readable at a glance; beside it, smaller, the second line; along its bottom the workers' faces and empty places in a row. {FACE} Green numbers rise, red ones fall.
{rooms(full)}
The Smithy's plate has an amber edge, the Cellar's is dimmed grey, all others the thin gold edge. Calm, even, tidy.""",
 'b-plan': HEAD + f"""In the data view the whole painted world, sky, trees and fort, turns into a map maker's plan: warm cream parchment from edge to edge, the fort drawn on it from the side in fine brown ink like an architect's cutaway, walls, roofs, stairs and hills as light ink lines. Every room is a flat clean tile of one size, washed in the watercolour of its kind: leaf green for the ones that make goods (Kitchen, Smithy, Scriptorium, Cellar), warm yellow for the ones that keep people happy (Dormitory, Tavern, Mess Hall, Infirmary), violet for the ones that bring fame (Library), slate grey for the rest (Warehouse, Prison, Training Pit). On each tile: a big painted emblem of the room at the left (a pot, an anvil, a bed, a mug, an open book, a bowl, a heart, a quill, a crate, iron bars, a sand pit, a barrel); at its top the name in dark brown ink and its tier banner; at the right, big and dark, the main number with its icon, the second line smaller under it; along the bottom the workers as round tokens. A token is the round portrait of one of the people on the cards below with the level on a small disc; an empty place is a dashed ring. It looks like a beautiful board game.
{rooms(full)}
The Smithy's tile has an amber ink edge, the Cellar's is faded.""",
 'c-colours': HEAD + f"""In the data view the painted fort stays bright, and every room is filled with one see-through colour that says how well it runs, strong enough to see from across a room: green for running well, amber for short of something, red for stopped, grey for no work in it. On each room stands only its name, small, and one very big number with its icon, white with a dark outline. Just under the top bar, centred over the fort, is a slim row of five round buttons that pick what the colours show: a hammer, lit gold, a smiling face, a gold coin, a purple gem, a broken heart.
The hammer shows how much of a room's work is done, in percent. Top storey, left to right: "Kitchen" red with a cheese crossed by a no-entry sign and "62%"; "Smithy" amber "75%"; "Dormitory" amber "50%"; "Tavern" green "100%". Middle storey: "Library" green "100%"; "Mess Hall" green "100%"; "Infirmary" green "100%"; "Scriptorium" green "96%". Basement: "Warehouse" grey, no number; "Prison" grey, no number; "Training Pit" green "100%"; "Cellar" red "0%".""",
 'd-flow': HEAD + """In the data view the painted fort stays, but sinks back: darker, softer and nearly without colour, its small people gone. Over it glows the flow of goods from room to room, like rivers on a map: smooth curved ribbons of warm light with arrowheads, running along the storeys and down the stairs, thicker where more flows, small goods icons riding on them, and one number on each ribbon. Ribbons cross as little as possible. Each room is a round medallion with its emblem, its name under it and its tier banner; round the medallion's rim a ring that is green when it gets all it needs and amber when it is short.
Ribbons that come in from outside at the left edge of the fort: wheat "22" to the Kitchen; paper "8" to the Scriptorium. From outside at the right edge: ore "9" to the Smithy, amber and thin, short; grapes to the Cellar, a broken grey dotted ribbon with "0". Between rooms: loaves "12" from the Kitchen to the Mess Hall; books "3" from the Scriptorium to the Library; barrels, a broken grey dotted ribbon with "0", from the Cellar to the Tavern; ingots "5" from the Smithy to the Warehouse. The rooms: Kitchen (a pot), Smithy (an anvil), Dormitory (a bed), Tavern (a mug); Library (a book), Mess Hall (a bowl), Infirmary (a heart), Scriptorium (a quill); Warehouse (a crate), Prison (iron bars), Training Pit (a sand pit), Cellar (a barrel).""",
}
L = []
for k, t in J.items():
    open(f'{H}/prompts/f1-{k}.txt', 'w').write(t + """

All lettering is horizontal and easy to read, spelled exactly as given. No headings, no other words. Everyone shown is a grown adult with a mature face. No swords, no crossed tools.

Background: opaque, painted to every edge.
""")
    L.append(f'f1-{k} raw/refs/fort-4-one-row.jpg raw/refs/{"paper-1-quiet-week" if k == "b-plan" else "building-1-farm"}.jpg')
open(f'{H}/jobs.txt', 'w').write('\n'.join(L) + '\n')
