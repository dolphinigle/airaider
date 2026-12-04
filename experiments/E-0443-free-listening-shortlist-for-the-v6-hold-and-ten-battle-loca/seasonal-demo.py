"""Render four readings of the first four bars of Will Carpenter's CC0 Castle Town."""
import argparse
import wave

import mido
import numpy as np
from tinysoundfont import Synth

RATE = 44100
# Lead, answering line, bass. Tuples give GM patch, semitone shift, velocity scale.
SEASONS = [
    ("Spring", 102, [(24, 0, 0.95), (73, 0, 0.50), (45, 0, 0.60)]),
    ("Summer", 114, [(25, 0, 0.96), (40, 0, 0.65), (32, 0, 0.76)]),
    ("Autumn", 88, [(41, -12, 0.88), (24, 0, 0.52), (42, -12, 0.50)]),
    ("Winter", 74, [(24, -12, 0.74), None, None]),
]


def excerpt(score, font, bpm, parts):
    synth = Synth(samplerate=RATE, gain=-8)
    bank = synth.sfload(font)
    stop = score.ticks_per_beat * 16
    events = []
    for channel, (track, part) in enumerate(zip(score.tracks, parts)):
        if part is None:
            continue
        patch, shift, level = part
        synth.program_select(channel, bank, 0, patch)
        tick = 0
        for msg in track:
            tick += msg.time
            if tick >= stop:
                break
            if msg.type in ("note_on", "note_off"):
                velocity = round(msg.velocity * level) if msg.type == "note_on" else 0
                events.append((tick, channel, msg.note + shift, velocity))
    samples = []
    cursor = 0
    for tick, channel, note, velocity in sorted(events + [(stop, -1, 0, 0)]):
        frame = round(tick * 60 * RATE / (score.ticks_per_beat * bpm))
        if frame > cursor:
            samples.append(synth.generate(frame - cursor))
        cursor = frame
        if channel < 0:
            synth.notes_off()
        elif velocity:
            synth.noteon(channel, note, velocity)
        else:
            synth.noteoff(channel, note)
    samples.append(synth.generate(RATE))
    audio = np.frombuffer(b''.join(samples), dtype=np.float32).reshape(-1, 2).copy()
    audio[-RATE:] *= np.linspace(1, 0, RATE)[:, None]
    return audio


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("midi", "soundfont", "output_wav"):
        parser.add_argument(arg)
    args = parser.parse_args()
    score = mido.MidiFile(args.midi)
    segments = []
    for season, bpm, parts in SEASONS:
        print(season, round(sum(map(len, segments)) / RATE, 1))
        segments.extend([excerpt(score, args.soundfont, bpm, parts), np.zeros((RATE // 2, 2))])
    montage = np.concatenate(segments)
    with wave.open(args.output_wav, "wb") as output:
        output.setparams((2, 2, RATE, 0, 'NONE', 'not compressed'))
        output.writeframes((montage * (27000 / np.abs(montage).max())).astype('<i2').tobytes())
