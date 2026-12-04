"""Recognise an offline height calibrated by the normal unit-art ruler workflow."""
import math


def completed_height_read(read):
    if read.get('call', {}).get('model') != 'gpt-6-luna' or read.get('error'):
        return False
    points = [read.get(key) for key in ('skull_top_read_px', 'feet_bottom_read_px')]
    if any(type(point) not in (int, float) or not math.isfinite(point) for point in points):
        return False
    if read.get('source') == 'luna':
        return True
    # D-1215 uses the measured idle alpha box when a completed ruler reading
    # falls outside the native silhouette. Preserve the reported source.
    return (read.get('source') == 'alpha'
            and read.get('why_alpha') == 'the read is too far from the figure'
            and read.get('skull_top_px') == read.get('alpha_top_px')
            and read.get('feet_bottom_px') == read.get('alpha_bottom_px')
            and read.get('feet_bottom_px', 0) > read.get('skull_top_px', 0))
