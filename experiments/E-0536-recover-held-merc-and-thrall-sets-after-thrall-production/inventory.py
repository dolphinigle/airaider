"""Read-only recovery roster. The runner freezes jobs() only after the final game install."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
RAW = next(HERE.parent.glob("E-0508-*/raw")).resolve()
MERC = RAW / "fresh-production-v5/work"
PILOT = RAW / "fresh-thrall-pilot-v1"
BULK = RAW / "fresh-thrall-production-v2"
COOKING = "thrall/catkin-woman/thrall-cooking-5"
MERC_SHA = "02aa0850a4edc3c37c7f557bab927396a2fa3b8922c7f61109dc0f8df684e3a6"
PILOT_SHA = "3e78a9a8f4d483e1828a71dcc283ce34e967449b4afa3165e272aedcc5f3d261"
BULK_SHA = "51562b27e7c6f244b5cd5276f730dc2091026b051927d1f4479dfe9c5101b5db"
EXCLUSION_SHA = "1838204457ecc0aedceee304f4927e4b2d86c5d185a230d5b34cd218143a929f"


def read(path, expected=None):
    data = path.read_bytes()
    if expected and sha256(data).hexdigest() != expected:
        raise ValueError(f"Receipt changed: {path}")
    return json.loads(data)


def card(root, key, priority, stage=None):
    source = root / key
    data = (source / "result.json").read_bytes()
    result = json.loads(data)
    if (result.get("look") != key or (stage and result["stage"] != stage)
            or (key != COOKING and not result["stage"].endswith("hold"))):
        raise ValueError(f"Expected an original hold for {key}")
    job = dict(key=key, priority=priority, stage=result["stage"], source=str(source),
               sha256=sha256(data).hexdigest())
    if key == COOKING:
        audit = root / "installation-exclusions.json"
        exclusion = read(audit, EXCLUSION_SHA)["excluded"][key.split("/", 1)[1]]
        job.update(stage="retained key hold", exclusion=exclusion, exclusion_sha256=EXCLUSION_SHA)
    return job


def merc_jobs():
    keys = read(RAW / "fresh-production-v10/capture.json", MERC_SHA)["keys"]
    installed = read(MERC / "publication.json",
                     "4958845175897fece49725163272879eceffc7ecc5faa9775f36b8c5f3fc2d92")
    passed = {"merc/" + key for key in installed["merc"]["verified"]}
    if len(set(keys)) != 1620 or len(passed) != 958 or not passed <= set(keys):
        raise ValueError("Original merc cohort differs from the publication receipt")
    rows = [card(MERC, key, int("/intimidation-" not in key)) for key in keys if key not in passed]
    if Counter(x["priority"] for x in rows) != {0: 17, 1: 645}:
        raise ValueError("Expected 17 Intimidation and 645 other merc holds")
    return rows


def thrall_jobs(run, digest):
    keys = read(run / "capture.json", digest)["keys"]
    final = read(run / "finished.json")
    install = read(run / "work/installation.json")
    if (final["state"] != "complete" or final["finished"] != len(keys)
            or final["capture_sha256"] != digest or install["capture_sha256"] != digest
            or set(final["results"]) != set(keys)):
        raise ValueError("Thrall completion is not bound to the expected cohort")
    installed = {"thrall/" + key for key in install["verified"]}
    passed = {k for k, row in final["results"].items() if row["stage"] == "verified"}
    excluded = {COOKING} if digest == PILOT_SHA else set()
    if installed != passed - excluded or passed - installed != excluded:
        raise ValueError("Unreconciled game installs or exclusions")
    return [card(run / "work", k, 2, final["results"][k]["stage"]) for k in keys if k not in installed]


def jobs():
    thralls = thrall_jobs(BULK, BULK_SHA)
    roster = merc_jobs() + thrall_jobs(PILOT, PILOT_SHA) + thralls
    if len({job["key"] for job in roster}) != len(roster):
        raise ValueError("Overlapping recovery jobs")
    return sorted(roster, key=lambda job: (job["priority"], job["key"]))


if __name__ == "__main__":
    for label, rows in (("merc", merc_jobs()), ("pilot", thrall_jobs(PILOT, PILOT_SHA))):
        print(label, len(rows), Counter(row["stage"] for row in rows))
        if label == "merc":
            print("Intimidation", [row["key"] for row in rows if not row["priority"]])
    if (BULK / "finished.json").exists():
        print("Total", len(jobs()))
    else:
        print("Waiting for final bulk results and installation")
