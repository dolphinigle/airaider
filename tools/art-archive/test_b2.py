"""Provider-free checks using a disposable CLI and mocked B2 authorization."""

from base64 import b64decode
from contextlib import redirect_stdout
import getpass
from io import StringIO
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
import warnings

import b2


CONFIG = {'endpoint': 's3.us-west-004.backblazeb2.com', 'bucket': 'private-art.store',
          'key_id': 'FakeKeyId004', 'key': 'FakeKeyForOfflineTestsOnly'}
KEY = b2.PREFIX + 'packs/test-001.tar.zst'


def authorization(**restrictions):
    return {'apiInfo': {'storageApi': {'s3ApiUrl': 'https://' + CONFIG['endpoint'], 'allowed': {
        'buckets': [{'name': CONFIG['bucket'], 'id': 'bucket-id'}],
        'capabilities': ['listBuckets', 'listFiles', 'readFiles', 'writeFiles'],
        'namePrefix': 'airaider-art/', **restrictions,
    }}}, 'authorizationToken': 'discard-this-fixture-token'}


FAKE = r'''#!/usr/bin/python3
import json, os, sys
from pathlib import Path

argv = sys.argv[1:]
root = Path(__file__).parent
state = json.loads((root / 'response.json').read_text())
assert argv[argv.index('--endpoint-url') + 1] == 'https://s3.us-west-004.backblazeb2.com'
assert argv[argv.index('--region') + 1] == 'us-west-004'
assert argv[argv.index('--bucket') + 1] == 'private-art.store'
assert os.environ['AWS_ACCESS_KEY_ID'] == 'FakeKeyId004'
assert os.environ['AWS_SECRET_ACCESS_KEY'] == 'FakeKeyForOfflineTestsOnly'
assert not any('FakeKey' in argument for argument in argv)
assert not {'AWS_PROFILE','AWS_SESSION_TOKEN','AWS_ENDPOINT_URL','AWS_CA_BUNDLE','HTTPS_PROXY'} & os.environ.keys()
assert os.environ['AWS_SHARED_CREDENTIALS_FILE'] == '/dev/null'
assert os.environ['AWS_EC2_METADATA_DISABLED'] == 'true'
assert os.environ['AWS_MAX_ATTEMPTS'] == '1'
assert str(Path(os.environ['AWS_CONFIG_FILE']).parent) == os.environ['HOME']
assert 'addressing_style = path' in Path(os.environ['AWS_CONFIG_FILE']).read_text()
model = json.loads((Path(os.environ['AWS_DATA_PATH']) / 'endpoints.json').read_text())
assert len(model['partitions']) == 1
route = model['partitions'][0]
assert route['regionRegex'] == '.*'
assert route['defaults']['hostname'] == 's3.us-west-004.backblazeb2.com'
assert route['services']['s3']['defaults']['hostname'] == 's3.us-west-004.backblazeb2.com'
assert 'amazonaws' not in json.dumps(model)
op = argv[argv.index('s3api') + 1]
with (root / 'calls').open('a') as output:
    output.write(op + '\n')
if op == 'get-bucket-acl':
    print(state.get('acl_output', json.dumps(state.get('acl', {
        'Owner': {'ID': 'owner'},
        'Grants': [{'Grantee': {'Type': 'CanonicalUser', 'ID': 'owner'}, 'Permission': 'FULL_CONTROL'}],
    }))))
    sys.exit(state.get('acl_exit', 0))
if op == 'head-object':
    if (root / 'object').exists():
        sys.exit(0)
    print(state.get('head', 'An error occurred (404) when calling the HeadObject operation: Not Found'), file=sys.stderr)
    sys.exit(state.get('head_exit', 254))
if op == 'put-object':
    if state.get('fail_upload'):
        sys.exit(255)
    (root / 'object').write_bytes(Path(argv[argv.index('--body') + 1]).read_bytes())
elif op == 'get-object':
    Path(argv[-1]).write_bytes(b'download contents')
    if state.get('fail_download'):
        print('FakeKeyForOfflineTestsOnly', file=sys.stderr)
        sys.exit(254)
elif op == 'list-objects-v2':
    if state.get('empty'):
        sys.exit(0)
    assert argv[argv.index('--prefix') + 1].startswith('airaider-art/v1/')
    print(json.dumps(state.get('listing', {})))
else:
    sys.exit(10)
'''


class B2Test(unittest.TestCase):
    def setUp(self):
        temp = TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.config = self.root / 'art-b2.json'
        self.config.write_text(json.dumps(CONFIG))
        self.config.chmod(0o600)
        config_patch = patch.object(b2, 'config_path', return_value=self.config)
        config_patch.start()
        self.addCleanup(config_patch.stop)
        self.cli = self.root / 'fake-aws'
        self.cli.write_text(FAKE)
        self.cli.chmod(0o700)
        self.source = self.root / 'archive'
        self.source.write_bytes(b'archive contents')
        self.response()

    def response(self, **values):
        (self.root / 'response.json').write_text(json.dumps(values))

    def store(self):
        return b2.Store(aws=self.cli)

    def calls(self):
        log = self.root / 'calls'
        return log.read_text().splitlines() if log.exists() else []

    def test_upload_once_and_isolate_cli_environment(self):
        with patch.dict(os.environ, {'AWS_PROFILE': 'privileged', 'AWS_SESSION_TOKEN': 'ignored',
                                    'AWS_ENDPOINT_URL': 'http://127.0.0.1', 'HTTPS_PROXY': 'invalid',
                                    'AWS_CA_BUNDLE': '/unused.pem'}):
            store = self.store()
            self.assertTrue(store.put(KEY, self.source))
            self.source.write_bytes(b'different contents')
            self.assertFalse(store.put(KEY, self.source))
        self.assertEqual(self.calls(), ['get-bucket-acl', 'head-object', 'put-object', 'head-object'])
        self.assertEqual((self.root / 'object').read_bytes(), b'archive contents')

    def test_explicit_single_attempt_head_404(self):
        self.response(head='An error occurred (404) when calling the HeadObject operation (reached max retries: 0): Not Found')
        self.assertTrue(self.store().put(KEY, self.source))

    def test_ambiguous_head_never_uploads_or_exposes_stderr(self):
        for response in ({'head': '403 Forbidden FakeKeyForOfflineTestsOnly'},
                         {'head': 'debug contains 404; timeout'}, {'head_exit': 255}):
            self.response(**response)
            with self.assertRaisesRegex(RuntimeError, 'did not confirm') as failure:
                self.store().put(KEY, self.source)
            self.assertNotIn(CONFIG['key'], str(failure.exception))
        self.assertEqual(self.calls(), ['get-bucket-acl', 'head-object'] * 3)

    def test_acl_check_rejects_public_unreadable_and_malformed_buckets_before_transfer(self):
        canonical = {'Grantee': {'Type': 'CanonicalUser', 'ID': 'owner'}, 'Permission': 'FULL_CONTROL'}
        public = {'Grantee': {'Type': 'Group', 'URI': 'http://acs.amazonaws.com/groups/global/AllUsers'},
                  'Permission': 'READ'}
        wrong_owner = {'Grantee': {'Type': 'CanonicalUser', 'ID': 'other-owner'}, 'Permission': 'FULL_CONTROL'}
        cases = [{'acl_exit': 254}, {'acl_output': 'unexpected'}, {'acl': {}},
                 {'acl': {'Owner': {'ID': 'owner'}, 'Grants': []}},
                 {'acl': {'Owner': {'ID': 'owner'}, 'Grants': [canonical, public]}},
                 {'acl': {'Owner': {'ID': 'owner'}, 'Grants': [wrong_owner]}}]
        for response in cases:
            with self.subTest(response=response):
                self.response(**response)
                with self.assertRaisesRegex(RuntimeError, 'private bucket'):
                    self.store().put(KEY, self.source)
        self.assertEqual(self.calls(), ['get-bucket-acl'] * len(cases))

    def test_verified_acl_is_cached_only_for_the_store_that_checked_it(self):
        store = self.store()
        store.verify_private()
        store.verify_private()
        self.store().verify_private()
        self.assertEqual(self.calls(), ['get-bucket-acl', 'get-bucket-acl'])

    def test_download_only_publishes_new_path_after_success(self):
        target = self.root / 'destination'
        self.response(fail_download=True)
        with self.assertRaisesRegex(RuntimeError, 'download failed'):
            self.store().get(KEY, target)
        self.assertFalse(target.exists())
        self.response()
        self.store().get(KEY, target)
        self.assertEqual(target.read_bytes(), b'download contents')
        with self.assertRaisesRegex(RuntimeError, 'already exists'):
            self.store().get(KEY, target)
        self.assertEqual(self.calls(), ['get-object', 'get-object'])

    def test_empty_paginated_prefix_has_no_stdout(self):
        self.response(empty=True)
        self.assertEqual(list(self.store().keys(b2.PREFIX + 'manifests/')), [])

    def test_list_validates_prefix_and_download_keys(self):
        self.response(listing={'Contents': [{'Key': KEY}]})
        self.assertEqual(list(self.store().keys(b2.PREFIX + 'packs/')), [KEY])
        self.response(listing={'Contents': [{'Key': b2.PREFIX + 'other'}]})
        with self.assertRaisesRegex(RuntimeError, 'invalid object listing'):
            list(self.store().keys(b2.PREFIX + 'packs/'))
        for key in ('outside', b2.PREFIX, b2.PREFIX + '../name', b2.PREFIX + 'a//b', b2.PREFIX + 'a%2Fb'):
            with self.assertRaises(RuntimeError):
                self.store().put(key, self.source)
        self.assertEqual(self.calls(), ['list-objects-v2'] * 2)

    def test_setup_discovers_bucket_without_calling_cli_or_overwriting_without_confirmation(self):
        original = self.config.read_bytes()
        with (patch('builtins.input', return_value='no'), patch.object(b2.getpass, 'getpass') as secret,
              patch.object(b2.subprocess, 'run') as run, patch.object(b2.http.client, 'HTTPSConnection') as connect):
            self.assertFalse(b2.setup())
            secret.assert_not_called()
            run.assert_not_called()
            connect.assert_not_called()
        self.assertEqual(self.config.read_bytes(), original)
        with (patch('builtins.input', side_effect=['yes']) as prompt,
              patch.object(b2.getpass, 'getpass', side_effect=[CONFIG['key_id'], CONFIG['key']]),
              patch.object(b2.http.client, 'HTTPSConnection') as connect,
              patch.object(b2.subprocess, 'run') as run, redirect_stdout(StringIO()) as output):
            connection = connect.return_value
            connection.getresponse.return_value.status = 200
            connection.getresponse.return_value.read.return_value = json.dumps(authorization()).encode()
            self.assertTrue(b2.setup(expected_bucket=CONFIG['bucket']))
            run.assert_not_called()
            prompt.assert_called_once()
            self.assertEqual(connect.call_args.args, ('api.backblazeb2.com',))
            self.assertEqual(connect.call_args.kwargs['timeout'], 15)
            self.assertTrue(connect.call_args.kwargs['context'].check_hostname)
            request = connection.request.call_args
            self.assertEqual(request.args, ('GET', '/b2api/v4/b2_authorize_account'))
            basic = request.kwargs['headers']['Authorization'].removeprefix('Basic ')
            self.assertEqual(b64decode(basic).decode(), f"{CONFIG['key_id']}:{CONFIG['key']}")
            connection.close.assert_called_once()
        self.assertNotIn(CONFIG['key'], output.getvalue())
        self.assertNotIn('discard-this-fixture-token', self.config.read_text())
        self.assertEqual(self.config.stat().st_mode & 0o777, 0o600)
        self.assertEqual(b2.Store(aws=self.cli).config['region'], 'us-west-004')

    def test_setup_requires_no_echo_credentials_and_rejects_symlinks(self):
        self.config.unlink()
        def no_terminal(_):
            warnings.warn('simulated no terminal', getpass.GetPassWarning)
        with (patch('builtins.input', side_effect=AssertionError('unexpected visible credential prompt')),
              patch.object(b2.getpass, 'getpass', side_effect=no_terminal), redirect_stdout(StringIO())):
            with self.assertRaisesRegex(RuntimeError, 'requires a terminal'):
                b2.setup()
        self.assertFalse(self.config.exists())
        self.config.symlink_to(self.source)
        with self.assertRaises(RuntimeError):
            self.store()
        with self.assertRaises(RuntimeError):
            b2.setup()
        self.assertFalse(self.calls())

    def test_setup_refuses_overbroad_or_unusable_keys(self):
        self.config.unlink()
        cases = [
            ({'buckets': None}, 'one dedicated archive bucket'),
            ({'buckets': [{'name': CONFIG['bucket']}, {'name': 'unrelated-bucket'}]}, 'one dedicated archive bucket'),
            ({'buckets': [{'name': 'different-bucket'}]}, 'different bucket'),
            ({'capabilities': ['listFiles', 'readFiles']}, 'Read and Write'),
            ({'capabilities': ['listFiles', 'readFiles', 'writeFiles', 'listAllBucketNames']}, 'List All Bucket Names off'),
            ({'namePrefix': 'some-other-folder/'}, 'cannot access the archive prefix'),
        ]
        for restriction, message in cases:
            with (self.subTest(restriction=restriction), patch.object(b2.http.client, 'HTTPSConnection') as connect,
                  patch.object(b2.getpass, 'getpass', side_effect=[CONFIG['key_id'], CONFIG['key']]),
                  redirect_stdout(StringIO())):
                result = connect.return_value.getresponse.return_value
                result.status = 200
                result.read.return_value = json.dumps(authorization(**restriction)).encode()
                with self.assertRaisesRegex(RuntimeError, message):
                    b2.setup(expected_bucket=CONFIG['bucket'])
                self.assertFalse(self.config.exists())

    def test_setup_warns_on_unprefixed_key_for_one_dedicated_bucket(self):
        self.config.unlink()
        with (patch.object(b2.http.client, 'HTTPSConnection') as connect,
              patch.object(b2.getpass, 'getpass', side_effect=[CONFIG['key_id'], CONFIG['key']]),
              redirect_stdout(StringIO()) as output):
            response = connect.return_value.getresponse.return_value
            response.status = 200
            response.read.return_value = json.dumps(authorization(namePrefix=None)).encode()
            self.assertTrue(b2.setup())
        self.assertIn('Warning:', output.getvalue())

    def test_setup_handles_bad_credentials_and_refuses_redirects_without_exposing_response(self):
        self.config.unlink()
        for status, reason in ((401, 'rejected the key'), (302, 'could not authorize')):
            with (patch.object(b2.http.client, 'HTTPSConnection') as connect,
                  patch.object(b2.getpass, 'getpass', side_effect=[CONFIG['key_id'], CONFIG['key']]),
                  redirect_stdout(StringIO())):
                connection = connect.return_value
                connection.getresponse.return_value.status = status
                with self.assertRaisesRegex(RuntimeError, reason):
                    b2.setup()
                connect.assert_called_once()
                connection.request.assert_called_once()
                connection.getresponse.return_value.read.assert_not_called()
                self.assertFalse(self.config.exists())

    def test_config_fails_closed_on_bad_endpoint_or_permissions(self):
        for bad in ('http://s3.us-west-004.backblazeb2.com', 'https://s3.us-west-004.backblazeb2.com.evil.test',
                    'https://s3.us-west-004.backblazeb2.com:444', 'https://s3.us-west-2.amazonaws.com'):
            self.config.write_text(json.dumps({**CONFIG, 'endpoint': bad}))
            with self.assertRaises(RuntimeError):
                self.store()
        self.config.write_text(json.dumps(CONFIG))
        self.config.chmod(0o644)
        with self.assertRaisesRegex(RuntimeError, '0600'):
            self.store()
        self.assertFalse(self.calls())


if __name__ == '__main__':
    unittest.main()
