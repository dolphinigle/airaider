"""Round 4 on Haiku (point 807): the Kitchen's four separate single-tier calls against the one 2048 sheet (blind A/B per tier, and
the four singles as a set), the decoration cut-outs and the stairs. Writes out-check4.json."""
import base64, io, json, os, subprocess, tempfile, re
from PIL import Image, ImageDraw, ImageFont
H = os.path.dirname(os.path.abspath(__file__)); C = os.path.join(H, 'cut')
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 28)
def haiku(b, text):
    msg = {'type': 'user', 'message': {'role': 'user', 'content': [{'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(b).decode()}}, {'type': 'text', 'text': text}]}}
    out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt', 'You check and read game art and answer with JSON only.'], input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=tempfile.mkdtemp(), timeout=300).stdout
    res = [o for o in (json.loads(l) for l in out.strip().split('\n') if l.strip()) if o.get('type') == 'result'][-1]
    return json.loads(re.search(r'\{[\s\S]*\}', res['result']).group(0)), res.get('total_cost_usd', 0)
def jpg(im, q=85): b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q); return b.getvalue()
def grid(ims, labels, W=760, cols=2, bg=(40, 40, 40)):
    hs = [int(i.height * W / i.width) for i in ims]; rows = (len(ims) + cols - 1) // cols; RH = max(hs) + 36
    m = Image.new('RGB', (cols * W + (cols - 1) * 20, rows * RH), bg); d = ImageDraw.Draw(m)
    for k, (i, l) in enumerate(zip(ims, labels)):
        x, y = (k % cols) * (W + 20), (k // cols) * RH
        i = i.convert('RGBA'); i = i.resize((W, int(i.height * W / i.width))); m.paste(i, (x, y + 34), i); d.text((x + 6, y), l, fill=(255, 255, 0), font=F)
    return m
def main():
    out, cost = {}, 0
    singles = [Image.open(os.path.join(C, f'one-kitchen-t{t}.jpg')) for t in range(1, 5)]
    sheet = [Image.open(os.path.join(C, f'views-kitchen-t{t}.jpg')) for t in range(1, 5)]
    a, c = haiku(jpg(grid(singles, [f'T{t}' for t in range(1, 5)])), 'Four pictures T1-T4, meant to be one game room at four upgrade tiers, each drawn by a separate call. JSON: {"same_room": 0-10 (same layout, same pieces in the same places), "tiers_distinct": 0-10, "what_moved": "pieces that changed place, shape or kind between tiers", "floor_to_bottom": true/false}')
    cost += c; out['singles_set'] = a; print('singles', a)
    for t in range(4):
        flip = t % 2 == 1; pair = [singles[t], sheet[t]] if not flip else [sheet[t], singles[t]]
        a, c = haiku(jpg(grid(pair, ['A', 'B'])), 'Two pictures A and B of the same game room. Judge picture quality only: detail, sharpness, clean lines, pleasing composition, few glitches. JSON: {"A": 0-10, "B": 0-10, "better": "A" or "B" or "same", "why": "one short sentence"}')
        cost += c; a['single_is'] = 'B' if flip else 'A'; out[f'ab_t{t + 1}'] = a; print('tier', t + 1, a)
    dec = [Image.open(os.path.join(C, f'decor-{k}.png')) for k in range(1, 13)]
    a, c = haiku(jpg(grid(dec, [str(k) for k in range(1, 13)], W=300, cols=4, bg=(200, 60, 200))), 'Twelve cut-out decorations for a 2D game shown on magenta. Expected in order: 1 potted fern, 2 iron street lantern, 3 wooden bench, 4 flower half barrel, 5 knight statue on plinth, 6 crate stack, 7 red banner on stand, 8 brass brazier with fire, 9 orange tree in tub, 10 spear rack, 11 armour on stand, 12 wheelbarrow of flowers. JSON: {"matches": [12 booleans], "whole": true/false (none cut off), "clean_edges": true/false (no leftover background or halo), "front_on": true/false, "notes": "short"}')
    cost += c; out['decor'] = a; print('decor', a)
    st = [Image.open(os.path.join(C, f'stairs-{k}.png')) for k in (1, 2)]
    a, c = haiku(jpg(grid(st, ['1', '2'], W=500, bg=(200, 60, 200))), 'Two cut-out staircases for a 2D side-view game, on magenta. JSON: {"side_view": true/false (seen exactly from the side), "rises_left_to_right": [true/false, true/false], "angle_deg": [about, about], "whole": true/false, "clean_edges": true/false, "walkable_look": 0-10, "notes": "short"}')
    cost += c; out['stairs'] = a; print('stairs', a)
    out['_cost'] = round(cost, 4); json.dump(out, open(os.path.join(H, 'out-check4.json'), 'w'), indent=1); print('haiku $', round(cost, 4))

if __name__ == "__main__":
    main()
