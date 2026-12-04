"""Build both listening reels from the source files listed in the record."""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
SAMPLES = ROOT / "samples"
RATE = 44100


def excerpt(path, start, duration):
    command = ["ffmpeg", "-v", "error", "-ss", str(start), "-i", str(path),
               "-t", str(duration), "-ar", str(RATE), "-ac", "2", "-f", "f32le", "-"]
    return np.frombuffer(subprocess.check_output(command), dtype="<f4").reshape(-1, 2)


def finish(clip, target_db, fade_out):
    rms = np.sqrt(np.mean(clip ** 2))
    gain = min(10 ** (target_db / 20) / rms, 0.87 / np.abs(clip).max())
    audio = clip * gain
    for edge, ramp in [(audio[:RATE // 8], (0, 1)), (audio[-int(RATE * fade_out):], (1, 0))]:
        edge *= np.linspace(*ramp, len(edge))[:, None]
    return audio


def encode(name, clips):
    audio = np.concatenate(clips).astype("<f4")
    path = SAMPLES / (name + ".mp3")
    command = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
               "-i", "-", "-codec:a", "libmp3lame", "-b:a", "192k", str(path)]
    subprocess.run(command, input=audio.tobytes(), check=True)


def seasonal_reel():
    bar = 4 * 60 / 92
    names = ["Acoustic_Guitar_Left", "Acoustic_Guitar_Right", "Lead_Guitar_A", "Lead_Guitar_B"]
    # All four players are active here. Keep the same eight bars in each mix.
    parts = [excerpt(RAW / f"Guitar_Quartet_{name}.flac", 20 * bar, 8 * bar) for name in names]
    mixes = [
        [1.00, 0.52, 0.46, 0.00],  # Spring, brighter picked bed and first lead.
        [0.97, 0.95, 0.77, 0.71],  # Summer, both leads in conversation.
        [0.52, 0.94, 0.25, 0.87],  # Autumn, the answering lead moves forward.
        [0.82, 0.00, 0.43, 0.00],  # Winter, intimate duet, closer to the centre.
    ]
    clips = []
    for index, gains in enumerate(mixes):
        mix = sum(part * gain for part, gain in zip(parts, gains))
        if index == 3:
            mix = mix.mean(axis=1, keepdims=True) * 0.65 + mix * 0.35
        clips.append(finish(mix, [-20, -18, -19, -22][index], 0.55))
    encode("home-through-four-seasons", clips)


def rotation_reel():
    starts = [52, 24, 26, 25, 22, 46, 48, 15, 30, 28, 30, 20]
    tracks = json.loads((ROOT / "tracks.json").read_text())
    clips = []
    for index, (track, start) in enumerate(zip(tracks, starts, strict=True)):
        audio = excerpt(RAW / f"{index:02}.mp3", start, 15)
        if len(audio) != RATE * 15:
            raise ValueError(f"Short excerpt for {track['title']}")
        clips.append(finish(audio, -19, 0.8))
    encode("twelve-hold-tracks", clips)


if __name__ == "__main__":
    SAMPLES.mkdir(exist_ok=True)
    seasonal_reel()
    rotation_reel()
