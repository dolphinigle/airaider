"""Exercise the B2 adapter and restore path using a local CLI stand-in."""
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo / 'tools/art-archive'))
import archive
import b2

FAKE = """#!/usr/bin/python3
import json, sys, shutil
from pathlib import Path
args = sys.argv[1:]
base = Path(__file__).parent / 'objects'
operation = args[args.index('s3api') + 1]
if operation == 'get-bucket-acl':
    print(json.dumps({'Owner': {'ID': 'owner'}, 'Grants': [
        {'Grantee': {'Type': 'CanonicalUser', 'ID': 'owner'}, 'Permission': 'FULL_CONTROL'},
    ]}))
    sys.exit(0)
if operation == 'list-objects-v2':
    print(json.dumps({'Contents': [{'Key': str(f.relative_to(base))} for f in base.rglob('*.json')]}))
    sys.exit(0)
path = base / args[args.index('--key')+1]
if operation == 'head-object':
    if not path.exists():
        print('An error occurred (404) when calling the HeadObject operation: Not Found', file=sys.stderr)
        sys.exit(254)
elif operation == 'put-object':
    assert not path.exists()
    path.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(args[args.index('--body')+1], path)
elif operation == 'get-object':
    shutil.copyfile(path, args[-1])
else:
    sys.exit(1)
"""

work = next((repo / 'experiments').glob('E-0508-*/raw/fresh-production-v5/work'))
plan = archive.build_plan(work, limit=1)
assert len(plan['files']) == 2
with TemporaryDirectory() as temp:
    root = Path(temp)
    cli = root / 'simulated-cli'
    cli.write_text(FAKE)
    cli.chmod(0o700)
    config = root / 'config.json'
    config.write_text(json.dumps(dict(bucket='offline-test', endpoint='s3.us-west-004.backblazeb2.com',
                                      key_id='OfflineFixture', key='NoRealCredentials')))
    config.chmod(0o600)
    with patch.object(b2, 'config_path', return_value=config):
        store = b2.Store(aws=cli)
        result = archive.upload(store, plan)
        assert archive.upload(store, plan) == result
        assert archive.list_archives(store) == [result['digest']]
        target = root / 'recovered'
        archive.restore(store, result['digest'], target)
        for row in plan['files']:
            assert (target / row['path']).read_bytes() == (work / row['path']).read_bytes()
        print('Offline round trip passed', result, sum(row['size'] for row in plan['files']), 'bytes')
