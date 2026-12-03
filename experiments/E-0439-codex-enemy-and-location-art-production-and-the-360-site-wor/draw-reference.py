"""Draw the 360-site E-0408 reference at the requested output size."""
import ast
from collections import Counter
from functools import lru_cache
import json
from math import hypot
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
TRIAL = next((REPO / 'experiments').glob('E-0408-*'))
PALETTE = {
    stmt.targets[0].id: ast.literal_eval(stmt.value)
    for stmt in ast.parse((TRIAL / 'draw3.py').read_text()).body
    if isinstance(stmt, ast.Assign) and isinstance(stmt.targets[0], ast.Name)
    and stmt.targets[0].id in {'COL', 'SIZE'}
}
LAYOUT = json.loads((HERE / 'layout-360.json').read_text())
DRAFTS = dict(row.split('\t') for row in (HERE / 'labels-new.tsv').read_text().splitlines())
OVERRIDES = HERE / 'labels-legacy.tsv'
LEGACY = dict(row.split('\t') for row in OVERRIDES.read_text().splitlines()) if OVERRIDES.exists() else {}
PW, PH = 3072, 2048
W, H = LAYOUT['W'], LAYOUT['H']
PCW, PCH = PW / LAYOUT['painted']['W'], PH / LAYOUT['painted']['H']
CW, CH = PW / W, PH / H
FONT_FILE = '/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf'


@lru_cache
def font(size):
    return ImageFont.truetype(FONT_FILE, size)


@lru_cache
def text_bounds(text, size, stroke):
    return font(size).getbbox(text, anchor='mt', stroke_width=stroke)


@lru_cache
def wrap(text, size, width, stroke):
    words = []
    for word in text.split():
        left, _, right, _ = text_bounds(word, size, stroke)
        if right - left > width and '-' in word:
            pieces = word.split('-')
            words.extend([p + '-' for p in pieces[:-1]] + pieces[-1:])
        else:
            words.append(word)
    lines = ['']
    for word in words:
        line = (lines[-1] + ('' if lines[-1].endswith('-') else ' ') + word).strip()
        left, _, right, _ = text_bounds(line, size, stroke)
        if right - left <= width:
            lines[-1] = line
        elif lines[-1]:
            left, _, right, _ = text_bounds(word, size, stroke)
            if right - left > width:
                return None
            lines.append(word)
        else:
            return None
    return lines


def lines_with_bounds(lines, size, stroke):
    result = []
    for i, line in enumerate(lines):
        dy = i * (size + 1)
        left, top, right, bottom = text_bounds(line, size, stroke)
        result.append((line, dy, (left, top + dy, right, bottom + dy)))
    return result


def translate(box, x, y):
    left, top, right, bottom = box
    return left + x, top + y, right + x, bottom + y


def collision(a, b):
    return a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]


def radius_range(box, x, y):
    left, top, right, bottom = box
    near = hypot(max(left - x, x - right, 0), max(top - y, y - bottom, 0))
    far = hypot(max(abs(left - x), abs(right - x)), max(abs(top - y), abs(bottom - y)))
    return near, far


def home_text(label, radius):
    for size in range(20, 11, -1):
        lines = wrap(label, size, int(2 * radius - 14), 2)
        if lines:
            glyphs = lines_with_bounds(lines, size, 2)
            y0 = -(glyphs[0][2][1] + glyphs[-1][2][3]) / 2
            if all(radius_range(translate(g[2], 0, y0), 0, 0)[1] <= radius - 7 for g in glyphs):
                return size, y0, glyphs
    raise ValueError(label + ' does not fit its red circle')


def allowed_blocks(territory):
    """Find rectangular parts of a territory that can hold a text block."""
    owned = set(territory['cells'])
    for cell in sorted(owned):
        x, y = cell % W, cell // W
        right = W
        for row in range(y, H):
            end = x
            while end < right and row * W + end in owned:
                end += 1
            if end == x:
                break
            right = end
            yield x * CW + 3, y * CH + 3, right * CW - 3, (row + 1) * CH - 3


def place_text(territory, text, circles, home_boxes):
    sx, sy = (territory['seed'] % W + 0.5) * CW, (territory['seed'] // W + 0.5) * CH
    blocks = list(allowed_blocks(territory))
    best = None
    for size in range(14, 8, -1):
        for x0, y0, x1, y1 in blocks:
            lines = wrap(text, size, int(x1 - x0), 1)
            if not lines:
                continue
            glyphs = lines_with_bounds(lines, size, 1)
            left = min(g[2][0] for g in glyphs)
            top = min(g[2][1] for g in glyphs)
            right = max(g[2][2] for g in glyphs)
            bottom = max(g[2][3] for g in glyphs)
            xmin, xmax = x0 - left, x1 - right
            ymin, ymax = y0 - top, y1 - bottom
            if xmin > xmax or ymin > ymax:
                continue
            xs = [xmin, xmax, (xmin + xmax) / 2, max(xmin, min(xmax, sx))]
            ys = [ymin, ymax, (ymin + ymax) / 2, max(ymin, min(ymax, sy - (top + bottom) / 2))]
            for x in xs:
                for y in ys:
                    boxes = [translate(g[2], x, y) for g in glyphs]
                    if any(collision(b, c) for b in boxes for c in home_boxes):
                        continue
                    distances = [(radius_range(b, cx, cy), radius) for b in boxes for cx, cy, radius in circles]
                    if any(near <= radius + 1 and far >= radius - 7 for (near, far), radius in distances):
                        continue
                    inside = any(far < radius - 7 for (_, far), radius in distances)
                    score = (inside, -size, hypot(sx - x, sy - y - (top + bottom) / 2), len(lines))
                    if best is None or score < best[0]:
                        best = score, x, y, glyphs, boxes, size
        if best and not best[0][0]:
            break
    return best


def main():
    img = Image.new('RGB', (PW, PH))
    d = ImageDraw.Draw(img)
    for tile, biome in enumerate(LAYOUT['painted']['bio']):
        x, y = tile % LAYOUT['painted']['W'], tile // LAYOUT['painted']['W']
        d.rectangle([round(x * PCW), round(y * PCH), round((x + 1) * PCW), round((y + 1) * PCH)], fill=PALETTE['COL'][biome])
    img = img.quantize(colors=16).filter(ImageFilter.ModeFilter(61)).convert('RGB')
    d = ImageDraw.Draw(img)

    owners = {c: t['id'] for t in LAYOUT['terr'] for c in t['cells']}
    edges = 0
    for cell, owner in owners.items():
        x, y = cell % W, cell // W
        right, down = owners.get(cell + 1), owners.get(cell + W)
        if x < W - 1 and right and right != owner:
            d.line([((x + 1) * CW, y * CH), ((x + 1) * CW, (y + 1) * CH)], fill='#2a2a2a', width=2)
            edges += 1
        if y < H - 1 and down and down != owner:
            d.line([(x * CW, (y + 1) * CH), ((x + 1) * CW, (y + 1) * CH)], fill='#2a2a2a', width=2)
            edges += 1

    circles, home_boxes, homes = [], [], []
    for home in LAYOUT['homes']:
        w = LAYOUT['painted']['W']
        i = home['paintedCell']
        x, y = (i % w + 0.5) * PCW, (i // w + 0.5) * PCH
        radius, size = PALETTE['SIZE'][home['name']]
        assert size == home['size']
        r = PCW * radius
        circles.append((x, y, r))
        d.ellipse([x - r, y - r, x + r, y + r], outline='#ff1a1a', width=6)
        label_size, y0, glyphs = home_text(home['label'], r)
        for text, dy, b in glyphs:
            home_boxes.append(translate(b, x, y + y0))
            d.text((x, y + y0 + dy), text, font=font(label_size), anchor='mt', fill='#c00000', stroke_width=2, stroke_fill='white')
        homes.append({'id': home['id'], 'centre': [x, y], 'radiusPx': r, 'size': size, 'labelFontPx': label_size})

    labels, failures = [], []
    for t in LAYOUT['terr']:
        if t['home']:
            continue
        text = DRAFTS.get(t['id'], LEGACY.get(t['id'], t['look']))
        placement = place_text(t, text, circles, home_boxes)
        if placement is None:
            failures.append((t['id'], text, t['cells']))
            continue
        score, x, y, glyphs, boxes, size = placement
        for line, dy, _ in glyphs:
            d.text((x, y + dy), line, font=font(size), anchor='mt', fill='#111111', stroke_width=1, stroke_fill='white')
        labels.append({
            'id': t['id'], 'name': t['name'], 'biome': t['biome'], 'cells': t['cells'], 'pinCell': t['seed'],
            'authoredLook': t['look'], 'label': text, 'fontPx': size, 'px': [x, y], 'boxes': boxes, 'insideCityCircle': score[0],
        })
    print('Labels drawn:', len(labels), 'unfit:', failures)
    assert not failures
    assert len(labels) == 360 and sum(l['id'] in DRAFTS for l in labels) == 130
    assert all(not collision(a, b) for i, l in enumerate(labels) for r in labels[i + 1:] for a in l['boxes'] for b in r['boxes'])
    for l in labels:
        for left, top, right, bottom in l['boxes']:
            for y in range(int(top // CH), int(bottom // CH) + 1):
                for x in range(int(left // CW), int(right // CW) + 1):
                    assert owners.get(y * W + x) == l['id'], (l['id'], x, y)
    info = {
        'sizePx': img.size, 'mode': img.mode, 'territoryEdges': edges,
        'labelCount': len(labels), 'draftLabels': len(DRAFTS), 'shortenedLegacyLabels': sorted(LEGACY),
        'fontCounts': dict(sorted(Counter(l['fontPx'] for l in labels).items())),
        'insideCityCircles': [l['id'] for l in labels if l['insideCityCircle']],
        'homes': homes, 'labels': labels,
    }
    (HERE / 'label-audit.json').write_text(json.dumps(info, ensure_ascii=False) + '\n')
    img.save(HERE / 'layout-360.png')
    print({k: v for k, v in info.items() if k not in {'homes', 'labels'}})


if __name__ == '__main__':
    main()
