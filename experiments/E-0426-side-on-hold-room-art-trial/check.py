"""E-0426 checks on Haiku (D-1103 point 807: vision on a cheap model only). Per tier sheet: the four cut quarters in one montage,
labelled T1-T4, one call: is each quarter one clean panel, does the floor run to the bottom edge, are the three anchor pieces in
the same places in all four, people or text. Per prop: one clean object on transparency. Writes out-check.json."""
import base64, io, json, os, subprocess, tempfile, re
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
def haiku(img_bytes, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(img_bytes).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check game art and answer with JSON only.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return json.loads(re.search(r'\{[\s\S]*\}', res['result']).group(0)), res.get('total_cost_usd', 0)
ANCH = {'kitchen': 'left a work table, centre a cooking hearth with a cauldron, right a pantry shelf', 'mine': 'left an ore cart on rails, centre a rock face with a golden ore vein in a timber frame, right a winch with rope and bucket', 'tavern': 'left a bar counter with barrels, centre a round table with stools, right a fireplace'}
out = {}; cost = 0
for sheet in ['kitchen-above', 'mine-below', 'tavern-above']:
    qs = [Image.open(os.path.join(C, f'{sheet}-t{t}.jpg')) for t in range(1, 5)]
    W = 760; mont = Image.new('RGB', (W * 2 + 20, 1100), (40, 40, 40)); d = ImageDraw.Draw(mont)
    for i, q in enumerate(qs):
        q = q.resize((W, int(q.height * W / q.width))); x, y = (i % 2) * (W + 20), (i // 2) * 550
        mont.paste(q, (x, y + 30)); d.text((x + 6, y), f'T{i + 1}', fill=(255, 255, 0), font=F)
    b = io.BytesIO(); mont.save(b, 'JPEG', quality=85)
    q = f"""These are four cut panels T1-T4 of one upgrade sheet: the same game room ({sheet.split('-')[0]}) at four upgrade tiers. The intended layout: {ANCH[sheet.split('-')[0]]}.
Answer JSON: {{"clean": {{"T1": true/false, ...}} (true if the panel is exactly one room picture with no strip of another panel, gutter line or frame edge inside it), "floor_to_bottom": {{"T1": true/false, ...}} (true if a flat walkable floor runs across the panel's bottom edge, with no cliff face, wall, ledge front or drop below where people would stand), "same_room": 0-10 (how clearly all four read as the same room: the same pieces in the same places), "moved": "which pieces moved, vanished or changed kind between tiers, or none", "people_or_text": true/false, "notes": "one line"}}"""
    a, c = haiku(b.getvalue(), q); cost += c or 0; out[sheet] = a; print(sheet, json.dumps(a))
for p in range(1, 5):
    im = Image.open(os.path.join(C, f'prop-{p}.png')).convert('RGBA'); bg = Image.new('RGB', im.size, (128, 128, 128)); bg.paste(im, (0, 0), im)
    b = io.BytesIO(); bg.save(b, 'JPEG', quality=85)
    a, c = haiku(b.getvalue(), 'This is one cut game prop on a grey background (the grey is transparency). Answer JSON: {"object": "what it is", "one_whole_object": true/false (one complete object, nothing cut off, no second object), "front_view": true/false (seen from the front at standing height, not from above)}'); cost += c or 0
    out[f'prop-{p}'] = a; print(f'prop-{p}', json.dumps(a))
out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check.json'), 'w'), indent=1); print('haiku $', round(cost, 4))
