"""E-0429 sq variant: one Haiku vision read of both splash+faces display copies (out/raw/<merc>-sq-raw.webp, on mid-grey) against the rules.
  python3 haiku-sq-read.py   -> raw/haiku-sq.json (verbatim)"""
import base64, io, json, os, subprocess, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.environ.get('VARIANT', 'sq')
IM = [f'out/raw/firoz-{V}-raw.webp', f'out/raw/hedran-{V}-raw.webp']
Q76 = """Both images are a character's splash art on the left and four face portraits in a column on the right, on a plain mid-grey background (the grey is where the image is transparent). The layout rules: one vertical cyan line from top to bottom with the faces column on its right about a quarter of the image wide; the four faces stacked with clear empty gaps between them and no lines; each face a square portrait; no border around the image and no box around any part; every face's whole head and hair inside, touching no line or edge except a chest at the bottom; the splash figure touching no line and no edge. Answer for each image with yes or no and one short sentence:
1. Is there exactly one cyan line (vertical), with no other cyan lines, no border and no boxes?
2. Are the four faces separated by clear empty gaps (not touching each other)?
3. Is each face portrait about square (as wide as it is tall)?
4. Is every face's whole head and hair inside, clear of the cyan line and the image edges?
5. Does the splash figure stay clear of the cyan line and the image edges?"""
Q = """Both images are a character's splash art on the left and four face portraits in a column on the right, on a plain mid-grey background (the grey is where the image is transparent). The layout rules: one vertical cyan line from top to bottom with the faces column on its right a quarter of the image wide; three horizontal cyan lines dividing that column into four equal SQUARES; no border around the image and no box around any part; every face's whole head and hair inside its square with space above it (the chest may run to the line below); the splash figure touching no line and no edge. Answer for each image with yes or no and one short sentence:
1. Is there one vertical cyan line, and is the faces column about a quarter of the image wide?
2. Are the four face parts squares (as wide as they are tall)?
3. Do all cyan lines run to the image edge or to another cyan line, with no border and no boxes?
4. Is every face's whole head and hair inside its square, with space above it, touching no line or edge except at the chest?
5. Does the splash figure stay clear of the cyan line and the image edges?"""
def png(p):
    im = Image.open(os.path.join(HERE, p)).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im); b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG')
    return base64.b64encode(b.getvalue()).decode()
msg = {'type': 'user', 'message': {'role': 'user', 'content': [*[{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': png(p)}} for p in IM], {'type': 'text', 'text': Q76 if V == 'v76' else Q}]}}
out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                      '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art against layout rules and answer plainly.'],
                     input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0429-'), timeout=300).stdout
res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
json.dump({'images': IM, 'shown_as': 'on mid-grey (128), native size', 'question': Q76 if V == 'v76' else Q, 'answer': res['result'], 'cli_cost_usd': res.get('total_cost_usd')}, open(os.path.join(HERE, 'raw', f'haiku-{V}-splash.json' if V != 'sq' else 'haiku-sq.json'), 'w'), indent=1)
print(res['result']); print('cli cost', res.get('total_cost_usd'))
