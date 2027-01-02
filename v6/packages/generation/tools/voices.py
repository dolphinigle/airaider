#!/usr/bin/env python3
"""Takes who each archetype and disposition is, how they talk and their six lines out of docs/design/archetypes.md into texts/voices.json.
Nothing is written here: the page is the one place. --check only says whether the file is as the page."""
import json, pathlib, re, sys

here = pathlib.Path(__file__).resolve().parents[1]
v6 = here.parents[1]
page = (v6.parent / 'docs/design/archetypes.md').read_text()
keys = {name: {row['key'] for row in json.loads((v6 / f'content/units/{name}.json').read_text())} for name in ('archetypes', 'dispositions')}
# Some names are both: an archetype, and how a thrall bears it. The thralls have their own sections.
held = page.index('\n## Thralls: ')
voices = {'archetypes': {}, 'dispositions': {}}
for entry in re.finditer(r'^### (.+?)\n(.*?)(?=^#{2,3} |\Z)', page, re.M | re.S):
    head, body = entry.groups()
    group = voices['dispositions' if entry.start() > held else 'archetypes']
    key = re.sub(r'[^a-z0-9]+', '-', re.sub(r'\s*\(.*\)$', '', head).lower()).strip('-')
    who, talks = (re.search(rf'^\*\*{part}:\*\* (.+)$', body, re.M) for part in ('Who', 'Talks'))
    assert who and talks and key not in group, head
    group[key] = {'who': who[1].strip(), 'talks': talks[1].strip(), 'lines': re.findall(r'^- [^:\n]+: "(.+)"$', body, re.M)}
for name, group in voices.items(): assert keys[name] == group.keys(), (name, sorted(keys[name] ^ group.keys()))
text = json.dumps({name: dict(sorted(group.items())) for name, group in voices.items()}, ensure_ascii=False, indent=1) + '\n'
at = here / 'texts/voices.json'
if '--check' in sys.argv:
    sys.exit(0 if at.exists() and at.read_text() == text else 'texts/voices.json is not what docs/design/archetypes.md says: run tools/voices.py')
at.write_text(text)
print({name: len(group) for name, group in voices.items()})
