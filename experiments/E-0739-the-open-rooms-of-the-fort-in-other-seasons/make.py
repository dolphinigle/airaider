# python3 make.py -> prompts/<room>-<season>.txt from rows.txt. The usual picture (E-0691 raw/final) is attached and painted again in its season.
import json, pathlib
H = pathlib.Path(__file__).resolve().parent; (H/'prompts').mkdir(exist_ok=True)
ROWS = [[x.strip() for x in l.split('|')] for l in (H/'rows.txt').read_text().splitlines() if l and l[0] != '#']
OPEN = 'The flat magenta, #FF00FF, stands for the outdoors and is cut out later: it stays one flat, even magenta, and where leaves are gone it shows between the branches. No snowflakes or leaves are in the air.'
PORT = 'The sky stays a clear daytime sky, with nothing falling from it.'
PEOPLE = 'tournament-grounds-t1 tournament-grounds-t4 colosseum-t4 salon-t4 tavern-t3'.split()   # painted with guests in them
SHUT = 'market-'   # the closed Market (point 4798): its usual picture with most lamps out
def prompt(room, season, change):
  if room.startswith(SHUT): return f'''Edit the attached picture, a market hall in a 2D side-view fantasy game. Paint the very same place when the market is closed for the season.

What is different: {change}

What stays: the walls, pillars, floor, stalls and furniture keep their place, size and shape, the front of the floor stays empty, and the picture has the same framing and the same size, 1774 × 887 pixels, filled edge to edge. The light is a cool, quiet blue with a warm round of light at each lamp that burns; the whole room is still easy to see. It is an indoor hall, clean and dry: bare floor, bare counters, no snow or ice. {'The flat magenta, #FF00FF, stands for the outdoors and is cut out later: it stays one flat, even magenta.' if room == 'market-t4' else ''} Nobody is in it.

Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights. No text, letters or numbers.
'''
  return f'''Edit the attached picture, a place in a 2D side-view fantasy game. Paint the very same place in {season}.

What {season} changes: {change}

What stays: every other thing keeps its place, size, shape and colors, the light stays as bright and as warm as it is, and the picture has the same framing and the same size, 1774 × 887 pixels, filled edge to edge. {PORT if room.startswith('port') else OPEN} {'The people in it keep their places, faces and poses, all of them grown adults.' if room in PEOPLE else 'Nobody is in it.'}

Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights. No text, letters or numbers.
'''
if __name__ == '__main__':
    for r in ROWS: (H/f'prompts/{r[0]}-{r[1]}.txt').write_text(prompt(*r))
    (H/'table.json').write_text(json.dumps([dict(id=f'{r}-{s}', concept=f'{r}, as accepted, in {s}', artConcept=c) for r, s, c in ROWS], indent=1)); print(len(ROWS), 'prompts')
