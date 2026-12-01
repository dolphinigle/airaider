"""E-0429 free variant: one Haiku vision read of the display copies (both raw sheets and both strips, on mid-grey) against the rules.
  python3 haiku-free-read.py   -> raw/haiku-free.json (verbatim)"""
import base64, io, json, os, subprocess, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
V = os.environ.get('VARIANT', 'free')  # free75 too
IM = [f'out/raw/firoz-{V}-sheet.webp', f'out/raw/hedran-{V}-sheet.webp', f'out/firoz-{V}-strip.webp', f'out/hedran-{V}-strip.webp']
Q = """Images 1 and 2 are two characters' sprite sheets (Firoz, Hedran); images 3 and 4 are the same characters' frames cut out and laid side by side in a strip, both strips at one shared scale (the same pixels per centimetre), so a taller character's figures are taller. Everything is on a plain mid-grey background, which is where the images are transparent. Answer each with yes or no and one short sentence saying what you see.
1. Images 1 and 2: are the cyan lines only separators between cells (no border around the image, no box around any cell), each running all the way to the image edge or to another cyan line?
2. Images 1 and 2: does every figure, weapon and effect stay inside its cell, touching no cyan line and no image edge (feet on the bottom edge allowed)? Name the cells that break this.
3. Images 1 and 2: does every figure stand with its feet on its cell's bottom edge, not floating above it?
4. Images 1 and 2: is each character drawn at one consistent size in every frame (the standing frames equally tall)?
5. Images 3 and 4: in each strip, are the standing frames the same height?
6. Images 3 and 4: is the second character (Hedran) taller than the first (Firoz)?"""
def png(p):
    im = Image.open(os.path.join(HERE, p)).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im); b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG')
    return base64.b64encode(b.getvalue()).decode()
msg = {'type': 'user', 'message': {'role': 'user', 'content': [*[{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': png(p)}} for p in IM], {'type': 'text', 'text': Q}]}}
out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config',
                      '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art against layout rules and answer plainly.'],
                     input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0429-'), timeout=300).stdout
res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
json.dump({'images': IM, 'shown_as': 'on mid-grey (128), native size', 'question': Q, 'answer': res['result'], 'cli_cost_usd': res.get('total_cost_usd')}, open(os.path.join(HERE, 'raw', f'haiku-{V}.json'), 'w'), indent=1)
print(res['result']); print('cli cost', res.get('total_cost_usd'))
