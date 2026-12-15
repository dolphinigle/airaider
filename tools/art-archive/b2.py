"""Private Backblaze B2 transport for the art archive."""

from base64 import b64encode
from contextlib import closing, contextmanager
import fcntl
import getpass
import http.client
import ipaddress
import json
import os
from pathlib import Path
import re
import shutil
import ssl
import stat
import subprocess
from tempfile import NamedTemporaryFile, TemporaryDirectory
import warnings


PREFIX = 'airaider-art/v1/'
CLI_PATH = '/usr/local/bin:/usr/bin:/bin'
MAX_UPLOAD = 5 * 1024 ** 3
NOT_FOUND = {
    'An error occurred (404) when calling the HeadObject operation: Not Found',
    'An error occurred (404) when calling the HeadObject operation (reached max retries: 0): Not Found',
}
ENDPOINT = re.compile(r'(?:https://)?s3\.([a-z]{2}-(?:[a-z]+-)+[0-9]{3})\.backblazeb2\.com')


def config_path():
    return Path.home() / '.config' / 'airaider' / 'art-b2.json'


def endpoint(value):
    match = ENDPOINT.fullmatch(value)
    if match is None:
        raise RuntimeError('The B2 settings do not contain a valid regional Backblaze S3 endpoint.')
    region = match[1]
    return f'https://s3.{region}.backblazeb2.com', region


def bucket_name(value):
    if (not re.fullmatch(r'[a-z0-9][a-z0-9.-]{4,61}[a-z0-9]', value) or '..' in value
            or value.startswith(('b2-', 'xn--', 'sthree-', 'amzn-s3-demo-'))
            or value.endswith(('-s3alias', '--ol-s3', '.mrap', '--x-s3', '--table-s3'))):
        raise RuntimeError('Enter a valid Backblaze bucket name for the S3-compatible API.')
    try:
        ipaddress.ip_address(value)
    except ValueError:
        return value
    raise RuntimeError('The Backblaze bucket name cannot be an IP address.')


def checked_key(value, *, prefix=False):
    if not isinstance(value, str) or not value.startswith(PREFIX) or len(value) > 1024:
        raise RuntimeError('The object key must be under the art archive prefix.')
    tail = value[len(PREFIX):]
    if prefix and not tail:
        return value
    if prefix and tail.endswith('/'):
        tail = tail[:-1]
    if any(not re.fullmatch(r'[A-Za-z0-9._-]+', part) or part in ('.', '..') for part in tail.split('/')):
        raise RuntimeError('The art archive object key contains an invalid path component.')
    return value


def endpoint_model(config):
    # Older Botocore also consults its endpoint model after an S3 region redirect.
    region = config['region']
    defaults = {'hostname': config['endpoint'].removeprefix('https://'),
                'protocols': ['https'], 'signatureVersions': ['s3v4'],
                'credentialScope': {'region': region}}
    return {'version': 3, 'partitions': [{
        'partition': 'aws', 'partitionName': 'Backblaze B2 archive', 'dnsSuffix': 'backblazeb2.com',
        'regionRegex': '.*', 'defaults': defaults, 'regions': {region: {'description': 'Backblaze B2'}},
        'services': {'s3': {'defaults': defaults, 'endpoints': {region: {}}}},
    }]}


def private_file(info):
    if (not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or info.st_nlink != 1
            or stat.S_IMODE(info.st_mode) != 0o600):
        raise RuntimeError('The B2 configuration or lock must be a private, owned 0600 file.')


def private_parent(path):
    info = path.parent.lstat()
    if not stat.S_ISDIR(info.st_mode) or info.st_uid != os.getuid() or info.st_mode & 0o022:
        raise RuntimeError('The B2 configuration directory must be owned and protected from other writers.')


@contextmanager
def local_lock(path):
    private_parent(path)
    descriptor = os.open(path.with_suffix('.lock'), os.O_CREAT | os.O_NOFOLLOW | os.O_NONBLOCK | os.O_RDWR, 0o600)
    with os.fdopen(descriptor, 'rb') as lock:
        private_file(os.fstat(lock.fileno()))
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def credentials(config):
    try:
        url, region = endpoint(config['endpoint'])
        bucket = bucket_name(config['bucket'])
        key_id, key = validate_key(config['key_id'], config['key'])
        if 'region' in config and config['region'] != region:
            raise RuntimeError('The configured B2 region differs from the S3 endpoint.')
    except (KeyError, TypeError):
        raise RuntimeError('The B2 configuration is incomplete or invalid.') from None
    return dict(endpoint=url, region=region, bucket=bucket, key_id=key_id, key=key)


def validate_key(key_id, key):
    if (not re.fullmatch(r'[A-Za-z0-9]{8,128}', key_id)
            or not re.fullmatch(r'[A-Za-z0-9+/=_-]{12,256}', key)):
        raise RuntimeError('Check the application key ID and application key from Backblaze.')
    return key_id, key


def discover(key_id, key, expected_bucket):
    key_id, key = validate_key(key_id, key)
    basic = b64encode(f'{key_id}:{key}'.encode('ascii')).decode('ascii')
    try:
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
        context.load_default_certs()
        with closing(http.client.HTTPSConnection('api.backblazeb2.com', timeout=15, context=context)) as connection:
            connection.request('GET', '/b2api/v4/b2_authorize_account',
                               headers={'Authorization': f'Basic {basic}', 'Accept': 'application/json'})
            response = connection.getresponse()
            if response.status in (401, 403):
                raise RuntimeError('Backblaze rejected the key. Check the application key ID and application key.')
            if response.status != 200:
                raise RuntimeError('Backblaze could not authorize the key. Try again shortly.')
            data = response.read(65537)
        if len(data) > 65536:
            raise ValueError
        storage = json.loads(data)['apiInfo']['storageApi']
        allowed = storage['allowed']
        buckets = allowed.get('buckets')
        if not isinstance(buckets, list) or len(buckets) != 1 or not buckets[0].get('name'):
            raise RuntimeError('Create a Backblaze application key restricted to one dedicated archive bucket.')
        bucket = bucket_name(buckets[0]['name'])
        if expected_bucket is not None and bucket != expected_bucket:
            raise RuntimeError('The key belongs to a different bucket. Use the application key for the archive bucket.')
        capabilities = allowed['capabilities']
        if not isinstance(capabilities, list) or not {'listFiles', 'readFiles', 'writeFiles'} <= set(capabilities):
            raise RuntimeError('Use a Backblaze Read and Write key with permission to list the archive files.')
        if 'listAllBucketNames' in capabilities:
            raise RuntimeError('Create a bucket-restricted key with List All Bucket Names off.')
        prefix = allowed.get('namePrefix')
        if prefix is not None and (not isinstance(prefix, str) or not PREFIX.startswith(prefix)):
            raise RuntimeError('This key cannot access the archive prefix. Set the file name prefix to airaider-art/.')
        config = credentials(dict(bucket=bucket, endpoint=storage['s3ApiUrl'], key_id=key_id, key=key))
        return config, bool(prefix)
    except (OSError, http.client.HTTPException):
        raise RuntimeError('Could not securely reach Backblaze to authorize the key. Check the connection and try again.') from None
    except (AttributeError, ValueError, KeyError, TypeError):
        raise RuntimeError('Backblaze returned incomplete archive settings. Check the bucket and key restrictions.') from None


def setup(*, expected_bucket=None):
    """Discover B2 connection settings from a bucket-scoped application key."""
    if expected_bucket is not None:
        expected_bucket = bucket_name(expected_bucket)
    path = config_path()
    try:
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        with local_lock(path):
            exists = os.path.lexists(path)
            if exists:
                private_file(path.lstat())
                if input('Replace the existing B2 configuration? Type yes to replace: ').strip() != 'yes':
                    return False
            print('Use a private bucket and a Read and Write application key for that bucket only. '
                  'Set its file name prefix to airaider-art/ and leave List All Bucket Names off.')
            with warnings.catch_warnings():
                warnings.simplefilter('error', getpass.GetPassWarning)
                key_id = getpass.getpass('Backblaze application key ID: ').strip()
                key = getpass.getpass('Backblaze application key: ').strip()
            config, scoped_prefix = discover(key_id, key, expected_bucket)
            if not scoped_prefix:
                print('Warning: this key can access every file in the dedicated archive bucket.')
            with NamedTemporaryFile(mode='w', dir=path.parent, encoding='utf-8', delete=False) as stream:
                staged = Path(stream.name)
                try:
                    json.dump(config, stream)
                    stream.write('\n')
                    stream.flush()
                    os.fsync(stream.fileno())
                except BaseException:
                    staged.unlink(missing_ok=True)
                    raise
            try:
                if exists:
                    os.replace(staged, path)
                else:
                    os.link(staged, path)
            finally:
                staged.unlink(missing_ok=True)
    except (OSError, getpass.GetPassWarning, EOFError):
        raise RuntimeError('B2 setup requires a terminal and a writable private configuration.') from None
    print('Saved the private Backblaze B2 configuration.')
    return True


class Store:
    def __init__(self, *, aws=None):
        self.path = config_path()
        try:
            private_parent(self.path)
            descriptor = os.open(self.path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
            with os.fdopen(descriptor, encoding='utf-8') as stream:
                private_file(os.fstat(stream.fileno()))
                self.config = credentials(json.load(stream))
        except (OSError, ValueError):
            raise RuntimeError('Read the private B2 configuration after running setup.') from None
        self.aws = aws or shutil.which('aws', path=CLI_PATH)
        if not self.aws:
            raise RuntimeError('AWS CLI v2 is required for the Backblaze B2 connection.')
        self._private_verified = False

    def _run(self, operation, *arguments):
        config = self.config
        argv = [self.aws, '--endpoint-url', config['endpoint'], '--region', config['region'],
                '--no-cli-pager', '--no-cli-auto-prompt', '--cli-connect-timeout', '10',
                '--cli-read-timeout', '120', '--output', 'json', 's3api', operation,
                '--bucket', config['bucket'], *arguments]
        try:
            with TemporaryDirectory(prefix='airaider-b2-cli-') as aws_profile_root:
                # Isolate aliases/models as well as config and credentials. These apply only to the child.
                profile = Path(aws_profile_root)
                cli_config = profile / 'config'
                cli_config.write_text('[default]\ns3 =\n    addressing_style = path\n', encoding='utf-8')
                (profile / 'endpoints.json').write_text(json.dumps(endpoint_model(config)), encoding='utf-8')
                isolated_env = {'HOME': aws_profile_root, 'PATH': CLI_PATH, 'LC_ALL': 'C.UTF-8',
                                'AWS_CONFIG_FILE': str(cli_config), 'AWS_SHARED_CREDENTIALS_FILE': os.devnull,
                                'AWS_DATA_PATH': aws_profile_root,
                                'AWS_ACCESS_KEY_ID': config['key_id'], 'AWS_SECRET_ACCESS_KEY': config['key'],
                                'AWS_EC2_METADATA_DISABLED': 'true', 'AWS_PAGER': '', 'AWS_MAX_ATTEMPTS': '1'}
                return subprocess.run(argv, env=isolated_env, stdin=subprocess.DEVNULL, capture_output=True,
                                      text=True, errors='replace', timeout=3600, umask=0o077)
        except (OSError, subprocess.SubprocessError):
            raise RuntimeError('The isolated Backblaze B2 transfer could not complete.') from None

    def verify_private(self) -> None:
        """Require an owner-only bucket ACL before any upload."""
        if self._private_verified:
            return
        response = self._run('get-bucket-acl')
        if response.returncode != 0:
            raise RuntimeError('B2 could not verify the bucket ACL. Uploads require a private bucket.')
        try:
            acl = json.loads(response.stdout)
            owner = acl['Owner']['ID']
            grants = acl['Grants']
            if (not isinstance(owner, str) or not owner or owner.strip() != owner
                    or not isinstance(grants, list) or len(grants) != 1):
                raise ValueError
            grant = grants[0]
            grantee = grant['Grantee']
            if (grant['Permission'] != 'FULL_CONTROL' or grantee['Type'] != 'CanonicalUser'
                    or grantee['ID'] != owner):
                raise ValueError
        except (ValueError, TypeError, KeyError):
            raise RuntimeError('B2 uploads require a private bucket with an owner-only ACL.') from None
        self._private_verified = True

    def put(self, key: str, source: Path) -> bool:
        """Upload on a definite 404, or return False when the key already exists."""
        checked_key(key)
        try:
            source = Path(source).absolute()
            info = source.lstat()
            if not stat.S_ISREG(info.st_mode) or info.st_size > MAX_UPLOAD:
                raise RuntimeError('B2 upload requires a regular file of at most 5 GiB.')
            with local_lock(self.path):
                self.verify_private()
                response = self._run('head-object', '--key', key)
                if response.returncode == 0:
                    return False
                if response.returncode != 254 or response.stderr.strip() not in NOT_FOUND:
                    raise RuntimeError('B2 HEAD did not confirm an absent object. Check connectivity and key scope.')
                response = self._run('put-object', '--key', key, '--body', str(source))
                if response.returncode != 0:
                    raise RuntimeError('The B2 upload failed. A later attempt must check the object again.')
                return True
        except OSError:
            raise RuntimeError('The B2 upload source or private lock is unavailable.') from None

    def get(self, key: str, target: Path) -> None:
        """Download to a new path, publishing it only after the transfer succeeds."""
        checked_key(key)
        target = Path(target).absolute()
        try:
            if os.path.lexists(target):
                raise RuntimeError('The B2 download target already exists.')
            with TemporaryDirectory(prefix='.airaider-b2-get-', dir=target.parent) as directory:
                staged = Path(directory) / 'object'
                response = self._run('get-object', '--key', key, str(staged))
                if response.returncode != 0 or not stat.S_ISREG(staged.lstat().st_mode):
                    raise RuntimeError('The B2 object download failed.')
                os.link(staged, target, follow_symlinks=False)
        except OSError:
            raise RuntimeError('The B2 download failed or could not publish a new target.') from None

    def keys(self, prefix: str):
        checked_key(prefix, prefix=True)
        response = self._run('list-objects-v2', '--prefix', prefix)
        if response.returncode != 0:
            raise RuntimeError('The B2 object listing failed. Check the bucket and key prefix scope.')
        # AWS CLI 2.7 prints no JSON at all for an empty paginated B2 prefix.
        if not response.stdout.strip():
            return
        try:
            document = json.loads(response.stdout)
            rows = document.get('Contents', [])
            if not isinstance(rows, list):
                raise TypeError
            keys = [checked_key(row['Key']) for row in rows]
            if any(not key.startswith(prefix) for key in keys):
                raise ValueError
        except (AttributeError, TypeError, ValueError, KeyError):
            raise RuntimeError('B2 returned an invalid object listing.') from None
        yield from keys
