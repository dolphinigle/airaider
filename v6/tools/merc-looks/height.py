"""Recognise an offline height calibrated by the normal unit-art ruler workflow."""
import math

SPRITE_REVIEW_POLICY = 'merc-sprite-review-v4'
SPRITE_REVIEW_SOURCES = ('splash.png', 'sheet.png', 'spec.json', 'concept.json',
                         'splash-prompt.txt', 'sheet-prompt.txt', 'template.png')


def completed_height_read(read):
    model = str(read.get('call', {}).get('model', ''))
    if not (model == 'gpt-6-luna' or 'haiku' in model) or read.get('error'):  # E-0473: Haiku reads too
        return False
    points = [read.get(key) for key in ('skull_top_read_px', 'feet_bottom_read_px')]
    if any(type(point) not in (int, float) or not math.isfinite(point) for point in points):
        return False
    if read.get('source') in ('luna', 'haiku'):
        return True
    # D-1215 uses the measured idle alpha box when a completed ruler reading
    # falls outside the native silhouette. Preserve the reported source.
    return (read.get('source') == 'alpha'
            and read.get('why_alpha') == 'the read is too far from the figure'
            and read.get('skull_top_px') == read.get('alpha_top_px')
            and read.get('feet_bottom_px') == read.get('alpha_bottom_px')
            and read.get('feet_bottom_px', 0) > read.get('skull_top_px', 0))
