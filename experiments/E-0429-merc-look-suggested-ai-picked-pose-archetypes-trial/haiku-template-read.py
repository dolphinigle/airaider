"""E-0429 round 3: one Haiku vision read of a template display copy, shown on a mid-grey background (128,128,128) so the cyan lines and the
transparent areas are visible. The lean CLI call (no tools, no MCP, no session), the image as stream-json input as E-0422's read.py.
  python3 haiku-template-read.py <file.webp>   -> raw/haiku-<name>.json (the answer verbatim)"""
import base64, io, json, os, subprocess, sys, tempfile
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); p = sys.argv[1]
im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
bg = bg.resize((im.width * 2, im.height * 2), Image.NEAREST).convert('RGB'); buf = io.BytesIO(); bg.save(buf, 'PNG')
Q = """This image is an empty sprite-sheet template for a 2D game, shown on a plain mid-grey background (the grey is where the template is transparent). Thin cyan lines divide it into cells in three rows; each cell holds a stand-in figure, and the narrow cells have a yellow dashed line marking where the top of the head is when standing.

Answer each question with yes or no and one short sentence saying what you see:
1. Do all cyan lines reach the image edges (each line runs all the way to the edge of the image, or to another cyan line)?
2. Are all three rows the same height?
3. Do all figures stand on their cell's bottom line (the cyan line under them, or the image's bottom edge for the bottom row), with no gap under the feet?
4. Is there clear empty space between each yellow head line and the cyan line above it (or the image's top edge)?
5. Is there clear space above each head line, with no figure reaching up to the cyan line or edge above?
6. Is anything (a figure or a yellow line) touching a cyan line, other than feet standing on the bottom line?"""
msg = {'type': 'user', 'message': {'role': 'user', 'content': [
    {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/png', 'data': base64.b64encode(buf.getvalue()).decode()}},
    {'type': 'text', 'text': Q}]}}
out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
                      '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art templates and answer plainly.'],
                     input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(prefix='e0429-'), timeout=300).stdout
res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
rec = {'file': p, 'shown_as': 'on mid-grey (128), 2x nearest', 'question': Q, 'answer': res['result'], 'cli_cost_usd': res.get('total_cost_usd'), 'model_usage': res.get('modelUsage')}
json.dump(rec, open(os.path.join(HERE, 'raw', 'haiku-' + os.path.basename(p).split('.')[0] + '.json'), 'w'), indent=1)
print(res['result']); print('cli cost', res.get('total_cost_usd'))
