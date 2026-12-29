# python3 make.py -> prompts/<room>-<season>.txt from rows.txt. The usual picture (E-0691 raw/final) is attached and painted again in its season.
import pathlib
H = pathlib.Path(__file__).resolve().parent; (H/'prompts').mkdir(exist_ok=True)
ROWS = [[x.strip() for x in l.split('|')] for l in (H/'rows.txt').read_text().splitlines() if l and l[0] != '#']
OPEN = 'The flat magenta, #FF00FF, stands for the outdoors and is cut out later: it stays one flat, even magenta, and where leaves are gone it shows between the branches. No snowflakes or leaves are in the air.'
PORT = 'The sky stays a clear daytime sky, with nothing falling from it.'
def prompt(room, season, change): return f'''Edit the attached picture, a place in a 2D side-view fantasy game. Paint the very same place in {season}.

What {season} changes: {change}

What stays: every other thing keeps its place, size, shape and colors, the light stays as bright and as warm as it is, and the picture has the same framing and the same size, 1774 × 887 pixels, filled edge to edge. {PORT if room.startswith('port') else OPEN} Nobody is in it.

Style: Richly detailed Japanese mobile RPG anime art. Smooth digital colouring, sharp controlled linework, hard-edged cel shadows and glossy highlights. No text, letters or numbers.
'''
if __name__ == '__main__':
    for r in ROWS: (H/f'prompts/{r[0]}-{r[1]}.txt').write_text(prompt(*r))
    print(len(ROWS), 'prompts')
