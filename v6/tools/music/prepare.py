"""Prepare full offline masters and check the packaged v6 music catalog."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[3]
MUSIC = ROOT / "v6/apps/game/music"
AUDIO = MUSIC / "audio"
CATALOG = MUSIC / "library.json"
CACHE = Path.home() / "airaider-assets/v6/music-sources"
SEASONS = ("spring", "summer", "autumn", "winter")
STEMS = ("Acoustic_Guitar_Left", "Acoustic_Guitar_Right", "Lead_Guitar_A", "Lead_Guitar_B")
# Original performances in the same order as STEMS. See E-0444 for the approved excerpt.
QUARTET = {
    "spring": (1, .52, .46, 0), "summer": (.97, .95, .77, .71),
    "autumn": (.52, .94, .25, .87), "winter": (.82, 0, .43, 0),
}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def load_catalog():
    catalog = json.loads(CATALOG.read_text())
    tracks = catalog["hold"] + catalog["battle"]
    for key in ("id", "download", "source_sha256"):
        if len({t[key] for t in tracks}) != len(tracks):
            raise ValueError(f"Duplicate {key}")
    works = {(t["artist"].casefold(), t["title"].casefold()) for t in tracks}
    if len(works) != len(tracks):
        raise ValueError("A composition appears more than once")
    if len(catalog["hold"]) < 20:
        raise ValueError("The base needs at least twenty distinct works")
    for t in tracks:
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", t["id"]):
            raise ValueError(f"Invalid track ID {t['id']}")
        if not all(t.get(k) for k in ("artist", "title", "source", "download", "license")):
            raise ValueError(f"Missing provenance for {t['id']}")
        if t["license"] not in ("CC BY 3.0", "CC BY 4.0", "CC0 1.0"):
            raise ValueError(f"Add terms and credit handling for {t['license']}")
        if set(t.get("seasons", [])) - set(SEASONS):
            raise ValueError(f"Unknown season in {t['id']}")
        if t.get("seasonal_mixes") and t["id"] != "guitar-quartet":
            raise ValueError("A new seasonal work needs its own stem recipe")
    return catalog


def get_source(track, cache):
    cache.mkdir(parents=True, exist_ok=True)
    ext = ".zip" if track.get("seasonal_mixes") else ".mp3"
    path = cache / (track["id"] + ext)
    if not path.is_file():
        request = urllib.request.Request(track["download"], headers={
            "User-Agent": "Mozilla/5.0", "Referer": track["source"]})
        with tempfile.NamedTemporaryFile(dir=cache, delete=False) as tmp:
            pending = Path(tmp.name)
        try:
            with urllib.request.urlopen(request, timeout=120) as response, pending.open("wb") as output:
                shutil.copyfileobj(response, output)
            if digest(pending) != track["source_sha256"]:
                raise ValueError(f"Downloaded source differs for {track['id']}")
            pending.replace(path)
        finally:
            pending.unlink(missing_ok=True)
    if digest(path) != track["source_sha256"]:
        raise ValueError(f"Cached source differs for {track['id']}")
    return path


def ffmpeg(args):
    return subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-nostats", "-xerror", "-y", *args],
                          check=True, capture_output=True, text=True).stderr


def levels(path, verify_format=False):
    log = ffmpeg(["-i", str(path), "-af", "ebur128=peak=true:framelog=verbose", "-f", "null", "-"])
    if verify_format and "Audio: vorbis, 48000 Hz, stereo" not in log.split("Stream mapping:", 1)[0]:
        raise ValueError(f"Expected 48 kHz stereo Vorbis: {path}")
    summary = log.rsplit("Summary:", 1)[-1]
    loudness = float(re.search(r"I:\s+(\S+) LUFS", summary)[1])
    peak = float(re.search(r"Peak:\s+(\S+) dBFS", summary)[1])
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log).groups()
    return loudness, peak, int(h) * 3600 + int(m) * 60 + float(s)


def quartet_source(archive, season, temp):
    args = []
    with zipfile.ZipFile(archive) as z:
        for name in STEMS:
            stem = temp / f"Guitar_Quartet_{name}.flac"
            if not stem.exists():
                stem.write_bytes(z.read(stem.name))
            args.extend(["-i", str(stem)])
    weights = " ".join(str(x) for x in QUARTET[season])
    mix = f"amix=inputs=4:normalize=0:weights='{weights}'"
    if season == "winter":
        mix += ",pan=stereo|c0=0.675*c0+0.325*c1|c1=0.325*c0+0.675*c1"
    master = temp / "quartet.wav"
    ffmpeg([*args, "-filter_complex", mix, "-c:a", "pcm_f32le", str(master)])
    return master


def outputs(track):
    if track.get("seasonal_mixes"):
        return [(s, AUDIO / f"{track['id']}-{s}.ogg") for s in SEASONS]
    return [(None, AUDIO / (track["id"] + ".ogg"))]


def master(track, cache):
    source = get_source(track, cache)
    AUDIO.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=AUDIO) as tmp:
        temp = Path(tmp)
        destinations = outputs(track)
        for season, output in destinations:
            original = quartet_source(source, season, temp) if season else source
            loudness, peak, _ = levels(original)
            target = -21 if season == "winter" else -19
            # Retain existing dynamics. Reserve headroom before lossy encoding.
            gain = min(target - loudness, -2.0 - peak)
            pending = temp / output.name
            ffmpeg(["-i", str(original), "-map", "0:a:0", "-map_metadata", "-1",
                    "-af", f"volume={gain:.4f}dB", "-ar", "48000", "-ac", "2",
                    "-c:a", "libvorbis", "-q:a", "5.5", "-metadata", f"title={track['title']}",
                    "-metadata", f"artist={track['artist']}", "-metadata", f"license={track['license']}",
                    str(pending)])
            check_master(pending, season)
        for _, output in destinations:
            (temp / output.name).replace(output)
            print(output.name, flush=True)


def check_master(path, season):
    loudness, peak, duration = levels(path, verify_format=True)
    target = -21 if season == "winter" else -19
    if not all(map(math.isfinite, (loudness, peak, duration))) or abs(loudness - target) > 3 or peak > -0.9 or duration < 30:
        raise ValueError(f"{path.name}: {duration:.2f}s, {loudness} LUFS, {peak} dBTP")
    return loudness, peak, duration


def check(catalog):
    roster = json.loads((ROOT / "docs/design/location-coverage.json").read_text())
    terrains = {t["slug"] for t in roster["locationTypes"]}
    sites = {t["id"] for t in roster["locations"]}
    mapped = [t["location"] for t in catalog["battle"]]
    if len(mapped) != len(set(mapped)) or not terrains.issubset(mapped) or set(mapped) - terrains - sites:
        raise ValueError(f"Check missing, repeated or unknown combat locations: {mapped}")
    expected = set()
    for track in catalog["hold"] + catalog["battle"]:
        for season, path in outputs(track):
            if path.name in expected:
                raise ValueError(f"Two entries share {path.name}")
            expected.add(path.name)
            loudness, peak, duration = check_master(path, season)
            if not 0 <= track.get("entry_seconds", 0) < duration - 1:
                raise ValueError(f"Entry point outside {path.name}")
            print(f"{path.name}: {duration:.2f}s, {loudness:.1f} LUFS, {peak:.1f} dBTP")
    if expected != {p.name for p in AUDIO.glob("*.ogg")}:
        raise ValueError("Unexpected music files")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("master", "check"))
    parser.add_argument("ids", nargs="*")
    parser.add_argument("--cache", type=Path, default=CACHE)
    args = parser.parse_args()
    library = load_catalog()
    if args.action == "check":
        check(library)
    else:
        tracks = {t["id"]: t for t in library["hold"] + library["battle"]}
        for track_id in args.ids or tracks:
            master(tracks[track_id], args.cache)
