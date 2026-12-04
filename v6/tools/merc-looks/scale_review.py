"""Measure standing-scale exceptions without overriding other cut checks."""
from math import isfinite

from PIL import Image, ImageDraw

SCALE_FLAG = 'Standing frames differ in size from the idle:'


def eligible(checks, band):
    """Return flagged roles only if numeric standing height is the entire hold."""
    flags = checks.get('flags', [])
    if (len(flags) != 1 or not flags[0].startswith(SCALE_FLAG) or checks.get('canvas_clip') != [] or
        checks.get('frames_pass') != 14 or len(checks.get('frames', {})) != 14):
        return {}
    failed = {role: ratio for role, ratio in checks.get('standing_vs_idle_pct', {}).items()
              if not band[0] <= ratio <= band[1]}
    expected_flag = SCALE_FLAG + ' ' + ', '.join(f'{role} {ratio}%' for role, ratio in failed.items())
    return failed if expected_flag == flags[0] else {}


def ruler_board(directory, roles):
    """Only for flagged candidates. One uniform reduction of exact final WebPs."""
    roles = ['idle', *roles]
    board = Image.new('RGB', (4 * 280, ((len(roles) + 3) // 4) * 240), '#666666')
    labels = ImageDraw.Draw(board)
    for index, role in enumerate(roles):
        x, y = (index % 4) * 280, (index // 4) * 240 + 25
        with Image.open(directory / f'u-{role}.webp') as image:
            image = image.convert('RGBA')
            reduced = image.resize((round(image.width * 200 / image.height), 200), Image.LANCZOS)
            board.paste(reduced, (x + 27, y), reduced)
        labels.text((x + 4, y - 17), role, fill='white')
        for tick in range(0, 513, 25):
            line = y + round(tick * 200 / 512)
            labels.line((x + 17, line, x + 25, line), fill='white')
            if tick % 50 == 0:
                labels.text((x + 1, line - 4), str(tick), fill='white')
    path = directory / 'standing-scale-rulers.jpg'
    board.save(path, quality=95)
    return path


LANDMARK_REQUEST = """Image 3 shows the exact idle and the flagged standing crops with native pixel rulers.
Add "anatomy" to the JSON, a dictionary by each role label including "idle".
For every role report "head_y": [lowest, highest possible y at the top of the skull under hair,
excluding raised gear, long ears, horns and hat], "ground_y": [lowest, highest possible y at the
supporting sole], "same_body": true if the visible body proportions agree with idle, and
"standing": true only for an upright standing figure whose head-to-ground span is comparable.
Report conservative bounds using the ruler, not exact guesses. Use null when a landmark is
obscured, ambiguous, or does not exist. Review groundedness for the flagged poses as well."""


def interval(value):
    if not isinstance(value, list) or len(value) != 2:
        return None
    if not all(type(x) in (int, float) and isfinite(x) and 0 <= x <= 512 for x in value):
        return None
    lo, hi = value
    return (lo, hi) if lo < hi else None


def span(read):
    if not isinstance(read, dict) or read.get('same_body') is not True or read.get('standing') is not True:
        return None
    head, ground = interval(read.get('head_y')), interval(read.get('ground_y'))
    if not head or not ground or ground[0] <= head[1]:
        return None
    return (ground[0] - head[1], ground[1] - head[0])


def decision(read, roles, band):
    """Confirm only if the entire plausible ratio interval fits the design band."""
    anatomy = read.get('anatomy') if isinstance(read, dict) else None
    idle = span(anatomy.get('idle')) if isinstance(anatomy, dict) else None
    ratios = {}
    for role in roles:
        target = span(anatomy.get(role)) if isinstance(anatomy, dict) else None
        ratios[role] = [100 * target[0] / idle[1], 100 * target[1] / idle[0]] if idle and target else None
    accepted = all(ratio is not None and band[0] <= ratio[0] <= ratio[1] <= band[1] for ratio in ratios.values())
    return {'ratios_percent': ratios, 'accepted': accepted}
