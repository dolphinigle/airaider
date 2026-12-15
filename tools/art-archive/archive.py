"""Archive and restore the original PNGs of finished unit art looks."""

import argparse
from contextlib import ExitStack, contextmanager
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import sys
from tempfile import TemporaryDirectory
from uuid import uuid4

NAMESPACE = 'airaider-art/v1/'
OBJECTS = NAMESPACE + 'objects/'
MANIFESTS = NAMESPACE + 'manifests/'
KINDS = ('merc', 'thrall')
ROLES = ('splash', 'sheet')
TERMINAL = {'verified', 'held', 'native hold', 'sprite hold', 'source hold', 'provider hold',
            'ambiguous source hold', 'ambiguous review hold'}
BUCKET = re.compile(r'(?:[a-z0-9]+-)+(?:man|woman)')
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')
SHA256 = re.compile(r'[a-f0-9]{64}')
PNG = b'\x89PNG\r\n\x1a\n'
CHUNK = 1024 * 1024
DIR_FLAGS = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW


@contextmanager
def directory(root, parts=(), *, create=False):
    """Keep source and restore paths anchored to real directories."""
    with ExitStack() as stack:
        descriptor = os.open(root, DIR_FLAGS)
        stack.callback(os.close, descriptor)
        for part in parts:
            if create:
                try:
                    os.mkdir(part, mode=0o700, dir_fd=descriptor)
                except FileExistsError:
                    pass
            descriptor = os.open(part, DIR_FLAGS, dir_fd=descriptor)
            stack.callback(os.close, descriptor)
        yield descriptor


@contextmanager
def regular(name, parent=None):
    descriptor = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=parent)
    with os.fdopen(descriptor, 'rb') as handle:
        if not stat.S_ISREG(os.fstat(handle.fileno()).st_mode):
            raise ValueError('Expected a regular file')
        yield handle


def unique_object(pairs):
    result = {}
    for name, value in pairs:
        if name in result:
            raise ValueError('JSON contains a duplicate field')
        result[name] = value
    return result


def read_json(name, parent=None):
    with regular(name, parent) as handle:
        return json.load(handle, object_pairs_hook=unique_object)


def encoded(value):
    return (json.dumps(value, sort_keys=True, separators=(',', ':')) + '\n').encode()


def media_path(value):
    if not isinstance(value, str):
        raise ValueError('An archived path must be a string')
    parts = value.split('/')
    if len(parts) == 4 and parts[0] in KINDS:
        group, look, name = parts[1:]
    elif len(parts) == 3:
        group, look, name = parts
    else:
        raise ValueError('An archived path must name a unit look and a native PNG')
    if not BUCKET.fullmatch(group) or not SLUG.fullmatch(look) or name not in ('splash.png', 'sheet.png'):
        raise ValueError('An archived path must name a unit look and a native PNG')
    return parts


def valid_sha(value):
    return isinstance(value, str) and SHA256.fullmatch(value) is not None


def manifest(data):
    if (not isinstance(data, dict) or set(data) not in ({'version', 'files'}, {'version', 'files', 'root'})
            or type(data['version']) is not int or data['version'] != 1 or not isinstance(data['files'], list)):
        raise ValueError('Expected an art archive v1 manifest')
    if 'root' in data and (not isinstance(data['root'], str) or not Path(data['root']).is_absolute()):
        raise ValueError('A local archive root must be absolute')
    seen, sizes = set(), {}
    for item in data['files']:
        if not isinstance(item, dict) or set(item) != {'path', 'sha256', 'size'}:
            raise ValueError('Malformed archive entry')
        media_path(item['path'])
        checksum, size = item['sha256'], item['size']
        if (not valid_sha(checksum) or type(size) is not int or size < len(PNG)
                or item['path'] in seen or sizes.get(checksum, size) != size):
            raise ValueError('Archive entries must have unique paths and consistent hashes and sizes')
        seen.add(item['path'])
        sizes[checksum] = size
    return {'version': 1, 'files': sorted(data['files'], key=lambda item: item['path'])}


def finished(parent, path_parts):
    row = read_json('result.json', parent)
    if not isinstance(row, dict):
        return False
    path = '/'.join(path_parts)
    look = '/'.join(path_parts[-2:])
    names = {path, look}
    if len(path_parts) == 2:
        names.update(f'{kind}/{look}' for kind in KINDS)
    stage, identifier = row.get('stage'), row.get('look')
    if not isinstance(stage, str) or not isinstance(identifier, str) or identifier not in names:
        return False
    return stage in TERMINAL or (stage in ('prepare', 'read', 'verify')
                                 and type(row.get('returncode')) is int and row['returncode'] == 65)


def admitted_sha(parent, role):
    row = read_json(f'{role}-outcome.json', parent)
    if (not isinstance(row, dict) or type(row.get('returncode')) is not int or row['returncode'] != 0
            or not isinstance(row.get('sha256'), dict)):
        return None
    value = row['sha256'].get(f'{role}.png')
    return value if valid_sha(value) else None


def png_hash(source, target=None):
    header = source.read(len(PNG))
    if header != PNG:
        raise ValueError('Expected a native PNG')
    checksum = hashlib.sha256(header)
    size = len(header)
    if target is not None:
        target.write(header)
    while block := source.read(CHUNK):
        checksum.update(block)
        size += len(block)
        if target is not None:
            target.write(block)
    return checksum.hexdigest(), size


def folders(parent, pattern):
    return sorted(path for path in parent.iterdir() if pattern.fullmatch(path.name)
                  and not path.is_symlink() and path.is_dir())


def look_dirs(root):
    for kind in KINDS:
        child = root / kind
        if not child.is_symlink() and child.is_dir():
            for bucket in folders(child, BUCKET):
                yield from folders(bucket, SLUG)
    for bucket in folders(root, BUCKET):
        yield from folders(bucket, SLUG)


def source_root(root):
    if root.is_symlink():
        raise ValueError('The source root must be a real directory')
    root = root.resolve(strict=True)
    if not root.is_dir():
        raise ValueError('The source root must be a directory')
    return root


def build_plan(root, limit=None):
    root = source_root(root)
    entries = []
    selected = 0
    if limit is not None and limit < 0:
        raise ValueError('limit must be nonnegative')
    if limit == 0:
        return {'version': 1, 'files': [], 'root': str(root)}
    for path in look_dirs(root):
        look_parts = path.relative_to(root).parts
        found = []
        try:
            with directory(root, look_parts) as parent:
                if not finished(parent, look_parts):
                    continue
                for role in ROLES:
                    name = f'{role}.png'
                    try:
                        expected = admitted_sha(parent, role)
                        if expected is None:
                            continue
                        with regular(name, parent) as image:
                            actual, size = png_hash(image)
                    except (OSError, ValueError):
                        continue
                    if actual == expected:
                        found.append({'path': '/'.join((*look_parts, name)), 'size': size, 'sha256': actual})
        except (OSError, TypeError, ValueError):
            continue
        if found:
            entries.extend(found)
            selected += 1
            if limit is not None and selected >= limit:
                break
    return {**manifest({'version': 1, 'files': entries}), 'root': str(root)}


def dump_new(path, data):
    with TemporaryDirectory(prefix='.art-archive-', dir=path.parent) as temp:
        staged = Path(temp) / 'manifest.json'
        with staged.open('xb') as out:
            out.write(encoded(data))
            out.flush()
            os.fsync(out.fileno())
        os.link(staged, path)


def verify_image(path, entry):
    with regular(path) as image:
        if png_hash(image) != (entry['sha256'], entry['size']):
            raise ValueError(f'Native PNG verification failed for {entry["path"]}')


def snapshot(root, entry, target):
    *look, name = media_path(entry['path'])
    with directory(root, look) as parent:
        if not finished(parent, look) or admitted_sha(parent, name.removesuffix('.png')) != entry['sha256']:
            raise ValueError(f'Source receipt changed for {entry["path"]}')
        with regular(name, parent) as image:
            if target is None:
                actual = png_hash(image)
            else:
                with target.open('xb') as out:
                    actual = png_hash(image, out)
    if actual != (entry['sha256'], entry['size']):
        raise ValueError(f'Native PNG changed for {entry["path"]}')


def manifest_key(checksum):
    return f'{MANIFESTS}{checksum}.json'


def private(info):
    return info.st_uid == os.getuid() and info.st_mode & 0o077 == 0


def save_progress(parent, state):
    name = f'.verified-{uuid4().hex}.tmp'
    fd = os.open(name, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600, dir_fd=parent)
    try:
        with os.fdopen(fd, 'wb') as out:
            out.write(encoded(state))
            out.flush()
            os.fsync(out.fileno())
        os.replace(name, 'verified.json', src_dir_fd=parent, dst_dir_fd=parent)
        os.fsync(parent)
    finally:
        try:
            os.unlink(name, dir_fd=parent)
        except FileNotFoundError:
            pass


@contextmanager
def upload_progress(path, store, manifest_sha, checksums):
    if path is None:
        yield set(), None
        return
    destination = {name: store.config.get(name) for name in ('bucket', 'endpoint')}
    if any(not isinstance(value, str) or not value for value in destination.values()):
        raise ValueError('A resumed upload requires a known bucket and endpoint')
    binding = {'version': 1, 'manifest_sha256': manifest_sha, 'destination': destination}
    path = path.expanduser()
    created = False
    try:
        path.mkdir(mode=0o700)
        created = True
    except FileExistsError:
        pass
    with directory(path) as parent:
        if not private(os.fstat(parent)):
            raise ValueError('The resume directory must be private and owned by this user')
        if created:
            with directory(path.parent.resolve(strict=True)) as containing:
                os.fsync(containing)
        flags = os.O_RDWR | os.O_CREAT | os.O_NOFOLLOW | os.O_NONBLOCK
        with os.fdopen(os.open('upload.lock', flags, 0o600, dir_fd=parent), 'r+b') as lock:
            info = os.fstat(lock.fileno())
            if not stat.S_ISREG(info.st_mode) or not private(info):
                raise ValueError('The resume lock must be a private, owned regular file')
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                raise RuntimeError('Another upload is using this resume directory') from None

            def save(verified):
                save_progress(parent, {**binding, 'verified': sorted(verified)})

            try:
                with regular('verified.json', parent) as saved:
                    if not private(os.fstat(saved.fileno())):
                        raise ValueError('Upload progress must be private and owned by this user')
                    state = json.load(saved, object_pairs_hook=unique_object)
            except FileNotFoundError:
                verified = set()
                save(verified)
            else:
                if (not isinstance(state, dict) or set(state) != {*binding, 'verified'}
                        or type(state['version']) is not int
                        or any(state[name] != value for name, value in binding.items())):
                    raise ValueError('The resume directory belongs to a different manifest, bucket, or endpoint')
                prior = state['verified']
                if (not isinstance(prior, list) or any(not valid_sha(item) or item not in checksums for item in prior)
                        or len(set(prior)) != len(prior)):
                    raise ValueError('The resume directory contains invalid verified progress')
                verified = set(prior)
            yield verified, save


def upload(store, local, progress=None, *, resume_dir=None):
    portable = manifest(local)
    if 'root' not in local or not portable['files']:
        raise ValueError('Upload requires a nonempty local plan with its source root')
    root = source_root(Path(local['root']))
    data = encoded(portable)
    manifest_sha = hashlib.sha256(data).hexdigest()
    checksums = {entry['sha256'] for entry in portable['files']}
    with upload_progress(resume_dir, store, manifest_sha, checksums) as (verified, save):
        for index, entry in enumerate(portable['files'], 1):
            checksum = entry['sha256']
            if checksum in verified:
                snapshot(root, entry, None)
            else:
                with TemporaryDirectory(prefix='art-archive-upload-') as temp:
                    source, fetched = Path(temp) / 'source.png', Path(temp) / 'fetched.png'
                    snapshot(root, entry, source)
                    store.put(OBJECTS + checksum, source)
                    store.get(OBJECTS + checksum, fetched)
                    verify_image(fetched, entry)
                verified.add(checksum)
                if save is not None:
                    save(verified)
            if progress:
                progress(index, len(portable['files']))
        with TemporaryDirectory(prefix='art-archive-manifest-') as temp:
            source, fetched = Path(temp) / 'manifest.json', Path(temp) / 'fetched.json'
            source.write_bytes(data)
            store.put(manifest_key(manifest_sha), source)
            store.get(manifest_key(manifest_sha), fetched)
            with regular(fetched) as handle:
                if handle.read(len(data) + 1) != data:
                    raise ValueError('Remote manifest does not match the verified manifest bytes')
    return {'digest': manifest_sha, 'files': len(portable['files']), 'objects': len(verified)}


def load_restore_manifest(store, reference):
    # An explicit digest always pins the remote manifest, even if a local
    # file has the same name. Local paths can use a leading ./ instead.
    if not valid_sha(reference):
        return manifest(read_json(Path(reference).expanduser()))
    with TemporaryDirectory(prefix='art-archive-manifest-') as temp:
        path = Path(temp) / 'manifest.json'
        store.get(manifest_key(reference), path)
        with regular(path) as handle:
            data = handle.read()
        if hashlib.sha256(data).hexdigest() != reference:
            raise ValueError('Remote manifest does not match its digest')
        parsed = json.loads(data, object_pairs_hook=unique_object)
        portable = manifest(parsed)
        if data != encoded(portable):
            raise ValueError('Expected a canonical portable remote manifest')
        return portable


def restore(store, reference, destination, progress=None, *, look=None):
    portable = load_restore_manifest(store, reference)
    if look is not None:
        portable['files'] = [entry for entry in portable['files']
                             if entry['path'].rsplit('/', 1)[0] == look]
        if not portable['files']:
            raise ValueError('No archived originals match this exact look path')
    if not portable['files']:
        raise ValueError('Restore requires a nonempty manifest')
    destination = destination.expanduser()
    if destination.name in ('', '.', '..') or os.path.lexists(destination):
        raise ValueError('Restore requires a new destination directory')
    parent = destination.parent.resolve(strict=True)
    destination = parent / destination.name
    if os.path.lexists(destination):
        raise ValueError('Restore requires a new destination directory')
    fetched = set()
    with TemporaryDirectory(prefix='.art-archive-restore-', dir=parent) as temp:
        staging = Path(temp)
        for index, entry in enumerate(portable['files'], 1):
            checksum = entry['sha256']
            if checksum not in fetched:
                path = staging / checksum
                store.get(OBJECTS + checksum, path)
                verify_image(path, entry)
                fetched.add(checksum)
            if progress:
                progress(index, len(portable['files']))
        destination.mkdir(mode=0o700)
        linked = set()
        for index, entry in enumerate(portable['files']):
            *parents, name = media_path(entry['path'])
            checksum = entry['sha256']
            source = staging / checksum
            if checksum in linked:
                # Equal archive blobs restore as independent, editable files.
                independent = staging / f'copy-{index}'
                shutil.copyfile(source, independent)
                source = independent
            with directory(destination, parents, create=True) as target:
                os.link(source, name, dst_dir_fd=target, follow_symlinks=False)
            linked.add(checksum)
    return {'files': len(portable['files']), 'objects': len(fetched)}


def list_archives(store):
    pattern = re.compile(re.escape(MANIFESTS) + r'([a-f0-9]{64})\.json')
    return sorted({match.group(1) for key in store.keys(MANIFESTS) if (match := pattern.fullmatch(key))})


def progress(index, total):
    if index == 1 or index == total or index % 50 == 0:
        print(f'{index}/{total} entries verified', file=sys.stderr, flush=True)


def nonnegative(value):
    number = int(value)
    if number < 0:
        raise argparse.ArgumentTypeError('limit must be nonnegative')
    return number


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    setup_parser = commands.add_parser('setup', help='Get the bucket and endpoint from Backblaze')
    setup_parser.add_argument('--bucket', help='Require this exact bucket name when checking the application key')
    plan_parser = commands.add_parser('plan', help='Plan an archive without cloud access')
    plan_parser.add_argument('root', type=Path)
    plan_parser.add_argument('--out', type=Path, required=True)
    plan_parser.add_argument('--limit', type=nonnegative, help='Maximum number of eligible looks')
    upload_parser = commands.add_parser('upload', help='Upload and verify a planned archive')
    upload_parser.add_argument('manifest', type=Path)
    upload_parser.add_argument('--resume-dir', type=Path, help='Keep verified objects in a private per-run directory')
    commands.add_parser('list', help='List committed archive digests')
    restore_parser = commands.add_parser('restore', help='Restore from a local manifest or a remote digest')
    restore_parser.add_argument('manifest')
    restore_parser.add_argument('--look', help='Recover just one exact path, e.g. merc/catkin-man/animal-companion-4')
    restore_parser.add_argument('--to', type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        if args.action == 'plan':
            data = build_plan(args.root.expanduser(), args.limit)
            dump_new(args.out.expanduser(), data)
            result = {'files': len(data['files']), 'bytes': sum(item['size'] for item in data['files'])}
        else:
            import b2

            if args.action == 'setup':
                if args.bucket:
                    b2.setup(expected_bucket=args.bucket)
                else:
                    b2.setup()
                return 0
            store = b2.Store()
            if args.action == 'list':
                for digest in list_archives(store):
                    print(digest)
                return 0
            if args.action == 'upload':
                result = upload(store, read_json(args.manifest.expanduser()), progress, resume_dir=args.resume_dir)
            else:
                result = restore(store, args.manifest, args.to, progress, look=args.look)
    except (OSError, ValueError, RuntimeError) as error:
        print(f'Art archive failed. {error}', file=sys.stderr)
        return 1
    print(json.dumps(result))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
