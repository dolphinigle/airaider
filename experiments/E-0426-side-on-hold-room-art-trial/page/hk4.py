import base64, io, json, subprocess, tempfile, re, sys
from PIL import Image
def haiku(path, text, crop=None):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    b = io.BytesIO(); im.save(b, 'JPEG', quality=88)
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b.getvalue()).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check screenshots of a game UI mock and answer with JSON only. Be concrete and critical.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return res['result'], res.get('total_cost_usd', 0)
COMMON = ' Also list any layout bugs: overlapping or clipped text, labels covered by art, things floating, empty areas that look broken. JSON: {"answers": {...}, "bugs": ["..."], "readability_0_10": n}'
Q = {
 'main': 'A side-view base screen: rooms in rows, a walkway strip (corridor) under each row of rooms, ghosted (very faint) stairs between floors, decorations (plants, lantern, banner, crates, armour) standing on the corridors, mercs, indicator chips on rooms, a button bar at bottom right. Answer: are the corridors visible as walkways in front of rooms? are the stairs faint/ghosted? do decorations stand on the corridors (not floating)? are room indicator chips (tier numeral, name, weekly number, worker dots) readable? is there a walking character with a "→ Smithy" tag?',
 'decorate': 'The same screen in Decorate mode: stairs should be fully visible with a ⇆ handle, decorations outlined with dashed cyan boxes, a cyan tray of 12 decorations at the bottom with names and ×counts and a Done button. Answer each.',
 'key': 'The same screen with the indicator Key on: cyan numbered badges 1-5 on the Kitchen room indicators, 6 on the Smithy hot vent chip, and a "Room indicators" legend panel. Are the badges next to the right chips and is the legend readable?',
 'zoom-kitchen': 'Zoomed into the Kitchen room: the room fills the view with its corridor below, mercs working, a speech bubble, and a bottom panel with tier, name, workers. Answer: does it look good and clear, is anything broken?',
 'glow': 'Mercs should have a warm glow instead of a dark outline. Is the glow visible on the characters, and does it help them stand out?',
}
cost = 0; out = {}
for k, q in Q.items():
    r, c = haiku(f'h4-{k}.png', q + COMMON, crop=(0, 0, 1400, 1200)); cost += c; out[k] = r; print('==', k, r[:1500])
r, c = haiku('h4-full.png', 'A long web page: a game screen, then a row of four small pictures showing layers (Back, Middle, Front, Together), then cards of text, a comparison of two rows of four room pictures, and tables. Check the layer pictures: does each show what its caption says? Check the comparison rows. ' + COMMON, crop=(0, 900, 1400, 3400)); cost += c; print('== full', r[:1800])
print('cost', round(cost, 4))
