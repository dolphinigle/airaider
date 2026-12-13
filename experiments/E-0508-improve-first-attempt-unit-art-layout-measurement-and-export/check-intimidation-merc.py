"""Check additive merc catalog admission and scheduling without providers."""

from importlib import import_module
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

extra = import_module('intimidation-merc')


def rejects(before, after):
    try:
        extra.priority_keys(before, after)
    except ValueError:
        return
    raise AssertionError('An invalid catalog extension was accepted')


def main():
    catalog = extra.read(extra.OLD_SOURCE / extra.CATALOG)
    races = sorted({key.split('/', 1)[0].rsplit('-', 1)[0] for key in catalog})
    assert len(races) == 9
    look = {'skill': 'Intimidation', 'legacyKey': None, 'vignette': 'a short row of watch bells',
            'archetypes': ['Menacing']}
    additions = {f'{race}-woman/intimidation-test-{i}': {**look, 'race': 'catfolk' if race == 'catkin' else race}
                 for i in range(1, 6) for race in races}
    revised = {**catalog, **additions}
    keys = extra.priority_keys(catalog, revised)
    assert keys == [f'merc/{key}' for key in additions]
    changed = next(iter(catalog))
    rejects(catalog, {**revised, changed: {**revised[changed], 'name': 'Changed existing row'}})
    missing = next(iter(additions))
    rejects(catalog, {key: row for key, row in revised.items() if key != missing})
    rejects(catalog, {**revised, missing: {**revised[missing], 'skill': 'Leadership'}})
    rejects(catalog, {**revised, missing: {**revised[missing], 'legacyKey': 'previously complete'}})
    with patch.object(extra.fresh, 'committed_file', side_effect=[json.dumps(catalog), json.dumps(revised)]):
        fixed = {**revised, missing: {**revised[missing], 'bodyDescription': 'A sentence with punctuation.'}}
        assert extra.approved_priority(fixed) == keys

    old = extra.fresh.check_plan(extra.PREVIOUS_SHA)
    assert set(keys).isdisjoint(old['keys'])
    shards = extra.policy.shards([*keys[1:], *old['keys']])
    assert len(shards) == 4
    for sequence in shards.values():
        first_old = next(idx for idx, key in enumerate(sequence) if key in old['keys'])
        assert all(key in keys for key in sequence[:first_old])
        assert all(key in old['keys'] for key in sequence[first_old:])
    rows = extra.RENDER_INDEX(('merc',))
    with TemporaryDirectory() as temp:
        index = Path(temp) / extra.INDEX.name
        first_new = keys[0].removeprefix('merc/')
        extra.once(index, [{'kind': 'merc', 'id': first_new}])
        with patch.object(extra, 'INDEX', index):
            combined = extra.render_index(('merc',))
            assert list(combined) == [*rows, ('merc', first_new)]
            assert {key: combined[key] for key in rows} == rows
        index.unlink()
        extra.once(index, [{'kind': 'merc', 'id': next(iter(rows))[1]}])
        with patch.object(extra, 'INDEX', index):
            try:
                extra.render_index(('merc',))
            except ValueError:
                pass
            else:
                raise AssertionError('A new render overwrote an inherited prompt')
        work = Path(temp) / 'work'
        for key, stage in zip(keys, ('verified', 'verified', 'sprite hold', 'splash')):
            directory = work / key
            directory.mkdir(parents=True)
            extra.once(directory / 'result.json', {'stage': stage})
        extra.once(work / 'merc/publication.json', {'verified': [keys[0].removeprefix('merc/')]})
        with patch.object(extra.run, 'WORK', work):
            observed = extra.priority_progress(keys[:5])
        assert observed['total'] == 5 and observed['outstanding'] == 2
        assert observed['published'] == observed['verified_pending_publication'] == observed['held'] == 1
        assert observed['latest_receipt']['look'] == keys[3]

    extra.configure()
    assert extra.run.SCRIPT == extra.SCRIPT and extra.run.UNIT == extra.UNIT
    assert extra.policy.RUNTIME == extra.RUNTIME
    assert extra.fresh.REVIEW_RUNTIME == extra.REVIEW_RUNTIME
    assert extra.fresh.PREVIOUS_SHA == extra.PREVIOUS_SHA
    assert extra.fresh.monitor_config('abc')['unit'] == extra.UNIT + '.service'
    print('45 disjoint priority adds across four slots. Inherited catalog, renders, review runtime and shared monitor contract held.')


if __name__ == '__main__':
    main()
