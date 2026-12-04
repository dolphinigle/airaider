"""Pack cold generated renderer captures as exact WebP, retaining PNG metadata."""
import argparse
import hashlib
import importlib.util
import io
import os
from pathlib import Path
import re
import signal
import stat
import struct
from tempfile import TemporaryDirectory
from threading import Event

from PIL import Image

HERE = Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location('rooms', HERE / 'archive-room-png.py')
ROOMS = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(ROOMS)
ROOT = Path.home() / 'airaider-data/experiments'
CAPTURE = re.compile(r'^(?:result(?:[.-].*)?|beat-.*)\.png$')
STOP = Event()


def png_parts(data):
    if (len(data) < 33 or not data.startswith(b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR')
        or data[24] != 8 or data[25] not in (2, 6)):
        raise ValueError('Expected an 8-bit truecolor PNG')
    offset = 8
    essential = bytearray(data[:8])
    ancillary = bytearray()
    while offset < len(data):
        length, kind = struct.unpack_from('>I4s', data, offset)
        end = offset + 12 + length
        chunk = data[offset:end]
        if end > len(data):
            raise ValueError('Truncated PNG chunk')
        if kind in (b'IHDR', b'IDAT', b'IEND'):
            essential.extend(chunk)
        elif kind == b'sRGB':
            if length != 1 or chunk[8] > 3:
                raise ValueError('Invalid sRGB metadata')
            ancillary.extend(chunk)
        else:
            raise ValueError(f'Original PNG carries {kind!r}')
        offset = end
    if len(ancillary) not in (0, 13):
        raise ValueError('Unexpected duplicate or malformed PNG metadata')
    return bytes(essential), bytes(ancillary)


def unpack_metadata(data):
    offset = 12
    while offset + 8 <= len(data):
        kind, length = struct.unpack_from('<4sI', data, offset)
        end = offset + 8 + length
        if kind == b'pNGA':
            return data[offset + 8:end]
        offset = end + (length & 1)
    raise ValueError('No archived PNG metadata')


def compress(original):
    stripped, ancillary = png_parts(original)
    encoded = ROOMS.encode(stripped, 0, 0)
    payload = bytes([original[25]]) + ancillary
    extra = struct.pack('<4sI', b'pNGA', len(payload)) + payload + bytes(len(payload) & 1)
    archive = encoded[:4] + struct.pack('<I', len(encoded) - 8 + len(extra)) + encoded[8:] + extra
    if unpack_metadata(archive) != payload:
        raise ValueError('Archived PNG metadata did not round trip')
    with Image.open(io.BytesIO(original)) as before, Image.open(io.BytesIO(archive)) as after:
        if before.size != after.size or before.convert('RGBA').tobytes() != after.convert('RGBA').tobytes():
            raise ValueError('Archived pixels changed')
    return archive


def restore(path):
    webp = path.with_suffix('.webp')
    if not path.is_symlink() or path.readlink() != Path(webp.name) or webp.is_symlink():
        return
    packed = webp.read_bytes()
    metadata = unpack_metadata(packed)
    if not metadata or metadata[0] not in (2, 6):
        raise ValueError('Unsupported archived color type')
    with Image.open(io.BytesIO(packed)) as source:
        expected = source.convert('RGBA')
    encoded = io.BytesIO()
    expected.convert('RGB' if metadata[0] == 2 else 'RGBA').save(encoded, format='PNG')
    png = encoded.getvalue()
    png = png[:33] + metadata[1:] + png[33:]
    with Image.open(io.BytesIO(png)) as decoded:
        if decoded.convert('RGBA').tobytes() != expected.tobytes() or png_parts(png)[1] != metadata[1:]:
            raise ValueError('Restore differs from archive')
    info = webp.stat()
    with TemporaryDirectory(dir=path.parent) as work:
        staged = Path(work) / 'image.png'
        with staged.open('wb') as stream:
            stream.write(png)
            stream.flush()
            os.fsync(stream.fileno())
        os.chmod(staged, stat.S_IMODE(info.st_mode))
        os.utime(staged, ns=(info.st_atime_ns, info.st_mtime_ns))
        directory_fd = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
        try:
            staged.replace(path)
            os.fsync(directory_fd)
            webp.unlink()
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    print(f'{path} restored', flush=True)


def paths():
    for code in ('E-0438', 'E-0440'):
        root = next(ROOT.glob(code + '-*')) / 'raw'
        for directory, folders, files in os.walk(root):
            folders[:] = sorted(name for name in folders if name not in ('assets', 'toolchain', 'probe', 'profile'))
            for name in sorted(files):
                if CAPTURE.fullmatch(name):
                    yield Path(directory) / name


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--apply', action='store_true')
    group.add_argument('--restore', action='store_true')
    parser.add_argument('--limit', type=int)
    args = parser.parse_args()
    signal.signal(signal.SIGTERM, lambda *_: STOP.set())
    signal.signal(signal.SIGINT, lambda *_: STOP.set())
    count = saved = observed = 0
    for path in paths():
        if STOP.is_set():
            break
        if args.restore:
            restore(path)
            continue
        original = path.lstat()
        if (not stat.S_ISREG(original.st_mode) or original.st_nlink != 1
            or original.st_uid != os.getuid() or original.st_gid != os.getgid()
            or original.st_size < 65536 or os.listxattr(path)):
            continue
        try:
            data = path.read_bytes()
            encoded = compress(data)
            if len(encoded) + 8192 >= original.st_blocks * 512:
                continue
            gain = ROOMS.archive(path, encoded, original) if args.apply else 0
        except (ValueError, OSError, struct.error) as error:
            print(f'{path}\tSKIP\t{error}', flush=True)
            continue
        observed += len(data) - len(encoded)
        saved += gain
        count += 1
        print(f'{path}\t{len(data)}\t{len(encoded)}\t{gain}\t'
              f'{hashlib.sha256(data).hexdigest()}\t{hashlib.sha256(encoded).hexdigest()}', flush=True)
        if args.limit and count >= args.limit:
            break
    print(f'{count} captures, {observed} logical bytes smaller, {saved} allocated bytes reclaimed', flush=True)


if __name__ == '__main__':
    main()
