"""E-0461 (copied for E-0462, unchanged): the head-to-body ratio of cut frames, read by Haiku on a ruler (cut.py's ruler and Haiku CLI call, the read extended with
the chin). head_ratio = (chin_bottom - skull_top) / (feet - skull_top), the feet the alpha bottom; a chibi of 3.5 heads gives 0.286.

  python3 headread.py <out.jsonl> <webp> [<webp> ...]    (4 reads at a time; a file already in out.jsonl is skipped)"""
import json, os, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402

ASK = """The image shows the upper part of one game character sprite (the head and shoulders) on a grey background, with a ruler on both sides: a tick every 5 px and a number every 25 px, the numbers counting px from the top of the sprite's frame.
Give two ruler readings, each to 5 px:
- "skull_top": the top of the character's head: the skull with the hair lying on it counted; not ears, horns, a hat's crest, a plume, spikes, hair sticking straight up, or anything held up.
- "chin_bottom": the bottom of the chin (or of the jaw / muzzle for an animal-headed character), where the head meets the neck.
Answer with only JSON: {"skull_top": 0, "chin_bottom": 0}"""
SYSTEM = 'You locate points on game character sprites and answer with JSON only.'


def ruler(cell, off, path):
    """cut.py's ruler on the frame's top part (rows off.. of the frame), the numbers in frame px, scaled to 700 px tall"""
    H = cell.shape[0]; bg = Image.new('RGBA', (cell.shape[1], H), (110, 110, 110, 255)); bg.alpha_composite(Image.fromarray(cell, 'RGBA'))
    sc = 700 / H; M = 70; big = bg.resize((round(cell.shape[1] * sc), 700), Image.LANCZOS).convert('RGB')
    can = Image.new('RGB', (big.width + 2 * M, 700), (30, 30, 30)); can.paste(big, (M, 0)); d = ImageDraw.Draw(can)
    F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
    for y in range(off + (-off) % 5, off + H, 5):
        yy = round((y - off) * sc); n = y % 25 == 0
        for xa, xb in ((M - (22 if n else 10), M), (M + big.width, M + big.width + (22 if n else 10))): d.line([(xa, yy), (xb, yy)], fill=(0, 255, 255), width=2 if n else 1)
        if n:
            d.text((2, yy - 8), str(y), fill=(255, 255, 0), font=F); d.text((M + big.width + 24, yy - 8), str(y), fill=(255, 255, 0), font=F)
            d.line([(M, yy), (M + big.width, yy)], fill=(0, 200, 200), width=1)
    can.save(path, quality=92)


def read(path):
    a = np.asarray(Image.open(path).convert('RGBA'))
    ys = np.where((a[..., 3] > 128).sum(1) >= 3)[0]; top, feet = int(ys.min()), float(ys.max())  # the feet: the alpha bottom (exact)
    # the figure's top part only (head and shoulders, zoomed), its columns with a margin
    off = max(0, top - 10); a = a[off: top + int(0.55 * (feet - top))]
    xs = np.where((a[..., 3] > 40).any(0))[0]
    a = a[:, max(0, xs.min() - 20): xs.max() + 21]
    fd, rp = tempfile.mkstemp(suffix='.jpg'); os.close(fd)
    ruler(np.ascontiguousarray(a), off, rp)
    txt, _ = cut.haiku([(open(rp, 'rb').read(), 'image/jpeg')], ASK, SYSTEM)
    os.unlink(rp)
    j = cut.first_json(txt) or {}
    try:
        s, c, f = float(j['skull_top']), float(j['chin_bottom']), feet
        ratio = round((c - s) / (f - s), 3) if f > s and c > s else None
    except (KeyError, TypeError, ValueError):
        s = c = f = ratio = None
    return {'file': path, 'skull': s, 'chin': c, 'feet': f, 'head_ratio': ratio}


if __name__ == '__main__':
    out, files = sys.argv[1], sys.argv[2:]
    done = set()
    if os.path.exists(out):
        done = {json.loads(l)['file'] for l in open(out) if l.strip()}
    todo = [f for f in files if f not in done]
    with ThreadPoolExecutor(4) as ex, open(out, 'a') as fo:
        for r in ex.map(read, todo):
            fo.write(json.dumps(r) + '\n'); fo.flush(); print(json.dumps(r))
