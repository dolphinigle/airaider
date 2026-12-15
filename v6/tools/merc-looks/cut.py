"""Cut an offline merc on the live game's canvas, using native separator geometry."""
import argparse
from hashlib import sha256
import importlib.util
from io import BytesIO
import json
import os
import re
from pathlib import Path
import sys

import numpy as np
from scale_review import eligible
from delivery import POSE_DELIVERY_Q95, write_q95_pose
from height import completed_height_read
from install import digest, replace_json
from PIL import Image, ImageDraw, ImageFont

REPO = Path(__file__).resolve().parents[3]
cutter = importlib.util.spec_from_file_location('game_cut', REPO / 'v5/server/unitart/cut.py')
cut = importlib.util.module_from_spec(cutter)
cutter.loader.exec_module(cut)


def separators(projection, guide_only, expected, extent, evidence):
    # A one-pixel gap in a narrow guide is harmless only when every
    # pixel between the outside edges is guide pigment or transparent.
    bands = []
    for lo, hi in cut.bands(np.flatnonzero(projection > .5)):
        if bands and lo - bands[-1][1] == 2 and hi - bands[-1][0] + 1 <= .015 * extent:
            previous = bands[-1]
            if guide_only[previous[0]:hi + 1].all():
                evidence.append({'bands_px': [list(previous), [lo, hi]], 'merged_px': [previous[0], hi]})
                bands[-1] = (previous[0], hi)
                continue
        bands.append((lo, hi))
    interior = [band for band in bands
                if band[0] > .02 * extent and band[1] < .98 * extent]
    if len(interior) != len(expected):
        raise ValueError(f'Expected {len(expected)} interior separators, found {interior}')
    if any(abs(sum(band) / 2 - target * extent) >= .095 * extent
           for band, target in zip(interior, expected)):
        raise ValueError(f'Separators outside expected slots: {interior}')
    return interior


def registered_cells(im):
    height, width = im.shape[:2]
    cyan, _, _ = cut.masks(im)
    red, green, blue, opacity = np.moveaxis(im.astype(np.int16), -1, 0)
    fringe = (opacity <= 64) & (green >= 100) & (blue >= 100) & (green - red > 15) & (blue - red > 10)
    guide_only = (opacity <= 40) | guide_tone(im) | fringe
    horizontal_merges = []
    horizontal = separators(cyan.mean(1), guide_only.all(1), [1 / 3, 2 / 3], height, horizontal_merges)
    rows = [(0, horizontal[0][0]), (horizontal[0][1] + 1, horizontal[1][0]),
            (horizontal[1][1] + 1, height)]
    lines = {'horizontal': [{'drawn_px': list(band)} for band in horizontal], 'vertical': [],
             'guide_only_merges': {'horizontal': horizontal_merges, 'vertical': []}}
    cells = []
    for row_index, (top, bottom) in enumerate(rows):
        inset = max(3, round(.04 * (bottom - top)))
        expected = [i / 5 for i in range(1, 4 if row_index == 2 else 5)]
        vertical_merges = []
        vertical = separators(cyan[top + inset:bottom - inset].mean(0),
                              guide_only[top:bottom].all(0), expected, width, vertical_merges)
        lines['guide_only_merges']['vertical'].append(vertical_merges)
        lines['vertical'].append([list(band) for band in vertical])
        bounds = [0] + [x for left, right in vertical for x in (left, right + 1)] + [width]
        cells.extend((left, top, right, bottom) for left, right in zip(bounds[::2], bounds[1::2]))
    return cells, rows, lines, horizontal, cut.border(cyan)


def source_image(path, *, mode=None):
    if mode == cut.OPAQUE_PANEL:
        im = cut.panel_raster(path)
        geometry = cut.panel_layout(im)
        return im, {'delivery': mode, 'native_panel': geometry, 'low_alpha_pixels_cleared': 0}
    with Image.open(path) as source:
        if 'A' not in source.getbands():
            raise ValueError(f'{path.name} needs an alpha channel')
        im = np.asarray(source.convert('RGBA')).copy()
    alpha = im[..., 3]
    transparent = alpha <= 20
    if float(transparent.mean()) < .1 or not np.any(alpha >= 250):
        raise ValueError(f'{path.name} needs a transparent canvas and opaque art')
    report = {'source_alpha': [int(alpha.min()), int(alpha.max())],
              'transparent_percent': round(float(transparent.mean()) * 100, 2),
              'low_alpha_pixels_cleared': int((transparent & (alpha != 0)).sum())}
    alpha[transparent] = 0
    return im, report


def sheet_image(path):
    with Image.open(path) as source:
        rgba = np.asarray(source.convert('RGBA'))
    if float((rgba[..., 3] <= 20).mean()) >= .1:
        return source_image(path)
    rgb = rgba[..., :3]
    magenta = ((rgb.astype(np.int32) - [255, 0, 255]) ** 2).sum(-1) <= 60 ** 2
    if rgba[..., 3].min() < 250 or magenta.mean() < .1:
        raise ValueError(f'{path.name} needs a transparent or opaque magenta canvas')
    keyer = importlib.util.spec_from_file_location('game_magenta_key', REPO / 'v5/server/unitart/magenta_key.py')
    magenta_key = importlib.util.module_from_spec(keyer)
    keyer.loader.exec_module(magenta_key)
    keyed, info = magenta_key.key_sheet(rgb)
    return keyed, {'source_alpha': [int(rgba[..., 3].min()), int(rgba[..., 3].max())],
                   'transparent_percent': round(float((keyed[..., 3] <= 20).mean()) * 100, 2),
                   'magenta_key': info}


def guide_tone(im, chroma=25):
    red, green, blue, opacity = np.moveaxis(im.astype(np.int16), -1, 0)
    return (green - red > chroma) & (blue - red > chroma) & (opacity > 40)


def guide_core(im, rows, lines):
    core = np.zeros(im.shape[:2], dtype=bool)
    for guide in lines['horizontal']:
        lo, hi = guide['drawn_px']
        core[lo:hi + 1] = True
    for (top, bottom), guides in zip(rows, lines['vertical']):
        for lo, hi in guides:
            core[top:bottom, lo:hi + 1] = True
    return core


def clean_inner_fringe(im):
    cyan, _, _ = cut.masks(im)
    _, rows, lines, _, _ = registered_cells(im)
    core = guide_core(im, rows, lines)
    # The registered intervals establish the geometry. Only lightly painted
    # guide-colored pixels immediately beside them can be guide fringe.
    guide = core & cyan
    fringe = guide_tone(im, chroma=18) & (im[..., 3] <= 160) & ~core & cut.grow(guide, 4)
    # Opaque artwork and its neighboring pixels win over a possible guide.
    opacity = im[..., 3]
    art = (opacity >= 160) & ~(core & guide_tone(im))
    remove = fringe & ~cut.grow(art, 2)
    clean = im.copy()
    clean[..., 3][remove] = 0
    return clean, int(remove.sum())


DIVIDER_POLICY = 'registered-divider-blend-v1'
DIVIDER_REQUEST = 'native-edge-policy.json'


def divider_witness(source, keyed, registered, x, y, dx, dy, error_limit):
    """Measure a native pixel against local magenta and registered cyan along one axis."""
    magenta = np.array([255, 0, 255])
    clear = [(x + dx, y + dy), (x + 2 * dx, y + 2 * dy)]
    backgrounds = [source[by, bx, :3].astype(float) for bx, by in clear]
    if any(keyed[by, bx, 3] or np.linalg.norm(bg - magenta) > 60
           for (bx, by), bg in zip(clear, backgrounds)):
        return None
    pixel = source[y, x, :3].astype(float)
    height, width = registered.shape
    best = None
    for step in range(1, 4):
        gx, gy = x - step * dx, y - step * dy
        if not (0 <= gx < width and 0 <= gy < height and registered[gy, gx]):
            continue
        guide = source[gy, gx, :3].astype(float)
        if not (guide[0] < 120 and guide[1] > 170 and guide[2] > 170):
            continue
        for index, bg in enumerate(backgrounds):
            segment = guide - bg
            fraction = float((pixel - bg) @ segment / (segment @ segment))
            error = float(np.linalg.norm(pixel - (bg + fraction * segment)))
            if .2 <= fraction <= .6 and error <= error_limit and (best is None or error < best['error']):
                best = {'xy': [x, y], 'native_rgba': source[y, x].tolist(), 'keyed_rgba': keyed[y, x].tolist(),
                        'clear_inboard': [{'xy': [bx, by], 'native_rgba': source[by, bx].tolist(),
                                           'keyed_rgba': keyed[by, bx].tolist()} for bx, by in clear],
                        'background_index': index, 'guide_xy': [gx, gy], 'guide_rgba': source[gy, gx].tolist(),
                        'cyan_fraction': fraction, 'error': error}
    return best


def clean_divider_blends(source, keyed, im):
    """Remove only source-proven divider blend from the transient keyed raster."""
    from scipy import ndimage

    cyan, line, alpha = cut.masks(im)
    cells, rows, lines, _, _ = registered_cells(im)
    registered = guide_core(im, rows, lines) & cyan
    near = cut.grow(registered, 3)
    cleaned = im.copy()
    components = []
    for role, (left, top, right, bottom) in zip(cut.NAMES, cells):
        cell = np.s_[top:bottom, left:right]
        figure = cut.figure(line[cell], alpha[cell])
        edges = (
            (zip(range(left, right), [top] * (right - left)), 0, 1),
            (zip([left] * (bottom - top), range(top, bottom)), 1, 0),
            (zip([right - 1] * (bottom - top), range(top, bottom)), -1, 0),
            (zip(range(left, right), [bottom - 1] * (right - left)), 0, -1),
        )
        detached, gaps = {}, {}
        for points, dx, dy in edges:
            for x, y in points:
                if im[y, x, 3] < 160 or not near[y, x]:
                    continue
                if figure[y - top, x - left]:
                    proof = divider_witness(source, keyed, registered, x, y, dx, dy, 12)
                    if proof is not None:
                        detached[(x, y)] = proof
                elif line[y, x] and figure[y + 3 * dy - top, x + 3 * dx - left]:
                    # The old four-pixel veto also caught an already-masked line
                    # followed by two physically clear rows and intact ink.
                    proof = divider_witness(source, keyed, registered, x, y, dx, dy, 20)
                    if proof is not None:
                        gaps[(x, y)] = proof
        if detached:
            support = (im[cell][..., 3] > 0) & (~line[cell] | figure)
            labels, _ = ndimage.label(support, structure=np.ones((3, 3)))
            counts = np.bincount(labels.ravel())
            proposed = {}
            for (x, y), proof in detached.items():
                label = labels[y - top, x - left]
                proposed.setdefault(label, []).append(proof)
            for label, proof in proposed.items():
                if label and len(proof) == counts[label]:
                    components.append({'role': role, 'kind': 'detached', 'size': len(proof), 'pixels': proof})
        if gaps:
            components.append({'role': role, 'kind': 'transparent-gap', 'size': len(gaps), 'pixels': list(gaps.values())})

    for component in components:
        for pixel in component['pixels']:
            x, y = pixel['xy']
            cleaned[y, x, 3] = 0
    if components and registered_cells(cleaned)[0] != cells:
        raise ValueError('Divider cleanup changed registered frame boundaries')
    return cleaned, components


def frame_fits(figure, rgba, inset=False):
    # One fully clear outer pixel is a real gap. The legacy two-pixel
    # margin flags art that is intact in the second pixel.
    # An opaque cyan item can match the legacy guide mask. Keep its
    # boundary contact visible to this check even if that mask hides it.
    usable = figure | (rgba[..., 3] >= 160)
    return not (usable[0].any() or usable[:, 0].any() or usable[:, -1].any() or (inset and usable[-1].any()))


def verify_key_fringe(figure, rgba, registered_near, evidence, inset=False):
    """Distinguish registered separator fringe from foreground contact."""
    if frame_fits(figure, rgba, inset):
        evidence.append({})
        return True
    edges = {}
    sides = (
        ('top', figure, rgba, registered_near),
        ('left', figure.T, rgba.swapaxes(0, 1), registered_near.T),
        ('right', figure.T[::-1], rgba.swapaxes(0, 1)[::-1], registered_near.T[::-1]),
    )
    if inset:
        sides += (('bottom', figure[::-1], rgba[::-1], registered_near[::-1]),)
    for name, art, color, near in sides:
        opaque = color[0, :, 3] >= 160
        if art[0].any():
            evidence.append({})
            return False
        if not opaque.any():
            continue
        # The game mask excludes this edge only when it classifies selected
        # pixels as cyan or divider blend. Also require a clear gap between
        # those pixels and the figure on the inboard side.
        if not near[0, opaque].all() or art[:4, opaque].any():
            evidence.append({})
            return False
        edges[name] = int(opaque.sum())
    evidence.append(edges)
    return bool(edges)


def thin_outer_fragments(core, trace, opacity):
    """Long translucent runs anchored to the outermost pixel, with no cyan body inside."""
    minimum_run = max(20, round(.02 * core.shape[1]))
    edge = core[0] & (opacity[0] < 128)
    runs = [(lo, hi) for lo, hi in cut.bands(np.flatnonzero(edge))
            if hi - lo + 1 >= minimum_run and core[2:5, lo:hi + 1].any(0).mean() <= .12]
    erase = np.zeros_like(core)
    # A single short stroke could instead be the edge of a painted effect.
    if len(runs) == 1 and runs[0][1] - runs[0][0] + 1 < .45 * core.shape[1]:
        return erase
    for lo, hi in runs:
        # Two-pixel fringe only. The softer inside pixel must touch the
        # verified run, and this rule never deletes an opaque guide-colored item.
        erase[:2, lo:hi + 1] = (trace & (opacity < 128))[:2, lo:hi + 1]
    return erase


def thin_inset_guide(core, trace, opacity):
    """A nearly full-width thin cyan rule just inside a clear outer edge."""
    erase = np.zeros_like(core)
    depths = np.flatnonzero(core[:9].mean(1) >= .96)
    if not len(depths):
        return erase
    start, end = map(int, (depths[0], depths[-1]))
    if not (1 <= start <= 3 and 1 <= len(depths) <= 4 and end - start + 1 == len(depths)):
        return erase
    if (np.mean(opacity[0] <= 20) < .95
        or np.mean(opacity[:start] >= 160) > .02
        or core[start:end + 1].all(0).mean() < .92
        or core[end + 1:end + 3].mean() > .45):
        return erase
    erase[start:end + 1] = core[start:end + 1] & trace[start:end + 1]
    erase[start - 1] = trace[start - 1] & (opacity[start - 1] < 160)
    # The inboard antialias may be darker or more opaque at a divider join.
    # Require core-cyan color for that single slightly more opaque row.
    erase[end + 1] = trace[end + 1] & ((opacity[end + 1] < 160) |
                                       (core[end + 1] & (opacity[end + 1] < 180)))
    return erase


def clean_outer_guides(im):
    cyan, line, _ = cut.masks(im)
    original = cut.border(cyan)
    _, rows, lines, _, _ = registered_cells(im)
    intersections = np.zeros_like(cyan)
    for guide in lines['horizontal']:
        lo, hi = guide['drawn_px']
        intersections[max(0, lo - 3):hi + 4] = line[max(0, lo - 3):hi + 4]
    for (top, bottom), guides in zip(rows, lines['vertical']):
        for lo, hi in guides:
            intersections[top:bottom, max(0, lo - 3):hi + 4] |= line[top:bottom, max(0, lo - 3):hi + 4]

    guide_trace = guide_tone(im)

    remove = np.zeros_like(cyan)
    marked = {}
    fragments = {}
    inset = {}
    def oriented(arr):
        return (arr, arr[::-1], arr.T, arr.T[::-1])

    for edge, core, fringe, trace, erased in zip(
        original, oriented(cyan), oriented(line | (guide_trace & (im[..., 3] <= 160))),
        oriented(guide_trace), oriented(remove),
    ):
        if original[edge] <= cut.BORDER_PCT:
            continue
        depths = np.flatnonzero(core[:6].mean(1) >= .2)
        if not len(depths) or depths[0] != 0 or depths.tolist() != list(range(depths[-1] + 1)):
            continue
        # Limit the removal to a thin margin, including teal antialiasing.
        extent = int(depths[-1]) + 3
        width = core.shape[1]
        if extent > 6 or np.count_nonzero(core[:extent].any(0)) < width / 2:
            continue
        # The line must read across most of the edge. Permit short gaps where
        # the transparent antialiasing drops below the guide trace threshold.
        bands = cut.bands(np.flatnonzero(trace[:extent].any(0)))
        spans = []
        for lo, hi in bands:
            if spans and lo - spans[-1][1] <= .025 * width:
                spans[-1][1] = hi
            else:
                spans.append([lo, hi])
        lo, hi = max(spans, key=lambda span: span[1] - span[0])
        if hi - lo < .8 * width:
            continue
        erased[:extent, lo:hi + 1] |= fringe[:extent, lo:hi + 1]
        marked[edge] = extent

    for edge, core, trace, opacity, erased in zip(
        original, oriented(cyan), oriented(guide_trace), oriented(im[..., 3]), oriented(remove),
    ):
        if edge in marked:
            continue
        inset_here = thin_inset_guide(core, trace, opacity)
        if inset_here.any():
            erased |= inset_here
            inset[edge] = int(inset_here.sum())
            continue
        if original[edge] <= cut.BORDER_PCT:
            continue
        fragments_here = thin_outer_fragments(core, trace, opacity)
        if fragments_here.any():
            erased |= fragments_here
            fragments[edge] = int(fragments_here.sum())

    # Protect every short section that approaches opaque artwork, even
    # when the separator still spans the rest of that same outer edge.
    keep = (im[..., 3] >= 160) & ~remove & ~intersections
    near_art = cut.grow(cut.grow(keep, 3), 1)
    protected = remove & near_art
    remove &= ~near_art
    cleaned = im.copy()
    cleaned[..., 3][remove] = 0
    return cleaned, {'original_border_cyan_pct': original, 'candidate_edges_depth_px': marked,
                     'thin_fragment_pixels': fragments, 'inset_guide_pixels': inset,
                     'removed_pixels': int(remove.sum()), 'protected_pixels': int(protected.sum())}



# Only explicit lowering of the whole body qualifies. Bent knees, a knee
# lifted in a stride and kit held low don't change a standing pose's scale.
LOWER_BODY = re.compile(
    r"\b(?:sit(?:s|ting)?|seated|kneel(?:s|ing)?|knelt|crouch(?:es|ed|ing)?|squat(?:s|ted|ting)?|"
    r"cross-legged|(?:down|drops|lands|kneels) on (?:one|both) knees?|"
    r"lying (?:down|on)|lies (?:down|on)|"
    r"(?:deep|low) (?:brace|stance) with (?:bent knees|(?:both )?knees (?:deeply )?bent)|"
    r"(?:stand(?:s|ing)?|brac(?:e[sd]?|ing)|settles?) low (?:over|on) (?:one|a single) heel)"
    r"\b|^\s*on (?:one|both) knees?\b", re.IGNORECASE)


def standing_roles(spec):
    poses = spec.get('poses', {})
    work = poses.get('work', {})
    shared_work = work.get('pose', '')
    authored = {
        'leisure': poses.get('leisure', ''),
        'serious': poses.get('serious', ''),
        'celebrate': poses.get('victory', ''),
        'work': f"{shared_work} {work.get('a', '')}",
        'work-b': f"{shared_work} {work.get('b', '')}",
    }
    return [role for role in cut.STAND if not LOWER_BODY.search(authored.get(role, ''))]


def game_strip(directory):
    order = ['idle', 'idle-b', 'walk', 'walk-b', 'work', 'work-b', 'rest', 'rest-b',
             'windup', 'attack', 'hurt', 'celebrate', 'serious', 'leisure']
    samples = []
    for role in order:
        with Image.open(directory / f'u-{role}.webp') as source:
            source = source.convert('RGBA')
            source.thumbnail((384, 150), Image.LANCZOS)
            samples.append(source)
    board = Image.new('RGB', (8 * 192, 2 * 150), '#666666')
    x = y = 0
    label = ImageDraw.Draw(board)
    for role, sample in zip(order, samples):
        if x + sample.width > board.width:
            x, y = 0, y + 150
        board.paste(sample, (x, y), sample)
        label.text((x + 4, y + 4), role, fill='white')
        x += sample.width
    board.save(directory / 'game-strip.jpg', quality=95)


VISUAL_VIEW = 'grounded-visual-v1'
VISUAL_IMAGE = 'sprite-visual.png'
VISUAL_LAYOUT = 'sprite-visual-layout.json'
VISUAL_GROUPS = (('idle', 'idle-b'), ('walk', 'walk-b'), ('work', 'work-b'), ('rest', 'rest-b'),
                 ('windup', 'attack'), ('hurt', 'celebrate'), ('serious', 'leisure'))
VISUAL_MAX_PIXELS = 1_150_000


def game_visual(directory):
    """Show exact delivered poses at one scale, trimming only horizontal empty space."""
    width, max_height = 1536, 300
    label_height, gap, padding = 24, 8, 8
    background = '#666666'
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
    frames = {}
    for group in VISUAL_GROUPS:
        for role in group:
            data = (directory / f'u-{role}.webp').read_bytes()
            with Image.open(BytesIO(data)) as source:
                image = source.convert('RGBA')
            expected_width = 2 * cut.CW if role == 'attack' else cut.CW
            bbox = image.getchannel('A').getbbox()
            if image.size != (expected_width, cut.CH) or not bbox:
                raise ValueError(f'{role}: expected a populated delivered sprite canvas')
            frames[role] = image, bbox, sha256(data).hexdigest()

    def pack(height):
        cells = []
        row_height = height + label_height + gap
        x = y = gap
        for group in VISUAL_GROUPS:
            group_cells = []
            for role in group:
                image, (xmin, _, xmax, _), _ = frames[role]
                scaled_width = image.width * height // cut.CH
                left = max(0, xmin * height // cut.CH - padding)
                right = min(scaled_width, (xmax * height + cut.CH - 1) // cut.CH + padding)
                cell_width = max(right - left, font.getbbox(role)[2] + 2 * padding)
                group_cells.append((role, scaled_width, left, right, cell_width))
            group_width = sum(cell[-1] + gap for cell in group_cells)
            if x + group_width > width:
                x, y = gap, y + row_height
            for cell in group_cells:
                cells.append((*cell, x, y))
                x += cell[-1] + gap
        return y + row_height, cells

    # Keep the scale exact horizontally and vertically: 640:512 is 5:4.
    for height in range(max_height, 0, -4):
        board_height, cells = pack(height)
        if width * board_height <= VISUAL_MAX_PIXELS:
            break
    board = Image.new('RGB', (width, board_height), background)
    draw = ImageDraw.Draw(board)
    geometry = []
    for role, scaled_width, left, right, cell_width, x, y in cells:
        image, bbox, source_hash = frames[role]
        scaled = image.resize((scaled_width, height), Image.LANCZOS)
        alpha = scaled.getchannel('A').getbbox()
        if not alpha or not left <= alpha[0] < alpha[2] <= right:
            raise ValueError(f'{role}: the review crop would lose visible pixels')
        crop = scaled.crop((left, 0, right, height))
        position = (x + (cell_width - crop.width) // 2, y + label_height)
        text = (x + (cell_width - font.getbbox(role)[2]) // 2, y)
        draw.text(text, role, fill='white', font=font)
        board.paste(crop, position, crop)
        geometry.append({'role': role, 'source_sha256': source_hash, 'source_size': list(image.size),
                         'source_alpha_bbox': list(bbox), 'scaled_alpha_bbox': list(alpha),
                         'scaled_crop_x': [left, right], 'board_xy': list(position),
                         'label_box': list(draw.textbbox(text, role, font=font))})
    target = directory / VISUAL_IMAGE
    staged = directory / f'.{VISUAL_IMAGE}.new'
    board.save(staged, 'PNG')
    staged.replace(target)
    replace_json(directory / VISUAL_LAYOUT, {
        'version': VISUAL_VIEW, 'image_sha256': digest(target), 'rgb_sha256': sha256(board.tobytes()).hexdigest(),
        'size': list(board.size), 'scale': [height, cut.CH], 'ground_y': cut.GROUND,
        'frames': geometry,
    })
    return target


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    parser.add_argument('--vision', action='store_true', help='Run Luna medium on the Codex subscription')
    parser.add_argument('--sprite-review', action='store_true', help='Prepare exact sprites for the combined read')
    args = parser.parse_args()
    if args.sprite_review and args.vision:
        parser.error('Choose one review mode.')
    directory = args.directory.resolve()
    report_path = directory / 'report.json'
    spec = json.loads((directory / 'spec.json').read_text())
    inset = spec.get('_offlineArtLayout') == 'inset-layout-v1'
    pose_delivery = spec.get('_offlinePoseDelivery')
    if pose_delivery not in (None, POSE_DELIVERY_Q95):
        parser.error(f'Unknown offline pose delivery version: {pose_delivery}')
    sheet_path = directory / 'sheet.png'
    request = directory / DIVIDER_REQUEST
    divider = None
    if request.exists():
        if not (args.sprite_review and inset) or any((directory / name).exists() for name in (
            'sprite-prepared.json', 'sprite-read.json', 'sprite-read-inflight.json',
            'review.json', 'checkpoint.json', 'thrall-code-evidence.json',
        )):
            parser.error('Divider proof requires a fresh inset sprite review')
        native_bytes = sheet_path.read_bytes()
        source_hash = sha256(native_bytes).hexdigest()
        request_bytes = request.read_bytes()
        if json.loads(request_bytes) != {'policy': DIVIDER_POLICY, 'sheet_sha256': source_hash}:
            parser.error('Divider proof request does not match the native sheet')
        divider = {'policy': DIVIDER_POLICY, 'sheet_sha256': source_hash,
                   'request_sha256': sha256(request_bytes).hexdigest()}
    report_path.unlink(missing_ok=True)
    try:
        splash, splash_alpha = source_image(directory / 'splash.png', mode=cut.splash_mode(directory))
        sheet, sheet_alpha = sheet_image(sheet_path)
    except ValueError as error:
        if args.sprite_review:
            parser.exit(os.EX_DATAERR, f'{error}\n')
        parser.error(str(error))
    os.environ.pop('UNITART_READ', None)
    os.environ.setdefault('AIRAIDER_VISION', 'luna')
    sys.argv[:] = [str(cutter.origin), str(directory), str(spec['height_cm'])]
    if not args.vision:
        sys.argv.append('--no-ai')
    cut.cells_of = registered_cells
    try:
        cleaned_sheet, repair = clean_outer_guides(sheet)
        cleaned_sheet, inner_fringe = clean_inner_fringe(cleaned_sheet)
        if divider is not None:
            if 'magenta_key' not in sheet_alpha or digest(sheet_path) != divider['sheet_sha256']:
                raise ValueError('Divider proof needs the exact opaque native magenta sheet')
            with Image.open(BytesIO(native_bytes)) as image:
                source = np.asarray(image.convert('RGBA'))
            cleaned_sheet, components = clean_divider_blends(source, sheet, cleaned_sheet)
            divider.update(removed_pixels=sum(component['size'] for component in components), components=components)
    except ValueError as error:
        if args.sprite_review:
            parser.exit(os.EX_DATAERR, f'{error}\n')
        raise
    # The final files may be hard-linked into the shared store. Replace the
    # work copies so a repeat cut never changes an installed inode.
    for name in ('splash', *cut.FACES, *cut.NAMES):
        (directory / f'u-{name}.webp').unlink(missing_ok=True)
    (directory / 'u.fx.json').unlink(missing_ok=True)
    writer = write_q95_pose if pose_delivery == POSE_DELIVERY_Q95 else cut.write_lossless_pose
    standing = standing_roles(spec)
    fringe = []
    guide_near = None
    if args.sprite_review and 'magenta_key' in sheet_alpha:
        cyan, _, _ = cut.masks(cleaned_sheet)
        _, rows, lines, _, _ = registered_cells(cleaned_sheet)
        guide_near = cut.grow(cyan & guide_core(cleaned_sheet, rows, lines), 3)

    def fits(figure, rgba, bounds):
        if guide_near is not None:
            left, top, right, bottom = bounds
            return verify_key_fringe(figure, rgba, guide_near[top:bottom, left:right], fringe, inset)
        return frame_fits(figure, rgba, inset)

    cut.main(sheet_rgba=cleaned_sheet, splash_rgba=splash, frame_fits=fits, fit_canvas=True,
             advisory_raw=True, pose_writer=writer, standing_roles=standing)
    game_strip(directory)
    report = json.loads(report_path.read_text())
    if pose_delivery:
        report['pose_delivery'] = pose_delivery
    if inset:
        report['art_layout'] = spec['_offlineArtLayout']
    if divider is not None:
        report['divider_blend'] = divider
    report['alpha'] = {'splash': splash_alpha, 'sheet': sheet_alpha}
    report['outer_guides'] = repair
    report['inner_guide_fringe_pixels'] = inner_fringe
    report['standing_roles'] = standing
    if args.sprite_review:
        reports = report['checks']
        drawn_roles = [role for role in cut.NAMES if not reports['frames'][role].get('empty')]
        report['key_fringe_advisories'] = {role: item for role, item in zip(drawn_roles, fringe) if item}
        portrait_edges = [flag for flag in reports['flags'] if flag.startswith('Some faces touch an edge:')]
        reports['flags'] = [flag for flag in reports['flags'] if flag not in portrait_edges]
        report['portrait_edge_advisories'] = portrait_edges
        reports['ok'] = not reports['flags']
    report_path.write_text(json.dumps(report, indent=2) + '\n')
    if not report['checks']['ok']:
        if not eligible(report['checks'], cut.STAND_BAND):
            print('\n'.join(report['checks']['flags']), file=sys.stderr)
            return os.EX_DATAERR if args.sprite_review else 1
        print('Standing scale is pending exact-crop landmark review.', file=sys.stderr)
    if args.vision:
        if not completed_height_read(report['read']) or not (directory / 'u.fx.json').is_file():
            print('Luna height or effects checks need review.', file=sys.stderr)
            return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
