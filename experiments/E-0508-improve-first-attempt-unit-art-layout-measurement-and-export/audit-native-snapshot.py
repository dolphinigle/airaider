"""Summarize contact locations and retained guide pixels in the frozen E-0506 cohort."""
from collections import Counter
import json
from pathlib import Path

import numpy as np
from PIL import Image


REPO = Path(__file__).resolve().parents[2]
LEDGER = next((REPO / 'experiments').glob('E-0506-*')) / 'raw' / 'hold-diagnosis-1800-utc.json'


def main():
    ledger = json.loads(LEDGER.read_text())
    contacts = Counter()
    guide_sides = Counter()
    sheet_holds = []
    splash_holds = []
    for row in ledger['looks']:
        if row.get('hold_group') != 'native layout/alpha':
            continue
        directory = REPO / row['work']
        report = json.loads((directory / 'report.json').read_text())
        stages = report['checks']
        for role, frame in stages['frames'].items():
            if not (frame.get('pass') or frame.get('empty')):
                contacts.update(f'{role}-{edge}' for edge, count in frame['edges_px'].items() if edge != 'bottom' and count)
        sides = [side for side, percent in stages['border_cyan_pct'].items() if percent > 10]
        if sides:
            guide_sides.update(sides)
            guides = report['outer_guides']
            sheet_holds.append({'id': row['look'], 'sides': sides, 'raw_bottom_cyan_percent': guides['original_border_cyan_pct']['bottom'],
                                'held_bottom_cyan_percent': stages['border_cyan_pct']['bottom'],
                                'protected_near_foreground_pixels': guides['protected_pixels']})
        splash = stages['splash']['splash']
        if not splash['pass']:
            left_panel_width = stages['splash']['separator_px'][0]
            with Image.open(directory / 'splash.png') as native:
                alpha = np.asarray(native.getchannel('A'))[:, :left_panel_width]
                outer_edges = {'left': alpha[:, :2], 'right': alpha[:, -2:], 'top': alpha[:2], 'bottom': alpha[-2:]}
                splash_holds.append({'id': row['look'], 'edges_px': splash['edges_px'], 'source_max_at_hit': {
                    side: int(outer_edges[side].max()) for side, count in splash['edges_px'].items() if count > 3
                }})
    print(json.dumps({'frame_contacts_by_role_and_side': contacts.most_common(),
                      'guide_sides': guide_sides, 'outer_guide_holds': sheet_holds,
                      'splash_contact_holds': splash_holds}, indent=2))


if __name__ == '__main__':
    main()
