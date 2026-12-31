#!/usr/bin/env python3
"""The people's names (E-0418, its names-spec.md): content/units/names.json, a row a list: given names of men and women and family names;
content/units/heritages.json: which lists a human face takes its name from (Units.md step 16).

The human lists are real names. Those of the other five peoples come from the accepted generator, run once until it brought nothing new
(E-0418 scripts/made-lists.mts); a list has several sources there, each with its share of the people named.
"""
import json

from rows import HERE, experiment, stop, write_rows

NAMES = json.loads((HERE / "names/people-names.json").read_text())
WHOLE = 100_000
KINDS = {"man": "men", "woman": "women"}


def given(lists, name, kind):
    """The sources of the given names, each with its share in hundred-thousandths."""
    if not (made := lists / f"made/{name}-{kind}.json").exists():
        return [{"share": WHOLE, "names": json.loads((lists / f"{name}-{kind}.json").read_text())}]
    sources = [{"share": round(source["share"] * WHOLE), "names": source["names"]} for source in json.loads(made.read_text())]
    if sum(source["share"] for source in sources) != WHOLE:
        stop(f"the shares of {made.name} don't make a whole")
    return sources


def main():
    lists = experiment("E-0418") / "lists"
    rows, human = [], {}
    for name, row in NAMES["lists"].items():
        family = json.loads((lists / f"{row['file']}-family.json").read_text())
        rows.append({"key": name, "people": row["people"],
                     "given": {gender: given(lists, row["file"], kind) for gender, kind in KINDS.items()}, "family": sorted(family)})
        for gender, sources in rows[-1]["given"].items():
            names = [one for source in sources for one in source["names"]]
            if len(set(names)) != len(names) or not all(one.isalpha() and one[0].isupper() for one in names):
                stop(f"{name}, {gender}: a name twice, or not one plain word")
            for source in sources:
                source["names"] = sorted(source["names"])
            if row["file"] != name:  # a list of real names
                human |= {one: name for one in names}
    for row in rows:
        for gender, sources in row["given"].items():
            if strange := [one for source in sources for one in source["names"] if human.get(one, row["key"]) != row["key"]]:
                stop(f"{row['key']}, {gender}: human names {strange[:5]}")
    write_rows("units/names.json", rows, expect=16)
    write_rows("units/heritages.json", [{"key": heritage, **of} for heritage, of in NAMES["heritages"].items()], expect=13)
    for row in rows:
        print(f"  {row['key']}: {', '.join(str(sum(len(s['names']) for s in row['given'][g])) for g in KINDS)}, family {len(row['family'])}")


if __name__ == "__main__":
    main()
