"""Build the offline v76 idle pair from approved E-0211 art embedded in v76."""
import hashlib
from io import BytesIO
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

import numpy as np
from PIL import Image, ImageDraw


HERE = Path(__file__).resolve().parent
V76 = HERE.parents[1] / 'v5' / 'server' / 'unitart' / 't-v76.png'
WIDTH, HEIGHT = 125, 166
GROUND = HEIGHT - 1
X_A, X_B = 0, 128
BLEND_START, FOOT_START = 124, 154


def crop(sheet, x, y):
    return sheet[y:y + HEIGHT, x:x + WIDTH]


def anchors(cell):
    # Right and left boot centers over the last twelve rows.
    xs = np.where(cell[FOOT_START:, :, 3] > 128)[1]
    half = WIDTH // 2
    return np.array([np.median(xs[xs < half]), np.median(xs[xs >= half])])


def align_feet(raised, low):
    aligned = raised.copy()
    delta = anchors(low) - anchors(raised)
    xs = np.arange(WIDTH)
    # The upper bodies retain their original raster and size. Shift each boot
    # horizontally into registration, easing from zero near the hips.
    offsets = np.interp(xs, [53, 70], delta)
    for y in range(BLEND_START, HEIGHT):
        ease = min(1, (y - BLEND_START) / (FOOT_START - BLEND_START))
        ease = ease * ease * (3 - 2 * ease)
        inverse_x = np.interp(xs, xs + offsets * ease, xs)
        left = np.floor(inverse_x).astype(int)
        right = np.minimum(left + 1, WIDTH - 1)
        mix = (inverse_x - left)[:, None]
        rgba = raised[y].astype(float)
        rgba[:, :3] *= rgba[:, 3, None] / 255
        row = rgba[left] + (rgba[right] - rgba[left]) * mix
        row[:, :3] = np.divide(255 * row[:, :3], row[:, 3, None],
                               out=np.zeros_like(row[:, :3]), where=row[:, 3, None] > 0)
        aligned[y] = np.clip(row.round(), 0, 255).astype(np.uint8)
    return aligned


def compare(a, b):
    alpha_a, alpha_b = a[..., 3], b[..., 3]
    opaque_a, opaque_b = alpha_a > 128, alpha_b > 128
    union = int((opaque_a | opaque_b).sum())
    xor = int((opaque_a ^ opaque_b).sum())
    return {
        'alpha_pixels_different': int((alpha_a != alpha_b).sum()),
        'opaque_silhouette_union': union,
        'opaque_silhouette_xor': xor,
        'silhouette_delta_percent': round(100 * xor / union, 2),
        'top_y': [int(np.where(mask)[0].min()) for mask in (opaque_a, opaque_b)],
        'ground_y': [int(np.where(mask)[0].max()) for mask in (opaque_a, opaque_b)],
        'boot_x': [anchors(a).tolist(), anchors(b).tolist()],
    }


def write_template(output, image):
    data = BytesIO()
    image.save(data, format='PNG', optimize=True)
    if not output.exists() or output.read_bytes() != data.getvalue():
        # A prepared work directory may be holding the old template by hardlink.
        with NamedTemporaryFile(dir=HERE, delete=False) as temp:
            temp.write(data.getvalue())
        staged = Path(temp.name)
        staged.chmod(0o664)
        staged.replace(output)


def build():
    source = np.asarray(Image.open(V76).convert('RGBA'))
    assert source.shape == (504, 640, 4)
    low = crop(source, 514, 169)  # E-0211 sheet A9, E-0429 v76 work B
    raised = crop(source, 257, 0)  # E-0211 sheet A2, E-0429 v76 leisure
    ready = align_feet(raised, low)
    variant = source.copy()
    crop(variant, X_A, 0)[:] = low
    crop(variant, X_B, 0)[:] = ready

    allowed = np.zeros(source.shape[:2], dtype=bool)
    crop(allowed, X_A, 0)[:] = True
    crop(allowed, X_B, 0)[:] = True
    assert np.array_equal(source[~allowed], variant[~allowed])
    cyan = np.array([0, 255, 255, 255], dtype=np.uint8)
    old_guides = np.all(source == cyan, axis=-1)
    assert np.array_equal(old_guides, np.all(variant == cyan, axis=-1))
    new = compare(low, ready)
    old = compare(crop(source, X_A, 0), crop(source, X_B, 0))
    assert new['ground_y'] == [GROUND, GROUND]
    assert new['top_y'] == [39, 39]
    assert np.max(abs(anchors(low) - anchors(ready))) <= 1
    assert new['silhouette_delta_percent'] > old['silhouette_delta_percent']
    assert np.array_equal(ready[:BLEND_START], raised[:BLEND_START])
    assert not np.any(ready[..., 3][:, :4]) and not np.any(ready[..., 3][:, -4:])

    output = HERE / 't-v76-idle.png'
    idle_template = Image.fromarray(variant)
    write_template(output, idle_template)

    # E-0483: keep both idle stand-ins and all separator geometry exactly.
    magenta = Image.new('RGBA', idle_template.size, '#ff00ff')
    magenta.alpha_composite(idle_template)
    write_template(HERE / 't-v76-idle-mag.png',
                   magenta.convert('RGB').resize((1280, 1008), Image.NEAREST))
    audit = {
        'source_sha256': hashlib.sha256(V76.read_bytes()).hexdigest(),
        'source_idle': old, 'offline_idle': new,
        'unchanged_separator_pixels': int(old_guides.sum()),
        'pixels_changed_outside_idle': 0,
        'low_donor': 'E-0211 unarmed sheet A index 9, v76 work B',
        'raised_donor': 'E-0211 unarmed sheet A index 2, v76 leisure',
        'template_bytes': output.stat().st_size,
        'template_sha256': hashlib.sha256(output.read_bytes()).hexdigest(),
    }
    (HERE / 'idle-template-audit.json').write_text(json.dumps(audit, indent=2) + '\n')

    preview = Image.new('RGB', (4 * WIDTH, HEIGHT + 28), '#888888')
    draw = ImageDraw.Draw(preview)
    for i, (title, array) in enumerate(zip(('Shipped A', 'Shipped B', 'Offline A', 'Offline B'),
                                          (crop(source, X_A, 0), crop(source, X_B, 0), low, ready))):
        frame = Image.fromarray(array)
        preview.paste(frame, (i * WIDTH, 28), frame)
        draw.text((i * WIDTH + 4, 7), title, fill='white')
    preview.save(HERE / 'idle-template-comparison.jpg', quality=95)
    print(json.dumps(audit, indent=2))


if __name__ == '__main__':
    build()
