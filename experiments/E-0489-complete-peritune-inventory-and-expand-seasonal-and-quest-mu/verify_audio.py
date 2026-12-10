"""Verify the candidate, reusing full-file measurements only for matching bytes.

New masters were fully decoded/measured by prepare.master. Unchanged older
masters may reuse E-0464's verified measurements, gated by SHA-256. Anything
else is decoded afresh. Every distinct battle entrance is measured here.
"""
from collections import Counter
import json
import re

import build
from inventory import RAW, ROOT


def main():
    prepare = build.prepare
    prepare.MUSIC = build.RELEASE
    prepare.AUDIO = build.RELEASE / "audio"
    prepare.CATALOG = build.RELEASE / "library.json"
    catalog = prepare.load_catalog()
    assert (prepare.MUSIC / "CREDITS.txt").read_text() == prepare.release_credits(catalog)
    tracks = list(prepare.all_tracks(catalog))
    assert {p.stem for p in prepare.AUDIO.glob("*.ogg")} == {t["id"] for t in tracks}
    prior = next((ROOT / "experiments").glob("E-0464*")) / "raw"
    old_hashes = {r["sha256"] for r in json.loads((prior / "fingerprint-masters.json").read_text())}
    old_levels = {}
    for line in (prior / "final-audio.log").read_text().splitlines():
        match = re.fullmatch(r"(.+)\.ogg: ([0-9.]+)s, (-?[0-9.]+) LUFS, (-?[0-9.]+) dBTP", line)
        if match:
            name, duration, lufs, peak = match.groups()
            old_levels[name] = (float(lufs), float(peak), float(duration))
    battles = {p["battle"]["id"] for p in catalog["quest"]}
    results = []
    for track in tracks:
        path = prepare.AUDIO / (track["id"] + ".ogg")
        digest = prepare.digest(path)
        receipt_path = RAW / "masters" / (track["id"] + ".json")
        if receipt_path.exists():
            saved = json.loads(receipt_path.read_text())
            assert saved["master_sha256"] == digest and saved["track"] == {k: v for k, v in track.items() if k != "seasons"}
            measured = saved["lufs"], saved["peak_dbtp"], saved["duration"]
            origin = "E-0489 full master decode"
            header = prepare.ffmpeg(["-i", str(path), "-t", "0", "-f", "null", "-"]).split("Stream mapping:", 1)[0]
            assert "Audio: vorbis, 48000 Hz, stereo" in header, header
            tags = {k.casefold(): v.strip() for k, v in re.findall(
                r"^\s*(title|artist|license)\s*:\s*(.*?)$", header, re.M | re.I)}
            assert tags == {k: track[k] for k in ("title", "artist", "license")}, tags
        elif digest in old_hashes and track["id"] in old_levels:
            measured = old_levels[track["id"]]
            origin = "E-0464 full decode, identical SHA-256"
        else:
            measured = prepare.levels(path, verify_format=True)
            origin = "fresh full decode"
        target = prepare.target_loudness(track, track["id"] in battles)
        prepare.validate_master(path, measured, target, track.get("clip_seconds"))
        assert 0 <= track.get("entry_seconds", 0) < measured[2] - 1
        if track["id"] in battles:
            prepare.check_battle_entry(path, track.get("entry_seconds", 0))
        results.append({"id": track["id"], "sha256": digest, "lufs": measured[0],
                        "peak_dbtp": measured[1], "duration": measured[2], "verification": origin})
        print(track["id"], origin, flush=True)
    assert len({r["sha256"] for r in results}) == len(results)
    (RAW / "audio-verification.json").write_text(json.dumps(results, indent=2) + "\n")
    print("PASS", len(results), "unique recordings;", len(battles), "battle entrances;", dict(Counter(r["verification"] for r in results)), flush=True)


if __name__ == "__main__":
    main()
