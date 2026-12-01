"""Room particle sources read on Haiku (the rooms' version of fx-read's sources): fire, smoke, lamp glow, sparkle, with centre and size
as fractions of the room picture. Writes sources.json. Also the free spots a bought prop could stand in (wall and floor)."""
import base64, io, json, os, subprocess, tempfile, re
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut')
def haiku(path, text):
    im = Image.open(path).convert('RGB'); b = io.BytesIO(); im.save(b, 'JPEG', quality=88)
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b.getvalue()).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You locate things in game art and answer with JSON only.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return json.loads(re.search(r'\{[\s\S]*\}', res['result']).group(0)), res.get('total_cost_usd', 0)
Q = """This is one room of a 2D side-view game. Give every spot that would carry a particle effect: an open fire or embers ("fire"), smoke or steam rising ("smoke"), a lamp, candle or lantern glow ("glow"), glittering ore or gold ("sparkle"). Also give up to two free spots where a new piece of furniture could be added later: one bare patch of back wall ("wall") and one empty patch of floor that is not the front strip ("floor").
All positions as fractions of the picture: x from the left edge, y from the top edge (0 to 1); w and h the size.
Answer JSON: {"sources": [{"type": "fire", "x": 0.5, "y": 0.6, "w": 0.1, "h": 0.08}], "free": [{"type": "wall", "x": 0.2, "y": 0.35, "w": 0.15, "h": 0.2}]}"""
out = {}; cost = 0
for n in ['kitchen-above-t2', 'kitchen-above-t4', 'tavern-above-t3', 'mine-below-t2', 'kitchen-above-view']:
    p = os.path.join(C, n + '.jpg'); a, c = haiku(p, Q); cost += c or 0; out[n] = a; print(n, json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'sources.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
