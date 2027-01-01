"""What every converter shares: how a key is made, and how rows, words and balance numbers are written. See README.md."""
import collections
import functools
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
CONTENT = REPO / 'v6' / 'content'
DESIGN = REPO / 'docs' / 'design'


def stop(why):
    """A converter never guesses: what it doesn't know ends it."""
    sys.exit(f'{Path(sys.argv[0]).name}: {why}')


def key(name):
    """Salt Scrub -> salt-scrub, Hunter's Lodge -> hunter-s-lodge. A key never changes again."""
    made = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
    return made or stop(f'no key can be made of {name!r}')


def experiment(number):
    """The folder of an experiment by its number: E-0648."""
    found = list((REPO / 'experiments').glob(f'{number}-*'))
    return found[0] if len(found) == 1 else stop(f'{number} is no folder, or several')


def decorations_won_by(kind):
    """The name of each goal, or achievement, and the decoration it wins."""
    of_assets = json.loads((REPO.parent / 'assets' / 'v6/decorations/decorations.json').read_text())
    return {one['from']['name']: name for name, one in of_assets.items() if one['from']['kind'] == kind}


def v5():
    """What v5 said of itself, with the paper's numbers in it (v5/README.md)."""
    return json.loads((HERE / 'v5' / 'lists.json').read_text())


def hundredths(number):
    return round(number * 100)


def share(number):
    """1 is 100%, kept in hundred-thousandths."""
    return round(number * 100_000)


def star(number):
    """3 or 3.5, never 3.0."""
    return int(number) if float(number).is_integer() else float(number)


def without_empty(row, may_be_empty=()):
    """A field that says nothing isn't written: the type knows what it then is. But for those it must have. Nought says something."""
    return {field: value for field, value in row.items() if field in may_be_empty or not (value is None or value is False or value in ([], {}))}


def content_rows(path):
    text = (CONTENT / path).read_text()
    return [json.loads(line) for line in text.splitlines()] if path.endswith('.jsonl') else json.loads(text)


def write_rows(path, rows, expect, may_be_empty=()):
    """The whole file anew: a row a line, sorted by key, the same bytes each time."""
    keys = [row['key'] for row in rows]
    twice = sorted(one for one, count in collections.Counter(keys).items() if count > 1)
    if twice:
        stop(f'{path}: twice {twice}')
    if len(rows) != expect:
        stop(f'{path}: {len(rows)} rows, not {expect}')
    lines = [json.dumps(without_empty(row, may_be_empty), ensure_ascii=False) for row in sorted(rows, key=lambda row: row['key'])]
    is_long = path.endswith('.jsonl')
    _write(CONTENT / path, '\n'.join(lines) + '\n' if is_long else '[\n  ' + ',\n  '.join(lines) + '\n]\n')
    print(f'{len(rows):6} {path}')


def write_words(path, words):
    """{"bread": {"name": "Bread"}}: what the player reads, by key."""
    lines = [f'  {json.dumps(one)}: {json.dumps(straight(says), ensure_ascii=False)}' for one, says in sorted(words.items())]
    _write(CONTENT / 'text' / 'en' / path, '{\n' + ',\n'.join(lines) + '\n}\n')


@functools.cache
def _sounds():
    return {row['key'] for row in json.loads((CONTENT / 'sound' / 'sounds.json').read_text())}


def sound(part, name):
    """The key of a sound the game has: ('ambience', 'waves on a shore') -> ambience/waves-on-a-shore. No name is silence."""
    if not name:
        return None
    made = f'{part}/{key(name)}' if part else key(name)
    return made if made in _sounds() else stop(f'there is no sound {made}')


def write_balance(kind, numbers):
    """The numbers of one kind of rows, in place of those it had: {"stock/goods/bread": {"worth": 19000}}."""
    file = CONTENT / 'balance.json'
    all_numbers = json.loads(file.read_text()) if file.exists() else {}
    kept = {row: fields for row, fields in all_numbers.items() if not row.startswith(f'{kind}/')}
    kept.update({f'{kind}/{one}': fields for one, fields in numbers.items()})
    lines = [f'  {json.dumps(row)}: {json.dumps(fields)}' for row, fields in sorted(kept.items())]
    _write(file, '{\n' + ',\n'.join(lines) + '\n}\n')


def straight(says):
    """Apostrophes and quotation marks are straight in the texts of the game."""
    if isinstance(says, dict):
        return {field: straight(text) for field, text in says.items()}
    if isinstance(says, list):
        return [straight(text) for text in says]
    return says.translate(str.maketrans('’‘“”', '\'\'""'))


def _write(file, text):
    file.parent.mkdir(parents=True, exist_ok=True)
    file.write_text(text)


def said(name, **fields):
    """One word of the game's languages, with what it needs: {"SeasonIs": {"season": "autumn"}}."""
    return {name: fields}


def told(fact, **fields):
    """A fact that was just told. A field inside another: quest__difficulty."""
    return said('Told', fact=fact, **{field.replace('__', '.'): value for field, value in fields.items()})


def at_least(number):
    return {'atLeast': number}
