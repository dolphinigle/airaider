"""Round 2 checks on Haiku: the tiers distinct from each other, the same room, the floor, the four free spots; then the particle
sources and the free spots per tier-2 picture and the stage view (sources2.json)."""
import base64, io, json, os, subprocess, tempfile, re
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
def haiku(b, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check and read game art and answer with JSON only.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return json.loads(re.search(r'\{[\s\S]*\}', res['result']).group(0)), res.get('total_cost_usd', 0)
def jpg(im): b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=85); return b.getvalue()
out, cost = {}, 0
for sheet in ['kitchen2-above', 'dormitory2-above', 'smithy2-below', 'guildhall2-above', 'prison2-below', 'library2-above', 'kitchen-above']:
    qs = [Image.open(os.path.join(C, f'{sheet}-t{t}.jpg')) for t in range(1, 5)]; W = 760
    m = Image.new('RGB', (W * 2 + 20, 1100), (40, 40, 40)); d = ImageDraw.Draw(m)
    for i, q in enumerate(qs):
        q = q.resize((W, int(q.height * W / q.width))); x, y = (i % 2) * (W + 20), (i // 2) * 550; m.paste(q, (x, y + 30)); d.text((x + 6, y), f'T{i + 1}', fill=(255, 255, 0), font=F)
    a, c = haiku(jpg(m), 'Four cut panels T1-T4 of one upgrade sheet: one game room at four tiers. Answer JSON: {"same_room": 0-10 (the same pieces in the same places), "tiers_distinct": 0-10 (how easily a player tells each tier from the one before at a glance, by colour and material), "weakest_step": "which two neighbouring tiers look most alike and why", "floor_to_bottom": true/false (all four: a flat floor across the bottom edge, no front face or drop), "clean": true/false (each panel one room, no gutter strip)}')
    cost += c or 0; out[sheet] = a; print(sheet, json.dumps(a))
src = {}
Q = 'One room of a 2D side-view game. Give every particle spot: open fire or embers ("fire"), smoke or steam ("smoke"), lamp, candle or lantern glow ("glow"), glittering ore or gold ("sparkle"); and up to four free spots where a new piece could be added: bare back wall ("wall") and empty floor not in the front strip ("floor"). Positions as fractions (x from left, y from top, 0-1), w and h the size. JSON: {"sources": [{"type": "fire", "x": 0.5, "y": 0.6, "w": 0.1, "h": 0.08}], "free": [{"type": "wall", "x": 0.2, "y": 0.3, "w": 0.15, "h": 0.2}]}'
for n in [f'{s}-t{t}' for s in ['kitchen2-above', 'dormitory2-above', 'smithy2-below', 'guildhall2-above', 'prison2-below', 'library2-above'] for t in (2, 3)] + ['stage']:
    p = os.path.join(C, n + '.jpg'); a, c = haiku(jpg(Image.open(p)), Q); cost += c or 0; src[n] = a; print(n, len(a.get('sources', [])), 'src', len(a.get('free', [])), 'free')
json.dump(src, open(os.path.join(H, 'sources2.json'), 'w'), indent=1)
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check2.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
