"""E-0429 sep3 round: one Haiku vision read per merc of the display copies (the splash+faces image and the sheet as drawn, out/raw/), each
shown on mid-grey (128) so the cyan lines and the transparency show, against the D-1210 rule list. The lean CLI call, as E-0422's read.py.
  python3 haiku-sep3-read.py <merc ...>   -> raw/haiku-<merc>-sep3.json (verbatim)"""
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
Q = """Image 1 is a character's splash art with four face portraits on the right; image 2 is the same character's sprite sheet. Both are shown on a plain mid-grey background, which is where the images are transparent. The art follows these layout rules; answer each with yes or no and one short sentence saying what you see.
1. Image 1: is there exactly one vertical cyan line between the splash and the faces column, and three horizontal cyan lines between the four faces, each running all the way to the image edge or to another cyan line, with no border around the image and no box around any part?
2. Image 1: does any figure (the splash body, its weapon or effects, or a face, its hair or shoulders) touch or cross a cyan line or the image edge, other than a face's chest ending at the line below it?
3. Image 2: do the cyan lines only separate the cells (no border around the image, no box around a cell), each running all the way to the image edge or to another cyan line?
4. Image 2: are the three rows the same height?
5. Image 2: does every figure stand with its feet on its cell's bottom edge (the cyan line below it, or the image's bottom edge), not floating above it?
6. Image 2: does any figure, weapon or effect touch or cross a cyan line or the image edge (other than feet standing on the bottom edge)? Name the cells.
7. Image 2: is the background transparent (grey) in every cell, with no painted backdrop or leftover grey stand-in figure?"""
def png(p):
    im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im); b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG')
    return base64.b64encode(b.getvalue()).decode()
for merc in sys.argv[1:]:
    tag = merc + '-sep3'; imgs = [os.path.join(HERE, 'out', 'raw', f'{tag}-raw.webp'), os.path.join(HERE, 'out', 'raw', f'{tag}-sheet.webp')]
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [*[{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': png(p)}} for p in imgs], {'type': 'text', 'text': Q}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                          '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art against layout rules and answer plainly.'],
                         input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0429-'), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    json.dump({'merc': merc, 'images': [os.path.relpath(p, HERE) for p in imgs], 'shown_as': 'on mid-grey (128), native size', 'question': Q, 'answer': res['result'],
               'cli_cost_usd': res.get('total_cost_usd')}, open(os.path.join(HERE, 'raw', f'haiku-{tag}.json'), 'w'), indent=1)
    print('==', merc); print(res['result']); print('cli cost', res.get('total_cost_usd'))
