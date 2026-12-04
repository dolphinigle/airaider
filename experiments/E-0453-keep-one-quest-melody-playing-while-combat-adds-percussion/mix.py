"""Build two synchronized buses from the original Lurking Layers LOOP WAVs."""
from pathlib import Path
import argparse
import subprocess

HERE = Path(__file__).resolve().parent
BEDS = {
    'melody': {'1': 0.85, '2': 0.65, 'Strings_Melody_1_Low': 1.45, 'Strings_Melody_2': 0.70},
    'combat': {'3': 1.0, '4': 0.88, 'Horns_Melody': 0.68, 'Strings_Melody_1': 0.50},
}

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stems', type=Path, help='Folder containing LOOP_Enter_The_Tomb_Layer_*.wav')
    args = parser.parse_args()
    for bus, stems in BEDS.items():
        inputs = []
        for name in stems:
            inputs += ['-i', str(args.stems / f'LOOP_Enter_The_Tomb_Layer_{name}.wav')]
        weights = ' '.join(map(str, stems.values()))
        subprocess.run(['ffmpeg','-v','error','-nostdin','-y', *inputs,
                        '-filter_complex', f"amix=inputs={len(stems)}:duration=shortest:normalize=0:weights='{weights}'",
                        '-map_metadata','-1','-metadata','artist=Imperial Dawn Audio','-metadata','license=CC0',
                        '-c:a','libvorbis','-q:a','7', str(HERE/'samples'/f'{bus}.ogg')], check=True)
